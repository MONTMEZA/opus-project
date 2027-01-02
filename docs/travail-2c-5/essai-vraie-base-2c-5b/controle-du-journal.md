# Contrôle du journal de l'essai 2c-5b sur la vraie base

Fait le 02/01/2027 à partir de 13 h 09 UTC, par un second agent, sans faire
confiance à l'auteur de l'essai. **Partie 1 écrite aussitôt** (les journaux du
serveur ne vivent qu'un jour) ; la suite vient dans le même fichier.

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
