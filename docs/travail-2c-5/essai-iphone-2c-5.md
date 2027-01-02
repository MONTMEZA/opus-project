# L'essai sur l'iPhone — 2c-5a et 2c-5b, en une fois (commencé le 02/01/2027)

Dans Opus Dev, sur la vraie base, par le propriétaire. Les quatorze questions sont
dans `construction-2c-5b/questions-iphone.md`.

## Arrêt à la question 2 : l'attestation dépassée bloque, même après « Non »

Ses mots, le 02/01/2027 vers 14 h 26 (Paris) : « ok la je teste mais je ne peut pas
envoyer le devis car mon attestation decenal est depasser mais on avais dit que opus
previendrais mais ne bloquerez pas l'envois du devis ? »

**Relevé par la FORME** (14 h 27) : un brouillon créé à 14 h 18, deux postes dont un
« réparation urgente », « Non » à la décennale, tout le reste répondu ; rien de validé,
aucun compteur 2027 ; son unique assurance est une décennale, jointe, à date passée.

**Le défaut, MESURÉ** avec la vraie `composerLApercu`, sur un instantané rendu par la
vraie fonction (`cas-instantane.json`, cas 1, ses assurances remplacées ; il porte un
crochet à lui, d'où « 1 » au repos) :

| la décennale de « Mon entreprise » | réponse du devis | crochets | la mention de trop |
|---|---|---|---|
| valable, ou aucune, ou sans date de fin | « Non » | 1 | — |
| **échue** | **« Non »** | **2** | « [à compléter : la nouvelle attestation de votre assurance décennale, la précédente était valable jusqu’au …] » |
| **échue, ET la nouvelle rangée à côté** | « Oui » | **2** | la même |
| échue, seule | « Oui », ou rien | 2 | le marqueur du rang 11 (et le point de « Pour le remettre ») |

Deux règles justes chacune à part se contredisent ensemble :

- **D8 (2c-1, 26/11)** : une assurance dont la fin est passée reste sur la page, suivie
  d'un marqueur, quelle que soit la réponse à la décennale ;
- **CONTRE-SEC-1 (15/12)** : aucune page qui porte un crochet ne se valide (règle 9 de
  `peutValider`).

Donc, dès qu'une assurance de « Mon entreprise » est échue, **PLUS AUCUN devis ne se
valide**, tant qu'elle y reste avec sa date — même « Non » à la décennale, même avec la
nouvelle attestation ajoutée à côté. « Pour le remettre », lui, ne demande rien : seule
la petite phrase sous l'aperçu parle d'une « mention à compléter ».

`questions-iphone.md` promettait le contraire (« répondez « Non » […] le devis se
validera dans les deux cas ») : la mesure ne portait que sur `motifs_refus_remise`, pas
sur la page. **Une promesse sur un GESTE se mesure sur le geste entier, pas sur une de
ses règles.** L'essai de la vraie base ne pouvait pas le voir : les comptes jetables
n'avaient aucune assurance échue.

**Le contournement donné** : « Mon entreprise » → Assurances → la décennale → « Effacer
la date » → enregistrer, puis refaire l'aperçu. Réversible ; à remettre ensuite, ou
mieux, la nouvelle attestation et sa date, à la PLACE de l'ancienne. **Il ne débloque
qu'un devis « Non » à la décennale** (celui de l'essai l'est) : sans date, un devis
« Oui » ou sans réponse reste refusé par « Pour le remettre », sauf si la nouvelle, avec
sa date, est rangée à côté (MESURÉ le même jour).

**C'était écrit** : `docs/A-FAIRE.md` le notait depuis le 30/11 (« Après l'étape
2c-1 », 1.3), et la décision du 15/12 est née d'une RC professionnelle échue. Le même
blocage vient donc aussi d'une RC professionnelle, ou d'une autre assurance, à date
passée, même avec une décennale en cours (MESURÉ).

**À corriger, avec 2c-5c** : la page change, donc la composition monte ; et sa réponse
(ci-dessous) change aussi le rang 11 de « Pour le remettre », dans la base. C'est une
vraie migration, pas une ligne, à passer AVANT le `git pull`.

## Ce qu'il croyait décidé, et ce qui l'est

| quand | sur quoi | sa réponse |
|---|---|---|
| 12/11/2026, P1 (2b-3) | VALIDER un devis qui engage la décennale sans attestation valable | A : la remise est refusée |
| 15/12/2026, CONTRE-SEC-1 (2c-3b-4b) | VALIDER un devis dont la page porte un « [à compléter : …] » ; le cas mesuré était une assurance échue | « L'application refuse (Recommandé) » |
| 22/12/2026, Q4 (2c-4) | ENVOYER un devis déjà validé dont l'attestation a fini depuis | B : « L'ancienne, avec une alerte » |

Il pensait que celle du 22/12 valait aussi pour la validation. La question lui a été
posée le 02/01/2027 ; sa réponse, le jour même : **« Prévenir sans bloquer »**
(`8-reponses.md`). Pas encore construit : 2c-5c.

## Reprise, le 02/01/2027 de 15 h 05 à 15 h 13

Après « Effacer la date », le devis s'est validé (`DEV-2027-0001`, 15 h 05, document
rangé à 15 h 05 : relevé par la forme). Ses réponses, mot pour mot : **« 1 oui / 2 oui /
3 oui / 4 oui / 5 oui / 6 je le voix changer de cathegorie mais sur le devis il y a
toujour ecris accepter / »**, puis une capture de « Mes devis », case « Refusés ».

**La 6 n'est pas un défaut des données** : la base porte la bonne réponse (accepté, à
modifier, puis refusé, chacune écrite), la carte est dans la bonne case, et sa dernière
ligne dit « Refusé (noté le …) ». Ce qu'il lit « accepté », c'est **la pastille noire
« Validé »**, en haut de la carte : elle dit que LUI a validé le devis, pas que le client
l'a accepté. Dans la case « Refusés », au-dessus d'un devis refusé, elle dit le contraire
de ce qu'on voit.

**La leçon** : « Validé » a été choisi le 10/12, quand un devis validé n'avait pas encore
de réponse. 2c-5a a ajouté six réponses autour d'un mot qui en a l'air d'une septième.
Une étape qui ajoute un ÉTAT relit les mots des états d'avant, sur l'écran où ils se
croisent.

**La question 7 n'a pas été jouée hors réseau** : « Refusé » s'est écrit à 15 h 13 min 08,
réseau présent. À rejouer : remettre « Modifications demandées », PUIS le mode avion.
