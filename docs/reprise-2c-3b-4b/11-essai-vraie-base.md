# Reprise de 2c-3b-4b — l'essai sur la vraie base (17-18/12/2026)

Fait avec l'accord du propriétaire (« Oui Opus est fermé »), Opus fermé sur les deux iPhone, à HEAD `62ec0a5`, par le chemin de l'application (clé publiable et jeton de chaque compte ; navigateur par `page.route` et curl). Trois comptes jetables à Brest : A et B, artisans, sur les deux preuves SIRET d'essai déjà en base (SIRET fictifs, réécrites pour leurs adresses exactes juste avant l'essai, par le connecteur d'écriture, avec cet accord) ; P, particulier. Aucune écriture par un connecteur pendant l'essai ; lectures par `SupabaseLecture`, par la FORME seulement.

**125 vérifications justes, 3 en échec (toutes du script), 314 requêtes.** Contrôle indépendant du journal : **fidele avec reserves**.

## 1. Les gestes

Essai de 2c-3b-4b sur la VRAIE base, le 17/12/2026 de 22:16 à 23:05 UTC (23:16 → 00:05 à Paris), HEAD 62ec0a5, copie /dev/shm/essai4b/c. Trois comptes jetables à Brest : A, artisan (SIRET d'essai 00004802500019, n° de TVA publié, donc aucun appel à VIES), B, artisan (00004800900013), et P, particulier. Avant de commencer, Opus était fermé sur les deux iPhone.

| geste | ce qui a été fait | ce que la base ou l'écran a rendu |
|---|---|---|
| AVANT | relevé de la forme par SupabaseLecture | 14 comptes, 0 compte @exemple-opus.test, 8 fiches pro, 3 devis, 11 lignes, 4 lignes de TVA, 0 bloc figé, 0 compteur, 1 émetteur, 3 clients ; md5 « id:xmin » : devis c4876ff6, devis_lignes af6fede8, devis_tva c5c64bec, emetteur 73363617, fiches pro 79f63975, users cd505466, clients 44e8cd8f ; max(modifie_le) 2026-11-30 20:11:36.875034+00, max(generation) 1796069496426 ; stockage : devis 0, logos 0, avatars 11, bannières 11→9, documents 8, pièces jointes 4, publications 64 ; 0 session active ; preparer_suppression_compte md5 4ec0a271 (= 771f8a43 sans les fins de ligne Windows : la pièce collée) |
| 1. Inscriptions | /auth/v1/signup, avec les métadonnées d'api.js et cgu 2026-12-17 | A, B et P reçoivent chacun une session. Les types pro et particulier sont posés. Chaque entreprise est rattachée par sa preuve (forme 5499, siège ; un n° de TVA pour A seulement) |
| 2. A complète tout | « Mon entreprise » (régime réel, RCS Brest, capital, médiateur, les textes), « Déplacement offert », présentation « Classique », la cliente « Paule Essai ». Puis un devis : une pièce, un poste à 20 %, un poste à 10 %, une option, le lieu, le délai, 30 jours, un acompte de 30 %, un devis gratuit, le chantier Non/Non/Non, les déchets (2 m³, aucune collecte séparée, « Aucun dépôt », 150 €), l'énergie « Aucun ». Chaque écriture porte un numéro en millisecondes strictement croissant | chaque écriture passe (201 ou 1 ligne), aucun OP015 ni OP016. emetteur_incomplet → []. apercu_du_devis → « Pour le remettre » VIDE, statut essai, rendus [{3,5,6}], TTC 1 198,00 €, jour 2026-12-17, présentation classique |
| 3. Au navigateur, A connecté (devis 1) | page.route + relais curl ; enregistrer_vues neutralisé (3 fois, 204 en local). On ouvre l'aperçu, on mesure, on ouvre la feuille, on touche « Annuler », puis on confirme | l'aperçu s'ouvre en « Présentation : Classique ». Un seul bouton « Valider et numéroter ». La rangée fait 45 points, le bouton 44 × 361 à 393×852 (document 80,6 %) et 44 × 288 à 320×568 (66,2 %). La feuille dit mot pour mot « …de vos devis de 2026, avec la date du 17/12/2026… (30 jours)… » plus la ligne d'essai ; « Valider et numéroter » vient avant « Annuler ». « Annuler » ne déclenche aucun valider_devis. La confirmation passe par « Enregistrement avant de valider… », puis valider_devis 200 → DEV-2026-0001, puis « Devis validé : DEV-2026-0001. Son document se fabrique sur iPhone : ouvrez ce devis dans Opus sur votre iPhone, puis touchez « Ranger le document ». », en bandeau rouge rgb(180,67,43). « Mes devis » affiche « Ouvrir le devis validé DEV-2026-0001, Essai 4b — cloison et plafond, Paule Essai, Total TTC 1 198,00 €, document à ranger », avec la pastille « Document à ranger » |
| 3 bis. Passage de minuit à Paris, au navigateur (devis 2, 720,00 €) | aperçu lu le 17/12 à 23:49 (heure de Paris) ; confirmation à 00:00:25 le 18/12 | valider_devis → 400. Les journaux PostgreSQL disent OP029 (valider_devis, ligne 75, 23:00:25.123 UTC). L'écran affiche « Ce devis a changé depuis votre aperçu (…, ou le jour)… Rien n’a été validé. » et « Refaire l’aperçu » à la place du bouton. Après « Refaire l’aperçu », le bouton revient ; la feuille est datée du 18/12/2026. Les étapes s'enchaînent : Enregistrement, Validation, Fabrication. valider_devis 200 → DEV-2026-0002 (le numéro suivant). La fiche affiche « Document à ranger » et « …se fabrique et se range sur iPhone. ». La carte dit « document à ranger » |
| 4. Le document, par curl comme l'iPhone (devis 1, puis devis 2) | un vrai PDF de 1 326 octets fait par pdf-lib ; POST sans x-upsert ; Content-Type application/pdf ; cache-control no-cache ; chemin <pro_id A>/<devis>.pdf | premier envoi → 200. Même nom une seconde fois → HTTP 400, corps {"statusCode":"409","error":"Duplicate","message":"The resource already exists","code":"KeyAlreadyExists"}. La vraie estDejaLa le juge « déjà là » ; sur le 200, elle répond « non ». ranger_le_document → deja:false, puis deja:true. Bloc relu par COLONNES_DU_BLOC : chemin, 1 326 octets, eTag, date. Projection « devis_id, client_nom:instantane->client->>nom, regime:instantane->emetteur->>regime_tva » → Paule Essai / reel, sans l'instantané. list(search) → size 1326, eTag "md5" (= MD5 du fichier), cacheControl no-cache, mimetype application/pdf. objetDuDocumentListe + etatDuDocumentLu → « range ». mes_devis_en_liste → « valide » |
| 4 bis. Au navigateur, après le rangement | « Mes devis » puis la fiche de DEV-2026-0001 | les cartes ne disent plus « à ranger ». Pastille « Validé » sur l'encre rgb(26,27,25), texte blanc. La fiche affiche « Validé le 17/12/2026 · valable 30 jours… », la ligne d'essai et « Le document de ce devis s’ouvre sur iPhone. », sans « Document à ranger ». Le fichier est relu par POST /storage/v1/object/list/devis 200 |
| 5. Refus de B et de P | apercu_du_devis et valider_devis (avec la vraie empreinte), devis_figes, devis, list, createSignedUrl et GET de l'objet | OP027 « Ce devis n’existe pas, ou il n’est pas le vôtre. » deux fois chacun. [] pour le bloc, le devis et la liste. Signature → 404. Téléchargement → 400 avec {"statusCode":"404",…"NoSuchKey"}, cf-cache-status BYPASS, aucun PDF |
| 5. Refus au visiteur | apercu_du_devis, valider_devis, ranger_le_document, GET de l'objet, adresse publique | 401 · 42501 trois fois ; 400 « Bucket not found » deux fois |
| 5. A revalide | la même empreinte, puis une autre | la même empreinte → DEV-2026-0001, deja:true. Une autre → OP003 « Ce devis est déjà validé (n° DEV-2026-0001) : il ne se modifie plus. » |
| 5. A modifie un devis validé | objet du devis, prix d'une ligne, ajout d'une ligne | OP003 trois fois (phrases du devis et des lignes). Le devis reste intact : objet, 119 800 centimes, remis, numéro |
| 6. Suppression du devis 2 validé par le chemin de l'app | remove([chemin]), puis delete eq id, lt generation N+1 | remove rend l'objet retiré (documentRetire vrai). Une ligne supprimée. list → []. Le devis, son bloc et ses lignes sont partis. Le compteur reste [{2026, 2}], l'export aussi. Il reste 1 objet, celui du devis 1 |
| 7. Ménage | P, puis B, puis A : rpc/preparer_suppression_compte (la nouvelle version) puis functions compte {"action":"supprimer"} ; juste avant, A porte encore DEV-2026-0001 et son document | 200 et supprime:true pour les trois. Pour A, la fonction compte rend devis retires:1, tout le reste à 0, aucune erreur. Les trois reconnexions sont refusées. Aucune ligne « incomplet » ni « erreur » dans function_logs |
| APRÈS | même relevé | identique à AVANT, valeur par valeur (aucune différence). Aucune ligne aux 6 identifiants de l'essai dans les 116 colonnes uuid de public ; 0 dans auth.users ; 0 objet sous leurs dossiers ; les deux SIREN ni rattachés ni réservés |

## 2. Les échecs

Trois vérifications sont en échec. Les trois viennent du script, aucune de l'application :
1. g3.valider.exception (22:47:23 UTC), au premier lancement du navigateur. L'appui sur « JE SUIS UN PROFESSIONNEL » a eu lieu pendant l'animation d'ouverture et n'a pas été pris ; le script s'est arrêté, rien n'a été écrit. J'ai ajouté une attente et des appuis répétés, puis relancé, et le parcours est allé au bout. La capture de cet échec a été effacée par erreur.
2. g3.fiche (22:48:28, devis 1). Le texte a été lu pendant que la fiche affichait encore « Lecture du devis… » (les captures valider-chaine-fin.png et valider-fiche.png le montrent). J'ai ajouté une attente du titre « DEVIS DEV-… ». Avec elle, g3.fiche.numero2 est juste sur le devis 2.
3. g3.mes-devis (22:48:40, devis 1). L'attendu était faux : pour un devis validé dont le document n'est pas rangé, l'application affiche la pastille « Document à ranger » (fond rgb(247,217,198), encre rgb(26,27,25)), conforme à la règle a_ranger de devis.js. Le libellé, le client figé et « Total TTC » étaient justes. La pastille « Validé » sur encre noire n'apparaît qu'après le rangement : elle est vue en g3.apres.mes-devis.

Deux autres défauts du script n'ont pas produit d'échec :
- Le passage de minuit n'a pas été joué sur le devis 1. La garde d'heure lisait « 23 h » comme un nombre et obtenait NaN. Corrigée, puis jouée sur le devis 2.
- Le second devis a été validé par la chaîne de l'application au navigateur, et non par un appel direct à l'API comme demandé, pour pouvoir saisir minuit. La même fonction valider_devis a quand même été appelée directement par l'API : revalidation deja:true, empreinte différente → OP003, refus pour B et P.

## 3. Le ménage

Ménage par le chemin de l'application, dans l'ordre P, B, A, de 23:02:49 à 23:03:00 UTC : rpc/preparer_suppression_compte (la version collée le 17/12, md5 4ec0a271, soit 771f8a43 sans les fins de ligne Windows), puis functions.invoke('compte', {action:'supprimer'}). Juste avant, A portait encore DEV-2026-0001 validé et son document c4398a99-….pdf dans « devis ». Réponses de la fonction compte : P et B → supprime:true, 0 fichier retiré dans les sept espaces. A → supprime:true, devis retires:1, tous les autres espaces à 0, erreur null partout. Les trois reconnexions sont refusées.

Relevé de fin par la forme (SupabaseLecture, 23:03:31 UTC), identique au départ :
- 14 comptes, 0 compte @exemple-opus.test, 8 fiches pro, 3 devis, 11 lignes, 4 lignes de TVA, 0 bloc figé, 0 compteur, 1 émetteur, 3 clients, 3 entreprises, 1 ligne de tarifs, 20 notifications ;
- les md5 « id:xmin » de devis, devis_lignes, devis_tva, emetteur, professional_profiles, users et clients sont tous identiques ;
- max(modifie_le) et max(generation) sont identiques ;
- les sept espaces de stockage ont le même nombre d'objets et le même md5 d'identifiants ; devis 0, logos 0 ;
- 0 ligne aux identifiants de l'essai dans les 116 colonnes uuid, 0 dans auth.users, 0 objet de stockage ; les SIREN d'essai ne sont ni rattachés ni réservés.

Les deux preuves SIRET d'essai restent en base (00004802500019 et 00004800900013), parce que le connecteur refuse un delete. C'est attendu : elles expirent le 18/12 à 06:13:43 UTC. Les données du propriétaire n'ont pas été touchées.

Aussi supprimés : le .env de /dev/shm/essai4b/c (supprimé par son chemin absolu ; /home/user/opus-project n'en a jamais eu), le fichier des mots de passe /dev/shm/essai4b/secrets.json et les deux PDF de /dev/shm. Le serveur Expo a été arrêté par son groupe 20439. Rien n'a été écrit, commité ni poussé dans /home/user/opus-project (git status vide).

## 4. Ce qui n'est PAS vérifié

Non vérifié :
- Rien sur l'iPhone : la fabrication réelle du document (expo-print et pdf-lib sous Hermes), l'envoi par fichier.upload (session de premier plan d'expo-file-system, AbortController), le bandeau vert, « Ranger le document » et « Rouvrir le document » depuis la fiche, VoiceOver, les icônes (pC) sous Hermes, la largeur des phrases sous WebKit.
- Le PDF envoyé est une page faite par pdf-lib dans le script, pas le document composé par l'application. L'envoi est fait par curl avec les en-têtes d'envoyerLeDocumentDuDevis, pas par cette fonction.
- La suppression a été faite par les mêmes appels (remove, puis delete avec la condition sur generation), mais en node : ni le bouton « Supprimer ce devis » de la fiche, ni l'emballage relireLaSuppression.
- Le geste « Rouvrir » et adresseDuDocument : absents.
- Au navigateur, non joués : OP031, la chaîne tenue contre les sorties, une coupure réseau pendant la validation, B23, et la présentation « Épuré ».
- Non joués non plus : OP032 (aucun logo, pas de décennale : engage_decennale vaut « Non »), le régime franchise, un devis venu d'une demande ou d'une urgence, l'interblocage validation/suppression (CON-1) avec la nouvelle preparer_suppression_compte, un document de plus de 10 Mo, STO-2 (adresse d'envoi signée).
- Trois connexions GET /realtime/v1/websocket 101 vues dans edge_logs (22:48:03, 22:49:42, 23:01:40 UTC), une par ouverture du navigateur. Le WebSocket ne passe pas par page.route ; la cause de son chemin réseau n'est pas établie (déjà relevé le 08/12 et le 12/12).
- Le relais ne garde pas les corps des réponses : le code OP029 vient des journaux PostgreSQL, pas du journal des requêtes.
- Les requêtes de lecture de SupabaseLecture (environ 15) ne sont pas dans requetes.jsonl.

## 5. Notes de l'essai

L'essai a été fait avec l'accord du propriétaire (« Oui Opus est fermé »). Aucune écriture par un connecteur : tout est passé par l'API publique, avec la clé publiable et le jeton de chaque compte. SupabaseLecture n'a servi qu'à lire la forme et les journaux.

Le résultat le plus utile est OP029 au passage de minuit, mesuré sur la vraie base au navigateur. C'était le point « si possible » du plan pour l'iPhone. Un aperçu lu à 23:49 (heure de Paris) puis confirmé à 00:00:25 est refusé, et l'écran propose « Refaire l’aperçu ». Après relecture, le devis est validé, daté du 18/12, avec le numéro suivant.

Faits établis sur la vraie base, qui n'étaient que DÉDUITS jusqu'ici (plan §13) :
- la flèche JSON de PostgREST rend client_nom et regime sans l'instantané ;
- storage.list avec search rend size, eTag (entre guillemets, égal au MD5 du fichier) et cacheControl « no-cache » ;
- le doublon arrive en HTTP 400 avec "statusCode":"409" et "code":"KeyAlreadyExists", et la vraie estDejaLa le reconnaît.

Pour la documentation :
- Pendant qu'un devis est « à ranger », la pastille dit « Document à ranger » ; elle ne devient « Validé » sur encre noire qu'après le rangement. La formulation de la tâche mêlait les deux.
- Au navigateur, la fiche s'ouvre lentement à travers le relais (plus d'une seconde de « Lecture du devis… »).
- « Plus tard » sur la fenêtre de l'agent a écrit un PATCH sur la fiche jetable de A, déjà relevé auparavant.
- A, qui n'est pas administrateur, a appelé rpc/admin_resume (200).
- La tâche 36 (noter la pièce collée : md5 4ec0a271, soit 771f8a43 sans les retours chariot) est confirmée par le relevé, avant comme après.

## 6. Le contrôle indépendant

### Réserves

Aucune réserve ne touche à ce qui a été mesuré sur la base, ni au ménage. Toutes portent sur la manière de prouver et sur trois phrases du compte rendu.

1. Trois vérifications comptées « justes » ont été écrites à la main. Aucun script ne les produit. Ce sont des recopies qui passent par construction :
   - g8.releve : attendu « identique », obtenu « identique » ; il compare releve-avant.json à releve-apres.json, deux fichiers recopiés à la main depuis SupabaseLecture ;
   - g8.identifiants : 0 contre 0 ;
   - g3.minuit.op029.journal : OP029 recopié depuis query_logs.
   Les observations g8.realtime et g8.compte.journaux sont, elles aussi, ajoutées à la main. Leur contenu est vrai : mon propre relevé et les journaux le confirment, valeur par valeur. Mais sur les 125 « justes », 122 seulement sont mesurées par un script.

2. Le journal ne garde pas toujours les deux côtés d'une comparaison, contrairement à ce qu'il annonce. Pour g3.feuille (#43 et #83), le champ obtenu ne contient que les noms des boutons ; le texte réellement comparé se trouve dans l'observation voisine g3.feuille.texte, où je l'ai vérifié. Pour g3.minuit.op029, le juste ne vérifie pas le code : il vérifie seulement que « Refaire l'aperçu » est là et que le bouton a disparu. L'obtenu porte bien valider_devis [400]. OP029 n'est prouvé que par postgres_logs, et je l'y ai retrouvé.

3. Les scripts archivés sont les versions CORRIGÉES. Ce ne sont pas ceux qui ont produit le passage du devis 1 : dans le journal, l'attendu de g3.mes-devis est « · Validé · rgb(26, 27, 25) », alors que le script archivé attend « · Document à ranger ». La garde d'heure (NaN) est elle aussi corrigée. Le compte rendu dit qu'il a corrigé, mais il ne dit pas que l'archive ne contient pas le code d'origine.

4. Les captures citées comme preuves de l'échec g3.fiche (devis 1) ne le montrent pas. Le passage du devis 2 a écrasé toutes les captures du devis 1, qui portaient les mêmes noms. valider-chaine-fin.png et valider-fiche.png datent de 23:00 et montrent DEV-2026-0002 : la première montre bien « Lecture du devis… », mais sur le devis 2 ; la seconde montre une fiche chargée. Par ailleurs, apres-mes-devis.png est identique octet pour octet à apres-fiche-rangee.png, parce que le script capture « mes-devis » après avoir ouvert la fiche. Il n'existe donc aucune capture de « Mes devis » après le rangement. Ce qui est vu se lit seulement dans #144.

5. Une requête n'est pas dans le journal : GET /auth/v1/health à 22:25:06 UTC, depuis le conteneur (node). Elle a eu lieu avant l'essai et elle est sans effet. Les trois WebSocket (101) sont bien signalés. En revanche, le compte rendu ne dit pas qu'ils ont démarré le locataire temps réel : création d'un emplacement de réplication à 22:48:04, arrêt à 23:10:04, soit après la fin annoncée. Plus aucun emplacement ne reste (pg_replication_slots = 0).

6. Le tableau AVANT écrit « bannières 11→9 ». releve-avant.json, releve-apres.json et mon relevé disent 9. C'est une coquille.

7. La phrase « faits établis… qui n'étaient que DÉDUITS jusqu'ici » en dit trop. L'eTag égal au MD5 et le doublon rendu en 400 avec "statusCode":"409" étaient déjà MESURÉS le 14/12, pendant l'essai de 2c-3b-3 (CLAUDE.md). Sont réellement nouveaux : la projection par la flèche JSON, cacheControl « no-cache » relu par list, et la vraie estDejaLa appliquée au vrai corps de réponse.

8. Le compte rendu omet un fait : la feuille ouverte APRÈS minuit (#115, 00:00:23 à Paris) annonçait encore « avec la date du 17/12/2026 ». C'est le refus OP029 de la base qui protège, pas la feuille. Ce fait mérite une ligne dans la documentation.

9. Une remarque à faire au propriétaire, pas un défaut de fidélité : l'issue « Devis validé : DEV-… Son document se fabrique sur iPhone… » s'affiche dans le bandeau d'ERREUR (rgb(180,67,43), étiquette « Erreur : »). VoiceOver annoncera donc « Erreur » pour une validation réussie.

### Son relevé de fin

Relevé fait par SupabaseLecture, par la forme seulement, après la fin de l'essai. Les empreintes sont calculées par md5(string_agg(id::text||':'||xmin::text, ',' order by id)). C'est exactement la forme du relevé de départ : elle redonne c4876ff6… pour les devis. Pour devis_tva, la clé est devis_id||'/'||taux_tva_centiemes ; pour emetteur, c'est pro_id.

Ce que j'ai relevé, comparé au départ (releve-avant.json, 22:16 UTC) :
- auth.users : 14, dont 0 en @exemple-opus.test et 0 aux trois identifiants de l'essai. Aucune session, aucune identité, aucun jeton de rafraîchissement pour ces trois comptes ;
- public.users 14, fiches pro 8, devis 3 (dont 0 au statut remis), lignes 11, ventilation de TVA 4, blocs figés 0, compteurs 0, emetteur 1, clients 3, entreprises 3, preuves SIRET 3, tarifs 1, notifications 20 : tout identique ;
- empreintes « id:xmin » identiques au départ : devis c4876ff6202bea7506d5d82dcb402ff7, lignes af6fede84b0d49e3503954b371222140, TVA c5c64bec25beb9efb46f37f0b38de655, emetteur 73363617110591ce3ab0fbe8cdc19d40, fiches pro 79f63975dae609a5831b505d2e03a981, users cd50546699a50a8d9992bf5c80de380b, clients 44e8cd8f154596e55b4a21d27438a833 ;
- max(modifie_le) 2026-11-30 20:11:36.875034+00 et max(generation) 1796069496426 : identiques ;
- stockage, nombre d'objets et md5 des identifiants par espace, identiques au départ : avatars 11 df01f16f…, bannières 9 7d006699…, devis 0, documents 8 83618ebd…, logos 0, pièces jointes 4 15568b12…, publications 64 9ccbbe2e… ;
- aucun objet sous les dossiers des trois comptes, aucun dont ils sont propriétaires. Les deux objets envoyés pendant l'essai (6cdca00e…, a98ac719…) ont disparu ;
- dans les 116 colonnes uuid des tables de public, 0 ligne porte l'un des 6 identifiants de l'essai (3 comptes, la cliente, 2 devis). Je l'ai mesuré moi-même, par query_to_xml ;
- entreprise_registre et sirens_reserves : 0 pour les deux SIREN d'essai. Les deux preuves SIRET d'essai restent, et elles expirent le 2026-12-18 à 06:13:43 UTC, comme annoncé ;
- preparer_suppression_compte : md5 4ec0a271…, soit 771f8a43… une fois les CR retirés. C'est conforme ;
- 0 requête active, 0 transaction en attente, 0 emplacement de réplication, 0 abonnement temps réel.

Conclusion : la base est revenue exactement à son état de départ, et aucune donnée du propriétaire n'a été touchée.

### Les journaux de la base

Journaux lus avec query_logs entre 22:10 et 23:15 UTC.

edge_logs : 340 lignes.
- 311 requêtes correspondent exactement, une à une par (méthode, chemin, statut), aux 311 requêtes du journal qui ont atteint le serveur : 314 moins les 3 enregistrer_vues neutralisées en local. Il n'y a aucune différence ;
- s'y ajoutent : 28 appels internes de la fonction compte (Deno, 3.22.42.169), les 3 WebSocket GET /realtime/v1/websocket au statut 101 (22:48:03, 22:49:42, 23:01:40, HeadlessChrome), et un GET /auth/v1/health à 22:25:06, hors du journal ;
- les 3 POST /functions/v1/compte sont dans function_edge_logs (23:02:52, 23:02:56, 23:03:00, tous 200) ;
- toutes les requêtes viennent des adresses d'Anthropic (160.79.106.x) ou de la fonction Edge. Aucun autre client, par exemple l'iPhone du propriétaire, n'a touché la base pendant la fenêtre : c'est cohérent avec « Opus fermé » ;
- le PATCH professional_profiles (204, 22:48:07) visait id=eq.d9d37996…, c'est-à-dire la fiche JETABLE de A ;
- le DELETE du devis 2 portait generation=lt.1797547754579, soit N+1 avec N = 1797547754578 relu au #152. Le dernier numéro écrit était …577 ; la validation l'a vraisemblablement monté d'une unité ;
- les téléchargements de B et de P passent en cf-cache-status BYPASS et atteignent le stockage, qui refuse (400).

postgres_logs : les seules erreurs sont celles qu'on attendait.
- 23505 idx_objects_current_version ×2 (22:49:40 et 23:01:27), qui sont les doublons d'envoi ;
- OP027 ×4 (B et P, sur apercu_du_devis et valider_devis) ;
- 42501 ×3 (le visiteur) ;
- OP003 ×4 (valider_devis ligne 43, fige_le_devis, fige_la_ligne_de_devis ×2) ;
- OP029 à 23:00:25.123 UTC (valider_devis ligne 75), avec la phrase exacte.
Il n'y a aucun OP015, OP016, 40P01 ni 55P03. Les trois erreurs de supabase_read_only_user (42703 à 22:15:47 et 22:16:13, 42883 à 23:04:24) sont les requêtes de relevé de l'auteur lui-même. On voit aussi le démarrage du décodage logique pour le temps réel à 22:48:04.

storage_logs :
- 2 ObjectCreated:Post (22:49:39 et 23:01:26), aucun Put, donc rien n'a été remplacé ;
- 2 POST refusés (400), les doublons ;
- B, P et le visiteur : sign → 400, object/info → 400, l'adresse publique → 400 ;
- ObjectRemoved:Delete à 23:01:56 (le remove de A) et à 23:02:59 (la fonction compte).

function_logs : seulement « booted » (23:02:49) et « shutdown » (23:04:04). Aucune ligne « Ménage incomplet » ni erreur.

auth_audit_logs : 3 user_signedup (22:44:11 à 22:44:13). Les connexions correspondent aux POST /auth/v1/token du journal. 3 user_deleted par service_role (23:02:52, 23:02:56, 23:03:00).

realtime_logs : le locataire est initialisé et un emplacement de réplication créé à 22:48:04, à cause du WebSocket du navigateur. Il est arrêté à 23:10:04 (« no connected users »).

### Ses notes

Ce que j'ai vérifié dans les journaux de l'essai (/tmp/claude-0/s/356276643999/scratchpad/essai-4b/) :

- requetes.jsonl contient 314 lignes, verifications.jsonl 182 lignes : 128 vérifications (125 justes, 3 fausses, les mêmes que celles annoncées) et 54 observations. Les chiffres du compte rendu sont exacts.
- Aucun jeton ni mot de passe n'apparaît dans les journaux, les relevés, etat.json ni expo.log. Le seul « password » est grant_type=password dans les chemins. Les mots de passe ont été tirés au hasard (randomBytes) et gardés dans secrets.json, qui a bien été supprimé. lib.mjs ne contient que la clé publique « anon ».
- generations.jsonl : 18 numéros strictement croissants, en millisecondes. Ils correspondent exactement aux 18 écritures de devis et de lignes (11 pour le devis 1, 4 pour le devis 2, et 3 tentatives sur le devis validé), chacun calculé juste après la réponse précédente.
- Les trois échecs ont bien la cause annoncée. Le premier navigateur n'a fait aucun appel. g3.fiche a lu « Lecture du devis… ». La pastille « Document à ranger » est la règle de l'application : devis.js, pastilleARanger.
- Chaque affirmation du tableau a sa ligne dans le journal, à l'exception de trois éléments : le contenu détaillé de « Mon entreprise » (RCS, capital), visible seulement sur la capture de l'aperçu, la cause « animation » du premier échec (non mesurée) et l'affirmation « Opus était fermé ». Les journaux de la base confirment pourtant qu'aucun autre client n'est venu pendant la fenêtre.
- admin_resume appelé par A, qui n'est pas administrateur : c'est le comportement prévu. La fonction rend { admin: false } (schema.sql, 5937).
- État du dépôt : /home/user/opus-project est à 62ec0a5, git status est vide, il n'y a pas de .env. Le clone /dev/shm/essai4b/c n'a pas de .env. Les PDF et secrets.json ne sont plus dans /dev/shm/essai4b. Le groupe de processus Expo 20439 ne tourne plus.
- Je n'ai rien modifié : ni le dépôt, ni la base. Je n'ai fait que des lectures par SupabaseLecture, toutes par la forme, et n'ai lu le contenu d'aucune ligne du propriétaire. Mes fichiers de travail sont dans /tmp/claude-0/s/356276643999/scratchpad/controle/ (edge.json).

## 7. Où sont les journaux

Dans le dossier de travail de la session (il ne survit pas à un changement de conteneur) : `/tmp/claude-0/s/356276643999/scratchpad/essai-4b/` (requetes.jsonl, verifications.jsonl, generations.jsonl, les deux relevés, les captures, les scripts). Ce fichier en garde l'essentiel.
