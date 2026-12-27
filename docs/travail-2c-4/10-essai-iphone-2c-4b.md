# 2c-4b — l'essai d'« Envoyer à votre client » sur l'iPhone du propriétaire (27/12/2026)

Le 27/12/2026, de 11 h 51 à 12 h 07 (heure de Paris, d'après les journaux
de la base ; de 10 h 51 à 11 h 07 UTC), par le propriétaire, sur son iPhone,
dans **Opus Dev**, sur la **VRAIE base**.

- **La version** : le dépôt était à `470e96e` (de la documentation). Le
  dernier commit de CODE est `ac1e2f5` (23/12, l'élision devant un
  sous-traitant) : entre les deux, seuls `docs/` et `CLAUDE.md` ont changé
  (MESURÉ : `git diff --name-only ac1e2f5 470e96e`). Aucune migration, aucune
  reconstruction depuis le 26/11 : Opus Dev est celui construit ce jour-là.
- **Qu'il ait fait `git pull` jusqu'à `470e96e`** ne se vérifie pas d'ici.
  Ce qui est sûr : sa réponse 1 (le bouton « Envoyer à votre client ») exige
  au moins `823b03f` (2c-4b, 5/8), et les journaux nomment l'application
  « OpusDev » (MESURÉ). L'élision de `ac1e2f5` ne joue pas ici : le devis
  n'avait aucun sous-traitant.
- **Qui a fait quoi** : les tests lui ont été donnés le 27/12 par
  l'orchestrateur de la session ; les deux relevés de la base (par la FORME
  seulement, par le connecteur de lecture) et la lecture des journaux ont été
  faits par l'orchestrateur, le même jour. La session n'a rien écrit dans la base.

## Ce qui lui a été dit avant, et les dix questions

Le message de l'orchestrateur du 27/12, tel qu'il l'a transmis (dans le
message réel, les apostrophes et les guillemets droits étaient
typographiques) :

~~~~text
## Avant de commencer

**Sur le PC** (rien d'autre, pas de `npm ci`) :
```
cd C:\dev\opus
git pull
npx expo start -c
```
Puis ouvre **Opus Dev** sur l'iPhone.

**Prépare un brouillon d'ESSAI**, créé exprès avec « Nouveau devis ». N'utilise aucun de tes vrais brouillons. Prends un client d'essai, ou toi-même. Remplis-le comme le 21/12, jusqu'à ce que « Pour le remettre » ne demande plus rien. Il y a deux choses en plus :
- dans **« Le chantier »**, à la question de la garantie décennale, laisse **« Oui »**. Ton attestation partira alors avec le devis ;
- dans **« Énergie »**, coche un travail que couvre ton signe de qualité. Puis réponds **« Non »** à « Sous-traitance ». Ton certificat de 8 Mo partira aussi.

Sous « À vérifier », un avis peut dire que ton attestation finit bientôt. C'est normal, ça ne bloque rien.

**Puis valide-le** avec « Valider et numéroter ». Il prendra le numéro **DEV-2026-0002, pour toujours**, même si on le supprime à la fin. Fais l'essai **avant le 1er janvier** : après, ce serait DEV-2027-0001. Et ton attestation finira peu après : il faudrait alors répondre « Non » ou ranger la nouvelle d'abord.

**Envoie-le uniquement à toi-même**, jamais à un client.

## Les tests

1. Sur la fiche du devis validé : vois-tu **« Envoyer à votre client »** en premier, puis « Rouvrir le document » ?
2. Touche « Envoyer à votre client ». Pendant que « Préparation du document et des pièces… » s'affiche, touche **« ‹ Devis »** : la fiche revient-elle tout de suite ?
3. Retouche « Envoyer à votre client » et laisse finir. Vois-tu l'avancement (« Fichier 1 sur 3 — … ») ? Puis une liste de **3 fichiers** : le devis, l'attestation décennale et le justificatif du label (8 Mo) ? Le titre est-il « Essayer l'envoi de ce devis ? » ? Le bouton « Ouvrir la feuille de partage » se voit-il sans faire défiler ?
4. Touche « Ouvrir la feuille de partage » : la feuille de l'iPhone s'ouvre-t-elle avec les 3 fichiers ?
5. Choisis **Mail**, vers TA propre adresse. Avant d'envoyer, peux-tu ajouter un fichier toi-même depuis Mail ? (Retire-le ensuite.) Une fois le mail reçu :
   - les 3 fichiers sont-ils arrivés ? Quels noms vois-tu, sur l'iPhone et sur ton PC ?
   - l'objet est-il « Devis DEV-2026-0002 — (ton entreprise) » ?
   - le message commence-t-il par « Document d'essai, sans valeur… » ?
   - le PDF s'ouvre-t-il, avec « Document d'essai — sans valeur » sur chaque page ?
6. De retour dans Opus : vois-tu « Le partage s'est fait. Opus ne sait pas si le devis est arrivé… » et le bouton « Rouvrir la feuille de partage » ?
7. Reviens à la fiche (« ‹ Devis »), **passe en mode avion**, puis touche « Envoyer à votre client ». Le message est-il **en français** (« Pas de connexion… rien n'est parti… ») ? Puis enlève le mode avion : « Réessayer » prépare-t-il les fichiers ? Une bande « Disconnected » peut apparaître : elle vient des outils de développement, pas d'Opus.
8. « Rouvrir le document » : le PDF s'ouvre-t-il sans « APERÇU », avec « Document d'essai — sans valeur » ?
9. Va dans « Mes devis », puis « Exemple : volet d'envoi ». Touche « État suivant » jusqu'à l'**état 7 sur 30** (une pièce manque) :
   - la phrase de la pièce qui manque est-elle en haut, lisible sans faire défiler ?
   - le bouton dit-il « Ouvrir la feuille de partage quand même », en entier ?

   Même question à l'**état 10 sur 30** (l'attestation a pris fin).
10. Pour finir, **supprime le devis d'essai** depuis sa fiche : la confirmation apparaît-elle, puis le devis disparaît-il de « Mes devis » ?

Réponds par numéro, comme d'habitude (« 1 oui / 2 non… »). Si un écran est bizarre, envoie-moi une capture.
~~~~

### Dix questions, et non treize

Ces dix questions ADAPTENT les treize écrites le 22/12 par le constructeur
4 sur 4 (`construction/2c-4b-questions-iphone.md`), qui avaient été posées
le 23/12 sous une forme simplifiée (réponse « Plus tard », le 24/12). Ce qui
a changé, question par question (la colonne « pourquoi » est DÉDUITE : les
raisons des changements n'ont pas été écrites avec les dix questions) :

| les treize (22/12) | devenues, le 27/12 | pourquoi |
|---|---|---|
| 1 — l'ordre des boutons de la fiche | 1, inchangée | — |
| 2 — « Préparation… », l'avancement (« Fichier 1 sur 2 »), la liste, le bouton sans défiler | 3 (« Fichier 1 sur 3 », les trois fichiers nommés) ; « Préparation du document et des pièces… » passe dans la 2 | le brouillon porte la décennale ET le certificat : trois fichiers, pas deux |
| 3 — le titre « Essayer l’envoi de ce devis ? » et la phrase « … envoyez-le à vous-même. » | fondue dans la 3 : le titre seul ; la phrase n'est plus demandée | une question de moins (raison non écrite) |
| 4 — la feuille, avec tous les fichiers | 4 | — |
| 5 — Mail : ce qui arrive, les noms, l'objet, le message, le PDF | 5 ; le message n'est plus cité que par son début (« Document d'essai, sans valeur… ») | — |
| 6 — « Le partage s’est fait… », « Rouvrir la feuille de partage » | 6 | — |
| 7 — « ‹ Devis » pendant la préparation, puis « Supprimer ce devis » juste après, au besoin sur un SECOND brouillon d'essai | 2 : « ‹ Devis » seul ; la suppression ne se fait qu'une fois, à la fin (10), sur le même devis | un second brouillon validé aurait pris un second numéro pour toujours : un seul numéro consommé |
| 8 — le mode avion, puis « Réessayer » | 7, avec la phrase sur la bande « Disconnected » | — |
| 9 — « Rouvrir le document » | 8 | — |
| 10 — le certificat de 8 Mo, coché dans « Énergie » AVANT la validation | passée dans « Avant de commencer », vérifiée par la 3 (la liste de trois fichiers) | cocher un travail se fait avant de valider : c'est la préparation du brouillon, pas un test après coup |
| 11 — la suppression depuis la fiche | 10 | — |
| 12 — l'exemple du volet, états 7 et 10, avec la parenthèse sur le navigateur (« Sur l'iPhone, est-ce gênant ? ») | 9, sans la parenthèse | la question « lisible sans faire défiler ? » couvre le même point (raison non écrite) |
| 13 — ajouter soi-même un fichier depuis Mail | fondue dans la 5 (« Avant d'envoyer, peux-tu ajouter un fichier toi-même depuis Mail ? ») | le même geste, dans la même fenêtre de Mail |

Et ce qui lui était dit AVANT a changé aussi :

- **la décennale** : les treize disaient « répondre « Non », ou ranger
  d'abord la nouvelle attestation » ; le 27/12, **« laisse « Oui » »**,
  parce que le relevé du matin la disait valable ce jour-là et encore le
  01/01/2027 : elle pouvait partir avec le devis, et donc être éprouvée.
  « Non » ou la nouvelle attestation ne valent que pour un essai fait trop
  tard ;
- **les noms des fichiers**, annoncés d'avance par les treize (point 5),
  ne le sont plus : la question 5 les DEMANDE, comme celle des treize, sans
  les dire d'avance ;
- **nouveau** : « Non » à « Sous-traitance » (aucune pièce de
  sous-traitant : trois fichiers exactement), l'avis « À vérifier » qui peut
  apparaître, et la consigne de faire l'essai « avant le 1er janvier » (les
  treize disaient seulement ce qui arriverait après).

## Ses réponses, mot pour mot

> « 1 oui / 2 oui / 3 oui / 4 oui / 5 oui / 6 oui / 7 oui / 8 oui / 9 oui /
> 10 oui »

Aucune capture. Il n'a pas détaillé les noms des fichiers vus dans Mail : la
question 5 les demandait, et « oui » n'y répond pas.

## Ce que la base en dit — deux relevés, par la FORME

MESURÉ par l'orchestrateur, le 27/12, par le connecteur de lecture, sans
recopier aucun nom, aucune adresse, aucun prix, aucune date d'attestation :

| | avant l'essai (juste avant de lui donner les tests) | après (12 h 08) |
|---|---|---|
| compteur 2026 de son compte | 1 | **2** — `DEV-2026-0002` est pris |
| compteur 2027 | — | aucune ligne |
| devis | 3, aucun validé | 3 (ses trois vrais brouillons), aucun validé ; dernière modification d'un devis : le 30/11 |
| blocs figés | 0 | 0 |
| lignes de devis (toutes) | — | 11 |
| objets dans l'espace « devis » | — | 0 |
| attestation décennale | 1, son fichier présent (76 514 octets), valable le 27/12 et au 01/01/2027, plus au 26/01/2027 | — |
| signe de qualité | 1, son certificat présent (8 132 170 octets), valable le 27/12, 8 travaux couverts | — |
| fiches du carnet de clients | 4 | 4, la dernière créée le 21/12 |
| comptes · objets de tout le stockage | — | 14 · 96 |

Le devis d'essai et son document ont donc bien disparu, et ses trois vrais
brouillons n'ont pas bougé. Aucune fiche de client n'a été créée : il a
repris une fiche existante (DÉDUIT des comptes ; laquelle, la session ne
l'a pas cherché — c'est le contenu du carnet).

## Ce que disent les journaux de la base

Lus par l'orchestrateur (journaux de la passerelle et du stockage, le
27/12) : des chemins, des méthodes, des statuts, des tailles. **219 requêtes**
sont passées par la passerelle entre 11 h 51 et 12 h 07, toutes venues de
l'application « OpusDev ». Heures de Paris :

| heure | ce que montrent les journaux | ce que c'est |
|---|---|---|
| 11 h 51 min 34 | rafraîchissement de la session | Opus Dev ouvert |
| 11 h 51 min 35 | une connexion temps réel (WebSocket, statut 101) | la connexion normale de l'application |
| 11 h 51 min 49 | `mes_devis_en_liste`, lecture du régime et des listes de « Mon entreprise » | « Mes devis » |
| 11 h 52 min 10 | `POST /rest/v1/devis` → 201 ; puis 14 `PATCH` du devis (200), 1 `POST` d'une ligne (201), 16 appels à `motifs_refus_remise` | le brouillon d'essai, CRÉÉ dans la séance, puis rempli |
| 11 h 55 min 31 | `apercu_du_devis` → 200 | l'aperçu |
| 11 h 57 min 28 | `valider_devis` → 200 | « Valider et numéroter » |
| 11 h 57 min 29 | `POST` dans l'espace « devis » → 200 | l'envoi du document |
| 11 h 57 min 30 | `ranger_le_document` → 200 | le document rangé : la chaîne entière, une seule fois |
| 11 h 58 min 10 | relecture du devis et de son bloc figé, deux listes du dossier « documents », puis signature et téléchargement du PDF (40 310 octets), de l'attestation (76 514) et du certificat (8 132 170) | préparation 1 |
| 11 h 58 min 22 | relecture, deux listes, le PDF (40 310), puis plus rien | préparation 2 |
| 11 h 58 min 39 | les mêmes étapes, et les trois fichiers (40 310, 76 514, 8 132 170) | préparation 3, complète |
| de 11 h 58 min 40 à 12 h 04 min 08 | aucune requête | la feuille de partage et Mail, sur le téléphone |
| 12 h 04 min 08 et 12 h 05 min 35 | deux reconnexions temps réel (101) | les connexions normales de l'application (pourquoi à ces deux instants n'est pas établi) |
| — | aucune requête | la tentative en mode avion (attendu) |
| 12 h 05 min 45 | relecture, deux listes, le PDF (40 310) | préparation 4, le « Réessayer » |
| 12 h 05 min 47 | `mes_devis_en_liste` | la fiche quittée, environ deux secondes après |
| 12 h 05 min 53 | lecture du régime et des listes de « Mon entreprise » (7 lectures) | depuis « Mes devis » |
| 12 h 05 min 55 | relecture du devis et du bloc, liste de l'espace « devis » | la fiche rouverte |
| 12 h 06 min 03 | signature et téléchargement du PDF (40 310 octets) | « Rouvrir le document » |
| 12 h 06 min 24 | `mes_devis_en_liste` | « Mes devis » relu |
| 12 h 07 min 27 | les lectures de la fiche | la fiche rouverte |
| 12 h 07 min 41 | `DELETE` du document dans l'espace « devis » (200), puis `DELETE` du devis (200, conditionné par la génération), puis `mes_devis_en_liste` | la suppression |

Trois faits MESURÉS de plus :

- **chaque téléchargement de la préparation 1 (les trois fichiers) est passé
  par une adresse signée et a été servi par le stockage** (`cf_cache_status`
  MISS), jamais par le cache du réseau
  de diffusion (la leçon du cache de 2c-3b-3) ;
- **pendant les préparations 1 à 3, aucune lecture d'`emetteur`,
  d'`emetteur_assurances` ni d'`emetteur_labels`** : l'envoi ne relit pas
  « Mon entreprise » (T7). Les lectures de 11 h 51 min 49 et de
  12 h 05 min 53 viennent de « Mes devis », hors de toute préparation ;
- **après 12 h 05 min 47, aucune pièce (ni l'attestation ni le certificat)
  n'est signée ni téléchargée** (les journaux du stockage ; le PDF signé à
  12 h 06 min 03 est celui de « Rouvrir le document ») : la préparation 4
  n'est pas allée plus loin que le PDF. Qu'elle se soit arrêtée PARCE QUE la
  fiche a été quittée est DÉDUIT du code (question 7, plus bas).

Ce que les journaux NE disent PAS : ce que l'écran a affiché, le contenu du
mail, la comparaison de la taille et du MD5 (elle se fait sur le
téléphone), et laquelle des préparations 1 et 2 est celle de la question 2.

## Question par question

« VU » : sa réponse. « MESURÉ » : les journaux ou les relevés de
l'orchestrateur. « DÉDUIT » : du code, avec le fichier.

| question | VU | MESURÉ | DÉDUIT |
|---|---|---|---|
| avant les tests : le brouillon et la validation | — (rien n'était demandé) ; ses « oui » supposent un devis validé à trois pièces | un brouillon créé dans la séance (`POST devis` 201, 11 h 52 min 10), puis `valider_devis`, l'envoi du document et `ranger_le_document`, une fois chacun (de 11 h 57 min 28 à 30) ; le compteur 2026 passe de 1 à 2 | le chemin corrigé par `c04dcd9` (la chaîne reçoit `devisIdInitial`, l'identifiant d'un brouillon né dans la séance : `src/screens/SaisieDevisScreen.js`) a marché une seconde fois après le 21/12 ; la page cite la décennale (« Oui ») et le certificat (un travail coché que le signe couvre) : `piecesCiteesParLaPage`, `src/lib/document-devis.js` |
| 1 | « Envoyer à votre client » en premier, puis « Rouvrir le document » | le document rangé à 11 h 57 min 30 | la fiche d'un devis au document rangé, sur l'iPhone, dans Opus Dev, pour un bloc d'essai, montre le bouton d'envoi (l'ordre E15, `src/screens/FicheDevisValide.js`) |
| 2 | la fiche revient tout de suite | une préparation s'arrête juste après le PDF (la 2, à 11 h 58 min 22) | « ‹ Devis » pendant la préparation : l'événement `retour` remet le volet au repos et abandonne (`voletApres`, `src/lib/envoi-devis.js`). La 2 ressemble à une préparation quittée ; la 1 a lancé les trois téléchargements, mais la fin du transfert du certificat, côté téléphone, n'est pas visible : laquelle est la question 2 n'est pas établi |
| 3 | l'avancement « Fichier 1 sur 3 — … », une liste de 3 fichiers, le titre « Essayer l'envoi de ce devis ? », le bouton sans défiler | préparation 3 : les trois fichiers signés et téléchargés, 40 310 + 76 514 + 8 132 170 = 8 248 994 octets ; aucune lecture de « Mon entreprise » | la liste « prêt » ne s'affiche qu'après la comparaison de la taille ET du MD5 de chaque fichier à ce qui est rangé (`comparer`, `src/lib/envoi-devis.js`) : les trois comparaisons ont réussi sur le téléphone. Par le MD5 et pas la taille seule : les trois fichiers sont sous 10 Mio, où l'eTag a été MESURÉ comme un MD5 le 23/12 ; les eTags du jour n'ont pas été relus. La liste a dû dire « 7,8 Mo » pour le certificat (`poidsLisible`, `src/lib/types-fichiers.js`, compte en Mio) |
| 4 | la feuille de l'iPhone s'ouvre avec les 3 fichiers | — (la feuille ne parle pas à la base) | les noms en ASCII ont été retrouvés dans le dossier de l'envoi, sinon la feuille ne s'ouvre pas (`ouvrirLaFeuille`, `src/lib/partage-devis.js`). **La première fois que la vraie fiche ouvre la feuille avec un vrai devis et ses vraies pièces** (la sonde du 22/12 n'avait que des fichiers inventés) |
| 5 | par Mail, à sa propre adresse : il peut ajouter un fichier depuis Mail ; les 3 fichiers arrivent ; l'objet est « Devis DEV-2026-0002 — (son entreprise) » ; le message commence par « Document d'essai, sans valeur… » ; le PDF s'ouvre avec « Document d'essai — sans valeur » sur chaque page | aucune requête de 11 h 58 min 40 à 12 h 04 min 08 | l'objet et le message viennent de `messageDAccompagnement` (`src/lib/envoi-devis.js`). Le geste que conseille le volet quand une pièce manque (« … puis ajouter vous-même au message ce qui manque, si vous l’avez. », `suiteManquantes`) est donc possible sur l'iPhone ; et le certificat, de 8 132 170 octets au départ, est arrivé avec les deux autres selon sa réponse — sa taille à l'arrivée n'est pas connue (Mail propose de réduire une image, MESURÉ par la sonde le 22/12, et le type des pièces n'a pas été relevé) |
| 6 | « Le partage s’est fait… » et « Rouvrir la feuille de partage » | — | cette phrase (`termine`) n'est dite que si la feuille rend `success: true` (`issueDuPartage`, `src/lib/envoi-devis.js`) ; elle ne dit jamais « envoyé » : iOS ne dit ni le destinataire ni l'arrivée |
| 7 | en mode avion, le message est en français ; « Réessayer » prépare de nouveau | en mode avion, aucune requête n'arrive ; la préparation 4 (12 h 05 min 45) atteint la base (relecture, deux listes, le PDF), puis « Mes devis » est relu à 12 h 05 min 47 : la fiche a été quittée environ deux secondes après le « Réessayer », avant la fin | le message est `refusReseau` : « Pas de connexion : le document et ses pièces n’ont pas pu être préparés, rien n’est parti. Réessayez ; si cela recommence, vérifiez votre réseau. » (`src/lib/envoi-devis.js`). Quitter la fiche relit « Mes devis » (`revenirDuDevis`, `src/OpusApp.js`), et son démontage arrête la préparation (l'événement `demontage`, `src/screens/FicheDevisValide.js`). Ce n'est pas un défaut |
| 8 | le PDF s'ouvre sans « APERÇU », avec « Document d'essai — sans valeur » | 12 h 06 min 03 : signature et téléchargement du PDF (40 310 octets) | « Rouvrir » passe à la même preuve que l'envoi, la taille et le MD5 (T12, `ouvrirLeDocumentRange`, `src/lib/devis-pdf.js`) |
| 9 | aux états 7 et 10 de l'exemple : la phrase de ce qui manque en haut, lisible sans défiler ; « Ouvrir la feuille de partage quand même » en entier | — (l'exemple ne lit rien en base) | ses données sont inventées (`src/data/volet-exemples.js`) ; seul son iPhone a été vu, pas un écran de 320 points |
| 10 | la confirmation, puis le devis disparaît de « Mes devis » | 12 h 07 min 41 : `DELETE` du document (200), puis du devis (200) ; après : aucun devis validé, aucun bloc figé, aucun objet dans « devis », le compteur 2026 resté à 2 | le compteur ne recule pas quand un devis validé est supprimé (`tient_le_compteur_de_devis`, `supabase/schema.sql` §55.1) |

**Rien de ce qu'il a vu n'est un défaut, et rien n'est à corriger.**

## Ce qui n'est PAS établi

1. **Les noms des fichiers vus dans Mail**, sur l'iPhone et sur le PC :
   « oui » ne dit pas quels noms. Que les pièces arrivent sous « Devis
   DEV-2026-0002 - Attestation decennale… » n'est donc pas VU. Le type des
   deux pièces (PDF ou image) n'a pas été relevé : si l'une est une image,
   elle arrive comme une photo, sans son nom (MESURÉ par la sonde le 22/12).
2. **Laquelle des préparations 1 et 2 est la question 2** (plus haut).
3. **Qu'une préparation relancée après une coupure aille jusqu'au bout** :
   la 4 a été quittée environ deux secondes après le « Réessayer ». Sa
   réponse « oui » dit qu'il a vu la préparation repartir.

   **Comment la fiche a été quittée** n'est pas établi non plus. LU dans le
   code : quand le volet est ouvert, deux barres de retour sont à l'écran,
   l'une sous l'autre — celle de l'application, qui porte le numéro du devis
   et quitte la fiche pour « Mes devis » (`onBack`,
   `screen === 'devisValide'`, `src/OpusApp.js`), et celle du volet,
   « ‹ Devis », qui revient à la fiche sans la quitter (`retourDuVolet`,
   `src/screens/FicheDevisValide.js`). Un appui sur la première donnerait
   exactement cette trace (DÉDUIT) ; rien ne le prouve. À lui demander,
   sans en faire un défaut : a-t-il vu deux barres, et laquelle a-t-il
   touchée ?
4. **L'avis « À vérifier » sur la fin de l'attestation** : s'il s'est
   affiché n'a pas été demandé.
5. **La comparaison par le MD5 plutôt que par la taille seule** : DÉDUITE
   (plus haut) ; les eTags du jour n'ont pas été relus.
6. **La bande « Disconnected »** en mode avion : s'il l'a vue n'a pas été
   demandé.
7. **Les trois connexions temps réel** venues de l'iPhone sont les
   connexions normales de l'application ; elles ne disent rien de la cause
   des connexions venues de HeadlessChrome pendant les essais au navigateur
   (08/12, 12/12, 17-18/12, 23/12), toujours pas établie.
8. **Ce que l'essai ne couvre pas** : VoiceOver ; Messages, WhatsApp ou
   AirDrop depuis la vraie fiche ; « Annoter » vraiment retiré de la feuille
   (pas demandé) ; l'arrière-plan pendant une vraie préparation (T21) ; une
   pièce réellement manquante ou une attestation réellement finie sur la
   vraie base (seulement les états 7 et 10 de l'exemple) ; un écran de
   320 points ; Android.

## Les conséquences

- **`DEV-2026-0002` est pris pour toujours** (MESURÉ : le compteur 2026 de
  son compte vaut 2, et il n'y a aucune ligne pour 2027), même si le devis
  d'essai est supprimé. Le prochain devis validé de ce compte portera
  **`DEV-2026-0003`** s'il est validé avant le 1er janvier, et
  **`DEV-2027-0001`** à partir du 1er janvier (DÉDUIT de la règle du
  compteur, par entreprise et par année : `supabase/schema.sql` §55.1).
- **Son attestation décennale est à renouveler** : valable au 01/01/2027,
  elle ne l'est plus au 26/01/2027 (MESURÉ, sans recopier sa date). Sans la
  nouvelle rangée dans « Mon entreprise », un devis qui ne répond pas
  « Non » à « Ces travaux peuvent-ils engager votre garantie décennale ? »
  ne se validera plus : la réponse vide vaut « Oui », et un point du
  rang 11 de « Pour le remettre » bloque « Valider et numéroter » —
  `devis_attestation` (« La loi ») pour une réponse « Oui »,
  `devis_decennale` (« Par prudence ») pour une réponse vide (DÉDUIT : `motifs_refus_remise`,
  `supabase/schema.sql` §49.9 ; `peutValider`,
  `src/lib/validation-devis.js`). Un devis validé AVANT la fin garde
  l'ancienne attestation : envoyé après, le volet dira qu'elle a pris fin
  (Q4 = B : `alerteDecennale`, `src/lib/envoi-devis.js`).
- **Ses trois vrais brouillons n'ont pas été touchés** (MESURÉ : dernière
  modification d'un devis le 30/11, 11 lignes en tout).
- **La suite : l'étape 2c-5**, en remesurant d'abord le poids du paquet iOS
  (26 091 octets de marge sous l'alarme de 8 227 733, mesurés par GitHub sur
  `ac1e2f5`). Et, avant le premier VRAI devis : l'écran qui fait
  ré-accepter les conditions d'utilisation, et la réponse d'un juriste à
  J-V1.
