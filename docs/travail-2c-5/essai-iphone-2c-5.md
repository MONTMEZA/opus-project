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
mieux, la nouvelle attestation et sa date.

**À corriger** : la page change, donc la composition monte, donc une migration d'une
ligne (`rendus_acceptes`) AVANT le `git pull` — avec 2c-5c, qui la monte déjà.

## Ce qu'il croyait décidé, et ce qui l'est

| quand | sur quoi | sa réponse |
|---|---|---|
| 12/11/2026, P1 (2b-3) | VALIDER un devis qui engage la décennale sans attestation valable | A : la remise est refusée |
| 22/12/2026, Q4 (2c-4) | ENVOYER un devis déjà validé dont l'attestation a fini depuis | B : « L'ancienne, avec une alerte » |

Il pensait que la seconde valait aussi pour la première. La question lui est posée le
02/01/2027 ; sa réponse s'écrira dans `8-reponses.md`.
