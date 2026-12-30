/**
 * Les textes légaux : mentions, conditions d'utilisation, confidentialité.
 *
 * POURQUOI ILS SONT ICI ET PAS SUR UN SITE
 * ----------------------------------------
 * Apple et Google exigent que ces textes soient accessibles DEPUIS
 * l'application, sans compte et sans connexion. Un lien vers un site qui
 * tombe en panne fait refuser la mise à jour. Les garder dans le code, c'est
 * aussi les versionner avec le reste : on sait quel texte était affiché à
 * quelle date.
 *
 * ⚠️  CE QUI DOIT ÊTRE COMPLÉTÉ AVANT TOUTE PUBLICATION
 * ----------------------------------------------------
 * `EDITEUR` ci-dessous contient des trous. Ce ne sont pas des oublis : ce
 * sont des informations que SEUL le propriétaire connaît (forme juridique,
 * SIREN, adresse, hébergeur exact). Les inventer serait une faute — une
 * mention légale fausse engage la responsabilité de celui qui la publie.
 *
 * Tant que `editeurComplet()` renvoie faux, l'écran affiche un bandeau
 * d'avertissement bien visible. C'est volontaire : un texte légal à moitié
 * rempli qui passe inaperçu est le pire des deux mondes.
 */

/**
 * La VERSION des conditions. Elle est consignée dans `users.cgu_version`
 * quand quelqu'un accepte.
 *
 * Sans elle, la trace ne vaut rien : on saurait que la personne a accepté
 * « quelque chose », sans savoir quoi. À changer à chaque modification de
 * fond des textes ci-dessous.
 */
export const VERSION = '2026-12-30';
/* 30/12/2026 — UNE NOUVELLE VERSION D'UN DEVIS (étape 2c-5b ; section 58 de
   `schema.sql` et 49.4 nonies, la migration B de 2c-5b ; plan 2c-5b, étape 6 ;
   décisions du propriétaire du 29/12/2026 : construire « Faire une nouvelle
   version », et deux phrases approuvées mot pour mot, celle de « Vos devis »
   et celle de « Combien de temps » — `docs/travail-2c-5/8-reponses.md`). Ce
   qui a changé DE FOND :
     - UN GESTE NOUVEAU, CELUI DE L'ARTISAN : « Faire une nouvelle version »,
       sur la fiche d'un devis validé qui n'est pas noté accepté. La base en
       recopie les lignes et les conditions dans un brouillon (`refaire_devis`,
       58.2) ; l'ancien n'est jamais écrit (OP003 le refuserait), et la
       nouvelle version prend son propre numéro à SA validation ;
     - UNE DONNÉE NOUVELLE : une nouvelle version garde le numéro et la date
       du devis auquel elle fait suite (`remplace_numero`, `remplace_jour`),
       posés par la BASE (58.1 ; le téléphone n'a pas le droit de les écrire),
       et le lien vers lui (`remplace_id`, un identifiant). « Ce que nous
       collectons » les nomme À LA FIN de la phrase des devis, qui reste UNE
       phrase, avant « Aucun écran d'Opus ne les montre », qui les couvre. Le
       reste de la copie (les lignes, les prix, le lieu, la fiche du client)
       appartient à la nouvelle version : cette même phrase le nomme déjà ;
     - LA DURÉE : ces deux copies vivent dans la nouvelle version, et partent
       avec elle. Le lien n'est pas une clé étrangère : supprimer l'ancien
       devis ne les efface donc pas, et « Combien de temps » le dit (la phrase
       approuvée le 29/12 au soir, mot pour mot). Aucune durée n'est promise ;
     - « VOS DEVIS » : la phrase approuvée le 29/12, mot pour mot, juste APRÈS
       celle du 27/12 et JUSTE AVANT celle du 22/12 (« Avec « Envoyer à votre
       client »… »), qui reste la dernière de la condition ;
     - RIEN D'AUTRE : aucune décision automatique (Opus ne laisse pas valider
       une nouvelle version tant que l'ancien devis est noté accepté — OP036 —,
       mais c'est la suite d'une note que l'artisan a écrite et qu'il retire
       lui-même, pas une décision d'Opus sur quelqu'un) ; aucune base légale
       nouvelle (préparer un devis est déjà l'exécution du contrat) ; aucune
       donnée de plus sur le client ; et aucun texte ne dit que la page du
       nouveau devis nomme l'ancien : elle ne le fait pas encore (2c-5c) ;
     - LA MÊME LIMITE QUE LES VERSIONS PRÉCÉDENTES : aucun écran ne fait
       ré-accepter les conditions à un compte existant, et le préavis de
       quinze jours du règlement 2019/1150 (art. 3.2) s'appliquerait. Sans
       effet tant que STATUT vaut 'essai' ; l'écran de ré-acceptation viendra
       dans une petite étape à part, avant le premier vrai devis (décision
       Q3 du 10/12).
   Cette version prend la date du commit des textes (30/12/2026, heure de
   Paris) — jamais plus loin que le lendemain du jour où l'on publie ;
   jamais la même qu'un texte précédent (la règle du 24/10). */
/* VERSION PRÉCÉDENTE : '2026-12-27'. */
/* 27/12/2026 — LA RÉPONSE DU CLIENT (étape 2c-5a ; section 57 de
   `schema.sql`, la migration A de 2c-5a ; cahier 2c-5 v2 §6 ; décisions du
   propriétaire du 27/12/2026 — Q1 : six cases dans « Mes devis », Q2 : le
   jour et la façon d'un accord, Q3 : un accord arrivé après la fin de
   validité est noté, avec un rappel, Q4 : supprimer un devis noté accepté
   reste permis, mieux prévenu, Q6 : la suppression automatique à un an,
   plus tard — et la phrase de « Vos devis », approuvée mot pour mot le même
   jour, `docs/travail-2c-5/8-reponses.md`). Ce qui a changé DE FOND :
     - UNE DONNÉE NOUVELLE COLLECTÉE, SI L'ARTISAN LA NOTE : la réponse de
       son client à un devis validé — accepté, refusé, ou des modifications
       demandées (`devis_suites.suite`) —, pour un accord le jour où il l'a
       eu et de quelle façon (`accord_le`, `accord_moyen`, vides hors
       « accepté »), et la date à laquelle Opus a enregistré la note, posée
       par la BASE (`note_le`, qu'aucun client n'écrit). « Ce que nous
       collectons » la nomme À LA FIN de la phrase des devis ; aucun écran
       d'Opus ne la montre à quelqu'un d'autre que lui (une seule politique,
       `pro_id in (select mes_entreprises())`) ;
     - UNE BASE LÉGALE : noter la réponse et garder la note — exécution du
       contrat (« Pourquoi, et sur quelle base ») ;
     - CE QU'OPUS NE RECUEILLE PAS : la signature du client ; la note est la
       déclaration de l'artisan (« Ce que nous ne collectons pas ») — rien,
       dans Opus, n'est signé par le client ;
     - LA DURÉE : une réponse suit son devis (`on delete cascade` sur
       `(devis_id, pro_id)`), donc aussi le compte ; aucune durée n'est
       promise (« Combien de temps ») ;
     - LE CONTRAT DE SOUS-TRAITANCE, le jour où il sera publié, nomme aussi
       la réponse que l'artisan note (la branche du contrat de « Les clients
       que vous enregistrez », qui ne s'affiche pas : DROIT-17, l'article
       28.3 du RGPD veut le type de données) ;
     - « VOS DEVIS » : la phrase approuvée le 27/12, mot pour mot, JUSTE AVANT
       celle du 22/12 (« Avec « Envoyer à votre client »… »), qui reste la
       dernière de la condition ;
     - L'ÉCRAN DE SUPPRESSION DU COMPTE dit à un artisan, sous
       `CE_QUI_EST_GARDE`, que ses devis partent avec son compte, ceux qu'il a
       notés acceptés aussi, et de garder d'abord une copie de ceux qu'il doit
       conserver (`TEXTES_DE_LA_REPONSE.suppressionCompte`) ;
     - RIEN D'AUTRE : aucune décision automatique (la case d'un devis le
       classe pour l'artisan, elle ne décide rien pour personne), aucune
       signature recueillie, aucune durée promise, aucune purge (Q6) ;
     - LA MÊME LIMITE QUE LES VERSIONS PRÉCÉDENTES : aucun écran ne fait
       ré-accepter les conditions à un compte existant, et le préavis de
       quinze jours du règlement 2019/1150 (art. 3.2) s'appliquerait. Sans
       effet tant que STATUT vaut 'essai' ; l'écran de ré-acceptation viendra
       dans une petite étape à part, avant le premier vrai devis (décision
       Q3 du 10/12).
   Cette version prend la date du commit des textes (27/12/2026, heure de
   Paris) — jamais plus loin que le lendemain du jour où l'on publie ;
   jamais la même qu'un texte précédent (la règle du 24/10). */
/* VERSION PRÉCÉDENTE : '2026-12-22'. */
/* 22/12/2026 — ENVOYER UN DEVIS À SON CLIENT (étape 2c-4 ; AUCUNE migration,
   rien ne change dans `schema.sql` ; cahier 2c-4 v3 §8 ; décisions du
   propriétaire du 22/12/2026 — Q1 : le bouton d'un devis d'essai dans Opus
   Dev seulement, Q2 : rien n'est gardé de l'envoi, Q3 : une pièce
   introuvable ne bloque pas, Q4 : l'attestation que cite le devis, avec une
   alerte si elle a pris fin, Q5 : un message simple, Q6 : le formulaire de
   rétractation reste dans le devis, Q7 : une photo telle quelle — et les
   deux phrases des conditions, approuvées mot pour mot le même jour). Ce qui
   a changé DE FOND :
     - UN GESTE NOUVEAU, CELUI DE L'ARTISAN : « Envoyer à votre client », sur
       la fiche d'un devis validé dont le document est rangé. Opus télécharge
       sur le téléphone le document et les pièces que sa page cite
       (l'attestation décennale, le certificat d'un signe de qualité, le
       justificatif d'un sous-traitant qui détient un label), les compare à
       ce qui est rangé (la taille et l'empreinte), puis, au second appui de
       l'artisan, le téléphone ouvre sa feuille de partage : c'est l'artisan
       qui choisit l'application et le destinataire, et qui transmet. Opus ne
       l'envoie pas lui-même ;
     - CE QU'OPUS NE VOIT PAS ET NE GARDE PAS : à qui, le message tel qu'il
       part, l'application choisie (« Ce que nous ne collectons pas ») ;
       aucune trace de l'envoi (Q2) — aucune colonne, aucune table ;
     - LES FICHIERS PRÉPARÉS : téléchargés dans le dossier temporaire de
       l'application, effacés quand on quitte la fiche, quand on en prépare
       de nouveaux, et au plus tard à la prochaine ouverture d'Opus ou à la
       déconnexion — jamais à la réponse de la feuille, qu'une messagerie
       peut lire après ; un document rouvert, au plus tard à la prochaine
       ouverture aussi (« Cookies et traceurs ») ; UNE BASE LÉGALE, l'exécution
       du contrat (« Pourquoi, et sur quelle base ») ;
     - LE JUSTIFICATIF D'UN SOUS-TRAITANT PART chez le client quand le devis
       dit que cette entreprise détient un label : Opus le prépare pour
       accompagner le devis (les deux formes de
       `SOUS_TRAITANTS_D_UNE_AUTRE_ENTREPRISE`) ;
     - LA COPIE RESTE CHEZ LE CLIENT : supprimer le devis, ou le compte,
       n'efface pas ce que l'artisan lui a déjà transmis
       (`CE_QUI_RESTE_D_UN_CLIENT` ; les deux branches de « Les clients que
       vous enregistrez ») ; « À qui vos données sont transmises » dit que
       l'application choisie n'est pas un prestataire d'Opus ; « Vos documents
       professionnels » et « Ce que les autres voient de vous » disent quand
       ces pièces partent ;
     - « BLOQUER QUELQU'UN » : le blocage n'arrête pas l'envoi d'un devis
       déjà validé, qui passe par les applications du téléphone, hors d'Opus
       (la phrase approuvée le 22/12, mot pour mot) ;
     - « VOS DEVIS », À LA FIN : la phrase approuvée le 22/12, mot pour mot —
       c'est l'artisan qui transmet, sous sa responsabilité, même quand Opus
       lui signale qu'une pièce manque ou qu'une attestation a pris fin (Q3,
       Q4 : Opus le dit à l'artisan, qui décide) ;
     - RIEN D'AUTRE : aucune donnée collectée en plus, « Ce que nous
       collectons » ne change pas (Q2) ; aucune décision automatique ;
     - LA MÊME LIMITE QUE LES VERSIONS PRÉCÉDENTES : aucun écran ne fait
       ré-accepter les conditions à un compte existant, et le préavis de
       quinze jours du règlement 2019/1150 (art. 3.2) s'appliquerait. Sans
       effet tant que STATUT vaut 'essai' ; l'écran de ré-acceptation viendra
       dans une petite étape à part, avant le premier vrai devis (décision
       Q3 du 10/12).
   Cette version prend la date du commit des textes (22/12/2026, heure de
   Paris) — jamais plus loin que le lendemain du jour où l'on publie, sinon
   la base range la trace d'acceptation à vide (`verifier-legal`) ; jamais la
   même qu'un texte précédent (la règle du 24/10). */
/* VERSION PRÉCÉDENTE : '2026-12-17'. */
/* 17/12/2026 — VALIDER ET NUMÉROTER UN DEVIS (étape 2c-3b-4b ; sections 49.4
   octies, 55 et 56 de `schema.sql`, déjà sur la vraie base ; plan v2 de la
   reprise, §E ; décisions du propriétaire du 10/12 — Q1 : « Valider et
   numéroter », Q2 : un devis validé se supprime en entier, Q3 : la phrase
   des conditions maintenant, l'écran de ré-acceptation après — et du
   16/12 : le texte de « Vos devis », approuvé tel quel). Ce qui a changé DE
   FOND :
     - UN GESTE NOUVEAU : valider et numéroter un devis. Il prend un numéro
       (`DEV-AAAA-NNNN`) et la date du jour à Paris, posés par la base
       (`valider_devis`), et il ne se modifie plus (OP003) ;
     - DES DONNÉES NOUVELLES COLLECTÉES : pour un devis validé, son numéro et
       sa date de validation (les quatre colonnes `annee`, `rang`, `numero`,
       `remis_le`, 49.4 octies) ; sa copie figée (`devis_figes`, 55.4 :
       l'instantané de sa page, son empreinte, l'état d'Opus ce jour-là, les
       versions de la page) ; son document PDF, rangé dans un espace de
       stockage PRIVÉ à part, `devis` (section 56), et son emplacement, sa
       taille, son empreinte et la date de son rangement ; et le compteur des
       numéros, par année (`devis_compteurs`, 55.1). « Ce que nous
       collectons » les nomme — « vos devis, en préparation ou validés »,
       « son numéro et sa date de validation » DANS la phrase des devis, puis
       une phrase pour la copie figée, le document et le compteur — et dit
       que l'espace des documents, comme celui du logo, n'est pas lu par les
       outils de l'administration ; « Ce que les autres voient de vous »
       range les documents parmi les espaces privés ;
     - UNE BASE LÉGALE : valider et numéroter, garder la copie figée, le
       document et le compteur — exécution du contrat, et intérêt légitime à
       ce qu'un numéro ne soit jamais donné deux fois dans un compte
       (« Pourquoi, et sur quelle base ») ;
     - CE QUI RESTE : un devis validé garde le nom, le numéro SIRET et
       l'adresse du client, et l'adresse des travaux, tels qu'ils étaient le
       jour de sa validation (`CE_QUI_RESTE_D_UN_CLIENT`, servie aux deux
       branches de « Les clients que vous enregistrez »), et le nom et le
       numéro SIRET d'un sous-traitant qu'il nomme (une phrase par branche) ;
       « Combien de temps » : un devis validé garde sa copie figée et son
       document, et le compteur reste tant que le compte existe ;
       `CE_QUI_EST_GARDE` : « validés compris » ; `EXCLUSIONS_DE_L_EXPORT` :
       le document d'un devis validé qui n'est pas encore rangé ;
     - LE TÉLÉPHONE : le document d'un devis validé est fabriqué dans le
       dossier temporaire de l'application, effacé une fois rangé et au plus
       tard à la déconnexion ; un document rouvert y est téléchargé, puis
       effacé (« Cookies et traceurs »). « Six éléments » ne change pas :
       comme l'aperçu, ces fichiers de travail sont dits hors de ce compte ;
     - UNE DÉCISION AUTOMATIQUE DÉJÀ ANNONCÉE : seul le temps change — « Opus
       ne vous laisse pas en valider un » au lieu de « quand Opus permettra
       de remettre des devis » ; la règle est celle de la base (OP030) ;
     - « BLOQUER QUELQU'UN » : un devis commencé ne se valide pas tant qu'il
       reste rattaché à une demande ou à une urgence de la personne bloquée
       (OP031), et un devis déjà validé reste tel quel ;
     - UNE SECTION NOUVELLE DES CONDITIONS, « Vos devis » : ce que les devis
       impriment y figure sous la responsabilité de l'artisan, qui valide
       chaque devis ; un devis validé pendant l'essai garde « Document
       d’essai — sans valeur » ;
     - RIEN D'AUTRE : « Vos tarifs et vos prix » et « Votre logo » ne changent
       pas ; aucun texte ne parle d'envoyer un devis au client (2c-4) ;
     - LA MÊME LIMITE QUE LES VERSIONS PRÉCÉDENTES : aucun écran ne fait
       ré-accepter les conditions à un compte existant, et le préavis de
       quinze jours du règlement 2019/1150 (art. 3.2) s'appliquerait. Sans
       effet tant que STATUT vaut 'essai' ; l'écran de ré-acceptation viendra
       dans une petite étape à part, avant le premier vrai devis (décision
       Q3 du 10/12).
   Cette version prend la date du commit des textes (16/12/2026, heure de
   Paris) — jamais plus loin que le lendemain du jour où l'on publie, sinon
   la base range la trace d'acceptation à vide (`verifier-legal`).
   CORRIGÉ LE 17/12/2026, AVANT TOUTE PUBLICATION (la relecture de 4b,
   DROIT-2) : un devis validé garde aussi, d'un sous-traitant qu'il nomme,
   « ce qui est dit de son label » (les deux branches de « Les clients que
   vous enregistrez »). Le texte du 16/12 n'a été mis sur aucun téléphone
   (ses commits le défendaient) et personne ne l'a accepté ; mais les
   corrections sont commitées un autre jour, donc `VERSION` prend la date de
   ce jour (la règle du 24/10 : deux textes ne portent jamais la même
   version). */
/* VERSION PRÉCÉDENTE : '2026-12-05'. */
/* 05/12/2026 — LA PRÉSENTATION DE VOS DEVIS ET VOTRE LOGO (étape « modèles
   et logo », M2 ; sections 46.1 bis et 54 de `schema.sql`, cahier M2 §6.4 ;
   décisions du propriétaire du 01/12 — trois présentations, le choix une
   fois dans « Mon entreprise », le logo PRIVÉ, en PNG ou en JPEG, depuis la
   Photothèque ou Fichiers — et du 02/12 : Q1 à Q4, les quatre
   recommandations, dont Q3, les deux phrases des conditions). Ce qui a
   changé DE FOND :
     - DES DONNÉES NOUVELLES COLLECTÉES dans « Mon entreprise » : la
       présentation choisie pour vos devis et votre logo si vous en envoyez
       un — deux colonnes de la table privée `emetteur`, et le fichier dans
       un espace de stockage PRIVÉ à part, `logos`, qu'aucune règle ne
       laisse lire à l'administration. « Ce que nous collectons » les nomme
       dans la phrase de « Mon entreprise », AVANT « Aucun écran d'Opus ne
       les montre », dont la promesse les couvre (en M2 rien n'est remis :
       elle reste vraie, et 2c-4 la reprendra), et dit, après la phrase des
       pièces lisibles par l'administration, que l'espace du logo n'en est
       PAS ; « Ce que les autres voient de vous » range le logo parmi les
       espaces privés ;
     - UN FICHIER QUI NE SERT PLUS RESTE : un logo retiré, remplacé, ou
       envoyé sans être enregistré (ECR-5, relecture du 05/12) reste dans
       l'espace privé jusqu'à la suppression du compte, comme une pièce
       retirée d'une fiche (aucun client ne retire un fichier, lot S-a) —
       « Combien de temps » le dit, et l'export ne le rend ni par son
       contenu ni par son adresse (`EXCLUSIONS_DE_L_EXPORT`, qui le dit
       désormais pour tout fichier qui ne sert plus — une attestation, un
       certificat, un logo — retiré, remplacé, ou envoyé sans être
       enregistré : épreuve des corrections du 06/12) ;
     - UNE BASE LÉGALE : garder la présentation et le logo, et imprimer ce
       logo sur vos devis — exécution du contrat (« Pourquoi, et sur quelle
       base ») ;
     - LE TÉLÉPHONE : la copie d'un logo choisi va dans le dossier
       temporaire de l'application, comme celle d'une photo ou d'une pièce
       jointe ; l'aperçu d'un devis, logo compris, est fabriqué dans ce même
       dossier temporaire, effacé à la fermeture de l'aperçu, et le suivant
       efface ceux qu'une fermeture forcée aurait laissés (« Cookies et
       traceurs »). La première rédaction disait le logo « jamais écrit sur le
       téléphone » : FAUX, le PDF de l'aperçu le porte (ECR-2, relecture du
       05/12) ;
     - UNE SECTION NOUVELLE DES CONDITIONS, « Votre logo », et UNE
       INTERDICTION dans « Ce qui est interdit » : les deux phrases de la
       décision Q3 du 02/12, MOT POUR MOT, à faire relire par un juriste
       avant l'ouverture au public (J-M2-1 à J-M2-3) ;
     - RIEN D'AUTRE : aucune décision automatique (choisir une présentation
       n'est pas une décision sur quelqu'un) ; aucun texte ne dit qu'un logo
       s'affiche sur la fiche publique, ni qu'il n'est « lisible que par
       vous » (il s'imprime chez le client, le jour où un devis sera remis) ;
       « Vos tarifs et vos prix » ne change pas ;
     - LA MÊME LIMITE QUE LES VERSIONS PRÉCÉDENTES : aucun écran ne fait
       ré-accepter les conditions à un compte existant, et le préavis de
       quinze jours du règlement 2019/1150 (art. 3.2) s'appliquerait. Sans
       effet tant que STATUT vaut 'essai' ; à organiser avant l'ouverture au
       public (A-FAIRE ; la ré-acceptation reste reportée à 2c-3).
   Cette version prend la date du commit des textes (05/12/2026) — jamais
   plus loin que le lendemain du jour où l'on publie, sinon la base range la
   trace d'acceptation à vide (`verifier-legal`). */
/* VERSION PRÉCÉDENTE : '2026-11-24'. */
/* 24/11/2026 — LE LABEL RGE ET LES SOUS-TRAITANTS (étape 2b-6 du module
   devis ; sections 46 et 49 de `schema.sql`, cahier 2b-6 §4 ; décisions du
   propriétaire du 23/11 — Q5 : deux questions par devis, P1 : une liste à
   cocher, P3 : les sous-traitants rangés une fois dans « Mon entreprise » —
   et du 24/11 : P11 à P14, les quatre recommandations). Ce qui a changé DE
   FOND :
     - DES DONNÉES NOUVELLES COLLECTÉES pour les devis. Dans « Mon
       entreprise » : vos signes de qualité (label RGE : l'organisme,
       l'intitulé, le numéro, les travaux couverts, la date de fin et le
       certificat — la table privée `emetteur_labels`) et vos
       sous-traitants (nom ou raison sociale, numéro SIRET, s'ils
       détiennent un label RGE, pour quels travaux, jusqu'à quand, et leur
       justificatif — la table privée `emetteur_sous_traitants`), deux
       tables lisibles par leur seul titulaire, aucune politique pour
       l'administration. Et sur chaque devis : les travaux d'économies
       d'énergie ou d'énergie renouvelable qu'il comporte, ceux pour
       lesquels l'artisan déclare, sur CE devis, ne pas détenir de label
       RGE (décision P11 : une liste par devis, jamais « une fois pour
       toutes »), et si une autre entreprise fera une partie ou la
       totalité de ses travaux, et laquelle. « Ce que nous collectons » les
       nomme : les deux listes dans la phrase de « Mon entreprise », AVANT
       « Aucun écran d'Opus ne les montre », dont la promesse les couvre ;
       le reste dans la phrase des devis, après les déchets et avant
       « leurs lignes », comme 2b-2 à 2b-5 — chacune restant UNE phrase ;
     - DES PIÈCES DE TIERS dans l'espace privé `documents` (décision P13 :
       « Oui, dans Opus ») : le justificatif d'un sous-traitant, comme le
       certificat d'un signe de qualité, est lisible par l'administration
       d'Opus, comme toute pièce de cet espace, et il RESTE dans l'espace
       privé jusqu'à la suppression du compte, même si l'on retire le
       sous-traitant ou le signe — aucun client ne retire un fichier de
       `documents` (lot S-a). « Vos documents professionnels » (les pièces et
       leur finalité, vos devis), « Ce que nous collectons » (lisibles par
       l'administration) et « Combien de temps » le disent — ce dernier pour
       une attestation retirée aussi, que les textes taisaient (critique
       DROIT-11) ;
     - LES DONNÉES D'UNE AUTRE ENTREPRISE : « Les clients que vous
       enregistrez » dit, dans ses DEUX branches, que le nom, le numéro
       SIRET et le justificatif d'un sous-traitant concernent une autre
       entreprise, qui n'a souvent pas de compte Opus. Dans la branche
       affichée, la phrase vient APRÈS la garantie « … ni dans l'espace
       d'administration » et n'en relève pas : elle dit elle-même ce qui
       vaut — le nom et le SIRET lisibles de l'artisan seul, le justificatif
       aussi de l'administration, gardé jusqu'à la suppression du compte —,
       la garantie étendue aux sous-traitants serait fausse pour leur
       justificatif (le risque vu par la contradiction de DROIT-11), et la
       retirer en entier faux pour leur nom et leur SIRET (relecture
       DROIT6-11, a). La branche du contrat a sa forme à la troisième
       personne (DROIT6-11, b). Aucune des deux ne dit « sous-traitant »,
       que la même section emploie au sens du RGPD : « une entreprise à qui
       vous sous-traitez des travaux » ;
     - UNE INTERDICTION NOUVELLE dans « Ce qui est interdit » (décision
       P14, la phrase (b) mot pour mot) : déclarer dans « Mon entreprise »
       un signe de qualité que son entreprise ne détient pas, ou pour des
       travaux qu'il ne couvre pas : le compte peut être fermé — sur le
       modèle de la phrase du n° de TVA, elle dit ce qu'Opus peut faire,
       rien de ce qu'un juge déciderait ;
     - RIEN D'AUTRE : « Ce qu'il manque pour remettre ce devis » gagne un
       point (rang 14), mais un motif n'est pas une décision automatique —
       il dit à l'artisan ce qui manque à SON devis, sans rien décider pour
       personne. Aucun texte ne promet que le label, les sous-traitants ou
       leurs pièces s'imprimeront sur le devis (rien ne sort avant le lot
       2c) : « Vos documents professionnels » en dit la FINALITÉ, pas un
       envoi. Aucun ne dit « certifié », « agréé » ni « Reconnu garant de
       l'environnement » : la pièce s'appelle un certificat, et c'est le
       seul mot de cette famille. « Ce que les autres voient de vous » ne
       change pas d'un mot : la « Certification RGE » de la fiche publique
       n'est pas touchée (décision T29), et les deux tables nouvelles s'y
       classent par une RAISON (`verifier-legal`). « Vos tarifs et vos prix »
       non plus : l'engagement de l'éditeur ne s'étend pas aux signes de
       qualité ni aux sous-traitants, que rien ne lui demande ;
     - LA MÊME LIMITE QUE LES VERSIONS PRÉCÉDENTES : aucun écran ne fait
       ré-accepter les conditions à un compte existant, et le préavis de
       quinze jours du règlement 2019/1150 (art. 3.2) s'appliquerait. Sans
       effet tant que STATUT vaut 'essai' ; à organiser avant l'ouverture au
       public (A-FAIRE).
   Cette version prend la date prévue du commit des textes (24/11/2026) ;
   si le commit se fait un autre jour, `VERSION` prend la date de ce
   commit — jamais plus loin que le lendemain du jour où l'on publie, sinon
   la base range la trace d'acceptation à vide (`verifier-legal`). */
/* VERSION PRÉCÉDENTE : '2026-11-21'. */
/* 21/11/2026 — LES DÉCHETS DU CHANTIER (étape 2b-5 du module devis ;
   sections 46 et 49 de `schema.sql`, cahier 2b-5 §4 ; décision Q4 = 1 du
   17/11 : les lieux de dépôt rangés une fois dans « Mon entreprise », une
   carte « Déchets » par devis ; réponses du propriétaire du 21/11, P1 à
   P6 : les six recommandations). Ce qui a changé DE FOND :
     - DES DONNÉES NOUVELLES COLLECTÉES pour les devis. Dans « Mon
       entreprise » : vos lieux de dépôt des déchets — raison sociale,
       adresse, type d'installation (une table privée,
       `emetteur_lieux_depot`, lisible par son seul titulaire, aucune
       politique pour l'administration). Et sur chaque devis : s'il s'agit
       ou non de travaux sur un bâtiment ou de jardinage
       (`devis.dechets_concerne` — « ou non » : sous « Non », ce qui est déjà
       écrit est gardé, relecture DROIT-R7 du 21/11),
       puis ce que deviendront leurs déchets — la quantité estimée et son
       unité, les déchets qui partiront à part ou « aucune collecte
       séparée », ce qui restera sur le chantier (broyage, compostage), les
       lieux de dépôt choisis ou « aucun dépôt », et le coût estimé, qui ne
       s'ajoute pas au total. « Ce que nous collectons » les nomme : les
       lieux dans la phrase de « Mon entreprise », AVANT « Aucun écran
       d'Opus ne les montre », dont la promesse les couvre donc ; le reste
       dans la phrase des devis, avant « leurs lignes », comme 2b-2 à 2b-4 —
       chacune restant UNE phrase ;
     - RIEN D'AUTRE : « Ce qu'il manque pour remettre ce devis » gagne un
       point (rang 13), mais un motif n'est pas une décision automatique —
       il dit à l'artisan ce qui manque à SON devis, sans rien décider pour
       personne. Aucun texte ne promet que les déchets s'imprimeront sur le
       devis (rien ne sort avant le lot 2c, qui copiera les lieux choisis
       dans le devis remis), ni ne parle des services à la personne
       (réponse Q3 du 16/11) ou du label RGE (étape 2b-6). « Ce que les
       autres voient de vous » ne change pas d'un mot : la table nouvelle
       n'est lue que par son titulaire, ce que `verifier-legal` tient par
       une RAISON, pas par une phrase. « Vos tarifs et vos prix » non plus :
       l'engagement de l'éditeur ne s'étend pas aux lieux de dépôt, que rien
       ne lui demande ;
     - LA MÊME LIMITE QUE LES VERSIONS PRÉCÉDENTES : aucun écran ne fait
       ré-accepter les conditions à un compte existant, et le préavis de
       quinze jours du règlement 2019/1150 (art. 3.2) s'appliquerait. Sans
       effet tant que STATUT vaut 'essai' ; à organiser avant l'ouverture au
       public (A-FAIRE).
   Cette version prend la date du commit des textes (21/11/2026) ;
   si le commit se fait un autre jour, `VERSION` prend la date de ce
   commit — jamais plus loin que le lendemain du jour où l'on publie, sinon
   la base range la trace d'acceptation à vide (`verifier-legal`). */
/* VERSION PRÉCÉDENTE : '2026-11-17'. */
/* 17/11/2026 — LE PRIX DU DEVIS LUI-MÊME (étape 2b-4 du module devis ;
   section 49 de `schema.sql`, cahier 2b-4 §4 et annexe A.6 ; réponses du
   propriétaire du 16/11 : Q1 = trois étapes, Q2 = un point « par
   prudence », Q3 = pas pour l'instant). Ce qui a changé DE FOND :
     - UNE DONNÉE NOUVELLE COLLECTÉE pour les devis : s'ils sont gratuits ou
       payants, et ce que coûte un devis payant (`devis.cout_devis_centimes`
       : vide tant que l'artisan n'a rien dit, 0 pour « gratuit », un montant
       pour « payant »). « Ce que nous collectons » la nomme, dans la phrase
       des devis ;
     - RIEN D'AUTRE : « Ce qu'il manque pour remettre ce devis » gagne un
       point, mais un motif n'est pas une décision automatique — il dit à
       l'artisan ce qui manque à SON devis, sans rien décider pour
       personne —, et les avis ne décident rien. Aucun texte ne promet la
       mention « gratuit » ou « payant » imprimée, ni ne parle des services
       à la personne, des déchets ou du label RGE : rien ne sort avant le
       lot 2c, et les déchets et le RGE sont les étapes 2b-5 et 2b-6.
       « Vos tarifs et vos prix » ne change pas d'un mot : sa promesse
       (« le prix de vos devis serviront à préparer vos devis ») devient
       vraie, puisque la carte « Conditions » propose désormais le prix lu
       dans les tarifs de l'artisan — à l'écran seulement, la base ne lisant toujours pas
       `tarifs_pro` pour un devis ;
     - LA MÊME LIMITE QUE LES VERSIONS PRÉCÉDENTES : aucun écran ne fait
       ré-accepter les conditions à un compte existant, et le préavis de
       quinze jours du règlement 2019/1150 (art. 3.2) s'appliquerait. Sans
       effet tant que STATUT vaut 'essai' ; à organiser avant l'ouverture au
       public (A-FAIRE).
   Cette version prend la date prévue du commit des textes (17/11/2026) ;
   si le commit se fait un autre jour, `VERSION` prend la date de ce
   commit — jamais plus loin que le lendemain du jour où l'on publie, sinon
   la base range la trace d'acceptation à vide (`verifier-legal`). */
/* VERSION PRÉCÉDENTE : '2026-11-13'. */
/* 13/11/2026 — LA RÉPARATION URGENTE, LA GARANTIE DÉCENNALE ET LE MOMENT OÙ
   L'ACOMPTE EST PAYÉ (étape 2b-3 du module devis ; section 49 de
   `schema.sql`, cahier 2b-3 §4 et annexe A.7 ; réponses du propriétaire du
   12/11 : P1 = A, une question décennale par devis ; P2 = oui, « Quand le
   client paie-t-il cette somme ? »). Ce qui a changé DE FOND :
     - UNE DONNÉE NOUVELLE COLLECTÉE pour les devis : si leurs travaux
       peuvent engager la garantie décennale, quand l'acompte ou les arrhes
       sont payés (dès le 8e jour ou à la signature), et quelles lignes sont
       des réparations urgentes expressément demandées par le client.
       « Ce que nous collectons » les nomme, dans la phrase des devis ;
     - RIEN D'AUTRE : « Ce qu'il manque pour remettre ce devis » gagne
       quatre points, mais un motif n'est pas une décision automatique — il
       dit à l'artisan ce qui manque à SON devis, sans rien décider pour
       personne —, et aucun texte ne promet quoi que ce soit sur l'urgence
       ou l'attestation décennale, puisque rien ne sort avant le lot 2c ;
     - LA MÊME LIMITE QUE LES VERSIONS PRÉCÉDENTES : aucun écran ne fait
       ré-accepter les conditions à un compte existant, et le préavis de
       quinze jours du règlement 2019/1150 (art. 3.2) s'appliquerait. Sans
       effet tant que STATUT vaut 'essai' ; à organiser avant l'ouverture au
       public (A-FAIRE).
   Cette version prend la date du jour où ces textes ont été écrits ; si le
   commit se fait un autre jour, `VERSION` prend la date de ce commit. */
/* VERSION PRÉCÉDENTE : '2026-11-10'. */
/* 10/11/2026 — À QUEL TITRE LE CLIENT COMMANDE, LE CHANTIER NEUF, ET LE N° DE
   TVA DÉCLARÉ SUR L'HONNEUR (étape 2b-2 du module devis ; sections 46, 48
   et 49 de `schema.sql`, fonction Edge `tva`). Ce qui a changé DE FOND :
     - UNE DONNÉE NOUVELLE COLLECTÉE : la déclaration sur l'honneur du
       numéro de TVA, son texte et sa date (posée par la base) ; et, pour les
       devis, ce que le lot 2a rangeait déjà sans que le texte le dise — la
       réduction, l'acompte et sa nature, la durée de validité — puis les
       réponses de 2b-2 : à quel titre le client commande, si les travaux
       portent sur un bâtiment neuf ou une transformation importante (et la
       date du « Oui »), s'ils font partie d'un chantier qui crée un
       bâtiment neuf, pour la TVA ;
     - « SOURCES » disait « n'est gardé que si VIES le reconnaît » : FAUX
       désormais — gardé aussi s'il est déclaré sur l'honneur, après un refus
       de VIES ou trois contrôles sans réponse (décision P5 du 09/11) ;
     - « POURQUOI » disait « un numéro qu'aucune administration ne
       reconnaît » : récrit entier (critique « droit » B2), avec la base de
       la déclaration, et celle du compte des contrôles restés sans réponse ;
     - « UNE DÉCISION AUTOMATIQUE » : la règle d'Opus gagne une porte de
       sortie et un retrait — tant que c'est la déclaration qui fait
       imprimer le numéro : jointe à une preuve de VIES du même numéro,
       elle ne se retire pas, et reprend effet s'il le refuse de nouveau
       (relecture du 10/11, T1 : le texte disait « à tout moment ») ;
       « Aucune vérification par un humain n'existe
       encore » devient « personne chez Opus ne revoit les refus de VIES »,
       avec ce qu'Opus contrôle et ne contrôle pas (M6), « quelques heures
       après un refus » (M5), et les clients qu'Opus traite comme des
       particuliers (I10) ;
     - « COMBIEN DE TEMPS » : ce que la base fait de la déclaration —
       gardée, effacée par son retrait, remplacée, jointe à une preuve de
       VIES du même numéro — et le compte des silences de VIES, retenu un
       jour sous une empreinte (critique « base » B1) ;
     - « CE QUI EST INTERDIT » (CGU) : la fausse déclaration d'un numéro de
       TVA, et ce qu'Opus peut en faire (décision P4 du 09/11) ;
     - AUCUN TEXTE NE DIT « certifié » : c'est l'entreprise qui s'engage, et
       la Licence Ouverte interdit de suggérer une caution ;
     - LA MÊME LIMITE QUE LES VERSIONS PRÉCÉDENTES : aucun écran ne fait
       ré-accepter les conditions, et le préavis de quinze jours du règlement
       2019/1150 (art. 3.2) s'appliquerait. Sans effet tant que STATUT vaut
       'essai' ; à organiser avant l'ouverture au public (A-FAIRE).
   Cette version prend la date du jour où ces textes ont été écrits ; si le
   commit se fait un autre jour, `VERSION` prend la date de ce commit. */
/* VERSION PRÉCÉDENTE : '2026-11-02'. */
/* 02/11/2026 — CE QUE CHACUN LIT DES AUTRES, SECONDE ÉTAPE (lot S-d, étape
   M2 : les droits de colonne de `users` et des fiches pro). Ce qui a changé
   DE FOND :
     - « CE QUE LES AUTRES VOIENT DE VOUS », SECTION NOUVELLE, écrite table
       par table d'après les règles réelles de la base : un visiteur ne voit
       aucun particulier ; connecté, chacun voit le nom, la photo et le type
       de compte de chacun ; la ville d'un particulier, par son profil, aux
       professionnels connectés seulement (décision D3 du 25/10) ; ses
       demandes, à tous les professionnels connectés, même refermées ; les
       j'aime, abonnements, enregistrements et vues : à soi seul, les NOMBRES
       restant publics ; huit informations d'une fiche pro, à son titulaire
       et à l'administration ; et ce que l'administration lit en plus ;
     - L'ANCIEN SIRET SAISI À LA MAIN « reste lisible par l'interface
       publique » : ce n'est plus vrai, il n'est plus lisible que par son
       titulaire et l'administration ;
     - RELU AVANT TOUTE PUBLICATION (relecture adverse du 02/11, sous la même
       version : aucun téléphone n'avait ce texte, la migration M2 n'étant
       pas appliquée). La section dit en plus : le nom du profil d'un
       professionnel est public (passer pro le rend public, avec la
       commune) ; la fiche pro énumérée EN ENTIER, colonne par colonne ; une
       demande publiée porte le nom et la photo de son auteur ; une personne
       bloquée peut s'apercevoir du blocage, et ce qu'un blocage masque en
       plus (chantiers, annonces, demandes, tarifs, partenariats, avis) ;
       un message signalé est lu en extrait par l'administration ; ce que
       lit l'administration, en entier ; quatre paragraphes au lieu d'un ;
     - LA MÊME LIMITE QUE LES VERSIONS PRÉCÉDENTES : aucun écran ne fait
       ré-accepter les conditions, et le préavis de quinze jours du règlement
       2019/1150 (art. 3.2) s'appliquerait. Sans effet tant que STATUT vaut
       'essai' ; à organiser avant l'ouverture au public (A-FAIRE). */
/* VERSION PRÉCÉDENTE : '2026-10-31'. */
/* 31/10/2026 — CE QUE CHACUN LIT DES AUTRES, PREMIÈRE ÉTAPE (lot S-d du lot
   de sécurité). Le texte du 30/10 a été commité (`0b01d1b`) : celui-ci prend
   la date du jour suivant, pour que deux textes ne portent jamais la même
   version. Ce qui a changé DE FOND :
     - « RÉCUPÉRER MES DONNÉES » ne dit plus « tout ce que nous avons » : la
       liste fermée de ce qui n'y figure pas (l'identité de qui vous suit, de
       qui vous a bloqué, de qui a signalé un de vos contenus, de
       l'administrateur, la note interne d'un signalement), la borne des
       5 000 messages reçus et notifications, et ce qui relève d'un artisan ;
     - « CE QUE D'AUTRES ÉCRIVENT SUR VOUS », SECTION NOUVELLE (RGPD,
       art. 14) : ce qu'Opus garde sur vous et qui vient d'autres personnes ;
     - LA COLLECTE nomme ce que vous faites dans Opus (j'aime, abonnements,
       enregistrements, publications vues, blocages, signalements,
       partenariats, réponses, notifications, demandes de métier, spécialités,
       chantiers, agent, dernière visite des demandes, version des conditions)
       et la copie de l'inscription ;
     - ANTHROPIC, action par action : le résumé des avis envoie les avis des
       autres (sans le nom de leurs auteurs), la recherche des fiches
       publiques, le récit les publications d'un chantier — le texte disait
       « le texte que vous avez écrit », seulement ;
     - LES SIGNALEMENTS « conservés un an » : rien ne tient cette durée, le
       texte le dit, et la purge est à construire avant l'ouverture ;
     - « COMBIEN DE TEMPS » dit ce que le départ d'une AUTRE personne emporte
       de votre compte : vos conversations avec elle et ses notifications
       (décision du propriétaire du 30/10) ;
     - LA DISPONIBILITÉ AUX URGENCES n'est plus lisible sans compte ;
     - LES ÉLÉMENTS GARDÉS SUR LE TÉLÉPHONE : quatre, pas un — et le secteur
       du fil s'efface désormais à la déconnexion ;
     - LA MÊME LIMITE QUE LES VERSIONS PRÉCÉDENTES : aucun écran ne fait
       ré-accepter les conditions, et le préavis de quinze jours du règlement
       2019/1150 (art. 3.2) s'appliquerait. Sans effet tant que STATUT vaut
       'essai' ; à organiser avant l'ouverture au public (A-FAIRE).
   CORRIGÉ AVANT TOUTE PUBLICATION, SOUS LA MÊME VERSION (relecture du 30/10
   au soir). Le texte de `e92a4f2` n'a été mis sur aucun téléphone — son
   commit le défendait, la migration n'étant pas appliquée — et personne ne
   l'a accepté ; la version ne peut pas non plus avancer au-delà de demain
   (`verifier-legal`, et la base qui range une version future à vide). Ce
   qui a changé dans ce texte-là :
     - « COMBIEN DE TEMPS » disait « sauf deux choses » : le départ d'une
       autre personne emporte bien plus (vos commentaires sous ses
       publications, votre avis sur sa fiche, vos demandes et réponses
       échangées avec elle, vos j'aime, enregistrements, vues et
       abonnements, vos partenariats et blocages) — mesuré, puis énuméré ;
     - LA LISTE FERMÉE DE L'EXPORT est écrite UNE fois
       (`EXCLUSIONS_DE_L_EXPORT`, servie à « Vos droits » et à l'écran) :
       elle oubliait l'identité de qui aime, enregistre ou regarde vos
       publications, ce qu'écrit celui qui signale, les signalements de vos
       messages et la décision prise sur un signalement ;
     - LES BORNES de l'export sont aussi en taille, partie par partie
       (`BORNES_DE_L_EXPORT`), et les commentaires reçus y entrent ;
     - L'EXTRAIT D'UN SIGNALEMENT est relevé par Opus sur le contenu, jamais
       écrit par celui qui signale, et l'écran de suppression le dit ;
     - ANTHROPIC : ce qui part vraiment, geste par geste — dont la fiche
       publique d'un artisan, envoyée quand N'IMPORTE QUI fait une recherche
       assistée ;
     - LA COPIE D'INSCRIPTION n'est ni complète ni figée : « notamment », et
       seul le type de compte y est tenu à jour ;
     - LE TÉLÉPHONE garde cinq éléments, pas quatre : la session (et pas un
       simple jeton) et les photos déjà vues, effacées à la déconnexion ;
     - « QUI PEUT S'INSCRIRE » dit la règle de la messagerie : deux
       particuliers ne s'y écrivent pas (décision du 30/10).
   ET UNE SECONDE FOIS, le 31/10 (seconde relecture), toujours avant toute
   publication :
     - LES BORNES comptent la ligne ENTIÈRE, et une pièce de plus de 1 Mo est
       écartée et comptée, au lieu de vider sa partie ;
     - LES RÉPONSES qui suivent les vôtres dans une discussion entrent dans
       l'export (une réponse à une réponse se range sous la racine du fil) ;
     - CE QUE RELÈVE UN SIGNALEMENT (l'auteur et l'extrait du contenu visé)
       n'est plus rendu à celui qui signale : c'était un moyen de lire ce que
       la RLS lui cache. La liste fermée le dit ;
     - « QUI A ENREGISTRÉ VOS PUBLICATIONS » : aucun nombre n'en est montré
       — le texte disait le contraire ;
     - « COMBIEN DE TEMPS » : ses réponses à vos demandes et à vos annonces
       partent aussi ;
     - LE TÉLÉPHONE garde six éléments : les copies temporaires des fichiers
       qu'on envoie, qu'Opus n'efface pas à la déconnexion ;
     - ANTHROPIC reçoit aussi l'identifiant technique du compte des artisans ;
     - deux particuliers « ne peuvent pas y ouvrir de conversation entre
       eux » (la vraie base n'en comptait aucune, relevé du 31/10). */
/* 30/10/2026 — LES COMPTEURS, LES DATES ET L'ORDRE DU FIL (lot S-c du lot
   de sécurité). Ce qui a changé DE FOND :
     - « L'ORDRE DU FIL », SECTION NOUVELLE (`ORDRE_DU_FIL`, servie aussi à
       la ligne « Comment le fil est ordonné ») : par date, sans
       personnalisation, la remise en avant gratuite et ses limites (une fois
       tous les sept jours par publication, trois sur sept jours par
       professionnel), aucun paiement, et la vérité sur les publicités de
       l'essai ;
     - « LES AVIS » : un avis ne se modifie plus, son auteur peut le retirer
       et en écrire un autre (décision du propriétaire du 29/10) ; « écrit
       ou modifié » devient « écrit » ; la date et la note sont tenues par
       Opus ;
     - « CE QUI EST INTERDIT » : gonfler ses compteurs, écrire un faux avis ;
     - LA COLLECTE, LA FINALITÉ ET LA DURÉE de l'historique des remises en
       avant ;
     - « SÉCURITÉ » disait faux (« ne permettrait pas d'y accéder
       davantage ») : elle dit ce que la base tient, et ce qu'une version
       modifiée peut encore lire ;
     - LA MÊME LIMITE QUE LES VERSIONS PRÉCÉDENTES : aucun écran ne fait
       ré-accepter les conditions, et le préavis de quinze jours du règlement
       2019/1150 (art. 3.2) s'appliquerait. Sans effet tant que STATUT vaut
       'essai' ; à organiser avant l'ouverture au public (A-FAIRE). */
/* 28/10/2026 — LA TROISIÈME RELECTURE DU LOT S-b. Le texte du 27/10 a été
   commité (`d281d85`) : celui-ci prend la date du jour suivant. Ce qui a
   changé DE FOND, dans « Bloquer quelqu'un » :
     - « VOUS NE RECEVEZ PLUS AUCUNE NOTIFICATION » avait une exception que
       le texte taisait : une demande d'ouverture de compte professionnel
       arrive à l'administration même de quelqu'un qu'elle a bloqué
       (`tait_les_notifications_bloquees`, essai 51 b, cas E1) — et l'écran
       d'administration le dit. Le texte la nomme ;
     - LA MÊME LIMITE QUE LES VERSIONS PRÉCÉDENTES : aucun écran ne fait
       ré-accepter les conditions, et le préavis de quinze jours du règlement
       2019/1150 (art. 3.2) s'appliquerait. Sans effet tant que STATUT vaut
       'essai' ; à organiser avant l'ouverture au public (A-FAIRE). */
/* 27/10/2026 — LA SECONDE RELECTURE DU LOT S-b. Le texte du 26/10 a été
   commité (`aa95a41`) puis corrigé le lendemain : il prend la date de ce
   commit, pour que deux textes ne portent jamais la même version. Ce qui a
   changé DE FOND, dans « Bloquer quelqu'un » :
     - LES CONVERSATIONS « reviennent quand plus aucun blocage ne vous
       sépare », et non plus « si vous le retirez » : la base regarde les
       deux sens, donc quand l'autre personne vous a bloqué elle aussi,
       retirer le vôtre ne rend rien — et vous ne pouvez pas savoir pourquoi
       (mesuré, essai 51 b, cas F10) ;
     - « ELLE PEUT S'EN APERCEVOIR : vos publications et vos commentaires ne
       lui apparaissent plus », et non plus « vos contenus » : votre fiche,
       votre disponibilité aux urgences, un avis ou une demande déjà reçus
       restent lisibles — le même paragraphe le dit. La première phrase dit
       de même « ses publications et ses commentaires » ;
     - LA MÊME LIMITE QUE LES VERSIONS PRÉCÉDENTES : aucun écran ne fait
       ré-accepter les conditions, et le préavis de quinze jours du règlement
       2019/1150 (art. 3.2) s'appliquerait. Sans effet tant que STATUT vaut
       'essai' ; à organiser avant l'ouverture au public (A-FAIRE). */
/* 26/10/2026 — LES DEMANDES, LE BLOCAGE, LES PARTENARIATS, LES RÉPONSES
   (lot S-b du lot de sécurité). Ce qui a changé DE FOND :
     - « BLOQUER QUELQU'UN » DIT CE QUE FAIT VRAIMENT UN BLOCAGE (décisions
       D2 et Q1 du propriétaire, 25/10) : rien ne disparaît de ce qui
       existait, plus rien de NOUVEAU entre les deux personnes, dans les
       deux sens — et les notifications de la personne qu'on a bloquée se
       taisent, mais un REFUS envoyé par celui qui bloque arrive encore.
       L'ancien texte ne parlait que des contenus et des messages ;
     - « LES AVIS », SECTION NOUVELLE (critique « droit » du cahier, et le
       code de la consommation, L. 111-7-2, qui demande de dire comment les
       avis sont contrôlés) : ce que veut dire « client vérifié », et rien de
       plus ; ce qui n'est pas contrôlé ; et la vérité sur le signalement
       d'un avis — il n'existe pas encore de bouton pour le faire, et le
       texte le dit au lieu de le promettre. Et un avis déjà écrit reste
       lisible par l'artisan qu'il vise, même sous blocage (décision Q2) ;
     - « COMBIEN DE TEMPS » : une demande de partenariat REFUSÉE reste
       enregistrée tant que les deux comptes existent — c'est elle qui
       empêche de la renvoyer en boucle (intérêt légitime) ;
     - LA MÊME LIMITE QUE LES VERSIONS PRÉCÉDENTES : aucun écran ne fait
       ré-accepter les conditions, et le préavis de quinze jours du règlement
       2019/1150 (art. 3.2) s'appliquerait à ce changement, qui touche les
       professionnels (le blocage, les avis). Sans effet tant que STATUT vaut
       'essai' ; à organiser avant l'ouverture au public (A-FAIRE). */
/* 25/10/2026 — LE STOCKAGE ET LE BADGE (lot S-a du lot de sécurité).
   Ce qui a changé DE FOND :
     - LA SUSPENSION DU BADGE (décision D4 du propriétaire) : remplacer sa
       pièce d'existence légale ou son attestation d'assurance alors que le
       badge est accordé le suspend jusqu'à l'examen, y compris pour une
       attestation renouvelée (réponse du propriétaire du 25/10 : « Garder la
       règle »). C'est une décision AUTOMATIQUE qui a un effet — la fiche sort
       des recherches « vérifiés seulement » —, donc elle est dite dans les
       CGU ET parmi les décisions automatiques (critique « droit », constat
       9) ;
     - LA VÉRITÉ SUR CLOUDINARY, dite cinq fois au lieu d'une et écrite UNE
       fois (`CE_QUI_RESTE_EN_LIGNE`) : les vidéos et les musiques y sont
       HÉBERGÉES (elles n'y « transitent » pas), et elles restent en ligne
       après la suppression de la publication comme du compte — la fonction
       `compte` ne touche pas à Cloudinary. « Vos données sont effacées »
       était faux, à l'écran de suppression comme dans les textes ; et les
       photos d'une publication supprimée restent rangées jusqu'à la
       suppression du compte ;
     - Opus ne remplace plus jamais un fichier envoyé (règle de la base) :
       rien à dire au public, c'est une garantie de plus ;
     - LA MÊME LIMITE QUE LES VERSIONS PRÉCÉDENTES : aucun écran ne fait
       ré-accepter les conditions, et le préavis de quinze jours du règlement
       2019/1150 (art. 3.2) s'appliquerait à ce changement qui touche les
       professionnels. Sans effet tant que STATUT vaut 'essai' ; à organiser
       avant l'ouverture au public (A-FAIRE). Un autre texte du même jour
       prend la date du jour suivant : `VERSION` ne s'écrit qu'en
       « AAAA-MM-JJ » (`verifier-legal`), sans lettre. */
/* 24/10/2026 — LA BASE DE POSTES (lot P du module devis, section 50 de
   `schema.sql`). Ce qui a changé DE FOND :
     - la collecte s'allonge : la base de postes d'un artisan — les phrases
       qu'il y range, mot pour mot, leur unité, si la fourniture est comprise
       et s'il s'agit de main-d'œuvre, le prix de référence qu'il fixe et sa
       date, et le devis depuis lequel il a ajouté le poste ;
     - une FINALITÉ nouvelle, et étroite : lui proposer, pendant qu'il
       chiffre, ses phrases et ses prix de référence, et lui signaler un
       écart avec ce prix — exécution du contrat. Une finalité se fixe à la
       PREMIÈRE collecte (`docs/DONNEES-DES-ARTISANS.md`) : rien n'est écrit
       sur une base commune entre artisans, parce qu'un intérêt futur ne
       s'annonce pas pour se couvrir ;
     - L'ENGAGEMENT DE L'ÉDITEUR COUVRE LES PHRASES, pas seulement les prix
       (critique « droit » du cahier du lot P, CD4) : ouvrir la table, c'est
       lire les deux, et un prix de référence est un prix FUTUR, la donnée
       la plus sensible en droit des ententes. La phrase ajoutée à « Vos
       tarifs et vos prix » se pose À CÔTÉ de celle que `verifier-legal`
       tient mot pour mot, jamais au milieu ; l'exception (compter les
       lignes, vérifier la structure) dit « sans lire vos prix ni les
       phrases de votre base de postes », et l'aveu « un engagement, pas une
       impossibilité technique » est écrit une fois, pour les deux ;
     - LA VÉRITÉ SUR L'EFFACEMENT, une fois de plus (CD1, mesuré sur
       PostgreSQL) : la base n'a aucune COLONNE de client, mais une phrase
       est le texte libre de l'artisan, qui peut en nommer un — et elle
       survit à la suppression de la fiche ET du devis, et reste dans
       l'export. Le chemin d'effacement que donne `CE_QUI_RESTE_D_UN_CLIENT`
       était donc incomplet sans le dire ; il le dit — et il dit aussi
       qu'une phrase reprise dans le devis d'un AUTRE client y reste ;
     - « Les clients que vous enregistrez » nomme la base de postes dans ses
       deux branches : une phrase qui nomme un client est une donnée sur un
       tiers, dans le même rôle que le carnet et les devis ;
     - « Combien de temps » et « Vos droits » la nomment : elle part avec le
       compte, supprimer un devis ne la vide pas, et elle se corrige dans
       « Ma base de postes ».

   LA RELECTURE « TEXTES » DU MÊME JOUR (TEXTES3, 4, 6, 7) a récrit quatre
   passages de ce texte APRÈS qu'il a été commité une première fois
   (`92c3804`), sous la même date : `VERSION` ne s'écrit qu'en
   « AAAA-MM-JJ » (`verifier-legal`), et le lot P n'est appliqué à aucune
   base — personne n'a pu accepter la première écriture. SI LE COMMIT DE CES
   CORRECTIONS SE FAIT UN AUTRE JOUR, `VERSION` PREND LA DATE DE CE COMMIT :
   deux textes ne doivent jamais porter la même version.

   CE QUI N'EST PAS ÉCRIT, ET POURQUOI : aucune durée propre à la base
   (elle suit le compte) ; aucune mise en commun des postes entre artisans
   (elle demanderait une case à part, non cochée, et ce qui a été rangé
   sous cette version n'y entrerait que par ce geste — cahier du lot P,
   C10) ; aucune clause de sous-traitance (l'acte de l'article 28.3
   n'existe pas — et il devra couvrir la base de postes) ; et nulle part
   « aucune donnée de client » : une phrase peut en nommer un, et l'écran
   le signale au moment de l'ajouter.

   LA MÊME LIMITE QUE LES 19, 20 ET 22/10 : aucun écran ne fait
   ré-accepter un compte existant (`docs/A-FAIRE.md`, « Après le lot T »).
   S'y ajoute, si Opus est un service d'intermédiation en ligne — c'est
   probable, il met des particuliers en relation avec des artisans —, un
   préavis d'au moins quinze jours, sur un support durable, pour changer
   des conditions déjà acceptées (règlement 2019/1150, art. 3.2 ; analyse
   de `docs/DONNEES-DES-ARTISANS.md`, pas un avis d'avocat). Sans effet
   tant que `STATUT` vaut « essai » ; à redire AVANT la remise du compte
   du frère du propriétaire, qui acceptera alors lui-même ses
   conditions. */
/* 22/10/2026 — LE CHIFFRAGE D'UN DEVIS (lot 1 du module devis, section 49
   de `schema.sql`). Ce qui a changé DE FOND :
     - la collecte s'allonge : les devis en préparation d'un artisan — leur
       objet, le lieu et le délai des travaux, une retenue de garantie,
       leurs lignes, leurs prix et leurs totaux, le client du carnet auquel
       ils se rattachent, la demande ou l'urgence d'où ils viennent ;
     - ces devis portent souvent l'ADRESSE DES TRAVAUX, c'est-à-dire le
       domicile d'une personne qui n'a pas de compte : ils entrent dans
       « Les clients que vous enregistrez », avec les mêmes rôles (l'artisan
       responsable, Opus sous-traitant) et les mêmes garanties ;
     - LA VÉRITÉ SUR L'EFFACEMENT, dans les deux sens (critique « droit » du
       cahier, I5 et I6) : supprimer la fiche d'un client NE supprime PAS
       ses devis — la v1 du cahier écrivait « sans son nom », qui faisait
       croire à une anonymisation qui n'a pas lieu ; et ce qu'un particulier
       a écrit dans une demande, et qu'un artisan a repris dans un devis ou
       dans son carnet, SURVIT à la suppression du compte du particulier —
       c'est voulu (un devis ne perd pas son objet), et c'était déjà vrai du
       carnet depuis la section 41. Le texte le dit, et dit à qui
       s'adresser ;
     - « à trois exceptions près » est retiré : une énumération qui annonce
       son nombre se trompe le jour où elle s'allonge, et elle venait de
       s'allonger.

   CE QUI N'EST PAS ÉCRIT, ET POURQUOI : aucune durée de conservation d'un
   devis (la purge à un an est une décision du 17/10, son MÉCANISME est au
   lot 4 — promettre une durée qu'aucun code ne tient serait faux) ; aucune
   clause de sous-traitance (l'acte de l'article 28.3 n'existe pas).

   LA MÊME LIMITE QUE LES 19 ET 20/10 : aucun écran ne fait ré-accepter un
   compte existant. Elle doit être construite avant que `STATUT` quitte
   « essai » (`docs/A-FAIRE.md`, « Après le lot T »). */
/* 20/10/2026 — LE N° DE TVA QUE L'ANNUAIRE NE PUBLIE PAS (section 48 de
   `schema.sql`). Ce qui a changé DE FOND :
     - un DESTINATAIRE nouveau : VIES, le service de la Commission
       européenne, reçoit le numéro de TVA que l'artisan écrit — ce numéro
       seul, depuis les serveurs d'Opus ;
     - la collecte s'allonge : ce numéro, et la date à laquelle VIES l'a
       reconnu. Pour un entrepreneur individuel, il désigne une personne ;
     - une DÉCISION AUTOMATIQUE de plus, et c'est une règle d'Opus, pas
       « la réponse de l'administration » : un numéro que VIES ne reconnaît
       pas ne s'imprime pas, et un devis à un particulier en dépendra. Aucune
       révision par un humain n'existe encore pour elle, et le texte le DIT
       (`docs/A-FAIRE.md` : à ouvrir avant la mise en ligne publique) ;
     - une base légale de plus (le contrôle), et deux compteurs sous
       empreinte, dont la durée se dit comme celle du SIRET.

   LA MÊME LIMITE QUE LE 19/10, et elle se dit encore : aucun écran ne fait
   ré-accepter un compte existant. Ce qui rend ce lot honnête quand même :
   le numéro ne part à VIES que par un geste explicite, « Faire contrôler
   par VIES », avec la phrase « Seul ce numéro est envoyé à VIES » sous les
   yeux. */
/* 19/10/2026 — LES TARIFS RÉUNIS (lot T, section 47 de `schema.sql`). Ce
   qui a changé DE FOND :
     - des tarifs peuvent devenir LISIBLES, au choix de l'artisan, par les
       PARTICULIERS qui ont un compte Opus, et par eux seuls — ni par les
       autres artisans, ni par l'espace d'administration (réponse du
       propriétaire du 19/10/2026) ; la base DATE ce geste (`affiche_le`) ;
     - répondre aux urgences demande de les afficher (réponse du 19/10) ;
     - LA LIMITE EST DITE, dans le texte opposable lui-même : Opus ne vérifie
       pas l'identité des particuliers, et un artisan qui ouvre un second
       compte, en particulier, lit ce qu'un particulier lit. Une barrière,
       pas un verrou ;
     - l'engagement de l'éditeur de ne pas consulter les prix porte sur ceux
       que l'artisan N'AFFICHE PAS — les autres, tout particulier connecté
       les lit déjà ;
     - la majoration de nuit et de week-end est dite pour ce qu'elle sert :
       l'estimation des urgences, aucun devis ;
     - la collecte s'allonge : taux horaire et son décompte, majoration,
       prix du devis ; et la disponibilité aux urgences (métier, rayon,
       délai), lisible de tous depuis le premier jour et dite nulle part.

   LA LIMITE DE CE CHANGEMENT, et elle se dit : AUCUN écran ne fait
   ré-accepter un compte existant. Mesuré le 19/10/2026 : 11 comptes sur 15
   n'ont aucune version enregistrée, aucun n'a accepté celle du 18/10. Ce
   qui rend ce lot honnête quand même : la seule publicité nouvelle passe
   par un geste explicite, l'interrupteur « Afficher mes tarifs sur ma
   fiche », avec la phrase sous les yeux, et la base date ce geste. Le
   mécanisme de ré-acceptation est à construire avant que `STATUT` quitte
   `'essai'` (docs/A-FAIRE.md).

   L'AVIS D'UN AVOCAT sur des tarifs affichés dans un petit marché est un
   simple RAPPEL (réponse du 19/10) : il vit dans `docs/A-FAIRE.md`, pas
   ici, et aucun contrôle n'en fait une condition. */
/* 18/10/2026 — « Mon entreprise » pour les devis (lot 0a, section 46 de
   `schema.sql`). Ce qui a changé DE FOND : ce qui est collecté pour les
   devis (immatriculation, assurances et attestations, médiateur,
   garanties, conditions, frais de déplacement) ; la SOURCE du n° de TVA,
   qui n'est pas le répertoire Sirene mais la liste de la DGFiP ; la
   finalité de l'attestation d'assurance, qui accompagne désormais les
   devis ; et un ENGAGEMENT nouveau de l'éditeur, opposable : il ne
   consulte pas les tarifs et les prix qu'un artisan enregistre pour ses
   devis (réponse du propriétaire, 18/10/2026). Un engagement de plus est un
   changement de fond : une acceptation ancienne ne le couvre pas.

   LA VERSION D'AVANT, et pourquoi elle est gardée en mémoire ci-dessous :
   le 15/10, le SIRET devenait la condition de l'inscription pro. */
/* 15/10/2026 — le SIRET devient la condition de l'inscription
   professionnelle (section 45 de `schema.sql`). Ce qui a changé DE FOND :
   qui peut ouvrir un compte pro, la décision automatique et la façon de la
   faire revoir, l'usurpation d'une entreprise, ce qui est collecté (le
   SIRET, ce que le répertoire Sirene en dit, une empreinte d'adresse IP), à
   qui le numéro est envoyé, et la phrase FAUSSE sur les journaux techniques
   (« six mois, comme la loi l'impose » : l'offre gratuite de Supabase les
   garde un jour). Une nouvelle version, parce que ces textes ont changé
   d'engagement — pas seulement de forme.

   CE QUI NE S'Y TROUVE PAS, et c'est voulu : aucune mention publique
   « SIRET actif » ou « entreprise vérifiée » sur les fiches. Un SIRET est
   public ; une mention obtenue en trente secondes avec le numéro d'un autre
   serait un outil d'hameçonnage. Le plan du lot l'a écartée, et les textes
   ne doivent pas décrire ce qui n'existe pas. */

/**
 * OÙ EN EST LE PROJET, JURIDIQUEMENT.
 *
 * Ce n'est pas un détail de présentation : ce que la loi exige d'afficher
 * dépend entièrement de ce champ. Écrire des mentions de société quand on
 * n'en a pas est aussi faux que de n'en écrire aucune.
 *
 *   'essai'      — l'application n'est PAS ouverte au public. Elle tourne sur
 *                  le téléphone du propriétaire, ou auprès de quelques
 *                  testeurs invités (TestFlight interne, canal fermé Google
 *                  Play). Il n'y a alors rien à publier : les mentions
 *                  légales s'adressent au public, et il n'y a pas de public.
 *                  C'est l'état actuel.
 *
 *   'particulier'— publiée, mais à titre NON PROFESSIONNEL : aucune recette,
 *                  aucune intention commerciale. La loi (LCEN, article 6-III-2)
 *                  permet alors de ne pas exposer son nom ni son adresse au
 *                  public, À CONDITION de les avoir communiqués à
 *                  l'hébergeur. Les mentions ne nomment que l'hébergeur.
 *
 *   'micro'      — micro-entrepreneur. Nom, SIRET et adresse deviennent
 *                  obligatoires et publics. Pas de forme juridique ni de
 *                  capital : une entreprise individuelle n'en a pas.
 *
 *   'societe'    — SAS, SARL… Tout devient obligatoire, capital et directeur
 *                  de la publication compris.
 *
 * ⚠️  LE PASSAGE DE 'essai' À AUTRE CHOSE N'EST PAS AUTOMATIQUE.
 * Dès qu'Opus est ouverte au public ET qu'elle peut rapporter de l'argent
 * (annonces de fournisseurs, publicité, abonnement), l'activité devient
 * professionnelle : 'particulier' ne suffit plus, il faut un SIRET.
 */
export const STATUT = 'essai';

/**
 * L'EFFACEMENT CHEZ CLOUDINARY — un drapeau HUMAIN, sur le modèle de
 * `contratSousTraitance` (lot S-a, 25/10/2026).
 *
 * Les vidéos et les musiques publiées sont hébergées par Cloudinary, et RIEN
 * ne les y retire : ni la suppression d'une publication, ni celle d'un compte
 * (la fonction Edge `compte` ne connaît que les espaces de Supabase). Les
 * textes le disent (`CE_QUI_RESTE_EN_LIGNE`). Ce drapeau passe à `true` le
 * jour où l'effacement est construit ET éprouvé — et `verifier-legal` refuse
 * qu'Opus quitte `'essai'` tant qu'il vaut `false` : on n'ouvre pas au public
 * une application qui ne sait pas effacer ce qu'elle publie.
 */
export const EFFACEMENT_CLOUDINARY = false;

/**
 * LA RELECTURE DES MENTIONS DES DEVIS PAR UN JURISTE — trois drapeaux
 * HUMAINS, sur le modèle d'`EFFACEMENT_CLOUDINARY` (étape 2c-2, cahier §5.5,
 * 30/11/2026).
 *
 * Pourquoi c'est ici, et pourquoi trois. Les textes de droit qu'un devis
 * imprime (`src/data/mentions-devis.js`), la liste des mentions d'un devis
 * et la grille « pour qui » (`scripts/donnees/`) sont comparés
 * par `verifier-mentions` à leurs sources, mot pour mot. Mais AUCUN
 * PROGRAMME NE PEUT SAVOIR SI UNE LISTE DE MENTIONS LÉGALES EST COMPLÈTE, ni
 * si une phrase écrite par Opus dit bien ce que la loi veut : seul un juriste
 * le peut. Ces trois valeurs sont l'endroit où sa relecture s'écrit :
 *
 *   - `MENTIONS_RELUES_PAR` : son RÔLE, et rien d'autre (aucun nom de
 *     personne dans le dépôt) : `'avocat'` ou `'juriste'` ;
 *   - `MENTIONS_RELUES_LE` : le jour de la relecture, `'AAAA-MM-JJ'` ;
 *   - `MENTIONS_RELUES_EMPREINTE` : l'empreinte (SHA-256) de ce qu'il a relu,
 *     telle que `npm run verifier-legal` l'affiche. Si UN SEUL caractère de
 *     ces textes change ensuite — un mot, une espace insécable —, l'empreinte
 *     ne correspond plus et le contrôle rougit : une relecture ancienne ne
 *     couvre jamais un texte nouveau.
 *
 * Les trois sont vides aujourd'hui : personne n'a encore relu. Tant qu'Opus
 * est en `'essai'`, c'est permis ; `verifier-legal` refuse qu'Opus quitte
 * `'essai'` tant qu'elles ne sont pas remplies, et refuse, dès maintenant,
 * qu'on en remplisse une sans les deux autres.
 */
export const MENTIONS_RELUES_PAR = null;
export const MENTIONS_RELUES_LE = null;
export const MENTIONS_RELUES_EMPREINTE = null;


/**
 * LE DOMAINE D'OPUS — et pourquoi il est écrit ici.
 *
 * `opus-project.com`, enregistré chez IONOS le 27/01/2025 au nom du
 * propriétaire. Vérifié au registre du `.com` le 12/10/2026, et ses serveurs
 * de noms sont bien ceux d'IONOS.
 *
 * Il est nommé ici pour une raison précise, et c'est une cicatrice : jusqu'au
 * 12/10/2026, `EDITEUR.email` valait `contact@opus-project.fr` — un domaine
 * qui appartient à **ÉLECTRICITÉ DE FRANCE**, enregistré en 2008 et géré par
 * un prestataire de surveillance de marques. L'adresse était affichée à onze
 * endroits des textes légaux, dont « nous répondons sous un mois », et
 * `verifier-legal` la laissait passer parce qu'elle contenait un `@`.
 *
 * `npm run verifier-legal` exige désormais qu'une adresse de contact soit SUR
 * ce domaine. Contrairement à « est-elle relevée », ça se vérifie
 * mécaniquement — et ça aurait attrapé l'adresse d'EDF tout seul.
 */
export const DOMAINE = 'opus-project.com';

/**
 * À remplir selon le STATUT ci-dessus. Les valeurs nulles font apparaître
 * l'avertissement dans l'application.
 */
export const EDITEUR = {
  // Statuts 'particulier', 'micro' et 'societe'
  denomination: null,      // « Dylan Montmeza » ou « Opus SAS »
  // Statut 'societe' seulement
  formeJuridique: null,    // ex. « SAS au capital de 1 000 € »
  directeurPublication: null,
  // Statuts 'micro' et 'societe'
  siren: null,             // SIREN (9 chiffres) ou SIRET (14)
  adresse: null,
  /**
   * L'ADRESSE DE CONTACT — et pourquoi elle est VIDE.
   *
   * Elle valait `contact@opus-project.fr` jusqu'au 12/10/2026. Ce domaine
   * appartient à **ÉLECTRICITÉ DE FRANCE** : vérifié au registre du .fr,
   * enregistré en 2008, géré par un prestataire de protection de marques.
   * Personne n'aurait jamais relevé cette boîte, et personne n'aurait PU.
   *
   * Or cette adresse était affichée à ONZE endroits des textes légaux, dont
   * « Opposition et limitation : écrivez à … Nous répondons sous un mois. »
   * Une promesse de réponse sur une adresse injoignable, c'est le défaut que
   * ce projet traque depuis le 01/10 — sauf qu'ici elle est écrite dans un
   * document qui engage.
   *
   * Le propriétaire a un nom de domaine (`opus-project.com`, voir `DOMAINE`)
   * et une marque déposée, mais **aucune boîte aux lettres créée**. Tant
   * qu'elle n'existe pas, le champ est `null` et les textes le DISENT, au
   * lieu d'afficher une adresse morte.
   *
   * Mesuré le 12/10/2026, et c'est une bonne nouvelle : le domaine porte
   * déjà les serveurs de courrier d'IONOS (`mx00.ionos.fr`,
   * `mx01.ionos.fr`). Il n'y a donc RIEN à configurer techniquement — créer
   * la boîte dans l'espace client IONOS suffit, et l'adresse fonctionnera
   * aussitôt. Il reste à l'écrire ici, et à cocher `emailReleve`.
   */
  email: null,
  /**
   * Et le drapeau qui va avec, sur le modèle d'`identiteRemiseALHebergeur` :
   * une adresse écrite ici est PUBLIÉE. Elle doit donc exister ET être
   * relevée, et ça, seul un humain le sait. `npm run verifier-legal` refuse
   * une adresse posée sans que ce drapeau soit coché.
   */
  emailReleve: false,
  /**
   * Statut 'particulier' : la loi ne dispense d'afficher son identité que si
   * on l'a REMISE à l'hébergeur. Tant que ce n'est pas fait, la dispense ne
   * s'applique pas — d'où ce drapeau, qu'on ne coche qu'une fois la chose
   * faite (Supabase → Support, ou les informations de facturation du compte).
   */
  identiteRemiseALHebergeur: false,
  /**
   * LE CONTRAT DE SOUS-TRAITANCE DU CARNET DE CLIENTS (art. 28 du RGPD).
   *
   * À passer à `true` UNIQUEMENT quand l'acte juridique existe vraiment et
   * qu'il est opposable : les huit obligations de l'article 28.3 écrites,
   * accessibles à l'artisan, et acceptées par lui.
   *
   * POURQUOI UN DRAPEAU ET PAS UNE PHRASE DANS LE TEXTE. Le premier jet de
   * ce garde-fou vérifiait que les mots « contrat de sous-traitance »
   * figuraient quelque part. Il est passé au VERT aussitôt — parce que le
   * texte que je venais d'écrire les contenait. Un contrôle satisfait par
   * sa propre documentation ne garde rien, et c'est le défaut que ce projet
   * traque depuis `verifier-montage`. Une phrase n'est pas un contrat ;
   * seul un humain sait si l'acte existe, et ce drapeau est l'endroit où il
   * le dit.
   */
  contratSousTraitance: false,
  hebergeur: {
    nom: 'Supabase Inc.',
    adresse: '970 Toa Payoh North, #07-04, Singapour 318992',
    site: 'https://supabase.com',
    /**
     * Relevé directement dans le projet Supabase : `eu-west-2`, c'est-à-dire
     * LONDRES.
     *
     * ⚠️  Londres n'est plus dans l'Union européenne. Les données y sont
     * transférées au titre de la décision d'adéquation de la Commission
     * européenne concernant le Royaume-Uni — transfert donc autorisé, sans
     * formalité supplémentaire, mais cette décision est renouvelée
     * périodiquement : à revérifier avant l'ouverture au public.
     *
     * Le plus simple resterait d'héberger DANS l'Union (Supabase propose
     * Paris, `eu-west-3`, et Francfort, `eu-central-1`). Changer de région
     * impose de recréer le projet et de tout transférer : c'est aujourd'hui,
     * avec presque aucune donnée, que ça coûte le moins cher.
     */
    region: 'eu-west-2 (Londres, Royaume-Uni)',
  },
  /**
   * LE SECOND HÉBERGEUR (lot S-a, relecture « textes ») : les vidéos et les
   * musiques publiées sont HÉBERGÉES par Cloudinary — ce sont des contenus
   * publics, et la LCEN (art. 6-III) demande de nommer leur hébergeur avec
   * son adresse. Le pays se lit dans la console Cloudinary du propriétaire,
   * l'adresse dans les conditions de Cloudinary : ni l'un ni l'autre ne se
   * devine. Tant qu'ils valent `null`, les textes affichent « [à compléter] »,
   * et `verifier-legal` refuse qu'Opus quitte `'essai'`.
   */
  hebergeurVideos: {
    nom: 'Cloudinary',
    adresse: null,
    site: 'https://cloudinary.com',
    pays: null,
  },
};

/** Le pays où Cloudinary range les vidéos (voir `EDITEUR.hebergeurVideos`). */
export const PAYS_CLOUDINARY = EDITEUR.hebergeurVideos.pays;

/**
 * Ce que chaque statut exige RÉELLEMENT. Une seule table, pour que la
 * question « qu'est-ce qui me manque ? » ait une réponse unique.
 */
const EXIGENCES = {
  essai: [],
  particulier: [
    ['hebergeur.region', 'la région d’hébergement Supabase'],
    ['hebergeurVideos.adresse', 'l’adresse de Cloudinary, qui héberge les vidéos'],
    ['hebergeurVideos.pays', 'le pays où Cloudinary range les vidéos (console Cloudinary)'],
    ['identiteRemiseALHebergeur',
      'la confirmation que votre identité a été communiquée à l’hébergeur '
      + '(sans elle, la dispense d’anonymat ne s’applique pas)'],
  ],
  micro: [
    ['denomination', 'votre nom et prénom'],
    ['siren', 'votre numéro SIRET'],
    ['adresse', 'l’adresse de l’entreprise'],
    ['hebergeur.region', 'la région d’hébergement Supabase'],
    ['hebergeurVideos.adresse', 'l’adresse de Cloudinary, qui héberge les vidéos'],
    ['hebergeurVideos.pays', 'le pays où Cloudinary range les vidéos (console Cloudinary)'],
  ],
  societe: [
    ['denomination', 'la dénomination sociale'],
    ['formeJuridique', 'la forme juridique et le capital'],
    ['siren', 'le numéro SIREN ou SIRET'],
    ['adresse', 'l’adresse du siège'],
    ['directeurPublication', 'le directeur de la publication'],
    ['hebergeur.region', 'la région d’hébergement Supabase'],
    ['hebergeurVideos.adresse', 'l’adresse de Cloudinary, qui héberge les vidéos'],
    ['hebergeurVideos.pays', 'le pays où Cloudinary range les vidéos (console Cloudinary)'],
  ],
};

function valeurDe(chemin) {
  return chemin.split('.').reduce((o, cle) => (o ? o[cle] : null), EDITEUR);
}

/** Ce qui manque POUR LE STATUT ACTUEL, et rien d'autre. */
export function manquesEditeur() {
  return (EXIGENCES[STATUT] || EXIGENCES.societe)
    .filter(([chemin]) => !valeurDe(chemin))
    .map(([, libelle]) => libelle);
}

export function editeurComplet() {
  return manquesEditeur().length === 0;
}

/**
 * Le rappel affiché en tête des textes, même quand rien ne manque.
 *
 * En statut 'essai', rien ne manque — et c'est justement là qu'un mot
 * d'avertissement est le plus utile : tout est en ordre POUR UN ESSAI, et
 * seulement pour un essai. Sans cette phrase, on croirait le sujet réglé.
 */
export function rappelStatut() {
  if (STATUT === 'essai') {
    return 'Application en essai — non ouverte au public. Avant la première '
      + 'mise en ligne sur l’App Store ou Google Play, changez STATUT dans '
      + 'src/data/legal.js : la loi exigera alors votre identité, et un SIRET '
      + 'dès que l’application pourra rapporter de l’argent.';
  }
  if (STATUT === 'particulier') {
    return 'Publication à titre non professionnel. Cette dispense tombe dès '
      + 'qu’Opus rapporte de l’argent — annonce de fournisseur, publicité, '
      + 'abonnement : il faut alors un SIRET et le statut « micro ».';
  }
  return null;
}

const ou = (valeur, defaut) => valeur || defaut;

/* ------------------------------------------------------------------ */
/*  L'ADRESSE DE CONTACT — ou la VÉRITÉ à sa place                     */
/*                                                                     */
/*  Le 12/10/2026, onze textes légaux affichaient une adresse sur un    */
/*  domaine appartenant à ÉLECTRICITÉ DE FRANCE. Aucun de ces onze      */
/*  endroits n'avait prévu qu'elle puisse manquer — alors que les       */
/*  autres champs de l'éditeur passent tous par `ou()` depuis le        */
/*  premier jour.                                                      */
/*                                                                     */
/*  D'où ces deux fonctions, et la règle qu'elles tiennent :           */
/*                                                                     */
/*    UN TEXTE LÉGAL N'AFFICHE JAMAIS « null », et il ne promet        */
/*    jamais une réponse à une adresse qui n'existe pas.               */
/*                                                                     */
/*  `npm run verifier-legal` relit les textes ENGENDRÉS et refuse d'y  */
/*  trouver « null » ou « undefined ».                                 */
/* ------------------------------------------------------------------ */

/** La ligne « Contact : … » des mentions légales. */
function ligneContact() {
  if (EDITEUR.email) return `Contact : ${EDITEUR.email}`;
  if (STATUT === 'essai') {
    return 'Contact : aucune adresse n’est publiée pour le moment — Opus '
      + 'n’est pas ouverte au public. Elle le sera avant la première mise en '
      + 'ligne, en même temps que l’identité de l’éditeur.';
  }
  return 'Contact : [à compléter : adresse de contact]';
}

/**
 * Une phrase qui dit « écrivez à telle adresse ».
 *
 * Quand l'adresse manque, on ne laisse PAS un trou : on dit où aller à la
 * place. Et il y a presque toujours un chemin DANS l'application — c'est
 * d'ailleurs le meilleur, puisqu'il ne dépend d'aucune boîte aux lettres.
 *
 * @param avec  (adresse) => la phrase quand l'adresse existe
 * @param sans  la phrase quand elle manque. Elle doit rester VRAIE : si
 *              aucun chemin n'existe, elle le dit plutôt que de l'inventer.
 */
function parEcrit(avec, sans) {
  return EDITEUR.email ? avec(EDITEUR.email) : sans;
}

/**
 * « Pour toute question sur vos données : … » — à trois endroits de la
 * politique de confidentialité, un par statut.
 *
 * Sans adresse, on ne se contente pas de retirer la phrase : on rappelle que
 * l'essentiel des droits s'exerce DANS l'application, sans écrire à personne.
 * C'est vrai depuis le 21/09 — l'export, la rectification et la suppression
 * de compte sont trois boutons — et c'est même mieux qu'une adresse.
 */
function questionDonnees() {
  return parEcrit(
    (adresse) => `Pour toute question sur vos données : ${adresse}.`,
    'Vos droits d’accès, de rectification et d’effacement s’exercent '
      + 'directement dans l’application : Profil → Confidentialité et '
      + 'sécurité — l’effacement, avec les exceptions que « Combien de temps » '
      + 'énumère, dont les vidéos et les musiques hébergées par Cloudinary. '
      + 'Aucune adresse de contact n’est encore publiée pour le reste.',
  );
}

/**
 * CE QUI RESTE EN LIGNE APRÈS UNE SUPPRESSION — écrit UNE fois (lot S-a).
 *
 * La phrase vit ici parce qu'elle est dite à TROIS endroits : les CGU
 * (« Fermer son compte »), la politique (« Combien de temps ») et l'écran
 * de suppression de compte, qui l'IMPORTE au lieu de la recopier. Avant ce
 * jour, les trois disaient « vos données sont effacées », et c'était faux.
 *
 * `parEcrit()`, jamais `ligneContact()` : sans adresse publiée, la phrase dit
 * qu'aucun moyen n'existe encore, au lieu de glisser « Contact : … » au
 * milieu d'une phrase et de laisser croire qu'il y en a un.
 */
export const CE_QUI_RESTE_EN_LIGNE = 'Les vidéos et les musiques de vos publications sont, '
  + 'pour la plupart, hébergées par Cloudinary, et elles restent en ligne, à leur adresse, '
  + 'après la suppression de la publication comme après celle de votre compte : c’est à '
  + 'corriger. '
  + parEcrit(
    (adresse) => `Pour en obtenir l’effacement, écrivez à ${adresse}.`,
    'Aucune adresse de contact n’est encore publiée : cet effacement ne peut pas encore '
      + 'être demandé. C’est à corriger avant toute ouverture au public.',
  );

/**
 * CE QUI EST GARDÉ QUAND ON SUPPRIME SON COMPTE (lot S-a, relecture
 * « textes ») : l'écran de suppression affirmait « Rien n'est récupérable
 * ensuite, par personne », et taisait les exceptions que « Combien de
 * temps » énumère. Une phrase, servie à l'écran et aux CGU, qui renvoie à la
 * liste complète au lieu de la recopier.
 */
export const CE_QUI_EST_GARDE = 'Certaines choses sont gardées, et « Combien de temps », dans '
  + 'la politique de confidentialité, les énumère : les avis et commentaires laissés chez '
  + 'd’autres, sans votre nom ; les signalements, sans le nom de qui les a déposés — et, '
  + 'pour ceux qui visaient un de vos contenus, le court extrait qu’Opus en avait relevé et '
  + 'l’identifiant technique de votre compte ; les '
  + 'décisions de l’administration '
  + 'qui vous concernent ; et ce qu’un artisan a repris de vos demandes dans son carnet ou '
  + 'dans ses devis, validés compris.';

/**
 * CE QUE « RÉCUPÉRER MES DONNÉES » NE REND PAS — une liste FERMÉE, chaque
 * fois avec sa raison, écrite UNE fois (lot S-d, relecture du 30/10 :
 * « Vos droits », « Ce que d'autres écrivent sur vous » et l'écran en
 * donnaient trois listes différentes, et toutes en oubliaient). Elle suit,
 * point pour point, la liste de la section 42 de `schema.sql` ; changer
 * l'une se fait avec l'autre. Servie à « Vos droits » et à l'écran de
 * Confidentialité, qui l'IMPORTE.
 */
export const EXCLUSIONS_DE_L_EXPORT = 'Ce qui n’y figure pas forme une liste fermée, chaque fois '
  + 'pour une raison : l’identité de qui vous suit, et de qui a aimé ou regardé vos '
  + 'publications — vous en voyez le nombre, jamais les noms, comme tout le monde ; '
  + 'l’identité de qui a enregistré vos publications — personne ne la voit, et aucun nombre '
  + 'n’en est montré ; l’identité de qui vous a bloqué, et le fait même de l’être — c’est le '
  + 'choix de cette personne ; l’identité de qui a signalé un de vos contenus et ce qu’il a '
  + 'écrit, ainsi que les signalements de vos messages — dans une conversation à deux, les '
  + 'rendre dirait qui les a déposés ; pour un signalement que vous déposez, ce qu’Opus '
  + 'relève du contenu visé — son auteur et un extrait —, que vous n’avez pas forcément le '
  + 'droit de lire : vous avez ce que vous avez écrit ; l’identité de l’administrateur qui a décidé, et la note qu’il écrit en traitant '
  + 'un signalement — c’est le travail de modération d’Opus, pas une donnée sur vous, et vous '
  + 'avez l’état du signalement et sa date ; vos fichiers eux-mêmes, que le fichier rend par '
  + 'leur adresse pour rester lisible — sauf un fichier qui ne sert plus (une attestation, un '
  + 'certificat, un logo — retiré d’une fiche, remplacé, ou envoyé sans être enregistré), qui '
  + 'n’est rendu ni par son contenu ni par son adresse, mais reste '
  + 'dans votre espace privé jusqu’à la suppression de votre compte ; le document d’un devis validé qui n’a pas encore '
  + 'été rangé, dont l’emplacement n’est rendu qu’une fois rangé ; et ce qu’un artisan tient sur vous dans son carnet ou '
  + 'ses devis, qui relève de lui : c’est à lui de vous le rendre.';

/**
 * LES BORNES DE L'EXPORT (lot S-d, 53.7 de `schema.sql`) : ce que d'AUTRES
 * remplissent est borné en nombre ET en taille, partie par partie — sans
 * quoi un tiers faisait échouer l'export d'un autre. Les chiffres sont ceux
 * de la base ; `verifier-lectures` compare les deux (le nombre, le plus
 * petit et le plus grand budget, la pièce écartée).
 */
export const BORNES_DE_L_EXPORT = 'Ce que d’autres personnes y ont écrit pour vous — messages, '
  + 'commentaires, réponses à vos demandes et à vos annonces, avis, signalements, demandes '
  + 'reçues — et vos notifications s’y limitent, partie par partie, aux 5 000 plus récents et '
  + 'à une taille de 2 à 10 Mo, dont une seule pièce de plus de 1 Mo est écartée ; le fichier '
  + 'dit, pour chaque partie, combien il y en a en tout, combien il en rend et combien il en '
  + 'a écarté.';

/**
 * CE QUE SUPPRIMER UNE PUBLICATION NE RETIRE PAS (lot S-a, relecture
 * « textes ») : l'écran disait « Supprimer définitivement ? » sans rien dire
 * des fichiers, ni du portfolio — une publication « Les deux » y garde son
 * média, affiché sur la fiche publique. Une phrase, pour l'écran de
 * suppression ; la clause de propriété intellectuelle dit la même chose.
 */
export const CE_QUE_LA_SUPPRESSION_GARDE = 'Ses photos et ses vidéos restent en ligne, à '
  + 'leur adresse ; si vous l’aviez aussi mise dans votre portfolio, elle y reste jusqu’à '
  + 'ce que vous l’en retiriez.';

/**
 * L'ORDRE DU FIL — écrit UNE fois (lot S-c, 30/10/2026).
 *
 * Servi à la CGU (« L'ordre du fil ») ET déplié sur place par la ligne
 * « Comment le fil est ordonné », dans la feuille de la loupe et sur la ligne
 * « Filtre : … » du fil — la page des résultats quand une recherche est
 * posée (critique « textes » du cahier, constat 7). `verifier-remontee`
 * exige que les deux montrent CETTE constante, et la compare MOT POUR MOT à
 * une forme écrite dans le contrôle : la changer est une décision (qui touche
 * le contrôle, ce fichier et `VERSION`), pas une retouche.
 *
 * Ce qu'il dit est vrai de `fil_filtre()` (section 33.1 de `schema.sql`) :
 * l'ordre `coalesce(remonte_le, created_at) desc` ; les publicités écartées
 * par le fil des vidéos et par chaque réglage de la loupe, gardées par
 * « Abonnements » ; la règle de `remonter_publication()` (section 52.9) ;
 * aucun paiement. Il donne les RAISONS de l'ordre — le règlement
 * 2019/1150 les demande avec les paramètres (constat 6) —, sans numéro
 * d'article.
 *
 * Ce qu'il NE promet PAS : une place « en tête » qui durerait, une gratuité
 * perpétuelle, que les publicités sont payées. La phrase « exemples placés
 * par l'éditeur pendant l'essai » est vraie des deux publicités de
 * démonstration de la vraie base, auxquelles le propriétaire a décidé de ne
 * pas toucher pour l'instant (29/10) ; elle se retire avec elles.
 */
export const ORDRE_DU_FIL = 'Le fil montre les publications des professionnels de la plus '
  + 'récente à la plus ancienne. Il n’est pas personnalisé : l’onglet « Tout » montre le même '
  + 'fil à tout le monde, sauf les publications des personnes que vous avez bloquées ou qui '
  + 'vous ont bloqué, et celles que vous avez masquées ; rien n’y est '
  + 'classé selon les « j’aime », les vues, le nombre d’abonnés ou la note. L’ordre par date ne '
  + 'favorise ni les comptes les plus suivis, ni ceux qui paieraient : c’est ce qui laisse sa '
  + 'chance à un professionnel qui vient d’arriver. Les réglages de la loupe — métier, '
  + 'secteur, note, professionnels vérifiés —, l’onglet « Abonnements » et le fil des vidéos '
  + 'retirent ce qui ne leur répond pas ; ils ne changent pas l’ordre. Un professionnel peut '
  + 'remettre en avant l’une de ses publications, gratuitement : elle reprend sa place parmi '
  + 'les plus récentes, à la date de cette remise en avant, puis redescend à mesure que '
  + 'd’autres arrivent. Elle garde sa date de publication, ses « j’aime » et ses commentaires, '
  + 'et porte la mention « Remise en avant ». Une publication ne se remet en avant qu’une '
  + 'semaine après sa publication, puis une fois tous les sept jours ; et un professionnel '
  + 'n’en remet pas en avant plus de trois sur sept jours, même s’il en supprime une ensuite. '
  + 'Ces limites empêchent un même professionnel d’occuper le haut du fil. Aucun '
  + 'professionnel ne paie pour être mieux placé dans le fil. Opus ne vend pas encore de '
  + 'publicité : les publications marquées « Sponsorisé » que vous pouvez voir aujourd’hui '
  + 'sont des exemples placés par l’éditeur pendant l’essai. Elles n’apparaissent ni dans le '
  + 'fil des vidéos, ni quand vous utilisez la loupe, mais elles restent dans l’onglet '
  + '« Abonnements ».';

/* ------------------------------------------------------------------ */
/*  1. MENTIONS LÉGALES                                                */
/*                                                                     */
/*  Elles changent AVEC LE STATUT. Une entreprise individuelle n'a ni   */
/*  forme juridique ni capital : afficher « SAS au capital de… » quand  */
/*  on est micro-entrepreneur est aussi faux que de ne rien afficher.   */
/* ------------------------------------------------------------------ */

function blocEditeur() {
  if (STATUT === 'essai') {
    return {
      titre: 'Éditeur',
      texte: "Opus est en cours de développement et n'est pas ouverte au "
        + 'public. Elle est utilisée par son auteur et par quelques testeurs '
        + "invités.\n\nLes mentions légales complètes — identité de l'éditeur, "
        + 'numéro d’immatriculation, directeur de la publication — seront '
        + "renseignées avant la première mise en ligne publique.\n\n"
        + ligneContact(),
    };
  }

  if (STATUT === 'particulier') {
    return {
      titre: 'Éditeur',
      texte: "Opus est éditée à titre NON PROFESSIONNEL par une personne "
        + 'physique. Conformément à l’article 6-III-2 de la loi pour la '
        + 'confiance dans l’économie numérique, son identité n’est pas '
        + 'publiée ici : elle a été communiquée à l’hébergeur, qui la tient '
        + `à la disposition de l’autorité judiciaire.\n\n`
        + ligneContact(),
    };
  }

  if (STATUT === 'micro') {
    return {
      titre: 'Éditeur',
      texte: `${ou(EDITEUR.denomination, '[à compléter : nom et prénom]')}\n`
        + `Entrepreneur individuel (micro-entreprise)\n`
        + `SIRET ${ou(EDITEUR.siren, '[à compléter]')}\n`
        + `${ou(EDITEUR.adresse, '[à compléter : adresse]')}\n`
        + ligneContact(),
    };
  }

  return {
    titre: 'Éditeur',
    texte: `${ou(EDITEUR.denomination, '[à compléter : dénomination]')}\n`
      + `${ou(EDITEUR.formeJuridique, '[à compléter : forme juridique]')}\n`
      + `SIREN ${ou(EDITEUR.siren, '[à compléter]')}\n`
      + `${ou(EDITEUR.adresse, '[à compléter : adresse du siège]')}\n`
      + ligneContact(),
  };
}

const BLOC_DIRECTEUR = STATUT === 'societe'
  ? [{
    titre: 'Directeur de la publication',
    texte: ou(EDITEUR.directeurPublication, '[à compléter]'),
  }]
  : [];

export const MENTIONS = [
  blocEditeur(),
  ...BLOC_DIRECTEUR,
  {
    titre: 'Hébergement',
    texte: `${EDITEUR.hebergeur.nom}\n${EDITEUR.hebergeur.adresse}\n`
      + `${EDITEUR.hebergeur.site}\n`
      + `Données hébergées dans la région : ${ou(EDITEUR.hebergeur.region, '[à compléter]')}.\n\n`
      + `Les vidéos et les musiques publiées : ${EDITEUR.hebergeurVideos.nom}\n`
      + `${ou(EDITEUR.hebergeurVideos.adresse, '[à compléter : adresse]')}\n`
      + `${EDITEUR.hebergeurVideos.site}\n`
      + `Pays : ${ou(EDITEUR.hebergeurVideos.pays, '[à compléter : relevé dans la console Cloudinary]')}.`,
  },
  {
    titre: 'Propriété intellectuelle',
    texte: "Le nom Opus, son identité visuelle et le code de l'application "
      + "appartiennent à l'éditeur. Les photos, vidéos et textes publiés par "
      + 'les utilisateurs restent la propriété de leurs auteurs : Opus ne '
      + "reçoit qu'une autorisation de les afficher dans l'application, le "
      + 'temps qu’ils y sont publiés. Supprimer une publication la retire du fil ; si '
      + 'vous l’aviez aussi mise dans votre portfolio, elle y reste jusqu’à ce que vous '
      + 'l’en retiriez. Ses fichiers, eux, restent hébergés à leur adresse jusqu’à leur '
      + 'effacement : voir « Combien de temps » dans la politique de confidentialité.',
  },
  {
    /* LA LICENCE OUVERTE DE L'INSEE L'EXIGE : « www.insee.fr » et la date
       de dernière mise à jour, et elle interdit de suggérer une caution
       publique.

       « La date accompagne CHAQUE donnée affichée » était faux (relecture
       adverse du 15/10) : le rappel de vérification et la ligne sous le nom
       n'en portent pas, ou portent celle de la CONSULTATION, et le
       répertoire ne publie pas toujours la sienne. La phrase dit donc OÙ
       elle accompagne la présentation — la carte de l'inscription et « Mon
       entreprise » —, et que l'écran le dit quand elle manque.

       LE N° DE TVA DÉCLARÉ SUR L'HONNEUR (étape 2b-2 du devis, section 48 :
       la source `declaration` de `preuves_tva`). « N'est gardé que si VIES
       le reconnaît » devenait FAUX : après un refus de VIES — ou, décision
       P5 du 09/11, après trois contrôles sans réponse, le premier et le
       dernier séparés d'au moins une heure —, l'entreprise peut le déclarer
       sur l'honneur, et la date de cette déclaration l'accompagne. La phrase
       ne dit jamais « certifié » : la Licence Ouverte interdit de suggérer
       une caution, et c'est l'entreprise qui s'engage, pas Opus. */
    titre: 'Sources',
    texte: 'Données d’entreprise : répertoire Sirene de l’INSEE (www.insee.fr), '
      + 'réutilisées sous Licence Ouverte 2.0 ; numéros de TVA : DGFiP ; via l’API '
      + 'Recherche d’entreprises. Un numéro de TVA que cette API ne publie pas, écrit par '
      + 'l’entreprise elle-même, est gardé si VIES, le service de la Commission '
      + 'européenne qui interroge l’administration fiscale de chaque pays, le reconnaît, '
      + 'et la date de ce contrôle l’accompagne ; sinon, seulement si l’entreprise déclare '
      + 'sur l’honneur, après un refus de VIES, ou après trois contrôles sans réponse, qu’il '
      + 'est celui que l’administration fiscale lui a attribué, et la date de cette '
      + 'déclaration l’accompagne. La date de mise à jour du répertoire accompagne la '
      + 'présentation de l’entreprise, à l’inscription et dans « Mon entreprise » — ou '
      + 'la mention qu’il n’en publie pas. Cette réutilisation ne vaut ni agrément ni '
      + 'caution de l’INSEE, de l’État ou de la Commission européenne.',
  },
  {
    titre: 'Signaler un contenu',
    texte: "Chaque publication, commentaire, message, profil, demande et "
      + 'annonce porte un bouton de signalement. Les signalements sont '
      + 'examinés sous 48 heures. '
      + parEcrit(
        (adresse) => `Vous pouvez aussi écrire à ${adresse}.`,
        'Ce bouton est aujourd’hui le seul chemin : aucune adresse de '
          + 'contact n’est encore publiée.',
      ),
  },
];

/* ------------------------------------------------------------------ */
/*  2. CONDITIONS GÉNÉRALES D'UTILISATION                              */
/* ------------------------------------------------------------------ */

export const CGU = [
  {
    titre: "Ce qu'est Opus",
    texte: "Opus met en relation des professionnels du bâtiment entre eux, et "
      + 'avec des particuliers. Opus n’est ni une entreprise de travaux, ni un '
      + "intermédiaire au contrat : les devis, les chantiers, les paiements et "
      + 'les litiges se règlent directement entre les personnes concernées. '
      + "Opus ne perçoit aucune commission sur les chantiers et n'en est jamais "
      + 'partie.',
  },
  {
    titre: 'Qui peut s’inscrire',
    /* RÉÉCRIT LE 15/10/2026 (section 45). « Suppose une activité réellement
       déclarée » était une DÉCLARATION, que rien ne contrôlait — et
       l'unicité n'y était pas. Ce texte est celui de la relecture « droit »
       du plan, adapté : il ne parle d'aucune mention publique, puisqu'il
       n'y en a pas. */
    texte: 'Il faut avoir 18 ans révolus. Un compte professionnel s’ouvre pour une '
      + 'entreprise dont le numéro SIRET correspond à un établissement ouvert d’une '
      + 'entreprise active au répertoire Sirene de l’INSEE ; une entreprise n’a qu’un '
      + 'seul compte professionnel. En donnant ce numéro, vous déclarez être le titulaire '
      + 'de l’entreprise ou habilité à la représenter. Si la consultation automatique '
      + 'n’aboutit pas, ou si le numéro est déjà rattaché à un autre compte, vous pouvez '
      + 'demander une vérification à la main depuis l’application ; Opus peut alors vous '
      + 'demander un justificatif. Les publications dans le fil sont réservées aux '
      + 'comptes professionnels. Un particulier peut aimer, commenter, partager, '
      + 'publier des demandes de travaux et écrire aux professionnels ; la messagerie relie '
      + 'un particulier à un professionnel, ou deux professionnels : deux particuliers ne '
      + 'peuvent pas y ouvrir de conversation entre eux.',
  },
  {
    titre: 'Le badge vérifié',
    /* « CETTE CONSULTATION NE S'AFFICHE NULLE PART » ÉTAIT FAUX — relecture
       adverse du 15/10, et c'est un texte opposable : « Mon profil », le
       rappel de vérification, « Mon entreprise » et l'administration
       l'affichent. Ce qui est vrai, c'est qu'elle n'apparaît pas sur la
       fiche PUBLIQUE. Et le contrôle avait été relâché pour laisser passer
       la phrase fausse (`verifier-legal`) : il ne l'est plus.

       CE TEXTE A ÉTÉ CORRIGÉ LE 04/10/2026, et c'était une vraie
       incohérence : il promettait un badge « après contrôle d'un Kbis et
       d'une décennale ». Un micro-entrepreneur n'a pas de Kbis, un avocat
       pas de décennale — les CGU excluaient donc du badge des gens que
       l'application accepte d'inscrire. Deux documents, oui ; mais lesquels
       dépend du métier (`src/data/pieces-justificatives.js`). */
    texte: "Le badge n'est accordé qu'après contrôle humain de deux pièces : "
      + "un justificatif d'existence légale de l'entreprise (extrait Kbis, ou "
      + 'avis de situation au répertoire SIRENE pour un micro-entrepreneur) '
      + "et une attestation d'assurance adaptée au métier exercé — garantie "
      + 'décennale pour les activités de construction, responsabilité civile '
      + "professionnelle pour les activités de conseil. Il dit que ces "
      + "documents ont été vus, et rien d'autre : il ne garantit ni la "
      + "qualité d'un chantier, ni le respect d'un délai. Un badge obtenu "
      + 'avec de faux documents entraîne la fermeture immédiate du compte. Il est '
      + 'distinct de la consultation du répertoire Sirene faite à l’ouverture d’un '
      + 'compte professionnel, qui dit seulement que l’entreprise existait et était '
      + 'active à cette date : cette consultation n’apparaît jamais sur votre fiche '
      + 'publique — seuls vous et l’administration d’Opus la voyez —, et elle ne '
      + 'prouve pas que le compte appartient à l’entreprise. Remplacer ou retirer l’une '
      + 'des deux pièces — y compris pour envoyer une attestation d’assurance renouvelée — '
      + 'suspend le badge jusqu’à ce que l’administration d’Opus le rende ou le refuse ; '
      + 'vos métiers ne se modifient pas tant qu’il est suspendu.',
  },
  {
    titre: 'Ce que vous publiez',
    texte: 'Vous restez propriétaire de vos photos, vidéos et textes. En les '
      + "publiant, vous autorisez Opus à les afficher dans l'application. Vous "
      + 'garantissez que vous en avez le droit : publier les photos de chantier '
      + "d'un confrère comme si c'étaient les vôtres est une contrefaçon, et "
      + "un motif de signalement à part entière.",
  },
  {
    /* Lot S-c (30/10/2026) : la constante, et rien d'autre — la même que
       déplie « Comment le fil est ordonné ». */
    titre: 'L’ordre du fil',
    texte: ORDRE_DU_FIL,
  },
  {
    /* CE QUE VEUT DIRE « CLIENT VÉRIFIÉ », ET RIEN DE PLUS (lot S-b,
       26/10/2026). Le code de la consommation (L. 111-7-2) demande de dire
       si les avis sont contrôlés et comment : la mention était affichée
       sous chaque avis sans être expliquée nulle part. Ce texte dit ce que
       calcule `calcule_client_verifie()` (section 6 de `schema.sql`), au
       moment où l'avis est écrit — et ce qu'elle ne prouve pas.

       LOT S-c (30/10/2026), réponse du propriétaire du 29/10 (« Figé, mais
       retirable ») : un avis ne se MODIFIE plus (`revoke update on
       reviews`), « écrit ou modifié » devient « écrit » ; son auteur le
       retire depuis la fiche et peut en écrire un autre. La date et la note
       sont posées et calculées par la base (sections 52.2 et 52.4).

       LE SIGNALEMENT D'UN AVIS N'EXISTE PAS ENCORE — `signalements_cible_type_check`
       n'accepte pas « avis », et aucun écran ne le propose. On le DIT au
       lieu de le promettre (A-FAIRE). À relire par un juriste avant
       l'ouverture au public. */
    titre: 'Les avis',
    texte: 'Un avis porte la mention « client vérifié » quand son auteur avait, au '
      + 'moment où il l’a écrit, une demande de devis, de rappel ou '
      + 'd’urgence acceptée par l’artisan qu’il note. C’est tout ce que cette mention '
      + 'atteste : Opus ne vérifie ni que les travaux ont eu lieu, ni ce que l’avis '
      + 'raconte, ni les notes données. Les autres avis sont publiés sans cette '
      + 'mention, et sans contrôle préalable. Chacun ne laisse qu’un avis par artisan, '
      + 'jamais sur sa propre fiche. Un avis ne se modifie pas une fois publié ; son auteur '
      + 'peut le retirer, depuis la fiche de l’artisan, puis en écrire un autre. Chaque avis '
      + 'affiche le mois et l’année de sa publication, enregistrés par Opus ; les avis sont '
      + 'présentés du plus récent au plus ancien. La note et le nombre d’avis d’une fiche sont '
      + 'calculés par Opus à partir des avis publiés : l’artisan ne peut pas les modifier. '
      + 'Un avis compte dans la note de l’artisan tant qu’il '
      + 'existe ; l’artisan qu’il concerne le lit toujours, même s’il a bloqué son '
      + 'auteur ou a été bloqué par lui. Il n’existe pas encore de bouton pour signaler '
      + 'un avis : c’est à ajouter avant l’ouverture d’Opus au public.',
  },
  {
    /* L'ENGAGEMENT DE L'ÉDITEUR SUR LES PRIX DES ARTISANS — réponse du
       propriétaire du 18/10/2026 au préalable de `DONNEES-DES-ARTISANS.md`
       §5.2 : « personne ne lit les prix d'un autre artisan, éditeur SQL
       compris ». Il a choisi l'ENGAGEMENT ÉCRIT.

       DANS LES CONDITIONS, ET PAS DANS LA POLITIQUE DE CONFIDENTIALITÉ :
       c'est une promesse de l'éditeur envers l'artisan, sur des données
       d'entreprise autant que personnelles — un contrat, donc. La politique
       de confidentialité y renvoie, depuis « Ce que nous collectons ».

       LE LOT T (19/10/2026) A CHANGÉ CE QUI EST PRIVÉ, et la clause le suit
       — `verifier-legal` compare ce texte au schéma, dans les deux sens :
         - « ne sont montrés à personne d'autre que vous » ne vise plus que
           ce qui N'EST PAS affiché, et la liste nomme « ni à un
           particulier », puisque les tarifs affichés, eux, vont aux
           particuliers ;
         - LES LECTEURS DES TARIFS AFFICHÉS sont les particuliers qui ont un
           compte (réponse du 19/10) : ils ne s'affichent ni aux autres
           artisans, ni dans l'espace d'administration, et l'éditeur ne les
           voit pas DEPUIS SON COMPTE, qui est professionnel. « dans
           l'application » disait plus que la vérité (relecture du
           19/10/2026) : l'éditeur peut ouvrir un compte particulier — pour
           essayer la carte SOS, justement —, et la phrase suivante, la
           limite, le couvre. L'engagement du 18/10, « aucun écran ne montre
           les prix d'un artisan à un autre », reste vrai TEL QUEL ;
         - LA LIMITE EST DITE, ici même : Opus ne vérifie pas l'identité des
           particuliers, et un second compte particulier lit ce qu'un
           particulier lit. Une barrière, pas un verrou — l'écrire autrement
           serait faux, et un texte opposable qui ment engage son auteur ;
         - l'engagement de ne pas consulter porte sur « ceux que vous
           n'affichez pas » : il protège ce que personne d'autre ne lit ;
         - « personnes sans compte » n'y est PAS : aucun visiteur ne lit une
           ligne de tarifs (la base n'accorde rien à `anon`) ;
         - la majoration n'est plus rangée parmi ce qui « sert aux devis » :
           aucun devis ne la porte ;
         - « Répondre aux urgences demande de les afficher » suit la réponse
           du 19/10 à la question 1.

       CE QUI NE CHANGE PAS : l'éditeur PEUT techniquement les lire avec les
       outils de l'hébergeur — un engagement, PAS une impossibilité
       technique ; aucun journal des lectures n'existe, et le texte ne dit
       pas « encore » ; rien d'autre n'est promis.

       LE LOT P (24/10/2026) AJOUTE LA BASE DE POSTES, et l'engagement doit
       couvrir ses PHRASES autant que ses prix de référence : ouvrir la
       table `base_postes`, c'est lire les deux (critique « droit » du
       cahier, CD4). La phrase qui la nomme est AJOUTÉE après « Vos devis
       portent… », et non insérée dans « les autres prix que vous
       enregistrez pour vos devis, ne sont montrés à personne d’autre que
       vous » : celle-là, `verifier-legal` la tient mot pour mot.

       LA RELECTURE « TEXTES » (24/10, TEXTES4) A TROUVÉ TROIS DÉFAUTS dans la
       première écriture, et cette forme les corrige :
         - l'exception (« compter les lignes ou vérifier la structure… sans
           lire vos prix ») ne couvrait pas les PHRASES, alors que les
           relevés de forme prévus sur la vraie base comptent les postes et
           mesurent la longueur des phrases (cahier, §7.4, CD6) : elle dit
           maintenant « sans lire vos prix ni les phrases de votre base de
           postes » ;
         - posée juste avant « La base de données le garantit… », la phrase
           de la base de postes faisait lire « le » et « cette base » comme
           SA base de postes. Le mot « base » ne s'écrit plus seul dans cette
           section : « base de données » ou « base de postes », toujours ;
         - « C’est un engagement, pas une impossibilité technique » était
           écrit deux fois en quatre lignes. L'engagement de ne pas consulter
           la base de postes rejoint celui des tarifs non affichés (« ni votre
           base de postes »), et l'aveu, écrit UNE fois, les couvre tous les
           deux. `verifier-legal` exige l'aveu une seule fois, APRÈS les deux
           engagements.
       « s’engage à ne pas consulter ceux que vous n’affichez pas » reste mot
       pour mot (le contrôle du lot T le tient), et « les consulter » reste
       absent : cette formule promettrait de ne pas regarder les tarifs
       affichés, que tout particulier connecté lit déjà.

       L'ÉTAPE 2b-4 DU DEVIS (17/11/2026) NE CHANGE PAS CE TEXTE D'UN MOT, et
       elle rend vraie une de ses promesses : « le prix de vos devis
       serviront à préparer vos devis » ne l'était pas — aucun écran du devis
       ne lisait `tarifs_pro.prix_devis_centimes` (critique M5 du cahier
       2b-4). La carte « Conditions » d'un devis le PROPOSE désormais (« Dans
       vos tarifs : … », et le champ pré-rempli après un appui sur
       « Payant »), à l'écran seulement : la base ne lit toujours pas
       `tarifs_pro` pour un devis, et les listes fermées de ses lecteurs
       (`verifier-legal`, `verifier-emetteur`) ne changent pas. Le futur
       « serviront » reste, comme dans `TARIFS_NON_AFFICHES` (`tarifs.js`) :
       les deux ne changent qu'ensemble (`verifier-tarifs`, vérification 40).
       `verifier-legal` (section « Étape 2b-4 ») garde ce texte par son
       empreinte. */
    titre: 'Vos tarifs et vos prix',
    texte: 'Les tarifs que vous enregistrez dans « Mon entreprise » ne sont utilisés que par '
      + 'vous tant que vous ne choisissez pas de les afficher : vos frais de déplacement, votre '
      + 'taux horaire et son décompte, et le prix de vos devis serviront à préparer vos devis ; '
      + 'votre majoration de nuit et de week-end ne sert qu’à l’estimation des urgences, donc '
      + 'seulement si vous les affichez. Si vous touchez « Afficher mes tarifs sur ma fiche », '
      + 'ils deviennent lisibles par les particuliers qui ont un compte Opus : ils s’affichent '
      + 'sur votre fiche et, si vous répondez aux urgences, servent à l’estimation que le '
      + 'bouton SOS montre aux particuliers. Ils ne s’affichent pas aux autres artisans, ni dans '
      + 'l’espace d’administration : l’éditeur d’Opus ne les voit pas non plus depuis son '
      + 'compte, qui est professionnel. C’est une barrière, pas un verrou : '
      + 'Opus ne vérifie pas l’identité des particuliers, et quelqu’un qui ouvre un compte '
      + 'particulier avec une autre adresse e-mail, un artisan compris, peut les lire. Répondre '
      + 'aux urgences demande de les afficher. Opus enregistre la date à laquelle vous les '
      + 'affichez. Vous pouvez cesser de les afficher à tout moment. Les tarifs que vous '
      + 'n’affichez pas, et les autres prix que vous enregistrez pour vos devis, ne sont montrés '
      + 'à personne d’autre que vous par aucun écran d’Opus : ni à un autre artisan, ni à un '
      + 'particulier, ni à un visiteur, ni dans l’espace d’administration. Vos devis portent '
      + 'ceux qui leur servent, pour le client à qui vous les adressez. Votre base de postes — '
      + 'ses phrases comme ses prix de référence — suit la même règle : aucun écran d’Opus ne la '
      + 'montre à quelqu’un d’autre que vous, ni dans l’espace d’administration. La base de '
      + 'données d’Opus garantit tout cela pour les autres utilisateurs. L’éditeur d’Opus, qui '
      + 'administre cette base de données, pourrait techniquement les lire avec les outils '
      + 'd’administration de l’hébergeur : il s’engage à ne pas consulter ceux que vous '
      + 'n’affichez pas, ni votre base de postes. C’est un engagement, pas une impossibilité '
      + 'technique, et aucun journal n’enregistre une telle lecture. Pour faire fonctionner le '
      + 'service, il peut compter les lignes ou vérifier la structure de la base de données sans '
      + 'lire vos prix ni les phrases de votre base de postes. Seule une obligation légale '
      + 'pourrait l’amener à les communiquer.',
  },
  {
    /* LE LOGO DE L'ENTREPRISE (M2, décision Q3 du 02/12/2026 — la phrase
       recommandée, MOT POUR MOT, avec la typographie du projet) : il reste
       celui de l'artisan ; Opus le garde et le reproduit sur les devis qu'il
       prépare avec Opus, le temps que ces devis sont conservés. À faire
       relire par un juriste avant l'ouverture au public (J-M2-1 : faut-il
       une autorisation, ou Opus n'est-il qu'un outil ; J-M2-2 : la durée,
       pour un devis remis qui survivrait au compte). `verifier-legal`
       (section « Étape M2 ») la garde mot pour mot. */
    titre: 'Votre logo',
    texte: 'Le logo que vous enregistrez dans « Mon entreprise » reste le vôtre. En '
      + 'l’enregistrant, vous autorisez Opus à le conserver dans un espace privé et à le '
      + 'reproduire sur les devis que vous préparez avec Opus — leur aperçu, et les documents '
      + 'que vous remettrez à vos clients —, aussi longtemps que ces devis sont conservés. Vous '
      + 'garantissez avoir le droit de l’utiliser.',
  },
  {
    /* VOS DEVIS (étape 2c-3b-4b, décision Q3 du 10/12/2026 : « la phrase
       maintenant, l'écran après »). Le texte du plan v2 de la reprise (§E.1),
       APPROUVÉ tel quel par le propriétaire le 16/12/2026 — celui approuvé le
       15/12 est perdu avec la construction, et la première reproposition
       disait faux (critique G-1). Relu contre ce que fait le code, phrase par
       phrase :
         - « que vos devis impriment » : seul ce que la page imprime est
           concerné — le téléphone, l'e-mail et les notes d'un client ne sont
           pas dans l'instantané (`supabase/champs-instantane.json`) ;
         - « que vous avez déclarées » : une partie de l'identité vient du
           répertoire Sirene (lecture seule dans « Mon entreprise ») ; la
           phrase ne l'attribue pas à l'artisan ;
         - « la date du jour » : le jour de Paris de la validation, posé par
           la base (`valider_devis`, section 55.7) ;
         - « il ne se modifie plus » : OP003 (les déclencheurs de la section
           55) ; « aucun autre devis de ce compte » : le compteur ne recule
           jamais, et part avec le compte (`devis_compteurs`, 55.1) ;
         - « le garde » : le statut d'Opus est figé dans le bloc (55.2).
       Aucun mot interdit. L'écran qui fera ré-accepter les conditions viendra
       dans une petite étape à part, avant le premier vrai devis (Q3).

       ÉTAPE 2c-4 (cahier 2c-4 v3 §8.2) : une phrase À LA FIN, APPROUVÉE MOT
       POUR MOT par le propriétaire le 22/12/2026 (`docs/travail-2c-4/
       7-questions.md`). Relue contre le code :
         - « c’est vous qui transmettez » : la fiche ne fait que préparer les
           fichiers et ouvrir la feuille de partage du téléphone, au second
           appui de l'artisan (`ouvrirDepuisLeBouton`, garantie 5) ; c'est
           lui qui choisit l'application et le destinataire ;
         - « y compris quand Opus vous signale qu’une pièce manque ou qu’une
           attestation a pris fin » : Q3 = B (une pièce introuvable ne
           bloque pas, le volet la nomme) et Q4 = B (l'attestation que cite
           le devis, avec son alerte si elle a pris fin) ;
         - « ne sait pas s’il est arrivé, et n’en garde aucune trace » : Q2 =
           A, aucune colonne, aucune table ; l'identifiant de l'application
           choisie, rendu par la feuille, n'est ni affiché ni gardé
           (`issueDuPartage`).
       Aucun mot interdit par la règle de 4b (« Envoyer » et « l’envoie » ne
       sont ni « envoi » ni « envoyé ») ; « arrivé » est une phrase permise
       de la règle de 2c-4 (une négation).

       ÉTAPE 2c-5a (cahier 2c-5 v2 §6.2) : une phrase JUSTE AVANT celle du
       22/12, qui reste la dernière — APPROUVÉE MOT POUR MOT par le
       propriétaire le 27/12/2026 (`docs/travail-2c-5/8-reponses.md`). Relue
       contre le code :
         - « Vous pouvez noter la réponse de votre client à un devis validé :
           accepté, refusé, ou des modifications demandées » : les trois
           valeurs de `devis_suites.suite` (`devis_suite_check`), écrites par
           l'artisan seul, sur un devis validé dont le document est rangé
           (OP035 `non_valide`, `non_range`) ;
         - « et le jour où vous avez eu son accord » : `accord_le`, que la
           base exige pour « accepté » seulement, et borne entre le jour du
           devis et aujourd'hui (OP035 `avant`, `futur`) ;
         - « Opus ne sait pas si elle est exacte » : rien ne la compare à quoi
           que ce soit — la base ne garde aucune copie de l'accord (Q2) ;
         - « Opus ne garde aucun devis au-delà de votre compte » : un devis,
           sa réponse, sa copie figée et son document partent avec le compte
           (`on delete cascade`, la fonction `compte` vide l'espace `devis`).
           Aucune durée n'est promise en deçà : la purge est reportée (Q6).
       Aucun mot interdit par la règle de 4b ; les deux passages que la règle
       de 2c-5 attrape (« prouve », « prouver ») sont des phrases permises,
       écrites en toutes lettres dans `verifier-legal` (`PERMISES_2C5`).

       ÉTAPE 2c-5b (cahier 2c-5 v2 §6.2 ; plan 2c-5b, étape 6) : une phrase
       juste APRÈS celle du 27/12, et JUSTE AVANT celle du 22/12, qui reste la
       dernière — APPROUVÉE MOT POUR MOT par le propriétaire le 29/12/2026
       (`docs/travail-2c-5/8-reponses.md`). Relue contre le code :
         - « Faire une nouvelle version » : le nom du bouton, celui de la
           fiche (`TEXTES_DE_LA_REPONSE.faireVersion`) — `verifier-legal`
           compare les deux ;
         - « prépare un nouveau brouillon à partir d’un devis validé » :
           `refaire_devis` (58.2) insère un devis en brouillon et ses lignes,
           et refuse tout ce qui n'est pas validé (OP036 `non_valide`) ;
         - « il prend un nouveau numéro quand vous le validez » : celui de
           `valider_devis`, comme tout devis ;
         - « l’ancien devis ne change pas » : la copie ne l'écrit jamais, et
           les déclencheurs de la section 55 le refuseraient (OP003) ;
         - « tant qu’il est valable, votre client, s’il l’a déjà, peut encore
           l’accepter » : deux conditions, parce qu'Opus ne sait ni s'il l'a
           reçu, ni ce qu'il en fera.
       Elle ne promet RIEN d'un devis noté accepté, qui n'a pas de nouvelle
       version (OP036 `accepte`), ni de la page du nouveau devis, qui ne
       nomme pas l'ancien (2c-5c). Aucun mot interdit. */
    titre: 'Vos devis',
    texte: 'Les informations que vous avez déclarées dans Opus et que vos devis impriment — '
      + 'celles de « Mon entreprise », de la fiche de votre client et du devis lui-même — y '
      + 'figurent sous votre responsabilité. C’est vous qui validez chaque devis, avec « Valider '
      + 'et numéroter » : il prend alors un numéro et la date du jour, et il ne se modifie plus. '
      + 'Vous pouvez le supprimer ; son numéro n’est redonné à aucun autre devis de ce compte. Un '
      + 'devis validé pendant l’essai d’Opus porte « Document d’essai — sans valeur » sur chaque '
      + 'page, et le garde. Vous pouvez noter la réponse de votre client à un devis validé : '
      + 'accepté, refusé, ou des modifications demandées, et le jour où vous avez eu son accord. '
      + 'Cette note est la vôtre : Opus ne sait pas si elle est exacte, et elle ne prouve pas '
      + 'l’accord de votre client ; ce qui peut le prouver, c’est d’abord ce qu’il vous a '
      + 'lui-même signé ou écrit : gardez-le. Opus ne garde aucun devis au-delà de votre compte. '
      + '« Faire une nouvelle version » prépare un nouveau brouillon à partir d’un devis validé : '
      + 'il prend un nouveau numéro quand vous le validez, et l’ancien devis ne change pas ; tant '
      + 'qu’il est valable, votre client, s’il l’a déjà, peut encore l’accepter. '
      + 'Avec « Envoyer à votre client », c’est vous qui transmettez, sous '
      + 'votre responsabilité, le document d’un devis validé et ses pièces, par l’application de '
      + 'votre téléphone que vous choisissez — y compris quand Opus vous signale qu’une pièce '
      + 'manque ou qu’une attestation a pris fin ; Opus ne l’envoie pas lui-même, ne sait pas '
      + 's’il est arrivé, et n’en garde aucune trace.',
  },
  {
    titre: 'Ce qui est interdit',
    /* « Demandez une vérification à la main » est IMPOSSIBLE depuis un
       compte déjà professionnel (la base réserve la demande aux
       particuliers, et l'application le dit dans « Mon entreprise ») :
       relecture adverse du 15/10. Le texte nomme les deux chemins qui
       existent, et dit celui qui n'existe pas encore.

       LA FAUSSE DÉCLARATION D'UN N° DE TVA (étape 2b-2, décision P4 du
       09/11, phrase choisie par le propriétaire) : sur le modèle de la
       phrase du SIRET. Elle dit ce qu'Opus peut faire — fermer le compte —,
       et rien de ce qu'un juge déciderait (la qualification pénale d'une
       fausse déclaration à une plateforme privée est une question au
       juriste, J2 : à savoir, pas à écrire).

       UN SIGNE DE QUALITÉ DÉCLARÉ À TORT (étape 2b-6, décision P14 du
       24/11, la phrase (b) du cahier 2b-6 mot pour mot) : sur le modèle de
       la phrase du n° de TVA. Elle ne dit pas « RGE » : elle vise tout
       signe de qualité rangé dans « Mon entreprise », et ce que la loi en
       pense (L. 121-4 2°, une pratique commerciale trompeuse) est dit à
       l'artisan dans le formulaire du signe, pas promis ici. Elle dit ce
       qu'Opus peut faire, rien de ce qu'un juge déciderait. */
    texte: 'Se faire passer pour quelqu’un d’autre ou pour une entreprise qui '
      + "n'est pas la sienne. Proposer des travaux sans assurance ni facture. "
      + 'Insulter, menacer, harceler. Publier du contenu sexuel ou violent. '
      + 'Publier des photos qui ne sont pas les siennes. Collecter les '
      + 'coordonnées des autres utilisateurs pour les démarcher ailleurs. Gonfler ses '
      + '« j’aime », ses abonnés, ses vues, ses avis ou sa note, par exemple depuis un second '
      + 'compte. Écrire un avis sur son propre travail, ou sur celui d’un concurrent, en se '
      + 'faisant passer pour un client. Utiliser le '
      + 'numéro SIRET d’une entreprise qui n’est pas la sienne : l’entreprise est alors '
      + 'retirée du compte, et le compte peut être fermé. Si votre entreprise est '
      + 'rattachée à un compte qui n’est pas le vôtre, demandez une vérification à la '
      + 'main, depuis un compte particulier ou à l’inscription : chacun pourra être '
      + 'invité à justifier qu’il en est le titulaire. Un compte déjà professionnel ne '
      + 'peut pas encore la demander depuis l’application. Déclarer sur l’honneur un numéro '
      + 'de TVA qui n’est pas celui que l’administration fiscale a attribué à son '
      + 'entreprise : le compte peut être fermé. Déclarer dans « Mon entreprise » un signe '
      + 'de qualité que son entreprise ne détient pas, ou pour des travaux qu’il ne couvre '
      + 'pas : le compte peut être fermé. Enregistrer comme logo celui d’une autre entreprise, '
      + 'ou une marque, sans en avoir le droit : le compte peut être fermé.',
  },
  {
    titre: 'Modération',
    texte: 'Tout contenu peut être signalé. Les signalements sont examinés '
      + 'sous 48 heures. Un contenu contraire à ces conditions est retiré, et '
      + "son auteur averti ; en cas de récidive ou de faute grave, le compte "
      + 'est fermé. '
      + parEcrit(
        (adresse) => `Vous pouvez contester une décision en écrivant à ${adresse}.`,
        'Aucune adresse de contact n’est encore publiée : une voie de '
          + 'contestation sera ouverte avant la mise en ligne publique.',
      ),
  },
  {
    /* LE TEXTE DIT CE QUE TIENT LA BASE (lot S-b, 26/10/2026, sections
       13.5 bis, 13.5 ter et 13.5 quater de `schema.sql`), et `verifier-legal`
       tient chacun de ses morceaux : « rien ne disparaît », « plus rien de
       nouveau », les deux sens, le refus qui arrive encore, et l'avis que
       l'artisan lit toujours.
       ÉTAPE 2c-3b-4b (plan v2 §E.2) : un devis commencé ne se VALIDE pas
       tant qu'il reste rattaché à une demande ou à une urgence de la personne
       bloquée (OP031, `valider_devis`, section 55.7 — « tant qu'il reste
       rattaché » : détacher la demande lève le refus, SEC-4) ; un devis déjà
       validé ne bouge plus (OP003).
       ÉTAPE 2c-4 (cahier 2c-4 v3 §8.2, T14) : une phrase après « … le lit
       toujours. », APPROUVÉE MOT POUR MOT par le propriétaire le 22/12/2026.
       Vrai : la préparation de l'envoi ne lit aucun blocage (aucune règle de
       la base ne concerne la feuille de partage du téléphone), et l'envoi
       passe par l'application que l'artisan choisit. */
    titre: 'Bloquer quelqu’un',
    texte: 'Bloquer une personne masque ses publications et ses commentaires des '
      + 'deux côtés, et arrête '
      + 'tout ce qui est nouveau entre vous, dans un sens comme dans l’autre : plus '
      + 'de message, de commentaire, de « j’aime », d’abonnement ni d’avis ; plus de '
      + 'demande de devis, de rappel ou d’urgence, ni de réponse à une demande ou à '
      + 'une annonce ; plus de demande de partenariat, et un artisan ne peut plus '
      + 'accepter une demande, ni y rattacher un nouveau devis. Rien n’est effacé : '
      + 'vos conversations avec cette personne — vos messages et les pièces jointes '
      + 'compris — sont masquées des deux côtés tant que dure le blocage, et '
      + 'reviennent quand plus aucun blocage ne vous sépare. Ce qui engage l’un de '
      + 'vous reste en place : '
      + 'une demande déjà reçue peut encore être refusée ou marquée terminée, un '
      + 'devis déjà commencé reste modifiable — mais ne peut pas être validé tant qu’il reste '
      + 'rattaché à une demande ou à une urgence de cette personne —, un devis déjà validé '
      + 'reste tel quel, un avis déjà écrit reste — et '
      + 'l’artisan qu’il concerne le lit toujours. Envoyer un devis déjà validé passe par les '
      + 'applications de votre téléphone, hors d’Opus : le blocage ne l’arrête pas. Vous ne '
      + 'recevez plus aucune '
      + 'notification de la personne que vous avez bloquée — sauf, si vous '
      + 'administrez Opus, une demande d’ouverture de compte professionnel, qui doit '
      + 'pouvoir être examinée ; elle, en revanche, est '
      + 'encore prévenue si vous refusez sa demande, pour qu’elle ne l’attende pas en '
      + 'vain. Aucune notification ne lui annonce le blocage, mais elle peut s’en '
      + 'apercevoir : vos publications et vos commentaires ne lui apparaissent plus. '
      + 'Le blocage se retire '
      + 'quand vous le souhaitez, depuis Profil → Confidentialité et sécurité.',
  },
  {
    titre: 'Fermer son compte',
    texte: 'Vous pouvez supprimer votre compte à tout moment depuis '
      + 'l’application, sans avoir à le demander à qui que ce soit. Vos '
      + 'données rangées chez Opus sont effacées, avec les photos et les fichiers '
      + 'de votre compte, sauf ce que la politique de confidentialité énumère (« Combien '
      + 'de temps »). ' + CE_QUI_RESTE_EN_LIGNE + ' Les avis et commentaires que vous avez laissés '
      + 'chez d’autres sont conservés mais détachés de votre nom : les '
      + 'supprimer reviendrait à modifier l’historique de quelqu’un qui n’a '
      + 'rien demandé.',
  },
  {
    titre: 'Responsabilité',
    texte: "Opus fournit un service en l'état et met tout en œuvre pour qu'il "
      + 'fonctionne, sans garantir une disponibilité ininterrompue. Opus n’est '
      + 'pas responsable des travaux réalisés, des devis émis, ni des '
      + 'différends entre utilisateurs.',
  },
  {
    titre: 'Droit applicable',
    texte: 'Ces conditions sont soumises au droit français. '
      + parEcrit(
        (adresse) => `En cas de difficulté, adressez-vous d’abord à ${adresse} : `
          + 'la plupart des différends se règlent ainsi. À défaut, les ',
        'En cas de difficulté, les ',
      )
      + 'tribunaux français sont compétents. Un consommateur peut saisir '
      + 'gratuitement un médiateur de la consommation.',
  },
];

/* ------------------------------------------------------------------ */
/*  3. POLITIQUE DE CONFIDENTIALITÉ                                    */
/* ------------------------------------------------------------------ */

/* CE QU'UNE SUPPRESSION DE FICHE N'EFFACE PAS — lot 1 du devis, 22/10/2026.
   La clé `devis.client_id` est `on delete set null` (section 49) : supprimer
   la fiche d'un client détache ses devis, elle ne les efface pas, et ils
   gardent l'adresse des travaux et l'objet. La v1 du cahier écrivait « sans
   son nom », qui faisait croire à une anonymisation : il n'y en a aucune, et
   l'objet ou l'adresse suffisent souvent à reconnaître quelqu'un. La phrase
   est écrite UNE fois et servie aux DEUX branches de « Les clients que vous
   enregistrez » : le jour où le contrat de sous-traitance existera, cette
   vérité ne doit pas disparaître avec l'ancienne branche.
   `npm run verifier-legal` refuse « sans son nom » dans cette section.

   ET LA BASE DE POSTES, lot P (24/10/2026). Mesuré sur PostgreSQL (critique
   « droit » du cahier, CD1) : une phrase rangée dans la base peut nommer un
   client — « Reprise des fissures, maison Martin » —, et elle survit à la
   suppression de la fiche ET du devis, lien d'origine vidé, et reste dans
   l'export. « Supprimez aussi ses devis » était donc un chemin d'effacement
   incomplet qui ne le disait pas : un ménage incomplet ne doit pas
   ressembler à un ménage fait. Un poste n'est rattaché à aucun client (la
   base n'a aucune COLONNE de client) : la seule façon de le retrouver est
   de chercher le nom dans « Ma base de postes », dont la recherche lit les
   phrases. `verifier-legal` exige « base de postes » ici, dans les deux
   branches.

   ET LE DEVIS D'UN AUTRE CLIENT (relecture « textes », TEXTES3, mesuré) : la
   base de postes sert justement à reprendre une phrase sur les devis de TOUS
   les clients. Une phrase qui nomme Mme Martin, reprise par un appui dans le
   devis de M. Durand, survit au chemin d'avant — fiche, devis et poste de
   Mme Martin supprimés, Opus la proposait encore, « déjà écrit dans Cuisine
   Durand ». « Mes devis » n'a pas de recherche : seul l'artisan sait où il
   l'a reprise, le texte le lui dit.

   ET LA COPIE DÉJÀ PARTIE (étape 2c-4, cahier 2c-4 v3 §8.2, DROIT-M10) :
   « seule la suppression du devis, ou du compte, les efface » est faux pour
   ce que l'artisan a déjà transmis à son client par « Envoyer à votre
   client » — supprimer le devis dans Opus ne l'efface pas chez lui. Une
   phrase à la fin, servie aux deux branches. */
const CE_QUI_RESTE_D_UN_CLIENT = 'Supprimer la fiche d’un client ne supprime pas ses '
  + 'devis : ils restent, avec l’adresse des travaux et ce que vous y avez écrit. Pour '
  + 'effacer les données de ce client, supprimez aussi ses devis, et retirez de votre base '
  + 'de postes toute phrase qui le nommerait : un poste n’est rattaché à aucun client, '
  + 'cherchez son nom dans « Ma base de postes ». Si vous avez repris une de ces phrases dans le '
  + 'devis d’un autre client, elle y reste aussi : corrigez-la dans ce devis. Un devis validé, '
  + 'lui, garde le nom, le numéro SIRET et l’adresse du client, et l’adresse des travaux, tels '
  + 'qu’ils étaient le jour de sa validation, dans son document aussi : seule la suppression du '
  + 'devis, ou du compte, les efface. Ce que vous avez déjà transmis à votre client reste chez '
  + 'lui : supprimer le devis dans Opus ne l’efface pas chez lui.';

/* LES SOUS-TRAITANTS D'UN ARTISAN (étape 2b-6, cahier §4, critique
   DROIT-11 et sa contradiction) : la phrase du cahier, mot pour mot,
   écrite UNE fois et servie aux DEUX branches de « Les clients que vous
   enregistrez » — sinon elles divergeraient le jour où l'une change.
   « Sous-traitant » au sens du CHANTIER : l'entreprise qui fait une partie
   des travaux, pas le rôle d'Opus au sens du RGPD (article 28), que la même
   section nomme aussi. Dans la branche affichée, elle vient APRÈS la
   garantie « … ni dans l’espace d’administration ».
   RELECTURE DROIT6-11 (24/11/2026), deux défauts, et la phrase change :
     a) « Il en va de même de vos sous-traitants », juste après la garantie
        (« … les supprimer à tout moment ; et ils partent entièrement avec
        votre compte »), se lisait d'abord comme l'ÉTENDANT, puis la phrase
        suivante la retirait EN ENTIER (« la garantie qui précède ne vaut que
        pour votre carnet et vos devis »), alors que le nom et le SIRET d'un
        sous-traitant ne sont lisibles que de l'artisan. Elle ne dit plus
        « il en va de même » ; la phrase qui suit dit EXACTEMENT ce qui vaut :
        le nom et le SIRET, de l'artisan seul ; le justificatif, aussi de
        l'administration, et il reste jusqu'à la suppression du compte ;
     b) la branche du contrat parle de l'artisan à la troisième personne, et
        enchaînait « vos sous-traitants ». D'où DEUX formes, une par branche,
        chacune tenue mot pour mot par `verifier-legal` — et aucune ne dit
        « sous-traitant », que la même section emploie au sens du RGPD pour
        Opus : « une entreprise à qui vous sous-traitez des travaux ».
   ÉTAPE 2c-4 (cahier 2c-4 v3 §8.2, DROIT-m4) : une phrase à la fin de
   chaque forme — le justificatif d'un sous-traitant qui détient un label
   est préparé pour accompagner le devis (`piecesCiteesParLaPage` ne le cite
   que si la page dit que l'entreprise détient un label), et la copie reste
   chez le client. « Prépare » et non « l'accompagne » : un justificatif
   introuvable ne l'accompagne pas (Q3 = B), Opus le dit à l'artisan. */
const SOUS_TRAITANTS_D_UNE_AUTRE_ENTREPRISE = 'Le nom, le numéro SIRET et le justificatif d’une entreprise '
  + 'à qui vous sous-traitez des travaux concernent cette autre entreprise, qui n’a souvent pas de '
  + 'compte Opus : vous en êtes là aussi le responsable du traitement. Son nom et son numéro SIRET '
  + 'ne sont lisibles que de vous ; son justificatif, comme vos autres documents professionnels, '
  + 'l’est aussi de l’administration d’Opus, et reste dans votre espace privé jusqu’à la '
  + 'suppression de votre compte. Un devis validé qui nomme cette entreprise garde son nom, son '
  + 'numéro SIRET et ce qui est dit de son label, tels qu’ils étaient le jour de sa validation, même si '
  + 'vous la retirez de « Mon entreprise » : seule la suppression du devis, ou de votre compte, les '
  + 'efface. Quand vous envoyez à votre client un devis qui dit que cette entreprise détient un '
  + 'label, Opus prépare son justificatif pour l’accompagner ; une fois chez votre client, '
  + 'supprimer ce devis dans Opus ne l’efface pas chez lui.';
const SOUS_TRAITANTS_D_UNE_AUTRE_ENTREPRISE_CONTRAT = 'Le nom, le numéro SIRET et le justificatif '
  + 'd’une entreprise à qui l’artisan sous-traite des travaux concernent cette autre entreprise, qui '
  + 'n’a souvent pas de compte Opus. Un devis validé qui la nomme garde son nom, son numéro SIRET '
  + 'et ce qui est dit de son label, tels qu’ils étaient le jour de sa validation ; seule la '
  + 'suppression du devis, ou du compte de l’artisan, les efface. Quand l’artisan envoie à son '
  + 'client un devis qui dit que cette entreprise détient un label, l’éditeur prépare son '
  + 'justificatif pour l’accompagner ; une fois chez le client, supprimer ce devis ne l’efface '
  + 'pas chez lui.';

export const CONFIDENTIALITE = [
  {
    titre: 'Qui traite vos données',
    texte: STATUT === 'essai'
      ? "Opus est en cours de développement et n'est pas ouverte au public. "
        + "Le responsable du traitement est l'auteur de l'application ; son "
        + 'identité complète sera publiée ici avant la première mise en ligne '
        + 'publique.\n\n' + questionDonnees()
      : STATUT === 'particulier'
        ? 'Opus est éditée à titre non professionnel par une personne '
          + 'physique, dont l’identité a été communiquée à l’hébergeur. '
          + questionDonnees()
        : `${ou(EDITEUR.denomination, '[à compléter : dénomination]')}, `
          + `${ou(EDITEUR.adresse, '[à compléter : adresse]')}. `
          + questionDonnees(),
  },
  {
    titre: 'Ce que nous collectons',
    /* LE NOM COMPLET DU RÉPERTOIRE MANQUAIT À CETTE LISTE (relecture
       adverse du 15/10) : il est recopié dans l'identité privée, et pour un
       entrepreneur individuel c'est son nom civil — une donnée obtenue
       auprès d'une autre source que la personne, qu'il faut nommer.

       LES TARIFS AFFICHÉS, relecture du 19/10/2026 (lot T) : le texte
       disait « par eux seuls — ni par les autres artisans », puis, une
       phrase plus loin, qu'un artisan peut les lire. Il dit maintenant ce
       qui est vrai, dans le même ordre que la CGU : ils ne S'AFFICHENT pas
       aux autres artisans, c'est une barrière, pas un verrou. Et la
       disponibilité aux urgences reste lisible de tous APRÈS qu'on a cessé
       d'y répondre — une ligne éteinte n'est pas supprimée : on le dit.

       LES DEVIS EN PRÉPARATION, lot 1 (22/10/2026) : ce qui est collecté
       est nommé colonne par colonne de la section 49 — l'objet, le lieu et
       le délai, la retenue de garantie, les lignes et leurs prix, les
       totaux que la base calcule, la fiche du carnet et la demande d'origine.
       « Aucun écran d'Opus ne les montre » couvre ces devis aussi : la
       section « Les clients que vous enregistrez » le dit en entier.

       LA BASE DE POSTES, lot P (24/10/2026) : nommée colonne par colonne de
       la section 50, dans une phrase à part, posée APRÈS celle des devis
       (que `verifier-legal` découpe à partir de « devis en préparation » et
       qu'il ne faut pas toucher) et AVANT « Aucun écran d'Opus ne les
       montre » — c'est ce qui la range dans la portée de cette promesse.
       « Le devis depuis lequel vous avez ajouté chaque poste » : le cahier
       écrivait « vous l'avez ajouté », dont on ne sait pas ce qu'il désigne
       dans une énumération ; un texte opposable ne laisse pas deviner. La
       clé de rapprochement, que la base calcule depuis la phrase, n'est pas
       une donnée de plus : c'est la phrase, mise à plat.

       Relecture « textes » (TEXTES6) : « la fourniture et la main-d’œuvre »
       se lisait comme deux MONTANTS, alors que ce sont deux cases (la
       fourniture est-elle comprise, s'agit-il de main-d'œuvre) ; et le
       renvoi vers l'engagement des conditions disait « vos tarifs et vos
       prix » — les PHRASES de la base ne sont ni l'un ni l'autre, et c'est
       pourtant l'engagement que la critique CD4 leur a donné.

       LES CONDITIONS ET LES RÉPONSES DU DEVIS, étape 2b-2 (10/11/2026) :
       la phrase des devis n'avait jamais nommé ce que le lot 2a range (la
       réduction, l'acompte et sa nature, la validité) ; elle nomme aussi les
       réponses de 2b-2 — à quel titre le client commande, les deux
       questions du « chantier » et la date du « Oui » que la BASE pose.
       Insérées AVANT « leurs lignes » : `verifier-legal` découpe la phrase
       à partir de « devis en préparation », et la base de postes reste
       après. Et LA DÉCLARATION SUR L'HONNEUR du n° de TVA (section 48,
       source `declaration`) : son texte et sa date, rangés à part de la
       fiche comme le reste de l'identité. Le cahier écrivait « s'il le
       refuse » seulement ; la décision P5 du 09/11 l'ouvre aussi après trois
       contrôles sans réponse : le texte le dit, sinon il serait faux pour
       ce cas-là.

       LES LIGNES ET LES DEUX RÉPONSES DE 2b-3 (13/11/2026, annexe A.7 du
       cahier 2b-3 ; réponses du propriétaire du 12/11, P1 = A, P2 = oui) :
       si les travaux peuvent engager la garantie décennale (une réponse
       PAR DEVIS, `devis.engage_decennale`), quand l'acompte ou les arrhes
       sont payés (`devis.acompte_a_la_signature`), et, pour chaque LIGNE,
       si c'est une réparation urgente expressément demandée par le client
       (`devis_lignes.urgence`). Insérés, comme ceux de 2b-2, AVANT « leurs
       lignes » pour les deux réponses du devis, et DANS « leurs lignes »
       pour la marque d'une ligne : elle appartient à la ligne, pas au
       devis. « Expressément » est le mot de la loi (L. 221-28 8°) et celui
       de l'interrupteur : le texte ne dit pas moins que l'écran. Rien
       d'autre ne change : un motif n'est pas une décision automatique (il
       dit à l'artisan ce qui manque à son propre devis), et aucun texte ne
       promet quoi que ce soit sur l'urgence ou l'attestation — rien ne sort
       avant le lot 2c.

       LE PRIX DU DEVIS LUI-MÊME, étape 2b-4 (17/11/2026, annexe A.6 du
       cahier 2b-4 ; réponses du propriétaire du 16/11) : s'ils sont gratuits
       ou payants, et ce que coûte un devis payant (`devis.cout_devis_centimes`
       : vide, 0 ou un montant TTC). Inséré, comme les réponses de 2b-2 et
       2b-3, AVANT « leurs lignes », juste après la durée de validité.
       « Ce que coûte un devis payant » plutôt que « leur prix » : « leurs
       prix et leurs totaux », plus loin dans la même phrase, désigne les
       prix des LIGNES, et les deux se seraient lus l'un pour l'autre. Le
       cahier v1 hésitait entre deux tournures (« et leur prix », « et ce que
       coûte un devis payant ») : il n'en existe qu'UNE, et `verifier-legal`
       la compare mot pour mot, ENTIÈRE. Rien d'autre ne change : le point
       « Dites si le devis lui-même est gratuit ou payant » est un motif, pas
       une décision automatique, et aucun texte ne promet la mention imprimée
       — rien ne sort avant le lot 2c.

       LES DÉCHETS DU CHANTIER, étape 2b-5 (21/11/2026, cahier 2b-5 §4 ;
       décision Q4 = 1 du 17/11, réponses du propriétaire du 21/11). Deux
       insertions, et pas une de plus :
         - dans la phrase de « Mon entreprise », AVANT « et vos tarifs » :
           « vos lieux de dépôt des déchets (raison sociale, adresse, type
           d’installation) » — la table privée `emetteur_lieux_depot`
           (section 46.2 bis). « Adresse » couvre le code postal et la
           commune, « type d’installation » la précision d'un type
           « autre ». Posée avant « Aucun écran d’Opus ne les montre » :
           c'est ce qui range les lieux dans cette promesse, qui est vraie
           (une seule politique, `est_mon_entreprise`, rien pour
           l'administration ni pour `anon`) ;
         - dans la phrase des devis, AVANT « leurs lignes », juste après le
           moment du paiement : « s’il s’agit ou non de travaux sur un
           bâtiment ou de jardinage, ce que deviendront leurs déchets
           (quantité, tri, lieux de dépôt, coût estimé) ». « Ou non » (la
           relecture du 21/11, DROIT-R7) : sans lui, la phrase se lisait
           comme une condition — « SI c'est un bâtiment, nous collectons les
           déchets » —, alors que sous « Non » ce qui est écrit est gardé. La parenthèse est celle du
           cahier, mot pour mot. LA QUESTION, elle, a ses propres mots,
           ceux de l'écran (« S’agit-il de travaux sur un bâtiment, ou de
           jardinage ? ») : le cahier ne la nommait pas, et chaque question
           des étapes précédentes a les siens (« à quel titre le client
           commande », « si leurs travaux peuvent engager votre garantie
           décennale », « s’ils sont gratuits ou payants »). La rendre
           implicite dans « ce que deviendront leurs déchets » aurait tu une
           réponse qui change ce que la loi demande au devis. Ce qui reste
           sur le chantier (broyage, compostage) est ce que deviennent ces
           déchets : la tête de l'énumération le couvre. « Aucun dépôt » et
           « aucune collecte séparée » sont des réponses aux rubriques
           « lieux de dépôt » et « tri » — « Aucun dépôt » ne REMPLIT la
           rubrique des lieux que si le tri ne nomme aucune sorte qui part à
           part (décision du 21/11, question DROIT-R2), mais c'est toujours
           une donnée sur les lieux, que « lieux de dépôt » nomme.
       Les deux restent UNE phrase chacune : `verifier-legal` découpe celle
       des devis de « devis en préparation » au point suivant, et compare
       chaque colonne de `devis` lue dans le schéma à ses mots. Rien
       d'autre : ni « Ce que les autres voient de vous », ni « Vos tarifs et
       vos prix », ni une promesse d'impression.

       LE LABEL RGE ET LES SOUS-TRAITANTS, étape 2b-6 (24/11/2026, cahier
       2b-6 §4 ; décisions Q5, P1, P3 du 23/11, P11 à P14 du 24/11). Deux
       insertions, mot pour mot celles du cahier, et une phrase élargie :
         - dans la phrase de « Mon entreprise », juste APRÈS les lieux de
           dépôt (que `verifier-legal` garde intacts) et AVANT « et vos
           tarifs » : « vos signes de qualité (label RGE : l’organisme,
           l’intitulé, le numéro, les travaux couverts, la date de fin et le
           certificat), vos sous-traitants (nom ou raison sociale, numéro
           SIRET, s’ils détiennent un label RGE, pour quels travaux, jusqu’à
           quand, et leur justificatif) » — les deux tables privées
           `emetteur_labels` et `emetteur_sous_traitants` (sections 46.2 ter
           et 46.2 quater), chaque colonne lue dans le schéma par
           `verifier-legal`. Posées avant « Aucun écran d’Opus ne les
           montre » : c'est ce qui les range dans cette promesse, qui est
           vraie (une seule politique, `est_mon_entreprise`, rien pour
           l'administration ni pour `anon`) ;
         - dans la phrase des devis, juste APRÈS les déchets et AVANT
           « leurs lignes » : « les travaux d’économies d’énergie ou
           d’énergie renouvelable qu’ils comportent, ceux pour lesquels vous
           déclarez ne pas détenir de label RGE, et si une autre entreprise
           fera une partie ou la totalité de leurs travaux, et laquelle » —
           les quatre colonnes `devis.energie_*` (49.4 septies). « Ceux pour
           lesquels vous déclarez » : la déclaration se fait sur CE devis,
           travail par travail (P11), jamais une fois pour toutes ;
         - « Les attestations jointes, comme vos autres documents
           professionnels, sont aussi lisibles par l’administration d’Opus »
           nomme désormais les certificats des signes de qualité et les
           justificatifs des sous-traitants (cahier §4) : rangés dans
           `documents`, ils sont lisibles par l'administration comme toute
           pièce de cet espace (`schema.sql`, « lecture des documents par l
           administration »). Sans eux, « Aucun écran d’Opus ne les montre »
           aurait couvert le justificatif d'une AUTRE entreprise sans dire
           que l'administration peut le lire.
       Le RGE ne se lit, dans les textes, qu'ici et dans « Ce que les autres
       voient de vous » (la « Certification RGE » de la fiche publique, qui
       ne change pas) : `verifier-legal` le tient.

       LES DEVIS VALIDÉS, étape 2c-3b-4b (plan v2 de la reprise, §E.2 ;
       critiques M-9, M-10 et V2-c). Trois changements, et rien d'autre :
         - « vos devis en préparation eux-mêmes » devient « vos devis, en
           préparation ou validés, eux-mêmes » : l'ancre que `verifier-legal`
           découpe est désormais « devis, en préparation ou validés » ;
         - « son numéro et sa date de validation » entre DANS la phrase des
           devis, avant son point : c'est elle que `verifier-legal` compare
           aux colonnes de `devis` lues dans le schéma, et les quatre de la
           validation (`annee`, `rang`, `numero`, `remis_le`) y ont désormais
           leur place. Puis UNE phrase pour la copie figée (`devis_figes`),
           dite ENTIÈRE — ce que la page porte et qu'elle n'imprime pas
           compris : la façon dont le numéro de TVA a été reconnu ou déclaré,
           l'emplacement des pièces —, le document et le compteur ;
         - « Votre logo, lui, est rangé dans un espace privé à part » devient
           « Votre logo et les documents de vos devis validés, eux, sont
           rangés dans des espaces privés à part » : aucune politique de
           l'espace `devis` ne s'ouvre à l'administration (section 56).

       LA RÉPONSE DU CLIENT, étape 2c-5a (cahier 2c-5 v2 §6.1 ; Q2 = A, le
       jour et la façon) : À LA FIN de la phrase des devis, avant son point —
       « et, si vous la notez, la réponse de votre client à un devis validé
       (accepté, refusé, ou des modifications demandées), le jour où vous
       avez eu son accord et de quelle façon, et la date à laquelle Opus a
       enregistré votre note » —, mot pour mot le fragment du cahier. Les
       colonnes de `devis_suites` (section 57.2), chacune lue dans le schéma
       par `verifier-legal` : `suite`, `accord_le`, `accord_moyen`, `note_le`
       (posée par la base). La phrase reste UNE phrase : `verifier-legal` la
       découpe de « devis, en préparation ou validés » au point suivant. Elle
       est avant « Aucun écran d’Opus ne les montre », qui la couvre : une
       seule politique, `pro_id in (select mes_entreprises())`, rien pour
       l'administration ni pour `anon`.

       LA NOUVELLE VERSION D'UN DEVIS, étape 2c-5b (cahier 2c-5 v2 §6.1) : À
       LA FIN de la même phrase, après la réponse notée et avant son point —
       « et, pour une nouvelle version, le numéro et la date du devis auquel
       elle fait suite » —, mot pour mot le fragment du cahier. Ce sont deux
       colonnes de `devis` (`remplace_numero`, `remplace_jour`, 49.4 nonies),
       que `verifier-legal` lit dans le schéma ; la troisième,
       `remplace_id`, est le lien vers ce devis. La phrase reste UNE phrase. */
    texte: 'Votre adresse électronique et votre mot de passe (chiffré : '
      + 'personne, chez Opus, ne peut le lire). Votre nom, votre ville et '
      + 'votre code postal. Les coordonnées géographiques APPROXIMATIVES de '
      + 'votre commune — celles de la mairie, pas de votre domicile — qui '
      + 'servent au tri par distance. Votre téléphone, si vous le renseignez. '
      + 'Vos photos, vidéos, textes, commentaires, avis, messages, demandes et '
      + 'annonces. Ce que vous faites dans Opus : vos « j’aime », les professionnels que vous '
      + 'suivez, les publications que vous enregistrez et celles que vous avez regardées, les '
      + 'personnes que vous bloquez, vos signalements, vos partenariats entre professionnels, vos '
      + 'réponses aux demandes et aux annonces, vos notifications, vos demandes de changement de '
      + 'métier et les spécialités que vous proposez, vos chantiers, ce que votre agent a fait '
      + 'pour vous et le nom que vous lui donnez, la date de votre dernière visite de l’onglet '
      + 'Demandes, et la version des conditions que vous avez acceptée, avec sa date. À '
      + 'l’inscription, une copie de ce que vous avez rempli reste attachée à votre compte — '
      + 'notamment votre nom, votre commune et sa position, la version des conditions '
      + 'acceptée, et pour un professionnel son entreprise, son numéro SIRET et ses métiers ; '
      + 'si vous avez demandé à la main l’ouverture d’un compte professionnel, cette demande '
      + 'et son numéro SIRET ; seul le type de compte y est tenu à jour. Si vous remettez en avant une de vos publications : la date de cette '
      + 'remise en avant, enregistrée avec la publication — comme le reste de la publication, '
      + 'elle peut être lue par toute personne qui la consulte —, et l’historique de vos '
      + 'remises en avant (leur date, et la publication concernée tant qu’elle existe), que '
      + 'l’application ne montre qu’à vous. Pour un compte professionnel : votre justificatif '
      + 'd’existence légale et votre attestation d’assurance ; le numéro SIRET de '
      + 'votre entreprise, et ce que le répertoire Sirene de l’INSEE en dit au moment '
      + 'de la consultation — dénomination, nom commercial, le nom complet tel que le '
      + 'répertoire le publie (pour un entrepreneur individuel : vos nom et prénoms), '
      + 'forme juridique, date de création, code d’activité, commune et adresse de '
      + 'l’établissement — ; et le numéro de TVA intracommunautaire que publie la DGFiP, '
      + 's’il en existe un — sinon, celui que vous écrivez vous-même, et la date à laquelle '
      + 'VIES, le service de la Commission européenne, l’a reconnu — ou, s’il le refuse ou ne '
      + 'répond pas à trois contrôles, votre déclaration sur l’honneur, son texte et sa date. '
      + 'Ces informations sont rangées '
      + 'à part de votre fiche : '
      + 'seuls vous et l’administration d’Opus pouvez les lire. Un numéro saisi à la '
      + 'main dans l’ancien champ « SIRET » de la fiche, avant le 15/10/2026, n’est plus '
      + 'lisible que par vous et l’administration d’Opus, et ne s’affiche nulle part '
      + 'dans l’application. Si vous demandez l’ouverture d’un compte '
      + 'professionnel à la main : le numéro saisi, la raison pour laquelle la '
      + 'consultation automatique n’a pas abouti, votre message, et le justificatif '
      + 'que vous choisissez de joindre. Quand un numéro SIRET est consulté au '
      + 'répertoire, une empreinte chiffrée de l’adresse IP de l’appareil est '
      + 'enregistrée pour limiter le nombre d’essais ; l’adresse elle-même n’est pas '
      + 'rangée dans la base d’Opus. Si vous êtes professionnel, pour vos devis : votre '
      + 'immatriculation, votre capital, vos assurances et leurs attestations, votre '
      + 'médiateur, vos garanties, vos conditions de paiement, d’exécution et de '
      + 'réclamation, vos lieux de dépôt des déchets (raison sociale, adresse, type '
      + 'd’installation), vos signes de qualité (label RGE : l’organisme, l’intitulé, le '
      + 'numéro, les travaux couverts, la date de fin et le certificat), vos sous-traitants (nom '
      + 'ou raison sociale, numéro SIRET, s’ils détiennent un label RGE, pour quels travaux, '
      + 'jusqu’à quand, et leur justificatif), la présentation choisie pour vos devis et votre logo si vous en '
      + 'envoyez un, et vos tarifs (frais de déplacement, taux horaire et son décompte, '
      + 'majoration de nuit et de week-end, prix du devis) ; et vos devis, en préparation ou '
      + 'validés, eux-mêmes : leur objet, le lieu et le délai des travaux, une éventuelle retenue de '
      + 'garantie, leur réduction, leur acompte et sa nature, leur durée de validité, s’ils sont '
      + 'gratuits ou payants, et ce que coûte un devis payant, à quel '
      + 'titre le client commande, si les travaux portent sur un bâtiment neuf ou une '
      + 'transformation importante (et la date à laquelle vous l’avez confirmé), et s’ils font '
      + 'partie d’un chantier qui crée un bâtiment neuf, pour la TVA, si leurs travaux peuvent '
      + 'engager votre garantie décennale, quand l’acompte ou les arrhes sont payés, s’il '
      + 's’agit ou non de travaux sur un bâtiment ou de jardinage, ce que deviendront leurs déchets '
      + '(quantité, tri, lieux de dépôt, coût estimé), les travaux d’économies d’énergie ou '
      + 'd’énergie renouvelable qu’ils comportent, ceux pour lesquels vous déclarez ne pas détenir '
      + 'de label RGE, et si une autre entreprise fera une partie ou la totalité de leurs travaux, '
      + 'et laquelle, leurs '
      + 'lignes — et, pour chacune, si c’est une réparation urgente expressément demandée par le '
      + 'client —, leurs prix et leurs totaux, le client de votre carnet auquel ils '
      + 'sont rattachés et, s’il y a lieu, la demande ou l’urgence d’où ils viennent, et, pour un '
      + 'devis validé, son numéro et sa date de validation, et, si vous la notez, la réponse de '
      + 'votre client à un devis validé (accepté, refusé, ou des modifications demandées), le jour '
      + 'où vous avez eu son accord et de quelle façon, et la date à laquelle Opus a enregistré '
      + 'votre note, et, pour une nouvelle version, le numéro et la date du devis auquel elle fait '
      + 'suite. Quand vous validez un devis, Opus en '
      + 'garde aussi une copie figée : ce qui compose sa page ce jour-là — votre entreprise, votre '
      + 'client, ses lignes, ses totaux, sa présentation, l’emplacement dans vos espaces privés de '
      + 'votre logo et des pièces qu’elle cite, et les réponses qui décident de ce qu’elle porte, '
      + 'dont la façon dont votre numéro de TVA a été reconnu ou déclaré —, l’état d’Opus ce '
      + 'jour-là (en essai ou non), la version de l’application qui a composé la page et une '
      + 'empreinte de cette copie ; puis le document PDF qu’Opus en fabrique, avec son '
      + 'emplacement, sa taille, son empreinte et la date où il a été rangé ; et, pour chaque '
      + 'année, le dernier numéro donné à vos devis. Et votre '
      + 'base de postes : les phrases que vous y rangez, leur unité, si la fourniture est comprise '
      + 'et s’il s’agit de main-d’œuvre, le prix de référence que vous fixez et sa date, et le '
      + 'devis depuis lequel '
      + 'vous avez ajouté chaque poste. Aucun '
      + 'écran d’Opus ne les montre '
      + 'à quelqu’un d’autre que vous, sauf vos tarifs si vous choisissez de les afficher : ils '
      + 'deviennent alors lisibles par les particuliers qui ont un compte Opus ; ils ne '
      + 's’affichent ni aux autres artisans, ni dans l’espace d’administration, et la date à '
      + 'laquelle vous les affichez est enregistrée. C’est une barrière, pas un verrou : Opus ne '
      + 'vérifie pas l’identité des particuliers, et quelqu’un qui ouvre un compte particulier, '
      + 'un artisan compris, peut les lire. Les attestations jointes, les certificats de vos '
      + 'signes de qualité et les justificatifs de vos sous-traitants, comme vos autres documents '
      + 'professionnels, sont aussi lisibles par l’administration d’Opus. Votre logo et les documents '
      + 'de vos devis validés, eux, sont rangés dans des espaces privés à part, que les outils de '
      + 'l’administration d’Opus ne lisent pas. Si vous répondez ou '
      + 'avez répondu aux urgences : votre métier d’urgence, votre rayon d’intervention et votre '
      + 'délai d’arrivée habituel, et si vous y répondez encore, lisibles par les utilisateurs '
      + 'connectés d’Opus — plus par un visiteur sans compte —, même après avoir cessé d’y '
      + 'répondre ; ce '
      + 'délai s’affiche avec vos tarifs aux personnes qui cherchent une urgence près de chez '
      + 'elles. Pour vos tarifs, vos prix et votre base de postes, l’éditeur prend en plus un '
      + 'engagement '
      + 'écrit dans les conditions d’utilisation (« Vos tarifs et vos prix »).',
  },
  {
    titre: 'Ce que d’autres écrivent sur vous',
    /* L'ARTICLE 14 (lot S-d, 30/10/2026 ; critique « droit » du cahier,
       DROIT-10 et DROIT-19) : la politique ne disait nulle part qu'Opus garde
       des informations sur vous que d'AUTRES y écrivent, ni d'où elles
       viennent. Les nommer sous « Ce que nous collectons » aurait présenté
       comme recueilli AUPRÈS de vous ce qui vient d'un tiers. Leur liste suit
       les clés de l'export (`mes_donnees()`, section 42) : avis reçus,
       messages reçus, notifications, réponses à vos demandes et à vos
       annonces, signalements qui visent vos contenus, décisions de
       l'administration, et pour un artisan les demandes qu'on lui adresse. */
    texte: 'Opus garde aussi des informations sur vous que d’autres personnes y écrivent, '
      + 'et c’est d’elles qu’elles viennent : les avis laissés sur votre fiche si vous êtes '
      + 'artisan ; les messages qu’on vous envoie, les commentaires sous vos publications, '
      + 'les réponses à vos commentaires et celles qui suivent les vôtres dans une même '
      + 'discussion, et les notifications qu’ils déclenchent chez vous ; '
      + 'les réponses des professionnels à vos demandes et à vos annonces ; si vous êtes '
      + 'artisan, les demandes de devis, de rappel ou d’urgence qu’un client vous envoie ; les '
      + 'signalements qui visent un de vos contenus — leur motif, leur état, et le court '
      + 'extrait qu’Opus relève lui-même de ce contenu au moment du signalement ; et les '
      + 'décisions que l’administration d’Opus prend sur votre fiche professionnelle, votre '
      + 'demande d’ouverture de compte professionnel, vos demandes de métier, les spécialités '
      + 'que vous proposez ou votre entreprise, avec leur motif. Tout cela figure dans '
      + '« Récupérer mes données », dans les limites que précise « Vos droits », sauf ce '
      + 'qu’énumère sa liste fermée — dont l’identité de qui a signalé un de vos contenus.',
  },
  {
    titre: 'Ce que les autres voient de vous',
    /* LOT S-d, ÉTAPE M2 (02/11/2026). Écrite TABLE PAR TABLE d'après les
       règles réelles de la base (`pg_policies` et les droits de colonne,
       relevés sur une base rejouée), avec la charpente de « Vos tarifs et
       vos prix » : d'abord ce que les autres utilisateurs peuvent lire, puis
       l'administration et l'éditeur. Elle dit ce que la BASE permet, pas
       seulement ce que les écrans affichent : un client modifié lit tout ce
       que la base lui laisse lire.

       À tenir à jour : une table, une colonne ou une règle de lecture
       nouvelle se relit contre ce texte, dans le même lot. `verifier-legal`
       en garde l'empreinte, et `verifier-lectures` la liste des colonnes
       ouvertes de `users` et des fiches pro (USERS_OUVERTES, PRO_FERMEES).

       ÉTAPE 2c-4 (cahier 2c-4 v3 §8.2, DROIT-m6) : une phrase à la fin.
       ÉCART AU CAHIER, dit dans le commit : le cahier écrivait « ne sortent
       de ces espaces que quand vous les envoyez vous-même à votre client ».
       C'est plus que ce que fait le code : « Rouvrir le document » télécharge
       aussi le document sur le téléphone (`devis-ouverts/`), et
       l'administration d'Opus lit l'espace `documents`, où vivent les pièces
       (la phrase qui précède le dit). Ce qui est vrai, et ce que la section
       veut dire — qui d'AUTRE voit quoi — : le client ne les voit que par
       l'envoi de l'artisan (aucun écran d'Opus ne les lui montre ; une fiche
       du carnet n'a aucun lien vers un compte). */
    texte: 'Voici qui peut lire quoi, que l’on ait un compte Opus ou non. C’est la base de données '
      + 'd’Opus qui le tient, pas seulement l’écran. Sans compte, un visiteur ne voit aucun '
      + 'particulier : ni son nom, ni sa photo, ni sa ville. Il voit les fiches des '
      + 'professionnels, leurs publications et leurs chantiers, les commentaires et les avis — '
      + 'sans le nom des particuliers qui les ont écrits.\n\n'
      + 'Avec un compte, chacun voit le nom, la photo et le type de compte (particulier ou '
      + 'professionnel) de chacun. La ville d’un particulier, sur son profil, ne se lit que par '
      + 'lui-même et par les professionnels connectés — sauf si l’un a bloqué l’autre ; son '
      + 'code postal et sa date d’inscription, par aucun autre utilisateur. Les demandes qu’un '
      + 'particulier publie — avec son nom et sa photo, leur texte, leur commune et sa '
      + 'position, leur code postal, leur budget et leurs photos — se lisent par tous les '
      + 'professionnels connectés, sauf blocage, y compris une fois refermées. Une demande de '
      + 'devis, de rappel ou d’urgence ne se lit que par celui qui l’envoie et par l’artisan à '
      + 'qui elle est adressée, avec tout ce qu’elle contient, dont le numéro de téléphone qui '
      + 'y est écrit. La réponse d’un professionnel à une demande se lit par lui et par la '
      + 'personne qui a publié la demande, même si l’un a bloqué l’autre. Vos messages se '
      + 'lisent par vous et par la personne avec qui vous échangez ; si l’un d’eux est signalé, '
      + 'l’administration d’Opus en lit un court extrait. Vos « j’aime », les professionnels '
      + 'que vous suivez, les publications que vous enregistrez et celles que vous avez '
      + 'regardées, et vos notifications ne se lisent que par vous ; seuls des NOMBRES sont '
      + 'lisibles par les autres — les « j’aime » et les vues d’une publication, les abonnés '
      + 'd’un professionnel. La liste des personnes que vous bloquez ne se lit que par vous, '
      + 'mais une personne que vous avez bloquée peut s’en apercevoir (« Bloquer quelqu’un », '
      + 'dans les conditions d’utilisation). Un blocage, dans un sens comme dans l’autre, '
      + 'masque aussi à l’autre personne vos chantiers, vos annonces, vos demandes, vos tarifs '
      + 'affichés, vos partenariats avec d’autres professionnels et vos avis — sauf un avis que '
      + 'vous avez écrit sur elle, si elle est artisan : elle le lit toujours —, et, si vous '
      + 'êtes particulier, la ville de votre profil.\n\n'
      + 'Si vous êtes professionnel, votre fiche se lit par tous, visiteurs compris : le nom de '
      + 'votre profil et celui de votre entreprise, vos métiers et vos spécialités, vos années '
      + 'd’expérience, votre commune, son code postal et sa position, votre zone '
      + 'd’intervention, vos horaires, votre présentation et vos réalisations, votre photo et '
      + 'votre bannière, vos notes, votre nombre d’avis et d’abonnés, votre téléphone et votre '
      + 'e-mail de contact si vous les renseignez, votre badge, l’état et les dates de vos '
      + 'justificatifs et de leur vérification (reçu, à jour, refusé — jamais le document '
      + 'lui-même ni le motif d’un refus ; l’adresse interne où chaque pièce est rangée ne '
      + 'permet pas de l’ouvrir), et le nom que vous donnez à votre agent. Passer en compte '
      + 'professionnel rend donc publics le nom de votre profil et votre commune. Huit '
      + 'informations de la fiche ne se lisent que par vous (et, pour certaines, par '
      + 'l’administration d’Opus) : le motif d’un refus de vérification, la date d’une '
      + 'suspension du badge, la date de votre dernière visite de l’onglet Demandes, le nombre '
      + 'de fois où la fenêtre « nommez votre agent » vous a été proposée, un ancien numéro '
      + 'SIRET saisi à la main, le numéro RGE que vous déclarez, le code de votre commune '
      + 'utilisé par l’INSEE et la date de création de la fiche. Les annonces de la Place des '
      + 'pros se lisent par les professionnels connectés, sauf blocage ; une réponse à une '
      + 'annonce, par son auteur et, sauf blocage, par celui de l’annonce. Un partenariat '
      + 'accepté se lit par les utilisateurs connectés, sauf blocage ; une demande de '
      + 'partenariat, par les deux professionnels concernés. La disponibilité aux urgences — '
      + 'métier d’urgence, rayon, délai — se lit par les utilisateurs connectés ; les tarifs, '
      + 'seulement s’ils sont affichés, et seulement par les particuliers connectés (« Vos '
      + 'tarifs et vos prix », dans les conditions d’utilisation).\n\n'
      + 'Les photos et les vidéos que vous publiez — photo de profil, bannière, publications, '
      + 'photos d’une demande ou d’une annonce — sont rangées à une adresse publique : '
      + 'quiconque la connaît peut les ouvrir ; vos justificatifs, les pièces jointes des '
      + 'messages, le logo de vos devis et les documents de vos devis validés, eux, sont rangés dans '
      + 'des espaces privés. L’administration d’Opus lit en '
      + 'plus ce que ses outils lui montrent : les fiches à contrôler et leurs justificatifs ; '
      + 'les signalements, avec un court extrait du contenu signalé ; les demandes d’ouverture '
      + 'de compte professionnel, avec le nom, la ville et la date d’inscription de la personne '
      + 'qui la demande ; les demandes de changement de métier et les spécialités proposées, '
      + 'avec le nom de leur auteur ; et l’entreprise rattachée à chaque compte professionnel. '
      + 'L’éditeur d’Opus, qui administre la base de données, pourrait techniquement lire '
      + 'davantage avec les outils d’administration de l’hébergeur ; pour vos tarifs et vos '
      + 'prix, il prend l’engagement écrit dans les conditions d’utilisation. Votre client ne voit '
      + 'le document d’un devis validé et les pièces qu’il cite que quand vous les lui envoyez '
      + 'vous-même, depuis votre téléphone.',
  },
  {
    titre: 'Ce que nous ne collectons pas',
    /* ÉTAPE 2c-4 (cahier 2c-4 v3 §8.2, DROIT-m3) : une phrase à la fin. Opus
       RÉDIGE le message proposé (`messageDAccompagnement`), que l'artisan
       peut changer avant qu'il parte, et reçoit de la feuille l'identifiant
       de l'application choisie, qu'il n'affiche ni ne garde
       (`issueDuPartage`) — d'où « tel que vous l’envoyez » et « ne garde
       pas ».

       ÉTAPE 2c-5a (cahier 2c-5 v2 §6.1) : une phrase à la fin, mot pour mot
       celle du cahier — « Opus ne recueille pas la signature de votre
       client : quand vous notez qu’il a accepté un devis, c’est votre
       déclaration. » Vrai : la note se pose d'un appui de l'artisan
       (`noterLaReponse`), et aucune table ne garde une signature ni une
       copie de l'accord (Q2 = A). « Qu’il a accepté » est dans une phrase
       permise de la règle de 2c-5 (`PERMISES_2C5`) : c'est ce que l'artisan
       note, jamais ce qu'Opus affirme. */
    texte: 'Aucune publicité ciblée, aucun traceur publicitaire, aucun outil '
      + 'de mesure d’audience tiers. Opus ne vend ni ne loue vos données à '
      + 'personne. Votre position n’est jamais relevée par votre téléphone, et la carte '
      + 'ne connaît que votre commune. Pour un compte professionnel, l’adresse de votre '
      + 'établissement telle que le répertoire Sirene la publie est conservée dans un '
      + 'espace privé, lisible par vous et l’administration d’Opus ; elle ne s’affiche '
      + 'qu’à vous, dans « Mon entreprise ». Quand vous envoyez un devis, Opus ne sait pas à qui, '
      + 'ne voit pas le message tel que vous l’envoyez, et ne garde pas l’application choisie. '
      + 'Opus ne recueille pas la signature de votre client : quand vous notez qu’il a accepté un '
      + 'devis, c’est votre déclaration.',
  },
  {
    titre: 'Vos documents professionnels',
    /* LES PIÈCES DU LABEL RGE (étape 2b-6, cahier §4, critique DROIT-11) :
       le certificat d'un signe de qualité et le justificatif d'un
       sous-traitant vivent dans le MÊME espace privé que l'attestation
       d'assurance (`documents`, un niveau sous le dossier du compte), donc
       sous les mêmes règles : lisibles par l'administration d'Opus, jamais
       affichés publiquement. Leur finalité est la même que celle de
       l'attestation jointe dans « Mon entreprise » : accompagner vos devis
       — une finalité, pas un envoi, rien ne sort avant le lot 2c. Le
       justificatif d'un sous-traitant est la pièce d'une AUTRE entreprise :
       « Les clients que vous enregistrez » le dit, et « Combien de temps »
       dit qu'il reste dans l'espace privé quand on retire le sous-traitant. */
    /* DEUX PHRASES DE FINALITÉ, et non une énumération collective (relecture
       DROIT6-4, 24/11/2026) : « servent au contrôle du badge vérifié, à
       l'examen d'une demande… et, pour…, à accompagner vos devis » prêtait
       aux certificats et aux justificatifs — la pièce d'une AUTRE
       entreprise, pour ces derniers — une finalité qu'ils n'ont pas :
       aucune fonction de l'administration ni le badge ne lisent
       `emetteur_labels` ni `emetteur_sous_traitants`. */
    texte: 'Le Kbis, l’extrait d’immatriculation, l’attestation d’assurance, les certificats de '
      + 'vos signes de qualité et les justificatifs de vos sous-traitants sont '
      + 'rangés dans un espace PRIVÉ, lisible par vous et par l’administration d’Opus '
      + 'seulement. Ils ne sont jamais affichés publiquement. Les pièces de votre profil (le '
      + 'Kbis ou l’extrait d’immatriculation, l’attestation d’assurance) servent au contrôle du '
      + 'badge vérifié et à l’examen d’une demande d’ouverture de compte professionnel — '
      + 'dont le justificatif suit les mêmes règles, et ne passe jamais par la '
      + 'messagerie. L’attestation d’assurance, les certificats de vos signes de qualité et les '
      + 'justificatifs de vos sous-traitants que vous joignez dans « Mon entreprise » servent à '
      + 'accompagner vos devis. Opus prépare ceux qu’un devis validé cite, pour qu’ils '
      + 'l’accompagnent quand vous l’envoyez à votre client.',
  },
  {
    titre: 'Pourquoi, et sur quelle base',
    /* LA BASE DE POSTES, lot P (24/10/2026) — critique « droit » du cahier,
       CD5. Une finalité se fixe à la PREMIÈRE collecte, et un intérêt futur
       (une base commune entre artisans, un agent qui lirait les postes) ne
       s'annonce pas pour se couvrir : il doit être « réel et actuel »
       (`docs/DONNEES-DES-ARTISANS.md`). D'où une finalité ÉTROITE — ce que
       l'écran fait aujourd'hui, et rien d'autre : proposer les phrases et
       les prix de référence pendant le chiffrage, et signaler un écart. Le
       jour où la base servira à autre chose, ce sera une finalité nouvelle,
       annoncée avec SA case.

       « UN NUMÉRO QU'AUCUNE ADMINISTRATION NE RECONNAÎT » DEVENAIT FAUX
       (étape 2b-2, critique « droit » B2) : un numéro déclaré sur l'honneur
       s'imprime alors que VIES ne le reconnaît pas. La phrase est récrite
       ENTIÈRE, et la déclaration a sa propre base. Le compte des contrôles
       restés sans réponse (décision P5 du 09/11) est un traitement nouveau,
       que le cahier ne nommait pas ici : il a sa phrase, et sa base.

       ÉTAPE 2c-5a (cahier 2c-5 v2 §6.1) : une phrase APRÈS celle de 2c-4 (le
       téléchargement pour l'envoi), et avant la remise en avant — « Noter
       la réponse de votre client à un devis validé, et garder cette note :
       exécution du contrat. » Mot pour mot la phrase du cahier ; la note
       est un service rendu à l'artisan (classer ses devis), rien d'autre. */
    texte: 'Faire fonctionner le service et votre compte : exécution du '
      + 'contrat. Modérer les contenus et prévenir les fraudes : intérêt '
      + 'légitime, et obligation légale pour un service en ligne ouvert au '
      + 'public. Contrôler les documents du badge vérifié : votre '
      + 'consentement, que vous donnez en les envoyant. Consulter le répertoire Sirene '
      + 'pour un compte professionnel : exécution du contrat — c’est la condition '
      + 'd’ouverture d’un compte professionnel — et intérêt légitime à prévenir les faux '
      + 'profils. Examiner une demande d’ouverture à la main : mesures précontractuelles '
      + 'prises à votre demande. Limiter le nombre de consultations par appareil : '
      + 'intérêt légitime, protéger le service contre les abus. Faire contrôler par VIES '
      + 'le numéro de TVA que vous écrivez, et le garder : exécution du contrat — c’est ce '
      + 'qui permet de l’imprimer sur vos devis — et intérêt légitime à ce qu’un devis ne '
      + 'porte pas un numéro que ni l’administration ne reconnaît, ni l’entreprise n’a '
      + 'déclaré sur l’honneur comme le sien. Garder votre déclaration sur l’honneur, son '
      + 'texte et sa date : exécution du contrat — c’est ce qui permet d’imprimer ce numéro '
      + 'sur vos devis — et intérêt légitime à garder la trace de votre engagement. Limiter '
      + 'le nombre de ces contrôles par compte : intérêt légitime, protéger le service et '
      + 'VIES contre les abus. Compter ceux auxquels VIES n’a pas répondu, pour vous proposer '
      + 'la déclaration sur l’honneur après trois : exécution du contrat. Vous proposer, '
      + 'pendant que vous chiffrez, les phrases et les prix de '
      + 'référence de votre base de postes, et vous signaler un écart avec ce prix : '
      + 'exécution du contrat. Garder la présentation de vos devis et votre logo, et imprimer ce '
      + 'logo sur vos devis : exécution du contrat. Valider et numéroter vos devis, garder leur copie '
      + 'figée, leur document et le compteur de leurs numéros : exécution du contrat — c’est ce qui '
      + 'fait d’un devis un document daté qui ne change plus — et intérêt légitime à ce qu’un numéro '
      + 'ne soit jamais donné deux fois dans votre compte. Télécharger sur votre téléphone le document '
      + 'd’un devis validé et ses pièces, pour que vous les transmettiez à votre client : exécution '
      + 'du contrat. Noter la réponse de votre client à un devis validé, et garder cette note : '
      + 'exécution du contrat. Remettre en avant vos publications et appliquer ses limites '
      + '— une fois tous les sept jours par publication, trois sur sept jours par '
      + 'professionnel — : exécution du contrat.',
  },
  {
    /* L'ARTICLE 22 DU RGPD — relecture « droit » du plan, constat 5. Refuser
       un compte professionnel est une décision automatisée qui peut
       affecter quelqu'un : il faut l'annoncer, et dire comment la faire
       revoir par un humain. Vrai dès ce lot, puisque la porte de secours
       existe ; aucun délai n'est promis, parce qu'aucun n'est tenu.

       LE N° DE TVA GAGNE UNE PORTE DE SORTIE (étape 2b-2, décisions du
       09/11 et P5). « Aucune vérification par un humain n'existe encore »
       était vrai et le reste — « personne chez Opus ne revoit les refus de
       VIES » —, mais la règle n'est plus sans issue : l'artisan peut
       déclarer le numéro sur l'honneur, et RETIRER cette déclaration. Le
       texte dit honnêtement ce qu'Opus contrôle (la forme, et que le
       numéro désigne bien son entreprise) et ce qu'il ne contrôle pas (que
       le numéro lui a été attribué) — critique « droit » M6 ; « quelques
       heures après un refus », parce qu'un refus est retenu trois heures
       (M5) ; et les clients qu'Opus traite comme des particuliers (I10),
       puisque le blocage de 2c vaudra pour eux aussi. Si la réponse est
       « pour son entreprise, dans son activité principale », la mention
       n'est plus comptée : le texte ne la promet donc que pour ceux-là.

       ÉTAPE 2c-3b-4b : seul le temps change. Le refus n'est plus à venir —
       « quand Opus permettra de remettre des devis » — : la base refuse de
       valider un devis tant que la liste « Pour le remettre » n'est pas vide
       (`valider_devis`, OP030), et `conso_tva_intra` y compte pour ces
       clients-là seulement (`cas-remise.json`, cas 77). */
    titre: 'Une décision automatique, et comment la faire revoir',
    texte: 'Quand vous ouvrez un compte professionnel, le numéro SIRET est consulté '
      + 'automatiquement au répertoire Sirene de l’INSEE : s’il n’y est pas trouvé, si '
      + 'l’établissement est fermé ou si l’entreprise a cessé son activité, le compte '
      + 'professionnel n’est pas ouvert. Cette décision peut toujours être revue par un '
      + 'humain : « Demander une vérification à la main » dépose votre demande dans '
      + 'l’application, où l’administrateur d’Opus la lit et vous répond par vos '
      + 'notifications et par la messagerie d’Opus. Vous pouvez y expliquer votre '
      + 'situation. Le numéro de TVA que vous écrivez suit une autre règle, et c’est une '
      + 'règle d’Opus : Opus le fait contrôler par VIES, le service de la Commission '
      + 'européenne qui interroge l’administration fiscale française. S’il le reconnaît, '
      + 'Opus l’imprime sur vos devis. S’il le refuse, ou s’il ne répond pas à trois '
      + 'contrôles en plus d’une heure, vous pouvez déclarer sur l’honneur que ce numéro est '
      + 'celui que l’administration fiscale a attribué à votre entreprise : Opus garde cette '
      + 'déclaration, son texte et sa date, et imprime alors ce numéro sur vos devis. Cette '
      + 'déclaration vous engage. Opus contrôle la forme du numéro et qu’il désigne bien '
      + 'votre entreprise, mais pas qu’il vous a été attribué ; et personne chez Opus ne '
      + 'revoit les refus de VIES. Vous pouvez retirer votre déclaration tant que c’est elle qui '
      + 'fait imprimer ce numéro sur vos devis. Si VIES reconnaît ensuite ce même numéro, elle '
      + 'reste jointe à sa preuve et ne peut plus être retirée ; elle reprend effet s’il le '
      + 'refuse de nouveau, et vous pouvez alors la retirer. Tant '
      + 'que vous n’avez ni numéro reconnu ni déclaration, au régime réel de TVA, « Mon '
      + 'entreprise » vous signale qu’il manque une information pour vos devis à des '
      + 'particuliers, et Opus ne vous laisse pas en valider un pour un particulier, ni pour '
      + 'un client qu’Opus traite comme tel — une '
      + 'association, une copropriété, une société civile, ou une entreprise de 5 salariés '
      + 'au plus pour des travaux hors de son activité principale —, tant qu’elle manque. '
      + 'Votre service des impôts des entreprises peut activer ou corriger votre numéro '
      + 'auprès de l’administration fiscale, et vous pouvez le faire contrôler de nouveau, '
      + 'quelques heures après un refus. Si vous relevez en réalité de la franchise en base '
      + 'de TVA, choisissez-la dans « Mon entreprise » : ce numéro n’est alors pas demandé. '
      + 'Enfin, si vous remplacez ou retirez votre justificatif d’existence légale ou votre '
      + 'attestation d’assurance alors que votre badge est accordé, le badge est suspendu '
      + 'automatiquement, jusqu’à ce qu’une personne de l’administration d’Opus le rende ou le '
      + 'refuse, avec un motif. Pendant ce temps, votre '
      + 'fiche n’apparaît pas quand quelqu’un ne cherche que les professionnels vérifiés. '
      + 'Aucun délai d’examen n’est promis.',
  },
  {
    titre: 'Où vos données sont hébergées',
    texte: 'La base, les photos et les autres fichiers sont hébergés par Supabase à '
      + 'Londres (Royaume-Uni). Le Royaume-Uni ne fait plus partie de l’Union '
      + 'européenne, mais la Commission européenne a reconnu qu’il offre un '
      + 'niveau de protection équivalent : le transfert est donc autorisé '
      + 'sans formalité supplémentaire. Les vidéos et les musiques sont hébergées '
      + `par Cloudinary (${ou(PAYS_CLOUDINARY, '[à compléter : pays relevé dans la console Cloudinary]')}).`,
  },
  {
    /* LE RENVERSEMENT QUE LE CARNET DE CLIENTS APPORTE (section 41 de
       `schema.sql`, 11/10/2026).

       Partout ailleurs dans Opus, c'est l'éditeur qui est responsable du
       traitement : les données sont celles que ses utilisateurs ont écrites
       SUR EUX-MÊMES. Un carnet de clients, non — il porte le nom, le
       téléphone et l'adresse de personnes qui n'ont pas de compte et qui
       n'ont rien accepté. L'artisan en est donc le responsable, et Opus son
       SOUS-TRAITANT au sens de l'article 28 du RGPD.

       ON NE PEUT PAS ÉCRIRE CE CONTRAT ICI, et il ne faut pas essayer :
       l'article 28.3 énumère huit obligations à faire figurer dans un acte
       juridique, et une clause inventée engagerait la responsabilité du
       propriétaire. CLAUDE.md est formel : « ne jamais lui écrire des
       mentions légales de société ».

       Ce qu'on fait donc, et c'est honnête : on dit le droit, on dit ce qui
       manque, et on dit ce qui est VRAI techniquement — vérifié par les
       seize essais de la section 41. Et `npm run verifier-legal` refuse de
       passer si le statut quitte « essai » sans que cette clause existe. */
    titre: 'Les clients que vous enregistrez',
    /* LES DEVIS ENTRENT ICI — lot 1, 22/10/2026. Un devis rattache une fiche
       du carnet et porte souvent l'adresse des travaux, c'est-à-dire le
       domicile du client : les mêmes rôles (l'artisan responsable, Opus
       sous-traitant), les mêmes garanties — vérifiées par l'essai 49 : aucun
       autre artisan, aucun visiteur, aucun compte sans fiche, AUCUN
       administrateur ne lit un devis (cas 12, 28, 33). « Ni à votre client »
       est vrai par construction : une fiche du carnet n'a aucun lien vers un
       compte Opus (pas de `compte_id`, section 41).

       « Le seul artisan qui y tient un carnet ou y prépare des devis » :
       relevé par la forme le 21/10 (1 ligne dans `clients`, aucun devis — la
       section 49 n'est pas encore sur la vraie base). À RELIRE sur la vraie
       base avant d'appliquer (étape 9 du lot 1), par le nombre de `pro_id`
       distincts dans `clients` ET dans `devis` : le frère du propriétaire
       peut l'avoir rendue fausse. « Ou y prépare des devis » ajouté le 22/10
       (relecture « conformité » des étapes 4 à 7, mineur 3) : la phrase ne
       parlait que du carnet.

       LA BASE DE POSTES Y ENTRE AUSSI (relecture « textes », TEXTES7) :
       une phrase qui nomme un client est une donnée sur un tiers, dans le
       même rôle (l'artisan responsable, Opus sous-traitant). Le bloc
       d'historique du 24/10 le savait — l'acte de l'article 28.3 « devra
       couvrir la base de postes » — mais la section ne le disait pas, et le
       jour où `contratSousTraitance` passera à `true`, la branche affichée
       aurait décrit un contrat sans elle. Les DEUX branches la nomment, et
       `verifier-legal` les fait tourner toutes les deux.

       LES SOUS-TRAITANTS Y ENTRENT AUSSI (étape 2b-6, cahier §4, critique
       DROIT-11) : leur nom, leur SIRET et leur justificatif sont des
       données d'une AUTRE entreprise, souvent un entrepreneur individuel —
       une personne —, que l'artisan range seul, sous sa responsabilité.
       La phrase (`SOUS_TRAITANTS_D_UNE_AUTRE_ENTREPRISE`, et sa forme à la
       troisième personne pour la branche du contrat : relecture DROIT6-11)
       est dans les DEUX branches. Dans la branche affichée, elle vient
       APRÈS la garantie et N'EN RELÈVE PAS : « vous pouvez les supprimer à
       tout moment » et « ni dans l’espace d’administration » seraient faux
       pour leur justificatif (aucun client ne retire un fichier de
       `documents`, et l'administration lit cet espace). Elle dit elle-même
       ce qui vaut, pièce par pièce. Leur nom
       et leur SIRET, eux, ne sont lisibles que de l'artisan (une politique
       `est_mon_entreprise`), ce que « Ce que nous collectons » couvre déjà
       par « Aucun écran d’Opus ne les montre ». « Le seul artisan qui y
       tient un carnet ou y prépare des devis » se relit sur la vraie base
       APRÈS la migration de 2b-6, par la forme (cahier BASE-9).

       LE DOCUMENT QUI PART CHEZ LE CLIENT (étape 2c-4, cahier 2c-4 v3 §8.2,
       DROIT-M10) : « aucun écran d’Opus ne les montre … ni à votre client »
       et « ne les transmet à personne » restent vrais à la lettre, mais
       trompaient : avec « Envoyer à votre client », le document d'un devis
       validé part chez le client avec son nom, et la copie y reste. Une
       phrase dans CHAQUE branche, juste après la garantie (la branche
       affichée) ou après « … les efface sur demande. » (celle du contrat, à
       la troisième personne).

       LA RÉPONSE NOTÉE ENTRE DANS LA BRANCHE DU CONTRAT (étape 2c-5a,
       cahier 2c-5 v2 §6.1, DROIT-17 : l'article 28.3 du RGPD veut « le
       type de données ») : « …, les devis qu’il prépare, la réponse de ses
       clients qu’il y note et, quand une phrase y nomme un client, sa base
       de postes, contiennent des données personnelles sur des tiers ». Elle
       ne s'affiche pas tant que `contratSousTraitance` est faux ; la branche
       affichée parle déjà des devis de l'artisan, que la réponse suit.
       Décidé contre la copie figée de l'inventaire de la base de postes
       (`verifier-legal`), EN LE DISANT. */
    texte: !EDITEUR.contratSousTraitance
      ? 'Si vous êtes artisan, Opus vous permet de tenir un carnet de '
        + 'clients et de préparer des devis. Un devis se rattache à une fiche '
        + 'de votre carnet et porte souvent l’adresse des travaux, c’est-à-dire '
        + 'le domicile de votre client. Ces informations concernent des personnes qui, le '
        + 'plus souvent, n’ont pas de compte Opus : vous en êtes le responsable du traitement, et '
        + 'Opus n’en est que le sous-traitant (article 28 du RGPD). Il en va de même d’une phrase de '
        + 'votre base de postes qui nommerait un client. Le '
        + 'contrat qui doit encadrer cette relation n’est pas encore '
        + 'publié : Opus n’est pas ouverte au public, et le seul artisan '
        + 'qui y tient un carnet ou y prépare des devis est l’auteur de '
        + 'l’application lui-même.\n\nCe qui est déjà garanti '
        + 'par la base de données, et vérifié : parmi les utilisateurs d’Opus, '
        + 'votre carnet et vos devis ne sont lisibles que de vous ; aucun écran '
        + 'd’Opus ne les montre à '
        + 'quelqu’un d’autre — ni à un autre artisan, ni à votre client, ni à '
        + 'un visiteur, ni dans l’espace d’administration ; rien de leur '
        + 'contenu n’apparaît sur votre fiche publique, dans le fil ou dans '
        + 'une notification ; vous pouvez les exporter et les supprimer à '
        + 'tout moment ; et ils partent entièrement avec votre compte. Le document d’un devis '
        + 'validé porte le nom de votre client, et son adresse si sa fiche en a une. Quand vous le '
        + 'lui transmettez, c’est vous qui le faites, par l’application de votre téléphone que vous '
        + 'choisissez : Opus ne le transmet à personne, et ce que vous lui avez transmis reste chez '
        + 'lui, même si vous supprimez ensuite le devis ou votre compte.\n\n'
        + SOUS_TRAITANTS_D_UNE_AUTRE_ENTREPRISE + '\n\n'
        + CE_QUI_RESTE_D_UN_CLIENT
        + '\n\nUne exception à dire clairement : quand vous tapez '
        + 'l’adresse d’un client, ou le lieu des travaux d’un devis, et que '
        + 'l’application vous propose des '
        + 'suggestions, le texte en cours de saisie est envoyé à la Base '
        + 'Adresse Nationale, le service public français des adresses. Ce '
        + 'qui part, c’est l’adresse que vous tapez, et rien d’autre : '
        + 'jamais le nom de votre client, jamais son téléphone, jamais le '
        + 'fait que ce soit un client.'
      : 'Le carnet de clients d’un artisan, les devis qu’il prépare, la réponse de ses clients qu’il '
        + 'y note et, quand une phrase y nomme un client, sa base de postes, contiennent des données '
        + 'personnelles sur des tiers. L’artisan en est le responsable du '
        + 'traitement ; l’éditeur d’Opus agit comme sous-traitant au sens '
        + 'de l’article 28 du RGPD, dans les limites fixées par le contrat '
        + 'de sous-traitance qui lui est opposable. L’éditeur ne traite ces '
        + 'données que pour fournir le service, ne les transmet à personne '
        + 'd’autre — sauf l’adresse tapée dans un champ de lieu (l’adresse d’un '
        + 'client, le lieu des travaux d’un devis), envoyée à la Base Adresse '
        + 'Nationale pour proposer des suggestions —, et les restitue ou les '
        + 'efface sur demande. Le document d’un devis validé porte le nom du client, et son adresse '
        + 'si sa fiche en a une ; c’est l’artisan qui le lui transmet, par l’application de son '
        + 'téléphone qu’il choisit : l’éditeur ne le transmet à personne, et ce que l’artisan lui a '
        + 'transmis reste chez lui, même si le devis ou le compte de l’artisan est supprimé ensuite. '
        + SOUS_TRAITANTS_D_UNE_AUTRE_ENTREPRISE_CONTRAT + ' '
        + CE_QUI_RESTE_D_UN_CLIENT,
  },
  {
    titre: 'À qui vos données sont transmises',
    /* LA BASE ADRESSE NATIONALE MANQUAIT À CETTE LISTE depuis le premier
       jour, et ce n'était déjà pas juste : chaque champ de ville du projet
       l'interroge — l'inscription, le profil, une annonce, une demande, le
       SOS. Le lot du 11/10/2026 l'a rendu plus net en faisant proposer
       l'ADRESSE D'UN CLIENT, c'est-à-dire d'une personne qui n'a pas de
       compte et qui n'a rien accepté. Une section qui s'appelle « à qui vos
       données sont transmises » et qui oublie un destinataire ne vaut rien,
       même quand ce destinataire est un service public français.
       ÉTAPE 2c-4 (cahier 2c-4 v3 §8.2, DROIT-M9) : une phrase APRÈS celle des
       clauses contractuelles types — l'application que l'artisan choisit
       dans la feuille de partage n'est pas un prestataire d'Opus, et Opus ne
       lui transmet rien lui-même. */
    texte: 'Supabase, pour l’hébergement de la base et des fichiers. '
      + 'Cloudinary, qui compresse et héberge les vidéos et les musiques que vous '
      + 'publiez, et fabrique les montages. L’API Recherche d’entreprises de l’État '
      + '(recherche-entreprises.api.gouv.fr), qui publie le répertoire Sirene de '
      + 'l’INSEE, quand vous faites consulter un numéro SIRET : seul ce numéro y est '
      + 'envoyé, depuis les serveurs d’Opus — jamais votre nom, jamais votre adresse '
      + 'électronique, jamais votre adresse IP. La Base Adresse Nationale '
      + '(api-adresse.data.gouv.fr), le service public français des adresses, '
      + 'chaque fois qu’un champ de lieu vous propose des suggestions : seul '
      + 'le texte que vous êtes en train de taper y est envoyé — jamais votre '
      + 'nom, jamais celui de votre client, et rien n’y est conservé qui vous '
      + 'désigne. VIES (ec.europa.eu), le service de la Commission européenne qui '
      + 'interroge l’administration fiscale de chaque pays, quand vous faites contrôler le '
      + 'numéro de TVA de votre entreprise que l’annuaire ne publie pas : seul ce numéro y '
      + 'est envoyé, depuis les serveurs d’Opus — jamais votre nom, jamais votre adresse '
      + 'électronique, jamais votre adresse IP. C’est l’administration fiscale française '
      + 'qui y répond ; Opus ne garde de sa réponse que « reconnu » ou « refusé », et sa '
      + 'date, jamais le nom ni l’adresse qu’elle renvoie. Anthropic (États-Unis), UNIQUEMENT quand '
      + 'quelqu’un se sert de l’assistant, et seulement ce que chaque geste demande : quand vous '
      + 'touchez « Améliorer avec l’IA », le texte que vous avez écrit, avec le nom de votre '
      + 'entreprise, vos métiers, votre commune et vos années d’expérience ; avec l’assistant '
      + 'de présentation, ces mêmes informations et vos réponses à ses questions ; quand '
      + 'quelqu’un demande le résumé des avis d’un artisan, ces avis — leurs notes et leur '
      + 'texte, jamais le nom de leurs auteurs —, avec le nom de l’entreprise et son métier ; '
      + 'quand quelqu’un cherche un artisan avec l’assistant, sa recherche et les fiches '
      + 'publiques des artisans chargés dans l’application, jusqu’à 200 — leurs métiers, leur '
      + 'commune, leurs années d’expérience, leur note, leur présentation et l’identifiant '
      + 'technique de leur compte : si vous êtes '
      + 'artisan, votre fiche publique part ainsi quand N’IMPORTE QUI fait une recherche '
      + 'assistée ; quand un artisan fait raconter un de ses chantiers, le titre, la commune, '
      + 'son métier, et le texte et la date de ses publications. Rien de tout cela n’est utilisé pour entraîner de '
      + 'modèle. Ces '
      + 'transferts hors Union européenne reposent sur les clauses '
      + 'contractuelles types de la Commission européenne. Quand vous envoyez un devis à votre '
      + 'client, Opus ne le transmet à personne : votre téléphone ouvre sa feuille de partage, et '
      + 'c’est l’application que vous choisissez qui l’achemine, selon ses propres conditions — ce '
      + 'n’est pas un prestataire d’Opus.',
  },
  {
    titre: 'Combien de temps',
    /* « SIX MOIS, COMME LA LOI L'IMPOSE » ÉTAIT FAUX (relecture « droit »,
       constat 10) : en offre gratuite, Supabase garde ses journaux UN jour,
       et rien dans le dépôt ne fondait « la loi l'impose ». La phrase dit
       maintenant ce qui est vrai aujourd'hui. Et l'empreinte d'adresse IP
       n'a AUCUNE durée promise : le ménage n'a lieu qu'à l'occasion d'une
       consultation, donc personne ne peut garantir « 24 heures ».

       LOT 1 DU DEVIS (22/10/2026), critique « droit » I6 : le texte d'une
       demande était recopié dans l'objet d'un devis (`devisDepuisDemande`), et
       le nom, le téléphone et la commune d'un demandeur dans un carnet
       (« Ajouter à mes clients », section 41). DEPUIS LE 29/10/2026, le texte
       n'est plus recopié (il s'affiche par le lien, et part avec la demande) ;
       mais « Faire un devis » CRÉE la fiche du demandeur dans le carnet — son
       nom, son téléphone, la commune ou l'adresse du chantier — et les met
       dans le lieu des travaux du devis : c'est toujours ce que l'artisan « a
       repris », par son geste, et la phrase ci-dessous reste vraie. Ces copies SURVIVENT à la
       suppression du compte du particulier — c'est voulu (l'essai 49, cas
       23, l'exige : un devis ne perd pas son objet), et elles relèvent de
       l'artisan, responsable de son carnet. Le texte le dit, et dit à qui
       s'adresser. « À trois exceptions près » est retiré : une énumération
       qui annonce son nombre se trompe le jour où elle s'allonge. Et AUCUNE
       durée de conservation d'un devis n'est promise : la purge à un an est
       une décision du 17/10 dont le mécanisme est au lot 4.

       LES TROIS GENRES DE DEMANDE, et pas deux (relecture « conformité » des
       étapes 4 à 7, important 1) : « Ajouter à mes clients » est offert sur
       TOUTE demande reçue acceptée ou terminée, rappels compris — et une
       demande de rappel porte le nom et le téléphone écrits par le
       particulier. « De devis ou d'urgence » disait moins que la vérité ;
       `verifier-legal` tire désormais la liste des genres du CODE.

       LA BASE DE POSTES, lot P (24/10/2026) — critique « droit » CD9 et
       CD1 : aucune durée PROPRE (elle suit le compte, comme les devis), et
       une vérité qu'on croirait inverse : la clé du lien d'origine est
       `on delete set null`, donc supprimer un devis VIDE ce lien et laisse
       la phrase dans la base. Celui qui supprime un devis pour effacer un
       client doit le savoir.

       UNE PIÈCE RETIRÉE D'UNE FICHE RESTE (étape 2b-6, cahier §4, critique
       DROIT-11) : aucun client ne retire un fichier de l'espace privé
       `documents` (lot S-a, section 51) — retirer un signe de qualité, un
       sous-traitant, ou répondre « Non » à son label, retire la LIGNE, pas
       le fichier ; remplacer ou retirer une assurance, de même. Le fichier
       part avec le compte (la fonction Edge `compte` vide le dossier du
       compte). C'était déjà vrai des attestations, et les textes le
       taisaient. La phrase du cahier, mot pour mot ; aucune durée n'est
       promise au-delà du compte.

       ÉTAPE 2c-5a (cahier 2c-5 v2 §6.1) : une phrase après celle du
       compteur — « Une réponse que vous notez suit son devis. » — et AUCUNE
       durée : la réponse part avec son devis (`on delete cascade` sur
       `(devis_id, pro_id)`), donc avec le compte ; la purge à un an est
       reportée (Q6 = A).

       ÉTAPE 2c-5b (plan 2c-5b, §4) : une phrase après elle, APPROUVÉE MOT
       POUR MOT par le propriétaire le 29/12/2026 au soir (`docs/travail-2c-5/
       8-reponses.md`). Le numéro et la date de l'ancien devis sont recopiés
       dans la nouvelle version (58.1), et le lien n'est PAS une clé étrangère
       (49.4 nonies) : supprimer l'ancien ne les efface pas. Ils partent avec
       la nouvelle version, donc avec le compte. Aucune durée. */
    texte: 'Vos données sont conservées tant que votre compte existe. Mais quand une AUTRE '
      + 'personne supprime son compte, ce qui n’existait qu’avec elle part avec lui : vos '
      + 'conversations avec elle, vos propres messages compris ; les commentaires sous ses '
      + 'publications, les vôtres compris ; l’avis que vous aviez laissé sur sa fiche '
      + 'd’artisan ; les demandes de devis, de rappel ou d’urgence échangées avec elle ; vos '
      + 'réponses à ses demandes et à ses annonces, et les siennes aux vôtres ; vos j’aime, enregistrements et vues de ses '
      + 'publications, et vos abonnements de l’une à l’autre ; vos partenariats et vos blocages '
      + 'avec elle ; et les notifications qu’elle avait déclenchées chez vous. Ce qu’elle avait '
      + 'écrit chez vous — un avis sur votre fiche, un commentaire sous vos publications — reste, '
      + 'sans son nom, comme les réponses que vous aviez faites à ses commentaires chez '
      + 'd’autres ; et, si vous êtes artisan, les fiches de votre carnet et vos devis restent. '
      + 'À la suppression de votre compte, vos '
      + 'données sont effacées immédiatement, sauf ce qui '
      + 'suit : les avis et commentaires laissés chez d’autres sont conservés '
      + 'sans votre nom ; les signalements sont conservés sans le nom de celui qui les a '
      + 'déposés — avec, s’ils visaient un de vos contenus, le court extrait qu’Opus en '
      + 'avait relevé et l’identifiant technique de votre compte —, et aucune durée maximale ne peut encore être promise : leur effacement '
      + 'automatique n’existe pas, il sera construit avant l’ouverture d’Opus au public ; les décisions de l’administration qui vous '
      + 'concernent restent à son journal — la décision, le motif écrit par '
      + 'l’administrateur et, pour une entreprise, son numéro SIREN ; et ce que '
      + 'vous avez écrit à un artisan dans une demande — de devis, de rappel ou '
      + 'd’urgence — et '
      + 'qu’il a repris dans son carnet de clients ou dans un devis, relève de lui : '
      + 'la suppression de votre compte ne l’efface pas de ses documents — pour '
      + 'cela, adressez-vous à lui. Si vous êtes artisan, vos devis, en préparation ou '
      + 'validés, sont conservés tant que vous ne les supprimez pas, et partent avec votre '
      + 'compte ; un devis validé garde avec lui sa copie figée et son document. Votre base de '
      + 'postes aussi ; supprimer un devis ne retire pas les phrases '
      + 'que vous en avez rangées dans votre base. Le compteur des numéros de vos devis reste tant '
      + 'que votre compte existe, pour qu’un numéro ne soit jamais redonné à un autre devis de ce '
      + 'compte, et part avec lui. Une réponse que vous notez suit son devis. Une nouvelle version '
      + 'garde le numéro et la date du devis auquel elle fait suite, même si vous le supprimez. Si '
      + 'l’administration a retiré une entreprise à votre compte, son numéro SIREN '
      + 'reste en outre réservé, sans aucune autre information, jusqu’à ce que son '
      + 'titulaire en obtienne le rattachement : sans cela, il suffirait de '
      + 'supprimer son compte pour le reprendre. Une demande '
      + 'd’ouverture de compte professionnel, '
      + 'acceptée ou refusée, reste attachée à votre compte, apparaît dans « Récupérer '
      + 'mes données », et disparaît avec lui. Si elle est refusée, votre compte reste '
      + 'un compte particulier ; vous pouvez le supprimer à tout moment. Le résultat '
      + 'd’une consultation du répertoire et l’empreinte d’adresse IP qui l’accompagne '
      + 'sont effacés une fois leur durée d’usage passée, lors d’une consultation '
      + 'suivante : ce ménage n’a lieu qu’à cette occasion, aucune durée maximale ne '
      + 'peut donc être promise. Le numéro de TVA que VIES a reconnu, et la date de ce '
      + 'contrôle, restent attachés à votre compte et partent avec lui ; de même votre '
      + 'déclaration sur l’honneur, son texte et sa date. Elle est effacée si vous la '
      + 'retirez, ou remplacée si un autre numéro prend sa place — un numéro que vous '
      + 'déclarez, ou que VIES reconnaît ; si VIES reconnaît ensuite ce même numéro, elle '
      + 'reste jointe à sa preuve, et reprend effet s’il le refuse de nouveau. Pour limiter '
      + 'les contrôles auprès de VIES, Opus compte ceux de chaque compte, et retient quelques '
      + 'heures qu’un numéro vient d’être refusé, et un jour que VIES n’a pas répondu pour '
      + 'lui, sous une empreinte qui ne laisse lire ni '
      + 'le compte ni le numéro ; ces compteurs sont effacés lors d’un contrôle suivant, '
      + 'plus d’un jour après, y compris si le compte a été supprimé entre-temps : comme '
      + 'pour la consultation du répertoire, aucune durée maximale ne peut donc être '
      + 'promise. L’historique de vos remises en avant est conservé tant que votre compte '
      + 'existe, y compris pour une publication supprimée depuis, et part avec votre compte. '
      + 'Une demande de partenariat refusée reste enregistrée tant que les deux '
      + 'comptes existent : c’est elle qui empêche de la renvoyer en boucle à celui qui '
      + 'l’a refusée — celui-ci peut l’effacer. Un certificat, un justificatif, une attestation ou '
      + 'un logo qui ne sert plus — retiré d’une fiche, remplacé, ou envoyé sans être enregistré — '
      + 'reste dans votre espace privé jusqu’à la suppression de votre compte. '
      + 'Les photos d’une publication supprimée, d’une demande refermée ou d’une '
      + 'annonce retirée, et vos anciennes photos de profil ou de bannière, restent en ligne, '
      + 'lisibles par qui connaît leur adresse, jusqu’à la suppression de votre compte. '
      + CE_QUI_RESTE_EN_LIGNE
      + ' Les journaux techniques de l’hébergeur, qui contiennent '
      + 'l’adresse IP des appareils, sont effacés par lui au bout d’un jour, selon '
      + 'l’offre souscrite aujourd’hui.',
  },
  {
    titre: 'Vos droits, et comment les exercer ICI',
    /* LA BASE DE POSTES SE CORRIGE AILLEURS (lot P, 24/10/2026 ; critique
       « droit » CD9) : ni dans « Modifier mon profil », ni dans un devis.
       Un droit de rectification qui renvoie au mauvais écran ne s'exerce
       pas. `verifier-legal` exige que le texte la nomme, et que la porte
       « Ma base de postes » existe vraiment sur le profil d'un artisan. */
    texte: 'Accès et portabilité : Profil → Confidentialité et sécurité → '
      + '« Récupérer mes données » vous rend, en JSON, les données de votre compte et ce que '
      + 'vous avez écrit ou reçu dans Opus. '
      + EXCLUSIONS_DE_L_EXPORT + ' '
      + BORNES_DE_L_EXPORT + ' '
      + 'Rectification : Profil → Modifier mon profil ; votre base de postes : '
      + 'Profil → Ma base de postes. Effacement : '
      + 'Profil → Confidentialité et sécurité → « Supprimer mon compte », '
      + 'immédiat et sans intermédiaire, sauf ce que « Combien de temps » énumère — '
      + 'dont les vidéos et les musiques hébergées par Cloudinary. '
      + parEcrit(
        (adresse) => `Opposition et limitation : écrivez à ${adresse}. `
          + 'Nous répondons sous un mois.',
        'Opposition et limitation : aucune adresse de contact n’est encore '
          + 'publiée, ces deux droits ne peuvent donc pas s’exercer par '
          + 'écrit aujourd’hui. C’est à corriger avant toute ouverture au '
          + 'public.',
      ),
  },
  {
    titre: 'Réclamation',
    texte: 'Si une réponse ne vous satisfait pas, vous pouvez saisir la CNIL '
      + '(Commission nationale de l’informatique et des libertés), '
      + '3 place de Fontenoy, 75007 Paris — www.cnil.fr.',
  },
  {
    titre: 'Cookies et traceurs',
    /* ÉTAPE 2c-4 (cahier 2c-4 v3 §8.2, T13, T23, M6) : les fichiers préparés
       pour la feuille de partage (`Paths.cache/devis-envois/`), effacés au
       démontage de la fiche, à la préparation suivante, à la purge du
       montage d'OpusApp et de chaque connexion, et à la déconnexion
       (`fichiers-envoi.js`, `purgerLesFichiersPrepares`) — jamais à la
       réponse de la feuille (une messagerie peut les lire après). Et le
       document rouvert gagne « au plus tard à la prochaine ouverture
       d’Opus » : la même purge efface `devis-ouverts/`. ÉCART AU CAHIER, dit
       dans le commit : « juste avant que votre téléphone ouvre sa feuille de
       partage » est devenu « avant que… » — la feuille ne s'ouvre qu'au
       second appui de l'artisan, qui peut attendre (garantie 5). « Six
       éléments » ne change pas : comme l'aperçu, ce sont des fichiers de
       travail. */
    texte: 'Opus est une application mobile : elle n’utilise pas de cookies. '
      + 'Six éléments peuvent être conservés sur votre téléphone, tous nécessaires au '
      + 'service, et aucun ne suit quoi que ce soit : votre session de connexion — un jeton, '
      + 'avec votre adresse électronique et ce que vous avez rempli à l’inscription, qui vous '
      + 'évite de retaper votre mot de passe à chaque ouverture —, qui disparaît quand '
      + 'vous vous déconnectez ; les photos déjà affichées, gardées pour ne pas les télécharger '
      + 'à nouveau — celles des pièces jointes de vos conversations comprises —, effacées elles '
      + 'aussi à la déconnexion ; le secteur que vous avez choisi pour filtrer le fil (une '
      + 'commune et sa position sur la carte), qui disparaît lui aussi à la déconnexion ; le fait que vous '
      + 'ayez déjà vu l’animation d’ouverture ; et, si vous demandez l’ouverture d’un compte '
      + 'professionnel avant d’avoir confirmé votre adresse électronique, le message de cette '
      + 'demande, avec cette adresse, qui s’efface une fois joint à votre demande, à votre '
      + 'première connexion ; et les copies des photos et des documents que vous choisissez '
      + 'd’envoyer — une photo réduite, une attestation, une pièce jointe, un logo —, que le téléphone '
      + 'range dans un dossier temporaire de l’application : Opus ne les efface pas à la '
      + 'déconnexion, le téléphone les vide de lui-même quand il manque de place. L’aperçu d’un '
      + 'devis, avec votre logo, est fabriqué dans le dossier temporaire de l’application : Opus '
      + 'l’efface quand vous fermez l’aperçu, et le prochain aperçu efface ceux qu’une fermeture '
      + 'forcée aurait laissés. Le document d’un devis que vous validez y est fabriqué lui aussi : '
      + 'Opus l’efface quand ce téléphone l’a rangé dans votre espace privé et, dans tous les cas, '
      + 'au plus tard à votre déconnexion. Un document que vous rouvrez y est téléchargé, puis '
      + 'effacé quand vous le fermez, et à votre déconnexion, et au plus tard à la prochaine '
      + 'ouverture d’Opus. Le document d’un devis et ses pièces, quand vous les préparez pour '
      + 'votre client, y sont téléchargés avant que votre téléphone ouvre sa feuille de partage : '
      + 'Opus les efface quand vous quittez la fiche du devis, quand vous en préparez de nouveaux, '
      + 'et au plus tard à la prochaine ouverture d’Opus ou à votre déconnexion. L’application que '
      + 'vous choisissez pour l’envoyer en garde sa propre copie, selon ses règles. C’est pourquoi aucun '
      + 'bandeau de consentement ne vous est présenté : il n’y a rien à '
      + 'consentir. Si une version web d’Opus voit le jour, ce même jeton y '
      + 'sera rangé dans le stockage local du navigateur, avec le même statut.',
  },
  {
    titre: 'Sécurité',
    /* « NE PERMETTRAIT PAS D'Y ACCÉDER DAVANTAGE » ÉTAIT FAUX (lot S-c,
       critique « textes » du cahier, constat 12) : une version modifiée de
       l'application lit, par l'interface d'Opus, des informations qu'elle
       n'affiche pas (mesuré). Et jusqu'au lot S-c, elle pouvait écrire les
       compteurs et les dates que l'écran affiche. « Tenus », jamais
       « calculés » : vrai aussi des fiches de démonstration de la vraie
       base, dont aucun client ne peut plus changer les abonnés. */
    texte: 'Les échanges sont chiffrés. Les règles d’accès, les compteurs et les dates '
      + 'qu’Opus affiche — « j’aime », commentaires, vues, abonnés, nombre d’avis et note, '
      + 'date d’une publication, d’un commentaire, d’un avis, d’un message ou d’une '
      + 'demande — sont tenus par la base de données elle-même, et non par l’application : '
      + 'une version modifiée de l’application ne peut pas les changer. Elle peut en '
      + 'revanche lire, par l’interface d’Opus, des informations que l’application '
      + 'n’affiche pas. Ces règles ne sont pas parfaites : quand un défaut y est trouvé, il '
      + 'est corrigé dans la base de données. Les clés des services extérieurs ne se '
      + 'trouvent jamais dans l’application installée sur votre téléphone.',
  },
];
