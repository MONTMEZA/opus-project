# 2c-5b — LE BANC DE SABOTAGES, moitié ÉCRAN, TEXTES LÉGAUX et CONTRÔLES

Joué dans la nuit du 29 au 30/12/2026, sur `19076da` (`git log 17792f7..19076da`),
dans des `git clone` sous `/dev/shm`. Rien n'est modifié dans le dépôt, sauf ce
fichier. Aucune lecture ni écriture sur la vraie base.

**PREMIER RELEVÉ, pas fini** : 102 défauts remis un par un, joués contre les dix
contrôles qui lisent ces fichiers ; 88 refusés, 14 verts. Restent : chaque vert
dans tout `npm run verifier`, chaque vert au navigateur, et l'épreuve des
vérifications qui les ferment (déjà écrites, déjà éprouvées sous `node`).

| id | le défaut remis | `npm run verifier` | la vérification qui refuse |
|---|---|---|---|
| E01 | « Faire… » sur un devis noté accepté | refusé | devis 5b.g |
| E02 | « Faire… » quand une version existe | refusé | devis 5b.g |
| E03 | un bouton pendant la lecture | refusé | devis 5b.g |
| E04 | « Ouvrir » caché sur un ancien ACCEPTÉ | refusé | devis 5b.g |
| E05 | la confirmation : « il peut encore l’accepter » sur une validité finie | refusé | devis 5b.g ; devis 5b.g ter |
| E05b | la confirmation : le dernier jour dit « il était valable » | refusé | devis 5b.g ; devis 5b.g ter |
| E06 | la confirmation : la promesse sur un devis REFUSÉ | refusé | devis 5b.g |
| E07 | la confirmation jugée à l’horloge du téléphone | refusé | devis 5b.g ; devis 5b.g ter |
| E08 | « 1 lignes » | refusé | devis 5b.g |
| E09 | la phrase reste après « Non » | refusé | devis 5b.g |
| E10 | « (supprimé d’Opus) » sur une lecture ratée | refusé | devis 5b.g ; devis 5b.g ter |
| E11 | la confirmation sautée | refusé | devis 5b.i |
| E12 | un identifiant neuf à chaque essai | refusé | devis 5b.h |
| E12b | un SECOND identifiant après une coupure (second appel) | refusé | devis 5b.h |
| E12c | l’identifiant pas rangé avant l’appel | refusé | devis 5b.h |
| E13 | l’identifiant gardé après la réussite | refusé | devis 5b.h |
| E14 | le verrou jamais rendu | refusé | devis 5b.h |
| E14b | le verrou rendu seulement après une réussite | refusé | devis 5b.h |
| E15 | la fiche quittée : la version s’ouvre quand même | refusé | devis 5b.h |
| E15b | une AUTRE fiche ouverte entre-temps prise pour la même | refusé | devis 5b.h |
| E16 | la version ouverte toujours dans la saisie | refusé | devis B.4 ; devis B.4 ter ; devis D.1 |
| E16b | la version ouverte comme un brouillon NEUF | refusé | devis B.4 ter |
| E16c | la porte unique ouvre la saisie d’un devis VALIDÉ | refusé | devis B.4 ; devis D.1 ; devis 5b.h bis |
| E17 | « Mes devis » pas relu après une version faite | refusé | devis 5b.h |
| E18 | une coupure dite « rien n’a été préparé » | refusé | devis 5b.f ; devis 5b.f bis |
| E19 | OP036 redevenu « à réessayer » | refusé | devis « …et les refus de 2c-3b sont DÉFINITIFS dès l’é… » ; devis 5b.j ; devis 5b.f |
| E20 | OP036 à la validation rangé « à réessayer » (dans la chaîne) | refusé | devis 5b.l |
| E21 | la fiche sans clé | refusé | devis B.4 ter |
| E22 | un appel d’api posé dans la fiche | refusé | devis D.7 ; devis 4b.19 |
| E23 | « Envoyer » sous le bouton de la version | refusé | devis D.7 |
| E24 | la mention absente de l’étiquette parlée d’un brouillon | refusé | devis ÉCRAN-14 |
| E26 | un mot changé dans la phrase de la CGU (« valable » → « valide ») | refusé | legal « la CGU « Vos devis », MOT POUR MOT (approuvée… » ; legal « chaque phrase de 2c-5b (3), en toutes lettres,… » |
| E26b | la phrase de la CGU APRÈS celle d’« Envoyer à votre client » | refusé | legal « la CGU « Vos devis », MOT POUR MOT (approuvée… » ; legal « chaque phrase de §8.2 (13), en toutes lettres,… » ; legal « chaque phrase de §6.1 et §6.2 (6), en toutes l… » |
| E26c | la phrase de la CGU retirée | refusé | legal « la CGU « Vos devis », MOT POUR MOT (approuvée… » ; legal « chaque phrase de §8.2 (13), en toutes lettres,… » ; legal « chaque phrase de §6.1 et §6.2 (6), en toutes l… » |
| E27 | la VERSION des conditions inchangée (2026-12-27) | refusé | legal S64 (2c-5b) ; legal N24 (2c-5b) |
| E27b | la VERSION et la date de son bloc remises ENSEMBLE à celles de 2c-5a | refusé | legal S64 (2c-5b) |
| E27c | la VERSION dans deux ans (et son bloc) | refusé | legal « VERSION n’est pas plus loin que le lendemain (… » ; legal S64 ; legal S64 (2c-4) |
| E28 | la collecte sans « le numéro et la date du devis » | refusé | legal « « CONFIDENTIALITE:Ce que nous collectons » : m… » ; legal « « Ce que nous collectons » nomme chaque colonn… » ; legal « « Ce que nous collectons (devis) » porte, mot… » |
| E28b | la phrase de « Combien de temps » retirée | refusé | legal « « CONFIDENTIALITE:Combien de temps » : mot pou… » ; legal « chaque phrase de §6.1 et §6.2 (6), en toutes l… » ; legal « chaque phrase de 2c-5b (3), en toutes lettres,… » |
| O1 | supprimer la version VALIDÉE n’oublie pas son identifiant | refusé | devis 5b.h bis |
| O2 | oublierLaVersion compare l’ANCIEN au lieu du neuf | refusé | devis 5b.h bis |
| O3 | « Nouveau devis » rouvre la fiche de l’ancien client (valeurs perdues) | refusé | devis B.4 ter ; devis D.1 |
| O4 | « La nouvelle version est prête » dit d’une version déjà VALIDÉE | refusé | devis 5b.h |
| O5 | un échec sur la fiche ne relit pas son rangement | refusé | devis 5b.h |
| O6 | l’échec d’une fiche quittée se tait | refusé | devis 5b.h |
| O7 | le geste sans le verrou du devis | refusé | devis 5b.h |
| O8 | la fiche reçoit une fonction qui ne rend rien (geste débranché) | refusé | devis B.4 ter |
| O9 | la fiche d’une version ouvre SANS relire son rangement | **vert** (dix contrôles) | — |
| V1 | « Réessayer » après un refus définitif | refusé | devis 5b.i |
| V2 | la croix active pendant l’appel | refusé | devis 5b.i |
| V3 | le verrou du composant jamais rendu | refusé | devis 5b.i |
| V4 | la quittée ignorée par le composant | refusé | devis 5b.i |
| V5 | un rangement pas lu pris pour lu (bouton pendant la lecture) | refusé | devis 5b.i |
| V6 | la feuille se ferme après l’ouverture | refusé | devis 5b.i |
| V7 | un style : l’échec en gris (C.muted) | refusé | devis 5b.i |
| F1 | les deux places du bouton de la même façon (aucune en premier) | refusé | devis D.7 |
| F2 | le bouton (2e place) actif pendant un autre geste | refusé | devis D.7 |
| F2b | le bouton (1re place) actif pendant un autre geste | refusé | devis D.7 |
| F3 | la ligne de la version absente de la carte | refusé | devis 5b.i bis |
| F4 | les valeurs par défaut : `onFaireUneVersion` jamais transmis au 2e bouton | refusé | devis D.7 |
| F5 | le rappel masqué dans la fiche (`const onFaireUneVersion = null`) : le bouton est là, l’appui ne fait rien | **vert** (dix contrôles) | — |
| S1 | le rangement de la version jamais lu | refusé | devis 5b.i bis |
| S2 | le rangement de l’ANCIEN lu au lieu du sien | refusé | devis 5b.i bis |
| S3 | l’en-tête ne reçoit pas le rangement | refusé | devis 5b.i bis |
| S4 | les phrases sur des lignes vides (l’urgence ne se tait jamais) | refusé | devis 5b.i bis |
| S5 | la suppression sans son début | refusé | devis 5b.i bis ; postes « « Supprimer ce brouillon » dit ce qui RESTE (T… » |
| S6 | une lecture ratée posée comme un rangement vide | refusé | devis 5b.i bis |
| S7 | les phrases calculées une fois pour toutes (le `devis` de l’ouverture) | refusé | devis 5b.i bis |
| N1 | le bloc de la version SOUS « Pour le remettre » | refusé | devis 5b.i bis |
| N2 | seule la première phrase affichée | refusé | devis 5b.i bis |
| N3 | les phrases BLANCHES sur le fond blanc | **vert** (dix contrôles) | — |
| N4 | le bloc caché (display none / hauteur 0) | **vert** (dix contrôles) | — |
| R1 | `accepteAvecVersion` jamais affiché | refusé | devis 5b.i bis |
| R2 | `accepteAvecVersion` sous « Refusé » | refusé | devis 5b.i bis |
| R2b | `accepteAvecVersion` sous « Refusé » (la forme exacte, déplacée) | **vert** (dix contrôles) | — |
| D1 | la mention d’un brouillon tue | refusé | devis ÉCRAN-14 |
| D2 | la mention visible des seuls devis validés (dite à VoiceOver, pas écrite) | **vert** (dix contrôles) | — |
| L2 | une AUTRE condition promet la page (« chaque nouvelle version nomme sur sa page le devis qu’elle remplace ») | refusé | legal « la section « Votre logo » des conditions a EXA… » |
| L3 | l’historique de 2c-5a effacé sous le nouveau bloc | refusé | legal N24 (2c-5a) ; legal N24 (2c-5b) |
| L4 | la réponse du propriétaire changée en « Plus tard » dans 8-reponses.md | refusé | legal « les deux phrases de 2c-5b (« Vos devis », « Co… » |
| L5 | le bouton renommé à l’écran ET dans les contrôles de verifier-devis (« Préparer une version »), la CGU non | refusé | legal « les trois boutons que cite la CGU « Vos devis… » |
| C1 | une septième phrase dans REFUS_NOUVELLE_VERSION | refusé | devis 5b.j |
| C2 | `VersionDuDevis.js` retiré de FICHIERS_DU_MODULE | refusé | devis « la liste des fichiers du module (FICHIERS_DU_M… » |
| C3 | `VersionDuDevis.js` charge `api.js` | refusé | devis 5b.i |
| C4 | la marque « Préparer la nouvelle version » retirée de lire-exports | **vert** (dix contrôles) | — |
| C5 | la marque de la graine (porte coulissante) retirée de lire-exports | **vert** (dix contrôles) | — |
| C6 | une clé de texte de plus, non classée | refusé | devis 2c-5a.a et 5b.a |
| C7 | un `return` en tête d’une section « 2c-5b » de mesure-devis | refusé | devis 5b.i ter |
| C8 | « fait suite à » promis par l’écran (versionCorps dit que la page le dira) | refusé | devis 2c-5a.a et 5b.a ; devis 5b.g ; devis 5b.g bis |
| C8b | la page promise par la confirmation, et 5b.a, 5b.g et la mesure mis d’accord | refusé | devis 5b.g bis |
| C9 | la confirmation sans « et vous restez tenu par lui », contrôles et mesure mis d’accord | **vert** (dix contrôles) | — |
| A1 | l’écran branché sur la DÉMONSTRATION, même sur la vraie base | refusé | devis 5b.f bis |
| A2 | les deux arguments de refaire_devis permutés | refusé | devis 5b.f bis |
| A3 | `rowToDevis` oublie `remplaceId` (la saisie ne sait plus que c’est une version) | refusé | devis « rowToDevis (devis.js), FAIT TOURNER sur une li… » ; devis « unDevisSupabase : * — rowToDevis lit CHACUNE d… » ; devis « …et ils COUVRENT la règle : chaque motif du de… » |
| A4 | le jour de l’ancien lu dans la mauvaise colonne | refusé | devis « rowToDevis (devis.js), FAIT TOURNER sur une li… » ; devis « unDevisSupabase : * — rowToDevis lit CHACUNE d… » |
| P1 | `debut` ignoré par la phrase de suppression | refusé | postes « « Supprimer ce brouillon » dit ce qui RESTE (T… » |
| K1 | le statut absent d’une réponse pris pour « remis » | **vert** (dix contrôles) | — |
| X1 | un effet d’OpusApp prépare la version dès que la fiche s’ouvre | **vert** (dix contrôles) | — |
| X3 | la phrase de `devis_remplace_check` accuse la fiche client | **vert** (dix contrôles) | — |
| X4 | la lecture d’un devis n’a plus les trois colonnes (liste nommée sans remplace_*) | refusé | devis « unDevisSupabase : * — rowToDevis lit CHACUNE d… » |
| X6 | la mention d’une carte BLANCHE sur blanc | **vert** (dix contrôles) | — |
| X12 | le bloc de la version seulement quand le devis a un client | **vert** (dix contrôles) | — |

## Les neutralisations (le défaut ET sa vérification retirée)

| id | le défaut ET sa vérification retirée | `npm run verifier` |
|---|---|---|
| N-V2 | la croix active pendant l’appel — ET 5b.i neutralisée | vert |
| N-E11 | la confirmation sautée — ET 5b.i neutralisée | vert |
| N-V1 | « Réessayer » après un refus définitif — ET 5b.i neutralisée | vert |
| N-V3 | le verrou du composant jamais rendu — ET 5b.i neutralisée | vert |
| N-V5 | un rangement pas lu pris pour lu (bouton pendant la lecture) — ET 5b.i neutralisée | vert |
| N-V4 | la quittée ignorée par le composant — ET 5b.i neutralisée | vert |
| N-V6 | la feuille se ferme après l’ouverture — ET 5b.i neutralisée | vert |
| N-E13 | l’identifiant gardé après la réussite — ET 5b.h neutralisée | vert |
| N-E12b | un SECOND identifiant après une coupure (second appel) — ET 5b.h neutralisée | vert |
| N-E14 | le verrou jamais rendu — ET 5b.h neutralisée | vert |
| N-E15 | la fiche quittée : la version s’ouvre quand même — ET 5b.h neutralisée | vert |
| N-E17 | « Mes devis » pas relu après une version faite — ET 5b.h neutralisée | vert |
| N-O4 | « La nouvelle version est prête » dit d’une version déjà VALIDÉE — ET 5b.h neutralisée | vert |
| N-O7 | le geste sans le verrou du devis — ET 5b.h neutralisée | vert |
| N-S1 | le rangement de la version jamais lu — ET 5b.i bis neutralisée | vert |
| N-S2 | le rangement de l’ANCIEN lu au lieu du sien — ET 5b.i bis neutralisée | vert |
| N-S6 | une lecture ratée posée comme un rangement vide — ET 5b.i bis neutralisée | vert |
| N-F3 | la ligne de la version absente de la carte — ET 5b.i bis neutralisée | vert |
| N-N1 | le bloc de la version SOUS « Pour le remettre » — ET 5b.i bis neutralisée | vert |
| N-E21 | la fiche sans clé — ET B.4 ter neutralisée | vert |
| N-R1 | `accepteAvecVersion` jamais affiché — ET 5b.i bis neutralisée | vert |
| N-E16 | la version ouverte toujours dans la saisie — ET B.4 ter neutralisée | refusé : devis B.4 ; devis D.1 |
| N-O8 | la fiche reçoit une fonction qui ne rend rien (geste débranché) — ET B.4 ter neutralisée | vert |
| N-E16b | la version ouverte comme un brouillon NEUF — ET B.4 ter neutralisée | vert |
| N-E20 | OP036 à la validation rangé « à réessayer » (dans la chaîne) — ET 5b.l neutralisée | vert |
| N-E05b | la confirmation : le dernier jour dit « il était valable » — ET 5b.g neutralisée | refusé : devis 5b.g ter |
| N-E05 | la confirmation : « il peut encore l’accepter » sur une validité finie — ET 5b.g neutralisée | refusé : devis 5b.g ter |
| N-E10 | « (supprimé d’Opus) » sur une lecture ratée — ET 5b.g neutralisée | refusé : devis 5b.g ter |
| N-E06 | la confirmation : la promesse sur un devis REFUSÉ — ET 5b.g neutralisée | vert |
| N-E04 | « Ouvrir » caché sur un ancien ACCEPTÉ — ET 5b.g neutralisée | vert |
| N-E09 | la phrase reste après « Non » — ET 5b.g neutralisée | vert |
