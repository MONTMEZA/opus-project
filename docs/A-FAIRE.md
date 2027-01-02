# Ce qu'il reste à faire avant qu'Opus-Project puisse être publié

Établi le 21/09/2026, après un audit complet de l'application.
Ce fichier est la mémoire du projet entre deux sessions : **à relire et à
tenir à jour**, pas à laisser vieillir dans un coin.

L'ordre compte. Les trois premiers points ne sont pas des améliorations :
ce sont des conditions pour ouvrir l'application à de vrais utilisateurs.

---

## 1. Bloquant — fait le 21/09/2026, sauf DEUX gestes qui ne sont qu'à vous

Les trois points de cette section sont **construits et vérifiés**. Il reste
deux choses que je ne peux pas faire à votre place, et sans lesquelles rien
de tout cela ne vaut : elles sont juste en dessous.

### ⚠️ 1.0 Ce qu'il reste à faire, et que vous seul pouvez faire

**a) Le statut juridique — rien à faire AUJOURD'HUI.** Mis à jour le
29/09/2026, quand le propriétaire a indiqué qu'il n'a pas encore de société
ni de SIRET.

`src/data/legal.js` porte désormais un champ `STATUT`, réglé sur `'essai'` :
l'application n'est pas ouverte au public, donc il n'y a **aucune mention
légale à publier**. Ce qu'exige la loi dépend entièrement de ce champ :

| STATUT | Quand | Ce qu'il faut afficher |
| --- | --- | --- |
| `essai` | aujourd'hui — test personnel, TestFlight interne | rien de plus |
| `particulier` | en ligne, **sans rien gagner** | l'hébergeur seul (LCEN 6-III-2), à condition d'avoir remis son identité à Supabase |
| `micro` | dès qu'Opus **peut** rapporter de l'argent | nom, SIRET, adresse |
| `societe` | SAS, SARL… | tout, capital et directeur de publication compris |

**Le passage de `essai` à autre chose n'est pas automatique** : c'est une
ligne à changer, et `npm run verifier-legal` refuse alors de passer tant que
les champs correspondants sont vides. Tester ce passage AVANT la première
mise en ligne, pas pendant.

Le chemin le moins cher pour obtenir un SIRET : **micro-entrepreneur**,
gratuit, en ligne sur le guichet unique des formalités des entreprises
(formalites.entreprises.gouv.fr). Aucune cotisation tant qu'il n'y a aucune
recette. À faire quand l'ouverture au public approche, pas avant.

**c) Retirer une colonne devenue inutile — facultatif, sans urgence (17/10).**
Supabase → SQL Editor, coller cette ligne, puis « Run » :

```sql
alter table public.entreprise_registre drop column if exists gele;
```

Et deux autres restes, relevés le 20/10 en comparant la vraie base au dépôt,
aussi inoffensifs et aussi facultatifs :

```sql
drop function if exists public.admin_basculer_metier(text, boolean, text);
drop policy if exists "lecture demandes visiteur" on public.demandes;
```

La fonction est l'ancien bouton « désactiver un métier », retiré avant
d'être livré : personne d'autre que l'administration de Supabase ne peut
l'appeler, et rien ne l'appelle. La politique ne laisse plus rien lire
(`using (false)`) : quand la lecture des demandes a été fermée, elle a été
neutralisée plutôt que retirée, le connecteur refusant un `drop`.

La colonne `gele`, elle, portait l'ancien verrou des entreprises retirées,
remplacé le 17/10 par une table à part (CLAUDE.md, « La réserve survit au
compte »). Plus rien ne la lit ni ne l'écrit, et aucune ligne ne l'utilise :
la laisser ne casse rien. Le connecteur de Claude refuse de la retirer lui-même — un geste qui
efface une colonne attend une confirmation humaine, et c'est voulu.

**b) Supabase → Authentication → Policies → activer la protection contre les
mots de passe compromis.** C'est un interrupteur, et c'est la dernière alerte
de sécurité du projet. Elle vérifie les mots de passe contre la base des
fuites connues.

**d) Ajouter le connecteur Supabase EN LECTURE SEULE — décidé le 19/10/2026.**
Pour que Claude lise la base sans vous demander, et vous demande toujours
avant d'écrire (`docs/AUDIT-PERMISSIONS-SUPABASE.md`). Dans claude.ai →
Paramètres → Connecteurs → ajouter un connecteur personnalisé :

- nom : `SupabaseLecture` ;
- adresse :
  `https://mcp.supabase.com/mcp?project_ref=lqzqdoiiqgqapqldrewg&read_only=true&features=database,debugging,development,docs,functions,storage`
- puis se connecter à Supabase quand la fenêtre le demande.

**Ne retirez pas le connecteur Supabase actuel** : c'est par lui que passent
les écritures, avec votre accord. Ensuite, une NOUVELLE session (les
connecteurs se lisent au démarrage) :

- [ ] le connecteur `SupabaseLecture` ajouté dans claude.ai ;
- [ ] dans la nouvelle session : relever le vrai nom de ses outils, écrire et
  commiter `.claude/settings.json` (lectures autorisées une par une ;
  « toujours demander » sur `execute_sql` et les outils d'écriture du
  connecteur d'origine — CLAUDE.md, « Les permissions Supabase ») ;
- [ ] l'éprouver : une lecture par le connecteur de lecture passe seule, une
  écriture par lui est REFUSÉE par la base, et une écriture par le
  connecteur d'origine demande votre accord.

### 1.0 ter La fluidité du fil — ✅ RÉGLÉ (17/10/2026)

Les saccades pendant l'élan ont été corrigées sur trois causes lues dans le
code natif (CLAUDE.md, « Les saccades pendant l'ÉLAN du fil »). **Vérifié
par le propriétaire sur son iPhone 16, en build « preview »** : plus de
saccades, les vidéos démarrent quand on s'arrête dessus. Le compteur d'images
perdues a été retiré le même jour, sans avoir été lu.

Ce qui reste, et qui n'est pas urgent :

1. ~~La netteté des photos~~ — **confirmée** par le propriétaire le 17/10 :
   « toujours aussi nettes ».
2. **Si une saccade revient** : les dégradés dessinés par le processeur (le
   voile de chaque photo, et les 7 publications « dégradé » de démonstration
   de la vraie base — que le propriétaire peut aussi décider de supprimer,
   puisque ce sont des données d'essai).

Les deux restes relevés pendant le diagnostic sont **traités le 17/10**
(CLAUDE.md, « Les restes du diagnostic ») : les cinq séparateurs fléchés, la
visionneuse qui montait dix lecteurs — et, trouvé en chemin, la grille du
portfolio qui en créait un par vidéo sans aperçu.

### 1.0 ter L'ouverture visée : janvier 2027 (décidé le 09/11/2026)

Le propriétaire, le 09/11, après avoir lu ce qu'il reste au devis et à la
facture : « on attend, on avance sur Opus, on essaiera une mise en ligne
janvier 2027 ». Pas de bêta avant. D'ici là, tout ce qui se construit reste
en `STATUT = 'essai'`.

Ce que ça demande, en **décembre 2026** au plus tard : le lot « Ouverture »
(versions de test TestFlight et Google Play, rapport de plantage, notifications
push, essai à grande échelle sur une copie de la base, inscription avec
confirmation par e-mail essayée pour de vrai, devis et carnet cachés s'ils ne
sont pas finis), et les gestes qui n'appartiennent qu'à lui : l'éditeur d'Opus
(sa SARL ou non), la boîte `contact@opus-project.com`, les deux réglages
Supabase (confirmation par e-mail, mots de passe compromis), le retrait des
anciennes données de démonstration de la vraie base (5 fiches aux noms
d'entreprises réelles, 2 fausses publicités), Supabase en formule payante
pour les sauvegardes, le contrat de sous-traitance du carnet de clients si le
carnet est ouvert. Le détail : la section suivante, et la conversation du
09/11.

**Ouverture confirmée le 09/11 : réseau social + devis + facture.** Le
propriétaire : « il faudra surtout que toute la sécurité soit parfaite ».
D'où un **lot « Sécurité avant ouverture »**, en décembre, APRÈS les derniers
changements de code (un audit fait trop tôt se refait) :

1. une relecture adverse de TOUTE la base, comme le lot S mais d'un bloc :
   chaque table, chaque droit, chaque fonction `security definer`, le
   stockage, les fonctions Edge ; et les alertes de sécurité de Supabase ;
2. le compte d'administration d'Opus protégé par une double
   authentification (Supabase sait la demander : un code à six chiffres) ;
3. un anti-robot à l'inscription (Supabase sait poser un captcha) et les
   limites de débit de l'authentification relues ;
4. les restes connus : les droits d'ÉCRITURE de table de `anon` sur 25
   tables (la RLS les arrête, un `revoke` les retire), `loadAll` qui avale
   l'échec de `mes_conversations` ;
5. les métadonnées des photos et vidéos envoyées (position GPS du
   téléphone dans les photos d'un chantier chez un client) : vérifier
   qu'elles sont retirées, pour les photos réduites ET pour les vidéos
   envoyées à Cloudinary — NON VÉRIFIÉ au 09/11 ;
6. une sauvegarde de la base RESTAURÉE pour de vrai, une fois ;
7. le paragraphe « Cookies et traceurs » de `legal.js` relu contre ce qui
   aura été ajouté (rapport de plantage, notifications push) : aujourd'hui
   l'application ne pose aucun cookie ni traceur, donc **aucune fenêtre de
   consentement n'est due** ; un outil qui suivrait les gens la rendrait
   obligatoire ;
8. si le budget le permet, un test d'intrusion par un professionnel
   extérieur.

Et ce que le propriétaire peut faire **dès maintenant** : la double
authentification sur ses comptes Supabase, GitHub, Apple, Google et IONOS
— ce sont les clés de toute la maison.

### 1.0 bis Avant d'ouvrir : éprouver Opus comme il sera VRAIMENT utilisé

Décidé avec le propriétaire le 15/10/2026 : « je ne veux pas que le jour où
Opus est lancé avec des utilisateurs, Opus plante ou rame ». **À faire quand
Opus sera terminé et prêt à ouvrir, pas avant** — c'est sa décision, et elle
est juste : mesurer la tenue en charge d'une application qui change encore
chaque semaine, ce serait la mesurer deux fois.

Ce qui plantera ou ramera ce jour-là ne se voit PAS avec 13 comptes et
20 publications. Ça se voit avec mille artisans, des photos lourdes et une
4G faible au fond d'une cave. D'où trois gestes :

1. **Un rapport de plantage.** Aujourd'hui, si Opus plante sur le téléphone
   de quelqu'un, personne ne le sait — ni l'erreur, ni la ligne, ni
   l'appareil. Un outil qui prévient, avec la pile d'appels, avant que la
   personne ait désinstallé. À choisir le moment venu, en vérifiant qu'il
   fonctionne dans une version construite par EAS.
2. **Un essai à grande échelle de la base.** Une COPIE remplie de milliers de
   comptes, de publications, d'annonces et de demandes — jamais la vraie
   base. Puis mesurer que le fil, la loupe, la Place des pros, les Demandes et
   l'administration répondent toujours vite. C'est la leçon du lot 4 en grand :
   « mesurer avec sept éléments ne prouve rien ».
3. **Une version d'essai donnée à quelques artisans d'abord**, par TestFlight,
   en mode production. Ils trouveront ce que ni le propriétaire ni moi
   n'aurons pensé à essayer — et c'est aussi la seule façon de juger la
   fluidité réelle : la version de développement installée le 15/10 fait
   tourner le code en mode développement, nettement plus lent que la vraie
   application.

Et les gestes déjà connus qui tombent au même moment : activer la
confirmation par e-mail (section 31 de `CLAUDE.md`), créer la boîte aux
lettres sur `opus-project.com`, signer le contrat de sous-traitance du
carnet de clients (`EDITEUR.contratSousTraitance`), passer `STATUT` hors de
`'essai'` et faire passer `npm run verifier-legal`.

Et deux de plus, trouvés le 17/10 (`docs/DONNEES-DES-ARTISANS.md`) :

- **le registre des traitements faits POUR le compte des artisans**
  (RGPD art. 30.2) — Opus est sous-traitant du carnet de clients, et la
  dispense des moins de 250 salariés ne joue pas pour un traitement qui
  n'est pas occasionnel. La CNIL publie des modèles ; c'est l'un des trois
  manquements de la sanction MOBIUS du 11/12/2025 ;
- **réécrire `legal.js` sur trois points** avant toute base commune ou
  toute API : « Opus ne vend ni ne loue vos données » (l. 626), « n'est pas
  utilisé pour entraîner de modèle » (l. 754), et la licence limitée à
  l'affichage (l. 397-402, 499-503). Puis apprendre ce nouvel état à
  `verifier-legal`.

### 1.1 Signalement et blocage — ✅ fait

- tables `signalements` et `blocages`, avec RLS ;
- `est_masque()` interrogée par **neuf politiques RLS** : publications,
  commentaires, avis, demandes, réponses aux demandes, annonces entre pros,
  réponses aux annonces, conversations, messages ; plus les trois écritures
  qui sollicitent quelqu'un (devis, rappel, urgence) ;
- le blocage est **symétrique** — un blocage à sens unique laisse celui qu'on
  fuit continuer à lire et à recommencer ;
- personne ne peut LISTER qui l'a bloqué ;
- un bouton de signalement sur : publication, commentaire, profil d'artisan,
  demande de particulier, annonce entre pros ;
- neuf motifs, dont deux propres au bâtiment : **travail dissimulé** et
  **photos volées** ;
- délai d'examen annoncé : **48 heures**, écrit une seule fois dans
  `src/data/moderation.js` pour que l'écran et la réalité ne divergent pas ;
- `npm run verifier-moderation` compare les listes de l'application aux
  contraintes de la base, et contrôle neuf garde-fous.

Y compris sur un **message privé**, depuis la conversation : c'est souvent
là, et pas dans le fil, que commencent les menaces et les arnaques — et c'est
le seul endroit où personne d'autre ne peut le voir.

### 1.2 Suppression de compte — ✅ fait

Profil → Confidentialité et sécurité → « Supprimer mon compte ». Il faut
taper le mot SUPPRIMER : un geste sans retour ne doit pas pouvoir se faire
d'un pouce qui glisse.

En deux temps : `preparer_suppression_compte()` fait le ménage et anonymise,
puis la fonction Edge `compte` vide les fichiers du stockage et ferme le
compte d'authentification — cette dernière étape demande la clé de service,
qui ne doit jamais se trouver dans l'application.

Les avis, commentaires et signalements sont **anonymisés, pas supprimés** :
les effacer ferait remonter la note d'un artisan le jour où un client
mécontent s'en va.

### 1.3 Mentions légales, CGU, confidentialité — ✅ fait (textes à compléter)

Les trois textes vivent dans `src/data/legal.js` et s'affichent depuis
l'application, **y compris avant d'avoir un compte** — on ne peut pas accepter
des conditions qu'on n'a pas pu lire. Une case à cocher, jamais pré-cochée, à
l'inscription ; la VERSION acceptée est consignée dans `users.cgu_version`.

La politique de confidentialité dit explicitement ce qui part chez
**Anthropic** quand on appuie sur « Améliorer avec l'IA », et pourquoi il n'y
a **aucun bandeau de cookies** : une application mobile n'en utilise pas, et
le seul élément gardé sur le téléphone est le jeton de connexion, strictement
nécessaire.

### 1.4 Export des données (RGPD, articles 15 et 20) — ✅ fait

Profil → Confidentialité et sécurité → « Récupérer mes données ». Renvoie du
JSON, partagé via le partage du système, pour que la personne l'envoie où
elle veut.

---

## 1 bis. Finir la PREMIÈRE BRIQUE : le réseau social et le profil pro

Relevé fait le 29/09/2026, en lisant le code, à la demande du propriétaire :
« que reste-t-il pour que la première brique soit terminée et optimisée ? »

Les fonctionnalités, elles, sont là. Ce qui suit n'invente rien de nouveau :
c'est ce qui manque pour que l'existant tienne debout devant de vrais
utilisateurs. **Par ordre d'importance réelle, pas de difficulté.**

### A. Ce qui cassera dès qu'il y aura du monde

**A1 — ✅ FAIT le 29/09/2026.** Le fil se charge par pages de 20, par
CURSEUR (« ce qui est plus ancien que telle date ») et non par numéro de
page : entre deux pages quelqu'un publie, et un numéro de page ferait revoir
une publication ou en sauter une. Vérifié sur la vraie base en rejouant trois
pages : 13 publications, 13 paginées, 13 distinctes, 0 oubliée.

Les commentaires ne sont plus chargés d'avance du tout — ils arrivent quand
on les ouvre. Le nombre affiché vient de `posts.comments_count`, tenu par un
trigger (comme `likes_count`). Et « tirer pour rafraîchir » existe enfin.

**A1 est maintenant COMPLET (29/09/2026).** Les profils ne partent plus
avec `select('*')` : la liste des colonnes est explicite, **sans `bio` ni
`portfolio`** — les deux colonnes lourdes, qui ne servent que sur la page
d'un artisan et arrivent avec `chargerProfilPro()`.

Et les AVIS ne sont plus chargés du tout au démarrage. Ils l'étaient pour
tous les artisans, uniquement pour afficher une moyenne dans les listes.
La note vient désormais de `avis_count` / `note_delais` / `note_qualite` /
`note_tarif`, tenus par un trigger — vérifié sur la vraie base : les
compteurs correspondent exactement aux avis réels.

Plus aucun chargement non borné au démarrage.

~~**A1 — `loadAll()` télécharge TOUTE la base à chaque ouverture.**~~
Quinze requêtes en parallèle (`src/lib/api.js`), et **une seule `.limit()`
dans tout le fichier**. Toutes les publications, tous les commentaires, tous
les profils, toutes les demandes, tous les avis, à chaque lancement.

Avec 13 publications c'est instantané. Avec 5 000, c'est plusieurs mégaoctets
téléchargés avant que le premier écran s'affiche — sur un téléphone, en 4G,
sur un chantier. C'est LE point qui décidera si l'application est utilisable
ou non le jour où elle marche.

Ce que ça demande :
- le fil par pages de 20 (`.range()`), avec chargement à la fin du défilement ;
- les commentaires d'une publication chargés **à l'ouverture** des
  commentaires, pas tous d'avance ;
- les messages chargés **par conversation**, pas tous d'un coup ;
- les profils chargés à la demande plutôt qu'en bloc.

**A2 — ✅ FAIT le 29/09/2026.** Mesuré sur une photo de 12 Mpx réaliste
(4032 × 3024, avec du grain — un aplat uni donnerait un chiffre flatteur qui
ne veut rien dire) : **2,65 Mo → 232 Ko, soit 91,5 % de moins.** Une
publication de six photos passe de **15,9 Mo à 1,36 Mo**.

`reduireImage()` dans `src/lib/media.js` ramène à 1600 px de large (512 pour
un avatar) avant l'envoi, avec deux garde-fous : on ne touche pas à un
fichier de moins de 200 Ko — recompresser une petite image l'abîme sans rien
gagner — et si la réduction échoue on envoie l'original plutôt que de faire
échouer la publication.

Et `expo-image` remplace l'`Image` de React Native partout (photos, avatars,
bannières) : cache disque, donc redescendre dans le fil ne retélécharge plus
rien.

~~**A2 — les photos partent et reviennent en pleine résolution.**~~
`expo-image-picker` est réglé sur `quality: 0.8`, mais **sans limite de
dimension** : une photo d'iPhone fait 3 à 4 Mo. Une publication de six photos
= une vingtaine de mégaoctets à l'envoi, et autant à chaque lecture par
quelqu'un d'autre.

La solution ne coûte rien et tient dans Expo Go (paquets Expo officiels,
vérifiés à jour le 29/09/2026) :
- **`expo-image-manipulator`** (57.0.20) — redimensionner à 1600 px de large
  AVANT l'envoi. Une photo passe de 3,5 Mo à environ 400 Ko, sans différence
  visible sur un téléphone ;
- **`expo-image`** (57.0.5) — remplace `Image` de React Native et apporte le
  cache disque. Aujourd'hui, redescendre dans le fil retélécharge tout.

(Les transformations d'image de Supabase feraient la même chose côté serveur,
mais elles sont réservées aux offres payantes. Redimensionner sur le
téléphone est gratuit, et fait gagner aussi sur l'envoi.)

### B. Ce qui manque pour que ça se comporte comme une vraie application

**B1 — ✅ FAIT le 29/09/2026.** Prouvé de bout en bout avec un compte
jetable : abonnement `SUBSCRIBED`, ligne insérée APRÈS l'abonnement, reçue
en **301 ms**. Compte supprimé après l'essai.

Piège à ne pas redécouvrir : une table absente de la publication
`supabase_realtime` ne diffuse rien, et l'abonnement **ne renvoie aucune
erreur** — il se connecte et attend indéfiniment. `messages` et
`notifications` y sont inscrites (schema.sql, section 15).

**B2 — ✅ FAIT le 29/09/2026.** Pastille orange sur la conversation, point
sur l'onglet Messages, et les messages reçus passent en lus à l'ouverture.

`marquer_lus()` ne touche QUE la colonne `lu`, QUE sur les messages reçus,
et QUE dans une conversation dont l'appelant est participant. Pas de
politique `update` sur `messages`, et il ne doit pas y en avoir : elle
permettrait au destinataire de récrire le TEXTE du message reçu. Vérifié :
la tentative de récriture échoue.

**B3 — ✅ FAIT le 29/09/2026**, en même temps que la pagination.

**B4 — ✅ FAIT le 30/09/2026 : un squelette, pas un rond qui tourne.**
`src/components/Squelette.js` montre la FORME de ce qui arrive — le fil,
ses cartes, ses avatars — au lieu d'un rond au milieu d'un écran vide. Un
rond dit « attends » ; il ne dit pas « attends QUOI ».

Les blocs gardent les angles vifs (ce sont des cartes, donc de la
structure), seuls les avatars sont ronds. Le battement va de 0,45 à 1 en
une seconde, et passe par `useNativeDriver` : il continue donc pendant que
le fil JavaScript est occupé à charger, ce qui est précisément le moment.

Vérifié au navigateur, en retenant le chargement quatre secondes :
28 blocs dessinés, et l'opacité relevée trois fois à 600 ms d'intervalle —
0,45 → 0,84 → 0,92.

**B5 — ✅ FAIT le 30/09/2026.** Le point orange de la cloche ne tombait
qu'en ouvrant les notifications UNE PAR UNE : après une semaine d'absence,
il fallait toucher vingt lignes pour faire disparaître une pastille, alors
qu'on voulait juste dire « j'ai vu ». La plupart des gens renoncent, et la
pastille finit par ne plus rien vouloir dire.

L'écran se met à jour tout de suite et la base suit : si l'écriture
échoue, les notifications repassent non lues au prochain chargement — on
n'a rien perdu. Éprouvé sur la vraie base avec un compte jetable : trois
notifications, une ouverte à la main, puis le bouton — 3 sur 3 lues, et
zéro notification d'autrui visible.

**B8 — ✅ FAIT le 29/09/2026 : écrire dans un champ était impossible.**
219 ms par lettre dans l'assistant IA, mesuré au navigateur avec le
processeur bridé six fois. Deux causes : l'état de saisie vivait dans
`OpusApp` (chaque lettre re-rendait tous les écrans), et un écran entier se
re-rendait pour une lettre. Un champ de recherche est désormais un
composant avec son texte à lui, et le filtrage part quand la frappe retombe
(`src/lib/frappe.js`). 219 → 26 ms, 74 → 21, 93 → 29.

**B7 — ✅ FAIT le 29/09/2026 : un échec s'affichait avec une coche verte.**
Le bandeau du haut servait à tout, pendant trois secondes, avec la même
icône. « Enregistrement impossible : … » se lisait donc comme une réussite,
et le motif technique — la seule chose utile — disparaissait avant d'avoir
été lu. Les erreurs sont désormais ROUGES, avec un triangle, sur autant de
lignes qu'il faut, et restent neuf secondes. Trente-trois appels convertis.

**B6 — ✅ FAIT le 29/09/2026 : l'application se figeait au démarrage.**
Constaté sur iPhone — « le clic marche mais plus rien ne défile », quelques
secondes, puis tout revient. Les deux listes montaient dix éléments d'un
coup (valeur par défaut de `initialNumToRender`) : dans le fil vidéo, dix
lecteurs qui se mettaient à télécharger ensemble. Réglé à 1 (vidéo) et 2
(fil classique), avec `windowSize` 3 et 5. Et le carrousel ne monte plus que
la photo affichée et ses voisines, au lieu des six.
Mesuré au navigateur : 342 nœuds et 5,8 écrans de contenu montés → 206 nœuds
et 3,2 écrans. L'effet réel, lui, ne se juge que sur le téléphone.

### C. Ce qui manque au PROFIL PRO pour être complet

**C1, C2, C3 — ✅ FAITS le 29/09/2026**, en une seule migration
(section 17 de `supabase/schema.sql`).

- **RGE** : quatre colonnes de plus (`rge_declare`, `rge_numero`,
  `rge_expire`, `rge_url`) pour ce que l'artisan DÉCLARE, et l'ancienne
  `rge` pour ce que vous avez CONTRÔLÉ. Trois états sur la fiche —
  certifié / déclarée en cours de vérification / non communiquée — et le
  troisième reste **gris, jamais rouge** : un carreleur n'a aucune raison
  d'être RGE.
- **Téléphone** : `professional_profiles.telephone`, public et appelable
  d'un geste depuis la fiche. À ne pas confondre avec
  `users.telephone`, celui d'un particulier, qui lui n'est lisible par
  personne (voir plus bas).
- **Zone d'intervention** : `zone_km`, de 1 à 300 km, pour les chantiers
  ordinaires — `rayon_km` ne valait que pour le SOS. Depuis le 30/09/2026,
  elle se **voit** : une carte au niveau de la commune avec le cercle du
  rayon, en lecture sur la fiche et au curseur dans « Modifier mon profil »
  (`src/components/CarteZone.js`). Le zoom est plafonné exprès — une carte
  qu'on agrandit finirait par montrer l'adresse du domicile.
- **En plus** : les **spécialités** (texte libre, douze au maximum). C'est
  ce qu'on tape dans une recherche — « enduit à la chaux », « douche à
  l'italienne » — alors que `metiers` est une liste fermée de douze
  entrées. La recherche de « Découvrir » les lit, et passe désormais par
  le même moteur que la Place des pros (accents et synonymes de chantier).

**Deux failles corrigées au passage** (elles n'étaient pas dans ce relevé) :

1. Un client modifié pouvait **se décerner le badge vérifié** en écrivant
   lui-même `kbis_valide = true, assurance_valide = true`. Verrouillé par
   le déclencheur `tient_le_profil_pro()`.
2. **L'e-mail, le téléphone et les coordonnées GPS de chacun étaient
   lisibles par n'importe qui** avec la clé publiable — onze comptes, cinq
   adresses, deux numéros. Une politique RLS filtre des lignes, pas des
   colonnes. Fermé par des droits de colonne (section 18), et sa propre
   fiche se lit maintenant par `mon_compte()`.

**C4 — ✅ FAIT le 30/09/2026.** « Ouvert jusqu'à 18 h » change le fait
d'appeler ou non, maintenant.

**Deux plages par jour**, et c'est le point qui compte : un artisan ferme
entre midi et deux. Une seule plage dirait « ouvert de 8 h à 18 h » à
quelqu'un qui appelle à 12 h 30 et tombera sur un répondeur — c'est pire
que pas d'horaires du tout. À 12 h 30, la fiche dit donc « Fermé · rouvre
à 14 h », pas « ouvre demain ».

La fiche affiche UNE phrase, et la semaine se déplie si on la demande :
personne ne lit sept lignes au moment où il tient son téléphone. Les jours
identiques sont regroupés — « Lundi au jeudi », comme sur une vitrine.

`horaires` à null veut dire « non renseigné », et ce n'est PAS « fermé » :
l'écran n'affiche alors rien du tout.

La base refuse ce qui ne veut rien dire (section 19 de `schema.sql`) :
neuf cas éprouvés sur PostgreSQL 16, dont « 25:00 », « ferme avant
d'ouvrir » et « trois plages dans la journée ».
`npm run verifier-horaires` couvre 38 cas côté application.

### D. Finitions visibles

- **`· 0 km`** — ✅ **FAIT le 30/09/2026.** `libelleDistance()` dans
  `src/lib/adresse.js` : moins d'un kilomètre → « dans votre commune » ;
  moins de dix → au demi-kilomètre près, parce que 3 et 7 km ne se décident
  pas pareil ; au-delà → au kilomètre entier. Distance inconnue → on
  n'affiche rien, plutôt qu'un tiret qui ferait croire à une panne.
  Douze cas contrôlés par `npm run verifier-adresse`.
- **Modifier son texte** — ✅ **FAIT le 30/09/2026.** Un commentaire se
  corrige sur place, dans la bulle ; une publication depuis « Mes
  publications ». Le TEXTE seulement : changer la photo d'une publication
  que des gens ont déjà aimée en ferait autre chose.

  La mention « · modifié » vient de la BASE (`modifie_le`), jamais de
  l'application : on ne peut donc pas récrire un commentaire en faisant
  croire qu'il n'a pas bougé.

  **Une faille a été trouvée en chemin**, et c'est la vraie raison d'être
  de cette section. La règle d'écriture était « chacun les siennes »,
  toutes colonnes confondues. Vérifié sur PostgreSQL 16 : un auteur
  pouvait s'écrire `likes_count = 9999` et surtout `created_at = now() +
  10 ans`. Le fil étant trié par date décroissante, cette publication
  serait restée **en tête du fil de tout le monde, pour toujours** — et la
  pagination par curseur n'aurait jamais atteint la suivante.
  Fermé par le déclencheur `tient_le_texte()` (section 20 de
  `schema.sql`), éprouvé sur la vraie base.
- **Accessibilité** — ✅ **FAIT le 30/09/2026.** Les 90 boutons du projet
  ont été relus : aucun n'est plus muet. Les six composants partagés
  (`BtnMain`, `BtnOutline`, `BtnMini`, `Chip`, `ChipFollow`, `IconBtn`)
  déduisent leur étiquette de leur texte, donc les écrans n'ont rien à
  écrire — sauf pour les boutons SANS texte, et c'est justement là que ça
  compte : le cœur, la croix, les flèches, les trois onglets sans libellé.

  L'état ne se met pas dans l'étiquette mais dans `aria-selected` /
  `aria-disabled` / `aria-expanded` : un lecteur d'écran annonce
  « sélectionné » lui-même, dans la langue du téléphone. Forme `aria-*` et
  non `accessibilityState` parce que la version web ne traduit pas la
  seconde : avec celle-ci, l'état se RELÈVE au navigateur, donc il se
  vérifie.

  `npm run verifier-acces` refuse désormais tout bouton sans texte ni
  étiquette. Relevé au navigateur sur le fil : 40 éléments interactifs,
  0 sans nom.

  Ce qui n'a PAS été vérifié : VoiceOver lui-même. Le relevé des attributs
  dit ce qui SERAIT annoncé, pas comment ça s'entend.

### L'ordre que je recommande

1. **A2** (photos redimensionnées) — une demi-journée, effet immédiat et
   visible dès le premier essai sur téléphone.
2. **A1** (pagination) — le vrai chantier, mais il devient beaucoup plus
   coûteux à faire plus tard.
3. **B1 + B2** (temps réel et messages lus) — c'est ce qui fait passer la
   messagerie de « maquette » à « ça marche ».
4. **C1** (RGE) — le plus rentable des quatre points profil : la moitié est
   déjà en base.
5. **B3, B4, D** — finitions, à faire au fil de l'eau.

---

## 1 ter. L'audit « waouh » du 01/10/2026 — `docs/AUDIT-WAOUH.md`

Toute l'application a été parcourue au navigateur, écran par écran
(45 captures), mesurée, puis relue par onze lectures indépendantes :
**109 constats**. Le rapport complet et les huit lots sont dans
`docs/AUDIT-WAOUH.md`.

**Le lot 1 — le socle du toucher — est FAIT** (état pressé sur toute
l'application, doctrine haptique, échelle de mouvement dans `theme.js`,
`npm run verifier-retour`).

**Le plus grave n'est pas esthétique, et il passe avant le reste :** une
demande de devis, de rappel ou d'urgence est insérée dans la base et n'est
**jamais relue ni notifiée**, alors que l'application affiche « X est
prévenu ». C'est le lot 2.

---

## 1 quater. La refonte « recherche et divertissement » — en cours

Décidée avec le propriétaire le 05/10/2026, après le constat qui ouvre tout :
**le fil n'avait aucun filtre.** Six lots, dans cet ordre, et l'ordre n'est
pas négociable — chacun pose le socle du suivant.

| | lot | état |
|---|---|---|
| **A** | Le LIEU d'une publication (section 32) | ✅ 05/10/2026 |
| **B** | La loupe : un filtre DUR, tenu par la base (section 33) | ✅ 05/10/2026 |
| **C** | « C'est un conseil » : une étiquette, pas un format (section 34) | ✅ 05/10/2026 |
| **D** | Les vues : un signal, et quelqu'un qui le LIT (section 35) | ✅ 05/10/2026 |
| **E** | Le chantier : coudre les publications (section 36) | ✅ 06/10/2026 |
| **F** | Les concours | **après immatriculation** |
| **G** | La cloche : une notification est une ADRESSE (section 37) | ✅ 07/10/2026, **vérifié sur l'iPhone** |
| **H** | Le socle de l'agent : qui appelle l'IA, et on le note (section 38) | ✅ 07/10/2026 |
| **I** | Le récit du chantier, écrit par l'agent (section 39) | ✅ 07/10/2026 |
| **J** | Nommer son agent : proposer trois fois, puis se taire (section 40) | ✅ 07/10/2026 |
| **J bis** | « Ce que votre agent sait faire », et le contrôle qui oblige à la tenir | ✅ 07/10/2026 |
| **portes** | Les fonctions de déclencheur ne sont plus appelables (section 43) | ✅ 11/10/2026 |
| **sortie** | `for all` laissait supprimer sa ligne `users` : raccourci fermé (section 18.2) | ✅ 11/10/2026 |
| **1 — Clients** | Le carnet de clients, module 1 du logiciel de gestion (section 41) | ✅ 11/10/2026 |
| **le clavier** | Il recouvrait les champs du bas de DIX-SEPT conteneurs ; un seul les gérait (`src/lib/clavier.js`) | ✅ 11/10/2026 — **vérifié sur l'iPhone** |
| **l'adresse d'un client** | Elle se propose, et un appui remplit la rue, le code postal et la ville | ✅ 11/10/2026 |

Le lot **G** n'était pas prévu : il vient de trois défauts que le
propriétaire a trouvés en se servant de la cloche. Il a fallu **trois
tentatives** pour le « ça ne me dirige pas sur le post », et la troisième a
tranché en supprimant le problème au lieu de le rattraper — une publication
visée s'ouvre désormais seule sur sa page (`PublicationScreen.js`).

Le lot **H** n'était pas prévu non plus, et il était pourtant la condition
de tout ce qui suit : la fonction Edge `ai` **n'a jamais regardé qui
l'appelait**. N'importe qui détenant la clé publiable — c'est-à-dire
n'importe qui ayant l'application — pouvait faire payer des appels Anthropic
au propriétaire. La porte est fermée, chaque appel entre au journal d'audit
du §21, une limite quotidienne est tenue par la base, et **l'artisan lit ce
journal** dans « Confidentialité et sécurité → Mon agent ».

Le lot **J** vient d'une demande du propriétaire sur la fenêtre de
présentation de l'agent : « il puisse dire plus tard, mais il faut que de
temps en temps elle lui re propose pour pas qu'il ne saute cette étape ».
Les deux moitiés tirent en sens inverse — et c'est un compteur en base,
borné à trois, qui les tient. Il a aussi fait apparaître un trou du lot H :
**l'export RGPD de la vraie base ne contenait pas le journal de l'agent**,
la migration ayant emporté la table mais pas `mes_donnees()`. Corrigé le
jour même.

**Ce que le lot E laisse ouvert, et qui est le but** : la place du récit
écrit par l'IA est posée sur la page du chantier, vide, et visible du seul
artisan. Le socle qu'elle attendait — journal d'audit et identité de
l'appelant — **existe depuis le lot H**. C'est donc le prochain lot (I),
avant les gabarits.

**Et le rangement des anciennes publications** : les seize déjà en base
n'appartiennent à aucun chantier, et personne ne peut deviner lesquelles
vont ensemble. Le verrou de la section 20.1 laisse désormais passer
`chantier_id`, donc l'écran est possible ; il reste à l'écrire.

**Le lot F ne se construit pas avant.** Le propriétaire l'a posé lui-même :
« bien sûr pour les jeux Opus sera immatriculé avant de lancer ces
choses-là ». Un jeu-concours engage juridiquement celui qui l'organise, et
`src/data/legal.js` porte `STATUT = 'essai'` — voir le §1.0 ci-dessus.

### Et après : le MONTAGE, avec des gabarits

Demandé par le propriétaire, et **gardé pour plus tard, volontairement** —
c'est écrit ici pour que ça ne se perde pas entre deux sessions :

> « Je ne veux pas concurrencer CapCut. Je veux que les artisans puissent
> poster des vidéos qui mettent en avant leur travail et qui donnent envie
> au particulier de les regarder — un système de montage photo ou vidéo très
> simple à utiliser. Si il faut intégrer une API existante on peut le faire. »

Puis, en tranchant la forme :

> « On laissera le choix de créer seuls nos posts, et on proposera pour le
> moment **3 vidéos, 3 montages avant/après et 3 posts** avec un beau design
> — et l'artisan a juste à remplir avec sa vidéo ou son texte, et c'est prêt
> à poster. »

**Neuf gabarits, et le libre reste libre.** C'est le point à ne pas
réinterpréter : un gabarit ne REMPLACE pas la publication ordinaire, il
s'ajoute à côté. Qui veut poser sa photo et écrire deux lignes continue
exactement comme aujourd'hui.

#### Ce qu'on a DÉJÀ, et qui rend ce lot beaucoup plus petit qu'il n'en a l'air

Vérifié dans le code le 05/10/2026, avant d'en parler :

| | état |
|---|---|
| le format vertical 9:16 | **déjà exact** — 720 × 1280 dans `cloudinary-adresses.js`, c'est celui de TikTok |
| coller les clips bout à bout | **déjà fait** (`fl_splice`, `urlMontage`) |
| poser une musique par-dessus | **déjà fait** (`ac_none` + `l_audio:`) |
| la vignette de couverture | **déjà fait**, mais prise à la 2ᵉ seconde, au hasard |
| du texte incrusté dans l'image | Cloudinary sait le faire (`l_text:`), **pas branché, pas essayé** |
| des sous-titres automatiques | demanderait une API de transcription — **la seule vraie nouveauté** |

> **L'API qu'il nous faut, on l'a déjà.** Ce qui manque n'est pas de la
> technique : c'est du RYTHME (un clip peut faire 20 s, le rythme
> d'Instagram est de 1,5 à 3 s par plan), du TEXTE à l'écran (la moitié des
> gens regardent sans le son), et une COUVERTURE choisie plutôt que tirée au
> hasard.

#### Et la raison du gabarit, qui est tout le lot

> **Une timeline, c'est du travail.** Personne n'ouvre une timeline ; tout
> le monde choisit un modèle. **Un gabarit, c'est un montage DÉJÀ FAIT dont
> il ne reste que les trous à remplir** — trois clips, trois coupes calées,
> trois titres incrustés, une musique, une couverture. L'artisan ne monte
> rien, il remplit.

**Ce qui est ÉCARTÉ pour l'instant, et pourquoi :** les sous-titres
automatiques. Ils coûtent une API payante à la minute de vidéo, pour un
bénéfice qui ne se verra que le jour où il y aura du monde. À reprendre
quand il y aura du monde, pas avant.

**Et le piège à ne pas redécouvrir :** une dépendance native imposerait un
*development build*, donc la sortie d'Expo Go — aujourd'hui le seul moyen
d'essai du propriétaire. Les gabarits se construisent en calcul d'adresses
Cloudinary, **sans aucune dépendance nouvelle**, comme la carte (`tuiles.js`)
et le calendrier (`Calendrier.js`) avant eux.

---

## 2. Important — la plateforme ne tient pas à l'échelle sans ça

### 2.0 Le référentiel des métiers — ✅ FAIT le 30/09/2026

> **Le gros du chantier est construit.** Le rapport complet — ce qui a été
> fait, les fichiers, les tables, les dix tests du §20, et ce qui reste —
> est dans **`docs/RAPPORT-METIERS.md`**.
>
> En deux lignes : une seule source (`src/data/catalogue-metiers.js`,
> 15 catégories · 92 métiers · 124 spécialités), le SQL engendré depuis
> elle, un sélecteur unique qui remplace les neuf grilles de puces, et les
> 26 lignes de la vraie base migrées vers les clés sans en perdre une.
>
> **Ce qui reste** : les spécialités proposées selon les métiers choisis,
> les pièces justificatives par catégorie (un avocat n'a pas d'assurance
> décennale), et l'administration du référentiel — qui est le 2.1
> ci-dessous.
>
> Ce qui suit est l'audit d'avant, conservé parce qu'il explique les
> décisions.

#### L'audit d'origine — demandé le 29/09/2026

> **À faire juste après la première brique, et AVANT toute fonctionnalité
> nouvelle qui demande un métier** (appels d'offres, publicité ciblée,
> recherche de partenaire, disponibilités). Chaque écran construit d'ici là
> avec l'ancienne liste sera un écran à refaire.

#### Ce qui est demandé

Une **source de vérité unique** pour les métiers, un **sélecteur avec champ
de recherche** à la place des grilles de cases, et un référentiel qui couvre
**tout l'écosystème du bâtiment** — pas seulement les artisans de chantier :
architectes, bureaux d'études, géomètres, diagnostiqueurs, experts, avocats
spécialisés, courtiers, consultants. Avec des **catégories** pour organiser,
des **synonymes** pour la recherche, et des **spécialités rattachées à un
métier**.

Le document complet du propriétaire est le message du 29/09/2026 ; ce qui
suit est l'audit que j'en ai fait, à relire avant de commencer.

#### Ce qui existe déjà, et qu'il ne faut pas refaire

**La limite de 4 métiers est DÉJÀ tenue, et des deux côtés.**

- `ChoixMetiers.js` : `MAX_METIERS = 4`, compteur « 2 sur 4 », le cinquième
  n'est pas cliquable.
- La base : `pro_metiers_check` impose `cardinality(metiers) between 1 and 4`.
  Une tentative par l'API échoue — le TEST 10 demandé passe déjà.

**Le métier principal existe déjà** : c'est le premier de la liste, et le
déclencheur `tient_les_metiers()` recopie `metiers[1]` dans `metier` pour que
tout le code existant continue de lire une seule valeur.

**Les métiers d'un profil vérifié sont figés**, et une demande de
modification passe par la table `metier_demandes`, tranchée par un humain.

#### Ce qu'il y a vraiment à faire

1. **Le référentiel.** Aujourd'hui : `METIERS`, douze chaînes de caractères
   dans `src/data/demo.js`, et la même liste **recopiée en dur dans la
   contrainte `pro_metiers_check`**. Deux endroits à tenir d'accord, et
   personne ne s'en souvient. C'est le cœur du travail.
2. **Le sélecteur avec recherche**, en remplacement des grilles de puces.
3. **Les spécialités rattachées à un métier** (voir la décision n° 1
   ci-dessous).
4. **Remplacer la liste dans les douze fichiers qui l'utilisent** :
   `AuthScreen`, `ProfilEditScreen`, `CreerScreen`, `DecouvrirScreen`,
   `PlaceProScreen`, `DemandesScreen`, `SosScreen`, `QuoteModal`,
   `ChoixMetiers`, `OpusApp`, `demo.js`, `urgences.js`.

#### TROIS DÉCISIONS À PRENDRE AVANT DE CODER

Je ne les tranche pas seul : chacune change beaucoup de choses.

**Décision 1 — les spécialités.** J'ai ajouté le 29/09/2026 un champ
`specialites` en **texte libre** (douze au maximum), précisément pour que
« enduit à la chaux » rende trouvable. Le document, lui, veut des spécialités
**rattachées à un métier** et choisies dans une liste.

Les deux ont leur raison. Une liste garantit que deux artisans qui font la
même chose emploient le même mot — c'est ce qui fait marcher une recherche. Le
texte libre laisse dire ce qu'aucune liste n'avait prévu, et c'est souvent ce
qui distingue un artisan.

*Ce que je proposerai* : garder les deux. Les spécialités du référentiel
d'abord, proposées selon les métiers choisis ; et la possibilité d'en écrire
une qui n'y est pas, qui rejoint alors une file d'attente pour être ajoutée au
référentiel. Personne n'est bloqué, et le référentiel s'enrichit de l'usage
réel au lieu d'être deviné.

**Décision 2 — tableau ou tables.** Le document propose `professional_trades`
et `professional_specialties`, deux tables de liaison. Aujourd'hui c'est
`metiers text[]`, avec un index GIN.

Passer aux tables, c'est réécrire les règles RLS, les index, la recherche, le
tri des demandes et de la Place des pros. Le tableau ne gêne que le jour où un
métier portera des données propres (une certification par métier, par
exemple).

*Ce que je proposerai* : garder `metiers text[]` pour le rattachement, mais
sortir le **catalogue** dans une vraie table `metiers_catalogue` (avec
catégorie, synonymes, `actif`, `ordre`). La contrainte `pro_metiers_check`
cesse alors de recopier les douze noms : elle vérifie que chaque valeur existe
dans le catalogue et est active. Une seule source de vérité, et la migration
se limite à créer une table.

**Décision 3 — qui peut s'inscrire.** Ouvrir le référentiel aux avocats, aux
courtiers, aux experts-comptables change ce qu'Opus est. Aujourd'hui, la
vérification repose sur le **Kbis** et l'**assurance décennale** : un avocat
n'a pas d'assurance décennale, et le badge « vérifié » ne veut plus rien dire
pour lui.

*Ce que je proposerai* : des **pièces justificatives par catégorie** — Kbis +
décennale pour les métiers de chantier, inscription à l'Ordre pour un
architecte, barreau pour un avocat, ORIAS pour un courtier. Sinon, ou bien on
laisse entrer des professions sans les vérifier, ou bien on affiche « non
vérifié » à des gens parfaitement en règle.

#### Le bon moment, et pourquoi

**Maintenant la migration est gratuite** : six fiches professionnelles, sept
valeurs de métier en tout, toutes dans les douze actuelles. Vérifié sur la
vraie base le 29/09/2026. Dans six mois avec deux cents artisans, ce sera un
chantier à part entière.

Mais **après la première brique** : il reste les horaires d'ouverture, les
squelettes de chargement, et surtout zéro `accessibilityLabel` dans tout le
projet. Le référentiel des métiers est une amélioration ; l'accessibilité est
un manque.

Et le §18 du document — l'administration du référentiel — est exactement le
**back-office du 2.1** ci-dessous. Les deux se construisent ensemble : une
liste des métiers à ajouter ou désactiver, à côté des Kbis à valider.

### 2.1 Un back-office — lot 1 ✅ FAIT le 03/10/2026

Avant, valider un Kbis ou trancher un signalement se faisait **à la main,
dans l'éditeur SQL de Supabase**. Deux files sont désormais dans
l'application : Profil → **Administration**.

**Ce qui a décidé de l'ordre**, relevé sur la vraie base le 02/10 :
un signalement du **29/09** était encore au statut `nouveau` quatre jours
après, alors que l'application promet « un examen sous 48 heures ». Et
`kbis_url` était vide sur les six fiches — la chaîne envoi → contrôle →
badge n'avait **jamais** tourné une seule fois.

**Ce qui est en place** (section 25 de `schema.sql`, `AdminScreen.js`) :

- `administrateurs` + `est_admin()`, et **aucune politique d'écriture** : un
  administrateur ne peut pas en nommer un autre, la seule entrée est
  l'éditeur SQL ;
- `journal_admin`, qui garde l'avant et l'après de chaque décision et que
  **personne ne peut écrire, modifier ni effacer** — seules les fonctions de
  la base y écrivent. Un acte s'anonymise quand son auteur part ;
- vérifier / refuser un professionnel (motif obligatoire pour un refus),
  trancher un signalement, le tout avec notification à l'intéressé ;
- les documents privés s'ouvrent par une adresse signée **cinq minutes** ;
- `npm run verifier-backoffice` tient les vingt-sept garde-fous, dont celui
  qui compare les actions insérées à la contrainte `check`.

> ⚠️ **On ne vérifie pas sa propre fiche.** La base refuse, et c'est voulu —
> un badge atteste qu'un humain a regardé les documents de quelqu'un
> d'AUTRE. L'écran l'explique au lieu de laisser tomber sur une erreur.

### 2.1 bis Le back-office — lot 2 ✅ FAIT le 04/10/2026

**Les pièces justificatives par catégorie** (décision 3 du 30/09). Il y a
toujours DEUX pièces — aucun changement de schéma —, mais leur NATURE suit
le métier : existence légale (Kbis **ou avis SIRENE**, qu'un
micro-entrepreneur n'avait nulle part) et couverture (**décennale** pour qui
construit, **RC professionnelle** pour qui conseille). Un avocat pouvait
sinon n'obtenir le badge jamais. Les CGU, qui promettaient « un Kbis et une
décennale », ont été corrigées en même temps.

**La troisième file du back-office** : demandes de changement de métier, et
spécialités proposées. Accepter une demande **applique vraiment** les
métiers — l'artisan vérifié ne peut pas le faire lui-même, c'est la raison
d'être de cette table, qui n'était relue par personne depuis le début.

`npm run verifier-pieces` (22 garde-fous) et `verifier-backoffice` tiennent
l'ensemble.

**Ce qui reste — lot 3 :**

1. ⚠️ **Désactiver un métier (§18) demande une DÉCISION avant du code.**
   La fonction a été écrite puis retirée : **rien, dans `src/`, ne lit
   `metiers_catalogue.actif`** — le sélecteur filtre le FICHIER
   `src/data/catalogue-metiers.js`. Un bouton « désactiver » aurait
   parfaitement marché en base et n'aurait rien changé à l'écran. Il faut
   trancher où vit la vérité : dans le fichier (désactiver = changement de
   code, cohérent avec « une seule source ») ou dans la base (le sélecteur
   doit alors la charger au démarrage, et ne marche plus hors ligne). Détail
   en section 27.4 de `schema.sql` ;
2. **Un emplacement d'envoi pour les pièces complémentaires** (ORIAS,
   COFRAC, Ordre des architectes, certification amiante). Elles sont
   déclarées et rappelées à l'administration, mais sans endroit où les
   déposer. À construire le jour où quelqu'un de ces métiers s'inscrit —
   pas avant : un emplacement que personne ne remplit est le défaut que ce
   projet traque depuis le 01/10 ;
3. **Faire confirmer ces exigences** avant l'ouverture au public. Elles
   correspondent à des obligations réelles de ces professions, mais une
   exigence inventée écarterait des artisans légitimes.

### 2.1 ter Les pièces jointes en messagerie — ✅ FAIT le 04/10/2026

Votre idée du 01/10, et c'était bien le vrai besoin derrière l'e-mail de
contact : **recevoir un plan, un devis signé, une attestation.** Un trombone
à gauche du champ de saisie, un aperçu de ce qui va partir, et une bulle
qu'on touche pour ouvrir le fichier.

**Ce qui est tenu par la base, et pas par l'écran :**

- l'espace `pieces-jointes` est **privé** et borné à 10 Mo ;
- deux politiques seulement, LECTURE et ENVOI, et chacune pose les **trois**
  questions : est-ce mon dossier, est-ce ma conversation, et n'y a-t-il pas
  de blocage entre nous. En oublier une ouvrirait les devis de tout le
  monde ;
- **aucune politique de modification ni de suppression** : une pièce
  envoyée ne se retire pas, exactement comme un commentaire auquel on a
  répondu ne se récrit plus. Ce qui engage quelqu'un d'autre se ferme ;
- `messages_contenu_check` accepte un message **sans texte** dès qu'il porte
  une pièce — et refuse une bulle entièrement vide, ce que rien n'empêchait
  jusqu'ici.

**Un défaut a été trouvé en l'essayant pour de vrai, et il était grave.**
L'extension du fichier était lue dans son ADRESSE. Au navigateur, cette
adresse est un `blob:` sans aucun point, et l'extension est alors devenue
l'adresse entière. Le fichier s'est rangé deux niveaux de dossier trop bas,
et le ménage de compte — qui descend trois niveaux — ne l'a plus trouvé.

Mesuré sur votre base : le compte d'essai supprimé, son message effacé, la
réponse disait `"pieces-jointes","retires":0` **sans erreur**… et le fichier
était toujours là. Un trou RGPD que rien ne signalait. L'extension se lit
désormais dans le NOM du fichier (`src/lib/types-fichiers.js`), et la
fonction Edge **dit** quand elle s'est arrêtée trop tôt.

> ⚠️ **Un seul geste pour vous** : il reste **un fichier orphelin** dans
> Supabase → Storage → `pieces-jointes`, celui qu'a laissé ce défaut.
> Le dossier commence par `cd3711c0-2daa-4d3b-beb8-652475cb9be9`. Vous
> pouvez le supprimer en toute sécurité — le compte qui l'a déposé n'existe
> plus. Je ne peux pas le faire d'ici : le connecteur Supabase refuse, par
> sécurité, tout ordre de suppression, et c'est une bonne chose.

**Le trombone laisse choisir d'où vient le fichier** — ajouté le
04/10/2026, après votre essai sur l'iPhone : « le bouton ouvre directement
les fichiers ; il faudrait qu'on puisse choisir, si par exemple ce qu'on
veut envoyer est une photo ».

Vous aviez raison, et c'était une erreur de ma part. Sur iPhone,
**Fichiers ne montre pas la photothèque** : ce sont deux applications
différentes. Un artisan qui vient de photographier une fissure n'avait
donc aucun moyen de l'envoyer. Le trombone ouvre désormais trois
choix — **Photothèque**, **Appareil photo**, **Fichiers** —, chacun avec
une phrase qui dit ce que c'est.

Deux chiffres faux ont été corrigés au passage, et aucun ne faisait
planter quoi que ce soit : une photo réduite restait annoncée avec son
**type** et son **poids d'avant réduction**. Mesuré sur votre base : 5,9 Mo
affichés pour un fichier qui en pesait 1,3.

**Ce qui n'a pas pu être vérifié ici**, et qu'il faut regarder sur
l'iPhone :

- **l'appareil photo n'a pas pu être essayé du tout** — il n'y en a pas
  dans ce conteneur ;
- la photothèque et Fichiers ont été pilotées au navigateur, pas au doigt ;
- l'ouverture d'un PDF reçu passe par le visualiseur du téléphone ;
- les pièces jointes n'arrivent **pas en temps réel** (le WebSocket ne
  s'intercepte pas depuis ce conteneur) : elles apparaissent au
  rechargement de la conversation.

**Les photos se voient directement dans la conversation** — fait le
04/10/2026, à votre demande. Une photo s'affiche, un PDF garde son nom :
« photo-2026-10-04-1530.jpg » ne dit rien, « devis-cuisine-dupont.pdf »
dit tout.

Mon objection d'avant était à moitié fausse, et je le note : Supabase sait
signer **toutes** les adresses d'une conversation en **un seul appel**.
Mesuré, conversation rechargée : 1 requête de signature, quel que soit le
nombre de photos.

Ce qui reste vrai : votre projet est en plan **gratuit**, donc Supabase ne
sait pas servir une version réduite à la volée (c'est payant). Chaque
vignette télécharge donc la photo entière. Elles sont déjà ramenées à
1600 px avant l'envoi et mises en cache sur le téléphone, donc c'est une
fois, pas à chaque fois qu'on remonte la conversation. **Si un jour une
conversation chargée de photos devient lourde en 4G, dites-le-moi** : la
parade est de ranger une seconde copie réduite à côté, et ça se fait sans
rien casser.

`npm run verifier-pieces-jointes` tient l'ensemble — et il **fait tourner**
le calcul d'extension sur l'adresse qui a cassé, au lieu de relire le code.

### 2.1 quater Le point orange dit maintenant OÙ — ✅ FAIT le 04/10/2026

Votre remarque : « on voit un point orange sur Découvrir, c'est parfait,
mais après on clique et on a trois choix — le point ne s'affiche pas, donc
on ne sait pas ce qui doit être vu. »

Le vrai défaut n'était pas l'absence de point sur les onglets : c'est que
**la barre du bas calculait sa condition dans son coin**, sans lien avec ce
qu'on trouverait derrière. Deux formules pour une seule vérité.

La règle qui en sort, et qui vaudra pour tout ce qui suivra :

> **Un voyant de parent est exactement le OU de ses enfants.** Sinon il
> envoie chercher dans le vide, et au bout de trois fois on cesse de le
> regarder.

Le point apparaît donc sur « Pour moi » et sur « Demandes », jamais sur
« Place des pros » — rien n'y est adressé à quelqu'un en particulier, donc
un voyant ne s'y éteindrait jamais.

Vérifié au navigateur : avant d'ouvrir, le point est sur Découvrir ET sur
Demandes ; après, les deux sont éteints. `npm run verifier-voyants` refuse
qu'ils puissent diverger à nouveau.

### 2.1 quinquies La Place des pros — la boucle se referme ✅ 04/10/2026

Relevé sur votre base avant d'y toucher : **2 annonces, 0 réponse,
6 professionnels.** Et cinq trous, dont le premier est de la même famille
que celui du 01/10 :

1. **« 3 réponses » était un nombre mort** — ni qui, ni quoi, et appuyer
   dessus ne faisait rien ;
2. **le message d'une réponse n'était jamais enregistré** ;
3. **personne n'était prévenu** quand quelqu'un répondait ;
4. **répondre posait un brouillon.** Abandonné, le compteur montait et vous
   n'entendiez jamais personne ;
5. **vous ne pouviez pas retrouver vos propres annonces** autrement qu'en
   faisant défiler la liste publique.

Les cinq sont bouchés. En répondant, on écrit maintenant un vrai message —
« Disponible jeudi et vendredi, je viens avec la remorque » — qui part
**pour de bon** dans la messagerie. L'auteur reçoit une notification qui
nomme l'annonce concernée, et son compteur s'ouvre sur la liste de ceux qui
ont répondu, avec leur message.

**Et un défaut de confidentialité qu'il fallait corriger AVANT :** la règle
disait « tout professionnel lit toutes les réponses ». Tant que le message
restait vide, cela ne montrait qu'un identifiant. Le jour où on le
remplit — c'est tout l'objet de ce lot —, n'importe quel artisan aurait pu
lire **qui a répondu à quoi, et à quel prix.** Une réponse ne se lit
désormais qu'entre les deux personnes concernées.

Vérifié sur votre vraie base avec deux comptes professionnels jetables,
supprimés dans la même session, de bout en bout.

### 2.1 sexies Les dates de la Place des pros ✅ FAIT le 04/10/2026

Ce que le projet revendiquait depuis le début sans l'avoir construit :
faire correspondre les annonces **sur les dates**. Elles étaient affichées,
et c'est tout — « Plaquiste du 12 au 20 octobre » serait resté en tête de
liste en décembre.

Désormais :

- une rangée **« QUAND ? »** avec trois raccourcis : *Cette semaine*,
  *Ce mois-ci*, *Dates précises* (deux champs, « 12/10 ») ;
- **une annonce dont le chantier est passé sort de la liste** — mais reste
  visible à son auteur, marquée « Terminée », pour qu'il puisse la retirer
  ou la reposter ;
- **une pastille « Dans 3 jours »** sur la carte : la date brute oblige à
  calculer de tête, et sur un chantier on ne calcule pas.

**Une annonce sans dates reste toujours visible**, quel que soit le filtre :
une bétonnière à vendre est disponible n'importe quand.

Et un défaut trouvé en l'essayant, un dimanche : « Cette semaine » allait
jusqu'au dimanche, donc ce jour-là elle ne couvrait plus que la journée —
alors que le dimanche soir est précisément le moment où l'on prépare la
semaine. Elle couvre maintenant sept jours glissants.

Vérifié sur votre base avec deux comptes jetables supprimés dans la même
session : un pro pose quatre annonces (dans 3 jours, terminée, dans deux
mois, sans dates), un autre pro regarde — la terminée disparaît bien pour
lui et reste pour son auteur.

### 2.1 septies Le clavier de l'iPhone n'enferme plus ✅ FAIT le 04/10/2026

Vous l'avez trouvé en répondant à une annonce depuis votre iPhone : le
clavier recouvrait à la fois le champ de saisie **et** la croix pour
fermer — donc plus aucune sortie, et l'application avait l'air plantée
alors qu'elle fonctionnait.

Le défaut était à **deux** endroits, dont le **signalement** : c'est-à-dire
le chemin par lequel on demande de l'aide. Les deux passent maintenant par
une brique commune (`src/components/FeuilleBas.js`) qui garantit quatre
choses : la feuille monte avec le clavier, le voile sombre la ferme (la
sortie de secours), le contenu défile, et le premier appui sur un bouton
n'est plus avalé par la fermeture du clavier.

**À revérifier sur votre iPhone** : il n'y a pas de clavier dans le
navigateur de test, et le composant qui gère cela y est inerte. Ce qui a été
vérifié ici, c'est que le remaniement n'a rien cassé.

### 2.1 octies Des photos sur les annonces ✅ FAIT le 04/10/2026

Votre remarque : « sur les annonces on pourrait afficher des photos qui
seraient visibles sur l'annonce ». Vous aviez raison, et le défaut était
plus profond qu'un manque.

**Tout était déjà construit sauf le début.** La colonne existait en base, la
fonction de publication l'acceptait, la carte savait afficher les photos —
mais **aucun écran ne permettait d'en choisir**. Du code qui lit ce que
personne n'écrit : exactement le défaut du 01/10 (« X est prévenu » pour une
demande que personne ne relisait), vu dans l'autre sens.

Désormais, dans le formulaire d'annonce : **« Photographier »** et
**« Galerie »**, jusqu'à **quatre** photos, avec un aperçu qu'on peut
retirer. Sur la carte, un carrousel. Quatre et non trois comme pour les
demandes, parce qu'une demande montre un *problème* (une fissure se
photographie une fois) et une annonce un *objet qu'on achète sans l'avoir
vu* — une bétonnière d'occasion se regarde sous quatre angles.

Vérifié sur votre base avec un compte professionnel jetable supprimé dans la
même session : les photos partent bien vers Supabase (deux envois, deux
200), et après rechargement complet de la page la carte les affiche — donc
ce sont bien les adresses rangées en base qui sont servies.

**Pas vérifié** : le bouton « Photographier ». Il n'y a pas d'appareil photo
dans le conteneur où je travaille, ce chemin ne se juge que sur l'iPhone.

**Un point à savoir pour plus tard** : les photos d'annonce vont dans le même
espace de stockage que celles du fil, qui est **public** — l'annonce n'est
visible que des professionnels, mais sa photo est lisible par quiconque en
connaît l'adresse (40 caractères aléatoires, qui ne se devinent pas). C'est
ainsi depuis le premier jour pour le fil et les photos de profil. Le jour où
une annonce devra porter un plan ou un devis, il faudra passer par l'espace
privé et des adresses signées, comme en messagerie : c'est un lot à part.

### 2.1 nonies Les dates se choisissent au calendrier ✅ FAIT le 04/10/2026

Votre remarque : « quand on doit sélectionner des dates il faut les taper à
la main […] un petit calendrier s'ouvrirait […] il y aurait moins
d'erreurs ».

**« Moins d'erreurs » n'était pas une impression.** L'ancienne saisie
acceptait « 31/02 » et envoyait « 2026-02-31 » à la base — qui le refuse
(vérifié sur votre base : *date/time field value out of range*). Une faute
de frappe devenait un refus de la base, sans rien à l'écran pour
l'expliquer. Un calendrier ne peut pas proposer un jour qui n'existe pas.

Les quatre champs de date de la Place des pros — les deux du formulaire et
les deux du filtre — sont maintenant des **boutons**. On appuie, un
calendrier monte du bas : on touche le premier jour, puis le dernier, et la
feuille écrit « du 12 au 20 octobre » au-dessus de la grille.

Trois choses à savoir :

- **toucher un jour avant le début recommence là**, au lieu de refuser. Il
  n'existe donc aucune façon de créer un créneau à l'envers, et le message
  d'erreur qui servait à ça a disparu ;
- **dans le formulaire, les jours passés sont fermés** : une annonce pour
  un chantier déjà fait sortirait aussitôt de la liste. Dans le filtre, au
  contraire, il n'y a aucune limite — chercher est une question, pas un
  engagement, et vos annonces terminées vous restent visibles ;
- **le créneau est aussi écrit en toutes lettres**, pas seulement montré en
  orange. Dehors, en plein soleil, une teinte pâle ne se distingue pas.

**Pourquoi pas le sélecteur de dates d'iOS** — je l'ai vérifié, il est bien
disponible dans Expo Go. Il n'a pas été pris parce qu'il **ne s'affiche pas
dans le navigateur où je travaille** : je vous livrerais quelque chose que
je n'ai jamais vu. Et il ne sait pas montrer une PÉRIODE, alors que c'est
la durée qui décide un artisan. Même raisonnement que pour la carte.

Vérifié sur votre base avec un compte jetable supprimé dans la même
session : créneau choisi au doigt, annonce publiée, et après rechargement
complet de la page les dates reviennent bien de Supabase (12 au
20 novembre).

**Pas vérifié** : la précision du doigt. Les cases font 48 points de côté
sur un écran d'iPhone courant — au-dessus des 44 recommandés par Apple —
mais cela se juge au pouce, pas à la souris.


### 2.1 decies Chercher par secteur, et une recherche plus propre ✅ 04/10/2026

Vos deux remarques, et les deux étaient justes.

**1. Le filtre par secteur.** « Une annonce de bétonnière n'intéressera pas
quelqu'un de Marseille alors que la bétonnière est à Paris. » La pastille
**« Où »** propose maintenant : partout en France, autour de votre ville, ou
autour d'une autre ville — avec un rayon de 25, 50, 100 ou 200 km.

**Mais ça ne pouvait pas marcher, et c'est le vrai sujet.** Relevé sur votre
base avant de construire quoi que ce soit :

| | coordonnées enregistrées |
|---|---|
| vos 4 annonces | **0 sur 4** |
| les 7 fiches pro | **1 sur 7** — la vôtre |

Les colonnes existaient, le calcul de distance était écrit, la liste se
disait triée par proximité : **presque rien ne les remplissait.** La cause :
le champ ville ne garde les coordonnées que si on touche une suggestion
dans la liste. Or dans le formulaire d'annonce il est pré-rempli depuis
votre profil — donc personne ne touche jamais rien.

C'est corrigé des deux côtés (annonce et fiche pro) : les coordonnées sont
retrouvées **au moment d'enregistrer**, automatiquement. Et vos lignes déjà
en base ont été rattrapées, au niveau de la **commune** que chacun a
déclarée — jamais une adresse précise. Résultat : 4 annonces sur 4 et
7 fiches sur 7.

Conséquence visible tout de suite : les distances s'affichent enfin sur les
annonces (« dans votre commune », « à 12 km »), ce qui ne marchait pour
personne.

**2. Le désordre.** Vous aviez raison, et c'est mesuré. La zone de filtres
prenait **233 px** sur un écran de 900 — il ne restait que 131 px de la
première annonce, et 79 px quand les champs de dates étaient ouverts. Une
rangée « Où ? » de plus l'aurait poussée **entièrement sous l'écran**.

Les quatre rangées de puces sont devenues **quatre pastilles sur une seule
ligne** : Quoi, Où, Quand, Vérifiés. Chacune ouvre un petit panneau et
**affiche ensuite votre choix** — on lit « Matériel », « Lille (59) ·
50 km », « Cette semaine » sans rien ouvrir. La zone passe de 233 à
**104 px**, et il reste **339 px** de la première annonce.

Trois choses à savoir :

- **« Cette semaine » remplit maintenant le calendrier** au lieu de rester
  une puce muette : on voit enfin ce que le raccourci veut dire ;
- **une annonce sans lieu enregistré sort du filtre par secteur**, et
  l'écran vous le dit (« 2 annonces sans lieu précisé ne sont pas
  affichées »). Elle ne disparaît pas en silence ;
- **« Mes annonces » reste à côté du compte**, pas dans la ligne des
  pastilles : ce n'est pas un filtre, c'est l'endroit où vous allez lire vos
  réponses.

**Pas vérifié** : le défilement de la rangée au doigt. Avec les quatre
pastilles réglées, elle dépasse un peu l'écran et se fait glisser — or un
ordinateur répond à la molette, pas au glissement. **À essayer sur votre
iPhone.**


### 2.1 undecies Glisser entre les pages de Découvrir ✅ 04/10/2026

Votre demande : « j'aimerais qu'on puisse directement scroller pour passer de
"Pour moi" à "Place des pros" à "Demandes" ». C'est fait, et les pastilles du
haut restent — elles suivent la page, et on peut toujours les toucher.

**Ce qui méritait de l'attention n'était pas le geste, c'était le reste.**
Mettre trois écrans côte à côte les aurait montés tous les trois d'un coup :
trois listes, trois en-têtes, trois barres de recherche au lieu d'une. C'est
exactement ce qui bloquait votre iPhone quelques secondes au démarrage le
29/09. Une page n'est donc montée **qu'une fois visitée** — et elle le reste,
donc revenir est instantané.

Et un détail qui serait passé inaperçu : la pastille faisait trois choses en
plus de changer d'écran (recharger vos demandes, éteindre le point orange,
les marquer comme vues). Un glissement qui aurait seulement changé d'écran
aurait laissé le point allumé pour toujours — le défaut qu'on venait de
corriger. Les deux chemins passent maintenant par la même fonction. Vérifié
en glissant, pas en appuyant : le point s'éteint bien.

**À savoir** : un glissement qui démarre sur une zone qui défile déjà de côté
déplace cette zone, pas la page — la rangée de filtres, ou les photos d'une
annonce. C'est ce que fait Instagram aussi, et c'est le seul comportement
possible. Pour changer de page, on glisse sur une marge ou on touche la
pastille.

**Corrigé le même jour, après votre essai** : la première version s'arrêtait
entre deux pages sur l'iPhone. Au navigateur elle paraissait parfaite — et
les mesures aussi, vérification faite en remettant l'ancienne version en
place. La raison : l'accrochage des pages ne marche pas pareil des deux
côtés. Sur un ordinateur il suit le bord de chaque page ; sur l'iPhone il
avance d'une largeur d'écran à la fois, donc la moindre différence de
largeur fait arriver de travers, et l'écart grandit de page en page.

Trois causes possibles ont été corrigées, faute de pouvoir reproduire la
vôtre : la largeur des pages se mesure maintenant sur la zone qui défile et
non sur l'écran, une page ne porte plus de réglage qui concurrence sa
largeur, et **plus rien ne se charge pendant que vous glissez** — les pages
voisines se préparent une demi-seconde après, quand plus rien ne bouge.

**À réessayer sur votre iPhone**, c'est le seul endroit où ça se juge.


### 2.1 duodecies La page Demandes reprise ✅ FAIT le 04/10/2026

Vous la trouviez « trop triste », et vous vouliez qu'une demande déjà vue
n'allume plus le point. En vérifiant, j'ai trouvé trois défauts de fond.

**Le point ne s'éteignait jamais.** Il était retenu dans la mémoire de
l'application — donc remis à zéro à chaque lancement — et il s'allumait dès
qu'il EXISTAIT une demande, pas quand il y en avait une nouvelle. Votre base
en contient une seule, qui n'est pas récente : le point était allumé en
permanence depuis des jours. Maintenant, la date de votre dernière visite est
retenue **dans la base** : seules les demandes déposées après portent
« Nouveau », et le point ne s'allume que pour celles-là.

Petit détail qui compte : le point s'éteint dès que vous ouvrez l'onglet,
mais **les badges « Nouveau » restent affichés** jusqu'au prochain
lancement. Sinon ils s'effaceraient sous vos yeux au moment précis où vous
venez les lire.

**Une demande ne se refermait jamais.** La colonne existait depuis le premier
jour et personne ne la lisait : un chantier trouvé il y a six mois reste en
tête de liste. Le particulier a maintenant un bouton **« J'ai trouvé »** — et
lui seul : la base refuse à tout autre compte.

**Et la liste n'avait aucune limite de chargement**, contrairement au fil et
à la Place des pros. C'est corrigé.

**La lecture est maintenant réservée aux professionnels connectés**, comme
vous l'avez décidé. Avant, n'importe qui pouvait lire toutes les demandes
**sans même avoir de compte** — le texte, la commune, le prénom, et l'adresse
des photos. Vérifié sur votre base : sans compte, zéro ; un particulier qui
n'est pas l'auteur, zéro ; l'auteur voit la sienne ; un artisan voit les
demandes ouvertes.

**Et le visuel.** L'encadré explicatif prenait 165 px pour répéter la même
phrase, et avec le filtre il repoussait la première demande à 45 % de
l'écran. Il est remplacé par une ligne de pastilles, comme sur la Place des
pros : la première demande commence maintenant à **258 px au lieu de 380**.
Chaque carte montre d'un coup d'œil ce qui compte — **« Nouveau »** et
**« Pour vous »** quand c'est un de vos métiers, ce qui ne se voyait
pratiquement pas avant.

**Pas vérifié** : la page sur votre iPhone, et le ressenti — « moins triste »
ne se mesure pas. Votre base ne contenant qu'une demande, la liste bien
remplie n'a été vue qu'en démonstration.


### 2.1 terdecies « Pour moi » relu avant de fermer Découvrir ✅ FAIT le 04/10/2026

Vous avez dit « je pense qu'on a fait le tour de la partie Découvrir ». Des
trois onglets, un seul n'avait pas été relu cette semaine : **« Pour moi »**,
celui où arrivent les demandes de devis, de rappel et d'urgence. Quatre
défauts y dormaient, et aucun ne faisait planter quoi que ce soit.

**1. Quand le chargement ratait, l'écran annonçait une bonne nouvelle.** Il
affichait « Aucune demande pour le moment » — alors qu'il n'avait rien pu
lire. Le bandeau rouge, lui, s'efface au bout de quelques secondes. Il dit
maintenant « Lecture impossible », explique que ce n'est pas qu'il n'y en a
pas, et propose un bouton **Réessayer**.

**2. La liste n'avait aucune limite.** Le fil en a une, la Place des pros
aussi, les demandes depuis ce matin. Celle-ci téléchargeait tout, pour
toujours. Elle en charge 200 — **et ce qui attend une réponse passe
d'abord**, pour que la limite ne coupe jamais que du travail déjà fait.
Mesuré : avec une limite posée sans ce tri, un devis en attente vieux d'un
an disparaissait complètement derrière 250 demandes closes du jour.

**3. Une demande refusée ce matin passait devant une demande en attente
d'hier** — sur l'écran qui sert justement à savoir qui vous attend. Trois
rangs maintenant : l'urgence en attente, puis tout ce qui attend, puis le
reste.

**4. Trois règles de la base étaient écrites à deux endroits.** Sans
conséquence aujourd'hui, mais c'est la première des deux qu'on oublie le
jour où la règle change.

**Vérifié** sur la vraie base, avec un compte d'essai supprimé dans la
foulée : le devis en attente du 30 août 2025 sort en tête, devant trois
demandes closes du jour ; en coupant le réseau, l'écran le dit et le bouton
recharge vraiment.

**Pas vérifié** : la page sur votre iPhone, et une liste réellement à 200
demandes.

**Une chose reste, et c'est à vous de trancher** : une demande déjà traitée
porte toujours un bandeau orange aussi fort qu'une demande qui attend. Le
tri les a descendues ; leur couleur crie encore. Les faire reculer est trois
lignes — mais l'orange est votre identité, donc je ne le fais pas sans vous
demander.


### 2.1 quaterdecies Un compte d'artisan naît entier ✅ FAIT le 05/10/2026

En cherchant quoi avancer pendant que le compte Apple se valide, j'ai relu
la création de compte. **Un compte fantôme dormait dans votre base depuis le
14 septembre** : marqué « professionnel », sans fiche professionnelle. Il ne
pouvait rien faire — invisible dans la Place des pros, incapable de publier
ou de recevoir une demande —, et rien ne le signalait.

**La cause.** Les deux moitiés d'un compte d'artisan n'étaient pas créées
par le même mécanisme : la première par la base (donc toujours), la seconde
par l'application, et seulement si l'inscription rendait une session tout de
suite. Avec la **confirmation par e-mail** — qu'il faudra activer avant
d'ouvrir au public — il n'y a pas de session : la fiche n'était jamais
créée, **et l'acceptation des conditions d'utilisation non plus**, ce qui est
une trace légale.

C'est maintenant la base qui crée les deux, à partir des informations que
l'inscription lui transmet. Vérifié sur votre vraie base : une inscription
brute, sans que l'application écrive une seule ligne, produit la fiche
complète — entreprise, deux métiers, ville, conditions acceptées et datées.

**Et en cherchant comment réparer, DEUX FAILLES**, les deux prouvées avant
d'être corrigées :

1. **Un artisan pouvait se décerner le badge vérifié en créant sa fiche.**
   Le verrou posé le 29 septembre ne surveillait que la MODIFICATION ;
   la création passait à côté. Mesuré : aucune erreur, et la fiche
   ressortait « vérifiée ».
2. **Un artisan pouvait effacer les avis écrits sur lui.** En supprimant sa
   propre fiche : onze tables en dépendent, dont les avis, les demandes de
   devis, les demandes de rappel et les urgences. Mesuré : un avis une
   étoile, le pro supprime sa fiche, zéro avis restant, compte toujours là.
   Il recrée sa fiche et repart à neuf.

   C'est la plus grave des deux, et elle contournait en silence tout le
   travail du 21 septembre — où l'on a décidé que **ce qui concerne des
   tiers s'anonymise et ne se supprime pas**.

Une fiche professionnelle ne se supprime donc plus tant que le compte
existe, avec un message qui l'explique. **Supprimer son compte entier reste
possible**, et c'est vérifié : c'est un autre chemin.

**Vérifié** : le schéma rejoué deux fois sur un vrai PostgreSQL, onze essais
de sécurité, les 31 contrôles, le paquet iOS, puis votre vraie base avec
trois comptes jetables supprimés dans la foulée — dont une inscription
complète menée au navigateur.

**Pas vérifié** : la confirmation par e-mail elle-même, qui n'est pas encore
activée sur votre projet.

**Deux choses restent, et elles sont pour vous :**

- **le compte fantôme du 14 septembre est toujours là.** Il se répare tout
  seul à la prochaine connexion et ne porte aucun contenu — à vous de dire
  si on le garde ou si on le supprime ;
- **un artisan qui vient de s'inscrire n'a pas encore de coordonnées**, donc
  il n'apparaît pas dans une recherche par secteur tant qu'il n'a pas ouvert
  « Modifier mon profil » une fois. C'était déjà le cas avant ; c'est à
  traiter à part.


### 2.1 quindecies Vos trois remarques du 05/10/2026 ✅ FAIT

**1. Les demandes déjà traitées ne noient plus les nouvelles.**

Vous aviez raison, et je l'ai chiffré avant de commencer : **6 demandes
traitées sur 8** dans votre base, après trois semaines. Dans un an, c'est
95 % de la liste.

« Pour moi » a désormais une ligne de pastilles, la même que la Place des
pros et les Demandes — **À traiter · En cours · Terminées**, chacune avec
son nombre. On arrive toujours sur « À traiter ».

**Trois états et pas deux, et c'est le point important** : une demande
acceptée n'est pas réglée, c'est un chantier en cours — et c'est là que se
trouve le téléphone du client. La ranger avec les terminées la ferait
disparaître au moment précis où vous en avez besoin. Le bouton « Marquer
terminé », qui existait depuis le début et ne servait à rien de visible,
sert maintenant à faire passer une demande de « En cours » à « Terminées ».

**2. L'adresse e-mail se reprend d'un appui — mais pas toute seule.**

J'ai vérifié avant de répondre : à l'inscription, Opus demande l'entreprise,
les métiers, la ville, l'e-mail et le mot de passe. **Pas de téléphone, pas
d'adresse postale.** L'entreprise, la ville et les métiers *sont* bien
repris dans « Modifier mon profil ». Le téléphone, lui, n'a jamais été
demandé : il n'y a rien à reprendre.

L'e-mail est le vrai sujet, et c'est pour ça que je ne l'ai pas rempli tout
seul : il y a **deux adresses différentes**. Celle de votre compte, qui a
été fermée au public le 29 septembre parce qu'elle fuitait, et celle de
votre fiche, que vous remplissez *pour* qu'elle s'affiche. Les confondre
republierait votre adresse personnelle au premier « Enregistrer » distrait.

Donc : un bouton sous le champ, **« Utiliser l'adresse de mon compte
(votre@adresse) »**. Un appui, c'est rempli, et vous avez vu ce qui va être
publié. Il disparaît une fois le champ rempli.

**3. On voit maintenant où l'on est dans la barre du bas.**

Mesuré : le seul signal était la couleur de l'icône, et l'écart entre
l'inactive et l'active valait **3,02 sur 1** — le minimum réglementaire.
Perceptible, et rien de plus.

Vous avez choisi l'anneau orange, et vous aviez raison sur un point que
j'avais sous-estimé : **votre photo de profil le faisait déjà**. Les quatre
autres icônes font donc pareil désormais. Les icônes ne changent pas, seul
un contour orange apparaît sur la page où vous êtes.

Vérifié : la barre fait **69 pixels de haut avant comme après** — la boîte
de l'anneau a une taille fixe, seule sa couleur change. Sans ça, toute la
barre sauterait de deux pixels à chaque changement de page.

**Vérifié** : les 31 contrôles, le paquet iOS, et au navigateur — les trois
pastilles et leurs nombres, le passage « Marquer terminé » qui déplace la
demande, l'anneau qui suit la page, et le bouton d'adresse éprouvé sur votre
vraie base avec un compte jetable supprimé dans la foulée.

**Pas vérifié** : les trois sur votre iPhone. Et l'anneau en mode vidéo n'a
été relu que dans le code — le fil vidéo ne se lit pas dans le navigateur
de test, faute de codecs.


### 2.2 Notifications push — en cours depuis le 02/10/2026

La base les enregistre déjà (table `notifications`, alimentée par des
triggers), mais rien n'arrive sur l'écran verrouillé.

> **15/10/2026, le soir — Opus est INSTALLÉ sur l'iPhone du propriétaire**
> comme vraie application (development build), notifications comprises dans
> la construction. Il ne reste que le dernier mètre : demander l'autorisation,
> ranger le jeton de l'appareil, et envoyer depuis la base.
>
> **15/10/2026 — le compte Apple Developer est payé et ACTIF** (courriel
> d'Apple reçu à 20 h 12). La préparation de la première installation est
> faite : `expo-dev-client`, `expo-notifications` et `expo-device`
> installés, le greffon déclaré dans `app.json`, `eas.json` écrit. **Les
> étapes qui restent sont chez le propriétaire**, commande par commande, dans
> `docs/COMPTE-APPLE.md` §7 ter. Et dès maintenant : `npx expo start --go`
> pour garder Expo Go, tant qu'Opus n'est pas installé sur l'iPhone.

**Demande un development build**, donc un **compte Apple Developer** : depuis
le SDK 53, Expo Go ne reçoit plus les notifications push — Expo prêtait ses
propres identifiants Apple, cette facilité a été retirée. Aucun contournement
n'existe sans Mac : la distribution interne d'EAS « requires a paid Apple
Developer account ».

➡️ **`docs/COMPTE-APPLE.md`** — le guide d'inscription, vérifié sur les pages
d'Apple le 02/10/2026 : pourquoi maintenant, les 99 €/an, la préparation, les
onze étapes dans l'application Apple Developer de l'iPhone.

Les deux points à ne pas redécouvrir, écrits là-bas en détail :

1. **« Individual », jamais « Organization »** — celle-ci exige une personne
   morale et un numéro D-U-N-S. Conséquence : sur l'App Store, le vendeur
   porterait le **nom légal** du propriétaire, pas « Opus ».
2. **Ne PAS créer la fiche dans App Store Connect maintenant.** Le nom public
   se fixe au moment où la première application est ajoutée, et Apple ne
   permet plus de le changer ensuite. Pour construire et installer sur son
   propre iPhone, aucune fiche n'est nécessaire — seul l'abonnement l'est.
   Ce choix se prendra quand `legal.js` passera de `essai` à `micro`.

Et le piège déjà identifié pour la suite : sans le greffon
`expo-notifications` déclaré dans `plugins` d'`app.json`, la construction iOS
part **sans les autorisations APNs** et rien n'arrive — sans aucune erreur
pour l'expliquer.

### 2.3 Rejouer `schema.sql` ne doit plus être manuel — ✅ FAIT sur une base neuve le 26/11/2026 (étape 2c-E) ; la vraie base, toujours à la main

C'est ce qui a cassé l'application le 21/09 : six commits d'avance de
l'application sur la base. Voir la règle dans `CLAUDE.md`.

Piste : des migrations numérotées plutôt qu'un fichier unique à rejouer, ou
au minimum un script qui compare `information_schema` à ce que le code attend.

**Fait le 26/11/2026 (étape 2c-E)** : `npm run essais-sql` crée une grappe
PostgreSQL 16 neuve, y rejoue `schema.sql` deux fois, puis les 33 essais de
`supabase/`, les quatre procédures à deux sessions et la parité de
`cas-remise.json` — 38 entrées, chacune jugée par son oracle figé
(`supabase/essais-attendus/`), en environ 2 min 20 s. GitHub fait la même
chose à chaque envoi, dans un job à part (`essais-sql`). CLAUDE.md, « Les
essais SQL tournent tout seuls ».

**Ce qui reste** :

- **la VRAIE base** : une section nouvelle de `schema.sql` n'y arrive
  toujours que par une migration construite, simulée et appliquée à la
  main, avec votre accord, et la vraie base se compare encore au dépôt à la
  main (l'empreinte du catalogue) à chaque migration. Les migrations
  numérotées de la piste ne sont pas faites ;
- ~~**le premier passage sur la machine de GitHub** n'a pas eu lieu (rien
  n'est envoyé)~~ — **joué et vert le 26/11** (07 h 39 UTC, puis 20 h 15
  UTC : relevé par `gh run view`, voir « Après l'étape 2c-E ») ;
  PostgreSQL 17, celui de la vraie base, n'est toujours pas joué ;
- les trous de couverture et le reste de la relecture : « Après l'étape
  2c-E — ce qui reste ».

---

## 3. Confort et croissance

- **Éditeur de montage** — découpe, transitions, texte. Pistes étudiées :
  Shotstack Studio (gratuit, JavaScript navigateur) et Banuba / IMG.LY (sur
  devis, development build obligatoire).
- **Publicités** — la base sait les stocker (`posts.is_ad`), les cartes
  existent dans le fil, mais rien ne les alimente.
- **Recherche par carte** — les coordonnées GPS sont déjà là, elles ne
  servent qu'au tri par distance et à la carte de la zone d'intervention.
  Une recherche SUR la carte, elle, poserait la question du zoom : le
  plafond qui protège l'adresse d'un artisan sur sa fiche n'aurait pas de
  sens sur une carte de recherche, et il faudra trancher ce que l'on montre
  avant de la construire.
- **Côté particulier** — reste plus pauvre que le côté pro.
- **Des pièces jointes dans la messagerie** — proposé par le propriétaire
  le 01/10/2026, et c'est le vrai besoin derrière l'e-mail professionnel :
  recevoir un plan, un devis signé, une attestation. Supabase Storage est
  déjà en place pour les documents et les photos ; il manque l'écran, la
  limite de taille, et la règle RLS qui réserve la pièce jointe aux deux
  personnes de la conversation. L'e-mail restera utile même après : tout le
  monde n'a pas Opus.

### Les fournisseurs — première marche posée le 21/09/2026

Décision du propriétaire : les fournisseurs vivent **dans la Place des pros**,
pas dans un cinquième onglet, avec une **recherche par mots-clés** (« on met
placo et on voit toutes les nouveautés »).

**Ce qui est fait :**

- le type d'annonce `fournisseur` existe dans l'application
  (`src/data/annonces.js`) et dans la base — la contrainte
  `annonces_pro_type_check` a été refaite, en local ET sur la vraie base ;
- la **recherche par mots-clés** de la Place des pros
  (`src/lib/recherche.js`) : accents ignorés, tous les mots exigés, début de
  mot accepté, et une courte table d'équivalences du bâtiment
  (placo / BA13 / plaque de plâtre, nacelle / PEMP, IPN / poutrelle…).
  Testée par `npm run verifier-recherche`.

**Ce qui manque, et que ça a rendu visible :**

- il n'existe pas de **type de compte `fournisseur`**. Une annonce de négoce
  est donc portée par un compte professionnel ordinaire, et l'encart
  d'auteur affiche un métier d'artisan. C'est faux, et un artisan finira par
  s'en apercevoir. C'est le prochain vrai chantier de cette page :
  inscription, profil, règles RLS et modération à part ;
- les produits ne remontent pas encore dans le fil. Quand ce sera le cas,
  ils devront être **étiquetés** : `posts.is_ad` et la carte « Sponsorisé »
  existent déjà. Un produit déguisé en publication d'artisan ferait perdre
  la confiance dans tout le fil, et elle ne revient pas ;
- ce qui ferait vraiment la différence : **le stock et la distance** —
  « disponible aujourd'hui à 12 km de votre chantier ». Nuancé le 17/10
  (`COMPARATEUR-MATERIAUX.md`) : le **stock** en temps réel est rarement
  tenu par personne (Tolteck renvoie à la page du négoce ; les interfaces
  temps réel annoncées par Roobeo ne sont jamais devenues publiques), alors
  que le **transport** est à portée pour le gros œuvre. En v1 c'est le
  fournisseur qui saisit ses annonces.

> **Le futur compte fournisseur ne doit JAMAIS rendre `est_un_pro()` vrai.**
> Cette fonction ouvre la lecture des demandes des particuliers — leur
> commune, leur texte, les photos de leur maison. Et l'exposition existe
> déjà : un négoce dont le SIRET est actif peut s'inscrire aujourd'hui comme
> artisan, le code d'activité ne bloquant rien (décision du 12/10).
> **Mesuré le 18/10, en nombres seulement : aucun ne l'a fait** — 0 annonce
> « fournisseur », une seule entreprise rattachée, de code 43 (travaux du
> bâtiment), et aucun métier de négoce dans le catalogue.

**Le type de compte ne passe pas avant la section 1.** L'inscription, le
profil, les règles RLS et la modération doubleraient — et sans signalement,
suppression de compte ni mentions légales, l'application ne peut de toute
façon pas être ouverte au public. **Cette condition est remplie** depuis le
21/09. **Tranché par le propriétaire le 18/10 : on attend le module 7, en
le sachant.** Opus n'est pas ouvert au public, donc personne d'inconnu ne
peut s'inscrire aujourd'hui.

- [ ] **AVANT l'ouverture au public** : fermer la porte des négoces qui
  s'inscrivent comme artisans — par le compte fournisseur, ou à défaut par
  une alerte au back-office sur les codes d'activité 46 et 47 (sans rien
  bloquer, décision du 12/10). Re-mesurer d'abord : la mesure du 18/10 ne
  vaut que pour ce jour-là.

---

## 4. Réglages à faire dans les tableaux de bord

| Où | Quoi | État |
| --- | --- | --- |
| Supabase → Authentication → Policies | Activer la protection contre les mots de passe compromis | ⏳ à faire |
| Anthropic → Settings → Limits | Poser un plafond de dépense | ⏳ conseillé |
| Cloudinary | Plan gratuit : 25 crédits/mois, à surveiller | ⏳ à surveiller |
| Supabase → Billing | Choisir le plan : le plan gratuit met en pause un projet peu actif pendant 7 jours, et une pause coupe TOUT Opus. Si le plan reste gratuit, vérifier que l'adresse du compte Supabase reçoit l'avertissement (plan du parrainage, préalable 6) | ⏳ à décider avant toute page publique |

---

## 5. Points de vigilance

- **Le compte sans fiche** (`d23e1784-…`) — ÉLUCIDÉ le 05/10/2026, et ce
  n'était pas ce qu'on croyait. Ce n'est pas une inscription interrompue :
  `auth.users.is_anonymous = true`, aucune adresse e-mail, aucune
  métadonnée, créé et connecté **à la même seconde le 14/09/2026 à
  19:17:52**, jamais revu. C'est une **connexion anonyme** — la
  fonctionnalité de Supabase qui ouvre une session sans e-mail ni mot de
  passe.

  **Deux bonnes nouvelles.** D'abord, rien dans `src/` ne l'appelle : ce
  n'est pas l'application qui l'a créé. Ensuite, vérifié le 05/10 en
  essayant pour de vrai : le projet répond
  `422 anonymous_provider_disabled`. **La porte est fermée, le cas ne peut
  plus se reproduire.**

  Le compte ne porte rien — 0 publication, 0 demande, 0 message, 0 avis,
  0 notification, aucune fiche professionnelle. Et depuis le 05/10 il se
  réparerait tout seul si quelqu'un s'y reconnectait, ce qui est
  impossible : une session anonyme perdue ne se retrouve pas.

  **Depuis le lot T (20/10), ce n'est plus seulement du ménage** : pour la
  base, un compte « pro » sans fiche compte comme un particulier. Une session
  de ce compte, si quelqu'un détient encore son jeton du 14/09, LIRAIT les
  tarifs qu'un artisan affiche (aucun ne l'est encore). Personne ne peut plus
  en ouvrir une nouvelle, mais rien ne prouve que l'ancienne soit perdue.

  ⏳ **Il reste à le supprimer, et c'est à VOUS** : Supabase →
  Authentication → Users → la ligne sans e-mail (`d23e1784-…`) →
  « Delete user ». Je ne peux pas le faire d'ici, et c'est une protection,
  pas une limite : le connecteur refuse tout ordre destructeur sans qu'un
  humain confirme. Essayé le 05/10, l'appel expire sans rien appliquer —
  vérifié après coup, le compte était intact.
- **Aucun test automatique d'interface.** Sept scripts de vérification
  (`npm run verifier-*`) couvrent le SQL, les listes et les formats, mais
  aucun ne rejoue les écrans. Les tests Playwright sont écrits à la main à
  chaque fois.

---

## Le logiciel de gestion — l'ordre des modules (arrêté le 07/10/2026)

Le propriétaire, deux fois le même jour : « tout ce qu'il doit faire va être
créé sur Opus, le dashboard du pro, le logiciel de devis facture etc., comme
écrit dans le document ».

**Oui. Rien n'est écarté.** Ce qui suit n'est pas une sélection, c'est un
ORDRE — et il est écrit ici pour qu'il ne dépende plus d'une conversation.

### La règle qui décide de l'ordre

> **L'agent ne peut agir que sur ce qui EXISTE.** « Rédiger un devis » n'est
> pas une action d'IA tant qu'il n'y a ni table `devis`, ni client, ni ligne,
> ni numéro légal, ni TVA. C'est un MODULE, et l'IA vient après — jamais
> l'inverse.

C'est pour cette raison que le **récit du chantier** (§12) est la première
action livrée : sa matière existait déjà en base depuis le lot E. Et c'est
pour la même raison que le §4 n'a pas posé ses sept réglages d'un coup :
**chaque permission naît AVEC l'action qu'elle gouverne** (section 38).

### L'ordre, et pourquoi

| | module | §  | pourquoi là |
|---|---|---|---|
| 1 | **Clients** | 5, 12 | Rien ne tient sans lui : un devis s'adresse à quelqu'un, une facture aussi, un chantier appartient à un client. C'est la table que les trois suivantes attendent. |
| ✅ | **Personne ne devient pro par lui-même** — fait le 15/10/2026 | 5 | **Le préalable du SIRET, et une faille réelle.** Un particulier pouvait se déclarer pro (`update users set type`), s'insérer une fiche, puis lire les demandes des particuliers, publier, ouvrir un carnet de clients, créer un chantier. Une seconde porte passait par la suppression de compte. Fermées par la base (section 44, OP004 et OP005), vérifiées sur la vraie base avec deux comptes jetables supprimés. Le trou n'avait jamais servi : 7 fiches sur 7 sont sur un compte pro. Sans cette correction, vérifier le SIRET à l'inscription n'aurait rien protégé. `npm run verifier-pro`. |
| ✅ | **Le SIRET à l'inscription** — fait le 17/10/2026 | 5 | **Décidé le 12/10 par le propriétaire.** Un compte pro ne naît plus qu'avec un SIRET trouvé ACTIF au répertoire Sirene (INSEE), consulté par la fonction Edge `siret` qui range une preuve ; inscription en deux temps (le répertoire préremplit le nom, la forme, la commune, propose le métier), SIRET verrouillé, une entreprise = un compte, porte de secours DANS Opus (compte en attente + demande suivie, administration prévenue), « Passer en compte professionnel » pour un particulier, « Mon entreprise » dans le profil, file des demandes en administration. Section 45, appliquée sur la vraie base et éprouvée par curl et au navigateur avec des comptes jetables supprimés. **Il ne prouve PAS qu'on est le titulaire** : le badge reste humain. Restent au propriétaire : voir CLAUDE.md, « Le SIRET à l'inscription », « Ce qui reste ouvert ». `npm run verifier-siret`. |
| ✅ | **Devis, lot 0a : « Mon entreprise »** — fait le 18/10/2026 | 9 | **Ce que l'entreprise doit porter sur chaque devis pour qu'il soit légal**, avant qu'aucun devis n'existe : registre et greffe, capital, régime de TVA (date posée par la base), assurances (une liste, attestation dans l'espace privé `documents`), médiateur choisi dans la liste officielle, garanties, modalités, réclamations, frais de déplacement (« Déplacement offert » est un choix, pas un champ vide). L'identité se LIT dans `entreprise_registre`, rien n'est ressaisi. Trois tables privées (section 46), `emetteur_incomplet()` dit ce qui manque en 21 motifs dont les `conso_` (seulement pour un particulier). Appliqué sur la vraie base, éprouvé par l'API et au navigateur avec trois comptes jetables supprimés. `npm run verifier-emetteur`. Ce qui reste : plus bas, « Après le lot 0a ». |
| ✅ | **Devis, lot T : les tarifs réunis** — fait le 20/10/2026 | 9 | Une seule liste de tarifs pour le devis, la fiche et le SOS (section 47) ; un particulier connecté les lit quand l'artisan les affiche. CLAUDE.md, « Les tarifs réunis — lot T ». Ce qui reste : plus bas, « Après le lot T ». |
| ✅ | **Devis, lot 1 : le chiffrage** — fait le 23/10/2026 | 9 | Le brouillon chiffré pièce par pièce, le total calculé par la base (section 49) ; rien ne sort encore. CLAUDE.md, « Le chiffrage — lot 1 ». Ce qui reste : plus bas, « Après le lot 1 ». |
| ✅ | **Devis, lot P : la base de postes** — fait le 25/10/2026 | 9 | Ses phrases et ses prix de référence, proposés pendant la frappe, les variantes d'une même phrase reconnues sans IA (section 50). CLAUDE.md, « La base de postes — lot P ». Ce qui reste : plus bas, « Après le lot P ». |
| 2 | **Devis** | 9 | Le cœur du métier, et le premier document qui ENGAGE. Numérotation, TVA, mentions obligatoires, acceptation. |
| — | **Après le devis, avant les factures (décidé le 25/11/2026)** | 4 | Un lot à part : « mot de passe oublié » et « Se connecter avec Google / avec Apple » (`docs/PLAN-DEVIS.md` §10.25). Ses pièces natives (schéma de lien, navigateur intégré, connexion Apple) entrent dans la reconstruction de 2c-0 — **installées le 26/11/2026**, sans code qui s'en sert. |
| 3 | **Factures** | 10 | Elles NAISSENT d'un devis accepté : les écrire avant obligerait à tout ressaisir. Facturation électronique obligatoire entre entreprises, vérifiée le 17/10/2026 (FAQ officielle d'août 2026) : **réception** obligatoire pour toutes depuis le 01/09/2026 ; **émission** par les grandes entreprises et les ETI depuis la même date, par les PME, TPE et micro-entreprises au plus tard le 01/09/2027. À relire au moment de le construire. |
| 4 | **Dashboard** | 8 | Il MONTRE ce que les trois précédents ont produit. Avant eux, il n'aurait rien à afficher — ce serait le « bouton §18 » à l'échelle d'un écran. |
| 5 | **Agenda** | 11 | Il se nourrit des chantiers et des devis acceptés. |
| — | **Après le tableau de bord et l'agenda (décidé le 25/11/2026)** | addendum | Les QR professionnels et la page publique du pro, lisible sans compte, avec « Créez un compte » pour aller plus loin. Le propriétaire : « On passe après l'agenda et le tableau de bord, on finit déjà tout ça proprement et que tout fonctionne parfaitement. » Les domaines associés (que le lien ouvre l'application quand elle est installée) entrent quand même dans la reconstruction de 2c-0, pour ne pas reconstruire ce jour-là — **posés le 26/11/2026** ; rien n'est encore hébergé sur le domaine. Le QR particulier et le Dossier Travaux restent hors de ce lot. |
| 6 | **Dépenses et comptabilité préparatoire** | 13 | Demande les factures pour avoir un « sortant » en face d'un « entrant ». |
| 7 | **Fournisseurs et prix** | 14, 15 | L'apprentissage des prix suppose des devis et des dépenses à apprendre. |

**Et à chaque module, l'agent gagne son action** — rédiger le devis à partir
du chantier, relancer une facture impayée, répondre à « combien j'ai
facturé ce mois-ci ». Chacune avec sa permission (§4), chacune au journal
d'audit (§21) : c'est le socle du lot H, et c'est précisément pour ça qu'il
a été posé en premier.

### Ce qui n'est pas dans cette liste, et qui existe déjà

Le **réseau social** (§6, §7, §9 du module 9) est construit : fil, filtre,
chantiers, place des pros, demandes, messagerie, modération, back-office.
Le §19 (IA de communication) l'est à moitié — présentation, relecture,
récit. Le §18 (sous-traitance) marche nativement entre deux SIRET, comme
l'explique `LECTURE-CAHIER-DES-CHARGES.md`.

### La discipline, rappelée ici parce qu'elle vaut pour les sept

**L'appartenance passe par `est_mon_entreprise()`**, née avec les chantiers
(section 36), jamais par un `auth.uid() = …` écrit à la main. Un chantier,
un devis, une facture, un client appartiennent au COMPTE — un compte = un
artisan = une entreprise. Le jour où un patron voudra donner un accès à ses
compagnons, il y aura UNE fonction à changer.

### Le devis — ce qui l'attend en dehors du module (17/10/2026)

Relevé en remettant à jour le plan devis (`docs/PLAN-DEVIS.md` §10, le détail
de chaque point est en 10.11). Aucun n'est du code du devis ; plusieurs le
**précèdent**. Ils se cochent ici.

**À décider avant le module — et c'est au propriétaire :**

- [x] **Son statut** — répondu le 17/10 : une entreprise, aujourd'hui fermée.
  **Corrigé : depuis le 20/10, il a une SARL active, rattachée à son compte
  principal (CLAUDE.md).**
  CLAUDE.md et `DONNEES-DES-ARTISANS.md` corrigés.
- [x] **L'accord de son frère** — répondu le 17/10 : d'accord, et il s'en
  servira lui-même. Le badge reste. On construit et on essaie avec ce compte,
  puis on le lui remet (plan 10.12).
- [ ] **Avant de remettre le compte au frère** — le jour où il s'en sert pour
  de vrai, Opus a son premier utilisateur réel : contrat de sous-traitance et
  registre (ci-dessous), adresse de contact relevée (la boîte IONOS),
  `STATUT` qui quitte `'essai'`, et la décision de tenir ce rôle en
  particulier ou de s'immatriculer d'abord. Plus les deux portes de la remise
  (adresse et mot de passe, CGU), plus bas.
- [x] **Qui peut lire les prix des autres artisans**, éditeur SQL compris
  (`DONNEES-DES-ARTISANS.md` §5.2 et §7, décision 3). **Tranché le 18/10 :
  par un engagement écrit.** Aucun écran d'Opus ne les montre, et l'éditeur
  s'engage dans les conditions d'Opus à ne pas les lire par l'éditeur SQL —
  un engagement, pas une impossibilité technique : le propriétaire d'un
  projet Supabase peut toujours lire sa base. Les prix d'un artisan (frère
  compris) peuvent donc être enregistrés, par lui.
- [ ] **Plus tard, quand il y aura du monde** : allumer un journal des
  lectures sur les tables de prix (extension `pgaudit`, disponible sur la
  vraie base, non installée au 18/10). Une trace, pas un verrou :
  l'administrateur pourrait l'éteindre, et le plan gratuit garde peu de
  temps les journaux.
- [x] La **colonne métier** de la base de postes (plan 10.6, options a et b) :
  **tranchée au lot P le 23/10, aucune** (plan 10.17).
- [x] Le **format du numéro** de devis, avant le lot 2 : décidé le 26/11/2026 :
  `DEV-2026-0001`, l'année entière, un rang qui repart à 1 chaque 1er
  janvier, jamais redonné (2c-3b).
- [ ] Le **nom de la base de prix** dont il parle, pour lire sa licence.

**À faire, hors du module :**

- [ ] Garde du badge pour un **second compte de la même personne** :
  `admin_verifier_pro` ne refuse que sa propre fiche. Décider ouvertement, et
  l'écrire comme limite connue.
- [ ] Les **3 fiches vérifiées sans entreprise rattachée** : garder ou retirer
  ces badges (même geste, aucun SIREN réservé).
- [ ] Avant toute **remise d'un compte** à quelqu'un d'autre : une porte pour
  changer l'adresse de connexion et le mot de passe (il n'y en a aucune), et
  une nouvelle acceptation des CGU par le nouveau titulaire.
- [ ] **Contrat de sous-traitance RGPD** du carnet de clients, à partir des
  clauses types de la Commission (décision 2021/915) ; corriger
  `legal.js:690-694` (« on ne peut pas écrire ce contrat »).
- [ ] **Registre des traitements** de sous-traitant (RGPD art. 30.2), dû dès
  aujourd'hui pour le carnet de clients.
- [ ] Recopier **depuis Légifrance**, avec le navigateur du propriétaire, les
  textes qui s'imprimeront : arrêté du 24/01/2017 (dont l'art. 3), formulaire
  de rétractation (annexe à R. 221-1), mention 293 B. Légifrance répond 403
  depuis le conteneur. **(30/11/2026, 2c-2)** : toujours ouverte ; les cinq
  textes que le devis imprime désormais, et leurs adresses, sont dans « Après
  l'étape 2c-2 », (a).
- [ ] Décider d'une **migration au SDK 58** (sorti le 15/10/2026), avant ou
  après la reconstruction EAS du lot 2. **Depuis le 25/10, Expo Go (passé au
  SDK 58) n'ouvre plus Opus** : seul le build de développement le fait, et
  migrer ne réglerait rien de durable — Expo Go passera au SDK 59 un jour.
  **La reconstruction du lot 2 a eu lieu le 26/11 (étape 2c-0), au SDK 57** :
  le cahier écartait le SDK 58 de cette construction. La question reste
  ouverte, et une migration demandera une construction de plus.
- [x] Les deux petites mises à jour qu'attend Expo (`expo` 57.0.31,
  `expo-notifications` 57.0.24, relevées le 25/10) : faites dans le dépôt le
  25/10, **juste avant la reconstruction** du build de développement (son
  icône Opus était la version « preview » du 17/10). Jamais seules :
  `expo-notifications` est un module natif.
- [x] **Reconstruire et réinstaller le build de développement** sur l'iPhone :
  fait par le propriétaire le 25/10 (« c'est bon, j'ai installé, ça
  fonctionne »), puis le lot P essayé dessus le jour même.
- [ ] Corriger les annexes du plan (CONCURRENCE-DEVIS.md, SIRET-ET-CLAUSES.md)
  et `DEVIS-DU-PROPRIETAIRE.md:179` (« Acompte à la signature », contraire au
  droit hors établissement).
- [ ] **La facture aux particuliers d'abord, ou tout ensemble** : reportée à
  la fin du lot 4 du devis, échéance du 01/09/2027.
- [ ] Démarches de l'entreprise qui émettra de **vrais** devis : un médiateur
  référencé avant le premier devis à un particulier, et une plateforme agréée
  pour **recevoir** les factures électroniques — obligatoire depuis le
  01/09/2026, même en franchise. À dire aussi au frère : son entreprise est
  concernée, Opus ou pas.
- [ ] **Changer d'entreprise** sur un compte pro (passage de micro à société) :
  aucune porte (OP008, OP009) ; elle touchera la numérotation des devis.

### Après le lot 0a — ce qui reste (18/10/2026)

Le détail est dans CLAUDE.md, « Mon entreprise pour les devis — lot 0a ».

**À essayer sur l'iPhone — essayé par le propriétaire le 19/10, dans Expo
Go : « tout fonctionne très bien ».** Les cinq points n'ont pas été cités un
par un, et l'essai s'est fait dans Expo Go, pas dans le build de
développement (voir plus bas) : ils sont cochés sur cette réponse globale.

- [x] Le champ actif reste au-dessus du clavier dans « Mon entreprise »
  (une vingtaine de champs).
- [x] La virgule du pavé décimal (capital, frais de déplacement) est
  acceptée.
- [x] Joindre une attestation par la Photothèque, Fichiers et l'Appareil
  photo.
- [x] La croix reste atteignable clavier ouvert.
- [x] La liste des médiateurs défile et se choisit au pouce.

**L'icône Opus de son iPhone est la version « preview » du 17/10** (relevé le
19/10 : elle ne montrait aucun changement, Expo Go si). Les profils
`development` et `preview` de `eas.json` portent la MÊME identité
(`com.opusproject.app`) : installer la « preview » a remplacé le build de
développement, sans prévenir, et elle contient le code du 17/10 figé.
**Plus vrai** : la preview a quitté l'iPhone le 25/10 (la reconstruction du
build de développement, plus haut), et les deux profils n'ont plus la même
identité depuis le 26/11 (voir le point coché ci-dessous).

- [x] Donner au build de développement sa propre identité (« Opus Dev »,
  `com.opusproject.app.dev`, par une variable dans un `app.config.js`), pour
  que les deux applications vivent côte à côte. Demande un nouveau build de
  développement. Proposé au propriétaire le 19/10, ~~pas encore décidé~~
  décidé le 25/11. **FAIT le 26/11/2026 (étape 2c-0)** : `app.config.js`
  change le nom, l'identifiant, l'icône et le lien quand `APP_VARIANT` vaut
  `development`, que seul le profil `development` d'`eas.json` pose ; Opus
  Dev construit et installé sur son iPhone le soir même, l'ancienne
  « Opus-Project » supprimée ensuite. Une « preview » portera « Opus » et
  `com.opusproject.app`, À CÔTÉ d'Opus Dev (CLAUDE.md, « La reconstruction
  de l'application — étape 2c-0 »).

**Le lot suivant, décidé le 18/10 (« juste après, à part ») :**

- [x] **Les tarifs du SOS** rejoignent `tarifs_pro` (lot T) — **FAIT le
  20/10/2026**, migration appliquée et essayée sur la vraie base (CLAUDE.md,
  « Les tarifs réunis — lot T » ; ce qui reste : plus bas, « Après le
  lot T »). Il y avait deux chiffres de déplacement, et une fiche SOS à 0 €
  affichait « 0 – 0 € ». Décidé le 19/10 (`PLAN-DEVIS.md` §10.14) : répondre aux
  urgences exige des tarifs affichés ; ils ne sont lus QUE par les
  particuliers ; pas de forfaits dans ce lot ; la majoration reste comme
  aujourd'hui.

**À faire relire par un juriste, avant le premier vrai devis :**

- [ ] R. 123-237 (lieu du siège) face à un artisan au seul RNE ; les
  coopératives (formes 51xx) et l'EIRL, traitées au plus prudent.
- [x] La phrase sur L. 243-2 au §10.3 de `PLAN-DEVIS.md`, à corriger avant le
  lot 2 : l'attestation de décennale est due quel que soit le client.
  **Fait le 13/11/2026** (étape 2b-3) : une note datée suit la liste des
  « trois règles plus strictes que la loi », au §10.3, avec la réserve du
  sous-traitant (J3 de 2b-3).
- [ ] **L'affichage des tarifs aux particuliers** (lot T) : la mise en garde
  de `DONNEES-DES-ARTISANS.md` §5 sur des prix lus par des concurrents. Le
  risque est réduit (les artisans ne les lisent pas), pas nul (un second
  compte particulier). Simple rappel, sans blocage, décidé le 19/10.

**Dettes connues, datées :**

- [ ] **L'adresse du siège** quand l'établissement n'est pas le siège : saisie
  à la main, parce que la preuve SIRET ne la garde pas. Le remède est de la
  ranger dans la preuve (section 45 et fonction Edge). Aucune entreprise
  active n'est dans ce cas au 18/10.
- [x] Un artisan **au régime réel sans n° de TVA** transmis par la DGFiP :
  **fait le 20/10/2026** (section 48), relu, puis **installé sur la vraie
  base et déployé** (fonction `tva`, version 1) le même jour. Il l'écrit dans
  « Mon entreprise → Votre entreprise », et Opus ne le garde que si VIES le
  reconnaît. Mesuré ce jour-là : un numéro calculé depuis le SIREN n'est pas
  un numéro actif, et celui de la société du propriétaire est REFUSÉ par
  VIES. Le détail est dans CLAUDE.md, « Le n° de TVA écrit à la main ».
  **Depuis le 10/11/2026 (étape 2b-2)**, Opus le garde aussi quand
  l'artisan le DÉCLARE sur l'honneur, après un refus de VIES ou trois
  contrôles sans réponse.
- [ ] **AVANT LA MISE EN LIGNE : une révision par un humain des refus de
  VIES.** Ne pas imprimer un numéro refusé, et à terme refuser la remise d'un
  devis à un particulier faute de numéro, est une décision automatique (RGPD,
  art. 22) : les textes légaux disent aujourd'hui, honnêtement, qu'aucune
  vérification humaine n'existe encore. Le modèle existe — la porte de
  secours du SIRET (`demandes_pro`). À construire avant que `STATUT` quitte
  `'essai'`.
  **Depuis le 10/11/2026 (étape 2b-2)**, la règle a une porte de sortie : la
  déclaration sur l'honneur, que l'artisan retire tant que c'est elle qui
  fait imprimer le numéro. Les textes disent désormais « personne chez Opus
  ne revoit les refus de VIES ». La révision par un humain reste à faire,
  sauf si le juriste juge la déclaration suffisante (J1, « Après l'étape
  2b-2 »).
- [ ] **Geste du propriétaire, pour sa propre société** : faire activer son
  n° de TVA intracommunautaire — son espace professionnel sur impots.gouv.fr
  le montre, son service des impôts des entreprises l'active. Une fois actif,
  « Écrire mon numéro de TVA » le fait reconnaître par VIES. Tant qu'il ne
  l'est pas, ses devis à des particuliers ne peuvent pas porter de numéro.
  **Depuis le 10/11/2026**, une seconde porte : s'il est SÛR du numéro (son
  espace professionnel le montre, ou un courrier de son service des
  impôts), il peut le déclarer sur l'honneur après le refus ; la
  déclaration l'engage. Relevé le 10/11 : il ne l'a pas encore fait.
- [ ] **VIES n'a pas de date d'expiration dans Opus** (décision du 18/10 :
  une seule règle plus stricte que la loi). Un numéro désactivé après sa
  reconnaissance s'imprime encore, avec la date du contrôle. À reposer si un
  cas réel se présente.
- [ ] **L'avertissement juridique de VIES** n'autorise que l'usage « d'un
  utilisateur légitime (par exemple : établir ses propres factures) ».
  Contrôler son propre numéro pour ses propres devis paraît y entrer : à
  faire confirmer par un juriste avec les autres points ci-dessus — ou
  directement auprès de TAXUD-VIESWEB, le service de VIES. L'enjeu n'est pas
  théorique : un usage jugé abusif fait bloquer l'adresse d'Opus
  (`IP_BLOCKED`), et ce serait VIES coupé pour TOUS les artisans. D'ici là,
  la provenance « VIES » ne s'imprime pas sur le devis.
- [ ] Une **attestation remplacée** reste dans l'espace `documents` jusqu'à la
  suppression du compte.
- [ ] La démonstration ne montre ni `adresse_siege` ni `entreprise_ancienne`
  (pas d'horloge réglable) : ces deux cas ne sont prouvés qu'en SQL et par le
  contrôle.
- [ ] Une identité dont on ignore si l'établissement est le siège
  (`est_siege` vide) reçoit le motif `conso_` au lieu de celui de tout devis.
  Volontairement prudent, à revoir avec le juriste.
- [ ] **Relever la liste des médiateurs chaque année**
  (`src/data/mediateurs.js`, data.economie.gouv.fr). L'âge de la liste est un
  avis à l'écran, pas un échec de contrôle.
- [x] Les deux **preuves SIRET « essai »** du 18/10 sont parties d'elles-mêmes
  (constaté le 20/10). Deux autres, posées pour l'essai du 20/10, expirent
  deux heures après et partiront de même ; les compteurs `tva-` de cet essai
  (cinq lignes, sous empreinte) partent à la purge, plus d'un jour après.
  **Corrigé le 23/10 : « partiront de même » n'était pas encore vrai deux
  jours après** — ces deux preuves étaient en base le 22/10, et ont servi,
  mises à jour, à l'essai du lot 1 (voir « Après le lot 1 »).

### Après le lot T — ce qui reste (20/10/2026)

Le détail est dans CLAUDE.md, « Les tarifs réunis — lot T ».

**À faire par vous, et c'est devenu plus qu'une propreté :**

- [x] **Supprimer le compte anonyme du 14/09** (§5, plus bas). Pour la base,
  « particulier » veut dire « toute session sans fiche pro ». Personne ne
  peut plus ouvrir de session sur ce compte, mais rien ne prouve que son
  jeton du 14/09 soit perdu : une session qui survivrait quelque part lirait
  les tarifs qu'un artisan affiche (aucun ne l'est encore). **Constaté le
  20/10 au soir : la base ne compte plus AUCUN compte anonyme** (14 comptes,
  0 anonyme) — il a été supprimé entre le lot T et le lot VIES.
- [ ] **Votre ligne d'urgence « Électricité » a été éteinte** par la
  migration : aucun de vos métiers n'est un métier d'urgence. Rien à faire,
  c'est pour que vous ne soyez pas surpris de ne plus la voir allumée.

**À essayer sur l'iPhone — dans Expo Go ou le build de développement,
JAMAIS dans l'icône « preview » du 17/10** (elle contient le code d'avant) :

- [ ] dans « Mon entreprise » → « Vos tarifs » : la virgule du pavé décimal
  passe-t-elle (« 62,50 ») ?
- [ ] le champ actif remonte-t-il au-dessus du clavier, tout en bas de
  « Vos tarifs » ?
- [ ] les interrupteurs se touchent-ils sans viser ?
- [ ] « Mes tarifs » apparaît-il sur « Mon profil » après l'enregistrement,
  et disparaît-il quand vous éteignez « Afficher » ?
- [ ] les phrases sous « Afficher mes tarifs sur ma fiche » se
  comprennent-elles sans relire ?
- [ ] **la carte SOS au pouce** : il faut un compte PARTICULIER (le vôtre est
  pro et n'ouvre pas l'écran SOS). Sinon, elle n'aura été vérifiée qu'au
  navigateur.

Essayer avec des valeurs **fictives** (« essai » dans le décompte), puis les
remettre à vide **et éteindre l'interrupteur** : une ligne affichée est
lisible par tous les particuliers connectés pendant ce temps-là.

**Laissé ouvert, et daté :**

- [ ] **Faire ré-accepter les conditions** : `VERSION` est passée au
  `2026-10-19`, et rien dans l'application ne compare la version acceptée à
  la version en vigueur (11 comptes sur 15 n'en ont même aucune). À
  construire **avant** que `STATUT` quitte `'essai'`.
- [ ] **L'unité des montants sur le devis** (lot 2, avec le juriste) : les
  tarifs sont rangés TTC ; le devis décidera comment il les imprime (HT sur
  une ligne au régime réel, mention en franchise). L'aperçu de l'en-tête
  n'indique pas d'unité : incomplet, pas faux.
- [ ] **Les colonnes mortes de `sos_availability`** (`deplacement`,
  `horaire`, `majoration`) : à 0, et toute écriture non nulle est refusée
  (OP012). Les retirer demande un `drop column` dans `schema.sql` ET sur la
  vraie base ensemble — un lot de nettoyage.
- [ ] **`sos_availability` reste lisible sans compte** (`"lecture dispo sos"`,
  `using (true)`). Elle ne porte plus aucun prix ; la refermer aux connectés
  est une question de cohérence.
- [ ] **La démonstration ne montre pas la plupart des nouveaux états** du
  réglage SOS (éteint, non affichés, non lus) : seul un commentaire le dit,
  dans `src/data/tarifs-demo.js`.
- [ ] **Quatre lectures du démarrage pro restent sans délai**
  (`chargerProfilPro`, `chargerDemandeMetiers`, `chargerAnnonces`,
  `mesReponsesDemandes`) ; seule celle du lot T porte `avecDelai`.
- [ ] **`C.bad` donne 4,37 : 1 sur le fond** — sous 4,5 pour un texte. Un
  choix de palette, à trancher.
- [ ] **Les heures de la majoration** (de 20 h à 7 h, samedi et dimanche) ne
  sont pas montrées aux particuliers : la fiche dit « +40 % » sans heures,
  pour ne pas prêter à l'artisan une convention d'Opus. À trancher.
- [ ] Le motif de `verifier-etats` ne voit pas `e.message ||` : élargi, il
  rougirait sur huit endroits hors du lot T.

### Après le lot 1 — ce qui reste (23/10/2026)

Le détail est dans CLAUDE.md, « Le chiffrage — lot 1 » ; le cahier qui l'a
guidé est archivé en `docs/CAHIER-LOT-1.md`. La section 49 est sur la vraie
base depuis le 22/10, vers 23 h 43 (heure de Paris), et l'essai par le chemin
de l'application a été fait les 22 et 23/10, avec trois comptes jetables
supprimés ensuite : la base est revenue à 0 devis. Les comptes rendus d'étape
et les relectures cités entre parenthèses sont des documents de travail de la
session : ils ne sont pas dans le dépôt, le cahier archivé l'est.

**Toujours ouverts depuis le lot T, et non recopiés ici** (voir « Après le
lot T », juste au-dessus) : faire ré-accepter les conditions — `VERSION` est
passée au `2026-10-22` avec ce lot, et rien ne compare encore la version
acceptée à la version en vigueur — ; et l'unité des montants sur le devis,
qui rejoint le quatrième point du juriste, plus bas.

**Les avertissements des commits `fde72f9` et `b1926d9`, qui disaient de ne
pas récupérer cette version avant la migration, ne valent plus** depuis le
22/10 au soir : la version du dépôt peut aller sur le téléphone, « Mes devis »
y trouvera ses tables.

**À trancher avec vous, en voyant l'écran** — des choix et des relevés d'écran,
qui ne sont pas tous de la même sorte, et chaque case dit la sienne (compte
rendu des étapes 4 à 7, §8, points 1 et 4 ; et, pour le plafond, la relecture
sécurité de l'étape 3) :

- [ ] **L'origine d'une suggestion de prix se nomme par sa DATE** (« votre
  devis du 12/10/2026 ») quand le devis d'origine vient d'une demande ou d'une
  urgence, et par quatre mots de son objet quand vous l'avez commencé à la
  main. Pourquoi : l'objet d'un devis né d'une demande est le texte que le
  CLIENT a écrit ; le montrer dans le devis d'un autre client ferait lire à
  l'un ce qu'a écrit l'autre (relecture « données », I5). Le cahier disait
  « avec leur devis d'origine » sans dire comment le nommer : c'est le seul
  choix de cette liste que la construction a fait seule, faute de réponse
  écrite.
- [ ] **Une ligne ouverte en grand montre deux retours** (← et « ‹ Devis »)
  **et le titre de la pièce deux fois.** Ce n'est pas un choix de la
  construction : c'est un choix du CAHIER (§4.8 : en saisie, le titre de
  retour est celui de la pièce), que la relecture « écran » discute — elle
  proposait de ne garder le titre que dans la barre de la carte (C5). À juger
  sur l'iPhone.
- [ ] **« Choisir dans mon carnet » passe sur deux lignes** sur un écran de
  320 points de large : 56 points de haut contre 44 pour son voisin. Rien de
  cassé, c'est le libellé du cahier ; la relecture « écran » proposait
  « Mon carnet » (C6), sans l'avoir mesuré.
- [ ] **En revenant d'un devis ouvert depuis « Pour moi », la pastille revient
  à « À traiter »**, même si vous étiez sur « En cours » : l'écran a été
  démonté, et il faut retoucher la pastille. Ce n'est pas un choix, c'est un
  défaut relevé à l'étape 7, mesuré à chaque passage (§8, point 4) ; il est
  ici parce qu'il se juge en voyant l'écran.
- [ ] **Le plafond de 20 devis par demande, et de 20 par urgence** (`OP017`).
  Posé pendant la construction sur la proposition de la relecture sécurité de
  l'étape 3 (I1), qui le disait à trancher avec vous : la règle D4 interdit
  l'UNICITÉ (un client a plusieurs projets), pas une borne. Pourquoi une
  borne : sans elle, 100 000 brouillons rattachés à la demande d'un
  particulier faisaient dépasser les 8 s de la vraie base à la suppression de
  son compte (mesuré). Sur la vraie base, le 22-23/10 : 20 brouillons pour la
  même demande passent, le 21ᵉ est refusé par `OP017`. Le nombre, lui, est à
  vous.

**À savoir avant de remettre le compte à votre frère :**

- [ ] **La phrase des textes légaux « le seul artisan qui y tient un carnet ou
  y prépare des devis est l'auteur de l'application lui-même »** a été relue
  sur la vraie base après le ménage de l'essai : un seul compte tient un
  carnet (un administrateur), aucun ne prépare de devis — elle est vraie.
  **Elle devient fausse le jour où un autre artisan enregistre un client ou
  commence un devis**, et c'est ce jour-là que le contrat de sous-traitance
  (« Avant de remettre le compte au frère », plus haut) devient nécessaire.
  Votre propre essai sur votre compte principal ne la rend pas fausse : c'est
  toujours vous.

**Essayé par vous le 23/10 au soir, sur votre compte principal : « tout
fonctionne ».** Les cases ci-dessous restent ouvertes tant qu'elles n'ont pas
reçu leur réponse une par une — notamment la virgule : aucune quantité de
votre brouillon n'a de décimale.

**À essayer sur l'iPhone — dans le build de développement (Expo Go ne l'ouvre
plus depuis le 25/10 : il est passé au SDK 58), JAMAIS dans l'icône « preview »
du 17/10**, qui
porte le code d'avant : si rien n'a changé à l'écran, demander d'abord QUELLE
application est ouverte. Le compte : le vôtre (réponse du 21/10, Q5) ; vos
brouillons d'essai ne partent nulle part, ils restent à vous et se
suppriment. Les dix questions écrites à l'avance (cahier §7.6) :

- [ ] Taper « 2,5 » dans la quantité : la virgule passe-t-elle ?
- [ ] Quand le pavé numérique est ouvert, voyez-vous les unités et le taux ?
  Le geste « glisser vers le bas » ferme-t-il le clavier ?
- [ ] Le total en bas se voit-il quand vous en avez besoin ? Vous manque-t-il
  pendant que vous tapez ? (Il est caché clavier ouvert, et c'est dit ; une
  barre au-dessus du clavier serait la parade suivante — invisible au
  navigateur, donc pas livrée sans l'avoir vue, cahier §1.3.)
- [ ] La ligne qui s'ouvre en grand : préférez-vous cela, ou la voir dans la
  liste ? Retrouvez-vous votre place en revenant ?
- [ ] Combien de touches pour la deuxième chape ?
- [ ] Les pastilles d'unité et de taux, et « Faire un devis » dans « Pour
  moi », se touchent-ils sans viser ? (« Faire un devis » fait 36 points de
  haut, plus une marge de visée que le navigateur ignore.)
- [ ] Le total se lit-il d'un coup d'œil, chiffres alignés ?
- [ ] Le correcteur a-t-il changé un mot de métier (« placo », « BA13 »,
  « ragréage ») ?
- [ ] « Nouveau client » depuis le devis ouvre-t-il bien la fiche, puis la
  pose-t-il sur le devis ?
- [x] La toute première ligne tapée est-elle là après avoir fermé puis rouvert
  Opus ? C'est aussi la preuve que le téléphone sait fabriquer l'identifiant
  d'une ligne — **prouvé le 23/10** : son brouillon porte six lignes dont les
  six identifiants sont des UUID v4 choisis par le téléphone (relevé par la
  forme, sans rien lire du contenu).

Trois de plus, relevés pendant la construction (compte rendu des étapes 4 à
7, §8) :

- [ ] le code postal du lieu ouvre-t-il le pavé numérique ?
- [ ] avec VoiceOver, une ligne ouverte en grand cache-t-elle bien le reste de
  l'écran ? (Ce réglage n'a été que LU dans le code.)
- [ ] un code postal de quatre chiffres dans l'en-tête, puis un appui sur la
  barre du bas : la bande « ce que vous avez écrit n'est pas enregistré »
  paraît-elle, et le champ garde-t-il son curseur ? Au navigateur, le toucher
  retire le curseur : ça ne se juge qu'au doigt.

Et ce qui n'a tourné qu'ailleurs : les calculs sous Hermes (seulement sous
`node`), l'annulation d'une requête sur le téléphone, et la file d'écriture
sous un vrai réseau de chantier — ici, seule une coupure franche se simule.

**À faire relire par un juriste, avant le lot 2** — c'est lui qui imprimera ;
au lot 1, l'écran n'affirme aucun de ces points (cahier §1.2, §1.4, §1.5 et
§10) :

- [ ] **L'assiette de la retenue de garantie : HT ou TTC ?** La loi
  n° 71-584 dit « de leur montant » (celui des acomptes) ; la FFB écrit TTC ;
  la Caisse des dépôts fait attester que la retenue « ne dépasse pas 5 % du
  montant des acomptes versés ». D'où : l'écran ne montre aucun montant de
  retenue, seulement son taux et sa phrase (cahier §1.2).
- [ ] **Une retenue sur un paiement unique**, à la fin des travaux : le texte
  ne vise que « les acomptes » (cahier §1.2).
- [ ] **Ce qu'un artisan en franchise écrit à la place de « HT et TTC, en
  précisant le taux »** (cahier §10).
- [ ] **Le taux horaire TTC du lot T face à un prix unitaire HT** au centime.
  Au régime réel, le champ du devis reste vide et la phrase dessous montre le
  taux déclaré, jamais converti : mesuré, 12 euros ronds sur 131 ne se
  retrouvent pas en TTC à 10 % depuis un HT au centime (cahier §1.5, C9).
  C'est le même sujet que « l'unité des montants sur le devis », d'« Après le
  lot T ».
- [ ] **Le taux d'une ligne de frais de déplacement sur un devis à deux taux**
  de TVA (cahier §10).
- [ ] **Un « Offert » est-il une remise, ou une prestation à prix nul — et que
  le devis en imprime-t-il ?** (« Offert — valeur 45,00 € », ou rien.) Le
  lot 1 garde le prix d'une ligne offerte et met son total à 0, pour ne rien
  perdre : si c'est une remise, la facture devra porter le prix AVANT la
  réduction (CGI, ann. II, 242 nonies A, I, 8° et 9° ; BOFiP
  BOI-TVA-DECLA-30-20-20-10 §220), et un prix rangé à 0 l'aurait perdu
  (cahier §1.4, point 1).
- [ ] L'extension de R. 212-2 aux non-professionnels (R. 212-5) (cahier §10).
- [x] **Les primes déduites** (CEE, aides publiques) — **répondu le 21/10 :
  jamais** (Q4). Elles étaient sur la liste du cahier ; rien à prévoir.

**Pour le lot S (sécurité), décidé le 19/10 AVANT le lot 2** — trouvés en
construisant le lot 1, d'avant le module ou hors de son périmètre :

- [ ] **`authenticated` garde le droit `truncate` sur `clients`** (relevé à la
  lecture du code et sur la vraie base, cahier §1.3 et §2.7 ; toujours vrai
  dans `schema.sql` au 23/10). Un `truncate` ignore la RLS : prouvé le 22/10
  sur `devis_lignes`, dans une base d'essai où ce droit avait été rendu exprès
  — un artisan qui ne lisait aucun devis d'un autre a vidé les lignes de TOUS
  les artisans (relecture des essais de l'étape 3, N5b). Les tables posées
  depuis la section 45 le retirent ; le carnet de clients, non. Aucun écran
  ne s'en sert : c'est un droit qui n'a aucune raison d'exister.
- [ ] **Un blocage ne cache pas à l'artisan une demande déjà reçue** :
  `quote_requests`, `sos_requests` et `mes_demandes_recues()` ne filtrent pas
  `est_masque` (mesuré par la critique « base » du cahier, cahier §1.3). Le
  devis en est un lecteur de plus : un artisan qu'un particulier a bloqué
  peut encore rattacher un NOUVEAU devis à la demande de ce particulier
  (relecture sécurité de l'étape 3, M4 : `INSERT 0 1`) — un devis que personne
  d'autre que lui ne lit. **Une décision d'abord, et elle est à vous** : « un
  blocage est symétrique » ne dit pas si une demande déjà reçue doit
  disparaître.
- [ ] **La classe de blancs est recopiée** — les caractères qu'on retire au
  bord d'un texte, invisibles compris. Relevé le 23/10 : sept copies dans
  quatre fonctions de `schema.sql` (`tient_les_tarifs`,
  `tient_les_tarifs_publics`, `tient_le_devis`, `tient_la_ligne_de_devis`) —
  **huit dans cinq depuis le lot P**, avec `tient_le_poste` —,
  plus deux constantes JavaScript (`BLANCS_TARIFS` dans `src/lib/emetteur.js`,
  `BLANCS` dans `src/lib/devis.js`). `verifier-devis` les compare, donc elles
  ne peuvent pas diverger en silence ; mais une règle ne s'écrit qu'à UN
  endroit. La ramener à une seule fonction SQL touche des fonctions des lots
  0a, T et 1 (sections 46, 47 et 49) : un lot à part (cahier §2.6, qui
  écrivait « 0a, T et 48 » avant que la section 49 existe — la section 48,
  celle de VIES, n'en contient aucune).
- [ ] **L'artisan peut récrire une demande qui lui est adressée.** La
  politique « le pro traite le devis » de `quote_requests`, d'avant le module,
  le laisse modifier toutes les colonnes, `client_id` et `description`
  compris, et aucun déclencheur ne les fige — prouvé sur une base d'essai :
  `UPDATE 1` (relecture SQL du 2e tour de l'étape 3, point 6). Ça compte
  depuis le lot 1 : « Faire un devis » reprend cette description comme objet
  du devis, et l'export du particulier la range parmi les demandes qu'il a
  envoyées (`demandes_de_devis`).

**Au lot 2 :**

- [ ] **La remise sur le TOTAL du devis** — réponse du 21/10 (Q3). Elle se
  construit **avant le PDF** : répartie entre les taux de TVA au centime près
  par une règle écrite et éprouvée (sans la règle du plus fort reste, une
  répartition donne 334 au lieu de 333), et le prix avant remise gardé
  (BOFiP §220). Le lot 1 ne pose aucune colonne de remise — une colonne sans
  lecteur — ; `devis_tva`, recalculée en entier à chaque écriture,
  l'accueillera sans réécrire un devis.
- [ ] **En franchise, le « Total » additionne encore la TVA des lignes qui en
  portent** — sur la carte de « Mes devis » comme dans le pied de la saisie.
  Le bandeau de cohérence le signale (« Vous êtes déclaré en franchise de TVA,
  mais des lignes portent un taux… »), et rien ne corrige les lignes à votre
  place. Relevé sur la vraie base le 22-23/10. C'est le refus de remise du
  lot 2 qui le tiendra : au lot 1, la base ne lit pas le régime (cahier §1.5,
  C3). **Depuis l'étape 2b-1 (08/11), la liste « Ce qu'il manque » le dit**
  (`devis_taux_franchise`, une ligne par ligne fautive) ; c'est la remise de
  2c qui le refusera.
- [ ] **Le figeage** : le statut (aujourd'hui `'brouillon'` seul), le numéro,
  la copie de l'émetteur et du client — **dont le régime de TVA, figé sur le
  devis** —, `OP003`, et le refus de remise d'un devis sans régime déclaré ou
  dont les taux contredisent le régime (cahier §1.3). Deux choses que le
  lot 1 laisse, et que le figeage doit fermer : supprimer puis recréer un
  brouillon sous le même identifiant récrit sa source (relecture sécurité de
  l'étape 3, M7 — un droit au lot 1, où rien n'engage personne) ; et
  **l'invariant de la profondeur**, écrit dans 49.5 bis : le jour où un
  déclencheur du lot 2 écrira `devis`, il passera sans numéro d'écriture —
  c'est là qu'il faudra revoir la règle.
- [ ] **Remesurer le coût du recalcul ligne par ligne** quand un gros artisan
  supprime son compte : 1,6 s à 100 000 lignes ; une variante qui, pour une
  suppression, recalcule une fois par devis (un déclencheur par instruction)
  a été éprouvée à 0,37 s (relecture SQL du 2e tour de l'étape 3).
- [ ] **Le commentaire de 49.5 bis, point 7, ne dit pas encore qu'à la borne
  même (2^53 − 1), un devis ne s'écrit plus, mais se supprime** : plus aucun
  numéro ne peut dépasser la borne, donc l'en-tête et toute ligne sont
  refusés pour toujours ; la suppression, elle, passe. Seul un client modifié
  y porte son devis. Prouvé sur une base d'essai ; une phrase à ajouter, pas
  de code (relecture SQL du 2e tour de l'étape 3, mineur 3 ; compte rendu de
  l'étape 3, §9).
- [ ] **« jour » n'est dans aucun cas de `supabase/cas-devis.json`** (44 cas,
  relevé le 23/10) : l'essai 49 insère une ligne dans chacune des sept unités,
  mais aucun cas joué à la fois par JavaScript et par PostgreSQL ne la tient.
- [x] **`verifier-devis` interdit `public.devis` à la lettre dans les fonctions
  de motifs** (D4-c). Au lot 2, `motifs_refus_remise` devra lire le devis : la
  vérification se resserrera alors sur la colonne `source` et les deux liens,
  comme le dit le contrôle. **Fait à l'étape 2b-1 (05/11)** : elle peut nommer
  `public.devis`, jamais `source` ni un lien, et l'essai 49-remise prouve la
  propriété (deux devis identiques sauf leurs liens rendent la même liste).

**La Base Adresse Nationale change d'adresse — à migrer :**

- [ ] **`api-adresse.data.gouv.fr` est passée à la Géoplateforme de l'IGN.**
  Mesuré le 23/10/2026 : elle répond encore, en 200, mais ses en-têtes disent
  `x-api-deprecated: true`, `deprecation` et `sunset` au **31/01/2026**, et
  `x-api-new-host: https://data.geopf.fr/geocodage/`. La même question posée
  à `https://data.geopf.fr/geocodage/search/` rend la même réponse, au même
  format (même empreinte `etag`). Un service annoncé fermé peut s'éteindre
  sans prévenir : ce jour-là, aucun champ de ville ne propose plus rien, et
  l'écran SOS — qui envoie directement les coordonnées de la suggestion —
  ne trouve plus d'artisan, sans la moindre erreur (CLAUDE.md, « L'adresse
  d'un client se propose »). À changer ENSEMBLE : `src/lib/adresse.js` (`BASE`
  et son en-tête) et `scripts/verifier-adresse.mjs`, qui l'appelle pour de
  vrai ; **`src/data/legal.js`**, dont la politique de confidentialité nomme
  `api-adresse.data.gouv.fr` parmi les destinataires, et
  **`scripts/verifier-legal.mjs`**, qui exige ce nom — le texte opposable
  change, donc `VERSION` aussi ; `scripts/essai-adresse-client.mjs`, le
  `README.md`, et le relais des essais au navigateur
  (`poserRelais(page, { hote: 'api-adresse.data.gouv.fr' })`, CLAUDE.md).

**L'outillage :**

- [ ] **`npm run mesure-devis` n'est ni dans `npm run verifier` ni dans la
  CI** : il lui faut un serveur Expo et un navigateur. C'est pourtant lui SEUL
  qui tient les tailles de cible, les positions et les gestes du devis
  (186 mesures, en vrais événements tactiles). À lancer à la main avant toute
  retouche de ces écrans, ou à brancher dans la CI avec un serveur (compte
  rendu des étapes 4 à 7, §7).
- [x] **`supabase/essais-section-49.sql` ne tourne qu'à la main** (§2.3 :
  `npm run verifier` ne joue aucun SQL). C'est lui qui prouve la sécurité des
  tables du devis, par le catalogue de la base rejouée ; un contrôle qui lit
  du texte ne verra jamais toutes les formes qu'un SQL peut prendre. Tant que
  ce n'est pas automatisé, une régression qui passe les contrôles ne se voit
  qu'au prochain rejeu.
  **Fait le 26/11/2026 (étape 2c-E)** : `npm run essais-sql` joue tous les
  essais, avec la parité, sur une grappe neuve, et GitHub à chaque envoi ;
  ce qui reste : « Après l'étape 2c-E ».
- [x] **La relecture SÉCURITÉ du 2e tour de l'étape 3 n'a jamais été rendue**
  (le conteneur a redémarré pendant qu'elle tournait). Les deux importants du
  1er tour sont corrigés et mesurés ; au 2e tour, la relecture SQL a rejoué
  les cascades, `OP014` et `OP017`, et celle des essais les acteurs adverses.
  Aucun compte rendu suivant ne dit qu'elle ait été relancée : à relancer
  avant le lot 2, ou à acter. **Faite le 05/11** : la relecture adverse de
  l'étape 2b-1, angle « base et sécurité », a relu la section 49 ENTIÈRE (un
  autre artisan lit 0 ligne et n'écrit rien chez A ; insérer une ligne dans
  son devis rend 42501) ; ses constats sont corrigés ou rangés dans « Après
  l'étape 2b-1 ».
- [ ] **Les deux preuves SIRET « essai » restent en base** : réutilisées,
  mises à jour pour six heures, pour l'essai du 22-23/10 ; le connecteur
  refuse un `delete`, elles expirent d'elles-mêmes. Ce sont celles de l'essai
  du 20/10, encore là deux jours après (voir « Après le lot 0a ») : à
  constater à la prochaine session.

**Laissé ouvert, et daté :**

- [ ] **« Mes devis » déjà lu ne se relit pas en rouvrant l'écran** : il se
  charge à la demande, une fois. Couper le réseau ne montre l'échec qu'après
  un rechargement complet ; au premier chargement, l'échec est bien dit
  (« Lecture impossible… », jamais « Aucun devis »). Relevé sur la vraie base.
- [ ] **« Non enregistrée » arrive tout de suite sur une coupure franche** ;
  la file n'attend ses 8 secondes que si la requête ne revient pas — et quand
  la carte est fermée pendant une écriture qui ne revient pas, la rangée ne le
  dit qu'au bout de 13,8 s (deux envois de la même version, mesuré en
  démonstration).
- [ ] **Une rangée non enregistrée montre sa valeur LOCALE**, pendant que le
  pied garde la dernière valeur de la base : deux montants qui ne
  correspondent pas, tant que la ligne n'est pas enregistrée. Le pied le dit
  (« 1 ligne non enregistrée »), la rangée aussi (« Non enregistrée —
  Réessayer ») ; à juger avec vous si c'est assez clair.
- [ ] **« modifié il y a… », dans « Mes devis », vient de l'heure de la BASE**
  (relecture « données », m6) — et **aucun contrôle ne le tient** : une
  retouche qui reprendrait l'heure du téléphone passerait au vert.

### Après le lot P — ce qui reste (25/10/2026)

Le détail est dans CLAUDE.md, « La base de postes — lot P » ; le cahier qui
l'a guidé est archivé en `docs/CAHIER-LOT-P.md`. La section 50 est sur la
vraie base depuis le 25/10 à 11 h 12 (heure de Paris), et l'essai par le
chemin de l'application a été fait le même jour, avec quatre comptes jetables
à Brest (A, B et P, puis A recréé avec la même adresse pour la limite de
1 000 postes), tous supprimés par le chemin de l'application : la base est
revenue à 0 poste. Les comptes rendus et les relectures cités entre
parenthèses (BASE…, ECRAN…, TEXTES…) sont des documents de travail de la
session : ils ne sont pas dans le dépôt.

**Les avertissements des commits `92c3804`, `1144750` et `7a8cc10` —
« NE PAS METTRE CETTE VERSION SUR LE TÉLÉPHONE » — ne valent plus** depuis le
25/10 : « Ma base de postes » trouve sa table. Vous pouvez faire `git pull`.
Aucun paquet nouveau, aucun module natif : rien à reconstruire.

**Toujours ouverts, et non recopiés ici** (voir « Après le lot 1 » et « Après
le lot T ») : faire ré-accepter les conditions — `VERSION` est passée au
`2026-10-24` avec ce lot, et rien ne compare encore la version acceptée à la
version en vigueur — ; le contrat de sous-traitance, qui devra couvrir aussi
la base de postes (un artisan peut y laisser le nom d'un client malgré
l'avertissement de la feuille) ; `mesure-devis` (voir « Après le lot 1 ») et
les essais SQL (§2.3), qui ne tournent qu'à la main. **Les deux preuves SIRET
`essai`** ont été réutilisées une fois de plus le 25/10, réécrites pour les
adresses de l'essai : elles sont toujours en base, et expirent d'elles-mêmes.

**À essayer sur votre iPhone** — votre compte principal, dans le build de
développement (plus dans Expo Go : depuis le 25/10, il est passé au SDK 58 et
ne sait plus ouvrir Opus — CLAUDE.md, « Expo Go ne peut plus ouvrir Opus »),
jamais l'icône « preview » du 17/10, et jamais le compte du frère.

**Essayé en bloc le 25/10** : « tout fonctionne correctement », et la base
porte trois postes rangés depuis votre téléphone, sur votre compte principal
(l'ajout d'un appui et une modification sont donc passés). Puis le deuxième
point, le plus utile : « si je rajoute une lettre, la proposition de phrase
reste la même » — le premier signe que la clé tourne sur le téléphone. Les
autres points n'ont pas eu de réponse un par un :

- [ ] dans un devis, une ligne chiffrée → « Ajouter à ma base » : la feuille
  propose le prix de la ligne, le clavier ne cache ni le prix ni le bouton ;
- [x] une ligne neuve où vous tapez la même phrase avec un s en plus, ou en
  majuscules : **une seule** proposition, la bonne en tête — essayé le 25/10
  (« si je rajoute une lettre, la proposition de phrase reste la même »), sans
  dire quelle lettre ni où ;
- [ ] tapez « Les » : rien ne doit être proposé ; « seuils » (si vous avez un
  poste « Seuil… ») : une seule proposition — un second témoin de la clé sur
  le téléphone, après la lettre ajoutée du point précédent ;
- [ ] la ligne ouverte en grand montre « Votre prix de référence » au-dessus
  de la quantité ; mettez un autre prix : « c'est voulu ? » apparaît sous le
  prix ; la liste du devis, elle, ne montre rien ;
- [ ] après « Changer ma référence », la ligne répond-elle au premier appui ?
  (deux fenêtres empilées laissent parfois, sur iPhone, un voile invisible qui
  avale les touches) ;
- [ ] « Ma base de postes » (depuis « Mes devis » ou « Mon profil ») :
  chercher, corriger une phrase, retirer un prix (deux appuis), retirer un
  poste ;
- [ ] jamais plus de trois propositions, la troisième visible clavier ouvert,
  et la virgule du pavé décimal dans le prix de référence ;
- [ ] la croix des feuilles se touche-t-elle bien, avec un gant ?
- [ ] avec VoiceOver, la référence est-elle lue avant le prix ?
- [ ] le correcteur du clavier change-t-il « placo » ou « BA13 » dans une
  phrase de la base ?
- [ ] dans le choix des métiers, « macon » trouve-t-il « Maçon » ? (sinon, le
  téléphone ne sait pas retirer les accents comme le fait le navigateur, et
  d'autres recherches d'Opus en pâtissent — pas la clé du lot P, qui ne s'en
  sert pas).

**À trancher avec vous, en voyant l'écran** — des choix d'écran faits sans
vous (relectures « écran » et « textes ») :

- [ ] **« réf. »** dans les propositions (« 60,00 € / m² · réf. du
  25/10/2026 ») : le mot entier ne tient pas à 320 points de large ;
- [ ] **la phrase de sortie raccourcie** : « Ce n'est pas le même travail ?
  Changez un mot de la ligne (un s, un accent ou une majuscule ne suffit
  pas). » ;
- [ ] **« Au jour »** pour l'unité « jour », la préposition des autres unités
  (« Au mètre carré », « À l'heure ») ; « À la journée » serait plus naturel ;
- [ ] **plus aucun retrait depuis la ligne** : la feuille renvoie à « Ma base
  de postes » (ECRAN2) ;
- [ ] **deux propositions de même phrase** se distinguent par l'unité et la
  fourniture ; le prix, c'est de couper la fin de la date (ou de « votre base,
  sans prix de référence ») — dès 390 points de large, quand l'unité et la
  fourniture s'écrivent toutes deux (ECRAN9) ;
- [ ] **la feuille « Ce poste existe déjà »** ne redit plus cette phrase sous
  son titre (le cahier la redisait) ;
- [ ] **pour une ligne écrite autrement qu'un poste**, la phrase du poste n'est
  écrite qu'une fois, dans la référence ;
- [ ] **sous « Confirmer la suppression » d'un client qui a des devis**, deux
  paragraphes rouges sous une ligne grise (« Définitif… ») (TEXTES1) : c'est
  le style des avertissements de cette fiche, à juger à l'écran.

**À faire relire (droit)** :

- [ ] **la fin de « Vos tarifs et vos prix »** dans les textes légaux
  (TEXTES4) : un texte opposable, récrit plus que la relecture ne le
  proposait — l'engagement de l'éditeur couvre désormais les phrases de la
  base de postes, et l'aveu « un engagement, pas une impossibilité » n'est
  écrit qu'une fois ;
- [ ] **le connecteur de lecture des sessions de travail** (`SupabaseLecture`)
  lit tout, RLS ignorée : est-il couvert par cet engagement (BASE7) ? Il ne
  sert qu'à relever la FORME des données, mais c'est une discipline, pas un
  verrou ;
- [ ] si un jour un devis imprime un « prix de référence » à côté d'un prix
  plus bas, cela pourrait se lire comme une annonce de réduction (CD12) :
  **aujourd'hui rien ne l'imprime**, et le lot 2 ne doit pas le faire sans
  avis.

**Au lot 2** :

- [ ] un devis venu d'une demande, **rouvert plus tard**, ne compare plus le
  nom du demandeur aux phrases qu'on range (l'avertissement « nom du client »
  de la feuille) : le devis n'en garde que la date et le budget. Une jointure
  de plus dans `unDevis` (`quote_requests`) le corrige (TEXTES9) ;
- [ ] un poste ajouté **avant** que le devis soit enregistré en base n'a pas
  de devis d'origine, et ne compte pas dans « les postes que vous en avez
  rangés » (TEXTES8) : rare ;
- [ ] `DevisScreen.js`, `ChoixClientDevis.js` et `ClientsScreen.js` disent
  encore « la base n'a pas répondu » — une cause qu'on ne connaît pas (relevé
  hors du lot) ;
- [ ] **l'origine d'une suggestion de la mémoire** (le point « Après le
  lot 1 ») : le lot P ne l'aggrave pas — « Ma base de postes » dit seulement
  « Ajouté le … depuis un de vos devis », jamais un mot de son objet — mais
  une proposition de la mémoire peut toujours dire « déjà écrit dans Salle de
  bains Martin » pendant que vous chiffrez le devis d'un autre client
  (TEXTES17).

**Au lot 4** (remplacé par 2c-5 ; la purge se fera avec l'écran de
ré-acceptation des conditions, votre réponse Q6 du 27/12 : « Après l'étape
2c-3b-4b », (h)) :

- [ ] la purge des devis jamais acceptés **ne touche pas la base de postes** :
  une phrase qui nomme un client survit à son devis. Le chemin d'effacement des
  textes légaux le dit déjà ; le mécanisme de purge devra le savoir.

**Un lot à part** :

- [ ] **la croix des feuilles du bas** (`FeuilleBas`) fait 18 × 20 points
  (environ 38 × 40 au doigt, par `hitSlop`) : sous les 44 points. `mesure-devis`
  la tolère parce que le voile ferme aussi la feuille ; la corriger touche
  toutes les feuilles du projet.

**Pour la base commune, un jour** (le cahier, C10 — des contraintes, pas un
travail) :

- aucun poste ne rejoint une base commune sans une case à part, **non
  cochée** par défaut ;
- le lien vers le devis d'origine ne part jamais ;
- un prix de référence est un prix **futur**, que l'artisan se fixe : jamais
  versable tel quel ;
- tant que le lien existe, c'est aussi le prix d'un devis précis, donc d'un
  client : à poser à l'avocat ;
- une phrase peut venir d'une bibliothèque sous licence (CPI L342-1) ;
- Opus n'« actualise » jamais les références de tout le monde d'un coup.

**Connus, et laissés tels quels, avec leur raison** :

- « 10cm » / « 10 cm » et « BA13 » / « BA 13 » restent deux phrases (votre
  réponse du 25/10) ; « travaux » / « travail » aussi (ce pluriel ne se fait
  pas en s) ; une **autre formulation** du même travail n'est pas reconnue :
  c'est l'agent, plus tard ;
- **un AJOUT tardif n'est pas couvert** : resté en route, réessayé, le poste
  retiré entre-temps, puis le premier envoi arrive — le poste revient (essai
  50, cas 17). Il se voit dans « Ma base » et se retire de nouveau ; une
  « pierre tombale » coûterait une table pour un seul cas ;
- une phrase collée en **forme décomposée** (un accent écrit en deux
  caractères, ce que fait parfois un PDF) a bien la même clé, mais l'écran
  dit qu'elle est rangée « sous « … » » (T21) : rare, et sans effet sur les
  propositions ;
- l'écran ne reconnaît que 38 caractères invisibles (et 25 espaces) quand il
  compare la forme d'une ligne à celle d'un poste (`formeVisible`), la base
  en retire 4 174 : une ligne qui ne diffère d'un poste que par un invisible
  rare dirait « sous « … » ». Cosmétique ;
- un client modifié qui envoie l'identifiant d'un poste d'un AUTRE artisan
  apprend que ce poste existe (refus 23505), et rien d'autre (BASE4) : c'est
  l'oracle déjà connu du lot 1, écrit en section 50.2, pas fermé — un
  identifiant aléatoire ne se devine pas ;
- **la base n'est relue, pendant la saisie, qu'une fois par session** : un
  poste ajouté depuis un autre appareil n'apparaît dans les propositions
  qu'après avoir rouvert « Ma base de postes » ou relancé Opus ;
- **la limite de lignes de l'API** vaut au moins 1 000 (mesuré le 25/10 : les
  1 000 postes d'un compte au plafond reviennent d'une lecture) ; sa valeur
  exacte n'est pas connue : relever un jour le plafond `OP018` demanderait de
  la remesurer d'abord ;
- **sur la vraie base, la clé n'a été comparée que sur le plan de base et les
  plans 1 et 14** d'Unicode : « tout Unicode » d'un bloc prend 4 minutes,
  trop pour une requête ; la parité complète est prouvée sur PostgreSQL 16 ;
- **sous Hermes, le moteur de l'iPhone, la clé n'a qu'un témoin** : une lettre
  ajoutée garde la même proposition (25/10). Sa parité complète n'est prouvée
  que sous `node` et PostgreSQL ;
- `normalize` reste appelé par `texte.js`, `clients.js` et `emetteur.js` ; la
  clé, elle, ne s'en sert pas ;
- `verifier-adresse` échoue parfois à travers le mandataire du conteneur : un
  échec isolé se relance avant d'accuser le code ;
- `verifier-devis` a rougi une fois, le 24/10, sous forte charge, sur « un cas
  de la file tourne sans planter » ; non reproduit en six relances. S'il
  revient, garder la sortie complète du contrôle avant de relancer.

**Avant de remettre son compte au frère** : vérifier qu'il ne porte **aucun
poste** — des phrases et des prix rangés pour essayer seraient remis avec le
compte, donc donnés à un autre artisan. L'essai se fait sur votre compte
principal, jamais sur le sien.

### Après le lot S-a — ce qui reste (26/10/2026)

Le détail est dans CLAUDE.md, « Le stockage et le badge suspendu — lot S-a ».
La section 51 est sur la vraie base depuis le 26/10 vers 6 h 37 (heure de
Paris), et le défaut R1 a été prouvé AVANT puis fermé APRÈS par l'API de
stockage réelle, avec un compte particulier jetable supprimé par le chemin de
l'application (base revenue à 14 comptes / 8 fiches / 21 publications).

**Les avertissements des commits `37783ad` et `a96b3e6` — « ne pas faire
`git pull` » — ne valent plus** : `git pull`, puis `npx expo start -c`.
Aucun module natif : rien à reconstruire.

**La suite du lot S**, dans l'ordre du cahier : S-b (demandes, blocage,
partenariats, réponses — vos réponses Q1 et Q2 du 25/10), S-c (compteurs,
dates, remontée — Q3 : 3 remontées par artisan et par semaine), S-d
(lectures, droits, export). Puis le lot 2 du devis.

**Reportés, et à ne pas oublier** :

- [ ] **`badge_suspendu_le` est lisible par tout compte connecté** (B4,
  mesuré sur la vraie base le 26/10). L'application ne la lit que pour sa
  propre fiche ; c'est une colonne à fermer avec les autres droits de colonne,
  dans S-d — **à l'étape M2**, pas encore faite (voir « Après l'étape M1d du
  lot S-d »).
- [ ] **Supprimer une publication laisse son entrée de portfolio** (une
  publication « Les deux »). Les textes le disent désormais ; la retirer aussi
  est **une décision à vous**.
- [ ] **Cloudinary** : relever le PAYS dans la console Cloudinary et l'ADRESSE
  de Cloudinary (`EDITEUR.hebergeurVideos` dans `src/data/legal.js`), signer
  son contrat de sous-traitance (DPA), et construire l'effacement des vidéos
  (`EFFACEMENT_CLOUDINARY`). `verifier-legal` refuse qu'Opus quitte `'essai'`
  sans les trois.
- [ ] **Un refus de l'administration invalide les DEUX pièces**
  (`admin_refuser_pro` remet le Kbis et l'assurance à « non validé »), même si
  une seule avait changé ; et **le renouvellement annuel d'une attestation
  suspend le badge** (votre décision « Garder la règle »). Les deux sont voulus
  aujourd'hui ; à dire aux artisans le jour où l'administration aura du monde
  à revoir.
- [ ] **Faire ré-accepter les conditions** : `VERSION` est passée au
  `2026-10-25`, et rien ne compare encore la version acceptée à la version
  en vigueur (préavis de quinze jours pour les professionnels, règlement
  2019/1150).
- [ ] **Les droits sur les musiques** des montages vidéo, avant toute
  ouverture au public.
- [ ] **La fonction `compte` liste 1 000 fichiers au plus par dossier**, sans
  page suivante : au-delà, des fichiers resteraient sans que sa réponse le
  dise. L'application lit maintenant sa réponse et dit quand un ménage est
  incomplet.
- [ ] **Le modèle local du stockage n'est pas celui de la production** (qui
  est versionné) : un essai SQL du stockage modélise, seul un essai par l'API
  réelle prouve.

**À essayer sur votre iPhone**, dans le build de développement : envoyer une
nouvelle attestation d'assurance depuis « Modifier mon profil » (sur un
compte PRO qui n'est pas vérifié, rien ne doit changer, sinon l'avertissement
« Envoyer une nouvelle pièce suspend votre badge » doit s'afficher avant) ; et
toucher une notification de commentaire sur une publication rangée dans un
chantier (elle plantait l'application jusqu'au 26/10).

### Après le lot S-b — ce qui reste (29/10/2026)

Le détail est dans CLAUDE.md, « Les demandes, le blocage, les partenariats,
les réponses — lot S-b ». **La migration est sur la vraie base depuis le
29/10 à 17 h 35** (heure de Paris), avec votre accord ; le relevé d'après est
identique à la simulation, et l'essai par le chemin de l'application a rendu
70 ✔ / 0 ✘ avec quatre comptes jetables à Brest, supprimés ensuite (base
revenue à 14 comptes / 8 fiches / 21 publications).

**Les avertissements des commits `aa95a41`, `d281d85` et `d4dbf78` — « ne pas
faire `git pull` » — ne valent plus** : `git pull`, puis `npx expo start -c`.
Aucun module natif : rien à reconstruire.

**Ce que le lot a fermé, et qui était listé plus bas** :

- [x] la base laissait envoyer un SOS à n'importe quel artisan, avec
  n'importe quel métier (OP025) — **mais pas la distance** : une urgence part
  vers un artisan qui prend ce métier et affiche ses tarifs, même hors de son
  rayon. Le rayon est une affaire de RECHERCHE, pas de droit ;
- [x] un compte qui se demande un devis, un rappel, une urgence, ou s'écrit
  à lui-même (contraintes « pas soi-même », posées `not valid` : les trois
  lignes « à soi-même » de la vraie base restent — les retirer vous
  appartient, le connecteur refuse un `delete`) ;
- [x] « X souhaite être rappelé » pour tout le monde : « X attend votre
  appel ».

**Reportés, et à ne pas oublier** :

- [ ] **Être bloqué se sait.** `est_masque()` répond aussi pour l'appelant,
  et un refus OP020 le laisse deviner. Les textes le disent (« elle peut
  s'en apercevoir »). Rendre le blocage indétectable demanderait de répondre
  des choses fausses : **une décision à vous**.
- [ ] **Il n'existe pas de bouton pour signaler un AVIS.** Les textes le
  disent au lieu de le promettre. À construire avec la modération des avis.
- [x] **Les essais SQL ne tournent pas dans `npm run verifier`** (§2.3) :
  l'essai 51 b voit toutes les formes de SQL qui rouvrent une règle, les
  contrôles de texte non. Le plus utile des chantiers d'outillage.
  **Fait le 26/11/2026 (étape 2c-E)**, à côté de `npm run verifier` et pas
  dedans (il doit passer sans base) : `npm run essais-sql`, et GitHub à
  chaque envoi ; ce qui reste : « Après l'étape 2c-E ».
- [ ] **Des compteurs d'abonnés sont faux sur la vraie base** — relevé de
  FORME du 27/10 : `followers_count` est PLUS HAUT que le vrai nombre sur 5
  fiches, les 5 du `seed.sql` (dont 3 « vérifiées » sans pièce). Aucun
  `likes_count` faux. Rien ne les recalcule : c'est le lot S-c (les
  compteurs), avec un nouveau relevé d'abord. **Le lot S-c ne les a PAS
  recalculés**, et c'est votre décision du 29/10 : ce sont les données de
  démonstration de la vraie base, « on n'y touche pas ». Depuis S-c, plus
  personne ne peut les écrire depuis un téléphone ; ils seront remis à
  leur vraie valeur avec ces données, avant l'ouverture.
- [ ] **`notifie_demande` est créée deux fois dans `schema.sql`** (exception
  connue, que `verifier-demo` lit) ; « annonces lecture pro », « annonce
  reponses lecture pro », « lecture reponses » et « lecture demandes »
  aussi, depuis avant le lot. À résorber, pas à imiter.
- [ ] **Les décisions de l'administration passent sous un blocage**
  (`demande_pro_nouvelle` n'est jamais tue) : voulu — une demande de compte
  pro doit pouvoir être examinée —, et l'écran d'administration comme les
  textes le disent.
- [ ] **Faire ré-accepter les conditions** : `VERSION` est passée au
  `2026-10-28`, et rien ne compare encore la version acceptée à la version
  en vigueur (préavis de quinze jours pour les professionnels).

**À essayer sur votre iPhone**, dans le build de développement, après
`git pull` et `npx expo start -c` : répondre à une demande (Découvrir →
Demandes), puis rouvrir la conversation par « Répondu · Écrire » ; bloquer
quelqu'un depuis sa carte puis le débloquer depuis Confidentialité ;
accepter ou refuser un partenariat ; et « Faire un devis » depuis « Pour
moi ».

### Le retour de l'iPhone du 29/10 — ce qui reste

Le détail est dans CLAUDE.md, « Le retour de l'iPhone du 29/10 ». Aucune
migration : `git pull`, puis `npx expo start -c`. Aucun module natif : rien
à reconstruire.

**Ce qui est fait** :

- [x] le clavier ne cache plus le texte en répondant à une demande (le
  composant qui fait monter la page est posé autour du corps de
  l'application, sans décalage écrit en nombre) ;
- [x] « Faire un devis » crée la fiche du client avec ce que la demande
  porte — nom, numéro, commune —, puis ouvre le devis dessus ; le même
  numéro déjà au carnet montre la fiche existante ; un doute (homonyme, pas
  de nom, adresse illisible, valeur refusée) ouvre la fiche avec sa raison ;
- [x] l'objet reste vide, et « Ce que le client a demandé » s'affiche
  au-dessus — jamais imprimé ;
- [x] les textes d'exemple des champs d'adresse (« 4 rue des Lilas »,
  « 13350 », « Charleval ») ne ressemblent plus à une adresse ;
- [x] **l'écran SOS range l'adresse COMPLÈTE**, commune comprise : avant,
  l'artisan recevait une rue sans savoir dans quelle ville.
- [x] **plus aucun texte gris de la fiche client ne ressemble à une
  donnée** (« Mme Martin », « 06 39 98 00 00 », « SCI des Verlusses »
  sont partis) ; les phrases de la fiche nomment le vrai bouton (« Ajouter
  ce client ») ; une ville trop longue a enfin son message ;
- [x] **les contrôles voient désormais les 56 défauts** qu'un relecteur a
  remis exprès dans le code (21 passaient sans un mot avant).

**À essayer sur votre iPhone** — **fait le 29/10** : « j'ai testé, tout
fonctionne correctement » (build de développement) :

- [x] répondre à une demande, puis écrire dans la conversation : la barre de
  saisie doit rester **juste au-dessus du clavier** ;
- [x] « Répondre » à une annonce dont l'auteur vous a déjà écrit (la
  conversation s'ouvre pendant que le clavier se ferme) : rien ne doit
  sauter ;
- [x] « Pour moi » → une demande acceptée → « Faire un devis » : le bandeau
  « … est dans votre carnet de clients », puis le devis, son client, sa
  commune, et la demande affichée au-dessus ;
- [x] « Faire un devis » une seconde fois → « Nouveau devis » : la fiche
  existante, avec « Choisir ce client pour ce devis ».

**À savoir, et à ne pas oublier** :

- [ ] **Le SOS envoie le nom et le numéro du compte du particulier**
  (`envoyerSos`, `OpusApp.js`), et le commentaire du code affirme que
  « l'écran du SOS le dit avant qu'on appuie » : **c'est faux**, l'écran
  n'en dit rien. Une phrase à poser sur l'écran SOS, à décider avec vous ;
- [ ] **une urgence rangée avant le 29/10** (la rue seule, ou la commune
  seule) ouvre la fiche pour vérification au lieu de la créer. Relevé sur la
  vraie base : **aucune** urgence réelle n'existe aujourd'hui (hors comptes
  d'essai) ;
- [ ] **le code postal d'une commune choisie dans la liste n'est pas
  repris** (c'est le plus petit de la commune) : une fiche créée depuis une
  urgence « commune » n'a que la ville. L'artisan complète s'il le sait ;
- [ ] le délai dépassé à la création de la fiche, et sa relecture par
  l'identifiant choisi sur le téléphone, ne sont éprouvés que par les
  contrôles — pas sur un vrai réseau coupé.
- [ ] la fiche ouverte pour une demande dont une valeur ne passe pas (un
  nom trop long, un code postal faux) marque le champ en rouge dès
  l'ouverture : tenu par le contrôle seulement, la démonstration n'a pas de
  telle demande ;
- [ ] `mesure-devis` (au navigateur) n'est toujours pas dans
  `npm run verifier` : il demande un serveur. Les décisions de ce retour
  sont désormais tenues AUSSI par les contrôles ordinaires, mais le parcours
  complet ne se rejoue qu'à la main.

### Après le lot S-c — ce qui reste (30/10/2026)

Le détail est dans CLAUDE.md, « Les compteurs, les dates et la remise en
avant — lot S-c ». **La migration est sur la vraie base depuis le 30/10 à
14 h 34** (heure de Paris), avec votre accord ; les 15 fonctions relevées
après sont identiques, au caractère près, à la simulation, et l'essai par le
chemin de l'application a rendu 43 ✔ (et un ✘ qui venait de l'essai
lui-même, refait juste) avec trois comptes jetables à Brest, supprimés
ensuite (base revenue à 14 comptes / 8 fiches /
21 publications / 4 avis, aucune remise en avant).

**L'avertissement du commit `728c60e` — « ne pas mettre cette version sur le
téléphone avant la migration » — ne vaut plus** : `git pull`, puis
`npx expo start -c`. Aucun module natif : rien à reconstruire.

**Reportés, et à ne pas oublier** :

- [ ] **Un compte supprimé par Supabase → Authentication → Users** (ou par
  `deleteUser` sans `preparer_suppression_compte()`) laisse ses avis et ses
  commentaires sans le drapeau `auteur_supprime` : l'avis s'affiche sous
  « Client », avec sa date, au lieu de « Compte supprimé ». Le chemin de
  l'application, lui, pose le drapeau. Antérieur au lot ; la réparation est
  un déclencheur sur `reviews` et `comments` qui pose le drapeau quand
  l'auteur passe à vide. Le compte anonyme du 14/09 n'a ni avis ni
  commentaire : le supprimer par ce chemin ne fait rien de faux.
- [ ] **L'historique des remises en avant (`remontees`) est gardé tant que
  le compte existe** — c'est ce que disent les textes. La règle n'en lit
  que les sept derniers jours ; une purge au-delà est possible, mais elle
  changerait les textes : une décision à vous.
- [ ] **La base ne connaît pas la version COURANTE des conditions.** Elle
  ne garde plus qu'une version qui a la forme d'une date plausible (une
  version inventée est rangée vide, mesuré sur la vraie base), mais un
  client modifié peut toujours écrire une date qu'il n'a pas lue. Et
  **faire ré-accepter les conditions** reste à construire : `VERSION` est
  passée au `2026-10-30`.
- [ ] **Les données de démonstration de la vraie base** (5 fiches du
  `seed.sql`, dont 3 « vérifiées » sans pièce, leurs abonnés comptés trop
  haut, 2 publicités) : votre décision du 29/10, « on n'y touche pas » ;
  les textes sont écrits pour ne pas être démentis par elles. **À régler
  avant l'ouverture.**
- [ ] **Pas de compteur « il vous reste N remises »** : c'est un choix, la
  base répond au moment de l'appui, avec la date. Si les artisans le
  demandent, il faudra une fonction qui lise l'historique complet.

**À essayer sur votre iPhone**, dans le build de développement, après
`git pull` et `npx expo start -c` : l'onglet « Tout » du fil ; la loupe →
« Comment le fil est ordonné » ; toucher une vidéo du fil (le plein écran ne
doit montrer que des vidéos) ; « Mes publications » depuis votre profil.
**Attention : « Remettre en avant » sur votre compte principal fait une
VRAIE remise en avant**, visible de tous, et compte dans vos trois de la
semaine — à faire sur une publication que vous voulez vraiment remonter.

### Pendant le lot S-d — ce que la relecture a laissé ouvert (30/10/2026)

La relecture adverse de la première version a trouvé 26 constats (25
confirmés). Ceux qui sont corrigés sont dans CLAUDE.md (section du lot S-d) ;
ceux-ci restent, et chacun a sa raison :

- [ ] **Deux professionnels peuvent ouvrir une seconde conversation, dans
  l'autre sens** (A client de B, puis B client de A) : la clé unique porte
  sur la paire ORDONNÉE. Sans fuite ; deux fils pour les mêmes personnes.
  À régler avec la messagerie entre pros.
- [ ] **La règle « deux particuliers ne s'écrivent pas » vaut aussi pour
  l'administration** : un administrateur qui serait un compte particulier ne
  pourrait plus répondre par la messagerie. Aujourd'hui le seul
  administrateur est un compte pro, donc la promesse de la politique tient.
  **Un administrateur doit rester un compte professionnel**, ou il faudra
  une porte à lui.
- [ ] **Aucune limite de dépôt de signalements par compte.** La base relève
  désormais l'auteur et l'extrait du vrai contenu (OP026) et l'export est
  borné, mais un compte peut encore remplir la file de l'administration en
  signalant mille contenus différents. Une limite par jour, à poser avec le
  back-office.
- [ ] **Même chose pour les demandes de devis, de rappel et d'urgence** :
  l'export de l'artisan est borné, sa liste « Pour moi » ne l'est qu'à 200.
  Une limite de dépôt par client et par jour.
- [ ] **Un signalement qui visait un de vos contenus garde son court
  extrait et l'identifiant technique de votre compte après la suppression
  de celui-ci** (`cible_auteur_id` n'a pas de clé étrangère). Les textes le
  disent désormais ; vider `cible_auteur_id` à la suppression est une
  décision à prendre (le signalement servirait encore à la modération, sans
  dire à qui il se rapportait).

### Après l'étape M1d du lot S-d (02/11/2026)

La migration M1d est sur la vraie base depuis le 02/11 (détail dans
CLAUDE.md, « Ce que chacun lit des autres — lot S-d, étape M1d »). Les
avertissements « pas de `git pull` » des commits du lot ne valent plus.

**À vous, maintenant :**

- [x] **`git pull`, puis `npx expo start -c`**, et l'essai sur l'iPhone —
  **fait le 02/11** : « tout fonctionne sur mon iPhone »
  (aucun module natif : rien à reconstruire). Ce qui a changé et se voit :
  la fiche d'un particulier (son nom, sa ville pour un compte pro, ses
  demandes) ; « Envoyer un message » n'apparaît plus entre deux
  particuliers ; signaler un contenu ; « Récupérer mes données », plus
  complet. **Fermez Opus sur l'iPhone le jour où l'on applique M2.**

**Ensuite, l'étape M2** — votre téléphone a déjà le code qui la supporte
(le `git pull` de M1d) ; ce qui reste, c'est l'ordre :

- [x] **FAIT le 02/11/2026 au soir** (CLAUDE.md, « Ce que chacun lit des
  autres — lot S-d, étape M2 ») : appliquée, essayée par le chemin de
  l'application (43 vérifications justes) et au navigateur.
- [x] **À vous, maintenant : `git pull`, puis `npx expo start -c`**, et
  l'essai sur l'iPhone — **fait le 02/11** : « oui tout fonctionne
  correctement ». Ce qui se voit : la phrase sous « Ville » d'un compte
  particulier, dans « Modifier mon profil », et la section « Ce que les
  autres voient de vous » de la politique de confidentialité. **Le lot S
  est terminé** ; ses cahiers sont dans `docs/CAHIER-LOT-S.md`.
- [x] fermer, par des droits de colonne, la ville, le code postal et la date
  d'inscription de `users` (liste blanche : `id`, `type`, `nom`,
  `avatar_url`), et les huit colonnes privées des fiches pro
  (`badge_suspendu_le`, `verification_note`, `demandes_vues_le`,
  `agent_propositions`, `siret`, `rge_numero`, `code_insee`, `created_at`).
  Construite, relue (quatre relecteurs, 23 constats, corrigés), simulée sur
  une imitation de la vraie base : elle attend votre accord.
- [x] **NOUVEL ORDRE pour M2 (relecture du 02/11, T-M2-7) : la base
  D'ABORD, puis votre `git pull`.** Les textes nouveaux (« Ce que les autres
  voient de vous », `VERSION = '2026-11-02'`) décrivent l'état APRÈS M2 :
  tirés avant, ils affirmeraient une protection que la base ne tient pas
  encore. Votre application actuelle, elle, ne lit déjà plus aucune colonne
  fermée (relevé dans les journaux de Supabase) : elle ne casse pas quand M2
  passe. **Fermez Opus sur l'iPhone pendant qu'on l'applique.**

**Ce que les relectures du lot laissent ouvert :**

- [ ] **Les copies temporaires des photos ne sont pas effacées à la
  déconnexion** (le cache d'images, lui, l'est). Les textes le disent.
- [ ] **Un signalement déposé AVANT M1d** gardait l'auteur et l'extrait que
  le téléphone envoyait. La vraie base n'en compte qu'un, et il porte le bon
  auteur : rien à corriger aujourd'hui.
- [ ] **Aucune longueur maximale sur le nom d'un compte** (`users.nom`).
  L'export le compte dans sa taille, mais un nom de plusieurs Mo reste
  possible. Une contrainte, à poser avec le prochain lot qui touche `users`.
- [ ] **Le refus OP026 dit qu'un identifiant ne mène à rien de signalable
  pour vous.** Sur une publication, publique de toute façon, ça n'apprend
  rien ; à garder en tête le jour où l'on signalera une cible privée.
- [ ] **`notifie_demande()` est définie DEUX fois dans `schema.sql`**
  (sections 24 et 37, depuis le 06/10) : la seconde gagne au rejeu. C'est la
  règle « une fonction ne se définit qu'à un endroit », violée avant ce lot ;
  trouvé en préparant l'essai. À fondre en une.
- [ ] **Un visiteur sans compte peut encore ÉCRIRE dans 25 tables** au
  niveau des droits de table (`insert`, `update`, `delete` accordés d'office
  par Supabase à `anon`) — dont les fiches pro. Les règles RLS l'arrêtent
  aujourd'hui (celles qui valent pour `anon` demandent `auth.uid()`, vide
  pour un visiteur ; mesuré par la relecture sur les fiches pro seulement :
  une insertion y tombe sur OP010, une modification ou une suppression sur
  zéro ligne), mais un droit
  qui n'a aucune raison d'exister ne devrait pas attendre qu'une règle le
  rattrape (la leçon de la section 18.2). Un `revoke` général, dans un lot à
  part, avec le relevé « avant / après » de chaque écriture d'un visiteur
  (relecture M2, BASE-2).
- [ ] **`loadAll` avale l'échec de `mes_conversations()`** : si cette
  lecture tombait, Messages resterait vide sans un mot (relecture M2,
  APP-M2-2). La fonction est désormais gardée (liste fermée dans
  `verifier-lectures`, appelée par l'essai 51d) ; l'écran, lui, devrait dire
  « Lecture impossible » comme ailleurs.
- [ ] **Passer en compte professionnel rend public le NOM du profil
  particulier** : `devenir_pro()` le recopie dans le nom et l'entreprise de
  la fiche, lisibles sans compte. Les textes le disent depuis M2. Le changer
  (demander le nom de l'entreprise au lieu de le recopier) suppose d'abord
  une mise à jour de l'application : à décider avec vous.
- [ ] **Le texte d'exemple du champ « Votre nom » est un vrai prénom**
  (à l'inscription et dans « Modifier mon profil »), et
  `src/data/legal.js` cite un nom complet dans un commentaire. Trouvé le
  02/11 en relisant la branche particulier. Un texte d'exemple qui
  ressemble à une donnée est lu comme une donnée (29/10) : « Prénom N. ».
- [ ] **Le signalement de l'essai du 02/11 reste en base**, clos
  (« rejeté », avec une note qui dit que c'est un essai) : le connecteur
  refuse de supprimer une ligne. Il ne gêne rien ; le supprimer est un geste
  à vous, dans l'éditeur SQL, si vous le souhaitez.

### Après le lot 2a — ce qui reste (03/11/2026)

> **La migration du lot 2a est APPLIQUÉE sur la vraie base depuis le
> 04/11/2026**, avec votre accord, Opus fermé sur l'iPhone (voir CLAUDE.md,
> « Réduction, acompte, validité — lot 2a »). Les avertissements « ne faites
> pas `git pull` avant la migration » des commits du lot ne valent plus.
>
> **Elle a changé la date « modifié » de deux de vos brouillons**
> (relecture finale, RBM-2), comme annoncé avant l'accord. Le rattrapage du
> total toutes options comprises (`schema.sql`, section 49.6 ter) a récrit
> les 2 devis de la vraie base qui avaient un total ; leurs montants n'ont
> pas bougé (relevé après). Dans « Mes devis », ils sont remontés en tête,
> « modifié » le 04/11 ; une suggestion de prix venue de l'un d'eux est
> datée de ce jour-là. Le commentaire de 49.6 ter ne dit encore que « les
> totaux ne bougent pas » : la phrase s'ajoutera au prochain changement de
> `schema.sql` (la migration a été construite et simulée sur sa version
> d'alors, on ne le retouche pas pour un commentaire).

Le lot 2a (la réduction, l'acompte, la validité, le total toutes options
comprises, la carte « Conditions ») a été relu de façon adverse le 03/11.
Cette section commence par ce que la relecture « contrôles et droit » laisse
ouvert sur les **aides de droit** de la carte (constats CONTROLES-8, 9, 11 et
12, des documents de travail de la session, pas dans le dépôt) ; le reste du
lot s'y ajoutera. Les articles cités ont été relus dans le dump LEGI local du
17/10/2026 et dans les textes copiés pendant le lot 1, **pas sur Légifrance en
direct**.

**Les aides corrigées le 03/11, dans le sens prudent** (`src/lib/devis.js`,
`src/components/ConditionsDevis.js`, comparées mot pour mot par
`verifier-devis`) : le 8e jour dit « recevoir aucun paiement, pas même un
chèque » et nomme la petite entreprise de L. 221-3 et la seule exception
(entretien ou réparation urgents, expressément demandés, pour le strictement
nécessaire **à l'urgence**) ; la nature de l'acompte dit la rétractation de
14 jours et dit la présomption d'arrhes comme une POSITION de
l'administration ; la retenue de garantie dit à qui l'opposition est notifiée
(au consignataire, ou à la caution, par lettre recommandée) et que la caution
est « personnelle et solidaire ». Ce sont des AIDES pour l'artisan ; le texte
qui s'imprimera sur le devis s'écrit en 2c, avec le juriste.

**Contre-vérifiées le 04/11** (relues contre les articles, même dump) : trois
phrases disaient encore moins que la loi, et sont corrigées. « Strictement
nécessaires » tout court se lisait « nécessaires au chantier » : c'est
« nécessaires **à l'urgence** » (L. 221-10 4°). L'exemple d'exception à la
rétractation, « un dépannage urgent », laissait croire que tout un devis de
dépannage y échappe — le sens qui expose l'artisan (sans formulaire de
rétractation, le délai du client s'allonge de douze mois, L. 221-20, et
l'absence du formulaire est punie, L. 242-6) : il dit « le strict nécessaire
d'un dépannage urgent », et « s'il se rétracte, vous lui rendez tout » au lieu
d'un « alors » qui se lisait « dans ce cas d'exception ». Et la phrase de la
retenue disait « Elle vous revient… (ou à la caution) » juste après « Elle
n'est pas retenue si vous fournissez une caution » : elle nomme maintenant les
deux cas de l'art. 2 — la somme retenue revient, **ou la caution est
libérée**. « Seule exception » (le 8e jour) reste plus étroit que L. 221-10,
qui en compte trois autres qu'un devis de travaux ne rencontre pas (abonnement
à un quotidien, services à la personne d'un organisme agréé, ventes en
réunion) : c'est voulu, c'est le sens prudent.

**La « date du devis » sera la date de REMISE (lots 2b et 2c) :**

- [ ] Le lot 2a range une validité en JOURS (`validite_jours`) et n'a encore
  **aucune date du devis** : la table ne porte que `created_at` (la naissance
  du BROUILLON) et `modifie_le`. C'est déjà décidé (`docs/PLAN-DEVIS.md`
  §2.0) : la date imprimée est `remis_le`, posée par la base à la remise, et
  `created_at` ne s'imprime jamais. L'aide de la carte le dit dès
  maintenant — « À compter de la date du devis, celle qui sera imprimée
  dessus : le jour où vous le remettrez au client, pas celui où vous l'avez
  commencé » —, et **2c ne doit pas la démentir** : un brouillon commencé en
  septembre, remis en novembre, « valable 30 jours », ne doit pas arriver
  périmé chez le client.
- [ ] **La règle qui passe des JOURS à une DATE s'écrit en 2c**, et elle a
  deux pièges (contre-examen de CONTROLES-12) : le plan décrit la validité
  comme une DATE choisie au calendrier (`validite_jusqu_au`) quand le lot 2a
  range des jours ; et il la pose à la PRÉPARATION (`preparer_remise_devis`)
  alors que `remis_le` naît à la CONFIRMATION (`confirmer_remise_devis`) —
  deux instants qui peuvent tomber de part et d'autre de minuit. La date de
  fin imprimée se compte depuis la date IMPRIMÉE, à l'heure de Paris.

**À faire relire par un juriste, avant le texte IMPRIMÉ (2c) :**

- [ ] **La présomption d'arrhes vaut-elle pour un devis du bâtiment ?**
  L. 214-1 : « sauf stipulation contraire », une somme versée d'avance est
  des arrhes. Mais **L. 214-3 écarte tout ce chapitre pour les « commandes
  spéciales sur devis »**. L'administration (service-public.fr, fiche F31144)
  applique pourtant la présomption aux devis de travaux, et
  `docs/PLAN-DEVIS.md` écrit « la présomption ne joue probablement pas ».
  L'aide dit aujourd'hui « l'administration considère… » : une position, pas
  la loi. La nature se CHOISIT à chaque devis, sans défaut : la réponse ne
  change que ce que voudrait dire un acompte sans nature — or un acompte
  sans nature est déjà un motif de refus de la remise (lot 2b).
- [ ] **L. 242-7 n'a pas été relu** : il manque au dump local. Le plan lui
  rattache le paiement reçu avant le 8e jour (« exiger ou obtenir », deux ans
  et 150 000 €). À relire avant d'imprimer la moindre échéance d'acompte.
- [ ] **Les exceptions à la rétractation, sur le texte imprimé.** L'aide dit
  « sauf exceptions (par exemple, le strict nécessaire d'un dépannage urgent
  qu'il vous a expressément demandé chez lui) ». Le devis devra dire lesquelles valent
  pour LUI : L. 221-28 8° (entretien ou réparation urgents demandés au
  domicile, dans la limite du strictement nécessaire pour répondre à
  l'urgence) et L. 221-2 12° (construction neuve, « transformation
  importante » d'un immeuble existant — où commence-t-elle ?).
- [ ] **Ce que l'aide tait, à dessein : la part déjà faite.** Elle dit « s'il
  se rétracte, vous lui rendez tout ce qu'il a versé » (L. 221-24). Mais si le
  client a expressément demandé que les travaux commencent avant la fin des
  14 jours (sur papier, pour un devis signé hors de vos locaux), il doit la
  part déjà faite (L. 221-25) — et, les travaux entièrement faits avec son
  accord exprès et sa reconnaissance qu'il perd ce droit, il ne peut plus se
  rétracter (L. 221-28 1°). L'aide se trompe donc dans le sens prudent ; le
  texte imprimé, lui, devra savoir si cette demande existe.
- [ ] **« Hors établissement » ne veut pas dire seulement « signé ailleurs
  que dans vos locaux ».** L. 221-1 2° : c'en est un aussi quand le client
  vous a fait venir lui-même (a), et quand il signe DANS vos locaux juste
  après que vous l'avez sollicité chez lui ou sur le chantier (b). Les aides
  disent « hors de vos locaux (chez le client, sur le chantier) » et
  concluent « comptez ce délai » : c'est prudent. Mais quand 2b demandera où
  le devis est signé, la question devra couvrir le cas (b).
- [ ] **L. 221-3 dans les deux sens.** L'entreprise de cinq salariés au plus,
  pour des travaux hors de son activité principale, a le délai de sept jours
  ET la rétractation — pour un devis signé hors de vos locaux seulement, pas
  à distance — mais PAS la présomption d'arrhes (L. 214-1 ne vise que le
  consommateur). Le texte imprimé devra savoir qui est le client : 2b
  demandera où le devis est signé, rien ne demande encore la taille d'une
  entreprise cliente ni son métier.
- [ ] Toujours ouverts depuis le lot 1 (« Après le lot 1 », plus haut) :
  l'assiette de la retenue de garantie (HT ou TTC), et une retenue sur un
  paiement unique.
- [ ] **La phrase de la retenue n'est PAS le texte imprimé** (relecture
  finale, TC-6). `PHRASE_RETENUE` est une aide écrite pour l'artisan : « par
  vous deux », « si vous fournissez une caution », « vous revient », « vos
  obligations ». Imprimée sur un devis — que lit le CLIENT —, « vous »
  désignerait le client, et lui dirait que la somme retenue lui revient. Le
  texte imprimé nommera « l'entrepreneur » et « le maître de l'ouvrage » ; il
  s'écrira en 2c, avec le juriste, dans une constante À PART, comparée mot
  pour mot à son tour. **`docs/CAHIER-LOT-1.md` (lignes 243 et 436) promet
  encore que le lot 2 l'imprimera « telle quelle » : c'est dépassé.** C'est
  une archive, elle ne se modifie pas ; c'est ici qu'on dit qu'elle a vieilli.
  **(30/11/2026, 2c-2)** : le texte imprimé est écrit, pour l'aperçu, dans une
  constante à part (`OPUS.retenue`, `src/data/mentions-devis.js`) qui nomme
  « l'entrepreneur » et « le maître de l'ouvrage » ; reste la relecture du
  juriste (J-V9, n° 8 ; « Après l'étape 2c-2 », (c)).

**Ce qui n'a pas été vérifié :** les aides, plus longues, ont été mesurées au
navigateur à 320 et 390 points de large (en démonstration) ; ni au doigt sur
l'iPhone, ni lues par VoiceOver.

**Ce qui reste du lot 2a — l'écran, les contrôles, les essais** (relecture
finale du 04/11/2026 et ses corrections ; les comptes rendus sont des
documents de travail de la session, pas dans le dépôt) :

- [ ] **Rien de la relecture finale n'a été vu sur l'iPhone** : la gélule
  « Option non enregistrée. La corriger » au doigt, ce que VoiceOver annonce
  (« La réduction est maintenant retirée du devis »), le clavier sous la
  carte « Conditions », Hermes. Tout a tourné sous `node` et dans Chromium.
- [ ] **`mesure-devis` n'est pas dans `npm run verifier`** (il lui faut un
  serveur). C'est pourtant lui seul qui voit une aide de droit cachée par une
  vue posée AUTOUR de la carte « Conditions », ou par un composant changé
  ailleurs (la couleur de l'aide de `Interrupteur`, dans `ui.js`) : mesuré le
  04/11, le contrôle de texte reste vert dans ces deux cas, `mesure-devis` les
  refuse. Le contrôle de texte (`verifier-devis`, TC-2) ne juge que ce qui est
  ouvert entre le début du CONTENU de la carte et chaque aide. **À lancer
  avant toute livraison qui touche l'écran du devis.**
- [x] **`npm run verifier` ne joue toujours aucun essai SQL** (§2.3). Les deux
  essais du lot 2a annoncent désormais leur nombre EXACT d'erreurs — 27 pour
  `essais-section-49-conditions.sql` ; 4 pour
  `essais-section-49-rattrapage.sql`, dont 2 « P0001: Rattrapage du lot 2a »
  —, parce qu'une erreur annoncée qui MANQUE ne laisse aucun `f` (la garde de
  49.6 ter neutralisée : 2 erreurs au lieu de 4, zéro `f`, mesuré). Ce compte
  ne se lit qu'en jouant l'essai ; `verifier-devis` tient seulement que
  l'annonce est là et que les ordres joués sont ceux relus.
  **Fait le 26/11/2026 (étape 2c-E)** : `npm run essais-sql` compare à chaque
  passage le compte que ces essais annoncent au compte vu, et GitHub à
  chaque envoi.
- [ ] **La liste fermée des ordres fabriqués (`execute <chaîne>`) et les
  empreintes des essais du lot 2a se décident** : toute section future qui
  ajoute un `execute`, tout cas ajouté à un de ces essais, met à jour la liste
  (avec sa raison) ou l'empreinte, après avoir rejoué l'essai sur une base
  neuve (`node scripts/verifier-devis.mjs --empreinte-essais`).
- [ ] **Seul un refus du PLAFOND met des colonnes à part dans la file
  d'écriture** (F1) : l'objet changé après une réduction refusée repart seul.
  Les autres refus définitifs de l'en-tête (OP013, OP020, une contrainte
  `devis_*_check`) refusent encore toute l'écriture avec eux. Rare — le
  plafond ne mord qu'avec un devis qui frôle 100 M€ —, mais pas fermé.
- [ ] **Après une coupure réseau**, la phrase de l'en-tête reste générale, et
  la réduction tenue à part ne repart qu'au prochain changement des totaux
  (« Réessayer » ne la libère pas).
- [ ] **Un refus « brouillon »** (le devis refusé à sa création) : une ligne
  qu'on change repart encore, et reçoit le même refus tant que la bande n'est
  pas réglée. **Déplacer une ligne refusée** la renvoie aussi, refusée pareil.
- [ ] **OP014, OP016, OP017 et 22003 restent « réessayables »** alors qu'ils se
  répètent à l'identique : « Réessayer » les renvoie pour rien.
- [ ] **La garde de sortie n'a pas de bouton « La corriger »** : elle laisse
  partir ou rester, sans renvoyer.
- [ ] **La prédiction du renvoi et la base peuvent ne pas être d'accord** (une
  base qui refuse quand même) : un renvoi, puis plus rien ; l'état reste dit.
- [ ] **Deux gardes sans contrôle à elles** : `dejaReparti`, dans la file (elle
  empêche de renvoyer sans fin une écriture refusée ; dans le flux normal, la
  retirer ne change rien), et le commentaire corrigé d'`erreurs.js` sur le
  refus du plafond.
- [ ] **Le lien `node_modules/node_modules`** du dépôt pointe vers
  `node_modules` lui-même (créé le 26/10, non versionné). Sans effet dans le
  dépôt ; mais une copie faite par `cp -al` pour un essai au navigateur charge
  alors deux copies de React et ne démarre pas (« Invalid hook call ») : on
  retire le lien sur la COPIE. Le retirer du dépôt : à décider.
- [x] **La migration** — appliquée le 04/11/2026 sous sa forme gardée (un
  seul ordre, son md5 vérifié avant toute exécution), après un relevé de la
  forme de la vraie base, Opus fermé. Empreinte comparée après : identique à
  l'imitation migrée.
- [x] **Un renvoi automatique du plafond et un geste en même temps** (contre-
  vérification finale, N1) — **corrigé le 04/11** : la file compte les gestes
  de l'artisan par clé (`gestesDe`), et `creerRenvoisAutomatiques` (devis.js)
  ne prend un échec pour celui du renvoi automatique que si l'artisan n'a pas
  écrit sur la clé depuis. Une ligne remontée PENDANT son renvoi automatique,
  refusée, vibre et s'annonce à VoiceOver. `verifier-devis` le fait tourner
  sur la vraie file (section 39 c bis) ; six sabotages, les six refusés.
  **Pas vérifié sur l'iPhone** (VoiceOver).
- [ ] **`verifier-devis` exige une FORME pour les aides de la carte
  « Conditions »** (N2) : `<Text style={s.aide}>{AIDE_…}</Text>`, un seul
  import de `../lib/devis`, un titre en chaîne simple. Du code juste écrit
  autrement (`style={[s.aide]}`, `libelle={'…'}`, une seconde ligne
  d'import) est refusé aussi. C'est voulu ; le message le dit désormais
  (« introuvable sous la forme attendue… c'est la forme de ce contrôle qu'on
  met à jour, avec sa raison ») au lieu de laisser croire l'aide cachée. Le
  jour où une aide recevra un style conditionnel, le contrôle s'apprend en
  même temps.

### Les décisions du 09/11/2026 — ce qu'elles ajoutent à faire

Le détail : `docs/PLAN-DEVIS.md` 10.19.

- [x] **2b-2 : la déclaration sur l'honneur du n° de TVA** que VIES refuse
  (une case à cocher, datée par la base, gardée comme preuve) ; réécrire les
  textes légaux qui disent « Aucune vérification par un humain n'existe
  encore pour cette décision ». **Fait le 10/11/2026** (étape 2b-2, plus
  bas).
- [x] **2b-2 : « pour qui le client commande »**, proposé depuis une fiche
  « particulier » et confirmé par l'artisan ; SCI, syndic et association
  traités comme un particulier. Pas de question sur le moment de la
  signature : le cas le plus protecteur reste. **Fait le 10/11/2026**
  (« À quel titre ? »).
- [x] **2c : le tri des devis remis** — « en attente », « à modifier »,
  « accepté », « refusé », dans des zones à part, réversible ; « à modifier »
  fait une nouvelle version, jamais une retouche du devis remis. **Fait** : les
  cases le 28/12/2026 (2c-5a), la nouvelle version le 02/01/2027 (2c-5b) ;
  l'essai sur l'iPhone n'est pas fini.
- [ ] **Après 2c, un lot à part : la signature par le client dans Opus**,
  et l'artisan prévenu quand le client ouvre le devis — après l'avis du
  juriste (régime à distance, preuve de la signature, client sans compte).

### Après l'étape 2b-1 — ce qui reste (08/11/2026)

> **La migration de 2b-1 est APPLIQUÉE sur la vraie base depuis le
> 08/11/2026 à 16 h 44**, avec votre accord, Opus fermé (CLAUDE.md, « Ce
> qu'il manque pour remettre ce devis — étape 2b-1 »). Les avertissements
> « ne faites pas `git pull` avant la migration 2b-1 » des commits de
> l'étape ne valent plus : `git pull`, puis `npx expo start -c`, suffisent
> (aucun module natif).
>
> **Et la règle du 08/11, « Accélérer »** : une seule relecture par étape ;
> seul un défaut qui perd des données, affiche quelque chose de faux ou
> touche à la sécurité relance un tour. Les petits défauts d'affichage dans
> des cas rares viennent ICI, avec leur mesure. Les comptes rendus cités
> (`BANC7-X1`, `RELIRE…`) sont des documents de travail de la session, pas
> dans le dépôt.

**À essayer sur votre iPhone** (le build de développement, après
`git pull` et `npx expo start -c`) — rien de 2b-1 n'y a encore tourné :

- [ ] Un devis où une ligne est incomplète : la ligne « Pour le remettre »,
  sous le bandeau, est plus haute (≈ 110 points sur votre iPhone 16) et
  **ne bouge pas** pendant que vous tapez dans l'en-tête. Rien n'est coupé.
  C'est le prix de « garder la grande place » (06/11) : à juger à l'œil.
- [ ] Retirez cette ligne incomplète, puis tapez le délai : la ligne reprend
  sa hauteur ordinaire au retrait, et rien ne bouge ensuite.
- [ ] Touchez la ligne : la carte s'ouvre. « Écrire le délai » donne la main
  au champ (le clavier monte) ; « Choisir la validité » ouvre « Conditions »
  sur ce champ, et « ‹ » revient à la liste ; « Lire la suite » se touche au
  pouce.
- [ ] Un bouton de « Votre entreprise » ouvre « Mon entreprise » sur sa
  section ; en la refermant, la ligne dit « Mise à jour de la liste… », puis
  le compte revient. **« Votre entreprise » reste allumée tant que VIES
  refuse votre n° de TVA : c'est attendu.**
- [ ] En mode Avion, changez une ligne : elle passe « Non enregistrée —
  Réessayer » (tout de suite, ou au bout de quelques secondes) et la ligne
  du haut grandit une fois. Réseau revenu, « Réessayer » — ou fermer sa carte sans rien changer :
  **rien ne bouge** avant qu'elle soit enregistrée.
- [ ] VoiceOver sur la carte (chaque bouton dit son libellé, puis où il
  mène ; rien d'invisible n'est lu), et un texte agrandi (Réglages →
  Accessibilité) : rien ne se chevauche.

**Défauts d'affichage connus, dans des cas rares** (décision « Accélérer ») :

- [ ] **BANC7-X1** — un devis près du plafond (99 999 999,99 €) dont vous
  changez l'objet pendant l'envoi d'une réduction que le plafond refuse :
  la ligne fait 74 → 110 → 74 → 110 au lieu de 74 → 110, et la rangée
  dessous bouge deux fois de 36 points. La réduction n'a jamais cessé d'être
  hors du compte. La correction tient en trois lignes de
  `src/lib/file-ecriture.js`, dans la branche du refus partiel : quand
  l'en-tête attend déjà et que le refus est tenu, marquer le reste comme un
  renvoi (`else if (aPartIci.length && attente.includes(e.cle) &&
  tenueGardee(e)) e.renvoi = devisEnBaseIci();`). À poser AVEC son cas dans
  `verifier-devis` et sa mesure dans `mesure-devis`.
- [ ] **« Réessayer » sur une ligne rendue incomplète pendant un envoi qui a
  échoué** renvoie la dernière version VALIDE, pas ce que l'écran montre
  (lu dans le code, non mesuré à l'écran). À trancher : voulu (la version en base revient), ou ne pas offrir
  « Réessayer » sur une telle ligne.
- [ ] **« Poste suivant » enregistre la carte deux fois** (`posteSuivant`,
  puis `ouvrirCarte`) : sans dommage aujourd'hui (la même valeur), mais une
  écriture de trop sur une ligne en échec. À corriger dans l'écran.
- [ ] **Une écriture ordinaire qui échoue pendant que la même attend
  derrière elle** n'est pas marquée comme un renvoi ; aucun saut ne se voit
  parce que React rend ensemble l'échec et le départ suivant. Fragile : si
  la file attendait un jour quoi que ce soit entre les deux, la ligne
  battrait 110 → 74 → 110 (même chose pour le reste d'un refus partiel).
- [ ] **« Mon entreprise » ouverte par-dessus la saisie** n'est ni une carte
  ni une feuille de l'écran : une écriture qui finit pendant que vous y
  tapez change la hauteur de la ligne dessous ; au navigateur, le clavier
  peut se fermer (lu dans le code, non reproduit). À juger sur l'iPhone ; la parade serait de dire à la saisie qu'une
  fenêtre la couvre.
- [ ] **Le rattachement d'un SIRET n'est pas gardé par la fermeture de
  « Mon entreprise »** (lot 0a, antérieur) : on peut la fermer pendant, la
  liste se relit avant lui, et « Votre entreprise » reste celle d'avant
  jusqu'à la relecture suivante (lu dans le code, non reproduit).
- [ ] **Entre la fin d'une écriture et la relecture des totaux**, la ligne
  dit le compte d'avant comme s'il était sûr, le temps d'une requête (jamais
  vu en démonstration, où tout est instantané) ; et une relecture des totaux
  RATÉE laisse la grande place jusqu'à la liste suivante.
- [ ] **Un message en anglais possible** : une erreur 42883 non qualifiée
  (« function … does not exist ») suit le chemin ordinaire, son texte brut
  derrière la phrase générique — dans un cas qui ne devrait jamais arriver.

**À vous de trancher, ou à vous montrer :**

- [ ] **Le n° de TVA absent est-il « la loi » ou « une règle d'Opus » ?**
  `conso_tva_intra` est étiqueté « Règle d'Opus » (votre réponse du 05/11) ;
  or quand AUCUN numéro n'est écrit, c'est la loi qui le demande (R. 111-2
  5°) — la règle d'Opus n'est que la reconnaissance par VIES. Couper en deux
  motifs, ou commencer la phrase par la loi.
- [ ] **128 points au lieu de 110 sur un écran de 320** (le plus petit
  iPhone) : la place réservée vient de la phrase « 444 lignes ne sont pas
  enregistrées… ». Dire « Plusieurs lignes… » au-delà de 100 la ramènerait
  à 110.
- [ ] **Les deux sauts qui restent** : quand quelque chose cesse d'être
  compté, la ligne grandit une fois (36 points en haut, 16 en bas à 393), et
  un brouillon neuf qui entre en base avec une ligne incomplète saute une
  fois (74 → 110). C'est hors de « garder la grande place » : à voir au doigt.
- [ ] **Annoncer à VoiceOver qu'un compte change pendant que la carte est
  ouverte** (une région « live »), sans rien faire clignoter : pas fait.

**Au juriste** (n'empêche pas de construire : rien ne sort avant 2c) :

- [ ] **L'aide du taux réduit** (`AIDE_TAUX_REDUIT`) : à 5,5 %, la loi dit
  « achevés depuis AU MOINS deux ans » (l'aide : « plus de deux ans ») et
  vise des locaux « destinés à être affectés » à l'habitation (l'aide : « un
  logement ») ; le IV ne fait certifier que les conditions du I ; et ces
  conditions passent au CIBS le 01/01/2027 (pas lu). Une aide, pas le texte imprimé : la
  certification de 2c s'écrit avec lui.
- [ ] **Le taux à 0 au réel** : CGI 283 2 nonies (l'autoliquidation de la
  sous-traitance) n'a été suivi que jusqu'au 29/07/2026 ; la mention de
  facture (CGI ann. II, 242 nonies A) pas du tout ; et la portée de 293 E II
  sur un DEVIS (« aucun autre document en tenant lieu ») — Opus le traite
  par prudence comme une facture.
- [ ] **L'arrêté de 2017 (4-I) face à un client professionnel** (Q-J6) : le
  lieu, la validité et le nom y sont-ils dus ? **Et, depuis 2b-4, le
  caractère payant ou gratuit du devis** (rang 12, constat B1 ; J1 du cahier
  de 2b-4 — « Après l'étape 2b-4 »).

**Pour 2b-2 à 2b-4, et pour 2c — les règles à tenir :**

- [ ] **Un fait de l'entreprise que lira la partie « devis » de la liste**
  (aujourd'hui, le seul est le régime de TVA) s'écrit dans « Mon
  entreprise », dont la fermeture relit les deux parties. Un geste qui
  l'écrirait ailleurs doit relire les deux, sinon « Ce devis : rien ne
  manque » revient le temps d'une lecture au-dessus de lignes fautives.
- [ ] **2b-4, services à la personne** : l'adresse du client deviendra un
  motif (arrêté du 17/03/2015, art. 7 4° : « le nom et l'adresse »). Ne PAS
  ajouter l'adresse à la phrase de `devis_client`, qui ne vérifie que le
  client choisi. **Pas en 2b-4 (décision Q3 du 16/11, « Pas pour
  l'instant »)** : une phrase d'aide et « Pas encore vérifié » seulement ; la
  règle vaut pour le jour où la question sera posée.
- [x] **2b-2** : le motif « taux réduit sur un immeuble neuf » (CGI 279-0
  bis 2), et un avis pour le SIREN d'un client professionnel. **Faits le
  10/11/2026** : `devis_taux_reduit_neuf`, et l'avis `avis_siret_client`,
  qui demande d'ajouter son SIRET à sa fiche.
- [x] **2b-3** : si la garde d'urgence naît, elle prend `OP028`. **Sans
  objet (13/11/2026)** : elle n'est pas née, `OP028` reste libre.
- [ ] **Les gabarits de la ligne ont des bornes** : 500 lignes (OP014), 508
  motifs pour le devis (**510 depuis 2b-3, le 13/11 ; 511 depuis 2b-4, le
  17/11 : toujours trois chiffres**), 21 pour l'entreprise. Un lot qui dépasserait 999 ou
  99 leur fait gagner un chiffre ; `CHIFFRE_LE_PLUS_LARGE` (« 4 » en Inter)
  se remesure avec toute nouvelle police ; et la superposition suppose un
  parent de largeur imposée.
- [ ] **2c, la remise ne doit pas lire PUIS écrire** : la liste ne verrouille
  rien. Dans UNE transaction : `for update` sur le devis, `motifs_refus_remise()`
  dans un ordre SUIVANT, puis le statut ; le figeage des lignes sous
  `for key share`, jamais `for share` (interblocage mesuré, 40P01). À
  éprouver à deux sessions avant de construire.
- [ ] **2c, un délai ou un lieu sans lettre ni chiffre** sera refusé à la
  remise : la liste vérifie une présence, pas un sens (un délai fait d'une
  espace U+3000 n'est pas « vide »). Et la classe de blancs s'élargit dans
  TOUTES ses copies ensemble, jamais une seule (lot de consolidation).
- [ ] **2c imprime la certification du taux réduit** (CGI 279-0 bis 3,
  278-0 bis A IV), avec la place de signer, et refuse la remise à une
  personne qui vous a bloqué, avec sa propre phrase : la liste ne peut pas
  la voir (elle ne lit jamais l'origine du devis). **(30/11/2026, 2c-2)** :
  l'aperçu imprime la certification (les modèles du BOFiP, « Date : »,
  « Signature du client : »), sauf sur un devis « Oui » à « Pour la TVA », où
  la ligne porte un marqueur ; le refus de remise après un blocage reste pour
  2c-3.
- [ ] **Au lot de consolidation** : `MISE_A_JOUR_DE_LA_LIGNE` (« · mise à
  jour… ») ne semble plus atteinte par aucun geste (relevé le 06/11) — à
  revérifier, puis retirer ou rebrancher ; trois espaces insécables de
  `devis.js` (l. 724, 729, 732, messages du lot 2a) sont collées en
  caractère, pas en séquence ; et la politique des lignes de devis parcourt
  tous les devis (36 ms à 102 000 devis, mesuré) — un défaut existant.

**Contrôles et méthode :**

- [x] **`npm run verifier` ne joue aucun SQL** (§2.3) : la parité base ↔
  téléphone ne tient que par `node scripts/generer-cas-remise.mjs
  --verifier`, et l'essai 49-remise par un rejeu à la main. Un travail de CI
  avec un service PostgreSQL qui lance les deux. D'ici là, les bords trouvés
  par le banc sont écrits en toutes lettres dans `verifier-devis`, mais un
  bord que personne n'a pensé à écrire n'est gardé que par le fichier
  engendré.
  **Fait le 26/11/2026 (étape 2c-E)**, sans service PostgreSQL : le job
  `essais-sql` lance le script, qui crée sa grappe et joue les deux (la
  parité, son nombre de cas figé : 237).
- [ ] **Un essai SQL peut être affaibli en tautologie sans changer son
  compte** : les cas 10, 11 a et 13 de l'essai 49-remise ne sont gardés que
  par la relecture humaine (relevé par le banc du 05/11). Seul un rejeu en CI contre un schéma saboté le
  verrait.
- [ ] **`mesure-devis` n'est pas dans `npm run verifier`** : à lancer avant
  toute livraison qui touche l'écran du devis (`SEULEMENT=<expression>` en
  filtre). Son balayage NOTE ses témoins « ligne ordinaire » et « brouillon
  pas en base » (74 / 72) sans les comparer : à transformer en vérification.
  Toute mesure de position nouvelle appelle `sansAncrage()` (Chromium
  compense un changement de hauteur, iOS non).
- [ ] **Des états ne se voient pas en démonstration** (sa lecture de la
  liste n'a aucune pause) : « Votre entreprise : la liste se met à jour »,
  le compte d'avant pendant la relecture des totaux. Et la lecture du régime
  qui échoue n'est provoquée que par des crochets de `mesure-devis` posés
  sur des NOMS de fonctions (`monEmetteurDemo`, `lireLaListe`) : une pause
  nommée et un « régime qui lève » dans `api.js` seraient plus solides.
- [ ] **Les commentaires ne sont gardés que contre les phrases fausses
  CONNUES** (`PHRASES_PERIMEES`) : une phrase fausse neuve passe.
- [ ] **Les gabarits de la ligne qui ne servent à rien dans Chromium**
  (« 44 points », la phrase de l'en-tête…) sont des assurances pour iOS ou
  une autre police : à garder tant que l'iPhone ne prouve pas le contraire.
- [ ] **Pour le prochain essai sur la vraie base** : déclarer le régime de
  TVA AVANT d'écrire un poste — la base refuse un poste sans taux sous un
  régime non déclaré, et le script du 08/11 l'avait oublié (2 échecs sur
  44, les siens).

### Après l'étape 2b-2 — ce qui reste (10/11/2026)

> **La migration de 2b-2 est APPLIQUÉE sur la vraie base depuis le
> 10/11/2026 à 11 h 10**, avec votre accord, Opus fermé, et la fonction
> `tva` v2 est déployée juste après (CLAUDE.md, « À quel titre, le chantier,
> la TVA déclarée — étape 2b-2 »). Les avertissements « NE PAS FAIRE `git
> pull` AVANT LA MIGRATION 2b-2 » des commits `6710ff3` et `06ed217` ne
> valent plus : `git pull`, puis `npx expo start -c`, suffisent (aucun module
> natif). L'essai sur la vraie base a rendu 54 vérifications justes sur 54.
>
> **Règle « Accélérer »** : une seule relecture. Elle a trouvé un seul
> défaut grave (T1, corrigé dans `06ed217`) ; les petits défauts ci-dessous
> n'ont pas été corrigés, chacun avec son fichier, prêts à traiter. Leurs
> noms (M…, E…, N…, T…) viennent des comptes rendus de la session, qui ne
> sont pas dans le dépôt.

**À essayer sur votre iPhone** (le build de développement, après `git pull`
et `npx expo start -c`) — **fait le 12/11/2026** : « tout fonctionne
correctement ». Relevé par la forme : une réponse « à titre privé » valable
sur un brouillon, « Le chantier » répondu sans « Oui » resté, et **votre
déclaration sur l'honneur de votre n° de TVA** est enregistrée sur votre
compte principal. Elle vous engage : si vous n'êtes pas sûr de ce numéro,
« Mon entreprise » → TVA → « Retirer cette déclaration ». La liste reste
ci-dessous pour mémoire :

- [ ] « Mon entreprise » → TVA, après un refus de VIES : le bloc « Vous êtes
  sûr de ce numéro ? » apparaît SOUS le bouton VIES, qui ne bouge pas ; la
  case se coche au pouce ; case décochée, « Déclarer ce numéro sur
  l'honneur » dit pourquoi.
- [ ] Après la déclaration — **seulement si vous êtes sûr de votre numéro**
  (voir « Un geste à vous », juste après cette liste : une déclaration faite
  sur votre vrai compte vous engage pour de vrai, et la retirer l'efface sans
  laisser de trace). Sinon, laissez ce point de côté : la déclaration a été
  essayée sur la vraie base avec un compte jetable, et en démonstration au
  navigateur. La phrase est en vert ; « Votre entreprise » perd un point ;
  « Faire contrôler de nouveau par VIES », refusé, laisse la déclaration ;
  « Retirer cette déclaration » se fait en deux appuis.
- [ ] Un devis à un client particulier : la proposition se lit, « Oui, à
  titre privé » s'enregistre, le point « Dites à quel titre… » s'éteint, et
  **rien ne saute sous le doigt** dans le bloc. Changez de client : la
  question revient.
- [ ] Sur un client de votre carnet, ouvrez la feuille des réponses
  (« Autre réponse », sous la proposition) : elle commence par « À titre
  privé… », puis l'association, la copropriété ou la société civile ; la
  réponse qui retire des mentions est en DERNIER. (La « SCI » du cahier est
  celle du carnet de démonstration : relevé le 05/11, votre carnet n'avait
  que des particuliers.)
- [ ] « Le chantier » → « Oui » à la première question : la confirmation se
  lit en entier, les deux boutons se touchent au pouce, « confirmé le … »
  s'affiche ; revenez à « Non ».
- [ ] Au régime réel, « Oui » à la question TVA et une ligne à 10 % : le
  point sur la ligne, et ses deux boutons y mènent ; revenez ensuite à
  « Non » (sinon le point reste sur votre brouillon).
- [ ] La ligne « Pour le remettre » garde sa hauteur (≈ 110 points sur votre
  iPhone 16), la rangée « Le chantier » aussi.
- [ ] VoiceOver : la case dit « case à cocher », cochée ou non ; la feuille
  des quatre réponses se parcourt dans l'ordre, la réponse choisie annoncée.
- [ ] **Ce que vous verrez sans rien toucher** : vos 3 brouillons portent
  « Dites à quel titre ce client commande » en tête de « Pour le remettre ».
  C'est votre règle P1, pas un défaut.

**Un geste à vous, pour votre propre numéro** : ne cochez la case que si
**votre espace professionnel sur impots.gouv.fr** montre ce numéro, ou un
courrier de votre service des impôts. Un numéro qui se calcule depuis le
SIREN n'est pas un numéro attribué (mesuré le 20/10). Une déclaration faite
sur votre vrai compte vous engage pour de vrai. Et Opus n'accepte la
déclaration que dans les trois heures qui suivent un refus de VIES (ou après
trois contrôles restés sans réponse) : le refus mesuré le 20/10 ne compte
plus, il faut d'abord refaire « Faire contrôler par VIES ». Relevé le 10/11 :
aucune preuve de TVA sur la vraie base.

**Défauts connus, non corrigés — la base et la fonction `tva`** :

- [ ] **M1 — la garde I1 se contourne depuis l'éditeur SQL**
  (`supabase/schema.sql`, `tient_la_preuve_tva`, branche `declaration`) :
  `set local role service_role` (ou `session_replication_role`, ou le
  déclencheur désactivé) pose une déclaration sur un vrai compte. Il faut
  l'accès complet ; seul le commentaire de la section (« elle est
  REFUSÉE ») en dit trop.
- [ ] **M2 — une course rétrograde une preuve VIES en déclaration**
  (`supabase/functions/tva/index.ts`, l'écriture de `declarer`) : deux
  appareils, un contrôle reconnu puis une déclaration commencée avant ;
  `vies_le` est perdue et la note dit « VIES ne l'avait pas reconnu ». Le
  numéro s'imprime dans les deux cas ; « Faire contrôler de nouveau »
  répare. Accepté par le cahier (§2.10).
- [ ] **M4 — P5 atteinte avec une seule requête par contrôle**
  (`supabase/functions/tva/index.ts`, la boucle des essais à VIES) : quand
  la limite globale refuse les reprises, ou que VIES est en panne. Rien
  n'est gagné pour un fraudeur ; seule l'explication « chaque contrôle
  essaie quatre fois » est fausse dans ces cas.
- [ ] **M5 — les compteurs `tva-muet:` et `tva-refus:` ne sont purgés
  qu'après un contrôle qui appelle VIES** (`index.ts`, `purger`) : les
  textes le disent déjà (« aucune durée maximale ne peut être promise »).
- [ ] **M6 — `declarer` et `retirer` n'ont aucune limite** (`index.ts`) :
  voulu (la limite protège VIES, qu'elles n'appellent pas) ; à savoir avant
  l'ouverture.
- [ ] **Un refus retenu qui n'a pas pu s'écrire fait répondre
  `non_refuse`** (`index.ts`) : la phrase dit de recontrôler, elle ne
  contredit plus l'écran ; le reste est reporté (cahier, critique base M7).

**Défauts connus, non corrigés — l'écran** :

- [ ] **E1 — un échec de `declarer` ou de `retirer` (réseau, délai, panne)
  est dit comme un contrôle par VIES** (`src/components/SaisieTva.js`,
  `recevoir()` ; `src/lib/declaration-tva.js`, `declarationOfferte` ;
  `src/lib/tva.js`, `suiteSansReponse`) ; sur `lent`, « Déclaré … » peut
  rester affiché après un retrait jusqu'à la réouverture. Correction petite :
  relire la fiche sur `lent`, et une phrase d'échec propre à ces deux
  actions.
- [x] **E2 — la bande d'échec de l'en-tête nomme « l'objet, le lieu, le
  délai ou les conditions »** — **fait le 13/11/2026** (2b-3 : elle nomme
  aussi « À quel titre ? » et « Le chantier ») quand c'est « À quel titre ? » ou « Le
  chantier » qui n'est pas parti (`src/lib/devis.js`,
  `phraseEchecDuDevis`). Incomplète, pas contraire ; deux comparaisons mot
  pour mot de `verifier-devis` à mettre à jour avec elle.
- [ ] **E3 — recontrôler un numéro DÉCLARÉ que VIES refuse s'affiche en
  rouge, avec la vibration d'échec** (`src/lib/declaration-tva.js`,
  `presentationDeLIssueTva`) : le texte est exact (la déclaration reste),
  seul le ton dit échec. À vous montrer.
- [ ] **E4 — entre la confirmation d'une écriture et le retour des totaux,
  « Pour le remettre » remontre l'ancienne liste** (`SaisieDevisScreen.js`,
  `file-ecriture.js`, `relire`) : transitoire, hérité de 2b-1, invisible en
  démonstration.
- [ ] **E6 — `declarer` qui rend `reconnu` ou `deja_reconnu` ne met pas à
  jour la preuve affichée** (`src/components/MonEntreprise.js`,
  `declarerTva`) : deux appareils ; la base est juste, rouvrir « Mon
  entreprise » répare.
- [ ] **E7 — la carte « Le chantier » dit « Pas enregistré » sans bouton
  « Réessayer »** (`src/components/ChantierDevis.js`) : il faut revenir à la
  bande du devis. Rien n'est perdu.
- [ ] **E8 — l'application nouvelle face à la fonction `tva` v1**
  (`src/lib/api.js`) : relance un contrôle en boucle. Sans objet tant que
  l'ordre « base, fonction, `git pull` » est tenu — à redire à chaque
  migration qui touche `tva`.
- [ ] **N1 — l'annuaire qui publie un numéro APRÈS une déclaration**
  (`SaisieTva.js` ; `src/lib/emetteur.js`, `numeroTvaImprime`) : lu, pas
  joué. La déclaration reste en base et dans l'export, sans effet ni bouton ;
  si l'annuaire cesse de publier, elle reprend effet sans un mot.
- [ ] **N2 — « Retirer » depuis un écran périmé retire la déclaration d'un
  AUTRE numéro** (`index.ts`, `retirer` ne filtre pas le numéro) : lu, pas
  joué ; l'état final est juste, le message parle du mauvais numéro.
- [ ] **N3 — deux précisions** (`src/lib/declaration-tva.js`,
  `DECLARATION_ECRAN.explication` : « vous pourrez la retirer », sans
  l'exception d'une déclaration jointe ; la note `vies` de `SaisieTva` ne dit
  pas qu'une ancienne déclaration y est jointe). Rien d'affiché n'est faux.
- [ ] **La démonstration ne montre pas la déclaration depuis le pro de
  démonstration** : son entreprise a un numéro publié par l'annuaire. Le
  chemin (celui que joue `scripts/mesure-devis.mjs`) : Profil → « Se
  déconnecter », « JE SUIS UN PARTICULIER », puis Profil → « Je suis
  artisan : passer en compte professionnel » → « Afficher les numéros
  d'essai » → « Essayer Entreprise active (entrepreneur individuel, sans
  nom) » (l'entreprise d'essai sans numéro publié), et le formulaire
  jusqu'à « Passer en compte professionnel ». Ensuite « Mon entreprise » →
  « Écrire mon numéro de TVA » : tapez `FRAB000004242`, que la
  démonstration de VIES refuse, et la case de la déclaration apparaît.
- [ ] **La phrase des mentions pour « pour son entreprise » n'a été vue
  nulle part à l'écran** : l'entreprise de démonstration a ses deux adresses,
  donc la sous-partie disparaît. Seul `verifier-devis` la tient.

**Défauts connus, non corrigés — les textes** :

- [ ] **T3 — après une déclaration faite sous P5, le message `declare`
  parle comme après un refus** (`src/lib/tva.js`, `case 'declare'`) :
  « si votre service des impôts le corrige ou l'active… » envoie faire
  corriger un numéro peut-être bon.
- [ ] **T4 et T5 — les suffixes P5** (`src/lib/tva.js`,
  `suiteSansReponse`) : celui de `bloque` dit « qu'après une réponse de
  VIES », inexact pour une panne ; celui de `reseau` laisse croire que la
  demande non partie compte parmi les trois.
- [ ] **T6 — la règle P5 est dite sans sa fenêtre de 24 heures**
  (`src/data/legal.js`, « Une décision automatique ») : un contrôle de plus,
  au pire.
- [x] **T7 — l'aide de la nature de l'acompte affirme 14 jours de
  rétractation pour une association** (`src/lib/devis.js`,
  `aidesDeLAcompte`), juste au-dessus de la phrase de prudence. Sens
  protecteur. **Fait le 13/11/2026** (2b-3 :
  `AIDE_NATURE_ACOMPTE_PRUDENCE`).
- [ ] **T8 — l'aide de la question 1 du chantier ne dit pas qu'une
  extension, une véranda ou une annexe n'est pas un « bâtiment neuf »**
  (`src/lib/devis.js`, `LE_CHANTIER.q1.aide`) : « Dans le doute, gardez
  « Non » » limite le risque. Au juriste, avec J6.
- [ ] **E5 / T2 — « La loi » sur chaque mention due à un particulier, sous
  « Opus les compte toutes, par prudence »** (réponse « pour son entreprise
  de 5 salariés au plus, hors de son activité principale » ;
  `src/lib/devis.js`, `natureDuMotifEntreprise`) : la convention de 2b-1
  (l'étiquette dit d'où vient l'obligation). Rien à corriger ; au juriste,
  avec J4.
- [x] **L'essai 49 finit par « 73 refus attendus »** alors que 79 sortent
  (`supabase/essais-section-49.sql`, antérieur à 2b-2). **Fait le
  13/11/2026** (2b-3 : « 79 refus attendus »).

**Reporté par le cahier** (`docs/CAHIER-LOT-2B-2.md`, §7) :

- [ ] la déclaration quand VIES BLOQUE Opus tout entier (aujourd'hui, elle
  n'est pas proposée) ;
- [ ] un historique des déclarations, et leur retrait par l'administration ;
- [ ] le motif « logement achevé depuis moins de deux ans » ; l'avis
  « chantier neuf pour les droits du client, mais pas pour la TVA, avec un
  taux réduit » ; le filtrage exact pour un petit professionnel sur un
  chantier neuf ;
- [ ] la phrase de `conso_mediateur` (« démarché » → les mots de L. 221-3) ;
  un bouton « Ouvrir sa fiche » sous l'avis du SIRET d'un client ; les trois
  phrases de motif de plus de 200 caractères (`devis_client`, `devis_lieu`,
  `devis_validite`) dont la consigne passe derrière « Lire la suite » ;
- [ ] **la ré-acceptation des CGU** : toujours absente, alors que `VERSION`
  a encore changé (`'2026-11-10'`).

**À vous de trancher** :

- [ ] **Détacher une déclaration jointe à une preuve VIES ?** Aujourd'hui,
  quand VIES reconnaît ensuite le même numéro, elle ne se retire plus (les
  textes le disent). La rendre retirable « à tout moment » demande une
  migration (déclencheur, action `retirer`, essai 48, banc). Et avec elle :
  **faut-il garder une trace d'une déclaration retirée** (T9) ? Aujourd'hui
  le retrait efface tout, alors que les CGU permettent de fermer le compte
  d'une fausse déclaration — sans effet avant 2c, qui figera le texte coché
  sur chaque devis remis.
- [ ] **Une association qui répond « Oui » au chantier neuf** : l'aide de
  l'acompte du chantier neuf l'emporte sur celle de la prudence (choix fait
  à la construction, à confirmer).
- [ ] **Le ton rouge d'E3**, ci-dessus.

**Au juriste** (n'empêche pas de construire : rien ne sort avant 2c ; le
détail est au §1.5 du cahier) :

- [ ] **J1** — la déclaration suffit-elle comme garantie de l'article 22 du
  RGPD, y compris après trois contrôles sans réponse ? Si oui, « la révision
  par un humain des refus de VIES » (plus haut, « Après le lot 0a ») se
  ferme.
- [ ] **J2** — la responsabilité d'Opus, qui imprime sur la seule parole de
  l'artisan un numéro que VIES ne reconnaît pas ; un numéro attribué mais
  refusé par VIES sur un devis ; la conservation de la déclaration après la
  suppression du compte, face à un devis remis (et T9).
- [ ] **J3** — le n° de TVA sur un devis à un professionnel ; R. 123-237
  face à un artisan au seul RNE (les deux adresses restent comptées).
- [ ] **J4** — ce que L. 221-3 étend exactement au petit professionnel, et
  les deux exemples de la feuille.
- [ ] **J5** — SCI, syndic, association traités comme un particulier.
- [ ] **J6** — où commence la « transformation importante » ; un seul corps
  d'état sur une construction neuve (et T8).
- [ ] **J7** — le texte de la confirmation du « Oui », l'énoncé des
  sanctions, le régime de paiement des contrats de construction du CCH.
  (13/11 : la relecture de 2b-3 a lu L. 271-1, L. 271-2, L. 231-4, L. 241-1
  et L. 232-1 ; la confirmation les cite désormais — voir J14, « Après
  l'étape 2b-3 ».)
- [ ] **J8** — à 5,5 %, la certification et les autres taux réduits sur un
  bâtiment neuf ; la reprise de ces articles dans le CIBS au 01/01/2027.
- [ ] **J9** (pour 2c) — imprimer la qualité du client ; affirmer l'absence
  de rétractation sur un chantier neuf, ou seulement omettre les blocs.
- [ ] **J10** — la date à partir de laquelle le SIREN du client doit figurer
  sur une facture.
- [ ] **J11** (comptable) — la liste et la proportion du second œuvre.

**Pour 2b-3, 2b-4 et 2c — les règles à tenir** :

- [x] **2b-3** : la garde d'urgence prend `OP028` ; le motif « acompte à la
  signature » devra lire `chantier_neuf_conso`. **Ni l'un ni l'autre
  (13/11/2026)** : la garde n'est pas née, `OP028` reste libre ; et par la
  décision R1, le motif ne lit plus du tout `chantier_neuf_conso` (un
  bâtiment neuf ne permet plus le paiement à la signature).
- [ ] **2c** fige sur chaque devis remis : le n° de TVA, sa source
  (annuaire, VIES, déclaration), sa date et le texte coché ; une COPIE de la
  réponse VALABLE « à quel titre » (jamais redérivée de `client_id`, qu'une
  cascade peut vider) ; le chantier et la date du « Oui ». Et il tranche :
  une nouvelle version redemande-t-elle la confirmation du chantier neuf ?
  > **02/01/2027** — la dernière question est tranchée (2c-5b) : oui, le « Oui »
  > « pour les droits de votre client » se redonne ; celui de « Pour la TVA » est
  > repris.
- [ ] **Toute migration qui touche la fonction `tva`** : la base, puis la
  fonction, puis `git pull`.

**Contrôles et méthode** :

- [x] **Les essais SQL ne tournent toujours qu'à la main** (§2.3) : les
  comptes à relire après 2b-2 sont l'essai 48 (22 erreurs, 78 justes), le
  49-remise (13, 188) et le 49-conditions (27, 40) ; la parité base ↔
  téléphone tient par deux moitiés : la base contre
  `supabase/cas-remise.json`, par `node scripts/generer-cas-remise.mjs
  --verifier` (85 cas, à la main), et le miroir contre ce fichier, par
  `verifier-devis` (qui, lui, est dans `npm run verifier`).
  **Fait le 26/11/2026 (étape 2c-E)** : `npm run essais-sql` joue tous les
  essais, avec la parité, sur une grappe neuve, et GitHub à chaque envoi ;
  ce qui reste : « Après l'étape 2c-E ».
- [ ] **`mesure-devis` n'est pas dans `npm run verifier`** (788 mesures au
  10/11) : à lancer avant toute livraison qui touche l'écran du devis ou
  « Mon entreprise » → TVA.
- [ ] **Savoir quel contrôle voit quoi** : `cas-remise --verifier` rejoue la
  vraie base, il ne voit pas le miroir (c'est `verifier-devis`) ; un essai
  qui lit un fichier voisin (`cas-*.json`, `schema.sql`) se rejoue avec ce
  fichier.

### Après l'étape 2b-3 — ce qui reste (13/11/2026)

> **La migration de 2b-3 est APPLIQUÉE sur la vraie base depuis le
> 13/11/2026 à 12 h 28**, avec votre accord, Opus fermé (CLAUDE.md, « La
> réparation urgente, la décennale, le moment du paiement — étape 2b-3 »).
> Les avertissements « NE PAS FAIRE `git pull` AVANT LA MIGRATION 2b-3 » des
> commits `3eded21`, `a6d4571` et `ceb7d96` ne valent plus : `git pull`, puis
> `npx expo start -c`, suffisent (aucun module natif). L'essai sur la vraie
> base a rendu 118 vérifications justes sur 118.
>
> **Règle « Accélérer »** : une seule relecture. Elle a trouvé deux défauts
> graves, corrigés dans `ceb7d96` : le bâtiment neuf qui permettait le
> paiement à la signature (décision R1), et « Valable jusqu'au … » sur une
> décennale sans attestation jointe (E1). Les petits défauts ci-dessous n'ont
> pas été corrigés. Leurs noms (B-P…, P…, M…, X…) viennent des comptes rendus
> de la session, qui ne sont pas dans le dépôt.

**Des gestes à vous** :

- [ ] **Votre attestation décennale se termine dans 31 à 60 jours** (relevé
  de forme du 12/11). Le jour où elle expire, vos brouillons sans réponse
  « Non » gagneront le point « Joignez … votre attestation décennale et sa
  date de fin ». Mettez la nouvelle dans « Mon entreprise » → Assurances,
  AVEC sa date de fin : sans la date, le point reste (« Écrivez … la date de
  fin »).
- [ ] **Un de vos brouillons est valable plus de 30 jours** (même relevé) :
  remis aujourd'hui, son chantier pourrait s'ouvrir après la fin de votre
  attestation actuelle. La loi regarde la date d'ouverture du chantier :
  question au juriste (J2), et un avis prévu en 2b-4. **Construit le 17/11
  (2b-4)** : « Votre attestation décennale est valable jusqu’au … », sous
  « À vérifier ».
- [ ] **Vos modalités de paiement** (« Mon entreprise ») s'impriment sur tous
  vos devis : si elles parlent d'un paiement à la signature, l'avis vous dit
  maintenant de retirer cette formule, et de choisir dans les conditions de
  chaque devis quand le client paie.

**À essayer sur votre iPhone** (le build de développement, après `git pull`
et `npx expo start -c`) — **fait le 16/11/2026** : « tout fonctionne
corectement ». Relevé par la forme : sur un de vos brouillons, une ligne
marquée « réparation urgente », « Oui » à la question décennale, et « Dès
le 8e jour » pour le moment du paiement ; aucun devis resté « à la
signature ». La liste reste ci-dessous pour mémoire :

- [ ] La carte d'un poste : « Réparation urgente expressément demandée par le
  client » au pouce ; l'aide se lit ; allumée, le texte du risque apparaît
  DESSOUS et rien ne saute ; dans la liste, la ligne dit « · réparation
  urgente ».
- [ ] Un prix tapé, puis glisser jusqu'à l'interrupteur (le clavier se ferme)
  et l'allumer : le prix ET la marque sont dans la rangée.
- [ ] Un devis venu d'une urgence (« Pour moi ») : la phrase « Ce devis vient
  d'une demande d'urgence … » est là, l'interrupteur éteint.
- [ ] « Le chantier » → « Ces travaux peuvent-ils engager votre garantie
  décennale ? » : « Non » au même endroit que dans les deux autres
  questions ; un appui suffit ; la rangée garde sa hauteur. Depuis « Pour le
  remettre », « Répondre dans « Le chantier » » arrive SUR la question.
- [ ] « Conditions » : « Quand le client paie-t-il cette somme ? » ; « À la
  signature » → la phrase « pourquoi » dessous, le point dans « Pour le
  remettre », son bouton rouvre « Conditions » sur la question ; fermez puis
  rouvrez la carte : « À la signature » est toujours choisi. **Revenez
  ensuite à « Dès le 8e jour »** (sinon le point reste sur votre brouillon).
- [ ] « Le chantier » → « Oui » à la première question : la confirmation, plus
  longue (le code de la construction), se lit en entier ; puis
  « Conditions » → « À la signature » dit pourquoi Opus ne le permet pas.
  **Revenez à « Non »**.
- [ ] « Mon entreprise » → Assurances : votre décennale dit « Valable
  jusqu'au … » sur sa propre ligne.
- [ ] La ligne « Pour le remettre » garde ≈ 110 points sur votre iPhone 16.
- [ ] VoiceOver : l'interrupteur dit « commutateur », activé ou non, avec son
  aide ; à l'allumage, le texte du risque est annoncé ; la rangée d'un poste
  urgent le dit. Et comment il lit le « · » de « Attestation non jointe · … »
  (une virgule serait plus sûre, mais l'étiquette ne reprendrait plus la
  ligne mot pour mot).

**Au juriste, avant 2c — ce que la relecture a laissé ouvert** :

- [x] **Trois formulations du code de la construction**, relues contre
  L. 271-1 et L. 271-2 : « à compter du lendemain de la première
  présentation » (et non « de la réception »), « tout paiement ou engagement
  de payer », « jusqu'à 30 000 € d'amende, bien plus pour une société ».
  **Corrigées le 13/11**, avant le commit `ceb7d96`.
- [ ] **Un bâtiment neuf dont TOUTES les lignes sont urgentes : « À la
  signature » reste permis** (cas 123 de `supabase/cas-remise.json`, vu au
  navigateur). L'exception d'urgence appartient au code de la consommation,
  que ces chantiers quittent (L. 221-2 12°), et L. 271-2 n'en a pas : Opus
  permet peut-être ce que le code de la construction interdit. Rare (une
  construction neuve faite toute de réparations urgentes suppose une marque
  fausse, que l'avertissement déconseille déjà). Si l'interdiction doit être
  totale : le rang 10 de la base, `signaturePermise`, l'ordre de
  `aidesDeLAcompte`, et les cas 123 et 124.
- [ ] **« Pour son entreprise » sur un bâtiment neuf : permis** (cas 124).
  L. 271-1 vise l'« acquéreur non professionnel » — non professionnel de
  l'immobilier, ce qui n'est pas le sens du code de la consommation. Avec
  J14.
- [ ] **L'échéance à écrire sur un devis « Oui » au bâtiment neuf.** Le point
  du rang 10 dit « Choisissez « Dès le 8e jour » », et la pastille par
  défaut aussi ; or le délai du code de la construction court du lendemain
  de la première présentation de la lettre recommandée : le 8e jour après la
  signature peut tomber DEDANS. **2c ne remet aucun devis « Oui » à la
  première question avec une échéance tant que le juriste n'a pas répondu** ;
  d'ici là, envisager une phrase du rang 10 propre au bâtiment neuf, qui ne
  promette pas le 8e jour. **(30/11/2026, 2c-2)** : votre Q2 du 29/11, « Le
  remettre quand même » : un tel devis n'imprime ni rétractation ni date de
  paiement (« À la signature » y reste refusé), et le marqueur de la page ne
  promet plus le 8e jour (« … — voyez « Conditions » », votre réponse du
  30/11). La phrase du rang 10, elle, dit toujours « Choisissez « Dès le 8e
  jour » » : au juriste (« Après l'étape 2c-2 », (c)).
- [ ] **J14, réécrit** : L. 271-1, L. 271-2, L. 231-4 (maison individuelle :
  un dépôt de 3 % au plus), L. 241-1, L. 232-1 (gros œuvre d'une maison :
  un règlement au fur et à mesure) — lus dans le dump LEGI par la relecture
  —, et quelle échéance imprimer, puisque ni « à la signature » ni « dès le
  8e jour » n'est la règle de ce code.
- [ ] **Le reste de la liste du cahier** (`docs/CAHIER-LOT-2B-3.md`, §1.5) :
  J1 (l'attestation sur tous les devis d'un constructeur, ou sur ceux qui
  peuvent engager sa décennale ; « Non » pour un dépannage sans ouvrage) ;
  J2 (la date qui compte est l'ouverture du chantier) ; J3 (le
  sous-traitant) ; J4 (les travaux sur un existant) ; J5 (un devis mixte :
  être payé tout de suite des seules lignes urgentes ? la ligne de
  déplacement d'un dépannage est-elle « strictement nécessaire » ?) ; J6
  (l'exception d'urgence pour une petite entreprise) ; J7 (une option
  urgente) ; J8 (« en urgence », « au domicile », « expressément
  sollicités ») ; J9 (pour 2c : le formulaire et la mention « pas de droit
  de rétractation ») ; J10 (le texte libre des modalités, et les textes de
  l'urgence relus mot pour mot) ; J11 (aucune sanction de l'attestation non
  jointe dans les textes recopiés ; un PDF figé suffit-il ?) ; J12 (une
  attestation d'un autre chantier, ou qui ne couvre pas ces activités) ;
  J13 (un maître d'ouvrage professionnel).

**Défauts connus, non corrigés — la base et le calcul** :

- [ ] **B-P2 — sans réponse à la décennale, une attestation DÉJÀ jointe mais
  sans date ou périmée** donne `devis_decennale` (`supabase/schema.sql`,
  49.9) : « Joignez … votre attestation décennale et sa date de fin… » ne dit
  pas que le fichier est là. Le choix du cahier (une clé au plus) ; la phrase
  n'est pas fausse. Une variante « déjà jointe », si vous la voulez.
- [ ] **Deux jours, deux horloges** (B-P3 de la base, P1 de l'écran ; et,
  depuis 2b-4, l'avis de l'attestation dans la saisie : M1, « Après l'étape
  2b-4 ») : la
  base juge l'attestation au jour de Paris ; la rangée de « Mon entreprise »
  (`src/lib/emetteur.js`, `etatDeLAssurance`), l'avis d'expiration et le
  miroir de démonstration (`src/lib/devis.js`), au jour du téléphone. Le
  jour de l'expiration, pendant quelques heures, un téléphone qui n'est pas
  à l'heure de Paris lit « Valable » sous un point qui demande de la
  joindre, ou l'inverse ; à l'est de Paris (Nouvelle-Calédonie), la base
  tient pour valable une dizaine d'heures une attestation déjà expirée au
  jour local. Piste : compter le jour de Paris des deux côtés ; en 2c, figer
  le jour côté base à la remise, et demander au juriste quel jour compte
  outre-mer.
- [ ] **X1 n'est tenu que par la forme du corps** : une base qui exempterait
  le rang 10 par la question TVA du chantier ne serait vue que par
  `verifier-devis` (la forme exacte de `motifs_refus_remise`) ; aucun cas de
  données ne combine « à la signature » et « Oui » à la question TVA. Un cas
  de plus au générateur le dirait (« à la signature, à titre privé, « Oui »
  à la question TVA, rien de marqué : le rang 10 »).
- [ ] **L'invariant §9 de l'essai 49 ignore la réduction**
  (`supabase/essais-section-49.sql`, depuis le lot 2a) : il compare le total
  HT à la somme BRUTE des postes. Sur une base qui porte des réductions, il
  rougit, d'un écart égal à la réduction (trouvé par le second regard sur la
  migration, avec ses propres données ; mêmes nombres avant et après). À
  corriger avant de jouer l'essai 49 sur une base qui en contient.
- [ ] **P4 — `devis_acompte_signature` dit « signé chez le client »**
  (`schema.sql`, 49.9, et son miroir) : la règle vaut hors établissement
  (chantier, lieu tiers, vos locaux juste après une rencontre ailleurs). Un
  exemple, pas une liste ; le motif demande de toute façon le 8e jour.
  Seulement si la phrase est reprise : « signé hors de vos locaux », base et
  miroir à l'octet, puis `cas-remise.json`.

**Défauts connus, non corrigés — l'écran** :

- [ ] **P6 — deux appuis rapides sur « Réparation urgente »** lisent tous
  deux l'ancienne valeur : l'interrupteur finit allumé
  (`src/components/CarteLigne.js`), comme « Offert ». L'état réel se voit
  (l'interrupteur et le texte du risque). Un jour : un verrou par référence,
  sur le modèle d'`enCours` de `FicheAssurance.js`.
- [ ] **La ligne « pourquoi » se coupe au trait d'union à 393 points** :
  « (art. L. 271-1 et L. 271- » / « 2). » (`src/lib/devis.js`, la cause
  `chantier_neuf`). Un trait d'union insécable (U+2011) l'éviterait. Rien de
  faux.
- [ ] **À 320 points, « valable jusqu'au » se sépare de sa date** dans « Mon
  entreprise » → Assurances (« … valable jusqu'au » / « 01/06/2027 ») : une
  espace insécable après « jusqu'au » la garderait entière
  (`src/lib/emetteur.js`, `etatDeLAssurance`).
- [ ] **La ligne d'état d'une assurance a désormais SIX formes**, pas trois :
  « Valable jusqu'au … », « Expirée le … », « Sans date de fin », et les
  mêmes précédées de « Attestation non jointe · » pour une décennale sans
  fichier. Le cahier (§3.2) n'en décrit que trois : le code fait foi.
- [ ] **L'avis `decennale_sans_attestation` teste encore le chemin à la
  main** (`src/lib/emetteur.js`, `avisEmetteur`) au lieu
  d'`attestationJointe` : sans effet aujourd'hui (un chemin fait de blancs
  n'existe ni en base ni en démonstration), à aligner.
- [ ] **P3 — la ligne « pourquoi » parle de « ce client » quand le devis n'a
  pas encore de client** (`POURQUOI_PAS_A_LA_SIGNATURE.sans_reponse`) : elle
  renvoie à « À quel titre ? », qui ne s'affiche pas sans client. Une entrée
  « sans client », facultative.
- [ ] **P4 de l'écran — « Ces questions sont indépendantes… » s'affiche quand
  une seule question est montrée** (client « pour son entreprise » en
  franchise : Q3 seule ; `src/components/ChantierDevis.js`). N'afficher
  l'introduction qu'à partir de deux questions.
- [ ] **P1 et P2 du droit — la ligne « pourquoi »** : pour une petite
  entreprise sans ligne urgente, elle parle de l'exception d'urgence avant
  la règle ; pour un particulier, sa première cause (« aucune ligne n'est
  marquée « réparation urgente » ») présente la marque comme le remède. Rien
  de faux ; si le texte est repris, commencer par la règle.
- [ ] **« Mon entreprise » s'ouvre sur Assurances, pas sur la date de
  l'attestation** (M8) : dans la fiche, « Valable jusqu'au » vient après cinq
  champs.
- [ ] **Les lignes d'état de Q1 et Q2 poussent Q3 d'environ 24 points** (M11,
  existant depuis 2b-2).
- [ ] BANC7-X1, E4 et « Poste suivant » restent où ils sont (plus haut).

**Défauts connus, non corrigés — les textes** :

- [ ] **`ECHEANCE_ACOMPTE` cite encore le bâtiment neuf parmi les
  exceptions** (« … la construction d'un bâtiment neuf ou la transformation
  importante d'un bâtiment existant, à indiquer dans « Le chantier » ») :
  exact pour le code de la consommation, mais un artisan peut y lire une
  façon d'être payé plus tôt. L'écran n'est jamais faux (dès « Oui », l'aide
  devient celle du neuf). Proposition, à vous : ajouter « — mais pour la
  construction d'un logement, Opus ne permet pas non plus le paiement à la
  signature ». Le texte est figé mot pour mot dans `verifier-devis` et
  `mesure-devis`.
- [ ] **La nature de l'acompte d'un bâtiment neuf** reste
  `AIDE_NATURE_ACOMPTE` (les 14 jours d'un devis hors établissement, « sauf
  exceptions »), pas les dix jours du code de la construction. Avec le
  juriste, en même temps que l'échéance.
- [ ] **P6 du droit — `PAS_ENCORE_VERIFIE`** ne dit pas qu'Opus ne vérifie
  pas un « Non » à la décennale, ni que le fichier et la date sont bien ceux
  de l'attestation. Facultatif.
- [ ] **P9 — « quand l'acompte ou les arrhes sont payés »**
  (`src/data/legal.js`, « Ce que nous collectons ») : Opus garde le moment
  PRÉVU, pas la date d'un paiement. Ambigu, pas faux : « quand vous prévoyez
  que… », si vous le voulez (et `VERSION` avec).
- [ ] **P8 — « La loi » sur `devis_attestation` pour un sous-traitant** qui
  garde « Oui » : L. 243-2 ne le vise peut-être pas. Sens protecteur ;
  attendre J3.

**Reporté par le cahier** (§7) :

- [ ] deux avis : « l'urgence ne change rien pour ce client », et « une
  réparation urgente sur un bâtiment neuf » ;
- [ ] le paiement en deux temps d'un devis mixte (J5) ;
- [ ] un métier qui n'est pas soumis à la décennale (catégorie « conseil »)
  devra répondre « Non » à chaque devis — **jamais déduire la réponse du
  métier** ;
- [ ] la ré-acceptation des CGU : toujours absente, alors que `VERSION` a
  encore changé (`'2026-11-13'`).

**Pour 2c — ce que 2b-3 lui laisse** :

- [ ] **joindre l'attestation et la FIGER** sur le devis remis, après avoir
  vérifié que le fichier existe dans `documents` (un chemin écrit ne prouve
  pas un fichier) ; **la lire sous verrou** (`for share` sur la ligne
  d'`emetteur_assurances` choisie), dans la même transaction que le statut,
  et recalculer la liste au moment de la remise : elle dépend maintenant
  d'une table de plus, et du JOUR ;
- [ ] imprimer « vous ne bénéficiez pas du droit de rétractation » pour les
  lignes urgentes, **seulement pour un client qui commande à titre privé**
  (pour une petite entreprise, la prudence vaut aussi pour cette
  information) ; le formulaire dès qu'une ligne ne l'est pas ; la demande
  EXPRESSE du client, sur papier ou support durable, pour commencer avant
  14 jours une ligne non urgente d'un devis mixte ; **(30/11/2026, 2c-2)** :
  fait dans l'aperçu (la phrase de l'urgence, le formulaire, la demande de
  commencer et sa case) ; la phrase vaut pour un client à titre privé ET pour
  une association, une copropriété, une société civile — la règle du rang 10,
  `REPONSES_EXCEPTION_URGENCE` —, à relire (J-V2, J-V12, J-V13) ;
- [ ] **la règle des 7 jours vise TOUT paiement**, pas seulement l'acompte :
  le solde payé à la fin d'un dépannage NON urgent n'est signalé par rien —
  **une question à vous avant 2c** (une échéance du solde, ou une règle) ;
  **(30/11/2026, 2c-2)** : tranché par votre Q1 du 29/11, « La phrase de la
  loi » : là où elle vaut, la page dit « Aucun paiement ni aucune
  contrepartie, sous quelque forme que ce soit, ne sera reçu avant
  l’expiration d’un délai de sept jours à compter de la conclusion du
  contrat. », acompte ou non ;
- [ ] **le texte libre des modalités qui parle d'un paiement à la
  signature** : ne pas l'imprimer sur un devis « dès le 8e jour », ou en
  faire un point — décision avant 2c (J10) ; **(30/11/2026, 2c-2)** : tranché
  par le cahier de 2c-2 (§4.3), sur une mesure : le détecteur ne lit pas la
  négation (« Aucun paiement à la signature » le déclenche) ; donc aucun
  point, le texte s'imprime tel quel, l'avis de « Mon entreprise » reste. Un
  refus ne se ferait que sur un détecteur qui lit « aucun », « pas de »,
  « rien », avec le juriste, avant 2c-3 ;
- [ ] figer les marques d'urgence, la réponse décennale et l'échéance ; et
  une phrase des conditions d'utilisation sur les déclarations de
  l'artisan ;
- [ ] **le module facture** : la liste officielle des travaux d'urgence à
  10 % n'est JAMAIS le marqueur de 2b-3.

**Ce que l'essai sur la vraie base n'a pas joué** :

- [ ] aucun écran sur la vraie base (seulement en démonstration) ; les
  requêtes ont été reproduites à la main, pas envoyées par la file
  d'écriture ;
- [ ] un devis venu d'une VRAIE urgence ; le régime franchise ; un chemin
  écrit vers un fichier absent ; une écriture tardive (OP015) portant les
  colonnes nouvelles ; une ancienne version de l'application qui créerait
  une ligne sans `urgence` (éprouvé en local seulement : elle passe, à
  faux) ; l'export au-delà de la présence des trois colonnes ; un téléphone
  qui n'est pas à l'heure de Paris.

**Contrôles et méthode** :

- [x] **Les essais SQL ne tournent toujours qu'à la main** (§2.3) : les
  comptes à relire après 2b-3 sont le 49-remise (19 erreurs, 268 justes), le
  49-conditions (27, 43) et le 49 (79, 189) ; la parité base ↔ téléphone,
  par `node scripts/generer-cas-remise.mjs --verifier` (125 cas, à la main).
  **Fait le 26/11/2026 (étape 2c-E)** : `npm run essais-sql` joue tous les
  essais, avec la parité, sur une grappe neuve, et GitHub à chaque envoi ;
  ce qui reste : « Après l'étape 2c-E ».
- [ ] **`mesure-devis` n'est pas dans `npm run verifier`** (près de 900
  mesures, environ 35 minutes) : à lancer avant toute livraison qui touche
  l'écran du devis ou « Mon entreprise ». Un passage complet peut dépasser
  la limite de temps d'une commande : lire le « ✘ », et rejouer la section
  coupée seule (`SEULEMENT=`).
- [ ] **Le banc complet n'a pas été rejoué après les trois retouches de texte
  du 13/11** (seulement `verifier-devis`, `npm run verifier` et
  `mesure-devis`).
- [ ] **Quand la base, le miroir et `cas-remise.json` changent ENSEMBLE, la
  parité ne voit rien** (banc S3) : ce qui garde, c'est la forme exacte du
  corps dans `verifier-devis`, l'invariant et la couverture du générateur.

### Après l'étape 2b-4 — ce qui reste (17/11/2026)

> **La migration de 2b-4 est APPLIQUÉE sur la vraie base depuis le
> 17/11/2026 à 07 h 35**, avec votre accord, Opus fermé (CLAUDE.md, « Le prix
> du devis lui-même, l'attestation qui arrive à échéance, le plafond de la
> franchise — étape 2b-4 »). Les avertissements « NE PAS FAIRE `git pull`
> AVANT LA MIGRATION 2b-4 » des commits `1444819`, `a247766`, `cc9697c` et
> `3767443` ne valent plus : `git pull`, puis `npx expo start -c`, suffisent
> (aucun module natif). L'essai sur la vraie base a rendu 105 vérifications
> justes ; la seule en échec venait du script, et refaite, elle est juste.
>
> **Règle « Accélérer »** : une seule relecture (base, écran, droit, un
> contradicteur par angle). **Aucun défaut grave** : 21 constats, 2 réfutés
> (D8, D11), les autres mineurs. Trois phrases de droit confirmées sont
> corrigées dans `3767443` (D2, D3, D4) ; le reste est ci-dessous. Les noms
> (B…, M…, D…, S…, J…) viennent des comptes rendus de la session, qui ne sont
> pas dans le dépôt, et du cahier (`docs/CAHIER-LOT-2B-4.md`).

**Des gestes à vous** :

- [ ] **`git pull`, puis `npx expo start -c`** (le build de développement).
  Avant, vos trois brouillons montrent un point « Dites si le devis lui-même
  est gratuit ou payant » SANS bouton (B2) : rien ne casse, la réponse attend
  la nouvelle version.
- [ ] **Vos trois brouillons** : dites, devis par devis, si le devis
  lui-même est gratuit ou payant. Vos tarifs disent « Mes devis sont
  gratuits » : la carte vous le rappelle, et un appui sur « Gratuit » éteint
  le point. Opus ne le fait pas à votre place (votre réponse Q2).
- [ ] **Votre attestation décennale** (le geste de 2b-3, toujours là) : si
  l'avis « Votre attestation décennale est valable jusqu’au … » sort sous
  « À vérifier », c'est que le chantier d'un devis pourrait s'ouvrir après
  sa fin. Mettez la nouvelle dans « Mon entreprise » → Assurances, AVEC sa
  date de fin.

**À essayer sur votre iPhone** (le build de développement, après `git pull`
et `npx expo start -c`) — **votre réponse du 21/11 : « Oui, ça marche »**.
Mais la base, relevée par sa forme le 21/11 puis le 22/11, ne porte aucune
réponse « gratuit ou payant » et aucun devis modifié depuis le 16/11 :
l'essai n'a rien écrit, et le geste ci-dessus reste à faire.

- [ ] « Conditions » : le bloc « Le devis lui-même : gratuit ou payant ? »,
  EN DERNIER sous la retenue, se trouve-t-il bien ? Les deux pastilles se
  touchent-elles au pouce (60 × 44 et 58 × 44 au navigateur) ?
- [ ] « Dans vos tarifs : vos devis sont gratuits. » : la phrase est-elle
  claire ? Un appui sur « Gratuit » suffit-il, et le point de « Pour le
  remettre » s'éteint-il ?
- [ ] « Payant » : le champ s'ouvre-t-il sous les pastilles sans qu'elles
  bougent ? Le pavé décimal et sa virgule ? Le clavier cache-t-il le champ,
  tout en bas de la carte ? « 0 » tapé : la phrase rouge ; « 1000,01 » :
  « … jusqu’à 1 000,00 € ».
- [ ] « Gratuit » puis « Payant » : le champ s'ouvre VIDE (M5, voulu par le
  cahier : le prix d'avant a été remplacé par « Gratuit »). Est-ce gênant ?
- [ ] Le point : « Choisir : devis gratuit ou payant » ouvre-t-il la carte
  SUR le bloc ? Et « Corriger », depuis la bande de sortie (un « 0 » tapé,
  puis la barre du bas), aussi, avec « ‹ Devis » pour revenir ?
- [ ] Votre brouillon valable 60 jours : l'avis de l'attestation sort-il
  sous « À vérifier », et se comprend-il (près de 580 caractères, la phrase
  du permis comprise) ?
- [ ] Plusieurs avis l'un sous l'autre : est-ce trop long à lire ? (l'avis
  du devis payant fait 583 caractères, 744 pour une association).
- [ ] VoiceOver : les deux pastilles (elles se lisent « Le devis lui-même
  est gratuit, bouton » même quand elles ne sont pas choisies — le motif
  déjà en place pour « C’est un acompte »), le champ, et l'annonce « Prix du
  devis : …, d’après vos tarifs. ».
- [ ] « Pas encore vérifié : … si ce devis relève des services à la
  personne … », sous « rien ne manque » ; et le résumé de la rangée
  « Conditions » (« Devis lui-même : gratuit ou payant ? à choisir », puis
  « Devis lui-même gratuit »).

**Au juriste, avant 2c — ce que la relecture a laissé ouvert** :

- [ ] **B1 — le rang 12 pour un client « pour son entreprise »** : le point
  « Par prudence » sort aussi quand le client commande pour son entreprise,
  dans son activité principale. L'art. 4-I de l'arrêté du 24/01/2017 dit
  « client », l'art. 2 « consommateur » : c'est **J1**, la même question que
  pour les rangs 4 (lieu) et 6 (validité). Si la réponse est « pas entre
  professionnels » : `and v_valable is distinct from 'professionnel'` dans
  les branches des rangs 4, 6 et 12, le miroir, les cas 133 et 25 f inversés,
  `cas-remise.json` régénéré.
- [ ] **D3 — « ni ce délai de rétractation ni ces règles »**, la phrase de
  prudence ajoutée pour une association, une copropriété, une société
  civile : rien n'étend L. 221-9, L. 221-10 ni L. 221-18 à une personne
  morale qui n'agit pas à des fins professionnelles ; « peut-être » à
  confirmer. Et pour une petite entreprise hors de son activité, l'avis est
  la loi (L. 221-3) sauf « au téléphone ou par messages » : L. 221-3 ne vise
  que le hors établissement.
- [ ] **D4, J18 et la phrase nouvelle** (« …avec un permis de construire, une
  déclaration d’ouverture déposée ; sans permis, un premier ordre de service
  donné, ou, à défaut, des travaux déjà commencés ») : **pas définitive**. La
  ligne 33 de l'annexe I de A. 243-1 (« Lorsqu'un professionnel établit son
  activité postérieurement à la date unique… ») peut retourner le sens de
  toute la clause « sauf si ce chantier est déjà ouvert ». **M2 de la
  relecture de la correction, non corrigé** : la loi dit « des travaux
  NÉCESSITANT un permis de construire » ; « avec un permis » peut se lire
  « le bâtiment a un permis », et « sans permis » ranger un permis
  d'aménager du mauvais côté. Si la phrase est retouchée : « si ces travaux
  demandent un permis de construire, … ; sinon, … ». Et un chantier ouvert
  AVANT le début de l'attestation actuelle relève d'une plus ancienne, ce que
  la phrase ne dit pas.
- [ ] **D1 (avec J2 et J13)** — rien ne dit que le prix d'un devis payant se
  convient AVANT qu'il soit établi ; écrire « Payant 50 € » sur un devis remis
  sans accord ne ferait sans doute rien devoir (déduit de L. 111-1 2°, pas
  écrit dans l'arrêté de 2017 : à faire confirmer). Si la phrase est ajoutée, sans forme
  imposée que la loi ne pose pas : « Son prix se convient avec votre client
  avant que vous l’établissiez. »
- [ ] **D2, ce qui reste** : L. 221-25 al. 3 a un second cas (l'information
  du 9° de L. 221-5 non donnée), non cité ; et « demande écrite » est plus
  strict que la loi pour un contrat à distance (« par tout moyen ») — avec J2.
- [ ] **D10 (avec J12)** — tarifs affichés à 30 €, ce devis à 80 € : aucun
  avis. La carte montre « Dans vos tarifs : 30,00 € TTC. » au-dessus du
  champ, et l'avis du devis payant sort déjà pour un particulier.
- [ ] **D12 (avec J15)** — « D’autres plafonds peuvent s’appliquer selon les
  matériaux que vous fournissez » ne dit pas que c'est plutôt en sa faveur
  (activité mixte : seule la part services compte contre 37 500 €).
- [ ] **D6 (avec DROIT-18)** — un franchisé sous le plafond pour CE devis ne
  lit nulle part qu'Opus ne surveille pas son chiffre d'affaires de l'année ;
  la première année, le plafond est réduit et aucun avis ne sort.
- [ ] **Le reste de la liste du cahier** (`docs/CAHIER-LOT-2B-4.md`, §1.5) :
  J1 à J13 et J50 (le prix du devis, l'arrêté de 2017, les services à la
  personne ; dont J13 et J50 : l'imputation du prix du devis sur les travaux,
  et son taux de TVA) ; J14 à J17 (la franchise) ; J18 à J25 (l'attestation) ;
  J26 à J36 (les déchets, pour 2b-5) ; J37 à J48 (le RGE, pour 2b-6) ; J49 (le
  mot « artisan »).
- [ ] **À vous dire, pas à vous demander** (cahier §1.4), hors du devis : la
  prospection par messages pour des travaux d'énergie ou d'adaptation au
  vieillissement (L. 223-8, et la messagerie d'Opus : J46) ; la mention
  France Rénov' sur la publicité de rénovation énergétique (L. 122-26 : J47) ;
  « Prix du devis : Gratuit » sur la fiche publique à côté des frais de
  déplacement (J12 : cinq ans et 750 000 € quand c'est en ligne) ; le mot
  « Artisans » déjà affiché pour tous les pros (J49) ; l'affichage des tarifs
  peut-être dû pour un artisan de dépannage (J11).

**Défauts connus, non corrigés — la base et les contrôles** :

- [ ] **B2 — la fenêtre entre la migration et `git pull`** : annoncée, sans
  effet si vous faites `git pull` (ci-dessus).
- [ ] **« Sans défaut » n'est pas lu dans le catalogue** : la colonne n'entre
  ni au cas 23 de l'essai 49-conditions (le juge des défauts) ni dans
  `DEFAUTS_ATTENDUS` de `verifier-devis`. La garde tient quand même par
  `verifier-devis` (un `default 0` n'est pas une des formes permises) et par
  les cas 13, 23 et 24 de l'essai 49-remise ; à aligner un jour.
- [ ] **Le commentaire de `TARIFS_NON_AFFICHES`** (`src/lib/tarifs.js`) dit
  encore « aucun devis n'existe encore » : faux depuis le lot 1. Le texte
  affiché est juste ; seul le commentaire est à reprendre.
- [ ] **L'appel unique des avis est figé deux fois** dans `verifier-devis`
  (dans la vérification « des changements partent », et à son nom) : tout
  changement de l'appel — passer le jour de Paris pour M1, par exemple —
  réécrit les deux.
- [ ] **La garde nouvelle du générateur** (« aucun des 125 premiers cas ne
  porte `devis_cout` ») n'est jamais atteinte par le sabotage du cahier (S5) :
  la garde de couverture se lève avant. Elle n'est prouvée que par une forme
  étroite (S5b). Rien à faire ; à savoir.
- [ ] **D19b** : la démonstration écrit `coutDevisCentimes: null` « écrit,
  jamais une clé absente » ; aucune vérification ne le tient, et c'est sans
  effet (la saisie et le miroir lisent les deux pareil).
- [ ] **Le brouillon NEUF à « 5 points »** de `mesure-devis` n'a été éprouvé
  par aucun sabotage.
- [ ] **M6 — un refus du prix par la base n'est pas tenu à part** : il
  entraînerait l'objet, le lieu et le délai avec lui. Impossible sur une
  base migrée (`validerDevis` tient la même borne) ; seulement sur une base
  EN RETARD (PGRST204). D'où l'ordre « la base d'abord, puis `git pull` »,
  nécessaire.

**Défauts connus, non corrigés — l'écran** :

- [ ] **M1 — deux jours, deux horloges, encore** : l'avis de l'attestation
  juge au jour du TÉLÉPHONE, le point de la base au jour de Paris.
  Outre-mer, le jour de l'échéance, un point « Joignez … votre attestation
  décennale » peut sortir au-dessus d'un avis « valable jusqu’au … »
  (reproduit avec la vraie fonction de la base, à l'heure réelle). C'est
  l'entrée « Deux jours, deux horloges » de 2b-3, qui gagne l'avis de la
  saisie ; la piste reste « le jour de Paris des deux côtés » — pas l'avis
  seul, qui contredirait alors la rangée de « Mon entreprise ».
- [ ] **M2 — une décennale renouvelée jointe SANS date** : l'avis dit
  « Demandez-la à votre assureur » alors qu'elle est jointe. Rien de faux ; à
  ajouter, si vous le voulez : « … ou donnez dans « Mon entreprise » la date
  de fin de celle que vous avez déjà jointe ».
- [ ] **M3 — `lireFiche` (`MonEntreprise.js`) n'a pas de garde de
  démontage** : une relecture tardive de la fiche, après la fermeture, fait
  jeter la relecture des assurances, et l'avis garde l'ancienne date jusqu'à
  l'ouverture suivante d'un devis. Rare ; et le commentaire d'`OpusApp.js`
  (« aucun `surEmetteur` ne vient après la fermeture ») est faux. Correction :
  une génération à part pour les assurances, que `recevoirEmetteur` ne touche
  pas — PAS un drapeau « monté », qui couperait aussi la remontée des tarifs.
- [ ] **M4 — fermer « Mon entreprise » relit maintenant le régime** : un
  échec à 8 s remplace un régime connu, et aucun poste ne s'ajoute avant
  « Réessayer ». Rien de faux. Correction possible : sur l'échec d'une
  relecture DISCRÈTE, garder le régime et n'oublier que les assurances — à
  décider pour les quatre appels ensemble.
- [ ] **M5 — « Gratuit » puis « Payant »** : le champ s'ouvre vide (ou sur la
  proposition des tarifs). Conforme au cahier ; si vous le voulez, la carte
  retiendrait le dernier prix payant de la session.
- [ ] **M7 — des tarifs en échec au démarrage le restent jusqu'à l'ouverture
  de « Mon entreprise » ou une nouvelle session** (une réponse tardive les
  corrige aussi ; antérieur à 2b-4) : `lireRegime` relit pourtant la fiche, tarifs compris,
  sans les garder. 2b-4 y ajoute des lecteurs (la phrase « Vos tarifs n’ont
  pas pu être lus. », la proposition, deux avis), tous dans le sens sûr.
- [ ] **« Corriger » rouvre « Conditions » en haut** pour la validité et la
  retenue (défaut d'avant ; 2b-4 ne le corrige que pour le prix).
- [ ] **La proposition quand les tarifs changent pendant la saisie** : elle
  suit `mesTarifs` ; et la phrase des tarifs qui arrive pendant que la carte
  est ouverte fait descendre le champ d'une ligne (lu, pas mesuré).
- [ ] **Des tarifs écrits puis vidés restent une ligne vide** (ni la
  démonstration ni la base ne savent retirer une ligne de tarifs) : sans
  effet, `tarifsConnus` lit les deux pareil.

**Défauts connus, non corrigés — les textes** :

- [ ] **D5 — un délai écrit à la main fait taire l'avis de l'attestation** :
  l'horizon ne compte les 30 jours que pour le délai par défaut. Rien de faux
  n'est affiché (« Pas encore vérifié » nomme « la date où le chantier
  s’ouvrira ») ; c'est 2c qui recalcule au jour de la remise.
- [ ] **D7 — « le devis lui-même » n'est pas tenu partout** : « Pour dire que
  ce devis est gratuit, touchez « Gratuit ». », le bouton « Choisir : devis
  gratuit ou payant », et « Le prix d’un devis s’écrit jusqu’à 1 000,00 € »
  (une borne d'Opus dite comme un fait). Le cahier se contredisait (T19
  contre ses annexes) ; la plus petite correction est le message du « 0 »
  seul.
- [ ] **D9** — « Ce prix ne s’ajoute pas au total des travaux » peut se lire
  comme une règle : « Opus ne l’ajoute pas au total des travaux. », si vous
  le voulez.
- [ ] **« au moins » dans les phrases des rangs 4 et 6** (`devis_lieu`,
  `devis_validite`) : elles disent « La loi le demande pour … signé dans vos
  locaux », l'étroitesse corrigée pour le prix. Un lot à part, après J3.
- [ ] **Les deux copies de la mention de franchise** (`devis.js` et
  `LIBELLES_IMPRIMES` d'`emetteur.js`) : à réunir quand `mentions-devis.js`
  naîtra (2c).
- [ ] **La ré-acceptation des CGU** : toujours absente, alors que `VERSION`
  a encore changé (`'2026-11-17'`).

**Rangé par le cahier (§7), pour qu'on ne le redécouvre pas** :

- [ ] la qualité d'« artisan » sur un devis imprimé (Q6, avant 2c ; J49) ;
- [ ] le bloc public « Ses tarifs » (« Prix du devis : Gratuit » à côté du
  déplacement) : rien ne change, à décider avec le juriste (J12, J11) ;
- [ ] la franchise de la première année : abaisser le seuil demanderait la
  date de création de l'entreprise (la preuve SIRET la range-t-elle ? À
  VÉRIFIER) ;
- [ ] la sous-traitance (pour le RGE, son omission rend le contrat nul ; pour
  les déchets, J34) : Opus ne la modélise pas encore — **pour le RGE, elle
  l'est depuis 2b-6, le 24/11** (« Vos sous-traitants » dans « Mon
  entreprise », et la question « Sous-traitance » de la carte « Énergie et
  label RGE ») ; pour les déchets, toujours pas ;
- [ ] une date de début des travaux : écartée, l'avis s'en passe ;
- [ ] la main-d'œuvre hors établissement (close au lot 1) et un devis gratuit
  par exception quand les tarifs disent payant (voulu) : rien à faire.

**Pour 2c — ce que 2b-4 lui laisse** :

- [ ] imprimer « gratuit » ou « payant » et le prix — où, sur le gabarit, est
  une décision de 2c ; le refus de remise lit la MÊME liste, rang 12 compris ;
  et FIGER le prix du devis sur le devis remis ;
- [ ] **recalculer l'avis de l'attestation au jour de la remise** (calculé
  sur un brouillon, il sous-estime : la validité court de la date de remise),
  et trancher le jour qui compte (M1) ;
- [ ] l'imputation du prix du devis sur les travaux, et son taux de TVA (J13,
  J50) ; au module facture, la note due avant paiement d'un devis payant dès
  25 € TTC ;
- [ ] si les services à la personne entrent un jour (Q3) : la copie figée du
  client avec son adresse, la conservation d'un an, les prix HT et TTC de
  chaque prestation.

**Les étapes suivantes** :

- [x] **2b-5, les déchets de chantier.** **FAITE : construite le 21/11,
  migrée le 22/11** (« Après l'étape 2b-5 »). La question y est devenue
  « S’agit-il de travaux sur un bâtiment, ou de jardinage ? » (votre réponse
  P1), et la classe de blancs n'a PAS été consolidée avant (T1 du cahier
  2b-5 : une refonte de lots finis, à vous proposer d'abord). Ce qui était
  écrit le 17/11 : une question à vous d'abord (Q4, cahier §1.3 bis). La forme recommandée (cahier §8.1) : vos lieux de dépôt
  rangés une fois dans « Mon entreprise », une carte « Déchets » par devis
  (quantité, tris, lieux, coût estimé hors des totaux), et une question « Ces
  travaux produisent-ils des déchets ? », « Oui » tant que rien n'est dit ;
  un motif au rang 13. **Avant elle, la classe de blancs consolidée** : huit
  copies dans cinq fonctions SQL et deux constantes JavaScript, et 2b-5
  ajoute des colonnes de texte. `motifs_refus_remise` lirait une table de
  plus (le cas 14 c s'ouvre en le décidant). Jamais « registre des déchets »
  dans une phrase. Vos métiers rendent presque tous vos devis concernés.
- [x] **2b-6, le label RGE.** **FAITE : construite et migrée le 24/11**
  (« Après l'étape 2b-6 ») : deux questions par devis (votre réponse Q5), une
  liste à cocher (P1), vos sous-traitants rangés une fois (P3), la
  déclaration « je ne détiens pas de label » sur chaque devis (P11). Ce qui
  était écrit le 17/11 : une question à vous d'abord (Q5). La forme
  recommandée (cahier §8.2) : deux questions par devis pour un particulier ou
  une association (« Ces travaux portent-ils sur l'énergie d'un logement ? »,
  et la sous-traitance), votre label dans « Mon entreprise » — **jamais le
  badge `rge` de la fiche**, que pose l'administration ; un motif au rang 14.
  Et la garde déjà écrite : jamais le RGE comme condition d'un taux de TVA.
- [ ] **Puis 2c** (numéro, aperçu au format final, PDF, remise, tri des devis
  remis).

**Ce que l'essai sur la vraie base n'a pas joué** :

- [ ] aucun écran sur la vraie base (les six avis se calculent au
  téléphone ; l'écran n'a tourné qu'en démonstration) ; la file d'écriture
  elle-même (les numéros d'écriture ont été fabriqués par le script) ;
- [ ] la phrase de prudence d'une association, jamais vue à l'écran ; un
  téléphone hors de l'heure de Paris ; le régime franchise ; un devis venu
  d'une demande ou d'une urgence.

**Contrôles et méthode** :

- [x] **Les essais SQL ne tournent toujours qu'à la main** (§2.3) : les
  comptes à relire après 2b-4 sont le 49-remise (21 erreurs, 289 valeurs
  jugées, le compte `t` sur 288), le 49-conditions (27, 43) et le 49 (79) ;
  la parité, par `node scripts/generer-cas-remise.mjs --verifier` (139 cas).
  Ils se jouent depuis la RACINE du dépôt.
  **Fait le 26/11/2026 (étape 2c-E)** : `npm run essais-sql` joue tous les
  essais, avec la parité, sur une grappe neuve, et GitHub à chaque envoi ;
  ce qui reste : « Après l'étape 2c-E ».
- [ ] **`mesure-devis` n'est pas dans `npm run verifier`** : 953 mesures,
  33 min 30 s au passage complet. Il lit l'arbre VALIDÉ depuis la racine de
  React, jamais la fibre d'un élément du DOM.
- [ ] **Le banc complet n'a pas été rejoué** après les trois phrases de droit
  (seulement six sabotages de ces corrections, et quatre de leur relecteur).
- [ ] **Le relevé complémentaire d'une migration** (comptes, ACL, md5 des
  `id:xmin`, sessions visibles), joué avant ET après, n'est pas dans le dépôt :
  il vit dans les comptes rendus de la session. À y verser, la prochaine fois
  qu'une migration touche des lignes existantes.

### Après l'étape 2b-5 — ce qui reste (22/11/2026)

> **La migration de 2b-5 est APPLIQUÉE sur la vraie base depuis le
> 22/11/2026 à 12 h 40**, avec votre accord, Opus fermé (CLAUDE.md, « Les
> déchets du chantier, les lieux de dépôt, « Aucun dépôt » — étape 2b-5 »).
> Les avertissements « NE PAS FAIRE `git pull` AVANT LA MIGRATION 2b-5 » des
> commits `48bdef6`, `c0a36ae` et `66b2e9b` ne valent plus : `git pull`, puis
> `npx expo start -c`, suffisent (aucun module natif). L'essai sur la vraie
> base a rendu 160 vérifications justes sur 160, et son contrôle par un
> second agent l'a jugé conforme sur le fond.
>
> **Règle « Accélérer »** : une seule relecture (droit, base, écran,
> contrôles, un contradicteur par angle). 31 constats, **quatre graves**,
> corrigés dans `c0a36ae` : « Sur le chantier : Facultatif » (DROIT-R1),
> l'aide du formulaire d'un lieu (DROIT-R4), le onzième lieu (BASE-R1 =
> ÉCRAN-1), « en lecture » pris pour « en échec » (ÉCRAN-3). Puis votre
> décision DROIT-R2, construite dans `66b2e9b`, et éprouvée deux fois. Le
> reste est ci-dessous. Les noms (DROIT-…, BASE-…, ÉCRAN-…, CTL-…, R2-…,
> T-C…, B…, J…) viennent des comptes rendus de la session, qui ne sont pas
> dans le dépôt, et du cahier (`docs/CAHIER-LOT-2B-5.md`).

**Des gestes à vous** :

- [x] **`git pull`, puis `npx expo start -c`** (le build de développement) —
  **fait** : vous avez essayé 2b-5 sur votre iPhone le 23/11 (« jai tester
  sur mon iphone et tous fonctionne corectement »).
- [ ] **Vos trois brouillons — UN est fait** (relevé le 23/11 au soir) : les
  quatre rubriques remplies, plus de point au rang 13. **Les deux autres
  gardent le point.** Ouvrez « Déchets » dans chacun. Répondez
  « Non, ni l’un ni l’autre » s'il ne s'agit ni de travaux sur un bâtiment
  ni de jardinage ; sinon, remplissez les quatre rubriques. Vos métiers
  rendent presque tous vos devis concernés. Opus ne répond pas à votre
  place.
- [x] **Rangez vos lieux de dépôt** — **un lieu est rangé** (une déchèterie
  publique, le 23/11). D'autres s'ajoutent quand il le faut, dans « Mon
  entreprise » → « Vos lieux de
  dépôt des déchets » : la raison sociale de celui qui EXPLOITE le lieu (pas
  seulement le nom du lieu), son adresse, son type. Rangés une fois, ils se
  choisissent ensuite dans chaque devis.
- [ ] **Le geste de 2b-4 est fait sur UN brouillon sur trois** : relevé le
  23/11 au soir, celui des déchets porte « gratuit ». Les deux autres n'ont
  toujours pas de réponse « gratuit ou payant », et gardent ce point
  (« Après l'étape 2b-4 »).
- [ ] **Relisez la phrase sous « Aucun dépôt »** (R2-1), qui est de nous, pas
  de vous : « Des déchets partiront à part : choisissez où vous les
  déposerez. Si en fait rien ne quitte le chantier, choisissez « Aucune
  collecte séparée ». » Elle s'affiche quand « Aucun dépôt » est choisi
  alors que le tri nomme des déchets qui partiront à part.
- [ ] **À décider (R2-2 = D1)** : sur l'iPhone, VoiceOver n'entend pas cette
  phrase paraître, et elle peut naître hors de l'écran (mesuré au
  navigateur : y = 1 481 pour une fenêtre de 852, la case touchée à
  y = 551). Faut-il l'annoncer, comme la phrase du onzième lieu, ou la
  rangée « À compléter : lieu » et le point « La loi » suffisent-ils ?

**À essayer sur votre iPhone, en détail** — vous l'avez essayé en bloc le
23/11, et la base montre un lieu rangé et un devis aux quatre rubriques
remplies ; ce qu'elle ne peut pas montrer reste ici :

- [ ] la carte « Déchets du chantier » et le clavier : la quantité et le coût
  sur le pavé décimal (la virgule), le champ du coût tout en bas de la carte
  — le clavier le cache-t-il ?
- [ ] les quatorze cases du tri et les cases des lieux au pouce ; les deux
  pastilles de la question (« Non, ni l’un ni l’autre » · « Oui (par
  défaut) ») sur un petit écran (une seule rangée à 320 points au
  navigateur) ;
- [ ] « Aucune collecte séparée » et « Aucun dépôt », qui retirent ce qui
  était coché : la phrase annoncée se comprend-elle ? Et une case décochée
  fait remonter la pastille du dessous de 2 points (55 → 53 au navigateur,
  antérieur à l'étape) : est-ce visible ?
- [ ] « Sur le chantier » (le broyage, le compostage ou le paillage), et sa
  phrase pour le jardinage ;
- [ ] le formulaire d'un lieu : l'adresse et ses suggestions (la vraie Base
  Adresse, jamais essayée ici), le code postal sur le pavé numérique,
  « Retirer ce lieu » en deux appuis ;
- [ ] la porte « Mes lieux de dépôt » depuis la carte, et le retour ;
- [ ] la rangée « Déchets » entre « Le chantier » et « Conditions » : ne
  saute-t-elle jamais (56 points à 393 au navigateur, quel que soit son
  état) ?
- [ ] un onzième lieu coché : la phrase « Dix lieux au plus par devis… »
  sous les cases, la vibration, l'annonce ;
- [ ] VoiceOver : les cases sont des interrupteurs (`Interrupteur`, rôle
  `switch`) ; et, sur le témoin (la case de la déclaration de TVA, rôle
  `checkbox`), VoiceOver dit-il « coché » ou « checked » ? Et la virgule
  d'une rangée de lieu (« Déchèterie professionnelle, Lambesc »), et le
  libellé parlé du coût (« Coût estimé HT des déchets »).

**Au juriste, avant 2c** :

- [ ] **J51, élargie par votre décision DROIT-R5** (« Garder « La loi » ») :
  un artisan qui suit l'aide « Dans le doute (un dépannage, une réparation…),
  gardez Oui » voit le point passer de « Par prudence » à « La loi —
  … puisque vous avez répondu « Oui » ». Or « Oui » répond à une question
  plus large que la loi, à dessein ; pour un dépannage, rien n'a changé en
  droit entre les deux états. La question : « travaux sur un bâtiment »
  peut-il rester la question, et la nature « La loi » sur un « Oui » ? Si
  la réponse est non : la nature « prudence » pour les deux clés, la phrase
  sans son « puisque » (49.9, `MOTIFS_DEVIS`, `cas-remise.json`, les
  longueurs des gabarits).
- [ ] **J31, avec la phrase R2-1** : des déchets qui partent MÉLANGÉS à la
  déchèterie, sous « Aucune collecte séparée » ET « Aucun dépôt » choisis par
  l'artisan : le devis dirait « rien ne quittera le chantier » sans point de
  collecte, et Opus ne peut pas le voir. Et un devis sans point de collecte
  (le client qui garde ses déchets, le réemploi sur place, tout broyé ou
  composté) est-il complet ?
- [ ] **J26, avec DROIT-R10** : l'exception du IV de L. 541-21-2-3 (les
  travaux soumis au diagnostic de L. 111-10-4 du code de la construction)
  n'est pas proposée ; l'aide ne dit plus « tout devis », pour ne pas
  promettre qu'il n'y en a pas.
- [ ] **Le reste de la liste du cahier** (`docs/CAHIER-LOT-2B-5.md`, §1.5) :
  J26 à J36 (du cahier 2b-4) ; J29 (le coût : un montant à part, HT ou TTC,
  face aux arrêtés de 1987 et de 2017) ; J32 (petit chantier, « aucune
  collecte séparée », les biodéchets) ; J52 (déchets dangereux et repérage
  amiante) ; J53 (les options comptent-elles) ; J54 (les listes de types et
  de déchets, dont les familles de R. 543-289 II et les terres) ; J55
  (« 15 000 € pour une société ») ; J56 (une rubrique imprimée à partir de
  faits fermés engage-t-elle l'éditeur ?) ; J57 (deux montants hors des
  totaux sur le même devis) ; J58 (la liste des déchets collectés à part
  dit-elle « l'effort de tri » ?) ; J59 (la quantité seule, que le I de la
  loi ne nomme pas, est-elle sanctionnée ?) ; J60 (un lieu tenu par un
  entrepreneur individuel porte le nom d'une personne).

**Défauts connus, non corrigés — l'écran** :

- [ ] **R2-2 = D1** — la phrase sous « Aucun dépôt » ne s'annonce pas sur
  iPhone (ci-dessus, à décider). Parade, si vous la voulez : l'annoncer par
  `retour.annoncer()` quand `aucunDepotContredit` passe de faux à vrai sous
  un appui (dans `toucherDechet` et `toucherAucunDepot`), sur le modèle du
  plafond.
- [ ] **R2-3** — `aucunDepotContredit` ne regarde pas les lieux choisis : un
  devis que la base porte avec un lieu existant ET « Aucun dépôt » montre la
  phrase sous une case cochée, quand la rangée dit la rubrique remplie.
  L'application ne fabrique jamais cet état (un client modifié, une écriture
  directe). Parade : ne montrer la phrase que si
  `rubriquesDesDechets(...).lieu === false`.
- [ ] **ÉCRAN-4** — quand la liste des lieux arrive, les cases se posent là
  où étaient « Réessayer » et la porte ; deux chemins restent (« Réessayer »
  puis un second appui après la réponse ; une réponse tardive après les 8 s
  d'`avecDelai`). Un choix de mise en page : une ligne fixe au-dessus des
  cases (texte à valider), ou la rangée de boutons en premier.
- [ ] **ÉCRAN-2 (avec ÉCRAN-4)** — « Aucun dépôt » enregistré n'est pas
  montré quand la liste est en lecture ou en échec : la montrer choisie et
  inactive, hors de la place des cases.
- [ ] **ÉCRAN-3, les restes** — le commentaire de 2b-4 dans `OpusApp.js`
  (« aucun `surEmetteur` ne vient après la fermeture ») est faux, mesuré ;
  les assurances ne sont pas reposées par `recevoirEmetteur` (sans effet
  aujourd'hui : elles sont gardées) — c'est M3 de 2b-4, toujours ouvert.
- [ ] **T12** — une erreur de la seule lecture des lieux fait tomber la
  lecture entière du régime et des assurances (le chemin choisi en 2b-4 pour
  les assurances).
- [ ] **T16** — un changement de régime de TVA ne convertit pas un coût des
  déchets déjà écrit (« HT » au régime réel, « en euros » sinon).
- [ ] **BASE-12** — un lieu ajouté dont la réponse se perd peut être envoyé
  deux fois (l'identifiant est choisi par la base, comme pour une
  assurance) : le doublon se voit et se retire.
- [ ] **Un lieu belge ou suisse** (code postal à quatre chiffres) est
  refusé ; **un lieu-dit ou une zone d'activités** n'est pas proposé par le
  champ d'adresse (la Base Adresse les rend comme lieux-dits, écartés) :
  l'aide dit de taper l'adresse telle qu'elle est.
- [ ] **D2** — les 1 002 guillemets de `devis.js` ont des espaces ordinaires :
  un guillemet peut rester seul en fin de ligne (le défaut corrigé dans
  `annonces.js` le 26/10). Un lot de typographie à part, s'il est voulu.
- [ ] **CTL-6, un choix** — la règle des mots interdits (« agréé »…) ne
  s'étend pas au formulaire d'un lieu ni à la section des lieux de
  `FicheEmetteur.js`.

**Défauts connus, non corrigés — la base et les contrôles** :

- [ ] **Le commentaire de 46.2 bis** (`schema.sql`) dit que MAINTAIN « part
  dans un appel À PART » de la migration : sur la vraie base, l'appel n'était
  pas nécessaire et n'est pas parti (second regard, écart 2). Une phrase à
  aligner, sans migration.
- [ ] **CTL-1 et CTL-2, la part de `npm run verifier`** : un texte ou un
  champ caché sous `{false && …}` ou sous une condition de trop n'est vu que
  par `mesure-devis`, à la main (prouvé : trois sabotages, aucun vu par
  `npm run verifier`). Parade : étendre la pile de 45 d de `verifier-devis`
  (et celle de `verifier-emetteur`) aux accolades du JSX.
- [ ] **Deux commentaires de `verifier-devis.mjs`** (lignes 1524 et 9049)
  citent « L. 541-9-1 », là où tout le reste du dépôt cite
  L. 541-21-2-3 : trouvé en écrivant cette section ; un commentaire, à
  aligner.
- [ ] **Un commentaire de `src/lib/devis.js`** (ligne 5441, au-dessus de
  `LE_PLUS_LARGE_EN_TROIS_CHIFFRES`) dit encore « 511 au plus depuis 2b-4 :
  un motif pour chacun des rangs 1, 2, 4 à 12 » : depuis 2b-5, c'est 512,
  rangs 1, 2, 4 à 13. Toujours trois chiffres, donc rien de faux à l'écran ;
  trouvé à la relecture de la documentation, à aligner.
- [ ] **`verifier-tva.mjs:1538`** ne nomme pas `emetteur_lieux_depot` dans son
  alternation ; la porte est fermée deux fois ailleurs (la vérification
  suivante du même contrôle, et `PRIVEES_EDGE` de `verifier-legal`). À
  élargir le jour où l'on y repasse.
- [ ] **La classe de blancs, toujours pas consolidée** (T1) : **douze copies
  dans six fonctions SQL** (`tient_les_tarifs`, `tient_les_tarifs_publics`,
  `tient_le_devis`, `tient_la_ligne_de_devis`, `tient_le_poste`,
  `tient_le_lieu_de_depot`), plus deux constantes JavaScript
  (`BLANCS_TARIFS`, `BLANCS`) ; `verifier-devis` §17 les compare. La
  consolider est une refonte de cinq lots finis : à vous proposer d'abord.
- [ ] **Les seules gardes de 2b-5 que `npm run verifier` ne joue pas**
  (relecture des contrôles) : l'amende cachée, une case de lieu qui
  afficherait l'adresse, la démonstration qui retirerait tous les lieux ne
  sont vues que par `mesure-devis`. C'est §2.3, et `mesure-devis` à la
  main. Trois autres, que la relecture trouvait au même endroit, sont
  tenues depuis ses corrections : la clé des lieux en `restrict` (CTL-8) et
  le déclencheur sur l'insertion seule (CTL-7), par `verifier-emetteur` ;
  les valeurs pré-remplies fausses (CTL-9), par `verifier-devis` (h bis).

**Pour 2c — ce que 2b-5 lui laisse** :

- [ ] **Le contrat de `devis.dechets_lieux`** (T2, BASE-R2) : *un identifiant
  de `dechets_lieux` ne prouve aucune appartenance ; tout lecteur filtre par
  `pro_id`, y compris dans une fonction `security definer` ; la remise
  COPIERA les lieux DISTINCTS, dans l'ordre, et FIGERA le tableau*. Modèle :
  le cas 26 c de l'essai 49-remise (l'enveloppe `security definer`). Sur la
  vraie base, le lieu d'une autre entreprise écrit dans un devis est accepté
  et jamais compté ; un lieu retiré laisse un identifiant orphelin.
- [ ] **Le refus de remise lit la MÊME liste**, rang 13 compris ; **rien
  d'un devis « Non »** n'est imprimé ni copié.
- [ ] **La phrase imprimée** des déchets s'écrit en 2c, à partir des faits
  fermés, et se relit (J56) ; **une table de libellés IMPRIMÉS des types
  d'installation** (DROIT-R9 (3)) : « Dépôt de votre entreprise » se lit
  juste à l'écran, ne s'imprime pas tel quel. **(30/11/2026, 2c-2)** : écrite
  pour l'aperçu (`OPUS.dechets…`), avec la table `TYPES_INSTALLATION_IMPRIMES`
  (`src/data/mentions-devis.js`) ; reste à relire (J56, J-V5, J-V8).
- [ ] **Le coût** : comment il est facturé (compris dans les prix, une
  ligne, rien) — la loi sur l'affichage des prix peut l'exiger (J29) ; deux
  montants hors des totaux sur le même devis (J57). **(30/11/2026, 2c-2)** :
  tranché par votre Q5 du 29/11 : la page dit « (compris dans les prix du
  devis) », et la carte « Déchets » rappelle d'ajouter une ligne pour
  l'évacuation si ce coût n'y est pas ; J29 et J57 restent au juriste (J-V8).
- [ ] **Ce que 2b-5 ne fait pas** (cahier §8) : aucun texte libre (le client
  qui garde une partie des déchets, un dépôt intermédiaire) ; ni l'exception
  du diagnostic (J26), ni une question « dépannage » (J27) ; aucune
  proposition du coût depuis une ligne « Évacuation » ; les bordereaux de
  dépôt.

**Les étapes suivantes** :

- [x] **2b-6, le label RGE.** **FAITE : construite et migrée le 24/11**
  (« Après l'étape 2b-6 »). Ce qui était écrit le 22/11 : une question à
  vous d'abord (Q5, cahier 2b-4, §1.3 bis). Un motif au rang 14 ; jamais le
  badge `rge` de la fiche, que pose l'administration ; jamais le RGE comme
  condition d'un taux de TVA.
- [ ] **Puis 2c** (numéro, aperçu au format final, PDF, remise, tri des devis
  remis) ; la question du mot « artisan » sur un devis imprimé (Q6) avant.

**Ce que l'essai sur la vraie base n'a pas joué** :

- [x] **le relevé de la base après le ménage**, par sa forme (22/11) :
  14 comptes, 8 fiches pro, 21 publications, 3 devis, 11 lignes,
  4 ventilations, 0 lieu de dépôt, aucun compte `@exemple-opus.test`, aucune
  ligne aux identifiants de l'essai, aucun fichier, les maxima et les
  empreintes `id:xmin` des devis réels identiques à l'avant ;
- [ ] aucun écran sur la vraie base (la carte, la rangée, « Mon entreprise »,
  la phrase sous « Aucun dépôt ») ; la file d'écriture elle-même, et la paire
  `dechets_lieux` / `dechets_sans_depot` écrite d'un seul geste ;
- [ ] la modification d'un lieu par son titulaire (le déclencheur garde-t-il
  `created_at` et rogne-t-il les blancs à la modification ? seulement par
  les essais locaux) ;
- [ ] « Sur le chantier » qui ne remplit jamais le tri ; un lieu en double ;
  les bornes (dix lieux, quatorze sortes, une quantité de 99 999 999) ; un
  code postal avec une insécable à l'intérieur ; le régime franchise ; un
  devis venu d'une demande ou d'une urgence ;
- [ ] **six cas de la règle, relevés par le contrôle de l'essai** : une
  quantité au-dessus de la borne (100 000 000) ; un tableau à deux
  dimensions ou dont l'indice ne commence pas à 1 ; les longueurs maximales
  de l'adresse (200), de la commune (100) et du libellé (80) ; le tri
  {aucune} sans « Aucun dépôt » ni lieu (le point doit rester) ; « Non » sur
  des rubriques à moitié remplies ; le nombre de clés de l'export (18). Tous
  tenus par les essais locaux et `cas-remise.json`.

**Contrôles et méthode** :

- [x] **Les essais SQL ne tournent toujours qu'à la main** (§2.3) : les
  comptes à relire après 2b-5 sont le 43 (0), le 46 (27), le 47 (18), le 49
  (79), le 49-conditions (27, 51 valeurs justes), le 49-remise (38 erreurs,
  365 valeurs justes, son compte `t` sur 364), le 51d (23) et la suppression
  de compte (3) ; la parité, par
  `node scripts/generer-cas-remise.mjs --verifier` (184 cas). Ils se jouent
  depuis la RACINE du dépôt.
  **Fait le 26/11/2026 (étape 2c-E)** : `npm run essais-sql` joue tous les
  essais, avec la parité, sur une grappe neuve, et GitHub à chaque envoi ;
  ce qui reste : « Après l'étape 2c-E ».
- [ ] **`mesure-devis` n'est pas dans `npm run verifier`** : 1 050 mesures au
  passage complet de la construction (37 min) ; après la relecture et
  DROIT-R2, seules ses sections 2b-5 ont été rejouées (132).
- [ ] **Le banc complet n'a pas été rejoué** après la phrase R2-1 (seulement
  X2, X4 et B2), ni après les corrections de la relecture (seulement leurs
  36 sabotages).
- [ ] **Un outil d'essai recopié d'un lot à l'autre se relit** : la copie de
  la bibliothèque de 2b-4 ne retirait pas la session du résumé journalisé
  (corrigé avant la première requête). Et le relevé complémentaire d'une
  migration n'est toujours pas dans le dépôt.
- [ ] **Le compte rendu de l'essai porte cinq affirmations que son journal
  ne porte pas** (l'heure de début à la seconde, la fin de validité des
  preuves SIRET, une sonde non journalisée, deux chemins sans leur
  `&limit=1`, et « tri vide de valeur : le point vient du tri », qui vient
  du miroir) : rien de faux, mais à faire journaliser la prochaine fois.

### Après l'étape 2b-6 — ce qui reste (24/11/2026)

> **La migration de 2b-6 est APPLIQUÉE sur la vraie base depuis le
> 24/11/2026**, avec votre accord (« Oui, Opus est fermé »), en deux parties
> gardées par leur empreinte : `lot_2b_6_partie_1_labels_sous_traitants` à
> 21 h 40 et `lot_2b_6_partie_2_energie_du_devis` à 21 h 44 (CLAUDE.md,
> « Le label RGE, les signes de qualité, les sous-traitants — étape 2b-6 »).
> Les avertissements « NE PAS FAIRE `git pull` AVANT LA MIGRATION 2b-6 » des
> commits `45f80bc`, `c3e3801` et `b919d13` ne valent plus : `git pull`,
> puis `npx expo start -c`, suffisent (aucun module natif). L'essai sur la
> vraie base a rendu 235 vérifications justes sur 235, et son contrôle par un
> second agent l'a jugé fidèle au journal.
>
> **Règle « Accélérer »** : une seule relecture (droit, base, écran,
> contrôles, un contradicteur par angle). 35 constats, **trois graves**,
> corrigés dans `c3e3801` : l'amende du label posée sous la sous-traitance
> (DROIT6-1), trois aides qui disaient « la loi demande » sans dire pour qui
> (DROIT6-5), la carte qui montrait l'ANCIENNE liste après une écriture dans
> « Mon entreprise » (ÉCRAN-1). Puis vos décisions du 24/11 (les quatre
> phrases, « 3 travaux couverts », construites dans `b919d13` et éprouvées ;
> « pourront », dans `e1338f0`). Le reste est ci-dessous. Les noms
> (DROIT6-…, BASE-R…, ÉCRAN-…, CTL6-…, ÉPR-…, S…, E…, J…) viennent des
> comptes rendus de la session, qui ne sont pas dans le dépôt, et du cahier
> (`docs/CAHIER-LOT-2B-6.md`).

**Des gestes à vous** :

- [ ] **`git pull`, puis `npx expo start -c`** (le build de développement ;
  aucun module natif, rien à reconstruire).
- [ ] **Vos trois brouillons gagnent le point du rang 14** (relevé avant la
  migration : 3, et 3 après) : « Dites quels travaux d’énergie de la liste ce
  devis comporte, ou « Aucun de ces travaux »… », « Par prudence ». Ouvrez
  « Énergie (label RGE) » dans chacun : « Aucun de ces travaux » l'éteint ;
  sinon, cochez les travaux, dites votre label (ou que vous n'en détenez pas,
  travail par travail) et la sous-traitance. Opus ne répond pas à votre
  place. Les gestes de 2b-4 et de 2b-5 restent à faire sur deux de ces
  brouillons (« Après l'étape 2b-5 »).
- [ ] **Rangez vos signes de qualité** dans « Mon entreprise » → « Vos signes
  de qualité (label RGE) », si vous en détenez : l'organisme, l'intitulé tel
  qu'il figure sur le certificat, les travaux couverts, la date de fin, et le
  certificat joint. Sans certificat, un signe ne couvre rien. **Et vos
  sous-traitants**, s'il y en a : leur nom, leur SIRET, leur label ou non, et
  leur justificatif. Rien de cela ne s'affiche sur votre fiche publique.
- [ ] **Relisez les textes écrits par nous, pas par vous** : les trois aides
  bornées par la relecture (DROIT6-5 : « Pour un client qui commande à titre
  privé, la loi demande… », sous « Sous-traitance » et dans les deux
  « Joindre ») ; « Ce que cela change pour ses aides, Opus ne l’écrit pas
  encore. », sous la case « Je ne détiens pas… » et sous « Non » d'un
  sous-traitant (DROIT6-8) ; l'aide des travaux, « même fait par un
  sous-traitant » (DROIT6-11) ; les dix-sept textes de « Mon entreprise »
  composés à la construction (placeholders, « non lus », messages) ; et, dans
  les textes légaux, les deux phrases de « Vos documents professionnels »
  (DROIT6-4) et la phrase sur les sous-traitants de « Les clients que vous
  enregistrez » (DROIT6-11).
- [x] **ÉPR-1 — la phrase du second appui de « Retirer ce signe de
  qualité »** : couverte par votre décision « pourront ». Elle disait
  « vous redemanderont », faux pour un brouillon qui portait déjà « Je ne
  détiens pas de label » pour ce travail (la déclaration reprend effet), ou
  dont le client commande pour son entreprise.

**À décider** :

- [ ] **DROIT6-2 — « Plus tard »** (votre réponse du 24/11) : quand seule la
  sous-traitance manque et que le travail est le photovoltaïque ou le
  désembouage, le point dit « la loi le demande » pour le label aussi. La
  forme proposée : une quatrième clé (« Dites si une autre entreprise fera
  tout ou partie de ce devis : la loi le demande pour un client qui commande
  à titre privé. ») — elle change la base (49.9), le miroir, `CONTRAT_B2`
  (23 clés), et la phrase est à vous. À écarter : tout passer en « Par
  prudence ».

**À essayer sur votre iPhone** (les huit questions du cahier, §7, plus ce
que la relecture et vos phrases ont ajouté) :

- [ ] **la carte** « Énergie et label RGE » : « Aucun de ces travaux »
  visible à l'ouverture, en tête ; les dix-neuf cases au pouce, lisibles à
  320 points ; au repos, « Chaque choix s’enregistre aussitôt. » ;
- [ ] **la rangée « Énergie (label RGE) »**, entre « Déchets » et
  « Conditions » : ne saute-t-elle jamais (56 points à 393 au navigateur,
  quel que soit son état) ?
- [ ] **la case « Je ne détiens pas de label RGE pour ces travaux »** sous le
  BON travail ; et l'amende, désormais sous « Votre label RGE », avant
  « Sous-traitance » ;
- [ ] **le formulaire d'un signe de qualité** : le calendrier et ses flèches
  « année », « Joindre le certificat » par la Photothèque, l'Appareil photo
  et Fichiers ; la ligne « 1 travail couvert » ou « N travaux couverts » de
  sa rangée ;
- [ ] **le formulaire d'un sous-traitant** : le pavé numérique du SIRET, une
  clé fausse refusée (« Ce numéro SIRET n’est pas valable : relisez ses
  quatorze chiffres. »), les phrases sous « Non » ;
- [ ] **les deux portes vers « Mon entreprise »** (« Mes signes de
  qualité », « Mes sous-traitants »), et le retour : la liste à jour TOUT DE
  SUITE (c'était le défaut grave ÉCRAN-1) ;
- [ ] **VoiceOver** : les cases (« coché » en français, ou « checked » ?),
  le nom de chaque case « Je ne détiens pas… — <le travail> », l'annonce de
  « Aucun », la phrase du plafond ; et le second appui de « Retirer ce signe
  de qualité » : le bouton change de nom sans être ANNONCÉ, comme pour un
  lieu ou un sous-traitant — l'entend-on sans balayer ?
- [ ] **vos trois brouillons** : le point « Par prudence », éteint par
  « Aucun de ces travaux ».

**Au juriste, avant 2c** (le cahier, §1.5 ; rien ne sort avant 2c) :

- [ ] **J37** — le déclencheur : la catégorie de travaux, ou une aide
  envisagée ? Quelles aides comptent (décret n° 2014-812, fiches CEE,
  délibérations de l'Anah, obligation d'achat du photovoltaïque) ? Les
  parties communes d'un immeuble d'habitation sont-elles « afférentes à des
  logements » ?
- [ ] **J39** — (a) hors d'une aide, l'identité seule des sous-traitants se
  dit-elle ? (b) une sous-traitance décidée APRÈS la signature rend-elle le
  contrat nul ? (c) raison sociale et SIRET suffisent-ils, et quelle identité
  pour un sous-traitant d'un autre pays de l'Union, sans SIRET ? (d) la
  sous-traitance d'une partie qui n'est pas un travail d'énergie, dans un
  contrat qui en comporte.
- [ ] **J40** (la nullité : relative ou absolue, les restitutions, après
  les travaux) ; **J41** (association, SCI, syndicat de copropriétaires ;
  l'entrepreneur individuel chez lui ; le bailleur personne physique) ;
  **J43** et **J75** (la phrase des conséquences sur les aides : Opus peut-il
  la composer, ou l'artisan doit-il l'écrire ?) ; **J44** (l'obligation
  d'achat du photovoltaïque, une « aide financière » ?) ; **J45** (un
  justificatif d'organisme « conventionné et accrédité » ; l'attestation
  chantier de 2027).
- [ ] **J72** — le champ de L. 224-115 I, sans condition d'aide :
  calorifugeage, régulation posée seule, raccordement à un réseau de
  chaleur ; l'audit énergétique de la prime. Avec la phrase sous « Aucun de
  ces travaux » (DROIT6-3, décidée par vous : « écrivez-le sur le devis, par
  exemple dans une réserve »).
- [ ] **J73** — le 17° : un devis qui réunit plusieurs catégories doit-il
  dire quelque chose du signe « offre globale » ?
- [ ] **J74** — le désembouage : la qualification d'entretien de BAR-SE-108
  est-elle « un label ou un signe de qualité » ? Avec **DROIT6-9** (l'exemple
  « Une qualification d’entretien de chauffage compte : rangez-la dans vos
  signes de qualité. ») et **DROIT6-10** (le 4° du décret, « ou de production
  d'eau chaude sanitaire », recopié plus étroit ; la correction proposée par
  la relecture est fausse : deux cases pour un même appareil).
- [ ] **J38, J42, J46, J47, J48** (inchangées), **J61 à J67**, **J68 à
  J70**, **J71** (un artisan labellisé qui sous-traite la même catégorie à
  un non-labellisé).

**Défauts connus, non corrigés — l'écran** :

- [ ] **ÉCRAN-1, le cousin** — les ASSURANCES ne remontent pas à la saisie
  après une écriture dans « Mon entreprise » (M3 de 2b-4) ; les lieux, les
  signes et les sous-traitants, si.
- [ ] **ÉCRAN-5** — une erreur de la SEULE lecture des signes ou des
  sous-traitants fait tomber toute la lecture du régime (T12 de 2b-5, à
  étendre) ; une table absente, elle, rend « non lus ».
- [ ] **Un reste du correctif de l'épreuve (déduit, pas éprouvé)** : une
  carte qui cacherait sa ligne d'état AU REPOS sous une condition passerait
  encore `npm run verifier` ; seule la section « phrases du propriétaire »
  de `mesure-devis` la verrait, et `mesure-devis` n'est pas dans
  `npm run verifier`.
- [ ] **Le message vert d'un enregistrement** reste affiché en rouvrant un
  formulaire de « Mon entreprise » (le comportement des lieux, repris) :
  noté, pas changé.
- [ ] **L'avis d'échéance n'existe que pour VOTRE label** : un avis jumeau
  pour le label d'un sous-traitant choisi (DROIT-20).
- [ ] **Le badge public « Certification RGE »** et ses quatre défauts connus
  (il ne s'éteint ni au retrait, ni à la date passée, ni au remplacement de
  la pièce ; un pro vérifié n'est jamais revu), et les trois fiches de
  l'ancienne démonstration qui l'affichent sans pièce dans la vraie base
  (DROIT-21) : hors de 2b-6, et vous avez décidé le 26/10 de ne pas toucher
  à ces fiches.
- [ ] **L'état « Expirée le … » des assurances** est ambigu d'un jour,
  comme l'était le premier jet de celui des signes (DROIT-16).
- [ ] **La ré-acceptation des CGU** : toujours absente, alors que `VERSION`
  a encore changé (`'2026-11-24'`), et que « Ce qui est interdit » gagne une
  phrase qui engage (P14 : « … le compte peut être fermé »). Sans effet tant
  que `STATUT` vaut `'essai'` ; à organiser avant l'ouverture au public, avec
  le préavis de quinze jours du règlement 2019/1150 (le commentaire de
  `VERSION`, `src/data/legal.js`).

**Défauts connus, non corrigés — la base et les contrôles** :

- [ ] **BASE-R1** — une borne commune aux trois dates de fin
  (`emetteur_labels`, `emetteur_sous_traitants`, `emetteur_assurances`),
  par exemple entre 2000 et 2999 : `'infinity'` passe, la base le compte
  valable, l'écran expiré avec une date vide. Pour les assurances, relever
  d'abord la FORME des lignes de la vraie base.
- [ ] **BASE-R2** — aucune liste fermée des droits pour `clients` et les
  autres tables qu'aucun contrôle ne tient (`DROITS_46` le fait pour les six
  tables de la section 46). L'autre moitié est faite : au relevé après la
  migration, `relacl` des deux tables a été lu en valeur absolue.
- [ ] **BASE-R4** — la fonction `compte` ne retire que les 1 000 premiers
  fichiers d'un espace et tait une erreur de liste : paginer, rendre l'erreur
  comme une erreur, une raison propre si un plafond reste ; vérifier la
  limite de `remove()`. Avant que `STATUT` quitte `'essai'` (un
  redéploiement).
- [ ] **Le fichier d'un tiers devenu orphelin** : le justificatif d'un
  sous-traitant passé à « Non », ou retiré, reste dans `documents` jusqu'à
  la suppression du compte (BASE-7 ; les textes le disent).
- [ ] **Un sous-traitant d'un autre pays de l'Union, sans SIRET**, ne peut
  pas être rangé (T19 ; J39 c).
- [ ] **CTL6-5** — faire tourner les quatre fonctions d'état
  (`etatDuLabel`, `libelleEtatDuLabel`, `etatDuSousTraitant`,
  `libelleEtatDuSousTraitant`) dans deux fuseaux, de part et d'autre de
  minuit (le modèle de `verifier-tarifs` 49).
- [ ] **CTL6-8** — juger EN SQL les dix-huit refus de l'essai 46 (la forme
  de 49-remise, sans `savepoint`, une seule cause par refus), et décider pour
  les huit noms plus anciens (lots 0a et T).
- [ ] **CTL6-13 et ÉPR-6 — deux contrôles qui dépendent du temps** :
  « j ter » a rougi une fois, jamais reproduit (38 + 23 passages, 270 tours
  d'un harnais) ; « j bis. la MARQUE DU RENVOI » (de 2b-1) attend de vraies
  millisecondes (`f.attendre(300)`, `(400)`) et a rougi une fois sur
  environ 54 passages sous la charge du banc, vert seul. Une horloge
  simulée, ou des marges élargies ; et tout banc garde la sortie ENTIÈRE de
  chaque passage.
- [ ] **Un doublon dans `energie_travaux`** : la contrainte l'accepte, le
  miroir dédoublonne ; joué à part (la base et le miroir rendent la même
  chose, 4 cas sur 4), mais aucun cas de `cas-remise.json` ne le tient.
- [ ] **Le cas 23 de l'essai 49-conditions** ne porte toujours pas
  `cout_devis_centimes` (2b-4) : 31 colonnes, pas 32 — à décider (cela
  change aussi la copie de `verifier-devis`).
- [ ] **Un commentaire de `src/lib/devis.js`** (au-dessus de
  `LE_PLUS_LARGE_EN_TROIS_CHIFFRES`) dit encore « 511 au plus depuis 2b-4 :
  un motif pour chacun des rangs 1, 2, 4 à 12 » : depuis 2b-6, c'est 513,
  rangs 1, 2, 4 à 14 (le commentaire de 49.9, lui, dit 513). Toujours trois
  chiffres ; à aligner.
- [ ] **`verifier-tva.mjs`** (vers la ligne 1538) ne nomme dans son
  alternation ni `emetteur_lieux_depot`, ni `emetteur_labels`, ni
  `emetteur_sous_traitants` ; la vérification qui suit (aucune autre table
  que trois) ferme la porte. À élargir le jour où l'on y repasse.
- [ ] **La classe de blancs, toujours pas consolidée** (T15) : **seize
  copies dans huit fonctions SQL**, plus deux constantes JavaScript. La
  consolider est une refonte de lots finis : à vous proposer d'abord.

**Pour 2c — ce que 2b-6 lui laisse** :

- [ ] **Le contrat de `devis.energie_sous_traitants`** (le même que celui
  des lieux de dépôt) : *un identifiant de ce tableau ne prouve aucune
  appartenance ; tout lecteur filtre par `pro_id`, y compris dans une
  fonction `security definer` ; la remise COPIERA les sous-traitants
  DISTINCTS, dans l'ordre, et FIGERA leur identité, leur label et leur
  justificatif tels qu'ils étaient* (J70). Modèle : le cas 27 de l'essai
  49-remise. Sur la vraie base, le sous-traitant d'une autre entreprise
  écrit dans un devis est accepté et jamais compté.
- [ ] **Le refus de remise lit la MÊME liste**, rang 14 compris ; et la
  remise figera le jour de Paris (l'écran juge un signe au jour du
  téléphone).
- [ ] **Ce qui s'imprime s'écrit en 2c, et se relit** : la phrase « détient
  un signe de qualité … délivré par … », l'annexe du certificat et des
  justificatifs, l'identité des sous-traitants sur le document.
  **(30/11/2026, 2c-2)** : écrit pour l'aperçu (« … l’entreprise détient le
  label ou signe de qualité « … » (délivré par …), valable jusqu’au … ; son
  justificatif est à annexer à ce devis. », les sous-traitants et leur
  SIRET) ; reste à relire (J-V11, J43, J75).
- [ ] **La phrase des conséquences** (L. 224-114 I) : une conclusion de
  droit qui dépend de la situation du client. La doctrine est « Opus ne
  compose aucune de ces mentions » ; celle-ci serait une exception, ou un
  texte que l'artisan écrit : **à décider avec vous avant 2c**, avec J43 et
  J75. **(30/11/2026, 2c-2)** : tranché par votre Q3 du 29/11, « Une phrase
  générale » : dès qu'un « ne détient pas » est imprimé, la page dit « Lorsque
  l’octroi d’une aide financière est subordonné à la détention d’un label ou
  d’un signe de qualité pour une catégorie de travaux, cette aide ne peut pas
  être obtenue pour les travaux de cette catégorie réalisés par une entreprise
  qui ne le détient pas. » — PROVISOIRE jusqu'au juriste (J-V11).
- [ ] **2027** : le 01/01/2027, la certification « entreprise principale »
  d'une entreprise qui sous-traite des travaux aidés se rangera dans vos
  signes de qualité, mais il faudra une colonne de NATURE (qualification,
  certification, entreprise principale), par une migration ; le 01/03/2027
  naît l'« attestation chantier », un justificatif propre à un devis (J66).
- [ ] **Ce que 2b-6 ne fait pas** (cahier §8) : aucune lecture de l'annuaire
  RGE de l'ADEME (une fonction Edge, un lot à part) ; aucune proposition
  tirée des lignes (« laine de verre 200 mm » ne coche rien) ; rien sur la
  prospection (L. 223-8) ni sur la publicité (L. 122-26).

**Les étapes suivantes** :

- [x] **2b-6, le label RGE.** **FAITE : construite le 24/11, migrée le
  24/11** (CLAUDE.md, « Le label RGE, les signes de qualité, les
  sous-traitants — étape 2b-6 »).
- [ ] **Puis 2c** (numéro, aperçu au format final, PDF, remise, tri des devis
  remis) ; la question du mot « artisan » sur un devis imprimé (Q6) avant ;
  puis, en lot à part, la signature par le client dans Opus.

**Ce que l'essai sur la vraie base n'a pas joué** :

- [x] **le relevé de la base après le ménage**, par sa forme (24/11, vers
  22 h 10) : aucune ligne aux identifiants de l'essai, 0 signe de qualité et
  0 sous-traitant dans toute la base, 0 objet sous leurs dossiers du
  stockage (les deux PDF partis), les SIREN d'essai non réservés, base
  revenue à 14 comptes / 8 fiches pro / 21 publications / 3 devis /
  11 lignes / 4 ventilations / 1 lieu, les empreintes et les maxima des
  devis du propriétaire identiques à l'avant ;
- [ ] **aucun écran sur la vraie base** (la carte, la rangée, « Mon
  entreprise », les deux formulaires) ; la file d'écriture elle-même ; une
  PDF envoyée par `envoyerFichier` (elle l'a été par `curl`) ;
- [ ] **un seul fuseau**, et pas le passage de minuit entre deux lectures ;
- [ ] **la barrière d'un appel `security definer`** : seulement en local
  (cas 27 de l'essai 49-remise, cas 34 de l'essai 46) ;
- [ ] un tableau à deux dimensions ou de borne basse autre que 1 ; un
  doublon dans `energie_travaux` ou `energie_sans_label` ; une date
  `'infinity'` ; l'ordre des sous-traitants dans le devis ; le label d'un
  sous-traitant qui couvre AUTRE CHOSE que les travaux du devis ; le chemin
  d'un justificatif suivi d'une espace (seulement celui d'un certificat) ;
  le régime franchise ; un devis venu d'une demande ou d'une urgence ; l'avis
  du label ;
- [ ] **trois points relevés par le contrôle de l'essai** : la borne de 19
  travaux n'est pas isolée (le refus de « vingt éléments » mêle `aucun` aux
  dix-neuf, ce qu'une autre clause refuse déjà ; l'acceptation à 19, elle,
  est dans le journal) ; le SIRET « 000 480 090 00013 » que le protocole
  imposait n'est aucun des deux SIRET fictifs du même protocole (ses
  chiffres font `00048009000013` ; cherché dans le répertoire Sirene avant
  l'envoi, 0 résultat, hors journal) — **un protocole qui écrit un numéro
  avec ses espaces se relit en chiffres** ; et l'égalité « au caractère
  près » des 46 comparaisons n'est pas dans le journal (seulement le booléen
  du script) — **la prochaine fois, journaliser l'empreinte sha256 des deux
  listes**, ou les listes elles-mêmes, et les heures.

**Contrôles et méthode** :

- [x] **Les essais SQL ne tournent toujours qu'à la main** (§2.3) : les
  comptes à relire après 2b-6 sont le 43 (0), le 46 (45), le 47 (18), le 49
  (79), le 49-conditions (27), le 49-remise (53 erreurs, 472 valeurs, son
  compte « toutes jugées » à `t`), le 51d (23) et la suppression de compte
  (3) ; la parité, par `node scripts/generer-cas-remise.mjs --verifier`
  (237 cas). Ils se jouent depuis la RACINE du dépôt.
  **Fait le 26/11/2026 (étape 2c-E)** : `npm run essais-sql` joue tous les
  essais, avec la parité, sur une grappe neuve, et GitHub à chaque envoi ;
  ce qui reste : « Après l'étape 2c-E ».
- [ ] **`mesure-devis` n'est pas dans `npm run verifier`** : 1 157 mesures
  au passage complet de la construction ; après la relecture, seules ses
  sections 2b-6 (97), puis 110 après vos phrases ; après « pourront », aucune
  source ne dit qu'il ait tourné. Et il ne mesure pas les deux formulaires
  de « Mon entreprise » (mesurés à part à la construction, 48 justes, hors
  du dépôt) : à y ajouter.
- [ ] **Le banc complet n'a pas été rejoué** après les corrections de la
  relecture (seulement leurs 37 sabotages), ni après les correctifs de
  l'épreuve (seulement les 10 concernés, contre deux contrôles).
- [x] **L'archive du cahier** (`docs/CAHIER-LOT-2B-6.md`) : l'ordre de A.3
  et les textes de A.5 changés y sont dits tels qu'ils sont dans le code.
- [ ] **Le relevé complémentaire d'une migration** n'est toujours pas dans le
  dépôt : il vit dans les comptes rendus de la session.

### Après l'étape 2c-E — ce qui reste (26/11/2026)

> **Les essais SQL tournent tout seuls** (`npm run essais-sql`, et le job
> `essais-sql` de GitHub). Une seule relecture (deux angles, chaque constat
> contredit, règle « Accélérer ») : 22 constats (13 par le banc, 9 par la
> lecture, tous confirmés par leur contradicteur ; le message du commit
> `4f52007` dit 23). Corrigés dans la même étape :
> les dates que l'essai écrit, qu'on effaçait (G1, M1, C1 — le seul grave :
> cinq essais auraient rougi tout seuls le 01/01/2029) ; la forme du job et de
> la commande, figées et comparées entières (C2, C3, M2) ; le juge éprouvé
> sans base par `npm run verifier-juge-sql` (C4) ; le lancement par un lien
> (m1), la liste qui voit tout fichier qui ressemble à un essai (C8), le
> nombre d'entrées figé (C10), `--figer` qui refuse un essai vidé (C9). Ce
> qui suit ne l'est PAS, avec sa mesure et sa correction.
>
> **⚠ C6 et C5 sont des trous de COUVERTURE des essais** : une régression
> RÉELLE de la base passe, aujourd'hui, au vert — et `npm run verifier` avec.
> Ce ne sont pas des défauts du juge : il n'y a simplement aucun cas qui les
> éprouve. À traiter avant 2c-3, où un devis remis sera figé.

- [ ] **C6 — une fonction `security definer` peut redevenir appelable sans
  compte, et rien ne le voit.** Mesuré : retirer la ligne
  `revoke execute on function public.mon_compte() from anon;` de
  `schema.sql` → `has_function_privilege('anon', 'public.mon_compte()',
  'execute')` vaut `t`, les 38 entrées de `npm run essais-sql` passent,
  `npm run verifier` aussi. La cause : le cas 27b de l'essai 49 relève les
  fonctions exécutables « par anon OU authenticated » — l'UNION des deux
  rôles, qui ne bouge pas puisque 31 fonctions sont déjà ouvertes à
  `authenticated`. Sans effet sur les données aujourd'hui (appelée sans
  compte, `mon_compte()` ne rend rien), mais une alerte du conseiller de
  sécurité de Supabase. **Correction** : relever DEUX listes fermées dans le
  cas 27b (celle de `anon`, vide aujourd'hui, et celle de `authenticated`),
  puis `npm run essais-sql -- --figer essais-section-49`.
- [ ] **C5 — l'horodatage du journal d'administration peut redevenir celui
  du début de la transaction.** Mesuré : `alter table public.journal_admin
  alter column created_at set default now();` au lieu de
  `clock_timestamp()` → 38 sur 38 verts, `npm run verifier` vert. Pire :
  `verifier-backoffice` affiche « ✔ l'horodatage est `clock_timestamp()` » —
  il lit la ligne du `create table`, que l'`alter` qui suit écrase. C'est
  l'incident de la section 25 qui revient sans bruit : deux actes de la même
  transaction (un transfert d'entreprise en écrit deux) portent le même
  horodatage. **Correction** : au cas C12 de l'essai 45 (deux actes dans une
  transaction), `count(distinct created_at) = 2 as …_attendu_t`, refiger ; et
  faire viser à `verifier-backoffice` la ligne `alter … set default`.
- [ ] **C7 — le refus OP012 peut perdre la colonne « horaire ».** Mesuré : la
  branche `horaire` de `refuse_les_colonnes_mortes_du_sos` remplacée par
  `or false` → tout vert ; une ancienne application pourrait écrire un taux
  horaire mort. Les cas 19 a et 19 b de l'essai 47 écrivent les trois
  colonnes d'un coup : « deplacement » suffit à lever OP012. **Correction**
  (essayée par le contradicteur) : deux cas, `horaire` seul puis `majoration`
  seule, refusés par OP012 ; l'oracle de 47 passe de 18 à 20 erreurs.
- [ ] **C12 — trois régressions vues seulement par des contrôles de TEXTE.**
  (a) Un espace en FIN de cellule est invisible : `tient_le_client` passé de
  `btrim` à `ltrim` garde « SCI du Moulin   » en base, et l'essai 41 passe
  (vu par `verifier-clients`). Correction : une colonne
  `nom = 'SCI du Moulin' as …_attendu_t` à l'essai 41, ou garder la largeur
  des colonnes dans la projection. (b) La personne BLOQUÉE peut lire et
  supprimer le blocage posé contre elle si « mes blocages » devient
  `using (auth.uid() in (bloqueur_id, bloque_id))` : aucun essai ne
  l'éprouve. Correction : un cas à l'essai 51b. (c) La limite quotidienne de
  l'IA passée de 60 à 61 : l'essai 38 ne passe que des limites explicites.
  Correction : 60 appels sans `p_limite_jour`, puis le 61e refusé.
- [ ] **C11 — le délai de `scripts/verifier.mjs` n'est contrôlé que par son
  texte.** Mesuré : `delaiS * 1000` devenu `delaiS * 1000 * 1000` (trois
  jours et demi) → `verifier-atelier` vert ; trois autres sabotages aussi
  (l'arrêt du groupe retiré, `detached: true` passé en commentaire, la
  minuterie neutralisée). Avec un faux contrôle qui dort 5 s et `--delai 1` :
  intact, code 1 en 1,08 s ; saboté, code 0 en 5,23 s. **Correction** :
  éprouver le COMPORTEMENT (un `package.json` temporaire, un contrôle qui
  dort, `--delai 1`), et exiger la DURÉE (moins de 3 s), pas seulement le
  texte « N'A PAS PU SE LANCER » — deux sabotages l'affichent aussi.
- [ ] **M3 — une interruption ne détruit pas la grappe tout de suite, et un
  SIGHUP jamais.** Les essais d'un seul fichier passent par `spawnSync` :
  les gestionnaires de SIGINT ne tournent qu'au premier `await` (la famille
  D). Mesuré : Ctrl+C pendant l'essai 50 le marque ✘ (« 57014 canceling
  statement »), puis 51a à suppression-compte se jouent, et le script sort
  24 s plus tard sans bilan ; SIGINT au seul `node` : 102 s ; SIGHUP (le
  terminal fermé) : `node` meurt en 0,2 s, le serveur (détaché par `pg_ctl`)
  et `/tmp/opus-essais-sql-*` restent POUR TOUJOURS ; le dossier de sorties
  reste aussi, sans que son chemin soit écrit. Sans faux vert (le code est
  129 ou 130), et GitHub tourne sur une machine jetable. **Correction** :
  psql par `spawn` + `await`, SIGHUP géré, le psql en cours tué, le pid du
  script dans le dossier de la grappe et, au démarrage, les grappes dont le
  propriétaire est mort arrêtées et retirées ; à l'interruption, le chemin
  des sorties imprimé. (L'en-tête du script ne promet plus « même sur une
  interruption ».)
- [ ] **m2 — dans un clone superficiel, le passage s'arrête au milieu.** Le
  rattrapage du lot T lève l'erreur de machine au 22e essai : 17 entrées sur
  38 ne sont pas jouées, aucun bilan ne le dit (« n'ont pas pu se jouer »
  laisse croire que rien n'a tourné), et le dossier de sorties reste dans
  `/tmp` sans son chemin. **Correction** : vérifier `d0560e8` AVANT de créer
  la grappe, ou ne rougir que 47-rattrapage et continuer ; imprimer le chemin
  des sorties aussi sur le code 2.
- [ ] **m3 — des messages qui égarent.** Un FATAL du SERVEUR (l'essai a coupé
  sa propre connexion) est présenté comme « erreur de l'outil psql, pas de
  l'essai » ; après un Ctrl+C, « psql a rendu le code 3 (un fichier
  introuvable, une connexion perdue, ou ON_ERROR_STOP) » ne dit pas
  « interrompu » ; « Option inconnue » ne liste pas les options ; le code 2,
  documenté « c'est la machine qu'on corrige », sort aussi pour un nom
  d'essai inconnu et pour un plantage du script. **Correction** : classer
  FATAL et PANIC du serveur à part, dire « interrompu », lister les options,
  réserver le code 2 à la machine.
- [ ] **m4 — deux écarts à la consigne de départ, à vous de trancher.** (a)
  Aucun service `postgres:16` dans le job : le runner prend le PostgreSQL 16
  de l'image `ubuntu-24.04`, dont la version MINEURE n'est ni fixée ni
  comparée à celle du conteneur (16.15) — seulement imprimée ; le premier
  passage sur GitHub sera le premier essai de SA mineure. Proposé : un
  avertissement en tête du journal quand la mineure diffère de 16.15, pour
  qu'un premier rouge se lise tout de suite comme une question de version.
  (b) « `npm run verifier` reste inchangé » n'est pas tenu à la lettre :
  `scripts/verifier.mjs` a gagné un délai par contrôle, et deux contrôles
  importent le script des essais (`verifier-atelier`, `verifier-juge-sql`).
  L'indépendance vis-à-vis de PostgreSQL, elle, tient (mesuré : PostgreSQL
  masqué, `npm run verifier` vert).
- [ ] **C13 — une copie de banc faite par `tar` ou `rsync` d'un worktree
  partage son INDEX et son HEAD.** Le fichier `.git` d'un worktree n'est
  qu'un renvoi (« gitdir: … »). Pendant la relecture, un `git rm` dans une
  copie a posé une suppression dans l'index du dépôt de travail (défaite
  aussitôt) ; un commit fait sans chemins l'aurait emportée, et un commit
  dans la copie aurait fait avancer la branche. **Règle** : une copie de banc
  se fait par `git clone` (c'est ce que fait `--comme-github`, et le banc de
  2c-E) ; avant de commiter, relire `git diff --cached --stat`.
- [ ] **La leçon de méthode de l'incident du 26/11 (04 h 10 UTC).** Un
  relecteur a pris le processus d'un AUTRE agent avec
  `pgrep -f "node scripts/verifier.mjs" | head -1`, puis lui a envoyé SIGHUP
  et SIGKILL : le `npm run verifier` du banc est mort (code 129), son
  `verifier-atelier` a survécu, orphelin. Sans effet sur les verdicts (le
  banc a relancé et obtenu 56 sur 56), mais **jamais `pkill -f` ni
  `pgrep -f … | kill`** : on ne signale que ce qu'on a lancé soi-même, par le
  numéro qu'on a relevé en le lançant, et on vérifie son dossier courant
  avant.
- [ ] **Ce que la correction des dates laisse, et dit.** Le jour où la base
  rend une date qui est AUSSI écrite, sous la même forme, dans le même essai,
  cette date n'est pas normalisée : `--figer` le refuse ce jour-là, et un
  passage ordinaire ce jour-là rougirait (le lendemain non). Aujourd'hui,
  toutes les dates écrites par les essais sont passées, sauf `2099-01-01`.
  Et `--figer` refuse désormais toute date de la sortie qui n'est ni écrite
  par l'essai ni à deux jours du passage : un essai qui voudrait afficher une
  date fixe que la base calcule l'écrit dans son source (un commentaire
  suffit) ; une date relative lointaine (`now() - interval '400 days'`)
  s'affiche en t/f. **Le revers, mesuré par la vérification (V2 plus bas)** :
  ce « commentaire suffit » vaut aussi pour une date FUTURE, et il suffit
  d'un commentaire pour protéger tous les horodatages de ce jour-là.
- [ ] **Un passage à −3 ans ne peut pas être vert, et c'est la BASE.** Sous
  libfaketime au 27/11/2023, les essais 31, 45 et 51c rougissent sur la
  version des conditions : `version_cgu_ou_null` refuse une version datée
  après demain (`d > current_date + 1`), et en 2023 les versions de 2026 que
  ces essais envoient sont « du futur ». Les lignes en cause sont des t/f et
  un ∅, aucune date normalisée. Contre-épreuve, sur une COPIE où cette seule
  garde est retirée : à −3 ans, il ne reste qu'un rouge, le cas I5 de 51c
  (`version_inventee_ecartee`), qui éprouve justement cette garde. Le passé
  ne revient pas : rien à corriger, mais un essai qui dépend de l'horloge par
  construction devrait le dire dans son titre. (À +3 ans, +10 ans et à
  cheval sur le 31/12/2028 → 01/01/2029 : 38 sur 38.)

**Le premier passage sur GitHub — JOUÉ et vert le 26/11/2026.**

> **Relevé le 26/11 au soir par `gh run view`** : à l'envoi de `9eb38e1`
> (07 h 39 UTC), le job `essais-sql` a rendu « ✔ Les 38 essais rendent ce
> qu'ils rendaient », en 2 min 25 s, sur PostgreSQL **16.16** (16.15 dans
> le conteneur), ICU des collations 153.121, glibc 2.39 ; vert de nouveau à
> l'envoi de `2a1929a` (20 h 15 UTC). La mineure diffère, rien n'a rougi,
> donc aucun « Run failed » n'a pu partir (déduit : GitHub n'en envoie que
> sur un échec). Le point ci-dessous reste vrai pour un rouge futur.

- ~~**Avant le premier envoi de la branche qui porte 2c-E, vous serez
  prévenu**~~ — **sans objet** : le premier envoi est passé vert, et rien
  n'établit que l'avertissement ait été donné avant. Ce qui reste vrai, pour
  un rouge futur : un e-mail « Run failed » peut arriver. Le job `essais-sql`
  tourne à chaque envoi ET à chaque pull request : deux passages, deux
  e-mails possibles. **Un rouge se lit dans cet ordre** : le code (2 : la
  machine, pas un essai) ; les trois versions que le journal imprime en
  tête, comparées à celles du conteneur ; puis l'essai, le cas et la ligne
  qu'il nomme, et l'artefact « sorties-essais-sql ». Quand GitHub rougit et
  pas le conteneur, c'est le journal de GitHub qu'on lit d'abord.

**Ce que la vérification de la correction a trouvé (26/11/2026).** Sur une
copie de `4f52007`, chaque constat reproduit. Elle a aussi CONFIRMÉ le reste
(CLAUDE.md, « Les essais SQL tournent tout seuls », « Vérifié, et
comment »). Rien de ce qui suit n'est corrigé : règle « Accélérer ».

- [ ] **V1 (moyen) — C4 n'est fermé qu'en partie : le décompte des rouges
  n'est tenu par rien.** `verifier-juge-sql` fait tourner les fonctions qui
  jugent et compare la colle du bilan, pas la boucle de `principal()`.
  Mesuré : `if (pbs.length) rouges += 1;` (l'essai d'un seul fichier)
  devenu `rouges += 0;` → `verifier-juge-sql` vert, `npm run verifier` vert
  (57 en 106,8 s) ; avec, en plus, `revoke delete on public.users from anon,
  authenticated;` retiré du schéma, `node scripts/jouer-essais-sql.mjs
  essais-suppression-compte` imprime « ✘ essais-suppression-compte » puis
  « ✔ Les 1 essais rendent ce qu’ils rendaient », code 0. La boucle porte
  neuf `rouges += …` (les essais, le rattrapage, la famille D, la parité, et
  trois dans `--figer`) ; aucun n'est tenu. Pas un défaut actif, mais la
  famille exacte de C4 : une retouche future rendrait muet tout le filet.
  **Correction** : figer dans `verifier-juge-sql` la forme de ces lignes,
  comme la colle du bilan, ou sortir le verdict de chaque entrée dans une
  fonction pure qu'on fait tourner.
- [ ] **V2 — une date FUTURE écrite dans un essai le ferait rougir le jour
  venu, et ce jour-là seulement.** Une date AAAA-MM-JJ écrite n'importe où
  dans l'essai, un commentaire compris, protège tous les horodatages de CE
  jour : la comparaison porte sur le jour. Mesuré sous libfaketime (serveur
  et client), l'essai 44 seul, avec en tête le commentaire « (… court
  jusqu’au 2026-11-28) » : le 28/11 à 10 h (UTC), ✘, « la sortie a
  changé, ligne 176 » (un `prepare_le` qui n'est plus normalisé), code 1 ;
  le 29/11, ✔ ; sans le commentaire, le 28/11, ✔. Aujourd'hui aucune date future n'est
  écrite dans les essais ni dans leurs annexes, sauf 2099 ; mais rien ne
  garde qu'il en reste ainsi, et le script conseille lui-même « écrivez-la
  dans l’essai (un commentaire suffit) ». Ce jour-là, le refus de `--figer`
  dit « elle rougirait demain » sans nommer la date écrite. Sur GitHub : un
  « Run failed » un matin, sur un dépôt immobile. **Correction possible** :
  refuser, sans base, toute date ISO écrite dans un essai ou ses annexes
  qui tombe après aujourd'hui et avant 2090 ; ou ne protéger que
  l'horodatage de minuit d'un jour écrit.
- [ ] **V3 — un `.npmrc` commité neutralise les DEUX jobs de GitHub.**
  Mesuré, sur une copie : `script-shell=/bin/true` dans un `.npmrc` à la
  racine → `npm run --silent essais-sql` rend 0 en 0,13 s, même sous
  `CI=true` avec un nom d'essai ; `npm run --silent verifier` rend 0 aussi.
  `verifier-atelier`, lancé directement, rougit, mais par accident (« le
  linter se lance »), et on ne l'atteint jamais, puisque `npm run verifier`
  est lui-même neutralisé. Le trou existait pour le job `verifier` ; il
  s'ouvre maintenant pour `essais-sql`. **Correction possible** : que les
  jobs appellent `node scripts/…` directement, et que `verifier-atelier`
  refuse un `.npmrc` qui pose `script-shell` ou `ignore-scripts` — l'un
  sans l'autre ne suffit pas, puisqu'un `npm run verifier` neutralisé
  n'atteint jamais `verifier-atelier`.
- [ ] **V4 — `--figer` ne refuse que la perte TOTALE (C9).** Mesuré :
  l'essai 25 réduit à ses 158 premières lignes (cas 0 à 7), puis
  `--figer essais-section-25` → « ✎ essais-section-25 : erreurs 9 → 4,
  valeurs jugées 0 → 0, 132 ligne(s) de sortie changée(s) », « ✔ 1
  oracle(s) écrit(s) », code 0 ; seule la ligne « ✎ » le signale. Le même
  essai vidé à un seul titre, lui, est bien refusé (« perdu TOUS ses
  refus (9 → 0) »). La relecture proposait de refuser toute BAISSE, sauf
  `--accepter-la-perte` ; d'ici là, le diff de l'oracle se relit avant le
  commit.
- [ ] **V5 — la liste (C8) ne voit que les noms en `essai…` ou `essais…`.**
  Mesuré, chaque fichier posé seul sur une copie, une erreur dedans :
  `essai-section-52.sql` et `sous/essais-section-53.sql` sont vus ;
  `verif-section-54.sql` et `tests/section-55.sql` ne le sont pas, ne
  tournent nulle part, et rien ne rougit. Or `supabase/` ne contient que
  trois autres `.sql` (`schema.sql`, `local-prelude.sql`, `seed.sql`) : la
  liste fermée de TOUS les `.sql` que proposait la relecture était
  faisable. **Correction** : tout `.sql` de `supabase/`, à toute
  profondeur, est dans la liste, dans `HORS_LISTE` avec sa raison, ou l'un
  de ces trois.
- [ ] **V6 — `CI=false` est pris pour un passage sous CI.** Toute valeur
  non vide de `CI` compte, `CI=false` et `CI=0` compris : un seul essai
  lancé à la main est alors refusé (code 2), avec « Jouer un seul essai se
  fait à la main, hors CI », qui égare. Mesuré : `CI=false node
  scripts/jouer-essais-sql.mjs essais-section-43` → code 2 ; sans `CI`, deux
  essais nommés → code 0, « 2 sur 38 joués : ce n’est PAS le passage
  complet ». GitHub pose `CI=true` : la règle y tient. **Correction** :
  traiter `false`, `0` et le vide comme « hors CI ».
- [ ] **V7 — un `--figer` réussi laisse son dossier de sorties dans
  `/tmp`, sans en écrire le chemin.** Antérieur (déjà dans `caa30e5`) : la
  branche `--figer` rend 0 juste après « ✔ N oracle(s) écrit(s) », AVANT le
  ménage des sorties. Mesuré : 127 fichiers restés dans un
  `/tmp/opus-essais-sql-sorties-*` après `--figer --oracle`, 57 après le
  `--figer` de dix essais. Même famille que M3 et m2. **Correction** : faire
  le ménage, ou imprimer le chemin, avant ce retour.
- [ ] **V8 — `verifier-juge-sql` ne passerait sans doute pas sous Windows**
  (lu, pas mesuré). Un lien symbolique de DOSSIER, sans le mode
  développeur, lève `EPERM`, qui n'est pas rattrapé : le contrôle
  planterait ; et l'`import()` d'un chemin absolu Windows est refusé
  (`ERR_UNSUPPORTED_ESM_URL_SCHEME`). Cela ne compte que si
  `npm run verifier` se lance un jour sur votre poste, en PowerShell ;
  d'autres contrôles ne sont peut-être pas portables non plus. Sous Linux,
  le contrôle ne dépend pas de l'horloge (mesuré : `CI=true`, des fuseaux à
  +14 h et à −11 h, minuit, +5 ans : code 0). **Correction** : le type
  `'junction'` sous `win32`, et `pathToFileURL` pour l'`import`.
- [x] **V9 — deux inexactitudes du message de `4f52007`, sans effet** :
  C1d (la version des conditions rendue au lendemain) n'est pas vu « par
  l’essai 45 SEUL », l'essai 51c le voit aussi (mesuré : ligne 12,
  « t | t » attendu, « f | t » reçu) ; et la relecture a rendu 22 constats,
  pas 23. Dit dans CLAUDE.md, « Les essais SQL tournent tout seuls ».

### Après l'étape 2c-0 — ce qui reste (26/11/2026)

> **La reconstruction est faite** : le 26/11 au soir, vous avez construit
> et installé « Opus Dev » (`com.opusproject.app.dev`, icône noire
> « DEV ») et répondu aux questions de l'essai ; l'ancienne application
> « Opus-Project » a été supprimée le soir même (annoncé avec l'essai du
> commit B ; le moment exact n'est pas confirmé). Opus Dev contient les huit modules de 2c et de
> la connexion, l'écran de démarrage orange, l'application en français et
> les quatre textes d'autorisation (commit A, `b41a46b`) ; le raccord du
> logo aux barrières est venu sans reconstruction (commit B, `2a1929a`).
> Le détail : CLAUDE.md, « La reconstruction de l'application — étape
> 2c-0 ». Ce qui suit reste à faire, à décider ou à savoir. Les codes
> entre parenthèses (m5, D1, m6…) renvoient au cahier de 2c-0, qui n'est
> pas dans le dépôt : chaque point dit sa règle en clair.

**À vous, quand vous voudrez**

- [ ] **L'étape 7 : la « preview »**, c'est-à-dire la vraie application
  « Opus », à l'icône orange. Rien ne presse : elle sert à JUGER ce
  qu'Opus Dev ne montre qu'à moitié (le nom sous l'icône, l'icône orange,
  le passage de l'écran orange aux barrières sans le lanceur de
  développement). **D'abord : `npm install --global eas-cli`, puis me le
  dire**, pour que je relise les questions de la version installée (le
  point suivant) ; ensuite seulement, dans PowerShell, dans `C:\dev\opus`,
  après `git pull` et `npm ci` :
  `eas build --platform ios --profile preview`, puis l'installer par le
  lien. **La ligne à lire (m5)** : « Environment variables with visibility
  "Plain text" and "Sensitive" loaded from the "preview" environment on
  EAS: EXPO_PUBLIC_SUPABASE_ANON_KEY, EXPO_PUBLIC_SUPABASE_URL » — **si
  elle manque : Ctrl+C**, sans elles la preview serait en mode
  démonstration. « Synced capabilities: Enabled: … » doit nommer
  Associated Domains et Sign In with Apple (Push Notifications y est déjà ;
  EAS ne nomme que ce qu'il active — lu). Si EAS demande « Would you like to
  reuse the profile? » : **une capture avant de répondre** (un profil sans
  les nouvelles capacités ferait échouer la signature — déduit). Elle
  s'appellera « Opus » et vivra À CÔTÉ d'Opus Dev, sans rien remplacer. Si
  l'ancien écran blanc restait visible au démarrage, redémarrer l'iPhone
  avant de conclure (iOS garde une image de l'écran de lancement — connu,
  non mesuré). Si, au passage, la plaque orange s'affichait SANS le logo un
  instant, la parade est `expo-image` et son `onDisplay` à la place de
  `onLoadEnd` (non établi sous la nouvelle architecture de React Native).
  Et `npx expo start` ne lui sert à rien : son code est figé à la
  construction.
- [ ] **`eas-cli` est resté en 24.14.0, exprès** (EAS proposait 25.3.0 puis
  27.11.0) : une version majeure peut changer les questions. Celles de la
  construction du 26/11 avaient été lues dans `eas-cli` 27.11.0, et les
  principales recoupées dans 24.14.0 et 25.0.0 (identiques) ; la ligne
  « Synced capabilities » ne l'a été que dans 27.11.0, et 25.3.0 nulle part.
  Rester en 24.14.0 était le choix prudent, pour ne pas changer d'outil en
  pleine construction. **Avant
  la prochaine construction** (la preview comprise) : `npm install --global
  eas-cli`, puis me le dire, pour que je relise les questions de la
  nouvelle version AVANT que vous ne lanciez `eas build`.
- [ ] **Trois rappels pour la prochaine construction** (notés par la
  critique du cahier de 2c-0, sans tour de correction) : répondre « No » à
  « Do you want to log in to your Apple account? » arrête EAS plus loin sur
  « Failed to find Bundle ID item… » — rien n'est perdu, relancer et
  répondre **Y** ; ne fermer PowerShell qu'une fois écrit « You can press
  Ctrl+C to exit » (avant, l'envoi du projet s'interromprait) ; et si
  `npx expo install --check` rougit ce jour-là alors que seuls des
  `~57.0.x` plus récents sont listés, EAS installera quand même le verrou :
  **à vous de choisir** entre construire quand même (et me le montrer
  après) ou s'arrêter (la règle d'aujourd'hui, D1 : si `npx expo install
  --check` n'est pas vert, ne pas construire ; une capture, et on décide
  ensemble).
- [ ] **Le « trader status » d'App Store Connect (Digital Services Act)** :
  App Store Connect l'affichait le 26/11 ; **non rempli, exprès.** Il ne
  sert qu'à publier sur l'App Store dans l'Union européenne, et un
  « trader » y rend publiques son adresse et ses coordonnées. À trancher le
  jour de la publication, avec deux questions qui vont avec : votre SARL
  est-elle l'éditeur d'Opus, et `STATUT` quitte-t-il `'essai'` (CLAUDE.md,
  « Le propriétaire n'a PAS de société ni de SIRET » — titre qui n'est plus
  vrai depuis le 20/10). Rien de ce qui se construit ou s'installe pour
  vous-même ne l'exige.
- [ ] **Les deux fichiers d'essai de la question 10** (la photo et le PDF de
  l'assurance « Essai ») restent dans votre espace privé `documents`, que
  vous seul et l'administration lisez. Ils partiront avec la suppression du
  compte ; rien à faire, c'est dit pour ne pas les prendre pour autre
  chose.
- [ ] **Question (du cahier, §10)** : « OPUS-PROJECT » reste écrit DANS
  l'application — l'ouverture, l'accueil, le partage d'une publication. Le
  garder, ou passer à « OPUS », comme le nom sous l'icône ? C'est du
  JavaScript, sans reconstruction.

**À revérifier à la prochaine installation d'Opus Dev**

- [ ] **La fenêtre du réseau local : en anglais, ou en français ?** NON
  ÉTABLI. Vous l'avez vue en anglais ; or la configuration évaluée porte le
  texte français (« Opus Dev cherche sur votre réseau Wi-Fi… »), la région
  `fr` et `CFBundleLocalizations [fr]`, et le greffon du lanceur ne pose son
  texte anglais que quand il n'y en a pas (lu). Le plus probable : l'écran
  du lanceur (« Finding Dev Servers », en anglais) pris pour la fenêtre du
  système. iOS ne pose la question qu'une fois par installation : à
  regarder la prochaine fois qu'Opus Dev sera installé de neuf, avec une
  capture.
- [ ] **Les deux autorisations qui ne se sont pas encore présentées** : le
  micro (filmer une vidéo avec le son) et « Enregistrer dans Photos » (rien
  ne s'en sert encore : 2c-4 décidera). La phrase sous la question doit être
  en français.
  > **24/12/2026** : 2c-4 a décidé pour « Enregistrer dans Photos » —
  > « Enregistrer l'image » est exclue de la feuille de partage d'un devis
  > (`ACTIVITES_EXCLUES`, `envoi-devis.js`), qui ne devrait donc pas
  > demander cette autorisation (DÉDUIT : identifiants tirés de la
  > documentation d'Apple, exclusion pas encore vue sur l'iPhone, voir
  > MES-2). Le micro reste à voir.

**Pour les étapes suivantes de 2c**

- [ ] **Les enveloppes de `verifier-imports`** : six des sept sont encore
  vides. 2c-1 ouvrira celles d'`expo-print` et de `react-native-webview`,
  2c-4 celle de `react-native-share`, le lot de la connexion celles
  d'`expo-web-browser`, `expo-crypto` et `expo-apple-authentication`.
  Chaque ouverture est une décision écrite dans son commit.
  **Fait pour 2c-1 (27/11/2026)** : `expo-print` (pour
  `src/lib/devis-pdf.js`) et `react-native-webview` (pour
  `src/components/AfficheurPdf.js`) sont ouvertes, et `@cantoo/pdf-lib`,
  qui n'est pas natif, est entré dans la liste pour `devis-pdf.js` seul.
  Restent vides `react-native-share` (2c-4) et les trois de la connexion.
  > **24/12/2026 — fait pour 2c-4** : l'enveloppe de `react-native-share`
  > est ouverte pour `src/lib/partage-devis.js` seul (`e229c8f`, 22/12) ;
  > depuis 2c-4b, seule `src/screens/FicheDevisValide.js` charge cette
  > enveloppe. Restent vides les trois de la connexion.
- [x] **`react-native-share` n'est pas dans la liste d'Expo pour le SDK
  57** : il a compilé le 26/11, il n'a jamais tourné. S'il ne marchait pas
  en 2c-4, la parade est un petit module Expo local — une construction de
  plus.
  > **24/12/2026 — il a tourné le 22/12** dans Opus Dev (la sonde de 2c-4a,
  > question 1) : la feuille de partage s'ouvre avec plusieurs fichiers ; le
  > module Expo local n'a pas servi.
- [ ] **m8 — `verifier-demarrage` lit `app.json`, pas la configuration
  évaluée.** Compensé au commit B par les deux `expo config` lus à la main.
  Un contrôle qui lirait `npx expo config --type public --json` dans les
  deux variantes (Opus et Opus Dev) fermerait le trou ; il demande
  `node_modules`, comme `verifier-dependances`.

**Avant la première construction PUBLIÉE (sur l'App Store)**

- [ ] **D10 — `CFBundleAllowMixedLocalizations`** : le greffon de
  `expo-apple-authentication` la pose à `true`, et elle est restée ainsi
  (le cahier n'en voulait pas, l'épreuve a tranché sans tour de plus). Sur
  un iPhone en français, rien ne change (déduit) ; sur un iPhone réglé dans
  une autre langue, ce que dessine le système (le menu d'un champ, le
  bouton d'Apple) pourrait suivre la langue du téléphone — non établi.
  `false` est respecté (mesuré par introspection) : à décider.
- [ ] **`UIBackgroundModes = audio`**, posé d'office par `expo-audio`
  (`enableBackgroundPlayback` vaut vrai par défaut). Opus ne joue rien
  application fermée, et Apple demande à la publication que chaque mode
  d'arrière-plan serve (règle 2.5.4). À retirer dans la construction de
  publication, en regardant aussi le manifeste Android.
- [ ] **VoiceOver dit « checked » en anglais** sur une case à cocher (et
  « checkbox », « radio button »), quelle que soit la langue d'Opus : React
  Native 0.86 cherche ces mots dans un fichier de traductions vide (lu dans
  son code, pas entendu). C'est probablement la réponse aux questions
  « coché ou checked » de 2b-5 et 2b-6. Se corrige en JavaScript (dire
  l'état dans l'étiquette), plus tard, partout à la fois.

**Pour le lot de la connexion (après le PDF des devis)**

- [ ] **Tout réglage hors de l'application nomme LES DEUX identifiants**,
  `com.opusproject.app` et `com.opusproject.app.dev` : les adresses de
  retour de Supabase (Authentication → URL Configuration :
  `com.opusproject.app://auth/callback` et
  `com.opusproject.app.dev://auth/callback`) ; Supabase → Apple → « Client
  IDs » (les deux, comme le dit la page de Supabase pour un build de
  développement à identifiant à lui) ; le fichier
  `apple-app-site-association`, sur `opus-project.com` ET
  `www.opus-project.com`, avec les deux identifiants préfixés de
  l'identifiant d'équipe Apple. Sans le second, une connexion lancée
  depuis Opus Dev ne revient pas. Côté Android, Opus Dev a aussi son
  `package` à lui (`com.opusproject.app.dev`, `app.config.js`) :
  `assetlinks.json` devra nommer les deux `package_name`.
- [ ] **m6 — deux groupes chez Apple.** D'après le code
  d'`@expo/apple-utils` 2.3.0 (lu, pas vu sur le portail d'Apple), EAS a dû
  déclarer Opus Dev comme identifiant PRINCIPAL de « Se connecter avec
  Apple » ; Opus en formera un autre. Effet pour la personne : non établi.
  À trancher au lot : regrouper Opus Dev sous Opus dans le portail d'Apple,
  ou vérifier que deux groupes ne créent pas deux comptes Supabase pour la
  même personne.
- [ ] **La règle de l'identité** (CLAUDE.md, « La reconstruction de
  l'application — étape 2c-0 ») : `Application.applicationId`, jamais
  `Constants.expoConfig`, `Linking.createURL` ni `makeRedirectUri`.

**À savoir, sans rien faire**

- [ ] **`expo-doctor` reste à 20/21** : le seul échec est celui des
  dépendances paires `expo-asset` et `react-native-worklets`, antérieur à
  2c-0. **Ne pas le « réparer » par `npx expo install react-native-worklets`** :
  il ferait redescendre ce module natif de 0.10.4 à 0.10.1.
- [ ] **Avec `app.config.js`, `npx expo install` d'un paquet à greffon rend
  le code 1, installe quand même, et n'écrit pas le greffon** (m7) :
  CLAUDE.md, « Les versions de paquets Expo se désalignent toutes seules ».
- [ ] **Plus de chemin de retour par l'ancienne application** : elle est
  supprimée. Si Opus Dev cassait, on reconstruirait ; vos données, elles,
  sont toutes dans la base.

### Après l'étape 2c-1 — ce qui reste (27/11/2026)

> **L'aperçu est fait, et vous l'avez essayé.** Le 27/11, dans Opus Dev : les
> trois exemples s'ouvrent, « APERÇU » est en haut de la page 2 et « Page 2
> sur … » en bas, aucune ligne n'est coupée entre deux pages, et un appui
> long sur le texte ne fait rien (« 1 oui 2 oui 3 non 4 non  rien ne ce
> passe ») ; « l'apercu en diagonal est tres bien ». Sur votre vrai
> brouillon, l'aperçu n'était qu'une bande en bas de l'écran : c'était
> `StyleSheet.absoluteFillObject`, que React Native 0.86 n'a pas, corrigé
> par `9fcc74e` (« ok la sa fonctione corectement »). Le même défaut était
> à seize autres endroits d'Opus, certains depuis septembre ; vous avez
> choisi « Tout corriger » : c'est `55bdbcc`, **essayé sur l'iPhone le 29/11**
> (« ok tout fonctionne corectement », puis « jai tester et tout fonctionne aussi »). Le
> détail : CLAUDE.md, « L'aperçu du devis en pages A4 — étape 2c-1 » et
> « `StyleSheet.absoluteFillObject` n'existe pas sur l'iPhone ». Les numéros
> entre parenthèses (1.1, 2.4…) renvoient au relevé de la relecture, qui est
> dans le dossier de travail de la session et pas dans le dépôt ; ceux qui
> commencent par une lettre (D20, C-M6…), au cahier archivé,
> `docs/CAHIER-LOT-2C-1.md`. Chaque point dit sa règle en clair.

**L'ordre décidé le 29/11/2026**

- [x] **Les trois mises en page et le logo passent juste après 2c-2, avant
  2c-3a.** Vous avez demandé « ok est la proposition de 3 design diferent pour
  les devis avec le logo de l'entreprise », puis répondu « ok juste après
  2c-2 on peut commencer les etapes une par une a la suite comme indiquer ».
  Pourquoi avant 2c-3 : le numéro fige le devis remis, donc son modèle.
  L'ordre : **2c-2 (les blocs de droit) → modèles et logo → 2c-3a → 2c-3b →
  2c-4 → 2c-5** (`docs/PLAN-DEVIS.md` 10.25 et 10.28).
- [ ] **L'étape « modèles et logo »** : Classique, Épuré, Compact, tels que
  décrits le 17/10 (`docs/DEVIS-DU-PROPRIETAIRE.md` §3 ; `docs/PLAN-DEVIS.md`,
  « Trois modèles au lieu de cinq ») ; le logo s'envoie une fois, dans « Mon
  entreprise ». C'est une étape à elle, avec son cahier, et une migration
  (le plan range le logo dans un espace PUBLIC `logos`, jamais dans la photo
  de profil : un avatar est rond, un logo rectangulaire). **(30/11/2026,
  2c-2)** : avant elle, décider de la taille du paquet iOS (99,2 % du seuil) —
  « Après l'étape 2c-2 », (b).

**À essayer sur l'iPhone : les seize corrections de `55bdbcc`** — **ESSAYÉ le
29/11/2026** dans Opus Dev, sur sept points qu'on lui a donnés (l'ouverture,
les six cartes d'un devis, l'aperçu, « Signaler » fermé par le voile, le
trombone d'une conversation, le fil vidéo, le double appui) : « ok tout fonctionne corectement », puis « jai tester et tout fonctionne aussi »,
sans détail point par point. Un premier essai avait affiché « Could not
connect to development server » : le serveur du PC n'était pas joint après
avoir fermé Opus Dev ; ce n'était pas Opus. Ce qui reste coché vide n'a
pas été donné à essayer.

Rien n'est à reconstruire : `git pull`, puis `npx expo start -c`, puis Opus
Dev. Ce qui doit se voir, point par point (deux des seize ne se voient pas :
le chargement avant la connexion, désormais plein écran, qui ne dure qu'un
instant, et un style d'`OpusApp` que plus rien n'utilisait, retiré) :

- [x] **Les cartes du devis** — « Conditions », « Le chantier »,
  « Déchets », « Énergie », « Pour le remettre », une ligne ouverte, une ZONE
  comprise : elles prennent l'écran ; le pied « Total TTC » ne se voit plus
  au-dessus d'elles ; le bas de leur contenu s'atteint en faisant défiler ;
  en fermant, on retrouve la liste au même endroit.
- [x] **Les feuilles du bas** (essayé par « Signaler » seulement) — la loupe du Fil, les filtres de la Place des
  pros, « Pour qui ? », « À quel titre ? », « Ajouter à ma base »,
  « Nouveau chantier », « Répondre », « Signaler »… : l'écran derrière est
  assombri, et **un appui au-dessus de la feuille la ferme**. Attention : ce
  qui était tapé dans la feuille part avec elle, même quand on touche à côté
  pour baisser le clavier (déduit). C'était la règle depuis le 04/10, jamais
  vécue sur le téléphone.
- [x] **« Joindre… » dans une conversation** (le trombone) : le clavier se
  ferme d'abord, la feuille s'ouvre en entier, et le message tapé est
  toujours là.
- [ ] **La fenêtre « Votre agent a besoin d'un nom »** arrive seule ; toucher
  son voile sombre par mégarde compte désormais « Plus tard », un des trois
  refus (c'était déjà ainsi au navigateur). **Question : le garder ainsi, ou
  faire que le voile de CETTE fenêtre ne compte pas de refus ?** (Il faudrait
  une prop de plus dans `FeuilleBas` : une décision.)
- [x] **L'ouverture d'Opus** (dans Opus Dev) : l'orange plein écran avec le logo, puis les
  barrières, sans que le logo saute. Dans Opus Dev le lanceur s'intercale :
  le passage se juge vraiment dans une preview.
- [ ] **Les conditions d'utilisation et la politique de confidentialité,
  ouvertes depuis l'inscription** (les liens de la case « J'ai lu et
  j'accepte ») : le texte se lit, en entier ; avant, une bande en bas, sans
  aucun texte. Pour l'essayer, il faut être déconnecté : **seulement si vous
  êtes sûr de votre mot de passe** (Opus n'a pas encore de « mot de passe
  oublié ») ; « Créer un compte », toucher le lien, lire, revenir, et ne rien
  envoyer.
- [ ] **Une vidéo à l'arrêt** (le Fil, le plein écran, une étape de
  chantier) : le triangle de lecture au centre, pas collé en haut.
- [ ] **Le glissement du fil Vidéos vers la page de l'artisan** : pendant le
  geste, la page qui arrive a son fond, sa photo, son nom et « Voir sa
  page ».
- [x] **Le double appui sur une photo du Fil** : la barre d'actions posée
  SUR la photo, sans bande vide dessous, et le cœur qui s'envole au centre.
  Selon la simulation, la barre était jusqu'ici au bas d'une bande vide,
  sous la photo. C'était peut-être ce que vous aviez signalé le 02/10 —
  « les photos ne prennent plus tout le post, une bande blanche est en
  dessous » —, le jour même où le double appui est arrivé (non établi). Si
  ce n'est pas ce que vous voyiez, dites-le — c'est la simulation qui se
  serait trompée.

**Les questions de l'essai restées sans réponse**

- [ ] **Votre vrai brouillon, dans l'aperçu : tout est-il juste** — vos
  informations, votre client, vos lignes, vos totaux ? Oui ou non suffit,
  **sans capture** : il porte l'identité de votre société et celle d'un vrai
  client, qui n'a rien accepté.
- [ ] **Ce que vous voulez garder de vos anciens devis** : qu'est-ce qui
  manque à l'aperçu ? À savoir avant les trois modèles, qui en partent.
- [ ] **La marque du haut de chaque page, en 9,5 points** : assez visible ?
  (La diagonale, vous l'avez jugée « tres bien ».) Et « Devis gratuit » ou
  « payant » en haut, avec la validité : là où vous le voulez ? La bande
  orange et noire, les marges ? VoiceOver lit-il la page, si vous l'utilisez ?
- [ ] **« Détails de la fabrication »**, sur « Exemple : 60 lignes » : une
  photo de cet écran (il ne contient ni nom ni adresse). Elle donnerait la
  version d'iOS, les temps de chaque étape, et les quatre empreintes, qui
  doivent valoir E1 `5347026e`, E5 `b3f32e2a`, E60 `d8af9c98`, tampon
  `40c9f903` : égales, elles prouvent que votre iPhone compose et tamponne
  exactement comme mon ordinateur. Un écart sur le tampon SEUL peut venir des
  fonctions trigonométriques de l'iPhone (2.7), sans défaut.
  **(30/11/2026, 2c-2) : ces quatre valeurs ne valent plus.** Les Détails
  montrent désormais SIX empreintes, d'autres valeurs : « Après l'étape
  2c-2 », (a), question 7.
- [ ] **Le mot « artisan » : la nuance** (Q1 du cahier). Votre réponse du
  26/11, « Jamais pour l'instant », est tenue : Opus n'écrit jamais ce mot de
  lui-même. Mais une forme juridique telle que l'INSEE la nomme (« SARL
  coopérative artisanale »), le nom d'une entreprise et ce que vous tapez
  s'impriment tels quels : c'est la recommandation A du cahier, construite
  par défaut. À confirmer — ou B : Opus refuserait de remettre un devis dont
  une ligne TAPÉE contient le mot.

**À trancher avec vous, avant 2c-3**

- [ ] **1.1 — Le TTC d'une option et le « Total TTC si toutes les options
  sont commandées » ne tombent pas juste au centime.** Mesuré : une option à
  10,03 € HT à 20 % s'imprime « soit 12,04 € TTC » ; avec un poste du même
  prix, le total TTC fait 12,04 € et le total toutes options 24,07 €, alors
  que 12,04 + 12,04 = 24,08 €. La TVA d'une option est arrondie seule, celle
  du total une fois par taux, par la base. Trois sorties : ne plus imprimer de
  TTC par option ; une note sur l'arrondi ; ou le TTC « que l'option ajoute
  au total ». Puis au juriste (point 6 de sa liste).
- [ ] **1.5 — L'année du numéro en attente est celle du jour de l'APERÇU** :
  un aperçu du 31/12 montre « DEV-2026-···· » pour un devis qui sera remis
  « DEV-2027-… » (lu, pas mesuré). Accepter ; imprimer « DEV-····-···· » ;
  ou le dire dans « Ce que montre cet aperçu ».
- [ ] **3.1 — « Revenir au devis » ramène en haut du devis**, pas au champ
  refusé ni à la ligne incomplète (que la phrase nomme désormais). Ouvrir
  directement le champ, ou la ligne, comme le fait la garde de sortie ?

**La liste du juriste** (le cahier, §11 bis, et ce que la correction a
écrit depuis). Rien ne bloque un APERÇU, qui n'est jamais remis ; tout est à
relire AVANT 2c-3 :

- [ ] l'unité des montants imprimés (HT sur chaque ligne au réel), et le taux
  horaire TTC des tarifs face à un prix HT ;
- [ ] ce qu'un franchisé écrit à la place de « HT et TTC », et l'article
  293 E II sur un devis ;
- [ ] la valeur d'un « Offert » (le prix gardé, « Offert » à la place du
  total) ;
- [ ] l'arrêté du 24/01/2017, art. 4-I, face à un client professionnel ;
- [ ] R. 123-237 (l'adresse du siège) face au seul RNE ;
- [ ] le TTC imprimé pour chaque option, calculé option par option (et le
  point 1.1 ci-dessus) ;
- [ ] le mot « artisan », et la réponse à Q1 ;
- [ ] **les frais de déplacement imprimés HORS du total** : « Tarif de
  déplacement : 35,00 € TTC — au-delà de 20 km. Facturé seulement s’il
  figure dans le détail des travaux. », face à l'arrêté du 03/12/1987, art. 1
  (« la somme totale TTC qui devra être effectivement payée ») et à l'arrêté
  du 24/01/2017, art. 4-I ; et « Déplacement offert » avec une ligne de
  déplacement facturée, qu'Opus ne détecte pas ;
- [ ] l'acompte et le reste « sans les options », et la réduction qui ne
  porte pas sur les options ;
- [ ] **(1.6) les textes des places écrits par la correction**, que personne
  n'a encore lus : « la mention de TVA à taux réduit que votre client signera
  sur le devis » (le CGI dit que le client le CERTIFIE sur le devis : art.
  279-0 bis, 3, et 278-0 bis A, IV, lus dans le dump LEGI local, pas sur
  Légifrance) ; « la demande de commencer avant la fin du délai »
  (L. 221-25) ; « les pièces remplacées (dépannage, réparation, entretien) »
  (l'arrêté du 24/01/2017 : le consommateur doit être informé qu'il peut
  conserver les pièces) ; « quand la somme demandée d’avance se paie » (un mot
  neutre, acompte ou arrhes). **(30/11/2026, 2c-2)** : ces places ont
  disparu ; ce sont les blocs imprimés à leur place que le juriste relira
  (« Après l'étape 2c-2 », (c)).

**Avant de clore l'essai de 2c-1**

- [ ] **Retirer, ou garder par décision écrite, « Détails de la
  fabrication » et les trois exemples** (Opus Dev seulement, `__DEV__`). Le
  cahier les retire dans le commit qui clôt l'essai (D20), parce qu'un
  instrument oublié finit dans la version publiée — et ils y sont déjà comme
  DONNÉES : Metro range le témoin en base64 et les exemples dans le paquet
  publié, même derrière `if (!__DEV__)` (2.8). Ma proposition : les garder
  jusqu'aux trois modèles, qui s'en serviront, et l'écrire ; à vous de dire.
  **(30/11/2026, 2c-2)** : il y a désormais CINQ exemples (« tout urgent » et
  « bâtiment neuf » en plus) et six empreintes ; la question reste la même.

**Ce que la relecture a laissé ouvert** (règle « Accélérer » : rien de cela
ne perd de données ni ne touche à la sécurité ; la preuve de chaque point est
dans le relevé de la correction, dans le dossier de travail de la session)

*La page*

- [ ] **1.2 — « Acompte 30 % du total, sans les options » ne dit pas HT ou
  TTC** (c'est 30 % du TTC), ni « Reste à payer ». Au réel seulement : « du
  total TTC », « Reste à payer TTC ». Les libellés de `rangeesImprimees` sont
  figés par `verifier-devis` et servent aussi à la saisie : à faire avec un
  passage sur les libellés des totaux.
- [ ] **1.3 — Une décennale dont la date est passée** pose sur la page
  « [à compléter : la nouvelle attestation …] » SANS clé, et l'écran compte
  ce point parmi ceux qui « n’ont pas encore de place ». Et le compte de
  l'écran ne nomme jamais les neuf places « [prochaine version d’Opus : …] » :
  la page porte plus de crochets qu'il n'en annonce. Donner au crochet la clé
  du rang 11 quand ce point est allumé, ou le dire dans la phrase.
  **(30/11/2026, 2c-2)** : réglé quand le point du rang 11 est allumé — son
  marqueur remplace alors le crochet sans clé, et les clés de l'attestation
  ont leur place dans la page (`PLACES_DES_MOTIFS`) ; les neuf places ont
  disparu. Reste un crochet sans clé, qu'aucun point de la liste ne compte,
  pour une AUTRE assurance échue (une RC pro), pour une décennale échue
  sur un devis « Non » à la décennale, ou pour une décennale échue à côté
  d'une autre encore valable (LU, `document-devis.js`).
  > **02/01/2027** — depuis le 16/12, ce crochet BLOQUE la validation (la règle 9
  > de `peutValider`) : c'est ce qui a arrêté l'essai sur l'iPhone. Voir « Après
  > l'étape 2c-5b », « Ce qui vous attend ».
- [ ] **1.4 — Face à un client « professionnel »**, les deux adresses
  (l'établissement, le siège) disent « [pour un particulier : …] » alors que
  la liste les compte toujours, par prudence (R. 123-237) : poser « [à
  compléter : …] » pour ces deux-là (`enteteImprimeDetaille`).

*La fabrication*

- [ ] **2.1 — Un rendu arrivé entre 60 et 90 s est encore effacé** (le délai
  doux est passé de 30 à 60 s ; le délai dur reste à 90), et « Réessayer »
  rejoue le même délai. Mieux : garder un rendu tardif si l'aperçu est
  toujours ouvert.
- [ ] **2.2 — Les refus qui ne changeront pas proposent encore
  « Réessayer »** : la marque refusée pour une cause fixe (un texte hors de
  la liste, un caractère que la police ne sait pas écrire, une ligne trop
  large) ; et `pdf-lib` qui PLANTERAIT à son chargement sous Hermes garde
  « mettez Opus à jour », pas sûr d'être vrai. Non vérifié : le message exact
  que Metro donne pour un module facultatif absent (la règle en cherche
  trois ; un seul est mesuré, sous `node`).
- [ ] **2.3 et 2.4 — La marque et l'écriture du fichier n'ont aucun délai.**
  Une marque qui ne reviendrait jamais tiendrait le verrou jusqu'au
  redémarrage d'Opus (mesuré : encore tenu 10 minutes après), et tout aperçu
  suivant dirait « réessayez dans quelques secondes ». Poser l'échéance de
  90 s sur toute la section qui tient le verrou.
- [ ] **2.5 — À faire avant 2c-3 : la purge peut effacer le fichier qu'un
  autre aperçu montre** (mesuré avec deux séances) ; sans dommage dans
  l'ordre réel, mais l'ouverture d'un exemple n'a pas de garde contre un
  double appui, et le devis remis passera lui aussi par `Caches/Print`
  (déduit).
- [ ] **2.6 — `effacerApercu` et `purgerApercus` ne sont appelées par
  personne** : un aperçu laissé par une session tuée reste dans
  `Library/Caches/apercu-devis` jusqu'au geste suivant (les textes le
  disent). Les retirer, ou purger une fois au premier écran d'un compte pro,
  en gardant `verifier-imports` vert.
- [ ] **2.7 — L'empreinte du TAMPON dépend de `Math.sin` et `Math.cos`**
  (la diagonale à 35°) : la bibliothèque mathématique d'iOS peut différer de
  celle de mon ordinateur au dernier chiffre. Le dire à côté de l'empreinte,
  ou figer le sinus et le cosinus.
- [ ] **2.8 — Le paquet iOS a grossi de 1 385 671 octets** (92 % des 1,5 Mo
  au-delà desquels le cahier voulait vous en reparler) et porte des données
  de développement (le témoin, les exemples). Plus tard : une variante de
  fichier qui les laisse hors du paquet publié. **(30/11/2026, 2c-2)** :
  8 115 103 octets, **99,2 %** du seuil (+101 700 depuis la fin de la
  correction de 2c-1, dont environ 230 pour `9fcc74e` et `55bdbcc`, TECH-3 ;
  le témoin est passé de 34 459 à 53 467 octets). Plus « plus tard » : à
  décider avant les modèles, « Après l'étape 2c-2 », (b).

*L'écran*

- [ ] **3.2 — Sur un EXEMPLE, VoiceOver annonce « Enregistrement de vos
  dernières modifications… »**, alors que rien ne s'enregistre : une option de
  la séance pour sauter cette étape, et « Préparation de l’exemple… ».
- [ ] **3.3 — Sur l'écran des exemples, « Revenir au devis » mène à « Mes
  devis »** : il n'y a pas de devis. Un libellé à part.
- [ ] **3.4 — Sur Android, la phrase de « Mon entreprise » renvoie à
  « Aperçu du devis »**, qui n'y existe pas (les exemples, eux, ne s'y
  affichent plus).
- [ ] **3.5 — L'afficheur qui échoue pour une cause fixe** (le module de la
  `WebView` absent, une adresse refusée) propose « Réessayer », qui
  refabrique tout le PDF pour échouer pareil.
- [ ] **3.6 — « Le document garde 60 % de la hauteur » à 320 × 568** n'est
  mesuré qu'au navigateur (64 %) ; déduit pour l'iPhone : environ 62 %, et
  environ 43 % quand la phrase « les polices d’Opus n’ont pas servi »
  s'affiche.
- [ ] **3.7 — En démonstration, l'aperçu imprime « Identité : répertoire
  Sirene (INSEE) … » d'une identité inventée** (« Maçonnerie Ferlane ») ;
  les exemples, eux, disent « Identité inventée pour l’exemple ». Une source
  « inventée » pour la démonstration (attention : `verifier-emetteur` et
  `verifier-siret` lisent cette identité).
- [ ] **3.8 — Les deux rangées dépliantes ne se comportent pas pareil**
  (libellé, chevron), et déplier l'une DÉMONTE l'afficheur : en revenant, le
  PDF se recharge, le zoom et la position sont perdus.
- [ ] **3.9 — « L’aperçu sera possible dès que ce devis sera enregistré. »
  après un VRAI échec de création** du brouillon sur la vraie base : déduit,
  pas vu (au navigateur, la phrase s'affiche pendant l'envoi ralenti).

*Les contrôles*

- [ ] **4.1 — `lire-exports` n'est éprouvé par rien** : sa dernière ligne
  remplacée par `process.exit(0)`, il écrit cinq « ✘ » et rend 0, et tout
  reste vert — dans GitHub aussi. Le faire tourner dans `npm run verifier`
  sur des dossiers fabriqués, comme `verifier-juge-sql` le fait pour les
  essais SQL.
- [ ] **4.2 — La liste des fichiers où `verifier-devis` interdit les arrondis
  à la main** (`FICHIERS_DE_L_APERCU`) est écrite à la main : un fichier
  nouveau de la chaîne y échapperait. La dériver, ou la comparer à la
  fermeture des imports.
- [ ] **4.3 — Rappel : un `.npmrc` commité avec `script-shell=/bin/true`
  neutralise toujours `npm run` partout** (écrit pour 2c-E ;
  `verifier-atelier` fige désormais chaque commande `verifier-…`, sans
  `pre` ni `post`, et en exige au moins 59).

**Pas vérifié sur l'iPhone, à savoir**

- [ ] l'effacement réel des fichiers et la purge ; le temps de fabrication
  d'un long devis ; un rendu au-delà de 60 s ; les refus (une lecture coupée,
  un devis disparu, une ligne pas enregistrée) ; VoiceOver sur la carte et
  sur le PDF.
- [ ] **Android : rien** — la rangée y dit « L’aperçu en pages A4 se fait sur iPhone. ».
- [ ] Au navigateur, l'aperçu n'a ni pages ni tampon : il le dit à l'écran.

### Après l'étape 2c-2 — ce qui reste (30/11/2026)

> **Les blocs de droit sont dans l'aperçu.** Les neuf places « [prochaine
> version d’Opus : …] » de 2c-1 ont disparu : chaque bloc qu'elles
> annonçaient s'imprime (les sept jours avant tout paiement, la retenue, la
> décennale « à joindre », les déchets, le label RGE et les sous-traitants,
> la rétractation, la réparation urgente, les pièces remplacées, la
> certification du taux réduit, la demande de commencer, les signatures, le
> formulaire sur sa page, la franchise). Deux commits : `252dbcb` (la
> construction) et `f6414fe` (la relecture, et vos deux réponses du 30/11) ;
> GitHub « Vérifier » vert sur les deux, les deux jobs (relevé par
> `gh api`). **Aucune migration, aucun paquet, aucun module natif** :
> `git pull`, puis `npx expo start -c`. Sur la vraie base, rien n'est écrit ;
> une seule lecture nouvelle, `preuves_tva.declaration_texte` (`authenticated`
> la lit, `anon` non : relevé par la forme). **Essayé sur l'iPhone le
> 30/11** (ci-dessous, (a)). Le détail est dans les deux messages de commit et dans
> CLAUDE.md, « Les blocs de droit du devis dans l'aperçu — étape 2c-2 ».
> DROIT-…, TECH-…, ECRAN-…, CTL-… renvoient au relevé de la relecture ; E7,
> C8, C14, D6b, P1… aux épreuves et aux mesures de ses corrections ; S21 bis
> au banc de la construction : tout cela est dans le dossier de travail de
> la session, pas dans le dépôt. J-V…, J-D…, DR… et Q1 à Q6 renvoient au
> cahier de l'étape (sa v2), archivé tel qu'il a servi dans
> `docs/CAHIER-LOT-2C-2.md`.

**Vos réponses**

- [x] **29/11** : Q1 « La phrase de la loi (Recommandé) » ; Q2 « Le remettre
  quand même » (aucune migration, aucun rang 15, aucun bloc ni place du
  bâtiment neuf dans la page, un avis non bloquant sous « À vérifier ») ;
  Q3 « Une phrase générale (Recommandé) » ; Q4 « Sur tous ces devis
  (Recommandé) » ; Q5 « « Compris dans les prix » (Recommandé) » ; Q6 « Le
  numéro et le total (Recommandé) ».
- [x] **30/11, après la relecture** : DROIT-6 « Ne rien imprimer
  (Recommandé) » (client « pour son entreprise », « Quand le client paie »
  jamais touché : la page ne dit rien de l'échéance) ; DROIT-3 « Oui, ce
  texte (Recommandé) » (bâtiment neuf « Oui » et acompte « À la signature » :
  « [à compléter : quand se paie la somme demandée d’avance — voyez
  « Conditions »] »).

**(a) À vous**

*L'essai sur l'iPhone — ESSAYÉ le 30/11, dans Opus Dev, sur `f6414fe`*

Sept questions posées (le détail, et vos réponses mot pour mot : CLAUDE.md,
« Les blocs de droit du devis dans l'aperçu — étape 2c-2 », « ESSAYÉ SUR
L'IPHONE le 30/11/2026 »).

- [x] **1.** « Exemple : 1 ligne » : quatre pages, le formulaire seul sur la
  quatrième. WebKit respecte le saut de page.
- [x] **2.** La page des signatures porte aussi la demande de commencer :
  elle n'est pas seule.
- [x] **3.** « Exemple : tout urgent » : la phrase de l'urgence, et le
  formulaire à la fin. **Voulu** (L. 221-9 al. 4 : le contrat est
  « accompagné du formulaire type », sans condition) ; vous l'avez trouvé
  contradictoire : c'est au juriste (J-V14, (c)).
- [x] **4.** « Exemple : bâtiment neuf » : la ligne à 10 % en orange, rien
  sur la TVA réduite ni sur la rétractation.
- [x] **5.** Rien n'est coupé entre deux pages ; la case « □ » est un carré
  vide.
- [x] **6.** **Les six empreintes sont égales** : l'iPhone compose comme
  l'ordinateur.
- [x] **7.** Les blocs sont sur votre brouillon. « Payable au plus tôt le
  huitième jour » s'y imprime parce que « Dès le 8e jour » y est CHOISI
  depuis le 16/11 (relevé par la forme) : la page est juste. Le manque — un
  choix qui ne se retirait pas — a reçu vos deux réponses du 30/11 au soir
  (ci-dessous).
- [ ] **Pas demandé, ou pas répondu** : le temps de fabrication, les
  niveaux de gris, un nom long sur les pointillés de « Je soussigné(e) »,
  VoiceOver.

*À vous montrer, ou à vous demander*

- [x] **La pastille « Dès le 8e jour », sans « (par défaut) »**, pour un
  client « pour son entreprise » : conséquence de DROIT-6 (MESURÉ au
  navigateur, P2, hors du dépôt) ; vue par vous sur l'iPhone le 30/11
  (question 7).
- [x] **Le texte proposé « Rien de choisi : le devis ne dira pas quand se
  paie cette somme. »** — 30/11 au soir : « Oui, cette phrase
  (Recommandé) » ; et, pour pouvoir y revenir, « Un 2e appui retire
  (Recommandé) » : toucher une seconde fois la pastille choisie retire le
  choix, pour tous les clients (le prix du devis, lui, ne se défait toujours
  pas). **Construits le 30/11 au soir, commit `a164382`** (CLAUDE.md, « Le
  soir du 30/11 ») : la page ne change pas, aucune empreinte n'a bougé.
- [ ] **À essayer sur l'iPhone** (Opus Dev, après `git pull` puis
  `npx expo start -c`) : sur votre brouillon « pour son entreprise », dans
  « Conditions », touchez de nouveau « Dès le 8e jour » : la pastille se
  vide, la phrase « Rien de choisi : … » apparaît dessous, et l'aperçu
  n'écrit plus « payable au plus tôt le huitième jour ». Touchez-la encore :
  elle revient, la phrase disparaît. Sur un devis d'un particulier, la
  phrase n'apparaît jamais.
- [ ] **Ce que la relecture de ce geste a laissé** (aucun grave) :
  - deux trous de CONTRÔLE, mesurés : une saisie qui changerait le vide en
    `false` quand un acompte est posé passe les contrôles et la section de
    `mesure-devis` (qui crée un brouillon sans acompte) — la proposition :
    taper un acompte dans cette section ; et un AUTRE geste de la carte qui
    écrirait `echeance: null` (dans `changerUnite`, ou à l'enregistrement de
    l'acompte) passe `verifier-devis` — la proposition : exiger que la seule
    écriture de la clé `echeance` dans `ConditionsDevis.js` soit celle de
    `choisirEcheance`. Le geste lui-même est juste aujourd'hui ;
  - à vous montrer : la rangée « Conditions » dit « Acompte 30 % » pareil
    pour « Dès le 8e jour » et pour « rien de choisi », alors que, pour un
    client « pour son entreprise », la page diffère ; on ne le voit qu'en
    ouvrant la carte. Ajouter « … dès le 8e jour » à la rangée serait un
    texte nouveau, donc à vous ;
  - le commentaire de DROIT-6 dans `document-devis.js` dit encore « quand
    l'artisan n'a PAS touché « Quand le client paie » » : vide veut aussi
    dire « choisi, puis retiré ». La règle du code est juste.
- [ ] **L'avis du bâtiment neuf n'est pas mot pour mot le texte proposé le
  29/11** : relu contre CCH L. 271-1 et L. 271-2, il dit « présentation du
  contrat par lettre recommandée », « tout engagement de payer », « ne
  recevez rien, pas même un chèque à encaisser plus tard ».
- [ ] **Un de vos brouillons porte un coût de déchets** (relevé par la forme
  le 29/11, montant non lu) : la page dit « (compris dans les prix du
  devis) » (Q5) ; vérifiez qu'il l'est, sinon ajoutez une ligne.
- [ ] **Les questions de 2c-1 sans réponse** valent toujours (plus haut) :
  vos anciens devis, la marque en 9,5 points, la nuance d'« artisan ».

*Le geste, avant votre premier VRAI devis (cahier, §11.7)*

- [ ] **Copier-coller les cinq textes officiels**, avec VOTRE navigateur,
  dans notre conversation, un par message, **sans rien recopier à la main** :
  Opus les compare à la machine à ce qu'il imprime. Le conteneur reçoit
  « 403 » de Légifrance : ils ont été lus dans LEGI et le BOFiP.
  - formulaire de rétractation (annexe à R. 221-1) :
    https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000045418600
  - information sur la rétractation (annexe à R. 221-3) :
    https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000053303407
  - pièces remplacées (annexe 2 de l'arrêté du 24/01/2017) :
    https://www.legifrance.gouv.fr/loda/article_lc/LEGIARTI000033959887
  - mention de franchise (CGI, 293 E, son II) :
    https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000048826675
  - modèles de certification du taux réduit (BOFiP, BOI-LETTRE-000280) :
    https://bofip.impots.gouv.fr/bofip/14834-PGP.html/identifiant=BOI-LETTRE-000280-20260909

  Les quatre adresses de Légifrance sont construites depuis LEGI, **jamais
  ouvertes ici** ; si l'une ne s'ouvre pas, cherchez son identifiant
  (« LEGIARTI000045418600 ») sur Légifrance. Rien ne presse tant que tout
  est en essai. C'est la case « Recopier depuis Légifrance » de « Le devis —
  ce qui l'attend en dehors du module », toujours ouverte.

*À savoir en regardant l'aperçu* (cahier, §2.3 ; DÉDUIT, sauf les pages)

- Un devis d'une ligne fait environ quatre pages (Chromium) ; « Compact »
  ne réduira que le détail des travaux, aucun modèle ne retire le droit.
- Votre client peut signer trois fois et cocher une case : le devis, la
  certification (10 % ou 5,5 %), les pièces remplacées, la demande de
  commencer.
- La rétractation imprime le délai d'un SERVICE ; si vous fournissez ET
  posez (fenêtres, chaudière), ce peut être une VENTE (J-V1).
- Pour vos lignes à 10 % et 5,5 %, gardez le devis SIGNÉ par le client
  (BOI-TVA-LIQ-30-20-90-40, § 110 et 130, LU) : Opus archivera le devis
  remis (2c-3b), pas celui qui revient signé.

**(b) Avant l'étape des modèles et du logo**

- [x] **Fait le 01/12/2026 par M0 (`edf8d51`)** : le témoin et les exemples
  ont quitté le paquet publié, le `.hbc` iOS est à 8 048 237 octets, il
  reste 79 496 octets sous le plafond, que `lire-exports` tient désormais.
  Voir « Après l'étape M0 », plus bas. Le texte d'origine :
- [x] **Le paquet iOS est à 99,2 % du seuil.** MESURÉ le 30/11 : le `.hbc`
  d'iOS pèse **8 115 103 octets** (Android 8 110 151), sur le `src/` exact
  de `f6414fe` (les SHA-256 de ses neuf fichiers changés, relus). C'est
  **+101 700** depuis les 8 013 403 que CLAUDE.md relève à la fin de la
  correction de 2c-1 (`cda62aa` selon TECH-3, LU), dont environ 230 que TECH-3
  attribue à `9fcc74e` et `55bdbcc` (DÉDUIT de deux relevés) ; depuis la base
  d'avant 2c-1 (6 627 732, LU, **non remesurée**), **+1 487 371**, soit
  99,2 % des +1,5 Mo du cahier de 2c-1 : **environ 12 600 octets de marge**.
  Trois mises en page et un logo le dépasseront probablement (DÉDUIT).
  **Pas une alarme : une décision AVANT l'étape**, écrite dans son commit :
  - relever le seuil, en disant pourquoi ;
  - ou sortir du paquet publié ce qui n'y sert pas : `PAIRES` et
    `commeImprime`, des notes de développeur jamais imprimées, dans
    `mentions-devis.js` que charge le démarrage (TECH-2, MESURÉ par le
    relecteur) ; le témoin PDF (`pdf-temoin.js`, 34 459 → 53 467 octets avec
    2c-2) et les exemples (2.8 de 2c-1).

  Dans les deux cas, **remesurer la base** par la même commande, sur la
  même machine et le même commit : deux relevés sur deux bases différentes
  s'écartent de quelques centaines d'octets (8 013 403 sur `cda62aa`,
  8 013 633 sur `31f7554`, qui porte aussi `9fcc74e` et `55bdbcc` : TECH-3).
- [ ] **TECH-4 se fait avec les modèles** (en (g)).

**(c) Au juriste** (cahier, §11 bis, et ce que la relecture y ajoute). Rien
ne bloque un APERÇU ; tout est à relire avant un vrai devis. Sa relecture
s'écrit dans `MENTIONS_RELUES_PAR` (un rôle, jamais un nom), `_LE` et
`_EMPREINTE` (`src/data/legal.js`), vides : `verifier-legal` refuse qu'Opus
quitte `'essai'` sans eux ; une fois remplis, un texte changé après la
relecture fait rougir le contrôle.

- [ ] **J-V1, à poser AVANT 2c-3** : une fourniture et pose est-elle une
  VENTE (L. 221-1 II) ? Deux passages de l'avis type en dépendent, PROVISOIRES
  (`PAIRES` : le « (1) a) », le retrait du « (5) ») ; « dûment complété ».
- [ ] **J-V2 et DROIT-1** : l'exception des réparations urgentes ne vaut,
  par prudence, que pour un client à titre privé et une association, une
  copropriété, une société civile (`REPONSES_EXCEPTION_URGENCE`, lue par
  `signaturePermise`, le rang 10 du téléphone, ET par la page ; la base a
  sa propre écriture ; L. 221-10 4°, L. 221-28 8° : « au domicile du
  consommateur », LU). Si elle vaut pour une petite entreprise, la base et
  cette liste changent ensemble.
- [ ] **J-V3** l'arrêt du 20/12/2023 (« l'intégrité du contrat » : la page à
  part, le recto verso, le fichier à part) ; **J-V4** le calcul des sept
  jours ; **J-V5** un dépôt de l'entreprise, « point de collecte » ?
- [ ] **J-V6, J-V7** qui signe en premier ; « signé par les parties » par
  e-mail ; « Fait en ……… exemplaires originaux. » sur un PDF ; **J-V8** le
  coût des déchets « compris dans les prix » (Q5), un montant HT face à un
  particulier.
- [ ] **J-V9** la retenue « du montant de chaque acompte », imprimée aussi
  sans acompte (DROIT-12, MESURÉ sur « 5 postes ») ; **J-V10** le préfixe du
  photovoltaïque, et les modèles du BOFiP quand paraîtra l'arrêté de
  L. 216-14.
- [ ] **J-V11** la phrase des aides quand le label manque (Q3), PROVISOIRE :
  nommer les aides ? l'entreprise ou le sous-traitant ? (avec J43, J75).
- [ ] **J-V12** le devis MIXTE : la page dit au client que la rétractation
  ne vaut que pour les lignes non urgentes, l'écran dit à l'artisan qu'elle
  « peut porter sur tout le devis » (DROIT-11, MESURÉ sur « 60 lignes ») ;
  **J-V13** la case vaut-elle « demande expresse » ? **J-V14** le formulaire
  sur un devis tout urgent.
- [ ] **Le bâtiment neuf** : la phrase corrigée de « Ce que montre cet
  aperçu » (DROIT-4, « … hors de vos locaux ou à distance (art.
  L. 221-2) »), jamais lue ; le marqueur « voyez « Conditions » » (DROIT-3) ;
  le point du rang 10 qui dit encore « Choisissez « Dès le 8e jour » » (J14
  de 2b-3) ; l'avis, qui dit « peut » (L. 271-1, « acquéreur non
  professionnel » ; les exceptions de L. 271-2) ; DROIT-9 ; J-D8.
- [ ] **DROIT-6**, votre réponse : rien d'imprimé sur l'échéance pour « pour
  son entreprise », rien choisi — aucune loi ne l'impose à ce client (LU).
- [ ] **DROIT-13** : la certification du 10 % pour une urgence dans un
  logement de moins de deux ans ferait certifier « plus de deux ans »
  (BOI-TVA-LIQ-30-20-90-40, § 140, LU). Très rare.
- [ ] **J-D1 à J-D8** ; D6, D7, les rédactions d'Opus (annexe A.1) ; C10
  (des fichiers envoyés ensemble valent-ils « jointes », « annexé » ?).
- [ ] **Toujours ouverts** : N2, N5 ; N1, J1, J2, J5, J9, J10, J11, J12,
  J14 de 2b-3 ; J8, J9 de 2b-2 ; D2, J1, J17 de 2b-4 ; Q-J6 de 2b-1 ; J29,
  J31, J56, J57 de 2b-5 ; J37, J43, J70, J72 à J75 de 2b-6 ; n° 8, 10, 12,
  15 ; et la liste de 2c-1, plus haut.

**(d) Aux contrôles**

- [ ] **CTL-1, le reste.** Depuis `f6414fe`, des oracles écrits en toutes
  lettres tiennent le contenu des blocs (B.12, B.16, A.5), l'échéance
  document par document et l'ordre des déchets. Pas posés : l'empreinte PAR
  BLOC dans B.15, l'affichage de `--figer`, la garde de CTL-2. **Avant
  toute montée de `VERSION_COMPOSITION` suivie de `--figer`** (elle est à 3).
- [ ] **Une couverture mince** (MESURÉ, code juste) : arrhes, 1 document ;
  retenue, 1 ; acompte, 4 ; 5,5 %, 2 ; « sans nature », 0 ; le préfixe du
  photovoltaïque, aucun cas de l'aperçu (S21 bis : `verifier-mentions`
  seul) ; aucun devis mixte pour une petite entreprise ou une réponse vide
  (A4, A5) ; le « texte tapé » n'atteint lieux, signes, sous-traitants que
  sur 2, 3 et 2 cas. Un cas de plus demande de refiger.
- [ ] **C14, C16 : B.15 seul.** Un oracle neutralisé PLUS un défaut de
  contenu passent tout, sauf les empreintes. Fermer : un second oracle
  indépendant par contenu (comme DROIT-3 et DROIT-6). À trancher.
- [ ] **D6b, C2 de la suite : un seul oracle.** DROIT-6 étendu à tous les
  clients, ou « à la signature » avec la phrase de l'acompte au lieu des
  arrhes : `verifier-apercu` vert, B.15 compris ; seul « QUAND se paie »
  (`verifier-mentions`) les refuse ; D6b, essayé aussi après une montée de
  version et `--figer` (D6g2), reste refusé par lui seul.
- [ ] **C2 des corrections, laissé ouvert** : la phrase fausse du neuf
  remise dans l'écran ET dans sa copie de H.2 passe tout. Changer la copie,
  c'est changer le contrôle ; seul le juriste la tiendra.
- [ ] **Le pointage des corrections est HORS du dépôt** : ECRAN-2, DROIT-6
  et DROIT-3 n'ont été vus au navigateur que par un outil de la session
  (14 justes, avec témoins, jamais saboté). Les mettre dans `mesure-devis`
  (P1, P2) et `mesure-apercu` (P3).
- [ ] **K11** : `mesure-apercu` compare la phrase du neuf à la constante
  qu'il IMPORTE (`scripts/mesure-apercu.mjs`, l. 722), contre son en-tête ;
  seul `verifier-apercu` (H.2) la tient mot pour mot.
- [ ] **CTL-2** : la grille et la liste des mentions peuvent être rognées
  ensemble (MESURÉ). Deux gardes essayées : la liste fermée des entrées
  `ou: 'aucun'` ; « aucune ligne de grille sans mention ».
- [ ] **CTL-3** : `verifier-mentions` §4 juge le genre d'une paire à sa
  syntaxe (MESURÉ). **CTL-4** : les propriétés écrites à part ne disent ni
  « sept », ni « 5 % », ni « quatorze jours » (MESURÉ).
- [ ] **CTL-5** : `verifier-legal` ne retire pas les commentaires de son
  propre fichier (MESURÉ), et dit « permis tant qu'Opus est en essai » même
  hors essai (LU). **CTL-6** : une exception de mot interdit s'ajoute sans
  bruit (MESURÉ) ; les écrire en dur, règle par règle.
- [ ] **CTL-7** : un contrôle qui plante après des « ✔ » est rangé « ✘ »
  sans détail par `npm run verifier` (MESURÉ) ; montrer ses dernières
  lignes. **CTL-8** : B.12 juge des genres, pas les textes ; couvert en
  partie par les oracles de CTL-1.

**(e) À l'écran**

- [ ] **ECRAN-4** : l'exemple « bâtiment neuf » renvoie à « Pour le
  remettre » et « Le chantier », absents de l'écran d'un exemple (MESURÉ,
  Opus Dev seulement) ; une variante sans renvoi.
- [ ] **ECRAN-6** : sur un neuf, « Dès le 8e jour », « Ce que montre cet
  aperçu » ne dit pas que la page tait l'échéance ; seule l'aide de
  « Conditions » dit qu'elle « sera fixée avec un juriste » (MESURÉ,
  « Rénovation salle de bains ») ; ajouter « ni
  quand se paie la somme demandée d’avance » à la phrase du neuf.
- [ ] **ECRAN-7** : carte « Déchets », l'aide du coût et le rappel « compris
  dans les prix » se recouvrent (MESURÉ, « Muret de clôture ») ; les fondre.
- [ ] **ECRAN-8** = TECH-6, en (g).

**(f) Au droit — les formulations**

- [ ] **DROIT-7** : listes jointes par des virgules quand un libellé en
  contient ; « pour ces catégories » même pour une seule ; majuscules au
  milieu ; « Sur le chantier : Broyage sur le chantier. » (MESURÉ). Joindre
  par « ; », accorder.
- [ ] **DROIT-8** : le marqueur de l'énergie se répète (« … — label RGE et
  sous-traitance », MESURÉ sur « 5 postes ») ; retirer la fin.
- [ ] **DROIT-9** : l'avis du neuf ne dit pas d'envoyer le contrat par
  lettre recommandée pour que le délai coure (L. 271-1 al. 2, LU).
- [ ] **DROIT-10** : `ECHEANCE_ACOMPTE`, « et le lendemain… » se lit comme
  une seconde condition (LU) ; « — ou, si ce 7e jour tombe un samedi, un
  dimanche ou un jour férié, le lendemain du premier jour ouvrable qui
  suit. ».
- [ ] **DROIT-11, 12, 13** : au juriste, en (c).
- [ ] **DROIT-1, facultatif** : pour une petite entreprise ou une réponse
  vide, la marque « réparation urgente » n'a plus d'effet sur la page (MESURÉ,
  cas 94, 97, 98, 99 de `cas-remise.json`) et deux avis se taisent ; rien ne
  dit pourquoi, hors de la ligne « pourquoi » de « Conditions » quand « À la
  signature » est choisi. Un avis reprenant `POURQUOI_PAS_A_LA_SIGNATURE` ?
  À décider.

**(g) À la technique**

- [ ] **TECH-1, le reste** : un sous-traitant SANS label dont la raison
  sociale contiendrait « , son justificatif à annexer à ce devis. » compterait
  une pièce de trop (LU). Absurde ; noté.
- [ ] **TECH-2, TECH-3** : en (b). — **TECH-2 fait le 05/12/2026 (étape
  0 bis de M2)** : `PAIRES` et `commeImprime` vivent dans
  `scripts/donnees/mentions-recettes.mjs`, déplacés au caractère près ;
  `mentions-devis.js` n'exporte plus que ses six textes imprimés
  (`verifier-mentions` le vérifie, et refait les mêmes textes depuis les
  mêmes paires), l'empreinte des mentions de `verifier-legal` est la MÊME
  (`15f6230b29c8…`, elle lit les deux fichiers), et `lire-exports` vérifie
  deux marques des recettes : dans leur fichier, dans aucun fichier de
  `src/`, pas dans le `.hbc`. Mesuré dans le dépôt : −3 898 octets sur le
  `.hbc` iOS (8 068 892 → 8 064 994), −14 073 sur Android. TECH-3 reste.
- [ ] **TECH-4, avec les modèles** : un texte tapé qui commence par « [ »
  s'imprime en orange, comme un marqueur, aussi dans les signatures (MESURÉ)
  et les lieux de dépôt (LU) ; la classe d'après le GENRE, pas le 1er
  caractère.
- [ ] **TECH-5** : « la base n’est pas à jour » s'affiche aussi pendant une
  panne passagère (PGRST205, LU) ; « réessayez dans un instant ». Jamais vu
  à l'écran (l'état n'existe pas en démonstration).
- [ ] **TECH-6 (= ECRAN-8)** : l'avis « hors du domicile » se tait quand la
  fiche du client n'est pas en mémoire (LU), et « Saint- » / « St- » font
  deux communes (MESURÉ) ; lire ville et code postal avec le devis, et
  ramener « St » à « Saint ».
- [ ] **La lecture de `preuves_tva.declaration_texte`** n'a jamais tourné
  depuis un téléphone sur la vraie base : seule sa forme est relevée.

**(h) Un commentaire périmé**

- [ ] **`src/lib/emetteur.js`, avis `a_la_signature` (l. 2314)** : « chaque
  devis dit désormais, dans ses conditions, QUAND le client paie » est faux
  pour un bâtiment neuf depuis la construction (Q2 : rien d'imprimé avec
  « Dès le 8e jour », ECRAN-6) et, depuis DROIT-6, pour « pour son
  entreprise », rien choisi. Le texte de l'avis
  reste vrai (LU). Au prochain passage.

**Pas vérifié, à savoir**

- [ ] **L'iPhone** : la pagination de WebKit, Hermes sur les textes nouveaux,
  VoiceOver ; **Android** : exporté et lu, jamais exécuté.
- [ ] **`npm run essais-sql`** : 38 sur 38 à la construction, pas relancé
  après (`supabase/` intact) ; `generer-cas-remise --verifier` : 237 cas sur
  la version finale.
- [ ] **Le banc de la construction** (93 sabotages, 92 refusés par la
  vérification visée, 1 par une autre) pas rejoué après les corrections :
  seulement les leurs — 11 du correcteur et 31 de leur épreuve (C2 resté
  ouvert) ; 9 du constructeur et 47 de leur épreuve (E7, C8 fermés).
- [ ] **Aucun texte nouveau lu par vous ni par un juriste** : égaux à leur
  source et sans mot interdit, pas justes en droit pour autant.

### Les trois modèles et le logo — vos décisions, et M0 (01/12/2026)

**Vos six réponses du 01/12** (toutes la réponse recommandée) :

| question | votre réponse |
|---|---|
| les trois présentations | **« Classique »** (logo au centre, tableau à colonnes : quantité · prix à l'unité · TVA · total, séparé par des traits), **« Épuré »** (la page d'aujourd'hui), **« Compact »** (le détail des travaux plus serré ; le droit reste entier) |
| si rien n'est choisi | **la page d'aujourd'hui, « Épuré »** |
| où choisir | **une fois, dans « Mon entreprise »** ; dans l'aperçu d'un devis, on essaie les autres sans rien changer |
| qui voit le fichier du logo | **l'artisan seul** (un espace privé ; le plan disait public) |
| d'où l'envoyer | **la Photothèque ou Fichiers**, en PNG ou JPEG ; ni appareil photo, ni PDF, ni SVG |
| la bande orange et noire d'Opus | **sur les trois présentations** |

Le découpage : **M0** (fait), **M1** les trois présentations, sans
migration, à essayer dans l'aperçu ; **M2** le choix enregistré et le logo,
avec la migration. Aucune reconstruction de l'application.

**Ce que M0 a fait (`edf8d51`)** : le témoin PDF et les exemples quittent le
paquet publié (−67 789 octets) ; `lire-exports` vérifie leur absence et un
plafond de taille (8 127 733 octets) ; `verifier-apercu` tient enfin les
nombres du droit (C.10). Et, à part, `ef001a2` : `@expo/image-utils` rejoint
les outils de `verifier-dependances` (un avis « critique » neuf sur
`cross-spawn`, qui ne part pas sur le téléphone, mesuré).

**Ce qui reste, mineur, trouvé par la relecture de M0** :

- [ ] **Relever le plafond du paquet** (`PLAFOND_HBC_IOS`,
  `scripts/lire-exports.mjs`) se fait en changeant une ligne, comme
  `PLAFOND_LINT` : un diff qui le touche pendant M1 ou M2 est une décision à
  vous poser AVANT le commit (B4).
- [x] **C.10 ne lit que le premier `<style>`** (P2) : sans effet tant que
  C.3 en refuse deux ; à revoir si M1 émet une feuille par modèle. —
  **Réglé par M1** (`7ddbc53`) : C.10 refuse une page qui porte plus d'une
  `<style>`.
- [ ] **La lisibilité du droit hors des « nombres »** (P3, B9) : un
  espacement de lettres négatif, un interligne écrasé, un gris trop clair,
  `white-space: nowrap`, une zone de 5 mm de large passent C.3 et C.10. À
  décider avec M1 : les ajouter à `INVARIANTS_DE_PAGE`.
- [ ] **Les décalages de `.points` ne sont bornés que par leur signe**, et
  C.3 juge des sélecteurs, pas qui porte la classe (B8).
- [ ] **H.4 ne lit ni `index.js`, ni les `.cjs`/`.mjs` de `src/`** (B5), et
  trie les fichiers sur leur texte brut (B6) ; `lire-exports` les verrait
  dans le paquet.
- [ ] **Les vérifications « 2 bis » de `lire-exports`** ne sont gardées par
  rien (un `true ||` passe `verifier-atelier`), et Android n'a pas de
  plafond (B7).
- [ ] **H.4 refuse aussi des formes que Metro plierait** (`if (__DEV__ ===
  true)`) : voulu, mais son message parle de fuite ; il devrait dire
  « forme non reconnue : écrire `if (__DEV__) { … }` » (B10).
- [ ] **Le commentaire du plafond** (`lire-exports.mjs`, vers la l. 127) dit
  « sans que personne ne l'ait vu venir » : faux, CLAUDE.md l'annonçait ; et
  la ligne affichée devrait dire « le paquet iOS publié (le fichier
  .hbc) » et que ce contrôle tourne sur GitHub (P5).
- [ ] **« /assets/_ » peut rougir à tort** dans une table de chaînes Hermes
  tassée : chercher « /assets/__ » (P6). Un faux rouge, jamais un faux vert.
- [ ] **Une donnée de développement nouvelle** (un logo d'exemple en M2)
  doit vivre dans `apercu-exemples.js`, ou entrer dans le motif de H.4 ET
  dans les marques de `lire-exports` (P7).
- [ ] **Mesurer un paquet dans le dépôt, avec `--clear`**, après tout
  travail dans une copie : le cache de Metro, partagé, a faussé une mesure
  du paquet de développement de 94 Ko (P8) ; et un `node_modules` en lien
  symbolique ajoute environ 400 octets au `.hbc`. — **Corrigé le 02/12 par la
  relecture de M1 (TECHNIQUE-1)** : ce n'est pas une constante. Mesuré deux
  fois, de −490 ou −491 octets (sur `1585320`) à +1 015 ou +1 017 (sur
  `7d3ab3d`), selon l'arbre et le dossier ; une mesure faite dans une copie
  ne se compare qu'à une mesure faite dans la même copie.
- [ ] **B3 a une limite** (déduite) : une chaîne du droit identique à un
  texte hors du droit imprimé à 8,5 pt ou plus peut masquer une occurrence
  rétrécie.

**Pas vérifié** : rien sur l'iPhone (aucun changement visible attendu :
ouvrir un exemple dans Opus Dev suffit à le constater) ; C.10 est un modèle
de la cascade CSS, pas la page imprimée par WebKit.

### Après l'étape M1 — ce qui reste (02/12/2026)

> **Ce que M1 a fait** (la section « Les trois présentations du devis —
> étape M1 » de CLAUDE.md dit tout) : l'aperçu d'un devis se montre
> désormais en trois présentations. **« Épuré »**, la page d'aujourd'hui,
> sans un caractère changé ; **« Classique »**, un tableau à colonnes
> (Désignation, Quantité, Prix unitaire, TVA, Total) séparées par des
> traits ; **« Compact »**, le détail des travaux plus serré, les textes de
> loi entiers. Dans l'aperçu, une rangée « Présentation » les fait essayer
> d'un appui ; **rien n'est enregistré**, et l'aperçu s'ouvre toujours en
> « Épuré » (le choix gardé, et le logo, c'est M2). Aucune migration, aucune
> reconstruction : `git pull`, puis `npx expo start -c`. **Rien de M1 n'a
> encore été vu sur votre iPhone.** (Vrai le 02/12 au matin.)
>
> **Essayé sur votre iPhone le 02/12**, dans Opus Dev : « j'aime bien les 3
> propositions ». Votre seule critique — dans « Classique », les cases
> Quantité, Prix unitaire, TVA et Total trop grandes par rapport à la
> désignation — a fait **M1 bis** le jour même : voir (c bis). Les questions
> du (b) restent ouvertes une par une.

**Votre réponse** :

- [x] Q1, les titres des colonnes de « Classique » : **la réponse (a)**, la
  recommandée — au début du détail, puis de nouveau au début de chaque zone
  et de chaque pièce, et avant les options. En haut de chaque page, comme
  vos anciens devis, ce serait une étape à part, à essayer après M1.
- [x] **L'essai de M1 sur votre iPhone, le 02/12** : « j'aime bien les 3
  propositions » (en bloc, sans réponse question par question).
- [x] **Votre critique de « Classique »** (02/12, après l'essai) : devant
  trois images, **« Ajustées au devis (Recommandé) »**. Construit le 02/12,
  c'est M1 bis : voir (c bis).

**(a) À vous : cinq décisions.** Aucune ne presse ; chacune dit ce qu'elle
change et quand la prendre (deux attendent l'essai sur l'iPhone, une se
prend avant M2).

- [ ] **PAGE-1 — en « Compact », le dernier mot d'une longue désignation
  descend avec le détail gris** (sous Chromium : environ une longue
  désignation sur 13 ; aucune des 287 lignes des exemples et des devis
  d'essai). Le corriger (une espace, et un retrait de 1,1 mm au lieu de
  2 mm) change les pages de « Compact » et le code Ek ; il demande aussi
  une exception au contrôle C.9 (qui veut que la page n'écrive rien que le
  document ne porte), et décale de 4,2 px le détail quand celui-ci commence
  une ligne. **Quand** : après la question 8 de l'iPhone, posée sur un de
  vos brouillons à longue désignation (les exemples ne le montrent pas).
- [ ] **PAGE-2 — en « Classique », une désignation très longue** (environ
  1 500 à 1 680 caractères ou plus, selon le texte ; mesuré AVANT M1 bis :
  la désignation, plus large depuis, repousse ce seuil — le cas des textes
  de 2 000 caractères passe de 9 à 8 pages, mesuré sous Chromium par la
  recommandation sur son prototype ; le seuil n'est pas remesuré) ne tient
  plus sur une page et se coupe entre deux pages, sans rien perdre sous
  Chromium, avec une page de plus (« Exemple : 1 ligne » avec une désignation de 2 000
  caractères : 6 pages au lieu de 5). Les titres des colonnes ne se
  répètent pas en haut de la page suivante. Une parade (la désignation sur
  une rangée à elle, toute la largeur) changerait les pages de
  « Classique » ; un seuil en caractères serait fragile. **Quand** : après
  la question 15, si vous avez de telles désignations.
- [ ] **PAGE-3 — trois marqueurs « [à compléter : …] » restent imprimés en
  noir, pas en orange** : celui de l'acompte dans les totaux quand vous
  n'avez pas dit « acompte » ou « arrhes » (4 documents sur les 237 composés
  par la relecture — exemples, cas d'essai et cas écrits pour elle —, dont
  « Exemple : 1 ligne »), « [à compléter : la désignation] », et le nom
  d'une zone sans nom. Ce défaut existe depuis 2c-1, il n'est pas né de M1.
  Le corriger change aussi la page « Épuré » et les codes E1, Ec et Ek ; E1,
  vous l'avez vu sur votre iPhone le 30/11 : il faudra les revoir.
  **Quand** : quand vous voulez ; c'est une question de lisibilité, rien
  n'est faux. Le jour où l'on corrige (mesuré par la relecture, la recette
  naïve est fausse) : porter le drapeau `natureManque` jusqu'au gabarit (la
  composition le perd dans `rangeesImprimeesTexte`) ; ne colorer QUE le
  préfixe entre crochets, dans un `<span>` dont la classe ne porte que la
  couleur (jamais `.marqueur`, qui ramène le texte à 8,5 pt alors que son
  montant reste à 9 pt) ; changer le contrôle C.12.1 en le disant ; refaire
  E1, Ec et Ek, et les revoir sur l'iPhone.
- [x] **TECHNIQUE-1 — le budget de poids. DÉCIDÉ le 02/12/2026 : « Garder
  la limite (Recommandé) ».** Plus de budget par étape, seulement une
  indication ; le plafond absolu de `lire-exports` reste à 8 127 733 octets ;
  et dès qu'il reste moins de 15 000 octets de marge, on prévient le
  propriétaire AVANT de continuer (on cherche d'abord quoi alléger). Ce qui
  suit est le constat qui a mené à la question. Le paquet de l'application ne
  grossit pas comme une addition : en général, un petit changement le fait
  bouger de quelques dizaines à quelques centaines d'octets, mais un seul
  littéral de tableau ou d'objet peut le déplacer jusqu'à environ 11 Ko, dans
  un sens ou dans l'autre (mesuré : +9 883 et −11 121). M1 a pris 19 755
  octets sur un budget de 20 000 : une marge de 245 octets, qui ne veut rien
  dire avec de tels sauts. La proposition : rendre ce budget indicatif,
  garder le plafond absolu (8 127 733 octets, il en reste environ 59 740),
  et ne conclure « ça tient » qu'avec au moins 15 Ko de marge. **Quand** :
  avant M2, qui ajoute le logo et le choix dans « Mon entreprise ».
- [ ] **ECRAN-1 — une passe typographique** sur tous les textes affichés :
  au navigateur seulement (Chromium), à certaines largeurs d'écran, un
  guillemet ouvrant « « » peut rester seul en fin de ligne, un « ». » seul
  sur une ligne, et une ligne peut commencer par « ; » ou « : ». Ce n'est pas
  né de M1 : 17 textes plus anciens du même fichier ont la même forme. Une
  bibliothèque de référence (ICU 74) ne coupe à aucun de ces endroits : ce
  n'est peut-être pas visible sur l'iPhone, qui ne l'a jamais montré. Le vrai
  correctif, des espaces insécables partout et un contrôle qui les tient,
  touche tous les écrans. **Quand** : quand vous voulez, en une fois.

Une précision qui vaut pour les trois premières : les pages des trois
présentations sont FIGÉES dans une référence — celles d'« Épuré » depuis
`226a3ab`, celles de « Classique » et de « Compact » depuis `2d1ce46` (puis
`e282f1b`, `1f87da1` ; celles de « Classique » refaites par M1 bis,
`70a7344`). PAGE-1 et PAGE-2 changent des pages de « Classique »
ou de « Compact » ; PAGE-3 change aussi celles d'« Épuré », et le code E1.
Si vous décidez de les changer, la référence se refait par une décision
visible : le fichier de référence supprimé ET sa constante remise à vide,
dans le même changement, puis refaite (depuis `1f87da1`, un fichier sans
cas est refusé : supprimer le fichier est la seule façon de repartir de
rien). Le message du commit `2d1ce46` se trompe deux fois : il dit que
PAGE-3 ne toucherait que « Classique » ou « Compact », et que la constante
remise à vide suffit — le fichier doit partir aussi.

**(b) Les questions sur votre iPhone** — dans Opus Dev, après `git pull`
et `npx expo start -c` :

Vous avez essayé M1 en bloc le 02/12 ; ces questions restent ouvertes une
par une. Depuis M1 bis, les colonnes de « Classique » ne sont plus celles que
vous avez vues : relisez les questions 4 et 11 avec la nouvelle page, et
voyez les trois nouvelles (16 à 18), en fin de liste.

L'écran

- [ ] 1. Sur un de vos brouillons, ouvrez l'aperçu. En haut, « Ce que
  montre cet aperçu » et « Présentation » (avec « Épuré » dessous)
  tiennent-ils sur une seule rangée, sans rien couper ? Le document a-t-il
  gardé sa taille ?
- [ ] 2. Touchez « Présentation » : voyez-vous les trois choix ? Touchez
  « Classique » : que dit l'écran pendant l'attente ? Combien de temps à
  peu près avant la page ?
- [ ] 3. Facultatif, avec VoiceOver : après « Classique », qu'entendez-vous,
  et sur quoi est le curseur ? Et en touchant la présentation déjà
  choisie ?

La page

- [ ] 4. « Exemple : 60 lignes », en Classique : dans les colonnes « Prix
  unitaire » et « Total », un montant est-il coupé, passe-t-il sur deux
  lignes, ou touche-t-il le trait ?
- [ ] 5. Même page : les titres des zones et des pièces sont centrés ; ça
  vous convient ?
- [ ] 6. Même page : les titres des colonnes disent « Prix unitaire » et
  « TVA ». Préférez-vous d'autres mots (par exemple « Prix à l’unité »,
  « Taux de TVA ») ?
- [ ] 7. Combien de pages pour « 60 lignes » en Épuré, en Classique, en
  Compact ? (L'ordinateur de travail en compte 7, 7 et 6.)
- [ ] 8. En Compact : le détail gris est-il sur la même ligne que la
  désignation quand il y a la place ? Se lit-il bien ? Sur un de vos
  brouillons dont une désignation fait une douzaine de mots ou plus (les
  exemples ne le montrent pas), le dernier mot descend-il avec le détail ?
  (C'est PAGE-1.)
- [ ] 9. Dans l'une des trois, une ligne est-elle coupée entre deux pages,
  ou les titres des colonnes seuls en bas d'une page ?
- [ ] 10. Revenez à « Épuré » : même nombre de pages qu'au début ?
- [ ] 11. « Exemple : 60 lignes » → « Détails de la fabrication » : les huit
  codes sont-ils E1 `eca09b1c`, E5 `329616fc`, E60 `3c820a3c`, Eu
  `57b90ad1`, En `eb09f397`, **Ec `8d46d808`** (depuis M1 bis ; c'était
  `80c2204b` avant), **Ek `b93f90c3`**, tampon `04bea5c4` ? (Ec et Ek sont
  nouveaux : jamais vus sur un iPhone. Égaux, ils diraient que votre
  téléphone compose le texte des pages « Classique » et « Compact »
  exactement comme l'ordinateur — pas leur mise en page, que seule votre
  réponse aux autres questions dit.)
- [ ] 12. Sur un vrai brouillon, en Classique : ressemble-t-il à vos anciens
  devis ? Qu'y manque-t-il ? (La réponse prépare M2 : le logo au centre.)

Facultatif

- [ ] 13. Si votre iPhone a le texte agrandi : la rangée du haut reste-t-elle
  lisible ?
- [ ] 14. Sur « Exemple : 60 lignes », choisissez Classique, fermez pendant
  l'attente, rouvrez : un message ? Combien de temps ?
- [ ] 15. Si un de vos brouillons a une très longue désignation : en
  Classique, est-elle coupée entre deux pages ? (C'est PAGE-2.)

M1 bis — les colonnes ajustées au devis (depuis le 02/12)

- [ ] 16. Les cinq exemples de « Mes devis », en « Classique » : les
  colonnes de chiffres sont-elles plus étroites, la désignation plus large ?
  Un montant est-il coupé, ou touche-t-il un trait ? Les traits restent-ils
  droits d'une rangée à l'autre ? (L'ordinateur de travail donne, en mm,
  Quantité · Prix · TVA · Total : « 1 ligne » 16 · 19 · 10 · 22, « 5 postes »
  16 · 19 · 10 · 26, « 60 lignes » 25 · 19 · 10 · 26, « tout urgent »
  16 · 19 · 10 · 19, « bâtiment neuf » 16 · 22 · 10 · 22 ; avant, 26 · 33 ·
  14 · 33 partout.)
- [ ] 17. « Exemple : 60 lignes » → « Détails de la fabrication » : **Ec
  vaut-il `8d46d808` ?** Égal, il dit que votre téléphone calcule les
  largeurs comme l'ordinateur — pas la mise en page, que seuls vos yeux
  jugent.
- [ ] 18. Un brouillon d'ESSAI, à supprimer ensuite : une ligne de
  99 999,999 forfaits à 0,01 €, une ligne d'1 forfait à 1 200 000,00 € HT, et
  une option d'1 forfait à 150 000,00 € HT. En « Classique », les colonnes
  montent au plus large (29 · 30 · 10 · 34 mm, calculé par la règle). Une
  case touche-t-elle sa voisine ? Un trait est-il cassé ? Un montant est-il
  coupé ? C'est le seul essai qui montre comment votre iPhone dessine la
  police — rien ici ne le mesure.

À savoir avant l'essai : « Classique » en franchise (sans colonne TVA) ne se
verra pas sur votre iPhone, puisque votre entreprise et les exemples sont au
régime réel ; seul l'ordinateur la montre. Et les textes de l'écran (§6.2 du
cahier archivé, `docs/CAHIER-LOT-MODELES-M1.md`) vous sont à montrer.

**(c) Ce qui reste, mineur** — trouvé par la relecture, par les épreuves de
la référence, ou noté par le cahier, chacun avec sa mesure ; rien n'est faux
à l'écran ni sur la page. Les écarts en octets ci-dessous sont des mesures
du paquet (le fichier `.hbc`), chacune faite dans une seule copie : ils ne
s'additionnent pas, et un autre changement peut les déplacer de plusieurs
kilo-octets (TECHNIQUE-1).

- [ ] **ECRAN-2 — après un choix de présentation, le focus (là où se
  trouve le curseur de VoiceOver) revient au corps de la page, au
  navigateur** (aussi en touchant la présentation déjà choisie, et sur
  « Réessayer », qui existait avant M1). Le poser sur la cible
  « Présentation » a coûté +686 octets, mesuré, avec une fonction que React
  Native 0.86 dit dépréciée (il faudrait écrire
  `sendAccessibilityEvent(…, 'focus')`) ; cette correction ne couvrait ni
  la présentation déjà choisie ni « Réessayer », et cassait six formes
  figées des contrôles. Elle ne se
  vérifie pas au navigateur : attendre la question 3, puis traiter les trois
  cas ensemble.
- [ ] **ECRAN-3 — un refus dans une autre présentation ne dit ni laquelle,
  ni comment revenir** (voulu par le cahier, E11) ; fermer puis rouvrir
  rend « Épuré », avec jusqu'à 30 s d'« Un aperçu précédent se termine
  encore… » après un délai dépassé (mesuré : 25 s). La phrase coûterait
  +327 octets et devra, en M2, nommer la présentation de départ, jamais
  « Épuré » écrit en dur.
- [ ] **ECRAN-4 — le groupe des trois choix n'a pas de nom pour un lecteur
  d'écran, au navigateur** ; aucun effet sur l'iPhone. Un nom
  « Présentation » coûte +18 octets, avec une garde à ajouter à G.6.
- [ ] **E19 — fermer pendant une fabrication, puis rouvrir**, fait attendre
  « Un aperçu précédent se termine encore… » jusqu'à 30 s, puis refuser,
  alors que le délai doux est de 60 s (lu, pas mesuré ; un reste de 2c-1,
  voir « 2.1 — Un rendu arrivé entre 60 et 90 s est encore effacé » plus
  haut ; la question 14).
- [x] **TECHNIQUE-2 — les empreintes de contrôle d'Opus Dev
  (`empreintesDeControle`) partent dans le paquet publié** (depuis 2c-1 ;
  M1 les a agrandies avec Ec et Ek). Gain réel d'environ 1,4 Ko de
  JavaScript : les déplacer dans un fichier chargé dans la branche
  `if (__DEV__) { … }`, avec I.1 et H.4 à suivre. « Exemple : bâtiment
  neuf », « Détails de la fabrication » et `changerPresentationExemple`
  sont aussi encore dans le paquet publié. Avec M2 ou après.
  **Fait le 05/12/2026 (étape 0 bis de M2)** : le calcul vit dans
  `src/lib/empreintes-apercu.js`, déplacé tel quel, chargé par un `require`
  DANS la branche `if (__DEV__) { … }` d'`empreintesDuTelephone` ; H.4
  l'exige (la forme, et que ses trois noms ne soient définis que là), I.1,
  `verifier-etats`, `verifier-devis` et `verifier-imports` le relisent, et
  `lire-exports` vérifie ses deux marques (deux listes de paires écrites en
  une chaîne, des données du calcul) : absentes du `.hbc` publié, présentes
  dans le paquet de développement. Les huit empreintes n'ont pas bougé (H.6,
  en dur). **Mesuré dans le dépôt** : le `.hbc` iOS passe de 8 073 032 à
  8 069 035 octets (−3 997) ; celui d'Android, lui, GROSSIT de 5 785 —
  la taille n'est pas additive (TECHNIQUE-1), et seul celui d'iOS a un
  plafond. **Restent dans le paquet publié, exprès** : les neuf textes
  d'Opus Dev de `TEXTES_DE_L_ECRAN` (« Exemple : … », « Détails de la
  fabrication »…), et `ouvrirExemple`, `changerPresentationExemple`.
  Mesuré : vider ces neuf textes fait GROSSIR le `.hbc` iOS de 214 octets
  (le bruit d'Hermes) — aucun gain à attendre, alors que les sortir
  demanderait de couper l'oracle d'H.2 et trois formes figées ENTIÈRES
  d'H.4. Les deux fonctions, gardées par `if (!(__DEV__ && …)) return;`,
  n'ont pas été mesurées.
- [ ] **TECHNIQUE-3 — une séance née d'un choix de présentation (celle qui
  en remplace une autre) garde, une fois arrêtée, la lecture du devis en
  mémoire** (au pire deux lectures : la saisie la tient par sa référence et
  par son état). Une ligne, `lecture = null;` dans `arreter()`, la libère
  (mesuré : +18 octets, les 60 contrôles verts) ;
  ne PAS toucher `fermerCarte` (H.3 rougirait). Le commentaire de la séance
  et le cahier (§6.1) disent la lecture « relâchée » : c'est faux pour une
  séance qui en remplace une autre.
- [x] **TECHNIQUE-4 — les trois styles d'`Option` sont écrits deux fois**
  (`ui.js` et `FicheEmetteur.js`, gardés égaux par un contrôle) :
  `FicheEmetteur` peut lire ceux d'`ui.js` (mesuré : −144 octets), et la
  comparaison des copies dans `verifier-emetteur` se REMPLACE alors par
  « `FicheEmetteur` lit les trois styles d'`ui.js` et n'en définit aucun »
  (la retirer laisserait la règle sans garde) ; un objet étalé ferait au
  contraire grossir le paquet (+413 à +565).
  **Fait le 05/12/2026 (étape 0 bis de M2)** : la feuille de `FicheEmetteur`
  écrit `optionTexte: uiStyles.optionTexte` (et les deux autres) — les MÊMES
  objets que ceux d'`ui.js`, aucun texte d'écran ni aucune mise en page ne
  change, les `s.optionAide` du fichier restent tels quels ; et
  `verifier-emetteur` exige désormais ces trois lignes exactement, une seule
  écriture de chaque clé, l'import d'`uiStyles` depuis `./ui`, aucun
  étalement, et qu'`ui.js` définisse toujours les trois. **Mesuré dans le
  dépôt** : −143 octets sur le `.hbc` iOS (8 069 035 → 8 068 892), −144 sur
  Android.
- [ ] **CONTROLES-3 — les marqueurs d'une ligne ne sont jugés que par des
  empreintes.** Une vérification de structure dans C.12 est mesurée verte,
  et voit les cinq sabotages. La référence étendue ferme le passage par une
  version montée suivie de `--figer` (mesuré sur 278 cas, avant les deux
  cas de la relecture) ; elle ne couvre pas une page avec logo (M2), une
  page hors des cas de B.15, ni une référence refaite par décision : c'est
  là que la vérification de structure garde son intérêt.
- [ ] **CONTROLES-5 — C.11 n'a pas de borne HAUTE sur les retraits, les
  marges et les tailles** : un retrait de 300 mm sortirait les montants des
  lignes hors de la page ; il n'est vu que par B.15 et H.6 (H.6 seul après
  une version montée et `--figer`). Une borne (5 mm, 12 pt) est mesurée ;
  mieux, une propriété géométrique (au moins 45 mm pour la désignation au
  régime réel). Le §3.4 du cahier archivé écrit « ≥ 0 » sans maximum.
- [ ] **CONTROLES-7 — l'état d'une `Option` est cherché présent, pas sur la
  cible « radio »** (G.6 de `verifier-apercu`, ajouté par M1, et
  `verifier-emetteur`, depuis avant M1 ; seul `mesure-apercu` le voit).
  La forme éprouvée : un seul élément de rôle radio, le `Pressable`
  racine, qui porte les deux attributs ; la même pour `Interrupteur`.
- [ ] **La limite de CONTROLES-4** : un échange du montant HT et de la TVA
  fait dans la COMPOSITION (`rangeesImprimees`) n'est vu ni par la
  vérification nouvelle de C.9, ni par B.9 (lu, non mesuré).
- [ ] **Une case vide de « Classique » n'est jamais composée** : `caseDe`
  (`devis-html.js`) émet une case vide pour une valeur absente, mais aucune
  ne lui est jamais passée (0 sur 4 351 appels, mesuré par l'épreuve des
  pages de la référence, sabotage X2), et la base ne peut pas en produire
  (lu). Son rendu peut donc changer, par exemple en `&#8203;`, sans
  qu'aucun contrôle rougisse, alors que le commentaire de `caseDe` promet
  ce cas. La tenir par un document fabriqué à la main dans une vérification
  de C, ou retirer la branche et son commentaire.
- [ ] **La contre-épreuve de C.11 cherche le texte exact `font-size: 9pt`**
  du titre de zone de « Compact » (relevé par l'épreuve de la référence).
  Si M2 change ce texte, elle rougit (« motif introuvable », ou un sabotage
  devenu sans effet) : sans danger, mais il faudra la mettre à jour dans le
  même changement, en le disant.
- [ ] **A.6 écrit en dur les trois versions** (instantané 2, composition 4,
  gabarit 3 — **4 depuis M1 bis**) : M2, qui les montera (le gabarit de 4
  à 5), doit le changer en le disant. Et la
  phrase du dépliant dit « l’aperçu s’ouvre toujours en « Épuré » » : M2,
  qui gardera votre choix, la changera, avec sa copie dans le contrôle H.2
  et la règle de ce contrôle qui refuse aujourd'hui « Mon entreprise » et
  « logo » dans ces textes.
- [ ] **La note « +421 octets »** de `scripts/lire-exports.mjs` (vers la
  l. 307) vient de M0 et ne vaut pas : l'effet d'une copie en lien
  symbolique va de −490/−491 à +1 015/+1 017 octets selon l'arbre et le
  dossier (TECHNIQUE-1).
- [ ] **Les sabotages des vérifications ajoutées par M1 elles-mêmes** (par
  exemple l'oracle de C.2 neutralisé en même temps que ce qu'il garde) n'ont
  pas été joués : la même famille que C14 et C16 de 2c-2.
- [ ] **`--figer-reference` rend le code 1 même quand il a écrit** (seule sa
  ligne « ✎ … écrit » le dit), et le diff de la référence change chacune de
  ses lignes quand une présentation s'ajoute ou qu'une page change sur tous
  les cas : il ne dit pas à l'œil QUELLE présentation a changé (un script
  le dit). Relevé par la première épreuve de la référence. La seconde
  (sur `e282f1b`) le précise : après la suppression du fichier (le seul
  chemin pour refaire une page changée), une décision sur « Compact » seul
  et une décision qui toucherait AUSSI « Épuré » changent les mêmes 280
  lignes ; seuls H.6 (les cinq exemples) et une comparaison valeur par
  valeur les distinguent. Une piste, non essayée : que `--figer-reference`
  relise la référence du dernier commit et compte, présentation par
  présentation, les empreintes changées.
- [ ] **Pour remettre une copie de travail à zéro**, `git clean -fd -e
  node_modules` : un lien symbolique `node_modules` n'est pas ignoré par le
  `.gitignore` (qui ignore le dossier), et `git clean -fd` tout court
  l'efface. Une note de méthode, pour qui joue un banc (relevé par les deux
  épreuves de la référence).

Les quatre points que le cahier demandait d'écrire ici (§9, étape 4) le
sont : le libellé de l'acompte resté noir (P5, c'est PAGE-3) ; la ligne de
Classique trop longue (P8, c'est PAGE-2) ; les titres des colonnes répétés
en haut de chaque page (Q1 c, une étape à part, après M1) ; fermer pendant
une fabrication (E19, ci-dessus).

Et dans la liste de M0, plus haut : C.10 ne lit plus seulement le premier
`<style>` — il refuse une page qui en porte plus d'un (`7ddbc53`) ; et
« la lisibilité du droit hors des nombres » reste ouverte, pour les trois
présentations : le droit vit dans les règles communes, que C.11 ne juge pas
par propriété. La carte de C.11 empêche seulement « Classique » et
« Compact » de toucher les classes du droit, ou d'ajouter une couleur, un
interligne, un espacement de lettres ou un `white-space` ; et, d'ici là, la
référence (C.11 a) refuse toute page changée sans décision. Et, à part,
`bfdd854` : `ws` (un avis « haute » neuf, le 01/12 au soir) rejoint les
outils de `verifier-dependances`, mesuré absent du paquet iOS ; rien à
faire.

**(c bis) M1 bis — « Classique » aux colonnes ajustées au devis (02/12/2026)**

> **Ce que M1 bis a fait** (la section « « Classique » aux colonnes ajustées
> au devis — M1 bis » de CLAUDE.md dit tout) : dans « Classique », les
> colonnes Quantité, Prix unitaire, TVA et Total ne sont plus fixes. Chaque
> devis prend, colonne par colonne, la plus petite des largeurs prévues qui
> tient tous ses chiffres ; la désignation prend le reste — sur les cinq
> exemples, elle passe de 51,7 mm à 77,6 à 93,8 mm (mesuré sous Chromium, à
> la largeur que votre iPhone met en page). « Épuré » et « Compact » ne
> changent pas d'un caractère. Au passage, une quantité absurde mais
> permise, « 99 999,999 forfaits », DÉBORDAIT de sa colonne depuis M1 :
> corrigé. Aucune migration, aucune reconstruction : `git pull`, puis
> `npx expo start -c`. **Rien de M1 bis n'a été vu sur votre iPhone** : les
> questions 16 à 18 du (b).

- [x] Votre décision du 02/12 : **« Ajustées au devis (Recommandé) »**.
- [x] Construit le 02/12 : `70a7344` (les colonnes, leurs contrôles, la
  référence refaite), `f893ee8` (la référence atteint chaque largeur
  prévue), `812c4cf` (trois trous du banc final fermés). Pas encore envoyé
  au moment où ces lignes sont écrites.

**Trois choses faites sans vous, à vous dire** (pas à vous demander) :

- le total d'une **option** reste sur **deux lignes** (« 240,00 € HT, soit /
  264,00 € TTC »), comme en M1 : la colonne Total monte à 26 mm dès qu'il y a
  une option, 30 mm dès 1 000 € HT, 34 mm dès 100 000 € HT. Sur trois lignes,
  la désignation gagnerait 4 mm, mais un devis à 40 options prendrait une
  page de plus (mesuré sur des colonnes fixes) ;
- **le « filet »** : si, sur votre iPhone, un texte s'imprimait plus large
  que le calcul, sa case s'élargirait sur sa ligne au lieu de déborder sur la
  voisine. Avec le calcul, il ne joue pas (mesuré sur ordinateur : sous
  Chromium, aucune ligne décalée ; sous WebKit, le moteur de l'iPhone, trois
  lignes sur 488 décalées d'1/16 de pixel, invisible) ;
- **deux devis n'ont plus forcément les mêmes largeurs de colonnes** (le prix
  à 19 mm sur « 60 lignes », à 26 mm sur un devis de gros œuvre à
  150 000 €) ; dans un même devis, tout reste aligné.

**Ce qui reste, mineur** — la relecture unique de M1 bis, un contradicteur
par constat : 7 constats, tous mineurs, aucun corrigé. Leurs noms
(PAGE-1, TECHNIQUE-1…) sont ceux de CETTE relecture : ce ne sont pas
PAGE-1 et TECHNIQUE-1 de M1, plus haut.

- [ ] **PAGE-1 de M1 bis — au pire, la désignation est un peu plus étroite
  qu'en M1.** Avec une quantité de 7 chiffres en forfaits (ou 8 en jours), un
  prix d'au moins 1 million d'euros HT, une option d'au moins 100 000 € HT ET
  une ligne sans TVA, les colonnes font 29 · 30 · 14 · 34 mm, et la
  désignation 50,65 mm, 1,06 de moins qu'en M1 ; avec de longues
  désignations, un tel devis prend une ou deux pages de plus (MESURÉ sous
  Chromium par la contradiction ; sous WebKit, 0,01 mm d'écart au plus).
  Mais une ligne sans TVA au régime réel empêche de remettre le devis
  (`devis_taux_sans_tva`) : sur un devis remissible, les colonnes font au
  plus 29 · 30 · 10 · 34 = 103 mm (106 en M1), la désignation 54,89 mm
  (51,71 en M1), et le nombre de pages ne bouge pas. **Rien à changer** ;
  borner la somme des colonnes à 106 mm serait une décision à vous, et
  demanderait de monter `VERSION_GABARIT`. La recommandation avait écrit
  « ≈ aujourd'hui » pour ce cas, et la relecture « 99 mm » pour le devis
  remissible : les deux étaient faux.
- [ ] **TECHNIQUE-1 de M1 bis — le message d'un refus diffère en
  « Classique ».** Un total qui n'est pas une chaîne y lève « une case n’est
  pas une chaîne », au lieu de « un total n’est pas une chaîne » (MESURÉ ;
  avant M1 bis, les trois présentations disaient « un total »). Rien de faux
  ne s'affiche : la composition rend toujours une chaîne (lu). La correction :
  passer le libellé à `prendre` dans `largeursDeClassique`
  (`src/lib/devis-html.js`).
- [ ] **TECHNIQUE-2 de M1 bis — un nombre du commentaire** : le commentaire
  « CLASSIQUE » de `devis-html.js` donne 27,96 mm pour « 99 999,999
  forfaits » ; c'est la mesure de Chromium, crénage compris. La règle, elle,
  calcule 28,17 mm (19 238 unités, MESURÉ). Écrire les deux. Le palier de
  29 mm tient dans les deux cas.
- [x] **CONTROLES-1 de M1 bis — les lignes « fourniture non comprise » ou
  « réparation urgente » ne sont dans aucun contrôle des largeurs.** Ni
  l'oracle (C.11.8 : ses porteurs sont le poste, le poste offert, l'option,
  l'option offerte) ni le balayage de `mesure-apercu` n'ont de ligne à
  précisions. Une règle qui saute ces lignes passe TOUT (MESURÉ :
  `verifier-apercu` code 0, `npm run verifier` 60 sur 60, `mesure-apercu`
  366 justes, 0 en échec), et décale les traits de ces lignes jusqu'à 12 mm
  sous leur titre (11,96 sous Chromium, 12,04 sous WebKit), sans rien faire
  déborder : le filet élargit la case. La correction, mesurée : trois
  porteurs de plus (un poste « fourniture non comprise » et « réparation
  urgente », une option « fourniture non comprise ») ; sous ce sabotage,
  C.11.8 rougit (584 fautes), sans lui il reste vert. Et des lignes à
  précisions dans le balayage de `mesure-apercu`.
  **Fait le 05/12/2026, à l'étape 0 de M2 (`b9d6933`).** L'oracle a les
  trois porteurs (3 077 pages au lieu de 1 737) ; le TOTAL a aussi les
  siens (un poste, un poste à précisions, un poste après une zone et une
  pièce ; une option et une option à précisions), parce qu'une colonne
  Total seule qui sautait les postes à précisions passait encore avec les
  trois porteurs de la relecture (MESURÉ : code 0) ; « les porteurs vus »
  lit le genre de chaque ligne dans le document et exige les sept. Le
  balayage de `mesure-apercu` donne à chaque page une jumelle à précisions,
  retenue à part (824 pages composées, 86 mesurées). Mesuré dans un clone,
  avant puis après : la règle qui saute les postes à précisions —
  `verifier-apercu` code 0, puis C.11.8 rouge (308 fautes) ; `mesure-apercu
  --sans-application` 366 justes et 0 en échec, puis le balayage rouge ;
  la colonne Total seule, code 0 puis C.11.8 rouge (16). (Le sabotage qui
  saute TOUTES les lignes à précisions est vu depuis M1 bis par le cas
  « deux options, fourniture non comprise » du corpus : la relecture ne
  l'avait pas joué sous cette forme.) Aucune page ne change.
- [x] **CONTROLES-2 de M1 bis — les lignes rangées après une zone ou une
  pièce ne sont vues que par Ec.** Une règle qui ne lit que les lignes
  d'avant la première zone fait rougir H.6 seul ; une fois Ec recopiée (le
  geste qu'une étape future fera), tout repasse au vert (MESURÉ). Effet :
  des traits décalés de 7,98 et 3,99 mm, rien ne déborde. La correction,
  mesurée : un porteur « poste après une zone et une pièce » (292 fautes
  sous ce sabotage). **À faire avant M2** : M2 recopiera Ec si la page
  « Classique » des exemples change (déduit).
  **Fait le 05/12/2026, à l'étape 0 de M2 (`b9d6933`)**, avec CONTROLES-1.
  Mesuré dans un clone : la règle qui ne lit que les lignes d'avant la
  première zone — avant, H.6 seul, et `verifier-apercu` code 0 une fois Ec
  recopiée (`c43441ca`) ; après, C.11.8 rouge dans les deux formes (292
  fautes avec les trois porteurs de la relecture, comme mesuré par elle ;
  308 avec ceux du total). La même règle sur la seule colonne Total : code
  0, puis C.11.8 rouge (16).
- [x] **Fait à l'étape 0 de 2c-3b (`11630d1`, 10/12/2026), et plus large que
  ce qui suit** : B.15 range `gabarit_code`, l'empreinte SHA-256 de la suite
  des JETONS de TOUT `src/lib/devis-html.js` (lue par l'arbre syntaxique de
  TypeScript, sans les blancs ni les commentaires), pas seulement des
  fonctions de la règle ; et elle ne peut pas changer sans que
  `VERSION_GABARIT` monte (« un devis validé ne doit jamais changer de page
  sous le même numéro »). Sa référence est, depuis la relecture de l'étape
  0, la table `CODES_DU_GABARIT` écrite en dur dans le contrôle (CTL-1,
  « Après l'étape 2c-3b-0 ») : le fichier figé seul se régénérait. Le texte
  d'origine :
  **CONTROLES-3 de M1 bis — l'empreinte « colonnes » de B.15 couvre les
  DONNÉES de la règle (police, avances, paliers, marge), pas son CODE.** Le
  sabotage de CONTROLES-1 change les largeurs d'un vrai devis (le prix de
  24 à 19 mm) sous le même `VERSION_GABARIT` 4, et B.15 reste vert (MESURÉ).
  La correction : ranger aussi l'empreinte du code des fonctions de la
  règle (`unitesDe`, `tient`, `lignesDe`, `palierDe`, `largeursDeClassique`,
  `largeursValables`, `montantDeClassique`, `ajoutsDeClassique`), lu par
  l'arbre syntaxique et sans les commentaires, comme pour le tampon ; un
  simple remaniement demandera alors de monter `VERSION_GABARIT`. **Avant
  2c-3**, où un devis remis sera figé.
- [ ] **CONTROLES-4 de M1 bis — A.6 ne refuse pas les flottants**, alors que
  le commentaire du gabarit (« TOUT EN ENTIERS : ni flottant, ni arrondi
  (`verifier-apercu`, A.6) ») dit qu'il les refuse. Mesuré : `tient`
  réécrit en flottants, `verifier-apercu` rend 0. Aucune page ne change
  aujourd'hui : pour toute valeur de 0 à 1 000 000 unités et chacun des 12
  paliers, la forme entière et la forme flottante donnent le même
  résultat (MESURÉ ; l'écart le plus petit au seuil vaut 4,4 cent-millièmes
  de mm). La correction : soit corriger le commentaire et le libellé
  d'A.6, soit refuser, dans la partie des colonnes du gabarit, la division
  et tout nombre non entier hors des chaînes CSS, lus par l'arbre
  syntaxique.

**Ce qui reste ouvert, non vérifié** :

- [ ] **Rien sous CoreText, rien sur l'iPhone** : la marge de 0,15 mm est
  calculée, et mesurée sous le WebKit de Playwright sous Linux, où le texte
  est façonné autrement que sur l'iPhone ; le balayage de `mesure-apercu`
  tourne sous Chromium (l'espace à 550 unités, contre 576 sous WebKit), et
  la tolérance de 0,1 px qu'il faudrait sous WebKit n'y est pas exercée.
- [ ] **En franchise, trois largeurs prévues ne sont atteintes par aucune
  valeur** (le prix à 30 mm, le total à 30 et 34 mm : sans « HT », huit
  chiffres tiennent dans 26 mm). Elles sont notées, pas refusées
  (`PALIERS_HORS_DE_LA_FRANCHISE`) : si une forme nouvelle les atteignait,
  C.11.8 rougirait, et c'est voulu.
- [ ] **Une ligne « sans taux » au réel laisse la colonne TVA vide** : l'oracle
  l'attend vide. C'est une décision prise par la construction, à relire —
  la base ne produit pas une telle ligne (`devis_ligne_forme_check` exige un
  taux sur tout poste et toute option, lu), et l'oracle la marque « hors de
  la base ».
- [ ] **Les valeurs des 12 cas « par palier »** ont été choisies par une
  sonde qui se servait de `palierDe` du gabarit ; elles sont écrites en dur,
  et l'oracle, écrit à part, les juge sans faute. Que « la plus longue
  valeur » de chaque palier soit bien celle-là est déduit, pas prouvé sur
  toutes les valeurs (les chiffres tabulaires ont tous la même largeur).
- [ ] **Le banc final complet n'a pas été rejoué après `812c4cf`** (seulement
  les trois trous, leurs variantes et 14 sabotages des vérifications
  nouvelles) ; un oracle neutralisé EN MÊME TEMPS que le défaut qu'il garde
  n'a pas été joué (la même famille que C14 et C16 de 2c-2, et que les
  sabotages des vérifications de M1) ; les marges essayées par « la
  référence voit chaque décision » s'arrêtent à 1 mm ; et les formes
  « hors de la base » (sans unité, sans taux) n'y comptent pas — à remettre
  si la base acceptait un jour de telles lignes.
- [ ] **`mesure-apercu` et les exports n'ont pas été rejoués après
  `70a7344`** : `src/` n'a pas bougé depuis (`git diff` vide), et
  `mesure-apercu` ne lit ni le corpus de B.15 ni les formes de l'oracle. Le
  `.hbc` iOS reste donc à 8 073 033 octets, 54 700 sous le plafond (déduit
  pour les deux commits suivants).
- [ ] **La borne des avances tient par compensation** : la police a 45 paires
  de crénage positives (dont r+f, r+t et é+a, qui tombent dans
  « forfaits », « Offert », « linéaires ») ; sur toutes les valeurs
  possibles, le crénage net resserre ou ne fait rien (mesuré sous Chromium
  par la critique de la page). **Ajouter une unité, c'est ajouter ses
  caractères à `AVANCES`, lus dans la police, et revérifier cette
  compensation.**
- [ ] **Le goût, à juger sur votre iPhone** : des chiffres plus serrés contre
  le trait suivant, « Prix unitaire » à 1,4 mm de sa case, des colonnes qui
  changent d'un devis à l'autre, « 125,75 m / linéaires » sur deux lignes.
- [ ] **M2 en dépend** : son chemin du banc monte le gabarit de 4 à 5 (plus
  de 3 à 4), A.6 change encore, les 14 cas nouveaux entrent dans son
  corpus, et Ec changera si la page « Classique » des exemples bouge.
- [ ] **Une note de méthode** : le disque du conteneur s'est rempli pendant
  la relecture (`/` à 100 %, 78 Mo libres le 02/12 au soir, mesuré par
  `df`) ; la contradiction a travaillé dans `/dev/shm`. Un banc retire ses
  clones quand il a fini.

**(d) Une idée à vous, notée, PAS à construire maintenant : une adresse
e-mail Opus pour chaque artisan, gérée par son agent (01/12/2026).**

Vos mots, tels quels : « oui on créra une boite email ou chaque artisan aura
sont nom suivi de opus et pourras gerer tous ces email directement de opus
comme sa sont agent ia pourra meme gerer ces emaile et les envoyer
directement ». Puis, le même jour : « oui comme sa si l'agent a acces a ces
email directement il pourra avec l'accord de l'artisan lui lire ces email a
chaque receaption les classer leur preparer des email de reponce est classer
les pieces jointe facture etc il aura alor un rapport chaque fois qu'il le
demande ou regle dans ces parametre qui pourras lui dire tout sa a etais recu
voila ce qui a etais classer voila les reponce prevu est le client a juste a
accpter ou parler avc l'artisan pour savoir quoi faire ».

**Ce que ça change à une décision déjà prise** : le 25/11, « le devis part de
l'adresse ou du numéro de l'ARTISAN, jamais d'Opus ». L'idée garde l'esprit
(l'adresse est celle de l'artisan, à son nom), sur le domaine d'Opus. **2c-4
se construit d'abord avec la feuille de partage** (elle marche sans aucune
boîte) ; la boîte Opus viendra dans un lot à part, avec son cahier.

**Ce que l'agent ferait, AVEC L'ACCORD de l'artisan** (un réglage qu'il
allume) : lire chaque e-mail à son arrivée, le classer, préparer une
réponse, ranger les pièces jointes (factures, plans, photos…) ; et un
RAPPORT, à la demande ou à l'heure réglée : « voici ce qui est arrivé, ce
qui est classé, les réponses prêtes ». L'artisan accepte une réponse, la
corrige, ou en parle avec son agent. **Aucune réponse ne part sans son
accord** (la règle du récit du chantier, « l'agent écrit, l'artisan
publie », appliquée à l'envoi : l'agent écrit, l'artisan envoie).

**Ce que le cahier de ce lot devra trancher** (rien n'est décidé) :

- [ ] la forme de l'adresse : `dupont@opus-project.com`, ou sur un
  sous-domaine (`dupont@pro.opus-project.com`). Votre domaine portait, au
  relevé du 12/10/2026, les serveurs de courrier d'IONOS (`mx00.ionos.fr`,
  `mx01.ionos.fr`) : recevoir le courrier de centaines d'artisans ET garder
  vos propres boîtes chez IONOS ne se fait pas sur le même nom sans tout
  déménager — d'où le sous-domaine, à mesurer ;
- [ ] le service d'envoi et de réception (un prestataire de courrier, son
  prix par mois et par message : à chiffrer, rien n'est estimé ici) ;
- [ ] la réputation du domaine : un seul compte qui envoie du courrier
  indésirable fait classer le courrier de TOUS les artisans en indésirable ;
  il faut des limites, la gestion des retours en erreur, SPF, DKIM, DMARC ;
- [ ] l'agent : un envoi sans validation serait une permission (§4 du cahier
  des charges), réglable, née avec l'action qu'elle gouverne, avec le
  journal d'audit (section 38) ;
- [ ] la limite de l'agent : 60 appels par jour et par compte aujourd'hui.
  Lire CHAQUE e-mail la dépasserait vite : le coût et la limite sont à
  revoir, et à chiffrer ;
- [ ] ranger, jamais effacer : un e-mail mal classé doit se retrouver ;
  l'agent ne supprime rien, et le rapport dit ce qu'il n'a pas su classer ;
- [ ] où vont les pièces jointes : un espace privé, et le lien avec le carnet
  de clients (l'expéditeur reconnu par l'adresse de sa fiche) ; le futur
  « Dossier Travaux » de l'addendum QR (pas construit) en dépend ;
- [ ] le rapport réglé : une notification à l'heure choisie ;
- [ ] la page « Mon agent » dira ces capacités, avec « Depuis : … » (une
  action nouvelle a sa ligne, ou `verifier-agent` rougit) ;
- [ ] le droit : Opus hébergerait la correspondance de l'artisan avec ses
  clients (des données de TIERS) ; l'agent la lirait, et chaque e-mail
  passerait chez Anthropic ; l'accord de l'artisan, l'information de ses
  clients, le contrat de sous-traitance (déjà en attente), la politique de
  confidentialité, la durée de conservation, le secret des correspondances
  — au juriste ;
- [ ] l'artisan qui a déjà son adresse (ou son propre domaine) : la garder,
  au choix ;
- [ ] le jour où un compte part : ses courriers, son adresse (réservée pour
  toujours, ou rendue ?), et l'export de ses données.

**(e) La suite**

- [ ] **D'abord, l'essai sur votre iPhone** (les questions du (b)), puis vos
  décisions du (a). Le budget de poids (TECHNIQUE-1) est décidé le 02/12 :
  M2 peut commencer.
- [x] **M1 bis : les colonnes de « Classique » ajustées au devis** (votre
  critique du 02/12), construit le 02/12 : voir (c bis).
- [ ] **M2 : le choix enregistré et le logo.** Depuis M1 bis, M2 part du
  gabarit 4 et le monte à 5 (A.6 change encore) ; son cahier le prévoit déjà
  (« celui de départ + 1 »). Le choix de la présentation
  se fera une fois, dans « Mon entreprise » ; le logo s'envoie depuis la
  Photothèque ou Fichiers, en PNG ou JPEG, et se range dans un espace privé
  à part, `logos`. **Il y aura une migration**, et la fonction `compte`
  (celle qui efface les fichiers d'un compte supprimé) sera redéployée
  **AVANT votre `git pull`** : on vous dira quand. Aucune reconstruction de
  l'application. Le cahier de M2 dira aussi : la référence garde les trois
  présentations, et tout cas nouveau (ceux du logo compris) y entre par une
  décision visible ; A.6 et la contre-épreuve de C.11 se mettent à jour en
  le disant.
  **Le cahier de M2 est écrit (v1, critiques, v2, le 02/12) et vos quatre
  réponses sont données le 02/12 au soir**, toutes celles qu'il recommandait :
  - **le logo en « Compact » : à droite**, en haut, au-dessus de « DEVIS »,
    un peu plus petit qu'ailleurs. Vous avez demandé d'essayer aussi « au
    milieu » : mesuré sur l'ordinateur (largeur de l'iPhone, cinq exemples,
    trois logos), centré au-dessus de tout, l'exemple « 5 postes » passe de
    4 à 5 pages ; centré entre vos coordonnées et « DEVIS », le logo doit
    rester tout petit (24 mm de large au plus) et votre n° de TVA se coupe
    sur deux lignes. Vous avez gardé « à droite », la seule place qui
    n'ajoute aucune page ;
  - **une seule fois, en haut de la première page, à taille fixe** : au plus
    25 mm de haut en « Classique », 22 mm en « Épuré », 15 mm en
    « Compact » ; jamais agrandi s'il est petit ;
  - **deux phrases dans les conditions d'utilisation**, à faire relire par un
    juriste avant l'ouverture au public : votre logo reste le vôtre, vous
    autorisez Opus à le garder dans un espace privé et à le reproduire sur
    vos devis (leur aperçu et ceux que vous remettrez), aussi longtemps que
    ces devis sont conservés, et vous garantissez avoir le droit de
    l'utiliser ; et, dans « Ce qui est interdit » : enregistrer le logo d'une
    autre entreprise ou une marque sans en avoir le droit (le compte peut
    être fermé) ;
  - **le poids** : s'il reste moins de 15 000 octets sous l'alarme après M2
    (probable : M2 en prendrait de 45 000 à 60 000, estimé), on allège
    d'abord ce qui ne se voit pas, puis on sort de la version publiée ce qui
    ne sert qu'aux essais (le texte inventé du mode démonstration, d'autres
    outils d'Opus Dev), chaque morceau vérifié avant. L'alarme n'est PAS
    relevée.
    **L'étape 0 bis de M2 l'a fait le 05/12/2026, pour la première moitié**
    (ce qui ne se voit pas) : TECHNIQUE-2, TECHNIQUE-4, et `PAIRES` /
    `commeImprime` (TECH-2 de 2c-2). Mesuré dans le dépôt, avec `--clear` :
    le `.hbc` iOS passe de **8 073 032 à 8 064 994 octets (−8 038)**, la
    marge sous l'alarme de **54 701 à 62 739**. Rien ne change dans Opus
    Dev ni dans aucune page (C.11 a, B.15 et H.6 verts sans `--figer`).
    Le mode démonstration n'a PAS été touché : il ne se sort que si la marge
    tombe sous 15 000 octets pendant M2.

  **Avant de construire M2** : fermer CONTROLES-2 de M1 bis (voir (c bis)),
  pour que M2 ne puisse pas rendre la seule garde aveugle en recopiant Ec.
  **Fait le 05/12/2026 (`b9d6933`)**, avec CONTROLES-1.
- [ ] Puis 2c-3a, 2c-3b, 2c-4, 2c-5 (le numéro, la remise, l'envoi, la
  signature).
  > **Fait le 08/12/2026 pour 2c-3a** : la base calcule l'instantané d'un
  > devis, et l'aperçu le lit ; migration appliquée le 08/12 à 19 h 06
  > (heure de Paris). Voir « Après l'étape 2c-3a — ce qui reste
  > (08/12/2026) », plus bas. Restent 2c-3b, 2c-4 et 2c-5.
  > **24/12/2026** : 2c-3b faite le 21/12, essayée sur l'iPhone ; 2c-4
  > construite le 22-23/12, essayée sur la vraie base le 23/12, pas encore
  > sur l'iPhone. Reste 2c-5 — ranger les devis remis, et la version 2 ; la
  > signature du client viendra dans un lot à part (`docs/PLAN-DEVIS.md`
  > 10.35).
  > **27/12/2026** : 2c-4 essayée aussi sur l'iPhone (dix « oui » ; voir
  > « Après l'étape 2c-4b », (h)).
  > **29/12/2026** : 2c-5 se fait en trois. **2c-5a** (la réponse du client,
  > « Mes devis » en six cases) est construite, migrée et essayée sur la vraie
  > base le 28/12, pas encore sur l'iPhone ; **2c-5b** (« Faire une nouvelle
  > version ») se construit ; **2c-5c** (« Ce devis fait suite au devis
  > n° … », dans la page) viendra après (`docs/PLAN-DEVIS.md` 10.36, et
  > « Après l'étape 2c-5a », tout en bas).
  > **02/01/2027** : 2c-5b est construite, migrée et essayée sur la vraie base ;
  > l'essai de 2c-5a et 2c-5b sur votre iPhone, ensemble, est commencé ce jour-là
  > et arrêté à la question 2 (`docs/travail-2c-5/essai-iphone-2c-5.md`). Reste
  > 2c-5c (`docs/PLAN-DEVIS.md` 10.37, et « Après l'étape 2c-5b », tout en bas).

**Pas vérifié, à savoir** : M1 a été essayé en bloc sur votre iPhone le
02/12, mais rien en détail — ni la rangée au pouce, ni le dépliant, ni
VoiceOver, ni une seule page de « Classique » ou de « Compact » imprimée par
votre téléphone (les nombres de pages ci-dessus viennent de l'ordinateur de
travail, à titre indicatif) ; Ec (`8d46d808` depuis M1 bis) et Ek ne sont
vus sur aucun iPhone ; l'état « appuyé » des rangées `Option`, après leur déménagement
dans `ui.js`, n'a pas été comparé.

### Après M2 — ce qui reste (05/12/2026)

M2 (le choix de la présentation enregistré, et le logo) est construit, en
onze commits jusqu'à `8f7c55c` ; **la vraie base n'a PAS encore sa
migration**. La relecture adverse unique (quatre angles, chaque constat
contredit), le banc des sabotages et les mesures au navigateur ont rendu
leurs constats le 05/12 ; les corrections décidées sont faites (un défaut
du gabarit avec certains PNG, une erreur du sélecteur de photos qui ne
s'affichait pas, deux phrases des textes légaux, des trous de contrôle).
Ce qui suit n'est PAS corrigé, chacun avec sa mesure.

> **Depuis le 06/12/2026 au soir, la vraie base a sa migration**, et la
> fonction `compte` sa version 6, dans l'ordre de (a). L'essai avec des
> comptes jetables est fait (06-07/12 : 178 vérifications justes) ; la base
> est revenue à son état d'avant. **Vous pouvez faire `git pull`, puis
> `npx expo start -c`** : aucune reconstruction. Ce que l'essai a trouvé
> est ajouté plus bas, en (b) et (d) ; les questions pour votre iPhone sont
> en (g).

**(a) Avant de livrer : l'ordre, et il compte (BASE-M2-2)**

- [x] **D'abord la migration M2 sur la vraie base, puis la fonction
  `compte` redéployée et RELUE par son empreinte SHA-256 (`7c82ea19…83ad7`
  depuis le 05/12 : un commentaire y a changé), et SEULEMENT ENSUITE votre
  `git pull`.** Les messages des commits ne nomment que la migration
  (« NE PAS FAIRE git pull AVANT LA MIGRATION M2 ») : la fonction n'y est
  pas. Or si l'application nouvelle tourne avant la fonction nouvelle, un
  logo envoyé puis le compte supprimé laisse le fichier dans l'espace privé
  pour toujours, sans un mot (LU : le cahier v2 le dit lui-même, §2.7). Le
  feu vert ne se donne qu'après la relecture de la fonction. **À écrire
  aussi dans la section M2 de CLAUDE.md**, quand elle sera écrite.
  > **FAIT le 06/12/2026, dans cet ordre** : la migration
  > `m2_logo_et_presentation_des_devis` à 22 h 53 (heure de Paris), relevée
  > avant et après ; la fonction `compte` en version 6, relue identique au
  > dépôt par son SHA-256 ; l'essai avec des comptes jetables ; puis
  > seulement votre `git pull`. CLAUDE.md le dit (« La présentation
  > enregistrée et le logo de l'entreprise — M2 »).

**(b) La base et la fonction `compte`**

- [ ] **Le ménage d'un compte vide `logos/<identifiant du compte>`, alors
  que l'envoi accepte les dossiers de `mes_entreprises()`** (BASE-M2-3).
  Aujourd'hui `mes_entreprises()` rend exactement l'identifiant du compte :
  c'est le même dossier, rien ne fuit. Le jour où elle rendra autre chose
  (des accès de compagnons, c'est sa raison d'être), des logos seraient
  rangés là où `compte` ne lit pas : un ménage incomplet, sans erreur. À
  changer EN MÊME TEMPS que `mes_entreprises()` (LU ; aucun contrôle ne
  relie les deux).
- [ ] **Aucune borne au nombre de fichiers dans `logos`** (BASE-M2-5).
  Chaque envoi crée un nom neuf (horodaté) et aucune règle ne permet d'en
  retirer (D5) : un artisan qui change souvent de logo, ou un envoi
  abandonné, laisse un fichier (1 Mio au plus par l'application ; un client
  modifié peut en ranger de 2 Mio sans fin) jusqu'à la suppression du
  compte (MESURÉ sur PostgreSQL local). Même famille que `documents`. À
  traiter avec un quota par compte des espaces privés. Au-delà de 1 000
  fichiers dans un dossier, `compte` le DIT (« n’a pas pu être lu en
  entier ») au lieu de se taire.
- [ ] **La copie du stockage n'applique ni les types ni la taille de
  l'espace `logos`** (trouvé par l'essai réel, le 07/12). MESURÉ sur la
  vraie base : un compte copie un fichier de SON dossier `documents` vers
  SON dossier `logos` (`POST /storage/v1/object/copy`) ; le PDF y reste
  `application/pdf` (605 octets), et une image de 2 281 168 octets y entre,
  alors qu'un envoi direct de l'un et de l'autre est refusé (415, 413). Ce
  qui tient quand même : l'application n'appelle jamais la copie ; un compte
  ne peut pas copier le fichier d'un AUTRE (404, mesuré) ; la lecture du
  logo juge la taille et la signature, et l'aperçu se fait alors sans logo
  (A9, mesuré) ; la fonction `compte` emporte ces copies (mesuré : 6
  fichiers retirés, les deux copies comprises). C'est donc une règle de
  l'espace qu'un client modifié contourne, pas une fuite. **Avant 2c-3,
  qui figera un devis avec son logo** : décider s'il faut fermer la copie
  vers `logos` (une règle du stockage, donc une migration), ou relire le
  type et la taille du fichier au moment de figer. Même famille que
  BASE-M2-5 (aucune borne au nombre de fichiers).
- [ ] **La phrase du refus de type (R5) dit « ce n’est pas un PNG ou un
  JPEG », alors que le stockage ne juge que le type ANNONCÉ** (BASE-M2-6).
  Aujourd'hui l'application annonce toujours le bon type : le cas est
  hypothétique (LU). À relire avec le texte EXACT de ce refus (le 415), à
  relever pendant l'essai sur la vraie base ; proposée : « le stockage
  d’Opus a refusé le type annoncé pour ce fichier (il n’accepte que PNG et
  JPEG) ». **Relevé le 06/12** : la réponse est HTTP 400, avec pour corps
  `{"statusCode":"415","error":"invalid_mime_type","message":"mime type
  application/pdf is not supported"}` — le type ANNONCÉ, nommé tel quel ; et
  un PDF annoncé `image/png` est ACCEPTÉ. La phrase proposée est donc la
  juste.

**(c) La page du devis**

- [x] **Sur le papier de l'iPhone, le logo sort à 26,7 / 23,5 / 16 mm de
  haut, pas à 25 / 22 / 15 mm** (PAGE-M2-2, CTL-3). Les tailles décidées le
  02/12 sont écrites en millimètres du gabarit, et l'iPhone imprime tout,
  texte compris, 6,7 % plus grand (D30 de 2c-1). MESURÉ sur un PDF fait par
  Chromium à l'échelle de l'iPhone, avec le logo de démonstration
  (480 × 180) : 71,3 × 26,7 mm en « Classique », 62,5 × 23,5 mm en
  « Épuré » (plus large aussi que les 60 mm), 42,6 × 16,1 mm en
  « Compact ». Rien n'est cassé : toute la page grandit de même. **À vous
  dire, et à vous de décider** : garder, ou écrire 23,4 / 20,6 / 14,1 mm
  pour obtenir 25 / 22 / 15 mm sur le papier (une décision visible : la
  seconde référence des pages changerait).
  > **Décidé le 06/12/2026 : « Garder ainsi (Recommandé) ».** Rien ne
  > change : le logo grandit comme tout le reste de la page.
- [ ] **En « Épuré », le logo pousse vos coordonnées de 26,7 mm vers le
  bas, et « DEVIS » reste en haut à droite** : l'en-tête est nettement
  déséquilibré (MESURÉ au navigateur ; le bas de l'en-tête passe de
  49,4 mm à 76,0 mm du haut du contenu). C'est voulu par vos réponses Q1 et
  Q2, et c'est ce qui coûte une page de plus à « 60 lignes » avec un logo :
  7 → 8 pages (Chromium à l'échelle de l'iPhone, indicatif). « Classique »
  et « Compact » ne prennent aucune page de plus.
- [ ] **En « Compact », le dessin du logo de démonstration s'arrête environ
  5 px avant le bord droit de « DEVIS »** (MESURÉ au navigateur). La boîte
  de l'image est collée au bord : l'écart vient d'une marge transparente
  du PNG de démonstration, pas du gabarit. Vous pourriez le lire comme un
  mauvais alignement ; votre vrai logo, s'il n'a pas de marge, n'en aura
  pas.
- [ ] **Un JPEG dont les métadonnées dépassent 1 Mio avant l'image est
  refusé « n’a pas pu être lu comme une image » (R3)** (PAGE-M2-4). MESURÉ
  sur les fonctions : un JPEG de 400 × 100 précédé de 17 blocs de
  métadonnées de 64 Ko. La préparation ne lit que le premier Mio. Cas réel
  mais rare (un logo exporté de Photoshop avec beaucoup d'historique) ; on
  le contourne en réenregistrant le fichier. À corriger en lisant plus
  loin, ou en redessinant puis mesurant comme pour une photo HEIC.
- [ ] **Un logo dont l'en-tête est valable mais le corps cassé est compté
  « présent »** (PAGE-M2-5) : la page ne montre rien, et l'écran ne
  l'explique pas (MESURÉ au navigateur : les 33 premiers octets d'un PNG,
  puis rien ; ce que font l'iPhone et `expo-print` n'est pas établi). Ne
  vient que d'un fichier fabriqué : la préparation redessine toujours.
  **Pour 2c-3, avant de figer un devis** : vérifier que l'image se décode,
  ou exiger la fin d'un PNG (IEND) ou d'un JPEG (EOI).
- [ ] **Le logo est relu trois fois à chaque composition** (PAGE-M2-6),
  refaite à chaque essai d'une autre présentation : 79 à 96 ms sous `node`
  pour un PNG de 2 Mio, contre 1 ms sans logo (MESURÉ) ; sous Hermes, pas
  mesuré. À mesurer sur l'iPhone avec un logo de 1 à 2 Mio avant de
  calculer ses faits une seule fois.

**(d) L'écran**

- [ ] **Le cadre de « Mon entreprise » AGRANDIT un petit logo, que la page
  n'agrandit jamais** (PAGE-M2-3, ECR-3). Le cadre dit « Votre logo
  s’imprimera à peu près ainsi », et remplit sa boîte (`contain` agrandit).
  CALCULÉ et MESURÉ : un logo de 100 × 40 px s'imprime à 28 × 11 mm, et le
  cadre le montre à 55 × 22 mm en « Épuré » (× 1,95), 62,5 × 25 mm en
  « Classique » (× 2,21) ; un PNG de 50 × 20 px s'imprime à 13,2 × 5,3 mm
  dans les trois. À partir d'environ 200 à 230 px de large, aucun écart.
  L'avis « petit » s'affiche déjà (sous 600 px), et l'aperçu du devis
  montre la vraie taille. À corriger : dessiner l'image à sa taille
  imprimée dans le cadre, ou le dire sous le cadre.
- [ ] **Des textes hors de la constante, et une constante morte** (ECR-6).
  « Confirmer le retrait » et son étiquette VoiceOver sont écrits en dur
  dans `FichePresentation.js` : aucun contrôle ne les compare mot pour mot.
  `TEXTES_DE_LA_PRESENTATION.occupe` n'est lu nulle part, et
  `MonEntreprise` garde sa propre copie de la même phrase (LU).
- [ ] **Deux petits défauts de texte** (ECR-7) : « touchez « Enregistrer » »
  (T28, T32) quand le bouton s'appelle « Enregistrer la présentation » ; et
  une majuscule après deux-points dans l'étiquette VoiceOver des portes
  (« Photothèque : Une image… »). Le refus anglais du stockage au-delà de
  2 Mio, lui, est traduit depuis le 05/12 (BASE-M2-1).
- [ ] **La phrase du refus de la RLS peut commencer par une minuscule**
  (vu par le contrôle de l'essai réel, le 07/12) : « la base a refusé
  l’enregistrement : vous n’avez pas le … » quand rien ne la précède
  (`messageClair`, `src/lib/erreurs.js`, le `${sujet}` vide). Vieux de
  bien avant M2 ; trois caractères à changer, avec son contrôle.
- [ ] **Un logo envoyé mais jamais enregistré** (ECR-5, suite). Les textes
  légaux le disent depuis le 05/12 (« ou envoyé sans être enregistré »),
  mais l'écran, non : après « Ne pas garder cette image », ou après une
  issue inconnue de l'envoi (le serveur a reçu, la réponse s'est perdue :
  la phrase dit « n’a pas pu être envoyé », peut-être à tort pour le
  fichier), le fichier reste et l'appui suivant en renvoie un autre
  (MESURÉ sur le réducteur). Facultatif : une ligne sous « Ne pas garder
  cette image » ; et un jour, un ménage des logos non référencés avant la
  suppression du compte.

**(e) Les textes**

- [ ] **Le PDF de l'aperçu contient les données de vos clients** (nom,
  adresse du chantier, prix). Il existe depuis 2c-1 (27/11), et « Cookies
  et traceurs » n'en parlait pas. Depuis le 05/12, elle dit qu'il est
  fabriqué dans le dossier temporaire de l'application et effacé ; elle ne
  dit pas ce qu'il contient. À relire avec le juriste, avec le reste des
  textes.

**(f) Les contrôles**

- [ ] **Pour 2c-3a : une colonne apprise par `rowToDevis`, ou un motif
  ajouté à `emetteur_incomplet()`, change les données de B.15 sur les 237
  cas de `cas-remise.json`.** Depuis le 05/12 (CTL-1), la porte est écrite :
  une colonne qui arrive VIDE (`null` ou `[]`) s'inscrit au registre
  `AJOUTS_VIDES_DES_CAS_REMISE` de `verifier-apercu` ; des données qui
  changent pour de bon font un cas NOUVEAU. **On ne renomme ni ne supprime
  jamais la référence des pages pour en sortir**, et monter une version n'y
  fait rien.
  > **Fait le 08/12/2026 (2c-3a)** : la porte n'a pas servi — `rowToDevis`
  > n'a appris aucune colonne, `schema.sql` n'a gagné qu'une fonction
  > (`instantane_du_devis`), et B.15 comme les deux références des pages
  > n'ont pas bougé (« Après l'étape 2c-3a — ce qui reste (08/12/2026) »).
  > La règle vaut toujours pour 2c-3b.
- [ ] **La garde « jamais public près de logo » est un filtre de MOTS**
  (CTL-5). MESURÉ avec l'expression telle qu'écrite : « Votre logo n’est
  jamais rendu public » est refusée (alors qu'elle est juste), « Votre logo
  est publié sur vos devis » passe. De même, « aucune fonction de
  `schema.sql` ne nomme l'espace `logos` » accusera une future fonction qui
  cite le mot (2c-3 ?). Aucun texte actuel n'est concerné.
- [ ] **L'avertissement « il reste moins de 15 000 octets » n'est vu que
  dans le journal de GitHub, en vert** (CTL-6). C'est une ligne de
  `lire-exports`, qui ne tourne pas dans `npm run verifier` ; une ligne ⚠
  dans un passage vert n'envoie aucun e-mail. La règle « vous prévenir
  AVANT de continuer » ne tient que si chaque étape qui touche `src/` lance
  les exports et lit `lire-exports` : à écrire dans la routine des étapes,
  ou à faire écrire dans le résumé du passage GitHub.
- [ ] **63 sabotages « neutralisés » du banc passent au vert** : pour
  chacun, le défaut ET la vérification qui le garde ont été retirés
  ensemble, et rien d'autre n'a rougi — chacune de ces vérifications est
  donc la SEULE garde de son défaut (la famille C14 et C16 de 2c-2). Deux
  ont un vrai effet sur vos données s'ils arrivaient : **S106, le fichier
  ORIGINAL envoyé à la place de l'image préparée, avec ses métadonnées
  (EXIF) et sa position GPS**, si `preparerLogo` était changé ; et **S57,
  un PNG transformé en JPEG, sa transparence perdue**. Les autres :
  - avec un effet sur l'application : D9 (2 Mo gardés), S112, S115, D33,
    S52, S54, S58, S102, S104, S61, D58 (un envoi refusé au moment
    d'envoyer), S53, V24, S96, S99, S100, S101, D25, D26, D23, S59, S116,
    S97, S98, S107, S120b, D20, D19, V20, S45 ;
  - structurelles ou de texte : S35b (les versions), D1 (`logo.js`
    n'importe rien), S110, S39, D42, D45, D46, D43b, S114, D47, D30, S83,
    D6, S34a, S95-double, D8, S78, D14, D12, D13, D10, S87d, S87a, D11b,
    D50, D51b, D53, D54, D55, D57, D59.

  Au second passage, neuf restent vertes : D1, D9, S110, S39, S112, V20,
  S45, D6, et S89b (qu'une autre vérification voit). Rien à corriger tant qu'on ne touche pas ces vérifications ;
  les doubler une à une est un travail à part.

**(g) Sur votre iPhone, quand vous voudrez**

Dans Opus Dev, après `git pull` et `npx expo start -c` (aucune
reconstruction). Rien de M2 n'a encore été vu sur un téléphone :

- [ ] 1. « Mon entreprise » → « Présentation de vos devis » : la carte
  apparaît-elle juste sous « Votre en-tête de devis » ?
- [ ] 2. Touchez « Choisir la présentation et le logo », puis
  « Classique » : le cadre du logo change-t-il de forme ? Choisissez un
  logo dans la Photothèque (un PNG à fond transparent si vous en avez un) :
  voyez-vous « Préparation de votre logo… » ? Combien de temps avant de le
  voir ?
- [ ] 3. Pendant « Envoi du logo… », touchez « Annuler » : que se
  passe-t-il ?
- [ ] 4. Touchez « Enregistrer la présentation » : quel message ? La carte
  montre-t-elle votre logo ?
- [ ] 5. Ouvrez l'aperçu d'un de vos brouillons : s'ouvre-t-il directement
  en « Classique » ? Le logo est-il au centre, NET, sans fond gris autour ?
- [ ] 6. Essayez « Épuré » puis « Compact » : où est le logo ? La phrase du
  haut du dépliant est-elle claire ?
- [ ] 7. Combien de pages pour votre brouillon dans chacune ?
- [ ] 8. Fichiers : choisissez un PDF : quelle phrase ? Et une photo de
  votre iPhone (HEIC) dans la Photothèque : acceptée ?
- [ ] 9. Touchez une autre présentation, puis « Retirer le logo de vos
  devis » deux fois : le choix de présentation est-il toujours là ? Après
  « Enregistrer », l'aperçu est-il sans logo ?
- [ ] 10. « Exemple : 1 ligne » → « Détails de la fabrication » : combien
  d'images ? Puis « Exemple : avec un logo » → « Détails » : El vaut-il
  `8421e301` ? Combien d'images (1 ou 2) ? Combien de temps pour lire le
  logo ?
- [ ] 11. Avec un GROS logo (près de 2 Mo, une photo) : l'aperçu
  s'ouvre-t-il ? Combien de temps (« Détails ») ?
- [ ] 12. Fermez Opus, rouvrez, rouvrez l'aperçu : toujours « Classique » ?
- [ ] 13. Facultatif, avec VoiceOver : qu'entendez-vous sur l'image du logo
  dans « Mon entreprise », et quand un logo est prêt ?
- [ ] 14. Facultatif : « Exemple : 60 lignes » : toujours les mêmes codes
  qu'avant (E1 `eca09b1c`, E5 `329616fc`, E60 `3c820a3c`, Eu `57b90ad1`,
  En `eb09f397`, Ec `8d46d808`, Ek `b93f90c3`, tampon `04bea5c4`) ?

Le logo que vous enregistrerez est le premier VRAI de la base : un fichier
privé, dans votre dossier de `logos`, que seul votre compte lit.

### Après l'étape 2c-3a — ce qui reste (08/12/2026)

> **La base calcule maintenant ce que la page d'un devis imprime** (son
> « instantané » : le devis, ses lignes, votre entreprise, le client), et
> l'aperçu d'un devis le lui demande au lieu de le recalculer sur le
> téléphone. **La page ne change pas d'un caractère** ; rien n'est
> numéroté, remis, figé ni envoyé (c'est 2c-3b). Quatre commits : `57ac7b7`
> (la base), `4a341d2` (la preuve que le téléphone calcule la même chose que
> la base), `bd0d294` (le téléphone) et `d28aa0a` (les corrections de la
> relecture), après les deux de l'étape 0 (`70af836` et `651b940`, qui
> ferment deux trous des contrôles avant la première ligne) ; GitHub
> « Vérifier » vert sur `d28aa0a`, les deux jobs.
> **La migration est appliquée sur la vraie base depuis le 08/12/2026 à
> 19 h 06 (heure de Paris)**, avec votre accord ; l'essai avec trois
> comptes jetables est fait (103 vérifications justes, voir (e)) et la base
> est revenue à son état d'avant. **Vous pouvez faire `git pull`, puis
> `npx expo start -c`** : aucune reconstruction, aucun module natif, aucun
> paquet nouveau. Les avertissements « NE PAS FAIRE git pull AVANT LA
> MIGRATION 2c-3a » des commits `bd0d294` et `d28aa0a` ne valent plus.
> **Rien n'a encore été vu sur l'iPhone** : les questions sont en (a).
> BASE-…, TEL-…, ECR-…, CTL-… renvoient au relevé de la relecture ; N-…,
> S…, X…, T…, E…, B…, D… au banc et à l'épreuve de ses corrections : tout
> cela est dans le dossier de travail de la session, pas dans le dépôt.
> J-V1, DR-…, BS-…, PT-…, CT-… et les « § » renvoient au cahier de l'étape
> (sa v2, archivée dans `docs/CAHIER-LOT-2C-3A.md`). Le détail technique
> est dans CLAUDE.md, « L'instantané d'un devis, calculé par la base —
> étape 2c-3a ».

**Vos réponses**

- [x] **07/12, J-V1** (« un devis de fourniture et pose est-il une vente ou
  un service ? ») : « Pas encore ». Ce que cela entraîne : en (b).
- [x] **08/12, la migration** : « Oui, Opus est fermé (Recommandé) ».

**Ce qui change pour vous** (cahier §4.8, complété par la relecture, ECR-9)

- La page de l'aperçu ne change pas : mêmes informations, même mise en
  page, mêmes codes dans « Détails de la fabrication ».
- Le jour que l'aperçu prend en compte (l'année du numéro en attente, la
  validité de vos attestations et de vos labels sur la page) vient de la
  base, à l'heure de Paris. Le téléphone le calculait déjà à l'heure de
  Paris : **seul un téléphone dont l'horloge est fausse verra une
  différence**. Les avis « À vérifier » de la saisie, eux, restent calculés
  au jour du téléphone.
- Les messages d'échec de l'aperçu changent :
  - « [lecture de « Mon entreprise »] » et « [lecture du client] »
    disparaissent ;
  - trois refus nouveaux peuvent apparaître quand l'application et la base
    ne sont pas à la même version : « [lecture du devis] La base d’Opus
    n’est pas encore à jour pour l’aperçu des devis : ce n’est pas que ce
    devis ait un problème. », « … est plus récente que cette version de
    l’application : mettez Opus à jour pour voir l’aperçu. », « … a répondu
    sous une forme que cette version de l’application ne sait pas lire : ce
    n’est pas que ce devis ait un problème. » — tous avec « Revenir au
    devis » ;
  - un droit refusé (42501) et une requête arrêtée par la base (57014)
    passent de « Réessayer » à « Revenir au devis » : réessayer tout de
    suite rendrait la même réponse ;
  - une session perdue dit « [lecture du devis] Votre session a peut-être
    expiré : fermez Opus, rouvrez-le et reconnectez-vous, puis
    réessayez. » ;
  - une coupure du réseau garde « Réessayer » (vu sur la vraie base :
    « [lecture du devis] Pas de connexion. Vérifiez votre réseau, puis
    réessayez. », puis l'aperçu s'ouvre après « Réessayer »).
- **Dans Opus Dev seulement** : l'aperçu d'un devis de la vraie base lit le
  devis DEUX fois — la base, puis les anciennes lectures du téléphone, pour
  comparer les deux. Il est donc plus lent que la version publiée.
  « Détails de la fabrication » donne le temps de la base à part (« lecture
  de la base », TEL-1), et une ligne « Base et téléphone : identiques », ou
  les rubriques qui diffèrent. Sous un refus, une ligne technique, souvent
  en anglais, s'affiche sous le bouton : c'est un diagnostic, absent de la
  version publiée.

**(a) À vous : l'essai sur l'iPhone**

Dans Opus Dev, après `git pull` puis `npx expo start -c` (aucune
reconstruction). La question 6 est la seule mesure de l'iPhone, de
PostgREST, de PostgreSQL 17 et de vos vraies données ENSEMBLE : la
comparaison ne tourne que dans Opus Dev, sur la vraie base, et aucun essai
ne lit vos brouillons. Les sept questions du cahier (§10.2) :

- [x] 1. **Oui (09/12).** Ouvrez l'aperçu d'un de vos brouillons : la page est-elle la même
  qu'avant — mêmes informations, même mise en page ? (Après le 01/01/2027,
  la page portera les repères de l'attestation décennale qui a pris fin,
  sans que cette étape y soit pour rien : voir « L'attestation décennale du
  compte principal finit vers le 01/01/2027 », plus bas dans ce fichier.)
- [x] 2. **Oui (09/12).** Le numéro en attente, en haut à droite : « DEV-2026-···· » ? (Le
  1er janvier 2027 à Paris, il deviendra « DEV-2027-···· » : c'est voulu.)
- [x] 3. **Oui (09/12).** Les trois présentations (Épuré, Classique, Compact), et votre logo
  s'il y en a un : rien n'a bougé ?
- [x] 4. **Non (09/12) : « sa marche pas sans wifi mais le message et en anglais », puis « tout en anglais », avec une capture. Un vrai défaut, corrigé le jour même : voir « Après la correction du 09/12 — l'erreur réseau d'Expo », juste en dessous. À REFAIRE après `git pull`. Refaite le 14/12/2026 (question 5 de 2c-3b-2) : oui.** Le mode avion, Opus Dev resté OUVERT : ouvrez un aperçu → un
  message « [lecture du devis] … » et « Réessayer » ? Retirez le mode
  avion, touchez « Réessayer » → l'aperçu s'ouvre ? (Une bande
  « Disconnected » ou une fenêtre « Could not connect to development
  server » vient des outils de développement, pas d'Opus : relancez
  `npx expo start -c` sur le PC, même Wi-Fi.)
- [x] 5. **Oui (09/12).** « Exemple : 60 lignes » → « Détails de la fabrication » : les neuf
  codes, inchangés — E1 `eca09b1c`, E5 `329616fc`, E60 `3c820a3c`, Eu
  `57b90ad1`, En `eb09f397`, Ec `8d46d808`, Ek `b93f90c3`, El `8421e301`,
  tampon `04bea5c4` ?
- [x] 6. **Oui (09/12) : « identiques » sur chacun.** Sur CHACUN de vos brouillons → « Détails de la fabrication » : la
  ligne dit-elle « Base et téléphone : identiques » ? Si elle nomme des
  chemins, recopiez-les (ce ne sont que des noms de rubriques, aucune de vos
  données) : c'est un écart entre la base et le téléphone, à corriger avant
  2c-3b.
- [x] 7. **Oui (09/12)** ; le chiffre de « lecture de la base » n'a pas été rapporté. Le temps : l'aperçu s'ouvre-t-il aussi vite qu'avant ? (La ligne
  « Durées » de « Détails » dit le temps de la lecture.) **Depuis la
  relecture (TEL-1, ECR-2), lisez « lecture de la base »** : dans Opus Dev,
  « lecture » compte aussi la comparaison. Un aperçu plus lent qu'avant dans
  Opus Dev ne veut donc pas dire que la base est lente : sur un modèle à
  200 ms par aller-retour, avec un client et sans logo, 201 ms dans la
  version publiée, 401 ms avant 2c-3a, 803 ms dans Opus Dev avant la
  correction TEL-1 (603 ms après, selon le message de `d28aa0a`).

**(b) Au juriste — J-V1**

- [ ] **J-V1 : « un devis de fourniture et pose est-il une vente ou un
  service ? »** La réponse change ce que le devis doit dire du délai de
  rétractation (la page imprime aujourd'hui le délai d'un SERVICE ; J-V1
  est rangée dans « Après l'étape 2c-2 », (c) Au juriste). Votre réponse
  du 07/12 : « Pas encore ». Ce que cela entraîne :
  - Opus construit quand même 2c-3b et la suite, EN ESSAI ;
  - la question n'est pas préparée maintenant : elle le sera plus tard ;
  - **aucun vrai devis ne pourra être remis avant la réponse d'un
    juriste.**

  Si la réponse est « oui, parfois », il faudra sans doute un fait de plus
  par devis (« ce devis vend-il du matériel ? ») : une colonne, une question
  à l'écran, un chemin de plus dans l'instantané — peu cher tant que rien
  n'est figé, cher après la première remise (cahier §2.2).

**(c) Au début de 2c-3b**

*Les questions préparées (cahier §11.3) — posées ensemble au début de
2c-3b, pas maintenant, et leurs mots seront revus alors*

- [ ] 1. **La forme du devis remis** : chaque mention de la loi dans une
  case à elle (la base peut alors REFUSER un devis remis auquel il en manque
  une ; la recommandation du plan, à confirmer par une mesure du nombre de
  cases), ou tout le calcul d'aujourd'hui gardé d'un bloc (plus simple, mais
  une mention manquante ne lève rien). Dans les deux cas, ce qui est figé ne
  se lit que par vous.
- [ ] 2. **L'aperçu du 31 décembre** : un devis préparé le 31/12 et remis le
  2 janvier aura le numéro de la nouvelle année. Faut-il que l'aperçu du
  31 décembre le dise ? (A : rien, recommandé ; B : une phrase dans « Ce que
  montre cet aperçu » ; C : l'aperçu montre l'année de la remise prévue — ce
  qui change les codes de l'iPhone.)
- [ ] 3. **La copie d'un fichier vers l'espace des logos** : la fermer par
  une règle de l'espace, ou relire le fichier au moment de figer (« Après
  M2 », (b)).
- [ ] 4. **Les conditions d'utilisation** : leur ré-acceptation, et la
  phrase des déclarations de l'artisan, en 2c-3b ou en 2c-4 (la première
  étape où un texte part chez quelqu'un).
  > **24/12/2026** : la phrase des déclarations est entrée avec 2c-3b-4b (la
  > CGU « Vos devis », approuvée le 16/12), et 2c-4 a ajouté deux phrases
  > aux conditions — à la fin de « Vos devis » et dans « Bloquer quelqu’un »
  > (approuvées le 22/12, `VERSION` au 22/12). La ré-acceptation : la
  > décision Q3 du 10/12, une petite étape à part avant le premier vrai
  > devis — toujours à faire.
- [ ] 5. **Quatre petites questions** : le TTC d'une option au centime ;
  détacher une déclaration de TVA jointe ; « Revenir au devis » qui ramène
  en haut ; une nouvelle version redemande-t-elle la confirmation du
  bâtiment neuf ?
  > **02/01/2027** — la quatrième est tranchée par 2c-5b : oui, elle se redonne.

*Ce que 2c-3b devra construire, déjà relevé (cahier §2.2, et le banc)*

- [ ] **Le statut et les versions que la remise figera, tenus par la base**
  (DR-2) : la fonction ne les rend pas ; figés tels que le téléphone les
  envoie, un téléphone modifié figerait un devis remis SANS « Document
  d'essai — sans valeur » (DÉDUIT).
- [ ] **Une seule horloge pour le jour, l'année et la date de remise**
  (BS-11). Elle ne règle pas l'aperçu (TEL-4, en (d)).
- [ ] **Le bloc figé ne se lit que par vous** (BS-3) : 35 des 148 champs ne
  s'impriment pas.
- [x] **Un devis remis ne change jamais de page sous le même numéro de
  gabarit** (CONTROLES-3 de M1 bis, CT-8) : une liste `CLES_DE_VERSION`
  dans `verifier-apercu`, à l'étape 0 de 2c-3b — **fait par `11630d1`**
  (les sept clés des versions de B.15, dont `gabarit_code` ; une clé en plus
  ou en moins rougit). **Fait pour le CODE du gabarit (`devis-html.js`)
  seulement** (relecture de l'étape 0, COD-6) : un changement de page venu
  des autres fichiers de la composition (`document-devis.js`, `devis.js`,
  `mentions-devis.js`…) n'est vu que par B.15 et les deux références des
  pages, sur leur corpus (règle 4 du cahier de 2c-3b, PT-9). Et la
  référence du code est, depuis la relecture, la table `CODES_DU_GABARIT`
  écrite en dur (CTL-1, « Après l'étape 2c-3b-0 ») : avant, c'était le
  fichier figé, qu'on pouvait régénérer.
- [ ] **Au moment de figer** : un logo au corps cassé compté « présent »
  (PAGE-M2-5) ; la copie vers `logos` (question 3) ; la purge de
  `Caches/Print` (2.5 de 2c-1).
- [ ] **Les filtres « de cette entreprise » de la fonction** (lieux de
  dépôt, assurances, signes de qualité, sous-traitants) ne sont gardés que
  par le cas 9 de l'essai 49-instantane et la forme entière de
  `verifier-devis` (banc : N-c9+forme+S7, S7bis, S8, S9). Aujourd'hui la
  fonction est `security invoker`, et la base cache le reste. Le jour où
  2c-3b l'appellera depuis une fonction `security definer`, un oubli dans
  ces filtres rendrait les fiches d'une AUTRE entreprise.
- [ ] **La relecture des textes par le juriste** (`MENTIONS_RELUES_*`)
  attend que 2c-3b ait écrit les siens : sinon elle serait périmée au
  premier caractère changé.

**(d) Ce que la relecture a laissé**

Une seule relecture (« Accélérer »), quatre angles, un contradicteur par
constat : 24 constats, aucun grave. `d28aa0a` a corrigé TEL-1, ECR-1,
ECR-3, ECR-4, ECR-7, TEL-3, une partie de TEL-2 et d'ECR-6, CTL-1, CTL-3,
et dans l'essai BASE-1 (cas 9 e : un administrateur reçoit OP027), BASE-2
(cas 10 bis : le minuit de Paris en hiver ET en été), BASE-4 et le cas 17
(deux devis du même artisan). Ce qui reste, avec le verdict du
contradicteur :

*La base*

- [ ] **BASE-3** (confirmé, gravité « aucune ») : OP027 rend le même code
  et la même phrase pour le devis d'un autre et pour un devis inventé, mais
  pas toujours le même TEMPS. MESURÉ sur PostgreSQL 16 : 84,4 µs contre
  12,1 µs quand la base lit `devis` par son index ; aucun écart sur une
  petite table, où elle parcourt tout (la vraie base a 3 devis : sans doute
  aucun écart aujourd'hui, DÉDUIT). Sans conséquence : quelques dizaines de
  µs noyées dans le réseau, des identifiants qui ne se devinent pas, et la
  création d'un devis au même identifiant en dit déjà plus (23505). Rien à
  corriger ; ne jamais écrire « le même temps » dans un texte — « la même
  phrase et le même code ».
- [ ] **BASE-5** (en partie, gravité « aucune ») : l'essai 49-instantane,
  joué SEUL, ne voit ni l'ordre des assurances, ni le « nulls first », ni la
  conversion de `verifie_le`. Mais la parité (`parite-cas-instantane`, que
  `npm run essais-sql` et GitHub jouent) et la forme entière de
  `verifier-devis` refusent chacun des quatre sabotages du relecteur
  (MESURÉ). Facultatif : un cas
  1 c qui juge l'ordre de deux assurances et d'un signe au `created_at`
  vide.
- [ ] **BASE-6** (en partie, mineur) : la vérification chronométrée
  « « Relire » touché pendant qu'une ligne s'écrit » de `verifier-devis`
  (née en `d5a5ee1`, le 26/11, pas en 2c-3a) rougit par moments : 1 passage
  sur 3 pour le relecteur ; dans le banc final, sous la charge de trois
  `npm run verifier` en parallèle ; et une fois dans l'épreuve des
  corrections (B1a). Pas reproduite en 10 passages par le contradicteur. Si elle rougit sur GitHub, la rejouer seule avant
  d'accuser le code ; à terme, une horloge simulée. Même famille que
  « j bis » et « j ter » (« Après l'étape 2b-6 », CTL6-13 et ÉPR-6).

*Le téléphone et l'écran*

- [ ] **TEL-2, le reste** (confirmé, mineur) : quand la session disparaît
  (un jeton de rafraîchissement révoqué), supabase-js continue avec la clé
  publiable, et Opus n'écoute pas cet événement (aucun `onAuthStateChange`
  dans `src/` ni dans `App.js` : LU). L'artisan reste sur son écran, et ses
  requêtes partent sans compte (en `anon`). Pour l'aperçu, `d28aa0a` dit
  maintenant « Votre session a peut-être expiré… » au lieu d'une phrase de
  développeur. Le fond est pour un lot à part : revenir à l'écran de
  connexion quand la session disparaît (l'événement SIGNED_OUT). DÉDUIT du
  code de supabase-js, jamais reproduit sur un vrai jeton révoqué.
- [ ] **ECR-6, le reste** (en partie, mineur) : ailleurs que dans l'aperçu,
  la phrase de développeur d'`erreurs.js` reste (« la base refuse
  d’exécuter « … ». Il manque un `grant execute … to authenticated` dans
  `schema.sql`. ») ; et dans l'aperçu, un AUTRE droit refusé s'écrit encore
  avec une minuscule après le crochet (« [lecture du devis] la base refuse
  cet accès. », LU). Ne pas changer `erreurs.js` pour tous ses appelants
  sans relire leurs écrans.
- [ ] **ECR-2, le reste** (en partie, mineur) : TEL-1 a mis les lectures
  de la comparaison en parallèle (603 ms au lieu de 803 sur le modèle) et
  mesure la base à part ; mais dans Opus Dev, l'aperçu attend toujours la
  comparaison avant de s'afficher. Facultatif : rendre aussi le temps de la
  comparaison (`durees.comparaison`), ou ne pas l'attendre au-delà du logo
  (cela touche H.3, H.1 et H.5).
- [ ] **TEL-4** (en partie, mineur) : à minuit à Paris, la page et « Ce que
  montre cet aperçu » peuvent juger deux jours différents. L'instantané et
  la liste « Pour le remettre » partent en deux appels, chacun avec son
  heure (LU ; pas joué : l'heure de la base ne se fige pas). Il faut une
  lecture à cheval sur minuit, le jour même où une attestation ou un label
  prend fin ; la page, elle, reste juste. Ce n'est pas une régression :
  avant 2c-3a, le jour venait de l'horloge du TÉLÉPHONE. BS-11 n'y change
  rien : une seule horloge pour l'aperçu demanderait que la base rende
  l'instantané et la liste en UN appel, donc une migration.
- [x] **Fait à l'étape 0 de 2c-3b (le second commit, « l'allègement »,
  10/12/2026)** : `cheminsQuiDifferent` et les lignes « Base et téléphone »
  (`lignesDeLaComparaison`) vivent dans `empreintes-apercu.js`, chargé par
  la seule branche `if (__DEV__)` (la saisie, et `comparaisonDev` dans
  l'écran de l'aperçu ; `verifier-apercu`, H.4, les ATTEND sous la garde) ;
  et une marque de plus dans `lire-exports` (« chemins diffèrent »,
  éprouvée : présente dans le `.hbc` d'avant, absente d'après). Le texte
  d'origine :
  **TEL-5** (en partie, mineur) : quelques centaines d'octets qui ne
  servent qu'à Opus Dev partent dans la version publiée, sans donnée ni
  valeur (MESURÉ dans le `.hbc` : `cheminsQuiDifferent`, « Base et
  téléphone », « comparaison impossible », « chemins diffèrent »…) ; la
  comparaison elle-même en est bien absente. Rien d'obligatoire : si le
  poids devient serré, ranger `cheminsQuiDifferent` et les trois lignes de
  `detailsDeFabrication` dans un fichier chargé seulement sous `__DEV__` (le
  procédé d'`empreintes-apercu.js`). Le contradicteur proposait aussi de
  mesurer l'absence de la comparaison par une marque dans `lire-exports`
  (« lecture du client », pas « calcul du téléphone », aussi écrit dans un
  commentaire d'`apercu-exemples.js`) ; ce n'est pas fait. Le relevé de
  l'étape la disait impossible, « la marque étant sous `__DEV__` » : c'est
  au contraire ce que `lire-exports` demande à ses marques de développement
  (absentes des `.hbc` publiés, présentes dans le paquet de développement,
  LU dans `lire-exports.mjs`), et « lecture du client » n'est écrite qu'une
  fois dans `src/`, dans la branche `__DEV__` de `lireLApercu` (LU). Pas
  éprouvé avec cette marque : à vérifier avant de l'écrire.
- [ ] **ECR-5** (en partie, mineur) : des boutons un peu contradictoires
  dans des cas rares, aucun atteignable de façon nouvelle aujourd'hui :
  - une colonne manquante nommée dans la fonction (42703) dit « La base
    d’Opus n’a pas encore reçu la mise à jour de l’application (la colonne
    « … » lui manque) » avec « Réessayer » : à classer avec les refus
    définitifs le jour où une migration future pourra le produire (cela
    touche la forme figée de H.3) ;
  - une réponse qui n'est pas un objet (inatteignable : la fonction lève
    OP027 ou rend un objet) ;
  - PGRST301 et 303 avec « Réessayer » (d'avant 2c-3a) ;
  - 57014 dit « réessayez dans quelques minutes » sous un seul bouton
    « Revenir au devis » : une décision du cahier (PT-13), gardée.
- [x] **Fait à l'étape 0 de 2c-3b (le second commit, 10/12/2026)** : la
  branche `liste_non_lue` est RETIRÉE (l'instantané, les trois phrases, la
  phrase de la liste, la séance) ; une liste absente reste vide de valeur
  dans l'instantané, et la composition la lit comme vide. Les empreintes de
  l'aperçu n'ont pas bougé (`verifier-apercu` vert sans `--figer`). Le
  texte d'origine :
  **ECR-8** (confirmé, mineur) : les trois phrases « liste non lue »
  (`lieuxNonLus`, `signesNonLus`, `sousTraitantsNonLus`) et la branche
  `liste_non_lue` de la séance ne sont plus atteignables : la base rend
  toujours ses listes, la démonstration passe `[]`, les exemples passent
  leurs listes. À retirer, ou à garder exprès, en 2c-3b. La phrase du
  cahier §4.5 (« reste pour les exemples et la démonstration ») est fausse.
- [ ] **ECR-9, le reste** (confirmé, mineur) : les deux commentaires
  (`ApercuDevis.js`, l'OP027 d'`erreurs.js`) sont corrigés par `d28aa0a`,
  et ce qui change pour vous est écrit plus haut. Reste, pour les prochains
  cahiers : la liste des mots interdits ne vaut que pour la PAGE imprimée.
  Les trois phrases nouvelles de l'écran contiennent « Opus » : ce n'est
  pas une faute, c'est la consigne du cahier (§6) qui était mal posée.
- [x] **ECR-10** : fait par le commit de cette documentation (CLAUDE.md).

*Les contrôles*

- [x] **Fait à l'étape 0 de 2c-3b (`11630d1`, 10/12/2026)** : deux faux
  paquets dans `verifier-atelier` (des fichiers creux de 8 127 734 et de
  8 127 733 octets), jugés par la LIGNE du plafond (✘ puis ✔) — et, depuis
  la relecture de l'étape 0 (CTL-4, « Après l'étape 2c-3b-0 »), par le
  COMPTE : la ligne « ✘ » doit compter un échec de plus. Le texte
  d'origine :
  **CTL-2** (en partie, moyen) : la comparaison du `.hbc` iOS à son
  plafond n'est ni éprouvée ni figée. Remplacée par « le plafond × 2 »,
  `npm run verifier` reste à 60 sur 60 (MESURÉ). Ce n'est pas nouveau :
  c'est B7, déjà ouvert (« Les trois modèles et le logo — vos décisions, et
  M0 », « Les vérifications « 2 bis » de `lire-exports` »). La correction,
  dont la faisabilité est mesurée : dans `verifier-atelier`, un faux dossier
  d'export dont le `.hbc` iOS fait le plafond + 1 octet doit donner la ligne
  « ✘ … ne dépasse pas le plafond », et le plafond exact la même ligne en
  ✔. On juge la LIGNE, pas le code de sortie, qui vaut 1 dans les deux cas.
  Figer la seule ligne de la comparaison serait plus faible.

**(e) Ce que l'essai sur la vraie base a laissé ouvert**

L'essai (08/12, de 19 h 18 à 19 h 25 environ, heure de Paris), trois comptes
jetables à Brest : 103 vérifications, 103 justes ; 193 requêtes, aucune
reprise ; la parité sur la vraie base (0 chemin différent, la même empreinte
des deux côtés), les trois pages identiques côté base et côté téléphone,
OP027 trois fois. La base est revenue à son état d'avant (relevé à 21 h 37
et 21 h 41 : rien de ce qui est à vous n'a bougé). Un second agent a
contrôlé le journal : « fidèle, avec réserves ». Restent :

- [ ] **Une connexion TEMPS RÉEL a atteint la vraie base depuis le
  navigateur d'essai** : `GET /realtime/v1/websocket`, statut 101, à
  18:22:44 UTC (19 h 22 à Paris), envoyée par le navigateur d'essai
  (HeadlessChrome), relevée dans les journaux de Supabase (`edge_logs`),
  absente du journal de l'essai. C'est une lecture, pas une écriture. Mais
  CLAUDE.md dit que le WebSocket ne passe pas depuis le conteneur de
  travail. **Cause non établie** : à comprendre avant le prochain essai au
  navigateur, et la note de CLAUDE.md à revoir.
  > **28/12/2026 — cause probable (DÉDUIT)** : ces connexions viennent de la
  > page elle-même, que `page.route` ne voit pas. À l'essai de 2c-5a, le
  > WebSocket a été coupé à part (`page.routeWebSocket`) : cinq connexions
  > demandées, cinq interceptées, aucune arrivée au serveur (MESURÉ). La note
  > de CLAUDE.md est à jour (« Ce que ça ne couvre pas ») ; reste à mettre
  > cette coupe dans `poserRelais()` (« Après l'étape 2c-5a », (d)).
- [ ] **Un `PATCH professional_profiles` (204), la seule écriture du
  navigateur**, sur la fiche jetable de l'artisan d'essai selon le compte
  rendu : le journal n'en garde que le chemin, sans filtre, donc ni la fiche
  visée ni la colonne n'y sont prouvées. Aucune fiche à vous n'a été touchée
  (l'empreinte des 8 fiches restantes n'a pas bougé). Un
  PATCH semblable, vu pendant l'essai de M2, n'avait pas été identifié non
  plus (CLAUDE.md).
- [ ] **Sous chaque refus, Opus Dev affiche le message technique brut, en
  anglais** (« PGRST202 Could not find the function… », « TypeError:
  Failed to fetch »). Réservé à Opus Dev (`__DEV__`), voulu comme
  diagnostic ; le garder tel quel est une décision, à vous montrer.
- [ ] **37 vérifications sur 103 ne mesuraient rien elles-mêmes** :
  - 4 sont écrites `verifier(…, true, …)` et passent par construction (la
    16, la 24, la 26 et la 103) ;
  - la 25 ne compte que les identifiants que le script a lui-même créés ;
  - les 71 à 102 comparent deux listes recopiées à la main depuis la sortie
    du connecteur (la 102, des zéros écrits en dur).

  Leurs valeurs sont justes : le contrôle les a relevées lui-même. Et
  encore : l'intitulé de la 27 promet plus qu'elle ne vérifie ; le journal
  ne porte ni « 3 erreurs dans la console », ni la cible du PATCH, ni le
  numéro en millisecondes de chaque écriture, ni la recherche Sirene ; il
  écrit « octets » pour des caractères. **La prochaine fois : journaliser
  les DEUX côtés de chaque comparaison** (la valeur mesurée et la valeur
  attendue), et tout ce qu'on affirme.
- [ ] **Les deux preuves SIRET d'essai** (SIRET fictifs 00004800900013 et
  00004802500019, réécrites pour l'essai avec votre accord) **expirent le
  09/12/2026 à 18 h 08 UTC** (19 h 08 à Paris). Le connecteur refuse un
  `delete` : elles s'éteignent d'elles-mêmes.

**(f) Les contrôles : ce qui n'est gardé que par une vérification**

*Le banc final, sur `bd0d294`* (avant les corrections) : 128 sabotages, 124
refusés ; deux trous, XGEN1 (la parité éteinte depuis le générateur) et
S-CT6c, fermés par `d28aa0a`. Et **60 neutralisations vertes** : la
vérification retirée EN MÊME TEMPS que le défaut qu'elle garde, puis rien
d'autre ne rougit — elle est donc la SEULE garde de ce défaut, et la toucher
est une décision. 51 gardent un vrai défaut, 8 une mutation équivalente, 1
montrait l'effet du trou XGEN1 (fermé depuis). Les 51 :

- le juge des essais SQL (`verifier-juge-sql`) : N-S1, N-S2, N-S2b,
  N-S2c, N-S39, N-S39-inst, N-S39b, N-S39b-inst, N-SCT6a ; et l'épingle
  « 27b bis » de `verifier-devis` : N-S3b-bis ;
- l'épreuve de `lire-exports` (`verifier-atelier`) : N-S6-section,
  N-S6b-section, N-S6-1, N-S6b-1, N-S6e, N-S6c2, N-S6d ; et la liste fermée
  des essais : N-E35 ;
- la fonction (commit 1) : N-forme+S38 (le jour d'UTC au lieu du jour de
  Paris) ; N-c9+forme+S7, S7bis, S8, S9 (les filtres « de cette
  entreprise », voir (c)) ; N-c9+forme+SB-lignes et SB-ventil (les lignes
  et la ventilation d'un AUTRE devis du même artisan) — le cas 17 (deux
  devis du même artisan), ajouté par `d28aa0a`, voit désormais au moins
  une forme de ce défaut que l'essai d'avant ne voyait pas (D4 : le filtre
  des lignes gardé mais élargi ; sa contre-épreuve D5 : l'essai d'avant
  reste vert, seule la forme entière de `verifier-devis` le refuse), mais
  ces deux neutralisations n'ont pas été rejouées ;
  N-c12+forme+S14, N-c14+forme+S26u, N-c16+forme+S27l ;
- le miroir et la parité (commit 2) : N-J2+S29 (le statut remplacé par
  « essai »), N-J2+S35c2, N-J2+XJOUR2-bis, N-J3+XJ3m, N-J7+XJ7-bis,
  N-A6ext3+XA6, N-J4+oracle+S37, N-src+S41b, N-S41-fonc-src2 ;
- le téléphone (commit 3) : N-X1, N-S34, N-S35v, N-S26, N-X2, N-X3, N-X4,
  N-X7, N-X8, N-X10, N-X11, N-S33, N-X5, N-X12. Le message de `bd0d294` en
  annonçait douze pour ce commit ; le banc final en range quatorze dans ce
  groupe.

Les huit qui ne gardent qu'une mutation équivalente (sans effet
aujourd'hui) : S7septies, S18b, S22a, SB-remise0, SB-offert, SB-type,
SB-siret, SB-coches. La liste n'a pas été rejouée en entier sur `d28aa0a`.

*L'épreuve des corrections* (jouée avant le commit `d28aa0a`, qui ferme ses
deux trous) : 71 sabotages, 67 refusés ; deux trous — T3c2 (le cliquet du
linter se consommait : un import manquant passait ; `verifier-atelier`
refuse désormais toute alerte `no-undef`, quel que soit le cliquet) et
BASE-2 en été (un décalage FIXE d'une heure passait le seul cas d'hiver :
d'où le cas 10 bis c, le 14 juillet) — et deux mutations équivalentes.
Nommés dans ses comptes rendus :

- E3m, vert partout : la présence d'une clé jugée par « !== undefined »
  (attendu équivalent pour du JSON) ;
- B2g, une équivalence : le jour pris à l'heure de Berlin, qui suit la même
  règle que Paris ; l'essai ne le voit pas, seule la forme entière de
  `verifier-devis` le refuse ;
- X3, vert : la limite écrite de la correction XGEN1 — un fichier relu par
  `cat` sous un nom fabriqué en morceaux lui échappe ; c'est la garde de
  l'oubli, pas du saboteur ;
- B4c, une neutralisation verte : les remises à vide de LAST_ERROR
  retirées, rien ne rougit — rien ne garde leur présence, mais le défaut
  qu'elles visent reste vu (sa contre-épreuve B4b rougit).

**(g) Le poids**

- [x] **Le `.hbc` iOS publié : 8 090 495 octets sur `d28aa0a`, 37 238 sous
  le plafond de 8 127 733** (39 477 sur `bd0d294`). C'est au-dessus des
  15 000 octets qui obligent à vous prévenir avant de continuer : rien à
  faire. La comparaison d'Opus Dev est absente des `.hbc` publiés iOS et
  Android (mesuré). Si 2c-3b fait tomber la marge sous 15 000 octets, TEL-5
  est une première piste.
- [x] **L'étape 0 de 2c-3b (10/12/2026), MESURÉ dans le dépôt** (`--clear`,
  le même `TMPDIR` des deux côtés) : **8 090 486 octets avant** (`878aeb6`)
  et **8 087 230 après** l'allègement (TEL-5 et ECR-8), soit −3 256 ;
  **marge : 40 503 octets**. (La documentation disait 8 090 465 : 21
  octets d'écart, expliqués par la contre-relecture de l'étape 0, COD-4 —
  13 du `TMPDIR` (le chemin du dossier temporaire de l'export est dans le
  `.hbc`, un caractère pour un octet : `/tmp` là-bas, `/dev/shm/c3b0-tmp`
  ici), 8 du code de `557338e` (8 090 465 a été mesuré sur `e45b6cd` :
  DÉDUIT), et un ou deux octets de hasard d'un export à l'autre. À chemin
  égal, l'allègement vaut −3 257.)
- [ ] **Les leviers pour 2c-3b, MESURÉS sans être appliqués** (étape 0 de
  2c-3b, cahier §2.3 point 5 et §8) — dans le dépôt, sur l'arbre allégé
  (8 087 230 octets), `--clear`, le même `TMPDIR`, le fichier rendu
  ensuite tel quel (vérifié par son empreinte) :
  - **les trois polices de l'aperçu** (`src/data/polices-devis.js`, 69 138
    octets de source, les polices en base64) servies comme un FICHIER de
    l'application au lieu d'une chaîne du paquet : **−59 851 octets**
    (8 027 379). APPROCHÉ : la mesure vide les trois chaînes, elle ne compte
    pas le code qui lirait le fichier (quelques centaines d'octets,
    DÉDUIT). Ce que ce levier demande, et qui n'est PAS établi :
    `expo-asset` 57.0.22 est dans `node_modules` comme dépendance d'`expo`,
    et l'autoliaison le lie aujourd'hui (`expo-modules-autolinking resolve
    --platform apple` : 33 modules, lui compris — MESURÉ) ; qu'il soit dans
    Opus Dev, construit le 26/11, est DÉDUIT, pas vu. Il est ABSENT de
    `package.json` (`verifier-imports` refuserait son import), et Metro ne
    sert PAS un `.woff2` comme fichier sans un `metro.config.js` qui
    l'ajoute à ses extensions (LU par la relecture de l'étape 0, COD-5 :
    `woff2` n'est ni dans les extensions de `metro-config`, ni dans ce qu'y
    ajoute `@expo/metro-config`, et le projet n'a pas de `metro.config.js`).
    Et ce levier allège surtout l'ALARME : les trois polices font 44 460
    octets bruts ; servies comme fichiers, elles quittent le `.hbc` (les
    −59 851 ci-dessus) mais entrent dans l'application, qui ne s'allège que
    du surcoût du base64 (environ 15 Ko, DÉDUIT). À établir AVANT d'en faire
    un levier, et à décider avec vous si la marge passe sous 15 000 octets ;
  - **« Détails de la fabrication »** (`detailsDeFabrication`, qui ne sert
    qu'à Opus Dev) rangé dans un fichier de développement : **−4 603
    octets** (8 082 627). APPROCHÉ : la mesure vide la fonction.
  - Les deux autres pistes du cahier (les jumeaux de démonstration de la
    validation dans la branche `__DEV__` d'`api.js`, et des phrases
    mutualisées) portent sur du code qui n'existe pas encore : à mesurer
    quand il existera.
  - La taille n'est pas additive (TECHNIQUE-1 de M1) : chaque chiffre est
    une mesure, pas un budget.

**Pas vérifié, à savoir** (cahier §10.1, l'essai et son contrôle)

- Rien sur l'iPhone ni sous Hermes : le miroir et la séance n'ont tourné
  que sous `node` 22 et dans le navigateur de l'essai (Chromium).
- Le minuit de Paris sur PostgreSQL 17 : sur la vraie base, une seule heure
  (l'heure réelle) ; le minuit, en hiver et en été, est éprouvé sur
  PostgreSQL 16, par des copies de la fonction à une heure fixée (cas
  10 bis).
- Sur la vraie base : le logo (l'artisan d'essai n'en avait pas) ; une
  preuve de TVA non vide et un `chantier_neuf_conso_le` rempli dans la
  parité ; le régime franchise ; un sous-traitant autrement qu'avec un label
  sans justificatif ; les refus 57014 et les autres 42501 au navigateur ; la
  ligne « comparaison impossible ».
- Vos vrais brouillons : jamais comparés par l'essai (on ne lit pas vos
  données) ; seule la question 6 le dira.
- Le temps d'un aperçu sur un réseau de chantier : au navigateur seulement.
  Une réponse de 4 Mo (500 lignes de 2 000 caractères) à travers PostgREST
  sur l'iPhone : mesurée en SQL seulement (26 à 33 ms).
- `pg_graphql` : DÉDUIT, pas mesuré. Android : exporté seulement.
- Le PATCH du navigateur, non identifié ((e)).

### Après la correction du 09/12 — l'erreur réseau d'Expo, ce qui reste

> **Trouvé par vous** (question 4 de l'essai de 2c-3a, capture à l'appui) :
> sur l'iPhone, sans réseau, Opus affichait le message technique en
> anglais au lieu de « Pas de connexion ». La cause : Expo remplace le
> `fetch` du téléphone par le sien, dont les erreurs commencent par
> « fetch failed: », et Opus ne reconnaissait que les formes du navigateur.
> Corrigé dans `e45b6cd` puis `557338e` (après une relecture : aucun défaut
> grave). **Aucune migration, aucun module natif** : `git pull`, puis
> `npx expo start -c`. Le détail est dans CLAUDE.md, « Une coupure réseau
> s'affichait en anglais sur l'iPhone — le fetch d'Expo ». COMP-… et CTL-…
> renvoient au relevé de la relecture, dans le dossier de travail de la
> session, pas dans le dépôt.

**(a) À vous, quand vous pourrez** (vous l'avez dit le 09/12 : « je testerai
plus tard »)

- [x] **Fait le 14/12/2026 (question 5 de 2c-3b-2) : oui.** Refaire la question 4 de 2c-3a : un brouillon, le mode avion,
  « Aperçu du devis ». En gros et en rouge : « [lecture du devis] Pas de
  connexion. Vérifiez votre réseau, puis réessayez. » La petite ligne grise
  en dessous reste en anglais : c'est voulu, elle n'existe que dans Opus
  Dev. Puis, sans mode avion, « Réessayer » ouvre l'aperçu.
- [ ] Au passage, la bande du haut quand Opus démarre sans réseau : elle
  doit dire « Pas de connexion. Ce qui est affiché peut être incomplet, ou
  ne pas être à jour. »

**(b) Ce que la correction ne couvre pas — à mesurer sur l'iPhone avant d'y
toucher**

- [ ] **Une réponse coupée PENDANT sa lecture** : la forme n'a pas
  « fetch failed: » (iOS, depuis Expo 57.0.34) ; sur Android, la lecture ne
  rendrait jamais la main (DÉDUIT du code). Fenêtre étroite. La voie propre
  serait un `fetch` passé à `createClient` qui marque toute coupure ;
  essayée seulement sur des réponses fabriquées.
- [ ] **Les envois de fichiers** (photo de profil, Kbis, attestation, logo,
  pièce jointe, photos d'une demande ou d'une annonce, vidéo) passent par
  `expo-file-system`, dans une session d'ARRIÈRE-PLAN : hors ligne, ils
  resteraient probablement « en cours » sans fin plutôt que d'échouer
  (DÉDUIT). À mesurer avec un compte d'essai, pas le vôtre : l'envoi
  pourrait repartir tout seul au retour du réseau.
- [ ] Hors ligne avec une session de plus d'une heure, un envoi dit
  « Session expirée. Reconnectez-vous et réessayez. » : c'est faux, c'est
  le réseau (COMP-5, déjà présent avant la correction).

**(c) Le reste de la relecture (règle « Accélérer » : rien de grave)**

- [ ] « La publication n'est pas partie » est FAUX quand la publication est
  partie dans le fil mais n'a pas pu être rangée dans vos réalisations ; et
  « vous pourrez réessayer » mène alors à un doublon (COMP-6, déjà présent ;
  à dire autrement, sans proposer de republier).
- [ ] Une vidéo refusée par la fonction `cloudinary` (session, réglage du
  serveur) dit « réessayez dans quelques minutes » au lieu de la raison
  écrite par le serveur : `messageDeFonctionEdge` la donnerait (COMP-2,
  rare).
- [ ] Sous « La publication n'est pas partie », quatre refus de la base
  commencent par une minuscule (COMP-1) : `phrase()` dans `erreurs.js`,
  après avoir vérifié qu'aucune rangée de devis ne compte sur la minuscule.
- [ ] Le commentaire de la publication dit « à chaque coupure » : une photo
  envoyée par `expo-file-system` y reste hors du correctif (COMP-4).
- [ ] Le contrôle des messages bruts : des écritures lui échappent encore
  (`e?.message`, une variable intermédiaire, plus de 160 caractères,
  `Alert.alert`, `catch (erreur)`…), il compte par fichier et non par
  endroit, il ne vérifie pas la raison, et un commentaire `//` en fin de
  ligne le fait rougir à tort (CTL-3, CTL-9, CTL-10). La règle « fetch
  failed: » n'est éprouvée que sur des formes où le préfixe est en tête
  (CTL-4) ; la garde de forme d'Expo lit les fichiers bruts, commentaires
  compris (CTL-6) ; la bande n'est gardée que contre « dernière visite »
  écrit exactement (CTL-7) ; trois libellés en disent un peu trop (CTL-8).

### Après l'étape 2c-3b-0 — ce qui reste (10/12/2026)

L'étape 0 de 2c-3b (`11630d1`, `3e42dfd`) a été relue une fois
(« Accélérer ») sous deux angles, les contrôles (CTL) et le code (COD), un
contradicteur par constat. Aucun constat grave au sens d'« Accélérer » ;
deux « moyens » corrigés par le commit des corrections, le reste écrit
ici. Rien de tout cela ne se voit sur votre téléphone : ce sont des gardes
pour 2c-3b, avant qu'un devis ne se fige.

**(a) Corrigé par la relecture**

- [x] **CTL-1 — le code du gabarit se rangeait dans un fichier qu'on
  régénère.** La règle « une page ne change jamais sous le même numéro de
  gabarit » comparait le code d'aujourd'hui à `apercu-empreintes.json`, un
  fichier que `--figer` réécrit. MESURÉ : une ligne de plus dans `echapper`
  (une désignation qui contient le caractère U+2028 s'imprime autrement,
  sans qu'aucune page du corpus ne change) passait par trois chemins sans
  un seul « ✘ » — le fichier retouché à la main (`"gabarit":5` → 4) puis
  `--figer` ; le numéro monté à 6 puis redescendu à 5, avec un `--figer`
  chaque fois ; le fichier supprimé puis un « premier --figer » (et
  `npm run verifier` 60 sur 60). Pourquoi c'était à corriger maintenant : à
  partir de 2c-3b-2, ce serait un devis VALIDÉ recomposé par un autre code
  sous le même numéro. **La correction** : une table `CODES_DU_GABARIT`
  écrite EN DUR dans `verifier-apercu` (`5: '40fefb0f…'`), qui ne lit jamais
  le fichier figé ; B.15 exige, sans et avec `--figer` (avant d'écrire,
  fichier absent compris), que le code d'aujourd'hui soit celui que la
  table donne à `VERSION_GABARIT`, et que ce numéro soit le plus grand de la
  table. Monter `VERSION_GABARIT`, c'est AJOUTER son entrée (le refus
  imprime le code à recopier). Éprouvé dans un clone : les trois chemins, la
  retouche directe de la valeur, l'entrée 5 changée, et la redescente sont
  refusés ; la montée légitime passe ; et sans la table, chacun repasse (le
  trou revient). Le message de `--figer` dit désormais où est chaque valeur
  (« 5 dans le fichier figé, 6 dans le code ») : il disait « version
  « gabarit » changée » quand seul le fichier avait été retouché (CTL-7).
  **Le message du commit `11630d1` est incomplet** : « retirer la clé … ne
  la rouvre pas » était vrai, mais SUPPRIMER le fichier la rouvrait, jusqu'à
  cette correction. Un message de commit ne se récrit pas ; c'est ici qu'on
  le dit. **Une porte de sortie, écrite dans le contrôle** : si la FORMULE de
  l'empreinte change (une mise à jour de `typescript`, la correction de
  CTL-2 ci-dessous), toutes les entrées changeraient sans que le code ait
  bougé ; ce jour-là seulement, on monte `VERSION_GABARIT`, ou on récrit les
  entrées dans le même commit avec la preuve, par l'ancienne formule, que le
  code n'a pas bougé. **Ce qu'elle ne couvre pas** : le tampon
  (`tampon-apercu.js`, `format-a4.js`) a le même trou ; la même table vaudra
  pour lui en 2c-3b-2 (CT-11).
- [x] **CTL-4 — le plafond du `.hbc` jugeait la LIGNE, pas qu'elle compte un
  échec.** MESURÉ : la comparaison du plafond remplacée par une ligne
  `console.error` qui écrit le même « ✘ » sans compter d'échec,
  `lire-exports` rendait 0 et « ✔ Les quatre paquets se lisent comme il
  faut » sur un vrai `.hbc` de 8 127 734 octets, et `verifier-atelier`
  restait vert. Le plafond est une alarme qu'Opus s'est fixée (le dépasser
  ne casse rien), mais une alarme qui sonne sans compter ne sert à rien.
  **La correction** : pour chacun des deux faux paquets, le bilan
  « ✘ N vérification(s) en échec » doit annoncer autant d'échecs que de
  lignes « ✘ » écrites, le code doit valoir 1, et le plafond + 1 doit donner
  exactement UN échec de plus que le plafond ; le faux `.hbc` commence par
  les huit octets de l'en-tête Hermes (sinon une comparaison qui exempterait
  le vrai bytecode passerait). Éprouvé : la ligne non comptée, l'exemption
  Hermes et « le plafond × 2 » sont refusés ; la règle du compte et
  l'en-tête, retirés proprement (sans alerte du linter), sont chacun la
  SEULE garde de leur défaut.
- [x] **CTL-6 et COD-3, en partie — une copie de `cheminsQuiDifferent`
  revenue dans un fichier publié passait.** Une marque de plus dans
  `lire-exports`, « (racine) », une chaîne du code de la fonction écrite
  dans ce seul fichier de `src/`. Éprouvée : absente du `.hbc` publié
  d'aujourd'hui, présente dans le paquet de développement ; et une copie de
  la fonction ajoutée à `instantane-devis.js` (export iOS refait dans un
  clone) fait rougir `lire-exports` deux fois, alors que `verifier-apercu`
  reste à 0. C'est une garde de l'oubli : une copie qui changerait ce
  littéral lui échapperait. Le reste est en (b).
- [x] **CTL-7, en partie** : le commentaire de `messageClair`
  (`erreurs.js`) disait « OP003 reste réservé au devis remis » puis citait
  OP003 avec 2c-3b, et rangeait OP003 et OP028 à OP034 parmi les codes qui
  « portent déjà leur phrase » alors que la base ne les lève pas encore
  (ils naîtront avec 2c-3b-1 et 2c-3b-3) : récrit. Et une espace perdue
  (`const EN_TETE_EMPREINTES ='…'`) remise. Commentaires seulement : rien ne
  change dans l'application.
- [x] **COD-7, en partie** : le commentaire d'`estUnRefusDefinitif` dit
  désormais que « définitif » ne veut dire que « pas de Réessayer », et que
  « Ranger le document » après un OP034 est un AUTRE geste, qu'aucune
  réponse de cette fonction ne doit cacher. Le reste est en (b).
- [x] **COD-4, en partie** : le commentaire de `lire-exports` disait le
  dossier temporaire de l'export « de longueur presque fixe » ; il dit
  maintenant que sa longueur suit le `TMPDIR` (un caractère pour un octet)
  et varie d'un ou deux octets d'un export à l'autre (MESURÉ par la
  contre-relecture). La note du poids est corrigée plus haut, dans « Après
  l'étape 2c-3a », (g).

**(b) Ce qui reste, et pourquoi ça attend**

- [ ] **CTL-2 (mineur) — l'empreinte du code est aveugle aux sauts de ligne
  qui changent le sens.** En JavaScript, un saut de ligne juste après
  `return` fait rendre `undefined` (le point-virgule est inséré tout seul).
  MESURÉ : `return u;` → `return⏎ u;`, ou un commentaire de bloc sur deux
  lignes après `return`, gardent la même empreinte (`40fefb0f…`).
  Aujourd'hui le cliquet du linter attrape les trois exemples de la
  relecture (`no-unused-expressions`, `no-unreachable`), et une forme qu'il
  ne voit pas (`if (…) return⏎ appel(…)`) n'existe qu'à des lignes que le
  corpus atteint (une page changerait). Pourquoi ça attend : la correction
  change la FORMULE, donc toutes les entrées de `CODES_DU_GABARIT` ; elle se
  fait avec la montée 5 → 6 de 2c-3b-2. Et la correction proposée (un
  drapeau « précédé d'un saut de ligne » sur chaque jeton) est trop large :
  couper une longue ligne monterait la version, donc une migration. Le
  drapeau ne se pose qu'au jeton qui suit `return`, `break`, `continue`,
  `yield`, `throw`, `async`, et aux jetons `++` / `--` (la contre-relecture).
- [ ] **CTL-3 (mineur) — l'auto-épreuve de la formule ne prouve sa
  sensibilité qu'aux chaînes et aux nombres.** MESURÉ : une formule qui
  oublierait le texte des noms, des mots-clés, de la ponctuation, des
  expressions régulières ou des gabarits HTML garde l'auto-épreuve verte ;
  elle est refusée aujourd'hui par la table, mais passerait dans le commit
  qui ajoute une entrée. La correction : une variante « avec effet » par
  genre (un mot d'un gabarit, un nom renommé, `true` → `false`, un `===` →
  `!==`, `/&/g` → `/&/gi`) et aucun genre « autre ». À faire avec CTL-2 :
  c'est la même formule.
- [ ] **CTL-5 (mineur, d'avant l'étape 0) — la liste des refus définitifs
  n'est jugée que pour OP003 et OP027 à OP034.** MESURÉ : la liste réécrite
  sans OP013, OP019, OP020, OP021, OP025, `npm run verifier` reste à 60 sur
  60 ; un OP020 redeviendrait « Réessayer », qui rend la même réponse (un
  bouton inutile, pas une donnée perdue). La correction : juger l'ensemble
  exact, OP000 à OP099, écrit une fois en toutes lettres dans
  `verifier-devis`. Pourquoi ça attend : c'est un trou de contrôle, pas un
  défaut ; à faire avec 2c-3b-1, qui fera naître OP028 et suivants.
- [ ] **CTL-6, le reste (mineur)** : H.4 de `verifier-apercu` ne garde que
  les LIGNES qui appellent `cheminsQuiDifferent`, pas l'endroit où elle est
  DÉFINIE ; la marque « (racine) » le couvre pour l'oubli. La correction
  complète : exiger que `cheminsQuiDifferent` et `lignesDeLaComparaison`
  soient définies dans `empreintes-apercu.js` et nulle part ailleurs dans
  `src/`. Et un fichier NEUF de `src/`, importé en haut, échappe à H.4
  (CT-9, LU). À faire si le poids redevient serré.
- [ ] **COD-3, le reste (mineur)** : les marques de développement ne sont
  cherchées que dans le `.hbc` iOS, jamais dans l'Android (MESURÉ à la main :
  absentes aujourd'hui). Le JavaScript publié des deux vient du même code,
  sauf un fichier `.android.js` ou un `Platform.OS` : la vérification vaut
  peu, mais elle est d'une ligne de plus dans `lire-exports`.
- [ ] **COD-1 et COD-2 (mineurs), à décider ENSEMBLE.** COD-1 :
  `listesNecessaires` (`devis.js`) n'a plus d'appelant depuis que la branche
  « liste non lue » est retirée, elle part quand même dans le paquet publié
  (son nom est dans les `.hbc` iOS et Android), et deux de ses commentaires
  sont devenus faux (le sien, et celui de `lieuxDuDevis`). COD-2 : une liste
  `null` (au lieu de `[]`) donne aujourd'hui une page qui demande de
  compléter ce que l'artisan a complété (« [à compléter : le label des
  travaux cochés…] »), au lieu d'un refus — INATTEIGNABLE aujourd'hui
  (`formeDeLaBase` refuse une liste qui n'est pas un tableau, la
  démonstration passe `[]`). Les deux corrections se contredisent : faire
  refuser seulement une liste NÉCESSAIRE demande `listesNecessaires`, que
  COD-1 retire. La plus simple, éprouvée par la contre-relecture (aucune
  page ni empreinte ne change) : `documentDuDevis` refuse toute liste qui
  n'est pas un tableau, et `listesNecessaires` est retirée avec ses deux
  commentaires. Pourquoi ça attend : c'est du code publié (`src/`), à faire
  avec 2c-3b-2, qui touche ce chemin.
- [x] **COD-7, le reste (mineur)** : OP003, devenu définitif, mène la ligne
  à « Non enregistrée — La corriger » sous une phrase de la base qui dit
  « Ce devis est validé … il ne se modifie plus » : un bouton qui contredit
  la phrase. Sans effet tant qu'aucun devis n'est validé. À faire avec la
  fiche, en 2c-3b-4 : une nature `'valide'` dans `refusDeLaLigne` (aucun
  bouton, la phrase de la base, la saisie qui se referme sur la fiche).
  > **21/12/2026 — fait AUTREMENT, en 2c-3b-4a (`0a46ed1`)** : un OP003
  > rapporté par la file d'écriture referme la saisie sur la fiche du devis
  > validé, avec la phrase de la base (l'« écoute » de
  > `SaisieDevisScreen.js`). Son identifiant a été corrigé pour un brouillon
  > né dans la séance par `c04dcd9` (2c-3b-4b), et F.6 septies (`3ed50ac`)
  > le fait tourner. Aucune nature `'valide'` n'a été
  > ajoutée à `refusDeLaLigne` : la rangée « Non enregistrée — La corriger »
  > peut se voir l'instant avant la passation (LU, pas vu à l'écran).
- [ ] **Le message du commit `11630d1`** dit vraie la règle « retirer la clé
  ne la rouvre pas » sans dire que supprimer le fichier la rouvrait : écrit
  en (a), corrigé par la table.

### Après l'étape 2c-3b-1 — ce qui reste (10/12/2026)

La migration 1 de 2c-3b (`f6dd0eb`, `cc40b10`) — la base qui sait valider un
devis : le numéro, le bloc figé, le compteur — a été relue une fois
(« Accélérer ») sous trois angles, la sécurité (SEC), la concurrence (CON) et
les contrôles (CTL), un contradicteur par constat. Aucun constat grave ; les
« moyens » sont corrigés par le commit des corrections, avec deux cas d'essai
de plus qui ne coûtaient presque rien ; le reste est écrit ici. **Rien n'est
encore appliqué sur la vraie base, et rien ne se voit sur votre téléphone** :
aucun écran ne valide encore un devis (ce sera 2c-3b-4b).

**(a) Corrigé par la relecture**

- [x] **SEC-1 — l'éditeur SQL validait un devis HORS de `valider_devis`.**
  MESURÉ sur `cc40b10` : un bloc figé posé à la main, puis le statut
  « remis » et un numéro, passaient (`INSERT 0 1`, `UPDATE 1`) sans toucher
  au compteur ; la vraie validation suivante échouait alors sur l'index du
  rang, en anglais (23505). Et un bloc égaré sur un BROUILLON faisait échouer
  sa validation (23505) sans pouvoir être retiré (OP003). Trois commentaires
  disaient le contraire (« par rien d'autre », « même l'éditeur SQL »).
  **La correction** : le figeage exige le bloc ET un compteur qui couvre le
  rang ; un bloc ne naît qu'avec l'empreinte de SA photo ; un bloc égaré sur
  un brouillon se retire. Cas 11 g à 11 h de l'essai 55. **Ce qu'elle ne
  couvre pas, et c'est dit dans `schema.sql`** : un superutilisateur qui fait
  taire les déclencheurs, ou qui pose À LA FOIS un bloc juste et un compteur
  (MESURÉ : ça passe) — c'est une garde contre l'erreur, pas contre un geste
  délibéré. **Un écart à la correction proposée** : le contrôle
  `f.pro_id = new.pro_id` n'a pas été ajouté, la clé étrangère composée du
  bloc l'impose déjà (23503, MESURÉ). Et `verifier-portes` a réclamé ce
  qu'il fallait : le déclencheur du bloc appelle désormais
  `empreinte_de_l_apercu`, donc cette fonction doit rester exécutable par
  qui écrit ; elle entre dans la liste des « gardiennes » de l'essai 43.
- [x] **CON-1 — la validation et la suppression du compte s'interbloquaient
  dans l'autre ordre.** MESURÉ sur `cc40b10` : un devis lié à une demande
  (ou à une urgence) reçue ; l'artisan supprime son compte pendant qu'il le
  valide → « deadlock detected » (40P01), une des deux opérations annulée.
  La cause : la suppression vide d'abord le lien du devis (elle le
  verrouille), puis touche la fiche ; la validation prend la fiche, puis le
  devis. **La correction** : `preparer_suppression_compte()` prend la fiche
  en PREMIER. MESURÉ après : la suppression passe (environ 3 s avec le
  témoin), la validation attend puis répond « Ce devis n’existe pas, ou il
  n’est pas le vôtre. » (OP027), et il ne reste rien du compte. Une
  procédure de plus, **P4 b**, rejoue les deux liens à chaque passage de
  `npm run essais-sql` (47 entrées). Sa livraison a un obstacle : voir (b).
- [x] **CTL-2 — le bloc figé n'était éprouvé que sur UNE colonne.**
  L'empreinte, le statut d'Opus, la composition, le gabarit, et (trouvé par
  la contradiction) le devis du bloc pouvaient changer sans que rien
  rougisse. Le cas 11 b quater éprouve CHAQUE colonne hors des quatre du
  document, la liste LUE dans le catalogue (sept aujourd'hui) : une colonne
  ajoutée demain y entre seule.
- [x] **CTL-4 — sept comportements de `valider_devis` n'étaient gardés que
  par la copie de son corps entier** (le logo JPEG, le logo à la borne de
  l'espace, l'attestation cherchée dans le bon espace, l'empreinte vide,
  OP030 avant OP029, la composition hors de la liste, le blocage d'un tiers
  sans effet) : la section 23 de l'essai 55.
- [x] **CTL-5 — aucun essai n'exécutait le CONTENU des deux clés nouvelles de
  l'export** (`mes_devis_valides`, `numerotation_de_mes_devis`) : cas 2 e et
  2 f ; le commentaire de `verifier-lectures` qui laissait croire le
  contraire est corrigé.
- [x] **CTL-1 et CTL-3 (mineurs, mais leurs cas étaient prêts)** : la porte
  « seulement vers vide » d'un devis validé est éprouvée aussi pour la
  demande et l'urgence (22 quater, 22 quinquies) ; un compteur qui change
  d'année ou d'entreprise est refusé (11 d quater).
- [x] **CTL-6** : le libellé et le commentaire de la garde « nommées quand on
  validera » (`verifier-legal`) disent qu'il faudra DÉPLACER les quatre
  colonnes. **CTL-9** : l'en-tête de l'essai 55 dit ce qu'il juge en SQL
  (les refus d'Opus) et ce que juge l'oracle (les 42501).
- [x] **CON-4 (une ceinture)** : la migration, construite hors du dépôt,
  refuse tout si un index `idx_devis_rang` ou `idx_devis_numero` existe déjà
  sans être l'index unique PARTIEL attendu (MESURÉ : un index ordinaire posé
  → migration refusée, rien de créé). Un index ordinaire fait interbloquer la
  procédure P3.
- [x] Éprouvé par 22 sabotages joués dans un clone : chacun est refusé par le
  cas qui le vise (le journal nomme le cas ; la suppression qui ne prend
  plus la fiche, par P4 b : 40P01), sauf deux variantes de l'export (Y8b,
  Y8c : le filtre de l'artisan retiré), sans effet sous la RLS dans l'essai,
  et que seule `verifier-lectures` voit (mesuré : les 47 essais verts,
  `npm run verifier` rouge par elle). Et deux NEUTRALISATIONS — le défaut
  ET le cas qui le garde retirés ensemble, l'oracle refigé — restent vertes
  partout (MESURÉ : `npm run essais-sql` et `npm run verifier` à 0) : le
  compteur que `fige_le_devis` exige n'est gardé que par le cas 11 g, et le
  verrou de la fiche dans `preparer_suppression_compte()` que par la
  procédure P4 b. Retirer l'un de ces deux gardiens se décide.

**(b) Ce qui reste**

- [x] **La livraison de CON-1 : le connecteur ne peut pas envoyer
  `preparer_suppression_compte()`.** Son corps porte 18 lignes qui commencent
  par `delete from` ; le connecteur Supabase refuse un texte qui contient un
  tel ordre, même dans un corps de fonction (règle mesurée le 03/10, voir
  CLAUDE.md). Cette fonction n'avait pas changé depuis le 29/09, avant qu'on
  le sache. **Construit, hors du dépôt** : la fonction seule (aucune barre
  oblique inverse), à coller par vous dans Supabase → SQL Editor, le même
  jour que la migration 1 ; une lecture de son corps par le connecteur de
  lecture le confirmera ensuite. Pourquoi c'est à décider maintenant : sans
  elle, la vraie base garde l'interblocage, et `schema.sql` serait en avance
  sur la base — le défaut que ce projet a déjà payé. Sans effet tant
  qu'aucun écran ne valide : **au plus tard avant 2c-3b-4b**. *Relevé le
  12/12 à 13 h 11 UTC : pas encore collée* (le md5 du corps vaut toujours
  `b5267c6b…` ; voir « Après l'étape 2c-3b-2 », (c)).
  > **21/12/2026 — fait : collée par vous le 17/12/2026**, depuis la pièce
  > refaite à l'octet près depuis `schema.sql` (`fa4b05e`). Relue par sa
  > forme : le md5 du corps vaut `4ec0a271…` parce que le texte collé depuis
  > Windows porte 69 retours chariot ; sans eux, `771f8a43…`, exactement le
  > corps attendu ; les droits n'ont pas changé. Rien à recoller. La
  > correction de CON-1 existe sur la vraie base depuis le 17/12.
- [ ] **CONTRE-SEC-1 (moyen, une décision) — un devis se VALIDE avec
  « [à compléter : …] » sur sa page.** MESURÉ par la contradiction : une RC
  professionnelle échue dont le fichier existe, une liste « Pour le
  remettre » vide, et `valider_devis` numérote un devis dont la page porte
  « [à compléter : la nouvelle attestation de votre responsabilité civile
  professionnelle…] » — le crochet sans clé connu depuis 2c-2 (voir « Après
  l'étape 2c-2 »). Jusqu'ici, ce n'était qu'un aperçu ; un devis validé ne se
  corrige plus, et partira chez le client en 2c-4. La seule garde possible
  est un POINT de la liste posé par la base (une assurance échue que la page
  citera) : il change `motifs_refus_remise`, donc `cas-remise.json`, le
  miroir et la parité. **Une condition de 2c-3b-4b**, à trancher avec vous.
  > **21/12/2026 — tranché le 15/12 (« L'application refuse
  > (Recommandé) ») et construit en 2c-3b-4b** : la règle 9 de
  > `peutValider` ne montre pas le bouton tant que la page porte un crochet
  > à compléter (`marqueursSurLaPage`). **Reste ouvert côté BASE** : un
  > appel direct à `valider_devis` (un client modifié) passe encore ; voir
  > « Après l'étape 2c-3b-4b », (c).
  > **24/12/2026** : 2c-4b ne recompte pas les crochets à l'envoi (T15 du
  > cahier 2c-4 v3) : un devis validé par un client modifié partirait tel
  > quel. Reste ouvert côté base.
  > **02/01/2027** : ne PAS le fermer côté base tel quel. Le cas mesuré ici, une
  > assurance échue, est celui que « Prévenir sans bloquer » demande de laisser
  > passer pour la décennale : voir « Après l'étape 2c-5b », « Ce qui vous
  > attend ».
- [ ] **SEC-3 (mineur, et plus large qu'écrit) — OP032 refuse pour un fichier
  que la page ne cite pas** : l'attestation manquante d'une RC pro, même
  VALABLE, ou le certificat d'un signe de qualité échu, bloquent la
  validation de TOUS les devis de l'entreprise (MESURÉ par la
  contradiction). La correction : ne chercher que les fichiers que la page
  cite. Pourquoi ça attend : elle touche `valider_devis` et doit se décider
  avec CONTRE-SEC-1, qui va dans l'autre sens ; avant 2c-3b-4b.
  > **21/12/2026 — PAS fait en 2c-3b-4b** (aucune migration dans 4b ; le
  > plan v2 de 4b, §13, le laisse ouvert : il ne mord pas aujourd'hui,
  > MESURÉ par sa critique). Reste ouvert ; voir « Après l'étape 2c-3b-4b »,
  > (c).
- [x] **SEC-2 (mineur)** — fait en 2c-3b-3 (`57a98c1`) : quand le lien d'un devis VALIDÉ passe à vide (un
  client qui quitte Opus), sa date « modifié » change — « Mes devis » est
  trié par elle, et la mémoire des prix la cite ; et la ventilation par taux
  d'un devis validé (`devis_tva`) n'est pas figée : l'éditeur SQL la récrit,
  puis la même cascade recopie un faux total dans le devis (MESURÉ). Le bloc,
  lui, garde la photo. La correction (un retour en tête de `tient_le_devis`
  pour un devis validé, et un déclencheur de figeage sur `devis_tva`) est
  mesurée par la contradiction ; elle change la forme entière de
  `tient_le_devis` dans les contrôles : avec 2c-3b-2 ou 2c-3b-3.
- [ ] **SEC-4 (mineur)** : le refus OP031 (le client vous a bloqué) se
  contourne en détachant la demande du brouillon ; l'empreinte ne change même
  pas. C'est la limite déjà écrite (le blocage suit un compte, pas une fiche
  du carnet), maintenant dite dans le commentaire de la validation. La
  question se posera vraiment à l'envoi : pour 2c-4.
  > **24/12/2026 — pour l'envoi, tranché par 2c-4** (T14 du cahier v3) : un
  > blocage n'arrête pas l'envoi d'un devis déjà validé, qui passe par les
  > applications du téléphone, hors d'Opus ; la CGU « Bloquer quelqu’un » le
  > dit (phrase approuvée le 22/12). Le contournement d'OP031 à la
  > validation reste ouvert.
- [ ] **CON-2 (mineur)** : le rang suit l'ordre d'obtention du compteur, pas
  la date de validation (MESURÉ : DEV-…-0002 daté quelques millisecondes
  AVANT DEV-…-0001, deux validations simultanées du même compte). Pour un
  devis, aucune règle ne demande une suite chronologique ; c'est dit en 55.1.
  **Pour les factures**, qui en exigeront une (article du CGI cité de
  mémoire par la relecture, à vérifier) : seule une date prise sous le
  verrou du compteur ferme la fenêtre, et elle demande de refaire
  `devis_remis_check` et l'instantané.
- [ ] **CON-3 (mineur, une dette)** : la première étape de la validation
  verrouille la fiche de l'APPELANT (`auth.uid()`), pas celle de l'entreprise
  du devis. Vrai tant qu'« un compte = une entreprise » (votre décision du
  04/10) ; le jour où un compagnon validerait, l'interblocage reviendrait
  sans un mot (MESURÉ sous l'hypothèse). Et `mes_entreprises()` écrit aussi
  `auth.uid()` en dur : la promesse « une seule fonction à changer » est
  déjà fausse d'une fonction. C'est dit dans le commentaire.
- [x] **CON-5 (mineur)** — fait en 2c-3b-3 (`57a98c1`) : l'essai 55 n'attend pas que minuit du 31 décembre
  à Paris soit passé (les procédures, si) : environ une seconde par an où il
  rougirait sur un dépôt juste (MESURÉ sous une horloge fausse). La
  correction, mesurée par la contradiction, se fera avec la prochaine
  retouche de l'essai 55.
- [x] **CTL-7** : le message de `cc40b10` présente sa liste de trous comme
  complète ; d'autres ont été mesurés depuis (CTL-1 à CTL-5, fermés ici).
  C'est dit dans la section 2c-3b de CLAUDE.md (13/12).
- [ ] **CTL-8 (mineur)** : la phrase d'OP029 (« ce devis a changé depuis
  votre aperçu… ») oublie une cause : une règle d'Opus (le jour où `STATUT`
  quitte `'essai'`, chaque aperçu ouvert avant fera dire à l'artisan qu'il a
  changé quelque chose). Ses copies : `schema.sql` (55.7),
  `REFUS_VALIDATION` dans `src/lib/erreurs.js`, `PH_OP029` de l'essai 55, le
  corps copié dans `verifier-legal`, et l'oracle. Elle touche `src/` : avec
  les textes de 2c-3b-4b.
  > **21/12/2026 — PAS fait en 2c-3b-4b** : la phrase d'OP029 vit aussi
  > dans `schema.sql`, donc la changer demande une migration (le plan v2 de
  > 4b, V2-j), et 4b n'en a aucune. Reste ouvert.
- [ ] **Un commentaire de `schema.sql` en dit trop (relevé le 13/12 par la
  relecture de la documentation)** : celui de 49.4 octies dit que « seul un
  superutilisateur qui fait taire les déclencheurs » passe outre le
  figeage. C'est faux, et 55.5 le dit juste : l'éditeur SQL qui pose AUSSI
  un compteur passe lui aussi (MESURÉ, message de `6ecc469`) — une garde
  contre l'erreur, pas contre un geste délibéré. Un commentaire seulement :
  à corriger avec la prochaine retouche de `schema.sql` (2c-3b-3).
- [x] **Vu en passant (LU)** : « Reprendre le brouillon le plus récent »
  (`devisDeLaDemandeSupabase`, `api.js`) ne filtre pas les devis validés ; le
  jour où un devis lié à une demande sera validé, il serait proposé comme un
  brouillon, et chaque écriture recevrait OP003. Pour 2c-3b-4.
  > **21/12/2026 — fait en 2c-3b-4a (`0a46ed1`)** : la lecture rend le
  > statut, le numéro et la date de validation ; « Reprendre » ne propose
  > qu'un brouillon, et un devis validé s'ouvre par « Ouvrir », sur sa fiche
  > (LU dans `api.js`, `devis.js` et `OpusApp.js`).

**(c) Livrée sur la vraie base (11/12/2026)**

- [x] **La migration 1 est appliquée** (migration
  `lot_2c_3b_1_valider_devis`, avec votre accord, Opus fermé sur les deux
  iPhone), sous forme gardée : la base a vérifié l'empreinte du texte
  (`8a69723d…`) avant d'exécuter. Relevé avant, puis relevé après : identique
  à la répétition, sauf trois écarts prévus (la version de PostgreSQL 17 ; le
  droit MAINTAIN de `postgres` et `service_role` sur les deux tables neuves ;
  `preparer_suppression_compte`, inchangée, voir (b)). Aucune ligne réécrite :
  vos 3 devis, leurs 11 lignes, `emetteur` et les fiches pro gardent leurs
  empreintes `id:xmin`. **Les avertissements des commits `f6dd0eb`,
  `cc40b10` et `6ecc469` (« NE PAS FAIRE git pull AVANT LA MIGRATION
  2c-3b-1 ») ne valent plus.**
- [x] **L'essai sur la vraie base (§10.1 du cahier)**, le 11/12 de 16 h 55 à
  17 h 04 (heure de Paris), par le chemin de l'application, trois comptes
  jetables à Brest (l'artisan A sur la preuve SIRET d'essai qui porte un n°
  de TVA publié par l'annuaire, pour ne pas appeler VIES) : 161
  vérifications, 160 justes, 1 en échec par la faute du script (une
  acceptation écrite à la main sans l'en-tête qui demande la ligne en
  retour) ; 186 requêtes, aucune reprise. DEV-2026-0001, puis la même
  validation rendue telle quelle ; OP027, OP028, OP029, OP030 (avant OP029),
  OP031, OP032 (logo absent, et logo de 2 281 168 octets entré par la COPIE
  du stockage), OP003 à chaque retouche d'un devis validé, 403 sur les
  colonnes calculées et sur les deux tables neuves ; la fiche client
  supprimée sous un devis validé ; un devis validé supprimé, le compteur
  gardé (le suivant a pris 0003) ; l'export ; le ménage par
  `preparer_suppression_compte` (l'ANCIENNE) puis la fonction `compte`, sans
  erreur, avec deux devis validés. Relevé de fin identique au départ.
  Contrôlé par un second agent : « fidèle avec réserves » (des
  vérifications qui ne portent qu'un booléen, 41 qui comparent deux relevés
  recopiés, aucun horodatage dans le journal des requêtes) ; son propre
  relevé de fin confirme.
- [ ] **Les deux preuves SIRET d'essai** restent (le connecteur refuse un
  `delete`) ; elles expirent le 12/12/2026 à 15 h 50 UTC.
- [ ] **Vu par le contrôleur, sans rapport avec l'essai** : un fichier de
  70 octets dans `avatars`, déposé le 29/09/2026, sous un dossier qui
  n'appartient plus à aucun compte. Un reste ancien, à retirer par vous
  depuis Supabase → Storage si vous le souhaitez.
- [ ] **Pas vérifié sur la vraie base** : OP003 « déjà validé (n° …) » avec
  une autre empreinte, OP033, OP032 pour une attestation absente, un devis
  lié à une urgence, deux validations simultanées, le passage d'une année,
  les colonnes du document rangé (2c-3b-3).
  > **21/12/2026 — en partie mesuré** : OP003 « déjà validé (n° …) » avec
  > une autre empreinte (l'essai de 4b sur la vraie base, 17/12, par l'API),
  > et les colonnes du document rangé (écrites et relues sur la vraie base
  > le 14/12, puis le 17/12). Restent : OP033, OP032 pour une attestation
  > absente, un devis lié à une urgence, deux validations simultanées, le
  > passage d'une année.

### Après l'étape 2c-3b-2 — ce qui reste (11/12/2026)

L'étape 2c-3b-2 (`7405b0a`, `125e583`, `a50c331`) — la page d'un devis
VALIDÉ (le gabarit 6), l'aperçu en un seul appel à la base, et l'exemple
« devis validé » d'Opus Dev — a été relue une fois (« Accélérer ») sous trois
angles, la page (PAGE), le téléphone (TEL) et les contrôles (CTL), un
contradicteur par constat. Aucun constat grave. Les « moyens » sont corrigés
par le commit des corrections ; quelques mineurs qui tenaient en une ligne
aussi ; le reste est écrit ici, avec sa preuve et la raison pour laquelle il
attend. **Rien de tout cela ne se voit encore sur votre téléphone** : aucun
écran n'affiche la page d'un vrai devis validé avant 2c-3b-4 ; seul l'exemple
d'Opus Dev la montre.

**(a) Corrigé par la relecture**

- [x] **PAGE-1 et CTL-2 — la marque « Document d’essai — sans valeur »
  n'était éprouvée qu'en statut « essai ».** MESURÉ : le statut écrit en dur
  à « essai » dans `composerLeDevisValide` laissait `verifier-apercu` et
  `npm run verifier` verts — le jour où Opus quittera l'essai, chaque devis
  validé aurait imprimé « sans valeur ». **K.7** compose le MÊME bloc sous
  les quatre statuts que la base permet, en mode « apercu » (un vrai devis
  validé) et « exemple », et juge par un oracle écrit en toutes lettres : la
  marque d'essai si et seulement si « essai », la boîte réservée quand plus
  rien n'est visible, les textes passés au tampon égaux aux marques de la
  page, et la page égale à celle de la porte du bas.
- [x] **PAGE-2 — K.6 (les coupures de page, dans `mesure-apercu`) ne mesurait
  que l'exemple.** MESURÉ : la réserve des marques retirée
  (`display: none`), K.6 restait à « 0 écart » ; en statut « micro », 127
  devis sur 174 changeaient de coupures. K.6 joue désormais quatre
  variantes : exemple/essai, apercu/essai, apercu/micro, apercu/societe —
  486 devis, 0 écart ; le même sabotage y fait 127 écarts. En mode
  « apercu », la présentation se pose dans la fiche « Mon entreprise » des
  deux côtés (un vrai devis validé n'en reçoit jamais d'autre, la
  composition LÈVE : la correction écrite par la relecture aurait levé).
  K.6 juge aussi les marques des deux pages : il voit maintenant le défaut
  de PAGE-1, hors de `npm run verifier`.
- [x] **PAGE-3 — la phrase d'un bloc d'une autre version poussait à
  SUPPRIMER un devis validé.** MESURÉ : un bloc PLUS RÉCENT (validé par une
  application plus récente, ce qui arrivera dès qu'un gabarit montera)
  recevait « Une version d’Opus qui sait refaire ce document n’existe plus
  sur ce téléphone : vous pouvez le garder tel quel, ou le supprimer. » —
  alors qu'une mise à jour d'Opus suffit, et qu'un devis validé supprimé
  laisse un trou dans la numérotation. Il reçoit désormais sa phrase à lui :
  « Ce devis a été validé avec une version d’Opus plus récente que celle de
  ce téléphone : mettez Opus à jour pour refaire ce document. Votre devis,
  lui, reste validé ; son numéro et ce qu’il contient sont gardés. » (sans
  « supprimer »). **Texte proposé par la relecture : à vous montrer**, voir
  (b). K.2 juge les deux phrases mot pour mot.
- [x] **TEL-1 — `mesure-devis` attendait encore six exemples.** MESURÉ : sa
  section « Mes devis » rougissait sur le septième (« Exemple : devis
  validé »), la faute exacte que son commentaire raconte pour M2. Sept
  désormais ; rejouée au navigateur : verte.
- [x] **CTL-1 — le numéro d'un devis validé n'était éprouvé qu'avec
  « 0001 ».** MESURÉ : une composition qui passait toujours
  « DEV-<année>-0001 » laissait tout vert (seule `mesure-apercu`, lancée à la
  main, le voyait). **K.8** compose « DEV-AAAA-0042 » et « DEV-AAAA-12345 »
  par la porte de la composition : la boîte du rang, le titre, le « Bon pour
  accord », le pied et le titre du PDF portent CE numéro. Et C.7 bis exige
  qu'un rang à cinq chiffres soit SUR la page. (« Aucun 0001 » tout court
  aurait rougi sur une page juste : le SIRET de l'exemple finit par
  « 00014 » ; les contrôles visent « DEV-AAAA-0001 » et la boîte du rang.)
- [x] **CTL-3 — le tampon d'un devis validé pouvait plafonner « Page 9 »
  sans rien faire rougir**, l'entrée 6 de sa table récrite et un `--figer`.
  **E.2 ter** tamponne un document de DOUZE pages et lit « Page k sur 12 »
  sur chacune : une garde de COMPORTEMENT, qui ne dépend d'aucune table
  (MESURÉ : le chemin « table récrite + `--figer` » est refusé). Et les
  entrées 6 des deux tables sont écrites une seconde fois dans B.15.
- [x] **Mineurs corrigés en passant** : PAGE-5 et CTL-6 (un statut du bloc
  inconnu de cette version est un refus « forme_base », plus une exception
  qui ferait proposer « Réessayer » sur un échec certain ; K.2) ; PAGE-8
  (C.6 bis refuse « ···· » sur une page validée) ; CTL-5 (G.7 compare les
  OCTETS du fichier fabriqué, plus sa longueur) ; TEL-5 (F.8 : un fichier
  voisin dont l'écriture a COMMENCÉ puis échoué est effacé avec le PDF —
  avant, le faux levait avant de créer le fichier, et la vérification était
  vraie pour la mauvaise raison) ; CTL-4 (`verifier-atelier` exige que les
  seuls « ✘ » de `lire-exports` sur un dossier vide soient les quatre
  journaux absents : une copie du code d'Opus Dev glissée dans un fichier
  publié rougit dès `npm run verifier`, plus seulement sur GitHub) ; TEL-3
  (deux commentaires disaient « la liste ne bloque jamais l'aperçu » : une
  ERREUR de la liste, dans la base, refuse l'aperçu entier) ; le commentaire
  de `PHRASES_DU_DEVIS_VALIDE`, qui disait que l'étape « module » disait la
  même chose qu'un aperçu (faux : voir PAGE-4 ci-dessous).
- [x] **Éprouvé** : chaque correction rejoue son sabotage, refusé par la
  vérification qu'elle ajoute (R1, R3, R4, R4 b, R2, la séance qui passe
  « 0002 », une troisième place « ···· », T12, AL2 b, la réserve retirée, la
  phrase unique, la comparaison inversée, la garde du statut retirée). Les
  NEUTRALISATIONS (le défaut ET sa vérification retirés ensemble) : K.7, K.8,
  G.7 (les octets), F.8 (le voisin commencé) et les deux nouvelles
  vérifications de K.2 sont, dans `npm run verifier`, la SEULE garde de leur
  défaut (ceux de K.7 et de K.8 se voient aussi dans `mesure-apercu`, qui ne
  tourne ni dans `npm run verifier` ni sur GitHub) ; E.2 ter est doublée par
  la table de B.15, et la place « ···· » par K.1 et H.6. Retirer l'une
  d'elles se décide.

**(b) Ce qui reste**

- [x] **UNE DÉCISION À PRENDRE AVEC VOUS AU DÉBUT DE 2c-3b-4 : le poids.**
  Mesuré par GitHub sur `550b609` (le 12/12, le job `verifier`) : le `.hbc`
  iOS publié fait 8 112 711 octets, **15 022 sous l'alarme** de 8 127 733.
  2c-3b-4 (la fiche, « Mes devis », le bouton, la chaîne, les textes)
  ajoutera probablement de 15 à 45 Ko (estimé par le cahier, §8) : il ne
  restera plus de marge. Deux voies, et le choix est le vôtre :
  **sortir la démonstration sans `.env` du paquet publié** (environ −103 Ko,
  MESURÉ le 11/12 dans un clone, avant l'allègement, par l'anatomie du
  paquet — X5 ; un lot à part, et une décision de produit : Opus publié sans
  `.env` n'aurait plus de démonstration — que ce mode ne serve plus en
  version publiée est DÉDUIT), ou **relever l'alarme** — une alarme qu'Opus
  s'est fixée le 01/12, pas une limite d'Apple : la dépasser ne casse rien.
  Votre décision du 02/12, « Garder la limite (Recommandé) », tient
  jusque-là ; la règle « moins de 15 000, on vous prévient AVANT » aussi.
  (La case suivante dit 15 008 : c'est le même commit, mesuré dans le
  dépôt ; 14 octets d'écart entre deux machines, dont la cause n'est pas
  établie.)
  > **21/12/2026 — décidé par vous le 14/12 : « Relever l'alarme
  > (Recommandé) »** (`f12529c` : 8 227 733 octets ; la règle des 15 000
  > octets ne change pas). La démonstration sans `.env` reste dans le paquet
  > publié : pas décidé.
  > **27/12/2026 — relevée une seconde fois, même réponse** (`9f5122d` :
  > 8 327 733 octets) ; 2c-5a en laisse 57 617.
- [x] **Le poids du paquet publié : il reste 15 008 octets sous l'alarme**
  (MESURÉ dans le dépôt, les quatre exports comme GitHub : le `.hbc` iOS fait
  8 112 725 octets, plafond 8 127 733). **La prochaine retouche de `src/`
  passera très probablement sous les 15 000** : il faudra vous prévenir
  avant, et chercher d'abord quoi alléger (le plafond ne se relève pas
  seul). Ce que les corrections ont MESURÉ, et qui montre pourquoi on ne
  peut rien prévoir : les commentaires seuls, +1 octet ; la garde du statut
  seule, +762 ; la nouvelle phrase avec la garde des versions absentes,
  +2 440 ; les deux gardes et la phrase, +1 064 ; la phrase et la garde du
  statut sans celle des versions, +655, puis +645 avec un détail plus court
  (« statut inconnu ») — c'est cette dernière qui est livrée. La taille du
  `.hbc` n'est pas additive.
  > **21/12/2026 — dépassé par la décision du 14/12** : avec l'alarme
  > relevée, puis pC (les icônes importées par sous-chemin, −198 651
  > octets, 16/12), GitHub mesure 8 074 219 octets sur `3ed50ac`, **153 514
  > sous l'alarme**.
- [ ] **PAGE-3, un écart à la correction proposée** : la relecture voulait
  qu'un bloc dont une version MANQUE (un bloc abîmé) soit refusé en
  « forme_base » plutôt que de recevoir une des deux phrases. Écrite, cette
  garde faisait passer la marge sous 15 000 (MESURÉ : 14 589) ; un bloc à la
  version absente reçoit donc la phrase d'un bloc plus ancien, comme avant.
  La base ne produit pas un tel bloc (`devis_figes.composition` et
  `.gabarit` sont `not null`) : à reprendre avec la prochaine décision sur
  le poids.
- [ ] **PAGE-3 et PAGE-11, des textes à vous montrer avant 2c-3b-4** : la
  phrase d'un bloc plus récent (ci-dessus), et, dans celles du cahier,
  « rangé » (« le document n’est pas rangé ») et « le garder tel quel »,
  peut-être trop techniques ; « Numéro du devis sur chaque page… », le nom
  de l'étape, ne dit pas le pied (comme son aînée « Marque « APERÇU » sur
  chaque page… »).
- [x] **PAGE-4 et TEL-6 — l'étape « module » d'un devis validé dit encore
  « un aperçu »** (« Cette version d’Opus ne sait pas encore fabriquer un
  aperçu : mettez Opus à jour. »). LU : `fabriquerLeDevisValide` la rend
  pour un dossier ou un fichier voisin absents, et `laChaine` l'écrit EN DUR
  pour un outil manquant (pas `phrases.module`) ; F.8 l'exige. Une phrase à
  elle (« …fabriquer ce document… ») ne suffit donc pas : il faut que
  `laChaine` lise `phrases.module`, et F.8 l'écrire en toutes lettres. Et un
  dossier ou un voisin absents sont des fautes de programmation, où « mettez
  Opus à jour » n'aide pas : un refus distinct. Pourquoi ça attend : on ne
  le voit qu'après une faute (mineur selon la contradiction), et ça touche
  `src/` (le poids) ; avec 2c-3b-4.
  > **21/12/2026 — fait en 2c-3b-4b (`2c9ddc1`)** : un devis validé a ses
  > phrases à lui (« …fabriquer ce document : mettez Opus à jour. Votre
  > devis, lui, reste validé. », et `moduleAbsent`), et la chaîne lit celles
  > de SA porte ; F.8 l'écrit en toutes lettres. Qu'un dossier ou un voisin
  > absents aient un refus DISTINCT n'a pas été vérifié ici.
- [ ] **PAGE-6 — les portes du bas composent une page validée SANS son logo
  figé.** MESURÉ : `documentDuDevisValide` + `devisHtmlValide` rendent une
  page sans logo quand le logo est illisible ; seule `composerLeDevisValide`
  refuse (la règle « jamais la page sans logo » vit là). Elle est aujourd'hui
  leur seul appelant dans `src/` : une garde en profondeur, pas une page
  fausse atteignable. Mais la référence des pages validées en fige douze qui
  ne peuvent pas exister (quatre cas M2 × trois présentations). La
  correction (`documentDuDevisValide` lève, ces cas rangés parmi les refus,
  la référence refigée par sa commande) est une décision visible : avec
  2c-3b-4.
  > **21/12/2026 — PAS fait en 2c-3b-4b** (le plan v2 de 4b, §13 : une
  > garde en profondeur, qui toucherait `document-devis.js`). Reste ouvert.
- [ ] **PAGE-7 — les phrases de l'écran autour d'une page validée parlent
  encore d'un aperçu** (MESURÉ pour un vrai devis validé) : « Le numéro et
  la date du devis se poseront quand vous le remettrez. », « …il est effacé
  quand vous fermez cet aperçu… », l'annonce « Aperçu prêt, 3 pages », le
  titre « Exemple d’aperçu », et, au navigateur, la bande « APERÇU — ce
  document n’est pas remis » au-dessus d'une page DEV-2026-0001. Acceptable
  pour l'exemple d'Opus Dev ; faux pour un vrai devis validé. **Au plus
  tard en 2c-3b-4**, avec TEL-8 (VoiceOver entend « Aperçu prêt » sur la page
  de l'exemple validé : une annonce lue dans `etat.valide`).
  > **21/12/2026 — fait EN PARTIE en 2c-3b-4b** : au navigateur, la bande
  > d'une page validée est `bandeWebValide`, jamais « APERÇU » (`5593a2c`,
  > tenu par G.4) ; un vrai devis validé ouvre sa fiche depuis 2c-3b-4a
  > (`ouvrirUnDevis`, `0a46ed1`), et, depuis 4b, son document se rouvre par
  > « Rouvrir le document », sur l'iPhone. Restent les
  > phrases d'aperçu autour de l'EXEMPLE validé d'Opus Dev, et TEL-8
  > (VoiceOver « Aperçu prêt ») : le plan v2 de 4b, §13.
- [ ] **PAGE-9 — la forme du numéro validé accepte des numéros que la base
  ne fabrique jamais** (MESURÉ : « DEV-2026-00001 », « -01234 » composés et
  tamponnés ; la base écrit `lpad(rang, greatest(4, …))`, un rang de cinq
  chiffres ne commence jamais par 0). La correction,
  `^DEV-[0-9]{4}-(?:[0-9]{4}|[1-9][0-9]{4,})$` dans trois fichiers, s'écarte
  du cahier (qui écrit `[0-9]{4,}`) et touche `src/` (le poids). Sans effet
  sur une page venue de la base.
- [x] **PAGE-10 — la phrase « introuvable » du logo figé n'est jamais
  atteinte** (LU) : `lireLeLogo` rend « adresse » pour un fichier absent,
  rangé sous « réseau » — « Réessayez dans un moment », pour toujours.
  L'espace `logos` n'a aucune règle de suppression (D5), donc le cas est
  presque impossible ; à distinguer (« Object not found ») et à MESURER sur
  la vraie base en 2c-3b-4.
  > **21/12/2026 — corrigé dans le code en 2c-3b-4b (`fd2585c`)** :
  > `lireLeLogo` rend `introuvable` pour un fichier absent (404, « Object not
  > found »), plus `adresse`. **Pas mesuré sur la vraie base** : l'essai de
  > 4b n'avait aucun logo.
- [ ] **TEL-2 — dans l'aperçu, un statut inconnu est jugé avant la
  version** (MESURÉ) : une base qui écrirait un statut neuf (une migration
  qui récrit `statut_d_opus()`, sans monter la version de l'instantané) fait
  dire « …une forme que cette version de l’application ne sait pas lire »
  au lieu de « mettez Opus à jour ». La bonne correction (la contradiction
  l'a montré) : une CHAÎNE inconnue → « version_base », `null` ou un autre
  type → « forme_base ». Touche `src/` : avec la prochaine décision sur le
  poids, avant que `STATUT` quitte l'essai.
- [ ] **TEL-4 — une réponse de la base sans « instantane » propose
  « Réessayer »**, qui rendra la même réponse (LU ; inatteignable avec la
  vraie fonction, qui rend toujours un objet). La correction (un drapeau sur
  l'erreur, rendue comme « forme_base ») touche `src/`.
- [x] **TEL-7 — trois fenêtres où une page validée survivrait, pour
  2c-3b-4** (DÉDUIT, et deux mesurées par simulation) : (1) la fabrique est
  partagée par tout le module et `effacerLesDevisValides` n'attend pas une
  fabrication en cours — un PDF validé écrit après l'effacement passerait au
  compte suivant ; « attendre `enCours()` » ne suffit pas (une fabrication
  qui attend le verrou démarre après, et l'attente peut tenir la
  déconnexion 90 s) : mieux, un numéro de « compte » relu par la chaîne après
  son écriture ; (2) une séance arrêtée efface le PDF, pas son voisin : la
  règle juste est « la paire, ou rien », à écrire dans le cahier avant d'y
  toucher ; (3) le PDF est écrit avant le voisin : une application tuée
  entre les deux laisse un PDF sans voisin, à effacer, jamais à renvoyer.
  > **21/12/2026 — fait en 2c-3b-4b** : (1) un compteur de « génération »
  > des fichiers, monté par la déconnexion (`generationDesFichiers`,
  > `fd2585c`), relu par la chaîne et par « Ranger » juste après l'envoi,
  > QUEL QU'EN SOIT LE RÉSULTAT (relecture SECURITE-1, `ad233f5`) : s'il a
  > changé, la paire est effacée et rien n'est rangé ; (2) « la paire, ou
  > rien » (`effacerLaPaire`) ; (3) un PDF sans voisin est purgé, jamais
  > renvoyé (`purgerLesDevisValides`, `fichiersAPurger`). Tenu par F.4, F.5,
  > F.8 et F.8 quater ; **jamais joué sur l'iPhone** (une déconnexion
  > pendant la fabrication).
- [ ] **TEL-9 (préexistant)** : la déconnexion efface `devis-valides/`, pas
  `apercu-devis/`, où une fermeture forcée peut laisser l'aperçu d'un devis
  qui porte le nom d'un client ; il attend le prochain aperçu, ce que les
  textes disent. Appeler `purgerApercus()` à la déconnexion est à vous
  proposer (le poids ; et `purger()` ne respecte pas le verrou de la
  fabrique, sans conséquence au moment où le compte se ferme).
- [ ] **CTL-4, sa limite** : une copie du code d'Opus Dev qui ne porte
  aucune de ses marques, ou une chaîne coupée en morceaux
  (`'Revenir au ' + 'document'`), ne se voit que par le poids.
- [x] **CTL-7** : le message de `7405b0a` dit que l'effacement de
  `devis-valides/` à la déconnexion « viendra avec 2c-3b-4 » ; `125e583`
  l'ajoute déjà (`effacerLesDevisValides`). Vrai à son heure : c'est dit dans
  la section 2c-3b de CLAUDE.md (12/12).

**(c) Essayé sur la vraie base (12/12/2026)**

- [x] **L'essai (§10.2 du cahier)**, avec votre accord (« Oui tu peut »),
  le 12/12 de 1 h 13 à 1 h 25 (heure de Paris), sur `550b609`, au
  navigateur et par `curl`, avec deux artisans jetables à Brest inscrits sur
  les deux preuves SIRET d'essai, réécrites pour eux : 83 vérifications, 81
  justes, 134 requêtes, aucune reprise (les deux « ✘ » étaient des attentes
  fausses du script, rejouées justes). À l'ouverture de l'aperçu d'un devis,
  **un seul** appel à `apercu_du_devis`, et aucun à `instantane_du_devis` ni
  à `motifs_refus_remise` ; « Base et téléphone : identiques » ; la page,
  dans les trois présentations, égale à celle du cadre ; la coupure du réseau
  dit « [lecture du devis] Pas de connexion. Vérifiez votre réseau, puis
  réessayez. », et « Réessayer » rend la même page ; l'exemple « devis
  validé » s'ouvre sans aucune requête. Ménage fait, relevé de fin identique
  au départ (aucun de vos devis touché).
- [x] **Au navigateur, la bande « APERÇU — ce document n’est pas remis » est
  posée au-dessus de l'exemple VALIDÉ aussi** : `AfficheurPdf.web.js` la pose
  sans condition (l.66-69). Sur l'iPhone, l'afficheur montre le PDF tamponné,
  sans cette bande (LU). C'est PAGE-7 ci-dessus, vu pour de vrai : à régler
  avec 2c-3b-4.
  > **21/12/2026 — fait en 2c-3b-4b** (`5593a2c`, puis G.4 au banc,
  > `dac72a0`) : `bandeWebValide`. Vue au navigateur en démonstration par
  > `mesure-apercu` ; jamais sur la vraie base (l'essai du 17/12 n'a ouvert
  > aucune page validée au navigateur : la fiche y dit « Le document de ce
  > devis s’ouvre sur iPhone. »).
- [ ] **La page de l'exemple validé porte six « [à compléter : …] » et trois
  « [pour un particulier : …] »**, venus des données de l'exemple « 5 postes ».
  Sans danger pour un exemple. Mais rien n'empêche encore la base de valider
  un devis dont la page porte un crochet sans clé : c'est CONTRE-SEC-1
  (« Après l'étape 2c-3b-1 », (b)), **une condition de 2c-3b-4b**.
  > **21/12/2026** : l'application refuse désormais (CONTRE-SEC-1, règle 9 de
  > `peutValider`) ; l'exemple d'Opus Dev, lui, ne se valide jamais. La base
  > ne refuse toujours pas un appel direct.
- [ ] **Le `PATCH /rest/v1/professional_profiles` (204) du 12/12 : sa CIBLE
  est identifiée, pas sa colonne.** Il visait la fiche JETABLE de
  l'artisan d'essai (le filtre `id=eq.…` est dans l'adresse relevée par les
  journaux de la base), au moment précis où l'essai fermait la fenêtre
  « nommer l'agent » par « Plus tard ». La colonne écrite reste DÉDUITE
  (selon toute vraisemblance `agent_propositions` : elle n'est pas dans les
  journaux), et rien ne prouve que ce soit le même `PATCH` que celui de M2,
  vu en ouvrant le profil de l'artisan, « non identifié » depuis.
- [ ] **Une connexion temps réel, pour la seconde fois** (après le 08/12) :
  `GET /realtime/v1/websocket`, statut 101, à 00:18:20 UTC, envoyée par
  HeadlessChrome pendant la connexion de l'essai, absente du journal de
  l'essai (il ne compte que ce qui passe par `page.route`). Le service temps
  réel du projet s'est arrêté seul à 00:32:21 UTC, et aucun emplacement de
  réplication n'est resté (relevé à 12 h 44 UTC). **La cause n'est pas
  établie.** Une lecture, pas une écriture.
  > **28/12/2026** : cause probable, voir la note du 28/12 sous la première
  > de ces connexions (l'essai de 2c-3a, le 08/12).
- [ ] **Le contrôle du journal par un second agent** : « fidèle, avec
  réserves ». Le journal des requêtes n'a pas d'horodatage ; le code des
  mesures faites au navigateur n'est pas gardé ; plusieurs vérifications
  comparent des valeurs recopiées ou passent par construction ; la liste des
  onze numéros d'écriture est perdue (le fichier d'état a été réécrit) ; et
  le script des écritures a planté sur SA relecture (une lecture mal
  appelée, 400) et a été corrigé APRÈS son passage. Son propre relevé de fin
  (12/12, 12 h 42 UTC) confirme : aucun reste dans les 116 colonnes `uuid`
  de `public`. Pour le prochain essai : un horodatage par requête, et le
  code des mesures gardé avec le journal.
- [ ] **Les deux preuves SIRET d'essai** restent (le connecteur refuse un
  `delete`) ; elles ont expiré le 12/12/2026 à 15 h 50 UTC (inutilisables,
  mais présentes). Un fichier d'état
  de l'essai, dans le dossier de travail de la session (droits 600), garde
  encore les mots de passe des deux comptes jetables, supprimés depuis.
- [x] **Toujours pas collée : la pièce de l'éditeur SQL** (« Après l'étape
  2c-3b-1 », (b), CON-1). Relevé le 12/12 à 13 h 11 UTC, puis le 13/12 à
  13 h 55 UTC, par le connecteur de lecture : le corps de
  `preparer_suppression_compte()` a toujours le md5
  `b5267c6b8a529d707908d5f4da9a8661` (l'ancien) ; une fois la pièce collée,
  il doit valoir `771f8a4335f8ace3f8f189ea65127f2b`. **Au plus tard avant
  2c-3b-4b.**
  > **21/12/2026 — collée par vous le 17/12/2026** : voir « Après l'étape
  > 2c-3b-1 », (b).
- [x] **2c-3b-2 essayé sur votre iPhone le 14/12/2026 : « 1 oui / 2 oui /
  3 oui / 4 oui / 5 oui ».** Fait après un `git pull` jusqu'à `1ee4489`,
  AVANT la migration 2 : une exception vérifiée (le seul changement pour le
  téléphone, `'devis'` dans `ESPACES_PRIVES`, ne sert à rien avant
  2c-3b-4 ; CLAUDE.md, « ESSAYÉ SUR L'IPHONE le 14/12/2026 »). Les cinq questions
  (cahier §10.4), après `git pull` et `npx expo start -c`, dans Opus Dev :
  (1) « Mes devis » → « Exemple : devis validé » : `DEV-2026-0001` en haut
  à droite, « Date : 10/12/2026 », « Document d’essai — sans valeur » en
  haut de chaque page, aucun « APERÇU » ni diagonale, et le pied « Devis
  DEV-2026-0001 — Page 1 sur … » ? (2) Dans les trois présentations : le
  numéro tient-il sur sa ligne sans rien décaler, et chaque page
  finit-elle au même endroit que celle d'« Exemple : 5 postes » (le même
  nombre de pages, la même dernière ligne) ? (3) « Détails de la
  fabrication » : Er `542efddb` et Tv `ce041130`, et les neuf autres
  inchangés — E1 `eca09b1c`, E5 `329616fc`, E60 `3c820a3c`, Eu `57b90ad1`,
  En `eb09f397`, Ec `8d46d808`, Ek `b93f90c3`, El `8421e301`, tampon
  `04bea5c4` ? (4) Un de vos brouillons : la même page, et « Base et
  téléphone : identiques » ?
  (5) En mode avion : la phrase française, puis « Réessayer » qui rouvre
  l'aperçu (c'est aussi la question 4 de 2c-3a, à refaire).

### Après l'étape 2c-3b-3 — ce qui reste (13/12/2026)

L'étape 2c-3b-3 (`1c5aba1`, `57a98c1`, `55767ea`, puis le commit des
corrections) — le document d'un devis validé : l'espace privé `devis`, ses
trois règles, `ranger_le_document`, « Mes devis » triés par la base
(`mes_devis_en_liste`), la fonction `compte` qui vide aussi `devis`, et SEC-2
(un devis validé ne bouge plus quand son lien passe à vide) — a été relue une
fois (« Accélérer ») sous trois angles, la sécurité de la base (SEC), le
stockage (STO) et les contrôles (CTL), un contradicteur par constat. Aucun
constat grave. **Rien de tout cela n'est encore sur la vraie base** : la
migration 2 n'est pas faite, et **aucun `git pull` avant elle**. Et rien ne se
voit sur votre téléphone : les écrans qui s'en servent naissent en 2c-3b-4.

> **Depuis le 14/12/2026 au soir, tout cela EST sur la vraie base** : la
> migration 2 appliquée à 19 h 41 (`lot_2c_3b_3_document_range`), la fonction
> `compte` en version 7 à 19 h 44, relue par son empreinte, et l'essai sur la
> vraie base : 119 vérifications justes, 0 en échec (CLAUDE.md, « 2c-3b-3 —
> le document rangé »). Le `git pull` était déjà fait (l'exception du 14/12) :
> rien à refaire sur votre PC. Ce que l'essai a montré, et qui reste, est en
> (e).

**(a) Corrigé par la relecture (le commit des corrections)**

- [x] **SEC-1 et STO-1 (moyen, le même constat) — « Mes devis » disait
  « validé » pour un fichier qui n'était plus celui qui avait été rangé.**
  MESURÉ : le document rangé de D1 retiré (la règle de suppression, Q2), un
  autre envoyé sous le même nom sans être rangé, `mes_devis_en_liste`
  répondait « valide » pendant que le bloc décrivait l'ancien fichier
  (l'eTag, la taille). Le chemin de l'application : une suppression
  interrompue, puis « Ranger le document » dont l'envoi réussit et l'appel à
  `ranger_le_document` échoue — un rangement qui n'a pas pu se faire
  ressemblait à un rangement fait. La liste exige désormais le même nom, le
  même eTag ET la même taille que ceux que `ranger_le_document` a relevés (la
  règle de son `deja`). **L'essai d'avant rendait la MÊME sortie avec et sans
  la correction** (MESURÉ par les deux contradicteurs) : deux cas nouveaux de
  l'essai 56 la tiennent, 6 c ter (un autre eTag, la MÊME taille) et 6 c
  quater (le même eTag, une autre taille) — le banc de la correction a
  d'abord trouvé 6 c ter aveugle à l'eTag (il changeait aussi la taille) ;
  et sa forme ENTIÈRE est comparée par `verifier-devis` (aucun contrôle ne la
  comparait : ils ne faisaient que la nommer). **Pour 2c-3b-4** : les jumeaux
  de démonstration de « Mes devis » (cahier §6.3) devront porter la MÊME
  règle (le nom, l'eTag, la taille), sinon ils divergeront sans bruit.
  > **21/12/2026 — tenu** : le jumeau de démonstration compare le nom,
  > l'eTag ET la taille (`devis-demo.js`, LU), et `verifier-devis` F.9
  > rejoue `etatDuDocumentLu` sur la suite de la vraie base
  > (`cas-validation.json`).
- [x] **CTL-1 (moyen) — la règle de SUPPRESSION de `devis` n'était éprouvée
  par aucun comportement.** MESURÉ : élargie (`… or auth.uid() is not null`),
  ou son dossier remplacé, les 48 essais restaient verts. La cause : un
  `delete … where` qui lit des colonnes applique AUSSI la règle de LECTURE ;
  en NOMMANT le document de A (cas 4 d, 4 e), B et P sont refusés par elle,
  quelle que soit la règle de suppression. Trois cas nouveaux retirent SANS
  `where` (4 d bis, 4 d ter, 4 e bis : seule la règle de suppression juge),
  et 9 a bis compare le texte EXACT des trois règles de `devis`. Les phrases
  qui annonçaient cette preuve sans la faire sont corrigées (l'en-tête de
  l'essai 56, l'essai 51a). La ligne S48 du cahier (§7.2) nommait le mauvais
  cas comme garde.
- [x] **CTL-2 (mineur, une ligne) — `verifier-stockage` lisait la PREMIÈRE
  création d'une règle.** MESURÉ : la lecture de `devis` (ou de `logos`)
  recréée plus bas `to authenticated, anon` laissait le contrôle vert, avec
  la coche « to authenticated ». Les rôles se lisent maintenant dans l'état
  FINAL (`politiques()`), en entier. Les essais 51a, 54 et 56 le voyaient
  déjà (42501).
- [x] **CTL-4, CTL-5, STO-2, SEC-3 et STO-4 (des phrases)** : le titre du cas
  2 f dit ce qui est joué (le nom de D4, un devis de A) ; la section 56 ne dit
  plus qu'elle mesure « la non-régression des dix règles d'avant » ; 56.2 et
  le cas 2 j ne disent plus « jamais un remplacement » (voir (c), STO-2) ; et
  l'hypothèse « aucun espace n'est versionné » est écrite en 56.1.

**(b) Pour la MIGRATION 2 — à lire par celui qui la construira (SEC-2, STO-6)**

Tout est FAIT le 14/12 (CLAUDE.md, « 2c-3b-3 — le document rangé ») : la
migration prise dans `schema.sql` (md5 `b077f648…`), SEC-2 compris ; le
transport prédit au caractère près (la vraie `tient_le_devis` d'avant,
`94d05810…`, était la forme reçue de `3d652a5f…`) ; la garde sur le texte
REÇU (`863e4eb2…`) ; les relevés avant et après, puis `compte` v7 relue ;
l'essai, avec ses quatre gestes de plus.

- [x] **Prendre chaque morceau dans `schema.sql`, JAMAIS dans le prototype.**
  `cahier/proto/construire-m2.py` (dossier de travail) lit le PROTOTYPE
  `cahier/proto/section-56.sql`, périmé : 46 lignes d'écart avec
  `schema.sql` (la règle d'envoi sans `objects.name`, `ranger_le_document`
  sans la garde de l'eTag et avec l'ancienne phrase d'OP034, les
  commentaires absents ; et, depuis les corrections, `mes_devis_en_liste`
  sans l'eTag ni la taille). Lancé tel quel, il ne refuserait RIEN et
  bâtirait une migration fausse.
- [x] **Porter aussi SEC-2**, que le prototype ignore : `tient_le_devis`
  (remplacée) et son commentaire, `fige_la_ventilation` et
  `trg_fige_la_ventilation` sur `devis_tva`, puis le balayage de la section
  43 en dernier. `npm run essais-sql` joue `schema.sql`, jamais la
  migration : il ne dirait pas qu'elle les oublie.
- [x] **Le transport du connecteur** : `tient_le_devis` porte 52 barres
  obliques inverses, dont 26 séquences `\u` ; 24 seront changées en vrais
  caractères (MESURÉ par simulation de la règle du lot 1 : 13 199 → 13 079
  caractères, md5 envoyé `a881f719bb5c516fbaf12ed09c7246d4`, reçu
  `9bdc14482408d9f7102314d2764d814f`). Donc deux fichiers (envoyé, reçu), la
  garde md5 calculée sur le texte REÇU (sur l'envoyé, elle REFUSE : mesuré),
  la simulation avec le reçu, la ligne doublée du code postal (deux barres)
  montrée intacte. Le contrôle « 0 barre » ne vaut plus que pour la section
  56.
- [x] **Le relevé AVANT** lit le `md5(prosrc)` actuel de `tient_le_devis` sur
  la vraie base (sans doute la forme « reçue » de `6f3b309` — à relever, pas
  à supposer) ; les index uniques et les colonnes de version de
  `storage.objects` (SEC-3 : « une ligne par nom » y est supposée). **Le
  relevé APRÈS** compare la forme REÇUE de `tient_le_devis`, la présence du
  déclencheur sur `devis_tva`, l'espace `devis` entier (`public`,
  `file_size_limit`, `allowed_mime_types`, `versioning_status`) et les trois
  règles par leur texte.
- [x] **Les verrous** (MESURÉS) : `storage.objects` ACCESS EXCLUSIVE (et
  ACCESS SHARE sur `devis`, que la règle d'envoi nomme), `devis_tva` SHARE
  ROW EXCLUSIVE (le déclencheur) — la migration bloque toute écriture d'une
  ligne de devis pendant qu'elle attend. Opus fermé sur les DEUX iPhone,
  `lock_timeout` de 5 s, renvoyer tel quel sur 55P03 ; mettre la partie
  `storage.objects` en premier réduit le temps où `devis_tva` est tenue.
- [x] **L'ordre ne change pas** : la migration, puis la fonction `compte`
  redéployée et relue par son SHA-256 (fait le 14/12, 19 h 41 puis 19 h 44) ; le `git pull`, lui, avait déjà été fait le 14/12 AVANT la migration, par l'exception mesurée (CLAUDE.md, « ESSAYÉ SUR L'IPHONE le 14/12/2026 (2c-3b-2) »). (STO-5 :
  sur storage-api `master`, `list()` d'un espace absent rend `[]` SANS
  erreur — le danger d'un `compte` redéployé avant la migration est un
  « 0 retiré » silencieux, pas une erreur ; ce qui compte, c'est `compte`
  redéployée avant le premier document.)
- [x] **L'essai sur la vraie base (cahier §10.3) gagne quatre gestes** : un
  fichier retiré puis renvoyé sans rangement, puis `mes_devis_en_liste`
  (STO-1, « à ranger ») ; une adresse d'envoi signée `x-upsert` créée pour un
  nom neuf, deux envois, l'eTag relu (STO-2, SEC-4) ; un envoi
  `application/pdf; charset=binary` (STO-3) ; `list()` et `remove()` d'un
  chemin absent, le code et le corps (STO-5).

**(c) Ce qui attend, et pourquoi**

- [ ] **STO-2 pour les AUTRES espaces privés (d'avant ce lot, lot S-a)** :
  une adresse d'envoi SIGNÉE, créée avec `x-upsert` pour un nom encore libre,
  remplace le fichier à chaque envoi pendant sa vie (60 s dans storage-api,
  peut-être 2 h sur l'hébergé : DÉDUIT) — la règle ne voit que la création
  de l'adresse ; l'envoi passe sous le rôle de storage-api, sans RLS (LU
  dans `master`, la sonde MESURÉE sur `documents` et `logos`). Sur
  `documents`, un Kbis ou une attestation VALIDÉS remplacés sous le même nom
  ne suspendent pas le badge (le déclencheur ne voit que la colonne) ; sur
  `pieces-jointes`, une pièce remplacée après sa réception. Pour `devis`, rien
  que la suppression (Q2) n'ouvre déjà, et « Mes devis » dit « à ranger ».
  La parade (un déclencheur `before update` sur `storage.objects`, que le
  superutilisateur ne contourne pas) est à éprouver contre TOUTES les
  écritures de storage-api : un lot de sécurité à part. **MESURÉ sur la
  version DÉPLOYÉE le 14/12** (l'essai, sur `devis`) : le second envoi par la
  même adresse rend 200 et REMPLACE le fichier (une autre version, l'eTag du
  second fichier dans la liste) ; sur un nom déjà pris, l'adresse ne se crée
  pas (409 sans `x-upsert`, 403 avec). Et la lecture faite juste après a
  rendu l'ANCIEN contenu : voir (e).
- [ ] **SEC-4 — le premier rangement n'a pas d'histoire** : un second
  rangement récrit l'eTag, la taille et la date. C'est la décision du cahier
  (la preuve du contenu est le bloc figé). Pour 2c-4 : garder l'eTag du
  fichier ENVOYÉ avec l'envoi, et ne pas élargir la suppression d'ici là.
  > **24/12/2026** : avec la réponse Q2 du 22/12 (« Rien n'est gardé
  > (Recommandé) »), 2c-4 ne garde rien de l'envoi, ni l'eTag du fichier
  > envoyé : l'envoi compare le PDF téléchargé à la taille et à l'eTag du
  > BLOC tels qu'ils sont au moment de l'envoi (T11). Un second rangement
  > récrit toujours le bloc : reste ouvert.
- [x] **STO-3 — `ranger_le_document` refuse (OP034) un PDF dont le type
  porte un paramètre ou des majuscules** (`application/pdf; charset=binary`,
  `Application/PDF`), que l'espace accepte (storage-api garde l'en-tête brut :
  LU). L'application ne peut pas le provoquer : elle envoie exactement
  `application/pdf` (MESURÉ sur `typeDeFichier`). Décidé : la base reste
  stricte ; **en 2c-3b-4**, l'envoi à part de `devis` pose exactement
  `contentType: 'application/pdf'`, tenu par un contrôle.
  > **21/12/2026 — fait en 2c-3b-4b** : `envoyerLeDocumentDuDevis`
  > (`storage.js`) pose exactement `application/pdf`, tenu par
  > `verifier-stockage` F.2 bis (N3) ; la base reste stricte.
- [x] **Pour 2c-3b-4 aussi** : `envoyerFichier` nomme
  `${userId}/${nom}-${Date.now()}`, que la règle d'envoi de `devis` refuse —
  l'envoi du document passe par un chemin à part (cahier §6.2).
  > **21/12/2026 — fait en 2c-3b-4b** : `envoyerLeDocumentDuDevis`, un POST
  > au chemin EXACT `<entreprise>/<devis>.pdf`, en session de premier plan,
  > sans `x-upsert` ; essayé sur l'iPhone le 21/12 (le document rangé, le
  > bandeau vert).
- [ ] **STO-4 — les versions** : ne jamais activer le versionnage d'un espace
  (`devis`, `documents`, `pieces-jointes`, `logos`) sans relire les sections
  13, 54 et 56 ; relever `versioning_status` de TOUS les espaces après chaque
  migration du stockage. La garde par `to_jsonb(o) ->> 'archived_at'` dans
  les deux fonctions n'est pas retenue (disproportionnée).
- [ ] **STO-5 — trois phrases sur storage-api**, à récrire en disant ce qui
  est LU et dans quelle version : `compte/index.ts` (l. 53) et la section M2
  de CLAUDE.md (« `list()` sur un espace absent rendrait une erreur » : sur
  `master`, `[]` sans erreur) ; le cahier §6.5 (un `remove()` d'un absent
  rend `200 []`, jamais 404) ; 54.2 et 56.2 (« storage-api relit la ligne
  qu'il vient d'insérer (RETURNING) » : sur `master`, l'envoi sans `upsert`
  n'a pas de RETURNING ; seule la sonde « upsert » relit — la règle de
  lecture reste indispensable pour lister, signer, lire). Pourquoi ça
  attend : la version DÉPLOYÉE n'est pas lue ; l'essai §10.3 la mesurera.
  **MESURÉ le 14/12 sur la version déployée** : `list()` d'un DOSSIER absent
  et `remove()` d'un chemin absent rendent 200 et `[]` (le code et le corps).
  `list()` d'un ESPACE absent n'a pas été mesuré (`devis` existait déjà) :
  les phrases restent à récrire en le disant.
- [ ] **CTL-2, la seconde moitié** : `verifier-moderation` ne refuse pas
  qu'une règle de `storage.objects` soit créée deux fois (il compte des noms
  dédoublonnés). Faisable sans exception — `schema.sql` crée chacune des 13
  une seule fois (relevé par la contradiction) ; la coche fausse, elle, est
  fermée (a).
- [ ] **CTL-3 — l'avertissement n'est pas dans le SUJET des commits `1c5aba1`
  et `57a98c1`** (il est dans leur corps ; il est dans le sujet de `55767ea` et
  du commit des corrections). Non récrit : refaire ces messages changerait les
  empreintes de trois commits que la relecture, le banc et leurs notes
  citent. Sans effet tant que la migration passe avant le `git pull`.
- [ ] **CTL-4, le reste** : un cas « A, dans le dossier de B, avec le nom de
  DB » n'a pas été ajouté — il ne prouverait rien de plus aujourd'hui
  (MESURÉ par la contradiction : le dossier ET le lien du nom refusent dans
  les deux). Et le terme du DOSSIER de la règle d'envoi, retiré seul, n'est vu
  que par le catalogue (9 a) et la forme (`verifier-stockage`) : une mutation
  équivalente tant que la RLS de `devis` tient (une défense en profondeur).

**(d) Ce qui n'a PAS été vérifié**

- ~~rien sur la vraie base~~ — **mesuré le 14/12** : l'eTag est le MD5 du
  fichier, un même fichier envoyé sous deux noms (D1 puis D5) a le même eTag (renvoyé sous le même nom : pas joué), et
  `ranger_le_document` lit la taille de la vraie `metadata` (un fichier de
  10 485 760 octets rangé avec sa taille ; 10 Mio + 1 octet refusé en 413 par l'ESPACE, à l'envoi). Restent : la durée de
  vie d'une adresse d'envoi signée (60 s dans `master`, peut-être 2 h sur
  l'hébergé : DÉDUIT), le RETURNING de l'envoi, `list()` d'un espace absent ;
- rien sur l'iPhone (aucun écran ne s'en sert avant 2c-3b-4).

**(e) Ce que l'essai du 14/12 a montré, et qui reste**

- [ ] **Un téléchargement authentifié peut venir du CACHE du réseau de
  diffusion (Cloudflare), pas du stockage.** Juste après le second envoi par
  l'adresse signée `x-upsert` (STO-2), le téléchargement authentifié de ce
  nom a rendu l'ANCIEN contenu ; les journaux disent `cf_cache_status = HIT`,
  et le stockage n'a jamais reçu la requête (il notait, lui, le
  remplacement). Cinq des sept téléchargements authentifiés de A ont été
  servis ainsi ; B, P et le visiteur ont été renvoyés au stockage et refusés
  (aucune fuite) ; une adresse SIGNÉE neuve a été servie par le stockage
  (tout MESURÉ par le contrôle du journal). **Pour 2c-4** : ouvrir un document, et le transmettre au client, par une adresse de LECTURE signée neuve (c'est ainsi que l'application ouvre déjà les documents privés et les pièces jointes ; aucun écran n'ouvre encore un document de devis, et l'application ne crée jamais d'adresse d'ENVOI signée), et ne jamais prendre un fichier relu pour le fichier rangé
  sans comparer son empreinte à l'eTag du bloc. **Pour les essais** : ne
  jamais conclure d'une relecture authentifiée qu'un fichier est là ou n'y
  est plus ; lire la liste, ou les journaux du stockage. La durée de ce
  cache n'est pas mesurée.
  > **24/12/2026 — tenu par 2c-4b** : l'envoi et « Rouvrir le document »
  > passent par une adresse signée neuve d'une minute (`adresseDUnePiece`,
  > `adresseDuDocument`) et comparent la taille ET le MD5 : le PDF à ceux du
  > bloc, chaque pièce à l'objet relu par la liste de son dossier (T11,
  > T12) ; un eTag qui n'est pas un MD5 (une pièce de 19,9 Mo envoyée en un
  > POST, rangée en deux morceaux, MESURÉ le 23/12 ; à 10 Mio, encore un
  > MD5) ne laisse comparer que la taille, avec un avis. Sur la vraie base,
  > le 23/12, aucun des 21 téléchargements d'une adresse signée n'est venu
  > du cache (19 MISS, 1 DYNAMIC, 1 BYPASS ;
  > `docs/travail-2c-4/9-essai-vraie-base-2c-4b.md`). La durée du cache des
  > lectures authentifiées reste non mesurée.
- [ ] **Un PNG annoncé `application/pdf` est accepté par l'espace ET rangé
  par `ranger_le_document`** (MESURÉ) : le stockage croit le type ANNONCÉ, et
  la base ne lit que ce type, jamais le contenu. Seul un client modifié peut
  le faire, et seulement sur SES devis ; l'application n'envoie que ce que sa
  fabrique imprime. La même famille que la copie vers `logos` (M2, (b)).
  Une signature lue par la base demanderait de lire le stockage depuis
  PostgreSQL : à décider avec le lot de sécurité de STO-2.
- [ ] **« Vider l'espace » est refusé à TOUT compte connecté** (403
  « Access denied: Invalid role », pour B comme pour A sur ses propres
  fichiers), MESURÉ pour B et pour A ; qu'il soit réservé au rôle de service est DÉDUIT du message « Invalid role » (le rôle de service n'a pas été essayé). La
  contre-épreuve prévue (« A vide ses propres fichiers ») n'a donc pas
  éprouvé la règle de suppression ; elle l'est par l'essai 56 (4 d bis, 4 d
  ter, 4 e bis, sans `where`). Et un `DELETE` de `storage.objects` par l'API
  REST : 406 PGRST106 (le schéma n'est pas exposé).
- [ ] **L'outil de relecture de `compte`** (`relire_compte.py`, dans le
  dossier de travail, hors du dépôt) a d'abord pris son PROPRE code source,
  imprimé plus haut dans le transcript, pour la réponse du connecteur (il
  cherche `"slug":"compte"` et `"files"`, que son code contient). Relu à
  part : conforme. À corriger avant la prochaine relecture d'une fonction :
  chercher la DERNIÈRE réponse de l'outil, jamais le premier texte qui lui
  ressemble.
- [ ] **Le contrôle du journal de l'essai** (un second agent, 14/12) :
  « fidèle avec réserves », aucune grave. Ses réserves, pour les prochains
  essais : le cache ci-dessus (moyenne) ; l'observation de STO-2 mettait
  côte à côte « relu = l'ancien » et « eTag = le nouveau » sans conclure (le
  serveur tranche : remplacé ; moyenne aussi) ; la contre-épreuve « A vide ses propres
  fichiers » ne départageait rien (refusée par le RÔLE) et « un même fichier
  renvoyé après vider » n'a donc pas été joué ; cinq vérifications tirent
  l'attendu et le reçu de la même source (n° 17 à 19, refaites par lui à
  part ; n° 57 et 96, l'ordre recalculé sur la même réponse) ; quelques
  attendus sont des étiquettes calculées par le script, chacune adossée à un
  statut au journal, sauf la forme de l'eTag (n° 52), que l'observation 9 mesure à part ; le journal ne garde ni le `statusCode` interne du
  stockage ni le corps des listes (recoupés par lui dans les journaux du
  serveur) ; et le balayage de fin ne couvre que les colonnes `uuid`, pas les
  deux colonnes `uuid[]` (`devis.dechets_lieux`,
  `devis.energie_sous_traitants`) ni `storage.objects.owner_id` — relevées
  par lui : 0 partout. Le recoupement : 182 requêtes `curl` au serveur = 182
  au journal, famille par famille et statut par statut ; 19 erreurs
  PostgreSQL, toutes attendues ; aucune connexion temps réel ; la fonction
  `compte`, trois appels, aucune ligne « Ménage incomplet ».
- [ ] **Les deux preuves SIRET d'essai restent valables trois heures après
  l'essai** (jusqu'au 14/12 vers 22 h 45, heure de Paris), liées aux deux
  adresses jetables de l'essai, dont les comptes sont supprimés. Comme aux
  essais d'avant : le connecteur refuse un `delete`, elles expirent
  d'elles-mêmes.
- [x] **La pièce de l'éditeur SQL de 2c-3b-1** (`preparer_suppression_compte`,
  md5 attendu `771f8a43…`) n'est TOUJOURS PAS collée (relevé le 14/12, avant
  et après la migration 2 : `b5267c6b…`). L'essai l'a utilisée telle quelle
  pour son ménage, sans erreur. **Au plus tard avant 2c-3b-4b.**
  > **21/12/2026 — collée par vous le 17/12/2026** (« Après l'étape
  > 2c-3b-1 », (b)) ; l'essai de 4b s'est servi de la NOUVELLE fonction pour
  > son ménage, sans erreur.

### Après l'étape 2c-3b-4a — ce que la relecture laisse ouvert (15/12/2026)

L'étape 2c-3b-4a (`0a46ed1` : la fiche d'un devis validé, « Mes devis » avec
ses trois états, les portes, la suppression d'un devis validé) a été relue
une fois (« Accélérer »). Ses constats graves et moyens sont corrigés dans le
commit qui suit `0a46ed1` (la liste, et ce qui les éprouve, sont dans son
message). Ce qui reste, et ce qui est à vous montrer :

- [x] **CODE-3 (moyen) — l'état « à ranger » d'une fiche ouverte par une
  autre porte que « Mes devis » peut être faux, et c'est l'APPLICATION
  elle-même qui peut produire l'écart.** Une suppression qui échoue à
  l'étape du devis retire le document, mais le bloc figé garde son chemin :
  « Mes devis » relit alors « à ranger » (la base relit l'objet du stockage),
  la fiche rouverte depuis « Ses devis » ou « Pour moi » dit « Validé »
  (`etatDuDevisValide`, `devis.js`, MESURÉ sur le jumeau par la relecture).
  Le commentaire le dit désormais. **À corriger au plus tard en 4b**, quand
  cet état commandera « Ranger le document » : la fiche relira l'objet de
  son dossier, comme `mes_devis_en_liste`.
  > **21/12/2026 — fait en 2c-3b-4b** (`5593a2c`, « CODE-3 ») : la fiche
  > relit l'objet de son dossier (`relireLeDocument`) et le juge par
  > `etatDuDocumentLu` — le même nom, le même eTag ET la même taille que le
  > bloc ; une lecture ratée dit « Lecture impossible » et « Réessayer ». Il
  > reste un cas mineur (la relecture CODE-3 de 4b : après un échec de
  > suppression « sans document », la fiche ne se relit pas) : « Après
  > l'étape 2c-3b-4b », (b).
- [ ] **CODE-2 (grave, corrigé à l'écran seulement) — une liste coupée à
  200 ne garde pas de place aux devis validés.** L'ordre de la base est « à
  ranger », puis les brouillons, puis « Validé » : avec plus de 200 devis,
  des devis validés récents peuvent ne pas s'afficher pendant que des
  brouillons anciens s'affichent. Le pied le DIT désormais (`piedTronque`) ;
  lui réserver des places demanderait une migration de
  `mes_devis_en_liste`, interdite en 4a : **une décision pour 4b**.
  > **21/12/2026 — décidé par vous le 15/12 : « Plus tard (Recommandé) »**.
  > Rien n'a changé : le pied de la liste le dit. Reste ouvert, comme
  > décision prise.
  > **28/12/2026 — changé par 2c-5a** : la coupe à 200 n'existe plus ;
  > chaque case en montre 28 au plus, comptés avant la coupe, et le dit.
  > Cela revient sur votre réponse : « Après l'étape 2c-5a », (a).
- [ ] **Trois textes écrits par la relecture, à vous montrer** :
  `piedTronque` (« Opus n’affiche que 200 devis : d’abord les documents à
  ranger, puis les brouillons, puis les devis validés, les plus récents
  d’abord dans chaque groupe. Les autres ne sont pas affichés. ») ;
  `suppressionInconnueDocument` et `suppressionInconnueDevis` (« La
  connexion a été coupée : Opus ne sait pas si … Réessayez la
  suppression. »), quand la relecture qui suit une connexion coupée échoue
  elle aussi.
  > **21/12/2026** : ces trois textes ne vous ont pas encore été montrés un
  > par un ; ils rejoignent la liste de « Après l'étape 2c-3b-4b », (a).
  > **28/12/2026** : `piedTronque` est sans objet depuis 2c-5a. L'écran ne
  > l'affiche plus ; chaque case coupée dit la sienne (`partiels`,
  > `partielsAttente`). C'est un texte mort dans
  > `TEXTES_DE_LA_VALIDATION`, à retirer plus tard. Restent les deux autres.
- [x] **ÉCRAN-1 change ce que le plan de 4a disait (décision 7) : la carte
  d'un devis VALIDÉ ne montre plus le nom du carnet**, ni dans son texte ni
  dans ce que VoiceOver lit. Le carnet peut avoir été renommé depuis la
  validation, et la carte aurait dit un autre nom que la page validée. La
  FICHE du devis, elle, dit le nom FIGÉ (lu dans le bloc, `ficheDuDevisValide`).
  Le remettre sur la carte demanderait de lire le bloc figé de chaque devis
  dans la liste : une décision, pas un défaut.
  > **21/12/2026 — décidé par vous le 15/12 (« Afficher le nom figé ») et
  > fait en 2c-3b-4b** : « Mes devis » lit, par une seconde lecture de
  > `devis_figes` (la flèche JSON de PostgREST, sans migration), le nom du
  > client tel qu'il était le jour de la validation. MESURÉ sur la vraie
  > base le 17/12.
- [ ] **ÉCRAN-7 : après une validation venue d'ailleurs, « Mes devis » se
  relit seulement s'il a déjà été lu** (et pas déjà en cours de lecture) ;
  sinon il se lira à sa prochaine ouverture. Plus aucun rangement à la main
  dans la liste à ce moment-là.
- [x] **L'épreuve des corrections (15/12) a trouvé un défaut NOUVEAU,
  corrigé dans le même commit** : après une connexion coupée au moment de
  retirer le document, si la relecture trouvait le document ABSENT, la fiche
  disait « Le document a été retiré, mais pas le devis » — sans avoir tenté
  de supprimer le devis, et d'un devis qui n'avait jamais eu de document
  (en 4a, aucun devis validé de la vraie base n'en a ; MESURÉ au navigateur,
  en démonstration). Désormais, un document absent n'est pas un échec
  (cahier §6.5) : la suppression du devis se fait, une fois, et son issue
  se relit à son tour (`relireLaSuppression`, `supprimerLeDevis`). Trois
  trous de contrôle trouvés par la même épreuve sont fermés (D.9 bis, D.4
  bis, D.7 bis). **Ce qui reste, mineur** : quand la suppression du devis
  échoue ensuite par un REFUS (OP015, une écriture plus récente), la phrase
  reste « Le document a été retiré, mais pas le devis… », même pour un
  devis qui n'avait pas de document ; c'était déjà le cas sans coupure
  (le retrait d'un chemin absent répond 200). Une phrase qui ne parle pas
  du document dans ce cas est à écrire avec 4b.
  > **21/12/2026 — la phrase est écrite (2c-3b-4b, M-11)** :
  > `suppressionEchecDevisSansDocument`, « Ce devis n’a pas pu être
  > supprimé : il reste validé. Réessayez la suppression. », quand aucun
  > document n'a été retiré ; « Le document a été retiré » seulement s'il
  > l'a été (`documentRetire`).
- [x] **Même famille qu'ÉCRAN-1, pas corrigé (DÉDUIT)** : sur la carte d'un
  devis validé, le libellé « Total TTC » ou « Total » suit le régime de TVA
  d'AUJOURD'HUI (décision 8 du plan), alors que la fiche suit celui du bloc
  figé. À régler avec la décision sur ÉCRAN-1.
  > **21/12/2026 — fait en 2c-3b-4b (M-14)** : la carte d'un devis validé
  > dit le libellé du total de son régime FIGÉ (`libelleDuTotalFige`).
- [ ] **Rien de tout cela n'a été vu sur l'iPhone** : la phrase d'échec
  au-dessus de « Supprimer ce devis » à 320 × 568, le pied d'une liste
  coupée (la démonstration n'en a pas), les deux phrases d'une issue
  inconnue (la démonstration ne les produit pas : MESURÉ par `verifier-devis`
  D.8, qui fait tourner la relecture, pas à l'écran).
  > **21/12/2026 — vu EN PARTIE sur votre iPhone**, avec 4b : « Mes
  > devis », la pastille « Validé » en noir, la suppression d'un devis validé
  > depuis sa fiche (la confirmation, puis le devis parti). Le reste de ce
  > point n'a pas été vu (la phrase d'échec à 320 × 568, le pied d'une liste
  > coupée, les deux phrases d'une issue inconnue).
  > **28/12/2026** : le pied d'une liste coupée n'existe plus (2c-5a) ; ce qui
  > reste à voir, c'est la phrase d'une CASE coupée, à plus de 28 devis.

### Après l'étape 2c-3b-4b — ce qui reste (21/12/2026)

**2c-3b est faite.** 2c-3b-4b — le bouton « Valider et numéroter », la
confirmation, la chaîne (le numéro, la page, son document rangé), « Ranger le
document », « Rouvrir le document », la CGU « Vos devis » et la `VERSION` des
textes au 17/12 — a été construite du 16 au 21/12 (de `f705f0c` à `3ed50ac`,
sans aucune migration), essayée sur la vraie base le 17-18/12 (125
vérifications justes) et sur votre iPhone le 21/12 (« 4 oui / 5 oui / 6 oui »,
au second passage). Le détail est dans CLAUDE.md, « Valider et numéroter un
devis — étape 2c-3b », sous-section 2c-3b-4b ; ce qui a servi à la construire
est archivé dans `docs/CAHIER-LOT-2C-3B.md`. Une seule relecture
(« Accélérer ») : ses moyens sont corrigés (`ad233f5`), leur épreuve aussi
(`db51972`), puis la correction de « il manque devisId » (`c04dcd9`) et son
épreuve (`3ed50ac`). Ce qui reste :

**(a) À vous montrer, ou à décider avec vous :**

- [ ] **Une phrase écrite par Claude le 21/12**, sans vous :
  `erreurDeLaChaine`, « Validation interrompue : Opus ne sait pas si ce devis
  a été validé. Regardez dans « Mes devis ». » Elle s'affiche quand la chaîne
  lève une erreur que personne n'attendait (c'était « il manque devisId ») :
  elle ne dit pas « n'a pas été validé », qui pourrait être faux.
- [ ] **Les textes changés par la relecture** (le cahier archivé, partie 10,
  §7) : `envoiCoupe` (« Devis validé : DEV-…. Le rangement de son document
  s’est interrompu : touchez « Ranger le document ». ») ;
  `pasSurCetAppareil` (« La validation d’un devis ne se fait pas sur cet
  appareil : faites-la sur iPhone. ») ; les trois phrases des sous-traitants
  (politique de confidentialité, la branche du futur contrat, « Mon
  entreprise »). Et les textes nouveaux des étapes, ni dans le cahier ni
  approuvés (le cahier archivé, partie 7, §12 et la table de §A.6 ;
  partie 10, §7), avec les trois de 4a (« Après
  l'étape 2c-3b-4a ») et les choix « Reprendre » / « Ouvrir ».
- [ ] **Une remarque, pas un défaut** : quand le devis est validé mais que
  son document ne peut pas se fabriquer ici (au navigateur : « Devis validé :
  DEV-… Son document se fabrique sur iPhone… »), la phrase s'affiche dans le
  bandeau d'ERREUR, rouge, étiquette « Erreur : ». VoiceOver annoncera
  « Erreur » pour une validation réussie (relevé par le contrôle de l'essai
  sur la vraie base ; pas entendu sur l'iPhone).
- [ ] **La règle large de CODE-6** : quand le logo est illisible et que la
  zone de validation parle déjà, la phrase « Votre logo n’a pas pu être
  lu… » ne se lit plus qu'en ouvrant « Ce que montre cet aperçu ». Montrée à
  personne.
- [ ] **`verifier-adresse` a fait rougir GitHub le 21/12** (le job
  `verifier` sur `c04dcd9` : « N'A PAS PU SE LANCER », 59 sur 60), et vous
  avez reçu un e-mail « Run failed » ; relancé, il est passé, et `3ed50ac` est
  vert. Ce contrôle appelle le VRAI service de la Base Adresse : une coupure
  du réseau de GitHub, ou du service, le fait rougir sans que le code ait
  changé (la cause de ce jour-là n'est pas établie). **Rien n'est décidé** ;
  trois voies, à choisir avec vous :
  1. ne rien changer : un rouge de temps en temps, un e-mail, et on relance
     (c'est ce qui a été fait le 21/12) ;
  2. sur GitHub seulement, compter un appel qui n'aboutit pas comme « pas
     lancé » sans faire échouer le job, et le dire en clair dans le journal :
     plus d'e-mail pour une coupure, mais le jour où le service est vraiment
     fermé, GitHub resterait vert (seul le journal le dirait). Elle
     toucherait la règle du lot 8 : aujourd'hui, « n'a pas pu se lancer »
     compte comme un échec, exprès (un contrôle qui plante ne vérifie
     rien) ;
  3. le sortir du job GitHub, en le gardant dans `npm run verifier` : même
     revers, en plus franc.

  Et ce n'est pas sans rapport avec le point suivant : le service qu'il
  appelle est annoncé fermé.
- [ ] **La migration vers `data.geopf.fr`** : proposée pendant la session,
  **elle n'a PAS été approuvée**, et rien n'est fait. C'est le point « La Base
  Adresse Nationale change d'adresse — à migrer » de « Après le lot 1 », qui
  dit tout ce qui change ensemble (le code, le contrôle, la politique de
  confidentialité, donc la `VERSION`).

**(b) Les mineurs de la relecture, reportés** (le cahier archivé, partie 10,
§1) — aucun ne perd une donnée ni n'affiche un fait faux au sens
d'« Accélérer » :

- [ ] **CODE-1 = SECURITE-4** (MESURÉ) : après deux coupures, la relecture du
  devis ne compare pas l'empreinte ; un devis validé AILLEURS (un autre
  téléphone) est annoncé en vert « Devis validé : … » par ce geste.
- [ ] **CODE-3 = SECURITE-2** (LU) : après un échec de suppression « sans
  document », la fiche ne se relit pas, et « Rouvrir » accuse le réseau.
- [x] **SECURITE-3** (LU) : un objet absent est pris pour une panne de réseau
  par « Rouvrir ».
  > **24/12/2026 — corrigé par 2c-4b** (T12, `823b03f`) : « Rouvrir le
  > document » décide « absent » par l'adresse signée ou par la liste relue,
  > relit la fiche et le dit (`documentAbsent`) — LU dans
  > `FicheDevisValide.js`, pas vu sur l'iPhone.
- [ ] **CODE-4** (DÉDUIT) : la confirmation ouverte quand l'affichage échoue —
  l'appui ferme la feuille et ne fait rien.
- [ ] **CODE-5** (LU) : quitter la fiche pendant « Ranger le document » —
  l'issue se perd (le document est rangé ou non, mais rien ne le dit).
- [ ] **SECURITE-5** (latent) : la suppression nomme le document par
  l'identifiant de la SESSION ; à faire avec CON-3, le jour d'un compagnon.
- [ ] **DROIT-3** : la phrase de la copie figée (les tiers absents, « la
  version de l'application », deux « dont »).
- [ ] **DROIT-4** : trois phrases qui renvoient à un geste qui n'est pas à
  l'écran.
- [ ] **DROIT-5** : « vos prochains devis », alors que les brouillons suivent
  aussi « Mon entreprise ».
- [ ] **DROIT-7** : `fabricationRefusee`, une phrase composée (une majuscule
  après deux-points, une étiquette entre crochets, « validé » deux fois).
- [ ] **CONTROLES-5** : la fiche après un rangement (`setRelire`) et la taille
  lue avant d'ouvrir (`octetsDuBloc(lu.bloc)`) ne sont jamais éprouvées.
- [ ] **CONTROLES-6** : `logoIntrouvable` et `idsDesBlocsALire` ne sont
  jamais éprouvés.

**(c) Ce que 4b n'a pas fait, et qui reste ouvert** (le plan v2 de 4b, §13,
dans le cahier archivé) :

- [ ] **CONTRE-SEC-1 côté BASE** : l'application refuse une page qui porte
  un crochet à compléter, mais un appel direct à `valider_devis` (un client
  modifié) passe encore. Une migration.
  > **02/01/2027 — à ne PAS construire tel quel** : votre réponse « Prévenir sans
  > bloquer » change la règle pour une attestation échue. À trancher dans le
  > cahier de 2c-5c (« Après l'étape 2c-5b », « Ce qui vous attend »).
- [ ] **SEC-3** (OP032 refuse pour un fichier que la page ne cite pas) et
  **CTL-8** (la phrase d'OP029 oublie une cause) : deux migrations ; ne
  mordent pas aujourd'hui.
- [ ] **PAGE-6** (les portes du bas composent une page validée sans son logo
  figé : une garde en profondeur) ; **PAGE-7** au-delà de la bande du
  navigateur (les phrases d'aperçu autour de l'EXEMPLE validé) et **TEL-8**
  (VoiceOver « Aperçu prêt » sur l'exemple).
- [ ] **CODE-2 de 4a** (200 places dans « Mes devis ») : décidé « Plus tard »
  le 15/12.
- [ ] **Un document de plus de 10 Mo ne se rangera jamais** (chaque « Ranger »
  le refabrique pareil) ; rare : 60 lignes font quelques centaines de Ko.
- [ ] **L'attente au pire de la chaîne** : environ 4 min 20 s, aucune sortie
  permise (DÉDUIT, plan v2 §13) ; d'ordinaire quelques secondes (sur votre
  iPhone le 21/12 : jugé sans chiffre).

**(d) Le banc : ce qui n'a qu'une seule garde** (le cahier archivé,
partie 9, §5 et §6) :

- [ ] **Sept neutralisations sur vingt sont restées vertes** (le défaut posé
  AVEC la vérification qui le garde retirée) : S63ter-a et -b, graves, ont
  reçu une seconde garde (`verifier-stockage`) ; les cinq autres sont non
  graves et notées : N-F10b (F.10, le nom de la fiche d'aujourd'hui sur la
  carte d'un devis validé renommé), N-F9 (F.9, un doublon reconnu au nombre
  seulement), N-F2bis (F.2 bis, une session d'arrière-plan), N-II11 (II.11,
  une phrase de la zone coupée à 320 de large, avec sa copie), N-F4 (F.4,
  « non rangé » au lieu de « envoi coupé »).
- [ ] **Cinq vérifications n'ont pour autre garde que `mesure-devis`**, qui
  n'est ni dans `npm run verifier` ni sur GitHub : N13, G.8 a, F.7 (« le
  premier onglet »), H.6 b, H.2 bis (avec II.11). **S10** (`fige_le_devis`
  laisse écrire un devis validé) n'est vu que par les essais SQL ; **F.10**
  n'a pour redondance que le cliquet du linter, une garde qui se consomme.
- [ ] **N28** : six entrées de `TEXTES_4B` sont des fragments écrits dans le
  contrôle ; pour qu'il voie leur disparition de `legal.js`, exiger
  `tout.includes(fragment)` (non fait).

**(e) Ce que l'épreuve de la correction « il manque devisId » laisse ouvert**
(le cahier archivé, partie 11, §8) :

- [ ] **C2** : un texte changé EN MÊME TEMPS que sa copie figée n'est tenu
  que par le diff du contrôle ; B.1 ter ne tient que la propriété « une
  issue inconnue ne dit pas l'issue ». Seule une relecture humaine (un
  juriste, `MENTIONS_RELUES_*`) voit une autre phrase fausse.
- [ ] **II.11 ne provoque toujours pas l'issue « inconnue »** : si les quatre
  branches de la zone passaient ensemble à une ligne, seule la mesure au
  navigateur le verrait.
- [ ] **F.6 septies ne fait tourner que le chemin OP003 de l'écoute** ; le
  reste de `ecouter` est tenu par sa forme.
- [ ] **F.14 tient la forme de la section « un brouillon créé dans la
  séance », pas son résultat** : qu'elle soit verte, seule la mesure au
  navigateur le dit.
- [ ] **F.6 sexies ne regarde que `validerLeDevis`** : un autre
  `console.warn` de `src/` posé hors de `if (__DEV__)` ne serait vu par rien
  de nouveau.
- [ ] **« Ranger le document », dans la fiche, appelle `rangerDepuisLaFiche`
  dans un `try … finally` sans `catch`** (LU). La chaîne attrape elle-même
  un outil qui LÈVE : chaque appel passe par `sansLever`, et devient une
  issue « echec » avec sa phrase (LU). Elle ne lève que si un outil ou
  l'identifiant du devis MANQUE (à l'entrée) — aujourd'hui jamais, la fiche
  les passe tous (LU) —, ou si la fiche elle-même échoue en préparant
  l'appel. Si cela arrivait, l'erreur sortirait sans phrase, en « Uncaught
  (in promise) » : la famille de « il manque devisId » (DÉDUIT, non joué).
  Une correction de quelques lignes : un `catch` qui rend la phrase
  `erreurDeLaChaine`, ou une phrase à elle.

**(f) L'outillage :**

- [ ] **Hermes écrit le chemin de `TMPDIR` dans le `.hbc`** : la taille du
  paquet change avec la longueur de ce chemin. Une mesure de poids se fait
  avec `TMPDIR` sous `/dev/shm` (un chemin court et stable), et se compare à
  une mesure faite pareil ; GitHub fait foi (8 074 219 octets sur `3ed50ac`).
  Trois mesures sur le même `src/` ont donné 8 073 548 et 8 073 542 octets
  (dans le dépôt ; la seconde avec `TMPDIR` sous `/dev/shm`) et 8 073 532
  (GitHub, sur `db51972`, avec son propre `TMPDIR`) : que le `TMPDIR` en
  soit la seule cause n'est pas établi.
  Et `lire-exports`, qui refuse tout chemin de la machine dans le `.hbc`
  (M0), rougit à tort si `TMPDIR` contient le chemin du dépôt.
- [ ] **La ligne « Relire » de `verifier-devis`**, un contrôle qui compte de
  vraies millisecondes, rougit sous la charge (jamais seule : la famille de
  « j bis » et de CTL6-13). Elle a failli masquer un trou du banc (S57b) : un
  sabotage se juge à la vérification qui le refuse, jamais au code seul.
- [ ] **Trois connexions temps réel de plus** pendant l'essai du 17-18/12
  (de 23 h 48 à 0 h 01, heure de Paris)
  (`GET /realtime/v1/websocket`, statut 101, envoyées par HeadlessChrome) ;
  elles ont créé puis arrêté un emplacement de réplication (aucun ne reste).
  La cause n'est toujours pas établie (la troisième fois).
  > **28/12/2026** : cause probable, voir la note du 28/12 sous la première
  > de ces connexions (l'essai de 2c-3a, le 08/12).
- [ ] **Un essai garde la preuve qu'il donne** : trois vérifications « justes »
  de l'essai du 17/12 étaient recopiées à la main ; les captures du premier
  devis ont été écrasées par celles du second (mêmes noms) ; les scripts
  archivés sont les versions CORRIGÉES, pas celles qui ont produit le premier
  passage. Les valeurs étaient vraies (le contrôle indépendant les a
  retrouvées) ; la manière de prouver est à resserrer.

**(g) Les allègements écartés le 16/12** (mesurés par la construction perdue,
relevés dans le résumé de la session, le cahier archivé, partie 1 ; leurs
diffs sont perdus) — à reprendre si le poids redevient un sujet :

- [ ] **pD**, les douze polices standard de `pdf-lib` remplacées par
  `metro.config.js` : −94 916 octets, risque moyen ;
- [ ] **pG**, `culori`, `html-entities` et `node-html-better-parser`
  remplacés : −217 319 de plus, risque élevé ;
- [ ] **pE**, les jumeaux de la démonstration sous `__DEV__` : environ
  −5 Ko, et deux contrôles rougissent ;
- [ ] **pK**, les exports morts : avec pC, le `.hbc` GROSSIT de 5 974 octets ;
- [ ] **pJ** : non appliqué (son contenu n'est pas gardé) ;
- [ ] **pF**, la démonstration sans `.env` sortie du paquet publié :
  −104 111 octets, et une décision de produit (Opus publié sans `.env`
  n'aurait plus de démonstration).

**(h) Avant le premier VRAI devis** (rien ne presse tant que tout est en
essai) :

- [ ] **L'écran de ré-acceptation des conditions d'utilisation** (votre
  décision Q3 du 10/12 : « Phrase maintenant, écran après ») : la CGU « Vos
  devis » est dans les textes depuis la `VERSION` du 17/12, mais rien ne fait
  ré-accepter un compte inscrit avant. Une petite étape à part.
  > **24/12/2026** : la `VERSION` est passée au 22/12 avec 2c-4 (deux
  > phrases de plus, approuvées le 22/12) ; rien ne fait encore ré-accepter.
  > **27/12/2026** : la `VERSION` est au 27/12 avec 2c-5a (une phrase de plus,
  > approuvée le 27/12). **Et votre réponse Q6 (« Plus tard ») range ici la
  > suppression automatique des devis jamais acceptés au bout d'un an** : elle
  > se fera dans cette même étape, avec l'écran de ré-acceptation. Elle ne
  > touchera pas la base de postes (« Au lot 4 », plus haut).
  > **02/01/2027** : la `VERSION` est au 30/12 avec 2c-5b (deux phrases de
  > plus, approuvées le 29/12) ; rien ne fait encore ré-accepter.
- [ ] **La réponse d'un juriste à J-V1** (« … un devis de fourniture et pose
  est-il une vente ou un service ? ») : toujours « Pas encore ». Et les trois
  drapeaux `MENTIONS_RELUES_*`, vides.
- [ ] **La date de fin de votre attestation décennale**, dans « Mon
  entreprise » : elle finit vers le 01/01/2027, dans une dizaine de jours,
  et vous en avez été prévenu (voir « L'attestation décennale du compte
  principal finit vers le 01/01/2027 », plus bas dans ce fichier ; le cahier
  archivé, partie 1, le dit aussi). Dès cette date, « Pour le remettre »
  demandera une attestation valable sur tout devis qui peut engager votre
  décennale (`devis_attestation`) : demandez la nouvelle à votre assureur et
  joignez-la dans « Mon entreprise ». Avant cette date, un devis valable
  30 jours porte déjà probablement l'avis « À vérifier » (DÉDUIT de
  `finDeLAttestation`, pas mesuré sur la base).
  > **27/12/2026** — relevée par la forme avant l'essai de 2c-4b (aucune
  > date recopiée) : elle est valable au 01/01/2027, mais plus au
  > 26/01/2027 : elle peut donc ne plus l'être dès le 02/01/2027. Toujours
  > à faire, sans attendre ; voir (h) de « Après l'étape 2c-4b ».
  > **02/01/2027** — elle n'est PLUS valable : voir « Après l'étape 2c-5b »,
  > « Ce qui vous attend ».
- [ ] **Le compteur de 2026** : votre essai du 21/12 a consommé
  `DEV-2026-0001` (validé, puis supprimé) ; le prochain devis validé de votre
  compte prendra `DEV-2026-0002`, et le rang repart à 1 au 1er janvier.
  > **27/12/2026** : l'essai de 2c-4b sur votre iPhone a pris
  > `DEV-2026-0002` (validé, envoyé à vous-même, puis supprimé) ; le
  > prochain devis validé de votre compte portera `DEV-2026-0003` en 2026,
  > et `DEV-2027-0001` à partir du 1er janvier.

**(i) Ce qui n'a PAS été vérifié** :

- **sur l'iPhone, le détail** : VoiceOver ; « Ranger le document » après un
  envoi coupé ; une déconnexion pendant la fabrication (TEL-7) ;
  l'effacement du document rouvert après une déconnexion ; un numéro à cinq
  chiffres ; le temps d'une chaîne (jugé, pas mesuré) ; la phrase
  `erreurDeLaChaine` à l'écran (vue au navigateur seulement, le défaut remis
  à la main dans une copie) ;
- **Android** : jamais vu. Il n'ouvre pas l'aperçu (« L’aperçu en pages A4
  se fait sur iPhone. », LU dans `SaisieDevisScreen.js`), donc le bouton n'y
  est jamais atteint ; la règle 1 de `peutValider` (`pasSurCetAppareil`) est
  une seconde garde, faite tourner sous `node` par `verifier-devis` F.1 ;
- **sur la vraie base** : un logo (aucun dans l'essai), la phrase
  « introuvable » du logo figé (PAGE-10), le régime franchise, un devis lié
  à une demande ou une urgence, deux validations simultanées ;
- **le banc complet n'a pas été rejoué** après les corrections de la
  relecture ni après `c04dcd9` (seulement leurs propres sabotages).

### L'icône d'Opus — votre logo, posé le 02/11/2026

Votre image (le casque et « OPUS », noir sur orange) est devenue l'icône de
l'application, pour l'iPhone et pour Android (détail dans CLAUDE.md,
« L'icône d'Opus »).

- [x] **À vous, quand vous voulez : reconstruire le build de développement**
  (`eas build --platform ios --profile development`, puis l'installer par le
  lien ou le code QR qu'EAS donne). Une icône est gravée dans l'application à
  sa construction : `git pull` ne la change pas sur le téléphone. Rien ne
  presse et rien ne casse en attendant — l'ancienne icône reste, c'est tout.
  Le plus économique : la faire en même temps que la prochaine
  reconstruction dont on aura besoin de toute façon. **FAIT le 26/11/2026,
  avec la reconstruction de 2c-0** — mais depuis ce jour-là le profil
  `development` construit « Opus Dev », dont l'icône est votre logo aux
  couleurs inversées (fond noir, pastille « DEV »), vue sur votre iPhone.
  **L'icône ORANGE n'apparaîtra qu'avec une « preview »** (« Après l'étape
  2c-0 », l'étape 7).
- [x] **À décider : le nom sous l'icône.** Il est écrit « Opus-Project »
  (`app.json`, `name`). Votre logo dit « OPUS ». Le changer se fait en une
  ligne, mais seulement visible après la même reconstruction : autant le
  décider avant. **Décidé le 25/11 (« Opus ») et posé dans `app.json` le
  26/11** ; visible dans une preview seulement — Opus Dev s'appelle « Opus
  Dev ». Le mot « OPUS-PROJECT » écrit DANS l'application (l'ouverture,
  l'accueil, le partage d'une publication) reste, lui, une question
  (« Après l'étape 2c-0 »).
- [x] **À décider : l'écran de lancement.** Celui qui apparaît une fraction
  de seconde avant les barrières n'est pas réglé (le réglage de `app.json`
  n'est plus lu par Expo 57, et le module qui le remplace n'est pas
  installé). Y mettre votre logo demande un module natif de plus
  (`expo-splash-screen`), donc la même reconstruction. **FAIT le 26/11/2026**
  (décidé le 25/11) : votre logo sur l'orange, 288 points, installé avec la
  reconstruction, puis la « plaque » d'`Ouverture.js` qui le fond dans les
  barrières (commit B). Vu dans Opus Dev : une page orange avec le logo, et
  pas d'écran blanc (« c'est fait, pas d'écran blanc ») ; le saut du logo
  n'a pas été nommé. Le jugement fidèle, sans le lanceur de
  développement, se fera dans une preview.

### La démonstration et la publicité — décidé le 26/10/2026

Les vidéos et les captures promotionnelles sont faites (en mode
démonstration, sans son, 23 vidéos et 36 captures). Votre réponse du 26/10 :
**renommer les artisans de la démonstration** avec des noms vérifiés absents
des registres, et **remplacer les dégradés de couleur par des photos libres
de droit** — puis refilmer. **Fait le 26/10**, et relu deux fois :

- [x] nouveaux noms d'entreprise pour tous les artisans et annonceurs,
  cherchés dans l'annuaire des entreprises (aucune entreprise ne porte ces
  mots) — **la base des marques de l'INPI, elle, n'a pas pu être consultée**
  (ligne plus bas) ;
- [x] 22 photos CC0 ou domaine public à la place des dégradés
  (`assets/demo/LICENCES.md`) ;
- [x] les numéros dans les six plages de fiction de l'Arcep ;
- [x] refilmé, monté, relu par une relecture adverse (21 constats confirmés
  sur 66), corrigé, refilmé une seconde fois.

**Les vidéos et captures du 25/10 ne doivent jamais être publiées** : elles
portent les anciens noms. Elles ont les mêmes noms de fichiers que les
nouvelles ; on les reconnaît à leurs dégradés de couleur.

Avant toute publicité payante : vérifier le libellé exact de votre marque
(« Opus » ou « Opus-Project »), et décider qui édite Opus (le mode d'emploi
des vidéos le détaille).

### Les défauts relevés au tournage — ce qui reste (26/10/2026)

Neuf défauts d'écran corrigés (CLAUDE.md, « Les défauts relevés au
tournage »). Ce qui reste, et pourquoi ce n'est pas fait :

- [ ] **Les anciennes données de démonstration sont dans la vraie base**
  (relevé en lecture seule le 26/10) : 5 fiches aux noms d'entreprises
  réelles — « Belaïd Maçonnerie », « Dubreuil Plomberie », « Faure
  Charpente », « Renaud Élec », « YC Carrelage » —, dont **3 portent le
  badge vérifié sans aucune pièce**, leurs 5 publications, et les 2 fausses
  publicités (« BricoPro Matériaux », « AssurBTP ») dans le vrai Fil. C'est
  une écriture en production. **Décidé par vous le 26/10 : on n'y touche
  PAS pour l'instant** — « je ne veux pas casser ce qui existe sur Opus ».
  La publicité est en pause ; une vidéo de présentation se fera quand Opus
  sera presque terminé. Le point reste ouvert pour ce jour-là : les
  renommer et retirer les badges, ou les supprimer.
- [x] **D11 — le maçon de démonstration recevait une urgence de
  plomberie.** Tranché par vous le 26/10 : **une ancienne urgence
  d'électricité** (« Plus de courant dans la cuisine », il y a 21 jours),
  du temps où ce compte était électricien — il en garde la ligne d'urgence.
  `verifier-demo` refuse le retour d'une urgence d'un métier sans ligne
  d'urgence, et compare son ancienneté écrite à sa date calculée. Ce qui
  reste étrange, et c'est assumé : une urgence « tout de suite » restée
  trois semaines sans réponse.
- [x] **La base laisse envoyer un SOS à n'importe quel artisan** (lot S) — **fermé le 29/10 par le lot S-b (OP025), sauf la distance** :
  « creation sos » ne regarde que le client et le blocage. Mesuré sur
  PostgreSQL : un SOS « plomberie » vers un maçon sans disponibilité ni
  tarifs passe, un `metier_key` inventé passe, une estimation inventée
  passe, et l'artisan reçoit « a besoin de vous EN URGENCE ». À ajouter :
  une contrainte sur `metier_key`, et dans le `with check` les conditions
  d'`artisans_urgence` (sans la distance), avec une phrase dans
  `erreurs.js`.
- [ ] **« Client vérifié »** : depuis le lot S-c (30/10), les textes
  légaux disent ce que la mention atteste, et ce qu'elle n'atteste pas
  (section « Les avis », comme le demande le code de la consommation,
  L. 111-7-2). **À faire relire par un juriste avant l'ouverture.** Reste
  un défaut de la base : un avis écrit AVANT l'acceptation de la demande
  ne devient jamais « client vérifié » (le déclencheur ne joue qu'à
  l'écriture de l'avis). Depuis S-c, un avis ne se modifie plus : le seul
  chemin est « Retirer mon avis » puis en écrire un autre. La vraie
  réparation passe par la base — recalculer la mention quand une demande
  passe à « accepté », dans une fonction `security definer` — : un petit
  lot, à décider.
- [ ] **Une demande publiée ne prévient personne** — aucun déclencheur sur
  `demandes`. L'encart le dit désormais honnêtement ; prévenir les pros du
  métier serait une décision produit.
- [ ] Les sous-pages de son profil (« Modifier mon profil », « Mes
  publications », « Mes devis »…) n'allument aucun onglet. Un choix, pas un
  défaut : à décider si « Profil » doit rester allumé.
- [ ] Le numéro de téléphone d'une confirmation se coupe sur deux lignes
  (« 06 39 98 » / « 03 01. ») : des espaces insécables, facultatif.
- [ ] Les noms inventés n'ont pas été cherchés dans la base des marques de
  l'INPI ni dans celle de l'EUIPO (une marque de l'Union vaut aussi en
  France ; pas d'accès sans compte) : avant toute publicité payante. Les
  vidéos et captures du 25/10 portent les ANCIENS noms : ne pas les
  publier.
- [ ] **Quatre sujets n'ont pas de photo libre de droit acceptable** (mur
  de parpaings en cours de montage, toiture en cours de dépose, tuiles canal
  neuves, gaines électriques) : la démonstration a été réécrite autour des 22
  photos trouvées (`assets/demo/LICENCES.md`). Le jour où l'on veut ces
  sujets, la meilleure source est une photo prise sur un VRAI chantier, avec
  l'accord du client et sans rien d'identifiable.
- [x] **Sur SA propre publication, un artisan voyait « Suivre » et
  « Contacter ».** Validé par vous le 26/10 (« cacher les deux ») : fait
  dans le fil, le fil vidéo et la page d'une publication
  (`src/lib/ma-fiche.js`, `verifier-fil` section 9).
- [x] **« Signaler »** (le drapeau) sur SA propre publication : retiré,
  validé par vous le 26/10 (« on peut enlever aussi ce signaler »). Il reste
  sur les publications des autres — les magasins d'applications vérifient
  qu'un signalement se trouve.
- [x] **« Masquer »** (l'œil barré) sur SA propre publication : retiré,
  validé par vous le 26/10 au soir (« enlève l'œil barré »). Il reste sur
  les publications des autres.
- [x] **La pastille « Les plus proches » de la page Demandes** ne triait
  par distance qu'APRÈS « mes métiers » et l'urgence. Tranché par vous le
  26/10 : **elle trie vraiment par distance** (`src/lib/tri-demandes.js`,
  `verifier-demandes`). Éteinte, l'ancien ordre revient : mes métiers, puis
  l'urgence. Elle reste ALLUMÉE par défaut : la page s'ouvre donc par
  distance — à changer si vous préférez ouvrir sur vos métiers.

**La relecture de ces décisions (26/10/2026, au soir)** — treize défauts
confirmés, chacun reproduit puis contre-examiné. Corrigés à l'écran et dans
les contrôles :

- [x] **Sur SA PROPRE FICHE** (ouverte d'un appui sur le nom de sa
  publication), l'artisan voyait encore « Suivre », « Demander un devis »,
  « Envoyer un message », « Laisser un avis » et « Signaler ». C'est la
  même raison que pour la publication : une phrase les remplace (« C'est
  votre fiche : les boutons pour vous contacter s'affichent chez les
  autres »). **Si vous préférez y garder les boutons, dites-le** : c'est
  une ligne.
- [x] **« Suivre » affichait une réussite que la base refusait** (on ne
  s'abonne pas à soi-même) : l'erreur de la base n'était jamais lue.
  Elle l'est, et l'affichage se défait s'il y a refus.
- [x] **Une demande dont la ville était TAPÉE** (sans toucher de suggestion)
  n'avait aucune position, et passait derrière un chantier à 300 km —
  même urgente, de votre métier, dans votre commune. Sa position est
  maintenant retrouvée au moment de publier, comme pour une annonce.
- [x] **« À distance égale » se juge à la distance AFFICHÉE** : deux cartes
  « à 12 km » sont à la même distance pour vous, et c'est alors votre
  métier puis l'urgence qui les départagent. Au dixième près, une demande
  tranquille d'un autre métier passait devant une urgence du vôtre.
- [x] Trois contrôles qui laissaient passer des défauts (le tri, les boutons
  de sa publication, les notifications de démonstration) vérifient
  maintenant ce qui est AFFICHÉ, et ont été éprouvés en cassant : 31 défauts
  remis exprès, 31 refusés.

Ce qui reste, et qui touche la base (donc votre accord) :

- [x] **La base accepte qu'un compte se demande un devis, un rappel, une
  urgence, ou s'écrive à lui-même.** Fermé le 29/10 par le lot S-b. L'écran ne le propose plus, mais un
  client modifié le peut, et l'artisan se notifie alors sa propre demande.
  La parade : une contrainte « pas soi-même » sur les quatre tables
  (comme `pas_sabonner_a_soi_meme` sur les abonnements), posée **« not
  valid »** parce que la vraie base contient **déjà une ligne de chaque**
  (1 conversation, 1 demande de devis, 1 demande de rappel, relevées par
  leur forme seulement). À ranger dans le lot S. Les retirer vous appartient
  (le connecteur refuse un `delete`) : elles ne gênent rien.
- [x] **La base écrit « X souhaite être rappelé » pour tout le monde** (fermé le 29/10 : « X attend votre appel »),
  Sophie comprise (`notifie_demande()`). Une tournure neutre — « X attend
  votre appel » — se pose avec la prochaine migration (lot S). La
  démonstration écrit mot pour mot ce que la base envoie, faute comprise.
- [ ] Les « j'aime » et « enregistrer » ont la même forme que l'ancien
  « Suivre » : une réponse de la base qui n'est pas lue. Moins grave (rien
  ne les refuse aujourd'hui), à reprendre au passage.
- [ ] **`supabase/seed.sql` ne peut plus être rejoué** (mesuré en
  transaction annulée) : ses comptes naissent particuliers, et
  `exige_un_compte_pro()` refuse leur fiche. Il reste un document, pas un
  outil — à retirer ou à réécrire, jamais à rejouer sur la vraie base.

### Les urgences par la position du téléphone — votre idée, PAS construite (26/10/2026)

**Décidé par vous le 26/10 : on finit d'abord le devis et la facture.** Ce
qui suit est le plan, pour le jour où l'on ouvrira un lot « urgences ».

**Aujourd'hui**, une urgence cherche l'artisan à la commune écrite sur sa
FICHE (souvent le centre de la commune), jamais à la position de son
téléphone : un artisan de Lambesc qui travaille à Aix est vu à Lambesc. Le
particulier voit tous les artisans disponibles dans leur rayon, du plus près
au plus loin, avec un délai (« ~45 min ») et une estimation de prix, puis il
choisit.

**Votre idée, telle que vous l'avez décrite :**

1. **c'est l'artisan qui l'allume**, lui-même (« Je suis disponible ici »),
   et il l'éteint quand il veut. Sans elle, rien ne change : la commune de
   sa fiche sert, comme aujourd'hui ;
2. **on ne MONTRE jamais où il est** : la position sert seulement à TRIER.
   Quand une urgence part, Opus propose **les 3 plus proches** ;
3. **il règle ses délais selon la distance**, par exemple « à moins de
   1 km : intervention en 20 minutes au plus », « de 1 à 5 km : 40
   minutes »… — au lieu d'un seul délai pour toutes les distances ;
4. **il choisit combien de temps sa position reste partagée pour UNE
   urgence**, et après ce délai elle ne l'est plus pour cette urgence-là,
   tout en restant active pour les urgences à venir *(à confirmer : c'est
   ainsi que je l'ai compris)* ;
5. le particulier choisit **en connaissance de cause** : une position
   grossière, un délai d'intervention (ou au moins de prise de contact),
   et déjà une base de tarif — elle existe depuis le lot T.

**Ce qu'a établi la recherche du 26/10** (trois études — le code, l'iPhone,
le droit —, puis une relecture adverse qui a revérifié chaque point
important dans le code et sur la vraie base, en lecture seule) :

1. **« On ne montre pas où il est » ne protège RIEN, et c'est mesuré.** La
   recherche d'urgence accepte n'importe quel point de départ et ne garde
   que les artisans dont le RAYON couvre ce point. En ne regardant QUE
   « l'artisan apparaît / n'apparaît pas » — sans jamais lire de distance —,
   **120 recherches suffisent à situer un artisan à 7,5 m près**
   (simulation de la vraie fonction, revérifiée le 26/10). Une distance
   arrondie, une limite par compte (un concurrent ouvre trois comptes
   particuliers) ou « trier sans montrer » n'y changent rien.
   > **Ce que la base RANGE se retrouve, à la finesse où elle le range.**
   > La seule protection est donc de ne jamais ranger une position plus
   > fine que ce qu'on accepte de voir public : **la COMMUNE**, ou au pire
   > une case d'au moins 1 km — et c'est la BASE qui arrondit, pas le
   > téléphone (un client modifié enverrait la position exacte).
2. **Une position précise dirait son domicile le soir, et l'adresse de ses
   CLIENTS le jour** : un concurrent apprendrait chaque jour où il
   travaille.
3. **Ce qui ralentit vraiment une urgence aujourd'hui, ce n'est pas la
   distance** : elle part à UN SEUL artisan, sans notification sur l'écran
   verrouillé (le « dernier mètre » des notifications push, §2.2), sans
   délai de réponse, sans « personne ne répond : choisir un autre
   artisan ». Mettre le plus proche en tête sans ce filet peut RALENTIR :
   s'il est sur un toit ou au volant, la personne attend sans le savoir.
4. **Proche ne veut pas dire libre.** En plein chantier, il ne peut
   peut-être pas partir. Ce qui compte pour la personne, c'est « il peut
   partir maintenant » et le délai. Et « Je réponds aux urgences » ne
   s'éteint jamais tout seul aujourd'hui : un artisan qui l'oublie allumé
   en vacances apparaît quand même.
5. **Les deux endroits « naturels » pour ranger une position sont lisibles
   SANS COMPTE** (mesuré sur la vraie base) : les coordonnées de la fiche
   (`professional_profiles`) et toute la table `sos_availability`. Une
   position irait dans une table À ELLE, privée, que personne d'autre ne
   lit.
6. **Le droit** (recommandation de la CNIL sur les applications mobiles,
   2025) : la permission de l'iPhone ne vaut PAS consentement — Opus doit
   demander le sien, éteint par défaut, et le refuser ne doit rien coûter ;
   la CNIL recommande de **privilégier une donnée fournie à la main** ; une
   **analyse d'impact (AIPD) est très probablement obligatoire** si le GPS
   arrive (le logiciel PIA de la CNIL est gratuit) — point à faire
   confirmer par un juriste. **Et la politique de confidentialité promet
   aujourd'hui l'inverse** : « Votre position n'est jamais relevée par
   votre téléphone » (`legal.js`). Elle se réécrit AVANT.
7. **L'iPhone** : `expo-location` 57.0.22 pour le SDK 57, absent d'Opus →
   un nouveau build de développement. Une position prise **une fois, au
   premier plan**, se vérifie en partie au navigateur ; le suivi en
   arrière-plan (autorisation « Toujours », batterie, contrôle d'Apple) ne
   se vérifie nulle part ici — **jamais d'arrière-plan.**

**La forme recommandée, dans cet ordre, et TOUT APRÈS le devis et la
facture :**

1. **les notifications push**, puis le filet « pas de réponse : choisir un
   autre artisan », et une expiration à « Je réponds aux urgences » — c'est
   ce qui rend une urgence réellement plus rapide ;
2. **« Disponible maintenant à [commune] jusqu'à [heure] », SANS GPS** :
   l'artisan choisit sa commune du moment à la main (prérempli avec celle
   de sa fiche) et une heure de fin. Aucun module natif, aucun nouveau
   build, vérifiable au navigateur et en démonstration, et rien de plus fin
   que ce qui est déjà public. La recherche s'en sert pour CLASSER, et
   l'écran dit une phrase — « en ce moment dans votre commune », « en ce
   moment à Rognes, signalé il y a 20 min » —, jamais une carte ni un
   dixième de kilomètre. Une garde contre la triche : sa commune du moment
   doit rester à une distance bornée de sa fiche ;
3. **vos délais par tranche de distance** se posent sur cette base ;
4. **le GPS, seulement si l'étape 2 est trop pénible à l'usage** : un
   bouton « Me localiser », d'un appui, qui ne fait que REMPLIR la même
   commune — la position précise ne quitte jamais le téléphone. Le même
   module servirait à un « Me localiser » pour l'adresse du PARTICULIER en
   urgence, qui est peut-être le gain le plus direct.

**Une autre fonction, peut-être celle que vous vouliez dire** : APRÈS qu'un
artisan a ACCEPTÉ une urgence, le client le voit arriver, comme un VTC,
pendant un temps limité. Elle est bien moins risquée : un seul destinataire
(celui qui l'attend chez lui), une destination connue, une durée bornée
jusqu'à l'arrivée. À distinguer de la recherche.

**Les questions à vous poser le jour venu** : « si un artisan accepte »
veut-il dire « s'il accepte d'être localisé pour être trouvé », ou « après
avoir accepté une urgence, le client le voit arriver » ? Acceptez-vous
« en ce moment dans votre commune » plutôt que « dans votre rue » ? Le rayon
se compte-t-il depuis sa fiche ou depuis sa commune du moment ? Combien de
temps dure une disponibilité « maintenant » ?

**Et ce qui manque DÉJÀ aux urgences, à faire dans le même lot** : la base
laisse envoyer une urgence à n'importe quel artisan, même s'il ne fait pas
ce métier (voir plus haut, « Les défauts relevés au tournage »).

### Le parrainage — votre idée, PAS construite (03/11/2026)

Le plan complet (version 3), relu par quatre relecteurs (68 remarques
contre-examinées, 165 corrections arbitrées) : **`docs/PLAN-PARRAINAGE.md`**.
Rien n'est construit.

**Vos réponses aux quatre questions, le 03/11/2026** (les quatre
recommandations) :

- **Q1 — quand** : après le lot 5 du devis. **Aucun code de parrainage
  avant la fin du devis** ;
- **Q2 — la page d'accueil** : dans le dépôt d'Opus ;
- **Q3 — une entreprise retirée ou transférée par l'administration** :
  elle cesse de compter ;
- **Q4 — un filleul qui supprime son compte** : il sort du décompte, sans
  laisser de trace.

Les questions Q5 à Q19 attendent leur moment (plan, §7).

Ce qu'il faut retenir d'ici là :

- **le format du code est figé dans ce plan** : 7 signes dont un de
  contrôle, 30 signes possibles. `K7P-Q4MB` est un **exemple de forme** :
  son dernier signe sera recalculé au lot R1 ;
- **tant que la liste d'attente d'Opus n'existe pas, aucune page ne propose
  de code ni de lien de parrainage** : sinon les codes ne seront pas les
  mêmes ;
- **le bouton « Inviter » ne sortira qu'avec une page qui répond** : le
  03/11, `opus-project.com/i/…` est redirigé, puis tombe en 404, et Opus
  n'est sur aucun magasin ;
- la page d'accueil est une **mise en ligne publique** : éditeur nommé, boîte
  aux lettres créée, fournisseur d'e-mails déclaré, mentions du site, AVANT
  de recueillir une seule adresse (les six préalables du plan) ;
- **le devis reste la priorité.**

**Trouvé en écrivant le plan, et qui ne dépend pas du parrainage** :

- [ ] **les textes devenus faux depuis l'étape M1d (02/11)** : ils disent
  encore que les données d'inscription sont « hors de l'export RGPD », alors
  que l'export les rend (`metadonnees_d_inscription`) — `CLAUDE.md` (section
  du SIRET, « Ce qui reste ouvert », point 4), `src/lib/api.js:325-328`,
  `src/OpusApp.js:123-124` et `:805`, `supabase/schema.sql:10049`. À
  corriger dans un lot de documentation ;
- [ ] **un petit lot « LCEN »**, sans attendre : remplacer la référence
  périmée « 6-III » (`src/data/legal.js`, `scripts/verifier-legal.mjs`, et
  le haut de ce fichier) par l'article 1-1 de la loi pour la confiance dans
  l'économie numérique, relu sur Légifrance au moment de corriger (plan,
  A.3) ;
- [ ] **« Publication partagée. » s'affiche sur Android même quand on
  referme la feuille sans rien envoyer** (`src/lib/partage.js:51`). À
  corriger à part ;
- [ ] **le registre des traitements du responsable** (RGPD, art. 30.1)
  n'existe pas : à créer, avec la liste d'attente et le parrainage (plan,
  A.4) ;
- [ ] **« Mot de passe oublié »** (plan, Q17) : Opus n'en a pas. Quelqu'un
  qui crée un compte avec l'adresse d'un autre la bloque. À faire avant
  d'ouvrir au public, et avant que la liste d'attente donne accès à un
  compte.

### L'addendum « QR & Dossier Travaux » — audité, PAS construit (19/10/2026)

Le document : `docs/ADDENDUM-QR-DOSSIER-TRAVAUX.md` (le PDF fait foi).
L'audit : `docs/AUDIT-ADDENDUM-QR.md`. **Le propriétaire veut finir le devis
d'abord**, et rien ne se refond sans sa validation. Ce qui en sort :

**Pour le devis — validé le 19/10, inscrit dans `PLAN-DEVIS.md` §10.15 :**

- [x] Les douze règles D1 à D12 de l'audit (le client est une fiche du
  carnet ; aucun lien d'origine obligatoire ; le lien vers une demande de
  devis s'appelle `quote_request_id` ; une clé `on delete set null` peut
  passer à vide sur un devis remis ; rien de ce qui est posé après la remise
  ne vit dans la ligne `devis` ; le PDF jamais dans `documents`…).

**Défauts qui existent DÉJÀ, revérifiés sur la vraie base le 19/10 — décidé
le 19/10 : un petit lot « S » (sécurité), mesuré, AVANT le lot 2 du devis
(ordre T → 1 → P → S → 2) :**

- [ ] **Stockage** (D7, R1) : les règles générales de remplacement et de
  suppression n'ont aucun filtre d'espace. **Avant le lot 2 du devis**, qui
  crée l'espace des PDF. Mesurer d'abord par une vraie écriture.
- [ ] **Partenariats entre pros** (R28) : une demande en attente se lit sans
  compte ; celui qui la reçoit peut en changer l'auteur en l'acceptant.
- [ ] **`demande_reponses`** (R23) : lisible sans compte. Aujourd'hui une
  réponse, aucun message.
- [ ] **Nom, ville, code postal de chaque compte** lisibles sans compte
  (R29) : une DÉCISION, à prendre avant tout écran de consentement.

**L'addendum lui-même, après le devis**, dans l'ordre de son §21 : relation
client ↔ pro, QR professionnel (attend la publication sur l'App Store et une
page lisible sans l'application), QR particulier (attend la caméra, donc une
reconstruction, et les notifications sur l'écran verrouillé), Dossier
Travaux, partage. Les dix-huit points à valider sont au §5 de l'audit.


### Fournisseurs et prix (module 7) — à trancher à son ouverture

L'étude `docs/COMPARATEUR-MATERIAUX.md` (17/10/2026) a rangé ses décisions
selon leur moment. Les deux qui se posaient tout de suite ont reçu leur
réponse le 18/10 :

- **les négoces inscriptibles comme artisans** : on attend, en le sachant
  (section « Les fournisseurs » plus haut) ;
- **la neutralité** reste OUVERTE, parce qu'elle dépend d'une question plus
  large. Réponse du propriétaire : « je ne sais pas encore comment me
  rémunérer sur Opus, mais je pense que les pros devront payer quelque
  chose ». **Le modèle économique d'Opus est donc à décider**, et la
  neutralité avec lui. Ce qui reste recommandé quel que soit le modèle :
  **un fournisseur peut acheter de la visibilité marquée « Annonce »,
  jamais un rang dans la liste des prix.** À trancher AVANT toute
  conversation avec un négoce ou un fabricant — une promesse faite au
  premier ne se reprend pas.

Les autres attendent leur module, et on ne les tranche PAS avant :

- [ ] **une plateforme de facture électronique partenaire, ou non** — à
  l'ouverture du module 3 (factures) ;
- [ ] **comment mesurer la lecture des factures**, et le geste séparé
  « retrouver mes prix dans mes factures » — au début du module 6 ;
- [ ] **le compte fournisseur à part, et ses offres** — au module 7, sauf si
  la question « Négoces » l'avance ;
- [ ] **le premier lot de matériaux** (recommandation : le métier du frère,
  puisque c'est lui qui aura des factures) et **l'âge à partir duquel un
  prix passe « à vérifier »** (proposition : 3 mois) — au module 7 ;
- [ ] **le sort des réponses et des annonces « fournisseur »** quand un
  fournisseur supprime son compte — au module 7 ;
- [ ] **les prix d'achat dans la future base vendue par API** — avec le
  troisième cahier des charges, jamais sans avocat ;
- [ ] **brancher les comptes fournisseurs des artisans** (votre idée du 18/10,
  `COMPARATEUR-MATERIAUX.md` §11) — au module 7. Les serveurs d'Opus qui se
  connectent avec les identifiants de l'artisan : **EXCLU**. Voie licite :
  d'abord ses propres fichiers (factures, tarif net téléchargé, réponses aux
  demandes de prix), puis un connecteur accordé par un négoce, négoce par
  négoce, en lecture seule et révocable — après la décision sur la
  neutralité. Un navigateur intégré : seulement avec l'autorisation écrite
  du négoce (règle 5.2.2 d'Apple) et l'avis d'un avocat.

> **Engagement de méthode, dès maintenant : les prix d'achat d'un artisan
> seront traités pour lui seul**, sous confidentialité, administrateur
> compris (`DONNEES-DES-ARTISANS.md` §5.2). Il n'est PAS écrit dans les
> textes légaux : ils décriraient un traitement qui n'existe pas encore. Il
> y entrera avec le module 6.

---

## La base de connaissances du BTP — une VISION, en attente de son cahier des charges (17/10/2026)

Le propriétaire, en parlant des prix du marché :

> « Au-delà d'Opus, je voudrais créer une base de données spéciale pour le BTP,
> avec toutes les informations croisées dans Opus, pour que nos agents
> deviennent imbattables sur le BTP : qu'ils connaissent toutes les lois, les
> DTU, les façons de faire, les étapes d'un chantier, les prix… Pour que, si on
> veut créer une nouvelle application sur le bâtiment, on utilise cette base
> avec une API. Je te donnerai un futur cahier des charges qui expliquera ce que
> je veux que ça devienne. »

**Rien ne se construit avant ce cahier des charges** — c'est la règle tenue
pour le second (« attendre validation du plan »). Mais trois choses se décident
DÈS MAINTENANT, parce qu'elles coûteraient cher à rattraper :

1. **Ranger les données d'Opus de façon RÉUTILISABLE.** Un poste de devis
   rangé avec son unité, son prix, sa date, sa région et sa catégorie de
   métier sert un jour à une base ; un poste rangé en texte libre ne servira
   jamais à rien. C'est déjà la direction du plan devis (quantité en nombre,
   unité en liste, centimes) ; elle devient une exigence. (Pour la base de
   postes, tranché au lot P le 23/10 : ni colonne métier ni région — aucun
   lecteur, et un poste n'a pas de lieu ; le métier se déduira des métiers de
   la fiche — plan 10.17.)
2. **Les données des artisans ne sont PAS à Opus.** Leurs prix sont leur
   secret commercial, leurs clients sont des tiers. Une base commune ne pourra
   naître que de contributions **consenties, retirables et anonymes** — jamais
   d'une copie silencieuse de ce qu'ils ont saisi. Écrit dans
   `docs/DEVIS-DU-PROPRIETAIRE.md` §5 et §6.
3. **Une base de connaissances ne se remplit qu'avec ce qu'on a le DROIT d'y
   mettre.** Les lois et décrets sont librement réutilisables ; les normes (les
   NF DTU sont des normes AFNOR vendues), les bases de prix commerciales et les
   guides professionnels ont chacun leurs conditions. La recherche du 17/10
   (`docs/SOURCES-DONNEES-BTP.md`) fait le tour de ce qui existe et de ce
   qu'on peut en faire — pour préparer ce cahier des charges, pas pour le
   remplacer.

### Et le modèle économique qu'il y voit (17/10/2026)

> « Si l'IA analyse tout ce qui se passe sur Opus — chaque poste, chaque terme
> employé, chaque tarif — on aura la plus grosse base de données spécialisée
> dans le BTP, et on pourra un jour faire une clé API et faire payer cette
> base. »

**C'est cohérent, et c'est le modèle des grandes bases étrangères** (RSMeans
aux États-Unis, BCIS au Royaume-Uni). Ce qu'Opus aurait de plus qu'elles, et
qu'aucune base française n'a : **les prix des devis ACCEPTÉS**. Une base
classique publie des prix estimés ; Opus saurait quels prix les clients ont
réellement signés, et lesquels ils ont refusés. C'est le vrai prix du marché.

Quatre conditions, et la première décide des trois autres :

1. **La confiance des artisans EST la base.** Si un artisan découvre que ses
   données sont vendues sans qu'il l'ait compris, il part, et ses collègues
   avec lui : la base cesse d'être alimentée et meurt. D'où la transparence,
   le consentement et la contrepartie (`docs/DEVIS-DU-PROPRIETAIRE.md` §6.4,
   `docs/DONNEES-DES-ARTISANS.md`).
2. **Seuls des agrégats anonymes se vendent** — jamais un prix rattachable à
   un artisan, jamais une donnée d'un de ses clients.
3. **Le volume vient d'abord.** Une base vaut par le nombre d'artisans actifs
   et sa fraîcheur. L'ordre est donc : rendre Opus indispensable, et la base
   naît en chemin — pas l'inverse.
4. **À qui on la vend se décide.** Des prix du marché vendus à un assureur
   pour baisser ses remboursements, ou à une plateforme pour tirer les prix
   vers le bas, se retourneraient contre les artisans qui les ont fournis.
   La liste des acheteurs acceptables est une décision du propriétaire, à
   écrire dans le futur cahier des charges.

Et une protection en retour : le producteur d'une base de données qui a fait
un investissement substantiel est protégé contre son extraction (CPI L341-1).
La base d'Opus le serait comme celles qu'elle ne peut pas copier aujourd'hui.

**Tranché par le propriétaire le 17/10 :** « on ne donnera jamais aux autres
artisans d'Opus d'où vient l'information — on ne dira pas “Dylan à Lambesc
prend 25 €” ». La règle technique qui en découle, et qui va plus loin que ne
pas écrire le nom : **aucun chiffre ne doit permettre de DEVINER la source.**
« Placo à Lambesc : 25 € » désigne Dylan même sans son nom s'il est le seul
plaquiste d'Opus à Lambesc. D'où quatre gardes, à tenir par la base et non par
l'écran : un **nombre minimal d'artisans différents** derrière chaque chiffre
(sinon rien ne s'affiche), une **zone large** (département ou région, jamais
la commune), une **période de plusieurs mois**, et une **fourchette** plutôt
qu'un prix exact.

**Et deux précisions du même jour.** Le propriétaire : « il faut que les prix
correspondent à chaque région » — **la fourchette est donc régionale**, pas
nationale (un prix de Paris n'est pas un prix de Provence). Et un chiffre
porte sur un **poste précis**, jamais sur un mot : dans ses propres devis, « le
placo » vaut 48 €/m² en contre-cloison simple, 58 € en cloison isolée et 72 €
en faux plafond isolé. « Placo : 25 € » serait faux même anonyme.

### Décidé le 25/11/2026 — à ne pas perdre

- [ ] **« Mot de passe oublié »** : Opus n'en a pas (vérifié le 25/11). À
  construire **juste après 2c**, avec « Se connecter avec Google » et « avec
  Apple » (décision du 25/11). Il faudra : une boîte d'envoi sur
  `opus-project.com` (à créer par le propriétaire chez IONOS) branchée sur
  Supabase, le lien qui rouvre Opus (son schéma est entré dans la reconstruction
  de 2c-0, le 26/11), la configuration Google Cloud et Apple, et le SIRET vérifié
  quand un artisan s'inscrit par Google.

  **Décidé le 26/11/2026 par le propriétaire (« Oui, un code ») : un CODE à
  6 chiffres, pas un lien.** Le modèle d'e-mail de Supabase envoie
  `{{ .Token }}` ; l'application le fait taper, puis
  `verifyOtp({ email, token, type: 'recovery' })` et `updateUser`. Pourquoi :
  un code marche même quand l'e-mail est lu sur l'ordinateur, et un filtre
  de messagerie d'entreprise qui ouvre les liens avant la personne ne peut
  pas le gâcher. Il ne demande aucune pièce native. Le détail, et ce qui
  reste à mesurer (durée de validité, limite d'envoi intégrée de Supabase) :
  la note « connexion » de 2c-0, à reprendre dans le cahier du lot de la
  connexion.

  Et une règle à tenir dans ce lot, trouvée en préparant 2c-0 : l'identité
  de l'application qui tourne (Opus ou Opus Dev) se lit côté NATIF, par
  `expo-application` (`Application.applicationId`) ; l'adresse de retour
  s'écrit `${Application.applicationId}://auth/callback`. **Jamais**
  `Constants.expoConfig`, `Linking.createURL` ni `makeRedirectUri` : dans
  Opus Dev, ils décrivent la configuration servie par le PC, c'est-à-dire
  Opus.
- [x] **Les quatre phrases d'autorisation d'iOS** (photos, appareil photo,
  micro, enregistrer dans Photos) : validées telles quelles par le
  propriétaire le 26/11/2026, avant la reconstruction. Elles vivent dans
  `app.json` → `ios.infoPlist` ; en changer une demande une construction.
  **Construites le 26/11** ; vues en français sur l'iPhone pour la
  Photothèque et l'appareil photo. Celles du micro et d'« Enregistrer dans
  Photos » ne se sont pas encore présentées.
- [ ] **L'attestation décennale du compte principal finit vers le
  01/01/2027** : demander la nouvelle à l'assureur, et la joindre dans « Mon
  entreprise ».
  > **27/12/2026** — relevée par la forme (aucune date recopiée) : valable
  > au 01/01/2027, plus au 26/01/2027 : elle peut ne plus l'être dès le
  > 02/01/2027. Toujours à faire ; voir (h) de « Après l'étape 2c-4b ».
  > **02/01/2027** — elle n'est PLUS valable : voir « Après l'étape 2c-5b »,
  > « Ce qui vous attend ».
- [x] **La clé Anthropic est refusée** (25/11, « invalid x-api-key » dans les
  journaux de la fonction `ai`, quatre appels) : le propriétaire crée une
  nouvelle clé et la range dans Supabase → Edge Functions → Secrets
  (`ANTHROPIC_API_KEY`), guidé pas à pas. Puis vérifier dans les journaux
  qu'un appel passe. **RÉGLÉ le 26/11/2026 au soir** : l'ancienne clé était
  EXPIRÉE. Une première clé neuve a été refusée elle aussi (cause non
  établie) ; la seconde, créée avec la portée « Default Workspace » et sans
  expiration (« Never »), passe : au `journal_ia`, un « recit » et un
  « ameliorer » `ok` à 20 h 09, jetons comptés, et les trois versions vues
  sur l'iPhone. L'ancienne clé et la première neuve sont supprimées. Le
  détail et les leçons : CLAUDE.md, « « La clé Anthropic est refusée » — la
  clé avait expiré ».
- [ ] **Le texte d'erreur de la clé ne nomme pas l'expiration** (relevé le
  26/11) : `messageLisible()` (`supabase/functions/ai/index.ts`) dit « une
  clé révoquée ou recopiée de travers », alors que la vraie cause du 25/11
  était une clé EXPIRÉE ; et son texte du crédit épuisé envoie encore vers
  `console.anthropic.com → Plans & Billing` (l'adresse renvoie aujourd'hui
  vers `platform.claude.com`). Deux phrases à retoucher, puis un
  redéploiement de la fonction : rien ne presse.
- [ ] **« Votre entreprise — aucun point » sans phrase dessous** dans la carte
  « Pour le remettre » (relevé par la mesure du vert, 25/11) : « Ce devis » a
  sa phrase « rien ne manque… », l'entreprise non. Demandé au propriétaire,
  pas encore décidé.

#### Le vert de « Pour le remettre » — la relecture du 25/11 au soir

**Corrigé** (relecture à trois angles, chaque constat contredit ; règle
« Accélérer ») : le vert s'allumait sur une liste PÉRIMÉE entre la
confirmation d'une écriture et le retour de la liste (VERT-1), et pour de
bon quand la relecture des totaux échouait (VERT-2) ou était jetée avant
une écriture refusée (VERT-3, un défaut de 2b-1 : le texte « aucun point »
était déjà faux, le vert l'a rendu visible) ; il clignotait vert → orange →
vert → orange → vert à chaque champ quitté (VERT-4). La règle tenue
désormais : **une liste n'est sûre que si aucune relecture n'est à venir
après une écriture confirmée** (`relectureAVenir()` de la file, recopiée par
`majAttente`, lue par `etatDeLaListe`). La coche est passée APRÈS le titre
(E5 : le titre reculait de 15 points en haut, 17 en bas). Six trous de
contrôle fermés (C1 à C6). Ce qui reste, à poser au propriétaire ou à
savoir :

- [ ] **Question au propriétaire — le vert au-dessus d'un « À vérifier »**
  (VERT-5 et E1, mineur). La ligne passe au vert dès que la liste compte 0
  point, même quand la carte porte un avis « À vérifier » : un franchisé au-
  delà de 37 500 €, une attestation décennale qui finit avant la fin de
  validité du devis, un devis « Offert » qui ne coûte rien, un devis sans
  objet. C'est voulu (un avis ne bloque jamais une remise, décision de 2b-4)
  et le texte dit vrai (« aucun point »). **Son cas à lui** : son attestation
  décennale finit vers le 01/01/2027 — un devis valable 30 jours au délai par
  défaut, ou 60 jours, porte probablement déjà l'avis sous une ligne verte
  (déduit de `finDeLAttestation`, pas mesuré sur la base). Trois réponses
  possibles : (a) la ligne dit aussi « · N avis à vérifier » — mais le texte
  0 / 0 tient déjà sur deux lignes à 393, et à 320 il en prendrait trois
  (estimé sur une capture, pas mesuré) : il faudrait agrandir les gabarits
  de `garderLaPlace`, donc la ligne partout ; (b) pas de vert tant qu'un avis
  existe — **mesuré faux** (`option-b.mjs` du contradicteur) : avec une
  décennale annuelle au 31/12 et un devis de 30 jours, l'avis sort les 25/11,
  01/12 et 15/12, et la ligne redevient orange avec « aucun point », la
  plainte même du 25/11 ; (c) garder le vert tel quel (c'est l'état actuel).
  Dans tous les cas, **pour 2c** : le geste de remise relit `avisDuDevis` et
  MONTRE les avis avant de numéroter, sans les rendre bloquants — c'est là
  que « avant de remettre ce devis » prend son sens.
- [ ] **Limite connue — la liste lue un autre jour** (VERT-6 et E2, mineur,
  antérieur au vert). La ligne montre la dernière liste lue ; rien ne la relit
  au retour de l'application au premier plan, au passage de minuit, ni après
  une écriture faite depuis un AUTRE appareil du même compte (le frère, lui,
  ne peut pas toucher aux devis du propriétaire : `est_mon_entreprise`). Les
  points qui dépendent de la date : `entreprise_ancienne` (jugé à l'INSTANT,
  `now() - 365 jours`), `devis_attestation` et `devis_attestation_date` (au
  jour de Paris), le rang 14 (au jour de Paris). **Mesuré** par le
  contradicteur, au navigateur en démonstration (`mesure-e2.mjs`) : horloge
  avancée de 201 jours (la décennale de démonstration en vaut 200), la ligne
  reste verte 4 s après, et après avoir ouvert puis fermé la carte ; le devis
  quitté puis rouvert, la liste relue dit « ce devis — 1 point », en orange.
  Ce qui le corrigerait, à mesurer d'abord : abonner la saisie à `AppState`
  et relire au passage à « active » SEULEMENT si le jour a changé ou si la
  lecture date de plus d'une heure (sinon la ligne clignote à chaque centre
  de notifications, Face ID, choix d'une photo), plus une minuterie unique
  jusqu'au prochain minuit ; vérifier que « · mise à jour… » ne fait pas
  sauter la ligne verte à 320. **Pour 2c** : la remise rappelle
  `motifs_refus_remise` et ne se fie jamais à la ligne.
- [ ] **Question au propriétaire — les icônes ne suivent pas la taille du
  texte** (E3, mineur, toute l'application). `@expo/vector-icons` pose
  `allowFontScaling: false` par défaut, et `mk` (`icons.js`) ne le transmet
  pas : en « Taille de texte plus grande » d'iOS (AX5, × 3,571), le titre
  grossit, la coche reste à 11 points — comme le chevron de la même ligne et
  toutes les icônes d'Opus. Le débordement sur le chevron que la relecture
  annonçait n'est PAS reproduit : refait avec les vraies chasses d'Oswald, il
  reste 5,7 points entre l'encre et le trait du chevron au pire cas (320
  points, AX4), et une collision n'existerait qu'à des largeurs d'écran
  qu'aucun iPhone n'a (≈ 314-316, 328-331, 345-347, 365-368 points) ; la
  coche passée APRÈS le titre (E5) garde la même somme de largeurs —
  non remesuré. Ce qu'il ne faut PAS faire : `flexShrink: 1` seul sur le
  titre (la ligne sauterait d'environ 51 points en passant au vert), ou une
  coche agrandie seule (elle chevaucherait le chevron). À juger sur l'iPhone
  en AX3 à AX5, puis à décider pour toutes les icônes.
- [ ] **Question au propriétaire — la coche pour qui voit mal le rouge et le
  vert** (E4, mineur ; les chiffres CORRIGÉS par le contradicteur). Le texte
  porte l'information (WCAG 1.4.1 tenue) ; c'est le « coup d'œil » qui
  s'affaiblit. En deutéranopie, le passage de l'orange au vert se voit comme
  un AFFADISSEMENT — même teinte, environ 96°, saturation de 51 à 15 (orange
  « moutarde » #7E6F0A, vert olive grisâtre #6E6850) —, pas comme un passage
  au vert : écart ΔE2000 de 15,0 sur le filet et 16,3 sur le titre, contre
  52,7 en vision normale. Environ 2 % des hommes voient comme cette
  simulation (deux couleurs primaires) ; les autres daltoniens rouge-vert,
  environ 6 %, gardent une partie du virage (ordre de grandeur : teinte de
  78° à 128°, ΔE2000 ≈ 23). La coche Feather est fine : 8,3 × 6,0 points à
  11 (9,8 × 7,0 à 13), un trait de 0,92 point (1,08), posée 2,7 points
  au-dessus de la ligne de base (3,2 en bas). Deux dessins à lui montrer,
  sans paquet nouveau (`MaterialCommunityIcons` est déjà importé) :
  « check-bold » (trait plein) ou « check-circle » (disque plein), à la
  taille du titre + 2, `alignItems: 'baseline'` ; la boîte (13 et 15 points)
  reste sous celle du titre (16,3 et 19,3) : la ligne ne grandirait pas.
  « La même coche en trait plus épais » n'existe pas avec une police
  d'icônes. S'il choisit, ouvrir la forme figée de `verifier-devis` (C5 et le
  dessin) et remesurer la hauteur à 320 et 393.
- [ ] **Trous de contrôle laissés ouverts, à savoir** : la balise
  `<PourRemettre>` de la saisie (la carte) reçoit le même `etat` et la même
  `lue` que la ligne, et rien ne la fige (trou de 2b-1, noté par la
  contradiction de C1) ; `verifier-atelier` accepte toute alerte du linter
  sous le plafond — un `no-dupe-keys` passerait le jour où une alerte
  `react-hooks` serait corrigée sans redescendre le plafond (C6 ferme le cas
  des six clés du vert, pas les autres) ; et `mesure-devis`, seule à voir le
  dessin et la fenêtre de confirmation au navigateur, n'est toujours pas
  dans `npm run verifier` (« s. » la tient, il ne la joue pas).
- [x] **Corrigé par la vérification indépendante, le 26/11** : « Relire »
  (sous des totaux illisibles) touché pendant qu'une ligne s'écrit. La
  relecture lisait la base AVANT l'écriture mais portait déjà la génération
  courante : la confirmation n'en lançait pas une seconde, et le pied
  gardait les totaux d'AVANT jusqu'au geste suivant (le vert, lui, n'était
  pas touché : la liste se relisait). Une confirmation remet désormais
  `generationRelue` à vide, et seule la relecture la plus RÉCENTE parle —
  ce qui ferme aussi la variante plus ancienne où la première répondait
  après la seconde. Tenu par « m quater » de `verifier-devis`, éprouvé par
  trois sabotages ; le banc du vérificateur (27 scénarios) rend les mêmes
  résultats ailleurs, et ses quatre cas K justes.
- [x] **Limite connue — un contrôle qui BOUCLE bloque `npm run verifier`.**
  Trouvé par la vérification : `aRelire` qui ne retombe jamais (un
  sabotage) fait rougir `verifier-devis` (deux ✘), puis un cas plus loin
  tourne sans fin (le renvoi du plafond relancé à chaque `totaux`), et
  `npm run verifier` n'a aucun délai par contrôle : il resterait bloqué au
  lieu de rougir (sur GitHub, le travail s'arrête au bout de son délai
  général). Un délai par contrôle, à poser avec 2c-E.
  **Fait le 26/11/2026 (étape 2c-E)** : 300 s par contrôle, le GROUPE de
  processus arrêté, compté « N'A PAS PU SE LANCER » (éprouvé avec
  `--delai 4` : un contrôle qui boucle et un petit-enfant qui boucle,
  arrêtés tous les deux). Ce délai n'est contrôlé que par son TEXTE : C11,
  « Après l'étape 2c-E ».
- [ ] **Pas vérifié sur l'iPhone** : le vert qui attend le retour de la liste
  sur la vraie base (l'orange « Des changements partent… » dure de l'envoi
  au retour de la liste, au lieu de clignoter), la coche après le titre, et
  VoiceOver sur la ligne.

### Après l'étape 2c-4a — ce qui reste (22/12/2026)

2c-4a — la SONDE du partage, dans Opus Dev seulement, avec des fichiers
INVENTÉS (`src/lib/essai-du-partage.js`, sous les exemples de « Mes devis ») —
a été construite le 22/12 (de `b1f8bd0` à `f2f3849`), puis éprouvée par un
banc de 103 sabotages et relue une fois (« Accélérer »). Les moyens sont
corrigés dans le commit qui suit cette section (CODE-1, TEL-1, MES-1, et les
trous C3, C4, C6 du banc) ; la note des corrections est dans le dossier de
travail de la session. Ce qui reste, et qui ne gêne pas l'essai sur
l'iPhone :

> **24/12/2026 — la sonde est RETIRÉE** depuis le 22/12 (`e412827`, E23 du
> cahier 2c-4 v3) : `src/lib/essai-du-partage.js` n'existe plus, « Mes
> devis » ne la charge plus, et 4a.11 (`verifier-devis`) refuse qu'elle
> revienne. Son essai sur l'iPhone est fait (22/12,
> `docs/travail-2c-4/8-essai-iphone-2c-4a.md`), et la note des corrections,
> « dans le dossier de travail de la session » plus haut, est recopiée dans
> le dépôt (`docs/travail-2c-4/construction/2c-4a-corrections.md`,
> `a58967a`). Ci-dessous : ce qui ne parlait que de la sonde est coché
> « sans objet » ; ce que l'iPhone a tranché le 22/12 est coché, avec sa
> mesure ; ce que 2c-4b a repris sous un autre nom est coché « repris sous
> … » et reste ouvert là-bas ; le reste (l'enveloppe, les fichiers préparés,
> la purge, les contrôles) reste ouvert, avec une note quand 2c-4b l'a
> changé.

**(a) Des trous de contrôle (le banc), mineurs :**

- [x] **C5 — `BtnOutline` peut ignorer `disabled` sans que rien rougisse.**
  4a.10 vérifie que la sonde PASSE `disabled: true`, jamais que `BtnOutline`
  (`ui.js`) l'honore ; `verifier-cibles` ne lit pas `disabled` (le cahier lui
  attribuait S96). En 2c-4a, le verrou de la sonde rattrape l'appui ; mais
  VoiceOver annoncerait « désactivé » un bouton qui répond, et en 2c-4b
  « Rouvrir le document » pendant la préparation reposera sur lui. La
  fermeture est écrite et éprouvée (lire, dans l'arbre de `ui.js`, que le
  `Pressable` de `BtnOutline` porte `disabled={disabled}`).
  > **24/12/2026 — repris sous B105** (« Après l'étape 2c-4b », (b)), où il
  > reste ouvert : la sonde est retirée (`e412827`).
- [ ] **C1 — `estUnDossierDEnvoi` peut accepter un autre niveau sans que
  4a.2 bis le voie.** Écrite `segments.includes(DOSSIER_DES_ENVOIS)`, la
  garde laisserait passer `…/devis-envois/<jeton>/<jeton>/` et
  `…/devis-envois/sous/<jeton>/` — donc `effacerLeDossier` et la feuille.
  Aucun cas refusé de 4a.2 bis ne finit par un jeton valable sous un mauvais
  niveau ; deux lignes de plus dans `DOSSIERS_REFUSES` le fermeraient
  (éprouvé par le banc).
- [x] **C2 — rien ne tient la règle « les textes de la sonde vivent dans
  `TEXTES_D_OPUS_DEV` ».** Un texte écrit en dur dans `essai-du-partage.js`
  n'est vu ni par H.2 ni par 4a.10. Et la sonde en affiche déjà un :
  « <nom> : contenu absent », le `throw` d'`ecrireInvente`, montré brut par
  `resultatPreparation`. Depuis les corrections, les adresses de l'essai F
  (`/index.bundle?platform=ios&dev=true&minify=false`) sont aussi des
  littéraux : une liste fermée des littéraux devra les autoriser nommément.
  > **24/12/2026 — sans objet** : la sonde est retirée (`e412827`) ; ses
  > textes ont quitté `TEXTES_D_OPUS_DEV` et l'oracle H.2, et 4a.11 refuse
  > qu'elle revienne.
- [ ] **C7 — un nom fabriqué atteint le module natif.**
  `globalThis['__turbo' + 'ModuleProxy']('RN' + 'Share')` dans la sonde passe
  tout : c'est la limite que `verifier-imports` déclare lui-même. La
  fermeture proposée (refuser tout accès CALCULÉ à `globalThis[…]`,
  `global[…]`, `window[…]`, `self[…]` dont l'index n'est pas un littéral, dans
  `src/`, `App.js`, `index.js`) n'a aucun faux positif aujourd'hui.
  > **24/12/2026** — la sonde est retirée, mais la limite reste pour tout
  > fichier de `src/` : un nom fabriqué atteindrait le module natif sans que
  > `verifier-imports` le voie. La fermeture proposée vaut toujours.
- [ ] **O1 (une observation) — la garde pure `estUnDossierDEnvoi` ne lit que
  les deux derniers segments** : `…/Caches/devis-valides/devis-envois/<jeton>/`
  passe, et `optionsDuPartage` accepte une adresse placée là. Sans effet
  aujourd'hui (`dansLesEnvois` exige le cache de l'application, et
  `ouvrirLaFeuille` relit les noms par `nomsDans`, qui rend `[]` hors de lui) ;
  mais son commentaire (« un dossier de `devis-valides/` … rend `false` ») en
  dit plus qu'elle n'en fait : à corriger dans le commentaire, ou à fermer.

**(b) Ce que la sonde mesure mal, ou dit mal (la relecture), mineur :**

- [ ] **MES-2 — la question 2 ne peut pas prouver que `ACTIVITES_EXCLUES`
  retire quelque chose.** Aucun essai n'ouvre la feuille SANS exclusions :
  l'absence d'« Enregistrer l'image » ou d'« Attribuer à un contact » avec
  un PDF et un PNG peut venir d'iOS. Le commentaire « la sonde les mesure »
  (`envoi-devis.js`) en dit trop (les identifiants sont très probablement
  justes). Corriger la phrase, ou ajouter une contre-épreuve sans exclusions.
  > **24/12/2026 — la phrase est corrigée** (`2a5ba23`) : « la sonde les
  > mesure » est retiré du commentaire d'`ACTIVITES_EXCLUES`
  > (`envoi-devis.js`), qui laisse à l'essai de 2c-4b sur l'iPhone de dire
  > si « Annoter » a quitté la feuille. Les treize questions de cet essai ne
  > le demandent pas
  > (`docs/travail-2c-4/construction/2c-4b-questions-iphone.md`) : à
  > ajouter. La contre-épreuve sans exclusions ne se fera plus par la sonde,
  > retirée.
  > **27/12/2026** : l'essai de 2c-4b sur l'iPhone ne l'a pas demandé non
  > plus ; toujours ouvert.
- [x] **LIG-1 — essai F, après le premier appui** : la ligne « Fichiers encore
  là » cherche les fichiers réussis des appuis PRÉCÉDENTS dans le NOUVEAU
  dossier (le précédent a été effacé) : « non » même quand le dernier fichier
  est là, et « poids envoyé » pour un téléchargement. La question 10 ne lit
  pas cette ligne.
  > **24/12/2026 — sans objet** : la sonde est retirée (`e412827`) ; la
  > question 10 a été répondue le 22/12 sans lire cette ligne.
- [x] **LIG-2 — quitter « Mes devis » pendant l'essai F** affiche « avant que
  la feuille de partage rende la main » (F n'ouvre aucune feuille) ; et un
  essai F abandonné qui finit après un nouvel essai F écrit `phaseF` sans
  regarder son jeton. (Pendant un essai F, l'aide en cours est désormais
  propre à F ; le texte de l'abandon, lui, n'a pas changé.)
  > **24/12/2026 — sans objet** : la sonde est retirée (`e412827`).
- [x] **Q-1 — trois questions se lisent mal.** Question 8 : le « poids
  envoyé » de D est la somme du PDF témoin (39 553 octets) et de la photo,
  quand Mail montre chaque pièce arrondie : une réponse « non » ne voudrait
  rien dire. Question 11 : les lignes sous les boutons sont probablement
  sous la feuille ouverte (DÉDUIT). Question 4 : « Enregistrer dans
  Fichiers » et « Copier » laissent les fichiers inventés dans Fichiers et
  dans le presse-papiers — à faire supprimer ensuite.
  > **24/12/2026 — sans objet** : l'essai de la sonde est fait (22/12) et la
  > sonde est retirée. Si « Enregistrer dans Fichiers » ou « Copier » ont
  > servi à la question 4, des fichiers inventés peuvent rester dans
  > Fichiers ou dans le presse-papiers de l'iPhone : rien ne le dit.

**(c) Les fichiers et les données (la relecture), mineur :**

- [x] **DON-1 — les ORIGINAUX des photos des essais D et E restent dans le
  cache de l'application** (plusieurs Mo, plus de 20 Mo pour E), copiés par
  la Photothèque (`Library/Caches/ImagePicker/…`), à la déconnexion, au
  passage à un autre compte et après une fermeture par iOS ; la sonde
  n'efface que SA copie dans `devis-envois/`. Ils gardent leur position GPS
  (`exif: false` ne retire rien du fichier) : la question ne le dit pas
  (envoyés à soi-même, sans danger).
  > **24/12/2026 — sans objet pour la suite** : la sonde est retirée, plus
  > rien ne copie ces photos. Les originaux des essais D et E du 22/12
  > restent dans le cache d'Opus Dev, sur le seul iPhone du propriétaire,
  > tant qu'iOS ne le vide pas (DÉDUIT).
- [ ] **DON-2 — la purge de `start()` ne tourne pas qu'« au démarrage et à
  chaque connexion »** (T23, commentaire d'`OpusApp.js`) : aussi sur
  « Réessayer » de la bande hors ligne (tous écrans), au passage en compte
  pro et à la vérification du type en arrière-plan. Dès aujourd'hui, version
  publiée comprise, un document rouvert affiché par la fiche d'un devis
  validé (`devis-ouverts/`) peut être effacé sous l'afficheur ; en 2c-4b, les
  fichiers d'un volet prêt ou fini le seraient aussi. À reprendre AVANT 2c-4b
  (ne purger qu'à l'entrée d'un compte).
  > **24/12/2026 — PAS repris avant 2c-4b** : `start()` commence toujours
  > par la purge (`purgerLesFichiersPrepares`), et « Réessayer » de la bande
  > hors ligne l'appelle (LU `src/OpusApp.js`). Sur la fiche d'un devis
  > validé, les fichiers d'un volet prêt ou fini, ou le document rouvert,
  > peuvent donc être effacés sous l'écran (DÉDUIT, pas mesuré). À reprendre
  > avant une version publiée.
- [x] **DON-3 — l'état de la sonde survit à la déconnexion** : il vit au
  niveau du module, et la déconnexion ne remonte qu'`OpusApp`. Le dernier
  résultat et `phaseF` passent au compte suivant, contre « Se déconnecter,
  c'est repartir de zéro ». Données inventées, Opus Dev seulement.
  > **24/12/2026 — sans objet** : la sonde est retirée (`e412827`).
- [x] **DON-4 — un échec au milieu des copies de D ou E** rend `preparation`
  sans effacer le dossier, alors que T13 dit « un refus efface ce qu'il a
  préparé » ; les photos copiées restent jusqu'à l'essai suivant ou la
  sortie de « Mes devis ».
  > **24/12/2026 — sans objet** : la sonde est retirée (`e412827`).
- [x] **SEC-1 (pour 2c-4b) — `telecharger` accepte `http://` pour toujours**,
  pour la sonde. Les adresses signées de 2c-4b sont en HTTPS : rien ne part
  en clair aujourd'hui. En 2c-4b : `http://` sous `__DEV__` seulement.
  > **24/12/2026 — repris sous C5 de la relecture « code et contrôles » de
  > 2c-4b** (« Après l'étape 2c-4b », (d)) : la sonde, seule utilisatrice de
  > `http://`, est retirée ; `telecharger` l'accepte encore.

**(d) Ce que les corrections laissent à l'iPhone :**

- [x] **La pause de 800 ms de TEL-1 est DÉDUITE**, pas mesurée : rien ne mesure
  ici l'animation de fermeture de la Photothèque. Si la feuille des essais D
  ou E ne s'ouvre toujours pas, la question le dira (l'aide en cours le
  demande) ; la parade suivante serait deux appuis (« Choisir les photos »,
  puis « Ouvrir la feuille »).
  > **24/12/2026 — vu sur l'iPhone le 22/12** : questions 8 et 9, « oui » —
  > la feuille s'est ouverte avec les photos de la Photothèque, et Mail a
  > proposé ses tailles (`docs/travail-2c-4/8-essai-iphone-2c-4a.md`). La
  > sonde est retirée.
- [x] **La boucle longue de l'essai F (MES-1)** télécharge le paquet de
  développement servi par l'ordinateur (17 580 238 octets, MESURÉ le 22/12
  sur un serveur du conteneur ; la PREMIÈRE demande de cette variante fait
  tout transformer au serveur, 12 à 20 s ici, sans doute plus sur le PC).
  Les états d'Opus sont datés au moment où le JavaScript les reçoit, qui
  peut être APRÈS le retour : la ligne les montre bruts. Que la mesure soit
  faite (un téléchargement EN COURS quand Opus quitte l'écran) ne se sait
  que sur l'iPhone, et la ligne le dit dans les deux cas.
  > **24/12/2026 — MESURÉ sur l'iPhone le 22/12** (question 13) : le
  > téléchargement en cours quand Opus est passé en arrière-plan s'est
  > arrêté, et a fini en « La requête a expiré » à +72 746 ms ; aucun état
  > « active » noté (cause non établie). 2c-4b en tient compte : la fiche
  > abandonne la préparation en arrière-plan (T21).
- [ ] **CODE-1, pour 2c-4b** : un paquet présent dont le chargement LÈVE,
  demandé au rendu, part à `ErrorUtils.reportFatalError`. Dans Opus Dev,
  c'est l'écran rouge, et la sonde le dit désormais ; dans une version
  PUBLIÉE, un rapport fatal ferme Opus (DÉDUIT, non mesuré). Le vrai geste de
  2c-4b chargera le paquet au premier appui : à trancher avant lui (le
  charger pendant un chargement de module, sous la garde de Metro, où le
  `try` l'attrape — mesuré sous `node` —, ou l'accepter).
  > **24/12/2026 — PAS tranché par 2c-4b** : la fiche fait charger le paquet
  > au premier appui sur « Ouvrir la feuille de partage », le second geste
  > de l'envoi (`moduleDePartage`, appelée par `ouvrirLaFeuille`,
  > `partage-devis.js`, dont le commentaire redit le risque) ; la sonde du
  > rendu (`partageDansLApplication`) ne le charge pas. Reste à trancher
  > avant une version publiée.
  > **27/12/2026** : dans Opus Dev, le paquet s'est chargé au premier appui
  > sur « Ouvrir la feuille de partage » (question 4 de l'essai de 2c-4b : la
  > feuille s'est ouverte, DÉDUIT) ; ce que ferait une version publiée reste
  > à trancher.
- [x] **Les neutralisations du banc** (le défaut ET la vérification qui le
  garde retirés ensemble) n'ont pas été jouées : pour la plupart des
  sabotages de la sonde, 4a.10 est la seule garde.
  > **24/12/2026 — sans objet** : 4a.10, leur seule garde, est partie avec
  > la sonde (`e412827`) ; 4a.11 vérifie qu'elle ne revient pas.

### Après l'étape 2c-4b — ce qui reste (23/12/2026)

**Essai sur l'iPhone : FAIT le 27/12/2026** — dix questions, dix « oui »
(voir (h), à la fin de cette section). Le 23/12, une version simplifiée des
treize questions (`docs/travail-2c-4/construction/2c-4b-questions-iphone.md`,
écrites le 22/12) lui avait été posée ; sa réponse, le 24/12 : « Plus
tard ». Le 27/12, dans Opus Dev, sur la vraie base, après `git pull` et
`npx expo start -c` (ni migration, ni `npm ci`, ni reconstruction) : un
brouillon d'essai créé exprès, validé, envoyé à lui-même par Mail avec ses
deux pièces, rouvert, puis supprimé. Il a pris `DEV-2026-0002` sur son
compte, pour toujours ; et son attestation décennale est valable au
01/01/2027, plus au 26/01/2027 (voir (h)) : finie, un devis qui répond
« Oui » — ou ne répond pas — à la question décennale ne se valide plus sans
une attestation valable.

> **02/01/2027** : c'est pire que cela. Tant qu'elle garde sa date dans « Mon
> entreprise », un devis « Non » ne se valide pas non plus : « Après l'étape
> 2c-5b », « Ce qui vous attend ».

2c-4b — le bouton « Envoyer à votre client » sur la fiche d'un devis validé,
le volet qui prépare le document et ses pièces, puis la feuille de partage
de l'iPhone — a été construite le 22/12 (de `5eaf377` à `5da8223`), puis
éprouvée par un banc de 180 sabotages et relue une fois (« Accélérer »),
sous trois angles. Les quatre graves et les onze moyens du banc, et le moyen
de la relecture (C1), étaient tous des TROUS DE CONTRÔLE — le code
d'aujourd'hui est juste, mais la fiche et le volet ne tournent ni sous `node`
ni au navigateur, et rien ne refusait qu'on les casse. Ils sont fermés par
une vérification nouvelle, 4b.19 (`verifier-devis`), qui fige ENTIERS la
colle de la fiche et `VoletEnvoi.js` (le commit qui suit cette section) ;
aucun fichier de `src/` n'a changé. Ce qui reste, et qui ne gêne pas l'essai
sur l'iPhone :

**(a) Ce que 4b.19 coûte, et ce qu'elle ne fait pas :**

- [ ] **Toute retouche de la colle de la fiche ou du volet fait rougir
  4b.19** — `executerUnOrdre`, `lancerLaPreparation`, `ouvrirDepuisLeBouton`,
  `evenement`, les quatre effets, les places qui nomment un geste de
  l'envoi, la liste des `api.<nom>`, les imports, et `VoletEnvoi.js` entier
  (styles compris). C'est voulu : la retouche se DÉCIDE, en recopiant la
  forme entière et en le disant dans le message du commit. Le refus ne
  montre que le premier écart.
- [ ] **4b.19 dit que rien n'a BOUGÉ, pas que c'est JUSTE.** Une fonction
  pure qui construirait les outils de la préparation (avec une horloge
  injectée), que `verifier-devis` ferait tourner, garderait le jour de
  l'alerte (B77) par son comportement : proposé par le banc, non fait.
- [ ] **`mesure-devis` (au navigateur, hors de `npm run verifier` et de
  GitHub) verrait probablement un volet sans alertes (B72)** : lu dans sa
  section 2c-4b, NON JOUÉ. Le faire tourner en CI fermerait la même famille
  par le comportement.
- [ ] **Les neutralisations du banc** (le défaut ET la vérification qui le
  garde retirés ensemble) n'ont pas été jouées ; ni quelques secondes formes
  des sabotages du cahier (S20 f1, S23 f1, S24 f2, S28 f1 et f3, S99 f1,
  S100 f2, S108 f2, S18 avec un en-tête `Authorization`).

**(b) Des trous de contrôle mineurs (le banc) :**

- [ ] **B45b — après une suppression qui a retiré le document mais pas le
  devis, « Envoyer » reste affiché.** `etatDuGeste` pourrait oublier
  `aRangerForce` sans que rien rougisse ; la chaîne refuse proprement
  (`documentAbsentEnvoi`) et la fiche se relit. La fermeture (figer
  `etatDuGeste`) est écrite et éprouvée par le banc (K6).
- [ ] **B105 — `BtnOutline` peut ignorer `disabled`** (déjà noté en 2c-4a,
  C5). « Rouvrir » regarde de toute façon `verrou.current`, les flèches des
  exemples bornent leur rang : aucun effet visible, mais VoiceOver ne dirait
  plus « estompé ». Fermeture éprouvée (K12 bis).
- [ ] **C17 — la garde `devis_id` / `pro_id` de `preparerSousLeVerrou` peut
  disparaître sans que rien rougisse** (un bloc relu d'un autre devis ou
  d'une autre entreprise serait accepté). C'est une seconde garde : la
  première est dans `api.relireLeBloc`, figée par 4b.16. Fermeture éprouvée
  (KC1 : `preparerLEnvoi` qu'on fait tourner sur un bloc minimal fabriqué).
- [ ] **C47 — le verrou du devis pourrait être rendu dès le DÉBUT de la
  préparation** : les faux outils comptent « pris une fois, rendu une fois »,
  pas le moment. Le verrou local de la fiche bloque déjà la suppression et
  le rangement : aucun effet visible aujourd'hui. Fermeture éprouvée (KC2).
- [ ] **C62 — `phraseDuRefus` afficherait la valeur d'un `refusInattendu`**
  si une étape en portait une : défaut latent (aucune n'en porte), et dès
  qu'une étape y mettrait `e.message`, 4a.0 bis refuse. Fermeture éprouvée
  (KC3).
- (Fermés en passant par 4b.19, rien à faire : **B09** — la fiche qui lirait
  « Mon entreprise » « pour information » ; **B40** — la génération pas relue
  au second appui.)

**(c) Ce que la relecture « droit et écran » laisse ouvert, mineur :**

- [ ] **DROIT-1 — `coutDecennaleManquante` dit « La loi demande de joindre
  l’attestation d’assurance décennale au devis, quel que soit le client. »**
  aussi quand la page ne cite la décennale que PAR PRUDENCE (la question
  « Ces travaux peuvent-ils engager votre garantie décennale ? » restée
  vide, qui vaut « Oui »). L. 243-2 ne vise que les personnes soumises à
  L. 241-1 ; Opus distingue ailleurs les deux natures (rang 11 :
  `devis_attestation` « La loi », `devis_decennale` « Par prudence »).
- [ ] **DROIT-2 — des phrases ajoutées par 2c-4b promettent l'envoi sans
  condition** : `listeVide` (« … vous permet de l’envoyer à votre
  client… »), `ficheARanger` (« Pour l’envoyer à votre client, rangez-le
  d’abord. ») et les quatre formes de `phraseDesPiecesAJoindre` (« … la fiche
  du devis validé les préparera avec lui pour l’envoi »). Tant que `STATUT`
  vaut `'essai'`, tout devis validé est un devis d'essai, et hors d'Opus Dev
  la fiche dit `essaiAilleurs` : une future version PUBLIÉE construite
  pendant l'essai porterait les deux textes, contradictoires.
- [ ] **ECRAN-1 et C2 — après « Ce devis n’existe plus, ou n’est plus à
  vous : rien n’est parti. Revenez à « Mes devis ». »**, le seul bouton,
  « Revenir au devis », ramène à la fiche, qui ne se RELIT pas (aucun ordre
  `relireLaFiche` sur ce refus) : le devis supprimé y paraît encore
  « Validé », avec « Envoyer à votre client », qui refusera de nouveau.
- [ ] **ECRAN-2 — un échec d'AFFICHAGE du document rouvert** dit « Le document
  n’a pas pu être téléchargé : vérifiez votre réseau, puis réessayez. »
  (`echecDeLAffichage`) sans bouton « Réessayer » (T27 n'est pas tenu sur ce
  chemin), alors que le fichier montré est LOCAL, déjà vérifié par sa taille
  et son MD5 : ce n'est ni un téléchargement ni le réseau.
- [ ] **ECRAN-3 — une image jointe arrive chez le client comme une PHOTO,
  sans son nom** (mesuré par la sonde de 2c-4a) : deux justificatifs en image
  arrivent comme deux photos que le message nomme sans pouvoir dire laquelle
  est laquelle, et rien ne le dit à l'artisan (la passation de la
  construction affirmait le contraire). `avisFormatImage` nomme le fichier
  technique (« Devis DEV-2026-0742 - Justificatif label sous-traitant
  1.heic »), que personne ne voit, et dit « sous-traitant 1 » au lieu du
  nom ; `avisImage` parle d'« une attestation réduite » pour des
  justificatifs de label.
- [ ] **ECRAN-4 — deux attestations décennales citées (T9)** : la liste du
  volet porte deux lignes identiques au poids près, et l'alerte « au moins
  une a pris fin » ne dit pas laquelle.
- [ ] **ECRAN-5 — VoiceOver dans le volet** : le titre « Envoyer ce devis à
  votre client ? » n'a pas `accessibilityRole="header"` (le projet le pose
  43 fois, dont dans `ApercuDevis.js`), et la roue (`ActivityIndicator`)
  porte « occupée » mais aucun nom. (Toucher `VoletEnvoi.js` fera rougir
  4b.19 : c'est attendu, la forme se refige en le disant.)

**(d) Ce que la relecture « code et contrôles » laisse ouvert, mineur :**

- [ ] **C3 — « Rouvrir le document » reprend sur un écart le refus de
  l'envoi**, qui dit « rien n’est parti » alors que rien ne part ; son
  « Réessayer » recompare au bloc lu à l'ouverture, sans relire la fiche :
  un bloc récrit ailleurs (un second rangement) fait revenir le refus à
  chaque appui.
- [ ] **C4 — `feuilleRef` est écrite (ordres `prendreFeuille`,
  `rendreFeuille`) et jamais lue** : du code mort (la machine tient déjà
  `feuilleEnCours`). 4b.19 le fige avec le reste : le retirer se refige.
- [ ] **C5 — `telecharger` accepte encore `http://`** (déjà noté en 2c-4a,
  SEC-1), alors que la sonde, sa seule utilisatrice, est retirée. Aucun
  chemin exploitable : la chaîne ne passe que l'adresse signée HTTPS qu'elle
  vient de demander.
- [ ] **C6 — `paquetCharge`, `erreurDuPaquet` et `paquetAttrapeParMetro`
  n'ont plus d'appelant dans `src/`**, mais restent dans la version publiée
  (des octets du `.hbc`, dont la marge sous l'alarme est d'environ 28 Ko).
  > **24/12/2026** : la marge est de 26 091 octets sur `ac1e2f5` (mesuré par
  > GitHub).
- [ ] **C7 — `lireUnePieceSupabase` n'arrête pas sa requête quand le délai
  d'Opus (10 s) expire** : seul le signal de la préparation l'arrête ;
  `relireLeDocumentSupabase`, lui, l'arrête par son propre contrôleur.

**(e) Rien de tout cela n'avait tourné sur l'iPhone ni sur la vraie base**
quand cette section a été écrite (le 23/12 au matin). L'essai sur la vraie
base est FAIT depuis (le point suivant), et celui de l'iPhone le 27/12 (le
point (h)).

**(f) L'essai sur la vraie base (23/12/2026, de 11 h 36 à 11 h 57 UTC)** —
cahier v3 §6.10, avec l'accord du propriétaire (« Oui, Opus est fermé »),
trois comptes jetables à Brest, 124 vérifications justes, 0 en échec, 312
requêtes ; base revenue à l'identique, relevée deux fois ; contrôlé par un
second agent : « fidèle, avec réserves ». Le compte rendu entier :
`docs/travail-2c-4/9-essai-vraie-base-2c-4b.md`. Ce qu'il laisse :

- [x] **L'élision devant la raison sociale d'un sous-traitant** : « le
  justificatif du label de Isolations… », dans le MESSAGE que l'artisan
  envoie à son client, dans la liste du volet et dans une pièce manquante.
  Corrigé le 23/12 (`deDevant`, `envoi-devis.js`, et 4b.9 bis) : « d’ »
  devant une voyelle (accentuée, « Œ » et « y » compris), « de » sinon — le
  « h » garde « de », Opus ne sait pas s'il est muet ou aspiré. Les trois
  modèles s'écrivent désormais « le justificatif du label % », le « % »
  recevant la préposition ET le nom : à montrer au propriétaire.
- [ ] **Les vérifications du TEXTE du volet et du message comparent
  l'application à ses propres textes** (`TEXTES_DE_L_ENVOI`) : elles disent
  quels blocs apparaissent, dans quel ordre, pas que la phrase est juste —
  l'attendu contenait lui-même « du label de Isolations ». L'élision a été
  trouvée en RELISANT. Les textes de l'envoi restent à montrer au
  propriétaire, un par un.
- [ ] **Une pièce de plus de 10 Mio, envoyée en un seul POST, est rangée en
  morceaux** : son eTag finit par « -2 » (mesuré à 20 866 662 octets ; à
  10 485 760, c'est encore un MD5). `empreinteDeLEtag` rend alors vide, et
  l'envoi ne compare que la taille (`avisEmpreinte`, prévu par T11). Une
  attestation ou un certificat de cette taille est rare, mais l'espace
  `documents` en accepte jusqu'à 20 Mio (`schema.sql`, section 13) : entre
  10 et 20 Mio, l'envoi part avec l'avis « Opus n’a pu comparer que la
  taille ».
- [ ] **Tant qu'Opus est en essai, aucun volet ne dit les phrases du coût**
  (`coutDecennaleManquante`, `coutLabelManquant`) : un bloc d'essai ne les
  montre pas (E10, voulu). Vues seulement sur une copie du résultat « hors
  essai ».
- [ ] **Ce que l'essai n'a pas joué** : la feuille de partage, le volet à
  l'écran et `ouvrirLaFeuille` (iPhone seulement) ; les téléchargements par
  `File.downloadFileAsync` (faits par `curl` sous `node`) ; le JPEG de 8 Mo
  envoyé par le chemin du NAVIGATEUR de l'application, pas par celui du
  téléphone ; des devis validés par l'API, pas par le bouton.
  > **27/12/2026 — joué en grande partie par l'essai sur l'iPhone** ((h)) :
  > la feuille ouverte depuis la vraie fiche, le volet à l'écran,
  > `ouvrirLaFeuille`, les téléchargements du TÉLÉPHONE (MESURÉ dans les
  > journaux : trois fichiers — le PDF et deux pièces — signés et
  > téléchargés depuis Opus Dev, le certificat de 8 132 170 octets compris,
  > aucun servi par le cache), et un devis validé par le bouton. Reste : le
  > chemin d'ENVOI du téléphone pour une pièce de 8 Mo (le certificat du
  > propriétaire était déjà dans « Mon entreprise » avant l'essai).
- [ ] **Trois connexions temps réel** (`GET /realtime/v1/websocket`, 101,
  une par ouverture du navigateur) : la quatrième fois, cause toujours pas
  établie.
  > **27/12/2026** : trois connexions temps réel (101) aussi pendant l'essai
  > sur l'iPhone, venues de l'application « OpusDev », à l'ouverture et à
  > deux reconnexions : celles-là sont normales (l'application ouvre le temps
  > réel sur le téléphone). La cause de celles du navigateur d'essai reste
  > non établie.
  > **28/12/2026** : cause probable, voir la note du 28/12 sous la première
  > de ces connexions (l'essai de 2c-3a, le 08/12).
- [ ] **Les relevés de fin ne gardent pas leurs sorties brutes** (le
  contrôleur a dû reconstituer les requêtes des empreintes) : un prochain
  essai range la sortie de chaque relevé à côté de son journal.

**(g) Au juriste, pour 2c-4** (cahier 2c-4 v3, §9 et §10 ; les questions J-E
sont écrites dans `docs/travail-2c-4/3-lecture-droit.md`, §5) — à joindre à
la liste « Au juriste » de « Après l'étape 2c-2 », (c). Rien ne bloque un
devis d'essai ; tout est à relire avant un vrai devis :

- [ ] **J-E3** — l'attestation décennale citée par un devis validé a pris
  fin entre la validation et l'envoi : laquelle joindre (A. 243-3) ? Le
  propriétaire a choisi l'ancienne, avec une alerte à l'artisan (Q4 :
  « L'ancienne, avec une alerte ») : est-ce assez ?
- [ ] **J-E11** — un devis dont la page dit « à joindre » ou « à annexer »
  une pièce part sans elle, parce qu'Opus ne l'a pas trouvée ou ne sait pas
  préparer son fichier (Q3 : « Il envoie sans elle ») : quelle conséquence,
  pour l'attestation décennale (C. assur. L. 243-2) et pour un justificatif
  de label (C. conso. L. 224-114 II, L. 224-115, L. 242-51 II) ? L'artisan
  qui la joint lui-même s'acquitte-t-il de l'obligation ? Le message doit-il
  dire qu'elle manque ?
- [ ] **J-E4** (complète C10) — la page figée dit « à joindre à ce devis »
  et « à annexer à ce devis », et ne pourra jamais dire « jointe » : envoyée
  dans le même message que les pièces, dont le nom porte le numéro du devis,
  est-ce suffisant ? Faut-il un autre mot pour les devis à venir ?
- [ ] **Le formulaire de rétractation en fichier à part est reporté** (Q6 :
  « Plus tard (Recommandé) ») : 2c-2 l'avait promis pour 2c-4 (le cahier
  2c-2, D8 : « 2c-4 l'enverra AUSSI en fichier à part ») ; il reste dans le
  PDF, seul sur sa dernière page, parce qu'Opus ne sait pas encore prouver
  quelle page du PDF est le formulaire. Au juriste avec J-V3 (« Après
  l'étape 2c-2 », (c)) et J-E10 (deux exemplaires du formulaire, si l'un est
  rempli et pas l'autre).

**(h) L'essai sur l'iPhone (27/12/2026, de 11 h 51 à 12 h 07, heure de
Paris)** — par le propriétaire, dans Opus Dev, sur la vraie base, à
`470e96e` (le dernier commit de code est `ac1e2f5`) : un brouillon d'essai
créé exprès, validé (`DEV-2026-0002`), son document rangé, préparé avec
l'attestation décennale et le certificat de 8 Mo, envoyé à lui-même par
Mail, rouvert, puis supprimé. Ses réponses aux dix questions, mot pour
mot : « 1 oui / 2 oui / 3 oui / 4 oui / 5 oui / 6 oui / 7 oui / 8 oui /
9 oui / 10 oui » ; aucune capture. Le compte rendu :
`docs/travail-2c-4/10-essai-iphone-2c-4b.md` (l'entrée du cahier de 2c-4 :
`docs/CAHIER-LOT-2C-4.md`) ; le résumé : CLAUDE.md, « ESSAYÉ SUR L'IPHONE
le 27/12/2026 (2c-4b) ». Ce qu'il établit :

- [x] **La feuille s'ouvre depuis la vraie fiche, avec les trois fichiers,
  et Mail les envoie** (questions 3 à 6, VU) : l'avancement, la liste, le
  titre « Essayer l’envoi de ce devis ? », le bouton visible sans défiler,
  l'objet et le message d'un devis d'essai, le PDF marqué « Document d’essai
  — sans valeur » sur chaque page, puis « Le partage s’est fait… ». Et Mail
  laisse l'artisan ajouter lui-même un fichier (VU : utile à J-E11, (g)).
- [x] **Les téléchargements du téléphone** (MESURÉ dans les journaux) : le
  PDF (40 310 octets), l'attestation (76 514) et le certificat (8 132 170),
  chacun par une adresse signée, servis par le stockage, jamais par le
  cache ; **aucune lecture de « Mon entreprise »** pendant les trois
  préparations de 11 h 58 (T7). La comparaison, elle, se fait sur le
  téléphone — la taille, et le MD5 quand l'eTag en est un : vue par son
  issue seulement (DÉDUIT, LU dans `envoi-devis.js`).
- [x] **« ‹ Devis » arrête une préparation** (question 2 : la fiche revient
  tout de suite, VU ; l'arrêt, LU), **le mode avion parle français et
  n'envoie rien** (question 7, VU ; MESURÉ : aucune requête), **« Rouvrir le
  document »** (question 8) et **la suppression** (question 10 ; MESURÉ : le
  document puis le devis retirés, 0 devis validé et 0 objet dans l'espace
  `devis` après) tiennent sur le téléphone.
- [x] **Les états 7 et 10 de l'exemple du volet tiennent sur l'écran de son
  iPhone** (question 9, VU) : l'alerte en tête, lisible sans défiler, et
  « Ouvrir la feuille de partage quand même » en entier. (Au navigateur, à
  320 × 568, une alerte longue y finit sous le pied, dans l'écran des
  exemples : un iPhone plus petit reste à voir.)
- [x] **La chaîne « Valider et numéroter » sur un brouillon CRÉÉ dans la
  séance** (MESURÉ : le brouillon créé, puis la validation, l'envoi et le
  rangement du document, une seule fois) : la correction du 21/12 (« il
  manque devisId ») tient une seconde fois (DÉDUIT).

Ce qu'il laisse :

- [ ] **Ce que l'essai n'a pas vu** : VoiceOver (ECRAN-5, (c)) ; Messages,
  WhatsApp ou AirDrop depuis la vraie fiche (seul Mail a servi) ;
  « Annoter » vraiment retiré (MES-2 de « Après l'étape 2c-4a », non
  demandé) ; l'arrière-plan pendant une vraie préparation (T21) ; une pièce
  réellement manquante ou une attestation réellement finie sur la vraie base
  (seulement les états inventés 7 et 10) ; les noms des fichiers vus dans
  Mail (« oui », sans détail), ni le type des deux pièces (PDF ou image) ;
  un écran de 320 points ; Android.
- [ ] **La fin d'une préparation relancée après une coupure** : après
  « Réessayer » (question 7), la préparation a bien atteint la base
  (MESURÉ : la relecture, deux listes et le PDF à 12 h 05 min 45), puis la
  fiche a été quittée environ deux secondes plus tard, avant la fin — son
  démontage arrête la préparation (LU : `revenirDuDevis`, et l'événement
  `demontage` de la machine du volet). Comment elle a été quittée n'est pas
  établi : volet ouvert, deux barres de retour sont à l'écran, celle de
  l'application, qui quitte la fiche pour « Mes devis », et « ‹ Devis »,
  qui revient à la fiche (LU) ; un appui sur la première donne exactement
  cette trace, comme « ‹ Devis » suivi aussitôt d'un appui sur elle
  (DÉDUIT). À lui demander : a-t-il vu deux barres, et laquelle
  a-t-il touchée ? Ce n'est pas un défaut ; mais aucun journal ne prouve
  qu'une préparation relancée va jusqu'au bout.
- [ ] **Renouveler l'attestation décennale du compte principal** : relevée
  par la forme le 27/12 (aucune date recopiée), elle est valable au
  01/01/2027, mais plus au 26/01/2027. Sans la nouvelle, rangée dans « Mon
  entreprise », un devis qui ne répond pas « Non » à la décennale (la
  réponse vide vaut « Oui ») ne se validera plus (`devis_attestation`, ou
  `devis_decennale` sans réponse). Elle peut ne plus être valable dès le
  02/01/2027 : à demander à l'assureur sans attendre. Voir aussi (h) de
  « Après l'étape 2c-3b-4b » et « Décidé le 25/11/2026 ».
  > **02/01/2027** — elle n'est PLUS valable : voir « Après l'étape 2c-5b »,
  > « Ce qui vous attend ».
- **Le compteur** (dit au propriétaire avant l'essai) : `DEV-2026-0002` est
  pris pour toujours (le compteur 2026 de son compte vaut 2, relevé par la
  forme) ; le prochain devis validé de ce compte portera `DEV-2026-0003` en
  2026, et `DEV-2027-0001` à partir du 1er janvier.
  > **02/01/2027** : l'année a tourné, ce sera `DEV-2027-0001`.

La suite : 2c-5, en remesurant d'abord le poids du paquet iOS (marge
d'environ 26 000 octets sous l'alarme de 8 227 733).

> **29/12/2026** : l'alarme a été relevée à 8 327 733 octets le 27/12, et
> 2c-5a est en place sur la vraie base (section suivante).

## Après l'étape 2c-5a — ce qui reste

Écrit le 27/12/2026 par le correcteur de 2c-5a, après le banc
(`docs/travail-2c-5/construction/banc-2c-5a.md`) et les quatre relectures
(`relecture-droit-2c-5a.md`, `relecture-base-2c-5a.md`,
`relecture-ecran-2c-5a.md`, `relecture-code-2c-5a.md`). Les constats graves
et moyens sont corrigés (`corrections-2c-5a.md`, dans le même dossier) ;
ce qui suit est ce qui reste : les mineurs, que la règle « Accélérer » ne
fait pas corriger, et ce que les corrections laissent ouvert.

**Où on en est, le 02/01/2027** (cette liste a été mise à jour le 29/12, puis
ce jour-là) :

- [x] **la migration** `lot_2c_5a_reponse_du_client` : appliquée le 28/12 à
  18 h 25 (heure de Paris), relevée avant et après, 55 lignes justes sur 55
  chaque fois (`docs/travail-2c-5/migration-2c-5a/LISEZ-MOI.md`) ;
- [x] **l'essai sur la vraie base** : le 28/12 de 18 h 27 à 18 h 33,
  225 vérifications justes sur 225, base revenue à l'identique ; contrôlé :
  « fidèle, avec réserves »
  (`docs/travail-2c-5/essai-vraie-base-2c-5a/rapport.md`) ;
- [ ] **l'essai sur votre iPhone** : avec celui de 2c-5b, en une seule fois
  (votre réponse du 29/12) ; **le `git pull` est permis depuis le 02/01/2027**.
  Tout est dans « Après l'étape 2c-5b », « Ce qui vous attend », qui dit aussi
  où en est votre attestation décennale.

### (a) À montrer au propriétaire, puis au juriste

- [ ] **28 devis par case : cela revient sur votre réponse du 15/12**
  (« Plus tard » pour les 200 places de « Mes devis »). Une case coupée dit
  combien de devis ne sont pas affichés ; ceux-là s'ouvrent depuis la fiche
  de leur client (« Ses devis »). C'était écrit dans « À savoir » de
  `docs/travail-2c-5/7-questions.md`, mais pas dans les questions que vous
  avez vues. Aujourd'hui, avec trois brouillons, rien ne se voit. Si cela ne
  vous convient pas, dites-le : 28 est un nombre à changer, avec une
  migration.
- [ ] **Quatorze textes écrits pendant la construction**, qu'aucun cahier n'a
  donnés et que personne n'a approuvés (`TEXTES_DE_LA_REPONSE`,
  `src/lib/reponse-devis.js`). Les dix premiers, courts :
  - les trois boutons de confirmation : « Le noter accepté », « Le noter
    autrement », « Retirer la réponse » (`confirmerTardif`,
    `confirmerChangement`, `confirmerRetrait`) ;
  - sous une case coupée d'un seul devis : « 1 devis de cette case n’est pas
    affiché : le plus ancien. », ou « … : celui dont la validité finit le
    plus tard. » dans « En attente » (`partielUn`, `partielUnAttente`) ;
  - « 2 documents à ranger », le pluriel de la bande (`bandePlusieurs`) ;
  - « La réponse notée de ce devis n’a pas pu être lue. » (`nonLue`) ;
  - « Le devis que vous venez de quitter est dans cette case, parmi ceux qui
    ne sont pas affichés. » (`cibleCachee`) ;
  - « 1 devis n’a pas pu être classé dans une case : le voici. » et son
    pluriel (`nonClasse`, `nonClasses`).
  Les quatre autres, écrits par le correcteur, disent du droit ou une règle :
  - `changerAccepteTardif` — « Vous l’aviez noté accepté (accord du …),
    après la fin de validité. Le noter autrement ? S’il l’a vraiment accepté
    et que vous avez accepté sa réponse à votre tour, le contrat existe :
    changer la note ne le défait pas. » ;
  - `retirerAccepteTardif` — « Retirer la réponse notée ? S’il l’a vraiment
    accepté et que vous avez accepté sa réponse à votre tour, le contrat
    existe : retirer la note ne le défait pas. » ;
  - `suppressionAccepteTardif` — « Vous l’avez noté accepté après la fin de
    validité : si vous avez accepté sa réponse à votre tour, c’est un
    contrat, que la loi peut vous obliger à conserver plusieurs années, avec
    ce que votre client vous a signé ou écrit. Gardez-en d’abord une copie
    hors d’Opus. » ;
  - `jourChange` — « Le jour a changé depuis l’ouverture de cette fiche :
    « Aujourd’hui » et « Hier » ne sont plus les mêmes jours. Vérifiez quand
    vous avez eu son accord, puis touchez de nouveau « Enregistrer ». Rien
    n’a été enregistré. »
  Les trois premiers (DROIT-A1) disent qu'après la fin de validité, la
  réponse du client ne forme le contrat que si l'artisan l'a acceptée à son
  tour (C. civ. 1117, ce que la phrase `tardif` dit déjà au moment de
  noter). **J-C15, au juriste** : ces trois phrases suffisent-elles, et
  « à votre tour » est-il juste quand l'artisan a commencé les travaux sans
  rien écrire ?
- [ ] **Les AUTRES textes de 2c-5a, à vous montrer aussi** : ceux de l'écran
  venus du cahier (`6-cahier-v2.md` §5.6 ; `TEXTES_DE_LA_REPONSE` en compte
  86 en tout, les quatorze ci-dessus compris), les quatre phrases de refus
  d'OP035 (§4.10) et les phrases nouvelles de la politique de confidentialité
  (§6.1). `7-questions.md` promettait de vous les montrer avant de les
  écrire ; le dépôt ne garde votre accord que pour la phrase de la CGU
  (`8-reponses.md`).
- [ ] **La phrase CGU de 2c-5a n'a pas bougé** (approuvée mot pour mot le
  27/12) : aucune correction ne la touche. Sa fin, « Opus ne garde aucun
  devis au-delà de votre compte », n'est pas tenue par le code dans deux cas
  (DROIT-A4, plus bas) : à trancher avec le propriétaire avant la mise en
  ligne.
- [ ] **Au juriste, avec J-V1** : quatorze questions, écrites en français
  courant dans `docs/travail-2c-5/7-questions.md`, « Ce qui va au juriste »,
  et avec leurs articles dans `6-cahier-v2.md` §6.5 (J-C1 à J-C20). Celles
  que 2c-5a touche déjà : ce que vaut « Accepté » noté par l'artisan (J-C1),
  la fin de validité un dimanche ou un jour férié (J-C2), l'accord tardif
  (J-C3, J-C15), la suppression d'un devis accepté (J-C10), le refus (J-C11)
  et l'accord de vive voix (J-C16). Rien n'empêche un devis d'essai ; tout
  est à relire avant votre premier vrai devis.

### (b) Les mineurs des relectures

- [x] **DROIT-A2** (le jour « Aujourd’hui » d'une lecture de la veille) :
  **réglé par la correction E-1 / CODE-1** (la fiche ouverte relit son
  rangement quand le jour de Paris du téléphone change, et
  `ecrireLaReponse` relit avant d'écrire un accord). Reste ce qu'aucun
  contrôle ne fait tourner au téléphone : l'effet de l'écouteur `AppState`
  sur l'iPhone (question 16 de `questions-iphone-2c-5a.md`).
- [ ] **DROIT-A3 / CODE-8** : la phrase Q4 de la suppression
  (`suppressionAccepte`, `suppressionOffre`) se tait quand le rangement de
  la fiche n'a pas pu se lire ; la confirmation garde son corps de 2c-3b-4a,
  sans dire que l'avertissement manque.
- [ ] **DROIT-A4** : la fonction `compte` supprime le compte de connexion
  même après un « Ménage incomplet » d'un espace du stockage, et sa liste
  s'arrête à 1 000 documents (`LIMITE_LISTE`) : la fin de la CGU de 2c-5a
  n'est pas garantie au-delà.
- [ ] **DROIT-A5** : `vides.en_attente` (« un devis validé vient ici tant que
  vous n’avez pas noté la réponse ») oublie la validité qui court et le
  document rangé (texte du cahier, pas encore montré au propriétaire : à
  reprendre avec lui).
- [ ] **DROIT-A6** (préexistant, élargi) : un particulier qui supprime son
  compte n'apprend pas que la note de SA réponse reste chez l'artisan
  (`CE_QUI_EST_GARDE`, « Combien de temps »).
- [ ] **DROIT-A7** : le rappel `oral` (« De vive voix… ») dit moins que
  L. 221-9 (la signature des deux parties ; c'est l'artisan qui fournit la
  confirmation) — au juriste.
- [ ] **BASE-R1** : `mes_devis_en_liste` trie toutes les lignes (plus de
  tas borné à 201) et écrit des fichiers temporaires au-delà de quelques
  milliers de devis sous le `work_mem` de la vraie base (2 184 kB, mesuré) ;
  sans effet aujourd'hui (3 devis).
- [x] **BASE-R2** : la case est calculée DEUX fois dans la liste (`zone_de`
  pour couper et compter, `rangement_de` pour afficher). **Réglé par 2c-5b**,
  qui passe le lien de version aux DEUX endroits (section 57.6), tenu par
  l'essai 58 et la parité ; l'un sans l'autre rangeait 28 cartes dans une case
  qui n'est pas la leur (MESURÉ sur une copie). Les deux calculs restent.
- [ ] **BASE-R3 / CTL-4** : la parité `cas-validation` et l'essai 57
  rougissent s'ils passent à cheval sur minuit à Paris (quelques secondes par
  jour) — un « Run failed » sans défaut.
  Le geste à faire si cela arrive : relancer le job, rien d'autre.
- [ ] **BASE-R4** : entre la migration et le `git pull`, l'application
  d'avant reçoit au plus 28 devis par case sans le dire (aucun effet
  aujourd'hui : 3 brouillons). C'est l'état de votre iPhone depuis le
  28/12 (DÉDUIT : votre dernier `git pull` connu est celui du 27/12),
  jusqu'au prochain, permis depuis le 02/01/2027.
- [ ] **E-3** : la grille déborde en texte agrandi (AX1 et au-delà : les
  rangées se chevauchent ; la case a une hauteur fixe).
- [x] **E-4** : quitter pendant l'écriture ramenait dans l'ancienne case —
  **réglé en passant par CODE-2** (la cible du devis repart à vide, la liste
  relue dit sa case) ; pas revu au navigateur.
- [ ] **E-5** : VoiceOver — les choix du mode ne forment pas un
  `radiogroup`, les questions ne sont pas des titres, « Hier » fermé n'est
  pas annoncé comme tel, le changement de case au retour n'est pas annoncé.
- [ ] **E-6** : à 320 × 568, deux cartes « à ranger » poussent la grille sous
  la barre du bas au premier affichage.
- [ ] **E-7 / CODE-5** : `dernierDevisRange` n'est jamais vidé (« Nouveau
  devis » quitté sans rien écrire vise un ancien brouillon) ; et
  `poserLaCaseDuRetour` pose la case et la cible de « Mes devis » même pour
  un retour vers « Pour moi » ou le carnet.
- [ ] **E-8** : une lecture du rangement ratée cache « Noter » sans
  « Réessayer » (il faut quitter et rouvrir la fiche).
- [ ] **E-9** : `ficheFinie` dit « notez-le » sur un devis « à ranger » (où
  l'on ne peut pas noter) et sur un « à modifier » fini déjà noté.
- [ ] **E-10** : changer seulement la date ou la façon d'un « Accepté »
  demande la confirmation `changerAccepte`, qui parle de défaire l'accord.
- [ ] **E-11 / CODE-4** : après sa propre écriture partie dans un délai
  dépassé, l'écran dit « modifiée entre-temps : la voici » (et, après un
  retrait, ne montre rien).
- [x] **E-12** : `questions-iphone-2c-5a.md` — Q14 parle d'un « texte
  rouge » (c'est le paragraphe en encre, sous un titre rouge), et Q3 dit
  « sans rien écrire » d'un geste qui n'écrit rien. **Corrigé le 29/12**
  (`7948ccc`).
- [ ] **E-13** : « Ma base de postes » est au pied de la liste, après
  jusqu'à 28 cartes (la porte existe aussi dans « Mon profil »).
- [ ] **CODE-6** : `chargerDevis` appelle `setZoneMesDevis` à l'intérieur
  de la fonction passée à `setCibleMesDevis` (React veut ces fonctions
  pures).
- [ ] **CODE-7** (préexistant, aggravé) : « Mes devis » ne se relit pas en
  se rouvrant ; depuis 2c-5a, la case dépend du jour (une liste de la veille
  garde « En attente » pour un devis passé « Sans suite » à minuit).
- [x] **CTL-2** : un succès qui ne relit plus rien passait les 60 contrôles
  — **fermé par 2c-5a.n** (le vrai corps d'`ecrireLaReponse`, exécuté,
  exige la relecture de la fiche et de la liste).
- [ ] **CTL-3** : le défilement vers la carte du devis quitté ne recale
  jamais (`onScrollToIndexFailed` approche sans la hauteur de l'en-tête) ; sur
  l'iPhone, une cible au-delà des 8 cartes montées peut tomber hors de
  l'écran ; rien ne le mesure (le navigateur ne virtualise pas comme iOS).
- [ ] **CTL-5** (information) : `2c-5a.j`, `k`, `l` lisent des formes ;
  depuis la correction, `2c-5a.n` fait tourner `ecrireLaReponse`, mais
  `revenirDuDevis`, `poserLaCaseDuRetour` et l'effet du jour ne tournent
  nulle part hors du téléphone.
- [x] **V-D8** (banc) : `devis_suite_accord_check` sous sa forme fautive
  passait `npm run verifier` — **fermé en passant par 2c-5a.s** (la même
  lecture que D9).
- [ ] **CAHIER-ATTRIB** (banc) : le cahier §8 attribuait S3, S13, S24, S30,
  S43, S45, S16 (a), S2 et S50 à des contrôles qui ne les voient pas ; la
  table « Ce que le cahier annonçait, et qui ne tient pas » du banc est la
  bonne. Depuis la correction : S43, S45, S16 (a) sont vus par 2c-5a.t, S30
  par 2c-5a.w et la parité.

### (c) Ce que les corrections laissent ouvert

- [ ] **Les neutralisations qui n'ont encore qu'UNE garde** (banc) :
  N-S17a (« Mes devis » recalculerait la case : 2c-5a.i seul), N-S24b (le
  composant pré-choisirait « Aujourd’hui » : 2c-5a.k seul — 2c-5a.p tient
  la fonction, pas le composant), N-D20 (`compteDesDevis` : B.2 ter seul),
  N-D36a (l'écran jugerait la case vide sur les cartes : « la coupe se dit
  PAR CASE » seul), N-D39 (la grille en trois rangées : 2c-5a.j seul),
  N-S50 (`zone_de` deux fois par ligne : la forme figée de la liste seule),
  N-S28a (un `api.<nom>` de plus dans la fiche : 4b.19 seul), N-S26 et
  N-S25b (la règle de vocabulaire de 2c-5 seule ; 2c-5a.a bis ne voit pas
  le féminin « signée »). Fermées par la correction : N-S23, N-D47
  (2c-5a.u), N-S9, N-S30 (2c-5a.w, et la parité pour N-S30), N-D19, N-D22
  (2c-5a.p), N-D32, N-D28 (2c-5a.v).
- [ ] **Trois sabotages de la base ne sont vus que par l'essai 57** (le
  catalogue) : S12 (la politique `to public`), S13 (`revoke … from anon`
  retiré), S14 (la clé étrangère réduite) — l'essai 57 tourne sur GitHub
  (`essais-sql`), pas dans `npm run verifier`.
- [ ] **L'effet du jour (E-1) ne se juge qu'au téléphone** : l'écouteur
  `AppState` et le minuteur d'une minute sont tenus par leur FORME
  (2c-5a.o) ; la relecture avant écriture, elle, tourne (2c-5a.n).
- [ ] **Le bandeau d'un échec après avoir quitté la fiche (CODE-2)** dit
  la phrase de l'issue (ou celle de `messageClair`) : jamais vu au
  navigateur ni sur l'iPhone (question 9 complétée).

### (d) Ce que la migration et l'essai sur la vraie base ont laissé

- [x] **SR-1** : la ligne « sessions illisibles » des relevés ne pouvait pas
  rougir — PostgreSQL cache aussi `backend_type` d'une session qu'on n'a pas le
  droit de lire, et la mesure filtrait sur lui. **Corrigé dans les outils de la
  migration de 2c-5b** (`migration-2c-5b/releves.py`) : repartir de ceux-là,
  jamais de ceux de 2c-5a. Les deux autres remarques (SR-2, SR-3) sont dans
  `docs/travail-2c-5/migration-2c-5a/second-regard.md`.
- [x] **Trois règles tirées du contrôle, tenues par l'essai de 2c-5b** et à
  garder pour les suivants : contrôler le journal LE JOUR MÊME (ceux de
  Supabase ne vivent qu'un jour) ; journaliser aussi ce que `curl` ENVOIE ;
  ranger dans l'archive le relevé des identifiants restants et la preuve de la
  version servie.
- [ ] **Côté base, jamais éprouvé sur la vraie base** : la règle RLS de
  `devis_suites` à l'INSERTION (quand un autre écrit au nom de l'artisan, le
  déclencheur refuse avant elle) ; `pro_id` (un commentaire du script dit
  l'avoir essayé, c'est faux : seule `note_le` l'a été) et `devis_id` en
  modification ; la façon `autre` ; un document rangé dont le fichier a
  disparu et qui garde sa réponse. Dans `supabase/essais-section-57.sql`
  (PostgreSQL 16), `devis_id` (2 d) et le fichier disparu (5 c) sont JOUÉS ;
  la RLS à l'insertion (9 a), `pro_id` (9 b) et la façon `autre` (9 g) n'y
  sont tenus que par la forme relue dans le catalogue.
- [ ] **À l'écran, jamais vu sur la vraie base** : « Sans suite » et une
  validité vraiment finie, un vrai accord tardif (simulé au navigateur), le
  calendrier, « Modifications demandées » enregistrée, une case coupée, une
  coupure pendant l'enregistrement, la suppression d'un devis noté par les
  boutons, la réponse relue après un rechargement complet de la page.
- [ ] **Couper le temps réel dans `poserRelais()`**
  (`scripts/relais-supabase.mjs`), par `page.routeWebSocket` : aujourd'hui, ce
  code n'est que dans l'archive de l'essai
  (`essai-vraie-base-2c-5a/outils.tar.gz`, `scripts/nav.mjs`). Sans lui, le
  prochain essai qui ne prend que `poserRelais()` ouvrira de nouveau des
  connexions vers la vraie base. Dans un commit à part.
- [ ] **Du code mort laissé par les six cases** : `tronque` / `devisTronque`
  (la base rend 196 devis au plus, donc jamais plus de 200) et la clé
  `piedTronque`. Les commentaires le disent ; le retirer est une décision à
  part.
- [ ] **Un ajout en retard n'est pas arrêté** (MESURÉ, 201) : une réponse
  restée en route et arrivée après un retrait se note de nouveau. Le
  changement et le retrait, eux, sont conditionnés sur `note_le`. Voulu
  (cahier v2) : elle se voit sur la fiche et se retire.
- [ ] **Deux petits textes vus au navigateur** : « Sur iPhone, ouvrez ces
  devis pour ranger leur document. » s'affiche aussi pour UN seul devis
  (`bandeSurIphone`, jamais sur l'iPhone) ; et, dans la phrase d'un devis
  d'essai (`ficheEssai`, écrite en 2c-3b), le guillemet ouvrant peut rester
  seul en fin de ligne : l'espace qui le suit n'est pas insécable (LU).

## Après l'étape 2c-5b — ce qui reste

Écrit le 30/12/2026 par le correcteur de 2c-5b (« Faire une nouvelle
version »), après le banc (`banc-base.md`, `banc-ecran.md`) et les trois
relectures (`relecture-base.md`, `relecture-ecran-droit.md`,
`relecture-code.md`), tous dans `docs/travail-2c-5/construction-2c-5b/`. Aucun
constat grave ; les moyens sont corrigés (`corrections.md`, même dossier). Ce
qui suit est ce qui reste : les mineurs, que la règle « Accélérer » ne fait pas
corriger, et ce que les corrections laissent ouvert.

**Où on en est, le 02/01/2027** (le 30/12, cette section disait « rien n'existe
encore sur la vraie base ») :

- [x] **la migration B** `lot_2c_5b_nouvelle_version` : appliquée le 02/01/2027 à
  13 h 56 (heure de Paris), relevée avant et après, 137 lignes justes sur 137
  chaque fois (`docs/travail-2c-5/migration-2c-5b/LISEZ-MOI.md`) ;
- [x] **l'essai sur la vraie base** : le même jour de 14 h 00 à 14 h 08, 224
  vérifications justes sur 224, base revenue à l'identique ; contrôlé le jour
  même : « fidèle, avec réserves »
  (`docs/travail-2c-5/essai-vraie-base-2c-5b/rapport.md`) ;
- [ ] **l'essai sur votre iPhone**, 2c-5a et 2c-5b ENSEMBLE : commencé le
  02/01/2027, arrêté à la question 2 (`docs/travail-2c-5/essai-iphone-2c-5.md`).

### Ce qui vous attend

- [ ] **Finir l'essai sur l'iPhone.** Les quatorze questions sont dans
  `docs/travail-2c-5/construction-2c-5b/questions-iphone.md`. Il s'est arrêté à la
  validation du devis d'essai, à cause de l'attestation dépassée (ci-dessous). Le
  contournement : « Mon entreprise » → l'assurance décennale → « Effacer la
  date », enregistrer, puis refaire l'aperçu. **Il ne marche que pour un devis
  « Non » à la question décennale** (c'est le cas de votre devis d'essai) : avec
  « Oui », ou sans réponse, « Pour le remettre » demande alors une attestation
  jointe ET sa date de fin. Le paragraphe des questions sur l'attestation dit que
  « Non » suffit : c'est faux. L'essai prend DEUX numéros pour toujours,
  `DEV-2027-0001` et `0002`.
- [ ] **Votre nouvelle attestation décennale — urgent.** Celle qui est rangée dans
  « Mon entreprise » n'est plus valable depuis le 02/01/2027 (relevé par la forme,
  aucune date recopiée). Demandez la nouvelle à votre assureur. Le jour où vous la
  rangez, METTEZ-LA À LA PLACE de l'ancienne (le fichier et la date) : rangée à
  côté, l'ancienne bloquerait encore tous vos devis, jusqu'à la correction (le
  point suivant). Un devis déjà validé garde l'ancienne.
- [ ] **À corriger dans Opus, avec 2c-5c : une attestation échue bloque TOUS les
  devis** (MESURÉ le 02/01/2027, `essai-iphone-2c-5.md`). Elle laisse toujours un
  « [à compléter : …] » sur la page — la nouvelle attestation avec « Non », celle à
  joindre avec « Oui » ou sans réponse quand elle est seule —, et une page qui porte un crochet ne se
  valide pas. C'était noté ici depuis le 30/11 (« Après l'étape 2c-1 », 1.3).
  **Une RC professionnelle, ou une autre assurance, à date passée bloque tout de la
  même façon**, même avec une décennale en cours (MESURÉ). Votre
  réponse du même jour : **« Prévenir sans bloquer »**. Elle ne portait que sur la
  décennale : la RC professionnelle et les autres sont à vous montrer, avec les
  mots de l'alerte. À construire : « Non »
  suffit ; l'ancienne rangée à côté de la nouvelle ne bloque plus ; « Oui » avec
  une attestation jointe et dépassée valide, avec une alerte bien visible ; « Oui »
  sans aucune attestation jointe, Opus bloque toujours. À vous montrer avant de l'écrire : les
  mots de l'alerte, le cas d'une attestation SANS date, et ce que la page imprime
  d'une assurance échue (`docs/travail-2c-5/8-reponses.md`). Au juriste, avec J-E3
  (une attestation finie qui part) : la loi demande de joindre au devis une
  attestation de cette assurance, et l'ancienne peut ne plus couvrir le chantier.
- [ ] **28 devis par case**, et **les textes jamais montrés** : (a) de « Après
  l'étape 2c-5a », et (b) ci-dessous.
- [ ] **Avant votre premier vrai devis** : l'écran de ré-acceptation des
  conditions, et la réponse d'un juriste à J-V1 (« Après l'étape 2c-3b-4b »,
  (h)).

### (a) AVANT la migration B — fait

- [x] **BASE-1** : la migration a porté 24 ordres, pas 22 (deux commentaires de
  fonctions oubliés par le plan).
- [x] **L'ordre a été tenu** : la base d'abord, le `git pull` ensuite (la mémoire
  des prix lit deux colonnes que la migration pose).
- [x] **SR-1** : corrigé dans les outils.

### (b) À montrer au propriétaire, puis au juriste

Le 30/12, quatre captures et cinq phrases ont été montrées au propriétaire ; sa
réponse, le 01/01/2027 : « oui les textes me vont, j'attend ton retour ». Ce que
cela couvre, et ce que cela ne couvre pas, est écrit dans
`docs/travail-2c-5/8-reponses.md`.

- [ ] **Jamais montrés** : les quatre autres refus d'OP036 (`non_valide`,
  `ancien_accepte`, `lien_autre`, `demande_pleine`), les phrases d'une coupure
  (« Opus ne sait pas si la nouvelle version a été préparée… »), et trois des
  quatre textes écrits le 30/12 par le correcteur :
  - la fin de la confirmation « Valider et numéroter » (ED-1) : « Ensuite, il
    ne se modifiera plus : pour le changer, vous ferez une nouvelle version,
    avec un autre numéro. Vous pourrez le supprimer, et son numéro ne sera
    redonné à aucun autre devis de ce compte. » ;
  - en haut du brouillon, quand la lecture a échoué (ED-2 / CODE-1) : « Opus
    n’a pas pu vérifier si toutes les réponses du devis n° … ont été
    reprises. », puis « Réessayer » ;
  - sur la fiche d'une version, et sous « Accepté » (ED-3) : « Le devis n° …,
    auquel celui-ci fait suite, est noté accepté. »
  Le quatrième (« Une version plus récente est validée (n° …)… », ED-3) lui a
  été montré et lui va. La plupart des autres se verront à l'essai sur l'iPhone.
- [x] **BE-11 : « … et vous restez tenu par lui »** (C. civ. 1116) : montrée, et
  acceptée le 01/01/2027. La machine ne peut pas la garder (un texte changé AVEC
  toutes ses copies passe : la limite C2) ; `8-reponses.md` en est la trace.
- [ ] **Vu sur les captures de l'essai, à lui montrer** : sur un brouillon dont
  l'ancien est noté accepté, « Pour le remettre ✓ … aucun point », en vert, juste
  sous « cette nouvelle version ne se valide pas ». Chacune est vraie — la liste
  « Pour le remettre » ne regarde que le devis et l'entreprise —, mais ensemble
  elles se contredisent à l'œil. Et le bandeau ROUGE d'une validation réussie au
  navigateur (connu depuis 2c-3b-4b ; jamais sur l'iPhone).
- [ ] **Au juriste, avec J-C5** : deux offres pour le même travail, dont l'une
  est acceptée (ED-3) — que doit dire l'artisan au client, et la seconde
  tombe-t-elle ? Opus dit aujourd'hui ce qui est noté, jamais ce qui tombe.
- [ ] **ED-10, au juriste avec J-C15** : le refus d'une nouvelle version dit
  « si votre client l’a accepté, c’est un contrat » ; un accord arrivé après la
  fin de validité n'est qu'une proposition du client (C. civ. 1117 et 1118).
  La phrase ne se lit que si la réponse a été notée ailleurs entre-temps.
- [ ] **ED-11, au juriste** : le PRIX DU DEVIS LUI-MÊME est recopié — un devis
  payant refait redemande son prix au même client, pour le même travail. Et un
  délai écrit avec des dates (« du 12 au 20 janvier ») est recopié tel quel,
  même passé : « les mêmes conditions » l'annonce, rien de plus ne le dit.

### (c) Les mineurs de l'écran

- [ ] **ED-4** : quand une pièce manque ou qu'une attestation a pris fin, le
  volet d'envoi dit encore « … puis faites un nouveau devis » (`suiteManquantes`,
  `avisDecennaleFinie`, `avisDecennalesFinies`, `src/lib/envoi-devis.js`) ;
  « Faire une nouvelle version » suffit désormais, sauf pour un devis noté
  accepté. **C'est le cas que vous vivrez en janvier avec votre attestation.**
  > **02/01/2027 — pas encore vrai pour vous** : la nouvelle version naît, mais ne
  > se valide que si la nouvelle attestation REMPLACE l'ancienne (« Ce qui vous
  > attend »). Ces trois phrases sont à revoir avec 2c-5c.
- [ ] **ED-5** : l'ancien SUPPRIMÉ avant d'avoir répondu, le brouillon ne dit
  plus ce qui n'a pas été repris (la base relit l'ancien, qui n'existe plus).
  Les réponses effacées laissent le cas le plus protecteur pour le client
  (quatorze jours, paiement dès le 8e jour, aucune ligne urgente), mais plus
  rien ne le rappelle à l'artisan.
- [ ] **ED-6** : un client supprimé du carnet — la version naît sans client. Le
  haut du brouillon ne le dit pas ; « Pour qui ? — À choisir » se lit juste
  dessous, et « Pour le remettre » le compte.
- [ ] **ED-7 / CODE-2** : à l'ouverture d'une version, « Pour le remettre »
  descend de **124 points** quand la lecture revient (MESURÉ, deux phrases).
  Une fois par ouverture. Réserver la place, ou attendre cette lecture une
  seconde ou deux ; ses phrases, quand elle réussit du premier coup, ne
  s'annoncent pas à VoiceOver.
- [ ] **ED-8** : une version déjà validée sur un AUTRE téléphone s'ouvre sous
  « Devis validé », sans son numéro dans la barre du haut (la carte l'a).
- [ ] **ED-9 / CODE-5** : sur un réseau qui ne répond pas du tout, la feuille
  reste inerte **quarante secondes** au plus (deux appels de vingt), sur la
  même phrase. À juger sur un vrai chantier ; sinon, changer la phrase au
  second appel.
- [ ] **ED-12** : des lignes qui commencent par « : », des guillemets seuls en
  fin de ligne — la passe typographique (ECRAN-1 de M1), pas ici. Revu sur la
  vraie base le 02/01 : le mode de la réponse (« … est validée (n° …) » puis
  « : ») et, sur chaque fiche d'un devis d'essai, « ses pages portent « ».
- [ ] **CODE-3** : une version supprimée pendant que « Mes devis » se relit
  encore y laisse une carte fantôme jusqu'à la lecture suivante (MESURÉ, une
  lecture retenue 6,5 s). Une ligne à changer dans `revenirDuDevis`.
- [ ] **CODE-4** : si cette même relecture échoue, un bandeau rouge « Vos devis
  n'ont pas pu être lus » s'affiche par-dessus le brouillon qui vient de
  s'ouvrir (LU). La correction proposée ferme aussi CODE-3 ; la forme de 5b.m 9
  change avec elle.
- [ ] **CODE-6** : `existante`, `erreur` et `basePasPrete`, rendus par
  `issueDeLaVersion`, ne sont lus par aucun écran ; et le commentaire de
  `VersionDuDevis.js` « La feuille se ferme AVANT que la version s’ouvre » dit
  plus que ce qui est établi (les deux partent dans le même rendu).
- [ ] **ED-3, ce que la correction laisse** : la ligne de l'ancien accepté tient
  sur DEUX lignes (32 points, MESURÉ à 320 et à 393) là où « Fait suite au
  n° … » en prenait une ; sur l'iPhone, elle pousse d'autant « Envoyer à votre
  client », qui n'existe pas au navigateur. Et « Envoyer » n'est pas retiré :
  la ligne le précède, rien ne le bloque.
  Et quand c'est la VERSION qui est déjà notée acceptée, la phrase du mode de
  l'ancien (« … il peut encore l’accepter… ») ne le sait pas : la base ne rend
  de la version que son numéro, son jour et son statut (LU, 57.5).

### (d) Les mineurs de la base, des essais et des contrôles

- [ ] **BASE-2, ce que la correction laisse** : les 500 places de la mémoire
  des prix se comptent sur la date de la base. Dix versions de cinquante lignes
  en font sortir tout ce qui est plus ancien (DÉDUIT). Et une ligne retouchée
  SANS changer son prix, plus de dix secondes après la copie, prend la date de
  la retouche : son vieux prix passe alors devant.
- [ ] **BASE-3** : « la version qui existe passe avant TOUT refus » n'est pas
  vrai d'OP036 levé par le déclencheur (MESURÉ à trois sessions). L'écran
  relit et se corrige seul ; le commentaire de 58.2 dit un peu trop.
- [ ] **B-1** : le jour de Paris d'une version VALIDÉE (« DEV-…, validée
  le … ») n'est tenu que par des formes figées ; aucun essai ne le joue à minuit.
  Fermeture prête : F1, `banc-base.md`, annexe.
- [ ] **B-2** : « OP027 (un autre, un devis inventé) » compte deux refus sans
  regarder lesquels (`b ter`). F2.
- [ ] **B-3** : rien ne tient que l'ancien de la parité porte des lignes au même
  `ordre` ; remises en ordre, le jumeau n'est plus éprouvé sur le départage. F3.
- [ ] **B-4** : quand le générateur de parité lève, le journal n'imprime que la
  fin de la pile, pas la raison. F4 (la forme de `verifier-juge-sql` change avec
  elle).
- [ ] **B-5** : le filtre par entreprise, à la création d'une version, n'est
  tenu que par une forme figée. F5.
- [ ] **B-6 : les vérifications qui sont la SEULE garde de leur défaut**, à ne
  pas retirer par mégarde : `5b.f`, `5b.f bis` (l'exception relancée, la vraie
  base branchée sur la démonstration) et `5b.g`. Depuis le 30/12, `5b.h` et
  `5b.i` ont chacune une seconde garde (5b.m 9 et 5b.m 10), et `lireLaVersion`
  tourne (5b.n).
- [ ] **B-7** : sous une machine très chargée, trois vérifications de
  `verifier-devis` qui attendent de vraies millisecondes peuvent rougir sans
  défaut (18 fois sur 153 ; dont « Relire » touché pendant qu'une ligne
  s'écrit). Un rouge de celle-là seule se relance.
- [x] **BE-7 à BE-10** : fermés le 30/12, en collant les fermetures du banc
  (la promesse sur la page dans CHAQUE section légale, le geste et la feuille
  tenus deux fois, les deux marques de `lire-exports`, la phrase de
  `devis_remplace_check`, une réponse sans `statut`). La règle de `verifier-legal`
  « aucune page ne nomme le devis d'origine » est à CHANGER en 2c-5c, en le
  disant.
- [ ] **CTL-1** : `import 'react-native-web'`, un import sans nom, échappe à
  `verifier-dependances` (MESURÉ). Une expression à compléter
  (`importeParLApplication`).

### (e) Ce que personne n'a encore vérifié

- [ ] **L'iPhone** : l'essai est commencé, rien n'est encore confirmé (« Ce qui
  vous attend »).
- [x] **La vraie base** : la migration, une version faite par l'application au
  navigateur, la réponse perdue, la mémoire des prix (BASE-2 : 52 €, le dernier
  prix ÉCRIT, et pas les 45 € recopiés) — le 02/01/2027.
- [ ] **La copie d'un devis lié à une DEMANDE** (le lien et l'origine), la
  réserve R1 du contrôle, moyenne : sur la vraie base, les seuls devis recopiés
  n'avaient aucun lien ; celui qui en avait un n'a reçu que le refus du blocage.
  Tenue par l'essai 58 et la parité, sur PostgreSQL 16. **À jouer au prochain
  essai sur la vraie base (2c-5c)** : demander la version AVANT de bloquer ; et,
  avec elle, un devis lié à une urgence, une zone et une réserve.
- [ ] **Pour les outils du prochain essai** (les réserves mineures du contrôle) :
  garder telles quelles les réponses reçues par `curl` (le journal n'a que le
  côté « obtenu »), écrire le nom de l'index d'un 23505, chercher TOUS les
  identifiants à la fin (cinq avaient été oubliés ; cherchés par le contrôleur :
  0 ligne). Et le §10 du `MODE-D-EMPLOI.md` dit à tort que seul le lien vers une
  urgence manque : le compte rendu, lui, dit juste.
- [ ] **Jamais vus affichés sur la vraie base** : neuf phrases (§8 du contrôle),
  dont celles d'une offre finie, et le refus `blocage`, vu par l'API seulement.
- [ ] **« Réessayer » en haut du brouillon** : mesuré au navigateur, la lecture
  coupée étant SIMULÉE ; jamais sur une vraie coupure.

### (f) Avant 2c-5c

- [ ] **Remesurer le poids du paquet iOS d'abord** : 24 781 octets de marge sous
  l'alarme de 8 327 733 (MESURÉ le 30/12). 2c-5b en a pris environ 33 000. Sous
  15 000, on vous prévient AVANT de continuer.
- [ ] **Une page qui change part AVEC sa migration, appliquée AVANT le
  `git pull`**, et le message du commit dit le nombre de devis « à ranger » (les
  deux règles de 2c-3b-2). Ici, c'est `instantane_du_devis` qui change : une
  vraie migration, pas une ligne.
- [ ] **« Prévenir sans bloquer » part avec elle** (« Ce qui vous attend ») : la
  page change, donc la même migration. La base change aussi : le rang 11 de
  `motifs_refus_remise`, donc la parité de la remise (DÉDUIT, pas encore planifié).
  Elle touche P1 du 12/11 ET la décision du 15/12 (CONTRE-SEC-1, « L'application
  refuse ») : dire au cahier ce que chacune devient, et ne pas fermer
  CONTRE-SEC-1 côté base sans cela.
- [ ] **Le bloc « nouvelle version » de `verifier-legal` est à CHANGER**, en le
  disant : il refuse aujourd'hui toute phrase qui dit que la page nomme l'ancien
  devis.
