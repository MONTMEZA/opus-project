# 2c-4a — passation après les corrections (22/12/2026)

Commit **`dd75eb3`** sur `claude/vibrant-heisenberg-gfibrv` (poussé), après
`97c7f1c`. La note complète (constats vérifiés, corrections, épreuve de 29
sabotages, vérification d'ensemble) :
`/tmp/claude-0/s/356276643999/scratchpad/2c-4/epreuve-2c-4a/corrections.md`.

En bref : CODE-1 (un paquet qui lève à son chargement, attrapé par Metro, a
son repère et sa ligne), TEL-1 (une pause de 800 ms avant la feuille des
essais D et E), MES-1 (l'essai F en trois appuis : le troisième télécharge
en boucle le paquet de développement pendant l'arrière-plan), C3, C4, C6
(trois trous de contrôle du banc, fermés). Les mineurs sont dans
`docs/A-FAIRE.md`, « Après l'étape 2c-4a — ce qui reste (22/12/2026) ».

Sur le PC du propriétaire : `git pull` puis `npx expo start -c` — PAS de
`npm ci`, PAS de reconstruction.

## Les questions pour l'iPhone, mises à jour (remplacent celles de passation-2)

Avant : sur le PC, dans `C:\dev\opus`, `git pull` puis `npx expo start -c` ;
ouvrir **Opus Dev**, le même Wi-Fi que le PC, Profil → « Mes devis ». Tout
en bas des exemples : « Essais du partage (Opus Dev seulement) ». Ces essais
n'envoient que des fichiers INVENTÉS, jamais un devis ni un client, et
n'écrivent rien dans la base. Pour D et E, des photos à vous qui ne montrent
rien de privé ; envoyez toujours à VOUS-MÊME.

1. Lisez-vous « Partage dans l’application : oui » et « Paquet chargé :
   oui » ? Si une ligne dit « non », recopiez-la en entier. Si un écran
   ROUGE est apparu en ouvrant « Mes devis », recopiez son message ; si un
   avertissement jaune qui commence par « An error occurred while
   requiring » est apparu, recopiez-le aussi.
2. à 7. : inchangées (passation-2).
8. « Essai D : une de vos photos », UNE photo. La feuille de partage met
   environ une seconde à s'ouvrir après la Photothèque (c'est voulu).
   S'est-elle ouverte ? Puis Mail : propose-t-il de réduire l'image ?
   Envoyez en « Taille réelle » et dites la taille de la photo reçue.
9. « Essai E », plusieurs photos : la feuille s'est-elle ouverte ? Mail
   propose-t-il « Mail Drop » ou un lien ?
10. « Essai F : des téléchargements, en trois appuis » (Wi-Fi allumé, le PC
    qui tourne) : recopiez « Adresse de l’image », « Téléchargement 1 » et
    « Téléchargement 2 ». Puis mode avion, de nouveau « Essai F » :
    recopiez « Téléchargement 3 ».
11. inchangée (essai D, 30 s sur l'écran d'accueil pendant que la feuille
    est ouverte).
12. inchangée (quitter et rouvrir « Mes devis », « Fichiers encore là »).
13. NOUVELLE (MES-1). Quittez le mode avion et attendez le Wi-Fi. Touchez
    une troisième fois « Essai F », et allez AUSSITÔT à l'écran d'accueil de
    l'iPhone ; restez-y 30 secondes, puis revenez dans Opus Dev (et dans
    « Mes devis »). Attendez la fin (90 secondes au plus), puis recopiez les
    trois lignes : « Téléchargement 4… », « États d’Opus pendant ce
    temps… », et celle qui suit (« Celui qui était en cours… » ou « Opus
    n’a pas quitté l’écran… »). Dans la fenêtre PowerShell du PC, une ligne
    « iOS Bundled … » peut apparaître : c'est ce téléchargement, rien de
    grave.

Pour qui lira la réponse 13 : la mesure n'est faite que si la ligne
« Celui qui était en cours… » apparaît ; les états sont datés au moment où
le JavaScript les reçoit, qui peut être APRÈS le retour.

GitHub, sur `dd75eb3` : les deux jobs verts (`.hbc` iOS 8 084 926 octets,
marge 142 807).

## Ce qui n'est PAS vérifié

Rien sur l'iPhone ; la pause de 800 ms est DÉDUITE ; la variante
« constantes natives qui lèvent » de CODE-1 est LUE ; le navigateur n'a pas
été relancé (la sonde n'y est jamais rendue) ; les neutralisations du banc ;
`docs/travail-2c-4/` (le cahier) n'est pas mis à jour : ses questions
§6.11.1 ne connaissent ni la question 13 ni la pause de D et E.
