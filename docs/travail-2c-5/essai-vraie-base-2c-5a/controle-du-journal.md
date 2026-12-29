# Contrôle du journal de l'essai de 2c-5a sur la vraie base

Fait le 29/12/2026 (18 h à 18 h 30 UTC), par un second agent, sans faire
confiance à l'auteur de l'essai. L'essai lui-même : le 28/12/2026, de
17:27:05 à 17:33:14 UTC (18 h 27 à 18 h 33 à Paris).

## Verdict : FIDÈLE, AVEC RÉSERVES

Rien dans le journal n'est démenti par le serveur, et rien au serveur ne
manque au journal. Aucune réserve n'est grave : aucune ne touche au résultat
(« la réponse du client se note, se change, se retire, et personne d'autre
n'y a accès »). Elles disent ce que le journal ne PROUVE pas tout seul.

## 1. D'où viennent mes données

| quoi | comment |
|---|---|
| le journal, les scripts, les 13 captures, le relevé de fin | relus et recalculés par moi |
| **les journaux du serveur** (Supabase) | **expirés** : Supabase les garde un jour, et je suis arrivé une demi-heure trop tard. Je les ai lus **par le premier contrôleur**, coupé par un redémarrage : ses réponses brutes de `query_logs` (17 réponses, relevées le 29/12 vers 03 h 07 UTC). J'ai refait les comptes moi-même à partir de ces réponses ; je n'ai repris aucune de ses conclusions. C'est donc une copie de seconde main |
| les 24 heures qui ont suivi | relues par moi, directement |

L'archive `journal.tar.gz` du dépôt est identique, octet pour octet, au
journal contrôlé (7 fichiers). `outils.tar.gz` aussi (il n'y manque que le
SQL du relevé de fin, écrit par l'essai lui-même).

## 2. Ce que j'ai recalculé

| | recalculé |
|---|---|
| lignes de `verifications.jsonl` | 261 : 228 jugées, 33 observations ; 228 identifiants, tous différents |
| justes / fausses | **227 justes, 1 fausse** (`journal.secrets`, §6). Sans les 3 du contrôle de journal : **225 sur 225**, le nombre annoncé |
| empreintes SHA-256 | 456 refaites (attendu et obtenu) : **0 fausse** |
| les deux côtés | 191 égalités, toutes vraies ; 37 règles écrites en toutes lettres, relues une à une |
| totaux par script (15 bilans) | tous justes : 7, 7, 8, 5, 22, 15, 7, 16, 34, 29, 22, 11, 7, puis 35 et 3 |
| fins de validité depuis le 28/12/2026 | 15 j : 12/01/2027 · 30 j : 27/01/2027 · 60 j : 26/02/2027. Les quatre devis : la liste, la fonction `fin_de_validite` et mon calcul disent la même chose |
| les cases (pas 2) | 1 à ranger, 1 brouillon, 3 en attente, 0 ailleurs ; l'ordre D4, D5, D2, D1, D3 suit bien la fin la plus proche |
| l'export | 54 clés ; leur empreinte refaite est la bonne |
| les numéros d'écriture des devis | 18, strictement croissants, pour 18 écritures (5 devis, 5 lignes, 8 modifications) |
| `requetes.jsonl` | 528 lignes : **481 requêtes parties**, 22 neutralisées ou interceptées, 25 lignes de corps reçu. Aucun échec, aucune reprise, aucune réponse 5xx |
| l'heure du serveur | toujours entre le début et la fin de la requête, à une seconde près, pour les 481 |
| la course (pas 7) | l'autre session écrit à 17:32:15,98 ; la requête retenue 822 ms part à 17:32:16,24 et ne touche aucune ligne |

**Le code éprouvé** : `600fdec`. `src/` et `supabase/` n'ont pas changé
d'un octet depuis. Et les huit fonctions de la vraie base (la section 57 et
`mes_donnees`) ont le corps exact de `schema.sql` (md5) ; la table
`devis_suites` a les droits, la règle, le déclencheur et les contraintes
écrits en 57.2 à 57.4.

### Les vérifications qui passent par construction, ou presque

Aucune n'est mensongère ; elles prouvent moins que leur nom ne le dit.

- `journal.heures`, `journal.deux_cotes` : la bibliothèque écrit toujours ces
  champs. Elles ne peuvent pas échouer.
- `p3.empreinte` : elle vérifie qu'une empreinte a la forme d'une empreinte.
  Le corps de la liste n'est pas au journal : **je n'ai pas pu la refaire**.
  Seul « 5 lignes » y est jugé.
- `p9.existe` : la date de l'accord y est comparée à elle-même (le reste, non).
- `nav.valider.connexion`, `nav.reponse.connexion`, `c5.d1`, `d2`,
  `d3.envoi` : un simple « vrai », sans second côté (le statut HTTP est noté à
  part pour les envois ; la suite de l'essai prouve la connexion).
- `c4.d1` à `d4.fiche`, `p4n.case`, `p7n.ecran` : des « vrai » tirés d'un
  texte qui n'est pas gardé. **Les captures les confirment.**
- `p4n.sans_choix` (« Choisissez sa réponse. ») : un « vrai » **sans capture
  ni texte gardé**.
- `nav.*.page` (« aucune erreur de page ») : ne compte que les exceptions, pas
  les erreurs de la console.
- `p2.ordre_dit` redit `p2.cases`.

## 3. Le journal contre le serveur

Fenêtre 17:20 à 18:10 UTC.

| | serveur | journal |
|---|---|---|
| requêtes passées par la passerelle | 506 | 478, plus 28 que la fonction `compte` fait elle-même (3 lectures de compte, 21 listes de fichiers, 1 retrait, 3 suppressions de compte) |
| appariées une à une par leur numéro (`cf-ray`), avec le même statut et la même méthode | **478 sur 478** | **0 écart** |
| au journal, pas à la passerelle | — | 3 : les appels à `/functions/v1/compte`. Ils sont dans le journal des fonctions, trois fois 200, aux bonnes heures |
| familles (chemin, méthode, statut) | 99 | 90 ; les seuls écarts sont les 28 et les 3 ci-dessus |
| statuts | 200 : 427 · 201 : 22 · 204 : 1 · 400 : 18 · 401 : 7 · 403 : 2 · 409 : 1 | les mêmes, plus les 3 « 200 » de `compte` |
| erreurs PostgreSQL | OP035 : 10 · 42501 : 9 · OP027 : 4 · 23514 : 1 · 23505 : 1 | **exactement les mêmes**. Ni OP015, ni OP016, ni blocage croisé, ni attente de verrou |
| comptes | 3 inscriptions, 17 connexions, 3 connexions refusées, 3 comptes supprimés | les mêmes |
| documents | 3 créés, 3 retirés (D3 par l'artisan, D1 et D2 par `compte`) | les mêmes |
| fonction `compte` | un démarrage, un arrêt | **aucun « Ménage incomplet »** |
| `enregistrer_vues` | 0 | 2, neutralisées avant de partir |
| temps réel | **0 connexion**, aucun statut 101 | 5 demandées par la page, toutes interceptées |
| servi par un cache | 0 | — |

Une limite : pour 470 des 478 requêtes, le CHEMIN n'est comparé que par
famille (chemin, méthode, statut), pas une à une ; il ne l'est une à une que
pour les 8 premières.

Deux choses utiles :

- **personne d'autre n'a touché la base pendant l'essai** : Opus était bien
  fermé (aucune requête d'un téléphone) ;
- **le mystère des connexions temps réel a probablement sa réponse.** Quatre
  essais avaient vu des connexions 101 que leur journal ne comptait pas. Cette
  fois le WebSocket de la page est intercepté à part, et il n'y en a aucune.
  DÉDUIT : elles venaient de la page elle-même, que l'ancien relais laissait
  passer.

## 4. Mon relevé de fin

Le 29/12 à 18:08:10 UTC, par la forme, la requête de l'essai mot pour mot.

- **Contre le relevé de départ** : 87 valeurs, **une seule différence, l'heure**.
- Contre le relevé de fin de l'essai : l'heure, et les deux preuves SIRET
  d'essai, valables alors, **expirées depuis** (le 29/12 à 01:27:37 UTC).
- 52 tables, les mêmes nombres de lignes ; les 12 empreintes de lignes et les
  7 espaces de stockage (100 fichiers) identiques : aucune ligne du
  propriétaire n'a été réécrite.
- Les identifiants de l'essai, cherchés dans les 120 colonnes d'identifiants
  de `public` : **0**. Dans les comptes, identités, sessions et jetons : 0.
  Dans le stockage : 0. Les deux SIREN fictifs : ni entreprise, ni réserve.
- Contre-épreuve : un vrai devis est bien trouvé (la recherche lit quelque
  chose).

**Rien ne montre que le propriétaire ait rouvert Opus** : aucune requête à la
passerelle après l'essai, ni jusqu'à 18:10 UTC le 28/12 (réponses du premier
contrôleur), ni de 18:15 UTC à 18:19 UTC le lendemain (relu par moi). Cinq
minutes, de 18:10 à 18:15, n'ont été relues par personne ; la base, elle, est
identique. Il n'y a donc rien à lui attribuer.

Restent en base, comme prévu : les deux preuves SIRET d'essai, aux adresses
des comptes supprimés, expirées et inutilisables (le connecteur ne sait pas
les retirer).

## 5. Les 13 captures

Lues une à une. **Les 42 textes de la réponse que j'y ai lus se
retrouvent mot pour mot dans `reponse-devis.js`** ; les dates et les totaux
(648,00 · 576,00 · 748,80 · 446,40 €) sont justes. Aucune ne montre une
donnée du propriétaire : seulement des noms inventés. Rien n'est faux.

Ce qui se voit, et qui reste mineur :

- **un guillemet orphelin** sur 6 captures : « … ses pages portent « » finit la
  ligne, et « Document d’essai… » commence la suivante. Les espaces sont
  ordinaires dans `ficheEssai` (`src/lib/devis.js`, un texte de 2c-3b-4b, pas de
  2c-5a). Une espace insécable suffirait ;
- **un pluriel pour un seul devis** : sous « 1 document à ranger », « Sur
  iPhone, ouvrez ces devis pour ranger leur document. » C'est le texte du
  cahier ; seul le navigateur l'affiche ;
- sur les 4 captures après validation, le bandeau (rouge, pour une réussite :
  déjà connu) **cache trois lignes** : la validité, le client, l'objet. La ligne
  « Validé le … · valable jusqu’au … (30 jours) » et « Aucune réponse notée »
  ne sont donc vues sur AUCUNE capture ; elles sont au journal (`p4n.avant`) ;
- au retour dans « Mes devis », la carte de la bande est à moitié sous
  l'en-tête : c'est le défilement voulu vers le devis quitté.

## 6. L'incident : les mots de passe

La machine a redémarré après le ménage, avant le contrôle automatique. Les
mots de passe des trois comptes jetables avaient disparu avec `/dev/shm` : le
script n'a pas pu les chercher en clair, et **il s'est déclaré FAUX** au lieu de
passer au vert. C'est la bonne réaction.

J'ai cherché un secret sous toute autre forme, dans le journal, les scripts et
les relevés : jeton, clé Supabase, en-tête d'autorisation, champ de mot de
passe, jeton de renouvellement, adresse signée, chaîne de 24 caractères,
chaîne à forte entropie. **Rien.** Les suites trouvées sont des noms de
contraintes, des numéros `cf-ray`, un nom de branche. La clé publiable est
masquée dans les 5 adresses de WebSocket. Les seules adresses e-mail sont
celles des comptes jetables ; aucune adresse IP ; aucun identifiant de compte
hors de l'essai (ceux des autres sont remplacés par `<autre>`).

Ce que ça ne prouve pas : un mot de passe rangé sous une forme transformée. La
bibliothèque n'écrit jamais le corps des requêtes `/auth/`, et ces trois
comptes n'existent plus : il n'ouvrirait rien.

## 7. Les réserves

1. **Mineure — les journaux du serveur sont de seconde main** (§1). Je ne
   peux plus les redemander.
2. **Mineure — ce que `curl` a ENVOYÉ n'est pas au journal.** Pour les 37
   écritures sur `devis_suites` passées par `curl` (celles du visiteur
   comprises), on a le chemin, le statut et le code, pas le corps : la date
   d'accord, la façon, l'entreprise au nom de qui B écrit ne se lisent que
   dans les scripts. Les réponses du serveur concordent
   (le détail d'OP035 dit `avant`, `futur`, `non_range`, `non_valide`). Au
   navigateur, les corps sont gardés.
3. **Mineure — `pro_id` en modification n'a pas été essayé**, alors qu'un
   commentaire de `9-refus.mjs` le dit (« `note_le` et `pro_id` par une
   modification : refusés eux aussi »). Seule `note_le` l'a été. Le catalogue
   de la vraie base, que j'ai lu, ne donne pas ce droit.
4. **Mineure — la règle RLS n'est pas éprouvée à l'INSERTION.** Quand B ou P
   écrit au nom de A, c'est le déclencheur qui refuse d'abord (OP035), la règle
   n'a pas à parler. En lecture, modification et retrait, elle l'est.
5. **Mineure — `p3.empreinte` et `p4n.sans_choix`** ne se recontrôlent pas
   (§2).
6. **Mineure — le résultat du relevé « reste-t-il quelque chose de l'essai ? »**
   (`3-fin-identifiants.sql`) n'est pas au journal. Je l'ai rejoué : 0 partout.
7. **Mineure — ce qu'Expo servait** n'est pas au journal : la preuve que c'était
   `600fdec` est dans un fichier de travail, hors de l'archive.
8. **Mineure — les 13 captures ne sont pas dans le dépôt** : elles
   disparaîtront avec la machine. Elles ne contiennent que des données
   inventées ; les ranger serait sans risque.
9. **Mineure — « 225 sur 225 »** est exact, mais il faut dire avec lui la
   vérification fausse du §6.
10. **Information — hors du journal, par nature** : l'accord du propriétaire,
    et la réécriture des deux preuves SIRET par le connecteur. L'heure de leur
    expiration (huit heures après 17:27:37 UTC) la confirme.

## 8. Ce que l'essai n'a PAS éprouvé

**Impossible le jour même, dit d'avance** : la validité finie, « Sans suite »,
un vrai accord tardif (le pas 8 est une réponse FABRIQUÉE au navigateur, et le
journal le dit : la vraie et la fausse y sont) ; le passage de minuit, « Hier ».

**Sur l'iPhone** : rien. Ni le pouce, ni le calendrier, ni VoiceOver, ni Hermes,
ni la validation avec le vrai document (les PDF rangés sont inventés, envoyés
par `curl`).

**À l'écran, jamais joué sur la vraie base** :

- « Une autre date » et le calendrier ; « Sur papier », « D’une autre façon »
  enregistrés ; `autre` n'a été envoyé qu'une fois, par `curl`, exprès avec
  une heure périmée : il n'a donc jamais été RANGÉ ;
- « Modifications demandées » enregistrée avec succès (essayée une fois, et
  c'était la course : 0 ligne) ;
- les cases « À modifier », « Refusés », « Sans suite » avec une carte dedans ;
- la suppression d'un devis qui porte une réponse, l'export et la suppression
  du compte par les boutons (faits par l'API) ;
- un retrait périmé, une coupure du réseau, un délai dépassé pendant une
  écriture ; quitter la fiche pendant l'enregistrement ;
- une case de plus de 28 devis, et sa phrase « … n’est pas affiché ».

**Côté base** : `devis_id` et `pro_id` en modification ; la règle RLS à
l'insertion (réserve 4) ; un devis rangé dont le fichier a disparu et qui garde
sa réponse ; deux écritures vraiment simultanées (ici, l'une après l'autre) ;
un artisan en franchise ; l'export d'un particulier.

Ces points sont tenus, pour la plupart, par `essais-section-57.sql` et par
`verifier-devis` ; le reste attend l'essai sur l'iPhone.
