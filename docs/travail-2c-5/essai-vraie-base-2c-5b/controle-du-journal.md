# Contrôle du journal de l'essai 2c-5b sur la vraie base

Fait le 02/01/2027 à partir de 13 h 09 UTC, par un second agent, sans faire
confiance à l'auteur de l'essai. La partie 1 a été écrite aussitôt (les journaux
du serveur ne vivent qu'un jour) ; les parties 2 à 8 ont suivi le même jour.

## Verdict : FIDÈLE, AVEC RÉSERVES

Ce que le journal dit a bien eu lieu, sur la vraie base, et chaque chiffre que
j'ai refait est juste. **Aucune réserve grave.** Une moyenne : le journal et le
mode d'emploi laissent croire que le lien vers une DEMANDE a été recopié ; il ne
l'a jamais été (réserve R1, partie 7). Les autres sont mineures.

## 1. Les journaux du serveur (relevés le 02/01/2027, de 13 h 09 à 13 h 12 UTC)

Fenêtre demandée : de 12:55:00 à 13:08:30 UTC.

| | serveur | journal | écart |
|---|---|---|---|
| requêtes (`edge_logs`) | **916** : 486 du navigateur (relais), 402 de curl, 28 de la fonction `compte` (Deno) | 890 réponses portant un `cf-ray` | **expliqué à l'unité** |
| recoupées une à une par leur `cf-ray` (méthode, chemin, statut) | 887 | 887 | **0 écart** |
| au serveur, pas au journal | 29 | — | les 28 appels que la fonction `compte` fait elle-même pour les trois suppressions, et **un** `POST rpc/refaire_devis` sans compte, 401, à **12:58:54** : celui de l'orchestrateur (annoncé « vers 12:57 ») |
| au journal, pas dans `edge_logs` | — | 3 | les trois `POST /functions/v1/compte` : ils sont dans `function_edge_logs`, 200 ×3 |
| temps réel (`/realtime/`) | **0** | 9 connexions interceptées, jamais transmises | conforme |
| `enregistrer_vues` | **0** | 6 appels neutralisés | conforme |
| réponses 5xx · réponses servies par un cache | 0 · 0 | 0 | conforme |
| « Ménage incomplet » | **0** ligne | — | conforme |
| une autre application (l'iPhone, « OpusDev ») dans la fenêtre | **aucune** requête | — | Opus était bien fermé |

Erreurs de PostgreSQL (`postgres_logs`) :

| code | vu | attendu par le mode d'emploi |
|---|---|---|
| 42501 | 11 | 10, **plus** l'appel de l'orchestrateur (12:58:55) |
| OP027 | 6 | 6 |
| OP036 | 5 | 5 |
| 23505 | 1 (`idx_devis_remplace`) | 1 |
| OP003, OP015, OP016, 40P01, 55P03, 57014 | 0 | 0 |

PostgreSQL **17.12**, PostgREST 17.1 (cache du schéma rechargé à 12:56:48, après
la migration, avant le premier appel).

Après l'essai, à 13 h 11 UTC, une erreur 42703 de plus : c'est la mienne (une de
mes requêtes de lecture nommait une colonne qui n'existe pas).

## 2. Les chiffres, refaits

| | refait par moi |
|---|---|
| lignes de `verifications.jsonl` | 375 : 305 jugées (283 égalités, 22 règles) et 70 observations |
| les 305 jugées | 224 de l'essai, 37 du journal sur lui-même, 44 des relevés ; **0 en échec** ; aucun identifiant deux fois |
| empreintes SHA-256 (les deux côtés de chaque vérification) | **610 recalculées, 0 fausse** |
| les 283 égalités, rejugées sur les deux côtés gardés | 0 mal jugée |
| les 22 règles, relues une à une sur la valeur obtenue | 22 justes |
| heures de réponse du serveur, entre le début et la fin notés | 890 sur 890 (à 0,82 s près au pire : l'en-tête est à la seconde) |
| numéros d'écriture (`generation`) | 32, strictement croissants |
| le code servi au navigateur | `d9083af`, non modifié (`preuve-paquet.json`) ; `src/` n'a pas changé depuis (`git diff` vide) |

**Les totaux**, recalculés depuis les corps que le journal dit ENVOYÉS, jamais
depuis les lectures de l'auteur (en centimes) :

| devis | HT | TVA | TTC | réduction | acompte | toutes options |
|---|---|---|---|---|---|---|
| R1 (0001) | 36 382 | 5 096 | 41 478 | 5 198 | 11 406 | 91 866 |
| R2 (0002) | 149 350 | 29 870 | 179 220 | 5 000 | 60 000 | 179 220 |
| la version de R1, modifiée (0005) | 40 294 | 5 799 | 46 093 | 5 756 | 12 676 | 96 481 |
| R3, R4, R5 | — | — | 56 160, 44 280, 37 440 | — | — | — |

Ils sont égaux à ce que la base a rendu, partout où le journal le porte.

**Les numéros** : DEV-2027-0001 à 0004 (R1 à R4, validés par l'API), 0005 (la
version de R1, à l'écran), 0006 (la version de R2, à l'écran, APRÈS un refus
OP036 qui n'a pris aucun numéro). Au serveur : six `valider_devis` en 200 et un
en 400. Le compteur de A finit à 6 et ne recule pas quand deux de ses devis sont
supprimés.

**Les fins de validité** : 02/01/2027 + 45 jours = 16/02/2027 ; + 20 jours =
22/01/2027. Égales à celles de la base et de l'écran.

## 3. La copie, refaite à part

J'ai rebâti R1 et R2 depuis les requêtes envoyées, puis comparé à ce que la base
a rendu pour leurs versions.

| copie | en-tête (35 colonnes) | lignes (11 colonnes) | ventilation | totaux |
|---|---|---|---|---|
| R1 → sa version | 0 écart | 6 sur 6, 0 écart | identique | égaux |
| R2 → sa version | 0 écart | 2 sur 2, 0 écart | identique | égaux |
| la version de R1 → sa propre version | 0 écart | 7 sur 7, 0 écart | identique | égaux |

- Les deux « Oui » de R1 (bâtiment neuf, paiement à la signature) sont revenus à
  vide ; les deux « Non » de R2 ont été gardés.
- L'ordre des lignes est celui de la page, renuméroté 1000, 2000, 3000…
- Les marques « réparation urgente » (deux dans R1, une dans R2) ne sont pas
  recopiées.
- L'ancien devis n'a pas bougé (comparé par l'auteur ; ses deux côtés relus).
- « 43 colonnes recopiées », dit le journal. La fonction en recopie **35** ; les
  huit autres sont l'entreprise, six totaux que la base recalcule, et la date du
  « Oui » au bâtiment neuf. Les 43 comparaisons sont justes, le mot est trop large.

## 4. Les vérifications qui ne prouvent rien, ou presque, par construction

Elles sont justes, mais elles ne pouvaient guère échouer :

- `c3.*.creation`, `c3.*.client`, `c3.*.faits` : elles relisent ce que le script
  vient d'envoyer ;
- `c3.remplies` : elle prouve que la donnée EXISTE, pas qu'elle a été copiée ;
- les 37 `journal.*` : le journal se relit lui-même. Leur vraie preuve est la
  partie 1 ;
- `fin.ids.9` et `fin.ids.10` : un seuil (« au moins 1 »), pas un nombre attendu ;
- `p12.contre_epreuve` : les identifiants cherchés viennent de la même base ;
- `p4.haut` et `p11.perdues` pour la phrase « Opus ne sait pas… » : elles
  vérifient qu'elle est ABSENTE ; aucune ne l'a jamais vue présente (R4) ;
- `p4.memoire.appui` : « 52 » est ramené à « 52,00 » avant d'être comparé ;
- `p7.refus` : ce qui suivait la phrase du refus dans le bandeau est retiré
  avant la comparaison.

## 5. Mon propre relevé de fin (13 h 11 UTC, lecture seule)

- **100 valeurs relevées** : 97 identiques au départ. Les trois autres sont
  l'heure, et les deux preuves SIRET d'essai, encore valables (réécrites pour
  l'essai, elles expirent seules).
- **59 identifiants cherchés** dans les 121 colonnes de type `uuid` de
  `public` : **0 ligne**. Les 54 de l'auteur, et cinq qu'il n'avait pas (des
  lignes de la version de R1, parties avec elle).
- Comptes, identités, sessions, jetons de rafraîchissement : 0. Fichiers sous
  leurs dossiers : 0.
- Aucune ligne datée entre 12 h 57 et 13 h 09 dans les 75 colonnes de date de
  `public`.
- Le ménage : trois comptes supprimés par le chemin de l'application, trois
  reconnexions refusées ; cinq documents créés, cinq retirés.

## 6. Les quinze captures (toutes regardées, 393 × 852)

**Les textes.** Les 26 phrases que l'essai attend ont été comparées par un
script au code : 24 sont au mot près dans `src/lib/reponse-devis.js`, les deux
autres sont des morceaux exacts de `src/lib/devis.js`. Ce qui se lit sur les
captures est bien ce texte-là. Rien n'est tronqué, rien n'est illisible, aucun
montant ni aucune date n'est faux.

| ce qui se voit | où | ce que c'est |
|---|---|---|
| le bandeau recouvre la validité, le client et l'objet | `r1-fiche-version` | un moment, pas un défaut durable : la même fiche est entière dans `offres-fiche-version`. Il est ROUGE pour une validation réussie (déjà noté en 2c-3b-4b) |
| la phrase du refus n'est PAS sur l'image | `accepte-refus` | le bandeau était déjà refermé. L'image montre « Ce devis n’a pas été validé : le détail est dans… ». La phrase exacte n'est prouvée que par `p7.refus` |
| « Pour le remettre ✓ … aucun point », en vert, juste sous « cette nouvelle version ne se valide pas » | `accepte-version-bloquee` | les deux phrases sont vraies séparément et se contredisent à l'œil. À montrer au propriétaire |
| une ligne qui commence par « : » | `offres-mode-ancien` | une espace ordinaire avant les deux-points, dans un texte NEUF de 2c-5b |
| un guillemet ouvrant seul en fin de ligne (« ses pages portent « ») | les cinq captures d'une fiche | même cause, texte de 2c-3b-4 |

**Secrets et données personnelles** (tout le journal et tous les outils, PNG
compris, adresses décodées) : **aucun**. Ni jeton, ni clé (neuf `apikey` retirées
des adresses), ni mot de passe, ni adresse IP. Les seules adresses e-mail sont en
`@exemple-opus.test` ; les deux téléphones sont dans une tranche réservée à la
fiction ; les deux SIRET sont les deux fictifs de l'essai. Tout identifiant du
journal est un des 59 de l'essai ; 42 identifiants étrangers sont remplacés par
`<autre>`. Aucune capture ne montre le Fil ni un vrai compte.

## 7. Les réserves

| | gravité | quoi | la preuve |
|---|---|---|---|
| R1 | **moyenne** | **la copie du lien vers une demande (`quote_request_id`) et de `source = 'demande'` n'a jamais été éprouvée.** `c3.remplies` et le §10 du mode d'emploi disent que seul le lien vers une urgence manque | les corps envoyés : R1 et R2, seuls copiés, ont les deux liens vides et `source = 'manuelle'`. R4, seul lié à une demande, n'a reçu que le refus OP036 « blocage » ; personne n'a demandé sa version AVANT le blocage |
| R2 | mineure | « 43 colonnes recopiées » : 35 le sont | `refaire_devis`, section 58.2 |
| R3 | mineure | les types « zone » et « réserve » ne sont jamais copiés | les lignes envoyées : pièce, poste, option |
| R4 | mineure | trois phrases de l'écran que l'essai connaît n'ont jamais été vues affichées : « Opus ne sait pas si… », « Noté accepté : pour des travaux en plus… », « Définitif : ce brouillon… » | les deux premières ne sont jugées qu'absentes (`p4.haut`, `p11.perdues`, `p7.fiche_acceptee`) ; la troisième n'est appelée par aucun script |
| R5 | mineure | `p3.ecritures` dit « jamais sur l'ancien », et ne regarde que le verbe et la table | je l'ai vérifié dans les corps envoyés : les deux écritures visent la version |
| R6 | mineure | `p9.doublon` ne garde que le code 23505, pas le nom de l'index | `idx_devis_remplace` vient des journaux du serveur |
| R7 | mineure | les réponses reçues par curl ne sont pas gardées telles quelles, seulement comme côté « obtenu » | 37 corps reçus au journal, tous du navigateur |
| R8 | mineure | la recherche de fin oubliait cinq identifiants | cherchés par moi : 0 ligne |

Et un point que 2c-5a laissait ouvert, réglé ici : le `PATCH
professional_profiles` (204) de 13:01:09 vise la fiche JETABLE de A et n'écrit que
`agent_propositions` (« Plus tard ») ; son filtre et son corps sont au journal.

## 8. Ce que l'essai n'a PAS éprouvé

Ce que dit le mode d'emploi (§10) :

- une validité finie, et la version d'un devis dont l'offre est finie ;
- deux appels simultanés ; la suppression du compte pendant la copie ;
- un devis lié à une urgence ; les refus `lien_autre` et `demande_pleine` ;
- minuit, et le passage d'une année à l'autre ;
- l'iPhone : le pouce, VoiceOver, le vrai PDF (ceux de l'essai sont inventés) ;
- les montants de R1 à R4 à l'écran au moment de valider.

Ce que j'ajoute :

- **la copie d'un devis lié à une demande** (R1) ;
- les types « zone » et « réserve » ; « Oui » à la question décennale ; les
  signes de qualité, l'attestation, un vrai sous-traitant (l'identifiant est
  inventé) ; un logo ;
- le régime de franchise ;
- les trois phrases de R4, et six autres jamais attendues : « La nouvelle version
  est prête… », « Cet appareil ne sait pas… », « La base d’Opus n’est pas encore
  prête… », « Opus n’a pas pu vérifier… », « … il était valable jusqu’au… »,
  « Ce devis-ci ne change pas. » seule ;
- supprimer, à l'écran, un brouillon qui est une version ;
- le refus « blocage » à l'écran (il n'a été vu que par l'API) ;
- un écran de 320 points.
