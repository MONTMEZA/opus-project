# Relecture unique de 2c-5b — angle CODE et CONTRÔLES

Dans la nuit du 29 au 30/12/2026, sur `19076da` (la plage `17792f7..19076da`).
Rien n'est modifié dans le dépôt, sauf ce fichier. Les mesures ont tourné dans
des clones sous `/dev/shm`, effacés ensuite ; aucune écriture, et aucune
lecture, sur la vraie base.

**Verdict : aucun grave. Un moyen (CODE-1), six mineurs.** Rien de ce qui est
relu ne fait planter Opus au démarrage, sur « Mes devis », sur la fiche ni dans
la saisie, que la migration B soit appliquée ou non ; aucun verrou ne reste
pris, aucune promesse ne reste en l'air, aucun contrôle ne rougira au Nouvel An.

## 1. Les constats

| id | gravité | en une phrase |
|---|---|---|
| CODE-1 | moyen | ce qui n'a pas été repris de l'ancien devis se tait quand sa lecture échoue, alors que la confirmation promet de le dire |
| CODE-2 | mineur | la réponse de cette lecture, arrivée après l'ouverture, descend tout l'en-tête de 124 points sous le doigt |
| CODE-3 | mineur | une version supprimée pendant que « Mes devis » se relit laisse une carte fantôme |
| CODE-4 | mineur | l'échec de cette même relecture pose un bandeau rouge par-dessus le brouillon qui vient de s'ouvrir |
| CODE-5 | mineur | sur un réseau qui ne répond pas, la feuille reste inerte jusqu'à quarante secondes, sans rien dire de plus |
| CODE-6 | mineur | trois champs de l'issue que personne ne lit, et un commentaire qui n'est pas vrai |
| CTL-1 | mineur | la condition « importé par l'application » ne voit pas un `import '…'` sans nom |

### CODE-1 — moyen — Une réponse non reprise se tait quand la lecture échoue

**Le constat.** La confirmation dit à l'artisan : « … les mêmes conditions ; si
une réponse n’est pas reprise, **il vous le dit en haut du brouillon** »
(`versionCorps`, `reponse-devis.js` l.276). Ces phrases viennent d'une lecture à
part, `api.rangementDuDevis`, faite une fois à l'ouverture de la saisie. Ratée,
elle ne laisse aucune trace : `SaisieDevisScreen.js` l.1484-1487 ne garde que
`x.ok === true`, et les deux autres sorties sont vides.

**MESURÉ au navigateur** (démonstration, 393 × 852, la version de « Réparation
d’une gouttière » : une ligne urgente, payable à la signature), la lecture
remplacée dans la page :

| la lecture | ce que dit le haut du brouillon, 4,5 s plus tard |
|---|---|
| réussie | « Nouvelle version du devis n° … », « Le paiement « À la signature » n’a pas été repris… », « La marque « réparation urgente » d’une ligne n’a pas été reprise… » |
| **ratée** | **« Nouvelle version du devis n° … », et rien d'autre** — ni la perte, ni l'échec |

Et dans les deux cas « Pour le remettre » dit « ce devis — aucun point » : rien
d'autre, nulle part, ne rappelle ces trois réponses (une réponse vide y vaut le
cas le plus protecteur). L'artisan peut donc valider une version où « À la
signature » et « réparation urgente » ont disparu en croyant avoir « les mêmes
conditions ».

**Contredit.** Ce qui se perd protège le client, pas l'inverse ; la lecture
repart à chaque ouverture ; elle suit de près une lecture qui a réussi, donc
l'échec est rare. C'est pour cela que ce n'est pas un grave. Mais c'est la
règle que ce projet tient partout ailleurs — un travail qui n'a pas pu se faire
ne ressemble pas à un travail fait — et c'est l'écran lui-même qui a promis.
Le plan ne dit nulle part que ce silence est voulu (cherché : « ratée »,
« illisible »).

**La correction proposée.** Un troisième état : la lecture ratée rendue à
`phrasesDeLaVersion` (`rangement: null, illisible: true`), qui ajoute une
phrase, par exemple « Opus n’a pas pu lire ce qui n’a pas été repris de ce
devis : fermez ce brouillon, puis rouvrez-le. » (à montrer au propriétaire).
Éprouver : `verifier-devis` 5b.g pour la phrase, 5b.i pour la branche.

### CODE-2 — mineur — L'en-tête descend de 124 points après l'ouverture

La même lecture, quand elle met 2,5 s à répondre : la ligne « Pour le
remettre » passe de **y = 247 à y = 371** sous le doigt, avec tout ce qui la
suit (MESURÉ, 393 × 852, deux phrases ; le bloc est au-dessus d'elle,
`EnteteDevis.js` l.205-213). C'est la règle que 2b-1 a mis sept tours à tenir
pour cette ligne.

**Contredit.** Un seul saut par ouverture, et seulement pour une version à qui
il manque une réponse ; ce qui se trouve 124 points plus haut ne s'écrit pas
d'un appui (« Pour le remettre » ouvre une carte, le bloc de la version ne se
touche pas). Mineur.

**La correction proposée**, si CODE-1 est corrigé : attendre cette lecture (deux
secondes au plus, par exemple) avant d'afficher la saisie d'une version, ou
réserver la place. Sinon, le noter dans `docs/A-FAIRE.md` avec sa mesure.

### CODE-3 — mineur — Une carte fantôme dans « Mes devis »

`faireUneNouvelleVersion` relance la lecture de « Mes devis » dès que la version
est faite (`OpusApp.js` l.4945). Si l'artisan supprime cette version avant que
la lecture ait répondu, `revenirDuDevis` n'en relance pas une autre
(`if (devisEtat !== 'chargement') chargerDevis();`, l.4725), et la réponse
partie AVANT la suppression remet la carte.

**MESURÉ** (la lecture retenue 6,5 s, sous les 8 s de son délai ; la version
supprimée 2,1 s après l'appui) : une seule lecture, « Brouillons (7) » pour
**six** brouillons en base, la carte « Fait suite à … » toujours là ; touchée,
elle dit « Ce brouillon n’existe plus. Il a été supprimé, peut-être depuis un
autre appareil. ».

**Contredit.** La mécanique existait avant (ouvrir « Mes devis », ouvrir puis
supprimer un brouillon pendant la lecture) ; 2c-5b y ajoute une lecture qui
part juste avant l'écran où l'on supprime. Il faut un réseau lent et une
suppression en quelques secondes ; la carte part à la lecture suivante, et rien
n'est perdu.

**La correction proposée.** Retirer la condition : `chargerDevis()` a sa
génération, une réponse périmée est déjà ignorée. Une ligne.

### CODE-4 — mineur — Un bandeau rouge sur une réussite

La même relecture (l.4945) part au moment où la saisie s'ouvre. Si ELLE échoue,
`chargerDevis` affiche « Vos devis n'ont pas pu être lus » (l.4465) par-dessus
le brouillon qui vient de s'ouvrir sans encombre (LU). La phrase est vraie, mais
elle tombe à côté du geste.

**Contredit.** Le code évite exactement ce cas pour une COUPURE (« hors ligne,
l’échec de la liste couvrirait celui-ci », l.4943-4944) ; pour une réussite, la
même raison vaut. Le retour depuis la saisie relit la liste de toute façon.

**La correction proposée.** Sur la fiche (`memeFiche`), ne pas relancer la
lecture : `if (devisLusRef.current && (faite || issue.coupure) && !memeFiche)`.
Elle ferme aussi CODE-3 dans sa forme mesurée. À vérifier : la carte de l'ancien
se relit au retour (`revenirDuDevis`), y compris quand on vient du carnet ; et
`verifier-devis` (5b.i) tient cette ligne, donc la changer se décide dans le
même commit.

### CODE-5 — mineur — Quarante secondes de feuille inerte

Un réseau qui ne répond pas (ni erreur, ni réponse) : premier appel, 20 s
(`DELAI_VALIDATION`, `api.js` l.4291 et 4351), puis le second aussitôt, 20 s de
plus (`OpusApp.js` l.4929-4930). Pendant ce temps la croix, le voile et
« Annuler » sont inertes (voulu), et la feuille dit la même phrase du début à la
fin (LU). C'est borné — la promesse finit toujours —, mais c'est la forme du
« je suis bloqué » du 04/10.

**Contredit.** La validation d'un devis fait pareil, et hors réseau franc
l'erreur revient tout de suite (mesuré par `mesure-devis`, « une coupure »).

**La correction proposée.** Au second appel, changer la phrase de la feuille
(« C’est plus long que d’habitude : Opus réessaie… »), ou la règle des cinq
secondes de l'aperçu. À `docs/A-FAIRE.md` si on ne le fait pas.

### CODE-6 — mineur — Trois champs sans lecteur, un commentaire inexact

- `issueDeLaVersion` rend `existante`, `erreur` et `basePasPrete` : aucun
  fichier de `src/` ne les lit (cherché dans tout `src/` ; seuls les contrôles
  les comparent). `erreur` est justifiée dans `verifier-devis` par « le détail
  technique d’Opus Dev », que l'écran n'affiche pas : sur l'iPhone du
  propriétaire, un refus inattendu (42501, 40P01…) n'aura que sa phrase
  française pour être compris.
- `VersionDuDevis.js` l.111 : « La feuille se ferme AVANT que la version
  s’ouvre ». Les deux changements d'état partent dans le même rendu (React les
  groupe). Sans effet au navigateur (mesuré par `mesure-devis`) ; sur l'iPhone,
  c'est la question déjà posée par le premier appui sur « Préparer la nouvelle
  version ».

**La correction proposée.** Afficher `erreur` en petit dans Opus Dev, comme
l'aperçu, ou retirer les champs ; corriger le commentaire.

### CTL-1 — mineur — Un import sans nom échappe à `verifier-dependances`

`AU_NAVIGATEUR` (30/12) tait deux chemins vers `ua-parser-js` tant que
l'application n'importe ni `ua-parser-js`, ni `fbjs`, ni `react-native-web`.
`importeParLApplication` ne reconnaît que `from '…'`, `require('…')` et
`import('…')`.

**MESURÉ** dans un clone, en tête de `src/lib/frappe.js` :

| ligne ajoutée | `verifier-dependances` | `verifier-imports` |
|---|---|---|
| `import { View } from 'react-native-web'` | code 1, la bonne vérification | code 0 |
| `import 'react-native-web'` | **code 0** | **code 0** (le paquet est déclaré) |
| `import 'ua-parser-js'` | code 0 | code 1 (paquet non déclaré) |

**Contredit.** La fonction date du 01/12, elle garde aussi `ws` de la même
façon ; personne n'écrit cette ligne par hasard. Mineur.

**La correction proposée.** Ajouter `import\s*` à l'alternance de l'expression
(`(from\s*|import\s*|require\(\s*|import\(\s*)`), et l'éprouver avec le tableau
ci-dessus.

## 2. Ce qui a été éprouvé

**Le Nouvel An** (`faketime`), aux deux heures où l'année de Paris n'est pas
celle d'UTC — la passation 7 a joué le 02/01 et le 20/01, pas cette heure-là,
et GitHub peut tomber dessus :

| | résultat |
|---|---|
| `verifier-devis`, `-demo`, `-legal`, `-postes`, `-etats`, `-annonces` le 31/12/2026 à 23 h 20 et le 01/01/2027 à 0 h 20 (heure de Paris) | code 0, douze sur douze |
| `npm run essais-sql` ENTIER le 31/12/2026 à 23 h 20 **UTC** (Paris est déjà en 2027 : l'essai 55 y numérote `DEV-2027-0001`) | « Les 54 essais rendent ce qu’ils rendaient » |

**Onze sabotages** que le banc de l'écran ne joue pas, chacun jugé sur la
vérification qui rougit :

| le défaut remis | refusé par |
|---|---|
| le premier appel jamais annulé · aucun délai · l'identifiant jamais transmis · l'exception relancée | 5b.f bis (quatre fois) |
| une coupure dite autrement | 5b.f, 5b.f bis |
| OP036 redevenu réessayable | 5b.j, 5b.f, 5b.f bis, 5b.l ; `verifier-etats` |
| le lien ajouté à ce que l'application ENVOIE | `devisVersBase` fait tourner, `rowToDevis`, « b ter » |
| le numéro de l'ancien lu dans la mauvaise colonne | `rowToDevis`, `unDevisSupabase` |
| la suppression d'une version dit encore « Rien n’avait été envoyé » | `verifier-postes` |
| 57014 pris pour un refus définitif | les contraintes du plafond, 5b.f |
| `ua-parser-js` importé par l'application | `verifier-imports` (et CTL-1) |

**Au navigateur**, un serveur à moi, trois lectures (réussie, lente, ratée) et
la carte fantôme : CODE-1 à CODE-3. Aucune erreur de page ni de console.

**Le poids**, relevé dans le journal de GitHub sur `19076da` : 8 297 289 octets,
**30 444 sous l'alarme**. La règle des 15 000 ne mord pas ; 2c-5c devra le
remesurer d'abord. GitHub : `verifier` et `essais-sql` verts sur `19076da`.

## 3. Ce qui a été cherché, et écarté

- **La base pas encore migrée** : `refaire_devis` absente → « La base d’Opus
  n’est pas encore prête… » ; `rangement_du_devis` et la liste d'avant rendent
  des liens vides ; `rowToDevis` rend `null` ; aucune requête ne NOMME une
  colonne `remplace_*` (LU). Rien ne plante, rien ne se perd.
- **Un verrou gardé** : `VERROU_DES_DEVIS` est rendu dans un `finally`, avant
  toute lecture de l'issue ; `enCours` du composant, sur chaque chemin.
- **Deux appuis rapprochés** : une référence, pas l'état ; et la base rend la
  version qui existe.
- **La fiche quittée pendant l'appel** : `ouvertureFiche` et l'écran relus après
  l'attente ; rien ne s'ouvre.
- **Passer d'une fiche à une autre** sans changer d'écran : la clé
  `fiche-<id>` remonte le composant ; le démontage arrête l'envoi et efface ce
  qu'il doit.
- **L'état né dans la séance** (« il manque devisId », 21/12) : une version est
  toujours ouverte par son identifiant EN BASE ; validée dans la séance où elle
  naît, elle est mesurée par `mesure-devis`.
- **Un premier appel resté en route** qui recréerait une version supprimée
  entre-temps : il faudrait qu'une requête abandonnée par le téléphone soit
  encore reçue après la suppression ; la base, elle, coupe à 8 s. Même résidu
  que la création du lot 1, déjà écrit.
- **La fenêtre « nommer votre agent »** par-dessus la version : elle s'ouvre sur
  le premier écran traversé avant la fiche ; je n'ai pas trouvé de chemin qui la
  garde en attente jusque-là.
- **42883 pris en bloc** pour « base pas prête » (`reponse-devis.js` l.939),
  alors qu'`api.js` exige ailleurs le nom de la fonction : conforme au plan, et
  « rien n’a été préparé » reste vrai dans les deux cas.
- **Du code mort** : hors CODE-6, chaque fonction neuve a son appelant.
  `oublierLaVersion` sert : après une coupure, une version ouverte puis
  supprimée laisserait son identifiant resservir.

## 4. Ce qui n'a PAS été vérifié

- rien sur l'iPhone : les deux `setState` groupés autour de la `Modal`, Hermes,
  la durée réelle de `refaire_devis` sur le réseau d'un chantier ;
- les lectures ratées et lentes sont SIMULÉES (l'export remplacé dans la page),
  en démonstration ; jamais sur la vraie base ;
- `mesure-devis` complet et `mesure-apercu` n'ont pas été rejoués (la passation
  7 l'a fait) ; `mesure-apercu` n'a pas été joué sous 2027 ;
- la section 58 de `schema.sql` a été lue, pas éprouvée : c'est l'angle de la
  relecture « base » ; les phrases de droit, celui du droit.
