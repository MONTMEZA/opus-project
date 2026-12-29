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

- `construction-2c-5b/` : la préparation de 2c-5b, depuis le 29/12
  (`preparation-1-base.md`, `preparation-2-ecran.md`,
  `preparation-3-controles.md`) : ce que le constructeur doit changer au
  cahier, mesuré avant de construire.

**Où on en est, le 29/12/2026.** 2c-5a est construite, migrée et essayée sur
la vraie base ; **pas encore sur l'iPhone** (« Essai plus tard »). Le
propriétaire a choisi **un seul essai pour 2c-5a et 2c-5b ensemble**
(`8-reponses.md`, « Les deux réponses du 29/12/2026 ») : 2c-5b (« Faire une
nouvelle version ») se construit, et **il ne fait plus de `git pull` avant
qu'on le lui dise**, puisque la migration de 2c-5b devra passer d'abord. La
migration de 2c-5a, elle, est en place : les titres « NE PAS FAIRE git
pull » des commits `f46e30d` à `42323ad` ne valent plus pour elle. 2c-5c (la
page « Ce devis fait suite au devis n° … ») vient après.
