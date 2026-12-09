# Opus-Project — règles du projet

Réseau social des professionnels du bâtiment. React Native + Expo (SDK 57),
JavaScript, Supabase. Le propriétaire du projet **débute en développement** :
tout ce qui est écrit pour lui — messages d'erreur, README, commentaires —
doit être en **français** et expliquer le pourquoi, pas seulement le comment.

## La règle qui a déjà coûté cher

**Le mode démo masque toutes les erreurs de base de données.**

Sans fichier `.env`, `src/lib/api.js` remplace chaque écriture par `noop`.
Un écran peut donc paraître parfait dans les tests pendant que la base
refuserait l'enregistrement.

Conséquence, sans exception :

> Toute écriture nouvelle ou modifiée doit être **insérée pour de vrai dans
> PostgreSQL** avant d'être annoncée comme fonctionnelle.

C'est précisément ce qui a manqué le jour où le format `montage` a été ajouté
à l'application sans être ajouté à la contrainte `posts_type_check` : la base
refusait chaque montage, et les essais en mode démo n'y voyaient rien.

### L'application peut prendre de l'avance sur la base

Écrire `schema.sql` ne l'applique nulle part. Le propriétaire doit le rejouer
dans Supabase → SQL Editor, et il ne le fait pas forcément : six commits ont
ainsi tourné contre une base qui ignorait `metiers`, `budget`, `annonces_pro`
et `metier_demandes`. L'enregistrement du profil échouait en silence, la Place
des pros restait vide.

**Après toute modification de `schema.sql`, vérifier l'état RÉEL avec le
connecteur Supabase** — une requête sur `information_schema` suffit — et
appliquer la migration soi-même plutôt que de compter sur un copier-coller.

Pour reproduire fidèlement une panne, la bonne base de départ n'est pas
`schema.sql` d'aujourd'hui mais **celle de la version que le propriétaire a
réellement appliquée** (`git show <commit>:supabase/schema.sql`).

### `await import(...)` : interdit dans `src/`, et ça a coûté deux incidents

Constaté le 01/10/2026. « **Envoi de la photo de profil impossible :
cannot read property 'reload' of undefined** », au moment d'enregistrer
une photo de profil ou une bannière, depuis l'iPhone.

`reload` n'existe nulle part dans ce projet. Il vient du **mécanisme de
découpage de paquet** d'Expo : `expo/src/async-require/hmrUtils.native.ts`
contient `DevSettings.reload('Bundle Splitting – Metro disconnected')`.

**Ce qu'un `await import()` fait vraiment sur téléphone** : Metro découpe
le paquet et va chercher le morceau manquant **auprès du serveur de
développement, au moment où la ligne s'exécute**. Tant que la liaison
tient, personne ne voit la différence. Le jour où elle a bougé —
téléphone en veille, Wi-Fi qui change, serveur redémarré —, la ligne
échoue sur une erreur qui ne parle ni du fichier ni du réseau.

**Mesuré**, sur le paquet de développement iOS servi par Metro
(`/index.bundle?platform=ios&dev=true`), les deux versions construites
chacune sur un serveur neuf :

| | occurrences de `asyncRequire` |
|---|---|
| avec les 7 `await import()` | **15** |
| avec les mêmes imports en haut | **0** |

La machinerie entre dans le paquet à cause de ces sept lignes, et en sort
quand on les remonte. L'export de PRODUCTION, lui, ne montre rien : il
range tout dans un seul fichier. Il ne faut donc pas chercher là.

> **Aucun `await import(...)` dans `src/`.** `npm run verifier-imports`
> le refuse. Ces modules sont des dépendances directes : ils sont dans le
> paquet de toute façon, les charger en haut ne coûte rien.

**Ce que ça explique en plus** : l'épisode du 29/09/2026, resté sans
explication — « Enregistrement impossible » sur la photo de profil, puis
plus rien après un `npm start -- --clear`, sans qu'aucune correction
n'ait touché à l'envoi. Un paquet redécoupé proprement, et le morceau
redevient joignable. CLAUDE.md attribuait alors la guérison à « un ancien
paquet resté en mémoire » ; c'était la bonne intuition, pas la bonne
cause.

Ce qui n'est **pas** prouvé, et doit être dit : je n'ai pas pu reproduire
l'erreur elle-même, faute d'iPhone et d'Expo Go dans le conteneur. Ce qui
est mesuré, c'est la présence de la machinerie, et sa disparition.

Et pour la prochaine fois : `envoiTelephone` **nomme chaque étape**
(`[lecture du fichier]`, `[session]`, `[envoi vers Supabase]`). Sur un
défaut qu'on ne peut pas reproduire, le message de l'utilisateur est la
seule donnée dont on dispose.

### Le piège Metro qui a coûté une heure : asynchrone + ternaire

Cette forme **fait échouer la construction**, sans indiquer ni la ligne ni la
cause :

```js
export const x = !hasSupabase
  ? async (options = {}) => { … }   // <- paramètre par défaut ET corps en bloc
  : async (options = {}) => { … };
```

    SyntaxError: src/lib/api.js: Property id of VariableDeclarator expected
    node to be of a type ["LVal","VoidPattern"] but instead got
    "AssignmentExpression"

Le même fichier passe pourtant **avec Babel seul**, y compris avec le
préréglage d'Expo et le greffon `react-native-worklets` : l'erreur ne sort
que de Metro. Trouvé par dichotomie — `async (o = {}) => (expression)`
construit, `async (o = {}) => { bloc }` dans la PREMIÈRE branche d'un
ternaire, non.

**La parade : deux fonctions nommées, et le choix à la fin.**

```js
async function xDemo(options = {}) { … }
async function xSupabase(options = {}) { … }
export const x = hasSupabase ? xSupabase : xDemo;
```

C'est de toute façon plus lisible. Le reste du fichier garde sa forme
`!hasSupabase ? noop : async () => {…}` — elle n'a pas de paramètre par
défaut, donc elle ne déclenche rien.

### `npm audit fix --force` DÉTRUIRAIT le projet

Le propriétaire lance `npm install`, lit « 26 vulnerabilities » en rouge,
et npm lui propose deux commandes. **La seconde détruirait le projet.**

**Le nombre monte tout seul, et ça ne veut rien dire :**

| | alertes | ce que `--force` installerait |
|---|---|---|
| 30/09/2026 | 11 | expo@46.0.21 |
| **04/10/2026** | **26** (19 hautes) | **expo@44.0.6** |

Pas une ligne du projet n'a changé entre les deux : ce sont de NOUVEAUX
avis publiés sur des paquets déjà installés. Et la « correction » proposée
empire — Expo 44 est une version de 2021.

> **La bonne question n'est jamais « combien ? ».** C'est : **est-ce que ce
> paquet part sur le téléphone ?**

Les 26 alertes du 04/10 se ramènent à **trois causes**, et les trois
vivent dans les outils d'Expo qui tournent sur l'ORDINATEUR pendant
`npm start` :

```
expo > @expo/cli > @expo/code-signing-certificates > node-forge
expo > @expo/cli > @expo/metro-file-map > micromatch > braces
expo > @expo/cli > node-forge
expo > @expo/config-plugins > xcode > uuid
```

Aucune n'entre dans l'application installée. `@expo/cli`, c'est le serveur
de développement et le surveillant de fichiers ; `xcode` ne sert qu'au
`prebuild`, qui tourne sur les serveurs d'EAS au moment d'un build
(development ou preview, depuis le 15/10), jamais dans le téléphone.

**Et il n'y a RIEN à faire** — mesuré le 04/10 : `npm audit fix` tout court
ne corrige **aucune** des 26 (`--dry-run` ne propose rien), parce qu'elles
demandent toutes un changement cassant. Expo est déjà à la dernière version
publiée (57.0.26) et `npx expo install --check` répond « up to date ». La
seule action possible est destructrice.

> **`npm audit fix` tout court : sans danger, mais inutile aujourd'hui.**
> Le 30/09 il corrigeait une ligne du verrou ; le 04/10 il ne corrige plus
> rien. **Le 01/12/2026 (`ws`, plus bas), ce n'était plus sans danger** :
> son `--dry-run` changeait 13 paquets et en ajoutait 35, dont `zod` en
> version majeure. Toujours lire son `--dry-run` avant de le lancer.
>
> **`npm audit fix --force` : JAMAIS.** Ces alertes se corrigeront quand
> Expo mettra ses propres outils à jour, pas avant.

`npm run verifier-dependances` tient les deux bouts, et il a été éprouvé en
simulant la panne :

1. **Expo n'a pas été ramené en arrière** — le garde-fou contre un
   `--force` lancé un jour de fatigue. Il tourne même sans réseau ;
2. **aucune alerte ne touche un paquet qui part sur le téléphone.** Tant
   que tout passe par `@expo/cli` ou `@expo/config-plugins`, il n'y a rien
   à faire. Le jour où une alerte apparaît ailleurs — `react-native`,
   `@supabase/supabase-js`, `expo-image` —, il rougit, **et là il faut
   agir**.

**Le 29/10/2026, il a rougi sur GitHub à chaque envoi, et nulle part
ailleurs.** Le propriétaire a reçu les e-mails « Run failed: Vérifier ». La
cause : un avis neuf, de gravité « faible », sur `deepmerge`, par
`expo > @expo/config > deepmerge`. `@expo/config` est le lecteur de
`app.json`, un outil de l'ordinateur : mesuré sur le paquet iOS exporté, ni
le code de `deepmerge` ni celui d'`@expo/config` n'y sont (0 occurrence,
témoin `accentTexte` à 1). Il a rejoint la liste des outils, avec sa preuve.

**Le 01/12/2026, même chose, par un avis « critique »** : `cross-spawn` (une
injection de commande sous Windows), par `expo-notifications >
@expo/image-utils > @expo/spawn-async > cross-spawn`. `@expo/image-utils`
fabrique les icônes de notification pendant la CONSTRUCTION : seul le
greffon d'`expo-notifications` l'importe. Mesuré sur le paquet iOS exporté :
aucune chaîne des trois paquets (`generateImageAsync`,
`ERR_CHILD_PROCESS_STDIO_MAXBUFFER`, `cmd.exe`, `child_process`…), témoin à
1. Il a rejoint les outils (`ef001a2`). **Un avis « critique » ne change
pas la question** : est-ce que ce paquet part sur le téléphone ?

**Et le même soir, par un avis « haute »** (vers 20 h 51, heure de Paris) :
`ws` (GHSA-37g9-w4hg-h9qr, une mémoire épuisée par des réponses « pong »
sans limite), par `react-native > ws` et par
`react-native > react-devtools-core > ws`. `ws` est le WebSocket de Node :
celui du serveur de développement, de Metro et des outils de débogage ; dans
le téléphone, React Native a son propre WebSocket, en code natif. Mesuré
sur le paquet iOS exporté (`--clear`) : six chaînes de `node_modules/ws/lib`
(`Sec-WebSocket-Accept`, `permessage-deflate`, `WS_ERR_INVALID_CLOSE_CODE`,
`WS_ERR_UNEXPECTED_RSV_1`, « Invalid WebSocket frame », le GUID du
protocole), 0 occurrence chacune, témoin à 1 ; aucun fichier de `src/`, ni
`App.js`, ni `index.js` ne l'importe. Il a rejoint les outils (`bfdd854`).
C'est le premier paquet de la liste qui est le paquet signalé LUI-MÊME, pas
une porte d'entrée (`@expo/cli`, `@expo/config`…) : tout avis futur sur
`ws`, par n'importe quel chemin, `react-native > ws` compris, sera classé
« outil » (lu dans `estUnOutil`). Que son code reste hors du paquet du
téléphone n'a été mesuré qu'une fois, le 01/12 : à remesurer à chaque
nouvel avis sur `ws`.
`npm audit fix` tout court n'a PAS été appliqué : mesuré par `--dry-run`, il
changeait 13 paquets et en ajoutait 35, dont `zod` de 3 à 4 (une version
majeure) et le correcteur de code — une mise à jour, pas une ligne du
verrou. **Et une garde de plus** : un paquet de la liste des outils que
l'application IMPORTE cesse d'en être un. Éprouvé : `require('ws')` ajouté
dans `src/lib/frappe.js` fait rougir le contrôle (code 1). Elle ne lit que
les fichiers de `src/` (`importeParLApplication`, lu) : ni `App.js`, ni
`index.js`, ni le code que React Native met lui-même dans le paquet.

> **Et le contrôle passait au vert dans le conteneur de travail sans RIEN
> voir.** `npm ls` y rendait un arbre vide : aucun chemin trouvé, donc
> aucun chemin « dans l'application ». Il lit désormais l'arbre dans le
> VERROU (`--package-lock-only`, ce que `npm ci` installe), et un paquet
> signalé dont il ne trouve aucun chemin le fait rougir. Éprouvé : les deux
> défauts remis à la main sont refusés. **Quand GitHub rougit et pas le
> conteneur, c'est le conteneur qui ment** : lire le journal de GitHub
> d'abord.

### Les versions de paquets Expo se désalignent toutes seules

`npm install` d'un nouveau paquet peut laisser les autres en arrière.
`npx expo install --check` le dit, `--fix` le réparait (vrai jusqu'au 26/11 : plus jamais `--fix`, voir la note ci-dessous). Un `expo-image-picker`
en retard sur la version attendue par Expo Go casse le choix des photos sans
qu'aucune ligne de code n'ait changé. **À lancer après chaque ajout de
dépendance.**

> **Deux choses ont changé depuis, et la seconde compte (26/11/2026).**
> Expo Go n'ouvre plus Opus depuis le 25/10 : la version qui compte est
> celle que porte l'application INSTALLÉE (Opus Dev, construite le 26/11).
> Et depuis qu'`app.config.js` existe (étape 2c-0), **`npx expo install`
> d'un paquet à greffon rend le code 1 tout en ayant installé, et n'écrit
> plus le greffon dans `app.json`** (mesuré par la critique du cahier 2c-0,
> et dans l'épreuve du commit A). Un code 1 n'y veut donc pas dire « rien
> n'est fait » : lire `package.json` et `app.json` avant de relancer quoi
> que ce soit, et écrire le greffon à la main. `--check` reste sans danger.
> **Jamais `npx expo install --fix`** (le cahier de 2c-0 l'interdisait
> déjà) : il passe par le même mécanisme (`fixPackages.js` appelle
> `applyPluginsAsync`, lu dans `@expo/cli`), donc il rend le code 1 et
> n'écrit pas le greffon dès qu'un paquet corrigé porte un greffon qui n'est
> pas déjà dans `app.json` (déduit, pas mesuré pour `--fix`) ; et un module
> natif ne change de version qu'avec une reconstruction. Les versions se
> règlent à la main, avec une reconstruction (voir « La reconstruction de
> l'application — étape 2c-0 »).

### En particulier : les contraintes `check (... in (...))`

`schema.sql` en contient une dizaine (types de publication, statuts de devis,
métiers d'urgence, statuts de vérification…). **Toute nouvelle valeur envoyée
par l'application doit être ajoutée à la contrainte correspondante**, et sur
une base déjà en place il faut la refaire explicitement :

```sql
alter table public.x drop constraint if exists x_champ_check;
alter table public.x add constraint x_champ_check check (champ in (...));
```

`alter table ... add column if not exists` ne touche pas aux contraintes.

## Ce qu'il reste à faire

`docs/A-FAIRE.md` tient la liste, par ordre de priorité. **À relire au début
d'une session qui parle de la suite du projet**, et à mettre à jour quand un
point est traité.

### Le cahier des charges du propriétaire (remis le 29/09/2026)

`docs/CAHIER-DES-CHARGES.md` — sa vision complète, en 28 sections et
12 phases : logiciel de gestion du bâtiment piloté par un agent IA, dont le
réseau social est le module 9. L'original PDF est à côté et **fait foi**.

`docs/LECTURE-CAHIER-DES-CHARGES.md` — mon analyse, à ne pas confondre avec
le document. **À lire avant de construire quoi que ce soit de nouveau.**

#### Un TROISIÈME cahier des charges est ANNONCÉ (17/10/2026)

Le propriétaire veut, au-delà d'Opus, une **base de connaissances du BTP**
(lois, DTU, façons de faire, étapes de chantier, prix) qui rende ses agents
« imbattables », servie par une API à d'autres applications. Il enverra un
cahier des charges : **rien ne se construit avant**. Ce qui se décide dès
maintenant — données rangées de façon réutilisable, données des artisans qui
ne sont pas à Opus, licences de ce qu'on y met — est dans `docs/A-FAIRE.md`,
dernière section.

#### Un ADDENDUM au cahier Visite, remis le 19/10/2026

`docs/ADDENDUM-QR-DOSSIER-TRAVAUX.md` — « QR & Dossier Travaux
Particulier », transcription ; le PDF à côté **fait foi**. Il précise le
cahier Visite (ci-dessous) : un **QR professionnel** permanent qui mène à la
page du pro ; un **QR particulier**, carte client que le pro scanne DANS Opus,
après quoi le particulier accepte et une fiche client est créée ou reliée —
**jamais** un devis ni une visite ; et un **Dossier Travaux**, espace privé du
particulier, partageable avec plusieurs pros, document par document.

Les consignes du propriétaire en le remettant, mot pour mot :
« Ne refais pas le module devis à cause de ce document. » — « Ne développe
pas automatiquement l'intégralité du Dossier Travaux ou du système QR
maintenant. » — « Pour le moment, notre priorité reste de terminer
correctement la partie devis. » — « Ne commence aucune refonte importante
sans ma validation. »

> **IL NE SE CONSTRUIT PAS ENCORE.** L'audit que demande son §21 est fait :
> `docs/AUDIT-ADDENDUM-QR.md`. **À relire avant le lot 1 du devis**, et
> avant de toucher au carnet de clients, au stockage ou aux partenariats.

Ce qu'il en ressort, à ne pas redécouvrir :

1. **Rien à refondre.** Le carnet `clients` est déjà la « fiche client »
   de l'addendum ; le QR particulier sera son lien vers un compte, ajouté à
   côté — c'est exactement la raison pour laquelle `clients` n'a pas de
   `compte_id`.
2. **Douze règles pour le devis (D1 à D12)**, gratuites aujourd'hui et
   coûteuses une fois la table `devis` écrite. Les trois qui comptent : le
   client d'un devis est une FICHE du carnet, jamais un compte ; aucun lien
   d'origine (demande, urgence, visite, dossier, QR) n'est jamais
   obligatoire — ni par une case, ni par une contrainte, ni comme motif de
   refus de remise ; et une clé `on delete set null` sur un devis REMIS doit
   pouvoir passer à vide malgré le figeage, sinon elle pointe une ligne qui
   n'existe plus, sans erreur (mesuré, avec sa parade). **Validées par le
   propriétaire le 19/10 : `docs/PLAN-DEVIS.md` §10.15.**
3. **Quatre défauts qui existent DÉJÀ**, trouvés en cherchant quoi
   réutiliser, revérifiés sur la vraie base : les règles générales du
   stockage (voir « Les pièces jointes en messagerie ») ; les partenariats
   entre pros (une demande en attente se lit sans compte, et celui qui la
   reçoit peut en changer l'AUTEUR en l'acceptant) ; `demande_reponses`
   lisible sans compte ; le nom, la ville et le code postal de chaque compte
   lisibles sans compte. **Aucun n'est corrigé** : décidé le 19/10, un petit
   lot de sécurité (« S ») les traite AVANT le lot 2 du devis, le stockage
   d'abord. La ville visible y reste une décision à lui poser.

> **Une brique qu'on s'apprête à réutiliser se relit comme un défaut
> possible.** Les partenariats devaient servir de modèle à la relation
> client ↔ pro : leurs règles ont deux défauts mesurés. On reprend l'idée
> (`en_attente` / `accepte` / `refuse`), pas les règles.

#### Un SECOND cahier des charges, remis le 11/10/2026

`docs/CAHIER-DES-CHARGES-VISITE.md` — « Visite intelligente & préparation
assistée des devis ». L'original Word est à côté et **fait foi**. Le
propriétaire l'a remis en disant : « ne t'arrête pas de travailler,
prends-le en considération et garde-le en mémoire pour quand tu en auras
besoin ».

> **IL NE SE CONSTRUIT PAS ENCORE**, et le document le dit lui-même en
> section 22 : « NE COMMENCE PAS PAR CODER. […] ATTENDRE VALIDATION DU
> PLAN avant toute modification importante. » Un audit de l'existant et un
> plan passent d'abord.

**Mais il change DÈS MAINTENANT une décision du module suivant**, et c'est
sa section 19 : le **devis** doit être construit de façon à accepter **une
source manuelle OU une visite validée**, sans jamais rendre la visite
obligatoire. Même règle pour le QR, qui ne doit jamais être une condition
d'accès au devis. À tenir le jour où les devis seront posés.

Et ce qu'il confirme du carnet de clients livré la veille : sa section 13
sépare `Client` et `ClientLink` — la relation explicite entre un
professionnel et un particulier, qu'elle vienne d'un QR ou d'une demande.
C'est exactement pour cela que `clients` n'a **aucun `compte_id`** : ce
lien naîtra avec le lot qui s'en sert.
Trois points en sortent, à ne pas redécouvrir :

1. **Un compte = un artisan = UNE ENTREPRISE.** Tranché par le propriétaire
   le 04/10/2026 : « un artisan est vérifié avec un numéro de SIRET, donc un
   artisan détient une entreprise ». C'était déjà vrai dans le code sans
   qu'on l'ait écrit — `professional_profiles.siret` existe depuis le début,
   et le badge vérifié atteste une ENTREPRISE, pas une personne.

   > **Une fiche professionnelle EST une entreprise.** Il n'y a pas de table
   > `entreprises` à créer : la fiche pro en tient lieu. Un chantier
   > appartiendra donc au compte, et la sous-traitance du §18 marche
   > nativement — elle se passe entre deux SIRET, c'est-à-dire deux comptes.

   Ce que ça ferme, et qui est un CHOIX, pas un oubli : pas de salarié avec
   son propre accès, pas de rôles. Un patron de trois compagnons aura un
   accès, pas quatre.

   **Et la discipline qui va avec, pour tout ce qui sera construit à partir
   de maintenant** (chantiers, devis, factures, clients) : l'appartenance
   passe par une FONCTION — qui rend aujourd'hui exactement
   `auth.uid() = x` —, jamais par une comparaison écrite à la main. Même
   procédé que `est_masque()` et `est_un_pro()`. Si ce choix devait être
   revu, on changerait UNE fonction au lieu des **56 règles** qui disent
   `auth.uid() = …` dans `schema.sql`. Elle naîtra avec la première table de
   chantier : une fonction que personne n'appelle serait le « bouton §18 »
   retiré avant d'être livré. **Les 56 règles existantes ne bougent pas** —
   avec « un compte = une entreprise », elles sont justes.
2. **Le côté particulier n'apparaît NULLE PART** dans le cahier des charges
   (demandes de travaux, SOS, profil public particulier). Le propriétaire a
   tranché le 29/09/2026 : **c'est un oubli du document, on les garde.**
   Conséquence à retenir : le cahier des charges décrit le côté PRO, ce n'est
   pas une description exhaustive d'Opus — ne jamais déduire qu'une
   fonctionnalité absente du document est abandonnée, demander.
3. **Ne plus ajouter d'action IA « à la main »** dans la fonction Edge `ai`.
   La prochaine se construit avec le journal d'audit et les permissions du
   §21, ou elle sera à refaire.

### Le référentiel des métiers — fait le 30/09/2026

`docs/DEMANDE-METIERS.md` — le texte du propriétaire, qui fait foi.
`docs/RAPPORT-METIERS.md` — ce qui a été construit, et ce qui reste.

**Il n'y a plus qu'une source : `src/data/catalogue-metiers.js`.**
15 catégories, 92 métiers, 124 spécialités. Le SQL du catalogue est
**engendré** depuis ce fichier (`npm run generer-catalogue`), et
`npm run verifier-metiers` refuse de passer s'ils ont divergé.

> **Une fiche enregistre `macon`, jamais « Maçon ».** Le nom ne s'obtient
> que par `nomMetier(cle)` — écrire la clé à l'écran ressemble à une faute
> de frappe, donc personne ne la signale. `captures-metiers.mjs` parcourt
> trois écrans et vérifie qu'aucune clé ne s'affiche.

Les trois décisions du propriétaire, prises le 30/09/2026 :

1. **Spécialités** : les deux — construit le 01/10/2026. La liste du
   catalogue d'abord, proposée selon les métiers choisis, et le texte libre
   pour ce qu'aucune liste n'avait prévu. Un mot écrit à la main part dans
   `specialites_proposees` (section 22) : **ce n'est pas une modération**,
   la spécialité est sur la fiche tout de suite. La file sert à faire
   entrer au référentiel ce que les artisans écrivent vraiment.
   Une fiche range la CLÉ quand la spécialité vient du catalogue, le texte
   sinon ; les deux cohabitent et `nomSpecialite()` rend le nom.
2. **Rangement** : `metiers text[]` reste — passer à des tables de liaison
   aurait voulu dire réécrire toutes les règles RLS. C'est le CATALOGUE qui
   est sorti dans une vraie table.
3. **Qui peut s'inscrire** : tout l'écosystème, avec des pièces
   justificatives **par catégorie** — un avocat n'a pas d'assurance
   décennale, et son badge « vérifié » ne voudrait rien dire.

**Le 01/10/2026, le propriétaire a trouvé deux défauts en l'utilisant :**

- **63 métiers sur 92 n'avaient AUCUNE spécialité** — dont le sien. Le
  catalogue en compte désormais **367**, et `verifier-metiers` refuse de
  passer si un seul métier n'en propose aucune.
- **« Maçonnerie générale » n'aurait pas dû être un métier séparé de
  « Maçon »** : c'est une façon de nommer son entreprise. On ne le
  supprime pas — des comptes y sont rattachés —, il **hérite** (`herite`
  dans le catalogue, `herite_de` en base). Avant d'ajouter un métier
  proche d'un autre, se demander si ce n'en est pas le même.

> **Métiers et spécialités s'affichent ENSEMBLE.** Le bloc
> `MetiersPro` les montre groupés, en haut de la fiche, avant la
> présentation et avant le téléphone. Ils étaient séparés par quarante
> lignes, et on ne comprenait plus de quel métier venait quelle
> spécialité. Même règle dans « Modifier mon profil » : les spécialités
> viennent juste sous les métiers, parce qu'elles en dépendent.

Trois pièges rencontrés en le construisant, à ne pas redécouvrir :

- **La contrainte ne vérifie PAS `actif`.** Désactiver un métier (§18 de la
  demande) empêcherait sinon l'artisan concerné d'enregistrer son téléphone
  ou ses horaires. On le retire de ce qui est PROPOSÉ, on ne casse pas son
  compte.
- **Elle n'accepte que `parent is null`.** Une spécialité rangée dans
  `metiers` consommerait un des quatre emplacements, ce que le §9 interdit.
- **Le verrou des métiers d'un profil vérifié n'avait pas d'échappatoire.**
  `tient_les_metiers()` refusait la migration elle-même, lancée depuis
  l'éditeur SQL. Il suit désormais la règle déjà tenue par
  `tient_le_profil_pro()` : `auth.uid() = new.id` reconnaît le
  professionnel, et `auth.uid()` vide laisse passer l'administration.
  C'est aussi par là que passera le back-office.

Les trois points bloquants — signalement et blocage, suppression de compte,
textes légaux — sont **faits** (21/09/2026).

### L'e-mail affiché n'est JAMAIS celui du compte

Ajouté le 01/10/2026. `professional_profiles.email_pro` est une adresse de
**contact**, que le professionnel renseigne POUR qu'elle s'affiche, comme
son téléphone. Elle est vide par défaut.

> `users.email` est l'adresse du COMPTE. Elle a été retirée le 29/09/2026
> de ce que tout le monde pouvait lire. **La remettre à l'écran par une
> autre porte — « on affiche l'e-mail du pro » — annulerait ce travail
> sans que personne ne s'en aperçoive.**

Le déclencheur `tient_le_profil_pro()` la met en minuscules et la vide
(`null`) quand elle ne contient que des espaces. La contrainte
`pro_email_check` refuse ce qui ne peut PAS être une adresse — pas
d'arobase, pas de point après. Elle ne cherche pas à prouver qu'une
adresse existe : la seule preuve, c'est qu'un message y arrive.

Le propriétaire a proposé mieux, pour plus tard : **des pièces jointes
dans la messagerie**. C'est le vrai besoin — recevoir un plan, un devis
signé. L'e-mail reste utile en attendant, et après : tout le monde n'a
pas Opus.

### Le propriétaire n'a PAS de société ni de SIRET (constaté le 29/09/2026)

> **CE TITRE N'EST PLUS VRAI — confirmé par lui le 20/10/2026 : il a une
> SARL ACTIVE, rattachée à son compte principal (celui d'administrateur).**
> Constaté en relevant la FORME de la base pour le défaut du n° de TVA, puis
> demandé, pas déduit. Ce qui change, et ce qui ne change pas :
>
> - « ne jamais lui écrire des mentions légales de société : ce serait
>   faux » ne vaut plus pour CETTE société. Mais ses mentions se remplissent
>   AVEC LUI, depuis ses pièces — jamais déduites de la base ni du
>   répertoire, et son identité (nom, SIREN) n'entre dans aucun document du
>   dépôt ;
> - que cette SARL soit l'ÉDITEUR d'Opus est une décision à lui poser le
>   jour de la mise en ligne, pas une conséquence : `STATUT` reste `'essai'`
>   tant qu'Opus n'est pas ouvert au public ;
> - les paragraphes ci-dessous décrivent la situation d'avant le 20/10.

**Précisé par lui le 17/10/2026 : il a eu une entreprise, aujourd'hui
FERMÉE.** Aucune entreprise active à son nom. La mention « micro-entrepreneur »
écrite plus bas le 04/10 décrivait ce qu'il était, pas ce qu'il est. Ses deux
anciens devis ne servent que de modèle de mise en page.

Ne jamais lui écrire des mentions légales de société : ce serait faux, et une
mention légale fausse engage sa responsabilité. `src/data/legal.js` porte un
champ **`STATUT`** (`essai` · `particulier` · `micro` · `societe`) qui décide
de ce que la loi exige et de ce que les écrans affichent. Il vaut `'essai'` :
l'application n'est pas ouverte au public, il n'y a donc rien à publier.

`npm run verifier-legal` refuse de passer si le statut change sans que les
champs correspondants soient remplis. **À lancer avant toute mise en ligne.**

L'autre geste qui n'appartient qu'à lui : activer la protection contre les
mots de passe compromis dans Supabase → Authentication → Policies.

#### L'adresse de contact appartenait à EDF (12/10/2026)

Trouvé en préparant le SIRET à l'inscription, en cherchant par quelle porte un
artisan refusé pourrait « contacter la plateforme ».
`EDITEUR.email` valait **`contact@opus-project.fr`** depuis le 21/09, avec le
commentaire « À VÉRIFIER : cette adresse doit exister et être relevée ».

| relevé au registre du `.fr` | |
|---|---|
| titulaire de `opus-project.fr` | **ÉLECTRICITÉ DE FRANCE** |
| enregistré le | 09/06/2008 |
| prestataire | Nameshield, et des serveurs de noms `observatoiredesmarques.fr` |

C'est un domaine de **surveillance de marque**. Personne n'aurait jamais relevé
cette boîte, et personne n'aurait **pu**. Or l'adresse était affichée à **onze
endroits** des textes légaux, dont celui-ci :

> « Opposition et limitation : écrivez à … **Nous répondons sous un mois.** »

> **Une promesse de réponse sur une adresse injoignable est écrite dans un
> document qui engage.** C'est la famille du « X est prévenu » du 01/10, sauf
> qu'ici le texte est opposable.

**Et le contrôle passait au vert** : `verifier-legal` vérifiait
`EDITEUR.email.includes('@')`. L'adresse était parfaitement bien formée.
Dixième fois dans ce projet qu'un contrôle vérifie une **syntaxe** au lieu
d'une **propriété** — et celle-ci ne se vérifie par aucun script : qu'une boîte
existe et soit **relevée**, seul un humain le sait.

> **D'où `EDITEUR.emailReleve`**, un drapeau sur le modèle
> d'`identiteRemiseALHebergeur` et de `contratSousTraitance`. Le contrôle
> refuse une adresse écrite sans que ce drapeau soit coché, refuse le drapeau
> coché sans adresse, et **exige les deux dès que `STATUT` quitte `'essai'`**.

Mais un drapeau humain n'aurait PAS attrapé ce défaut-là : il suffisait de le
cocher. Ce qui l'attrape, et qui a été ajouté le même jour quand le
propriétaire a donné son vrai domaine, c'est une **propriété mesurable** :

> **`legal.js` nomme `DOMAINE = 'opus-project.com'`** — le sien, enregistré
> chez IONOS le 27/01/2025, vérifié au registre du `.com`. Et le contrôle
> exige qu'une adresse de contact soit **SUR ce domaine**. L'adresse d'EDF
> est alors refusée toute seule, drapeau coché ou non ; une adresse Gmail
> personnelle aussi.

Deux gardes de natures différentes, et il faut les deux : **le domaine se
mesure, la boîte aux lettres ne se mesure pas.** Éprouvé sur les quatre cas —
l'adresse d'EDF, une adresse personnelle et un domaine saboté sont refusés, la
bonne adresse passe.

Et la mesure qui lui dit quoi faire : le domaine porte **déjà** les serveurs de
courrier d'IONOS (`mx00.ionos.fr`, `mx01.ionos.fr`). Il n'y a rien à configurer
— créer la boîte dans son espace client suffit, et l'adresse marchera aussitôt.

Les onze usages passent désormais par **`ligneContact()`** et **`parEcrit()`** :
sans adresse, le texte dit la vérité au lieu d'afficher un trou. Et le garde-fou
mécanique est ailleurs — **le contrôle relit les textes ENGENDRÉS et refuse d'y
trouver « null »**, ce qui attrape quiconque remettrait `${EDITEUR.email}` dans
une phrase. Éprouvé en cassant ce qu'il surveille : six sabotages, les cinq qui
devaient être refusés le sont.

Ce que ça laisse ouvert, et qui n'appartient qu'à lui : **il a un nom de domaine
et une marque déposée, mais aucune boîte aux lettres créée.** Tant qu'elle
n'existe pas, deux droits RGPD — opposition et limitation — ne peuvent pas
s'exercer par écrit, et les textes le **disent**. Les autres s'exercent déjà par
un bouton : l'export, la rectification, la suppression de compte.

> **Et c'est pour ça que la porte de secours du SIRET doit vivre DANS Opus** :
> un formulaire qui dépose la demande dans la file du back-office ne dépend
> d'aucune boîte aux lettres.

## Modération : ce qui ne se discute plus

Une règle a été ajoutée au projet le jour où le blocage a été construit, et
elle vaut pour tout ce qui suivra :

> **Un blocage est symétrique, et il est tenu par la BASE.**
> Si A bloque B, aucun des deux ne voit plus les contenus de l'autre et aucun
> des deux ne peut plus écrire à l'autre. Filtrer côté écran ne protège
> personne : un client modifié verrait tout.

Deux pièges rencontrés, à ne pas redécouvrir :

1. **Une règle RLS qui appelle une fonction interdite à l'appelant ÉCHOUE**,
   elle ne filtre pas. « permission denied for function ». Vérifié sur
   PostgreSQL. `est_masque()` doit donc rester exécutable par
   `authenticated`.

   **Et cela vaut AUSSI pour les contraintes `check`** — reconstaté le
   30/09/2026 avec `horaires_valides()`, révoquée « par prudence » parce
   qu'elle ne sert qu'à une contrainte. Résultat : plus aucun horaire ne
   s'enregistrait. Une contrainte s'exécute avec les droits de CELUI QUI
   ÉCRIT, pas avec ceux du propriétaire de la table.

   > **Toute fonction appelée par une policy ou une contrainte reste
   > exécutable par `authenticated`.** Ce n'est pas un relâchement : une
   > fonction qui ne lit aucune table et n'est pas `security definer` ne
   > donne accès à rien.
2. Supabase signale alors, à juste titre, les fonctions `security definer`
   appelables **sans être connecté**. D'où deux politiques de lecture par
   table de contenu : la vraie règle `to authenticated`, et la lecture
   publique `to anon` qui n'appelle pas la fonction. Un visiteur n'a bloqué
   personne : il n'a rien à masquer.

### Un essai de RLS écrit dans un bloc `do $$ … $$` ne prouve RIEN

Constaté le 01/10/2026, sur la vraie base, en construisant la file des
spécialités. Deux contrôles ont « échoué » alors que la règle était juste.

```sql
do $$ begin
  perform set_config('role', 'authenticated', true);
  perform set_config('request.jwt.claim.sub', moi, true);
  insert into t (…, propose_par) values (…, QUELQU_UN_D_AUTRE);  -- passe !
end $$;
```

`current_user` vaut pourtant bien `authenticated` à l'intérieur du bloc —
vérifié. Mais la politique `with check` n'est pas appliquée. Le MÊME ordre,
écrit directement, est refusé comme il doit l'être :

```sql
set local role authenticated;
set local request.jwt.claim.sub = '…';
insert into t (…) values (…);
-- ERROR 42501: new row violates row-level security policy
```

> **Pour vérifier une règle RLS : `set local role` puis l'ordre, chacun
> dans son propre appel.** Jamais dans un `do`.

Ce qui reste valable dans un bloc `do`, et qui a servi tout au long de ce
projet : les **déclencheurs** et les **contraintes `check`**. Ils
s'exécutent quoi qu'il arrive — c'est ainsi qu'ont été vérifiés le verrou
du commentaire (`OP001`) et `pro_metiers_check`. Seule la RLS est
concernée par ce piège.

### Une règle RLS filtre des LIGNES, jamais des COLONNES

Constaté le 29/09/2026, sur la vraie base : `public.users` est lisible par
tout le monde (`for select using (true)`) parce que le fil affiche des noms
et des photos. La même autorisation laissait lire **l'adresse e-mail, le
téléphone et les coordonnées GPS** de chacun, avec la clé publiable, sans
même avoir de compte — alors que l'écran promet au particulier : « il ne
s'affiche nulle part ».

Ce qui protège une colonne, ce sont les **droits de colonne** (`grant
select (col)`), pas la politique RLS. Et deux pièges :

1. **`revoke select (colonne)` ne retire RIEN** tant que le rôle possède le
   droit de lire la table entière — ce que Supabase accorde d'office. Il
   faut `revoke select on <table>`, **puis** rendre colonne par colonne.
   Le premier essai est passé sans erreur en ne protégeant rien.
2. **`select *` cesse alors de fonctionner** pour ces rôles, et c'est voulu.
   Pour lire SA PROPRE ligne entière, une fonction `security definer` avec
   `where id = auth.uid()` — c'est ce que fait `mon_compte()`.
   Attention à toute fonction `security invoker` qui fait `to_jsonb(u)` :
   elle lit toutes les colonnes et échoue. `mes_donnees()` (l'export RGPD)
   est passée par `mon_compte()` pour cette raison.

Et l'ordre du fichier compte : une fonction SQL est contrôlée à sa création,
donc `mon_compte()` est déclarée **avant** `mes_donnees()`, pas dans la
section qui l'explique.

### Le badge ne se décerne pas soi-même

Même journée, même famille de défaut : la règle d'écriture d'un profil pro
était « chacun sa fiche », toutes colonnes confondues. Un client modifié
pouvait donc s'envoyer `kbis_valide = true, assurance_valide = true`, et le
déclencheur en tirait consciencieusement `verifie = true`.

Le déclencheur `tient_le_profil_pro()` remet les colonnes de vérification à
leur ancienne valeur **dès que c'est le professionnel lui-même qui écrit**.
On le reconnaît à `auth.uid() = new.id` ; depuis l'éditeur SQL ou une Edge
Function, `auth.uid()` est `null` et le verrou laisse passer.

> **Toute colonne qu'un humain doit valider se protège par un déclencheur.**
> Aujourd'hui : `verifie`, `kbis_valide`, `assurance_valide`, `rge`,
> `verification_note`.

### Être professionnel ne se décide pas soi-même (15/10/2026)

Section 44 de `schema.sql`, `npm run verifier-pro`. Trouvé en préparant le
SIRET à l'inscription, et c'est le défaut du badge un cran plus haut : le
badge tenait, mais **le statut de professionnel lui-même se prenait**.

`est_un_pro()` rend « a une ligne dans `professional_profiles` ». Rien ne
disait qui avait le droit d'en avoir une. Prouvé sur PostgreSQL 16, avec la
seule clé publiable, un particulier :

1. se déclarait pro — `update users set type = 'pro'` → `UPDATE 1` ;
2. s'insérait une fiche, et `est_un_pro()` devenait VRAI ;
3. **lisait les demandes des particuliers** — la commune, le texte, et
   l'adresse des photos de leur maison ;
4. publiait dans le fil, posait une annonce, ouvrait un carnet de clients,
   créait un chantier public.

« Le fil est réservé aux professionnels » n'était tenu que par l'écran
(`canPublish`). Relevé sur la vraie base avant de corriger : 7 fiches sur 7
sur un compte pro, aucun contenu écrit par un non-pro. **Le trou n'a jamais
servi.**

> **Un prédicat qui repose sur l'EXISTENCE d'une ligne a besoin d'une règle
> sur qui peut CRÉER cette ligne.** Sinon il ne dit rien : il constate ce
> qu'on lui a donné.

**Et le futur compte FOURNISSEUR ne devra jamais rendre `est_un_pro()`
vrai** : ce prédicat ouvre la lecture des demandes des particuliers, et un
négoce n'a rien à y lire. Aujourd'hui un négoce peut s'inscrire comme
artisan (le code d'activité ne bloque rien) ; mesuré le 18/10, aucun ne
l'a fait (`docs/COMPARATEUR-MATERIAUX.md` §1, question « Négoces »).

Les deux verrous :

- **`tient_le_type_du_compte()` (OP004)** — le type ne change pas par la
  main de son titulaire. Un refus qui DIT pourquoi, et pas un retour
  silencieux comme pour le badge : aucune version de l'application n'envoie
  un type différent, seul un client modifié le fait. Un type renvoyé
  INCHANGÉ passe (`is distinct from`) ;
- **`exige_un_compte_pro()` (OP005)** — une fiche n'existe que sur un compte
  pro. C'est le verrou qui compte : avec lui, `est_un_pro()` redevient une
  vérité.

#### La seconde porte, trouvée en écrivant le contrôle

Le premier verrou ne regardait que l'UPDATE. Or `preparer_suppression_compte()`
efface la ligne `users` de l'appelant, **dont le jeton reste valide** : il
la recréait avec `type = 'pro'` (« ecriture mon user » est `for all`), puis
s'insérait une fiche. Prouvé, puis fermé : le verrou porte sur `before
insert or update of type`, et une ligne recréée par son titulaire naît
particulier, ou ne naît pas.

> **C'est la leçon de la section 31, refaite à l'identique : `for all`,
> c'est quatre portes.** Un verrou posé sur un seul verbe SQL ne ferme
> qu'une porte sur quatre — et rien ne le signale.

Et la ligne d'un compte naît d'un déclencheur sur `auth.users`, où
`auth.uid()` est **vide**. Vérifié sur la vraie base : une inscription pro
par `/auth/v1/signup` crée toujours ses deux moitiés. Sans cette mesure,
le verrou de l'INSERT aurait pu fermer l'inscription elle-même.

#### Fermer ce qui en dépendait — et seulement en ÉCRITURE

Le fil, les annonces et les réponses aux annonces exigent `est_un_pro()`
dans leur **`with check`**, jamais dans leur `using`. `using` gouverne aussi
la SUPPRESSION : on retire toujours ce qu'on a posé.

Les clients et les chantiers, eux, n'ont demandé qu'**une ligne** :
`est_mon_entreprise()` exige désormais `est_un_pro()`. C'est exactement
pour ce jour-là qu'elle avait été écrite au lieu de 56 comparaisons à la
main — et `verifier-chantier`, qui exigeait « exactement
`auth.uid() = p_entreprise` », a rougi comme il devait : la règle changeait,
on l'a mis à jour en disant pourquoi.

#### Un refus de la base n'accuse pas toujours la règle

Sur la vraie base, cinq essais ont d'abord répondu « permission denied for
table users ». La cause était MON essai : `Prefer: return=representation`
demande à la base de RENVOYER la ligne, donc de lire toutes ses colonnes —
fermées depuis le 29/09. L'application ne le demande jamais
(`.update(patch).eq()` sans `.select()`).

> **Pour éprouver une écriture sur `users`, `Prefer: return=minimal`,
> comme l'application.** Sinon on mesure les droits de colonne, pas la
> règle.

#### Vérifié, et comment

Les 21 cas de `supabase/essais-section-44.sql` sur un PostgreSQL 16 neuf,
schéma rejoué deux fois, les 43 contrôles, `npx expo export --platform ios`.
`verifier-pro` éprouvé en cassant ce qu'il surveille : **quatorze sabotages,
quatorze refus**. Puis sur la VRAIE base, migration appliquée sans aucun
ordre qui commence par `drop` (`alter policy` pour les trois politiques),
avec deux comptes jetables supprimés dans la même session (base revenue à
13 comptes / 7 fiches / 20 publications) :

| | résultat |
|---|---|
| inscription pro par `/auth/v1/signup` | les deux moitiés, `verifie = false` |
| le particulier se déclare pro | **400 OP004** |
| il s'insère une fiche | **400 OP005** |
| il lit les demandes | **`[]`** — l'artisan, lui, en lit |
| il publie, ouvre un client, un chantier, une annonce | **403** ×4 |
| seconde porte : données effacées, ligne recréée en pro | **400 OP004** |
| …recréée sans type, puis une fiche | 201, puis **400 OP005** |
| l'artisan publie, pose une annonce, crée un chantier | 201, et **il les retire** (204) |
| il enregistre son profil, type inchangé | 204 |
| il redevient particulier tout seul | **400 OP004** |

**Ce qui n'a PAS été fait ce jour-là, et c'était voulu** : vérifier le
SIRET. C'est le lot suivant — et il n'aurait rien protégé sans celui-ci :
une condition posée à l'inscription ne sert à rien si l'on devient pro par
un `INSERT` juste après. **Fait le 17/10 : section suivante.**

#### Et cette section a cassé SEPT fichiers d'essais pendant deux jours

Constaté le 15/10 au soir, réparé le 17/10. Les essais 25, 27, 28, 29, 37,
39, 40 et 43 fabriquaient leurs comptes pro à la main : depuis OP004/OP005,
la première écriture tombait, puis « current transaction is aborted », et
chaque cas suivant rendait un résultat VIDE. `verifier-portes`, qui lit le
TEXTE de l'essai 43, passait au vert pendant ce temps. Pire : 25, 27 et 28
n'avaient jamais contenu leurs comptes — écrits contre une base qui les
avait déjà, ils n'éprouvaient rien sur une base neuve depuis le premier
jour.

> **Un verrou qui ferme une porte se rejoue contre TOUS les fichiers
> d'essais, pas seulement le sien.** `npm run verifier` ne joue aucun essai
> SQL (voir A-FAIRE §2.3) : rien d'autre ne le dira. Et un fichier d'essai
> commence par un « cas 0 » qui prouve que sa donnée EXISTE.

> **Depuis le 26/11/2026 (étape 2c-E)**, quelque chose d'autre le dit :
> `npm run essais-sql` rejoue TOUS les fichiers d'essais sur une grappe
> neuve, et GitHub le fait à chaque envoi. `npm run verifier`, lui, ne joue
> toujours aucun SQL. Voir « Les essais SQL tournent tout seuls ».

### Le SIRET à l'inscription — lot 1 bis (15-17/10/2026)

Section 45 de `schema.sql`, fonction Edge `supabase/functions/siret/`,
`src/lib/siret.js` (copié OCTET POUR OCTET dans la fonction — `verifier-siret`
le compare), `npm run verifier-siret`. Plan, relectures et livraisons dans
le dossier de travail de la session du 15/10 ; ce qui suit est ce qu'il ne
faut pas redécouvrir.

#### Ce que ça prouve, et ce que ça ne prouve PAS

Qu'une entreprise **existe** et est **active** au répertoire Sirene de
l'INSEE. **Jamais** que celui qui tape le numéro en est le titulaire : un
SIRET est public, comme un Kbis ou un avis de situation, que n'importe qui
télécharge. Le badge « vérifié » reste un geste humain, sur pièces.

> **Le vocabulaire est une règle, et un contrôle la tient** : « répertoire
> Sirene (INSEE) », jamais « registre » ; et jamais « vérifié(e) » pour ce
> niveau-là — ce mot appartient au badge. Une mention « vérifiée » obtenue
> en trente secondes avec le numéro d'un autre serait un outil
> d'hameçonnage. D'où, aussi : **aucune mention publique sur la fiche**.

#### La chaîne, et pourquoi chaque maillon est là

1. **La fonction Edge `siret`** interroge `recherche-entreprises.api.gouv.fr`
   (PostgreSQL ne sait pas appeler un service web : ni `pg_net` ni `http` sur
   la vraie base). Clé de Luhn d'abord (avec l'exception La Poste, dont le
   SIREN 356000000 ne passe pas Luhn), puis « SIREN déjà rattaché », puis le
   cache de 24 h, puis les limites, puis le répertoire (8 s au plus).
2. Elle range ce qu'elle a lu dans **`preuves_siret`**, que personne d'autre
   ne peut écrire. **Le déclencheur d'inscription n'accepte un compte pro
   que sur cette PREUVE** (OP006), jamais sur ce que le téléphone prétend.
   L'identité de l'entreprise vient de la preuve, pas du formulaire.
3. Un SIREN — une ENTREPRISE, pas un établissement — ne se rattache qu'à
   un seul compte (OP007). **`entreprise_registre`** est privée (le
   titulaire et l'administration), avec historique : un déménagement crée
   une ligne nouvelle et retire l'ancienne (« transfert de siège »).
4. **Toute fiche pro naît dans une fonction de la base** : l'inscription,
   `devenir_pro()`, l'acceptation d'une demande par l'administration.
   L'INSERT client est fermé (OP010) ; `ensureProProfile` et
   `reparerFichePro` ont disparu.

Quatre détails qui ont coûté une relecture chacun :

- **Toutes les issues partent en HTTP 200.** `supabase.functions.invoke`
  transforme toute réponse non-2xx en « Edge Function returned a non-2xx
  status code » et JETTE le corps français. Un statut d'erreur ne sort que
  pour une vraie panne d'Opus.
- **L'adresse IP vient de `cf-connecting-ip` puis `x-real-ip`, JAMAIS de
  `X-Forwarded-For`**, qui arrive exactement tel que le client l'a écrit
  (mesuré dans les journaux). On ne range que son empreinte HMAC, et le /64
  d'une IPv6 (plus un seau par /48) : un abonné en a 2^64 à volonté.
- **`exige_un_compte_pro()` est passée en `security invoker`.** Dans une
  fonction `security definer`, `current_user` vaut TOUJOURS le
  propriétaire : la garde « l'écriture vient d'un client » (OP010) n'aurait
  jamais mordu. Mesuré : `postgres` en definer, `authenticated` en invoker.
- **GoTrue rend HTTP 500 « Database error saving new user »** quand le
  déclencheur lève OP006 ou OP007 : le message français est perdu. D'où la
  revérification par la fonction JUSTE AVANT `signUp`, et la traduction de
  ce message dans `erreurs.js`.

#### La porte de secours vit DANS Opus

Le répertoire ne répond pas, l'entreprise est non diffusible, le SIREN est
déjà pris : on crée un **compte particulier EN ATTENTE** et une ligne de
`demandes_pro`, suivie dans le profil, notifiée à l'administration, que
l'artisan complète (message, justificatif dans l'espace PRIVÉ `documents`)
ou annule. Elle ne dépend d'aucune boîte aux lettres — c'est exactement la
raison donnée le 12/10.

Trois verrous trouvés par les attaques, et pas à l'œil :

- **la date de dépôt et `traitee_par` sont fermés par des droits de
  COLONNE** : le client choisissait sa date (et passait en tête de file), et
  le demandeur lisait l'identité de l'administrateur qui l'avait refusé ;
- **l'administration n'est prévenue qu'une fois par compte et par 24 h** :
  une boucle dépôt/annulation l'inondait ;
- **un RETRAIT gèle l'entreprise** (`entreprise_registre.gele`) : sans le
  gel, le squatteur à qui l'on retirait un SIREN le reprenait dans la
  minute, par le même chemin.

#### Les comptes d'essai sur la vraie base — la routine change

> **Une preuve `essai` vaut pour UNE adresse**, écrite en minuscules dans
> `preuves_siret.pour_email` (`preuve_essai_check`) : une preuve posée pour
> un domaine entier aurait servi à n'importe quel compte jetable. On la pose
> par le connecteur, pour l'adresse exacte du compte d'essai, avant
> l'inscription.
>
> **Et la fonction Edge ne sert JAMAIS une preuve `essai`** : l'inscription
> au navigateur la revérifie juste avant `signUp`. Pour une inscription pro
> jetable par l'interface, on intercepte donc `/functions/v1/siret`
> (`page.route`) ; par `curl`, `/auth/v1/signup` suffit. On n'utilise
> JAMAIS le SIRET d'une vraie entreprise pour créer un compte, même jetable.

#### Le compte pro au vrai SIRET est l'entreprise du FRÈRE (17/10/2026)

Ouvert par le propriétaire lui-même pour essayer le SIRET : « la page est une
entreprise de mon frère, on pourra tester avec ». La base porte donc le SIRET,
la pièce d'existence et l'attestation d'assurance d'une entreprise qui n'est
pas la sienne, et le badge de cette fiche a été posé par lui, administrateur.

> **Un devis engage l'entreprise qu'il nomme.** On construit et on essaie avec
> ce compte à trois conditions (`docs/PLAN-DEVIS.md` 10.5) : l'accord du
> frère ; aucun devis réel au nom de cette entreprise sauf s'il l'émet
> lui-même — tout devis d'essai porte « Document d'essai — sans valeur » ;
> et s'il veut Opus pour de vrai, on lui REMET ce compte (une entreprise = un
> compte), avec ses propres CGU.

**Le frère est d'accord et s'en servira lui-même** (réponse du propriétaire,
17/10). Le badge reste donc ; à la remise du compte, le frère confirme ses
pièces et accepte lui-même les CGU. **Le jour où il enregistre un vrai client
ou remet un vrai devis, Opus a son premier utilisateur réel** : `STATUT` doit
quitter `'essai'`, et le propriétaire devient sous-traitant RGPD des clients
de son frère (`docs/PLAN-DEVIS.md` 10.12). À régler AVANT la remise.

Deux gestes à ne jamais confondre si ce compte doit partir : la suppression
par le chemin de l'application **libère** le SIREN ; un retrait par
l'administration le **réserve pour toujours** (section 45.3 bis). Et le
badge se retire par `admin_verifier_pro(…, false, false)`, pas par un
retrait d'entreprise.

#### Vérifié, et comment

`schema.sql` rejoué deux fois sur des bases neuves, les 63 cas de
`essais-section-45.sql` et les 19 fichiers d'essais (sept réparés au
passage, voir la section précédente), 45 contrôles, 74 sabotages refusés,
`npx expo export --platform ios` lu. **Avant d'appliquer**, la vraie base a
été comparée au dépôt objet par objet (empreinte du catalogue) : trois
restes connus, dont la contrainte `verification_statut_check` qui n'avait
jamais existé sur elle (posée depuis, sous condition). La migration,
simulée sur une copie qui imite ces restes, rend exactement l'empreinte
d'une base neuve. Puis, sur la VRAIE base, par le chemin de l'application :

| | résultat |
|---|---|
| un numéro mal formé | `mal_forme`, sans base ni réseau |
| le siège de La Poste, vrai appel au répertoire | `ok`, l'identité seule ; le second appel sort du cache |
| une origine web étrangère | **403** |
| un `X-Forwarded-For` forgé | ignoré — les journaux montrent la clé de l'adresse posée par l'hébergeur |
| inscription pro AVEC preuve d'essai | compte pro, fiche `verifie = false`, entreprise rattachée, CGU datées |
| inscription pro SANS preuve | **500 « Database error saving new user »**, aucun compte créé |
| particulier puis `devenir_pro` | pro, fiche, entreprise rattachée |
| porte de secours à l'inscription | particulier, demande `nouvelle`, administration prévenue une fois |
| il se déclare pro / s'insère une fiche | **OP004** / **OP010**, messages complets |
| il lit `preuves_siret` / `traitee_par` | **403** / **403** — sa demande, elle, se lit |
| la fonction, SIREN pris, sans jeton / avec celui du titulaire | `deja_utilise` / il passe |
| **au navigateur**, inscription artisan en deux temps | carte de l'entreprise, métier proposé d'après l'APE, arrivée sur le Fil |
| …« Modifier mon profil » | « Mon entreprise » en lecture seule, **aucun champ SIRET libre** |
| …particulier → « Passer en compte professionnel » | `devenir_pro` 200, « Publier » apparaît |
| …porte de secours, puis annulation | carte « en attente », puis `annulee` en base |

Comptes jetables supprimés par le chemin de l'application ; base revenue à
13 comptes / 7 fiches / 20 publications, 0 entreprise, 0 demande.

**Ce qui n'a PAS été vérifié** : rien sur l'iPhone (le clavier sous le
SIRET, le pavé numérique) ; l'inscription avec confirmation par e-mail
(désactivée sur le projet) ; l'envoi d'un justificatif ; tout le côté
administration (accepter, refuser, transférer, retirer) — couvert par les
essais SQL seulement.

#### Ce qui reste ouvert, et qui appartient au propriétaire

1. un REFUS de l'administration ne ferme pas le chemin automatique — seul le
   retrait (le gel) le fait ;
2. la porte de secours n'est PAS proposée quand la limite GLOBALE mord
   (`trop_d_essais` de portée « service ») ;
3. **un compte PRO n'a aucune porte** pour faire rattacher ou transférer
   son entreprise (OP008, OP009) : les messages disent « pas encore depuis
   l'application », sans rien promettre ;
4. `siret` et `demande_pro` restent dans les métadonnées de `auth.users`,
   hors de l'export RGPD — comme la ville et les métiers depuis la section 31.

#### La réserve survit au compte — section 45.3 bis (17/10/2026)

Trouvé par la critique de la mise à jour du plan devis, en relisant le
schéma. Le gel du retrait vivait SUR LA LIGNE retirée
(`entreprise_registre.gele`), et cette ligne meurt avec le compte
(`pro_id … on delete cascade`). **Le squatteur à qui l'administration
retirait un SIREN n'avait qu'à supprimer son compte**, puis s'inscrire de
nouveau avec le même numéro. Prouvé sur PostgreSQL 16 avant de corriger :
retrait, suppression, inscription → compte pro, entreprise rattachée, aucun
refus. La vraie base ne comptait aucune entreprise gelée : le trou n'a
jamais servi.

> **Ce qui doit survivre au compte ne peut pas vivre dans une ligne qui
> meurt avec lui.**

D'où `sirens_reserves` — le SIREN et des dates, sans clé étrangère, sans nom
ni motif — et `siren_reserve()`, seule écriture de la règle, appelée par
les trois portes de la base et par la fonction Edge. Une réserve se LÈVE
(`leve_le`), elle ne s'efface pas. Sa conservation après la suppression du
compte est dite dans la politique de confidentialité.

Vérifié : les quinze cas de `essais-section-45-bis.sql`, les dix-neuf autres
fichiers d'essais rejoués sur l'ancien et le nouveau schéma (seuls des
numéros de ligne changent), la migration d'une base qui avait un gel, onze
sabotages refusés. Sur la vraie base : les six fonctions comparées AVANT
(identiques une fois les commentaires retirés), migration additive, fonction
Edge redéployée et relue octet pour octet, appelée pour de vrai.

**Une colonne morte reste sur la vraie base** : `entreprise_registre.gele`.
Plus rien ne la lit ni ne l'écrit. Le connecteur refuse de la retirer (voir
« Le connecteur Supabase refuse un `drop` ») : c'est au propriétaire, une
ligne dans l'éditeur SQL — `docs/A-FAIRE.md` §1.0.

### Un commentaire auquel on a répondu ne se récrit plus

Ajouté le 30/09/2026, à la demande du propriétaire, et c'est la même famille
que les deux précédentes : ce qui engage quelqu'un d'AUTRE se ferme.

Pouvoir corriger son texte pour toujours permet de réécrire une conversation
entière — j'écris « ce prix me paraît trop bas », on me répond « d'accord »,
je remplace ma phrase, et la réponse cautionne ce que son auteur n'a jamais
lu. La mention « · modifié » dit QUE le texte a bougé, jamais CE QUI a bougé.

Interdire toute correction ne réglait rien non plus : supprimer un
commentaire emporte ses réponses (`on delete cascade`), donc réparer une
faute de frappe aurait détruit la discussion. D'où la règle tenue par la
base :

> **Le texte d'un commentaire est libre tant que personne n'a écrit après
> lui dans le même fil, et figé pour toujours ensuite.** Code d'erreur
> `OP001`, section 20.1 bis de `schema.sql`.

Deux détails à ne pas redécouvrir :

1. **Le fil n'a que deux niveaux, donc une réponse n'a jamais d'enfant.**
   Regarder par `parent_id` laisserait toutes les réponses modifiables à
   vie. On raisonne par FIL : racine = `coalesce(parent_id, id)`, et on
   cherche un message plus récent dans le même fil.
2. **La fonction est `security definer`, et il le faut.** La politique de
   lecture masque les commentaires des personnes bloquées : avec les droits
   de l'appelant, **bloquer celui qui a répondu aurait ROUVERT le texte**.
   Vérifié sur PostgreSQL — la réponse devient bien invisible à l'auteur, et
   le verrou tient quand même.

La publication, elle, reste corrigeable : sa légende n'est pas un tour de
parole.

Et une règle RGPD qui a la même force :

> **Ce qui concerne des TIERS s'anonymise, il ne se supprime pas.**
> Avis, commentaires, signalements : `on delete set null` plus un drapeau
> `auteur_supprime`. Effacer un avis parce que son auteur s'en va ferait
> remonter la note d'un artisan qui n'a rien demandé.

Les listes de motifs et de cibles sont contrôlées par la base :
`npm run verifier-moderation`.

## Où je tourne, et ce que le propriétaire a réellement

Les sessions de travail s'exécutent **dans le cloud**, dans un conteneur qui a
cloné le dépôt — pas sur l'ordinateur du propriétaire. Celui-ci travaille
**depuis son navigateur**, avec **PowerShell** pour lancer l'application, et
**n'a pas la commande `claude`** installée.

Conséquence : ne jamais lui donner une instruction de ligne de commande sans
avoir vérifié qu'elle s'applique à SON poste, et ne jamais supposer qu'une
configuration faite chez lui change quelque chose ici. Une erreur déjà commise
deux fois de suite.

Ce qui fonctionne pour lui : les connecteurs de **claude.ai** (Paramètres →
Connecteurs). Le connecteur **Supabase** y est installé : il donne accès à la
vraie base du projet — schéma, contraintes, données, fichiers du stockage,
journaux et alertes de sécurité. **S'en servir pour vérifier** plutôt que de
lui faire coller des résultats de requêtes.

### Les permissions Supabase — décidé le 19/10/2026

Demandé par le propriétaire : que les LECTURES Supabase passent sans lui
demander à chaque fois, et que TOUTE écriture garde sa validation. Audit
complet : `docs/AUDIT-PERMISSIONS-SUPABASE.md`.

> **`mcp__Supabase__execute_sql` est INDIVISIBLE.** Une règle de permission
> vise le NOM d'un outil MCP, jamais le texte de sa requête (une règle
> `mcp__…` avec parenthèses est ignorée au chargement). L'autoriser, c'est
> laisser passer sans humain INSERT, UPDATE, CREATE, ALTER — la confirmation
> propre à Supabase ne voit que DROP, DELETE, TRUNCATE et l'UPDATE sans
> condition. **Ne jamais mettre en `allow` `mcp__Supabase__execute_sql`,
> `mcp__Supabase` ni `mcp__Supabase__*`.** Et pas de hook qui « devinerait »
> une lecture dans le texte SQL : `SELECT ma_fonction()`, `SELECT … INTO`,
> `WITH … DELETE … RETURNING` écrivent tous en commençant par « SELECT ».

La décision, « les deux pièces » :

1. **Un second connecteur en lecture seule**, `SupabaseLecture`, que le
   propriétaire ajoute lui-même dans claude.ai (connecteur personnalisé,
   `https://mcp.supabase.com/mcp?project_ref=lqzqdoiiqgqapqldrewg&read_only=true&features=database,debugging,development,docs,functions,storage`).
   Son `execute_sql` tourne sous `supabase_read_only_user` : la barrière est
   un RÔLE, pas une analyse de texte. Relevé sur la vraie base : aucun droit
   d'écriture, aucune fonction `security definer` exécutable par ce rôle, ni
   `dblink` ni `pg_net`.
2. **`.claude/settings.json`, commité**, dans une NOUVELLE session (les
   connecteurs se lisent au démarrage), après avoir relevé le vrai nom des
   outils du nouveau connecteur : `allow` sur ses outils, NOMMÉS UN PAR UN,
   et sur les outils du connecteur d'origine qui ne font que lire
   (`list_tables`, `list_extensions`, `list_migrations`, `get_advisors`,
   `query_logs`, `search_docs`, `get_project`, `get_project_url`,
   `list_projects`, `get_organization`, `list_organizations`,
   `list_branches`, `list_edge_functions`, `get_edge_function`,
   `generate_typescript_types`) ; `ask` sur `execute_sql`, `apply_migration`,
   `deploy_edge_function`, `create_edge_function_secret`, les cinq outils de
   branche, `create_project`, `pause_project`, `restore_project`. **Une règle
   `ask` force la confirmation même en mode Auto** — c'est elle qui garantit
   la validation de chaque écriture.

Et la discipline qui va avec :

- **lire par `SupabaseLecture`, écrire par `Supabase`** ;
- **le rôle de lecture lit TOUT, RLS ignorée** (`bypassrls`,
  `pg_read_all_data`) : `auth.users`, le carnet de clients, les demandes. La
  règle « on interroge la FORME, jamais le contenu » n'a plus de regard
  humain pour la tenir : elle ne tient que par moi ;
- **toute nouvelle fonction `security definer` qui écrit révoque `PUBLIC`** :
  si l'API de Supabase ne forçait pas chaque requête en transaction READ ONLY
  (NON ÉTABLI), une telle fonction laissée à PUBLIC deviendrait une porte
  d'écriture pour le connecteur de lecture.

### Le projet ne doit PAS vivre dans OneDrive (06/10/2026)

Signalé par le propriétaire : Expo Go ne s'ouvrait plus, et son terminal
affichait **ceci**, puis le serveur mourait :

```
Error: TreeFS: Failed to make parent directory entry for
       node_modules\expo\node_modules\negotiator\lib\charset.js
    at TreeFS.addOrModify (…/@expo/metro-file-map/build/lib/TreeFS.js:376)
    at Timeout.emitChange (…/@expo/metro-file-map/build/index.js:580)
```

**Ce n'est pas le code d'Opus.** `TreeFS` est l'arbre de fichiers du
surveillant de Metro, et `emitChange` dit tout : Metro a reçu un
événement de CHANGEMENT sur un fichier de `node_modules`, puis n'a pas
retrouvé le dossier parent de ce fichier dans son arbre. Autrement dit,
**quelque chose déplaçait les fichiers sous ses pieds pendant qu'il
tournait.**

Et ce quelque chose est dans le chemin de l'erreur :

```
C:\Users\dylan\OneDrive\opus-project nouveau\opus-project
```

> **OneDrive synchronise `node_modules` en continu** — plus de 40 000
> fichiers —, crée des « fichiers à la demande » qui sont des *placeholders*
> et non de vrais dossiers, et les remplace pendant l'exécution. Metro, qui
> tient un arbre en mémoire, ne peut pas suivre. C'est une incompatibilité
> connue entre OneDrive et tout outil qui surveille des fichiers, pas un
> défaut d'Expo.

**La parade, et c'est la seule vraie : sortir le projet de OneDrive.**
`C:\dev\opus-project`, par exemple. Pas « exclure node_modules de la
synchronisation » — OneDrive ne sait pas le faire proprement sur un
sous-dossier —, et pas « mettre la synchro en pause », qui est un pansement
qu'on oublie de remettre.

#### Et un second défaut, MESURÉ au passage

Windows refuse historiquement les chemins de plus de 260 caractères. Compté
sur le `node_modules` réel du projet, selon l'endroit où il vit :

| emplacement | longueur du préfixe | fichiers au-delà de 260 |
|---|---|---|
| `C:\Users\dylan\OneDrive\opus-project nouveau\opus-project` | 57 | **21** |
| `C:\dev\opus-project` | 19 | **2** |
| `C:\dev\opus` | 11 | **0** |

Les fichiers en cause sont les `prebuilds` d'`expo-image-manipulator`
(`SDWebImageWebPCoder.xcframework/…/dSYMs/…`). Ils ne servent qu'aux
constructions natives, donc ils ne cassent rien tout de suite — mais un
`npm install` qui n'arrive pas à les écrire laisse un `node_modules`
incomplet, et ça ressemble alors à n'importe quoi.

> **Le chemin le plus court gagne, et ce n'est pas du confort : c'est du
> budget de caractères.** `C:\dev\opus` fait tomber le compteur à zéro.

#### Ce qu'il faut lui dire, et dans cet ordre

1. fermer le serveur (Ctrl+C) et l'éditeur ;
2. supprimer `node_modules` AVANT de déplacer — c'est ce qui est lourd, et
   il se réinstalle ;
3. déplacer le dossier hors de OneDrive ;
4. `npm install`, puis `npx expo start -c` (le `-c` vide le cache de Metro,
   qui contient encore les anciens chemins).

Le `.env` et le dossier `.git` voyagent avec le dossier : rien n'est perdu.

## Comment vérifier

```bash
# 0. les contrôles du projet, sans base (60 depuis le 30/11/2026, 2c-2 : verifier-mentions ;
#    59 le 27/11 : verifier-apercu)
npm run verifier                     # lire le CODE de sortie

# 1. le SQL : schema.sql rejoué DEUX fois sur une grappe PostgreSQL 16
#    neuve, puis les 33 essais, les procédures à deux sessions, la parité
npm run essais-sql                   # 0 juste · 1 un essai a changé · 2 la machine
npm run essais-sql -- --comme-github # après le commit, avant l'envoi

# 2. insérer réellement la ligne que l'application produira

# 3. l'application, dans un navigateur
npx expo export --platform android   # le bundle doit passer
npx expo start --web                 # puis Playwright + /opt/pw-browsers
npm run mesure-apercu                # l'aperçu A4 au navigateur (hors npm run verifier)
```

**Depuis le 26/11/2026 (étape 2c-E), l'étape 1 ne se fait plus à la main.**
`npm run essais-sql` rend 0 quand les 38 entrées rendent ce qu'elles
rendaient (environ 2 min 20 s) ; 1 en nommant ce qui a changé (l'essai,
le cas et la première ligne ; ou la liste, le prélude, le schéma) ; 2 quand
c'est la machine (pas de PostgreSQL 16, un clone superficiel). Un essai nouveau entre dans la liste
fermée de `scripts/jouer-essais-sql.mjs`, puis son oracle se fige par
`npm run essais-sql -- --figer <essai>`, jamais à la main, et son diff se
relit avant le commit. GitHub les rejoue à chaque envoi, dans le job
`essais-sql`. `npm run verifier`, lui, ne joue toujours aucun SQL : les
deux se lancent. Voir « Les essais SQL tournent tout seuls ».

> **Depuis le 08/12/2026 (2c-3a) : 41 entrées, et non plus 38.** 35 essais (33 en
> 2c-E ; M2 a ajouté l'essai 54, 2c-3a l'essai 49-instantane), les 4
> procédures à deux sessions, et **2 parités** (`parite-cas-remise`, et
> `parite-cas-instantane`, née avec 2c-3a). Le bloc de commandes plus haut
> dit encore « les 33 essais » et « la parité », et le paragraphe juste
> au-dessus « les 38 entrées » : c'était vrai le 26/11. Le nombre fait
> foi dans `FIGES` (`scripts/verifier-atelier.mjs`), qui refuse qu'une
> entrée entre ou sorte de `scripts/jouer-essais-sql.mjs` sans qu'on le
> décide.

**Un contrôle qui PLANTE ne vérifie rien** — et ça ne se voit pas, puisqu'il
n'écrit aucun « ✘ ». Constaté le 02/10/2026 : `npm run verifier-montage`
tombait sur `Cannot find module '.../src/lib/supabase'` depuis le jour où les
`await import(...)` ont été interdits dans `src/` — `cloudinary.js` chargeait
dès lors React Native, que `node` ne sait pas ouvrir. Les adresses de montage
Cloudinary n'étaient donc plus contrôlées, et personne ne l'avait remarqué.
Le calcul des adresses vit maintenant seul, dans `src/lib/cloudinary-adresses.js`,
qui n'importe rien. **Lancer les contrôles en lisant leur code de sortie, pas
leur sortie à l'écran.**

Les captures d'écran valent mieux qu'une affirmation. Ce qui n'a pas pu être
vérifié ici (appareil photo, lecture vidéo réelle, notifications push) doit
être **dit explicitement** dans la réponse et dans le message de commit.

### Essayer l'application sur la VRAIE base, depuis ce conteneur

Acquis le 01/10/2026, à la demande du propriétaire : « je voulais que toi tu
puisse tester réellement l'app, créer des comptes, pour qu'on puisse voir la
même chose ».

Jusque-là je ne voyais que le **mode démo** — des données en mémoire. Je ne
pouvais donc jamais constater ce qu'il constate, lui : une vraie fiche, un
vrai fil, un enregistrement réellement refusé par la base.

Ce qui bloquait : le conteneur n'a aucun accès direct à Internet, tout passe
par un mandataire qui n'accepte que des tunnels HTTPS. `curl` sait s'en
servir, le navigateur non — et le lancer AVEC le mandataire lui fait perdre
le serveur Expo en local.

**La parade : `scripts/relais-supabase.mjs`.** Playwright intercepte tout ce
qui part vers Supabase (`page.route`), `curl` le rejoue, et la réponse
revient au navigateur, qui ne voit aucune différence.

```js
import { poserRelais, adresseEssai } from './relais-supabase.mjs';
await poserRelais(page, {
  hote: 'lqzqdoiiqgqapqldrewg.supabase.co',
  onAppel: ({ methode, chemin, statut }) => console.log(methode, chemin, statut),
});
```

Il faut un fichier `.env` à la racine (`EXPO_PUBLIC_SUPABASE_URL` et
`EXPO_PUBLIC_SUPABASE_ANON_KEY`) : sans lui, `api.js` repasse en mode démo et
le relais ne sert à rien. **`.env` n'est jamais versionné.**

#### Ce que ça ne couvre pas

Le **temps réel** passe par un WebSocket, qui ne s'intercepte pas de cette
façon : les messages s'envoient et se lisent au rechargement, ils n'arrivent
pas tout seuls. Tout le reste — comptes, profils, fil, commentaires,
demandes, envoi de fichiers — passe par le relais.

> **Depuis le 08/12/2026 (essai de 2c-3a), ce n'est plus sûr.** Le contrôle
> du journal de cet essai a relevé, dans les journaux de la vraie base
> (`edge_logs`), une connexion `GET /realtime/v1/websocket` au statut **101**
> (le WebSocket accepté), à 18:22:44 UTC, envoyée par HeadlessChrome — selon
> toute vraisemblance le navigateur de l'essai (déduit : l'heure tombe
> pendant l'essai), et absente du journal de l'essai (qui ne compte que ce
> qui passe par `page.route`). Le WebSocket a donc atteint la vraie base, et
> très probablement depuis ce conteneur. **La cause n'est PAS établie**, et
> rien de plus n'a été essayé : on ne sait pas si les messages arriveraient
> tout seuls. Ce qui en découle dès maintenant : le compte des requêtes d'un
> essai au navigateur ne voit que ce qui passe par `page.route` ; il ne doit
> plus affirmer que tout ce qui part vers la base est dans son journal. Voir
> « L'instantané d'un devis, calculé par la base — étape 2c-3a ».

#### Et la prudence qui va avec

C'est la base du propriétaire. **Tout compte créé là existe pour de bon**, et
il le voit. D'où `adresseEssai()`, qui fabrique une adresse reconnaissable
(`…@exemple-opus.test`), et la règle : on supprime derrière soi, dans la même
session.

**Depuis le lot 1 bis, un compte PRO jetable ne naît plus sans preuve** :
une preuve `essai` posée par le connecteur pour son adresse EXACTE, et
`/functions/v1/siret` intercepté au navigateur. Voir « Le SIRET à
l'inscription ».

**Et un compte jetable qui atterrit sur le Fil COMPTE DES VUES** sur les
publications du propriétaire — définitivement, puisque ce compteur ne
redescend jamais (section 35). Constaté le 17/10 : quatre secondes sur le
Fil, une publication passée de 4 à 5 vues. **Neutraliser
`**/rpc/enregistrer_vues` par `page.route` avant toute connexion**, dans
chaque essai sur la vraie base.

Et **relancer `npx expo start --web -c` avant chaque essai au navigateur** :
le surveillant de Metro a déjà servi un paquet périmé, et l'on voit alors
l'ancien texte en croyant éprouver le nouveau (constaté le 15/10).

> **Pour supprimer un compte d'essai, prendre le chemin de l'application**,
> pas la base. `delete from auth.users` par le connecteur Supabase **expire**
> au bout d'une minute — l'ordre destructeur attend une confirmation que
> personne ne donne ici. Les deux étapes réelles, en revanche, marchent très
> bien avec `curl` : connexion par
> `/auth/v1/token?grant_type=password`, puis `rpc/preparer_suppression_compte`
> (les données, et l'anonymisation de ce qui concerne des tiers), puis
> `/functions/v1/compte` avec `{"action":"supprimer"}` (les fichiers du
> stockage et le compte d'authentification).
>
> C'est aussi, au passage, le seul moyen d'essayer pour de vrai la
> suppression de compte — et elle a été vérifiée ainsi le 01/10/2026 :
> plus aucune ligne portant l'identifiant du compte d'essai, dans aucune
> table de `public`, ni dans `auth.users`.

### Les gestes : `PanResponder` ne voit rien au-dessus d'une vue native

`VideoView` (expo-video), comme toute vue native, reçoit la touche **avant**
JavaScript. Un `PanResponder` posé autour ne reçoit donc jamais le geste : le
glissement du fil vidéo n'a jamais fonctionné pour cette seule raison, alors
qu'il marchait au-dessus des dégradés de démonstration — d'où l'impression
d'un bug capricieux.

Pour tout geste : **`react-native-gesture-handler`**, qui arbitre côté natif,
avec `GestureHandlerRootView` à la racine (`App.js`). Et `pointerEvents="none"`
sur les `VideoView`, qui n'ont de toute façon aucune commande.

Pour départager un geste horizontal d'une liste qui défile verticalement :
`activeOffsetX` (px avant de prendre la main) et `failOffsetY` (px verticaux
qui rendent la main). Au moindre doute, c'est le défilement qui doit gagner.

Le SENS attendu, celui de TikTok et d'Instagram : le doigt part à **gauche**
pour découvrir la page de l'artisan, à **droite** pour revenir au fil. On
pousse le contenu de côté pour voir ce qu'il y a derrière.

Et un écran qui arrive doit être posé **juste à côté**, comme la page suivante
d'un carrousel, avec son contenu calé contre le bord par lequel il entre.
Centré, ce contenu reste caché par la vidéo pendant tout le geste : on ne voit
qu'une bande noire, et le glissement paraît vide.

> **Sur l'iPhone, jusqu'au 27/11/2026, cette page voisine ne mesurait que
> 12 points de haut** (simulé, jamais vu) : elle était posée avec
> `StyleSheet.absoluteFillObject`, que React Native 0.86 n'a pas. Pendant le
> glissement, la page qui arrivait était presque noire, son texte tassé en
> haut. Corrigé par `55bdbcc`, pas encore revu sur l'iPhone : voir
> « `StyleSheet.absoluteFillObject` n'existe pas sur l'iPhone ».

#### Un geste sans inverse s'apprend mal — 02/10/2026

Signalé par le propriétaire : on glissait du fil vidéo vers la fiche de
l'artisan, et on ne pouvait pas repartir en sens inverse. Il faut les deux.
On pousse le fil de côté pour voir la fiche, donc on doit pouvoir repousser
la fiche pour retrouver le fil — sans aller chercher la flèche en haut à
gauche, qui est à l'autre bout du pouce.

Trois choses à ne pas redécouvrir en le construisant :

1. **Le geste de retour n'existe que si l'écran d'avant est VRAIMENT
   derrière.** `OpusApp` retient d'où la fiche a été ouverte
   (`origineProfil`), et `viewProfile(id, origine = null)` remet le compteur
   à zéro par défaut : tous les autres chemins ferment le geste sans qu'on
   ait à y penser. Ouverte depuis le fil classique ou la Place des pros, le
   même geste téléporterait l'artisan dans un fil qu'il n'a pas demandé.
   **Vérifié au navigateur** : depuis le fil classique, le glissement ne
   quitte pas la fiche.
2. **Un curseur se tire horizontalement, exactement comme ce geste.** La
   fiche porte trois curseurs (la note sur trois critères) ; le geste se
   tait pendant que le formulaire d'avis est ouvert (`actif={!showForm}`).
   Sans ça, noter « 3/5 » ferait quitter la page.
3. **Appuyer sur le nom et glisser mènent au même endroit, donc le retour
   doit marcher dans les deux cas.** Un geste qui ne marche qu'une fois sur
   deux ne s'apprend jamais.

Ce que le navigateur ne dit PAS : l'en-tête (la flèche et le nom) ne glisse
pas avec la fiche, il reste posé pendant les 190 ms de la course. On le voit
sur `captures/g4-apercu-mi-course.png`. Sur iPhone, c'est à juger au doigt.

### Une FlatList monte DIX éléments d'un coup

Constaté sur iPhone le 29/09/2026, et impossible à voir ici : au démarrage,
« le clic marche mais plus rien ne défile », pendant quelques secondes, puis
tout revient. Ce n'est pas le défilement qui est cassé — c'est le premier
rendu qui bloque le téléphone.

`initialNumToRender` vaut **10** par défaut. Dans le fil vidéo, cela faisait
dix diapositives plein écran, donc **dix lecteurs vidéo** créés ensemble — et
`VideoMedia` charge la vidéo dès le montage, même en pause. Dans le fil
classique, 5,8 écrans de contenu montés avant le premier affichage, photos
comprises.

> **Toute liste longue règle `initialNumToRender`, `maxToRenderPerBatch` et
> `windowSize`.** Pour un fil façon TikTok : `windowSize={3}` — la
> précédente, celle qu'on regarde, la suivante.

Même principe pour un carrousel : les emplacements restent tous là (sinon il
ne sait plus où s'arrêter), mais on ne **monte** que la photo affichée et ses
voisines.

Et le corollaire : un écran qui répond aux appuis n'est pas un écran prêt.
Le navigateur de test, lui, ne montre rien de tout cela — il a la mémoire et
le processeur d'un ordinateur. Ce qui se mesure ici, c'est le **nombre de
nœuds et d'écrans de contenu montés** ; c'est un bon indicateur indirect.

### Un champ de saisie ne re-rend que LUI

Constaté sur iPhone le 29/09/2026 : « dans Découvrir, on ne peut pas écrire
dans le champ de l'assistant IA ». Au navigateur, il se remplissait
parfaitement. La différence : le processeur.

On peut la reproduire — **Playwright sait brider le processeur** :

```js
const cdp = await ctx.newCDPSession(page);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 });
```

Ce que cela a donné, en millisecondes par lettre :

| | avant | après |
|---|---|---|
| Assistant IA | **219** | 26 |
| Découvrir, recherche | 74 | 21 |
| Place des pros | 93 | 29 |

Deux causes, et la seconde est la moins évidente :

1. **L'état de saisie vivait trop haut.** `aiQuery`, `search` et
   `filterMetier` étaient dans `OpusApp` : chaque lettre re-rendait TOUS les
   écrans. Descendus dans l'écran : 219 → 152 ms. Mieux, toujours
   inutilisable.
2. **Un écran entier se re-rend pour une lettre.** Il faut que le champ soit
   dans SON PROPRE composant, avec son texte. C'est ce qui fait passer de
   152 à 26 ms.

> **Un champ de recherche = un composant, avec son texte à lui.** Le
> filtrage part quand la frappe retombe (`useRechercheDifferee`,
> `src/lib/frappe.js`), jamais à chaque lettre.

Et le piège rencontré en corrigeant : poser le différé **dans l'écran** ne
sert à rien — l'écran se redessine quand même, et le minuteur en plus coûte
du temps. Mesuré : 93 ms avant, **180 ms** avec le différé seul, 29 ms une
fois le champ isolé. Ce qui compte, c'est **où vit le texte**.

### La carte : une image, pas une bibliothèque de cartographie

Ajoutée le 30/09/2026. `react-native-maps` existe et fonctionne dans Expo
Go (vérifié dans les docs du SDK 57) — il n'a pourtant pas été pris, et il
faut savoir pourquoi avant de le proposer à nouveau :

> **Une carte qu'on peut agrandir finit par montrer la rue.** Beaucoup
> d'artisans déclarent l'adresse de leur MAISON. « Se déplace jusqu'à
> 30 km » ne dit pas où ils habitent ; une carte zoomable, si.

`src/lib/tuiles.js` fabrique donc le damier d'images à la main, avec un
`ZOOM_MAX` qui est **un verrou, pas un réglage** — et un point au centre,
jamais une épingle. Trois bénéfices en plus : aucune dépendance (donc aucun
risque de devoir quitter Expo Go), le même rendu au navigateur et sur le
téléphone (donc ça se vérifie ici), et des calculs purs contrôlés par
`npm run verifier-carte`.

Le piège que ces calculs contiennent : **le cosinus de la latitude**. La
projection Web Mercator étire les distances vers les pôles, donc un rayon
de 30 km sans ce cosinus serait juste à l'équateur et faux partout en
France. Et le zoom s'arrondit **vers le bas**, sinon le cercle déborde du
cadre une fois sur deux.

Les fonds viennent de la **Géoplateforme de l'IGN** (`data.geopf.fr`) :
données publiques, sans clé depuis la bascule des géoservices. La mention
« © IGN » sur la carte est la condition d'usage — ne pas la retirer.

Et pour modifier le rayon : **un curseur, pas le bord du cercle.** Sur un
téléphone, viser un trait de 2 px pendant que la carte interprète le doigt
comme un déplacement, c'est le même piège que le glissement du fil vidéo.

#### Les tuiles ne partent pas depuis le conteneur de travail

Le navigateur de test n'a aucun accès direct à l'extérieur : tout passe par
le mandataire de l'agent, qui n'accepte que des tunnels HTTPS. Sans rien
faire, **les tuiles ne partent jamais et la carte reste grise** — ce qui
ressemble beaucoup à un bug du code. Lancer Chromium AVEC le mandataire ne
marche pas davantage : son option de contournement pour `localhost` est
ignorée, et c'est alors le serveur Expo qu'on n'atteint plus.

La seule voie qui marche, et c'est celle de `scripts/captures-carte.mjs` :
laisser le navigateur tranquille et **intercepter les seules adresses de
l'IGN** (`page.route`), qu'on va chercher avec `curl`. Prévoir des essais
répétés : le mandataire coupe environ une connexion sur cinq — vérifié en
appelant la même adresse cinq fois, quatre 200 et un échec.

### Ce qui se vérifie au navigateur, et ce qui ne s'y vérifie pas

Playwright reproduit **les gestes à la souris** : un glissement latéral, un
appui long suivi d'un déplacement, tout cela se teste et doit être testé —
c'est ainsi qu'a été trouvé le point de départ qui se recalculait à chaque
mouvement et faisait filer la photo hors de l'écran.

#### CETTE SECTION DISAIT FAUX DEPUIS LE LOT 5 — corrigé le 04/10/2026

Elle affirmait : « Playwright ne reproduit pas le défilement au doigt ;
l'arbitrage entre un glissement horizontal et un défilement vertical ne peut
donc **pas** être vérifié ici. » C'est vrai **de la souris** — sur
ordinateur, une zone défilante répond à la molette, pas au glissement. Ce
n'est pas vrai du navigateur.

Le propriétaire me l'a rappelé après avoir trouvé un défaut de geste sur son
iPhone : « n'oublie pas que toi aussi tu peux tester réellement Opus ». Il
avait raison.

> **Le protocole de Chrome envoie de VRAIS événements tactiles** —
> `Input.dispatchTouchEvent` : un `touchStart`, une série de `touchMove`
> espacés dans le temps, un `touchEnd`. Le navigateur arbitre alors tout
> seul, exactement comme un téléphone. `scripts/gestes-tactiles.mjs`,
> `npm run gestes-tactiles`.

Deux portes, et **une seule marche** :

| | résultat |
|---|---|
| `Input.synthesizeScrollGesture` (geste « tout fait », avec inertie) | **ne déplace rien** |
| `Input.dispatchTouchEvent` posé à la main | **marche** |

Et il faut espacer les `touchMove` de quelques millisecondes : un geste
instantané ne ressemble à rien, et le navigateur l'ignore.

**Mesuré le 04/10 sur les trois pages de Découvrir** : un doigt vers la
gauche passe à la page suivante et tombe exactement dessus, la pastille
suit, la liste ne défile pas ; un doigt vers le haut fait défiler la liste
de 361 px **sans** changer de page. C'est exactement l'arbitrage que cette
section déclarait invérifiable.

#### Ce qui reste vrai, et qu'il ne faut pas confondre

**Chromium n'est pas iOS.** L'accrochage des pages y est fait par le
navigateur (`scroll-snap`), pas par la pagination d'iOS. Le défaut du
04/10 — « j'arrive entre deux pages » — venait précisément de cette
différence : **ce contrôle ne l'aurait pas attrapé**, et il ne l'attrapera
pas davantage demain.

> **Ce qui se vérifie désormais : QUEL geste gagne, et où il tombe.**
> Ce qui ne se vérifie toujours pas : ce que l'accrochage natif d'iOS fait
> de ce geste, et ce que le doigt RESSENT. Les deux restent à l'iPhone.

### Ce que le navigateur de test ne sait PAS faire

Le Chromium fourni avec Playwright est une version allégée, **sans les codecs
propriétaires**. Vérifié : `canPlayType` renvoie « rien » pour
`video/quicktime` ET pour `video/mp4; codecs=avc1`, et « maybe » seulement
pour WebM.

Conséquence : **aucune vidéo du projet ne se lit dans ce navigateur.** Un
lecteur y reste à `readyState 0`, et les erreurs « play() interrupted by
pause() » qui en découlent sont des artefacts du test, pas des défauts du
code. Ne pas chercher à les corriger.

Ce qu'on peut y vérifier malgré tout : qu'un lecteur est bien monté, quelle
source il porte, et combien il y en a. C'est déjà beaucoup. La fluidité
réelle, elle, ne se juge que sur le téléphone.

**Et il connaît des membres d'API que l'iPhone n'a pas** (constaté le
27/11/2026). `react-native-web` définit `StyleSheet.absoluteFillObject` ;
React Native 0.86 non. Une vue posée avec lui était plein écran au
navigateur et rangée dans le flux sur le téléphone : dix-sept vues (la carte
de l'aperçu, son attente, et quinze autres), plus un style que plus rien
n'utilisait. La première date du 13/09, et aucune mesure n'a rougi. Ce qui
doit exister sur le téléphone se lit dans le code de React Native : voir « `StyleSheet.absoluteFillObject`
n'existe pas sur l'iPhone ».

## Principes tenus depuis le début

- **Les secrets ne vivent jamais dans l'application.** La clé Anthropic est
  dans une Edge Function Supabase. Même règle pour toute clé à venir.
- **Les règles métier sont tenues par la base, pas par l'écran.** Badge
  vérifié, partenariats consentis, profondeur des commentaires, notifications :
  des triggers et des règles RLS, pour qu'un client modifié ne puisse pas les
  contourner.
- **Les documents (Kbis, assurance) restent privés** dans l'espace `documents`
  de Supabase Storage, protégé par RLS. Ne jamais les déplacer ailleurs.
- **`schema.sql` est rejouable**, toujours : `drop policy if exists` avant
  chaque policy, `add column if not exists`, aucune donnée perdue.
- **Le fil d'actualité est réservé aux professionnels.** Les particuliers
  aiment, commentent, partagent, publient des demandes — mais ne publient pas.

## Identité visuelle — ne pas réinterpréter

```
--ink: #1A1B19   --bg: #E7E4DC   --surface: #FFFFFF   --line: #CFC9BB
--accent: #E85C1F   --accent-2: #1B4B6B   --muted: #726E63
```

Titres et boutons en **Oswald**, textes en **Inter**. La bande de chantier
diagonale
(`repeating-linear-gradient(135deg, #E85C1F 0 10px, #1A1B19 10px 20px)`,
5–6 px) est la signature de l'application.

### Les bords : une règle, pas un goût

La règle « angles vifs partout sauf les avatars » a été précisée avec le
propriétaire, parce qu'elle empêchait une chose qu'il voulait — des boutons
plus arrondis — sans protéger ce qu'elle servait vraiment à protéger.

> **Angle vif = la STRUCTURE.** Cartes, champs de saisie, blocs, sections,
> bandeaux, listes. Tout ce qui PORTE l'information.
>
> **Arrondi = ce qui FLOTTE au-dessus, et sur quoi on appuie.** Boutons,
> puces de filtre, pastilles, étiquettes posées sur une image, menus
> surgissants. Avatars toujours ronds.

Ce n'est pas un assouplissement : c'est ce qui rend l'interface lisible au
doigt. Un bord arrondi dit « je suis détaché du fond, appuie sur moi » ; un
bord vif dit « je suis le fond, lis-moi ». Arrondir une carte ou un champ
reste interdit — c'est là que se perdrait l'identité.

Les valeurs sont dans `src/theme.js` (`R.vif`, `R.doux`, `R.gelule`) : ne pas
écrire un rayon en dur.

### Ce qu'on pose SUR une couleur — décidé le 02/10/2026

L'orange de signature ne bouge pas. Ce qui bouge, c'est l'encre posée
dessus : **le blanc sur `#E85C1F` ne donne que 3,51 : 1**, sous le seuil de
4,5. Le presque-noir donne **4,92**. Mesuré, puis vérifié dans le navigateur
sur les quatre écrans : plus un seul texte blanc sur l'orange, le pire cas
est à 4,92.

> **`C.surAccent` est l'encre de l'orange.** Et la règle ne se généralise
> PAS :
>
> | remplissage | blanc | noir | |
> |---|---|---|---|
> | `accent` #E85C1F | 3,51 | **4,92** | → noir |
> | `sos` / `bad` #B4432B | **5,56** | 3,11 | → blanc |
> | `accent2` #1B4B6B | **9,27** | 1,86 | → blanc |
> | `ink` #1A1B19 | **17,29** | 1,00 | → blanc |

Et pour tout ce dont le fond vient des **données** — le type d'une annonce,
le degré d'urgence d'une demande, l'origine d'une demande reçue —
**`surFond(couleur)`** tranche par le calcul. C'est ce qui rend lisible une
étiquette dont la couleur sera ajoutée plus tard à `annonces.js` sans que
personne n'y repense.

`npm run verifier-cibles` tient les deux sens, refuse un `'#fff'` écrit dans
le même objet de style qu'un remplissage orange, et refuse `'#111'` : il n'y
a qu'une encre sombre, et elle a un nom.

### Les échelles : `src/theme.js` fait foi

Un relevé sur `src/` avait trouvé **20 tailles de police**, **24 valeurs
d'espacement** (dont 97 usages sur des nombres impairs), **14 rayons** et
**5 opacités d'ombre utilisées chacune une seule fois**.

`theme.js` porte désormais `T` (8 tailles), `interligne()`, `S` (grille de
4 px), `R` (3 rayons) et `SH` (3 ombres). **Toute nouvelle valeur passe par
ces échelles.** Les fichiers déjà écrits migrent au fur et à mesure : une
valeur en dur qui traîne encore continue de fonctionner, elle n'est pas une
urgence.

### Le mouvement et le toucher — quatrième échelle, ajoutée le 01/10/2026

Un relevé sur tout `src/` a trouvé **106 zones appuyables et zéro
occurrence du mot `pressed`** : aucun bouton ne montrait qu'on l'avait
touché. `expo-haptics` était installé depuis le début et appelé à UN seul
endroit. `react-native-reanimated` (4.5.1) n'était importé que dans deux
fichiers sur soixante-treize. Et les deux fichiers qui animaient quelque
chose avaient chacun écrit SON ressort, 230 et 190 de raideur.

C'est ce qui fait dire « ça ne réagit pas » d'une application qui marche :
l'écran ne change qu'une fois l'action terminée, donc le doigt doute
pendant tout le traitement.

`theme.js` porte désormais `M` (trois durées), `RESSORT` et
`RESSORT_PORTE`, et `APPUI` (`plein` pour ce qui a une forme propre,
`discret` pour une icône ou une ligne). `src/lib/retour.js` porte la
doctrine haptique en six fonctions. `npm run verifier-retour` tient les
deux.

> **Une seule porte vers le vibreur : `src/lib/retour.js`.** Chaque appel y
> est enveloppé d'un `try`/`catch` — un vibreur absent, coupé dans les
> réglages, ou inexistant au navigateur n'est PAS une panne, et une
> publication qui échouerait pour cette raison serait absurde.
>
> **On ne vibre pas pour ce qu'on voit déjà** (ouvrir un écran, choisir
> dans une liste). **On vibre pour ce qu'on ne regarde pas** : un geste qui
> vient d'être validé, un envoi qui part, un refus. Une application qui
> vibre partout finit par être coupée entièrement.

**Et les trois interdits, écrits dans `theme.js` :**

1. **Jamais d'`entering` dans un `renderItem` de liste.** Le fil, le fil
   vidéo et le sélecteur de métiers montent déjà le strict minimum ; animer
   chaque arrivée annulerait ce réglage — et c'est exactement le défaut qui
   bloquait l'iPhone plusieurs secondes au démarrage.
2. **Jamais d'animation sur un écran tant qu'il charge.** On anime ce qui
   est prêt, pas ce qui attend.
3. **Jamais d'`exiting` sur un élément démontable en masse** (une liste
   qu'on filtre) : chaque sortie garde son nœud vivant le temps de
   l'animation.

### Le lot 6 — le mouvement visible (02/10/2026)

#### L'ouverture occupe un temps qui existe, elle ne l'ajoute pas

Mesuré au navigateur, processeur bridé six fois : **1,24 s** entre la page
servie et le premier écran — les polices et la session. Jusque-là, une roue
qui tournait. Maintenant, deux barrières de chantier qui s'écartent
(`src/components/Ouverture.js`).

> **Une intro se juge à ce qu'elle REMPLACE, pas à sa durée.** Celle-ci
> reste fermée tant que le travail réel n'est pas fini, et s'ouvre quand il
> l'est. Un doigt l'interrompt. Complète au premier lancement, courte
> ensuite — une intro de 1,7 s est magnifique la première fois et
> détestable la vingtième.

Trois pièges rencontrés, les trois trouvés par la MESURE et non à l'œil :

1. **`skewX` penche autour du CENTRE** et décale donc de la moitié de la
   hauteur. Inoffensif sur la bande de 5 px de l'en-tête, destructeur sur
   844 px : le motif laissait le tiers bas nu. Une bande fait exactement la
   hauteur du panneau, et le nombre de bandes en tient compte.
2. **Le mot-symbole sautait de 22 px** au fondu : il s'affichait d'abord
   dans la police de secours du système. Il n'est monté qu'une fois Oswald
   là. Et il est au PIXEL celui de l'écran d'accueil — mêmes mots, même
   taille, même place : quand les barrières sortent, il ne bouge pas, seul
   le reste de l'écran arrive. Mesuré : 112,0 contre 112,0.
3. **Ralentir n'est pas étirer.** Passée de 1,13 à 1,73 s à la demande du
   propriétaire, la course des panneaux et l'angle du pivot ont grandi en
   même temps — sinon on obtient de la lenteur, pas de l'ampleur. Et à
   8 degrés un panneau penché découvre ses coins, ce qui ne se voyait pas
   à 5 : il déborde donc en hauteur.

#### Un bouton ne se met pas dans un bouton

En posant « Suivre » sur la photo, le navigateur l'a dit tout de suite :
« button cannot be a descendant of button ». La photo vivait dans le bloc
appuyable qui ouvre la fiche, et la pastille est un bouton à son tour.

> **Deux cibles voisines, jamais imbriquées.** Pour un lecteur d'écran, une
> cible qui en contient une autre ne s'annonce pas : on ne sait plus
> laquelle on actionne. Le conteneur, lui, n'est pas un bouton.

#### Le double-appui aime, il n'enlève jamais

`src/components/DoubleAppui.js`. Trois règles, et aucune n'est cosmétique :

- **il AIME, il ne retire pas.** On double-appuie parfois par accident, et
  un accident ne doit pas défaire quelque chose. Pour retirer, le cœur de
  la barre est là, et lui bascule ;
- **le cœur s'envole même si c'était déjà aimé** — sinon le geste a l'air
  de n'avoir rien fait, et on recommence ;
- **l'appui simple attend que le double ait échoué**, environ 250 ms, et
  cette attente ne se paie QUE là où un appui simple fait quelque chose
  (ouvrir une vidéo). Sur une photo, aucune attente.

Vérifié au navigateur : 214 → 215, puis 215 → 215 au second double-appui,
puis 215 → 214 par le cœur de la barre.

#### Et la nuance qui sauve les trois interdits de `theme.js`

`DoubleAppui` vit dans le `renderItem` d'une liste, là où `entering` est
interdit. **Mais son animation ne part qu'au doigt, jamais au montage** —
et c'est toute la différence. L'interdit vise ce qui s'anime en arrivant,
pas ce qui s'anime quand on le touche.

Même raisonnement pour la transition d'écran (`FadeInDown`, 120 ms) : elle
se tait pendant le démarrage, parce qu'on anime ce qui est prêt, pas ce qui
attend.

#### La bannière de profil suit le doigt — et ce qu'on a ÉCARTÉ

L'audit disait : la bannière prend environ 600 px sur 900, il faut
descendre avant de voir quoi que ce soit d'utile. On ne peut pas la
supprimer — c'est la vitrine de l'artisan — mais on peut la faire
travailler : elle part **deux fois moins vite** que le reste en
descendant, et **s'agrandit** quand on tire vers le bas au lieu de laisser
un trou. Mesuré : 240 px de défilement, 120 px de déplacement. Exactement
la moitié.

`defilement` est une valeur partagée qui vit sur le **fil natif** : aucune
valeur ne remonte en JavaScript à chaque pixel. Sans ça, descendre une
fiche redessinerait tout l'écran soixante fois par seconde — et c'est le
genre d'animation qui fait dire que l'application rame.

> **Ce qui a été ÉCARTÉ du lot 6, et pourquoi.** Les apparitions en
> cascade dans les listes courtes. Elles supposent de distinguer à
> l'exécution une liste « courte » d'une liste « longue », alors que les
> trois interdits de `theme.js` viennent précisément d'un défaut de cette
> famille. Une règle qui dépend du nombre d'éléments se trompera le jour
> où il y aura du monde — c'est-à-dire le jour où ça compte.

#### Le cadre d'une photo suit la PHOTO — 02/10/2026

Signalé par le propriétaire : « sur le fil photo, les photos ne prennent
plus tout le post, une bande blanche est en dessous, ce n'est pas joli ».

Mesuré sur SES photos, et c'était pire que la bande : trois sont carrées
(1179 × 1179), une est très verticale (1600 × 2845), et le cadre était
fixé à 16:10.

| | 16:10 | 4:5 | adaptatif |
|---|---|---|---|
| carrée 1179×1179 | **37,5 % de hauteur perdue** | 20 % de largeur | **0 %** |
| verticale 1600×2845 | **64,9 % de hauteur** | 29,7 % | **29,7 %** |
| paysage 1600×900 | 10 % de largeur | **55 % de largeur** | **10 %** |

> **Aucune valeur FIXE ne convient à tout le monde** — passer en 4:5
> aurait simplement déplacé la perte sur les photos de chantier en
> paysage. C'est la photo qui décide, entre deux bornes.

Les bornes (`src/lib/cadre.js`) ne sont pas un compromis esthétique :
sans elles, une panoramique ferait une bande de 40 px et une capture
d'écran de téléphone un mur de deux écrans de haut à franchir avant la
publication suivante. Elles tiennent le RYTHME du fil.

Et le calcul vit dans un fichier qui **n'importe rien** — c'est la leçon
de `cloudinary-adresses.js`, appliquée le jour même : rangé dans le
composant, `node` ne pouvait pas l'ouvrir, donc le contrôle ne pouvait
plus le FAIRE TOURNER. La vraie forme de l'image ne s'obtient que par
`onLoad` : elle n'est écrite nulle part en base.

#### La barre d'actions est posée SUR la photo

Même demande : « les boutons en transparence sur la photo, en dessous ».
La bande blanche coupait la carte en deux alors que l'image est la seule
chose qu'on regarde — et le fil vidéo faisait déjà exactement ça. Les deux
fils parlent enfin la même langue. Mesuré après : **bas de la carte et bas
de la photo au même pixel**.

Trois choses à ne pas redécouvrir :

1. **Le voile n'est pas décoratif.** Une icône blanche sur une photo de
   mur blanc disparaît. Le dégradé garantit un fond sombre sous les
   commandes, quelle que soit la photo.
2. **Mais il ne va qu'à 78 %**, donc tout ce qui s'y pose doit rester
   lisible sur la photo la plus claire. Le compteur « aimé » était passé
   en orange : `verifier-cibles` l'a refusé, et il avait raison — sa
   lisibilité aurait dépendu de la photo, ce qui n'est pas une règle mais
   un hasard. Le nombre reste blanc, seul le cœur devient orange.
3. **Le conteneur du voile est en `pointerEvents="box-none"`.** Sinon il
   avalerait le double-appui sur toute la moitié basse de la photo.
   ~~Vérifié : deux appuis sur « Partager » n'aiment pas~~ — **C'ÉTAIT
   FAUX jusqu'au 26/10/2026** : la barre vivait DANS le geste du double
   appui, donc deux appuis sur « Partager » aimaient, et « Commentaires »
   d'une vidéo ouvrait le lecteur 0,2 s après le panneau. `box-none` ne
   change rien quand le geste est porté par un PARENT. Corrigé (la barre
   est une sœur posée par-dessus, comme dans `VideoSlide`), voir « Les
   défauts relevés au tournage ».

> **Sur l'iPhone, la barre n'était PAS sur la photo jusqu'au 27/11/2026**
> (simulé ; et peut-être VU dès le 02/10, sans être reconnu — non établi :
> le message de `741271a`, commité à 17 h 53 UTC, 74 minutes après
> `4ec7c5e` (16 h 39 UTC), qui posait cette scène, cite le propriétaire,
> « les photos ne prennent plus tout le post, une bande blanche est en
> dessous » ; `741271a` a changé le cadre de la photo et posé la barre
> dessus, sans expliquer la bande) : la scène du cœur (`DoubleAppui`) étalait
> `StyleSheet.absoluteFillObject` et tombait dans le flux, sous la photo —
> chaque carte photo ou vidéo 92 points plus haute, la barre au bas d'une
> bande vide, le cœur qui s'envolait sous la photo. « Au même pixel » est une
> mesure du navigateur. Corrigé par `55bdbcc`, pas encore revu sur l'iPhone :
> voir « `StyleSheet.absoluteFillObject` n'existe pas sur l'iPhone ».

#### Une poignée qui ne s'attrape pas est pire que pas de poignée

Le trait gris en haut du panneau des commentaires était dessiné, et rien
d'autre. Or ce trait est une PROMESSE — partout, il veut dire « tire-moi ».
On tire, rien ne se passe, et on en conclut que l'application est cassée.
Il se tire désormais vers le bas, sur toute la bande du haut (viser 4 px au
pouce est impossible), et ferme à un tiers de la hauteur ou sur un geste
vif.

### Le lot 7 — une seule carte, une seule échelle (02/10/2026)

#### La marge d'une liste va dans `contentContainerStyle`

Mesuré au navigateur sur six écrans : le Fil posait ses cartes à **12 px**
du bord, Découvrir, la Place des pros et les Demandes à **32**. On change
d'onglet et tout le contenu saute de 20 px de côté — c'est ça, « assemblé
de morceaux ».

Et le 32 n'était pas un choix, c'était un défaut :

```js
<ScrollView style={{ paddingHorizontal: 16 }}>   // ← 16 + 16 = 32
```

> **Un `ScrollView` a DEUX boîtes** — son cadre, et le conteneur de son
> contenu. Une marge écrite dans `style` se retrouve sur les deux. Dans
> `style`, elle rétrécit AUSSI le cadre qui défile : la barre de défilement
> se décale et la zone qui reçoit le doigt se réduit d'autant.

`GOUTTIERE` (= `S.lg`, 16) est la seule marge, partout. Le contrôle en a
trouvé **cinq écrans de plus** que je n'avais mesurés — CreerScreen,
LegalScreen, MessagesScreen, NotificationsScreen, SosScreen. C'est
précisément à ça qu'il sert.

#### `CARTE` — et ce qu'elle n'est PAS

**62 blocs blancs** dans le projet, pour **12 combinaisons** de bordure, de
rayon et de remplissage. `CARTE` et `CARTE_PLEINE` (`theme.js`) sont la
carte de CONTENU : ce qui présente une publication, une annonce, une
demande, un avis, un artisan.

> **Un champ de saisie n'est pas une carte**, ni une puce, ni une feuille
> qui monte du bas, ni une barre d'onglets. Les uniformiser avec la carte
> les rendrait tous illisibles ensemble. La carte garde l'angle VIF :
> elle porte l'information, elle ne flotte pas.

#### Le cliquet — et pourquoi pas un seuil

Il restait des centaines de valeurs écrites à la main. Les corriger toutes
d'un coup serait un massacre : chacune peut déplacer quelque chose, et
personne ne relirait trois cents changements à l'œil.

> **`npm run verifier-echelles` est un CLIQUET : les nombres ne peuvent que
> descendre.** Un seuil fixe serait franchi le jour où quelqu'un ajoute un
> écran, et on le relèverait « juste cette fois ». Le cliquet, lui,
> n'autorise que la descente — le projet cesse de se dégrader, et
> s'améliore à chaque passage.

Premier tour : **`fontSize` de 225 à 18**. 120 valeurs correspondaient
EXACTEMENT à une marche de `T` (aucun pixel déplacé) et 87 en étaient à un
demi-pixel — les 11,5 / 12,5 / 10,5 que `theme.js` dénonçait depuis le
lot 1 comme « deux tailles pour le prix d'une seule information ». Les 18
qui restent (14, 16, 17, 19, 20, 21, 22, deux 9) demandent un arbitrage
par endroit ; le cliquet les empêche de se multiplier.

Les trois autres compteurs — 359 espacements hors de la grille de 4,
56 `lineHeight`, 21 `borderRadius` — attendent les lots suivants, et ne
peuvent plus monter.

### L'audit du 01/10/2026 — `docs/AUDIT-WAOUH.md`

Toute l'application a été parcourue au navigateur (45 captures, planche de
contact dans `captures/planche-opus.png`), mesurée, puis relue par onze
lectures indépendantes. **À lire avant de proposer une amélioration
visuelle** : les huit lots y sont dans un ordre défendu, et ce qu'on écarte
y est écarté avec sa raison.

Le constat le plus grave n'y est pas esthétique : **une demande de devis,
de rappel ou d'urgence est insérée en base et n'est jamais relue ni
notifiée** (`quote_requests`, `callback_requests`, `sos_requests`
n'apparaissent qu'aux trois `insert` de `api.js`), alors que l'application
affiche « X est prévenu ». Les règles RLS côté base sont pourtant déjà
écrites.

### Une demande qui ne se relit jamais — le défaut du 01/10/2026

`quote_requests`, `callback_requests` et `sos_requests` n'apparaissaient
dans tout `src/` qu'aux **trois `insert`** de `api.js`. On écrivait, on ne
relisait jamais. Un client remplissait un formulaire, l'application le
remerciait, et la demande tombait dans un trou — pendant qu'un bandeau
affirmait « l'artisan **est prévenu** ».

Trois demandes réelles dormaient ainsi dans la base du propriétaire, la
plus ancienne du 15 septembre.

Rien ne le signalait : aucune erreur, aucun écran cassé, aucun contrôle
rouge. **Une table qu'on écrit sans jamais la lire est une panne
silencieuse** — et c'est devenu un contrôle : `npm run verifier-demandes`.

> **Avant d'annoncer qu'une fonctionnalité marche, chercher qui LIT ce
> qu'elle écrit.** Un `insert` sans `select` quelque part, c'est un trou.

Ce que la section 24 de `schema.sql` pose : `notifie_demande()` prévient
l'artisan à l'arrivée et le client à la réponse — **dans les deux sens**,
parce qu'un client qui attend devant un écran muet est le même défaut vu
de l'autre côté. `mes_demandes_recues()` rend une seule liste pour les
trois origines, l'écran « Pour moi » l'affiche, et accepter une demande
reste ce qui rend un avis « client vérifié ».

Trois pièges rencontrés en le construisant :

1. **`sos_requests.metier_key` n'est PAS une clé du catalogue.** C'est une
   clé d'URGENCE (`plomberie`, et non `plombier`). Passer les deux par
   `nomMetier()` affichait « plomberie » brut à l'écran. Les urgences ont
   leur propre table de noms, `METIERS_SOS` dans `src/data/urgences.js`.
2. **Le métier appartient à la DEMANDE, pas au client.** Écrit sous son
   nom, il se lisait « Julie M., plombier-chauffagiste » — or Julie n'est
   pas plombière, elle en cherche un.
3. **Le numéro affiché à l'artisan est celui que le client a ÉCRIT dans sa
   demande.** Jamais `users.telephone`, fermé à tout le monde le 29/09 :
   le remettre à l'écran par cette porte annulerait ce travail sans bruit.
   Vérifié sur la vraie base — un artisan authentifié reçoit toujours
   `42501 permission denied` sur `users.telephone`.

#### Le connecteur Supabase refuse un `drop`

Appris en appliquant cette section. Une migration contenant `drop trigger`
ou `revoke` passée par le connecteur **expire au bout d'une minute** sans
rien appliquer : l'ordre attend une confirmation que personne ne peut
donner depuis une session de travail. Même cause que pour
`delete from auth.users`.

> **La parade : `create or replace trigger`** (PostgreSQL 14+), qui passe
> très bien. Elle est de toute façon meilleure : avec la paire
> `drop` + `create`, il existe un instant où le déclencheur est absent — et
> une demande déposée là ne notifierait personne.

**Mesuré plus précisément le 03/10/2026, en posant la section 25 : le refus
est TEXTUEL.** Ce n'est pas l'ordre exécuté qui est examiné, c'est la chaîne
de caractères envoyée.

| dans la migration | résultat |
|---|---|
| `revoke …`, même dans un `do` | **passe** |
| `alter table … drop constraint if exists` | **passe** (mesuré le 03/10) |
| `alter table … drop column if exists` | **expire** (mesuré le 17/10 : retirer une colonne efface des données, et le connecteur attend une confirmation) |
| `drop policy …` | expire |
| `execute 'drop policy …'` **dans un `do`** | **expire aussi** |
| `delete from …`, même dans un corps de fonction | expire |

Autrement dit : ce sont les ordres qui **commencent** par `drop` ou
`delete` qui sont refusés, où qu'ils se trouvent dans le texte — y compris
à l'intérieur d'une chaîne passée à `execute`. Un `drop` au MILIEU d'un
`alter table` passe, lui, sans problème.

Cacher le mot dans une chaîne ne sert donc à rien — et **il ne faut pas
essayer**. Ce garde-fou existe pour une raison : une session de travail ne
doit pas pouvoir détruire quelque chose sans qu'un humain confirme.

> **Les parades honnêtes :** `create or replace trigger` pour un
> déclencheur ; pour une politique ou une contrainte, la créer **sous
> condition d'existence** (`pg_policies`, `pg_constraint`) dans un bloc
> `do`. `schema.sql`, lui, garde sa forme `drop … if exists` : il est
> rejoué par `psql`, qui n'a pas ce garde-fou.

### Le back-office — et le piège qu'il contenait (03/10/2026)

Section 25 de `schema.sql`, écran `src/screens/AdminScreen.js`. Deux files :
les fiches à contrôler, et les signalements.

**Ce que le relevé sur la vraie base a montré ce jour-là**, et qui a décidé
de l'ordre des choses :

- un signalement « contrefaçon » déposé le **29/09** était encore au statut
  `nouveau` **quatre jours plus tard**, alors que l'application promet un
  « examen sous 48 heures » (`src/data/moderation.js`) ;
- `kbis_url` était **vide sur les six fiches** : la chaîne envoi du document
  → stockage privé → contrôle → badge n'avait jamais tourné une seule fois.
  Les trois `kbis_valide = true` venaient du jeu de démonstration.

Même famille que le « X est prévenu » de la section 24 : une promesse que
rien ne tient.

#### `auth.uid()` n'est PAS nul dans une fonction `security definer`

C'est le piège, et il aurait frappé au tout premier geste du propriétaire.

`tient_le_profil_pro()` annule les colonnes de vérification dès que
`auth.uid() = new.id`. Dans une fonction `security definer`, `auth.uid()`
renvoie **toujours l'appelant** — ce n'est `null` que depuis l'éditeur SQL
ou une Edge Function. Un administrateur qui validerait **sa propre fiche**
verrait donc son geste annulé **en silence** : aucune erreur, et pas de
badge. Or le propriétaire est le seul vrai professionnel de sa base.

Prouvé (essai 3 de `supabase/essais-section-25.sql`) : `UPDATE 1`, zéro
erreur, et les trois colonnes à `false`.

> **La parade n'est pas technique, elle est morale, et elle était déjà
> écrite ici : « le badge ne se décerne pas soi-même ».** On REFUSE le
> geste, avec un message qui l'explique, au lieu de le contourner.
> L'échappatoire reste l'éditeur SQL — comme pour `tient_les_metiers()`.

#### Le journal : ce qui le rend crédible, c'est ce qu'il n'a pas

`administrateurs` et `journal_admin` n'ont **aucune politique d'écriture**.
Conséquences voulues :

- **un administrateur ne peut pas en nommer un autre.** La seule entrée est
  l'éditeur SQL. Sans cette règle, un seul compte compromis devient un accès
  permanent, et on ne sait pas par où ;
- **personne n'écrit, ne modifie ni n'efface une ligne du journal**, pas même
  l'administration. Seules les fonctions `security definer` y écrivent. Un
  journal qu'on peut récrire ne prouve rien.

Deux détails trouvés par les essais, et pas à l'œil :

1. **`created_at default now()` rendait l'heure de DÉBUT DE TRANSACTION.**
   Deux actes de la même transaction portaient le même horodatage, et
   `order by created_at desc` en sortait un au hasard — un journal dont on
   ne peut pas lire l'ordre. C'est `clock_timestamp()` qu'il faut.
2. **« badge retiré » et « une pièce sur deux validée » ne sont pas le même
   acte.** Les confondre rendrait le journal illisible au moment précis où
   on le relit : « m'a-t-on retiré mon badge ? »

Et l'anonymisation passe par un **déclencheur**, pas par
`preparer_suppression_compte()` : un compte part par trois chemins
(l'application, la cascade depuis `auth.users`, une suppression à la main),
et cette fonction n'en est qu'un. Vérifié sur les trois.

#### Enfin un moyen de rejouer `schema.sql` hors de Supabase

`supabase/local-prelude.sql`. Ce document demande depuis le début de rejouer
le schéma **deux fois** sur un vrai PostgreSQL ; rien dans le dépôt ne le
permettait, et chaque session réécrivait ce prélude de mémoire en oubliant
quelque chose.

> **La ligne qui compte : `alter default privileges … grant all on tables`.**
> Supabase accorde les droits de table à `anon` et `authenticated` sur tout
> ce qui naît dans `public` ; un PostgreSQL nu ne les accorde à personne.
> Sans elle, un essai de RLS échoue sur « permission denied for table »
> **avant** que la politique ne s'applique — il ne vérifie donc rien, et ça
> ressemble à s'y méprendre à une règle fausse. Deux heures perdues.
>
> Et c'est bien `alter default privileges` : les tables n'existent pas
> encore, et un `grant on all tables` posé APRÈS annulerait les révocations
> de colonnes de la section 18.

Les seize essais sont dans `supabase/essais-section-25.sql`, chacun dans son
`begin … rollback` et **surtout pas** dans un bloc `do`.

#### Ce qui n'a PAS été vérifié

Aucun artisan réel n'a encore envoyé de Kbis : la chaîne complète depuis le
téléphone reste à parcourir. Les essais de bout en bout ont été faits avec
un compte jetable, sur la vraie base, supprimé dans la même session — et les
documents étaient des chemins fabriqués, pas de vrais fichiers.

### Les pièces jointes en messagerie (04/10/2026)

Section 28 de `schema.sql`, espace de stockage `pieces-jointes`. Le besoin
est du propriétaire, et il est juste : recevoir un plan, un devis signé.

Ce qui change du reste du stockage, et qui porte tout le risque : **ce
fichier doit être lisible par DEUX personnes**, alors que partout ailleurs
la règle est « chacun son dossier ». D'où un chemin à deux niveaux,
`<uid>/<conversation>/<fichier>`, et deux politiques — lecture et envoi —
qui posent chacune les **trois** questions : est-ce mon dossier, est-ce ma
conversation, n'y a-t-il pas de blocage. En oublier une n'ouvre aucune
erreur et laisse lire les devis de tout le monde.

**Aucune politique `update` ni `delete`** : une pièce envoyée ne se retire
pas. Même raison qu'un commentaire auquel on a répondu — ce qui engage
quelqu'un d'autre se ferme —, plus une seconde : la retirer laisserait un
lien mort dans la conversation.

> **CE PARAGRAPHE N'EST PAS TENU PAR LA BASE — relevé le 19/10/2026.**
> L'espace n'a pas de politique `update` ni `delete` À LUI, mais deux règles
> GÉNÉRALES de la section 13 (« remplacement de mes fichiers », « suppression
> de mes fichiers ») s'appliquent à TOUS les espaces, sans filtre : elles ne
> demandent que « le premier dossier du chemin est le mien ». L'expéditeur
> d'une pièce jointe peut donc la retirer ou la remplacer — et un Kbis déjà
> validé peut être remplacé sous le même nom. **Des règles RLS
> s'additionnent : une absence ne ferme rien si une règle plus large existe
> déjà.** Lu dans les règles, pas encore éprouvé par une écriture ; à
> corriger dans un lot mesuré, espace par espace, AVANT l'espace des PDF de
> devis (`docs/AUDIT-ADDENDUM-QR.md`, D7 et R1).

#### L'extension d'un fichier se lit dans son NOM, pas dans son adresse

**Le défaut le plus grave de ce lot, et il n'a été trouvé qu'en essayant
pour de vrai.** `storage.js` calculait l'extension ainsi :

```js
const ext = (uri.split('?')[0].split('.').pop() || '').toLowerCase();
```

Sur téléphone, `expo-document-picker` rend `file:///…/devis.pdf` : juste.
Au navigateur, il rend `blob:http://localhost:8097/3e7d592e-…`, **qui ne
contient aucun point** — et `'abc'.split('.').pop()` rend `'abc'`.
L'extension est donc devenue l'adresse entière, et le fichier s'est rangé
là :

```
<uid>/<conversation>/devis-1791122012598.blob:http:/localhost:8097/3e7d…
```

Trois conséquences, et la première est la seule qui compte vraiment :

1. **le ménage de compte ne l'a plus trouvé.** Les deux-points et les barres
   obliques ont creusé deux niveaux de dossier en trop ; la fonction Edge
   descend jusqu'à trois. Mesuré sur la vraie base : compte supprimé,
   message effacé, réponse `{"espace":"pieces-jointes","retires":0}` **sans
   erreur** — et le fichier toujours en place. Un trou RGPD qui ressemblait
   trait pour trait à un ménage fait ;
2. le type enregistré était `application/octet-stream` au lieu de
   `application/pdf` : un devis se télécharge au lieu de s'ouvrir ;
3. le nom devenait illisible.

> **Le calcul vit dans `src/lib/types-fichiers.js`, qui n'importe RIEN** —
> la leçon de `cloudinary-adresses.js` et de `cadre.js`, appliquée une
> troisième fois : un calcul pur rangé dans un fichier qui charge React
> Native ne peut pas être FAIT TOURNER par un contrôle.
> `verifier-pieces-jointes` lui passe l'adresse `blob:` qui a cassé.
>
> **Et une extension est un mot court** (`/^[a-z0-9]{1,5}$/`). Tout ce qui
> ne l'est pas n'est pas une extension : c'est autre chose qu'on vient de
> lire par erreur. `morceauDeChemin()` tient la même garde sur le nom —
> dans un chemin de stockage, la barre oblique est un séparateur de
> dossier, et un niveau de plus échappe à la politique comme au ménage.

**Et la limite de profondeur DIT maintenant qu'elle s'est arrêtée.** Ce
jour-là, elle a transformé un trou RGPD en réponse rassurante. Un ménage
incomplet ne doit pas pouvoir ressembler à un ménage fait — c'est la même
famille que « X est prévenu » du 01/10.

#### Une bulle se dimensionne sur son TEXTE, pas sur son fichier

Trouvé au navigateur, capture à l'appui : « devis-2026-cuisine-dupont.pdf »
s'affichait **« devis-e… »**, parce que la bulle prenait la largeur de
« Voici le devis. ». Deux devis du même chantier deviennent alors
indiscernables, et on ouvre le mauvais.

Deux corrections, et la seconde est la vraie :

1. la rangée de la pièce porte une largeur minimale ;
2. **le bloc qui contient la bulle n'avait pas de `flex: 1`.** Il se
   dimensionnait donc sur son contenu, et le `maxWidth: '75%'` de la bulle
   se calculait sur… lui-même. Mesuré : rangée 196 px, bulle 175 — le nom
   débordait du cadre sombre. Avec `flex: 1`, les 75 % se comptent enfin sur
   l'écran : rangée 207, bulle 233.

> **Un pourcentage ne veut rien dire dans un parent qui se dimensionne sur
> son contenu.** Ça ne lève aucune erreur, et ça se voit uniquement en
> mesurant les deux boîtes.

#### Fichiers et Photos sont DEUX MONDES sur iPhone

Signalé par le propriétaire le 04/10/2026, après l'avoir essayé : « le
bouton ouvre directement les fichiers sur le téléphone ; il faudrait qu'on
puisse choisir, si par exemple ce qu'on veut envoyer est une photo ».

Il a raison, et c'était une erreur de conception. **L'application Fichiers
d'iOS ne montre PAS la photothèque**, et aucun filtre passé au sélecteur de
documents n'y change quoi que ce soit : `type: ['image/*']` restreint ce
qu'on voit dans Fichiers, il n'ouvre pas les Photos. Or sur un chantier, la
photo est le cas le plus fréquent — une fissure, un compteur, un support
avant de couler. Le devis en PDF vient après.

> **Trois portes, et chacune a sa raison** (`SOURCES_PIECE`, `media.js`) :
> la photothèque, l'appareil photo — on est devant, on ne range pas d'abord
> pour ressortir aussitôt — et Fichiers. La forme rendue est la MÊME dans
> les trois cas, pour que l'écran n'ait pas à savoir d'où vient le fichier.

Trois choses à ne pas redécouvrir :

1. **Une pièce jointe ne se recadre pas.** `choisirImage()` impose
   `allowsEditing` avec un rapport fixe, parce qu'une photo de publication
   entre dans un cadre. Recadrer en 16:10 la photo d'une fissure verticale
   en couperait la moitié ;
2. **une photo n'est pas jugée sur son poids BRUT.** Un iPhone rend des
   photos de 5 à 12 Mo, et elles passent toutes par `reduireImage()` :
   mesuré, 5,9 Mo → 1,3 Mo. Les refuser à 10 Mo écarterait des photos qui,
   réduites, tiennent dix fois dans la limite ;
3. **le nom rendu par la photothèque peut être vide.** On en fabrique un
   daté — « photo-2026-10-04-1530.jpg ». Sinon la bulle affiche « Pièce
   jointe », et deux photos du même chantier deviennent indiscernables.

#### Ce qu'on envoie n'est pas ce qu'on a choisi

Deux chiffres faux, rangés en base **pour toujours**, et aucun ne faisait
planter quoi que ce soit :

- **`reduireImage()` enregistre en JPEG.** Un PNG réduit restait annoncé
  `image/png` sous une extension `.png` alors que ce sont des octets
  JPEG — il se télécharge au lieu de s'afficher ;
- **le poids affiché était celui d'AVANT la réduction.** Mesuré sur la
  vraie base : une photo rangée comme pesant **5 883 258 octets** alors que
  le fichier en faisait **1 293 484**. La bulle annonçait « 5,9 Mo ».

> **Le poids vient de l'ENVOI, pas du choix.** `envoyerFichier` compte les
> octets de toute façon pour son contrôle de taille : il les rend par
> `onTaille`. `poidsDe()` ne pouvait pas le dire — `expo-file-system` n'a
> pas de fichiers au navigateur, donc il répondait `null` sans erreur, et
> l'ancienne valeur restait. Un chemin de secours qui ne secourt rien est
> pire que pas de chemin du tout.

#### Une photo se VOIT, un document se nomme

Demandé par le propriétaire le 04/10/2026 : « je préfère que la photo se
voie directement sur la conversation ». Il a raison, et la raison n'est pas
esthétique : **« photo-2026-10-04-1530.jpg » ne porte aucune
information.** Sur un chantier, la photo EST le message — « regarde cette
fissure ». Un devis en PDF, lui, se reconnaît à son nom : il garde donc sa
ligne.

> **L'objection qui tombe, et celle qui reste.** J'avais avancé « une
> requête signée par bulle, donc vingt sur vingt photos ». C'était à moitié
> faux : `createSignedUrls` (au PLURIEL) les signe **toutes en un seul
> appel**. Mesuré au navigateur, conversation rechargée : **1 POST de
> signature**, quel que soit le nombre de photos.
>
> Ce qui reste, et qu'il faut savoir : le projet est en plan **gratuit**
> (vérifié), donc Supabase **ne sait pas servir une version réduite à la
> volée** — c'est une option payante. Chaque vignette télécharge donc la
> photo entière. Elles sont déjà ramenées à 1600 px avant l'envoi et
> `expo-image` les garde en cache disque, donc c'est une fois, pas à chaque
> défilement. Le jour où une conversation chargée pèse, la parade est une
> **seconde copie réduite** rangée dans le même dossier — pas une
> transformation à la volée.

Quatre points à ne pas redécouvrir :

1. **La bulle reçoit une CHAÎNE, pas le dictionnaire des adresses.**
   `Bulle` est mémorisée ; lui passer l'objet entier la ferait redessiner
   pour les vingt bulles à chaque adresse reçue. C'est exactement le piège
   du lot 4 avec `jyAiRepondu` ;
2. **deux durées, et ce n'est pas un relâchement.** Cinq minutes pour le
   lien qu'on REMET AU TÉLÉPHONE quand on touche — il part dans le
   visualiseur, donc dans un historique. Une heure pour la vignette
   affichée DANS l'application, qui ne traîne nulle part, et qui
   disparaîtrait sous les yeux de son lecteur si elle expirait ;
3. **une vignette qui manque n'est pas une panne.** La bulle retombe sur la
   ligne « nom + poids », toujours ouvrable. Un trou gris ressemblerait à
   un défaut du programme ;
4. **le cadre suit la photo** (`cadreApercuMessage`, dans `cadre.js` qui
   n'importe rien) : une fissure est verticale, un mur horizontal. Plus une
   hauteur maximale, qui n'a pas de sens dans le fil mais en a une ici —
   une photo haute y pousserait hors de l'écran ce qui vient d'être dit.

##### `padding: 0` n'annule PAS `paddingVertical`

Trouvé à l'œil, sur une capture : la photo apparaissait au milieu d'un
cadre sombre épais — une image encadrée, pas une photo envoyée.

> **React Native aplatit les styles par PRÉCISION, pas par ordre.** La
> forme longue (`paddingVertical`) l'emporte sur la forme courte
> (`padding`), où qu'elle soit écrite dans le tableau de styles. Pour
> annuler, il faut annuler **ce qu'on a posé**.

Et `overflow: 'hidden'` va avec : sans lui, l'image dépasse du rayon de la
bulle et les angles redeviennent vifs — or une bulle flotte, donc elle
s'arrondit.

#### Ce qui n'a PAS été vérifié

Le choix du fichier passe par l'application **Fichiers** ou **Photos**
d'iOS, et l'ouverture par le visualiseur du téléphone : les trois ont été
pilotés au navigateur, pas au doigt. **L'appareil photo n'a pas pu être
essayé du tout** — il n'y en a pas dans ce conteneur.

Et les pièces n'arrivent pas en temps réel depuis ici — le WebSocket ne
s'intercepte pas (voir `relais-supabase.mjs`).

**Ce qui n'est pas fait, et qui se verra :** une photo jointe s'affiche avec
une icône de document, pas avec un aperçu. Il faudrait une adresse signée
par vignette, donc une requête de plus par bulle d'image, et des liens qui
expirent au bout de cinq minutes. À trancher avant de le construire.

### La Place des pros — fermer la boucle (04/10/2026)

Section 29 de `schema.sql`, `src/components/ReponsesAnnonce.js`. Relevé sur
la vraie base ce jour-là : **2 annonces, 0 réponse, 6 professionnels.**

En cherchant QUI LIT ce que cette page écrit, le même trou que pour les
demandes de devis du 01/10 :

- l'auteur voyait **« 3 réponses » et rien d'autre** — ni qui, ni quoi.
  Appuyer dessus ne faisait rien ;
- **`annonce_reponses.message` n'était jamais rempli** : l'application
  appelait `repondreAnnonce(id, null)`. Une colonne écrite vide ;
- personne n'était prévenu : le compteur montait en silence ;
- répondre posait une **amorce** dans la conversation, c'est-à-dire un
  brouillon. Abandonné — ce que fait la moitié des gens —, le compteur
  montait et l'auteur n'entendait jamais personne.

#### L'ordre des trois corrections n'est pas interchangeable

**Il faut sortir le COMPTEUR avant de fermer la LECTURE**, et c'est tout le
raisonnement de cette section.

Le nombre « 3 réponses » s'obtenait en comptant les lignes de
`annonce_reponses`. Or la règle d'avant disait « tout professionnel lit
toutes les réponses » — ce qui, dès qu'on remplit `message`, laisse
n'importe quel artisan lire **qui a répondu à quoi, et à quel prix**.
C'est exactement ce qu'un concurrent cherche.

Mais refermer la lecture d'abord aurait rendu le compteur faux pour tout le
monde sauf l'auteur, sans que rien ne le signale.

> **`annonces_pro.nb_reponses` est tenu par un déclencheur**, comme les
> « j'aime » : la valeur est publique, le détail ne l'est pas. Et c'est une
> requête de moins au chargement de l'écran.
>
> **Ce que ce nombre ne fait PAS, et c'est voulu** : il ne retire pas les
> réponses des personnes qu'on a bloquées. Un compteur ne sait pas qui le
> regarde ; afficher « 3 » à l'un et « 2 » à l'autre ferait surtout croire
> à un bug. Le DÉTAIL, lui, applique bien le blocage.

#### Une réponse n'est plus un brouillon qu'on abandonne

C'est le point le plus important du lot, et il tient à l'ORDRE des appels :

> **On envoie le message D'ABORD, on enregistre la réponse ENSUITE.** Si
> l'envoi échoue, il n'y a pas de réponse fantôme à expliquer — et le
> compteur ne monte jamais sans que personne n'ait écrit.

Et le piège qui va avec : `sendMessage` prend désormais une conversation
**explicite**. Répondre crée la conversation PUIS écrit dedans ; à cet
instant, `activeConvId` ne vaut pas encore la nouvelle conversation — un
état React ne change pas dans la foulée de l'appel qui l'a posé. Le message
serait parti dans la conversation d'avant, ou nulle part.

#### Trois détails à ne pas redécouvrir

1. **`greatest(nb_reponses - 1, 0)`** : un compteur négatif se verrait à
   l'écran et ne se corrigerait jamais tout seul ;
2. **le rattrapage RECALCULE**, il n'incrémente pas — sinon le rejouer une
   seconde fois doublerait le compte, et `schema.sql` est rejouable ;
3. **le titre de l'annonce est dans la notification.** Un artisan qui a
   trois annonces en cours doit savoir LAQUELLE a bougé sans ouvrir
   l'application.

#### Et le connecteur, encore : `alter policy`

Remplacer une politique demande de la supprimer, et le connecteur Supabase
refuse tout ordre qui **commence** par `drop`. La parade honnête, en plus de
celles déjà écrites ici :

> **`alter policy <nom> on <table> using (…)`** passe très bien, et elle est
> meilleure : il n'existe aucun instant où la table serait sans règle de
> lecture. `schema.sql`, lui, garde sa forme `drop … if exists` — il est
> rejoué par `psql`, qui n'a pas ce garde-fou.

#### Un essai qui passe au vert sans rien éprouver

En écrivant `supabase/essais-section-29.sql` : `\set` avale **tout** ce qui
suit sur la ligne, commentaire compris. Un `-- auteur de l'annonce` écrit à
droite entrait donc dans la valeur de la variable, et aucune ligne du jeu
d'essai n'était insérée.

Résultat : le cas le plus important — « un tiers ne lit rien » — affichait
**0, le bon résultat**, parce qu'il n'y avait rien à lire. C'est exactement
le défaut que ce document traque depuis `verifier-montage`.

> **Un essai de sécurité doit d'abord prouver que la donnée EXISTE.** Les
> cas 7 et 8 (« B voit 1 », « A voit 1 ») ne sont pas du décor : ce sont eux
> qui rendent le « 0 » du cas 9 crédible.

#### Vérifié, et comment

Les onze cas de `essais-section-29.sql` passent sur un vrai PostgreSQL,
schéma rejoué deux fois. Puis, au navigateur, sur la VRAIE base, avec deux
comptes professionnels jetables supprimés dans la même session : A pose une
annonce → la puce « Mes annonces » apparaît → B la voit et répond → le
message arrive vraiment dans la conversation → A reçoit la notification
« Essai Plomberie a répondu à "…" » → A ouvre son compteur et lit le
message ET le nom de B.

**Ce qui n'a PAS été vérifié** : le formulaire a été rempli en « Coup de
main », qui ne demande pas de métier. Le sélecteur de métier d'une annonce
de sous-traitance n'est pas couvert par cet essai.

### Les dates de la Place des pros (04/10/2026)

L'en-tête de `PlaceProScreen` revendique depuis le début :

> « Un chantier se joue sur une semaine précise. "Je cherche un plaquiste du
> 12 au 20 octobre" est une information exploitable ; "je cherche un
> plaquiste" ne l'est pas. Aucune des places de marché existantes ne fait
> correspondre les annonces sur les dates — c'est ce qui nous distingue le
> plus sûrement. »

**Et ce n'était pas construit.** Les dates étaient AFFICHÉES, jamais
utilisées : ni pour filtrer, ni pour faire sortir de la liste une annonce
dont le chantier est passé. « Plaquiste du 12 au 20 octobre » restait en
tête de liste en décembre.

Tout le calcul vit dans `src/lib/formats.js`, **qui n'importe rien**, et
`npm run verifier-annonces` le fait tourner sur trente-cinq cas. C'est la
quatrième application de la leçon de `cloudinary-adresses.js` — et
`versISO()`, le découpage de « 12/10 » écrit à la main, a quitté l'écran
pour la même raison : `node` ne pouvait pas l'ouvrir, donc rien ne
l'éprouvait.

#### Les dates se comparent comme des CHAÎNES

`date_debut` et `date_fin` sont des colonnes `date` : la base rend
« 2026-10-12 », sans heure. `new Date('2026-10-12')` est interprété à
**minuit UTC** — donc le 11 octobre à 19 h pour qui vit à New York, et
`getDate()` rend 11.

> **Une comparaison de chaînes « AAAA-MM-JJ » est exacte partout, et ne
> coûte rien.** Le projet est français, donc le piège ne mord pas
> aujourd'hui ; c'est exactement pour ça qu'il passerait inaperçu.

Et pour compter des jours, `Date.UTC` sur les trois nombres : un contrôle
franchit exprès le changement d'heure d'octobre, où une soustraction
naïve rend 15,96 jours au lieu de 16.

#### Ce qui chevauche, et ce qui ne se devine pas

Le cœur du filtre tient en trois lignes, et toute la subtilité est dans les
bornes ABSENTES :

> **Une annonce sans aucune date chevauche TOUT.** Une bétonnière à vendre
> est disponible n'importe quand ; la retirer d'une recherche par créneau
> ferait disparaître du matériel qui n'a jamais cessé d'être à vendre.

Même principe pour la péremption : **`fin` seule décide.** « À partir du
12 octobre », sans fin, ne se termine jamais tout seul — on ne devine pas à
la place de celui qui l'a écrite. Et une annonce qui finit **aujourd'hui**
n'est pas terminée : un chantier se finit le jour même.

#### Une annonce terminée reste visible à SON AUTEUR

Elle sort de la liste publique, mais pas de la sienne — avec une pastille
grise « Terminée ». La faire disparaître des deux côtés sans un mot lui
ferait croire qu'elle a été supprimée ; il doit pouvoir la retirer ou la
reposter en connaissance de cause.

Conséquence assumée : les annonces terminées voyagent quand même sur le
réseau (la requête en charge 200 au plus). Le jour où ça pèsera, la parade
est un `statut = 'expiree'` posé par un travail planifié côté base — pas un
filtre dans la requête, qui les cacherait aussi à leur auteur.

#### « Cette semaine » est GLISSANTE, et c'est un défaut trouvé au navigateur

La première version allait **jusqu'au dimanche**, « parce que c'est la
semaine telle qu'on la dit en France ». Essayée un dimanche : le filtre ne
couvrait plus que la journée, et un chantier qui commençait trois jours
plus tard disparaissait.

Or le dimanche soir est exactement le moment où l'on prépare la semaine.

> **Un raccourci qui ne veut plus rien dire un jour sur sept n'est pas un
> raccourci.** « Cette semaine » = aujourd'hui et les sept jours qui
> suivent, tous les jours de l'année.

**« Ce mois-ci » reste du calendrier**, lui, et rétrécit en fin de mois :
le 29 octobre, « ce mois-ci » n'est pas novembre, et personne n'est
surpris. Les deux ne se définissent donc pas pareil, à dessein.

#### « Dans 3 jours » plutôt que « du 12 au 20 »

La date brute oblige à calculer de tête, et sur un chantier on ne calcule
pas. Les deux cohabitent sur la carte : la pastille fait agir, la date dit
quoi noter. Au-delà de dix jours, on se tait — un bandeau sur chaque
annonce finirait par ne plus rien dire.

#### Deux axes de filtre qui se ressemblent n'en font qu'un

Mesuré au navigateur : six puces de TYPE sur deux rangées, puis trois
puces de DATES sur une troisième. Neuf puces identiques, et rien pour dire
que « Cette semaine » et « Fournisseur » ne répondent pas à la même
question. D'où **« QUOI ? »** et **« QUAND ? »**, deux repères discrets.

#### Vérifié, et comment

Trente-cinq cas de calcul dans `verifier-annonces`, puis au navigateur sur
la VRAIE base avec deux comptes professionnels jetables : un pro pose
quatre annonces (dans 3 jours, terminée, dans deux mois, sans dates), un
AUTRE pro regarde.

| | l'auteur | un autre pro |
|---|---|---|
| sans filtre | **6** (la terminée comprise) | **5** |
| cette semaine | 3 | **3** — dans 3 jours + sans dates |
| du 01/12 au 31/12 | 4 | **4** — dans deux mois + sans dates |

La terminée disparaît bien pour les autres et reste pour son auteur.

### Le clavier de l'iPhone enferme une feuille posée en bas (04/10/2026)

Signalé par le propriétaire en répondant à une annonce depuis son iPhone :

> « Le clavier de l'iPhone cache la partie où on écrit le texte et en même
> temps la croix pour le fermer. Et même si j'écris un texte et que je
> valide avec le clavier de l'iPhone, la fenêtre ne se ferme pas, donc je
> suis bloqué. »

**Trois défauts en une phrase**, et le troisième explique les deux autres :

1. une feuille collée en bas de l'écran **ne bouge pas** quand le clavier
   s'ouvre ; il la recouvre, champ compris ;
2. la croix de fermeture est en haut de la feuille, donc elle passe sous le
   clavier elle aussi — **il n'y a plus de sortie** ;
3. sur un champ **multiligne**, la touche « Entrée » insère un retour à la
   ligne. Elle ne valide rien, et elle ne peut pas : c'est le comportement
   d'un champ de plusieurs lignes, partout.

> **L'application a l'air plantée alors qu'elle fonctionne.** C'est le pire
> genre de défaut : celui qui donne tort au programme. Et il ne se voit
> JAMAIS au navigateur — `react-native-web` ne rend aucun clavier, et
> `KeyboardAvoidingView` y est un composant vide.

#### `src/components/FeuilleBas.js` — une brique, pas trois copies

Le défaut était à **deux** endroits le jour où il a été trouvé : la réponse
à une annonce, et le **signalement** — c'est-à-dire le chemin par lequel on
demande de l'aide. `QuoteModal` et `CommentsSheet`, eux, géraient déjà le
clavier, chacun à leur façon.

La brique garantit quatre choses, et aucune n'est cosmétique :

- elle **monte avec le clavier** (`KeyboardAvoidingView`, `padding` sur iOS,
  rien sur Android qui s'en charge seul) ;
- **le voile ferme la feuille** : quoi qu'il arrive à la mise en page, il
  reste une bande sombre à toucher au-dessus. C'est la sortie de secours ;
- le contenu **défile** — sur un petit écran avec un grand clavier, une
  feuille qui ne défile pas cache son propre bouton ;
- `keyboardShouldPersistTaps="handled"`, et ce n'est pas un détail : **sans
  lui, le premier appui sur un bouton alors que le clavier est ouvert ne
  fait que refermer le clavier.** On appuie, « rien ne se passe », on
  recommence.

Et `pointerEvents="box-none"` sur l'ancrage : il occupe tout l'écran pour
pousser la feuille vers le bas, mais il ne doit RIEN intercepter — sinon il
avale les touches destinées au voile, et la sortie de secours disparaît.

> **CETTE SORTIE DE SECOURS N'EXISTAIT PAS SUR L'IPHONE jusqu'au
> 27/11/2026.** Le voile étalait `StyleSheet.absoluteFillObject`, que React
> Native 0.86 n'a pas : il y mesurait 0 point (simulé), sans assombrissement,
> et toucher au-dessus d'une feuille ne faisait rien — seule la croix
> fermait. « Le voile les ferme », plus bas, n'avait été vérifié qu'au
> navigateur. Corrigé par `55bdbcc`, pas encore revu sur l'iPhone : voir
> « `StyleSheet.absoluteFillObject` n'existe pas sur l'iPhone ».

#### `defile={false}` : une liste virtualisée ne va pas dans un ScrollView

React Native le dit — « VirtualizedLists should never be nested inside
plain ScrollViews with the same orientation » — et ça ne se voit qu'au
doigt. Une feuille dont le contenu apporte sa propre liste s'efface donc et
laisse la liste défiler. `Signaler` est dans le même cas avec son formulaire.

#### Le contrôle a trouvé une troisième feuille — et il avait tort

`npm run verifier-feuilles` a immédiatement accusé `SelecteurMetiers`. Or
c'est une fenêtre **plein écran** (`transparent={false}`) dont la croix est
en HAUT : le clavier monte du bas, il ne peut enfermer personne.

> **Ce n'est pas « toute fenêtre avec un champ ».** Le risque a une forme
> précise : une feuille **transparente, collée au bas de l'écran**. Un champ
> caché par le clavier dans une liste plein écran, on le fait défiler ; une
> feuille posée en bas, non.

#### Ce qui ne se vérifie PAS ici

Le comportement du clavier lui-même. Il n'y en a pas dans le navigateur de
test, et `KeyboardAvoidingView` y est inerte. **Ce qui a été vérifié au
navigateur, c'est que le remaniement n'a rien cassé** : les deux feuilles
s'ouvrent, le voile les ferme, le message part. Le reste se juge sur
l'iPhone, et nulle part ailleurs.

### Des photos sur les annonces — du code qui LIT ce que personne n'écrit (04/10/2026)

Relevé par le propriétaire :

> « Dans la Place des pros on peut déposer des annonces pour vendre ou louer,
> etc., mais pour ça je pense que sur les annonces on pourrait afficher des
> photos qui seraient visibles sur l'annonce. »

Il a raison, et le défaut était plus profond que « ça manque ». **Tout était
déjà là sauf le début :**

| | état au 04/10 avant ce lot |
|---|---|
| `annonces_pro.medias text[]` | **existait en base** |
| `api.publierAnnonce({ medias })` | **l'acceptait** |
| la carte d'annonce | **en affichait deux** |
| un écran qui en choisisse | **aucun** |

C'est **le défaut du 01/10 vu dans l'autre sens.** Ce jour-là, trois tables
étaient écrites et jamais relues (« X est prévenu »). Ici, une colonne est
LUE et personne ne l'écrit. Les deux sont la même panne : un bout de chaîne
qui ne touche rien, et rien pour le signaler — aucune erreur, aucun écran
cassé, aucun contrôle rouge. La carte affichait simplement un tableau vide
sur les trois annonces réelles de la base, dont **« Vente d'une
bétonnière »**.

> **Chercher qui LIT ce qu'on écrit ne suffit pas : il faut aussi chercher
> qui ÉCRIT ce qu'on lit.** Les deux sens du même contrôle.
> `npm run verifier-place` tient maintenant les deux.

#### Quatre photos pour une annonce, trois pour une demande

Ce n'est pas un chiffre rond pris au hasard, et la différence avec les
demandes (3) est volontaire :

> **Une demande montre un PROBLÈME, une annonce montre un OBJET qu'on achète
> sans l'avoir vu.** Une fissure se photographie une fois. Une bétonnière
> d'occasion se regarde sous quatre angles — la cuve, le moteur, les roues,
> l'ensemble — et c'est exactement ce qui décide d'un achat entre artisans.

#### Ce qui est rangé en base, c'est une ADRESSE

Le piège, et il est silencieux : `choisirImage()` rend
`file:///…/IMG_0042.jpg` sur le téléphone. Ranger ça dans `medias`
« fonctionne » — aucune erreur, et l'auteur voit même sa photo, puisqu'elle
est sur SON appareil. Personne d'autre ne voit rien.

`publierAnnonce` envoie donc chaque photo dans l'espace `publications`
AVANT d'écrire la ligne, exactement comme les photos de demande (`nom:
'demande'` depuis le lot 2). Et `estFichierLocal(uri)` garde la porte :
reposter une annonce ne renvoie pas ce qui est déjà en ligne.

#### L'espace `publications` est PUBLIC — à savoir avant d'y mettre autre chose

Mesuré sur la vraie base : `avatars`, `bannieres` et `publications` sont
publics ; `documents` et `pieces-jointes` ne le sont pas.

> **Une annonce n'est visible que des professionnels (RLS), mais sa photo
> est lisible par quiconque en connaît l'adresse.** Ce n'est pas nouveau —
> c'est vrai depuis le premier jour pour les photos du fil et de profil, et
> c'est cohérent : une adresse de 40 caractères aléatoires ne se devine pas.
>
> Mais il faut le dire, parce que le jour où une annonce portera un plan ou
> un devis, **ça ne conviendra plus** : ces pièces-là passent par
> `pieces-jointes` et des adresses signées, comme en messagerie. Rendre les
> photos d'annonce privées est un lot à part, pas une ligne à changer.

#### Et le ménage de compte les emporte déjà

Vérifié en supprimant le compte d'essai par le chemin de l'application :
`{"espace":"publications","retires":2}`. Les photos d'annonce tombent dans
l'espace que la fonction Edge nettoie déjà — contrairement au trou RGPD des
pièces jointes du matin, où le chemin était trop profond pour être trouvé.

#### Vérifié, et comment

Les 30 contrôles passent, `npx expo export --platform ios` passe. Puis au
navigateur, sur la VRAIE base, avec un compte professionnel jetable supprimé
dans la même session : le bouton « Galerie » apparaît, deux photos entrent
dans le formulaire, **les deux `POST /storage/v1/object/publications/…`
répondent 200**, l'annonce se publie, et **après rechargement complet de la
page** la carte montre le carrousel et son indicateur « 1/2 » — donc les
adresses rangées en base sont bien servies par Supabase, pas lues depuis la
mémoire du navigateur.

**Ce qui n'a PAS été vérifié :** le bouton « Photographier ». Il n'y a pas
d'appareil photo dans ce conteneur, et il n'y en aura jamais — ce chemin se
juge sur l'iPhone, comme pour les pièces jointes.

### Un calendrier plutôt qu'une saisie — et le 31 février (04/10/2026)

Demandé par le propriétaire pour finir la Place des pros :

> « Quand on doit sélectionner des dates il faut les taper à la main. Je
> pense que ce serait mieux que quand on sélectionne l'espace pour rentrer
> la date, un petit calendrier s'ouvre et qu'on puisse sélectionner
> directement dessus. Ce serait plus ludique et il y aurait moins
> d'erreurs. »

**« Moins d'erreurs » n'était pas une impression.** `versISO` vérifiait que
le jour tenait entre 1 et 31 et le mois entre 1 et 12 — pas que ce jour-là
existe dans CE mois. « 31/02 » sortait donc `2026-02-31`, qui partait vers
une colonne `date`. Vérifié sur la vraie base le jour même :

```sql
select '2026-02-31'::date;
-- ERROR 22008: date/time field value out of range: "2026-02-31"
```

Un refus de la base pour une faute de frappe, et rien à l'écran pour
l'expliquer. **Un calendrier ne peut pas proposer un jour qui n'existe
pas** : on supprime le défaut au lieu de le contrôler.

#### Pourquoi pas `@react-native-community/datetimepicker`

Vérifié avant de trancher, comme l'exige ce document : il **est** fourni
dans Expo Go au SDK 57 (page « third-party libraries », badge « Included in
Expo Go »). Il était donc techniquement disponible, et il n'a pourtant pas
été pris. C'est exactement le raisonnement de la carte (`tuiles.js`) :

> **Il ne s'affiche pas au navigateur** — `react-native-web` n'en a aucune
> implémentation. Je livrerais donc quelque chose que je n'ai jamais vu, à
> quelqu'un dont le seul moyen d'essai est Expo Go. On ne fait pas ça pour
> une grille qu'on sait écrire soi-même.

Et deux raisons de plus : **il ne connaît pas la notion d'INTERVALLE**, or
on ne choisit pas une date ici mais un créneau de chantier — c'est la durée
qui décide un artisan, et deux sélecteurs ouverts l'un après l'autre ne la
montrent jamais ; enfin une dépendance de moins est un risque de moins de
devoir quitter Expo Go.

#### `versISO` a quitté le dépôt, et c'est le point le plus important

Les quatre champs de date de la Place des pros (deux dans le formulaire,
deux dans le filtre) sont devenus des **boutons**. Ils portent donc
directement des « AAAA-MM-JJ », et `versISO` n'avait plus un seul appelant.

> **Une fonction que personne n'appelle est le « bouton §18 »** : du code
> qui a l'air de servir, qu'un contrôle couvre consciencieusement, et qui
> ne fait rien. Elle est partie avec ses sept contrôles — remplacés par
> vingt-cinq sur la grille.

C'est la même règle que la section précédente vue à l'envers : on y
cherchait qui ÉCRIT ce qu'on lit ; ici, qui LIT ce qu'on écrit.

**Et trois messages d'erreur sont partis avec elle.** « La date de fin est
avant la date de début » ne peut plus arriver : un appui avant le début
RECOMMENCE là, au lieu de refuser. Il n'existe aucun enchaînement qui
produise un créneau à l'envers.

> **Le meilleur message d'erreur est celui qu'on ne peut plus déclencher.**

#### Un bouton, pas un champ — et c'est le défaut du matin évité

Un `TextInput` sur lequel on appuie ouvre le clavier. Poser la feuille du
calendrier par-dessus laisserait donc le clavier dessous, à pousser la mise
en page d'une fenêtre où il n'y a **rien à écrire** — le défaut du clavier
du matin, par une autre porte. Un `Pressable` n'a pas ce problème : rien ne
prend le focus, rien ne monte.

#### Ce que la grille sait, et qui ne se voit pas à l'œil

Les calculs vivent dans `src/lib/formats.js`, **qui n'importe rien** —
cinquième application de la leçon de `cloudinary-adresses.js`. Un
calendrier se trompe d'UNE case sans que ça se voie : un décalage d'un cran
en février, et toutes les dates du mois sont fausses pendant un mois.
`verifier-annonces` fait donc tourner des mois choisis pour leurs bords :

| | pourquoi ce mois-là |
|---|---|
| octobre 2026 | commence un **jeudi** : trois cases vides avant le 1er |
| mars 2026 | commence un **dimanche** : six cases vides, **six semaines** |
| février 2021 | 28 jours un **lundi** : quatre semaines pleines, aucun trou |
| février 2024 | bissextile — 29 |
| février **2100** | **pas** bissextile : divisible par 100, pas par 400 |

**La hauteur est réservée pour six semaines**, le pire cas. Sans ça,
« Valider » remonte d'une rangée en changeant de mois, et le doigt appuie à
côté.

**Les cases vides sont vraiment vides**, pas les jours du mois voisin en
gris. Un chiffre qu'on voit et qui ne répond pas est la pire des deux
solutions : on appuie, rien ne se passe, et on croit l'application cassée.
Même famille que la poignée des commentaires qui ne s'attrapait pas.

#### Sept colonnes ne font pas 44 points sur un petit écran

Mesuré au navigateur, en relevant la boîte réelle des 31 cases d'octobre :
**48 × 48 points** sur une fenêtre de 390 (un iPhone courant). Sur le plus
petit écran encore vendu (320), elles tomberaient à 39.

> **Aucun calendrier au monde ne fait autrement avec sept colonnes.** D'où
> un `minHeight: TOUCHE` : la cible fait alors 39 × 44 plutôt que 39 × 39.
> C'est mesuré et c'est dit, plutôt que d'annoncer 44 partout.

Les deux flèches de mois, elles, sont des boîtes de 44 × 44 pleines : ce
sont les cibles les plus utilisées de la feuille, et les rater fait changer
de mois dans le mauvais sens.

#### La couleur ne porte JAMAIS l'information toute seule

`C.accentBg` (#F7D9C6) teinte les jours entre les deux bouts. Mesuré : le
chiffre dessus donne **12,92 : 1**, parfaitement lisible — mais la teinte
elle-même ne donne que **1,34 : 1** contre le blanc de la feuille. C'est la
nature d'un fond pâle, et c'est pour ça que la règle du lot 5 ne suffit pas
ici :

> La feuille écrit le créneau **en mots** (« du 12 au 20 oct. »), toujours
> à la même place, et chaque jour de l'intervalle s'annonce `selected` à
> VoiceOver. Qui ne distingue pas la teinte **lit la phrase**.

Et aujourd'hui se reconnaît à son **trait souligné**, pas à un fond : le
fond est déjà pris par la sélection, et deux fonds qui se ressemblent dans
la même grille ne veulent plus rien dire.

#### Le minimum n'est pas le même des deux côtés, et c'est voulu

- **Formulaire** : `minimum = aujourd'hui`. Poser une annonce pour un
  chantier déjà passé ne produirait qu'une ligne qui sort aussitôt de la
  liste publique. Vérifié : le 04/10, les 1, 2 et 3 octobre sont fermés.
- **Filtre** : aucun minimum. Un filtre est une **question**, pas un
  engagement — et l'auteur d'une annonce terminée doit pouvoir la
  retrouver, puisqu'elle lui reste visible.

#### Vérifié, et comment

Les 30 contrôles passent (25 nouveaux sur la grille, 11 sur l'écran),
`npx expo export --platform ios` passe. Puis au navigateur, sur la VRAIE
base, avec un compte professionnel jetable supprimé dans la même session :

| | relevé |
|---|---|
| cases de jour | **31**, la plus petite **48 × 48** |
| après un appui | « à partir du 12 oct. » |
| après le second | « du 12 au 20 oct. » |
| un appui **avant** le début | « à partir du 5 oct. » — ça recommence |
| jours fermés dans le formulaire | **1 2 3** (on est le 4) |
| flèche « mois suivant » | « novembre 2026 » |
| publication | `POST /rest/v1/annonces_pro → 201` |
| **après rechargement complet** | « du 12 au 20 nov. » |

Et en base : `date_debut 2026-11-12`, `date_fin 2026-11-20`.

**Ce qui n'a PAS été vérifié** : le doigt. Le navigateur reproduit le clic,
pas la précision d'un pouce ganté sur une case de 48 points — c'est à juger
sur l'iPhone. Et l'essai est passé par « Coup de main », qui ne demande pas
de métier : le sélecteur de métier d'une annonce de sous-traitance n'est
toujours pas couvert, comme au lot précédent. Le bloc des dates, lui, est
le même pour les deux.

### Chercher par secteur — et une ligne au lieu de quatre rangées (04/10/2026)

Deux remarques du propriétaire, dans la même phrase, et les deux justes :

> « Quand il y aura beaucoup de monde de toute la France, une annonce de
> bétonnière n'intéressera pas quelqu'un de Marseille alors que la
> bétonnière est à Paris. Il faudrait ajouter un filtre pour le secteur.
> Par contre là on a "quoi ?" avec les propositions de choix en dessous,
> "quand ?" avec les propositions… si on ajoute "où ?" je trouve que ça va
> faire beaucoup et désordonné. »

#### L'encombrement, mesuré avant de toucher quoi que ce soit

Au navigateur, fenêtre d'iPhone 390 × 900 :

| | hauteur des filtres | visible de la 1re annonce |
|---|---|---|
| avant, filtres repliés | **233 px** | 131 px |
| avant, « Dates précises » ouvert | **285 px** | **79 px** |
| **après, les quatre pastilles** | **104 px** | **339 px** |

Une rangée « OÙ ? » de plus (≈ 85 px) aurait poussé la première annonce
**entièrement sous l'écran**. Et le pire cas, les quatre pastilles réglées :
toujours **une** rangée, de 44 px.

#### Mais le filtre ne pouvait PAS fonctionner — troisième fois, même famille

Avant d'écrire une ligne d'interface, le relevé sur la vraie base :

| | coordonnées GPS |
|---|---|
| `annonces_pro` | **0 sur 4** |
| `professional_profiles` | **1 sur 7** — celle du propriétaire |

Les colonnes existaient, `publierAnnonce` les envoyait, `distanceKm` était
écrite, et la liste se disait triée par proximité. **Presque rien ne les
remplissait.** Aucune distance ne s'affichait sur les annonces des autres,
et le tri ne triait rien — sans la moindre erreur, puisque `distanceKm`
rend simplement `null`.

> **La cause : `ChampVille` ne rend les coordonnées QUE si l'on touche une
> suggestion.** Taper sa ville à la main renvoie `{ affichage }` tout
> court — et c'est volontaire, une suggestion qui n'arrive pas ne doit
> jamais bloquer personne. Mais dans le formulaire d'annonce le champ est
> **pré-rempli depuis le profil** : personne ne le touche, donc personne ne
> choisit de suggestion, donc aucune annonce n'a jamais eu de coordonnées.

La parade est `completerLieu()` (`src/lib/adresse.js`), appelée **au moment
d'enregistrer** — l'annonce et la fiche pro —, là où il y a déjà une attente
visible et un contexte asynchrone. Pas dans le champ : compléter en
arrière-plan pendant la frappe ferait bouger la valeur du parent sans que
personne ne l'ait demandé.

Trois règles, et chacune a sa raison :

1. **un lieu qui a déjà des coordonnées n'est pas retouché** — elles
   viennent d'une suggestion choisie, donc d'un point précis ;
2. **on ne devine jamais la commune.** Pas de réponse de la Base Adresse
   Nationale, ou rien dans le bon département : on rend le lieu tel quel.
   Une annonce sans coordonnées est gênante ; une annonce placée dans la
   mauvaise ville est pire, et personne ne s'en apercevrait ;
3. **l'échec ne bloque RIEN.** Un réseau coupé n'empêche pas de publier —
   même règle que le vibreur de `retour.js`.

> **Le numéro entre parenthèses n'est pas décoratif : il DÉPARTAGE.** Il y
> a une Sainte-Marie dans quinze départements. `decouperAffichage()` sort
> le « (13) » de « Lambesc (13) » et ne retient qu'un résultat dont le code
> postal commence pareil. Sans ça, un artisan atterrit à six cents
> kilomètres de chez lui, sans la moindre alerte.
>
> Et le cas de la **Corse** : le département « 2A » a des codes postaux en
> **20**. La comparaison littérale échouerait, et la fonction rendrait le
> lieu sans coordonnées, en silence.

**Les lignes déjà en base ont été rattrapées**, sur décision du
propriétaire : coordonnées du **centre de la commune** que chacun a
lui-même déclarée, jamais une adresse précise — la règle posée avec la
carte le 30/09. Après : **4 annonces sur 4** et **7 fiches sur 7**.

#### Ce filtre ressemble à celui des dates et ne se comporte PAS pareil

C'est le piège de ce lot, et il ne lèverait aucune erreur :

> **« Pas de dates » veut dire disponible n'importe quand** — une
> bétonnière à vendre l'est vraiment, elle passe.
> **« Pas de coordonnées » veut dire qu'on ne sait pas où** — prétendre
> qu'elle est à 10 km serait inventer, elle sort.

Et l'écran le DIT : « 3 annonces sans lieu précisé ne sont pas affichées ».
Un filtrage incomplet ne doit pas ressembler à un filtrage fait — c'est la
leçon du ménage de compte des pièces jointes, où un trou RGPD s'était
présenté comme un succès.

#### Pourquoi des pastilles, et pas un bouton « Filtrer »

Le standard des sites d'annonces est un bouton unique qui ouvre tout. Il a
été écarté :

> **Un filtre qu'on ne voit pas est un filtre qu'on oublie d'enlever.** On
> cherche ensuite pendant cinq minutes pourquoi « il n'y a rien ». Même
> famille que le voyant du 04/10 : un signal doit dire OÙ.

Donc quatre pastilles — **Quoi, Où, Quand, Vérifiés** — et chacune
**affiche son choix** à la place de son nom : on lit « Matériel »,
« Lille (59) · 50 km », « Cette semaine » sans rien ouvrir. « Quoi : Matériel »
prendrait deux fois la place pour la même information, et la place est
exactement ce qui manquait.

Trois détails qui ne sont pas cosmétiques :

1. **« Mes annonces » n'est pas un filtre, c'est une VUE** : on y va pour
   lire ses réponses, pas pour affiner une recherche. Elle reste donc à
   côté du compte, pas dans la ligne des pastilles ;
2. **un seul panneau à la fois**, tenu par une chaîne (`panneau`) et non par
   trois booléens. Avec trois booléens, deux peuvent être vrais ensemble —
   et deux `Modal` empilées laissent sur iPhone un voile invisible qui
   avale les touches. C'est le défaut qui a fait dire « je suis bloqué » le
   matin même ;
3. **les raccourcis et le calendrier sont dans le MÊME panneau.** Avant,
   « Dates précises » faisait apparaître deux champs sous la rangée : la
   mise en page sautait de 52 px au moment précis où l'on cherchait à lire.
   Maintenant, toucher « Cette semaine » remplit la grille — **on voit ce
   que le raccourci veut dire**, ce qu'aucune puce ne disait.

Et `creneau` ne porte plus qu'une ÉTIQUETTE (`'semaine' | 'mois' | null`) :
les bornes réelles sont toujours dans `creneauDu` / `creneauAu`, quel que
soit le chemin par lequel on les a posées. Trois modes se partageaient le
travail, il n'en reste qu'un.

#### Un message de liste vide qui donne tort à l'application

Trouvé à l'écran, pas en relisant : en cherchant à 50 km de Lille, la liste
affichait **« Aucune annonce pour le moment. Posez la première. »** alors
que la base en contenait quatre, toutes dans les Bouches-du-Rhône. On en
conclut que la Place des pros est déserte, et on n'y revient pas.

Elle dit maintenant « Aucune annonce à 50 km de Lille (59). Élargissez le
rayon, ou cherchez partout en France. »

> **Mais seulement quand ce filtre est SEUL.** Mesuré avec quatre filtres
> posés : le message accusait « aucune annonce d'artisan vérifié », alors
> que trois autres pouvaient tout aussi bien être en cause. **Un message
> précis et faux est pire qu'un message général et juste.**

#### La Base Adresse Nationale ne part pas non plus du conteneur

Comme les tuiles de l'IGN : sans rien faire, le navigateur d'essai répond
`ERR_CERT_AUTHORITY_INVALID` et le champ ville tourne indéfiniment. Ça
ressemble beaucoup à un défaut du code. La parade est la même —
`poserRelais(page, { hote: 'api-adresse.data.gouv.fr' })`, en plus de celui
de Supabase. **Deux relais sur la même page fonctionnent.**

#### Vérifié, et comment

Les 30 contrôles passent — 13 nouveaux sur l'écran et le secteur, 13 sur les
calculs purs (`verifier-adresse`). `npx expo export --platform ios` passe.
Puis au navigateur, sur la VRAIE base, avec un compte professionnel jetable
supprimé dans la même session :

| | résultat |
|---|---|
| la ligne | **4 pastilles, 1 rangée, 44 px** |
| zone de filtres | **104 px** (contre 233) |
| « Où » → ma ville reconnue | Lambesc (13) |
| 25 km autour de moi | 4 annonces (toutes dans le 13) |
| **50 km autour de Lille** | **0 annonce** — le filtre filtre |
| la pastille | « Lille (59) · 50 km » |
| « Quand » → Cette semaine | la grille se remplit du 4 au 11 oct. |
| « Quoi » → À vendre | 2 annonces |
| « Tout effacer » | 4 annonces, et la pastille disparaît |

**Ce qui n'a PAS été vérifié** : le défilement horizontal de la rangée au
doigt. Sur ordinateur, une zone défilante répond à la molette, pas au
glissement — c'est écrit dans ce document depuis le lot 5, et ça vaut ici.
Avec quatre pastilles réglées la rangée dépasse l'écran : **c'est à juger
sur l'iPhone.**

Et un rappel : `verifier-adresse` appelle la vraie Base Adresse Nationale à
travers le mandataire, qui coupe environ une connexion sur cinq. **Un échec
isolé de ce contrôle n'est pas un défaut du code** — il faut le relancer
avant de chercher ailleurs. C'est arrivé une fois pendant ce lot.

### Glisser entre les trois pages de Découvrir (04/10/2026)

Demandé par le propriétaire :

> « J'aimerais qu'on puisse directement scroller pour passer de "Pour moi" à
> "Place des pros" à "Demandes" et ainsi de suite. On conserverait le bouton
> en haut qui se déplace pour dire sur quelle page on se trouve, mais c'est
> plus simple de scroller je trouve. »

#### Le risque de ce lot n'est PAS le geste, c'est le montage

Un `ScrollView` monte **tous** ses enfants d'un coup. Poser les trois écrans
dedans aurait donc triplé le premier rendu de « Découvrir » — trois listes,
trois en-têtes, trois barres de recherche —, c'est-à-dire exactement le
défaut qui bloquait l'iPhone plusieurs secondes au démarrage le 29/09 et que
tout le lot 4 a servi à corriger. Une fonctionnalité de confort qui annule
une correction de fond est une mauvaise affaire.

> **Une page n'est montée qu'une fois VISITÉE, et elle le reste ensuite.**
> Avant, ce n'est qu'une boîte vide de la largeur de l'écran — ce qui suffit
> au défilement, qui ne connaît que des largeurs.

Mesuré au navigateur : à l'ouverture de « Découvrir », **trois pages de
390 px (1170 au total) et une seule montée** (`○ ● ○`). Après un passage sur
chacune : `● ● ●`, et revenir est instantané.

Et le franchissement à **mi-course** est un bénéfice, pas un compromis : la
page suivante se monte quand elle occupe plus de la moitié de l'écran, donc
avant qu'on la voie en entier.

#### Aucune dépendance : le système arbitre déjà

`react-native-pager-view` existe et est fourni dans Expo Go. Il n'a pas été
pris, et c'est la raison déjà écrite dans `Carrousel.js` : **le système sait
départager un glissement horizontal d'un défilement vertical, et il le fait
côté natif** — donc toujours mieux qu'un arbitrage écrit en JavaScript.
`PagesGlissantes` est le même mécanisme que le carrousel de photos, à
l'échelle de l'écran.

#### Une seule fonction pour la pastille ET pour le doigt

C'est le point qui aurait cassé en silence. `onChange` de la pastille
faisait trois choses : recharger les demandes reçues, éteindre le point,
marquer les demandes vues. Un glissement qui aurait seulement changé
`decouvrirTab` **aurait affiché le bon écran sans rien faire de tout ça** —
et personne ne l'aurait remarqué, puisque l'écran, lui, s'affiche. Le point
orange serait resté allumé pour toujours, ce qui est précisément le défaut
réparé le matin même.

> **Deux façons d'arriver au même écran doivent faire exactement le même
> travail.** `changerOngletDecouvrir` est la seule porte, et
> `ongletsDecouvrir` la seule liste — deux listes séparées se
> désaligneraient le jour où l'on ajoute un onglet : la pastille dirait
> « Demandes » et le doigt ouvrirait autre chose.

**Vérifié au navigateur, en glissant et non en appuyant** : avant,
`["Demandes, nouveautés", "Découvrir, nouveautés", "Messages, nouveautés"]` ;
après être arrivé sur « Demandes » **par le défilement**,
`["Messages, nouveautés"]`. Les deux niveaux s'éteignent ensemble.

#### Il faut les DEUX portes pour savoir où l'on est arrivé

`onMomentumScrollEnd` seul ne suffit pas — et `Carrousel.js` le disait déjà
depuis le lot 0 : **un glissement lent se termine sans élan**, l'événement
de fin d'élan n'arrive jamais, et la pastille reste bloquée sur l'onglet de
départ. Reconstaté ici le 04/10, dans l'autre sens : **un défilement posé
par programme ne déclenche aucune fin d'élan au navigateur** — la première
version a donc affiché la bonne page avec la mauvaise pastille.

D'où `onScroll` **et** `onMomentumScrollEnd`, avec `scrollEventThrottle={32}` :
exactement le réglage du carrousel.

> **Ce n'est pas la bannière du lot 6.** Le gestionnaire lit un nombre et
> compare ; il ne redessine rien tant qu'on n'a pas franchi la moitié d'une
> page. L'état change **une fois par glissement**, pas une fois par pixel.
> La règle du lot 6 vise ce qui ANIME depuis JavaScript, pas ce qui observe.

#### `contentOffset` est ignoré par `react-native-web`

« Place des pros » est le deuxième onglet : on doit y arriver directement.
La propriété `contentOffset` ne suffit pas — le placement se fait au premier
`onLayout`, qui marche des deux côtés. Mesuré : offset 390 à l'ouverture,
donc la bonne page, sans voir passer la première.

#### LE DÉFAUT DE LA PREMIÈRE VERSION — et il n'était pas visible ici

Essayée sur l'iPhone, elle s'arrêtait **entre deux pages** :

> « Quand je scrolle j'arrive entre deux pages, ce n'est pas bon, je
> n'arrive pas proprement sur une page comme le fait le bouton. »

Au navigateur, la même version paraissait parfaite. **Et la mesure ne la
dénonçait pas non plus** : vérifié en remettant l'ancien fichier en place,
elle donnait exactement les mêmes nombres — trois pages de 390 px, total
1170. Ce n'est donc pas « j'avais oublié de mesurer », c'est **mesurable
nulle part ici**.

> **`pagingEnabled` n'est PAS la même chose des deux côtés.**
> `react-native-web` le traduit en `scroll-snap`, qui s'accroche au bord de
> chaque enfant quelle que soit sa largeur — tout défaut de largeur y est
> donc invisible. **iOS, lui, avance d'une LARGEUR DE CADRE à la fois** : si
> les pages ne font pas exactement cette largeur, on s'arrête entre deux, et
> le décalage s'accumule de page en page.

Faute de pouvoir reproduire, trois causes plausibles ont été corrigées — et
les trois sont des améliorations quelle qu'ait été la vraie. Les deux
premières étaient déjà évitées par `Carrousel.js`, qui fait la même chose à
l'échelle d'une photo depuis le lot 0 :

1. **la largeur venait de la FENÊTRE** (`useWindowDimensions`), pas du cadre
   qui défile. Les deux coïncident souvent, et « souvent » ne suffit pas :
   une marge posée un jour au-dessus décalerait la pagination partout, sans
   la moindre erreur ;
2. **chaque page portait `flex: 1` EN PLUS de sa largeur.** Dans un
   conteneur horizontal, `flex: 1` vaut `flexBasis: 0` — la largeur
   explicite ne décide donc plus de rien, et `react-native-web` et Yoga ne
   résolvent pas ce conflit pareil ;
3. **l'onglet changeait à MI-COURSE**, et cet onglet vit dans `OpusApp` :
   le changer redessinait toute l'application et **montait la page
   d'arrivée** — un écran entier avec sa liste — au milieu du freinage. Un
   `ScrollView` dont la mise en page change pendant qu'il décélère peut
   s'arrêter là où il en est.

> **La largeur d'une page se MESURE sur le cadre qui défile, jamais sur la
> fenêtre. Une page ne porte aucun `flex` : seulement sa largeur et
> `height: '100%'`. Et rien ne se rend ni ne se monte pendant le geste.**

#### Et « fin d'élan » n'est pas une notion fiable

La correction du point 3 s'appuyait d'abord sur `onMomentumScrollEnd` et
`onScrollEndDrag`. Mesuré aussitôt : **au navigateur, un défilement à la
molette déplace bien les pages, les accroche, et n'émet ni l'un ni
l'autre.** Ce sont des notions de DOIGT. S'y fier seul rendait la pastille
muette sur toute une plateforme — et m'enlevait toute possibilité de
vérifier quoi que ce soit ici.

> **On attend que les événements de défilement CESSENT** : un minuteur de
> 150 ms, remis à zéro à chaque `onScroll`. Le doigt, la molette, une
> position posée par programme : tout en produit. La règle est donc la même
> partout, et elle se vérifie. `onMomentumScrollEnd` reste en plus, parce
> que sur iPhone il arrive à l'instant exact de l'arrêt.

#### Les voisines se montent AU REPOS

Si rien ne se monte pendant le geste, la page vers laquelle on glisse doit
être prête AVANT. Mais tout monter d'emblée, c'est le défaut qu'on voulait
éviter. D'où le décalage dans le temps — mesuré au navigateur :

| | pages montées | nœuds |
|---|---|---|
| 0,4 s après l'ouverture | **○ ● ○** | 1 / **214** / 1 |
| 2 s après, au repos | ● ● ● | 2 / 214 / 94 |

Le premier affichage ne porte qu'UN écran ; les deux autres se préparent
une demi-seconde plus tard, quand plus rien ne bouge. C'est le raisonnement
de `Carrousel.js` — « la voisine est toujours prête avant qu'on
l'atteigne » — décalé dans le temps plutôt que fait d'emblée.

#### Ce qu'il faut savoir, et qui ne se corrigera pas

**Un glissement qui commence sur une zone qui défile déjà horizontalement
déplace CETTE zone, pas la page.** Il y en a deux dans la Place des pros :
la rangée de pastilles de filtre, et le carrousel de photos d'une annonce.
C'est le comportement d'Instagram, et c'est le seul possible : deux
défilements imbriqués dans le même axe ne peuvent pas répondre tous les deux
au même doigt. En pratique la carte occupe une grande partie de l'écran —
donc pour changer de page, on glisse sur une marge, un en-tête, ou on touche
la pastille du haut, qui reste là pour ça.

#### Le geste, finalement vérifié — mais pas tout le geste

Ce paragraphe disait d'abord : « le geste lui-même ne se juge que sur le
téléphone ». Le propriétaire a répondu « n'oublie pas que toi aussi tu peux
tester réellement Opus », et il avait raison : le protocole de Chrome envoie
de vrais événements tactiles. La doctrine du projet a été corrigée plus haut
(« Ce qui se vérifie au navigateur »), et `npm run gestes-tactiles` mesure
désormais :

| | mesuré |
|---|---|
| doigt vers la gauche | page suivante, offset **780**, exactement dessus |
| la pastille | suit (« Demandes ») |
| la liste pendant ce geste | **ne défile pas** |
| doigt vers le haut | liste à **361 px**, page **inchangée** |
| doigt parti d'une zone imbriquée | la page **ne change pas** |

Le dernier cas éteint une affirmation que j'avais écrite sans la mesurer —
« un glissement qui démarre sur un carrousel déplace le carrousel, pas la
page ». Elle est juste pour la moitié qui compte : la page ne change pas.

**Ce qui reste hors de portée**, et il ne faut pas le confondre avec ce qui
précède : Chromium accroche les pages avec `scroll-snap`, iOS avec sa propre
pagination. Le défaut du 04/10 venait de cette différence — **ce contrôle ne
l'aurait pas attrapé**. Et le RESSENTI au pouce ne se mesure nulle part.

Ce qui SE vérifie, et qui a été vérifié **à la molette**, c'est-à-dire par
un vrai défilement d'utilisateur et non par une position posée par
programme : les trois pages font exactement la largeur du cadre (390 /
390 / 390, total 1170 pour un cadre de 390), l'accrochage tombe juste
(780 → 390 → 0), **la pastille suit à chaque fois**, une seule page est
montée au premier affichage, et les voyants s'éteignent par les deux
chemins.

Et la leçon de méthode, qui vaut pour la suite : **un défilement posé par
programme n'est pas un essai.** Il ne déclenche pas les mêmes événements
qu'un geste, et il m'avait fait conclure que tout allait bien.

### La page Demandes — « je la trouve trop triste » (04/10/2026)

Le propriétaire, après avoir essayé le glissement sur son iPhone :

> « J'aimerais qu'on se penche sur la page Demandes, je la trouve trop
> triste. Et j'aimerais qu'une demande déjà vue n'affiche plus de point sur
> Découvrir ; un petit texte écrit "vu" ou quelque chose comme ça serait
> bien. Vérifie déjà la page et dis-moi comment on peut l'améliorer autant
> visuellement que fonctionnellement. »

En vérifiant, trois défauts, et aucun ne faisait planter quoi que ce soit.

#### Le point ne s'éteignait JAMAIS

```js
const [demandesVues, setDemandesVues] = useState(false);
const voyantDemandes = canPublish && !demandesVues && demandes.length > 0;
```

Deux erreurs dans deux lignes :

1. **un booléen en mémoire**, remis à faux **à chaque ouverture de
   l'application**. On avait beau tout lire, le point revenait au lancement
   suivant ;
2. **il s'allumait sur `demandes.length > 0`** — sur l'EXISTENCE d'une
   demande, pas sur sa nouveauté. La base du propriétaire en contient
   **une seule, et pas de cette semaine** : le point était donc allumé en
   permanence, depuis des jours, pour quelque chose de déjà vu dix fois.

> **Ce qu'il faut retenir, c'est la DATE DE LA DERNIÈRE VISITE**, et elle
> doit survivre au redémarrage. Une colonne suffit :
> `professional_profiles.demandes_vues_le`. Une demande déposée après est
> nouvelle, les autres sont vues.

**Et le piège de ce lot, qui aurait tout gâché** : si les badges se
calculaient sur l'heure qu'on vient d'écrire, ils **s'effaceraient sous les
yeux** de celui qui ouvre l'onglet pour les lire.

> **Deux dates, et ce n'est pas un doublon.** Celle qui vient de la base au
> chargement ne bouge pas de la session : c'est elle qui décide des badges.
> Celle posée à l'ouverture de l'onglet n'éteint que le POINT, tout de
> suite. Vérifié au navigateur : après ouverture, les voyants tombent de
> trois à un, **et les badges « Nouveau » sont toujours là**.

Ce que ce choix ne fait pas, et il faut le savoir : ouvrir l'onglet marque
tout comme vu, même ce qu'on n'a pas fait défiler. Le vrai « lu par
article » demanderait une ligne par (artisan, demande) — beaucoup de lignes
pour éteindre un point. On commence par la date.

#### `demandes.statut` : encore une colonne que personne ne relisait

Elle vaut `'ouverte'` par défaut **depuis le premier jour**, la contrainte
accepte déjà `'pourvue'` et `'fermee'`, et **rien dans tout `src/` ne la
lisait**. Une demande ne se refermait donc jamais : le particulier a trouvé
son maçon il y a six mois, sa demande est toujours en tête de liste.

C'est la même famille que les trois tables du 01/10 — et c'est **la vraie
cause de la tristesse à venir** : une liste où rien ne meurt finit en
cimetière. Le particulier a maintenant « J'ai trouvé », et seul lui :
vérifié sur la vraie base, un autre compte qui tente reçoit **zéro ligne
modifiée**.

#### Et le chargement n'avait aucune limite

Le fil en a une, la Place des pros 200, les demandes : rien. Le jour où il
y en a cinq mille, l'application les télécharge toutes au démarrage. Elles
sont désormais bornées comme le reste, et on ne charge plus que les
demandes **ouvertes** — plus les siennes, que leur auteur doit continuer de
voir, pourvues ou non.

#### Une demande s'adresse aux ARTISANS — décidé par le propriétaire

La règle de lecture était :

```sql
"lecture demandes visiteur"  to anon  using (true)
```

**N'importe qui, sans compte, pouvait lire toutes les demandes** — le
texte, la commune, le prénom, et l'adresse des photos, qui vivent dans un
espace de stockage public.

Ce n'était pas une faute d'inattention : c'est le motif à deux politiques
de la section 18, qui existe parce qu'une policy appelant une fonction
interdite à l'appelant ÉCHOUE au lieu de filtrer. Il est juste pour une
publication de professionnel — une vitrine est faite pour être vue. Il ne
l'est pas pour « fissure dans mon mur », une photo de sa maison, et sa
commune.

**Vérifié sur la vraie base, les quatre cas :**

| | ce qu'il lit |
|---|---|
| sans compte | **0** |
| un particulier qui n'est pas l'auteur | **0** |
| l'auteur | **sa demande**, pourvue ou non |
| un professionnel connecté | **toutes les ouvertes** |

> **Et `schema.sql` ne doit créer une politique qu'à UN endroit.** La
> section 18 créait encore `lecture demandes visiteur` ; la section 30 la
> supprimait trente lignes plus loin. Rejouable, mais c'est le premier des
> deux qui se fait oublier le jour où la règle change. Le contrôle l'a
> refusé, et il avait raison.

#### Le visuel : 45 % de l'écran avant le premier contenu

Mesuré au navigateur, écran de 844 px :

| | avant | après |
|---|---|---|
| l'encadré explicatif commence à | 160 px | **supprimé** |
| le filtre par métier commence à | 325 px | — |
| **la première demande commence à** | **~380 px (45 %)** | **258 px** |
| hauteur de l'en-tête | **165 px** | **76 px** |

L'encadré prenait 165 px pour dire toujours la même phrase, et les deux
réglages étaient deux rectangles gris. Même traitement que la Place des
pros deux heures plus tôt : **une ligne de pastilles**, et le sélecteur de
métiers s'ouvre depuis une pastille au lieu d'occuper cinquante pixels en
permanence. Les deux pages sont jumelles — elles doivent se ressembler.

Et dans la carte, deux choses qu'on doit voir **sans lire** :

> **« Nouveau » et « Pour vous ».** Avant, « c'est un de vos métiers » ne
> changeait qu'une petite pastille de bleu à marine, en haut à droite —
> autant dire rien. Et rien du tout ne disait qu'une demande venait
> d'arriver.
>
> **Le neuf se marque au BORD, pas au fond** : un fond teinté derrière le
> texte le rendrait moins lisible, et c'est le texte qu'on vient lire. Un
> trait orange de 3 px se repère en descendant sans rien gêner.

#### Le défaut que SEUL le fait de lancer l'application a trouvé

Les deux nouvelles fonctions d'API avaient été posées à côté de
`TAILLE_PAGE_FIL`… **mille lignes au-dessus de la déclaration de `noop`** :

```
ERROR  [ReferenceError: Cannot access 'noop' before initialization]
```

Écran blanc au démarrage. **Les 30 contrôles passaient. Le linter n'a rien
dit. `npx expo export` a réussi.** C'est la deuxième fois dans ce projet
(après les trois voyants du matin) qu'une `const` lue avant sa déclaration
passe tout, et c'est le rappel du propriétaire — « n'oublie pas que toi
aussi tu peux tester réellement Opus » — qui l'a attrapée.

> **Un export qui passe ne prouve pas qu'une application démarre.** Il
> construit le paquet ; il ne l'exécute pas. Seul `npx expo start --web` et
> un navigateur le font.

#### Le mode démonstration doit faire VIVRE le mécanisme

Les demandes de démonstration n'avaient pas de date de dépôt : le badge
« Nouveau » ne se serait jamais affiché pour qui lance Opus sans fichier
`.env` — et il ne se serait pas vérifié ici non plus. Elles portent
maintenant des dates **calculées** (il y a 3 h, 26 h, 50 h) et la dernière
visite est simulée à 24 h : une demande est nouvelle, deux ne le sont plus.
Une date figée dans le fichier serait « nouvelle » le premier jour puis
plus jamais.

#### Vérifié, et comment

`schema.sql` rejoué **deux fois** sur un vrai PostgreSQL : aucune erreur, et
il ne reste bien que deux politiques sur `demandes`. Les 30 contrôles
passent (8 nouveaux dans `verifier-demandes`), `npx expo export --platform
ios` passe. Sur la vraie base : les quatre cas de lecture ci-dessus,
l'écriture de `demandes_vues_le` par un compte jetable supprimé dans la même
session, et le verrou du badge vérifié qui n'a pas bougé au passage.

**Ce qui n'a PAS été vérifié** : la page sur un vrai iPhone, et le ressenti
— « moins triste » ne se mesure pas. Et la base du propriétaire ne contient
qu'une demande : la liste à vingt cartes, avec ses « Nouveau » et ses
« Pourvue » mêlés, n'a été vue qu'en démonstration.

### « Pour moi » — le dernier onglet, audité parce qu'il ne l'avait pas été

Le propriétaire, après avoir essayé : « je pense qu'on a fait le tour de la
partie Découvrir ». Presque. Des trois onglets, un seul n'avait pas été
relu cette semaine — **« Pour moi »**, celui qui porte les demandes de
devis, de rappel et d'urgence. Quatre défauts y dormaient, et **aucun ne
faisait planter quoi que ce soit**.

#### Un échec de chargement annonçait une BONNE NOUVELLE

`OpusApp` calculait déjà `demandesRecuesEtat === 'echec'`. Il ne le
transmettait simplement pas à l'écran. Un chargement raté affichait donc :

> « Aucune demande pour le moment. »

Le bandeau rouge, lui, disparaît au bout de quelques secondes. Il restait
une phrase rassurante devant un écran qui n'avait **rien pu lire**.

> **Un travail qui n'a pas pu se faire ne doit jamais ressembler à un
> travail fait.** Même famille que le ménage de compte des pièces jointes,
> qui répondait `{"retires":0}` sans erreur en laissant le fichier en
> place, et que le « X est prévenu » du 01/10.

L'écran dit maintenant « Lecture impossible », explique que ce n'est pas
qu'il n'y en a pas, et propose un vrai bouton.

**Et le bouton est un BOUTON, pas un mot souligné dans le paragraphe.** Le
premier essai posait « Réessayer » dans le texte : au navigateur, le clic
ne partait pas — et viser un mot au pouce, c'est le défaut que le lot 5 a
passé une journée à corriger. `EmptyState` sait déjà porter une `action`.
Mesuré après : **98 × 44**.

#### `mes_demandes_recues()` rendait TOUT, pour toujours

Le fil a une borne, la Place des pros 200, les demandes 200 depuis le
matin. Cette fonction-là, rien — alors que l'écran écrit lui-même dans ses
commentaires qu'« un artisan qui travaille depuis six mois en a des
centaines ».

**Mais poser une limite seule aurait fait PERDRE DU TRAVAIL**, et c'est le
point de ce lot :

> **La borne ne devient honnête qu'avec le tri.** `order by (statut en
> attente) desc, created_at desc limit 200`. Sans le premier critère, 200
> demandes closes plus récentes poussent dehors un devis encore en
> attente — et l'artisan ne le sait pas.

Mesuré sur un vrai PostgreSQL, avec 1 devis en attente vieux de 400 jours
et 250 demandes closes du jour :

| | devis en attente gardés |
|---|---|
| `order by created_at desc limit 200` | **0** |
| `order by (en attente) desc, created_at desc limit 200` | **1, en tête** |

Et **la troncature se dit** : un pied de liste apparaît à 200. Une liste
coupée en silence, c'est la règle des « 3 annonces sans lieu précisé ne
sont pas affichées ».

Le piège de PostgreSQL rencontré au passage : **un `union` ne se trie pas
sur une expression** (« Only result column names can be used »). Il faut
envelopper l'union dans un `from (…) d` — et nommer explicitement les
colonnes du PREMIER membre, sinon `d.statut` et `d.created_at` ne
s'appellent pas forcément ainsi.

#### Le tri côté écran avait le même défaut, en plus petit

`trierDemandes` n'avait que deux rangs : l'urgence en attente, puis la
date. Un devis **refusé ce matin** passait donc devant un devis **en
attente d'hier** — sur un écran qui ne sert QU'À savoir qui attend. Trois
rangs désormais : l'urgence en attente, tout ce qui attend, le reste.

#### Et trois politiques étaient créées à DEUX endroits de `schema.sql`

`creation devis`, `creation rappel`, `creation sos` : une première fois
sans le blocage, une seconde fois avec (section 18). Le fichier reste
rejouable — la seconde gagne — mais c'est exactement ce que la section 30
venait d'interdire la veille :

> **Une politique ne se crée qu'à UN endroit.** C'est la première des deux
> qui se fait oublier le jour où la règle change.

#### Ce que cet audit confirme, et qu'il ne faut pas défaire

Vérifié avant de toucher à quoi que ce soit, parce que ça aurait été grave :
`'termine'` est bien accepté par les trois contraintes `check`, et
`calcule_client_verifie()` compte `'termine'` autant qu'`'accepte'` —
**clore un chantier ne retire pas au client son avis « client vérifié »**.
Et `notifie_demande()` se tait sur le passage en « terminé », à dessein :
le client était là, il le sait.

#### Couper UNE route pour éprouver un état d'échec

Nouveau, et réutilisable. Pour voir l'écran d'échec il faut faire échouer
une requête, et une seule :

```js
await poserRelais(page, { hote: HOTE });          // le relais d'abord
let couper = false;
await page.route('**/rpc/mes_demandes_recues**', async (route) => {
  if (couper) { await route.abort('failed'); return; }
  await route.fallback();                          // sinon, on repasse au relais
});
```

L'ordre compte : Playwright donne la main au **dernier** gestionnaire
inscrit, et `route.fallback()` rend la main au précédent.

Deux pièges à ne pas redécouvrir :

1. **le bandeau d'erreur RECOUVRE le haut de l'écran.** `getByText(…)` a
   d'abord attrapé le bandeau, qui contient le même mot, et le clic est
   tombé dessus. Viser par le RÔLE (`getByRole('button', …)`) ;
2. un écran qui affiche le bon texte ne prouve pas que le bouton marche —
   **on compte les appels réseau**, et c'est ce comptage qui a montré que
   le premier « Réessayer » ne partait pas.

#### Vérifié, et comment

`schema.sql` rejoué **deux fois** sur un vrai PostgreSQL. Les 30 contrôles
passent (11 nouveaux dans `verifier-demandes`), `npx expo export --platform
ios` passe. Puis sur la VRAIE base, avec un compte professionnel jetable
supprimé dans la même session (0 ligne restante, vérifié table par table) :

| | relevé |
|---|---|
| l'ordre rendu par l'API | **devis en attente du 30/08/2025 en 1er**, puis 3 rappels clos du jour |
| l'en-tête | « 1 demande à traiter » |
| la troncature à 4 demandes | ne se dit pas |
| la route coupée | « Lecture impossible », plus « Aucune demande » |
| « Réessayer » | **un 3ᵉ appel part**, la liste revient |

**Ce qui n'a PAS été vérifié** : la page sur un vrai iPhone, et une liste
réellement à 200 — le pied de troncature n'a été lu que dans le code, pas
à l'écran.

#### Ce qui reste, et qui est un CHOIX à faire

Sur la capture, les trois demandes **closes** portent un bandeau orange
aussi fort que la demande en attente. Le tri les a descendues ; leur
couleur, elle, crie toujours autant. Faire reculer le bandeau d'une
demande traitée est trois lignes — mais c'est du goût, et l'orange est
l'identité : à trancher avec le propriétaire, pas tout seul.

### Un compte d'artisan ne se crée plus à moitié (05/10/2026)

Relevé sur la vraie base en cherchant quoi avancer un jour où le compte
Apple n'était toujours pas validé. Un compte y dormait depuis le
**14/09/2026** :

| | |
|---|---|
| `users.type` | **pro** |
| `users.nom` | « Mon entreprise » |
| ligne dans `professional_profiles` | **aucune** |
| publications, demandes, messages, avis | 0 |

Il ne pouvait rien faire : invisible dans la Place des pros, incapable de
publier ou de recevoir une demande. Et **rien ne le signalait** — ni
erreur, ni écran cassé, ni contrôle rouge.

#### Les deux moitiés ne venaient pas du même endroit

```js
const { session } = await api.signUp({ … });
if (!session) return { confirmationRequise: true };   // ← on sort ICI
if (typeChoisi === 'pro') await api.ensureProProfile({ … });
```

La ligne `users` vient d'un **déclencheur** (section 13) : elle existe
toujours. La fiche professionnelle venait de l'**application**, et
seulement si `signUp()` rendait une session — ce qu'elle ne fait PAS quand
la confirmation par e-mail est demandée. L'acceptation des CGU tombait
dans le même trou, et c'est une trace légale.

Et le trou ne se rebouchait jamais : `ensureProProfile` n'était appelée
nulle part ailleurs.

> **Ce qui est garanti par la base et ce qui est garanti par l'écran ne
> sont pas la même chose.** Deux moitiés d'une même donnée créées par deux
> mécanismes différents finiront par se désaligner — c'est une question de
> temps, pas de chance.

**Et il ne POUVAIT pas se reboucher à cet instant** : sans session, la
règle RLS « chacun sa fiche » refuse l'écriture. Les informations du
formulaire sont perdues dès que l'artisan ferme l'application pour aller
lire son courriel.

La parade : **`signUp()` les range dans les métadonnées du compte**, que
PostgreSQL voit au moment d'insérer la ligne. Le déclencheur crée les deux
moitiés d'un coup, sans session et sans RLS.

Deux gardes, parce que **ces métadonnées sont écrites par le CLIENT** :

1. l'insertion **nomme ses colonnes une par une**. `verifie`,
   `kbis_valide`, `assurance_valide`, `rge` n'y sont pas ;
2. les métiers passent par **`metiers_connus()`**, la même fonction que la
   contrainte `pro_metiers_check`. Un métier inventé retombe sur `macon` —
   **faire échouer la création du compte pour une métadonnée malformée
   serait pire que le défaut qu'on corrige**.

#### Et en cherchant comment réparer, DEUX FAILLES

Les deux prouvées sur PostgreSQL 16 avant d'écrire une ligne de
correction, puis sur la vraie base après.

**1. Le badge se décernait à la CRÉATION.** Le verrou de
`tient_le_profil_pro()` ne regardait que `UPDATE` ; la politique
« ecriture mon profil » est `for all`. Un client modifié insérait sa fiche
avec `kbis_valide = true, assurance_valide = true`, et
`synchronise_verification` — qui s'exécute juste avant — en tirait
`verifie = true`. Mesuré : `INSERT 0 1`, aucune erreur, fiche `verifie = t`.

> C'est la faille du 29/09 — « le badge ne se décerne pas soi-même » —
> **refermée d'un côté et laissée grande ouverte de l'autre.** Une règle
> qui ne couvre qu'un verbe SQL ne couvre rien : `for all`, c'est quatre
> portes.

**2. Un pro pouvait effacer les avis écrits SUR LUI.** C'est la plus grave,
et elle n'a rien à voir avec le badge. `for all` autorise aussi le
`DELETE`, et **onze tables** dépendent de `professional_profiles` en
`on delete cascade` — dont `reviews`, `quote_requests`,
`callback_requests`, `sos_requests`.

Mesuré : un avis une étoile « Chantier abandonné » ; le pro supprime SA
fiche ; **0 avis restant**, compte toujours là. Il recrée sa fiche et
repart à neuf.

> **Ce qui concerne des TIERS s'anonymise, il ne se supprime pas.** La
> suppression de COMPTE anonymise les avis depuis le 21/09 ; cette
> porte-là contournait tout ce travail en silence.

#### Un déclencheur plutôt qu'une politique réécrite — et la cascade

Retirer le droit de suppression demanderait de remplacer « ecriture mon
profil » par deux politiques, donc un `drop policy` que le connecteur
Supabase refuse. `create or replace trigger` passe, et il est meilleur :

> **Une politique rend « 0 ligne supprimée » sans un mot. Un déclencheur
> DIT pourquoi.** Vérifié sur la vraie base : `400`, code `23514`, et le
> message complet en français.

**Mais la cascade doit passer**, elle : `preparer_suppression_compte()`
finit par `delete from public.users`, et supprimer son compte reste un
droit. On distingue les deux cas par **la ligne parente** : si
`public.users` n'a plus de ligne pour cet identifiant, c'est le compte
entier qui part.

Ce discriminant a été choisi après en avoir écarté un autre, et c'est le
genre d'erreur qui ne se voit qu'en lisant : « bloquer quand
`auth.uid() = old.id` » aurait **cassé la suppression de compte**, puisque
`preparer_suppression_compte()` est `security definer` appelée par
l'utilisateur lui-même.

#### Le contrôle m'a attrapé en train de refaire la faute de la veille

`verifier-compte` a immédiatement échoué sur `cree_fiche_utilisateur` :
j'avais écrit la nouvelle version en section 31 **sans retirer l'ancienne
de la section 13**. Le fichier restait rejouable — la seconde gagne — mais
c'est exactement ce que la section 30 avait posé la veille pour les
politiques.

> **Une règle ne s'écrit qu'à UN endroit, fonction comprise.** C'est la
> PREMIÈRE des deux qui se fait oublier le jour où la règle change.

Et le contrôle lui-même est tombé dans le piège qu'il traque : son premier
motif, `insert into … [\s\S]*?\);`, ne correspondait à rien — **il n'y a
aucun `);` dans cet ordre SQL**, qui se termine par `on conflict`. Les
quatre vérifications « la fiche ne naît jamais avec `verifie` » passaient
donc… en n'éprouvant rien. **Un contrôle qui ne trouve pas sa cible rend
le bon résultat pour la mauvaise raison** — c'est le défaut que ce
document traque depuis `verifier-montage`. Et il retire désormais les
commentaires `--` du SQL : cinquième fois qu'un contrôle risque d'accuser
la documentation qui explique le défaut.

#### Vérifié, et comment

`schema.sql` rejoué **deux fois** sur un vrai PostgreSQL, les onze cas de
`supabase/essais-section-31.sql`, les 31 contrôles,
`npx expo export --platform ios`. Puis sur la VRAIE base, avec trois
comptes jetables supprimés dans la même session (0 restant) :

| | résultat |
|---|---|
| inscription par `/auth/v1/signup` **seul** | fiche pro créée, entreprise, deux métiers, ville, CGU datées |
| toutes les colonnes de vérification | `false` |
| le pro supprime sa fiche | **400, code 23514**, message complet |
| le pro se décerne le badge par `UPDATE` | `verifie = false` |
| …et par `INSERT` | `verifie = false`, `statut = non_soumis` |
| inscription complète **au navigateur** | l'écran arrive sur le Fil |
| POST vers `professional_profiles` par l'application | **0** |

#### Ce qui n'a PAS été fait, et qu'il faut savoir

- **La confirmation par e-mail n'est pas activée** sur le projet
  aujourd'hui, donc le défaut ne mord pas encore. Il mordrait à 100 % le
  jour où elle le sera — et il faudra l'activer avant d'ouvrir au public.
  Je n'ai donc pas pu éprouver ce chemin-là en vrai.
- **Un artisan qui vient de s'inscrire n'a pas de coordonnées GPS.**
  `completerLieu()` est appelée à l'enregistrement du PROFIL, pas à
  l'inscription, et PostgreSQL ne peut pas appeler la Base Adresse
  Nationale. Il n'apparaît donc pas dans une recherche par secteur tant
  qu'il n'a pas ouvert « Modifier mon profil » une fois. C'était déjà vrai
  avant ce lot ; ça reste à traiter.
- **Le compte fantôme du 14/09 n'a pas été supprimé** : il se répare
  désormais tout seul à la première reconnexion, et il ne porte aucun
  contenu. C'est au propriétaire de décider s'il le garde.

### Un compte sans e-mail n'est pas une inscription ratée (05/10/2026)

Le compte « fantôme » du 14/09, que j'avais présenté le matin même comme une
inscription interrompue, ne l'était pas. **Je l'ai écrit avant de l'avoir
regardé.**

En le relisant avant de le supprimer, comme le demande ce document :

| | |
|---|---|
| `auth.users.is_anonymous` | **true** |
| adresse e-mail | **aucune** |
| `raw_user_meta_data` | `{}` |
| créé / connecté | **à la même seconde**, 14/09 19:17:52 |
| reconnexions | aucune |

C'est une **connexion anonyme** — la fonctionnalité de Supabase qui ouvre
une session sans e-mail ni mot de passe. Et **rien dans `src/` n'appelle
`signInAnonymously`** : ce n'est pas l'application qui l'a créée.

> **Avant de nettoyer une ligne, demander ce qu'elle EST.** « Un compte pro
> sans fiche » et « une session anonyme ouverte une fois » ne se corrigent
> pas du tout au même endroit — et la première lecture menait à chercher un
> défaut d'inscription qui n'existait pas.

Et la vraie question à poser dans ce cas n'est pas « comment l'effacer »
mais **« est-ce que ça peut recommencer ? »**. Éprouvé pour de vrai plutôt
que lu dans un tableau de bord :

```
POST /auth/v1/signup  {}
→ 422  anonymous_provider_disabled
```

La porte est fermée. S'il avait répondu un jeton, c'était un trou béant —
n'importe qui, avec la clé publiable, aurait pu fabriquer des comptes sans
limite.

#### Et le garde-fou du connecteur a tenu, une fois de plus

Le propriétaire a autorisé la suppression, explicitement. L'appel a quand
même **expiré au bout de la minute**, sans rien appliquer — vérifié juste
après : compte intact, 13 lignes comme avant.

> **Son autorisation à moi ne vaut pas la confirmation que le connecteur
> attend.** Ce sont deux choses différentes, et c'est très bien ainsi : une
> session de travail ne doit pas pouvoir détruire une ligne de la base de
> quelqu'un, même avec son accord écrit dans la conversation.
>
> **Et on n'essaie pas de contourner** — ni en cachant le mot dans une
> chaîne, ni en créant une fonction `security definer` « juste pour cette
> fois ». La seconde serait pire : elle laisserait dans la base une porte
> permanente pour supprimer n'importe quel compte, construite pour effacer
> une ligne vide.

La suppression passe donc par Supabase → Authentication → Users, en deux
clics, et elle lui appartient — comme la protection contre les mots de
passe compromis.

### Trois remarques du propriétaire, et ce qu'elles ont coûté (05/10/2026)

Trois points relevés en se servant de l'application, et il a demandé une
réponse AVANT que je construise quoi que ce soit. Les trois étaient justes,
mais pas toujours pour la raison qu'il croyait — et c'est ça qui compte.

#### 1. « Les demandes déjà traitées devraient partir ailleurs »

Chiffré sur la vraie base avant de répondre : **6 demandes traitées sur 8**,
après trois semaines. Dans un an, c'est 95 % de la liste. Le tri de la
veille les descendait en bas ; il fallait toujours les faire défiler.

Ce qui a été ÉCARTÉ : une page de plus dans la barre du bas. La Place des
pros et les Demandes ont chacune une **ligne de pastilles**, posée les deux
jours précédents. Les trois pages de Découvrir sont jumelles.

> **TROIS états, et pas deux.** Une demande ACCEPTÉE n'est pas réglée :
> c'est un chantier en cours, et **c'est là que vit le numéro de téléphone
> du client**. La ranger avec les terminées la ferait disparaître au moment
> précis où on en a besoin.

`'termine'` existait dans les trois contraintes `check` depuis le premier
jour, et le bouton « Marquer terminé » aussi. Personne ne s'en servait,
faute de voir à quoi il sert : il sert à ça.

Et un refus est rangé avec les terminées — pour l'artisan, c'est la même
chose : il n'y a plus rien à faire. Lui donner sa propre pastille
ajouterait une quatrième colonne pour l'état le moins consulté.

Au passage, `DemandesRecuesScreen` posait sa gouttière **sur les cartes**
et non dans `contentContainerStyle` — la règle du lot 7, qu'il violait
depuis le début. Corrigé : c'est ce qui fait tomber l'en-tête, les
pastilles et les cartes sur la même verticale sans la régler trois fois.

**Et un crochet ne se met pas sous une sortie anticipée.** L'écran
commençait par `if (chargement) return …` ; y ajouter un `useState` en
dessous, et React n'appelle plus le même nombre de crochets d'un rendu à
l'autre. L'écran se casserait **au moment où les données arrivent** —
c'est-à-dire jamais pendant qu'on le développe.

#### 2. « Les informations du compte ne se retrouvent pas dans la fiche »

**Vérifié avant de répondre, et il se trompait à moitié** — ce qui valait
mieux que de le croire sur parole :

| | demandé à l'inscription ? | repris dans la fiche ? |
|---|---|---|
| entreprise | oui | **oui** |
| ville | oui | **oui** |
| métiers | oui | **oui** |
| téléphone | **non** | rien à reprendre |
| e-mail | oui (celui du COMPTE) | **surtout pas** |

Le téléphone n'est jamais demandé à l'inscription : il n'y a rien à
recopier. Et allonger le formulaire d'inscription pour le réclamer ferait
abandonner des gens le soir où ils s'inscrivent.

L'e-mail, lui, est le vrai sujet, et c'est un piège :

> **`users.email` est l'adresse du COMPTE**, fermée à tout le monde le
> 29/09 parce qu'elle fuitait. **`email_pro` est une adresse de CONTACT**,
> que le professionnel renseigne POUR qu'elle s'affiche.
>
> Préremplir la seconde avec la première, et il suffit de toucher
> « Enregistrer » sans y penser pour republier son adresse personnelle.
> **C'est la même porte, rouverte par le côté confort.**

D'où un bouton qui **MONTRE l'adresse avant de la poser** : « Utiliser
l'adresse de mon compte (dylan…@gmail.com) ». Plus rien à retaper, et on
voit ce qu'on s'apprête à publier. Il disparaît dès que le champ est
rempli — une proposition qui reste après coup n'est plus une aide.

L'adresse arrive par `mon_compte()`, la seule porte encore ouverte sur sa
propre ligne, et elle n'entre jamais dans `pros[]`, qui est public.

#### 3. « On ne voit pas forcément où on est »

Mesuré avant de répondre : le seul signal était la **couleur de l'icône**.

| | contraste |
|---|---|
| icône inactive `muted` vs active `ink` | **3,02 : 1** |

C'est exactement le minimum pour un élément graphique. Perceptible, et
c'est tout.

**Et l'onglet Profil avait DÉJÀ son anneau orange** depuis que la photo est
entrée dans la barre. Ce lot n'invente donc rien : il étend aux quatre
autres ce que le cinquième faisait seul.

J'avais soulevé une objection — dans cette barre, l'orange veut déjà dire
« il y a du neuf » — et proposé la pastille sombre de Découvrir en
alternative. **Le propriétaire a tranché pour l'anneau orange**, et il a
raison sur un point que j'avais sous-estimé : la photo de profil le faisait
déjà, donc l'ambiguïté existait de toute façon. Mieux vaut une règle
appliquée partout que deux façons de dire « vous êtes ici » dans dix
centimètres de barre.

> **`anneau` est calculé UNE fois** et sert à la photo comme aux icônes.
> C'est la leçon des voyants du 04/10 : deux formules pour une seule vérité
> finissent toujours par se contredire.

Deux détails qui ne sont pas cosmétiques :

1. **la boîte fait 30 × 30 quoi qu'il arrive**, et seule la COULEUR de la
   bordure change. Une bordure qui apparaît décalerait l'icône de deux
   pixels à chaque changement d'onglet, et toute la barre sauterait.
   Mesuré : **69 px de haut avant comme après** ;
2. **l'anneau est blanc en mode vidéo**, comme la photo — un orange sur le
   voile sombre du fil vidéo ne se verrait pas pareil.

#### Vérifié, et comment

Les 31 contrôles (dont 7 nouveaux dans `verifier-demandes`, 4 dans
`verifier-voyants`, 5 dans `verifier-compte`), `npx expo export --platform
ios`. Au navigateur, en mode démonstration pour les deux premiers et sur la
VRAIE base pour le troisième, avec un compte jetable supprimé dans la même
session :

| | relevé |
|---|---|
| les trois pastilles | « À traiter (2) », « En cours (1) », « Terminées (0) » |
| leur boîte réelle | **81 × 44**, comme celles des Demandes |
| « En cours » | montre la demande acceptée ET son téléphone |
| « Marquer terminé » | fait passer la demande de « En cours (0) » à « Terminées (1) » |
| l'anneau sur Accueil | `rgb(232, 92, 31)`, et `transparent` sur les trois autres |
| …après un appui sur Découvrir | l'anneau a suivi, l'ancien est parti |
| hauteur de la barre | **69 px avant, 69 px après** |
| le bouton d'adresse | **358 × 44**, l'adresse écrite en entier |
| un appui | le champ se remplit, le bouton disparaît |

**Ce qui n'a PAS été vérifié** : les trois sur un vrai iPhone. Et l'anneau
en mode vidéo n'a été lu que dans le code — le fil vidéo ne se lit pas dans
ce navigateur, faute de codecs.

### Un voyant qui promet doit dire OÙ (04/10/2026)

Relevé par le propriétaire en s'en servant :

> « Quand on est connecté sur Opus, on voit un point orange sur Découvrir,
> ça veut dire qu'il y a quelque chose à aller voir, c'est parfait. Après
> on clique sur Découvrir et là on a trois choix — Pour moi, Place des
> pros, Demandes — mais le point ne s'affiche pas, donc on ne sait pas ce
> qui doit être vu. »

Le défaut n'était pas que les onglets manquaient de point. C'est que **la
barre du bas calculait SA condition dans son coin** :

```js
dots={{ decouvrir: (canPublish && !demandesVues && demandes.length > 0)
                   || nouvellesDemandes.length > 0, … }}
```

Deux formules pour une seule vérité, et rien pour les tenir ensemble.

> **Un voyant de parent est exactement le OU de ses enfants.** Pas « à peu
> près » : un voyant qui s'allume pour quelque chose qu'on ne trouvera
> jamais s'éteint dans la tête de celui qui le regarde. Au bout de trois
> fouilles inutiles, on cesse de le voir — c'est exactement ce qui était
> arrivé à la cloche des notifications, et c'est pour ça qu'ouvrir
> « Pour moi » ÉTEINT le signal.

`voyantPourMoi`, `voyantDemandes` et `voyantDecouvrir` vivent donc dans
`OpusApp`, nommés, écrits une seule fois, et la barre du bas n'a plus le
droit d'en inventer une troisième. `npm run verifier-voyants` le refuse.

Trois choses à ne pas redécouvrir :

1. **« Place des pros » ne porte JAMAIS de point**, et c'est voulu : rien
   n'y est adressé à quelqu'un en particulier. Un voyant sur une place
   publique voudrait dire « il s'est passé quelque chose », ce qui est vrai
   en permanence et ne se termine jamais ;
2. **la couleur du point dépend du FOND, et c'est mesuré.** Un point de
   7 px est un élément graphique : il lui faut 3 : 1. L'orange de signature
   sur le fond clair de la barre d'onglets ne donne que **2,76** — on ne le
   distingue pas. `C.accentTexte` y donne **4,52** ; sur l'onglet choisi,
   dont le fond est presque noir, c'est l'inverse (3,01 contre **4,92**).
   La règle du lot 5 s'applique donc ici aussi, et le contrôle **recalcule**
   les trois contrastes à chaque passage ;
3. **le point entre dans l'étiquette parlée** (`, nouveautés`), comme le
   faisait déjà la barre du bas. Un voyant qu'on ne peut qu'apercevoir
   n'existe pas pour qui se sert de VoiceOver.

**Vérifié au navigateur, en mode démonstration** (le seul où le jeu de
données allume un voyant) : avant d'ouvrir, `["Demandes, nouveautés",
"Découvrir, nouveautés", "Messages, nouveautés"]` ; après,
`["Messages, nouveautés"]`. Les deux niveaux s'allument et s'éteignent
ensemble.

#### Et une `const` lue avant sa déclaration ne lève PAS d'alerte

J'avais d'abord posé les trois voyants au milieu du fichier, au-dessus de
`const canPublish` — mille lignes plus haut que sa déclaration. C'est un
`ReferenceError` au démarrage, donc un écran blanc, et **le linter ne l'a
pas signalé** (`no-use-before-define` n'est pas dans la configuration).
Trouvé en relisant, pas en lançant.

### Les pièces justificatives, et le métier qui ne construit pas (04/10/2026)

`src/data/pieces-justificatives.js`. La décision du 30/09 — « tout
l'écosystème peut s'inscrire, avec des pièces PAR CATÉGORIE » — n'était pas
construite, et ça fermait deux portes :

- **un avocat ne pouvait JAMAIS obtenir le badge.** La base exige
  `kbis_valide AND assurance_valide` ; sans décennale, c'est définitif ;
- **« extrait Kbis » est faux pour un micro-entrepreneur**, qui n'en a pas
  (c'est l'avis de situation SIRENE). Le propriétaire était dans ce cas
  (son entreprise est fermée, précisé le 17/10).

> **Il y a toujours DEUX pièces, et le schéma ne bouge pas.** C'est leur
> NATURE qui dépend du métier : l'existence légale (Kbis **ou** avis
> SIRENE) et la couverture (décennale pour qui construit, **RC
> professionnelle** pour qui conseille).

Vérifié plutôt qu'écrit de mémoire, et ma première conception était
FAUSSE : **architectes, bureaux d'études et géomètres sont soumis à la
décennale** — ce sont des constructeurs au sens de l'article 1792 du Code
civil. Une seule catégorie sur quinze y échappe, `conseil`.

Trois choses à ne pas redécouvrir :

1. **`categorieDe()` rend le NOM de la catégorie, pas sa clé.** La
   comparaison avec `'conseil'` échouait en silence. D'où
   `cleCategorieDe()`. Même règle que le catalogue : la clé sert à décider,
   le nom à afficher.
2. **Un seul métier qui construit suffit à exiger la décennale.** Un pro
   porte jusqu'à quatre métiers ; un courtier en assurance construction
   peut aussi être maçon. Prendre la catégorie du PREMIER laisserait une
   entreprise de gros œuvre sans décennale.
3. **Les CGU disaient le contraire de l'application** — « le badge après
   contrôle d'un Kbis et d'une décennale ». Elles fermaient par écrit le
   badge aux micro-entrepreneurs et aux avocats. Les textes légaux sont la
   seule exception à « aucun document nommé en dur » : une clause doit être
   lisible sans l'application sous les yeux, donc le contrôle exige au
   contraire qu'ils nomment **les deux cas**.

### Le référentiel côté administration — et le bouton qui n'a pas été livré

Section 27. Deux files de plus : les demandes de changement de métier et
les spécialités proposées. **Accepter une demande applique VRAIMENT les
métiers** — un bouton qui passerait seulement le statut à « acceptée »
serait un tampon, alors que l'artisan vérifié ne peut pas le faire
lui-même.

Deux défauts trouvés par les essais, pas à l'œil :

1. **`set note = note` est ambigu** en plpgsql quand la table porte une
   colonne du même nom. La fonction se crée sans broncher et échoue à
   l'exécution.
2. **Renommer une contrainte ne la désactive pas.** Pour éviter un `drop`
   que je croyais refusé, j'avais renommé l'ancienne en `…_v1` et ajouté une
   `…_v2` élargie : les DEUX s'appliquaient, et l'ancienne refusait les
   nouvelles actions. Une contrainte ne se remplace pas, elle se refait.

> **Et le bouton §18 « désactiver un métier » a été RETIRÉ avant d'être
> livré.** En cherchant qui lirait la colonne : **rien, dans `src/`, ne lit
> `metiers_catalogue`.** Le sélecteur filtre le FICHIER du catalogue. Le
> bouton aurait parfaitement marché en base et n'aurait rien changé à
> l'écran — le défaut du 01/10 vu dans l'autre sens. Ce qu'il faut trancher
> d'abord est écrit en section 27.4 de `schema.sql` : où vit la vérité sur
> `actif`, dans le fichier ou dans la base ?

### « Plus rien ne fonctionne » — et la base allait très bien (02/10/2026)

Le propriétaire : « plus de contenu, et une phrase d'erreur ». Puis, cinq
minutes après : « j'ai rechargé la page et ça fonctionne ».

**Ce que les journaux Supabase disent, à la seconde près.** À 15:12:39 son
iPhone (agent `Expo/… CFNetwork`) rafraîchit son jeton : 215 ms, succès. À
**15:12:40 et 15:12:41, la couche API du projet REDÉMARRE** — « Successfully
connected to PostgreSQL 17.6 », « Connection Pool initialized », « Schema
cache loaded 26 Relations », deux fois de suite. Et ensuite : plus **aucune**
requête REST jusqu'à la mienne, cinq minutes plus tard.

Zéro réponse 4xx. Zéro erreur PostgreSQL. **Rien n'a été refusé — il n'y
avait personne au bout du fil.**

> **Avant d'accuser le code, lire les journaux de la base.** Une absence de
> réponse et un refus ne se ressemblent pas du tout dans les journaux, et
> ils ne se corrigent pas au même endroit. `query_logs` sur `postgrest_logs`
> montre un redémarrage ; sur `edge_logs`, un refus.

Vérifié de mon côté sur SA base, avec un vrai compte d'essai supprimé
ensuite : le fil, ses publications, ses photos — tout arrive, 200 partout.

#### Ce qui a été changé, et ce qui n'est PAS prouvé

`avecReprise()` (`src/lib/erreurs.js`) : un échec réseau au démarrage se
retente **une** fois, après 2,5 s. Pas deux — au second échec c'est une
vraie panne, et la taire derrière un sablier serait pire. Et **on ne
retente jamais** une session expirée, un droit refusé ou une contrainte
violée : la base a RÉPONDU, insister n'ajoute que de l'attente à une
mauvaise nouvelle. Six contrôles de comportement dans
`npm run verifier-etats` — ils font tourner la fonction, ils ne lisent pas
le code.

**Mais je n'ai pas réussi à reproduire sa panne au navigateur**, et il faut
le dire : en coupant l'API pendant deux secondes au moment exact du
chargement, l'ANCIENNE version guérissait déjà. La trace le montre —
`loadAll` est reparti tout seul à 481 ms, 1494 ms, puis a réussi à
3502 ms. Ce second départ venait d'ailleurs (l'écouteur de session), pas
d'une reprise voulue. Autrement dit : la reprise existait **par accident**,
elle est maintenant **voulue et bornée** — mais je ne peux pas affirmer
qu'elle lui aurait évité son bandeau.

Un repère utile au passage, mesuré sur un démarrage normal :
**24 requêtes, et `loadAll` ne part qu'une fois.** Si ce nombre double un
jour, quelque chose relance le chargement.

### Les quatre états — vide, en cours, cassé, et SANS RÉSEAU (01/10/2026)

Trois pièges trouvés en les traitant, et aucun des trois ne faisait planter
quoi que ce soit. C'est bien le problème.

#### Une requête qui ne revient JAMAIS n'atteint jamais le `catch`

Avec une session valide et la base injoignable, l'application restait
bloquée sur son squelette de démarrage — **pour toujours**. Pas d'erreur,
pas de message : les blocs gris battaient doucement, et c'est tout.

`setDemarrage(false)` était pourtant bien écrit après l'attente. Mais un
`catch` ne protège de rien quand rien n'échoue : il ne se passe simplement
rien. Et l'écran a l'air vivant, donc on attend, puis on ferme
l'application.

> **Tout appel réseau sur le chemin du démarrage porte un délai**
> (`avecDelai()`, `src/lib/erreurs.js`), et la sortie est dans un `finally`.
> Les deux vont ensemble : le `finally` ne sert à rien sans le délai.

Et le corollaire : **ce que le téléphone sait tout seul se lit en premier.**
`sessionLocale()` ne demande rien à personne — la session et le type de
compte sont dans les métadonnées, déjà sur l'appareil. La requête à la base
ne sert plus qu'à confirmer, en arrière-plan. Avant, les deux étaient
collées : sans réseau, un artisan connecté se retrouvait devant
« Choisissez votre profil », comme s'il n'avait pas de compte.

#### Un composant animé ignore SILENCIEUSEMENT un style en forme de fonction

`Animated.createAnimatedComponent(Pressable)` n'accepte pas
`style={({ pressed }) => […]}`. Aucune erreur, aucun avertissement : le
composant se retrouve **sans aucun style**.

Le bandeau d'erreur a ainsi affiché son texte blanc sur le fond beige de
l'application — illisible — alors que c'est le SEUL canal par lequel
l'application parle. Un bandeau d'erreur invisible est pire que pas de
bandeau du tout. Trouvé en coupant le réseau, pas en relisant le code.

> **L'animation à l'extérieur, l'état pressé à l'intérieur.** Une
> `Animated.View` qui porte `entering`/`exiting`, et un `Pressable`
> ordinaire dedans. `npm run verifier-etats` refuse l'autre forme.

#### Le mode démonstration doit se VOIR

`api.mode` valait `'demo'` depuis le début et n'était **lu nulle part** :
calculé, puis oublié. Pendant ce temps, sans fichier `.env`, l'application
répondait « Votre publication est en ligne » alors que rien n'était écrit —
la première règle de ce document, et la panne qui a laissé passer le format
`montage` refusé par la base pendant plusieurs jours.

> Une bande noire permanente le dit désormais, avec la bande de chantier,
> et les messages de publication changent de texte dans ce mode.

#### Et la règle d'ensemble

> **Un échec ne s'affiche jamais en vert.** Trois appels à `showBanner`
> annonçaient « Publication non enregistrée » avec une coche. Le contrôle
> relit tous les appels et refuse ceux dont le texte parle d'échec.
>
> **Les messages d'erreur sont en français et disent quoi faire.** La
> traduction vivait enfermée dans `AuthScreen.js` ; elle est devenue
> `src/lib/erreurs.js`, et elle reconnaît le réseau, la session expirée,
> une contrainte `check` refusée (avec renvoi à `schema.sql`), une règle
> RLS, un droit manquant sur une fonction.

### Les listes et la frappe — le lot 4 (02/10/2026)

#### Mesurer avec SEPT éléments ne prouve rien

La première mesure du lot n'a montré aucun gain : avec sept annonces de
démonstration, une liste virtualisée et une boucle ordinaire font
exactement la même chose. Il n'y a rien à économiser.

La bonne méthode : **gonfler le jeu d'essai au cas réel**, et comparer les
deux versions côte à côte — `git worktree add` sur le commit précédent, le
même jeu gonflé des deux côtés, deux serveurs, un seul script de mesure.

| nœuds montés, 217 éléments | avant | après |
|---|---|---|
| Place des pros | **5 939** | 317 |
| Demandes | **2 265** | 257 |

Le TEMPS, lui, n'a presque pas bougé au navigateur (−6 %) — et c'est
normal : il a la mémoire et le processeur d'un ordinateur. Ce que le
nombre de nœuds prédit, c'est le comportement du téléphone. À dire comme
ça, sans gonfler le résultat.

#### `ChampLocal` — et pourquoi un simple différé ne suffisait pas

Trois champs vivaient encore dans `OpusApp`, donc chaque lettre redessinait
toute l'application. Mesuré, processeur bridé six fois :

| | avant | après |
|---|---|---|
| description d'une publication | **203 ms/lettre** | 60 |
| message dans une conversation | 132 | 48 |
| commentaire | 72 | 58 |

203 ms, c'est le niveau de l'assistant IA du 29/09 — celui dont le
propriétaire avait dit « on ne peut pas écrire dedans ».

`useRechercheDifferee` ne pouvait pas servir ici : pour une recherche, le
texte ne sert qu'à filtrer, on peut donc attendre. La description, elle,
commande le bouton « Publier », l'assistant de relecture, et la
publication elle-même — un différé aurait cassé les deux premiers et
rendu la troisième approximative.

> **`src/components/ChampLocal.js` garde le texte, et ne remonte que les
> FRANCHISSEMENTS DE SEUIL** — il devient vide, il cesse de l'être, il
> dépasse la longueur minimale. Deux ou trois fois dans une saisie au lieu
> d'une fois par lettre. Et `lire()` rend la valeur du moment, via une
> référence : publier juste après la dernière lettre doit envoyer le texte
> ENTIER.

#### Deux pièges rencontrés

1. **Un commentaire JSX juste après `return (` casse la construction.**
   `return ( {/* … */} <FlatList …` n'est pas du JSX : Babel s'arrête sans
   indiquer la cause réelle. Le commentaire se met AU-DESSUS du `return`.
2. **`React.memo` ne sert à rien si on lui passe des fonctions.**
   `jyAiRepondu` et `estPourMoi` sont recréées à chaque rendu de l'écran :
   chaque carte se croyait différente. On passe le RÉSULTAT (`mien`,
   `dejaRepondu`), qui ne change que lorsqu'il change vraiment.

Et un détail d'affichage : **l'en-tête d'une `FlatList` n'est pas séparé du
premier élément** par `ItemSeparatorComponent`. Sans
`ListHeaderComponentStyle`, le filtre se collait au bord de la première
carte.

`npm run verifier-listes` tient les sept listes, leurs trois réglages,
les six composants mémorisés et les trois champs sortis d'`OpusApp`.

### Viser avec un gant, lire au soleil — le lot 5 (02/10/2026)

Mesuré au navigateur en relevant la boîte RÉELLE de chaque zone appuyable,
sur cinq écrans : **70 cibles sur 71 sous 44 points**, la plus petite à 14.
Et le contraste, calculé sur la palette : bordure d'un champ 1,65 : 1,
texte secondaire 4,01, texte orange sur le fond 2,76.

Autrement dit : dehors, on ne voyait plus où étaient les champs, et on ne
touchait pas ce qu'on visait.

> **44 points, c'est la mesure d'Apple**, tirée de la taille d'un doigt. Et
> les utilisateurs d'Opus ne sont pas assis à un bureau : un maçon en gants
> n'a plus un doigt de 7 mm mais une surface molle de 15 mm qui ne sent pas
> où elle appuie.

`theme.js` porte `TOUCHE = 44` et `viser(hauteur)`. Deux façons d'y arriver,
et elles ne se valent pas :

1. **Agrandir la BOÎTE** avec du remplissage — l'icône garde sa taille.
   Ça se voit, ça se mesure, et ça vaut aussi à la souris. **À préférer.**
2. **`hitSlop`**, quand la mise en page ne peut pas grandir. Mais
   `react-native-web` l'ignore : **ça ne se vérifie PAS au navigateur**.

> **Toute marge de visée passe par `viser()`**, jamais par un nombre écrit à
> la main. `hitSlop={8}` sur une boîte de 14 donne 30, pas 44 — il y en
> avait 37 dans le projet, tous faux. `npm run verifier-cibles` les refuse.

#### Les couleurs : ce qu'on remplit, et ce qu'on lit

L'orange de signature **#E85C1F ne bouge pas** — c'est l'identité. Mais en
TEXTE il donne 3,51 : 1 sur blanc et 2,76 sur le fond.

> **`C.accent` pour ce qu'on REMPLIT** (boutons, pastilles, barres, icônes).
> **`C.accentTexte` (#B14212) pour ce qu'on LIT** : la même teinte, 18°, à
> l'identique, assombrie juste assez — 5,74 sur blanc, 4,52 sur le fond.

Deux autres corrections de lisibilité, visuellement imperceptibles :
`muted` passe de #726E63 à **#6A665C** (4,01 → 4,51 sur le fond), et les
champs reçoivent leur propre bordure **`bordChamp` #8D8164** (1,65 → 3,85),
les cartes gardant `line`. **Une bordure de champ n'est pas un séparateur :
elle dit où appuyer.**

`npm run verifier-cibles` RECALCULE tous ces contrastes à chaque passage :
une couleur ajoutée sans y penser le fera rougir.

#### Le reste du lot

`ChampMotDePasse` : un œil pour relire — au soleil, avec des mains sales,
on se trompe —, plus `autoComplete` et `textContentType`, sans quoi iOS ne
propose ni le trousseau ni « mot de passe fort ». Le clavier enchaîne les
champs (`returnKeyType` + `focus()`), ce qui demande `forwardRef` sur
`Field`.

`retour.annoncer()` : **`accessibilityLiveRegion` n'existe que sur
Android**. Sur iPhone, un échec passait complètement inaperçu pour qui se
sert de VoiceOver — on appuyait sur « Publier », on n'entendait rien, on
recommençait. Tout message du bandeau y passe désormais.

`retour.useMouvementReduit()` : « Réduire les animations » n'est pas un
goût, ce réglage existe pour les personnes que le mouvement rend malades.
Il devient urgent maintenant qu'Opus bouge.

#### Deux pièges rencontrés

1. **Agrandir les boutons casse les en-têtes.** Le « Suivre » passé à 40
   points recouvrait le nom de l'artisan. Il faut `flex: 1, minWidth: 0` sur
   le bloc qui porte le texte — sinon il pousse la rangée au lieu de se
   raccourcir. Et dans la ligne de métadonnées, **c'est la ville qui se
   coupe, pas l'heure** : « il y a 2 h » est plus utile que la fin du nom
   d'une commune.
2. **Un contrôle qui accuse la documentation, pour la TROISIÈME fois.**
   `verifier-acces` a signalé « bouton sans étiquette » sur l'exemple écrit
   dans le commentaire de `viser()`. Il retire désormais les commentaires
   avant de lire, comme `verifier-imports` et `verifier-retour`.

### Le lot 8 — l'atelier (02/10/2026)

#### `npm run verifier` : UNE commande

Vingt-deux contrôles, et aucun moyen de les lancer ensemble — il fallait les
connaître par leur nom. Autrement dit, personne ne les lançait tous, jamais.

> **`npm run verifier` lit le CODE DE SORTIE de chaque contrôle**, jamais son
> texte, et distingue un contrôle qui ÉCHOUE d'un contrôle qui **n'a pas pu
> se lancer**. C'est la règle que ce document posait depuis le matin et que
> rien ne tenait — celle que `verifier-montage` avait violée pendant des
> jours sans que personne ne le voie.
>
> Et il **découvre** les contrôles dans `package.json` au lieu d'en tenir une
> liste : un contrôle ajouté demain entre tout seul.

#### Le linter a trouvé en un passage ce que l'œil n'avait pas vu en trois jours

86 fichiers de JavaScript, aucun linter. Premier passage, **deux défauts
réels** :

1. **`setMsgDraft` appelé à deux endroits alors que la fonction n'existait
   plus** depuis le lot 4. Un `ReferenceError` à chaque fois qu'un
   particulier contactait un artisan, et à chaque réponse à une annonce.
2. **`latitude` et `longitude` écrits DEUX FOIS** dans le même objet de
   `api.js` : la seconde paire écrasait la première en silence.

Et le premier est le plus instructif : `verifier-listes` cherchait bien
`msgDraft` dans `OpusApp`… **en respectant la casse**. `setMsgDraft` porte un
M majuscule. Le contrôle passait au vert pendant que l'application plantait.

> **Un contrôle écrit à la main cherche ce qu'on a pensé à chercher ; un
> linter lit ce qui est écrit.** Les deux sont nécessaires, aucun ne remplace
> l'autre.

Le réglage compte autant que l'outil. Deux familles de bruit ont été coupées,
et il faut savoir pourquoi avant de les rallumer :

- **`react/no-unescaped-entities`** : l'apostrophe française est dans un mot
  sur cinq. Cette règle a produit à elle seule la moitié des 194 premières
  alertes ;
- **`Deno` dans `supabase/functions/`** : ces fichiers tournent sur Deno, pas
  sur Node. Le signaler serait une erreur du linter, pas du code.

Il reste **33 alertes**, toutes de la famille `react-hooks` (les règles du
compilateur React). Elles décrivent de vrais risques, mais chacune demande un
arbitrage : les corriger en bloc serait réécrire `OpusApp` à l'aveugle. Même
parade qu'au lot 7, **un cliquet** — `npm run verifier-atelier` refuse que le
nombre monte.

#### Et la quatrième fois qu'un contrôle accuse la DOCUMENTATION

Le commentaire qui EXPLIQUE le défaut `setMsgDraft` contient le mot, donc le
contrôle corrigé l'a aussitôt signalé. C'est arrivé quatre fois maintenant :
**un contrôle qui lit du code retire d'abord les commentaires.**

#### Ce qui tourne tout seul

`.github/workflows/verifier.yml`, à chaque envoi : les 23 contrôles, puis la
construction du paquet **iOS et Android**. `npm ci` et pas `npm install` — il
installe exactement ce que dit le verrou, donc la machine teste les mêmes
versions que le poste du propriétaire.

Rien de ce qui demande un navigateur ou un téléphone n'y est, et c'est dit
exprès : les captures, les gestes au doigt et la fluidité réelle restent à la
main.

### Où se passe une publication — le socle du fil (05/10/2026)

Section 32 de `schema.sql`, `npm run verifier-lieu`. Premier lot de la
refonte de la recherche et du divertissement, décidée avec le propriétaire.

**Le fil n'avait aucun filtre.** Pas « un filtre perfectible » :

```js
supabase.from('posts').select('*').order('created_at', { ascending: false }).limit(20)
```

Tant qu'il y a sept artisans, personne ne s'en aperçoit. À mille, un
particulier de Marseille regarde les chantiers de Lille. Et le relevé sur la
vraie base disait que **rien ne pourrait fonctionner même en écrivant
l'écran parfaitement** :

| | avant ce lot |
|---|---|
| colonnes de coordonnées sur `posts` | **aucune** |
| particuliers localisés | **1 sur 5** |
| un artisan qui vient de s'inscrire | **aucune coordonnée** |

> **Un filtre sans coordonnées est le « bouton §18 »** : un écran qui a
> l'air de servir et qui ne peut rien rendre. On pose le LIEU d'abord.

#### `ChampVille` n'était demandé qu'aux artisans

Il vivait dans la branche `estPro ? (…) : (…)` du formulaire : un
particulier ne donnait **que son nom**. Il est sorti de la branche, et il
est devenu **obligatoire pour les deux** — ce document met en garde contre
l'allongement de ce formulaire, et c'est pourquoi le téléphone n'y est
toujours pas ; la ville, elle, est le champ qui rend l'application utile dès
la première seconde.

#### PostgreSQL ne sait pas appeler la Base Adresse Nationale

C'est tout le raisonnement de ce lot, et il explique le trou connu depuis le
05/10 au matin : `completerLieu()` ne tournait qu'à l'enregistrement du
PROFIL, donc un artisan qui venait de s'inscrire n'apparaissait dans
**aucune** recherche par secteur tant qu'il n'avait pas ouvert « Modifier mon
profil » une fois.

> **`handleSignUp` complète le lieu AVANT de créer le compte**, et range les
> coordonnées dans les métadonnées, que le déclencheur voit au moment
> d'insérer les deux fiches. Même endroit et même raison que l'annonce et le
> profil : là où il y a déjà une attente visible.
>
> **Et l'échec ne bloque rien.** Un réseau coupé ne doit pas empêcher de
> créer un compte — même règle que le vibreur de `retour.js`. Sans
> coordonnées on n'apparaît pas dans une recherche par secteur ; sans compte,
> on n'apparaît nulle part.

**Vérifié au navigateur, sur la VRAIE base, en TAPANT la ville à la main** —
c'est-à-dire sans toucher aucune suggestion, le cas qui ne donnait jamais de
coordonnées : `ville = Lambesc`, `code_postal = 13410`,
`latitude = 43.648937`, `longitude = 5.258868`, et **zéro écriture vers
`users` par l'application**.

#### Une coordonnée illisible ne coûte pas un compte

Ces métadonnées sont écrites par le CLIENT. Un `::double precision` posé sur
« nulle part » lèverait une erreur, et cette erreur **ferait échouer la
création du compte** — pour une métadonnée malformée. `coord_ou_null()` rend
`null`, jamais une erreur. Même règle que les métiers inventés de la
section 31.

> **La borne compte autant que le format.** 500 est un nombre parfaitement
> valide et n'est pas une latitude. Vérifié sur la vraie base :
> `coord_ou_null('43.6508', 90)` → 43.6508, `'quelque part'` → null,
> `'500'` → null.

Et **les deux coordonnées ou aucune**, des deux côtés : une latitude seule ne
situe rien, et laisserait une ligne qui a l'air placée.

#### `posts.ville` ne peut PAS servir à filtrer

Elle existe depuis le premier jour, et c'est un champ de **texte libre** du
formulaire de publication, **vide par défaut**. Filtrer à 20 km sur ce que
quelqu'un a tapé à la main, ce n'est pas filtrer. D'où deux colonnes, et pas
une jointure sur la fiche de l'auteur :

> **Un artisan qui déménage ne déplace pas ses anciens chantiers.** La
> publication dit où le travail a été fait, à ce moment-là. Une jointure les
> ferait tous bouger ensemble.

Le champ est maintenant **pré-rempli depuis la fiche** et **ne se vide plus
après une publication** : on publie trois photos du même chantier à la
suite, et un champ qu'on retape est un champ qu'on finit par laisser vide.

#### Le déclencheur est le PLANCHER, pas le mécanisme

`pose_le_lieu_du_post()` fait hériter la publication de la commune déclarée
par son auteur quand l'application n'a pas pu la placer : réseau coupé, BAN
muette, vieille version, insertion depuis l'éditeur SQL. Vérifié sur la
vraie base, les trois cas :

| publication envoyée | résultat |
|---|---|
| sans rien | Aix-en-Provence (13), 43.5297 / 5.4474 — héritées |
| avec ses propres coordonnées | **Lille (59), 50.6292 / 3.0573 — intactes** |
| avec une seule coordonnée | on repart de la fiche |

**Une publicité reste sans lieu, et c'est voulu pour l'instant.**
`is_ad = true` n'a pas d'auteur : il n'y a rien à hériter. Elle sortira d'un
fil filtré par secteur, exactement comme une annonce sans coordonnées sort
de la Place des pros — « pas de coordonnées » veut dire « on ne sait pas
où ». **Le jour où il y aura de vrais annonceurs, ça ne conviendra plus** :
une marque nationale voudra être vue partout, et ce sera une DÉCISION, avec
son lot. Aujourd'hui il y a deux lignes de démonstration et aucun annonceur.

#### Le rattrapage, et pourquoi il n'est pas optionnel

Seize publications sans coordonnées. **Sans rattrapage, poser le filtre
ferait disparaître tout le contenu de la base** — et ça ressemblerait trait
pour trait à un filtre cassé. Appliqué sur la vraie base : **14 publications
sur 16 placées** (les 2 restantes sont les publicités), et `ville` passée de
8 à 14.

#### Un contrôle qui ne vise pas la bonne occurrence

Deux fois dans ce lot, et c'est la même famille que le
`insert into … \);` de la veille :

1. `mode === 'inscription'` apparaît **neuf fois** dans `AuthScreen` ; la
   première est dans `valider()`, loin au-dessus du formulaire. Le contrôle
   cherchait `<ChampVille` dans du code de validation ;
2. `update public.posts p` apparaît **deux fois** dans `schema.sql` — le
   rattrapage des compteurs de commentaires le fait déjà.

Les deux fois, le contrôle a crié au défaut alors que le code était juste.
Dans l'autre sens, cinq fois déjà, il a passé au vert sans rien éprouver.

> **Et un contrôle se vérifie EN CASSANT ce qu'il surveille.** Le premier
> jet disait « le champ ville vient APRÈS la branche réservée aux pros ».
> Éprouvé en remettant le défaut à la main — un `{estPro && …}` posé juste
> après la branche —, **il passait au vert** : le champ était bien après, et
> toujours réservé aux pros. Il regarde désormais ce qu'il y a ENTRE les
> deux.

#### Vérifié, et comment

`schema.sql` rejoué **deux fois** sur un vrai PostgreSQL 16, les onze cas de
`supabase/essais-section-32.sql`, les 32 contrôles,
`npx expo export --platform ios`. Puis sur la VRAIE base : la migration
appliquée par le connecteur, les trois comportements du déclencheur, et une
inscription complète **au navigateur**, avec trois comptes jetables
supprimés dans la même session (0 restant, base revenue à 13 comptes /
7 fiches / 16 publications).

**Ce qui n'a PAS été vérifié** : rien de tout ça sur un vrai iPhone, et le
clavier qui s'ouvre sous le champ ville du formulaire d'inscription — il n'y
a pas de clavier dans ce navigateur. Et **il reste à construire ce à quoi ce
lieu sert** : le filtre lui-même. Une colonne remplie que personne ne lit
est exactement le défaut du 01/10 ; celui-ci ne durera que le temps du lot
suivant.

### La loupe du fil — un filtre DUR, tenu par la base (05/10/2026)

Section 33 de `schema.sql`, `src/components/FeuilleRecherche.js`,
`src/lib/filtre-fil.js`, `npm run verifier-filtre`.

#### Le propriétaire avait raison contre moi

> « Si par contre il met sur son filtre maçon à 20 km, il lui montre sur le
> fil que des posts de maçon à 20 km, mais le filtre doit se régler à la
> main. »

J'avais proposé l'inverse — un fil qui « pencherait » sans rien retirer.
Son objection le dit mieux que moi : **un filtre qui laisse passer autre
chose ne se VÉRIFIE pas.** On pose « maçon », on voit un couvreur, on en
conclut que le réglage ne marche pas, et on ne s'en sert plus. Un réglage
dont personne ne se sert est pire qu'un réglage absent.

Ce qui le rend acceptable n'est pas sa douceur, c'est qu'il **se voit** et
**s'enlève d'un appui** — la règle du 04/10 : « un filtre qu'on ne voit pas
est un filtre qu'on oublie d'enlever ».

> **Le SECTEUR survit à la fermeture, le MÉTIER non.** C'est la réponse
> exacte à sa crainte — « si un jour il a besoin d'un couvreur il faut pas
> qu'il soit bloqué que sur des maçons ». Les deux n'ont pas la même durée
> de vie : le secteur est l'endroit où l'on habite, il ne change pas ; le
> métier est un besoin du moment. À la réouverture, il n'y a plus que le
> secteur.

#### Une loupe, et rien d'autre sur le fil

> « Je ne veux pas des grosses pastilles, je veux que l'écran du fil reste
> simple ; peut-être juste une icône de loupe, et quand on clique on arrive
> sur une fenêtre où on paramètre notre recherche. »

Il a raison, et pas seulement par goût : **le fil est le seul écran d'Opus
où l'on vient pour REGARDER.** La Place des pros et les Demandes portent une
rangée de pastilles parce qu'on y vient pour CHERCHER ; ici, afficher la
question en permanence reviendrait à répondre à une question que personne ne
pose.

Et un seul panneau, pas quatre : là-bas on affine un critère à la fois, ici
on règle « ce que je veux voir » d'un bloc.

#### Le défaut qui était DÉJÀ là : `feedAbonnements` filtrait à l'écran

```js
const feedAbonnements = feedTab === 'abonnements'
  ? visiblePosts.filter((p) => p.type === 'ad' || followingIds.has(p.proId))
  : visiblePosts;
```

Il filtrait **les vingt publications déjà téléchargées**. Avec trois
abonnements et seize publications, personne ne le voit. Avec mille artisans,
les vingt dernières publications de toute la France n'en contiennent
AUCUNE : l'onglet affiche une page vide, et la suivante aussi.

> **Les deux partent ensemble**, sinon on obtient le pire des deux : un
> filtre appliqué dans la base ET un filtre appliqué sur son résultat.
> `fil_filtre()` est la SEULE porte du fil — métier, secteur, note, badge,
> abonnements, vidéos —, et `changerCeQuOnVoit` la seule qui la lui demande.

#### `security invoker`, et ce n'est pas un détail

Une fonction `security definer` rendrait ici les publications des personnes
qu'on a **bloquées** — et personne ne s'en apercevrait, puisqu'elle rendrait
des publications parfaitement normales. Éprouvé (cas 8 de
`essais-section-33.sql`, `set local role` hors d'un bloc `do`) : le client
voit 4 publications, bloque le maçon, en voit **2**, et `p_metier => 'macon'`
lui en rend **0**.

#### Tout filtre retire les PUBLICITÉS, et c'est voulu

Une publicité n'a ni auteur, ni métier, ni lieu, ni badge : elle ne peut
satisfaire aucun critère. Demander « les maçons vérifiés à 20 km » et
recevoir une publicité est exactement ce qui fait perdre confiance dans un
fil. Elle revient dès qu'on enlève le filtre.

**Sauf dans « Abonnements »**, où elle reste : c'est le contrat passé avec
l'annonceur, il ne dépend de personne. La retirer reviendrait à ne la
montrer qu'à ceux qui ne suivent personne.

#### Le piège de la note, mesuré avant de l'écrire

**4 artisans sur 7 n'ont AUCUN avis.** Un filtre « minimum 3/5 » les écarte
tous — donc tous les nouveaux inscrits, pour toujours. On ne peut pas faire
autrement (on ne va pas leur prêter une note), mais **l'écran le DIT** :
« Les artisans qui n'ont encore aucun avis n'apparaîtront pas : sans avis,
il n'y a pas de note — ce n'est pas une mauvaise note. » Même règle que les
« 3 annonces sans lieu précisé ne sont pas affichées ».

#### Une seule échelle de rayons

`RAYONS_KM` passe de `[25, 50, 100, 200]` à **`[10, 20, 50, 100, 200]`**, et
sert à la Place des pros comme au fil. Le propriétaire a demandé « maçon à
20 km » et 25 était le plus petit ; deux listes séparées auraient divergé,
comme les deux listes de formats vidéo du lot 4.

#### Et le calcul vit dans un fichier qui ne charge rien

`src/lib/filtre-fil.js` — sixième application de la leçon de
`cloudinary-adresses.js`. `verifier-filtre` **fait tourner** `correspond()`
sur les mêmes cas que `essais-section-33.sql` : les deux écritures de la
règle (SQL pour la vraie base, JavaScript pour le mode démonstration) sont
éprouvées sur le même jeu. Écrire deux fois la même règle est un risque
assumé et borné — il n'y a pas de base en mode démonstration, et une loupe
qui ne filtrerait rien sans fichier `.env` ne se vérifierait pas ici.

#### Vérifié, et comment

`schema.sql` rejoué **deux fois** sur PostgreSQL 16, les onze cas de
`supabase/essais-section-33.sql`, les 33 contrôles,
`npx expo export --platform ios`. Puis au navigateur, en mode
démonstration :

| | relevé |
|---|---|
| la loupe | **40 × 44**, comme la cloche |
| le fil sans filtre | 3 publications visibles, **aucune ligne de rappel** |
| la feuille | Métier, Où, Note, Vérifiés, « Voir tout le fil », « Tout effacer » |
| les rayons | n'apparaissent qu'une fois un centre choisi |
| note 4/5 | l'avertissement « sans avis » apparaît |
| après « Maçon » + validation | **1 publication**, « Filtre : Maçon. Modifier », **312 × 44** |
| la loupe | orange, avec son point |
| la croix | 3 publications, ligne partie, loupe au repos |

#### Le connecteur est tombé au milieu du lot — et ce qu'on en retient

`fil_filtre()` n'a pas pu être posée sur la vraie base ce soir-là, alors que
l'application l'appelait déjà pour TOUT le fil. Pendant une heure, le dépôt
était dans l'état que ce document redoute depuis les six commits qui
tournaient contre une base ignorant `metiers` : **l'application en avance sur
la base**, et un fil qui ne charge rien.

> **Un lot dont la moitié BASE n'est pas appliquée n'est pas fini**, même
> quand tous les contrôles passent. Ce qui a été fait en attendant, et qui
> est la bonne réaction : écrire la migration dans un fichier à coller dans
> Supabase → SQL Editor, le dire en tête de réponse et dans le message de
> commit, plutôt que de laisser quelqu'un lancer la version et conclure que
> le fil est cassé.
>
> Le fichier a été retiré dès la migration appliquée : un fichier que
> personne n'a plus à ouvrir est le « bouton §18 » sous une autre forme.

#### Appliqué et vérifié sur la VRAIE base

Le connecteur est revenu, la migration est passée. Puis **par le chemin de
l'application** (clé publiable + jeton d'un compte jetable, PostgREST),
c'est-à-dire exactement ce que fait Opus :

| | publications rendues |
|---|---|
| sans filtre | **16** (dont les 2 publicités) |
| `metier = macon` | 7 |
| 20 km autour de Lambesc | 10 |
| **20 km autour de Lille** | **0** — le filtre filtre |
| vérifiés seulement | 3 |
| vidéos | 2 |
| abonnements (compte neuf) | **2** — les deux publicités, et rien d'autre |
| note ≥ 3/5 | 11 |
| `p_limite = 100000` | 16 (plafonné) |

**Et le blocage, qui est la raison d'être du `security invoker` :** le
compte d'essai bloque l'artisan aux 9 publications, par le chemin de
l'application.

| | avant | après |
|---|---|---|
| sans filtre | 16 | **7** |
| `metier = macon` | 7 | **1** |
| 20 km autour de Lambesc | 10 | **1** |

Un filtre ne contourne donc pas le blocage. Compte jetable supprimé dans la
même session : 0 restant, base revenue à 13 comptes / 7 fiches /
16 publications, et le seul blocage encore en base est celui du 29/09, qui
n'est pas le mien.

Un détail au passage, et c'était MA faute : le premier appel a reçu un
**403** en posant le blocage, parce que j'avais omis `bloqueur_id`. La
politique exige `auth.uid() = bloqueur_id`, et `api.bloquer` l'envoie bien.
Un refus de la base n'accuse pas toujours la base.

**Ce qui n'a PAS été vérifié** : rien de tout ça sur un vrai iPhone, et le
défilement de la feuille au doigt.

### « C'est un conseil » — une étiquette, pas un format (05/10/2026)

Section 34 de `schema.sql`, `src/components/ConseilsPro.js`,
`src/lib/formats-publication.js`, `npm run verifier-conseil`.

#### La bonne question n'était pas « comment ajouter les conseils »

Le type `conseil` existait **depuis le premier jour** : dans la contrainte,
dans l'écran de publication, dans « Mes publications ». Relevé sur la vraie
base :

| | |
|---|---|
| photo | 13 |
| montage | 2 |
| avantapres | 1 |
| texte | **0** |
| conseil | **0** |

Zéro, y compris de la part du propriétaire, qui est le seul vrai artisan de
cette base. J'allais livrer un meilleur formulaire d'écriture — c'est-à-dire
une version mieux dessinée d'un bouton que personne ne touche. C'est lui qui
a donné la réponse :

> « Tu penses que les gens qui regardent ne préfèrent pas voir une image ou
> une vidéo avec une voix off qui explique, plutôt que juste du texte
> simple ? Peut-être que la même chose peut être faite avec ce qui existe
> déjà ? »

Il a raison, et ses seize publications le prouvent : **toutes visuelles**.
Choisir « Conseil » obligeait à RENONCER à la photo ou à la vidéo,
c'est-à-dire à renoncer à ce qui fait regarder. Personne ne fait ce marché.

> **L'erreur était dans la colonne `type`** : elle mélangeait le SUPPORT
> (photo, vidéo, montage, avant/après, texte) et l'INTENTION (conseil).
> Le support reste dans `type`, l'intention vit dans `conseil`. On filme
> comme d'habitude, et on coche.

Et « Texte » reste, à sa demande — « on garde le texte sans image ».

#### Une fonction appelée par l'application ne change JAMAIS de signature

C'est le piège de ce lot, éprouvé sur PostgreSQL 16 **avant** d'écrire une
ligne :

```sql
create or replace function f(a int default 1)          -- 1 fonction
create or replace function f(a int default 1, b int)   -- 2 FONCTIONS
select f();   -- ERROR: function f() is not unique
```

Ajouter un paramètre ne REMPLACE pas : ça **surcharge**. L'ancienne reste,
et l'appel sans argument — exactement ce que fait PostgREST — devient
ambigu. Le fil tomberait d'un coup, et **le connecteur Supabase refuse
`drop function`** : on ne pourrait pas réparer depuis une session de
travail.

> Ici ce n'est pas une gêne : `fil_filtre()` rend `setof public.posts`, donc
> la colonne voyage toute seule. **Vérifié** (cas 2 des essais) : la
> fonction n'a pas été touchée et `conseil` arrive quand même. Et
> `nb_fil_filtre = 1` sur le serveur d'essai comme sur la vraie base.

#### LE DÉFAUT QUE SEULE LA PUBLICATION RÉELLE A TROUVÉ

Un conseil au format « Texte » publié sur la VRAIE base s'affichait avec une
**vignette grise et une pastille « agrandir »**, comme s'il portait une
photo. La cause tenait en une ligne d'`OpusApp` :

```js
const couverture = envoyes[0] || POST_GRADIENTS[0];
```

Faute de fichier, un **dégradé de démonstration**. Une publication sans
image en recevait donc une fausse, rangée en base pour toujours, et tout ce
qui lit `media` en concluait « il y a un visuel ».

> **En mode démonstration, le défaut n'existait pas** : les conseils
> d'exemple portent `media: null`, écrit à la main. L'écran était donc juste
> là où je l'avais regardé, et faux là où le propriétaire l'aurait vu. Les
> 34 contrôles passaient, `expo export` passait, le linter se taisait.

Deux corrections, et la seconde répare aussi la ligne déjà écrite :

1. plus de fausse couverture pour un format sans visuel ;
2. **c'est le FORMAT qui décide, pas le contenu de `media`**
   (`porteUnVisuel`, dans `src/lib/formats-publication.js`, qui n'importe
   rien — septième application de la leçon de `cloudinary-adresses.js`). On
   ne peut pas trancher sur « est-ce un vrai fichier » : les publications de
   démonstration portent de vrais dégradés **comme photos**.

Ces deux listes vivaient d'ailleurs dans `src/screens/CreerScreen.js`, et
`OpusApp` devait importer un ÉCRAN pour savoir ce qu'est une photo.

#### Le format « Texte » n'avait jamais été regardé

Puisque personne ne s'en était servi, personne n'avait vu ce qu'il donnait :
`media` vide, donc **un carré de dégradé vide avec la barre d'actions posée
dessus**. Sans visuel, la barre redescend désormais sous le texte, avec un
filet, et **en encre sombre** — elle n'a plus de voile pour la rendre
lisible. Du blanc sur blanc ne lève aucune erreur.

#### Trouvé sur une capture, et pas en relisant

« Voir en plein écran » était à `bottom: 10`, c'est-à-dire **sur la rangée
de la barre d'actions** : le bouton « Contacter », calé à droite, lui
passait dessus et on lisait « Voi… ». Vrai depuis que la barre est passée
SUR la photo, le 02/10. Le libellé plus long d'un conseil l'a rendu évident.
Il est maintenant en haut à droite, en face de l'étiquette « Vidéo ».

#### Le son : un fil muet doit DIRE qu'il y a une voix

Le fil classique est muet, et ça ne se négocie pas — une liste qui parle
toute seule en défilant se coupe au bout de dix secondes. Mais un conseil en
vidéo, **c'est une voix off qui explique**. Sans le dire, on regarde des
lèvres bouger et on passe.

> Un conseil en vidéo affiche donc « **Conseil — touchez pour écouter** », et
> le plein écran (`Visionneuse`, `muet={false}`) est le seul endroit de
> l'application où la voix d'un artisan s'entend.

#### Et quelqu'un LIT ce qu'on écrit

Une case à cocher sans lecteur serait la panne silencieuse favorite de ce
projet. D'où **« Ses conseils »** sur la fiche de l'artisan (et « Mes
conseils » sur la sienne, même composant), entre les réalisations et les
avis.

Ce n'est **pas** la grille du portfolio, et la différence est le tout : une
réalisation se regarde, un conseil **se lit**. Une rangée par conseil, le
texte **entier** — pas de « … lire la suite », un conseil tronqué ne
conseille rien. Une rangée sans visuel ne s'appuie pas : rien à ouvrir en
grand, et une cible qui ne répond pas est pire que pas de cible.

Deux détails à ne pas redécouvrir :

1. **la visionneuse ne reçoit QUE les conseils qui ont un visuel.** Avec la
   liste entière, le premier conseil en texte décale tous les index et on
   ouvre la photo du voisin ;
2. **un conseil publié apparaît TOUT DE SUITE** dans « Mes conseils ».
   `chargerProfilPro()` ne repasse pas — `portfolioCharge` est déjà vrai —,
   il aurait fallu relancer l'application pour voir son propre conseil.

#### Deux défauts de plus, trouvés en passant

- **En mode démonstration, le squelette des réalisations tournait POUR
  TOUJOURS** sur chaque fiche : `chargerProfilPro()` rend `null` (tout est
  en mémoire), donc `portfolioCharge` restait indéfini.
- **`local-prelude.sql` n'était pas rejouable lui-même** : les rôles sont à
  l'échelle de la GRAPPE, donc `create role anon` échoue au second serveur,
  et `ON_ERROR_STOP` arrête tout **avant** le schéma. On croit alors que
  c'est le schéma qui est cassé.

#### Vérifié, et comment

`schema.sql` rejoué **deux fois** sur un PostgreSQL 16 neuf, les huit cas de
`supabase/essais-section-34.sql`, les 34 contrôles, `npx expo export
--platform ios`. Le contrôle a été **éprouvé en cassant ce qu'il
surveille** : quatre défauts remis à la main (la requête de la fiche, la
case restée visible pour le portfolio, le cœur redevenu blanc, la
visionneuse recevant tout), les quatre refusés.

Puis au navigateur, en démonstration **et** sur la VRAIE base, avec deux
comptes professionnels jetables supprimés dans la même session (0 restant,
base revenue à 13 comptes / 7 fiches / 16 publications) :

| | relevé |
|---|---|
| boutons de format | **5** — « Conseil » est parti, « Texte » est resté |
| la case, rangée appuyable | **358 × 87** |
| publication | `POST /rest/v1/posts → 201` |
| en base | `type texte`, `conseil true`, **`media null`** |
| **après rechargement complet** | le bandeau « Conseil de pro » est là |
| la carte sans visuel | 358 × 234, barre sous le texte, encre `rgb(26,27,25)` |
| le conseil vidéo | « Conseil — touchez pour écouter », **sans chevauchement** |
| « Ses conseils » | entre Réalisations et Avis, texte entier |
| un conseil sans image | une ampoule, **pas** une vignette grise |
| « Mes publications » | l'étiquette « Conseil » y est |

**Ce qui n'a PAS été vérifié** : rien de tout ça sur un vrai iPhone. Le son
d'un conseil en vidéo n'a pas pu être entendu — ce navigateur n'a pas les
codecs, aucune vidéo du projet ne s'y lit. Et aucun artisan réel n'a encore
coché cette case : la vraie base compte **0 conseil**.

### Les vues — un signal, et quelqu'un qui le LIT (05/10/2026)

Section 35 de `schema.sql`, `src/lib/vues.js`, `src/lib/compteur-vues.js`,
`npm run verifier-vues`.

#### Ce lot a FAILLI être une faute

L'intention de départ était « enregistrer les signaux maintenant, pour
pouvoir classer le fil plus tard ». C'est mot pour mot le défaut que ce
document traque depuis le 01/10 : **une table qu'on écrit sans jamais la
lire est une panne silencieuse.**

> **Un signal enregistré « pour plus tard » n'a pas de lecteur, donc rien ne
> dit s'il est juste.** Il peut compter double, compter l'auteur lui-même,
> compter quelqu'un qu'on a bloqué : personne ne le saura avant le jour où
> l'on s'en servira — c'est-à-dire trop tard.

D'où la forme retenue : le lecteur existe DÈS AUJOURD'HUI, et c'est
l'artisan. Relevé sur la vraie base avant d'écrire une ligne :

| | |
|---|---|
| publications | 14 |
| j'aime | **5** |
| commentaires | **5** |
| publications enregistrées | **0** |

Un artisan publie et n'apprend RIEN. « 5 j'aime sur 14 publications » ne dit
pas si on l'a regardé ; « 47 vues » le dit. C'est accessoirement la matière
première du classement de demain.

**Et ce lot ne classe rien.** Le fil reste trié par date. Régler un
classement sur quatorze publications, c'est régler une machine sur du vide.

#### L'artisan voit COMBIEN, jamais QUI

« Qui a regardé quoi » est une donnée personnelle, et c'est aussi la chose
qui ferait fuir un particulier : savoir qu'un artisan voit qu'on a regardé
sa fiche trois fois change le comportement de tout le monde.

> La politique de lecture de `post_vues` dit `spectateur_id = auth.uid()`,
> et c'est tout ce qu'elle dit. Il n'existe aucune fonction, aucune vue,
> aucun écran qui rende la liste des spectateurs.

**Vérifié sur la VRAIE base, par le chemin de l'application** : un compte
publie, un autre enregistre une vue, et l'auteur lit `vues_count = 1` et
`[]` sur le détail. Et « ce que j'ai regardé » entre dans l'export RGPD —
c'est une donnée personnelle sur MOI.

#### Le compteur ne fait que MONTER — et ça s'est vu en vrai

`maj_likes_count()` décrémente : on retire son j'aime, le compteur
redescend. Celui-ci ne le fait pas, parce que rien ne retire une vue.

Reste le seul cas où une ligne disparaît : la suppression d'un compte, qui
emporte les lignes de celui qui a regardé.

> **Une vue a EU LIEU.** La ligne est une donnée personnelle, elle part. La
> publication, elle, a bien été vue ce jour-là. Faire redescendre le chiffre
> ferait disparaître des vues sous les yeux de l'artisan, sans qu'aucune
> explication ne soit possible.

Constaté à la fin du lot, après la suppression des comptes jetables :
**0 ligne dans `post_vues`, 6 publications avec un compteur à 1.** Le
rattrapage ne fait donc jamais DESCENDRE un compteur (`greatest`) — ce qui
veut dire aussi qu'il ne peut pas réparer un compteur trop haut. C'est le
prix de l'autre garantie.

#### Une publication traversée en descendant n'est pas une vue

`onViewableItemsChanged` se déclenche plusieurs fois par seconde. Compter à
chaque passage donnerait un chiffre qui ne veut rien dire.

> **Une vue, c'est une seconde D'AFFILÉE.** Ce qui sort de l'écran oublie
> son horloge — sinon trois passages de 400 ms finiraient par en faire une,
> alors que personne n'a rien regardé. Et vingt publications ne font pas
> vingt requêtes : on accumule, et on envoie par paquets.

**Mesuré au navigateur, sur la vraie base** : traverser le fil à 120 ms par
cran → **0 envoi**. S'arrêter 2,5 s par écran → 4 envois, tous en 200.

Trois moments d'envoi, et le troisième est celui qu'on oublie : le paquet
plein, le délai écoulé, et **le départ de l'écran** — sans lui, les
dernières publications regardées avant de changer d'onglet seraient
perdues, et ce sont celles qu'on a regardées le plus longtemps.

Tout le calcul vit dans `src/lib/vues.js`, **qui n'importe rien** — huitième
application de la leçon de `cloudinary-adresses.js`, et elle est
indispensable ici : une règle de TEMPS ne se juge ni à l'œil ni à l'écran.
Le crochet est à part (`compteur-vues.js`) parce qu'il importe React, et
qu'un contrôle qui PLANTE ne vérifie rien.

#### Le piège du lot : un `insert … select` échoue EN ENTIER

Un `insert … select` dont UNE ligne viole la politique échoue entièrement
(42501). Un seul identifiant d'un auteur bloqué ferait donc perdre les
dix-neuf autres, sans que rien ne le dise.

> **On PRÉ-FILTRE au lieu de laisser la politique refuser.** Et comme
> `enregistrer_vues()` est `security invoker`, le `select` sur `posts` est
> déjà filtré par « lecture posts », donc par le blocage : le filtrage est
> gratuit et tenu par la même règle que le reste. La politique reste
> l'autorité — elle garde la porte contre un appel direct —, mais l'usage
> normal ne la heurte jamais.

#### `mes_donnees()` a déménagé, et c'est la même règle qu'hier

L'export RGPD doit connaître TOUTES les tables du projet, donc il ne peut
pas être écrit avant la dernière. Tant qu'il vivait en section 13, chaque
table ajoutée plus bas était un oubli silencieux — et le jour où
`post_vues` est née, la fonction ne pouvait littéralement plus se créer là :
**PostgreSQL contrôle le corps d'une fonction SQL à sa CRÉATION.**

Et son droit est posé AVEC elle : le `foreach` de la section 13.8 avale
`undefined_function`, donc le droit aurait été passé sous silence sur une
base neuve et accordé seulement au second rejouage. **Un export RGPD qui ne
marche qu'une fois sur deux.**

#### Un contrôle qui vise par le RANG vise une place, pas une chose

`verifier-lieu` a refusé ce lot, sur du code parfaitement juste. Il prenait
le **dernier** `update public.posts p` du fichier, en supposant que c'était
le rattrapage du lieu. Ça a tenu exactement un lot : celui des vues en a
ajouté un après.

> **Troisième fois dans ce projet qu'un contrôle perd sa cible.** Le premier
> jet prenait le PREMIER et accusait les compteurs de commentaires ; on est
> passé au DERNIER ; il vise maintenant ce que l'ordre FAIT — il est le seul
> à poser une latitude —, et il refuse d'en trouver deux.

#### Et le contrôle m'a eu, lui aussi

Éprouvé en cassant ce qu'il surveille, comme l'exige ce document : sur
quatre défauts remis à la main, **il en a laissé passer un**. Un `return;`
glissé juste après `clearInterval` rendait `vider()` inatteignable, et le
contrôle cherchait la PRÉSENCE du texte, pas s'il était atteignable.
Corrigé : il regarde désormais ce qu'il y a ENTRE les deux.

#### Vérifié, et comment

`schema.sql` rejoué **deux fois** sur un PostgreSQL 16 neuf, les douze cas
de `supabase/essais-section-35.sql`, les 35 contrôles, `npx expo export
--platform ios`. Migration appliquée sur la vraie base. Puis au navigateur,
sur la VRAIE base, avec deux comptes jetables supprimés dans la même session
(0 restant, base revenue à 13 comptes / 7 fiches / 16 publications) :

| | relevé |
|---|---|
| traversée rapide du fil | **0 envoi** |
| lecture posée, 2,5 s par écran | 4 envois, **200** |
| une vue, deux fois, trois fois | compteur à **1** |
| l'auteur se compte lui-même | **0 inséré** |
| l'auteur lit le détail | **`[]`** |
| après un blocage | les publications de l'auteur bloqué **ne comptent plus** |
| « Mes publications » | ♡ 0 · 💬 0 · **👁 1** |
| export RGPD du spectateur | 1 ligne |
| après suppression des comptes | **0 ligne, 6 compteurs intacts** |

**Ce qui n'a PAS été vérifié** : rien de tout ça sur un vrai iPhone — et en
particulier le `setInterval` de 500 ms quand l'application passe en
arrière-plan, qui ne se comporte pas pareil qu'au navigateur. Et une
publication réelle du propriétaire porte désormais **1 vue** : la mienne, au
moment où le fil s'est affiché pendant l'essai. C'est une vraie vue, et elle
ne peut pas être retirée — c'est exactement la règle ci-dessus.

### Le chantier — coudre les publications ensemble (06/10/2026)

Section 36 de `schema.sql`, `src/screens/ChantierScreen.js`,
`src/components/BandeChantiers.js`, `npm run verifier-chantier`.

Demandé par le propriétaire : « on créé 10 post pour le même chantier par
exemple toiture Charleval, ça créé un dossier visible en appuyant sur la
phrase du post ou visible depuis notre page pro ».

#### Ce qu'une photo de chantier fini ne peut pas faire

Elle se regarde UNE fois. Relevé sur la vraie base avant d'écrire une
ligne : le propriétaire publie surtout le RÉSULTAT — mais pas toujours. Le
21/09, « pose de l'isolation, avant le placo » et « chantier fini » sont
deux étapes du MÊME travail, et rien dans Opus ne le disait.

> **L'habitude n'était pas à créer, elle était à RANGER.**

#### Deux choses s'appellent « chantier », et les confondre serait l'erreur

Le §12 du cahier des charges, c'est le DOSSIER DE GESTION — client, devis,
montant, marge. Celui-ci est l'HISTOIRE d'un chantier dans le fil : un
titre, une commune, des dates, des publications cousues.

> **Celui-ci est le petit, et il est fait pour être ABSORBÉ** le jour où le
> §12 arrive. D'où ce qu'on n'écrit PAS : aucun client, aucun montant.

#### Le nom ne doit pas être celui du client

Le propriétaire proposait « Chantier Martin ». Or ce titre s'affiche
PUBLIQUEMENT sur chaque publication : « Monsieur Martin, à Charleval, a
fait refaire sa toiture. » Ce client n'a jamais accepté ça et n'est même
pas sur Opus. **La base ne peut pas deviner un nom de famille** : c'est
l'écran qui le dit, sous le champ, et qui propose « Toiture Charleval ».

#### `est_mon_entreprise()` naît ici, et c'était attendu

`docs/LECTURE-CAHIER-DES-CHARGES.md` l'exigeait depuis le 04/10 :
l'appartenance passe par une FONCTION, et elle « naîtra avec la première
table de chantier ». Elle rend aujourd'hui exactement `auth.uid() = pro_id`.

> **Ce n'est pas une couche inutile : c'est le seul endroit à changer** le
> jour où un patron voudra donner un accès à ses compagnons. Sans elle, ce
> serait les 56 règles qui disent `auth.uid() = …`.

#### LE DÉFAUT QUE SEULE LA VRAIE BASE A TROUVÉ — un verrou qui se tait

Ranger une publication déjà en ligne dans un chantier répondait **204 et ne
changeait RIEN**. La cause : `tient_le_texte()` (section 20.1), qui remet
TOUTES les colonnes à leur ancienne valeur sauf le texte.

Et l'essai 10 de `essais-section-36.sql` passait **au vert** — il tournait
sans jeton, donc `auth.uid()` vide, donc le verrou ne s'appliquait pas.

> **Un essai sans jeton n'éprouve pas un verrou qui dépend de
> `auth.uid()`.** Sixième fois dans ce projet qu'un contrôle passe au vert
> sans rien prouver. L'essai se fait désormais avec `set local role` et
> `set local request.jwt.claim.sub`, chacun dans son propre ordre — jamais
> dans un bloc `do`.

Le verrou laisse donc passer `chantier_id`, et **rien d'autre** : vérifié
sur la vraie base, `media` et `likes_count` restent intacts pendant que le
texte change. `trg_chantier_du_post` garde déjà la porte avec `OP002`.
C'est aussi ce qui rendra possible le lot « ranger mes anciennes
publications » — les seize déjà en base n'ont aucun chantier, et personne
ne peut deviner lesquelles vont ensemble.

#### `===` entre un nombre et une chaîne : trois fois dans le même lot

`myProId` vient de `Object.keys(pros)[0]`, qui rend **toujours une
chaîne** ; les chantiers de démonstration portent un **nombre**. Un `===`
strict rendait donc une liste vide, et le bloc « Mes chantiers » ne
s'affichait **jamais** sans fichier `.env` — ni la bande, ni la place du
récit, ni le bouton « Terminer ». Trouvé au navigateur, pas en relisant.

`mesPublications` tenait déjà cette garde depuis le lot 4 ; les chantiers
non, à trois endroits. `verifier-chantier` REFAIT le calcul sur les données
de démonstration au lieu de lire le code.

#### Deux ordres pour une seule page

Mesuré au navigateur : la bande arrivait **après** le portfolio chez son
auteur et **avant** sur la fiche publique.

> **L'artisan doit voir sa page comme ses clients la voient** — c'est le
> seul endroit où il peut la vérifier. Même composant, même ORDRE.

#### Une cible de 24 points qui ouvre une page entière

La ligne du chantier sur la carte mesurait **332 × 24**. C'est une cible
qui ouvre une PAGE : la règle du lot 5 vaut pour elle. `minHeight: TOUCHE`,
et **pas** `paddingVertical` — React Native aplatit par précision, la forme
longue l'emporte. Mesurée après : **332 × 44**.

#### Terminer un chantier se DÉFAIT

Le bouton disparaissait une fois le chantier terminé : un appui par erreur,
et plus aucune porte. Un seul bouton, qui bascule « Terminer » / « Rouvrir ».

#### La couverture est le RÉSULTAT, pas le début

Personne n'a envie de commencer par une toiture arrachée. C'est la
publication la plus RÉCENTE qui porte une image. Et le déclencheur
**RECALCULE** au lieu d'incrémenter : une publication peut changer de
chantier, disparaître, ou arriver avec une date antérieure. Vérifié dans
les deux sens — on retire la dernière, la couverture redescend.

#### Ce qui n'a PAS de rattrapage, et c'est voulu

Aucune publication existante n'appartient à un chantier, et **personne ne
peut deviner lesquelles vont ensemble**. Les deux publications du 21/09 à
Lambesc sont probablement le même travail — « probablement » n'est pas une
base pour écrire dans la base de quelqu'un. Même règle que
`completerLieu()`.

#### En démonstration, créer un chantier FAISAIT quelque chose… non

`creerChantier` valait `noop` : on tapait un nom, on validait, la feuille
se refermait et **il ne se passait rien**. L'écran ne mentait pas, il se
taisait — et le mécanisme ne s'essayait nulle part sans fichier `.env`. Il
vit maintenant en mémoire, **et refuse le doublon du même côté qu'en base**
(`lower(btrim(titre))`).

Même famille : en démonstration les étapes sortaient dans l'ordre du
FICHIER — donc la dernière d'abord, puisque le fil range du plus récent au
plus ancien. Elles portent une vraie date (`publieLe`) et se trient comme
la requête.

#### `mes_donnees()` est la DERNIÈRE fonction du fichier, pour de bon

PostgreSQL contrôle le corps d'une fonction SQL à sa CRÉATION : elle ne
peut pas nommer une table née plus bas. **Toute section qui ajoute une
table ajoute sa ligne dans l'export RGPD**, et cet export reste à la fin.

#### Vérifié, et comment

`schema.sql` rejoué **deux fois** sur un PostgreSQL 16 neuf, les douze cas
de `supabase/essais-section-36.sql`, les 36 contrôles, `npx expo export
--platform ios`. Le contrôle a été éprouvé **en cassant ce qu'il
surveille** : sept défauts remis à la main, les sept refusés.

Puis sur la VRAIE base, migration appliquée par le connecteur (aucun ordre
qui commence par `drop` — les politiques sont créées sous condition dans un
bloc `do`), avec deux comptes professionnels jetables supprimés dans la
même session (0 restant, base revenue à 13 comptes / 7 fiches /
16 publications / 0 chantier) :

| | résultat |
|---|---|
| A crée un chantier | 201 |
| le même nom une seconde fois | **23505** |
| B le crée au nom de A | **42501** |
| un titre vide | **23514** |
| trois étapes publiées | compteur **3**, couverture = la plus récente |
| B accroche sa publication au chantier de A | **OP002**, message en français |
| la bande vue par B, puis par un visiteur | 1 chantier, 3 publications |
| après que B a bloqué A | **0 chantier lu** |
| A termine puis rouvre | `termine` → `en_cours` |
| B tente de terminer | **0 ligne modifiée** |
| l'export RGPD de A | son chantier, et lui seul |
| A supprime son chantier | **3 publications restantes, 3 décousues** |
| ranger une publication en ligne | 3 / 3 cousues, compteur à 3 |
| …et `media` / `likes_count` | **intacts** |
| **au navigateur** : la ligne du fil | **332 × 44**, « Voir le chantier Toiture Charleval, 3 publications » |
| ouvrir le chantier | **une seule requête** |
| la page | 3 étapes dans l'ordre, « Bientôt : le récit », bouton « Terminer » |
| ma fiche | « Mes chantiers » avant le portfolio, carte **164 × 164**, pastille « En cours » |
| créer un chantier depuis l'écran Publier | `POST /rest/v1/chantiers → 201`, choisi aussitôt |
| publier dedans | `POST /rest/v1/posts → 201`, compteur à **1** |

**VÉRIFIÉ SUR L'IPHONE le 06/10/2026**, par le propriétaire : « j'ai testé
aussi sur mon iPhone, tout fonctionne ». Il n'y a donc plus rien à reporter
au téléphone sur ce lot, à une exception près : **aucun artisan réel n'a
encore de chantier**, la vraie base en compte **0**. Le jour où il y en aura
vingt, la bande et son défilement horizontal se jugeront à nouveau.

Et le temps réel ne s'intercepte pas depuis ce conteneur
(`ERR_TUNNEL_CONNECTION_FAILED` sur le WebSocket, attendu).

> **Depuis le 08/12/2026 (essai de 2c-3a)** : une connexion
> `GET /realtime/v1/websocket` au statut 101, envoyée par HeadlessChrome à
> 18:22:44 UTC, a atteint la vraie base (relevé dans `edge_logs` par le
> contrôle du journal de l'essai). « Attendu » ne vaut donc plus sans
> réserve ; la cause n'est PAS établie. Voir « Ce que ça ne couvre pas »,
> sous « Essayer l'application sur la VRAIE base, depuis ce conteneur ».

#### Deux remarques de l'iPhone, le lendemain — et un défaut que j'avais CRÉÉ

Le propriétaire, après avoir essayé le lot sur son téléphone : « tout
fonctionne, j'ai deux petites remarques ».

**1. « Le nom du chantier est entouré d'un carré beige, on pourrait
peut-être garder que l'écriture. »** Il a raison, et pas par goût : un bloc
teinté se lit comme une ÉTIQUETTE, donc comme une information posée là. Or
cette ligne est un **chemin** — elle ouvre un dossier. L'icône de calques
dit « il y a une suite », l'encre orange dit « on peut appuyer », et ça
suffit. Mesuré après : fond `rgba(0,0,0,0)`, bordure gauche `0px`, et la
boîte toujours **332 × 44** — ce sont ces 44 points qui portent l'air
autour du texte, d'où plus aucune marge au-dessus.

**2. « Dans le dossier du chantier on voit bien les photos mais on ne peut
pas les faire défiler. »** Là, c'était un vrai défaut, et **deux en un** :

```js
// ChantierScreen
if (!onOuvrir) return contenu;   // ← `onOuvrir` est TOUJOURS une fonction
// OpusApp
onOuvrirPublication={(p) => { if (!FORMATS_VIDEO.has(p.format)) return; … }}
```

Chaque étape était donc enveloppée dans un `Pressable`, et :

- **il avalait le geste du carrousel.** Une zone appuyable posée AU-DESSUS
  d'un défilement horizontal gagne toujours : le doigt part de côté, le
  parent croit à un appui. C'est la famille du `PanResponder` au-dessus
  d'une vue native ;
- **et sur une photo il ne faisait RIEN.** Mon propre commentaire, deux
  lignes plus haut dans `OpusApp`, disait « un appui qui ne fait rien serait
  pire que pas d'appui du tout ». Je l'ai écrit et violé dans le même lot.

> **C'est l'ÉCRAN qui décide s'il y a une cible, jamais le parent qui passe
> une fonction se contentant de `return`.** Une fonction existe toujours ;
> ce qu'elle FAIT, le composant ne peut pas le savoir. Une vidéo, elle, est
> seule dans son étape — aucun carrousel à avaler, et l'appui ouvre le fil
> vidéo.

Et sa question — « on les fait défiler, ou on les délie et on les affiche
une par une ? » — se tranche ainsi : **on les fait défiler.** Les délier
ferait quatre étapes là où il y en a une. Une publication EST une étape ;
ses quatre photos sont quatre angles du même moment, et le carrousel du
lot 0 sait déjà les montrer.

**Vérifié au navigateur, avec de VRAIS événements tactiles** (`Input.dispatchTouchEvent`) :
plus aucun bouton au-dessus de l'étape photo, l'indicateur affiche **1/2**,
et un doigt vers la gauche le fait passer à **2/2**. Une étape de
démonstration porte désormais deux photos — sans elle, ce carrousel ne se
vérifiait nulle part.

**Puis sur l'IPHONE, par le propriétaire** : « j'ai testé et ça fonctionne
parfaitement ». Les deux corrections tiennent donc au doigt, et pas
seulement sous un événement tactile fabriqué — c'est la première fois dans
ce projet qu'un geste est éprouvé **des deux côtés** avant d'être déclaré
bon.

#### Ce qui vient ensuite, et qui est le but

**Le récit écrit par l'IA.** La place est là, vide, et elle ne s'affiche
qu'à l'artisan — personne d'autre n'a besoin de savoir qu'une
fonctionnalité manque. Elle se construira avec le journal d'audit et les
permissions du §21, comme l'exige ce document : « ne plus ajouter d'action
IA à la main dans la fonction Edge `ai` ».

### La cloche — une notification est une ADRESSE (06/10/2026)

Section 37 de `schema.sql`, `src/lib/notifications.js`,
`npm run verifier-notifications`. Trois défauts relevés par le propriétaire
sur son iPhone, et sa demande, qui est la bonne :

> « Si je reçois une notification "Melina Meinhard a commenté votre
> publication", je voudrais que si on clique dessus ça nous redirige sur le
> post en question et que ça ouvre le commentaire en question. Et pareil
> pour toutes les autres notifications. »

Relevé sur la vraie base AVANT d'écrire une ligne :

| | |
|---|---|
| notifications | 15 |
| dont l'acteur a un **nom** | **13 sur 13** |
| dont l'acteur a une **photo** | **1 sur 13** |
| qui ne menaient nulle part (`post_id is null`) | **11 sur 15** |
| portant un `comment_id` que personne ne lisait | 4 sur 4 |

#### Le rond beige n'était pas un manque de photo

C'est une ligne manquante dans un mappage. `api.js` demandait
`acteur:acteur_id(nom, avatar_url)` depuis le début et ne reportait que
l'adresse de la photo. Or `Avatar` affiche les **initiales** quand il n'a
pas d'image.

> **Douze ronds vides sur treize, pour un `acteurNom` oublié.** Et rien ne
> le signalait : un rond beige ressemble à un compte sans photo.

#### Et `comment_id` était rempli depuis le premier jour, lu par personne

`notifie_commentaire()` l'écrit depuis toujours. C'est le défaut du 01/10 —
une colonne qu'on écrit sans jamais la relire — dans sa forme la plus pure,
puisque l'écran en avait précisément besoin.

#### Une colonne par cible, et pas une paire générique

Manquaient l'annonce et les trois sortes de demande. On aurait pu poser
`(cible_type, cible_id)`. Écarté :

> **Une colonne générique ne peut pas porter de clé étrangère.** La base ne
> garantirait plus que la cible existe, et ne nettoierait plus derrière :
> une demande supprimée laisserait une notification qui pointe dans le
> vide, et l'écran dirait « introuvable » à quelqu'un qui n'a rien fait de
> mal. Quatre colonnes nommées coûtent quatre lignes ; l'intégrité, elle,
> ne se rattrape pas.

`on delete cascade` et pas `set null`, comme `post_id` : une notification
qui a perdu sa cible n'a plus rien à dire.

Et les trois demandes vivent dans trois tables, donc trois colonnes — ce
qui dit aussi à l'écran QUELLE pastille de « Pour moi » ouvrir, sans qu'il
ait à interpréter le `type`.

#### Le rattrapage n'était pas optionnel

Sans lui, le lot ne corrigeait que les notifications à VENIR : les sept que
le propriétaire a touchées seraient restées muettes pendant que les
37 contrôles passaient au vert.

Ce qui rend le lien SÛR, et ce n'est pas une approximation : la
notification est écrite PAR le déclencheur, dans la MÊME transaction que la
ligne qui la provoque. Les deux `created_at` valent donc le même `now()`.
Mesuré sur les deux notifications d'annonce : écart **0,000000 s**, et le
titre de l'annonce est dans le texte — deux critères indépendants qui
concordent.

> **On ne remplit que quand il n'y a qu'UN SEUL candidat.** C'est la règle
> de `completerLieu()` : une notification qui ouvre LA MAUVAISE demande
> montrerait à quelqu'un le dossier d'un autre.

Appliqué : **les 15 notifications mènent quelque part**, et un contrôle
croisé indépendant le confirme — un « ne peut pas donner suite » pointe
bien une demande au statut `refuse`.

#### `min(uuid)` n'existe pas, et `schema.sql` passait quand même

Le rattrapage est un bloc `do`. **Un bloc `do` n'est analysé qu'à
l'EXÉCUTION** : avec `min(a.id)` il se crée sans un mot, et comme il ne
boucle sur rien sur une base neuve, le schéma rejoué deux fois ne disait
rien du tout.

> **L'erreur vivait dans un chemin que rien n'empruntait.** Seul un jeu
> d'essai avec de VRAIES lignes l'a sortie. C'est `(array_agg(x))[1]` qu'il
> faut — et `combien = 1` qui rend la valeur sûre, pas l'agrégat.

#### LE DÉFAUT QUE SEUL LE NAVIGATEUR A TROUVÉ — une clé d'onglet inventée

Le plus coûteux du lot, et il n'a rien levé. La cloche appelait
`changerOngletDecouvrir('pros')` ; la clé de la Place des pros est
**`'artisans'`**.

```js
const indexDecouvrir = Math.max(0, ongletsDecouvrir.findIndex(...));  // -1 -> 0
```

On atterrissait donc sur « Pour moi », **aucune pastille n'était active**
— l'onglet demandé ne correspondait à rien —, et la feuille de l'annonce
s'ouvrait quand même par-dessus, parce que c'est une `Modal` et que la page
voisine est montée au repos. Donc : le bon contenu, la mauvaise page. En
fermant la feuille, on était perdu.

> **Et la destination « demande » marchait, par pur HASARD** : « Pour moi »
> est justement la page de repli. Un contrôle vert pour la mauvaise raison,
> une fois de plus.

Deux corrections, et la seconde est la vraie :

1. la bonne clé ;
2. **`changerOngletDecouvrir` REFUSE une clé inconnue** et rend `false`, au
   lieu de retomber sur la première page en silence. `verifier-notifications`
   compare désormais les clés demandées à celles qui existent.

Et le cas qui reste, qui n'est pas une faute de frappe : **un particulier
n'a pas d'onglet « Pour moi »**, et il reçoit pourtant « a accepté votre
demande ». Il n'existe aujourd'hui aucun écran « mes demandes envoyées ».
On le DIT, au lieu de le poser sur une page au hasard.

#### Le panneau s'ouvrait VIDE

`ouvrirNotification` posait `setOpenCommentsId(...)` à la main. Mais depuis
que le fil se charge par pages (lot 4), `post.comments` n'existe pas tant
que personne ne l'a demandé — et c'était `toggleComments`, et lui seul, qui
allait le chercher.

> **Deux façons d'arriver au même écran doivent faire exactement le même
> travail.** C'est la règle écrite le 04/10 pour `changerOngletDecouvrir`,
> et je venais de la violer dans l'autre sens : là, un état changeait sans
> le travail qui va avec ; ici, un panneau s'ouvrait sans son contenu.

`ouvrirCommentaires(id)` est la porte unique. `toggleComments` BASCULE : la
cloche ne peut pas l'appeler, elle refermerait le panneau déjà ouvert sur
ce post.

#### Arriver au bon endroit ne suffit pas : il faut le VOIR

Mesuré au navigateur, fenêtre de 844 : le commentaire visé tombait à
**y = 816**. Techniquement visible ; en pratique **sous la barre d'onglets**,
qui fait 69 px. Du point de vue du propriétaire, c'est encore « ça me ramène
sur le fil ».

Le fil défile donc jusqu'à la PUBLICATION — pas jusqu'au commentaire, qui
n'a ni index ni hauteur connue dans cette liste, alors que le post en a un.
Mesuré après : **y = 666**, au-dessus de la barre. Et
`onScrollToIndexFailed` est obligatoire : les cartes n'ont pas toutes la
même hauteur depuis le 02/10 (le cadre suit la photo), donc
`scrollToIndex` peut tomber sur un élément pas encore mesuré.

#### Le chevron mentait, et la voix avec lui

Trouvé **sur une capture**, pas en relisant. `menuQuelquePart = !!n.postId` :
sur les trois lignes de l'essai, UNE SEULE portait le chevron. Les deux
autres avaient l'air d'être de simples informations — et on n'appuie pas
sur ce qui a l'air de ne rien faire.

> **C'était un TROISIÈME endroit qui réinventait la même vérité**, après la
> barre du bas et le routage — exactement le défaut des voyants du 04/10.
> `destinationNotif` est la seule qui sait où mène une notification.

Et VoiceOver annonçait « Ouvrir la publication » pour toutes : on
s'attendait à une publication et on tombait sur la Place des pros.

#### Le calcul vit dans un fichier qui n'importe rien

`src/lib/notifications.js` — neuvième application de la leçon de
`cloudinary-adresses.js`. Le contrôle **fait tourner** `destinationNotif`
sur chacun des quinze types avec la cible que la base y met, et refuse
celui qui ne mène nulle part. Un type ajouté demain sans destination sera
refusé.

Et deux listes pour une seule vérité ne peuvent pas se contredire :
`NOTIFS_PROFIL` (« ce type n'a pas de cible ») et `CIBLE_ATTENDUE` (« ce
type porte telle colonne ») sont comparées à chaque passage.

#### Un contrôle qui compte les gardes ne garde rien

Éprouvé en cassant ce qu'il surveille, comme toujours. Sur six défauts
remis à la main, **il en a laissé passer un** : il comptait les
`if combien = 1 then` et exigeait au moins deux ; il y en a trois (les deux
branches, plus le décompte final), donc en retirer une passait. Il regarde
maintenant les DEUX CHEMINS D'ÉCRITURE, chacun entre le début de sa branche
et son premier `update`. Éprouvé branche par branche : les deux refusés.

#### Vérifié, et comment

`schema.sql` rejoué **deux fois** sur un PostgreSQL 16 neuf, les neuf cas de
`supabase/essais-section-37.sql`, le rattrapage éprouvé sur un jeu
contenant à la fois le cas unique et le cas AMBIGU (3 remplies, 2 laissées,
puis 0 et 2 au second passage — donc rejouable), les 37 contrôles,
`npx expo export --platform ios`. Migration appliquée sur la vraie base.

Puis au navigateur, sur la VRAIE base, avec deux comptes professionnels
jetables supprimés dans la même session (0 restant, base revenue à
13 comptes / 7 fiches / 17 publications / 1 chantier / 15 notifications) :

| | relevé |
|---|---|
| la cloche | **40 × 44** |
| les trois avatars | **initiales**, plus un rond vide |
| le nom de l'acteur | écrit à l'écran |
| **un acteur AVEC photo** | **sa photo**, 0 initiale, `alt="Photo de Melina Meinhard"` |
| « a commenté » | **le bon post**, panneau ouvert, **le commentaire visé** |
| son repère | `3px rgb(232,92,31)`, fond **transparent** |
| sa position | **y = 666** sur 844 — au-dessus de la barre |
| « a répondu à … » | **Place des pros**, l'annonce, la réponse lisible |
| la pastille | « Place des pros », encre blanche, cadre à **390** |
| « vous demande un devis » | **« Pour moi »**, sur cette demande-là |

##### Les initiales sont le REPLI, pas le comportement voulu

Question du propriétaire en lisant le compte rendu : « si la personne qui
envoie une notification a une photo de profil, il faut sa photo à la place
des initiales ? » Oui — et je ne l'avais **pas vérifié** : mes deux comptes
d'essai n'avaient pas de photo, donc je n'avais mesuré que le repli.

Éprouvé le jour même sur la vraie base, avec un compte portant une VRAIE
photo envoyée dans l'espace `avatars` : **1 `<img>` rendue**, **0 initiale**,
et `alt="Photo de Melina Meinhard"` pour VoiceOver. `Avatar` affiche l'image
dès que `uri` est fourni ; les initiales n'arrivent qu'à défaut.

> **Et c'est devenu un contrôle**, parce que c'est précisément le genre de
> ligne qu'on retire un jour en croyant bien faire : sans `uri`, tout le
> monde redeviendrait un rond à initiales, et ça ressemblerait trait pour
> trait au défaut qu'on vient de corriger.

Au passage, le ménage de compte a bien emporté les **2 fichiers** d'avatar
du compte jetable (`{"espace":"avatars","retires":2}`).

**VÉRIFIÉ SUR L'IPHONE le 07/10/2026**, par le propriétaire : « j'ai testé
et ça fonctionne parfaitement ». Les photos de profil sont toutes là, et
toucher une notification ouvre bien la publication, directement.

**Ce qui n'a PAS été vérifié** : les notifications de **partenariat** et de
**vérification** mènent à la fiche — c'est écrit et contrôlé, mais la vraie
base n'en contient aucune adressée à un compte que je puisse ouvrir.

#### DEUX DÉFAUTS SIGNALÉS LE LENDEMAIN — et mon essai les avait MASQUÉS

Le propriétaire, le 07/10 : « les images de profil ne s'affichent toujours
pas sur les personnes qui font des notifications, et quand on clique sur
les notifications de commentaire ça ouvre bien l'emplacement mais ça ne
m'emmène pas directement sur le post en question ».

Les deux étaient justes. Et les deux avaient été « vérifiés » la veille.

##### 1. La photo d'un ARTISAN vit sur sa FICHE, pas sur son compte

Relevé sur la vraie base avant de toucher à quoi que ce soit :

| | |
|---|---|
| photo sur `professional_profiles` | **2 artisans sur 7** |
| photo sur `users` — ce que lisait la cloche | **0 sur 7** |

`updateProfile` écrit dans l'une **ou** dans l'autre selon le type de
compte, jamais dans les deux. Ce n'est pas un oubli : dupliquer la même
donnée dans deux tables est exactement le défaut du 05/10 — « deux moitiés
créées par deux mécanismes différents finiront par se désaligner ».

> **C'est donc la LECTURE qui doit regarder aux deux endroits, pas
> l'écriture qui doit recopier.** Et la base le faisait DÉJÀ :
> `notifie_commentaire()` compose le nom de l'acteur avec
> `coalesce(pp.entreprise, u.nom, …)` et un `left join
> professional_profiles`. L'application lisait la moitié de ce que le SQL
> savait depuis le premier jour.

**Et pourquoi mon essai ne l'a pas vu** : j'avais posé la photo du compte
jetable dans les DEUX tables à la main, ce que l'application ne fait
jamais. Un jeu d'essai plus généreux que la réalité ne prouve rien — même
famille que « mesurer avec sept éléments » du lot 4.

`photoActeur()` vit dans `src/lib/notifications.js`, qui n'importe rien, et
le contrôle la FAIT TOURNER sur sept cas. **Les commentaires avaient le
même défaut**, pour la même raison : corrigés en même temps, sinon le
rond vide restait visible juste à côté.

Mesuré au navigateur, sur la vraie base, avec un compte dont la photo
n'est QUE sur la fiche :

| | sans la jointure | avec |
|---|---|---|
| photos affichées | **0** | **1** |
| ronds à initiales | 1 | **0** |

##### 2. `scrollToIndex` ne saute pas à ce qui n'est pas monté — ET LA CORRECTION A ÉCHOUÉ AUSSI

**Deux tentatives de défilement, deux échecs sur l'iPhone.** Le propriétaire,
la troisième fois : « ça ouvre bien le post mais ça ne me dirige pas dessus,
je suis obligé de le chercher à la main en descendant le fil ».

La cause est réelle et mesurée — les commentaires visent des publications
aux **rangs 3 à 6**, et le fil n'en monte que **deux** au départ (lot 4, et
ce réglage est celui qui a débloqué l'iPhone au démarrage : il ne bouge
pas). On peut rattraper le coup en sautant à une position approchée puis en
recalant. Mais c'est une course contre la virtualisation, et surtout :

> **Ça ne se vérifie PAS au navigateur.** Mesuré : **4 cartes sur 4 montées**
> alors que `initialNumToRender={2}`. `react-native-web` ne virtualise pas
> comme iOS, donc `scrollToIndex` n'y échoue jamais, et la correction donne
> **exactement les mêmes nombres avec et sans** — vérifié en remettant
> l'ancien code.

**Livrer une troisième correction invérifiable aurait été recommencer la
même faute.** D'où `src/screens/PublicationScreen.js` :

> **ON SUPPRIME LE PROBLÈME AU LIEU DE LE CONTRÔLER.** Une notification
> ouvre la publication **seule sur sa page**. Plus de fil à parcourir, plus
> de rang, plus de virtualisation, plus rien à faire défiler. C'est la règle
> du calendrier du 04/10 : « le meilleur message d'erreur est celui qu'on ne
> peut plus déclencher ».

Et c'est ce que font les applications qu'il connaît : toucher une
notification n'y ramène jamais dans le fil.

Mesuré au navigateur, sur la VRAIE base, avec une publication au rang 3 :

| | relevé |
|---|---|
| la publication visée | **y = 142**, en haut |
| le commentaire visé | **y = 560**, trait orange |
| une autre publication sur la page | **aucune** |
| hauteur de la page | **844 px** pour une fenêtre de 844 — rien à défiler |
| le retour | ramène à la **cloche**, d'où l'on vient |

Trois choses à ne pas redécouvrir :

1. **la page cherche dans `posts`, jamais dans le fil FILTRÉ.** La loupe ne
   doit pas pouvoir cacher la publication qu'une notification désigne : on
   vient la lire, pas la filtrer ;
2. **le panneau des commentaires est ouvert d'office**, et `onToggleComments`
   n'est pas transmis — il n'y a rien à replier sur une page qui ne contient
   que ça ;
3. **le code de défilement a été RETIRÉ du fil**, pas gardé « au cas où » :
   une fonction que personne n'appelle est le « bouton §18 ».

###### Et le contrôle a planté sans écrire un seul « ✘ »

En retirant les contrôles devenus périmés, j'ai laissé `fil` utilisé mais
plus déclaré. `verifier-notifications` **plantait** — donc ne vérifiait
plus rien — et sa sortie ne contenait aucun « ✘ ». C'est `npm run verifier`,
qui lit le CODE DE SORTIE et distingue un contrôle qui échoue d'un contrôle
qui n'a pas pu se lancer, qui l'a attrapé. C'est exactement ce pour quoi il
a été écrit au lot 8.

Et deux fois dans le même lot, j'ai refait des fautes que ce document
documente déjà : une `const` lue avant sa déclaration (`routage`), et un
contrôle qui vise une PLACE — « tout ce qui suit la fonction » — au lieu de
viser la BRANCHE concernée, donc qui attrapait deux `setScreen('home')`
parfaitement légitimes.

##### Ce qui avait été tenté avant, et pourquoi c'était insuffisant

Relevé sur la vraie base : les cinq commentaires existants visent des
publications aux rangs **3, 3, 3, 6 et 6**. Or la liste n'en monte que
**deux** au départ — le réglage du lot 4, qui ne bouge pas, c'est lui qui a
débloqué l'iPhone au démarrage.

`scrollToIndex` échouait donc, `onScrollToIndexFailed` reprenait la main…
et **refaisait exactement l'appel qui venait d'échouer**. Il échouait
pareil.

> **Le motif qui marche se fait en DEUX temps** : on saute d'abord à une
> position APPROCHÉE (`scrollToOffset`), ce qui oblige la liste à monter
> les cartes du voisinage, puis on recale au pixel.

Mon essai de la veille portait sur une publication créée à l'instant, donc
en TÊTE du fil — **le seul rang qui ne pouvait pas échouer**.

Et le défilement ne dépend plus de `commentaireCible` mais d'un `postCible`
explicite, posé par la cloche seule : `openCommentsId` se pose aussi quand
on touche le bouton « commentaires » d'une carte, et faire sauter le fil
sous le doigt de quelqu'un déjà devant la bonne publication serait
désagréable.

##### Et CE DÉFAUT-LÀ NE SE VÉRIFIE PAS AU NAVIGATEUR

Mesuré, plutôt que supposé : **4 cartes sur 4 sont montées au premier
affichage** alors que `initialNumToRender={2}`.

> **`react-native-web` ne virtualise pas comme iOS.** `scrollToIndex` ne
> peut donc jamais y échouer, `onScrollToIndexFailed` n'y est jamais
> appelé, et la correction donne **exactement les mêmes nombres avec et
> sans** — vérifié en remettant l'ancien code.

C'est la même famille que « `pagingEnabled` n'est pas la même chose des
deux côtés » du 04/10 : un défaut réel sur le téléphone, invisible ici par
construction. La photo, elle, se mesure ; le défilement se juge sur
l'iPhone, et nulle part ailleurs.

#### Et un point laissé ouvert, exprès

`PagesGlissantes` porte `const place = useRef(false)` **écrit et lu nulle
part** : un garde-fou qui ne garde rien. Je l'ai branché en croyant tenir la
cause du mauvais onglet, puis mesuré qu'il n'y changeait rien — la cause
était la clé inventée. Je l'ai donc **retiré** : livrer un garde qu'on ne
peut pas éprouver est exactement ce que ce document refuse. Reste à trancher
s'il protégeait un cas iOS que le navigateur ne montre pas.

### Le socle de l'agent — qui appelle l'IA, et on le note (07/10/2026)

Section 38 de `schema.sql`, `src/lib/journal-ia.js`, `npm run verifier-agent`.
Premier lot de l'agent Opus (§3, §21, §23 du cahier des charges), et il
commence par une porte qui était grande ouverte.

#### N'IMPORTE QUI pouvait faire payer des appels Anthropic

La fonction Edge `ai` n'a jamais regardé QUI l'appelait. Elle acceptait la
**clé publiable**, qui est dans le paquet de l'application, donc lisible sur
n'importe quel téléphone.

> **Une clé publiable EST un jeton valide, mais elle ne désigne personne.**
> `supabase.auth.getUser(jeton)` ne rend alors aucun utilisateur — et c'est
> exactement ce test qui ferme la porte. Sans lui, un script pouvait appeler
> Claude en boucle sur la facture du propriétaire.

Et identifier ne suffit pas : **un seul compte d'essai suffirait à vider le
budget** en lançant mille fois la même demande. D'où la limite, et elle est
tenue par la BASE.

#### Le comptage et l'écriture sont le MÊME ordre

C'est tout l'intérêt de `enregistrer_appel_ia()` : compter d'un côté puis
écrire de l'autre laisse un intervalle où deux appels simultanés passent
tous les deux. Ici la ligne du journal n'existe que si la limite le permet,
et dans la même transaction.

> **Et elle part AVANT Anthropic.** Refuser après avoir payé l'appel ne
> protège rien. Le coût réel, lui, ne se connaît qu'après : la ligne est
> complétée dans un second temps. Sans ce second temps, `jetons_entree` et
> `jetons_sortie` resteraient à zéro pour toujours — deux colonnes écrites
> et jamais remplies.

#### `raise exception` ANNULE la transaction — l'essai l'a démoli en une ligne

Le premier jet levait une exception quand la limite mordait. Donc :
l'insertion du refus qu'on venait d'écrire **partait avec la transaction**,
et le journal n'aurait gardé aucune trace des limites atteintes. L'inverse
exact de ce qu'on voulait, et invisible sans l'exécuter.

> **Un refus n'est pas une panne : la fonction REND toujours une ligne**, et
> c'est son `resultat` qui dit ce qui s'est passé. L'exception ne reste que
> pour `p_user is null`, qui n'est pas un cas métier mais une faute de
> programmation — là, il FAUT que ça casse.

Même raison du côté du comptage : **on ne compte que les appels qui ont
abouti**. Compter les refus ferait qu'un compte bloqué le reste la journée
entière à cause de ses propres tentatives.

#### `revoke` : il faut révoquer TROIS choses, et la base d'essai mentait

Le défaut le plus instructif du lot, et il n'a été trouvé que **sur la vraie
base**, juste après avoir appliqué la migration : un appel anonyme a répondu
`409` — donc la fonction s'était **exécutée**.

| ce qui est écrit | ce que ça retire |
|---|---|
| `revoke … from anon, authenticated` | **rien** — PostgreSQL accorde `execute` à **PUBLIC** sur toute fonction neuve |
| `revoke … from public` | le droit de PUBLIC, **mais pas** le grant direct que Supabase pose par `alter default privileges` |
| `revoke … from public, anon, authenticated` | **tout** |

C'est le piège du 29/09 sur les colonnes — « `revoke select (colonne)` ne
retire rien tant que le rôle possède le droit de lire la table entière » —,
même forme, autre objet.

> **Et la base d'essai passait au vert pendant que la porte était ouverte en
> production.** `local-prelude.sql` n'accordait les droits par défaut que
> sur les TABLES, pas sur les FONCTIONS : l'essai 9 ne pouvait donc pas
> reproduire le défaut. Il le fait maintenant.

#### Le journal ne contient NI la question NI la réponse

Il note QUE l'IA a été appelée, par QUI, pour QUOI et à quel COÛT.

> **Ce qu'on n'écrit pas ne peut pas fuir.** Le texte d'une demande à l'IA
> contient le nom d'un client, un prix, parfois une adresse — des données de
> TIERS que l'artisan n'a pas à voir conservées, et que le RGPD obligerait à
> purger. Le journal répond aux questions qu'on se pose vraiment sans rien
> de tout cela.

Même esprit que `journal_admin` (section 25) : **aucune politique
d'écriture**, pas même pour soi. Seule la fonction Edge, qui détient la clé
de service, peut y ajouter une ligne. Un journal qu'on peut récrire ne
prouve rien. Vérifié sur la vraie base : un `insert` direct répond **403**,
et l'appel direct à la fonction d'écriture **403** aussi.

#### Et QUELQU'UN LE LIT — sinon tout ce qui précède est du décor

C'est le point qui a failli manquer. L'intention de départ était « poser le
journal maintenant, on le regardera plus tard » : c'est mot pour mot le
défaut du 01/10, et ce serait un comble pour un journal d'audit.

> **« Confidentialité et sécurité → Mon agent »** montre ce que l'agent a
> fait, quand, et si ça a abouti. C'est aussi ce que le §23 demande en
> propres termes : « possibilité de consulter l'historique ».

Quatre décisions à ne pas redécouvrir :

1. **On n'affiche PAS le nombre d'appels restants.** C'est tentant et c'est
   un piège : ce serait une SECONDE écriture de la règle tenue par
   `enregistrer_appel_ia()` — qui compte les lignes `ok` des 24 dernières
   heures **sur l'horloge du serveur** —, et elle se tromperait deux fois :
   sur une page de résultats qui peut être pleine de refus, et sur l'horloge
   du téléphone. La base le dit déjà au bon moment, en français.
   *(Cette phrase disait « en 429 et en français » : le 429 n'arrivait
   jamais à l'écran autrement qu'en anglais. Corrigé le 18/10, voir « Les
   erreurs de l'assistant arrivaient en anglais ».)* L'écran annonce la limite en toutes lettres, et **le contrôle compare le
   nombre des deux côtés**.
2. **On n'affiche PAS les jetons.** « 12 483 jetons » ne veut rien dire pour
   un maçon. Ils sont dans l'export de ses données, là où ils répondent à la
   seule question qu'ils savent traiter : « pourquoi cette facture
   monte-t-elle ? »
3. **On nomme le TYPE de la cible, jamais la chose.** « sur la fiche d'un
   artisan », pas « sur la fiche de Dupont Maçonnerie » : un journal n'a pas
   à conserver le nom d'un tiers, et il sert à rendre compte, pas à naviguer.
4. **Une action INCONNUE s'affiche quand même.** L'agent gagnera des actions
   (devis, facture, planning) ; une application pas encore mise à jour doit
   rendre compte de ce qui s'est passé, pas afficher une ligne vide. Un
   journal d'audit troué par une version en retard ne prouve plus rien.
   `libelleAction('recit_chantier')` rend « Action « recit_chantier » », et
   le contrôle le FAIT TOURNER — dixième application de la leçon de
   `cloudinary-adresses.js`.

Et dans l'autre sens, `cible_type` serait **une colonne lue que personne
n'écrit** — le défaut des photos d'annonce du 04/10 — si `ai.js` ne la
remplissait pas. Deux des quatre actions visent quelque chose de nommable,
les deux autres n'envoient rien : inventer une cible serait pire que se
taire. Le contrôle compare les deux listes dans les deux sens.

#### Un journal d'audit ne doit pas pouvoir fermer la porte de sortie

Cet écran porte aussi l'export RGPD et la suppression de compte. Ranger la
lecture du journal avec les deux autres chargements l'aurait rendue
solidaire : une table absente, un droit manquant, et c'est **tout** cet
écran qui tombe.

> **Le journal a donc son propre effet, son propre état, et son propre
> échec** — affiché dans sa section, pas en bandeau rouge sur toute la page.

#### Ce qui NE reste pas dans le dépôt

Les deux fichiers `migration-section-38*.sql`, écrits pour être collés dans
Supabase → SQL Editor pendant que le connecteur était tombé, ont été retirés
dès la migration appliquée. **Un fichier que personne n'a plus à ouvrir est
le « bouton §18 » sous une autre forme** — c'est la règle déjà posée au
lot B.

#### Vérifié, et comment

Les **douze** cas de `supabase/essais-section-38.sql` sur un PostgreSQL 16
neuf, `schema.sql` rejoué **deux fois**, les 38 contrôles, `npx expo export
--platform ios`. Deux de ces cas attendent un REFUS, et il faut le lire :
l'`insert` direct répond « new row violates row-level security policy », et
l'appel à la fonction d'écriture « permission denied for function ». Un
`grep` ancré sur `^ERROR` ne les voit pas — psql préfixe chaque ligne par le
nom du fichier. Le contrôle a été éprouvé **en cassant ce qu'il
surveille** : **quatorze défauts remis à la main, les quatorze refusés** —
dont « on retire le lecteur », « le revoke ne vise plus PUBLIC », « le refus
lève une exception » et « une action inconnue n'affiche plus rien ».

Puis au navigateur en démonstration, et surtout **sur la VRAIE base**, avec
deux comptes jetables supprimés dans la même session (0 restant, base revenue
à 13 comptes / 7 fiches / 17 publications / 15 notifications / 1 chantier) :

| | résultat |
|---|---|
| appel avec la clé publiable SEULE | **401**, « L'assistant n'est accessible qu'une fois connecté » |
| appel avec le jeton du compte | **200**, un vrai résumé d'avis |
| la ligne au journal | `summary` · `pro` · **191 / 152 jetons** · `ok` |
| le compte lit SON journal | 1 ligne |
| **un autre compte** | **`[]`** |
| `insert` direct dans `journal_ia` | **403** |
| `rpc/enregistrer_appel_ia` par un connecté | **403** |
| l'écran, sur la vraie base | « Résumé des avis sur la fiche d'un artisan · Il y a 4 min », **1 seul `GET`** |
| après suppression des comptes | **0 ligne** — le journal part avec son compte |

En démonstration, les quatre cas se voient d'un coup : une action courante,
un refus, une erreur, et l'action inconnue. Sans ce jeu, la règle la plus
importante du lot ne se vérifierait nulle part à l'écran.

**Ce qui n'a PAS été vérifié** : rien de tout ça sur un vrai iPhone. Et
**la limite de 60 par jour n'a pas été atteinte pour de vrai** — il faudrait
soixante appels payants pour la voir mordre de bout en bout ; elle est
éprouvée en SQL (essais 4 et 5) et le refus est simulé en démonstration.

#### Ce que cette section ne pose PAS, et pourquoi

Le §4 décrit sept familles d'action réglables (devis, facture, publication,
profil, planning, dépense, contrat). **Six n'existent pas encore dans
Opus.** Poser les sept réglages aujourd'hui créerait une table que personne
ne lit. **Chaque permission naîtra AVEC l'action qu'elle gouverne.**

### Le récit du chantier — la PREMIÈRE action de l'agent (07/10/2026)

Section 39 de `schema.sql`, `src/lib/recit.js`,
`src/components/RecitChantier.js`, `npm run verifier-recit`.

Le lot E avait laissé une place vide sur la page du chantier — « Bientôt :
le récit de ce chantier ». Le lot H a posé le socle qu'elle attendait : qui
appelle l'IA, le journal d'audit, la limite. Voici ce qui remplit la place.

#### La permission du §4 naît ICI, et elle n'est pas réglable

> **L'AGENT ÉCRIT, L'ARTISAN PUBLIE.** Le texte que l'agent rend n'est PAS
> enregistré : il arrive dans un champ, l'artisan le lit, le corrige s'il
> veut, et c'est son appui sur « Publier » qui l'envoie en base.

C'est le §2 du cahier des charges mot pour mot — « les actions
irréversibles ou engageantes demandent une validation ». Et ce n'est pas
qu'une précaution morale, c'est aussi ce qui évite un vrai piège :

> **`chantiers` est une table PUBLIQUE** (section 36.3), et **une règle RLS
> filtre des LIGNES, jamais des COLONNES** (section 18). Un brouillon rangé
> dans une colonne de `chantiers` serait donc lisible par n'importe qui, à
> la seconde où l'agent l'écrit, sans qu'aucune erreur ne le signale. Il
> aurait fallu des droits de colonne, donc casser `select *` pour tout le
> monde — **pour protéger un texte qui n'a pas besoin d'exister.**

Le coût est assumé : un brouillon qu'on quitte est perdu, comme dans tous
les formulaires d'Opus. Le refaire écrire coûte un appel sur les soixante
de la journée.

**Et aucun réglage « laisser l'agent publier tout seul ».** Une seule
action ne fait pas un écran de réglages, et un texte public écrit par une
machine sur la vitrine de quelqu'un est exactement l'action engageante que
le §2 veut voir validée. Le jour où il y aura sept actions, le réglage
aura un sens.

#### Un récit s'écrit à partir de MOTS, jamais à partir de photos

C'est la règle qui porte tout le lot, et elle vit dans `src/lib/recit.js`,
qui n'importe rien — onzième application de la leçon de
`cloudinary-adresses.js`, et ici elle est indispensable : **ce fichier
décide si l'agent a le droit d'écrire.**

> Trois publications sans un seul texte, et l'agent n'a rien à raconter.
> **Un modèle à qui l'on ne donne rien ne répond pas « je ne sais pas » :
> il produit une jolie phrase creuse**, et cette phrase irait sur la
> vitrine publique d'un artisan.

Donc : trois étapes au moins, **dont deux décrites** (avec un seul texte,
l'agent ne fait que le recopier), et quinze caractères minimum pour qu'un
texte compte — « Fini 💪 » ne dit rien du travail. Et **l'écran DIT
pourquoi** quand il refuse : un bouton grisé sans explication, on appuie,
rien ne se passe, et on croit l'application cassée.

La garde est posée **deux fois** : côté application, et côté serveur. La
fonction Edge est joignable directement.

#### Le récit vieillit, et rien d'autre ne le dirait

On publie trois étapes de plus, et le texte raconte un chantier qui n'est
plus celui qu'on voit en dessous. Il est toujours là, toujours bien écrit.

D'où `recit_ecrit_le`, comparée à `fin` (que le déclencheur des compteurs
tient déjà à jour). Et **c'est la BASE qui pose cette date**, par un
déclencheur : un indicateur de fraîcheur qui dépendrait de l'horloge du
téléphone pourrait mentir, et c'est le seul service qu'il rend. Vérifié sur
la vraie base — une date envoyée par le client (2001) est ignorée.

Trois détails du déclencheur, et aucun n'est décoratif : `clock_timestamp()`
et pas `now()` (la leçon du journal d'administration) ; la date **ne bouge
pas** quand le récit ne bouge pas, sinon renommer un chantier rajeunirait
son récit et l'avertissement s'éteindrait tout seul ; et une chaîne de
blancs devient `null`, pour qu'il n'y ait qu'UNE façon de dire « il n'y en
a pas ».

#### LE DÉFAUT QUE SEUL LE NAVIGATEUR A TROUVÉ — un champ vide

Le premier jet posait `setBrouillon(true)` puis, dans un `setTimeout(…, 0)`,
`champ.current.ecrire(texte)`. Mesuré sur la vraie base : **le champ
arrivait VIDE.**

> **Une référence n'est pas encore attachée à l'instant où le composant
> vient d'être demandé.** Le minuteur part avant que React n'ait monté le
> champ.

Et le défaut ne faisait planter personne : on lisait « Relisez avant de
publier » au-dessus d'un champ vide, et « Publier » ne faisait rien
(`publier()` sort tout de suite sur un texte vide). **Un écran
parfaitement calme qui ne fait rien** — exactement ce que ce document
traque.

La parade : le brouillon est un TEXTE dans l'état, posé AVANT le rendu, et
`ChampLocal` le reçoit comme valeur initiale (`defaut`). Plus de minuteur,
plus de référence. Avec une `key` qui change à chaque génération, sinon
« Recommencer » laisserait l'ancien texte — `defaut` n'est lu qu'au
montage. Mesuré après : **400 caractères dans le champ.**

Au passage, mon propre essai disait « le texte publié est à l'écran :
true » — avec un brouillon vide, `includes('')` est toujours vrai. Un
contrôle vert pour la mauvaise raison, une fois de plus.

#### Et un défaut du lot H, trouvé en lisant le journal d'un VRAI appel

Un appel refusé pour « une seule étape » s'inscrivait au journal **`ok`,
avec zéro jeton**. L'écran « Mon agent » l'aurait donc affiché comme un
travail fait, **et il aurait consommé un des soixante appels de la
journée.**

> **Un travail qui n'a pas pu se faire ne doit jamais ressembler à un
> travail fait.** C'est la règle de « Pour moi » du 05/10, et elle vaut
> pour le journal autant que pour un écran.

`refuser()` est désormais la seule porte des refus 400 de la fonction Edge,
et elle note `erreur`. Ce qui fait les deux : la ligne se voit, et elle ne
compte plus contre la limite — `enregistrer_appel_ia()` ne compte que les
`ok`. **Une demande malformée ne doit pas punir celui qui l'envoie.**
Vérifié sur la vraie base après déploiement : `recit` à une étape →
`erreur`, action `devis` inconnue → `erreur`, le vrai récit → `ok` avec
957 jetons.

#### Vérifié, et comment

Les treize cas de `supabase/essais-section-39.sql` sur un PostgreSQL 16
neuf, `schema.sql` rejoué **deux fois**, les 39 contrôles, `npx expo export
--platform ios`. Le contrôle a été éprouvé **en cassant ce qu'il
surveille** : **vingt-et-un défauts remis à la main, les vingt-et-un
refusés** — dont « on accepte des étapes sans texte », « la consigne
n'interdit plus d'inventer », « le récit part directement en base », « un
visiteur voit les boutons » et « le récit de démo invente ».

Deux de ces vingt-et-un ont d'abord PASSÉ, et les deux sont instructifs :
la vérification de l'heure cherchait `clock_timestamp()` **quelque part**
dans le déclencheur, donc une branche cassée sur deux lui échappait — la
faute du lot H, refaite ; et mon essai de rupture ne remplaçait que la
première ligne du récit de démonstration, donc le reste du vrai texte
restait et le contrôle avait raison de passer.

Puis, sur la VRAIE base (migration appliquée, fonction Edge déployée en
version 9), avec deux comptes professionnels jetables supprimés dans la
même session (0 restant, base revenue à 13 comptes / 7 fiches /
17 publications / 1 chantier / 0 ligne de journal) :

| | résultat |
|---|---|
| une seule étape décrite | **400**, « il faut au moins deux étapes décrites » |
| les trois étapes | **200**, un récit de 366 caractères |
| ce qu'il a écrit | **ses mots** : « dépose de l'ancienne couverture », « chevrons neufs en douglas », « écran sous-toiture » |
| le journal | `recit` · `chantier` · **915 / 156 jetons** · `ok` |
| la date envoyée par le client (2001) | **ignorée** — la base pose la sienne |
| une 4ᵉ étape publiée après | **PÉRIMÉ ? OUI** |
| un AUTRE pro le lit | oui — c'est la vitrine |
| …et tente de l'écrire | **`[]`** — refusé |
| un visiteur sans compte | le lit |
| **au navigateur** : sans récit | « Votre agent peut le raconter », bouton **332 × 44** |
| on demande | **brouillon de 400 caractères**, 1 appel `/functions/v1/ai 200` |
| on publie | le texte s'affiche, `PATCH /rest/v1/chantiers 200` |
| après une étape de plus | **« Vous avez publié depuis que ce récit a été écrit »** |

**VÉRIFIÉ SUR L'IPHONE le 07/10/2026**, par le propriétaire : « j'ai testé
et tout fonctionne ». Les boutons « Réécrire » / « Retirer » mesurent
**80 × 36** au navigateur — `BtnMini` atteint les 44 points par `hitSlop`,
que `react-native-web` ignore —, et ils se touchent donc bien au doigt.

**Ce qui n'a PAS été vérifié, et qui reste vrai** : **aucun artisan réel n'a
encore fait écrire un récit**. La vraie base compte 1 chantier et 0 récit.
Le jour où l'agent écrira à partir d'étapes mal décrites, ou très
nombreuses, le texte se jugera à nouveau — c'est la seule chose qu'un essai
avec des étapes que J'AI écrites ne peut pas dire.

### Nommer son agent — proposer trois fois, puis se taire (07/10/2026)

Section 40 de `schema.sql`, `src/lib/agent.js`,
`src/components/FenetreAgent.js`, `npm run verifier-agent-nom`.

Demandé par le propriétaire après les lots H et I :

> « quand la fenetre s'ouvre il puisse dire plus tard mais je pence qu'il
> faut que de temp en temp elle lui re propose pour pas qu'il ne saute
> cette etape »

Il a raison des deux côtés, **et les deux côtés tirent en sens inverse** :
une fenêtre toujours refusable se saute pour toujours ; une fenêtre qui
revient sans fin devient ce que son propre cahier des charges interdit en
propres termes — « les suggestions de l'IA ne doivent pas être
insistantes » (§2).

> **D'où un COMPTEUR, en base.** Trois propositions au plus, et la deuxième
> comme la troisième n'arrivent qu'après que l'agent a vraiment travaillé
> pour lui. Gardé sur le téléphone, ce compteur repartirait à zéro au
> prochain démarrage et la fenêtre reviendrait à chaque lancement — c'est
> exactement le défaut du point orange des Demandes, corrigé le 04/10.

#### Elle revient au bon MOMENT, pas au bout d'un certain temps

Une fenêtre qui s'ouvre parce que trois jours ont passé interrompt
quelqu'un au milieu d'autre chose. Juste après que l'agent a amélioré un
texte ou écrit le récit d'un chantier, la question « comment voulez-vous
l'appeler ? » tombe au seul instant où elle a un sens : on vient de voir à
quoi il sert.

Le signal est **une seule porte**, et elle est dans `callAiFunction`
(`src/lib/ai.js`) — le passage obligé des cinq actions, et de celles qui
viendront (devis, facture, planning). Le brancher sur chaque écran, c'était
cinq branchements aujourd'hui et un oubli silencieux au prochain lot : la
règle de `changerOngletDecouvrir` du 04/10.

Et il part **après** la réussite. Une demande refusée ou en panne n'est pas
un travail fait, et ne doit pas en avoir l'air.

#### LE DÉFAUT QUE SEULE LA CAPTURE A MONTRÉ

La première version fonctionnait, et elle était mauvaise : **la fenêtre
s'ouvrait par-dessus les trois propositions que l'agent venait d'écrire.**
On demandait « comment voulez-vous l'appeler ? » à quelqu'un qui n'avait
pas encore pu lire son travail. Tous les contrôles passaient, toutes les
mesures étaient justes — c'est la capture de la vraie base qui l'a dit.

> **Elle attend qu'il ait FINI, c'est-à-dire qu'il quitte l'écran.** Le
> signal retient l'écran où le travail a eu lieu ; tant qu'on y est, la
> fenêtre se tait. Pour un formulaire, quitter l'écran veut dire qu'on en a
> fini.

Vérifié sur la vraie base : l'IA répond, « 3 versions de VOTRE texte »
s'affiche **sans rien par-dessus**, et la fenêtre s'ouvre en arrivant sur
l'Accueil.

#### Ce qu'on n'a PAS fait, et pourquoi

- **Aucun réglage « laisser l'agent publier tout seul ».** Nommer son agent
  est un nom, **pas une permission** — vérifié sur la vraie base : on écrit
  `agent_nom` et `verifie = true` dans le même ordre, le nom passe et le
  badge reste `false`.
- **Aucune table nouvelle, aucune politique nouvelle.** Les deux colonnes
  vivent dans `professional_profiles`, dont les règles sont écrites depuis
  le premier jour. Un autre professionnel qui tente de renommer mon agent
  reçoit `[]` — zéro ligne modifiée, vérifié par le chemin de
  l'application.
- **Le nom est PUBLIC, et c'est assumé.** Une règle RLS filtre des LIGNES,
  jamais des COLONNES (section 18) : le rendre privé demanderait des droits
  de colonne, donc de casser `select *` pour tous les rôles — pour protéger
  le petit nom qu'un maçon donne à son outil. **Aucun écran d'Opus
  n'affiche le nom de l'agent de quelqu'un d'autre.** Le jour où l'agent
  portera des données de chantier, ce ne sera plus la même question — mais
  ce ne sera plus la même colonne non plus.

#### Le déclencheur est à part, et c'était un piège

`tient_le_profil_pro()` (section 17.3) fait déjà ce nettoyage pour le
téléphone et l'e-mail professionnel, et la règle du projet est « une règle
ne s'écrit qu'à UN endroit ». Y ajouter `new.agent_nom` était le premier
réflexe. **C'est un piège, et il ne se serait pas vu.**

> **Un corps plpgsql n'est PAS analysé à la création, il l'est à
> l'exécution.** La fonction de la section 17.3 nommerait une colonne née
> 4 700 lignes plus bas, et le bloc `do` de la section 21 — qui remplace
> les anciens noms de métier — exécute un vrai
> `update public.professional_profiles` ENTRE les deux. Sur une base neuve
> il ne touche aucune ligne : le schéma rejoué deux fois ne dirait RIEN.
> Sur une base qui a des lignes à corriger, il casserait.

C'est le défaut du matin même, section 37 : « l'erreur vivait dans un
chemin que rien n'empruntait ». Le déclencheur vit donc avec ses colonnes,
comme `tient_le_recit()` vit avec le récit. Deux déclencheurs sur la même
table ne sont pas deux écritures de la même règle : ils gardent des
colonnes disjointes.

#### Le compteur ne redescend JAMAIS

`greatest`, comme le compteur de vues de la section 35. « On s'arrête après
trois refus » n'est tenu que si rien ne peut remettre le compteur à zéro :
une version plus ancienne de l'application qui renvoie la fiche entière
avec un `0`, un enregistrement de profil qui ne connaît pas cette colonne,
une faute de frappe. Vérifié par le chemin de l'application : on envoie
`agent_propositions = 0`, la base répond **1**.

Et l'échappatoire habituelle reste ouverte : `auth.uid()` vide — l'éditeur
SQL — peut remettre à zéro. Même procédé que `tient_le_profil_pro()` et
`tient_les_metiers()`.

#### La fenêtre se tait, le réglage reste

C'est le point qu'il ne faut pas perdre en relisant : après trois refus, on
ne propose plus **jamais**. Sans une autre porte, la proposition serait
devenue une porte fermée — un artisan qui a touché « Plus tard » trois fois
ne pourrait plus nommer son agent du tout. D'où la rangée **« Mon agent »**
dans Confidentialité et sécurité, qui affiche son nom et ouvre la même
fenêtre, pour toujours.

Et fermer la fenêtre par le voile ou la croix **compte comme un refus** :
une sortie qui ne le compte pas la fait revenir à chaque démarrage, et
annule toute la section en silence.

#### Trois détails qui ne sont pas cosmétiques

1. **Le nom par défaut est en minuscules.** Tous les textes le placent au
   MILIEU d'une phrase — « Faites-le raconter par votre agent » / « …par
   Léon ». Un repli écrit « Votre agent » donnerait « par Votre agent ».
   Une seule valeur, dans `src/lib/agent.js`, et le contrôle refuse qu'on
   la réécrive ailleurs.
2. **L'en-tête dit la vérité.** À la première ouverture, « il est prêt à
   travailler pour vous » ; quand elle revient, « il vient de travailler
   pour vous ». Écrire le second à la première ouverture serait un travail
   annoncé qui n'a pas eu lieu.
3. **Trois noms suggérés**, et le contrôle vérifie qu'ils passent leur
   propre validation : une puce qui propose un nom que le bouton refuserait
   est le pire des défauts.

#### ET UN TROU TROUVÉ EN PASSANT : l'export RGPD ne contenait pas le journal

En vérifiant `mes_donnees()` sur la vraie base pour voir si le nom de
l'agent y entrait — il y entre, puisque l'export rend la ligne entière —,
la clé `journal_ia` **était absente**. Relevé : `a_le_journal = false`.

La migration du lot H avait emporté la table, ses politiques et
`enregistrer_appel_ia()`, **mais pas `mes_donnees()`**. L'export de
l'article 15 était donc incomplet depuis la veille au soir, sans la moindre
erreur : la clé manquait, c'est tout.

> **Une section qui ajoute une table ajoute sa ligne à `mes_donnees()` —
> et la MIGRATION doit emporter la fonction, pas seulement la table.**
> C'est le défaut que ce document traque depuis six commits tournant contre
> une base qui ignorait `metiers` : `schema.sql` en avance sur la base.
> Il s'est présenté ici dans sa forme la plus discrète, parce qu'un export
> incomplet ressemble trait pour trait à un export fait.

Et c'est pour cela qu'une COLONNE ne pose pas le même problème : `agent_nom`
est arrivé tout seul dans l'export, par `to_jsonb(p)`. C'est exactement
pourquoi cette fonction rend des lignes et pas des listes de colonnes.
Corrigé et vérifié le jour même.

#### Vérifié, et comment

`schema.sql` rejoué **deux fois** sur un PostgreSQL 16 neuf, les douze cas
de `supabase/essais-section-40.sql`, les 40 contrôles, `npx expo export
--platform ios`. Le contrôle a été éprouvé **en cassant ce qu'il
surveille** : **trente-et-un défauts remis à la main, les trente-et-un
refusés** — dont « on n'arrête jamais d'insister », « on se tait dès le
premier refus », « le compteur peut redescendre », « fermer la fenêtre ne
compte pas », « le signal part avant la réussite » et « la fenêtre recouvre
le travail qu'elle annonce ».

Puis au navigateur en démonstration, et surtout **sur la VRAIE base**
(migration appliquée par le connecteur), avec trois comptes professionnels
jetables supprimés dans la même session (0 restant, base revenue à
13 comptes / 7 fiches / 20 publications / 2 chantiers / 5 lignes de
journal) :

| | relevé |
|---|---|
| la fenêtre à la première connexion | **ouverte**, « il est prêt à travailler » |
| les puces | **54 × 44** ; le champ et les deux boutons, **358 × 44** |
| une puce touchée | le champ se remplit |
| le nom « 12 » | refusé, « un nom contient au moins une lettre » |
| « Plus tard » | la fenêtre se ferme, **`agent_propositions = 1` en base** |
| quatre onglets parcourus | **toujours fermée** |
| l'agent améliore un texte | `POST /functions/v1/ai 200` |
| …pendant qu'on lit le résultat | **elle attend** |
| …une fois l'écran quitté | **elle s'ouvre**, « il vient de travailler » |
| on le nomme | `PATCH /rest/v1/professional_profiles 200`, bandeau |
| « Mon agent » | **358 × 52**, affiche « Margot », rouvre la fenêtre |
| le réglage | **sans** « Plus tard » — il n'y a rien à refuser |
| on renvoie `agent_propositions = 0` | la base répond **1** |
| un nom de 38 caractères | **23514** |
| un nom fait de blancs | **`null`** |
| `agent_nom` + `verifie = true` | nom posé, **badge toujours `false`** |
| un AUTRE pro tente de le renommer | **`[]`**, le nom ne bouge pas |
| l'export RGPD | `agent_nom`, `agent_propositions`, et le journal |
| la page du chantier | « Faites-le raconter par Léon » |

**Ce qui n'a PAS été vérifié** : rien de tout ça sur un vrai iPhone — en
particulier le clavier qui s'ouvre sous le champ de la feuille, qui n'existe
pas dans ce navigateur. Et **aucun artisan réel n'a encore nommé son
agent** : la vraie base compte 7 fiches et 0 nom.

#### « Il faut qu'il s'en rende compte » — ce que l'agent sait faire

Demandé par le propriétaire le soir même, après avoir essayé la page :

> « la page marche très bien. Quand on avancera sur les différentes actions
> que pourra faire l'agent il faudra ajouter sur cette page pour que la
> personne qui voit cette page comprenne à quoi cet agent va lui servir. Ça
> va être son plus fidèle assistant et il faut qu'il s'en rende compte. »

Il demandait une addition **pour plus tard**. Elle a été faite tout de
suite, et pour deux raisons que le relevé a données :

> **Des cinq actions qui marchent aujourd'hui, QUATRE ne sont annoncées
> nulle part.** Elles existent, elles sont payées à chaque appel, et rien
> dans Opus ne dit qu'elles existent. Ce n'est pas « il manquera quelque
> chose demain » : il manque déjà.

Et surtout : **« quand on avancera » est exactement ce qu'on oublie.** Une
note dans `docs/A-FAIRE.md` se lit un jour sur trois. Ce qui tient, dans ce
projet, c'est un contrôle qui rougit.

##### Chaque action porte QUATRE champs, et les quatre sont obligatoires

`ACTIONS_IA` (`src/lib/journal-ia.js`) ne porte plus deux champs mais
quatre : `label`, `detail` (au PASSÉ — c'est une ligne de journal), `sait`
(au PRÉSENT — c'est une capacité) et **`ou`**.

> **Le dernier est celui qui change tout.** Un artisan ne lit pas un mode
> d'emploi. Lui dire « il résume les avis » sans dire OÙ, c'est une
> fonctionnalité qu'il ne trouvera jamais. « Depuis : la fiche d'un
> artisan », si.
>
> Et `npm run verifier-agent` **refuse une action à qui il manque un
> champ**. Le jour où l'agent apprend à rédiger un devis, sa ligne sur
> cette page s'écrit DANS LE MÊME LOT — on ne peut pas l'oublier. C'est la
> mécanique de « toute section qui ajoute une table ajoute sa ligne à
> `mes_donnees()` », appliquée à l'écran.

Éprouvé en cassant ce qu'il surveille : une sixième action ajoutée **sans**
sa ligne est refusée.

##### La liste est DÉRIVÉE, jamais recopiée

`savoirFaireAgent()` rend le catalogue tel quel, et l'écran le parcourt.
Écrite à la main dans le JSX, elle ne suivrait pas la prochaine action — et
ce serait pire qu'ailleurs : la seconde liste promettrait des choses que la
première ne fait pas. C'est la leçon des voyants du 04/10, avec un enjeu de
plus.

##### UNE phrase sur l'avenir, et pas un menu

Le propriétaire veut qu'on comprenne que ce sera « son plus fidèle
assistant ». La tentation est une liste « bientôt : devis, factures,
planning ».

> **Une liste de fonctionnalités à venir est le « bouton §18 » en pire** :
> un menu de promesses que rien ne tient, et qui vieillit mal. Une phrase
> dit la direction sans promettre de date, et elle est vraie — l'ordre des
> modules est arrêté dans `docs/A-FAIRE.md`.

Le contrôle tient les deux bouts : `AGENT_PLUS_TARD` doit être **une seule
phrase**, et **ne contenir aucune date** (« bientôt », « 2027 », « ce
mois-ci » sont refusés).

##### Et on l'appelle par son NOM

« Ce que **Margot** sait faire aujourd'hui — et où le lui demander. » Puis,
deux paragraphes plus bas : « Chaque fois que **Margot** travaille pour
vous… ». Le second a été corrigé **sur la capture** : il disait encore
« l'assistant », à quinze lignes du premier.

> **Nommer son agent et ne jamais l'appeler par son nom, c'est un réglage
> qui ne sert à rien.** Le contrôle tient les deux endroits.

##### Vérifié, et comment

Les 40 contrôles (dont 11 nouveaux dans `verifier-agent`),
`npx expo export --platform ios`. Le contrôle a été éprouvé **en cassant ce
qu'il surveille** : **onze défauts remis à la main, les onze refusés** —
dont « une action nouvelle sans sa ligne », « la liste recopiée dans le
JSX », « l'avenir devient un menu », « une date est promise » et « le
journal redit l'assistant ».

Au navigateur, en démonstration, sur la page réelle : les **cinq** capacités
s'affichent avec leur « Depuis : … », l'en-tête porte le nom de l'agent, la
phrase sur l'avenir est là, et aucune date n'est annoncée.

**Ce qui n'a PAS été vérifié** : la page sur un vrai iPhone. Et c'est
toujours une page de RÉGLAGES — « Confidentialité et sécurité → Mon agent ».
Le jour où l'agent aura son tableau de bord (§12), c'est là que cette liste
devra vivre ; aujourd'hui, la poser ailleurs serait créer un écran pour
cinq lignes.

### Les portes de la base — un déclencheur n'est appelable par personne (11/10/2026)

Section 43 de `schema.sql`, `supabase/essais-section-43.sql`,
`npm run verifier-portes`.

Relevé par les **alertes de sécurité de Supabase** sur la vraie base, en
ouvrant la session : **huit fonctions `security definer` joignables par
`/rest/v1/rpc/<nom>` SANS ÊTRE CONNECTÉ.** Sept sont des déclencheurs, la
huitième — `recalcule_chantier(uuid)` — n'est appelée que par l'un d'eux.

#### Ce document mettait en garde contre exactement ce geste

Et c'est pour ça qu'il fallait mesurer avant d'y toucher. La section sur la
modération dit, depuis l'incident `horaires_valides` du 30/09 :

> « Toute fonction appelée par une policy ou une contrainte reste exécutable
> par `authenticated`. » — une contrainte `check` s'exécute avec les droits
> de CELUI QUI ÉCRIT, et plus aucun horaire ne s'enregistrait.

**Un déclencheur n'est pas une contrainte.** Mesuré sur PostgreSQL 16 le jour
même, les deux cas côte à côte dans le même fichier :

| droit `execute` retiré à tout le monde | résultat |
|---|---|
| fonction de **DÉCLENCHEUR** | **l'écriture passe** — `INSERT 0 1`, le champ est rogné, le drapeau posé |
| fonction d'une **CONTRAINTE `check`** | **`permission denied for function`** |

> **Le droit d'une fonction de déclencheur est vérifié à la CRÉATION du
> déclencheur, pas à chaque écriture.** PostgreSQL refuse d'ailleurs
> d'appeler une fonction qui rend `trigger` autrement que par un
> déclencheur : lui laisser `execute`, c'est une porte qui ne sert à
> personne.

#### Un balayage, pas huit lignes

Huit `revoke` écrits à la main seraient justes aujourd'hui et faux au
prochain lot : la section suivante posera ses déclencheurs, et personne ne
reviendra ici. Le balayage prend **tout ce qui rend `trigger`** — il couvre
donc ce qui n'est pas encore écrit.

> **Et il est le DERNIER bloc du fichier**, parce qu'il ne voit que les
> déclencheurs déjà créés. Une section ajoutée demain s'insère avant
> l'export RGPD, donc avant lui. `verifier-portes` refuse qu'on inverse
> l'ordre, et refuse qu'un `create trigger` apparaisse derrière.

#### MON CONTRÔLE A ACCUSÉ DU CODE JUSTE — et c'est la leçon du lot

Le premier jet exigeait un `grant execute … to authenticated` écrit en
toutes lettres pour chaque fonction gardienne. Il en a refusé **quatre**, et
les quatre allaient parfaitement bien :

- `est_masque` est accordée dans une **boucle** (section 13.8), par
  `execute format('grant execute on function %s …', f)` ;
- `metiers_connus` l'est sur **deux lignes**, et le motif exigeait « to »
  collé à la parenthèse ;
- `est_un_pro` et `horaires_valides` ne sont accordées **nulle part** :
  elles sont `security invoker` et vivent sur le droit que PostgreSQL donne
  à PUBLIC d'office. C'est l'état normal, pas un oubli.

Vérifié sur le bac à sable — schéma rejoué deux fois — **et** sur la vraie
base : les deux donnent exactement les mêmes droits.

> **Un contrôle qui exige une SYNTAXE au lieu d'une PROPRIÉTÉ accuse du code
> juste.** C'est la faute du `insert into … \);` du 05/10, dans l'autre
> sens : là il passait au vert sans rien trouver, ici il refusait ce qu'il
> ne savait pas lire.

Il vise désormais le vrai invariant — **rien ne doit RETIRER ce droit** —, y
compris par la boucle de la section 13.8, qui révoque en masse. Et la vraie
preuve a changé de fichier : `verifier-portes` lit le texte, `essais-section-43.sql`
interroge `has_function_privilege` sur une base rejouée. Un fichier `node`
ne sait pas interroger PostgreSQL ; il ne faut pas lui demander de prouver
ce qu'il ne peut que supposer.

#### Refermer une porte sans essayer d'entrer, c'est murer la pièce

L'essai qui compte n'est pas le relevé des droits, c'est **l'écriture**.
`posts` porte quatre déclencheurs — `pose_le_lieu_du_post`,
`tient_le_chantier_du_post`, `maj_chantier`, `maj_vues_count`. Si le droit
retiré les empêchait de tourner, cela ne se verrait QUE là.

Et le même essai est refait **avec un jeton** (`set local role` +
`request.jwt.claim.sub`, chacun dans son propre ordre) : c'est la leçon du
lot E, où un essai sans jeton passait au vert sans éprouver un verrou qui
dépend de `auth.uid()`.

#### Et le contrôle m'a eu, pour la NEUVIÈME fois, par un commentaire

Éprouvé en cassant ce qu'il surveille : **dix défauts remis à la main, et un
est passé.** Commenter l'écriture d'essai — `-- insert into public.posts` —
le laissait au vert, puisque le texte y était toujours. C'était la première
fois que le commentaire trompeur était du SQL d'essai et non du code ; le
contrôle retire désormais les commentaires de ce fichier-là aussi. Après
correction : les dix refusés.

#### Vérifié, et comment

`schema.sql` rejoué **deux fois** sur un PostgreSQL 16 neuf, les sept cas de
`supabase/essais-section-43.sql`, les 41 contrôles, `npx expo export
--platform ios`. Puis la migration appliquée sur la VRAIE base :

| | avant | après |
|---|---|---|
| fonctions de déclencheur | 24 | 24 |
| …dont **appelables** par `anon` ou `authenticated` | 24 | **0** |
| `recalcule_chantier` appelable par `anon` | oui | **non** |
| gardiennes qui gardent leur droit | 6 | **6** |
| alerte Supabase « appelable **sans compte** » | **8** | **0 — la catégorie a disparu** |
| alerte « appelable par un connecté » | 25 | **17** |

Les 17 qui restent sont voulues et nommées : les onze `admin_*` (qui
vérifient `est_admin()` à l'intérieur), `est_admin`, `est_masque`,
`mon_compte`, `mes_demandes_recues`, `preparer_suppression_compte`,
`marquer_lus`, `a_deja_une_reponse` — toutes appelées pour de vrai par
l'application ou par une règle.

**Ce qui n'a PAS été vérifié** : l'application sur un iPhone après ce
changement. Rien de visible ne bouge — aucune de ces fonctions n'était
appelée par l'application —, mais ça se dit plutôt que ça se suppose.

### La quatrième porte de `for all` : sortir d'un compte (11/10/2026)

Section 18.2 de `schema.sql`, `supabase/essais-suppression-compte.sql`,
`npm run verifier-portes`.

Trouvé en préparant le module Clients, en relisant à qui appartient quoi.
La règle d'écriture de `public.users` est « chacun sa ligne », toutes
opérations confondues :

```sql
create policy "ecriture mon user" on public.users
  for all using (auth.uid() = id) with check (auth.uid() = id);
```

**`for all`, c'est QUATRE portes, et la quatrième est `delete`.** Relevé sur
la vraie base : `has_table_privilege('authenticated', 'public.users',
'delete')` répondait `true`, et pour `anon` aussi. Donc ceci partait, et ça
marchait :

```
DELETE /rest/v1/users?id=eq.<moi>      →  DELETE 1, aucune erreur
```

C'est la **troisième fois** que `for all` ouvre une porte dans ce projet,
après le badge à l'`INSERT` et la fiche pro supprimable du 05/10. Une règle
qui ne couvre qu'un verbe SQL ne couvre rien.

#### Ma première version de ce commentaire disait FAUX

Elle accusait le raccourci de détruire les avis reçus. **Il les détruit — et
le vrai chemin aussi, parce que c'est voulu** (« ils portaient sur une
entreprise qui n'existe plus », section 13.6). J'avais écrit la conséquence
avant de l'avoir mesurée.

Les deux chemins comparés sur le MÊME jeu d'essai, PostgreSQL 16 :

| | `DELETE /rest/v1/users` | `preparer_suppression_compte()` |
|---|---|---|
| ligne `public.users` | partie | partie |
| fiche pro, et ses 11 cascades | parties | parties |
| avis qu'il a ÉCRITS sur d'autres | gardés | gardés |
| …et leur `auteur_supprime` | **false** | **true** |
| fichiers du stockage | **restent** | retirés |
| `auth.users` | **reste** | retirée |

Trois conséquences, et la troisième est la pire :

1. **`auteur_supprime` n'est jamais posé.** `api.js:813` lit ce drapeau pour
   écrire « Compte supprimé » sous un avis dont l'auteur est parti ; sans
   lui, l'avis s'affiche sous un « Client » anonyme, comme si quelqu'un
   l'avait écrit hier.
2. **Les fichiers restent dans le stockage, pour toujours** — photo,
   bannière, publications, pièces jointes, et le **Kbis** et l'**attestation
   d'assurance**, les deux documents les plus personnels du projet. Seule la
   fonction Edge `compte` sait les retirer (il faut la clé de service et du
   HTTP, PostgreSQL ne peut pas), et elle n'est jamais appelée. Pire : la
   ligne qui disait à qui ils appartenaient vient de disparaître.
3. **`auth.users` reste, donc le compte existe encore et ne peut plus rien
   faire.** La session est valable, l'application le croit professionnel
   (son type est dans les métadonnées), et chaque écriture échoue sur une
   clé étrangère. **Et il ne se répare pas** : `ensureProProfile()`, appelée
   à chaque ouverture depuis le 05/10, reçoit `23503 — Key is not present in
   table "users"`. Le compte ne peut donc ni servir, ni se réparer, ni se
   supprimer par le chemin de l'application. Il n'y a plus de sortie.

C'est le « compte à moitié » de la section 31 en pire, et fabriqué par un
seul appel que n'importe qui peut écrire — la clé publiable est dans le
paquet de l'application, lisible sur n'importe quel téléphone.

#### Un droit de TABLE, parce qu'une politique ne sait pas distinguer

`revoke delete on public.users from anon, authenticated;` — comme les
colonnes de la section 18.1. Refaire la politique en deux morceaux
demanderait un `drop policy`, que le connecteur Supabase refuse.

> **Supprimer son compte reste un DROIT, et le `revoke` ne le touche pas :**
> `preparer_suppression_compte()` est `security definer`, donc elle
> s'exécute avec les droits de son propriétaire. La cascade depuis
> `auth.users` — la fonction Edge, et Supabase → Authentication → Users —
> passe pour la même raison. **Ce qui disparaît, c'est le raccourci.**

Et on retire aussi à `anon` : la politique l'arrête déjà (`auth.uid()` est
vide, aucune ligne ne correspond), mais un droit qui n'a aucune raison
d'exister ne doit pas attendre qu'une politique le rattrape. C'est la leçon
des huit portes du matin même.

#### Un essai qui échoue pour la MAUVAISE raison

Le cas 5 — « le compte laissé derrière est irréparable » — a d'abord échoué
sur `null value in column "metier"`, puis sur `"ville"`. Deux contraintes
`not null` traversées avant d'atteindre la clé étrangère : l'essai montrait
un refus, donc il avait l'air juste, **et il n'éprouvait pas ce qu'il
annonçait**. C'est le symétrique du défaut habituel de ce projet (passer au
vert sans rien prouver), et il se corrige pareil : on nomme toutes les
colonnes obligatoires pour que seul `23503` puisse sortir.

#### Et mon contrôle a refait la faute du matin

`verifier-portes` exigeait `has_table_privilege('<rôle>','public.users',
'delete')` écrit avec le rôle **en clair**. L'essai, lui, le lit depuis une
colonne (`r.rolname`), ce qui est mieux — il couvre les deux rôles d'un
coup. **Un contrôle qui exige une SYNTAXE au lieu d'une PROPRIÉTÉ accuse du
code juste**, et c'est écrit dix lignes plus haut dans le même fichier.

#### Vérifié, et comment

Le trou d'abord **prouvé** sur PostgreSQL 16 (`DELETE 1`, fiche partie, rien
d'anonymisé), puis les deux chemins comparés sur le même jeu. `schema.sql`
rejoué **deux fois** sur une base neuve, les sept cas de
`essais-suppression-compte.sql`, les 41 contrôles, `npx expo export
--platform ios`. Le contrôle éprouvé **en cassant ce qu'il surveille** :
**dix défauts remis à la main, les dix refusés** — dont « on retire le
revoke », « un `grant all` plus bas rouvre tout », « la fonction passe en
`security invoker` », « l'application supprime `users` elle-même » et
« plus personne ne lit `auteur_supprime` ».

Puis sur la VRAIE base, migration appliquée, **par le chemin de
l'application** (clé publiable + jeton d'un compte jetable supprimé dans la
même session) :

| | résultat |
|---|---|
| `delete` sur `users` pour `anon` et `authenticated` | **false** |
| le nom reste lisible, l'e-mail non | ✔ |
| `update (telephone)` | toujours accordé |
| `DELETE /rest/v1/users` sans compte | **401 · 42501** |
| …avec un VRAI jeton, sur SA ligne | **403 · 42501** |
| la fiche juste après | **toujours là** |
| `rpc/preparer_suppression_compte` | **200** |
| `/functions/v1/compte {"action":"supprimer"}` | **200** |
| après | 0 ligne, 0 en `auth.users`, base revenue à 13 / 7 / 20 |

**Ce qui n'a PAS été vérifié** : rien ne change à l'écran — aucun code de
`src/` ne supprimait `users` —, mais ça se dit plutôt que ça se suppose.

### Le carnet de clients — la première table du logiciel de gestion (11/10/2026)

Section 41 de `schema.sql`, `src/lib/clients.js`,
`src/screens/ClientsScreen.js`, `src/components/FicheClient.js`,
`npm run verifier-clients`. Module 1 du cahier des charges (§5), et
`docs/A-FAIRE.md` dit pourquoi il passe en premier : « rien ne tient sans
lui — un devis s'adresse à quelqu'un, une facture aussi ».

#### Ce qui change de TOUT ce qui précède

Jusqu'ici, Opus ne contenait que des données que ses utilisateurs y avaient
mises **sur eux-mêmes**. Une publication, une annonce, un avis, un
chantier : c'est toujours quelqu'un qui parle de lui.

> **Un carnet de clients, non.** « Mme Martin, 4 rue des Lilas à Charleval,
> 06 12 34 56 78 » est une donnée personnelle sur une personne qui n'a pas
> de compte, qui n'a rien accepté, et qui ne saura jamais que cette ligne
> existe.

Trois conséquences, et aucune n'est négociable :

1. **Le carnet est PRIVÉ, et il n'a AUCUNE politique pour `anon`.** C'est le
   modèle de la section 30 (les demandes des particuliers), pas celui de la
   section 36 (les chantiers, qui sont une vitrine). Le motif à deux
   politiques de la section 18 existe parce qu'une policy qui appelle une
   fonction interdite à l'appelant ÉCHOUE au lieu de filtrer ; il n'a rien
   à faire ici, où un visiteur doit lire ZÉRO.
2. **Rien de ce carnet ne s'affiche ailleurs dans Opus** — ni sur la fiche
   publique, ni dans le fil, ni dans une notification. C'est la leçon du
   titre de chantier (section 36.2) : « Chantier Martin » publiait un nom de
   famille sans le vouloir. Le contrôle relit `rowToPro` et
   `notifications.js` pour s'en assurer.
3. **L'artisan en est le responsable de traitement, et Opus son
   sous-traitant** (RGPD, art. 28). C'est un renversement par rapport à tout
   le reste du projet — voir plus bas, c'est le point le plus lourd du lot.

#### Et `anon` n'a même plus de droit de TABLE

La RLS suffirait : pas de politique, donc zéro ligne. Mais Supabase accorde
les quatre droits d'office, et la section 18.2 — écrite le matin même —
venait de montrer ce que coûte un droit qu'on laisse en comptant sur une
politique pour le rattraper. D'où `revoke all on public.clients from anon`.

> **Ce que ça protège n'est pas théorique** : la règle de lecture des
> demandes était `to anon using (true)` jusqu'au 04/10. Le jour où
> quelqu'un ajoutera une politique `anon` sur ce carnet « pour afficher
> quelque chose », le droit de table absent sera la seconde ligne de
> défense. Vérifié sur la vraie base, par le chemin de l'application : un
> visiteur reçoit **401 · 42501**, pas une liste vide.

#### Ce que cette section n'écrit PAS, et pourquoi

**Aucun lien vers un compte Opus** (pas de `compte_id`). La tentation était
forte : un client qui a demandé un devis EST sur Opus, et la colonne
servirait un jour à lui envoyer son devis par la messagerie. Mais elle ne
servirait que ce jour-là.

> C'est le « bouton §18 » retiré avant d'être livré (section 27.4), et la
> règle de la section 38 : **chaque chose naît avec le lot qui s'en sert.**
> Une colonne que personne ne lit ne peut pas être vérifiée — elle peut
> pointer n'importe où, et personne ne le saura avant le jour où l'on s'en
> servira, c'est-à-dire trop tard.

Ce qui remplace ce lien, et qui est le vrai besoin : **« Ajouter à mes
clients » sur une demande reçue**, qui pré-remplit le formulaire avec le
nom, le numéro et la commune que le client a lui-même écrits. Le relevé
disait 8 demandes reçues dont 6 traitées : le carnet a de quoi se remplir
dès le premier jour, sans qu'on invente un lien que rien ne vérifie. Le
bouton n'apparaît qu'à partir de l'ACCEPTATION — avant, on ne sait pas si
ce sera un client.

**Un seul champ `nom`**, et pas « nom » + « prénom ». Deux champs laissent
choisir où écrire quoi, donc ils se remplissent à l'envers une fois sur
trois — et sur une facture, « Jean » dans la case nom ne se corrige plus.

**Une seule adresse**, celle de FACTURATION. L'adresse du chantier
appartiendra au chantier de gestion (§12) ; en poser une seconde ici, c'est
deviner laquelle des deux on écrit.

#### `for all` pour la QUATRIÈME fois — et ici c'est juste

Ce fichier porte trois cicatrices de `for all` : le badge décerné à
l'`INSERT`, la fiche pro supprimable qui emportait ses avis (section 31), et
la ligne `public.users` supprimable qui sautait tout le ménage de compte
(section 18.2, le matin même). Les trois fois, la porte donnait sur quelque
chose qui **engageait quelqu'un d'autre**.

> **Ici, non — et c'est vérifié, pas supposé.** Supprimer une ligne de son
> carnet ne détruit rien qui appartienne à un tiers : c'est au contraire la
> façon dont le droit à l'effacement s'exerce. Une faute de frappe doit
> pouvoir partir, et un client qui demande à être oublié doit pouvoir
> l'être. La règle « ce qui concerne des TIERS s'anonymise, il ne se
> supprime pas » vise ce qui ENGAGE un tiers — un avis, un commentaire —,
> pas une fiche d'adresses privée.

Le jour où une facture pointera ce client, c'est SA clé étrangère qui
refusera la suppression, et ce sera la bonne raison : la loi impose de
conserver dix ans une facture avec l'identité de son destinataire.

#### TOUTES les contraintes se terminent par `_check`

Ce n'est pas une coquetterie, et ça a été vérifié en relisant
`src/lib/erreurs.js` AVANT d'écrire la table :

```js
const nom = (brut.match(/"([a-z0-9_]+_check)"/i) || [])[1];
```

> **Une contrainte nommée autrement rend un message anonyme — « la base a
> refusé cette valeur » — assorti d'une piste FAUSSE :** « le plus souvent,
> `schema.sql` n'a pas été rejoué ». Pour ce qui n'est qu'une faute de
> frappe dans un SIRET.

Vérifié sur la vraie base : un SIRET de trois chiffres rend
`400 · 23514 · client_siret_check`. Et l'écran, lui, refuse AVANT d'envoyer,
avec un message qui COMPTE les chiffres saisis — « il en faut 14 » sans dire
combien on en a mis oblige à les compter soi-même.

#### Le doublon s'AVERTIT, il ne se refuse pas

La section 36.2 pose un index unique sur le titre d'un chantier. Ici, aucun,
et c'est le contraire exprès :

> **Un titre de chantier est une ÉTIQUETTE qu'on retape** — trois « Toiture
> Charleval » sont trois fois le même dossier. **Un nom de client est une
> IDENTITÉ**, et dans un village il y a souvent trois Martin. Refuser le
> second, c'est refuser un vrai client au profit d'une base propre.

L'écran montre donc la fiche existante et laisse décider. Vérifié :
« mme  MARTIN » reconnaît « Mme Martin » (accents, casse et espaces mis à
part), nomme sa ville, et le bouton reste actif.

#### Le SIRET d'un particulier se VIDE, des deux côtés

Un particulier n'a pas de SIRET. Le déclencheur `tient_le_client()` le vide,
`validerClient()` aussi, et **l'écran fait disparaître le champ** quand on
bascule le type.

> Les trois sont nécessaires. Sans l'écran, on enregistrerait en croyant
> avoir gardé le numéro et on le retrouverait vide au rechargement sans
> comprendre pourquoi. C'est la règle du calendrier du 04/10 : on supprime
> le défaut au lieu de le contrôler.

#### Le formulaire est PLEIN ÉCRAN, et c'est le défaut du 04/10 évité

Neuf champs ne tiennent pas dans une feuille du bas — et surtout, une
feuille transparente collée au bas de l'écran se fait recouvrir par le
clavier de l'iPhone, champ ET croix de fermeture. C'est le « je suis
bloqué » du 04/10. Ici la croix est en HAUT : le clavier monte du bas, il ne
peut enfermer personne. Exactement ce que `verifier-feuilles` avait constaté
à propos de `SelecteurMetiers`, en lui donnant tort.

#### LE POINT LE PLUS LOURD : qui est responsable de ces données

`src/data/legal.js` déclarait l'auteur de l'application **seul** responsable
du traitement, et le mot « sous-traitant » n'y figurait nulle part. Avec un
carnet de clients, c'est faux pour ces lignes-là.

**On ne peut pas écrire ce contrat, et il ne faut pas essayer** :
l'article 28.3 du RGPD énumère huit obligations à faire figurer dans un acte
juridique, et une clause inventée engagerait la responsabilité du
propriétaire. Ce document est formel depuis le 29/09 : « ne jamais lui
écrire des mentions légales de société ».

Ce qui a été fait, et qui est honnête : une section de la politique de
confidentialité **dit le droit, dit ce qui manque, et dit ce qui est vrai
techniquement** — le carnet n'est lisible que de son auteur, il s'exporte,
il part avec le compte, et les seize essais le prouvent.

##### Et mon garde-fou PASSAIT AU VERT

Le premier jet de `verifier-legal` vérifiait que les mots « contrat de
sous-traitance » figuraient dans les textes. Essayé en passant `STATUT` à
`micro` : **il est passé au vert**, parce que le texte que je venais
d'écrire les contenait.

> **Un contrôle satisfait par sa propre documentation ne garde rien.** Une
> phrase n'est pas un contrat. Seul un humain sait si l'acte existe, et
> c'est donc un DRAPEAU qu'il faut vérifier —
> `EDITEUR.contratSousTraitance`, sur le modèle de
> `identiteRemiseALHebergeur` qui existait déjà pour la même raison. Le
> texte affiché est branché sur ce drapeau, pas sur le statut : sinon il
> annonce un contrat qui n'existe pas.

Éprouvé : avec `STATUT = 'micro'`, les deux vérifications refusent.
**`STATUT = 'essai'` ne protège rien en soi** — le premier vrai client
inscrit dans un carnet est une personne qui n'a rien accepté. Ce qui
protège aujourd'hui, c'est qu'il n'y a qu'un artisan sur cette base et que
c'est l'éditeur : il n'y a pas encore deux parties à lier par un contrat.

#### J'AI INVENTÉ UNE DÉPENDANCE — et l'export iOS a rendu ZÉRO

Le défaut le plus instructif du lot. J'ai importé `lucide-react-native`
dans les deux nouveaux fichiers. **Ce paquet n'est pas une dépendance
d'Opus** : le projet a son propre `src/components/icons.js`, dont l'en-tête
dit « équivalents React Native des icônes lucide-react du prototype — on
garde exactement les mêmes noms ». Je ne l'avais pas lu.

Et rien ne l'a attrapé :

| | |
|---|---|
| le linter | se tait — il ne résout pas les modules |
| les 42 contrôles | passaient |
| **`npx expo export --platform ios`** | **code de sortie 0**, en affichant pourtant sa pile d'import |

> **Le troisième est le plus grave.** Ce projet lit les codes de sortie
> depuis le lot 8 précisément pour ne pas se fier au texte, et là c'est le
> code de sortie qui mentait. Seul `npx expo start --web` l'a dit — en
> répondant **500** sur le paquet, c'est-à-dire un écran blanc.
>
> **La parade est mécanique : `npm run verifier-imports` refuse désormais
> tout paquet importé dans `src/` qui ne figure pas dans `package.json`.**
> Ça tourne en une seconde et ça n'attend pas qu'on pense à lancer
> l'application.
>
> **Et pour l'export : lire sa SORTIE, pas son code.** Il doit écrire
> « Exported », ne contenir aucune « Import stack », et produire `dist/`.
> Mesuré après correction : 1 / 0 / 16 Mo.

##### Ce nouveau contrôle est d'abord passé au vert sans rien éprouver

Son premier motif exigeait `^import … from '…';` **sur une seule ligne**.
Or un import de sept icônes s'écrit sur trois. Éprouvé en remettant le
défaut à la main : **il ne l'a pas vu.** Dixième fois dans ce projet qu'un
contrôle rend le bon résultat pour la mauvaise raison. Il vise maintenant le
`from`, quelle que soit la forme — et il attrape les deux.

#### Quatre autres défauts trouvés par les contrôles, pas à l'œil

1. **`clientCorrespond` ne trouvait pas un numéro sans ses espaces.**
   Chercher « 0612 » ne rendait rien pour « 06 12 34 56 78 ». Personne ne
   tape les espaces d'un numéro dans une recherche — et ça ne lève aucune
   erreur, la liste revient simplement vide, ce qui ressemble à un carnet
   qui ne contient pas ce qu'on cherche. Trouvé parce que
   `verifier-clients` FAIT TOURNER la fonction.
2. **Un composant créé pendant le rendu** (`const Erreur = ({ champ }) =>
   …`). Le linter l'a refusé, et il avait raison : React en fait un TYPE
   nouveau à chaque lettre tapée, donc il démonte et remonte. Une fonction
   qui rend du JSX donne le même résultat sans ce coût.
3. **Le cliquet des échelles a mordu** sur un `marginTop: 2` — hors de la
   grille de 4. 355 contre un plafond de 354.
4. **Un sabotage est passé** : mon contrôle cherchait
   `est_mon_entreprise` « quelque part dans les 300 caractères » suivant la
   politique. Remplacer la seule clause `using` par un `auth.uid()` écrit à
   la main le laissait au vert, puisque le `with check` la contenait encore.
   Il compte maintenant DANS la politique isolée, et exige deux appels et
   aucun `auth.uid()`.

#### Vérifié, et comment

`schema.sql` rejoué **deux fois sur une base PostgreSQL 16 NEUVE** — zéro
table au départ, zéro erreur aux deux passages —, les **seize** cas de
`supabase/essais-section-41.sql` (dont cinq refus attendus), les
**42 contrôles**, et `npx expo export --platform ios` dont la sortie a été
LUE. Le contrôle a été éprouvé **en cassant ce qu'il surveille** :
**vingt-et-un défauts remis à la main, les vingt-et-un refusés** après
correction du vingt-et-unième.

Puis sur la VRAIE base (migration appliquée par le connecteur, aucun ordre
commençant par `drop` — la politique est créée sous condition dans un bloc
`do`), avec **deux** comptes professionnels jetables supprimés dans la même
session :

| | relevé |
|---|---|
| colonnes · contraintes `check` · mal nommées | **14 · 10 · 0** |
| politiques | **1**, `authenticated` seulement |
| `anon` sur la table | **aucun droit** |
| le déclencheur appelable par `anon` | **non** |
| **au navigateur** : le carnet vide | « Votre carnet est vide », 1 seul `GET` |
| bouton « Nouveau » | **88 × 44** |
| le formulaire | « Nouveau client », SIRET **caché** pour un particulier |
| champ nom · bouton | **358 × 44** chacun |
| enregistrement | `POST /rest/v1/clients → 201`, bandeau |
| la carte · son bouton « Appeler » | 296 × 56 · **44 × 44** |
| **après rechargement complet** | Mme Martin est là, avec son numéro et sa ville |
| saisir un SIRET puis repasser en « Particulier » | **le champ disparaît** |
| taper « mme  MARTIN » | « Vous avez déjà un client de ce nom (Charleval) », et **ça ne refuse pas** |
| archiver | `PATCH → 200`, « Ma liste (0) · Archivés (1) » |
| **par l'API** : B lit le carnet de A | **`[]`** |
| un visiteur | **401 · 42501** |
| B écrit dans le carnet de A | **403**, RLS |
| un SIRET de 3 chiffres | **400 · 23514 · `client_siret_check`** |
| « 123 456 789 00012 » sur une entreprise | rangé **`12345678900012`** |
| «   Contact@SCI-Moulin.FR » | rangé **`contact@sci-moulin.fr`** |
| l'export RGPD | la clé `clients_de_mon_entreprise`, **2 fiches** |
| après suppression des comptes | **0 client**, base revenue à 13 / 7 / 20 / 2 |

#### Le premier VRAI client — mesuré sans être lu

Le propriétaire a enregistré un client le soir même : « j'ai créé un client
et ça fonctionne ». La vraie base en compte donc **1**, et c'est une
personne qui n'a pas de compte Opus, qui n'a rien accepté, et qui ne saura
jamais que cette ligne existe. C'est toute la prémisse de la section 41, et
ça change la façon de vérifier :

> **On interroge la FORME de la ligne, jamais son contenu.** Aucune requête
> de ce projet n'a à rendre le nom, le numéro ou l'adresse d'un client.
> `char_length(nom)`, `siret is null`, `email = lower(email)` répondent à
> toutes les questions qu'on se pose vraiment — et ne laissent rien de cette
> personne dans une conversation de travail.

Relevé ainsi, les garanties du lot tiennent sur une ligne écrite par la
vraie application, et pas par un essai :

| | relevé |
|---|---|
| le type | `particulier` |
| le nom | 17 caractères, **déjà rogné** |
| le SIRET | **`null`** — le déclencheur l'a vidé, comme pour un particulier |
| téléphone · e-mail · adresse · ville | tous les quatre présents |
| l'e-mail | **en minuscules** |
| le code postal | cinq chiffres |
| les notes | vides, donc `null` et non une chaîne blanche |
| `modifie_le` | **26 ms après** `created_at` — posé par la BASE |

#### Ce qui n'a PAS été vérifié

- **Sur quel appareil il a essayé.** Il a écrit « j'ai créé un client et ça
  fonctionne » sans le dire ; aux lots précédents il précisait « j'ai testé
  sur mon iPhone ». **Le clavier sous les neuf champs du formulaire reste
  donc à confirmer** — il n'y en a pas dans ce navigateur, et c'est la seule
  chose de ce lot qui ne se mesure pas ici. On le DEMANDE plutôt que de le
  supposer : une ligne écrite en base ne dit pas d'où elle vient.
- **La bascule Particulier / Entreprise mesure 73 × 38**, pas 44 :
  `PillToggle` atteint les 44 points par `hitSlop`, que `react-native-web`
  ignore. C'est le cas déjà relevé au lot I pour `BtnMini` — ça se touche
  bien au doigt, mais ça se dit plutôt que ça se suppose.
- **Le carnet n'en contient qu'UN.** Le jour où il y en aura soixante, la
  liste, sa recherche et l'avertissement de doublon se jugeront à nouveau.
- **Le contrat de sous-traitance n'existe pas**, et c'est le seul point du
  lot qui n'appartient pas au code. `verifier-legal` refuse une mise en
  ligne publique tant que `EDITEUR.contratSousTraitance` est à `false`.

### Le clavier recouvrait ce qu'on écrit (11/10/2026)

`src/lib/clavier.js`, `npm run verifier-feuilles`.

Deux remarques du propriétaire après avoir essayé le carnet de clients sur
son iPhone :

> « le clavier bloque un peu les champs du bas du formulaire. Petite
> remarque : j'aimerais que quand on rentre l'adresse du client ça propose
> comme les autres endroits de l'application. »

#### « Un peu » était SYSTÉMIQUE — relevé avant de toucher à quoi que ce soit

Sur tout `src/` : **dix-sept conteneurs qui défilent portent un champ de
saisie, et UN SEUL gérait le clavier** — `AuthScreen`. C'est aussi le seul
formulaire dont il ne s'est jamais plaint, alors qu'il y a créé son compte
au doigt.

Les douze autres, par gravité : le formulaire client (8 champs),
« Modifier mon profil » (**18**), la Place des pros, Publier, le SOS, les
Demandes, la fiche d'un artisan (le texte d'un avis), **Confidentialité**
(le mot de confirmation de suppression de compte, tout en bas d'une page
qu'on ne peut plus faire défiler), Mes publications, le récit d'un
chantier, l'administration, et **le fil** — où l'on écrit un commentaire.

#### Ce que la règle du 04/10 avait à moitié raison de dire

`FeuilleBas` a été écrit contre un défaut plus grave : une feuille
transparente collée au bas de l'écran se fait recouvrir par le clavier, **la
croix de fermeture comprise**. Il n'y a alors plus de sortie. Cette règle
tient toujours.

Mais `verifier-feuilles` en avait tiré une exemption, écrite noir sur
blanc : « un champ caché par le clavier dans une fenêtre plein écran, on le
fait défiler ». **Elle est fausse.**

> **On PEUT le faire défiler. RIEN ne le fait.** Vérifié dans le source de
> React Native 0.86.3 : `scrollResponderScrollNativeHandleToKeyboard`
> existe (`ScrollView.js:958`) et **n'a aucun appelant** dans toute la
> bibliothèque — `TextInput.js` ne contient ni `measureLayout`, ni
> `scrollTo`, ni `ScrollView`. Les quatre abonnements au clavier de
> `ScrollView` ne font que mémoriser la géométrie.

Le propriétaire a dit « un peu », et c'est exactement ça : ça n'enferme
pas, ça gêne à chaque fiche.

#### Et le motif éprouvé sur SON téléphone n'était pas le bon

Mon premier jet recopiait `AuthScreen` — un `KeyboardAvoidingView` — dans
une brique partagée. C'était défendable : c'est le motif qui marche chez
lui. **Le relevé du source l'a démoli avant la livraison**, et la raison
vaut d'être retenue :

> Un `KeyboardAvoidingView` réduit le cadre, donc il rend le champ du bas
> **atteignable**. Quand le formulaire tient dans ce qui reste — cinq
> champs centrés, `AuthScreen` — on ne voit pas la différence. Sur neuf
> champs, ou sur dix-huit, il ne tient pas, et le champ qui vient de
> prendre le focus reste sous le clavier. **Le motif éprouvé ne corrigeait
> pas la plainte.**

Et ma brique l'annonçait quand même : « c'est ce qui permet à React Native
d'amener le champ actif ». Rien ne l'amène. **Documenter un comportement
qu'on n'a pas est pire que l'absence de documentation.**

#### DEUX MÉCANISMES, DEUX FORMES — et on ne les cumule JAMAIS

> **Ce qui est COLLÉ au bas de l'écran doit MONTER.** Une feuille, une
> barre de saisie de conversation, un formulaire court et centré : c'est le
> travail d'un `KeyboardAvoidingView`. `FeuilleBas`, `CommentsSheet`,
> `QuoteModal`, `ConversationScreen` et `AuthScreen` sont dans ce cas et ne
> changent pas.
>
> **Ce qui DÉFILE ne monte pas : c'est son CONTENU qui remonte.** Et c'est
> `automaticallyAdjustKeyboardInsets`, posé par `src/lib/clavier.js` sur
> les dix-sept conteneurs.

Ce que la propriété native fait de plus, et qui est tout le sujet
(`RCTScrollViewComponentView.mm:187-265`) :

1. elle pose l'inset **en coordonnées absolues de fenêtre**
   (`convertPoint:toView:nil`). Il n'y a donc RIEN à régler : les 69 px de
   la barre d'onglets, un en-tête, une zone sûre, une fenêtre modale sont
   pris en compte par construction. Un `KeyboardAvoidingView` ne tombe
   juste que parce que la barre d'onglets est un frère en flux — le jour où
   un écran passera sous la barre flottante du mode vidéo, il se tromperait
   de 69 px en silence ;
2. **elle DÉFILE jusqu'au champ actif**
   (`reactUpdateResponderOffsetForScrollView:`), en visant le rectangle du
   curseur, avec la durée et la courbe du clavier ;
3. elle garde le `contentInset.bottom` que l'écran s'est posé lui-même.

**Et le cumul compte DEUX FOIS**, prouvé par l'ordre des événements : le
natif mute `contentInset` **synchronement** dans le callback UIKit ; le
`KeyboardAvoidingView` passe par un événement **asynchrone** vers
JavaScript puis un `setState`. Le natif est donc toujours premier, il pose
l'inset sur la boîte d'AVANT, et **rien ne le recalcule** — un changement
de mise en page n'émet aucune notification de clavier. Résultat : un vide
défilable de la hauteur d'un clavier sous le dernier champ, pendant toute
la saisie. `verifier-feuilles` refuse qu'un fichier porte les deux.

#### CINQ conteneurs n'avaient même pas `keyboardShouldPersistTaps`

Dont **le fil**, où le panneau de commentaires s'ouvre EN LIGNE dans la
carte (`PostCard`, et non la feuille du fil vidéo). Sans cette propriété,
le premier appui sur « Envoyer », clavier ouvert, ne fait que refermer le
clavier. On appuie, « rien ne se passe », on recommence — sur la surface
d'écriture la plus utilisée de l'application. Les quatre autres :
l'administration, Mes publications, Confidentialité, le chantier.

Les deux propriétés voyagent donc ENSEMBLE, dans un objet qu'on étale
(`{...CLAVIER}`) : il se pose aussi bien sur un `ScrollView` que sur une
`FlatList`, ce qu'un composant enveloppant ne ferait pas sans ajouter une
vue dans l'arbre du fil.

#### « Suivant » n'allait nulle part — et trois claviers ne peuvent pas l'afficher

Les huit champs du formulaire client portaient `returnKeyType="next"` et
**aucun `onSubmitEditing`** : la touche affichait « Suivant » et ne faisait
que refermer le clavier. On la touche, le clavier tombe, et il faut viser
le champ suivant — celui que le clavier cachait justement.

> **Et un clavier `number-pad` ou `phone-pad` d'iOS n'a PAS de touche
> retour.** Le SIRET, le téléphone et le code postal ne peuvent donc pas
> enchaîner, quoi qu'on écrive. Leur `returnKeyType` a été retiré plutôt
> que laissé à mentir.

Le reste enchaîne, avec `blurOnSubmit={false}` — sans lui le clavier se
referme puis se rouvre, et la page saute entre les deux. Et la lecture de
la référence vit DANS le gestionnaire : le linter a refusé
`allerA(refTelephone)` appelé au rendu, et il avait raison.

### L'adresse d'un client se propose — et le piège qui a failli casser le SOS

`src/lib/adresse.js`, `src/components/ChampVille.js`, `npm run verifier-adresse`.

#### `type="address"` avait DÉJÀ un utilisateur, et c'était l'urgence

J'ai d'abord écrit que ce mode « existait depuis le premier jour et que
personne ne s'en servait ». **C'était faux, et la vérification l'a attrapé
avant la livraison** : l'écran **SOS** l'utilise, et il envoie
`lieu.latitude` / `lieu.longitude` DIRECTEMENT à la recherche d'artisans
disponibles. Ce chemin n'appelle pas `completerLieu()` — vérifié.

Mon premier jet filtrait les communes hors de `'address'`, parce qu'une
commune n'est pas une ligne d'adresse de facturation. Posé là, il aurait
laissé quelqu'un taper sa ville **sans aucune suggestion, donc sans
coordonnées, donc sans artisan** — à minuit, une fuite d'eau, et pas la
moindre erreur à l'écran.

> **D'où un TROISIÈME mode, et non un détournement du second :**
> `municipality` (des communes), `address` (tout ce qui SITUE un lieu, pour
> le SOS), `rue` (un numéro ou une rue, rien d'autre, pour une ligne
> d'adresse). Deux besoins qui se ressemblent ne sont pas le même besoin.

#### LA BASE ADRESSE NE RÉPOND JAMAIS « INTROUVABLE » — elle rend une AUTRE adresse

C'est le piège qui décide de toute la conception, et il est mesuré. Il
n'existe aucune « rue des Lilas » à Charleval. `q=4 rue des lilas
charleval` rend **« 4 Rue des Acacias 13350 Charleval »** — parfaitement
formée, sans erreur, sans signal. Le seul indicateur est le score : la MÊME
ligne vaut **0,954** quand la requête correspond et **0,590** quand c'est
un repli.

> **Conséquence, tenue par l'écran : on ne remplit JAMAIS un champ depuis
> `resultats[0]`.** Une suggestion se CHOISIT, et la liste l'affiche en
> ENTIER — on lit « Acacias », et on sait. Le jour où quelque chose
> remplira tout seul, il faudra un seuil de score, et dire quand il n'est
> pas atteint.

Et la commune écrite dans la requête peut être purement ignorée :
`q=2 bis rue victor hugo lambesc` rend Roubaix, Asnières et Lens — à plus
de 800 km. Là encore, le libellé entier le dit.

#### Le code postal d'une COMMUNE est le plus petit de la commune

Paris rend **75001**, Marseille **13001**, Lyon **69001**. Remplir le champ
« code postal » d'un client depuis une suggestion de commune donnerait donc
75001 à tous les Parisiens — une valeur bien formée, jamais signalée, et
fausse sur chaque facture. Le vrai code postal ne s'obtient que d'un numéro
ou d'une rue.

Deux autres pièges tombent avec celui-là : les **arrondissements**
remontent comme des communes (`q=lyon` rend une commune « Lyon 3e
Arrondissement »), et il y a **quatre** types et non trois — `locality`,
le lieu-dit, dont le nom n'a aucun rapport avec sa commune (`q=paris` rend
un lieu-dit « Paris » à Gonfaron). Un lieu-dit, chez les clients d'un
artisan, c'est fréquent.

#### Et `properties.name` ne veut pas dire la même chose selon le type

Pour un `housenumber` il vaut « 4 Rue des Acacias » — exactement ce qu'on
veut sur une facture. Pour une `municipality`, il vaut **le nom de la
commune**. Le poser sans regarder le type écrirait « Charleval » dans un
champ « rue ».

#### Ce que le champ garde, et ce que la liste montre

> **La LISTE montre l'adresse entière** — c'est ce qui permet de voir que
> la suggestion n'est pas ce qu'on a tapé. **Le CHAMP ne garde que la
> rue** : le code postal et la ville ont leurs propres cases, et les y
> laisser en double les imprimerait deux fois sur un devis.

Un appui remplit donc les trois, et le `||` de chaque case n'est pas
décoratif : une frappe libre ne rend que `affichage`, donc sans lui le code
postal déjà saisi s'effacerait sous les doigts de celui qui corrige sa rue.

#### La Base Adresse Nationale manquait à la liste des destinataires

Trouvé en cherchant ce que ce lot envoie dehors. La section « À qui vos
données sont transmises » nommait Supabase, Cloudinary et Anthropic — **pas
la Base Adresse**, que chaque champ de ville interroge depuis le premier
jour. Le lot l'a rendu plus net : c'est désormais l'adresse d'un CLIENT,
donc d'une personne qui n'a pas de compte et n'a rien accepté.

> Une section qui s'appelle « à qui vos données sont transmises » et qui
> oublie un destinataire ne vaut rien, **même quand ce destinataire est un
> service public français**. Elle dit maintenant ce qui part : le texte en
> cours de saisie, jamais le nom du client, jamais son téléphone, jamais le
> fait que ce soit un client.

#### Trois fois un contrôle a visé une PLACE au lieu d'une CHOSE

Les vingt-et-un sabotages ont trouvé trois trous, et les trois sont la même
faute :

1. **`/KeyboardAvoidingView/` trouvait la ligne d'`import`.** En
   remplaçant `<KeyboardAvoidingView>` par `<View>` à la main, la feuille
   ne montait plus du tout et le contrôle restait VERT. Il vise désormais
   la BALISE ;
2. **la Base Adresse cherchée dans TOUS les textes légaux** : la retirer de
   la section des destinataires laissait le contrôle vert, parce que la
   section du carnet la nomme aussi. Il vise désormais la section ;
3. idem pour « ce qui part ».

Et deux de mes SABOTAGES étaient faux — un motif qui ne correspondait à
rien, donc qui n'éprouvait rien. **Un essai qui échoue pour la mauvaise
raison ne vaut pas mieux qu'un essai qui passe pour la mauvaise raison**, et
il se corrige pareil : on vérifie que le défaut a bien été posé.

#### Vérifié, et comment

Les 42 contrôles, `npx expo export --platform ios` dont la **sortie** a été
lue (1 « Exported », 0 « Import stack », 16 Mo). Le contrôle a été éprouvé
**en cassant ce qu'il surveille** : **vingt-et-un défauts remis à la main,
les vingt-et-un refusés** après correction des trois ci-dessus — plus
l'essai inverse, qui vérifie qu'un commentaire nommant `FeuilleBas` ne fait
PAS rougir le contrôle.

Puis au navigateur, **sur la VRAIE base**, avec un compte professionnel
jetable supprimé dans la même session (0 restant, base revenue à 13 comptes
/ 7 fiches / 20 publications / 2 chantiers / **1 client — celui du
propriétaire, intact**) :

| | relevé |
|---|---|
| la Base Adresse interrogée | **200**, 1 appel |
| les suggestions | « 4 Rue des Acacias 13350 Charleval » et une autre à 08000 |
| la rangée d'une suggestion | **356 × 50** — au-dessus des 44 points |
| après un appui : la rue | **« 4 Rue des Acacias »**, sans le code postal ni la ville |
| …le code postal | **13350** |
| …la ville | **Charleval** |
| enregistrement | `POST /rest/v1/clients → 201` |
| **après rechargement complet** | les trois cases reviennent de la BASE |

#### VÉRIFIÉ SUR L'IPHONE le 11/10/2026

Par le propriétaire, le soir même : **« j'ai testé sur mon iPhone et ça
marche très bien »**.

C'est la seule preuve qui comptait pour ce lot, et il faut mesurer ce
qu'elle vaut : **rien de la gestion du clavier ne se vérifie dans ce
conteneur.** `react-native-web` ne rend aucun clavier,
`KeyboardAvoidingView` y est un composant inerte, et
`automaticallyAdjustKeyboardInsets` y est jetée par liste blanche — sans
avertissement, sans casse, et sans effet. Les 42 contrôles et les captures
ne disaient donc qu'une chose : le remaniement n'a rien cassé.

> **Et le motif retenu n'était PAS celui qui avait fait ses preuves chez
> lui.** `AuthScreen` marchait avec un `KeyboardAvoidingView` ; j'ai livré
> l'autre mécanisme, sur la foi d'une lecture du source de React Native et
> contre le seul motif éprouvé sur son téléphone. C'était le pari du lot, et
> son iPhone vient de le trancher.

**Ce qui reste à surveiller, et qui n'est pas couvert par cette phrase :**

- il a essayé ce qu'il avait sous la main, pas les **dix-sept** conteneurs.
  « Modifier mon profil » et ses dix-huit champs, le mot de confirmation de
  suppression de compte et le commentaire écrit dans le fil n'ont pas été
  nommés ;
- **le cas « champ 3 → champ 9, clavier DÉJÀ ouvert »** reste ouvert : le
  défilement natif ne vit que dans `_keyboardWillChangeFrame:`, et passer
  d'un champ à l'autre sans refermer le clavier n'émet aucune notification.
  Ce qui prend alors le relais est le recadrage d'UIKit, qui ne s'établit
  pas depuis `node_modules`. Si le défaut réapparaît sous cette forme
  précise, la parade est un appel à la main à
  `scrollResponderScrollNativeHandleToKeyboard` sur `onFocus` — **et surtout
  pas un `KeyboardAvoidingView` par-dessus**, qui doublerait l'inset.

#### Ce qui n'a PAS été vérifié

- **Le mandataire du conteneur a coupé la Base Adresse plusieurs fois**
  pendant ce lot (`ws_closed_mid_exchange`, jusqu'à 5 échecs d'affilée). Un
  échec isolé de `verifier-adresse` n'est toujours pas un défaut du code.
  Et un essai au navigateur doit **attendre la chose, pas un délai** : à
  travers le mandataire, la réponse met parfois plus de quatre secondes
  alors qu'elle répond 200.
- **Le champ « Ville du chantier » de l'écran Publier est un `<Field>` nu**,
  pas un `ChampVille` : il ne propose rien, alors que six autres écrans le
  font. Trouvé en relevant les surfaces de saisie, pas corrigé ici — c'est
  le chemin de la publication, et il mérite son propre lot.

### Se déconnecter, c'est REPARTIR DE ZÉRO (17/10/2026)

`App.js`, `npm run verifier-sortie`. Signalé par le propriétaire sur son
iPhone : il crée un second compte pro pour essayer le SIRET, s'en
déconnecte, revient sur son compte principal — le seul administrateur — et
« Administration » a disparu de son profil.

La cause : on ne demande « suis-je administrateur ? » qu'une fois par
session (`adminDemande`), et `deconnexion()` ne remettait pas ce drapeau à
zéro. Elle vidait **vingt-cinq** états à la main ; OpusApp en compte
**quatre-vingt-dix**. En les comparant un par un, pire que le bouton :

- **le carnet de clients** du compte d'avant restait en mémoire, et il ne se
  recharge que s'il est « vide » : le compte suivant voyait les noms,
  numéros et adresses des clients d'un autre ;
- les demandes reçues s'affichaient le temps du rechargement ;
- un brouillon de publication (photos, ville) passait au compte suivant.

La base n'a rien laissé passer ; c'est l'écran qui montrait ce qu'il avait
gardé.

> **Une liste écrite à la main oublie toujours le prochain état.** `App.js`
> donne à OpusApp une CLÉ qui change à chaque sortie : React démonte et
> remonte le composant entier — états, références, abonnements. C'est une
> application qu'on relance, sans l'animation d'ouverture.

Deux pièges trouvés en le faisant :

1. **`onPress={deconnexion}` passe l'ÉVÉNEMENT d'appui en premier
   argument.** Avec un paramètre `message`, cet objet devenait le texte du
   bandeau de l'instance suivante. D'où `() => deconnexion()` et une garde
   `typeof message === 'string'`.
2. **Le bandeau n'existait que dans l'application connectée.** « Votre
   compte a été supprimé » — le seul message adressé à quelqu'un de
   déconnecté — était écrit, annoncé à VoiceOver, et **jamais affiché**,
   depuis le premier jour. Il passe désormais d'une instance à l'autre
   (`messageInitial`) et l'écran d'accueil sait l'afficher.

**Vérifié** : 13 défauts remis à la main, les 13 refusés par le contrôle ;
au navigateur, un filtre posé avant la déconnexion a disparu après, et le
bandeau de suppression s'affiche. **Et l'ancienne version, rejouée avec le
même essai, échoue aux trois points** — le filtre survivait, le bandeau ne
se voyait pas. **Pas vérifié** : le bouton « Administration » lui-même
après un changement de compte, qui demande le seul compte administrateur
de la vraie base — c'est au propriétaire, sur son iPhone.

### Les saccades pendant l'ÉLAN du fil (17/10/2026)

`npm run verifier-fil` (sections 6 à 9). Le build « preview », qui tourne à
la vraie vitesse, les a confirmées sur l'iPhone 16 du propriétaire : ce
n'était pas le mode développement. Et son indice a tout dit : « en gardant
le doigt sur l'écran, ça ne saccade pas ». Le doigt posé avance lentement ;
l'élan traverse plusieurs écrans par seconde, donc monte plusieurs cartes à
la file — et l'élan est animé par le MÊME fil principal qui monte les cartes.

Établi par la lecture du code natif (expo-image, SDWebImage 5.21.7,
expo-video, React Native 0.86) et mesuré au navigateur, jamais sur l'iPhone :

1. **expo-image réduit chaque photo sur le fil principal**
   (`UIGraphicsImageRenderer`), et quand l'image est déjà en mémoire, EN
   LIGNE, pendant le montage de la carte. Aucune copie réduite n'est gardée :
   chaque remontage recommence.
2. **La liste montait 11 à 14 cartes pendant chaque élan**, trois par bloc —
   et un `gap` dans le conteneur laissait des trous entre les cellules
   mesurées : le fenêtrage tombait dedans et remontait des cartes DÉJÀ
   DÉPASSÉES, à contresens. Rejoué avec le vrai code de
   `@react-native/virtualized-lists`.
3. **Les deux lecteurs vidéo étaient détruits puis recréés à chaque passage**
   (une `VideoView` crée un AVPlayerViewController à sa naissance).

> **Une liste ne s'espace JAMAIS par un `gap` dans `contentContainerStyle`.**
> L'espace va DANS la cellule : `ItemSeparatorComponent`, déclaré au niveau
> du module (une fonction fléchée serait un type neuf à chaque rendu). Le
> contrôle le vérifie pour TOUTES les listes du projet.

Ce qui a été fait, et ce qu'on a écarté :

- `maxToRenderPerBatch={1}`, `updateCellsBatchingPeriod={50}` : une carte
  par bloc. **`windowSize` reste à 5** — une fenêtre plus large ne réduit
  pas les montages d'un fil long, et retient plus d'images entières ;
- **`pleineResolution`** (`Media` → `Carrousel` → `PostCard` seulement) :
  `allowDownscaling={false}` sur **iPhone seulement** — sur Android, Glide
  réduit hors du fil principal. La puce graphique met l'image à l'échelle.
  **`enforceEarlyResizing` est écarté** : sa miniature TIENT dans le cadre,
  donc une photo verticale en `cover` serait agrandie de 42 %, floue ;
- **le lecteur vidéo naît au REPOS** : un compteur d'arrêts (`repos`, dans
  `HomeScreen`) monte quand les `onScroll` cessent depuis 200 ms ; une carte
  vidéo n'arme son lecteur qu'au premier arrêt qui suit son montage, et ne
  le désarme jamais — sinon la vidéo repartirait du début à chaque passage.
  En attendant, l'affiche Cloudinary, ou un fond sombre pour une vidéo
  rangée chez Supabase ;
- **`estVideo` prenait la vignette d'une vidéo pour une vidéo** (le chemin
  `/video/upload/` reste dans l'adresse du JPEG) : la grille du portfolio,
  les chantiers et les conseils ouvraient un lecteur sur une image. Une
  extension d'image l'emporte désormais (`src/lib/types-media.js`, qui
  n'importe que `cloudinary-adresses.js`, pour qu'un contrôle le FASSE
  TOURNER).

**Écartés pour l'instant, avec leur raison** : les dégradés
d'expo-linear-gradient sont dessinés par le PROCESSEUR sur le fil principal
(`LinearGradientLayer.swift`) — le voile de chaque photo et les 7
publications « dégradé » de démonstration de la vraie base. React Native 0.86
sait les confier à la puce graphique (`experimental_backgroundImage`), mais
l'API est expérimentale et ne se juge que sur l'iPhone : c'est le lot suivant
s'il reste des saccades. Les rappels instables d'OpusApp : **mesuré 0 rendu
pendant le défilement**, ce n'est pas la cause.

#### L'instrument — posé, puis retiré sans avoir servi

Un compteur d'images perdues (un rappel Reanimated à chaque image, sur le fil
principal) a vécu le temps d'un build « preview », allumé par une variable
de `eas.json`. Le propriétaire a jugé au doigt avant de le lire, et le verdict
était sans appel : il a été **retiré le même jour** — composant, ligne du
fil, variable et section du contrôle.

> **Un instrument de diagnostic oublié finit dans la version publiée.** Il
> se retire dans le commit qui clôt le diagnostic, pas « plus tard ». Si un
> jour il faut remesurer, il se reconstruit en dix minutes — il est dans
> l'historique (commit a08d751).

#### Vérifié, et comment

`verifier-fil` éprouvé en cassant ce qu'il surveille : **33 défauts remis à
la main, les 33 refusés, chacun par la bonne vérification** — dont l'auto-
épreuve (le balayage du vrai fenêtrage DOIT voir un trou de 10 pt). Les 46
contrôles, les paquets iOS et Android lus. Au navigateur, avant et après sur
les mêmes données gonflées (20 publications, vraies photos, deux WebM) :

| | avant | après |
|---|---|---|
| mise en page, 18 publications | — | **identique au pixel** |
| conversation de 4 bulles | — | **identique** |
| lecteurs `<video>` nés PENDANT le mouvement | 2 + 2 | **0 + 0** |
| arrêt sur une vidéo : à l'instant / 1 s après | 2 / 2 | **0 / 2** |

**VÉRIFIÉ SUR L'IPHONE 16 le 17/10/2026**, en build « preview », par le
propriétaire : « ça marche très bien, plus de saccades, les vidéos démarrent
quand on est dessus, tout fonctionne très bien ». Les dégradés n'ont donc pas
eu besoin d'être touchés ; ils restent le premier suspect si une saccade
revient.

**Ce qui n'est PAS vérifié** : aucun chiffre — le compteur n'a pas été lu,
c'est un jugement au doigt, et c'est celui qui compte. La **netteté** des
photos mises à l'échelle par la puce graphique est **confirmée le même jour**
par le propriétaire : « les photos sont toujours aussi nettes ». Et la vidéo d'essai déborde de son cadre au NAVIGATEUR — avant
comme après, c'est le lecteur web.

#### Les restes du diagnostic — la visionneuse et les vignettes (17/10/2026)

Deux défauts relevés pendant le diagnostic, et un troisième trouvé en les
corrigeant. Les trois créaient des lecteurs vidéo que personne ne regardait.

1. **La visionneuse plein écran montait DIX pages d'un coup** — sa liste
   n'avait aucun réglage. Elle monte désormais trois pages au plus
   (`initialNumToRender={1}`, `windowSize={3}`), et une vidéo n'y crée son
   lecteur qu'au REPOS, par le même compteur d'arrêts que le fil.
2. **La grille du portfolio créait un lecteur par vidéo sans aperçu.**
   `apercuDe()` ne rend une image que pour une vidéo Cloudinary ; pour une
   vidéo rangée chez Supabase, il rend la vidéo elle-même. Mesuré sur la
   vraie base : **2 vidéos de portfolio sur 58 médias** sont dans ce cas.
   Cinq écrans faisaient la même chose (grille, gestion du portfolio, bande
   des chantiers, conseils, « Mes publications »).

   > **Une vignette passe par `src/components/Vignette.js`, jamais par
   > `<Media media={apercuDe(…)}>`.** Elle fige le compteur d'arrêts : le
   > lecteur ne naît jamais, la case montre un fond sombre et le triangle de
   > lecture. `verifier-fil` refuse l'autre forme.
3. **Cinq listes déclaraient leur séparateur en fonction fléchée** — un type
   neuf à chaque rendu, donc tous les séparateurs démontés et remontés. Le
   contrôle couvre désormais TOUTES les listes du projet, pas seulement le
   fil et la conversation.

Mesuré au navigateur, avant et après, sur un portfolio de démonstration
gonflé à dix réalisations dont six vidéos sans aperçu :

| | avant | après |
|---|---|---|
| grille des réalisations | 6 lecteurs | **0** |
| visionneuse, à l'ouverture | 12 lecteurs | **0** |
| …au repos | 12 | **1** |
| pages montées | 10 | **2** |

Contrôles éprouvés en cassant : **seize défauts remis à la main, les seize
refusés**. **Pas vérifié** : le glissement de la visionneuse au doigt sur
l'iPhone, et le délai de démarrage d'une vidéo après qu'on s'y est posé.

### Mon entreprise pour les devis — lot 0a (18/10/2026)

Section 46 de `schema.sql`, `src/lib/emetteur.js`,
`src/components/MonEntreprise.js`, `npm run verifier-emetteur`. Premier lot
du module devis (`docs/PLAN-DEVIS.md`) : **ce que l'entreprise doit porter
sur chaque devis pour qu'il soit légal**, posé AVANT qu'un seul devis
n'existe. Aucun devis ne s'émet encore.

#### Ce qui est posé

- **Trois tables PRIVÉES** : `emetteur` (une ligne par entreprise),
  `emetteur_assurances` (une LISTE, parce qu'une entreprise peut avoir une
  décennale et une RC pro chez deux assureurs) et `tarifs_pro` (les frais de
  déplacement du devis). `est_mon_entreprise()` des deux côtés, aucune
  politique `anon`, et `revoke all … from anon` en plus : la leçon des
  sections 18.2 et 41.
- **L'identité ne se ressaisit pas** : raison sociale, SIRET, adresse et
  n° de TVA se LISENT dans `entreprise_registre` (section 45). Deux écritures
  du même objet finissent par diverger.
- **`emetteur_incomplet(p_pro) returns text[]`**, 21 motifs en
  `'cle: phrase'`. Ceux qui ne valent que pour un particulier portent le
  préfixe `conso_` : le lot 2 filtrera selon le destinataire sans réécrire la
  règle. **OP011** pour qui demande la fiche d'un autre. Le miroir JS
  (`MOTIFS`) est identique à l'octet, et le contrôle le compare.
- **Une seule fenêtre « Mon entreprise »**, plein écran, ouverte par deux
  portes (le profil et « Modifier mon profil »). Elle remplace
  `FeuilleEntreprise.js` : jamais deux écrans du même nom, et une feuille du
  bas ne porte pas vingt champs sans enfermer le clavier (04/10).

#### Les décisions du propriétaire, le 18/10

| question | réponse |
|---|---|
| qui peut lire les prix d'un autre artisan (`DONNEES-DES-ARTISANS.md` §5.2) | **un engagement écrit** : aucun écran ne les montre, et l'éditeur s'engage dans les CGU à ne pas les lire par l'éditeur SQL. Un engagement, pas une impossibilité : le propriétaire d'un projet Supabase peut toujours lire sa base |
| le libellé quand on ne facture pas le déplacement | **« Déplacement offert »** |
| les règles plus strictes que la loi | **une seule : relire le SIRET chaque année** (motif `entreprise_ancienne`), présentée comme un choix d'Opus |
| les tarifs du SOS | **juste après, dans un lot à part** |
| les négoces | **attendre**, en le sachant |

#### Un tarif ne vit jamais dans `emetteur`

**Une règle RLS filtre des LIGNES, jamais des COLONNES** (section 18). Or un
tarif est fait pour devenir public un jour — l'arrêté du 24/01/2017 (art. 3)
demande d'afficher ses tarifs sur ses pages en ligne. `tarifs_pro` est donc
sa propre table, privée aujourd'hui, publique **par ligne** demain. Rangé
dans `emetteur`, le premier tarif publié aurait ouvert toute la fiche.

#### La garantie « tarifs privés » ne tenait qu'au NOM d'une fonction

Trouvé par un sabotage. Le contrôle refusait qu'une fonction `admin_*` lise
les tarifs. Une fonction `security definer` sous un autre nom, une vue, ou
une fonction Edge munie de la clé de service les lisait **sans que rien ne
rougisse**.

> **Un contrôle qui vise un NOM garde une porte, pas la pièce.**
> `verifier-emetteur` et `verifier-legal` tiennent désormais la propriété :
> une liste FERMÉE de fonctions a le droit de nommer ces trois tables
> (`tient_l_emetteur`, `tient_l_assurance`, `tient_les_tarifs`,
> `emetteur_incomplet`, `mes_donnees`), aucune n'est `security definer`,
> aucune vue ne les nomme, aucun fichier de `supabase/functions` non plus. Et
> le cas 26 bis de l'essai relève le catalogue d'une base rejouée.

#### `not x` vaut `null` quand `x` est `null` — et la fiche ne réclamait rien

`identite` testait `not n.ei`. Pour une identité ouverte par
l'administration (SIREN et SIRET seuls), la nature est inconnue : `not null`
vaut `null`, la condition est fausse, et la fiche ne réclamait **aucun
nom**. Aucune erreur, juste un motif absent.

> **En SQL, une condition sur une valeur qui peut manquer s'écrit
> `is not true` / `is true`**, jamais `not x`. Même forme pour OP011, et dans
> le miroir JS.

#### Opus ne compose aucune mention, et il dit « pour un particulier »

Les relectures de droit ont trouvé quatre phrases qui disaient l'inverse de
la loi :

| texte | ce qu'il dit vraiment | ce que faisait le code |
|---|---|---|
| R. 123-237 | le lieu du siège n'est dû sur tout devis que par une entreprise **au RCS** | il le réclamait à tous |
| R. 123-238 | le capital n'est dû que par une **SARL ou une société par actions** | il le réclamait à toute la catégorie 5, SNC comprises |
| L. 243-2 | l'attestation de décennale est due **quel que soit le client** | il la disait due « pour un particulier » |
| R. 111-2 | des informations à **communiquer** au client | « l'écrire sur le devis » |

> **Une obligation du code de la consommation se dit « pour un particulier »,
> et un choix d'Opus se dit comme un choix.** L'aperçu de l'en-tête marque
> « [pour un particulier : …] » ce qu'un devis à un professionnel n'a pas à
> porter. Un `[à compléter]` sur chaque devis aurait fait croire à un
> artisan qui ne travaille qu'avec des professionnels qu'il lui manque
> quelque chose.

#### Un `0` n'est pas un vide

« Je ne facture pas de déplacement » et « je n'ai rien répondu » ne se
distinguent pas dans un champ vide. D'où :

- **seul l'interrupteur écrit `0`** (« Déplacement offert ») ;
- **un `0` tapé est refusé**, par le formulaire et par la base
  (`tarif_frais_zero_check`), avec une phrase qui dit quoi toucher ;
- **aucune base ne vide un texte en silence** : `0` plus des conditions
  écrites est refusé, pas « nettoyé ».

Et l'essai sur la vraie base a montré un défaut de plus : **un artisan qui
enregistrait sa fiche sans rien dire de ses frais créait une ligne de tarifs
VIDE** (`POST /rest/v1/tarifs_pro → 201`). Une ligne vide ne coûte rien
aujourd'hui, mais le jour où les tarifs deviendront publics par ligne, elle
sera un tarif « publié » qui ne dit rien. **Une ligne vide ne s'écrit plus**
(`MonEntreprise.enregistrer`) ; une ligne qui EXISTE se met à jour même vers
rien, et c'est ainsi qu'on retire ses frais.

#### L'orange de signature ne fait pas un filet sur le fond

Le bloc « Il manque … » portait un filet `C.accent`. Un filet est un élément
graphique : il lui faut **3 : 1**. Mesuré au navigateur : **2,76** sur le fond
de l'application. En `C.accentTexte` : **4,52**. C'est la règle du lot 5,
appliquée à un trait au lieu d'un texte.

#### Les dates appartiennent à la BASE

`regime_tva_declare_le`, `modifie_le` et la date de création d'une assurance
sont posées par les déclencheurs, par `clock_timestamp()`. Vérifié sur la
vraie base : des dates de 1999 et de 2001 envoyées par le client sont
ignorées. Renvoyer la fiche entière avec le MÊME régime ne déplace pas la
date de déclaration ; changer de régime en pose une nouvelle. Une date que le
téléphone peut écrire ne prouve rien — et celle-là s'imprimera un jour sur
une facture.

#### Une migration se PROUVE par empreinte, pas par lecture

La vraie base a reçu la section 46 sans un seul ordre qui commence par `drop`
ou `delete` : contraintes et politiques créées sous condition dans des blocs
`do`, texte envoyé sans commentaires (par un découpeur qui respecte les
chaînes `'…'`, `E'…'`, les `$tag$` et les commentaires imbriqués).

> **L'équivalence ne se lit pas, elle se mesure** : une empreinte normalisée
> du catalogue (fonctions, contraintes, politiques, déclencheurs, colonnes,
> droits, index), comparée entre la vraie base et une base neuve rejouée.
> Deux écarts, tous deux connus et sans effet : PostgreSQL 17 ajoute le droit
> `m` (MAINTAIN) aux droits de table, et le connecteur, qui passe par du
> JSON, transforme l'écriture `\u00a0` (barre oblique inverse, u, 00a0) en vrai
> caractère U+00A0 — équivalent dans une expression régulière, vérifié en
> l'exécutant.

#### `\b` ne voit pas une lettre accentuée — et un contrôle était aveugle

`verifier-etats` cherchait le mot interdit par `/v[ée]rifi[ée]e?s?\b/i`.
Mesuré : `.test('le badge « vérifié »')` rend **`false`**. Pour JavaScript,
« é » n'est pas une lettre de mot, donc il n'y a pas de frontière après lui,
et le contrôle n'a **jamais** vu le mot qu'il devait refuser.

> **Dans un projet écrit en français, une frontière de mot se pose à la
> main** — `(?![\p{L}_])` avec le drapeau `u` —, jamais par `\b`. Et un
> contrôle de vocabulaire s'éprouve en lui donnant le mot interdit.

#### L'index git est PARTAGÉ — et un fichier supprimé y reste

Deux leçons du même fichier, `FeuilleEntreprise.js`.

1. **Un commit lancé sans chemins emporte ce qu'un AUTRE travail a mis dans
   l'index.** Le commit de documentation `ff4f655` a embarqué un
   `git rm --cached` laissé là : sur `origin`, `ProfilEditScreen` importait
   un fichier absent, et le dépôt ne se construisait plus. Réparé par
   `67cbf2a`. **On commite avec des chemins nommés, un par un.**
2. **Un fichier effacé du disque mais pas de l'index fait PLANTER quatre
   contrôles** : ils listent les fichiers par `git ls-files`, puis les
   ouvrent. `npm run verifier` l'a dit — « N'A PAS PU SE LANCER », pas
   « ✘ ». C'est exactement ce pourquoi il distingue les deux depuis le
   lot 8. Une suppression passe par `git rm`.

#### Vérifié, et comment

`schema.sql` rejoué deux fois sur une base neuve, les **48 cas** de
`supabase/essais-section-46.sql`, les **47 contrôles**, le linter (32
problèmes, tous antérieurs), les paquets iOS et Android dont la **sortie** a
été lue. La dernière série de sabotages : **31 défauts remis à la main, les
31 refusés par la bonne vérification**. Les relectures ont été REPRODUITES
sur l'arbre d'avant chaque correction : sept défauts d'écran sur huit, en
démonstration, avant ; huit sur huit corrects après.

Puis sur la VRAIE base, migration appliquée, avec deux comptes pro et un
compte particulier jetables (preuve `essai` posée pour leur adresse exacte,
`enregistrer_vues` neutralisé), supprimés par le chemin de l'application :

| | résultat |
|---|---|
| A, fiche vide | **11 motifs** |
| A enregistre sa fiche, ses frais, une décennale | 201 ×3, **1 motif restant** (le médiateur) |
| dates envoyées par le client (1999, 2001) | **ignorées** |
| « 0 » plus des conditions | **400 · `tarif_frais_zero_check`** |
| un nom d'entrepreneur individuel réduit à « EI » | **400 · `emetteur_denomination_ei_check`** |
| un médiateur sans adresse ; le RCS sans greffe | **400** ×2 |
| B lit la fiche, les assurances, les tarifs de A | **`[]`** ×3 |
| B écrit au nom de A, ou y déplace sa propre fiche | **403** ×4 |
| B modifie ou supprime chez A | 204, **0 ligne** : la fiche de A est intacte |
| B demande ce qui manque à A ; le particulier demande le sien | **OP011** ×2 |
| un visiteur sans compte | **401**, tables et fonction |
| l'export RGPD de B | **rien de A** |
| **au navigateur** : après enregistrement | « Oui : vos informations d'entreprise sont complètes » |
| …après rechargement complet | idem, relu de la base |
| l'aperçu | « Déplacement offert », le médiateur avec son adresse, « répertoire Sirene (INSEE) … consultée le 18/10/2026 » |
| « registre » hors RCS/RNE · « vérifi » | **0** · **0** |
| cibles sous 44 points en édition | **0** |
| une attestation PDF | envoyée dans `documents` (200), lien signé (200) |
| le particulier | aucune rangée « Mon entreprise », **0 appel** |

Base revenue à 15 comptes / 8 fiches / 21 publications / 1 entreprise /
1 client, et **0** fiche émetteur, assurance ou tarif. Deux preuves `essai`
restent, expirées et inutilisables : le connecteur refuse un `delete`.

**ESSAYÉ SUR L'IPHONE le 19/10/2026**, par le propriétaire, **dans Expo
Go** : « tout fonctionne très bien ». Sans détailler les cinq points (le
clavier sous une vingtaine de champs, la virgule du pavé décimal, la
Photothèque et l'Appareil photo pour l'attestation, la croix clavier
ouvert, la liste des médiateurs au pouce) ; Expo Go convient ici, le lot
n'ajoute aucun module natif.

> **L'icône Opus de son iPhone ne montrait AUCUN changement, et c'était
> attendu** : c'est la version « preview » du 17/10, dont le code est figé
> à la construction. Les profils `development` et `preview` portent la
> même identité (`com.opusproject.app`), donc installer l'une remplace
> l'autre sans prévenir. Avant de conclure « ça ne marche pas sur le
> téléphone », demander QUELLE application il a ouverte : la version de
> développement s'ouvre sur une page de lancement, la « preview »
> directement sur Opus.
>
> **Ce n'est plus vrai depuis le 26/11/2026 (étape 2c-0)** : le build de
> développement s'appelle « Opus Dev » (`com.opusproject.app.dev`, icône
> noire « DEV ») et une « preview » s'appellera « Opus »
> (`com.opusproject.app`, icône orange). Les deux vivent côte à côte ;
> installer l'une ne remplace plus l'autre. La question reste la bonne,
> elle se pose maintenant au NOM sous l'icône.

**Ce qui n'a PAS été vérifié** : le chemin « nom d'entrepreneur individuel » n'a été
éprouvé que par l'API. La démonstration ne montre ni l'adresse du siège ni
le motif d'un an. Et **aucun vrai artisan n'a encore rempli sa fiche** — le
frère la remplira lui-même, après la remise de son compte et ses propres
CGU.

#### Ce qui reste ouvert

Dans `docs/A-FAIRE.md`, « Après le lot 0a » : les tarifs du SOS (le lot
suivant ; une fiche SOS à 0 € affiche encore « 0 – 0 € »), trois points à
faire relire par un juriste (R. 123-237 face au RNE, les coopératives et
l'EIRL, la phrase L. 243-2 du plan), l'adresse du siège à ranger dans la
preuve, l'artisan au régime réel sans n° de TVA transmis, les attestations
remplacées qui restent dans `documents`, et la liste des médiateurs à
relever chaque année.

### Les erreurs de l'assistant arrivaient en anglais (18/10/2026)

`supabase/functions/ai/index.ts`, `src/lib/ai.js`,
`messageDeFonctionEdge()` dans `src/lib/erreurs.js`, contrôlés par
`verifier-agent` et `verifier-etats`.

#### Le défaut, reproduit avant d'être corrigé

`supabase.functions.invoke` transforme toute réponse non-2xx en
`FunctionsHttpError`, dont le message est « Edge Function returned a non-2xx
status code », et **il ne lit pas le corps**. La fonction `ai` rendait
pourtant ses refus en français, mais avec un statut d'erreur : 401 (pas
connecté), 429 (limite du jour), 422 (refus du modèle), 502 (réponse
illisible). Mesuré avec le vrai paquet `functions-js` du projet, sur la
vraie fonction, sans compte (donc sans rien payer) :

| | ce que la fonction rendait | ce que l'application affichait |
|---|---|---|
| corps | « L'assistant n'est accessible qu'une fois connecté. » | **« Edge Function returned a non-2xx status code »** |

Trois écrans affichent `e.message` tel quel : améliorer un texte, le résumé
des avis, la recherche de l'assistant. La page du chantier, elle, passait
par `messageClair()` et annonçait « le service d'Opus n'a pas répondu
correctement » — une **panne** là où il n'y avait qu'une **limite**. Et la
présentation assistée disait toujours « pas joignable ».

> **C'était la règle déjà écrite pour la fonction `siret`** (« toutes les
> issues partent en HTTP 200 »), et elle n'avait pas été appliquée à `ai`.
> Une règle écrite pour UNE fonction ne protège pas la suivante.

#### La correction, des DEUX côtés

1. **La fonction** : ce qui concerne la personne sort en 200 avec
   `{ error }` (`issue()`). Seule une panne d'Opus — secret absent, journal
   injoignable, compte Anthropic — garde un statut d'erreur.
2. **L'application lit le corps quand même** (`messageDeFonctionEdge`) :
   la phrase du serveur si elle existe ; pour un 401 sans phrase, la
   session ; sinon `messageClair()`. Toute erreur sortie de
   `callAiFunction` est une `ErreurAssistant`, déjà en français, que
   `messageClair()` rend telle quelle.

> **Les deux, et pas l'un ou l'autre.** Le côté application a été éprouvé
> sur la fonction ENCORE en version 9 : la phrase française arrivait déjà.
> Une fonction pas encore redéployée, ou une version de l'application en
> retard, ne remet donc pas l'anglais à l'écran. Et la **passerelle** de
> Supabase refuse un jeton invalide avant que la fonction ne tourne, en
> anglais (`{"code":"UNAUTHORIZED_LEGACY_JWT","message":"Invalid JWT"}`,
> relevé tel quel) : aucune modification de la fonction ne l'aurait
> attrapé, seul le côté application le traduit (« votre session a
> expiré »).

#### Deux défauts du journal, trouvés sur le même chemin

- **Un refus du MODÈLE restait noté `ok`**, avec zéro jeton : `aRefuse`
  sortait sans appeler `noter`, et la ligne gardait sa valeur par défaut.
  C'est le défaut du 07/10 (« un refus s'inscrivait `ok` ») par une autre
  porte.
- **Une réponse illisible était notée `ok` AVANT d'être lue.**

Les deux passent par `refuser(texte, entree, sortie)` : l'échec est noté
`erreur`, **avec les jetons réellement payés**. Et `ok` ne s'écrit plus
qu'une fois la réponse LUE, dans les cinq actions.

#### Ce que l'application lit maintenant, elle l'aurait affiché

Le repli de `messageLisible` recopiait l'erreur brute d'Anthropic entre
parenthèses — « (Connection error.) ». Invisible tant que l'application ne
lisait pas le corps ; depuis qu'elle le lit, ce serait de l'anglais à
l'écran. Retiré de la phrase : le détail est déjà dans les journaux
Supabase.

> **Réparer la lecture d'un canal rend visible tout ce qui y passait
> déjà.** Avant de brancher un lecteur sur un texte que personne ne
> lisait, relire ce texte.

#### Vérifié, et comment

`verifier-agent` et `verifier-etats` FONT TOURNER la traduction sur les
vraies classes de `functions-js` et de vraies `Response` (dont le corps
exact de la passerelle) ; **onze défauts remis à la main, les onze
refusés**. Les 47 contrôles, le linter (32, tous antérieurs), les paquets
iOS et Android lus. Le compilateur TypeScript rend les mêmes dix erreurs
d'environnement (Deno, modules `npm:`) avant et après.

La fonction déployée en **version 10**, `verify_jwt` inchangé, puis relue :
**identique au dépôt octet pour octet** (même empreinte SHA-256). Sur la
vraie base, avec un compte particulier jetable supprimé par le chemin de
l'application :

| | résultat |
|---|---|
| sans compte | **200**, « L'assistant n'est accessible qu'une fois connecté » |
| un jeton invalide (passerelle) | 401 en anglais → **« Votre session a expiré »** à l'écran |
| un récit à une seule étape | **200** et sa phrase ; au journal **`erreur`, 0 jeton** |
| améliorer un texte | **200**, trois propositions ; au journal **`ok`, 1 337 / 153 jetons** |
| après le ménage | reconnexion refusée, 0 compte jetable, base revenue à 15 / 8 / 21 |

**Ce qui n'a PAS été vérifié** : la limite du jour pour de vrai (il
faudrait soixante appels payants) ; un refus du modèle et une réponse
illisible ne se provoquent pas à la demande — ces deux chemins ne sont
tenus que par le contrôle. Et rien sur l'iPhone.

### « La clé Anthropic est refusée » — la clé avait expiré (25-26/11/2026)

L'assistant d'Opus affichait « La clé Anthropic est refusée » (le texte de
`messageLisible()`, `supabase/functions/ai/index.ts`). **Rien ne changeait
dans l'application** : la clé ne vit que dans les secrets de Supabase, et
tout s'est réglé dans le navigateur, sans `git pull`, sans reconstruction,
sans redéploiement.

| | ce qui s'est passé |
|---|---|
| 25/11 au soir | quatre appels, quatre refus d'Anthropic, **401 « invalid x-api-key »** (journaux de la fonction `ai`) ; au `journal_ia`, quatre lignes `erreur` sans jetons |
| la cause | relevée par le propriétaire sur `platform.claude.com/settings/keys` : l'ancienne clé était **EXPIRÉE**. Le crédit n'était pas en cause (il n'était pas épuisé) |
| 26/11, 19 h 54 (heure de Paris) | une première clé neuve collée dans Supabase → Edge Functions → Secrets → `ANTHROPIC_API_KEY` |
| 19 h 58 à 20 h 00 | **refusée elle aussi** : six 401 « invalid x-api-key » (cinq « ameliorer », un « recit » au `journal_ia`), à 19 h 58 min 37, 58 min 50, 58 min 58, 19 h 59 min 54, 20 h 00 min 02 et 20 h 00 min 24, dont **trois APRÈS un redémarrage de la fonction** à 19 h 59 (« shutdown » à 19 h 59 min 52, « booted » à 19 h 59 min 54) ; et le premier vient déjà d'un exemplaire démarré à 19 h 58 min 37, après le collage de 19 h 54 — ce n'était donc pas un délai de prise en compte. Cause **non établie**. Le plus probable : un collage de travers. Une « Portée » laissée vide aurait rendu, d'après la documentation d'Anthropic, un **400** `invalid_request_error` (« This API key is not scoped to a workspace… »), pas le 401 des journaux |
| 20 h 06 | une seconde clé, créée avec **Portée = Default Workspace** et **expiration « Never »**, collée dans un champ VIDÉ d'abord, enregistrée (la colonne « Updated » de Supabase est en UTC : une heure de moins qu'à Paris) |
| 20 h 09 | la fonction répond 200, **sans redéploiement** ; au `journal_ia`, un « recit » `ok` à 20 h 09 min 04 s et un « ameliorer » `ok` à 20 h 09 min 45 s, jetons comptés ; les trois versions vues sur l'iPhone |
| ensuite | le propriétaire a supprimé l'ancienne clé expirée et la première clé refusée |

**La clé n'est jamais passée par la conversation ni par un fichier.** La
vérification s'est faite sans la voir : par la FORME du `journal_ia`
(l'heure, l'action, `ok` ou `erreur`, des jetons comptés ou non — jamais
le compte ni le texte) et par les journaux de la fonction, en lecture
seule.

> **Un « La clé Anthropic est refusée » se diagnostique par les journaux de
> la fonction `ai`** (`function_logs` : « Erreur Anthropic … invalid
> x-api-key »), pas en devinant. Le `journal_ia` dit QUAND ça a cessé de
> marcher (la dernière ligne `ok`), les journaux disent POURQUOI.

Ce qu'il faut savoir pour la prochaine fois :

- **une clé qui a une date d'expiration finit par tomber, sans prévenir
  Opus** : rien dans l'application ne le voit venir. La clé d'Opus est
  désormais créée « Never » ; un jour où l'on voudrait une durée, c'est une
  date à noter dans `docs/A-FAIRE.md` ;
- **à la création, Portée = Default Workspace.** La portée est l'ESPACE DE
  TRAVAIL de la clé : sans elle, chaque appel devrait nommer son espace de
  travail, ce que la fonction `ai` ne fait pas. Cette règle protège d'une
  AUTRE panne que celle du 26/11 : sans portée, Anthropic répond 400 (lu dans
  sa documentation), que `messageLisible()` traduit par un message général
  (« L'assistant IA n'a pas pu répondre… »), pas par « La clé Anthropic est
  refusée » ;
- **on vide le champ avant de coller** (Ctrl+A, Suppr), et on colle la clé
  seule — ni espace, ni guillemets, ni `ANTHROPIC_API_KEY=` devant ;
- **pas de redéploiement** (mesuré : la fonction a répondu 200 à 20 h 09,
  sur un exemplaire démarré à cet instant ; le précédent s'était arrêté à
  20 h 01) ; elle lit le secret dans le traitement de chaque appel (lu,
  `index.ts` l.191), mais un exemplaire déjà démarré peut garder l'ancienne
  valeur une à deux minutes (non mesuré) ;
- le texte d'erreur dit « une clé révoquée ou recopiée de travers » : il ne
  nomme pas l'expiration, qui était la vraie cause (`docs/A-FAIRE.md`).

### Les tarifs réunis — lot T (19-20/10/2026)

Section 47 de `schema.sql`, `src/lib/tarifs.js`, `src/components/TarifsPublics.js`,
`npm run verifier-tarifs`. Le cahier qui l'a guidé : `docs/CAHIER-LOT-T.md`
(archivé tel qu'il a servi ; en cas de désaccord, c'est cette section et le
code qui disent vrai). Premier lot de l'ordre **T → 1 → P → S → 2**
(`docs/PLAN-DEVIS.md` §10.14).

**Avant ce lot, deux chiffres de déplacement coexistaient** : celui des
devis (`tarifs_pro`, lot 0a) et celui du SOS (`sos_availability`), et une
fiche SOS à 0 € affichait « 0 – 0 € ». Il n'y a plus qu'**une liste, dans
`tarifs_pro`**, qui sert au devis, à la fiche et au SOS.

#### Les décisions du propriétaire, le 19/10

| question | réponse |
|---|---|
| répondre aux urgences sans afficher ses tarifs ? | **non** : `artisans_urgence` ne rend qu'un artisan dont la ligne a `affiche is true` et qui suffit à une estimation (déplacement ou « offert », taux horaire, majoration ou « je ne majore pas ») |
| qui lit une ligne affichée ? | **les particuliers connectés seulement** — `affiche is true and not est_un_pro() and not est_masque(pro_id)`. Aucun droit pour `anon` |
| l'avis d'un avocat | **un simple rappel**, aucun contrôle bloquant |
| les forfaits | **plus tard** |
| la majoration | **comme aujourd'hui** : de 20 h à 7 h, le samedi et le dimanche, sur le déplacement comme sur les heures |

> **« Aucun écran d'Opus ne montre les prix d'un artisan à un autre »**
> (l'engagement du 18/10) **reste vrai tel quel** — l'éditeur non plus, son
> compte est pro. **Mais c'est une barrière, pas un verrou**, et les textes
> le disent : un artisan peut ouvrir un second compte particulier avec une
> autre adresse, et Opus ne vérifie pas l'identité des particuliers.

#### Ce que « particulier » veut dire pour la base

Pas « un compte de type particulier » : **toute session sans fiche pro**.
Outre les particuliers, trois cas lisent donc une ligne affichée, et ils
sont écrits en 47.5 et éprouvés : un compte `type = 'pro'` SANS fiche (essai
5 quinquies a) ; une session dont la ligne `users` a été effacée par
`preparer_suppression_compte()`, tant que son jeton vit (5 quinquies b) ; un
ADMINISTRATEUR dont le compte serait particulier (5 quater). Aujourd'hui le
seul administrateur est un compte pro — c'est ce qui rend vrai « l'éditeur
non plus ».

> **Le deuxième cas existe sur la vraie base** : le compte anonyme du 14/09
> (`docs/A-FAIRE.md` §5). Personne ne peut plus ouvrir de session sur lui,
> mais rien ne prouve que son jeton du 14/09 soit perdu : une session qui
> survivrait quelque part lirait le premier tarif affiché (aucun ne l'est
> encore). **Le supprimer est au propriétaire**, et c'est devenu plus qu'une
> propreté.

#### Trois états partout, et un `0` qui n'est jamais tapé

`null` = non déclaré ; `0` = un CHOIX (« Déplacement offert », « Je ne
majore pas », « Mes devis sont gratuits »), **écrit par un interrupteur
seulement** ; un montant. **Un taux horaire n'a pas de 0.** Tout est en
centimes, et TTC : c'est ce que paie le client et ce qu'il lit. Le lot 2
décidera comment le DEVIS imprime ces montants (HT sur une ligne au régime
réel).

Afficher exige **au moins un tarif** — un dépanneur au forfait doit pouvoir
afficher ses frais et son prix de devis sans taux horaire —, et la base le
tient (`tarif_affiche_check`) : un bloc affiché n'est jamais vide.

#### Quatre pièges trouvés par les relectures, et pas à l'œil

1. **PostgreSQL contrôle la ligne PROPOSÉE d'un `INSERT … ON CONFLICT`**,
   avant de fusionner. Un upsert partiel `{affiche: true}` est refusé par
   `tarif_affiche_check` même quand la ligne existante porte des tarifs —
   alors que la démonstration l'acceptait. **On envoie la ligne entière,
   toujours**, et la démonstration valide désormais les deux lignes comme
   la base (essais 6 bis a/b).
2. **Un caractère invisible satisfaisait « jamais vide »** : un U+200B seul
   passait la contrainte, et la fiche montrait un bloc « Ses tarifs » vide.
   `tient_les_tarifs()` (du lot 0a) et `tient_les_tarifs_publics()` rognent
   une classe de blancs Unicode (U+00A0, U+200B/C/D, U+2060, U+FEFF) ; le
   miroir JavaScript est `BLANCS_TARIFS`, et le contrôle compare les deux.
   **Conséquence : la migration du lot T emporte aussi une fonction du
   lot 0a.**
3. **`artisans_urgence()` garde EXACTEMENT sa signature et son type de
   retour** — une fonction appelée par l'application ne change jamais de
   signature (section 34). Elle déménage en section 47, lit `tarifs_pro`,
   reste `security invoker` (donc filtrée par le blocage) et n'est plus
   exécutable que par `authenticated`. Le prix du devis, le décompte et les
   conditions de déplacement arrivent par une SECONDE lecture, sur les lignes
   affichées.
4. **Les colonnes `sos_availability.deplacement`, `.horaire`, `.majoration`
   sont MORTES** : remises à 0, et **une écriture non nulle est REFUSÉE**
   (`OP012`, avec une phrase qui dit de mettre l'application à jour). Un
   refus qui dit pourquoi vaut mieux qu'une remise à 0 silencieuse : l'icône
   « preview » du 17/10 écrit encore ces colonnes. Les retirer demande un
   `drop column`, que le connecteur refuse : un lot de nettoyage, plus tard.

Et `rayon_km` / `delai_minutes` sont enfin bornés par la base (1-200 km,
5-600 min) : `"ma dispo sos"` est `for all`, et un client modifié qui écrivait
100 000 km apparaissait dans la recherche de tous les particuliers.

#### La nuit se juge à l'heure d'ARRIVÉE

« Tout de suite » : maintenant + le délai annoncé. « Dans la journée » et
« Demain » : estimation **non majorée**, et la carte dit « +40 % si
l'intervention a lieu la nuit ou le week-end ». Avant, « Demain » choisi à
21 h affichait une estimation majorée pour une intervention de jour.

#### Le rattrapage n'allume jamais rien

Il ne tourne qu'UNE fois (gardé par l'absence de la colonne) : copie des
valeurs SOS strictement positives, **sans jamais écraser** une valeur
déclarée, **sans jamais allumer `affiche`**. Publier reste un geste de
l'artisan, et c'est la BASE qui le date (`affiche_le`). Sur la vraie base :
rien à copier (la seule ligne valait 0 / 0 / 0), et **la ligne « Électricité »
du propriétaire a été éteinte** — aucun de ses métiers n'est un métier
d'urgence, et la promesse « un métier retiré n'apparaît plus » n'était tenue
par rien.

#### Une DATE d'horodatage se lit à l'heure du téléphone — trouvé vers 1 h 20

« Affichés sur votre fiche depuis le **19**/10/2026 », alors qu'il était
1 h 20 le 20 à Paris. `dateFrancaise()` (`src/lib/entreprise.js`) prenait
les dix premiers caractères de la chaîne ; or PostgREST rend un
`timestamptz` en UTC. **Toute la nuit, de minuit à 1 h ou 2 h, la date était
celle de la veille** — sur « Affichés depuis », « Dernière modification »,
« consultée le » (qui s'imprimera sur un devis), « inscrit le »…

> **Une colonne `date` se lit comme une chaîne** (la leçon des dates de la
> Place des pros : `new Date('2026-10-12')` tombe à minuit UTC). **Un
> horodatage se lit à l'heure du téléphone.** La fonction distingue les deux,
> et `verifier-tarifs` (vérification 49) la FAIT TOURNER à l'heure de Paris
> sur les deux bords de minuit. Éprouvé en cassant : refusé.

Il n'aurait été vu dans aucun essai fait de jour, démonstration comprise :
ses dates sont aussi des `toISOString()` en UTC, et la nuit elles auraient
montré la même veille. Les essais au navigateur avaient en plus leur horloge
fixée à 14 h ou 22 h. **Il a fallu un essai sur la vraie base, où c'est le
SERVEUR qui date, à l'heure réelle d'une nuit.**

Et la vérification 49 tourne dans TROIS fuseaux (Paris en été et en hiver,
les Antilles, Kiritimati) : la relecture a montré qu'un seul fuseau, à l'est
de Greenwich, laissait passer « une date seule lue comme un instant » — qui
ne recule d'un jour qu'à l'OUEST, aux Antilles par exemple. La 49 bis exige
que chaque horodatage soit réécrit, avant `Date.parse`, dans LA forme que la
spécification de JavaScript oblige tout moteur à lire (`isoLisible()`) :
`node` est plus tolérant que Hermes, il ne peut pas en être juge. Six
sabotages, six refus.

> **Et un contrôle de dates se lance dans plusieurs fuseaux.** Lancés aux
> Antilles, les 48 contrôles ont trouvé un défaut PLUS ANCIEN, de la même
> famille : `libelleDates()` (la Place des pros) lisait « 2026-03-12 » par
> `new Date()`, donc « du 12 au 20 mars » s'affichait « du 11 au 19 mars »
> en Martinique — le piège que CLAUDE.md décrit depuis le 04/10, dans le
> fichier même qui le décrit. Corrigé, et `verifier-annonces` le vérifie
> désormais dans trois fuseaux.

#### Le transport du connecteur change aussi MES requêtes

Le connecteur passe par du JSON, et une écriture `\u00a0` (barre oblique
inverse, u, 00a0) dans le TEXTE envoyé devient le vrai caractère U+00A0 — déjà noté au lot 0a pour les migrations.
**Ça vaut aussi pour une requête de vérification** : comparant les corps de
fonction, `replace(prosrc, '\u00a0', …)` remplaçait le caractère U+00A0
par lui-même, et deux fonctions du lot T semblaient DIFFÉRENTES de la base
neuve. Le relevé octet par octet (`encode(convert_to(…), 'hex')`) a montré
que la base portait exactement les six caractères attendus.

> **Dans une requête envoyée par le connecteur, une séquence `\u…` s'écrit
> `chr(92) || 'u00a0'`.** Et une différence d'empreinte s'explique en
> lisant les OCTETS, pas en relisant le texte.

#### Essayer le jour et la nuit sur la vraie base : une horloge PLUS TÔT

`page.clock.setFixedTime` règle l'heure du navigateur, pas celle du serveur.
Fixée **après** l'expiration du jeton, supabase-js croit la session expirée
et la rafraîchit en boucle ; fixée **avant** l'heure réelle (la veille, le
19/10 à 14 h puis à 22 h, alors qu'il était 1 h du matin le 20), le jeton
reste valable et l'estimation se calcule à l'heure voulue. Le navigateur se
croyait donc le 19 : « Affichés depuis le 19/10 » paraissait cohérent à
l'écran — c'est l'heure du serveur, relevée à part, qui a trahi le défaut. Le serveur, lui, date tout à
l'heure réelle — c'est ce qui a fait voir le défaut de date ci-dessus.

#### Vérifié, et comment

`schema.sql` rejoué deux fois sur une base neuve, les essais 47 (18 refus,
tous attendus) et le rattrapage (`essais-section-47-rattrapage.sql`) par le
schéma comme par la migration, les 21 autres fichiers d'essais comparés à
leur relevé d'avant (trois écarts attendus), les **48 contrôles**, le
linter (32, tous antérieurs), les paquets iOS et Android dont la sortie a
été lue. Trois relectures adverses : **25 problèmes, tous reproduits avant
d'être corrigés**, puis **132 sabotages, chacun refusé par la vérification
visée**.

La migration simulée sur la base « d'avant » rend l'empreinte d'une base
neuve, puis appliquée sur la VRAIE base dans la nuit du 19 au 20/10 (vers
1 h, heure de Paris), avec l'accord du propriétaire, sans un ordre qui commence par `drop` ou `delete`. **Empreinte
comparée après coup** : les 79 fonctions identiques à une base neuve une
fois les commentaires, les blancs et les échappements du transport mis à
part ; le reste n'est que des restes connus (`entreprise_registre.gele`,
`admin_basculer_metier` — exécutable par personne d'autre que `postgres` et
`service_role` —, la politique « lecture demandes visiteur » réduite à
`using (false)`, des commentaires sans accents).

Puis par le chemin de l'application, avec un artisan plombier A, un
concurrent électricien B et un particulier P **placés à Brest** (aucun compte
réel à moins de 60 km), SIRET fictifs à clé juste vérifiés inconnus du
répertoire Sirene, `enregistrer_vues` neutralisé, supprimés à la fin :

| | relevé |
|---|---|
| A, « Mon entreprise » en lecture | « Non affichés… vous n'apparaissez pas dans les urgences » |
| les champs · les interrupteurs | 358 × 44 (décompte 358 × 70) · 44 à 53 de haut ; pavé décimal pour les frais, le taux et le devis, numérique pour la majoration, aucun avec une touche retour |
| un taux tapé, puis fermer | « Quitter sans enregistrer » ; allumer puis éteindre, fermer : **rien** |
| « 0 » dans le taux · afficher sans tarif | refusés à l'écran, **aucune requête** |
| 45 / 62,50 / décompte / 40 % / devis gratuit, affiché | `POST emetteur 201`, `POST tarifs_pro 201` |
| après rechargement | « Mes tarifs » sur le profil, avec « Visibles des particuliers connectés seulement » |
| « Je réponds aux urgences » | le futur, puis `POST sos_availability 201`, puis le présent |
| A change sa présentation | l'interrupteur reste allumé, la ligne SOS reste active |
| **P**, SOS Plomberie, de jour | **1 carte, « 108 – 170 € TTC »**, « Déplacement 45 € · 62,50 €/h », « Devis : gratuit » |
| …de nuit (22 h) | **« 151 – 238 € TTC »**, « majoration de nuit et de week-end incluse » |
| …« Demain », de nuit | « 108 – 170 € TTC », « +40 % si l'intervention a lieu la nuit ou le week-end » |
| P ouvre la fiche de A | `GET tarifs_pro 200`, « Ses tarifs », cinq lignes, « +40 % » sans heures |
| **B** ouvre la fiche de A (par « Mes partenaires ») | **aucun bloc, et AUCUNE requête vers `tarifs_pro`** |
| A éteint ; P rouvre la fiche SANS recharger | aucun bloc ; le SOS : « Aucun artisan disponible » |
| …et le réglage SOS de A | « Vous n'apparaîtrez pas dans les urgences : vos tarifs ne sont pas affichés » |
| A rallume, « je ne majore pas », « déplacement offert » ; P de nuit | « 63 – 125 € TTC », « Déplacement offert · 62,50 €/h · sans majoration la nuit ni le week-end » |
| la route `artisans_urgence` coupée | « La recherche d'artisans : pas de connexion… », **aucun anglais** |
| P « Choisir » | `POST sos_requests 201` ; relus par l'API : `prix_min/max` **63 / 125** côté P, et la demande dans `mes_demandes_recues` de A |
| un visiteur : `tarifs_pro` · `artisans_urgence` | **401 · 42501** · **401 · 42501** |
| **B, juste après que P a lu la ligne** | **`[]`** · **`[]`** |
| P modifie / supprime la ligne de A | 204, **rien de changé** (relu par A) ; au nom de A : **403** |
| A écrit l'ancienne colonne · un rayon de 100 000 km | **400 OP012** (message complet) · **400 `sos_rayon_check`** |
| P bloque A | `tarifs_pro` **`[]`**, `artisans_urgence` **`[]`** ; débloqué : 1 ligne |
| l'export RGPD (`rpc/mes_donnees`) | A : les six clés nouvelles, `ma_disponibilite_urgences` 1, `urgences` 1 ; P : `urgences` 1 |

Base revenue à 15 comptes / 8 fiches / 21 publications, 0 tarif, 0 demande
SOS, 0 ligne SOS active. Les deux preuves `essai` du 18/10 ont été
**réutilisées** (mises à jour pour les nouvelles adresses, plutôt que d'en
créer deux de plus que le connecteur ne saura pas supprimer) ; elles ont
expiré depuis.

**Ce qui n'a PAS été vérifié** : rien sur l'iPhone — la virgule du pavé
décimal, le clavier sous « Vos tarifs », les interrupteurs au doigt, la
carte SOS au pouce (il faut un compte PARTICULIER : celui du propriétaire
est pro et n'ouvre pas l'écran SOS). Le bandeau « Estimation … € TTC » après
« Choisir » n'a été lu que dans le code (il avait disparu à la capture) :
le prix rangé en base, lui, est mesuré. Et **aucun vrai artisan n'a encore
affiché ses tarifs**.

#### Ce qui reste ouvert

Dans `docs/A-FAIRE.md`, « Après le lot T » : le compte anonyme à supprimer,
la ré-acceptation des CGU (`VERSION` a changé, rien ne fait ré-accepter),
les colonnes mortes et la lecture publique de `sos_availability`, l'unité
des montants sur le devis (lot 2, avec un juriste), les états que la
démonstration ne montre pas, les quatre lectures de démarrage sans délai,
et le contraste de `C.bad` sur le fond (4,37).

### Le n° de TVA écrit à la main, contrôlé par VIES — section 48 (20/10/2026)

Section 48 de `schema.sql`, fonction Edge `supabase/functions/tva/`,
`src/lib/tva.js` (copié OCTET POUR OCTET dans la fonction — `verifier-tva` le
compare), `src/components/SaisieTva.js`, `npm run verifier-tva`.

Signalé par le propriétaire en remplissant « Mon entreprise » : son n° de TVA
n'était pas importé, il ne pouvait pas l'écrire, et la fiche disait qu'il
manquait quelque chose pour les devis à des particuliers. Sa demande : « si
il ne le trouve pas on peut juste donner le moyen a la personne de l'ecrire a
la main dans opus ». Son choix, parmi trois : **à la main, contrôlé par
VIES**.

#### Calculer n'est pas attribuer — mesuré, pas supposé

Le n° de TVA d'une entreprise française se CALCULE depuis son SIREN
(clé = (12 + 3 × (SIREN mod 97)) mod 97). C'était la tentation : le remplir
tout seul. Mesuré le 20/10 :

- le numéro de la société du propriétaire, calculé juste, **est absent de la
  liste ouverte de la DGFiP et REFUSÉ par VIES** ;
- **des clés en LETTRE existent et sont actives** (`K…`), et un même SIREN
  peut porter DEUX numéros actifs. La formule ne les produit jamais.

> **Un numéro bien formé n'est pas un numéro attribué.** C'est le service
> des impôts des entreprises qui l'active ; tant qu'il ne l'a pas fait,
> l'imprimer sur un devis serait écrire un faux. D'où un contrôle, et pas un
> calcul — et la phrase n'en dit jamais plus : « numéro actif » est refusé
> par le contrôle, Opus dit « reconnu par VIES ».

> **CETTE DOCTRINE A UNE EXCEPTION DEPUIS LE 10/11/2026, et elle est
> voulue (étape 2b-2, décision du 09/11)** : Opus imprime aussi un numéro
> que VIES ne reconnaît pas, mais seulement sur la DÉCLARATION SUR
> L'HONNEUR de l'artisan, faite après un refus de VIES ou après trois
> contrôles restés sans réponse (P5). C'est l'artisan qui affirme que le
> numéro lui a été attribué, et cela l'engage ; Opus contrôle toujours la
> forme, la clé et le SIREN, et ne CALCULE toujours aucun numéro. Voir « À
> quel titre, le chantier, la TVA déclarée — étape 2b-2 ».

#### VIES, mesuré avant d'écrire une ligne

| | relevé |
|---|---|
| statut HTTP | **toujours 200**, erreurs comprises |
| une réponse de la France | **8 à 13 s** (9,1 · 9,8 · 12,6 · 11,2) |
| la France saturée (`MS_MAX_CONCURRENT_REQ`) | **16 appels sur 19**, réponse en moins de 2 s |
| …pendant que `check-status` annonçait | « Available » — ce statut ne prédit rien |
| le site web (`GET`) quand la France est saturée | **`isValid: false`** : un refus apparent qui n'a rien vérifié |

> **Seul le code d'erreur dit la vérité, jamais `valid` seul.** Trois états,
> comme pour le SIRET : reconnu, refusé, et « je n'ai pas pu vérifier ». Et
> le délai de 8 s de la fonction `siret` aurait coupé TOUTES les réponses de
> la France : la fonction `tva` attend 20 s par essai.

#### La chaîne, et pourquoi chaque maillon est là

1. **La fonction Edge `tva`** (`verify_jwt` faux, comme `siret` : elle lit le
   jeton elle-même et répond en français). Toutes les issues partent en
   **HTTP 200** — la leçon de `ai` du 18/10. Dans l'ordre, sans jamais
   toucher VIES avant la fin : forme, clé, le compte, l'entreprise
   rattachée, « l'annuaire en publie déjà un » (`deja_publie`), « ce numéro
   est celui de VOTRE SIREN » (`autre_siren`), une preuve de moins de 24 h
   (`reconnu` sans rappel), un refus retenu, les limites, puis VIES —
   **quatre essais au plus** (pauses de 2, 5 et 10 s, 20 s par essai, 45 s
   en tout).
2. **`preuves_tva`** : une ligne par entreprise, que **personne d'autre que
   la fonction n'écrit** (aucun droit d'écriture pour `authenticated`).
   Lisible par son titulaire seul (`est_mon_entreprise`), rien pour `anon`.
   `emetteur_incomplet()` ne retire le motif `conso_tva_intra` que si la
   preuve existe ET porte le SIREN de l'entreprise rattachée.
3. **`compter_essai_tva()`** compte et décide dans le MÊME ordre : verrou du
   compte, puis de la ligne globale (24 par heure et par compte, 20 par
   minute pour tout Opus). **Les limites comptent les requêtes à VIES, pas
   les appuis** : un appui peut en coûter quatre, et c'est VIES qu'on
   ménage. Exécutable par `service_role` seul.
4. **Un refus est RETENU trois heures** (`tva-refus:`) : la même question ne
   repart pas. Les conditions de VIES rangent parmi les abus la répétition
   d'une même demande, et un abus fait bloquer l'adresse d'Opus
   (`IP_BLOCKED`) — c'est-à-dire VIES coupé pour TOUS les artisans.
5. **Les clés des compteurs sont des empreintes HMAC** : ni l'identifiant du
   compte, ni le numéro n'y sont en clair. Vérifié sur la vraie base.
6. **La date `reconnu_le` appartient à la BASE** (`tient_la_preuve_tva()`) :
   posée à l'insertion, et à chaque nouveau CONTRÔLE par la fonction
   (`current_user = 'service_role'`), jamais par un client. Une date envoyée
   à 2001 est ignorée.
7. **Une preuve `essai`** (pour les essais au navigateur) n'est acceptée que
   pour un compte `@exemple-opus.test`, et elle **s'imprime comme telle** :
   « preuve d'essai posée par Opus, non soumise à VIES ».

> **Ce que l'étape 2b-2 a ajouté à cette chaîne (10/11/2026)** — elle reste
> vraie, et elle a gagné :
> - **deux actions de la fonction**, `declarer` et `retirer`, qui
>   n'appellent jamais VIES et ne comptent rien contre ses limites (point
>   3) ; une `action` inconnue est une panne (HTTP 500), pas une issue ;
> - **une troisième source dans `preuves_tva`**, `declaration`, avec sa date
>   (`declare_le`, posée par la base) et le texte coché
>   (`declaration_texte`, dans une liste fermée). Écrite par la fonction
>   (point 2) : une déclaration NOUVELLE posée depuis l'éditeur SQL n'est
>   acceptée que sur un compte `@exemple-opus.test`, et refusée (23514) sur
>   un vrai compte — sauf par qui contourne le déclencheur (`set role
>   service_role`, `session_replication_role`, déclencheur désactivé : M1,
>   `docs/A-FAIRE.md`) ;
> - **pour une déclaration, `reconnu_le` vaut `declare_le`** (point 6) : elle
>   n'est ni affichée ni exportée, ce n'est pas une reconnaissance ;
> - **un refus de VIES épargne une déclaration du même numéro**, et fait
>   RENAÎTRE celle qui était jointe à une preuve `vies` ;
> - les « trois états » de VIES valent toujours, mais trois contrôles du
>   même numéro restés sans réponse (saturation ou panne de VIES — jamais un
>   blocage d'Opus) dans les dernières 24 heures, le premier et le dernier
>   séparés d'au moins une heure, ouvrent aussi la déclaration (P5), comptés
>   sous une clé `tva-muet:` en empreinte HMAC (points 4 et 5).

Et `local-prelude.sql` donne désormais `bypassrls` à `service_role`, comme
Supabase : sans lui, un essai de la fonction sur un PostgreSQL nu mesurait
la RLS au lieu de la fonction.

#### Ce qui s'imprime, et ce qui ne s'imprime PAS

Le numéro, oui. **La provenance « VIES », non** : l'avertissement juridique
de VIES ne couvre que l'usage « d'un utilisateur légitime (par exemple :
établir ses propres factures) », et rien n'établit encore qu'un devis imprimé
par un tiers y entre. À faire confirmer par un juriste, ou par TAXUD-VIESWEB
(`docs/A-FAIRE.md`).

> **Et un numéro DÉCLARÉ (2b-2) ne s'imprime pas autrement** : le devis ne
> dit pas qu'il est déclaré plutôt que reconnu (`ligneSource` ne nomme la
> provenance que d'un numéro de l'annuaire ou d'une preuve d'essai, jamais
> celle d'un numéro reconnu par VIES ou déclaré). Sa source, sa date et le
> texte coché seront FIGÉS sur chaque devis remis, en 2c (décision du 09/11
> au soir).

#### Quatre défauts trouvés par la relecture, et pas à l'œil

1. **Le contrôle LISAIT la fonction, il ne la faisait pas tourner.** Sur
   23 failles remises à la main dans la fonction Edge, **22 passaient au
   vert** : le texte attendu y était toujours. `verifier-tva` lance désormais
   la VRAIE fonction dans un processus enfant (`--banc`), avec un faux VIES
   et une fausse base, et mesure ce qu'elle RÉPOND. Puis 90 sabotages, les
   90 refusés.
   > **Un contrôle qui lit le code d'une fonction réseau ne sait rien de ce
   > qu'elle répond.** Celui-ci est le premier du projet à exécuter une
   > fonction Edge.
2. **Les textes légaux disaient « ce n'est pas une décision d'Opus, c'est la
   réponse de l'administration fiscale ».** C'était faux : ne pas imprimer un
   numéro que VIES ne reconnaît pas est une RÈGLE D'OPUS, prise sur la
   réponse de VIES. Ils le disent maintenant, avec son effet sur les devis à
   des particuliers, et la phrase qu'il faut : **« Aucune vérification par un
   humain n'existe encore pour cette décision »** (RGPD, art. 22). Construire
   cette vérification est écrit dans `docs/A-FAIRE.md`, **avant que `STATUT`
   quitte `'essai'`**.
   > **Cette phrase n'est plus dans les textes depuis le 10/11/2026** (étape
   > 2b-2) : elle est devenue « personne chez Opus ne revoit les refus de
   > VIES », après la porte de sortie — la déclaration sur l'honneur — et
   > avant son retrait, possible tant que c'est elle qui fait imprimer le
   > numéro. Le FAIT n'a pas changé : aucune révision par un humain n'existe.
   > Elle reste à construire avant que `STATUT` quitte `'essai'`, sauf si le
   > juriste juge la déclaration suffisante (J1, `docs/A-FAIRE.md`).
3. **Le quatrième essai à VIES était inatteignable** : les pauses et le
   délai dépassaient le budget avant lui. Un réglage qui promet quatre essais
   et en fait trois ; le banc l'a compté.
4. **Le bandeau « VIES met souvent de 10 à 30 secondes » restait affiché
   après la réponse.** Il est éteint par `occuperTva(false)`, et le contrôle
   le vérifie. (Un `useEffect` faisait la même chose et faisait monter le
   cliquet du linter : refusé.)

#### Deux pièges du déploiement, à ne pas redécouvrir

- **Aucune séquence `\u…` dans un fichier qu'on déploie par le connecteur.**
  Son transport JSON la change en vrai caractère : le fichier relu n'est plus
  celui du dépôt. `tva.js` construit ses séparateurs par
  `String.fromCharCode`, et `verifier-tva` refuse toute séquence `\u` dans les
  deux fichiers de la fonction.
- **La relecture octet pour octet se fait depuis le transcript**, pas en
  recopiant le fichier : la fonction relue par `get_edge_function` est
  comparée par empreinte SHA-256 au dépôt. Identique pour `index.ts` et
  `tva.js`.

Et un faux positif de mon propre contrôle : il cherchait « une écriture dans
`preuves_tva` » par `update`, et trouvait `for update` (le verrou de
`compter_essai_tva`). Il vise désormais `\bupdate public\.`.

#### Vérifié, et comment

`schema.sql` rejoué deux fois sur une base neuve, **46 valeurs attendues sur
46** dans `essais-section-48.sql` (15 refus, tous attendus), les autres
fichiers d'essais identiques à leur relevé d'avant, les **49 contrôles**, le
linter (32, tous antérieurs), les paquets iOS et Android lus. Le parcours en
démonstration au navigateur : les trois réponses de VIES (reconnu, saturé,
refusé), sans réseau.

Puis la migration appliquée sur la VRAIE base (sans un ordre qui commence
par `drop` ou `delete`), la fonction déployée en **version 1** et relue
identique, et deux comptes pro jetables à des SIREN fictifs (A, sans numéro
publié ; C, avec), supprimés par le chemin de l'application :

| | résultat |
|---|---|
| la clé publiable seule | **200**, `sans_compte` |
| une origine étrangère | **403** |
| saisie incomplète · clé fausse | `mal_forme` · `cle_fausse`, **sans VIES** |
| A demande le numéro d'une autre entreprise | `autre_siren` |
| C demande le numéro que l'annuaire publie déjà | `deja_publie` |
| **A, VIES pour de vrai** | **`refuse`, en 11,2 s** |
| …le même numéro, aussitôt | `refuse` en 1,6 s, `reessayer_a` trois heures plus tard — VIES n'est pas rappelé |
| les compteurs | trois lignes `tva-`, clés en **empreinte**, aucun identifiant en clair |
| A lit sa preuve / s'en écrit une / la modifie / la supprime | `[]` / **403** ×3 |
| un visiteur lit · appelle le compteur | **401** · **401** |
| C appelle le compteur · le déclencheur | **403** · introuvable |
| une preuve `essai` posée avec une date de 2001 | **date posée par la base** |
| ce qui manque à A, avant · après la preuve | 11 motifs dont `conso_tva_intra` · 10, sans lui |
| C lit la preuve de A · ce qui manque à A | `[]` · **OP011** |
| l'export RGPD de A · de C | `mon_numero_de_tva` · `null` |
| **au navigateur** : la fiche | « Preuve d'essai posée par Opus : ce numéro n'a pas été soumis à VIES » |
| …un autre numéro, « Faire contrôler par VIES » | le bandeau d'attente, puis **« VIES ne reconnaît pas ce numéro aujourd'hui »** ; la preuve d'essai reste |
| les journaux de la fonction | démarrages et arrêts seulement, aucun nom |

Ménage : 0 compte jetable, 0 preuve TVA, 0 entreprise d'essai. Restent deux
preuves SIRET `essai` (elles expirent d'elles-mêmes) et cinq compteurs `tva-`
sous empreinte (purgés plus d'un jour après).

**Ce qui n'a PAS été vérifié** :

- **le chemin `reconnu` par le vrai VIES.** Il faudrait un vrai numéro
  valide, et on n'en utilise jamais un pour un compte, même jetable. Il est
  tenu par le banc et par la démonstration ;
- rien sur l'iPhone ;
- **la vérification par un humain d'un refus** : elle n'existe pas encore.

**Et le numéro du propriétaire reste REFUSÉ par VIES.** Ce n'est pas un
défaut d'Opus : c'est à lui de le faire activer par son service des impôts
des entreprises (ou de le lire dans son espace professionnel), puis de
l'écrire dans « Mon entreprise → Votre entreprise ».

> **Depuis le 10/11/2026, une seconde porte** : s'il est SÛR de ce numéro
> — son espace professionnel sur impots.gouv.fr le montre, ou un courrier
> de son service des impôts —, il le fait d'abord contrôler de nouveau par
> VIES dans « Mon entreprise » ; dans les trois heures qui suivent le refus
> (le refus RETENU), il peut le déclarer sur l'honneur. Un refus plus
> ancien, celui du 20/10 compris, ne compte plus : la fonction répond
> `non_refuse`. Un numéro calculé depuis le SIREN n'en est pas la preuve
> (mesuré le 20/10), et la déclaration l'engage pour de vrai. Relevé le
> 10/11 : aucune preuve de TVA sur la vraie base — il ne l'a pas encore
> fait.

### Le chiffrage — lot 1 (20-23/10/2026)

Section 49 de `schema.sql`, `src/lib/devis.js`, `src/lib/file-ecriture.js`,
`src/screens/SaisieDevisScreen.js`, `npm run verifier-devis` et
`npm run mesure-devis`. Le cahier qui l'a guidé : `docs/CAHIER-LOT-1.md`
(archivé le 23/10 tel qu'il a servi ; en cas de désaccord, c'est cette
section et le code qui disent vrai). C'est sa version 2, du 21/10, réécrite
après la relecture de la version 1 (20/10) par trois critiques (droit, base,
écran), avec les réponses du propriétaire en tête. Deuxième lot de l'ordre
**T → 1 → P → S → 2** (`docs/PLAN-DEVIS.md` §10.14).

Un artisan ouvre « Mes devis », tape son chiffrage pièce par pièce, et
**chaque ligne s'enregistre quand il la quitte** ; le total — HT, la TVA par
taux, TTC — est **celui que la base a calculé**, jamais celui du téléphone.
**Rien ne sort** : aucun numéro, aucun PDF, aucune remise au client (lot 2
et suivants), et l'écran le dit en tête : « Chiffrage — ce brouillon ne part
pas encore. » Aucun paquet nouveau, aucun module natif : rien à reconstruire.

#### Ce qui est construit

**La base — section 49**, appliquée sur la vraie base le 22/10 :

- **trois tables PRIVÉES** : `devis` (un seul statut, `'brouillon'`),
  `devis_lignes`, et `devis_tva` (une ligne par taux), que **seule la base
  écrit** — le droit de table refuse avant la RLS. Rien pour `anon`. Un taux
  qui disparaît garde sa ligne, **remise à zéro** (`nb_lignes = 0`) : aucun
  corps de fonction ne contient d'ordre de suppression, que le connecteur
  refuserait ;
- **l'argent en entiers** : montants en centimes (`bigint`), quantités en
  millièmes de l'unité, taux en centièmes de point (`2000` = 20 %) ;
- **les deux arrondis, écrits UNE fois**, demi vers le haut :
  `devis_total_ligne` = `(q × p + 500) / 1000`, `devis_tva_de` =
  `(base × taux + 5000) / 10000`, une fois par taux sur la somme des bases ;
  hors des bornes, `NULL`, jamais une erreur 22003 en anglais ;
- **cinq types de ligne** : `zone` et `piece` (deux niveaux de titre),
  `poste`, `option` (**hors des totaux et de `devis_tva`**), `reserve` ;
  une ligne appartient au dernier titre qui la précède dans le tri
  `ordre, id` — le second critère départage deux lignes au même `ordre`,
  que PostgREST et JavaScript rangeraient sinon différemment ;
- **« Offert » est un drapeau qui met le TOTAL à 0 et GARDE le prix** : la
  valeur du geste reste écrite, pour que la facture puisse dire le prix
  avant la réduction (BOFiP BOI-TVA-DECLA-30-20-20-10 §220), et éteindre
  « Offert » fait revenir le prix. Un prix de 0 n'existe qu'avec « Offert » ;
- **la retenue de garantie** : son taux seul, vide = aucune, de 0,01 % à
  5 % ; sa phrase ne dit jamais « un an » sans « opposition » ;
- **`source`** (`'manuelle'`, `'demande'`, `'urgence'`) dit le geste et ne
  se récrit plus ; les trois liens (`client_id`, `quote_request_id`,
  `sos_request_id`) sont **facultatifs, indépendants, en
  `on delete set null`** (D1 à D4, D11) ;
- **cinq codes** : `OP013` (un lien vers ce qui est à un AUTRE), `OP014`
  (500 lignes au plus), `OP015` et `OP016` (la requête tardive), `OP017`
  (20 devis au plus par demande et par urgence) ; les 23 contraintes, toutes
  en `_check`, ont leur phrase dans `erreurs.js` ;
- **l'export RGPD** rend `devis_emis`, `devis_lignes`, `devis_tva`, et la
  clé `'devis'` devient **`'demandes_de_devis'`** : elle portait des
  DEMANDES, des deux côtés, pas des devis.

**Le calcul, dans des fichiers que `node` fait tourner** :
`src/lib/centimes.js` (`versCentimes` et `centimesLisibles`, déménagées
OCTET POUR OCTET d'`emetteur.js`, qui les réexporte, puis retouchées aux
étapes 4 à 7 pour accepter « ,50 » — sur un pavé décimal, on tape la
virgule d'abord, C7), `src/lib/devis.js`
(qui n'importe que `centimes.js` et `entreprise.js` — et, depuis le lot P,
`rapprochement.js`, qui n'importe rien), `file-ecriture.js` et
`identifiant.js` (qui n'importent rien). `supabase/cas-devis.json` porte
44 cas d'argent, joués par JavaScript ET par PostgreSQL.

**La file d'écriture** : une par devis, une requête en vol à la fois ; des
**identifiants choisis par le téléphone** (une création renvoyée après un
délai rend 23505 au lieu d'un doublon) ; une ligne s'INSÈRE une fois,
entière, puis ne se modifie que par `update` — **jamais d'`upsert`**, le
piège du lot T ; 8 s et une annulation sur chaque requête ; les totaux
**relus** dès que la file est au repos.

**Les écrans** : « Mes devis » sur le profil d'un pro ; la saisie, qui se
lit en liste, chaque ligne s'éditant dans une **carte qui prend l'écran**
(`CarteLigne`) ; un pied fixe qui porte le total ; « Pour qui ? »
(`ChoixClientDevis`) ; **« Faire un devis »** depuis une demande de devis ou
une urgence acceptée (jamais un rappel), et depuis la fiche d'un client, qui
montre « Ses devis ». `legal.js` passe à `VERSION = '2026-10-22'`.

> **Sur l'iPhone, ces cartes ne prenaient PAS l'écran jusqu'au 27/11/2026**
> (simulé) : la carte d'une ligne, puis celles de « Conditions » (2a), « Pour
> le remettre » (2b-1), « Le chantier » (2b-2), « Déchets » (2b-5) et
> « Énergie » (2b-6), posées avec `StyleSheet.absoluteFillObject`, se
> rangeaient SOUS le pied « Total TTC », qui restait au-dessus d'elles, et le
> bas de certaines passait sous la barre du bas. Chaque « carte plein écran »
> de ce document ne valait qu'au navigateur jusque-là. Corrigé par
> `55bdbcc`, pas encore revu sur l'iPhone : voir
> « `StyleSheet.absoluteFillObject` n'existe pas sur l'iPhone ».

#### Les réponses du propriétaire, le 21/10

| question | réponse |
|---|---|
| Q1 — au régime réel, le taux se choisit-il ligne par ligne ? | **oui, dès le lot 1** : 20 %, 10 %, 5,5 %, **rien de pré-coché** sur la première ligne ; la suivante reprend le taux de la précédente du même TYPE (précisé par la relecture) |
| Q2 — d'autres unités ? | **« jour » ajoutée** : sept clés, `m2`, `m`, `m3`, `u`, `h`, `jour`, `forfait` ; la pastille dit « m linéaire », jamais « ml », qu'on lit « millilitre » |
| Q3 — une remise ? | **sur le TOTAL, au lot 2, avant le PDF**, répartie entre les taux au centime près par une règle écrite (sans elle, 334 au lieu de 333). Le lot 1 ne pose **aucune** colonne de remise : `devis_tva`, recalculée en entier, l'accueillera sans réécrire un devis |
| Q4 — des primes déduites ? | **jamais** |
| Q5 — quel compte sur l'iPhone ? | **son compte principal** (« oui mon compte principal c'est bon ») |

L'essai sur l'iPhone se fait dans le build de développement ou dans Expo Go
— le lot n'ajoute aucun module natif ; Expo Go ne l'ouvre plus depuis le 25/10,
voir « Expo Go ne peut plus ouvrir Opus » —, **jamais dans l'icône « preview » du
17/10**, qui porte le code d'avant. Dix questions l'attendent dans le cahier
(§7.6).

#### Une requête arrivée en retard n'écrase jamais une plus récente

La file annule une requête qui dépasse son délai, mais **l'annulation
n'arrête que ce que le serveur n'a pas encore reçu**. Une requête reçue dont
la réponse se perd (téléphone en veille, Wi-Fi qui change) s'exécute quand
même ; passée APRÈS la suivante, une ancienne valeur écrase la nouvelle, une
ligne retirée revient — comptée, invisible —, une suppression emporte une
ligne remise. Aucune erreur.

> **Un ordre de passage ne se répare que là où les requêtes passent : dans
> la base.**

D'où une **horloge par devis** (49.5 bis) : une colonne `generation` sur
`devis` et `devis_lignes`. Chaque écriture porte un numéro qui ne fait que
monter (le plus grand entre le précédent + 1, l'horloge lue + 1, et l'heure
du téléphone en millisecondes) ; une ligne dont le numéro ne dépasse pas
l'horloge est refusée **sous le verrou du recalcul** (`OP015`) ; un numéro
absent ou hors de 1 à 2^53 − 1 est refusé par `OP016`, qui dit « mettez Opus
à jour ». Une suppression ne porte pas de valeur : le téléphone la
**conditionne** (`generation < N`). Prouvé à deux sessions :

| scénario | sans la parade | avec |
|---|---|---|
| modification tardive (n° 12, 50 €) qui attend le verrou de la récente (n° 13, 60 €) | 50 € gagne | **OP015**, 60 € gardé |
| insertion tardive d'une ligne retirée | elle revient | **OP015** — et sans la levée de l'horloge avant la suppression, elle revient |
| suppression tardive d'une ligne retouchée | elle part | rien de supprimé |
| en-tête « Ancien » (61) arrivé après « Nouveau » (62) | « Ancien » gagne, l'horloge RECULE | **OP015** |

Le contrat vaut pour tout ce qui écrira dans ces tables : **un ordre = une
ligne**, **une migration qui récrit un devis fait monter son horloge**,
**jamais d'`upsert`**. Non couverts, et dits : la CRÉATION d'un devis
arrivée après sa suppression, deux appareils (le dernier gagne), l'heure du
téléphone reculée entre deux sessions.

#### `for no key update`, et pas `for update` — l'interblocage mesuré

Le recalcul verrouille le devis. `for update` **interbloque** : une
insertion de ligne passe d'abord par la vérification de sa clé étrangère,
qui pose `for key share` sur le devis, et `for update` lui est incompatible — deux
insertions dans le même devis s'attendent l'une l'autre. `for no key update`
ne gêne pas `for key share` et sérialise quand même deux recalculs. Mesuré
avec un déclencheur témoin qui élargit la fenêtre
(`essais-section-49-temoin.sql`, jamais dans `schema.sql`) :

| | résultat |
|---|---|
| sans verrou | **HT 1000** : deux lignes enregistrées ensemble, une oubliée |
| `for update` | **deadlock detected** (40P01) |
| `for no key update` | HT 2000 |
| plafond de devis par demande, sans verrou · avec | **21** · 20, puis `OP017` |

> **Un plafond se compte SOUS le verrou**, sinon deux insertions simultanées
> comptent chacune 499. Compté dans le déclencheur de la ligne, `OP014`
> coûtait 9,7 s pour 500 lignes et laissait passer une 501ᵉ (mesuré).

Un interblocage reste, et il est dit : modifier une ligne verrouille la
ligne puis le devis, supprimer le devis l'inverse. PostgreSQL annule l'un
des deux en entier, et la file retente un 40P01 une fois.

#### Une clé étrangère ne regarde pas la RLS — `OP013`, sans oracle

Sans garde, un artisan rattachait à son devis la fiche client d'un AUTRE
(mesuré : `INSERT 0 1`). **Une vérification de clé étrangère ignore la
RLS** : elle dit que la ligne existe, pas qu'elle est à vous.
`tient_le_devis()` refuse un lien vers une fiche, une demande ou une urgence
qui n'est pas la sienne, **avec le même refus pour « pas à vous » et
« n'existe pas »** : aucun oracle par 23503. Et elle ne lit jamais
`auth.uid()` : pendant une cascade `set null`, mesuré, `current_user` vaut
`postgres` et `auth.uid()` est celui de QUELQU'UN D'AUTRE.

Ce qui reste un oracle, dit plutôt que promis : l'identifiant d'un devis
d'autrui renvoyé à la création rend 23505 — on apprend qu'il existe, rien
d'autre, et un UUID v4 ne se devine pas.

#### Un tiers ne doit pas pouvoir bloquer le droit à l'effacement — `OP017`

Mesuré par la relecture de sécurité : un artisan à qui un particulier a
écrit rattachait, par un client modifié, **100 000 brouillons** à sa demande
et à son urgence. Quand ce particulier supprimait son compte, chaque devis
passait à vide, la suppression dépassait les **8 s** de la vraie base, et
l'application parlait de réseau.

> **Une clé `on delete set null` fait payer la suppression à celui qui
> supprime.** D4 interdit l'UNICITÉ (un client a plusieurs projets), pas une
> borne : **20 devis** par demande, 20 par urgence, comptés sous un verrou
> consultatif — un nombre à confirmer avec le propriétaire.

Et l'erreur 57014 (le délai de 8 s) n'est plus prise pour une coupure
réseau : `erreurs.js` dit que rien n'a été enregistré.

#### Une politique RLS se paie PAR LIGNE, et elle ne trie pas

Écrites `est_mon_entreprise(pro_id)`, les politiques appelaient la fonction
deux fois par ligne de devis — une fonction qui porte `set search_path`
n'est jamais « dépliée ». Avec **100 000 lignes à soi**, l'export RGPD
prenait **10,6 s** et la mémoire des prix 7,6 s : au-delà des 8 s, l'export
échouait en entier. `pro_id in (select public.mes_entreprises())`, une
sous-requête NON corrélée calculée une fois par requête : **2,25 s** et
**55 ms**. `est_mon_entreprise()` reste la seule à DÉCIDER.

> **La première mesure n'avait fait varier que les lignes des AUTRES.**
> Elle ne disait rien du coût des siennes — la famille de « mesurer avec
> SEPT éléments ne prouve rien » du lot 4.

**La mémoire des prix** (les lignes déjà écrites, avec leur dernier prix,
jamais une moyenne) ne se fie pas à la RLS pour trier : laissée à elle
seule, la lecture parcourt les lignes de TOUS les artisans avant d'écarter
celles des autres. Filtrée par ses devis côté base
(`devis:devis_id!inner(…)` et `devis.pro_id=eq.…`) : **2,0 ms contre
29,8 ms** sur une distribution réaliste. Et l'objet d'un devis venu d'une
demande est le texte d'un AUTRE client : une suggestion qui en vient se
nomme par sa date (« votre devis du 12/10/2026 ») — à confirmer avec le
propriétaire.

#### Ce que tient la base, ce que tient l'écran

**La base tient ce qui compte** : totaux et ventilation (recalcul complet,
jamais un incrément), liens, horloge, plafonds. Le téléphone n'envoie que
les colonnes que l'artisan écrit. Vérifié sur la vraie base : un total
envoyé à la main est accepté (204) et **ignoré** — le total relu est le
vrai, 105,60 €.

**L'écran seul tient le régime de TVA**, et c'est écrit : en franchise,
aucun taux et la mention de franchise ; au réel, trois taux ; non déclaré,
des titres et des réserves seulement. Aucune fonction de la section 49 ne
lit `emetteur` : la base accepte une ligne chiffrée quel que soit le régime.
Sans danger tant que rien ne sort ; **le refus de remise du lot 2 le
tiendra**.

> **Le régime a cinq états, et un échec n'est JAMAIS « non déclaré ».** Le
> dire sur une lecture ratée enverrait l'artisan redéclarer ce qu'il a déjà
> déclaré.

Deux pièges de forme, trouvés en les éprouvant :

- **quand une valeur viole deux contraintes, la base nomme la première dans
  l'ordre ALPHABÉTIQUE.** Écrite `prix > 0 or offert`, la contrainte
  d'« Offert » attrapait un prix NÉGATIF avant celle du prix : l'écran
  aurait répondu « un prix de 0 s'écrit avec Offert » à « −1 ». Elle
  s'écrit `prix <> 0 or offert` (prouvé sur PostgreSQL 16) ;
- **trois lectures en parallèle ne font pas un instantané** : un HT de
  100,00 € au-dessus de lignes qui en font 300,00 €, quand une ligne
  s'écrivait entre deux (mesuré). `unDevis()` lit tout en UNE requête.

#### Ce qui n'est pas parti se VOIT — et une seule garde

Une rangée non enregistrée dit **« Non enregistrée — Réessayer »**, et le
pied garde **la dernière valeur sûre** de la base en disant combien de
lignes ne sont pas enregistrées. Sur une coupure franche l'état arrive tout
de suite ; la file n'attend ses 8 s que si la requête ne revient pas. **Mais
8 s n'est pas un plafond** : si la carte est fermée pendant l'envoi, la même
version part deux fois, et « Non enregistrée » n'est apparu qu'à **13,8 s**
(mesuré en démonstration à l'étape 7, sur une écriture qui ne revient pas,
simulée).

Rien ne quitte la saisie sans **la garde de sortie** : elle attend la file
huit secondes au plus, se voit dès l'appui (« Enregistrement avant de
partir… »), et distingue la ligne incomplète, le champ d'en-tête refusé, la
ligne en cours d'envoi et la ligne refusée.

> **Une garde se tient par une PROPRIÉTÉ, pas par une liste de portes.** Le
> cahier en comptait cinq ; la relecture de l'écran a trouvé la sixième —
> « Nouveau client », un nom déjà pris, « Ouvrir sa fiche », « Faire un
> devis » —, qui démontait la saisie sans garde : deux lignes perdues sans
> un mot. Le contrôle exige désormais que **toute** fonction d'`OpusApp` qui
> démonte ou pose la saisie attende `quitterSaisieDevis()`.

Même famille : une relecture de « Mes devis » ratée **vidait la liste déjà
lue** ; elle la garde désormais, et une liste jamais lue dit « Lecture
impossible », jamais « Aucun devis ».

#### Un contrôle de texte ne voit pas toutes les formes du SQL

Au second tour de relecture de la base, **treize formes** échappaient aux
contrôles qui lisent le texte, **onze avec un dommage prouvé** — dont un
déclencheur `security definer` posé sur `clients` qui écrivait dans
`devis_lignes` (B ajoutait une ligne au devis de A), que personne ne voyait.

> **La preuve de sécurité est l'essai, qui interroge le catalogue de la base
> rejouée** : droits de table et de colonne, corps de fonction, vues et
> règles, déclencheurs, et **deux listes fermées de fonctions
> `security definer`** (24 appelables, 27 non), que toute section future
> met à jour avec sa raison. Mais l'essai ne tourne qu'à la main :
> `npm run verifier` ne joue aucun SQL (`docs/A-FAIRE.md` §2.3).

> **Depuis le 26/11/2026 (étape 2c-E)**, ce n'est plus « à la main » :
> `npm run verifier` ne joue toujours aucun SQL, mais `npm run essais-sql`
> rejoue tous les fichiers d'essais sur une grappe neuve, et GitHub le fait
> à chaque envoi. Voir « Les essais SQL tournent tout seuls ».

#### La migration sur la vraie base, et ses pièges

**Construite, pas recopiée** : un script (hors du dépôt) PREND chaque objet
dans `schema.sql` — la section 49, `mes_donnees()` réécrite, le balayage de
la section 43. Les 23 paires `drop constraint` + `add constraint` deviennent
un `add` **sous condition** (`pg_constraint`) dans un bloc `do`, les 3 paires
de politiques un `create policy` sous condition (`pg_policies`) ; aucun ordre
ne commence par `drop`, `delete` ou `truncate`, et le script le compte. En
tête, **`set local lock_timeout = '5s'`** : une écriture qui tiendrait un
verrou sur `professional_profiles`, `clients`, `quote_requests` ou
`sos_requests` fait échouer la migration au lieu de faire attendre
l'application derrière elle.

**Simulée sur une IMITATION de la vraie base** : `git show
5897ef3:supabase/schema.sql`, rejoué deux fois, comparé à la vraie base par
une **empreinte du catalogue** (colonnes et défauts, contraintes,
politiques, déclencheurs, index, droits, RLS) — identique aux restes connus
près, 82 fonctions de chaque côté. La migration y passe deux fois ;
l'empreinte obtenue est celle d'une base neuve au schéma du jour
(**1 321 lignes identiques**), et l'essai 49 y rend 169 valeurs sur 169.

**Relue avant d'être appliquée** (fidélité : 90 ordres attendus, 90 reçus ;
production Supabase ; transport). Deux constats corrigés AVANT : la
simulation du transport était naïve, et l'essai 49 ne voyait pas une classe
du code postal abîmée — la seule ligne de `schema.sql` écrite avec deux
barres obliques inverses. Et par prudence, un commentaire DANS le corps de
`recalcule_devis()` qui commençait par « delete » a été reformulé : le
connecteur lit le TEXTE (commit `b1926d9`).

**Appliquée le 22/10 vers 23 h 43** (heure de Paris), par `apply_migration`,
validée par le propriétaire dans la fenêtre du connecteur. **Relevé après,
en lecture seule** : les 17 groupes d'empreinte des trois tables identiques
au caractère près à la simulation ; 89 fonctions de chaque côté (hors
`admin_basculer_metier`), mêmes droits ; les md5 des 8 corps nouveaux ou
réécrits, identiques ; aucune fonction de déclencheur appelable par `anon` ou
`authenticated`.

**Les avertissements des commits `fde72f9` et `b1926d9` — ne pas mettre
cette version sur le téléphone, ne pas faire `git pull` avant la migration —
ne valent plus depuis ce soir-là** : « Mes devis » trouve ses tables. Un
message de commit ne se récrit pas ; c'est ici qu'on dit qu'il a vieilli.

#### Le transport du connecteur, ÉTABLI le 22/10

Les lots 0a et T avaient noté qu'une séquence `\u00a0` envoyée par le
connecteur arrive en vrai caractère. C'était vrai, et incomplet :

> **Le connecteur change un `\uXXXX` en caractère SEULEMENT si sa barre
> n'est pas elle-même échappée.** `\t`, `\r`, `\n` arrivent tels quels ;
> une paire `\\` arrive telle quelle. n barres suivies de `uXXXX` : n
> impair, n − 1 barres et le caractère ; n pair, la suite reste intacte.

Relevé avant (les octets de `tient_les_tarifs`), sondé par la relecture,
**confirmé après application** : les md5 des 8 corps sont ceux de la
simulation faite avec cette règle (30 séquences changées, 7 paires de barres
intactes). D'où un constructeur qui écrit **deux fichiers** : ce qu'on
ENVOIE, et ce que la base RECEVRA — c'est le second qu'on simule.

> **L'outil d'édition de ces sessions a fait la MÊME chose.** Aux étapes 0
> à 2 (21/10), 41 séquences `\u00a0` écrites dans `devis.js` et
> `verifier-devis.mjs` sont devenues des caractères invisibles, réécrites
> ensuite en séquences ; et le cahier lui-même portait trois passages ainsi
> changés, rendus sous leur forme écrite à son archivage (en-tête de
> `docs/CAHIER-LOT-1.md`). Un caractère invisible ne se voit pas à l'œil :
> **après avoir écrit une barre oblique inverse, on relit les OCTETS**
> (`od -c`).
>
> Reconstaté le 22/10, en ajoutant les deux cas de l'essai 49 : le texte
> CHERCHÉ par l'outil d'édition, qui contenait `E'13\u202f410'`, a été changé
> lui aussi, et l'édition a échoué faute de le trouver. Elle est passée par
> un petit script Python qui écrit la barre par `chr(92)`.

#### Vérifié, et comment

Avant la vraie base : `schema.sql` rejoué deux fois sur une base neuve
(0 erreur) ; `essais-section-49.sql` joué deux fois — **169 valeurs justes
sur 169, 74 refus** rattachés à leur annonce —, dont les 44 cas d'argent par
PostgreSQL, **0 écart** avec JavaScript ; les 24 autres fichiers d'essais
identiques au relevé d'avant, hors l'essai 43 (attendu) ; **les 50
contrôles**, dont `verifier-devis` (292 ✔) ; le linter à 32 ; les paquets
iOS et Android lus ; **`npm run mesure-devis`** au navigateur, en vrais
événements tactiles, 186 mesures sans échec (il lui faut un serveur : il
n'est pas dans `npm run verifier`). Des relectures adverses à chaque étape,
chaque problème qui se fait tourner **reproduit avant d'être corrigé** — les
autres (des textes, VoiceOver, quelques points lus dans le code) seulement
relus, et les comptes rendus le disent —, puis 88, 138 et 75 sabotages,
chacun conforme à l'attendu.

Puis sur la VRAIE base, par le chemin de l'application : un artisan
plaquiste A **à Brest**, un concurrent B, un particulier P, jetables
`…@exemple-opus.test` ; les deux preuves SIRET `essai` déjà en base (SIRET
fictifs) **réutilisées**, avec l'accord du propriétaire ; un `.env` posé
pour l'essai puis retiré ; des routes coupées à la demande, les appuis en
vrais événements tactiles :

| | relevé |
|---|---|
| A, sans régime déclaré | seulement Pièce, Zone, Réserve ; aucune écriture tant que rien n'est tapé |
| la lecture du régime coupée | au bout de 6,9 s (4 essais), « n'a pas pu être lu… Réessayer » — **jamais « non déclaré »** |
| A déclare le réel depuis le bandeau | `POST emetteur 201` ; au retour, sans recharger, « Poste » est actif, **aucun taux pré-coché** |
| une pièce, quatre postes à deux taux, une réserve, une option, un « Offert » | `POST devis 201` **une fois**, un `POST devis_lignes 201` par ligne, un `PATCH` par changement ; **aucun en double, aucun upsert** |
| le total | écran : HT 1 336,50 €, TVA 20 % 92,30 €, TVA 10 % 87,50 €, TTC 1 516,30 € ; base : 133650 / 17980 / 151630 ; `totauxDevis()` sur les lignes relues : **identique au centime** |
| après rechargement complet | 1 516,30 € ; « 1 forfait × 150,00 € — Offert » |
| une ligne retirée | « TVA 10 % » quitte l'écran ; en base, sa ventilation reste **à zéro** |
| « 0 » dans un prix sans « Offert » | **aucune requête**, et la phrase qui renvoie à « Offert » |
| l'écriture d'une ligne coupée | « Non enregistrée — Réessayer », le pied à la dernière valeur sûre ; la barre du bas → la garde, **l'écran ne part pas** ; « Réessayer » → `POST 201` |
| la mémoire des prix | la requête porte `!inner` et `devis.pro_id` ; 0,28 à 0,54 s à travers le mandataire ; 7 lignes, toutes de A ; B, même filtre : `[]` |
| A passe en franchise | la bande de cohérence ; **aucune écriture** sur les tables du devis |
| P demande un devis, A l'accepte, « Faire un devis » | rien d'écrit avant la première ligne ; puis `source = 'demande'`, le lien, aucun client ; une seconde fois : « Reprendre le brouillon le plus récent » rouvre **le même** |
| A supprime la fiche du client | l'avertissement dit que ses 2 devis resteront ; `DELETE 204` ; ils **restent**, seul `client_id` passe à vide |
| un visiteur sur les trois tables | **401 · 42501** ×3 |
| B, juste après que A a lu son devis | `[]` ×3 ; une ligne chez A : **403** ; modifier, supprimer : 204 et **rien de changé** |
| A écrit `devis_tva` · envoie un total à la main | **403 · 42501** ×3 · 204, total relu **vrai** (105,60 €) |
| la fiche de B · une demande inventée | **400 OP013** · **400 OP013**, jamais 23503 |
| retenue de 501 · `id` déjà pris · écriture plus ancienne que l'horloge · ligne sans numéro | `devis_retenue_check` · **409** 23505 · **400 OP015** · **OP016** |
| 500 lignes d'un coup dans un devis qui en a 1 · 21ᵉ brouillon pour une demande | **OP014** en 612 ms, aucune insérée · **OP017** |
| l'export RGPD de A | `devis_emis` 3, `devis_lignes` 9, `devis_tva` 4 (le taux à zéro compris), `demandes_de_devis` 1, **clé `devis` absente** |
| « Mes devis », lecture coupée | au bout de 6,7 s, « Lecture impossible » — **jamais « Aucun devis »** |
| P supprime son compte | le devis de A **reste**, le lien vide, objet, lieu et total intacts (D3) |
| la phrase des textes légaux (« le seul artisan qui y tient un carnet ou y prépare des devis… ») | **relue en base après le ménage** : vraie |

Ménage : A et B supprimés par le chemin de l'application, comme P avant eux ;
base revenue à 14 comptes / 8 fiches / 21 publications / 1 client /
6 demandes de devis / 3 entreprises / 1 fiche émetteur / **0 devis, 0 ligne,
0 ventilation** / 18 notifications / 5 conversations, aucun compte
`@exemple-opus.test`, les deux SIREN d'essai non réservés. Les deux
preuves `essai` restent (elles expirent d'elles-mêmes) : le connecteur
refuse un `delete`.

#### ESSAYÉ SUR L'IPHONE le 23/10/2026

Par le propriétaire, sur son compte principal (Q5), dans Expo Go ou le build
de développement : « tout me paraît correct », puis « tout fonctionne ». Il
n'a pas détaillé les treize questions de `docs/A-FAIRE.md`.

Ce que la base en dit, relevé par sa FORME seulement (aucun texte, aucun
prix lu) : un brouillon créé à 19 h 17, source `manuelle`, six lignes
(`piece` et `poste`, en `m2` et `forfait`), deux taux. **Les six
identifiants sont des UUID v4 choisis par le téléphone** : la preuve que
`globalThis.expo.uuidv4` existe bien dans son application, ce qui n'était
que DÉDUIT du code d'Expo. L'horloge d'écriture est en millisecondes, comme
prévu. **Aucune quantité n'a de décimale** : la virgule du pavé décimal
(« 2,5 ») n'est donc pas prouvée par ce brouillon.

#### Ce qui n'a PAS été vérifié

- **le détail du toucher sur l'iPhone** (essayé en bloc le 23/10, ci-dessus,
  sans réponse point par point) : le clavier (ce qui reste visible au-dessus
  d'une carte, le pied caché pendant la frappe, les pastilles sous le pavé
  numérique), la virgule du pavé décimal, le pavé numérique du code postal
  du lieu, le pouce sur les rangées et sur le « Faire un devis » de « Pour
  moi » (son `hitSlop`, que le navigateur ignore), les chiffres tabulaires
  d'Inter, **VoiceOver** sur la carte, et **le curseur gardé en touchant la
  barre du bas avec un champ d'en-tête refusé** (au navigateur, le toucher
  retire le curseur) ;
- **Hermes** : le calcul et la file n'ont tourné que sous `node` 22 ;
  l'annulation d'une requête n'a pas été éprouvée sur le téléphone ;
- le correcteur du clavier sur le jargon (« placo », « BA13 ») ;
- **une réponse réellement perdue sur un réseau de chantier** : seules la
  coupure franche au navigateur, deux sessions sur PostgreSQL et une écriture
  envoyée à la main sur la vraie base l'ont jouée ;
- **le plan que PostgREST tire de `!inner`** : sur la vraie base, la requête
  et son temps sont relevés, pas son plan ;
- **la relecture de sécurité du second tour de la base n'a jamais été
  rendue** (conteneur redémarré) ; ses deux importants du premier tour sont
  corrigés et mesurés ;
- **un vrai devis d'un vrai artisan** : il n'en existe aucun.

#### Ce qui reste ouvert

Dans `docs/A-FAIRE.md`, « Après le lot 1 » : c'est là qu'est la liste
complète. Ce que les comptes rendus laissent ouvert, en bref :

- les dix questions de l'essai sur l'iPhone (cahier §7.6) ;
- à confirmer avec le propriétaire : le plafond de 20 devis par demande,
  l'origine d'une suggestion par sa date, le titre de pièce écrit deux fois
  (et les deux retours) quand une carte est ouverte, « Choisir dans mon
  carnet » sur deux lignes à 320 points (C6), la pastille qui revient à
  « À traiter » au retour d'un devis ouvert depuis « Pour moi » ;
- au lot 2 : la remise sur le total ; le refus de remise, qui tiendra le
  régime ; en franchise, le « Total » additionne encore la TVA des lignes
  qui en portent (une bande le signale) ; le recalcul ligne par ligne quand
  un gros compte part (1,6 s pour 100 000 lignes), à remesurer ;
- au juriste : l'assiette de la retenue et une retenue sur un paiement
  unique ; la qualification d'un « Offert » ; ce qu'un franchisé écrit à la
  place de « HT et TTC » ; le taux horaire TTC face à un prix HT ; le taux
  d'une ligne de frais de déplacement sur un devis à deux taux ;
- au lot S : le `truncate` de `clients`, un blocage qui ne cache pas une
  demande déjà reçue, la classe de blancs recopiée sept fois dans quatre
  fonctions SQL (`tient_les_tarifs`, `tient_les_tarifs_publics`,
  `tient_le_devis`, `tient_la_ligne_de_devis`) — huit dans cinq depuis le
  lot P, avec `tient_le_poste` —, plus deux constantes
  JavaScript (`BLANCS_TARIFS`, `BLANCS`) — `verifier-devis` les compare —,
  l'artisan qui peut récrire la demande qui lui est adressée ;
- « jour » n'est dans aucun cas de `cas-devis.json` ; une ligne de « Mes
  devis » déjà chargée ne se relit pas en rouvrant l'écran ; les essais SQL
  ne tournent qu'à la main ; et la ré-acceptation des CGU n'existe toujours
  pas, alors que `VERSION` a encore changé.

### La base de postes — lot P (23-25/10/2026)

Section 50 de `schema.sql`, `src/lib/rapprochement.js` (la clé),
`src/lib/postes.js` (ce que les écrans décident), `src/components/FeuilleAjoutPoste.js`,
`src/components/FeuillePoste.js`, `src/screens/PostesScreen.js`,
`npm run verifier-postes` et `npm run generer-rapprochement`. Le cahier qui
l'a guidé : `docs/CAHIER-LOT-P.md` (archivé le 25/10, avec en tête ce qui a
changé depuis). Troisième lot de l'ordre **T → 1 → P → S → 2**
(`docs/PLAN-DEVIS.md` §10.14 et 10.17). **Aucun paquet nouveau, aucun module
natif : rien à reconstruire** — le build de développement suffit (Expo Go ne
peut plus ouvrir Opus depuis le 25/10, voir « Expo Go ne peut plus ouvrir
Opus »), jamais l'icône « preview » du 17/10.

Un artisan qui a écrit une ligne de devis touche **« Ajouter à ma base »** :
la phrase est rangée **mot pour mot**, avec son unité, et un **prix de
référence** qu'il fixe (proposé depuis la ligne, modifiable, ou laissé vide).
Ensuite, quand il tape une ligne, Opus lui propose ses phrases — **une par
poste, trois au plus** (la même phrase au m² et au mètre linéaire, ou avec et
sans fourniture, fait deux postes, et deux propositions qui le disent). Dans
la ligne ouverte en grand, **au-dessus** de la quantité et du prix : « Votre
prix de référence : 75,00 € / m², fixé le … » — pour être lu avant de taper
le prix ; et **sous** le prix, s'il met autre chose : **« Vous mettez 60,00 €
— c'est voulu ? »**. Une phrase discrète, jamais une fenêtre, jamais un
refus : le prix de la ligne est le sien. « Ma base de postes » (depuis « Mes
devis » et « Mon profil ») les liste, les cherche, les corrige, les retire.
**Rien ne sort** : aucun client ne voit la base, et aucun écran ne la montre à
quelqu'un d'autre que lui.

#### Les réponses du propriétaire

| le 23/10 | réponse |
|---|---|
| construire le lot P ? | **oui** — « non on construit le lot p », alors qu'il avait d'abord cru que la mémoire du lot 1 le faisait déjà |
| les variantes | **mot pour mot** : « il faudrait arriver à reconnaître les phrases, parce que l'artisan pour le même travail a par exemple rajouté un s ; il ne faut pas qu'il y ait trop de propositions, ça pourrait nous perdre » |
| comment un poste entre dans la base | **d'un appui** (« Ajouter à ma base »), choisi parmi deux options ; la mémoire du lot 1 continue de tout retenir seule |
| Q1 à Q4 — quatre choix **annoncés par défaut** (« dis-moi si l'un ne te va pas »), **acceptés sans objection** | **aucun métier** sur un poste ; **le prix de la ligne proposé** comme référence, modifiable ; la référence **seulement dans la ligne ouverte en grand**, jamais dans la liste du devis (un client qui regarde l'écran ne la voit pas) ; un poste **naît d'une ligne de devis**, jamais directement dans « Ma base » |

| le 25/10, juste avant la migration | réponse |
|---|---|
| A — « 10cm » et « 10 cm », une seule phrase ? | **non, deux** |
| B — de deux variantes d'une même phrase, laquelle proposer ? | **la plus récente** |

#### Reconnaître une phrase, sans IA : la clé de rapprochement

Deux phrases sont **la même** si elles ne diffèrent que par les majuscules,
les accents, les **espaces en trop**, la ponctuation (qui compte comme une
espace : « pré-cadre » et « pré cadre » sont la même phrase, pas
« précadre ») et le **s ou le x final** de chaque mot de trois lettres et
plus — un pluriel le plus souvent, mais la règle ne le sait pas : « prix » a
la même clé que « pri ». « Chape sèche », « CHAPES SECHES. » et la même
phrase recopiée d'un PDF ont la même clé. **La clé ne s'affiche nulle part** :
elle sert à rapprocher, et la phrase reste rangée telle qu'il l'a écrite —
c'est elle que le client lira.

Ce qu'elle ne rapproche PAS, à dessein :

- **une autre formulation** (« création d'une dalle béton » / « dalle en béton
  à couler ») : c'est l'agent, plus tard ;
- **« plancher bas » et « plancher BA »** (le béton armé, un autre prix) :
  « bas » garde son s, c'est la seule exception ;
- **les signes qui portent un sens** : `<` devient « inf », `>` « sup », `+`
  « plus » (« plu » une fois le s final retiré, comme le mot écrit), `%`
  « pourcent », `€` « euro », `×` la lettre x — « déplacement < 20 km » et
  « > 20 km » restent deux postes ;
- **« 10cm » et « 10 cm », « BA13 » et « BA 13 »** : une espace entre des
  lettres et des chiffres fait deux phrases (réponse A) ; et « travaux » /
  « travail », dont le pluriel ne se fait pas en s.

> **Une règle, deux écritures, et l'une est ENGENDRÉE.** Le téléphone et la
> base doivent calculer la même clé, sinon l'écran dirait « nouveau poste »
> et la base refuserait un doublon (ou l'inverse), sans un mot. La fonction
> SQL `cle_de_rapprochement()` n'est jamais écrite à la main : `npm run
> generer-rapprochement` la produit depuis la table de `rapprochement.js`,
> comme le SQL du catalogue des métiers. `verifier-postes` compare 188 cas
> écrits à la main (`supabase/cas-rapprochement.json`) et une **empreinte**
> calculée sur chaque point de code : plan de base
> `f7d1ccf4d41f431c125dc9ba2b46bf09`, tout Unicode
> `a4c49da5c8af9023455882d4de7c6152`, identiques des deux côtés.

Trois choix qui tiennent cette parité, et qu'il ne faut pas « simplifier » :

- **ni `normalize`, ni `toLowerCase`, ni `Intl`, ni `lower()` côté SQL** :
  les tables Unicode et les règles de casse diffèrent entre Hermes et
  PostgreSQL, et selon leur version et leur langue (le I turc). La règle
  n'est faite que d'une table explicite, chaque caractère nommé ;
- **`rapprochement.js` est en ASCII pur, commentaires compris**, et la
  fonction SQL ne contient **aucune barre oblique inverse** (la table écrite
  en `chr(n)`) : sous `standard_conforming_strings = off`, une barre dans la
  fonction changeait « Pose des plinthes » en caractères de contrôle ;
- **une garde de 2 000 points de code** en tête de la fonction ET du
  miroir : sans elle, 10 Mo envoyés par n'importe quel compte connecté
  tenaient un processus 39 s malgré le délai de 8 s.

#### Une colonne générée, sous un déclencheur `before update`, se recalcule à CHAQUE écriture

Premier jet : `cle_rapprochement` en colonne générée. Trouvé par la relecture
de la base, puis reproduit avant correction, 999 postes au pire cas : **un
seul ordre qui change le prix de ces 999 postes prenait 60 s** (999 calculs
de la clé), et supprimer leur devis d'origine (la clé étrangère passe à vide)
**59,5 s**. La raison : la table porte un déclencheur `before update`, et
PostgreSQL recalcule alors toute colonne générée stockée à chaque mise à jour
de la ligne, même quand la phrase ne bouge pas (sans déclencheur, il saute
celles dont aucune source ne change) ; et une fonction qui porte
`set search_path` n'est jamais dépliée.

> **C'est une colonne ORDINAIRE, posée par le déclencheur
> `tient_le_poste()`** : à l'insertion, et en modification **seulement si la
> phrase change**. Après : 90 ms pour le même ordre de prix, 97 ms pour la
> cascade. Un client qui envoie une clé fausse reçoit toujours **428C9** (le
> code d'une colonne générée, que `erreurs.js` traduit par « mettez Opus à
> jour »), et la seule écriture acceptée est son recalcul exact. La propriété
> est tenue par un corps de fonction et non plus par le catalogue : l'essai et
> `verifier-postes` la lisent.

Et le contrat qui va avec : **remplacer la fonction ne change AUCUNE clé
rangée.** Toute révision de la règle se fait en une transaction qui verrouille
la table, remplace la fonction et recalcule les clés, après avoir cherché les
doublons qu'elle créerait (section 50.0).

#### Un caractère qui ne se voit pas ne fait pas une autre phrase

Toute la propriété Unicode « Default_Ignorable » — **4 174 points de code**,
dont la plage U+E0000–U+E0FFF (4 096 points, presque tous réservés : 97
étiquettes et 240 sélecteurs de variante y sont attribués) — est retirée par
la clé ; et U+2800, le motif braille vide, devient un séparateur. Avant, les
invisibles courants (U+200B, U+FEFF…) l'étaient déjà, mais la même phrase
suivie d'un U+061C, d'un U+180B ou d'un sélecteur de variante (U+E0100) —
collés d'un PDF — faisait un second poste, identique à l'œil. Ces deux
changements ont fait passer l'empreinte du cahier (`0186e2b8…`) à celle du
code (`f7d1ccf4…`).

#### Le reste de la base, en bref

- **`base_postes` est PRIVÉE** : `pro_id in (select mes_entreprises())`, rien
  pour `anon`, aucun droit de table pour lui ; aucune fonction
  `security definer` ne la nomme ;
- **l'index unique** `(pro_id, md5(cle)::uuid, unite collate "C",
  fourniture_non_comprise)` : la même phrase au m² et au mètre linéaire, ou
  avec et sans fourniture, fait deux postes — leurs prix diffèrent ;
- **1 000 postes au plus** (`OP018`, compté sous un verrou pour SA propre
  entreprise — et pour l'éditeur SQL ou le rôle de service, qui restent
  comptés : une écriture d'un client au nom d'un autre ne doit pas pouvoir
  tenir son verrou) ;
- **la date du prix appartient à la base** (`prix_fixe_le`), comme toutes
  les dates du projet ;
- **le devis d'origine** par une clé composée `(devis_origine_id, pro_id)` —
  d'où un second index unique sur `devis` (`idx_devis_id_pro`) : on ne
  rattache pas son poste au devis d'un autre (23503, sans oracle), et le
  poste survit à son devis (`on delete set null`) ;
- **une modification ou un retrait tardifs ne gagnent pas** : chacun est
  conditionné sur `modifie_le` ; arrivé après un plus récent, il ne touche
  aucune ligne et l'écran dit « modifié entre-temps ». **Un AJOUT tardif,
  lui, n'est pas couvert** : un poste retiré peut revenir si un premier envoi
  resté en route arrive après (essai 50, cas 17) ; il se voit dans « Ma base »
  et se retire de nouveau ;
- **l'export RGPD** porte `ma_base_de_postes`.

#### Ce que tient l'écran — et le défaut de classement trouvé sur la vraie base

`postes.js` porte tout ce que les écrans décident, en fonctions pures que
`verifier-postes` fait tourner : trois propositions au plus, trois lettres
avant la première, le **degré de correspondance d'abord**, puis, à degré
égal, un poste de la base avant la mémoire (et un poste masque la ligne de la
mémoire qui a sa clé), la recherche de la page, l'avertissement d'unité. Sur
15 sabotages d'écran, 14 passaient avant ce déménagement ; après, 13 ne se
posaient plus (le code avait changé de forme), et **aucun des 46 sabotages
posés à leur place** — les 2 encore posables, 33 transposés là où vivent
désormais les règles, 11 pour les défauts de la relecture — **ne passe**.

Le 25/10, sur la vraie base, en tapant « creation de la dalles » : la bonne
phrase arrivait **derrière** une voisine. Le degré de correspondance ne
comparait ce qu'on tape qu'à la phrase « à plat » : à cause du s en trop, la
bonne phrase n'était plus trouvée que par sa clé (degré 1, « trouvée par le
pluriel seulement »), et une voisine, « CREATION DES DALLES EN BETON… », qui
contenait chaque mot tapé (degré 2, « contient »), passait devant. (Le
message du commit `ddb6a5e` inverse les deux degrés ; un message de commit
ne se récrit pas, c'est ici qu'il est juste.)

> **Le degré se mesure aussi sur les phrases privées de leurs pluriels.**
> « Dalles » met « Dalle béton » au degré 4 (« commence par »).
> `verifier-devis` (cas 33 bis) et `verifier-postes` (cas 44 bis) le font
> tourner. **Aucun essai en démonstration ne l'avait vu** : les phrases de
> démonstration ne se ressemblent pas assez.

Trois choix d'écran faits sans lui, à lui montrer : « réf. » dans les
propositions (la place, à 320 points) ; la phrase de sortie raccourcie (« Ce
n'est pas le même travail ? Changez un mot de la ligne (un s, un accent ou une
majuscule ne suffit pas). ») ; « Au jour » pour l'unité `jour` plutôt que « À
la journée ». Et deux textes : la fin de « Vos tarifs et vos prix » dans les
textes légaux (l'engagement de l'éditeur couvre aussi les phrases :
`VERSION = '2026-10-24'`), et, sous « Confirmer la suppression » d'un client
qui a des devis, deux paragraphes rouges sous une ligne grise (« Définitif… »).

#### La migration : 101 Ko, envoyés sous forme « compacte et gardée »

`apply_migration` prend le TEXTE de la migration dans l'appel : on ne lui
passe pas un fichier. Or celle-ci faisait **101 077 octets**, dont la table de
la clé — des milliers de `chr(n)` — qu'il aurait fallu recopier sans une
faute.

> **Un bloc `do` qui refabrique ce qui est régulier, et qui vérifie avant
> d'exécuter.** Les quatre suites régulières (9, 5, 6 et 255 lignes de
> `chr()`) et les 258 espaces d'une chaîne se reconstruisent par
> `generate_series` et `repeat` ; le bloc compare le **md5** du texte obtenu
> à celui du fichier simulé, et **n'exécute RIEN** s'il diffère. 33 113
> octets. Éprouvé : identique au fichier sur deux copies (même empreinte du
> catalogue), et trois sabotages (une espace, un chiffre, une suite
> raccourcie) refusés sans rien appliquer.

L'ordre `alter column … drop expression if exists` de la section 50.2 (pour
une base d'essai qui aurait reçu la forme générée) n'a pas été envoyé : il
porte « drop », et le 17/10 un `drop column` avait expiré par le connecteur.
Il est remplacé par une garde qui arrête tout si la colonne est encore
générée.

**Appliquée le 25/10 à 11 h 12, heure de Paris** — migration
`lot_p_base_de_postes`, version `20261025101221` en UTC ; ce jour-là est
celui du passage à l'heure d'hiver, donc UTC+1 —, avec l'accord du
propriétaire (« Oui, vas-y »), puis comparée :

- **avant**, la vraie base contre l'imitation (`git show d75217d`) : les
  écarts sont tous connus — le droit `m` (MAINTAIN) de PostgreSQL 17,
  `entreprise_registre.gele`, `admin_basculer_metier`, « lecture demandes
  visiteur », l'U+00A0 de `emetteur_denomination_ei_check`, des corps de
  fonction sans leurs commentaires (89 sur 89 identiques une fois
  normalisés), **l'ORDRE PHYSIQUE des colonnes de quatre tables** (l'histoire
  de leurs ajouts ; la migration n'insère jamais par position) et pgcrypto,
  posé par le prélude local seulement ;
- **après** : les 30 lignes de catalogue ajoutées ou changées — la table et
  ses objets, `mes_donnees()` récrite, et `idx_devis_id_pro` sur `devis` —
  identiques à la copie locale, au droit `m` de PostgreSQL 17 près ; les
  **133 autres groupes inchangés** ; les md5 des trois corps
  (`cle_de_rapprochement`, `tient_le_poste`, `mes_donnees`) ceux de la
  simulation ;
- **l'empreinte de la clé CALCULÉE PAR LA VRAIE BASE** — `f7d1ccf4…` sur les
  63 487 points du plan de base, et les plans 1 et 14 identiques au
  PostgreSQL 16 local. Elle passe par le connecteur PRINCIPAL, avec
  l'accord du propriétaire : **le rôle de `SupabaseLecture` ne peut pas
  exécuter la fonction** (accordée à `authenticated` seul). « Tout Unicode »
  d'un bloc prend 4 minutes : trop long pour une requête.

**Les avertissements des commits `92c3804`, `1144750` et `7a8cc10` — « NE PAS
METTRE CETTE VERSION SUR LE TÉLÉPHONE » — ne valent plus depuis le 25/10 à
11 h 12** : « Ma base de postes » trouve sa table. Un message de commit ne se
récrit pas ; c'est ici qu'on dit qu'il a vieilli.

#### Vérifié avant la vraie base

Trois relectures adverses (base, écran, textes) ; chaque problème qui se fait
tourner reproduit avant d'être corrigé — quelques-uns de la relecture
« textes » (TEXTES5, TEXTES13) seulement relus, faute de pouvoir se produire
en démonstration ; `schema.sql` rejoué deux fois sur une base neuve ;
`essais-section-50.sql` joué deux fois — **184 valeurs justes sur 184, 50
refus, tous rattachés à l'annonce qui les nomme** ; les 26 autres fichiers
d'essais identiques au relevé d'avant (quatre écarts, tous expliqués) ; la
parité de la clé sur tout Unicode ; les 51 contrôles ; le linter à 32 ; les
paquets iOS et Android lus ; `mesure-devis` à 450 mesures sans échec. Et le
banc des sabotages : **326 posés, 323 refusés** par la vérification visée —
trois verts, tous expliqués : la contre-épreuve 42h, voulue ; un X5 mal posé,
reposé puis refusé ; X11, une mutation équivalente —, dont 35 rejoués aussi
sur une base PostgreSQL, après qu'un trou de contrôle (le 42b) a été trouvé et
fermé. (Le message du commit `7a8cc10` disait « 360 » : il comptait deux fois
les 35 rejoués ; celui de `c2e82d1`, « 326 posés, 325 refusés », oubliait X5
et X11.)

Après la correction du classement (25/10) : les 51 contrôles, le linter à 32,
`mesure-devis` à **450 sans échec**, les deux paquets lus (1 « Exported »,
0 « Import stack »), et trois sabotages de la correction elle-même —
l'ancienne règle remise, puis chacune de ses deux moitiés retirée seule —,
tous trois refusés par `verifier-devis` ; `verifier-postes` refuse l'ancienne
règle et la moitié « degré 4 », mais pas la moitié « degré 3 » retirée seule.
**Le banc complet des sabotages, lui, n'a pas été rejoué** après cette
correction.

#### Essayé sur la VRAIE base, et comment

Par le chemin de l'application, avec un artisan A, un concurrent B et un
particulier P **à Brest**, jetables `…@exemple-opus.test`, SIRET fictifs (les
preuves `essai` déjà en base, réutilisées), `enregistrer_vues` neutralisé ;
puis, pour la limite de 1 000 postes et la mesure au navigateur, **A recréé**
avec la même adresse — quatre comptes en tout, tous supprimés :

| | relevé |
|---|---|
| A ouvre « Ma base de postes », vide | « Votre base est vide », et comment la remplir ; aucune écriture |
| A chiffre une ligne, « Ajouter à ma base » | la feuille propose le prix de la ligne ; `POST base_postes 201` |
| une ligne neuve, « Creation des dalles en beton » | **une** proposition : la phrase rangée, « 60,00 € / m² · réf. du 25/10/2026 » |
| A met 75 € au lieu de 60 € | « Vous mettez 75,00 € — c'est voulu ? » ; « Changer ma référence » écrit 75 € |
| après rechargement complet | la référence et l'écart reviennent de la base |
| la même phrase au mètre linéaire, puis fourniture non comprise | trois postes, et **trois** propositions qui se distinguent par l'unité et la fourniture |
| « creation de la dalles » | la bonne phrase **en tête** (après la correction du classement) |
| la page : corriger une phrase et fixer son prix (« Pose de plinthes en chêne massif », 12,50 €), retirer le prix d'un poste, puis retirer un poste | `PATCH 200` ×3 avec « Changer ma référence », `DELETE 200` ; le prix retiré se relit vide en base (`prix_reference_centimes` et `prix_fixe_le`), « Prix non fixé » à l'écran ; la liste suit |
| la lecture de la base coupée | « Liste non actualisée… Réessayer », la liste déjà lue reste |
| un visiteur | **401 · 42501** en lecture comme en écriture |
| B lit, modifie, retire les postes de A | `[]` ×3 ; écrire au nom de A : **403** |
| B rattache SON poste au devis de A | **409 · 23503**, sans dire si le devis existe |
| P se crée un poste | **403** |
| A envoie une clé fausse (insertion, modification) | **400 · 428C9** ×2 |
| A ajoute, par l'API, trois vraies variantes (majuscules et pluriel, minuscules et point final, espaces doublés et pluriels) | **409 · 23505** ×3 sur `idx_base_postes_rapprochement` (l'écran le traduit par « ce poste existe déjà ») |
| …le premier essai « au pluriel » | « CREATION DES DALLES… », à qui il manquait « la » : une AUTRE phrase, acceptée (201) — c'est elle qui a joué la voisine du défaut de classement |
| un prix de 0 · l'unité « ml » · une phrase de blancs | **400** · `base_poste_prix_check`, `_unite_check`, `_designation_check` |
| une date de prix envoyée (2001) · `pro_id` et devis d'origine changés | ignorés : la base garde les siens |
| une écriture tardive (ancienne `modifie_le`) | **0 ligne** |
| l'export RGPD | A : `ma_base_de_postes`, ses postes ; B et P : la clé, vide |
| **999 postes d'un envoi** (1 000 avec « Le poste de trop », rangé par un premier essai) | 201 en 3,6 s ; la lecture de l'application les rend **tous** (`content-range 0-999/1000`, 1,0 s à travers le mandataire) — la limite de lignes de l'API ne coupe pas : elle vaut au moins 1 000, sa valeur exacte n'est pas connue |
| le 1 001ᵉ | **400 · OP018**, la phrase complète |
| « Ma base de postes » à 1 000 postes, processeur bridé six fois | affichée en **2,3 s** (lecture comprise), **13 cartes montées** sur 1 000 ; la recherche, **58 ms par lettre** en moyenne (87 au pire), en tapant « numero 0999 » — qui finit sur une liste vide, les postes allant de 0000 à 0998 ; « 0998 » en trouve un |
| une ligne de devis tapée avec 1 000 postes en base, même bridage | **57 ms par lettre** en moyenne (111 au pire), trois propositions, les bonnes |

Comptes supprimés par le chemin de l'application ; base revenue à 14 comptes
/ 8 fiches / 21 publications / **0 poste**, aucun compte `@exemple-opus.test`.
Les deux preuves SIRET `essai` déjà en base ont été réutilisées (réécrites
pour les adresses de l'essai) : elles restent, et expirent d'elles-mêmes — le
connecteur refuse un `delete`.

Deux leçons d'outil, au passage :

- **le paquet servi par Metro était périmé** après la correction du
  classement : le module chargé dans la page rendait encore l'ancien degré.
  Relancer `npx expo start --web -c` (la leçon du 15/10), et vérifier le
  MODULE chargé, pas seulement le fichier ;
- **`pkill -f "expo start"` a tué mon propre terminal** : le motif se trouvait
  dans la ligne de commande du shell qui le lançait. On arrête un serveur par
  son numéro de processus.

#### ESSAYÉ SUR L'IPHONE le 25/10/2026

Par le propriétaire, sur son compte principal, dans le build de développement
reconstruit le jour même (voir la section suivante) : « j'ai testé sur mon
iPhone et tout fonctionne correctement sur mon application Opus ». Il n'a pas
détaillé les onze questions de `docs/A-FAIRE.md`.

Ce que la base en dit, relevé par sa FORME seulement (aucune phrase, aucun
prix lu) : **3 postes**, tous sur son compte principal — celui
d'administrateur, ni un compte jetable ni celui du frère —, rangés entre
16 h 48 et 16 h 57 (heure de Paris), depuis **2 devis** différents, en `m2` et
en `forfait`, **tous avec un prix de référence** dont la date a été posée par
la base, et **un modifié après coup**. L'ajout d'un appui, la feuille d'ajout
et une modification sont donc passés par le téléphone jusqu'à la vraie base.

Ce que ces lignes NE prouvent PAS : la clé sous Hermes. Le téléphone n'envoie
jamais la clé — c'est la base qui la calcule —, donc trois postes acceptés ne
disent rien de la clé que le téléphone calcule pour PROPOSER. Seule la
question « la même phrase avec un s en plus ne donne qu'une proposition » le
dit.

**Et il y a répondu, le même jour** : « si je rajoute une lettre, la
proposition de phrase reste la même ». C'est la PREMIÈRE fois que la clé
tourne sous Hermes avec un témoin : une phrase qui ne diffère d'un poste que
par un s ne se reconnaît PAS sur la phrase « à plat » — seule la clé, calculée
par le téléphone, la retrouve. Ce qu'il n'a pas dit, et qu'il faut garder en
tête : quelle lettre, ni où. Une lettre ajoutée au BOUT de ce qu'on tape, tant
que le texte reste le début de la phrase rangée, garderait la même
proposition sans la clé. C'est donc un bon signe, pas une preuve sur tout
Unicode — et « Les » (rien ne doit être proposé) n'a pas été rapporté.

#### Ce qui n'a PAS été vérifié

- **le détail du toucher sur l'iPhone** (essayé en bloc le 25/10, ci-dessus,
  sans réponse point par point) : le clavier sous la feuille d'ajout et sous
  la carte, la virgule du pavé décimal, les propositions au pouce, VoiceOver ;
- **Hermes, au-delà de la lettre ajoutée** : la parité complète de la clé
  n'est prouvée que sous `node` 22 et PostgreSQL ; au téléphone, seul le cas
  « une lettre de plus, la même proposition » est rapporté (ci-dessus). Une
  différence de moteur sur un caractère rare ne se verrait que sur une
  variante qui donnerait deux propositions au lieu d'une ;
- **« tout Unicode » sur la vraie base d'un seul bloc** : seulement le plan de
  base et les plans 1 et 14 ;
- **à l'écran, les états « modifié entre-temps » et « poste absent »** : ils ne
  se produisent pas en démonstration, et sur la vraie base seule la base a été
  éprouvée (une écriture tardive ne touche aucune ligne) ; leurs phrases ne
  sont tenues que par `verifier-postes`, qui fait tourner les fonctions ;
- **sur la vraie base** : la garde des 2 000 points appelée directement, les
  signes « < » et « > », « bas » / « BA », la suppression d'un devis
  d'origine, et le passage de la feuille d'ajout à « Ce poste existe déjà » à
  l'écran (les trois variantes refusées l'ont été par l'API) — tous éprouvés
  sur PostgreSQL 16 (essai 50) ou en démonstration ;
- **la page « Ma base de postes » à 1 000 postes au doigt** : le navigateur
  bridé dit que la liste ne monte que ce qu'on voit et que la frappe tient ;
  le ressenti, lui, ne se juge que sur l'iPhone ;
- **un poste d'un AUTRE artisan** : la vraie base n'en compte que trois, ceux
  de l'essai du propriétaire sur son propre compte.

#### Ce qui reste ouvert

Dans `docs/A-FAIRE.md`, « Après le lot P ».

### Expo Go ne peut plus ouvrir Opus — le SDK 58 (25/10/2026)

Signalé par le propriétaire en voulant essayer le lot P sur son iPhone :
« l'application refuse de s'ouvrir », et dans son terminal :

    iOS  ERROR  Project is incompatible with this version of Expo Go
    • The installed version of Expo Go is for SDK 58.0.0.
    • The project you opened uses SDK 57.

**Ce n'est pas le code d'Opus.** Expo Go, sur iPhone, ne connaît qu'UN SDK —
le dernier — et l'App Store le met à jour tout seul. Le SDK 58 est sorti le
15/10 ; le plan l'avait prévu (`docs/PLAN-DEVIS.md`, l.3014 : « la prochaine
Expo Go des stores ne prendra que le SDK 58 »), et la mise à jour est arrivée
sur son téléphone avant le 25/10. On ne peut pas réinstaller une
ancienne Expo Go sur un iPhone.

> **Depuis le 25/10, Opus ne s'ouvre sur l'iPhone QUE dans le build de
> développement** (construit par `eas build --profile development` ; depuis
> le 26/11, c'est l'icône « **Opus Dev** »). Toute phrase de ce dépôt qui dit
> « Expo Go ou le build de développement » décrit ce qui était vrai avant ;
> `npx expo start --go` ne sert plus à rien sur un vrai iPhone.

Le terminal le disait déjà : « Using development build », et un code QR en
`exp+opus-project://`. Ce code s'ouvre avec l'appareil photo de l'iPhone, ou
depuis la page de lancement du build de développement — **pas depuis Expo
Go**. Depuis le 26/11, seule Opus Dev déclare ce lien (`addGeneratedScheme`,
`app.config.js`) : une future « preview » n'y répondra pas (mesuré par
`prebuild` dans l'épreuve du commit A, pas encore vu sur une vraie preview).

**Et la question à poser d'abord : QUELLE application il a ouverte ?**
Jusqu'au 26/11/2026, les profils `development` et `preview` portaient la
même identité (`com.opusproject.app`) : installer l'un remplaçait l'autre,
sans prévenir — c'est ce qui était arrivé le 17/10. **Depuis la
reconstruction du 26/11 (étape 2c-0), ce n'est plus le cas** : le profil
`development` construit « Opus Dev » (`com.opusproject.app.dev`), le profil
`preview` construira « Opus » (`com.opusproject.app`). Les deux vivent côte à
côte, et le NOM sous l'icône dit laquelle on ouvre.

| sur l'iPhone | c'est | ce qu'il faut faire |
|---|---|---|
| « **Opus Dev** », icône noire avec la pastille « DEV » ; elle s'ouvre sur le lanceur (« Development servers ») | le build de **développement**, construit le 26/11 | `npx expo start` sur le PC (sans `APP_VARIANT`), même Wi-Fi, toucher le serveur |
| « **Opus** », icône orange ; elle s'ouvre directement sur Opus | une **« preview »**, au code figé à sa construction | pour essayer du code neuf : Opus Dev. **Aucune preview n'est construite au 26/11** (étape 7 de 2c-0, quand il voudra) |
| « **Opus-Project** », icône carrée par défaut d'Expo | l'ancien build (25/10) | **supprimé par le propriétaire le 26/11.** S'il réapparaissait, ne pas s'en servir : il ne contient pas les modules de 2c-0 |

**Migrer au SDK 58 ne règle pas le fond** : Expo Go passera au SDK 59 un jour,
et le problème reviendra. La migration reste une décision du propriétaire
(`docs/A-FAIRE.md`), et elle se fera avec une reconstruction du build de
développement, jamais pour rendre Expo Go utilisable.

Au passage, `npx expo install --check` demandait deux petites mises à jour
(`expo` 57.0.31, `expo-notifications` 57.0.24, publiées les 21 et 22/10).
**Elles ne causaient pas cette panne, et elles ne se font pas seules** :
`expo-notifications` est un module natif, donc la mise à jour se fait EN MÊME
TEMPS qu'une reconstruction du build de développement, jamais entre deux.

**Le 25/10, son icône Opus s'est révélée être la version « preview » du
17/10** (« une ancienne version, le devis n'existe pas »). Une reconstruction
s'imposait : les deux mises à jour ont été faites JUSTE AVANT, dans le dépôt
(`npx expo install --fix`, puis les 51 contrôles, le linter à 32, les paquets
iOS et Android lus), pour que la nouvelle construction parte de versions
alignées. Elles n'existent sur son téléphone qu'une fois le build de
développement reconstruit et réinstallé.

**Reconstruit et réinstallé le 25/10/2026**, par le propriétaire : « c'est bon,
j'ai installé, ça fonctionne ». Son icône Opus est donc désormais le build de
**développement**, avec `expo` 57.0.31 et `expo-notifications` 57.0.24 ; la
version « preview » du 17/10 n'est plus sur son téléphone (même identité :
l'une a remplacé l'autre). Et le lot P y a été essayé le jour même (section
précédente).

> **Ce build du 25/10 n'existe plus** : le 26/11, la reconstruction de
> l'étape 2c-0 a installé « Opus Dev » À CÔTÉ de lui, puis le propriétaire
> l'a supprimé (« Opus-Project »). Voir « La reconstruction de
> l'application — étape 2c-0 ».

### Le stockage et le badge suspendu — lot S-a (25-26/10/2026)

Section 51 de `schema.sql`, `src/lib/verification.js`,
`supabase/cas-badge.json` (engendré par `scripts/generer-cas-badge.mjs`),
`npm run verifier-stockage`. Premier des quatre sous-lots du lot S (sécurité,
ordre **T → 1 → P → S → 2**) ; le cahier est un document de travail de la
session (`cahier-v2.md`), il sera archivé dans `docs/` à la fin du lot S.

#### R1 : des règles RLS s'ADDITIONNENT — prouvé sur la vraie base

Deux règles GÉNÉRALES de la section 13 (« remplacement de mes fichiers »,
« suppression de mes fichiers ») valaient pour TOUS les espaces de stockage.
Mesuré le 26/10 par l'API de stockage réelle, avec un compte particulier
jetable, AVANT la migration :

| | avant | après |
|---|---|---|
| envoyer un document privé neuf | 200 | 200 |
| le **remplacer** sous le même nom (`x-upsert`) | **200** | 403 (RLS) |
| le **déplacer** de `documents` vers `publications` | **200** | refusé (« Object not found ») |
| le lire **sans compte** à l'adresse publique | **200 — la fuite** | 400 |
| supprimer un document privé | **supprimé** | rien de supprimé |
| envoyer puis retirer SA photo publique | 200 | 200 (décision D5) |
| lister l'espace `publications`, sans compte | **5 dossiers** | 0 |
| …avec un compte | 5 | 1 — le sien |

> **Le `move` de storage-api est un UPDATE** : la règle « remplacement »
> autorisait donc aussi à sortir un Kbis de l'espace privé vers l'espace
> public. Et une absence de règle « à soi » ne ferme rien tant qu'une règle
> plus large existe déjà.

La règle tenue depuis : **personne ne remplace un fichier** (`using (false)
with check (false)`), **on ne retire que SES photos publiques** (avatars,
bannières, publications), et **la lecture par l'API ne voit que son dossier**
— les images publiques restent servies par leur adresse publique, sans RLS.
`src/lib/storage.js` envoie avec `upsert: false` et en POST, et un 409 dit
« Opus ne remplace jamais un fichier » (`erreurs.js`, avant le 23505).

#### Le stockage de production est VERSIONNÉ, le modèle local non

Relevé avant la migration : la vraie table `storage.objects` porte des index
de versions (`idx_objects_current_version`, `objects_bucket_id_name_version_key`…),
pas l'index unique `(bucket_id, name)` que `local-prelude.sql` pose pour
imiter un envoi qui remplace. **L'essai SQL modélise, l'essai HTTP prouve** :
c'est pourquoi R1 a été éprouvé deux fois par l'API réelle, avant et après.

#### Le badge suspendu — décision D4 du propriétaire

« Garder la règle » (25/10) : remplacer OU retirer une pièce VALIDÉE (Kbis ou
attestation d'assurance, y compris renouvelée) **suspend le badge**, jusqu'à
ce que l'administration le rende ou le refuse. Tenu par `tient_le_profil_pro()`
(point 4) : pièce suspendue, `badge_suspendu_le` posé par la BASE, une
notification qui dit le retrait quand c'en est un, et **les métiers figés
pendant la suspension** (`tient_les_metiers()`), sinon le badge rendu
attesterait un métier que personne n'a contrôlé. Trois verrous trouvés par les
relectures, et pas à l'œil :

- **la suspension levait OP009** (`rattacher_mon_siret`, qui ne testait que
  `verifie`) : l'artisan rattachait n'importe quel SIRET, et le badge revenait
  à côté ;
- **l'administration validait la pièce qu'elle n'avait pas vue** : l'écran
  appelle désormais `admin_valider_pieces`, qui compare les chemins montrés
  aux chemins rangés et refuse (`OP024`) s'ils ont changé ; et
  `admin_verifier_pro` refuse de valider une pièce RETIRÉE ;
- **une fiche rangeait le Kbis d'un AUTRE** (un chemin lisible) :
  `pro_pieces_dossier_check` exige que chaque pièce soit dans son propre
  dossier. Vérifié sur la vraie base avant de la poser : 0 fiche hors dossier.

La fiche suspendue passe **en tête** de la file de l'administration. Une
fonction de signature nouvelle (`admin_valider_pieces`) plutôt qu'un
paramètre ajouté à `admin_verifier_pro` : ajouter un paramètre crée une
SURCHARGE (section 34).

> **La règle de l'écran est éprouvée sur la sortie de la base.**
> `apresEnvoiDesPieces()` redit la règle du déclencheur pour que l'écran
> n'affiche pas un état déjà quitté. `scripts/generer-cas-badge.mjs` fait
> jouer **768 situations** par le VRAI déclencheur sur un PostgreSQL local et
> les range dans `supabase/cas-badge.json` ; `verifier-stockage` fait tourner
> la fonction de l'écran sur les mêmes entrées : même fiche, et l'avertissement
> avant envoi part exactement quand la base notifie. **À relancer, et le
> fichier à commiter, dès que la règle de la base change.**

#### Ce qui reste en ligne — les textes disent la vérité, écrite une fois

La fonction `compte` ne touche pas à Cloudinary : **les vidéos et les
musiques restent en ligne** après la suppression de la publication comme du
compte. Les textes disaient « vos données sont effacées » à cinq endroits.
Trois constantes de `src/data/legal.js`, servies aux textes ET aux écrans :
`CE_QUI_RESTE_EN_LIGNE` (Cloudinary, « pour la plupart » — sans Cloudinary
configuré une vidéo va chez Supabase), `CE_QUI_EST_GARDE` (l'écran de
suppression ne dit plus « rien n'est récupérable ») et
`CE_QUE_LA_SUPPRESSION_GARDE` (supprimer une publication laisse ses fichiers,
et son entrée de portfolio). Les mentions légales nomment Cloudinary comme
**second hébergeur** (`EDITEUR.hebergeurVideos`, adresse et pays à relever par
le propriétaire, exigés dès que `STATUT` quitte `'essai'`), et la clause de
propriété intellectuelle **garde la durée** de l'autorisation (CPI L.131-3).

`verifier-legal` vérifie **phrase par phrase** qu'une promesse d'effacement
dit son exception, refuse tout délai promis dans ces phrases, et ne lève la
garde Cloudinary que si `EFFACEMENT_CLOUDINARY` est coché ET que la fonction
`compte` appelle vraiment l'API de suppression — un mot dans un journal ne
suffit plus. Et l'échec partiel d'une suppression de compte ne dit plus
« bien supprimées » ni « écrivez-nous sous 48 heures » (une adresse qui
n'existe pas) : l'application LIT ce que la fonction `compte` a retiré.

#### Vérifié, et comment

`schema.sql` rejoué deux fois sur une base neuve, les 28 fichiers d'essais
(dont `essais-section-51a.sql`, réécrit pour prouver la règle D7 sur de
vraies données), les 52 contrôles, le linter (32, tous antérieurs), les
paquets iOS et Android. Sabotages : 65 refusés sur 68, chacun par la
vérification visée ; les 3 verts sont des mutations équivalentes (un badge
accordé suppose les deux pièces validées). La migration, construite depuis
`schema.sql` sans un ordre qui commence par `drop`, `delete` ou `truncate`,
simulée deux fois sur une imitation de la vraie base (`git show e9b6e27`) :
même empreinte qu'une base neuve, à l'ordre physique des colonnes près.
**Appliquée le 26/10/2026 vers 6 h 37** (heure de Paris), avec l'accord du
propriétaire ; relevé après : les 7 fonctions, les 3 règles du stockage, la
colonne et la contrainte identiques à l'imitation migrée. Puis l'essai
ci-dessus, et le ménage par le chemin de l'application : base revenue à
14 comptes / 8 fiches / 21 publications, aucun compte ni fichier d'essai.

**Les avertissements des commits `37783ad` et `a96b3e6` — « ne pas faire
`git pull` avant la migration » — ne valent plus.** Aucun module natif :
`git pull` puis `npx expo start -c` suffisent.

**Ce qui n'a PAS été vérifié** : rien sur l'iPhone ; la suspension du badge
n'a été éprouvée que par les essais SQL et les 768 cas, pas par un vrai
remplacement de pièce sur la vraie base (il faudrait un compte pro vérifié) ;
`badge_suspendu_le` reste lisible par tout compte connecté (B4, reporté à
S-d). La suite est dans `docs/A-FAIRE.md`, « Après le lot S-a ».

### Un dictionnaire n'est pas une liste — la notification qui plantait (26/10/2026)

Trouvé en filmant les vidéos promotionnelles : toucher une notification qui
mène à une publication rangée dans un chantier faisait **planter
l'application** (écran blanc, « chantiers.find is not a function »), depuis
le 07/10, sur la vraie base comme en démonstration. `OpusApp` tient les
chantiers dans un DICTIONNAIRE et le passe tel quel ; la page d'une
publication le parcourait comme une LISTE. L'essai du 07/10 portait sur des
publications sans chantier.

> **Une même donnée passée sous deux formes à deux écrans finit par être lue
> sous la mauvaise.** `verifier-chantier` relève chaque écran qui reçoit
> `chantiers={chantiers}` et refuse une méthode de liste sur ce dictionnaire.

Vérifié au navigateur : la notification ouvre la publication, son chantier et
le commentaire ; l'ancien fichier remis, le même essai rend l'écran blanc.
Pas vérifié sur l'iPhone.

### Les défauts relevés au tournage — et la démo qui prêtait des noms (26/10/2026)

Le tournage des vidéos promotionnelles (25/10, en mode démonstration) a
relevé treize défauts possibles. Chacun a été **reproduit** par un premier
agent, puis **contre-examiné** par un second chargé de le réfuter, avant
qu'une ligne ne soit changée. Neuf étaient vrais, un était faux (les lignes
de devis sans accents sont VOULUES : elles montrent la reconnaissance des
phrases du lot P), trois partiels.

#### Ce qui a été corrigé, à l'écran seulement

| | le défaut | la correction |
|---|---|---|
| D1 | l'encart des demandes promettait « visible des seuls pros du métier » ; la base l'ouvre à tout pro (section 30.1), personne n'est prévenu, les photos sont dans un espace public | le texte dit vrai ; la démo ne montre plus au particulier les demandes des autres. **Et le bandeau qui suit « Publier » disait encore « les pros du métier vont la recevoir »** — trouvé au second tournage : il dit maintenant « les professionnels d’Opus la voient dans leur onglet Demandes » |
| D2 | « 3 avis vérifiés », « Avis clients vérifiés » : TOUS les avis sont comptés et listés, vérifiés ou non | « 3 avis », « Avis clients » ; le badge de chaque avis reste |
| D3 | « C'est ce qui distingue Opus d'un groupe Facebook » | retiré |
| D4 | « Voir tout le fil », « Tout effacer » et les puces de note de la loupe : **17 px de haut** | 44 px |
| D5 | une confirmation de deux lignes collait aux deux bords | `maxWidth: '88%'`, comme l'erreur |
| D6 | les aides de la demande de devis en orange, lues comme des erreurs | gris |
| D7 | « Profil » allumé sur la fiche de N'IMPORTE QUEL artisan | seulement sur la sienne |
| D8 | « 4.3 », « 2.4 km », « 1.5–3 h » | `decimal1()` et `virgule()`, `formats.js` |
| D9 | la barre d'actions vivait DANS le geste du double appui | une sœur posée par-dessus |
| — | « Pour moi » jamais lue affichait « Aucune demande » à mi-glissement | « jamais lues » = chargement |

> **`viser()` rend un NOMBRE, pas un style.** `{...viser(TOUCHE)}` dans un
> objet de style ne pose RIEN — la loupe l'avait depuis sa création.
> `verifier-cibles` le refuse désormais.

> **Un geste porté par un PARENT reçoit aussi les appuis de ses enfants**
> (UIKit comme le navigateur), et `pointerEvents="box-none"` n'y change
> rien. Un bouton ne vit jamais dans un `<DoubleAppui>` : `verifier-fil`.

> **Chez un particulier, `myProId` n'est pas « personne »** : c'est le
> PREMIER artisan chargé. Toute comparaison à `myProId` regarde `userType`
> d'abord — sinon le particulier voyait « Terminer » et « Demander le
> récit » sur le chantier de cet artisan (relevé en vérifiant D7).

Et un défaut de méthode, retrouvé : **le serveur Metro a servi un
`OpusApp` périmé** pendant une mesure — la correction de « Pour moi »
semblait sans effet. On vérifie le paquet servi (`curl
/index.bundle?platform=web&dev=true | grep`), pas seulement le fichier.

#### La démonstration prêtait des noms, des numéros, et se démentait

Relevé dans l'annuaire Sirene : **« Faure Charpente » est une société
active de charpente**, « Dubreuil Plomberie - Chauffage » aussi, « Renaud
Élec » l'enseigne d'un électricien, « BricoPro » une enseigne de négoce,
« AssurBTP » le nom commercial d'un courtier — avec des offres chiffrées
inventées. Et les sept numéros de téléphone tombaient dans des tranches
**attribuées** (fichier MAJNUM de l'Arcep) : ils pouvaient appartenir à
quelqu'un. Les vidéos publicitaires les montraient.

> **Une démonstration qui sert à la publicité ne prête rien à personne.**
> Noms inventés, cherchés dans Sirene (zéro entreprise ne porte ces mots) ;
> numéros dans les six racines que l'Arcep réserve à la fiction (`01 99
> 00`, `02 61 91`, `03 53 01`, `04 65 71`, `05 36 49`, `06 39 98`) ;
> publicités sans offre chiffrée. `npm run verifier-demo` refuse le retour
> d'un ancien nom et tout numéro hors de ces racines.

La base des marques de l'INPI n'a **pas** pu être consultée (pas d'accès
sans compte) : à faire avant toute publicité payante.

La démonstration se démentait aussi, et rien ne le disait : un badge
« vérifié » sur une fiche sans Kbis (la base l'interdit), une notification
« Marc Dubreuil vous demande un devis » pour une demande de « Marc
Dumont », une réponse annoncée que la feuille ne montrait pas (la démo
rendait `[]` pour toutes les annonces), un récit de chantier qui gardait la
charpente puis la reposait. `verifier-demo` et `verifier-place` les font
tourner.

#### Des photos libres de droit à la place des dégradés

Demandé par le propriétaire le 26/10 : « ajoute des photos libres de droit
pour enlever les dégradés de couleur ». **22 photos**, dans `assets/demo/`,
désignées dans `demo.js` par une clé (`'demo:chantier-fondations'`) et
résolues par `src/data/photos-demo.js` — `demo.js` reste ouvrable par
`node`, qui ne sait pas charger une image.

> **CC0 ou domaine public, et rien d'autre.** Même CC-BY obligerait à citer
> l'auteur dans l'application ET dans chaque publicité. Personne de
> reconnaissable, aucune marque lisible : chaque photo a été regardée par un
> relecteur, agrandie, puis une seconde fois avant d'être branchée. Licence,
> auteur et source : `assets/demo/LICENCES.md`. `verifier-demo` refuse une
> photo sans bloc de licence, une autre licence, un fichier orphelin, une
> photo de plus de 260 Ko.

> **Une légende dit ce que montre SA photo.** Une photo de dalle coulée sous
> « fondations coulées, dalle prévue vendredi » serait fausse pour un
> maçon : six légendes de la démonstration ont été réécrites autour des
> photos trouvées. Quatre sujets n'avaient AUCUNE photo acceptable (mur de
> parpaings en cours de montage, toiture en dépose, tuiles canal neuves,
> gaines électriques) : l'annonce de tuiles canal est devenue une annonce
> de parpaings, le montage d'électricien un chantier en deux temps, la
> publication vidéo de l'électricien est passée au serrurier, et le conseil
> en vidéo au plombier.

Deux pièges rencontrés :

- **Wikimedia refuse une largeur arbitraire** (`/thumb/…/1080px-…` rend
  400) et limite le débit (429) : `Special:FilePath/<nom>?width=960`
  passe. **StockSnap est derrière Cloudflare** (403 au conteneur, à
  WebFetch, à son CDN) : sa licence ne se relit qu'à travers Openverse, et
  la seule photo trouvée là n'existait qu'en 600 px — écartée.
- **Le contrôle des licences lisait le mauvais bloc** : il cherchait le nom
  du fichier, que l'introduction de `LICENCES.md` cite. Il cherche
  désormais le TITRE `### \`fichier.jpg\``, et lit le bloc entier.

Vérifié : les 53 contrôles, le linter (32, tous antérieurs), les paquets
iOS et Android (les 22 photos y sont, retrouvées par empreinte), et au
navigateur en démonstration : **aucun grand dégradé** dans le fil, les
photos aux bonnes places. **Pas vérifié** : le rendu sur l'iPhone, et le
poids de ces 2,8 Mo dans l'application installée.

#### La seconde relecture — après le second tournage (26/10/2026)

Les 23 vidéos, une image par seconde, les 36 captures et le mode d'emploi,
relus par cinq agents, puis chaque constat contre-examiné par un second
chargé de le réfuter : **21 constats confirmés sur 66**. Ceux de
l'application :

- **« Existence légale et décennale contrôlés »** : les deux noms sont
  féminins, et la phrase s'affiche pour TOUT artisan vérifié
  (`RappelVerification.js`) → « contrôlées » ;
- **« avec likes et commentaires »** sous « Le fil » (`CreerScreen.js`) →
  « j'aime » : l'application ne dit « likes » nulle part ailleurs ;
- **« à la benne ou sur Leboncoin »** dans l'aide d'une annonce « À vendre »
  (`annonces.js`) : une marque réelle, lisible dans une publicité → « sur un
  site de petites annonces » ;
- **le texte de la fiche passait SUR la bannière en défilant.** La bannière
  descendait à demi-vitesse et débordait sous ce qui la suit ; ni le nom ni
  les chiffres n'ont de fond, donc on lisait « Réalisations · Abonnés ·
  Note » à moitié effacés sur la photo (fiche publique ET « Mon profil »).

> **Un élément qui se déplace moins vite que ce qui le suit passe DESSOUS.**
> Ou ce qui suit a un fond, ou l'élément est coupé par son propre cadre.
> C'est la seconde parade qui a été prise (`EnteteProfilImmersif.js`) : le
> CADRE défile normalement en `overflow: 'hidden'`, la PHOTO descend dedans à
> demi-vitesse — à la même place à l'écran qu'avant, la partie qui débordait
> en moins. Le geste de tirer vers le bas agrandit toujours le cadre entier,
> et la bande de chantier reste au bord du cadre, sous la photo de profil.
> Mesuré au navigateur à 0, 120 et 240 px. **Pas vérifié sur l'iPhone.**

> **ANNULÉ le 29/10/2026, à la demande du propriétaire** : « on avait les
> textes qui passaient en transparence sur la bannière […] je veux remettre
> comme c'était, je trouvais ça très bien ». `EnteteProfilImmersif.js` est
> revenu au code d'avant le 26/10 (la bannière ENTIÈRE descend à
> demi-vitesse, le texte glisse dessus), avec un commentaire qui le dit.
> Mesuré au navigateur : à 400 px de défilement, la bannière occupe encore
> le haut de l'écran et « Réalisations · Abonnés · Note » passe dessus.
> **Vérifié sur l'iPhone le 29/10** par le propriétaire : « parfait, c'est
> revenu comme avant ».
>
> **Un effet que le propriétaire a choisi n'est pas un défaut qu'une
> relecture peut corriger seule.** La lisibilité sur une photo claire était
> un vrai constat ; le trancher était à lui. La prochaine fois : le lui
> montrer et lui demander, avant de changer ce qu'il voit.

Et ceux de l'OUTIL, qui sont la vraie leçon :

- **la garde floutait une adresse inventée** (« 4 rue des Lilas ») dans le
  carnet de clients, pendant que le devis la montrait en clair, et le mode
  d'emploi affirmait « aucun flou ». Les deux adresses de la démonstration
  ont été cherchées dans la Base Adresse le 26/10 : aucune n'existe. Elles
  restent lisibles, comme les numéros de fiction ;
- **sept clips sur vingt avaient été filmés SANS la garde**, alors que le
  mode d'emploi disait qu'elle avait relu « image par image » chaque clip.

> **Ce qu'un outil a vérifié se MESURE à la fin, ça ne se recopie pas.**
> Le contrôle du montage (`outils/verifier.mjs`, livré avec les vidéos —
> les outils de la publicité ne sont pas dans ce dépôt) exige désormais, pour chaque clip
> du montage, une `sonde.json` du même tournage, sans ancien nom ni zone
> floutée. Éprouvé AVANT la correction : il a refusé les six clips sans
> garde restants et le flou de l'adresse.

#### La troisième relecture — les « j'aime » qui oubliaient (26/10/2026)

Les vidéos refilmées, relues une seconde fois. Ce qu'elle a trouvé dans
l'APPLICATION :

- **un « j'aime » donné en démonstration s'oubliait à la page suivante.**
  `setLike` valait `noop`, et chaque page du fil se reconstruit depuis les
  données d'origine : aimé dans le fil, revenu à 214 dans le fil filtré.
  `api.js` retient désormais les « j'aime » de la démonstration en mémoire
  (`jaimesDemo`), le temps que l'application reste ouverte. Même famille
  que la création d'un chantier qui valait `noop` (06/10) : **une
  démonstration qui ne retient pas un geste montre une application qui
  l'ignore** ;
- **« Raconte ce que tu as fait » et « Une légende, si tu veux… »** dans
  l'écran Publier : le seul tutoiement de l'application → vouvoiement ;
- **un guillemet orphelin en fin de ligne** dans l'aide d'une annonce
  « Fournisseur » (`annonces.js`) : les espaces autour de « placo »,
  « BA13 », « nacelle » étaient ordinaires, la ligne se coupait entre « et
  le mot, et on lisait « nacelle » sans son guillemet ouvrant. Espaces
  insécables, écrites `\u00a0` — c'est la typographie française de toute
  façon.

Et dans l'outil, une erreur de diagnostic à retenir : deux vidéos
s'ouvraient sur trois images d'un AUTRE écran (l'accueil avant l'agent, une
liste avant la base de postes) — c'est la première image que Reels et
TikTok prennent pour miniature. J'ai accusé la coupe de ffmpeg et changé
d'outil ; le défaut est resté. Il venait de la FENÊTRE choisie, qui
commençait trois images avant le changement d'écran. **Un défaut qui
survit à sa correction n'avait pas la cause qu'on lui prêtait** : on le
mesure à nouveau, image par image, avant de corriger une seconde fois. Six
coupes étaient dans ce cas ; un relevé des changements d'écran de chaque
clip les refuse désormais (`outils/bornes.mjs`, appelé par le contrôle du
montage, éprouvé en remettant l'ancienne fenêtre).

#### Les décisions du propriétaire, le 26/10 au soir

Quatre questions posées après la troisième relecture, quatre réponses :

| question | réponse |
|---|---|
| les anciennes données de démo dans la vraie base, et la publicité | **« Laisse tomber les pubs pour le moment, je ne veux pas casser ce qui existe sur Opus ; on fera une vidéo de présentation plus tard, quand Opus sera presque terminé. »** On ne touche PAS à la vraie base |
| D11, l'urgence de plomberie du maçon | **une ancienne urgence d'électricité** |
| « Suivre » et « Contacter » sur SA publication | **les cacher tous les deux** |
| « Les plus proches » | **trier vraiment par distance** |

##### « Est-ce ma publication ? » — une règle, et un piège d'identité

`src/lib/ma-fiche.js` (qui n'importe rien, `verifier-fil` section 9).
`maFiche()` rend l'identifiant de MA fiche, ou `null` ; `estMienne()` dit si
une publication est la mienne. Les cartes reçoivent un BOOLÉEN `mienne`,
jamais l'identité : `PostCard` est mémorisée.

> **L'identité du compte n'est pas la même en démonstration et sur la
> vraie base.** Sur la vraie base, ma fiche porte l'identifiant de mon
> compte ; en démonstration `api.getUserId()` vaut `'demo-user'`, qui n'est
> la clé d'aucune fiche, et le compte de démo est la PREMIÈRE fiche. Et
> chez un particulier, `myProId` est le premier artisan chargé : s'en
> servir aurait retiré « Suivre » et « Contacter » des publications d'un
> AUTRE artisan, qui n'aurait plus eu de clients pour le contacter.
> `maFiche()` rend donc `null` à un particulier, et `null` sur la vraie
> base tant que ma fiche n'est pas chargée — jamais « la première venue ».
> Au pire, « Suivre » reste affiché sur ma publication ; le contraire
> abîmerait celle d'un autre.

`AvatarSuivre` savait déjà se passer de pastille (« pas de pastille du tout
quand il n'y a rien à suivre (sa propre publication) ») : le commentaire
existait, personne ne lui donnait `null`. **« Signaler » est parti aussi**,
validé le même soir (« on peut enlever aussi ce signaler ») ; il reste sur
les publications des AUTRES, et `verifier-fil` refuse qu'il disparaisse
pour tout le monde — les magasins vérifient qu'un signalement se trouve.
**« Masquer » (l'œil barré) est parti aussi**, validé le même soir
(« enlève l'œil barré ») : se masquer soi-même faisait disparaître sa
publication de son propre fil jusqu'au prochain démarrage.

##### « Les plus proches » trie vraiment par distance

`src/lib/tri-demandes.js` (`verifier-demandes`). Allumée : la distance
d'abord, puis mes métiers et l'urgence à distance LUE égale (corrigé par la
relecture, plus bas) ; une demande sans distance va à la FIN. Éteinte : mes
métiers, puis l'urgence. Elle reste allumée par défaut.

> **Un comparateur qui rend « égal » dès qu'une valeur manque n'est pas
> un ordre.** L'ancien rendait 0 si UNE des deux distances était absente :
> A = B et B = C n'impliquaient plus A = C, et le moteur rangeait comme il
> pouvait. Une valeur absente se place (à la fin), elle ne s'égalise pas.

Et un tri incomplet se dit : `phraseDuTriParDistance()` écrit « Votre ville
n'est pas placée sur la carte : le tri par distance ne peut pas se faire »,
« 2 demandes ne sont pas placées sur la carte : elles sont en fin de liste »,
ou, quand AUCUNE ne l'est, l'ordre réellement suivi — la règle des
« 3 annonces sans lieu précisé » de la Place des pros.

##### Une notification visait la demande d'un AUTRE client

En relisant la démonstration pour D11 : « Vous avez accepté un rappel »
nommait Julie M., alors que le rappel visé était celui de Sophie B.
`verifier-demo` vérifiait que le nom correspondait à UN client — Julie en
est une —, pas au client de la demande VISÉE. Il compare désormais les
deux.

> **Un contrôle de cohérence compare à la chose visée, pas à la famille
> de la chose.** « C'est bien un nom de client » passait ; « c'est le
> client de CETTE demande » non.

##### Vérifié, et comment

Les contrôles nouveaux éprouvés en cassant ce qu'ils surveillent :
**29 sabotages, 28 refusés** ; le dernier (une publicité sans `null`
explicite) est une mutation sans effet — `String(null)` vaut « null »,
qui n'est l'identifiant d'aucune fiche. Un trou trouvé ainsi et fermé :
« la liste reçue n'est pas modifiée » passait au vert parce que la liste,
triée plus haut, était revenue par hasard dans son ordre de départ. Les
53 contrôles, le linter (32, tous antérieurs), le paquet iOS lu. Au
navigateur, en démonstration : sur le compte pro, les cartes de sa fiche
n'ont ni « Contacter » ni « + », les autres les gardent ; côté
particulier, toutes les cartes les ont ; la page d'une publication
ouverte depuis une notification, idem ; « Pour moi » montre « Plus de
courant dans la cuisine · Électricité · Il y a 21 j » ; les Demandes
s'ordonnent par distance pastille allumée, par métier éteinte.

**Pas vérifié** : le fil VIDÉO à l'écran — le compte de démonstration n'a
aucune vidéo, seul le contrôle tient la rangée cachée ; rien sur l'iPhone ;
rien sur la vraie base (aucune écriture : décision du propriétaire).

##### La relecture de ces décisions — treize défauts, trois contrôles aveugles

Relue le soir même par trois angles (identité, tri, démonstration et
contrôles), chaque constat reproduit puis contre-examiné : **13 confirmés
sur 14**. Corrigés à l'écran et dans les contrôles ; celui qui touche la
base (un compte qui se demande un devis à lui-même) attend le lot S
(`docs/A-FAIRE.md`).

- **Sa propre FICHE** gardait « Suivre », « Demander un devis », « Envoyer
  un message », « Laisser un avis », « Signaler » — on y arrive d'un appui
  sur le nom de sa publication. `ProfilProScreen` reçoit `mienne`, calculé
  avec `maFicheId` (comme la barre du bas, qui utilisait `myProId`).
- **« Suivre » affichait une réussite que la base refusait.** `postgrest-js`
  ne lève rien par défaut (`shouldThrowOnError = false`) : `setFollow` ne
  lisait jamais `{ error }`. Il la lit, et `toggleFollow` défait
  l'affichage. Et il décide AVANT : une variable posée DANS la fonction de
  mise à jour de React ne l'est que si React l'exécute tout de suite, ce
  qu'il ne garantit pas.
- **Une demande dont la ville était TAPÉE n'avait aucune position** :
  `publierDemande` n'appelait pas `completerLieu()`, alors que l'annonce, le
  profil, la publication et l'inscription le font. Le trou existait ; le
  tri par distance l'a rendu visible (la demande passait derrière un
  chantier à 300 km).
- **« À distance égale » se juge à la distance AFFICHÉE** (`distanceLue()`,
  `adresse.js`, la même règle que le libellé) : au dixième, deux cartes
  « à 12 km » laissaient un chantier tranquille d'un autre métier devant
  une urgence du mien.

> **Une règle que l'écran PASSE à une fonction pure vit dans le fichier pur,
> elle aussi.** `verifier-demandes` donnait au tri SES propres règles
> (`d.mien`, un tableau de rangs) : « mes métiers » mort, l'urgence à
> l'envers, ma ville toujours « placée » passaient au vert. `reglesDuTri`,
> `distanceDe` et `estPlace` vivent maintenant dans `tri-demandes.js`, et le
> contrôle les fait tourner avec la VRAIE liste des urgences.
>
> **Une garde se vérifie par ce qu'elle CONTIENT, pas par ce qui la
> précède.** `verifier-fil` cherchait `{!mienne && (` dans les 200
> caractères avant « Contacter » : une garde vidée, le bouton laissé juste
> dehors, passait. Il prend le corps de chaque garde et exige que CHAQUE
> occurrence du bouton y soit.
>
> **Un contrôle de démonstration lit ce qui s'AFFICHE, et le compare au
> modèle de la base pour son type.** `verifier-demo` ne lisait que
> `acteurNom` (les initiales de l'avatar), jamais `texte` ; sa règle
> « l'acteur est le client de la demande visée » était l'INVERSE de la base
> pour un `*_accepte`, et bénissait un `rappel_accepte` envoyé à l'artisan,
> que la base n'envoie jamais. La démonstration écrit maintenant mot pour
> mot ce que `notifie_demande()` écrit ; et son ancienneté est comparée à
> la sortie EXACTE de `relativeTime` (déménagée dans `formats.js`), plus à
> un intervalle qui acceptait « Il y a 26 h ».

**Vérifié** : 32 sabotages sur une copie, 31 refusés par la vérification
visée, et une notification fidèle à la base ACCEPTÉE ; les 53 contrôles ;
le linter (32, tous antérieurs) ; les paquets iOS et Android lus. Au
navigateur, en démonstration : sa fiche montre la phrase et allume
« Profil », celle d'un autre garde ses cinq boutons, celle de Maçonnerie
Ferlane vue par un particulier aussi ; une demande publiée avec une ville
tapée part sans erreur — la Base Adresse ne répond pas depuis le conteneur,
donc la position retrouvée elle-même n'a pas été vue. **Pas vérifié** :
rien sur l'iPhone ni sur la vraie base.

##### Les urgences par la position du téléphone — notée, PAS construite

L'idée du propriétaire, le même soir : que l'artisan qui l'accepte soit
trouvé par la position de son téléphone, et que le particulier en urgence
voie les plus proches. **À construire après le devis et la facture** (sa
décision). Le plan et les questions : `docs/A-FAIRE.md`, « Les urgences par
la position du téléphone ». Une recherche (code, iPhone, droit) et sa
relecture adverse en ont tiré une leçon qui dépasse les urgences :

> **Ce que la base RANGE se retrouve, à la finesse où elle le range.**
> `artisans_urgence` accepte n'importe quel point de départ et ne garde que
> les artisans dont le rayon le couvre. Sans lire aucune distance, en ne
> regardant que « apparaît / n'apparaît pas », 120 recherches situent un
> artisan à **7,5 m** (simulation de la vraie fonction, revérifiée).
> « Trier sans montrer », une distance arrondie, une limite par compte : rien
> de tout cela ne protège. Seule la finesse de ce qui est rangé borne ce qu'on
> apprend — d'où, pour une position du moment, la COMMUNE, arrondie par la
> base.

Aujourd'hui, c'est sans danger : la base ne range que la commune de la
fiche, déjà publique. Et une garde est posée dès maintenant, parce qu'elle
ne coûte rien : la politique de confidentialité promet « Votre position
n'est jamais relevée par votre téléphone », et **`verifier-legal` refuse
désormais un module de localisation (`expo-location`, `expo-task-manager`…)
ou un lecteur de position dans `src/` tant que cette phrase existe** — et
refuse qu'elle disparaisse sans raison. Quatre défauts remis à la main,
les quatre refusés ; un lecteur cité en commentaire ne fait pas rougir.

#### Ce qui n'a PAS été corrigé, et pourquoi

- **Les anciennes données de démonstration sont dans la VRAIE base** —
  relevé en lecture seule : les 5 fiches du `seed.sql` aux noms
  d'entreprises réelles (3 « vérifiées » sans pièce), leurs 5
  publications et les 2 fausses publicités, visibles dans le vrai Fil.
  **Le propriétaire a décidé le 26/10 de ne rien y toucher pour
  l'instant** ; à reprendre avec la vidéo de présentation.
- ~~**La base laisse envoyer un SOS à n'importe quel artisan**, avec
  n'importe quel `metier_key` et une estimation inventée : la politique
  « creation sos » ne regarde que le client et le blocage. Lot S.~~
  **Fermé le 29/10 par le lot S-b (OP025)** — sauf la distance, voir
  ci-dessous.

### Les demandes, le blocage, les partenariats, les réponses — lot S-b (26-29/10/2026)

Section 51 b de `schema.sql` (réparties dans les sections qu'elle touche :
13.5 à 13.5 quater, 24.4, 30.3, 49.6 bis), `src/lib/transitions-demandes.js`,
`supabase/essais-section-51b.sql`, `npm run verifier-partenariats`, et des
contrôles durcis (`verifier-moderation`, `-demandes`, `-legal`, `-place`,
`-demo`, `-devis`). Deuxième des quatre sous-lots du lot S. Les décisions du
propriétaire : **Q1 « Oui, le refus passe »** — on ne tait que les
notifications que le destinataire reçoit de quelqu'un qu'IL a bloqué ; un
refus envoyé par celui qui bloque arrive — et **Q2 « Oui aux deux »** — plus
aucun nouvel avis entre deux personnes en blocage, et un artisan lit TOUJOURS
les avis qui le concernent.

#### Les deux règles qui portent tout le lot

> **R-A — une écriture du CLIENT se reconnaît à son rôle.** Dans une fonction
> `security invoker`, `current_user in ('authenticated', 'anon')` dit « c'est
> le téléphone » ; l'éditeur SQL et une migration (`postgres`) passent, pour
> pouvoir réparer. Dans une fonction `security definer`, `current_user` vaut
> TOUJOURS le propriétaire (la leçon d'OP010) : la garde n'y mordrait pas.
>
> **R-B — « clore oui, ouvrir non ».** Un blocage interdit d'OUVRIR quelque
> chose de nouveau (aimer, commenter, s'abonner, laisser un avis, répondre,
> accepter, rattacher un devis), jamais de CLORE ce qu'on a posé (retirer,
> refuser, marquer terminé). Il se pose donc dans `with check`, **jamais dans
> `using`**, qui gouverne aussi la suppression. Et toute politique qui
> appelle `est_masque()` est `to authenticated` : appelée pour un visiteur,
> elle échouerait au lieu de filtrer (essai I4).

#### Ce qui était ouvert, et ne l'est plus

Mesuré sur PostgreSQL 16 avant chaque correction (la colonne « avant » de
l'essai 51 b) :

| | avant | après |
|---|---|---|
| un particulier dépose sa demande déjà « acceptée » — et gagne « client vérifié » | `INSERT 0 1` | refusé |
| l'artisan récrit la description, le nom ou le numéro d'une demande reçue | `UPDATE 1` | **OP019** |
| une demande refusée ou terminée revient « en attente » | `UPDATE 1` | **OP019**, une phrase par cas |
| une urgence envoyée à n'importe quel artisan, n'importe quel métier, une estimation inventée | `INSERT 0 1` | **OP025** : seulement à qui répond aux urgences de CE métier et affiche ses tarifs |
| se demander un devis, un rappel, s'écrire à soi-même | `INSERT 0 1` | refusé (contraintes `…_pas_soi_meme_check`) |
| accepter la demande de quelqu'un qui vous a bloqué | `UPDATE 1` | **OP020** — la refuser passe |
| un devis neuf rattaché à la demande d'une personne en blocage | `INSERT 0 1` | **OP020** ; un devis commencé avant reste modifiable |
| aimer, commenter, s'abonner, noter, répondre sous blocage | `INSERT 0 1` | refusé, dans les deux sens |
| répondre à une demande pourvue, à sa propre annonce | `INSERT 0 1` | refusé |
| un visiteur lit les réponses aux demandes, et les partenariats | 1 ligne, 2 lignes | **permission refusée** |
| un tiers lit une demande de partenariat en attente | 1 | 0 |
| en acceptant un partenariat, on en change l'AUTEUR (défaut du 19/10) | `UPDATE 1` | **permission refusée** |
| le demandeur supprime le refus pour redemander en boucle | `DELETE 1` | `DELETE 0` |
| « 40 réponses » écrit sous sa demande ou son annonce | 40 | le compteur reste juste |
| une réponse déplacée vers une autre demande | `UPDATE 1` | **OP021** |

Et la base parle juste : « Paule P. **attend votre appel** » pour un rappel
(elle écrivait le masculin pour tout le monde), « a besoin de vous **EN
URGENCE** » pour une urgence.

#### Une réponse à une réponse se range sous la RACINE — qui doit être lisible aussi

Trouvé par la relecture, et c'est la famille du « fil à deux niveaux » de la
section 20.1 bis. `limite_profondeur_commentaire()` vérifiait que le parent
IMMÉDIAT était lisible, puis rangeait la réponse sous le commentaire
d'origine sans le relire. P a bloqué B ; B a un commentaire sous la
publication d'un tiers, Q lui a répondu ; P répond à Q : sa réponse se
rangeait **sous le commentaire de B**, et B recevait « Paule P. a répondu à
votre commentaire ». L'essai ne testait que la réponse directe : il passait
au vert.

> **Un fil qu'on aplatit se vérifie au niveau où l'on RANGE, pas au niveau où
> l'on vise.** La racine est relue (invoker, donc filtrée par le blocage), et
> la notification d'un commentaire que le destinataire a bloqué se tait.

#### Une règle RLS se paie par ligne écrite — une sous-requête corrélée, pas une liste

`post_id in (select id from public.posts)` dans un `with check` relit TOUTE
la table des publications à chaque « j'aime ». La forme corrélée
`exists (select 1 from public.posts p where p.id = post_likes.post_id)`
s'arrête à une ligne, par l'index. Même famille que les politiques du lot 1
(`mes_entreprises()` en sous-requête NON corrélée, calculée une fois) : **ce
qui dépend de la ligne se corrèle, ce qui n'en dépend pas se calcule une
fois.**

#### `for all`, cinquième fois : un « j'aime » qui se DÉPLACE

« mes likes » et « mes follows » sont `for all`. L'UPDATE déplaçait un
« j'aime » d'une publication à l'autre : la première gardait son +1 sans
ligne, la seconde ne comptait rien. `revoke update on post_likes, follows` —
un droit de table, parce qu'une politique ne distingue pas « retirer » de
« déplacer ». Aimer, retirer, s'abonner, se désabonner passent toujours
(F3 quinquies).

Même famille, deux compteurs écrits depuis le téléphone :
`annonces_pro.nb_reponses` (tenu par `tient_le_compteur_d_annonce()`) et
`demandes.nb_reponses` (né dans ce lot, avec un rattrapage qui RECALCULE).

#### L'anonymisation ne retire pas « client vérifié »

`calcule_client_verifie()` recalculait la mention à chaque UPDATE ; or
l'anonymisation d'un compte qui part est un UPDATE (`author_id` à vide), et
le recalcul ne retrouvait plus l'auteur : l'avis perdait sa mention au moment
précis où il ne pouvait plus la regagner. **Ce qui a été vrai le reste** :
un avis anonymisé garde son ancienne valeur (F9 ter).

#### Être bloqué se SAIT — c'est une politesse, pas une garantie

Un compte qui en a bloqué un autre ne lui montre plus rien : l'autre peut
donc s'en apercevoir (`est_masque()` répond aussi pour l'appelant, et un
refus OP020 le dit). Les textes le disent : « elle peut s'en apercevoir : vos
contenus ne lui apparaissent plus ». Rendre le blocage indétectable
demanderait de répondre des choses fausses : décision à poser, pas un défaut
caché.

#### L'écran : ce qui est refusé se dit, ce qui est inconnu n'est pas « non »

- **Répondre d'abord, ouvrir la conversation ensuite.** Avant, la
  conversation naissait, puis la réponse était refusée : un fil vide avec un
  client qui n'avait rien demandé. Un refus (`REPONSE_FERMEE`) retire la
  carte et le dit.
- **« Faire un devis » demande à la base** (`peut_faire_un_devis()`) en même
  temps qu'il cherche les brouillons — `Promise.allSettled` : deux questions
  indépendantes, et l'échec de l'une ne cache pas la réponse de l'autre. Une
  permission qu'on n'a pas pu lire vaut « inconnue », **jamais « non »**
  (`issueDeFaireUnDevis`, `transitions-demandes.js`, que `node` fait
  tourner).
- **Débloquer rouvre** les cartes et les partenariats fermés par un OP020.
- **Un bouton envoyé ne s'appuie pas deux fois** : partenariats et SOS ont
  leur verrou ; après OP025, la recherche d'artisans se relance.

#### Les contrôles ont été durcis là où la relecture les a trouvés aveugles

Douze trous de contrôle, tous de la même famille — **un contrôle de texte ne
voit que la forme qu'il cherche** :

- une politique réécrite plus bas par `alter policy`, ou une seconde
  politique permissive sous un autre nom, rouvrait ce que le blocage fermait :
  **listes FERMÉES des politiques par table**, et `alter policy`,
  `disable trigger` et `session_replication_role` refusés dans `schema.sql` ;
- une fonction ou un déclencheur redéfini plus bas gagne au rejeu, alors que
  le contrôle lisait la PREMIÈRE définition : **une seule définition**, exigée ;
- une garde cherchée « quelque part » dans un corps : le contrôle coupe
  chaque corps à son `$$;` et cherche la SÉQUENCE entière (un `return null`
  ailleurs dans la fonction le satisfaisait) ;
- `not valid` retiré des contraintes « soi-même » : la migration aurait
  échoué sur la vraie base (elle a des lignes à soi-même), au vert.

#### La seconde relecture — une correction peut CRÉER le défaut (27/10/2026)

La première relecture avait trouvé 30 constats, tous corrigés. Les
corrections ont été relues à leur tour, par trois angles et un contradicteur
par angle : 19 constats, 13 confirmés, 6 en partie. Le plus grave venait de
la correction elle-même.

> **« Répondre » retenait « Vous avez répondu » AVANT la conversation.** La
> première correction avait inversé l'ordre (la réponse d'abord, la bonne
> idée) et placé le souvenir trop tôt : une coupure entre les deux requêtes,
> et la carte n'avait plus de bouton — au redémarrage la base relisait la
> réponse, et l'artisan ne pouvait plus JAMAIS écrire à ce client depuis la
> demande. Le contrôle ajouté vérifiait l'ORDRE des lignes : vert.

D'où `src/lib/repondre-demande.js`, qui n'importe rien, et que
`verifier-demandes` **fait tourner** contre une base simulée : réseau coupé
sur la conversation (la carte garde « Répondre », l'appui suivant ouvre sans
recompter), conversation chargée de la base — elle n'a pas de `contact`,
seulement `autre`, et la chercher par `contact` la faisait recréer, refusée
par la clé unique —, conversation créée côté serveur mais réponse perdue
(23505 : on la RELIT), et le refus de la base.

> **Un geste à plusieurs écritures se contrôle en le JOUANT, pas en lisant
> l'ordre de ses lignes.** C'est la leçon de `cloudinary-adresses.js`,
> appliquée à un enchaînement d'appels.

Les autres, en bref :

- **une réponse vit sous la publication de son parent.** La lecture des
  commentaires ne filtre que leur auteur : on répondait au commentaire d'un
  tiers posé sous la publication d'une personne bloquée en DÉCLARANT une
  autre publication, et l'on s'accrochait à son fil. Comparé seulement à
  l'écriture qui pose le lien : l'anonymisation d'un compte qui part est un
  UPDATE, et une réponse incohérente écrite AVANT la règle ne doit pas
  bloquer le droit à l'effacement de son auteur (prouvé, essai F2 ter f) ;
- **un rattrapage voyage avec sa garde.** La migration posait la garde du
  compteur des annonces sans son recalcul : un « 40 réponses » écrit avant
  la migration serait resté, FIGÉ par la garde. Elle le recalcule ;
- **« reviennent si vous le retirez » était faux sous un blocage mutuel** :
  `est_masque()` regarde les deux sens, retirer le sien ne rend rien, et l'on
  ne peut pas savoir pourquoi. « Quand plus aucun blocage ne vous sépare »
  (essai F10). Et « vos contenus ne lui apparaissent plus » disait plus que
  la base : la fiche, la disponibilité aux urgences, un avis ou une demande
  déjà reçus restent lisibles — « vos publications et vos commentaires » ;
- **la démonstration fait vivre les deux refus du lot** : un chauffagiste
  qui coupe ses urgences juste après la recherche (OP025, puis la recherche
  relancée ne le propose plus), une demande refermée par son auteur après le
  chargement (`REPONSE_FERMEE`) ;
- **la note d'une fiche suit son propre avis** (`avecAvisPublie`) : un avis
  masqué plus le sien faisaient « tous les avis sont là » par compensation ;
- **jamais « Répondre » sur sa propre demande** : un compte passé pro garde
  celles qu'il avait déposées, la base refusait, et le refus retirait la
  carte. « J'ai trouvé » lui revient.

Et un piège évité de justesse en corrigeant : `const lienFermeDemo =
creerLienFermeDemo(..., demoBlocages)` lisait au chargement une `const`
déclarée 1 500 lignes plus bas — un écran blanc au démarrage, que ni le
linter ni l'export ne signalent (la règle des voyants du 04/10). C'est une
fonction.

#### Les contrôles : une lecture TOLÉRANTE, des formes ENTIÈRES

> **Un contrôle de texte lit une ORTHOGRAPHE.** Le même ordre SQL s'écrit
> autrement : `ALTER POLICY` en majuscules ou sur deux lignes, une politique
> sans guillemets, `"public"."post_likes"`, une espace avant « ( »,
> `enable replica trigger` (qui éteint sans dire « disable »), un `grant`
> qui cite plusieurs tables. Quatorze formes rouvraient une règle du lot au
> vert.

`verifier-moderation` porte donc, À CÔTÉ des motifs existants (qui ne sont
pas normalisés : ils dépendent des guillemets et des retours à la ligne), une
lecture qui ignore la casse et les blancs, rend guillemets et schéma
facultatifs, et COMPTE : politiques par table, définitions de fonction, de
déclencheur, `drop` placé après la dernière création. Et les règles nouvelles
du lot (six fonctions, quatre politiques) sont comparées ENTIÈRES, espaces
réduits : un `and` devenu `or`, un `exists` devenu `not exists`, un `return
new;` glissé avant la garde passaient tous. Changer une de ces règles se
décide : la base, l'essai 51 b et la forme attendue, dans le même lot.

Trois autres trous, de la même famille :

- **l'outil de lecture du contrôle coupait une fonction à la première ligne
  qui commence par `$$;`** — celle qui finit par `end; $$;` sur la même
  ligne voyait la SUIVANTE entrer dans son corps. Il coupe au `$$` qui
  ferme ;
- **la phrase « vos conversations sont masquées » ne suivait qu'UNE
  politique** : toutes les lectures des conversations, des messages et des
  pièces jointes sont relues, et les trois tables entrent dans la liste
  fermée ;
- **une phrase rangée dans un commentaire JSX** satisfaisait le contrôle de
  l'écran d'administration : les commentaires sont retirés avant de lire, et
  les deux textes affichés après un blocage sont relus MOT POUR MOT.

> **Le vrai trou reste ailleurs, et il est connu** : l'essai 51 b voit
> TOUTES ces formes, mais `npm run verifier` ne joue aucun essai SQL
> (`docs/A-FAIRE.md` §2.3). Tant que ce n'est pas fait, les contrôles de
> texte sont la seule garde automatique — d'où leur durcissement.

> **Depuis le 26/11/2026 (étape 2c-E), c'est fait** : `npm run essais-sql`
> joue l'essai 51 b et tous les autres sur une grappe neuve, et GitHub le
> fait à chaque envoi ; `npm run verifier` ne joue toujours aucun SQL. Voir
> « Les essais SQL tournent tout seuls ».

#### La troisième relecture — une garde peut BLOQUER ce qu'elle protège (27/10/2026)

Relue une troisième fois, par trois angles et un contradicteur par constat :
18 constats, 9 confirmés, 2 réfutés, et 7 que j'ai reproduits moi-même
(leurs sabotages passaient au vert sur `d281d85`).

- **Le « marchepied ».** Une réponse incohérente écrite AVANT la règle (sous
  une publication, rattachée à un commentaire d'une autre) servait d'appui :
  une nouvelle réponse visait celle-là, était rangée sous sa racine, et
  rejoignait le fil d'une publication qu'on ne pouvait pas lire. Le
  commentaire d'ORIGINE doit être sous la même publication lui aussi (essai
  51 b, cas F2 ter g) ;
- **et la même garde empêchait de corriger son propre texte.** Elle relisait
  le parent à chaque UPDATE ; l'auteur d'une réponse qui bloquait ensuite
  l'auteur du parent ne pouvait plus la corriger. Une écriture qui ne touche
  ni `post_id` ni `parent_id` sort désormais AVANT toute recherche (cas
  F2 ter h).

> **Une garde posée sur le LIEN ne se paie que quand le lien change.**
> Vérifiée à chaque écriture, elle finit par interdire ce qu'elle ne
> regardait pas — corriger un texte, anonymiser un compte qui part.

À l'écran :

- **« Vous avez répondu » ne retire plus le geste.** Après un échec de la
  conversation PUIS un redémarrage, la base relisait la réponse et la carte
  n'avait plus AUCUN bouton : l'artisan ne pouvait plus écrire à ce client
  depuis la demande. Elle porte « Répondu · Écrire », qui rejoue le même
  geste — la base répond « déjà là » (409, voulu) et le compteur ne monte
  pas ;
- **bloquer retire aussi une conversation construite à l'instant.** Elle
  portait `proId: null` et `bloquerPersonne` ne regardait que `proId` : elle
  restait affichée, alors que les textes promettent « masquées des deux
  côtés ». `conversationConcerne()` reconnaît les trois formes, et les
  conversations construites portent `proId` comme celles de la base ;
- `demandeEstLaMienne()` est sortie de l'écran pour être jouée par le
  contrôle.

Aux textes (`VERSION = '2026-10-28'`) : « Vous ne recevez plus aucune
notification de la personne que vous avez bloquée » taisait l'exception de
l'administration — une demande d'ouverture de compte professionnel doit
pouvoir être examinée. Le paragraphe est comparé mot pour mot, et son
exception à la liste que tient la base (`tait_les_notifications_bloquees`).

Aux contrôles : formes ENTIÈRES des lectures masquées (publications,
commentaires, conversations, messages, pièces jointes) et des 14
déclencheurs du lot ; aucun mot clé SQL hors minuscules, ni `routine` ou
`procedure`, ni `grant … on all tables in schema` ; branches d'échec de
« Répondre » entières ; formes exactes en démonstration.

#### La migration — gardée par son empreinte

Construite depuis `schema.sql` (28 435 octets), sans un ordre qui commence
par `drop`, `delete` ou `truncate` : `alter policy`, contraintes sous
condition, `not valid` pour les trois contraintes « pas soi-même » — la vraie
base contient une ligne « à soi-même » dans trois tables —, et
`set local lock_timeout = '5s'`. Simulée deux fois sur une imitation
(`git show ae081f8:supabase/schema.sql`) : même empreinte qu'une base neuve,
essai 51 b identique, rattrapage exercé sur de vrais compteurs faux
(40 → 1).

> **Un texte long envoyé par le connecteur se protège par son md5.** La
> migration voyage dans un bloc `do` qui compare l'empreinte du texte reçu à
> celle du fichier simulé et **n'exécute rien** si elle diffère. C'est la
> forme du lot P, ici sans reconstruction : le texte entier est dans le bloc.

**Appliquée le 29/10/2026 à 17 h 35 (heure de Paris)** — migration
`lot_s_b_demandes_blocage_partenariats` —, avec l'accord du propriétaire.
Relevé APRÈS, comparé à l'imitation migrée sur 100 lignes de catalogue
(fonctions et leurs droits, déclencheurs, politiques, contraintes, droits de
table et de colonne) : **identique**, au droit MAINTAIN de PostgreSQL 17
près et à un reste connu (« lecture demandes visiteur », réduite à
`using (false)` depuis la section 30). Aucune fonction de déclencheur
exécutable par `anon` ou `authenticated` ; le compteur de la seule demande
recalculé à sa vraie valeur ; aucun compteur d'annonce faux.

**Les avertissements des commits `aa95a41`, `d281d85` et `d4dbf78` — « ne pas
faire `git pull` avant la migration » — ne valent plus depuis ce jour-là.**
Et le message d'`aa95a41` dit qu'une urgence ne part plus qu'à un artisan
« dans son rayon » : **c'est faux**, la base vérifie le métier et les tarifs
affichés, pas la distance (le rayon est une affaire de RECHERCHE). Un message
de commit ne se récrit pas ; c'est ici qu'on dit qu'il a vieilli.

#### Vérifié, et comment

Avant la vraie base : `schema.sql` rejoué deux fois sur une base neuve, les
29 fichiers d'essais (dont `essais-section-51b.sql`) comparés à leur relevé
d'avant, les 54 contrôles, le linter à 32, les paquets iOS et Android lus,
les sabotages des trois relectures et du banc (N01 à N34, série S) refusés
par la vérification visée, et au navigateur en démonstration.

Puis sur la VRAIE base, par le chemin de l'application, avec un artisan
plombier A, un électricien B et deux particuliers P et Q **à Brest**,
jetables `…@exemple-opus.test` (les deux preuves SIRET `essai` déjà en base,
SIRET fictifs, réécrites pour leurs adresses) — **70 ✔ / 0 ✘**, dont :

| | résultat |
|---|---|
| A se demande un devis à lui-même | refusé (`pas_soi_meme`) |
| P dépose sa demande déjà « acceptée » | **403** |
| A récrit la description · revient sur une demande acceptée ou terminée | **OP019** |
| le client change le statut | aucune ligne |
| une urgence vers B (sans urgences) · une urgence de serrurerie vers A | **OP025** ×2 ; de plomberie : 201, « EN URGENCE » |
| P bloque A : `peut_faire_un_devis` · un devis neuf · accepter | `false` · **OP020** · **OP020** ; refuser : 204, et P n'en est pas prévenu |
| aimer, s'abonner, commenter, noter sous blocage | **403** ; déplacer son « j'aime » ou son abonnement : **42501** |
| le fil indirect (répondre sous le commentaire de B par la réponse de A) | refusé ; le témoin Q, lui, passe et se range sous la racine |
| une réponse qui déclare une autre publication que son parent | refusée |
| P corrige SA réponse après avoir bloqué l'auteur du parent | **204**, texte changé |
| « 40 réponses » écrit sous sa demande, sous son annonce | le compteur reste à **1** |
| déplacer sa réponse vers une autre demande | **OP021** |
| répondre à une demande pourvue · à sa propre annonce | **403** |
| un visiteur lit les réponses, les partenariats | **401** |
| un tiers lit un partenariat en attente · accepté | `[]` · 1 |
| en acceptant, changer l'auteur · dater la réponse en 2001 | **42501** · la base pose sa date |
| P (devis accepté puis terminé) laisse un avis à A | « client vérifié », **gardé après le départ de P**, anonymisé |
| **au navigateur**, A se connecte | les 24 lectures du démarrage en **200** (fil, demandes, conversations, tarifs…) |
| …Demandes | la carte de P porte **« Répondu · Écrire »** (115 × 36) ; la demande pourvue n'y est pas |
| …« Répondu · Écrire » | la conversation s'ouvre (`POST demande_reponses 409`, voulu ; `POST conversations 201`) ; le compteur reste à 1 |
| …bloquer P depuis sa carte | `POST blocages 201`, la conversation **quitte Messages** |

Ménage par le chemin de l'application : quatre comptes supprimés, reconnexion
refusée ; base revenue à 14 comptes / 8 fiches / 21 publications, aucun
compte `@exemple-opus.test`, les deux SIREN d'essai non réservés.

**Ce qui n'a PAS été vérifié** : rien sur l'iPhone (le bouton « Répondu ·
Écrire » au pouce — 115 × 36 au navigateur, `BtnMini` compte sur `hitSlop`,
que le navigateur ignore) ; sur la vraie base, une notification tue ne l'a
été que pour un refus (P a bloqué A, et le refus de A ne lui arrive pas) —
les autres sortes, par les essais SQL seulement ; l'exception de
l'administration, faute de compte administrateur jetable. La suite est dans `docs/A-FAIRE.md`, « Après le lot
S-b ».

### Le retour de l'iPhone du 29/10 — le clavier, et « Faire un devis » qui crée le client

Deux remarques du propriétaire, après avoir essayé le lot S-b sur son
iPhone : « quand on répond à une demande, le clavier cache le texte » ; et
« Faire un devis » depuis « Pour moi » ouvrait un devis dont l'objet était
le texte de la demande, avec une adresse qui n'était pas celle du client —
il voulait que le client soit créé avec toutes ses informations, puis le
devis ouvert dessus.

#### Le clavier : un composant mesure sa place par rapport à son PARENT

La conversation portait son propre `KeyboardAvoidingView`, avec un décalage
écrit en dur (90). Le calcul de React Native est `frame.y + frame.height −
(haut du clavier − décalage)`, où `frame` vient d'`onLayout`, donc **relatif
au parent**. Ce parent commençait SOUS la barre de retour — 128 points sur
un iPhone 16, zone de l'encoche comprise —, et la barre de saisie restait
38 points sous le clavier.

> **Un décalage écrit en nombre ne vaut que pour un téléphone.** Le composant
> enveloppe désormais le CORPS d'`OpusApp` (`s.body`), enfant DIRECT de la
> racine `s.app`, qui part du haut de la fenêtre ; la barre de retour est une
> sœur. Le calcul est juste par construction, sans aucun nombre — c'est ce
> qui rend `AuthScreen` juste depuis le début.

Trois règles autour, toutes contrôlées par `verifier-feuilles` :

- **actif pendant une conversation seulement** (`enabled`) : les autres
  écrans font remonter leur CONTENU (`CLAVIER`), et les deux mécanismes
  ensemble comptent le clavier deux fois ;
- **une clé le fait RENAÎTRE à chaque entrée et sortie d'une conversation** :
  désactivé, le composant suit le clavier sans se redessiner, et rattrape
  d'un coup en se réactivant (arriver dans une conversation avec le clavier
  d'un autre champ ouvert faisait sauter la page) ;
- **la propriété, pas l'écriture** : le contrôle vérifie qu'AUCUN conteneur ne
  s'interpose entre la racine et lui (un tokeniseur de balises JSX, éprouvé
  en en glissant un) — sinon le défaut revient, en pire, et toutes les autres
  vérifications restent vertes.

**Rien de cela ne se vérifie au navigateur** : `react-native-web` ne rend
aucun clavier. Au navigateur, la conversation s'ouvre, envoie et se referme
sans erreur ; le reste est à l'iPhone.

#### « Faire un devis » crée la fiche du client — les décisions du 29/10

| question | réponse du propriétaire |
|---|---|
| la fiche | **création directe** ; en cas de doute, la fiche s'ouvre et DIT pourquoi |
| l'objet | **vide** ; le texte de la demande s'affiche au-dessus, il ne s'imprime jamais |
| la ville | **dans le lieu des travaux ET sur la fiche** |
| le même numéro déjà au carnet | **la fiche existante**, avec « Choisir ce client pour ce devis » |

`ficheAPartirDeLaDemande()` (`clients.js`, que `verifier-clients` fait
tourner sur treize cas) décide : **le numéro d'abord** (une fiche qui existe
vaut mieux qu'un formulaire, même sans nom), puis aucun vrai nom, un
homonyme (« le doublon s'avertit »), l'adresse d'une urgence illisible, un
lieu qui ne se découpe pas sûrement, une valeur que `validerClient()`
refuserait — chaque cas ouvre la fiche avec SA phrase (`POURQUOI_LA_FICHE`).
Sinon la fiche se crée, **avec les valeurs que `validerClient()` rend** :
ce qui part en base sans relecture passe par la porte de ce que l'artisan
aurait enregistré lui-même.

> **Un texte d'exemple qui ressemble à une donnée est lu comme une donnée.**
> L'« adresse qui n'est pas celle du client » était le texte gris des champs
> vides — « 4 rue des Lilas », « 13350 », « Charleval ». Les champs disent
> maintenant « N° et rue », « Code postal », « Commune ».

#### L'écran SOS ne rangeait pas la commune — et mon premier essai l'a imité

Le champ d'une urgence s'appelle « Adresse complète de l'intervention »,
mais il rangeait `lieu.affichage` : en mode adresse, **la rue seule**
(« 4 Rue des Acacias », sans la commune) ou **le nom seul d'une commune**.
`sos_requests` n'a pas de colonne pour la ville : l'artisan recevait une rue
sans savoir dans quelle commune — et « Faire un devis » ne pouvait rien en
tirer.

> **L'écran SOS range l'adresse COMPLÈTE** (`adresseDUrgence`, `adresse.js`) :
> le libellé entier de la Base Adresse pour un numéro ou une rue, « Brest
> (29) » pour une commune. `lieuDepuisUrgence()` relit ces formes ; l'ANCIENNE
> (rue ou commune seule) n'est pas sûre, et ouvre le formulaire.
>
> **Le code postal d'une commune n'est jamais repris** : c'est le plus petit
> de la commune (Marseille rend 13001). Celui d'un numéro ou d'une rue, si.

**Et mon premier essai sur la vraie base avait écrit lui-même « Brest
(29) »** dans l'urgence, au lieu de passer par l'écran : il prouvait ma
lecture, pas ce que l'application range. C'est la relecture adverse qui l'a
trouvé.

> **Un essai qui fabrique la donnée à la main ne prouve que ce qu'on a
> fabriqué.** Pour une écriture, passer par l'écran qui l'écrit — ici, le
> vrai écran SOS, au navigateur, sur la vraie base.

#### Ce que la relecture adverse a trouvé, et qui est corrigé

Douze constats, tous contre-examinés (dix confirmés, deux en partie) :

- **le même numéro mal reconnu** : « +33 (0)6… » donnait douze chiffres, et
  une seconde fiche se créait en silence (`chiffresDuTelephone` connaît le
  « (0) », « 0033 » et le numéro à neuf chiffres) ;
- **un délai dépassé n'annule pas une insertion partie** : l'écran annonçait
  un échec pendant que la fiche arrivait en base, puis « Nouveau client » en
  créait une seconde. L'identifiant est **choisi par le téléphone**
  (`nouvelIdentifiant`), et sans réponse la fiche est **relue** par lui ;
  l'incertitude se dit (« Opus ne sait pas si la fiche a été créée ») ;
- **un geste qui ATTEND lisait l'écran figé de son premier rendu** : la garde
  de la saisie se croyait fermée et une saisie ouverte entre-temps perdait
  ses lignes. L'écran se lit par une référence (`ecranRef`), et rien ne
  s'ouvre si l'artisan a quitté « Découvrir » — on le dit ;
- **« Nouveau devis » n'attendait rien**, et un second appui était jeté en
  silence : il attend, et un geste déjà en cours se dit (`'occupe'`) ;
- **l'adresse d'une urgence illisible créait une fiche sans adresse**
  annoncée comme faite : la fiche s'ouvre et le dit ;
- **une fiche ARCHIVÉE au même numéro** était proposée sans le dire ;
- **corriger la fiche existante puis l'enregistrer jetait le devis** : elle
  reste ouverte, à jour, avec « Choisir ce client pour ce devis » ;
- **l'urgence ne montrait que le libellé du problème**, jamais ce que la
  personne avait écrit, et l'ouverture et la relecture ne lisaient pas la
  même colonne : `texteDUrgence()`, une seule écriture ;
- **trois gestes préremplissaient la même fiche de trois façons**
  (« Faire un devis », « Ajouter à mes clients », « Pour qui ? → Nouveau
  client ») : `lieuDeLaDemande()`, une seule lecture ;
- **un champ « ville » libre** (« 12 chemin des Pins, 13410 Lambesc ») allait
  tel quel dans la case « ville » d'une facture : il se découpe quand c'est
  sûr (`decouperLieuLibre`), sinon la fiche s'ouvre.

#### Vérifié, et comment

Les 54 contrôles, le linter à 32, les paquets iOS et Android lus,
`mesure-devis` au navigateur (461 vérifications) ; **22 sabotages, les 22
refusés** par la vérification visée. Sur un PostgreSQL 16 local, schéma
rejoué deux fois : la fiche et le devis lié s'insèrent avec les valeurs
calculées par les VRAIES fonctions de l'application, et l'artisan relit le
texte de la demande et l'adresse de l'urgence. Puis sur la VRAIE base, par
le chemin de l'application, avec un artisan et deux particuliers jetables à
Brest (supprimés ensuite) :

| | relevé |
|---|---|
| « Faire un devis » sur une demande | `POST clients 201`, « Paule Essai · Brest », objet vide, la demande affichée |
| le brouillon naît | `POST devis 201`, lié à la demande et à la fiche |
| « Nouveau devis » au même numéro | la fiche existante, **aucun `POST clients`** |
| le vrai écran SOS, commune « Brest » | range **« Brest (29) »** (`POST sos_requests 201`) |
| « Faire un devis » sur cette urgence | fiche « Essai FD P · Brest », lieu Brest, **sans code postal** |
| une urgence à l'ANCIENNE forme | la fiche s'ouvre avec sa phrase, **rien de créé** ; complétée, elle ouvre le devis |
| le particulier lit le carnet de l'artisan | `[]` |

**ESSAYÉ SUR L'IPHONE le 29/10/2026**, par le propriétaire, dans le build
de développement : « j'ai testé, tout fonctionne correctement » — le
clavier en répondant à une demande, « Faire un devis » et « Nouveau
devis ». Sans détailler point par point.

**Ce qui n'a PAS été vérifié** : le délai dépassé et la relecture par
l'identifiant (tenus par `verifier-clients` seulement, jamais sur un vrai
réseau coupé).

#### La relecture des CONTRÔLES — 45 défauts remis exprès, 21 passaient

Un relecteur a remis à la main, sur une copie, les défauts que ce lot
corrige, puis lancé les contrôles. **Sur 45 défauts, 21 passaient
`npm run verifier` sans un « ✘ »** — dont le carnet illisible pris pour un
carnet vide (création à l'aveugle), deux phrases de la fiche permutées,
l'objet du devis rempli avec le texte de la demande, la note « Ce texte
n'apparaît pas sur le devis. » retirée, « 4 rue des Lilas » revenu, le
bandeau « est dans votre carnet » affiché avant la création, et un décalage
de clavier écrit `Platform.OS === 'ios' ? 90 : 0`. Plusieurs n'étaient vus
que par `mesure-devis`, qui n'est pas dans `npm run verifier`.

> **Ce qui décide se FAIT TOURNER ; ce qui se lit se lit sur sa PROPRIÉTÉ.**
> La lecture du carnet est sortie dans `lireLeCarnet()` (`clients.js`), la
> lecture des liens d'un devis dans `originesDuDevis()` et
> `LIENS_DU_DEVIS_OUVERT` (`devis.js`) : les contrôles les exécutent.
> Chaque phrase de `POURQUOI_LA_FICHE` doit parler de SA raison ; un
> décalage de clavier est refusé sous TOUTES ses formes ; un composant
> enveloppe importé par la conversation est suivi de proche en proche.

Et **une mesure qui compare l'écran à la constante qu'elle importe du code
ne vérifie rien** : deux phrases permutées dans le code l'étaient aussi dans
la mesure. Elle compare désormais à un texte écrit en toutes lettres.

Trois défauts d'écran trouvés au passage, et corrigés :

- **les autres textes gris de la fiche** ressemblaient encore à des données
  — « Mme Martin » (une cliente de la démonstration), « 06 39 98 00 00 »,
  « SCI des Verlusses » : le même piège que l'adresse. Ils disent ce que le
  champ attend (« Nom et prénom », « Numéro de téléphone »), et un exemple
  commence par « Ex. : ». `verifier-clients` le tient pour la fiche ET pour
  l'en-tête du devis ;
- **les phrases disaient « enregistrez la fiche »** quand le bouton
  s'appelle « Ajouter ce client » : elles nomment le vrai bouton, et la
  fiche ouverte par « Faire un devis » marque le champ fautif dès
  l'ouverture ;
- **une ville trop longue était refusée sans message** : la fiche n'avait
  aucune place pour le dire, et « Ajouter ce client » ne faisait rien. Le
  contrôle vérifie désormais que CHAQUE champ que `validerClient()` peut
  refuser a sa place dans la fiche.

Après correction : **56 défauts remis, les 56 refusés**, chacun par la
vérification visée. Au navigateur, en démonstration, le cas de l'homonyme
(une autre Julie M. au carnet) : la fiche s'ouvre avec sa phrase, « Ajouter
ce client » ouvre le devis pour elle. **Pas vu au navigateur** : le champ
marqué en rouge dès l'ouverture (la démonstration n'a pas de demande
invalide) — il n'est tenu que par le contrôle.

### Les compteurs, les dates et la remise en avant — lot S-c (29-30/10/2026)

Section 52 de `schema.sql` (et, en place : `tient_le_texte`, `fil_filtre`,
`tient_le_client`, `cree_fiche_utilisateur`, `devenir_pro`, `mes_donnees`),
`src/lib/remontee.js`, `src/lib/fil-video.js`, `src/lib/avis.js`,
`src/lib/mes-publications.js`, `src/lib/commentaires-demo.js`,
`src/components/OrdreDuFil.js`, `npm run verifier-remontee`. Troisième des
quatre sous-lots du lot S.

#### Les décisions du propriétaire

| question | réponse |
|---|---|
| D7 / Q3 (25/10) | la remise en avant est **gratuite** ; une fois tous les 7 jours par publication, la première une semaine après sa publication ; **3 par artisan sur 7 jours glissants, publications supprimées comprises** |
| l'avis (29/10) | **« Figé, mais retirable »** : il ne se modifie jamais, son auteur peut le retirer puis en écrire un autre |
| la carte remise (29/10) | elle **garde sa vraie date** de publication, plus une mention discrète **« Remise en avant »** |
| l'onglet (29/10) | « Pour vous » devient **« Tout »** — seul le libellé change, la clé `'pourvous'` reste |
| la démo de la vraie base (29/10) | **« On n'y touche pas »** ; les textes sont écrits pour ne pas être démentis par elle |

#### Ce qui était ouvert

Mesuré sur PostgreSQL 16 avant chaque correction : depuis un téléphone, on
choisissait la date de sa publication, de son commentaire, de son avis, d'une
fiche de son carnet (une fiche datée 2099 restait en tête pour toujours) ; on
s'écrivait 999 « j'aime », 500 abonnés, 99 avis ; une publication naissait
« publicité » ; un avis se récrivait à vie ; une version de conditions
inventée (« version-inventee-2099 ») était rangée telle quelle. Et
**« Remettre en avant » ne faisait rien**, pendant que l'écran annonçait
« en tête du fil ». « Mes publications » filtrait les vingt publications du
fil déjà chargé : au-delà, elles disparaissaient de la liste.

#### `pose_la_date()` : la date appartient à la base, et R-A dit pour qui

Un déclencheur PAR TABLE (`trg_pose_la_date_<table>`), qui ne touche à la
date que si l'écriture vient du client (`current_user in ('authenticated',
'anon')`, la règle R-A du lot S-b). INSERT seulement sur les tables qu'on ne
modifie pas ou dont la date est déjà gardée ailleurs ; INSERT OR UPDATE sur
`annonces_pro`, `demandes`, `chantiers`, `professional_profiles`, `users`.
`verifier-remontee` tient la liste FERMÉE des tables posées (15) et exclues
(23), chacune avec sa raison dans la section 52.1 : **une table née demain
avec une date de création rougit tant qu'elle n'est rangée nulle part.**

`tient_le_client()` pose la date du carnet pour TOUS les rôles, comme
`modifie_le` : rien ne doit la choisir (essai 51 c, cas B6).

#### Un verrou qui vise le client se reconnaît au RÔLE, pas à l'identité

Le piège du lot, et il ne se voit qu'en exécutant. `tient_le_texte()`
remettait toutes les colonnes d'une publication à leur ancienne valeur
« quand c'est son auteur qui écrit » (`auth.uid() = new.author_id`). Or
`remonter_publication()` est `security definer` **et appelée par l'auteur
lui-même** : dedans, `auth.uid()` est toujours l'auteur. La remise en avant
était donc remise à vide aussitôt écrite (mesuré).

> **Dans une fonction `security definer`, `auth.uid()` est toujours
> l'appelant ; `current_user` est le propriétaire.** Un verrou qui doit
> laisser passer la base mais pas le téléphone regarde `current_user`
> (R-A). C'est la leçon d'OP010, retrouvée par l'autre bout.

#### `remonter_publication(p_id)` : la seule écriture de `remonte_le`

- **VOLATILE, et le verrou consultatif AVANT la première lecture** : deux
  appuis simultanés, une seule place libre, mesurés sur deux sessions —
  sans le verrou, quatre remises en avant dans la semaine ; avec, trois ;
- **OP022, avec `detail`** : `absente` (n'existe pas, pas la vôtre, ou une
  publicité — la MÊME phrase pour les trois : aucun oracle), `publication`,
  `artisan`. Quand les deux règles mordent, c'est la plus TARDIVE qui est
  dite, à égalité la publication ;
- **le `hint` porte l'instant, en UTC, arrondi à la SECONDE SUPÉRIEURE** :
  tronqué, rejouer à l'instant annoncé pouvait encore être refusé. L'écran
  l'arrondit ensuite à la minute supérieure, à l'heure du téléphone ;
- **l'historique (`remontees`) n'a aucune écriture du client**, pas même
  `truncate` ; `post_id … on delete set null` : **supprimer une publication
  ne rend pas sa place** ; il part avec le compte.

#### Le curseur du fil s'écrit SANS `coalesce`

`fil_filtre` range par `coalesce(remonte_le, created_at) desc, id desc`. Le
curseur, lui, s'écrit `p.remonte_le < p_avant or (p.remonte_le is null and
p.created_at < p_avant)`. Écrit avec `coalesce`, il n'est pas « leakproof » :
PostgreSQL appelle alors la politique — donc `est_masque()` — sur chaque
ligne qu'il SAUTE. Mesuré : **50 022 appels au rang 50 000, contre 21**. La
signature de `fil_filtre` n'a pas bougé (section 34).

#### Ce que la relecture adverse a trouvé à l'écran

Vingt-trois constats, chacun reproduit puis contre-examiné ; un réfuté. Les
deux plus graves, dans le même geste :

- **toucher une vidéo ouvrait le plein écran sur la page entière du fil**,
  photos et publicités comprises, alors que « L'ordre du fil » (un texte
  opposable) dit que le fil des vidéos n'en montre pas ;
- **une vidéo absente de la page s'ouvrait sur la PREMIÈRE diapositive** —
  `Math.max(0, findIndex(...))` —, une publicité comprise, présentée comme
  la vidéo touchée. « Mes publications », qui se lit maintenant en base,
  rend ce cas courant.

> **Un index de repli qui « retombe sur 0 » montre autre chose en se
> présentant comme ce qu'on a demandé.** `filVideo()` filtre la liste et
> pose la vidéo touchée en tête quand la page ne la contient pas
> (`src/lib/fil-video.js`, que `verifier-remontee` fait tourner).

Et : deux appuis rapprochés sur « Remettre en avant » faisaient une remise
réussie affichée en échec rouge (verrou par référence, relâché dans un
`finally`, bouton occupé) ; une correction de conseil n'atteignait pas « Mes
conseils » ; la date d'une étape du récit d'un chantier était celle d'UTC
(`jourLocal()`, contrôlé dans trois fuseaux) ; la démonstration oubliait un
commentaire écrit (`commentaires-demo.js`).

#### Les contrôles : des FORMES entières, et le banc

`verifier-remontee` compare ENTIÈRES, commentaires retirés et espaces
réduits, les onze fonctions SQL du lot, et les textes légaux mot pour mot
(la CGU « L'ordre du fil » EST la constante qu'affiche l'écran). Le banc,
rejoué sur une copie après les corrections : **106 sabotages, les 106
refusés**, chacun par une vérification qui le concerne.

> **Pour éprouver un verrou écrit `is distinct from`, envoyer une valeur
> DIFFÉRENTE.** Sur la vraie base, renvoyer à P la version de conditions
> qu'il avait déjà acceptée est passé (204) — c'est voulu ; l'essai était
> faux. Refait avec une autre date : OP023.

#### La migration — construite, simulée, gardée par son md5

Construite par un script qui PREND chaque objet dans `schema.sql` (la
section 52 sans ses commentaires hors des corps, les six fonctions changées
en place, `mes_donnees()`, le balayage de la section 43) ; la politique de
`remontees` créée sous condition dans un `do` ; aucun ordre qui commence par
`drop`, `delete` ou `truncate` ; `set local lock_timeout = '5s'`. Simulée
deux fois sur une imitation (`git show d4dbf78:supabase/schema.sql`) :
empreinte du catalogue identique à une base neuve, à l'ordre physique des
colonnes de `posts` près. Avant d'appliquer, les six fonctions remplacées
ont été comparées sur la vraie base : identiques à l'imitation une fois
leurs commentaires retirés.

**Appliquée le 30/10/2026 à 14 h 34 (heure de Paris)** — migration
`lot_s_c_remise_en_avant_dates_compteurs` —, avec l'accord du propriétaire.
Relevé après : les 15 fonctions du lot identiques à la simulation au
caractère près (md5, `security definer`, volatilité, droits), aucune
fonction de déclencheur exécutable par `anon` ou `authenticated`, aucune
donnée changée.

**L'avertissement du commit `728c60e` — « ne pas mettre cette version sur le
téléphone avant la migration » — ne vaut plus depuis ce jour-là.**

#### Vérifié, et comment

`schema.sql` rejoué deux fois, les 30 fichiers d'essais comparés à leur
relevé d'avant (seuls les écarts attendus), les 55 contrôles, le linter à
32, les paquets iOS et Android lus, l'essai au navigateur en démonstration
(fil vidéo filtré : 4 diapositives, ouvert sur la vidéo touchée, aucune
publicité ; commentaire retenu après un aller-retour). Puis sur la VRAIE
base, par le chemin de l'application, avec deux artisans A et B et un
particulier P **à Brest**, jetables (les deux preuves SIRET `essai` déjà en
base, SIRET fictifs, réécrites pour leurs adresses) :

| | résultat |
|---|---|
| inscription avec la version « 2026-10-30 » · une version inventée | rangée et datée · **rangée vide** |
| P change son e-mail · sa version des conditions · son nom | **OP023** · **OP023** · 204 |
| A publie en datant 2001, avec 999 « j'aime », en « publicité », « remise » en 2030 | date du jour, compteurs à 0, pas une publicité, aucune remise |
| A remonte une publication du jour | **OP022 `publication`**, l'instant dans `hint` |
| B remonte celle de A · une publication inventée | **OP022 `absente`** ×2, même réponse |
| A corrige sa publication en écrivant `remonte_le` et un compteur | le texte change, le reste non |
| A écrit dans `remontees` · un visiteur le lit | refusé · refusé |
| P laisse un avis daté 2001 · le modifie · le retire deux fois | daté du jour · **42501** · 1 ligne, puis **0** |
| A se donne 99 avis et 500 abonnés | rien ne bouge |
| une fiche client datée 2099 · un chantier né avec 99 publications | datée du jour · 0 |
| un signalement « déjà traité » | refusé, rien d'écrit |
| quatre publications vieillies de 8 jours (éditeur SQL) : trois remises | 200 ×3 ; la 4ᵉ **OP022 `artisan`** |
| le fil vu par P | les trois en tête, la plus récente d'abord ; la page suivante au curseur, juste |
| l'export de A · de P | `mes_remontees` 3 · `[]` |
| A supprime une publication remise | l'historique garde 3 lignes, et la 4ᵉ reste refusée |
| **au navigateur**, A : le fil · « Mes publications » | « Remise en avant » sous « Il y a 8 j » · le refus avec sa date, « vendredi 6 novembre à 14 h 44 » |

Comptes supprimés par le chemin de l'application ; base revenue à
14 comptes / 8 fiches / 21 publications / 4 avis, aucune remise en avant,
aucun compte `@exemple-opus.test`.

**Ce qui n'a PAS été vérifié** : rien sur l'iPhone ; une remise en avant
RÉUSSIE au doigt (sur la vraie base, seule l'API l'a faite — l'écran n'a
montré que le refus) ; VoiceOver sur la mention « remise en avant ». La
suite est dans `docs/A-FAIRE.md`, « Après le lot S-c ».

### Ce que chacun lit des autres — lot S-d, étape M1d (30/10-02/11/2026)

Section 53 de `schema.sql` (et, en place : 13, 13.5, 18.1, 42),
`src/lib/profil-public.js`, `scripts/verifier-lectures.mjs`,
`supabase/essais-section-51d.sql`. Quatrième et dernier sous-lot du lot S.
Il se fait en DEUX migrations, et leur ordre est l'inverse l'une de l'autre :

| | ce qu'elle fait | l'ordre |
|---|---|---|
| **M1d** (appliquée le 02/11) | ferme les lectures, pose les portes nouvelles (`profil_public`, `ma_fiche_pro`, `admin_etat_des_fiches`), refait l'export | la base D'ABORD, puis `git pull` : le code poussé appelle ces portes, et un compte pro ne démarrait plus sans elles |
| **M2** (à venir) | ferme les huit colonnes privées des fiches pro | `git pull` D'ABORD, puis la base : l'ancien code lit ces colonnes sur toutes les fiches, et le démarrage de TOUT compte connecté échouerait |

#### Les décisions du propriétaire, le 30/10

| question | réponse |
|---|---|
| les colonnes privées des fiches pro (motif de refus, date de suspension, RGE déclaré…) | **les fermer** (étape M2) |
| les notifications d'un compte qui part | **elles partent avec lui** (`on delete cascade`) |
| qui écrit à un particulier | **les pros seulement** : une conversation a toujours un professionnel |
| les « j'aime » et abonnements | **seulement soi-même** ; les compteurs restent publics |
| (25/10, D3) la ville d'un particulier | **aux artisans connectés seulement**, par `profil_public()` |

#### Ce qui est fermé par M1d

- **un visiteur sans compte ne lit plus rien de `users`**, ni les « j'aime »,
  ni les abonnements, ni les disponibilités aux urgences. Le fil, lui, se lit
  toujours (`fil_filtre` nomme `follows` : `anon` garde son droit de lecture
  de table, que la politique `to authenticated` rend vide — sans lui,
  PostgreSQL refusait la requête entière au moment de la préparer, et le fil
  tombait pour tout visiteur, mesuré le 30/10) ;
- **la réponse d'un pro à une demande** ne se lit plus qu'entre ses deux
  parties ;
- **celui qui signale ne relit ni l'extrait, ni l'auteur visé, ni la note
  de l'administration** : signaler était un moyen de LIRE ;
- **TRUNCATE, REFERENCES, TRIGGER** retirés à `anon` et `authenticated`, sur
  toutes les tables et dans les droits par défaut (et MAINTAIN, PostgreSQL 17,
  dans un appel à part).

#### Un signalement dit la vérité sur ce qu'il vise — OP026

`tient_le_signalement()` (53.8) **relève l'auteur et l'extrait du VRAI
contenu** et écrase ce que le téléphone envoie. Une cible disparue, un
message qui ne vous est pas adressé, ou un signalement déposé au nom d'un
autre : **le même refus partout** (OP026), pour ne rien apprendre de plus.
Vérifié sur la vraie base : un faux auteur et un faux extrait envoyés par le
téléphone sont remplacés, et l'export de l'artisan visé montre l'extrait
RELEVÉ par la base, sans dire qui l'a signalé.

#### L'export : borné en nombre, puis en taille — et MESURÉ

« Récupérer mes données » rend désormais ce qui manquait (conversations,
messages et commentaires reçus, réponses, avis reçus, décisions de
l'administration, notifications…), sauf une liste fermée écrite une fois
(`EXCLUSIONS_DE_L_EXPORT`). Ce que d'AUTRES remplissent est borné, et la
forme compte autant que la borne :

1. **limiter D'ABORD** (les 5 000 plus récentes) — trier tout avant de couper
   faisait un tri sur disque : 1,0 s au lieu de 1,6 à 1,9 s pour
   600 000 messages ;
2. **la taille de la ligne ENTIÈRE** : toutes ses colonnes de longueur
   variable, plus 600 octets. **Pas `to_jsonb(ligne)`** : 2,1 s au lieu de
   0,1 pour 5 000 messages de 56 ko — `octet_length` lit la longueur sans
   décompresser. Une liste partielle oubliait des colonnes qu'un tiers
   remplissait : `verifier-lectures` et l'essai (J1 ter) comparent la liste
   aux colonnes de la table, LUES DANS LE CATALOGUE ;
3. **une ligne de plus de 1 Mo est écartée et comptée** : seule en tête, elle
   vidait toute sa partie ;
4. **`limites` dit, partie par partie, le total, le rendu et l'écarté.** Un
   export coupé sans le dire ressemblerait à un export complet.

#### Appliquer pendant que l'application tourne : un interblocage possible

Trouvé par la relecture de la migration, reproduit deux fois. La migration
prend un verrou exclusif sur `users`, le garde, puis attend les autres
tables ; une requête de l'application qui lit une de ces tables PUIS `users`
(les notifications avec leur acteur, les conversations avec leur client)
peut s'interbloquer avec elle. PostgreSQL annule l'une des deux, en entier.

> **Une migration qui touche `users` s'applique application FERMÉE**, et
> s'envoie de nouveau telle quelle si elle rend 40P01 ou 55P03 : elle est
> idempotente. Avant d'appliquer M1d : zéro requête active sur la vraie base.

#### La migration, gardée par son empreinte

Construite par un script qui PREND chaque objet dans `schema.sql`
(`construire53.py`, dans le dossier de travail), 44 Ko, aucun ordre qui
commence par `drop`, `delete` ou `truncate`, `set local lock_timeout = '5s'`,
et un bloc `do` qui compare le md5 du texte reçu et n'exécute rien s'il
diffère. Simulée deux fois sur une imitation de la vraie base : catalogue
identique à une base neuve (1 341 lignes), essai 51d identique. Relue par une
dernière relecture adverse (trois angles, un contradicteur par constat) :
aucun défaut bloquant, deux risques mineurs (l'interblocage ci-dessus).

**Appliquée le 02/11/2026** (trois appels : la migration, les droits par
défaut, MAINTAIN), avec l'accord du propriétaire, Opus fermé sur son iPhone.
Relevé AVANT : la vraie base identique à l'imitation sur les 210 objets
touchés (au droit MAINTAIN près). Relevé APRÈS : **256 objets identiques à
l'imitation migrée** (fonctions, politiques, droits de table et de colonne,
contraintes, déclencheurs, index), les six fonctions au md5 près.

**Les avertissements des commits `e92a4f2`, `dbcc443`, `9731afe` et
`8d1ff65` — « ne pas faire `git pull` » — ne valent plus depuis ce jour-là.**

#### Essayé sur la vraie base

Par le chemin de l'application, avec deux artisans A et B et deux
particuliers P et Q **à Brest**, jetables (les deux preuves SIRET `essai`
déjà en base, réécrites pour leurs adresses) — **50 vérifications justes**.
Trois autres ont d'abord échoué, et c'était MON script : il signalait avec
le type « post », que ni la base ni l'application ne connaissent
(« publication ») ; refaites avec le bon mot, les cinq passent :

| | résultat |
|---|---|
| un visiteur lit `users` · `sos_availability` | **401 · 42501** ×2 |
| …les « j'aime », les abonnements | `[]` ×2 |
| …le fil | **200** |
| P lit le nom de A · son e-mail | oui · **42501** |
| A lit QUI a aimé sa publication · B les abonnés de A | `[]` · `[]` ; chacun relit les siens ; le compteur reste public |
| `profil_public(P)` lu par A (pro) · par Q (particulier) · par P | « Brest (29) » · **sans ville** · « Brest (29) » |
| …par B, que P a bloqué | **sans ville** |
| `ma_fiche_pro()` : A · P | sa fiche entière · `[]` ; `admin_etat_des_fiches` par A : refusé |
| P ouvre une conversation avec Q (particulier) | **refusé** ; A → P et Q → A : 201 |
| les réponses à la demande de P : P · Q · A | 1 · `[]` · la sienne |
| P signale avec un faux auteur et un faux extrait | 201, **remplacés par la base** |
| P relit l'extrait · l'auteur visé | **42501** ×2 ; au nom de Q, ou sur une publication inventée : **OP026** |
| l'export de P · de A | son signalement sans extrait ni auteur · le signalement visant sa publication, extrait relevé, sans qui |
| P part | **ses notifications chez A disparaissent** (1 → 0) |
| **au navigateur**, A (pro) puis P démarrent | 32 et 24 requêtes, **aucune refusée** ; `ma_fiche_pro`, `profil_public` en 200 |
| …A ouvre la notification du commentaire de P, puis la fiche de P | « Brest (29) » et sa demande |

Comptes supprimés par le chemin de l'application ; base revenue à
14 comptes / 8 fiches / 21 publications, aucun compte `@exemple-opus.test`.

> **Un essai qui SIGNALE laisse une trace dans la file de
> l'administration.** Le signalement de P a survécu à son compte (c'est la
> règle : il est anonymisé, pas supprimé) et visait une publication déjà
> partie. Le connecteur refuse un `delete` : il a été **clos** (« rejeté »,
> avec une note qui dit d'où il vient). Au ménage d'un essai, chercher aussi
> les signalements.

Et une faute refaite, pourtant écrite plus haut : **`pkill -f "expo start…"`
a tué mon propre terminal**, avant le `rm .env` de la même commande. Le
`.env` est resté une minute de trop. On arrête un serveur par son NUMÉRO, et
on retire le `.env` dans une commande à part.

**ESSAYÉ SUR L'IPHONE le 02/11/2026**, par le propriétaire, dans le build de
développement, après `git pull` : « j'ai testé, tout fonctionne sur mon
iPhone ». Sans détailler point par point.

#### Ce qui n'a PAS été vérifié

Le détail au doigt (la fiche d'un particulier vue depuis un compte pro, le
signalement, l'export) ; le temps réel ; l'export à grande échelle sur la
vraie base (mesuré sur PostgreSQL 16, pas en production). Et **M2 n'est pas
faite**. Jusqu'à elle, tout compte CONNECTÉ lit encore, par une requête
directe, la ville, le code postal et la date d'inscription d'un autre compte
(`users`), et les huit colonnes privées des fiches pro (`badge_suspendu_le`,
`verification_note`, `rge_numero`…) : l'application ne les lit plus, mais la
porte n'est fermée que par M2 — qui passe APRÈS le `git pull`. La suite est dans `docs/A-FAIRE.md`, « Après l'étape
M1d du lot S-d ».

> **M2 est faite depuis le 02/11/2026 au soir** : section suivante. Et
> l'ordre annoncé ici s'est inversé en cours de route — voir pourquoi.

### Ce que chacun lit des autres — lot S-d, étape M2 (02/11/2026)

Sections 18.1 et 53.9 de `schema.sql`, `scripts/verifier-lectures.mjs`,
`scripts/verifier-legal.mjs` (« Ce que les autres voient de vous »),
`supabase/essais-section-51d.sql` (parties L et M). La seconde moitié du
lot S-d : ce que l'étape M1d laissait encore lire à tout compte connecté
par une requête directe est fermé par des **droits de colonne**.

| | avant M2 | après |
|---|---|---|
| `users`, pour un compte connecté | id, type, nom, photo, **ville, code postal, date d'inscription**, deux colonnes de CGU | **id, type, nom, photo** — rien d'autre |
| `users`, pour un visiteur | rien | rien |
| une fiche pro, pour tous | la table entière | **38 colonnes** de vitrine ; les huit privées (motif d'un refus, date d'une suspension du badge, dernière visite des Demandes, compteur de la fenêtre de l'agent, ancien SIRET libre, n° RGE, code INSEE, date de création) **ne se lisent plus** |

Chacun relit SA ligne entière par `mon_compte()` et `ma_fiche_pro()`, la
ville d'un particulier passe par `profil_public()` (aux pros connectés), et
l'administration par ses fonctions — toutes `security definer`.

#### Une LISTE BLANCHE, et le `revoke` qui emporte tout

`revoke select on <table>` retire AUSSI les droits de colonne (mesuré) : la
forme est donc « retirer la table, puis rendre colonne par colonne ».
Une colonne ajoutée demain **naît fermée** : un oubli se voit tout de suite
(la lecture de l'application échoue en entier), une fuite ne se verrait
jamais. `verifier-lectures` recalcule les colonnes de la table depuis le
schéma et exige « toutes moins les huit », puis compare **chaque colonne que
l'application lit — sélection, filtre, tri — à la liste blanche**.

#### L'ordre s'est INVERSÉ, et c'est la relecture qui l'a vu

M1d disait : « M2 passe APRÈS le `git pull` » — l'ancien code lisait ces
colonnes. Vrai pour le code. Mais les **textes** livrés avec M2 (« Ce que
les autres voient de vous », `VERSION = '2026-11-02'`) décrivent l'état
APRÈS : tirés avant la migration, ils auraient affirmé une protection que la
base ne tenait pas encore (relecture T-M2-7).

> **Quand le code et les textes d'un lot n'ont pas le même ordre, on les
> sépare.** Le code qui supporte M2 était sur le téléphone depuis M1d
> (relevé dans les journaux : plus aucune lecture d'une colonne fermée) ;
> la base est passée D'ABORD, les textes ensuite, par le `git pull`.

#### La relecture : 23 constats, et la même leçon trois fois

Quatre relecteurs, un contradicteur par constat. Côté base, **aucune
régression** (toutes les fonctions, les écritures, l'administration, la
suppression de compte relues). Côté textes et contrôles, ce que ce document
dit depuis le lot S-b, encore :

> **Un contrôle de texte ne voit que la forme qu'il cherche.** Un `grant`
> dans un bloc `do`, `grant all (col)`, un ordre concaténé
> (`'gr' || 'ant …'`), `owner to`, une vue `recursive`, un
> `create table … as`, une seconde révocation après la liste blanche, une
> colonne ajoutée sans le mot `column`, l'option `referencedTable` d'un tri,
> une adresse `/rest/v1/` écrite à la main, une fonction Edge qui lirait avec
> le jeton de l'appelant : chacun **rouvrait ou cassait M2 au vert**. Les
> contrôles lisent désormais le schéma ENTIER, corps compris, et les
> fonctions Edge ; 44 sabotages, les 44 refusés.

Deux angles que seule la base pouvait montrer :

- **une fonction `security invoker` qui nommerait une colonne fermée
  échouerait EN ENTIER** — et `mes_conversations` en premier, dont `loadAll`
  avale l'échec : Messages resterait vide sans un mot. Les huit fonctions
  invoker qui nomment `users` ou une fiche pro sont une **liste fermée**,
  relevée dans le catalogue par l'essai (L1 bis) et dans le texte par
  `verifier-lectures`, et chacune est APPELÉE par l'essai (M12, M12 bis) ;
- **le contrôle des textes relève lui-même ce que la base ouvre** : toutes
  les tables de `public` (RLS exigée), les règles de lecture lues de façon
  tolérante, les tables « soi seul » comparées à leurs formes exactes, et
  **chacune des 38 + 8 + 4 colonnes rattachée à sa phrase** de la section.

Et deux vérités que les textes taisaient :

- **passer en compte professionnel rend public le nom du profil** :
  `devenir_pro()` le recopie dans le nom et l'entreprise de la fiche,
  lisibles sans compte. C'est dit ; le changer est une décision
  (`docs/A-FAIRE.md`) ;
- **être bloqué se sait, et se liste** : `est_masque()` répond sur
  l'appelant, et tout connecté lit l'identifiant de chacun — une personne
  bloquée peut parcourir les comptes un par un. C'est la règle déjà écrite
  (« elle peut s'en apercevoir ») ; le commentaire de la fonction disait
  « ne permet jamais de lister » : c'était faux, il le dit maintenant.

#### Vérifié, et comment

`schema.sql` rejoué deux fois sur une base neuve (empreinte du catalogue
identique à la précédente), les 31 essais comparés à l'état M1d (seuls les
cas M et les deux nouveaux de 51d bougent), l'essai 51d identique sur
l'imitation migrée de la vraie base, les 56 contrôles, le linter à 32, les
paquets iOS et Android lus.

**Appliquée le 02/11/2026 au soir**, avec l'accord du propriétaire, Opus
fermé sur son iPhone, zéro requête active. Relevé AVANT : la vraie base
identique à son imitation (au droit MAINTAIN près). Relevé APRÈS : droits de
table et de colonne de `users` et des fiches pro **identiques à l'imitation
migrée**. Puis par le chemin de l'application, avec deux artisans et un
particulier jetables à Brest — **43 vérifications justes, aucune en échec** :

| | résultat |
|---|---|
| un pro lit le nom, la photo, le type d'un particulier | oui |
| …sa ville, son code postal, sa date d'inscription, ses CGU | **42501** ×6, et en filtrant sur la ville aussi |
| un visiteur lit `users` | **401 · 42501** |
| la ville par `profil_public` (pro) · sa ligne par `mon_compte` (lui) | oui · oui |
| un visiteur et un pro lisent les 38 colonnes de la vitrine | 200 |
| …une des huit colonnes · `select=*` · un filtre sur `created_at` | **42501** ×8 · 42501 · 42501 |
| l'artisan relit sa fiche entière (`ma_fiche_pro`) et l'écrit (Demandes vues, compteur, présentation) | oui, 204 ×3 |
| le fil (visiteur, particulier), l'urgence, `emetteur_incomplet`, `mes_conversations` (avec le nom de l'artisan), `ajoute_au_portfolio`, l'export | 200 partout |
| **au navigateur**, l'artisan puis le particulier démarrent | **33 et 24 requêtes, aucune refusée**, aucun bandeau |
| …« Modifier mon profil » du particulier | la ville relue (« Brest (29) ») et la phrase sous « Ville » |

Comptes supprimés par le chemin de l'application ; base revenue à
14 comptes / 8 fiches / 21 publications, aucun compte `@exemple-opus.test`,
aucun SIREN d'essai réservé. Les deux preuves SIRET `essai` réécrites pour
l'essai expirent d'elles-mêmes.

**ESSAYÉ SUR L'IPHONE le 02/11/2026**, par le propriétaire, dans le build de
développement, après `git pull` : « oui tout fonctionne correctement ». Sans
détailler point par point. **Le lot S est terminé** : ses cahiers sont
archivés dans `docs/CAHIER-LOT-S.md`.

#### Ce qui n'a PAS été vérifié

Le détail au doigt (la phrase sous « Ville », la section « Ce que les autres
voient de vous ») ; l'export à grande échelle en production. **Ce qui reste
ouvert** : un visiteur garde des droits d'ÉCRITURE de table sur 25 tables,
que la RLS arrête (un `revoke` général, dans un lot à part) ; `loadAll`
avale encore l'échec de `mes_conversations` ; le nom recopié par
`devenir_pro()` — `docs/A-FAIRE.md`, « Après l'étape M1d du lot S-d ».

### Réduction, acompte, validité — lot 2a (02-04/11/2026)

Section 49 de `schema.sql` (49.1 la répartition, 49.4 bis les colonnes, 49.5
les contraintes, 49.6 les recalculs, 49.6 ter le rattrapage, 49.7 les droits
de colonne), `devis.js`, `file-ecriture.js`, `ConditionsDevis.js`,
`SaisieDevisScreen.js`, deux essais (`essais-section-49-conditions.sql`,
`-rattrapage.sql`), `verifier-devis` et `mesure-devis`. Le cahier :
`docs/CAHIER-LOT-2A.md` (archivé tel qu'il a servi ; en cas de désaccord,
cette section et le code disent vrai).

Le lot 2 est découpé en trois : **2a le calcul**, 2b ce que le devis doit
dire, 2c le document et sa remise. Dans une carte « Conditions » plein écran,
l'artisan pose une **réduction**, un **acompte** (ou des arrhes), une
**validité**, et la retenue de garantie, qui y a déménagé. La base calcule ;
l'écran montre avant et après la réduction, la TVA par taux, le **total
toutes options comprises**, l'acompte et le reste à payer. **Rien ne sort
encore** : ni numéro, ni PDF, ni remise au client. Aucun module natif.

#### Les décisions du propriétaire, le 03/11

| question | réponse |
|---|---|
| le PDF | « le pdf est generer au moment de mettre le numero mais il faut un apercu avant de valider le pdf pour pouvoir voir si tout est corect la mise en page etc […] » : **aucun PDF avant son numéro** (2c), et un aperçu au format final avant, qui ne sort pas du téléphone |
| le rabais | **« Réduction », en % ou en €, au choix** — jamais « remise » à l'écran : ce mot désigne déjà le geste de remettre le devis (les colonnes, qui ne s'affichent pas, gardent `remise_*`) |
| l'acompte | **en % ou en €, au choix** ; sa nature, acompte ou arrhes, **à chaque devis, sans défaut** ; sur le total **hors options** |
| la validité | **pastilles 15 · 30 · 60 · 90 jours + « Autre »**, rien de pré-choisi, à compter de la date du devis |

#### Ce que l'artisan écrit, ce que la base pose

L'artisan écrit la DEMANDE (`remise_centiemes` OU `remise_centimes`, de même
pour l'acompte, `acompte_nature`, `validite_jours`) ; la base pose l'EFFECTIF
(`remise_ht_centimes`, `acompte_ttc_centimes`, `total_ttc_options_centimes`,
et la part de chaque taux dans `devis_tva.remise_centimes`).

> **Une demande trop grande est RAMENÉE, jamais refusée.** Une réduction
> valable à la saisie dépasse le total dès qu'on retire une ligne : une
> contrainte empêcherait l'artisan de retirer une ligne de son propre devis.
> L'écran dit « Ramenée à … » ; la remise au client (2b-2c) la refusera.
>
> **Ce que la base calcule ne s'écrit plus depuis le téléphone (49.7).**
> Au lot 1, un client modifié pouvait encore envoyer `statut`, que 2c fera
> passer à « remis » : le figeage aurait protégé un faux. Désormais
> `revoke`, puis `grant insert (…)` et `grant update (…)` colonne par
> colonne : un total, une date, `statut` rendent 42501. Le revers : une
> colonne envoyée hors de la liste fait refuser la requête ENTIÈRE —
> `verifier-devis` compare la liste à ce qu'`api.js` envoie.

Trois règles de construction, chacune mesurée : **l'acompte se calcule dans
`tient_le_devis()`**, sur le TTC qu'il vient de relire (calculé dans le
recalcul, il lisait le TTC d'avant, et retirer la dernière ligne d'un devis à
acompte était refusé) ; **une réduction qui change refait la ventilation** par
un déclencheur `after` qui appelle `recalcule_devis(id, NULL)` (NULL : un
recalcul sans écriture de ligne — avec le numéro de l'écriture, c'était
OP015 à chaque réduction) ; et **la réponse d'une écriture de réduction porte
les totaux d'AVANT** : l'application ne demande jamais un montant en retour
d'une écriture d'en-tête, elle RELIT.

#### La répartition au plus fort reste

Une réduction se répartit entre les taux, au prorata des bases brutes : la
TVA se calcule sur ce qui est réellement facturé.
`repartir_au_plus_fort_reste()` (49.1) et son miroir `repartirAuPlusFortReste`
(`devis.js`) donnent à chaque taux sa part entière, puis les centimes qui
manquent aux plus grands restes — sans cette règle, 1 000 c sur trois taux
égaux donnaient 334 au lieu de 333.

> **À reste égal, la PREMIÈRE part du tableau gagne** : la fonction ne voit
> que l'ordre qu'on lui passe, et `recalcule_devis()` comme `totauxDevis()`
> passent les taux du plus fort au plus faible. Changer cet ordre change des
> centimes, sans une erreur. **Et le calcul se fait en `numeric` et en
> `BigInt`, par `div()` et `mod()`** : le produit déborde un `bigint` dès
> 10^19 (en anglais), un `Number` n'est plus exact au-delà de 2^53, et
> `floor(a / b)` sur un `numeric` peut arrondir 2,999…9 à 3.

`supabase/cas-devis.json` : 69 cas d'argent joués des deux côtés, 0 écart.
Sur la vraie base, 100,00 € de réduction sur deux taux font 56,44 € et
43,56 €, comme le calcule le téléphone.

#### Acompte ou arrhes, HT ou TTC : ce que l'écran doit dire

- **la nature n'a pas de défaut**, et un contrôle le tient : des arrhes se
  perdent ou se rendent au double, un acompte engage les deux (L. 214-1).
  Sans nature : un motif de refus de la remise (2b), jamais une contrainte ;
- **au régime réel, une réduction en euros est HT, un acompte en euros TTC.**
  Mesuré : 100,00 € de réduction sur un poste de 1 000,00 € HT à 20 %, et le
  client paie 120 € de moins. Les champs disent « Réduction HT, en euros » et
  « … TTC », avec leur aide ; en franchise, ni HT ni TTC. Tous les libellés
  des totaux sortent de `libellesDesTotaux(regime)` ;
- **les aides de droit** (`ECHEANCE_ACOMPTE`, le 8e jour de L. 221-10 ;
  `AIDE_NATURE_ACOMPTE` ; `PHRASE_RETENUE` et `AIDE_RETENUE` ;
  `AIDE_VALIDITE`), constantes de `devis.js` comparées mot pour mot, disaient
  d'abord moins que la loi, dans le sens qui expose l'artisan (« rien
  encaisser » là où L. 221-10 dit « recevoir aucun paiement »). Relues dans
  le dump LEGI du 17/10 et ses différentiels jusqu'au 02/11, **pas sur
  Légifrance** (403 au conteneur). **Ce sont des AIDES, pas le texte
  imprimé** : écrites pour l'artisan, imprimées elles diraient au CLIENT que
  la somme retenue « vous revient ». Le texte imprimé s'écrit en 2c ;
- **la validité court depuis la date de REMISE**, celle qui s'imprimera
  (`docs/PLAN-DEVIS.md` §2.0) : un brouillon de septembre remis en novembre
  ne doit pas arriver périmé. Le passage des jours à une date est pour 2c.

#### Ce que les relectures ont trouvé de plus instructif

Relectures adverses du 03/11 (32 constats, aucun réfuté) et du 04/11 (14,
puis 3 de sa contre-vérification). Ce qu'il ne faut pas redécouvrir :

> **Une contrainte nouvelle sur une valeur RECALCULÉE se viole au premier
> recalcul d'un ancien devis — et ce recalcul peut être la cascade d'un
> TIERS.** Avant le lot, rien ne bornait les options : deux options de
> 60 000 000,00 € passaient. Le lot les borne (`devis_plafond_check`).
> Mesuré : la migration échouait ; ou, plus tard, la suppression du compte du
> particulier dont la demande portait ce devis était refusée — son droit à
> l'effacement bloqué par l'artisan. D'où la **garde** de 49.6 ter, qui
> arrête la migration AVANT d'écrire, en français, en nommant les devis. Et
> le rattrapage lui-même oubliait les devis aux options seules (TTC 0) et
> butait sur ceux à l'horloge maximale (OP016).

- **l'erreur 22003 évitée** : `tient_le_devis()` (`before`) tourne AVANT les
  contraintes, et un pourcentage hors bornes débordait le `bigint`. Hors de
  1 à 10 000 il ne calcule plus rien : `devis_acompte_check` refuse ;
- **le plafond juge le HT BRUT, le TTC et les options NETS** : une réduction
  peut faire tenir sous 99 999 999,99 € un TTC qui la dépasserait sans elle,
  et la retirer est alors refusé — le premier commentaire promettait
  l'inverse. Ce refus est définitif : « La corriger », plus « Réessayer »
  (qui échouait à l'identique), et la file d'écriture tient la réduction
  refusée À PART, pour que l'objet changé ensuite parte seul ;
- **« Ramenée à 0,00 € » s'affichait pendant l'envoi d'une réduction en euros
  qui monte**, et restait après un échec : la phrase comparait la demande de
  l'écran aux totaux encore anciens. Elle se juge désormais contre la demande
  que la BASE a vue, relue avec les totaux : « Calcul en cours… » pendant
  l'envoi, rien après un échec, que la carte dit elle-même. **Un écran dit
  « fait » d'après ce que la base a relu, jamais d'après ce qu'il a envoyé** ;
- **une paire part entière, à l'écran ET dans la file** : après une écriture
  d'issue inconnue, la file aurait envoyé le montant seul à une base qui
  portait le pourcentage — refusé par `devis_remise_une_forme_check`. Une
  règle qui lie deux colonnes d'un brouillon écrit champ par champ ne s'écrit
  jamais en contrainte : elle refuserait la saisie à mi-chemin.

> **Les contrôles ne comparaient aucun corps de calcul.** Sur 25 défauts
> remis à la main au premier commit du lot — les taux dans l'ordre inverse,
> un arrondi sans son demi, l'acompte calculé sur les options, une nature
> `'acompte'` par défaut, une aide qui dit le contraire de la loi —, **les 25
> passaient les 56 contrôles**. `verifier-devis` compare désormais ENTIERS les
> corps SQL de calcul et le rattrapage : changer une formule est une décision.
>
> **Une erreur annoncée qui MANQUE ne laisse aucun `f`.** Garde neutralisée,
> l'essai du rattrapage rendait 2 erreurs au lieu de 4, toutes ses colonnes à
> `t`. Les essais annoncent donc leur NOMBRE exact d'erreurs (27 ; 4 dont 2 de
> la garde), et le refus du cas 13 bis se juge en SQL (`:ERROR`, puis
> `LAST_ERROR_MESSAGE`). Ce compte ne se lit qu'en jouant l'essai :
> `npm run verifier` ne joue aucun SQL.

> **Depuis le 26/11/2026 (étape 2c-E)**, ce compte se relit à chaque passage
> de `npm run essais-sql`, et sur GitHub à chaque envoi : le compte que
> l'essai annonce doit égaler le compte vu. Voir « Les essais SQL tournent
> tout seuls ».

#### La migration, gardée par son empreinte

Construite par un script depuis `schema.sql` (52 ordres, aucun qui commence
par `drop`, `delete` ou `truncate`, `set local lock_timeout = '5s'`, le
`revoke` de 49.7 rejoué — sans lui, le droit de table du lot 1 restait et les
droits de colonne ne fermaient rien). Simulée deux fois sur l'imitation
`a3c910d` : l'empreinte d'une base neuve, au transport du connecteur près.
Relevé avant : 3 devis, aucune option ni horloge maximale — la garde ne
mordait pas.

**Appliquée le 04/11/2026 à 16 h 40 (heure de Paris)** — migration
`lot_2a_reduction_acompte_validite`, version `20261104154007` en UTC —, avec
l'accord du propriétaire, Opus fermé sur son iPhone, sous forme GARDÉE : un
bloc `do` qui compare le md5 du texte reçu à celui du fichier simulé
(`dfe3fba1ab67ddb1b16d514507493fc7`, sa version « reçue », après le
transport) et n'exécute rien s'il diffère. Relevé après : les 143 lignes de
catalogue des objets touchés identiques à l'imitation migrée (md5
`766ce9ca1e5774752f96f378b1d79661`), au transport près (seule
`tient_la_ligne_de_devis`, non touchée) et au droit MAINTAIN de PostgreSQL 17
près ; les 3 devis intacts ; les contraintes validées. **Le rattrapage a
changé la date « modifié » de 2 brouillons** (annoncé avant l'accord) :
`tient_le_devis()` pose `modifie_le` à chaque écriture ; les montants, eux,
n'ont pas bougé. **Les avertissements des commits `2e18d85`, `6791764`,
`12ffcee` et `90b148c` (« ne pas faire `git pull` avant la migration ») ne
valent plus** : un message de commit ne se récrit pas, c'est ici qu'on le dit.

#### Essayé sur la vraie base

Par le chemin de l'application, deux artisans jetables à Brest (régime réel,
SIRET fictifs, supprimés ensuite) — **33 vérifications justes, aucune en
échec** :

| | relevé |
|---|---|
| trois postes à deux taux, et une option | HT 1 262,40 €, TVA 197,49 €, TTC 1 459,89 €, toutes options 1 496,52 € — **identiques au calcul du téléphone** |
| réduction de 10 % | 126,24 €, répartie 71,25 € (20 %) et 54,99 € (10 %) |
| les deux formes à la fois | **400 · `devis_remise_une_forme_check`**, l'ancienne gardée |
| acompte de 2 000 000 000 centièmes · nature « autre » · 366 jours · une ligne au-delà du plafond | **23514**, chacun sous SA contrainte — jamais 22003 |
| écrire les trois colonnes calculées | **403 · 42501** ×3, rien ne bouge |
| retirer la dernière ligne d'un devis à acompte | passe ; l'acompte retombe à 0 |
| l'autre artisan lit, modifie, supprime · un visiteur | `[]`, aucune ligne touchée · **401** ×3 |
| l'export RGPD | les colonnes du lot ; rien de l'un chez l'autre |

Base revenue à 14 comptes / 8 fiches / 21 publications / 3 devis / 11 lignes,
aucun SIREN d'essai réservé ; deux preuves SIRET `essai` restent (elles
expirent, le connecteur refuse un `delete`).

#### ESSAYÉ SUR L'IPHONE le 04/11/2026

Par le propriétaire, mot pour mot : « ok jai tester les condition est tous
fonctionne tres bien la remise s'aplique l'accompte et le delais de validiter
aussi tout fonctionne ». Relevé par la FORME seulement : 1 devis porte une
réduction, un acompte calculé, sa nature et une validité. **Les options, il
ne les a pas essayées.**

Le commit `68161d6` (le 04/11 au soir, `schema.sql` inchangé) corrige les
17 derniers constats ; vérifié par l'essai 49 (79 refus, 0 écart), les deux
essais du lot (27 ; 4), les 56 contrôles, le linter à 32, les paquets iOS et
Android et `mesure-devis` (506 mesures). **Rien de ces corrections n'a été vu
sur l'iPhone.**

#### Ce qui n'a PAS été vérifié

VoiceOver, le clavier sous la carte « Conditions », la gélule « La corriger »
au doigt, Hermes ; les options sur l'iPhone ; sur la vraie base, le régime
franchise, les arrhes en montant, une réduction plus grande que le brut, la
file d'écriture elle-même (ses requêtes reproduites à la main). **Aucun vrai
devis n'a été remis** : c'est le lot 2c. La suite — le juriste, l'écran, les
contrôles — est dans `docs/A-FAIRE.md`, « Après le lot 2a — ce qui reste ».

### Ce qu'il manque pour remettre ce devis — étape 2b-1 (05-08/11/2026)

> **LA RÈGLE DE MÉTHODE, décidée par le propriétaire le 08/11/2026
> (« Accélérer »), et elle vaut pour toutes les étapes suivantes :** UNE
> seule relecture adverse par étape. Seul un défaut qui **perd des
> données**, **affiche quelque chose de faux** ou **touche à la sécurité**
> relance un tour de corrections. Les petits défauts d'affichage dans des
> cas rares vont dans `docs/A-FAIRE.md`, avec leur mesure, et l'étape
> avance.
>
> Pourquoi : 2b-1 a pris **sept tours de corrections**, du 05 au 08/11, et
> chaque relecture trouvait un cas plus rare où la ligne « Pour le
> remettre » bougeait de quelques points. Un essai sur l'iPhone vaut plus
> qu'un huitième tour.

Section 49.9 de `schema.sql`, `src/lib/devis.js` (`MOTIFS_DEVIS`,
`motifsDeRemise`, `garderLaPlace`), `src/components/PourRemettre.js`,
`src/lib/file-ecriture.js` (point 18), `supabase/cas-remise.json` (engendré
par `scripts/generer-cas-remise.mjs`), `supabase/essais-section-49-remise.sql`.
Le cahier, archivé tel qu'il a servi : `docs/CAHIER-LOT-2B-1.md`.

Le lot 2b (« ce que le devis doit dire ») est découpé en **quatre étapes**
(décision du 05/11), chacune avec sa migration, sa relecture et son essai
sur l'iPhone : **2b-1** la liste « Ce qu'il manque pour remettre ce devis » ;
2b-2 pour qui le client commande (« quand c'est signé » a été retiré par la
décision du 09/11 : aucune question, le cas le plus protecteur vaut pour tous
les devis) ; 2b-3 les lignes (urgence, décennale) ; 2b-4 ce que coûte le
devis et ce qu'il laisse (devis payant, déchets, RGE) — **redécoupée le 16/11
(décision Q1)** : 2b-4 le prix du devis lui-même, 2b-5 les déchets (faite et
migrée le 22/11/2026), 2b-6 le RGE (faite et migrée le 24/11/2026). **Rien
n'est remis en 2b** : la liste renseigne, et
la remise de 2c refusera tant qu'elle n'est pas vide — la MÊME liste, jamais
une seconde écriture de la règle. Aucun module natif : `git pull` puis
`npx expo start -c`.

#### Ce qui est construit

- **`motifs_refus_remise(p_devis)`** rend une ligne par motif (`rang`,
  `cle`, `phrase`, `nature`, `ligne_id`) : dix clés sur neuf rangs pour le
  devis (client, poste, taux en franchise, taux sans TVA au réel — une ligne
  par ligne fautive —, lieu, délai, validité, nature de l'acompte, acompte et
  réduction ramenés), puis les 21 motifs d'`emetteur_incomplet()` au rang
  100 + leur position. `stable`, `security invoker`, colonnes nommées une à
  une ; elle ne lit **jamais** l'origine du devis (D4-c : l'essai prouve que
  deux devis identiques sauf leurs liens rendent la même liste). Les AVIS
  (« ce devis n'a pas de titre ») vivent dans l'écran : aucun ne pourra
  bloquer une remise.
- **OP027** — « Ce devis n'existe pas, ou il n'est pas le vôtre. » — pour le
  devis d'un autre comme pour un devis inventé, d'où qu'on l'appelle : la
  garde est écrite DANS la lecture (`est_mon_entreprise`) ; la RLS seule
  rendait un autre code hors du rôle `authenticated`. **Le prochain code
  libre est OP028** (OP027 change de sens par rapport au cahier 2a).
- **Trois natures, et l'écran dit laquelle** : « La loi » ; « Par
  prudence » (Opus ne sait pas encore, il compte le cas le plus protecteur) ;
  « Règle d'Opus », plus stricte que la loi, choisie par le propriétaire.
  **Six règles d'Opus** : le SIRET relu chaque année, la TVA reconnue par
  VIES, les frais de déplacement et le délai d'exécution sur tous les devis
  (05/11) ; le client et au moins un poste (décision D-C, 05/11 au soir),
  dont la phrase dit quand la loi le demande, puis « Opus le demande pour
  tous vos devis. ».
- **La TVA à 10 % et 5,5 % : « Tout permettre »** (05/11). Aucun motif ne
  bloque un taux réduit : 2c imprimera une certification simple que le
  client signe ; d'ici là, une aide sous le taux (`AIDE_TAUX_REDUIT`, au
  juriste). Le plan disait « le lot 2 refuse le réel » : corrigé.
  > **Depuis le 10/11/2026 (2b-2), une exception** : au régime réel, quand
  > l'artisan répond « Oui » à « Pour la TVA » dans « Le chantier », chaque
  > ligne à 10 % ou 5,5 % porte le motif `devis_taux_reduit_neuf` (« Par
  > prudence »).
- **La liste en haut ET en bas** (05/11) : « Pour le remettre : ce devis —
  2 points · votre entreprise — 1 point » sous le bandeau, une rangée sous
  « Conditions ». Un appui ouvre une carte plein écran : « Ce devis », un
  bouton par point qui mène au champ ; « Votre entreprise — 5 points, dont 3
  dus à un particulier » (D-B), un bouton par point vers « Mon entreprise »,
  et, dedans, les mentions dues à un particulier, par prudence, tant qu'Opus
  ne sait pas pour qui le client commande (2b-2). **Le compte se dit par
  endroit**, jamais en un seul nombre : tant que VIES refuse le n° de TVA du
  propriétaire, « votre entreprise » reste allumée, et un compteur unique
  ne s'éteindrait jamais.

#### Ce qu'il ne faut pas redécouvrir

> **La base est la SEULE autorité ; le miroir se prouve sur SA sortie.**
> `motifsDeRemise()` redit la règle pour la démonstration ;
> `generer-cas-remise` fait jouer 64 situations par la VRAIE fonction sur un
> PostgreSQL local, et `verifier-devis` exige zéro écart. Le banc a trouvé
> deux miroirs faux qui passaient tout, accompagnés d'un `cas-remise.json`
> récrit d'après eux : la parité ne tient que par `--verifier`, à la main.

> **Une liste vide ne dit « rien ne manque » que si elle a été LUE.** Une
> lecture ratée dit « Liste de ce qu'il manque non lue. Réessayer » ; un
> brouillon pas encore en base n'appelle rien (la base rendrait OP027) ; une
> ligne pas enregistrée se dit À CÔTÉ du décompte (décision D-A) ; pendant
> qu'une écriture part, « Ce devis » se TAIT — la dernière liste sûre aurait
> dit « ne chiffre encore aucun travail » sous le poste qu'on venait
> d'écrire. Et même lue, « Ce devis : rien ne manque de ce qu'Opus vérifie
> aujourd'hui » est suivi de ce qui n'est PAS encore vérifié.

> **La place de la ligne suit une règle SANS MÉMOIRE** (`garderLaPlace`,
> calculée à chaque rendu). Décision D-A bis du 06/11, « garder la grande
> place » : tant que quelque chose n'est pas compté, la ligne réserve la
> hauteur du plus long de ses textes possibles — quinze gabarits FIXES, qui
> ne dépendent ni de l'état, ni des nombres, ni de la phrase (110 points en
> haut et 88 en bas sur l'iPhone 16 du propriétaire, au lieu de 74 et 72).
> Réservée si et seulement si le devis est en base ET (quelque chose n'est
> pas compté OU une écriture renvoyée après un échec est en route). Une
> MÉMOIRE, essayée au tour 5, ne se rendait plus quand ce qui n'était pas
> compté disparaissait SANS écriture, puis se rendait plus tard, sous le
> doigt. Les seuls sauts : devenir « pas compté » (36 points en haut, 16 en
> bas à 393), cesser de l'être, et le brouillon qui entre en base.

> **Une écriture d'une entrée EN ÉCHEC qui ne change rien est un RENVOI**
> (point 18 de la file). « Réessayer » porte une marque ; mais fermer sans
> rien toucher la carte d'une ligne en échec, retirer de nouveau une ligne
> dont la suppression a échoué, le reste d'un refus partiel du plafond, ou
> ce qui a été voulu pendant le vol d'un renvoi qui échoue renvoient la même
> écriture par une AUTRE porte — sans la marque, la ligne faisait 110 → 74 →
> 110 sous le doigt. Une écriture qui CHANGE quelque chose reste un nouveau
> geste. La marque n'est qu'un signal d'affichage : ni ce qui part, ni
> l'ordre des envois ne changent.

> **Le régime de TVA ne fait rien relire.** La base calcule la liste avec le
> régime qu'ELLE a : ce que le téléphone en sait ne la rend jamais fausse.
> Le régime ne s'écrit que dans « Mon entreprise », dont la fermeture relit
> toujours tout, une fois — et ses trois sorties attendent la fin d'un envoi
> (« Quitter sans enregistrer » partait pendant l'enregistrement, et la
> relecture passait avant l'écriture). Une machinerie de suivi du régime,
> posée aux tours 2 et 3, se trompait dans deux courses : retirée au tour 4.

Deux pièges du NAVIGATEUR : Chromium compense un changement de hauteur hors
de l'écran en faisant défiler, iOS non — une mesure de POSITION éteint
l'ancrage (`sansAncrage()`) ; `react-native-web` ferme le clavier à TOUT
défilement — la liste ne le ferme plus sous une carte.

#### La migration et l'essai sur la vraie base

Une fonction, ses droits, son commentaire — aucune colonne, aucune donnée
touchée —, construits depuis `schema.sql`, simulés sur l'imitation
`5405f8b`, envoyés sous forme GARDÉE (un bloc `do` qui compare le md5 du
corps, `155f83c4…`, et n'exécute rien s'il diffère). Relevé AVANT : la
fonction absente, les colonnes et signatures qu'elle lit présentes,
`emetteur_incomplet`, `est_mon_entreprise` et `mes_entreprises` identiques à
l'imitation, aucun client connecté. **Appliquée le 08/11/2026 à 16 h 44
(heure de Paris)** — migration `lot_2b_1_motifs_refus_remise`, version
`20261108154438` en UTC —, avec l'accord du propriétaire, Opus fermé.
Relevé APRÈS : identique à la simulation (corps `33cd8e5d…`, droits
`postgres`, `authenticated`, `service_role` seulement, commentaire
`fa173776…`), au numéro interne du langage `plpgsql` près (13612 en local,
13619 sur la vraie base). **Les avertissements des commits de l'étape
(« NE PAS FAIRE `git pull` AVANT LA MIGRATION 2b-1 ») ne valent plus.**

Puis par le chemin de l'application (curl), deux artisans jetables à Brest
(SIRET fictifs, les preuves `essai` déjà en base réutilisées), supprimés
ensuite :

| | résultat |
|---|---|
| chaque motif du devis allumé puis éteint (client, poste, taux au réel et en franchise avec la ligne visée, lieu, délai, validité, nature de l'acompte, acompte et réduction ramenés) | conforme |
| à CHAQUE pas, la liste de la base contre `motifsDeRemise` | identique au caractère près |
| les motifs de l'entreprise | après ceux du devis (rangs > 100) |
| l'autre artisan, sur le devis de A · sur un devis inventé | OP027 · OP027, la même phrase |
| un visiteur · l'autre artisan lit le devis de A | 401 · 42501 · `[]` |

**42 vérifications justes.** Deux ont échoué, et c'était le SCRIPT : il
attendait qu'un poste sans taux s'enregistre avant que le régime soit
déclaré ; la base le refuse (`devis_ligne_forme_check`), comme voulu depuis
le lot 1. Pour le prochain essai : déclarer le régime d'abord. Base revenue
à 14 comptes / 3 devis / 11 lignes, aucun compte jetable.

Vérifié aussi, sur la version poussée : `npm run verifier` (56, code 0),
`verifier-devis` 537, le linter à 32, `mesure-devis` 734 au navigateur en
démonstration, `generer-cas-remise --verifier` 64, les essais 49-remise
(11 erreurs, 131 valeurs justes) et 49 (79), les paquets iOS et Android.

#### L'incident du 07/11 : la base arrêtée, les connecteurs muets

La vraie base a reçu « fast shutdown request » le 07/11 à 21 h 44 (heure de
Paris) — arrêtée par Supabase, pas par nous ; sa page d'état ne disait rien.
Le 08/11, les deux connecteurs expiraient (« Connection terminated due to
connection timeout ») pendant que `get_project` disait `ACTIVE_HEALTHY` ; la
base a redémarré à 16 h 42, pendant les essais de connexion. **Quand les
connecteurs expirent, lire les journaux (`query_logs` sur `postgres_logs`)
avant de conclure.** La cause du redémarrage n'est pas établie.

#### Ce qui n'a PAS été vérifié

**Rien sur l'iPhone** : le geste au doigt, les 110 points à 393 et les
sauts, le focus du clavier sur le délai et le lieu, VoiceOver sur la carte
et les gabarits cachés, le texte agrandi (simulé dans Chromium), Yoga,
Hermes. **L'écran n'a tourné qu'en démonstration** ; sur la vraie base,
seule la fonction a été appelée. Et un défaut connu reste, par la décision
« Accélérer » : **BANC7-X1** — un devis près du plafond, dont l'objet change
pendant le vol d'une réduction refusée, fait encore bouger la ligne une fois
(correction de trois lignes prête). La suite : `docs/A-FAIRE.md`, « Après
l'étape 2b-1 — ce qui reste ».

### À quel titre, le chantier, la TVA déclarée — étape 2b-2 (09-10/11/2026)

Sections 46, 48 et 49 (49.4 ter à 49.9) de `schema.sql` ; `src/lib/devis.js`
(`POUR_QUI`, `pourQuiValable`, `motifsDeRemise`, `A_QUEL_TITRE`,
`LE_CHANTIER`), `src/lib/declaration-tva.js`, `src/lib/tva.js` et sa copie
dans la fonction Edge `tva` (version 2), `EnteteDevis.js`,
`FeuilleAQuelTitre.js`, `ChantierDevis.js`, `FeuilleChantierNeuf.js`,
`SaisieTva.js`. Commits `6710ff3` et `06ed217` ; le cahier, archivé tel qu'il
a servi : `docs/CAHIER-LOT-2B-2.md`. Une seule relecture (« Accélérer ») ;
**rien n'est remis, imprimé ni numéroté** (2c).

#### Ce qui est construit

- **« À quel titre ? »**, sous le choix du client : quatre réponses dans
  l'ORDRE PROTECTEUR (à titre privé ; une association, une copropriété ou
  une société civile ; une entreprise de 5 salariés au plus, hors de son
  activité principale ; son entreprise, dans son activité principale, ou une
  entreprise de plus de 5 salariés — celle qui RETIRE des mentions, en
  dernier, avec « Dans le doute, choisissez une autre réponse »). Quand la
  fiche LUE dit « particulier », l'écran PROPOSE « Oui, à titre privé » : le
  type de la fiche ne choisit que cette proposition — la base ne lit jamais
  `clients` —, et rien n'est écrit sans un appui de l'artisan
  (`devis.pour_qui`, `pour_qui_client`).
- **« Le chantier »**, une rangée avant « Conditions » qui ouvre une carte de
  deux questions indépendantes : « Pour les droits de votre client » (un
  bâtiment neuf, ou la transformation importante d'un existant : « Oui »
  retire au client ses 14 jours, d'où une confirmation datée) et « Pour la
  TVA » (un chantier qui crée un bâtiment neuf : au régime réel, « Oui »
  signale chaque ligne à 10 % ou 5,5 %, « Par prudence » ; rien n'est
  refusé à la saisie, c'est la remise de 2c qui refusera).

  > **Depuis le 13/11/2026 (2b-3), la carte a TROIS questions** : la
  > troisième, « Ces travaux peuvent-ils engager votre garantie
  > décennale ? ». Et l'aide et la confirmation de la première disent aussi
  > que, pour la construction d'un logement, le code de la construction peut
  > laisser au client dix jours et interdire tout paiement avant : « Oui »
  > ne suffit plus à permettre le paiement à la signature (décision R1).
  > Voir « La réparation urgente, la décennale, le moment du paiement —
  > étape 2b-3 ».
- **Deux motifs** de plus dans `motifs_refus_remise()`, signature inchangée :
  `devis_pour_qui` (rang 1, exclusif avec `devis_client`, la **septième
  règle d'Opus**) et `devis_taux_reduit_neuf` (rang 3, une clé par ligne à
  10 % ou 5,5 %, « Par prudence » jusqu'au lot 3). `CONTRAT_B2` : 12 clés sur
  9 rangs (**16 clés sur 11 rangs depuis 2b-3, le 13/11/2026 ; 17 sur 12
depuis 2b-4, le 17/11 ; 19 sur 13 depuis 2b-5, le 22/11 ; 22 sur 14 depuis
2b-6, le 24/11**). Pour un
  client qui commande pour son entreprise, dans son activité principale, les
  mentions `conso_…` ne comptent plus, sauf les deux adresses (R. 123-237
  reste ouvert), et les rangs gardent leurs TROUS ;
  pour une association, une copropriété, une société civile, elles passent
  « Par prudence ». `conso_tva_intra` reste « Règle d'Opus » partout.
- **Le n° de TVA que VIES refuse se déclare sur l'honneur** dans « Mon
  entreprise », sous le bouton VIES — dans les trois heures qui suivent un
  refus (le refus RETENU), ou après trois contrôles restés sans réponse
  (P5) ; sinon la fonction répond `non_refuse`, et il faut d'abord refaire
  « Faire contrôler par VIES » : une case, le texte décidé le 09/11,
  gardés avec une date posée par la base (`preuves_tva.source =
  'declaration'`). La fonction `tva` gagne `declarer` et `retirer`, qui
  n'appellent jamais VIES. Le numéro s'imprime ; Opus dit à l'artisan seul
  que VIES ne le reconnaît pas.
- **Aucune fonction `security definer`, aucun déclencheur, aucun code `OP`
  nouveaux** (`OP028` reste libre) ; cinq fonctions remplacées. `legal.js` :
  `VERSION = '2026-11-10'`, et la phrase P4 dans « Ce qui est interdit ».

#### Les décisions du propriétaire

| question | réponse | ce qu'elle a construit |
|---|---|---|
| le n° de TVA que VIES refuse (09/11) | une déclaration sur l'honneur, une case à cocher | la source `declaration`, datée par la base ; le retrait |
| « pour qui », quand la fiche dit « particulier » (09/11) | Opus propose, l'artisan confirme | aucune écriture sans appui |
| SCI, syndic, association sans activité professionnelle (09/11) | comme un particulier | leurs mentions comptées « Par prudence » (au juriste) |
| le moment de la signature (09/11) | aucune question | le cas le plus protecteur vaut pour tous les devis |
| P1 — empêcher la remise sans réponse « à quel titre » ? (09/11 au soir) | « Oui, bloquer » | `devis_pour_qui`, 7e règle d'Opus |
| P2 — les deux questions du chantier, avec ces mots ? | « Oui, ces deux questions » | la carte « Le chantier » |
| P4 — que risque une fausse déclaration ? | « Oui, cette phrase » | CGU : « … le compte peut être fermé » |
| P5 — la déclaration quand VIES ne répond pas ? | « Oui, après 3 essais sans réponse » | trois contrôles sans réponse en 24 h, premier et dernier à une heure au moins ; un blocage d'Opus par VIES ne compte pas |

#### Ce qu'il ne faut pas redécouvrir

Les noms M…, E…, N… et T… sont ceux de la relecture du 10/11 : T1 est
corrigé (ci-dessous), les autres sont listés dans `docs/A-FAIRE.md`,
« Après l'étape 2b-2 ». Ce ne sont PAS les M… et E-… de l'annexe C du
cahier (`docs/CAHIER-LOT-2B-2.md`), qui désignent d'autres constats. Les
S… sont les sabotages du cahier, §5.6, et « I1 » le nom que le cahier
donne à la garde des déclarations posées hors de la fonction.

> **Un texte qui promet un geste se relit contre CHAQUE état où la base peut
> mettre la donnée — T1, le seul défaut grave de la relecture.** « Vous
> pouvez retirer votre déclaration à tout moment » était faux : quand VIES
> reconnaît ensuite le MÊME numéro, la déclaration reste JOINTE à la preuve
> `vies` (voulu : l'engagement ne s'efface pas), `retirer` ne la touche pas
> (`DELETE 0`), elle reste dans l'export et reprend effet si VIES refuse de
> nouveau. Corrigé par le TEXTE seul (`06ed217`) : on la retire « tant que
> c'est elle qui fait imprimer ce numéro sur vos devis » — pas « tant que
> VIES ne le reconnaît pas », faux quand l'annuaire publie un numéro. Les
> contrôles refusent « à tout moment ». Permettre de la DÉTACHER demande une
> migration : c'est au propriétaire.

> **Une réponse ne vaut que pour le client à qui elle a été donnée.**
> `pour_qui_client` est un TÉMOIN sans clé étrangère : la réponse valable est
> `pour_qui` quand `client_id` n'est pas vide et vaut le témoin, sinon rien.
> La base ne MODIFIE jamais ce que le téléphone envoie (dans un `before
> update`, « renvoyé égal » et « pas envoyé » ne se distinguent pas : une
> remise à vide se serait battue avec la file). Changer de client rend la
> réponse sans effet, revenir au premier la rend valable, un renvoi tardif
> porte l'ancien client. La règle s'écrit UNE fois de chaque côté
> (`v_valable`, `pourQuiValable`), jamais `a === b` tout nu : deux
> identifiants ABSENTS sont égaux (S45). Aucune contrainte ne nomme
> `client_id` (D4).

> **La date du « Oui » appartient à la base.** `chantier_neuf_conso_le` est
> posée par `tient_le_devis()` quand la réponse DEVIENT vraie
> (`clock_timestamp()`), gardée tant qu'elle le reste, effacée au « Non », et
> n'entre dans aucun `grant` (le téléphone qui l'écrit : 403 · 42501, mesuré
> sur la vraie base). C'est cette confirmation qui retire au client ses
> 14 jours. « À quel titre », lui, n'a pas de date : personne ne la lirait.

> **La garde I1 tient contre l'erreur, pas contre un geste délibéré.** Une
> déclaration posée hors de la fonction Edge sur un vrai compte est refusée
> (23514 ; un compte `@exemple-opus.test` seulement), la lecture
> d'`auth.users` imbriquée sous `current_user <> 'service_role'`. Mais depuis
> l'éditeur SQL, `set local role service_role` (ou
> `session_replication_role`, ou le déclencheur désactivé) la contourne : sur
> la vraie base, `postgres` est membre de `service_role` (M1). Le commentaire
> de la section 48 (« elle est REFUSÉE ») en dit trop ; c'était déjà vrai
> d'une fausse preuve `vies`.

> **P5 est compté par la fonction Edge, jamais par le téléphone.** Refus
> retenus et silences sont rangés sous une empreinte HMAC de la clé de
> service, que PostgreSQL ne sait pas recalculer : d'où une ACTION de la
> fonction, pas une fonction SQL. Seule l'issue `indisponible` (jamais
> `bloque`) range une ligne `tva-muet:`. Limite (M4) : quand la limite
> globale refuse les reprises ou que VIES est en panne, un contrôle ne fait
> qu'UNE requête, pas quatre ; aucun texte affiché ne promet le contraire.

> **Un refus de VIES n'emporte pas une déclaration.** L'ancien retrait après
> un refus effaçait TOUTE preuve du numéro (mesuré) : il s'écrit
> `.neq('source', 'declaration')`, APRÈS la renaissance d'une déclaration
> jointe à une preuve `vies`. Et l'ordre de livraison est fixe : la base, la
> fonction v2, puis `git pull` — sinon l'écriture d'une déclaration bute sur
> l'ancienne `preuve_tva_source_check`, et une application nouvelle face à
> la v1 relance un contrôle en boucle (E8).

> **La partie « Votre entreprise » dépend désormais du devis.** Quand la
> réponse VUE PAR LA BASE change, les deux parties se relisent, et la phrase
> des mentions dues à un particulier suit la réponse que la base a vue dans
> la même photo (`liste.reponseVue`), jamais celle de l'écran.
> « — enregistrement… » et « — pas enregistré » se calculent à chaque rendu
> depuis la file : mémorisés, ils survivaient à un échec. Un bouton qui
> ÉCRIT n'apparaît jamais là où était un bouton qui n'écrit pas : « Oui, à
> titre privé » attend que le type de la fiche soit LU (`rowToDevis` ne lui
> invente aucun « particulier »).

> **Méthode, quatre rappels payés pendant l'étape.** Un mot interdit vit dans
> un mot innocent : « pour enregistrer » contient « registre », refusé dans
> `tva.js` (la phrase est devenue « pour que ce numéro soit enregistré »).
> `innerText` lit aussi les gabarits invisibles : une mesure d'ÉTAT lit
> `texteLu`, sans les `aria-hidden`. Et un refus attendu se JUGE en SQL :
> sans le cas 23 bis de l'essai 48, la garde I1 coupée ne se voyait qu'au
> compte des erreurs, et l'essai 49-conditions laissait passer un droit
> fautif (S10). Le cahier attribuait deux sabotages au mauvais contrôle :
> `cas-remise --verifier` rejoue la base, il ne voit ni le miroir (S45, vu
> par `verifier-devis`) ni `preuveTvaPour` (S24, vu par
> `verifier-emetteur`). Et un essai qui lit un fichier voisin
> (`cas-*.json`, `schema.sql` pour un `\ir`) se rejoue AVEC ce fichier :
> sans eux, l'essai 49 a rendu 84 erreurs au lieu de 79, et le
> 49-rattrapage 0 au lieu de 4.

#### La migration, et la fonction `tva` v2

Construite par un script depuis `schema.sql` (36 ordres, 59 897 octets, aucun
qui commence par `drop`, `delete` ou `truncate`, aucun rattrapage,
`lock_timeout` de 5 s), simulée deux fois sur l'imitation `082cee4` :
l'empreinte d'une base neuve, à la ligne du transport près. Relevé AVANT :
0 requête active, aucune colonne de 2b-2, 0 preuve de TVA, 3 devis.
**Appliquée le 10/11/2026 à 11 h 10 (heure de Paris)** — migration
`lot_2b_2_a_quel_titre_chantier_tva_declaree`, version `20261110101023` en
UTC —, avec l'accord du propriétaire, Opus fermé, en UN appel (60 145
octets, plus que les 44 Ko de M1d), sous forme GARDÉE (md5 `55421aca…` comparé
avant d'exécuter). Relevé APRÈS : les 18 lignes de forme IDENTIQUES à la
simulation ; aucune fonction de déclencheur appelable par `anon` ou
`authenticated` ; aucune date `modifie_le` changée. Puis la fonction `tva`
v2 déployée (`verify_jwt` faux, inchangé) et relue : `index.ts` et `tva.js`
identiques au dépôt (`06ed217`) par leur SHA-256.

**Ce que le propriétaire verra** : ses 3 brouillons ont un client et aucune
réponse, donc « Dites à quel titre ce client commande » en tête de « Pour le
remettre » (sa règle P1) ; ses 4 lignes à taux réduit ne produisent aucun
motif tant qu'il ne répond pas « Oui » à la question TVA du chantier.

**Les avertissements des commits `6710ff3` et `06ed217` (« NE PAS FAIRE
`git pull` AVANT LA MIGRATION 2b-2 ») ne valent plus** : `git pull`, puis
`npx expo start -c` ; aucun module natif. Et le message de `6710ff3` se
trompe deux fois. Il décrit « Le chantier » comme « logement de plus de deux
ans, construction neuve » : **c'est faux**, ce sont les deux questions
ci-dessus. Et il dit que la liste « ne compte les mentions dues à un
particulier que quand c'en est un » : **c'est l'inverse** — elle les compte
pour toute réponse, une réponse vide comprise, sauf « pour son entreprise,
dans son activité principale, ou une entreprise de plus de 5 salariés », et
même alors les deux adresses restent comptées. Un message de commit ne se
récrit pas ; c'est ici qu'on le dit.

#### Essayé sur la vraie base

Par le chemin de l'application (curl), deux artisans jetables à Brest (les
deux preuves SIRET `essai` déjà en base, SIRET fictifs, réécrites pour eux
avec l'accord du propriétaire ; celle de B porte un numéro publié par
l'annuaire) — **54 vérifications justes, 0 en échec, 90 requêtes** :

| | résultat |
|---|---|
| aucune réponse · réponse donnée pour un AUTRE client · témoin aligné | `devis_pour_qui` · `devis_pour_qui` · aucun motif du devis (ceux de l'entreprise restent) |
| `pour_qui = 'xyz'` · « professionnel » · « non professionnel » | 400 `devis_pour_qui_check` · mentions dues à un particulier 8 → 0, hors les adresses · « par prudence » |
| à chaque pas, la liste de la base contre le téléphone | identique |
| « Oui » au chantier neuf · le téléphone écrit la date · « Non » | date posée par la base · 403 42501 · date effacée |
| TVA « Oui » et une ligne à 10 % · B sur le devis de A | `devis_taux_reduit_neuf` sur la bonne ligne · `[]`, 0 ligne, OP027 |
| déclarer sans refus · case non cochée · texte périmé | `non_refuse` · `sans_engagement` · `texte_perime` |
| le VRAI VIES, numéro fictif · puis la déclaration · redéclarée | `refuse` en 17,1 s · `declare`, date de la base · la même date |
| A s'écrit une preuve, ou la change en `vies` · l'export | 403 42501 ×2 · la déclaration **sans** `reconnu_le` ni `vies_le` |
| recontrôle pendant le refus retenu | `refuse` + la date de la déclaration, en 1,6 s, VIES non rappelé |
| retirer · retirer encore · `conso_tva_intra` | `retire` · `rien_a_retirer` (le message nouveau) · revenu |
| B, numéro publié par l'annuaire : contrôle · déclaration | `deja_publie` ×2 |

Comptes supprimés par le chemin de l'application ; base revenue à
14 comptes / 8 fiches / 21 publications / 3 devis / 11 lignes, 0 preuve de
TVA. Restent six compteurs `tva-` sous empreinte — effaçables plus d'un
jour après, au prochain contrôle qui appelle VIES ou au prochain appel
compté de la fonction `siret` : aucune durée maximale (M5) — et les deux
preuves SIRET d'essai (elles expirent ; le connecteur refuse un `delete`).

Vérifié avant, sur l'arbre corrigé : `schema.sql` deux fois, les 34 essais
comparés au relevé d'avant (essai 48 : 22 erreurs, 78 justes ; 49-remise :
13 et 188), `generer-cas-remise --verifier` (85 cas), les 56 contrôles, le
linter à 32, les paquets iOS et Android, `mesure-devis` 788 au navigateur en
démonstration (le bloc « À quel titre ? » à 120 points dans ses 7 états à
393 et 138 à 320 ; la rangée « Le chantier » à 72). Les bancs de sabotages :
21 + 7 (base), 51 (serveur TVA), 42 (calcul), 85 (le banc du cahier, deux
trous fermés : S40, S10), 5 (T1) — tous refusés.

#### ESSAYÉ SUR L'IPHONE le 12/11/2026

Par le propriétaire, sur son compte principal, dans le build de
développement après `git pull` et `npx expo start -c` : « tout fonctionne
correctement ». Sans détailler les neuf questions du cahier (§6.2).

Ce que la base en dit, relevé par la FORME seulement : un de ses trois
brouillons porte une réponse « à titre privé », **valable** (le témoin vaut
le client du devis) ; « Le chantier » y a reçu une réponse, et aucun « Oui »
n'est resté ni aucune date posée. **Et une déclaration sur l'honneur de son
numéro de TVA** existe sur son compte principal, avec sa date et le texte
coché — la première sur la vraie base. Le refus RETENU de VIES et la
déclaration sont donc passés par le vrai téléphone, la vraie fonction `tva`
v2 et la vraie base. Elle l'engage pour de vrai : on la lui a rappelé.

#### Ce qui n'a PAS été vérifié

- **le détail du toucher sur l'iPhone** (essayé en bloc le 12/11, ci-dessus) :
  la feuille et VoiceOver, le clavier, la hauteur exacte sous iOS ;
- **l'écran sur la vraie base au navigateur** : il n'y a tourné qu'en
  démonstration (le propriétaire, lui, l'a utilisé sur la vraie base) ;
- **le chemin « reconnu » par le vrai VIES** et la renaissance d'une
  déclaration jointe (il faudrait un vrai numéro valide, qu'on n'utilise
  jamais) ; **un refus FRAIS sur un numéro déclaré** (le refus est retenu
  trois heures : le recontrôle de l'essai a été servi sans VIES) ; **P5 sur
  la vraie base** : tenu par le banc de `verifier-tva` seulement (P5 n'a
  aucun objet SQL : les silences se comptent dans la fonction Edge, sous
  empreinte, et l'essai 48 n'en joue rien) ;
- **la garde I1 face à l'éditeur SQL** : contournable par qui a l'accès
  complet (M1) ;
- **la phrase des mentions pour « pour son entreprise »**, vue nulle part à
  l'écran (l'entreprise de démonstration a ses deux adresses) : seul
  `verifier-devis` la tient.

La suite : `docs/A-FAIRE.md`, « Après l'étape 2b-2 — ce qui reste » ;
`docs/PLAN-DEVIS.md` 10.20.

### La réparation urgente, la décennale, le moment du paiement — étape 2b-3 (12-13/11/2026)

Section 49 de `schema.sql` (49.3 bis, 49.4 quater, 49.5, 49.7, 49.9) ;
`src/lib/devis.js` (`signaturePermise`, `pourquoiPasALaSignature`,
`aidesDeLAcompte`, `etatDeLAttestation`, `motifsDeRemise`, `LE_CHANTIER`,
les textes de l'urgence), `src/lib/emetteur.js` (`etatDeLAssurance`,
`attestationJointe`), `CarteLigne.js`, `ChantierDevis.js`,
`ConditionsDevis.js`, `FicheEmetteur.js`, `FicheAssurance.js`,
`SaisieDevisScreen.js`. Commits `3eded21` et `a6d4571` (la construction),
`ceb7d96` (les corrections de la relecture) ; le cahier, archivé tel qu'il a
servi : `docs/CAHIER-LOT-2B-3.md`. Une seule relecture (« Accélérer ») ;
**rien n'est remis, imprimé ni numéroté** (2c). Aucun module natif.

#### Ce qui est construit

- **« Réparation urgente », par ligne, sur un POSTE seulement**
  (`devis_lignes.urgence`, faux par défaut). Dans la carte d'un poste, après
  « Offert », sous « Pour les droits de votre client » : un interrupteur
  « Réparation urgente expressément demandée par le client », avec une aide
  FIXE. Allumé, le prix d'une erreur s'affiche DESSOUS, et VoiceOver
  l'annonce. Dans la liste : « · réparation urgente ». Sur une option, un
  titre ou une réserve, la base refuse (`devis_ligne_urgence_check`, avec sa
  phrase). Rien ne l'allume à la place de l'artisan : ni la ligne d'avant, ni
  une proposition de la base de postes, ni l'origine du devis. Sur un devis
  venu d'une urgence, une ligne de texte au-dessus LIMITE (« ne marquez une
  ligne que si… ») ; elle ne pousse jamais à marquer.
- **« Ces travaux peuvent-ils engager votre garantie décennale ? »**, une
  troisième question dans « Le chantier », sous « Pour votre assurance » :
  « Non » · « Oui (par défaut) ». `devis.engage_decennale` naît vide, et le
  vide compte « Oui », par prudence. La question est toujours montrée ; la
  carte s'ouvre SUR elle quand on vient d'un point (`questionInitiale`).
- **« Quand le client paie-t-il cette somme ? »**, dans « Conditions », sous
  « Acompte ou arrhes ? », toujours montrée : « Dès le 8e jour (par
  défaut) » · « À la signature ». `devis.acompte_a_la_signature` naît vide ;
  vide ou faux, c'est le 8e jour. Quand « À la signature » n'est pas permis,
  une ligne dessous dit la PREMIÈRE cause (`pourquoiPasALaSignature`).
  > **(30/11/2026, 2c-2) Sauf pour un client « pour son entreprise »**
  > (DROIT-6, décision du 30/11 : « Ne rien imprimer ») : pour lui, une
  > échéance jamais touchée n'imprime RIEN, et la pastille dit « Dès le 8e
  > jour », sans « (par défaut) ». « Dès le 8e jour » ou « À la signature »
  > choisis s'impriment comme avant.
- **Quatre clés sur deux rangs** dans `motifs_refus_remise()`, signature
  inchangée :

  | rang | clé | nature | quand |
  |---|---|---|---|
  | 10 | `devis_acompte_signature` | par prudence | « À la signature », un acompte, et la règle ne le permet pas |
  | 11 | `devis_attestation` | la loi | « Oui », et aucune décennale jointe — ou seulement à date passée |
  | 11 | `devis_attestation_date` | par prudence | « Oui », une décennale jointe SANS date de fin, aucune valable |
  | 11 | `devis_decennale` | par prudence | pas de réponse, et aucune décennale valable |

  Une clé au plus au rang 11. `CONTRAT_B2` : **16 clés sur 11 rangs** ; 510
  motifs au plus pour le devis (17 clés sur 12 rangs et 511 motifs depuis
  2b-4, le 17/11 ; 19 clés sur 13 rangs et 512 motifs depuis 2b-5, le 22/11 ;
  22 clés sur 14 rangs et 513 motifs depuis 2b-6, le 24/11),
  toujours trois chiffres : les gabarits de
  « Pour le remettre » ne bougent pas. **Une attestation valable**, c'est une
  assurance `decennale`, un chemin écrit, et une date de fin au moins égale au
  jour de PARIS (la vraie base est en UTC). Une RC pro ne compte jamais.
- **« À la signature » n'est permis que dans deux cas** : le client commande
  pour son entreprise, dans son activité principale (ou une entreprise de
  plus de 5 salariés) ; ou TOUTES les lignes chiffrées — options et lignes
  offertes comprises — sont urgentes, et le client commande à titre privé, ou
  pour une association, une copropriété, une société civile. Une option n'est
  jamais urgente : un devis à option n'est jamais « tout urgent ». Le motif,
  l'aide et la ligne « pourquoi » lisent la MÊME règle (`signaturePermise`).
- **« Mon entreprise » → Assurances** : l'état d'une assurance a sa propre
  ligne, et une décennale sans fichier dit « Attestation non jointe · valable
  jusqu'au … » (six formes en tout). Les textes « Opus n'en exige aucune »
  ajoutent qu'un devis dont les travaux peuvent engager la décennale demande
  son attestation.
- **Aucune fonction `security definer`, aucun déclencheur, aucun code `OP`
  nouveaux** : la « garde d'urgence » prévue n'est pas née, `OP028` reste
  libre. Une seule fonction remplacée. `legal.js` : `VERSION = '2026-11-13'`,
  et la phrase des devis de « Ce que nous collectons » nomme les trois faits.
- **Au passage**, trois restes de 2b-2 réglés : l'aide de la nature de
  l'acompte ne dit plus que la loi donne 14 jours à une association
  (`AIDE_NATURE_ACOMPTE_PRUDENCE`, T7), l'échec de l'en-tête nomme « À quel
  titre ? » et « Le chantier » (E2), et l'essai 49 annonce ses 79 refus.

#### Les décisions du propriétaire

| question | réponse | ce qu'elle a construit |
|---|---|---|
| P1 — comment Opus sait qu'un devis concerne la décennale (12/11) | **une question par devis** ; sans réponse, « Oui » | Q3 dans « Le chantier » ; le rang 11, qui refusera la remise sans attestation valable |
| P2 — pouvoir choisir « à la signature » (12/11) | **oui** | la question de « Conditions », le rang 10, la ligne « pourquoi » |
| P3 — les mots de la réparation urgente (12/11) | **oui, ces mots** | l'interrupteur, son aide, le prix d'une erreur |
| R1 — le bâtiment neuf, après la relecture (13/11) | **interdire « à la signature »** | le rang 10 ne lit plus `chantier_neuf_conso` ; une cause « bâtiment neuf » dans la ligne « pourquoi » ; le code de la construction cité dans l'aide et la confirmation de Q1 |
| R2 — l'aide de l'urgence (13/11) | **la préciser** | « Seulement le strict nécessaire pour répondre à l'urgence, dans un entretien ou une réparation que votre client vous a expressément demandés, chez lui… » |
| R3 — les sanctions (13/11) | **les compléter** | « …150 000 € d'amende, bien plus pour une société, et une interdiction d'exercer. » |

#### Ce qu'il ne faut pas redécouvrir

> **« Le 8e jour ne s'applique pas » ne veut pas dire « on peut être payé
> tout de suite ».** Le cahier, et la réponse P2, permettaient « à la
> signature » sur un bâtiment neuf : le code de la consommation écarte ces
> chantiers (L. 221-2 12°). Mais pour la construction d'un logement, le code
> de la construction peut laisser au client dix jours pour se rétracter, et
> interdire tout paiement, ou engagement de payer, avant (L. 271-1, L. 271-2 :
> 30 000 € d'amende). D'où R1.

Deux leçons de méthode dans ce seul défaut, le grave de la relecture :

- **le risque était CONNU** : la question J14 l'avait laissé au juriste. Mais
  les articles étaient dans le dump LEGI local, en vigueur : la relecture les
  y a lus. **Une question laissée au juriste se relit d'abord dans les textes
  qu'on a sous la main** ;
- **la correction proposée par le premier relecteur était fausse elle
  aussi** : « Opus compte le 8e jour » ne protège pas, puisque le délai du
  code de la construction court du lendemain de la lettre recommandée. **Une
  correction de droit se relit comme le texte qu'elle corrige.**

Et ce que R1 ne règle PAS, à dire au juriste avant 2c : un bâtiment neuf dont
TOUTES les lignes sont urgentes reste « permis » (cas 123 de
`cas-remise.json`) — or l'exception d'urgence appartient au code de la
consommation, que ces chantiers quittent, et L. 271-2 n'en a pas ; un client
« pour son entreprise » sur un neuf aussi (cas 124) — « non professionnel »
n'a pas le même sens dans les deux codes ; et le point du rang 10 dit
« Choisissez « Dès le 8e jour » », qui peut tomber dans les dix jours.

> **Un texte de droit se relit contre le texte officiel, mot pour mot.** La
> vérification finale a relu L. 271-1 et L. 271-2 dans le dump, et trois
> phrases ont été retouchées le 13/11 : « à compter de la réception du
> contrat » est devenu « à compter du lendemain de la première
> présentation » (sans le « lendemain », on finit un jour trop tôt) ;
> « interdire tout paiement » est devenu « …ou engagement de payer » (la loi
> punit aussi la promesse, un chèque à encaisser plus tard) ; et « jusqu'à
> 30 000 € d'amende » a gagné « bien plus pour une société » (le code pénal,
> 131-38, quintuple l'amende ; l'article n'est pas recopié, d'où aucun
> chiffre).

> **L'écran où mène un bouton dit la même chose que le point qui y envoie.**
> Le défaut grave de l'écran (E1) : le point « La loi — Joignez … votre
> attestation décennale » ouvrait « Mon entreprise », où la rangée de la
> décennale disait « Valable jusqu'au 12/03/2027 ». Le fichier manquait ;
> l'avis qui le disait ne vivait qu'en lecture, et le bouton ouvre en
> édition. La ligne suit désormais la règle du rang 11 :
> `attestationJointe` (`emetteur.js`) redit `cheminEcrit` (`devis.js`) — une
> seconde écriture voulue, parce que `emetteur.js` n'a pas le droit
> d'importer `devis.js` —, et `verifier-emetteur` les fait tourner ensemble
> sur 13 chemins.

> **Une parité ne voit pas ce qui bouge des deux côtés à la fois.** Le banc
> a posé la base, le miroir ET `cas-remise.json` régénérés ensemble
> (sabotage S3) : la parité est restée verte, par construction. Ce qui l'a
> vu : la forme exacte du corps SQL, l'invariant « le neuf ne change jamais
> la règle », l'essai (le mot `chantier_neuf_conso` interdit dans le corps),
> et la garde de couverture du générateur. Une règle écrite à la base ET au
> téléphone se garde aussi par sa FORME, pas seulement par leur accord.

> **Deux jours, deux horloges.** La base juge l'attestation au jour de Paris ;
> la rangée de « Mon entreprise » et l'avis d'expiration, au jour du
> téléphone. Le jour de l'expiration, pendant quelques heures, un téléphone
> qui n'est pas à l'heure de Paris peut lire « Valable » sous un point qui
> demande de la joindre. Rare, voulu, écrit dans `docs/A-FAIRE.md` : 2c
> figera le jour côté base, au moment de la remise.

> **Une mesure coupée par la limite de temps n'est pas un échec du code —
> mais on la rejoue avant de conclure.** Le passage complet de
> `mesure-devis` sur la version finale (environ 35 minutes) a rendu 879
> vérifications justes, puis sa dernière section (« Mon entreprise » → TVA,
> de 2b-2) est tombée sur « Target page, context or browser has been
> closed » : la commande avait atteint sa limite. Rejouée seule
> (`SEULEMENT=`), elle rend 19 justes, aucune en échec. On lit le message du
> « ✘ » avant d'accuser le code.

> **Un jeu d'essai sans réduction ne voit pas un invariant qui l'oublie.** Le
> second regard sur la migration a joué l'essai 49 sur ses propres données,
> qui portaient des réductions : son invariant §9 (le total HT égal à la
> somme BRUTE des postes) a rougi, d'un écart égal à la réduction, avant
> comme après la migration. Un défaut du lot 2a, sans rapport avec 2b-3 ;
> les données du premier agent n'avaient pas de réduction. C'est « mesurer
> avec sept éléments » du lot 4.

Et, plus brièvement :

- **`is not true`, jamais `not (…)`**, au rang 10 : sans réponse « à quel
  titre », la condition « tout urgent ET à titre privé » vaut `null`, et un
  `not` l'aurait laissée muette pour le devis même qu'elle doit garder (la
  leçon du lot 0a, rejouée) ;
- **un filtre se prouve par la ligne qu'il écarte** : retirer
  `type in ('poste', 'option')` de « tout urgent » passait au vert, faute
  d'une PIÈCE dans un devis tout urgent. Le cas a été ajouté à l'essai ;
- **Hermes range une chaîne non ASCII en UTF-16** : `grep` ne trouve pas
  « réparation urgente » dans le `.hbc`. Ce n'est pas une absence ; on
  cherche en UTF-16 ;
- **`information_schema.column_privileges` rend 0 ligne au rôle de
  lecture** : les droits de colonne se relisent dans `pg_attribute.attacl` ;
- **l'outil d'édition a encore changé deux séquences d'espace insécable en
  vrais caractères** (relu par `od -c`) : tout ce qui portait une barre
  oblique inverse est passé ensuite par un script Python (`chr(92)`). Et dans
  une CHAÎNE JavaScript, une tabulation écrite avec une barre est une vraie
  tabulation : une règle comparée au texte n'aurait rien trouvé ;
- **l'invariant de fin de `mesure-devis`** (« quatre devis à la fin ») était
  faux dans le SCRIPT : des sections plus anciennes laissent leurs
  brouillons. Il est devenu « les sections 2b-3 ne laissent aucun
  brouillon ».

#### Vérifié avant la vraie base

`schema.sql` rejoué deux fois sur une base neuve ; les 34 essais comparés au
relevé d'avant (seuls 49, 49-conditions et 49-remise bougent : 49-remise
rend 19 refus et 268 valeurs justes, 49-conditions 27 et 43, 49 79 et
189) ; `generer-cas-remise --verifier` : 125 cas ; les 56 contrôles
(`verifier-devis` 579, `verifier-emetteur` 282, `verifier-legal` 241) ; le
linter à 32 ; les paquets iOS et Android lus ; `mesure-devis` au
navigateur, en démonstration : 887 à la construction, 892 après les
corrections. Les bancs : 103 sabotages à la construction (5 trous fermés),
21 à l'écran, et 46 sur les corrections du 13/11 — tous refusés, chacun par
la vérification visée. Après les trois retouches de texte du 13/11 (du
JavaScript seulement) : `verifier-devis` (579), les 56 contrôles, et
`mesure-devis` (879, puis 19 — ci-dessus).

#### La migration

Construite par un script depuis `schema.sql`, l'imitation étant `6710ff3`
(ce que porte la vraie base depuis 2b-2) : **18 ordres, 19 161 octets**,
aucun qui commence par `drop`, `delete` ou `truncate`, aucune barre oblique
inverse (le transport ne la change pas), `set local lock_timeout = '5s'`. La
contrainte est posée sous condition dans un bloc `do`, le `revoke` de 49.7
est rejoué avec ses droits de colonne, `motifs_refus_remise` est remplacée
(même signature), le balayage de la section 43 vient en dernier. **Aucun
rattrapage** : `urgence` a un défaut constant (PostgreSQL ne réécrit aucune
ligne), et les deux colonnes du devis naissent vides, c'est-à-dire dans le
cas le plus protecteur.

Simulée deux fois sur une imitation avec données : l'empreinte du catalogue
est celle d'une base neuve, sans un écart ; les 34 essais rendent les mêmes
nombres ; la garde a refusé 5 sabotages sur 5, et le `lock_timeout` arrête
tout à 5,03 s. Un second regard indépendant (son propre découpeur, sa propre
empreinte) a refait la preuve, et vérifié qu'aucune table ni aucune ligne
n'était réécrite.

**Appliquée le 13/11/2026 à 12 h 28 (heure de Paris)** — migration
`lot_2b_3_urgence_decennale_paiement_signature`, version `20261113112851` en
UTC —, avec l'accord du propriétaire, Opus fermé, sous forme GARDÉE (le md5
du texte reçu, `32b9e913…`, comparé avant d'exécuter). Relevé AVANT : 0
requête active, 3 devis, 11 lignes, aucune colonne de 2b-3. Relevé APRÈS :
les 19 lignes d'empreinte identiques à la simulation ; 3 devis et 11 lignes
intacts, dernière modification de la veille ; aucune fonction de déclencheur
appelable par `anon` ou `authenticated`.

**Ce que le propriétaire verra** : rien de nouveau sur ses brouillons — son
attestation décennale est jointe et valable encore au moins 30 jours, et
aucun devis n'est « à la signature ».

**Les avertissements des commits `3eded21`, `a6d4571` et `ceb7d96` (« NE PAS
FAIRE `git pull` AVANT LA MIGRATION 2b-3 ») ne valent plus** : `git pull`,
puis `npx expo start -c`. Un message de commit ne se récrit pas ; c'est ici
qu'on le dit.

#### Essayé sur la vraie base

Le 13/11, après la migration, par le chemin de l'application (curl, la clé
publiable et le jeton de chaque compte), avec deux artisans jetables au
régime réel à Brest, inscrits sur les deux preuves SIRET d'essai déjà en
base (SIRET fictifs) — **118 vérifications justes, 0 en échec, 306
requêtes** :

| | résultat |
|---|---|
| à 31 états du devis, la liste de la base contre `motifsDeRemise` | identique, motifs de l'entreprise compris |
| un poste créé ou marqué « urgence » | 201, 200, 204 |
| une pièce, une zone, une option urgente | **400 · `devis_ligne_urgence_check`** |
| B lit · modifie · ajoute une ligne chez A | `[]` · 0 ligne, la ligne reste urgente · **403** |
| pas de réponse décennale · « Non » · « Oui » sans attestation | `devis_decennale` · rien · `devis_attestation` |
| une RC pro seule | `devis_attestation` |
| une vraie PDF dans `documents`, jointe sans date · date future · date du jour de Paris · date passée | `devis_attestation_date` · rien · rien · `devis_attestation` |
| un chemin dans le dossier de B | **400 · `emetteur_assurance_chemin_check`** |
| « À la signature », à titre privé, aucune ligne urgente · toutes urgentes | rang 10 · plus de rang 10 |
| client « professionnel » · petite entreprise hors de son activité | rien · le rang 10 reste |
| R1 : bâtiment neuf confirmé (date posée par la base), lignes non urgentes | **le rang 10 reste** |
| « Dès le 8e jour » ou rien · une option ajoutée | rien · le rang 10 revient |
| A écrit les deux réponses · B chez A | 204 · 0 ligne, horloge identique |
| B sur la liste du devis de A · un visiteur | **400 OP027**, la phrase d'un devis inventé · 401 |
| l'export de A · de B | les trois colonnes · rien de A |
| les totaux (HT 190,00 €, TTC 221,00 €) relus 13 fois pendant les bascules | identiques |

Comptes supprimés par le chemin de l'application (1 fichier retiré de
`documents`, l'attestation) ; base revenue à 14 comptes, 3 devis, 11 lignes,
8 fiches pro, aucun fichier des comptes d'essai. Les deux preuves SIRET
d'essai restent, et expirent d'elles-mêmes.

#### ESSAYÉ SUR L'IPHONE le 16/11/2026

Par le propriétaire, sur son compte principal, dans le build de
développement : « ok jai tester sur mon iphone tout fonctionne
corectement ». Sans détailler les questions de `docs/A-FAIRE.md`.

Ce que la base en dit, relevé par la FORME seulement (aucun texte, aucun
prix lu) : les 3 devis sont toujours les siens, et un seul a été touché, le
16/11 vers 19 h (heure de Paris). **Une ligne y est marquée « réparation
urgente »** ; **la question décennale y a reçu « Oui »** (une réponse
écrite, pas le vide qui vaut « Oui ») ; **le moment du paiement y vaut
« Dès le 8e jour »**, écrit lui aussi — choisi directement, ou après un
passage par « À la signature » : la base ne garde pas le chemin. Aucun
devis n'est resté « à la signature », aucun « Oui » n'est resté sur le
bâtiment neuf. Les trois colonnes nouvelles sont donc passées par le vrai
téléphone, la vraie file d'écriture et la vraie base.

Ce que ces lignes ne prouvent PAS : qu'il a vu le refus « pourquoi » sous
« À la signature », ni le point du rang 11 (sa décennale est jointe et
valable : il ne pouvait pas s'allumer), ni un devis venu d'une urgence (il
n'en a aucun).

#### Ce qui n'a PAS été vérifié

- **le détail du toucher sur l'iPhone** (essayé en bloc le 16/11, ci-dessus) :
  le clavier sous la carte d'un poste et sous « Conditions », la question de
  « Le chantier » atteinte depuis un point, VoiceOver — et la façon dont il
  lit le « · » de « Attestation non jointe · … » —, la hauteur exacte de
  « Pour le remettre » sous iOS ;
- **aucun écran sur la vraie base** : l'écran n'a tourné qu'en
  démonstration, et l'essai réel a reproduit les requêtes à la main, pas par
  la file d'écriture ;
- sur la vraie base : **un devis venu d'une vraie urgence**, le **régime
  franchise**, **l'existence du fichier** derrière un chemin (la base ne juge
  que le chemin écrit), **une écriture tardive** (OP015) portant les colonnes
  nouvelles, et un téléphone qui n'est pas à l'heure de Paris ;
- **le banc complet n'a pas été rejoué** après les trois retouches de texte
  du 13/11 (`verifier-devis`, `npm run verifier` et `mesure-devis`, si).

La suite : `docs/A-FAIRE.md`, « Après l'étape 2b-3 — ce qui reste » ;
`docs/PLAN-DEVIS.md` 10.21.

### Le prix du devis lui-même, l'attestation qui arrive à échéance, le plafond de la franchise — étape 2b-4 (16-17/11/2026)

Section 49 de `schema.sql` (49.4 quinquies, 49.5, 49.7, 49.9) ;
`src/lib/devis.js` (`LE_COUT_DU_DEVIS`, `AIDE_COUT_DEVIS`, `versCoutDeDevis`,
`coutQuePayantEcrit`, `coutDuDevisPropose`, `coutAProposer`, `lireConditions`,
`avisDuDevis`, `finDeLAttestation`, `avisDeLaFranchise`, `PLAFONDS_FRANCHISE`,
`SUITE_AVIS_DEVIS_PAYANT_PRUDENCE`, `PAS_ENCORE_VERIFIE`), `src/lib/api.js`
(`assurancesDe`, `monRegimeEtSaDate`), `ConditionsDevis.js`,
`SaisieDevisScreen.js`, `OpusApp.js`, `devis-demo.js`. Commits `1444819` et
`a247766` (deux sauvegardes, le conteneur ayant redémarré deux fois),
`cc9697c` (la construction finie), `3767443` (la relecture et trois phrases
de droit) ; le cahier, archivé tel qu'il a servi : `docs/CAHIER-LOT-2B-4.md`.
Une seule relecture (« Accélérer ») ; **rien n'est remis, imprimé ni
numéroté** (2c). Aucun module natif.

#### Ce qui est construit

- **« Le devis lui-même : gratuit ou payant ? »**, le DERNIER bloc de
  « Conditions » (après « Retenue de garantie », juste avant le
  récapitulatif, aucune place réservée) : deux pastilles « Gratuit » ·
  « Payant », rien de pré-choisi ; une phrase qui dit ce que disent ses
  tarifs (« Dans vos tarifs : vos devis sont gratuits. », « Dans vos
  tarifs : 30,00 € TTC. », « Vos tarifs ne disent pas encore le prix de vos
  devis. », « Vos tarifs n’ont pas pu être lus. », rien pendant la
  lecture) ; un champ de prix monté SEULEMENT sous « Payant », pré-rempli du
  prix des tarifs quand ils disent payant, ce que VoiceOver annonce ; une
  aide fixe, qui dit aussi qu'un devis de services à la personne chez un
  particulier est toujours gratuit.
- **`devis.cout_devis_centimes`** : vide = rien de dit, 0 = gratuit, de 1 à
  100 000 centimes = payant, TTC, **hors des totaux** et de `devis_tva` (le
  prix d'un AUTRE contrat que les travaux) ; la contrainte `devis_cout_check` ;
  la colonne entre dans les deux `grant` de 49.7. Elle ne s'appelle pas
  `prix_devis_centimes` : `verifier-tarifs` réserve ce nom à la colonne des
  tarifs.
- **Un point au rang 12** de `motifs_refus_remise()`, signature inchangée :
  `devis_cout`, « Par prudence » — « Dites si le devis lui-même est gratuit
  ou payant. La loi le demande au moins pour un dépannage, une réparation ou
  un entretien signé dans vos locaux ; Opus ne sait pas encore si ce devis en
  est un. » — et son bouton, « Choisir : devis gratuit ou payant », qui ouvre
  « Conditions » sur le bloc. **Ce n'est pas une huitième règle d'Opus**
  (Q2). `CONTRAT_B2` : **17 clés sur 12 rangs** (19 sur 13 depuis 2b-5, le
  22/11 ; 22 sur 14 depuis 2b-6, le 24/11) ; 511 motifs au plus pour le devis
  (512 depuis 2b-5, 513 depuis 2b-6), toujours trois
  chiffres : les gabarits de « Pour le remettre » ne
  bougent pas. Son corps ne nomme toujours ni `tarifs_pro`, ni `clients`, ni
  `professional_profiles` (la porte étroite, cas 14 c ; `emetteur_incomplet()`,
  qu'elle appelle, lit les deux premiers pour ses propres motifs) : la
  proposition d'après « Mes tarifs » vit à l'écran.
- **Le résumé de la rangée « Conditions »** : ce qui manque vient en tête,
  et « Devis lui-même : gratuit ou payant ? à choisir » en est le DERNIER
  élément (après la nature de l'acompte et la validité) ; « Devis lui-même
  gratuit » ou « Devis lui-même payant 30,00 € » à la fin.
- **Six avis sous « À vérifier »**, calculés au téléphone, qui ne bloquent
  rien :

  | clé | quand |
  |---|---|
  | `avis_devis_payant` | le devis lui-même est payant, la réponse vue par la base n'est pas « pour son entreprise » : la rétractation, « il ne vous devra rien s’il se rétracte », l'écrit, le 8e jour — plus une phrase de prudence pour une association, une copropriété, une société civile |
  | `avis_devis_payant_tarifs_gratuits` | payant, alors que les tarifs AFFICHÉS disent « gratuit » |
  | `avis_devis_gratuit_deplacement` | gratuit, alors que les tarifs comptent des frais de déplacement |
  | `avis_attestation_echeance` | la décennale n'est pas « Non », et l'attestation jointe la plus tardive finit avant aujourd'hui + la validité (+ 30 jours si le délai est EXACTEMENT celui par défaut) |
  | `avis_franchise_plafond` | en franchise, aucune ligne taxée, le total NET hors options au-delà de 37 500 € |
  | `avis_franchise_plafond_options` | la même chose, mais seulement options comprises, et au moins une option |

  Les plafonds sont écrits une fois (`PLAFONDS_FRANCHISE`, avec leur source) ;
  les deux avis de la franchise ne disent jamais « HT ».
- **Les assurances arrivent à la saisie par la MÊME lecture que le régime**
  (`monRegimeEtSaDate` rend `{ regime, declareLe, assurances }`), et se
  relisent à la fermeture de « Mon entreprise ».
- **Les services à la personne** : la phrase de l'aide, et « Pas encore
  vérifié : … si ce devis relève des services à la personne … ». Aucune
  question, aucune case, aucun motif (Q3).
- `devis.js` importe un quatrième fichier, `joursEntre` de `formats.js`, qui
  n'importe rien : une seule arithmétique des jours, par `Date.UTC`.
- **Aucune fonction `security definer`, aucun déclencheur, aucun rattrapage,
  aucun code `OP`** (`OP028` reste libre) ; une fonction remplacée.
  `legal.js` : `VERSION = '2026-11-17'`, et « Ce que nous collectons » nomme
  « s’ils sont gratuits ou payants, et ce que coûte un devis payant ».

#### Les décisions du propriétaire (16/11, au soir)

| question | réponse | ce qu'elle a construit |
|---|---|---|
| Q1 — le découpage | « Trois étapes » | 2b-4 = le prix du devis lui-même, l'avis de l'attestation, l'avis au franchisé, une phrase sur les services à la personne ; **2b-5 les déchets, 2b-6 le RGE** |
| Q2 — tant que rien n'est dit | « Point par prudence » | `devis_cout`, rang 12, « Par prudence » ; pas une huitième règle d'Opus ; **rien n'est rempli à sa place**, pas même depuis « Mes devis sont gratuits » |
| Q3 — les services à la personne | « Pas pour l'instant » | une phrase dans l'aide et dans « Pas encore vérifié » ; aucune question, aucun motif |

Trois questions restent à poser plus tard (le cahier, §1.3 bis) : la forme
des déchets avant 2b-5, celle du RGE avant 2b-6, le mot « artisan » sur un
devis imprimé avant 2c.

#### Ce qu'il ne faut pas redécouvrir

> **La fibre qu'un élément du DOM porte peut être l'ANCIENNE version.**
> React garde deux versions de chaque fibre et les échange à chaque rendu ;
> sur l'élément, React 19.2.3 ne met à jour que ses props (`commitUpdate`,
> relu). Une mesure qui remonte `.return` depuis `__reactFiber$` lit donc
> l'état d'un rendu en retard ; laquelle des deux elle lit dépend, selon
> cette mécanique, du NOMBRE de rendus, c'est-à-dire de la vitesse du
> navigateur — c'est DÉDUIT, pas compté rendu par rendu. Mesuré : à +600 ms,
> +2,1 s et +6,1 s après « Réessayer », l'arbre VALIDÉ disait « reel », la
> fibre du DOM « en lecture » ; vert avec Chromium 1194 (2b-3), rouge avec
> 1243, sur le même code, et reproduit à l'identique sur la version d'avant
> 2b-4. **Une mesure lit l'arbre validé depuis la racine**
> (`__reactContainer$` → `stateNode.current`, `window.__opusSaisieCourante()`
> dans `mesure-devis`). Ce n'était pas un défaut d'Opus ; deux sabotages du
> vrai défaut (« Réessayer » qui ne relit pas, et qui relit aussi la liste)
> sont refusés.

Et la cause supposée d'abord — des piles asynchrones qui auraient fait lever
d'autres appels, notée comme une piste dans le rapport de l'écran — a été
ÉCARTÉE par une mesure (une seule pile retenue) avant d'entrer dans le dépôt.
**Un rouge reproduit sur la version d'avant
n'est pas encore expliqué : il se mesure avant d'être attribué.**

> **« Gratuit » est la SEULE porte du 0, et « Payant » n'en écrit jamais.**
> Un « 0 » tapé est refusé avec sa phrase. « Payant » sans prix tapé n'est
> PAS une erreur : c'est « rien de dit », et c'est le point qui le dit. Le
> cahier v1 en faisait une erreur ; sa critique l'a montré : une erreur
> devenait un refus d'en-tête, et la garde de sortie aurait dit « ce que vous
> avez écrit n'est pas enregistré » à quelqu'un qui n'avait rien écrit. Et
> « Payant » ne reprend le prix des tarifs que quand ils disent PAYANT : chez
> le propriétaire, dont les tarifs disent « gratuit », le câblage du v1 aurait
> écrit 0 sous la pastille « Payant ». `coutQuePayantEcrit` refuse un 0
> enregistré ET proposé ; mesuré sur 2 340 combinaisons (prix enregistré,
> proposition, texte tapé, sept états des tarifs) : aucune écriture de 0 sous
> « Payant ». Une pastille déjà choisie ne se défait pas au second appui.

> **Une proposition n'est écrite qu'après un appui — et cela se tient sur la
> CARTE entière, pas sur la fonction qui l'initialise.**
> `etatInitialConditions` ne lit jamais les tarifs, un brouillon neuf naît
> vide. Mais une ligne glissée dans `ConditionsDevis.js`, juste après son
> `useState`, qui posait « Gratuit » d'après les tarifs, choisissait
> « Gratuit » sans un appui (vu au navigateur), donc écrirait 0 à la
> fermeture (déduit) — et **tout `npm run verifier` restait vert** (banc,
> S8b) : seule `mesure-devis`, au navigateur, le voyait. `verifier-devis`
> refuse désormais toute affectation à un choix hors de `poser`, et exige que
> `useRef(initial)` suive immédiatement le `useState` (43 m, lu9).

> **Un avis attend la liste SÛRE seulement s'il lit ce que la base a vu.**
> Le franchisé (les totaux de la base) et le devis payant (la réponse vue par
> la base) attendent ; l'attestation et les deux avis des tarifs ne lisent
> que ce que l'artisan a écrit, et suivent l'écran — sinon ils disparaîtraient
> à chaque écriture. Rien ne tenait le troisième : `sure &&` glissé dans sa
> condition passait au vert (banc, D11b), d'où un cas « même liste en
> lecture ». Et `undefined` veut dire « pas transmis » : sans `regime`,
> `assurances` ou `tarifs`, un avis se tait — `null` veut déjà dire « non
> déclaré », ou « lus, aucune ligne ». L'appel UNIQUE des avis est vérifié à
> son nom : figé dans une vérification intitulée « des changements
> partent », son refus envoyait chercher ailleurs (S21).

> **Un montant se dit dans l'unité où il est calculé.** Le premier avis de la
> franchise disait « HT » ; en franchise, l'écran ne nomme pas la taxe, et le
> total relu était TTC. Mesuré par la critique du cahier : 35 000 € à 20 %,
> sans option, faisaient dire « Avec ses options, ce devis atteint
> 42 000,00 € HT ». L'avis ne dit plus « HT », se tait dès qu'une ligne porte
> un taux (`coherenceRegime`), exige une option pour sa seconde phrase, et
> juge strictement au-delà (37 500,00 € : rien ; 37 500,01 € : l'avis).

> **Une phrase de droit se relit contre le texte — puis sa correction
> aussi.** La relecture a confronté chaque phrase affichée aux articles :
> aucune n'expose l'artisan, trois disaient plus que la loi, corrigées
> (`3767443`) :
>
> - « il ne vous devra rien » devient « il ne vous devra rien s’il se
>   rétracte » : L. 221-25 al. 3 ne libère que le client qui s'est rétracté ;
> - pour une association, une copropriété, une société civile, l'avis du
>   devis payant ajoute « … la loi ne prévoit peut-être ni ce délai de
>   rétractation ni ces règles ; Opus les dit, par prudence. » : L. 221-18 ne
>   vise que le consommateur (la forme d'`AIDE_NATURE_ACOMPTE_PRUDENCE`, rien
>   pour les autres réponses) ;
> - un chantier « déjà ouvert », c'est, « avec un permis de construire, une
>   déclaration d’ouverture déposée ; sans permis, un premier ordre de service
>   donné, ou, à défaut, des travaux déjà commencés » (A. 243-1, annexe I) ;
>   l'avis mettait les trois sur le même plan.
>
> Et la correction, relue à son tour, avait perdu les virgules de « ou, à
> défaut, » : sans elles, « à défaut des travaux déjà commencés » se lit
> aussi « faute de travaux commencés », l'inverse. Rétablies. Ce que cette
> relecture n'a PAS corrigé — « avec un permis de construire » face à « des
> travaux qui NÉCESSITENT un permis de construire » (un permis d'aménager, une
> maison bâtie avec permis) — attend le juriste, avec J18.

> **La garde md5 protège le TRANSPORT, pas la construction.** Six sabotages
> du texte (une espace, un caractère, une borne, un ordre retiré, un
> `default 0`, le md5 attendu faux) sont refusés sans rien appliquer. Mais un
> `default 0` glissé ET le md5 attendu recalculé — une construction fautive,
> cohérente avec son empreinte — passe la garde et s'applique (contre-épreuve
> X). C'est le relevé APRÈS qui le voit : un défaut sur la colonne,
> `atthasmissing` vrai, aucun des trois brouillons au prix vide. **Le relevé
> après ne se saute jamais.** Et il ne se joue pas avant (il nomme la
> colonne) : ses valeurs « inchangées » n'ont de référence que par un relevé
> complémentaire, joué sur la vraie base AVANT et APRÈS, qui ne nomme pas la
> colonne — comptes, `max(modifie_le)`, `max(generation)`, ACL, et un md5 des
> `id:xmin` des trois tables : la preuve qu'aucune ligne n'est réécrite, sans
> lire aucun contenu.

> **« 0 requête active » ne prouve rien lu par un rôle qui ne voit pas les
> autres sessions.** Mesuré : la requête d'un autre rôle apparaît
> `<insufficient privilege>`, son `state` est vide, et `state = 'active'`
> compte 0. Le relevé lit donc aussi
> `pg_has_role(current_user, 'pg_read_all_stats', 'member')` et compte les
> sessions illisibles. Sur la vraie base, le 17/11 : le rôle de lecture
> voyait toutes les sessions, 0 active, 0 illisible.

Et cinq constats de méthode, plus courts :

- **Un `grant` ou un `revoke` ne verrouille pas la table qu'il vise.** Mesuré
  sur PostgreSQL 16 par le second regard : la migration passe en 0,04 s
  pendant qu'une autre session tient un verrou exclusif sur `devis_lignes` ;
  son seul verrou de table est celui de `devis` (l'ajout de colonne). Le
  risque d'interblocage qu'annonçaient la construction et la relecture
  n'existait pas. Non mesuré en PostgreSQL 17.
- **Une référence « d'avant » se relève juste avant le geste, sur la même
  chose.** Le seul échec de l'essai réel venait du script : il comparait la
  liste du devis D1, après l'écriture de B, à la dernière liste relue —
  celle d'un AUTRE devis. Refait deux fois en relevant D1 juste avant :
  identique.
- **`cas-remise.json` porte la forme du miroir** : chaque `devis` y vient de
  `rowToDevis`. Une colonne posée en base n'y apparaît qu'après que
  `rowToDevis` l'a apprise, et le fichier se régénère alors ; sans cela, le
  miroir aurait lu `undefined` sur les 139 cas et ajouté `devis_cout` partout.
- **Un cahier qui nomme le contrôle qui verra un défaut se vérifie par le
  banc** : quatre de ses attributions étaient fausses (S8, S25, S33, S34 —
  refusés, mais par d'autres vérifications), et c'est le banc qui l'a dit.
- **Une vérification ne calcule pas son libellé en lisant ce qu'elle
  vérifie.** Celle de `mesure-devis` sur « Payant » retouché lisait la valeur
  du champ DANS son libellé : le champ disparu, l'appel attendait 30 s et
  levait, et la section ne disait plus que « la mesure est allée au bout »
  (banc, S34). Elle lit désormais la valeur avant, sous garde.

Trois pièges d'environnement, enfin : `node_modules` absent du conteneur
(cinq contrôles rouges sans rapport avec le code : `npm ci`, les versions
exactes du verrou, avant tout relevé) ; un clone SUPERFICIEL, où l'essai
`47-rattrapage` ne trouve pas `d0560e8` (`git fetch --deepen=400`) ; et le
navigateur de `mesure-devis` écrit en dur, passé de Chromium 1194 à 1243 :
il essaie désormais plusieurs chemins (`CHEMINS_CHROME`), et le dit s'il
n'en trouve aucun.

#### Vérifié avant la vraie base

`schema.sql` rejoué deux fois sur une base neuve ; les 34 essais, depuis la
racine du dépôt : seuls les comptes de 49-remise bougent (les sorties de
49 et de 49-conditions gagnent la colonne, et trois écarts sans effet
touchent 38, 49-rattrapage et 49-temoin) — 49-remise
rend 21 erreurs (les deux de plus sont `devis_cout_check`), 289 valeurs
jugées sans écart et le compte `t` sur 288 ; 49-conditions 27 et 43 ; 49,
79 erreurs, les mêmes valeurs ; `generer-cas-remise --verifier` : 139 cas ;
les 56 contrôles (`verifier-devis` 602, `verifier-legal` 253) ; le linter à
32 ; les paquets iOS et Android lus (avant les corrections de droit, puis
de nouveau après) ; `mesure-devis` au navigateur, en
démonstration : **953 mesures, 0 en échec**, 102 sections en 33 min 30 s,
puis les sections 2b-4 seules après les corrections de droit (67, 0 en
échec). Le banc : **74 sabotages**, 64 refusés par la vérification visée, 7
par une autre, 3 verts — deux mutations équivalentes, et D11b, fermé ; puis
six sabotages des corrections de droit et quatre de leur relecteur, tous
refusés.

#### La migration

Construite par un script qui PREND chaque morceau dans le `schema.sql` de
`3767443`, l'imitation de la vraie base étant `ceb7d96` : **17 ordres,
18 834 octets**, aucun qui commence par `drop`, `delete` ou `truncate`, aucune
barre oblique inverse, aucun `default`, `set local lock_timeout = '5s'` — la
colonne **sans défaut** (un `default 0` aurait rendu « gratuits » les trois
brouillons du propriétaire : le remplissage que Q2 refuse) et son
commentaire ; la contrainte sous condition (`conname` ET `conrelid`) dans un
bloc `do` ; le `revoke` de 49.7 et ses SIX `grant` ; la fonction remplacée,
même signature, avec ses droits et son commentaire ; le balayage de la
section 43 en dernier. **Aucun rattrapage** : rien n'est recopié de « Mes
devis sont gratuits ».

Simulée deux fois sur l'imitation avec données : 0 erreur (le second passage
émet un NOTICE attendu, « already exists, skipping ») ; l'empreinte d'une base
neuve au schéma de `3767443`, identique (300 lignes pour l'étroite, 1 347
pour la large, et 1 373 pour celle du second regard, écrite par lui) ; avant
→ après, trois lignes du catalogue et rien d'autre (la colonne, la
contrainte, la fonction) ; aucune ligne réécrite (`xmin`, `ctid`,
`relfilenode`) ; les essais 43, 49, 49-conditions, 49-remise et 50
identiques ; le délai de verrou coupe à 5,03 s (55P03), rien appliqué.

**Appliquée le 17/11/2026 à 07 h 35 (heure de Paris)** — migration
`lot_2b_4_prix_du_devis_lui_meme`, version `20261117063524` en UTC —, avec
l'accord du propriétaire, Opus fermé, 0 requête active, sous forme GARDÉE
(md5 du texte `32b43a82baeb11800679facd5cdd0fec`, 19 291 octets). Relevé
AVANT, en lecture seule : 35 colonnes, ni la colonne ni la contrainte, le
corps de la fonction `523c69bc…`, les droits de colonne de `devis`
`5bb372b0…`, identiques à l'imitation au « m » de MAINTAIN près. Relevé
APRÈS : le catalogue identique à l'imitation migrée ; les comptes, les
`max(…)` et les droits de table comparés au relevé AVANT de la vraie base
(l'imitation porte ses propres données, et pas le « m ») :

| | relevé |
|---|---|
| `devis` | **36 colonnes** ; la nouvelle `bigint`, nullable, sans défaut, `atthasmissing` faux |
| la contrainte | validée : `CHECK (((cout_devis_centimes IS NULL) OR ((cout_devis_centimes >= 0) AND (cout_devis_centimes <= 100000))))` ; 19 contraintes `check` sur `devis` (18 avant) |
| `motifs_refus_remise` | corps `d5acbb02c5d3f3869f7806f662ddd603` (`523c69bc…` avant), commentaire `a066ff75…` |
| droits | `attacl` de `devis` `07307e8f…` (`5bb372b0…` avant) ; `devis_lignes` et `devis_tva` inchangées ; la colonne `{authenticated=aw/postgres}`, rien pour `anon` |
| déclencheurs | aucune fonction de déclencheur appelable par `anon` ou `authenticated` |
| données | 3 devis, **tous au prix vide** ; 11 lignes ; `max(modifie_le)` et `max(generation)` inchangés ; l'empreinte `id:xmin` des trois tables identique : aucune ligne réécrite ; `relfilenode` inchangé |

**Ce que le propriétaire verra** : ses trois brouillons gagnent le point
« Dites si le devis lui-même est gratuit ou payant » ; ses tarifs disent
« Mes devis sont gratuits » (non affichés), donc la carte lui dira « Dans vos
tarifs : vos devis sont gratuits. », et un appui sur « Gratuit » éteint le
point, devis par devis. Son régime est « réel » : l'avis du franchisé ne le
concerne pas. L'avis de l'attestation peut sortir sur son brouillon valable
60 jours — au relevé du 12/11, sa décennale finissait dans 31 à 60 jours ;
la date n'a pas été relue depuis. **Entre la migration et son `git pull`**,
l'application d'avant montre ce point sans bouton (B2) : rien ne casse, rien
ne se perd, la réponse attend la nouvelle version.

**Les avertissements des commits `1444819`, `a247766`, `cc9697c` et `3767443`
(« NE PAS FAIRE `git pull` AVANT LA MIGRATION 2b-4 ») ne valent plus** :
`git pull`, puis `npx expo start -c`. Et le message de `a247766` surestime :
il dit ajouter « l'écran de l'étape » ; l'écran était déjà dans `1444819`,
et `a247766` ne touche que `mesure-devis` et `verifier-devis` (mesuré par
`git diff --stat 1444819 a247766`). Un message de commit ne se récrit pas ; c'est ici qu'on
le dit.

#### Essayé sur la vraie base

Le 17/11, de 07 h 47 à 07 h 52 (heure de Paris), par le chemin de
l'application (curl, la clé publiable et le jeton de chaque compte) : deux
artisans jetables à Brest, un plaquiste A et un électricien B, inscrits sur
les deux preuves SIRET d'essai déjà en base (SIRET fictifs), le régime réel
déclaré avant le premier poste, chaque écriture portant un numéro plus grand
que le précédent — **105 vérifications justes, 1 en échec par la faute du
script (refaite, juste), 208 requêtes, aucune reprise** :

| | résultat |
|---|---|
| la colonne lue par l'API juste après la migration | 200, `null` : ni PGRST204 ni 42703 |
| à chaque pas, la liste de la base contre `motifsDeRemise` | 18 comparaisons, identiques au caractère près, motifs de l'entreprise compris |
| un devis complet de A, le prix vide | seul motif du devis : `devis_cout`, rang 12, « Par prudence », aucune ligne désignée, la phrase exacte |
| A écrit 0 · 3 000 · vide | 204 ×3 ; le point part, part, revient |
| les totaux et la ventilation, relus après chaque bascule | identiques : le prix est hors des totaux |
| A écrit −1 · 100 001 | **400 · 23514 · `devis_cout_check`** ×2 ; prix et horloge inchangés |
| les bornes 100 000 et 1 | acceptées |
| A crée un devis à 0 d'emblée · le lit · le supprime | 201 · 200 · 204 |
| B écrit le prix du devis de A · le supprime | 204, **0 ligne** ×2 ; prix, horloge, totaux et liste de A identiques |
| B lit le devis de A · demande sa liste | `[]` · **400 OP027**, la phrase d'un devis inventé |
| B crée un devis au nom de A | **403** |
| un visiteur | **401 · 42501** ×3 |
| le prix vide et la validité vide | rangs 6 puis 12 |
| client « pour son entreprise », prix vide | `devis_cout` reste ; les mentions dues à un particulier tombent, sauf les deux adresses et le n° de TVA |
| …« petite entreprise hors de son activité », « association, copropriété… » | `devis_cout` reste |
| la décennale sans réponse, le prix vide | rangs 11 puis 12 |
| A écrit le prix avec `total_ttc_centimes`, puis avec `statut` | **403 · 42501** ×2 : la requête entière |
| l'export de A · de B | `cout_devis_centimes` dans ses devis (3 000 ; 500 pour B), rien de l'autre |

Comptes supprimés par le chemin de l'application ; base revenue à
14 comptes / 8 fiches / 21 publications / 3 devis / 11 lignes, les
brouillons du propriétaire non touchés (`max(modifie_le)` et
`max(generation)` identiques). Les deux preuves SIRET d'essai restent : le
connecteur refuse un `delete`, et elles expirent d'elles-mêmes.

#### Ce qui n'a PAS été vérifié

- **rien sur l'iPhone** : le bloc tout en bas de la carte et le clavier, la
  virgule du pavé décimal, les pastilles au pouce (60 × 44 et 58 × 44 au
  navigateur), VoiceOver, la longueur des avis cumulés ;
- **aucun écran sur la vraie base** : les six avis se calculent au téléphone,
  et l'essai a reproduit les requêtes à la main, pas par la file d'écriture ;
  l'écran n'a tourné qu'en démonstration ;
- **la phrase de prudence d'une association n'a jamais été vue à l'écran** :
  la démonstration n'a aucun devis payant d'une association ; elle est tenue
  par `verifier-devis` (e1 bis), qui fait tourner l'avis ;
- un téléphone hors de l'heure de Paris (la base juge l'attestation au jour
  de Paris, l'avis au jour du téléphone) ; le régime franchise et un devis
  venu d'une demande ou d'une urgence sur la vraie base ; le cas « tarifs
  illisibles » à l'écran ; jusqu'à six avis ensemble ; Hermes ;
- PostgreSQL 17 pour les verrous (`grant` mesuré sur la 16 seulement) ;
- **le banc complet n'a pas été rejoué** après les trois phrases de droit
  (seulement les sabotages de ces corrections) ;
- la lecture qu'un juriste ferait des phrases de droit.

La suite : `docs/A-FAIRE.md`, « Après l'étape 2b-4 — ce qui reste » ;
`docs/PLAN-DEVIS.md` 10.22.

### Les déchets du chantier, les lieux de dépôt, « Aucun dépôt » — étape 2b-5 (17-22/11/2026)

Section 46.2 bis et section 49 (49.4 sexies, 49.5, 49.7, 49.9) de
`schema.sql`, la clé `mes_lieux_de_depot` de `mes_donnees()` ;
`src/lib/devis.js` (`LES_DECHETS`, `FLUX_DECHETS`, `SUR_PLACE_DECHETS`,
`rubriquesDesDechets`, `triNommeUneSorte`, `aucunDepotContredit`,
`fluxApresAppui`, `surPlaceApresAppui`, `lieuxApresAppui`, `etatDesLieux`,
`libelleDuCout`, `libelleParleDuCout`, `resumeDesDechets`,
`etatInitialDechets`, `textesInitiauxDesDechets`, `AMENDE_DES_DECHETS`),
`src/lib/meme-valeur.js` (nouveau), `src/lib/emetteur.js`
(`TYPES_INSTALLATION`, `validerLieuDepot`, `nettoyerLieuDepot`,
`libelleDuTypeDeLieu`), `src/components/DechetsDevis.js` et
`FicheLieuDepot.js` (nouveaux), `FicheEmetteur.js`, `MonEntreprise.js`,
`SaisieDevisScreen.js`, `OpusApp.js`, `api.js`, `erreurs.js`,
`file-ecriture.js`, `legal.js`, la démonstration. Commits `48bdef6` (la
construction), `c0a36ae` (la relecture et ses corrections), `66b2e9b` (la
règle DROIT-R2) ; le cahier, archivé tel qu'il a servi :
`docs/CAHIER-LOT-2B-5.md`. Une seule relecture (« Accélérer ») ; **rien
n'est remis, imprimé ni numéroté** (2c). Aucun module natif.

#### Ce qui est construit

- **« Mon entreprise » → « Vos lieux de dépôt des déchets »**, une section
  après « Assurances » : une rangée par lieu (raison sociale ; type,
  commune), « Ajouter un lieu de dépôt », et un formulaire plein écran
  (`FicheLieuDepot.js`, sur le modèle de `FicheAssurance.js`) : la raison
  sociale de l'exploitant, l'adresse (`ChampVille type="rue"`), le code
  postal (pavé numérique), la commune, le type d'installation parmi douze
  (rien de coché d'office), « Précisez » pour « Autre », « Retirer ce lieu »
  en deux appuis. En lecture, un bloc les montre ; l'en-tête imprimé ne les
  imprime pas.
- **la table `emetteur_lieux_depot`** (46.2 bis), privée :
  `est_mon_entreprise` des deux côtés, rien pour `anon` (`revoke all`), ni
  `truncate`, ni `references`, ni `trigger` pour `authenticated` ;
  `pro_id … on delete cascade`, seule colonne `not null` ; quatre contraintes
  en `_check` (le code postal, un lieu complet, les longueurs, le type) ; le
  déclencheur `tient_le_lieu_de_depot()` (`security invoker`) rogne quatre
  colonnes par la classe de blancs écrite en `chr(n)`, le code postal aux
  bouts seulement, efface le libellé hors du type « autre », et pose
  `created_at` par `clock_timestamp()`.
- **huit colonnes sur `devis`** (49.4 sexies), nullables, SANS défaut :
  `dechets_concerne` (la réponse ; vide vaut « Oui »),
  `dechets_quantite_milliemes`, `dechets_unite` (`m3` ou `t`),
  `dechets_flux` (`text[]` : les déchets qui partiront à part, ou `{aucune}`),
  `dechets_sur_place` (`text[]` : `broyage`, `compostage`), `dechets_lieux`
  (`uuid[]`, sans clé étrangère), `dechets_sans_depot` (vrai ou vide, jamais
  faux), `dechets_cout_centimes` (de 1 à 999 999 999, HORS des totaux) ;
  sept contraintes `devis_dechets_*_check` ; les huit dans les deux `grant`
  de 49.7 ; `recalcule_devis()` n'en lit aucune.
- **dans la saisie, une rangée « Déchets »** entre « Le chantier » et
  « Conditions », qui ouvre une carte plein écran, « Déchets du chantier »
  (`DechetsDevis.js`) : la question « S’agit-il de travaux sur un bâtiment,
  ou de jardinage ? » (« Non, ni l’un ni l’autre » · « Oui (par défaut) ») ;
  la quantité estimée, en m³ ou en tonnes ; le tri, quatorze sortes de
  déchets qui partiront à part, ou la pastille « Aucune collecte séparée » ;
  « Sur le chantier » : le broyage, le compostage ou le paillage ; les lieux :
  une case par lieu rangé, la pastille « Aucun dépôt : rien ne quittera le
  chantier », la porte « Mes lieux de dépôt » ; le coût estimé, qui ne
  s'ajoute pas au total ; l'aide et l'amende. Sous « Non », les rubriques se
  taisent et ce qui est écrit est gardé.
- **un point au rang 13** de `motifs_refus_remise()`, signature inchangée,
  une clé au plus :

  | clé | nature | quand |
  |---|---|---|
  | `devis_dechets` | par prudence | la réponse est vide (elle vaut « Oui »), et une des quatre rubriques manque |
  | `devis_dechets_rubriques` | la loi | la réponse est « Oui », et une rubrique manque |

  Une rubrique manque si la quantité ou son unité est vide ; si le tri est
  vide de valeur (« Sur le chantier » n'y compte JAMAIS : le broyage n'est
  pas une collecte séparée) ; si aucun lieu choisi n'existe chez
  l'entreprise, sauf « Aucun dépôt » avec un tri qui ne nomme aucune sorte
  (DROIT-R2, ci-dessous) ; si le coût est vide. Rien sous « Non ». Le bouton
  du point, « Compléter les déchets », ouvre la carte sur la question (réponse
  vide) ou sur la première rubrique qui manque. La fonction lit la table des
  lieux une fois, filtrée par `pro_id = v_pro`, et compte les lieux
  DISTINCTS. `CONTRAT_B2` : **19 clés sur 13 rangs** ; 512 motifs au plus
  pour le devis (22 clés sur 14 rangs et 513 motifs depuis 2b-6, le 24/11),
  toujours trois chiffres : les gabarits de « Pour le remettre » ne bougent
  pas.
- **`memeValeur`** (`src/lib/meme-valeur.js`, qui n'importe rien) : un
  tableau se compare par sa valeur, dans la file d'écriture, dans la saisie
  et dans `devis.js`.
- **l'export RGPD** gagne la clé `mes_lieux_de_depot` (triée
  `created_at, id`) ; les huit colonnes voyagent avec les devis.
- **« Pas encore vérifié »** garde sept faits : « si vos lieux de dépôt
  acceptent ces déchets » y remplace les déchets de chantier (depuis 2b-6,
  « le label RGE pour des travaux d’énergie » y est remplacé par « si les
  labels RGE déclarés, les vôtres et ceux de vos sous-traitants, existent,
  couvrent ces travaux et sont toujours en vigueur » : toujours sept faits).
- **la démonstration** : un lieu inventé (« Recyclage de démonstration »,
  cherché absent de Sirene et de la Base Adresse le 21/11) ; « Muret de
  clôture » et « Terrasse en bois » remplis, « Rénovation salle de bains » à
  « Oui » avec une rubrique manquante, « Sol du séjour » sans réponse :
  chaque clé se voit sans `.env`.
- **Aucune fonction `security definer`, aucun code `OP`** (`OP028` reste
  libre) ; une table et un déclencheur nouveaux, deux fonctions remplacées
  (`motifs_refus_remise`, `mes_donnees`). `legal.js` :
  `VERSION = '2026-11-21'`, et « Ce que nous collectons » nomme les lieux
  dans la phrase de « Mon entreprise », et, dans celle des devis, « s’il
  s’agit ou non de travaux sur un bâtiment ou de jardinage, ce que
  deviendront leurs déchets (quantité, tri, lieux de dépôt, coût estimé) ».

#### Les décisions du propriétaire

| question | réponse | ce qu'elle a construit |
|---|---|---|
| Q4 — la forme (17/11) | « Lieux rangés + carte » | les lieux rangés une fois dans « Mon entreprise », une carte par devis, une question « Oui » tant que rien n'est dit, un point au rang 13, le coût hors du total |
| P1 — la question (21/11) | « Bâtiment ou jardinage » | « S’agit-il de travaux sur un bâtiment, ou de jardinage ? » : la loi vise une ACTIVITÉ (jardiner, élaguer, entretenir des espaces verts), pas un lieu |
| P2 — le coût | « Toujours un montant, HT » | jamais 0, hors du total ; « Coût estimé HT » au régime réel, « Coût estimé, en euros » sinon |
| P3 — l'amende | « Oui, cette phrase » | « Il suffit qu’une seule de ces informations manque pour exposer à une amende administrative pouvant aller jusqu’à 3 000 €, 15 000 € pour une société. » |
| P4 — la liste | « Liste élargie, 14 sortes » | les huit du décret, plus menuiseries et vitrages, membranes bitumineuses, laines minérales, terres excavées, déchets verts, déchets dangereux ; `devis_dechets_flux_check` de 1 à 14 éléments |
| P5 — l'effort de tri | « La liste suffit » | aucune colonne de plus ; la question au juriste (J58) |
| P6 — rien ne quitte le chantier | « Une pastille « Aucun dépôt » » | `dechets_sans_depot`, vrai ou vide ; la pastille retire les lieux cochés, cocher un lieu la retire |
| DROIT-R2 — « Aucun dépôt » avec des déchets qui partent à part (21/11, avant la migration) | « Le signaler » | « Aucun dépôt » ne remplit la rubrique des lieux que si le tri ne nomme aucune sorte ; une phrase sous la pastille |
| DROIT-R5 — « La loi » après un « Oui » donné dans le doute | « Garder « La loi » » | la nature et les phrases du rang 13 ne bougent pas ; le cas du dépannage part au juriste (J51) |

Et une question qui n'empêchait rien : 2b-4 a-t-elle été essayée sur
l'iPhone ? « Oui, ça marche » (21/11). **La base n'en garde aucune trace** :
relevée par sa forme le 21/11 puis le 22/11, elle ne porte aucune réponse
« gratuit ou payant », et aucun devis n'y a été modifié depuis le 16/11. Le
geste de 2b-4 restait donc à faire sur les trois brouillons. **Relevé le
23/11 au soir : il est fait sur UN des trois**, celui où les déchets ont été
remplis (« gratuit », écrit par le vrai téléphone) ; les deux autres n'ont
toujours pas de réponse.

#### Ce qu'il ne faut pas redécouvrir

> **« Aucun dépôt » ne remplit la rubrique des lieux que si le tri ne nomme
> aucune sorte** (DROIT-R2). Opus dit lui-même que la pastille n'est vraie
> que si tout reste sur place ; or le premier jet comptait « remplies » un
> devis qui disait à la fois que du bois et du plâtre « partiront à part » et
> que « rien ne quittera le chantier » (mesuré par la vraie fonction : deux
> cas de `cas-remise.json` sur 171). La règle, une écriture de chaque côté :
> `(v_lieux_existants = 0 and not (v_dechets_sans is true and
> (v_dechets_flux is null or v_dechets_flux = array['aucune']::text[])))`
> dans 49.9 ; `triNommeUneSorte` dans `devis.js`, lue par le miroir, par
> `aucunDepotContredit` (la phrase de la carte) et par `annonceDuTri`. Avec un
> tri vide de valeur et « Aucun dépôt », le lieu est rempli et le point vient
> du TRI.

> **La phrase de la carte se relit contre la loi, pas contre la règle**
> (R2-1). Le premier texte proposait « Aucune collecte séparée » « si rien ne
> partira à part ». Or des déchets qui partent MÉLANGÉS à la déchèterie ne
> partent pas « à part » : qui suivait la phrase à la lettre rangeait
> `{aucune}`, gardait « Aucun dépôt », et le point s'éteignait — sur un devis
> qui dirait « rien ne quittera le chantier » sans aucun point de collecte,
> quand D. 541-45-1 I 3° demande les points de dépôt de TOUS les déchets,
> triés ou mélangés. La phrase retenue, sous la pastille tant que la
> contradiction dure : « Des déchets partiront à part : choisissez où vous
> les déposerez. Si en fait rien ne quitte le chantier, choisissez « Aucune
> collecte séparée ». » Sa seconde moitié est conditionnée par « rien ne
> quitte le chantier », jamais par « rien ne partira à part ». Ce qu'aucun
> écran ne peut voir reste : un artisan qui choisit de son propre chef les deux
> pastilles alors que ses déchets partent mélangés (au juriste, avec J31).
> Et cette phrase est de nous, pas du propriétaire : elle sera montrée au
> propriétaire.

> **Jamais de tableau vide en base.** Une case décochée fabrique
> naturellement `[]`, et `[]` aurait affirmé ce que l'artisan n'a pas dit.
> « Rien de dit » s'écrit vide de valeur ; « aucune collecte séparée » est
> une valeur à elle (`aucune`, exclusive des autres). Les trois contraintes de
> tableau s'écrivent `case when array_ndims(x) = 1 and array_lower(x, 1) = 1
> then … else false end` : `array_ndims('{}')` est vide de valeur, et le
> `case` refuse le tableau vide, deux dimensions ou une borne basse autre que
> 1 sous le nom de la contrainte, au lieu d'une erreur en anglais (mesuré sur
> la vraie base : `'{}'` refusé en 400 · 23514 pour les trois tableaux). Les
> fonctions d'appui rendent vide de valeur à la dernière case décochée.

> **Un lieu choisi ne s'efface que sous le doigt de l'artisan, sur une liste
> LUE.** La critique du premier cahier l'a trouvé : un filtre des
> orphelins posé à l'état initial de la carte partait à CHAQUE appui (un
> déchet, l'unité, « Non ») et, sur une liste pas encore lue, effaçait tous
> les lieux choisis. L'état de la carte garde les identifiants tels que lus,
> orphelins compris ; ce qu'elle MONTRE est l'intersection, calculée au
> rendu. Un lieu retiré de « Mon entreprise » laisse un identifiant orphelin,
> ignoré par le rang 13 : le point revient (mesuré sur la vraie base), et
> l'identifiant ne part qu'au prochain appui sur une case de lieu.

> **Un identifiant de `dechets_lieux` ne prouve aucune appartenance.** Pas de
> clé étrangère : aucune cascade ne réécrit un devis, ni demain un devis
> remis. Un client modifié peut y écrire le lieu d'une autre entreprise :
> accepté, jamais compté, et sans oracle (un identifiant inventé rend la même
> chose). Le filtre `pro_id = v_pro` du rang 13 sera la SEULE barrière le
> jour où 2c appellera la liste depuis une fonction `security definer` :
> l'essai le prouve par une ENVELOPPE `security definer`, parce que sous la
> RLS, retirer le filtre est une mutation équivalente. Le contrat pour 2c est
> dans `docs/A-FAIRE.md`.

> **Le trait de soulignement est une lettre de mot**, pour JavaScript comme
> pour PostgreSQL : `emetteur_lieux_depot` ne contient pas le mot
> `emetteur`. Une douzaine de listes que la table aurait traversées sans être
> vue (`PRIVEES`, `PRIVEES_EDGE`, `LISTES`, `TABLES_46`, les alternations des
> essais 46, cas 26 bis, et 47, cas 14…) ont été élargies EN LE DÉCIDANT. Et
> le banc a trouvé que l'essai qui prouve la fermeture pouvait être rendu
> aveugle sans que rien ne le voie (B48, B49 : la table retirée de
> l'alternation, les essais restaient justes) : `verifier-emetteur` et
> `verifier-tarifs` relisent désormais ces alternations. Le précédent était
> `base_postes`, au lot P.

> **Un tableau se compare par sa valeur, à TOUS les endroits où l'on
> compare.** `Object.is(['bois'], ['bois'])` est faux. Mesuré par la
> critique du cahier : `memeValeur` posée à deux endroits sur trois, la rangée disait
> « — enregistrement… » à tort. Une seule écriture, `meme-valeur.js`,
> importée par la file, par la saisie et par `devis.js` ; une propriété de
> `verifier-devis` refuse tout `Object.is` sur un champ du devis hors d'elle.

> **« En lecture » n'est pas « en échec »** (ÉCRAN-3, grave). La liste des
> lieux a quatre états (`etatDesLieux`) : en lecture (rien n'est dit, aucune
> case), en échec (« Vos lieux de dépôt n’ont pas pu être lus. » et
> « Réessayer »), vide, lue. Le premier jet disait « n'ont pas pu être lus »
> pendant une lecture ordinaire, et sa fin posait les cases là où était
> « Réessayer » : un appui visé sur ce faux bouton décochait un lieu
> (mesuré). La correction proposée par le relecteur créait une impasse,
> mesurée par le contradicteur : « Mon entreprise » passe désormais aussi les
> lieux qu'elle vient de lire. Tant que la liste n'est pas lue, la rangée dit
> « Lieux de dépôt non lus » — jamais « remplies », jamais « À compléter :
> lieu ».

> **Le onzième lieu se refuse à l'écran, sur la liste REBÂTIE** (BASE-R1 =
> ÉCRAN-1, grave). La base refuse plus de dix lieux, et l'écran disait alors
> « mettez Opus à jour » : faux, et répété par la garde qui bloque la
> sortie. `lieuxApresAppui` compte la liste rebâtie (l'ordre de la liste lue,
> sans orphelins), jamais ce que la carte garde — dix identifiants dont trois
> orphelins laissent passer un huitième lieu —, n'écrit rien, et dit « Dix
> lieux au plus par devis : décochez-en un pour en choisir un autre. »,
> annoncé et montré JUSTE SOUS LES CASES : posée sous « Aucun dépôt », la
> phrase tombait hors de l'écran (mesuré à 393 × 852).

> **Une phrase de droit d'une aide se relit comme le point** (DROIT-R1,
> DROIT-R4, les deux graves du droit). « Sur le chantier : Facultatif »
> disait facultative une mention due en jardinage (D. 541-45-1 I 2°) ;
> l'aide du formulaire d'un lieu appliquait « la loi demande » à tous les
> travaux sur un bâtiment, quand la loi vise la construction, la rénovation
> et la démolition — et aucun contrôle ne la tenait. Les deux sont corrigées
> (`c0a36ae`), et `verifier-emetteur` compare la seconde mot pour mot.

> **La mesure d'une règle se tient comme la règle** (T-C2 de l'épreuve de
> DROIT-R2 ; le précédent de « `mesure-devis` cherche EXACTEMENT les dix
> aides »). La section DROIT-R2 de `mesure-devis`
> et sa copie de la phrase (`PARTENT_A_PART`) n'étaient tenues par rien :
> neutralisée, ou la phrase changée dans `devis.js` ET dans sa copie, tout
> passait au vert, mesure comprise. La vérification « g quater » de
> `verifier-devis` exige la copie ÉGALE à `LES_DECHETS.lieux.partentAPart`,
> la section appelée au niveau du fichier juste après la précédente, ni
> `return` ni `||` dans son corps, et ses vérifications de la phrase entière
> et de la rangée « À compléter : lieu » écrites telles quelles.

> **La parité ne couvre que les états qu'on lui donne** (T-C1). Écrite
> `not (v_dechets_sans and …)` sans `is true`, la condition laissait
> `generer-cas-remise --verifier` VERT : le seul état où elle mord — tri
> `{aucune}`, aucun lieu, « Aucun dépôt » jamais touché — n'était dans aucun
> des 182 cas, et là `null and vrai` vaut vide de valeur : le point se tait.
> Les cas 183 et 184 le mettent en défaut, et deux gardes du générateur les
> exigent. **`is true`, jamais une valeur qui peut manquer sous un `not`** :
> la leçon du lot 0a, et cette fois la parité seule ne l'aurait pas vue.

> **La classe de blancs n'a PAS été consolidée** (T1). Le plan de 2b-4 la
> voulait avant 2b-5 ; la consolider aurait réécrit cinq fonctions de quatre
> lots finis : une refonte, qui demande d'abord l'accord du propriétaire, et
> qui n'a pas été posée au propriétaire avec les questions du 21/11. Le
> déclencheur des lieux en porte donc quatre copies de plus, écrites EN
> LIGNE en `chr(n)`, jamais rangées dans une variable (une classe en variable
> échappe au compte de `verifier-devis` §17) : **douze copies dans six
> fonctions**, plus deux constantes JavaScript.

> **La première table créée sur la vraie base depuis M1d n'a PAS reçu
> MAINTAIN.** C'était le chemin que M1d avait ouvert le 02/11 (MAINTAIN
> retiré des droits par défaut de `postgres`), et qu'aucune table n'avait
> encore emprunté. Relevé après : `relacl` =
> `{postgres=arwdDxtm/postgres,authenticated=arwd/postgres,service_role=arwdDxtm/postgres}`,
> `maintain_a_retirer = f` : le second appel, prêt et idempotent, n'est pas
> parti. Le commentaire de 46.2 bis, qui dit que MAINTAIN « part dans un
> appel À PART », dit donc plus que ce qui s'est passé (A-FAIRE).

> **Une valeur attendue tirée de l'imitation ne connaît pas l'histoire de
> la vraie base.** Le relevé avant a rendu, pour les droits par défaut de
> `postgres` sur `public`, une entrée que l'imitation n'a pas : le rôle
> `postgres`, propriétaire des tables, s'y accorde lui-même `arwdDxtm`. Sans
> effet — le propriétaire d'une table en
> a déjà tous les droits —, et ce qui comptait était bien là : aucun `m` chez
> `anon` ni chez `authenticated`. On lit ce que la cellule DIT, pas seulement
> si elle est égale à l'attendu.

> **Une migration qui ajoute une table verrouille aussi ce que sa clé
> étrangère et ses fonctions nomment.** La clé étrangère prend SHARE ROW
> EXCLUSIVE sur `professional_profiles` : une écriture de fiche en cours fait
> échouer la migration en 5 s (55P03, rien d'appliqué) — d'où Opus fermé. Et,
> nouveau par rapport à 2b-4 : recréer `mes_donnees()`, fonction `sql` dont le
> corps s'analyse à la création, prend ACCESS SHARE sur chaque table qu'elle
> nomme ; un ACCESS EXCLUSIVE sur `devis_lignes` ou `devis_tva` la bloque
> donc aussi (seule une autre migration en tient un, jamais l'application).
> Mesuré sur PostgreSQL 16.

> **Un outil recopié d'un lot à l'autre se relit avant de servir.** Le
> journal de l'essai de 2b-4 disait « le jeton n'est pas journalisé » ; la
> copie de sa bibliothèque prise pour 2b-5 ne retirait PAS la session du
> résumé journalisé. Trouvé et corrigé avant la première requête ; aucun
> jeton n'est écrit dans les journaux de l'essai.

> **Un compte rendu d'essai se contrôle contre son journal.** Un contrôleur
> indépendant a relu les 427 requêtes et les 160 vérifications sans faire
> confiance à leur auteur : conforme sur le fond, et cinq affirmations que le
> journal ne porte pas — l'heure de début à la seconde, la fin de validité
> des preuves SIRET, une sonde non journalisée, deux chemins écrits sans leur
> `&limit=1`, et « tri vide de valeur : le point vient du tri », qui vient du
> MIROIR et non de la base. La base ne rend que la clé ; sur ce cas, elle ne
> peut pas montrer si « Aucun dépôt » a rempli le lieu.

Et, plus brièvement : **rien n'est coché d'office**, tenu par trois gardes
(`etatInitialDechets`, qui ne lit que le devis, jamais les lieux de « Mon
entreprise », FAIT TOURNER sur un devis vierge — et, au navigateur, la case
de l'unique lieu de la démonstration reste décochée sur un brouillon neuf ;
`poser(` appelé seulement depuis un appui, jamais dans un `useEffect` ;
aucun type d'installation choisi d'office) ; **les valeurs
pré-remplies** de la carte passent par `textesInitiauxDesDechets`, faite
tourner sur dix cas (CTL-9) ; **changer d'unité garde la quantité**, et
**« Non » garde ce qui est écrit** (J38, J33b, deux trous du banc fermés) ;
**la date d'une version des textes se tient au commit** : aucun contrôle ne
peut refuser une `VERSION` du lendemain (DROIT-R6).

#### Vérifié, et comment

`schema.sql` rejoué deux fois sur une base neuve (0 et 0 erreur) ; les
34 essais, depuis la racine du dépôt, aux comptes attendus : 43 : 0 ·
46 : 27 · 47 : 18 · 49 : 79 · 49-conditions : 27 (51 valeurs justes) ·
49-remise : 38 erreurs, 365 valeurs justes, 0 écart, son compte « toutes
jugées » à `t` (364) · 51d : 23 · suppression de compte : 3 (élargi : une
fiche émetteur, une assurance, un lieu et une ligne de tarifs posés, puis
0 de chacun) ; les autres identiques, à des UUID, des OID et des largeurs de
colonne près. `generer-cas-remise --verifier` : **184 cas**, 0 écart. Les
56 contrôles (`verifier-devis` 655, `verifier-emetteur` 310,
`verifier-legal` 268, `verifier-postes` 271, `verifier-lectures` 183,
`verifier-tarifs` 179), le linter à 32, les paquets iOS et Android lus
(1 « Exported », 0 « Import stack » chacun, la phrase R2-1 dans les deux
`.hbc`). `mesure-devis` au navigateur, en démonstration : **1 050 mesures,
0 en échec** au passage complet (la construction, 37 min), puis ses sections
2b-5 seules : 113 après la relecture, **132** après DROIT-R2 (dont 18 de la
section nouvelle ; la rangée garde 56 points à 393 sur quinze états, 72 à
320).

Les bancs : à la construction, **156 sabotages**, 147 refusés par la
vérification visée, 3 mutations équivalentes et **6 trous** (B48 et B49,
l'en-tête qui imprimerait les lieux, changer d'unité qui efface, « Non » qui
efface, un code postal dont le téléphone retirait les espaces intérieurs),
fermés dans les
contrôles (16 sabotages, 16 refusés) ; les corrections de la relecture,
36 sabotages, 36 refusés ; la règle DROIT-R2, neuf à sa construction, puis
**34 à son épreuve** : 31 refusés, 3 verts — un même trou, la mesure et sa
copie de la phrase (T-C2) —, et un trou partiel de la parité (T-C1) ; les
deux fermés, et leurs sabotages rejoués refusés. Et une matrice indépendante de **896 cas**, jouée
par la vraie fonction : 0 écart entre la base, le miroir et un oracle écrit à
part ; contre l'ancienne règle, 60 écarts — elle voyait la différence.

La relecture unique (droit, base, écran, contrôles, un contradicteur par
angle) : **31 constats**, aucun réfuté entier, **quatre graves**, corrigés
dans `c0a36ae` (DROIT-R1, DROIT-R4, le onzième lieu, « en lecture » pris
pour « en échec ») ; deux décisions laissées au propriétaire avant la
migration (DROIT-R2, DROIT-R5) ; le reste dans `docs/A-FAIRE.md`.

#### La migration

Construite par un script qui PREND chaque morceau dans le `schema.sql` de
l'arbre, l'imitation étant `1cbf3a8` (identique octet pour octet à
`3767443`, d'où 2b-4 avait été construite) : elle porte les 54 ordres que
l'arbre ajoute ou change, comparés ordre par ordre aux deux schémas, sauf
les douze `drop … if exists` — leurs contraintes et leur politique posées
SOUS CONDITION (`pg_constraint`, nom ET table ; `pg_policies`) dans des
blocs `do` —, plus onze ordres rejoués (le `revoke` et les `grant` de 49.7,
les droits des deux fonctions, le balayage de la section 43) ; **49 640
octets**, aucun ordre qui commence par `drop`, `delete` ou
`truncate`, aucune barre oblique inverse, aucun `default` sur une colonne de
`devis`, `set local lock_timeout = '5s'` en tête ; aucun rattrapage. Simulée
deux fois sur l'imitation avec données : l'empreinte d'une base neuve au
schéma de l'arbre, identique (étroite 348 lignes, large 1 398, et l'ordre
physique des colonnes) ; avant → après, 38 lignes logiques changent (36
ajoutées, 2 changées : les deux fonctions) et rien d'autre ; aucune ligne
réécrite, dans aucune des 46 tables ; les essais identiques. La garde md5 a
refusé dix sabotages sur dix sans rien appliquer ; la contre-épreuve (un
`default false` glissé, le `revoke` à `anon` retiré, le md5 recalculé) passe
la garde, et le relevé après la voit. Un second regard indépendant (son
découpeur, son empreinte large de 1 801 lignes, ses données) a refait la
preuve : aucun écart bloquant.

**Appliquée le 22/11/2026 à 12 h 40 (heure de Paris)** — migration
`lot_2b_5_dechets_du_chantier`, version `20261122114012` en UTC —, avec
l'accord du propriétaire, Opus fermé, en UN appel, sous forme GARDÉE (texte
de md5 `d80ad8184ad4e9903dc14cc94d3e3f06`, comparé avant d'exécuter ; forme
gardée de 50 097 octets). **Aucun appel MAINTAIN.** Relevé AVANT, dans la
nuit (vers 00 h 55, heure de Paris) : 0 requête active, 0 transaction
ouverte, 0 session illisible, PostgreSQL 17 (170011), 3 devis, 11 lignes,
4 ventilations, 36 colonnes sur `devis`, la table absente. Relevé APRÈS :
identique à la simulation, au caractère près, sur les md5 attendus
(`motifs_refus_remise` `231e7a03…`, son commentaire `692e7e10…`,
`mes_donnees` `1afb577a…`) ; 44 colonnes et 26 contraintes `check` sur
`devis` ; 47 tables et 121 fonctions dans `public` ; politiques et
déclencheurs du devis inchangés ; les comptes, les maxima de `modifie_le` et
de `generation`, les empreintes `id:xmin` et les `relfilenode` des devis,
des lignes, des ventilations et des fiches pro, IDENTIQUES à l'avant : rien
n'a été réécrit, et rien n'a écrit dans ces tables entre les deux relevés.

**Ce que le propriétaire verra** : ses trois brouillons gagnent le point
« Dites ce que deviendront les déchets… » (« Par prudence ») — la réponse
naît vide, et le vide vaut « Oui ». Un appui sur « Non » l'éteint, devis par
devis, ou la carte remplie. Entre la migration et `git pull`, l'application
d'avant montre ce point sans bouton (déduit de 2b-4, pas mesuré) : rien ne
casse, rien ne se perd.

**Les avertissements des commits `48bdef6`, `c0a36ae` et `66b2e9b` (« NE PAS
FAIRE `git pull` AVANT LA MIGRATION 2b-5 ») ne valent plus** : `git pull`,
puis `npx expo start -c`. Un message de commit ne se récrit pas ; c'est ici
qu'on le dit.

#### Essayé sur la vraie base

Le 22/11, de 12 h 50 à 12 h 56 (heure de Paris), par le chemin de
l'application (curl, la clé publiable et le jeton de chaque compte) : deux
artisans jetables à Brest, un plaquiste A et un électricien B, inscrits sur
les deux preuves SIRET d'essai déjà en base (SIRET fictifs), le régime réel
déclaré avant le premier poste, chaque écriture portant un numéro plus grand
que le précédent — **160 vérifications justes, 0 en échec, 427 requêtes,
aucune reprise**, aucun OP015 ni OP016, aucun jeton dans les journaux,
`enregistrer_vues` jamais appelée :

| | résultat |
|---|---|
| la table et les huit colonnes lues par l'API juste après la migration | 200 ×2 : ni PGRST205, ni 42703 — le cache de PostgREST les avait apprises |
| à chaque pas, la liste de la base contre `motifsDeRemise` | **38 comparaisons, identiques au caractère près**, motifs de l'entreprise compris |
| D1 complet pour les rangs 1 à 12, réponse vide | seul motif du devis : `devis_dechets`, rang 13, « Par prudence », la phrase exacte (199 caractères) |
| « Non » · « Oui » sans rien | rien · `devis_dechets_rubriques`, « La loi » (186 caractères) |
| la quantité, le tri, un lieu, le coût, ajoutés un à un | le point reste jusqu'au coût, puis s'éteint |
| chaque rubrique éteinte puis rallumée (quantité, unité seule, tri, lieu, coût) | le point revient, puis repart |
| un lieu écrit avec une date de 2001 et des blancs (espace, insécable, largeur nulle) | la date posée par la base, les blancs rognés, le libellé effacé hors « autre » (gardé et rogné pour « autre ») |
| un code postal faux, un lieu incomplet, un type inconnu, 121 caractères | **400 · 23514** sous leur nom, aucune ligne écrite |
| B lit · modifie · supprime les lieux de A | `[]` · 204 et **0 ligne** ×2 ; au nom de A : **403 · 42501** |
| un visiteur, sur la table et sur les colonnes du devis | **401 · 42501**, en lecture et en écriture |
| **DROIT-R2** : « Aucun dépôt », aucun lieu, tri {bois, plâtre} | **`devis_dechets_rubriques`** — l'ancienne règle n'aurait rien rendu |
| …tri {aucune} · tri {bois} et un lieu de A | rien · rien |
| …tri vide de valeur · réponse vide avec {aucune} et « Aucun dépôt » | le point · rien |
| [LA2, LA1], LA1 écrit en majuscules | relu dans l'ordre écrit, en minuscules |
| `'{}'` ×3, {aucune, bois}, onze lieux, un élément vide | **400 · 23514** sous leur nom ; le devis identique avant et après |
| le lieu de B, seul, dans le devis de A | accepté (204), **jamais compté** |
| A retire un lieu choisi | le point revient ; l'identifiant reste orphelin dans le devis |
| le coût 0 et 1 000 000 000 ; la quantité 0 ; « kg » ; « Aucun dépôt » faux ; {broyage, broyage, compostage} ; {brulage} ; {amiante} | **400 · 23514** sous leur nom ; les coûts 1 et 999 999 999 acceptés |
| après chacun des 15 refus d'une écriture du devis | l'horloge, `modifie_le` et les huit colonnes identiques au caractère près |
| les totaux, relus 9 fois (après chaque écriture du coût, et à la fin) | identiques à la référence : le coût est hors des totaux |
| B écrit les huit colonnes du devis de A · lit · demande la liste | 204 et 0 ligne · `[]` · **400 OP027**, la phrase d'un devis inventé |
| l'export de A · de B | `mes_lieux_de_depot` : les deux lieux de A, dans l'ordre de l'écran, identiques aux lignes que l'écran lit ; les huit clés dans `devis_emis` · le seul lieu de B, rien de A |

Ménage par le chemin de l'application (`preparer_suppression_compte`, puis
`/functions/v1/compte`) ; la reconnexion est refusée pour les deux. Relevé
ensuite par sa forme, en lecture seule : base revenue à 14 comptes,
8 fiches pro, 21 publications, 3 devis, 11 lignes, 4 ventilations, 0 lieu
de dépôt ; aucun compte `@exemple-opus.test`, aucune ligne aux identifiants
de l'essai (comptes, fiches, fiche émetteur, carnet, devis, lieux, tarifs,
notifications), aucune entreprise ni aucun SIREN réservé pour les deux SIREN
d'essai, aucun fichier dans le stockage ; les maxima (`modifie_le`,
`generation`) et les empreintes `id:xmin` des devis, des lignes, de la
ventilation et des fiches pro **identiques à l'avant** : les brouillons du
propriétaire n'ont pas été touchés. Les deux preuves SIRET d'essai restent :
elles expirent d'elles-mêmes, le connecteur refuse un `delete`.

#### ESSAYÉ SUR L'IPHONE le 23/11/2026

Par le propriétaire, sur son compte principal, dans le build de
développement : « jai tester sur mon iphone et tous fonctionne
corectement ». Sans détailler les questions de `docs/A-FAIRE.md`.

Ce que la base en dit, relevé par la FORME seulement (aucun nom, aucune
adresse, aucun prix lu) :

- **un lieu de dépôt rangé**, le premier de la vraie base : une déchèterie
  publique, sans libellé (le libellé n'existe que pour le type « autre »),
  créé le 23/11 à 22 h 34 (heure de Paris), date posée par la base. Le
  formulaire d'un lieu, la table, sa RLS et son déclencheur sont donc passés
  par le vrai téléphone ;
- **un des trois brouillons modifié**, à 22 h 37 : une quantité en tonnes,
  entière ; un tri qui nomme UNE sorte de déchets (pas « Aucune collecte
  séparée ») ; un lieu choisi, qui existe et appartient à la même
  entreprise (aucun identifiant orphelin) ; un coût estimé. Rien « sur le
  chantier », pas « Aucun dépôt ». La question « bâtiment ou jardinage »
  n'a pas reçu de réponse : elle vaut donc « Oui », par prudence ;
- **ce devis n'a donc plus de point au rang 13** : réponse vide et quatre
  rubriques remplies. C'est DÉDUIT de la règle, pas lu : le rôle de lecture
  n'a pas le droit d'appeler `motifs_refus_remise` (42501, voulu). Les deux
  autres brouillons, intacts, gardent le point « Par prudence » ;
- **le même devis porte « gratuit »** (le prix du devis lui-même, 2b-4) :
  c'est le premier geste de 2b-4 qu'on retrouve en base ;
- 3 devis, 11 lignes, une seule entreprise : rien d'autre n'a bougé.

Ce que ces lignes ne prouvent PAS : **la phrase sous « Aucun dépôt »**
(R2-1 — « Aucun dépôt » n'a jamais été coché, elle n'a pas pu s'afficher) ;
**la virgule du pavé décimal** (la quantité est entière, et un coût en
centimes ne dit pas s'il a été tapé avec une virgule) ; **« Non, ni l’un ni
l’autre »** ; « Sur le chantier » ; le onzième lieu ; VoiceOver ; le
clavier sous le champ du coût ; les suggestions de la vraie Base Adresse
(rien ne dit si l'adresse a été choisie dans une suggestion ou tapée).

#### Ce qui n'a PAS été vérifié

- **le détail du toucher sur l'iPhone** (essayé en bloc le 23/11, ci-dessus) :
  la carte et le clavier (la quantité, le coût, la
  virgule du pavé décimal), les quatorze cases au pouce, les pastilles de la
  question à 320 points, le formulaire d'un lieu (les suggestions de la Base
  Adresse, le code postal sur le pavé numérique), la porte « Mes lieux de
  dépôt », la rangée qui ne saute pas, VoiceOver (« coché » ou « checked » ;
  la phrase R2-1, qui ne s'annonce pas ; la phrase du onzième lieu), Hermes ;
- **aucun écran sur la vraie base au navigateur** : la carte, la rangée, la
  porte, « Mon entreprise », la phrase sous « Aucun dépôt » n'y ont tourné
  qu'en démonstration — le propriétaire, lui, s'est servi des quatre
  premiers sur la vraie base le 23/11 (ci-dessus), jamais de la phrase ;
  l'essai a reproduit les requêtes à la main, pas la file
  d'écriture, et a écrit à la main la paire `dechets_lieux` /
  `dechets_sans_depot` que l'écran écrit d'un geste ;
- sur la vraie base : **la modification d'un lieu par son titulaire** ;
  « Sur le chantier » qui ne remplit jamais le tri ; un lieu en double ; les
  bornes (dix lieux, quatorze sortes, une quantité de 99 999 999) ; un code
  postal avec une insécable à l'intérieur ; une quantité au-dessus de la
  borne ; un tableau à deux dimensions ou d'indice autre que 1 ; les
  longueurs maximales de l'adresse, de la commune et du libellé ; {aucune}
  sans « Aucun dépôt » ni lieu ; « Non » sur des rubriques à moitié
  remplies ; le nombre de clés de l'export ; le régime franchise ; un devis
  venu d'une demande ou d'une urgence ;
- les suggestions de la vraie Base Adresse dans le formulaire d'un lieu
  (posées par une route au navigateur) ; PostgreSQL 17 hors de la vraie base ;
- **le passage complet de `mesure-devis` après la relecture** (seulement ses
  sections 2b-5) et **le banc complet après R2-1** (seulement X2, X4 et B2) ;
- la lecture qu'un juriste ferait des phrases de droit, et de la phrase R2-1.

La suite : `docs/A-FAIRE.md`, « Après l'étape 2b-5 — ce qui reste » ;
`docs/PLAN-DEVIS.md` 10.23.

### Le label RGE, les signes de qualité, les sous-traitants — étape 2b-6 (23-24/11/2026)

Sections 46.2 ter et 46.2 quater, et section 49 (49.4 septies, 49.5, 49.7,
49.9) de `schema.sql`, les clés `mes_signes_de_qualite` et
`mes_sous_traitants` de `mes_donnees()` ; `src/data/travaux-energie.js`
(nouveau, n'importe rien : `TRAVAUX_ENERGIE`, les dix-neuf clés) ;
`src/lib/devis.js` (`LE_LABEL`, le rang 14 de `MOTIFS_DEVIS`,
`etatsDesTravaux`, `rubriquesDeLEnergie`, `motifDeLEnergie`,
`rubriqueDeLEnergieDuPoint`, `declarationMontree`, `finDuLabel`,
`phraseDuTravail`, `introductionDeLEnergie`, `travauxApresAppui`,
`sansLabelApresAppui`, `sousTraitantsApresAppui`, `sousTraitantComplet`,
`energieConcerne`, `etatInitialEnergie`, `resumeDeLEnergie`,
`AMENDE_DU_LABEL`, `AMENDE_DE_LA_SOUS_TRAITANCE`,
`CARTE_AU_REPOS_SANS_CHAMP`), `src/lib/emetteur.js`
(`TEXTES_SIGNES_DE_QUALITE`, `TEXTES_SOUS_TRAITANTS`, `validerLabel`,
`validerSousTraitant`, `etatDuLabel`, `libelleEtatDuLabel`,
`travauxCouvertsDuLabel`, `etatDuSousTraitant`,
`libelleEtatDuSousTraitant`), `src/lib/formats.js` (`anneeDecalee`),
`src/components/EnergieDevis.js`, `FicheLabel.js` et `FicheSousTraitant.js`
(nouveaux), `Calendrier.js` (la prop `annees`), `ui.js` (le `nom` d'un
`Interrupteur`), `FicheEmetteur.js`, `MonEntreprise.js`,
`SaisieDevisScreen.js`, `OpusApp.js`, `api.js`, `erreurs.js`,
`file-ecriture.js`, `meme-valeur.js`, `legal.js`, la démonstration. Commits
`45f80bc` (la construction), `c3e3801` (la relecture et ses corrections),
`b919d13` (les phrases du 24/11 et « N travaux couverts »), `e1338f0` (la
migration appliquée, et « pourront ») ; le cahier, archivé tel qu'il a
servi : `docs/CAHIER-LOT-2B-6.md`. Une seule relecture (« Accélérer ») ;
**rien n'est remis, imprimé ni numéroté** (2c). Aucun module natif.

#### Ce qui est construit

- **« Mon entreprise » → « Vos signes de qualité (label RGE) »**, une
  section après « Vos lieux de dépôt des déchets » : une rangée par signe
  (son intitulé, puis « 1 travail couvert » ou « N travaux couverts », puis
  l'organisme, puis son état : « Valable jusqu’au … », « Certificat non
  joint · valable jusqu’au … » ou « Fin de validité dépassée (valable
  jusqu’au …) »), « Ajouter un signe de qualité », et un formulaire plein
  écran (`FicheLabel.js`) : l'organisme qui l'a délivré, l'intitulé, le
  numéro du certificat (facultatif), les travaux couverts (les dix-neuf
  cases), la date de fin (OBLIGATOIRE, au calendrier, avec deux flèches
  « année » de 44 points sur leur propre rangée : une date à quatre ans
  demandait une quarantaine d'appuis), « Joindre le certificat » (dans
  `documents`), la phrase de la pratique commerciale trompeuse, et
  « Retirer ce signe de qualité » en deux appuis. La section dit « rien ne
  s’affiche sur votre fiche publique » : le badge « Certification RGE » de
  « Modifier mon profil » n'est pas touché.
- **« Mon entreprise » → « Vos sous-traitants »**, juste après : le nom ou
  la raison sociale, le SIRET (quatorze chiffres, OBLIGATOIRE, pavé
  numérique ; une clé de Luhn fausse est refusée à l'écran, pas par la
  base, à cause de La Poste), « Détient-il un label RGE ? » (« Non » ·
  « Oui », rien de choisi), et sous « Oui » ses travaux couverts, sa date de
  fin et « Joindre son justificatif » ; sous « Non », « Le devis le dira à
  votre client. Ce que cela change pour ses aides, Opus ne l’écrit pas
  encore. », et, si un label était rangé, « En enregistrant, son label et son
  justificatif seront retirés de cette fiche. ». Un sous-traitant est une
  AUTRE ENTREPRISE, jamais un compte Opus, jamais `professional_partners`.
  > **(30/11/2026, 2c-2) Opus l'écrit désormais** (réponse Q3 du 29/11) :
  > sous « Non », « Le devis le dira à votre client, avec une phrase sur ce
  > que l’absence de label peut changer pour ses aides. », et la page
  > imprime cette phrase des aides dès qu'un « ne détient pas » y est écrit.
- **Deux tables PRIVÉES** : `emetteur_labels` (46.2 ter : organisme,
  intitulé, numéro, `categories`, `valide_jusquau`, `justificatif_chemin`)
  et `emetteur_sous_traitants` (46.2 quater : `raison_sociale`, `siret`,
  `label_detient`, `label_categories`, `label_valide_jusquau`,
  `label_justificatif_chemin`). Le modèle est `emetteur_lieux_depot` (2b-5)
  pièce par pièce : `pro_id … on delete cascade` seule colonne `not null`
  avec l'identifiant, une politique `for all` par
  `est_mon_entreprise(pro_id)` des deux côtés, rien pour `anon`
  (`revoke all`), ni `truncate`, ni `references`, ni `trigger` pour
  `authenticated`, aucune politique pour l'administration. **Neuf
  contraintes** en `_check` (quatre pour les signes : les catégories, le
  chemin, la croisée `emetteur_label_complet_check`, les longueurs ; cinq
  pour les sous-traitants : les mêmes, plus le SIRET). Deux déclencheurs
  `security invoker` (`tient_le_label()`, `tient_le_sous_traitant()`) :
  rognage par la classe de blancs écrite en `chr(n)`, le chemin par la
  petite classe, le SIRET réduit à ses chiffres, les champs du label d'un
  sous-traitant EFFACÉS hors « Oui », `created_at` posé par la base à
  l'insertion puis gardé.
- **Quatre colonnes sur `devis`** (49.4 septies), nullables, SANS défaut :
  `energie_travaux` (`text[]` : les dix-neuf clés, ou `{aucun}`, exclusif ;
  vide de valeur = rien de dit), `energie_sans_label` (`text[]` : les
  travaux pour lesquels l'artisan DÉCLARE, sur CE devis, ne pas détenir de
  label), `energie_sous_traitance` (vide, « Non », « Oui »),
  `energie_sous_traitants` (`uuid[]`, sans clé étrangère, dix au plus).
  Trois contraintes `devis_energie_*_check` (29 contraintes `check` sur
  `devis` au lieu de 26) ; les quatre dans les deux `grant` de 49.7 ;
  `recalcule_devis()` n'en lit aucune. Jamais de tableau vide en base.
- **Les dix-neuf clés** : les dix-sept catégories du décret n° 2014-812,
  dans son ordre, puis `photovoltaique` et `desembouage`, comptées « Par
  prudence » (décision P12). Les MÊMES clés, dans le même ordre, dans
  `TRAVAUX_ENERGIE`, dans les deux contraintes de catégories et dans les
  deux de `devis` (travaux, déclaration) ; les contrôles les comparent.
- **Dans la saisie, une rangée « Énergie (label RGE) »** entre « Déchets »
  et « Conditions », huit résumés × trois états = 24 gabarits, qui ne saute
  jamais (56 points à 393 sur treize états, 72 à 320 sur deux : mesuré au
  navigateur). Elle ouvre une carte plein écran, « Énergie et label RGE »
  (`EnergieDevis.js`) : l'introduction selon la réponse « à quel titre »
  VALABLE ; « Pour les droits de votre client » ; la question « Quels
  travaux d’économies d’énergie ou d’énergie renouvelable ce devis
  comporte-t-il ? », la pastille « Aucun de ces travaux » EN TÊTE, puis les
  dix-neuf cases ; puis, seulement avec un travail coché, « Votre label
  RGE » : sous chaque travail son état (`phraseDuTravail` : déclaré dans
  « Mon entreprise », sans certificat, expiré, absent), et sous un travail
  expiré ou absent la case « Je ne détiens pas de label RGE pour ces
  travaux » ; la porte « Mes signes de qualité » ; l'amende du label ; puis
  « Sous-traitance » : « Une autre entreprise fera-t-elle une partie, ou la
  totalité, des travaux de ce devis ? » (« Non » · « Oui »), sous « Oui » les
  cases des sous-traitants rangés, la porte « Mes sous-traitants », la
  phrase du plafond ; l'aide, puis la nullité, sans amende. Au repos, sa
  ligne d'état dit « Chaque choix s’enregistre aussitôt. » (elle n'a aucun
  champ à taper ; « Conditions » et « Déchets » gardent « Chaque champ
  s’enregistre quand vous le quittez. »). Montrée pour un client à titre
  privé, pour une association, une copropriété ou une société civile, et
  quand « À quel titre ? » est vide ; pour les deux réponses « entreprise »,
  une seule phrase, et ce qui était écrit est gardé.
- **Un point au rang 14** de `motifs_refus_remise()`, signature inchangée,
  une clé au plus :

  | clé | nature | quand |
  |---|---|---|
  | `devis_energie` | par prudence | les travaux ne sont pas dits (vide de valeur) |
  | `devis_energie_mentions` | la loi | à titre privé, et ce qui manque touche un travail du décret (ni couvert ni déclaré, ou porté par un signe valable SANS certificat) ou la sous-traitance (pas de réponse, « Oui » sans sous-traitant choisi chez l'entreprise, ou un choisi incomplet) |
  | `devis_energie_mentions_prudence` | par prudence | une association, une copropriété, une société civile, une réponse « à quel titre » vide — ou, à titre privé, quand seules les deux lignes de prudence manquent de label |

  Rien sous « Aucun de ces travaux », rien pour les deux réponses
  « entreprise » (L. 224-114 vit dans une section que L. 221-3 n'étend pas
  aux petites entreprises). **Un travail est couvert** quand un signe rangé
  le porte, que son certificat est joint et que sa date de fin est au moins
  le jour de PARIS ; la base lit les deux tables UNE fois chacune, filtrées
  par `pro_id = v_pro`, et compte les sous-traitants DISTINCTS ; un
  identifiant orphelin ou d'une autre entreprise n'est jamais compté. **Un
  sous-traitant est complet** quand la question de son label a une
  réponse : « Non », ou « Oui » avec des travaux, une date au moins égale au
  jour de Paris et son justificatif joint (décision P13). Le bouton du point,
  « Compléter : énergie et label RGE », ouvre la carte sur la question
  (`devis_energie`) ou sur la première rubrique qui manque. Les trois
  phrases font 188, 187 et 194 caractères. `CONTRAT_B2` : **22 clés sur
  14 rangs** ; 513 motifs au plus pour le devis, toujours trois chiffres :
  les gabarits de « Pour le remettre » ne bougent pas.
- **Un avis sous « À vérifier »**, `avis_label_echeance`, jumeau de celui de
  l'attestation décennale (il suit l'écran, jamais la liste sûre) : « Votre
  signe de qualité « {intitule} » est valable jusqu’au {fin}. Si ce devis est
  signé, ou ses travaux réalisés, après cette date sans que vous l’ayez
  renouvelé, votre client peut perdre des aides : renouvelez-le à temps. »
  La fin qui parle est le MINIMUM, sur les travaux cochés et couverts, de la
  fin la plus TARDIVE qui couvre chacun ; l'horizon est celui de
  l'attestation (la validité, plus trente jours quand le délai est EXACTEMENT
  celui par défaut).
- **Les deux listes arrivent à la saisie par la lecture unique** du régime
  (`monRegimeEtSaDate`, qui lit `monEmetteurSupabase`), et une table absente
  rend `null` (« non lus »), jamais `[]` ; **chaque écriture de « Mon entreprise » fait remonter la
  NOUVELLE liste** (ÉCRAN-1, plus bas).
- **« À quel titre ? »** : sous « À titre privé, pour lui-même », « Y compris
  un artisan ou un commerçant pour son propre logement. » ; sous la petite
  entreprise, « … sauf celles du label RGE, que la loi ne lui étend pas. »
- **L'export RGPD** gagne `mes_signes_de_qualite` et `mes_sous_traitants`
  (triées `created_at, id`) ; les quatre colonnes voyagent avec
  `devis_emis`.
- **« Pas encore vérifié »** garde sept faits : « le label RGE pour des
  travaux d’énergie » en sort ; « si les labels RGE déclarés, les vôtres et
  ceux de vos sous-traitants, existent, couvrent ces travaux et sont toujours
  en vigueur » y entre.
- **Les textes légaux** : `VERSION = '2026-11-24'`. « Ce que nous
  collectons » nomme les signes de qualité et les sous-traitants dans la
  phrase de « Mon entreprise », et les faits de l'énergie dans celle des
  devis ; « Vos documents professionnels » dit en deux phrases à quoi
  servent les pièces du profil (le badge, une demande de compte
  professionnel) et celles de « Mon entreprise » (accompagner les devis) ;
  « Combien de temps » dit qu'un certificat, un justificatif ou une
  attestation retiré d'une fiche reste dans l'espace privé jusqu'à la
  suppression du compte ; « Les clients que vous enregistrez » dit, dans ses
  deux branches, ce qui vaut pour les données d'une autre entreprise ; et
  « Ce qui est interdit » gagne la phrase P14 : « Déclarer dans « Mon
  entreprise » un signe de qualité que son entreprise ne détient pas, ou
  pour des travaux qu’il ne couvre pas : le compte peut être fermé. »
- **La démonstration** : un signe (« Label de démonstration — isolation des
  murs »), un sous-traitant (« Isolations de démonstration », SIRET fictif à
  cinq zéros en tête, cherché absent du répertoire Sirene), et un cinquième
  devis, « Isolation des combles et des murs », à titre privé, complet aux
  rangs 1 à 13 : `devis_energie_mentions` et l'avis du label s'y voient sans
  `.env`.
- **Aucune fonction `security definer`, aucun code `OP`** (`OP028` reste
  libre) ; deux tables, deux déclencheurs et trois contraintes de `devis`
  nouveaux, deux fonctions remplacées (`motifs_refus_remise`,
  `mes_donnees`). **Aucun rattrapage** : les colonnes naissent vides,
  c'est-à-dire dans le cas le plus protecteur.

#### Les décisions du propriétaire

| question | réponse | ce qu'elle a construit |
|---|---|---|
| Q5 — la forme (posée avec 2b-4, tranchée le 23/11) | « Deux questions par devis » | une question sur les travaux et une sur la sous-traitance, montrées à titre privé, pour une association, une copropriété ou une société civile, et quand « À quel titre ? » est vide ; le label rangé une fois dans « Mon entreprise » ; jamais le badge public `rge` ; un point au rang 14 ; jamais le RGE comme condition d'un taux de TVA |
| P1 (23/11, le soir) | « Une liste à cocher » | une liste fermée de catégories, plus « Aucun de ces travaux » (exclusive) ; les MÊMES clés pour le label |
| P3 (23/11, le soir) | « Rangés une fois » | « Vos sous-traitants » dans « Mon entreprise », cochés sur le devis comme les lieux de dépôt : un `uuid[]` sans clé étrangère, filtré par `pro_id` |
| P11 — « je n'ai pas de label pour ces travaux » : où ? (24/11) | « Sur chaque devis » | `devis.energie_sans_label`, une case par travail coché que ses signes ne couvrent pas ; rien sur `emetteur` |
| P12 — la liste | « Les 17, plus ces 2 » | dix-neuf clés : le photovoltaïque et le désembouage « Par prudence » quand eux seuls manquent ; une phrase sous « Aucun de ces travaux » sur la sous-traitance d'AUTRES travaux d'énergie |
| P13 — le justificatif d'un sous-traitant | « Oui, dans Opus » | rangé dans `documents`, exigé pour qu'un sous-traitant qui a un label soit complet ; les textes disent que l'administration le lit et qu'il reste jusqu'à la suppression du compte |
| P14 — deux phrases qui engagent | « Les deux » | l'amende dans la carte (et la nullité, sans montant, pour la sous-traitance) ; la phrase de « Ce qui est interdit » |
| DROIT6-2 — une quatrième clé « La loi » quand seule la sous-traitance manque (24/11, après la relecture) | « Plus tard » | rien : la phrase de `devis_energie_mentions` dit encore « la loi » pour le label du photovoltaïque ou du désembouage quand la sous-traitance manque aussi |
| les quatre phrases de la relecture (DROIT6-3, DROIT6-6, ÉCRAN-6, ÉCRAN-4) | « Oui, les quatre » | sous « Aucun » : « Même alors, si une autre entreprise fait une partie de travaux d’économies d’énergie ou d’énergie renouvelable de ce devis, écrivez-le sur le devis, par exemple dans une réserve : la loi peut le demander. » ; la seconde phrase de l'avis du label dit « ou ses travaux réalisés » (sa règle ne change pas) ; la phrase du second appui de « Retirer ce signe de qualité » ; « Chaque choix s’enregistre aussitôt. » pour la carte Énergie |
| ÉCRAN-7 — la rangée d'un signe | « 3 travaux couverts » | `travauxCouvertsDuLabel` : « 1 travail couvert », « N travaux couverts » ; rien pour une liste vide ou une clé inconnue |
| ÉPR-1 — la phrase du second appui, après l'épreuve (24/11, au soir) | « pourront » | « Les brouillons dont il était le seul à porter des travaux pourront vous redemander si vous détenez un label pour ces travaux. » (elle disait « vous redemanderont ») |

#### Ce qu'il ne faut pas redécouvrir

> **Une déclaration ne vaut que pour ce qu'elle NOMME.** Le cahier v1 posait
> « je ne détiens pas de label » en booléen par devis
> (`energie_sans_label boolean`) : il s'étendait tout seul à un travail
> coché après coup, à un label expiré, à un label retiré (critiques BASE-1
> et ÉCRAN-1, mesuré trois fois). C'est une LISTE par devis, une case par
> travail non couvert, qui nomme ce travail ; et « une fois pour toutes,
> dans « Mon entreprise » », l'autre réponse possible à P11, aurait fait
> d'un label oublié un « ne détient pas » imprimé (décision P11 : « Sur
> chaque devis »). Et elle ne tait JAMAIS le point d'un travail porté par un
> signe valable SANS certificat : on ne déclare pas ne pas détenir ce qu'on a
> dit détenir — on joint le certificat, ou on retire le signe. La leçon de
> `pour_qui_client` (2b-2), étendue.

> **Une phrase de droit se juge à sa PLACE autant qu'à ses mots** (DROIT6-1,
> grave). L'amende de 15 000 € / 75 000 € était posée à la FIN de la carte,
> juste sous l'aide de la sous-traitance : « sans ces informations » y
> renvoyait aux sous-traitants. Or L. 242-51 ne punit d'une amende que le
> manquement à L. 224-114, le label ; L. 224-115, la sous-traitance, n'a que
> la nullité. L'ordre venait de l'annexe A.3 du cahier, la construction l'a
> suivi, et **deux contrôles verrouillaient l'ordre fautif** (`verifier-devis`
> « d. » et `mesure-devis`) : un contrôle qui fige une forme fige aussi son
> défaut. L'amende vit désormais sous « Votre label RGE », après la porte
> « Mes signes de qualité », avant « Sous-traitance » ; ses mots n'ont pas
> changé (P14), et « d. » exige les deux blocs EXACTS et consécutifs.

> **« La loi demande » se dit POUR QUI** (DROIT6-5, relevé de moyen à grave
> par la contradiction). Trois aides le disaient tout court : celle de la
> sous-traitance, et les deux « Joindre » (le certificat d'un signe, le
> justificatif d'un sous-traitant). Pour une association, la carte disait
> en tête « la loi ne prévoit peut-être pas ces mentions », et plus bas, sur
> le MÊME écran, « La loi demande de nommer… ». C'est la forme exacte de
> DROIT-R4 (2b-5). Elles commencent par « Pour un client qui commande à titre
> privé ».

> **Une écriture dans « Mon entreprise » fait remonter la NOUVELLE liste**
> (ÉCRAN-1, grave). La fermeture relance une lecture, qui GARDE les listes
> pendant qu'elle tourne : la carte rouverte montrait la liste d'AVANT —
> la case « Je ne détiens pas de label RGE pour ces travaux » sous un travail
> qu'un signe venait de couvrir, une case de sous-traitant cochée pour un
> sous-traitant retiré. Un appui écrivait une déclaration fausse, de celles
> que 2c imprimera. **En démonstration la fenêtre est invisible** (la
> lecture rend sans attendre) : seule une lecture RETENUE
> (`window.__opusRegime.retenir`) l'a montrée. Les six écritures de
> `MonEntreprise.js` — un lieu, un signe, un sous-traitant, enregistrés ou
> retirés — passent la liste neuve à `surEmetteur` avant la vibration de
> réussite. Le même chemin existait pour les lieux de dépôt depuis 2b-5 ; il
> est fermé aussi. Le cousin, les ASSURANCES (M3 de 2b-4), reste ouvert.

> **Un texte TAPÉ ne passe jamais par le second argument chaîne de
> `replace`** (ÉCRAN-3) : un intitulé contenant « $' », « $& », « $` »,
> « $$ » ou « {fin} » cassait la phrase de la carte et celle de l'avis. Un
> seul passage, par une FONCTION de remplacement.

> **Plusieurs cases du même libellé portent chacune leur nom pour
> VoiceOver** (ÉCRAN-2) : `Interrupteur` prend un `nom` facultatif, et la
> case dit « Je ne détiens pas de label RGE pour ces travaux — <le
> travail> » ; le libellé affiché ne change pas, l'aide reste derrière.

> **Le label RGE ne touche jamais la TVA, ni le badge public, et cela se
> tient par des PROPRIÉTÉS** (CTL6-3, CTL6-4). Aucune condition de
> qualification n'existe pour les taux de 10 % et de 5,5 % de la rénovation
> énergétique : le rang 3, `recalcule_devis()` et `tient_la_ligne_de_devis()`
> ne nomment rien de 2b-6, et `verifier-devis` tient une liste FERMÉE des
> appels de `tauxProposes` et `cleDuTauxDeLaLigne`, arguments compris — la
> détection d'alias proposée par la relecture ne voyait pas deux des
> sabotages (mesuré par la contradiction). Et aucun des blocs d'`api.js` qui
> nomment les signes ou les sous-traitants ne nomme `rge`, `rge_url`… ;
> `verifier-postes` FAIT TOURNER les lectures avec le badge posé, et exige
> des listes identiques.

> **Une liste de fichiers écrite à la main se compare à `git ls-files`**
> (S44 du banc) : `EnergieDevis.js` retiré de `FICHIERS_DU_MODULE`, la règle
> « un an ⇒ opposition » ne le lisait plus, et rien ne rougissait. Huit
> fichiers manquaient déjà. Et les textes composés par la construction (dix-
> sept dans « Mon entreprise ») se figent TELS QUELS, avec leur source, et
> se montrent au propriétaire (S27) ; une égalité stricte sur un tableau se
> cherche aussi par ses ALIAS (C4) ; les dix-neuf libellés se figent mot pour
> mot (X37).

> **Une garde de vocabulaire par RACINE refuse aussi le mot juste.** Trois
> gardes « certifi » (`verifier-legal`, `verifier-tva`) refusaient
> « certificat », que les textes doivent écrire : elles permettent
> désormais `certificats?` en mot entier, et rien d'autre. Jamais
> « certifié », « agréé » (L. 121-4 4°), « vérifié », « garanti » dans un
> texte de 2b-6 ; un signe de qualité est « déclaré dans « Mon
> entreprise » », jamais « couvert par » : Opus ne le vérifie pas.

> **Un contrôle qui vérifie qu'une carte PASSE le bon paramètre ne vérifie
> pas ce qu'elle REND** (ÉPR-2, l'épreuve des phrases du 24/11). La carte
> Énergie qui rendait l'ancienne phrase en dur, `sansChampTape: true`
> gardé, passait `npm run verifier` ; « Chaque choix… » affiché PENDANT une
> écriture passait aussi la section de mesure du constructeur. ÉCRAN-4 exige
> désormais que chacune des trois cartes rende `{etat.texte}` une fois, et
> n'écrive ni l'une ni l'autre constante. **Et la section de mesure se
> tient comme la règle** (ÉPR-3, la leçon T-C2 de 2b-5, refaite) : un
> `return` conditionnel, un `if` qui la saute, un `|| true`, une copie
> raccourcie passaient les 54 contrôles ; « r. » exige ses copies ÉGALES aux
> constantes, sa place, et ses vérifications écrites telles quelles. Deux
> trous de plus : la rangée en lecture groupée sous un nom qui tait le
> nombre (E30), et le singulier « 1 travail couvert » composé à la main, que
> `/travaux? couverts?/` ne voit pas (E41). Huit trous sur 42 sabotages,
> fermés par quatre vérifications.

> **Une phrase qui annonce un effet se relit contre CHAQUE état** (ÉPR-1).
> « Les brouillons dont il était le seul à porter des travaux vous
> redemanderont… » était fausse pour quatre brouillons sur douze rejoués par
> le miroir : une déclaration « Je ne détiens pas » cochée AVANT que le signe
> ne couvre le travail reprend effet (et quand le signe était sans
> certificat, le retrait fait même TAIRE le point) ; un client « pour son
> entreprise » ou une petite entreprise hors de son activité ne redemande
> rien. Décision du propriétaire : « pourront ».

> **Une date que l'écran ne sait pas lire n'est pas une date valable**
> (BASE-R1, mineur) : `'infinity'` passe la contrainte d'un signe, comme
> celle d'une assurance ; la base le compte valable, l'écran (qui ne lit
> qu'une année à quatre chiffres) le compte expiré, avec une date vide. Seul
> un client modifié l'écrit. Une borne commune aux trois dates de fin
> (signes, sous-traitants, assurances) est à poser (A-FAIRE).

> **Une migration découpée se garde par son ORDRE.** Le texte complet
> faisait 60 728 octets, 61 185 sous forme gardée en un bloc : au-dessus du
> plus gros envoi déjà passé (60 145, 2b-2), qui n'est pas une limite connue
> mais le plus gros essayé. D'où deux parties, chacune un seul `do` gardé
> par le md5 de son texte : la partie 1 (les deux tables) ; la partie 2 (les
> colonnes, les contraintes, 49.7, les deux fonctions), qui commence par une
> **garde d'ordre** — elle refuse tout si les tables, les politiques, les
> contraintes et les déclencheurs de la partie 1 manquent. Sans cette garde,
> PostgreSQL la refuserait quand même (`mes_donnees()` ne se crée pas :
> deux barrières). **Le relevé ENTRE les deux décide** : s'il s'écarte de
> l'attendu, on n'envoie pas la partie 2 — la partie 1 seule ne gêne pas
> l'application d'avant, qui ignore les deux tables.

> **Deux parties, deux verrous** (mesurés, PostgreSQL 16). La partie 1 tient
> SHARE ROW EXCLUSIVE sur `professional_profiles` (les deux clés
> étrangères) : une ÉCRITURE de fiche en cours la bloque. La partie 2 tient
> ACCESS EXCLUSIVE sur `devis` et ACCESS SHARE sur 34 tables (l'analyse de
> `mes_donnees()`) : une LECTURE ou une écriture de devis la bloque, et un
> ACCESS EXCLUSIVE sur `devis_lignes` ou `emetteur_labels` ; une écriture de
> fiche, non. 55P03 en 5 s, rien d'appliqué, renvoyer le même texte. Et
> **même un essai refusé gêne l'application** : une lecture de devis arrivée
> derrière la migration qui attend son verrou attend aussi (servie au bout
> de 4,87 s, second regard). Opus fermé pour tout compte, celui du frère
> compris, et le relevé complémentaire juste avant CHAQUE partie.

> **MAINTAIN, toujours inutile** : les deux tables sont nées sans lui
> (`{postgres=arwdDxtm/postgres,authenticated=arwd/postgres,service_role=arwdDxtm/postgres}`,
> lu en VALEUR ABSOLUE), comme la table de 2b-5 : M1d l'a retiré des droits
> par défaut de `postgres` le 02/11. L'appel à part, prêt et idempotent,
> n'est pas parti (`*_maintain_a_retirer = f`).

> **Un protocole d'essai se relit contre la règle écrite.** La tâche
> attendait, après avoir passé un signe à une date passée, « le point
> revient ». Sur la vraie base il NE revient PAS, et c'est la règle : la
> déclaration « Je ne détiens pas de label » posée juste avant pour ce
> travail était encore là, et un label à date passée n'est plus détenu —
> **la déclaration reprend effet** (49.4 septies, « le cas rare, écrit et non
> corrigé » ; l'avis du label prévient avant l'échéance). L'essai a ajouté
> un pas (la déclaration retirée, le point revient ; la date du jour de
> Paris l'éteint). Et le SIRET « 000 480 090 00013 » que le protocole
> imposait pour un sous-traitant n'est AUCUN des deux SIRET fictifs du même
> protocole : ses chiffres font `00048009000013`, pas `00004800900013`. Il a
> été cherché dans le répertoire Sirene avant l'envoi (0 résultat, sonde
> hors journal). **Un numéro écrit avec ses espaces se relit en chiffres.**

> **Une égalité « au caractère près » qui ne se relit pas dans le journal ne
> prouve qu'un booléen.** Le contrôle de l'essai l'a jugé fidèle, mais les
> 46 comparaisons base = miroir n'y laissent que `detail: ""` : ni la liste
> de la base, ni celle du miroir. Il en a rejoué huit sans la base, toutes
> justes. **La prochaine fois, journaliser l'empreinte (sha256) des deux
> listes**, ou les listes. Même famille : « état du travail :
> `sans_certificat` » est écrit au compte rendu sans être mesuré nulle part,
> et plusieurs heures du compte rendu ne sont portées par aucun fichier.

Et, plus brièvement :

- **le photovoltaïque et le désembouage** sont des lignes de PRUDENCE : le
  signe du désembouage (fiche CEE BAR-SE-108) est une qualification
  d'entretien, pas un label RGE au sens strict ; Opus le range quand même
  dans les signes de qualité (P12, J74) ;
- **la sous-traitance n'a pas la condition d'aide** (L. 224-115 I) : d'où
  « La loi » même pour le photovoltaïque quand elle manque (DROIT6-2,
  « Plus tard »), et la phrase sous « Aucun de ces travaux » ;
- **la classe de blancs n'est toujours pas consolidée** : seize copies dans
  huit fonctions SQL, plus deux constantes JavaScript (`verifier-devis` §17
  les compare) ;
- **le trait de soulignement est une lettre de mot** : `emetteur_labels` et
  `emetteur_sous_traitants` ne contiennent pas `emetteur` ; elles sont
  entrées EN LE DÉCIDANT dans chaque liste fermée de la section 46, et
  `verifier-emetteur` tient la liste FERMÉE des droits de ses six tables
  (`DROITS_46` : dix `revoke`, aucun `grant`) ;
- **une correction proposée se fait tourner sur le code juste ET sur le
  code saboté** (la méthode de la contradiction des contrôles) : deux
  corrections de la relecture ne tenaient pas telles qu'écrites (CTL6-3,
  CTL6-8) ;
- **un serveur Metro lancé avec `CI=1` ne surveille pas les fichiers** :
  une passe « corrigée » a d'abord tourné sur l'ancien paquet. On relit le
  paquet servi avant chaque mesure ;
- **un contrôle qui attend de vraies millisecondes** (« j bis », de 2b-1)
  a rougi une fois sur environ 54 passages, sous la charge du banc ; vert
  seul. Famille de CTL6-13 (« j ter », rougi une fois, jamais reproduit en
  38 + 23 passages) : on garde la sortie ENTIÈRE de chaque passage.

#### Vérifié, et comment

`schema.sql` rejoué deux fois sur une base neuve (0 et 0 erreur) ; les
34 essais, depuis la racine du dépôt, aux comptes attendus : 43 : 0 ·
46 : 45 (dix-huit de plus qu'avant 2b-6) · 47 : 18 · 49 : 79 ·
49-conditions : 27 · 49-remise : 53 erreurs, 472 valeurs, son compte
« toutes jugées » à `t` · 51d : 23 · suppression de compte : 3 (l'en-tête
en annonçait quatre : corrigé, BASE-R3) ; les autres identiques.
`generer-cas-remise --verifier` : **237 cas** (235 à la construction, 236
après « combler », 237 avec le cas T9 de la relecture), 0 écart. Les
56 contrôles (`verifier-devis` 708, `verifier-emetteur` 351,
`verifier-legal` 291, `verifier-postes` 272, `verifier-lectures` 185,
`verifier-tarifs` 179, relevés à `e1338f0`), le linter à 32, les paquets iOS
et Android lus (1 « Exported », 0 « Import stack », les phrases du 24/11
de `b919d13` dans les deux `.hbc`), puis reconstruits à `e1338f0`, la
documentation écrite : 1 « Exported », 0 « Import stack » chacun, et les
cinq phrases du 24/11, « pourront » compris, dans les deux `.hbc` (cherchées
en UTF-16, comme le stocke Hermes). `mesure-devis` au
navigateur, en démonstration :
**1 157 mesures, 0 en échec** au passage complet de la construction, puis
ses sections 2b-6 seules : 97 après la relecture, **110** après les phrases
du 24/11.

Les bancs : à la construction, **111 sabotages**, 102 refusés par la
vérification visée, 4 par une autre, **5 trous** (S27, S44, S44c, C4,
X37), fermés par « combler » avec trois trous partiels (S9b, X26, S31) :
ses 23 sabotages, 23 refusés. La relecture unique (droit, base, écran,
contrôles, un contradicteur par angle) : **35 constats** (11, 4, 7, 13),
aucun réfuté entier, **trois graves** (DROIT6-1, DROIT6-5, ÉCRAN-1),
corrigés dans `c3e3801` ; ses corrections, 37 sabotages, 37 refusés. Les
phrases du 24/11 : 20 sabotages, 20 refusés ; leur épreuve, 42 sabotages,
34 refusés, **8 trous** fermés par quatre vérifications, les 10 concernés
rejoués et refusés. « pourront » : l'ancienne phrase remise est refusée par
`verifier-emetteur`, et les 56 contrôles passent.

#### La migration

Construite par un script qui PREND chaque morceau dans le `schema.sql` de
`c3e3801` (md5 `19f3bbab233ac03f9d14c4ee97674039`, identique à celui de
`e1338f0`), l'imitation de la vraie base étant `c753b2a` (md5
`0a9599698954c1cbdc99abcdf88d28c1`, identique octet pour octet à
`66b2e9b`, d'où 2b-5 avait été construite) : les 59 ordres que la cible
ajoute ou change, comparés ordre par ordre ; les cinq retirés en sont les
anciennes versions ; les quatorze `drop … if exists` ne partent pas, leurs
douze contraintes et leurs deux politiques posées SOUS CONDITION
(`pg_constraint`, nom ET table ; `pg_policies`) dans des blocs `do` ; le
`revoke` de 49.7 et ses six `grant` rejoués ; le balayage de la section 43
en dernier dans chaque partie. Aucun ordre qui commence par `drop`,
`delete` ou `truncate`, aucune barre oblique inverse, aucun `default` sur
une colonne de `devis`, `set local lock_timeout = '5s'` en tête de chaque
partie, aucun rattrapage.

| partie | ce qu'elle porte | texte | forme gardée |
|---|---|---|---|
| 1 | les deux tables (index, RLS, neuf contraintes, deux fonctions et leurs déclencheurs, deux politiques, les `revoke`, les commentaires), puis le balayage | 11 771 o, md5 `e5c29e8a648a2b9e137631f9303028c9` | 12 239 o |
| 2 | la garde d'ordre ; les quatre colonnes et leurs commentaires ; leurs trois contraintes ; 49.7 ; `motifs_refus_remise` ; `mes_donnees()` ; le balayage et le `revoke` de `recalcule_chantier` | 50 282 o, md5 `276ce8a4620cfcb1e4c034ee80cb437d` | 50 750 o |

Simulée deux fois sur une imitation avec données : l'empreinte d'une base
neuve au schéma de `c3e3801`, identique (étroite 398 lignes, large 1 468,
l'ordre physique des colonnes, et `pg_dump --schema-only`) ; avant → après,
52 lignes logiques changent (50 ajoutées, 2 changées : `motifs_refus_remise`
→ `dfb2f516…`, `mes_donnees` → `fa981eb8…`) et rien d'autre ; aucune ligne
réécrite, dans aucune table d'aucun schéma ; les essais identiques. La
garde a refusé 13 sabotages sans rien appliquer, la garde d'ordre la partie
2 envoyée seule ; les trois contre-épreuves (un `default false`, le
`revoke` à `anon` retiré, un `grant truncate` après le `revoke`, md5
recalculés) passent la garde, et le relevé après les voit. Un second regard
indépendant (son découpeur, sa propre empreinte large de 1 639 lignes, ses
données : sept devis aux réponses variées) a refait la preuve : aucun écart
bloquant.

**Appliquée le 24/11/2026**, avec l'accord du propriétaire (« Oui, Opus est
fermé »), en DEUX appels gardés : `lot_2b_6_partie_1_labels_sous_traitants`
à 21 h 40 (heure de Paris, version `20261124204021` en UTC), puis
`lot_2b_6_partie_2_energie_du_devis` à 21 h 44 (version `20261124204401`).
**Aucun appel MAINTAIN.** Relevé AVANT, par le connecteur de lecture :
toutes les valeurs attendues ; PostgreSQL 17 (170011) ; aucun `m` chez
`anon` ni `authenticated` dans les droits par défaut de `postgres` ; 3 devis,
11 lignes, 4 ventilations, 1 lieu ; `devis_qui_gagneront_le_rang_14 = 3` ;
juste avant chaque partie, 0 requête active, 0 transaction ouverte,
0 session illisible, un rôle qui voit toutes les sessions. ENTRE-DEUX :
49 tables et 123 fonctions dans `public` (47 et 121 avant), les deux tables
présentes, tout le reste identique. APRÈS : identique à la simulation, au
caractère près — les droits des deux tables en valeur absolue, sans entrée
`anon` ; 9 et 9 colonnes, 6 et 7 contraintes validées ; deux fonctions
`security invoker` exécutables par `postgres` et `service_role` seuls ; 48
colonnes et 29 contraintes `check` sur `devis`, 0 défaut, 0 valeur manquante
posée ; aucune fonction de déclencheur appelable par `anon` ou
`authenticated` ; `devis_avec_le_rang_14 = 3`. Le relevé complémentaire,
avant et après : les empreintes `id:xmin`, les `relfilenode`, les maxima de
`modifie_le` et de `generation`, les droits de table et les droits de colonne
hors énergie, IDENTIQUES — aucune ligne réécrite. Les conseillers de sécurité
et de performance de Supabase : aucune alerte sur les deux tables ni sur
`motifs_refus_remise` ; les alertes restantes sont les anciennes.

**Ce que le propriétaire verra** : ses trois brouillons gagnent le point
« Dites quels travaux d’énergie de la liste ce devis comporte, ou « Aucun de
ces travaux »… » (« Par prudence ») — la liste naît vide. Un appui sur
« Aucun de ces travaux » l'éteint, devis par devis, ou la carte remplie.
Entre la migration et `git pull`, l'application d'avant montre ce point sans
bouton (lu dans le code de `c753b2a`, pas vu à l'écran) : rien ne casse,
rien ne se perd.

**Les avertissements des commits `45f80bc`, `c3e3801` et `b919d13` (« NE PAS
FAIRE `git pull` AVANT LA MIGRATION 2b-6 ») ne valent plus** : `git pull`,
puis `npx expo start -c` ; aucun module natif. Ce que ces messages disent
qu'un `git pull` avant la migration aurait cassé — « « Mon entreprise » et
la saisie d'un devis ne se chargent plus » (`45f80bc`), « cette version ne
peut pas lire « Mon entreprise » ni la saisie d'un devis » (`c3e3801`) —
est **DÉDUIT, pas mesuré** (`b919d13` le dit lui-même) ; et le code le
contredit en partie : une table absente rend ses listes « non lues »
(`tableAbsente`, `api.js`) sans faire tomber la lecture (S31,
`verifier-postes`). Ce qui aurait échoué, c'est l'écriture des quatre
colonnes, et celle d'un signe de qualité ou d'un sous-traitant dans une
table absente (déduit). Un message de commit ne se récrit pas ; c'est ici
qu'on le dit.

#### Essayé sur la vraie base

Le 24/11, de 21 h 52 à 22 h 05 environ (heure de Paris : le journal porte
la création des comptes à 20 h 52 UTC et le ménage à 21 h 04 UTC), par le
chemin de l'application (curl, la clé publiable et le jeton de chaque
compte) : deux artisans jetables à Brest, un plaquiste A et un électricien
B, inscrits sur les deux preuves SIRET d'essai déjà en base (SIRET
fictifs), un particulier P ; le régime réel déclaré avant le premier poste ;
chaque écriture de devis portant un numéro en millisecondes ; le miroir
lancé à l'heure de Paris — **235 vérifications justes, 0 en échec,
677 requêtes, aucune reprise**, aucun OP015 ni OP016, aucun jeton dans les
journaux, `enregistrer_vues` jamais appelée :

| | résultat |
|---|---|
| les deux tables et les quatre colonnes lues par l'API juste après la migration | 200 ×3 : ni PGRST205, ni 42P01, ni 42703 |
| à chaque pas, la liste de la base contre `motifsDeRemise`, nourri de ce que l'application relit | **46 comparaisons, identiques** (le script le dit ; le journal ne garde que son booléen) |
| D1 complet pour les rangs 1 à 13, travaux pas dits | seul motif du devis : `devis_energie`, rang 14, « Par prudence », la phrase exacte (188 caractères) |
| `{aucun}` · `{chaudiere}`, rien d'autre | rien · `devis_energie_mentions`, « La loi » (187 caractères) |
| un signe sans certificat, puis la déclaration | **le point RESTE** |
| une vraie PDF dans `documents`, jointe (chemin suivi d'une espace) | le chemin rangé rogné ; le point part ; B ne lit pas le fichier |
| la fin du signe à hier, la déclaration encore là · déclaration retirée · fin au jour de Paris | rien (la déclaration reprend effet) · le point revient · rien |
| un travail non couvert déclaré, puis un autre travail coché | rien, puis le point revient |
| un second signe rangé, puis retiré | rien, puis le point revient |
| le photovoltaïque seul, sous-traitance « Non » | `devis_energie_mentions_prudence` (194 caractères) |
| sous-traitance « Oui » sans choix · un sous-traitant au label pas dit · « Oui » sans justificatif | `devis_energie_mentions` ×3 ; « Non », ou le justificatif joint : rien |
| son SIRET « 000 480 090 00013 », des blancs, une date de 2001 | rangé `00048009000013`, nom rogné, champs du label effacés (label pas dit), `created_at` posé par la base |
| la date de son label à hier · `[SA1, SA1]` · un incomplet parmi deux | le point · rien (compté une fois) · le point |
| le sous-traitant de B, seul, dans le devis de A · un identifiant inventé | accepté (204), **jamais compté** · jamais compté |
| un sous-traitant choisi, puis retiré · puis « Non » | le point revient, l'identifiant reste orphelin · le point se tait |
| une association · travaux pas dits | `devis_energie_mentions_prudence` · `devis_energie` |
| « pour son entreprise » · hors de son activité principale | rien au rang 14 |
| « à quel titre » vidé | `devis_pour_qui` au rang 1 et `devis_energie_mentions_prudence` au rang 14 |
| 12 écritures fautives du devis, 27 sur les deux tables | **400 · 23514**, chacune sous le nom de sa contrainte ; l'horloge, `modifie_le` et les colonnes, ou la liste de A, identiques avant et après |
| les bornes : dix-neuf travaux, dix sous-traitants | acceptées |
| B lit · modifie · supprime les signes et les sous-traitants de A | `[]` ×4 · 204 et **0 ligne** ×4 ; au nom de A : **403 · 42501** |
| B écrit les colonnes du devis de A · demande sa liste | 204 et 0 ligne · **400 OP027** |
| P (particulier) lit · range un signe | `[]` · **403** ; un visiteur : **401 · 42501** ×6 |
| un signe et un sous-traitant renvoyés en modification avec une date de 2001 | l'ancienne date gardée |
| les totaux, relus 7 fois | identiques à la référence : les colonnes sont hors des totaux |
| l'export de A · de B · de P | ses signes et ses sous-traitants, dans l'ordre de l'écran, et les quatre colonnes dans `devis_emis` · les siens seuls · les deux clés, vides |

Ménage par le chemin de l'application (`preparer_suppression_compte`, puis
`/functions/v1/compte`, qui dit avoir retiré les deux PDF de `documents`) ;
la reconnexion est refusée pour les trois. Relevé ensuite par sa forme, en
lecture seule, vers 22 h 10 : aucune ligne aux identifiants de l'essai, 0
compte `@exemple-opus.test`, 0 signe de qualité et 0 sous-traitant dans
toute la base, 0 objet sous leurs dossiers du stockage, les deux SIREN
d'essai non réservés ; base revenue à 14 comptes, 8 fiches pro,
21 publications, 3 devis, 11 lignes, 4 ventilations, 1 lieu ; les empreintes
`id:xmin` des devis, des lignes et des fiches pro, et les maxima de
`modifie_le` et de `generation` des devis, **identiques au relevé d'avant la
migration** : les brouillons du propriétaire n'ont pas été touchés. Les deux
preuves SIRET d'essai restent : elles expirent d'elles-mêmes, le connecteur
refuse un `delete`.

Le compte rendu a été contrôlé par un second agent contre le journal :
**fidèle**, mais l'égalité « au caractère près » des 46 comparaisons,
l'« état du travail », plusieurs heures, le numéro croissant de chaque
écriture (tenu par le code du script, et indirectement par l'absence
d'OP015 et d'OP016) et le retrait réel des fichiers n'y sont pas portés
(le retrait, depuis, l'est par le relevé de l'orchestrateur) ; et
le refus de « vingt éléments » ne prouve pas la borne de 19 travaux, puisque
`aucun` y est mêlé à d'autres clés (l'acceptation à 19, elle, est dans le
journal).

#### PAS ENCORE ESSAYÉ SUR L'IPHONE

À la date du 24/11 au soir, rien de 2b-6 n'a été vu sur un téléphone : les
huit questions du cahier (§7) sont dans `docs/A-FAIRE.md`, « Après l'étape
2b-6 ».

#### Ce qui n'a PAS été vérifié

- **rien sur l'iPhone** : la carte et ses dix-neuf cases au pouce à 320
  points, « Aucun de ces travaux » visible à l'ouverture, la rangée qui ne
  saute pas, la case sous le bon travail, les deux formulaires (le
  calendrier et ses flèches « année », « Joindre le certificat » par la
  Photothèque, l'Appareil photo et Fichiers, le pavé numérique du SIRET, une
  clé fausse refusée), les portes vers « Mon entreprise » et le retour,
  VoiceOver (« coché » ou « checked », le nom des cases, l'annonce de
  « Aucun », la phrase du plafond, le second appui de « Retirer », qui ne
  s'annonce pas), Yoga, Hermes ;
- **aucun écran sur la vraie base** : tout l'essai passe par `curl` ; la
  file d'écriture n'a pas tourné (ses requêtes reproduites à la main), et la
  PDF a été envoyée par `curl`, pas par `envoyerFichier` ;
- **`mesure-devis` ne mesure pas les deux formulaires de « Mon
  entreprise »** (SIRET à clé fausse, flèches « année », certificat,
  « Non » qui annonce le retrait) : mesurés à part pendant la construction
  (48 justes), hors du dépôt, pas rejouables ;
- **un seul fuseau** : un téléphone hors de l'heure de Paris, et le passage
  de minuit entre deux lectures ;
- **la seule barrière d'un appel `security definer`** (le filtre `pro_id`
  du rang 14 quand 2c l'appellera) : prouvée en local seulement, par le
  cas 27 de l'essai 49-remise et le cas 34 de l'essai 46 (l'export) ;
- sur la vraie base : un tableau à deux dimensions ou de borne basse autre
  que 1, un doublon dans `energie_travaux` ou `energie_sans_label`, une date
  `'infinity'`, l'ordre des sous-traitants dans le devis, un sous-traitant
  dont le label couvre AUTRE CHOSE que les travaux du devis (la règle ne
  les compare pas, à dessein), le chemin du justificatif suivi d'une espace
  (seulement celui du certificat), la borne de 19 travaux isolée, le régime
  franchise, un devis venu d'une demande ou d'une urgence, l'avis du label
  (calculé au téléphone) ;
- PostgreSQL 17 pour les verrous (mesurés en 16 seulement) ;
- **le passage complet de `mesure-devis` après la relecture** (seulement
  ses sections 2b-6), **le banc complet après les corrections** (seulement
  leurs sabotages), et, après « pourront », rien d'autre que les 56
  contrôles, un sabotage et les deux paquets reconstruits : `mesure-devis`
  n'a pas tourné ;
- la lecture qu'un juriste ferait des phrases de droit (J37 à J48, J61 à
  J75).

La suite : `docs/A-FAIRE.md`, « Après l'étape 2b-6 — ce qui reste » ;
`docs/PLAN-DEVIS.md` 10.24.

### Les essais SQL tournent tout seuls — étape 2c-E (26/11/2026)

`scripts/jouer-essais-sql.mjs` (`npm run essais-sql`), un oracle par essai
dans `supabase/essais-attendus/`, `scripts/verifier-juge-sql.mjs`, le job
`essais-sql` de `.github/workflows/verifier.yml`, et un délai par contrôle
dans `scripts/verifier.mjs`. Commits `caa30e5` (la construction) et
`4f52007` (la relecture et ses corrections) — **sur la branche, ce sont
`be8ae03` et `f05bef8`** : les mêmes changements, rejoués après le commit A
de 2c-0 (mesuré : `git diff caa30e5^ caa30e5` et `git diff be8ae03^
be8ae03` rendent les mêmes 39 fichiers ; `caa30e5` et `4f52007` ne sont
sur aucune branche) ; le cahier (v1, sa critique, la v2) est dans le
dossier de travail de la session, pas dans le dépôt.
**Rien ne change dans `schema.sql` ni dans l'application** : c'est un outil.

Jusqu'ici, les fichiers `supabase/essais-*.sql` ne tournaient qu'à la main,
jugés contre « un relevé d'avant » que personne ne gardait. Ce que ça a
coûté est écrit plus haut : sept fichiers d'essais cassés pendant deux jours
par le verrou d'une autre section (15-17/10), une garde neutralisée qui
laissait l'essai 49-rattrapage à 2 erreurs au lieu de 4 sans un seul `f`
(lot 2a). **Et à partir de 2c-3, un devis remis sera FIGÉ** : une régression
de la base y deviendrait définitive.

#### Ce qui est construit

- **`npm run essais-sql`**, sans dépendance, environ 2 min 20 s :
  - il crée SA grappe PostgreSQL 16 à chaque passage (`initdb` dans un
    dossier temporaire, une socket privée, aucun port, aucun mot de passe ;
    lancé en root, le serveur tourne sous « postgres »), impose et RELIT ses
    réglages (UTC, `C.UTF-8`, ISO…), imprime les versions de PostgreSQL,
    d'ICU et de la glibc, et détruit la grappe à la fin ;
  - il sonde le prélude, puis rejoue `schema.sql` DEUX fois ;
  - une LISTE FERMÉE, comparée au disque : 33 essais (dont le rattrapage du
    lot T, rejoué en douze étapes sur le schéma de `d0560e8`), quatre
    procédures à deux sessions (la concurrence avec et sans témoin, la
    requête tardive OP015, le plafond par demande OP017) et la parité de
    `cas-remise.json` (237 cas) : 38 entrées.
    `essais-section-49-temoin.sql` reste dehors, avec sa raison : c'est
    l'outil de ces procédures ;
  - chaque essai, sur un clone neuf du modèle, est jugé par son ORACLE,
    engendré par `--figer` et jamais écrit à la main : ses erreurs, chacune
    rattachée à son cas par son message ENTIER ; ses cellules
    `…_attendu_<valeur>` ; sa sortie ENTIÈRE, normalisée (les UUID tirés au
    hasard, les dates que la base pose près du passage) ; le compte
    d'erreurs que l'essai annonce lui-même ; les « (attendu : …) » de ses
    titres.
- **Ses codes** : 0, tout ce qui a été joué rend ce qu'il rendait ; 1, un
  essai ne le rend plus, ou la liste, le prélude, le schéma ; 2, la machine
  (pas de PostgreSQL 16, clone superficiel, mauvais réglage). **Sous CI, le
  passage est complet** : un nom d'essai est refusé, et un passage qui n'a
  pas joué toutes les entrées rend 1.
- **Ses options** : des noms d'essais, à la main (le bilan dit « ce n'est
  PAS le passage complet ») ; `--sorties <dossier>` ; `--figer <nom>…`, qui
  refuse en CI, sur une valeur fausse, sur deux modèles qui diffèrent, sur
  une date qu'il ne sait pas expliquer, et sur un essai qui perd TOUS ses
  refus, ses valeurs ou ses cas (sauf `--accepter-la-perte`) ;
  `--figer --oracle`, quand la façon de juger change (sa version est écrite
  dans chaque oracle, et il refuse si le SENS d'un seul change) ;
  `--comme-github`, un clone propre de `HEAD`, sans `node_modules`,
  `CI=true` : la commande à lancer après le commit, avant l'envoi.
- **Hors de `npm run verifier`** : son nom ne commence pas par `verifier-`.
  `npm run verifier` doit passer partout, sans base, et il ne joue toujours
  aucun SQL.
- **Un job GitHub à part, `essais-sql`** (`ubuntu-24.04`, `fetch-depth: 0`
  pour lire `d0560e8`, Node 22, le PostgreSQL 16 de l'image installé s'il
  manque, les sorties brutes gardées en artefact si un essai rougit). Le job
  `verifier` ne change pas. **Aucun service Docker `postgres:16`**,
  contrairement à la consigne de départ : ce serait une Debian (une autre
  glibc, un autre ICU) que ce conteneur ne peut pas lancer, donc qu'on
  pousserait sans l'avoir jouée. Le job lance le même script, qui y fait
  exactement ce qu'il fait ici.
- **`verifier-atelier`** tient la liste (chaque fichier qui ressemble à un
  essai est rangé, chacun a son oracle à la bonne version, le nombre
  d'entrées est figé), la commande npm EXACTE, et le job, comparé ENTIER à
  sa forme figée.
- **`npm run verifier-juge-sql`** (le 57e contrôle, sans base) fait tourner
  les fonctions qui jugent sur une sortie psql figée, puis abîmée d'une
  chose à la fois, et lance le vrai script sans base.
- **`scripts/verifier.mjs`** : un délai de 300 s par contrôle (le plus long,
  `verifier-atelier`, en prend environ 33), le GROUPE de processus arrêté,
  compté « N'A PAS PU SE LANCER ». Un contrôle qui boucle ne bloque plus
  tous les suivants.

#### Ce qu'il ne faut pas redécouvrir

> **Une normalisation qui efface ce que l'essai ÉCRIT efface ce qu'il
> JUGE.** La première version de l'oracle réduisait à `<jour>` toute date à
> deux ANS du passage, y compris « 2026-10-15 » (la version des conditions
> que l'essai 45 envoie) et « 30/10/2026 » dans des titres. Deux défauts,
> mesurés : le 01/01/2029, cinq essais (45, 47, 49, 51c,
> suppression-compte) auraient rougi sur un dépôt immobile, et GitHub aurait
> envoyé un « Run failed » à chaque envoi ; et dès aujourd'hui, une version
> des conditions rendue au lendemain restait VERTE à l'essai 45. Désormais,
> une date écrite telle quelle dans l'essai (ou dans un fichier qu'il lit
> par `cat`) n'est jamais normalisée ; celles de la base ne le sont qu'à
> deux JOURS du passage ; et `--figer` refuse une date qui n'est ni l'une ni
> l'autre.

- **Une épreuve d'horloge se fait au-delà de la fenêtre qu'elle éprouve.**
  Le constructeur avait avancé l'horloge de 400 jours : fin 2027, encore à
  l'intérieur des deux ans. C'est une horloge posée en janvier 2029, par la
  relecture, qui a montré le défaut ; depuis, on éprouve à +3 et +10 ans.
- **La protection a son revers** (relevé par la vérification) : une date
  AAAA-MM-JJ écrite n'importe où dans l'essai, un commentaire compris,
  protège aussi les horodatages que la base pose CE jour-là. Une date FUTURE
  écrite dans un essai le ferait rougir le jour venu, et ce jour-là
  seulement. **On n'écrit dans un essai que des dates passées, ou
  lointaines comme 2099.**

> **Un contrôle de CI qui vérifie la PRÉSENCE d'un mot ne garde rien.** Le
> premier `verifier-atelier` cherchait « npm run essais-sql » et
> « fetch-depth: 0 » dans le job. Cinq retouches posées une à une — `|| true`,
> `continue-on-error: true`, `if: false` sur le job, `run: echo npm run
> essais-sql`, un seul essai nommé — le laissaient vert, `npm run verifier`
> aussi, et GitHub serait resté vert avec des essais cassés. Il compare
> désormais le job ENTIER à sa forme figée, et la commande npm EXACTE.
> C'est la famille « une syntaxe au lieu d'une propriété », encore. Une
> route reste ouverte, hors de ces deux fichiers : un `.npmrc` commité avec
> `script-shell=/bin/true` neutralise `npm run` partout, et rien ne le
> refuse (`docs/A-FAIRE.md`).

> **Le juge doit s'éprouver lui-même, à chaque passage.** Les 47 sabotages
> du constructeur avaient été joués une fois, dans son dossier de travail.
> La relecture a changé `return 1` en `return 0` dans le bilan : le script
> imprimait « ✘ 1 essai(s) sur 1 ne rendent plus… » ET rendait 0 (l'étape
> GitHub serait passée), et `npm run verifier` restait vert. **Un contrôle
> qui écrit « ✘ » et rend 0 est pire qu'un contrôle qui plante** : on lit
> son code, et son code ment. D'où `verifier-juge-sql` ; la vérification
> l'a éprouvé (ce défaut remis dans le bilan, `npm run verifier` rougit).
> **Mais pas partout** : le décompte des rouges dans la boucle du script
> (`if (pbs.length) rouges += 1;` et ses huit voisins, `--figer` compris)
> n'est tenu par rien. Remis à `+= 0`, chaque essai cassé affiche ✘, le
> bilan dit ✔, le code vaut 0, et `npm run verifier` reste vert
> (`docs/A-FAIRE.md`).

- **Une grappe PARTAGÉE ment.** Elle garde les rôles et leurs attributs
  d'un passage à l'autre : mesuré par la critique du cahier, un prélude qui
  perdait `bypassrls` donnait 0 rouge sur la grappe du conteneur et 5 sur
  une grappe neuve. D'où une grappe neuve à chaque passage.
- **Une copie de banc se fait par `git clone`.** Le fichier `.git` d'un
  worktree n'est qu'un renvoi : copié par `tar` ou `rsync`, il partage
  l'INDEX et le HEAD du dépôt de travail. Un `git rm` lancé dans une copie a
  posé une suppression dans cet index (défaite aussitôt) ; un commit fait
  sans chemins l'aurait emportée.

> **On ne signale que ce qu'on a lancé soi-même.** Pendant la relecture, le
> 26/11 vers 05 h 10 (heure de Paris), un relecteur a choisi un processus
> par `pgrep -f "node scripts/verifier.mjs" | head -1` : c'était le
> `npm run verifier` d'un AUTRE agent, qui travaillait dans une copie
> voisine. Il lui a envoyé SIGHUP puis SIGKILL : ce passage est mort
> (code 129), et l'un de ses contrôles a survécu, orphelin. Sans effet sur
> les verdicts (l'autre agent a relancé : 56 sur 56), mais **jamais
> `pkill -f` ni `pgrep -f … | kill`** : on relève le numéro de ce qu'on
> lance, on l'arrête par ce numéro, et on vérifie son dossier courant avant.
> C'est la leçon de `pkill -f "expo start"` (lot P), qui avait tué son
> propre terminal, vue cette fois de l'autre côté.

#### Vérifié, et comment

- **à la construction** (`caa30e5`) : 38 entrées sur 38, environ 2 min 15 s ;
  la forme du job rejouée depuis un clone propre, sous le compte `postgres`
  (non root, comme sur GitHub), `CI=true`, les étapes `run:` du YAML jouées
  telles quelles : code 0 ; un banc de 47 sabotages, les 47 refusés ;
- **après la relecture** (`4f52007`) : 38 sur 38 en 141 s ; `--comme-github`
  en 145 s ; un clone propre sous `postgres`, `CI=true`, en 139 s ; sous
  libfaketime (le serveur ET le client), +3 ans, +10 ans et le passage du
  31/12/2028 au 01/01/2029 : code 0 ; `--figer --oracle` rejoué : aucun
  fichier changé ; les 57 contrôles ; le linter à 32 ; un banc de
  79 sabotages, les 79 refusés par la vérification visée ;
- **par une vérification indépendante**, sur une copie de `4f52007` : le
  passage complet et `--comme-github`, code 0 ; sous libfaketime, +3 ans,
  +10 ans et le passage du 31/12/2030 au 01/01/2031 : code 0 ;
  `--figer --oracle` lancé à cheval sur le 29/02/2028 et le 01/03/2028 : les
  34 oracles réécrits, aucune ligne changée ; les sabotages des dates (la
  version des conditions rendue au lendemain ou à la veille, un titre
  changé) rougissent ; un nom d'essai sous CI est refusé ;
  `npm run verifier` : 57 contrôles en 96 s, et rouge quand on remet au
  bilan le `code: 0` d'un essai rouge.

> **Un passage à −3 ans n'est PAS vert, et c'est la BASE.** Les essais 31,
> 45 et 51c rougissent : `version_cgu_ou_null` refuse une version des
> conditions datée après demain, et en 2023 les versions de 2026 que ces
> essais envoient sont « du futur ». Contre-épreuve, sur une copie sans
> cette garde : il ne reste que le cas I5 de 51c, qui l'éprouve. Rien à
> corriger : le passé ne revient pas.

Deux inexactitudes de message, sans effet : `4f52007` compte 23 constats,
la relecture en a rendu 22 (13 par le banc, 9 par la lecture, tous
confirmés par leur contradicteur) ; et il dit qu'une version des conditions
rendue au lendemain est vue « par l'essai 45 SEUL » : l'essai 51c la voit
aussi (mesuré par la vérification). Un message de commit ne se récrit pas ;
c'est ici qu'on le dit.

#### Ce qui n'a PAS été vérifié

- ~~**le premier passage sur la machine de GitHub** : rien n'est encore
  envoyé~~ — **joué depuis, et vert** (relevé le 26/11 au soir par
  `gh run view`) : le 26/11 à 07 h 39 UTC, à l'envoi de `9eb38e1`, le job
  `essais-sql` a rendu « ✔ Les 38 essais rendent ce qu'ils rendaient » en
  2 min 25 s, sur **PostgreSQL 16.16** (16.15 ici), ICU des collations
  153.121, glibc 2.39, Node 22 ; puis de nouveau vert à l'envoi de
  `2a1929a` (20 h 15 UTC). La mineure diffère, et rien n'a bougé. Un rouge
  de machine rendrait le code 2, et le journal imprime d'abord ces trois
  versions : c'est la première chose à comparer. **Un rouge envoie un
  e-mail « Run failed » au propriétaire** ; le job tourne à chaque envoi ET
  à chaque pull request (les passages relevés sont tous des envois) ;
- PostgreSQL 17, celui de la vraie base : tout est joué sur la 16 ;
- **des régressions RÉELLES passent encore au vert**, faute d'un cas qui
  les éprouve : une fonction `security definer` rendue à `anon` (C6),
  l'horodatage du journal d'administration remis à `now()` (C5), la colonne
  « horaire » d'OP012 (C7), trois autres que seuls des contrôles de texte
  voient (C12). C5 et C6 sont à fermer avant 2c-3 ;
- une interruption : Ctrl+C n'arrête que l'essai en cours, et un SIGHUP (le
  terminal fermé) laisse la grappe et son serveur dans `/tmp` (M3) ;
- `npm run verifier-juge-sql` sous Windows : lu, pas mesuré (un lien
  symbolique de dossier et l'`import` d'un chemin absolu y échoueraient) ;
- un espace en FIN de cellule, qui reste invisible dans la sortie
  normalisée.

La suite : `docs/A-FAIRE.md`, « Après l'étape 2c-E — ce qui reste », et
§2.3 ; `docs/PLAN-DEVIS.md` 10.26.

### La reconstruction de l'application — étape 2c-0 (26/11/2026)

`app.json`, `app.config.js` (nouveau), `eas.json`, `package.json` et son
verrou, `assets/icon-dev.png` et les deux icônes Android d'Opus Dev,
`assets/splash-icon.png`, `App.js`, `src/components/Ouverture.js`,
`scripts/verifier-imports.mjs` (la garde des enveloppes),
`scripts/verifier-demarrage.mjs` (nouveau, `npm run verifier-demarrage`).
Commits `b41a46b` (le commit A, AVANT la construction) et `2a1929a` (le
commit B, APRÈS la réinstallation) ; entre les deux, les trois commits de
2c-E (`be8ae03`, `f05bef8`, `9eb38e1`) et `545d003` (deux décisions du
26/11). Le cahier (v1, ses deux critiques, la v2) et les
journaux sont dans le dossier de travail de la session, pas dans le dépôt.
**Aucun écran nouveau** : les modules du PDF, de l'aperçu, du partage et de
la connexion sont seulement INSTALLÉS dans l'application. C'est la première
étape de 2c (`docs/PLAN-DEVIS.md` 10.25 et 10.27).

> **Pourquoi une étape à elle seule.** Un module natif n'existe sur le
> téléphone qu'après une construction et une réinstallation, et un `import`
> d'un module absent fait planter l'application au démarrage. 2c a besoin
> de trois modules (le PDF, son aperçu dans Opus, le partage de plusieurs
> fichiers), le lot de la connexion de quatre : les mettre TOUS dans UNE
> construction, avant d'écrire une ligne qui s'en sert, coûte une
> construction au lieu de trois.

#### Ce que la reconstruction a mis dans l'application

| quoi | comment | pour qui |
|---|---|---|
| fabriquer un PDF | `expo-print` | 2c-1 |
| le montrer dans Opus, sans bouton pour l'envoyer | `react-native-webview` 13.16.1 exactement | 2c-1 |
| plusieurs fichiers en une seule feuille de partage | `react-native-share` 12.3.1 exactement — **absent de la liste d'Expo pour le SDK 57** : il a compilé (la construction a réussi), il n'a jamais tourné | 2c-4 |
| le logo au démarrage | `expo-splash-screen`, son greffon AVEC ses options (le dessin du logo sur fond transparent, 288 points, l'orange `#E85C1F`, aucune option `dark`) ; la clé `splash` du haut d'`app.json`, que le SDK 57 ne lit plus, retirée | tout de suite |
| « Se connecter avec Google » (par le navigateur) et « avec Apple », le hasard sûr et l'empreinte, l'identité de l'application qui tourne | `expo-web-browser` ; `expo-apple-authentication` et `ios.usesAppleSignIn` ; `expo-crypto` ; `expo-application` (déclaré, il était déjà dans le verrou) | le lot de la connexion |
| le lien qui rouvre Opus | `"scheme": "com.opusproject.app"` ; Opus Dev reçoit `com.opusproject.app.dev` | la connexion, « mot de passe oublié » |
| les domaines associés | `applinks:opus-project.com`, `applinks:www.opus-project.com`, `webcredentials:opus-project.com`, dans la configuration des deux applications (mesuré par l'introspection) ; seule Opus Dev est construite ; rien n'est encore hébergé sur le domaine | les futurs QR, la page publique du pro |
| l'application en français pour iOS | `ios.infoPlist` : `CFBundleDevelopmentRegion: "fr"`, `CFBundleLocalizations: ["fr"]` | tout de suite |
| quatre textes d'autorisation en français | photos, appareil photo, micro, enregistrer dans Photos — **validés tels quels par le propriétaire le 26/11** ; un cinquième, le réseau local, pour Opus Dev seul | tout de suite |
| le nom « Opus » sous l'icône | `"name": "Opus"` ; `slug`, `projectId` et `com.opusproject.app` inchangés | une future « preview » |
| « Opus Dev », l'application de test À CÔTÉ | `app.config.js`, quand `APP_VARIANT` vaut `development` — et seul le profil `development` d'`eas.json` la pose | tout de suite |
| les mises à jour en attente du SDK 57 | `expo` ~57.0.34, `expo-dev-client`, `expo-notifications`, `expo-image-manipulator`, `expo-image-picker` ; **pas de SDK 58** | — |

Puis le commit B, sans nouvelle construction : `App.js` appelle
`SplashScreen.preventAutoHideAsync()` au niveau du FICHIER (dans un
composant, l'ordre arriverait trop tard) ; `Ouverture.js` pose, par-dessus
les barrières fermées, une « plaque » orange plein écran qui redessine au
point près l'écran du téléphone — la même image, en 288 × 288, au centre de
l'écran ENTIER — et retire l'écran du téléphone quand l'image de la plaque
est chargée, avec deux filets (3 s, et la fin de l'ouverture : un doigt
peut passer l'ouverture avant que l'image ne charge). `verifier-demarrage`
tient l'écran du téléphone et sa copie ensemble : si la largeur ou l'image
divergent entre `app.json` et `Ouverture.js`, le logo saute au passage.
(Le message du commit B dit la plaque « posée sous les barrières » : elle
vient APRÈS elles dans le rendu, donc PAR-DESSUS — c'est ce que vérifie
`verifier-demarrage`. Un message de commit ne se récrit pas ; c'est ici
qu'on le dit.)

> **Sur l'iPhone, la plaque n'était PAS plein écran jusqu'au 27/11/2026**
> (simulé, jamais vu) : elle étalait `StyleSheet.absoluteFillObject`, que
> React Native 0.86 n'a pas. C'était une BANDE orange de 288 points sous le
> mot-symbole, et au retrait de l'écran du téléphone le logo sautait (de
> 39 points, ou de 217 si les polices n'étaient pas encore là). « Pas
> d'écran blanc », que le propriétaire a constaté, restait vrai. Et
> `verifier-demarrage` EXIGEAIT `absoluteFillObject` dans la plaque : il
> tenait le défaut. Corrigé par `55bdbcc` (la plaque et la place du logo en
> `absoluteFill`, et le contrôle qui refuse l'autre forme) ; pas encore revu
> sur l'iPhone, et ce passage se juge mieux dans une preview. Le relevé
> « au navigateur » du tableau plus bas reste juste : au navigateur, les deux
> formes posent la même chose.

#### Deux applications sur l'iPhone, et ce qui les distingue

| | Opus Dev | Opus |
|---|---|---|
| construite par | `eas build --platform ios --profile development` | `eas build --platform ios --profile preview` — **aucune au 26/11** |
| identifiant et lien | `com.opusproject.app.dev` | `com.opusproject.app` |
| icône | noire, le logo en orange, une pastille « DEV » (`assets/icon-dev.png`) | orange, le logo du propriétaire (`assets/icon.png`) |
| s'ouvre sur | le lanceur de développement (« Development servers »), puis le code que sert le PC | Opus directement, au code figé à la construction |
| répond au code QR de `npx expo start` | oui (`exp+opus-project`) | non (mesuré par `prebuild` à l'épreuve) |

> **Depuis le 26/11, installer l'une ne remplace plus l'autre.** C'est la
> réparation du défaut du 17/10, où une preview avait écrasé le build de
> développement sans prévenir. `app.config.js` ne change que l'IDENTITÉ —
> le nom, l'identifiant, l'icône, le lien, le texte du réseau local — et
> rend `app.json` tel quel pour tout le reste : mesuré à l'épreuve, les
> droits engendrés (notifications, Apple, domaines) sont identiques dans les
> deux.

> **Jamais `APP_VARIANT` sur le PC**, ni dans `.env` ni dans la fenêtre
> PowerShell : c'est `eas.json` qui la pose. Restée dans la fenêtre, elle
> fausserait une future preview — EAS préparerait chez Apple l'identité
> d'Opus Dev pendant que son serveur construirait Opus (déduit, lu dans
> `eas-cli`). `npx expo start` tourne sans elle, et c'est juste : le PC sert
> le même JavaScript aux deux applications.

#### La règle des enveloppes — `verifier-imports`

Cinq des modules nouveaux chargent leur code natif DÈS L'IMPORT
(`expo-print`, `react-native-webview`, `react-native-share`,
`expo-web-browser`, `expo-crypto` — lu dans leur code publié) : importés par
une version d'Opus dont l'application installée ne les contient pas, ils la
font planter au démarrage. Deux autres se taisent (`expo-splash-screen`,
`expo-apple-authentication`), mais la règle de l'ordre vaut pour eux.

> **Chacun des sept a sa liste de fichiers qui ont le droit de le charger —
> son « enveloppe » —, et une liste vide veut dire PERSONNE.** Ajouter un
> fichier à une liste est une DÉCISION, prise dans un commit qui part APRÈS
> la réinstallation. Au 26/11, une seule enveloppe est ouverte :
> `expo-splash-screen`, pour `App.js` et `Ouverture.js` (commit B). Les six
> autres sont vides : 2c-1 ouvrira celles d'`expo-print` et de
> `react-native-webview`, 2c-4 celle de `react-native-share`, le lot de la
> connexion les trois dernières.

> **Depuis le 27/11 (2c-1), quatre enveloppes sont ouvertes** :
> `expo-splash-screen` ; `expo-print` et `@cantoo/pdf-lib` pour
> `src/lib/devis-pdf.js` ; `react-native-webview` pour
> `src/components/AfficheurPdf.js`. `@cantoo/pdf-lib` est entré dans la liste
> avec 2c-1 alors qu'il n'est pas natif : son seul `require` doit rester
> celui, écrit dans un `try`, de `devis-pdf.js` (« L'aperçu du devis en pages
> A4 — étape 2c-1 »). Restent vides `react-native-share` (2c-4) et les trois
> de la connexion.

Elle lit `src/`, `App.js` et `index.js` par l'arbre syntaxique, sous toutes
les formes (`import`, `export … from`, `require`, `import()`, un
sous-chemin) ; un commentaire qui nomme un module ne la fait pas rougir.
Contre-épreuve du commit B : la liste d'`expo-splash-screen` remise à vide,
elle rougit (code 1) en nommant `App.js:27` et `Ouverture.js:56`. **Ses
limites** : un alias de `require` (`const r = require`) n'est pas suivi, et
`scripts/` n'est pas lu. `expo-application` n'est pas dans la liste, exprès :
il était déjà dans le verrou de la construction du 25/10 (l'importer ne
fait rien planter — déduit).

> **Et l'ancienne application n'existe plus** : depuis le 26/11 au soir, le
> seul Opus installé est Opus Dev, qui contient les huit modules. Le danger
> que la garde surveille revient avec le PROCHAIN module natif : installer,
> construire, réinstaller, PUIS ouvrir son enveloppe.

#### La règle pour le lot de la connexion — l'identité se lit côté natif

> **L'identité de l'application qui tourne se lit par `expo-application`**
> (`Application.applicationId`, gravé dans le binaire), et l'adresse de
> retour s'écrit `${Application.applicationId}://auth/callback` — toujours
> juste, puisque le lien de chaque application EST son identifiant.
> **Jamais** `Constants.expoConfig.scheme` ni
> `Constants.expoConfig.ios.bundleIdentifier`, jamais `Linking.createURL`,
> jamais `makeRedirectUri` : dans Opus Dev, ils décrivent la configuration
> que sert le PC, qui tourne sans `APP_VARIANT` — c'est-à-dire Opus. Une
> connexion lancée depuis Opus Dev reviendrait dans Opus.

Et tout réglage hors de l'application nomme LES DEUX identifiants : les
adresses de retour de Supabase, les « Client IDs » d'Apple dans Supabase,
le fichier `apple-app-site-association` (`docs/A-FAIRE.md`, « Après
l'étape 2c-0 »). « Mot de passe oublié » se fera par un CODE à 6 chiffres,
qui ne demande aucune pièce native (décision du 26/11).

#### La reconstruction du 26/11, par le propriétaire

Sur son PC Windows (`C:\dev\opus`, PowerShell), puis sur son iPhone, le soir
du 26/11 :

| étape | ce qui s'est passé |
|---|---|
| 0, avant `git pull` | une seule icône, « Opus-Project » ; `git status` propre ; `npx expo start --web` : **connexion à son compte au navigateur réussie**, sans mode démonstration — son mot de passe marche (Opus n'a pas de « mot de passe oublié », et Opus Dev, application neuve, demande de se reconnecter). L'ancienne application montrait une page blanche avec un pourcentage de chargement avant les barrières, et **son petit menu d'un champ (« Coller », « Sélectionner ») était EN ANGLAIS** |
| 1, le PC | Node v22.21.0 ; `eas-cli` 24.14.0 — EAS proposait 25.3.0 puis 27.11.0, **pas mis à jour, exprès** ; `eas whoami` : le compte de la ligne `owner` d'`app.json` ; `git pull` (jusqu'à `545d003`) ; `npm ci` : « 9 vulnerabilities (8 moderate, 1 high) », rien fait — c'est la règle ; `npx expo install --check` : « Dependencies are up to date » |
| 2, la construction | `eas build --platform ios --profile development`. **Premier essai échoué** : « Failed to register bundle identifier com.opusproject.app.dev » — Apple avait mis à jour le Apple Developer Program License Agreement ; accepté sur developer.apple.com/account, la même commande relancée. Second essai : les trois lignes attendues, lues (« Environment variables loaded … APP_VARIANT », « Bundle identifier registered com.opusproject.app.dev », « Synced capabilities: Enabled: Associated Domains, Sign In with Apple, Push Notifications ») ; le certificat de distribution existant réutilisé, un profil ad hoc neuf pour `com.opusproject.app.dev` avec son iPhone, la clé de notifications existante réutilisée ; construction réussie (schéma Xcode « OpusDev ») |
| 3, l'iPhone | installé par le code QR ; Opus Dev ouvert par son icône ; le lanceur (« Finding Dev Servers », en anglais : ce sont les textes du lanceur d'Expo, écrits en dur) ; il a touché « Done », l'accès au réseau local est accordé (le serveur a été trouvé, ce qui l'exige) ; `npx expo start -c` ; connexion à son compte principal, son Fil s'affiche |
| 4, les questions | ci-dessous |
| 6, après le commit B | `git pull`, `npx expo start -c`, Opus Dev fermé puis rouvert par son icône : **pas d'écran blanc** (« c'est fait, pas d'écran blanc ») ; le saut du logo n'a pas été nommé — jugé dans le build de développement, où le lanceur s'intercale |
| le soir du 26/11 | **l'ancienne application « Opus-Project » supprimée** (« j'ai supprimé l'ancienne », dans le même message que l'essai du commit B) ; le moment exact n'est pas confirmé |

Les questions, numérotées comme dans le cahier (§7). Elles se sont faites
sur la VRAIE base, avec son vrai compte, et chacune était écrite pour ne
rien laisser chez personne :

| question | sa réponse |
|---|---|
| 1. sous l'icône, « Opus Dev » ? l'icône noire avec la pastille « DEV » ? | oui |
| 2. au premier lancement, avant le lanceur | une page orange avec son logo : l'écran de démarrage du téléphone, venu du greffon (le commit B n'était pas encore là) |
| 3 et 4. le PC trouvé ; la connexion | oui (étape 3) |
| 5. le petit menu d'un champ | **en français** — il était en anglais dans l'ancienne |
| 6 et 7. la Photothèque (« Modifier mon profil » → « Choisir dans la galerie », puis retour SANS « Enregistrer ») | marche ; l'autorisation est en français |
| 6 et 8. l'appareil photo (« Publier » → « Prendre une photo », la croix de la vignette, retour SANS « Publier ») | marche ; en français, « Reprendre » / « Utiliser la photo » |
| 9. une pièce jointe à une vraie personne | **pas faite, exprès** : un message et sa pièce ne se retirent pas |
| 10. une assurance d'ESSAI ajoutée par l'appareil photo, changée par un PDF (Fichiers), puis retirée — jamais sa vraie décennale | tout fonctionne ; les deux fichiers d'essai restent dans son espace privé `documents` |
| 11. le Fil, une vidéo, le double appui | oui |
| 12. Découvrir, le glissement d'une page à l'autre | oui |
| 13. un brouillon de devis d'essai, créé puis supprimé | oui |
| 14. le clavier dans une conversation ; les vibrations | oui |
| 15. après le commit B : le logo, puis les barrières | pas d'écran blanc (« c'est fait, pas d'écran blanc ») ; le saut du logo n'a pas été nommé — dans Opus Dev (étape 6) |

#### Ce qu'il ne faut pas redécouvrir

> **Un contrat Apple mis à jour bloque la construction.** La ligne
> « Failed to register bundle identifier … » ne nomme pas le contrat, mais
> EAS affiche juste après, quand l'erreur d'Apple parle d'un accord à
> accepter, les messages de contrat d'Apple (ou « … agree to the latest
> Program License Agreement in your developer account »), puis l'erreur
> d'Apple elle-même — lu dans `eas-cli` 24.14.0, `ensureAppExists.js`
> l.66-79. Le propriétaire n'a cité que la première ligne : rien ne dit que
> la suite ne nommait pas le contrat. La cause était sur
> developer.apple.com/account, à accepter. Rien n'était envoyé ni perdu ; la
> même commande, relancée, est passée. **Devant un refus d'Apple pendant
> `eas build`, lire les lignes qui SUIVENT, puis
> developer.apple.com/account.**

> **Le « trader status » d'App Store Connect n'a PAS été rempli, et c'est
> voulu.** App Store Connect l'affichait (le Digital Services Act de l'Union
> européenne). Il ne sert qu'à PUBLIER sur l'App Store en Europe, et un
> « trader » y rend publiques son adresse et ses coordonnées. C'est une
> décision à poser au propriétaire le jour de la publication, avec deux
> autres : sa SARL est-elle l'éditeur d'Opus, et `STATUT` quitte-t-il
> `'essai'`. Rien de ce qui se construit ou s'installe ne l'exige.

> **La langue d'iOS se règle à la construction, et là seulement.** Le petit
> menu d'un champ, en anglais dans l'ancienne application, est en français
> dans Opus Dev sans une ligne de JavaScript : c'est
> `CFBundleDevelopmentRegion` et `CFBundleLocalizations` (déduit : la
> région `fr` et `CFBundleLocalizations` ; `CFBundleAllowMixedLocalizations`,
> posée aussi par la reconstruction, ne change pas la langue choisie d'après
> la note sur la langue du dossier de travail, E4). Ce qui reste en
> anglais, et ne se corrige pas là : le lanceur de développement (ses
> textes sont écrits en dur), et les mots que React Native ajoute pour
> VoiceOver (« checked » — lu dans son code, pas entendu).

> **La fenêtre du réseau local : en anglais, ou pas ? NON ÉTABLI.** Le
> propriétaire l'a vue en anglais. Or la configuration évaluée (`npx expo
> config --type introspect`, avec `APP_VARIANT=development`) porte le texte
> français (`NSLocalNetworkUsageDescription`, région `fr`,
> `CFBundleLocalizations [fr]`), et le greffon du lanceur ne pose son texte
> anglais que quand il n'y en a pas (lu). Le plus probable : l'écran du
> lanceur, en anglais, pris pour la fenêtre du système. iOS ne pose la
> question qu'une fois : ça ne se revérifie qu'à une prochaine installation
> d'Opus Dev.

> **`eas-cli` est resté en 24.14.0, exprès.** Les questions avaient été
> lues dans `eas-cli` 27.11.0, et les principales recoupées dans 24.14.0 et
> 25.0.0 (identiques) ; la ligne « Synced capabilities » ne l'a été que dans
> 27.11.0, et 25.3.0, que proposait EAS, ne l'a été nulle part. Rester en
> 24.14.0 était le choix prudent, pour ne pas changer d'outil en pleine
> construction. À mettre à jour AVANT la prochaine construction, en relisant
> la version qui sera installée.

> **Dans Opus Dev, le démarrage se juge mal.** Le lanceur s'intercale entre
> l'écran orange du téléphone et Opus : « pas d'écran blanc » y est un bon
> signe, pas une preuve, et le saut du logo n'a pas été nommé. Le passage écran orange → plaque →
> barrières ne se juge fidèlement que dans une preview (l'étape 7).

> **Il n'y a plus de chemin de retour par l'ancienne application.** Le
> cahier en prévoyait un (revenir seul à l'ancien code, puis ouvrir
> « Opus-Project ») : il n'a pas servi, et il n'existe plus depuis que
> l'ancienne est supprimée. Si Opus Dev cassait, on reconstruirait.

Et deux rappels : avec `app.config.js`, `npx expo install` rend le code 1,
installe quand même et n'écrit pas le greffon (« Les versions de paquets
Expo se désalignent toutes seules ») ; jamais `npx expo prebuild` dans le
dépôt, il réécrit `package.json` (mesuré à chaque épreuve).

#### Vérifié, et comment

Avant la construction, sur le commit A (`b41a46b`, appliqué depuis un patch
éprouvé dans des copies, puis critiqué deux fois ; ses dix empreintes sont
celles du patch) : `npm ci` (799 paquets), `npx expo install --check` à
jour, les deux `expo config` (Opus et Opus Dev ne diffèrent que par le nom,
le lien, l'identifiant, les icônes, le texte du réseau local et le lien des
codes QR), l'introspection des deux variantes (les trois droits,
identiques), les 56 contrôles, le linter à 32, les exports iOS et Android
(code 0, 0 « Import stack », aucun des 13 marqueurs des modules nouveaux
dans les `.hbc`), et au navigateur le titre « Opus » et l'accueil sans
erreur.

Après, sur le commit B (`2a1929a`, poussé le 26/11 vers 21 h 15, heure de
Paris) :

| | relevé |
|---|---|
| `verifier-demarrage` | code 0, 30 vérifications vertes (plus la ligne de bilan) |
| `verifier-imports` | code 0 ; la garde accepte les deux imports |
| la garde remise à vide (contre-épreuve) | **code 1**, `App.js:27` et `Ouverture.js:56` nommés |
| `npm run verifier` | « ✔ Les 58 contrôles passent », en 131 s |
| le linter | 32, comme le cliquet |
| `npx expo export --platform ios` | code 0, 1 « Exported », 0 « Import stack » ; `ExpoSplashScreen` et `preventAutoHideAsync` 1 chacun (en UTF-8), les onze autres marqueurs à 0 |
| les deux `expo config` | « Opus » et « Opus Dev », le greffon avec ses options (`imageWidth` 288, `backgroundColor` `#E85C1F`), aucune clé `splash` en haut, `addGeneratedScheme` faux pour Opus, vrai pour Opus Dev |
| les sabotages de `verifier-demarrage` | 17 sur 17 refusés, dans une copie ; le banc refuse le dépôt (code 2) |
| au navigateur, en démonstration | la plaque `rgb(232, 92, 31)` plein écran, `[0, 0, 393, 852]`, son logo à `[52.5, 282, 288, 288]`, puis l'accueil ; 0 erreur de page, 0 de console ; le serveur arrêté par son numéro de groupe |
| GitHub | « Vérifier » vert sur `2a1929a`, les deux jobs (relevé par `gh run view`) |
| sur l'iPhone | la construction réussie, Opus Dev installé, les questions ci-dessus — par le propriétaire |

#### Ce qui n'a PAS été vérifié

- **la « preview »** (l'étape 7) n'est pas construite : le nom « Opus » sous
  l'icône, l'icône orange, le passage écran orange → plaque → barrières sans
  le lanceur, et les capacités Associated Domains et Sign In with Apple sur
  `com.opusproject.app` n'ont été vus nulle part ;
- **aucun des modules nouveaux n'a TOURNÉ**, `expo-splash-screen` mis à
  part : ils sont compilés (la construction a réussi), jamais appelés
  (vrai le 26/11 ; depuis le 27/11, `expo-print` et `react-native-webview`
  ont tourné sur l'iPhone, avec l'aperçu de 2c-1) ;
  `react-native-share` n'est pas validé par Expo pour le SDK 57 ;
- la langue de la fenêtre du réseau local (ci-dessus) ; la demande
  d'autorisation du MICRO ; celle d'« Enregistrer dans Photos » ; une pièce
  jointe dans une conversation (question 9, pas faite) ; la langue de
  Fichiers et de la feuille de partage (d'autres processus que l'application :
  probable, pas établi) ;
- ce que fait iOS d'un domaine associé sans fichier hébergé (déduit des
  pages d'Apple : le lien s'ouvre dans le navigateur, comme avant) ;
- `CFBundleAllowMixedLocalizations` laissé à `true` par le greffon d'Apple
  (D10) : sur un iPhone réglé dans une autre langue, l'effet n'est pas
  établi ;
- Android : rien n'est construit ; et VoiceOver.

La suite : `docs/A-FAIRE.md`, « Après l'étape 2c-0 — ce qui reste » ;
`docs/PLAN-DEVIS.md` 10.27. L'étape suivante est **2c-1, le PDF des
devis** — l'aperçu au format final, qui ouvrira les enveloppes
d'`expo-print` et de `react-native-webview`.

### L'aperçu du devis en pages A4 — étape 2c-1 (26-27/11/2026)

Ce qui DÉCIDE vit dans des fichiers que `node` fait tourner :
`src/lib/instantane-devis.js`, `src/lib/document-devis.js`,
`src/lib/devis-html.js`, `src/lib/format-a4.js`, `src/lib/tampon-apercu.js`,
`src/lib/fabrication-apercu.js`, `src/lib/etapes-apercu.js`,
`src/lib/composition-apercu.js`, `src/lib/reglages-afficheur.js`. Ce qui
BRANCHE le téléphone : `src/lib/devis-pdf.js` et
`src/components/AfficheurPdf.js` (les deux enveloppes, et leurs jumeaux
`.web.js`). L'écran : `src/components/CarteApercu.js` (le cadre) et
`src/components/ApercuDevis.js` (le corps). Les données :
`src/data/polices-devis.js` et `src/data/pdf-temoin.js` (engendrés),
`src/data/apercu-exemples.js`, `supabase/champs-instantane.json`. Les
contrôles : `npm run verifier-apercu` (le 59e), `scripts/lire-exports.mjs`
(lancé par le job `verifier` de GitHub), `npm run mesure-apercu` (au
navigateur, hors `npm run verifier`). Commits `cda62aa` (l'aperçu, poussé le
27/11 vers 7 h 50, heure de Paris), `9fcc74e` (la carte de l'aperçu sur
l'iPhone, vers 20 h 30) et `55bdbcc` (les seize autres
`absoluteFillObject`, vers 21 h 45 : la section suivante). Le cahier, archivé
tel qu'il a servi, avec en tête ce qui a changé depuis :
`docs/CAHIER-LOT-2C-1.md`. Une seule relecture (« Accélérer »). **Rien n'est
numéroté, remis ni envoyé** (2c-3 et 2c-4) ; **aucune migration**, rien ne
change dans Supabase ; **aucune reconstruction** : `expo-print` et
`react-native-webview` sont dans Opus Dev depuis le 26/11.

> **Un paquet nouveau entre dans le projet : après le `git pull`, Ctrl+C,
> `npm ci`, puis `npx expo start -c`.** `@cantoo/pdf-lib` 2.11.1 exactement
> (du JavaScript, aucun code natif ; publié le 15/09/2026, licence MIT), et
> les quatre paquets qu'il amène (`culori`, `fflate`, `html-entities`,
> `node-html-better-parser`). Sans `npm ci`, Opus Dev s'ouvre quand même
> (déduit du paquet que sert Metro, pas essayé sur l'iPhone) et l'aperçu dit
> la commande à lancer : voir « Ce qu'il ne faut pas redécouvrir ».

#### Ce qui est construit

- **Une rangée « Aperçu du devis (page A4) »**, en bas de la saisie d'un
  devis, après « Conditions » et « Pour le remettre », avant « Supprimer ce
  brouillon », sur au moins 44 points. Un brouillon pas encore en base dit à
  sa place, sur la même hauteur, « L’aperçu sera possible dès que ce devis
  aura une ligne ou un objet. », ou, s'il a un objet ou une ligne qui partent,
  « L’aperçu sera possible dès que ce devis sera enregistré. ». Sur Android :
  « L’aperçu en pages A4 se fait sur iPhone. », sans rien appeler.
- **Une carte « Aperçu du devis »**, au cadre des autres cartes du devis
  (`accessibilityViewIsModal`, « ‹ Devis » de 44 × 44). Elle montre un
  résumé (« 3 pages · « APERÇU » sur chaque page »), une rangée « Ce que
  montre cet aperçu » qui déplie, À LA PLACE du document, ce qu'il manque et
  ce qui n'y est pas encore, puis **le PDF lui-même**, dans une `WebView` aux
  portes fermées (`reglages-afficheur.js` : aucune adresse hors du fichier,
  aucune étiquette qui cacherait le PDF à VoiceOver). **Aucun bouton pour
  l'envoyer, le partager ou l'imprimer.** Le fichier est EFFACÉ quand on
  ferme (le brut d'`expo-print` dès qu'il est lu) ; après une fermeture
  forcée d'Opus, le prochain aperçu purge le dossier.
- **La page, telle qu'elle s'imprimera** : la bande de chantier ; à gauche
  l'identité de l'entreprise, à droite « DEVIS », « N° DEV-2026-···· »,
  « Date : le jour où ce devis sera remis », la validité et le prix du devis
  lui-même ; le client ; le chantier ; « Détail des travaux », par zone et
  par pièce, avec leurs sous-totaux ; les options, « non comprises dans le
  total » ; les totaux LUS de la base, jamais recalculés, avec UN tableau de
  TVA par taux ; les conditions ; les assurances, le médiateur, les
  garanties ; la source de l'identité, en petit. Au régime réel, chaque
  montant dit HT ou TTC et une option dit aussi son TTC ; l'acompte et le
  reste à payer disent « sans les options ».
- **La marque sur CHAQUE page**, posée APRÈS la mise en page par
  `@cantoo/pdf-lib` (« le tampon ») : en tête, dans un filet, « APERÇU — ce
  document n’est pas remis · Document d’essai — sans valeur » (Helvetica
  gras 9,5 pt) ; en diagonale, « APERÇU » (72 pt, le gris `#6A665C` à 30 %,
  35°) ; en pied, « Devis DEV-2026-···· — Page 2 sur 4 » (8,5 pt). Le tampon
  écrit dans la MARGE, jamais sur le contenu : les marges (20 mm en haut et
  en bas, 15 mm sur les côtés) et ses places ne s'écrivent qu'une fois, dans
  `format-a4.js`.
- **Ce qui manque s'écrit DANS la page, entre crochets, de trois façons** :
  « [à compléter : …] » (à l'artisan de le remplir) ; « [pour un
  particulier : …] » (une mention due à un particulier, quand la réponse « à
  quel titre » ne l'écarte pas) ; et « [prochaine version d’Opus : …] », la
  PLACE de ce que 2c-2 écrira. **Neuf places** : ce que la loi dit de la
  retenue de garantie ; quand la somme demandée d'avance se paie ; la mention
  de TVA à taux réduit que le client signera sur le devis ; ce que la
  réparation urgente change pour lui ; ce que deviendront les déchets du
  chantier ; les travaux d'économies d'énergie et le label RGE ;
  l'attestation décennale jointe au devis ; et, à la fin, la rétractation et
  son formulaire, la demande de commencer avant la fin du délai, les pièces
  remplacées et les signatures (les signatures seules pour un client
  professionnel). L'écran compte à part ce que la page montre et ce qu'elle
  ne montre pas encore (`PLACES_DES_MOTIFS`, `devis.js`, écrite une fois).
  > **(30/11/2026, 2c-2) Les neuf places sont remplies, et aucune page n'en
  > porte plus** : la réponse Q2 du propriétaire n'en a laissé aucune au
  > bâtiment neuf. Restent « [à compléter : …] » et « [pour un
  > particulier : …] ». L'écran compte désormais ce que la page montre, ce
  > qui se règle dans Opus sans s'imprimer, et ce qui n'a pas encore de
  > place (un seul point : la profession réglementée). Voir « Les blocs de
  > droit du devis dans l'aperçu — étape 2c-2 ».
- **Trois polices embarquées, en sous-ensembles** : Inter 400 et 700 (avec
  le latin étendu) et Oswald 600, réservée à des libellés FIXES (« DEVIS »,
  « Client »…) — jamais à un texte tapé, qu'elle ne sait pas toujours
  dessiner. `src/data/polices-devis.js` (69 138 octets) est ENGENDRÉ par
  `npm run generer-polices-devis`, qui demande `pyftsubset` (la CI ne vérifie
  que l'empreinte et la couverture) ; il n'est jamais importé en haut d'un
  fichier : un `import` du haut le chargerait au démarrage.
- **La chaîne** : l'INSTANTANÉ (`instantane-devis.js` — des FAITS, aux noms
  des colonnes de la base, lus en une fois au moment du geste : le devis, ses
  lignes, « Mon entreprise », la fiche du client, et la liste « Pour le
  remettre », dont l'échec ne bloque rien) ; la COMPOSITION
  (`document-devis.js` — des PHRASES, par les fonctions qui existaient
  déjà) ; le GABARIT (`devis-html.js`, qui n'importe RIEN, n'écrit que des
  éléments et des propriétés CSS d'une liste fermée, et échappe chaque
  texte) ; l'impression par `expo-print` ; le TAMPON (`tampon-apercu.js`, qui
  reçoit `pdf-lib` en paramètre) ; la FABRICATION (`fabrication-apercu.js` :
  une mise en page à la fois, un délai doux de 60 s, un délai dur de 90 s,
  une phrase par étape d'échec) ; et la SÉANCE (`etapes-apercu.js` : la
  suite des étapes vue par l'écran, et l'arrêt quand on ferme). Les deux
  enveloppes ne font que brancher le téléphone, et chacune ne se charge
  qu'au moment de s'en servir.
  > **Depuis le 08/12/2026 (2c-3a)**, sur la vraie base, ces faits ne
  > viennent plus des lectures du téléphone : l'aperçu d'un devis les demande
  > à la BASE, en UN appel à `instantane_du_devis` (en même temps que la
  > liste « Pour le remettre », qui ne bloque toujours rien), et la base pose
  > aussi le jour, à l'heure de Paris. Pour l'aperçu d'un devis, les lectures
  > du téléphone ne servent plus qu'à la démonstration (le miroir `faitsDuDevis`, nourri des données
  > de démonstration) et, dans Opus Dev seulement, à la comparaison « Base et
  > téléphone ». Voir « L'instantané d'un devis, calculé par la base — étape
  > 2c-3a ».
- **La liste FERMÉE de l'instantané est un FICHIER**,
  `supabase/champs-instantane.json` : 110 champs, chacun avec sa source, s'il
  s'imprime, et ce que 2c-3 en fera (figé en place, copié, posé par la base).
  C'est lui que l'essai SQL de 2c-3a relira, le jour où la base calculera
  l'instantané. Le téléphone, l'e-mail et les notes du client n'y entrent
  jamais, ni le texte d'une demande.
  > **(30/11/2026, 2c-2) 146 chemins**, l'instantané en version 2 : quatorze
  > colonnes du devis de plus, `preuves_tva.declaration_texte`, et trois
  > listes filtrées par le devis (lieux de dépôt, signes de qualité,
  > sous-traitants).
  >
  > **Depuis le 08/12/2026 (2c-3a), ce jour est arrivé** : la base calcule
  > l'instantané (`instantane_du_devis` ; ce fichier compte 148 chemins
  > depuis M2), et l'essai
  > `essais-section-49-instantane.sql` vérifie que ses 144 chemins, avec les
  > quatre du téléphone (`statut`, `mode`, `versions.composition`,
  > `versions.gabarit`), font exactement ceux de ce fichier, dans les deux
  > sens. Voir « L'instantané d'un devis, calculé par la base — étape
  > 2c-3a ».
- **Les jours se résolvent à l'heure de Paris, sans horloge cachée**
  (`jourAParis`, `formats.js`, sans `Intl`) : la même entrée donne la même
  page dans tout fuseau, et `verifier-apercu` le prouve dans trois fuseaux et
  sous deux horloges fausses.
  > **Depuis le 08/12/2026 (2c-3a)**, pour l'aperçu d'un devis réel, le jour
  > vient de la BASE (`(now() at time zone 'Europe/Paris')::date`), toujours
  > à l'heure de Paris ; `jourAParis` sert le miroir, la démonstration et les
  > exemples. Seul un téléphone à l'horloge fausse verra une différence.
  > Voir « L'instantané d'un devis, calculé par la base — étape 2c-3a ».
- **Trois exemples inventés, dans Opus Dev seulement** (`__DEV__` et
  `STATUT` à `'essai'`, cachés sur Android) : dans « Mes devis », sous « Ma
  base de postes », « Exemple : 1 ligne », « Exemple : 5 postes (9 lignes) »
  et « Exemple : 60 lignes ». Ils ne lisent ni n'écrivent rien en base, et
  chaque page porte « Exemple — données inventées ». Ils s'ouvrent dans un
  écran à eux (`apercuExemple`, d'`OpusApp`), PAS dans la carte de la saisie.
  > **(30/11/2026, 2c-2) Cinq exemples** : « Exemple : tout urgent » et
  > « Exemple : bâtiment neuf » s'ajoutent, et « Exemple : 60 lignes » est
  > enrichi.
- **« Détails de la fabrication »**, Opus Dev seulement : une rangée qui les
  montre À LA PLACE du document — la version d'iOS, le temps de chaque étape,
  les pages, les polices lues, et quatre EMPREINTES de huit caractères que
  `node` calcule aussi (E1 `5347026e`, E5 `b3f32e2a`, E60 `d8af9c98`, tampon
  `40c9f903`, relevées par `verifier-apercu` après les corrections) : égales
  sur l'iPhone, elles diraient que Hermes compose et tamponne comme `node`.
  Ni nom ni adresse. Le cahier les retire dans le commit qui clôt l'essai,
  sauf décision écrite (`docs/A-FAIRE.md`).
  > **(30/11/2026, 2c-2) Six empreintes, et d'autres valeurs** : E1
  > `eca09b1c` · E5 `329616fc` · E60 `3c820a3c` · Eu `57b90ad1` · En
  > `eb09f397` · tampon `04bea5c4`. Les quatre ci-dessus ne valent plus.
- **Ce qui change ailleurs** : `enteteImprimeDetaille` (`emetteur.js`) porte
  la logique de l'en-tête, ligne par ligne, avec la clé de ce qui manque ;
  `enteteImprime` la lit et rend EXACTEMENT ce qu'il rendait (prouvé, plus
  bas) ; `totauxDuDevisLu` est la seule écriture des totaux lus (la saisie
  l'appelle) ; `rowToLigne` et `rowToClient` ont déménagé, identiques au
  caractère près, dans `devis.js` (`ligneDepuisBase`) et `clients.js`
  (`clientDepuisBase`), pour que `node` puisse les faire tourner ; la phrase
  d'`ApercuEntete` renvoie à « Aperçu du devis ».
- **Trois enveloppes s'ouvrent dans `verifier-imports`** : `expo-print` et
  `@cantoo/pdf-lib` pour `src/lib/devis-pdf.js`, `react-native-webview` pour
  `src/components/AfficheurPdf.js`. Et une propriété de plus : rien de tout
  cela, ni les polices, ni les exemples, ni le témoin, n'entre dans ce que
  charge le démarrage depuis `App.js`. `react-native-share` reste sans
  enveloppe (2c-4).
- **Les contrôles** : `verifier-apercu` FAIT TOURNER la chaîne entière avec
  le vrai `pdf-lib` (sections A à I : l'instantané, la composition, le
  gabarit, les polices, le tampon, la fabrication, l'afficheur, la séance,
  la liste des fichiers), sur trois PDF de données (deux faits par
  Chromium, et une variante du premier dont chaque page est un XObject,
  comme sous iOS ;
  `scripts/donnees/apercu-*.pdf`, données inventées) et sur les 237 cas de
  `cas-remise.json` — la liste rendue par la VRAIE fonction SQL —, et
  compare chaque cas à son empreinte figée
  (`scripts/donnees/apercu-empreintes.json`, par `--figer`, refusé en CI).
  Dans le job `verifier` de GitHub, deux exports de plus (le navigateur, le
  paquet iOS de développement) et `lire-exports`, qui lit les quatre
  paquets : le tampon et `pdf-lib` DANS le paquet iOS, ni `expo-print`, ni
  la `WebView`, ni `pdf-lib` au navigateur, zéro `asyncRequire`.
- **Le paquet iOS grossit de 1 385 671 octets** (8 013 403 contre
  6 627 732, mesuré à la fin de la correction) : `pdf-lib`, les polices, et
  le témoin et les exemples de développement, que Metro range AUSSI dans le
  paquet publié. Le cahier s'arrêtait au-delà de 1,5 Mo : c'est 92 % du seuil.
  > **(30/11/2026, 2c-2) 99,2 % du seuil** : 8 115 103 octets mesurés sur
  > l'arbre qui est devenu `f6414fe` (même `src/`) (+101 700), environ
  > 12 600 octets avant lui
  > (DÉDUIT : la base de 6 627 732 octets n'est pas remesurée). Une décision
  > à prendre avant les trois modèles et le logo.

#### Les décisions du propriétaire

| date | sa réponse | ce qu'elle a construit |
|---|---|---|
| 25/11 | P2 « Vraie page A4 dans Opus (Recommandé) », P6 « Oui, que des essais (Recommandé) » (`docs/PLAN-DEVIS.md` 10.25) | l'aperçu entier ; « Document d’essai — sans valeur » sur chaque page tant que `STATUT` vaut `'essai'` |
| 26/11 au soir | le mot « artisan » : **« Jamais pour l'instant (Recommandé) »** | Opus n'écrit jamais ce mot de lui-même. Ce qui vient de l'entreprise (sa forme juridique telle que l'INSEE la nomme, « SARL coopérative artisanale » pour le code 5453 ; son nom) et ce que l'artisan tape s'impriment tels quels : c'est la recommandation A de la question Q1 du cahier, construite par défaut — cette nuance n'a pas eu de réponse à part |
| 26/11 au soir | le logo : **« Plus tard (Recommandé) »** | aucun logo, aucune migration ; il viendra avec les trois mises en page (ligne du 29/11) |
| 26/11 au soir | le numéro : **« DEV-2026-0001 (Recommandé) »** | DEV, l'année en entier, un rang qui repart à 1 chaque 1er janvier ; l'aperçu montre sa PLACE, « DEV-2026-···· », à la largeur d'un vrai numéro |
| 27/11 au soir | les seize autres `absoluteFillObject` : **« Tout corriger (Recommandé) »** | `55bdbcc`, la section suivante |
| 29/11 | il demande « ok est la proposition de 3 design diferent pour les devis avec le logo de l'entreprise » (prévue depuis sa demande du 17/10) ; à la proposition de les placer juste après 2c-2, avant 2c-3 : **« ok juste après 2c-2 on peut commencer les etapes une par une a la suite comme indiquer »** | une étape « modèles et logo » (Classique, Épuré, Compact, prévus depuis le 17/10 : `docs/DEVIS-DU-PROPRIETAIRE.md` §3) entre 2c-2 et 2c-3a, parce que le numéro de 2c-3 fige le modèle. L'ordre : **2c-2 → modèles et logo → 2c-3a → 2c-3b → 2c-4 → 2c-5** |

#### Ce qu'il ne faut pas redécouvrir

> **Un `require` écrit DANS un bloc `try` devient une dépendance FACULTATIVE
> de Metro.** Écrit dans une simple fonction, un paquet absent du PC (un
> `npm ci` oublié) faisait refuser le paquet ENTIER (mesuré par la critique
> du cahier : l'export iOS rend le code 1, « Unable to resolve module
> @cantoo/pdf-lib ») : Opus Dev ne se serait plus ouvert, écran rouge en
> anglais (déduit). Écrit
> comme première instruction d'un `try`, Metro le traite en dépendance
> facultative (`allowOptionalDependencies`, lu dans
> `@expo/metro-config`) : mesuré, l'export iOS passe sans le paquet (code 0)
> et le paquet de développement servi par Metro le range vide (`[null]`).
> C'est alors l'aperçu seul qui refuse : « [module] Le module des PDF manque
> à ce paquet d’Opus : sur l’ordinateur, arrêtez le serveur (Ctrl+C), lancez
> « npm ci », puis « npx expo start -c ». », avec « Revenir au devis » — un
> « Réessayer » rejouerait le même échec. Deux contrôles le tiennent :
> `verifier-apercu` (F.2) exige cette forme — UN seul `require`, instruction
> directe du bloc d'un `try`, dans une fonction : il doit rester celui-là ;
> et `verifier-imports` range `@cantoo/pdf-lib` dans les enveloppes, pour
> `devis-pdf.js` seul, alors qu'il n'est pas natif : il est lourd et ne sert
> qu'à l'aperçu.

> **Une carte ne ferme pas la saisie qui la porte : `attendreLaFile`, jamais
> `enregistrerTout`.** `enregistrerTout()` est la garde de SORTIE
> d'`OpusApp` : elle commence par fermer la carte ouverte. Appelée par
> l'aperçu, elle l'aurait refermé au premier appui. Trouvé par la critique
> du cahier, avant la construction ; la saisie expose une seconde fonction,
> qui attend la file sans rien fermer, et la mesure au navigateur vérifie
> que la carte est toujours ouverte après l'enregistrement.

> **Une phrase qui promet « tout ce qui viendra est marqué » se relit contre
> ce qui viendra** — le premier défaut GRAVE de la relecture. L'écran le
> disait à chaque aperçu : « Ce n’est pas encore le document complet : ce
> qui viendra est marqué dans la page « [prochaine version d’Opus : …] ». »
> Or les déchets, le label RGE et l'attestation décennale, prévus en 2c-2,
> n'avaient aucune place : sur un devis où « Pour le remettre » ne comptait
> plus rien, l'artisan voyait un document qui avait l'air entier sans eux.
> L'instantané ne gardait même pas les faits qui en décident. Corrigé : six
> places devenues neuf, et trois faits de plus dans l'instantané
> (`dechets_concerne`, `energie_travaux`, `engage_decennale`, qui ne
> s'impriment pas). C'est la famille du « X est prévenu » du 01/10.

> **Un refus nomme le champ et la carte où il vit, comme la garde de
> sortie** — le second défaut GRAVE. Une validité de 999 jours refusée dans
> « Conditions » faisait dire à l'aperçu « l’en-tête du devis n’est pas
> encore en base » d'un devis qui y ÉTAIT (la rangée n'existe que pour un
> devis en base), puis « Ce que vous avez écrit dans l’en-tête n’est pas
> enregistré ». La garde de sortie, elle, nommait déjà le champ. Mesuré au
> navigateur, après : « … ce que vous avez écrit dans « Validité de l’offre »
> n’est pas enregistré. Corrigez-le dans « Conditions ». », et la première
> ligne incomplète est nommée. **Deux écrans qui disent le même échec le
> disent avec la même fonction.**

> **Une phrase d'attente et un délai sont UNE règle.** À 5 s, l'écran dit
> « Sur un long devis, cela peut prendre jusqu’à une minute. » ; la
> fabrication abandonnait à 30 s, et un rendu arrivé ensuite était effacé —
> « Réessayer » refaisait le même échec. Le délai doux vaut 60 s (mesuré sur
> une horloge virtuelle : un rendu de 40 s est gardé, un rendu de 70 s est
> refusé à 60 s). Reste ouvert : un rendu arrivé entre 60 et 90 s (le délai
> dur) est encore effacé.

> **Un PDF de Chromium prouve la chaîne, pas le document.** L'impression
> d'iOS compte 1 px du CSS pour 0,8 pt, Chromium pour 0,75 (lu dans six
> branches de WebKit, D30) : un 9 pt du CSS sort en 9,6 pt sur l'iPhone, et
> les PDF indicatifs se font à l'échelle 1,0667. Et ce que le HTML ne sait
> pas répéter sur chaque page (`position: fixed` n'est imprimé qu'une fois ;
> aucune boîte de marge) se pose APRÈS, par `pdf-lib` : « Page n sur N » et
> la marque, vus sur l'iPhone le 27/11 (plus bas). Seule la mise en page du
> téléphone fait foi.

> **Figer une fonction AVANT de la récrire.** `enteteImprime` imprime l'en-tête
> de chaque devis : ses 24 sorties sur les cas de `verifier-emetteur` ont été
> figées avant la refonte. Mesuré : sur douze modifications volontaires
> d'`emetteur.js`, six laissaient ces 24 sorties identiques — d'où 554
> entrées de plus, écrites en toutes lettres, qui les refusent toutes. Les
> 24 et les 554 sont rejouées identiques, au caractère près, en UTC et à
> Paris (les 24 aussi aux Antilles et à Kiritimati), et `verifier-emetteur`
> rejoue désormais les 554 à chaque passage (`scripts/donnees/entete-figee.json`,
> dans un sous-processus réglé sur UTC) : le banc des sabotages avait montré
> qu'une virgule changée dans l'en-tête (S57b) passait sans ce rejeu.

> **Une vérification de PRÉSENCE ne prouve rien quand le mot existe
> ailleurs.** `lire-exports` prouvait que `pdf-lib` est dans le paquet iOS
> par le mot `PDFDocument` — qu'Opus écrit lui-même dans `tampon-apercu.js` et
> `fabrication-apercu.js` : Hermes l'aurait rangé sans `pdf-lib`. Il cherche
> désormais `PDFHexString` et `PDFRawStream`, avec la contre-épreuve
> qu'aucun fichier de `src/` ne les écrit (éprouvée : un `PDFHexString`
> ajouté dans `src/` le fait rougir).

> **Une empreinte qui n'est jamais partie se REFAIT, elle ne se monte pas en
> version.** La composition a changé après la relecture ; les empreintes de
> la version 1 n'avaient jamais été commitées ni envoyées : elles ont été
> refaites (263 cas changés, 13 refus inchangés, 8 cas nouveaux, les trois
> tampons et le témoin identiques, relu). Une fois envoyée, une empreinte ne
> change plus sous la même version : `verifier-apercu` le refuse, même avec
> `--figer`.

> **Le numéro en attente prend la largeur d'un vrai numéro.** « DEV-2026- »,
> puis un « 0000 » invisible qui tient la place, et « ···· » posé dessus :
> le jour où 2c-3 numérotera, la page ne bougera pas. Le contrôle le juge
> sur le document, sur la structure HTML et, dans le PDF, par la POSITION
> des mots — jamais par « pas de chiffres après DEV », que le gabarit lui-même
> contredit.

> **Un tableau de valeurs simples est une FEUILLE de l'instantané**
> (`energie_travaux`, une liste de clés) : l'essai SQL de 2c-3a, qui
> comparera l'instantané de la base à celui-ci, doit le savoir.

#### Vérifié, et comment

| | relevé |
|---|---|
| `npm run verifier` | 59 sur 59 sur l'arbre de `cda62aa` (85,2 s), de `9fcc74e` (122,8 s) et de `55bdbcc` (87,8 s) |
| `verifier-apercu` | code 0 : 283 vérifications vertes et la ligne de bilan (le message de `cda62aa` dit « 284 vérifications » : il compte le bilan) |
| le linter | 32, le cliquet, aux trois commits |
| `npm run essais-sql` | 38 sur 38 : `schema.sql` n'a pas bougé |
| les quatre exports (iOS, Android, navigateur, iOS de développement) | un « Exported » et zéro « Import stack » chacun, relus par `lire-exports` : les six textes du tampon et de la rangée DANS le `.hbc` d'iOS, en UTF-16, et la contre-épreuve « APERÇU — ce document est remis » absente ; `pdf-lib` dedans ; ni `expo-print`, ni la `WebView`, ni `pdf-lib` au navigateur ; zéro `asyncRequire` dans le paquet de développement |
| `mesure-apercu`, au navigateur | 200 justes, 0 en échec, sur l'arbre de `9fcc74e` |
| `mesure-devis`, passage complet | 1 237 justes, 0 en échec, sur l'arbre de `cda62aa` ; pas rejoué après `9fcc74e` ni `55bdbcc`, qui change les six cartes qu'il mesure (l'audit de `55bdbcc` a relevé leurs boîtes au navigateur, identiques avant et après) |
| `enteteImprime` rejoué | 24 sur 24 et 554 sur 554, identiques au caractère près |
| le banc des sabotages | les 62 du cahier, en 118 variantes : au premier passage, 114 refusés par la vérification visée, 2 par une autre, **2 verts** (S21b, des sous-totaux refaits au téléphone ; S57b, la virgule de l'en-tête) ; les deux trous fermés, puis 3 sabotages de ces ajouts ; au second passage, 117 refusés par la vérification visée et S52b par une autre (G.3, la bonne), 0 vert. Sur les corrections : 30 posés, 30 refusés (S22, un détail sans échappement, n'a été refusé qu'après un second contrôle de C.2), et la contre-épreuve de `lire-exports` |
| la relecture unique | quatre angles (contenu, technique, écran, contrôles) : 38 constats ; les deux graves, chacun contredit puis confirmé (le second, jugé « moyen » par son contradicteur, corrigé quand même : il affichait faux), corrigés avec sept moyens et cinq mineurs ; le reste dans `docs/A-FAIRE.md` |
| GitHub | « Vérifier » vert sur `cda62aa`, `9fcc74e` et `55bdbcc`, les deux jobs (`verifier` et `essais-sql` ; `55bdbcc` relevé le 29/11 par `gh run view`) |

#### ESSAYÉ SUR L'IPHONE le 27/11/2026

Par le propriétaire, dans Opus Dev, après `git pull`, `npm ci` et
`npx expo start -c` (la consigne ; il ne l'a pas redit, mais sans `npm ci`
les exemples auraient refusé : déduit). Ses réponses aux quatre questions du
cahier (§9.3), mot pour mot : **« 1 oui 2 oui 3 non 4 non  rien ne ce passe »**, et, sur
une question facultative : **« l'apercu en diagonal est tres bien »**.

| question | sa réponse | ce qu'elle établit |
|---|---|---|
| 1. Les trois exemples s'ouvrent-ils ? | oui | la chaîne entière tourne sur son iPhone : `expo-print`, la `WebView`, et `pdf-lib` sous Hermes (déduit du code : sans l'un d'eux, l'aperçu refuse) |
| 2. Page 2 de « Exemple : 60 lignes » : « APERÇU — ce document n’est pas remis » en haut, « Page 2 sur … » en bas ? | oui | la marque est en haut de la page 2 et « Page 2 sur … » en bas. Seul `pdf-lib` les écrit, par la même boucle pour chaque page (déduit du code) : **`pdf-lib` s'exécute sous Hermes**, le premier risque de l'étape |
| 3. Une ligne coupée entre deux pages, ou les totaux seuls en haut d'une page ? | non | le découpage de WebKit tient sur 60 lignes |
| 4. Un appui long sur le texte d'une page : un menu (« Copier », « Partager »…) ? | non, « rien ne ce passe » | les portes de l'afficheur sont fermées, sur sa version d'iOS |

Puis il a ouvert l'aperçu d'un de ses vrais brouillons : **« sur mes
brouillon je met apercu du devis un case souvre en bas de lecran
ecris devis total ttc est apercu du devis au milieu mais je ne voit pas mon
apercu de mon devis »**. Sa capture (20 h 17 à l'horloge de l'iPhone) : la
carte réduite à sa barre, « ‹ Devis — Aperçu du devis », posée SOUS le pied
« Total TTC … ». La cause, lue dans React Native : la section suivante. Les
exemples, eux, ne passent pas par la carte : c'est pourquoi les quatre
questions sont passées et le vrai brouillon non (déduit). Après `9fcc74e` : **« ok
la sa fonctione corectement »** (27/11).

Ce que ces réponses ne disent PAS : si son vrai brouillon est JUSTE (ses
informations, son client, ses lignes, ses totaux) et ce qu'il veut garder de
ses anciens devis — les questions 6 et 9 du cahier (§9.3), restées sans
réponse comme la 7 (« Devis gratuit » ou « payant » en haut), la 8 (la
bande, les marges) et la 10 (VoiceOver) ; le
haut de page en 9,5 points ; les quatre empreintes des « Détails » et la
version d'iOS, qui ne nous ont pas été rapportées. Les seize corrections de `55bdbcc`
sont essayées depuis le 29/11 (section suivante).

#### Ce qui n'a PAS été vérifié

- **sur l'iPhone** : son vrai brouillon (juste ou non, ci-dessus), les
  empreintes, VoiceOver sur la carte et sur le PDF, l'effacement réel des
  fichiers et la purge, le temps de fabrication d'un long devis, un rendu
  au-delà de 60 s, les refus (lecture coupée, devis disparu, ligne non
  enregistrée) ; et `55bdbcc` tout entier ;
- **au navigateur, l'aperçu n'a ni pages ni tampon** : il montre le HTML
  dans un cadre `sandbox=""`, sous une bande « APERÇU », et le dit ; tout ce
  qui touche au PDF ne s'y juge pas ;
- Android : rien (la rangée y dit que l'aperçu se fait sur iPhone) ;
- **les textes des places nouvelles et des marqueurs** n'ont été lus ni par
  le propriétaire ni par un juriste (la liste du juriste : `docs/A-FAIRE.md`,
  « Après l'étape 2c-1 ») ;
- le critère « le document garde 60 % de la hauteur » (64 % à 320 × 568)
  n'est mesuré qu'au navigateur ;
- la licence OFL des polices n'a été relue par aucun juriste (les noms et le
  texte de la licence sont gardés dans chaque police).

La suite : `docs/A-FAIRE.md`, « Après l'étape 2c-1 — ce qui reste » ;
`docs/PLAN-DEVIS.md` 10.28. L'étape suivante est **2c-2, les blocs de droit
du document**, puis les trois modèles et le logo.

### `StyleSheet.absoluteFillObject` n'existe pas sur l'iPhone — dix-sept vues « plein écran » qui ne l'étaient qu'au navigateur (27/11/2026)

`scripts/verifier-echelles.mjs` (les membres de `StyleSheet`), et, par
`55bdbcc`, quatorze fichiers de `src/` et trois contrôles. Commits `9fcc74e`
(la carte de l'aperçu) et `55bdbcc` (les seize autres). (Le message de
`55bdbcc` dit « Trouvé ce matin » : c'était le soir du 27/11, la capture est
de 20 h 17. Un message de commit ne se récrit pas ; c'est ici qu'on le dit.)

Constaté par le propriétaire le 27/11, sur son iPhone, capture à l'appui :
la carte de l'aperçu réduite à sa barre, sous le pied du devis (la section
précédente). **La cause, lue** :
`node_modules/react-native/Libraries/StyleSheet/StyleSheetExports.js`
(React Native 0.86.3) n'exporte que `absoluteFill` ; `react-native-web`
(`dist/exports/StyleSheet/index.js`) définit `absoluteFill` ET
`absoluteFillObject`. Étalé dans un style, `...StyleSheet.absoluteFillObject`
vaut donc `undefined` sur l'iPhone et ne pose RIEN : la vue reste dans le
flux, rangée après ses sœurs, à la hauteur de son contenu. Au navigateur, il
pose tout.

React Native est en 0.86.3 depuis le premier commit (`592ce8f`, 13/09/2026,
relu par `git show`), et le premier `absoluteFillObject` est entré ce
jour-là, dans `OpusApp.js` (`git log -S`). **Ce défaut existe sur l'iPhone
depuis toujours.** Il était invisible au navigateur, où chaque mesure —
Playwright, les captures, `mesure-devis` à 1 237 vérifications — voyait ces
vues plein écran.

> **Un membre d'API que `react-native-web` connaît et que React Native ne
> connaît pas passe TOUTES les mesures au navigateur.** Aucune erreur, aucun
> avertissement, aucun écran rouge : une propriété absente, étalée dans un
> objet, ne lève rien. Ce qui doit exister sur le téléphone se LIT donc dans
> le code de React Native, jamais dans le navigateur. **`verifier-echelles`
> le tient pour `StyleSheet`, et pour lui seul**, sous la seule forme
> `StyleSheet.<membre>` : ni `StyleSheet['…']`, ni une déstructuration
> (`const { absoluteFillObject } = StyleSheet`), ni un alias d'import, ni une
> autre API (`Platform`, `Dimensions`…) ne lui sont visibles ; pour tout
> cela, la règle ne tient que par la lecture. Il relève chaque
> `StyleSheet.<membre>` de `src/` et d'`App.js`,
> et le cherche dans l'objet que `StyleSheetExports.js` exporte — une liste
> LUE dans `node_modules`, pas écrite à la main. Un membre inconnu de
> l'iPhone rougit : plafond **0** depuis `55bdbcc` (16 à `9fcc74e`, aucun
> toléré dans les fichiers de l'aperçu). Le contrôle demande `npm ci`.
> Éprouvé : l'ancien style remis dans la carte de l'aperçu, dans
> « Conditions », ou dans la plaque de l'ouverture, est refusé.

> **Copier le cadre d'un voisin copie aussi son défaut.** Le cahier de 2c-1
> prescrivait pour la carte de l'aperçu « Le cadre, `CarteApercu.js`, est
> celui des six cartes du devis […] : une vue plein écran
> (`StyleSheet.absoluteFillObject`, `zIndex: 20`) » (§6.2) : il recopiait
> ce qui marchait — au navigateur. Ces cartes laissaient déjà, sur l'iPhone,
> le pied « Total TTC » au-dessus d'elles (simulé, ci-dessous) ; leur
> contenu, long, remplissait presque la place, et le défaut s'y voyait peu.
> L'aperçu, lui, n'a rien qui pousse : une `WebView` en `flex: 1` dans une
> vue sans hauteur vaut 0 point. C'est la première vue où le défaut s'est VU.

> **Un contrôle qui fige une forme fige aussi son défaut** (déjà écrit pour
> 2b-6, DROIT6-1) : `verifier-demarrage` EXIGEAIT le mot
> `absoluteFillObject` dans la plaque de l'ouverture, donc il refusait la
> correction. Il exige désormais `...StyleSheet.absoluteFill` et refuse
> l'autre ; `verifier-etats` lit la balise des textes légaux avec ses
> attributs.

#### Avant de toucher : l'audit des seize

Le 27/11 au soir, le propriétaire a d'abord choisi « Tout corriger
(Recommandé) » (vers 20 h 33, heure de Paris), à la question posée juste
après son essai de `9fcc74e`. Puis, avant de toucher au code, six
vérificateurs en lecture seule, et un critique adverse qui a confirmé les
seize verdicts. **La géométrie de l'iPhone
d'avant est SIMULÉE, pas vue** : Yoga, le moteur de mise en page de React
Native, compilé depuis ses sources (`node_modules/react-native/ReactCommon/yoga`,
0.86.3), avec les réglages de l'application, et ÉTALONNÉ sur le seul défaut
constaté — le même modèle rend la bande que montrait la capture du
propriétaire. Les vues ont été mesurées au navigateur avant et après le
changement : identiques au point près (au navigateur, les deux formes posent
la même chose). Les appuis, la vidéo, les gestes et l'ordre d'empilement ont
été relus dans le code natif de React Native.

| où | sur l'iPhone, jusqu'au 27/11 (simulé) | après `55bdbcc` (déduit, pas encore vu) |
|---|---|---|
| la carte de l'aperçu (`CarteApercu`, `AfficheurPdf`) | réduite à sa barre, sous le pied, le document à 0 point — **vu par le propriétaire** | plein écran — **vu par lui** après `9fcc74e` |
| les six cartes du devis : une ligne ouverte (`CarteLigne`), « Conditions », « Le chantier », « Déchets », « Énergie », « Pour le remettre » | la liste du devis à 0 point, le pied « Total TTC » en HAUT, la carte dessous et son bas sous la barre du bas (environ 24 points de contenu hors d'atteinte pour « Conditions », 18 pour « Déchets » et « Énergie ») ; une carte de ZONE, courte, n'était qu'un bloc posé en bas, la liste encore visible et touchable au-dessus | chaque carte couvre l'écran de la saisie, le pied ne se voit plus au-dessus d'elle, tout son contenu s'atteint, et la liste garde sa place dessous |
| le voile des feuilles du bas : `FeuilleBas` (quinze feuilles dans douze fichiers) et `ChoixPiece` (« Joindre… » d'une conversation) | 0 point de haut : aucun assombrissement, et toucher au-dessus d'une feuille ne faisait RIEN ; seule la croix fermait | le voile couvre l'écran, sous la feuille, et un appui au-dessus la ferme |
| la plaque de l'ouverture et la place du logo (`Ouverture`) | une BANDE orange de 288 points sous le mot-symbole ; au retrait de l'écran du téléphone, le logo sautait de 39 points (217 si les polices n'étaient pas encore là) | la plaque plein écran, le logo au point de celui de l'écran du téléphone |
| la page voisine du glissement du fil Vidéos (`VideoSlide`) | 12 points de haut : la page qui arrivait était presque noire, son texte tassé en haut, sous la barre d'état | la page dessinée : fond encre, avatar, nom, « Voir sa page » |
| la pastille de lecture d'une vidéo à l'arrêt (`Media`) | collée au bord HAUT du cadre (dans la visionneuse, sous la barre d'état ; sur un conseil, à moitié sous « Conseil — touchez pour écouter ») | au centre du cadre |
| la scène du cœur du double appui (`DoubleAppui`) | sous le média, dans le flux : chaque carte photo ou vidéo du fil 92 points plus haute, la barre d'actions au bas d'une bande vide au lieu d'être sur la photo, le cœur qui s'envolait sous la photo ; dans le fil Vidéos, le cœur partait du haut | la scène couvre le média : la barre sur la photo, le cœur au centre |
| le chargement avant la connexion (`OpusApp`) | 12 points sous la barre d'accueil : le squelette ne se voyait pas | plein écran, le temps d'un instant |
| les conditions d'utilisation et la politique de confidentialité ouvertes depuis l'inscription (`OpusApp`) | une bande de 128 points en bas, la barre de retour et le titre, **aucun texte** | plein écran, le texte se lit ; isolées pour VoiceOver (`accessibilityViewIsModal`) |
| `OpusApp`, le style `loader` | plus rien ne l'utilisait | retiré |

Et deux retouches du même commit : l'ancrage de `ChoixPiece` en
`pointerEvents="box-none"`, comme `FeuilleBas` (sinon il avale les touches
destinées au voile, mesuré au navigateur) ; et le trombone de la
conversation qui ferme le clavier avant d'ouvrir « Joindre… » : une `Modal`
ne le fait pas descendre, et il recouvrait la feuille (déduit) — le message
tapé n'est pas perdu, il vit dans `ChampLocal`.

**Ce qui va changer pour le propriétaire, et qu'il faut lui dire** : un
appui n'importe où au-dessus d'une feuille la ferme désormais (la règle
voulue depuis le 04/10, jamais vécue sur son téléphone), et dans une feuille
à champ — Nouveau chantier, « Pour qui ? », Ajouter à ma base, Répondre,
le nom de l'agent, Signaler, la fiche d'un poste de la base — ce qui était
tapé part avec elle, y compris quand on touche à côté pour baisser le
clavier, le réflexe d'iOS (déduit) ; la fenêtre
« Votre agent a besoin d'un nom » arrive seule, et toucher son voile par
mégarde compte « Plus tard », un des trois refus (c'était déjà ainsi au
navigateur) ; le pied « Total TTC » ne se lit plus au-dessus d'une carte
ouverte (le total et le reste sont dans la barre de « Conditions », le
sous-total de la pièce dans celle d'une ligne).

**Ce que ce document disait, et qui ne valait qu'au navigateur jusqu'au
27/11** : « le voile ferme la feuille … C'est la sortie de secours » (le
clavier de l'iPhone, 04/10) ; « bas de la carte et bas de la photo au même
pixel » (la barre d'actions sur la photo, 02/10) ; la page voisine « posée
juste à côté » du glissement (02/10) ; les cartes du devis « qui prennent
l'écran » (du lot 1 à 2b-6) ; la plaque « plein écran » de l'ouverture
(2c-0). Ces passages le disent à leur place ; pour les cartes de 2a à 2b-6
(« Conditions », « Pour le remettre », « Le chantier », « Déchets »,
« Énergie »), c'est la note de la section du lot 1 qui le dit pour toutes :
les sections de 2a, 2b-1, 2b-5 et 2b-6, qui les disent « plein écran », n'en
portent pas.

#### ESSAYÉ SUR L'IPHONE le 29/11/2026

Par le propriétaire, dans Opus Dev, après `git pull` et `npx expo start -c`,
sur sept points qu'on lui a donnés : l'ouverture (Opus Dev fermé puis
rouvert), les six cartes d'un devis (prendre l'écran, sans « Total TTC »
au-dessus, le bas du contenu atteint), l'aperçu, « Signaler » fermé en
touchant le voile, le trombone d'une conversation (le clavier descend, le
mot tapé reste), le fil vidéo, le double appui. Ses mots : « ok tout
fonctionne corectement », puis « jai tester et tout fonctionne aussi ».
Sans détail point par point.

> **« Could not connect to development server » n'est pas une erreur
> d'Opus.** Son premier essai s'est arrêté sur cette fenêtre rouge, après
> avoir fermé Opus Dev pour regarder l'ouverture : l'iPhone ne joignait
> plus le serveur du PC (`192.168.1.8:8081`). Relancer `npx expo start -c`,
> même Wi-Fi, puis rouvrir Opus Dev ou scanner le code QR (il porte
> l'adresse du PC, qui peut changer) suffit. Le même jour, Opus démarrait
> sans erreur au navigateur.

Ce qui n'a pas été donné à essayer : les textes légaux avant connexion (il
faut être déconnecté), une vidéo à l'arrêt, le glissement du fil Vidéos vers
la page de l'artisan, la fenêtre qui propose de nommer l'agent
(`docs/A-FAIRE.md`, « Après l'étape 2c-1 »).

#### Ce qui n'a PAS été vérifié

La simulation est un modèle, pas l'appareil (les hauteurs de contenu
viennent du navigateur) ; VoiceOver,
qui gagne un élément « Fermer » plein écran, sans rôle de bouton, sur
chaque feuille (il ne faut PAS lui donner ce rôle : `mesure-devis` exige le
contraire) ; Android, qui a le même Yoga.

### Les blocs de droit du devis dans l'aperçu — étape 2c-2 (29-30/11/2026)

Ce qui DÉCIDE vit dans des fichiers que `node` fait tourner :
`src/data/mentions-devis.js` (nouveau, n'importe rien : les SEULS textes de
droit que la page imprime), `src/lib/devis.js` (`droitsDuClient`,
`REPONSES_EXCEPTION_URGENCE`, `lieuxDuDevis`, `sousTraitantsDuDevis`,
`signesDuDevis`, `listesNecessaires`, quatre avis, `pastillesDeLEcheance`),
`src/lib/document-devis.js` (les blocs), `src/lib/devis-html.js` (leurs
classes, jamais un texte), `src/lib/instantane-devis.js`,
`src/lib/composition-apercu.js` (`faitsDeLApercu`) et
`src/lib/etapes-apercu.js` (`phrasesDeLApercu`). Ce qui ne s'imprime pas
reste HORS de `src/`, dans `scripts/donnees/` : les 35 sources, avec leur
texte et leur SHA-256 (`mentions-sources.json`, tirées de LEGI et du BOFiP
par `scripts/extraire-mentions-sources.mjs`, joué à la main), les 39
mentions obligatoires avec leur citation (`mentions-obligatoires.mjs`), la
grille « pour qui » (`grille-2c-2.json`) et les mots interdits
(`mots-interdits.mjs`). L'écran : `ApercuDevis.js`, `CarteLigne.js`,
`ConditionsDevis.js`, `DechetsDevis.js`, `DevisScreen.js` (les exemples),
`SaisieDevisScreen.js`. Les contrôles : `npm run verifier-mentions` (le
60e), et neuf autres changés en le disant (`verifier-apercu`,
`verifier-devis`, `verifier-legal`, `verifier-imports`, `verifier-atelier`,
`verifier-emetteur`, `verifier-etats`, `verifier-postes`, `verifier-tva`).
Commits `252dbcb` (la construction, poussé le 30/11 vers 12 h 26, heure de
Paris) et `f6414fe` (la relecture et les deux décisions du 30/11, vers
20 h 34). Le cahier : sa v2, écrite le 29/11 après quatre critiques
adverses de la v1, archivée telle qu'elle a servi, avec en tête ce qui a
changé depuis : `docs/CAHIER-LOT-2C-2.md`. Une seule relecture
(« Accélérer »).

**Rien n'est numéroté, remis, envoyé ni signé** (2c-3 à 2c-5) : tout reste
en essai, « Document d’essai — sans valeur » sur chaque page. **Aucune
migration** (réponse Q2, plus bas) : `schema.sql`, `motifs_refus_remise`,
`cas-remise.json` et l'essai 49-remise ne bougent pas, `CONTRAT_B2` reste
22 clés sur 14 rangs. **Aucun paquet nouveau, aucun module natif** : sur le
PC, `git pull`, puis `npx expo start -c` ; Opus Dev n'est pas reconstruit.

#### Ce qui est construit

- **Les neuf places « [prochaine version d’Opus : …] » de 2c-1 sont
  remplies, et aucune page n'en porte plus** (B.12 de `verifier-apercu` le
  vérifie ; `verifier-mentions` ne le cherche pas dans les pages). Les
  blocs de droit, chacun seulement là où il s'applique, et toujours dans
  cet ORDRE, que les trois modèles garderont :
  1. **le paiement** : « Aucun paiement ni aucune contrepartie, sous
     quelque forme que ce soit, ne sera reçu avant l’expiration d’un délai
     de sept jours à compter de la conclusion du contrat. », sur chaque
     devis à un client qui ne commande pas « pour son entreprise », acompte
     ou non (Q1), hors bâtiment neuf et hors devis tout urgent quand
     l'exception de l'urgence vaut, SANS citer la loi : pour une
     association ou une réponse vide, c'est une règle d'Opus. Quand un
     acompte est demandé, une seconde phrase : le marqueur du rang 10 si
     « À la signature » est choisi sans être permis (la phrase des sept
     jours reste à côté) ; sinon, hors bâtiment neuf, « … payable à la
     signature du devis » quand c'est permis, et, hors des sept jours,
     « … au plus tôt le huitième jour suivant la conclusion du contrat »
     (pour un client « pour son entreprise », seulement si « Dès le 8e
     jour » a été choisi : DROIT-6) ;
  2. **la retenue de garantie** : une rédaction d'Opus qui reprend la loi
     n° 71-584 (dans `OPUS`, pas dans `REPRODUITS`), qui remplace la ligne
     « Retenue de garantie : x % » de 2c-1 (« du montant de chaque
     acompte » est provisoire, au juriste) ;
  3. **l'attestation décennale** : « Attestation d’assurance décennale de
     l’entreprise : à joindre à ce devis. » ;
  4. **les déchets** : la quantité, la collecte séparée, ce qui se fait sur
     le chantier, les points de collecte ou « Aucun dépôt : rien ne
     quittera le chantier. », et le coût « (compris dans les prix du
     devis) » (Q5) ;
  5. **le label RGE et les sous-traitants** : pour l'entreprise, une phrase
     par signe qui couvre des travaux cochés (« détient ») et une pour les
     travaux déclarés sans label sur CE devis (« ne détient pas ») ; un
     travail ni couvert ni déclaré n'a que le marqueur du bloc ; pour
     CHAQUE sous-traitant choisi, « détient » ou « ne détient pas » selon
     ce que son label porte parmi les travaux cochés — expiré, il dit
     « ne détient pas » pour tous ; un justificatif est « à annexer à ce
     devis » ; dès un « ne détient pas », la phrase des aides (Q3) ;
  6. **la rétractation** : l'information du code de la consommation,
     REPRODUITE. Quand l'exception de l'urgence vaut (un client à titre
     privé, une association, une copropriété, une société civile) : sur un
     devis TOUT urgent, la phrase de l'urgence seule, sous « Droit de
     rétractation » ; sur un devis MIXTE, la phrase de l'urgence, puis
     « Les informations ci-dessous valent pour les travaux qui ne sont pas
     marqués « réparation urgente ». », puis l'information ;
  7. **les pièces remplacées** : « … OUI □ NON □ », sur tout devis à un
     client qui ne commande pas « pour son entreprise » (Q4) ;
  8. **la certification du taux réduit** : les modèles de l'administration
     (BOFiP), un par taux, sous un préfixe, avec des pointillés, puis une
     zone « Date : » et une zone « Signature du client : » — jamais sur un
     devis « Oui » à « Pour la TVA », dont chaque ligne à taux réduit porte
     son marqueur ;
  9. **la demande de commencer avant la fin du délai**, sa case « □ »
     jamais pré-cochée ;
  10. **les signatures** : « Pour l’entreprise » et « Le client » ;
      au-dessus de la signature du client, « Bon pour accord sur le devis
      n° DEV-2026-···· d’un montant de … » (Q6 ; le total LU, avec « TTC »
      au régime réel) ; dessous, « Fait en ……… exemplaires originaux. » ;
      JAMAIS seules dans leur enveloppe ;
  11. **le formulaire de rétractation**, au mot, AU DÉBUT D'UNE PAGE À LUI
      (`.page-a-part`, le seul sélecteur qui porte `break-before: page`) —
      un devis tout urgent le porte aussi : la loi le veut sans condition.

  Et la mention de franchise, `MENTION_FRANCHISE`, écrite une fois, que
  `devis.js` et `emetteur.js` importent au lieu de la réécrire.
- **« Pour qui », écrit une fois** : `droitsDuClient` dit, pour la réponse
  « à quel titre » VALABLE, le chantier et les lignes, quels blocs la page
  porte. Les contrôles la jugent contre une GRILLE (36 lignes × 5 réponses)
  et contre des oracles à eux. Un client « pour son entreprise » n'a ni les
  sept jours, ni la rétractation, ni les pièces remplacées.
- **Un devis « Oui » au bâtiment neuf** (« Pour les droits de votre
  client ») ne porte ni rétractation, ni formulaire, ni demande de
  commencer, ni sept jours, ni phrase de l'urgence (L. 221-2 12°) ; les
  pièces remplacées restent ; « À la signature » y reste interdit (le rang
  10, R1 du 13/11). Aucune place, aucun point de plus dans « Pour le
  remettre » (Q2) : un AVIS non bloquant sous « À vérifier » dit ce que le
  code de la construction peut demander (dix jours pour se rétracter, aucun
  paiement ni engagement de payer pendant ce délai, une information dans le
  contrat) et finit par « ne recevez rien, pas même un chèque à encaisser
  plus tard, avant la fin de ce délai. ». Relu contre CCH L. 271-1 et
  L. 271-2, il n'est pas mot pour mot le texte proposé le 29/11 dans les
  notes des décisions de la session : quatre tournures changées, chacune
  avec sa raison, à montrer au propriétaire.
- **« À joindre », jamais « jointe »** : rien ne part avec le devis avant
  2c-4, qui joindra les fichiers. Et aucun vrai devis ne se remettra entre
  2c-3 et 2c-4.
- **Trois textes officiels reproduits mot pour mot** (l'information sur la
  rétractation, le formulaire, les pièces remplacées) et **les deux modèles
  de certification** de l'administration, dans `REPRODUITS`. Chacun se
  refait depuis sa source par une recette : `commeImprime`, puis des
  « paires » de trois genres seulement (une coordonnée de l'entreprise, un
  passage du même texte, un retrait). Ce qu'Opus écrit lui-même est dans
  `OPUS`, jamais présenté comme officiel ; ce que la page écrit à la place
  d'une mention qui manque, dans `MARQUEURS_DROIT`, chacun avec la clé du
  point de « Pour le remettre » qu'il montre (aucune pour « voir
  l’en-tête », compté une fois dans l'en-tête). Une coordonnée manquante
  dans l'information ou le formulaire s'écrit « [à compléter : voir
  l’en-tête] », dans la ligne.
- **L'instantané apprend** (version 2) quatorze colonnes du devis, dont
  `chantier_neuf_tva` et `acompte_a_la_signature`,
  `preuves_tva.declaration_texte`, et trois listes FILTRÉES par le devis :
  les lieux de dépôt et les sous-traitants qu'il CHOISIT, les signes de
  qualité qui portent un travail COCHÉ — jamais tout « Mon entreprise ».
  `champs-instantane.json` passe de 110 à 146 chemins. Une liste nécessaire
  que le téléphone n'a pas pu lire ARRÊTE l'aperçu, avec « Revenir au
  devis » : ce que le téléphone n'a pas lu ne s'imprime pas.
  > **Depuis le 08/12/2026 (2c-3a), ce refus ne peut plus arriver sur un
  > devis réel** : la base lit elle-même ses tables, et rend `[]` quand il
  > n'y a rien ; la démonstration passe `[]` pour une liste absente, et les
  > exemples ont leurs listes. Les trois phrases (`lieuxNonLus`, `signesNonLus`,
  > `sousTraitantsNonLus`) et la branche `liste_non_lue` de la séance restent
  > dans le code sans pouvoir s'afficher (relecture ECR-8) : à retirer, ou à
  > garder exprès, en 2c-3b (`docs/A-FAIRE.md`). Voir « L'instantané d'un
  > devis, calculé par la base — étape 2c-3a ».
- **« Ce que montre cet aperçu » dit un fait par phrase**
  (`phrasesDeLApercu`) : ce qu'il manque ; le numéro et la date, qui se
  poseront à la remise ; les pièces à joindre, en quatre formes selon ce
  que la page porte VRAIMENT ; « La présentation changera avec les trois
  modèles et votre logo ; le contenu, non. » ; le bâtiment neuf ;
  l'exemple ; les avis. La phrase de 2c-1, « ce qui viendra est marqué dans
  la page », est partie avec les places.
- **Quatre avis de plus sous « À vérifier »**, qui ne bloquent rien et
  lisent la même grille que la page : le photovoltaïque à 5,5 %, le devis
  MIXTE (« Faites plutôt deux devis »), la réparation urgente hors du
  domicile d'un particulier, le bâtiment neuf.
- **Les aides de la saisie disent ce que la page fait maintenant** :
  l'échéance de l'acompte (réécrite après la réponse Q1 : « … ; le devis le
  dit à votre client. »), le taux réduit (« Le devis imprime, au-dessus des
  signatures, la certification proposée par l’administration… »), « Je ne
  détiens pas de label » et un sous-traitant sans label (« … avec une
  phrase sur ce que l’absence de label peut changer pour ses aides »), et,
  sous le coût des déchets, « Le devis dira que ce coût est compris dans les
  prix de vos lignes : s’il ne l’est pas, ajoutez une ligne pour
  l’évacuation des déchets. ».
- **Cinq exemples dans Opus Dev** au lieu de trois : « Exemple : 60 lignes »
  enrichi (un signe pour deux travaux, un sous-traitant labellisé pour une
  partie seulement, « Aucun dépôt », un devis mixte, les deux
  certifications), et deux nouveaux, « Exemple : tout urgent » et
  « Exemple : bâtiment neuf ». Fabriqués dans `apercu-exemples.js` : la
  démonstration ne change pas. « Détails de la fabrication » montre SIX
  empreintes au lieu de quatre (Eu et En s'ajoutent).
- **Trois drapeaux de relecture**, vides, dans `legal.js` :
  `MENTIONS_RELUES_PAR` (un RÔLE, jamais un nom), `MENTIONS_RELUES_LE`,
  `MENTIONS_RELUES_EMPREINTE` (le SHA-256 de ce que le juriste a relu : un
  seul caractère changé ensuite la périme). `verifier-legal` refuse qu'Opus
  quitte `'essai'` sans eux, et refuse dès maintenant qu'on en remplisse un
  sans les deux autres. La `VERSION` des conditions ne change pas : la
  phrase des CGU sur les déclarations de l'artisan, et leur ré-acceptation,
  sont reportées à 2c-3, la première étape où un texte part chez quelqu'un.
- **Les contrôles.** `verifier-mentions` : chaque mention obligatoire et sa
  citation EXACTE de sa source ; le SHA-256 des 35 sources, et celui des
  trois textes reproduits écrit EN DUR dans le contrôle ; chaque texte
  reproduit refait depuis sa source ; chaque rédaction d'Opus égale à sa
  copie en toutes lettres ; et chaque mention à sa place EXACTEMENT quand
  elle est due, jugée par un oracle écrit à part sur 947 cas (0,6 s, sous
  un plafond de 30 s écrit en dur). `verifier-apercu` : B.12 réécrit autour
  d'un oracle ; B.16 (aucune aide de l'écran ne finit dans la page, phrase
  par phrase) ; C.5 (le formulaire, et lui seul, porte `.page-a-part` et
  commence par son titre ; les signatures jamais seules) ; B.9 (le « Bon
  pour accord » et le « Total » égalent le total de la base, et le coût des
  déchets n'y entre jamais). Une seule liste de mots interdits, quinze
  règles, dont « (5) », la marque d'une instruction restée dans un texte
  reproduit. Et `verifier-imports` refuse qu'un fichier de `src/` charge un
  fichier hors de `src/`, `assets/`, `package.json` et `app.json` : c'est
  ce qui garantit que `scripts/donnees/` ne part jamais sur le téléphone.
- **Ce que le droit coûte en pages** (Chromium, à l'échelle d'iOS : pas
  l'iPhone) : « Exemple : 1 ligne » passe d'une page à QUATRE, dont le
  formulaire seul ; « 5 postes » en fait cinq, « 60 lignes » sept, « tout
  urgent » trois, « bâtiment neuf » deux. Le modèle « Compact » ne pourra
  réduire que le détail des travaux, jamais les blocs de droit.
- **Le paquet iOS** : 8 115 103 octets, mesuré sur l'arbre non commité
  qui est devenu `f6414fe` (le même `src/`, relevé par empreintes SHA-256),
  soit +101 700 depuis la fin de 2c-1 et **99,2 % du seuil** de +1,5 Mo
  que le cahier de 2c-1 s'était donné : il reste environ 12 600 octets
  (DÉDUIT : la base de 6 627 732 octets est lue dans la section de 2c-1,
  pas remesurée). Les trois modèles et le logo le dépasseront
  probablement : **c'est une décision à prendre AVANT eux**, pas une
  alarme. Les pistes : le témoin et les exemples, données de développement
  que Metro range aussi dans le paquet publié (le témoin seul pèse 53 467
  octets de source), et `PAIRES` et `commeImprime`, des notes de
  développeur que `mentions-devis.js` fait entrer dans le paquet (TECH-2).
  > **Réglé le 01/12/2026 par M0** (`edf8d51`) : le témoin et les exemples
  > ont quitté le paquet publié, 8 048 237 octets, il reste 79 496 octets
  > sous un plafond que `lire-exports` tient. Voir « Les trois modèles et
  > le logo — décisions du 01/12, et M0 ».

#### Les décisions du propriétaire

| date | sa réponse | ce qu'elle a construit |
|---|---|---|
| 29/11 au soir | Q1, quand le client paie : **« La phrase de la loi (Recommandé) »** | la phrase des sept jours sur chaque devis à un client qui ne commande pas « pour son entreprise », acompte ou non, sauf un devis tout urgent quand l'exception vaut ; l'écran conseille d'attendre le 8e jour ; la pastille « Dès le 8e jour » reste |
| 29/11 au soir | Q2, un devis « Oui » au bâtiment neuf : **« Le remettre quand même »** (la réponse C ; la recommandation était A, le refuser) | aucune migration, aucun rang 15, aucune place dans la page ; ni rétractation, ni formulaire, ni demande, ni sept jours, ni phrase de l'urgence ; un avis non bloquant ; « À la signature » reste interdit |
| 29/11 au soir | Q3, quand le label manque : **« Une phrase générale (Recommandé) »** | « Lorsque l’octroi d’une aide financière est subordonné à la détention d’un label ou d’un signe de qualité pour une catégorie de travaux, cette aide ne peut pas être obtenue pour les travaux de cette catégorie réalisés par une entreprise qui ne le détient pas. », provisoire (le juriste dira s'il faut nommer les aides) |
| 29/11 au soir | Q4, les pièces remplacées : **« Sur tous ces devis (Recommandé) »** | la question et ses deux cases sur tout devis à un client qui ne commande pas « pour son entreprise » |
| 29/11 au soir | Q5, le coût des déchets : **« « Compris dans les prix » (Recommandé) »** | « (compris dans les prix du devis) » sur la page, et le rappel sous le champ du coût |
| 29/11 au soir | Q6, au-dessus de la signature du client : **« Le numéro et le total (Recommandé) »** | « Bon pour accord sur le devis n° … d’un montant de … », et « Fait en ……… exemplaires originaux. » dessous |
| 30/11 | DROIT-6, un client « pour son entreprise » dont l'échéance n'a jamais été touchée : **« Ne rien imprimer (Recommandé) »** | la page ne dit rien de l'échéance ; « Dès le 8e jour » ou « À la signature » choisis s'impriment comme avant ; pour ce client, la pastille dit « Dès le 8e jour », sans « (par défaut) » |
| 30/11 | DROIT-3, un bâtiment neuf avec un acompte « À la signature » : **« Oui, ce texte (Recommandé) »** | le marqueur devient « [à compléter : quand se paie la somme demandée d’avance — voyez « Conditions »] » ; les autres devis gardent « … — pas avant sept jours pour ce client] » |

#### Ce qu'il ne faut pas redécouvrir

> **Un texte officiel se refait depuis sa source, par une recette qu'un
> contrôle rejoue — et la typographie d'Opus n'y touche que l'apostrophe et
> les guillemets.** La v1 du cahier mettait des espaces insécables avant
> « : » dans les textes reproduits ; les sources et la page de 2c-1 ont une
> espace ordinaire (mesuré) : la page aurait mêlé deux typographies. Toute
> autre substitution que les trois genres permis ferait du texte une
> rédaction d'Opus, rangée dans `OPUS`. Et les mots interdits se jugent sur
> ce que le fichier EXPORTE, jamais sur les sources : jugées, 13 sources sur
> 35 rougiraient (mesuré à la construction).

> **Une phrase de droit écrite deux fois finit par diverger.**
> `MENTION_FRANCHISE` vit dans `mentions-devis.js`, que `devis.js` et
> `emetteur.js` importent : une copie changée seule rougit (sabotage S68).

> **Monter trois versions ensemble rend les empreintes aveugles : on
> construit en deux temps.** B.15 compare chaque document à son empreinte
> sous la MÊME version ; monter l'instantané, la composition et le gabarit
> d'un coup aurait laissé passer n'importe quel document. B.15 est resserré
> (un document changé exige `VERSION_COMPOSITION` montée, quelle que soit
> celle de l'instantané), et l'instantané est monté seul d'abord, avec la
> preuve qu'AUCUN document ne changeait : 271 documents égaux sur 271, et un
> `--figer` repris des empreintes de HEAD qui réécrit le même fichier au
> caractère près. La composition et le gabarit sont venus ensuite.

> **Une empreinte dit QUE la page a changé, jamais si elle est juste.** Le
> banc de la construction a trouvé des défauts que B.15 SEUL voyait (« Aucun
> dépôt » imprimé avec un tri qui nomme une sorte, le coût des déchets dans
> le total, « ne détient pas » pour un travail couvert…) ; la relecture a
> remis vingt-cinq défauts dans la page, et dix-neuf n'étaient vus que par
> B.15 (CTL-1). Or un
> `--figer` sous une version montée les laisse tous passer — et la
> correction de la relecture a justement monté la composition à 3 puis
> figé. D'où des ORACLES écrits en toutes lettres : le contenu des blocs,
> les déchets et l'énergie, et l'échéance de la somme demandée d'avance,
> jugée deux fois, par un oracle de `verifier-apercu` et un autre de
> `verifier-mentions`. Éprouvé : un ancien comportement remis, la composition
> montée à 4 puis figée, B.15 reste vert et les oracles rougissent.

> **Une empreinte partie ne se refige pas sous la même version.** La
> composition 2 est partie avec `252dbcb` ; les corrections l'ont montée à
> 3. DROIT-3 et DROIT-6, faits avant l'envoi de la 3, sont restés sous
> elle : `--figer` refuse un document changé sous la même version, et
> l'agent est reparti du fichier d'empreintes de HEAD (la 2, la dernière
> envoyée) pour refiger. Trois documents ont changé, relus un par un, et
> aucun autre.

> **Un contrôle qui relit la fonction qu'il juge ne juge rien.** B.12
> relisait `droitsDuClient` pour savoir quels blocs attendre : un formulaire
> retiré d'un devis tout urgent passait (S13 bis). Il juge désormais par un
> oracle écrit dans le contrôle, que `droitsDuClient` doit égaler.

> **Quand une aide et la page se contredisent, chercher laquelle a tort
> avant de toucher un mot** (DROIT-1, DROIT-2 et ECRAN-1, une seule
> racine). Sur un devis tout urgent, pour une petite entreprise hors de son
> activité ou sans réponse « à quel titre », l'aide de l'échéance disait
> « le devis le dit à votre client » et la page ne le disait pas. La
> construction l'avait vu et laissé ; la relecture de l'écran proposait de
> changer l'aide. C'était la PAGE qui avait tort : L. 221-10 4° et
> L. 221-28 8° ont la même condition, « au domicile du consommateur », et
> la prudence d'Opus (le rang 10, 12-13/11) refuse cette exception à une
> petite entreprise et à une réponse vide — la page l'appliquait, et, avec
> « À la signature », posait en même temps le marqueur qui la refuse. Une
> liste écrite une fois, `REPONSES_EXCEPTION_URGENCE`, lue par
> `signaturePermise` ET par `droitsDuClient`. Mesuré sur une matrice de 30 cas : 2 aides fausses et 4
> écarts entre la page et le rang 10 avant, 0 et 0 après ; 4 documents sur
> 276 changent (cas-remise 94, 97, 98, 99). Une propriété le tient
> désormais : l'aide dit « le devis le dit » ⇒ la page imprime les sept
> jours.

> **Un fait de la page se lit dans ce que la composition a POSÉ, jamais en
> cherchant un mot dans tout le document** (TECH-1). « Ce que montre cet
> aperçu » comptait l'attestation à joindre en cherchant « à joindre à ce
> devis » dans tous les textes : une désignation tapée « Photos à joindre à
> ce devis » faisait annoncer, sur un devis « Non » à la décennale, une
> attestation que la page ne demandait pas. La ligne se reconnaît
> maintenant par ÉGALITÉ (`LIGNE_DECENNALE`, écrite une fois). Puis
> l'épreuve des corrections a trouvé le trou de la vérification nouvelle :
> son texte tapé finissait TOUJOURS par « à annexer à ce devis », et trois
> règles fausses passaient au vert (F2b, F2c, F5). **Un texte d'épreuve qui
> finit toujours pareil n'éprouve qu'une forme** : sept formes désormais,
> l'ancienne et la fin exacte de chaque modèle d'Opus qui porte une pièce,
> avec et sans son point, prises dans `mentions-devis.js` (le modèle),
> jamais dans le code jugé.

> **Un cas que l'application ne fabrique jamais peut quand même venir de
> la base** (C8). Les sortes de déchets s'impriment dans l'ordre du
> catalogue ; l'application les range à chaque appui, la base ne trie rien.
> Aucun cas n'avait donc un autre ordre, et un `map` à la place du `filter`
> passait tous les contrôles. Une version plus ancienne ou un client
> modifié peuvent écrire un autre ordre : un document composé À PART, aux
> sortes rangées à l'envers, le tient. Même épreuve, autre trou (E7) : une
> prop posée deux fois dans `<CarteLigne>` (la dernière gagne) n'était vue
> que par le cliquet du linter, et **une garde de linter se consomme** — un
> changement qui corrige une autre alerte la libère. La vérification lit
> maintenant la valeur dans la balise.

> **Une décision qui change ce que la page imprime se relit contre ce que
> l'écran promet** (DROIT-6). Une fois « rien d'imprimé » pour un client
> « pour son entreprise », la pastille « Dès le 8e jour (par défaut) »
> devenait fausse pour lui : `pastillesDeLEcheance` lui dit « Dès le 8e
> jour », un texte qui existait. C'est une conséquence de sa décision, pas
> une décision de plus : à lui montrer.

> **Une phrase d'écran qui résume la loi se relit contre l'article**
> (DROIT-4). « Ces chantiers sortent du code de la consommation » était
> faux : L. 221-2 n'écarte les chantiers neufs que du chapitre des contrats
> signés hors établissement ou à distance, et la page du même devis porte
> encore le médiateur et les pièces remplacées. La phrase venait de la
> rédaction de la session, pas du propriétaire. Elle dit maintenant
> « … sortent des règles du code de la consommation sur les contrats signés
> hors de vos locaux ou à distance (art. L. 221-2) … ». **Et un texte de
> droit changé AVEC sa copie figée passe tous les contrôles** (C2, laissé
> ouvert) : c'est une décision visible dans le diff d'un contrôle, et seule
> la relecture du juriste la tient — d'où les drapeaux `MENTIONS_RELUES_*`.

> **Un correctif reçu d'un autre agent se relit aux octets.** Celui des
> oracles de CTL-1 portait deux classes d'expression régulière écrites avec
> des caractères INVISIBLES (une insécable et une fine insécable, en
> clair) ; elles ont été récrites avant d'entrer. Aucune ligne ajoutée au
> dépôt n'en porte (mesuré).

#### Vérifié, et comment

| | relevé |
|---|---|
| `npm run verifier` | 60 sur 60, code 0, avant chaque commit ; relancé à la fin sur `f6414fe` : 77,0 s |
| `verifier-mentions` · `verifier-apercu`, relancés pour cette section sur `f6414fe` | code 0 · code 0 ; 947 cas en 0,6 s ; les six empreintes ci-dessous |
| le linter | 32, le cliquet |
| `generer-cas-remise --verifier` | 237 cas, code 0, sur une grappe PostgreSQL 16 privée : la VRAIE fonction rend toujours `cas-remise.json`, rien n'a bougé dans « Pour le remettre » |
| `npm run essais-sql` | 38 sur 38 à la construction ; pas relancé après les corrections (`supabase/` intact) ; le job `essais-sql` de GitHub, vert sur les deux commits |
| les quatre exports et `lire-exports`, sur l'arbre non commité devenu `f6414fe` (même `src/`) | code 0 ; un « Exported » et zéro « Import stack » chacun ; dans le `.hbc` iOS (UTF-16), le marqueur du neuf et « contrats signés hors de vos locaux ou à distance », l'ancienne phrase absente. Relevé à la construction : « Bon pour accord sur le devis » dans le paquet, ni la liste des mots ni les sources |
| `mesure-apercu`, au navigateur | 227 justes, 0 en échec (60 s) |
| `mesure-devis`, passage COMPLET | 1 238 justes, 0 en échec, 43 min 30 s |
| un pointage au navigateur des trois corrections du 30/11, en vrais événements tactiles | 14 justes : la carte d'une ligne à 10 % de « Sol du séjour » (TVA « Oui ») montre la phrase du rang 3 ; « Muret de clôture » passé « pour son entreprise » : les pastilles sans « (par défaut) », rien d'imprimé, puis le huitième jour une fois choisi ; le neuf avec « À la signature » porte « … — voyez « Conditions »] ». Un script HORS du dépôt, non rejouable, non éprouvé par sabotage |
| les bancs de sabotages | construction : 93 joués, 92 refusés par la vérification visée, 1 par une autre, 0 vert (12 sans objet : 9 sous Q2, 3 dès le cahier). Corrections : 11 sur 11. Leur épreuve : 31, quatre trous, trois fermés (F2b, F2c, F5), un laissé ouvert (C2). Suite du 30/11 : 9 sur 9, puis son épreuve, 47 : deux trous fermés (E7, C8), deux laissés ouverts (C14, C16 : des sabotages des oracles eux-mêmes, que B.15 seul voit) |
| la relecture unique | quatre angles (droit, technique, écran, contrôles) : 35 constats, aucun « grave » au sens d'« Accélérer » ; chaque « moyen » contredit ; corrigés : DROIT-1, DROIT-2 et ECRAN-1, DROIT-4, TECH-1 (avec ECRAN-5), puis, après les réponses du 30/11, DROIT-3, DROIT-6, ECRAN-2 et CTL-1 ; le reste dans `docs/A-FAIRE.md` |
| la vraie base | aucune migration, aucune écriture. Lue par sa FORME : les 50 colonnes que lit l'instantané existent, `authenticated` les lit, `anon` non. La seule que l'application lit pour la première fois, `preuves_tva.declaration_texte`, existe ; `authenticated` peut la lire, `anon` non |
| GitHub | « Vérifier » vert sur `252dbcb` et `f6414fe`, les deux jobs (`verifier`, `essais-sql`), relevé par `gh api` |

#### ESSAYÉ SUR L'IPHONE le 30/11/2026

Par le propriétaire, dans Opus Dev, après `git pull` et `npx expo start -c`
(sans reconstruction), sur la version `f6414fe`. Les sept questions qu'on
lui a posées, puis ses réponses, mot pour mot :

1. « Exemple : 1 ligne » : combien de pages ? Le formulaire de rétractation
   commence-t-il en haut d'une page ?
2. « Exemple : 5 postes (9 lignes) » : la page des signatures contient-elle
   aussi autre chose que les signatures ?
3. « Exemple : tout urgent » : la phrase sur la réparation urgente, puis le
   formulaire à la fin ? Le texte ne parle-t-il nulle part de « quatorze
   jours » ?
4. « Exemple : bâtiment neuf » : la ligne à 10 % a-t-elle un repère orange ?
   Le devis n'a-t-il ni texte sur la TVA réduite, ni rien sur la
   rétractation ?
5. Partout : un bloc est-il coupé entre deux pages ? La case « □ » est-elle
   bien un carré, et pas un « ? » ?
6. « Exemple : 60 lignes » → « Détails de la fabrication » : les six codes,
   E1 `eca09b1c`, E5 `329616fc`, E60 `3c820a3c`, Eu `57b90ad1`, En
   `eb09f397`, tampon `04bea5c4` ?
7. Un de ses brouillons : les nouveaux blocs ? Et, pour un client « pour son
   entreprise », la pastille « Dès le 8e jour » ?

> « 1/ le devis fais 4 page le formulaire et le model de formulaire de
> retractation et une seul page en 4 eme page . 2/ sur la page de signature
> il y a la case pour commencer les travaux avant le delais de retractation .
> 3 / je vois la phrase qui explique que il n'y a pas de dalis de
> retractation mais a la fin des document il y a quand meme un formulaire de
> retractation . 4 /oui je voit la ligne orange et non il n'y a aucun
> document sur la tva reduite ni sur la retractation . 5/ non  . 6 /oui .
> 7/ oui mais si je met pour sont entreprise  dans sont activite principal
> je ne voit pas de delais de retractation et je voit pour le paiment
> payable au plus tot le huitieme jour »

Puis, à une question posée à part : la case est-elle un petit carré vide ?
« Oui, un carré vide ».

| question | ce que la réponse établit |
|---|---|
| 1 | **WebKit respecte `break-before: page`** : le formulaire est seul sur sa page, la quatrième. C'était NON VÉRIFIÉ ; s'il l'avait ignoré, 2c-3 aurait dû refuser la remise. Quatre pages, comme sous Chromium |
| 2 | la page des signatures n'est pas seule : la demande de commencer est au-dessus, dans la même enveloppe (D30), comme voulu |
| 3 | **voulu**, et c'est la question qui demande le plus d'explication : un devis TOUT urgent porte la phrase de l'urgence ET le formulaire (DR4). L. 221-9 al. 4 veut le contrat « accompagné du formulaire type », sans condition, et L. 242-6 punit son absence ; l'en-tête officiel du formulaire dit de le renvoyer « uniquement si vous souhaitez vous rétracter » : il ne promet aucun droit. Le propriétaire l'a remarqué comme une contradiction ; c'est au juriste (J-V14) |
| 4 | le marqueur orange sur la ligne à 10 %, aucune certification, aucun bloc de rétractation (Q2) |
| 5 | rien n'est coupé entre deux pages ; la case « □ » est un carré (Inter la dessine sous WebKit) |
| 6 | **les six empreintes sont égales** : sous Hermes, l'iPhone compose les cinq exemples et tamponne le témoin octet pour octet comme `node`. C'était le premier risque de 2c-1, et la première preuve qu'il est écarté pour les blocs de droit |
| 7 | les blocs sont sur son brouillon ; « pour son entreprise » ne porte aucun bloc de rétractation (juste). Mais « payable au plus tôt le huitième jour » s'imprime : relevé par la FORME sur la vraie base, son brouillon porte `acompte_a_la_signature = false`, écrit pendant l'essai de 2b-3 (16/11). DROIT-6 imprime un choix fait : la page est juste. **Le manque est ailleurs : un choix fait ne pouvait plus être retiré**, donc ce brouillon ne pouvait plus revenir à « ne rien écrire » (section suivante) |

Ce que l'essai n'a pas dit : le temps de fabrication ; les niveaux de gris ;
si un nom tient sur les pointillés de « Je soussigné(e) » ; VoiceOver.

#### Le soir du 30/11 : un choix qui ne se retirait pas

Posées au propriétaire après son essai, ses réponses mot pour mot :

| question | réponse |
|---|---|
| comment revenir à « rien de choisi » dans « Quand le client paie » ? | **« Un 2e appui retire (Recommandé) »** : toucher une seconde fois la pastille déjà choisie retire le choix, pour tous les clients. Pour un particulier, vide vaut le 8e jour : la page ne change pas |
| la phrase « Rien de choisi : le devis ne dira pas quand se paie cette somme. » sous les pastilles, pour un client « pour son entreprise » ? | **« Oui, cette phrase (Recommandé) »** |

La règle de 2b-4, « une pastille déjà choisie ne se défait pas au second
appui », vaut toujours pour le PRIX DU DEVIS (gratuit ou payant) : elle ne
change pas.

**Construit le 30/11 au soir, commit `a164382`** (aucune migration, aucun
module natif : `git pull`, puis `npx expo start -c`) :

- `echeanceApresAppui(valeur, appui)` (`devis.js`) : une pastille non
  choisie se choisit, la pastille déjà choisie rend `null`. La carte
  l'appelle par `choisirEcheance`, par la voie unique (`choisir` →
  `lireConditions` → la file), en lisant la RÉFÉRENCE, comme `choisirCout` ;
- `phraseRienDeChoisi(valeur, reponse)` : la phrase pour la réponse
  VALABLE `'professionnel'` et une échéance vide, sinon `null` ; posée SOUS
  les pastilles (rien ne naît au-dessus d'elles), dite à VoiceOver à
  l'appui qui la fait apparaître ;
- **la chaîne d'écriture savait déjà envoyer un vide** : lu, puis mesuré
  (la vraie file envoie UNE modification `{acompteALaSignature: null}`,
  `devisVersBase` en fait `acompte_a_la_signature: null`, `rowToDevis` la
  relit vide). Sur une grappe PostgreSQL 16 privée, avec `set local role`
  hors d'un bloc `do` : un vide écrit après `false` (client « pour son
  entreprise ») ou après `true` (à titre privé) rend la MÊME liste
  « Pour le remettre » qu'un vide d'origine. Sur la vraie base, la forme
  seulement : la colonne est booléenne, sans défaut, aucune contrainte ne
  la nomme ; rien n'y est écrit ;
- `verifier-devis` gagne « 2c-2 bis » (a à f : les deux fonctions faites
  tourner, la phrase en toutes lettres, le vide de bout en bout, la carte,
  la copie de `mesure-devis`) ; `mesure-devis` une section au navigateur.
  Les 60 contrôles, le linter à 32, et `verifier-apercu` : **les empreintes
  n'ont pas bougé**, aucun document ne change (DROIT-6 était déjà là).

Une relecture adverse : aucun défaut grave ; elle a fait tourner le cas
EXACT du propriétaire (« pour son entreprise », un acompte de 30 %, « Dès
le 8e jour » retiré) au navigateur : vert. Ses mineurs sont dans
`docs/A-FAIRE.md` — deux trous de contrôle (une saisie qui changerait le
vide en `false` quand un acompte est posé, et un AUTRE geste de la carte
qui écrirait `echeance: null`, passent les contrôles), la rangée
« Conditions » qui ne distingue pas `false` de vide, et deux commentaires
(celui de DROIT-6 dans `document-devis.js` dit encore « pas touché »).
**Pas encore essayé sur l'iPhone.**

#### Ce qui n'a PAS été vérifié

- **sur l'iPhone**, après l'essai du 30/11 : VoiceOver, les niveaux de
  gris, le temps de fabrication, un nom long sur les pointillés, et
  `break-inside: avoid` sur un devis plus long que les exemples (le
  formulaire en tête de page, le nombre de pages et les six empreintes,
  eux, sont vus) ;
- **au navigateur, la page n'est qu'indicative** : les PDF de Chromium
  prouvent la chaîne, pas le document (échelle 1,0667). Sous Chromium, les
  deux colonnes de signatures ne sont pas alignées (environ 14 points),
  sans rien chevaucher ;
- **deux des quatre avis n'ont été vus à l'écran par aucune mesure écrite**
  (le photovoltaïque à 5,5 % et le bâtiment neuf) : `verifier-devis` les
  fait tourner, sur 28 cas ;
- **`mesure-apercu` compare la phrase du neuf à la constante qu'il
  importe** : seul `verifier-apercu` la tient mot pour mot ;
- **le corpus de `verifier-apercu`** n'a aucun devis mixte pour une petite
  entreprise ou sans réponse (`verifier-mentions` et les avis les
  tiennent), et la vérification « texte tapé » n'atteint les lieux de
  dépôt, les signes et les sous-traitants que sur 2, 3 et 2 cas ;
- **le droit** : aucun texte nouveau n'a été lu par le propriétaire ni par
  un juriste ; les trois drapeaux sont vides ; les sources ont été lues dans
  LEGI (jusqu'aux quotidiennes du 28/11) et dans le jeu ouvert du BOFiP
  (29/11), jamais sur Légifrance (403 au conteneur). La question n° 2 du
  juriste, à poser AVANT 2c-3 : un devis de fourniture et pose est-il une
  vente (J-V1) ? Si oui, l'information sur la rétractation, qui imprime le
  départ du délai d'un service (« jour de la conclusion du contrat »,
  provisoire), et la demande de commencer sont à revoir ;
- **les trous laissés ouverts** : C2 (un texte de droit de l'écran changé
  avec sa copie), C14 et C16 (un oracle neutralisé en même temps que le
  défaut qu'il garde) ;
- le banc complet de la construction n'a pas été rejoué après les
  corrections (seuls les bancs des corrections) ; Android n'est
  qu'exporté.

**Le geste qui reste au propriétaire** (cahier §11.7), à faire avant le
premier VRAI devis — rien ne presse tant que tout est en essai : ouvrir sur
Légifrance et sur le BOFiP les cinq textes officiels (le formulaire,
l'information sur la rétractation, les pièces remplacées, la mention de
franchise, les modèles de certification), les copier-coller dans la
conversation, un par message, sans rien recopier à la main : Opus les
comparera, à la machine, à ce qu'il imprime. Toujours ouvert.

La suite : `docs/A-FAIRE.md`, « Après l'étape 2c-2 » ; `docs/PLAN-DEVIS.md`
10.29. L'étape suivante est **les trois modèles (Classique, Épuré, Compact)
et le logo** — avec, avant elle, la décision sur le poids du paquet —, puis
2c-3a, 2c-3b, 2c-4 et 2c-5 (l'ordre décidé le 29/11).

### Les trois modèles et le logo — décisions du 01/12, et M0 (01/12/2026)

L'étape entre 2c-2 et 2c-3a (décidée le 29/11 : le numéro de 2c-3 fige le
devis remis, donc son modèle). Ses rapports de lecture et sa synthèse sont
dans le dossier de travail de la session, pas dans le dépôt.

**Les six réponses du propriétaire, le 01/12** (toutes « Recommandé ») :
trois présentations, **« Classique »** (logo au centre, tableau à colonnes —
quantité, prix à l'unité, TVA, total —, des TRAITS et jamais de fonds gris :
WebKit ne les imprime pas), **« Épuré »** (la page d'aujourd'hui) et
**« Compact »** (le détail des travaux plus serré ; le droit reste entier,
donc « 50 lignes en 2 pages », proposé le 17/10, ne se promet plus) ; sans
choix, **« Épuré »**, identique au caractère près (les empreintes vues sur
l'iPhone restent valables) ; le choix **une fois, dans « Mon entreprise »**,
et l'aperçu d'un devis laisse ESSAYER les autres sans rien écrire ; le
fichier du logo **privé** (un espace `logos` à part : le plan disait public) ;
envoyé depuis **la Photothèque ou Fichiers**, PNG ou JPEG seulement ; **la
bande de chantier d'Opus sur les trois**.

Le découpage, sans aucune reconstruction (aucun module natif nouveau :
`SaveFormat.PNG` d'`expo-image-manipulator` est déjà dans Opus Dev) :
**M0** le poids et les gardes (fait) ; **M1** les trois présentations,
sans migration ; **M2** le choix enregistré et le logo, avec la migration
et la fonction `compte` redéployée AVANT le `git pull`.

#### M0 — le poids et les gardes (`edf8d51`)

> **Une sortie anticipée sous `__DEV__` ne retire RIEN du paquet publié.**
> `if (!__DEV__) return null;` suivi d'un `require` : Metro remplace bien
> `__DEV__` par `false` et plie la condition, mais il garde le code qui suit
> un `return`, et relève donc la dépendance. Le PDF témoin et les exemples
> d'Opus Dev partaient ainsi dans la version publiée depuis 2c-1. Un
> `require` écrit DANS la branche `if (__DEV__) { … }` (ou dans un ternaire
> `__DEV__ ? require(…) : …`) en sort : la branche disparaît avant que Metro
> ne relève les dépendances. Metro plie d'autres formes (un `&&`, une
> constante) ; Opus n'en accepte qu'une, et H.4 refuse les autres.

Mesuré : le `.hbc` iOS passe de 8 116 026 à 8 048 237 octets (−67 789) ;
dans Opus Dev, rien ne change. Les gardes posées :

- **`lire-exports`** (le job `verifier` de GitHub, pas `npm run verifier`) :
  cinq MARQUES, absentes des `.hbc` iOS et Android, présentes dans le
  paquet de développement ; un **plafond** du `.hbc` iOS, 8 127 733 octets
  (la base de 2c-1 plus 1 500 000), affiché avec sa marge à chaque passage
  — le relever est une décision du propriétaire, pas un réglage ; aucun
  chemin de la machine dans le `.hbc` (sinon la taille dépendrait du dossier
  de travail).
  > **Une marque se prend dans une CHAÎNE du code de son fichier**, lue par
  > l'arbre syntaxique — jamais un commentaire, un nom de fonction, ni un
  > chemin d'`import` : la construction publiée les retire même quand le
  > module y est, et une absence ne prouverait plus rien. Et le paquet de
  > développement n'est PAS une contre-épreuve : il garde commentaires et
  > noms (relecture B1, mesuré).
- **`verifier-apercu`, C.10** (nouveau) : `INVARIANTS_DE_PAGE` portait les
  nombres du droit (8,5 pt, 8 et 20 mm, 12 pt, 60 mm) et **aucun script ne
  les lisait** — le commentaire du gabarit disait le contraire. C.10 calcule
  la cascade CSS de chaque élément sur 278 pages (la règle qui l'emporte,
  l'héritage, les `em`) ; le texte du droit est reconnu par le DOCUMENT, pas
  par le nom de sa classe (un bloc sorti de `.droit` se mesure encore) ; une
  zone doit être en `display: block` (une `<span class="zone">`, sans aucun
  CSS, a 0 mm de haut : mesuré dans Chromium). Et C.3 refuse toute marge,
  tout remplissage, tout décalage NÉGATIF, et `position: absolute` hors des
  points du rang : rien n'écrit dans la marge, où le tampon pose sa tête et
  son pied.

> **Un contrôle qu'une étape suivante va RE-FIGER s'éprouve sur ce chemin.**
> Le premier C.10 tenait sur la page d'aujourd'hui, et une zone posée en
> `inline` ne faisait rougir que les empreintes de B.15 — que M1 refigera en
> montant `VERSION_GABARIT`. Les contradicteurs ont rejoué le chemin entier
> de M1 (version montée, `--figer`) : après, plus rien ne voyait la zone
> écrasée. Corrigé, puis rejoué : seule C.10 reste rouge.

Deux pièges de mesure, à ne pas redécouvrir :

- **le cache de Metro est partagé** (`/tmp/metro-cache`) : un export fait
  dans le dépôt après un travail dans une copie a servi les chemins de la
  copie, et le paquet de développement a paru 94 Ko plus lourd. Une taille
  se mesure dans le dépôt, avec `--clear` ;
- **un `node_modules` en lien symbolique ajoute environ 400 octets au
  `.hbc`** (Metro y grave `/assets/_________home/…`) : une mesure de taille
  faite dans une copie ainsi montée est fausse d'autant.
  > **Corrigé par la relecture de M1 (TECHNIQUE-1, 02/12/2026) : cet
  > « environ 400 » n'est pas une constante, et rien ne se corrige
  > « d'autant ».** Mesuré deux fois : +1 015 et +1 017 octets sur
  > `7d3ab3d` (le même `src/` qu'`edf8d51`), −490 et −491 sur `1585320`. La
  > note « +421 octets » de `lire-exports.mjs` vient aussi de M0, et n'est
  > pas encore corrigée (`docs/A-FAIRE.md`). La taille du `.hbc` n'est pas
  > additive : la plupart des changements la déplacent de quelques dizaines
  > à quelques centaines d'octets, mais un seul littéral peut la déplacer
  > jusqu'à environ ±11 Ko (« Les trois présentations du devis — étape
  > M1 »). Une mesure faite dans une copie ne se compare qu'à une mesure
  > faite dans la même copie.

Vérifié : `npm run verifier` (60, code 0), les quatre exports comme le job
GitHub puis `lire-exports` (code 0) ; une relecture (deux angles), un
contradicteur par constat, quatre constats moyens corrigés et leurs
sabotages refusés. Pas vérifié : rien sur l'iPhone (aucun changement visible
attendu) ; C.10 est un modèle de la cascade, pas la page imprimée par
WebKit. Ce qui reste : `docs/A-FAIRE.md`, « Les trois modèles et le logo ».

### Les trois présentations du devis — étape M1 (01-02/12/2026)

Le gabarit : `src/lib/devis-html.js` (les trois feuilles, la ligne de
Classique, la couleur des marqueurs). Le document : `src/lib/document-devis.js`
(les cases d'une ligne, les titres des colonnes, la liste des marqueurs de la
page). La séance et l'écran : `src/lib/etapes-apercu.js`,
`src/lib/composition-apercu.js`, `src/lib/instantane-devis.js`
(`VERSIONS_DU_RENDU` seulement : l'instantané reste en version 2), les deux
enveloppes `src/lib/devis-pdf.js` et `.web.js`,
`src/components/ApercuDevis.js`, `CarteApercu.js`, `ui.js` (`Option` y
déménage), `FicheEmetteur.js` et les trois autres fiches qui
importent `Option` (`FicheAssurance.js`, `FicheLieuDepot.js`,
`FicheSousTraitant.js`), `src/screens/SaisieDevisScreen.js`, `src/OpusApp.js`.
Les contrôles : `verifier-apercu` surtout, `verifier-mentions`,
`verifier-emetteur`, `verifier-devis`, et `mesure-apercu` (au navigateur, hors
`npm run verifier`). Les données : `scripts/donnees/apercu-empreintes.json`
(refigé) et `scripts/donnees/apercu-pages-sans-logo.json` (nouveau : la
référence des pages). Commits `226a3ab` (étape 0), `fb7413b` (1a), `168d0ba`
(1b), `7ddbc53` (2), `4e86dfa` (3), `1585320` (4), puis `df57d3c` (la
relecture), `2d1ce46` (la référence étendue aux trois présentations),
`e282f1b` et `1f87da1` (les corrections tirées de ses deux épreuves), du
01/12 à 20 h 54 au 02/12 à
6 h 26, heure de Paris ; à part, `bfdd854` (`ws`, dans « `npm audit fix
--force` DÉTRUIRAIT le projet »). Le cahier, archivé tel qu'il a servi, avec
en tête ce qui a changé depuis : `docs/CAHIER-LOT-MODELES-M1.md`. Une seule
relecture (« Accélérer »).

**Sans migration, sans module natif, sans paquet nouveau** : sur le PC,
`git pull`, puis `npx expo start -c` ; Opus Dev n'est pas reconstruit.
**Rien n'est enregistré** : le choix d'une présentation n'est gardé nulle part
(M2 le gardera dans « Mon entreprise »), et il n'y a **aucun logo** (M2). Rien
n'est numéroté, remis ni envoyé ; « Document d’essai — sans valeur » reste sur
chaque page.

#### Ce qui est construit

- **Une composition, trois présentations.** `documentDuDevis` compose UN
  document, le même quelle que soit la présentation ; c'est le GABARIT qui le
  rend en trois pages, `devisHtml(document, polices, presentation = 'epure')`.
  La présentation est un paramètre de la SÉANCE, jamais un fait du devis :
  l'instantané ne change pas (version 2, 146 chemins). Une présentation
  inconnue fait LEVER `devisHtml` ; `composerLApercu`, lui, la refuse de
  lui-même, en tête, avant toute composition, sans appeler le gabarit :
  `{ ok: false, raison: 'presentation_inconnue' }`.
- **Trois feuilles, celle d'Épuré intacte.** La feuille d'avant M1 est devenue
  `REGLES_EPURE` (une liste de règles, aucun caractère changé : 4 812
  caractères). Une autre présentation la reprend, et ne fait que deux gestes :
  `REMPLACEMENTS` (une règle d'Épuré remplacée ENTIÈRE, à sa place) et
  `AJOUTS` (des règles en fin de feuille). Classique : 6 424 caractères, trois
  règles remplacées ; Compact : 4 867, huit. Les trois feuilles sont calculées
  une fois (`FEUILLES`).
- **« Épuré »** : la page d'avant M1, au caractère près ; la page par défaut,
  et celle que montre tout aperçu qu'on ouvre.
- **« Classique »** : un tableau à colonnes — Désignation · Quantité (26 mm) ·
  Prix unitaire (33 mm) · TVA (14 mm, au régime réel seulement) · Total
  (33 mm, au lieu des 40 mm d'Épuré) —, un trait de 0,5 pt à gauche de chaque
  colonne et un trait de 0,75 pt sous la rangée des titres des colonnes,
  aucun fond, aucune couleur nouvelle ; les titres des zones et des pièces
  centrés. Les titres des colonnes (`colonnes-entete`) se posent au début
  du détail, de nouveau après chaque zone et chaque pièce (une réserve entre les deux ne
  compte pas), et avant les options (la réponse Q1, plus bas). La rangée des
  titres et la ligne qui la suit forment UN morceau pour la coupure de page.
  Une case vide est émise quand même : une ligne incomplète garde ses
  colonnes. En franchise, quatre colonnes, sans TVA.
  > **Ces largeurs fixes (26 · 33 · 14 · 33 mm) ne valent plus depuis M1 bis
  > (02/12/2026)** : les colonnes de chiffres s'ajustent au devis, par
  > paliers. Voir « « Classique » aux colonnes ajustées au devis — M1 bis ».
- **« Compact »** : le détail des travaux plus serré — la marge au-dessus
  d'une zone passe de 3 à 2 mm, d'une pièce de 2 à 1 mm, leurs titres de 10 à
  9 pt, les retraits des lignes, des titres et des réserves à 1 pt —, et le
  détail d'une ligne posé à la suite de sa désignation quand la place le
  permet (les deux en `display: inline`). Aucune largeur ne change, et **le
  droit reste au point près** : seul le détail des travaux se resserre.
- **Le document expose ce que le gabarit range**, sans aucun nombre ni
  booléen : sur chaque ligne, `cases` (`quantite`, `prixUnitaire`, `tva`,
  `precisions`), et le détail d'Épuré est fait de ces MÊMES cases
  (`casesDeLaLigne`, puis `assemblerLeDetail` ; `detailDeLaLigne` est partie) ;
  `intitules` sur la première ligne du détail, sur la première après chaque
  zone ou pièce, et sur la première option (`tva` seulement au réel) ; et, à
  la racine, `marqueursDeLaPage`, la liste triée, sans doublon, des textes
  que la composition a posés comme marqueurs.
- **La couleur d'un marqueur vient de son GENRE, plus de son premier
  caractère (TECH-4).** `p(classe, texte, marqueurs)` colore en orange un
  texte qui est dans l'ensemble `marqueursDeLaPage`, construit une fois par
  page ; le test « commence par « [ » » est parti. Un texte TAPÉ qui commence
  par un crochet ne se colore donc plus (seul un texte tapé IDENTIQUE à un
  marqueur le serait : absurde, sans danger). Aucune page d'Épuré n'a changé
  pour autant : les quarante textes que `p()` colorait étaient tous des
  marqueurs d'Opus. `ligne()`, `titre()` et `rangees()` ne lisent pas
  l'ensemble : trois marqueurs restent noirs, comme avant M1 (PAGE-3, dans
  `docs/A-FAIRE.md`).
- **L'écran.** Dans l'aperçu d'un devis (la carte de la saisie, et les
  exemples de « Mes devis » dans Opus Dev), une rangée DOUBLE, 45 points :
  à gauche « Ce que montre cet aperçu », à droite « Présentation » sur le nom
  de la présentation (VoiceOver : « Présentation : Épuré ») — deux cibles
  SŒURS, jamais l'une dans l'autre. La seconde déplie, À LA PLACE du
  document, « Choisissez une présentation pour voir ce devis autrement.
  Votre devis ne change pas, et ce choix n’est pas gardé : l’aperçu s’ouvre
  toujours en « Épuré ». », puis trois `Option` (un groupe de boutons radio),
  chacune avec sa phrase ; toucher celle qui est déjà choisie rend le
  document sans rien refaire. `Option` a déménagé de `FicheEmetteur.js` dans
  `ui.js`, au pixel près, avec le rôle « radio » et l'`aria-checked` qu'elle
  portait déjà (posé le 18/10) ; ses quatre fiches l'importent de là.
- **Un choix ne relit rien et n'écrit rien.** `creerSeance({ presentation,
  lecture })` ; `dansLaPresentation(p)` rend une séance NEUVE qui reprend la
  MÊME lecture au MÊME instant, arrête l'ancienne (son fichier est effacé), et
  rend `null` partout ailleurs (au repos, pendant une fabrication, après un
  refus, sur sa propre présentation, sur une clé inconnue, au second appel).
  L'étape annoncée est « Présentation « Classique »… » ; « Ce que montre cet
  aperçu » dit « Cet aperçu est en présentation « Classique » ; le contenu du
  devis est le même dans les trois présentations. », et « Détails de la
  fabrication » dit la présentation. Le parent remonte la carte avec la séance
  neuve (`changerPresentationApercu` dans la saisie,
  `changerPresentationExemple` dans `OpusApp`, Opus Dev seulement), et la
  PREMIÈRE instruction de `fermerCarte` arrête la séance en cours.
- **Les versions** : `VERSION_COMPOSITION` 4, `VERSION_GABARIT` 3,
  `VERSIONS_DU_RENDU` `{ composition: 4, gabarit: 3 }` ; l'instantané reste en
  version 2. Deux empreintes de plus dans « Détails de la fabrication » (Opus
  Dev) : **Ec `80c2204b`** et **Ek `b93f90c3`**, les cinq exemples en
  Classique et en Compact, calculées le 01/12 et **jamais vues sur
  l'iPhone**. Les six du 30/11 n'ont pas bougé.
  > **Depuis M1 bis (02/12/2026)** : `VERSION_GABARIT` 4,
  > `VERSIONS_DU_RENDU` `{ composition: 4, gabarit: 4 }`, et **Ec `8d46d808`**
  > — `80c2204b` ne vaut plus. Ek et les six autres n'ont pas bougé.

#### Les décisions du propriétaire

Les six du 01/12, dans la section précédente (trois présentations, Épuré par
défaut, le choix dans « Mon entreprise », le logo privé, PNG ou JPEG depuis
la Photothèque ou Fichiers, la bande de chantier sur les trois). Et une
septième, posée par le cahier de M1 :

| question | sa réponse | ce qu'elle a construit |
|---|---|---|
| Q1 (01/12) — dans « Classique », où se répètent les titres des colonnes ? | **la réponse (a), la recommandation** : « Au début du détail, puis de nouveau au début de chaque zone et de chaque pièce, et avant les options » | au début du détail, après chaque zone et chaque pièce, avant les options ; PAS en haut de chaque page, comme ses anciens devis (la réponse c) : l'iPhone ne sait probablement pas répéter un en-tête de lui-même (pas vérifié), et une page construite autrement ne se vérifie pas sans lui ; c'est à essayer dans une étape à part, après M1 |

Cinq décisions sont posées par la relecture : PAGE-1 (après la question 8
de l'iPhone), PAGE-2 (après la question 15, WebKit), PAGE-3, le budget de
poids (TECHNIQUE-1, à prendre avant M2) et une passe typographique
(ECRAN-1). Elles sont expliquées dans `docs/A-FAIRE.md`,
« Après l'étape M1 — ce qui reste ».

> **Le budget de poids est décidé (02/12/2026, TECHNIQUE-1) : « Garder la
> limite (Recommandé) ».** Plus de budget par étape, seulement une
> indication. Le plafond absolu de `lire-exports` (8 127 733 octets pour le
> `.hbc` iOS) reste la seule limite, et **dès qu'il reste moins de 15 000
> octets sous lui, on prévient le propriétaire AVANT de continuer** — en
> cherchant d'abord quoi alléger. Ce plafond n'est pas une limite d'Apple :
> c'est une alarme qu'Opus s'est fixée (le dépasser ne casse rien), pour voir
> arriver un ajout lourd par erreur, comme les données d'Opus Dev que M0 a
> sorties du paquet publié.

#### Ce qu'il ne faut pas redécouvrir

> **Une page vue sur l'iPhone se garde par une valeur écrite EN DUR, que
> rien ne régénère.** Avant M1, la page d'Épuré n'était tenue que par les
> empreintes de B.15 ; or M1 montait `VERSION_GABARIT`, et un `--figer` sous
> une version montée les réécrit toutes. L'étape 0 (`226a3ab`) a donc posé,
> AVANT toute ligne de M1 : `EMPREINTES_VUES_SUR_L_IPHONE` en toutes lettres
> dans `verifier-apercu` (les six codes vus le 30/11 : E1 `eca09b1c`, E5
> `329616fc`, E60 `3c820a3c`, Eu `57b90ad1`, En `eb09f397`, tampon
> `04bea5c4` ; Ec et Ek y sont entrés à l'étape 2 sans avoir été vus, et une
> seconde liste, `EMPREINTES_VUES_LE_30_11`, nomme les six qui l'ont été),
> et une RÉFÉRENCE des pages sans logo
> (`scripts/donnees/apercu-pages-sans-logo.json`) dont le SHA-256 est écrit
> en dur (`EMPREINTE_DES_PAGES_SANS_LOGO`). `--figer-reference` refuse en CI,
> ne marche que constante à `null`, et refuse d'écrire si une page déjà dans
> le fichier a changé. La référence : 278 cas en Épuré seule à l'étape 0
> (`d29f5540…`), 280 cas × 3 présentations depuis `2d1ce46` (`12ee1ff8…`),
> puis son en-tête seul corrigé par `e282f1b` (`8da5c537…`, les 840
> empreintes identiques).

> **Changer une page de la référence, c'est TROIS gestes dans le diff :
> supprimer le fichier, mettre la constante à `null`, puis
> `--figer-reference` et recopier l'empreinte qu'il imprime.** Le message de
> `2d1ce46` dit que « la constante remise à null » suffit : c'est FAUX (mesuré
> par l'épreuve, S9) — tant que le fichier contient une page changée,
> `--figer-reference` refuse et n'écrit rien. Et ce même message dit que
> PAGE-1, PAGE-2 et PAGE-3 ne changeraient que Classique ou Compact : FAUX
> pour PAGE-3, qui touche les totaux, communs aux trois — elle changerait
> aussi Épuré et E1, vue sur l'iPhone. Et « sans que rien ne la garde » y
> était trop fort : H.6 (Ec, Ek) gardait déjà les cinq exemples. Un message
> de commit ne se récrit pas : `e282f1b` le dit, et c'est ici qu'on le
> retient. Deux remarques de la première épreuve, pour qui fera ces gestes :
> `--figer-reference` rend le code 1 dans tous les cas, quand il refuse
> comme quand il écrit (la constante reste à `null`) — seule sa ligne
> « ✎ … écrit » dit qu'il a écrit ; et quand une présentation s'ajoute, ou
> qu'une page change sur tous les cas, le diff du fichier change chacune de
> ses lignes : qu'aucune page d'Épuré n'ait bougé se vérifie par un script
> qui compare l'ancien et le nouveau fichier, jamais à l'œil.

> **Une référence qui se recalcule avec sa constante peut RÉTRÉCIR sans
> rougir.** La première épreuve de `2d1ce46` (des sabotages joués dans des
> `git clone`) : un cas, ou 79 sur 280, retirés du fichier, la constante
> recalculée — C.11 a restait verte, un cas absent n'étant qu'« un cas
> nouveau » (R6 b, X1 b). Depuis `e282f1b`, la référence doit porter
> EXACTEMENT les cas que compose B.15, dans leur ordre, et être au caractère
> près ce qu'écrit `--figer-reference` (une ligne en double, un champ ajouté
> rougissent). Revers voulu : un cas NOUVEAU de B.15 fait rougir C.11 a, et
> n'entre dans la référence que par une décision visible — la constante à
> `null` dans le diff, puis `--figer-reference`, qui l'ajoute sans qu'on
> supprime le fichier, et refuse si une page déjà là a changé. Et
> `--figer-reference` refuse AVANT d'écrire si le gabarit ne rend pas
> exactement `epure`, `classique`, `compact`.

> **Un corpus qui ne contient pas un cas ne juge pas ce cas.** La relecture
> a trouvé trois trous de contrôle (CONTROLES-1, -2, -4), en partie présents
> depuis 2c-1, fermés par `df57d3c` : aucune page jugée n'avait une OPTION
> avec des précisions (une colonne de Classique qui perdait « fourniture non
> comprise » passait) ; la plus longue désignation que jugeaient C.5 et C.9
> faisait 27 caractères (la relecture disait 319 : c'est la plus longue
> RENDUE, celle des exemples d'Opus Dev, que seule l'empreinte H.6 lit) —
> une troncature à 400 caractères ne faisait rien rougir ; et deux
> montants des totaux échangés (le « Total » et le « si toutes les
> options », deux cases du tableau de TVA) n'étaient vus que par des
> empreintes, qu'un `--figer` efface. Deux cas A de plus (deux options
> « fourniture non comprise » ; des textes de 2 000 caractères, le plafond de
> la base, sur une zone, une pièce, un poste, une option, une réserve), et
> C.9 relit dans l'ordre les rangées des totaux et du tableau de TVA, sur
> les trois présentations. **Sa limite**, lue et non mesurée : un échange HT
> ↔ TVA fait dans la COMPOSITION (`rangeesImprimees`) n'est vu ni par elle
> ni par B.9.

> **La taille du `.hbc` n'est pas additive (TECHNIQUE-1).** Le phénomène
> existait avant M1, c'est une propriété de `hermesc -O` : la plupart des
> changements la déplacent de quelques dizaines à quelques centaines
> d'octets, mais UN seul littéral de tableau ou d'objet peut la déplacer
> jusqu'à environ ±11 Ko (mesuré : un tableau de quatre chaînes ajouté donne
> +35 sur `7d3ab3d`, −61 sur `1585320`, et +9 883 sur une variante de
> `1585320` sans la boucle Ec/Ek ; un objet de 31 octets, −11 121 sur
> `7d3ab3d` ; et la boucle Ec/Ek retirée, −271 octets de JavaScript, −11 195
> de `.hbc`). Hermes range les littéraux de tout le programme dans
> des tampons partagés (DÉDUIT, pas établi). Les mesures des étapes sont
> justes, mais elles ne se lisent pas comme le coût d'une étape, ne
> s'additionnent pas, et ne prédisent pas la suivante : le budget de M1
> (20 000 octets, cahier §7.12) a été tenu à 245 octets près (message de
> `4e86dfa` ; celui de `7ddbc53` prédisait, d'après la critique, « environ
> 7 000 octets » pour l'écran) — une marge qui n'a pas de sens avec de tels
> sauts. Le plafond absolu de `lire-exports`, lui, tient. Le
> paquet JavaScript sans bytecode est linéaire (M1 : +10 497), mais il est
> minifié et ce n'est pas ce que compile `hermesc` : un indicateur, pas un
> budget. **On ne conclut « ça tient » qu'avec au moins 15 Ko sous le
> plafond**, et on ne compare qu'à conditions égales (le même dossier, le
> même `TMPDIR`, le même `node_modules`).

> **Le cahier nomme parfois le mauvais contrôle, et c'est le banc qui le
> dit.** La même leçon qu'en 2b-4, refaite : six attributions du cahier ne
> tenaient pas. Trois sont expliquées sans être des trous. S23 (la
> présentation ajoutée à l'instantané) n'est PAS vu par A.6 — une clé
> constante ne change ni le déterminisme ni une version —, mais par A.1 et
> B.15, et sa seconde passe n'a pas été jouée. La moitié `composerLApercu`
> de S48 n'est PAS vue par H.2 (ce n'est pas une enveloppe), mais par H.6 ;
> l'autre moitié, l'enveloppe web (S48b), l'est par H.2. Par le chemin de
> M2, S41 n'est PAS vu par B.15 (ce chemin monte la version et refige :
> exactement ce que S41 omet), mais par H.6 (Ek). Les trois autres (S30,
> S51, S29) étaient de vrais trous, fermés dans `1585320` (plus bas). Et S26
> visait `api.majDevis`, qui n'existe pas (il a été rejoué en S26a et S26b).
> **Un sabotage qui vise une fonction absente n'éprouve rien.**

> **Une étape qui change ce que lit une garde change la garde.** La
> première instruction de `fermerCarte` est devenue « arrêter la séance de
> l'aperçu » : `verifier-devis` exigeait qu'elle COMMENCE par
> `enregistrerCarte()` et a rougi. Il exige désormais exactement cette
> instruction, puis `enregistrerCarte(); poserCarte(null);`.

Et, plus brièvement :

- **C.10 exige une seule `<style>`** (`7ddbc53`) : une seconde feuille
  échapperait à la cascade qu'il calcule. C'était le point P2 de M0.
- **La carte de ce qu'une présentation peut écrire vit dans
  `verifier-apercu` SEULEMENT** (C.11 : sélecteurs, propriétés, valeurs ; 40
  classes interdites — 39 depuis M1 bis, « ligne » en est sortie ; chaque
  classe d'Épuré est soit dans la carte, soit interdite) : elle n'a rien à faire dans le paquet. Sa contre-épreuve
  dépend du texte exact `font-size: 9pt` du titre de zone de Compact (relevé
  par la première épreuve de la référence, P2a) : si ce texte change, elle
  ROUGIT, sans danger. M2, s'il change pour de bon une taille de Compact,
  devra la mettre à jour, en le disant.
- **A.6 écrit en dur les trois versions** (`VERSION_INSTANTANE === 2`,
  `VERSION_COMPOSITION === 4`, `VERSION_GABARIT === 3`) : M2, qui les
  montera (l'instantané y gagnera la présentation : DÉDUIT du cahier, S23, et
  du chemin de M2 du banc), doit le toucher, en le disant. **Depuis M1 bis,
  A.6 écrit `VERSION_GABARIT === 4`** : M2 le changera encore.
- **La phrase du dépliant dit « l’aperçu s’ouvre toujours en « Épuré » »**,
  H.2 la recopie en toutes lettres, et refuse « Mon entreprise » et « logo »
  dans les textes du choix : M2, qui gardera le choix, doit changer la
  phrase, sa copie et cette règle d'H.2, en le disant ; et un refus dans une
  autre présentation y nommera la présentation de départ, jamais « Épuré »
  en dur (ECRAN-3).
- **Le chemin de M2 se rejoue dans le banc** : `VERSION_INSTANTANE` 2→3,
  `VERSIONS_DU_RENDU` {5, 5}, `VERSION_COMPOSITION` 4→5, `VERSION_GABARIT`
  4→5, A.6 mis à jour, puis `--figer`. Un sabotage n'est refusé que s'il
  l'est AUSSI par ce chemin. (Jusqu'au 02/12, ce chemin montait le gabarit
  de 3 à 4 et rendait {5, 4} ; M1 bis l'a monté à 4, et A.6 change encore.)
- **Une branche morte** : `caseDe` émet une case VIDE (rien dedans) pour une
  valeur absente ; sur 4 351 appels, aucune valeur absente ne lui est
  passée, et la base ne peut pas en produire (LU). X2, un sabotage de la
  première épreuve de la référence (ce vide rendu `&#8203;`), est donc resté
  vert. Le commentaire de `caseDe` promet pourtant ce cas : s'il devenait
  possible, aucun contrôle ne verrait son rendu changer (le couvrir demande
  un document fabriqué à la main dans une vérification de C).
- **`texteDeLaPage` garde le numéro** : il n'applique `cheminsImprimes` qu'à
  la famille des cases, pour ne rien retirer aux vérifications B.
- **G.5 avait un trou** à l'étape 3 : sa vérification au navigateur cherchait
  `display: inline`, que la feuille d'Épuré contient aussi (dans
  `display: inline-block`) ; une page qui portait la feuille d'Épuré au
  lieu de celle de Compact passait donc. Elle cherche maintenant
  `.designation { display: inline; }`, que seul Compact ajoute, et vérifie
  qu'Épuré ne l'a pas. Fermé avant le commit ; **S30, S51, S29** sont trois
  trous du banc de l'étape 4, fermés dans `1585320` (G.6 lit `Option` dans
  `ui.js` ;
  C.2 juge `cheminsImprimes` sur 14 chemins écrits ; `mesure-apercu` lit le
  `min-height` calculé des deux cibles).
- **La relecture de PAGE-2 disait faux deux fois**, corrigée par son
  contradicteur : la page 1 n'est pas « aux trois quarts vide » mais à
  environ 60 %, et ce vide vient de la garde des blocs, qui existait en Épuré
  avant M1 dès 1 400 caractères ; « yMax 162 pt » était faux.
- **Une section de `mesure-devis` jouée seule (`SEULEMENT=`) peut rougir à
  tort** : elle perd les préconditions posées par les sections d'avant (4 ✘
  à l'étape 4, vertes au passage complet). Un ✘ sous `SEULEMENT=` se rejoue
  en passage complet avant de conclure.
- **Un successeur arrêté garde sa lecture** (TECHNIQUE-3) : le commentaire
  de la séance et le cahier (§6.1) disent la lecture « relâchée » à l'arrêt ;
  c'est vrai d'une première séance, pas d'un successeur (au pire deux
  lectures en mémoire).

#### Vérifié, et comment

| | relevé |
|---|---|
| `npm run verifier` | 60 sur 60 à chaque étape, sauf l'étape 0 : 59, `verifier-dependances` rougissait sur un avis neuf de `ws` publié vers 20 h 51 (heure de Paris), reproduit sans les fichiers de l'étape, réglé par `bfdd854` cinq minutes après le commit ; à l'étape 1b, un premier passage a rougi sur `verifier-adresse` (le réseau) et `verifier-devis` (un délai mesuré), puis passé ; 103,9 s sur `1585320`, 88,7 s sur `df57d3c`, 90,2 s sur `2d1ce46` (dans une copie de l'épreuve) ; sur `e282f1b`, par le job `verifier` de GitHub |
| le linter | 32, le cliquet |
| `verifier-apercu` | code 0 à chaque commit ; 377 vérifications vertes sur `df57d3c` ; C.3 à C.10 sur 834 pages (278 documents × 3), puis 840 ; C.11 a : 280 cas × 3 présentations, 840 pages au caractère près |
| `verifier-mentions` | §7 sur les trois présentations, 2 841 pages en 1,4 s (étape 2) |
| la page d'Épuré | les 278 pages d'avant M1 identiques au caractère près, à chaque étape (C.11 a) ; E1, E5, E60, Eu, En et le tampon inchangés (H.6) |
| `mesure-apercu`, au navigateur | 465 justes, 0 en échec (sur le dépôt et sur un clone, `1585320`) : les cinq exemples et quatre cas durs composés dans les trois présentations à la largeur d'iOS, et le choix en vrais événements tactiles — la rangée à 45 points (393 × 852 et 320 × 568), aucune écriture pendant trois changements (un compteur, prouvé par une ligne changée à la main qui le fait monter), et ni « Enregistrement… » ni « Lecture du devis… » à l'écran aux trois instants relevés (qu'aucune relecture ne parte est tenu par G.5, sous `node`) ; pas rejoué après `df57d3c` (ni l'écran ni la page ne changent) |
| `mesure-devis`, passage COMPLET | 1 248 justes, 0 en échec (01/12, de 23 h 01 à 23 h 46, heure de Paris) |
| `Option` déménagée | les 22 `Option` de « Mon entreprise » identiques au pixel près au repos, avant (`7ddbc53`) et après (`4e86dfa`) ; l'état pressé n'a pas été comparé |
| les pages (Chromium, à l'échelle d'iOS : indicatif) | Épuré / Classique / Compact : « 1 ligne » 4/4/4, « 5 postes » 5/5/4, « 60 lignes » 7/7/6, « tout urgent » 3/3/3, « bâtiment neuf » 2/2/2 ; « 60 lignes » à désignations de 116 caractères 8/9/7 ; « 1 ligne » avec une désignation de 2 000 caractères 5/6/5 |
| le paquet iOS (`.hbc`) | 8 048 237 avant M1, 8 067 992 après l'étape 3 (+19 755, sous le budget de 20 000 de 245 octets : voir TECHNIQUE-1), 8 067 993 après `df57d3c` (un octet de bruit, `src/` inchangé) ; plafond 8 127 733, marge d'environ 59 740 ; les quatre exports relus par `lire-exports`, code 0 |
| le banc du §8 | 66 sabotages, joués tels quels puis par le chemin de M2 dans un `git clone` (la seconde passe de S23 n'a pas été jouée ; ceux de l'écran n'ont été joués au navigateur que tels quels) : chacun fait rougir au moins un contrôle de `npm run verifier`, donc lui fait rendre 1 par construction (lancé entier sur cinq d'entre eux : 1) ; S37, joué à part (le plafond relevé), le laisse à 0 : voulu, aucun script ne le refuse ; trois trous fermés (S30, S51, S29) |
| la relecture unique | quatre angles (page, écran, technique, contrôles), un contradicteur par constat : 18 constats, aucun grave, 3 moyens fermés par `df57d3c` (leur banc : 8 sabotages, 8 refusés, tel quel et par le chemin de M2), 15 mineurs : CONTROLES-6 fait par `2d1ce46` (la référence étendue), les quatorze autres reportés dans `docs/A-FAIRE.md` |
| la référence étendue | 840 empreintes ; la première épreuve de `2d1ce46`, dans des `git clone` (le fichier : 46 passages ; les pages : 20 sabotages, les 19 qui changent une page refusés par les trois chemins, X2 vert — la branche morte, plus haut ; `npm run verifier`) : un trou (R6 b, X1 b) fermé par `e282f1b`, deux textes faux corrigés (l'en-tête de la référence, et le message de `2d1ce46`, ci-dessus) ; l'en-tête dit désormais que les pages Classique et Compact sont celles de M1, figées le 02/12 sans avoir été vues sur l'iPhone |
| GitHub | « Vérifier » vert, les deux jobs (`verifier`, `essais-sql`), sur `bfdd854` (qui emporte l'étape 0, `226a3ab`), `1585320` (l'étape 4, qui emporte les étapes 1a à 3), `df57d3c`, `2d1ce46`, `e282f1b` et `1f87da1` (le 02/12, run terminé à 6 h 33, heure de Paris) ; relevé par `gh api` |

**La seconde épreuve de la référence** (sur `e282f1b`, deux bancs dans des
`git clone`) n'a trouvé aucun trou. Le banc du fichier a rejoué chaque
sabotage avec la constante recalculée — le « maquillage » le plus soigné,
le fichier réécrit par une copie d'`ecrireReference` : un cas retiré (R6),
79 sur 280 retirés (X1), une ligne en double (X9), deux cas échangés (X10),
un champ ajouté (X14), « compact » retiré (R1), un autre ordre (R3), une
empreinte changée (R4), un cas inventé (X2) rougissent tous ; des fins de
ligne CRLF restent vertes (voulu). Avec le gabarit réordonné, le refus de
`--figer-reference` arrive AVANT l'écriture (le fichier, relu par son
SHA-256, n'a pas bougé). Le banc des décisions a joué les chemins voulus,
qui marchent : un cas nouveau (D1) rougit, puis entre par la constante à
`null` et `--figer-reference` — une ligne ajoutée, aucune autre ; une page
de Compact changée (D2) fait refuser `--figer-reference` tant que le
fichier existe, et après sa suppression seules les 280 empreintes
« compact » changent (A.6 et H.6 restent rouges, comme il se doit) ; la
constante à `null` sans rien changer réécrit le fichier à l'identique
(D3) ; en CI, `--figer-reference` refuse, et `--figer` ne touche jamais la
référence (D4). Deux remarques, corrigées par `1f87da1` (éprouvées en y
remettant chaque défaut) : la ligne « … tous dans la référence »
s'imprimait même sous un ✘, et `--figer-reference` lisait un fichier sans
objet « cas » comme une référence vide, au lieu de refuser (D2-v5). Restent,
dans `docs/A-FAIRE.md` : une ligne porte les trois empreintes d'un cas, donc
une décision sur Compact seul change 280 lignes comme une décision qui
toucherait aussi Épuré, et après la suppression du fichier seuls H.6 (les
cinq exemples) et une comparaison valeur par valeur les distinguent ;
`--figer-reference` rend toujours le code 1, même quand il a écrit (la
preuve est la ligne « ✎ … écrit »).

> **Remettre une copie à zéro sans perdre son lien `node_modules`** :
> `git clean -fd -e node_modules`. Le `.gitignore` ignore le DOSSIER
> `node_modules/`, pas un lien symbolique du même nom : `git clean -fd` tout
> court l'efface (relevé par les deux bancs).

#### ESSAYÉ SUR L'IPHONE le 02/12/2026

Par le propriétaire, dans Opus Dev (le seul Opus qui s'ouvre sur son
iPhone), après `git pull` et `npx expo start -c` (la consigne ; il ne l'a pas
redit). Il n'a pas répondu point par point aux quinze questions de
`docs/A-FAIRE.md` ; ses mots : « j'aime bien les 3 propositions ; si je
devais juste critiquer un point, je dirais que sur le devis au format
classique les cases quantité, prix unitaire, TVA et total sont peut-être
trop grandes par rapport à désignation ; si la case désignation était un peu
plus longue on aurait moins de grosses cases ? ». Sa critique a fait M1 bis
(la section suivante). Les codes de « Détails de la fabrication » ne nous ont
pas été rapportés ; Ec `80c2204b`, depuis, ne vaut plus.

#### Ce qui n'a PAS été vérifié

- **Rien de M1 n'a été vu sur l'iPhone** (vrai le 02/12 au matin ; essayé en
  bloc le jour même, ci-dessus : le détail reste à voir) : ni la rangée
  double au pouce, ni le dépliant, ni VoiceOver (« bouton radio, coché » ou
  « checked » ; et sur quoi est le curseur après un choix), ni le temps d'un
  changement, ni le texte agrandi ; ni une seule page de Classique ou de
  Compact imprimée par WebKit (les largeurs réelles des cases, les retours à la ligne, les
  coupures) ; **Ec et Ek ne sont vues sur aucun iPhone**. Les pages et les
  hauteurs ci-dessus sont celles de Chromium.
- **Classique en franchise ne se verra pas sur son iPhone** : les cinq
  exemples et son entreprise sont au régime réel ; seul le navigateur la
  montre.
- **Une très longue désignation en Classique** (environ 1 500 à 1 680
  caractères ou plus, selon le texte) se coupe entre deux pages sous Chromium,
  sans perte (PAGE-2) ; sous WebKit, pas mesuré.
- **Le focus après un choix** (ECRAN-2) : au navigateur, il revient au corps
  de la page ; sur l'iPhone, inconnu.
- **L'état pressé d'`Option`**, après son déménagement : pas comparé.
- **Le banc complet du §8 n'a pas été rejoué** après `df57d3c`, `2d1ce46` et
  `e282f1b` (seulement leurs propres sabotages).
- **Fermer la carte pendant qu'une séance remplaçante fabrique** (E19) :
  tenu par H.3 et G.5, jamais vu à l'écran.
- **Les sabotages des vérifications ajoutées par M1 elles-mêmes** (un oracle
  neutralisé en même temps que le défaut qu'il garde) : non joués, comme C14
  et C16 de 2c-2.
- **`mesure-apercu` par le chemin de M2** : non rejoué (il ne lit ni les
  versions ni les empreintes, vérifié par lecture).
- Android : exporté seulement (l'aperçu y dit « L’aperçu en pages A4 se fait
  sur iPhone. »).

La suite : `docs/A-FAIRE.md`, « Après l'étape M1 — ce qui reste » ;
`docs/PLAN-DEVIS.md` 10.30. L'étape suivante est **M2** — le choix enregistré
dans « Mon entreprise » et le logo, dans l'espace privé `logos`, avec la
migration et la fonction `compte` redéployée AVANT le `git pull` —, après la
décision sur le poids. Une idée du propriétaire, notée et PAS construite :
une adresse e-mail Opus pour chaque artisan, gérée par son agent
(`docs/A-FAIRE.md`, « Après l'étape M1 », (d)) ; 2c-4 se construit d'abord
avec la feuille de partage.

> **Depuis le 02/12, M1 bis s'est glissé avant M2** : la section suivante.
> Il ne change que « Classique », et monte `VERSION_GABARIT` à 4 : le chemin
> de M2 devient 4 → 5.

### « Classique » aux colonnes ajustées au devis — M1 bis (02/12/2026)

Le gabarit : `src/lib/devis-html.js` (`AVANCES`, `PALIERS_CLASSIQUE`,
`REGLE_DES_COLONNES`, `lignesDe`, `palierDe`, `largeursDeClassique`,
`feuilleDe`) et `src/lib/instantane-devis.js` (`VERSIONS_DU_RENDU`
seulement). Les contrôles : `verifier-apercu` (A.6, B.15 et son corpus
`CAS_A`, la carte C.11 et sa contre-épreuve, C.11.8, C.11.9, C.11.10, H.6) et
`mesure-apercu` (au navigateur, hors `npm run verifier`). Les données :
`scripts/donnees/apercu-empreintes.json` et
`scripts/donnees/apercu-pages-sans-logo.json`, refigées. Commits `70a7344`
(le gabarit, ses contrôles, la référence refaite), `f893ee8` (la référence
atteint chaque palier) et `812c4cf` (trois trous du banc final fermés), le
02/12 de 21 h 17 à 23 h 32, heure de Paris. La recommandation, ses deux
critiques, les bancs et la relecture sont dans le dossier de travail de la
session, pas dans le dépôt. Une seule relecture (« Accélérer »).

**Seule la présentation « Classique » change.** « Épuré » et « Compact » ne
bougent pas d'un caractère ; aucun texte du document ne change
(`VERSION_COMPOSITION` reste 4, l'instantané en version 2) ; parmi les huit
empreintes de « Détails de la fabrication », seule **Ec** change. **Sans
migration, sans module natif, sans paquet nouveau** : sur le PC, `git pull`,
puis `npx expo start -c` ; Opus Dev n'est pas reconstruit. Rien n'est
enregistré, numéroté, remis ni envoyé.

#### La demande, et la décision

Après avoir essayé M1 sur son iPhone, le 02/12 (« ESSAYÉ SUR L'IPHONE le
02/12/2026 », dans la section M1), le propriétaire : « j'aime bien les 3
propositions ; si je devais juste critiquer un point, je dirais que sur le
devis au format classique les cases quantité, prix unitaire, TVA et total
sont peut-être trop grandes par rapport à désignation ; si la case
désignation était un peu plus longue on aurait moins de grosses cases ? »

Il avait raison, et c'était plus marqué qu'il ne le voyait (MESURÉ par la
recommandation, sous Chromium à 638 px, la largeur que l'iPhone met en
page) : au réel, la désignation n'avait que **51,7 mm** ; les quatre
colonnes de chiffres prenaient **68 %** d'une ligne, et elles étaient à
moitié vides (un prix ordinaire fait 16 mm dans sa case de 33 mm). La
raison : des cases FIXES, taillées pour le plus grand nombre que la base
accepte (un prix jusqu'à 99 999 999,99 € HT, une quantité jusqu'à
« 99 999,999 forfaits »), parce qu'un montant ne se coupe jamais — ses
espaces sont insécables. Un devis de 500 € avait des cases pour cent
millions d'euros.

Le 02/12, devant trois images (la page de M1 ; des colonnes ajustées au
devis ; des colonnes fixes plus étroites), sa réponse : **« Ajustées au
devis (Recommandé) »**. Écartés, avec leur raison : des colonnes fixes plus
étroites (25 · 26 · 10 · 30 mm) décalaient leurs traits aux montants absurdes
et faisaient rougir `mesure-apercu` (MESURÉ par la recommandation, code 1) ;
des colonnes « au millimètre » donnaient des dizaines de largeurs possibles
et des titres à 0,42 mm de leur case ; des colonnes fixes sûres au plafond
ne rendaient rien à la désignation ; laisser couper les montants ferait lire
« 99 999 99 / 9,99 € HT » comme deux montants.

#### Ce qui est construit

- **La règle.** Pour chaque colonne, le gabarit prend le plus petit
  **palier** où toutes ses valeurs tiennent, sur CE devis — celles du détail
  ET celles des options (`largeursDeClassique`). Une seule largeur par
  colonne pour toute la page : les traits se suivent d'une rangée à l'autre,
  comme en M1, et la désignation prend le reste. Les titres des colonnes ont
  exactement la largeur de leur colonne.

  | colonne | paliers (mm) | le plus petit tient | le plus grand tient |
  |---|---|---|---|
  | Quantité | 16 · 20 · 25 · 29 | le titre « Quantité », en gras | « 99 999,999 forfaits » |
  | Prix unitaire | 19 · 22 · 24 · 26 · 30 | « Prix unitaire », sur une ligne | 99 999 999,99 € HT |
  | TVA | 10 · 14 | « 5,5 % » | « sans TVA », sur une ligne |
  | Total | 19 · 22 · 24 · 26 · 30 · 34 | le titre « Total » | tout total possible |

- **« Tenir » se calcule en entiers, sans navigateur.** `AVANCES` : la
  largeur des 39 caractères qu'une case peut porter, LUE dans Inter 400 (la
  police embarquée, 2 048 unités par cadratin ; avec les chiffres
  tabulaires, chaque chiffre vaut 1 328, la virgule 550). L'espace et
  l'espace insécable comptent **576** unités, leur largeur sans les chiffres
  tabulaires : c'est ainsi que WebKit, le moteur de l'iPhone, les dessine
  (Chromium : 550). L'empreinte SHA-256 de la police d'où viennent les
  avances est écrite à côté (`REGLE_DES_COLONNES.police`). « u unités
  tiennent dans l mm » s'écrit `u × 2 159 ≤ (20 l − 3) × 73 728` : une
  **marge de 0,15 mm** (3 vingtièmes de mm), ni arrondi ni flottant.
- **Couper comme le navigateur** (`lignesDe`) : aux espaces ordinaires, à la
  première coupure qui tient ; l'insécable lie. **Le palier d'une valeur**
  (`palierDe`) : le plus petit où elle tient sur UNE ligne — mais la
  quantité ne cherche une seule ligne que **jusqu'à 25 mm** (« 125,75 m
  linéaires » passe sur deux lignes dans 16 mm, au lieu de mettre la colonne
  à 29 mm pour toute la page) ; à défaut, sur DEUX lignes — c'est le cas du
  **total d'une option**, « 240,00 € HT, soit / 264,00 € TTC », qui reste
  sur deux lignes comme en M1 (sur trois lignes, un devis à 40 options
  prenait une page de plus : mesuré par la critique de la page, sur des
  colonnes fixes) ; à défaut, le plus petit où chaque morceau tient (au-delà
  d'un million d'euros HT, le total d'une option passe sur trois lignes) ; à
  défaut, le dernier palier. Un caractère absent de la table met sa colonne
  au plus grand palier.
- **`feuilleDe('classique', largeurs)` LÈVE** sans largeurs, ou si une
  largeur n'est pas l'un de ses paliers. La feuille de « Classique » se
  calcule à chaque page ; `FEUILLES` ne garde qu'Épuré et Compact.
- **Le « filet » est gardé** : une ligne de « Classique » se met en page en
  `table-layout: auto`. Si, sur l'iPhone, un texte s'imprimait plus large
  que le calcul, sa case s'élargirait sur SA ligne au lieu de déborder sur
  la voisine. C'est une ceinture : avec la règle, aucune case ne s'élargit.
  Son seul effet mesuré : sous WebKit, 3 lignes sur 488 décalées d'1/16 de
  pixel (0,018 mm sur le papier, invisible), parce que la rangée des titres
  reste en `fixed` ; sous Chromium, aucune (MESURÉ par la recommandation). Les
  deux critiques n'étaient pas d'accord ; la recommandation l'a gardé, et
  « ligne » est sortie des classes interdites de la carte C.11 (40 → 39),
  décision écrite dans le contrôle.
- **Les versions** : `VERSION_GABARIT` 3 → 4, et lui seul ;
  `VERSIONS_DU_RENDU` `{ composition: 4, gabarit: 4 }`. **Ec passe de
  `80c2204b` à `8d46d808`** (calculée le 02/12, jamais vue sur l'iPhone) ;
  E1 `eca09b1c`, E5 `329616fc`, E60 `3c820a3c`, Eu `57b90ad1`, En
  `eb09f397`, Ek `b93f90c3` et le tampon `04bea5c4` n'ont pas bougé.

**Ce que ça donne.** Les colonnes des cinq exemples (Quantité · Prix · TVA ·
Total, en mm) sont MESURÉES sur `812c4cf`, lues dans le `<style>` des pages
composées ; celles du gros œuvre, et toutes les désignations, sont MESURÉES
par la recommandation sous Chromium à 638 px, sur un prototype qui rend les
mêmes pages d'exemples (même Ec).

| devis | colonnes (mm) | désignation (mm ; 51,7 en M1) |
|---|---|---|
| « Exemple : 1 ligne » | 16 · 19 · 10 · 22 | 90,9 (+76 %) |
| « Exemple : 5 postes » | 16 · 19 · 10 · 26 | 86,9 (+68 %) |
| « Exemple : 60 lignes » | 25 · 19 · 10 · 26 | 77,6 (+50 %) |
| « Exemple : tout urgent » | 16 · 19 · 10 · 19 | 93,8 (+81 %) |
| « Exemple : bâtiment neuf » | 16 · 22 · 10 · 22 | 87,7 (+70 %) |
| un gros œuvre à 150 000 € HT, 32,5 m linéaires | 25 · 26 · 10 · 26 | 70,8 (+37 %) |

En franchise (sans colonne TVA), la désignation la plus fréquente des cas des
contrôles passe de 68,1 à 105,9 mm. Sur les 293 documents des contrôles et
des exemples : aucune page de plus, 2 documents avec une page de moins, et
la hauteur cumulée de leurs lignes passe de 3 174 à 2 883 mm, −9 % (MESURÉ
par la recommandation sous Chromium, avec l'outil de la critique de la
page).

**Au pire, la désignation est un peu plus étroite qu'en M1** (MESURÉ par la
contradiction de la relecture, PAGE-1 de M1 bis, sous Chromium) : avec une
quantité de 7 chiffres en forfaits (ou 8 en jours), un prix d'au moins
1 million d'euros HT, une option d'au moins 100 000 € HT ET une ligne sans
TVA, les colonnes font 29 · 30 · 14 · 34 mm et la désignation 50,65 mm, 1,06
de moins qu'en M1 ; un tel devis, avec de longues désignations, prend une ou
deux pages de plus. Mais une ligne sans TVA au régime réel bloque la remise
(`devis_taux_sans_tva`) : sur un devis remissible, les colonnes font au plus
29 · 30 · 10 · 34 = **103 mm** (106 en M1), la désignation 54,89 mm (51,71 en
M1), et le nombre de pages ne change pas. La recommandation écrivait
« ≈ aujourd'hui » pour le cas extrême, et la relecture « 99 mm » pour le
devis remissible : les deux étaient faux.

#### Le défaut des forfaits, trouvé en mesurant

**« 99 999,999 forfaits » DÉBORDAIT de sa colonne depuis M1** : 1,85 mm sous
Chromium, 2,12 mm sous WebKit, et le trait de la colonne voisine passait à
travers le mot (MESURÉ par la recommandation). Une quantité absurde, mais
que la base accepte. M1 avait taillé sa colonne de 26 mm pour que
« 23,25 m linéaires » tienne sur une ligne (son commentaire le disait) : une
valeur qui se coupe à son espace, alors que « 99 999,999 forfaits », elle,
ne se coupe pas. **Aucun contrôle ne le voyait** : le cas
« aux extrêmes » de `mesure-apercu` prenait l'unité « m linéaires », qui se
coupe à son espace. Corrigé de trois façons : la colonne monte à 29 mm quand
il le faut ; le cas « aux extrêmes » prend l'unité forfait ; et l'oracle
(C.11.8, plus bas) juge chaque forme possible.

#### Les contrôles changés, et pourquoi

- **A.6** : `VERSION_GABARIT === 4`, et `devis-html.js` entre dans ses
  fichiers purs.
- **B.15** : l'empreinte de la règle des colonnes (la police, les avances,
  les paliers, la marge) entre dans les versions ; elle ne peut pas changer
  sans que `VERSION_GABARIT` monte. Un devis remis (2c-3) ne doit jamais
  changer de page sous le même numéro de gabarit.
- **La carte C.11** : les largeurs permises sont les paliers ; « .ligne » de
  « Classique » doit porter `table-layout: auto` ; et la carte EXIGE
  désormais ce qu'elle décrit (une règle absente rougit). Sa contre-épreuve
  s'écrit sur la largeur présente (ses sabotages visaient « 33mm », qui
  n'existe plus) et pose aussi des largeurs permises mais fausses pour le
  document, que seul l'oracle voit.
- **C.11.8, l'oracle des formes** : chaque valeur qu'une case peut porter aux
  bornes de la base, au réel et en franchise, composée par la vraie chaîne.
  Chaque forme de quantité, de prix et de TVA est portée par un poste, un
  poste OFFERT, une option et une option OFFERTE (un prix nul, par les deux
  porteurs offerts seulement) : **1 737 pages, en 1,9 s**. Page par page :
  (a) aucun morceau plus large que sa case, à marge nulle ; (b) pas plus de
  lignes que promis ; (c) la largeur que la règle décide, relue dans le
  `<style>` ; (e) chaque titre, en gras, dans le premier palier. Il est
  écrit À PART du gabarit : les avances relues dans la police par son propre
  lecteur, la règle recopiée avec une fraction non réduite
  (4 318 / 147 456), les paliers décidés en toutes lettres
  (`PALIERS_DECIDES`). Il vérifie aussi : que les formes atteignent chaque
  palier, sauf, en franchise, les trois que rien n'atteint
  (`PALIERS_HORS_DE_LA_FRANCHISE` : prix 30, total 30 et 34 — sans « HT »,
  « 99 999 999,99 € » tient dans 26 mm) ; que la référence emploie,
  régime par régime, chacun des 29 paliers atteints ; que chaque forme a ses
  quatre porteurs ; et que **la référence voit chaque décision sur la
  règle** — pour chacune des 33 autres valeurs de la marge (0 à 20
  vingtièmes de mm) et de la limite « une ligne d'abord », si une page des
  formes changeait, une page de la référence doit changer aussi. Les 10
  valeurs sans effet sont écrites en toutes lettres
  (`DECISIONS_SANS_EFFET`).
- **C.11.9, la table = la police** : `AVANCES` égale, caractère par
  caractère, ce qu'on lit dans la police (l'espace à 576), et couvre
  exactement les caractères des formes.
- **C.11.10** : chacune des 34 largeurs de la carte (les quatre cases et
  leurs quatre titres) est employée par au moins une page « Classique » de la
  référence.
- **H.6** : Ec = `8d46d808`.
- **Le corpus de B.15** (`CAS_A`) gagne 14 cas, à la fin : 12 pour atteindre
  chaque palier, au réel et en franchise ; 2 pour que la référence voie la
  marge (« 9 999,99 u » : 20 mm avec elle, 16 sans) et la limite de la
  quantité (« 125,75 m linéaires » : 16 mm sur deux lignes avec elle, 29
  sans). **La référence** passe de 280 à 294 cas × 3 présentations
  (empreinte `4bfa2e82…`), les empreintes de B.15 de 293 à 307 cas ; son
  en-tête dit la décision et sa date.
- **`mesure-apercu`** (hors `npm run verifier`) : le cas « aux extrêmes »
  prend l'unité forfait ; un balayage nouveau — 412 pages composées, chaque
  palier atteint par ses valeurs les plus longues, 43 pages mesurées sous
  Chromium au vingtième de pixel — : aucun texte ne sort de sa case, chaque
  case a sa largeur et reste alignée sur son titre ; et l'alignement vise
  désormais CHAQUE ligne, pas seulement la première après les titres (la
  quantité au plafond du cas « aux extrêmes » est la seconde ligne).

#### Ce qu'il ne faut pas redécouvrir

> **Chromium n'est pas WebKit, même pour une espace.** Chromium applique les
> chiffres tabulaires à l'espace (550 unités) ; WebKit lui donne la largeur
> d'espace de la police (576). Mesuré par la critique de la page et rejoué
> par la recommandation : seules l'espace et l'insécable diffèrent. Une table
> calculée sous Chromium était fausse pour l'iPhone : avec l'espace à 550, la
> marge de 0,3 mm du premier jet ne laissait plus que 0,165 mm sous WebKit.
> **Et une mesure au navigateur ne le voit pas** : l'espace remise à 550 dans
> la table, `mesure-apercu` reste vert (banc final, T4) — il lit la table
> dans le gabarit qu'il juge, et Chromium dessine 550. Seule C.11.9, qui
> relit la police, le refuse.

> **La valeur la plus longue n'est pas la plus large.** Ce qui fixe la
> largeur d'une case, c'est son plus long morceau qui ne se coupe PAS. M1
> avait pris « 23,25 m linéaires » pour la quantité à tenir ; elle se coupe à
> son espace, et c'est « 99 999,999 forfaits », d'un seul morceau, qui
> débordait. La même erreur s'est refaite dans le premier balayage de
> `mesure-apercu` : il ne gardait, par palier, que la valeur la plus longue
> en unités ; une quantité en « m linéaires » battait « forfaits » en unités,
> mais se coupe à son espace — et le palier de 29 mm retiré restait vert
> (MESURÉ). Il garde maintenant trois sens : le plus long morceau, la plus
> longue ligne, le plus d'unités.

> **Une liste de valeurs permises que rien n'emploie peut perdre une valeur
> sans que rien rougisse.** Au premier commit, les pages de la référence
> n'employaient que 9 des 17 paliers. Retirer la quantité à 20 mm ou le prix
> à 24 mm, dans le gabarit ET dans le contrôle, puis monter `VERSION_GABARIT`
> et refiger B.15 : `verifier-apercu` rendait 0 (MESURÉ sur `70a7344`).
> D'où les 12 cas « par palier » et C.11.10.

> **Une règle se garde aussi contre une DÉCISION.** Le banc final a changé
> un réglage comme on prend une décision — dans le gabarit ET le contrôle, la
> version montée, B.15 refigée : la marge retirée (« 9 999,99 u » passe de
> 20 à 16 mm), ou la limite de la quantité retirée (« 125,75 m linéaires »
> passe de 16 à 29 mm). Les deux passaient tout, `npm run verifier` compris,
> parce qu'aucune page de la référence ne portait ces valeurs. La vérification
> « la référence voit chaque décision » a nommé d'elle-même ce que la
> référence ne voyait pas — la marge à 0 et à 1, la limite de la quantité à
> 29 — avant qu'on ajoute les deux cas. Une décision ne doit jamais passer
> sans changer une page de la référence, donc sans une décision visible dans
> le diff.

> **Une ligne OFFERTE garde son prix.** Une règle qui ignorait les lignes
> offertes pour la quantité, le prix et le total passait tous les contrôles
> (banc final, b1'). Effet mesuré sous Chromium : une dépose offerte à
> 1 250,00 € HT laissait la colonne Prix à 19 mm au lieu de 22, et les traits
> se décalaient de 2,0 mm ; jusqu'à 12,0 mm pour une quantité offerte de
> 99 999,999 forfaits. La cause : les formes de l'oracle n'avaient aucune
> ligne offerte à prix non nul. D'où les quatre porteurs.

> **Avec le filet, une largeur fausse ne déborde plus : elle DÉCALE.** Le
> filet rend « rien ne déborde » vrai par le moteur. Une règle qui oublie un
> genre de ligne ne se voit donc plus comme un débordement, mais comme des
> traits qui ne se suivent plus — que seul l'oracle voit sous `node`, et
> seulement pour les genres de lignes qu'il porte. La relecture l'a mesuré
> sur deux genres qu'il ne porte pas encore : les lignes à précisions
> (« fourniture non comprise », « réparation urgente ») et les lignes rangées
> après une zone ou une pièce. Une règle qui les saute décale les traits
> jusqu'à 12 mm sous leur titre, rien ne déborde, et tout reste vert
> (CONTROLES-1 et -2, dans `docs/A-FAIRE.md`).

> **Une marge de sécurité se paie en désignation, et une limite aussi.** À
> 0,3 mm avec l'espace à 576, « 23,25 m linéaires » ne tenait plus dans
> 25 mm, et « Exemple : 60 lignes » perdait 4 mm de désignation : la marge
> est passée à 0,15 mm (la plus faible marge mesurée sous WebKit reste de
> 0,165 mm, sur 224 formes — relu dans la critique de la page, pas rejoué).
> Et sans la limite de 25 mm pour la quantité, une seule clôture de
> « 125,75 m linéaires » mettait toute la colonne à 29 mm, plus large qu'en
> M1.

Et, plus brièvement :

- **La carte dit « permise », seul l'oracle dit « juste »** : neuf largeurs
  permises mais fausses pour leur document passent la carte C.11 ; l'oracle
  les voit toutes (sa contre-épreuve, K5 de la critique des contrôles).
- **Deux commits séparés gardent la preuve simple** : le premier change les
  280 pages « Classique » et rien d'autre ; le second n'ajoute que des cas,
  sans changer une page ; chacun est prouvé par un script contre les fichiers
  d'avant, jamais à l'œil.
- **Deux mutations du banc final sont équivalentes, et nommées** : ignorer
  les lignes sans prix (la base n'en produit pas : `devis_ligne_forme_check`),
  et calculer la franchise « sur les paliers du réel » (il n'existe qu'une
  liste de paliers).
- **`Math.floor` dans `tient` n'est vu que par une forme que la base ne
  produit pas** (« option sans taux ») ; sur les valeurs que la base produit,
  il ne change aucun palier (MESURÉ par le banc final). Et A.6 ne refuse PAS
  les flottants, contrairement à ce que dit le commentaire du gabarit
  (CONTROLES-4) : la règle « en entiers » ne tient que par la relecture.
- **Le disque du conteneur s'est rempli pendant la relecture** : `/` à
  100 %, 78 Mo libres le 02/12 au soir (MESURÉ par `df`), les dossiers de
  travail de `/tmp/claude-0` à 26 Go (`du`) ; la contradiction a travaillé
  dans `/dev/shm`. Un banc retire ses clones quand il a fini ; sous un disque
  plein, `TMPDIR=/dev/shm`.

#### Vérifié, et comment

| | relevé |
|---|---|
| `npm run verifier` | 60 sur 60, code 0, sur `70a7344` (100,6 s), `f893ee8` (105,1 s), `812c4cf` (93,0 s), et sur le commit de cette documentation (91,5 s ; un premier passage avait rougi sur `verifier-adresse`, le réseau, vert seul puis au second passage) |
| `verifier-apercu` | code 0 ; 395 vérifications vertes sur `812c4cf`, en 23,6 s (393 sur `f893ee8`) ; l'oracle seul, 1,9 s |
| le linter | 32, le cliquet |
| Épuré et Compact | au premier commit, 0 page changée sur 280 cas pour chacune, et 280 pages « Classique » sur 280 changées (un script contre les fichiers d'avant) ; puis 840 empreintes sur 840 identiques (`f893ee8`), 0 changée (`812c4cf`) |
| B.15 | au premier commit, seuls `instantane` et `htmlClassique` changent (280 chacun) ; versions : le gabarit 3 → 4, plus la clé `colonnes` ; tampons identiques ; les 13 refus intacts |
| `mesure-apercu` | sans l'application, 366 justes ; avec, 468 ; 0 en échec (`70a7344`) ; pas rejoué ensuite (il ne lit ni le corpus de B.15 ni les formes de l'oracle) |
| les exports | les quatre, comme le job GitHub, avec `--clear` : un « Exported » et zéro « Import stack » chacun ; `lire-exports` code 0 |
| le paquet iOS (`.hbc`) | 8 073 033 octets sur `70a7344` (8 067 993 avant ; la taille n'est pas additive), **54 700 sous le plafond** de 8 127 733 ; `src/` n'a pas bougé depuis (`git diff 70a7344 812c4cf -- src/` vide) |
| les bancs | `70a7344` : 5 sabotages, 5 refusés (un trou de la mesure trouvé et fermé avant le commit) ; `f893ee8` : 6 paliers retirés, en trois variantes (le gabarit seul ; le gabarit et le contrôle ; plus la version montée et `--figer`), tous refusés, et la contre-épreuve sur `70a7344` (quantité 20 et prix 24 : code 0) ; **le banc final**, sur `f893ee8` : 60 sabotages, 49 refusés par la vérification visée, 6 par une autre, 5 verts — 3 trous (b1', la marge et la limite de la quantité retirées comme des décisions), fermés par `812c4cf`, dont le banc refuse ses 21 sabotages, et 2 mutations équivalentes |
| la relecture unique | un contradicteur par constat : 7 constats, tous mineurs (PAGE-1, TECHNIQUE-1, -2, CONTROLES-1 à -4), aucun corrigé, tous dans `docs/A-FAIRE.md` |
| GitHub | pas encore joué : rien n'est envoyé quand cette section est écrite |

#### Sur l'iPhone : ce qu'il faut regarder

Dans Opus Dev, après `git pull` et `npx expo start -c` :

1. **Les cinq exemples de « Mes devis », en « Classique »** : des colonnes de
   chiffres plus étroites, une désignation plus large ; aucun montant coupé,
   aucun qui touche un trait ; les traits droits d'une rangée à l'autre.
2. **« Exemple : 60 lignes » → « Détails de la fabrication »** : **Ec
   `8d46d808`** (plus `80c2204b`), les sept autres codes inchangés. Égale,
   elle dit que le téléphone calcule les largeurs comme `node` — pas la mise
   en page, que seuls ses yeux jugent.
3. **Un brouillon d'essai aux montants énormes, supprimé ensuite** : une ligne
   de 99 999,999 forfaits à 0,01 €, une ligne d'1 forfait à 1 200 000,00 € HT,
   une option d'1 forfait à 150 000,00 € HT. La règle donne 29 · 30 · 10 · 34 mm
   (calculé par `largeursDeClassique`, sur des cases écrites à la main comme
   la composition les écrit) : aucune case ne doit toucher sa voisine, les
   traits doivent rester droits, rien ne doit être coupé. C'est le seul essai
   qui exerce CoreText, que rien ici ne mesure.

#### Ce qui n'a PAS été vérifié

- **Rien de M1 bis n'a été vu sur l'iPhone** : ni la mise en page des
  colonnes ajustées par WebKit, ni Ec `8d46d808`, ni le goût — des chiffres
  plus serrés contre le trait suivant, « Prix unitaire » à 1,4 mm de sa
  case, des colonnes qui changent d'un devis à l'autre, « 125,75 m /
  linéaires » sur deux lignes.
- **CoreText**, qui façonne le texte sur l'iPhone : la marge de 0,15 mm est
  calculée, et mesurée sous WebKit 26.6 de Playwright sous Linux, où le
  texte est façonné par HarfBuzz. Que la police ait sous CoreText les mêmes
  largeurs est DÉDUIT (le même fichier, l'espace compté au plus large).
- **La tolérance de 0,1 px sous WebKit** : le balayage de `mesure-apercu`
  tourne sous Chromium (l'espace à 550) ; le décalage du filet sous WebKit
  (1/16 de pixel) n'y est pas exercé.
- **En franchise**, les paliers prix 30 et total 30 et 34 ne sont atteints
  par aucune valeur : notés, pas refusés ; tenus par
  `PALIERS_HORS_DE_LA_FRANCHISE`.
- **Le banc final complet n'a pas été rejoué** après `812c4cf` (seulement
  les trois trous, leurs variantes et les sabotages des vérifications
  nouvelles) ; un oracle neutralisé en même temps que le défaut qu'il garde
  n'a pas été joué (la famille de C14 et C16 de 2c-2) ; les marges essayées
  par « la référence voit chaque décision » s'arrêtent à 1 mm.
- **La borne des avances tient par compensation** : la police a 45 paires de
  crénage positives (dont r+f, r+t, é+a, dans « forfaits », « Offert »,
  « linéaires ») ; sur toutes les valeurs possibles, le crénage net resserre
  ou ne fait rien (mesuré sous Chromium par la critique de la page). Une
  unité nouvelle devra le revérifier.

La suite : `docs/A-FAIRE.md`, « Après l'étape M1 — ce qui reste », (c bis) ;
`docs/PLAN-DEVIS.md` 10.31. L'étape suivante reste **M2** — le choix
enregistré et le logo —, dont le cahier (dans le dossier de travail) prévoit
déjà de partir du gabarit de M1 bis : `VERSION_GABARIT` 4 → 5, A.6 change
encore, et Ec aussi si la page « Classique » des exemples bouge.

> **M2 est faite, migrée et essayée sur la vraie base depuis le
> 06-07/12/2026** : la section suivante.

### La présentation enregistrée et le logo de l'entreprise — M2 (05-06/12/2026)

La base : `supabase/schema.sql` 46.1 bis (deux colonnes d'`emetteur`) et
section 54 (l'espace privé `logos`), `supabase/essais-section-54.sql`. La
fonction Edge `compte`, qui vide aussi `logos`. Ce qui DÉCIDE, dans des
fichiers que `node` fait tourner : `src/lib/logo.js` (nouveau, n'importe
rien : ce qu'Opus accepte comme logo et le plan de sa préparation),
`src/lib/emetteur.js` (`TEXTES_DE_LA_PRESENTATION`, le réducteur du mode,
`colonnesAEnvoyer`, `messageApresPresentation`), le gabarit
(`devis-html.js`), la composition (`document-devis.js`), l'instantané
(`instantane-devis.js`, version 3, 148 chemins). Ce qui branche le
téléphone : `src/lib/media.js` (`choisirLogo`, `preparerLogo`),
`src/lib/storage.js` (`lireLeLogo`), `src/lib/api.js` (`envoyerLogo`,
`enregistrerPresentation`). L'écran : `src/components/FichePresentation.js`
(nouveau), `MonEntreprise.js`, `ApercuDevis.js`, `etapes-apercu.js`. Et,
déménagés pour le poids : `src/lib/empreintes-apercu.js`,
`src/lib/notes-pro.js`, `scripts/donnees/mentions-recettes.mjs`. Les
contrôles : `verifier-apercu` (C.13, une seconde référence des pages « avec
logo », H.6), `verifier-emetteur` (section 6), `verifier-stockage`
(B ter, et la fonction `compte` FAITE TOURNER dans un banc),
`verifier-moderation`, `verifier-legal`, `verifier-imports`,
`lire-exports`, `mesure-apercu` et `mesure-devis`. Commits `b9d6933`,
`e8861f3` (étape 0), `70cde89` (0 bis, le poids), `5c00091` (1, la base et
la fonction `compte`), `ae5f531`, `68f5ded`, `b37e8dd`, `e2a8dc9` (2a),
`6cd0489` (2b), `56a2109` (3), `8f7c55c` (4), `3e04c0f` et `424c704` (la
relecture), `2799a30` (l'épreuve des corrections), du 05/12 à 14 h 56 au
06/12 à 1 h 36, heure de Paris. Le cahier, ses critiques et les bancs sont
dans le dossier de travail de la session, pas dans le dépôt. Une seule
relecture (« Accélérer »).

**Aucun module natif, aucun paquet nouveau, aucune reconstruction** :
`expo-image-picker`, `expo-document-picker` et `expo-image-manipulator`
(`SaveFormat.PNG`) sont dans Opus Dev depuis le 26/11. **Rien n'est
numéroté, remis ni envoyé** : le logo ne sort pas du téléphone, il n'apparaît
que dans l'aperçu ; « Document d’essai — sans valeur » reste sur chaque page.

#### Ce qui est construit

- **Dans « Mon entreprise »**, une carte « Présentation de vos devis », juste
  sous « Votre en-tête de devis » : la présentation enregistrée (« Aucune
  choisie : l’aperçu de vos devis s’ouvre en « Épuré ». » tant que rien n'est
  écrit), le logo, et « Choisir la présentation et le logo ». Elle ouvre un
  mode plein écran (`FichePresentation.js`) : les trois présentations en
  boutons radio ; le logo choisi depuis la **Photothèque** ou **Fichiers**
  (jamais l'Appareil photo : décision du 01/12), préparé sur le téléphone,
  puis montré dans un cadre qui suit la présentation (« Votre logo
  s’imprimera à peu près ainsi ») ; « Retirer le logo de vos devis » en deux
  appuis. **Rien n'est écrit sans « Enregistrer la présentation »**, et
  toucher la présentation déjà choisie n'est pas un changement.
- **La base** (46.1 bis et 54) : `emetteur.presentation_devis` (`epure`,
  `classique`, `compact`, ou vide) et `emetteur.logo_chemin`
  (`<pro_id>/logo-<13 chiffres>.png` ou `.jpg`, un seul niveau, dans SON
  dossier), nullables et SANS défaut — vide veut dire « jamais choisi » :
  l'aperçu s'ouvre en « Épuré », et les fiches existantes ne changent pas ;
  deux contraintes en `_check` (`emetteur_presentation_check`,
  `emetteur_logo_chemin_check`) ; `tient_l_emetteur()` les rogne comme le
  reste ; un espace **PRIVÉ** `logos` (2 097 152 octets, PNG et JPEG
  seulement), deux règles `to authenticated` (« envoi de mes logos » : son
  dossier ET la forme exacte du nom ; « lecture de mes logos » : son dossier),
  **aucune règle de remplacement ni de suppression** (la règle D5 du lot
  S-a), aucune table, aucune fonction `security definer`, aucun `grant`,
  aucune règle pour l'administration.
- **La fonction `compte`** vide aussi `logos`, **et dit ses échecs** : une
  liste refusée par le stockage, une arborescence trop profonde ou un dossier
  de 1 000 entrées ou plus rendent une phrase et une ligne de journal
  (« Ménage incomplet »), jamais « 0 retiré » sans erreur.
- **La préparation** (`planDePreparation` dans `logo.js`, exécuté par
  `preparerLogo`) : décidée par les OCTETS, jamais par l'extension ; un PDF,
  un SVG, un fichier Photoshop ou Illustrator refusés avec une phrase qui
  nomme le format (R1, R2, R8) ; une photo de l'iPhone (HEIC), un AVIF →
  JPEG ; un TIFF, un BMP, un GIF, un WebP → PNG ; un fichier de plus de 30 Mo
  ou de plus de 12 000 pixels de côté refusé AVANT tout décodage (R4 bis) ;
  puis **toujours redessiné** (plus grand côté 1 200 pixels au plus, jamais
  agrandi, la transparence d'un PNG gardée, l'orientation appliquée), et sous
  1 048 576 octets (un second passage à 800 pixels, sinon R4). Un logo de
  moins de 600 pixels de large est dit « petit ».
- **L'envoi** : le FICHIER d'abord (un POST dans `logos`, jamais un
  remplacement), la COLONNE ensuite ; un fichier envoyé dont la colonne a
  échoué est GARDÉ, et l'appui suivant n'écrit que la colonne (T28 :
  « Votre logo est envoyé, mais pas enregistré : touchez de nouveau
  « Enregistrer », il ne sera pas renvoyé. »). Seules les colonnes
  changées par un appui partent (`colonnesAEnvoyer`) ; le grand formulaire
  de « Mon entreprise » ne les envoie JAMAIS. L'upsert partiel rend la ligne
  ENTIÈRE relue (`.select().single()`). Pendant une préparation ou un envoi,
  rien d'autre n'est actif, et les sorties de « Mon entreprise » l'attendent.
- **La page** : le logo **une fois, en haut de la première page** — centré
  en « Classique » (25 mm de haut au plus), en haut à gauche en « Épuré »
  (22 mm), **en haut à droite en « Compact »** (15 mm) —, **jamais agrandi**.
  L'élément et ses règles n'entrent dans la page que quand le document porte
  un logo : **une page sans logo est identique au caractère près** à celle de
  M1 bis.
- **L'aperçu d'un devis s'ouvre dans la présentation ENREGISTRÉE** ; les deux
  autres s'essaient toujours sans rien écrire, ni relire. Le logo est lu au
  moment de l'aperçu (une adresse signée de 60 s, sa taille jugée AVANT de
  l'encoder, 15 s au plus) ; **un logo illisible ne refuse pas l'aperçu** :
  la page SANS logo, et une phrase au-dessus du document (A9). Une
  présentation inconnue de cette version ouvre « Épuré » sans refuser.
  > **Depuis le 08/12/2026 (2c-3a)**, sur la vraie base, le chemin du logo
  > vient de l'instantané que rend la BASE
  > (`faitsDeLaBase.emetteur.logo_chemin`), et le logo n'est lu que si la
  > version rendue par la base est celle que l'application compose
  > (relecture TEL-3) : une base d'une autre version, plus récente ou plus
  > ancienne, est refusée sans attendre la lecture du logo ; une forme
  > illisible à version égale, elle, peut encore attendre le logo avant
  > d'être refusée (lu dans le code). La lecture elle-même ne change pas
  > (15 s au plus ; un logo illisible ne refuse rien). Voir « L'instantané
  > d'un devis, calculé par la base — étape 2c-3a ».
- **Un sixième exemple d'Opus Dev**, « Exemple : avec un logo » (un PNG de
  480 × 180 dessiné par `scripts/generer-logo-demo.mjs`, sans lettre ni nom,
  jamais dans la version publiée), et une empreinte de plus dans « Détails
  de la fabrication », **El `8421e301`**. Les huit autres n'ont pas bougé :
  E1 `eca09b1c`, E5 `329616fc`, E60 `3c820a3c`, Eu `57b90ad1`, En
  `eb09f397`, Ec `8d46d808`, Ek `b93f90c3`, tampon `04bea5c4`.
- **Les versions** : l'instantané monte SEUL à 3 (étape 2a :
  `presentation_devis` et `logo_chemin` entrent dans l'émetteur, 148
  chemins ; les octets du logo, eux, sont un paramètre de la composition),
  puis la composition et le gabarit montent ENSEMBLE à 5 (étape 2b) ;
  `VERSIONS_DU_RENDU` `{ composition: 5, gabarit: 5 }`.
- **Les textes légaux** (`VERSION = '2026-12-05'`, jamais publiée) : la
  présentation, le logo privé, ce qui reste après un retrait, et les deux
  phrases des CGU (Q3, plus bas) ; « Combien de temps » : « Un certificat, un
  justificatif, une attestation ou un logo qui ne sert plus — retiré d’une
  fiche, remplacé, ou envoyé sans être enregistré — reste dans votre espace
  privé jusqu’à la suppression de votre compte. » ; « Cookies et traceurs » :
  l'aperçu d'un devis est fabriqué dans le dossier temporaire de
  l'application, et effacé.
- **Le poids** : avec la carte, le `.hbc` iOS PASSAIT le plafond de
  8 127 733 octets (de 16 545). D'abord l'invisible (`70cde89`, −8 038
  octets : le calcul des empreintes d'Opus Dev, les styles d'`Option`, les
  recettes des textes officiels sortis du paquet) ; puis Q4 : **les données
  de la démonstration** (`demo.js`, `devis-demo.js`) **ne se chargent plus
  que dans la branche `if (__DEV__)` d'`api.js`**, donc quittent le paquet
  publié — ce qui sert aussi en vrai en est sorti avant (`notes-pro.js`,
  `formats-publication.js`). Mesuré par GitHub sur `2799a30` : **8 078 085
  octets, 49 648 sous le plafond**, qui n'a pas été relevé.

#### Les décisions du propriétaire

Les six du 01/12 sont dans « Les trois modèles et le logo — décisions du
01/12, et M0 » (dont : le choix une fois, dans « Mon entreprise » ; le fichier
du logo PRIVÉ ; PNG ou JPEG depuis la Photothèque ou Fichiers). Puis :

| date | question | sa réponse | ce qu'elle a construit |
|---|---|---|---|
| 02/12 | Q1 — le logo en « Compact » | **« À droite (Recommandé) »**, confirmée après l'essai « au milieu » qu'il avait demandé | en haut à droite, au-dessus de « DEVIS » : la seule place mesurée qui n'ajoute aucune page (à gauche ou au milieu, « 5 postes » passe de 4 à 5 pages) |
| 02/12 | Q2 — où, et quelle taille | **« 1re page, taille fixe (Recommandé) »** | une fois, en haut de la page 1 ; 25 / 22 / 15 mm au plus ; jamais agrandi |
| 02/12 | Q3 — les conditions d'utilisation | **« Oui, ces deux phrases (Recommandé) »**, à faire relire par un juriste avant l'ouverture | « Votre logo » : « Le logo que vous enregistrez dans « Mon entreprise » reste le vôtre. En l’enregistrant, vous autorisez Opus à le conserver dans un espace privé et à le reproduire sur les devis que vous préparez avec Opus — leur aperçu, et les documents que vous remettrez à vos clients —, aussi longtemps que ces devis sont conservés. Vous garantissez avoir le droit de l’utiliser. » ; « Ce qui est interdit » : « Enregistrer comme logo celui d’une autre entreprise, ou une marque, sans en avoir le droit : le compte peut être fermé. » |
| 02/12 | Q4 — le poids | **« Sortir ce qui sert aux essais (Recommandé) »** | l'invisible d'abord, puis les données de la démonstration hors du paquet publié ; l'alarme n'est PAS relevée |
| 06/12 | la migration | **« Oui, Opus est fermé »** (son iPhone et celui de son frère) | la migration, la fonction `compte`, et l'essai avec des comptes jetables |
| 06/12 | la taille du logo sur le papier de l'iPhone | **« Garder ainsi (Recommandé) »** | rien ne change : le logo sort à 26,7 / 23,5 / 16 mm, comme tout le texte, 6,7 % plus grand (plus bas) |

#### Ce qu'il ne faut pas redécouvrir

> **L'ordre de livraison de M2 : la migration, puis la fonction `compte`
> redéployée et RELUE par son empreinte, puis seulement le `git pull`**
> (BASE-M2-2). Les messages des commits ne nomment que la migration
> (« NE PAS FAIRE git pull AVANT LA MIGRATION M2 ») : la fonction n'y est pas.
> Or si l'application nouvelle tourne avant la fonction nouvelle, un logo
> envoyé puis le compte supprimé laisse le fichier dans l'espace privé pour
> toujours, sans un mot. Et la fonction se redéploie APRÈS la migration :
> avant, `list()` sur un espace absent rendrait une erreur — désormais DITE —
> à chaque suppression de compte.

> **Une préparation REDESSINE toujours, même sans réduire.** La Photothèque,
> à `quality: 1`, rend les octets BRUTS de l'original, métadonnées et
> position GPS comprises (lu dans `expo-image-picker`). Seule la sortie du
> redessin est envoyée. Le banc a montré que la vérification qui le tient
> est la SEULE garde de ce défaut (S106, « neutralisée ») : la toucher se
> décide.

> **Le fichier d'abord, la colonne ensuite, et le chemin envoyé GARDÉ.**
> Sinon chaque essai sur un réseau qui coupe laisserait dans l'espace privé
> un fichier que personne ne peut retirer (aucune règle de suppression). Et
> **seules les colonnes changées par un appui partent** : un formulaire
> ouvert sur une lecture ancienne renverrait un logo ou un choix périmé, et
> un logo seul ne doit pas écrire `'epure'`.

> **Un upsert partiel doit rendre la ligne ENTIÈRE.** `recevoirEmetteur`
> relit le régime de TVA dans la ligne reçue : une ligne partielle aurait
> fait croire à la saisie « régime non déclaré » (ECT-6).

> **Une lecture d'en-tête PNG vérifie aussi sa LONGUEUR** (PAGE-M2-1, trouvé
> par la relecture) : un PNG que la lecture du logo acceptait faisait LEVER
> le gabarit. `enTete` exige désormais que la longueur de l'IHDR vaille 13
> (octets 8 à 11), et C.13 (10) le prouve octet par octet.

> **Deux versions montées ensemble rendent B.15 aveugle aux documents, pour
> ce seul commit.** D'où l'instantané monté SEUL (2a), avec la preuve
> qu'aucun document ni aucune page ancienne ne changeait, puis la
> composition et le gabarit ensemble (2b), tenus par un script de
> comparaison (chaque document recomposé sous les anciens numéros égale
> l'ancien) et par les deux références des pages et H.6.

> **Sur le papier de l'iPhone, le logo sort 6,7 % plus grand que ses
> millimètres** : 26,7 / 23,5 / 16 mm au lieu de 25 / 22 / 15 (MESURÉ sur un
> PDF de Chromium à l'échelle de l'iPhone). Ce n'est pas un défaut du logo :
> l'iPhone imprime TOUTE la page ainsi (D30 de 2c-1). Décision du 06/12 :
> garder.

> **Un logo retiré ou remplacé reste dans l'espace privé jusqu'à la
> suppression du compte**, et l'export ne le liste pas (la liste FERMÉE de
> ce que l'export ne rend pas le dit : « un fichier qui ne sert plus »).
> C'est la règle D5 ; les textes le disent, l'écran le dit avant le second
> appui de « Retirer le logo de vos devis ».

> **Aucun `import()` dynamique dans `src/`, `App.js` ni `index.js`, sous
> aucune forme** : `verifier-imports` les relève désormais par l'arbre
> syntaxique (un `import('./logo').then(…)` sans `await`, ou un `import`
> seul sur sa ligne, échappaient à la lecture ligne par ligne — V36).

> **Les messages anglais du stockage passent par `messageClair`** :
> « Bucket not found » et le refus de taille (413) sont traduits ; l'écran
> ne lit le message brut qu'une fois, pour reconnaître une contrainte.

> **La copie du stockage n'applique NI les types NI la taille de l'espace
> d'arrivée.** Mesuré sur la vraie base le 07/12 : un compte copie un
> fichier de SON dossier `documents` vers SON dossier `logos`
> (`POST /storage/v1/object/copy`), et le PDF y reste `application/pdf`,
> une image de 2 281 168 octets y entre — là où un envoi direct est refusé
> (415, 413). L'application n'appelle jamais la copie ; un compte ne peut
> pas copier le fichier d'un AUTRE (404) ; la lecture du logo juge la taille
> et la signature, et l'aperçu se fait alors sans logo (A9) ; la fonction
> `compte` emporte ces copies. Ce n'est pas une fuite, c'est une règle de
> l'espace qu'un client modifié contourne : `docs/A-FAIRE.md`, « Après M2 »,
> (b).

> **Un essai arrêté en route se reprend par un script NEUF qui repart du
> journal, jamais en relançant le même** : relancé, il aurait recréé les
> comptes jetables (déjà inscrits), avec des preuves SIRET qui avaient
> expiré entre-temps. Le relevé manquant de la première phase a été refait à
> la main, puis la suite jouée à part.

Et, plus brièvement :

- **le cadre de « Mon entreprise » agrandit un petit logo**, que la page
  n'agrandit jamais (PAGE-M2-3) : l'aperçu du devis montre la vraie taille ;
- **en « Épuré », le logo pousse les coordonnées de 26,7 mm** et coûte une
  page à « 60 lignes » (7 → 8 pages, Chromium à l'échelle de l'iPhone) ;
  « Classique » et « Compact » n'en prennent aucune ;
- **63 sabotages « neutralisés » du banc restent verts** : pour chacun, la
  vérification retirée en même temps que le défaut est la SEULE garde de ce
  défaut (S106 et S57 ont un vrai effet) ; la liste est dans
  `docs/A-FAIRE.md`, « Après M2 » (f).

#### Vérifié, et comment

| | relevé |
|---|---|
| `npm run verifier` | 60 sur 60, code 0, à chaque commit |
| le linter | 32, le cliquet |
| `npm run essais-sql` | 39 sur 39 (l'essai 54 nouveau : cas 0 à 13, l'administration, la non-régression) |
| les pages | sans logo : 294 cas × 3 présentations, identiques au caractère près ; avec logo : une seconde référence, 9 cas × 3, au SHA-256 écrit en dur |
| `mesure-apercu`, au navigateur | 525 justes, 0 en échec (après les corrections) |
| `mesure-devis`, passage complet | 1 268 justes, 1 en échec (l'oracle attendait cinq exemples) ; corrigé, sa section rejouée : verte |
| le banc des sabotages | 397 sabotages distincts (148 du cahier, 144 neutralisations, 99 variantes, 6 de Q4) ; les trous du cahier et des variantes fermés ; puis l'épreuve des corrections : dix trous de plus, fermés par `2799a30` |
| la relecture unique | quatre angles, un contradicteur par constat : aucun grave ; les moyens corrigés (`3e04c0f`) ; le reste dans `docs/A-FAIRE.md`, « Après M2 — ce qui reste » |
| le paquet iOS | 8 078 085 octets sur `2799a30`, 49 648 sous le plafond |
| GitHub | « Vérifier » vert sur `2799a30`, les deux jobs |

#### La migration, et la fonction `compte`

Construite par un script qui PREND chaque morceau dans `schema.sql`, sans un
ordre qui commence par `drop`, `delete` ou `truncate`, `set local
lock_timeout = '5s'` en tête, les contraintes et les politiques posées SOUS
CONDITION dans des blocs `do`, gardée par le md5 de son texte
(`3a0ed76b…`), simulée deux fois sur une imitation de la vraie base.

**Appliquée le 06/12/2026 à 22 h 53 (heure de Paris)** — migration
`m2_logo_et_presentation_des_devis`, version `20261206215337` en UTC —, avec
l'accord du propriétaire, Opus fermé. Relevé AVANT, par la forme : aucune
requête active, `emetteur` à 28 colonnes, aucun espace `logos`. Relevé
APRÈS, identique à la simulation : `emetteur` à 30 colonnes, les deux
contraintes validées, `tient_l_emetteur` au corps attendu, dix règles sur
`storage.objects`, l'espace `logos` privé, `STANDARD`, sans versions
(`versioning_status = 'DISABLED'` : un espace versionné garderait les
anciennes versions après le `remove()` de `compte`) ; aucune fonction de
déclencheur appelable par `anon` ou `authenticated` ; **aucune ligne
d'`emetteur` réécrite** (empreinte `id:xmin`, `relfilenode`, date de
modification inchangés) ; les 96 objets du stockage intacts ; les
conseillers de sécurité de Supabase sans alerte nouvelle. Puis la fonction
`compte` redéployée en **version 6** (`verify_jwt` inchangé), et RELUE :
identique au dépôt par son SHA-256 (`7c82ea19…83ad7`).

**Les avertissements des commits de M2 (« NE PAS FAIRE git pull AVANT LA
MIGRATION M2 », de `5c00091` à `2799a30`) ne valent plus** depuis ce
soir-là, la fonction `compte` comprise : `git pull`, puis `npx expo start
-c` ; aucun module natif, aucune reconstruction. Un message de commit ne se
récrit pas ; c'est ici qu'on le dit.

**Ce que le propriétaire verra** : rien de changé sur ses devis tant qu'il
ne touche à rien — sa fiche n'a ni présentation ni logo, et l'aperçu s'ouvre
en « Épuré », comme avant. La carte « Présentation de vos devis » l'attend
dans « Mon entreprise ».

#### Essayé sur la vraie base

En deux phases, par le chemin de l'application (curl, la clé publiable et le
jeton de chaque compte, puis un navigateur sur la vraie base) : la première
dans la nuit du 06 au 07/12, la seconde le 07/12 de 10 h 30 à 11 h 15
environ (heure de Paris), après un redémarrage du conteneur qui avait
arrêté la première juste avant son dernier relevé. Trois comptes jetables
**à Brest**, un artisan A, un concurrent B et un particulier P, A et B
inscrits sur les deux preuves SIRET d'essai déjà en base (SIRET fictifs,
réécrites pour eux avec l'accord du propriétaire), le régime réel déclaré
avant tout ; `enregistrer_vues` neutralisé au navigateur ; aucun jeton ni
mot de passe dans les journaux. **178 vérifications justes, 1 en échec
(une faute de mesure : le texte comparé portait le glyphe d'une icône ;
refaite, juste), 273 requêtes, aucune reprise par curl** :

| | résultat |
|---|---|
| les deux colonnes lues juste après la migration | 200, vides ×2 : le cache de PostgREST les avait apprises |
| A envoie un PNG inventé dans son dossier de `logos` | 200 ; le même chemin une seconde fois : **400**, `{"statusCode":"409","error":…,"KeyAlreadyExists"}` — rien n'est remplacé |
| dans le dossier de B, de P, un sous-dossier, un nom en `.html` | **400** `{"statusCode":"403",…"AccessDenied"}` ×4 |
| un SVG, un PDF, déclarés comme tels | **400** `{"statusCode":"415","error":"invalid_mime_type","message":"mime type application/pdf is not supported"}` (le texte exact relevé pour BASE-M2-6) |
| un PDF déclaré `image/png` | **accepté** : le stockage croit le type ANNONCÉ ; c'est la lecture du logo qui juge la signature (plus bas, A9) |
| 2 281 168 octets | **400** `{"statusCode":"413",…"EntityTooLarge"}` |
| adresse signée : A · B · un visiteur · l'adresse publique | 200, octets égaux à ceux envoyés (empreinte) · **400** 404 ×2 · **400** « Bucket not found » |
| la fiche de A : « Classique » et le chemin | 204 ; la date de modification posée par la base ; un upsert partiel rend la ligne entière (30 colonnes) |
| `moderne`, le chemin de B, `.svg`, une adresse `https`, un sous-dossier, `.jpeg`, des majuscules | **400 · 23514**, chacun sous sa contrainte ; la fiche relue inchangée |
| « epure » entouré de blancs | rangé `epure` |
| B lit · modifie · crée la fiche de A ; un visiteur | `[]` · 0 ligne · **403 42501** ; **401 42501** |
| l'export de A · de B | les deux colonnes · rien de A |
| les refus du stockage passés par `messageClair` | 409, 415, 413, le refus de la RLS et « Bucket not found » rendus en français |
| B copie un fichier de A (`documents` → `logos`, `logos` → `logos`) | **400** `{"statusCode":"404",…"NoSuchKey"}` ×2 ; rien chez B |
| **A copie un fichier de SON dossier `documents` vers SON dossier `logos`** | **accepté, sans les règles de l'espace** : le PDF y reste `application/pdf`, et une image de 2 281 168 octets y entre (plus bas) |
| A9 : `logo_chemin` vers le PDF déguisé en `.png` | l'aperçu sans aucune image, et « Votre logo n’a pas pu être lu : cet aperçu est fait sans lui… » au-dessus du cadre |
| **au navigateur**, la carte « Présentation de vos devis » | « Présentation : Classique. », le logo lu par une adresse signée |
| « Compact », un PNG nouveau, « Enregistrer la présentation » | « Préparation de votre logo… », **un seul** envoi du fichier, puis une écriture des deux colonnes et de rien d'autre ; « Logo et présentation enregistrés : l’aperçu de vos devis s’ouvrira en « Compact », avec votre logo. » |
| T28 : l'écriture de la fiche coupée | « Votre logo est envoyé, mais pas enregistré : touchez de nouveau « Enregistrer », il ne sera pas renvoyé. » ; au second appui, l'écriture part, **sans second envoi du fichier** |
| l'aperçu d'un brouillon | en « Compact », la présentation enregistrée ; le logo calé à droite, 43,8 × 15,0 mm, ses octets égaux à l'objet rangé ; ouvrir l'aperçu n'écrit rien |
| « Classique » essayé dans le dépliant | le logo centré, 70 × 23,9 mm, le tableau à colonnes ; **aucune requête** |
| « Retirer le logo de vos devis », deux appuis, puis « Enregistrer » | rien d'écrit avant « Enregistrer », puis une écriture `logo_chemin` vide, la présentation gardée, aucun envoi ; « Logo retiré de vos devis… » ; l'aperçu rouvert sans logo |
| la suppression de A | `/functions/v1/compte` : `logos` **6 retirés**, `documents` 2, aucune erreur ; 0 objet restant sous son dossier, les deux copies comprises ; aucune ligne « Ménage incomplet » dans les journaux de la fonction |

Les trois comptes supprimés par le chemin de l'application, reconnexion
refusée. **Relevé ensuite par sa forme, deux fois** (par l'agent de l'essai,
puis par l'orchestrateur, le 07/12) : base revenue à 14 comptes / 8 fiches /
23 publications / 3 devis / 11 lignes / 1 fiche émetteur, sans présentation
ni logo / 3 entreprises / 3 clients / 20 notifications / 96 objets du
stockage, **0 dans `logos`** ; aucun compte `@exemple-opus.test` ; les
empreintes `id:xmin` des devis, d'`emetteur` et des fiches pro, identiques à
l'avant : rien de ce qui appartient au propriétaire n'a été touché. Les deux
preuves SIRET d'essai restent (expirées depuis le 07/12 à 1 h 56) : le
connecteur refuse un `delete`.

Le journal a été contrôlé par un second agent, sans faire confiance à
l'auteur : **fidèle, avec réserves**. La réponse entière de la fonction
`compte` est reconstituée (le journal la porte condensée) ; la position du
logo dans la carte n'est portée que par deux captures ; le corps de
l'écriture coupée de T28 n'est pas versé au journal ; trois comparaisons
n'ont qu'un booléen au lieu de leurs deux côtés ; et l'aperçu a été joué
dans l'ordre inverse du cahier (« Compact » enregistré, « Classique »
essayé) sans que le rapport le dise. « Logo prêt, … pixels » n'est pas
affiché : il n'est qu'annoncé à VoiceOver (lu dans `FichePresentation.js`),
et l'essai ne pouvait pas l'entendre.

#### PAS ENCORE ESSAYÉ SUR L'IPHONE

Rien de M2 n'a été vu sur un téléphone : ni la préparation d'une photo HEIC,
ni le redessin réel d'`expo-image-manipulator` sur l'iPhone (la transparence,
les métadonnées retirées : DÉDUIT du code), ni la lecture d'un logo par
`FileReader` sous Hermes, ni `pdf-lib` avec une image, ni la page imprimée
par WebKit avec un logo, ni El `8421e301`, ni VoiceOver. Les quatorze
questions sont dans `docs/A-FAIRE.md`, « Après M2 » (g).

#### Ce qui n'a PAS été vérifié

- **rien sur l'iPhone** (ci-dessus) ;
- **au navigateur, l'aperçu est la page HTML dans un cadre**, sans pages ni
  tampon ; et la préparation d'une image y passe par un `canvas`, pas par
  `expo-image-manipulator` : éprouvée sur de petits PNG seulement (ni JPEG,
  ni HEIC, ni transparence, ni métadonnées) ;
- **la copie du stockage vers son propre dossier `logos`** : mesurée, pas
  fermée (ci-dessus et `docs/A-FAIRE.md`, « Après M2 », (b)) ;
- **aucune borne au nombre de fichiers dans `logos`** (BASE-M2-5) ;
- un `PATCH /rest/v1/professional_profiles` (204) vu en ouvrant le profil de
  A au navigateur, probablement la date de visite des Demandes ou le
  compteur de la fenêtre de l'agent : pas identifié ;
- les 63 sabotages « neutralisés » dont la vérification est la seule garde
  (`docs/A-FAIRE.md`, « Après M2 », (f)) ;
- Android : exporté seulement ;
- la lecture qu'un juriste ferait des deux phrases des conditions
  d'utilisation (« Votre logo », « Ce qui est interdit »).

La suite : `docs/A-FAIRE.md`, « Après M2 — ce qui reste » ;
`docs/PLAN-DEVIS.md` 10.32. L'étape suivante est **2c-3a** — la base qui
calcule l'instantané d'un devis remis —, puis 2c-3b, 2c-4 et 2c-5 (l'ordre
décidé le 29/11).

> **Depuis le 08/12/2026, 2c-3a est faite** : la base calcule l'instantané
> d'un devis, pour l'APERÇU (rien n'est encore remis ni figé : c'est 2c-3b).
> Migrée le 08/12 à 19 h 06, essayée sur la vraie base, pas encore sur
> l'iPhone. Voir la section suivante.

### L'instantané d'un devis, calculé par la base — étape 2c-3a (07-08/12/2026)

La base : `supabase/schema.sql` section 49.10 (la fonction
`instantane_du_devis`, rangée avant `mes_donnees()` et le balayage de la
section 43) et `supabase/essais-section-49-instantane.sql`. Ce qui DÉCIDE,
dans des fichiers que `node` fait tourner : `src/lib/instantane-devis.js`
(`faitsDuDevis`, le miroir ; `instantaneDeLaBase`, `formeDeLaBase`,
`cheminsQuiDifferent`) et `src/lib/composition-apercu.js`. La preuve de
parité : `scripts/generer-cas-instantane.mjs` et `supabase/cas-instantane.json`.
Ce qui branche le téléphone : `src/lib/api.js` (`instantaneDuDevisDeLaBase`),
`src/screens/SaisieDevisScreen.js` (`lireLApercu`), `src/lib/etapes-apercu.js`
(la séance, ses phrases, « Détails de la fabrication ») et
`src/components/ApercuDevis.js`. Les contrôles : `verifier-apercu` (la
section J, nouvelle, J.1 à J.8 ; A.6, H.1 à H.5), `verifier-devis`,
`verifier-juge-sql`, `verifier-atelier`, `verifier-emetteur`,
`verifier-legal`, `verifier-backoffice`, `jouer-essais-sql`, `mesure-apercu`
et `mesure-devis`. Commits `70af836` et `651b940` (l'étape 0), `57ac7b7` (1,
la base), `4a341d2` (2, la parité), `bd0d294` (3, le téléphone), `d28aa0a`
(4, la relecture et son épreuve), du 07/12 à 21 h 26 au 08/12 à 7 h 17,
heure de Paris. Le cahier, archivé tel qu'il a servi, avec en tête ce qui a
changé depuis : `docs/CAHIER-LOT-2C-3A.md` (en cas de désaccord, cette
section et le code disent vrai) ; sa v1, ses quatre critiques, les bancs et
la relecture sont dans le dossier de travail de la session, pas dans le
dépôt. Une seule relecture (« Accélérer »).

**Aucun module natif, aucun paquet nouveau, aucune reconstruction** :
`git pull`, puis `npx expo start -c`. **Rien n'est numéroté, remis, figé ni
envoyé** : c'est 2c-3b. **La page ne change pas d'un caractère** :
`VERSION_INSTANTANE` reste 3 (148 chemins), `VERSIONS_DU_RENDU` reste
`{ composition: 5, gabarit: 5 }`, les neuf empreintes (E1 `eca09b1c`, E5
`329616fc`, E60 `3c820a3c`, Eu `57b90ad1`, En `eb09f397`, Ec `8d46d808`, Ek
`b93f90c3`, El `8421e301`, tampon `04bea5c4`), B.15 et les deux références
des pages sont inchangés, et aucun `--figer` de l'aperçu n'a tourné. Les
textes légaux ne changent pas : la base calcule ce qu'elle gardait déjà.

#### Ce qui est construit

- **L'étape 0, avant la première ligne** (`70af836`, `651b940`, aucun fichier
  de `src/`). Mesuré sur `d759079` : `rouges += 0` à la place de
  `if (pbs.length) rouges += 1`, ou un `comparer(…)` retiré, laissaient
  `verifier-juge-sql` et `verifier-atelier` à 0 — l'essai affichait ✘, le
  bilan ✔, le code 0 ; et le `--verifier` d'un générateur de parité pouvait
  se taire. `verifier-juge-sql` fige désormais ENTIÈRES les sections du
  juge qui portent ces lignes (les sections 4 à 6), et le bloc
  `if (VERIFIER)` de chaque générateur ; chaque parité porte son script
  et son fichier ; le cas 27b de l'essai 49 est coupé en deux (`anon` seul :
  aucune fonction ; `authenticated` : 31 noms) ; l'essai 45 compte les
  horodatages du journal d'administration. Et `lire-exports`, le seul
  gardien du poids, est éprouvé par son COMPORTEMENT : `verifier-atelier` le
  lance sur un dossier vide et exige le code 1 (sa dernière ligne passée à
  `process.exit(0)`, il rendait 0, et rien ne rougissait).
- **Une fonction de la base**, `public.instantane_du_devis(p_devis uuid)
  returns jsonb` : `plpgsql`, `stable`, `security invoker`,
  `set search_path = public`, `set timezone = 'UTC'`. Elle ne fait que LIRE,
  et rend **14 clés** : `version` (3), `devis`, `lignes`, `entreprise`,
  `emetteur`, `assurances`, `tarifs`, `preuve_tva`, `lieux`, `labels`,
  `sous_traitants`, `client`, `jour`, `annee` — 144 chemins, qui, avec les
  quatre que l'application ajoute pour l'aperçu (`statut`, `mode`,
  `versions.composition`, `versions.gabarit`), font exactement les 148 de
  `supabase/champs-instantane.json`. Le jour :
  `(now() at time zone 'Europe/Paris')::date`. Les trois listes suivent les
  règles du téléphone (les lieux et les sous-traitants CHOISIS, de
  l'entreprise, distincts ; les signes qui portent un travail coché).
  **OP027** (« Ce devis n’existe pas, ou il n’est pas le vôtre. ») pour le
  devis d'un autre comme pour un devis inventé, pour un particulier, et pour
  un administrateur (cas 9 e). Retirée à PUBLIC et à `anon`, rendue à
  `authenticated` seul. md5 du corps `fdd98dd8fbba427316cbf12b43598d08`, du
  commentaire `9436ed307fd0f390cadfc192e92ff6dd`. Elle ne lit jamais
  l'origine du devis, ni le téléphone, l'e-mail ou les notes d'un client, ni
  `created_at`, `modifie_le` ou `generation` du devis ; elle ne lit pas le
  stockage (le logo reste lu par le téléphone, à partir du chemin qu'elle
  rend) ; elle n'appelle pas `motifs_refus_remise` ; elle ne rend ni le
  statut ni les versions, que la base ne sait pas encore tenir (2c-3b).
  **Aucune fonction `security definer`, aucun code `OP` nouveau** (`OP028`
  reste libre), aucune table, aucune colonne, aucune donnée.
- **L'essai neuf**, `essais-section-49-instantane.sql`, dans la liste fermée
  de `jouer-essais-sql` : B présent dans CHAQUE table que la fonction lit ;
  OP027, code et phrase relus ; `anon` refusé (42501) ; le catalogue ; les
  listes et leur ordre ; une enveloppe `security definer` créée et annulée
  DANS l'essai, avec des contre-épreuves DÉRIVÉES de la vraie fonction
  (`pg_get_functiondef` + `replace` + `\gexec`, jamais recopiées à la main) :
  la garde retirée, B lirait le devis de A, ce que la RLS seule cacherait
  (cas 9) ; le jour de Paris (cas 10 et 10 bis) ; une colonne que la
  fonction nomme, fermée pour de vrai, fait refuser l'appel ENTIER (42501),
  jamais un JSON tronqué (cas 12) ; Unicode et 2 000 caractères ; 500 lignes ;
  deux devis du même artisan (cas 17). 13 erreurs annoncées, 121 valeurs
  jugées. Les listes fermées que la fonction fait rougir sont ouvertes EN LE
  DÉCIDANT (essais 46, 47, 49 ; `verifier-devis`, `-emetteur`, `-legal`),
  avec leur raison.
- **La parité.** Le miroir (`faitsDuDevis`, au même ordre de clés que la
  base) se prouve sur la sortie de la VRAIE fonction :
  `generer-cas-instantane.mjs` joue **36 situations** (dont 10 bords du jour
  de Paris) sur une base privée, et range ce qu'elle rend avec ce que
  l'application lit ; `--verifier` compare au fichier commité ; une seconde
  parité, `parite-cas-instantane`, entre dans `npm run essais-sql` (donc sur
  GitHub) ; `verifier-apercu`, section J (J.1 à J.7), exige que le miroir
  rende la même chose, puis, par `composerLApercu`, les mêmes pages dans les
  trois présentations.
- **Le téléphone : l'aperçu d'un devis lit la BASE.** `lireLApercu` passe de
  cinq lectures (onze requêtes) à DEUX appels en même temps
  (`Promise.allSettled`) : `instantaneDuDevisDeLaBase`
  (`supabase.rpc('instantane_du_devis', { p_devis })`) et la liste « Pour le
  remettre » (`motifs_refus_remise`, qui ne bloque toujours rien). Puis le
  logo, par son chemin dans `faitsDeLaBase.emetteur`, et seulement si la
  version rendue est celle que l'application compose. **Aucun repli** sur
  les lectures d'avant. `composerLApercu` reçoit
  `{ faitsDeLaBase, statut, mode }` ; `instantaneDeLaBase` juge la version
  dans les deux sens, puis la forme — les 14 clés, puis les clés de chaque
  objet imbriqué (`CLES_IMBRIQUEES`) — et, sur ce chemin seulement, une
  exception de la composition devient `forme_base` : jamais une page fausse.

Les refus de la lecture, et leurs boutons :

| cas | ce que dit l'aperçu | bouton |
|---|---|---|
| OP027 (le devis d'un autre, ou disparu) | « [lecture du devis] Ce devis n’existe plus, ou n’est plus à vous. » | « Revenir au devis » |
| la fonction absente (PGRST202, ou 42883 qui la NOMME), ou une forme plus ancienne (`base_en_retard`) | « [lecture du devis] La base d’Opus n’est pas encore à jour pour l’aperçu des devis : ce n’est pas que ce devis ait un problème. » | « Revenir au devis » |
| une forme plus récente (`version_base`) | « [lecture du devis] La base d’Opus est plus récente que cette version de l’application : mettez Opus à jour pour voir l’aperçu. » | « Revenir au devis » |
| une forme illisible (`forme_base`) | « [lecture du devis] La base d’Opus a répondu sous une forme que cette version de l’application ne sait pas lire : ce n’est pas que ce devis ait un problème. » | « Revenir au devis » |
| 42501 « permission denied for function » (le plus souvent, la session perdue) | « [lecture du devis] Votre session a peut-être expiré : fermez Opus, rouvrez-le et reconnectez-vous, puis réessayez. » | « Revenir au devis » |
| un autre droit refusé (42501), une requête arrêtée par la base (57014) | « [lecture du devis] » et la phrase de `messageClair` | « Revenir au devis » |
| le réseau coupé, un délai côté téléphone | par exemple « [lecture du devis] Pas de connexion. Vérifiez votre réseau, puis réessayez. » | « Réessayer » |

- **Opus Dev seulement** (dans la branche `if (__DEV__) { … }`, et sur la
  vraie base seulement) : la comparaison base / téléphone. Les lectures
  d'avant sont refaites (le devis puis son client, « Mon entreprise » et
  l'entreprise en même temps), passées par le miroir, et comparées à ce que
  la base a rendu PAR CHEMINS (le jour et l'année exceptés). « Détails de la
  fabrication » dit « Base et téléphone : identiques », « N chemins
  diffèrent — a, b, c, d, e » (cinq au plus, puis « et N autres »), ou
  « comparaison impossible » suivi du nom de la lecture qui a échoué —
  jamais une valeur ; la ligne s'affiche aussi sous un refus (ECR-1). La
  ligne « Durées » gagne « lecture de la base », mesurée à part (TEL-1). La
  comparaison ne refuse jamais rien, et elle quitte le paquet publié :
  absente des `.hbc` iOS et Android (mesuré), présente dans le paquet de
  développement.
- **La démonstration** passe par le MÊME chemin (`faitsDeLaBase`), nourri
  par le miroir et les données de démonstration (une liste absente y vaut
  `[]`, comme dans la base ; OP027 pour un devis absent) ; **les exemples d'Opus Dev** gardent `instantaneDuDevis` (des
  devis inventés, jamais en base) : leurs empreintes ne bougent pas.
- **Le poids** : le `.hbc` iOS publié fait 8 090 495 octets sur `d28aa0a`,
  **37 238 sous le plafond** de 8 127 733 (49 648 avant 2c-3a). Le plafond
  n'est pas relevé.

#### La décision du propriétaire

| quand | question | sa réponse | ce qu'elle a construit |
|---|---|---|---|
| posée avec le cahier (§11.1) | J-V1 : « … un devis de fourniture et pose est-il une vente ou un service ? La réponse change ce que le devis doit dire du délai de rétractation. Avez-vous quelqu'un à qui l'envoyer maintenant ? » | **« Pas encore »** | la question n'est pas préparée ; Opus construit les étapes suivantes en essai ; **aucun vrai devis ne pourra être remis avant la réponse d'un juriste** |
| 08/12, avant la migration | la livraison : la migration, Opus fermé sur son iPhone et sur celui de son frère, puis l'essai avec trois comptes jetables et les deux preuves SIRET d'essai réécrites | **« Oui, Opus est fermé (Recommandé) »** | la migration, ses relevés, l'essai sur la vraie base |

Le reste a été tranché sans question, et le cahier le dit (§11.2) : le jour
de la page vient de la base, à l'heure de Paris ; une base pas à jour arrête
l'aperçu et le dit, sans repli ; 42501 et 57014 → « Revenir au devis » ; la
comparaison base / téléphone dans Opus Dev seulement. Les questions
préparées pour le DÉBUT de 2c-3b (la forme du devis remis, l'aperçu du
31 décembre, la copie d'un fichier vers `logos`, les conditions
d'utilisation, et quatre plus petites) ne sont pas encore posées
(cahier §11.3).

#### Ce qu'il ne faut pas redécouvrir

> **Ce qui sera figé se calcule dans la BASE, pas dans le téléphone.** En
> 2c-3b, la remise figera ce que la page imprime. Si c'était le téléphone qui
> composait ce qu'on fige, un téléphone modifié pourrait figer n'importe
> quoi : un autre total, une autre entreprise, un autre client. 2c-3a pose ce
> calcul AVANT qu'on fige, et la preuve qu'il rend exactement ce que
> l'artisan voyait déjà. Ce que la base ne calcule pas encore — le statut
> (« Document d’essai — sans valeur ») et les numéros de version — reste
> donné par l'application, pour l'aperçu seulement : 2c-3b décidera où la
> base les tient.

> **La base fait autorité ; le miroir se prouve sur la sortie de la VRAIE
> fonction, jamais l'inverse.** Le miroir sert encore la démonstration, le
> corpus des contrôles et la comparaison d'Opus Dev, et une règle écrite deux
> fois finit par diverger, en silence. Le générateur fait donc PARLER la
> vraie fonction, sur une base privée ; le jour de chaque cas vient de la
> base (`jourParLaBase`), jamais de `jourAParis` ; et le script n'importe
> rien de `src/`. C'est le procédé de `cas-remise.json`, celui de « Pour le
> remettre ».

> **Un fichier comparé à lui-même ne prouve rien — et une fonction comparée
> à sa propre copie ne prouve que sa FORME.** Le banc final l'a montré deux
> fois. Un générateur qui relisait `cas-instantane.json` au lieu de la sortie
> de la base (XGEN1) laissait le générateur, la parité et `npm run verifier`
> verts : le fichier était comparé à lui-même. Depuis `d28aa0a`,
> `verifier-juge-sql` exige que, hors de sa sortie déclarée et de son bloc
> `if (VERIFIER)` figé, un générateur ne lise aucun fichier et ne nomme pas
> celui qu'il juge (une garde de l'oubli, pas du saboteur : un nom fabriqué
> en morceaux lui échappe). Et la « forme entière » de la fonction, que
> `verifier-devis` compare à une copie écrite dans le contrôle, dit que la
> fonction n'a pas BOUGÉ, pas qu'elle est JUSTE : au banc, quatorze
> sabotages de la fonction (SB-…) ont été refusés par elle, et, la forme
> neutralisée (une décision), le trou XGEN1 plus un défaut que la parité
> voyait (S23) passaient TOUT. D'où des preuves qui jugent un
> COMPORTEMENT : les copies dérivées, le cas 17, la parité.

> **Quand la base n'est pas à jour, l'aperçu s'arrête et le DIT ; il ne
> retombe jamais sur les lectures d'avant.** Un repli cacherait une
> divergence derrière une page qui a l'air juste, et garderait cinq lectures
> et leurs contrôles dans `lireLApercu`. D'où trois refus nouveaux, tous dans
> les cas où l'application et la base ne sont pas à la même version, chacun
> avec « Revenir au devis » (réessayer rendrait la même réponse) et une
> phrase au subjonctif qui n'accuse pas le devis (« ce n’est pas que ce devis
> ait un problème »). C'est aussi pourquoi `git pull` ne devait pas précéder
> la migration : l'aperçu aurait refusé, sans rien casser ni perdre (le
> message de `bd0d294`).

> **Un jour « de Paris » s'éprouve à des instants FIXÉS, de part et d'autre
> d'un minuit de Paris — en hiver ET en été.** `now()` ne se fixe pas :
> l'essai et la parité jugeaient le jour à l'instant réel, où un
> `current_date` (le jour d'UTC, puisque la fonction pose
> `timezone = 'UTC'`) rend le même jour, sauf de 23 h à minuit UTC (de 22 h
> à minuit l'été). Mesuré par la relecture (BASE-2) : les deux restaient
> verts. Le cas 10 bis DÉRIVE de la vraie fonction deux copies où `now()` —
> écrit exactement une fois, ce que le cas vérifie d'abord — devient deux
> instants autour du minuit de Paris du passage à 2026 : le jour ET l'année
> se jugent alors à toute heure. Puis l'épreuve des corrections a montré
> qu'un décalage FIXE d'une heure (`now() + interval '1 hour'`, ou un fuseau
> comme Africa/Lagos) passait ce seul cas d'hiver : deux instants de plus,
> autour du minuit de Paris d'un 14 juillet (UTC+2), le refusent (cas
> 10 bis c). Des dates PASSÉES, exprès (31/12/2025, 14/07/2025) : une date
> future écrite dans un essai le ferait rougir le jour venu (la leçon de
> 2c-E).

> **Un garde-fou de forme se juge à TOUTES les clés, pas au premier
> niveau.** `formeDeLaBase` ne regardait que les 14 clés du haut, comme le
> cahier le spécifiait. Mesuré par la contradiction de la relecture (ECR-3) :
> une clé imbriquée absente, à version égale, composait une page FAUSSE sans
> aucun refus — sans `devis.total_ht_centimes`, « Total HT avant réduction
> 10,13 € » au lieu de 202,50 € ; sans `client.nom`, « [à compléter : le
> client de ce devis] » pour un client qui a un nom —, et six clés des lieux
> et des sous-traitants faisaient LEVER la composition, qui proposait
> « Réessayer » sur un échec certain. Il faut une faute d'Opus pour y arriver
> (une forme changée sans monter `VERSION_INSTANTANE`), mais cela comptera en
> 2c-3b, quand l'instantané de la base sera figé.

> **En `security invoker`, la RLS laisse un artisan lire TOUS ses devis :
> les filtres `devis_id = d.id` sont la seule barrière entre deux de SES
> devis.** Aucun cas de l'essai ni de la parité n'avait un artisan à deux
> devis : le filtre des lignes et celui de la ventilation (SB-lignes,
> SB-ventil, au banc) n'étaient gardés que par le cas 9 et la forme entière.
> Le défaut
> aurait pourtant été réel, sans aucune fonction `definer` : l'instantané
> d'un devis aurait porté les lignes d'un autre. Le cas 17 donne deux devis
> au même artisan. Et un filtre `pro_id` oublié, lui, ne se voit que sans la
> RLS : c'est l'enveloppe `security definer` du cas 9 qui le voit. Elle
> prouve aussi que le refus OP027 tient quand la RLS ne joue plus, et
> qu'une porte d'administration glissée dans la garde se voit (cas 9 e,
> BASE-1).

> **Un outil de diagnostic peut fausser ce qu'on mesure avec lui (TEL-1).**
> Dans Opus Dev, après la lecture de la base, `lireLApercu` refait les
> lectures d'avant pour comparer, et attend leur fin ; jusqu'à `d28aa0a`,
> elles partaient en trois temps, l'un après l'autre. « Durées : lecture »
> compte donc la comparaison (c'est toujours vrai). Mesuré sur une API simulée à 200 ms par aller-retour, sans
> logo : la version publiée 201 ms, Opus Dev 603 à 604 ms sans client et
> 803 ms avec un client, là où l'aperçu d'avant 2c-3a prenait 201 ms sans
> client et 401 avec. Or le propriétaire
> n'essaie que dans Opus Dev : la question « l'aperçu s'ouvre-t-il aussi vite
> qu'avant ? » aurait mesuré la comparaison, et fait conclure à tort que la
> base est lente. Depuis `d28aa0a`, l'appel à la base est mesuré À PART
> (`durees.base`, « lecture de la base »), et les lectures de la comparaison
> partent en parallèle (603 ms au lieu de 803 sur le même réseau simulé). Sur
> la vraie base, le 08/12 : « lecture 1710 ms · lecture de la base 773 ms ».

> **Une garde de linter se consomme : un nom non déclaré se refuse à part,
> quel que soit le cliquet.** L'épreuve des corrections a retiré
> `VERSION_INSTANTANE` de l'import (une `ReferenceError` à la lecture de
> l'aperçu) : seul le cliquet le voyait, à 33 alertes au lieu de 32 — et si
> une autre alerte avait été corrigée sans redescendre le plafond, le cliquet
> restait à 32 et le défaut passait (T3c2). Depuis `d28aa0a`,
> `verifier-atelier` refuse toute alerte `no-undef`, quel que soit le
> cliquet. C'était déjà la remarque E7 de 2c-2 ; c'est maintenant une règle.

> **Un essai journalise les DEUX côtés de ce qu'il compare, et les mesure
> lui-même.** La parité sur la vraie base l'a fait (la leçon de 2b-6) : les
> deux empreintes SHA-256 sont dans le journal, et le contrôle a pu les
> recalculer. Mais le même contrôle a trouvé que 37 vérifications sur 103 ne
> mesuraient rien elles-mêmes : quatre écrites `verifier(…, true, …)`, qui
> passent par construction ; la 25, qui ne comptait que les identifiants que
> le script avait lui-même créés ; et les 71 à 102, qui comparaient deux
> listes recopiées à la main de la sortie du connecteur. Leurs valeurs
> étaient justes — son propre relevé l'a confirmé —, mais ce n'est pas le
> script qui les avait mesurées. Une vérification écrite `true`, ou qui
> compare deux valeurs recopiées, passe quoi qu'il arrive.

Et, plus brièvement :

- **deux horloges à minuit** (TEL-4) : l'instantané et la liste « Pour le
  remettre » partent en deux appels, donc deux transactions, chacune avec son
  `now()`. À cheval sur minuit à Paris, la page et « Ce que montre cet
  aperçu » peuvent juger deux jours différents. Avant 2c-3a, le jour de la
  page venait de l'horloge du TÉLÉPHONE : le risque est passé d'un jour
  entier (un téléphone à l'heure fausse) à la fenêtre de minuit. Une seule
  horloge demanderait un seul appel, donc une migration ;
- **le logo n'est lu que pour la version que l'application sait composer**
  (TEL-3) : une base d'une autre version, plus récente ou plus ancienne, est
  refusée sans attendre la lecture du logo ; une forme illisible à version
  égale peut encore l'attendre (lu dans le code) ;
- **les phrases d'échec ont été relues contre l'écran où elles tombent** :
  « pas de connexion » ne promet plus que « ce qui est déjà affiché reste
  lisible » dans une carte où rien n'est affiché (ECR-7), et le détail d'un
  refus ne dit plus « [object Object] » (ECR-4) ;
- **sous chaque refus, Opus Dev montre le message technique brut, en
  anglais** (« PGRST202 Could not find the function… », « TypeError: Failed
  to fetch ») : c'est voulu comme diagnostic, jamais dans la version
  publiée ; le garder est une décision ;
- **une section de mesure probablement jamais rejouée depuis une
  correction** (déduit) : dans
  `mesure-devis`, S53 attendait encore le texte de la vraie base depuis M2,
  alors que la mesure tourne en démonstration ; et son script d'ouverture
  n'avait pas la garde `if (window.top !== window) return;` de
  `mesure-apercu`, d'où, par moments, « Blocked script execution in
  'about:srcdoc' ». Les deux sont corrigés dans `d28aa0a` ;
- **la branche `liste_non_lue` ne peut plus arriver dans l'application**
  (ECR-8) : la base lit ses propres tables, la démonstration passe `[]` pour
  une liste absente, les exemples ont leurs listes. Les trois phrases restent dans le code, sans
  pouvoir s'afficher : à retirer, ou à garder exprès, en 2c-3b.

#### Vérifié, et comment

| | relevé |
|---|---|
| `npm run verifier` | 60 sur 60, code 0, à chaque commit |
| `npm run essais-sql` | 41 sur 41 sur `d28aa0a` (35 essais, 4 procédures à deux sessions, 2 parités) |
| l'essai 49-instantane | 13 erreurs annoncées, 121 valeurs jugées (12 et 105 avant la relecture) |
| la parité | 36 situations, le miroir égal à la base ; les deux chemins de `composerLApercu` rendent les mêmes pages dans les trois présentations (J.3) |
| la page | B.15, les deux références et les neuf empreintes inchangés ; aucun `--figer` de l'aperçu |
| le linter | 32, le cliquet ; et aucune alerte `no-undef` |
| `mesure-apercu`, au navigateur | 526 justes (`d28aa0a`) |
| `mesure-devis` | passage complet sur `bd0d294` : 1 268 justes, 1 en échec (S53, un texte attendu périmé depuis M2) ; corrigé dans `d28aa0a`, sa section rejouée : verte |
| au navigateur, en démonstration (`bd0d294`) | 28 séances, 28 cadres, 0 refus, 0 erreur de console ; les trois refus de la base SIMULÉS dans un clone : la bonne phrase, « Revenir au devis », aucun « Réessayer » |
| le banc final (`bd0d294`) | 128 sabotages, 124 refusés ; 4 verts : deux trous (XGEN1 en deux variantes, S-CT6c), fermés par `d28aa0a`, et une mutation équivalente (S36d). 152 neutralisations, 60 vertes, dont 51 où la vérification retirée est la SEULE garde d'un vrai défaut |
| l'épreuve des corrections | 71 sabotages, 67 refusés ; deux trous (T3c2, et BASE-2 en été), fermés dans `d28aa0a` ; deux mutations équivalentes |
| la relecture unique | quatre angles (base 6 constats, téléphone 5, écran 10, contrôles 3), un contradicteur par constat : 24 constats, aucun grave. Corrigés dans `d28aa0a` : TEL-1, TEL-3, ECR-1, ECR-3, ECR-4, ECR-7, CTL-1, CTL-3, BASE-1, BASE-2, BASE-4, le 42501 qui parle de session (TEL-2 et ECR-6 en partie), et le cas 17. ECR-10 par cette documentation ; le reste dans `docs/A-FAIRE.md` |
| le paquet iOS | 8 090 495 octets sur `d28aa0a`, 37 238 sous le plafond ; la comparaison d'Opus Dev absente des `.hbc` publiés |
| GitHub | « Vérifier » vert sur `d28aa0a`, les deux jobs (`verifier`, `essais-sql`) |

#### La migration

Construite par un script qui PREND chaque morceau dans `schema.sql` (md5
`97c44c41706b846cab405db2b920c0c0`, le même à `57ac7b7`, `bd0d294` et
`d28aa0a` : la relecture n'a rien changé à la base), l'imitation de la vraie
base étant `d759079`. Sept ordres, 12 507 octets : `set local lock_timeout =
'5s'` ; la fonction ; son `revoke … from public, anon` ; son `grant execute`
à `authenticated` ; son commentaire ; puis le balayage de la section 43 et
le `revoke` de `recalcule_chantier`, rejoués par convention. Aucune table,
colonne, contrainte, politique ni donnée ; `mes_donnees()` ne change pas ;
aucun rattrapage. Aucun ordre ni aucune ligne qui commence par `drop`,
`delete` ou `truncate`, aucune barre oblique inverse. Forme GARDÉE (12 969
octets) : un bloc `do` compare le md5 du texte reçu
(`dfc423137139916f9f52eeb9f55bead4`) avant d'exécuter.

Simulée deux fois sur une imitation AVEC données : `pg_dump --schema-only`
identique à une base neuve (aux deux jetons tirés au hasard près),
empreinte du catalogue identique (2 059 lignes), une seule ligne ajoutée (la
fonction), aucune ligne réécrite ; trois sabotages de la garde refusés sans
rien créer ; deux contre-épreuves (le md5 recalculé) passent la garde, et le
relevé après les voit. **Un `create function plpgsql` ne verrouille aucune
table** (mesuré sur PostgreSQL 16) : la migration passe en 11 ms avec cinq
tables tenues en `ACCESS EXCLUSIVE` par une autre session, en 12 ms avec les
douze que la fonction nomme ; une autre création de la même fonction, pas
encore validée, la fait renoncer, en 5 010 à 5 012 ms selon le passage,
sans rien appliquer.

**Appliquée le 08/12/2026 à 19 h 06 (heure de Paris)** — migration
`lot_2c_3a_instantane_du_devis`, version `20261208180628` en UTC —, avec
l'accord du propriétaire, Opus fermé. Relevé AVANT, par la forme :
PostgreSQL 170011, 0 requête active, 0 transaction ouverte, 0 session
illisible, la fonction absente, 3 devis, 11 lignes ; les 198 colonnes des
tables que la fonction lit, toutes lisibles par `authenticated` ; les trois
fonctions sœurs (`est_mon_entreprise`, `mes_entreprises`,
`motifs_refus_remise`) identiques à l'imitation. Relevé APRÈS, identique à
la simulation : la fonction (corps `fdd98dd8…`, commentaire `9436ed30…`,
`stable`, `invoker`, `{search_path=public,TimeZone=UTC}`, droits
`{postgres=X/postgres,authenticated=X/postgres,service_role=X/postgres}`) ;
`anon` f, `authenticated` t ; aucune fonction de déclencheur ouverte ; les
trois sœurs inchangées ; le complément (comptes, maxima, empreintes
`id:xmin` des devis, des lignes, des ventilations et d'`emetteur`,
`relfilenode`) IDENTIQUE à l'avant : aucune ligne réécrite. PostgREST, avec
la seule clé publiable : **401 · 42501** « permission denied for function
instantane_du_devis » — la fonction est connue du cache, et refusée à un
visiteur (un 404 · PGRST202 aurait voulu dire que le cache n'était pas
rechargé). Les conseillers de sécurité : rien de nouveau.

**Les avertissements des commits `bd0d294` et `d28aa0a` (« NE PAS FAIRE
git pull AVANT LA MIGRATION 2c-3a ») ne valent plus** depuis ce soir-là :
`git pull`, puis `npx expo start -c` ; aucun module natif, aucune
reconstruction. Et les messages de `57ac7b7` et `4a341d2` disent « aucune
migration », celui de `d28aa0a` « rien sur la vraie base » : c'était vrai à
leur heure. Un message de commit ne se récrit pas ; c'est ici qu'on le dit.

**Ce que le propriétaire verra** : la même page, au caractère près. Les
messages d'échec de l'aperçu changent : « [lecture de « Mon entreprise »] »
et « [lecture du client] » disparaissent (il n'y a plus qu'une lecture), et
trois refus nouveaux peuvent apparaître, tous quand l'application et la base
ne sont pas à la même version. Deux boutons changent aussi (relecture ECR-9,
qui demandait de le lui dire) : un droit refusé (42501) ou une requête
arrêtée par la base (57014) proposent désormais « Revenir au devis », et
plus « Réessayer » ; et un 42501 sur la fonction dit « Votre session a
peut-être expiré… ». Le jour que prend l'aperçu vient de la base,
à l'heure de Paris : le téléphone le calculait déjà à l'heure de Paris, donc
seul un téléphone à l'horloge fausse verra une différence. Dans Opus Dev,
l'aperçu refait en plus les lectures d'avant, pour la comparaison, et
« Détails de la fabrication » gagne la ligne « Base et téléphone » et
« lecture de la base ».

#### Essayé sur la vraie base

Le 08/12, de 19 h 18 à 19 h 25 environ (heure de Paris), par le chemin de
l'application (curl et supabase-js, la clé publiable et le jeton de chaque
compte, puis un navigateur sur la vraie base). Trois comptes jetables **à
Brest** : un artisan A, un artisan B et un particulier P
(`…@exemple-opus.test`), A et B inscrits sur les deux preuves SIRET d'essai
déjà en base (SIRET fictifs `00004800900013` et `00004802500019`, réécrites
pour eux avec l'accord du propriétaire) ; le régime réel de A déclaré avant
son premier poste ; `enregistrer_vues` neutralisé au navigateur ; aucun
jeton dans les journaux. **103 vérifications, 103 justes, 193 requêtes**
(69 par curl ou supabase-js, 2 calculs, 122 du navigateur), **aucune
reprise** :

| | résultat |
|---|---|
| un visiteur appelle la fonction | **401 · 42501** « permission denied for function instantane_du_devis » |
| A écrit « Mon entreprise » (une décennale, deux lieux de dépôt, un signe de qualité, un sous-traitant au SIRET fictif), un client, et un devis (une pièce, un poste à 20 %, un poste à 10 % « fourniture non comprise », une option, une réserve, les déchets, l'énergie, la sous-traitance « Oui ») | tout accepté, aucun OP015 ni OP016 ; total TTC 1 979,00 € |
| A lit l'instantané | **200**, 14 clés, version 3, jour 2026-12-08, année 2026 ; la date de Paris lue juste avant (19 h 19 min 49 s) et juste après (19 h 20 min 21 s) : la même |
| la parité : les lectures des fonctions EXACTES d'`api.js` (extraites du fichier), passées par `faitsDuDevis`, contre la base | **0 chemin différent** ; le même SHA-256 des deux côtés, `2871a216…ec2bc`, 5 472 octets |
| les pages, composées avec les faits de la base et avec les lectures du téléphone | **le même HTML** en Épuré (`cfdb73d1…`), Classique (`68a5db59…`) et Compact (`a9aa1828…`), égal aussi à celui affiché dans le cadre du navigateur |
| B sur le devis de A ; A sur un devis inventé ; P sur le devis de A | **400 · OP027** ×3, avec la phrase exacte |
| l'export RGPD de A et de B | 200, 51 clés chacun, les mêmes, aucune qui nomme l'instantané |
| **au navigateur**, l'aperçu du devis de A | le cadre en 1 946 ms ; une lecture `instantane_du_devis` (200), une lecture `motifs_refus_remise` (200), et dix lectures pour la comparaison d'Opus Dev ; « Base et téléphone : identiques » ; « Durées : enregistrement 50 ms · lecture 1710 ms · lecture de la base 773 ms · composition 5 ms » |
| changer de présentation | aucune requête |
| la route de la fonction coupée, puis rétablie | « [lecture du devis] Pas de connexion. Vérifiez votre réseau, puis réessayez. » et « Réessayer », qui rend l'aperçu |
| cinq réponses FABRIQUÉES au navigateur : PGRST202 ; une version 4 ; une clé en trop ; une clé imbriquée manquante ; 401 · 42501 | chacune refusée avec sa phrase : la base en retard ; la base plus récente (« … mettez Opus à jour… ») ; la forme de la base, deux fois ; la session perdue — et la ligne « Base et téléphone » : absente, « 1 chemin diffère — version », « 1 chemin diffère — statut », « 1 chemin diffère — devis.total_ttc_centimes », absente |
| les écritures du navigateur | une seule : un `PATCH professional_profiles` (204), sur la fiche jetable de A selon le compte rendu (le journal ne garde que le chemin, sans le filtre : la fiche visée n'y est pas prouvée), colonne non identifiée |
| le ménage | `preparer_suppression_compte` 200 ×3, `/functions/v1/compte` 200 ×3 ; reconnexions refusées (400 ×3) |

**Relevé ensuite par sa forme, deux fois** (par le contrôle du journal à
21 h 37, puis par l'orchestrateur à 21 h 41) : base revenue à 14 comptes /
8 fiches / 23 publications / 3 devis / 11 lignes / 4 ventilations / 1 fiche
émetteur / 96 objets du stockage, 0 compte d'essai ; les empreintes
`id:xmin` des devis (`c4876ff6…`) et des fiches pro (`79f63975…`), et
`max(modifie_le)` des devis, identiques au départ : rien de ce qui
appartient au propriétaire n'a été touché. Les deux preuves SIRET d'essai
restent (elles expirent le 09/12 à 18 h 08 UTC) : le connecteur refuse un
`delete`.

Le journal a été contrôlé par un second agent, sans faire confiance à
l'auteur : **fidèle, avec réserves**. Ses réserves : 37 vérifications sur
103 ne mesurent rien elles-mêmes (plus haut), même si leurs valeurs sont
confirmées par son propre relevé ; l'intitulé de la 27 promet plus qu'elle
ne vérifie ; « 3 erreurs dans la console », la cible du `PATCH`, le numéro
en millisecondes de chaque écriture et la recherche dans Sirene ne sont pas
portés par le journal (pour le `PATCH`, les empreintes des fiches restantes
n'ont pas bougé ; pour les numéros, seuls le code du script et l'absence
d'OP015 et d'OP016 en témoignent) ; le journal écrit « octets » pour des caractères (la parité :
5 446 caractères, 5 472 octets). Il a ajouté : le serveur n'a reçu que
DEUX appels à la fonction venus du navigateur — les réponses fabriquées
n'ont donc jamais quitté le navigateur ; les journaux de la fonction
`compte` ne portent aucune ligne « Ménage incomplet ». Et il a trouvé **une
connexion temps réel** que le journal ne compte pas : `GET
/realtime/v1/websocket`, statut 101, à 18:22:44 UTC, envoyée par
HeadlessChrome (`edge_logs`). Une lecture, pas une écriture ; mais elle
contredit ce que ce document disait du WebSocket depuis ce conteneur (voir
« Ce que ça ne couvre pas »). **La cause n'est pas établie.**

#### ESSAYÉ SUR L'IPHONE le 09/12/2026

Le 08/12 au soir, le propriétaire a reçu « `git pull`, puis
`npx expo start -c` » et sept questions (cahier §10.2), dans Opus Dev. Il
les a jouées le 09/12. Ses réponses, mot pour mot : « 1 oui / 2 oui / 3 oui
4 sa marche pas sans wifi mais le message et en anglais / 5 oui / 6 oui /
7 oui ».

| question | ce que la réponse établit |
|---|---|
| 1, 2, 3 | la page, le numéro en attente et les trois présentations n'ont pas bougé sur ses vrais brouillons |
| 5 | les neuf codes sont inchangés : sous Hermes, le téléphone compose et tamponne comme `node` |
| **6** | **« Base et téléphone : identiques » sur chacun de ses brouillons** : la première mesure de Hermes, de PostgREST, de PostgreSQL 17 et de vraies données ENSEMBLE. Aucun écart à corriger avant 2c-3b |
| 7 | l'aperçu s'ouvre aussi vite qu'avant, à son jugement ; le chiffre de « lecture de la base » n'a pas été rapporté |
| **4** | **un vrai défaut, et pas celui de 2c-3a** : sans réseau, l'aperçu affichait « [lecture du devis] Error: fetch failed: UnexpectedException: La connexion Internet semble interrompue. (at ExpoModulesCore/Promise.swift:56) », en entier (sa capture, 21 h 00). Corrigé le jour même : voir « Une coupure réseau s'affichait en anglais sur l'iPhone » |

**Ma première réponse à la question 4 était fausse** : j'ai affirmé, après
avoir fait tourner `messageClair` sur « Network request failed », que le
message était en français et que l'anglais venait des outils de
développement. C'est sa capture qui a montré la vraie forme. **Une forme
d'erreur se relève sur l'appareil, jamais de mémoire.**

**À refaire** (il l'a dit : « je testerai plus tard ») : la question 4,
après `git pull` (e45b6cd et 557338e). Il doit voir en gros « [lecture du
devis] Pas de connexion. Vérifiez votre réseau, puis réessayez. » ; la
petite ligne grise en dessous reste en anglais, exprès (Opus Dev seulement).

Les sept questions, telles qu'il les a reçues :

1. l'aperçu d'un de ses brouillons : la même page qu'avant, mêmes
   informations, même mise en page ?
2. le numéro en attente : « DEV-2026-···· » (le 1er janvier 2027 à Paris,
   il deviendra « DEV-2027-···· » : c'est voulu) ?
3. les trois présentations, et le logo s'il y en a un : rien n'a bougé ?
4. le mode avion, Opus Dev resté ouvert : « [lecture du devis] … » et
   « Réessayer » ; puis, sans mode avion, « Réessayer » ouvre-t-il l'aperçu ?
   (une bande « Disconnected » ou « Could not connect to development server »
   vient des outils de développement, pas d'Opus) ;
5. « Exemple : 60 lignes » → « Détails de la fabrication » : les neuf codes
   inchangés (E1 `eca09b1c`, E5 `329616fc`, E60 `3c820a3c`, Eu `57b90ad1`,
   En `eb09f397`, Ec `8d46d808`, Ek `b93f90c3`, El `8421e301`, tampon
   `04bea5c4`) ?
6. sur CHACUN de ses brouillons → « Détails de la fabrication » : « Base et
   téléphone : identiques » ? Si la ligne nomme des chemins, les recopier
   (des noms de rubriques, aucune donnée) : un écart entre la base et le
   téléphone, à corriger avant 2c-3b ;
7. le temps : l'aperçu s'ouvre-t-il aussi vite qu'avant ? (Le cahier lui
   fait lire la ligne « Durées » de « Détails ». Mais depuis TEL-1, le temps
   du chemin de la base est « lecture de la base » ; dans Opus Dev,
   « lecture » compte aussi la comparaison : c'est le premier chiffre qu'il
   faut lire dans sa réponse. Il a reçu la question avec cette précision :
   « La ligne « Durées » montre maintenant aussi « lecture de la base ». »)

#### Ce qui n'a PAS été vérifié

- **sur l'iPhone, le détail** : VoiceOver, le temps mesuré (seul son
  jugement « aussi vite »), et la question 4 après la correction du 09/12 ;
  au navigateur, l'aperçu est le HTML dans un cadre, sans pages PDF ni
  tampon ;
- **une seule heure sur la vraie base**, l'heure réelle : le minuit de Paris
  n'est éprouvé que sur PostgreSQL 16, par les copies dérivées du cas
  10 bis ; jamais sur PostgreSQL 17 ;
- **deux horloges à minuit** (TEL-4) : pas joué (`now()` ne se fige pas) ;
- **le logo sur la vraie base** : A n'en avait pas ;
- **dans la parité sur la vraie base** : une preuve de TVA non vide, un
  `chantier_neuf_conso_le` rempli (la parité des horodatages), le régime
  franchise, et un sous-traitant autrement qu'avec un label sans
  justificatif ;
- **au navigateur** : les refus 57014 et les autres 42501, et la ligne
  « comparaison impossible » ;
- **le vrai devis du propriétaire n'a jamais été comparé**, par règle : seule
  la question 6, qu'il lira lui-même, le dira, sans aucune valeur ;
- **le `PATCH professional_profiles`** (204) vu à la connexion de A : sa
  colonne n'est pas identifiée (déjà vu en M2) ;
- **la connexion temps réel** : sa cause n'est pas établie ;
- **une réponse de 4 Mo** (500 lignes de 2 000 caractères) à travers
  PostgREST sur l'iPhone : mesurée en SQL seulement (26 à 33 ms) ;
- **le banc complet n'a pas été rejoué après `d28aa0a`** (seulement
  l'épreuve des corrections), ni `mesure-devis` en passage complet ;
- **les neutralisations vertes** : au banc final, 51 vérifications sont la
  SEULE garde d'un vrai défaut ;
- **Android** : exporté seulement (l'aperçu y dit « L’aperçu en pages A4 se
  fait sur iPhone. »).

La suite : `docs/A-FAIRE.md`, « Après l'étape 2c-3a — ce qui reste » ;
`docs/PLAN-DEVIS.md` 10.33. L'étape suivante est **2c-3b** — la remise : le
numéro, et l'instantané calculé par la base FIGÉ sur le devis remis, en une
transaction —, puis 2c-4 et 2c-5 (l'ordre décidé le 29/11). Aucun vrai devis
ne pourra être remis avant la réponse d'un juriste à J-V1.

### Une coupure réseau s'affichait en anglais sur l'iPhone — le fetch d'Expo (09/12/2026)

`src/lib/erreurs.js` (`estUnProblemeDeReseau`), `src/OpusApp.js` (la
publication, le démarrage), `src/components/ui.js` (`BandeHorsLigne`),
`scripts/verifier-etats.mjs`. Commits `e45b6cd` et `557338e`. Trouvé par la
question 4 de l'essai de 2c-3a sur l'iPhone, capture à l'appui :

> « [lecture du devis] Error: fetch failed: UnexpectedException: La
> connexion Internet semble interrompue. (at ExpoModulesCore/
> Promise.swift:56) »

au lieu de « [lecture du devis] Pas de connexion. Vérifiez votre réseau,
puis réessayez. ».

> **Le téléphone n'a PAS le fetch du navigateur, ni celui de React
> Native.** Expo 57 remplace le `fetch` global sur iPhone et sur Android
> (`expo/src/winter/runtime.native.ts`, `install('fetch', …)`, sauf
> `EXPO_PUBLIC_USE_RN_FETCH`). Ses erreurs sont des `FetchError`
> (`expo/src/winter/fetch/FetchErrors.ts`) : nom `Error`, message
> « fetch failed: » suivi du message NATIF, dans la langue du téléphone —
> impossible à reconnaître par son texte. `postgrest-js` en fait « Error:
> fetch failed: … », `storage-js` et `auth-js` « fetch failed: … ».

`estUnProblemeDeReseau` ne reconnaissait que « Failed to fetch » (le
navigateur, où se faisaient tous les essais) et « Network request failed »
(le fetch de React Native, qu'Opus n'a jamais eu sur le téléphone). **Aucune
forme réseau de l'iPhone n'était donc reconnue**, sauf « The request timed
out. » sur un téléphone réglé en anglais, et `messageClair` affichait le
message brut partout où une coupure arrive. Daté par les paquets d'Expo :
`runtime.native.ts` et `FetchErrors.ts` sont identiques de 57.0.0 à 57.0.34
(MESURÉ, archives npm) ; le défaut date donc de la règle elle-même (01/10,
`a7a8f09`). Que la future version publiée ait le même fetch est DÉDUIT :
la variable d'EAS du profil `preview` ne se lit pas depuis le dépôt.

Ce qui a changé :

- **`m.includes('fetch failed:')`, AVEC le deux-points** : Expo l'écrit
  toujours ; un serveur Supabase en Node qui relaierait le « fetch failed »
  d'undici a RÉPONDU, ce n'est pas le réseau du téléphone. Dans
  `node_modules`, seul `FetchErrors.ts` fabrique ce préfixe (MESURÉ) ;
- **l'échec d'une publication passe par `messageClair`** : `e.message`
  montrait l'anglais sous « La publication n'est pas partie » ;
- **la bande hors ligne ne dit plus « Ce qui est affiché date de votre
  dernière visite »** : c'était faux (Opus ne garde rien d'une ouverture à
  l'autre), et c'est devenu le cas normal sur l'iPhone. Elle dit « Pas de
  connexion. Ce qui est affiché peut être incomplet, ou ne pas être à
  jour. » ; et le message du DÉMARRAGE ne promet plus que « ce qui est déjà
  affiché reste lisible » (`rienAffiche`) ;
- **`verifier-etats`** : 32 formes du fetch d'Expo jouées (iPhone et
  Android, par postgrest, storage, auth, et nues), la forme exacte de la
  capture en égalité stricte, deux contre-cas, une garde de forme sur
  `node_modules/expo` (le préfixe, et `install('fetch'`).

> **Ce contrôle était AVEUGLE depuis le premier jour** : celui des messages
> bruts n'acceptait que deux écritures exactes et ne trouvait AUCUN
> fichier. Il relève désormais tout afficheur d'erreur qui lit `e.message`,
> `String(e)`, `${e}` ou `'…' + e`, même à côté de `messageClair`, contre
> une liste FERMÉE avec le nombre exact et la raison de chacun (13 lignes :
> des sélecteurs locaux, l'assistant, le filet de l'adresse du SOS). **Un
> contrôle qui ne trouve jamais rien doit être éprouvé en lui donnant ce
> qu'il cherche.**

**Ce que la correction ne couvre PAS** (relevé par les lectures du 09/12,
jamais vu sur l'iPhone, dans `docs/A-FAIRE.md`) : une réponse coupée PENDANT
sa lecture (iOS, depuis 57.0.34 : « UnexpectedException: … » sans « fetch
failed: » ; Android : la lecture ne rend jamais la main, seul le délai
d'Opus en sort) ; les envois de fichiers, qui passent par `expo-file-system`
dans une session d'ARRIÈRE-PLAN (hors ligne, ils resteraient
probablement en attente sans fin plutôt que d'échouer : DÉDUIT, à mesurer
sur l'iPhone avant d'y toucher).

Vérifié : les 60 contrôles, le linter à 32, l'export iOS lu (`.hbc`
8 090 465 octets, la nouvelle phrase de la bande dedans), sept sabotages
puis six, tous refusés ; une relecture adverse (deux angles, un
contradicteur par constat) : 16 constats, aucun grave, deux corrigés
(`557338e`). **Pas encore revu sur l'iPhone.**

## L'icône d'Opus — le logo du propriétaire (02/11/2026)

Remise par lui le 02/11 : le casque de chantier et le mot « OPUS », en encre
`#1A1B19` sur l'orange `#E85C1F` — exactement les deux couleurs de
l'identité (mesuré sur l'image). Elle remplace l'icône d'Expo, restée par
défaut depuis le début. Les fichiers sont FABRIQUÉS depuis son image, et il
faut savoir pourquoi avant de les retoucher :

- **iPhone** (`assets/icon.png`) : l'image telle quelle, 1024 × 1024, **sans
  transparence** — Apple refuse une icône transparente. Le téléphone arrondit
  les angles lui-même ;
- **Android** : une icône « adaptative », en deux couches. Le fond est
  l'orange plein (`android-icon-background.png`, et `backgroundColor` de
  `app.json`) ; le premier plan est le dessin SEUL sur fond transparent
  (`android-icon-foreground.png`). **Chaque marque découpe l'icône à sa
  façon** (cercle, carré arrondi, goutte) : seul le cercle central de 66 dp
  sur 108 est garanti visible. Le dessin y est donc ramené à 71 % de sa
  taille — sans ça, le « O » et le « S » sont coupés sur un téléphone à
  icônes rondes ;
- **Android 13 et plus**, icône « à thème » (`android-icon-monochrome.png`) :
  la silhouette seule, que le téléphone teinte. Même zone sûre ;
- le navigateur : `favicon.png`, 48 × 48.

**Et l'application de test a la sienne, depuis le 26/11/2026 (étape 2c-0)** :
« Opus Dev » porte le même logo aux couleurs INVERSÉES — fond encre
`#1A1B19`, le dessin en orange — et une pastille « DEV »
(`assets/icon-dev.png`, 1024 × 1024, opaque ; pour Android,
`android-icon-foreground-dev.png` et `android-icon-background-dev.png`, et la
même icône monochrome qu'Opus). `app.config.js` la choisit quand `APP_VARIANT`
vaut `development`. C'est elle qui dit, d'un coup d'œil, laquelle des deux
applications on ouvre.

> **Une icône est une donnée NATIVE.** Elle est gravée dans l'application au
> moment de sa construction : `git pull` ne la change pas sur le téléphone.
> Elle n'apparaît qu'après une nouvelle construction et la réinstallation —
> et depuis le 26/11, l'icône ORANGE n'apparaît que dans une construction
> d'Opus (`--profile preview`), puisque `--profile development` construit
> Opus Dev, à l'icône noire. Et c'est sans risque dans l'autre sens :
> l'application déjà installée ne lit pas ces fichiers, rien ne peut planter.

~~**L'écran de lancement, lui, n'est PAS réglé.**~~ **Réglé depuis le
26/11/2026 (étape 2c-0).** La clé `splash` de `app.json` n'était plus lue
par Expo 57 sur le téléphone (vérifié dans `@expo/config-types` : elle
n'existe plus que pour le web) ; elle est retirée, et c'est
`expo-splash-screen`, installé avec la reconstruction, qui dessine l'écran :
son greffon, dans `plugins`, AVEC ses options — le dessin du logo sur fond
transparent (`assets/splash-icon.png`), 288 points, l'orange `#E85C1F`.
Sans options, le greffon ne fait rien. Puis `Ouverture.js` en pose une copie
exacte, la « plaque », et retire l'écran du téléphone quand elle est à
l'écran : le logo se fond dans les barrières au lieu de s'éteindre d'un
coup. (Au navigateur seulement jusqu'au 27/11/2026 : sur l'iPhone, la plaque
n'était qu'une bande orange de 288 points et le logo sautait — simulé —,
parce que `StyleSheet.absoluteFillObject` n'existe pas dans React Native
0.86. Corrigé par `55bdbcc`, pas encore revu : voir
« `StyleSheet.absoluteFillObject` n'existe pas sur l'iPhone ».) Vu sur
l'iPhone le 26/11, dans Opus Dev : une page orange avec le
logo, puis, après le commit B, pas d'écran blanc (le saut du logo n'a pas
été nommé). Le passage sans le
lanceur de développement ne se juge que dans une preview (« La
reconstruction de l'application — étape 2c-0 »).

Ce qui n'a PAS été vérifié : **l'icône orange** sur un vrai téléphone — elle
n'a été vue qu'en aperçu, découpée comme le ferait iOS et deux marques
d'Android ; aucune preview n'est construite. L'icône d'Opus Dev, elle, a été
vue sur l'iPhone le 26/11 (« oui »).

## Dépendances : vérifier avant de proposer

Deux paquets ont déjà été écartés après vérification sur npm :
`ffmpeg-kit-react-native` (déprécié, abandonné en janvier 2025) et
`react-native-video-processing` (aucune version depuis 2022). Toujours
regarder la date de la dernière publication avant de conseiller un paquet.

Et se rappeler qu'un **module natif impose de RECONSTRUIRE l'application** :
depuis le 15/10/2026, le propriétaire essaie Opus dans un **build de
développement** (`expo-dev-client`, profil `development` d'`eas.json`) —
depuis le 26/11, « **Opus Dev** » ; le profil `preview` construit « Opus »,
au code figé —, plus dans Expo Go —
qui, depuis le 25/10, ne PEUT plus l'ouvrir (il est passé au SDK 58). Un
module natif ajouté au code n'existe donc dans son téléphone qu'après un
nouveau `eas build` et une réinstallation — et un import statique d'un
module absent fait planter l'application **dès le démarrage**. L'ordre est
toujours : installer, construire, réinstaller, PUIS committer le code qui
l'importe (`docs/PLAN-DEVIS.md` 10.4). **Depuis le 26/11, une garde le
tient** : `verifier-imports` refuse qu'un module de la reconstruction se
charge hors de son « enveloppe », et une enveloppe ne s'ouvre que dans un
commit qui part après la réinstallation (« La reconstruction de
l'application — étape 2c-0 »). Un module natif nouveau entre dans cette
liste le jour où on l'installe.

Et un paquet qui n'est pas dans la liste d'Expo pour le SDK n'est pas exclu
pour autant, mais il se vérifie plus : `react-native-share` 12.3.1 n'y est
pas pour le SDK 57 ; sa compatibilité avec React Native 0.86 a été LUE, puis
la construction du 26/11 l'a compilé. Qu'il marche au doigt, on le saura en
2c-4.
