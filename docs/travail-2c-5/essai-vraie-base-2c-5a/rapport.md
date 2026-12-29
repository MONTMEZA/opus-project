# L'essai de 2c-5a sur la vraie base — compte rendu (28/12/2026)

L'étape 2c-5a : sur la fiche d'un devis validé, l'artisan note la réponse de
son client, et « Mes devis » se range en six cases. Cet essai joue le pas à
pas du cahier 2c-5 v2 (§9.1), par le chemin de l'application, sur la VRAIE
base, avec trois comptes jetables supprimés à la fin.

| | |
|---|---|
| quand | le 28/12/2026 de 18 h 27 à 18 h 33 (heure de Paris), juste après la migration `lot_2c_5a_reponse_du_client` (18 h 25). C'est l'heure des GESTES : le relevé de fin a été pris à 19 h 06, et ses 35 comparaisons avec le départ (comptées dans les 225) ont été calculées le 29/12 à 4 h 03 |
| l'accord | « Oui, Opus est fermé » (le propriétaire, pour les deux iPhone) |
| le code | `600fdec` ; `src/` et `supabase/` n'ont pas changé depuis `42323ad` |
| les comptes | un artisan A et un artisan B à Brest, inscrits sur les deux preuves SIRET d'essai déjà en base (SIRET fictifs `00004802500019` et `00004800900013`), et un particulier P ; adresses `…@exemple-opus.test` |
| les outils | `outils.tar.gz` et `MODE-D-EMPLOI.md`, répétés dans la nuit d'avant contre un atelier local (228 justes sur 228) |
| le résultat | **225 vérifications justes sur 225**, 481 requêtes parties, aucune reprise |
| le contrôle | par un second agent, le 29/12 : **« fidèle, avec réserves »**, toutes mineures (`controle-du-journal.md`) |

## Ce qui a été joué

A écrit cinq devis d'essai : D1 (30 jours de validité), D2 (15), D3 (60) et
D4 (30), validés **au navigateur** par le vrai bouton « Valider et
numéroter », et D5, resté brouillon. D1, D2 et D3 ont reçu un document (un
PDF inventé, envoyé par `curl` : le document d'un devis se fabrique sur
iPhone) ; D4 est resté « à ranger ».

| pas | ce qui a été mesuré |
|---|---|
| 1. un visiteur, sans compte | lire, écrire, changer, retirer une réponse, et les trois fonctions : **401 · 42501** ×7 |
| 2. les cases | D4 dans la bande « à ranger », D5 dans « Brouillons », puis « En attente » par fin de validité croissante : D2, D1, D3 ; les nombres des sept cases égaux dans chaque ligne ; la case de la fiche égale à celle de la liste, devis par devis ; `etat` inchangé (l'ancienne application lirait la même chose) |
| 3. la fin de validité | validés le 28/12/2026 : 15 jours → 12/01/2027, 30 jours → 27/01/2027, 60 jours → 26/02/2027 ; la liste, la fonction et le calcul à la main disent la même date |
| 4. noter « Accepté », « Aujourd’hui », « Par écrit », au navigateur | rien de choisi d'avance ; « Enregistrer » sans choix : une phrase, aucune écriture ; l'application **relit le jour de la base**, puis UNE écriture, cinq colonnes, jamais `note_le` ; la fiche dit « Vous l’avez noté accepté le 28/12/2026 : accord du 28/12/2026, par écrit. » ; le retour ouvre « Acceptés (1) » |
| 5. changer, puis retirer, au navigateur | changer un « Accepté » demande confirmation et n'écrit rien d'abord ; l'écriture est conditionnée par `note_le`, la chaîne exacte de la base, à la microseconde ; le retrait NOMME la case (« Ce devis ira dans « En attente ». ») et y ramène |
| 6. les refus, par `curl` | accord la veille du devis : **OP035** `avant` ; demain : `futur` ; document pas rangé : `non_range` ; brouillon : `non_valide` ; `note_le` envoyée : **403 · 42501** ; accepté sans façon : **23514** ; une seconde réponse : **409 · 23505** ; un refus qui porte une date et une façon : noté, et la base les vide. Rien n'est écrit après un refus |
| 7. deux sessions sur le même devis | une requête du navigateur retenue 822 ms pendant qu'une autre session change la réponse : elle touche **0 ligne**, l'écran dit « Cette réponse a été modifiée entre-temps : la voici. » et montre celle de l'autre ; un retrait à l'ancienne `note_le` : 0 ligne |
| 8. un accord après la fin de validité | **SIMULÉ** : la réponse de `rangement_du_devis` est fabriquée au navigateur (une validité vaut un jour au moins, et un devis validé ne se vieillit pas) ; la phrase s'affiche mot pour mot, « Annuler » n'écrit rien |
| 9. B et P sur les devis de A | lire : `[]` ; changer, retirer, avec la bonne `note_le` : 0 ligne ; noter en son nom, au nom de A, ou sur un devis inventé : **le même refus** (OP035 `non_valide`, aucun moyen de savoir si le devis existe) ; la fiche : **OP027**, la même phrase pour un devis inventé ; « Mes devis » : vide. La réponse de A est intacte, à la microseconde |
| 10. supprimer, exporter | D3 supprimé (son document, puis le devis) : sa réponse part avec lui, celle de D1 reste, le compteur ne recule pas ; l'export de A a 54 clés dont `reponses_a_mes_devis` ; celui de B, rien de A |
| 11. le ménage | P, B puis A supprimés par le chemin de l'application (`preparer_suppression_compte`, puis la fonction `compte`, deux documents retirés), reconnexions refusées |

**Le relevé de fin est identique au relevé de départ** : 35 comparaisons
justes sur 35 ; aucune ligne aux identifiants de l'essai dans les 120
colonnes d'identifiants de `public` ; 14 comptes, 3 devis, 0 validé, 0
réponse notée, 100 fichiers. **Aucun numéro du propriétaire n'a été
consommé** : les quatre numéros DEV sont ceux du compte jetable A, partis
avec lui ; le compteur 2026 du propriétaire vaut toujours 2.

**Les journaux du serveur** : 300 requêtes du navigateur (aucune refusée),
178 de `curl` (28 refus, tous attendus), 28 de la fonction `compte` ;
erreurs PostgreSQL : OP035 ×10, 42501 ×9, OP027 ×4, 23505 ×1, 23514 ×1 ;
aucun `enregistrer_vues`, aucun « Ménage incomplet ».

**Aucune connexion temps réel n'est arrivée au serveur.** La page en
demandait cinq ; le nouveau relais les intercepte à part. DÉDUIT : celles,
inexpliquées, des essais du 08/12 au 23/12 venaient de la page elle-même, que
l'ancien relais laissait passer.

## Ce qu'il montre et qui était connu

- **Un AJOUT tardif revient.** Un premier envoi resté en route, arrivé après
  un retrait, note de nouveau la réponse (201). Le changement et le retrait,
  eux, sont protégés par `note_le` ; un ajout n'a pas de `note_le` à comparer.
  Il se voit sur la fiche et se retire.
- À l'écran, au navigateur : un guillemet ouvrant seul en fin de ligne dans la
  phrase d'un devis d'essai (`ficheEssai`, antérieure à 2c-5a) ; « ouvrez ces
  devis pour ranger leur document » pour UN seul devis (le navigateur seul
  montre cette phrase).

## L'incident : la machine a redémarré

Après le ménage, le 28/12 au soir, la machine de travail a redémarré.
`/dev/shm` a été vidé : les mots de passe des trois comptes jetables et la
clé publiable, qui devaient de toute façon disparaître. Rien n'était perdu
dans le dépôt ; le journal avait survécu et a été archivé le 29/12
(`journal.tar.gz`). Une seule conséquence : le script qui cherche un secret
dans le journal n'avait plus les mots de passe à chercher, et **il s'est
déclaré FAUX** au lieu de passer au vert — ce qu'il devait faire. Le
contrôleur a cherché autrement (jetons, clés, en-têtes, adresses signées,
chaînes à forte entropie) : rien.

C'est pourquoi « 225 sur 225 » se dit avec ceci : en comptant les trois
vérifications du journal lui-même, 227 sur 228.

## Le contrôle du journal, et ses réserves

`controle-du-journal.md`, écrit par un second agent qui n'a pas fait l'essai :
456 empreintes recalculées, 0 fausse ; 478 requêtes appariées une à une avec
les journaux du serveur, 0 écart ; son propre relevé de fin, identique au
départ. Verdict : **fidèle, avec réserves**. Aucune ne touche au résultat ;
celles qui comptent pour un prochain essai :

- les journaux du serveur ne vivent qu'un jour : le contrôleur est arrivé trop
  tard et les a lus par les réponses d'un premier contrôleur, coupé par un
  redémarrage. **Le contrôle se lance le jour même** ;
- ce que `curl` ENVOIE n'est pas au journal (37 écritures), seulement ce que
  le serveur répond ;
- un commentaire du script dit avoir essayé `pro_id` en modification : seule
  `note_le` l'a été (le catalogue ne donne ce droit à aucune des deux) ;
- la règle RLS n'est pas éprouvée à l'INSERTION : quand B ou P écrit au nom de
  A, le déclencheur refuse d'abord ;
- quelques vérifications passent par construction, ou ne gardent qu'un
  « vrai » ; le relevé des identifiants restants et la preuve de la version
  servie par Expo ne sont pas dans l'archive ;
- les 13 captures ne sont pas dans le dépôt (elles ne montrent que des données
  inventées).

## Ce que l'essai n'a PAS éprouvé

- **l'iPhone** : rien. Ni le pouce, ni le calendrier, ni VoiceOver, ni Hermes,
  ni la validation avec le vrai document. Les questions attendent :
  `../construction/questions-iphone-2c-5a.md` ;
- **une validité réellement finie**, « Sans suite », et un vrai accord tardif
  (le pas 8 est simulé) ; le passage de minuit, et « Hier » ;
- **un rechargement complet de la page** : la réponse notée à l'écran a été
  relue en base par une autre session, et « Mes devis », relu au retour, la
  montre ; la page elle-même n'a jamais été rechargée ;
- à l'écran, sur la vraie base : « Une autre date » et le calendrier ; « Sur
  papier » et « D’une autre façon » ; « Modifications demandées » enregistrée
  avec succès ; les cases « À modifier », « Refusés » et « Sans suite » avec
  une carte dedans ; une case de plus de 28 devis ; une coupure du réseau, ou
  la fiche quittée pendant l'enregistrement ; la suppression d'un devis qui
  porte une réponse, et celle du compte, par les boutons ;
- côté base : la façon `autre` jamais rangée ; `devis_id` et `pro_id` en
  modification ; un devis rangé dont le fichier a disparu et qui garde sa
  réponse ; deux écritures vraiment simultanées ; un artisan en franchise ; un
  devis lié à une demande ou à une urgence.

La plupart sont tenus par `supabase/essais-section-57.sql`, la procédure à deux
sessions `reponse-tardive` et `verifier-devis` ; le reste attend l'iPhone.
Dans l'essai 57, `devis_id` et le fichier disparu sont joués ; `pro_id` et la
façon `autre` n'y sont tenus que par la forme relue dans le catalogue.
