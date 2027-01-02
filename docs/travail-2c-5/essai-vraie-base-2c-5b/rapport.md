# L'essai de 2c-5b sur la vraie base — compte rendu (02/01/2027)

L'étape 2c-5b : sur la fiche d'un devis validé, l'artisan touche « Faire une
nouvelle version », et la base prépare un brouillon neuf fait des lignes de
l'ancien, qui, lui, ne change pas. Cet essai joue les treize pas du mode
d'emploi (`MODE-D-EMPLOI.md`), par le chemin de l'application, sur la VRAIE
base, avec trois comptes jetables supprimés à la fin.

| | |
|---|---|
| quand | le 02/01/2027, de 14 h 00 à 14 h 08 (heure de Paris), juste après la migration `lot_2c_5b_nouvelle_version` (13 h 56) |
| l'accord | « Oui, Opus est fermé » (le propriétaire, pour la migration, les deux preuves SIRET d'essai et les trois comptes) |
| le code | `d9083af`, non modifié ; l'application servie est celle de ce commit (`preuve-paquet.json`, dans le journal) |
| les comptes | un artisan A et un artisan B à Brest, inscrits sur les deux preuves SIRET d'essai déjà en base (SIRET fictifs, réécrites pour eux), et un particulier P ; adresses `…@exemple-opus.test` |
| les outils | `outils.tar.gz`, répétés en entier sur un atelier local avant l'essai (224 sur 224, quatorze coupures, six sommeils, 38 contre-épreuves toutes vues : 30 défauts posés, 8 journaux abîmés) |
| le résultat | **224 vérifications justes sur 224, du premier coup**, 890 requêtes, aucune reprise, aucun sommeil de la machine ; puis le ménage (8 sur 8), les relevés (44 sur 44) et le journal (13 sur 13) |
| le contrôle | par un second agent, le jour même : **« fidèle, avec réserves »**, une moyenne, les autres mineures (`controle-du-journal.md`) |

## Ce qui a été joué

A écrit cinq devis d'essai. R1 : six lignes au MÊME `ordre`, deux marquées
« réparation urgente », une offerte, une option, « Oui » au bâtiment neuf et
« À la signature ». R2 : « Non », « Dès le 8e jour », une réduction et un
acompte en euros. R3 et R4 (celui-ci lié à une demande de P). R5, resté
brouillon. R1 à R4 sont validés par l'API et rangés (des PDF inventés) ; les
deux VERSIONS, elles, sont validées au navigateur, par le vrai bouton.

| pas | ce qui a été mesuré |
|---|---|
| 1. un visiteur, sans compte | `refaire_devis`, `rangement_du_devis`, lire et écrire le lien : **401 · 42501** ×4 |
| 2. la nouvelle version de R1, au navigateur | la confirmation mot pour mot, avec la fin de validité (45 jours : le 16/02/2027) ; « Annuler » n'écrit rien ; UN appel, l'identifiant choisi par le téléphone ; l'en-tête, les six lignes dans l'ordre de la page (renuméroté 1000, 2000…), la ventilation et les totaux égaux à ceux de l'ancien ; les deux « Oui » et les deux urgences non repris, et DITS en haut du brouillon ; R1 inchangé |
| 3. un téléphone qui RETARDE de trois minutes sur le serveur | ses premières écritures passent, aucun OP015 ; le prix changé et la ligne neuve se relisent par une autre session ; la réponse redonnée fait taire sa phrase |
| 4. la réponse PERDUE (R2) | la base avait préparé la version, le relais a coupé : Opus redemande avec le MÊME identifiant, et la base rend la MÊME version ; une seule en base ; après un rechargement complet de la page, la carte et le brouillon disent les mêmes choses |
| 4 bis. la mémoire des prix | une phrase écrite à 45 €, puis à 52 € ailleurs, PUIS le devis à 45 € recopié : la ligne la plus RÉCENTE en base est donc la copie à 45 €, et l'appui recopie quand même **52 €**, le dernier prix ÉCRIT (BASE-2) |
| 5. un second appel, avec un AUTRE identifiant | la version qui existe, en brouillon comme validée ; rien de recopié une seconde fois |
| 6. les refus | un devis noté accepté : **OP036** `accepte` ; un brouillon : `non_valide` ; un devis inventé, et le devis de A demandé par B puis par P : **OP027**, la MÊME phrase, même quand une version existe ; après chaque refus, rien d'écrit |
| 7. l'ancien noté accepté ENTRE-TEMPS (R2) | « Accepté » prévient d'abord ; la validation de la version est refusée, **OP036** `ancien_accepte`, sans prendre de numéro ; la note retirée, la même version se valide au rang suivant |
| 8. la version validée dans la séance où elle est née | un seul `valider_devis`, sur elle, au rang suivant, aucune erreur de page (jamais « il manque devisId ») ; sa fiche dit « Fait suite au n° … », celle de l'ancien nomme la version et l'ouvre |
| 8 bis. l'ancien noté accepté APRÈS | permis ; dit à trois endroits (ED-3) |
| 9. le lien, à l'écriture | le numéro ou le jour de l'ancien envoyés, le lien changé ou vidé, l'entreprise changée : **403 · 42501** ×5 ; B qui relie son devis à celui de A : OP036 `non_valide` ; une seconde version à la main : **409 · 23505** ; B qui crée au nom de A : la règle de la table refuse, 403 |
| 10. un blocage | P bloque A : la version de R4 est refusée, **OP036** `blocage`, rien d'écrit |
| 11. l'ancien supprimé | R1 supprimé à l'écran : sa version validée ne bouge pas d'un octet, et garde le numéro et le jour de l'ancien (« … (supprimé) ») ; les DEUX réponses perdues d'une version de la version : le même identifiant, une seule version ; le compteur ne recule pas |
| 12. l'export | 54 clés, les trois colonnes du lien dans `devis_emis` ; rien de A chez B ; chez P, seul l'identifiant de l'artisan à qui elle a écrit et qu'elle a bloqué |
| 13. le ménage | P, B puis A supprimés par le chemin de l'application, trois documents retirés (les deux autres étaient partis au pas 11), reconnexions refusées |

**Les numéros** : A a pris **six numéros, `DEV-2027-0001` à `0006`, sur SON
compteur**, parti avec lui. **Aucun numéro du propriétaire n'a été consommé.**

**Le relevé de fin est identique au relevé de départ** ; aucune ligne aux
identifiants de l'essai dans les 121 colonnes de type `uuid` de `public`. Les
deux preuves SIRET d'essai restent (elles expirent d'elles-mêmes, le connecteur
refuse un `delete`).

**Les journaux du serveur, lus le jour même** : 916 requêtes dans la fenêtre du
contrôle (486 du navigateur, 402 de `curl`, 28 de la fonction `compte`) ; 26
refus, tous attendus, dont l'appel sans compte que l'orchestrateur avait fait
juste après la migration. Erreurs PostgreSQL : 42501 ×11 (dont cet appel),
OP027 ×6, OP036 ×5, 23505 ×1 ; ni OP015, ni OP016, ni blocage croisé. **Aucune
connexion temps réel** n'est arrivée au serveur (neuf demandées, neuf
interceptées), aucune vue comptée, aucun « Ménage incomplet », aucune requête
de l'iPhone. PostgreSQL 17.12.

## Le contrôle du journal, et ses réserves

`controle-du-journal.md`, écrit par un second agent qui n'a pas fait l'essai :
890 réponses au journal, dont 887 recoupées une à une avec `edge_logs`, 0 écart,
et les trois autres (la fonction `compte`) retrouvées dans ses propres journaux ;
610 empreintes recalculées, 0 fausse ; les totaux et la copie refaits depuis les
corps ENVOYÉS, 0 écart ; son propre relevé de fin, identique au départ. Verdict :
**fidèle, avec réserves**.

- **R1, moyenne : la copie du lien vers une DEMANDE n'a jamais été éprouvée.** R1
  et R2, les seuls recopiés, n'ont aucun lien d'origine ; R4, le seul lié à une
  demande, n'a reçu que le refus du blocage. Ce rapport ne dit donc PAS que
  l'origine d'un devis se recopie sur la vraie base. Le mode d'emploi (§10) et la
  vérification `c3.remplies` laissaient croire que seul le lien vers une URGENCE
  manquait : c'est faux. Ce qui le tient aujourd'hui, hors de la vraie base : l'essai 58
  et la parité, sur PostgreSQL 16 (le banc y a remis l'oubli du lien vers une
  demande : refusé par les deux, S32e).
- les mineures : le journal dit « 43 colonnes recopiées », la fonction en recopie
  **35** (les huit autres sont l'entreprise, six totaux que la base recalcule et
  la date du « Oui » au bâtiment neuf) ; aucune ligne « zone » ni « réserve » n'a
  été recopiée ; trois phrases de l'écran n'ont jamais été vues AFFICHÉES ; la
  recherche de fin de l'auteur oubliait cinq identifiants (cherchés par le
  contrôleur : 0 ligne) ; le reste est dans son rapport (§7).
- **Une question ouverte depuis le 07/12 est réglée pour cet essai** : le
  `PATCH professional_profiles` (204) parti à la première connexion au navigateur
  vise la fiche JETABLE de A et n'écrit que `agent_propositions`, le « Plus tard »
  de la fenêtre qui propose de nommer l'agent (son filtre et son corps sont au
  journal). Que ceux de M2, de 2c-3a et de 2c-3b-2 étaient les mêmes reste
  DÉDUIT.

Deux choses vues sur les captures, à montrer au propriétaire : sur un brouillon
dont l'ancien est noté accepté, « Pour le remettre ✓ … aucun point », en vert,
juste sous « cette nouvelle version ne se valide pas » (chacune est vraie, mais
elles se contredisent à l'œil) ; et une ligne du mode de la réponse qui commence
par « : » (la passe typographique).

## Ce que l'essai n'a PAS éprouvé

- **l'iPhone** : rien. Ni le pouce, ni VoiceOver, ni le vrai PDF (ceux de l'essai
  sont inventés, envoyés par `curl`). Les quatorze questions attendent :
  `../construction-2c-5b/questions-iphone.md` ;
  > **Le même jour, après cet essai** : elles ont été envoyées, et l'essai sur
  > l'iPhone s'est arrêté à la question 2 — une attestation échue bloque toute
  > validation (`../essai-iphone-2c-5.md`). Les comptes d'ici n'en avaient aucune.
- **la copie d'un devis lié à une demande** (R1, ci-dessus), ou à une urgence ;
- **une validité finie**, et la version d'un devis dont l'offre est finie (une
  validité vaut un jour au moins) ;
- **deux appels vraiment simultanés**, et la suppression du compte pendant la
  copie : tenus par deux procédures SQL à deux sessions ;
- les refus `lien_autre` et `demande_pleine` (l'essai SQL 58 et la parité) ;
- **minuit, et le passage d'une année à l'autre** (éprouvés par le second regard
  de la migration, sur une copie locale) ;
- les lignes « zone » et « réserve » ; « Oui » à la question décennale, les signes
  de qualité, un vrai sous-traitant (l'identifiant est inventé), un logo ; le
  régime de franchise ;
- à l'écran, sur la vraie base : la validation de R1 à R4 (faite par l'API) ; le
  refus « blocage » ; supprimer un brouillon qui est une version ; neuf textes
  jamais affichés (§8 du contrôle) ; un écran de 320 points.
