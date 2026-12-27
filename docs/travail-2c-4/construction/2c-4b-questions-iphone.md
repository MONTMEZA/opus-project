# Les questions de l'essai de 2c-4b sur l'iPhone (cahier 2c-4 v3 §6.11.2)

> **Depuis le 27/12/2026** : la phrase « Aucune n'a encore été posée », plus
> bas, était vraie le 22/12. Ces questions ont été posées le 23/12 sous une
> forme simplifiée (réponse du propriétaire : « Plus tard », le 24/12), puis
> le 27/12 sous une forme adaptée, en DIX questions, toutes répondues
> « oui » : voir `../10-essai-iphone-2c-4b.md` (les questions telles qu'il
> les a reçues, et ce qui a été fondu ou retiré des treize ci-dessous).

Écrites le 22/12/2026 par le constructeur 4 sur 4, d'après ce qui est
construit (commits `7fb7342` à `76f98ca`), pour être posées au propriétaire
APRÈS la relecture unique et l'essai sur la vraie base (§6.10). Aucune n'a
encore été posée.

## Ce qu'il faut lui dire AVANT

1. **Sur le PC** : `cd C:\dev\opus`, `git pull`, puis `npx expo start -c`.
   Aucune migration, aucun paquet nouveau (`npm ci` n'est pas nécessaire),
   aucune reconstruction : `react-native-share` est dans Opus Dev depuis le
   26/11. L'essai se fait dans **Opus Dev**.
2. **Un brouillon d'ESSAI, créé exprès** (« Nouveau devis »), jamais un de
   ses trois vrais brouillons, et **envoyé à lui-même**, jamais à un client.
3. **Le numéro qu'il va prendre** : le compteur 2026 de son compte vaut 1
   (relevé le 21/12). Valider ce devis d'essai en 2026 prend
   **`DEV-2026-0002` pour toujours** — même si le devis est supprimé ensuite,
   ce numéro ne sera jamais redonné. Le prochain devis validé de ce compte en
   2026 portera `DEV-2026-0003`. (S'il valide après le 1er janvier, ce sera
   `DEV-2027-0001`.)
4. **Son attestation décennale** : au relevé du 12/11, elle finissait entre
   le 13/12/2026 et le 11/01/2027. Si elle a pris fin, la validation d'un
   devis qui répond « Oui » à « Ces travaux peuvent-ils engager votre
   garantie décennale ? » est refusée. Sur ce devis d'essai : qu'il réponde
   « Non », ou qu'il range d'abord sa nouvelle attestation dans « Mon
   entreprise ». (Si on la relève avant, c'est par la FORME seulement — finie
   ou non —, sans recopier sa date.)
5. **Les noms des fichiers** (sa remarque sur « effacement 1 » : la sonde
   les nommait « Essai du partage Opus - fichier invente 1.pdf », et
   iOS/Mail montrait parfois le nom de la photo d'origine). Pendant l'essai
   d'Opus, le devis s'appelle **« Devis DEV-2026-0002 (essai).pdf »** ; les
   pièces : « Devis DEV-2026-0002 - Attestation decennale.pdf »,
   « Devis DEV-2026-0002 - Justificatif label 1.pdf »… (sans accent, exprès :
   un nom accentué arrivait abîmé). Et le message dit, en toutes lettres, ce
   qui accompagne le devis.

## Les questions (dans Opus Dev, sur la vraie base)

1. Sur la fiche du devis validé : « Envoyer à votre client » est-il en
   premier, puis « Rouvrir le document » ?
2. Après l'appui sur « Envoyer à votre client » : voyez-vous
   « Préparation du document et des pièces… », puis l'avancement
   (« Fichier 1 sur 2 — … »), puis la liste « Fichiers préparés pour la
   feuille de partage : » ? Le bouton « Ouvrir la feuille de partage »
   est-il visible sans faire défiler ?
3. Le titre est-il « Essayer l’envoi de ce devis ? », avec la phrase « Ce
   devis a été validé pendant l’essai d’Opus… envoyez-le à vous-même. » ?
4. « Ouvrir la feuille de partage » : la feuille de l'iPhone s'ouvre-t-elle,
   avec tous les fichiers de la liste ?
5. Par Mail, à VOTRE adresse : tout arrive-t-il ? Sous quels noms (sur
   l'iPhone, et sur votre PC) ? Avec l'objet « Devis DEV-2026-0002 — <le nom
   de votre entreprise> » et un message qui commence par « Document d’essai,
   sans valeur : ce devis a été préparé pendant l’essai d’Opus. », puis
   « Bonjour, Voici le devis n° DEV-2026-0002 du <jour de la validation>, au
   format PDF… » ? Le PDF s'ouvre-t-il, avec « Document d’essai — sans
   valeur » sur chaque page ?
6. Revenu dans Opus après l'envoi : voyez-vous « Le partage s’est fait. Opus
   ne sait pas si le devis est arrivé chez votre client… », et le bouton
   « Rouvrir la feuille de partage » ?
7. Pendant la préparation (question 2), touchez « ‹ Devis » : la fiche
   revient-elle tout de suite ? Et « Supprimer ce devis » marche-t-il juste
   après ? (Faites ce point sur un SECOND brouillon d'essai si vous voulez
   garder le premier pour les questions 8 à 11 — il prendra aussi un
   numéro.)
8. **Ouvrez la fiche, passez en mode avion, puis touchez « Envoyer à votre
   client »** : la phrase est-elle en français (« Pas de connexion : le
   document et ses pièces n’ont pas pu être préparés, rien n’est parti… ») ?
   Puis, sans mode avion, « Réessayer » prépare-t-il les fichiers ?
9. « Rouvrir le document » marche-t-il toujours (le PDF sans « APERÇU »,
   avec « Document d’essai — sans valeur ») ?
10. Sur ce devis d'essai, AVANT de le valider, cochez dans « Énergie » un
    travail que couvre votre signe de qualité : à l'envoi, la préparation
    va-t-elle jusqu'au bout avec votre certificat de 8 Mo (la ligne
    « Le justificatif du label « … » (PDF, 8 Mo) » dans la liste) ?
11. Supprimez ensuite le devis d'essai depuis sa fiche : la suppression
    marche-t-elle comme avant (la confirmation, puis le devis disparaît de
    « Mes devis ») ?
12. Dans « Mes devis » d'Opus Dev, touchez « Exemple : volet d’envoi », puis
    « État suivant » jusqu'à « État 7 sur 30 » (une pièce manque) : la phrase
    de la pièce qui manque est-elle en haut, lisible sans faire défiler ? Le
    bouton dit-il « Ouvrir la feuille de partage quand même », EN ENTIER ?
    Puis « État 10 sur 30 » (l'attestation décennale a pris fin) : même
    question. (Au navigateur, sur un petit écran, la boîte de ces alertes
    finit SOUS les boutons du bas dans l'écran d'exemple : sa première ligne
    est visible, le reste se lit en faisant défiler. Sur l'iPhone, est-ce
    gênant ?)
13. Au moment d'envoyer par Mail (question 5) : pouvez-vous ajouter
    vous-même un fichier au message, depuis la fenêtre de Mail ? (La phrase
    « … puis ajouter vous-même au message ce qui manque, si vous l’avez »
    le conseille, sans que cela ait été vu sur l'iPhone.)

## Ce que ces questions ne couvriront pas

VoiceOver ; un envoi par Messages, WhatsApp ou AirDrop (la sonde l'a déjà
mesuré : seul Mail garde l'objet et le message) ; une pièce de plus de 20 Mo
(seule la sonde l'a vu) ; un téléphone qui n'est pas à l'heure de Paris.
