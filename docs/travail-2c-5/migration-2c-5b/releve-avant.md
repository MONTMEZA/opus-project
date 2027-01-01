# Le relevé d'AVANT, joué sur la vraie base

Joué **le 01/01/2027 à 23 h 44, heure de Paris** (22 h 44 UTC), par
`SupabaseLecture.execute_sql` (rôle de lecture seule) : `releve-avant.sql`, tel
qu'il est ici (33175 octets, md5 `fa459a06646bed41015fe40ebd0100c5` ; la requête
envoyée, relue dans le journal de la session, est égale au fichier).
**BILAN : 137 justes sur 137.** Rien que la forme : des comptes, des définitions,
des md5 — aucun nom, aucun texte, aucun prix, aucun identifiant.

D'où viennent les attendus : les lignes 10 à 58 et 70 à 76, d'une base NEUVE au
schéma d'aujourd'hui (`42323ad`), jamais de la vraie base ; les lignes 60 à 67 et
80 à 251, d'une première lecture de la vraie base, sept minutes plus tôt (23 h 37),
que la seconde a retrouvée toute : elles servent à dire « la migration n'y a pas
touché ». Les lignes 60 à 67, 92, 96 et 98 et les neuf nombres 80 à 88 ont été
comparés, en plus, à l'imitation (`LISEZ-MOI.md`).

Ce que ça dit :

- **le terrain est celui qui a été simulé** : `devis` à 52 colonnes, 30
  contraintes `check`, 4 déclencheurs, 8 index ; rien de 2c-5b n'y existe
  (11 à 17, 32, 33) ; `rangement_du_devis` et `mes_devis_en_liste` sont celles de
  2c-5a, corps et commentaire (30, 31) ; tout 2c-5a est intact (40 à 58) ;
  `instantane_du_devis`, `apercu_du_devis`, `valider_devis`, `fige_le_devis`,
  `mes_donnees`, `motifs_refus_remise` et `recalcule_chantier` sont identiques au
  dépôt, corps et commentaire (60 à 67) ; `tient_le_devis` y a le corps que le
  transport du connecteur avait laissé le 14/12 (`d980c2a5…`), et la migration ne
  le touche pas ;
- **aucune autre session** active, en transaction, ou illisible ; aucun verrou ;
- **aucune porte ouverte** à `anon` ni aux déclencheurs (70 à 76) ;
- **les écarts avec une base neuve sont les restes connus**, et la migration n'y
  touche pas : `admin_basculer_metier` (une fonction `security definer` de plus),
  « lecture demandes visiteur » (une politique de plus, `using (false)`), la
  colonne `entreprise_registre.gele`, deux commentaires sur
  `professional_profiles`, le « m » de PostgreSQL 17, des corps changés par le
  transport ;
- **14 comptes, 0 devis validé, 0 bloc figé, 0 réponse notée, 3 devis,
  11 lignes, 100 objets dans le stockage** : l'état laissé par l'essai de 2c-5a
  (les empreintes des lignes 111, 112, 113, 115, 116, 117 et 118 sont celles du
  relevé d'avant 2c-5a, le 28/12).

**Il se rejoue juste avant l'envoi, Opus fermé** : si quelqu'un se sert d'Opus
d'ici là, les lignes 104 et 110 à 251 le diront (`LISEZ-MOI.md`, geste 3).

| n | ce qui est mesuré | valeur | juste |
|---|---|---|---|
| 1 | ce rôle voit les autres sessions (sinon 2 à 5 ne prouvent rien) | `true` | oui |
| 2 | requêtes actives des autres sessions | `0` | oui |
| 3 | transactions ouvertes des autres sessions | `0` | oui |
| 4 | sessions illisibles | `0` | oui |
| 5 | verrous des autres sessions sur devis, devis_figes, devis_lignes, devis_suites, storage.objects | `0` | oui |
| 10 | devis : colonnes, contraintes check, déclencheurs, index | `52 30 4 8` | oui |
| 11 | les trois colonnes : nom, rang, type, non vide, défaut, valeur posée d’office | `vide` | oui |
| 12 | les trois colonnes : leurs droits, en valeur absolue | `vide` | oui |
| 13 | les trois colonnes : ce que chaque rôle peut VRAIMENT (lire, créer, modifier) | `vide` | oui |
| 14 | les trois colonnes : leurs commentaires (md5) | `vide` | oui |
| 15 | devis_remplace_check : validée, définition | `vide` | oui |
| 16 | idx_devis_remplace : unique, valide, prêt, définition | `vide` | oui |
| 17 | trg_tient_la_version_du_devis : actif, définition | `vide` | oui |
| 18 | les déclencheurs de devis, dans l’ordre où ils passent | `trg_fige_le_devis O, trg_recalcule_apres_reduction O, trg_tient_le_devis O, trg_tient_le_lien_du_devis O` | oui |
| 19 | devis qui portent un lien | `vide` | oui |
| 20 | devis : droits de TABLE, en valeur absolue | `{authenticated=rd/postgres,postgres=arwdDxtm/postgres,service_role=arwdDxtm/postgres}` | oui |
| 21 | devis : droits des AUTRES colonnes, en valeur absolue | `{authenticated=a/postgres} id,pro_id,source ; {authenticated=aw/postgres} client_id,quote_request_id,sos_request_id,objet,lieu_adresse,lieu_code_postal,lieu_ville,delai_execution,retenue_garantie_centiemes,generation,remise_centiemes,remise_centimes,acompte_centiemes,acompte_centimes,acompte_nature,validite_jours,pour_qui,pour_qui_client,chantier_neuf_conso,chantier_neuf_tva,engage_decennale,acompte_a_la_signature,cout_devis_centimes,dechets_concerne,dechets_quantite_milliemes,dechets_unite,dechets_flux,dechets_sur_place,dechets_lieux,dechets_sans_depot,dechets_cout_centimes,energie_travaux,energie_sans_label,energie_sous_traitance,energie_sous_traitants` | oui |
| 22 | devis : RLS posée, RLS forcée, propriétaire, politiques | `t f postgres mes devis emis PERMISSIVE {authenticated} ALL (pro_id IN ( SELECT mes_entreprises() AS mes_entreprises)) (pro_id IN ( SELECT mes_entreprises() AS mes_entreprises))` | oui |
| 30 | rangement_du_devis : corps (md5), nature, réglages, arguments, retour, propriétaire, droits, commentaire (md5) | `45db085396bd2370399bab919861e0f3 plpgsql s definer=f strict=f parallele=u {search_path=public} (p_devis uuid) rend jsonb ; postgres ; {authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres} ; commentaire 644d63435151b70b5a59cd2602007f9b` | oui |
| 31 | mes_devis_en_liste : corps (md5), nature, réglages, arguments, retour, propriétaire, droits, commentaire (md5) | `d72ad256bfc1f36dd155edd341daae3a sql s definer=f strict=f parallele=u {search_path=public} (p_limite integer DEFAULT 201) rend TABLE(devis jsonb, etat text) ; postgres ; {authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres} ; commentaire 2dff93d4bb3f150ea00b8f05a55bea43` | oui |
| 32 | tient_la_version_du_devis : corps (md5), nature, réglages, arguments, retour, propriétaire, droits, commentaire (md5) | `vide` | oui |
| 33 | refaire_devis : corps (md5), nature, réglages, arguments, retour, propriétaire, droits, commentaire (md5) | `vide` | oui |
| 34 | définitions portant l’un de ces quatre noms (aucune surcharge) | `2` | oui |
| 40 | fin_de_validite : corps (md5), nature, réglages, arguments, retour, propriétaire, droits, commentaire (md5) | `7eddaccb3ba9ae1472779cebc15806cf sql i definer=f strict=f parallele=u {search_path=public} (p_remis timestamp with time zone, p_jours integer) rend date ; postgres ; {authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres} ; commentaire 9b31c872be928f9724c43f78c73e2e58` | oui |
| 41 | borne_de_l_accord : corps (md5), nature, réglages, arguments, retour, propriétaire, droits, commentaire (md5) | `fbb8319d306e29cbd0981945220c4b37 sql i definer=f strict=f parallele=u {search_path=public} (p_jour_du_devis date, p_accord date, p_jour date) rend text ; postgres ; {authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres} ; commentaire 78e9b6f98d4f3662477aa04d2cbf58a0` | oui |
| 42 | zone_de : corps (md5), nature, réglages, arguments, retour, propriétaire, droits, commentaire (md5) | `039957a006752906b313e278ba08cabc sql i definer=f strict=f parallele=u {search_path=public} (p_statut text, p_a_ranger boolean, p_suite text, p_fin date, p_jour date, p_plus_recente boolean) rend text ; postgres ; {authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres} ; commentaire 3633f86962e4ef0ffdd94f6c6b92d76a` | oui |
| 43 | rangement_de : corps (md5), nature, réglages, arguments, retour, propriétaire, droits, commentaire (md5) | `0aa711be448c406515e237a4e97ee40a sql i definer=f strict=f parallele=u {search_path=public,TimeZone=UTC} (p_statut text, p_a_ranger boolean, p_remis timestamp with time zone, p_validite integer, p_jour date, p_suite text, p_accord_le date, p_accord_moyen text, p_note_le timestamp with time zone, p_plus_recente jsonb, p_fait_suite_a jsonb) rend jsonb ; postgres ; {authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres} ; commentaire 0428aee327a246d6f804cc2e2deca53d` | oui |
| 44 | tient_la_suite_du_devis : corps (md5), nature, réglages, arguments, retour, propriétaire, droits, commentaire (md5) | `9ac719f81110dc4dc794b5b996a96674 plpgsql v definer=f strict=f parallele=u {search_path=public} () rend trigger ; postgres ; {postgres=X/postgres,service_role=X/postgres} ; commentaire aucun` | oui |
| 50 | devis_suites, colonnes : nom, type, non vide, défaut | `devis_id uuid t f, pro_id uuid t f, suite text t f, accord_le date f f, accord_moyen text f f, note_le timestamp with time zone t f` | oui |
| 51 | devis_suites, contraintes : nom, validée, définition | `devis_suite_accord_check t CHECK ((((suite = 'accepte'::text) AND (accord_le IS NOT NULL) AND (accord_moyen IS NOT NULL)) OR ((suite <> 'accepte'::text) AND (accord_le IS NULL) AND (accord_moyen IS NULL)))) ; devis_suite_check t CHECK ((suite = ANY (ARRAY['accepte'::text, 'refuse'::text, 'a_modifier'::text]))) ; devis_suite_moyen_check t CHECK (((accord_moyen IS NULL) OR (accord_moyen = ANY (ARRAY['message'::text, 'papier'::text, 'oral'::text, 'autre'::text])))) ; devis_suites_devis_id_pro_id_fkey t FOREIGN KEY (devis_id, pro_id) REFERENCES devis(id, pro_id) ON DELETE CASCADE ; devis_suites_pkey t PRIMARY KEY (devis_id)` | oui |
| 52 | devis_suites, index : valide, définition | `t CREATE UNIQUE INDEX devis_suites_pkey ON devis_suites USING btree (devis_id) ; t CREATE INDEX idx_devis_suites_pro ON devis_suites USING btree (pro_id)` | oui |
| 53 | devis_suites : RLS posée, RLS forcée, propriétaire | `t f postgres` | oui |
| 54 | devis_suites, politique : nom, permissive, rôles, commande, using, with check | `mes reponses de devis PERMISSIVE {authenticated} ALL (pro_id IN ( SELECT mes_entreprises() AS mes_entreprises)) (pro_id IN ( SELECT mes_entreprises() AS mes_entreprises))` | oui |
| 55 | devis_suites : droits de TABLE, en valeur absolue | `{authenticated=rd/postgres,postgres=arwdDxtm/postgres,service_role=arwdDxtm/postgres}` | oui |
| 56 | devis_suites : droits de COLONNE, en valeur absolue | `devis_id {authenticated=a/postgres} ; pro_id {authenticated=a/postgres} ; suite {authenticated=aw/postgres} ; accord_le {authenticated=aw/postgres} ; accord_moyen {authenticated=aw/postgres}` | oui |
| 57 | devis_suites, déclencheur : actif, définition | `O CREATE TRIGGER trg_tient_la_suite_du_devis BEFORE INSERT OR UPDATE ON devis_suites FOR EACH ROW EXECUTE FUNCTION tient_la_suite_du_devis()` | oui |
| 58 | devis_suites : commentaire (md5) | `e5a69e4d31be672291c8048b92ada15c` | oui |
| 60 | instantane_du_devis : corps (md5), nature, réglages, arguments, retour, propriétaire, droits, commentaire (md5) | `fdd98dd8fbba427316cbf12b43598d08 plpgsql s definer=f strict=f parallele=u {search_path=public,TimeZone=UTC} (p_devis uuid) rend jsonb ; postgres ; {authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres} ; commentaire 9436ed307fd0f390cadfc192e92ff6dd` | oui |
| 61 | apercu_du_devis : corps (md5), nature, réglages, arguments, retour, propriétaire, droits, commentaire (md5) | `ce435d7a15834414c7d1271762fc0ec4 plpgsql s definer=f strict=f parallele=u {search_path=public,TimeZone=UTC} (p_devis uuid) rend jsonb ; postgres ; {authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres} ; commentaire bb737f7abfc7afaf0f91d3b15786a044` | oui |
| 62 | valider_devis : corps (md5), nature, réglages, arguments, retour, propriétaire, droits, commentaire (md5) | `017eded7416c06e058c2021acee33abb plpgsql v definer=t strict=f parallele=u {search_path=public,TimeZone=UTC} (p_devis uuid, p_empreinte text, p_composition integer, p_gabarit integer) rend jsonb ; postgres ; {authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres} ; commentaire b566c1ef38f8b7768517ef439d9b8b29` | oui |
| 63 | tient_le_devis : corps (md5), nature, réglages, arguments, retour, propriétaire, droits, commentaire (md5) | `d980c2a54daf2bff2a21abb9f1b622b7 plpgsql v definer=f strict=f parallele=u {search_path=public} () rend trigger ; postgres ; {postgres=X/postgres,service_role=X/postgres} ; commentaire 4ef47c2bd3e319b93a9361043853f979` | oui |
| 64 | fige_le_devis : corps (md5), nature, réglages, arguments, retour, propriétaire, droits, commentaire (md5) | `52814d5bd037cbfa8a50c523eaf4d3a8 plpgsql v definer=f strict=f parallele=u {search_path=public} () rend trigger ; postgres ; {postgres=X/postgres,service_role=X/postgres} ; commentaire aucun` | oui |
| 65 | mes_donnees : corps (md5), nature, réglages, arguments, retour, propriétaire, droits, commentaire (md5) | `24bf03765c1949a77512f05f8f7eedc4 sql s definer=f strict=f parallele=u {search_path=public} () rend jsonb ; postgres ; {authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres} ; commentaire aucun` | oui |
| 66 | motifs_refus_remise : corps (md5), nature, réglages, arguments, retour, propriétaire, droits, commentaire (md5) | `dfb2f516a9263503d3d52db5ff81a23f plpgsql s definer=f strict=f parallele=u {search_path=public} (p_devis uuid) rend TABLE(rang smallint, cle text, phrase text, nature text, ligne_id uuid) ; postgres ; {authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres} ; commentaire 74a4e2288771f1f8cf5bc35ec55b4bd2` | oui |
| 67 | recalcule_chantier : corps (md5), nature, réglages, arguments, retour, propriétaire, droits, commentaire (md5) | `3d2baf6976fa6bce088c41cd58118fe2 sql v definer=t strict=f parallele=u {search_path=public} (p_chantier uuid) rend void ; postgres ; {postgres=X/postgres,service_role=X/postgres} ; commentaire aucun` | oui |
| 70 | fonctions de déclencheur appelables par anon ou authenticated | `0` | oui |
| 71 | fonctions security definer appelables par anon | `0` | oui |
| 72 | fonctions de public qui n’appartiennent pas à postgres | `0` | oui |
| 73 | TRUNCATE, REFERENCES, TRIGGER, MAINTAIN d’anon ou authenticated sur les tables de public | `0` | oui |
| 74 | tables de public qui n’appartiennent pas à postgres | `0` | oui |
| 75 | fonctions neuves de 2c-5b appelables par anon | `aucune` | oui |
| 76 | droits d’anon ou de PUBLIC sur les tables devis* (table et colonnes) | `0` | oui |
| 80 | tables de public | `52` | oui |
| 81 | fonctions de public | `142` | oui |
| 82 | fonctions de déclencheur de public | `66` | oui |
| 83 | politiques de public | `87` | oui |
| 84 | contraintes de public | `323` | oui |
| 85 | index de public | `125` | oui |
| 86 | déclencheurs de public | `85` | oui |
| 87 | colonnes de public | `599` | oui |
| 88 | fonctions security definer de public | `66` | oui |
| 91 | les AUTRES fonctions de public (md5 de tout : corps, arguments, réglages, droits, commentaire) | `e50f8dc2a468fe10ec189a3904301dfb` | oui |
| 92 | les fonctions security definer (md5 des signatures) | `3dc1131c2a7c7b4a11da18d21ef88ede` | oui |
| 93 | toutes les tables : RLS, propriétaire et droits de table (md5) | `49ea9cf22495fd787339a50721aa0d07` | oui |
| 94 | les AUTRES colonnes : type, non vide, défaut, droits (md5) | `ad4d979921e12e9101d2b3768d5c871e` | oui |
| 95 | les AUTRES contraintes (md5) | `0a00a7433238b17af99b0951091ef466` | oui |
| 96 | les AUTRES index (md5) | `77f2f4ad4854dbbc7543e8218bc7a58e` | oui |
| 97 | les politiques, public et stockage (nombre, md5) | `100 263b6fbae7fd1c0d8613fcec32b932a1` | oui |
| 98 | les AUTRES déclencheurs de public (md5) | `76c4be7a38fd7d45ad35408c12c5b8d4` | oui |
| 99 | les droits par défaut de postgres dans public | `S {anon=rwU/postgres,authenticated=rwU/postgres,postgres=rwU/postgres,service_role=rwU/postgres} ; f {anon=X/postgres,authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres} ; r {anon=arwd/postgres,authenticated=arwd/postgres,postgres=arwdDxtm/postgres,service_role=arwdDxtm/postgres}` | oui |
| 100 | PostgreSQL ; extensions | `170012 ; pg_stat_statements 1.11 extensions, pgcrypto 1.3 extensions, plpgsql 1.0 pg_catalog, supabase_vault 0.3.1 vault, uuid-ossp 1.1 extensions` | oui |
| 101 | les espaces du stockage (nombre, publics, md5 de leurs réglages) | `7 3 3e7613f9f1133ab7e950cafbe4db405d` | oui |
| 102 | le temps réel : tables publiées | `public.messages, public.notifications` | oui |
| 103 | storage.objects : RLS posée | `true` | oui |
| 104 | les AUTRES commentaires de public, tables et colonnes (nombre, md5) | `102 9603d3a625995669d23705ca26f3e453` | oui |
| 110 | comptes ; devis validés ; documents rangés ; objets de l’espace devis | `14 ; 0 ; 0 ; 0` | oui |
| 111 | devis : lignes, id:xmin, relfilenode | `3 c4876ff6202bea7506d5d82dcb402ff7 26689` | oui |
| 112 | devis_lignes : lignes, id:xmin, relfilenode | `11 af6fede84b0d49e3503954b371222140 26725` | oui |
| 113 | devis_tva : lignes, id:xmin, relfilenode | `4 af73d80015f4dd5d599fcc7bddfb25c3 26744` | oui |
| 114 | devis_figes : lignes, id:xmin, relfilenode | `0 aucune 28200` | oui |
| 115 | devis_compteurs : lignes, id:xmin, relfilenode | `1 424aa9a07b22f70a25347c95e3eb5f07 28183` | oui |
| 116 | emetteur : lignes, id:xmin, relfilenode | `1 73363617110591ce3ab0fbe8cdc19d40 26451` | oui |
| 117 | fiches pro : lignes, id:xmin, relfilenode | `8 38a204458721c56cb08b1d2ee77f0029 17505` | oui |
| 118 | objets du stockage : lignes, id:xmin, relfilenode | `100 39f4c2d04e6d7bd778534cb5a1f3e9ae 17328` | oui |
| 119 | devis_suites : lignes, id:xmin, relfilenode | `0 aucune 28607` | oui |
| 200 | table, lignes, ctid:xmin, relfilenode | `administrateurs 1 0065a446a61da15536e72f77a59f6701 25765` | oui |
| 201 | table, lignes, ctid:xmin, relfilenode | `annonce_reponses 2 7ec45b6dbae964260e15823a97d41aae 18750` | oui |
| 202 | table, lignes, ctid:xmin, relfilenode | `annonces_pro 4 98970dc0354680b1b7252cdc1a12f6ff 18726` | oui |
| 203 | table, lignes, ctid:xmin, relfilenode | `base_postes 4 65f5298a2976754ef711fdbc733ef0f5 26868` | oui |
| 204 | table, lignes, ctid:xmin, relfilenode | `blocages 1 66b46789130e0d81b993932f65d6bf37 18781` | oui |
| 205 | table, lignes, ctid:xmin, relfilenode | `callback_requests 2 4c9a2df2553f7ebcd485791f385aa936 17636` | oui |
| 206 | table, lignes, ctid:xmin, relfilenode | `chantiers 3 b380ffb5cd7486b5a6ae26788a2ec8e3 25948` | oui |
| 207 | table, lignes, ctid:xmin, relfilenode | `clients 4 190e6ad6245c4552dfbd687e2cfe6981 26096` | oui |
| 208 | table, lignes, ctid:xmin, relfilenode | `comments 5 504ac18bbd0735cf40b0366541fedd27 17579` | oui |
| 209 | table, lignes, ctid:xmin, relfilenode | `conversations 5 92dd8cc2953dfb0800834b174143156a 17685` | oui |
| 210 | table, lignes, ctid:xmin, relfilenode | `demande_reponses 2 8571826ea6525af2e2e10bcb84c0ff7b 17759` | oui |
| 211 | table, lignes, ctid:xmin, relfilenode | `demandes 1 12eed338aed7d250b23dc618779e0f62 17742` | oui |
| 212 | table, lignes, ctid:xmin, relfilenode | `demandes_pro 0 aucune 26356` | oui |
| 213 | table, lignes, ctid:xmin, relfilenode | `devis 3 07fa74cae4280538a9803071ba93e48b 26689` | oui |
| 214 | table, lignes, ctid:xmin, relfilenode | `devis_compteurs 1 ebb8dfa2c6c0b85baa26a825faca1197 28183` | oui |
| 215 | table, lignes, ctid:xmin, relfilenode | `devis_figes 0 aucune 28200` | oui |
| 216 | table, lignes, ctid:xmin, relfilenode | `devis_lignes 11 79852290aef839904d5e070e5c7d40cc 26725` | oui |
| 217 | table, lignes, ctid:xmin, relfilenode | `devis_suites 0 aucune 28607` | oui |
| 218 | table, lignes, ctid:xmin, relfilenode | `devis_tva 4 dedf62dd6a3b05ef642bc96ab4d95366 26744` | oui |
| 219 | table, lignes, ctid:xmin, relfilenode | `emetteur 1 6bab29ffd422989fdaec6dfb9eb60c18 26451` | oui |
| 220 | table, lignes, ctid:xmin, relfilenode | `emetteur_assurances 1 e7da1482b3dfeb48cc87b6505f1043e6 26477` | oui |
| 221 | table, lignes, ctid:xmin, relfilenode | `emetteur_labels 1 a2b19b4725357056a0ceca48b58217e9 27770` | oui |
| 222 | table, lignes, ctid:xmin, relfilenode | `emetteur_lieux_depot 1 396d4934c158d03fcf4b84bbe8f72bf3 27636` | oui |
| 223 | table, lignes, ctid:xmin, relfilenode | `emetteur_sous_traitants 0 aucune 27792` | oui |
| 224 | table, lignes, ctid:xmin, relfilenode | `entreprise_registre 3 fc448157e808701c4d642f1e4ff969fa 26336` | oui |
| 225 | table, lignes, ctid:xmin, relfilenode | `follows 3 2a1a209044b51baa4a774dd5fea77176 17598` | oui |
| 226 | table, lignes, ctid:xmin, relfilenode | `journal_admin 6 e2aefd79eee0ccacdc28cda561ab6e6a 25785` | oui |
| 227 | table, lignes, ctid:xmin, relfilenode | `journal_ia 24 b64e2914ef60f1bab20e21f45d526179 26047` | oui |
| 228 | table, lignes, ctid:xmin, relfilenode | `messages 11 72b5c4965d37eb403daa800ccf3ac2dc 17704` | oui |
| 229 | table, lignes, ctid:xmin, relfilenode | `metier_demandes 1 64821c08ff13b7a1bee05a99240e3538 18704` | oui |
| 230 | table, lignes, ctid:xmin, relfilenode | `metiers_catalogue 459 31fad583c174f2f983ed75a2d03444c8 25613` | oui |
| 231 | table, lignes, ctid:xmin, relfilenode | `metiers_categories 15 fdaec2e86539caed75e1b2010a3bda4f 25604` | oui |
| 232 | table, lignes, ctid:xmin, relfilenode | `notifications 20 a296a3edd9af0c8c2ed7c1dad5b05a11 17824` | oui |
| 233 | table, lignes, ctid:xmin, relfilenode | `post_likes 8 e86f49a3089d590ae387b842a2e374b6 17547` | oui |
| 234 | table, lignes, ctid:xmin, relfilenode | `post_vues 9 b4a51f7897b44f11d3ad29b8bf0c412a 25924` | oui |
| 235 | table, lignes, ctid:xmin, relfilenode | `posts 24 7842dd2e53accaec373444b20d534664 17527` | oui |
| 236 | table, lignes, ctid:xmin, relfilenode | `preuves_siret 3 9932de4a5cdbac305064e03c3b9be6f7 26313` | oui |
| 237 | table, lignes, ctid:xmin, relfilenode | `preuves_tva 1 b17df99a58899af79a945870de7ba589 26649` | oui |
| 238 | table, lignes, ctid:xmin, relfilenode | `professional_partners 7 f73ba78de699f1508636ac8ba717d98c 17725` | oui |
| 239 | table, lignes, ctid:xmin, relfilenode | `professional_profiles 8 f5cac80a37fb41b6a1bef31c8ac9459f 17505` | oui |
| 240 | table, lignes, ctid:xmin, relfilenode | `quote_requests 6 82ca457f710d0d1dbde0a5e0df048351 17615` | oui |
| 241 | table, lignes, ctid:xmin, relfilenode | `remontees 0 aucune 27096` | oui |
| 242 | table, lignes, ctid:xmin, relfilenode | `reviews 4 ea3db5350d03c0641ca78fac1dbce851 17657` | oui |
| 243 | table, lignes, ctid:xmin, relfilenode | `saved_posts 0 aucune 17563` | oui |
| 244 | table, lignes, ctid:xmin, relfilenode | `signalements 3 d41374dc98b048feec8719dbdffc39a8 18800` | oui |
| 245 | table, lignes, ctid:xmin, relfilenode | `sirens_reserves 0 aucune 26430` | oui |
| 246 | table, lignes, ctid:xmin, relfilenode | `siret_limites 6 69da790f215370092a0de3514a32faec 26327` | oui |
| 247 | table, lignes, ctid:xmin, relfilenode | `sos_availability 1 b05e99dea0e21b5e0e3b448d2fa62c54 17780` | oui |
| 248 | table, lignes, ctid:xmin, relfilenode | `sos_requests 0 aucune 17800` | oui |
| 249 | table, lignes, ctid:xmin, relfilenode | `specialites_proposees 1 e2d999e0d17d19c16f19c0d5479fe74d 25655` | oui |
| 250 | table, lignes, ctid:xmin, relfilenode | `tarifs_pro 1 1e3df4b91bad93e26f6e4cf7c0a08f70 26497` | oui |
| 251 | table, lignes, ctid:xmin, relfilenode | `users 14 920390063800cdbf46544602f0408432 17488` | oui |
