# Le plan de l'étape 2c-5 — dossier de travail (27/12/2026)

Rangé dans le dépôt pour ne pas être perdu (la règle posée après la perte du
16/12 : « Un travail de plusieurs heures s'envoie sur GitHub à chaque étape
finie »). L'étape 2c-5 est le « cycle de vie » d'un devis validé : la
réponse du client (accepté, refusé, à modifier), la validité dépassée, la
nouvelle version (« Refaire »), le rangement de « Mes devis », et la
question de la purge à un an des devis jamais acceptés.

- `1-lecture-plan.md` : ce que le plan prévoit, les décisions déjà prises, ce
  qui a changé de sens depuis le « lot 4 » d'octobre.
- `2-lecture-code.md` : le code et la base tels qu'ils sont (la vraie base lue
  par sa FORME seulement), et ce que 2c-5 y toucherait.
- `3-lecture-droit.md` : le droit (code civil, consommation, commerce, RGPD,
  CNIL) et les textes d'Opus.
- `4-cahier-v1.md` : la première version du cahier, écrite d'après les trois
  lectures. **Remplacée par la v2** : gardée pour la trace.
- `5-critique-droit.md`, `5-critique-base.md`, `5-critique-ecran.md`,
  `5-critique-controles.md` : les quatre critiques adverses de la v1
  (82 constats : 19, 21, 28 et 14 ; 10 graves). Chacune dit ce qu'elle a
  MESURÉ (sur une grappe PostgreSQL 16 privée, au navigateur en
  démonstration, ou sur la vraie base par sa forme seulement) et ce qu'elle a
  seulement LU.
- `6-cahier-v2.md` : **le cahier qui sert.** Il traite les 82 constats (76
  retenus, 6 retenus en partie, 0 écarté : le tableau « Ce qui a changé
  depuis la v1 » en tête). Une dernière vérification adverse y a trouvé 42
  écarts (des affirmations fausses sur le dépôt, des lignes de tableau mal
  formées, deux défauts de droit réintroduits) : corrigés avant ce commit.
- `7-questions.md` : les sept questions posées au propriétaire, en mots
  simples, la réponse recommandée en premier ; ce qu'il faut savoir sans rien
  répondre ; les deux phrases de la CGU « Vos devis » à approuver mot pour
  mot ; les 14 questions pour le juriste.

- `8-reponses.md` : les réponses du propriétaire, le 27/12 — toutes les
  recommandées : le cahier v2 sert tel quel, sans v3 ; la phrase de la CGU de
  2c-5a approuvée mot pour mot ; l'alarme de poids relevée à 8 327 733 octets ;
  puis ses réponses du 29/12 (un seul essai, la phrase de 2c-5b).
  **`scripts/verifier-legal.mjs` LIT ce fichier à chaque passage** (la phrase
  approuvée, entre le titre « La phrase approuvée mot pour mot (2c-5a) » et la
  ligne « (Apostrophes ») : ne pas le déplacer ni le renommer, ne pas changer
  ce titre, sinon `npm run verifier` rougit ou plante. Un jour où ce dossier
  serait fondu, changer d'abord le contrôle.

- `construction/` : 2c-5a construite le 27/12 (commits `f46e30d` à
  `42323ad`) — les passations des quatre constructeurs, le banc, les quatre
  relectures, les corrections, et les questions de l'essai sur l'iPhone.
- `migration-2c-5a/` : la migration A, construite, simulée et relue par un
  second regard dans la nuit du 27 au 28/12, **appliquée le 28/12 à 18 h 25**
  (heure de Paris), 55 lignes justes sur 55 avant comme après.
- `essai-vraie-base-2c-5a/` : l'essai de 2c-5a sur la vraie base, **joué le
  28/12 de 18 h 27 à 18 h 33** (heure de Paris), 225 vérifications justes
  sur 225. `rapport.md` est le compte rendu, à lire en premier ;
  `controle-du-journal.md`, le contrôle par un second agent (« fidèle, avec
  réserves », toutes mineures) ; `journal.tar.gz`, le journal ;
  `outils.tar.gz` et `MODE-D-EMPLOI.md`, les scripts et leur usage.

- `construction-2c-5b/` : 2c-5b (« Faire une nouvelle version ») construite les
  29 et 30/12 (commits `0b4429a` à `19076da`, puis les corrections `bcea868`,
  `638794b`, `63ce763`). `PLAN-2C-5B.md` est **le plan qui sert** : il corrige le
  cahier v2, et cette correction est elle-même corrigée sur un point (la
  migration porte 24 ordres, pas 22). À côté : trois préparations, sept
  passations, les deux moitiés du banc, les trois relectures, `corrections.md`
  (à lire en premier), et `questions-iphone.md`, **les quatorze questions de
  l'essai commun de 2c-5a et 2c-5b** (elles remplacent celles de
  `construction/`).
- `migration-2c-5b/` : la migration B, construite et simulée le 01/01/2027,
  relue par un second regard le 02/01 (« conforme »), **appliquée le 02/01/2027
  à 13 h 56** (heure de Paris), 137 lignes justes sur 137 avant comme après.
- `essai-vraie-base-2c-5b/` : l'essai de 2c-5b sur la vraie base, **joué le
  02/01/2027 de 14 h 00 à 14 h 08** (heure de Paris), 224 vérifications justes
  sur 224. `rapport.md` est le compte rendu, à lire en premier ;
  `controle-du-journal.md`, le contrôle par un second agent, le jour même
  (« fidèle, avec réserves », une moyenne) ; `journal.tar.gz`, `outils.tar.gz` et
  `MODE-D-EMPLOI.md`, le journal, les scripts et leur usage — son §10 dit à tort
  que seul le lien vers une urgence n'est pas recopié : voir la réserve R1.

- `essai-iphone-2c-5.md` : l'essai commun sur l'iPhone, **commencé le 02/01/2027**
  et arrêté à la question 2 : une attestation décennale échue bloque la validation
  de TOUS les devis, même après « Non ». Le défaut mesuré, le contournement, et sa
  réponse, « Prévenir sans bloquer » (`8-reponses.md`). `questions-iphone.md`
  promettait que « Non » suffirait : c'est faux jusqu'à la correction (2c-5c), et
  une note en tête de ce fichier le dit.

**Où on en est, le 02/01/2027.** 2c-5a et 2c-5b sont construites, migrées et
essayées sur la vraie base ; l'essai sur l'iPhone, pour les deux ENSEMBLE (sa
réponse du 29/12), est commencé, pas fini. **Le
`git pull` est permis depuis le 02/01/2027** : les titres « NE PAS FAIRE git
pull » des commits de 2c-5a et de 2c-5b ne valent plus. L'essai prendra deux
numéros pour toujours (`DEV-2027-0001` et `0002` de son compte). Reste ensuite
2c-5c, la page « Ce devis fait suite au devis n° … du … », qui montera
l'instantané et la composition, avec la correction de l'attestation échue.
