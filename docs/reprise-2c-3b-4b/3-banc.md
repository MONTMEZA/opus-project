# Reprise de 2c-3b-4b — le banc des sabotages joué le 16/12/2026

Recopié tel quel. Les 51 sabotages décrivent, un par un, ce que la construction perdue devait tenir.


Joué sur une COPIE (`/dev/shm/banc4b/c`, `git clone` du dépôt, HEAD 452c55d,
plus `git diff HEAD` appliqué et `src/lib/validation-devis.js` copié ; les
SHA-256 de tous les fichiers touchés comparés au dépôt : identiques ;
`node_modules` en lien symbolique ; un commit LOCAL À LA COPIE, 5387a0b, pour
que `git checkout -- .` puis `git clean -fdq -e node_modules` la remette à
l'état des étapes A à F). Aucune écriture dans le dépôt sauf les trois
contrôles du §3 ; aucun commit, aucun `git add` dans le dépôt ; aucune
lecture ni écriture sur Supabase.

Méthode : pour chaque sabotage, la copie remise à zéro, le défaut posé (chaque
édition exige UNE occurrence exacte du texte remplacé, sinon le banc
s'arrête), puis les 60 contrôles `verifier-*` lancés par
`/dev/shm/banc4b/tout.mjs` (4 à la fois, chacun dans son groupe de processus,
300 s au plus, le CODE de sortie lu), et TOUT ce qui rougit relevé, puis la
copie remise à zéro (`git status` doit dire `?? node_modules` seul). Témoin,
copie sans défaut : « 60 contrôles, 0 en échec », 63 s.

## 1. Le tableau (51 sabotages, tous posés)

Voir §4 pour la ligne « Relire » : un contrôle de TEMPS de `verifier-devis`
qui rougit à la charge (4 contrôles à la fois), jamais seul.

| sabotage | défaut posé | visée (cahier) | code | ce qui rougit (contrôle : vérification) |
|---|---|---|---|---|
| S54 | le bouton affiché dans une présentation non enregistrée (règle 6 retirée) | verifier-devis F.1 (table de peutValider) ; verifier-apercu (K.5 du cahier) | 1 | verifier-apercu : H.6 la clé `validation` de l’état : sa forme ENTIÈRE pour un devis réel (empreinte, rendus, sta…<br>verifier-devis : F.1 `peutValider` faite tourner sur 37 cas (chaque règle en échec SEULE, ses formes limites, et…<br>verifier-devis : F.1 L’ORDRE des neuf règles : sur les 36 paires en échec ensemble, c’est la PREMIÈRE qui parle … |
| S55 | le bouton affiché quand la liste « Pour le remettre » n’est pas vide | verifier-devis F.1 | 1 | verifier-apercu : H.6 la clé `validation` de l’état : sa forme ENTIÈRE pour un devis réel (empreinte, rendus, sta…<br>verifier-devis : F.1 `peutValider` faite tourner sur 37 cas (chaque règle en échec SEULE, ses formes limites, et…<br>verifier-devis : F.1 L’ORDRE des neuf règles : sur les 36 paires en échec ensemble, c’est la PREMIÈRE qui parle … |
| S56 | le geste appelle enregistrerTout au lieu d’attendreLaFile | verifier-devis F.6 | 1 | verifier-devis : F.6 la saisie branche la chaîne (S56, G1, N9) : `outilsDeLaValidation` porte `attendreLaFile` —… |
| S57a | un échec après le numéro rend numerote: false (la chaîne) | verifier-devis F.4 (les garanties, S57) | 1 | verifier-devis : F.4 `validerEtRanger` faite tourner avec de faux outils, 32 issues (plan v2 §A.2) : chacune dit…<br>verifier-devis : F.4 LES GARANTIES de chacun des 37 scénarios (G1, S57, N10) : la chaîne ne lève jamais ; le ver…<br>verifier-devis : F.5 `rangerDepuisLaFiche` faite tourner : le fichier DÉJÀ fabriqué est repris sans recomposer, … |
| S57b | la saisie traite un échec numéroté comme un refus d’avant le numéro (le devis reste dans la carte, en brouillon) | verifier-devis (F.6, le branchement) ; mesure-devis (échec injecté) | 1 | verifier-devis : « Relire » (la charge, voir §4) |
| S57c | l’envoi coupé redemande de valider (« Réessayer » qui rejoue la validation) | verifier-devis F.4 | 1 | verifier-devis : F.4 `validerEtRanger` faite tourner avec de faux outils, 32 issues (plan v2 §A.2) : chacune dit…<br>verifier-devis : F.4 LES GARANTIES de chacun des 37 scénarios (G1, S57, N10) : la chaîne ne lève jamais ; le ver… |
| S59 | un mot de la confirmation changé (« Relisez-le bien avant. ») | verifier-devis (copie des textes, F.2) | 1 | verifier-devis : « Relire » (la charge, voir §4)<br>verifier-devis : B.1 `TEXTES_DE_LA_VALIDATION` égale, clé pour clé, sa copie écrite ici (cahier §6.4 et §6.6) — …<br>verifier-devis : F.2 la confirmation (S59, N14), faite tourner : « Valider et numéroter ce devis ? », son corps … |
| S61a | la CGU « Vos devis » retirée | verifier-legal (bloc 4b, la CGU exacte) | 1 | verifier-devis : « Relire » (la charge, voir §4)<br>verifier-legal : les conditions ont une section « Vos devis », EXACTEMENT le texte approuvé le 15/12 (cahier 2c-…<br>verifier-legal : la liste fermée du vocabulaire (58 textes de 4b) trouve CHACUN de ses textes — un nom sans text… |
| S61b | « engage » ajouté à la CGU « Vos devis » | verifier-legal (CGU exacte ; vocabulaire) | 1 | verifier-legal : les conditions ont une section « Vos devis », EXACTEMENT le texte approuvé le 15/12 (cahier 2c-…<br>verifier-legal : aucun texte de la liste fermée ne dit « remis », « remis au client », « engage », « vérifié », … |
| S62 | « vos devis en préparation eux-mêmes » gardé dans « Ce que nous collectons » | verifier-legal | 1 | verifier-legal : « Ce que nous collectons » nomme les devis (en préparation ou validés) et ce qu’ils portent<br>verifier-legal : …dans une phrase posée APRÈS celle des devis et AVANT « Aucun écran d’Opus ne les montre », qui…<br>verifier-legal : « CONFIDENTIALITE:Ce que nous collectons » : mot pour mot le texte relu (empreinte)<br>verifier-legal : « Ce que nous collectons » nomme chaque colonne de `devis`, lue dans le schéma (52 colonnes), d…<br>verifier-legal : « Ce que nous collectons (devis) » garde l’ORDRE de 2b-3 : les deux réponses du devis avant « l…<br>verifier-legal : « Ce que nous collectons » nomme chaque colonne de `devis_lignes`, lue dans le schéma (18 colon…<br>verifier-legal : …dans l’ORDRE : après « leur durée de validité », avant « à quel titre le client commande » et …<br>verifier-legal : …dans l’ORDRE : après le moment du paiement, la question puis ce que deviendront les déchets, a…<br>verifier-legal : « Ce que nous collectons » nomme, mot pour mot, « vos lieux de dépôt des déchets (raison social…<br>verifier-legal : « Ce que nous collectons (devis) » porte, mot pour mot et ENTIÈRE, la phrase des devis de 2b-6 …<br>verifier-legal : …dans l’ORDRE : l’énergie juste après les déchets, avant « leurs lignes » — la base de postes t…<br>verifier-legal : « Ce que nous collectons » nomme, mot pour mot, les signes de qualité puis les sous-traitants d…<br>verifier-legal : « Ce que nous collectons (les devis) » porte, mot pour mot, la phrase du cahier 2c-3b §6.7 (b) …<br>verifier-legal : …et les phrases qu’elles remplacent ont disparu (« vos devis en préparation eux-mêmes », « vos …<br>verifier-legal : la liste fermée du vocabulaire (58 textes de 4b) trouve CHACUN de ses textes — un nom sans text… |
| S63quater | l’envoi du document passe par envoiTelephone (la session d’arrière-plan) | verifier-devis F.8 | 1 | verifier-devis : F.8 l’envoi du document (S63 quater, m4) : `envoyerLeDocumentDuDevis` ne passe JAMAIS par `envo… |
| S63quinquiesA | « Rouvrir » : ouvrirLeDocumentRange rend l’adresse SIGNÉE au lieu du fichier téléchargé | verifier-devis F.8 | 1 | verifier-devis : F.8 « Rouvrir le document » (S63 quinquies) : l’afficheur reçoit le CHEMIN LOCAL (`uri={documen… |
| S63quinquiesB | « Rouvrir » : la fiche passe l’adresse signée à l’afficheur | verifier-devis F.8 | 1 | verifier-devis : F.8 « Rouvrir le document » (S63 quinquies) : l’afficheur reçoit le CHEMIN LOCAL (`uri={documen… |
| S64 | VERSION laissée à 2026-12-05 | verifier-legal (bloc 4b, S64) | 1 | verifier-legal : VERSION est plus récente que celle de M2 (05/12/2026) : un geste nouveau (valider), des données… |
| N1 | sessionType retiré de l’envoi du document | verifier-stockage | 1 | verifier-stockage : `envoyerLeDocumentDuDevis` : il manque `sessionType: 'foreground'` |
| N2 | x-upsert: true dans l’envoi du document | verifier-stockage | 1 | verifier-stockage : src/lib/storage.js : en-tête x-upsert<br>verifier-stockage : `envoyerLeDocumentDuDevis` : il manque rien |
| N3 | Content-Type « application/pdf; charset=binary » | verifier-stockage | 1 | verifier-stockage : `envoyerLeDocumentDuDevis` : il manque `Content-Type` exact |
| N4 | estDejaRange ne reconnaît plus statusCode 409 dans un 400 | verifier-devis F.9 | 1 | verifier-devis : F.9 `estDejaRange` (N4), 12 réponses : un 409 franc ; un 400 dont le corps dit 409 (en texte ou… |
| N5 | etatDuDocumentLu ne compare plus la taille | verifier-devis F.9 | 1 | verifier-devis : F.9 L’ÉTAT D’UN DOCUMENT (N5), sur 6 états du stockage : la lecture du téléphone (`etatDuDocume… |
| N6 | la carte d’un devis validé reprend le nom du carnet | verifier-devis (D.5) | 1 | verifier-devis : D.6 la carte d’un devis VALIDÉ ne reçoit pas le nom du carnet (ÉCRAN-1) : `client={fige ? fige.… |
| N7 | FOND_PAR_ETAT.valide revenu à C.accent2 | verifier-devis (décision 3) | 1 | verifier-devis : la pastille prend son encre par `surFond(` sur le fond de son ÉTAT (`FOND_PAR_ETAT` : `C.accent… |
| N8 | peutValider sans la règle 7 (le logo) | verifier-devis F.1 (table du logo) | 1 | verifier-apercu : H.6 la clé `validation` de l’état : sa forme ENTIÈRE pour un devis réel (empreinte, rendus, sta…<br>verifier-devis : F.1 LA TABLE DU LOGO (M3), 7 lignes : aucun logo enregistré → le bouton ; entier → le bouton ; …<br>verifier-devis : F.1 L’ORDRE des neuf règles : sur les 36 paires en échec ensemble, c’est la PREMIÈRE qui parle … |
| N8bis | règle 7 : le logo incomplet dit « n’a pas pu être lu » | verifier-devis F.1 (table du logo) | 1 | verifier-apercu : H.6 la clé `validation` de l’état : sa forme ENTIÈRE pour un devis réel (empreinte, rendus, sta…<br>verifier-devis : F.1 LA TABLE DU LOGO (M3), 7 lignes : aucun logo enregistré → le bouton ; entier → le bouton ; … |
| N9 | p_composition lu dans la séance au lieu de VERSIONS_DU_RENDU | verifier-devis (F.6, D.2 sexies) | 1 | verifier-devis : « Relire » (la charge, voir §4)<br>verifier-devis : aucune fonction SQL nouvelle ne lit l’émetteur ni les tarifs : pas de `.rpc(` dans les fonction…<br>verifier-devis : F.6 la saisie branche la chaîne (S56, G1, N9) : `outilsDeLaValidation` porte `attendreLaFile` —… |
| N10 | l’effacement local AVANT ranger | verifier-devis F.4 | 1 | verifier-devis : F.4 `validerEtRanger` faite tourner avec de faux outils, 32 issues (plan v2 §A.2) : chacune dit…<br>verifier-devis : F.4 LES GARANTIES de chacun des 37 scénarios (G1, S57, N10) : la chaîne ne lève jamais ; le ver…<br>verifier-devis : F.5 `rangerDepuisLaFiche` faite tourner : le fichier DÉJÀ fabriqué est repris sans recomposer, … |
| N11 | PT-13 rejoué deux fois | verifier-devis F.4 (N11) | 1 | verifier-devis : F.4 `validerEtRanger` faite tourner avec de faux outils, 32 issues (plan v2 §A.2) : chacune dit… |
| N12 | la bande « APERÇU » sur une page validée au navigateur | verifier-apercu (D.6 / PAGE-7) | 1 | verifier-apercu : G.4 la bande « APERÇU — ce document n’est pas remis » est posée PAR-DESSUS le cadre, sans recev… |
| N13 | un bandeau VERT pour documentNonRange | verifier-etats (N13) | 1 | verifier-etats : N13 — `devisNumerote` : une `phrase` part en ROUGE (`showErreur`, la cause en une ligne) et s’a… |
| N14 | la confirmation datée par l’horloge du téléphone au lieu du jour de l’instantané | verifier-devis F.2 | 1 | verifier-devis : F.2 la confirmation (S59, N14), faite tourner : « Valider et numéroter ce devis ? », son corps … |
| N15 | suppressionEchecDevis pour un devis sans document | verifier-devis (issueDeLaSuppression, A.4) | 1 | verifier-devis : D.3 bis `issueDeLaSuppression`, faite tourner : la réussite dit le bandeau AVEC le numéro ; un …<br>verifier-devis : D.8 une issue INCONNUE (un délai dépassé, une coupure du stockage ou de PostgREST) se RELIT ava… |
| N16 | la règle 8 (les crochets de la page, A1) retirée | verifier-devis F.1 | 1 | verifier-apercu : H.6 la clé `validation` de l’état : sa forme ENTIÈRE pour un devis réel (empreinte, rendus, sta…<br>verifier-devis : F.1 `peutValider` faite tourner sur 37 cas (chaque règle en échec SEULE, ses formes limites, et…<br>verifier-devis : F.1 L’ORDRE des neuf règles : sur les 36 paires en échec ensemble, c’est la PREMIÈRE qui parle … |
| N17 | la lecture du verrou retirée de sortir | verifier-devis F.7 ; mesure-devis (la chaîne tenue) | 1 | verifier-devis : F.7 la garde de sortie (G1, N17), dans l’arbre de la saisie : la PREMIÈRE instruction de `sorti… |
| N18 | effacerLesDevisValides avant quitterSaisieDevis dans deconnexion | verifier-devis F.7 (N18) | 1 | verifier-devis : 2c-3b-2 : la DÉCONNEXION efface `Paths.cache/devis-valides/` (`effacerLesDevisValides`, sous `t…<br>verifier-devis : F.7 la déconnexion (N18) : sa PREMIÈRE instruction est `if (!(await quitterSaisieDevis())) retu… |
| N19 | logoEntier retiré de faitsDeLaPage | verifier-devis (F.1, la vraie séance) ; verifier-apercu H | 1 | verifier-apercu : H.2 les faits passent à l’écran dans une forme FERMÉE (`faitsDeLaPage`) : six clés (M2 : `logo`…<br>verifier-apercu : H.2 la séance passe les faits à l’état prêt, dans leur forme fermée (M2 : `logo` compris, S103 …<br>verifier-apercu : H.6 la table du logo (9 lignes, en toutes lettres) : aucun → « aucun », entier → « entier », tr…<br>verifier-apercu : H.6 la clé `validation` de l’état : sa forme ENTIÈRE pour un devis réel (empreinte, rendus, sta…<br>verifier-devis : F.1 `faitsDeLaPage` (M3) : SIX clés exactement (`exemple`, `decennale`, `justificatifs`, `neuf`… |
| N20 | la phrase neutre seulement pour documentRetire === false | verifier-devis (le cas « relecture ») | 1 | verifier-devis : D.3 bis `issueDeLaSuppression`, faite tourner : la réussite dit le bandeau AVEC le numéro ; un …<br>verifier-devis : D.8 une issue INCONNUE (un délai dépassé, une coupure du stockage ou de PostgREST) se RELIT ava… |
| N21 | « Présentation » laissée pendant la chaîne | verifier-apercu G.8 g ; mesure-devis | 1 | verifier-apercu : G.8 g — pendant la chaîne, ni la cible « Présentation » (sous `!enChaine`) ni ses trois choix (… |
| N22 | OP003 à l’étape 2 traité comme un refus d’avant le numéro | verifier-devis F.4 (M2, N22) | 1 | verifier-devis : F.4 `validerEtRanger` faite tourner avec de faux outils, 32 issues (plan v2 §A.2) : chacune dit… |
| N23 | peutValider appelée par la saisie | verifier-devis F.3 ; verifier-apercu G.8 b | 1 | verifier-apercu : G.8 b — `peutValider(etat, plateforme)` n’est appelé qu’UNE fois dans `src/`, dans l’aperçu, po…<br>verifier-devis : F.3 UNE PORTE (M1), relevée dans l’arbre de TOUT `src/` : `peutValider` et `confirmationDeLaVal… |
| N24 | la ligne VERSION PRÉCÉDENTE gardée à 2026-11-24 | verifier-legal (bloc 4b, N24) | 1 | verifier-legal : …il suit `export const VERSION`, et il est suivi de la version précédente, celle de M2 (N24) |
| N25 | un document trop lourd GARDÉ | verifier-devis F.4 (m2) | 1 | verifier-devis : F.4 `validerEtRanger` faite tourner avec de faux outils, 32 issues (plan v2 §A.2) : chacune dit… |
| N26 | un refus HTTP de l’envoi dit envoiCoupe | verifier-devis F.4 (m8) | 1 | verifier-devis : F.4 `validerEtRanger` faite tourner avec de faux outils, 32 issues (plan v2 §A.2) : chacune dit… |
| N27a | la génération non relue par la chaîne de la fiche (rangerDepuisLaFiche) | verifier-devis F.5 | 1 | verifier-devis : F.5 `rangerDepuisLaFiche` faite tourner : le fichier DÉJÀ fabriqué est repris sans recomposer, … |
| N27b | la fiche branche une génération qui ne bouge jamais | verifier-devis F.6 (la fiche) | 1 | verifier-atelier : 33 alerte(s) (plafond 32)<br>verifier-devis : F.6 la fiche branche « Ranger le document » : `rangerDepuisLaFiche` reçoit un objet ÉCRIT là, a… |
| N27c | effacerLesDevisValides ne fait plus monter la génération | verifier-devis (le corps de effacerLesDevisValides) | 1 | verifier-devis : 2c-3b-2 : la DÉCONNEXION efface `Paths.cache/devis-valides/` (`effacerLesDevisValides`, sous `t… |
| N28 | un texte de la liste fermée du vocabulaire disparu (« dans ses devis, validés compris. ») | verifier-legal (N28 : un nom sans texte rougit) | 1 | verifier-devis : « Relire » (la charge, voir §4)<br>verifier-legal : « CE_QUI_EST_GARDE » : mot pour mot le texte relu (empreinte)<br>verifier-legal : « CE_QUI_EST_GARDE » porte, mot pour mot, la phrase du cahier 2c-3b §6.7 (b) : « et ce qu’un ar…<br>verifier-legal : …et CE_QUI_EST_GARDE finit par « validés compris. » (l’écran de suppression de compte la sert t…<br>verifier-legal : la liste fermée du vocabulaire (58 textes de 4b) trouve CHACUN de ses textes — un nom sans text… |
| N28bis | une clé NOUVELLE de TEXTES_DE_LA_VALIDATION, hors de la liste, avec « engage » | verifier-legal (vocabulaire) ; verifier-devis (copie des textes) | 1 | verifier-devis : « Relire » (la charge, voir §4)<br>verifier-devis : B.1 `TEXTES_DE_LA_VALIDATION` égale, clé pour clé, sa copie écrite ici (cahier §6.4 et §6.6) — … |
| X1 | l’import de l’index de @expo/vector-icons remis dans icons.js | verifier-devis (pC) ; lire-exports | 1 | verifier-devis : …et la COCHE est bien une coche : `Check = mk(Feather, 'check')`, une seule fois et sans autre …<br>verifier-imports : 2c-3b-4b (pC) : l’index de `@expo/vector-icons` n’est chargé nulle part dans src/, App.js et in… |
| X1b | l’index de @expo/vector-icons importé par un autre fichier | verifier-devis (pC) | 1 | verifier-atelier : 37 alerte(s) (plafond 32)<br>verifier-imports : 2c-3b-4b (pC) : l’index de `@expo/vector-icons` n’est chargé nulle part dans src/, App.js et in… |
| X2 | « Détails de la fabrication » remis hors du dépliant (sous le document) | verifier-apercu (Dbis, piste B) ; mesure-apercu II.11 | 1 | verifier-apercu : H.2 « Détails de la fabrication » n’existe qu’en `__DEV__`, et sa rangée est la DERNIÈRE ligne … |
| X3 | peutValider appelé dans un second fichier (CarteApercu.js) | verifier-devis F.3 ; verifier-apercu G.8 b | 1 | verifier-apercu : G.8 b — `peutValider(etat, plateforme)` n’est appelé qu’UNE fois dans `src/`, dans l’aperçu, po…<br>verifier-atelier : 33 alerte(s) (plafond 32)<br>verifier-devis : F.3 UNE PORTE (M1), relevée dans l’arbre de TOUT `src/` : `peutValider` et `confirmationDeLaVal… |
| X4 | le verrou lu APRÈS le cas parLeRetour dans sortir | verifier-devis F.7 | 1 | verifier-devis : F.7 la garde de sortie (G1, N17), dans l’arbre de la saisie : la PREMIÈRE instruction de `sorti… |

En bref : **51 posés, 51 rendent le code 1** ; mais **S57b n'a été refusé QUE
par la ligne « Relire »** (la charge) — sans elle, il passait vert : un TROU ;
et **N28bis n'a été refusé que par la copie des textes** (`verifier-devis`
B.1), pas par la règle de vocabulaire de `verifier-legal`, l'autre moitié de
sa visée : un TROU de la règle. Les deux sont fermés (§3).

Les autres sont refusés par la vérification visée (ou par elle et d'autres).
Quelques visées du cahier nommaient une autre étiquette pour la MÊME
vérification — pas des trous, des attributions :

| sabotage | visée écrite | vérification qui l'a refusé (la même règle) |
|---|---|---|
| N6 | `verifier-devis` « D.5 » | « D.6 la carte d’un devis VALIDÉ ne reçoit pas le nom du carnet (ÉCRAN-1) » |
| N12 | `verifier-apercu` « D.6 / PAGE-7 » | « G.4 la bande « APERÇU … » … `bandeWebValide` » |
| N15, N20 | « issueDeLaSuppression, A.4 » / « le cas relecture » | « D.3 bis `issueDeLaSuppression` » et « D.8 une issue INCONNUE … se RELIT » |
| X1b | `verifier-devis` (pC) | la vérification pC vit dans `verifier-imports` (« 2c-3b-4b (pC) : l’index de `@expo/vector-icons` n’est chargé nulle part… ») — c'est la bonne place |
| X2 | `verifier-apercu` (Dbis, piste B) | « H.2 « Détails de la fabrication » … sa rangée est la DERNIÈRE ligne du dépliant » |
| N27c | « le corps de effacerLesDevisValides » | « 2c-3b-2 : la DÉCONNEXION efface `Paths.cache/devis-valides/` … » |

Les visées « mesure-devis » (S57b, N17, N21) et « mesure-apercu II.11 » (X2)
n'ont PAS été jouées au navigateur dans ce banc (voir §6).

## 2. Ce que le banc dit de plus (DÉDUIT des relevés)

Un sabotage refusé par UNE SEULE vérification : sa vérification est la SEULE
garde de ce défaut (neutralisée avec lui, tout resterait vert). Relevé :
S56 (F.6 la saisie), S63 quater (F.8 l’envoi), S63 quinquies A et B (F.8
« Rouvrir »), S64 (VERSION), N1 et N3 (`verifier-stockage`, l’envoi du
document), N4 et N5 (F.9), N6 (D.6), N7 (la pastille), N11, N22, N25, N26
(F.4, les 32 issues), N12 (G.4), N13 (`verifier-etats` N13), N14 (F.2), N17 et
X4 (F.7 la garde de sortie), N21 (G.8 g), N24 (`verifier-legal`, N24), N27a
(F.5), N27c (la déconnexion), X2 (H.2, piste B) ; et, après fermeture, S57b
(F.6 bis) et N28bis (le classement des clés). C'est la forme habituelle de ce
projet (une règle, une vérification) : à garder en tête avant de toucher l'une
d'elles.

## 3. Les trous, et leur fermeture DANS LE DÉPÔT

### S57b — `validerLeDevis` traitait un échec APRÈS le numéro comme un refus d'avant

Défaut posé : `if (r.ok === true)` au lieu de `if (r.ok === true || r.numerote === true)`
dans `src/screens/SaisieDevisScreen.js` (`validerLeDevis`). Effet (LU dans le
code) : un devis NUMÉROTÉ mais dont le document n'est pas rangé (ou la
fabrication refusée) restait dans la carte de l'aperçu, en apparence de
brouillon, avec une phrase d'échec — jamais « Mes devis », jamais « Document à
ranger ». Au banc : seule la ligne « Relire » (la charge) a rougi ; F.4 fait
tourner la CHAÎNE (`validerEtRanger`) avec de faux outils, pas ce que la
SAISIE fait de sa réponse, et F.6 ne lisait que `outilsDeLaValidation`.

Fermeture : `scripts/verifier-devis.mjs`, une vérification **F.6 bis**, juste
après « F.6 la saisie branche la chaîne » : dans l'arbre de `validerLeDevis`,
les tests de ses `if` du corps, DANS CET ORDRE (le verrou ou la carte ; rien à
valider ; `r.interrompu === true` ; `r.ok === true || r.numerote === true` ;
`r.passation === true`), et les deux branches qui ferment la carte, ENTIÈRES
(commentaires retirés, blancs réduits). Rejoué dans une seconde copie
(`/dev/shm/banc4b/c2`) avec le contrôle du dépôt : **code 1, refusé par « F.6
bis » seule** ; sans défaut, `verifier-devis` code 0.

### N28bis — une clé NOUVELLE de `TEXTES_DE_LA_VALIDATION` échappait à la règle de vocabulaire

Défaut posé : `engagement: 'Valider ce devis vous engage envers votre client.'`
ajouté à `TEXTES_DE_LA_VALIDATION` (`src/lib/devis.js`). La règle de
vocabulaire de `verifier-legal` (« aucun texte de la liste fermée ne dit
« remis », « engage », « vérifié »… ») ne juge que les clés de sa liste
`CLES_4B` : la clé neuve n'y était pas, la règle est restée VERTE ; seule la
copie des textes de `verifier-devis` (B.1, « clé pour clé ») l'a refusée — et
une copie mise à jour avec la clé (une décision) l'aurait laissée passer, mot
interdit compris.

Fermeture : `scripts/verifier-legal.mjs`, juste après « la liste fermée du
vocabulaire (58 textes de 4b) trouve CHACUN de ses textes » : `CLES_4A`, les
41 clés de 4a en toutes lettres (elles précèdent la règle et ne sont pas
jugées), et une vérification « chaque clé de `TEXTES_DE_LA_VALIDATION` est
classée : 34 de 4b, jugées par la règle de vocabulaire, 41 de 4a… — une clé
nouvelle rougit tant qu’elle n’est rangée dans aucune des deux (N28bis) »
(aussi : aucune clé de 4a absente, en double, ou dans les deux listes).
Rejoué dans c2 : **code 1, refusé par cette vérification seule** ; puis la clé
CLASSÉE en 4b (ajoutée à `CLES_4B` dans la copie) : **code 1, refusée par la
règle de vocabulaire** (« engage ») ; sans défaut, `verifier-legal` code 0.

### Un message trompeur (pas un trou) — N2

`verifier-stockage` refusait N2 (`x-upsert` ajouté à l'envoi du document) en
disant « `envoyerLeDocumentDuDevis` : il manque rien ». Le message nomme
désormais aussi ce qui est EN TROP (« ; en trop : `x-upsert` présent », « un
`charset` dans le type »). La décision du contrôle ne change pas.

## 4. La ligne « Relire » : un contrôle de temps qui rougit à la charge

« « Relire » touché pendant qu’une ligne s’écrit : la relecture lue AVANT
l’écriture n’affiche pas ses totaux périmés… » (`verifier-devis`, mesure de
vraies millisecondes) a rougi, en plus de la vérification visée, sous S57b,
S59, S61a, N9, N28, N28bis, et dans la neutralisation S17 — toujours avec 4
contrôles lancés en même temps. Elle n'a jamais rougi seule : témoin de la
copie vert, `verifier-devis` seul vert (dépôt, c2, plusieurs fois), et
`npm run verifier` final vert. MESURÉ comme instable à la charge ; la famille
de « j bis » et de CTL6-13 (déjà dans `docs/A-FAIRE.md`). Elle a failli MASQUER
le trou S57b (son code 1 venait d'elle seule) : **un sabotage se juge à la
vérification qui le refuse, jamais au code seul.**

## 5. Les NEUTRALISATIONS du cahier, rapportées à 4b

Dans c2 (copie de c, plus un commit LOCAL à c2 qui porte les trois contrôles
fermés du §3, `0f335d5`) : le défaut posé, puis `npm run essais-sql` ENTIER
(49 entrées) pour ceux de la base, puis les 60 contrôles ; TOUT ce qui rougit
relevé. La neutralisation (la vérification visée retirée avec le défaut)
resterait verte si rien d'autre ne rougit.

| défaut posé | essais SQL qui rougissent | contrôles qui rougissent | la visée seule garde ? |
|---|---|---|---|
| S1 ter — la fiche `for key share` retirée de `valider_devis` | essai 55 ; P4 (`validation-contre-suppression`) | `verifier-legal` : la forme entière de `valider_devis` ; « sa PREMIÈRE instruction prend la fiche … `for key share` » | **non** (essai 55, P4 et deux vérifications de texte) — en 2c-3b-1, elle l'était |
| S2 — la garde `est_mon_entreprise` retirée de `valider_devis` | essai 55 ; `parite-cas-validation` | `verifier-legal` : forme entière ; première lecture du devis | **non** — en 2c-3b-1, elle l'était |
| S10 — `fige_le_devis` laisse passer une écriture du client | essai 55 ; `parite-cas-validation` | **aucun** (60 contrôles verts) | **non**, mais seuls les essais SQL le voient : `npm run verifier` reste vert, seul le job `essais-sql` (GitHub) le refuse. Neutralisé avec l'essai 55 cas 9, la parité le refuserait encore — en 2c-3b-1, l'essai 55 était la seule garde |
| S15 — la garde de `recalcule_devis` retirée | P3 (`validation-contre-ligne`) | `verifier-devis` : la forme de `recalcule_devis` ; l'horloge sous son verrou (et `verifier-adresse` N'A PAS PU SE LANCER : le réseau, voir §6) | **non** — en 2c-3b-1, elle l'était |
| S17 — `trg_fige_le_devis` renommé `trg_zz_…` | essais 49, 49-conditions, 55 | `verifier-devis` : les déclencheurs de `devis` (et « Relire », la charge) | **non** — en 2c-3b-1, elle l'était |
| S47 — « envoi de mes devis » sans « un devis validé de ce nom » | essai 56 | `verifier-stockage` : la forme de la règle « envoi de mes devis » | **non** |
| S33 — la date de la page validée prise au jour du téléphone | — | `verifier-apercu` : 8 (A.6, G.7, H.6, K.1, C.7 bis, K.4 ×2, K.1 bis) | **non** |
| S63 ter — le retrait du document conditionné par `document_chemin` | — | `verifier-devis` : D.2 (la suppression lue dans l'arbre) et D.2 (CTL-1, l'erreur du stockage lue) | **oui : la section D.2** (ses deux vérifications) reste la seule garde, comme en 4a |

Restées « seule garde » : **S63 ter (D.2)**. S10 n'a pas de garde dans
`npm run verifier` : seuls l'essai 55 et la parité de la validation la
tiennent (donc seulement `npm run essais-sql` et GitHub).

## 6. Ce qui est MESURÉ, LU, DÉDUIT

- MESURÉ : les 51 sabotages et leurs relevés (`/dev/shm/banc4b/sorties/banc`,
  retiré à la fin : le tableau ci-dessus en est la copie) ; les 8
  neutralisations (`sorties/neut`, idem) ; les deux rejeux après fermeture
  (S57b, N28bis ×2) ; dans le dépôt, `npm run verifier` : « ✔ Les 60
  contrôles passent, en 132.2 s » (code 0, `TMPDIR=/dev/shm/…`) ; le linter
  (`npx eslint . -f json`) : 32 alertes, 0 `no-undef` ; `verifier-atelier` :
  « ✔ 32 alerte(s) (plafond 32) » et « aucun nom employé sans être déclaré » ;
  les lignes ajoutées aux trois contrôles : aucune espace insécable brute, les
  barres obliques inverses relues aux octets (`od -c`).
- LU : l'effet de S57b sur l'écran (dans `validerLeDevis`) ; l'effet de N28bis
  (la règle de `verifier-legal` lit `CLES_4B`).
- DÉDUIT : « seule garde » pour les sabotages refusés par UNE vérification
  (§2), sans avoir joué leur neutralisation.
- PAS FAIT : les visées au NAVIGATEUR (`mesure-devis` pour S57b, N17, N21 ;
  `mesure-apercu` II.11 pour X2) ; le poids du `.hbc` (jamais dans une copie ;
  aucun fichier de `src/` n'a changé dans ce banc, donc la mesure de l'étape F
  — 8 055 121 octets, marge 172 612 sous 8 227 733 — n'est pas remise en
  cause, mais elle n'est pas refaite) ; une seconde passe du banc entier avec
  les contrôles fermés (seuls les deux sabotages fermés ont été rejoués) ;
  `verifier-adresse` a rendu « N'A PAS PU SE LANCER » une fois, pendant la
  neutralisation S15 (le réseau) : vert dans le `npm run verifier` final.

## 7. Textes à montrer au propriétaire

Aucun texte de l'application n'a changé dans ce banc. Les seuls textes neufs
sont des libellés de vérifications (`verifier-devis` F.6 bis,
`verifier-legal` « chaque clé … est classée », le message de
`verifier-stockage`) : ils ne s'affichent jamais dans Opus.

## 8. Ce qui reste

- La ligne « Relire » de `verifier-devis` rougit à la charge (§4) : un
  contrôle de temps à rendre stable (attendre l'événement, pas une durée), ou
  à lancer à part ; à noter dans `docs/A-FAIRE.md` avec la famille « j bis ».
- Les visées au navigateur non jouées (§6).
- S10 n'est tenu que par les essais SQL (§5) : `npm run verifier` seul ne le
  voit pas — c'est la règle du projet depuis 2c-E (les essais SQL sont un job
  à part), à garder en tête.
- S63 ter : D.2 reste la seule garde (comme en 4a).
- `CLES_4A` ne passe pas par la règle de vocabulaire : un mot interdit écrit
  dans une clé de 4a ne serait vu que par la copie des textes (B.1) et par les
  formes figées de 4a. Décision à prendre plus tard si l'on veut juger aussi
  4a (la règle rougirait peut-être sur l'existant : non mesuré).
- La forme entière de F.6 bis change à chaque retouche de `validerLeDevis` :
  c'est voulu (une décision visible dans le diff du contrôle).

## 9. Les fichiers touchés

Dans le dépôt (`/home/user/opus-project`, arbre de travail, rien d'ajouté à
l'index, aucun commit) — trois contrôles, déjà modifiés par les étapes A à F :

- `scripts/verifier-devis.mjs` : la vérification F.6 bis (S57b) ;
- `scripts/verifier-legal.mjs` : `CLES_4A` et la vérification du classement
  des clés de `TEXTES_DE_LA_VALIDATION` (N28bis) ;
- `scripts/verifier-stockage.mjs` : le message de l'envoi du document nomme ce
  qui est en trop (N2).

Hors du dépôt : `/dev/shm/banc4b/` (les deux copies, les scripts du banc
`banc.py`, `banc-neut.py`, `tout.mjs`, `jouer.sh`, les relevés) — retiré à la
fin par son chemin absolu ; un petit script de lecture,
`/tmp/claude-0/-home-user-opus-project/a2127d61-1962-51f3-a8e4-0f0b428a2023/scratchpad/banc4b/si.mjs`,
et ces notes.
