/**
 * LA SAISIE D'UN DEVIS, MESURÉE AU NAVIGATEUR — lot 1 du module devis
 * (cahier du lot 1, §6.1-G et §7.3), puis la base de postes du lot P
 * (cahier du lot P, §6.2 et §7.3).
 *
 * POURQUOI UN SCRIPT, ET POURQUOI HORS DE `npm run verifier`
 * ----------------------------------------------------------
 * `verifier-cibles` lit la hauteur DÉCLARÉE de quelques briques ; aucun
 * contrôle ne mesurait un écran. Les « boîtes mesurées » des lots
 * précédents l'ont été à la main, dans un dossier de travail : le lot 2
 * retouchera cet écran, la mesure doit pouvoir se REJOUER. Elle demande un
 * serveur (`npx expo start --web`), d'où sa place à côté de
 * `gestes-tactiles`, et pas dans `npm run verifier`.
 *
 *   npx expo start --web -c --port 8097      (sans .env : la démonstration)
 *   npm run mesure-devis                     (ou : node scripts/mesure-devis.mjs --captures <dossier>)
 *
 * Il sort en code 1 dès qu'une mesure est fausse — c'est le code de sortie
 * qu'on lit, jamais le texte (la leçon de `verifier-montage`). Une mesure
 * qui n'a pas pu se faire (une cible introuvable) est un échec, pas un
 * silence.
 *
 * CE QU'IL MESURE, ET PAS SEULEMENT CE QU'IL REGARDE
 * --------------------------------------------------
 *   - la BOÎTE RÉELLE de chaque cible des écrans du devis : 44 points au
 *     moins, en hauteur ET en largeur. Une seule exception NOMMÉE : le
 *     `BtnMini` « Faire un devis » de « Pour moi » (36 de boîte), pour que
 *     sa rangée reste d'une hauteur avec « Ajouter à mes clients » (§4.7).
 *     La barre du haut, la barre du bas et le bandeau de démonstration ne
 *     sont pas des écrans du devis : ils sont relevés, pas jugés ;
 *   - les sept pastilles d'unité sur DEUX rangées à 390 points ;
 *   - le total affiché égal, au centime, à celui que `devis.js` calcule sur
 *     les MÊMES lignes — un modèle tenu ici, à qui l'on fait subir chaque
 *     geste fait à l'écran : un poste, une pièce, une zone, une réserve,
 *     une option, deux taux, un « Offert », la main-d'œuvre, la fourniture
 *     non comprise ;
 *   - `font-variant-numeric` CALCULÉ sur chaque montant (`tabular-nums`) ;
 *   - la position de la liste, identique avant l'ouverture d'une carte et
 *     après sa fermeture ;
 *   - le compte des appuis de la « deuxième chape » (≤ 2 avec la mémoire),
 *     et la main qui passe à la quantité ;
 *   - la garde de sortie : une carte incomplète, un appui sur la barre du
 *     bas — la bande apparaît, l'écran ne part pas ;
 *   - « Non enregistrée — Réessayer » : voir plus bas, ce qu'on simule ;
 *   - le régime de TVA : réel, puis franchise, puis réel, sans recharger ;
 *   - « Faire un devis » depuis une demande acceptée, depuis une urgence,
 *     depuis la fiche d'un client ; « Reprendre » ; « Pour qui ? » ;
 *   - aucun défilement horizontal à 320 de large, et le chrome fixe
 *     (barre du haut + barre du bas + pied) ≤ 202 points à 375 × 667.
 *
 * LES GESTES SONT DE VRAIS ÉVÉNEMENTS TACTILES (`Input.dispatchTouchEvent`,
 * comme `gestes-tactiles.mjs`) : un appui sur une pastille, une rangée,
 * « Poste suivant », une suggestion ; un glissement de la liste. Et chaque
 * appui vérifie que le doigt tombe bien SUR la cible (`elementFromPoint`) :
 * une cible recouverte est un défaut, pas un détail.
 *
 * UN PIÈGE DE `react-native-web`, MESURÉ (22/10/2026) : son `ScrollView`
 * traite `keyboardDismissMode="on-drag"` en appelant `dismissKeyboard()` à
 * la fin de TOUT défilement — une minuterie de 100 ms après le dernier
 * événement `scroll`, programmatique compris (pile relevée : `blur` ←
 * `blurTextInput` ← `dismissKeyboard` ← `_handleScroll` ← `handleScrollEnd`).
 * Un champ qui prend le focus juste après un défilement le reperd. iOS ne
 * ferme le clavier qu'au DÉBUT d'un glissement du doigt : ce n'est pas un
 * défaut d'Opus, et ce script le DISTINGUE — il relève chaque `blur()` et
 * sa cause, et un appui attend la fin d'un défilement qu'il a provoqué.
 *
 * « NON ENREGISTRÉE » EN DÉMONSTRATION, ET CE QUI EST SIMULÉ
 * ---------------------------------------------------------
 * En démonstration, il n'y a AUCUNE route réseau à couper : la base des
 * devis vit en mémoire (`src/data/devis-demo.js`), et une écriture y prend
 * `PAUSE_ECRITURE_DEMO` (300 ms, `api.js`). On simule donc l'écriture qui
 * ne revient jamais — le cas d'un réseau de chantier — en ALLONGEANT cette
 * pause au-delà du délai de la file (`DELAI_ECRITURE`, 8 s) : seule la
 * minuterie appelée depuis l'écrivain de démonstration est allongée, et
 * seulement pendant la mesure. La file annule, la rangée dit « Non
 * enregistrée — Réessayer », et « Réessayer » repart par le même chemin.
 * Ce n'est PAS PostgreSQL : sur la vraie base, la coupure se fait par
 * `page.route` (étape 9 du lot).
 *
 * LA BASE DE POSTES (lot P, 24/10/2026) — CE QU'IL EN MESURE
 * ----------------------------------------------------------
 *   - la mémoire du lot 1 regroupée par PHRASE : « chape » rend exactement
 *     DEUX propositions, la base d'abord (45,00 €), jamais 52,00 € ; leurs
 *     clés, reconstruites depuis les libellés par `rapprochement.js` sous
 *     `node`, sont différentes ; un appui recopie 45 et la phrase rangée,
 *     octet pour octet ;
 *   - sur une ligne neuve : « seuils » et « gravats » rendent UNE rangée,
 *     « faience » la base puis le dernier prix, « Pos » exactement trois
 *     « Pose », « Dalles » et « beton » la dalle — la réponse du propriétaire
 *     du 23/10 — et « Les », « Sas », « Aux » RIEN ;
 *   - chaque proposition affichée : un titre de deux lignes au plus, un
 *     détail d'UNE ligne, une rangée de 44 points (à 320 de large) ;
 *   - sur la carte : la référence AU-DESSUS du champ prix, l'écart dessous,
 *     leurs couleurs CALCULÉES (`C.muted` pour la phrase, `C.ink` pour le
 *     montant), « Ce poste existe déjà dans votre base. » sur une variante
 *     — la phrase du poste citée UNE fois, la référence la nommant déjà —,
 *     et RIEN de tout cela dans la liste du devis (Q3 a) ;
 *   - les deux feuilles (« Ajouter à ma base », la feuille d'un poste),
 *     jamais deux à la fois, et la course « ce poste existe déjà » : la
 *     décision avant les explications, atteignable à 320 × 568, et le prix
 *     tapé GARDÉ quand le poste arrive pendant la frappe ;
 *   - la feuille d'un poste ouverte depuis la carte : le prix actuel écrit,
 *     aucun « Retirer » ; dans la page, « Retirer le prix de référence » en
 *     DEUX appuis ;
 *   - la page « Ma base de postes », ses deux portes, sa recherche, ses
 *     écritures ; la base illisible : « Lecture impossible », jamais
 *     « Aucun poste » ; une relecture ratée, puis une écriture et
 *     « Réessayer » : la page et la carte retrouvent la base ;
 *   - les propositions de même titre, distinguées en tête de leur détail
 *     (« avec la fourniture » / « fourniture non comprise »), et la phrase
 *     d'un changement d'unité qui survit à une seconde proposition.
 *
 * La relecture « écran » du lot P (ECRAN1) a sorti ce que ces écrans
 * décident vers des fonctions pures de `postes.js` et de `devis.js`, que
 * `verifier-postes` (partie E bis) FAIT TOURNER sous `node`. Ce qui reste ici
 * seulement, parce que seul un navigateur le dit : une POSITION (la
 * référence au-dessus du prix, la décision dans l'écran à 320 × 568), une
 * COULEUR calculée, une feuille qui change d'état PENDANT qu'on tape, une
 * course entre une lecture et une écriture, et un geste.
 *
 * CE QU'IL SIMULE, ET COMMENT IL LIT LA BASE
 * ------------------------------------------
 * En démonstration, chaque requête de postes attend `PAUSE_POSTES_DEMO`
 * (`api.js`) dans `attendrePostes` (`devis-demo.js`). Comme pour les
 * écritures du devis, seule CETTE minuterie est allongée, et seulement le
 * temps d'une mesure : au-delà de 8 s, la lecture échoue ; à 7 s, deux
 * ajouts du même poste se croisent. Chaque requête de postes est aussi
 * COMPTÉE : une section ne peut mesurer « la première lecture » que si
 * aucune n'a encore eu lieu.
 *
 * Deux choses ne se voient pas à l'écran, et la mesure les lit dans les
 * modules que Metro a chargés (`__r.getModules()`, présent en
 * développement seulement) :
 *   - la base de démonstration, LUE par `api.mesPostes()` — la même porte
 *     que l'application —, pour ouvrir chaque section par sa PRÉCONDITION
 *     (« aucun poste de cette clé n'existe encore ») et pour constater ce
 *     qu'un geste a rangé. Une lecture, jamais une écriture ;
 *   - les annonces à VoiceOver (`retour.annoncer`) :
 *     `AccessibilityInfo.announceForAccessibility` n'est qu'une fonction
 *     vide sous `react-native-web`. La mesure l'écoute ; elle ne dit RIEN
 *     de ce que VoiceOver en fait sur l'iPhone.
 *
 * L'ORDRE DES SECTIONS A UNE RAISON. Les mesures de la base vivent AVANT
 * « Le régime de TVA » : passer en franchise puis revenir au réel REDÉCLARE
 * le régime, donc chaque prix de référence devient « fixé avant la
 * déclaration de votre régime de TVA actuel : vérifiez-le », et l'écart se
 * tait (T9) — c'est voulu, et ça rendrait leurs mesures muettes. Et toutes
 * vivent AVANT « Supprimer ce brouillon », qui efface « Sol du séjour ».
 *
 * CE QU'IL NE PEUT PAS DIRE
 * -------------------------
 * C'est Chromium et `react-native-web`, pas un iPhone. Chromium compense
 * ce qui change hors de l'écran (overflow-anchor), iOS non : une mesure de
 * position éteint l'ancrage (`sansAncrage`, relecture 5 de 2b-1, RELIRE4-D) —
 * sinon une ligne qui change de hauteur au-dessus de la vue ne déplace rien
 * ici, et tout sur l'iPhone. Les HAUTEURS, elles, ne dépendent pas de
 * l'ancrage. Et ni le clavier (et
 * donc ni le pied caché pendant la frappe, ni la virgule du pavé décimal),
 * ni le pouce, ni les chiffres tabulaires rendus par iOS, ni
 * `automaticallyAdjustKeyboardInsets` (que `react-native-web` jette). Et
 * trois des cinq états du régime de TVA ne se produisent pas en
 * démonstration : « en lecture » (la lecture y est immédiate), « échec »
 * (elle ne peut pas y échouer) et « non déclaré » (le compte de
 * démonstration a un régime, et l'on ne peut pas en « décocher » un).
 *
 * « POUR LE REMETTRE » (lot 2b-1, 05/11/2026) — la liste de ce qu'il
 * manque pour remettre un devis, dite par la base (`motifs_refus_remise`).
 * En démonstration, sa lecture (`motifsRefusRemiseDemo`) ne passe par
 * aucune route ni aucune minuterie : seul `new Date()`
 * (`entreeDesMotifsEmetteurDemo`) est sur son chemin. La mesure le COMPTE
 * quand la pile nomme les deux, et peut le faire LEVER — un réseau coupé,
 * ou OP027. Ce n'est pas PostgreSQL : sur la vraie base, la coupure se fait
 * par `page.route` (essai réel du lot). Elle mesure : la ligne du haut
 * visible à l'ouverture, UNE lecture par ouverture et aucune pour un
 * brouillon pas encore en base, le compte par endroit, la carte et ses
 * natures, un bouton par point de l'entreprise, la relecture à la fermeture
 * de « Mon entreprise », la rangée du bas sous « Conditions », un point
 * complété qui S'ÉTEINT, « Conditions » ouverte sur son champ et « ‹ Liste »
 * qui y ramène, la ligne qui garde sa hauteur dans tous les états, et
 * l'échec qui ne dit jamais « rien ne manque ».
 *
 * « À QUEL TITRE ? », « LE CHANTIER » ET LA TVA DÉCLARÉE (lot 2b-2,
 * 10/11/2026, cahier §5.5) — le bloc « À quel titre ? » de l'en-tête (la
 * proposition, la question, la feuille et son ordre, « — enregistrement… »
 * vu puis parti, une écriture qui ne revient pas, et sa HAUTEUR égale dans
 * tous ses états, à 393 et 320) ; le point « Dites à quel titre… » de la
 * liste et la partie « Votre entreprise » relue quand la réponse vue change ;
 * la rangée et la carte « Le chantier » (la confirmation, la date, la
 * hauteur égale, le plus long résumé compris, et la question TVA absente en
 * franchise) ; le point d'une ligne à 10 % sur un chantier neuf et
 * « Revoir « Le chantier » » ; la ligne « Pour le remettre » à 110 / 88
 * points à 393 ; « Mon entreprise » → TVA (le bouton VIES qui ne bouge pas,
 * la case décochée à chaque réponse, « déclaré » en vert, le retrait en deux
 * appuis). Ni VoiceOver sur la case, ni le pouce sur la feuille, ni la règle
 * P5 (il faudrait déplacer l'horloge) : l'iPhone et le banc de
 * `verifier-tva`.
 *
 * L'APERÇU AU FORMAT FINAL (étape 2c-1, cahier §6.1, §8.2) : la rangée
 * « Aperçu du devis (page A4) » dans le bas du devis — après « Conditions »
 * et la rangée « Pour le remettre », avant « Supprimer ce brouillon », 44
 * points par sa boîte, à 393 et 320 —, et sa phrase sur la même hauteur pour
 * un brouillon neuf ; « Mes devis » : les cinq exemples d'Opus Dev (trois en 2c-1, deux de plus en 2c-2) n'y
 * comptent pas parmi les cinq brouillons. Ce que la CARTE fait — le cadre
 * web, l'enregistrement, les refus — est mesuré par `mesure-apercu`.
 *
 * « POUR LE REMETTRE » PASSE AU VERT (demande du propriétaire, 25/11/2026)
 * — la DERNIÈRE section, et elle recharge la page : une démonstration neuve,
 * dont l'entreprise est complétée PAR L'ÉCRAN (les boutons de la carte). Elle
 * mesure le filet, le titre et la coche verts, l'étiquette parlée, la hauteur
 * à 393 et à 320, et un vert qui ne s'allume JAMAIS pendant un envoi, sur une
 * ligne non enregistrée ni sur une lecture coupée. Ni VoiceOver sur la coche,
 * ni le vert lu en plein soleil : l'iPhone.
 *
 * Pour la base de postes, pas davantage : ni le clavier sous les feuilles,
 * ni `hitSlop` (la croix d'une feuille mesure 18 × 20 ici, environ 38 × 40
 * au doigt), ni VoiceOver, ni Hermes. Deux `Modal` empilées ne laissent
 * aucun voile invisible sous `react-native-web` : ici on compte qu'il n'y en
 * a jamais deux ; ce qu'iOS en ferait, seul l'iPhone le dit. Et « modifié
 * entre-temps » ne se produit pas en démonstration : il est éprouvé par
 * `verifier-postes` (G) sous `node`, et sur la vraie base par l'API seulement
 * (une écriture tardive n'y touche aucune ligne ; l'écran ne l'a jamais montré).
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { fabriquerDevisDemo, fabriquerPostesDemo, fabriquerDevisValidesDemo, DEVIS_DEMO_IDS } from '../src/data/devis-demo.js';
import {
  totauxDevis, sousTotaux, totalLigne, validerLigne, trierLignes, UNITES, cleDeLigne,
  MENTION_FRANCHISE, PHRASE_RETENUE, DELAI_PAR_DEFAUT, avertissementDelai, coherenceRegime, tauxLisible,
  GABARITS_DE_LA_LIGNE, CHIFFRE_LE_PLUS_LARGE,
} from '../src/lib/devis.js';
import { cleDeRapprochement } from '../src/lib/rapprochement.js';
import {
  PHRASE_SORTIE, PHRASE_RETRAIT_DU_POSTE, PHRASE_POSTES_D_UN_CLIENT, changementDUnite, phraseSuppressionDuBrouillon,
} from '../src/lib/postes.js';
import { centimesLisibles } from '../src/lib/centimes.js';
import { messageDeContrainte } from '../src/lib/erreurs.js';
import { DELAI_ECRITURE } from '../src/lib/file-ecriture.js';
import { initialDemandesRecues } from '../src/data/demo.js';

const PORT = process.env.PORT || 8097;
const PW = '/opt/node22/lib/node_modules/playwright/index.js';
const { chromium } = await import('playwright').catch(() => import(PW).then((m) => m.default || m));

const iCaptures = process.argv.indexOf('--captures');
const DOSSIER = iCaptures > 0 ? process.argv[iCaptures + 1] : null;
if (DOSSIER) mkdirSync(DOSSIER, { recursive: true });

const TOUCHE = 44;
/* L'exception NOMMÉE (cahier §4.7, §6.1-G) : le libellé parlé du `BtnMini`
   de « Pour moi ». Aucune autre. */
const EXCEPTIONS = [/^Faire un devis pour la demande de /];

/* La pause de la base de démonstration, LUE dans `api.js` : si elle change,
   la simulation suit — et si elle disparaît, la mesure le dit. */
const PAUSE_DEMO = Number((readFileSync('src/lib/api.js', 'utf8').match(/const PAUSE_ECRITURE_DEMO = (\d+);/) || [])[1]);
/* …et celle de la base de postes (lot P), lue de même. */
const PAUSE_POSTES = Number((readFileSync('src/lib/api.js', 'utf8').match(/const PAUSE_POSTES_DEMO = (\d+);/) || [])[1]);
/* …et celle des LIEUX DE DÉPÔT (2b-5, `attendreLieux`) : la croix de « Mon
   entreprise » se mesure PENDANT un envoi, qu'on allonge par ce crochet. */
const PAUSE_LIEUX = Number((readFileSync('src/lib/api.js', 'utf8').match(/const PAUSE_LIEUX_DEMO = ([0-9]+);/) || [])[1]);

/* Les deux encres de la base de postes, LUES dans `theme.js` : la phrase
   d'aide en gris (`C.muted`), le montant à l'encre du texte (`C.ink`). Une
   couleur se mesure calculée, jamais supposée. */
const THEME = readFileSync('src/theme.js', 'utf8');
const rgbDuTheme = (nom) => {
  const m = THEME.match(new RegExp(`\\b${nom}: '#([0-9A-Fa-f]{6})'`));
  if (!m) return null;
  const v = parseInt(m[1], 16);
  return `rgb(${(v >> 16) & 255}, ${(v >> 8) & 255}, ${v & 255})`;
};
const ENCRE = rgbDuTheme('ink');
const GRIS = rgbDuTheme('muted');
const ORANGE_DE_LECTURE = rgbDuTheme('accentTexte');

let echecs = 0;
const verifier = (nom, ok, detail = '') => {
  if (ok) { console.log(`  ✔ ${nom}`); return true; }
  echecs += 1;
  console.error(`  ✘ ${nom}${detail ? `\n      ${detail}` : ''}`);
  return false;
};
const noter = (k, v) => { console.log(`    · ${k} : ${v}`); };
const net = (t) => String(t || '').replace(/[  ]/g, ' ');
/* Ce que la liste « Pour le remettre » dit d'une ligne qui n'est pas
   enregistrée (lot 2b-1, écart 8), en TOUTES LETTRES : une mesure qui
   l'importerait du code ne vérifierait rien. */
const PAS_COMPTE_1 = '1 ligne n’est pas enregistrée : elle n’est pas comptée dans cette liste.';
/* …et pendant que des changements partent (annexe B.8). */
const EN_ROUTE_LIGNE = 'Des changements partent : la liste sera à jour juste après.';
/* …et pendant la relecture qui suit la fermeture de « Mon entreprise »
   (relecture 4, 06/11/2026 : la ligne ne dit plus que cela, que quelque
   chose ait changé ou non). */
const MISE_A_JOUR_LIGNE = 'Mise à jour de la liste…';
/* Le nombre de gabarits de la ligne tant que quelque chose n'est pas compté
   sur un devis en base (`GABARITS_DE_LA_LIGNE`, relecture 4) : trois
   phrases × quatre décomptes, plus trois phrases d'état. Écrit en toutes
   lettres ici, comparé à la liste du code par le balayage. */
const NB_GABARITS = 15;
const euros = (c) => (c == null ? '—' : net(centimesLisibles(c)));

/* ======================================================================== */
/*  LE MODÈLE : les lignes du premier devis de démonstration, telles que     */
/*  `devis.js` les calcule. Chaque geste fait à l'écran lui est fait aussi. */
/* ======================================================================== */
const jeu = fabriquerDevisDemo(new Date());
const RENOVATION = jeu.devis.find((d) => d.id === DEVIS_DEMO_IDS.renovation);
const SEJOUR = jeu.devis.find((d) => d.id === DEVIS_DEMO_IDS.sejour);
const modele = trierLignes(jeu.lignes.filter((l) => l.devisId === RENOVATION.id)).map((l) => ({ ...l }));
const ligneDe = (debut) => modele.find((l) => (l.designation || '').startsWith(debut));
const totaux = () => totauxDevis(modele);
const ttcSejour = totauxDevis(jeu.lignes.filter((l) => l.devisId === SEJOUR.id)).ttc;
const TITRES = () => modele.filter((l) => l.type === 'zone' || l.type === 'piece').map((l) => l.designation);
/* Le taux qu'une ligne neuve REPREND au régime réel : celui de la dernière
   ligne DU MÊME TYPE d'ordre inférieur — un poste reprend un poste, une
   option une option : la règle de `tauxPour()` dans la saisie depuis la
   relecture « écran » des étapes 4 à 7 (B7). */
const tauxRepris = (ordre, type = 'poste') => {
  const avant = trierLignes(modele).filter((l) => l.type === type && Number(l.ordre) <= ordre);
  return avant.length ? avant[avant.length - 1].tauxTvaCentiemes : null;
};
const DEMANDE = initialDemandesRecues.find((d) => d.genre === 'devis');
const URGENCE = initialDemandesRecues.find((d) => d.genre === 'sos');

/* LA BASE DE POSTES DE DÉMONSTRATION (lot P) et les lignes de « Sol du
   séjour », telles que `devis-demo.js` les fabrique : les phrases que la
   mesure attend sont CELLES-LÀ, octet pour octet. */
const POSTES_DEMO = fabriquerPostesDemo(new Date());
const posteDemo = (debut) => POSTES_DEMO.find((p) => (p.designation || '').startsWith(debut));
const LIGNES_SEJOUR = trierLignes(jeu.lignes.filter((l) => l.devisId === SEJOUR.id));
const ligneSejour = (debut) => LIGNES_SEJOUR.find((l) => (l.designation || '').startsWith(debut));
const CHAPE = posteDemo('Chape sèche').designation;
const SEUIL = ligneSejour('Seuil de porte').designation;
const SEUILS = ligneSejour('Seuils de porte').designation;
const DEPOSE = posteDemo('Dépose de l’ancien').designation;
const DALLE = posteDemo('Dalle béton').designation;
const RAGREAGE = posteDemo('Ragréage').designation;

/* ======================================================================== */
/* LE NAVIGATEUR : `CHROME` s'il est donné, sinon le PREMIER chemin qui
   existe. Le chemin écrit en dur (`chromium-1194`) était celui des
   conteneurs d'avant ; celui du 16/11 n'avait plus que `chromium-1243`
   (et `chromium`, un lien vers lui) — la mesure ne se lançait plus du
   tout. On essaie l'ancien d'abord (rien ne change là où il existe), puis
   les nouveaux ; aucun ne répond : on le DIT, au lieu de laisser Playwright
   chercher un navigateur qu'il ne trouvera pas. */
const CHEMINS_CHROME = [
  process.env.CHROME,
  '/opt/pw-browsers/chromium-1194/chrome-linux/chrome',
  '/opt/pw-browsers/chromium',
  '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome',
].filter(Boolean);
const CHROME = CHEMINS_CHROME.find((c) => existsSync(c));
if (!CHROME) {
  console.error(`Aucun navigateur trouvé (essayés : ${CHEMINS_CHROME.join(', ')}). Donnez son chemin par CHROME=…`);
  process.exit(2);
}
const n = await chromium.launch({
  executablePath: CHROME,
  args: ['--no-sandbox'],
});
const ctx = await n.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
await ctx.addInitScript(({ pause, pausePostes, pauseLieux }) => {
  /* LA PAGE SEULE, jamais le cadre de l'aperçu (épreuve de 2c-3a, comme
     mesure-apercu) : Playwright pose ce script dans CHAQUE cadre, celui
     `sandbox=""` compris, où il est BLOQUÉ — « Blocked script execution in
     'about:srcdoc' » venait de cette mesure, pas du devis. */
  if (window.top !== window) return;
  /* LA SIMULATION DE L'ÉCRITURE QUI NE REVIENT PAS : seule la minuterie de
     `pause` millisecondes appelée depuis l'écrivain de démonstration
     (`ecrire`) est allongée, et seulement quand on le demande. */
  const origine = window.setTimeout.bind(window);
  window.__opusSuspendreEcritures = false;
  /* …et LA RALENTIR sans la perdre (relecture de 2b-1, ECR-1) : une durée en
     millisecondes, plus courte que le délai de la file (8 s), pour que
     l'écriture parte, reste EN ROUTE le temps d'une mesure, puis revienne.
     `null` = la vraie pause. */
  window.__opusPauseEcritures = null;
  /* LA BASE DE POSTES (lot P) : chaque requête de postes de la
     démonstration attend `pausePostes` dans `attendrePostes`. On les
     COMPTE, et on peut allonger leur pause le temps d'une mesure
     (`__opusPausePostes`, en millisecondes ; `null` = la vraie). */
  window.__opusRequetesPostes = 0;
  window.__opusPausePostes = null;
  /* LES LIEUX DE DÉPÔT DES DÉCHETS (2b-5) : chaque écriture d'un lieu de la
     démonstration (enregistrer, retirer) attend `pauseLieux` dans
     `attendreLieux`. On les COMPTE, et on peut allonger leur pause le temps
     d'une mesure (`__opusPauseLieux`, en millisecondes ; `null` = la vraie) :
     la croix de « Mon entreprise » PENDANT un envoi. */
  window.__opusEcrituresLieux = 0;
  window.__opusPauseLieux = null;
  /* LES ÉCRITURES DE LA DÉMONSTRATION, COMPTÉES (reprise « écran » du lot 2a) :
     chacune passe par cette minuterie, appelée depuis l'écrivain. Une ligne
     refusée qu'on renvoie à l'identique se COMPTE ici. */
  window.__opusEcritures = 0;
  window.setTimeout = (f, ms, ...reste) => {
    if (ms === pause && /\becrire\b/.test(String(new Error().stack))) window.__opusEcritures += 1;
    if (window.__opusSuspendreEcritures && ms === pause && /\becrire\b/.test(String(new Error().stack))) {
      return origine(f, 60000, ...reste);
    }
    if (window.__opusPauseEcritures != null && ms === pause && /\becrire\b/.test(String(new Error().stack))) {
      return origine(f, window.__opusPauseEcritures, ...reste);
    }
    if (ms === pausePostes && /\battendrePostes\b/.test(String(new Error().stack))) {
      window.__opusRequetesPostes += 1;
      if (window.__opusPausePostes != null) return origine(f, window.__opusPausePostes, ...reste);
    }
    if (ms === pauseLieux && String(new Error().stack).includes('attendreLieux')) {
      window.__opusEcrituresLieux += 1;
      if (window.__opusPauseLieux != null) return origine(f, window.__opusPauseLieux, ...reste);
    }
    return origine(f, ms, ...reste);
  };
  /* LES FENÊTRES : `react-native-web` rend une `Modal` avec
     `aria-modal="true"`. On retient le PLUS GRAND nombre jamais présent à
     la fois : « jamais deux feuilles ensemble » se juge à chaque instant,
     pas seulement quand on regarde. */
  window.__opusModales = { max: 0 };
  const compterModales = () => {
    const nb = document.querySelectorAll('[aria-modal="true"]').length;
    if (nb > window.__opusModales.max) window.__opusModales.max = nb;
  };
  new MutationObserver(compterModales).observe(document, {
    childList: true, subtree: true, attributes: true, attributeFilter: ['aria-modal'],
  });
  /* LES ANNONCES À VOICEOVER, relevées une fois branchées (voir le
     démarrage). */
  window.__opusAnnonces = [];
  /* DEUX EXPORTS REMPLAÇABLES (2c-5b, étape 5, puis 30/12) :
     `faireUneNouvelleVersion` et `rangementDuDevis`, d'`api.js`. Metro pose chaque export en accesseur NON configurable ; la
     section « 2c-5b » doit tenir, couper ou perdre le premier (une réponse
     perdue ne se simule pas autrement en démonstration), et faire échouer le
     second (ce qui n'a pas été repris, illisible : ED-2). Rien d'autre ne
     change, et rien n'est ajouté à l'application pour elle. */
  const definir = Object.defineProperty;
  const remplacables = ['faireUneNouvelleVersion', 'rangementDuDevis'];
  Object.defineProperty = function definirProprieteOpus(o, k, d) {
    return definir(o, k, remplacables.includes(k) && d && typeof d.get === 'function' ? { ...d, configurable: true } : d);
  };
  /* UN MODULE DE L'APPLICATION, par son chemin — tel que Metro l'a chargé
     en développement (`__r.getModules()`). Pour LIRE la base de
     démonstration par `api.mesPostes()`, et écouter les annonces. */
  window.__opusModule = (chemin) => {
    const ms = window.__r && window.__r.getModules ? window.__r.getModules() : null;
    if (!ms) return null;
    const tous = [...(ms instanceof Map ? ms.entries() : Object.entries(ms))].map(([, m]) => m);
    const exact = tous.find((m) => m && m.isInitialized && m.verboseName === chemin);
    if (exact) return exact.publicModule.exports;
    /* Une COPIE du dépôt dont `node_modules` est un lien : Metro nomme ces
       modules par leur chemin réel (`../opus-project/node_modules/…`). */
    const suffixe = tous.filter((m) => m && m.isInitialized && typeof m.verboseName === 'string' && m.verboseName.endsWith(`/${chemin}`));
    return suffixe.length === 1 ? suffixe[0].publicModule.exports : null;
  };
  /* LA SAISIE D'UN DEVIS TELLE QUE REACT L'A VALIDÉE — cherchée depuis la
     RACINE, jamais depuis un élément du DOM (intégration 2b-4, 17/11/2026).
     React garde DEUX versions de chaque fibre et les échange à chaque rendu ;
     la fibre qu'on trouve sur un élément (`__reactFiber$`) est celle qui l'a
     CRÉÉ, et React 19 ne la met pas à jour (`commitUpdate` ne change que
     `__reactProps$`). Elle peut donc être l'ANCIENNE version, et toute la
     chaîne `.return` au-dessus d'elle avec : un rendu en retard. MESURÉ : après
     « Réessayer » sur le bandeau du régime, l'arbre validé portait « reel »
     dès 600 ms, et la fibre du DOM `{ chargement: true }` pour toujours — la
     mesure croyait à un régime « en lecture » jamais revenu, alors que l'écran
     était juste. Laquelle des deux versions on lit dépend du NOMBRE de rendus,
     donc de la vitesse du navigateur : la section passait avec Chromium 1194
     et rougissait avec 1243, sur le même code. D'ici, on part de
     `fiberRoot.current` et on parcourt l'arbre validé ; la saisie doit y être
     UNIQUE (sinon `null`, et la mesure le dit). */
  window.__opusSaisieCourante = () => {
    const conteneur = [...document.querySelectorAll('*')].find((e) => Object.keys(e).some((x) => x.startsWith('__reactContainer$')));
    if (!conteneur) return null;
    const cle = Object.keys(conteneur).find((x) => x.startsWith('__reactContainer$'));
    const racine = conteneur[cle] && conteneur[cle].stateNode;
    if (!racine || !racine.current) return null;
    const trouvees = [];
    const pile = [racine.current];
    while (pile.length) {
      const f = pile.pop();
      if (!f) continue;
      const p = f.memoizedProps;
      if (p && typeof p === 'object' && 'retourEntreprise' in p && 'regime' in p) trouvees.push(f);
      pile.push(f.sibling, f.child);
    }
    return trouvees.length === 1 ? trouvees[0] : null;
  };
  /* CHAQUE PERTE DE FOCUS, ET SA CAUSE : un `blur()` venu du
     `dismissKeyboard` de react-native-web (la fin d'un défilement) n'est
     pas un défaut d'Opus ; un autre, si. */
  window.__opusBlurs = [];
  window.__opusFocus = [];
  const blur = HTMLElement.prototype.blur;
  HTMLElement.prototype.blur = function blurTrace() {
    const pile = String(new Error().stack);
    window.__opusBlurs.push({ qui: this.getAttribute('aria-label') || this.tagName, rnw: /dismissKeyboard/.test(pile) });
    return blur.call(this);
  };
  document.addEventListener('focusin', (e) => {
    window.__opusFocus.push(e.target.getAttribute ? (e.target.getAttribute('aria-label') || e.target.tagName) : '?');
  }, true);
  window.__opusMarqueur = 'page jamais rechargée';
  /* « POUR LE REMETTRE » (lot 2b-1) : la lecture de la liste en
     démonstration, COMPTÉE — et COUPÉE à la demande. `motifsRefusRemiseDemo`
     ne passe par aucune minuterie : seul `new Date()`
     (`entreeDesMotifsEmetteurDemo`) est sur son chemin. La pile n'est lue
     que pendant les sections du lot (`__opusListe.ecoute`) : `new Date()`
     est partout, et lire une pile coûte. */
  window.__opusListe = {
    ecoute: false, lectures: 0, casser: null, retenir: false, retenues: [],
  };
  const DateOrigine = window.Date;
  window.Date = new Proxy(DateOrigine, {
    construct(t, args) {
      const l = window.__opusListe;
      if (l.ecoute) {
        const pile = String(new Error().stack);
        if (/motifsRefusRemiseDemo/.test(pile) && /entreeDesMotifsEmetteurDemo/.test(pile)) {
          l.lectures += 1;
          if (l.casser === 'reseau') throw new TypeError('Network request failed');
          if (l.casser === 'op027') throw Object.assign(new Error('Ce devis n’existe pas, ou il n’est pas le vôtre.'), { code: 'OP027' });
        }
      }
      return Reflect.construct(t, args);
    },
  });
  /* …ET LA RETENIR (relecture 3 de 2b-1, D-A bis) : la lecture de
     démonstration revient avant la première image, et l'état « relecture de
     Mon entreprise » ne se PEINT jamais — on ne pouvait donc pas mesurer la
     ligne pendant cette relecture. Quand `retenir` est vrai, le `.then` que
     `lireLaListe` pose sur la lecture est retenu (la pile le nomme) jusqu'à
     ce que la mesure le relâche (`retenues`) : la VRAIE lecture, partie par
     le vrai geste, attend simplement plus longtemps, comme sur un réseau
     lent. Le `.then` suivant de la même chaîne passe (`__opusRetenue`). */
  const thenOrigine = Promise.prototype.then;
  // eslint-disable-next-line no-extend-native
  Promise.prototype.then = function thenTrace(a, b) {
    const l = window.__opusListe;
    /* 2b-5 : LA RÉPONSE DU RÉGIME (qui porte les lieux de dépôt), RETENUE à
       la demande — la suite que `lireRegime` pose sur la lecture, et elle
       SEULE (sa source nomme `setMesLieux` ; `Promise.race`, dans
       `avecDelai`, passe des fonctions natives, qui ne sont pas retenues :
       le délai ne mord donc pas). La rubrique des lieux de la carte
       « Déchets » se voit ainsi EN LECTURE. */
    const rg = window.__opusRegime;
    if (rg && rg.retenir && !this.__opusRetenue && typeof a === 'function' && String(a).includes('setMesLieux')) {
      const origine = this;
      const retenue = new Promise((ok, ko) => { rg.retenues.push(() => thenOrigine.call(origine, ok, ko)); });
      const suite = thenOrigine.call(retenue, a, b);
      suite.__opusRetenue = true;
      return suite;
    }
    /* LA RELECTURE DES TOTAUX DE LA FILE, RETENUE à la demande (relecture
       du vert, VERT-1, VERT-2 et VERT-4, 25/11/2026) : la suite que
       `relire()` (file-ecriture.js) pose sur la relecture — elle SEULE (sa
       source nomme `prevenir` et l'événement 'totaux'). Sur la vraie base,
       un aller-retour sépare la confirmation d'une écriture du retour des
       totaux, qui seul relit la liste ; en démonstration il ne dure rien :
       sans ce crochet, la fenêtre ne se PEINT jamais. `lacher(casser)` la
       relâche — telle quelle, ou en ÉCHEC (une coupure réseau), pour voir
       `totaux_illisibles`. */
    const tt = window.__opusTotaux;
    if (tt && tt.retenir && !this.__opusRetenue && typeof a === 'function' && /\bprevenir\b/.test(String(a))
      && /['"]totaux['"]/.test(String(a))) {
      const origine = this;
      const retenue = new Promise((ok, ko) => {
        tt.retenues.push((casser) => (casser ? ko(new TypeError('Network request failed')) : thenOrigine.call(origine, ok, ko)));
      });
      const suite = thenOrigine.call(retenue, a, b);
      suite.__opusRetenue = true;
      return suite;
    }
    if (l && l.retenir && !this.__opusRetenue && /\blireLaListe\b/.test(String(new Error().stack))) {
      const origine = this;
      const retenue = new Promise((ok, ko) => { l.retenues.push(() => thenOrigine.call(origine, ok, ko)); });
      const suite = thenOrigine.call(retenue, a, b);
      suite.__opusRetenue = true;
      return suite;
    }
    return thenOrigine.call(this, a, b);
  };
  /* LA LECTURE DU RÉGIME DE DÉMONSTRATION QUI LÈVE (relecture 3 de 2b-1,
     RELIRE-1, la section N3 de sa contre-vérification) : comme un `fetch`
     hors réseau. `monEmetteurDemo` passe par `Array.prototype.map` (la copie
     de la fiche) : quand `casser` est vrai, et seulement si la pile nomme
     `monEmetteurDemo`, cet appel lève. Tout le reste est le vrai code :
     `ouvrirDevis` → `lireRegime` → `avecDelai` rejette → `{ echec: true }`. */
  window.__opusRegime = {
    casser: false, casses: 0, retenir: false, retenues: [],
  };
  window.__opusTotaux = {
    retenir: false,
    retenues: [],
    lacher(casser = false) { this.retenues.splice(0).forEach((f) => f(casser)); },
  };
  /* 2b-5 : UNE LISTE DE LIEUX VIDE, sans rien retirer de la fiche — quand
     `vider` est vrai, la copie de la fiche de démonstration
     (`copieEmetteur`) rend ZÉRO lieu de dépôt : « Mon entreprise », la
     carte « Déchets » et la liste « Pour le remettre » lisent alors une
     liste vide, comme d'une base qui n'en a aucun. */
  window.__opusLieux = { vider: false, vides: 0 };
  /* 2b-6 : DES SIGNES DE QUALITÉ ET DES SOUS-TRAITANTS VIDES, sur la même
     règle — la copie de la fiche de démonstration rend ZÉRO ligne quand
     `vider` est vrai. Une ligne de signe se reconnaît à `categories` (sans
     `label_detient`), un sous-traitant à `label_detient`. */
  window.__opusLabels = { vider: false, vides: 0 };
  window.__opusSousTraitants = { vider: false, vides: 0 };
  const mapOrigine = Array.prototype.map;
  // eslint-disable-next-line no-extend-native
  Array.prototype.map = function mapTrace(...a) {
    const lv = window.__opusLieux;
    if (lv && lv.vider && this && this.length > 0
      && Array.prototype.every.call(this, (x) => !!x && typeof x === 'object' && 'type_installation' in x)
      && String(new Error().stack).includes('copieEmetteur')) {
      lv.vides += 1;
      return [];
    }
    const lb = window.__opusLabels;
    if (lb && lb.vider && this && this.length > 0
      && Array.prototype.every.call(this, (x) => !!x && typeof x === 'object' && 'categories' in x && !('label_detient' in x))
      && String(new Error().stack).includes('copieEmetteur')) {
      lb.vides += 1;
      return [];
    }
    const sv = window.__opusSousTraitants;
    if (sv && sv.vider && this && this.length > 0
      && Array.prototype.every.call(this, (x) => !!x && typeof x === 'object' && 'label_detient' in x)
      && String(new Error().stack).includes('copieEmetteur')) {
      sv.vides += 1;
      return [];
    }
    const r = window.__opusRegime;
    if (r && r.casser && /\bmonEmetteurDemo\b/.test(String(new Error().stack))) {
      r.casses += 1;
      throw new TypeError('Network request failed');
    }
    return mapOrigine.apply(this, a);
  };
}, { pause: PAUSE_DEMO, pausePostes: PAUSE_POSTES, pauseLieux: PAUSE_LIEUX });
const page = await ctx.newPage();
const cdp = await ctx.newCDPSession(page);
const erreursPage = [];
page.on('pageerror', (e) => erreursPage.push(`pageerror : ${e.message}`));
page.on('console', (m) => { if (m.type() === 'error') erreursPage.push(`console : ${m.text().slice(0, 300)}`); });

const attendre = (ms) => page.waitForTimeout(ms);
const capture = async (nom) => { if (DOSSIER) await page.screenshot({ path: `${DOSSIER}/${nom}.png` }); };
const texte = async () => net(await page.evaluate(() => document.body.innerText));
/* Ce que la page MONTRE et ce qu'elle DIT, sans ce qui est gardé invisible :
   une partie qui se relit, le gabarit de la ligne du haut, et depuis 2b-2 les
   gabarits du bloc « À quel titre ? » et de la rangée « Le chantier » — qui
   portent « — enregistrement… » et « — pas enregistré » — restent dans le
   flux à opacité nulle et cachés à l'accessibilité (`aria-hidden`).
   `innerText` les lit quand même : on les retire le temps de lire. Toute
   mesure d'un ÉTAT (« enregistrement… » vu, ou parti) lit `texteLu`, jamais
   `texte` : sinon le gabarit le lui montre toujours. */
const texteLu = async () => net(await page.evaluate(() => {
  const caches = [...document.querySelectorAll('[aria-hidden="true"]')];
  const avant = caches.map((e) => e.style.display);
  caches.forEach((e) => { e.style.display = 'none'; });
  const t = document.body.innerText;
  caches.forEach((e, i) => { e.style.display = avant[i]; });
  return t;
}));
/* L'ANCRAGE DU DÉFILEMENT (relecture 5 de 2b-1, RELIRE4-D, 07/11/2026) :
   Chromium compense ce qui change hors de l'écran (`overflow-anchor`) — une
   ligne sortie de l'écran par le haut qui grandit ou rétrécit, et il corrige
   le `scrollTop` : rien de visible ne bouge. iOS non : `UIScrollView` n'a pas
   cet ancrage, et la `FlatList` de la saisie n'a pas
   `maintainVisibleContentPosition` — tout ce qui est dessous bouge. Une
   mesure de POSITION l'éteint d'abord : `sansAncrage` pose
   `overflowAnchor = 'none'` sur le défileur de la saisie, et sur ceux de la
   carte ouverte s'il y en a une (une carte prend l'écran : ses défileurs sont
   dedans). Il rend ce qu'il a posé, pour que la mesure l'exige. */
const sansAncrage = () => page.evaluate(() => {
  const defile = (x) => x.scrollHeight > x.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(x).overflowY);
  let saisie = document.querySelector('[aria-label^="Pour le remettre"], [aria-label^="Liste de ce qu"]');
  while (saisie && !defile(saisie)) saisie = saisie.parentElement;
  if (saisie) saisie.style.overflowAnchor = 'none';
  let carte = document.querySelector('[aria-label="Revenir au devis"], [aria-label$="et revenir au devis"]');
  while (carte && carte.parentElement && getComputedStyle(carte).position !== 'absolute') carte = carte.parentElement;
  const dansLaCarte = carte ? [...carte.querySelectorAll('*')].filter(defile) : [];
  dansLaCarte.forEach((x) => { x.style.overflowAnchor = 'none'; });
  return {
    saisie: saisie ? getComputedStyle(saisie).overflowAnchor : null,
    carte: carte ? dansLaCarte.map((x) => getComputedStyle(x).overflowAnchor) : null,
  };
});

/** Attendre qu'une condition (évaluée côté Node) devienne vraie. */
const jusqua = async (f, ms = 6000, pas = 150) => {
  const fin = Date.now() + ms;
  for (;;) {
    const v = await f();
    if (v || Date.now() > fin) return v;
    await attendre(pas);
  }
};

/* --- LE DOIGT --------------------------------------------------------- */
const nomDe = async (loc) => loc.evaluate((e) => (e.getAttribute('aria-label') || e.innerText || '').slice(0, 50)).catch(() => '?');
let appuis = 0;
/** Un appui tactile au centre de la cible, après avoir vérifié qu'elle est
 *  bien SOUS le doigt. */
const toucher = async (cible) => {
  const loc = typeof cible === 'string' ? page.getByText(cible, { exact: true }).first() : cible;
  const avant = await loc.boundingBox({ timeout: 8000 }).catch(() => null);
  await loc.scrollIntoViewIfNeeded({ timeout: 8000 });
  const apres0 = await loc.boundingBox();
  /* Un défilement vient d'avoir lieu : on laisse passer la fin de défilement
     de react-native-web (100 ms), qui ferait perdre le focus au champ que
     cet appui va peut-être ouvrir. */
  if (!avant || !apres0 || Math.abs(avant.y - apres0.y) > 1) await attendre(400);
  /* Une animation, une bande qui arrive : quatre secondes au plus pour que
     la cible soit SOUS le doigt — au-delà, elle est recouverte. */
  let x;
  let y;
  let sous = null;
  const fin = Date.now() + 4000;
  for (;;) {
    const b = await loc.boundingBox();
    if (!b) throw new Error(`cible introuvable : ${typeof cible === 'string' ? cible : await nomDe(loc)}`);
    x = b.x + b.width / 2;
    y = b.y + b.height / 2;
    sous = await loc.evaluate((e, p) => {
      const t = document.elementFromPoint(p.x, p.y);
      if (!t) return 'rien';
      return (e === t || e.contains(t) || t.contains(e)) ? null
        : `${t.tagName} « ${(t.getAttribute('aria-label') || t.innerText || '').slice(0, 40)} »`;
    }, { x, y });
    if (!sous || Date.now() > fin) break;
    await attendre(200);
  }
  if (sous) throw new Error(`le doigt ne tombe pas sur « ${typeof cible === 'string' ? cible : await nomDe(loc)} » : elle est recouverte par ${sous}`);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  await new Promise((r) => { setTimeout(r, 40); });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  appuis += 1;
  await attendre(400);
};
/** Un glissement tactile, des `touchMove` espacés dans le temps. */
const glisser = async (x, y, dx, dy, { pas = 14, ms = 16 } = {}) => {
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  for (let i = 1; i <= pas; i += 1) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + (dx * i) / pas, y: y + (dy * i) / pas }] });
    await new Promise((r) => { setTimeout(r, ms); });
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await attendre(900);
};
const parLibelle = (l, exact = true) => page.getByLabel(l, { exact }).first();
const bouton = (nom) => page.getByRole('button', { name: nom, exact: typeof nom === 'string' }).first();
const taper = async (t) => { await page.keyboard.type(t, { delay: 30 }); };
const viderEtTaper = async (loc, t) => {
  await toucher(loc);
  await page.keyboard.press('Control+A');
  await page.keyboard.press('Backspace');
  if (t) await taper(t);
};

/* --- CE QUE L'ÉCRAN MONTRE ------------------------------------------- */
/** Les cibles visibles, avec leur boîte et si elles sont dans le « chrome »
 *  (barre du haut, barre du bas, bandeau de démonstration). */
const cibles = () => page.evaluate(() => {
  const SEL = '[role="button"],[role="switch"],[role="tab"],[role="link"],[role="checkbox"],[role="radio"],button,a[href],input,textarea,select';
  const vw = window.innerWidth;
  const conteneurPleineLargeur = (e, hmax) => {
    let c = e;
    while (c && c.parentElement) {
      const b = c.getBoundingClientRect();
      if (b.width >= vw - 1 && b.height <= hmax) return c;
      c = c.parentElement;
    }
    return null;
  };
  const retour = document.querySelector('[aria-label="Revenir en arrière"]');
  /* La carte d'une ligne, quand elle est ouverte : posée au-dessus de la
     liste, qui reste montée dessous (et donc mesurable, mais recouverte). */
  let carte = document.querySelector('[aria-label="Enregistrer cette ligne et revenir au devis"]');
  while (carte && carte.parentElement && getComputedStyle(carte).position !== 'absolute') carte = carte.parentElement;
  /* La feuille ouverte (lot P) : la dernière `Modal`, posée par-dessus
     tout le reste, qui reste monté dessous. */
  const modale = [...document.querySelectorAll('[aria-modal="true"]')].pop() || null;
  const chrome = [
    retour ? conteneurPleineLargeur(retour, 120) : null,
    document.querySelector('[role="tablist"]'),
    document.querySelector('[role="alert"]'),
  ].filter(Boolean);
  return [...document.querySelectorAll(SEL)].map((e) => {
    const b = e.getBoundingClientRect();
    const st = getComputedStyle(e);
    return {
      libelle: (e.getAttribute('aria-label') || e.innerText || e.getAttribute('placeholder') || '').replace(/\s+/g, ' ').trim().slice(0, 70),
      l: Math.round(b.width * 10) / 10,
      h: Math.round(b.height * 10) / 10,
      visible: b.width > 0 && b.height > 0 && st.visibility !== 'hidden' && st.display !== 'none',
      chrome: chrome.some((c) => c.contains(e)),
      dansCarte: !!carte && carte.contains(e),
      dansModale: !!modale && modale.contains(e),
      /* Une ICÔNE est un glyphe d'une police d'icônes (`@expo/vector-icons`),
         rangé dans la zone d'usage privé d'Unicode : un texte qui n'est
         fait que de ces glyphes et de blancs ne dit rien à qui le lit. */
      icone: [...(e.innerText || '')].every((ch) => {
        const c = ch.codePointAt(0);
        return (c >= 0xe000 && c <= 0xf8ff) || ch.trim() === '';
      }),
    };
  }).filter((c) => c.visible);
});
/* LA SECONDE EXCEPTION NOMMÉE (lot P, cahier §4.9) : la croix d'une
   `FeuilleBas` — une icône sans texte, « Fermer », dans la fenêtre. Elle
   fait 18 × 20 par sa boîte (environ 38 × 40 au doigt par `hitSlop`, que
   le navigateur ignore). Pourquoi elle est tolérée : le VOILE ferme aussi
   la feuille, sur toute la largeur de l'écran ; et la corriger touche
   TOUTES les feuilles du projet — un lot à part, écrit dans A-FAIRE. */
const croixDeFeuille = (c) => c.dansModale && c.icone && c.libelle === 'Fermer';
const exceptionNommee = (c) => EXCEPTIONS.some((r) => r.test(c.libelle)) || croixDeFeuille(c);
/** Juge les cibles hors chrome ; `garder` restreint aux cibles d'un écran du
 *  devis quand d'autres écrans sont montés en dessous (une fenêtre). */
const jugerCibles = async (ou, garder = null) => {
  const toutes = await cibles();
  const jugees = toutes.filter((c) => !c.chrome && (!garder || garder(c)));
  const petites = jugees.filter((c) => (c.h < TOUCHE - 0.5 || c.l < TOUCHE - 0.5) && !exceptionNommee(c));
  const nommees = jugees.filter(exceptionNommee);
  const plusPetite = jugees.filter((c) => !exceptionNommee(c))
    .reduce((m, c) => Math.min(m, c.h, c.l), Infinity);
  verifier(`${ou} : ${jugees.length} cible(s), toutes à ${TOUCHE} points au moins par leur BOÎTE hors exception nommée (la plus petite : ${Number.isFinite(plusPetite) ? plusPetite : '—'})`,
    jugees.length > 0 && petites.length === 0,
    petites.map((c) => `« ${c.libelle} » ${c.l} × ${c.h}`).join(' | '));
  nommees.forEach((c) => noter(`${ou} — exception nommée « ${c.libelle} »${croixDeFeuille(c)
    ? ' (la croix d’une feuille : le voile ferme aussi, sur toute la largeur ; un lot à part)' : ''}`, `${c.l} × ${c.h}`));
};

/** Les montants affichés et leur `font-variant-numeric` CALCULÉ. */
const montants = () => page.evaluate(() => [...document.querySelectorAll('div[dir="auto"],span')]
  .filter((e) => /\d,\d\d\s?€$/.test((e.innerText || '').replace(/[  ]/g, ' ').trim())
    && ![...e.children].some((c) => /\d,\d\d\s?€/.test(c.innerText || '')))
  .map((e) => ({
    t: (e.innerText || '').replace(/[  ]/g, ' ').trim(),
    fv: getComputedStyle(e).fontVariantNumeric,
    l: e.getBoundingClientRect().width,
  }))
  .filter((m) => m.l > 0));
const jugerMontants = async (ou) => {
  const ms = await montants();
  const fautifs = ms.filter((m) => !/tabular-nums/.test(m.fv));
  verifier(`${ou} : ${ms.length} montants, tous en chiffres tabulaires (font-variant-numeric calculé)`,
    ms.length > 0 && fautifs.length === 0, fautifs.map((m) => `« ${m.t} » : ${m.fv}`).join(' | '));
};

/** Le pied : son texte, son montant en centimes, et sa hauteur. */
const pied = () => page.evaluate(() => {
  const e = document.querySelector('[role="region"]');
  if (!e) return { texte: '(aucun pied)', centimes: null, h: 0 };
  const t = (e.innerText || '').replace(/[  ]/g, ' ').replace(/\s+/g, ' ').trim();
  const m = t.match(/(\d[\d ]*),(\d\d) €/);
  return { texte: t, centimes: m ? Number(m[1].replace(/ /g, '') + m[2]) : null, h: Math.round(e.getBoundingClientRect().height) };
});
const piedVaut = async (c, ms = 6000) => jusqua(async () => {
  const p = await pied();
  return p.centimes === c ? p : null;
}, ms);

/** Le défileur de la liste des lignes (le plus grand des défileurs verticaux). */
const defileur = () => page.evaluate(() => {
  const d = [...document.querySelectorAll('div')]
    .filter((e) => e.scrollHeight > e.clientHeight + 50 && /(auto|scroll)/.test(getComputedStyle(e).overflowY))
    .sort((a, b) => b.clientHeight - a.clientHeight)[0];
  if (!d) return null;
  const b = d.getBoundingClientRect();
  return { haut: Math.round(d.scrollTop), x: Math.round(b.x + b.width / 2), y: Math.round(b.y), h: Math.round(b.height) };
});

/* Les rangées de la liste, dans l'ordre : leur libellé parlé et leur total
   lu à l'écran (le sous-total pour un titre). */
const rangees = () => page.evaluate(() => [...document.querySelectorAll('button[aria-label$=", ouvrir"],button[aria-label^="Réserve : "]')]
  .filter((e) => !/^Option : /.test(e.getAttribute('aria-label')))
  .map((e) => {
    const t = (e.innerText || '').replace(/[  ]/g, ' ').trim();
    const m = t.match(/(\d[\d ]*),(\d\d) €\s*$/);
    return {
      libelle: e.getAttribute('aria-label').replace(/, ouvrir$/, ''),
      total: m ? Number(m[1].replace(/ /g, '') + m[2]) : null,
      offert: /Offert$/.test(t),
    };
  }));

const ouvrirRangee = async (debut, { derniere = false } = {}) => {
  const l = page.locator(`button[aria-label^="${debut}"]`);
  return toucher(derniere ? l.last() : l.first());
};
const RETOUR_CARTE = 'Enregistrer cette ligne et revenir au devis';
const SUIVANT = 'Enregistrer, puis ouvrir un poste neuf juste après';
const fermerCarte = async () => toucher(parLibelle(RETOUR_CARTE));
const carteOuverte = async () => (await page.getByLabel(RETOUR_CARTE, { exact: true }).count()) > 0;
const BANDEAU = 'Chiffrage — ce brouillon ne part pas encore.';
const dansLaSaisie = async () => (await texte()).includes(BANDEAU);

const section = async (titre, f) => {
  /* `SEULEMENT=<expression>` : ne jouer que les sections dont le titre la
     contient — pour le travail ; « Le démarrage » est toujours joué (il
     ouvre l'application). Sans la variable, tout est joué. */
  if (process.env.SEULEMENT && titre !== 'Le démarrage' && !new RegExp(process.env.SEULEMENT).test(titre)) return;
  console.log(`\n${titre}`);
  try {
    await f();
  } catch (e) {
    verifier(`${titre} : la mesure est allée au bout`, false, e && e.message ? e.message.split('\n')[0] : String(e));
    await capture(`echec-${titre.slice(0, 30).replace(/[^\p{L}\d]+/gu, '-')}`);
    /* Une pause de la base allongée ne survit pas à la section qui l'a
       posée : la suivante mesurerait la panne d'une autre. */
    await page.evaluate(() => { window.__opusPausePostes = null; }).catch(() => {});
  }
};
/** Aller sur « Mes devis » depuis n'importe où (par la barre du bas). */
const allerAMesDevis = async ({ caseVoulue = 'Brouillons' } = {}) => {
  await toucher(page.getByRole('tab', { name: 'Profil' }));
  await attendre(900);
  await toucher(parLibelle('Mes devis'));
  await page.getByText('Nouveau devis', { exact: true }).first().waitFor({ timeout: 8000 });
  await attendre(500);
  /* 2c-5a (cahier 2c-5 v2 §5.2) : « Mes devis » est en CASES, et la case
     choisie vit dans `OpusApp` — à la première ouverture « En attente »
     quand elle compte un devis (la démonstration en a un). Les mesures
     d'avant 2c-5a parlent des BROUILLONS : on choisit leur case. `null` :
     on garde la case où l'on est. */
  if (caseVoulue) {
    const c = page.getByRole('tab', { name: new RegExp(`^${caseVoulue} \\(\\d+\\)$`) }).first();
    if (await c.count()) { await toucher(c); await attendre(400); }
  }
};
const ouvrirLeDevis = async (objet) => {
  await toucher(page.locator(`button[aria-label^="Ouvrir le brouillon ${objet}"]`).first());
  await page.getByText(BANDEAU).first().waitFor({ timeout: 8000 });
  await attendre(700);
};

/* ======================================================================== */
/*  LA BASE DE POSTES (lot P) — de quoi la mesurer                          */
/* ======================================================================== */
const PORTE_BASE = 'Ma base de postes : vos phrases et vos prix de référence';
const AJOUTER_BASE = 'Ajouter cette ligne à ma base de postes';
const RELIRE_BASE = 'Relire vos prix déjà écrits et votre base de postes';
/* La phrase de `ChampDesignation` quand SEULE la base n'a pas pu être lue :
   la mémoire, elle, a répondu. */
const ECHEC_BASE = 'Votre base de postes n’a pas pu être lue : seuls vos prix déjà écrits sont proposés.';
const PREFIXE = 'Reprendre : ';
const FIXE_LE = '\\d\\d/\\d\\d/\\d{4}';
const aujourdhui = () => {
  const d = new Date();
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
};
const echapper = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** LA BASE DE POSTES TELLE QUE L'APPLICATION LA LIT (`api.mesPostes`, dans
 *  la page) — une LECTURE, pour les préconditions et pour constater ce
 *  qu'un geste a rangé. Elle passe dans la file des postes (une requête à
 *  la fois) : on ne l'appelle jamais pendant une course qu'on mesure. */
const postesEnBase = () => page.evaluate(async () => {
  const api = window.__opusModule('src/lib/api.js');
  if (!api || typeof api.mesPostes !== 'function') return null;
  const r = await api.mesPostes();
  return (r.postes || []).map((p) => ({
    id: p.id, designation: p.designation, unite: p.unite, fournitureNonComprise: p.fournitureNonComprise,
    mainOeuvre: p.mainOeuvre, prixReferenceCentimes: p.prixReferenceCentimes, prixFixeLe: p.prixFixeLe,
    devisOrigineId: p.devisOrigineId,
  }));
});
/** Les postes de MÊME CLÉ (`cleDeLigne`, la clé de `devis.js` sous `node`). */
const postesDeCle = (postes, v) => (postes || []).filter((p) => cleDeLigne(p) === cleDeLigne({ fournitureNonComprise: false, ...v }));
/** Une section de la base s'ouvre par sa PRÉCONDITION : sinon elle
 *  s'arrête en disant que l'ordre des sections a changé, au lieu d'échouer
 *  plus bas pour une raison qui n'est pas la sienne. */
const exiger = (ok, quoi) => {
  if (!ok) throw new Error(`précondition non tenue — ${quoi} : l’ordre des sections a changé`);
  verifier(`précondition : ${quoi}`, true);
};
/** Les lignes de « Sol du séjour » sont-elles toutes dans la liste ouverte ? */
const sejourEstLa = async () => {
  const ls = await page.locator('button[aria-label$=", ouvrir"]').evaluateAll((es) => es.map((e) => e.getAttribute('aria-label')));
  return LIGNES_SEJOUR.every((l) => ls.includes(`${l.designation}, ouvrir`))
    && ls.filter((l) => l === `${CHAPE}, ouvrir`).length >= 2;
};
const ouvrirSejour = async () => {
  if (await carteOuverte()) await fermerCarte();
  await allerAMesDevis();
  await ouvrirLeDevis('Sol du séjour');
};
/** Une rangée de la liste par son libellé EXACT (deux chapes ont le même :
 *  la première vaut 52 €, la seconde 38 € « fourniture non comprise »). */
const rangee = (designation, n = 0) => page.locator(`button[aria-label="${designation}, ouvrir"]`).nth(n);

/** Les fenêtres ouvertes, leur texte, le plus grand nombre vu à la fois. */
const modales = () => page.evaluate(() => document.querySelectorAll('[aria-modal="true"]').length);
const texteDeLaFeuille = async () => net(await page.evaluate(() => {
  const m = [...document.querySelectorAll('[aria-modal="true"]')].pop();
  return m ? m.innerText : '';
}));
const remettreModalesMax = () => page.evaluate(() => {
  window.__opusModales.max = document.querySelectorAll('[aria-modal="true"]').length;
});
const modalesMax = () => page.evaluate(() => window.__opusModales.max);
const annonces = async () => (await page.evaluate(() => window.__opusAnnonces.slice())).map(net);
/* 2c-3b-4b (étape F), CHANGÉ EN LE DISANT : l'écoute des annonces se
   REBRANCHE ici. Elle n'était posée qu'au démarrage ; or la section 2c-1
   recharge la page (une démonstration neuve), et après elle plus aucune
   annonce n'était relevée — les deux vérifications « annoncée à
   VoiceOver » de la suppression d'un devis validé (4a) rougissaient au
   passage COMPLET et passaient sous `SEULEMENT=` (qui saute 2c-1). Le
   branchement est le même que celui du démarrage, et ne se pose qu'une
   fois par page. */
const oublierAnnonces = () => page.evaluate(() => {
  window.__opusAnnonces = window.__opusAnnonces || [];
  window.__opusAnnonces.length = 0;
  const ai = typeof window.__opusModule === 'function'
    ? window.__opusModule('node_modules/react-native-web/dist/exports/AccessibilityInfo/index.js') : null;
  const o = ai && (ai.default || ai);
  if (o && typeof o.announceForAccessibility === 'function' && !o.opusEcoute) {
    const avant = o.announceForAccessibility;
    o.announceForAccessibility = function ecouter(t) {
      window.__opusAnnonces.push(String(t));
      return avant.call(this, t);
    };
    o.opusEcoute = true;
  }
});
/** Un bouton DE LA FEUILLE, par son texte (la croix et « Fermer » portent
 *  le même libellé : la croix n'a pas de texte). */
const boutonDeLaFeuille = (nom) => page.locator('[aria-modal="true"] button').filter({ hasText: new RegExp(`^${echapper(nom)}$`) }).last();
/* La croix vient AVANT le contenu de la feuille, donc avant tout « Fermer »
   écrit en toutes lettres. */
const croixDeLaFeuille = () => page.locator('[aria-modal="true"]').last().locator('button[aria-label="Fermer"]').first();
const champPrixDeLaFeuille = () => page.locator('[aria-modal="true"] input[aria-label^="Prix de référence"], [aria-modal="true"] input[aria-label^="Taux horaire de référence"]').last();
const attendreModales = (nb, ms = 5000) => jusqua(async () => (await modales()) === nb, ms, 100);

/** LE VOILE d'une feuille, touché en haut de l'écran — là où la feuille ne
 *  le recouvre pas. C'est la sortie de secours : on vérifie que le doigt
 *  tombe bien sur LUI, et pas sur la croix ni sur la feuille. */
const toucherLeVoile = async () => {
  const p = await page.evaluate(() => {
    const m = [...document.querySelectorAll('[aria-modal="true"]')].pop();
    if (!m) return null;
    const x = Math.round(window.innerWidth / 2);
    const y = 24;
    const t = document.elementFromPoint(x, y);
    return {
      x, y,
      voile: !!t && m.contains(t) && t.getAttribute('aria-label') === 'Fermer' && t.tagName !== 'BUTTON' && t.getAttribute('role') !== 'button',
    };
  });
  if (!p || !p.voile) throw new Error('le voile de la feuille n’est pas sous le doigt, en haut de l’écran');
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: p.x, y: p.y }] });
  await new Promise((r) => { setTimeout(r, 40); });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  appuis += 1;
  await attendre(600);
};

/** LES PROPOSITIONS sous la désignation, lues par leurs RANGÉES (préfixe
 *  commun « Reprendre : ») : leur libellé parlé, leur titre et leur détail,
 *  le nombre de lignes de chacun (hauteur ÷ interligne calculé), la hauteur
 *  de la rangée, et si le détail est coupé par sa garde d'une ligne. */
const lirePropositions = async () => (await page.evaluate((prefixe) => [...document.querySelectorAll(`[aria-label^="${prefixe}"]`)]
  .map((e) => {
    const [titre, detail] = [...e.children].filter((c) => (c.innerText || '').trim());
    const lignes = (x) => (x ? Math.round(x.getBoundingClientRect().height / parseFloat(getComputedStyle(x).lineHeight)) : 0);
    return {
      libelle: e.getAttribute('aria-label') || '',
      titre: titre ? titre.innerText : '',
      detail: detail ? detail.innerText : '',
      lignesTitre: lignes(titre),
      lignesDetail: lignes(detail),
      coupe: !!detail && (detail.scrollWidth > detail.clientWidth + 1 || detail.scrollHeight > detail.clientHeight + 1),
      visible: (() => {
        /* CE QUE L'ŒIL LIT du détail, et pas seulement s'il est coupé : les
           caractères dont la boîte tient avant les points de suspension que
           la garde d'une ligne pose au bout (leur largeur mesurée dans la
           police CALCULÉE du détail). Sans cela, « jamais le prix ni
           « fourniture non comprise » » (T23) resterait une promesse. */
        if (!detail) return '';
        const cs = getComputedStyle(detail);
        const ctx = document.createElement('canvas').getContext('2d');
        ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
        const ellipse = detail.scrollWidth > detail.clientWidth + 1 ? ctx.measureText(String.fromCharCode(0x2026)).width : 0;
        const limite = detail.getBoundingClientRect().left + detail.clientLeft + detail.clientWidth - ellipse + 0.5;
        const r = document.createRange();
        const marche = document.createTreeWalker(detail, NodeFilter.SHOW_TEXT);
        let vu = '';
        for (let n = marche.nextNode(); n; n = marche.nextNode()) {
          for (let i = 0; i < n.length; i += 1) {
            r.setStart(n, i); r.setEnd(n, i + 1);
            if (r.getBoundingClientRect().right > limite) return vu;
            vu += n.data[i];
          }
        }
        return vu;
      })(),
      h: Math.round(e.getBoundingClientRect().height),
    };
  }), PREFIXE)).map((p) => ({ ...p, libelle: net(p.libelle), titre: net(p.titre), detail: net(p.detail), visible: net(p.visible) }));
/* Toutes les propositions affichées pendant la mesure, pour le compte rendu
   de la propriété « deux lignes + une ligne ». */
const PROPOSITIONS_VUES = [];
/** LA PROPRIÉTÉ D'UNE RANGÉE (CE3-10) : un titre de deux lignes au plus, un
 *  détail d'UNE ligne, 44 points au moins. Le détail peut être coupé par sa
 *  garde — c'est l'historique ou l'origine qui part, jamais le prix ni
 *  « fourniture non comprise » (`detailDeSuggestion`) : on le relève. */
const jugerPropositions = (ou, ps) => {
  const largeur = page.viewportSize().width;
  ps.forEach((p) => PROPOSITIONS_VUES.push({ ou, largeur, ...p }));
  const fautives = ps.filter((p) => p.lignesTitre > 2 || p.lignesTitre < 1 || p.lignesDetail !== 1 || p.h < TOUCHE - 0.5);
  verifier(`${ou}, à ${largeur} : chaque rangée = un titre de deux lignes au plus + un détail d’UNE ligne, 44 points au moins (${ps.map((p) => `${p.lignesTitre}+${p.lignesDetail} l., ${p.h} pt`).join(' ; ')})`,
    ps.length > 0 && fautives.length === 0, fautives.map((p) => `« ${p.titre} » ${p.lignesTitre}+${p.lignesDetail} ${p.h}`).join(' | '));
  /* CE QUE LA GARDE COUPE (T23) : le prix et son unité — le premier morceau
     du détail — et « fourniture non comprise » restent LUS en entier ; seul
     l'historique ou l'origine peut partir. Et un détail non coupé se lit
     tout entier : c'est le témoin de la mesure elle-même. */
  /* Le premier morceau qui porte un montant, et tout ce qui le précède :
     depuis la relecture « écran » (ECRAN9), deux titres identiques
     s'ouvrent par ce qui les distingue (« avec la fourniture »), AVANT le
     prix — la distinction et le prix doivent être lus, tous les deux. */
  const jusquAuPrix = (d) => {
    const m = d.split(' · ');
    const i = m.findIndex((x) => /\d,\d\d €/.test(x));
    return m.slice(0, i < 0 ? 1 : i + 1).join(' · ');
  };
  const mal = ps.filter((p) => !p.visible.startsWith(jusquAuPrix(p.detail))
    || (p.detail.includes('fourniture non comprise') && !p.visible.includes('fourniture non comprise'))
    || (!p.coupe && p.visible !== p.detail));
  verifier(`${ou}, à ${largeur} : ce que l’œil lit du détail garde le prix${ps.some((p) => p.detail.includes('fourniture non comprise')) ? ' et « fourniture non comprise »' : ''} (${ps.map((p) => `« ${p.visible}${p.coupe ? '…' : ''} »`).join(' ; ')})`,
    ps.length > 0 && mal.length === 0, mal.map((p) => `« ${p.detail} » lu « ${p.visible} »`).join(' | '));
  ps.filter((p) => p.coupe).forEach((p) => noter(`${ou} — détail coupé par sa garde d’une ligne`, `« ${p.detail} », lu « ${p.visible}… »`));
};
/** Taper dans la désignation (vidée), attendre que la frappe retombe, et
 *  lire les propositions. */
const taperDesignation = async (t) => {
  await viderEtTaper(parLibelle('Désignation de la ligne'), t);
  await attendre(900);
  return lirePropositions();
};
const toucherProposition = async (i) => toucher(page.locator(`[aria-label^="${PREFIXE}"]`).nth(i));

/** LA CLÉ D'UNE PROPOSITION, reconstruite depuis son LIBELLÉ parlé (la
 *  phrase, « par <unité> », « fourniture non comprise ») par
 *  `rapprochement.js`, sous `node` — jamais lue dans l'écran, qui ne la
 *  connaît pas. */
const NOMS_UNITES = UNITES.map((u) => u.nom).sort((a, b) => b.length - a.length);
const cleDuLibelle = (libelle) => {
  const reste = net(libelle).replace(PREFIXE, '');
  for (const nom of NOMS_UNITES) {
    const marque = `, par ${nom}`;
    const i = reste.indexOf(marque);
    if (i > 0) {
      const r = cleDeRapprochement(reste.slice(0, i));
      const fnc = reste.slice(i + marque.length).startsWith(', fourniture non comprise');
      return r ? JSON.stringify([r, UNITES.find((u) => u.nom === nom).cle, fnc]) : null;
    }
  }
  return null;
};

/** UNE PHRASE DE LA CARTE (la référence, l'écart, …) : son texte, sa boîte,
 *  la couleur CALCULÉE de la phrase et celle de son montant (un `Montant`
 *  posé dedans). */
const phraseDeLaCarte = (debut) => page.evaluate((d) => {
  const net0 = (s) => (s || '').replace(/\s+/g, ' ').trim();
  const e = [...document.querySelectorAll('div[dir="auto"]')].find((x) => net0(x.innerText).startsWith(d)
    && ![...x.children].some((c) => net0(c.innerText).startsWith(d)));
  if (!e) return null;
  const montant = [...e.querySelectorAll('*')].find((s) => /\d,\d\d/.test(s.innerText || '')
    && ![...s.children].some((c) => /\d,\d\d/.test(c.innerText || '')));
  const b = e.getBoundingClientRect();
  return {
    texte: e.innerText, y: b.y, bas: b.y + b.height,
    couleur: getComputedStyle(e).color, couleurMontant: montant ? getComputedStyle(montant).color : null,
    police: `${getComputedStyle(e).fontFamily} ${getComputedStyle(e).fontWeight}`,
  };
}, debut).then((r) => (r ? { ...r, texte: net(r.texte) } : null));

/** Trois captures du même écran, à 390, 375 et 320 points de large — et la
 *  fenêtre remise comme elle était. */
const capturerAuxTroisLargeurs = async (nom, viser = null) => {
  if (!DOSSIER) return;
  const avant = page.viewportSize();
  /* `viser` : un morceau de la phrase MESURÉE. À 375 × 667 et 320 × 568 elle
     tombe souvent sous le pli ; une capture qui ne la montre pas ne prouve
     rien. On l'amène au milieu du cadre, puis on remet chaque défilement où
     il était — les mesures suivantes repartent du même écran. */
  if (viser) {
    await page.evaluate(() => {
      window.__opusDefilements = [...document.querySelectorAll('*')]
        .filter((e) => e.scrollHeight > e.clientHeight + 1).map((e) => [e, e.scrollTop]);
    });
  }
  for (const [l, h] of [[390, 844], [375, 667], [320, 568]]) {
    await page.setViewportSize({ width: l, height: h });
    await attendre(500);
    if (viser) {
      await page.evaluate((m) => {
        const e = [...document.querySelectorAll('div[dir="auto"],span')].reverse().find((x) => (x.innerText || '').includes(m));
        if (e) e.scrollIntoView({ block: 'center' });
      }, viser);
      await attendre(400);
    }
    await page.screenshot({ path: `${DOSSIER}/${nom}-${l}.png` });
  }
  await page.setViewportSize(avant);
  if (viser) {
    await page.evaluate(() => {
      (window.__opusDefilements || []).forEach(([e, t]) => { if (e.isConnected) e.scrollTop = t; });
      window.__opusDefilements = null;
    });
  }
  await attendre(500);
};
/** Retirer la ligne ouverte, en deux appuis. */
const retirerLaLigneOuverte = async () => {
  await toucher(parLibelle('Retirer cette ligne'));
  await toucher(parLibelle('Confirmer : retirer cette ligne'));
};
/** La page « Ma base de postes » est-elle à l'écran ? */
const surLaPage = async () => (await texte()).includes('Vos phrases et vos prix de référence.');
const ouvrirLaPageDepuisMesDevis = async () => {
  if (await carteOuverte()) await fermerCarte();
  await allerAMesDevis();
  await toucher(parLibelle(PORTE_BASE));
  await jusqua(surLaPage, 8000);
  await attendre(600);
};
/** Une rangée de la page, par sa phrase. */
const rangeeDuPoste = (designation) => page.locator(`[aria-label="Ouvrir le poste ${designation}"]`).first();
/* Le texte d'une rangée SANS ses glyphes d'icônes (le chevron, rangé dans
   la zone d'usage privé d'Unicode par la police d'icônes) : on lit ce qui
   est ÉCRIT. */
const sansIcones = (t) => [...String(t || '')].filter((ch) => {
  const c = ch.codePointAt(0);
  return c < 0xe000 || c > 0xf8ff;
}).join('');
const texteDeLaRangeeDuPoste = async (designation) => net(sansIcones(await rangeeDuPoste(designation).innerText().catch(() => ''))).trim();

/* ======================================================================== */
/*  LE PARCOURS                                                             */
/* ======================================================================== */
console.log(`Mesure de la saisie d’un devis — http://localhost:${PORT}, en démonstration`);
verifier(`la pause de la base de démonstration est lue dans api.js (${PAUSE_DEMO} ms)`, PAUSE_DEMO > 0,
  'sans elle, « Non enregistrée » ne se simule pas : la mesure a perdu sa cible');
verifier('le jeu de démonstration a une demande de devis et une urgence', !!DEMANDE && !!URGENCE);

let demarre = false;
await section('Le démarrage', async () => {
  const t0 = Date.now();
  await page.goto(`http://localhost:${PORT}`, { waitUntil: 'domcontentloaded' });
  await page.getByText('JE SUIS UN PROFESSIONNEL').first().waitFor({ timeout: 240000 });
  noter('accueil affiché après', `${Math.round((Date.now() - t0) / 1000)} s`);
  /* LES ANNONCES À VOICEOVER (lot P) : `retour.annoncer` appelle
     `AccessibilityInfo.announceForAccessibility`, une fonction VIDE sous
     `react-native-web`. On l'écoute pour savoir qu'une annonce part — ce
     que VoiceOver en fait, seul l'iPhone le dit. */
  const ecoute = await page.evaluate(() => {
    const ai = window.__opusModule('node_modules/react-native-web/dist/exports/AccessibilityInfo/index.js');
    const o = ai && (ai.default || ai);
    if (!o || typeof o.announceForAccessibility !== 'function') return false;
    if (!o.opusEcoute) {
      const avant = o.announceForAccessibility;
      o.announceForAccessibility = function ecouter(t) {
        window.__opusAnnonces.push(String(t));
        return avant.call(this, t);
      };
      o.opusEcoute = true;
    }
    return true;
  });
  verifier('les annonces à VoiceOver sont écoutées (Metro expose ses modules en développement)', ecoute);
  verifier(`la pause de la base de postes est lue dans api.js (${PAUSE_POSTES} ms), et les encres dans theme.js (${ENCRE}, ${GRIS})`,
    PAUSE_POSTES > 0 && !!ENCRE && !!GRIS && !!ORANGE_DE_LECTURE);
  await toucher(page.getByText('JE SUIS UN PROFESSIONNEL').first());
  await attendre(3000);
  /* La fenêtre « Votre agent a besoin d'un nom » s'ouvre à la première
     entrée d'un pro, par-dessus la barre d'onglets. */
  if (await page.getByText('Plus tard').first().count()) { await toucher(page.getByText('Plus tard').first()); await attendre(800); }
  demarre = verifier('la bande « mode démonstration » est visible', /MODE DÉMONSTRATION/.test(await texte()));
});
if (!demarre) {
  console.error('\n✘ L’application n’a pas démarré en démonstration : rien d’autre ne peut se mesurer.\n');
  await n.close();
  process.exit(1);
}

await section('« Mon profil » → « Mes devis »', async () => {
  await toucher(page.getByRole('tab', { name: 'Profil' }));
  await attendre(1200);
  const clients = await parLibelle('Mes clients').boundingBox();
  const devis = await parLibelle('Mes devis').boundingBox();
  verifier('« Mes devis » est sous « Mes clients »', !!clients && !!devis && devis.y > clients.y);
  verifier(`…et sa rangée fait 44 points (${devis && Math.round(devis.height)})`, !!devis && devis.height >= TOUCHE - 0.5);
  await toucher(parLibelle('Mes devis'));
  /* 2c-5a : la case des brouillons (la première ouverture choisit « En
     attente », qui compte le devis validé de la démonstration). */
  await toucher(page.getByRole('tab', { name: /^Brouillons \(\d+\)$/ }).first());
  await page.getByText('Rénovation salle de bains').first().waitFor({ timeout: 8000 });
  await attendre(600);
  const t = await texte();
  const cartes = await page.locator('button[aria-label^="Ouvrir le brouillon "]').count();
  /* QUATRE BROUILLONS depuis le lot 2b-1 : « Muret de clôture » (« Ce
     devis » complet) et « Terrasse en bois » (la validité et la nature de
     l'acompte manquent) s'ajoutent aux deux du lot 1, pour que la liste
     « Pour le remettre » se voie dans ses deux états sans `.env`. Ils sont
     plus anciens : la liste les range après. CINQ depuis l'étape 2b-6 :
     « Isolation des combles et des murs », le plus ancien, qui fait voir le
     point `devis_energie_mentions` et l'avis du label. SIX depuis 2c-5b
     (étape 3, 29/12/2026, EN LE DISANT) : « Rénovation d’un escalier en
     bois », la nouvelle version du devis « à modifier », plus ancienne
     encore. */
  verifier(`six cartes de brouillon (${cartes})`, cartes === 6);
  /* LES EXEMPLES DE L'APERÇU (2c-1, cahier §6.4, §8.2) : en Opus Dev — le
     serveur de développement, `__DEV__` vrai — « Mes devis » porte trois
     boutons « Exemple : … » sous « Ma base de postes » ; CINQ depuis 2c-2
     (« tout urgent » et « bâtiment neuf », cahier §7 — DÉCIDÉ) ; SIX depuis
     l'étape 3 de M2 (« avec un logo », cahier M2 §5.5 — cet oracle était
     resté à cinq, et le passage complet l'a fait rougir le 05/12 : les
     constructeurs ne l'avaient joué que par `SEULEMENT=`). SEPT depuis
     2c-3b-2 (« devis validé », cahier 2c-3b §4.8) — et la même faute a été
     refaite : l'oracle était resté à six, la relecture de 2c-3b-2 (TEL-1)
     l'a fait rougir par cette section. Ce ne sont pas des brouillons : les
     six cartes restent six, et aucun exemple n'est « Ouvrir le
     brouillon … » — l'exemple d'un devis validé non plus. HUIT depuis le
     commit 5 de 2c-4b (« volet d’envoi », cahier 2c-4 v3 §4.5.4) — et la
     faute a été refaite UNE TROISIÈME FOIS : le commit 5 n'avait joué que
     ses sections par `SEULEMENT=`, et le passage complet du commit 8 l'a
     fait rougir ici. Un exemple ajouté à « Mes devis » change cet oracle
     DANS LE MÊME COMMIT. */
  const exemples = await page.getByRole('button', { name: /^Exemple : / }).evaluateAll((es) => es.map((e) => e.getAttribute('aria-label') || e.innerText));
  verifier(`…et les huit exemples d’Opus Dev n’y comptent pas (${exemples.length} : ${exemples.join(' ; ')})`,
    exemples.length === 8 && cartes === 6 && exemples.every((x) => !/^Ouvrir le brouillon /.test(x))
    && exemples.includes('Exemple : tout urgent') && exemples.includes('Exemple : bâtiment neuf')
    && exemples.includes('Exemple : avec un logo') && exemples.includes('Exemple : devis validé')
    && exemples.includes('Exemple : volet d’envoi'));
  const ordre = await page.locator('button[aria-label^="Ouvrir le brouillon "]').evaluateAll((es) => es.map((e) => e.getAttribute('aria-label')));
  verifier('…dans l’ordre « Mes devis » (le plus récemment modifié d’abord) : les deux du lot 1, puis « Terrasse », « Muret », puis '
    + '« Isolation des combles et des murs » (2b-6), puis la nouvelle version, « Rénovation d’un escalier en bois » (2c-5b)',
    ordre.length === 6 && /Rénovation d’un escalier en bois/.test(ordre[5]) && /Rénovation salle de bains|Sol du séjour/.test(ordre[0]) && /Rénovation salle de bains|Sol du séjour/.test(ordre[1])
    && /Terrasse en bois/.test(ordre[2]) && /Muret de clôture/.test(ordre[3]) && /Isolation des combles et des murs/.test(ordre[4]),
    JSON.stringify(ordre));
  verifier('deux pastilles « Brouillon »', (t.match(/\bBrouillon\b/g) || []).length >= 2);
  /* L'encre de la pastille se CALCULE (`surFond`) : on mesure son contraste. */
  const contraste = await page.evaluate(() => {
    const e = [...document.querySelectorAll('div[dir="auto"]')].find((x) => x.innerText.trim() === 'Brouillon');
    if (!e) return null;
    const rgb = (s) => (s.match(/\d+(\.\d+)?/g) || []).slice(0, 3).map(Number);
    const lum = ([r, g, b]) => [r, g, b].map((v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; })
      .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
    const l1 = lum(rgb(getComputedStyle(e).color));
    const l2 = lum(rgb(getComputedStyle(e.parentElement).backgroundColor));
    return Math.round(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)) * 100) / 100;
  });
  verifier(`l’encre de « Brouillon » sur son fond : ${contraste} : 1 (4,5 au moins)`, contraste >= 4.5);
  verifier('« Client à choisir » sur le second', t.includes('Client à choisir'));
  verifier('« modifié il y a … » sur les cartes', /modifié (il y a|à l’instant|hier)/.test(t));
  verifier(`le total du premier est celui que calcule devis.js (${euros(totaux().ttc)})`, t.includes(euros(totaux().ttc)));
  verifier(`…et celui du second (${euros(ttcSejour)})`, t.includes(euros(ttcSejour)));
  verifier('au régime réel, la carte dit « Total TTC »', /Total TTC/.test(t));
  await jugerMontants('« Mes devis »');
  await jugerCibles('« Mes devis »');
  await capture('01-mes-devis');
});

await section('La base de postes illisible : « Lecture impossible », et la carte s’en passe (lot P)', async () => {
  /* PREMIÈRE de la base, et il le faut : « Lecture impossible » ne se voit
     que sur une PREMIÈRE lecture ratée — une relecture ratée garde la liste
     déjà lue, sous « Liste non actualisée » (cahier §4.7). */
  exiger((await page.evaluate(() => window.__opusRequetesPostes)) === 0, 'la base de postes n’a encore jamais été lue');
  exiger(!!(await page.getByText('Nouveau devis', { exact: true }).count()), '« Mes devis » est à l’écran');
  await page.evaluate(() => { window.__opusPausePostes = 60000; });
  const porte = parLibelle(PORTE_BASE);
  const b = await porte.boundingBox();
  verifier(`« Mes devis » porte « Ma base de postes » : un bouton de 44 points (${b && Math.round(b.width)} × ${b && Math.round(b.height)})`,
    !!b && b.height >= TOUCHE - 0.5);
  await toucher(porte);
  const enLecture = await jusqua(async () => (await texte()).includes('Lecture de votre base de postes…'), 3000, 100);
  verifier('la page s’ouvre sur « Lecture de votre base de postes… »', !!enLecture);
  const t0 = Date.now();
  const impossible = await jusqua(async () => (await texte()).includes('Lecture impossible'), 14000, 200);
  const t = await texte();
  verifier(`la lecture qui ne revient pas : « Lecture impossible », au bout de ${Math.round((Date.now() - t0) / 100) / 10} s`, !!impossible);
  verifier('…jamais « Aucun poste » ni « Votre base est vide » : ce n’est pas qu’elle est vide',
    !/Aucun poste|Votre base est vide/.test(t) && t.includes('Ce n’est pas qu’elle est vide'));
  const reessayer = await page.getByRole('button', { name: 'Réessayer', exact: true }).first().boundingBox();
  verifier(`…avec un vrai « Réessayer » de 44 points (${reessayer && Math.round(reessayer.width)} × ${reessayer && Math.round(reessayer.height)})`,
    !!reessayer && reessayer.height >= TOUCHE - 0.5 && reessayer.width >= TOUCHE - 0.5);
  await capturerAuxTroisLargeurs('p00-base-illisible');
  await toucher(parLibelle('Revenir en arrière'));
  await page.getByText('Nouveau devis', { exact: true }).first().waitFor({ timeout: 8000 });
  await ouvrirLeDevis('Sol du séjour');
  exiger(await sejourEstLa(), 'les six lignes de « Sol du séjour » sont là');
  /* LA CARTE, BASE ILLISIBLE : la phrase sous la désignation, UN
     « Réessayer », et le bloc « base » se tait — aucune référence peut-être
     périmée, aucun « Ajouter à ma base » qui ferait un doublon. */
  await toucher(rangee(CHAPE));
  const tc = await texte();
  verifier(`la carte de la chape : « ${ECHEC_BASE} »`, tc.includes(ECHEC_BASE));
  verifier(`…UN seul « Réessayer » (${await page.getByLabel(RELIRE_BASE, { exact: true }).count()})`,
    (await page.getByLabel(RELIRE_BASE, { exact: true }).count()) === 1);
  verifier('…et le bloc ne dit rien : ni référence, ni écart, ni « Ajouter à ma base »',
    !/Votre prix de référence|Vous mettez|Dans votre base|Ce poste existe déjà/.test(tc)
    && (await page.getByLabel(AJOUTER_BASE, { exact: true }).count()) === 0
    && (await page.getByText('Changer ma référence', { exact: true }).count()) === 0);
  await capture('p00-carte-base-illisible-390');
  /* LA MÉMOIRE MARCHE ENCORE : une source en panne n'éteint pas l'autre. */
  await toucher(parLibelle(SUIVANT));
  await taper('chape');
  await attendre(900);
  const ps = await lirePropositions();
  verifier(`la mémoire propose encore (« chape » : ${ps.length} proposition(s), aucune de la base)`,
    ps.length >= 1 && ps.every((p) => !/de votre base/.test(p.libelle)), ps.map((p) => p.libelle).join(' | '));
  await retirerLaLigneOuverte();
  /* PENDANT LA LECTURE : aucun « Ajouter à ma base » (on proposerait un
     doublon d'un poste pas encore lu). La ligne du seuil à 25 € est ajoutable dès
     que la base est lue. */
  await toucher(rangee(SEUIL));
  await toucher(parLibelle(RELIRE_BASE));
  await attendre(1500);
  const pendant = await texte();
  verifier('« Réessayer », la lecture repart : pendant qu’elle attend, aucun « Ajouter à ma base », et la phrase d’échec s’efface',
    (await page.getByLabel(AJOUTER_BASE, { exact: true }).count()) === 0 && !pendant.includes(ECHEC_BASE));
  const revenu = await jusqua(async () => (await texte()).includes(ECHEC_BASE), 14000, 200);
  verifier('…elle échoue encore : la phrase revient, toujours sans bloc', !!revenu && (await page.getByLabel(AJOUTER_BASE, { exact: true }).count()) === 0);
  /* LA LECTURE RÉTABLIE : un appui sur « Réessayer », et le bloc parle. */
  await page.evaluate(() => { window.__opusPausePostes = null; });
  await toucher(parLibelle(RELIRE_BASE));
  const ajoutable = await jusqua(async () => (await page.getByLabel(AJOUTER_BASE, { exact: true }).count()) === 1, 4000, 100);
  verifier('lecture rétablie : la phrase d’échec part, et la ligne du seuil dit « Ajouter à ma base »',
    !!ajoutable && !(await texte()).includes(ECHEC_BASE));
  await fermerCarte();
  await toucher(parLibelle('Revenir en arrière'));
  await page.getByText('Nouveau devis', { exact: true }).first().waitFor({ timeout: 8000 });
  await attendre(500);
});

await section('Le brouillon « Rénovation salle de bains », en liste', async () => {
  await ouvrirLeDevis('Rénovation salle de bains');
  const t = await texte();
  verifier(`le bandeau « ${BANDEAU} »`, t.includes(BANDEAU));
  verifier('« R+1 » puis « Salle de bains »', t.indexOf('R+1') > -1 && t.indexOf('Salle de bains') > t.indexOf('R+1'));
  const rs = await rangees();
  const st = sousTotaux(modele);
  const zone = rs.find((r) => r.libelle === 'R+1');
  const sdb = rs.find((r) => r.libelle === 'Salle de bains');
  verifier(`leurs sous-totaux sont ceux de devis.js (${euros(st[ligneDe('R+1').id])} et ${euros(st[ligneDe('Salle de bains').id])})`,
    !!zone && !!sdb && zone.total === st[ligneDe('R+1').id] && sdb.total === st[ligneDe('Salle de bains').id],
    JSON.stringify([zone, sdb]));
  verifier('« Réserve : » devant la réserve', t.includes('Réserve : Les reprises de plomberie'));
  const gravats = rs.find((r) => r.libelle.startsWith('Évacuation des gravats'));
  verifier('« Offert » À LA PLACE du total de la ligne offerte', !!gravats && gravats.offert && gravats.total === null, JSON.stringify(gravats));
  verifier('…et sa valeur dans le détail (« 1 forfait × 150,00 € »)', /1 forfait × 150,00 €/.test(t));
  verifier('« fourniture non comprise » écrit sur la ligne qui l’est', /Pose d’un meuble vasque[\s\S]{0,80}fourniture non comprise/.test(t));
  const postes = rs.filter((r) => modele.some((l) => l.type === 'poste' && l.designation === r.libelle && !l.offert));
  const fautes = postes.filter((r) => r.total !== totalLigne(modele.find((l) => l.designation === r.libelle)));
  verifier(`chaque total de ligne est celui de devis.js (${postes.length} postes chiffrés)`, postes.length === 4 && fautes.length === 0, JSON.stringify(fautes));
  /* L'option : sous « Options, non comprises », avec SON prix, et aucun total. */
  const options = await page.evaluate(() => {
    /* Un titre (`accessibilityRole="header"`) devient un `<h…>` sous
       react-native-web : on cherche le TEXTE, quel que soit l'élément. */
    const titre = [...document.querySelectorAll('body *')].find((e) => (e.innerText || '').trim() === 'Options, non comprises'
      && ![...e.children].some((c) => (c.innerText || '').trim() === 'Options, non comprises'));
    return titre ? (titre.parentElement.innerText || '').replace(/[  ]/g, ' ') : null;
  });
  const niche = ligneDe('Niche murale');
  verifier('l’option est sous « Options, non comprises », avec son prix', !!options && options.includes('Niche murale carrelée') && options.includes(euros(totalLigne(niche))), options);
  verifier('…et ce bloc ne porte AUCUN total', !!options && !/Total/.test(options), options);
  /* La ventilation : deux taux, chacun la base et la TVA de devis.js. */
  const tx = totaux();
  verifier('le modèle a bien deux taux', tx.ok && tx.ventilation.length === 2);
  tx.ventilation.forEach((v) => {
    const pct = v.taux === 550 ? '5,5 %' : `${v.taux / 100} %`;
    verifier(`« TVA ${pct} sur ${euros(v.base)} » et ${euros(v.tva)}`, t.includes(`TVA ${pct} sur ${euros(v.base)}`) && t.includes(euros(v.tva)));
  });
  verifier(`« Total HT » ${euros(tx.ht)} dans la ventilation`, t.includes(euros(tx.ht)) && /Total HT/.test(t));
  /* L'option n'entre pas dans les totaux : le TTC affiché est celui SANS elle. */
  const avecOption = totauxDevis(modele.map((l) => (l.type === 'option' ? { ...l, type: 'poste' } : l)));
  noter('TTC option comprise (union des lignes, devis.js) — jamais affiché au lot 1', euros(avecOption.ttc));
  const p = await pied();
  verifier(`le pied dit ${euros(tx.ttc)} — le TTC de devis.js, option non comprise`, p.centimes === tx.ttc && p.centimes !== avecOption.ttc, p.texte);
  const lignesPied = await page.evaluate(() => {
    const e = document.querySelector('[role="region"]');
    const tops = [...e.querySelectorAll('div[dir="auto"]')].map((x) => Math.round((x.getBoundingClientRect().top + x.getBoundingClientRect().height / 2) / 6));
    return new Set(tops).size;
  });
  verifier(`le pied tient sur UNE rangée (${p.h} points de haut, ${lignesPied} ligne de texte)`, p.h > 0 && p.h <= 56 && lignesPied === 1);
  await jugerMontants('La liste du devis');
  await jugerCibles('La liste du devis');
  await capture('02-saisie-haut');
  /* Le bandeau DÉFILE avec l'en-tête : il n'est pas fixe. */
  const avant = await page.getByText(BANDEAU).first().boundingBox();
  const d = await defileur();
  await glisser(d.x, d.y + 420, 0, -300);
  const apres = await page.getByText(BANDEAU).first().boundingBox();
  const d2 = await defileur();
  verifier(`le bandeau défile avec la liste, sous le doigt (liste ${d.haut} → ${d2.haut}, bandeau ${Math.round(avant.y)} → ${Math.round(apres.y)})`,
    d2.haut > d.haut && Math.abs((avant.y - apres.y) - (d2.haut - d.haut)) <= 2);
  verifier('un glissement vertical n’ouvre aucune carte', !(await carteOuverte()));
  await capture('03-saisie-lignes');
});

await section('La carte d’un poste prend l’écran', async () => {
  await ouvrirRangee('Pose de faïence murale');
  const carte = await page.evaluate((retour) => {
    const r = document.querySelector(`[aria-label="${retour}"]`);
    let c = r;
    while (c && c.parentElement && getComputedStyle(c).position !== 'absolute') c = c.parentElement;
    const b = c.getBoundingClientRect();
    const liste = [...document.querySelectorAll('div')].filter((e) => e.scrollHeight > e.clientHeight + 50 && /(auto|scroll)/.test(getComputedStyle(e).overflowY))
      .sort((a, x) => x.clientHeight - a.clientHeight).find((e) => !c.contains(e));
    const bl = liste ? liste.getBoundingClientRect() : null;
    return {
      l: b.width, h: b.height, fond: getComputedStyle(c).backgroundColor,
      couvreListe: bl ? (b.y <= bl.y + 1 && b.y + b.height >= bl.y + bl.height - 1 && b.width >= bl.width - 1) : null,
    };
  }, RETOUR_CARTE);
  verifier(`la carte couvre la liste entière, fond opaque (${Math.round(carte.l)} × ${Math.round(carte.h)}, ${carte.fond})`,
    carte.couvreListe === true && /rgb\(255, 255, 255\)/.test(carte.fond));
  const t = await texte();
  const tx = sousTotaux(modele)[ligneDe('Salle de bains').id];
  verifier(`sa barre : « ‹ Devis », « Salle de bains » et son sous-total ${euros(tx)}, « Poste suivant »`,
    t.includes('‹ Devis') && t.includes('Poste suivant') && t.includes(euros(tx)));
  const unites = await page.evaluate((noms) => noms.map((nom) => {
    const e = document.querySelector(`[aria-label="${nom}"]`);
    if (!e) return null;
    const b = e.getBoundingClientRect();
    return { nom, l: b.width, h: b.height, y: Math.round(b.y) };
  }), UNITES.map((u) => u.nom));
  verifier(`les sept unités (${unites.filter(Boolean).length}) : ${UNITES.map((u) => u.pastille).join(', ')}`, unites.length === 7 && unites.every(Boolean));
  const rangs = [...new Set(unites.filter(Boolean).map((u) => u.y))];
  verifier(`…sur DEUX rangées à 390 points (${rangs.length} : y = ${rangs.join(', ')})`, rangs.length === 2);
  verifier('…chacune de 44 × 44 au moins', unites.every((u) => u && u.l >= TOUCHE - 0.5 && u.h >= TOUCHE - 0.5),
    unites.filter((u) => u && (u.l < TOUCHE - 0.5 || u.h < TOUCHE - 0.5)).map((u) => `${u.nom} ${u.l}×${u.h}`).join(' | '));
  const q = await parLibelle('Temps estimé').boundingBox();
  const prix = await parLibelle('Taux horaire (HT)').boundingBox();
  verifier('à l’heure et en main-d’œuvre, « Temps estimé » et « Taux horaire (HT) »', !!q && !!prix);
  verifier('l’unité est AVANT la quantité', !!q && Math.max(...rangs) < q.y);
  verifier(`quantité et prix côte à côte (y = ${q && Math.round(q.y)} et ${prix && Math.round(prix.y)})`, !!q && !!prix && Math.abs(q.y - prix.y) < 2 && prix.x > q.x);
  verifier(`trois taux au régime réel (${await page.locator('[aria-label^="TVA à "]').count()})`, (await page.locator('[aria-label^="TVA à "]').count()) === 3);
  /* 2b-3 (cahier §5.5, 1) : QUATRE interrupteurs sur un poste, dans cet
     ordre — la réparation urgente en dernier, sous son sous-titre. */
  const interrupteurs = await page.getByRole('switch').evaluateAll((es) => es.map((e) => (e.getAttribute('aria-label') || '').split('.')[0]));
  verifier(`quatre interrupteurs, dans l’ordre : Main-d’œuvre, Fourniture non comprise, Offert, Réparation urgente… (${interrupteurs.join(' | ')})`,
    interrupteurs.length === 4 && interrupteurs[0] === 'Main-d’œuvre' && interrupteurs[1] === 'Fourniture non comprise'
    && interrupteurs[2] === 'Offert' && interrupteurs[3] === 'Réparation urgente expressément demandée par le client');
  await jugerCibles('La carte d’un poste', (c) => c.dansCarte);
  await capture('04-carte-poste');
  await fermerCarte();
  verifier('« ‹ Devis » ferme la carte', !(await carteOuverte()));
});

await section('Fermer une carte : la liste est à la même place', async () => {
  const d = await defileur();
  await glisser(d.x, d.y + 400, 0, -220);
  const avant = await defileur();
  await ouvrirRangee('Chape sèche avant carrelage collé');
  verifier('la carte est ouverte', await carteOuverte());
  await fermerCarte();
  const apres = await defileur();
  verifier(`même position avant et après (${avant.haut} → ${apres.haut})`, avant.haut > 0 && avant.haut === apres.haut);
});

await section('Taper « 2,5 » puis quitter le champ', async () => {
  const chape = ligneDe('Chape sèche');
  const avant = (await pied()).centimes;
  await ouvrirRangee('Chape sèche avant carrelage collé');
  await viderEtTaper(parLibelle('Quantité'), '2,5');
  await attendre(900);
  verifier(`pendant la frappe, le pied ne bouge pas (${euros(avant)})`, (await pied()).centimes === avant);
  await toucher(parLibelle('Prix unitaire HT'));
  chape.quantiteMilliemes = 2500;
  verifier(`le champ quitté, le pied passe à ${euros(totaux().ttc)} (devis.js)`, !!(await piedVaut(totaux().ttc)), `lu : ${(await pied()).texte}`);
  await capture('05-apres-2-5');
  await fermerCarte();
  const r = (await rangees()).find((x) => x.libelle.startsWith('Chape sèche'));
  verifier(`et la rangée dit ${euros(totalLigne(chape))}`, !!r && r.total === totalLigne(chape), JSON.stringify(r));
});

await section('Changer SEULEMENT le taux (une pastille), puis « ‹ Devis »', async () => {
  const chape = ligneDe('Chape sèche');
  await ouvrirRangee('Chape sèche avant carrelage collé');
  await toucher(parLibelle('TVA à 20 %'));
  await fermerCarte();
  chape.tauxTvaCentiemes = 2000;
  verifier(`la ligne est ENREGISTRÉE : le pied passe à ${euros(totaux().ttc)}`, !!(await piedVaut(totaux().ttc)), `lu : ${(await pied()).texte}`);
  verifier('…sans « Non enregistrée » ni « Incomplète »', !/Non enregistrée|Incomplète/.test(await texte()));
  await ouvrirRangee('Chape sèche avant carrelage collé');
  verifier('…et rouverte, la carte a gardé 20 %', (await parLibelle('TVA à 20 %').getAttribute('aria-selected')) === 'true');
  await fermerCarte();
});

await section('Un prix à 0 sans « Offert »', async () => {
  const vasque = ligneDe('Pose d’un meuble vasque');
  await ouvrirRangee('Pose d’un meuble vasque');
  await viderEtTaper(parLibelle('Prix unitaire HT'), '0');
  await toucher(parLibelle('Quantité'));
  await attendre(500);
  const v = validerLigne({ ...vasque, prixUnitaireCentimes: 0, offert: false });
  const phrase = net(messageDeContrainte(v.contrainte));
  verifier(`la phrase de ${v.contrainte} sous le champ`, !v.ok && (await texte()).includes(phrase.slice(0, 60)), phrase);
  await capture('06-prix-zero');
  await fermerCarte();
  const c = parLibelle('Ligne incomplète. La compléter');
  verifier('la rangée dit « Incomplète — La compléter »', (await page.getByLabel('Ligne incomplète. La compléter', { exact: true }).count()) === 1);
  const b = await c.boundingBox();
  verifier(`…un vrai bouton de 44 points (${b && Math.round(b.width)} × ${b && Math.round(b.height)})`, !!b && b.height >= TOUCHE - 0.5 && b.width >= TOUCHE - 0.5);
  const p = await pied();
  verifier(`le pied le dit, et garde la dernière valeur sûre (« ${p.texte} »)`, /1 ligne non enregistrée/.test(p.texte) && p.centimes === totaux().ttc);
  /* …ET « POUR LE REMETTRE » AUSSI (vérification de construction du lot
     2b-1, écart 8) : la base ne voit pas une ligne refusée, la liste ne la
     compte pas — et le DIT, avec le compte du pied. */
  const pasCompteLu = await jusqua(async () => net((await page.locator('[aria-label^="Pour le remettre"]').first()
    .getAttribute('aria-label', { timeout: 3000 }).catch(() => '')) || '').includes(PAS_COMPTE_1), 4000);
  verifier('…et la ligne « Pour le remettre » le dit : « 1 ligne n’est pas enregistrée : elle n’est pas comptée dans cette liste. »', !!pasCompteLu);
  /* D-A (décision du 05/11, relecture de 2b-1, ECR-4) : dans cet état, la
     ligne du haut dit la phrase ET le décompte de la dernière liste sûre —
     sur TROIS lignes à 390, quatre à 375 et 320 —, seulement dans cet état.
     Rien n'y est coupé. On mesure le texte LU, la couche que voit l'artisan :
     depuis la relecture 4 (06/11), la place est celle du plus grand des
     gabarits FIXES (D-A bis), dont le premier dit « aucun point » des deux
     côtés et passe à quatre lignes à 390 — le prendre pour le texte lu
     faisait compter quatre lignes là où l'écran en montre trois. */
  const ligneDA = page.locator('[aria-label^="Pour le remettre"]').first();
  const lDA = net((await ligneDA.getAttribute('aria-label')) || '');
  verifier('…et son étiquette parlée garde le décompte de la dernière liste sûre (« Dernière liste : ce devis — … · votre entreprise — … »)',
    /^Pour le remettre : 1 ligne n’est pas enregistrée : elle n’est pas comptée dans cette liste\. Dernière liste : ce devis — (aucun point|\d+ points?) · votre entreprise — (aucun point|\d+ points?)\. Ouvrir la liste$/.test(lDA), lDA);
  const mesurerDA = () => ligneDA.evaluate((e) => {
    const t = [...e.querySelectorAll('div')].filter((d) => d.children.length === 0 && d.innerText.length > 20 && !d.closest('[aria-hidden="true"]'))[0];
    return {
      h: Math.round(e.getBoundingClientRect().height),
      lignes: t ? Math.round(t.scrollHeight / parseFloat(getComputedStyle(t).lineHeight)) : 0,
      coupe: !t || t.scrollHeight > t.clientHeight + 1,
      decompte: !!t && /ce devis — /.test(t.innerText),
    };
  });
  const da390 = await mesurerDA();
  const tailleAvantDA = page.viewportSize();
  await page.setViewportSize({ width: 320, height: 568 });
  await attendre(500);
  const da320 = await mesurerDA();
  await page.setViewportSize(tailleAvantDA);
  await attendre(500);
  noter('ligne du haut, phrase + décompte (D-A)', `390 : ${JSON.stringify(da390)} ; 320 : ${JSON.stringify(da320)}`);
  verifier(`…à 390, la phrase et le décompte À L’ÉCRAN, sur TROIS lignes, rien de coupé (${da390.h} points, ${da390.lignes} lignes)`,
    da390.decompte && da390.lignes === 3 && !da390.coupe && da390.h >= TOUCHE - 0.5);
  verifier(`…à 320, rien de coupé non plus (${da320.h} points, ${da320.lignes} lignes)`, da320.decompte && da320.lignes <= 4 && !da320.coupe);
  await toucher(c);
  verifier('« La compléter » rouvre sa carte', await carteOuverte());
  await viderEtTaper(parLibelle('Prix unitaire HT'), '180');
  await toucher(parLibelle('Quantité'));
  await fermerCarte();
  verifier('remis à 180 €, la ligne n’est plus incomplète', (await page.getByLabel('Ligne incomplète. La compléter', { exact: true }).count()) === 0);
  verifier(`…et le pied est ${euros(totaux().ttc)}`, !!(await piedVaut(totaux().ttc)));
});

await section('« Offert » sur une ligne à 45 €', async () => {
  const faience = ligneDe('Pose de faïence murale');
  await ouvrirRangee('Pose de faïence murale');
  await toucher(page.getByRole('switch', { name: /^Offert\b/ }));
  faience.offert = true;
  const prix = await parLibelle('Taux horaire (HT)').inputValue();
  verifier(`le prix RESTE écrit (« ${prix} »)`, prix === '45' || prix === '45,00');
  await fermerCarte();
  const r = (await rangees()).find((x) => x.libelle.startsWith('Pose de faïence'));
  verifier('le total de la ligne devient « Offert »', !!r && r.offert && r.total === null, JSON.stringify(r));
  verifier(`le pied suit : ${euros(totaux().ttc)}`, !!(await piedVaut(totaux().ttc)));
  await capture('07-offert');
  await ouvrirRangee('Pose de faïence murale');
  await toucher(page.getByRole('switch', { name: /^Offert\b/ }));
  faience.offert = false;
  await fermerCarte();
  const r2 = (await rangees()).find((x) => x.libelle.startsWith('Pose de faïence'));
  verifier(`éteint, le total revient (${euros(totalLigne(faience))})`, !!r2 && r2.total === totalLigne(faience), JSON.stringify(r2));
  verifier(`…et le pied aussi (${euros(totaux().ttc)})`, !!(await piedVaut(totaux().ttc)));
});

await section('« Main-d’œuvre » sur une ligne au m², puis sur une ligne sans unité', async () => {
  await ouvrirRangee('Chape sèche avant carrelage collé');
  await toucher(page.getByRole('switch', { name: /^Main-d’œuvre/ }));
  const t = await texte();
  verifier('aucun refus : la ligne au m² l’accepte', !/Non enregistrée|Incomplète|Choisissez une unité/.test(t));
  verifier('l’aide dit qu’un prix au m² est un prix forfaitaire', t.includes('Un prix au m² ou au mètre est un prix forfaitaire'));
  verifier('…et l’unité reste « m² »', (await parLibelle('mètre carré').getAttribute('aria-selected')) === 'true');
  ligneDe('Chape sèche').mainOeuvre = true;
  await toucher(page.getByRole('switch', { name: /^Main-d’œuvre/ }));
  ligneDe('Chape sèche').mainOeuvre = false;
  await toucher(parLibelle(SUIVANT));
  await toucher(page.getByRole('switch', { name: /^Main-d’œuvre/ }));
  verifier('sur une ligne sans unité, « heure » est proposée', (await parLibelle('heure').getAttribute('aria-selected')) === 'true');
  await capture('08-main-oeuvre');
  /* On la retire : elle n'a ni désignation ni prix. */
  await toucher(parLibelle('Retirer cette ligne'));
  await toucher(parLibelle('Confirmer : retirer cette ligne'));
  verifier('la ligne neuve est retirée, la carte fermée', !(await carteOuverte()));
  verifier(`…et le pied n’a pas bougé (${euros(totaux().ttc)})`, !!(await piedVaut(totaux().ttc)));
});

await section('Une pièce et ses surfaces, puis un poste au m² dans cette pièce', async () => {
  await toucher(parLibelle('Ajouter une pièce'));
  const focus = await page.evaluate(() => document.activeElement && document.activeElement.getAttribute('aria-label'));
  verifier(`la carte d’une pièce neuve donne la main à son nom (« ${focus} »)`, focus === 'Nom de la pièce');
  await taper('Cuisine');
  await toucher(parLibelle('Surface du sol, en mètres carrés'));
  await taper('17');
  await toucher(parLibelle('Surface des murs, en mètres carrés'));
  await taper('42,5');
  await toucher(parLibelle('Nom de la pièce'));
  await toucher(page.getByText('Ajouter un poste dans cette pièce', { exact: true }).first());
  await taper('Carrelage du sol');
  await toucher(parLibelle('mètre carré'));
  const sol = page.locator('[aria-label^="Surface du sol : 17 mètres carrés"]');
  const murs = page.locator('[aria-label^="Surface des murs : 42,5 mètres carrés"]');
  verifier('les deux appuis « Sol 17 m² » et « Murs 42,5 m² »', (await sol.count()) === 1 && (await murs.count()) === 1);
  await toucher(sol.first());
  const q = await parLibelle('Quantité').inputValue();
  verifier(`un appui remplit la quantité (« ${q} »)`, q === '17');
  const repris = tauxRepris(11000);
  const pris = await page.locator('[aria-label^="TVA à "][aria-selected="true"]').getAttribute('aria-label').catch(() => null);
  verifier(`le taux de la ligne chiffrée précédente est repris (« ${net(pris)} »)`, net(pris) === `TVA à ${repris / 100} %`);
  await toucher(parLibelle('Prix unitaire HT'));
  await taper('30');
  await toucher(parLibelle('Quantité'));
  await capture('09-piece-surfaces');
  await fermerCarte();
  /* Les ordres que l'application pose : la pièce après la dernière ligne
     (l'option comprise, 9 000), puis le poste juste après elle. */
  modele.push({ id: 'cuisine', ordre: 10000, type: 'piece', designation: 'Cuisine', surfaceSolMilliemes: 17000, surfaceMursMilliemes: 42500 });
  modele.push({
    id: 'carrelage', ordre: 11000, type: 'poste', designation: 'Carrelage du sol', quantiteMilliemes: 17000, unite: 'm2',
    prixUnitaireCentimes: 3000, tauxTvaCentiemes: repris, offert: false, mainOeuvre: false, fournitureNonComprise: false,
  });
  verifier(`le pied suit : ${euros(totaux().ttc)}`, !!(await piedVaut(totaux().ttc)), `lu : ${(await pied()).texte}`);
  const cuisine = (await rangees()).find((r) => r.libelle === 'Cuisine');
  verifier(`« Cuisine » et son sous-total ${euros(sousTotaux(modele).cuisine)}`, !!cuisine && cuisine.total === sousTotaux(modele).cuisine, JSON.stringify(cuisine));
});

await section('Une ligne EXISTANTE s’ouvre sans suggestion', async () => {
  /* La mémoire répond à une FRAPPE, jamais à l'ouverture : une ligne déjà
     écrite (« Chape sèche… », plus de trois lettres) s'ouvrait avec deux
     suggestions, et un appui distrait changeait son prix (relecture
     « écran » des étapes 4 à 7, B1). */
  await ouvrirRangee('Chape sèche');
  await attendre(1200);
  const nb = await page.locator('[aria-label^="Reprendre : "]').count();
  verifier(`aucune proposition à l’ouverture, des DEUX sources — la mémoire et la base (${nb})`, nb === 0);
  /* …ET LA FRAPPE LES RAPPELLE (CE3-14) : sans cette moitié, un champ qui
     ne proposerait plus jamais rien passerait la mesure au vert. Un « s »
     au bout de la phrase, puis effacé : la phrase revient intacte. */
  const champ = parLibelle('Désignation de la ligne');
  const avant = await champ.inputValue();
  await toucher(champ);
  await page.keyboard.press('Control+End');
  await taper('s');
  await attendre(900);
  const ps = await lirePropositions();
  verifier(`un « s » tapé au bout : au moins une proposition (${ps.length} : ${ps.map((p) => p.titre).join(' | ')})`, ps.length >= 1);
  await page.keyboard.press('Backspace');
  await attendre(400);
  const apres = await champ.inputValue();
  verifier(`le « s » effacé, la phrase est intacte, octet pour octet (« ${apres} »)`, apres === avant && apres === CHAPE);
  await fermerCarte();
});

await section('La deuxième chape : la base d’abord, une proposition par phrase, deux appuis', async () => {
  /* LOT P : la mémoire du lot 1 se regroupe par PHRASE (la clé de
     rapprochement), et la base de postes passe devant à pertinence égale.
     « chape » rendait trois suggestions (45 €, 52 €, 38 €) ; il en rend
     DEUX : le poste de la base à 45 €, qui masque les 52 € et 45 € écrits,
     puis la variante « fourniture non comprise » à 38 € — une autre clé. */
  await ouvrirRangee('Carrelage du sol');
  await page.evaluate(() => { window.__opusFocus = []; window.__opusBlurs = []; });
  appuis = 0;
  await toucher(parLibelle(SUIVANT));
  await taper('chape');
  await attendre(900);
  const ps = await lirePropositions();
  verifier(`exactement DEUX propositions, comptées par leur préfixe commun « ${PREFIXE}» (${ps.length})`, ps.length === 2,
    ps.map((p) => p.libelle).join(' | '));
  /* DEUX TITRES IDENTIQUES SE DISTINGUENT EN TÊTE DU DÉTAIL (relecture
     « écran » du lot P, ECRAN9) : la seule différence entre les deux chapes
     — la fourniture — vient AVANT le prix, à l'encre du texte, et le
     libellé parlé de la première dit « avec la fourniture ». Avant, elle
     n'était que dans la ligne grise de la seconde, après le prix. */
  verifier('…la BASE en tête : « avec la fourniture · 45,00 € / m² · réf. du … », et son libellé le dit',
    !!ps[0] && /, par mètre carré, avec la fourniture, de votre base, prix de référence 45,00 €/.test(ps[0].libelle)
    && new RegExp(`^avec la fourniture · 45,00 € / m² · réf\\. du ${FIXE_LE}$`).test(ps[0].detail), ps[0] && `${ps[0].libelle} — ${ps[0].detail}`);
  verifier('…puis « fourniture non comprise · 38,00 € / m² · … »',
    !!ps[1] && /au prix de 38,00 €/.test(ps[1].libelle) && /, fourniture non comprise,/.test(ps[1].libelle)
    && /^fourniture non comprise · 38,00 € \/ m²/.test(ps[1].detail), ps[1] && `${ps[1].libelle} — ${ps[1].detail}`);
  const encres = await page.evaluate((prefixe) => [...document.querySelectorAll(`[aria-label^="${prefixe}"]`)].map((e) => {
    const detail = [...e.children].filter((c) => (c.innerText || '').trim())[1];
    const premier = detail && [...detail.childNodes].find((n) => n.nodeType === 1 && (n.innerText || '').trim());
    return premier ? { mot: premier.innerText, couleur: getComputedStyle(premier).color, gris: getComputedStyle(detail).color } : null;
  }), PREFIXE);
  verifier(`…la distinction est à l’encre du texte, le reste du détail en gris (${encres.map((x) => x && `« ${x.mot} » ${x.couleur} / ${x.gris}`).join(' ; ')})`,
    encres.length === 2 && encres.every((x) => !!x && x.couleur === ENCRE && x.gris === GRIS)
    && encres[0].mot === 'avec la fourniture' && encres[1].mot === 'fourniture non comprise');
  verifier('…et 52,00 € n’apparaît NULLE PART (masqué par la base)', ps.every((p) => !/52,00/.test(`${p.libelle} ${p.detail}`)));
  const cles = ps.map((p) => cleDuLibelle(p.libelle));
  verifier(`…leurs clés, reconstruites depuis les libellés par rapprochement.js sous node, sont toutes différentes (${cles.join(' ≠ ')})`,
    cles.length === 2 && cles.every(Boolean) && new Set(cles).size === cles.length);
  verifier('…et chaque titre est une phrase RANGÉE, jamais une clé', ps.every((p) => p.titre === CHAPE));
  jugerPropositions('« chape »', ps);
  await capture('10-memoire');
  await page.evaluate(() => { window.__opusFocus = []; window.__opusBlurs = []; });
  await toucherProposition(0);
  const trace = await page.evaluate(() => ({ focus: window.__opusFocus.slice(), blurs: window.__opusBlurs.slice(), actif: document.activeElement && document.activeElement.getAttribute('aria-label') }));
  const dernierFocus = trace.focus[trace.focus.length - 1];
  verifier(`la main passe à la QUANTITÉ (dernier focus donné : « ${dernierFocus} »)`, dernierFocus === 'Quantité', JSON.stringify(trace));
  const perduesOpus = trace.blurs.filter((b) => b.qui === 'Quantité' && !b.rnw);
  verifier('…et aucun code d’Opus ne la lui reprend', perduesOpus.length === 0, JSON.stringify(trace.blurs));
  const perduesRnw = trace.blurs.filter((b) => b.qui === 'Quantité' && b.rnw);
  if (perduesRnw.length) noter('focus repris par react-native-web (fin de défilement, `on-drag`) — pas un défaut d’iOS', `${perduesRnw.length} fois`);
  verifier(`deux appuis en tout (${appuis})`, appuis === 2);
  const designation = await parLibelle('Désignation de la ligne').inputValue();
  verifier(`le champ « Désignation » vaut la phrase de la démonstration, octet pour octet (« ${designation} »)`, designation === CHAPE);
  if (trace.actif !== 'Quantité') await toucher(parLibelle('Quantité'));
  await taper('3');
  await toucher(parLibelle('Prix unitaire HT'));
  const prix = await parLibelle('Prix unitaire HT').inputValue();
  verifier(`le prix recopié est le prix de référence de la base (« ${prix} »)`, prix === '45' || prix === '45,00');
  await fermerCarte();
  modele.push({
    id: 'chape2', ordre: 12000, type: 'poste', designation: 'Chape sèche avant carrelage collé', quantiteMilliemes: 3000, unite: 'm2',
    prixUnitaireCentimes: 4500, tauxTvaCentiemes: tauxRepris(12000), offert: false, mainOeuvre: false, fournitureNonComprise: false,
  });
  verifier(`le pied suit : ${euros(totaux().ttc)}`, !!(await piedVaut(totaux().ttc)), `lu : ${(await pied()).texte}`);
});

await section('« Monter » un poste par-dessus un titre : il change de pièce, les sous-totaux suivent', async () => {
  const avant = (await rangees()).map((r) => r.libelle);
  const i = avant.indexOf('Carrelage du sol');
  await ouvrirRangee('Carrelage du sol');
  await toucher(parLibelle('Monter cette ligne'));
  await fermerCarte();
  await attendre(800);
  modele.find((l) => l.id === 'carrelage').ordre = 9000;
  const rs = await rangees();
  const j = rs.map((r) => r.libelle).indexOf('Carrelage du sol');
  verifier(`il est monté d’un rang, au-dessus de « Cuisine » (${i} → ${j})`, j === i - 1 && rs[j + 1].libelle === 'Cuisine', rs.map((r) => r.libelle).join(' | '));
  const st = sousTotaux(modele);
  [['R+1', ligneDe('R+1').id], ['Salle de bains', ligneDe('Salle de bains').id], ['Cuisine', 'cuisine']].forEach(([nom, id]) => {
    const r = rs.find((x) => x.libelle === nom);
    verifier(`le sous-total de « ${nom} » suit : ${euros(st[id])}`, !!r && r.total === st[id], JSON.stringify(r));
  });
  verifier(`et le pied n’a pas bougé (${euros(totaux().ttc)})`, !!(await piedVaut(totaux().ttc)));
});

await section('« Ajouter » : une zone, une réserve, une option — l’option reste HORS du total', async () => {
  const ttcAvant = totaux().ttc;
  await toucher(parLibelle('Ajouter une zone'));
  await taper('Rez-de-chaussée');
  await fermerCarte();
  await toucher(parLibelle('Ajouter une réserve'));
  await taper('Accès au compteur à prévoir par le client.');
  await fermerCarte();
  await toucher(parLibelle('Ajouter une option'));
  await taper('Peinture du plafond');
  await toucher(parLibelle('forfait'));
  await toucher(parLibelle('TVA à 5,5 %'));
  await toucher(parLibelle('Quantité'));
  await taper('1');
  await toucher(parLibelle('Prix unitaire HT'));
  await taper('300');
  await toucher(parLibelle('Quantité'));
  await capture('12a-option');
  await fermerCarte();
  modele.push({ id: 'rdc', ordre: 13000, type: 'zone', designation: 'Rez-de-chaussée' });
  modele.push({ id: 'reserve2', ordre: 14000, type: 'reserve', designation: 'Accès au compteur à prévoir par le client.' });
  modele.push({
    id: 'option2', ordre: 15000, type: 'option', designation: 'Peinture du plafond', quantiteMilliemes: 1000, unite: 'forfait',
    prixUnitaireCentimes: 30000, tauxTvaCentiemes: 550, offert: false, mainOeuvre: false, fournitureNonComprise: false,
  });
  const rs = await rangees();
  const t = await texte();
  const rdc = rs.find((r) => r.libelle === 'Rez-de-chaussée');
  verifier(`la zone « Rez-de-chaussée », et son sous-total ${euros(sousTotaux(modele).rdc)}`, !!rdc && rdc.total === sousTotaux(modele).rdc, JSON.stringify(rdc));
  verifier('la réserve, précédée de « Réserve : »', t.includes('Réserve : Accès au compteur à prévoir par le client.'));
  const options = await page.evaluate(() => {
    const titre = [...document.querySelectorAll('body *')].find((e) => (e.innerText || '').trim() === 'Options, non comprises'
      && ![...e.children].some((c) => (c.innerText || '').trim() === 'Options, non comprises'));
    return titre ? (titre.parentElement.innerText || '').replace(/[  ]/g, ' ') : '';
  });
  verifier('l’option rejoint « Options, non comprises », avec son prix et son taux', options.includes('Peinture du plafond') && options.includes('300,00 €') && /HT · 5,5 %/.test(options), options);
  verifier(`…et le TTC du devis ne bouge PAS (${euros(ttcAvant)})`, ttcAvant === totaux().ttc && !!(await piedVaut(ttcAvant)), `lu : ${(await pied()).texte}`);
  verifier('…ni la ventilation : aucun taux de 5,5 %', !/TVA 5,5 % sur/.test(t));
  /* LE TAUX D'UN POSTE AJOUTÉ APRÈS CETTE OPTION : celui du dernier POSTE,
     jamais celui de l'option (5,5 %) — les options s'affichent à part, sous
     la liste (relevé à l'étape 7, corrigé après la relecture « écran », B7). */
  await toucher(parLibelle('Ajouter un poste chiffré'));
  const pris = net(await page.locator('[aria-label^="TVA à "][aria-selected="true"]').getAttribute('aria-label').catch(() => '(aucun)'));
  const auDessus = trierLignes(modele).filter((l) => l.type === 'poste').pop();
  verifier(`un poste ajouté après l’option reprend le taux du dernier POSTE (« ${pris} » ; ${auDessus.tauxTvaCentiemes / 100} % attendus)`,
    pris === net(`TVA à ${tauxLisible(auDessus.tauxTvaCentiemes)}`));
  await toucher(parLibelle('Retirer cette ligne'));
  await toucher(parLibelle('Confirmer : retirer cette ligne'));
  verifier('le poste d’essai retiré, le pied n’a pas bougé', !(await carteOuverte()) && !!(await piedVaut(totaux().ttc)));
});

await section('« Retirer » le titre « Salle de bains » : le second appui dit ce qui part', async () => {
  const rs = await rangees();
  const i = rs.findIndex((r) => r.libelle === 'Salle de bains');
  const titres = TITRES();
  const j = rs.findIndex((r, k) => k > i && titres.includes(r.libelle));
  const nb = (j < 0 ? rs.slice(i + 1) : rs.slice(i + 1, j)).length;
  await ouvrirRangee('Salle de bains');
  await toucher(parLibelle('Retirer cette ligne'));
  const t = await texte();
  const phrase = (t.match(/Les \d+ lignes de cette pièce[^\n]*/) || [''])[0];
  verifier(`« Les ${nb} lignes de cette pièce passeront … » (lu : « ${phrase} »)`, new RegExp(`^Les ${nb} lignes de cette pièce (passeront|resteront) `).test(phrase));
  verifier(`« Retirer la pièce et ses ${nb} lignes »`, t.includes(`Retirer la pièce et ses ${nb} lignes`));
  await capture('11-retirer-piece');
  await fermerCarte();
  verifier('rien n’est retiré tant qu’on ne confirme pas', (await rangees()).length === rs.length);
});

await section('Le délai d’exécution', async () => {
  const d = await defileur();
  await glisser(d.x, d.y + 200, 0, 1500);
  await toucher(bouton(DELAI_PAR_DEFAUT.texte));
  verifier('l’appui écrit « Dans les 30 jours suivant la signature du devis »', (await parLibelle('Délai d’exécution').inputValue()) === DELAI_PAR_DEFAUT.texte);
  verifier('…et la phrase de L. 216-1 est sous lui', (await texte()).includes(net(DELAI_PAR_DEFAUT.pourquoi).slice(0, 80)));
  await viderEtTaper(parLibelle('Délai d’exécution'), '3 semaines, délai indicatif');
  await toucher(parLibelle('Objet du devis'));
  const av = net(avertissementDelai('délai indicatif'));
  verifier('« délai indicatif » → l’avertissement, et pas un refus', (await texte()).includes(av.slice(0, 60)) && !/Non enregistrée|Le brouillon n’a pas pu/.test(await texte()));
  await capture('12-delai');
  await toucher(bouton(DELAI_PAR_DEFAUT.texte));
});

await section('La retenue de garantie', async () => {
  /* Depuis le lot 2a, la retenue vit dans la carte « Conditions », avec la
     réduction, l'acompte et la validité : une rangée du bas l'ouvre. */
  await toucher(page.getByLabel(/^Conditions : /).first());
  const sw = page.getByRole('switch', { name: /^Retenue de garantie/ });
  verifier('l’interrupteur est allumé sur ce devis (5 %)', (await sw.getAttribute('aria-checked')) === 'true');
  await toucher(sw);
  verifier('éteint', (await sw.getAttribute('aria-checked')) === 'false');
  await toucher(sw);
  const v = await parLibelle('Taux de la retenue de garantie, en pour cent').inputValue();
  verifier(`rallumé, « 5 » est proposé (« ${v} »)`, v === '5' || v === '5,00');
  /* LA PHRASE DE LA LOI, lue seule : la carte porte aussi les totaux, mais
     la phrase de la retenue ne doit porter AUCUN montant (son assiette est
     une question posée au juriste). */
  const bloc = await page.evaluate((debut) => {
    const plat = (x) => (x || '').replace(/[  ]/g, ' ');
    const n = [...document.querySelectorAll('div')].find((e) => e.children.length === 0 && plat(e.innerText).startsWith(debut));
    return n ? plat(n.innerText) : '';
  }, net(PHRASE_RETENUE).slice(0, 30));
  verifier('PHRASE_RETENUE est écrite', bloc.includes(net(PHRASE_RETENUE).slice(0, 50)), bloc);
  verifier('…et AUCUN montant dans la phrase de la retenue', !/\d,\d\d €/.test(bloc), bloc);
  await capture('13-retenue');
  await toucher(parLibelle('Enregistrer les conditions et revenir au devis'));
});

await section('Les aides de droit de la carte « Conditions » : chacune lisible, sous son titre, dans l’ordre (relecture finale du lot 2a, TC-2)', async () => {
  /* CE QUE LE TEXTE NE PEUT PAS DIRE, MESURÉ ICI (relecture finale du lot
     2a, TC-2). `verifier-devis` lit des NOMS et des places dans le code ;
     une vue posée AUTOUR de la carte, un composant (`Interrupteur`) qui
     changerait ailleurs, un alias qui ferait afficher une aide à la place
     d'une autre, ne se voient qu'ici. Pour chaque aide de droit :
       - son texte ENTIER, comparé à celui écrit ICI EN TOUTES LETTRES —
         jamais la constante importée de `devis.js` : une aide changée dans
         le code le serait aussi dans la mesure, qui ne verrait rien ;
       - trouvée UNE fois dans la carte, sous SON titre, dans l'ordre (celui
         du document ET celui de l'écran : une aide « déplacée » par un
         style se verrait dans le second) ;
       - une boîte de vraie taille, dans la largeur de l'écran, que rien ne
         rogne (aucun ancêtre qui la coupe) et que rien ne recouvre (le
         point du milieu de sa première ligne tombe sur ELLE) ;
       - une opacité de 1 sur toute la chaîne de ses ancêtres ;
       - un contraste RENDU (couleur du texte, opacité comprise, sur le fond
         réellement peint derrière) de 4,5 : 1 au moins.
     Espaces insécables lues comme des espaces : `verifier-devis` tient la
     forme exacte. La démonstration est au régime réel (les deux aides « en
     euros » s'affichent), et la retenue y est allumée (sa phrase aussi). */
  const ATTENDUES = [
    { titre: 'Réduction', aide: 'Elle porte sur les postes, jamais sur une option : une option n’est pas commandée tant que '
      + 'le client ne l’a pas choisie.' },
    { titre: 'Réduction', aide: 'En euros, la réduction est hors taxes : elle baisse le total HT, et la TVA avec lui.' },
    { titre: 'Acompte', aide: 'Calculé sur le total sans les options : avant la signature, on ne sait pas lesquelles le '
      + 'client prendra.' },
    { titre: 'Acompte', aide: 'En euros, la somme est toutes taxes comprises : c’est ce que le client verse.' },
    { titre: 'Acompte', aide: 'Des arrhes : chacun peut renoncer — le client en les perdant, vous en lui rendant le double. '
      + 'Un acompte engage les deux. Si rien n’est écrit, l’administration considère qu’une somme versée d’avance par un '
      + 'particulier vaut des arrhes (Code de la consommation, art. L. 214-1). Mais un devis signé hors de vos locaux ou '
      + 'à distance laisse au client 14 jours pour se rétracter, sauf exceptions (par exemple, le strict nécessaire d’un '
      + 'dépannage urgent qu’il vous a expressément demandé chez lui) : s’il se rétracte, vous lui rendez tout ce qu’il a '
      + 'versé, acompte ou arrhes (art. L. 221-18 et L. 221-24).' },
    /* 2b-2 (annexe A.6) : « activité principale », et deux exceptions —
       l'urgence, et le bâtiment neuf, à indiquer dans « Le chantier ». */
    { titre: 'Acompte', aide: 'Devis signé hors de vos locaux (chez le client, sur le chantier) par un particulier, ou par '
      + 'une entreprise de 5 salariés au plus pour des travaux hors de son activité principale : vous ne pouvez recevoir '
      + 'aucun paiement avant l’expiration d’un délai de sept jours à compter de la conclusion du contrat — le jour où vous '
      + 'recevez le devis signé —, pas même un chèque à encaisser plus tard ; le devis le dit à votre client. Par prudence, '
      + 'Opus vous conseille d’attendre le 8e jour après ce jour-là, et le lendemain du premier jour ouvrable qui suit si '
      + 'ce 7e jour tombe un samedi, un dimanche ou un jour férié. Exceptions : des '
      + 'travaux d’entretien ou de réparation urgents qu’il vous a expressément demandés chez lui, et seulement pour les '
      + 'pièces et travaux strictement nécessaires à l’urgence ; et la construction d’un bâtiment neuf ou la '
      + 'transformation importante d’un bâtiment existant, à indiquer dans « Le chantier » (Code de la consommation, '
      + 'art. L. 221-10, L. 221-2 et L. 221-3). Opus ne sait pas encore où ce devis sera signé : comptez ce délai.' },
    /* 2c-3b-4b (plan v2 de la reprise, §E.3) : le jour de la validation. */
    { titre: 'Validité de l’offre', aide: 'À compter de la date du devis, celle qui sera imprimée dessus : le jour où vous '
      + 'le validerez, pas celui où vous l’avez commencé ni celui où vous l’enverrez.' },
    { titre: 'Retenue de garantie', aide: 'Au plus 5 % des acomptes, rendue un an après la réception des travaux, sauf '
      + 'opposition motivée que le client notifie au consignataire (ou à la caution) par lettre recommandée.' },
    { titre: 'Retenue de garantie', aide: 'Retenue sur les acomptes, au plus 5 % (loi n° 71-584 du 16/07/1971). Le client '
      + 'consigne la somme retenue chez un consignataire accepté par vous deux — à défaut, désigné par le président du '
      + 'tribunal. Elle n’est pas retenue si vous fournissez une caution personnelle et solidaire d’un montant égal '
      + '(banque, établissement financier habilité ou société de caution mutuelle). La somme retenue vous revient (ou la '
      + 'caution est libérée) un an après la réception des travaux, sauf si le client a notifié au consignataire (ou à la '
      + 'caution), par lettre recommandée, une opposition motivée par l’inexécution de vos obligations.' },
    /* 2b-4 (cahier §5.5 point 1, annexe A.2) : l'aide FIXE du dernier bloc,
       « Le devis lui-même : gratuit ou payant ? », écrite ici en toutes
       lettres. */
    { titre: 'Le devis lui-même : gratuit ou payant ?', aide: 'Un particulier doit savoir, avant de s’engager, si le devis '
      + 'lui-même est gratuit ou payant, et ce qu’il coûte. Ce prix ne s’ajoute pas au total des travaux. Pour des services à '
      + 'la personne chez un particulier (petit jardinage, petit bricolage), le devis est toujours gratuit.' },
  ];
  await toucher(page.getByLabel(/^Conditions : /).first());
  const allumee = await page.getByRole('switch', { name: /^Retenue de garantie/ }).getAttribute('aria-checked');
  verifier('la retenue est allumée (sa phrase doit donc se lire)', allumee === 'true');
  const mesures = [];
  for (let k = 0; k < ATTENDUES.length; k += 1) {
    /* Une aide à la fois : on la fait venir au milieu de l'écran, puis on
       mesure ce que l'œil verrait. */
    mesures.push(await page.evaluate(({ attendue, rang }) => {
      const plat = (x) => (x || '').replace(/[\u00a0\u202f]/g, ' ').replace(/\s+/g, ' ').trim();
      const trouvees = [...document.querySelectorAll('div, span')].filter((e) => e.children.length === 0 && plat(e.innerText) === plat(attendue));
      if (trouvees.length !== 1) return { rang, trouvees: trouvees.length };
      const el = trouvees[0];
      const defile = (() => { let a = el.parentElement; while (a) { const o = getComputedStyle(a).overflowY; if (o === 'auto' || o === 'scroll') return a; a = a.parentElement; } return null; })();
      el.scrollIntoView({ block: 'center' });
      const r = el.getBoundingClientRect();
      const ancetres = [];
      for (let a = el; a; a = a.parentElement) ancetres.push(a);
      const opacite = ancetres.reduce((p, a) => p * Number(getComputedStyle(a).opacity || 1), 1);
      const rognee = ancetres.slice(1).some((a) => {
        const st = getComputedStyle(a);
        if (st.overflowX === 'visible' && st.overflowY === 'visible') return false;
        const b = a.getBoundingClientRect();
        return r.left < b.left - 1 || r.right > b.right + 1 || r.top < b.top - 1 || r.bottom > b.bottom + 1;
      });
      const lh = parseFloat(getComputedStyle(el).lineHeight) || 16;
      const sous = document.elementFromPoint(r.left + Math.min(8, r.width / 2), r.top + Math.min(lh / 2, r.height / 2));
      const recouverte = !(sous && (sous === el || el.contains(sous)));
      const rgba = (c) => { const m = /rgba?\(([^)]+)\)/.exec(c || ''); if (!m) return null; const v = m[1].split(',').map((x) => parseFloat(x)); return { r: v[0], g: v[1], b: v[2], a: v.length > 3 ? v[3] : 1 }; };
      let fond = { r: 255, g: 255, b: 255, a: 1 };
      for (const a of ancetres) { const c = rgba(getComputedStyle(a).backgroundColor); if (c && c.a > 0) { fond = c; break; } }
      const encre = rgba(getComputedStyle(el).color) || { r: 0, g: 0, b: 0, a: 1 };
      const alpha = encre.a * opacite;
      const peinte = ['r', 'g', 'b'].map((x) => encre[x] * alpha + fond[x] * (1 - alpha));
      const lum = (v) => { const c = v.map((x) => x / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
      const [l1, l2] = [lum(peinte), lum([fond.r, fond.g, fond.b])].sort((x, y) => y - x);
      /* L'ordre : dans le document, et sur l'écran (dans le contenu qui défile). */
      const y = defile ? r.top - defile.getBoundingClientRect().top + defile.scrollTop : r.top + window.scrollY;
      const titres = defile ? [...defile.querySelectorAll('[role="heading"]')] : [];
      const avant = titres.filter((t) => t.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING);
      const titre = avant.length ? plat(avant[avant.length - 1].innerText) : null;
      const titresY = titres.map((t) => ({ t: plat(t.innerText), y: defile ? t.getBoundingClientRect().top - defile.getBoundingClientRect().top + defile.scrollTop : 0 }));
      return {
        rang, trouvees: 1, titre, titresY, y, l: r.left, d: r.right, h: r.height, w: r.width, largeur: window.innerWidth,
        haut: r.top, bas: r.bottom, hauteurFenetre: window.innerHeight, opacite, rognee, recouverte,
        contraste: (l1 + 0.05) / (l2 + 0.05), dansLaCarte: !!defile,
        ordreDoc: [...document.querySelectorAll('div, span')].indexOf(el),
      };
    }, { attendue: ATTENDUES[k].aide, rang: k }));
  }
  /* 2b-4 : un titre se compare ENTIER, comme une chaîne — « Le devis lui-même :
     gratuit ou payant ? » porte un « ? », qu'une expression régulière lirait
     comme « le caractère d'avant est facultatif ». */
  const titreAttendu = (t) => (t === 'Acompte' ? /^(Acompte ou arrhes|Acompte|Arrhes)$/ : { test: (x) => x === t });
  ATTENDUES.forEach(({ titre, aide }, k) => {
    const m = mesures[k];
    const nom = `« ${aide.slice(0, 48)}… »`;
    if (!m || m.trouvees !== 1) { verifier(`${nom} : trouvée une fois, mot pour mot, dans la carte`, false, `${m ? m.trouvees : 0} fois`); return; }
    verifier(`${nom} : sous « ${titre} », visible (${Math.round(m.w)} × ${Math.round(m.h)}, dans l’écran), ni rognée ni `
      + `recouverte, opacité ${m.opacite.toFixed(2)}, contraste rendu ${m.contraste.toFixed(2)} : 1`,
    m.dansLaCarte && titreAttendu(titre).test(m.titre || '') && m.w > 100 && m.h >= 12 && m.l >= 0 && m.d <= m.largeur + 0.5
      && m.haut >= 0 && m.bas <= m.hauteurFenetre && !m.rognee && !m.recouverte && m.opacite > 0.999 && m.contraste >= 4.5,
    JSON.stringify({ titre: m.titre, l: m.l, d: m.d, h: m.h, haut: m.haut, bas: m.bas, opacite: m.opacite, rognee: m.rognee, recouverte: m.recouverte, contraste: m.contraste }));
  });
  const lues = mesures.filter((m) => m && m.trouvees === 1);
  const croissant = (v) => v.every((x, j) => j === 0 || x > v[j - 1]);
  /* Sur l'ÉCRAN, chaque aide tombe entre son titre et le suivant. */
  const titresY = (lues[0] && lues[0].titresY) || [];
  const yDuTitre = (t) => (titresY.find((x) => titreAttendu(t).test(x.t)) || {}).y;
  /* 2b-4 (T17) : le CINQUIÈME titre, le dernier. */
  const ordreTitres = ['Réduction', 'Acompte', 'Validité de l’offre', 'Retenue de garantie', 'Le devis lui-même : gratuit ou payant ?'];
  const entreSesTitres = ATTENDUES.every(({ titre }, k) => {
    const m = mesures[k];
    const j = ordreTitres.indexOf(titre);
    const haut = yDuTitre(titre);
    const bas = j + 1 < ordreTitres.length ? yDuTitre(ordreTitres[j + 1]) : Infinity;
    return m && m.trouvees === 1 && haut != null && m.y > haut && m.y < bas;
  });
  verifier(`les dix aides sont dans l’ORDRE, dans le document comme sur l’écran, et chacune entre son titre et le suivant `
    + `(${titresY.map((x) => x.t).join(' → ')})`,
  lues.length === ATTENDUES.length && croissant(lues.map((m) => m.ordreDoc)) && croissant(lues.map((m) => m.y))
    && croissant(ordreTitres.map(yDuTitre).map((v) => (v == null ? -1 : v))) && entreSesTitres,
  JSON.stringify(lues.map((m) => [m.rang, Math.round(m.y), m.ordreDoc])));
  await capture('13a-conditions-aides');
  await toucher(parLibelle('Enregistrer les conditions et revenir au devis'));
});

await section('La carte « Conditions » : réduction, acompte, validité, puis la garde (lot 2a)', async () => {
  const montantsDe = (t) => [...net(t).matchAll(/(\d[\d ]*,\d\d) €/g)].map((m) => Math.round(Number(m[1].replace(/ /g, '').replace(',', '.')) * 100));
  /* LES NOMS DES CHAMPS (relecture du lot 2a) : l'acompte porte le nom de sa
     NATURE — « Acompte ou arrhes » tant qu'elle n'est pas choisie (ÉCRAN-8) ;
     la réduction en euros dit « HT » au régime réel (ÉCRAN-7), celui de la
     démonstration. */
  const acomptePct = () => page.getByLabel(/^(Acompte ou arrhes|Acompte|Arrhes), en pour cent$/).first();
  const REDUCTION_EUROS = 'Réduction HT, en euros';
  await toucher(page.getByLabel(/^Conditions : /).first());
  verifier('la carte s’ouvre : réduction, acompte, validité, retenue', /Validité de l’offre/.test(await texte()) && /Retenue de garantie/.test(await texte()));
  await jugerCibles('La carte « Conditions »', (c) => !/^Retenue de garantie/.test(c.libelle));
  /* 10 % : l'effet DIT l'arithmétique, et on la refait sur ses deux montants. */
  await viderEtTaper(parLibelle('Réduction, en pour cent'), '10');
  await toucher(acomptePct());
  const effet = await jusqua(async () => ((await texte()).match(/Le total HT des postes passe de [^.]+\./) || [])[0], DELAI_ECRITURE + 3000);
  const [avant, apres] = montantsDe(effet || '');
  verifier(`10 % : « ${effet || '—'} » — le second montant est le premier moins 10 %, au centime, demi vers le haut`,
    !!effet && avant > 0 && apres === avant - Math.floor((avant * 1000 + 5000) / 10000));
  /* En euros, plus grand que les postes : RAMENÉE, jamais refusée. */
  await toucher(parLibelle('Réduction en euros'));
  await viderEtTaper(parLibelle(REDUCTION_EUROS), '9999999');
  await toucher(acomptePct());
  /* « RAMENÉE » SE JUGE SUR L'ÉTAT STABLE, JAMAIS SUR UN FLASH (relecture
     ÉCRAN-1 du lot 2a) : l'ancienne vérification était satisfaite par la phrase
     qui passait PENDANT l'envoi (la base portait encore 10 €). On attend la fin
     du calcul, on relit la phrase une PAUSE de base plus tard, et le montant
     ramené doit être le total des postes — celui que la base a relu. */
  const phraseRamenee = async () => (net(await texte()).match(/Ramenée à ([\d ]+,\d\d) € : le total des postes est plus petit[^.]*\./) || [])[0];
  const ramenee = await jusqua(async () => !/Calcul en cours…/.test(await texte()) && phraseRamenee(), DELAI_ECRITURE + 3000);
  await page.waitForTimeout(PAUSE_DEMO + 1200);
  const ramenee2 = await phraseRamenee();
  const brutLu = await page.evaluate(() => [...document.querySelectorAll('[aria-label]')].map((e) => e.getAttribute('aria-label'))
    .find((x) => /^Total HT avant réduction, /.test(x)) || '');
  const reductionLue = await page.evaluate(() => [...document.querySelectorAll('[aria-label]')].map((e) => e.getAttribute('aria-label'))
    .find((x) => /^Réduction, /.test(x)) || '');
  verifier(`une réduction en euros plus grande que les postes : « Ramenée à … » STABLE, au montant des postes relus, aucun refus `
    + `(« ${ramenee2 || '—'} »)`, !!ramenee && ramenee2 === ramenee
    && montantsDe(ramenee2)[0] === montantsDe(brutLu)[0] && montantsDe(reductionLue)[0] === montantsDe(brutLu)[0]
    && !/n’a pas pu être enregistrée/.test(await texte()), `${brutLu} | ${reductionLue}`);
  await capture('13b-conditions-ramenee');
  await toucher(parLibelle('Réduction en pourcentage'));
  await viderEtTaper(parLibelle('Réduction, en pour cent'), '10');
  /* « ,5 » vaut 0,5 % ; la nature se choisit, rien n'est pré-choisi. */
  await viderEtTaper(acomptePct(), ',5');
  await toucher(parLibelle('Réduction, en pour cent'));
  const sansNature = await jusqua(async () => {
    const l = await page.getByLabel(/^Conditions : /).first().getAttribute('aria-label').catch(() => '');
    return /Acompte ou arrhes \? à choisir/.test(net(l || '')) ? l : null;
  }, 1500);
  /* LES PASTILLES SONT DES BOUTONS (`Pastille`, `aria-selected`), pas des
     « radio » : l'ancienne vérification comptait des radios — toujours 0 —,
     et son « || » la rendait vraie quoi qu'il arrive (relecture CONTROLES-3,
     ÉCRAN-11 du lot 2a). Les DEUX natures sont lues, et le résumé l'exige. */
  const choisieNature = async (nom) => page.getByRole('button', { name: nom, exact: true }).first().getAttribute('aria-selected');
  const arrhesChoisies = await choisieNature('C’est des arrhes');
  const acompteChoisi = await choisieNature('C’est un acompte');
  verifier(`un acompte sans nature : rien n’est choisi à sa place — « C’est des arrhes » aria-selected=${arrhesChoisies}, `
    + `« C’est un acompte » aria-selected=${acompteChoisi}, et le résumé dit « Acompte ou arrhes ? à choisir »`,
  arrhesChoisies === 'false' && acompteChoisi === 'false' && !!sansNature);
  /* …et l'acompte sans nature s'appelle « Acompte ou arrhes », jamais
     « Acompte » seul (ÉCRAN-8) — dans la carte comme dans le résumé. */
  verifier('…et l’acompte sans nature s’appelle « Acompte ou arrhes » (titre et champ), jamais « Acompte » seul',
    (await page.getByLabel('Acompte ou arrhes, en pour cent', { exact: true }).count()) === 1
    && (await page.getByRole('heading', { name: 'Acompte ou arrhes', exact: true }).count()) === 1
    && /Acompte ou arrhes 0,5 %/.test(net(sansNature || '')), net(sansNature || ''));
  await toucher(parLibelle('C’est des arrhes'));
  await toucher(parLibelle('Valable 30 jours'));
  const reste = await jusqua(async () => ((await texte()).match(/[\d ]+,\d\d € TTC — reste à payer[^\n]+/) || [])[0], DELAI_ECRITURE + 3000);
  verifier(`l’acompte dit le reste, « avant la retenue de garantie » (« ${reste || '—'} »)`, !!reste && /avant la retenue de garantie/.test(reste));
  await capture('13c-conditions-remplies');
  await toucher(parLibelle('Enregistrer les conditions et revenir au devis'));
  const rangee = await jusqua(async () => {
    const l = net(await page.getByLabel(/^Conditions : /).first().getAttribute('aria-label').catch(() => ''));
    return /Réduction 10 % · Arrhes 0,5 % · Valable 30 jours/.test(l) ? l : null;
  }, DELAI_ECRITURE + 3000);
  /* 2b-4 (cahier T15, DÉCIDÉ) : « Rénovation » ne dit rien du prix du devis
     lui-même, et cette section n'y touche pas — le résumé le dit donc EN
     TÊTE, et c'est juste (le point de « Pour le remettre » le demande aussi).
     Ce qu'on tient : il le dit une fois, en tête, et RIEN de ce que cette
     section a rempli (réduction, nature, validité) n'y est « à choisir ».
     Écrit ici en toutes lettres : la constante des sections 2b-4 est
     déclarée plus bas, et une `const` lue avant sa déclaration lève. */
  const MANQUE_COUT = 'Devis lui-même : gratuit ou payant ? à choisir';
  verifier(`la rangée résume, sans rien qui manque de ce que cette carte vient de remplir — seul le prix du devis lui-même, `
    + `qu’elle ne touche pas, est « à choisir », en tête (« ${rangee || '—'} »)`,
  !!rangee && rangee.startsWith(`Conditions : ${MANQUE_COUT} · Réduction`) && rangee.split(MANQUE_COUT).length === 2
    && !/à choisir/.test(rangee.replace(MANQUE_COUT, '')));
  const pied = await jusqua(async () => /Total TTC · réduction comprise/.test(await texte()), DELAI_ECRITURE + 3000);
  verifier('le pied : « Total TTC · réduction comprise » (une seule mention)', !!pied);
  const ventil = await page.evaluate(() => [...document.querySelectorAll('[aria-label]')].map((e) => e.getAttribute('aria-label'))
    .filter((x) => /^(Total HT avant réduction|Réduction|Arrhes|Reste à payer)/.test(x)));
  verifier('le bas du devis : avant réduction, la réduction (dite sans trait d’union), les arrhes, le reste avant la retenue',
    ventil.some((x) => /^Total HT avant réduction/.test(x)) && ventil.some((x) => /^Réduction 10/.test(x) && !/[-−]/.test(x))
    && ventil.some((x) => /^Arrhes 0,5/.test(net(x))) && ventil.some((x) => /^Reste à payer, avant la retenue de garantie/.test(x)),
  ventil.join(' | '));
  await capture('13d-conditions-bas');
  /* LA GARDE : 150 % refusé par l'écran, puis la barre du bas. */
  await toucher(page.getByLabel(/^Conditions : /).first());
  await viderEtTaper(parLibelle('Réduction, en pour cent'), '150');
  await toucher(page.getByRole('tab', { name: 'Accueil' }));
  const bande = await jusqua(async () => /« Réduction[^»]*» : ce que vous avez écrit n’est pas enregistré/.test(await texte()), DELAI_ECRITURE + 3000);
  verifier('150 % puis la barre du bas : la bande NOMME la réduction, et l’écran ne part PAS', !!bande && await dansLaSaisie());
  await toucher(bouton('Corriger'));
  const champ = await jusqua(async () => (await page.getByLabel('Réduction, en pour cent', { exact: true }).count())
    && page.getByLabel('Réduction, en pour cent', { exact: true }).inputValue(), 3000);
  verifier(`« Corriger » ROUVRE la carte, le texte tapé est revenu (« ${champ || '—'} »), avec sa phrase`,
    champ === '150' && /Un pourcentage ne dépasse pas 100 %\./.test(await texte()));
  /* On remet le devis comme on l'a trouvé : sans réduction ni acompte.
     LE PIÈGE DE `react-native-web` (en tête de ce fichier), QUE CE GESTE
     PROVOQUAIT : la réduction refusée, la place de la ligne du haut est
     réservée ; vidée, la réduction n'est plus refusée et la place se REND —
     au geste, sous la carte « Conditions » (relecture 6 : la règle sans
     mémoire). La saisie, sous la carte, rapetisse AU-DESSUS de ce qu'elle
     montre : Chrome la fait défiler d'autant pour garder sa vue (l'« ancrage »
     du défilement), et `on-drag` reprenait aussitôt le focus du champ qu'on
     venait de toucher. La liste ne ferme plus le clavier tant qu'une carte la
     couvre (`glisserFermeLeClavier`, SaisieDevisScreen.js) : le champ de
     l'acompte GARDE la main, et aucun `blur()` ne part — vérifié à chaque
     passage, sans condition. */
  await viderEtTaper(parLibelle('Réduction, en pour cent'), '');
  await page.evaluate(() => { window.__opusBlurs = []; });
  await toucher(acomptePct());
  await attendre(400);
  const actifAcompte = await page.evaluate(() => /en pour cent$/.test((document.activeElement && document.activeElement.getAttribute('aria-label')) || '')
    && !/^Réduction/.test(document.activeElement.getAttribute('aria-label')));
  const blursAcompte = await page.evaluate(() => window.__opusBlurs.slice());
  verifier('la réduction vidée (la place se rend sous la carte), le champ de l’acompte GARDE la main — aucun `blur()` de `react-native-web`',
    actifAcompte && blursAcompte.every((x) => !x.rnw && /^Réduction/.test(x.qui)), JSON.stringify(blursAcompte));
  await viderEtTaper(acomptePct(), '');
  await toucher(parLibelle('Enregistrer les conditions et revenir au devis'));
  const vide = await jusqua(async () => !/Réduction|Arrhes/.test(net(await page.getByLabel(/^Conditions : /).first().getAttribute('aria-label').catch(() => 'x'))), DELAI_ECRITURE + 3000);
  verifier('vidés, la réduction et l’acompte quittent le résumé', !!vide);
});

await section('Une écriture qui ne revient pas : « Non enregistrée — Réessayer »', async () => {
  await ouvrirRangee('Pose d’un meuble vasque');
  await page.evaluate(() => { window.__opusSuspendreEcritures = true; });
  await viderEtTaper(parLibelle('Quantité'), '2');
  await toucher(parLibelle('Prix unitaire HT'));
  await fermerCarte();
  ligneDe('Pose d’un meuble vasque').quantiteMilliemes = 2000;
  verifier('« enregistrement… » se voit', !!(await jusqua(async () => (await texteLu()).includes('enregistrement…'), 3000)));
  /* L'APPUI SUR LA BARRE DU BAS SE VOIT TOUT DE SUITE (relecture « écran »
     des étapes 4 à 7, B4) : la file écrit encore, donc la bande « Enregistrement
     avant de partir… » paraît au moment de l'appui — avant, l'écran restait
     identique jusqu'à huit secondes. « Rester » y reste. */
  const t0 = Date.now();
  await toucher(page.getByRole('tab', { name: 'Accueil' }));
  const attente = await jusqua(async () => (await texte()).includes('Enregistrement avant de partir'), 1500, 50);
  const delaiBande = Date.now() - t0;
  verifier(`la bande « Enregistrement avant de partir… » paraît dès l’appui (${delaiBande} ms, appui compris)`, !!attente && delaiBande < 1500);
  await jugerCibles('La bande d’attente', (c) => c.libelle === 'Rester');
  await toucher(bouton('Rester'));
  verifier('« Rester » : on reste, et la bande s’en va', (await dansLaSaisie()) && !(await texte()).includes('Enregistrement avant de partir'));
  /* Mesuré : DEUX délais, pas un. La carte fermée pendant l'envoi relit la
     ligne et la remet dans la file ; quand le premier envoi est abandonné,
     la file envoie cette dernière version — qui ne revient pas non plus. */
  const debut = Date.now();
  const echec = await jusqua(async () => (await page.getByLabel('Ligne non enregistrée. Réessayer', { exact: true }).count()) >= 1, 2 * DELAI_ECRITURE + 5000);
  const duree = Math.round((Date.now() - debut) / 100) / 10;
  verifier(`« Non enregistrée — Réessayer », après ${duree} s (la file abandonne au bout de ${DELAI_ECRITURE / 1000} s par envoi)`, !!echec);
  noter('délai mesuré avant « Non enregistrée »', `${duree} s`);
  const b = await parLibelle('Ligne non enregistrée. Réessayer').boundingBox();
  verifier(`…un vrai bouton de 44 points (${b && Math.round(b.width)} × ${b && Math.round(b.height)})`, !!b && b.height >= TOUCHE - 0.5 && b.width >= TOUCHE - 0.5);
  const phrase = ((await texte()).match(/Non enregistrée — Réessayer\n([^\n]+)/) || [])[1];
  noter('la phrase sous le bouton', phrase || '(aucune)');
  verifier('…avec une phrase en français qui dit quoi faire', !!phrase && !/[Ee]rror|undefined|null|AbortError/.test(phrase));
  const p = await pied();
  const avantEchec = totauxDevis(modele.map((l) => (l.designation === 'Pose d’un meuble vasque' ? { ...l, quantiteMilliemes: 1000 } : l))).ttc;
  verifier(`le pied le dit, et garde la dernière valeur SÛRE (« ${p.texte} » ; ${euros(avantEchec)} attendus)`, /1 ligne non enregistrée/.test(p.texte) && p.centimes === avantEchec);
  const pasCompteEchec = await jusqua(async () => net((await page.locator('[aria-label^="Pour le remettre"]').first()
    .getAttribute('aria-label', { timeout: 3000 }).catch(() => '')) || '').includes(PAS_COMPTE_1), 4000);
  verifier('…et la ligne « Pour le remettre » dit que cette ligne n’est pas comptée (le compte du pied, pas un second)', !!pasCompteEchec);
  await capture('14-non-enregistree');
  await page.evaluate(() => { window.__opusSuspendreEcritures = false; });
  await toucher(parLibelle('Ligne non enregistrée. Réessayer'));
  verifier(`« Réessayer » : la ligne part, et le pied passe à ${euros(totaux().ttc)}`, !!(await piedVaut(totaux().ttc, 8000)), `lu : ${(await pied()).texte}`);
  verifier('…et plus rien n’est « non enregistré »', !/[Nn]on enregistrée/.test(await texte()));
});

await section('La garde de sortie : une carte incomplète, puis la barre du bas', async () => {
  await ouvrirRangee('Pose d’un meuble vasque');
  await toucher(parLibelle(SUIVANT));
  await taper('Plinthes carrelées');
  await toucher(page.getByRole('tab', { name: 'Accueil' }));
  const bande = await jusqua(async () => /n’est pas complète|ne sont pas complètes/.test(await texte()), DELAI_ECRITURE + 3000);
  verifier('la bande de la garde apparaît', !!bande);
  verifier('…et l’écran ne part PAS', await dansLaSaisie());
  await jugerCibles('La bande de la garde', (c) => /^(La compléter|L’abandonner)$/.test(c.libelle));
  await capture('15-garde');
  await toucher(bouton('La compléter'));
  verifier('« La compléter » rouvre la carte', await carteOuverte());
  const v = await parLibelle('Désignation de la ligne').inputValue();
  verifier(`…avec ce qui était tapé (« ${v} »)`, v === 'Plinthes carrelées');
  await toucher(parLibelle('Retirer cette ligne'));
  await toucher(parLibelle('Confirmer : retirer cette ligne'));
  verifier('retirée, la ligne incomplète ne retient plus personne', !(await carteOuverte()) && !/Incomplète/.test(await texte()));
});

await section('L’en-tête refusé : un code postal de quatre chiffres, puis la barre du bas', async () => {
  /* La garde partait sans un mot : refusé par l'écran, le champ n'avait rien
     envoyé, et « tout est en base » était faux (relecture « données » des
     étapes 4 à 7, I1). */
  const cp = parLibelle('Code postal du lieu des travaux');
  const avant = await cp.inputValue();
  await viderEtTaper(cp, '1310');
  await toucher(parLibelle('Objet du devis'));
  verifier('le code postal est refusé SOUS le champ', /Un code postal fait cinq chiffres/.test(await texte()));
  await toucher(page.getByRole('tab', { name: 'Accueil' }));
  const bande = await jusqua(async () => /« Code postal » : ce que vous avez écrit n’est pas enregistré/.test(await texte()), DELAI_ECRITURE + 3000);
  verifier('la barre du bas : la bande NOMME le champ refusé, et l’écran ne part PAS', !!bande && await dansLaSaisie());
  await jugerCibles('La bande de l’en-tête refusé', (c) => /^(Corriger|Quitter sans l’enregistrer)$/.test(c.libelle));
  await capture('15a-entete-refuse');
  await toucher(bouton('Corriger'));
  verifier('« Corriger » : on reste, la bande s’en va, la phrase reste sous le champ',
    (await dansLaSaisie()) && !/ce que vous avez écrit n’est pas enregistré/.test(await texte()) && /Un code postal fait cinq chiffres/.test(await texte()));
  await viderEtTaper(cp, avant);
  await toucher(parLibelle('Objet du devis'));
  verifier(`rétabli (« ${avant} »), la phrase s’en va`, !/Un code postal fait cinq chiffres/.test(await texte()));
});

await section('À 320 points de large : aucun défilement horizontal', async () => {
  await page.setViewportSize({ width: 320, height: 700 });
  await attendre(900);
  /* Ce qui DÉPASSE l'écran sans être rogné par un parent (un décor rogné,
     les bandes de chantier, ne se voit pas), et les défileurs horizontaux. */
  const deborde = () => page.evaluate(() => {
    const vw = window.innerWidth;
    const trop = [...document.querySelectorAll('div,input,textarea,button')].filter((e) => {
      const b = e.getBoundingClientRect();
      if (b.width === 0 || b.right <= vw + 1) return false;
      let p = e.parentElement;
      while (p) {
        if (getComputedStyle(p).overflowX !== 'visible' && p.getBoundingClientRect().right <= vw + 1) return false;
        p = p.parentElement;
      }
      return true;
    }).map((e) => `${(e.getAttribute('aria-label') || e.innerText || e.tagName).slice(0, 40)} → ${Math.round(e.getBoundingClientRect().right)}`);
    const defileurs = [...document.querySelectorAll('div')].filter((e) => /(auto|scroll)/.test(getComputedStyle(e).overflowX)
      && e.scrollWidth > e.clientWidth + 1 && e.getBoundingClientRect().width > 0).length;
    return { page: document.documentElement.scrollWidth, trop: trop.slice(0, 5), defileurs };
  });
  const liste = await deborde();
  verifier(`la liste du devis : ${liste.page} de large, rien ne dépasse, ${liste.defileurs} défileur horizontal`,
    liste.page <= 320 && liste.trop.length === 0 && liste.defileurs === 0, liste.trop.join(' | '));
  await capture('16-liste-320');
  await ouvrirRangee('Pose de faïence murale');
  const carte = await deborde();
  verifier(`la carte : ${carte.page} de large, rien ne dépasse, ${carte.defileurs} défileur horizontal`,
    carte.page <= 320 && carte.trop.length === 0 && carte.defileurs === 0, carte.trop.join(' | '));
  const rangs = await page.evaluate((noms) => new Set(noms.map((nom) => {
    const e = document.querySelector(`[aria-label="${nom}"]`);
    return e ? Math.round(e.getBoundingClientRect().y) : null;
  })).size, UNITES.map((u) => u.nom));
  noter('rangées des sept unités à 320 de large', rangs);
  /* « 99 999 999,99 » tient-il dans le champ du prix ? On le tape, on
     mesure, et on remet le prix d'avant — sans quitter le champ. */
  const champ = parLibelle('Taux horaire (HT)');
  const avant = await champ.inputValue();
  await viderEtTaper(champ, '99999999,99');
  const tient = await champ.evaluate((e) => ({ l: Math.round(e.clientWidth), contenu: e.scrollWidth }));
  verifier(`à 320 de large, « 99999999,99 » tient dans le champ du prix (${tient.contenu} pour ${tient.l} points)`, tient.contenu <= tient.l + 1);
  await page.keyboard.press('Control+A');
  await page.keyboard.press('Backspace');
  await taper(avant);
  await capture('17-carte-320');
  await fermerCarte();
  verifier(`le prix remis, le pied reste ${euros(totaux().ttc)}`, !!(await piedVaut(totaux().ttc)));
});

await section('À 375 × 667 (iPhone SE) : le chrome fixe', async () => {
  await page.setViewportSize({ width: 375, height: 667 });
  await attendre(900);
  const c = await page.evaluate(() => {
    const vw = window.innerWidth;
    const retour = document.querySelector('[aria-label="Revenir en arrière"]');
    let haut = retour;
    while (haut && haut.parentElement) { const b = haut.getBoundingClientRect(); if (b.width >= vw - 1 && b.height <= 120) break; haut = haut.parentElement; }
    const h = (e) => (e ? Math.round(e.getBoundingClientRect().height) : 0);
    return {
      haut: retour ? h(haut) : 0, bas: h(document.querySelector('[role="tablist"]')),
      pied: h(document.querySelector('[role="region"]')), demo: h(document.querySelector('[role="alert"]')),
    };
  });
  const somme = c.haut + c.bas + c.pied;
  /* Les trois doivent EXISTER : une somme de zéros passerait au vert sans
     rien mesurer. */
  verifier(`barre du haut ${c.haut} + barre du bas ${c.bas} + pied ${c.pied} = ${somme} points (202 au plus)`,
    c.haut > 0 && c.bas > 0 && c.pied > 0 && somme <= 202);
  noter('bande de démonstration, en plus (absente hors démonstration)', `${c.demo} points`);
  noter('hauteur visible de la liste à 375 × 667', `${(await defileur()).h} points`);
  await capture('18-se-375x667');
  await page.setViewportSize({ width: 390, height: 844 });
  await attendre(600);
});

/* ======================================================================== */
/*  LA BASE DE POSTES (lot P, cahier §7.3) — AVANT « Le régime de TVA » :   */
/*  il redéclare le régime, et toute référence deviendrait « fixée avant la */
/*  déclaration » (voir l'en-tête). Chaque section s'ouvre par sa           */
/*  PRÉCONDITION.                                                           */
/* ======================================================================== */

await section('« Sol du séjour », la chape à 52 € : la référence au-dessus du prix, l’écart dessous (lot P)', async () => {
  await ouvrirSejour();
  exiger(await sejourEstLa(), 'les six lignes de « Sol du séjour » sont là');
  const base = await postesEnBase();
  const chape = postesDeCle(base, { designation: CHAPE, unite: 'm2' });
  exiger(chape.length === 1 && chape[0].prixReferenceCentimes === 4500, 'la chape de la base vaut 45,00 € (le poste de démonstration, intact)');
  await toucher(rangee(CHAPE));
  exiger((await parLibelle('Prix unitaire HT').inputValue()) === '52', 'la chape de « Sol du séjour » est à 52 €');
  const ref = await phraseDeLaCarte('Votre prix de référence');
  const ecart = await phraseDeLaCarte('Vous mettez');
  const champ = await parLibelle('Prix unitaire HT').boundingBox();
  verifier(`la référence : « ${ref && ref.texte} »`, !!ref && new RegExp(`^Votre prix de référence : 45,00 € / m², fixé le ${FIXE_LE}\\.$`).test(ref.texte));
  verifier(`…AU-DESSUS du champ prix, avant qu’on le tape (bas de la phrase ${ref && Math.round(ref.bas)} ≤ haut du champ ${champ && Math.round(champ.y)})`,
    !!ref && !!champ && ref.bas <= champ.y + 0.5);
  verifier(`l’écart : « ${ecart && ecart.texte} », SOUS le champ (${ecart && Math.round(ecart.y)} ≥ ${champ && Math.round(champ.y + champ.height)})`,
    !!ecart && ecart.texte === 'Vous mettez 52,00 € — c’est voulu ?' && ecart.y >= champ.y + champ.height - 0.5);
  verifier(`les deux phrases en gris, C.muted (${ref && ref.couleur} ; ${ecart && ecart.couleur} ; attendu ${GRIS})`,
    !!ref && !!ecart && ref.couleur === GRIS && ecart.couleur === GRIS);
  verifier(`leurs montants à l’encre du texte, C.ink (${ref && ref.couleurMontant} ; ${ecart && ecart.couleurMontant} ; attendu ${ENCRE})`,
    !!ref && !!ecart && ref.couleurMontant === ENCRE && ecart.couleurMontant === ENCRE);
  verifier(`aucune fenêtre ne s’impose (${await modales()})`, (await modales()) === 0);
  const t = await texte();
  verifier('même phrase que le poste : ni « Ce poste existe déjà », ni la phrase de sortie',
    !t.includes('Ce poste existe déjà') && !t.includes(net(PHRASE_SORTIE)));
  const changer = await parLibelle('Faire de 52,00 € votre prix de référence pour ce poste').boundingBox();
  verifier(`« Changer ma référence », sa réponse sur place : 44 points (${changer && Math.round(changer.width)} × ${changer && Math.round(changer.height)})`,
    !!changer && changer.height >= TOUCHE - 0.5 && changer.width >= TOUCHE - 0.5);
  await jugerMontants('La carte de la chape, avec sa référence et son écart');
  await jugerCibles('La carte de la chape, avec sa référence et son écart', (c) => c.dansCarte);
  await capturerAuxTroisLargeurs('p01-chape-reference-ecart', 'Votre prix de référence');
  /* Le prix remis à 45 : l'écart part, la référence reste. */
  await viderEtTaper(parLibelle('Prix unitaire HT'), '45');
  await toucher(parLibelle('Quantité'));
  await attendre(500);
  const t45 = await texte();
  verifier('prix remis à 45 et champ quitté : l’écart disparaît, la référence reste, « Dans votre base de postes. »',
    !t45.includes('Vous mettez') && t45.includes('Votre prix de référence : 45,00 €') && t45.includes('Dans votre base de postes.'));
  await capture('p01b-chape-sans-ecart-390');
  await viderEtTaper(parLibelle('Prix unitaire HT'), '52');
  await toucher(parLibelle('Quantité'));
  await attendre(500);
  verifier('remis à 52 : la question revient', (await texte()).includes('Vous mettez 52,00 € — c’est voulu ?'));
  await fermerCarte();
});

await section('Q3 a : la liste du devis ne dit RIEN de la référence (lot P)', async () => {
  exiger(await sejourEstLa(), 'les six lignes de « Sol du séjour » sont là');
  await toucher(rangee(CHAPE));
  exiger((await parLibelle('Prix unitaire HT').inputValue()) === '52', 'la chape de « Sol du séjour » est à 52 €');
  await viderEtTaper(parLibelle('Prix unitaire HT'), '70');
  await toucher(parLibelle(SUIVANT));
  verifier('« Poste suivant » ouvre une ligne neuve', (await carteOuverte()) && (await parLibelle('Désignation de la ligne').inputValue()) === '');
  await fermerCarte();
  verifier('la ligne neuve, vierge, ne reste pas', !(await carteOuverte()) && (await page.getByLabel('Ligne incomplète. La compléter', { exact: true }).count()) === 0);
  const rs = await page.locator('button[aria-label$=", ouvrir"]').evaluateAll((es) => es.map((e) => ({ l: e.getAttribute('aria-label'), t: e.innerText })));
  const ch = rs.find((r) => r.l === `${CHAPE}, ouvrir`);
  verifier(`la rangée de la chape dit SON prix et son total (« ${ch && net(ch.t).replace(/\n/g, ' · ')} »)`,
    !!ch && /× 70,00 €/.test(net(ch.t)) && /1 680,00 €/.test(net(ch.t)));
  verifier('…et RIEN de la référence : ni « réf. », ni « référence », ni 45,00 €', !!ch && !/réf|45,00/.test(net(ch.t)));
  verifier(`aucune rangée de la liste ne dit « réf. » ni « référence » (${rs.length} rangées)`, rs.length > 0 && rs.every((r) => !/réf/.test(net(r.t))));
  await capture('p02-liste-sans-reference-390');
  await toucher(rangee(CHAPE));
  await viderEtTaper(parLibelle('Prix unitaire HT'), '52');
  await toucher(parLibelle('Quantité'));
  await fermerCarte();
  const ch2 = (await rangees()).find((r) => r.libelle === CHAPE);
  verifier(`la chape remise à 52 € (total ${ch2 && euros(ch2.total)})`, !!ch2 && ch2.total === 124800);
});

await section('« Depose… » sans accent : la variante reconnue, la référence qui NOMME le poste (lot P)', async () => {
  exiger(await sejourEstLa(), 'les six lignes de « Sol du séjour » sont là');
  const base = await postesEnBase();
  const dep = postesDeCle(base, { designation: DEPOSE, unite: 'm2' });
  exiger(dep.length === 1 && dep[0].prixReferenceCentimes === 1800 && dep[0].designation === DEPOSE, 'la dépose de la base vaut 18,00 €, sous sa phrase accentuée');
  await toucher(rangee(ligneSejour('Depose').designation));
  const ref = await phraseDeLaCarte('Votre prix de référence');
  const champ = await parLibelle('Prix unitaire HT').boundingBox();
  verifier(`la référence NOMME le poste : « ${ref && ref.texte} »`,
    !!ref && new RegExp(`^Votre prix de référence pour « ${echapper(DEPOSE)} » : 18,00 € / m², fixé le ${FIXE_LE}\\.$`).test(ref.texte));
  verifier('…au-dessus du champ prix', !!ref && !!champ && ref.bas <= champ.y + 0.5);
  /* LA PHRASE DU POSTE N'EST CITÉE QU'UNE FOIS (relecture « écran »,
     ECRAN9) : la référence la nomme déjà au-dessus du prix, donc le bloc ne
     la recopie pas — « Ce poste existe déjà dans votre base. » puis la
     sortie, dans UN paragraphe, à la police de la référence (pas en gras :
     sur une ligne où l'artisan n'a rien demandé, il se lisait comme un
     avertissement de doublon). Mesuré à 320 × 568, de la référence au
     bouton : 274 points avant, 254 après. */
  const existe = await phraseDeLaCarte('Ce poste existe déjà');
  const ecart = await phraseDeLaCarte('Vous mettez');
  verifier(`le bloc, un seul paragraphe : « ${existe && existe.texte} »`,
    !!existe && existe.texte === `Ce poste existe déjà dans votre base. ${net(PHRASE_SORTIE)}`);
  verifier(`…à la police et à l’encre de la référence, pas en gras (${existe && existe.police} ; ${ref && ref.police})`,
    !!existe && !!ref && existe.police === ref.police && existe.couleur === ref.couleur);
  const citations = ((await texte()).match(new RegExp(`« ${echapper(DEPOSE)} »`, 'g')) || []).length;
  verifier(`…et la phrase du poste citée UNE fois dans la carte (${citations})`, citations === 1);
  verifier(`…puis l’écart : « ${ecart && ecart.texte} »`, !!ecart && ecart.texte === 'Vous mettez 20,00 € — c’est voulu ?');
  verifier('…dans cet ordre, et sous le champ prix', !!existe && !!ecart && !!champ
    && champ.y + champ.height <= existe.y + 0.5 && existe.y < ecart.y);
  const bouton = await page.getByLabel('Faire de 20,00 € votre prix de référence pour ce poste', { exact: true }).boundingBox();
  if (ref && bouton) noter('de la référence au bouton, à cette largeur', `${Math.round(bouton.y + bouton.height - ref.y)} points (${page.viewportSize().width} de large)`);
  verifier('« Changer ma référence » est là, « Ajouter à ma base » ne l’est PAS',
    (await page.getByLabel('Faire de 20,00 € votre prix de référence pour ce poste', { exact: true }).count()) === 1
    && (await page.getByLabel(AJOUTER_BASE, { exact: true }).count()) === 0);
  await capturerAuxTroisLargeurs('p03-depose-variante', 'Ce poste existe déjà');
  await fermerCarte();
});

await section('Les propositions d’une ligne neuve, à 320 points : une par phrase, trois au plus (lot P)', async () => {
  exiger(await sejourEstLa(), 'les six lignes de « Sol du séjour » sont là');
  const base = await postesEnBase();
  exiger(postesDeCle(base, { designation: SEUIL, unite: 'u' }).length === 0, 'aucun poste « Seuil de porte… » dans la base');
  exiger(postesDeCle(base, { designation: 'Pose de faïence murale', unite: 'h' }).some((p) => p.prixReferenceCentimes == null)
    && postesDeCle(base, { designation: posteDemo('Faïence murale').designation, unite: 'forfait' }).length === 1,
    'la faïence à l’heure sans prix de référence, et la faïence au forfait, sont dans la base');
  await page.setViewportSize({ width: 320, height: 568 });
  await attendre(700);
  await toucher(parLibelle('Ajouter un poste chiffré'));
  verifier('une ligne neuve est ouverte', await carteOuverte());

  /* « seuils » : deux orthographes, UNE rangée, titrée par la plus récente. */
  let ps = await taperDesignation('seuils');
  verifier(`« seuils » : UNE rangée (${ps.length}), titrée « ${ps[0] && ps[0].titre} »`, ps.length === 1 && ps[0].titre === SEUIL);
  verifier(`…détail « ${ps[0] && ps[0].detail} »`, !!ps[0] && ps[0].detail === '25,00 € / u · aussi 23,00 €');
  const libelleSeuil = `${PREFIXE}${SEUIL}, par unité, au prix de 25,00 €, déjà écrit dans Sol du séjour ; aussi écrit à 23,00 €`;
  verifier(`…libellé parlé « ${ps[0] && ps[0].libelle} » — le prix recopié d’abord`,
    !!ps[0] && ps[0].libelle === libelleSeuil && ps[0].libelle.indexOf('25,00') < ps[0].libelle.indexOf('23,00'));
  jugerPropositions('« seuils »', ps);
  await capture('p04a-seuils-320');
  await toucherProposition(0);
  verifier(`un appui recopie 25 et la phrase (« ${await parLibelle('Prix unitaire HT').inputValue()} »)`,
    (await parLibelle('Prix unitaire HT').inputValue()) === '25' && (await parLibelle('Désignation de la ligne').inputValue()) === SEUIL);

  /* « gravats » : la règle de la phrase la plus RÉCENTE, sous les yeux. */
  ps = await taperDesignation('gravats');
  verifier(`« gravats » : UNE rangée, titrée par la plus récente (« ${ps[0] && ps[0].titre} »)`,
    ps.length === 1 && ps[0].titre === ligneSejour('evacuation').designation);
  verifier(`…détail « ${ps[0] && ps[0].detail} »`, !!ps[0] && ps[0].detail === '180,00 € / forfait · aussi 150,00 €');
  jugerPropositions('« gravats »', ps);

  /* « faience » : la base au forfait, puis la faïence sans référence, qui
     porte son dernier prix — et un appui le RECOPIE, par-dessus un prix
     déjà tapé (25, celui du seuil). */
  exiger((await parLibelle('Prix unitaire HT').inputValue()) === '25', 'un prix est déjà tapé dans la ligne (25)');
  ps = await taperDesignation('faience');
  verifier(`« faience » : deux rangées, la base au forfait d’abord (${ps.map((p) => p.titre).join(' | ')})`,
    ps.length === 2 && ps[0].titre === posteDemo('Faïence murale').designation && ps[1].titre === 'Pose de faïence murale');
  verifier(`…« ${ps[0] && ps[0].detail} », puis « ${ps[1] && ps[1].detail} »`,
    ps.length === 2 && new RegExp(`^900,00 € / forfait · réf\\. du ${FIXE_LE}$`).test(ps[0].detail)
    && ps[1].detail === 'sans réf. · dernier : 45,00 € / h');
  jugerPropositions('« faience »', ps);
  await capture('p04b-faience-320');
  await toucherProposition(1);
  verifier(`un appui sur « Pose de faïence murale » remplace le prix tapé par 45 (« ${await parLibelle('Taux horaire (HT)').inputValue().catch(() => '?')} »)`,
    (await parLibelle('Taux horaire (HT)').inputValue().catch(() => '')) === '45');
  verifier('…et recopie l’heure et la main-d’œuvre', (await parLibelle('heure').getAttribute('aria-selected')) === 'true'
    && (await page.getByRole('switch', { name: /^Main-d’œuvre/ }).getAttribute('aria-checked')) === 'true');

  /* « Pos » : exactement les trois « Pose », jamais « Dépose » en tête. */
  ps = await taperDesignation('Pos');
  verifier(`« Pos » : exactement TROIS, les trois « Pose » (${ps.map((p) => p.titre).join(' | ')})`,
    ps.length === 3 && ps.every((p) => p.titre.startsWith('Pose')));
  jugerPropositions('« Pos »', ps);
  await capture('p04c-pos-320');

  /* « Dalles », « beton » : la réponse du propriétaire du 23/10 — un s, un
     accent, et le poste se retrouve. */
  for (const q of ['Dalles', 'beton']) {
    ps = await taperDesignation(q);
    verifier(`« ${q} » propose la dalle de la base (${ps.map((p) => p.titre).join(' | ') || 'rien'})`, ps.some((p) => p.titre === DALLE && /de votre base/.test(p.libelle)));
    jugerPropositions(`« ${q} »`, ps);
  }
  /* « chape », à 320 cette fois : la propriété de la rangée vaut à la plus
     petite largeur, pas seulement à 390 (« La deuxième chape »). */
  ps = await taperDesignation('chape');
  verifier(`« chape », à 320 : les deux mêmes propositions, la base d’abord (${ps.map((p) => p.detail).join(' | ')})`,
    ps.length === 2 && /de votre base, prix de référence 45,00 €/.test(ps[0].libelle) && /fourniture non comprise/.test(ps[1].libelle));
  jugerPropositions('« chape »', ps);
  await capture('p04d-chape-320');
  noter('un poste SANS référence et SANS dernier prix laisse le prix tapé en place (T10)',
    'la démonstration n’en a pas — c’est le cas 16 de verifier-postes, sous node');
  /* « Les », « Sas », « Vos » : rien — un mot court ne trouve que ce qui le
     CONTIENT, comme au lot 1. 2c-3b-4b (étape F), CHANGÉ EN LE DISANT :
     « Aux » est remplacé par « Vos » — depuis 4a, la démonstration a une
     ligne « Reprise d’enduit de façade à la chaux », que « Aux » trouve à
     bon droit (« chaux » le CONTIENT) : la règle n'a pas changé, c'est le
     mot choisi qui ne la jugeait plus. Aucune désignation de la
     démonstration ne contient « vos ». */
  for (const q of ['Les', 'Sas', 'Vos']) {
    ps = await taperDesignation(q);
    verifier(`« ${q} » : AUCUNE proposition (${ps.length})`, ps.length === 0, ps.map((p) => p.titre).join(' | '));
  }
  await retirerLaLigneOuverte();
  verifier('la ligne d’essai retirée', !(await carteOuverte()) && (await page.getByLabel('Ligne incomplète. La compléter', { exact: true }).count()) === 0);
  await page.setViewportSize({ width: 390, height: 844 });
  await attendre(600);
});

await section('Une ligne SANS PRIX ne vide pas la proposition de son groupe (lot P, CE3-2)', async () => {
  exiger(await sejourEstLa(), 'les six lignes de « Sol du séjour » sont là');
  exiger(postesDeCle(await postesEnBase(), { designation: SEUIL, unite: 'u' }).length === 0, 'aucun poste « Seuil de porte… » dans la base');
  await toucher(parLibelle('Ajouter un poste chiffré'));
  await taper(SEUIL);
  await toucher(parLibelle('unité'));
  await fermerCarte();
  verifier('une ligne « Seuil de porte… » sans prix est dans le devis, incomplète',
    (await page.locator(`button[aria-label="${SEUIL}, ouvrir"]`).count()) === 2
    && (await page.getByLabel('Ligne incomplète. La compléter', { exact: true }).count()) === 1);
  await toucher(parLibelle('Ajouter un poste chiffré'));
  const ps = await taperDesignation('seuils');
  verifier(`« seuils » : UNE rangée, titrée par cette phrase (« ${ps[0] && ps[0].titre} »)`, ps.length === 1 && ps[0].titre === SEUIL);
  verifier(`…qui porte le prix écrit, pas un vide (« ${ps[0] && ps[0].detail} »)`, !!ps[0] && /^25,00 € \/ u/.test(ps[0].detail));
  await toucherProposition(0);
  verifier(`un appui recopie 25 (« ${await parLibelle('Prix unitaire HT').inputValue()} »)`, (await parLibelle('Prix unitaire HT').inputValue()) === '25');
  await retirerLaLigneOuverte();
  await toucher(parLibelle('Ligne incomplète. La compléter'));
  verifier('« La compléter » rouvre la ligne sans prix', (await parLibelle('Désignation de la ligne').inputValue()) === SEUIL
    && (await parLibelle('Prix unitaire HT').inputValue()) === '');
  await retirerLaLigneOuverte();
  verifier('les deux lignes d’essai retirées, en deux appuis chacune', !(await carteOuverte())
    && (await page.getByLabel('Ligne incomplète. La compléter', { exact: true }).count()) === 0 && await sejourEstLa());
});

await section('Une ligne neuve « chapes seches avant carrelage colle » : ce poste existe déjà (lot P)', async () => {
  const chape = postesDeCle(await postesEnBase(), { designation: CHAPE, unite: 'm2' });
  exiger(chape.length === 1 && chape[0].designation === CHAPE && chape[0].prixReferenceCentimes === 4500, 'la chape de la base vaut 45,00 €, sous sa phrase');
  await toucher(parLibelle('Ajouter un poste chiffré'));
  await taper('chapes seches avant carrelage colle');
  await toucher(parLibelle('mètre carré'));
  await attendre(500);
  const existe = await phraseDeLaCarte('Ce poste existe déjà');
  const ref = await phraseDeLaCarte('Votre prix de référence');
  const champ = await parLibelle('Prix unitaire HT').boundingBox();
  verifier('pas d’« Ajouter à ma base »', (await page.getByLabel(AJOUTER_BASE, { exact: true }).count()) === 0);
  /* La référence nomme le poste au-dessus : le bloc ne recopie pas sa
     phrase (ECRAN9), et la sortie suit dans le même paragraphe. */
  verifier(`« ${existe && existe.texte} » — sans recopier la phrase du poste`,
    !!existe && existe.texte === `Ce poste existe déjà dans votre base. ${net(PHRASE_SORTIE)}`);
  const citations = ((await texte()).match(new RegExp(`« ${echapper(CHAPE)} »`, 'g')) || []).length;
  verifier(`la phrase du poste citée UNE fois dans la carte (${citations})`, citations === 1);
  verifier(`la référence, au-dessus du prix, NOMME le poste : « ${ref && ref.texte} »`,
    !!ref && !!champ && ref.bas <= champ.y + 0.5
    && new RegExp(`^Votre prix de référence pour « ${echapper(CHAPE)} » : 45,00 € / m², fixé le ${FIXE_LE}\\.$`).test(ref.texte));
  await capture('p05-variante-ligne-neuve-390');
  await retirerLaLigneOuverte();
  verifier('la ligne d’essai retirée', !(await carteOuverte()));
});

await section('La chape « fourniture non comprise » → « Ajouter à ma base » : une seule ligne de poste proche (lot P)', async () => {
  exiger(await sejourEstLa(), 'les six lignes de « Sol du séjour » sont là');
  const base = await postesEnBase();
  exiger(postesDeCle(base, { designation: CHAPE, unite: 'm2' }).some((p) => p.prixReferenceCentimes === 4500)
    && postesDeCle(base, { designation: CHAPE, unite: 'm2', fournitureNonComprise: true }).length === 0,
    'la chape avec la fourniture vaut 45,00 €, la chape sans la fourniture n’est pas dans la base');
  await toucher(rangee(CHAPE, 1));
  exiger((await parLibelle('Prix unitaire HT').inputValue()) === '38', 'la seconde chape est celle à 38 €, fourniture non comprise');
  await remettreModalesMax();
  await toucher(parLibelle(AJOUTER_BASE));
  await attendreModales(1);
  const tf = await texteDeLaFeuille();
  const proche = `Déjà dans votre base, avec la fourniture : « ${CHAPE} » (45,00 € / m²).`;
  verifier(`la feuille montre UNE ligne : « ${proche} »`, tf.includes(proche) && (tf.match(/Déjà dans votre base/g) || []).length === 1, tf.slice(0, 400));
  verifier(`…le prix proposé est celui de la ligne (« ${await champPrixDeLaFeuille().inputValue()} »)`, (await champPrixDeLaFeuille().inputValue()) === '38');
  await jugerCibles('La feuille d’ajout', (c) => c.dansModale);
  await capturerAuxTroisLargeurs('p06-feuille-ajout-proche');
  const croix = await croixDeLaFeuille().boundingBox();
  noter('la croix de la feuille, par sa boîte (exception nommée)', croix ? `${Math.round(croix.width)} × ${Math.round(croix.height)}` : '?');
  await toucher(croixDeLaFeuille());
  verifier('la croix ferme la feuille sans rien ajouter ; la carte est toujours ouverte', (await modales()) === 0 && await carteOuverte()
    && postesDeCle(await postesEnBase(), { designation: CHAPE, unite: 'm2', fournitureNonComprise: true }).length === 0);
  verifier(`une seule fenêtre à la fois (au plus ${await modalesMax()})`, (await modalesMax()) <= 1);
  await fermerCarte();
});

/** LA COURSE « CE POSTE EXISTE DÉJÀ » (CE3-6, CE3-8) — deux ajouts du même
 *  poste qui se croisent : le premier part depuis « Seuil… » (25 €), sa
 *  feuille fermée par le voile PENDANT l'envoi ; la carte de « Seuils… »
 *  (23 €) dit encore « Ajouter à ma base », puisque le premier n'est pas
 *  arrivé ; on y porte `prix`, on valide. La feuille passe d'elle-même à
 *  « Ce poste existe déjà ». La pause de la base est de 7 s, toujours sous
 *  le délai de 8 s. Le cahier dit 5 s ; 7 s laisse plus de marge : la
 *  seconde ligne s'ouvre environ 2,4 s après le premier envoi (mesuré), et
 *  il faut encore ouvrir sa feuille, y taper le prix et valider avant que
 *  le premier ajout n'arrive. Si la course n'a pas lieu, la section le DIT
 *  et s'arrête, au lieu de mesurer autre chose. */
const PAUSE_COURSE = 7000;
const courseExisteDeja = async (prix) => {
  exiger(await sejourEstLa(), 'les six lignes de « Sol du séjour » sont là');
  exiger(postesDeCle(await postesEnBase(), { designation: SEUIL, unite: 'u' }).length === 0, 'aucun poste « Seuil de porte… » dans la base');
  await remettreModalesMax();
  await oublierAnnonces();
  await page.evaluate((ms) => { window.__opusPausePostes = ms; }, PAUSE_COURSE);
  await toucher(rangee(SEUIL));
  await toucher(parLibelle(AJOUTER_BASE));
  await attendreModales(1);
  verifier(`le premier ajout : « Seuil… » propose 25 (« ${await champPrixDeLaFeuille().inputValue()} »)`, (await champPrixDeLaFeuille().inputValue()) === '25');
  const t0 = Date.now();
  await toucher(boutonDeLaFeuille('Ajouter à ma base'));
  verifier('…« Enregistrement… » pendant l’envoi', (await boutonDeLaFeuille('Enregistrement…').count()) === 1);
  await toucherLeVoile();
  verifier('…la feuille fermée par le VOILE pendant l’envoi', (await modales()) === 0);
  await fermerCarte();
  await toucher(rangee(SEUILS));
  const encore = (await page.getByLabel(AJOUTER_BASE, { exact: true }).count()) === 1;
  verifier(`la carte de « Seuils… » dit ENCORE « Ajouter à ma base » (${Date.now() - t0} ms après le premier envoi)`, encore);
  if (!encore) throw new Error('le premier ajout est arrivé avant la seconde ligne : la course n’a pas eu lieu');
  await toucher(parLibelle(AJOUTER_BASE));
  await attendreModales(1);
  await viderEtTaper(champPrixDeLaFeuille(), String(prix));
  await toucher(boutonDeLaFeuille('Ajouter à ma base'));
  const existe = await jusqua(async () => (await texteDeLaFeuille()).includes(`Le poste : « ${SEUIL} »`), 15000, 150);
  verifier(`la feuille passe d’ELLE-MÊME à « Ce poste existe déjà » (${Date.now() - t0} ms après le premier envoi)`, !!existe);
  const tf = await verifierLaFeuilleExisteDeja();
  return { t0, tf };
};
/** CE QUE MONTRE LA FEUILLE « CE POSTE EXISTE DÉJÀ » (CE3-8, et la relecture
 *  « écran » : ECRAN8, ECRAN10) — son titre, dit UNE fois ; le poste, son
 *  unité dite en mots (« À l’unité », jamais « Unité : unité » — TEXTES16) ; et la
 *  DÉCISION (le prix, les boutons) AVANT les explications (votre ligne, ce
 *  qu'Opus reconnaît, la sortie) : à 320 × 568 elles poussaient « Fermer »
 *  sous le pli. */
const verifierLaFeuilleExisteDeja = async () => {
  const tf = await texteDeLaFeuille();
  verifier('…elle montre le poste, son unité en mots, la ligne, l’explication et la sortie',
    tf.startsWith('Ce poste existe déjà') && tf.includes(`Le poste : « ${SEUIL} »`) && tf.includes('À l’unité')
    && !tf.includes('Unité :')
    && tf.includes(`Votre ligne : « ${SEUILS} »`)
    && tf.includes('Opus la reconnaît comme la phrase de ce poste : majuscules, accents, espaces, ponctuation et pluriel mis à part.')
    && tf.includes(net(PHRASE_SORTIE)), tf.slice(0, 500));
  verifier('…son titre n’est pas redit à la ligne suivante (« Ce poste existe déjà dans votre base. » n’y est plus)',
    (tf.match(/Ce poste existe déjà/g) || []).length === 1);
  const ordre = await page.evaluate(() => {
    const m = [...document.querySelectorAll('[aria-modal="true"]')].pop();
    if (!m) return null;
    const haut = (debut) => {
      const e = [...m.querySelectorAll('div[dir="auto"]')].find((x) => (x.innerText || '').trim().startsWith(debut));
      return e ? e.getBoundingClientRect().top : null;
    };
    const fermer = [...m.querySelectorAll('button')].filter((b) => (b.innerText || '').trim() === 'Fermer').pop();
    return { fermer: fermer ? fermer.getBoundingClientRect().top : null, ligne: haut('Votre ligne'), sortie: haut('Ce n’est pas le même travail') };
  });
  verifier(`…la décision avant les explications : « Fermer » (${ordre && Math.round(ordre.fermer)}) au-dessus de « Votre ligne » (${ordre && Math.round(ordre.ligne)}) et de la sortie (${ordre && Math.round(ordre.sortie)})`,
    !!ordre && ordre.fermer != null && ordre.ligne != null && ordre.sortie != null && ordre.fermer < ordre.ligne && ordre.ligne < ordre.sortie);
  verifier('…et aucun bouton pour créer un second poste ni remplacer sa phrase',
    (await boutonDeLaFeuille('Ajouter à ma base').count()) === 0 && !/Remplacer|second poste/.test(tf));
  return tf;
};
/** OÙ TOMBE LA DÉCISION DE LA FEUILLE : le champ du prix, « Changer ma
 *  référence », « Fermer » — et la LIMITE de ce qu'on voit sans défiler :
 *  le bas de l'écran, ou celui de la zone qui défile s'il est plus haut
 *  (un bouton coupé par elle n'est pas atteignable). */
const decisionDeLaFeuille = () => page.evaluate(() => {
  const m = [...document.querySelectorAll('[aria-modal="true"]')].pop();
  if (!m) return null;
  const bouton = (t) => [...m.querySelectorAll('button')].filter((b) => (b.innerText || '').trim() === t).pop();
  const champ = m.querySelector('input[aria-label^="Prix de référence"]');
  const elements = [['champ', champ], ['Changer ma référence', bouton('Changer ma référence')], ['Fermer', bouton('Fermer')]]
    .filter(([, e]) => !!e).map(([nom, e]) => {
      const b = e.getBoundingClientRect();
      return { nom, haut: b.top, bas: b.bottom };
    });
  let limite = window.innerHeight;
  for (let e = champ && champ.parentElement; e && e !== document.body; e = e.parentElement) {
    const o = getComputedStyle(e).overflowY;
    if (o === 'auto' || o === 'scroll' || o === 'hidden') limite = Math.min(limite, e.getBoundingClientRect().bottom);
  }
  return { elements, limite };
});
/** La file des postes vidée : la pause remise, puis une lecture — elle passe
 *  APRÈS le second ajout (son refus 23505) et la relecture qu'il déclenche. */
const viderLaFileDesPostes = async () => {
  await page.evaluate(() => { window.__opusPausePostes = null; });
  return postesEnBase();
};

await section('« Ce poste existe déjà » : la course, le prix porté égal à la référence (25 €) — « Fermer » seul (lot P)', async () => {
  const { tf } = await courseExisteDeja(25);
  verifier('« Il a déjà ce prix de référence : 25,00 € / u, fixé le … »', new RegExp(`Il a déjà ce prix de référence : 25,00 € / u, fixé le ${FIXE_LE}\\.`).test(tf), tf.slice(0, 500));
  verifier('…et le SEUL bouton « Fermer » : ni champ, ni « Changer ma référence »',
    (await boutonDeLaFeuille('Fermer').count()) === 1 && (await boutonDeLaFeuille('Changer ma référence').count()) === 0
    && (await champPrixDeLaFeuille().count()) === 0);
  await capture('p07a-existe-deja-meme-prix-390');
  const apres = await viderLaFileDesPostes();
  const seuils = postesDeCle(apres, { designation: SEUIL, unite: 'u' });
  verifier(`UN seul poste de cette clé dans la base de démonstration (${seuils.length}), à 25,00 €, sous la phrase du PREMIER ajout`,
    seuils.length === 1 && seuils[0].prixReferenceCentimes === 2500 && seuils[0].designation === SEUIL);
  verifier(`le premier ajout, fermé pendant l’envoi, a quand même été ANNONCÉ (« ${(await annonces()).join(' | ')} »)`,
    (await annonces()).includes('Ajouté à votre base de postes.'));
  verifier(`jamais deux fenêtres à la fois (au plus ${await modalesMax()})`, (await modalesMax()) <= 1);
  await toucher(boutonDeLaFeuille('Fermer'));
  verifier('« Fermer » : la feuille part, la carte reste', (await modales()) === 0 && await carteOuverte());
  await fermerCarte();
});

await section('Retirer un poste depuis « Ma base de postes », en deux appuis (lot P)', async () => {
  exiger(postesDeCle(await postesEnBase(), { designation: SEUIL, unite: 'u' }).length === 1, 'le poste « Seuil de porte… » est dans la base');
  await toucher(parLibelle('Revenir en arrière'));
  await page.getByText('Nouveau devis', { exact: true }).first().waitFor({ timeout: 8000 });
  await toucher(parLibelle(PORTE_BASE));
  await jusqua(surLaPage, 8000);
  await attendre(600);
  const avant = Number(((await texte()).match(/(\d+) postes/) || [])[1]);
  await oublierAnnonces();
  await toucher(rangeeDuPoste(SEUIL));
  await attendreModales(1);
  await toucher(parLibelle('Retirer ce poste de ma base'));
  /* CE QUI ARRIVERA VRAIMENT (relecture « textes », TEXTES2) : la mémoire
     des prix peut reproposer la phrase — jamais « plus proposé sur vos
     devis ». */
  const tRetrait = await texteDeLaFeuille();
  verifier('le premier appui ne retire rien : il demande, et dit ce qui arrivera — la mémoire peut reproposer la phrase',
    (await modales()) === 1 && (await page.getByLabel('Confirmer : retirer ce poste de ma base', { exact: true }).count()) === 1
    && tRetrait.includes(net(PHRASE_RETRAIT_DU_POSTE)) && !tRetrait.includes('plus proposé sur vos devis'), tRetrait.slice(-300));
  await toucher(parLibelle('Confirmer : retirer ce poste de ma base'));
  await attendreModales(0);
  const apres = Number(((await texte()).match(/(\d+) postes?/) || [])[1]);
  verifier(`le second retire : la page passe de ${avant} à ${apres} postes, la rangée disparaît`,
    apres === avant - 1 && (await rangeeDuPoste(SEUIL).count()) === 0);
  verifier('…c’est annoncé, et la base ne l’a plus', (await annonces()).includes('Le poste est retiré de votre base.')
    && postesDeCle(await postesEnBase(), { designation: SEUIL, unite: 'u' }).length === 0);
  await toucher(parLibelle('Revenir en arrière'));
  await page.getByText('Nouveau devis', { exact: true }).first().waitFor({ timeout: 8000 });
  await ouvrirLeDevis('Sol du séjour');
});

await section('« Ce poste existe déjà » : la même course, prix porté à 24 € — « Changer ma référence » (lot P)', async () => {
  const { tf } = await courseExisteDeja(24);
  verifier('« Son prix de référence : 25,00 € / u, fixé le … »', new RegExp(`Son prix de référence : 25,00 € / u, fixé le ${FIXE_LE}\\.`).test(tf), tf.slice(0, 500));
  verifier(`…le champ vaut 24 — le prix TAPÉ, gardé (« ${await champPrixDeLaFeuille().inputValue()} »)`, (await champPrixDeLaFeuille().inputValue()) === '24');
  /* Tant que le SECOND ajout est en route (il recevra le refus 23505), la
     feuille le dit : son bouton porte « Enregistrement… ». Une requête de
     cette feuille est bel et bien partie. */
  noter('pendant que le second ajout est en route, le bouton de la feuille dit', (await boutonDeLaFeuille('Enregistrement…').count()) === 1 ? '« Enregistrement… »' : '« Changer ma référence »');
  await viderLaFileDesPostes();
  await attendre(400);
  verifier('le second ajout revenu (23505, puis la base relue) : « Changer ma référence » et « Fermer »',
    (await boutonDeLaFeuille('Changer ma référence').count()) === 1 && (await boutonDeLaFeuille('Fermer').count()) === 1
    && (await champPrixDeLaFeuille().inputValue()) === '24');
  await jugerCibles('La feuille « Ce poste existe déjà »', (c) => c.dansModale);
  /* À 320 × 568 (relecture « écran », ECRAN10) : le champ, « Changer ma
     référence » et « Fermer » tiennent dans l'écran ET dans la zone qui
     défile, sans défiler. Avant, les explications passaient d'abord :
     « Changer ma référence » était coupé par le bas de la zone, « Fermer »
     à 568–612, hors de l'écran. */
  await page.setViewportSize({ width: 320, height: 568 });
  await attendre(700);
  const pos = await decisionDeLaFeuille();
  verifier(`à 320 × 568, la décision est atteignable SANS DÉFILER (${pos && pos.elements.map((e) => `${e.nom} ${Math.round(e.haut)}–${Math.round(e.bas)}`).join(', ')} ; limite ${pos && Math.round(pos.limite)})`,
    !!pos && pos.elements.length === 3 && pos.elements.every((e) => e.haut >= 0 && e.bas <= pos.limite + 0.5));
  await capture('p07c-existe-deja-24-320');
  await page.setViewportSize({ width: 390, height: 844 });
  await attendre(600);
  await capturerAuxTroisLargeurs('p07b-existe-deja-24');
  await oublierAnnonces();
  await toucher(boutonDeLaFeuille('Changer ma référence'));
  await attendreModales(0);
  const seuils = postesDeCle(await postesEnBase(), { designation: SEUIL, unite: 'u' });
  verifier(`« Changer ma référence » : le poste vaut 24,00 € (${seuils.map((p) => euros(p.prixReferenceCentimes)).join(', ')}), et il reste UN seul poste de cette clé`,
    seuils.length === 1 && seuils[0].prixReferenceCentimes === 2400);
  verifier('…c’est annoncé', (await annonces()).includes('Votre prix de référence est changé.'));
  verifier(`jamais deux fenêtres à la fois, sur toute la course (au plus ${await modalesMax()})`, (await modalesMax()) <= 1);
  const ref = await phraseDeLaCarte('Votre prix de référence');
  verifier(`la carte de « Seuils… » : la référence nomme le poste, à 24,00 € (« ${ref && ref.texte} »), et l’écart parle`,
    !!ref && ref.texte.startsWith(`Votre prix de référence pour « ${SEUIL} » : 24,00 € / u`)
    && (await texte()).includes('Vous mettez 23,00 € — c’est voulu ?'));
  await fermerCarte();
});

/** Retirer un poste depuis « Ma base de postes », en deux appuis, puis
 *  revenir à « Sol du séjour » — la remise en état d'une section qui a
 *  besoin que ce poste n'existe pas encore. */
const retirerDeLaBase = async (designation) => {
  await toucher(parLibelle('Revenir en arrière'));
  await page.getByText('Nouveau devis', { exact: true }).first().waitFor({ timeout: 8000 });
  await toucher(parLibelle(PORTE_BASE));
  await jusqua(surLaPage, 8000);
  await attendre(600);
  await toucher(rangeeDuPoste(designation));
  await attendreModales(1);
  await toucher(parLibelle('Retirer ce poste de ma base'));
  await toucher(parLibelle('Confirmer : retirer ce poste de ma base'));
  await attendreModales(0);
  await toucher(parLibelle('Revenir en arrière'));
  await page.getByText('Nouveau devis', { exact: true }).first().waitFor({ timeout: 8000 });
  await ouvrirLeDevis('Sol du séjour');
};

await section('« Ce poste existe déjà » qui arrive PENDANT la frappe : le prix tapé reste (lot P, ECRAN4)', async () => {
  /* La relecture « écran » (ECRAN4) : la course, mais le second prix tapé
     SANS quitter le champ ni valider. Le premier ajout arrive pendant ce
     temps ; la feuille jugeait « même prix » sur le prix PORTÉ (25) et
     retirait le champ — le 24 disparaissait sans un mot. Elle juge
     désormais sur ce que l'artisan a touché : un prix tapé garde le
     champ, et « Changer ma référence ». */
  if (postesDeCle(await postesEnBase(), { designation: SEUIL, unite: 'u' }).length) await retirerDeLaBase(SEUIL);
  exiger(await sejourEstLa(), 'les six lignes de « Sol du séjour » sont là');
  exiger(postesDeCle(await postesEnBase(), { designation: SEUIL, unite: 'u' }).length === 0, 'aucun poste « Seuil de porte… » dans la base');
  await remettreModalesMax();
  await oublierAnnonces();
  await page.evaluate((ms) => { window.__opusPausePostes = ms; }, PAUSE_COURSE);
  await toucher(rangee(SEUIL));
  await toucher(parLibelle(AJOUTER_BASE));
  await attendreModales(1);
  const t0 = Date.now();
  await toucher(boutonDeLaFeuille('Ajouter à ma base'));
  await toucherLeVoile();
  await fermerCarte();
  await toucher(rangee(SEUILS));
  const encore = (await page.getByLabel(AJOUTER_BASE, { exact: true }).count()) === 1;
  verifier(`la carte de « Seuils… » dit ENCORE « Ajouter à ma base » (${Date.now() - t0} ms après le premier envoi)`, encore);
  if (!encore) throw new Error('le premier ajout est arrivé avant la seconde ligne : la course n’a pas eu lieu');
  await toucher(parLibelle(AJOUTER_BASE));
  await attendreModales(1);
  await viderEtTaper(champPrixDeLaFeuille(), '24');
  const avant = await page.evaluate(() => document.activeElement && document.activeElement.getAttribute('aria-label'));
  verifier(`24 tapé, le champ garde le curseur, rien n’est validé (« ${avant} »)`, /^Prix de référence/.test(avant || '') && (await modales()) === 1);
  const arrive = await jusqua(async () => (await texteDeLaFeuille()).includes(`Le poste : « ${SEUIL} »`), 15000, 150);
  verifier(`la feuille passe d’ELLE-MÊME à « Ce poste existe déjà » (${Date.now() - t0} ms après le premier envoi)`, !!arrive);
  const tf = await verifierLaFeuilleExisteDeja();
  verifier(`…le champ est LÀ et vaut 24 — le prix tapé, gardé (« ${(await champPrixDeLaFeuille().count()) ? await champPrixDeLaFeuille().inputValue() : 'aucun champ'} »)`,
    (await champPrixDeLaFeuille().count()) === 1 && (await champPrixDeLaFeuille().inputValue()) === '24');
  verifier('…« Son prix de référence : 25,00 € », jamais « Il a déjà ce prix », et « Changer ma référence »',
    tf.includes('Son prix de référence : 25,00 € / u') && !tf.includes('Il a déjà ce prix')
    && (await boutonDeLaFeuille('Changer ma référence').count()) === 1);
  await capture('p07d-existe-deja-pendant-la-frappe-390');
  await viderLaFileDesPostes();
  await oublierAnnonces();
  await toucher(boutonDeLaFeuille('Changer ma référence'));
  await attendreModales(0);
  const seuils = postesDeCle(await postesEnBase(), { designation: SEUIL, unite: 'u' });
  verifier(`« Changer ma référence » : le poste vaut 24,00 € (${seuils.map((p) => euros(p.prixReferenceCentimes)).join(', ')}), UN seul poste`,
    seuils.length === 1 && seuils[0].prixReferenceCentimes === 2400 && (await annonces()).includes('Votre prix de référence est changé.'));
  verifier(`jamais deux fenêtres à la fois (au plus ${await modalesMax()})`, (await modalesMax()) <= 1);
  await fermerCarte();
});

await section('« Dépose de l’évier chez Mme Exemple » → « Ajouter à ma base » : l’avertissement, jamais un refus (lot P)', async () => {
  exiger(await sejourEstLa(), 'les six lignes de « Sol du séjour » sont là');
  await toucher(parLibelle('Ajouter un poste chiffré'));
  await taper('Dépose de l’évier chez Mme Exemple');
  await toucher(parLibelle('unité'));
  await toucher(parLibelle(AJOUTER_BASE));
  await attendreModales(1);
  const tf = await texteDeLaFeuille();
  const avert = 'Cette phrase contient une formule comme « chez » ou « Mme », qui désigne souvent un client. Elle resterait dans votre base même si vous supprimez ce client.';
  verifier(`l’avertissement : « ${avert} »`, tf.includes(avert), tf.slice(0, 600));
  const filet = await page.evaluate((a) => {
    const m = [...document.querySelectorAll('[aria-modal="true"]')].pop();
    const e = m && [...m.querySelectorAll('div[dir="auto"]')].find((x) => (x.innerText || '').startsWith(a.slice(0, 30)));
    return e && e.parentElement ? { bord: getComputedStyle(e.parentElement).borderLeftColor, encre: getComputedStyle(e).color } : null;
  }, avert);
  verifier(`…encre du texte, filet ORANGE DE LECTURE (${filet && filet.encre}, ${filet && filet.bord})`,
    !!filet && filet.encre === ENCRE && filet.bord === ORANGE_DE_LECTURE);
  verifier('…et le bouton reste ACTIF : un faux positif existe (« M. Blanc » et « blanc cassé »)',
    (await boutonDeLaFeuille('Ajouter à ma base').getAttribute('aria-disabled')) !== 'true');
  await capturerAuxTroisLargeurs('p08-avertissement-client');
  await toucherLeVoile();
  verifier('le voile ferme la feuille, rien n’est ajouté', (await modales()) === 0);
  await retirerLaLigneOuverte();
  verifier('la ligne d’essai retirée', !(await carteOuverte()));
});

await section('La chape à 52 € → « Changer ma référence » : la feuille du poste, PAR-DESSUS la carte (lot P)', async () => {
  exiger(await sejourEstLa(), 'les six lignes de « Sol du séjour » sont là');
  exiger(postesDeCle(await postesEnBase(), { designation: CHAPE, unite: 'm2' }).some((p) => p.prixReferenceCentimes === 4500), 'la chape de la base vaut 45,00 €');
  await toucher(rangee(CHAPE));
  exiger((await parLibelle('Prix unitaire HT').inputValue()) === '52', 'la chape de « Sol du séjour » est à 52 €');
  await remettreModalesMax();
  await oublierAnnonces();
  await toucher(parLibelle('Faire de 52,00 € votre prix de référence pour ce poste'));
  await attendreModales(1);
  const tf = await texteDeLaFeuille();
  verifier(`la feuille du poste, pré-remplie avec le prix de la LIGNE (« ${await champPrixDeLaFeuille().inputValue()} »)`,
    tf.startsWith('Prix de référence') && tf.includes(CHAPE) && (await champPrixDeLaFeuille().inputValue()) === '52');
  verifier('…posée PAR-DESSUS la carte, qui reste montée dessous', (await page.getByLabel(RETOUR_CARTE, { exact: true }).count()) === 1);
  /* LE PRIX ACTUEL EST ÉCRIT (relecture « écran », ECRAN3) : le champ porte
     52, le prix de la LIGNE ; « Le prix actuel a été fixé le … », seul, se
     lisait comme si 52 € était déjà la référence. */
  verifier('…la feuille DIT le prix actuel : « Votre prix de référence actuel : 45,00 € / m², fixé le … »',
    new RegExp(`Votre prix de référence actuel : 45,00 € / m², fixé le ${FIXE_LE}\\.`).test(tf) && !tf.includes('Le prix actuel a été fixé'), tf.slice(0, 400));
  /* DEPUIS LA CARTE, RIEN NE SE RETIRE (ECRAN2) : on venait « changer sa
     référence » ; deux boutons qui détruisent (« Retirer le prix », 8 points
     sous « Enregistrer », en UN appui ; « Retirer ce poste ») ne s'y
     montrent plus. Retirer se fait dans la page, où l'on vient pour ça, et
     la feuille le dit. */
  verifier('…aucun « Retirer » depuis la carte, et la phrase qui renvoie à la page',
    (await boutonDeLaFeuille('Retirer le prix de référence').count()) === 0 && (await boutonDeLaFeuille('Retirer ce poste').count()) === 0
    && tf.includes('Pour retirer ce prix ou ce poste, ouvrez « Ma base de postes ».'));
  await jugerCibles('La feuille d’un poste, depuis la carte', (c) => c.dansModale);
  await capturerAuxTroisLargeurs('p09-feuille-poste');
  await toucher(boutonDeLaFeuille('Enregistrer'));
  await attendreModales(0);
  const ref = await phraseDeLaCarte('Votre prix de référence');
  verifier(`« Enregistrer » : « ${ref && ref.texte} »`, !!ref && ref.texte === `Votre prix de référence : 52,00 € / m², fixé le ${aujourdhui()}.`);
  verifier('…l’écart disparaît, la carte est toujours ouverte, l’écran n’a pas quitté la saisie',
    !(await texte()).includes('Vous mettez') && await carteOuverte() && await dansLaSaisie());
  verifier('…c’est annoncé, et la base le dit', (await annonces()).includes('Votre prix de référence est changé.')
    && postesDeCle(await postesEnBase(), { designation: CHAPE, unite: 'm2' }).some((p) => p.prixReferenceCentimes === 5200));
  verifier(`une seule fenêtre à la fois (au plus ${await modalesMax()})`, (await modalesMax()) <= 1);
  await capture('p09b-reference-changee-390');
  await fermerCarte();
});

await section('La faïence (12 h) devient un forfait : la phrase qui le DIT, puis s’efface (lot P, T11)', async () => {
  await allerAMesDevis();
  await ouvrirLeDevis('Rénovation salle de bains');
  const faience = ligneDe('Pose de faïence murale');
  exiger(faience.quantiteMilliemes === 12000 && faience.unite === 'h' && faience.prixUnitaireCentimes === 4500 && !faience.offert,
    'la faïence de « Rénovation salle de bains » est à 12 h, à 45 €');
  exiger(postesDeCle(await postesEnBase(), { designation: posteDemo('Faïence murale').designation, unite: 'forfait' }).length === 1,
    'la faïence au forfait est dans la base');
  await ouvrirRangee('Pose de faïence murale');
  let ps = await taperDesignation('faïence');
  const auForfait = ps.findIndex((p) => p.titre === posteDemo('Faïence murale').designation);
  exiger(auForfait >= 0, '« faïence » propose la faïence au forfait');
  await toucherProposition(auForfait);
  const attendue = net(changementDUnite({ unite: 'h', quantiteMilliemes: 12000 }, { unite: 'forfait' }));
  const phrase = await phraseDeLaCarte('L’unité est passée');
  const unites = await page.evaluate((noms) => Math.max(...noms.map((nom) => {
    const e = document.querySelector(`[aria-label="${nom}"]`);
    return e ? e.getBoundingClientRect().bottom : 0;
  })), UNITES.map((u) => u.nom));
  const taux = await parLibelle('TVA à 10 %').boundingBox();
  verifier(`la phrase de T11, sous les unités : « ${phrase && phrase.texte} »`,
    !!phrase && phrase.texte === attendue && phrase.y >= unites - 0.5 && !!taux && phrase.bas <= taux.y + 0.5);
  await capturerAuxTroisLargeurs('p10-changement-d-unite', 'L’unité est passée');
  /* UNE SECONDE PROPOSITION DE MÊME UNITÉ NE L'EFFACE PAS (relecture
     « écran », ECRAN7) : la quantité 12 est toujours là, au forfait, et la
     phrase qui demande de la vérifier doit rester. Avant, une proposition
     qui ne changeait pas d'unité rendait `null` et l'effaçait — 12 × 180 €,
     sans un mot. */
  ps = await taperDesignation('gravats');
  const auForfaitAussi = ps.findIndex((p) => /\/ forfait/.test(p.detail));
  exiger(auForfaitAussi >= 0, '« gravats » propose une ligne au forfait');
  await toucherProposition(auForfaitAussi);
  await attendre(400);
  const encore = await phraseDeLaCarte('L’unité est passée');
  verifier(`une SECONDE proposition au forfait : la phrase reste (« ${encore && encore.texte} »), la quantité aussi (${await parLibelle('Quantité').inputValue()})`,
    !!encore && encore.texte === attendue && (await parLibelle('Quantité').inputValue()) === '12');
  /* « RETOUCHÉE » VEUT DIRE CHANGÉE : la quantité QUITTÉE sans changement
     (le clavier qu'on ferme pour relire) garde la phrase — elle demande
     justement de vérifier ce nombre. Puis une quantité tapée l'efface. */
  await toucher(parLibelle('Quantité'));
  await toucher(parLibelle('Prix unitaire HT'));
  await attendre(400);
  verifier('la quantité quittée SANS changement : la phrase reste', (await texte()).includes(attendue));
  await viderEtTaper(parLibelle('Quantité'), '1');
  await toucher(parLibelle('Prix unitaire HT'));
  await attendre(400);
  verifier('la quantité retouchée (12 → 1) : la phrase s’efface', !(await texte()).includes('L’unité est passée'));
  /* Remise en l'état : la faïence à l'heure, à 45 €, et le modèle intact. */
  ps = await taperDesignation('faïence');
  const aLHeure = ps.findIndex((p) => p.titre === 'Pose de faïence murale');
  exiger(aLHeure >= 0, '« faïence » propose la faïence à l’heure');
  await toucherProposition(aLHeure);
  await viderEtTaper(parLibelle('Temps estimé'), '12');
  await viderEtTaper(parLibelle('Taux horaire (HT)'), '45');
  await toucher(parLibelle('Temps estimé'));
  await fermerCarte();
  const r = (await rangees()).find((x) => x.libelle === 'Pose de faïence murale');
  verifier(`remise à 12 h × 45 € : la rangée et le pied sont ceux de devis.js (${euros(totalLigne(faience))}, ${euros(totaux().ttc)})`,
    !!r && r.total === totalLigne(faience) && !!(await piedVaut(totaux().ttc)), `lu : ${(await pied()).texte}`);
});

await section('« Niche murale carrelée » → « Ajouter à ma base », à 320 × 568 (lot P)', async () => {
  exiger(postesDeCle(await postesEnBase(), { designation: 'Niche murale carrelée', unite: 'u' }).length === 0, 'aucun poste « Niche murale carrelée » dans la base');
  await page.setViewportSize({ width: 320, height: 568 });
  await attendre(700);
  await toucher(page.locator('button[aria-label="Option : Niche murale carrelée, ouvrir"]').first());
  await remettreModalesMax();
  await oublierAnnonces();
  await toucher(parLibelle(AJOUTER_BASE));
  await attendreModales(1);
  await attendre(500);
  const etat = await page.evaluate(() => {
    const a = document.activeElement;
    const m = [...document.querySelectorAll('[aria-modal="true"]')].pop();
    const btn = m && [...m.querySelectorAll('button')].find((b) => (b.innerText || '').trim() === 'Ajouter à ma base');
    const prix = m && m.querySelector('input[aria-label^="Prix de référence"]');
    const b = btn ? btn.getBoundingClientRect() : null;
    return {
      focus: a && /^(INPUT|TEXTAREA)$/.test(a.tagName) ? (a.getAttribute('aria-label') || a.tagName) : null,
      prix: prix ? prix.value : null,
      champsDePhrase: m ? [...m.querySelectorAll('input, textarea')].filter((x) => x.value === 'Niche murale carrelée').length : -1,
      bouton: b && { haut: b.top, bas: b.bottom, h: b.height, l: b.width },
      vh: window.innerHeight,
    };
  });
  verifier(`aucun champ n’a le focus — le pavé décimal ne monte pas (${etat.focus || 'aucun'})`, etat.focus === null);
  verifier(`une seule fenêtre (${await modales()})`, (await modales()) === 1);
  verifier('la phrase est MONTRÉE, sans champ pour la corriger', (await texteDeLaFeuille()).includes('Niche murale carrelée') && etat.champsDePhrase === 0);
  verifier(`le prix proposé est celui de la ligne (« ${etat.prix} »)`, etat.prix === '240');
  verifier(`« Ajouter à ma base » est visible SANS DÉFILER à 320 × 568 (${etat.bouton && Math.round(etat.bouton.haut)}–${etat.bouton && Math.round(etat.bouton.bas)} sur ${etat.vh}), 44 points (${etat.bouton && Math.round(etat.bouton.h)})`,
    !!etat.bouton && etat.bouton.haut >= 0 && etat.bouton.bas <= etat.vh + 0.5 && etat.bouton.h >= TOUCHE - 0.5);
  await jugerCibles('La feuille d’ajout de la niche, à 320', (c) => c.dansModale);
  await capture('p11-feuille-niche-320');
  await toucher(boutonDeLaFeuille('Ajouter à ma base'));
  await attendreModales(0, 4000);
  const t = await texte();
  verifier('après validation : « Dans votre base de postes. », et « Ajouter à ma base » a disparu',
    t.includes('Dans votre base de postes.') && (await page.getByLabel(AJOUTER_BASE, { exact: true }).count()) === 0);
  const ref = await phraseDeLaCarte('Votre prix de référence');
  verifier(`…la référence paraît : « ${ref && ref.texte} »`, !!ref && ref.texte === `Votre prix de référence : 240,00 € / u, fixé le ${aujourdhui()}.`);
  verifier(`…et c’est annoncé (« ${(await annonces()).join(' | ')} »)`, (await annonces()).includes('Ajouté à votre base de postes.'));
  const niche = postesDeCle(await postesEnBase(), { designation: 'Niche murale carrelée', unite: 'u' });
  verifier(`la base a UN poste « Niche murale carrelée », à 240,00 €, rattaché à ce devis (${niche.length})`,
    niche.length === 1 && niche[0].prixReferenceCentimes === 24000 && niche[0].devisOrigineId === RENOVATION.id);
  verifier(`une seule fenêtre à la fois (au plus ${await modalesMax()})`, (await modalesMax()) <= 1);
  await capture('p11b-niche-ajoutee-320');
  await page.setViewportSize({ width: 390, height: 844 });
  await attendre(600);
  await fermerCarte();
});

await section('« … chez Mme Martin », dans le devis de Mme Martin : l’avertissement NOMME le client (lot P)', async () => {
  /* La moitié de l'avertissement que « Sol du séjour » ne peut pas montrer :
     il n'a pas de client. Ici, le devis est celui d'une fiche du carnet, et
     la saisie passe cette fiche à la feuille. */
  /* Sa ville ne s'écrit à côté du nom que si le carnet a été lu ; le NOM,
     lui, vient du devis — et c'est lui que la feuille cherche. */
  exiger((await texte()).includes('Mme Martin'), 'le devis ouvert est celui de Mme Martin');
  await toucher(parLibelle('Ajouter un poste chiffré'));
  await taper('Dépose de l’évier chez Mme Martin');
  await toucher(parLibelle('unité'));
  await toucher(parLibelle(AJOUTER_BASE));
  await attendreModales(1);
  const tf = await texteDeLaFeuille();
  /* La virgule avant le dernier « et », quand un morceau en porte déjà une
     (relecture « textes », TEXTES10). */
  const avert = 'Cette phrase contient « Martin », le nom du client de ce devis, et une formule comme « chez » ou « Mme », qui désigne souvent un client. Elle resterait dans votre base même si vous supprimez ce client.';
  verifier(`l’avertissement nomme le client : « ${avert} »`, tf.includes(avert), tf.slice(0, 600));
  verifier('…et le bouton reste actif', (await boutonDeLaFeuille('Ajouter à ma base').getAttribute('aria-disabled')) !== 'true');
  await capture('p11c-avertissement-nom-390');
  await toucherLeVoile();
  await retirerLaLigneOuverte();
  verifier('rien n’est ajouté, la ligne d’essai retirée', (await modales()) === 0 && !(await carteOuverte())
    && !(await postesEnBase()).some((p) => /Martin/.test(p.designation)));
});

await section('« Ma base de postes » : deux portes, une page (lot P)', async () => {
  await allerAMesDevis();
  await page.setViewportSize({ width: 320, height: 568 });
  await attendre(700);
  const porte = await page.evaluate((l) => {
    const e = document.querySelector(`[aria-label="${l}"]`);
    if (!e) return null;
    const b = e.getBoundingClientRect();
    const tx = [...e.querySelectorAll('div[dir="auto"]')].pop();
    return { x: b.x, droite: b.right, h: b.height, l: b.width, deborde: !!tx && tx.scrollWidth > tx.clientWidth + 1, vw: window.innerWidth };
  }, PORTE_BASE);
  verifier(`la porte de « Mes devis » tient à 320 points (${porte && Math.round(porte.x)}–${porte && Math.round(porte.droite)}, ${porte && Math.round(porte.h)} de haut, texte entier)`,
    !!porte && porte.x >= 0 && porte.droite <= porte.vw + 0.5 && porte.h >= TOUCHE - 0.5 && !porte.deborde);
  await capture('p12-porte-mes-devis-320');
  await page.setViewportSize({ width: 390, height: 844 });
  await attendre(600);
  await toucher(parLibelle(PORTE_BASE));
  await jusqua(surLaPage, 8000);
  await attendre(800);
  const base = await postesEnBase();
  const t = await texte();
  verifier(`la page : « ${base.length} postes », la phrase d’en-tête, aucun « Nouveau poste »`,
    t.includes(`${base.length} postes`) && t.includes('Aucun écran d’Opus ne les montre à quelqu’un d’autre que vous.') && !/Nouveau poste/.test(t));
  /* Les mots de la carte, pas un mot de plus (relecture « écran », ECRAN8) :
     « écart » n'apparaît nulle part ailleurs ; la carte demande « c’est
     voulu ? ». Et un poste à l'unité se dit « à l’unité ». */
  verifier('l’aide parle comme la carte : « Pour ne plus voir la question « c’est voulu ? » sur un poste, retirez son prix de référence. »',
    t.includes('Pour ne plus voir la question « c’est voulu ? » sur un poste, retirez son prix de référence.') && !t.includes('écart'));
  verifier('…et « À l’unité », jamais « Unité : unité » ni « Unité : à l’unité » (TEXTES16)',
    t.includes('À l’unité') && !t.includes('Unité : unité') && !t.includes('Unité : à l’unité'));
  const hauteurs = await page.locator('[aria-label^="Ouvrir le poste "]').evaluateAll((es) => es.map((e) => Math.round(e.getBoundingClientRect().height)));
  verifier(`les rangées font 44 points au moins (${hauteurs.length} montées : ${hauteurs.join(', ')})`, hauteurs.length > 0 && hauteurs.every((h) => h >= TOUCHE));
  const plinthes = await texteDeLaRangeeDuPoste('Pose de plinthes carrelées');
  const chape = await texteDeLaRangeeDuPoste(CHAPE);
  verifier('les plinthes disent « avant la déclaration de votre régime de TVA actuel : vérifiez-le », la chape non',
    plinthes.includes('avant la déclaration de votre régime de TVA actuel : vérifiez-le') && !!chape && !chape.includes('avant la déclaration'));
  const depose = await texteDeLaRangeeDuPoste(DEPOSE);
  verifier('« Ajouté le … depuis un de vos devis » sur la chape, « Ajouté le … » seul sur la dépose (son devis a été supprimé)',
    new RegExp(`Ajouté le ${FIXE_LE} depuis un de vos devis`).test(chape) && new RegExp(`Ajouté le ${FIXE_LE}$`).test(depose));
  const ragreage = await rangeeDuPoste(RAGREAGE).evaluate((e) => {
    const p = [...e.querySelectorAll('div[dir="auto"]')].find((x) => (x.innerText || '').startsWith('Ragréage'));
    return p ? { lignes: Math.round(p.getBoundingClientRect().height / parseFloat(getComputedStyle(p).lineHeight)), coupe: p.scrollHeight > p.clientHeight + 1 } : null;
  });
  verifier(`la phrase longue du ragréage tient sur TROIS lignes (${ragreage && ragreage.lignes}, coupée : ${ragreage && ragreage.coupe ? 'oui' : 'non'})`,
    !!ragreage && ragreage.lignes === 3);
  await jugerCibles('La page « Ma base de postes »', (c) => !c.dansModale);
  await capturerAuxTroisLargeurs('p12-ma-base');
  /* La recherche, par les mots de la CLÉ. */
  await toucher(parLibelle('Chercher dans ma base de postes'));
  await taper('seche chape');
  await attendre(900);
  let trouves = await page.locator('[aria-label^="Ouvrir le poste "]').evaluateAll((es) => es.map((e) => e.getAttribute('aria-label')));
  verifier(`« seche chape » trouve la chape, et elle seule (${trouves.join(' | ')})`, trouves.length === 1 && trouves[0] === `Ouvrir le poste ${CHAPE}`);
  await jugerCibles('La page, recherche en cours', (c) => !c.dansModale);
  await viderEtTaper(parLibelle('Chercher dans ma base de postes'), 'seche');
  await attendre(900);
  trouves = await page.locator('[aria-label^="Ouvrir le poste "]').evaluateAll((es) => es.map((e) => e.getAttribute('aria-label')));
  verifier(`« seche » trouve la chape (${trouves.join(' | ')})`, trouves.includes(`Ouvrir le poste ${CHAPE}`));
  await viderEtTaper(parLibelle('Chercher dans ma base de postes'), 'DURANDAL');
  await attendre(900);
  verifier('« DURANDAL » : aucun poste de démonstration ne nomme ce client — « Aucun poste ne contient « DURANDAL ». »',
    (await page.locator('[aria-label^="Ouvrir le poste "]').count()) === 0 && (await texte()).includes('Aucun poste ne contient « DURANDAL ».'));
  await capture('p12b-recherche-vide-390');
  await toucher(parLibelle('Effacer la recherche'));
  await attendre(700);
  verifier('« Effacer la recherche » rend toute la liste', (await page.locator('[aria-label^="Ouvrir le poste "]').count()) === hauteurs.length);
  /* LA SECONDE PORTE : « Mon profil ». */
  await toucher(page.getByRole('tab', { name: 'Profil' }));
  await attendre(900);
  const rangeeProfil = await parLibelle(PORTE_BASE).boundingBox();
  verifier(`« Mon profil » porte la rangée « Ma base de postes », 44 points (${rangeeProfil && Math.round(rangeeProfil.height)})`, !!rangeeProfil && rangeeProfil.height >= TOUCHE - 0.5);
  await toucher(parLibelle(PORTE_BASE));
  await jusqua(surLaPage, 8000);
  await attendre(600);
  verifier(`…elle ouvre la MÊME page (« ${base.length} postes »)`, (await texte()).includes(`${base.length} postes`));
  await toucher(parLibelle('Revenir en arrière'));
  await attendre(900);
  verifier('…et le retour ramène à « Mon profil »', (await page.getByLabel('Mes devis', { exact: true }).count()) === 1);
});

await section('Dans la page : fixer, changer, retirer un prix de référence (lot P)', async () => {
  const base = await postesEnBase();
  exiger(postesDeCle(base, { designation: 'Pose de faïence murale', unite: 'h' }).some((p) => p.prixReferenceCentimes == null)
    && postesDeCle(base, { designation: RAGREAGE, unite: 'm2' }).some((p) => p.prixReferenceCentimes === 2800)
    && postesDeCle(base, { designation: DALLE, unite: 'm2' }).some((p) => p.prixReferenceCentimes === 8500),
    'la faïence à l’heure sans prix, le ragréage à 28 €, la dalle à 85 €');
  await toucher(parLibelle(PORTE_BASE));
  await jusqua(surLaPage, 8000);
  await attendre(600);
  await oublierAnnonces();
  /* Fixer : la faïence à l'heure, « Prix non fixé ». */
  verifier('la faïence à l’heure dit « Prix non fixé »', (await texteDeLaRangeeDuPoste('Pose de faïence murale')).includes('Prix non fixé'));
  await toucher(rangeeDuPoste('Pose de faïence murale'));
  await attendreModales(1);
  verifier('sa feuille : « Ce poste », le taux horaire de référence, vide', (await texteDeLaFeuille()).startsWith('Ce poste')
    && (await champPrixDeLaFeuille().getAttribute('aria-label')) === 'Taux horaire de référence (HT)' && (await champPrixDeLaFeuille().inputValue()) === '');
  await jugerCibles('La feuille d’un poste, depuis la page', (c) => c.dansModale);
  await capture('p13-feuille-poste-page-390');
  await viderEtTaper(champPrixDeLaFeuille(), '50');
  await toucher(boutonDeLaFeuille('Enregistrer'));
  await attendreModales(0);
  let r = await texteDeLaRangeeDuPoste('Pose de faïence murale');
  verifier(`fixer : « 50,00 € » et « fixé le ${aujourdhui()} »`, r.includes('50,00 €') && r.includes(`fixé le ${aujourdhui()}`), r);
  /* Changer : le ragréage, 28 → 30. */
  await toucher(rangeeDuPoste(RAGREAGE));
  await attendreModales(1);
  verifier('la feuille du ragréage montre la phrase ENTIÈRE', (await page.locator('[aria-modal="true"] textarea[aria-label="Phrase du poste"]').inputValue()) === RAGREAGE);
  await viderEtTaper(champPrixDeLaFeuille(), '30');
  await toucher(boutonDeLaFeuille('Enregistrer'));
  await attendreModales(0);
  r = await texteDeLaRangeeDuPoste(RAGREAGE);
  verifier(`changer : « 30,00 € » et « fixé le ${aujourdhui()} »`, r.includes('30,00 €') && r.includes(`fixé le ${aujourdhui()}`), r);
  /* Retirer : la dalle — « Prix non fixé », plus aucune date. */
  await toucher(rangeeDuPoste(DALLE));
  await attendreModales(1);
  /* DEUX APPUIS (relecture « écran », ECRAN2) : le lot n'a aucun historique
     des prix ; un appui distrait, 8 points sous « Enregistrer », effaçait
     85,00 € et sa date. Le premier appui DIT ce qui part, le second retire
     — la règle de « Retirer ce poste », juste en dessous. */
  await toucher(parLibelle('Retirer le prix de référence'));
  const confirmer = new RegExp(`Le prix de référence 85,00 € / m², fixé le ${FIXE_LE}, sera effacé : Opus n’en garde aucune trace\\.`);
  verifier('le premier appui ne retire rien : il demande, et dit ce qui part (« Le prix de référence 85,00 € / m², fixé le …, sera effacé : Opus n’en garde aucune trace. »)',
    (await modales()) === 1 && (await page.getByLabel('Confirmer : retirer le prix de référence', { exact: true }).count()) === 1
    && confirmer.test(await texteDeLaFeuille())
    && postesDeCle(await postesEnBase(), { designation: DALLE, unite: 'm2' })[0].prixReferenceCentimes === 8500);
  await capture('p13b-retirer-le-prix-confirmation-390');
  await toucher(parLibelle('Confirmer : retirer le prix de référence'));
  await attendreModales(0);
  r = await texteDeLaRangeeDuPoste(DALLE);
  verifier('retirer : « Prix non fixé », plus de « fixé le »', r.includes('Prix non fixé') && !r.includes('fixé le'), r);
  verifier(`chaque écriture est annoncée (« ${(await annonces()).join(' | ')} »)`,
    (await annonces()).filter((a) => a === 'Votre prix de référence est changé.').length === 2 && (await annonces()).includes('Le prix de référence est retiré.'));
  /* La page RELUE : on la quitte, on y revient, et la base le confirme. */
  await toucher(parLibelle('Revenir en arrière'));
  await attendre(800);
  await toucher(parLibelle(PORTE_BASE));
  await jusqua(surLaPage, 8000);
  await attendre(600);
  const relue = await postesEnBase();
  verifier('la page relue montre les mêmes prix, et la base aussi (50 €, 30 €, aucun)',
    (await texteDeLaRangeeDuPoste('Pose de faïence murale')).includes('50,00 €') && (await texteDeLaRangeeDuPoste(RAGREAGE)).includes('30,00 €')
    && (await texteDeLaRangeeDuPoste(DALLE)).includes('Prix non fixé')
    && postesDeCle(relue, { designation: 'Pose de faïence murale', unite: 'h' })[0].prixReferenceCentimes === 5000
    && postesDeCle(relue, { designation: RAGREAGE, unite: 'm2' })[0].prixReferenceCentimes === 3000
    && postesDeCle(relue, { designation: DALLE, unite: 'm2' })[0].prixReferenceCentimes == null);
});

await section('Dans la page : corriger la phrase d’un poste (lot P, T14)', async () => {
  exiger(await surLaPage(), 'la page « Ma base de postes » est à l’écran');
  exiger(postesDeCle(await postesEnBase(), { designation: CHAPE, unite: 'm2' }).some((p) => p.designation === CHAPE), 'la chape porte sa phrase de démonstration');
  await oublierAnnonces();
  const nouvelle = 'CHAPES SÈCHES avant carrelage collé';
  await toucher(rangeeDuPoste(CHAPE));
  await attendreModales(1);
  await viderEtTaper(page.locator('[aria-modal="true"] textarea[aria-label="Phrase du poste"]'), nouvelle);
  await attendre(900);
  let tf = await texteDeLaFeuille();
  verifier('une majuscule, un s, un accent : AUCUNE phrase d’avertissement, « Enregistrer » actif',
    !tf.includes('ne seront plus reconnues') && !tf.includes('Un autre poste de votre base') && (await boutonDeLaFeuille('Enregistrer').getAttribute('aria-disabled')) !== 'true');
  await toucher(boutonDeLaFeuille('Enregistrer'));
  await attendreModales(0);
  verifier('…enregistré, et annoncé', (await rangeeDuPoste(nouvelle).count()) === 1 && (await annonces()).includes('Le poste est enregistré.'));
  /* La ligne du devis reste reconnue : sa référence nomme le poste. */
  await ouvrirSejour();
  await toucher(rangee(CHAPE));
  const ref = await phraseDeLaCarte('Votre prix de référence');
  verifier(`la ligne de « Sol du séjour » reste reconnue : « ${ref && ref.texte} »`,
    !!ref && new RegExp(`^Votre prix de référence pour « ${echapper(nouvelle)} » : 52,00 € / m², fixé le ${FIXE_LE}\\.$`).test(ref.texte));
  await fermerCarte();
  await ouvrirLaPageDepuisMesDevis();
  /* La phrase d'un AUTRE poste : refusée avant d'envoyer. Le cahier écrit
     « Pose de plinthes carrelées » — au mètre linéaire, quand la chape est
     au m² : ce ne serait PAS un doublon (la clé d'un poste porte son
     unité). Comme le dit sa parenthèse, on choisit un poste de MÊME unité :
     la dalle, au m². */
  await toucher(rangeeDuPoste(nouvelle));
  await attendreModales(1);
  await viderEtTaper(page.locator('[aria-modal="true"] textarea[aria-label="Phrase du poste"]'), 'DALLES béton armé, épaisseur 12 cm, sur hérisson');
  await attendre(900);
  tf = await texteDeLaFeuille();
  verifier(`la phrase d’un autre poste : « Un autre poste de votre base porte presque la même phrase : « ${DALLE} ». », « Enregistrer » désactivé`,
    tf.includes(`Un autre poste de votre base porte presque la même phrase : « ${DALLE} ».`)
    && (await boutonDeLaFeuille('Enregistrer').getAttribute('aria-disabled')) === 'true', tf.slice(0, 600));
  await capture('p14-correction-doublon-390');
  await viderEtTaper(page.locator('[aria-modal="true"] textarea[aria-label="Phrase du poste"]'), 'Chape liquide anhydrite');
  await attendre(900);
  tf = await texteDeLaFeuille();
  verifier('une AUTRE phrase, libre : « Les lignes déjà écrites avec l’ancienne phrase ne seront plus reconnues comme ce poste. »',
    tf.includes('Les lignes déjà écrites avec l’ancienne phrase ne seront plus reconnues comme ce poste.')
    && (await boutonDeLaFeuille('Enregistrer').getAttribute('aria-disabled')) !== 'true');
  await toucher(croixDeLaFeuille());
  verifier('la croix ferme sans rien écrire : la chape garde sa phrase', (await modales()) === 0
    && postesDeCle(await postesEnBase(), { designation: CHAPE, unite: 'm2' }).some((p) => p.designation === nouvelle));
  noter('« modifié entre-temps »', 'ne se produit pas en démonstration : éprouvé par verifier-postes (G) sous node, et sur la vraie base par l’API seulement (cahier §7.5)');
});

await section('Une relecture ratée, une écriture, « Réessayer » : la base ne reste jamais « en lecture » (lot P, ECRAN5, ECRAN6)', async () => {
  /* La relecture « écran » (ECRAN5) : une relecture ratée, puis une
     écriture partie de la page (feuille fermée pendant l'envoi), puis
     « Réessayer ». La file des postes passe une requête à la fois : la
     lecture revient APRÈS l'écriture, elle est périmée, et elle était JETÉE
     sans remettre l'état — la page perdait son compte, et la carte d'un
     devis ne montrait plus rien (ni référence, ni échec, ni « Réessayer »),
     jusqu'à ce qu'on rouvre la page. Une lecture jetée se relance une fois,
     et sa relance remet l'état. */
  exiger(await surLaPage(), 'la page « Ma base de postes » est à l’écran');
  const n = (await postesEnBase()).length;
  await toucher(parLibelle('Revenir en arrière'));
  await page.getByText('Nouveau devis', { exact: true }).first().waitFor({ timeout: 8000 });
  await page.evaluate(() => { window.__opusPausePostes = 60000; });
  await toucher(parLibelle(PORTE_BASE));
  const ratee = await jusqua(async () => (await texte()).includes('Liste non actualisée'), 14000, 200);
  verifier(`la relecture qui ne revient pas : « Liste non actualisée », la liste lue gardée (« ${n} postes »)`,
    !!ratee && (await texte()).includes(`${n} postes`));
  /* ECRAN6 : une recherche sans résultat sous une liste GARDÉE dit qu'elle
     ne trouve rien — pas « Lecture impossible », et pas un SECOND
     « Réessayer » sous celui de la bande. */
  await toucher(parLibelle('Chercher dans ma base de postes'));
  await taper('zzzz');
  await attendre(900);
  const tz = await texte();
  const reessayer = await page.getByRole('button', { name: 'Réessayer', exact: true }).count();
  verifier(`…« zzzz » : « Aucun poste ne contient « zzzz ». », jamais « Lecture impossible », un seul « Réessayer » (${reessayer})`,
    tz.includes('Aucun poste ne contient « zzzz ».') && !tz.includes('Lecture impossible') && reessayer === 1);
  await capture('p15a-recherche-apres-relecture-ratee-390');
  await toucher(parLibelle('Effacer la recherche'));
  await attendre(600);
  await page.evaluate(() => { window.__opusPausePostes = 3000; });
  await oublierAnnonces();
  await toucher(rangeeDuPoste(RAGREAGE));
  await attendreModales(1);
  await viderEtTaper(champPrixDeLaFeuille(), '31');
  await toucher(boutonDeLaFeuille('Enregistrer'));
  await toucher(croixDeLaFeuille());
  verifier('l’écriture partie (31 € pour le ragréage), sa feuille fermée pendant l’envoi', (await modales()) === 0);
  const t0 = Date.now();
  await toucher(page.getByRole('button', { name: 'Réessayer', exact: true }).first());
  const remise = await jusqua(async () => {
    const t = await texte();
    return t.includes(`${n} postes`) && !t.includes('Liste non actualisée') && !t.includes('Lecture de votre base');
  }, 15000, 200);
  const r = await texteDeLaRangeeDuPoste(RAGREAGE);
  verifier(`« Réessayer » : la page retrouve son compte (« ${n} postes »), sans bande, au bout de ${Math.round((Date.now() - t0) / 100) / 10} s`, !!remise);
  verifier(`…la rangée du ragréage dit 31,00 €, la base aussi, et c’est annoncé (« ${(await annonces()).join(' | ')} »)`,
    r.includes('31,00 €') && (await annonces()).includes('Votre prix de référence est changé.')
    && postesDeCle(await postesEnBase(), { designation: RAGREAGE, unite: 'm2' })[0].prixReferenceCentimes === 3100);
  await capture('p15b-page-apres-lecture-jetee-390');
  await page.evaluate(() => { window.__opusPausePostes = null; });
  /* Et dans un devis : la carte de la chape retrouve sa référence (52 €
     depuis « Changer ma référence », plus haut — donc pas d'écart), et
     aucune phrase d'échec : la base est LUE. */
  await toucher(parLibelle('Revenir en arrière'));
  await page.getByText('Nouveau devis', { exact: true }).first().waitFor({ timeout: 8000 });
  await ouvrirLeDevis('Sol du séjour');
  await toucher(rangee(CHAPE));
  await attendre(800);
  const ref = await phraseDeLaCarte('Votre prix de référence');
  verifier(`…la carte de la chape : la référence est là (« ${ref && ref.texte} »), sans phrase d’échec ni « Réessayer »`,
    !!ref && /: 52,00 € \/ m², fixé le /.test(ref.texte) && !(await texte()).includes(ECHEC_BASE)
    && (await page.getByLabel(RELIRE_BASE, { exact: true }).count()) === 0);
  await fermerCarte();
});

await section('Le régime de TVA : réel → franchise → réel, sans recharger', async () => {
  await page.evaluate(() => { window.__opusMarqueur = 'toujours la même page'; });
  await toucher(page.getByRole('tab', { name: 'Profil' }));
  await attendre(900);
  verifier('tout étant enregistré, la garde laisse partir', !(await dansLaSaisie()));
  await toucher(parLibelle('Mon entreprise : identité et informations de devis'));
  await toucher(bouton(/^(Compléter|Modifier) mes informations de devis$/));
  await toucher(page.getByRole('radio', { name: /^Franchise en base de TVA/ }));
  await toucher(bouton('Enregistrer mes informations de devis'));
  await jusqua(async () => (await bouton(/^(Compléter|Modifier) mes informations de devis$/).count()) > 0, 5000);
  await toucher(parLibelle('Fermer « Mon entreprise »'));
  await allerAMesDevis();
  /* 2c-3b-4b (étape F), CHANGÉ EN LE DISANT : « Mes devis » montre aussi
     les devis VALIDÉS de la démonstration (4a), et leur libellé du total
     est celui de leur régime FIGÉ (B29, étape D) — « Total TTC » pour un
     devis validé au réel, même quand l'entreprise est passée en franchise
     depuis. La règle de cette section (le régime d'AUJOURD'HUI) se juge
     donc sur les cartes des BROUILLONS seulement. Le libellé figé des
     validés n'est pas jugé ici : les graines de la démonstration sont
     figées au premier chargement de sa base, avec le régime de ce
     moment-là (au passage complet, le réel ; joué seul, peut-être déjà la
     franchise) — `verifier-devis` F.10 le tient dans le code. */
  const cartesRegime = await page.locator('button[aria-label^="Ouvrir le brouillon "]')
    .evaluateAll((es) => es.map((e) => (e.innerText || '').replace(/[\u00a0\u202f]/g, ' ').replace(/\s+/g, ' ')));
  verifier(`en franchise, les ${cartesRegime.length} BROUILLONS de « Mes devis » disent « Total », pas « Total TTC » (les devis validés gardent le `
    + 'libellé de leur régime FIGÉ, B29)', cartesRegime.length > 0 && cartesRegime.every((t) => !/Total TTC/.test(t) && /\bTotal\b/.test(t)),
  JSON.stringify(cartesRegime));
  await ouvrirLeDevis('Rénovation salle de bains');
  const t = await texte();
  const phrase = net(coherenceRegime(modele, 'franchise'));
  verifier('le bandeau de cohérence : « des lignes portent un taux de TVA »', !!phrase && t.includes(phrase.slice(0, 70)), phrase);
  const me = await parLibelle('Ouvrir Mon entreprise, section TVA').boundingBox();
  verifier(`…avec « Mon entreprise », un bouton de 44 points (${me && Math.round(me.height)})`, !!me && me.height >= TOUCHE - 0.5);
  verifier('la ventilation dit la mention de franchise, et aucun taux', t.includes(MENTION_FRANCHISE) && !/TVA (20|10|5,5) % sur/.test(t));
  verifier('le pied dit « Total », pas « Total TTC »', /^Total\b/.test((await pied()).texte) && !/Total TTC/.test((await pied()).texte));
  await capture('19-franchise');
  await ouvrirRangee('Pose d’un meuble vasque');
  verifier('dans une carte : aucun taux à choisir', (await page.locator('[aria-label^="TVA à "]').count()) === 0);
  verifier('…mais « Retirer la TVA » sur une ligne qui en porte un', (await page.getByText('Retirer la TVA', { exact: true }).count()) === 1);
  verifier('…et « Prix unitaire », sans « HT »', (await page.getByLabel('Prix unitaire', { exact: true }).count()) === 1);
  await fermerCarte();
  /* « LE CHANTIER » EN FRANCHISE (2b-2, cahier §5.5) : la question TVA ne se
     pose qu'au régime réel lu, ou quand elle a déjà « Oui » — « Rénovation »
     n'y a pas répondu. La question des droits du client reste (Mme Martin n'a
     encore aucune réponse « à quel titre »). */
  await toucher(page.getByRole('button', { name: /^Le chantier : / }).first());
  await jusqua(async () => (await texteLu()).includes('Ces questions sont indépendantes'), 4000);
  const tChantier = await texteLu();
  /* 2b-3 : la question de la décennale (« Pour votre assurance ») est
     TOUJOURS posée, quel que soit le régime. */
  verifier('en franchise, la carte « Le chantier » ne pose pas la question TVA (« Pour la TVA » absent), seulement celle des droits du client '
    + 'et celle de la décennale (« Pour votre assurance », 2b-3)',
  tChantier.includes('Pour les droits de votre client') && !tChantier.includes('Pour la TVA') && tChantier.includes('Pour votre assurance'),
  tChantier.slice(tChantier.indexOf('Ces questions'), tChantier.indexOf('Ces questions') + 300));
  await toucher(parLibelle('Revenir au devis'));
  await attendre(400);
  /* Le bouton du bandeau ouvre « Mon entreprise » sur la TVA ; au retour, le
     régime est RELU (`surEmetteur`). */
  await toucher(parLibelle('Ouvrir Mon entreprise, section TVA'));
  await toucher(page.getByRole('radio', { name: /^Régime réel/ }));
  await toucher(bouton('Enregistrer mes informations de devis'));
  await jusqua(async () => (await bouton(/^(Compléter|Modifier) mes informations de devis$/).count()) > 0, 5000);
  await toucher(parLibelle('Fermer « Mon entreprise »'));
  await attendre(800);
  const t2 = await texte();
  verifier('revenu au réel : le bandeau est parti', !t2.includes(phrase.slice(0, 70)));
  verifier('…les taux sont revenus dans la ventilation, et « Total TTC » au pied', /TVA (20|10) % sur/.test(t2) && /Total TTC/.test((await pied()).texte));
  verifier('…sans que la page ait été rechargée', (await page.evaluate(() => window.__opusMarqueur)) === 'toujours la même page');
  noter('les états « en lecture », « échec » et « non déclaré »', 'ne se produisent pas en démonstration (voir l’en-tête)');
});

/* « FAIRE UN DEVIS » CRÉE LA FICHE DU CLIENT (retour de l'iPhone du
   29/10/2026, décisions du propriétaire) : un appui range le client dans le
   carnet — son nom, son numéro, sa commune, tels qu'il les a écrits — puis
   ouvre le devis pour lui. L'objet reste VIDE : le texte de la demande
   s'affiche au-dessus, il ne s'imprime pas. Et un second « Nouveau devis »
   ne fait pas de doublon : le même numéro montre la fiche existante. */
const NOM_DEMANDE = DEMANDE.nom;
await section('« Pour moi » : accepter la demande de devis, « Faire un devis » crée la fiche', async () => {
  await toucher(page.getByRole('tab', { name: /^Découvrir/ }));
  await attendre(900);
  await toucher(page.getByRole('tab', { name: 'Pour moi' }));
  await attendre(900);
  /* L'urgence d'abord, la demande de devis ensuite (ordre de « À traiter »). */
  await toucher(page.getByRole('button', { name: 'Accepter', exact: true }).nth(1));
  await attendre(900);
  await toucher(page.getByRole('button', { name: /^En cours/ }));
  const faire = parLibelle(`Faire un devis pour la demande de ${NOM_DEMANDE}`);
  verifier('acceptée, la demande montre « Faire un devis »', (await page.getByLabel(`Faire un devis pour la demande de ${NOM_DEMANDE}`, { exact: true }).count()) === 1);
  await jugerCibles('« Pour moi », la demande acceptée', (c) => /^(Faire un devis|Reprendre|Nouveau devis)/.test(c.libelle));
  await capture('20-pour-moi');
  await toucher(faire);
  await page.getByText(BANDEAU).first().waitFor({ timeout: 8000 });
  await attendre(600);
  const t = await texte();
  verifier(`la fiche est créée, et le bandeau le DIT (« ${NOM_DEMANDE} est dans votre carnet de clients. »)`,
    t.includes(`${NOM_DEMANDE} est dans votre carnet de clients.`));
  verifier(`« Pour qui ? » : ${NOM_DEMANDE} · Lambesc — sans le « (13) »`, t.includes(`${NOM_DEMANDE} · Lambesc`) && !t.includes('À choisir'));
  verifier('l’objet reste VIDE', (await parLibelle('Objet du devis').inputValue()) === '');
  verifier('…la demande est affichée au-dessus, et le dit : « Ce texte n’apparaît pas sur le devis. »',
    t.includes('Ce que le client a demandé') && t.includes(DEMANDE.titre) && t.includes('Ce texte n’apparaît pas sur le devis.'));
  verifier('le lieu reçoit la commune de la demande (Lambesc), sans code postal inventé',
    (await parLibelle('Ville du lieu des travaux').inputValue()) === 'Lambesc'
    && (await parLibelle('Code postal du lieu des travaux').inputValue()) === '');
  verifier('…« depuis une demande du … »', /depuis une demande du \d\d\/\d\d\/\d{4}/.test(t));
  verifier('…et le budget écrit par le client', /Budget indiqué par le client : /.test(t));
  verifier('aucun texte d’exemple ne ressemble à une adresse (« rue des Lilas », « 13350 », « Charleval »)',
    (await page.locator('input[placeholder*="Lilas"], input[placeholder="13350"], input[placeholder="Charleval"]').count()) === 0);
  await capture('21-depuis-demande');
  /* Le brouillon ne naît qu'au premier geste : l'appui du délai. */
  await toucher(bouton(DELAI_PAR_DEFAUT.texte));
  await attendre(900);
  await toucher(parLibelle('Revenir en arrière'));
  await attendre(900);
  verifier('le retour ramène à « Pour moi »', !(await dansLaSaisie()) && /À traiter/.test(await texte()));
  /* Relevé : la pastille revient à « À traiter » — l'écran a été démonté. */
  const surEnCours = (await page.getByLabel(`Faire un devis pour la demande de ${NOM_DEMANDE}`, { exact: true }).count()) === 1;
  noter('au retour, la pastille de « Pour moi » est restée sur « En cours »', surEnCours ? 'oui' : 'non — revenue à « À traiter »');
  if (!surEnCours) await toucher(page.getByRole('button', { name: /^En cours/ }));
  await toucher(parLibelle(`Faire un devis pour la demande de ${NOM_DEMANDE}`));
  const t2 = await texte();
  verifier('« Faire un devis » de nouveau : « Brouillon en cours » — Reprendre · Nouveau devis',
    /Brouillon en cours, modifié/.test(t2) && (await bouton('Reprendre le brouillon le plus récent pour cette demande').count()) === 1);
  await jugerCibles('« Pour moi », le brouillon en cours', (c) => /^(Reprendre|Nouveau devis)/.test(c.libelle));
  await capture('22-reprendre');
  /* « NOUVEAU DEVIS » : le même numéro est déjà dans le carnet. On ne crée
     pas un second Marc Dumont — on montre sa fiche, et on DIT pourquoi. */
  await toucher(page.getByRole('button', { name: /^Nouveau devis/ }).first());
  await page.getByText('Pour ce devis', { exact: true }).first().waitFor({ timeout: 8000 });
  await attendre(500);
  const t3 = await texte();
  verifier('« Nouveau devis » : la fiche EXISTANTE s’ouvre, avec sa raison, et « Choisir ce client pour ce devis »',
    /* La phrase écrite ICI, en toutes lettres : comparée à la constante du
       code, elle suivait toute erreur du code (deux phrases permutées
       passaient — relecture des contrôles du 29/10/2026, CONTROLES-2). */
    t3.includes('Ce numéro de téléphone est déjà dans votre carnet : choisissez ce client pour le devis.')
    && (await page.getByLabel(`Choisir ${NOM_DEMANDE} pour le devis en cours`, { exact: true }).count()) === 1
    && !t3.includes(`${NOM_DEMANDE} est dans votre carnet de clients.`));
  await capture('22a-meme-numero');
  await toucher(parLibelle(`Choisir ${NOM_DEMANDE} pour le devis en cours`));
  await page.getByText(BANDEAU).first().waitFor({ timeout: 8000 });
  await attendre(600);
  verifier('…un appui ouvre le devis pour lui, la demande au-dessus', (await texte()).includes(`${NOM_DEMANDE} · Lambesc`)
    && (await texte()).includes('Ce que le client a demandé'));
  /* Aucun geste : ce second brouillon ne naît pas. */
  await toucher(parLibelle('Revenir en arrière'));
  await attendre(900);
  if ((await page.getByLabel(`Faire un devis pour la demande de ${NOM_DEMANDE}`, { exact: true }).count()) === 0) {
    await toucher(page.getByRole('button', { name: /^En cours/ }));
  }
  await toucher(parLibelle(`Faire un devis pour la demande de ${NOM_DEMANDE}`));
  await toucher(bouton('Reprendre le brouillon le plus récent pour cette demande'));
  await page.getByText(BANDEAU).first().waitFor({ timeout: 8000 });
  await attendre(600);
  verifier('« Reprendre » ouvre LE MÊME brouillon (son client, et le délai posé)',
    (await texte()).includes(`${NOM_DEMANDE} · Lambesc`)
    && (await parLibelle('Délai d’exécution').inputValue()) === DELAI_PAR_DEFAUT.texte);
});

await section('« Pour qui ? » → « Choisir dans mon carnet »', async () => {
  await toucher(bouton('Choisir dans mon carnet'));
  const recherche = parLibelle('Chercher dans mon carnet');
  await recherche.waitFor({ timeout: 6000 });
  await jugerCibles('La feuille du carnet', (c) => /^(Chercher dans mon carnet|Choisir |Nouveau client)/.test(c.libelle));
  const tous = await page.locator('[aria-label^="Choisir "]').evaluateAll((es) => es.map((e) => e.getAttribute('aria-label')));
  verifier(`le carnet porte ${NOM_DEMANDE} UNE fois — pas de doublon`, tous.filter((l) => l.startsWith(`Choisir ${NOM_DEMANDE}`)).length === 1, tous.join(' | '));
  await toucher(recherche);
  await taper('mart');
  await attendre(700);
  const choix = page.locator('[aria-label^="Choisir Mme Martin"]');
  const autres = (await page.locator('[aria-label^="Choisir "]').evaluateAll((es) => es.map((e) => e.getAttribute('aria-label'))))
    .filter((l) => l !== 'Choisir dans mon carnet').length;
  verifier(`la recherche ne garde que Mme Martin (${autres} fiche)`, (await choix.count()) === 1 && autres === 1);
  await capture('23-carnet');
  await toucher(choix.first());
  await attendre(900);
  const t = await texte();
  verifier('le client est posé : « Mme Martin · Charleval »', t.includes('Mme Martin · Charleval'));
  verifier('le lieu DÉJÀ rempli (Lambesc) n’est PAS remplacé par son adresse — et rien ne le prétend',
    (await parLibelle('Ville du lieu des travaux').inputValue()) === 'Lambesc'
    && !t.includes('Adresse du client reprise'));
  await capture('24-client-pose');
  await toucher(parLibelle('Revenir en arrière'));
  await attendre(900);
});

await section('« Pour moi » : l’urgence acceptée, et le rappel', async () => {
  await toucher(page.getByRole('button', { name: /^À traiter/ }));
  await toucher(page.getByRole('button', { name: 'Accepter', exact: true }).first());
  await attendre(900);
  await toucher(page.getByRole('button', { name: /^En cours/ }));
  const faire = page.getByLabel(`Faire un devis pour la demande de ${URGENCE.nom}`, { exact: true });
  verifier('acceptée, l’urgence montre « Faire un devis »', (await faire.count()) === 1);
  const cartes = await page.locator('[aria-label^="Voir le profil de "]').count();
  const boutons = await page.locator('[aria-label^="Faire un devis pour la demande de "]').count();
  verifier(`le rappel accepté n’a PAS de bouton (${cartes} demandes en cours, ${boutons} « Faire un devis »)`, cartes === 3 && boutons === 2);
  await toucher(faire.first());
  await page.getByText(BANDEAU).first().waitFor({ timeout: 8000 });
  await attendre(600);
  const t = await texte();
  verifier('« depuis une urgence du … »', /depuis une urgence du \d\d\/\d\d\/\d{4}/.test(t));
  verifier(`l’urgence crée la fiche de ${URGENCE.nom} et l’ouvre pour elle (« ${URGENCE.nom} · Lambesc »)`,
    t.includes(`${URGENCE.nom} est dans votre carnet de clients.`) && t.includes(`${URGENCE.nom} · Lambesc`));
  /* Une COMMUNE choisie dans la liste n'apporte pas son code postal : c'est
     le plus petit de la commune (Marseille rend 13001), il ne dit rien. */
  verifier('…le lieu : la commune de l’urgence (Lambesc), et AUCUN code postal deviné d’une commune',
    (await parLibelle('Ville du lieu des travaux').inputValue()) === 'Lambesc'
    && (await parLibelle('Code postal du lieu des travaux').inputValue()) === '');
  verifier('…et le problème ET ce que la personne a écrit, au-dessus, jamais dans l’objet',
    t.includes(`${URGENCE.titre} — ${URGENCE.detailsEcrits}`) && (await parLibelle('Objet du devis').inputValue()) === '');
  await capture('25-depuis-urgence');
  await toucher(parLibelle('Revenir en arrière'));
  await attendre(900);
});

await section('La fiche de Mme Martin : « Ses devis », « Faire un devis », ce qu’une suppression laisse', async () => {
  await toucher(page.getByRole('tab', { name: 'Profil' }));
  await attendre(900);
  await toucher(parLibelle('Mes clients'));
  await toucher(parLibelle('Ouvrir la fiche de Mme Martin'));
  await page.getByText('Ses devis', { exact: true }).first().waitFor({ timeout: 6000 });
  await attendre(800);
  const sesDevis = await page.locator('[aria-label^="Ouvrir le devis "]').evaluateAll((es) => es.map((e) => e.getAttribute('aria-label')));
  verifier(`« Ses devis » : ${sesDevis.length} — Rénovation salle de bains, et celui de la demande (sans objet)`,
    sesDevis.includes('Ouvrir le devis Rénovation salle de bains') && sesDevis.includes('Ouvrir le devis sans objet'), sesDevis.join(' | '));
  const f = await parLibelle('Faire un devis pour Mme Martin').boundingBox();
  verifier(`« Faire un devis » : un bouton de 44 points (${f && Math.round(f.width)} × ${f && Math.round(f.height)})`, !!f && f.height >= TOUCHE - 0.5);
  await capture('26-fiche-martin');
  await toucher(page.getByRole('button', { name: 'Supprimer cette fiche', exact: true }));
  const t = await texte();
  verifier('le second appui de « Supprimer » dit « avec l’adresse des travaux »', /devis : (ils resteront, détachés|il restera, détaché) de sa fiche, avec l’adresse des travaux/.test(t));
  /* …ET LA BASE DE POSTES (relecture « textes », TEXTES1). */
  verifier('…et la base de postes : « cherchez son nom dans « Ma base de postes » », et le devis d’un autre client',
    t.includes(net(PHRASE_POSTES_D_UN_CLIENT)), t.slice(-500));
  await capture('27-supprimer-fiche');
  await toucher(parLibelle('Faire un devis pour Mme Martin'));
  await page.getByText(BANDEAU).first().waitFor({ timeout: 8000 });
  await attendre(600);
  verifier('« Faire un devis » ouvre un brouillon pour elle, son adresse comme lieu',
    (await texte()).includes('Mme Martin') && (await parLibelle('Ville du lieu des travaux').inputValue()) === 'Charleval');
  await toucher(parLibelle('Revenir en arrière'));
  await attendre(900);
});

/* LA FICHE D'UN CLIENT SANS DEVIS (relecture « textes », TEXTES1) : son seul
   avertissement ne paraissait que s'il avait des devis — or c'est quand il
   n'en a pas qu'une phrase de la base peut être la dernière copie de son nom. */
await section('La fiche d’un client SANS devis : supprimer dit quand même la base de postes (TEXTES1)', async () => {
  await toucher(page.getByRole('tab', { name: 'Profil' }));
  await attendre(900);
  await toucher(parLibelle('Mes clients'));
  await toucher(parLibelle('Ouvrir la fiche de SCI des Verlusses'));
  await page.getByText('Ses devis', { exact: true }).first().waitFor({ timeout: 6000 });
  await attendre(800);
  const sesDevis = await page.locator('[aria-label^="Ouvrir le devis "]').count();
  exiger(sesDevis === 0, `la SCI des Verlusses n’a aucun devis en démonstration (${sesDevis})`);
  await toucher(page.getByRole('button', { name: 'Supprimer cette fiche', exact: true }));
  const t = await texte();
  verifier('sans devis : aucune phrase sur des devis, mais la base de postes, « cherchez son nom », et le devis d’un autre client',
    !t.includes('Ce client a ') && t.includes(net(PHRASE_POSTES_D_UN_CLIENT)), t.slice(-500));
  await capture('27b-supprimer-fiche-sans-devis');
  /* On n'appuie PAS une seconde fois : la fiche reste. On la ferme, puis on
     quitte le carnet. */
  await toucher(parLibelle('Fermer'));
  await attendre(600);
  await toucher(parLibelle('Revenir en arrière'));
  await attendre(900);
});

/* (Les outils de la liste « Pour le remettre » — lot 2b-1 — vivent ICI,
   avant les sections de 2b-2 qui s'en servent et qui jouent avant
   « Supprimer ce brouillon » : une `const` lue avant sa déclaration lève,
   même dans une fonction appelée plus tard.) */
/* ======================================================================== */
/*  « POUR LE REMETTRE » — CE QU'IL MANQUE POUR REMETTRE CE DEVIS (lot 2b-1) */
/* ======================================================================== */
/* Le compte de l'entreprise de démonstration : celle-ci garde ses manques
   (exigés par `verifier-emetteur`), comme chez le propriétaire, dont le n°
   de TVA est refusé par VIES — la ligne « votre entreprise » reste allumée.
   On le LIT sur l'écran (`n`), et l'on exige qu'il ne bouge pas d'un devis à
   l'autre, ni après la fermeture de « Mon entreprise » sans écriture. */
const TITRE_LISTE = 'Ce qu’il manque pour remettre ce devis';
const RETOUR_LISTE_CARTE = 'Enregistrer cette ligne et revenir à ce qu’il manque pour remettre ce devis';
const RETOUR_LISTE_CONDITIONS = 'Enregistrer les conditions et revenir à ce qu’il manque pour remettre ce devis';
const lectures = () => page.evaluate(() => window.__opusListe.lectures);
const ecouterLaListe = (oui) => page.evaluate((v) => { window.__opusListe.ecoute = v; window.__opusListe.casser = null; }, oui);
/* La ligne du haut : la PREMIÈRE « Pour le remettre » de la page (la rangée
   du bas porte la même étiquette, plus bas) — ou, en échec, le bouton
   « Réessayer » qu'elle devient. */
const ligneHaut = () => page.locator('[aria-label^="Pour le remettre"], [aria-label^="Liste de ce qu"]').first();
const libelleLigne = async () => net((await ligneHaut().getAttribute('aria-label', { timeout: 3000 }).catch(() => '')) || '');
/* Pendant une écriture ou une relecture, le compte se termine par « · mise
   à jour… » : la phrase finit déjà par « … », et l'étiquette n'y ajoute
   pas de point (`LigneRemise` : « Une phrase qui finit déjà par un point,
   ou par « … », n'en reçoit pas un second »). */
const COMPTE = /^Pour le remettre : ce devis — (aucun point|\d+ points?) · votre entreprise — (aucun point|\d+ points?)(?: · mise à jour… |\. )Ouvrir la liste$/;
const nombre = (t) => (t === 'aucun point' ? 0 : Number((t || '').split(' ')[0]));
const enCarte = async () => (await texte()).includes(TITRE_LISTE);
/* Les cibles DE LA CARTE (elle est posée au-dessus de la saisie, qui reste
   montée dessous) : 44 points au moins, et aucun bouton dans un bouton. */
const ciblesDeLaListe = () => page.evaluate(() => {
  let carte = document.querySelector('[aria-label="Revenir au devis"]');
  while (carte && carte.parentElement && getComputedStyle(carte).position !== 'absolute') carte = carte.parentElement;
  if (!carte) return null;
  return {
    cibles: [...carte.querySelectorAll('[role="button"],button')].map((e) => {
      const b = e.getBoundingClientRect();
      return { l: (e.getAttribute('aria-label') || e.innerText || '').slice(0, 60), w: Math.round(b.width), h: Math.round(b.height) };
    }).filter((c) => c.w > 0 && c.h > 0),
    imbriques: carte.querySelectorAll('[role="button"] [role="button"], button button').length,
  };
});
const jugerLaCarte = async (ou) => {
  const c = await ciblesDeLaListe();
  const petites = c ? c.cibles.filter((x) => x.w < TOUCHE - 0.5 || x.h < TOUCHE - 0.5) : [];
  verifier(`${ou} : ${c ? c.cibles.length : 0} cible(s), toutes de ${TOUCHE} points au moins par leur BOÎTE, aucune dans une autre`,
    !!c && c.cibles.length > 0 && petites.length === 0 && c.imbriques === 0,
    c ? `${JSON.stringify(petites)} ; imbriquées : ${c.imbriques}` : 'la carte est introuvable');
};
const hauteursLigne = [];
let pointsEntreprise = null;

/* ======================================================================== */
/*  « À QUEL TITRE ? » ET « LE CHANTIER » (lot 2b-2, cahier §5.5)          */
/* ======================================================================== */
/* Ce qu'elles mesurent, et pourquoi ici, AVANT « Supprimer ce brouillon » :
   « Sol du séjour » y est encore (il porte la question TVA à « Oui ») et la
   SCI des Verlusses n'a plus besoin d'être SANS devis (la section TEXTES1,
   juste au-dessus, l'exige) — on lui en donne un, que « Supprimer ce
   brouillon » efface ensuite avec « Sol du séjour ».
     - le bloc « À quel titre ? » : la proposition, « Oui, à titre privé »
       qui écrit, « — enregistrement… » vu pendant l'envoi puis parti, une
       écriture qui ne revient pas (« — pas enregistré », jamais
       « enregistrement… » resté), « Réessayer », la feuille et son ORDRE
       (la rangée qui retire des mentions en dernier, avec « Dans le
       doute… »), et la HAUTEUR DU BLOC égale dans tous ses états, à 393 et
       à 320 ;
     - la liste « Pour le remettre » : le point « Dites à quel titre… » et
       son bouton, qui ferme la carte et ouvre la feuille ; le point qui
       s'éteint ; la partie « Votre entreprise » RELUE quand la réponse vue
       change (le compte de la ligne, et la phrase des mentions) ;
     - « Le chantier » : la rangée (hauteur égale dans ses états, le plus
       long résumé compris, à 393 et à 320), la carte, la confirmation (rien
       d'écrit avant « Je confirme »), la date posée, « Non » d'un appui, la
       question 1 qui se tait pour « pour son entreprise », et sur « Sol du
       séjour » le point d'une ligne à 10 % et son second bouton
       « Revoir « Le chantier » ».
   Les textes attendus sont écrits EN TOUTES LETTRES (annexes A.1, A.3, A.4
   du cahier) : une mesure qui les importerait du code ne vérifierait rien. */
const PROPOSITION_TITRE = 'Au carnet : particulier. Commande-t-il à titre privé ?';
const QUESTION_TITRE = 'À quel titre ce client commande-t-il ?';
const POINT_POUR_QUI = 'Dites à quel titre ce client commande : selon la réponse, la loi ne demande pas les mêmes mentions sur le devis.';
const BOUTON_POUR_QUI = 'Répondre : à quel titre ce client commande';
const POINT_TAUX_NEUF = 'Mettez cette ligne au taux normal, ou changez votre réponse dans « Le chantier » : vous avez répondu que ces travaux font partie d’un chantier qui crée un bâtiment neuf.';
const MENTIONS_PRUDENCE = 'Opus ne sait pas encore pour qui le client commande : dans le doute, il compte ce qu’on doit à un particulier.';
const MENTIONS_PRIVE = 'Ce client commande à titre privé : la loi demande de lui communiquer ces informations, et Opus les imprime sur le devis.';
const AVIS_FICHE_PARTICULIER = 'Ce client commande pour son entreprise, mais votre carnet le range parmi les particuliers : passez sa fiche en « Entreprise » pour y écrire son SIRET.';
const REPONSE_PRIVE = 'Commande : à titre privé';
const REPONSE_PRO = 'Commande : pour son entreprise, dans son activité principale (ou plus de 5 salariés)';
const REPONSE_ASSO = 'Commande : pour une association, une copropriété ou une société civile';
const EN_ROUTE_TITRE = ' — enregistrement…';
const EN_ECHEC_TITRE = ' — pas enregistré';
const ORDRE_DE_LA_FEUILLE = [
  'À titre privé, pour lui-même',
  'Pour une association, une copropriété ou une société civile',
  'Pour son entreprise de 5 salariés au plus, hors de son activité principale',
  'Pour son entreprise, dans son activité principale, ou une entreprise de plus de 5 salariés',
];
const DANS_LE_DOUTE = 'Dans le doute, choisissez une autre réponse : c’est la plus sûre.';
/* 2b-3 (annexe A.3) : trois questions désormais — l'introduction ne les
   compte plus. */
const INTRO_CHANTIER = 'Ces questions sont indépendantes : on peut répondre « Oui » à l’une et « Non » à une autre.';
const CONFIRMATION_CHANTIER = 'Bâtiment neuf ou transformation importante';
const DATE_JJ_MM = '\\d{2}/\\d{2}/\\d{4}';

/** La hauteur du bloc « À quel titre ? » (le parent de son sous-titre), ou
 *  `null` quand il n'existe pas. */
const hauteurDuBloc = () => page.evaluate(() => {
  const h = [...document.querySelectorAll('body *')]
    .find((e) => e.children.length === 0 && e.innerText === 'À quel titre ?' && !e.closest('[aria-hidden="true"]'));
  return h ? Math.round(h.parentElement.getBoundingClientRect().height * 10) / 10 : null;
});
const rangeeChantier = () => page.getByRole('button', { name: /^Le chantier : / }).first();
const hauteurDeLaRangee = async () => {
  const b = await rangeeChantier().boundingBox().catch(() => null);
  return b ? Math.round(b.height * 10) / 10 : null;
};
const libelleDeLaRangee = async () => net((await rangeeChantier().getAttribute('aria-label', { timeout: 3000 }).catch(() => '')) || '');
const feuilleOuverte = () => page.locator('[aria-modal="true"]').last();
const rangeesDeLaFeuille = async () => (await feuilleOuverte().locator('[role="button"]').evaluateAll((es) => es
  .map((e) => [e.getAttribute('aria-label') || '', e.getAttribute('aria-selected')]))).map(([l, s]) => [net(l), s]);
/* Les rangées de la feuille, visées par un DÉBUT d'étiquette qui s'arrête
   avant « 5 salariés » : l'étiquette y porte une espace insécable, qu'un
   sélecteur CSS écrit avec une espace ordinaire ne trouverait pas. */
const DEBUTS_DE_LA_FEUILLE = ['À titre privé', 'Pour une association', 'Pour son entreprise de 5', 'Pour son entreprise, dans son activité principale'];
const rangeeDeLaFeuille = (i) => feuilleOuverte().locator(`[role="button"][aria-label^="${DEBUTS_DE_LA_FEUILLE[i]}"]`).first();
/** Le compte de la ligne du haut, une fois qu'elle ne dit plus « mise à
 *  jour… » : `{ devis, entreprise }` (des nombres), ou des `null`. */
const compteDeLaLigne = async () => {
  const ok = await jusqua(async () => { const l = await libelleLigne(); return COMPTE.test(l) && !/mise à jour…/.test(l); }, DELAI_ECRITURE + 4000);
  const l = await libelleLigne();
  const m = COMPTE.exec(l);
  return ok && m ? { devis: nombre(m[1]), entreprise: nombre(m[2]), libelle: l } : { devis: null, entreprise: null, libelle: l };
};
const ecrituresDemo = () => page.evaluate(() => window.__opusEcritures);
/* Ouvrir la liste par la ligne du haut. Juste après une écriture, la ligne
   peut se redessiner entre le début et la fin de l'appui : on retouche UNE
   fois, et une liste qui ne s'ouvre toujours pas fait échouer la section —
   jamais une mesure faite sur l'écran d'en dessous. */
const ouvrirLaListe = async () => {
  for (let essai = 0; essai < 2 && !(await enCarte()); essai += 1) {
    await toucher(ligneHaut());
    await jusqua(enCarte, 3000);
  }
  if (!(await enCarte())) throw new Error('la liste « Pour le remettre » ne s’ouvre pas');
  await jusqua(async () => !/Calcul en cours|mise à jour…/.test(await texteLu()), 4000);
};
const fermerLaListe = async () => {
  await toucher(page.getByRole('button', { name: 'Revenir au devis', exact: true }).first());
  await jusqua(async () => !(await enCarte()), 4000);
};
const reponseVue = async (attendue) => jusqua(async () => {
  const t = await texteLu();
  return t.includes(attendue) && !t.includes(`${attendue}${EN_ROUTE_TITRE}`) && !t.includes(`${attendue}${EN_ECHEC_TITRE}`);
}, DELAI_ECRITURE + 4000);
const choisirAuCarnet = async (nom, cherche) => {
  await toucher(bouton('Choisir dans mon carnet'));
  await parLibelle('Chercher dans mon carnet').waitFor({ timeout: 6000 });
  await toucher(parLibelle('Chercher dans mon carnet'));
  await taper(cherche);
  await attendre(700);
  await toucher(page.locator(`[aria-label^="Choisir ${nom}"]`).first());
  await jusqua(async () => (await page.locator('[aria-modal="true"]').count()) === 0, 4000);
  await attendre(600);
};

await section('« À quel titre ? » sur « Rénovation salle de bains », à 393 : la proposition, la liste, la feuille, la route coupée, et la hauteur du bloc (2b-2)', async () => {
  const tailleAvant = page.viewportSize();
  await page.setViewportSize({ width: 393, height: 852 });
  await attendre(400);
  await allerAMesDevis();
  await ouvrirLeDevis('Rénovation salle de bains');
  await ecouterLaListe(true);
  const c0 = await compteDeLaLigne();
  exiger(c0.devis !== null && c0.devis >= 1, `la ligne « Pour le remettre » de « Rénovation » se lit (${c0.libelle})`);
  const hs = [];
  /* LA PROPOSITION : la fiche de Mme Martin est LUE « particulier ». */
  const t0 = await texteLu();
  hs.push(await hauteurDuBloc());
  verifier(`la proposition : « ${PROPOSITION_TITRE} », « Autre réponse » à gauche, « Oui, à titre privé » à droite — et aucun « Répondre »`,
    t0.includes(PROPOSITION_TITRE) && (await bouton('Autre réponse').count()) === 1
    && (await bouton('Oui, à titre privé').count()) === 1 && (await bouton('Répondre').count()) === 0,
    t0.slice(t0.indexOf('À quel titre ?'), t0.indexOf('À quel titre ?') + 160));
  await jugerCibles('« À quel titre ? », la proposition', (c) => /^(Autre réponse|Oui, à titre privé)$/.test(c.libelle));
  /* LA LISTE : le point « Dites à quel titre… », et son bouton qui FERME la
     carte et ouvre la feuille. */
  await ouvrirLaListe();
  const tl0 = await texteLu();
  verifier('la liste porte « Dites à quel titre ce client commande… » (règle d’Opus), et sous les mentions dues à un particulier, la phrase de prudence',
    tl0.includes(POINT_POUR_QUI) && tl0.includes(MENTIONS_PRUDENCE), tl0.slice(0, 600));
  await capture('2b2-liste-pour-qui');
  await toucher(parLibelle(BOUTON_POUR_QUI));
  const feuille = await jusqua(async () => (await page.locator('[aria-modal="true"]').count()) === 1
    && (await feuilleOuverte().innerText()).includes(QUESTION_TITRE), 4000);
  verifier(`« ${BOUTON_POUR_QUI} » ferme la liste et ouvre la feuille « ${QUESTION_TITRE} »`, !!feuille && !(await enCarte()));
  /* La croix : la DERNIÈRE « Fermer » de la feuille — la première est le
     voile, posé dessous sur tout l'écran (`FeuilleBas`). */
  await toucher(feuilleOuverte().locator('[aria-label="Fermer"]').last());
  await jusqua(async () => (await page.locator('[aria-modal="true"]').count()) === 0, 4000);
  /* « OUI, À TITRE PRIVÉ » ÉCRIT — la seule moitié qui écrit. L'écriture
     est RALENTIE (2,5 s) : « — enregistrement… » doit se voir, puis partir. */
  const e0 = await ecrituresDemo();
  await page.evaluate(() => { window.__opusPauseEcritures = 2500; });
  await toucher(bouton('Oui, à titre privé'));
  const enRoute = await jusqua(async () => (await texteLu()).includes(`${REPONSE_PRIVE}${EN_ROUTE_TITRE}`), 3000, 50);
  hs.push(await hauteurDuBloc());
  const lu = await reponseVue(REPONSE_PRIVE);
  await page.evaluate(() => { window.__opusPauseEcritures = null; });
  hs.push(await hauteurDuBloc());
  verifier(`« Oui, à titre privé » écrit (${(await ecrituresDemo()) - e0} écriture) : « ${REPONSE_PRIVE}${EN_ROUTE_TITRE} » pendant l’envoi, puis « ${REPONSE_PRIVE} » et « Changer »`,
    !!enRoute && !!lu && (await ecrituresDemo()) - e0 >= 1 && (await bouton('Changer').count()) === 1);
  /* LE POINT S'ÉTEINT, et la phrase des mentions suit la réponse VUE. */
  const c1 = await compteDeLaLigne();
  verifier(`la ligne « Pour le remettre » : « ce devis » perd son point (${c0.devis} → ${c1.devis}), « votre entreprise » garde les siens (${c0.entreprise} → ${c1.entreprise})`,
    c1.devis === c0.devis - 1 && c1.entreprise === c0.entreprise, `${c0.libelle} | ${c1.libelle}`);
  await ouvrirLaListe();
  const tl1 = await texteLu();
  verifier('…et la liste ne dit plus « Dites à quel titre… » ; sous les mentions, « Ce client commande à titre privé… »',
    !tl1.includes(POINT_POUR_QUI) && tl1.includes(MENTIONS_PRIVE) && !tl1.includes(MENTIONS_PRUDENCE), tl1.slice(0, 600));
  await fermerLaListe();
  /* LA FEUILLE : l'ordre protecteur, la réponse marquée, « Dans le doute… »
     sous la dernière. */
  await toucher(bouton('Changer'));
  await jusqua(async () => (await page.locator('[aria-modal="true"]').count()) === 1, 4000);
  await attendre(300);
  const rangs = (await rangeesDeLaFeuille()).filter(([l]) => ORDRE_DE_LA_FEUILLE.some((o) => l.startsWith(o)));
  const ordre = rangs.map(([l]) => ORDRE_DE_LA_FEUILLE.findIndex((o) => l.startsWith(o)));
  const tf = net(await feuilleOuverte().innerText());
  verifier(`la feuille : les quatre réponses dans l’ordre protecteur (${JSON.stringify(ordre)}), « À titre privé » choisie, « Dans le doute… » SOUS la dernière`,
    JSON.stringify(ordre) === '[0,1,2,3]' && rangs[0][1] === 'true' && rangs.slice(1).every(([, s]) => s !== 'true')
    && tf.indexOf(DANS_LE_DOUTE) > tf.indexOf(ORDRE_DE_LA_FEUILLE[3]) && tf.indexOf(ORDRE_DE_LA_FEUILLE[3]) > 0,
    JSON.stringify(rangs));
  await jugerCibles('la feuille « À quel titre ? »', (c) => ORDRE_DE_LA_FEUILLE.some((o) => net(c.libelle).startsWith(o)));
  await capture('2b2-feuille-a-quel-titre');
  /* LA ROUTE COUPÉE APRÈS UNE RÉPONSE (§3.8) : l'écriture ne revient pas.
     « — enregistrement… » ne doit PAS rester : il est calculé, pas mémorisé. */
  await page.evaluate(() => { window.__opusSuspendreEcritures = true; });
  await toucher(rangeeDeLaFeuille(3));
  const enRoute2 = await jusqua(async () => (await texteLu()).includes(`${REPONSE_PRO}${EN_ROUTE_TITRE}`), 3000, 50);
  hs.push(await hauteurDuBloc());
  const echec = await jusqua(async () => (await texteLu()).includes(`${REPONSE_PRO}${EN_ECHEC_TITRE}`), DELAI_ECRITURE + 6000);
  hs.push(await hauteurDuBloc());
  const tEchec = await texteLu();
  verifier(`une écriture qui ne revient pas : « ${EN_ROUTE_TITRE.trim()} » pendant l’envoi, puis « ${REPONSE_PRO}${EN_ECHEC_TITRE} » — et plus aucun « enregistrement… » à l’écran`,
    !!enRoute2 && !!echec && !tEchec.includes(EN_ROUTE_TITRE.trim()), tEchec.slice(tEchec.indexOf('À quel titre ?'), tEchec.indexOf('À quel titre ?') + 200));
  await capture('2b2-a-quel-titre-pas-enregistre');
  await page.evaluate(() => { window.__opusSuspendreEcritures = false; });
  await toucher(page.getByRole('button', { name: 'Réessayer', exact: true }).first());
  const repris = await reponseVue(REPONSE_PRO);
  hs.push(await hauteurDuBloc());
  verifier(`« Réessayer » : « ${REPONSE_PRO} », sans suffixe`, !!repris);
  /* LA PARTIE « VOTRE ENTREPRISE » RELUE : pour une réponse
     « professionnel », les mentions dues à un particulier ne sont plus
     comptées (sauf l'adresse de l'établissement) — le compte de la ligne
     change SANS qu'on rouvre « Mon entreprise ». */
  /* DEPUIS 2b-6 (24/11/2026), DÉCIDÉ EN LE DISANT : « ce devis » perd AUSSI
     le point du rang 14. « Rénovation salle de bains » coche la ventilation
     (cahier 2b-6 §3.9, T14), qu'aucun signe de qualité de la démonstration
     ne porte : à titre privé, la loi demande de dire si l'artisan détient un
     label RGE (`devis_energie_mentions`, « La loi ») ; pour un client qui
     commande pour son entreprise, le rang 14 se tait (T6 : L. 224-114 ne
     vise que le consommateur). C'est le SEUL point du devis qui suit cette
     réponse — la liste elle-même le dit : la phrase est là à titre privé
     (`tl1`, lue plus haut), et plus aucune phrase du rang 14 ensuite (`tl2`).
     La phrase est écrite ici en toutes lettres : les constantes du rang 14
     de ce fichier sont déclarées plus bas, après cette section. */
  const POINT_LABEL_A_TITRE_PRIVE = 'Dites si vous détenez un label RGE pour les travaux d’énergie cochés, et si un sous-traitant fera tout ou '
    + 'partie de ce devis : la loi le demande pour un client qui commande à titre privé.';
  const c2 = await compteDeLaLigne();
  verifier(`la réponse vue a changé : la partie « votre entreprise » est RELUE (${c1.entreprise} → ${c2.entreprise} points), « ce devis » ne perd que le point du label RGE (${c1.devis} → ${c2.devis} ; 2b-6, T6)`,
    c2.entreprise !== null && c2.entreprise < c1.entreprise && c2.devis === c1.devis - 1 && tl1.includes(POINT_LABEL_A_TITRE_PRIVE),
    `${c1.libelle} | ${c2.libelle}`);
  await ouvrirLaListe();
  const tl2 = await texteLu();
  verifier('…et la liste ne porte plus AUCUN point du rang 14 (le label RGE se tait pour un client qui commande pour son entreprise)',
    !tl2.includes('Dites si vous détenez un label RGE') && !tl2.includes('Dites quels travaux d’énergie'),
    tl2.slice(Math.max(0, tl2.indexOf(TITRE_LISTE)), Math.max(0, tl2.indexOf(TITRE_LISTE)) + 800));
  /* Les deux adresses de la démonstration sont complètes : pour une réponse
     « professionnel », il ne reste aucune mention due à un particulier, et la
     sous-partie (avec sa phrase) disparaît — la phrase de prudence aussi.
     L'avis, jamais compté, dit que la fiche est rangée parmi les
     particuliers. */
  verifier('…la liste : plus de sous-partie « Mentions dues à un particulier » (les adresses de la démonstration sont complètes), ni sa phrase de prudence ; '
    + 'l’avis « …votre carnet le range parmi les particuliers… » sous « À vérifier »',
  !tl2.includes('Mentions dues à un particulier') && !tl2.includes(MENTIONS_PRUDENCE) && !tl2.includes(MENTIONS_PRIVE)
    && tl2.includes(AVIS_FICHE_PARTICULIER) && tl2.indexOf(AVIS_FICHE_PARTICULIER) > tl2.indexOf('À vérifier'),
  tl2.slice(Math.max(0, tl2.indexOf(TITRE_LISTE)), Math.max(0, tl2.indexOf(TITRE_LISTE)) + 1400));
  await capture('2b2-liste-pour-son-entreprise');
  await fermerLaListe();
  /* « POUR SON ENTREPRISE » : la question 1 du chantier se tait. */
  await toucher(rangeeChantier());
  await jusqua(async () => (await texteLu()).includes(INTRO_CHANTIER), 4000);
  const tc = await texteLu();
  verifier('« pour son entreprise » : la carte « Le chantier » ne pose plus que la question TVA (régime réel)',
    !tc.includes('Pour les droits de votre client') && tc.includes('Pour la TVA'), tc.slice(tc.indexOf(INTRO_CHANTIER), tc.indexOf(INTRO_CHANTIER) + 300));
  await toucher(parLibelle('Revenir au devis'));
  await attendre(400);
  /* RETOUR À « À TITRE PRIVÉ » : la partie entreprise revient. */
  await toucher(bouton('Changer'));
  await jusqua(async () => (await page.locator('[aria-modal="true"]').count()) === 1, 4000);
  await toucher(rangeeDeLaFeuille(0));
  await reponseVue(REPONSE_PRIVE);
  hs.push(await hauteurDuBloc());
  const c3 = await compteDeLaLigne();
  verifier(`revenu à « à titre privé » : « votre entreprise » retrouve ses points (${c2.entreprise} → ${c3.entreprise})`, c3.entreprise === c1.entreprise, c3.libelle);
  noter('393 : hauteur du bloc (proposition, en route, lu, en route, pas enregistré, repris, revenu)', JSON.stringify(hs));
  verifier(`393 : la hauteur du bloc ne bouge pas, dans aucun de ses états (${JSON.stringify(hs)})`,
    hs.length === 7 && hs.every((h) => h !== null && Math.abs(h - hs[0]) < 0.5));
  await ecouterLaListe(false);
  await capture('2b2-renovation-a-titre-prive');
  await toucher(parLibelle('Revenir en arrière'));
  await jusqua(async () => !(await dansLaSaisie()), DELAI_ECRITURE + 3000);
  await page.setViewportSize(tailleAvant);
  await attendre(400);
});

await section('« Le chantier » sur « Rénovation salle de bains », à 393 : la carte, la confirmation, la date, « Non » d’un appui, et la hauteur de la rangée (2b-2)', async () => {
  const tailleAvant = page.viewportSize();
  await page.setViewportSize({ width: 393, height: 852 });
  await attendre(400);
  await allerAMesDevis();
  await ouvrirLeDevis('Rénovation salle de bains');
  const hr = [await hauteurDeLaRangee()];
  const l0 = await libelleDeLaRangee();
  exiger(/^Le chantier : Chantier ordinaire\. Ouvrir$/.test(l0), `la rangée de « Rénovation » dit « Chantier ordinaire » (${l0})`);
  const rb = await rangeeChantier().boundingBox();
  verifier(`la rangée « Le chantier » : une cible de 44 points au moins (${rb && Math.round(rb.width)} × ${rb && Math.round(rb.height)})`, !!rb && rb.height >= TOUCHE - 0.5);
  await toucher(rangeeChantier());
  await jusqua(async () => (await texteLu()).includes(INTRO_CHANTIER), 4000);
  const tc = await texteLu();
  verifier('la carte pose les trois questions, et le dit : « Ces questions sont indépendantes… », « Pour les droits de votre client », '
    + '« Pour la TVA », « Non (par défaut) », « Pour votre assurance », « Oui (par défaut) » (2b-3)',
  tc.includes(INTRO_CHANTIER) && tc.includes('Pour les droits de votre client') && tc.includes('Pour la TVA') && tc.includes('Non (par défaut)')
    && tc.includes('Pour votre assurance') && tc.includes('Oui (par défaut)'));
  await jugerCibles('la carte « Le chantier »', (c) => /^(Non|Oui : à confirmer|Non \(par défaut\)|Oui \(par défaut\)|Oui|Revenir au devis)$/.test(c.libelle));
  await capture('2b2-carte-chantier');
  /* « OUI » SE CONFIRME : rien n'est écrit avant « Je confirme ». */
  const e0 = await ecrituresDemo();
  await toucher(parLibelle('Oui : à confirmer'));
  await jusqua(async () => (await bouton('Je confirme').count()) === 1, 4000);
  await attendre(PAUSE_DEMO + 300);
  const tf = await texteLu();
  verifier(`« Oui » ouvre la confirmation « ${CONFIRMATION_CHANTIER} », « Garder « Non » » et « Je confirme » — et rien n’est écrit (${(await ecrituresDemo()) - e0})`,
    tf.includes(CONFIRMATION_CHANTIER) && (await bouton('Garder « Non »').count()) === 1 && (await ecrituresDemo()) === e0);
  await jugerCibles('la confirmation du bâtiment neuf', (c) => /^(Garder « Non »|Je confirme)$/.test(c.libelle));
  await capture('2b2-confirmation-chantier');
  await toucher(bouton('Je confirme'));
  const conf = await jusqua(async () => new RegExp(`Oui — confirmé le ${DATE_JJ_MM}`).test(await texteLu()), DELAI_ECRITURE);
  verifier('après « Je confirme » : « Oui — confirmé le JJ/MM/AAAA », la date posée par la base', !!conf);
  await toucher(parLibelle('Revenir au devis'));
  await attendre(500);
  hr.push(await hauteurDeLaRangee());
  const l1 = await libelleDeLaRangee();
  verifier(`la rangée : « Bâtiment neuf ou transformation importante, confirmé le … » (${l1})`,
    new RegExp(`^Le chantier : Bâtiment neuf ou transformation importante, confirmé le ${DATE_JJ_MM}\\. Ouvrir$`).test(l1));
  /* « NON » D'UN APPUI, l'écriture ralentie : la rangée dit « en route »
     sans changer de hauteur, puis « Chantier ordinaire » — la date part. */
  await toucher(rangeeChantier());
  await jusqua(async () => (await texteLu()).includes(INTRO_CHANTIER), 4000);
  await page.evaluate(() => { window.__opusPauseEcritures = 2500; });
  await toucher(page.locator('[aria-label="Non"]').first());
  await toucher(parLibelle('Revenir au devis'));
  const enRoute = await jusqua(async () => / — enregistrement…\. Ouvrir$/.test(await libelleDeLaRangee()), 2000, 50);
  hr.push(await hauteurDeLaRangee());
  const fini = await jusqua(async () => /^Le chantier : Chantier ordinaire\. Ouvrir$/.test(await libelleDeLaRangee()), DELAI_ECRITURE);
  await page.evaluate(() => { window.__opusPauseEcritures = null; });
  hr.push(await hauteurDeLaRangee());
  verifier('« Non » d’un appui, sans confirmation : « — enregistrement… » pendant l’envoi, puis « Chantier ordinaire » — la date est partie',
    !!enRoute && !!fini);
  noter('393 : hauteur de la rangée « Le chantier » (ordinaire, confirmé, en route, ordinaire)', JSON.stringify(hr));
  verifier(`393 : la rangée « Le chantier » ne change pas de hauteur (${JSON.stringify(hr)})`,
    hr.length === 4 && hr.every((h) => h !== null && Math.abs(h - hr[0]) < 0.5));
  await toucher(parLibelle('Revenir en arrière'));
  await jusqua(async () => !(await dansLaSaisie()), DELAI_ECRITURE + 3000);
  await page.setViewportSize(tailleAvant);
  await attendre(400);
});

await section('À 320 sur « Sol du séjour » : pas de bloc sans client, la proposition, la question, la feuille, et les hauteurs du bloc et de la rangée (2b-2)', async () => {
  const tailleAvant = page.viewportSize();
  await page.setViewportSize({ width: 320, height: 852 });
  await attendre(400);
  await allerAMesDevis();
  await ouvrirLeDevis('Sol du séjour');
  verifier('sans client, pas de bloc « À quel titre ? »', (await hauteurDuBloc()) === null);
  const hr = [await hauteurDeLaRangee()];
  const l0 = await libelleDeLaRangee();
  /* 2b-3 : « Sol du séjour » répond aussi « Oui » à la décennale. */
  exiger(/^Le chantier : Crée un bâtiment neuf : taux normal de TVA ; décennale : oui\. Ouvrir$/.test(l0), `« Sol du séjour » a répondu « Oui » à la question TVA (${l0})`);
  const hb = [];
  await choisirAuCarnet('Mme Martin', 'mart');
  hb.push(await hauteurDuBloc());
  verifier('Mme Martin choisie (fiche « particulier ») : la proposition', (await texteLu()).includes(PROPOSITION_TITRE));
  await choisirAuCarnet('SCI des Verlusses', 'verl');
  hb.push(await hauteurDuBloc());
  verifier('la SCI des Verlusses (fiche « entreprise ») : la question et « Répondre », jamais la proposition ni « Oui, à titre privé »',
    (await texteLu()).includes(QUESTION_TITRE) && (await bouton('Répondre').count()) === 1 && (await bouton('Oui, à titre privé').count()) === 0);
  await toucher(bouton('Répondre'));
  await jusqua(async () => (await page.locator('[aria-modal="true"]').count()) === 1, 4000);
  await attendre(300);
  const rangs = (await rangeesDeLaFeuille()).filter(([l]) => ORDRE_DE_LA_FEUILLE.some((o) => l.startsWith(o)));
  verifier(`la rangée la plus HAUTE de la feuille ne retire rien (« ${(rangs[0] || [''])[0].slice(0, 40)} »), et aucune n’est choisie`,
    rangs.length === 4 && rangs[0][0].startsWith(ORDRE_DE_LA_FEUILLE[0]) && rangs.every(([, s]) => s !== 'true'), JSON.stringify(rangs));
  await page.evaluate(() => { window.__opusPauseEcritures = 2500; });
  await toucher(rangeeDeLaFeuille(1));
  const enRoute = await jusqua(async () => (await texteLu()).includes(`${REPONSE_ASSO}${EN_ROUTE_TITRE}`), 3000, 50);
  hb.push(await hauteurDuBloc());
  await reponseVue(REPONSE_ASSO);
  await page.evaluate(() => { window.__opusPauseEcritures = null; });
  hb.push(await hauteurDuBloc());
  verifier(`« ${ORDRE_DE_LA_FEUILLE[1]} » : « — enregistrement… » pendant l’envoi, puis « ${REPONSE_ASSO} »`, !!enRoute);
  noter('320 : hauteur du bloc (proposition, question, en route, réponse)', JSON.stringify(hb));
  verifier(`320 : la hauteur du bloc ne bouge pas (${JSON.stringify(hb)})`, hb.every((h) => h !== null && Math.abs(h - hb[0]) < 0.5));
  /* LA RANGÉE À 320, son plus long résumé compris : les deux « Oui ». */
  await toucher(rangeeChantier());
  await jusqua(async () => (await texteLu()).includes(INTRO_CHANTIER), 4000);
  await toucher(parLibelle('Oui : à confirmer'));
  await jusqua(async () => (await bouton('Je confirme').count()) === 1, 4000);
  await toucher(bouton('Je confirme'));
  await jusqua(async () => new RegExp(`Oui — confirmé le ${DATE_JJ_MM}`).test(await texteLu()), DELAI_ECRITURE);
  await toucher(parLibelle('Revenir au devis'));
  await attendre(500);
  hr.push(await hauteurDeLaRangee());
  const l1 = await libelleDeLaRangee();
  verifier(`les deux « Oui » : « Bâtiment neuf, confirmé le … ; taux normal de TVA ; décennale : oui » (${l1})`,
    new RegExp(`^Le chantier : Bâtiment neuf, confirmé le ${DATE_JJ_MM} ; taux normal de TVA ; décennale : oui\\. Ouvrir$`).test(l1));
  await capture('2b2-sol-320');
  await toucher(rangeeChantier());
  await jusqua(async () => (await texteLu()).includes(INTRO_CHANTIER), 4000);
  await toucher(page.locator('[aria-label="Non"]').first());
  await toucher(parLibelle('Revenir au devis'));
  await jusqua(async () => /^Le chantier : Crée un bâtiment neuf : taux normal de TVA ; décennale : oui\. Ouvrir$/.test(await libelleDeLaRangee()), DELAI_ECRITURE);
  hr.push(await hauteurDeLaRangee());
  noter('320 : hauteur de la rangée « Le chantier » (TVA seule, les deux, TVA seule)', JSON.stringify(hr));
  verifier(`320 : la rangée « Le chantier » ne change pas de hauteur, son plus long résumé compris (${JSON.stringify(hr)})`,
    hr.length === 3 && hr.every((h) => h !== null && Math.abs(h - hr[0]) < 0.5));
  await toucher(parLibelle('Revenir en arrière'));
  await jusqua(async () => !(await dansLaSaisie()), DELAI_ECRITURE + 3000);
  await page.setViewportSize(tailleAvant);
  await attendre(400);
});

await section('« Sol du séjour », à 393 : le point d’une ligne à 10 % quand le chantier crée un bâtiment neuf, et « Revoir « Le chantier » » (2b-2)', async () => {
  const tailleAvant = page.viewportSize();
  await page.setViewportSize({ width: 393, height: 852 });
  await attendre(400);
  await allerAMesDevis();
  await ouvrirLeDevis('Sol du séjour');
  await ouvrirLaListe();
  const tl = await texteLu();
  const nb = tl.split(POINT_TAUX_NEUF).length - 1;
  verifier(`${nb} point(s) « Mettez cette ligne au taux normal… », « Par prudence », chacun avec « Ouvrir cette ligne » et « Revoir « Le chantier » »`,
    nb > 0 && tl.includes('Par prudence') && (await bouton('Revoir « Le chantier »').count()) > 0
    && (await page.getByRole('button', { name: /^Ouvrir cette ligne/ }).count()) >= nb, tl.slice(0, 600));
  await jugerLaCarte('la liste de « Sol du séjour »');
  await capture('2b2-liste-taux-neuf');
  await toucher(bouton('Revoir « Le chantier »'));
  await jusqua(async () => (await texteLu()).includes(INTRO_CHANTIER), 4000);
  /* 2b-3 : deux « Oui » choisis — la question TVA ET celle de la décennale
     (« Sol du séjour » répond « Oui » aux deux). */
  verifier('« Revoir « Le chantier » » ouvre la carte, « ‹ Liste » en tête, le « Oui » de la question TVA choisi (et celui de la décennale)',
    (await texteLu()).includes('‹ Liste') && (await page.locator('[aria-label="Oui"][aria-selected="true"]').count()) === 2);
  /* « CHANGEZ VOTRE RÉPONSE » : « Non » à la question TVA, puis « ‹ Liste » —
     les points s'éteignent. */
  /* Le « Non » de la question TVA : le DEUXIÈME — depuis 2b-3, le dernier
     est celui de la décennale. */
  await toucher(page.locator('[aria-label="Non"]').nth(1));
  await attendre(PAUSE_DEMO + 400);
  await toucher(parLibelle('Revenir à la liste de ce qu’il manque'));
  await jusqua(enCarte, 4000);
  const eteint = await jusqua(async () => { const t = await texteLu(); return !t.includes(POINT_TAUX_NEUF) && !/Calcul en cours|mise à jour…/.test(t); }, DELAI_ECRITURE + 4000);
  verifier('« Non » à la question TVA, puis « ‹ Liste » : la liste y ramène, et les points « …taux normal… » sont éteints', !!eteint);
  await fermerLaListe();
  await toucher(parLibelle('Revenir en arrière'));
  await jusqua(async () => !(await dansLaSaisie()), DELAI_ECRITURE + 3000);
  await page.setViewportSize(tailleAvant);
  await attendre(400);
});

/* ======================================================================== */
/*  2b-3 — LES LIGNES : LA RÉPARATION URGENTE, LA DÉCENNALE, L'ÉCHÉANCE     */
/*  (cahier 2b-3 v3, §5.5)                                                  */
/* ======================================================================== */
/* Ce qu'elles mesurent, et pourquoi ICI, avant « Supprimer ce brouillon » :
   « Sol du séjour » y est encore (« Oui » à la décennale), « Rénovation salle
   de bains » n'a pas encore répondu à la question de la décennale (le point
   « Répondre dans « Le chantier » » ne se voit que là), et l'option
   « Peinture du plafond », la zone « Rez-de-chaussée », la pièce « Cuisine »
   et la réserve sont posées.
     - la carte d'un poste : QUATRE interrupteurs à 393 et à 320, chacun de
       44 points par sa boîte, le sous-titre « Pour les droits de votre
       client », aucun débordement ; une option, une zone, une pièce, une
       réserve : aucun interrupteur d'urgence (§5.5, 1 et 2) ;
     - rien ne saute sous le doigt : l'interrupteur garde son `y`, le risque
       paraît DESSOUS et part à l'extinction (3) ;
     - l'écriture : un appui = une écriture qui porte la marque ; un prix
       tapé puis l'appui : la base porte les deux (4) ;
     - la liste : « · réparation urgente » AVANT le total, dans l'étiquette
       parlée aussi (5) ; une ligne neuve où l'on n'a touché que l'urgence
       reste « Incomplète » (6) ; la garde de sortie attend l'écriture (12) ;
     - « Le chantier » : la troisième question, « Non » à gauche, le `x` de
       « Non » égal dans les trois questions, la hauteur de la rangée égale
       dans tous ses états à 393 et à 320, et « Répondre dans « Le
       chantier » » qui ouvre la carte AVEC la question dans la fenêtre (8) ;
     - « Pour le remettre » : la date de l'attestation effacée, puis
       l'assurance retirée — les trois clés du rang 11, leur nature, leur
       bouton, aucun second bouton sur l'attestation ; « Mon entreprise »
       ouverte sur « Assurances », refermée : UNE relecture, le point éteint,
       la ligne du haut à la même hauteur (9) ; la ligne d'état de
       l'assurance mesurée par sa BOÎTE, jamais par `innerText` (10) ;
     - « Conditions » : la question de l'échéance toujours là, « Validité de
       l'offre » qui ne bouge pas quand l'acompte s'enregistre, les deux
       pastilles sur une rangée à 320 et rien de choisi d'office, la ligne
       « pourquoi », « Choisir le moment du paiement », l'urgence qui éteint
       le point, l'option qui le rallume, et la carte refermée puis rouverte
       sans écriture d'en-tête (11).
   Les textes attendus sont écrits EN TOUTES LETTRES (annexe A du cahier) :
   une mesure qui les importerait du code ne vérifierait rien.

   CE QUI EST POSÉ PAR L'API, ET LE DIT : la date de l'attestation effacée,
   l'assurance retirée puis remise passent par `api.enregistrerAssurance` et
   `api.retirerAssurance`, dans la page — les MÊMES fonctions que la fiche
   « Mon entreprise » appelle ; le calendrier de la date de fin n'est pas ce
   que ces sections mesurent. */
const LIBELLE_URGENCE_ATTENDU = 'Réparation urgente expressément demandée par le client';
/* Précisée le 13/11 (décision R2 du propriétaire) : « pour répondre à
   l'urgence ». */
const AIDE_URGENCE_ATTENDUE = 'Seulement le strict nécessaire pour répondre à l’urgence, dans un entretien ou une '
  + 'réparation que votre client vous a expressément demandés, chez lui : s’il commande à titre privé, il n’aura pas '
  + 'de droit de rétractation pour cette ligne.';
const RISQUE_URGENCE_DEBUT = 'Si ce n’est pas vraiment le cas, c’est vous qui prenez le risque : le client peut se rétracter';
const DEPUIS_URGENCE_ATTENDU = 'Ce devis vient d’une demande d’urgence : ne marquez une ligne que si elle remplit les '
  + 'conditions ci-dessous, et seulement le strict nécessaire.';
const SOUS_TITRE_URGENCE = 'Pour les droits de votre client';
const Q3_SOUS_TITRE = 'Pour votre assurance';
const Q3_QUESTION = 'Ces travaux peuvent-ils engager votre garantie décennale ?';
const POINT_DECENNALE = 'Joignez dans « Mon entreprise » votre attestation décennale et sa date de fin, ou répondez « Non » '
  + 'dans « Le chantier » si ces travaux ne peuvent pas engager votre décennale.';
const POINT_ATTESTATION_DATE = 'Écrivez dans « Mon entreprise » la date de fin de votre attestation décennale : sans elle, '
  + 'Opus ne sait pas si l’attestation jointe est encore valable.';
const POINT_ATTESTATION = 'Joignez dans « Mon entreprise » votre attestation décennale et sa date de fin : la loi demande de '
  + 'la joindre à ce devis, puisque ses travaux peuvent engager cette garantie.';
const POINT_SIGNATURE = 'Choisissez « Dès le 8e jour » pour l’acompte ou les arrhes : signé chez le client, ce devis '
  + 'pourrait n’autoriser aucun paiement avant, et Opus ne sait pas où il le sera.';
const ECHEANCE_ETIQUETTE = 'Quand le client paie-t-il cette somme ?';
const POURQUOI_SANS_REPONSE = 'Dites d’abord à quel titre ce client commande : sans réponse, Opus compte le 8e jour.';
const POURQUOI_OPTION = 'Une option n’est jamais une réparation urgente : tant que ce devis en porte une, comptez le 8e jour.';
const AIDE_ECHEANCE_URGENCE = 'Toutes les lignes chiffrées de ce devis sont marquées « réparation urgente » : pour elles, '
  + 'la règle du 8e jour ne s’applique pas. Si une ligne ne l’est pas vraiment, retirez sa marque : un paiement reçu trop '
  + 'tôt permettrait au client d’annuler le contrat.';
const COMPLETER_ASSURANCES = 'Compléter dans « Mon entreprise » : Assurances';
const REPONDRE_CHANTIER = 'Répondre dans « Le chantier »';
const RETOUR_CHANTIER_LISTE = 'Revenir à la liste de ce qu’il manque';
const ASSURANCE_DEMO = 'demo-assurance-1';

const interrupteurUrgence = () => page.getByRole('switch', { name: new RegExp(`^${LIBELLE_URGENCE_ATTENDU}`) }).first();
const boiteDe = async (loc) => {
  const b = await loc.boundingBox().catch(() => null);
  return b ? { x: Math.round(b.x * 10) / 10, y: Math.round(b.y * 10) / 10, l: Math.round(b.width * 10) / 10, h: Math.round(b.height * 10) / 10 } : null;
};
/** La boîte du texte (une FEUILLE du DOM, hors gabarits cachés) qui commence par `debut`. */
const boiteDuTexte = (debut) => page.evaluate((d) => {
  const plat = (x) => (x || '').replace(/[\u00a0\u202f]/g, ' ').replace(/\s+/g, ' ').trim();
  /* Un sous-titre (`accessibilityRole="header"`) est rendu en `h1`…`h6` par
     react-native-web : il faut le chercher aussi. */
  const e = [...document.querySelectorAll('div, span, h1, h2, h3, h4, h5, h6')].find((x) => x.children.length === 0
    && plat(x.innerText).startsWith(plat(d)) && !x.closest('[aria-hidden="true"]'));
  if (!e) return null;
  const b = e.getBoundingClientRect();
  return { y: b.y, bas: b.bottom, h: b.height, l: b.width, fenetre: window.innerHeight };
}, debut);
/** La ligne de la base de démonstration dont la désignation commence par `debut`, dans le devis `objet`. */
const ligneEnBase = (objet, debut) => page.evaluate(async ({ o, d }) => {
  const api = window.__opusModule('src/lib/api.js');
  const l = await api.mesDevis();
  const dv = (l.devis || []).find((x) => x.objet === o);
  if (!dv) return null;
  const r = await api.unDevis(dv.id);
  const li = (r.lignes || []).find((x) => (x.designation || '').startsWith(d));
  return li ? { urgence: li.urgence, prix: li.prixUnitaireCentimes, engageDecennale: r.devis.engageDecennale } : null;
}, { o: objet, d: debut });
const champPrix = () => page.getByLabel(/^(Prix unitaire HT|Taux horaire \(HT\)|Prix unitaire)$/).first();
const ecrituresEnRepos = async () => jusqua(async () => !/enregistrement…|Enregistrement en cours/.test(await texteLu()), DELAI_ECRITURE + 3000);
const hauteurLigneHaut = async () => { const b = await ligneHaut().boundingBox().catch(() => null); return b ? Math.round(b.height * 10) / 10 : null; };
const assurancesDemo = () => page.evaluate(async () => {
  const api = window.__opusModule('src/lib/api.js');
  const f = await api.monEmetteur();
  return (f.assurances || []).map((a) => ({ ...a }));
});
/** La rangée d'une assurance dans « Mon entreprise » : sa boîte, et la boîte de SA ligne d'état — la feuille dont le
 *  texte EST l'état, cherchée dans la rangée (E-I5 : jamais `innerText` de la rangée, qui lit aussi le texte rogné). */
const ligneDEtatDeLAssurance = () => page.evaluate(() => {
  const plat = (x) => (x || '').replace(/[\u00a0\u202f]/g, ' ').replace(/\s+/g, ' ').trim();
  const r = document.querySelector('[aria-label$="Modifier cette assurance"]');
  if (!r) return null;
  const br = r.getBoundingClientRect();
  const etat = [...r.querySelectorAll('div, span')].find((x) => x.children.length === 0
    && /^(Valable jusqu’au \d\d\/\d\d\/\d{4}|Sans date de fin|Expirée le \d\d\/\d\d\/\d{4}|Attestation non jointe · (valable jusqu’au \d\d\/\d\d\/\d{4}|sans date de fin|expirée le \d\d\/\d\d\/\d{4}))$/.test(plat(x.innerText)));
  if (!etat) return { rangee: { y: br.y, bas: br.bottom }, etat: null };
  const be = etat.getBoundingClientRect();
  return {
    rangee: { y: br.y, bas: br.bottom, l: br.width },
    etat: { texte: plat(etat.innerText), y: be.y, bas: be.bottom, h: be.height, l: be.width },
    largeur: window.innerWidth,
    etiquette: plat(r.getAttribute('aria-label')),
    texteRangee: plat(r.innerText),
  };
});

/* LE COMPTE DES BROUILLONS AVANT LES SECTIONS 2b-3 (§5.5, 13) : la
   section des invariants, après la dernière d'entre elles, exige le même. */
const BROUILLONS_AVANT_2B3 = { liste: null };
const brouillonsDeMesDevis = async () => {
  await allerAMesDevis();
  await jusqua(async () => (await page.locator('button[aria-label^="Ouvrir le brouillon "]').count()) > 0, 8000);
  await attendre(600);
  return page.locator('button[aria-label^="Ouvrir le brouillon "]').evaluateAll((es) => es.map((e) => e.getAttribute('aria-label')));
};
await section('2b-3 : le compte des brouillons AVANT les sections 2b-3 (§5.5, 13)', async () => {
  BROUILLONS_AVANT_2B3.liste = await brouillonsDeMesDevis();
  noter('les brouillons avant les sections 2b-3', JSON.stringify(BROUILLONS_AVANT_2B3.liste));
  verifier(`des brouillons à compter (${BROUILLONS_AVANT_2B3.liste.length})`, BROUILLONS_AVANT_2B3.liste.length >= 4);
});

await section('2b-3 : un devis venu d’une URGENCE — « Ce devis vient d’une demande d’urgence… » au-dessus de l’interrupteur, ÉTEINT (§5.5, 7)', async () => {
  await toucher(page.getByRole('tab', { name: /^Découvrir/ }));
  await attendre(900);
  await toucher(page.getByRole('tab', { name: 'Pour moi' }));
  await attendre(900);
  await toucher(page.getByRole('button', { name: /^En cours/ }));
  const faire = page.getByLabel(`Faire un devis pour la demande de ${URGENCE.nom}`, { exact: true });
  exiger((await faire.count()) === 1, `l’urgence de ${URGENCE.nom} est acceptée (« Faire un devis »)`);
  await toucher(faire.first());
  /* Sa fiche existe déjà (la section « Pour moi » l'a créée) : « Faire un
     devis » montre la fiche, et « Choisir … pour le devis en cours » ouvre
     le devis de l'urgence — ou la saisie s'ouvre directement. */
  const choisir = page.getByLabel(`Choisir ${URGENCE.nom} pour le devis en cours`, { exact: true });
  await jusqua(async () => (await dansLaSaisie()) || (await choisir.count()) > 0, 8000);
  if (!(await dansLaSaisie()) && (await choisir.count()) > 0) {
    await toucher(choisir.first());
    await page.getByText(BANDEAU).first().waitFor({ timeout: 8000 });
  }
  await attendre(600);
  exiger((await dansLaSaisie()) && /depuis une urgence du \d\d\/\d\d\/\d{4}/.test(await texteLu()), 'le devis de l’urgence est ouvert');
  const e0 = await ecrituresDemo();
  await toucher(parLibelle('Ajouter un premier poste chiffré'));
  exiger(await carteOuverte(), 'la carte d’un poste neuf est ouverte');
  await interrupteurUrgence().scrollIntoViewIfNeeded();
  await attendre(400);
  const depuis = await boiteDuTexte(DEPUIS_URGENCE_ATTENDU);
  const sw = await boiteDe(interrupteurUrgence());
  const fois = ((await texteLu()).split('Ce devis vient d’une demande d’urgence').length - 1);
  verifier(`la ligne « ${DEPUIS_URGENCE_ATTENDU.slice(0, 48)}… », UNE fois, AU-DESSUS de l’interrupteur (${depuis && Math.round(depuis.bas)} ≤ ${sw && sw.y})`,
    !!depuis && !!sw && depuis.bas <= sw.y + 0.5 && fois === 1);
  verifier('…et l’interrupteur est ÉTEINT : jamais allumé d’office', (await interrupteurUrgence().getAttribute('aria-checked')) === 'false');
  await capture('2b3-depuis-une-urgence');
  await fermerCarte();
  await attendre(PAUSE_DEMO + 400);
  verifier(`la carte refermée VIERGE : rien d’incomplet, rien d’écrit (${(await ecrituresDemo()) - e0})`,
    !/Incomplète/.test(await texteLu()) && (await ecrituresDemo()) === e0);
  await toucher(parLibelle('Revenir en arrière'));
  await jusqua(async () => !(await dansLaSaisie()), DELAI_ECRITURE + 3000);
});

await section('2b-3 : la carte d’un poste — « Réparation urgente », quatre interrupteurs à 393 et à 320, rien ne saute, l’écriture, la liste, la ligne incomplète, la garde (§5.5, 1 à 6 et 12)', async () => {
  const tailleAvant = page.viewportSize();
  for (const largeur of [393, 320]) {
    await page.setViewportSize({ width: largeur, height: 852 });
    await attendre(400);
    await allerAMesDevis();
    await ouvrirLeDevis('Rénovation salle de bains');
    await ouvrirRangee('Pose de faïence murale');
    exiger(await carteOuverte(), `${largeur} : la carte de « Pose de faïence murale » est ouverte`);
    const noms = await page.getByRole('switch').evaluateAll((es) => es.map((e) => (e.getAttribute('aria-label') || '').split('.')[0]));
    verifier(`${largeur} : QUATRE interrupteurs, l’urgence en dernier (${noms.join(' | ')})`,
      noms.length === 4 && noms[3] === LIBELLE_URGENCE_ATTENDU && noms.slice(0, 3).join('|') === 'Main-d’œuvre|Fourniture non comprise|Offert');
    const boites = await page.getByRole('switch').evaluateAll((es) => es.map((e) => { const b = e.getBoundingClientRect(); return [Math.round(b.width), Math.round(b.height)]; }));
    verifier(`${largeur} : chacun de 44 points au moins par sa BOÎTE (${JSON.stringify(boites)})`,
      boites.length === 4 && boites.every(([l, h]) => l >= TOUCHE - 0.5 && h >= TOUCHE - 0.5));
    const tCarte = await texteLu();
    verifier(`${largeur} : le sous-titre « ${SOUS_TITRE_URGENCE} » et l’aide FIXE, mot pour mot ; aucune ligne « vient d’une demande d’urgence » (devis ouvert à la main)`,
      tCarte.includes(SOUS_TITRE_URGENCE) && tCarte.includes(net(AIDE_URGENCE_ATTENDUE)) && !tCarte.includes('Ce devis vient d’une demande d’urgence'));
    const sousTitre = await boiteDuTexte(SOUS_TITRE_URGENCE);
    const bu = await boiteDe(interrupteurUrgence());
    verifier(`${largeur} : le sous-titre est AU-DESSUS de l’interrupteur (${sousTitre && Math.round(sousTitre.bas)} ≤ ${bu && bu.y})`,
      !!sousTitre && !!bu && sousTitre.bas <= bu.y + 0.5);
    const deborde = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 0.5);
    verifier(`${largeur} : aucun débordement horizontal`, !deborde);
    await capture(`2b3-carte-poste-${largeur}`);
    if (largeur === 393) {
      /* 3. RIEN NE SAUTE SOUS LE DOIGT, et le risque paraît DESSOUS. */
      await interrupteurUrgence().scrollIntoViewIfNeeded();
      await attendre(400);
      const avant = await boiteDe(interrupteurUrgence());
      const e0 = await ecrituresDemo();
      const a0 = (await annonces()).length;
      await toucher(interrupteurUrgence());
      await ecrituresEnRepos();
      await attendre(PAUSE_DEMO + 300);
      const apres = await boiteDe(interrupteurUrgence());
      const risque = await boiteDuTexte(RISQUE_URGENCE_DEBUT);
      verifier(`allumé : l’interrupteur garde son y (${avant && avant.y} → ${apres && apres.y}) et sa hauteur à 2 points près (${avant && avant.h} → ${apres && apres.h})`,
        !!avant && !!apres && Math.abs(avant.y - apres.y) < 0.5 && apres.h <= avant.h + 2
        && (await interrupteurUrgence().getAttribute('aria-checked')) === 'true');
      verifier(`…le risque paraît SOUS la rangée (${risque && Math.round(risque.y)} ≥ ${apres && Math.round(apres.y + apres.h)}), et l’aide de la rangée n’a pas changé`,
        !!risque && !!apres && risque.y >= apres.y + apres.h - 0.5
        && (await interrupteurUrgence().getAttribute('aria-label')).includes(AIDE_URGENCE_ATTENDUE.slice(0, 60)));
      const lues = (await annonces()).slice(a0);
      verifier(`…et il s’ANNONCE à VoiceOver (${lues.length} annonce(s))`, lues.some((a) => a.startsWith(RISQUE_URGENCE_DEBUT)), JSON.stringify(lues).slice(0, 200));
      /* 4. UN APPUI = UNE ÉCRITURE, qui porte la marque. */
      const enBase1 = await ligneEnBase('Rénovation salle de bains', 'Pose de faïence murale');
      verifier(`un appui = UNE écriture (${(await ecrituresDemo()) - e0}), et la base porte la marque`, (await ecrituresDemo()) - e0 === 1 && !!enBase1 && enBase1.urgence === true);
      await capture('2b3-urgence-allumee');
      await toucher(interrupteurUrgence());
      await ecrituresEnRepos();
      await attendre(PAUSE_DEMO + 300);
      const eteint = await boiteDe(interrupteurUrgence());
      verifier('éteint : le risque part, l’interrupteur n’a pas bougé', !(await boiteDuTexte(RISQUE_URGENCE_DEBUT)) && !!eteint && Math.abs(eteint.y - avant.y) < 0.5
        && (await interrupteurUrgence().getAttribute('aria-checked')) === 'false');
      /* Un prix TAPÉ (champ pas quitté), puis l'appui : la base porte les deux. */
      const prixAvant = (await ligneEnBase('Rénovation salle de bains', 'Pose de faïence murale')).prix;
      await viderEtTaper(champPrix(), '61');
      await toucher(interrupteurUrgence());
      await ecrituresEnRepos();
      await attendre(PAUSE_DEMO + 600);
      const enBase2 = await ligneEnBase('Rénovation salle de bains', 'Pose de faïence murale');
      verifier(`un prix tapé, puis l’appui : la base porte LES DEUX (prix ${enBase2 && enBase2.prix}, marque ${enBase2 && enBase2.urgence})`,
        !!enBase2 && enBase2.prix === 6100 && enBase2.urgence === true);
      /* 5. LA LISTE : « · réparation urgente » AVANT le total. */
      await fermerCarte();
      await ecrituresEnRepos();
      const rangee = page.locator('button[aria-label^="Pose de faïence murale"]').first();
      const lbl = net((await rangee.getAttribute('aria-label')) || '');
      const tRangee = net(sansIcones(await rangee.innerText()));
      const iMarque = tRangee.indexOf('réparation urgente');
      /* Le TOTAL est le DERNIER montant de la rangée (le détail porte aussi
         le prix unitaire, avant la marque). */
      const montantsRangee = [...tRangee.matchAll(/\d,\d\d €/g)];
      const iTotal = montantsRangee.length ? montantsRangee[montantsRangee.length - 1].index : -1;
      verifier(`la rangée : « · réparation urgente » AVANT le total (« ${tRangee} »)`, iMarque > 0 && iTotal > iMarque && tRangee.includes('· réparation urgente'));
      verifier(`…l’étiquette parlée la dit (« ${lbl} »)`, /, réparation urgente, ouvrir$/.test(lbl));
      const rs = await rangees();
      const r = rs.find((x) => x.libelle.startsWith('Pose de faïence murale'));
      verifier(`…et la liste lit toujours son total (${r && r.total})`, !!r && r.total !== null);
      await capture('2b3-rangee-urgente');
      /* On remet le prix et on éteint : rien ne doit rester de la mesure. */
      await ouvrirRangee('Pose de faïence murale');
      await viderEtTaper(champPrix(), String(prixAvant / 100).replace('.', ','));
      await toucher(interrupteurUrgence());
      await ecrituresEnRepos();
      await attendre(PAUSE_DEMO + 600);
      const remis = await ligneEnBase('Rénovation salle de bains', 'Pose de faïence murale');
      exiger(!!remis && remis.prix === prixAvant && remis.urgence === false, 'le prix et la marque de la faïence sont REMIS');
      /* 2. UNE OPTION : trois interrupteurs ; une zone, une pièce, une réserve : aucun interrupteur d'urgence. */
      await fermerCarte();
      await ecrituresEnRepos();
      await toucher(page.locator('button[aria-label^="Option : Peinture du plafond"]').first());
      exiger(await carteOuverte(), 'la carte de l’option « Peinture du plafond » est ouverte');
      const nomsOption = await page.getByRole('switch').evaluateAll((es) => es.map((e) => (e.getAttribute('aria-label') || '').split('.')[0]));
      verifier(`une OPTION : trois interrupteurs, aucun d’urgence, aucun sous-titre (${nomsOption.join(' | ')})`,
        nomsOption.length === 3 && !nomsOption.includes(LIBELLE_URGENCE_ATTENDU) && !(await texteLu()).includes(SOUS_TITRE_URGENCE));
      await fermerCarte();
      for (const [quoi, selecteur] of [['une zone', 'button[aria-label^="Rez-de-chaussée"]'], ['une pièce', 'button[aria-label^="Cuisine"]'],
        ['une réserve', 'button[aria-label^="Réserve : Accès au compteur"]']]) {
        await toucher(page.locator(selecteur).first());
        exiger(await carteOuverte(), `la carte (${quoi}) est ouverte`);
        verifier(`${quoi} : aucun interrupteur d’urgence, aucun sous-titre « ${SOUS_TITRE_URGENCE} »`,
          (await interrupteurUrgence().count()) === 0 && !(await texteLu()).includes(SOUS_TITRE_URGENCE));
        await fermerCarte();
      }
      /* 6. UNE LIGNE NEUVE où l'on n'a touché QUE l'urgence : elle reste
         « Incomplète » — pas de disparition muette. */
      const e1 = await ecrituresDemo();
      await toucher(parLibelle('Ajouter un poste chiffré'));
      await toucher(interrupteurUrgence());
      await fermerCarte();
      await attendre(PAUSE_DEMO + 400);
      verifier(`une ligne neuve où l’on n’a touché que l’urgence reste « Incomplète », sans écriture (${(await ecrituresDemo()) - e1})`,
        /Incomplète/.test(await texteLu()) && (await ecrituresDemo()) === e1);
      await toucher(page.getByLabel(/incomplète\. La compléter$/).first());
      await toucher(parLibelle('Retirer cette ligne'));
      await toucher(parLibelle('Confirmer : retirer cette ligne'));
      verifier('…retirée, plus rien d’incomplet', !(await carteOuverte()) && !/Incomplète/.test(await texteLu()));
      /* 12. LA GARDE DE SORTIE : la marque touchée, la carte fermée, puis la
         barre du bas — l'écriture est en route, la garde l'attend, puis part. */
      await ouvrirRangee('Pose de faïence murale');
      await page.evaluate(() => { window.__opusPauseEcritures = 4000; });
      await toucher(interrupteurUrgence());
      await fermerCarte();
      await toucher(page.getByRole('tab', { name: 'Accueil' }));
      const attente = await jusqua(async () => (await texteLu()).includes('Enregistrement avant de partir'), 3000, 50);
      const resteLa = await dansLaSaisie();
      const parti = await jusqua(async () => !(await dansLaSaisie()), DELAI_ECRITURE + 4000);
      await page.evaluate(() => { window.__opusPauseEcritures = null; });
      const marque = await ligneEnBase('Rénovation salle de bains', 'Pose de faïence murale');
      verifier('la garde : « Enregistrement avant de partir… », l’écran attend l’écriture de la marque, puis part — et la marque est en base',
        !!attente && resteLa && !!parti && !!marque && marque.urgence === true);
      /* …et on l'éteint de nouveau. */
      await allerAMesDevis();
      await ouvrirLeDevis('Rénovation salle de bains');
      await ouvrirRangee('Pose de faïence murale');
      await toucher(interrupteurUrgence());
      await fermerCarte();
      await ecrituresEnRepos();
      await attendre(PAUSE_DEMO + 400);
      exiger((await ligneEnBase('Rénovation salle de bains', 'Pose de faïence murale')).urgence === false, 'la marque de la faïence est ÉTEINTE');
    } else {
      await fermerCarte();
    }
    await toucher(parLibelle('Revenir en arrière'));
    await jusqua(async () => !(await dansLaSaisie()), DELAI_ECRITURE + 3000);
  }
  await page.setViewportSize(tailleAvant);
  await attendre(400);
});

await section('2b-3 : « Pour le remettre » — l’attestation décennale (date effacée, assurance retirée), « Mon entreprise » sur Assurances, la ligne d’état de l’assurance par sa BOÎTE, et « Répondre dans « Le chantier » » (§5.5, 8 à 10)', async () => {
  const tailleAvant = page.viewportSize();
  await ecouterLaListe(true);
  const avantTout = await assurancesDemo();
  exiger(avantTout.length === 1 && avantTout[0].id === ASSURANCE_DEMO && !!avantTout[0].valide_jusquau && !!avantTout[0].attestation_chemin,
    'la démonstration porte UNE décennale jointe et datée');
  const dateFin = avantTout[0].valide_jusquau;
  /* LA DATE EFFACÉE (par l'API, voir l'en-tête). */
  await page.evaluate(async (id) => { await window.__opusModule('src/lib/api.js').enregistrerAssurance({ valide_jusquau: null }, id); }, ASSURANCE_DEMO);
  exiger(!(await assurancesDemo())[0].valide_jusquau, 'la date de fin de l’attestation est effacée');
  for (const largeur of [393, 320]) {
    await page.setViewportSize({ width: largeur, height: 852 });
    await attendre(400);
    /* « Rénovation » n'a pas répondu : `devis_decennale`, « Par prudence »,
       et le second bouton qui ouvre « Le chantier » SUR la question. */
    await allerAMesDevis();
    await ouvrirLeDevis('Rénovation salle de bains');
    await ouvrirLaListe();
    const tR = await texteLu();
    verifier(`${largeur} : « Rénovation » (sans réponse) — le point de la décennale, « Par prudence », « ${COMPLETER_ASSURANCES} » et « ${REPONDRE_CHANTIER} »`,
      tR.includes(POINT_DECENNALE) && !tR.includes(POINT_ATTESTATION_DATE) && !tR.includes(POINT_ATTESTATION)
      && (await page.getByLabel(COMPLETER_ASSURANCES, { exact: true }).count()) === 1
      && (await page.getByRole('button', { name: REPONDRE_CHANTIER, exact: true }).count()) === 1);
    await jugerLaCarte(`${largeur} : la liste de « Rénovation »`);
    await toucher(page.getByRole('button', { name: REPONDRE_CHANTIER, exact: true }).first());
    await jusqua(async () => (await texteLu()).includes(INTRO_CHANTIER), 4000);
    await attendre(500);
    const q3 = await boiteDuTexte(Q3_SOUS_TITRE);
    const q3q = await boiteDuTexte(Q3_QUESTION);
    const ouiDefaut = await boiteDe(page.locator('[aria-label="Oui (par défaut)"]').first());
    verifier(`${largeur} : ouverte par « ${REPONDRE_CHANTIER} », la question de la décennale est DANS LA FENÊTRE (sous-titre à ${q3 && Math.round(q3.y)}, `
      + `pastilles à ${ouiDefaut && ouiDefaut.y}, fenêtre ${q3 && q3.fenetre})`,
    !!q3 && !!q3q && !!ouiDefaut && q3.y >= 0 && q3q.bas <= q3.fenetre && ouiDefaut.y + ouiDefaut.h <= q3.fenetre
      && (await texteLu()).includes('‹ Liste'));
    await capture(`2b3-chantier-q3-${largeur}`);
    await toucher(parLibelle(RETOUR_CHANTIER_LISTE));
    await jusqua(enCarte, 4000);
    await fermerLaListe();
    await toucher(parLibelle('Revenir en arrière'));
    await jusqua(async () => !(await dansLaSaisie()), DELAI_ECRITURE + 3000);
    /* « Sol du séjour » a répondu « Oui » : `devis_attestation_date`, « Par
       prudence », SANS second bouton. */
    await allerAMesDevis();
    await ouvrirLeDevis('Sol du séjour');
    const hLigne0 = await hauteurLigneHaut();
    await ouvrirLaListe();
    const tS = await texteLu();
    const iDate = tS.indexOf(POINT_ATTESTATION_DATE);
    verifier(`${largeur} : « Sol du séjour » (« Oui ») — « Écrivez … la date de fin… », « Par prudence », un bouton vers les assurances, `
      + 'et AUCUN bouton vers « Le chantier »',
    iDate >= 0 && !tS.includes(POINT_DECENNALE) && tS.slice(Math.max(0, iDate - 40), iDate).includes('Par prudence')
      && (await page.getByLabel(COMPLETER_ASSURANCES, { exact: true }).count()) === 1
      && (await page.getByRole('button', { name: REPONDRE_CHANTIER, exact: true }).count()) === 0
      && (await page.getByRole('button', { name: 'Revoir « Le chantier »', exact: true }).count()) === 0, tS.slice(Math.max(0, iDate - 60), iDate + 60));
    await jugerLaCarte(`${largeur} : la liste de « Sol du séjour », date effacée`);
    /* 10. « MON ENTREPRISE » SUR ASSURANCES, et la ligne d'état « Sans date
       de fin » mesurée par sa BOÎTE. */
    const avantME = await lectures();
    await toucher(page.getByLabel(COMPLETER_ASSURANCES, { exact: true }).first());
    await parLibelle('Fermer « Mon entreprise »').waitFor({ timeout: 6000 });
    await attendre(900);
    const ligneEtat = await ligneDEtatDeLAssurance();
    verifier(`${largeur} : « Mon entreprise » s’ouvre sur « Assurances », et la ligne d’état « Sans date de fin » a sa BOÎTE dans la rangée `
      + `(${JSON.stringify(ligneEtat && ligneEtat.etat)})`,
    !!ligneEtat && !!ligneEtat.etat && ligneEtat.etat.texte === 'Sans date de fin' && ligneEtat.etat.h > 0
      && ligneEtat.etat.y >= ligneEtat.rangee.y - 0.5 && ligneEtat.etat.bas <= ligneEtat.rangee.bas + 0.5
      && ligneEtat.rangee.y >= 0 && ligneEtat.rangee.bas <= 852);
    await capture(`2b3-assurance-sans-date-${largeur}`);
    await toucher(parLibelle('Fermer « Mon entreprise »'));
    await jusqua(async () => (await lectures()) - avantME >= 1 && (await enCarte()), 4000);
    verifier(`${largeur} : la fermeture relit la liste UNE fois (${(await lectures()) - avantME})`, (await lectures()) - avantME === 1);
    await fermerLaListe();
    const hLigne1 = await hauteurLigneHaut();
    verifier(`${largeur} : la ligne du haut ne change pas de hauteur (${hLigne0} → ${hLigne1})`, hLigne0 !== null && hLigne0 === hLigne1);
    if (largeur === 393) noter('393 : hauteur de la ligne « Pour le remettre » de « Sol du séjour »', hLigne0);
    await toucher(parLibelle('Revenir en arrière'));
    await jusqua(async () => !(await dansLaSaisie()), DELAI_ECRITURE + 3000);
  }
  /* L'ASSURANCE RETIRÉE (par l'API) : `devis_attestation`, « La loi », sur
     « Sol du séjour » ; puis remise pendant que « Mon entreprise » est
     ouverte — sa fermeture relit UNE fois, et le point s'éteint. */
  await page.setViewportSize({ width: 393, height: 852 });
  await attendre(400);
  await page.evaluate(async (id) => { await window.__opusModule('src/lib/api.js').retirerAssurance(id); }, ASSURANCE_DEMO);
  exiger((await assurancesDemo()).length === 0, 'l’assurance de démonstration est retirée');
  await allerAMesDevis();
  await ouvrirLeDevis('Sol du séjour');
  const hAvant = await hauteurLigneHaut();
  await ouvrirLaListe();
  const tL = await texteLu();
  const iLoi = tL.indexOf(POINT_ATTESTATION);
  verifier('393 : l’assurance retirée — « Joignez … : la loi demande de la joindre… », « La loi », un bouton vers les assurances, aucun second bouton',
    iLoi >= 0 && tL.slice(Math.max(0, iLoi - 30), iLoi).includes('La loi') && !tL.includes(POINT_ATTESTATION_DATE)
    && (await page.getByLabel(COMPLETER_ASSURANCES, { exact: true }).count()) === 1
    && (await page.getByRole('button', { name: REPONDRE_CHANTIER, exact: true }).count()) === 0, tL.slice(Math.max(0, iLoi - 60), iLoi + 40));
  await jugerLaCarte('393 : la liste de « Sol du séjour », assurance retirée');
  await capture('2b3-attestation-absente');
  const avantME = await lectures();
  await toucher(page.getByLabel(COMPLETER_ASSURANCES, { exact: true }).first());
  await parLibelle('Fermer « Mon entreprise »').waitFor({ timeout: 6000 });
  await attendre(700);
  verifier('…« Mon entreprise » s’ouvre sur « Assurances », qui dit ce que demande un devis (« Aucune assurance déclarée. Opus n’en exige aucune pour votre fiche ; mais… »)',
    (await texteLu()).includes('Aucune assurance déclarée. Opus n’en exige aucune pour votre fiche ; mais un devis dont les travaux peuvent engager votre garantie décennale demande son attestation'));
  verifier(`…sans relire la liste (${(await lectures()) - avantME})`, (await lectures()) - avantME === 0);
  /* REMISE, avec sa date de fin (par l'API, comme la fiche l'enregistre). */
  const valeurs = Object.fromEntries(Object.entries(avantTout[0]).filter(([k]) => k !== 'id' && k !== 'created_at'));
  await page.evaluate(async (v) => { await window.__opusModule('src/lib/api.js').enregistrerAssurance(v); }, { ...valeurs, valide_jusquau: dateFin });
  await toucher(parLibelle('Fermer « Mon entreprise »'));
  await jusqua(async () => (await lectures()) - avantME >= 1 && (await enCarte()) && !/Calcul en cours|mise à jour…/.test(await texteLu()), 4000);
  const tApres = await texteLu();
  verifier(`remise, puis « Mon entreprise » fermée : UNE relecture (${(await lectures()) - avantME}), et le point de l’attestation s’ÉTEINT`,
    (await lectures()) - avantME === 1 && !tApres.includes(POINT_ATTESTATION) && !tApres.includes(POINT_ATTESTATION_DATE) && !tApres.includes(POINT_DECENNALE));
  await fermerLaListe();
  const hApres = await hauteurLigneHaut();
  verifier(`…la ligne du haut garde sa hauteur (${hAvant} → ${hApres})`, hAvant !== null && hAvant === hApres);
  /* 10, avec une date : « Valable jusqu'au … », par sa boîte, à 320. */
  await toucher(parLibelle('Revenir en arrière'));
  await jusqua(async () => !(await dansLaSaisie()), DELAI_ECRITURE + 3000);
  await page.setViewportSize({ width: 320, height: 852 });
  await attendre(400);
  /* Depuis le profil, « Mon entreprise » s'ouvre en LECTURE : la fiche (et
     ses rangées d'assurance) s'ouvre par « Modifier mes informations de
     devis » — refermée ensuite sans rien changer. */
  await toucher(page.getByRole('tab', { name: 'Profil' }));
  await attendre(900);
  await toucher(parLibelle('Mon entreprise : identité et informations de devis'));
  await parLibelle('Fermer « Mon entreprise »').waitFor({ timeout: 6000 });
  await toucher(bouton(/^(Compléter|Modifier) mes informations de devis$/));
  await page.locator('[aria-label$="Modifier cette assurance"]').first().waitFor({ timeout: 6000 });
  await page.locator('[aria-label$="Modifier cette assurance"]').first().scrollIntoViewIfNeeded();
  await attendre(500);
  const etatDate = await ligneDEtatDeLAssurance();
  verifier(`320 : la rangée de l’assurance remise — « Valable jusqu’au … » sur SA ligne, sa BOÎTE dans la rangée (${JSON.stringify(etatDate && etatDate.etat)})`,
    !!etatDate && !!etatDate.etat && /^Valable jusqu’au \d\d\/\d\d\/\d{4}$/.test(etatDate.etat.texte) && etatDate.etat.h > 0
    && etatDate.etat.y >= etatDate.rangee.y - 0.5 && etatDate.etat.bas <= etatDate.rangee.bas + 0.5 && etatDate.etat.l <= etatDate.largeur);
  await capture('2b3-assurance-datee-320');
  await toucher(parLibelle('Fermer « Mon entreprise »'));
  await attendre(500);
  /* Rien n'a été changé : si la fiche demande quand même, on quitte. */
  if ((await bouton('Quitter sans enregistrer').count()) > 0) await toucher(bouton('Quitter sans enregistrer'));
  await jusqua(async () => (await parLibelle('Fermer « Mon entreprise »').count()) === 0, 4000);
  verifier('…refermée sans rien changer, « Mon entreprise » part', (await parLibelle('Fermer « Mon entreprise »').count()) === 0);
  /* LA DÉCENNALE SANS FICHIER (relecture de 2b-3, E1 / P7) : le fichier
     retiré par l'API — comme une décennale redéclarée par « Ajouter une
     assurance » sans toucher aux boutons de l'attestation —, puis le chemin
     de E1 : le point « La loi — Joignez … » de « Sol du séjour », son bouton,
     et « Mon entreprise » ouverte en ÉDITION sur Assurances. La ligne d'état
     dit « Attestation non jointe · valable jusqu’au … » (sa BOÎTE dans la
     rangée), l'étiquette parlée la reprend, et « · attestation jointe »
     n'est nulle part dans la rangée. Puis le fichier remis. */
  const sansFichier = (await assurancesDemo())[0];
  await page.evaluate(async (id) => { await window.__opusModule('src/lib/api.js').enregistrerAssurance({ attestation_chemin: null }, id); }, sansFichier.id);
  exiger((await assurancesDemo()).length === 1 && !(await assurancesDemo())[0].attestation_chemin && (await assurancesDemo())[0].valide_jusquau === dateFin,
    'la décennale de démonstration est redéclarée SANS fichier, sa date gardée');
  for (const largeur of [393, 320]) {
    await page.setViewportSize({ width: largeur, height: 852 });
    await attendre(400);
    await allerAMesDevis();
    await ouvrirLeDevis('Sol du séjour');
    await ouvrirLaListe();
    const tNJ = await texteLu();
    const iNJ = tNJ.indexOf(POINT_ATTESTATION);
    verifier(`${largeur} : la décennale SANS fichier — le point « Joignez … : la loi demande de la joindre… », « La loi », et son bouton vers les assurances`,
      iNJ >= 0 && tNJ.slice(Math.max(0, iNJ - 30), iNJ).includes('La loi')
      && (await page.getByLabel(COMPLETER_ASSURANCES, { exact: true }).count()) === 1, tNJ.slice(Math.max(0, iNJ - 60), iNJ + 40));
    await toucher(page.getByLabel(COMPLETER_ASSURANCES, { exact: true }).first());
    await parLibelle('Fermer « Mon entreprise »').waitFor({ timeout: 6000 });
    await page.locator('[aria-label$="Modifier cette assurance"]').first().waitFor({ timeout: 6000 });
    await attendre(700);
    const nj = await ligneDEtatDeLAssurance();
    verifier(`${largeur} : …« Mon entreprise » sur Assurances : « Attestation non jointe · valable jusqu’au … » sur SA ligne, sa BOÎTE dans la rangée, `
      + `l’étiquette parlée la reprend, et « · attestation jointe » n’est pas dans la rangée (${JSON.stringify(nj && { etat: nj.etat, etiquette: nj.etiquette })})`,
    !!nj && !!nj.etat && /^Attestation non jointe · valable jusqu’au \d\d\/\d\d\/\d{4}$/.test(nj.etat.texte) && nj.etat.h > 0
      && nj.etat.y >= nj.rangee.y - 0.5 && nj.etat.bas <= nj.rangee.bas + 0.5 && nj.etat.l <= nj.largeur
      && nj.etiquette.includes(nj.etat.texte) && /^Assurance décennale, /.test(nj.etiquette)
      && !nj.texteRangee.includes('· attestation jointe') && !/^Valable/.test(nj.etat.texte));
    await capture(`2b3-assurance-non-jointe-${largeur}`);
    await toucher(parLibelle('Fermer « Mon entreprise »'));
    await attendre(500);
    if ((await bouton('Quitter sans enregistrer').count()) > 0) await toucher(bouton('Quitter sans enregistrer'));
    await jusqua(async () => (await parLibelle('Fermer « Mon entreprise »').count()) === 0 && (await enCarte()), 4000);
    await fermerLaListe();
    await toucher(parLibelle('Revenir en arrière'));
    await jusqua(async () => !(await dansLaSaisie()), DELAI_ECRITURE + 3000);
  }
  await page.evaluate(async (v) => { await window.__opusModule('src/lib/api.js').enregistrerAssurance({ attestation_chemin: v.chemin }, v.id); },
    { id: sansFichier.id, chemin: sansFichier.attestation_chemin });
  const fin = await assurancesDemo();
  exiger(fin.length === 1 && fin[0].valide_jusquau === dateFin && !!fin[0].attestation_chemin, 'la décennale de démonstration est REMISE, jointe et datée');
  await page.setViewportSize(tailleAvant);
  await attendre(400);
});

await section('2b-3 : « Le chantier » — la question de la décennale, « Non » à gauche, le x de « Non » égal, la hauteur de la rangée égale à 393 et à 320 (§5.5, 8)', async () => {
  const tailleAvant = page.viewportSize();
  for (const largeur of [393, 320]) {
    await page.setViewportSize({ width: largeur, height: 852 });
    await attendre(400);
    await allerAMesDevis();
    await ouvrirLeDevis('Rénovation salle de bains');
    const hr = [await hauteurDeLaRangee()];
    await toucher(rangeeChantier());
    await jusqua(async () => (await texteLu()).includes(INTRO_CHANTIER), 4000);
    const tc = await texteLu();
    verifier(`${largeur} : « ${Q3_SOUS_TITRE} », « ${Q3_QUESTION} »`, tc.includes(Q3_SOUS_TITRE) && tc.includes(Q3_QUESTION));
    const pastillesQ3 = await page.evaluate((sous) => {
      const plat = (x) => (x || '').replace(/[\u00a0\u202f]/g, ' ').trim();
      const titre = [...document.querySelectorAll('div, span, h1, h2, h3, h4, h5, h6')].find((x) => x.children.length === 0 && plat(x.innerText) === sous);
      if (!titre) return null;
      const yT = titre.getBoundingClientRect().y;
      return [...document.querySelectorAll('[role="button"][aria-label]')]
        .map((e) => ({ l: e.getAttribute('aria-label'), b: e.getBoundingClientRect(), sel: e.getAttribute('aria-selected') }))
        .filter((e) => e.b.y > yT && /^(Non|Oui|Oui \(par défaut\))$/.test(e.l))
        .slice(0, 2).map((e) => ({ l: e.l, x: Math.round(e.b.x), sel: e.sel }));
    }, Q3_SOUS_TITRE);
    /* À 393, « Rénovation » n'a pas répondu : « Oui (par défaut) ». À 320,
       la boucle de 393 a répondu « Oui » : la pastille dit « Oui ». */
    const ouiAttendu = largeur === 393 ? 'Oui (par défaut)' : 'Oui';
    verifier(`${largeur} : « Non » À GAUCHE, puis « ${ouiAttendu} », choisi (${JSON.stringify(pastillesQ3)})`,
      !!pastillesQ3 && pastillesQ3.length === 2 && pastillesQ3[0].l === 'Non' && pastillesQ3[1].l === ouiAttendu
      && pastillesQ3[0].x < pastillesQ3[1].x && pastillesQ3[1].sel === 'true');
    const xNon = await page.locator('[role="button"][aria-label^="Non"]').evaluateAll((es) => es.map((e) => Math.round(e.getBoundingClientRect().x * 10) / 10));
    verifier(`${largeur} : le x de « Non » est le MÊME dans les ${xNon.length} questions (${JSON.stringify(xNon)})`,
      xNon.length >= 2 && xNon.every((x) => Math.abs(x - xNon[0]) < 0.5));
    await jugerCibles(`${largeur} : la carte « Le chantier » à trois questions`, (c) => /^(Non|Oui : à confirmer|Non \(par défaut\)|Oui \(par défaut\)|Oui|Revenir au devis)$/.test(c.libelle));
    await capture(`2b3-chantier-trois-questions-${largeur}`);
    /* « NON » D'UN APPUI, l'écriture ralentie : en route, puis le résumé. */
    const e0 = await ecrituresDemo();
    await page.evaluate(() => { window.__opusPauseEcritures = 2500; });
    const nonQ3 = page.locator('[role="button"][aria-label="Non"]').last();
    await toucher(nonQ3);
    verifier(`${largeur} : « Non » s’écrit d’un appui, sans confirmation`, (await bouton('Je confirme').count()) === 0);
    await toucher(parLibelle('Revenir au devis'));
    const enRoute = await jusqua(async () => / — enregistrement…\. Ouvrir$/.test(await libelleDeLaRangee()), 2000, 50);
    hr.push(await hauteurDeLaRangee());
    const fini = await jusqua(async () => /décennale : non\. Ouvrir$/.test(await libelleDeLaRangee()), DELAI_ECRITURE);
    await page.evaluate(() => { window.__opusPauseEcritures = null; });
    hr.push(await hauteurDeLaRangee());
    verifier(`${largeur} : « — enregistrement… » pendant l’envoi, puis le résumé « … ; décennale : non » (${await libelleDeLaRangee()}), une écriture (${(await ecrituresDemo()) - e0})`,
      !!enRoute && !!fini && (await ecrituresDemo()) - e0 === 1);
    /* « Oui » de nouveau (sans confirmation non plus). */
    await toucher(rangeeChantier());
    await jusqua(async () => (await texteLu()).includes(INTRO_CHANTIER), 4000);
    await toucher(page.locator('[role="button"][aria-label="Oui"]').last());
    verifier(`${largeur} : « Oui » non plus ne demande pas de confirmation`, (await bouton('Je confirme').count()) === 0);
    await toucher(parLibelle('Revenir au devis'));
    await jusqua(async () => /décennale : oui\. Ouvrir$/.test(await libelleDeLaRangee()), DELAI_ECRITURE);
    hr.push(await hauteurDeLaRangee());
    noter(`${largeur} : hauteur de la rangée « Le chantier » (rien, en route, « non », « oui »)`, JSON.stringify(hr));
    verifier(`${largeur} : la rangée « Le chantier » ne change pas de hauteur (${JSON.stringify(hr)})`,
      hr.length === 4 && hr.every((h) => h !== null && Math.abs(h - hr[0]) < 0.5));
    await toucher(parLibelle('Revenir en arrière'));
    await jusqua(async () => !(await dansLaSaisie()), DELAI_ECRITURE + 3000);
  }
  await page.setViewportSize(tailleAvant);
  await attendre(400);
});

await section('2b-3 : « Conditions » — quand le client paie : la question toujours là, « Validité » qui ne bouge pas, « pourquoi », « Choisir le moment du paiement », l’urgence et l’option, la carte rouverte (§5.5, 11)', async () => {
  const tailleAvant = page.viewportSize();
  await page.setViewportSize({ width: 320, height: 852 });
  await attendre(400);
  await ecouterLaListe(true);
  const OBJET = 'Échéance (mesure)';
  const nouveauPoste = async (libelle, designation, prix) => {
    await toucher(parLibelle(libelle));
    await taper(designation);
    await toucher(parLibelle('forfait'));
    await viderEtTaper(parLibelle('Quantité'), '1');
    await viderEtTaper(parLibelle('Prix unitaire HT'), prix);
    await toucher(parLibelle('TVA à 20 %'));
    await fermerCarte();
    await ecrituresEnRepos();
    await attendre(PAUSE_DEMO + 400);
  };
  const ouvrirConditions = async () => {
    await toucher(page.getByLabel(/^Conditions : /).first());
    await page.getByText(ECHEANCE_ETIQUETTE, { exact: true }).first().waitFor({ timeout: 6000 });
    await attendre(500);
  };
  const fermerConditions = async () => {
    await toucher(parLibelle('Enregistrer les conditions et revenir au devis'));
    await ecrituresEnRepos();
    await attendre(PAUSE_DEMO + 400);
  };
  /* Le y d'un titre de la carte DANS SON CONTENU (le défilement retiré). */
  const yDansLaCarte = (t) => page.evaluate((titre) => {
    const plat = (x) => (x || '').replace(/[\u00a0\u202f]/g, ' ').trim();
    const e = [...document.querySelectorAll('div, span, h1, h2, h3, h4, h5, h6')].find((x) => x.children.length === 0 && plat(x.innerText) === titre && !x.closest('[aria-hidden="true"]'));
    if (!e) return null;
    let d = e.parentElement;
    while (d && !/(auto|scroll)/.test(getComputedStyle(d).overflowY)) d = d.parentElement;
    const r = e.getBoundingClientRect();
    return d ? Math.round((r.top - d.getBoundingClientRect().top + d.scrollTop) * 10) / 10 : null;
  }, t);
  const pastillesEcheance = () => page.evaluate(() => [...document.querySelectorAll('[role="button"]')]
    .filter((e) => /^(Dès le 8e jour( \(par défaut\))?|À la signature)$/.test(e.getAttribute('aria-label') || ''))
    .map((e) => { const b = e.getBoundingClientRect(); return { l: e.getAttribute('aria-label'), y: Math.round(b.y * 10) / 10, sel: e.getAttribute('aria-selected'), h: Math.round(b.height) }; }));

  await allerAMesDevis();
  await toucher(bouton('Nouveau devis'));
  await page.getByText(BANDEAU).first().waitFor({ timeout: 8000 });
  await attendre(600);
  await viderEtTaper(parLibelle('Objet du devis'), OBJET);
  await nouveauPoste('Ajouter un premier poste chiffré', 'Recherche de fuite', '120');
  /* LA QUESTION TOUJOURS LÀ, sans acompte ; rien de choisi d'office. */
  await ouvrirConditions();
  const p0 = await pastillesEcheance();
  verifier(`sans acompte : « ${ECHEANCE_ETIQUETTE} », deux pastilles sur UNE rangée à 320, aucune choisie (${JSON.stringify(p0)})`,
    p0.length === 2 && p0[0].l === 'Dès le 8e jour (par défaut)' && p0[1].l === 'À la signature' && Math.abs(p0[0].y - p0[1].y) < 0.5
    && p0.every((p) => p.sel === 'false' && p.h >= TOUCHE - 0.5));
  const yValidite0 = await yDansLaCarte('Validité de l’offre');
  await viderEtTaper(page.getByLabel(/^(Acompte ou arrhes|Acompte|Arrhes), en pour cent$/).first(), '30');
  await toucher(page.getByText(ECHEANCE_ETIQUETTE, { exact: true }).first());
  await attendre(PAUSE_DEMO + 400);
  const yValidite1 = await yDansLaCarte('Validité de l’offre');
  await fermerConditions();
  await ouvrirConditions();
  const yValidite2 = await yDansLaCarte('Validité de l’offre');
  verifier(`« Validité de l’offre » ne bouge pas quand l’acompte s’enregistre (${yValidite0} → ${yValidite1} → ${yValidite2})`,
    yValidite0 !== null && yValidite0 === yValidite1 && yValidite0 === yValidite2);
  /* « À LA SIGNATURE » : la pastille touchée reste à son y, et la ligne
     « pourquoi » (aucune réponse « à quel titre » encore). */
  /* La pastille d'abord AMENÉE à l'écran (l'appui la ferait défiler) : on
     mesure ce que le doigt voit bouger, pas le défilement. */
  await page.locator('[role="button"][aria-label="À la signature"]').first().scrollIntoViewIfNeeded();
  await attendre(500);
  const avantSig = (await pastillesEcheance()).find((p) => p.l === 'À la signature');
  await toucher(page.locator('[role="button"][aria-label="À la signature"]').first());
  await attendre(400);
  const apresSig = (await pastillesEcheance()).find((p) => p.l === 'À la signature');
  const tPourquoi = await texteLu();
  verifier(`« À la signature » : la pastille garde son y (${avantSig && avantSig.y} → ${apresSig && apresSig.y}), choisie, et la ligne « pourquoi » : « ${POURQUOI_SANS_REPONSE} »`,
    !!avantSig && !!apresSig && Math.abs(avantSig.y - apresSig.y) < 0.5 && apresSig.sel === 'true' && tPourquoi.includes(POURQUOI_SANS_REPONSE));
  verifier('…et aucun bouton qui proposerait de « marquer » des lignes', (await page.getByRole('button', { name: /marqu/i }).count()) === 0);
  await capture('2b3-conditions-signature');
  await fermerConditions();
  /* LA LISTE : le point de l'échéance, « Par prudence », et son bouton. */
  await ouvrirLaListe();
  const tL = await texteLu();
  const iSig = tL.indexOf(POINT_SIGNATURE);
  verifier('la liste : « Choisissez « Dès le 8e jour »… », « Par prudence », et « Choisir le moment du paiement »',
    iSig >= 0 && tL.slice(Math.max(0, iSig - 40), iSig).includes('Par prudence')
    && (await page.getByRole('button', { name: 'Choisir le moment du paiement', exact: true }).count()) === 1);
  await jugerLaCarte('la liste du devis « Échéance (mesure) »');
  await toucher(page.getByRole('button', { name: 'Choisir le moment du paiement', exact: true }).first());
  await page.getByText(ECHEANCE_ETIQUETTE, { exact: true }).first().waitFor({ timeout: 6000 });
  await attendre(700);
  const etiquette = await boiteDuTexte(ECHEANCE_ETIQUETTE);
  const sig = (await pastillesEcheance()).find((p) => p.l === 'À la signature');
  verifier(`« Choisir le moment du paiement » ouvre « Conditions » SUR l’échéance (y ${etiquette && Math.round(etiquette.y)}, fenêtre ${etiquette && etiquette.fenetre}), « À la signature » choisi`,
    !!etiquette && etiquette.y >= 0 && etiquette.bas <= etiquette.fenetre && !!sig && sig.sel === 'true');
  await toucher(parLibelle(RETOUR_LISTE_CONDITIONS));
  await jusqua(enCarte, 4000);
  await fermerLaListe();
  /* À TITRE PRIVÉ, LA LIGNE MARQUÉE : le point et la ligne « pourquoi »
     s'éteignent, l'aide de l'échéance devient celle de l'urgence. */
  await choisirAuCarnet('Mme Martin', 'mart');
  await toucher(bouton('Oui, à titre privé'));
  await reponseVue(REPONSE_PRIVE);
  await ouvrirRangee('Recherche de fuite');
  await toucher(interrupteurUrgence());
  await fermerCarte();
  await ecrituresEnRepos();
  await attendre(PAUSE_DEMO + 400);
  await ouvrirConditions();
  const tU = await texteLu();
  verifier('à titre privé et toutes les lignes marquées : plus de ligne « pourquoi », l’aide de l’urgence sous l’échéance',
    !tU.includes(POURQUOI_SANS_REPONSE) && !tU.includes(POURQUOI_OPTION) && !tU.includes('n’est marquée') && tU.includes(net(AIDE_ECHEANCE_URGENCE)));
  await fermerConditions();
  await ouvrirLaListe();
  verifier('…et le point de l’échéance s’éteint', !(await texteLu()).includes(POINT_SIGNATURE));
  await fermerLaListe();
  /* UNE OPTION : la ligne « Une option… » et le point reviennent. */
  await toucher(parLibelle('Ajouter une option'));
  await taper('Remplacement du siphon');
  await toucher(parLibelle('forfait'));
  await viderEtTaper(parLibelle('Quantité'), '1');
  await viderEtTaper(parLibelle('Prix unitaire HT'), '40');
  await toucher(parLibelle('TVA à 20 %'));
  await fermerCarte();
  await ecrituresEnRepos();
  await attendre(PAUSE_DEMO + 400);
  await ouvrirConditions();
  verifier(`une option ajoutée : la ligne « ${POURQUOI_OPTION.slice(0, 40)}… » revient`, (await texteLu()).includes(POURQUOI_OPTION));
  await fermerConditions();
  await ouvrirLaListe();
  verifier('…et le point de l’échéance aussi', (await texteLu()).includes(POINT_SIGNATURE));
  await fermerLaListe();
  /* E-B1 : FERMÉE PUIS ROUVERTE, « À la signature » reste choisi, et
     ouvrir la carte n'écrit RIEN dans l'en-tête. */
  const e0 = await ecrituresDemo();
  await ouvrirConditions();
  await attendre(PAUSE_DEMO + 400);
  const e1 = await ecrituresDemo();
  const sig2 = (await pastillesEcheance()).find((p) => p.l === 'À la signature');
  await fermerConditions();
  const e2 = await ecrituresDemo();
  verifier(`rouverte : « À la signature » toujours choisi, et aucune écriture d’en-tête à l’ouverture (${e1 - e0}) ni à la fermeture sans changement (${e2 - e1})`,
    !!sig2 && sig2.sel === 'true' && e1 === e0 && e2 === e1);
  /* On efface ce brouillon de mesure : « quatre devis à la fin ». */
  await toucher(bouton('Supprimer ce brouillon'));
  await toucher(bouton('Confirmer la suppression de ce brouillon'));
  await jusqua(async () => !(await dansLaSaisie()), 6000);
  verifier(`le brouillon « ${OBJET} » est supprimé`, !(await texte()).includes(OBJET));
  await page.setViewportSize(tailleAvant);
  await attendre(400);
});

/* 2c-2 — LES DEUX DÉCISIONS DU PROPRIÉTAIRE DU 30/11 AU SOIR, dans la carte
   « Conditions » :
     - « Un 2e appui retire » : toucher la pastille DÉJÀ choisie de l'échéance
       (« Dès le 8e jour » ou « À la signature ») retire le choix — AUCUNE
       pastille choisie ensuite, UNE écriture part, et la base relit VIDE
       (`null`) — pour tous les clients ;
     - « Oui, cette phrase » : pour un client « pour son entreprise » (la
       réponse « à quel titre » VALABLE), quand rien n'est choisi, l'aide
       « Rien de choisi : … » SOUS les deux pastilles ; jamais pour un
       particulier, ni quand la réponse ne vaut plus (un autre client choisi
       — la réponse BRUTE reste « pour son entreprise », elle ne vaut plus).
   La phrase est écrite EN TOUTES LETTRES : `verifier-devis` l'égale à
   `ECHEANCE_DE_L_ACOMPTE.rienDeChoisi` (la leçon T-C2 de 2b-5 : une copie
   qu'on changerait seule, ou avec la constante, se voit). La section crée
   SON brouillon et le supprime : l'invariant qui suit ne bouge pas. */
const RIEN_DE_CHOISI = 'Rien de choisi : le devis ne dira pas quand se paie cette somme.';
await section('2c-2 : « Conditions » — un second appui retire l’échéance (une écriture part, relue VIDE), et « Rien de choisi » sous les pastilles pour un client « pour son entreprise », jamais pour un particulier ni sur une réponse qui ne vaut plus (décisions du 30/11 au soir)', async () => {
  const tailleAvant = page.viewportSize();
  await page.setViewportSize({ width: 393, height: 852 });
  await attendre(400);
  await ecouterLaListe(true);
  const OBJET = 'Échéance retirée (mesure)';
  const ouvrirC = async () => {
    await toucher(page.getByLabel(/^Conditions : /).first());
    await page.getByText(ECHEANCE_ETIQUETTE, { exact: true }).first().waitFor({ timeout: 6000 });
    await attendre(500);
  };
  const fermerC = async () => {
    await toucher(parLibelle('Enregistrer les conditions et revenir au devis'));
    await ecrituresEnRepos();
    await attendre(PAUSE_DEMO + 400);
  };
  const pastillesE = () => page.evaluate(() => [...document.querySelectorAll('[role="button"]')]
    .filter((e) => /^(Dès le 8e jour( \(par défaut\))?|À la signature)$/.test(e.getAttribute('aria-label') || ''))
    .map((e) => { const b = e.getBoundingClientRect(); return { l: e.getAttribute('aria-label'), sel: e.getAttribute('aria-selected'), bas: b.bottom }; }));
  const choisies = async () => (await pastillesE()).filter((p) => p.sel === 'true').map((p) => p.l);
  /* La valeur RELUE dans la base de démonstration (`api.unDevis`) : `false`,
     `true`, `null` — ou « absent » / « illisible ». */
  const echeanceEnBase = () => page.evaluate(async (o) => {
    const api = window.__opusModule('src/lib/api.js');
    const l = await api.mesDevis();
    const dv = (l.devis || []).find((x) => x.objet === o);
    if (!dv) return 'absent';
    const r = await api.unDevis(dv.id);
    return r && r.devis ? { echeance: r.devis.acompteALaSignature, pourQui: r.devis.pourQui } : 'illisible';
  }, OBJET);
  const toucherPastille = async (l) => {
    await toucher(page.locator(`[role="button"][aria-label="${l}"]`).first());
    await ecrituresEnRepos();
    await attendre(PAUSE_DEMO + 400);
  };

  await allerAMesDevis();
  await toucher(bouton('Nouveau devis'));
  await page.getByText(BANDEAU).first().waitFor({ timeout: 8000 });
  await attendre(600);
  await viderEtTaper(parLibelle('Objet du devis'), OBJET);
  await toucher(parLibelle('Ajouter un premier poste chiffré'));
  await taper('Recherche de fuite');
  await toucher(parLibelle('forfait'));
  await viderEtTaper(parLibelle('Quantité'), '1');
  await viderEtTaper(parLibelle('Prix unitaire HT'), '120');
  await toucher(parLibelle('TVA à 20 %'));
  await fermerCarte();
  await ecrituresEnRepos();
  await attendre(PAUSE_DEMO + 400);

  /* 1. SANS CLIENT : « Dès le 8e jour (par défaut) », puis un SECOND appui
        sur la même pastille — elle n'est plus choisie, une écriture part, la
        base relit VIDE. Pas de phrase : aucune réponse « à quel titre ». */
  await ouvrirC();
  const p0 = await pastillesE();
  verifier(`sans client : deux pastilles, aucune choisie, et pas de « ${RIEN_DE_CHOISI} » (${JSON.stringify(p0.map((p) => [p.l, p.sel]))})`,
    p0.length === 2 && p0[0].l === 'Dès le 8e jour (par défaut)' && p0.every((p) => p.sel === 'false') && !(await texteLu()).includes(RIEN_DE_CHOISI));
  await toucherPastille('Dès le 8e jour (par défaut)');
  const b1 = await echeanceEnBase();
  verifier(`un premier appui sur « Dès le 8e jour (par défaut) » : choisie (${JSON.stringify(await choisies())}), relue FAUX en base (${JSON.stringify(b1)})`,
    JSON.stringify(await choisies()) === '["Dès le 8e jour"]' && b1 && b1.echeance === false);
  const e0 = await ecrituresDemo();
  await toucherPastille('Dès le 8e jour');
  const e1 = await ecrituresDemo();
  const b2 = await echeanceEnBase();
  const p2 = await pastillesE();
  verifier(`un SECOND appui sur « Dès le 8e jour » RETIRE le choix : aucune pastille choisie (${JSON.stringify(p2.map((p) => [p.l, p.sel]))}), `
    + `${e1 - e0} écriture partie, relue VIDE en base (${JSON.stringify(b2)}), « (par défaut) » revenu`,
    p2.length === 2 && p2.every((p) => p.sel === 'false') && p2[0].l === 'Dès le 8e jour (par défaut)' && e1 - e0 >= 1
    && b2 && b2.echeance === null && !(await texteLu()).includes(RIEN_DE_CHOISI));
  await toucherPastille('À la signature');
  const b3 = await echeanceEnBase();
  const e2 = await ecrituresDemo();
  await toucherPastille('À la signature');
  const e3 = await ecrituresDemo();
  const b4 = await echeanceEnBase();
  verifier(`« À la signature » : un appui la choisit (relue ${JSON.stringify(b3)}), un second la retire (${e3 - e2} écriture, relue ${JSON.stringify(b4)}, choisies ${JSON.stringify(await choisies())})`,
    b3 && b3.echeance === true && e3 - e2 >= 1 && b4 && b4.echeance === null && (await choisies()).length === 0);
  await fermerC();

  /* 2. « POUR SON ENTREPRISE, DANS SON ACTIVITÉ PRINCIPALE » : rien de
        choisi → la phrase, SOUS les pastilles et avant « Validité » ; un
        choix la fait taire ; un second appui la ramène, et la base relit
        VIDE. */
  await choisirAuCarnet('SCI des Verlusses', 'verl');
  await toucher(bouton('Répondre'));
  await jusqua(async () => (await page.locator('[aria-modal="true"]').count()) === 1, 4000);
  await attendre(300);
  await toucher(rangeeDeLaFeuille(3));
  await reponseVue(REPONSE_PRO);
  await ecrituresEnRepos();
  await ouvrirC();
  const tPro = await texteLu();
  const bPhrase = await boiteDuTexte(RIEN_DE_CHOISI);
  const yValidite = await boiteDuTexte('Validité de l’offre');
  const basPastilles = Math.max(...(await pastillesE()).map((p) => p.bas));
  verifier(`« pour son entreprise », rien de choisi : « ${RIEN_DE_CHOISI} », une fois, SOUS les pastilles (bas ${Math.round(basPastilles)}, `
    + `phrase y ${bPhrase && Math.round(bPhrase.y)}) et avant « Validité de l’offre » (y ${yValidite && Math.round(yValidite.y)}) ; la pastille sans « (par défaut) »`,
    tPro.split(RIEN_DE_CHOISI).length === 2 && !!bPhrase && !!yValidite && bPhrase.y >= basPastilles - 0.5 && bPhrase.bas <= yValidite.y
    && JSON.stringify((await pastillesE()).map((p) => p.l)) === '["Dès le 8e jour","À la signature"]');
  await capture('2c2-rien-de-choisi-pro');
  await toucherPastille('Dès le 8e jour');
  const b5 = await echeanceEnBase();
  verifier(`…« Dès le 8e jour » choisi : la phrase se tait (relue ${JSON.stringify(b5)})`,
    !(await texteLu()).includes(RIEN_DE_CHOISI) && b5 && b5.echeance === false && b5.pourQui === 'professionnel');
  await toucherPastille('Dès le 8e jour');
  const b6 = await echeanceEnBase();
  verifier(`…un second appui la retire : la phrase revient, une fois, et la base relit VIDE (${JSON.stringify(b6)})`,
    (await texteLu()).split(RIEN_DE_CHOISI).length === 2 && (await choisies()).length === 0 && b6 && b6.echeance === null);
  await fermerC();

  /* 3. UNE RÉPONSE QUI NE VAUT PLUS : un AUTRE client choisi — la réponse
        BRUTE reste « pour son entreprise » (relue en base), mais elle ne
        vaut que pour la SCI. La phrase ne la lit pas : elle se tait, et la
        pastille redit « (par défaut) ». */
  await choisirAuCarnet('Mme Martin', 'mart');
  await ecrituresEnRepos();
  await ouvrirC();
  const b7 = await echeanceEnBase();
  verifier(`un autre client (Mme Martin), la réponse brute toujours « ${b7 && b7.pourQui} » : pas de phrase, « Dès le 8e jour (par défaut) »`,
    !(await texteLu()).includes(RIEN_DE_CHOISI) && b7 && b7.pourQui === 'professionnel'
    && JSON.stringify((await pastillesE()).map((p) => p.l)) === '["Dès le 8e jour (par défaut)","À la signature"]');
  await fermerC();

  /* 4. UN PARTICULIER (« Oui, à titre privé ») : rien de choisi, pas de
        phrase — vide vaut le 8e jour, que la pastille dit « (par défaut) ». */
  await toucher(bouton('Oui, à titre privé'));
  await reponseVue(REPONSE_PRIVE);
  await ouvrirC();
  verifier('un particulier, rien de choisi : pas de phrase, « Dès le 8e jour (par défaut) »',
    !(await texteLu()).includes(RIEN_DE_CHOISI) && (await choisies()).length === 0
    && JSON.stringify((await pastillesE()).map((p) => p.l)) === '["Dès le 8e jour (par défaut)","À la signature"]');
  await fermerC();

  await toucher(bouton('Supprimer ce brouillon'));
  await toucher(bouton('Confirmer la suppression de ce brouillon'));
  await jusqua(async () => !(await dansLaSaisie()), 6000);
  verifier(`le brouillon « ${OBJET} » est supprimé`, !(await texte()).includes(OBJET));
  await page.setViewportSize(tailleAvant);
  await attendre(400);
});

await section('2b-3 : l’invariant de la démonstration — les sections 2b-3 ne laissent AUCUN brouillon derrière elles (§5.5, 13)', async () => {
  /* « Muret de clôture » (« rien ne manque ») et « Terrasse en bois »
     (exactement deux points) sont mesurés par les sections du lot 2b-1,
     plus bas : l'attestation de démonstration, effacée puis retirée par les
     sections 2b-3, y est revenue jointe et datée — sinon le rang 11 les
     aurait allumés. Les QUATRE brouillons semés par la démonstration sont
     comptés au départ (« quatre cartes de brouillon »).
     ICI, ce que le cahier appelle « quatre devis à la fin » : aucune section
     2b-3 n'en laisse un derrière elle — le compte est LE MÊME qu'avant la
     première d'entre elles. Le compte de la toute fin du passage ne le dit
     pas : des sections plus anciennes (lot 1, 2a, 2b-1, 2b-2) laissent les
     leurs (« Essai OP027 », « Plafond (mesure) », deux « sans objet » —
     mesuré le 13/11 : sept à la fin), et la dernière section passe sur
     l'entreprise d'essai, qui n'en a aucun. */
  const tailleAvant = page.viewportSize();
  await page.setViewportSize({ width: 390, height: 844 });
  await attendre(400);
  const objets = await brouillonsDeMesDevis();
  noter('les brouillons après les sections 2b-3', JSON.stringify(objets));
  verifier(`les sections 2b-3 ne laissent aucun brouillon : ${BROUILLONS_AVANT_2B3.liste ? BROUILLONS_AVANT_2B3.liste.length : '?'} avant, ${objets.length} après, les mêmes`,
    Array.isArray(BROUILLONS_AVANT_2B3.liste)
    && JSON.stringify([...objets].sort()) === JSON.stringify([...BROUILLONS_AVANT_2B3.liste].sort()));
  await page.setViewportSize(tailleAvant);
  await attendre(400);
});

await section('« Supprimer ce brouillon », deux appuis', async () => {
  await allerAMesDevis();
  /* CE QUI RESTE (relecture « textes », TEXTES8) : « Rénovation salle de
     bains » a des postes rangés depuis lui, « Sol du séjour » aucun. La
     phrase attendue est celle que la fonction rend sur les postes de la
     démonstration ENCORE EN BASE à cet instant. */
  const enBase = await postesEnBase();
  const attendueRenovation = phraseSuppressionDuBrouillon({ postes: enBase, postesEtat: 'ok', devisId: DEVIS_DEMO_IDS.renovation });
  exiger(/Les postes que vous en avez rangés dans votre base de postes restent\./.test(attendueRenovation),
    'au moins un poste de la démonstration vient encore de « Rénovation salle de bains »');
  await ouvrirLeDevis('Rénovation salle de bains');
  await toucher(bouton('Supprimer ce brouillon'));
  const tR = await texte();
  verifier('« Rénovation salle de bains » : le second appui dit que ses postes restent dans la base',
    tR.includes(net(attendueRenovation)), tR.slice(-400));
  await toucher(parLibelle('Revenir en arrière'));
  await jusqua(async () => !(await dansLaSaisie()), 8000);
  await attendre(800);
  const avant = await page.locator('button[aria-label^="Ouvrir le brouillon "]').count();
  await ouvrirLeDevis('Sol du séjour');
  await toucher(bouton('Supprimer ce brouillon'));
  verifier('le premier appui ne supprime rien, il demande', (await bouton('Confirmer la suppression de ce brouillon').count()) === 1 && await dansLaSaisie());
  /* « Sol du séjour » : les sections précédentes y ont peut-être rangé des
     postes (« Ajouter à ma base ») — l'attente se CALCULE sur la base telle
     qu'elle est, et la mesure dit quel cas elle a vu. Le cas « aucun poste »
     est éprouvé par `verifier-postes`, qui fait tourner la fonction. */
  const attendueSejour = phraseSuppressionDuBrouillon({ postes: await postesEnBase(), postesEtat: 'ok', devisId: DEVIS_DEMO_IDS.sejour });
  const tS = await texte();
  verifier(`« Sol du séjour » : le second appui dit ce que la fonction rend sur la base actuelle (${
    /restent\.$/.test(attendueSejour) ? 'des postes en viennent' : 'aucun poste n’en vient'})`,
    tS.includes(net(attendueSejour))
    && (/restent\.$/.test(attendueSejour) || !tS.includes('Les postes que vous en avez rangés')), attendueSejour);
  await toucher(bouton('Confirmer la suppression de ce brouillon'));
  await jusqua(async () => !(await dansLaSaisie()), 5000);
  await attendre(800);
  const apres = await page.locator('button[aria-label^="Ouvrir le brouillon "]').count();
  verifier(`la carte disparaît de « Mes devis » (${avant} → ${apres})`, apres === avant - 1 && !(await texte()).includes('Sol du séjour'));
  await capture('28-apres-suppression');
});

await section('Un devis neuf : « + Poste » sans défiler, et la sixième porte gardée', async () => {
  /* LE PREMIER POSTE SANS GLISSER (relecture « écran » des étapes 4 à 7,
     B5) : sous l'en-tête, la barre « Ajouter » tombait SOUS le pied et la
     barre du bas (y = 793 sur 844). Un devis vide porte « + Poste » dans
     son pied fixe. */
  await toucher(bouton('Nouveau devis'));
  await page.getByText(BANDEAU).first().waitFor({ timeout: 8000 });
  await attendre(600);
  const plus = parLibelle('Ajouter un premier poste chiffré');
  const b = await plus.boundingBox().catch(() => null);
  const barre = await page.getByRole('tab', { name: 'Accueil' }).boundingBox();
  verifier(`« + Poste » est à l’écran sans défiler, au-dessus de la barre du bas (y ${b && Math.round(b.y)}, h ${b && Math.round(b.height)} ; barre à ${barre && Math.round(barre.y)})`,
    !!b && !!barre && b.y + b.height <= barre.y + 0.5 && b.height >= TOUCHE - 0.5);
  appuis = 0;
  await toucher(plus);
  verifier('…et un appui ouvre la carte d’un poste', await carteOuverte());
  await taper('Ragréage');
  await toucher(parLibelle('mètre carré'));
  await fermerCarte();
  verifier('…qui s’ouvre avec un appui — et la ligne laissée incomplète l’est à l’écran', /Incomplète/.test(await texte()));
  /* LA SIXIÈME PORTE (bloquant A1) : « Nouveau client » → un nom déjà pris →
     sa fiche. Elle propose « Choisir ce client pour ce devis », JAMAIS
     « Faire un devis » — qui démontait la saisie sans la garde. */
  await toucher(bouton('Nouveau client'));
  await page.getByText('Nouveau client', { exact: true }).first().waitFor({ timeout: 6000 });
  await taper('Mme Martin');
  await attendre(600);
  await toucher(page.locator('[aria-label^="Vous avez déjà un client nommé Mme Martin"]').first());
  await attendre(900);
  verifier('la fiche existante, ouverte depuis la saisie, propose « Choisir ce client pour ce devis » — ni « Faire un devis » ni « Ses devis »',
    (await page.getByLabel('Choisir Mme Martin pour le devis en cours', { exact: true }).count()) === 1
    && (await page.getByLabel('Faire un devis pour Mme Martin', { exact: true }).count()) === 0
    && !(await texte()).includes('Ses devis'));
  await capture('28a-fiche-depuis-la-saisie');
  await toucher(parLibelle('Choisir Mme Martin pour le devis en cours'));
  await attendre(900);
  const t = await texte();
  verifier('…un appui la pose sur CE devis, et la ligne incomplète est toujours là', (await dansLaSaisie())
    && t.includes('Mme Martin · Charleval') && /Ragréage/.test(t) && /Incomplète/.test(t));
  /* Le lieu VIDE d'un devis neuf prend l'adresse du client — et le DIT
     (vérifié ici depuis le 29/10 : un devis venu d'une demande a déjà son
     lieu, la commune que le client a écrite). */
  verifier('…le lieu vide reçoit SON adresse', (await parLibelle('Ville du lieu des travaux').inputValue()) === 'Charleval'
    && (await parLibelle('Code postal du lieu des travaux').inputValue()) === '13350');
  verifier('…et le DIT', t.includes('Adresse du client reprise : modifiez-la si le chantier est ailleurs.'));
  await toucher(parLibelle('Revenir en arrière'));
  const bande = await jusqua(async () => /n’est pas complète/.test(await texte()), DELAI_ECRITURE + 3000);
  verifier('le retour passe par la garde : la ligne incomplète la retient', !!bande && await dansLaSaisie());
  await toucher(bouton('L’abandonner'));
  await jusqua(async () => !(await dansLaSaisie()), 6000);
  verifier('« L’abandonner » : on revient à « Mes devis »', !(await dansLaSaisie()));
});

await section('Le plafond : une ligne et une option refusées, la réduction retirée, puis la ligne baissée (lot 2a, reprise « écran »)', async () => {
  /* CE QUE LA REPRISE « ÉCRAN » DU LOT 2A A CORRIGÉ, mesuré au doigt :
       1. une ligne refusée par le plafond ne propose plus « Réessayer » (qui
          échouait à l'identique) : « La corriger », qui ouvre sa carte, et la
          carte dit pourquoi ; la refermer sans rien changer n'écrit RIEN ;
          une OPTION refusée le dit aussi (sa rangée ne disait rien) ; et une
          ligne refusée puis retirée ne compte plus au pied ;
       2. la réduction retirée, refusée par le plafond, repart TOUTE SEULE
          quand la ligne trop chère est baissée — la base et l'écran
          retombent d'accord, et VoiceOver l'entend ;
       3. chaque chemin a sa phrase : la ligne (sa quantité ou son prix),
          l'option (« options comprises »), l'en-tête (« la réduction
          d'avant »). Les phrases sont cherchées ici EN TOUTES LETTRES, jamais
          importées du code qu'on mesure. */
  const ecritures = () => page.evaluate(() => window.__opusEcritures);
  const enAttente = async () => jusqua(async () => !/enregistrement…|Enregistrement en cours/.test(await texteLu()), DELAI_ECRITURE + 3000);
  const nouveauPoste = async (libelle, designation, prix, { taux = true } = {}) => {
    await toucher(parLibelle(libelle));
    await taper(designation);
    await toucher(parLibelle('forfait'));
    await viderEtTaper(parLibelle('Quantité'), '1');
    await viderEtTaper(parLibelle('Prix unitaire HT'), prix);
    if (taux) await toucher(parLibelle('TVA à 20 %'));
    await fermerCarte();
    await enAttente();
    await attendre(PAUSE_DEMO + 400);
  };
  const lireDevis = () => page.evaluate(async () => {
    const api = window.__opusModule('src/lib/api.js');
    const l = await api.mesDevis();
    const d = (l.devis || []).find((x) => x.objet === 'Plafond (mesure)');
    if (!d) return null;
    const r = await api.unDevis(d.id);
    return { remise: r.devis.remiseCentiemes, lignes: r.lignes.map((x) => ({ d: x.designation, prix: x.prixUnitaireCentimes })) };
  });
  /* LES VIBRATIONS (relecture finale du lot 2a, ÉCRAN-F1 et F2) : `retour.echec`
     ne fait rien au navigateur — on le COMPTE, dans le module chargé. */
  const vibrations = () => page.evaluate(() => window.__opusVibrations || 0);
  exiger(await page.evaluate(() => {
    const ex = window.__opusModule('src/lib/retour.js');
    if (!ex || typeof ex.echec !== 'function') return false;
    if (!ex.opusCompte) {
      const avant = ex.echec;
      window.__opusVibrations = 0;
      Object.defineProperty(ex, 'echec', { configurable: true, enumerable: true, writable: true,
        value: (...r) => { window.__opusVibrations += 1; return avant(...r); } });
      Object.defineProperty(ex, 'opusCompte', { configurable: true, value: true });
    }
    return true;
  }), 'les vibrations d’échec se comptent (`retour.echec`, dans le module chargé)');
  const lireEnTete = () => page.evaluate(async () => {
    const api = window.__opusModule('src/lib/api.js');
    const l = await api.mesDevis();
    const d = (l.devis || []).find((x) => x.objet === 'Plafond (mesure)');
    if (!d) return null;
    const r = await api.unDevis(d.id);
    return { remise: r.devis.remiseCentiemes, validite: r.devis.validiteJours };
  });
  await toucher(bouton('Nouveau devis'));
  await page.getByText(BANDEAU).first().waitFor({ timeout: 8000 });
  await attendre(600);
  await viderEtTaper(parLibelle('Objet du devis'), 'Plafond (mesure)');
  /* 50 % d'abord : 90 000 000,00 € HT font alors 54 000 000,00 € TTC. */
  await toucher(page.getByLabel(/^Conditions : /).first());
  await viderEtTaper(parLibelle('Réduction, en pour cent'), '50');
  await toucher(parLibelle('Valable 30 jours'));
  await toucher(parLibelle('Enregistrer les conditions et revenir au devis'));
  await enAttente();
  await nouveauPoste('Ajouter un premier poste chiffré', 'Gros œuvre', '90000000');
  exiger(JSON.stringify(await lireDevis()) === JSON.stringify({ remise: 5000, lignes: [{ d: 'Gros œuvre', prix: 9000000000 }] }),
    'le brouillon « Plafond (mesure) » porte 50 % et le gros œuvre à 90 000 000,00 €');

  /* 1. LA LIGNE DE TROP. */
  await nouveauPoste('Ajouter un poste chiffré', 'Zéro de trop', '99999999,99', { taux: false });
  const corriger = await jusqua(async () => (await page.getByLabel('Ligne non enregistrée. La corriger', { exact: true }).count()) === 1, DELAI_ECRITURE + 3000);
  const t1 = await texte();
  verifier('la ligne qui fait passer le devis au-delà de la borne : « Non enregistrée — La corriger », et AUCUN « Réessayer »',
    !!corriger && (await page.getByLabel('Ligne non enregistrée. Réessayer', { exact: true }).count()) === 0 && !/Non enregistrée — Réessayer/.test(t1));
  verifier('…sa phrase dit le chemin d’une LIGNE : sa quantité ou son prix, et qu’Opus la renverra si c’est une autre ligne',
    /Avec cette ligne, le devis dépasserait 99 999 999,99 €, la plus grande somme qu’un devis peut porter : il y a sans doute un zéro de trop dans sa quantité ou son prix\. Si le zéro de trop est dans une autre ligne, corrigez celle-là : Opus renverra alors celle-ci tout seul\./.test(t1),
    (t1.match(/Avec cette ligne[^\n]*/) || ['(aucune)'])[0]);
  const bc = await parLibelle('Ligne non enregistrée. La corriger').boundingBox();
  verifier(`…« La corriger » est un vrai bouton de 44 points (${bc && Math.round(bc.width)} × ${bc && Math.round(bc.height)})`,
    !!bc && bc.height >= TOUCHE - 0.5 && bc.width >= TOUCHE - 0.5);
  await capture('32-plafond-ligne');
  await toucher(parLibelle('Ligne non enregistrée. La corriger'));
  const texteCarte = net(await page.evaluate((retour) => {
    let c = document.querySelector(`[aria-label="${retour}"]`);
    while (c && c.parentElement && getComputedStyle(c).position !== 'absolute') c = c.parentElement;
    return c ? c.innerText : '';
  }, RETOUR_CARTE));
  verifier('« La corriger » ouvre la CARTE de cette ligne, qui dit en tête « Non enregistrée. » et pourquoi — sans « Réessayer »',
    (await carteOuverte()) && /Non enregistrée\. Avec cette ligne, le devis dépasserait 99 999 999,99 €/.test(texteCarte)
    && !/Réessayer/.test(texteCarte), texteCarte.slice(0, 160));
  await capture('32a-plafond-carte');
  const e0 = await ecritures();
  await fermerCarte();
  await attendre(PAUSE_DEMO + 600);
  verifier(`…la refermer SANS RIEN CHANGER n’écrit rien (${(await ecritures()) - e0} écriture) — avant, la ligne repartait telle quelle, refusée pareil`,
    (await ecritures()) === e0);
  /* La garde, carte OUVERTE sur la ligne refusée : elle ferme la carte, et
     ne doit pas renvoyer la ligne non plus. */
  await toucher(parLibelle('Ligne non enregistrée. La corriger'));
  const e1 = await ecritures();
  await toucher(page.getByRole('tab', { name: 'Accueil' }));
  const garde = await jusqua(async () => /n’a pas pu être enregistrée/.test(await texte()), DELAI_ECRITURE + 3000);
  verifier(`la barre du bas, carte ouverte sur la ligne refusée : la garde le dit, l’écran ne part pas, et RIEN n’est renvoyé (${(await ecritures()) - e1})`,
    !!garde && (await dansLaSaisie()) && (await ecritures()) === e1);
  await toucher(bouton('Rester'));

  /* L'OPTION DE TROP : sa rangée dit son état, avec la phrase d'une option. */
  await nouveauPoste('Ajouter une option', 'Option trop chère', '99990000');
  /* VoiceOver dit ce qu'est la rangée : « Option non enregistrée », jamais « Ligne » (ÉCRAN-F4). */
  const optionLue = await jusqua(async () => (await page.getByLabel('Option non enregistrée. La corriger', { exact: true }).count()) === 1, DELAI_ECRITURE + 3000);
  verifier('l’option refusée s’annonce « Option non enregistrée. La corriger » — la ligne, toujours « Ligne … »',
    !!optionLue && (await page.getByLabel('Ligne non enregistrée. La corriger', { exact: true }).count()) === 1);
  const rangeeOption = net(await page.evaluate(() => {
    const b = document.querySelector('[aria-label^="Option : Option trop chère"]');
    return b ? b.parentElement.innerText : '';
  }));
  verifier('une OPTION refusée le dit SUR SA RANGÉE (avant : rien), avec la phrase d’une option — « options comprises »',
    /Non enregistrée — La corriger/.test(rangeeOption)
    && /Avec cette option, le devis, options comprises, dépasserait 99 999 999,99 €/.test(rangeeOption), rangeeOption.slice(0, 200));
  await jugerCibles('Les rangées refusées', (c) => /^(Ligne|Option) non enregistrée\. La corriger$/.test(c.libelle));
  /* SA GÉLULE GARDE SON REMPLISSAGE (ÉCRAN-F4) : le style « aligné » retirait la
     marge ET le remplissage — un texte de 135 points dans une gélule de 137,
     collé au bord arrondi. Seule la MARGE tombe dans le bloc des options. */
  const gelule = await page.evaluate(() => {
    const b = document.querySelector('[aria-label="Option non enregistrée. La corriger"]');
    if (!b) return null;
    const cs = getComputedStyle(b);
    const t = b.querySelector('div[dir], div') || b;
    const rb = b.getBoundingClientRect();
    const rt = [...b.querySelectorAll('*')].map((x) => x.getBoundingClientRect()).filter((r) => r.width > 0)
      .reduce((a, r) => ({ g: Math.min(a.g, r.left), d: Math.max(a.d, r.right) }), { g: Infinity, d: -Infinity });
    return { gauche: parseFloat(cs.paddingLeft), droite: parseFloat(cs.paddingRight), marge: parseFloat(cs.marginLeft),
      ecartG: rt.g - rb.left, ecartD: rb.right - rt.d, largeur: rb.width, t: !!t };
  });
  verifier(`…sa gélule garde son remplissage (${gelule && gelule.gauche} / ${gelule && gelule.droite} px ; le texte à ${gelule && Math.round(gelule.ecartG)} et `
    + `${gelule && Math.round(gelule.ecartD)} px des bords) — seule sa marge tombe (${gelule && gelule.marge} px)`,
  !!gelule && gelule.gauche >= 12 && gelule.droite >= 12 && gelule.ecartG >= 11 && gelule.ecartD >= 11 && gelule.marge === 0, JSON.stringify(gelule));
  await capture('32b-plafond-option');
  /* Les retirer : le pied ne les compte plus (avant : « 2 lignes non
     enregistrées », pour un devis tout en base). */
  for (const debut of ['Option : Option trop chère', 'Zéro de trop']) {
    await toucher(page.locator(`[aria-label^="${debut}"]`).first());
    await toucher(parLibelle('Retirer cette ligne'));
    await toucher(parLibelle('Confirmer : retirer cette ligne'));
    await attendre(500);
  }
  const p1 = await pied();
  verifier(`retirées, l’option et la ligne refusées ne comptent plus au pied (« ${p1.texte} »)`, !/non enregistrée/.test(p1.texte) && p1.centimes === 5400000000);

  /* 2 et 3. LA RÉDUCTION RETIRÉE, REFUSÉE ; PUIS LA LIGNE BAISSÉE. */
  await oublierAnnonces();
  await toucher(page.getByLabel(/^Conditions : /).first());
  await viderEtTaper(parLibelle('Réduction, en pour cent'), '');
  await toucher(parLibelle('Enregistrer les conditions et revenir au devis'));
  const bande = await jusqua(async () => ((await texte()).match(/La réduction n’a pas pu être changée\.[^\n]*/) || [])[0], DELAI_ECRITURE + 3000);
  verifier('retirer la réduction qui tenait le devis sous la borne : la bande dit le chemin de l’EN-TÊTE — « la réduction d’avant » —, '
    + 'jamais « un zéro de trop dans une ligne », et aucun « Réessayer »',
  /^La réduction n’a pas pu être changée\. Avec ce changement, le devis dépasserait 99 999 999,99 €, la plus grande somme qu’un devis peut porter : c’est la réduction d’avant qui le tenait en dessous\. Remettez-la, ou baissez d’abord la ligne trop chère — il y a sans doute un zéro de trop : Opus renverra alors ce changement tout seul\.$/.test(bande || '')
    && (await bouton('Réessayer').count()) === 0, bande || '(aucune bande)');
  await capture('33-plafond-reduction');
  verifier('…la base garde sa réduction de 50 % (l’écran ne la montre plus : la bande le dit)', (await lireDevis()).remise === 5000);
  /* UN AUTRE CHANGEMENT DE L'EN-TÊTE, APRÈS CE REFUS (relecture finale, ÉCRAN-F1
     = TC-4) : la validité partait AVEC la réduction refusée, était refusée avec
     elle, n'était nommée nulle part — et la garde laissait partir « sans elles ».
     Elle part SEULE, elle est en base, rien ne vibre ni ne s'annonce, et la bande
     ne parle toujours que de ce qui reste refusé : la réduction. */
  await oublierAnnonces();
  const v0 = await vibrations();
  const ev = await ecritures();
  await toucher(page.getByLabel(/^Conditions : /).first());
  await toucher(parLibelle('Valable 60 jours'));
  await toucher(parLibelle('Enregistrer les conditions et revenir au devis'));
  const enTeteValidite = await jusqua(async () => {
    const x = await lireEnTete();
    return x && x.validite === 60 && /La réduction n’a pas pu être changée\./.test(await texte()) ? x : null;
  }, DELAI_ECRITURE + 3000);
  await attendre(PAUSE_DEMO + 600);
  verifier(`la VALIDITÉ changée après le refus part SEULE (${(await ecritures()) - ev} écriture) : la base a 60 jours et garde sa réduction de 50 %, `
    + `la rangée dit « Valable 60 jours », la bande ne parle que de la réduction — et rien ne vibre (${(await vibrations()) - v0}) ni ne s’annonce`,
  !!enTeteValidite && enTeteValidite.remise === 5000 && (await ecritures()) - ev === 1 && (await vibrations()) === v0
    && (await annonces()).length === 0 && /Valable 60 jours/.test(net(await page.getByLabel(/^Conditions : /).first().getAttribute('aria-label'))),
  JSON.stringify({ enTete: enTeteValidite, annonces: await annonces() }));
  await capture('33b-plafond-validite');
  /* La garde : elle nomme ce qui n'est pas en base — la réduction —, et son bouton
     ne dit plus « sans elles » quand aucune ligne n'est en cause. */
  await toucher(page.getByRole('tab', { name: 'Accueil' }));
  const gardeEnTete = await jusqua(async () => ((await texte()).match(/La réduction n’a pas pu être changée\.[^\n]*\n[^\n]*/) || [])[0]
    && (await bouton('Quitter sans l’enregistrer').count()) === 1, DELAI_ECRITURE + 3000);
  verifier('…la garde : « La réduction n’a pas pu être changée. », « Rester » / « Quitter sans l’enregistrer » — plus « Quitter sans elles » '
    + 'quand aucune ligne n’est en cause ; l’écran ne part pas',
  !!gardeEnTete && (await bouton('Quitter sans elles').count()) === 0 && (await dansLaSaisie()));
  await capture('33c-plafond-garde');
  await toucher(bouton('Rester'));
  await attendre(400);
  const e2 = await ecritures();
  await ouvrirRangee('Gros œuvre');
  await viderEtTaper(parLibelle('Prix unitaire HT'), '1000');
  await fermerCarte();
  const partie = await jusqua(async () => !/La réduction n’a pas pu être changée/.test(await texte()) && !/enregistrement…/.test(await texteLu()), 2 * DELAI_ECRITURE);
  await attendre(PAUSE_DEMO + 800);
  const apres = await lireDevis();
  verifier(`la ligne baissée à 1 000,00 € : la réduction retirée repart TOUTE SEULE, la bande s’en va, et la base est d’accord avec l’écran `
    + `(réduction ${apres.remise === null ? 'retirée' : apres.remise} ; ${(await ecritures()) - e2} écritures : la ligne, puis l’en-tête)`,
  !!partie && apres.remise === null && (await ecritures()) - e2 === 2
    && !/Réduction/.test(net(await page.getByLabel(/^Conditions : /).first().getAttribute('aria-label'))));
  const p2 = await pied();
  verifier(`…le pied : « ${p2.texte} » (1 200,00 € TTC, sans réduction)`, p2.centimes === 120000 && !/réduction comprise|non enregistrée/.test(p2.texte));
  /* CE QUI EST PARTI, C'EST UN RETRAIT (relecture finale, ÉCRAN-F3) : « La
     réduction est maintenant enregistrée » faisait croire qu'une réduction
     figurait au devis — il n'y en a plus. */
  verifier('…et VoiceOver entend ce qui est parti : « La réduction est maintenant retirée du devis. » — jamais « enregistrée »',
    (await annonces()).includes('La réduction est maintenant retirée du devis.') && !(await annonces()).includes('La réduction est maintenant enregistrée.'),
    JSON.stringify(await annonces()));
  await capture('33a-plafond-apres');
  await toucher(parLibelle('Revenir en arrière'));
  await jusqua(async () => !(await dansLaSaisie()), DELAI_ECRITURE + 3000);
  verifier('tout est en base : le retour quitte la saisie sans garde', !(await dansLaSaisie()));
});


/* ======================================================================== */
/*  LE PRIX DU DEVIS LUI-MÊME, ET LES AVIS DE 2b-4 (cahier 2b-4, §5.5)      */
/* ======================================================================== */
/* Les textes que les sections 2b-4 attendent, écrits EN TOUTES LETTRES
   (annexes A.1 à A.4 du cahier) : une mesure qui les importerait du code ne
   verrait pas un mot changé des deux côtés à la fois. Déclarés ICI, avant
   les sections du lot 2b-1 qui en lisent deux (« Muret », « Terrasse » et le
   brouillon neuf) : une `const` lue avant sa déclaration lève. Les montants
   y sont écrits avec des espaces ORDINAIRES : `net()` ramène les insécables
   de l'écran à des espaces avant toute comparaison. */
const TITRE_COUT_2B4 = 'Le devis lui-même : gratuit ou payant ?';
const AIDE_COUT_2B4 = 'Un particulier doit savoir, avant de s’engager, si le devis lui-même est gratuit ou payant, et ce '
  + 'qu’il coûte. Ce prix ne s’ajoute pas au total des travaux. Pour des services à la personne chez un particulier (petit '
  + 'jardinage, petit bricolage), le devis est toujours gratuit.';
const POINT_COUT_2B4 = 'Dites si le devis lui-même est gratuit ou payant. La loi le demande au moins pour un dépannage, une '
  + 'réparation ou un entretien signé dans vos locaux ; Opus ne sait pas encore si ce devis en est un.';
const BOUTON_COUT_2B4 = 'Choisir : devis gratuit ou payant';
const GRATUIT_2B4 = 'Le devis lui-même est gratuit';
const PAYANT_2B4 = 'Le devis lui-même est payant';
const CHAMP_COUT_2B4 = 'Prix du devis lui-même TTC, en euros';
const PROPOSITION_RIEN_2B4 = 'Vos tarifs ne disent pas encore le prix de vos devis.';
const PROPOSITION_GRATUITE_2B4 = 'Dans vos tarifs : vos devis sont gratuits.';
const PROPOSITION_30_2B4 = 'Dans vos tarifs : 30,00 € TTC.';
const ANNONCE_30_2B4 = 'Prix du devis : 30,00 €, d’après vos tarifs.';
const ZERO_TAPE_2B4 = 'Pour dire que ce devis est gratuit, touchez « Gratuit ».';
const RESUME_MANQUE_2B4 = 'Devis lui-même : gratuit ou payant ? à choisir';
/* D2 de la relecture (17/11/2026) : « il ne vous devra rien s’il se
   rétracte » (L. 221-25 al. 3). */
const AVIS_PAYANT_2B4 = 'Le devis lui-même est payant : convenu chez votre client, au téléphone ou par messages, il peut être '
  + 'un contrat à lui seul. Votre client peut alors se rétracter pendant quatorze jours ; si vous lui remettez le devis avant, '
  + 'sans sa demande écrite de le recevoir tout de suite, il ne vous devra rien s’il se rétracte. Convenu chez lui, il faut '
  + 'aussi un écrit signé (ou un support durable qu’il accepte) avec le formulaire de rétractation, et rien ne se reçoit avant '
  + 'le 8e jour, pas même un chèque. Opus ne prépare pas encore ce contrat : faites-le relire avant de faire payer un devis.';
/* D3 de la relecture : la phrase finale de ce même avis pour une
   association, une copropriété ou une société civile — et pour elle SEULE.
   Mme Martin (à titre privé, ou sans réponse) ne doit jamais la lire. */
const PRUDENCE_PAYANT_2B4 = 'Pour une association, une copropriété ou une société civile, la loi ne prévoit peut-être ni ce '
  + 'délai de rétractation ni ces règles ; Opus les dit, par prudence.';
const AVIS_TARIFS_GRATUITS_2B4 = 'Le devis lui-même est payant, mais vos tarifs affichés disent que vos devis sont gratuits : '
  + 'un client peut y voir une annonce trompeuse. Changez vos tarifs dans « Mon entreprise », ou faites ce devis gratuitement.';
const AVIS_GRATUIT_DEPLACEMENT_2B4 = 'Le devis lui-même est dit gratuit, mais vos tarifs comptent des frais de déplacement : si '
  + 'vous les faites payer pour venir établir ce devis, ne le présentez pas comme gratuit — la loi peut y voir une pratique '
  + 'trompeuse.';
const AVIS_ATTESTATION_2B4 = (fin) => `Votre attestation décennale est valable jusqu’au ${fin}. Si elle vaut pour l’ensemble `
  + 'de vos chantiers, elle ne couvre en principe que ceux qui s’ouvrent jusqu’à cette date ; selon la date où ce devis sera '
  + 'accepté, ce chantier pourrait s’ouvrir après. C’est alors en principe l’attestation suivante qui comptera, sauf si ce '
  + 'chantier est déjà ouvert : avec un permis de construire, une déclaration d’ouverture déposée ; sans permis, un premier '
  + 'ordre de service donné, ou, à défaut, des travaux déjà commencés. Demandez-la à votre assureur, et pensez à la donner à '
  + 'votre client.';
const SUITE_FRANCHISE_2B4 = 'En franchise de TVA, les travaux comptent en principe comme des prestations de services : au-delà '
  + 'de 41 250,00 € sur une même année civile, la franchise cesse à partir du jour du dépassement ; au-delà de 37 500,00 €, '
  + 'vous n’y avez plus droit à partir du 1er janvier suivant. D’autres plafonds peuvent s’appliquer selon les matériaux que '
  + 'vous fournissez, ou si votre entreprise a été créée cette année. Opus ne connaît pas votre chiffre d’affaires : vérifiez '
  + 'avec votre comptable avant de remettre ce devis.';
const AVIS_FRANCHISE_2B4 = `Ce devis atteint à lui seul 40 000,00 €. ${SUITE_FRANCHISE_2B4}`;
const AVIS_FRANCHISE_OPTIONS_2B4 = `Avec ses options, ce devis atteint 40 000,00 €. ${SUITE_FRANCHISE_2B4}`;
/* « Pas encore vérifié » (annexe A.4 de 2b-4) : « si le devis lui-même est
   payant » sort, « si ce devis relève des services à la personne » entre.
   2b-5 (annexe A.6, T18) : « les déchets de chantier » SORT — les déchets ont
   leur point —, « et si vos lieux de dépôt acceptent ces déchets » ENTRE, en
   dernier : toujours sept faits. 2b-6 (annexe A.8) : « le label RGE pour des
   travaux d’énergie » SORT — le label a son point —, et « si les labels RGE
   déclarés, les vôtres et ceux de vos sous-traitants, existent, couvrent ces
   travaux et sont toujours en vigueur » ENTRE à sa place : toujours sept
   faits. Écrit EN TOUTES LETTRES, jamais importé : une copie importée ne
   verrait pas la phrase changée dans `devis.js`. */
const PAS_ENCORE_2B6 = 'Pas encore vérifié : le moment de la signature, si une ligne marquée « réparation urgente » l’est '
  + 'vraiment, si ce devis relève des services à la personne, si les labels RGE déclarés, les vôtres et ceux de vos '
  + 'sous-traitants, existent, couvrent ces travaux et sont toujours en vigueur, les conditions du taux réduit de '
  + 'TVA (l’ancienneté du logement, la certification du client), si votre attestation décennale couvre ces travaux '
  + '(ses activités, la date où le chantier s’ouvrira), et si vos lieux de dépôt acceptent ces déchets.';

/* ======================================================================== */
/*  LES DÉCHETS DU CHANTIER (cahier 2b-5, §5.5)                             */
/* ======================================================================== */
/* Ce qu'elles mesurent, et pourquoi ICI, après les sections 2b-4 : la
   démonstration a perdu « Sol du séjour » (« Supprimer ce brouillon », plus
   haut) ; le point « Par prudence » (aucune réponse) se mesure donc sur un
   brouillon NEUF, « Déchets (mesure) », que la dernière section supprime.
   « Rénovation salle de bains » (« Oui », le coût manque) porte le point
   « La loi » ; « Muret » et « Terrasse » ont leurs quatre rubriques — c'est
   ce qui garde leurs arcs du lot 2b-1 (« rien ne manque »).
   Les textes attendus sont écrits EN TOUTES LETTRES (annexe A du cahier) :
   une mesure qui les importerait du code ne verrait pas un mot changé des
   deux côtés à la fois. AUCUNE barre oblique inverse dans ce bloc : les
   blancs se ramènent par `net()` et par `platDansLaPage`, écrit avec
   `String.fromCharCode`. */
const OBJET_DECHETS = 'Déchets (mesure)';
const TITRE_DECHETS = 'Déchets du chantier';
const RETOUR_DECHETS_DEVIS = 'Enregistrer les déchets et revenir au devis';
const RETOUR_DECHETS_LISTE = 'Enregistrer les déchets et revenir à ce qu’il manque pour remettre ce devis';
const BOUTON_DECHETS = 'Compléter les déchets';
const DEBUT_POINT_DECHETS = 'Dites ce que deviendront les déchets';
const POINT_DECHETS_PRUDENCE = 'Dites ce que deviendront les déchets : quantité, tri, lieux, coût. La loi le demande pour construire, '
  + 'rénover ou démolir un bâtiment, ou pour jardiner ; Opus ne sait pas encore si ce devis en relève.';
const POINT_DECHETS_LOI = 'Dites ce que deviendront les déchets : quantité, tri, lieux, coût. La loi le demande pour construire, '
  + 'rénover ou démolir un bâtiment, ou pour jardiner, puisque vous avez répondu « Oui ».';
/* 2b-6 (annexe A.1) : les trois phrases du rang 14, EN TOUTES LETTRES — la
   règle de `POINT_DECHETS_PRUDENCE` : une copie importée de `devis.js` ne
   verrait pas la phrase changée. */
const POINT_ENERGIE_PRUDENCE = 'Dites quels travaux d’énergie de la liste ce devis comporte, ou « Aucun de ces travaux ». La loi '
  + 'demande alors si vous détenez un label RGE ; Opus ne sait pas encore si ce devis en relève.';
const POINT_ENERGIE_LOI = 'Dites si vous détenez un label RGE pour les travaux d’énergie cochés, et si un sous-traitant fera tout ou '
  + 'partie de ce devis : la loi le demande pour un client qui commande à titre privé.';
const POINT_ENERGIE_MENTIONS_PRUDENCE = 'Dites si vous détenez un label RGE pour les travaux cochés, et si un sous-traitant fera tout '
  + 'ou partie de ce devis. La loi le demande à titre privé ; Opus ne sait pas encore si elle vise ce cas.';
const BOUTON_ENERGIE = 'Compléter : énergie et label RGE';
const NON_DECHETS = 'Non, ni l’un ni l’autre';
const OUI_DEFAUT_DECHETS = 'Oui (par défaut)';
const SOUS_NON_DECHETS = 'Ce devis ne dira rien des déchets. Ce que vous avez déjà écrit est gardé, au cas où vous changeriez d’avis.';
const INTRO_DECHETS = 'Ce que deviendront les déchets de ce chantier. Rien ne s’ajoute au total du devis.';
const AUCUNE_COLLECTE_DECHETS = 'Aucune collecte séparée';
const TRI_RETIRES = 'Les déchets cochés ont été retirés.';
const AUCUN_DEPOT_DECHETS = 'Aucun dépôt : rien ne quittera le chantier';
const LIEUX_RETIRES = 'Les lieux cochés ont été retirés.';
const LIEUX_ECHEC = 'Vos lieux de dépôt n’ont pas pu être lus.';
const LIEUX_VIDE = 'Vous n’avez encore aucun lieu de dépôt.';
const SANS_UNITE = 'Choisissez m³ ou tonnes.';
const QUANTITE_ZERO = 'La quantité estimée des déchets doit être positive.';
const COUT_ZERO_DECHETS = 'Le coût estimé des déchets doit être un montant positif.';
const AMENDE_DECHETS = 'Il suffit qu’une seule de ces informations manque pour exposer à une amende administrative pouvant aller '
  + 'jusqu’à 3 000 €, 15 000 € pour une société.';
const CHAMP_QUANTITE = 'Quantité estimée des déchets';
const CHAMP_QUANTITE_M3 = 'Quantité estimée des déchets, en mètres cubes';
const CHAMP_COUT_DECHETS = 'Coût estimé HT des déchets';
const LIEU_DEMO_DECHETS = 'Recyclage de démonstration';
const PORTE_LIEUX = 'Mes lieux de dépôt : ouvrir « Mon entreprise » sur vos lieux de dépôt';
const AJOUTER_LIEU_CARTE = 'Ajouter un lieu de dépôt : ouvrir « Mon entreprise » sur vos lieux de dépôt';
const RELIRE_LIEUX = 'Relire vos lieux de dépôt';
const REESSAYER_DECHETS = 'Réessayer l’enregistrement des déchets';
const GARDE_QUANTITE = '« Quantité de déchets » : ce que vous avez écrit n’est pas enregistré.';
const TITRES_DES_RUBRIQUES = ['Quantité estimée', 'Le tri', 'Sur le chantier', 'Où les déposerez-vous ?', 'Coût estimé HT'];
/* Relecture du 21/11 : l'aide des lieux, qui doit être AFFICHÉE quand la
   liste est lue (CTL-1 : enveloppée dans `{false && …}`, elle passait tout) ;
   la phrase du plafond (BASE-R1 / ÉCRAN-1) ; les trois aides du formulaire
   d'un lieu (CTL-1, et DROIT-R4 pour la première). */
const AIDE_LIEUX_CARTE = 'Si vous les remettez à quelqu’un d’autre, la loi vous demande de vous assurer qu’il est autorisé à les '
  + 'prendre en charge ; Opus ne peut pas le vérifier. Pour votre propre dépôt, nommez aussi, si vous la connaissez, l’installation '
  + 'où ils finiront.';
const PLAFOND_LIEUX = 'Dix lieux au plus par devis : décochez-en un pour en choisir un autre.';
const AIDES_FORMULAIRE_LIEU = [
  'Sur un devis de construction, de rénovation ou de démolition d’un bâtiment, ou de jardinage, la loi demande où iront les déchets : '
    + 'la raison sociale, l’adresse et le type d’installation de chaque lieu où vous les déposerez. Rangé ici une fois, ce lieu se '
    + 'choisit ensuite dans chaque devis.',
  'Le nom de l’entreprise ou de la collectivité qui exploite le lieu, pas seulement le nom du lieu.',
  'Si aucune suggestion ne correspond, tapez l’adresse telle qu’elle est.',
];
const RESUME_REMPLIES = 'Les quatre rubriques sont remplies';
/* « Mon entreprise » (annexe A.7). */
const TITRE_LIEUX_ME = 'Vos lieux de dépôt des déchets';
const VIDE_LIEUX_ME = 'Les déchèteries, plateformes ou collecteurs où vous déposez les déchets de vos chantiers. Rangés ici une fois, '
  + 'ils se choisissent ensuite dans chaque devis.';
const LIEU_ENREGISTRE = 'Lieu de dépôt enregistré pour la démonstration : rien n’est écrit en base.';
const LIEU_RETIRE = 'Lieu de dépôt retiré. Les brouillons qui le citaient l’ont perdu.';
const ATTENDEZ_ME = 'Enregistrement en cours : attendez qu’il se termine. L’interrompre ne l’annulerait pas.';
const RAISON_ESSAI = 'Déchèterie (mesure)';
const RAISON_ESSAI_2 = 'Déchèterie (mesure 2)';

const rangeeDechets = () => page.getByRole('button', { name: /^Déchets : / }).first();
const resumeDechets = async () => net((await rangeeDechets().getAttribute('aria-label', { timeout: 3000 }).catch(() => '')) || '');
const hauteurDechets = async () => {
  const b = await rangeeDechets().boundingBox().catch(() => null);
  return b ? Math.round(b.height * 10) / 10 : null;
};
const pastilleDechets = (nom) => page.locator(`[role="button"][aria-label="${nom}"]`).first();
const pastilleOuiDechets = async () => ((await pastilleDechets('Oui').count()) ? pastilleDechets('Oui') : pastilleDechets(OUI_DEFAUT_DECHETS));
const caseDechets = (debut) => page.getByRole('switch', { name: new RegExp(`^${echapper(debut)}`) }).first();
const coche = async (loc) => (await loc.getAttribute('aria-checked')) === 'true';
const choisie = async (loc) => (await loc.getAttribute('aria-selected')) === 'true';
/** Les huit colonnes des déchets du devis dont l'objet COMMENCE par `objet`
 *  (« Muret de clôture » devient « Muret de clôture (rehaussé) » dans les
 *  sections du lot 2b-1), LUES par la porte de l'application. */
const dechetsEnBase = (objet) => page.evaluate(async (o) => {
  const api = window.__opusModule('src/lib/api.js');
  const l = await api.mesDevis();
  const dv = (l.devis || []).find((x) => (x.objet || '').startsWith(o));
  if (!dv) return null;
  const r = await api.unDevis(dv.id);
  const d = r.devis;
  return {
    id: dv.id,
    concerne: d.dechetsConcerne,
    quantite: d.dechetsQuantiteMilliemes,
    unite: d.dechetsUnite,
    flux: d.dechetsFlux,
    surPlace: d.dechetsSurPlace,
    lieux: d.dechetsLieux,
    sansDepot: d.dechetsSansDepot,
    cout: d.dechetsCoutCentimes,
  };
}, objet);
/** Les lieux de dépôt de la fiche de démonstration, LUS par la porte de l'application. */
const lieuxDemo = () => page.evaluate(async () => {
  const f = await window.__opusModule('src/lib/api.js').monEmetteur();
  return Array.isArray(f.lieux) ? JSON.parse(JSON.stringify(f.lieux)) : f.lieux;
});
const ouvrirLesDechets = async () => {
  await toucher(rangeeDechets());
  await page.getByText(TITRE_DECHETS, { exact: true }).first().waitFor({ timeout: 6000 });
  await attendre(600);
};
const fermerLesDechets = async (libelle = RETOUR_DECHETS_DEVIS) => {
  await toucher(parLibelle(libelle));
  await ecrituresEnRepos();
  await attendre(PAUSE_DEMO + 400);
};
/** Quitter un champ de la carte (le fait partir), et laisser l'écriture revenir. */
const quitterLeChamp = async (loc) => {
  await loc.evaluate((x) => x.blur());
  await attendre(PAUSE_DEMO + 400);
};
/** Les places, DANS LE CONTENU qui défile de la carte « Déchets », de ses
 *  titres et de ses deux pastilles de la question ; leurs boîtes à l'écran ;
 *  et la carte elle-même (sa largeur, sa fenêtre). `null` pour ce qui n'y
 *  est pas. */
const placesDesDechets = () => page.evaluate(({ retours, titres, non }) => {
  const blancs = [9, 10, 13, 160, 8239].map((c) => String.fromCharCode(c));
  const plat = (x) => {
    let s = String(x || '');
    blancs.forEach((ch) => { s = s.split(ch).join(' '); });
    return s.split(' ').filter(Boolean).join(' ');
  };
  let carte = retours.map((r) => document.querySelector(`[aria-label="${r}"]`)).find(Boolean) || null;
  while (carte && carte.parentElement && getComputedStyle(carte).position !== 'absolute') carte = carte.parentElement;
  if (!carte) return null;
  const yContenu = (e) => {
    if (!e) return null;
    let d = e.parentElement;
    while (d && !/(auto|scroll)/.test(getComputedStyle(d).overflowY)) d = d.parentElement;
    const r = e.getBoundingClientRect();
    return d ? Math.round((r.top - d.getBoundingClientRect().top + d.scrollTop) * 10) / 10 : null;
  };
  const boite = (e) => {
    if (!e) return null;
    const b = e.getBoundingClientRect();
    return { x: Math.round(b.x), y: Math.round(b.y), l: Math.round(b.width), h: Math.round(b.height), droite: Math.round(b.right) };
  };
  const enTetes = [...carte.querySelectorAll('[role="heading"]')].filter((x) => !x.closest('[aria-hidden="true"]'));
  const titre = (t) => enTetes.find((x) => plat(x.innerText) === plat(t)) || null;
  const pNon = carte.querySelector(`[role="button"][aria-label="${non}"]`);
  const pOui = [...carte.querySelectorAll('[role="button"]')].find((x) => /^Oui/.test(x.getAttribute('aria-label') || '')) || null;
  const places = {};
  ['Pour la loi', ...titres].forEach((t) => { places[t] = yContenu(titre(t)); });
  return {
    places,
    boites: Object.fromEntries(['Pour la loi', ...titres].map((t) => [t, boite(titre(t))])),
    non: yContenu(pNon), oui: yContenu(pOui), bNon: boite(pNon), bOui: boite(pOui),
    selNon: pNon ? pNon.getAttribute('aria-selected') : null, selOui: pOui ? pOui.getAttribute('aria-selected') : null,
    libelleOui: pOui ? pOui.getAttribute('aria-label') : null,
    largeur: Math.round(carte.getBoundingClientRect().width), fenetre: window.innerHeight, vw: window.innerWidth,
    titres: enTetes.map((x) => plat(x.innerText)),
  };
}, { retours: [RETOUR_DECHETS_DEVIS, RETOUR_DECHETS_LISTE], titres: TITRES_DES_RUBRIQUES, non: NON_DECHETS });
/** Les cibles DE LA CARTE « Déchets » (la saisie reste montée dessous). */
const ciblesDesDechets = () => page.evaluate((retours) => {
  let carte = retours.map((r) => document.querySelector(`[aria-label="${r}"]`)).find(Boolean) || null;
  while (carte && carte.parentElement && getComputedStyle(carte).position !== 'absolute') carte = carte.parentElement;
  if (!carte) return null;
  return {
    cibles: [...carte.querySelectorAll('[role="button"],[role="switch"],button,input')].map((e) => {
      const b = e.getBoundingClientRect();
      return { l: (e.getAttribute('aria-label') || e.getAttribute('placeholder') || e.innerText || '').slice(0, 60), w: Math.round(b.width), h: Math.round(b.height) };
    }).filter((c) => c.w > 0 && c.h > 0),
    imbriques: carte.querySelectorAll('[role="button"] [role="button"], [role="switch"] [role="switch"], button button').length,
  };
}, [RETOUR_DECHETS_DEVIS, RETOUR_DECHETS_LISTE]);
const jugerLesDechets = async (ou) => {
  const c = await ciblesDesDechets();
  const petites = c ? c.cibles.filter((x) => x.w < TOUCHE - 0.5 || x.h < TOUCHE - 0.5) : [];
  verifier(`${ou} : ${c ? c.cibles.length : 0} cible(s), toutes de ${TOUCHE} points au moins par leur BOÎTE, aucune dans une autre`,
    !!c && c.cibles.length > 0 && petites.length === 0 && c.imbriques === 0,
    c ? `${JSON.stringify(petites)} ; imbriquées : ${c.imbriques}` : 'la carte est introuvable');
};
/** Le compte de « Ce devis » écrit dans la liste ouverte : un nombre, ou `null`. */
const compteDansLaListe = async () => {
  const m = (await texteLu()).match(/Ce devis — (aucun point|[0-9]+ points?)/);
  return m ? nombre(m[1]) : null;
};
const BROUILLONS_AVANT_2B5 = { liste: null };
const AVANT_2B5 = { lieux: null, devis: null };
const DEVIS_SUIVIS_2B5 = ['Rénovation salle de bains', 'Muret de clôture', 'Terrasse en bois'];
const HAUTEURS_DECHETS = { 393: [], 320: [] };
const noterHauteur = async (largeur, etat) => {
  const h = await hauteurDechets();
  HAUTEURS_DECHETS[largeur].push([etat, h, (await resumeDechets()).slice(10, 70)]);
  return h;
};



await section('« Pour le remettre » sur « Muret de clôture » : la ligne du haut, la carte, « Mon entreprise » qui relit (lot 2b-1)', async () => {
  await ecouterLaListe(true);
  await allerAMesDevis();
  const avant = await lectures();
  await ouvrirLeDevis('Muret de clôture');
  await jusqua(async () => COMPTE.test(await libelleLigne()), 6000);
  const l = await libelleLigne();
  const m = COMPTE.exec(l);
  verifier(`la ligne du haut dit le compte PAR ENDROIT, et « Ce devis » est complet : « ${l} »`, !!m && m[1] === 'aucun point' && nombre(m[2]) >= 1, l);
  pointsEntreprise = m ? nombre(m[2]) : null;
  const b = await ligneHaut().boundingBox();
  const cond = await page.getByLabel(/^Conditions : /).first().boundingBox();
  verifier(`…elle est VISIBLE à l’ouverture, sans défiler (bas à ${b && Math.round(b.y + b.height)} sur 844), bien au-dessus de la rangée `
    + `« Conditions » (${cond && Math.round(cond.y)})`, !!b && b.y >= 0 && b.y + b.height <= 844 && !!cond && cond.y > b.y + b.height);
  verifier(`…une cible de 44 points au moins (${b && Math.round(b.width)} × ${b && Math.round(b.height)})`, !!b && b.height >= TOUCHE - 0.5);
  hauteursLigne.push(['liste', Math.round(b.height)]);
  verifier(`UNE lecture de la liste à l’ouverture (${(await lectures()) - avant})`, (await lectures()) - avant === 1);
  verifier('le résumé « Conditions » ne dit jamais « Aucune condition »', !/Aucune condition/.test(await texte()));
  await capture('40-remettre-muret');

  /* PENDANT LA FRAPPE puis PENDANT UN ENVOI (E-6, et l'écart 7 de la
     vérification de construction) : la ligne dit « Des changements
     partent… » dès qu'un champ de l'en-tête est tapé — avant même qu'on le
     quitte —, puis pendant l'envoi ; sinon le compte, le MÊME. Jamais
     « Lecture… », ni « non lue », ni « rien ne manque ». Et sa hauteur ne
     bouge pas : deux lignes réservées. */
  const objet = parLibelle('Objet du devis');
  await objet.fill('Muret de clôture (rehaussé)');
  /* Relecture de 2b-1, ECR-1 : pendant l'envoi, la PHRASE seule — le compte
     d'avant ne se dit plus, ni à l'écran ni à VoiceOver : il pouvait dire
     « ce devis — aucun point » au-dessus d'un poste qu'on venait d'écrire. */
  const EN_ROUTE_DITE = `Pour le remettre : ${EN_ROUTE_LIGNE} Ouvrir la liste`;
  const pendantFrappe = await jusqua(async () => (await libelleLigne()) === EN_ROUTE_DITE, 3000);
  verifier('pendant la FRAPPE (champ pas encore quitté), la ligne dit « Des changements partent : la liste sera à jour juste après. », '
    + 'et RIEN de la liste d’avant, pas même dans son étiquette parlée', !!pendantFrappe && !(await libelleLigne()).includes('Dernière liste'),
  await libelleLigne());
  await objet.evaluate((e) => e.blur());
  const vus = new Set();
  const hs = new Set();
  const fin = Date.now() + 2000;
  while (Date.now() < fin) {
    vus.add(await libelleLigne());
    const bx = await ligneHaut().boundingBox();
    if (bx) hs.add(Math.round(bx.height));
    await attendre(40);
  }
  const enRouteVu = (v) => v === EN_ROUTE_DITE;
  verifier('pendant l’envoi, la ligne dit « Des changements partent… » ou garde son compte — jamais « Lecture… », ni « non lue », ni '
    + '« rien ne manque »',
  [...vus].every((v) => enRouteVu(v) || (COMPTE.test(v) && COMPTE.exec(v)[1] === 'aucun point' && nombre(COMPTE.exec(v)[2]) === pointsEntreprise)),
  JSON.stringify([...vus]));
  await jusqua(async () => COMPTE.test(await libelleLigne()), DELAI_ECRITURE + 2000);
  verifier('…puis, l’envoi fini, le compte revient, le MÊME', COMPTE.test(await libelleLigne())
    && COMPTE.exec(await libelleLigne())[1] === 'aucun point' && nombre(COMPTE.exec(await libelleLigne())[2]) === pointsEntreprise, await libelleLigne());
  verifier(`…et sa hauteur ne bouge pas (${[...hs].join(', ')})`, hs.size === 1 && hs.has(Math.round(b.height)));

  await toucher(ligneHaut());
  await page.getByText(TITRE_LISTE, { exact: true }).first().waitFor({ timeout: 5000 });
  const t = await texte();
  verifier('la carte : « Ce devis — aucun point », puis « Ce devis : rien ne manque de ce qu’Opus vérifie aujourd’hui. »',
    t.includes('Ce devis — aucun point') && t.includes('Ce devis : rien ne manque de ce qu’Opus vérifie aujourd’hui.'));
  verifier('…et JUSTE SOUS elle, « Pas encore vérifié : … » (sans elle, « rien ne manque » mentirait)',
    /* 2b-3 (annexe A.6) : « la garantie décennale » sort, la réparation
       urgente et la couverture de l'attestation entrent. 2b-4 (annexe A.4,
       cahier §5.5 point 11) : « si le devis lui-même est payant » SORT (le
       point du rang 12 le demande), « si ce devis relève des services à la
       personne » ENTRE. 2b-5 (annexe A.6, T18) : « les déchets de chantier »
       SORT, « si vos lieux de dépôt acceptent ces déchets » ENTRE. 2b-6
       (annexe A.8) : le fait du label RGE est récrit. */
    t.includes(PAS_ENCORE_2B6)
    && t.indexOf('Pas encore vérifié') > t.indexOf('rien ne manque'));
  /* 2b-2 (cahier §3.6, annexe A.3) : le Muret est commandé « à titre privé »
     — la démonstration porte la réponse POUR Mme Martin, et la base l'a vue
     dans la même photo que la liste : la phrase sous « Mentions dues à un
     particulier » est celle de cette réponse, plus celle de la prudence.
     Écrite en toutes lettres : une mesure qui lirait la constante du code
     ne vérifierait rien (29/10). */
  verifier(`…« Votre entreprise — ${pointsEntreprise} points », puis les mentions dues à un particulier, sous la phrase de la réponse que la `
    + 'base a vue (« à titre privé »), et plus celle de la prudence',
  t.includes(`Votre entreprise — ${pointsEntreprise} point`) && t.includes('Mentions dues à un particulier')
    && t.indexOf('Ce client commande à titre privé : la loi demande de lui communiquer ces informations, et Opus les imprime sur le devis.')
      > t.indexOf('Mentions dues à un particulier')
    && !t.includes('Opus ne sait pas encore pour qui le client commande'));
  /* D-B (décision du 05/11) : le titre de la partie dit combien de ses
     points sont dus à un particulier, et l'accord suit le nombre (« 1 point,
     dont 1 dû », « 2 points, dont 1 dû », « 5 points, dont 3 dus »). Le
     compte DONT est celui des points rangés sous « Mentions dues à un
     particulier » : leurs étiquettes de nature, lues après ce sous-titre. */
  const titreE = (t.match(/Votre entreprise — (\d+) points?(?:, dont (\d+) (dus|dû) à un particulier)?/) || []);
  const sousParticulier = (t.slice(t.indexOf('Mentions dues à un particulier')).match(/\b(La loi|Par prudence|Règle d’Opus)\b/g) || []).length;
  verifier(`…le titre « ${titreE[0]} » : ${sousParticulier} point(s) sous « Mentions dues à un particulier », et l’accord suit le nombre`,
    !!titreE[0] && Number(titreE[1]) === pointsEntreprise && sousParticulier > 0 && Number(titreE[2]) === sousParticulier
    && titreE[3] === (sousParticulier > 1 ? 'dus' : 'dû'), titreE[0]);
  /* ECR-5 : chaque bouton dit À VoiceOver la section (et le champ) qu'il
     ouvre ; deux boutons, deux étiquettes. */
  const completers = await page.getByRole('button', { name: /^Compléter dans « Mon entreprise » : / }).evaluateAll((es) => es.map((e) => e.getAttribute('aria-label')));
  verifier(`…UN bouton par point de l’entreprise (${completers.length} pour ${pointsEntreprise}), chacun avec SON étiquette parlée `
    + `(${completers.length} distinctes ?)`, completers.length === pointsEntreprise && new Set(completers).size === completers.length
    && (await page.getByRole('button', { name: 'Compléter dans « Mon entreprise »', exact: true }).count()) === 0, JSON.stringify(completers));
  const natures = t.match(/\b(La loi|Par prudence|Règle d’Opus)\b/g) || [];
  verifier(`…chaque point dit sa NATURE (${natures.length} étiquettes, dont « Règle d’Opus » pour les frais de déplacement)`,
    natures.length === pointsEntreprise && natures.includes('Règle d’Opus'), natures.join(', '));
  verifier('…aucun avis : le devis a un titre et un total', !t.includes('À vérifier'));
  await jugerLaCarte('la carte « Pour le remettre »');
  await capture('41-remettre-muret-carte');
  const suites = await page.getByRole('button', { name: 'Lire la suite de ce point', exact: true }).count();
  verifier(`les phrases longues montrent leur première phrase et « Lire la suite » (${suites})`, suites >= 1);
  const avantSuite = (await texte()).length;
  await toucher(bouton('Lire la suite de ce point'));
  verifier('…qui DÉPLIE la phrase, et devient « Réduire »', (await texte()).length > avantSuite
    && (await page.getByRole('button', { name: 'Réduire ce point', exact: true }).count()) === 1);

  /* « MON ENTREPRISE » : ouverte d'un point, elle ne relit rien ; sa
     FERMETURE relit la liste (critique E-1). */
  const avantME = await lectures();
  await toucher(page.getByRole('button', { name: /^Compléter dans « Mon entreprise » : / }).first());
  await parLibelle('Fermer « Mon entreprise »').waitFor({ timeout: 6000 });
  verifier(`« Compléter » ouvre « Mon entreprise », sans relire la liste (${(await lectures()) - avantME})`,
    (await parLibelle('Fermer « Mon entreprise »').count()) === 1 && (await lectures()) - avantME === 0);
  await capture('42-remettre-mon-entreprise');
  await toucher(parLibelle('Fermer « Mon entreprise »'));
  await jusqua(async () => (await lectures()) - avantME >= 1 && (await texte()).includes(`Votre entreprise — ${pointsEntreprise} point`), 4000);
  verifier(`…sa FERMETURE relit la liste (${(await lectures()) - avantME} lecture), et la carte est toujours là`,
    (await lectures()) - avantME === 1 && (await enCarte()) && (await texte()).includes(`Votre entreprise — ${pointsEntreprise} point`));
  await toucher(parLibelle('Revenir au devis'));
  verifier('« ‹ Devis » ferme la carte', !(await enCarte()));

  /* LA RANGÉE DU BAS, sous « Conditions » : la même ligne, le même libellé,
     et un libellé qui ne commence PAS par « Conditions : » (ce script le
     cherche pour ouvrir la carte « Conditions »). */
  const bas = page.locator('[aria-label^="Pour le remettre"]').last();
  await bas.scrollIntoViewIfNeeded();
  await attendre(400);
  const lb = net((await bas.getAttribute('aria-label')) || '');
  const bb = await bas.boundingBox();
  const bc = await page.getByLabel(/^Conditions : /).first().boundingBox();
  verifier('la rangée du BAS est sous « Conditions », dit la même chose que celle du haut, et son étiquette ne commence pas par « Conditions : »',
    !!bb && !!bc && bb.y > bc.y && lb === net(await libelleLigne()) && !/^Conditions : /.test(lb), `${lb} | ${bb && bb.y} / ${bc && bc.y}`);
  verifier(`…44 points au moins (${bb && Math.round(bb.height)})`, !!bb && bb.height >= TOUCHE - 0.5);
  await toucher(bas);
  verifier('…et elle ouvre la MÊME carte', await enCarte());
  await capture('43-remettre-rangee-du-bas');
  await toucher(parLibelle('Revenir au devis'));
  await toucher(parLibelle('Revenir en arrière'));
  await jusqua(async () => !(await dansLaSaisie()), DELAI_ECRITURE + 3000);
});

await section('« Terrasse en bois » : compléter un point depuis la liste, le voir s’éteindre, et revenir à la liste (lot 2b-1)', async () => {
  await ecouterLaListe(true);
  await allerAMesDevis();
  await ouvrirLeDevis('Terrasse en bois');
  await jusqua(async () => /ce devis — 2 points/.test(await libelleLigne()), 6000);
  const l = await libelleLigne();
  verifier(`la ligne du haut : « ce devis — 2 points · votre entreprise — ${pointsEntreprise} points »`,
    COMPTE.test(l) && COMPTE.exec(l)[1] === '2 points' && nombre(COMPTE.exec(l)[2]) === pointsEntreprise, l);
  verifier('le résumé « Conditions » dit d’abord ce qui MANQUE : « Acompte ou arrhes ? à choisir · Validité à choisir »',
    /^Conditions : Acompte ou arrhes \? à choisir · Validité à choisir/.test(net(await page.getByLabel(/^Conditions : /).first().getAttribute('aria-label'))));
  await toucher(ligneHaut());
  await page.getByText(TITRE_LISTE, { exact: true }).first().waitFor({ timeout: 5000 });
  const t = await texte();
  verifier('la carte : la validité et la nature de l’acompte, « Par prudence » toutes deux, et pas « rien ne manque »',
    t.includes('Choisissez la durée de validité du devis.') && t.includes('Dites si la somme demandée d’avance est un acompte ou des arrhes')
    && (t.match(/Par prudence/g) || []).length >= 2 && !t.includes('rien ne manque') && t.includes('Ce devis — 2 points'));
  /* 2b-5 (T15) : « Terrasse » a ses quatre rubriques des déchets — 500 kg de
     bois, le lieu de démonstration, 60 € — : aucun point des déchets, et son
     arc reste « 2 points » jusqu'à « rien ne manque ». */
  verifier('2b-5 : la carte ne réclame RIEN des déchets — « Terrasse » a ses quatre rubriques (T15)',
    !t.includes(DEBUT_POINT_DECHETS));
  /* 2b-4 (T13, cahier §5.5 point 9) : « Terrasse » est PAYANTE (30,00 €) et
     Mme Martin commande à titre privé — l'avis du devis payant se lit sous
     « À vérifier », entier, et ses deux points ne bougent pas. */
  verifier('2b-4 : l’avis du devis payant, ENTIER, sous « À vérifier » (après la liste) — sans la phrase de prudence d’une '
    + 'association (D3 : Mme Martin commande à titre privé)',
    t.includes(AVIS_PAYANT_2B4) && t.indexOf(AVIS_PAYANT_2B4) > t.indexOf('À vérifier') && t.indexOf('À vérifier') > t.indexOf('Ce devis — 2 points')
    && !t.includes(PRUDENCE_PAYANT_2B4));
  await jugerLaCarte('la carte de « Terrasse »');
  await capture('44-remettre-terrasse-carte');

  /* LA VALIDITÉ : « Conditions » s'ouvre SUR ce champ (E-13) — il était à
     y = 1 132 à l'ouverture, hors de l'écran —, et son retour dit « ‹ Liste ». */
  await toucher(bouton('Choisir la validité'));
  const titreV = page.getByText('Validité de l’offre', { exact: true }).first();
  await titreV.waitFor({ timeout: 5000 });
  await attendre(500);
  const bv = await titreV.boundingBox();
  verifier(`« Choisir la validité » ouvre « Conditions » SUR la validité (titre à y = ${bv && Math.round(bv.y)} sur 844)`,
    !!bv && bv.y >= 0 && bv.y < 844 - 100);
  verifier('…et son retour dit « ‹ Liste »', (await parLibelle(RETOUR_LISTE_CONDITIONS).count()) === 1 && (await texte()).includes('‹ Liste'));
  await capture('45-remettre-conditions-sur-la-validite');
  const avant = await lectures();
  await toucher(bouton('Valable 30 jours'));
  await toucher(parLibelle(RETOUR_LISTE_CONDITIONS));
  verifier('« ‹ Liste » RAMÈNE à la liste, pas au devis', await enCarte());
  await jusqua(async () => (await texte()).includes('Ce devis — 1 point'), DELAI_ECRITURE + 2000);
  verifier(`…relue après l’écriture : le point de la validité S’ÉTEINT, « Ce devis — 1 point » (${(await lectures()) - avant} lecture(s))`,
    (await texte()).includes('Ce devis — 1 point') && !(await texte()).includes('Choisissez la durée de validité du devis.')
    && (await lectures()) - avant >= 1);
  await capture('46-remettre-terrasse-un-point');

  await toucher(bouton('Choisir : acompte ou arrhes'));
  const etiq = page.getByText('Acompte ou arrhes ?', { exact: true }).first();
  await etiq.waitFor({ timeout: 5000 });
  await attendre(500);
  const be = await etiq.boundingBox();
  verifier(`« Choisir : acompte ou arrhes » ouvre « Conditions » SUR la nature (y = ${be && Math.round(be.y)})`, !!be && be.y >= 0 && be.y < 844 - 100);
  await toucher(bouton('C’est un acompte'));
  await toucher(parLibelle(RETOUR_LISTE_CONDITIONS));
  await jusqua(async () => (await texte()).includes('Ce devis — aucun point'), DELAI_ECRITURE + 2000);
  const t2 = await texte();
  verifier('…le dernier point s’éteint : « Ce devis — aucun point », « rien ne manque », et « Pas encore vérifié » dessous',
    t2.includes('Ce devis — aucun point') && t2.includes('Ce devis : rien ne manque de ce qu’Opus vérifie aujourd’hui.')
    && t2.indexOf('Pas encore vérifié') > t2.indexOf('rien ne manque'));
  await toucher(parLibelle('Revenir au devis'));
  verifier('« ‹ Devis » revient au DEVIS : le retour à la liste ne vaut qu’une fois', !(await enCarte()));
  await jusqua(async () => /ce devis — aucun point/.test(await libelleLigne()), 4000);
  verifier('la ligne du haut a suivi', /ce devis — aucun point/.test(await libelleLigne()), await libelleLigne());
  verifier('…et « Conditions », OUVERTE NORMALEMENT, revient au devis (« ‹ Devis »)', await (async () => {
    await toucher(page.getByLabel(/^Conditions : /).first());
    const ok = (await parLibelle('Enregistrer les conditions et revenir au devis').count()) === 1;
    await toucher(parLibelle('Enregistrer les conditions et revenir au devis'));
    return ok && !(await enCarte());
  })());

  /* L'AIDE DU TAUX RÉDUIT (réponse 3 du 05/11) : sous 10 %, pas sous 20 %. */
  await toucher(page.locator('button[aria-label^="Platelage de terrasse"]').first());
  /* TXT-3 (relecture de 2b-1) : l'aide dit les CONDITIONS du taux réduit,
     écrites ici en toutes lettres — une mesure qui l'importerait du code ne
     vérifierait rien. */
  const AIDE_TAUX = 'À 10 % ou 5,5 %, le client devra certifier sur le devis que les conditions du taux réduit sont remplies : un logement '
    + 'achevé depuis plus de deux ans, des travaux qui ne créent pas un immeuble neuf et n’agrandissent pas la surface de plus de 10 % ; à 5,5 %, '
    + 'des travaux de rénovation énergétique. Le devis imprime, au-dessus des signatures, la certification proposée par '
    + 'l’administration, avec la place où votre client signe. Gardez le devis qu’il vous renvoie signé : sans lui, le taux '
    + 'normal s’applique.';
  verifier('une ligne à 10 % : l’aide « le client devra certifier sur le devis que les conditions du taux réduit sont remplies… » sous le taux',
    (await texte()).includes(AIDE_TAUX));
  await capture('47-remettre-aide-taux-reduit');
  await toucher(bouton(/^TVA à 20/));
  await attendre(400);
  verifier('…et elle disparaît à 20 %', !(await texte()).includes('le client devra certifier sur le devis'));
  await toucher(bouton(/^TVA à 10/));
  await fermerCarte();
  await toucher(parLibelle('Revenir en arrière'));
  await jusqua(async () => !(await dansLaSaisie()), DELAI_ECRITURE + 3000);
});

await section('Un brouillon NEUF : aucune lecture avant qu’il soit en base, puis la liste, et chaque point mène à son endroit (lot 2b-1)', async () => {
  await ecouterLaListe(true);
  await allerAMesDevis();
  const avant = await lectures();
  await toucher(page.getByText('Nouveau devis', { exact: true }).first());
  await page.getByText(BANDEAU).first().waitFor({ timeout: 8000 });
  await attendre(900);
  const l = await libelleLigne();
  verifier('la ligne du haut : « Écrivez une première ligne : la liste se calculera ensuite. » — jamais « rien ne manque »',
    l === 'Pour le remettre : Écrivez une première ligne : la liste se calculera ensuite.' && !(await texte()).includes('rien ne manque'), l);
  verifier('…ce n’est PAS une cible (il n’y a rien à ouvrir)', (await page.getByRole('button', { name: /^Pour le remettre/ }).count()) === 0);
  verifier(`…et AUCUNE lecture tant que le brouillon n’est pas en base (${(await lectures()) - avant}) : la fonction rendrait OP027`,
    (await lectures()) - avant === 0);
  hauteursLigne.push(['pas en base', Math.round((await ligneHaut().boundingBox()).height)]);
  await capture('48-remettre-neuf');
  /* LE PREMIER GESTE : le délai par défaut, d'un appui — le brouillon naît. */
  await toucher(page.getByRole('button', { name: 'Dans les 30 jours suivant la signature du devis', exact: true }).first());
  await jusqua(async () => COMPTE.test(await libelleLigne()), DELAI_ECRITURE + 2000);
  const l2 = await libelleLigne();
  /* 2b-4 (cahier §5.5 point 10, critique ÉCRAN-9) : un brouillon NEUF naît
     sans prix du devis lui-même — CINQ points, celui du rang 12 compris.
     2b-5 (cahier §5.5) : et sans rien dire des déchets — SIX points, celui
     du rang 13 compris, « Par prudence » (aucune réponse). 2b-6 (cahier
     §5.6) : et sans rien dire des travaux d'énergie — SEPT points, celui du
     rang 14 compris, « Par prudence » (la réponse « à quel titre » est
     vide). */
  verifier('…la liste ARRIVE au premier enregistrement : client, poste, lieu, validité, prix du devis lui-même, déchets, travaux '
    + 'd’énergie — « ce devis — 7 points »',
    COMPTE.test(l2) && COMPTE.exec(l2)[1] === '7 points' && (await lectures()) - avant >= 1, l2);
  await toucher(ligneHaut());
  const t = await texte();
  verifier('la carte : les sept points (2b-4 : « Dites si le devis lui-même est gratuit ou payant… », 2b-5 : « Dites ce que deviendront '
    + 'les déchets… », 2b-6 : « Dites quels travaux d’énergie… », « Par prudence » tous trois, dans cet ordre), puis l’AVIS '
    + '« pas de titre », À PART, après la liste — et jamais compté',
    t.includes('Ce devis ne s’adresse encore à personne') && t.includes('Ce devis ne chiffre encore aucun travail')
    && t.includes('Écrivez le lieu des travaux.') && t.includes('Choisissez la durée de validité')
    && t.includes(POINT_COUT_2B4) && t.slice(Math.max(0, t.indexOf(POINT_COUT_2B4) - 40), t.indexOf(POINT_COUT_2B4)).includes('Par prudence')
    && t.includes(POINT_DECHETS_PRUDENCE) && t.indexOf(POINT_DECHETS_PRUDENCE) > t.indexOf(POINT_COUT_2B4)
    && t.slice(Math.max(0, t.indexOf(POINT_DECHETS_PRUDENCE) - 40), t.indexOf(POINT_DECHETS_PRUDENCE)).includes('Par prudence')
    && t.includes(POINT_ENERGIE_PRUDENCE) && t.indexOf(POINT_ENERGIE_PRUDENCE) > t.indexOf(POINT_DECHETS_PRUDENCE)
    && t.slice(Math.max(0, t.indexOf(POINT_ENERGIE_PRUDENCE) - 40), t.indexOf(POINT_ENERGIE_PRUDENCE)).includes('Par prudence')
    && t.includes('Ce devis — 7 points') && t.includes('À vérifier')
    && t.includes('Ce devis n’a pas de titre : le document dira seulement « Devis ».')
    && t.indexOf('À vérifier') > t.indexOf('Mentions dues à un particulier'));
  await jugerLaCarte('la carte du brouillon neuf');
  await capture('49-remettre-neuf-carte');
  /* LE CLIENT : la feuille « Pour qui ? » se pose PAR-DESSUS la liste ;
     choisir écrit, la liste se relit, le point s'éteint. */
  await toucher(bouton('Choisir le client'));
  await page.getByRole('button', { name: /Mme Martin/ }).first().waitFor({ timeout: 6000 });
  await toucher(page.getByRole('button', { name: /Mme Martin/ }).first());
  await jusqua(async () => (await enCarte()) && !(await texte()).includes('Ce devis ne s’adresse encore à personne'), DELAI_ECRITURE + 2000);
  verifier('« Choisir le client » → Mme Martin : la carte est toujours là, relue, et le point du client S’EST ÉTEINT',
    (await enCarte()) && !(await texte()).includes('Ce devis ne s’adresse encore à personne'));
  /* UN POSTE : sa carte s'ouvre, et son retour ramène à la liste. */
  await toucher(bouton('Ajouter un poste'));
  verifier('« Ajouter un poste » ouvre une carte de ligne, dont le retour dit « ‹ Liste »',
    (await parLibelle(RETOUR_LISTE_CARTE).count()) === 1 && (await texte()).includes('‹ Liste'));
  await capture('50-remettre-poste-depuis-la-liste');
  /* ECR-1 (relecture de 2b-1) : la ligne écrite DEPUIS la liste part au
     retour ; pendant son envoi, la partie « Ce devis » de la carte se tait
     (« Ce devis : la liste se met à jour. ») au lieu de redire « Ce devis ne
     chiffre encore aucun travail » sous un poste qu'on vient d'écrire. On
     relève la carte toutes les 10 ms, dans la page. */
  await taper('Chaperon de muret');
  await toucher(parLibelle('forfait'));
  await viderEtTaper(parLibelle('Quantité'), '1');
  /* Les écritures RALENTIES (2,5 s, sous les 8 s de la file) : la ligne part
     en quittant le prix, et reste en route pendant qu'on revient à la liste —
     sans cela, la démonstration écrit plus vite que le doigt ne revient, et
     l'état « en route » ne se voit jamais. */
  await page.evaluate(() => { window.__opusPauseEcritures = 2500; });
  await viderEtTaper(parLibelle('Prix unitaire HT'), '45');
  await toucher(parLibelle('TVA à 20 %'));
  /* Ce que la carte DIT : depuis la relecture 2 (REL-3), la partie « Ce
     devis » qui se tait reste montée, invisible et cachée à VoiceOver
     (`aria-hidden`) — `innerText` la lirait quand même. On la retire le
     temps de lire, comme `texteLu` plus bas. */
  await page.evaluate((titre) => {
    window.__opusCarte = [];
    let prec = null;
    window.__opusCarteMinuteur = setInterval(() => {
      const caches = [...document.querySelectorAll('[aria-hidden="true"]')];
      const avant = caches.map((e) => e.style.display);
      caches.forEach((e) => { e.style.display = 'none'; });
      const t = document.body.innerText;
      caches.forEach((e, i) => { e.style.display = avant[i]; });
      const i = t.indexOf(titre);
      const v = i >= 0 ? t.slice(i, i + 600) : null;
      if (v && v !== prec) { window.__opusCarte.push(v); prec = v; }
    }, 10);
  }, TITRE_LISTE);
  await toucher(parLibelle(RETOUR_LISTE_CARTE));
  verifier('…et ce retour ramène à la LISTE', await enCarte());
  await jusqua(async () => /Ce devis — \d+ points?/.test(await texte()) && !(await texte()).includes('Ce devis : la liste se met à jour.'), DELAI_ECRITURE + 2000);
  const vuesCarte = net(JSON.stringify(await page.evaluate(() => { clearInterval(window.__opusCarteMinuteur); window.__opusPauseEcritures = null; return window.__opusCarte; })));
  verifier('…pendant l’envoi de la ligne, la carte ne dit JAMAIS « Ce devis ne chiffre encore aucun travail », et dit « Ce devis : la liste se met à jour. »',
    !vuesCarte.includes('Ce devis ne chiffre encore aucun travail') && vuesCarte.includes('Ce devis : la liste se met à jour.'), vuesCarte.slice(0, 400));
  verifier('…puis la liste relue ne réclame plus de poste', !(await texte()).includes('Ce devis ne chiffre encore aucun travail'));
  await toucher(parLibelle('Revenir au devis'));
  /* LE DÉLAI : effacé, son point revient ; « Écrire le délai » ferme la
     liste et donne le focus au champ (E-16). */
  const delai = parLibelle('Délai d’exécution');
  await delai.scrollIntoViewIfNeeded();
  await delai.fill('');
  await delai.evaluate((e) => e.blur());
  await attendre(1500);
  await page.evaluate(() => window.scrollTo(0, 0));
  await ligneHaut().scrollIntoViewIfNeeded();
  await toucher(ligneHaut());
  await jusqua(async () => (await bouton('Écrire le délai').count()) > 0, DELAI_ECRITURE + 2000);
  await page.evaluate(() => { window.__opusFocus = []; });
  await toucher(bouton('Écrire le délai'));
  await attendre(300);
  const f = await page.evaluate(() => window.__opusFocus.slice());
  verifier('« Écrire le délai » ferme la liste et donne le FOCUS au champ du délai', f.includes('Délai d’exécution') && !(await enCarte()),
    JSON.stringify(f));
  await capture('51-remettre-focus-delai');
});

await section('Une lecture COUPÉE : jamais « rien ne manque », « Réessayer » relit ; OP027 sans « Réessayer » (lot 2b-1)', async () => {
  await ecouterLaListe(true);
  await page.evaluate(() => { window.__opusListe.casser = 'reseau'; });
  const objet = parLibelle('Objet du devis');
  await objet.scrollIntoViewIfNeeded();
  await objet.fill('Essai de lecture coupée');
  await objet.evaluate((e) => e.blur());
  await jusqua(async () => (await libelleLigne()).includes('non lue'), DELAI_ECRITURE + 2000);
  const l = await libelleLigne();
  verifier('la ligne du haut DEVIENT le bouton « Réessayer » — jamais « rien ne manque », jamais l’ancien compte',
    l === 'Liste de ce qu’il manque non lue. Réessayer' && !(await texte()).includes('rien ne manque')
    && (await page.getByRole('button', { name: 'Liste de ce qu’il manque non lue. Réessayer', exact: true }).count()) >= 1, l);
  hauteursLigne.push(['échec', Math.round((await ligneHaut().boundingBox()).height)]);
  await capture('52-remettre-lecture-coupee');
  await page.evaluate(() => { window.__opusListe.casser = null; });
  const avant = await lectures();
  await toucher(page.getByRole('button', { name: 'Liste de ce qu’il manque non lue. Réessayer', exact: true }).first());
  await jusqua(async () => COMPTE.test(await libelleLigne()), 5000);
  verifier(`« Réessayer » RELIT (${(await lectures()) - avant}) et la liste revient`, COMPTE.test(await libelleLigne()) && (await lectures()) - avant >= 1,
    await libelleLigne());
  /* OP027 : un refus définitif — la phrase de la base, aucun « Réessayer ». */
  await page.evaluate(() => { window.__opusListe.casser = 'op027'; });
  await objet.fill('Essai OP027');
  await objet.evaluate((e) => e.blur());
  await jusqua(async () => (await libelleLigne()).includes('n’est pas le vôtre'), DELAI_ECRITURE + 2000);
  const l3 = await libelleLigne();
  verifier('OP027 : la phrase de la base, et AUCUN « Réessayer »', l3.includes('Ce devis n’existe pas, ou il n’est pas le vôtre.')
    && (await page.getByRole('button', { name: /Réessayer/ }).count()) === 0, l3);
  await toucher(ligneHaut());
  const t = await texte();
  verifier('…la carte dit la phrase, sans « Liste non lue — Réessayer » ni « rien ne manque »',
    t.includes('Ce devis n’existe pas, ou il n’est pas le vôtre.') && !t.includes('Liste non lue — Réessayer') && !t.includes('rien ne manque'));
  await capture('53-remettre-op027');
  await page.evaluate(() => { window.__opusListe.casser = null; });
  await toucher(parLibelle('Revenir au devis'));
  noter('hauteur de la ligne du haut selon l’état', JSON.stringify(hauteursLigne));
  verifier('la ligne du haut garde la MÊME hauteur dans tous les états mesurés (liste, pas en base, échec) : rien ne saute sous le doigt',
    hauteursLigne.length >= 3 && new Set(hauteursLigne.map(([, h]) => h)).size === 1, JSON.stringify(hauteursLigne));
  await ecouterLaListe(false);
  await toucher(parLibelle('Revenir en arrière'));
  await jusqua(async () => !(await dansLaSaisie()), DELAI_ECRITURE + 3000);
});

await section('Un brouillon NEUF dont la première ligne est incomplète : « 1 ligne n’est pas encore enregistrée : la liste se calculera ensuite. » (ECR-3)', async () => {
  /* Relecture de 2b-1, ECR-3 : avant, la ligne du haut disait « elle n’est
     pas comptée dans cette liste » — alors qu'AUCUNE liste n'existe tant que
     le brouillon n'est pas en base. */
  await allerAMesDevis();
  await toucher(page.getByText('Nouveau devis', { exact: true }).first());
  await page.getByText(BANDEAU).first().waitFor({ timeout: 8000 });
  await attendre(900);
  await toucher(parLibelle('Ajouter un poste chiffré'));
  await taper('Ligne laissée incomplète');
  await toucher(parLibelle('forfait'));
  await viderEtTaper(parLibelle('Quantité'), '1');
  await viderEtTaper(parLibelle('Prix unitaire HT'), '0');
  await toucher(parLibelle('TVA à 20 %'));
  await fermerCarte();
  await attendre(600);
  verifier('la ligne reste « Incomplète — La compléter »', (await page.getByLabel('Ligne incomplète. La compléter', { exact: true }).count()) === 1);
  const l = await libelleLigne();
  verifier('la ligne du haut : « 1 ligne n’est pas encore enregistrée : la liste se calculera ensuite. » — jamais « pas comptée dans cette liste »',
    l === 'Pour le remettre : 1 ligne n’est pas encore enregistrée : la liste se calculera ensuite.' && !(await texte()).includes('pas comptée dans cette liste'), l);
  verifier('…ce n’est PAS une cible (il n’y a rien à ouvrir)', (await page.getByRole('button', { name: /^Pour le remettre/ }).count()) === 0);
  const h = Math.round((await ligneHaut().boundingBox()).height);
  const hPasEnBase = (hauteursLigne.find(([k]) => k === 'pas en base') || [])[1];
  verifier(`…et la MÊME hauteur que « pas en base » (${h} pour ${hPasEnBase})`, h === hPasEnBase);
  await capture('54-remettre-neuf-ligne-incomplete');
  await toucher(parLibelle('Ligne incomplète. La compléter'));
  await toucher(parLibelle('Retirer cette ligne'));
  await toucher(parLibelle('Confirmer : retirer cette ligne'));
  verifier('la ligne retirée, la ligne du haut revient à « Écrivez une première ligne… »',
    !!(await jusqua(async () => (await libelleLigne()) === 'Pour le remettre : Écrivez une première ligne : la liste se calculera ensuite.', 3000)),
    await libelleLigne());
  await toucher(parLibelle('Revenir en arrière'));
  await jusqua(async () => !(await dansLaSaisie()), DELAI_ECRITURE + 3000);
});

/* ======================================================================== */
/*  RELECTURE 2 DE 2b-1 (06/11) — CE QUI NE DOIT PLUS BOUGER SOUS LE DOIGT   */
/* ======================================================================== */
/* `texteLu` (ce que la page montre, sans ses gabarits invisibles) est défini
   plus haut, à côté de `texte` : depuis 2b-2, des sections qui le précèdent
   en ont besoin. */

/* REL-1 : LA LIGNE DU HAUT NE SAUTE PLUS À LA PREMIÈRE LETTRE TAPÉE DANS
   L'EN-TÊTE quand une ligne du devis est incomplète (état « pas compté »,
   décision D-A). Avant : 92 → 74 points à 390, 110 → 74 à 375 et 320, à la
   première frappe dans le délai, puis retour au retour de la liste — tout
   ce qui est dessous bougeait (au navigateur, le défilement compensait et
   le champ perdait le focus). Un enregistreur dans la page relève, à chaque
   image, la hauteur de la ligne, le défilement et l'étiquette de la ligne :
   la hauteur et le défilement ne doivent prendre qu'UNE valeur, avant,
   pendant (l'état « en route » doit avoir été VU — sinon la mesure ne
   prouve rien) et après le retour de la liste. */
await section('La ligne « Pour le remettre » garde sa hauteur pendant la frappe dans l’en-tête, une ligne incomplète (relecture 2, REL-1)', async () => {
  const tailleAvant = page.viewportSize();
  for (const [L, H] of [[390, 844], [375, 667], [320, 568]]) {
    await page.setViewportSize({ width: L, height: H });
    await attendre(500);
    await allerAMesDevis();
    await ouvrirLeDevis('Muret de clôture');
    await jusqua(async () => COMPTE.test(await libelleLigne()), 6000);
    await toucher(page.getByRole('button', { name: 'Ajouter un poste chiffré', exact: true }).first());
    await attendre(400);
    await page.locator('[aria-label="Désignation de la ligne"]').last().fill(`Chaperon ${L}`);
    await fermerCarte();
    const da = await jusqua(async () => (await libelleLigne()).includes(`${PAS_COMPTE_1} Dernière liste : `), 4000);
    verifier(`${L}×${H} : une ligne incomplète — la ligne du haut dit la phrase ET le décompte (D-A)`, !!da, await libelleLigne());
    const delai = parLibelle('Délai d’exécution');
    await delai.scrollIntoViewIfNeeded();
    await attendre(500);
    await page.evaluate(() => {
      window.__opusLigne = [];
      const ligne = () => document.querySelector('[aria-label^="Pour le remettre"], [aria-label^="Liste de ce qu"]');
      const champ = () => document.querySelector('[aria-label="Délai d’exécution"]');
      const defile = () => {
        let e = champ();
        while (e && e !== document.body) {
          if (/(auto|scroll)/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight) return e;
          e = e.parentElement;
        }
        return document.scrollingElement;
      };
      let prec = '';
      window.__opusLigneFin = false;
      const pas = () => {
        const l = ligne();
        const d = defile();
        /* Le texte LU, posé en couche sur les gabarits, ne doit jamais
           donner la hauteur (D-A bis : la hauteur est celle du PLUS GRAND
           gabarit) : on mesure de combien sa couche dépasse le plus haut
           d'entre eux. Les gabarits sont les couches cachées
           (`aria-hidden`) ; le texte lu, la couche qui ne l'est pas. */
        const cache = l && l.querySelector('[aria-hidden="true"]');
        const boite = cache && cache.parentElement;
        const couches = boite ? [...boite.children] : [];
        const gabarits = couches.filter((e) => e.getAttribute('aria-hidden') === 'true');
        const lu = couches.find((e) => e.getAttribute('aria-hidden') !== 'true');
        const plusHaut = gabarits.reduce((m, e) => Math.max(m, e.getBoundingClientRect().height), 0);
        const deborde = lu ? Math.round(lu.getBoundingClientRect().height - plusHaut) : 0;
        /* …ET NI COUPÉ (banc de la relecture 2, A9) : un `numberOfLines`
           posé sur le texte lu le tronquait à 320 et 375 — il ne
           débordait plus, donc rien ne rougissait, alors que le titre de
           la vérification promettait « sans être coupé ». Un texte tronqué
           par react-native-web a plus de contenu que de place : on le
           mesure sur le TEXTE de la couche, pas sur la couche. */
        const texteLuDOM = lu && (lu.querySelector('[dir]') || lu);
        const coupe = texteLuDOM ? texteLuDOM.scrollHeight > texteLuDOM.clientHeight + 1 : false;
        const v = [l ? Math.round(l.getBoundingClientRect().height) : -1, d ? Math.round(d.scrollTop) : -1,
          l ? (l.getAttribute('aria-label') || '') : '', document.activeElement ? (document.activeElement.getAttribute('aria-label') || '') : '',
          deborde, coupe];
        const k = JSON.stringify(v);
        if (k !== prec) { window.__opusLigne.push(v); prec = k; }
        if (!window.__opusLigneFin) requestAnimationFrame(pas);
      };
      requestAnimationFrame(pas);
    });
    await toucher(delai);
    await page.keyboard.press('End');
    await taper('x');
    await attendre(600);
    await delai.evaluate((e) => e.blur());
    await jusqua(async () => (await libelleLigne()).includes(`${PAS_COMPTE_1} Dernière liste : `)
      && (await page.evaluate(() => window.__opusLigne.some(([, , l]) => /Des changements partent/.test(l)))), DELAI_ECRITURE + 2000);
    await attendre(400);
    const vu = await page.evaluate(() => { window.__opusLigneFin = true; return window.__opusLigne; });
    const hauteurs = [...new Set(vu.map(([h]) => h))];
    const defilements = [...new Set(vu.map(([, d]) => d))];
    const enRouteVu = vu.some(([, , l]) => net(l) === `Pour le remettre : ${EN_ROUTE_LIGNE} Ouvrir la liste`);
    const retourVu = net(vu[vu.length - 1][2]).includes(`${PAS_COMPTE_1} Dernière liste : `);
    noter(`ligne du haut à ${L}×${H}, avant / pendant / après la première frappe`, `hauteurs ${JSON.stringify(hauteurs)}, défilement `
      + `${JSON.stringify(defilements)}, focus gardé pendant la frappe : ${vu.filter(([, , l]) => /Des changements partent/.test(l)).some(([, , , a]) => a === 'Délai d’exécution')}`);
    verifier(`${L}×${H} : la hauteur de la ligne du haut ne bouge PAS pendant la frappe dans le délai, ni au retour de la liste `
      + `(${hauteurs.join(', ')} points) — et l’état « Des changements partent » a bien été vu`, hauteurs.length === 1 && enRouteVu && retourVu,
    JSON.stringify(vu.map(([h, d, l]) => [h, d, net(l).slice(18, 60)])));
    verifier(`${L}×${H} : …et RIEN ne défile sous le doigt (${defilements.join(', ')})`, defilements.length === 1, JSON.stringify(defilements));
    const debords = vu.map(([, , , , x]) => x).filter((x) => x > 0);
    const coupes = vu.filter(([, , , , , c]) => c).map(([, , l]) => net(l).slice(18, 60));
    verifier(`${L}×${H} : …et le texte lu ne dépasse JAMAIS le plus haut des gabarits, à aucune image (il est posé en couche par-dessus, sans `
      + 'être coupé)',
      debords.length === 0 && coupes.length === 0 && vu.some(([, , , , x]) => x !== undefined), JSON.stringify({ debords, coupes }));
    await capture(`60-rel1-ligne-${L}`);
    /* Le ménage : la ligne incomplète part, on revient à « Mes devis ». */
    await toucher(parLibelle('Ligne incomplète. La compléter'));
    await toucher(parLibelle('Retirer cette ligne'));
    await toucher(parLibelle('Confirmer : retirer cette ligne'));
    await jusqua(async () => COMPTE.test(await libelleLigne()), DELAI_ECRITURE + 2000);
    await toucher(parLibelle('Revenir en arrière'));
    await jusqua(async () => !(await dansLaSaisie()), DELAI_ECRITURE + 3000);
  }
  await page.setViewportSize(tailleAvant);
  await attendre(400);
});

/* REL-3 : DANS LA CARTE, LA PARTIE « CE DEVIS » QUI SE RELIT GARDE SA PLACE.
   Avant : elle était retirée pendant la relecture, et tout ce qui la suit
   remontait puis redescendait — le premier bouton de « Votre entreprise »
   passait de y = 400 à y = 470 (390×844), alors que la liste revenait
   IDENTIQUE (« x » ajouté au délai, la carte ouverte aussitôt). La place est
   maintenant gardée par la dernière liste sûre, montée INVISIBLE et cachée
   à l'accessibilité, sous « Ce devis : la liste se met à jour. ». */
await section('La carte : le premier bouton de « Votre entreprise » ne bouge pas pendant une relecture du devis (relecture 2, REL-3)', async () => {
  const tailleAvant = page.viewportSize();
  await page.setViewportSize({ width: 390, height: 844 });
  await attendre(400);
  await allerAMesDevis();
  await ouvrirLeDevis('Muret de clôture');
  await jusqua(async () => COMPTE.test(await libelleLigne()) && COMPTE.exec(await libelleLigne())[1] === 'aucun point', 6000);
  const delai = parLibelle('Délai d’exécution');
  await toucher(delai);
  await page.keyboard.press('End');
  await taper(' x');
  await attendre(150);
  await page.evaluate(() => {
    window.__opusCarteRel3 = [];
    window.__opusCarteRel3Fin = false;
    const lisible = (e) => { let x = e; while (x) { if (getComputedStyle(x).opacity === '0' || x.getAttribute('aria-hidden') === 'true') return false; x = x.parentElement; } return true; };
    let prec = '';
    const pas = () => {
      const b = [...document.querySelectorAll('[role="button"]')].filter(lisible)
        .find((e) => /^Compléter dans « Mon entreprise »/.test(e.getAttribute('aria-label') || ''));
      /* Toutes les FEUILLES qui portent du texte, pas seulement les `div` :
         un titre (`accessibilityRole="header"`) est rendu en `h1`…`h6`. */
      const feuilles = [...document.querySelectorAll('body *')].filter((d) => d.children.length === 0 && (d.innerText || '').trim());
      const lus = feuilles.filter(lisible).map((d) => d.innerText);
      const gardes = feuilles.filter((d) => !lisible(d)).map((d) => d.innerText);
      /* LA PHRASE EST POSÉE À LA PLACE DU TITRE GARDÉ (banc de la relecture
         2, C10) : l'écart entre le haut de « Ce devis : la liste se met à
         jour. » et celui du titre « Ce devis — … », gardé invisible dessous.
         Sans la marge du titre, la phrase montait de 16 points, et rien ne
         le voyait. */
      const phrase = feuilles.filter(lisible).find((d) => d.innerText === 'Ce devis : la liste se met à jour.');
      const titreGarde = feuilles.filter((d) => !lisible(d)).find((d) => /^Ce devis — /.test(d.innerText));
      const dy = phrase && titreGarde ? Math.round(phrase.getBoundingClientRect().top - titreGarde.getBoundingClientRect().top) : null;
      /* …ET LA PARTIE GARDÉE EST INVISIBLE, PAS ESTOMPÉE (banc de la
         relecture 2, C2) : cachée à l'accessibilité mais à 35 % d'opacité,
         elle montrait encore « Ce devis — … » et « rien ne manque » sous la
         phrase — ce qu'ECR-1 interdit — et la mesure, qui tenait pour
         illisible tout ce qui est `aria-hidden`, ne le voyait pas. On
         calcule l'opacité RÉELLE de chaque feuille de la partie gardée. */
      const opacite = (e) => { let o = 1; let x = e; while (x) { o *= Number(getComputedStyle(x).opacity); x = x.parentElement; } return o; };
      const estompes = feuilles.filter((f) => !lisible(f) && /^Ce devis — |rien ne manque/.test(f.innerText) && opacite(f) > 0.01).length;
      const v = [b ? Math.round(b.getBoundingClientRect().y) : null, lus.includes('Ce devis : la liste se met à jour.'),
        lus.some((t) => /^Ce devis — /.test(t)), lus.some((t) => /rien ne manque/.test(t)), gardes.some((t) => /^Ce devis — /.test(t)),
        lus.filter((t) => /^Des changements partent/.test(t)).length, dy, estompes];
      const k = JSON.stringify(v);
      if (k !== prec) { window.__opusCarteRel3.push(v); prec = k; }
      if (!window.__opusCarteRel3Fin) requestAnimationFrame(pas);
    };
    requestAnimationFrame(pas);
  });
  /* 2b-2 : le bloc « À quel titre ? » allonge l'en-tête — le champ du délai,
     touché, fait défiler la page et la ligne du haut sort de l'écran (relevé :
     y = −210 à 390×844). L'appui sur elle défile donc d'abord, ce qui ferme le
     clavier : l'écriture part AVANT l'appui, et en démonstration elle finit
     (300 ms) avant que la carte s'ouvre — la relecture n'était plus visible
     DANS la carte. Ce n'est pas l'écran qui a changé de règle, c'est la
     géométrie : on ralentit l'écriture le temps de la mesure, comme ailleurs. */
  await page.evaluate(() => { window.__opusPauseEcritures = 2500; });
  await toucher(ligneHaut());
  await page.getByText(TITRE_LISTE, { exact: true }).first().waitFor({ timeout: 5000 });
  await jusqua(async () => { const t = await texteLu(); return t.includes('Ce devis — aucun point') && !t.includes('Ce devis : la liste se met à jour.'); },
    DELAI_ECRITURE + 2000);
  await attendre(400);
  await page.evaluate(() => { window.__opusPauseEcritures = null; });
  const vu = await page.evaluate(() => { window.__opusCarteRel3Fin = true; return window.__opusCarteRel3; });
  const ys = [...new Set(vu.map(([y]) => y).filter((y) => y !== null))];
  const pendant = vu.filter(([, relit]) => relit);
  noter('premier bouton « Compléter dans « Mon entreprise » » pendant la relecture du devis (390×844)',
    `y ${JSON.stringify(ys)} ; images : ${JSON.stringify(vu)}`);
  verifier(`le premier bouton de « Votre entreprise » ne bouge PAS pendant la relecture du devis qui rend la même liste (y = ${ys.join(', ')}) — `
    + 'et la relecture a bien été vue (« Ce devis : la liste se met à jour. »)', ys.length === 1 && pendant.length > 0
    && vu[vu.length - 1][2] && !vu[vu.length - 1][1], JSON.stringify(vu));
  verifier('…pendant la relecture, la partie « Ce devis » est GARDÉE invisible (ni « Ce devis — … » ni « rien ne manque » ne se lisent, mais '
    + 'la partie est montée, cachée à l’accessibilité, à opacité NULLE — jamais estompée), et « Des changements partent » n’est pas écrit en '
    + 'tête de la carte',
  pendant.every(([, , titreLu, rienLu, garde, enTete, , estompes]) => !titreLu && !rienLu && garde && enTete <= 2 && estompes === 0),
  JSON.stringify(pendant));
  verifier('…et « Ce devis : la liste se met à jour. » est posée À LA PLACE du titre qu’elle remplace (le même haut, à un point près, '
    + `à chaque image : ${JSON.stringify([...new Set(pendant.map(([, , , , , , dy]) => dy))])})`,
  pendant.every(([, , , , , , dy]) => dy !== null && Math.abs(dy) <= 1), JSON.stringify(pendant));
  await capture('61-rel3-carte-apres');
  await toucher(parLibelle('Revenir au devis'));
  await toucher(parLibelle('Revenir en arrière'));
  await jusqua(async () => !(await dansLaSaisie()), DELAI_ECRITURE + 3000);
  await page.setViewportSize(tailleAvant);
  await attendre(400);
});

/* REL-2, SIMPLIFIÉ (relecture 4 de 2b-1, 06/11/2026) : LE RETOUR DE « MON
   ENTREPRISE » RELIT LA LISTE, UNE FOIS, AVEC SES DEUX CAUSES — que le
   régime de TVA ait changé ou non. La liste est calculée par la BASE, avec
   le régime qu'elle a au moment de la lecture, et le régime ne s'écrit que
   dans « Mon entreprise » : sa fermeture suffit. Avant (relecture 2), un
   enregistrement qui changeait le régime relisait aussi la liste « Mon
   entreprise » encore ouverte, par un effet qui suivait le régime reçu — la
   machinerie de la relecture 3 (régime de la liste, adoption, inconnu) en
   est née, et elle se trompait dans deux courses. Ici, on COMPTE les
   lectures (`__opusListe.lectures`), ce qui prouve le branchement de la
   saisie : RIEN tant que « Mon entreprise » est ouverte, régime changé ou
   non, et EXACTEMENT une lecture à sa fermeture (une seconde, c'est
   quelque chose d'AUTRE qui relit — banc de la relecture 2, R5b). Ce que
   le navigateur ne montre pas ici : « Ce devis » et « Votre entreprise »
   qui se taisent pendant cette lecture — la lecture de démonstration n'a
   aucune pause ; la section D-A bis la RETIENT et les regarde. */
await section('« Mon entreprise » refermée relit la liste UNE fois, régime changé ou non ; rien tant qu’elle est ouverte (relecture 4, REL-2)', async () => {
  const tailleAvant = page.viewportSize();
  await page.setViewportSize({ width: 390, height: 844 });
  await attendre(400);
  await allerAMesDevis();
  await ouvrirLeDevis('Muret de clôture');
  await jusqua(async () => COMPTE.test(await libelleLigne()), 6000);
  await ecouterLaListe(true);
  const ouvrirParLaCarte = async () => {
    await toucher(ligneHaut());
    await page.getByText(TITRE_LISTE, { exact: true }).first().waitFor({ timeout: 5000 });
    await toucher(page.locator('[aria-label^="Compléter dans « Mon entreprise »"]').first());
    await jusqua(async () => (await parLibelle('Fermer « Mon entreprise »').count()) > 0, 5000);
    await attendre(600);
    if ((await page.getByRole('radio', { name: /^Régime réel/ }).count()) === 0) {
      await toucher(bouton(/^(Compléter|Modifier) mes informations de devis$/));
    }
    await page.getByRole('radio', { name: /^Régime réel/ }).first().waitFor({ timeout: 5000 });
  };
  const enregistrer = async () => {
    await toucher(bouton('Enregistrer mes informations de devis'));
    await jusqua(async () => (await bouton(/^(Compléter|Modifier) mes informations de devis$/).count()) > 0, 5000);
    await attendre(800);
  };
  const fermer = async () => {
    await toucher(parLibelle('Fermer « Mon entreprise »'));
    await attendre(1200);
  };
  /* 1. Même régime (réel → réel) : enregistrer ne relit rien ; fermer relit, une fois. */
  await ouvrirParLaCarte();
  let l0 = await lectures();
  await toucher(page.getByRole('radio', { name: /^Régime réel/ }).first());
  await enregistrer();
  const memeOuverte = (await lectures()) - l0;
  l0 = await lectures();
  await fermer();
  const memeFermee = (await lectures()) - l0;
  /* 2. Régime changé (réel → franchise) : enregistrer ne relit rien non plus ; fermer relit, une fois. */
  await toucher(parLibelle('Revenir au devis')).catch(() => {});
  await attendre(400);
  await ouvrirParLaCarte();
  l0 = await lectures();
  await toucher(page.getByRole('radio', { name: /^Franchise en base de TVA/ }).first());
  await enregistrer();
  const changeOuverte = (await lectures()) - l0;
  l0 = await lectures();
  await fermer();
  const changeFermee = (await lectures()) - l0;
  const carteFranchise = (await texteLu()).replace(/\s+/g, ' ');
  noter('lectures de la liste, « Mon entreprise » ouverte puis fermée', `régime inchangé : ${memeOuverte} puis ${memeFermee} ; `
    + `régime changé (réel → franchise) : ${changeOuverte} puis ${changeFermee}`);
  verifier(`un enregistrement qui ne change PAS le régime ne relit pas la liste tant que « Mon entreprise » est ouverte (${memeOuverte}), `
    + `sa fermeture la relit UNE fois (${memeFermee})`, memeOuverte === 0 && memeFermee === 1);
  verifier(`le régime CHANGÉ (réel → franchise) ne relit RIEN non plus tant que « Mon entreprise » est ouverte (${changeOuverte}) — rien `
    + `n’écoute plus le régime (relecture 4) —, et sa fermeture relit la liste UNE fois (${changeFermee})`, changeOuverte === 0 && changeFermee === 1);
  await capture('62-rel2-carte-franchise');
  noter('la carte au retour, en franchise', carteFranchise.slice(carteFranchise.indexOf(TITRE_LISTE), carteFranchise.indexOf(TITRE_LISTE) + 300));
  /* Le ménage : retour au réel, par le bandeau du régime. */
  await toucher(parLibelle('Revenir au devis')).catch(() => {});
  await attendre(400);
  await toucher(parLibelle('Ouvrir Mon entreprise, section TVA'));
  await jusqua(async () => (await parLibelle('Fermer « Mon entreprise »').count()) > 0, 5000);
  await attendre(600);
  if ((await page.getByRole('radio', { name: /^Régime réel/ }).count()) === 0) {
    await toucher(bouton(/^(Compléter|Modifier) mes informations de devis$/));
  }
  l0 = await lectures();
  await toucher(page.getByRole('radio', { name: /^Régime réel/ }).first());
  await enregistrer();
  const retourReel = (await lectures()) - l0;
  l0 = await lectures();
  await fermer();
  const retourReelFerme = (await lectures()) - l0;
  verifier(`…et le retour au réel ne relit rien « Mon entreprise » encore ouverte (${retourReel}), puis UNE fois à sa fermeture (${retourReelFerme})`,
    retourReel === 0 && retourReelFerme === 1);
  await ecouterLaListe(false);
  await toucher(parLibelle('Revenir en arrière'));
  await jusqua(async () => !(await dansLaSaisie()), DELAI_ECRITURE + 3000);
  await page.setViewportSize(tailleAvant);
  await attendre(400);
});

/* ======================================================================== */
/*  RELECTURE 3 DE 2b-1 (06/11/2026) : RELIRE-1, D-A bis, le texte agrandi  */
/* ======================================================================== */
/* LE SETTER DE `monRegime` D'OPUSAPP, retrouvé par la fibre React de la
   saisie (la méthode de la relecture 3 et de sa contre-vérification) : on
   l'appelle exactement comme le fait `lireRegime`. Il doit être UNIQUE.
   La saisie est celle de l'arbre VALIDÉ (`__opusSaisieCourante`, intégration
   2b-4) ; en remontant (`.return`), un parent peut encore être son ancienne
   version, et ses crochets porter le régime d'un rendu plus tôt : on regarde
   donc les DEUX versions de chaque parent, et l'on compte les FILES d'état
   (`queue`), qui sont les mêmes pour les deux — un setter, pas deux. */
const trouverLeSetterDuRegime = () => page.evaluate(() => {
  const el = document.querySelector('[aria-label^="Pour le remettre"], [aria-label^="Liste de ce qu"]');
  if (!el) return 0;
  const saisie = window.__opusSaisieCourante();
  if (!saisie) return 0;
  const regime = saisie.memoizedProps.regime;
  let g = saisie.return;
  const cands = new Set();
  while (g) {
    for (const v of [g, g.alternate]) {
      if (v && typeof v.type === 'function' && v.memoizedState && v.memoizedState.next !== undefined) {
        for (let h = v.memoizedState; h; h = h.next) if (h.queue && h.queue.dispatch && h.memoizedState === regime) cands.add(h.queue);
      }
    }
    if (cands.size) break;
    g = g.return;
  }
  window.__poserRegime = cands.size === 1 ? [...cands][0].dispatch : null;
  return cands.size;
});
const poserRegime = (v) => page.evaluate((x) => window.__poserRegime(x), v);
/* LE RÉGIME QUE LA SAISIE A REÇU — lu dans l'arbre VALIDÉ, jamais par la
   fibre d'un élément du DOM (voir `__opusSaisieCourante`). */
const regimeDeLaSaisie = () => page.evaluate(() => {
  const el = document.querySelector('[aria-label^="Pour le remettre"], [aria-label^="Liste de ce qu"]');
  if (!el) return 'pas de ligne';
  const saisie = window.__opusSaisieCourante();
  return saisie ? JSON.stringify(saisie.memoizedProps.regime) : '?';
});
/* LA LISTE DE LA SAISIE, lue par la même fibre : si elle est SÛRE (une liste
   lue, pas un échec ni une lecture en cours), et si elle porte encore un
   régime — elle ne le doit plus (relecture 4, 06/11/2026 : la base calcule
   la liste avec le sien, et la saisie ne le retient plus à côté). */
const listeDeLaSaisie = () => page.evaluate(() => {
  const el = document.querySelector('[aria-label^="Pour le remettre"], [aria-label^="Liste de ce qu"]');
  if (!el) return null;
  /* L'arbre VALIDÉ, comme pour le régime : l'ancienne version de la saisie
     porte la liste d'un rendu plus tôt. */
  const f = window.__opusSaisieCourante();
  for (let h = f && f.memoizedState; h; h = h.next) {
    const v = h.memoizedState;
    if (v && typeof v === 'object' && 'motifs' in v && 'relecture' in v && 'enLecture' in v) {
      return { sure: Array.isArray(v.motifs), regimeDansLaListe: 'regime' in v || 'derniere' in v };
    }
  }
  return null;
});
/* Un enregistreur, à chaque image : l'étiquette de la ligne du haut, la
   hauteur des deux lignes (haut, bas) — et le texte que la ligne du haut
   MONTRE (banc de la relecture 4, N9 et N10b) : les textes de la ligne qui
   ne sont pas sous un `aria-hidden` (les gabarits le sont), son titre
   « Pour le remettre » retiré. Sans lui, la mesure ne lisait que
   l'étiquette parlée : une ligne qui montrait la phrase SANS le décompte
   (D-A), ou « Des changements partent » pendant que VoiceOver disait « Mise
   à jour de la liste… », passait au vert. */
const enregistrerLesLignes = () => page.evaluate(() => {
  window.__opusLignes = [];
  window.__opusLignesFin = false;
  let prec = '';
  const montre = (l) => {
    const cache = l.querySelector('[aria-hidden="true"]');
    if (cache) {
      const lu = [...cache.parentElement.children].find((e) => e.getAttribute('aria-hidden') !== 'true');
      return lu ? (lu.querySelector('[dir]') || lu).textContent : null;
    }
    const textes = [...l.querySelectorAll('[dir]')];
    return textes.length > 1 ? textes[textes.length - 1].textContent : null;
  };
  const pas = () => {
    const ls = [...document.querySelectorAll('[aria-label^="Pour le remettre"], [aria-label^="Liste de ce qu"]')];
    const v = [ls[0] ? (ls[0].getAttribute('aria-label') || '') : '', ls[0] ? Math.round(ls[0].getBoundingClientRect().height) : -1,
      ls.length > 1 ? Math.round(ls[ls.length - 1].getBoundingClientRect().height) : -1, ls[0] ? montre(ls[0]) : null];
    const k = JSON.stringify(v);
    if (k !== prec) { window.__opusLignes.push(v); prec = k; }
    if (!window.__opusLignesFin) requestAnimationFrame(pas);
  };
  requestAnimationFrame(pas);
});
const lireLesLignes = () => page.evaluate(() => { window.__opusLignesFin = true; return window.__opusLignes; });
/* CE QUE LA LIGNE DIT, recalculé depuis ce qu'elle MONTRE (banc de la
   relecture 4) — la règle de `texteDeLaLigneRemise` écrite une seconde fois,
   EXPRÈS : la phrase, le décompte sous elle (« Dernière liste : »), puis
   « Ouvrir la liste » quand la ligne est une cible ; une phrase qui finit par
   « . » ou « … » n'en reçoit pas un second. Une image dont l'étiquette n'est
   pas celle-là montre une chose et en dit une autre. */
const finDePhrase = (t) => (/[.…]$/.test(t) ? ' ' : '. ');
const etiquetteDuVisible = (v, cible) => {
  const [contenu, ...reste] = String(v).split('\n');
  const compte = reste.join(' ');
  let dit = contenu;
  if (compte) dit = `${dit}${finDePhrase(dit)}Dernière liste : ${compte}`;
  return `Pour le remettre : ${cible ? `${dit}${finDePhrase(dit)}Ouvrir la liste` : dit}`;
};
const desaccordsDesImages = (vu) => vu.filter(([l, , , v]) => /^Pour le remettre : /.test(l) && v !== null && v !== undefined
  && net(l) !== net(etiquetteDuVisible(v, /Ouvrir la liste$/.test(net(l))))).map(([l, , , v]) => `${JSON.stringify(v)} ≠ ${JSON.stringify(l)}`);
/* LA CARTE RELEVÉE (banc de la relecture 4, N11) : le haut de « Ce devis »
   (son titre, ou la phrase posée à sa place) DANS le contenu qui défile —
   compté depuis le grand titre de la carte, pour ne pas mesurer le
   défilement —, et combien de phrases d'état « en route » la carte écrit
   en tête (la ligne de la saisie, dessous, n'est pas comptée). */
const releveDeLaCarte = () => page.evaluate(() => {
  let carte = document.querySelector('[aria-label="Revenir au devis"]');
  while (carte && carte.parentElement && getComputedStyle(carte).position !== 'absolute') carte = carte.parentElement;
  if (!carte) return null;
  const lisible = (e) => { let x = e; while (x) { if (getComputedStyle(x).opacity === '0' || x.getAttribute('aria-hidden') === 'true') return false; x = x.parentElement; } return true; };
  const feuilles = [...carte.querySelectorAll('*')].filter((d) => d.children.length === 0 && (d.innerText || '').trim()).filter(lisible);
  const haut = (re) => { const f = feuilles.find((d) => re.test(d.innerText)); return f ? f.getBoundingClientRect().top : null; };
  const titre = haut(/^Ce qu’il manque pour remettre ce devis$/);
  const ceDevis = haut(/^Ce devis — |^Ce devis : la liste se met à jour\.$/);
  return {
    ceDevis: titre !== null && ceDevis !== null ? Math.round(ceDevis - titre) : null,
    enTete: feuilles.filter((d) => /^(Des changements partent|Mise à jour de la liste…)/.test(d.innerText)).length,
  };
});
const BANDEAU_REGIME = 'Votre régime de TVA n’a pas pu être lu.';
/* CE QUI SE VOIT DANS LES COUCHES DE LA LIGNE (banc de la relecture 3) : les
   hauteurs ne disent ni qu'un gabarit est VISIBLE (« mise à jour… » qui
   transparaît sous le texte lu, si son opacité nulle saute), ni que le texte
   lu est encore À L'ÉCRAN (toutes les couches ramenées de −100 %, le premier
   gabarit compris : la ligne partait à gauche, hors de la vue, sans qu'une
   seule hauteur change). Pour chaque ligne : le nombre de gabarits, combien
   ont une opacité RÉELLE (le produit de leurs ancêtres) non nulle, celle du
   texte lu, et de combien il sort de la boîte de la ligne. */
const regarderLesCouches = () => page.evaluate(() => {
  const opacite = (e) => {
    let o = 1;
    for (let x = e; x && x.nodeType === 1; x = x.parentElement) o *= parseFloat(getComputedStyle(x).opacity || '1');
    return Math.round(o * 100) / 100;
  };
  return [...document.querySelectorAll('[aria-label^="Pour le remettre"]')].map((l) => {
    const r = l.getBoundingClientRect();
    const cache = l.querySelector('[aria-hidden="true"]');
    const couches = cache ? [...cache.parentElement.children] : [];
    const gabs = couches.filter((e) => e.getAttribute('aria-hidden') === 'true');
    const lu = couches.find((e) => e.getAttribute('aria-hidden') !== 'true');
    const t = lu ? (lu.querySelector('[dir]') || lu) : null;
    const tr = t ? t.getBoundingClientRect() : null;
    return {
      gabarits: gabs.length,
      visibles: gabs.filter((g) => opacite(g) > 0).length,
      luOpacite: t ? opacite(t) : null,
      dehors: tr ? Math.max(Math.round(r.left - tr.left), Math.round(tr.right - r.right), 0) : null,
    };
  });
});

/* UN CHANGEMENT DU RÉGIME DE TVA REÇU NE RELIT RIEN ET N'EFFACE RIEN
   (relecture 4 de 2b-1, 06/11/2026, la décision « simplifier »). La liste est
   calculée par la BASE, avec le régime que la base a au moment de la
   lecture : ce que le téléphone sait du régime (pas encore lu, en lecture,
   en échec) ne la rend jamais fausse. Rien n'écoute donc plus le régime ;
   c'est le retour de « Mon entreprise », seul endroit où il s'écrit, qui
   relit (section REL-2 et D-A bis). Avant (relecture 3, RELIRE-1), un échec
   de lecture du régime relisait la liste deux fois sans que rien ait changé,
   et l'effaçait sur un réseau coupé ; la correction d'alors suivait le
   régime de la liste, et se trompait dans deux courses. Le setter de
   `monRegime` d'OpusApp est appelé exactement comme `lireRegime` le fait :
     1. réel → échec → réel, chargement → réel, non déclaré → franchise →
        réel : AUCUNE lecture, la liste reste, et la ligne ne dit jamais « Des
        changements partent » ni « Mise à jour de la liste… » ;
     2. la même suite, réseau coupé : la liste n'est ni relue ni EFFACÉE ;
     3. le vrai chemin : la lecture du régime LÈVE à l'ouverture d'un devis,
        la liste part pendant ce temps et reste RETENUE, « Réessayer » sur le
        bandeau du régime ramène « réel » pendant qu'elle est en vol, puis
        elle revient : UNE lecture en tout, et la liste est sûre. */
await section('Un régime de TVA reçu — échec, lecture, non déclaré, franchise — ne relit rien et n’efface rien (relecture 4)', async () => {
  const tailleAvant = page.viewportSize();
  await page.setViewportSize({ width: 390, height: 844 });
  await attendre(400);
  await allerAMesDevis();
  await ouvrirLeDevis('Muret de clôture');
  await jusqua(async () => COMPTE.test(await libelleLigne()), 6000);
  exiger((await regimeDeLaSaisie()) === '"reel"', 'la saisie a le régime « réel »');
  exiger((await trouverLeSetterDuRegime()) === 1, 'le setter du régime d’OpusApp est trouvé par la fibre, et lui seul');
  await ecouterLaListe(true);
  const suite = async () => {
    const vus = [];
    for (const v of [{ echec: true }, 'reel', { chargement: true }, 'reel', null, 'franchise', 'reel']) {
      await poserRegime(v);
      await attendre(700);
      vus.push([JSON.stringify(v), await regimeDeLaSaisie(), await libelleLigne()]);
    }
    return vus;
  };
  await enregistrerLesLignes();
  const l0 = await lectures();
  const vus = await suite();
  await attendre(800);
  const l1 = await lectures();
  const images = await lireLesLignes();
  const parlantes = images.filter(([l]) => /Des changements partent|Mise à jour de la liste…/.test(l));
  const listeApres = await listeDeLaSaisie();
  noter('les régimes reçus, vus par la saisie', JSON.stringify(vus.map(([v, r]) => [v, r])));
  noter('lectures de la liste', `${l1 - l0} ; images de la ligne : ${images.length}`);
  verifier('réel → échec → réel → lecture → réel → non déclaré → franchise → réel, par le setter d’OpusApp (chaque régime a bien été reçu '
    + 'par la saisie) : AUCUNE lecture de la liste, la liste reste sûre — et ne porte aucun régime —, et la ligne garde son compte à chaque '
    + 'image — jamais « Des changements partent », jamais « Mise à jour de la liste… »',
  l1 - l0 === 0 && parlantes.length === 0 && images.length >= 1 && images.every(([l]) => COMPTE.test(net(l)))
    && vus.every(([v, r]) => r === v) && !!listeApres && listeApres.sure && listeApres.regimeDansLaListe === false,
  `${l1 - l0} lecture(s) ; ${JSON.stringify(parlantes.slice(0, 3))} ; ${JSON.stringify(vus.filter(([v, r]) => r !== v))} ; ${JSON.stringify(listeApres)}`);
  /* 2. réseau coupé : rien ne relit, donc rien n'efface. */
  await page.evaluate(() => { window.__opusListe.casser = 'reseau'; });
  const l2 = await lectures();
  const vusCoupe = await suite();
  await attendre(800);
  const l3 = await lectures();
  await page.evaluate(() => { window.__opusListe.casser = null; });
  verifier('…la même suite, RÉSEAU COUPÉ : la liste « Pour le remettre » n’est ni relue ni EFFACÉE (la ligne garde son compte à chaque régime)',
    l3 - l2 === 0 && vusCoupe.every(([, , l]) => COMPTE.test(l)), `${l3 - l2} lecture(s) ; ${JSON.stringify(vusCoupe.map(([v, , l]) => [v, l.slice(0, 60)]))}`);
  await ecouterLaListe(false);
  await capture('63-regime-ne-relit-rien');
  await toucher(parLibelle('Revenir en arrière'));
  await jusqua(async () => !(await dansLaSaisie()), DELAI_ECRITURE + 3000);
  /* 3. le vrai chemin : la lecture du régime LÈVE à l'ouverture (cassée AVANT
     « Mes devis » : sans cela, le « réel » déjà lu restait en mémoire — le
     banc de la relecture 3), la liste est RETENUE, « Réessayer » ramène le
     régime pendant qu'elle est en vol, puis on la relâche. */
  await page.evaluate(() => { window.__opusRegime.casses = 0; window.__opusRegime.casser = true; });
  await allerAMesDevis();
  await ecouterLaListe(true);
  await page.evaluate(() => { window.__opusListe.retenir = true; window.__opusListe.retenues = []; });
  const l4 = await lectures();
  await ouvrirLeDevis('Muret de clôture');
  await jusqua(async () => (await texte()).includes(BANDEAU_REGIME)
    && (await page.evaluate(() => window.__opusListe.retenues.length)) >= 1, 8000);
  const retenues = await page.evaluate(() => window.__opusListe.retenues.length);
  const casses = await page.evaluate(() => window.__opusRegime.casses);
  const listeEnVol = await listeDeLaSaisie();
  await page.evaluate(() => { window.__opusRegime.casser = false; });
  exiger(casses >= 1 && retenues >= 1 && !!listeEnVol && !listeEnVol.sure && (await texte()).includes(BANDEAU_REGIME),
    `la lecture du régime a levé (${casses}), le bandeau « régime non lu » est là, la lecture de la liste est partie et RETENUE, sans liste sûre `
    + `(${JSON.stringify(listeEnVol)})`);
  await capture('64-regime-leve');
  await toucher(page.getByRole('button', { name: 'Réessayer', exact: true }).first());
  await jusqua(async () => !(await texte()).includes(BANDEAU_REGIME), 5000);
  await attendre(600);
  const regimePendant = await regimeDeLaSaisie();
  await enregistrerLesLignes();
  await page.evaluate(() => { window.__opusListe.retenir = false; window.__opusListe.retenues.splice(0).forEach((f) => f()); });
  await jusqua(async () => COMPTE.test(await libelleLigne()), 5000);
  await attendre(1500);
  const l5 = await lectures();
  const vu = await lireLesLignes();
  const listeRevenue = await listeDeLaSaisie();
  await ecouterLaListe(false);
  noter('le régime revenu pendant la lecture', `régime ${regimePendant} ; liste ${JSON.stringify(listeRevenue)} ; lectures ${l5 - l4}`);
  verifier('la lecture du régime qui LÈVE à l’ouverture, puis « Réessayer » (échec → lecture → réel) PENDANT que la liste est en vol : UNE '
    + 'lecture de la liste en tout, elle revient sûre, et la ligne ne dit jamais « Des changements partent » — rien n’a changé en base',
  regimePendant === '"reel"' && l5 - l4 === 1 && !!listeRevenue && listeRevenue.sure
    && vu.every(([l]) => !/Des changements partent|Mise à jour de la liste…/.test(l)),
  `${l5 - l4} lecture(s) ; ${JSON.stringify(listeRevenue)} ; ${JSON.stringify(vu.map(([l]) => net(l).slice(18, 70)))}`);
  await toucher(parLibelle('Revenir en arrière'));
  await jusqua(async () => !(await dansLaSaisie()), DELAI_ECRITURE + 3000);
  await page.setViewportSize(tailleAvant);
  await attendre(400);
});

/* D-A BIS (décision du propriétaire, 06/11/2026, « garder la grande
   place ») : AU RETOUR DE « MON ENTREPRISE », UNE LIGNE INCOMPLÈTE, LA
   LIGNE DU HAUT NE BOUGE PAS PENDANT LA RELECTURE — À AUCUNE LARGEUR. La
   ligne dit alors « Mise à jour de la liste… », seule (relecture 4 : la
   relecture qui suit « Mon entreprise » est un état « en route », avec ses
   deux causes), et sa hauteur est celle du plus grand des gabarits FIXES
   (`GABARITS_DE_LA_LIGNE`), qui ne dépendent ni de la liste lue, ni des
   nombres, ni de la phrase. La lecture de démonstration est RETENUE
   (`__opusListe.retenir`) le temps de mesurer : la vraie lecture, partie
   par le vrai geste (fermer « Mon entreprise »).
     1. de 320 à 440 points, point par point, la hauteur des deux lignes SANS
        relecture ;
     2. la relecture partie (« Mon entreprise » refermée), un enregistreur à
        chaque image à 393 — UNE lecture, et la carte où « Ce devis » ET
        « Votre entreprise » se taisent ;
     3. de 320 à 440, point par point, la même mesure PENDANT la relecture ;
     4. la relecture relâchée : rien n'a bougé à aucune image.
   Et la LARGEUR qu'a la ligne dans la saisie, sur un écran de 320 et de
   393 : le balayage et le banc du texte agrandi, plus bas, la reprennent
   (une ligne n'a pas la largeur de l'écran — les gouttières et son cadre en
   prennent). */
const LARGEUR_DE_LA_LIGNE = {};
await section('D-A bis : au retour de « Mon entreprise », une ligne incomplète — la ligne du haut ne bouge pas pendant la relecture, de 320 à 440 points (relectures 3 et 4)', async () => {
  const tailleAvant = page.viewportSize();
  await page.setViewportSize({ width: 393, height: 852 });
  await attendre(400);
  await allerAMesDevis();
  await ouvrirLeDevis('Muret de clôture');
  await jusqua(async () => COMPTE.test(await libelleLigne()), 6000);
  await toucher(page.getByRole('button', { name: 'Ajouter un poste chiffré', exact: true }).first());
  await attendre(400);
  await page.locator('[aria-label="Désignation de la ligne"]').last().fill('Chaperon F');
  await fermerCarte();
  exiger(!!(await jusqua(async () => (await libelleLigne()).includes(`${PAS_COMPTE_1} Dernière liste : `), 4000)),
    'une ligne incomplète : la ligne du haut dit la phrase ET le décompte (D-A)');
  const hauteurs = () => page.evaluate(() => {
    const ls = [...document.querySelectorAll('[aria-label^="Pour le remettre"]')];
    return [ls[0] ? ls[0].getBoundingClientRect().height : -1, ls.length > 1 ? ls[ls.length - 1].getBoundingClientRect().height : -1]
      .map((h) => Math.round(h));
  });
  const balayer = async () => {
    const r = {};
    for (let L = 320; L <= 440; L += 1) {
      await page.setViewportSize({ width: L, height: 852 });
      await page.evaluate(() => new Promise((ok) => { requestAnimationFrame(() => requestAnimationFrame(ok)); }));
      r[L] = await hauteurs();
    }
    await page.setViewportSize({ width: 393, height: 852 });
    await attendre(300);
    return r;
  };
  const sans = await balayer();
  const couchesSans = await regarderLesCouches();
  for (const L of [320, 393]) {
    await page.setViewportSize({ width: L, height: 852 });
    await page.evaluate(() => new Promise((ok) => { requestAnimationFrame(() => requestAnimationFrame(ok)); }));
    LARGEUR_DE_LA_LIGNE[L] = await page.evaluate(() => {
      const l = document.querySelector('[aria-label^="Pour le remettre"]');
      return l ? Math.round(l.getBoundingClientRect().width) : null;
    });
  }
  await page.setViewportSize({ width: 393, height: 852 });
  await attendre(300);
  noter('la largeur de la ligne dans la saisie', `écran de 320 : ${LARGEUR_DE_LA_LIGNE[320]} points ; de 393 : ${LARGEUR_DE_LA_LIGNE[393]}`);
  /* LA RELECTURE : « Mon entreprise » ouverte par la carte, puis fermée,
     la lecture retenue. */
  await toucher(ligneHaut());
  await page.getByText(TITRE_LISTE, { exact: true }).first().waitFor({ timeout: 5000 });
  await attendre(400);
  const carteAvant = await releveDeLaCarte();
  await toucher(page.locator('[aria-label^="Compléter dans « Mon entreprise »"]').first());
  await jusqua(async () => (await parLibelle('Fermer « Mon entreprise »').count()) > 0, 5000);
  await attendre(600);
  await ecouterLaListe(true);
  await page.evaluate(() => { window.__opusListe.retenir = true; window.__opusListe.retenues = []; });
  /* L'enregistreur à 393 : AVANT la fermeture, puis PENDANT la relecture —
     arrêté avant le balayage (qui change la largeur), repris après. */
  await enregistrerLesLignes();
  const lRetour = await lectures();
  await toucher(parLibelle('Fermer « Mon entreprise »'));
  const retenue = await jusqua(async () => (await libelleLigne()) === `Pour le remettre : ${MISE_A_JOUR_LIGNE} Ouvrir la liste`, 4000);
  await attendre(400);
  const carteRetenue = await texteLu();
  const cartePendant = await releveDeLaCarte();
  const lecturesRetour = (await lectures()) - lRetour;
  const retenuesRetour = await page.evaluate(() => window.__opusListe.retenues.length);
  await toucher(parLibelle('Revenir au devis')).catch(() => {});
  await attendre(600);
  const vuAvant = await lireLesLignes();
  exiger(!!retenue && retenuesRetour >= 1,
    `la relecture de « Mon entreprise » est partie et RETENUE : la ligne dit « ${MISE_A_JOUR_LIGNE} », seule`);
  verifier(`au retour de « Mon entreprise » : UNE lecture (${lecturesRetour}, ${retenuesRetour} retenue), et dans la carte « Ce devis » ET « Votre `
    + 'entreprise » se taisent — « Ce devis : la liste se met à jour. », « Votre entreprise : la liste se met à jour. » (les deux causes)',
  lecturesRetour === 1 && retenuesRetour === 1 && carteRetenue.includes('Ce devis : la liste se met à jour.')
    && carteRetenue.includes('Votre entreprise : la liste se met à jour.'), carteRetenue.slice(0, 400));
  const pendant = await balayer();
  const couchesPendant = await regarderLesCouches();
  const libellePendant = await libelleLigne();
  await enregistrerLesLignes();
  await attendre(300);
  await page.evaluate(() => { window.__opusListe.retenir = false; window.__opusListe.retenues.splice(0).forEach((f) => f()); });
  await jusqua(async () => (await libelleLigne()).includes(`${PAS_COMPTE_1} Dernière liste : `) && !(await libelleLigne()).includes(MISE_A_JOUR_LIGNE), 4000);
  await attendre(500);
  const vu = [...vuAvant, ...(await lireLesLignes())];
  await ecouterLaListe(false);
  const ecarts = Object.keys(sans).filter((L) => sans[L][0] !== pendant[L][0] || sans[L][1] !== pendant[L][1])
    .map((L) => `${L} : ${sans[L].join('/')} → ${pendant[L].join('/')}`);
  const hautsVus = [...new Set(vu.map(([, h]) => h))];
  const basVus = [...new Set(vu.map(([, , h]) => h))];
  const relectureVue = vu.some(([l]) => net(l).includes(MISE_A_JOUR_LIGNE));
  const plage = (i) => [...new Set(Object.values(sans).map((h) => h[i]))].sort((a, b) => a - b);
  noter('hauteur de la ligne du haut, sans relecture', `393 : ${sans[393][0]} points ; 440 : ${sans[440][0]} ; 320 : ${sans[320][0]} ; `
    + `valeurs prises de 320 à 440 : ${plage(0).join(', ')} (ligne du bas : ${plage(1).join(', ')})`);
  noter('pendant la relecture, à 393', `« ${libellePendant.slice(0, 150)}… »`);
  noter('images à 393, avant / pendant / après la relecture', `ligne du haut ${JSON.stringify(hautsVus)}, du bas ${JSON.stringify(basVus)}, `
    + `${vu.length} image(s), relecture vue : ${relectureVue}`);
  verifier(`de 320 à 440 points, point par point (121 largeurs) : la hauteur des deux lignes est la MÊME pendant la relecture de « Mon `
    + `entreprise » que sans elle — à AUCUNE largeur ne change (${ecarts.length} écart(s))`,
  ecarts.length === 0 && Object.keys(sans).length === 121, ecarts.slice(0, 12).join(' | '));
  verifier(`à 393 (l’iPhone 16 du propriétaire), à chaque image avant, pendant et après la relecture : la ligne du haut garde UNE hauteur `
    + `(${hautsVus.join(', ')}), celle du bas aussi (${basVus.join(', ')}) — et la relecture a bien été vue`,
  hautsVus.length === 1 && basVus.length === 1 && relectureVue && vu.length >= 2, JSON.stringify(vu.map(([l, h, b]) => [h, b, net(l).slice(18, 60)])));
  const fautesCouches = [...couchesSans.map((c, i) => ['sans', i, c]), ...couchesPendant.map((c, i) => ['pendant', i, c])]
    .filter(([, , c]) => c.gabarits !== NB_GABARITS || c.visibles !== 0 || c.luOpacite !== 1 || c.dehors === null || c.dehors > 1)
    .map(([q, i, c]) => `${q}/${i ? 'bas' : 'haut'} : ${JSON.stringify(c)}`);
  verifier(`à 393, sans puis pendant la relecture : dans les deux lignes, les ${NB_GABARITS} gabarits fixes INVISIBLES (opacité réelle nulle) et `
    + 'le texte lu VISIBLE, dans la boîte de la ligne (banc de la relecture 3)',
  fautesCouches.length === 0 && couchesSans.length === 2 && couchesPendant.length === 2,
  `${fautesCouches.join(' | ')} ${JSON.stringify([couchesSans, couchesPendant])}`);
  verifier(`la hauteur réservée (D-A bis) : ≈ 110 points à 393 (${sans[393][0]}), et jamais plus à 440 (${sans[440][0]})`,
    Math.abs(sans[393][0] - 110) <= 2 && sans[440][0] > 0 && sans[440][0] <= sans[393][0], `${sans[393][0]} / ${sans[440][0]}`);
  /* LA CARTE NE BOUGE PAS, ET NE DIT RIEN EN TÊTE, pendant la relecture qui
     suit « Mon entreprise » (banc de la relecture 4, N11) : une liste se
     montre, ce sont les phrases posées À LA PLACE des parties qui le disent
     (REL-3) — une phrase d'en-tête qui paraît puis disparaît fait descendre
     puis remonter tout ce qui la suit. */
  noter('la carte avant « Mon entreprise » / pendant la relecture', `${JSON.stringify(carteAvant)} / ${JSON.stringify(cartePendant)}`);
  verifier(`la carte pendant la relecture qui suit « Mon entreprise » : aucune phrase « en route » en tête (${cartePendant && cartePendant.enTete}), `
    + `et « Ce devis » (sa phrase, posée à la place de son titre) au MÊME endroit qu’avant (${carteAvant && carteAvant.ceDevis} → ${cartePendant && cartePendant.ceDevis})`,
  !!carteAvant && !!cartePendant && carteAvant.enTete === 0 && cartePendant.enTete === 0 && carteAvant.ceDevis !== null
    && cartePendant.ceDevis !== null && Math.abs(carteAvant.ceDevis - cartePendant.ceDevis) <= 1, JSON.stringify([carteAvant, cartePendant]));
  const desaccords = desaccordsDesImages(vu);
  verifier(`à chaque image, avant, pendant et après la relecture : ce que la ligne du haut MONTRE est ce qu’elle DIT — la phrase ET le décompte `
    + `(D-A), puis « ${MISE_A_JOUR_LIGNE} » seule (${desaccords.length} désaccord(s))`,
  desaccords.length === 0 && vu.some(([, , , v]) => v === MISE_A_JOUR_LIGNE) && vu.some(([, , , v]) => /\nce devis — /.test(v || '')),
  desaccords.slice(0, 4).join(' | '));
  await capture('65-dabis-393');
  /* Le ménage : la ligne incomplète part, on revient à « Mes devis ». */
  await toucher(parLibelle('Ligne incomplète. La compléter'));
  await toucher(parLibelle('Retirer cette ligne'));
  await toucher(parLibelle('Confirmer : retirer cette ligne'));
  await jusqua(async () => COMPTE.test(await libelleLigne()), DELAI_ECRITURE + 2000);
  await toucher(parLibelle('Revenir en arrière'));
  await jusqua(async () => !(await dansLaSaisie()), DELAI_ECRITURE + 3000);
  await page.setViewportSize(tailleAvant);
  await attendre(400);
});

/* RELIRE3-1 (relecture 4 de 2b-1, 06/11/2026) : LA VRAIE TRANSITION, À 393.
   Avant, les gabarits de la ligne se calculaient sur les NOMBRES de la liste
   lue : à 393 (l'iPhone 16 du propriétaire), une ligne incomplète, le
   dernier point du devis corrigé (« 1 point » → « aucun point ») faisait
   passer la ligne du haut de 92 à 110 points — la décision D-A bis (« plus
   rien ne bouge, jamais ») n'était tenue que pour « aucun point ». Ici, le
   vrai geste : une ligne incomplète, le délai d'exécution VIDÉ (le devis
   gagne son point « délai »), puis REMIS (il le perd), un enregistreur à
   chaque image : la ligne du haut et celle du bas ne prennent qu'UNE
   hauteur, et les deux décomptes, comme « Des changements partent », ont
   bien été vus. */
await section('À 393, une ligne incomplète : le dernier point du devis corrigé (« 1 point » → « aucun point ») ne fait pas bouger la ligne (relecture 4, RELIRE3-1)', async () => {
  const tailleAvant = page.viewportSize();
  await page.setViewportSize({ width: 393, height: 852 });
  await attendre(400);
  await allerAMesDevis();
  await ouvrirLeDevis('Muret de clôture');
  await jusqua(async () => /^Pour le remettre : ce devis — aucun point · /.test(await libelleLigne()), 6000);
  await toucher(page.getByRole('button', { name: 'Ajouter un poste chiffré', exact: true }).first());
  await attendre(400);
  await page.locator('[aria-label="Désignation de la ligne"]').last().fill('Chaperon T');
  await fermerCarte();
  exiger(!!(await jusqua(async () => (await libelleLigne()).includes(`${PAS_COMPTE_1} Dernière liste : ce devis — aucun point · `), 4000)),
    'une ligne incomplète, « ce devis — aucun point » : la ligne du haut dit la phrase ET le décompte (D-A)');
  const delai = parLibelle('Délai d’exécution');
  await delai.scrollIntoViewIfNeeded();
  await attendre(400);
  const ancien = await delai.inputValue();
  exiger(!!ancien, `le délai d’exécution du « Muret de clôture » est rempli (« ${ancien} »)`);
  await enregistrerLesLignes();
  /* LA LECTURE QUI SUIT L'ÉCRITURE, RETENUE (banc de la relecture 4, M12) :
     la lecture de démonstration revient avant la première image, et ce temps-
     là ne se peignait jamais — une ligne qui y disait « Mise à jour de la
     liste… » (la phrase du retour de « Mon entreprise ») passait au vert. */
  await page.evaluate(() => { window.__opusListe.retenir = true; window.__opusListe.retenues = []; });
  await viderEtTaper(delai, '');
  await delai.evaluate((e) => e.blur());
  const relueRetenue = await jusqua(async () => (await page.evaluate(() => window.__opusListe.retenues.length)) >= 1, DELAI_ECRITURE + 3000);
  await attendre(300);
  const libelleRelecture = await libelleLigne();
  await page.evaluate(() => { window.__opusListe.retenir = false; window.__opusListe.retenues.splice(0).forEach((f) => f()); });
  const unPoint = await jusqua(async () => (await libelleLigne()).includes(`${PAS_COMPTE_1} Dernière liste : ce devis — 1 point · `), DELAI_ECRITURE + 3000);
  await attendre(400);
  await viderEtTaper(delai, ancien);
  await delai.evaluate((e) => e.blur());
  const aucun = await jusqua(async () => (await libelleLigne()).includes(`${PAS_COMPTE_1} Dernière liste : ce devis — aucun point · `), DELAI_ECRITURE + 3000);
  await attendre(600);
  const vu = await lireLesLignes();
  const remis = (await delai.inputValue()) === ancien;
  const hautsVus = [...new Set(vu.map(([, h]) => h))];
  const basVus = [...new Set(vu.map(([, , b]) => b))];
  const unVu = vu.some(([l]) => net(l).includes('Dernière liste : ce devis — 1 point · '));
  const aucunVu = vu.some(([l]) => net(l).includes('Dernière liste : ce devis — aucun point · '));
  const enRouteVu = vu.some(([l]) => net(l).includes(EN_ROUTE_LIGNE));
  noter('à 393, le délai vidé puis remis', `ligne du haut ${JSON.stringify(hautsVus)}, du bas ${JSON.stringify(basVus)}, ${vu.length} image(s) : `
    + JSON.stringify(vu.map(([l, h, b]) => [h, b, net(l).slice(18, 75)])));
  verifier('à 393, une ligne incomplète, le délai VIDÉ (« ce devis — 1 point ») puis REMIS (« aucun point »), « Des changements partent » vu '
    + `entre les deux : la ligne du haut garde UNE hauteur à chaque image (${hautsVus.join(', ')}), celle du bas aussi (${basVus.join(', ')}) — 0 écart`,
  !!unPoint && !!aucun && remis && unVu && aucunVu && enRouteVu && hautsVus.length === 1 && basVus.length === 1 && basVus[0] > 0,
  `1 point ${!!unPoint}/${unVu}, aucun ${!!aucun}/${aucunVu}, en route ${enRouteVu}, délai remis ${remis}`);
  verifier(`…et cette hauteur est la place gardée (D-A bis) : ≈ 110 points en haut à 393 (${hautsVus[0]})`,
    hautsVus.length === 1 && Math.abs(hautsVus[0] - 110) <= 2, JSON.stringify(hautsVus));
  verifier(`…pendant la lecture qui SUIT l’écriture du délai (retenue), la ligne dit « Des changements partent » — jamais « ${MISE_A_JOUR_LIGNE} », `
    + `la phrase du seul retour de « Mon entreprise » — ni à cette image, ni à aucune autre (« ${libelleRelecture.slice(18, 80)} »)`,
  !!relueRetenue && libelleRelecture === `Pour le remettre : ${EN_ROUTE_LIGNE} Ouvrir la liste`
    && !vu.some(([l]) => net(l).includes(MISE_A_JOUR_LIGNE)), libelleRelecture);
  const desaccords = desaccordsDesImages(vu);
  verifier(`…et à chaque image, ce que la ligne du haut MONTRE est ce qu’elle DIT : la phrase et le décompte sous elle, puis « Des changements `
    + `partent » seule (${desaccords.length} désaccord(s))`,
  desaccords.length === 0 && vu.some(([, , , v]) => v === EN_ROUTE_LIGNE)
    && vu.some(([, , , v]) => (v || '').includes('\nce devis — 1 point · ')) && vu.some(([, , , v]) => (v || '').includes('\nce devis — aucun point · ')),
  desaccords.slice(0, 4).join(' | '));
  await capture('66-relire31-transition-393');
  /* Le ménage : la ligne incomplète part, on revient à « Mes devis ». */
  await toucher(parLibelle('Ligne incomplète. La compléter'));
  await toucher(parLibelle('Retirer cette ligne'));
  await toucher(parLibelle('Confirmer : retirer cette ligne'));
  await jusqua(async () => COMPTE.test(await libelleLigne()), DELAI_ECRITURE + 2000);
  await toucher(parLibelle('Revenir en arrière'));
  await jusqua(async () => !(await dansLaSaisie()), DELAI_ECRITURE + 3000);
  await page.setViewportSize(tailleAvant);
  await attendre(400);
});

/* HORS DE LA DÉCISION D-A BIS, À DIRE AU PROPRIÉTAIRE (relecture 4) : LE
   BROUILLON NEUF QUI ENTRE EN BASE avec une ligne incomplète. Tant qu'il
   n'est pas en base, la ligne dit « 1 ligne n’est pas encore enregistrée :
   la liste se calculera ensuite. » sans rien réserver (il n'y a ni liste ni
   décompte à venir tant qu'aucune ligne n'est partie) ; dès qu'une ligne
   complète l'y fait entrer, la place réservée s'applique. Le vrai geste, à
   393 : une ligne laissée incomplète, puis une ligne complète ; un
   enregistreur à chaque image relève les deux phases. On MESURE et on NOTE
   le saut — la décision ne le couvre pas — et l'on exige seulement que,
   une fois en base, plus rien ne bouge. */
await section('À 393, un brouillon NEUF qui entre en base avec une ligne incomplète : le saut mesuré (hors de D-A bis), puis plus rien ne bouge (relecture 4)', async () => {
  const tailleAvant = page.viewportSize();
  await page.setViewportSize({ width: 393, height: 852 });
  await attendre(400);
  await allerAMesDevis();
  await toucher(page.getByText('Nouveau devis', { exact: true }).first());
  await page.getByText(BANDEAU).first().waitFor({ timeout: 8000 });
  await attendre(900);
  await toucher(parLibelle('Ajouter un poste chiffré'));
  await taper('Ligne laissée incomplète');
  await toucher(parLibelle('forfait'));
  await viderEtTaper(parLibelle('Quantité'), '1');
  await viderEtTaper(parLibelle('Prix unitaire HT'), '0');
  await toucher(parLibelle('TVA à 20 %'));
  await fermerCarte();
  await attendre(600);
  exiger((await libelleLigne()) === 'Pour le remettre : 1 ligne n’est pas encore enregistrée : la liste se calculera ensuite.',
    'un brouillon neuf, une ligne incomplète : la ligne dit « 1 ligne n’est pas encore enregistrée : la liste se calculera ensuite. »');
  await enregistrerLesLignes();
  await attendre(300);
  await toucher(parLibelle('Ajouter un poste chiffré'));
  await taper('Ligne complète');
  await toucher(parLibelle('forfait'));
  await viderEtTaper(parLibelle('Quantité'), '1');
  await viderEtTaper(parLibelle('Prix unitaire HT'), '100');
  await toucher(parLibelle('TVA à 20 %'));
  await fermerCarte();
  const enBase = await jusqua(async () => (await libelleLigne()).includes(`${PAS_COMPTE_1} Dernière liste : `), DELAI_ECRITURE + 3000);
  await attendre(800);
  const vu = await lireLesLignes();
  const avant = vu.filter(([l]) => net(l).includes('pas encore enregistrée'));
  const apres = vu.slice(vu.findIndex(([l]) => !net(l).includes('pas encore enregistrée')));
  const h = (lst, i) => [...new Set(lst.map((x) => x[i]))];
  noter('à 393, le brouillon neuf avant puis après son entrée en base', `avant : haut ${JSON.stringify(h(avant, 1))}, bas ${JSON.stringify(h(avant, 2))} ; `
    + `en base : haut ${JSON.stringify(h(apres, 1))}, bas ${JSON.stringify(h(apres, 2))} ; ${JSON.stringify(vu.map(([l, a, b]) => [a, b, net(l).slice(18, 70)]))}`);
  verifier('le brouillon neuf entre en base (« Dernière liste : » apparaît) : le SAUT de « pas encore en base » à la place réservée est mesuré '
    + `(haut ${h(avant, 1).join(', ')} → ${h(apres, 1).join(', ')}, bas ${h(avant, 2).join(', ')} → ${h(apres, 2).join(', ')} — hors de la décision, `
    + 'à dire au propriétaire), puis, une fois en base, la ligne ne prend plus qu’UNE hauteur',
  !!enBase && avant.length >= 1 && apres.length >= 1 && h(avant, 1).length === 1 && h(apres, 1).length === 1 && h(apres, 2).length === 1,
  JSON.stringify(vu.map(([l, a, b]) => [a, b, net(l).slice(18, 70)])));
  await capture('67-neuf-entre-en-base');
  await toucher(bouton('Supprimer ce brouillon'));
  await toucher(bouton('Confirmer la suppression de ce brouillon'));
  await jusqua(async () => !(await dansLaSaisie()), DELAI_ECRITURE + 3000);
  exiger(!(await dansLaSaisie()), 'le brouillon d’essai est supprimé');
  await page.setViewportSize(tailleAvant);
  await attendre(400);
});

/* RELIRE4-C (relecture 5 de 2b-1, 07/11/2026) : « RÉESSAYER » NE REND PAS LA
   PLACE. Une écriture renvoyée après un échec (une ligne, l'en-tête) repart
   « en cours » : elle n'est plus comptée parmi ce qui n'est pas enregistré, la
   phrase « pas compté » disparaît — et, avant la correction, la place réservée
   avec elle (110 → 74 → 110 à 393, quand l'envoi ne revient toujours pas).
   LA RÈGLE, SANS MÉMOIRE (relecture 6, `garderLaPlace`, devis.js) : la place
   reste réservée tant que quelque chose n'est pas compté OU qu'une écriture
   renvoyée après un échec est en route (la file le dit) ; elle se REND quand
   l'entrée renvoyée quitte « en cours » — ici, rien n'étant voulu pendant
   son vol, à la RÉUSSITE de l'écriture renvoyée : le saut nommé « ce n'est
   plus pas compté » —, jamais au départ d'un renvoi, et le retour de la
   liste ne la change plus. (Les autres portes du même renvoi — la carte
   quittée sans rien changer, le reste d'un refus partiel — : plus bas,
   RELIRE6-S1, CONTRA, CONTRA2.)
   La mesure, à 393 (l'iPhone 16 du propriétaire) puis à 320, sur une écriture
   qui NE REVIENT PAS (`__opusSuspendreEcritures`) : échec → « Réessayer » →
   échec, puis « Réessayer » qui RÉUSSIT, la lecture qui suit RETENUE
   (`__opusListe.retenir`) puis relâchée. Un enregistreur, à chaque image : la
   HAUTEUR des deux lignes (elle ne dépend pas de l'ancrage du défilement) et la
   POSITION de ce qu'on vient de toucher — la rangée « Muret en blocs », ou le
   champ « Délai d'exécution » —, l'ancrage du défilement ÉTEINT
   (`sansAncrage`) : Chromium compense ce qui change hors de l'écran, iOS non.
   Chaque image porte aussi son heure (`performance.now()`, en dernier : elle
   ne compte pas pour dire qu'une image a changé). */
const PHASE = (p) => page.evaluate((v) => { window.__opusPlacePhase = v; window.__opusPlaceHeure = performance.now(); }, p);
const enregistrerLaPlace = (selCible) => page.evaluate((sel) => {
  window.__opusPlace = [];
  window.__opusPlaceFin = false;
  window.__opusPlacePhase = window.__opusPlacePhase || 'debut';
  let prec = '';
  const pas = () => {
    const ls = [...document.querySelectorAll('[aria-label^="Pour le remettre"], [aria-label^="Liste de ce qu"]')];
    const c = document.querySelector(sel);
    let d = ls[0];
    while (d && !(d.scrollHeight > d.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(d).overflowY))) d = d.parentElement;
    const v = [window.__opusPlacePhase,
      ls[0] ? Math.round(ls[0].getBoundingClientRect().height) : -1,
      ls.length > 1 ? Math.round(ls[ls.length - 1].getBoundingClientRect().height) : -1,
      c ? Math.round(c.getBoundingClientRect().top) : null,
      ls[0] ? (ls[0].getAttribute('aria-label') || '') : '',
      d ? getComputedStyle(d).overflowAnchor : null];
    const k = JSON.stringify(v);
    if (k !== prec) { window.__opusPlace.push([...v, Math.round(performance.now())]); prec = k; }
    if (!window.__opusPlaceFin) requestAnimationFrame(pas);
  };
  requestAnimationFrame(pas);
}, selCible);
const lireLaPlace = () => page.evaluate(() => { window.__opusPlaceFin = true; return window.__opusPlace; });
/* L'heure du dernier `PHASE(…)` : celle du geste qu'on vient de poser. */
const heureDeLaPhase = () => page.evaluate(() => Math.round(window.__opusPlaceHeure || 0));
const JUSTE_A_393 = { 393: 110, 320: 128 };

/* Échec → « Réessayer » → échec, puis « Réessayer » qui réussit : `provoquer`
   pose l'écriture qui ne revient pas et attend son échec ; `reessayer` touche
   le « Réessayer » de cette écriture ; `echecVu` dit qu'elle est de nouveau en
   échec ; `remettre` défait le geste, écritures rendues. */
const renvoiSansBouger = async ({
  quoi, largeur, selCible, provoquer, reessayer, echecVu, remettre,
}) => {
  await page.setViewportSize({ width: largeur, height: 852 });
  await attendre(400);
  await allerAMesDevis();
  await ouvrirLeDevis('Muret de clôture');
  await ecouterLaListe(true);
  exiger(!!(await jusqua(async () => COMPTE.test(await libelleLigne()), 6000)),
    `à ${largeur}, « Muret de clôture » : tout est compté (la ligne du haut dit le compte)`);
  const ordinaire = await ligneHaut().evaluate((e) => Math.round(e.getBoundingClientRect().height));
  await page.evaluate(() => { window.__opusSuspendreEcritures = true; window.__opusPlacePhase = 'echec1'; });
  const etat = await provoquer();
  exiger(!!(await jusqua(echecVu, 2 * DELAI_ECRITURE + 5000)), `à ${largeur}, ${quoi} : l’écriture qui ne revient pas est en échec, « Réessayer » s’affiche`);
  await attendre(500);
  const ancre = await sansAncrage();
  exiger(ancre.saisie === 'none', `à ${largeur}, l’ancrage du défilement de la saisie est éteint (${JSON.stringify(ancre)})`);
  await enregistrerLaPlace(selCible);
  await attendre(300);
  await PHASE('renvoi');
  await reessayer();
  await attendre(300);
  const enRouteVu = (await libelleLigne()).includes(EN_ROUTE_LIGNE);
  const reechec = await jusqua(echecVu, 2 * DELAI_ECRITURE + 5000);
  await PHASE('echec2');
  await attendre(500);
  /* « Réessayer » qui RÉUSSIT, la lecture qui suit RETENUE. */
  await page.evaluate(() => {
    window.__opusSuspendreEcritures = false;
    window.__opusListe.retenir = true;
    window.__opusListe.retenues = [];
    window.__opusPlacePhase = 'reussite';
  });
  await reessayer();
  const retenue = await jusqua(async () => (await page.evaluate(() => window.__opusListe.retenues.length)) >= 1, DELAI_ECRITURE + 3000);
  await attendre(400);
  const pendant = await ligneHaut().evaluate((e) => Math.round(e.getBoundingClientRect().height));
  await page.evaluate(() => {
    window.__opusPlacePhase = 'relache';
    window.__opusListe.retenir = false;
    window.__opusListe.retenues.splice(0).forEach((f) => f());
  });
  const revenue = await jusqua(async () => COMPTE.test(await libelleLigne()), DELAI_ECRITURE + 3000);
  await attendre(600);
  const vu = await lireLaPlace();
  /* JUSQU'À LA RÉUSSITE DU RENVOI : tant que la première image où la ligne
     change n'est pas venue. C'est À LA RÉUSSITE (phase « reussite », la
     lecture qui suit encore RETENUE) que la place se rend — une fois, le saut
     nommé « ce n'est plus pas compté » —, puis rien ne bouge plus, ni la
     ligne ni ce qu'on a touché, au retour de la liste (phase « relache »). */
  const rendue = vu.findIndex((x, i) => i > 0 && x[1] !== vu[0][1]);
  const avantReussite = rendue > 0 ? vu.slice(0, rendue) : vu;
  const apresReussite = rendue > 0 ? vu.slice(rendue) : [];
  const apresRetour = vu.filter(([p]) => p === 'relache');
  const hauts = [...new Set(avantReussite.map((x) => x[1]))];
  const bas = [...new Set(avantReussite.map((x) => x[2]))];
  const positions = [...new Set(avantReussite.map((x) => x[3]))];
  const ancres = [...new Set(vu.map((x) => x[5]))];
  const finale = vu.length ? vu[vu.length - 1][1] : null;
  const changements = vu.filter((x, i) => i > 0 && x[1] !== vu[i - 1][1]).length;
  const positionsApres = [...new Set(apresReussite.map((x) => x[3]))];
  noter(`à ${largeur}, ${quoi}`, `ordinaire ${ordinaire} ; jusqu’à la réussite du renvoi : haut ${JSON.stringify(hauts)}, bas ${JSON.stringify(bas)}, `
    + `position ${JSON.stringify(positions)} ; pendant la lecture retenue ${pendant} ; au retour : haut ${JSON.stringify([...new Set(apresRetour.map((x) => x[1]))])} ; `
    + `le saut nommé : ${rendue > 0 ? `${vu[rendue - 1][1]} → ${vu[rendue][1]} (position ${vu[rendue - 1][3]} → ${vu[rendue][3]}), phase « ${vu[rendue][0]} »` : 'aucun'} ; `
    + `ancrage ${JSON.stringify(ancres)} ; ${vu.length} image(s) : ${JSON.stringify(vu.map(([p, h, b, y, l]) => [p, h, b, y, net(l).slice(18, 60)]))}`);
  verifier(`à ${largeur}, ${quoi} : échec → « Réessayer » → échec, puis « Réessayer » qui réussit, jusqu’à la RÉUSSITE du renvoi — la ligne du haut `
    + `garde UNE hauteur à chaque image (${hauts.join(', ')}), la place réservée (≈ ${JUSTE_A_393[largeur]}), celle du bas aussi (${bas.join(', ')}) ; `
    + 'le renvoi en route dit « Des changements partent » à cette hauteur',
  !!reechec && !!retenue && enRouteVu && hauts.length === 1 && bas.length === 1 && Math.abs(hauts[0] - JUSTE_A_393[largeur]) <= 2
    && avantReussite.some(([p]) => p === 'renvoi') && avantReussite.some(([p]) => p === 'echec2')
    && avantReussite.some(([p, , , , l]) => p === 'reussite' && net(l).includes(EN_ROUTE_LIGNE)),
  `réechec ${!!reechec}, lecture retenue ${!!retenue}, « Des changements partent » au renvoi ${enRouteVu} ; `
    + JSON.stringify(vu.map(([p, h, b]) => [p, h, b])));
  verifier(`à ${largeur}, ${quoi} : jusqu’à la réussite du renvoi, ce qu’on vient de toucher ne bouge pas sous le doigt, l’ancrage du défilement `
    + `ÉTEINT (comme iOS) — position ${positions.join(', ')}`,
  positions.length === 1 && positions[0] !== null && ancres.length === 1 && ancres[0] === 'none', JSON.stringify(vu.map(([p, , , y]) => [p, y])));
  verifier(`à ${largeur}, ${quoi} : la place se REND à la RÉUSSITE de l’écriture renvoyée — une fois (${hauts[0]} → ${finale}, la hauteur `
    + `ordinaire ${ordinaire}), la lecture qui suit encore retenue, ce qu’on a touché déplacé d’autant, une fois — puis le RETOUR de la `
    + 'liste ne fait plus rien bouger',
  !!revenue && changements === 1 && finale === ordinaire && rendue > 0 && vu[rendue][0] === 'reussite' && pendant === ordinaire
    && positionsApres.length === 1 && positionsApres[0] === positions[0] - (hauts[0] - ordinaire)
    && apresRetour.length >= 1 && apresRetour.every((x) => x[1] === ordinaire && x[3] === positionsApres[0])
    && COMPTE.test(net(apresRetour[apresRetour.length - 1][4])),
  JSON.stringify(vu.map(([p, h, , y, l]) => [p, h, y, net(l).slice(18, 50)])));
  await remettre(etat);
  await jusqua(async () => COMPTE.test(await libelleLigne()), DELAI_ECRITURE + 3000);
  await attendre(600);
  await toucher(parLibelle('Revenir en arrière'));
  await jusqua(async () => !(await dansLaSaisie()), DELAI_ECRITURE + 3000);
};

await section('RELIRE4-C : une LIGNE dont l’envoi ne revient pas, « Réessayer », de nouveau en échec, puis qui réussit — la ligne « Pour le remettre » ne bouge pas avant la réussite du renvoi, à 393 et 320 (relectures 5 et 6)', async () => {
  const tailleAvant = page.viewportSize();
  const RANGEE = 'button[aria-label^="Muret en blocs"]';
  const REESSAYER = 'Ligne non enregistrée. Réessayer';
  for (const largeur of [393, 320]) {
    await renvoiSansBouger({
      quoi: 'une ligne renvoyée',
      largeur,
      selCible: RANGEE,
      provoquer: async () => {
        await toucher(page.locator(RANGEE).first());
        await attendre(500);
        const ancienne = await parLibelle('Quantité').inputValue();
        await viderEtTaper(parLibelle('Quantité'), ancienne === '3' ? '4' : '3');
        await toucher(parLibelle('Prix unitaire HT'));
        await fermerCarte();
        return ancienne;
      },
      reessayer: () => toucher(parLibelle(REESSAYER)),
      echecVu: async () => (await page.getByLabel(REESSAYER, { exact: true }).count()) >= 1,
      remettre: async (ancienne) => {
        await toucher(page.locator(RANGEE).first());
        await attendre(500);
        await viderEtTaper(parLibelle('Quantité'), ancienne);
        await toucher(parLibelle('Prix unitaire HT'));
        await fermerCarte();
      },
    });
  }
  await page.setViewportSize(tailleAvant);
  await attendre(400);
});

await section('RELIRE4-C : l’EN-TÊTE dont l’envoi ne revient pas (le délai d’exécution), « Réessayer » de la bande, de nouveau en échec, puis qui réussit — même règle, à 393 et 320 (relectures 5 et 6)', async () => {
  const tailleAvant = page.viewportSize();
  const DELAI = '[aria-label="Délai d’exécution"]';
  const reessayerBande = () => page.getByRole('button', { name: 'Réessayer', exact: true });
  for (const largeur of [393, 320]) {
    await renvoiSansBouger({
      quoi: 'l’en-tête renvoyé',
      largeur,
      selCible: DELAI,
      provoquer: async () => {
        const delai = parLibelle('Délai d’exécution');
        await delai.scrollIntoViewIfNeeded();
        await attendre(400);
        const ancien = await delai.inputValue();
        await viderEtTaper(delai, `${ancien} (essai)`);
        await delai.evaluate((e) => e.blur());
        return ancien;
      },
      reessayer: () => toucher(reessayerBande().first()),
      echecVu: async () => (await reessayerBande().count()) >= 1,
      remettre: async (ancien) => {
        const delai = parLibelle('Délai d’exécution');
        await viderEtTaper(delai, ancien);
        await delai.evaluate((e) => e.blur());
      },
    });
  }
  await page.setViewportSize(tailleAvant);
  await attendre(400);
});

/* RELIRE5-R1 (relecture 6 de 2b-1, 07/11/2026) : CE QUI CESSE D'ÊTRE COMPTÉ
   SANS ÉCRITURE REND LA PLACE AU GESTE. La relecture 5 gardait la place
   jusqu'au retour d'une liste neuve ; or une ligne jamais envoyée qu'on
   retire, une valeur remise à celle de la base, un champ de l'en-tête rétabli
   n'écrivent rien — aucune liste ne revient —, et la place se rendait au
   retour d'une liste SANS RAPPORT, sous le doigt (le champ « Délai
   d'exécution » qu'on venait de quitter montait de 36 points). Règle sans
   mémoire : la place se rend au geste lui-même, et le retour d'une liste
   ensuite ne fait plus rien bouger. Pour chaque cas, à chaque image : la
   hauteur des deux lignes et la position du champ « Délai d'exécution »,
   l'ancrage ÉTEINT ; puis une écriture sans rapport (le délai tapé et
   quitté), dont la liste revient. */
const DELAI_CHAMP = '[aria-label="Délai d’exécution"]';
const renduAuGeste = async ({
  quoi, largeur, preparer, geste, apres = async () => {}, focusAttendu = null,
}) => {
  await page.setViewportSize({ width: largeur, height: 852 });
  await attendre(400);
  await allerAMesDevis();
  await ouvrirLeDevis('Muret de clôture');
  await ecouterLaListe(true);
  exiger(!!(await jusqua(async () => COMPTE.test(await libelleLigne()), 6000)),
    `à ${largeur}, ${quoi} : « Muret de clôture » — tout est compté au départ`);
  const ordinaire = await ligneHaut().evaluate((e) => Math.round(e.getBoundingClientRect().height));
  await preparer();
  exiger(!!(await jusqua(async () => !COMPTE.test(await libelleLigne()), 4000)), `à ${largeur}, ${quoi} : quelque chose n’est pas compté`);
  await attendre(600);
  const reservee = await ligneHaut().evaluate((e) => Math.round(e.getBoundingClientRect().height));
  const ancre = await sansAncrage();
  exiger(ancre.saisie === 'none', `à ${largeur}, ${quoi} : l’ancrage du défilement de la saisie est éteint (${JSON.stringify(ancre)})`);
  await PHASE('avant');
  await enregistrerLaPlace(DELAI_CHAMP);
  const lecturesAvant = await lectures();
  const ecrituresAvant = await page.evaluate(() => window.__opusEcritures);
  await page.evaluate(() => { window.__opusBlurs = []; });
  await PHASE('geste');
  const tGeste = await heureDeLaPhase();
  await geste();
  await attendre(250);
  /* Ce qu'on vient de toucher garde la main (la place se rend pendant le
     geste, parfois sous la carte encore ouverte). */
  const focusApres = await page.evaluate(() => (document.activeElement && document.activeElement.getAttribute('aria-label')) || null);
  const blursGeste = await page.evaluate(() => window.__opusBlurs.filter((b) => b.rnw).length);
  await PHASE('apres');
  await attendre(2500);
  const lecturesGeste = (await lectures()) - lecturesAvant;
  const ecrituresGeste = (await page.evaluate(() => window.__opusEcritures)) - ecrituresAvant;
  await apres();
  /* Le délai à 300 points du haut de l'écran : la ligne du haut sort par le
     haut, comme quand on remplit l'en-tête. */
  await PHASE('defile');
  await page.evaluate((sel) => {
    const l = document.querySelector('[aria-label^="Pour le remettre"], [aria-label^="Liste de ce qu"]');
    let d = l;
    while (d && !(d.scrollHeight > d.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(d).overflowY))) d = d.parentElement;
    const c = document.querySelector(sel);
    if (d && c) d.scrollTop += c.getBoundingClientRect().top - 300;
  }, DELAI_CHAMP);
  await attendre(600);
  const lecturesEcriture = await lectures();
  const delai = parLibelle('Délai d’exécution');
  const ancien = await delai.inputValue();
  await PHASE('ecriture');
  await viderEtTaper(delai, `${ancien} (r1)`);
  await delai.evaluate((e) => e.blur());
  const revenue = await jusqua(async () => (await lectures()) > lecturesEcriture && COMPTE.test(await libelleLigne()), DELAI_ECRITURE + 3000);
  await attendre(1500);
  const vu = await lireLaPlace();
  await viderEtTaper(delai, ancien);
  await delai.evaluate((e) => e.blur());
  await jusqua(async () => COMPTE.test(await libelleLigne()), DELAI_ECRITURE + 3000);
  await attendre(800);
  const premiere = vu.find((x) => x[1] === ordinaire);
  const ensuite = vu.filter(([p]) => p === 'apres' || p === 'defile' || p === 'ecriture');
  const pendantEcriture = vu.filter(([p]) => p === 'ecriture');
  const positionsEcriture = [...new Set(pendantEcriture.map((x) => x[3]))];
  noter(`à ${largeur}, ${quoi}`, `ordinaire ${ordinaire}, réservée ${reservee} ; rendue à ${premiere ? `${premiere[6] - tGeste} ms du geste, phase « ${premiere[0]} »` : 'jamais'} ; `
    + `écritures pendant le geste ${ecrituresGeste}, lectures ${lecturesGeste} ; liste revenue après l’écriture du délai ${!!revenue} ; `
    + `${vu.length} image(s) : ${JSON.stringify(vu.map(([p, h, b, y, l, , t]) => [p, h, b, y, t - tGeste, net(l).slice(18, 56)]))}`);
  verifier(`à ${largeur}, ${quoi} : rien n’est plus « pas compté » et RIEN N’EST PARTI — la ligne reprend sa hauteur ordinaire (${ordinaire}) AU GESTE `
    + `(${premiere ? `${premiere[6] - tGeste} ms` : 'jamais'}), pas au retour d’une liste`,
  Math.abs(reservee - JUSTE_A_393[largeur]) <= 2 && !!premiere && premiere[0] === 'geste' && premiere[6] - tGeste <= 900
    && ecrituresGeste === 0 && lecturesGeste === 0,
  JSON.stringify(vu.map(([p, h, , , , , t]) => [p, h, t - tGeste])));
  if (focusAttendu) {
    verifier(`à ${largeur}, ${quoi} : ce qu’on vient de toucher (« ${focusAttendu} ») garde la main pendant que la place se rend — `
      + 'aucun `blur()` de `react-native-web`', focusApres === focusAttendu && blursGeste === 0, `focus ${focusApres}, blurs ${blursGeste}`);
  }
  verifier(`à ${largeur}, ${quoi} : ENSUITE, une écriture sans rapport (le délai) et le retour de SA liste ne font plus rien bouger — la ligne du `
    + `haut reste à ${ordinaire}, celle du bas aussi, le champ du délai reste à ${positionsEcriture.join(', ')} (l’ancrage éteint)`,
  !!revenue && ensuite.length > 0 && ensuite.every((x) => x[1] === ordinaire) && new Set(ensuite.map((x) => x[2])).size === 1
    && pendantEcriture.length >= 1 && positionsEcriture.length === 1 && positionsEcriture[0] !== null
    && new Set(vu.map((x) => x[5])).size === 1 && vu[0][5] === 'none',
  JSON.stringify(ensuite.map(([p, h, b, y]) => [p, h, b, y])));
  await toucher(parLibelle('Revenir en arrière'));
  await jusqua(async () => !(await dansLaSaisie()), DELAI_ECRITURE + 3000);
};

await section('RELIRE5-R1 et R1c : une ligne incomplète, JAMAIS ENVOYÉE, puis retirée — la place se rend AU GESTE, et une écriture sans rapport ne fait plus rien bouger, à 393 et 320 (relecture 6)', async () => {
  const tailleAvant = page.viewportSize();
  for (const largeur of [393, 320]) {
    await renduAuGeste({
      quoi: 'une ligne incomplète retirée',
      largeur,
      preparer: async () => {
        await toucher(page.getByRole('button', { name: 'Ajouter un poste chiffré', exact: true }).first());
        await attendre(400);
        await page.locator('[aria-label="Désignation de la ligne"]').last().fill('Essai relecture six');
        await fermerCarte();
        exiger(!!(await jusqua(async () => (await libelleLigne()).includes(`${PAS_COMPTE_1} Dernière liste : `), 4000)),
          `à ${largeur} : la ligne incomplète n’est pas comptée (la phrase ET le décompte)`);
        await toucher(parLibelle('Ligne incomplète. La compléter'));
        await toucher(parLibelle('Retirer cette ligne'));
      },
      geste: () => toucher(parLibelle('Confirmer : retirer cette ligne')),
    });
  }
  await page.setViewportSize(tailleAvant);
  await attendre(400);
});

await section('RELIRE5-R1b : un prix mis à 0 sans « Offert » (refusé par l’écran), puis REMIS à sa valeur en base — rien ne part : la place se rend AU GESTE (relecture 6)', async () => {
  const tailleAvant = page.viewportSize();
  const RANGEE = 'button[aria-label^="Muret en blocs"]';
  let ancien = null;
  await renduAuGeste({
    quoi: 'un prix refusé, remis',
    largeur: 393,
    preparer: async () => {
      await toucher(page.locator(RANGEE).first());
      await attendre(500);
      ancien = await parLibelle('Prix unitaire HT').inputValue();
      await viderEtTaper(parLibelle('Prix unitaire HT'), '0');
      await toucher(parLibelle('Quantité'));
      await fermerCarte();
      exiger(!!(await jusqua(async () => (await libelleLigne()).includes(`${PAS_COMPTE_1} Dernière liste : `), 4000)),
        'le prix refusé : la ligne n’est pas comptée');
      await toucher(parLibelle('Ligne incomplète. La compléter'));
      await attendre(500);
      await viderEtTaper(parLibelle('Prix unitaire HT'), ancien);
    },
    /* Le geste : quitter le prix (la quantité touchée) — la carte relit la
       ligne, remise comme en base, et rien ne part. La carte est encore
       ouverte : la place se rend DESSOUS. */
    geste: () => toucher(parLibelle('Quantité')),
    focusAttendu: 'Quantité',
    apres: () => fermerCarte(),
  });
  await page.setViewportSize(tailleAvant);
  await attendre(400);
});

await section('RELIRE5-R1d : un champ de l’EN-TÊTE refusé (un code postal de quatre chiffres), puis RÉTABLI — rien ne part : la place se rend AU GESTE (relecture 6)', async () => {
  const tailleAvant = page.viewportSize();
  let avant = null;
  await renduAuGeste({
    quoi: 'un code postal refusé, rétabli',
    largeur: 393,
    preparer: async () => {
      const cp = parLibelle('Code postal du lieu des travaux');
      await cp.scrollIntoViewIfNeeded();
      avant = await cp.inputValue();
      await viderEtTaper(cp, '1310');
      await toucher(parLibelle('Objet du devis'));
      await viderEtTaper(parLibelle('Code postal du lieu des travaux'), avant);
    },
    geste: () => toucher(parLibelle('Objet du devis')),
    focusAttendu: 'Objet du devis',
  });
  await page.setViewportSize(tailleAvant);
  await attendre(400);
});

/* SOUS UNE CARTE OUVERTE (relecture 6 de 2b-1) : la place peut se rendre ou se
   réserver pendant qu'une carte couvre la liste — « Poste suivant » sur la
   seule ligne incomplète (elle part, la carte suivante s'ouvre), un renvoi qui
   réussit, une écriture qui échoue pendant qu'on tape. Au navigateur, Chromium
   compense le défilement de la liste sous la carte, et `react-native-web`
   fermait alors le clavier (`on-drag`) : le champ de la carte perdait la main,
   et ce qu'on tapait partait nulle part. La liste ne ferme plus le clavier
   tant qu'une carte ou une feuille la couvre (`glisserFermeLeClavier`,
   SaisieDevisScreen.js). Ici : la place change bien SOUS la carte (le saut
   nommé), et tout ce qu'on tape arrive, sans un seul `blur()`. */
const enregistrerSousLaCarte = (champ) => page.evaluate((lab) => {
  window.__sous = [];
  window.__sousFin = false;
  window.__opusBlurs = [];
  let prec = '';
  const pas = () => {
    const l = document.querySelector('[aria-label^="Pour le remettre"], [aria-label^="Liste de ce qu"]');
    const champs = [...document.querySelectorAll(`[aria-label="${lab}"]`)];
    const a = document.activeElement;
    const v = [l ? Math.round(l.getBoundingClientRect().height) : -1, a ? (a.getAttribute('aria-label') || a.tagName) : null,
      champs.length ? champs[champs.length - 1].value : null];
    const k = JSON.stringify(v);
    if (k !== prec) { window.__sous.push(v); prec = k; }
    if (!window.__sousFin) requestAnimationFrame(pas);
  };
  requestAnimationFrame(pas);
}, champ);
const lireSousLaCarte = () => page.evaluate(() => { window.__sousFin = true; return { images: window.__sous, blurs: window.__opusBlurs.slice() }; });
const defilerLaSaisie = (y) => page.evaluate((v) => {
  const l = document.querySelector('[aria-label^="Pour le remettre"], [aria-label^="Liste de ce qu"]');
  let d = l;
  while (d && !(d.scrollHeight > d.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(d).overflowY))) d = d.parentElement;
  if (d) d.scrollTop = v;
}, y);

/* La SEULE ligne incomplète, complétée DANS sa carte : la quantité, l'unité,
   puis le prix — et l'on quitte le prix, soit par « Poste suivant » (la ligne
   part, la carte neuve s'ouvre, sa désignation prend la main), soit en
   touchant la quantité (la carte reste ouverte). La ligne part au moment où
   l'on quitte le prix : rien n'est plus « pas compté », la place se rend sous
   la carte. */
const completeeDansLaCarte = async ({ fin }) => {
  await page.setViewportSize({ width: 393, height: 852 });
  await attendre(400);
  await allerAMesDevis();
  await ouvrirLeDevis('Muret de clôture');
  await ecouterLaListe(true);
  exiger(!!(await jusqua(async () => COMPTE.test(await libelleLigne()), 6000)), '« Muret de clôture » : tout est compté au départ');
  await toucher(page.getByRole('button', { name: 'Ajouter un poste chiffré', exact: true }).first());
  await attendre(400);
  await page.locator('[aria-label="Désignation de la ligne"]').last().fill('Essai ligne complétée');
  await fermerCarte();
  exiger(!!(await jusqua(async () => (await libelleLigne()).includes(`${PAS_COMPTE_1} Dernière liste : `), 4000)), 'la ligne incomplète n’est pas comptée');
  await attendre(600);
  await defilerLaSaisie(300);
  await attendre(400);
  await toucher(parLibelle('Ligne incomplète. La compléter'));
  await attendre(500);
  await toucher(parLibelle('Quantité'));
  await taper('2');
  await toucher(parLibelle('mètre linéaire'));
  await toucher(parLibelle('Prix unitaire HT'));
  await taper('10');
  const champ = fin === 'suivant' ? 'Désignation de la ligne' : 'Quantité';
  await enregistrerSousLaCarte(champ);
  if (fin === 'suivant') await toucher(parLibelle(SUIVANT));
  else {
    await toucher(parLibelle('Quantité'));
    await page.keyboard.press('End');
  }
  await attendre(300);
  const tape = fin === 'suivant' ? 'Neuve' : '5';
  for (const c of tape) { await page.keyboard.type(c); await attendre(250); }
  await attendre(1500);
  const vu = await lireSousLaCarte();
  const valeur = await page.locator(`[aria-label="${champ}"]`).last().inputValue().catch(() => null);
  /* Ménage : la ligne neuve (« Poste suivant »), puis celle qui est partie. */
  if (fin === 'suivant') {
    await toucher(parLibelle('Retirer cette ligne'));
    await toucher(parLibelle('Confirmer : retirer cette ligne'));
    await attendre(800);
    await toucher(page.locator('button[aria-label^="Essai ligne complétée"]').first());
    await attendre(400);
  }
  await toucher(parLibelle('Retirer cette ligne'));
  await toucher(parLibelle('Confirmer : retirer cette ligne'));
  await jusqua(async () => COMPTE.test(await libelleLigne()), DELAI_ECRITURE + 3000);
  await attendre(800);
  exiger((await page.locator('button[aria-label^="Essai ligne complétée"]').count()) === 0, 'la ligne d’essai est retirée');
  await toucher(parLibelle('Revenir en arrière'));
  await jusqua(async () => !(await dansLaSaisie()), DELAI_ECRITURE + 3000);
  return { vu, valeur, champ };
};

await section('Sous une carte ouverte : la seule ligne incomplète, complétée DANS sa carte (on quitte le prix pour la quantité) — la place se rend sous la carte, et la quantité garde la main (relecture 6)', async () => {
  const tailleAvant = page.viewportSize();
  const { vu, valeur } = await completeeDansLaCarte({ fin: 'champ' });
  const hauts = [...new Set(vu.images.map((x) => x[0]))];
  noter('une ligne complétée dans sa carte, 393', `hauteurs ${JSON.stringify(hauts)} ; quantité « ${valeur} » ; ${JSON.stringify(vu)}`);
  verifier('la ligne complétée DANS sa carte part : la place se REND sous la carte encore ouverte (110 → 74, le saut nommé) — la quantité '
    + `qu’on vient de toucher garde la main et reçoit ce qu’on tape (« ${valeur} »), sans un seul \`blur()\``,
  JSON.stringify(hauts) === JSON.stringify([JUSTE_A_393[393], 74]) && valeur === '25' && vu.blurs.length === 0
    && vu.images[vu.images.length - 1][1] === 'Quantité', JSON.stringify(vu));
  await page.setViewportSize(tailleAvant);
  await attendre(400);
});

await section('Sous une carte ouverte : « Poste suivant » sur la seule ligne incomplète, complétée dans sa carte — la place se rend sous la carte neuve, et son champ garde la main (relecture 6)', async () => {
  const tailleAvant = page.viewportSize();
  const { vu, valeur } = await completeeDansLaCarte({ fin: 'suivant' });
  const hauts = [...new Set(vu.images.map((x) => x[0]))];
  noter('« Poste suivant », 393', `hauteurs ${JSON.stringify(hauts)} ; tapé « ${valeur} » ; ${JSON.stringify(vu)}`);
  verifier('« Poste suivant » sur la seule ligne incomplète : elle part, et la place se REND sous la carte neuve (110 → 74, le saut nommé) — '
    + `la désignation de la carte neuve garde la main et reçoit tout ce qu’on tape (« ${valeur} »), sans un seul \`blur()\``,
  JSON.stringify(hauts) === JSON.stringify([JUSTE_A_393[393], 74]) && valeur === 'Neuve' && vu.blurs.length === 0
    && vu.images[vu.images.length - 1][1] === 'Désignation de la ligne', JSON.stringify(vu));
  await page.setViewportSize(tailleAvant);
  await attendre(400);
});

/* Une écriture qui ne revient pas sur « Muret en blocs », puis la carte de
   « Crépi gratté » ouverte, son prix tapé chiffre par chiffre. `renvoi` :
   « Réessayer » d'abord (l'écriture renvoyée réussit 4 s plus tard, pendant
   la frappe) ; sinon, l'échec arrive pendant la frappe. */
const sousLaCarte = async ({ renvoi }) => {
  await page.setViewportSize({ width: 393, height: 852 });
  await attendre(400);
  await allerAMesDevis();
  await ouvrirLeDevis('Muret de clôture');
  await ecouterLaListe(true);
  exiger(!!(await jusqua(async () => COMPTE.test(await libelleLigne()), 6000)), '« Muret de clôture » : tout est compté au départ');
  const RANGEE = 'button[aria-label^="Muret en blocs"]';
  const REESSAYER = 'Ligne non enregistrée. Réessayer';
  await page.evaluate(() => { window.__opusSuspendreEcritures = true; });
  await toucher(page.locator(RANGEE).first());
  await attendre(500);
  const ancienne = await parLibelle('Quantité').inputValue();
  await viderEtTaper(parLibelle('Quantité'), ancienne === '3' ? '4' : '3');
  await toucher(parLibelle('Prix unitaire HT'));
  await fermerCarte();
  if (renvoi) {
    exiger(!!(await jusqua(async () => (await page.getByLabel(REESSAYER, { exact: true }).count()) >= 1, 2 * DELAI_ECRITURE + 5000)),
      'l’écriture qui ne revient pas est en échec, « Réessayer » s’affiche');
    await attendre(500);
    await page.evaluate(() => { window.__opusSuspendreEcritures = false; window.__opusPauseEcritures = 4000; });
    await defilerLaSaisie(300);
    await attendre(400);
    await toucher(parLibelle(REESSAYER));
  } else {
    await attendre(300);
    await defilerLaSaisie(300);
    await attendre(400);
  }
  await enregistrerSousLaCarte('Prix unitaire HT');
  await toucher(page.locator('button[aria-label^="Crépi gratté"]').first());
  await attendre(400);
  const prix = parLibelle('Prix unitaire HT');
  const ancienPrix = await prix.inputValue();
  await toucher(prix);
  await page.keyboard.press('Control+A');
  await page.keyboard.press('Backspace');
  /* Un chiffre toutes les 1,9 s, jusqu'à ce que la place ait changé sous la
     carte ; puis deux de plus. */
  const avant = await ligneHaut().evaluate((e) => Math.round(e.getBoundingClientRect().height));
  let tape = '';
  const change = async () => (await page.evaluate((h) => (window.__sous || []).some((x) => x[0] !== h), avant));
  for (let i = 0; i < 12 && !(await change()); i += 1) { const c = String((i % 9) + 1); tape += c; await page.keyboard.type(c); await attendre(1900); }
  for (const c of '55') { tape += c; await page.keyboard.type(c); await attendre(900); }
  await attendre(1200);
  const vu = await lireSousLaCarte();
  const valeur = await prix.inputValue();
  await page.evaluate(() => { window.__opusPauseEcritures = null; window.__opusSuspendreEcritures = false; });
  /* Ménage : le prix de « Crépi gratté », puis la quantité de « Muret en blocs ». */
  await viderEtTaper(prix, ancienPrix);
  await toucher(parLibelle('Quantité'));
  await fermerCarte();
  await attendre(1500);
  if (!renvoi) {
    await jusqua(async () => (await page.getByLabel(REESSAYER, { exact: true }).count()) >= 1, 2 * DELAI_ECRITURE + 5000);
  }
  await toucher(page.locator(RANGEE).first());
  await attendre(500);
  await viderEtTaper(parLibelle('Quantité'), ancienne);
  await toucher(parLibelle('Prix unitaire HT'));
  await fermerCarte();
  await jusqua(async () => COMPTE.test(await libelleLigne()), DELAI_ECRITURE + 3000);
  await attendre(800);
  exiger(COMPTE.test(await libelleLigne()), '« Muret de clôture » est remis comme on l’a trouvé (tout compté)');
  await toucher(parLibelle('Revenir en arrière'));
  await jusqua(async () => !(await dansLaSaisie()), DELAI_ECRITURE + 3000);
  return { vu, valeur, tape, avant };
};

await section('Sous une carte ouverte : un renvoi qui RÉUSSIT pendant qu’on tape un prix — la place se rend sous la carte, et tout ce qu’on tape arrive (relecture 6)', async () => {
  const tailleAvant = page.viewportSize();
  const { vu, valeur, tape, avant } = await sousLaCarte({ renvoi: true });
  const hauts = [...new Set(vu.images.map((x) => x[0]))];
  noter('un renvoi qui réussit sous la carte, 393', `hauteurs ${JSON.stringify(hauts)} ; tapé « ${tape} », lu « ${valeur} » ; ${JSON.stringify(vu)}`);
  verifier(`sous la carte de « Crépi gratté », le renvoi réussit : la place se REND (${avant} → 74, à la réussite) — le prix reçoit tout ce `
    + `qu’on tape (« ${tape} »), le champ garde la main, sans un seul \`blur()\``,
  avant === JUSTE_A_393[393] && JSON.stringify(hauts) === JSON.stringify([JUSTE_A_393[393], 74]) && valeur.replace(/\D/g, '') === tape
    && vu.blurs.length === 0 && vu.images[vu.images.length - 1][1] === 'Prix unitaire HT', JSON.stringify(vu));
  await page.setViewportSize(tailleAvant);
  await attendre(400);
});

await section('Sous une carte ouverte : une écriture qui ÉCHOUE pendant qu’on tape un prix — la place se réserve sous la carte, et tout ce qu’on tape arrive (relecture 6)', async () => {
  const tailleAvant = page.viewportSize();
  const { vu, valeur, tape, avant } = await sousLaCarte({ renvoi: false });
  const hauts = [...new Set(vu.images.map((x) => x[0]))];
  noter('une écriture qui échoue sous la carte, 393', `hauteurs ${JSON.stringify(hauts)} ; tapé « ${tape} », lu « ${valeur} » ; ${JSON.stringify(vu)}`);
  verifier(`sous la carte de « Crépi gratté », l’écriture de « Muret en blocs » échoue : la place se RÉSERVE (${avant} → ${JUSTE_A_393[393]}, le saut `
    + `nommé) — le prix reçoit tout ce qu’on tape (« ${tape} »), le champ garde la main, sans un seul \`blur()\``,
  avant === 74 && JSON.stringify(hauts) === JSON.stringify([74, JUSTE_A_393[393]]) && valeur.replace(/\D/g, '') === tape
    && vu.blurs.length === 0 && vu.images[vu.images.length - 1][1] === 'Prix unitaire HT', JSON.stringify(vu));
  await page.setViewportSize(tailleAvant);
  await attendre(400);
});

/* RELIRE3-1 (relecture 4) : LE BALAYAGE. Les VRAIS `LigneRemise` (haut et
   bas), rendus dans une colonne de la largeur qu'a la ligne dans la saisie
   (l'écran moins ses gouttières, relevées par la section D-A bis), de 320 à
   440 points d'écran, point par point : pour CHAQUE largeur, tant que
   quelque chose n'est pas compté sur un devis en base, UNE hauteur — quels
   que soient l'état (liste, en route, relecture d'une écriture, relecture
   après « Mon entreprise », lecture — la première comprise —, échec, OP027),
   les nombres (0, 1, 2, 10, 100 et 508 points pour le devis ; 0, 5 et 21
   pour l'entreprise) et la phrase (1, 2, 12, 100 et 500 lignes, l'en-tête).
   Puis le PRIX, noté largeur par largeur : la hauteur réservée, celle d'une
   ligne où rien n'est « pas compté », et celle d'un brouillon PAS ENCORE EN
   BASE (hors de la décision D-A bis : à dire au propriétaire). Et la
   police : le chiffre le plus large d'Inter, à la taille du texte de
   chaque ligne, est bien `CHIFFRE_LE_PLUS_LARGE` (si une police changeait,
   « 444 » ne serait plus le nombre le plus large). */
await section('De 320 à 440 points, tant que quelque chose n’est pas compté : UNE hauteur par largeur, quels que soient l’état, les nombres et la phrase (relecture 4, RELIRE3-1)', async () => {
  exiger(GABARITS_DE_LA_LIGNE.length === NB_GABARITS, `la ligne a ${NB_GABARITS} gabarits fixes (${GABARITS_DE_LA_LIGNE.length})`);
  const gouttiere = 393 - LARGEUR_DE_LA_LIGNE[393];
  exiger(LARGEUR_DE_LA_LIGNE[393] > 0 && 320 - LARGEUR_DE_LA_LIGNE[320] === gouttiere,
    `la ligne a la largeur de l’écran moins ${gouttiere} points, à 320 comme à 393 (${LARGEUR_DE_LA_LIGNE[320]} / ${LARGEUR_DE_LA_LIGNE[393]})`);
  const res = await page.evaluate(async ({ gouttiere: g }) => {
    const mod = window.__opusModule;
    const React = mod('node_modules/react/index.js');
    const client = mod('node_modules/react-dom/client.js');
    const PR = mod('src/components/PourRemettre.js');
    const D = mod('src/lib/devis.js');
    if (!React || !client || !PR || !D) return { erreur: 'modules introuvables' };
    const lue = (d, e) => ({ comptes: { devis: d, entreprise: e, particulier: 0 } });
    const phrases = [
      ...[1, 2, 12, 100, 500].map((n) => [`${n}l`, D.ceQueLaListeNeComptePas({ nbLignes: n })]),
      ['entete', D.ceQueLaListeNeComptePas({ entete: true })],
    ];
    const RD = { devis: true, entreprise: false };
    const RDE = { devis: true, entreprise: true };
    const cas = [];
    for (const [np, pc] of phrases) {
      for (const d of [0, 1, 2, 10, 100, 508]) {
        for (const e of [0, 5, 21]) {
          const L = lue(d, e);
          cas.push([`${d}/${e}/${np}/liste`, { etat: 'liste', lue: L, pasCompte: pc }]);
          cas.push([`${d}/${e}/${np}/frappe`, { etat: 'en_route', lue: L, pasCompte: pc }]);
          cas.push([`${d}/${e}/${np}/relecture-devis`, { etat: 'en_route', lue: L, pasCompte: pc, relecture: RD, enLecture: true }]);
          cas.push([`${d}/${e}/${np}/retour-entreprise`, { etat: 'en_route', lue: L, pasCompte: pc, relecture: RDE, enLecture: true }]);
        }
      }
      cas.push([`-/-/${np}/lecture`, { etat: 'lecture', lue: null, pasCompte: pc }]);
      cas.push([`-/-/${np}/echec`, { etat: 'echec', lue: null, pasCompte: pc }]);
      cas.push([`-/-/${np}/op027`, { etat: 'echec', lue: null, pasCompte: pc, erreurReessayable: false, erreurPhrase: 'Ce devis n’existe pas, ou il n’est pas le vôtre.' }]);
    }
    /* LE TEXTE QU'AUCUN GABARIT NE PRÉVOIT (banc de la relecture 4, M6) : le
       texte lu est la DERNIÈRE couche de la superposition, il agrandit donc la
       place au lieu de déborder (`devis.js`, « une phrase de refus définitif
       plus longue que prévu »). Sorti du calcul — posé en position absolue,
       au même endroit —, il débordait sur ce qui suit, et aucun des cas
       ci-dessus ne le voyait : aucun de leurs textes n'est plus haut que les
       gabarits. Un refus de cinq phrases le montre. */
    const REFUS_LONG = Array(5).fill('Ce devis n’existe pas, ou il n’est pas le vôtre.').join(' ');
    const temoins = [
      ['temoin/refus-long', { etat: 'echec', lue: null, pasCompte: phrases[0][1], erreurReessayable: false, erreurPhrase: REFUS_LONG }],
      ['temoin/sans-pas-compte', { etat: 'liste', lue: lue(2, 5) }],
      ['temoin/pas-en-base-1', { etat: 'pas_en_base', pasCompte: D.ceQueLaListeNeComptePas({ nbLignes: 1, enBase: false }) }],
      ['temoin/pas-en-base-2', { etat: 'pas_en_base', pasCompte: D.ceQueLaListeNeComptePas({ nbLignes: 2, enBase: false }) }],
    ];
    const vieux = document.getElementById('opus-banc-balayage');
    if (vieux) vieux.remove();
    const hote = document.createElement('div');
    hote.id = 'opus-banc-balayage';
    Object.assign(hote.style, {
      position: 'fixed', left: '0px', top: '0px', width: `${393 - g}px`, height: '400000px', zIndex: '99999', background: '#fff', overflow: 'hidden',
    });
    document.body.appendChild(hote);
    const racine = client.createRoot(hote);
    const h = React.createElement;
    /* Une COLONNE ÉTIRÉE, comme la saisie (voir le texte agrandi). */
    const elems = ['haut', 'bas'].flatMap((v) => [...cas, ...temoins].map(([nom, p]) => h('div', {
      key: `${v}:${nom}`, 'data-cas': `${v}:${nom}`, style: { display: 'flex', flexDirection: 'column', width: '100%' },
    }, h(PR.LigneRemise, { variante: v, onOuvrir: () => {}, onReessayer: () => {}, ...p }))));
    racine.render(h('div', { style: { display: 'flex', flexDirection: 'column', alignItems: 'stretch', width: '100%' } }, ...elems));
    await new Promise((ok) => { setTimeout(ok, 800); });
    const parLargeur = {};
    const debords = [];
    for (let L = 320; L <= 440; L += 1) {
      hote.style.width = `${L - g}px`;
      await new Promise((ok) => { requestAnimationFrame(() => requestAnimationFrame(ok)); });
      const r = { haut: {}, bas: {} };
      for (const el of hote.querySelectorAll('[data-cas]')) {
        const [v, ...reste] = el.getAttribute('data-cas').split(':');
        const ligne = el.firstElementChild;
        r[v][reste.join(':')] = Math.round(ligne.getBoundingClientRect().height);
        /* …et de combien le texte LU sort de la boîte de la ligne, par le bas */
        const cache = ligne.querySelector('[aria-hidden="true"]');
        const lu = cache ? [...cache.parentElement.children].find((e) => e.getAttribute('aria-hidden') !== 'true') : null;
        const t = lu ? (lu.querySelector('[dir]') || lu) : null;
        if (t) {
          const deborde = Math.round(t.getBoundingClientRect().bottom - ligne.getBoundingClientRect().bottom);
          if (deborde > 1) debords.push(`${L}/${v}:${reste.join(':')} (${deborde})`);
        }
      }
      parLargeur[L] = r;
    }
    /* LA POLICE du texte de chaque ligne (la couche lue), et la largeur de
       chaque chiffre à cette police (canvas). */
    hote.style.width = `${393 - g}px`;
    await new Promise((ok) => { requestAnimationFrame(() => requestAnimationFrame(ok)); });
    const cv = document.createElement('canvas').getContext('2d');
    const polices = {};
    for (const v of ['haut', 'bas']) {
      const ligne = hote.querySelector(`[data-cas="${v}:0/5/1l/liste"]`).firstElementChild;
      const cache = ligne.querySelector('[aria-hidden="true"]');
      const lu = [...cache.parentElement.children].find((e) => e.getAttribute('aria-hidden') !== 'true');
      const t = lu.querySelector('[dir]') || lu;
      const cs = getComputedStyle(t);
      const police = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      cv.font = police;
      polices[v] = {
        police,
        chargee: document.fonts.check(police, '0123456789'),
        chiffres: Object.fromEntries([...'0123456789'].map((c) => [c, Math.round(cv.measureText(c).width * 100) / 100])),
      };
    }
    racine.unmount();
    hote.remove();
    return { parLargeur, polices, nbCas: cas.length, nbTemoins: temoins.length, debords };
  }, { gouttiere });
  exiger(!res.erreur, `les vrais composants se rendent dans la page (${res.erreur || 'React, react-dom, PourRemettre'})`);
  const largeurs = Object.keys(res.parLargeur).map(Number).sort((a, b) => a - b);
  const fautes = [];
  const reserve = { haut: {}, bas: {} };
  for (const L of largeurs) {
    for (const v of ['haut', 'bas']) {
      const r = res.parLargeur[L][v];
      const hs = [...new Set(Object.entries(r).filter(([k]) => !k.startsWith('temoin/')).map(([, x]) => x))];
      if (hs.length !== 1) {
        const parH = {};
        Object.entries(r).filter(([k]) => !k.startsWith('temoin/')).forEach(([k, x]) => { (parH[x] = parH[x] || []).push(k); });
        fautes.push(`${L}/${v} : ${Object.entries(parH).map(([x, ks]) => `${x} (${ks.length}, ex. ${ks[0]})`).join(' ; ')}`);
      }
      reserve[v][L] = hs[0];
    }
  }
  verifier(`de 320 à 440 points, point par point (${largeurs.length} largeurs), ${res.nbCas} cas par ligne — états, nombres et phrases : UNE `
    + `seule hauteur par largeur, en haut comme en bas (${fautes.length} écart(s))`,
  fautes.length === 0 && largeurs.length === 121 && res.nbCas === 6 * 18 * 4 + 6 * 3, fautes.slice(0, 8).join(' | '));
  /* Le PRIX, en plages de largeurs : la hauteur réservée, la ligne
     ordinaire (sans rien de « pas compté »), le brouillon pas en base. */
  const plages = (f) => {
    const out = [];
    for (const L of largeurs) {
      const x = f(L);
      const der = out[out.length - 1];
      if (der && der[2] === x) der[1] = L; else out.push([L, L, x]);
    }
    return out.map(([a, b, x]) => `${a === b ? a : `${a}–${b}`} : ${x}`).join(' ; ');
  };
  for (const v of ['haut', 'bas']) {
    noter(`ligne du ${v}, hauteur RÉSERVÉE (quelque chose n’est pas compté, devis en base)`, plages((L) => reserve[v][L]));
    noter(`ligne du ${v}, une ligne ordinaire (rien de « pas compté »)`, plages((L) => res.parLargeur[L][v]['temoin/sans-pas-compte']));
    noter(`ligne du ${v}, un brouillon PAS ENCORE EN BASE, une ligne incomplète (hors de D-A bis)`,
      plages((L) => res.parLargeur[L][v]['temoin/pas-en-base-1']));
  }
  /* LE TEXTE LU NE DÉBORDE JAMAIS DE SA LIGNE, aucun cas, aucune largeur —
     pas même un refus qu'aucun gabarit ne prévoit, qui doit AGRANDIR la
     place (banc de la relecture 4, M6). */
  const refusLong = res.parLargeur[393].haut['temoin/refus-long'];
  verifier(`de 320 à 440 points, le texte lu ne sort jamais de sa ligne par le bas — pas même un refus de cinq phrases qu’aucun gabarit ne `
    + `prévoit, qui agrandit la place (à 393 : ${refusLong} points au lieu de ${reserve.haut[393]}) au lieu de déborder (${res.debords.length} débord(s))`,
  res.debords.length === 0 && refusLong > reserve.haut[393], res.debords.slice(0, 6).join(' | '));
  verifier(`à 393 (l’iPhone 16 du propriétaire) : la ligne du haut réserve ≈ 110 points (${reserve.haut[393]}), celle du bas ≈ 88 (${reserve.bas[393]})`,
    Math.abs(reserve.haut[393] - 110) <= 2 && Math.abs(reserve.bas[393] - 88) <= 2, `${reserve.haut[393]} / ${reserve.bas[393]}`);
  const fautesPolice = ['haut', 'bas'].flatMap((v) => {
    const p = res.polices[v];
    const max = Math.max(...Object.values(p.chiffres));
    const out = [];
    if (!p.chargee) out.push(`${v} : la police « ${p.police} » n’est pas chargée`);
    if (!/Inter/.test(p.police)) out.push(`${v} : la police n’est pas Inter (${p.police})`);
    if (p.chiffres[CHIFFRE_LE_PLUS_LARGE] + 0.01 < max) out.push(`${v} : « ${CHIFFRE_LE_PLUS_LARGE} » (${p.chiffres[CHIFFRE_LE_PLUS_LARGE]}) n’est pas le plus large (${max})`);
    return out;
  });
  noter('la largeur des chiffres, à la police de chaque ligne', JSON.stringify(['haut', 'bas'].map((v) => [res.polices[v].police, res.polices[v].chiffres])));
  verifier(`la police du texte de la ligne est Inter, chargée, et « ${CHIFFRE_LE_PLUS_LARGE} » y est le chiffre le plus large, en haut comme en bas `
    + '(ce sur quoi reposent les gabarits)', fautesPolice.length === 0, fautesPolice.join(' | '));
});

/* LE TEXTE AGRANDI (relecture 3 de 2b-1 ; banc de la relecture 2, point 2) :
   la phrase d'une partie qui se relit, et le texte lu de la ligne, ne
   doivent JAMAIS déborder sur ce qui suit — même avec un texte agrandi dans
   les réglages du téléphone. `react-native-web` ne suit pas ce réglage
   (`fontScale`) : on le SIMULE comme le fait iOS — la taille et
   l'interligne de chaque texte multipliés par k, les marges et les boîtes
   non —, sur les VRAIS composants (`PourRemettre`, `LigneRemise`), rendus
   avec les polices de l'application dans une racine React posée sur la
   page.
     - la carte : « Votre entreprise — aucun point » (un titre SEUL, le seul
       cas où la partie gardée est plus courte que sa phrase), pendant la
       relecture de « Mon entreprise » — un état « en route », ses deux
       causes (relecture 4) ; la phrase ne doit jamais descendre sous la
       place gardée, ni sur « À vérifier » qui suit ;
     - la ligne : ses états tant qu'une ligne n'est pas comptée (liste,
       relecture de l'entreprise, en route, lecture, échec, OP027) — UNE
       hauteur pour tous, et le texte lu jamais plus haut que le plus haut
       des gabarits. */
await section('Le texte agrandi (×1 à ×2) : la phrase d’une partie qui se relit et le texte lu de la ligne ne débordent jamais (relecture 3)', async () => {
  const rendre = (o) => page.evaluate(async ({ largeur, k, quoi }) => {
    const mod = window.__opusModule;
    const React = mod('node_modules/react/index.js');
    const client = mod('node_modules/react-dom/client.js');
    const PR = mod('src/components/PourRemettre.js');
    const D = mod('src/lib/devis.js');
    const E = mod('src/lib/emetteur.js');
    if (!React || !client || !PR || !D || !E) return { erreur: 'modules introuvables' };
    const vieux = document.getElementById('opus-banc-texte');
    if (vieux) { if (window.__opusBancRacine) window.__opusBancRacine.unmount(); vieux.remove(); }
    const hote = document.createElement('div');
    hote.id = 'opus-banc-texte';
    Object.assign(hote.style, {
      position: 'fixed', left: '0px', top: '0px', width: `${largeur}px`, height: '1800px', zIndex: '99999', background: '#fff', overflow: 'hidden',
    });
    document.body.appendChild(hote);
    const racine = client.createRoot(hote);
    window.__opusBancRacine = racine;
    const lue = D.lireMotifsDeRemise([{ rang: 1, cle: 'devis_client', phrase: 'Choisissez le client de ce devis.', nature: 'loi' }],
      { sections: E.SECTION_DU_MOTIF });
    const RDE = { devis: true, entreprise: true };
    const pc = D.ceQueLaListeNeComptePas({ nbLignes: 1 });
    const h = React.createElement;
    if (quoi === 'carte') {
      racine.render(h(PR.default, {
        etat: 'en_route', lue, relecture: RDE, enLecture: true, pasCompte: null,
        avis: [{ cle: 'avis_objet', phrase: D.AVIS_DU_DEVIS.avis_objet }], lignes: [], chiffrerPossible: true,
        onAgir: () => {}, onReessayer: () => {}, onFermer: () => {},
      }));
    } else {
      const etats = [
        { etat: 'liste', lue },
        { etat: 'en_route', lue, relecture: RDE, enLecture: true },
        { etat: 'en_route', lue },
        { etat: 'lecture', lue: null },
        { etat: 'echec', lue: null },
        { etat: 'echec', lue: null, erreurReessayable: false, erreurPhrase: 'Ce devis n’existe pas, ou il n’est pas le vôtre.' },
      ];
      /* Une COLONNE ÉTIRÉE, comme la saisie : la ligne est un bouton, qui
         dans un simple bloc se dimensionnerait sur son contenu — et une
         couche de 100 % n'a de sens que dans un parent de largeur imposée. */
      racine.render(h('div', { style: { display: 'flex', flexDirection: 'column', alignItems: 'stretch', width: '100%' } },
        ...['haut', 'bas'].flatMap((variante) => etats.map((e, i) => h(PR.LigneRemise, {
          key: `${variante}-${i}`, variante, pasCompte: pc, onOuvrir: () => {}, onReessayer: () => {}, ...e,
        })))));
    }
    await new Promise((ok) => { setTimeout(ok, 250); });
    /* LE RÉGLAGE DU TÉLÉPHONE, SIMULÉ : chaque texte, sa taille et son
       interligne multipliés par k (iOS le fait pour tout texte qui
       l'accepte, et rien dans `src/` ne le refuse). */
    if (k !== 1) {
      [...hote.querySelectorAll('*')].forEach((el) => {
        if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) return;
        const cs = getComputedStyle(el);
        const fs = parseFloat(cs.fontSize);
        const lh = parseFloat(cs.lineHeight);
        el.style.fontSize = `${fs * k}px`;
        if (!Number.isNaN(lh)) el.style.lineHeight = `${lh * k}px`;
      });
      await new Promise((ok) => { requestAnimationFrame(() => requestAnimationFrame(ok)); });
    }
    const feuille = (t) => [...hote.querySelectorAll('*')].find((e) => e.children.length === 0 && (e.textContent || '').trim() === t);
    if (quoi === 'carte') {
      const phrase = feuille(D.ENTREPRISE_SE_MET_A_JOUR);
      const titreGarde = [...hote.querySelectorAll('*')].find((e) => e.children.length === 0 && /^Votre entreprise — aucun point/.test(e.textContent || ''));
      const aVerifier = feuille('À vérifier');
      if (!phrase || !titreGarde || !aVerifier) return { erreur: `phrase ${!!phrase}, titre gardé ${!!titreGarde}, « À vérifier » ${!!aVerifier}` };
      const blocAvis = aVerifier.parentElement;
      const partieGardee = titreGarde.closest('[aria-hidden="true"]');
      const p = phrase.getBoundingClientRect();
      return {
        chevauche: Math.round(p.bottom - blocAvis.getBoundingClientRect().top),
        /* > 0 : la phrase est PLUS HAUTE que la partie gardée — le cas que la
           superposition doit tenir. */
        phrasePlusHaute: partieGardee ? Math.round(p.bottom - partieGardee.getBoundingClientRect().bottom) : null,
        lignesPhrase: Math.round(p.height / parseFloat(getComputedStyle(phrase).lineHeight)),
      };
    }
    const lignes = [...hote.querySelectorAll('[aria-label^="Pour le remettre"], [aria-label^="Liste de ce qu"]')];
    return {
      lignes: lignes.map((l) => {
        const cache = l.querySelector('[aria-hidden="true"]');
        const couches = cache ? [...cache.parentElement.children] : [];
        const gabs = couches.filter((e) => e.getAttribute('aria-hidden') === 'true');
        const lu = couches.find((e) => e.getAttribute('aria-hidden') !== 'true') || null;
        const plusHaut = gabs.reduce((m, e) => Math.max(m, e.getBoundingClientRect().height), 0);
        /* Le texte lu, MESURÉ seul (sa boîte peut être étirée) : le bas de
           son dernier caractère. */
        const texteLu = lu ? (lu.querySelector('[dir]') || lu) : null;
        const dessous = texteLu ? texteLu.getBoundingClientRect().bottom : 0;
        return {
          hauteur: Math.round(l.getBoundingClientRect().height),
          depasse: texteLu && cache ? Math.round(dessous - (cache.parentElement.getBoundingClientRect().top + plusHaut)) : null,
          /* …ET NI COUPÉ (banc de la relecture 3, N6) : un `numberOfLines`
             sur le texte lu le tronquait sous un texte agrandi — il ne
             dépassait plus, donc rien ne rougissait. Un texte tronqué par
             react-native-web a plus de contenu que de place. */
          coupe: texteLu ? texteLu.scrollHeight > texteLu.clientHeight + 1 : null,
          gabarits: gabs.length,
        };
      }),
    };
  }, o);
  const effacer = () => page.evaluate(() => {
    const vieux = document.getElementById('opus-banc-texte');
    if (vieux) { if (window.__opusBancRacine) window.__opusBancRacine.unmount(); vieux.remove(); }
  });
  const resCarte = [];
  const resLigne = [];
  /* La carte prend l'écran : 320 et 393. La ligne, elle, a la largeur
     qu'elle a DANS LA SAISIE sur ces deux écrans (mesurée par la section
     D-A bis), plus 320 et 393 — sans quoi le banc la jugerait plus large
     qu'elle n'est, et ne verrait pas le saut de 393 (≈ 92 → 110). */
  const largeursLigne = [...new Set([LARGEUR_DE_LA_LIGNE[320], LARGEUR_DE_LA_LIGNE[393], 320, 393].filter((x) => x > 0))].sort((x, y) => x - y);
  exiger(LARGEUR_DE_LA_LIGNE[320] > 0 && LARGEUR_DE_LA_LIGNE[393] > 0,
    `la largeur de la ligne dans la saisie est connue (écran de 320 : ${LARGEUR_DE_LA_LIGNE[320]} ; de 393 : ${LARGEUR_DE_LA_LIGNE[393]})`);
  for (const k of [1, 1.3, 1.5, 1.75, 2]) {
    for (const largeur of [320, 393]) resCarte.push({ largeur, k, ...(await rendre({ largeur, k, quoi: 'carte' })) });
    for (const largeur of largeursLigne) resLigne.push({ largeur, k, ...(await rendre({ largeur, k, quoi: 'ligne' })) });
  }
  await effacer();
  const erreurs = [...resCarte, ...resLigne].filter((r) => r.erreur).map((r) => `${r.largeur}/${r.k} : ${r.erreur}`);
  exiger(erreurs.length === 0, `les vrais composants se rendent dans la page (${erreurs.join(' | ') || 'React, react-dom, PourRemettre'})`);
  noter('la carte, « Votre entreprise — aucun point » pendant la relecture [largeur, k, lignes de la phrase, phrase sous la partie gardée, '
    + 'chevauchement de « À vérifier »]', JSON.stringify(resCarte.map((r) => [r.largeur, r.k, r.lignesPhrase, r.phrasePlusHaute, r.chevauche])));
  const phrasePlusHaute = resCarte.filter((r) => r.phrasePlusHaute > 0);
  verifier(`la carte : la phrase « Votre entreprise : la liste se met à jour. » ne descend JAMAIS sur « À vérifier », texte agrandi de ×1 à ×2, `
    + `à 320 et 393 — y compris les ${phrasePlusHaute.length} cas où elle est plus haute que la partie gardée (un titre seul)`,
  phrasePlusHaute.length > 0 && resCarte.every((r) => r.chevauche <= 0),
  JSON.stringify(resCarte.filter((r) => r.chevauche > 0).map((r) => [r.largeur, r.k, r.chevauche])));
  noter('la ligne, six états × haut/bas [largeur, k, hauteurs]', JSON.stringify(resLigne.map((r) => [r.largeur, r.k, r.lignes.map((l) => l.hauteur)])));
  const fautes = resLigne.flatMap((r) => ['haut', 'bas'].flatMap((v, j) => {
    const six = r.lignes.slice(j * 6, j * 6 + 6);
    const hs = [...new Set(six.map((l) => l.hauteur))];
    const out = [];
    if (hs.length !== 1) out.push(`${r.largeur}/${r.k}/${v} : hauteurs ${hs.join(', ')}`);
    six.forEach((l, i) => {
      if (l.gabarits !== NB_GABARITS) out.push(`${r.largeur}/${r.k}/${v}/${i} : ${l.gabarits} gabarit(s)`);
      if (l.depasse === null || l.depasse > 1) out.push(`${r.largeur}/${r.k}/${v}/${i} : le texte lu dépasse de ${l.depasse}`);
      if (l.coupe !== false) out.push(`${r.largeur}/${r.k}/${v}/${i} : le texte lu est COUPÉ`);
    });
    return out;
  }));
  verifier('la ligne (en haut et en bas) : dans ses six états tant qu’une ligne n’est pas comptée — liste, relecture de « Mon entreprise », '
    + `en route, lecture, échec, OP027 — UNE seule hauteur, les ${NB_GABARITS} gabarits fixes, et le texte lu jamais plus bas que le plus haut d’entre eux ni coupé, texte `
    + `agrandi de ×1 à ×2, la ligne large de ${largeursLigne.join(', ')} points`, fautes.length === 0 && resLigne.length === largeursLigne.length * 5
    && resLigne.every((r) => r.lignes.length === 12), fautes.slice(0, 10).join(' | '));
  /* LA TÊTE DE LA CARTE QUAND AUCUNE LISTE NE SE MONTRE (banc de la
     relecture 4, N12) : un échec avant, puis le retour de « Mon entreprise »
     — un état que la démonstration n'atteint pas par un geste (sans liste,
     la carte n'a aucun bouton vers « Mon entreprise »). La vraie carte,
     rendue avec ses vrais états : « Mise à jour de la liste… » en tête pour
     la relecture qui suit « Mon entreprise », « Des changements partent »
     pour une écriture du devis — jamais l'une à la place de l'autre. */
  const tetes = await page.evaluate(async () => {
    const mod = window.__opusModule;
    const React = mod('node_modules/react/index.js');
    const client = mod('node_modules/react-dom/client.js');
    const PR = mod('src/components/PourRemettre.js');
    const D = mod('src/lib/devis.js');
    if (!React || !client || !PR || !D) return null;
    const out = {};
    for (const [nom, relecture] of [['retour', { devis: true, entreprise: true }], ['ecriture', { devis: true, entreprise: false }]]) {
      const hote = document.createElement('div');
      Object.assign(hote.style, { position: 'fixed', left: '0px', top: '0px', width: '393px', height: '1800px', zIndex: '99999', background: '#fff' });
      document.body.appendChild(hote);
      const racine = client.createRoot(hote);
      racine.render(React.createElement(PR.default, {
        etat: 'en_route', lue: null, relecture, enLecture: true, pasCompte: D.ceQueLaListeNeComptePas({ nbLignes: 1 }),
        avis: [], lignes: [], chiffrerPossible: true, onAgir: () => {}, onReessayer: () => {}, onFermer: () => {},
      }));
      await new Promise((ok) => { setTimeout(ok, 250); });
      const lisible = (e) => !e.closest('[aria-hidden="true"]');
      out[nom] = [...hote.querySelectorAll('*')].filter((e) => e.children.length === 0 && (e.textContent || '').trim() && lisible(e))
        .map((e) => e.textContent.trim()).filter((t) => /^(Des changements partent|Mise à jour de la liste…)/.test(t));
      racine.unmount();
      hote.remove();
    }
    return out;
  });
  noter('la tête de la carte sans liste, en route', JSON.stringify(tetes));
  verifier(`la carte sans liste à montrer : en tête, « ${MISE_A_JOUR_LIGNE} » pour la relecture qui suit « Mon entreprise », « Des changements `
    + 'partent » pour une écriture du devis — une seule phrase chaque fois, jamais l’une à la place de l’autre',
  !!tetes && JSON.stringify(tetes.retour) === JSON.stringify([MISE_A_JOUR_LIGNE]) && JSON.stringify(tetes.ecriture) === JSON.stringify([EN_ROUTE_LIGNE]),
  JSON.stringify(tetes));
});

const json = (x) => JSON.stringify(x);
/* RELIRE6-1 (relecture 7 de 2b-1, 08/11/2026) : LA CARTE D'UNE LIGNE EN
   ÉCHEC, QUITTÉE SANS RIEN CHANGER, RENVOIE LA MÊME ÉCRITURE — c'est
   « Réessayer » par une autre porte, et la place ne bouge pas plus. Avant la
   correction (la file ne marquait que `reessayer()`), l'écriture repartait
   sans la marque du renvoi : la place se rendait au départ puis se réservait
   au nouvel échec — 110 → 74 → 110 à 393, 128 → 74 → 128 à 320, la rangée
   touchée bougeant de 36 points (mesuré par la relecture et la
   contre-vérification). Sur une écriture qui NE REVIENT PAS
   (`__opusSuspendreEcritures`) : la ligne « Muret en blocs » passe en échec ;
   sa carte est rouverte, puis quittée SANS RIEN CHANGER — par « ‹ » ou par
   « Poste suivant » —, ou, en référence, « Réessayer » est touché sur sa
   rangée. À chaque image, la hauteur de la ligne du haut et la position de
   la rangée, l'ancrage du défilement ÉTEINT ; jusqu'au nouvel échec. */
const carteEnEchecSansChanger = async ({ largeur, porte, ouverte = 800 }) => {
  const RANGEE = 'button[aria-label^="Muret en blocs"]';
  const REESSAYER = 'Ligne non enregistrée. Réessayer';
  await page.setViewportSize({ width: largeur, height: 852 });
  await attendre(400);
  await allerAMesDevis();
  await ouvrirLeDevis('Muret de clôture');
  await ecouterLaListe(true);
  exiger(!!(await jusqua(async () => COMPTE.test(await libelleLigne()), 6000)), `à ${largeur}, ${porte} : tout est compté au départ`);
  const ordinaire = await ligneHaut().evaluate((e) => Math.round(e.getBoundingClientRect().height));
  await page.evaluate(() => { window.__opusSuspendreEcritures = true; window.__opusPlacePhase = 'provoquer'; });
  await toucher(page.locator(RANGEE).first());
  await attendre(500);
  const ancienne = await parLibelle('Quantité').inputValue();
  await viderEtTaper(parLibelle('Quantité'), ancienne === '3' ? '4' : '3');
  await toucher(parLibelle('Prix unitaire HT'));
  await fermerCarte();
  exiger(!!(await jusqua(async () => (await page.getByLabel(REESSAYER, { exact: true }).count()) >= 1, 2 * DELAI_ECRITURE + 5000)),
    `à ${largeur}, ${porte} : la ligne est en échec`);
  await attendre(500);
  const ancre = await sansAncrage();
  exiger(ancre.saisie === 'none', `à ${largeur}, ${porte} : l’ancrage du défilement de la saisie est éteint (${JSON.stringify(ancre)})`);
  await enregistrerLaPlace(RANGEE);
  await attendre(300);
  const avant = await page.evaluate(() => window.__opusEcritures);
  const reservee = await ligneHaut().evaluate((e) => Math.round(e.getBoundingClientRect().height));
  if (porte === 'reessayer') {
    await PHASE('reessayer');
    await toucher(parLibelle(REESSAYER));
  } else {
    await PHASE('carte-ouverte');
    await toucher(page.locator(RANGEE).first());
    await attendre(ouverte);
    await PHASE(`quitter-${porte}`);
    if (porte === 'suivant') {
      await toucher(parLibelle(SUIVANT));
      await attendre(600);
      await PHASE('carte-vierge-fermee');
      await fermerCarte();
    } else {
      await fermerCarte();
    }
  }
  await attendre(400);
  const parties = (await page.evaluate(() => window.__opusEcritures)) - avant;
  const reechec = await jusqua(async () => (await page.getByLabel(REESSAYER, { exact: true }).count()) >= 1, 2 * DELAI_ECRITURE + 5000);
  await PHASE('reechec');
  await attendre(800);
  const vu = await lireLaPlace();
  const images = vu.map((x) => [x[0], x[1], x[3], x[6]]);
  const changements = images.filter((x, i) => i > 0 && x[1] !== images[i - 1][1]).map((x) => `${images[images.indexOf(x) - 1][1]}→${x[1]} (${x[0]})`);
  /* La rangée, quand elle est à l'écran (une carte ouverte la couvre). */
  const positions = [...new Set(images.filter((x) => x[2] !== null && x[1] !== -1).map((x) => x[2]))];
  noter(`à ${largeur}, ${porte}`, `ordinaire ${ordinaire}, réservée ${reservee}, écritures parties ${parties}, de nouveau en échec ${!!reechec} ; `
    + `${images.length} image(s) [phase, haut, rangée, ms] : ${JSON.stringify(images)}`);
  verifier(`à ${largeur}, ${porte === 'reessayer' ? '« Réessayer » (la référence)' : `la carte quittée SANS RIEN CHANGER par ${porte === 'suivant' ? '« Poste suivant »' : '« ‹ »'}`} : `
    + `la même écriture repart (${parties}), échoue de nouveau — et la ligne du haut ne bouge pas, à la place réservée (${reservee} ≈ `
    + `${JUSTE_A_393[largeur]}), la rangée touchée non plus (changements : ${changements.join(', ') || 'aucun'})`,
  !!reechec && parties >= 1 && Math.abs(reservee - JUSTE_A_393[largeur]) <= 2 && changements.length === 0
    && images.every((x) => x[1] === reservee || x[1] === -1) && positions.length === 1,
  JSON.stringify(images));
  /* remettre */
  await page.evaluate(() => { window.__opusSuspendreEcritures = false; });
  if (await page.getByLabel(REESSAYER, { exact: true }).count()) await toucher(parLibelle(REESSAYER));
  await jusqua(async () => COMPTE.test(await libelleLigne()), DELAI_ECRITURE + 3000);
  await toucher(page.locator(RANGEE).first());
  await attendre(500);
  await viderEtTaper(parLibelle('Quantité'), ancienne);
  await toucher(parLibelle('Prix unitaire HT'));
  await fermerCarte();
  await jusqua(async () => COMPTE.test(await libelleLigne()), DELAI_ECRITURE + 3000);
  await attendre(600);
  await toucher(parLibelle('Revenir en arrière'));
  await jusqua(async () => !(await dansLaSaisie()), DELAI_ECRITURE + 3000);
};

await section('RELIRE6-S1 : une ligne en échec, sa carte ouverte puis fermée SANS RIEN CHANGER (« ‹ »), l’écriture ne revient toujours pas — la ligne « Pour le remettre » ne bouge pas, à 393 et 320 (relecture 7)', async () => {
  const tailleAvant = page.viewportSize();
  for (const largeur of [393, 320]) await carteEnEchecSansChanger({ largeur, porte: 'retour', ouverte: 1000 });
  await page.setViewportSize(tailleAvant);
  await attendre(400);
});

await section('CONTRA RELIRE6-1 : la carte d’une ligne en échec quittée sans rien changer (« ‹ », « Poste suivant »), et « Réessayer » en référence — la ligne ne bouge pas, à 393 et 320 (relecture 7)', async () => {
  const tailleAvant = page.viewportSize();
  for (const largeur of [393, 320]) {
    for (const porte of ['retour', 'suivant', 'reessayer']) await carteEnEchecSansChanger({ largeur, porte });
  }
  await page.setViewportSize(tailleAvant);
  await attendre(400);
});

/* RELIRE6-2 (relecture 7 de 2b-1) : LE RESTE D'UN REFUS PARTIEL DE L'EN-TÊTE
   (point 16 de la file) PART AVEC LA MARQUE DU RENVOI. Un devis tout près du
   plafond (90 000 000,00 € HT réduit de 50 %), les écritures ralenties à
   7 s (`__opusPauseEcritures`) : pendant l'envoi de l'objet « A », l'objet
   « B », la réduction RETIRÉE (le plafond la refusera), puis une petite
   ligne modifiée, qui attend DERRIÈRE l'en-tête. Le refus tient la réduction
   à part ; le reste (l'objet « B ») est remis EN FIN de file, après la
   ligne. Avant la correction : 74 → 110 au refus (le saut nommé), puis
   110 → 74 au départ du reste, 74 → 110 à son retour — la réduction n'avait
   jamais cessé d'être hors du compte (mesuré par la contre-vérification).
   Après : la place se réserve AU REFUS, et ne bouge plus. */
const refusPartielUneLigneDerriere = async (largeur) => {
  const OBJET = `Plafond ${largeur}`;
  await page.setViewportSize({ width: largeur, height: 852 });
  await attendre(400);
  const sansEnvoi = async () => jusqua(async () => !/enregistrement…|Enregistrement en cours/.test(await texteLu()), DELAI_ECRITURE + 3000);
  const nouveauPoste = async (libelle, designation, prix) => {
    await toucher(parLibelle(libelle));
    await taper(designation);
    await toucher(parLibelle('forfait'));
    await viderEtTaper(parLibelle('Quantité'), '1');
    await viderEtTaper(parLibelle('Prix unitaire HT'), prix);
    await toucher(parLibelle('TVA à 20 %'));
    await fermerCarte();
    await sansEnvoi();
    await attendre(PAUSE_DEMO + 400);
  };
  await allerAMesDevis();
  await toucher(bouton('Nouveau devis'));
  await page.getByText(BANDEAU).first().waitFor({ timeout: 8000 });
  await attendre(600);
  await viderEtTaper(parLibelle('Objet du devis'), OBJET);
  await toucher(page.getByLabel(/^Conditions : /).first());
  await viderEtTaper(parLibelle('Réduction, en pour cent'), '50');
  await toucher(parLibelle('Valable 30 jours'));
  await toucher(parLibelle('Enregistrer les conditions et revenir au devis'));
  await sansEnvoi();
  await nouveauPoste('Ajouter un premier poste chiffré', 'Gros œuvre', '90000000');
  await nouveauPoste('Ajouter un poste chiffré', 'Petit poste', '100');
  await ecouterLaListe(true);
  exiger(!!(await jusqua(async () => COMPTE.test(await libelleLigne()), 8000)), `à ${largeur} : tout est compté au départ`);
  const ordinaire = await ligneHaut().evaluate((e) => Math.round(e.getBoundingClientRect().height));
  const ancre = await sansAncrage();
  exiger(ancre.saisie === 'none', `à ${largeur} : l’ancrage du défilement de la saisie est éteint (${JSON.stringify(ancre)})`);
  await page.evaluate(() => { window.__opusPlacePhase = 'depart'; });
  await enregistrerLaPlace('button[aria-label^="Petit poste"]');
  await attendre(300);
  await page.evaluate(() => { window.__opusPauseEcritures = 7000; });
  const t0 = Date.now();
  await PHASE('W1-objet-A');
  await viderEtTaper(parLibelle('Objet du devis'), 'A');
  await toucher(parLibelle('Délai d’exécution'));
  await PHASE('objet-B');
  await viderEtTaper(parLibelle('Objet du devis'), 'B');
  await toucher(page.getByLabel(/^Conditions : /).first());
  await PHASE('reduction-retiree');
  await viderEtTaper(parLibelle('Réduction, en pour cent'), '');
  await toucher(parLibelle('Enregistrer les conditions et revenir au devis'));
  const tC = Date.now() - t0;
  await PHASE('ligne-derriere');
  await toucher(page.locator('button[aria-label^="Petit poste"]').first());
  await attendre(400);
  await viderEtTaper(parLibelle('Quantité'), '2');
  await toucher(parLibelle('Prix unitaire HT'));
  await fermerCarte();
  const tD = Date.now() - t0;
  await PHASE('attente');
  /* FINI quand plus rien n'est en route (la ligne du haut ne dit plus « Des
     changements partent ») et que le refus du plafond est dit : le reste est
     revenu, et le refus tenu re-posé. */
  const auRepos = async () => (await texte()).includes('dépasserait') && !(await libelleLigne()).includes(EN_ROUTE_LIGNE);
  const fini = await jusqua(auRepos, 45000, 300);
  await attendre(1500);
  const vu = await lireLaPlace();
  await page.evaluate(() => { window.__opusPauseEcritures = null; });
  const images = vu.map((x) => [x[0], x[1], x[3], x[6]]);
  const suite = images.filter((x, i) => i === 0 || x[1] !== images[i - 1][1]).map((x) => x[1]);
  const changements = images.filter((x, i) => i > 0 && x[1] !== images[i - 1][1]).map((x) => `${images[images.indexOf(x) - 1][1]}→${x[1]} (${x[0]}, ${x[3]} ms)`);
  const reservee = suite.length ? suite[suite.length - 1] : null;
  const t = await texte();
  /* L'objet « B » et la réduction retirée PENDANT l'envoi de « A » (7 s) :
     ils partent ENSEMBLE, et le plafond refuse la réduction ; la ligne
     modifiée AVANT que cet envoi-là revienne (14 s) : elle attend derrière
     l'en-tête au moment du refus. */
  noter(`à ${largeur}`, `ordinaire ${ordinaire} ; gestes finis à ${tC} ms (< 7 000) et ${tD} ms (< 14 000) ; changements de la ligne du haut : `
    + `${changements.join(' ; ') || 'aucun'} ; ce que dit l’écran : ${(t.match(/[^\n]*réduction[^\n]*/gi) || []).slice(0, 2).join(' | ').slice(0, 240)}`);
  verifier(`à ${largeur}, le refus PARTIEL de l’en-tête par le plafond, une ligne en attente DERRIÈRE lui : la place se réserve AU REFUS `
    + `(${ordinaire} → ${reservee} ≈ ${JUSTE_A_393[largeur]}, le saut nommé), puis ne bouge plus — ni quand la ligne revient et que le reste `
    + `part, ni à son retour (suite des hauteurs : ${suite.join(' → ')})`,
  !!fini && tC < 7000 && tD < 14000 && json(suite) === json([ordinaire, reservee]) && Math.abs(reservee - JUSTE_A_393[largeur]) <= 2
    && t.includes('dépasserait'),
  JSON.stringify(images));
  /* …PUIS UN AUTRE CHAMP DE L'EN-TÊTE CHANGÉ pendant que la réduction refusée
     est TENUE (relecture 7, « corriger ») : l'objet part seul, la réduction
     reste hors du compte quoi qu'il arrive — la file marque cette écriture
     comme un renvoi. Avant : 110 → 74 → 110 le temps de l'envoi de l'objet. */
  await enregistrerLaPlace('button[aria-label^="Petit poste"]');
  await attendre(300);
  const e0 = await page.evaluate(() => window.__opusEcritures);
  await PHASE('objet-C');
  await viderEtTaper(parLibelle('Objet du devis'), 'C');
  await parLibelle('Objet du devis').evaluate((e) => e.blur());
  const reposC = await jusqua(async () => (await page.evaluate(() => window.__opusEcritures)) - e0 >= 1 && await auRepos(), DELAI_ECRITURE + 3000);
  await attendre(800);
  const vuC = await lireLaPlace();
  const partiesC = (await page.evaluate(() => window.__opusEcritures)) - e0;
  const hautsC = [...new Set(vuC.map((x) => x[1]).filter((h) => h !== -1))];
  verifier(`à ${largeur}, …puis l’OBJET changé pendant que la réduction refusée est tenue : l’objet part (${partiesC} écriture), la réduction `
    + `reste refusée — et la ligne du haut ne bouge pas (${hautsC.join(', ')})`,
  !!reposC && partiesC >= 1 && hautsC.length === 1 && Math.abs(hautsC[0] - JUSTE_A_393[largeur]) <= 2,
  JSON.stringify(vuC.map((x) => [x[0], x[1], x[6]])));
  /* Ménage : le brouillon d'essai s'en va. */
  await toucher(bouton('Supprimer ce brouillon'));
  await toucher(bouton('Confirmer la suppression de ce brouillon'));
  await jusqua(async () => !(await dansLaSaisie()), 8000);
  exiger(!(await dansLaSaisie()) && !(await texte()).includes(OBJET), `à ${largeur} : le brouillon d’essai est supprimé`);
};
await section('CONTRA2 RELIRE6-2 : le refus partiel de l’en-tête par le plafond, une ligne en attente derrière lui — la ligne « Pour le remettre » se réserve au refus et ne bouge plus, à 393 et 320 (relecture 7)', async () => {
  const tailleAvant = page.viewportSize();
  for (const largeur of [393, 320]) await refusPartielUneLigneDerriere(largeur);
  await page.setViewportSize(tailleAvant);
  await attendre(400);
});

/* ======================================================================== */
/*  2b-4 — LE PRIX DU DEVIS LUI-MÊME, ET LES AVIS (cahier 2b-4, §5.5)        */
/* ======================================================================== */
/* POURQUOI ICI, APRÈS TOUTES LES AUTRES SECTIONS DU COMPTE PRO (§5.5 point
   12, critique ÉCRAN-21) : celles qui CHANGENT la fiche de démonstration —
   la date de l'attestation, le régime de TVA, les tarifs — vivent en
   dernier, et rendent la fiche à l'identique (comparée à la fin). Une
   franchise laissée rendrait incohérentes les lignes à 20 % des quatre
   brouillons ; des frais de déplacement laissés éteindraient le point
   `frais_deplacement` et feraient naître un avis sur « Muret » (la section
   2b-1 exige « aucun avis »). Les sections qui suivent celles-ci quittent ce
   compte (« Un particulier n'a pas « Mes devis » », puis une autre
   entreprise).
     - le bloc « Le devis lui-même : gratuit ou payant ? » de « Conditions »,
       sur « Rénovation salle de bains » : le point de la liste et son bouton
       (la carte s'ouvre SUR le bloc), le bloc EN DERNIER, rien de choisi, la
       phrase des tarifs, « Gratuit », « Payant », un « 0 » refusé SANS
       écriture, « Payant » vidé SANS faute — et, à 393 puis à 320, le titre
       et les deux pastilles qui ne bougent pas d'un pixel dans le contenu
       (seuls ce qui est DESSOUS descend) ; « Corriger » de la garde, qui
       rouvre la carte SUR le bloc ; « Payant » 30,00 € (le point s'éteint,
       le résumé de la rangée, la carte rouverte) ; la pastille retouchée
       qui n'écrit rien ; « Payant » vidé, la carte fermée : aucune bande,
       aucune faute, le point revient (points 1 à 7) ;
     - « Mon entreprise » → « Vos tarifs » → « Mes devis sont gratuits » :
       la phrase, et « Payant » qui n'écrit RIEN ; puis un prix de devis
       payant : « Payant » le reprend, l'écrit, l'annonce (point 8) ;
     - les avis de 2b-4 : l'attestation qui arrive à sa fin (la fermeture de
       « Mon entreprise » relit les assurances ; « Non » à la décennale la
       tait), le franchisé au-delà du plafond (muet tant qu'une ligne porte
       un taux, puis les deux phrases, sans « HT »), le gratuit avec des
       frais de déplacement, le payant face à des tarifs affichés gratuits
       (point 12) ;
     - la fiche rendue à l'identique, et aucun brouillon laissé (13).
   CE QUI EST POSÉ PAR L'API, ET LE DIT : la date de fin de l'attestation
   (`api.enregistrerAssurance`, la fonction que la fiche appelle — le
   calendrier n'est pas ce qu'on mesure ici), comme en 2b-3. Le régime et
   les tarifs passent par l'écran de « Mon entreprise ». */
const BROUILLONS_AVANT_2B4 = { liste: null };
const FICHE_AVANT_2B4 = { fiche: null };
/** La fiche de démonstration, LUE par la porte de l'application. */
const ficheDemo2b4 = () => page.evaluate(async () => {
  const f = await window.__opusModule('src/lib/api.js').monEmetteur();
  return JSON.parse(JSON.stringify(f));
});
/** Le prix du devis lui-même rangé dans la base de démonstration, pour le devis d'objet `objet`. */
const coutEnBase = (objet) => page.evaluate(async (o) => {
  const api = window.__opusModule('src/lib/api.js');
  const l = await api.mesDevis();
  const dv = (l.devis || []).find((x) => x.objet === o);
  if (!dv) return 'introuvable';
  const r = await api.unDevis(dv.id);
  return r.devis.coutDevisCentimes === undefined ? 'absent' : r.devis.coutDevisCentimes;
}, objet);
/** Les places, DANS LE CONTENU qui défile (le défilement retiré), du bloc et
 *  de ses voisins : un geste qui déplacerait le titre ou les pastilles se
 *  verrait ici, quel que soit le défilement. `null` pour ce qui n'est pas là. */
const placesDuBloc = () => page.evaluate(({ titre, aide, gratuit, payant, champ }) => {
  const plat = (x) => (x || '').replace(/\s+/g, ' ').trim();
  const yContenu = (e) => {
    if (!e) return null;
    let d = e.parentElement;
    while (d && !/(auto|scroll)/.test(getComputedStyle(d).overflowY)) d = d.parentElement;
    const r = e.getBoundingClientRect();
    return d ? Math.round((r.top - d.getBoundingClientRect().top + d.scrollTop) * 10) / 10 : null;
  };
  const titres = [...document.querySelectorAll('[role="heading"]')].filter((x) => !x.closest('[aria-hidden="true"]'));
  const tT = titres.find((x) => plat(x.innerText) === titre) || null;
  const tR = titres.find((x) => plat(x.innerText) === 'Retenue de garantie') || null;
  const feuilles = [...document.querySelectorAll('div, span')].filter((x) => x.children.length === 0 && !x.closest('[aria-hidden="true"]'));
  const a = feuilles.filter((x) => plat(x.innerText) === plat(aide));
  const pg = document.querySelector(`[role="button"][aria-label="${gratuit}"]`);
  const pp = document.querySelector(`[role="button"][aria-label="${payant}"]`);
  const ch = document.querySelector(`[aria-label="${champ}"]`);
  const boite = (e) => (e ? (() => { const b = e.getBoundingClientRect(); return { l: Math.round(b.width), h: Math.round(b.height), y: Math.round(b.y) }; })() : null);
  return {
    titre: yContenu(tT), retenue: yContenu(tR), aide: a.length === 1 ? yContenu(a[0]) : null, aides: a.length,
    gratuit: yContenu(pg), payant: yContenu(pp), champ: yContenu(ch),
    selGratuit: pg ? pg.getAttribute('aria-selected') : null, selPayant: pp ? pp.getAttribute('aria-selected') : null,
    bGratuit: boite(pg), bPayant: boite(pp), bTitre: boite(tT), fenetre: window.innerHeight,
    dernierTitre: titres.length ? plat(titres[titres.length - 1].innerText) : null,
  };
}, { titre: TITRE_COUT_2B4, aide: AIDE_COUT_2B4, gratuit: GRATUIT_2B4, payant: PAYANT_2B4, champ: CHAMP_COUT_2B4 });
/** Amener au milieu de l'écran le texte (une FEUILLE, hors gabarits cachés)
 *  qui commence par `debut` — pour qu'une capture montre ce qu'elle nomme :
 *  un avis vit en bas de la liste, sous les points. */
const amenerAuTexte = (debut) => page.evaluate((d) => {
  const plat = (x) => (x || '').replace(/\s+/g, ' ').trim();
  const e = [...document.querySelectorAll('div, span')].find((x) => x.children.length === 0
    && plat(x.innerText).startsWith(plat(d)) && !x.closest('[aria-hidden="true"]'));
  if (e) e.scrollIntoView({ block: 'center' });
  return !!e;
}, debut).then(async (v) => { await attendre(300); return v; });
const pastilleCout = (nom) => page.locator(`[role="button"][aria-label="${nom}"]`).first();
const champCout = () => page.getByLabel(CHAMP_COUT_2B4, { exact: true }).first();
const RETOUR_CONDITIONS_DEVIS = 'Enregistrer les conditions et revenir au devis';
const fermerConditionsDevis = async () => {
  await toucher(parLibelle(RETOUR_CONDITIONS_DEVIS));
  await ecrituresEnRepos();
  await attendre(PAUSE_DEMO + 400);
};
const ouvrirConditionsDuDevis = async () => {
  await toucher(page.getByLabel(/^Conditions : /).first());
  await page.getByText(TITRE_COUT_2B4, { exact: true }).first().waitFor({ timeout: 6000 });
  await attendre(500);
};
/** Quitter la saisie par la flèche, et attendre d'en être sorti. */
const quitterLaSaisie = async () => {
  await toucher(parLibelle('Revenir en arrière'));
  await jusqua(async () => !(await dansLaSaisie()), DELAI_ECRITURE + 3000);
};
/** « Mon entreprise », depuis le profil, en ÉDITION ; `geste` y fait ce qu'il faut, puis « Enregistrer », puis on ferme. */
const dansMonEntreprise = async (geste) => {
  await toucher(page.getByRole('tab', { name: 'Profil' }));
  await attendre(900);
  await toucher(parLibelle('Mon entreprise : identité et informations de devis'));
  await parLibelle('Fermer « Mon entreprise »').waitFor({ timeout: 6000 });
  await toucher(bouton(/^(Compléter|Modifier) mes informations de devis$/));
  await attendre(600);
  await geste();
  await toucher(bouton('Enregistrer mes informations de devis'));
  await jusqua(async () => (await bouton(/^(Compléter|Modifier) mes informations de devis$/).count()) > 0, 6000);
  verifier('…« Mon entreprise » : enregistré (la fiche revient en lecture)', (await bouton(/^(Compléter|Modifier) mes informations de devis$/).count()) > 0,
    (await texteLu()).slice(0, 300));
  await toucher(parLibelle('Fermer « Mon entreprise »'));
  await jusqua(async () => (await parLibelle('Fermer « Mon entreprise »').count()) === 0, 4000);
  await attendre(600);
};
const interrupteur = (re) => page.getByRole('switch', { name: re }).first();
const allume = async (re, voulu) => {
  const s = interrupteur(re);
  await s.scrollIntoViewIfNeeded();
  if (((await s.getAttribute('aria-checked')) === 'true') !== voulu) await toucher(s);
  await attendre(300);
};
/** La date du jour du TÉLÉPHONE (le navigateur), décalée de `n` jours : `{ iso, fr }`. */
const jourDuNavigateur = (n) => page.evaluate((k) => {
  const d = new Date();
  d.setDate(d.getDate() + k);
  const p = (x) => String(x).padStart(2, '0');
  return { iso: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`, fr: `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}` };
}, n);

await section('2b-4 : le compte des brouillons et la fiche de démonstration AVANT les sections 2b-4 (§5.5, 12 d et 13)', async () => {
  BROUILLONS_AVANT_2B4.liste = await brouillonsDeMesDevis();
  FICHE_AVANT_2B4.fiche = await ficheDemo2b4();
  noter('les brouillons avant les sections 2b-4', JSON.stringify(BROUILLONS_AVANT_2B4.liste));
  verifier(`des brouillons à compter (${BROUILLONS_AVANT_2B4.liste.length}), et la fiche lue`,
    BROUILLONS_AVANT_2B4.liste.length >= 4 && !!FICHE_AVANT_2B4.fiche && !!FICHE_AVANT_2B4.fiche.emetteur);
});

await section('2b-4 : « Conditions » — le prix du devis lui-même : le point et son bouton, le bloc EN DERNIER, rien de choisi, rien sous le doigt ne bouge (393 et 320), « 0 » refusé sans écriture, « Corriger », « Payant » 30 €, la pastille retouchée, « Payant » vidé sans faute (§5.5, 1 à 7)', async () => {
  const tailleAvant = page.viewportSize();
  await page.setViewportSize({ width: 393, height: 852 });
  await attendre(400);
  await allerAMesDevis();
  await ouvrirLeDevis('Rénovation salle de bains');
  exiger((await coutEnBase('Rénovation salle de bains')) === null, '« Rénovation » ne dit rien du prix du devis lui-même (null ÉCRIT, T13)');
  /* LE RÉSUMÉ DE LA RANGÉE (T15) : ce qui manque en tête — et le prix du
     devis lui-même en DERNIER de ce qui manque, juste après « Validité à
     choisir » QUAND elle manque. Joué seul, « Rénovation » n'a pas de
     validité ; au passage complet, les sections du lot 2a lui en ont donné
     une (mesuré : « Conditions : Devis lui-même : … à choisir · Valable 30
     jours · … ») — les deux états se jugent par la même règle. */
  const resume0 = net(await page.getByLabel(/^Conditions : /).first().getAttribute('aria-label'));
  const tete0 = 'Conditions : ';
  const iManque0 = resume0.indexOf(RESUME_MANQUE_2B4);
  const avantManque0 = iManque0 >= 0 ? resume0.slice(tete0.length, iManque0) : null;
  verifier(`le résumé de « Conditions » dit « ${RESUME_MANQUE_2B4} », EN TÊTE avec ce qui manque, en dernier de ce qui manque — juste `
    + `après « Validité à choisir » quand elle manque (« ${resume0} »)`,
  resume0.startsWith(tete0) && iManque0 >= tete0.length && resume0.split(RESUME_MANQUE_2B4).length === 2
    && /^(?:[^·]* à choisir · )*$/.test(avantManque0)
    && !/à choisir/.test(resume0.slice(iManque0 + RESUME_MANQUE_2B4.length))
    && (!resume0.includes('Validité à choisir') || avantManque0.endsWith('Validité à choisir · ')));
  /* LE POINT, ET SON BOUTON (point 7). */
  await ouvrirLaListe();
  const tL = await texteLu();
  const iP = tL.indexOf(POINT_COUT_2B4);
  verifier('la liste : « Dites si le devis lui-même est gratuit ou payant… », ENTIÈRE, « Par prudence », et son bouton « Choisir : devis gratuit ou payant »',
    iP >= 0 && tL.slice(Math.max(0, iP - 40), iP).includes('Par prudence')
    && (await page.getByRole('button', { name: BOUTON_COUT_2B4, exact: true }).count()) === 1, tL.slice(Math.max(0, iP - 60), iP + 60));
  await jugerLaCarte('la liste de « Rénovation »');
  await amenerAuTexte(POINT_COUT_2B4.slice(0, 50));
  await capture('2b4-point-liste');
  await toucher(bouton(BOUTON_COUT_2B4));
  await page.getByText(TITRE_COUT_2B4, { exact: true }).first().waitFor({ timeout: 6000 });
  await attendre(600);
  const tb = await boiteDuTexte(TITRE_COUT_2B4);
  verifier(`« ${BOUTON_COUT_2B4} » ouvre « Conditions » SUR le bloc (titre à y = ${tb && Math.round(tb.y)}, fenêtre ${tb && tb.fenetre}), et son retour dit « ‹ Liste »`,
    !!tb && tb.y >= 0 && tb.bas <= tb.fenetre && (await parLibelle(RETOUR_LISTE_CONDITIONS).count()) === 1);
  /* LE BLOC (point 1) : le DERNIER titre, sous la retenue ; rien de choisi ;
     la phrase des tarifs (ceux de la démonstration ne sont pas déclarés) ;
     l'aide, une fois ; pas de champ. */
  const p0 = await placesDuBloc();
  verifier(`le bloc est le DERNIER de la carte (« ${p0.dernierTitre} »), sous « Retenue de garantie » (${p0.retenue} < ${p0.titre}), son aide une fois dessous`,
    p0.dernierTitre === TITRE_COUT_2B4 && p0.retenue !== null && p0.titre > p0.retenue && p0.aides === 1 && p0.aide > p0.payant,
    JSON.stringify(p0));
  verifier(`deux pastilles, RIEN de choisi, de 44 points au moins (${JSON.stringify([p0.bGratuit, p0.bPayant])}), et pas de champ`,
    p0.selGratuit === 'false' && p0.selPayant === 'false' && !!p0.bGratuit && !!p0.bPayant
    && Math.min(p0.bGratuit.l, p0.bGratuit.h, p0.bPayant.l, p0.bPayant.h) >= TOUCHE - 0.5 && p0.champ === null);
  verifier(`la phrase des tarifs : « ${PROPOSITION_RIEN_2B4} »`, (await texteLu()).includes(PROPOSITION_RIEN_2B4));
  await capture('2b4-bloc-rien');
  /* RIEN SOUS LE DOIGT NE BOUGE (T17, point 2), à 393 puis à 320 : le titre,
     les pastilles et « Retenue de garantie » gardent leur place DANS LE
     CONTENU ; seul ce qui est dessous (l'aide, le récapitulatif) descend. */
  for (const largeur of [393, 320]) {
    await page.setViewportSize({ width: largeur, height: 852 });
    await attendre(500);
    const e0 = await ecrituresDemo();
    const a = await placesDuBloc();
    await toucher(pastilleCout(GRATUIT_2B4));
    await attendre(PAUSE_DEMO + 400);
    const b = await placesDuBloc();
    const e1 = await ecrituresDemo();
    if (largeur === 393) await capture('2b4-bloc-gratuit');
    await toucher(pastilleCout(PAYANT_2B4));
    await attendre(PAUSE_DEMO + 400);
    const c = await placesDuBloc();
    const e2 = await ecrituresDemo();
    verifier(`${largeur} : « Payant » sans prix proposé : le champ s’ouvre VIDE, et c’est « rien de dit » (${await coutEnBase('Rénovation salle de bains')})`,
      c.champ !== null && (await champCout().inputValue()) === '' && (await coutEnBase('Rénovation salle de bains')) === null);
    if (largeur === 393) await capture('2b4-bloc-payant-vide');
    /* « 0 » TAPÉ (point 4) : la phrase, AUCUNE écriture. */
    await viderEtTaper(champCout(), '0');
    await champCout().evaluate((x) => x.blur());
    await attendre(PAUSE_DEMO + 400);
    const d = await placesDuBloc();
    const e3 = await ecrituresDemo();
    const tZ = await texteLu();
    verifier(`${largeur} : « 0 » tapé — « ${ZERO_TAPE_2B4} », et AUCUNE écriture (${e3 - e2})`, tZ.includes(ZERO_TAPE_2B4) && e3 === e2);
    if (largeur === 393) await capture('2b4-bloc-zero');
    const memes = (k) => [a, b, c, d].every((x) => x[k] !== null && x[k] === a[k]);
    verifier(`${largeur} : le titre (${a.titre}), « Gratuit » (${a.gratuit}), « Payant » (${a.payant}) et « Retenue de garantie » (${a.retenue}) NE BOUGENT PAS `
      + `— rien, « Gratuit », « Payant », la faute ; l’aide, dessous, descend quand le champ naît (${b.aide} → ${c.aide})`,
    memes('titre') && memes('gratuit') && memes('payant') && memes('retenue') && c.aide > b.aide,
    JSON.stringify([a, b, c, d].map((x) => [x.titre, x.gratuit, x.payant, x.retenue, x.aide, x.champ])));
    verifier(`${largeur} : « Gratuit » a écrit UNE fois (${e1 - e0}), « Payant » a choisi et rendu le vide (${e2 - e1} écriture ; 0 si rien n’avait changé)`,
      e1 - e0 <= 1 && e2 - e1 <= 1 && b.selGratuit === 'true' && c.selPayant === 'true' && c.selGratuit === 'false');
    noter(`${largeur} : les pastilles, à l’écran`, JSON.stringify([d.bGratuit, d.bPayant]));
    /* « Payant » VIDÉ (point 5) : la faute s'en va, rien ne part. */
    await viderEtTaper(champCout(), '');
    await champCout().evaluate((x) => x.blur());
    await attendre(PAUSE_DEMO + 400);
    verifier(`${largeur} : « Payant » vidé — la faute s’en va, sans en mettre une autre ni rien écrire`,
      !(await texteLu()).includes(ZERO_TAPE_2B4) && (await ecrituresDemo()) === e3);
  }
  await page.setViewportSize({ width: 393, height: 852 });
  await attendre(400);
  /* « CORRIGER » (critique ÉCRAN-18) : un « 0 » refusé, la carte fermée, la
     barre du bas — la garde NOMME « Prix du devis lui-même », et « Corriger »
     rouvre la carte SUR le bloc, avec « ‹ Devis » (on vient de la garde). */
  await viderEtTaper(champCout(), '0');
  await champCout().evaluate((x) => x.blur());
  await attendre(400);
  await toucher(parLibelle(RETOUR_LISTE_CONDITIONS));
  await jusqua(enCarte, 4000);
  await fermerLaListe();
  verifier('…la rangée « Conditions » dit la faute', (await texteLu()).includes('Une condition n’est pas enregistrée'));
  await toucher(page.getByRole('tab', { name: 'Accueil' }));
  const bande = await jusqua(async () => (await texteLu()).includes('« Prix du devis lui-même » : ce que vous avez écrit n’est pas enregistré.'), DELAI_ECRITURE + 3000);
  verifier('la barre du bas : la garde NOMME « Prix du devis lui-même », et l’écran ne part pas', !!bande && await dansLaSaisie());
  await capture('2b4-garde-prix');
  await toucher(bouton('Corriger'));
  await page.getByText(TITRE_COUT_2B4, { exact: true }).first().waitFor({ timeout: 6000 });
  await attendre(600);
  const tc = await boiteDuTexte(TITRE_COUT_2B4);
  verifier(`« Corriger » rouvre « Conditions » SUR le bloc (titre à y = ${tc && Math.round(tc.y)}), « Payant » et le « 0 » refusé encore là, retour « ‹ Devis »`,
    !!tc && tc.y >= 0 && tc.bas <= tc.fenetre && (await placesDuBloc()).selPayant === 'true' && (await champCout().inputValue()) === '0'
    && (await parLibelle(RETOUR_CONDITIONS_DEVIS).count()) === 1);
  /* « PAYANT » 30 € (point 3) : il s'écrit, le point s'éteint, le résumé le
     dit, la carte rouverte le montre. */
  const e4 = await ecrituresDemo();
  await viderEtTaper(champCout(), '30');
  await champCout().evaluate((x) => x.blur());
  await attendre(PAUSE_DEMO + 400);
  verifier(`« 30 » : une écriture (${(await ecrituresDemo()) - e4}), et la base dit 3 000 centimes (${await coutEnBase('Rénovation salle de bains')})`,
    (await ecrituresDemo()) - e4 === 1 && (await coutEnBase('Rénovation salle de bains')) === 3000);
  await fermerConditionsDevis();
  const resume1 = net(await page.getByLabel(/^Conditions : /).first().getAttribute('aria-label'));
  verifier(`le résumé de la rangée finit par « Devis lui-même payant 30,00 € » (« ${resume1} »)`,
    /Devis lui-même payant 30,00 €\. Ouvrir$/.test(resume1) && !resume1.includes(RESUME_MANQUE_2B4));
  await ouvrirLaListe();
  verifier('…le point « Dites si le devis lui-même… » S’ÉTEINT', !(await texteLu()).includes(POINT_COUT_2B4));
  /* L'avis du devis payant (Mme Martin, sans réponse « à quel titre » ou à
     titre privé : il parle dans les deux cas). */
  const tAvisPayant = await texteLu();
  verifier('…et l’avis du devis payant se lit sous « À vérifier » — sans la phrase de prudence d’une association (D3)',
    tAvisPayant.includes(AVIS_PAYANT_2B4) && !tAvisPayant.includes(PRUDENCE_PAYANT_2B4));
  await amenerAuTexte(AVIS_PAYANT_2B4.slice(0, 60));
  await capture('2b4-liste-avis-payant');
  await fermerLaListe();
  await ouvrirConditionsDuDevis();
  const p1 = await placesDuBloc();
  /* Le champ se remplit par `centimesEnSaisie` : « 30 » pour 3 000
     centimes, « 30,50 » pour 3 050 — la forme de TOUS les montants remis
     dans un champ du devis (le croquis du cahier, §3.6, écrivait
     « 30,00 » : c'est le code qui fait foi). */
  verifier(`rouverte : « Payant » choisi, et le champ dit « 30 » (« ${await champCout().inputValue()} »)`,
    p1.selPayant === 'true' && p1.selGratuit === 'false' && net(await champCout().inputValue()) === '30');
  /* LA PASTILLE RETOUCHÉE (point 6, ÉCRAN-4) : rien ne s'écrit, le prix reste. */
  const e5 = await ecrituresDemo();
  await toucher(pastilleCout(PAYANT_2B4));
  await attendre(PAUSE_DEMO + 400);
  /* La valeur se lit AVANT le libellé, sous garde : si la pastille retouchée
     a vidé le choix, le champ n'est plus monté, et `inputValue` attendait
     30 s puis levait — la section mourait sans dire ce qu'elle voyait (le
     sabotage S34 du banc). */
  const champRetouche = (await champCout().count()) ? net(await champCout().inputValue()) : '(champ disparu)';
  const e5bis = (await ecrituresDemo()) - e5;
  const baseRetouche = await coutEnBase('Rénovation salle de bains');
  verifier(`« Payant » retouché : AUCUNE écriture (${e5bis}), le prix reste (« ${champRetouche} », base ${baseRetouche})`,
    e5bis === 0 && champRetouche === '30' && baseRetouche === 3000
    && (await placesDuBloc()).selPayant === 'true');
  await capture('2b4-bloc-payant-30');
  /* « PAYANT » VIDÉ, LA CARTE FERMÉE (point 5, ÉCRAN-1) : rien de dit, sans
     faute — aucune bande, aucun « Une condition n'est pas enregistrée » ; le
     point revient, et l'écran part sans garde. */
  await viderEtTaper(champCout(), '');
  await champCout().evaluate((x) => x.blur());
  await fermerConditionsDevis();
  const tV = await texteLu();
  verifier(`« Payant » vidé, la carte fermée : la base dit « rien » (${await coutEnBase('Rénovation salle de bains')}), et aucune faute (« Une condition n’est pas enregistrée », « Un champ du devis n’est pas enregistré »)`,
    (await coutEnBase('Rénovation salle de bains')) === null && !tV.includes('Une condition n’est pas enregistrée')
    && !tV.includes('Un champ du devis n’est pas enregistré') && !tV.includes('ce que vous avez écrit n’est pas enregistré'));
  await ouvrirLaListe();
  verifier('…le point revient', (await texteLu()).includes(POINT_COUT_2B4));
  await fermerLaListe();
  await toucher(page.getByRole('tab', { name: 'Accueil' }));
  await jusqua(async () => !(await dansLaSaisie()), DELAI_ECRITURE + 3000);
  verifier('…et l’écran part SANS bande de garde', !(await dansLaSaisie()) && !(await texteLu()).includes('ce que vous avez écrit n’est pas enregistré'));
  await page.setViewportSize(tailleAvant);
  await attendre(400);
});

await section('2b-4 : « Mon entreprise » → « Mes devis sont gratuits » : la phrase, « Payant » qui n’écrit RIEN ; puis un prix de devis payant : « Payant » le reprend, l’écrit, l’annonce (§5.5, 8)', async () => {
  await dansMonEntreprise(async () => { await allume(/^Mes devis sont gratuits/, true); });
  await allerAMesDevis();
  await ouvrirLeDevis('Rénovation salle de bains');
  await ouvrirConditionsDuDevis();
  verifier(`la phrase : « ${PROPOSITION_GRATUITE_2B4} », et rien de choisi à la place de l’artisan`,
    (await texteLu()).includes(PROPOSITION_GRATUITE_2B4) && (await placesDuBloc()).selGratuit === 'false');
  const e0 = await ecrituresDemo();
  await toucher(pastilleCout(PAYANT_2B4));
  await attendre(PAUSE_DEMO + 400);
  verifier(`des tarifs « gratuits » : « Payant » ouvre le champ VIDE, n’écrit RIEN (${(await ecrituresDemo()) - e0}), et rien n’est « gratuit » en base (${await coutEnBase('Rénovation salle de bains')})`,
    (await champCout().inputValue()) === '' && (await ecrituresDemo()) === e0 && (await coutEnBase('Rénovation salle de bains')) === null);
  await capture('2b4-tarifs-gratuits-payant-vide');
  await fermerConditionsDevis();
  await quitterLaSaisie();
  await dansMonEntreprise(async () => {
    await allume(/^Mes devis sont gratuits/, false);
    await viderEtTaper(parLibelle('Prix du devis, en euros toutes taxes comprises'), '30');
  });
  await allerAMesDevis();
  await ouvrirLeDevis('Rénovation salle de bains');
  await ouvrirConditionsDuDevis();
  verifier(`la phrase : « ${PROPOSITION_30_2B4} »`, (await texteLu()).includes(PROPOSITION_30_2B4));
  await capture('2b4-tarifs-30');
  await oublierAnnonces();
  const e1 = await ecrituresDemo();
  await toucher(pastilleCout(PAYANT_2B4));
  await attendre(PAUSE_DEMO + 400);
  verifier(`« Payant » REPREND le prix des tarifs : le champ dit « 30 », une écriture (${(await ecrituresDemo()) - e1}), 3 000 en base, et l’annonce « ${ANNONCE_30_2B4} » (${JSON.stringify(await annonces())})`,
    net(await champCout().inputValue()) === '30' && (await ecrituresDemo()) - e1 === 1 && (await coutEnBase('Rénovation salle de bains')) === 3000
    && (await annonces()).includes(ANNONCE_30_2B4));
  await capture('2b4-bloc-payant-prerempli');
  await fermerConditionsDevis();
  await quitterLaSaisie();
});

await section('2b-4 : le gratuit avec des frais de déplacement, puis le payant face à des tarifs AFFICHÉS « gratuits » (§5.5, 12 c)', async () => {
  await dansMonEntreprise(async () => {
    await viderEtTaper(parLibelle('Frais de déplacement, en euros toutes taxes comprises'), '35');
  });
  await allerAMesDevis();
  await ouvrirLeDevis('Rénovation salle de bains');
  await ouvrirConditionsDuDevis();
  await toucher(pastilleCout(GRATUIT_2B4));
  await fermerConditionsDevis();
  await ouvrirLaListe();
  const tG = await texteLu();
  verifier('« Gratuit » et des frais de déplacement déclarés : l’avis, ENTIER, sous « À vérifier »',
    tG.includes(AVIS_GRATUIT_DEPLACEMENT_2B4) && tG.indexOf(AVIS_GRATUIT_DEPLACEMENT_2B4) > tG.indexOf('À vérifier'));
  await amenerAuTexte(AVIS_GRATUIT_DEPLACEMENT_2B4.slice(0, 60));
  await capture('2b4-avis-gratuit-deplacement');
  await fermerLaListe();
  await quitterLaSaisie();
  await dansMonEntreprise(async () => {
    await allume(/^Mes devis sont gratuits/, true);
    await allume(/^Afficher mes tarifs sur ma fiche/, true);
  });
  await allerAMesDevis();
  await ouvrirLeDevis('Rénovation salle de bains');
  await ouvrirConditionsDuDevis();
  await toucher(pastilleCout(PAYANT_2B4));
  await viderEtTaper(champCout(), '30');
  await champCout().evaluate((x) => x.blur());
  await fermerConditionsDevis();
  await ouvrirLaListe();
  const tA = await texteLu();
  verifier('« Payant » 30 € et des tarifs AFFICHÉS qui disent « gratuit » : l’avis, ENTIER, sous « À vérifier » — et plus celui du gratuit',
    tA.includes(AVIS_TARIFS_GRATUITS_2B4) && tA.indexOf(AVIS_TARIFS_GRATUITS_2B4) > tA.indexOf('À vérifier')
    && !tA.includes(AVIS_GRATUIT_DEPLACEMENT_2B4));
  await amenerAuTexte(AVIS_TARIFS_GRATUITS_2B4.slice(0, 60));
  await capture('2b4-avis-tarifs-affiches-gratuits');
  await fermerLaListe();
  /* « Rénovation » rendu à « rien de dit ». */
  await ouvrirConditionsDuDevis();
  await viderEtTaper(champCout(), '');
  await champCout().evaluate((x) => x.blur());
  await fermerConditionsDevis();
  exiger((await coutEnBase('Rénovation salle de bains')) === null, '« Rénovation » ne dit de nouveau rien du prix du devis');
  await quitterLaSaisie();
  /* LES TARIFS RENDUS (12 d) : rien d'affiché, rien de déclaré. */
  await dansMonEntreprise(async () => {
    await allume(/^Afficher mes tarifs sur ma fiche/, false);
    await allume(/^Mes devis sont gratuits/, false);
    await viderEtTaper(parLibelle('Prix du devis, en euros toutes taxes comprises'), '');
    await viderEtTaper(parLibelle('Frais de déplacement, en euros toutes taxes comprises'), '');
  });
});

await section('2b-4 : l’attestation décennale qui arrive à sa fin — l’avis, la fermeture de « Mon entreprise » qui relit les assurances, « Non » à la décennale qui le tait (§5.5, 12 a)', async () => {
  const avant = await assurancesDemo();
  /* UNE décennale jointe et datée — mais PAS forcément celle de départ
     (`ASSURANCE_DEMO`) : la section 2b-3 de l'attestation la RETIRE puis la
     remet, sous un identifiant neuf (mesuré au passage complet : avec
     l'identifiant de départ, la précondition tombait). On suit celle qui
     est là, et c'est elle qu'on rend. */
  exiger(avant.length === 1 && avant[0].nature === 'decennale' && !!avant[0].attestation_chemin && !!avant[0].valide_jusquau,
    'la démonstration porte UNE décennale jointe et datée');
  const idAssurance = avant[0].id;
  const finOrigine = avant[0].valide_jusquau;
  /* « Muret » d'ABORD, et rien d'écrit avant : les sections du lot 2b-1,
     plus haut, retouchent ce devis (son délai, sa validité). L'horizon de
     l'avis est la validité, plus 30 jours quand le délai est celui par
     défaut (`finDeLAttestation`) : une fin 20 jours AVANT cet horizon (au
     moins demain) fait parler l'avis, quelle que soit la forme qu'ont
     laissée les sections d'avant. */
  await allerAMesDevis();
  await ouvrirLeDevis('Muret de clôture');
  const muret = await page.evaluate(async () => {
    const api = window.__opusModule('src/lib/api.js');
    const l = await api.mesDevis();
    const dv = (l.devis || []).find((x) => String(x.objet || '').startsWith('Muret de clôture'));
    const r = dv ? await api.unDevis(dv.id) : null;
    return r ? { validite: r.devis.validiteJours, delai: r.devis.delaiExecution, decennale: r.devis.engageDecennale } : null;
  });
  noter('« Muret » à l’arrivée', JSON.stringify(muret));
  exiger(!!muret && Number.isInteger(muret.validite) && muret.validite >= 1 && muret.decennale !== false,
    '« Muret » a une validité, et la décennale n’y est pas à « Non »');
  const horizon = muret.validite + (muret.delai === DELAI_PAR_DEFAUT.texte ? 30 : 0);
  const j40 = await jourDuNavigateur(Math.max(1, horizon - 20));
  await page.evaluate(async (v) => { await window.__opusModule('src/lib/api.js').enregistrerAssurance({ valide_jusquau: v.d }, v.id); },
    { d: j40.iso, id: idAssurance });
  /* Le devis était ouvert AVANT la nouvelle date : on le quitte et on le
     rouvre, comme l'artisan qui revient — la saisie relit à l'ouverture. */
  await quitterLaSaisie();
  await allerAMesDevis();
  await ouvrirLeDevis('Muret de clôture');
  await ouvrirLaListe();
  const tA = await texteLu();
  verifier(`l’avis de l’attestation, ENTIER, avec sa date (${j40.fr}), sous « À vérifier »`,
    tA.includes(AVIS_ATTESTATION_2B4(j40.fr)) && tA.indexOf(AVIS_ATTESTATION_2B4(j40.fr)) > tA.indexOf('À vérifier'), tA.slice(tA.indexOf('À vérifier'), tA.indexOf('À vérifier') + 200));
  await amenerAuTexte('Votre attestation décennale est valable jusqu’au');
  await capture('2b4-avis-attestation');
  /* LA FERMETURE DE « MON ENTREPRISE » RELIT LES ASSURANCES (critique
     ÉCRAN-19, sabotage S30) : la date remise PENDANT qu'elle est ouverte,
     puis refermée — l'avis se tait, sans rouvrir le devis. */
  await toucher(page.getByRole('button', { name: /^Compléter dans « Mon entreprise » : / }).first());
  await parLibelle('Fermer « Mon entreprise »').waitFor({ timeout: 6000 });
  await page.evaluate(async (v) => { await window.__opusModule('src/lib/api.js').enregistrerAssurance({ valide_jusquau: v.d }, v.id); },
    { d: finOrigine, id: idAssurance });
  await toucher(parLibelle('Fermer « Mon entreprise »'));
  await attendre(500);
  if ((await bouton('Quitter sans enregistrer').count()) > 0) await toucher(bouton('Quitter sans enregistrer'));
  const tu = await jusqua(async () => (await enCarte()) && !(await texteLu()).includes('Votre attestation décennale est valable jusqu’au'), 6000);
  verifier('« Mon entreprise » refermée : les assurances RELUES, l’avis se tait — sans rouvrir le devis', !!tu);
  await fermerLaListe();
  await quitterLaSaisie();
  /* « NON » À LA DÉCENNALE : l'avis se tait. */
  await page.evaluate(async (v) => { await window.__opusModule('src/lib/api.js').enregistrerAssurance({ valide_jusquau: v.d }, v.id); },
    { d: j40.iso, id: idAssurance });
  await allerAMesDevis();
  await ouvrirLeDevis('Muret de clôture');
  await ouvrirLaListe();
  verifier('…la date de nouveau avant l’horizon, le devis rouvert : l’avis revient', (await texteLu()).includes(AVIS_ATTESTATION_2B4(j40.fr)));
  await fermerLaListe();
  await toucher(rangeeChantier());
  await jusqua(async () => (await texteLu()).includes('Ces questions sont indépendantes'), 4000);
  await toucher(page.locator('[role="button"][aria-label="Non"]').last());
  await toucher(parLibelle('Revenir au devis'));
  await ecrituresEnRepos();
  await attendre(PAUSE_DEMO + 400);
  await ouvrirLaListe();
  verifier('« Non » à la décennale (« Le chantier ») : l’avis se tait', !(await texteLu()).includes('Votre attestation décennale est valable jusqu’au'));
  await fermerLaListe();
  await quitterLaSaisie();
  await page.evaluate(async (v) => { await window.__opusModule('src/lib/api.js').enregistrerAssurance({ valide_jusquau: v.d }, v.id); },
    { d: finOrigine, id: idAssurance });
  exiger((await assurancesDemo())[0].valide_jusquau === finOrigine, 'la date de fin de l’attestation est REMISE');
});

await section('2b-4 : le franchisé au-delà du plafond — muet tant qu’une ligne porte un taux, puis les deux phrases, sans « HT » (§5.5, 12 b)', async () => {
  const OBJET = 'Franchise (mesure)';
  /* Au RÉEL d'abord : un poste de 40 000 € à 20 %. */
  await allerAMesDevis();
  await toucher(bouton('Nouveau devis'));
  await page.getByText(BANDEAU).first().waitFor({ timeout: 8000 });
  await attendre(600);
  await viderEtTaper(parLibelle('Objet du devis'), OBJET);
  await toucher(parLibelle('Ajouter un premier poste chiffré'));
  await taper('Gros œuvre (mesure)');
  await toucher(parLibelle('forfait'));
  await viderEtTaper(parLibelle('Quantité'), '1');
  await viderEtTaper(parLibelle('Prix unitaire HT'), '40000');
  await toucher(parLibelle('TVA à 20 %'));
  await fermerCarte();
  await ecrituresEnRepos();
  await attendre(PAUSE_DEMO + 400);
  await quitterLaSaisie();
  /* La FRANCHISE, par « Mon entreprise ». */
  await dansMonEntreprise(async () => { await toucher(page.getByRole('radio', { name: /^Franchise en base de TVA/ })); });
  await allerAMesDevis();
  await ouvrirLeDevis(OBJET);
  await ouvrirLaListe();
  const t0 = await texteLu();
  verifier('en franchise, une ligne qui porte encore un taux : AUCUN avis du plafond (la bande de cohérence dit déjà quoi corriger)',
    !t0.includes('Ce devis atteint à lui seul') && !t0.includes('Avec ses options, ce devis atteint'));
  await fermerLaListe();
  await ouvrirRangee('Gros œuvre (mesure)');
  await toucher(page.getByText('Retirer la TVA', { exact: true }).first());
  await fermerCarte();
  await ecrituresEnRepos();
  await attendre(PAUSE_DEMO + 400);
  await ouvrirLaListe();
  const t1 = await texteLu();
  const i1 = t1.indexOf(AVIS_FRANCHISE_2B4);
  verifier('la TVA retirée : « Ce devis atteint à lui seul 40 000,00 €. En franchise de TVA… », ENTIER, sous « À vérifier », SANS « HT »',
    i1 >= 0 && i1 > t1.indexOf('À vérifier') && !AVIS_FRANCHISE_2B4.includes('HT'), t1.slice(t1.indexOf('À vérifier'), t1.indexOf('À vérifier') + 120));
  await amenerAuTexte('Ce devis atteint à lui seul');
  await capture('2b4-avis-franchise');
  await fermerLaListe();
  /* 30 000 € et une OPTION de 10 000 € : la seconde phrase. */
  await ouvrirRangee('Gros œuvre (mesure)');
  await viderEtTaper(parLibelle('Prix unitaire'), '30000');
  await fermerCarte();
  await ecrituresEnRepos();
  await toucher(parLibelle('Ajouter une option'));
  await taper('Option (mesure)');
  await toucher(parLibelle('forfait'));
  await viderEtTaper(parLibelle('Quantité'), '1');
  await viderEtTaper(parLibelle('Prix unitaire'), '10000');
  await fermerCarte();
  await ecrituresEnRepos();
  await attendre(PAUSE_DEMO + 400);
  await ouvrirLaListe();
  const t2 = await texteLu();
  verifier('30 000 € et une option de 10 000 € : « Avec ses options, ce devis atteint 40 000,00 €. … », ENTIER, et plus la première phrase',
    t2.includes(AVIS_FRANCHISE_OPTIONS_2B4) && !t2.includes('Ce devis atteint à lui seul'), t2.slice(t2.indexOf('À vérifier'), t2.indexOf('À vérifier') + 120));
  await amenerAuTexte('Avec ses options, ce devis atteint');
  await capture('2b4-avis-franchise-options');
  await fermerLaListe();
  await toucher(bouton('Supprimer ce brouillon'));
  await toucher(bouton('Confirmer la suppression de ce brouillon'));
  await jusqua(async () => !(await dansLaSaisie()), 6000);
  verifier(`le brouillon « ${OBJET} » est supprimé`, !(await texte()).includes(OBJET));
  /* Le RÉEL rendu. */
  await dansMonEntreprise(async () => { await toucher(page.getByRole('radio', { name: /^Régime réel/ })); });
});

await section('2b-4 : la fiche de démonstration rendue à l’identique, et aucun brouillon laissé (§5.5, 12 d et 13)', async () => {
  const apres = await ficheDemo2b4();
  const avant = FICHE_AVANT_2B4.fiche;
  /* LES DATES QUE LA BASE POSE ne reviennent pas : changer de régime pose
     `regime_tva_declare_le` et `modifie_le` (comme `tient_l_emetteur()`), et
     ces sections passent deux fois par la franchise. Tout le RESTE de la
     fiche se compare, champ par champ. */
  /* ET UN ÉTAT QUE LE FORMULAIRE NE SAIT PAS GARDER : la fiche de
     démonstration naît avec `capital_variable: false` SANS montant. Le
     formulaire n'y voit ni « variable » ni « un montant » (choix `null`), et
     tout enregistrement de « Mon entreprise » le réécrit `null` — les
     sections 2b-1 et 2b-3 le font aussi, plus haut. Les deux disent la même
     chose (« pas de capital écrit ») : on les ramène l'un à l'autre, et on
     le DIT, au lieu de laisser l'égalité rougir pour une écriture antérieure
     au lot 2b-4. */
  const capitalLu = (e) => (e && e.capital_variable === false && e.capital_centimes == null ? null : (e || {}).capital_variable);
  const normale = (e) => ({ ...(e || {}), capital_variable: capitalLu(e) });
  const dates = ['modifie_le', 'regime_tva_declare_le'];
  const eA = normale(avant && avant.emetteur);
  const eP = normale(apres && apres.emetteur);
  noter('capital_variable avant / après (avant normalisation)', JSON.stringify([(avant.emetteur || {}).capital_variable, (apres.emetteur || {}).capital_variable]));
  const ecartsE = Object.keys({ ...eA, ...eP })
    .filter((k) => !dates.includes(k) && JSON.stringify(eA[k]) !== JSON.stringify(eP[k]));
  verifier(`l’émetteur : identique, hors les deux dates que la base pose (${ecartsE.join(', ') || 'aucun écart'})`, !!avant && !!apres && ecartsE.length === 0);
  verifier('les assurances : identiques (la date de fin de l’attestation remise)', JSON.stringify(avant.assurances) === JSON.stringify(apres.assurances),
    JSON.stringify([avant.assurances, apres.assurances]));
  /* LES TARIFS : ils n'existaient pas ; une ligne écrite puis vidée ne
     disparaît pas (ni la démonstration ni la base ne savent la retirer) —
     elle doit dire EXACTEMENT « rien de déclaré, rien d'affiché ». Ce que
     l'égalité stricte verrait (une ligne de `null` au lieu de `null`), on le
     DIT ici au lieu de le taire. */
  const t = apres.tarifs;
  const vides = t === null || Object.entries(t).every(([k, v]) => ['pro_id', 'affiche_le'].includes(k) || v === null || v === false);
  noter('les tarifs avant / après', JSON.stringify([avant.tarifs, t]));
  verifier('les tarifs : rien de déclaré, rien d’affiché (avant : aucune ligne ; après : une ligne vide — elle ne se retire pas)',
    avant.tarifs === null && vides && (t === null || (t.affiche === false && t.affiche_le === null)));
  const objets = await brouillonsDeMesDevis();
  noter('les brouillons après les sections 2b-4', JSON.stringify(objets));
  verifier(`les sections 2b-4 ne laissent aucun brouillon : ${BROUILLONS_AVANT_2B4.liste ? BROUILLONS_AVANT_2B4.liste.length : '?'} avant, ${objets.length} après`,
    Array.isArray(BROUILLONS_AVANT_2B4.liste) && objets.length === BROUILLONS_AVANT_2B4.liste.length
    && objets.every((o) => !o.includes('Franchise (mesure)')));
});

await section('2b-5 : le compte des brouillons, les lieux de dépôt et les déchets des devis de démonstration AVANT les sections 2b-5 (§5.5)', async () => {
  BROUILLONS_AVANT_2B5.liste = await brouillonsDeMesDevis();
  AVANT_2B5.lieux = await lieuxDemo();
  AVANT_2B5.devis = {};
  for (const o of DEVIS_SUIVIS_2B5) AVANT_2B5.devis[o] = await dechetsEnBase(o);
  noter('les brouillons avant les sections 2b-5', JSON.stringify(BROUILLONS_AVANT_2B5.liste));
  noter('les déchets des trois devis suivis', JSON.stringify(AVANT_2B5.devis));
  verifier(`des brouillons à compter (${BROUILLONS_AVANT_2B5.liste.length}), UN lieu de dépôt (« ${LIEU_DEMO_DECHETS} »), et les trois devis suivis lus`,
    BROUILLONS_AVANT_2B5.liste.length >= 3 && Array.isArray(AVANT_2B5.lieux) && AVANT_2B5.lieux.length === 1
    && AVANT_2B5.lieux[0].raison_sociale === LIEU_DEMO_DECHETS && DEVIS_SUIVIS_2B5.every((o) => !!AVANT_2B5.devis[o]));
  verifier('« Rénovation » répond « Oui », sans coût ; « Muret » et « Terrasse » ont leurs quatre rubriques et citent le lieu de démonstration (T15)',
    AVANT_2B5.devis['Rénovation salle de bains'].concerne === true && AVANT_2B5.devis['Rénovation salle de bains'].cout === null
    && ['Muret de clôture', 'Terrasse en bois'].every((o) => {
      const d = AVANT_2B5.devis[o];
      return d.concerne === true && d.quantite > 0 && !!d.unite && Array.isArray(d.flux) && d.flux.length > 0 && d.cout > 0
        && Array.isArray(d.lieux) && d.lieux.includes(AVANT_2B5.lieux[0].id);
    }), JSON.stringify(AVANT_2B5.devis));
});

await section('2b-5 : la rangée « Déchets » — entre « Le chantier » et « Conditions », ce qu’elle résume, et « Rénovation » : le point « La loi », « Compléter les déchets » SUR le coût, le coût hors du total (§5.5)', async () => {
  const tailleAvant = page.viewportSize();
  await page.setViewportSize({ width: 393, height: 852 });
  await attendre(400);
  await allerAMesDevis();
  await ouvrirLeDevis('Muret de clôture');
  verifier(`« Muret » : « Déchets : ${RESUME_REMPLIES}. Ouvrir »`, (await resumeDechets()) === `Déchets : ${RESUME_REMPLIES}. Ouvrir`, await resumeDechets());
  await noterHauteur(393, 'Muret : remplies');
  await quitterLaSaisie();
  await ouvrirLeDevis('Rénovation salle de bains');
  const bc = await rangeeChantier().boundingBox();
  const bd = await rangeeDechets().boundingBox();
  const bk = await page.getByLabel(/^Conditions : /).first().boundingBox();
  verifier(`la rangée « Déchets » est ENTRE « Le chantier » (y = ${bc && Math.round(bc.y)}) et « Conditions » (y = ${bk && Math.round(bk.y)}) : y = ${bd && Math.round(bd.y)}`,
    !!bc && !!bd && !!bk && bc.y < bd.y && bd.y < bk.y);
  verifier('« Rénovation » : « Déchets : À compléter : coût. Ouvrir »', (await resumeDechets()) === 'Déchets : À compléter : coût. Ouvrir', await resumeDechets());
  await noterHauteur(393, 'Rénovation : à compléter, coût');
  const piedAvant = await pied();
  /* LE POINT, ET SON BOUTON : « La loi », puisque « Oui ». */
  await ouvrirLaListe();
  const n0 = await compteDansLaListe();
  const tL = await texteLu();
  const iP = tL.indexOf(POINT_DECHETS_LOI);
  verifier('la liste : « Dites ce que deviendront les déchets… puisque vous avez répondu « Oui ». », ENTIÈRE, « La loi », et UN bouton « Compléter les déchets »',
    iP >= 0 && tL.slice(Math.max(0, iP - 30), iP).includes('La loi') && !tL.includes(POINT_DECHETS_PRUDENCE)
    && (await page.getByRole('button', { name: BOUTON_DECHETS, exact: true }).count()) === 1, tL.slice(Math.max(0, iP - 60), iP + 40));
  await jugerLaCarte('la liste de « Rénovation »');
  await amenerAuTexte(DEBUT_POINT_DECHETS);
  await capture('2b5-point-loi');
  await toucher(bouton(BOUTON_DECHETS));
  await page.getByText(TITRE_DECHETS, { exact: true }).first().waitFor({ timeout: 6000 });
  await attendre(800);
  const tc = await boiteDuTexte('Coût estimé HT');
  verifier(`« Compléter les déchets » ouvre la carte SUR le coût, la rubrique qui manque (titre à y = ${tc && Math.round(tc.y)}, fenêtre ${tc && tc.fenetre}), et son retour dit « ‹ Liste »`,
    !!tc && tc.y >= 0 && tc.bas <= tc.fenetre && (await parLibelle(RETOUR_DECHETS_LISTE).count()) === 1 && (await texteLu()).includes('‹ Liste'));
  await capture('2b5-carte-sur-le-cout');
  /* LE COÛT : hors du total — il s'écrit, le point s'éteint, le pied ne bouge pas. */
  const e0 = await ecrituresDemo();
  await viderEtTaper(parLibelle(CHAMP_COUT_DECHETS), '150');
  await quitterLeChamp(parLibelle(CHAMP_COUT_DECHETS));
  const apres = await dechetsEnBase('Rénovation salle de bains');
  verifier(`« 150 » : une écriture (${(await ecrituresDemo()) - e0}), et la base dit 15 000 centimes (${apres && apres.cout})`,
    (await ecrituresDemo()) - e0 === 1 && !!apres && apres.cout === 15000);
  await toucher(parLibelle(RETOUR_DECHETS_LISTE));
  await jusqua(async () => (await enCarte()) && !(await texteLu()).includes(DEBUT_POINT_DECHETS), DELAI_ECRITURE + 3000);
  const n1 = await compteDansLaListe();
  verifier(`« ‹ Liste » ramène à la liste, relue : le point S’ÉTEINT (« Ce devis » : ${n0} → ${n1})`,
    (await enCarte()) && !(await texteLu()).includes(DEBUT_POINT_DECHETS) && n0 !== null && n1 === n0 - 1);
  await fermerLaListe();
  verifier(`…la rangée dit « ${RESUME_REMPLIES} »`, (await resumeDechets()) === `Déchets : ${RESUME_REMPLIES}. Ouvrir`, await resumeDechets());
  await noterHauteur(393, 'Rénovation : remplies');
  const piedApres = await pied();
  verifier(`…et le pied NE BOUGE PAS : le coût estimé ne s’ajoute pas au total (« ${piedAvant.texte.slice(0, 60)} »)`,
    piedApres.texte === piedAvant.texte && piedApres.h === piedAvant.h, JSON.stringify([piedAvant.texte, piedApres.texte]));
  /* RENDU : le coût vidé — rien de dit, le point revient. */
  await ouvrirLesDechets();
  verifier('…la carte rouverte par la rangée revient au DEVIS (« ‹ Devis »), le champ dit « 150 »',
    (await parLibelle(RETOUR_DECHETS_DEVIS).count()) === 1 && net(await parLibelle(CHAMP_COUT_DECHETS).inputValue()) === '150');
  await viderEtTaper(parLibelle(CHAMP_COUT_DECHETS), '');
  await quitterLeChamp(parLibelle(CHAMP_COUT_DECHETS));
  await fermerLesDechets();
  const rendu = await dechetsEnBase('Rénovation salle de bains');
  verifier(`le coût vidé : la base dit « rien » (${rendu && rendu.cout}), la rangée « À compléter : coût »`,
    !!rendu && rendu.cout === null && (await resumeDechets()) === 'Déchets : À compléter : coût. Ouvrir', await resumeDechets());
  await page.setViewportSize({ width: 320, height: 852 });
  await attendre(600);
  await noterHauteur(320, 'Rénovation : à compléter, coût');
  await page.setViewportSize({ width: 393, height: 852 });
  await attendre(400);
  await quitterLaSaisie();
  await page.setViewportSize(tailleAvant);
  await attendre(400);
});

await section('2b-5 : la carte « Déchets du chantier » sur un brouillon NEUF, à 393 et 320 — le point « Par prudence » SUR la question, « Non » à gauche, rien sous le doigt ne bouge, les unités, « Aucune collecte séparée » qui retire et s’annonce, « Sur le chantier », « Aucun dépôt », le coût, « Non » qui garde ce qui est écrit (§5.5)', async () => {
  const tailleAvant = page.viewportSize();
  await page.setViewportSize({ width: 393, height: 852 });
  await attendre(400);
  await allerAMesDevis();
  await toucher(bouton('Nouveau devis'));
  await page.getByText(BANDEAU).first().waitFor({ timeout: 8000 });
  await attendre(600);
  await viderEtTaper(parLibelle('Objet du devis'), OBJET_DECHETS);
  await toucher(parLibelle('Ajouter un premier poste chiffré'));
  await taper('Démolition (mesure)');
  await toucher(parLibelle('forfait'));
  await viderEtTaper(parLibelle('Quantité'), '1');
  await viderEtTaper(parLibelle('Prix unitaire HT'), '1000');
  await toucher(parLibelle('TVA à 20 %'));
  await fermerCarte();
  await ecrituresEnRepos();
  await attendre(PAUSE_DEMO + 400);
  const d0 = await dechetsEnBase(OBJET_DECHETS);
  exiger(!!d0 && [d0.concerne, d0.quantite, d0.unite, d0.flux, d0.surPlace, d0.lieux, d0.sansDepot, d0.cout].every((v) => v === null),
    `le brouillon neuf « ${OBJET_DECHETS} » ne dit RIEN des déchets (les huit colonnes vides)`);
  verifier('la rangée : « Déchets : À compléter : quantité, tri, lieu, coût. Ouvrir » (sans réponse, Opus compte « Oui »)',
    (await resumeDechets()) === 'Déchets : À compléter : quantité, tri, lieu, coût. Ouvrir', await resumeDechets());
  await noterHauteur(393, 'neuf : à compléter, tout');
  const piedAvant = await pied();
  /* LE POINT « PAR PRUDENCE », ET SON BOUTON : SUR la question. */
  await ouvrirLaListe();
  const tL = await texteLu();
  const iP = tL.indexOf(POINT_DECHETS_PRUDENCE);
  verifier('la liste : « … Opus ne sait pas encore si ce devis en relève. », ENTIÈRE, « Par prudence », et son bouton',
    iP >= 0 && tL.slice(Math.max(0, iP - 40), iP).includes('Par prudence') && !tL.includes(POINT_DECHETS_LOI)
    && (await page.getByRole('button', { name: BOUTON_DECHETS, exact: true }).count()) === 1, tL.slice(Math.max(0, iP - 60), iP + 40));
  await amenerAuTexte(DEBUT_POINT_DECHETS);
  await capture('2b5-point-prudence');
  await toucher(bouton(BOUTON_DECHETS));
  await page.getByText(TITRE_DECHETS, { exact: true }).first().waitFor({ timeout: 6000 });
  await attendre(800);
  const tq = await boiteDuTexte('Pour la loi');
  verifier(`« Compléter les déchets » ouvre la carte SUR la question (« Pour la loi » à y = ${tq && Math.round(tq.y)}), son retour dit « ‹ Liste »`,
    !!tq && tq.y >= 0 && tq.bas <= tq.fenetre && (await parLibelle(RETOUR_DECHETS_LISTE).count()) === 1);
  await toucher(parLibelle(RETOUR_DECHETS_LISTE));
  await jusqua(enCarte, 4000);
  verifier('…sans rien toucher, « ‹ Liste » ramène à la liste, et le point est toujours là', (await enCarte()) && (await texteLu()).includes(POINT_DECHETS_PRUDENCE));
  await fermerLaListe();

  /* LA CARTE, OUVERTE PAR LA RANGÉE : la question en tête, rien de répondu. */
  await ouvrirLesDechets();
  const t0 = await texteLu();
  const p0 = await placesDesDechets();
  verifier('la carte : « Déchets du chantier », « ‹ Devis », l’introduction qui dit « Rien ne s’ajoute au total », la question, l’aide, les cinq rubriques, l’amende',
    (await parLibelle(RETOUR_DECHETS_DEVIS).count()) === 1 && t0.includes('‹ Devis') && t0.includes(INTRO_DECHETS)
    && t0.includes('S’agit-il de travaux sur un bâtiment, ou de jardinage ?') && t0.includes(AMENDE_DECHETS)
    && TITRES_DES_RUBRIQUES.every((t) => p0 && p0.places[t] !== null), JSON.stringify(p0 && p0.titres));
  verifier(`sans réponse : « ${OUI_DEFAUT_DECHETS} » est choisie, « ${NON_DECHETS} » non — et « Non » vient AVANT (à gauche, ou au-dessus)`,
    !!p0 && p0.selOui === 'true' && p0.selNon === 'false' && p0.libelleOui === OUI_DEFAUT_DECHETS && !!p0.bNon && !!p0.bOui
    && (p0.bNon.y < p0.bOui.y - 4 || (Math.abs(p0.bNon.y - p0.bOui.y) <= 4 && p0.bNon.x < p0.bOui.x)), JSON.stringify([p0 && p0.bNon, p0 && p0.bOui]));
  /* Relecture CTL-2 du 21/11 : sans réponse, les rubriques sont MONTÉES —
     le champ de la quantité ET celui du coût sont là. Un coût monté sous la
     seule réponse « Oui » écrite ferait voir un titre sans champ, et le
     point ne s'éteindrait qu'en répondant. */
  verifier(`sous « ${OUI_DEFAUT_DECHETS} », AVANT toute réponse : le champ de la quantité ET celui du coût sont là (CTL-2)`,
    !!p0 && p0.selOui === 'true' && p0.libelleOui === OUI_DEFAUT_DECHETS
    && (await parLibelle(CHAMP_QUANTITE).count()) === 1 && (await parLibelle(CHAMP_COUT_DECHETS).count()) === 1);
  await jugerLesDechets('la carte « Déchets », à 393');
  await capture('2b5-carte-393');
  for (const largeur of [320, 393]) {
    await page.setViewportSize({ width: largeur, height: 852 });
    await attendre(600);
    const p = await placesDesDechets();
    verifier(`${largeur} : les deux pastilles de la question tiennent dans la largeur (${JSON.stringify([p.bNon, p.bOui])}, écran ${p.vw}), de ${TOUCHE} points au moins, sans se chevaucher`,
      !!p.bNon && !!p.bOui && p.bNon.x >= 0 && p.bOui.x >= 0 && p.bNon.droite <= p.vw && p.bOui.droite <= p.vw
      && Math.min(p.bNon.h, p.bOui.h, p.bNon.l, p.bOui.l) >= TOUCHE - 0.5
      && (p.bNon.droite <= p.bOui.x || p.bNon.y + p.bNon.h <= p.bOui.y));
    noter(`${largeur} : les pastilles de la question`, p.bNon.y === p.bOui.y ? 'sur une rangée' : 'sur deux rangées');
    if (largeur === 320) {
      await jugerLesDechets('la carte « Déchets », à 320');
      await capture('2b5-carte-320');
    }
  }

  /* « OUI » ÉCRIT : une écriture, et rien sous le doigt ne bouge. */
  const e0 = await ecrituresDemo();
  const a = await placesDesDechets();
  await toucher(await pastilleOuiDechets());
  await attendre(PAUSE_DEMO + 400);
  const b = await placesDesDechets();
  const db = await dechetsEnBase(OBJET_DECHETS);
  verifier(`« Oui » touché : une écriture (${(await ecrituresDemo()) - e0}), la base dit « Oui » (${db.concerne}), la pastille dit « Oui » — et « Pour la loi », les pastilles, le premier titre NE BOUGENT PAS`,
    (await ecrituresDemo()) - e0 === 1 && db.concerne === true && b.libelleOui === 'Oui' && b.selOui === 'true'
    && a.places['Pour la loi'] === b.places['Pour la loi'] && a.non === b.non && a.oui === b.oui
    && a.places['Quantité estimée'] === b.places['Quantité estimée'], JSON.stringify([a.places, b.places]));

  /* LA QUANTITÉ : « 0 » refusé sans écriture, puis 2,5 sans unité, puis m³ —
     « Le tri », dessous, ne bouge pas (la zone est réservée). */
  const yTri0 = (await placesDesDechets()).places['Le tri'];
  const e1 = await ecrituresDemo();
  await viderEtTaper(parLibelle(CHAMP_QUANTITE), '0');
  await quitterLeChamp(parLibelle(CHAMP_QUANTITE));
  const yTri1 = (await placesDesDechets()).places['Le tri'];
  verifier(`« 0 » tapé : « ${QUANTITE_ZERO} », et AUCUNE écriture (${(await ecrituresDemo()) - e1})`,
    (await texteLu()).includes(QUANTITE_ZERO) && (await ecrituresDemo()) === e1);
  await capture('2b5-quantite-zero');
  await viderEtTaper(parLibelle(CHAMP_QUANTITE), '2,5');
  await quitterLeChamp(parLibelle(CHAMP_QUANTITE));
  const dq = await dechetsEnBase(OBJET_DECHETS);
  const yTri2 = (await placesDesDechets()).places['Le tri'];
  verifier(`« 2,5 » sans unité : la base dit 2 500 millièmes (${dq.quantite}), sans unité (${dq.unite}) — la faute s’en va, « ${SANS_UNITE} » à sa place`,
    dq.quantite === 2500 && dq.unite === null && !(await texteLu()).includes(QUANTITE_ZERO) && (await texteLu()).includes(SANS_UNITE));
  await toucher(pastilleDechets('Quantité en mètres cubes'));
  await attendre(PAUSE_DEMO + 400);
  const du = await dechetsEnBase(OBJET_DECHETS);
  const yTri3 = (await placesDesDechets()).places['Le tri'];
  verifier(`« m³ » : la base dit « m3 » (${du.unite}), le rappel s’en va, le champ s’appelle « ${CHAMP_QUANTITE_M3} »`,
    du.unite === 'm3' && !(await texteLu()).includes(SANS_UNITE) && (await parLibelle(CHAMP_QUANTITE_M3).count()) === 1);
  verifier(`…et « Le tri » ne bouge pas : la faute, le rappel et rien prennent la MÊME place (${[yTri0, yTri1, yTri2, yTri3].join(', ')})`,
    [yTri1, yTri2, yTri3].every((y) => y !== null && y === yTri0));

  /* LE TRI : deux cases, puis « Aucune collecte séparée », qui les retire et le dit. */
  await toucher(caseDechets('Bois'));
  await toucher(caseDechets('Plâtre'));
  await attendre(PAUSE_DEMO + 400);
  const df = await dechetsEnBase(OBJET_DECHETS);
  verifier(`« Bois » et « Plâtre » cochés : la base les range (${JSON.stringify(df.flux)})`,
    Array.isArray(df.flux) && df.flux.length === 2 && df.flux.includes('bois') && df.flux.includes('platre'));
  await oublierAnnonces();
  /* La pastille amenée à l'écran AVANT la mesure : `toucher` ferait sinon
     défiler entre les deux relevés, et l'on mesurerait le défilement. */
  await pastilleDechets(AUCUNE_COLLECTE_DECHETS).scrollIntoViewIfNeeded();
  await attendre(500);
  const yAucune0 = await pastilleDechets(AUCUNE_COLLECTE_DECHETS).boundingBox();
  await toucher(pastilleDechets(AUCUNE_COLLECTE_DECHETS));
  await attendre(PAUSE_DEMO + 400);
  const da = await dechetsEnBase(OBJET_DECHETS);
  const yAucune1 = await pastilleDechets(AUCUNE_COLLECTE_DECHETS).boundingBox();
  const ann = await annonces();
  verifier(`« ${AUCUNE_COLLECTE_DECHETS} » : les deux cases se DÉCOCHENT, la pastille est choisie, la base dit ${JSON.stringify(da.flux)}, VoiceOver entend « ${TRI_RETIRES} »`,
    !(await coche(caseDechets('Bois'))) && !(await coche(caseDechets('Plâtre'))) && (await choisie(pastilleDechets(AUCUNE_COLLECTE_DECHETS)))
    && JSON.stringify(da.flux) === JSON.stringify(['aucune']) && ann.includes(TRI_RETIRES), JSON.stringify(ann));
  verifier('…et la pastille ne bouge pas sous le doigt', !!yAucune0 && !!yAucune1 && Math.abs(yAucune0.y - yAucune1.y) <= 1);
  await capture('2b5-aucune-collecte');
  await toucher(caseDechets('Bois'));
  await attendre(PAUSE_DEMO + 400);
  const db2 = await dechetsEnBase(OBJET_DECHETS);
  verifier(`« Bois » recoché : « ${AUCUNE_COLLECTE_DECHETS} » n’est plus choisie, la base dit ${JSON.stringify(db2.flux)}`,
    !(await choisie(pastilleDechets(AUCUNE_COLLECTE_DECHETS))) && JSON.stringify(db2.flux) === JSON.stringify(['bois']));

  /* SUR LE CHANTIER : facultatif — coché, puis décoché, et rien de vide ne s'écrit. */
  await toucher(caseDechets('Broyage sur le chantier'));
  await attendre(PAUSE_DEMO + 400);
  const ds1 = await dechetsEnBase(OBJET_DECHETS);
  await toucher(caseDechets('Broyage sur le chantier'));
  await attendre(PAUSE_DEMO + 400);
  const ds2 = await dechetsEnBase(OBJET_DECHETS);
  verifier(`« Broyage sur le chantier » coché (${JSON.stringify(ds1.surPlace)}) puis décoché (${JSON.stringify(ds2.surPlace)}) : jamais une liste vide en base`,
    JSON.stringify(ds1.surPlace) === JSON.stringify(['broyage']) && ds2.surPlace === null);

  /* LES LIEUX, lus : la case du lieu de démonstration, puis « Aucun dépôt », qui la retire et le dit. */
  verifier(`les lieux LUS : une case « ${LIEU_DEMO_DECHETS} », son type et sa commune, décochée ; la porte « Mes lieux de dépôt » ; « ${AUCUN_DEPOT_DECHETS} »`,
    (await caseDechets(`${LIEU_DEMO_DECHETS}. Déchèterie professionnelle, Lambesc`).count()) === 1 && !(await coche(caseDechets(LIEU_DEMO_DECHETS)))
    && (await parLibelle(PORTE_LIEUX).count()) === 1 && (await pastilleDechets(AUCUN_DEPOT_DECHETS).count()) === 1
    && !(await texteLu()).includes(LIEUX_ECHEC) && !(await texteLu()).includes(LIEUX_VIDE));
  await toucher(caseDechets(LIEU_DEMO_DECHETS));
  await attendre(PAUSE_DEMO + 400);
  const dl = await dechetsEnBase(OBJET_DECHETS);
  verifier(`le lieu coché : la base cite son identifiant (${JSON.stringify(dl.lieux)})`,
    Array.isArray(dl.lieux) && dl.lieux.length === 1 && dl.lieux[0] === AVANT_2B5.lieux[0].id && dl.sansDepot === null);
  await oublierAnnonces();
  await toucher(pastilleDechets(AUCUN_DEPOT_DECHETS));
  await attendre(PAUSE_DEMO + 400);
  const dd = await dechetsEnBase(OBJET_DECHETS);
  const ann2 = await annonces();
  verifier(`« ${AUCUN_DEPOT_DECHETS} » : le lieu se DÉCOCHE, la base dit « aucun dépôt » (${dd.sansDepot}) sans lieu (${JSON.stringify(dd.lieux)}), VoiceOver entend « ${LIEUX_RETIRES} »`,
    !(await coche(caseDechets(LIEU_DEMO_DECHETS))) && (await choisie(pastilleDechets(AUCUN_DEPOT_DECHETS)))
    && dd.sansDepot === true && dd.lieux === null && ann2.includes(LIEUX_RETIRES), JSON.stringify(ann2));
  await toucher(caseDechets(LIEU_DEMO_DECHETS));
  await attendre(PAUSE_DEMO + 400);
  const dl2 = await dechetsEnBase(OBJET_DECHETS);
  verifier('le lieu recoché : « Aucun dépôt » n’est plus choisie, la base le cite de nouveau', !(await choisie(pastilleDechets(AUCUN_DEPOT_DECHETS)))
    && dl2.sansDepot === null && Array.isArray(dl2.lieux) && dl2.lieux.length === 1);

  /* LE COÛT : « 0 » refusé sans écriture, puis 120 €. */
  const e2 = await ecrituresDemo();
  await viderEtTaper(parLibelle(CHAMP_COUT_DECHETS), '0');
  await quitterLeChamp(parLibelle(CHAMP_COUT_DECHETS));
  verifier(`le coût « 0 » : « ${COUT_ZERO_DECHETS} », et AUCUNE écriture (${(await ecrituresDemo()) - e2})`,
    (await texteLu()).includes(COUT_ZERO_DECHETS) && (await ecrituresDemo()) === e2);
  await viderEtTaper(parLibelle(CHAMP_COUT_DECHETS), '120');
  await quitterLeChamp(parLibelle(CHAMP_COUT_DECHETS));
  const dc = await dechetsEnBase(OBJET_DECHETS);
  verifier(`le coût « 120 » : une écriture (${(await ecrituresDemo()) - e2}), 12 000 centimes en base (${dc.cout}), la faute partie`,
    (await ecrituresDemo()) - e2 === 1 && dc.cout === 12000 && !(await texteLu()).includes(COUT_ZERO_DECHETS));

  /* « NON » : les rubriques se démontent, ce qui est écrit est GARDÉ — et « Oui » le rend. */
  const c0 = await placesDesDechets();
  await toucher(pastilleDechets(NON_DECHETS));
  await attendre(PAUSE_DEMO + 400);
  const c1 = await placesDesDechets();
  const dn = await dechetsEnBase(OBJET_DECHETS);
  verifier(`« Non » : les rubriques DISPARAISSENT, « ${SOUS_NON_DECHETS.slice(0, 40)}… » s’affiche, la base dit « Non » et GARDE le reste (quantité ${dn.quantite}, coût ${dn.cout})`,
    TITRES_DES_RUBRIQUES.every((t) => c1.places[t] === null) && (await texteLu()).includes(SOUS_NON_DECHETS)
    && dn.concerne === false && dn.quantite === 2500 && dn.cout === 12000 && JSON.stringify(dn.flux) === JSON.stringify(['bois']));
  verifier('…et la question, ses pastilles NE BOUGENT PAS', c0.places['Pour la loi'] === c1.places['Pour la loi'] && c0.non === c1.non && c0.oui === c1.oui,
    JSON.stringify([c0.non, c1.non, c0.oui, c1.oui]));
  await capture('2b5-non');
  await fermerLesDechets();
  verifier('la rangée : « Déchets : Non concernés. Ouvrir »', (await resumeDechets()) === 'Déchets : Non concernés. Ouvrir', await resumeDechets());
  await noterHauteur(393, 'neuf : non concernés');
  await ouvrirLaListe();
  verifier('…et la liste ne réclame plus rien des déchets', !(await texteLu()).includes(DEBUT_POINT_DECHETS));
  await fermerLaListe();
  await ouvrirLesDechets();
  await toucher(await pastilleOuiDechets());
  await attendre(PAUSE_DEMO + 400);
  verifier('« Oui » de nouveau : tout ce qui était écrit REVIENT — 2,5, m³, Bois, le lieu, 120',
    net(await parLibelle(CHAMP_QUANTITE_M3).inputValue()) === '2,5' && (await choisie(pastilleDechets('Quantité en mètres cubes')))
    && (await coche(caseDechets('Bois'))) && (await coche(caseDechets(LIEU_DEMO_DECHETS)))
    && net(await parLibelle(CHAMP_COUT_DECHETS).inputValue()) === '120');
  await fermerLesDechets();
  verifier(`la rangée : « Déchets : ${RESUME_REMPLIES}. Ouvrir »`, (await resumeDechets()) === `Déchets : ${RESUME_REMPLIES}. Ouvrir`, await resumeDechets());
  await noterHauteur(393, 'neuf : remplies');
  const piedApres = await pied();
  verifier(`…et le pied n’a pas bougé : 120 € de déchets ne s’ajoutent pas au total (« ${piedApres.texte.slice(0, 50)} »)`,
    piedApres.texte === piedAvant.texte, JSON.stringify([piedAvant.texte, piedApres.texte]));
  await page.setViewportSize({ width: 320, height: 852 });
  await attendre(600);
  await noterHauteur(320, 'neuf : remplies');
  await page.setViewportSize({ width: 393, height: 852 });
  await attendre(400);
  await page.setViewportSize(tailleAvant);
  await attendre(400);
});

/* DROIT-R2 (décision du propriétaire du 21/11 : « Le signaler ») : « Aucun
   dépôt : rien ne quittera le chantier » ne remplit la rubrique des lieux que
   si le tri ne nomme aucune sorte qui part à part. Avec du bois coché, la
   carte le DIT sous la pastille, la rangée dit que le lieu manque, le point
   ouvre la carte SUR les lieux ; « Aucune collecte séparée » fait tomber la
   phrase ; rien de ce qui est écrit ne se perd. La phrase, EN TOUTES LETTRES. */
const PARTENT_A_PART = 'Des déchets partiront à part : choisissez où vous les déposerez. Si en fait rien ne quitte le chantier, '
  + 'choisissez « Aucune collecte séparée ».';
const DEBUT_PARTENT = 'Des déchets partiront à part';
const SOUS_AUCUN_DEPOT = 'Seulement si tous les déchets restent sur place';

await section('2b-5 : « Aucun dépôt » avec un tri qui nomme une sorte (DROIT-R2) — la phrase sous la pastille, la rangée « À compléter : lieu », le point qui ouvre la carte SUR les lieux, « Aucune collecte séparée » qui la fait tomber, rien de perdu', async () => {
  const tailleAvant = page.viewportSize();
  await page.setViewportSize({ width: 393, height: 852 });
  await attendre(400);
  if (!(await dansLaSaisie())) { await allerAMesDevis(); await ouvrirLeDevis(OBJET_DECHETS); }
  const d0 = await dechetsEnBase(OBJET_DECHETS);
  exiger(!!d0 && d0.concerne === true && d0.quantite === 2500 && d0.unite === 'm3' && JSON.stringify(d0.flux) === JSON.stringify(['bois'])
    && Array.isArray(d0.lieux) && d0.lieux.length === 1 && d0.sansDepot === null && d0.cout === 12000,
  `« ${OBJET_DECHETS} » part de « Oui », 2,5 m³, le bois trié à part, le lieu de démonstration, 120 €`);
  verifier(`au départ : « Déchets : ${RESUME_REMPLIES}. Ouvrir »`, (await resumeDechets()) === `Déchets : ${RESUME_REMPLIES}. Ouvrir`,
    await resumeDechets());
  await noterHauteur(393, 'R2 : remplies, avant');

  /* « AUCUN DÉPÔT » TOUCHÉ, LE BOIS COCHÉ : le lieu se décoche, la phrase NAÎT sous la pastille. */
  await ouvrirLesDechets();
  verifier('la carte ouverte, le lieu coché : la phrase n’est pas là', !(await texteLu()).includes(DEBUT_PARTENT));
  await pastilleDechets(AUCUN_DEPOT_DECHETS).scrollIntoViewIfNeeded();
  await attendre(500);
  /* Une mesure de POSITION éteint d'abord l'ancrage du défilement de
     Chromium (`sansAncrage`) : iOS n'en a pas. */
  const ancre = await sansAncrage();
  exiger(Array.isArray(ancre.carte) && ancre.carte.length > 0 && ancre.carte.every((v) => v === 'none'),
    `l’ancrage du défilement de la carte est éteint (${JSON.stringify(ancre)})`);
  const bA0 = await pastilleDechets(AUCUN_DEPOT_DECHETS).boundingBox();
  const bL0 = await caseDechets(LIEU_DEMO_DECHETS).boundingBox();
  await oublierAnnonces();
  const e0 = await ecrituresDemo();
  await toucher(pastilleDechets(AUCUN_DEPOT_DECHETS));
  await attendre(PAUSE_DEMO + 400);
  const bA1 = await pastilleDechets(AUCUN_DEPOT_DECHETS).boundingBox();
  const bL1 = await caseDechets(LIEU_DEMO_DECHETS).boundingBox();
  noter('la case du lieu, avant → après « Aucun dépôt »', JSON.stringify([bL0 && [Math.round(bL0.y), Math.round(bL0.height)],
    bL1 && [Math.round(bL1.y), Math.round(bL1.height)]]));
  const d1 = await dechetsEnBase(OBJET_DECHETS);
  const t1 = await texteLu();
  const bP = await boiteDuTexte(DEBUT_PARTENT);
  const bS = await boiteDuTexte(SOUS_AUCUN_DEPOT);
  verifier(`« ${AUCUN_DEPOT_DECHETS} » avec le bois coché : une écriture (${(await ecrituresDemo()) - e0}), la base dit « aucun dépôt » `
    + `(${d1 && d1.sansDepot}) sans lieu (${JSON.stringify(d1 && d1.lieux)}), le tri GARDÉ (${JSON.stringify(d1 && d1.flux)})`,
  (await ecrituresDemo()) - e0 === 1 && !!d1 && d1.sansDepot === true && d1.lieux === null && JSON.stringify(d1.flux) === JSON.stringify(['bois'])
    && (await choisie(pastilleDechets(AUCUN_DEPOT_DECHETS))) && !(await coche(caseDechets(LIEU_DEMO_DECHETS))));
  verifier('…la phrase est là, ENTIÈRE : « Des déchets partiront à part : choisissez où vous les déposerez. Si en fait rien ne quitte '
    + 'le chantier, choisissez « Aucune collecte séparée ». »', t1.includes(PARTENT_A_PART), t1.slice(Math.max(0, t1.indexOf(DEBUT_PARTENT) - 20), t1.indexOf(DEBUT_PARTENT) + 160));
  /* La phrase naît SOUS la pastille : rien au-dessus ne bouge à cause
     d'elle. La case du lieu, au-dessus, se décoche dans le même geste, et un
     `Interrupteur` décoché n'a pas tout à fait la hauteur d'un coché (mesuré
     ici : 55 → 53 points, avant cette étape comme après) — la pastille ne
     bouge donc QUE de ce que la case a changé : l'écart entre le bas de la
     case et le haut de la pastille reste le même. */
  const ecartCase = (bl, ba) => (bl && ba ? ba.y - (bl.y + bl.height) : null);
  verifier(`…JUSTE SOUS la pastille (pastille ${bA1 && Math.round(bA1.y + bA1.height)}, phrase ${bP && Math.round(bP.y)}), avant son aide `
    + `(${bS && Math.round(bS.y)}), et la phrase ne fait rien bouger AU-DESSUS : la pastille ne bouge que de ce que la case du lieu a `
    + `changé (${bA0 && Math.round(bA0.y)} → ${bA1 && Math.round(bA1.y)} ; écart case → pastille ${Math.round(ecartCase(bL0, bA0))} → `
    + `${Math.round(ecartCase(bL1, bA1))})`,
  !!bA0 && !!bA1 && !!bP && !!bS && !!bL0 && !!bL1 && bP.y >= bA1.y + bA1.height - 1 && bP.bas <= bS.y + 1
    && Math.abs(bL0.y - bL1.y) <= 1 && Math.abs(ecartCase(bL0, bA0) - ecartCase(bL1, bA1)) <= 1);
  verifier(`…VoiceOver entend « ${LIEUX_RETIRES} » (le lieu retiré), comme avant`, (await annonces()).includes(LIEUX_RETIRES), JSON.stringify(await annonces()));
  await capture('2b5-r2-aucun-depot-et-bois');
  await fermerLesDechets();
  verifier('la rangée : « Déchets : À compléter : lieu. Ouvrir » — « Aucun dépôt » ne remplit plus les lieux',
    (await resumeDechets()) === 'Déchets : À compléter : lieu. Ouvrir', await resumeDechets());
  await noterHauteur(393, 'R2 : à compléter, lieu');
  await page.setViewportSize({ width: 320, height: 852 });
  await attendre(600);
  await noterHauteur(320, 'R2 : à compléter, lieu');
  await page.setViewportSize({ width: 393, height: 852 });
  await attendre(400);

  /* LE POINT : « La loi », et « Compléter les déchets » ouvre la carte SUR les lieux, où la phrase est. */
  await ouvrirLaListe();
  const n0 = await compteDansLaListe();
  const tL = await texteLu();
  verifier('« Pour le remettre » : le point « … puisque vous avez répondu « Oui ». », « La loi », et son bouton',
    tL.includes(POINT_DECHETS_LOI) && tL.slice(Math.max(0, tL.indexOf(POINT_DECHETS_LOI) - 30), tL.indexOf(POINT_DECHETS_LOI)).includes('La loi')
    && (await page.getByRole('button', { name: BOUTON_DECHETS, exact: true }).count()) === 1);
  await amenerAuTexte(DEBUT_POINT_DECHETS);
  await toucher(bouton(BOUTON_DECHETS));
  await page.getByText(TITRE_DECHETS, { exact: true }).first().waitFor({ timeout: 6000 });
  await attendre(800);
  const tLieu = await boiteDuTexte('Où les déposerez-vous ?');
  verifier(`« Compléter les déchets » ouvre la carte SUR les lieux (titre à y = ${tLieu && Math.round(tLieu.y)}, fenêtre ${tLieu && tLieu.fenetre}), `
    + 'retour « ‹ Liste », et la phrase est là',
  !!tLieu && tLieu.y >= 0 && tLieu.bas <= tLieu.fenetre && (await parLibelle(RETOUR_DECHETS_LISTE).count()) === 1
    && (await texteLu()).includes(PARTENT_A_PART));

  /* « AUCUNE COLLECTE SÉPARÉE » : le bois se décoche (et s'annonce), la phrase TOMBE, « Aucun dépôt » reste. */
  await oublierAnnonces();
  await pastilleDechets(AUCUNE_COLLECTE_DECHETS).scrollIntoViewIfNeeded();
  await attendre(500);
  await toucher(pastilleDechets(AUCUNE_COLLECTE_DECHETS));
  await attendre(PAUSE_DEMO + 400);
  const d2 = await dechetsEnBase(OBJET_DECHETS);
  verifier(`« ${AUCUNE_COLLECTE_DECHETS} » : la base dit ${JSON.stringify(d2 && d2.flux)}, « aucun dépôt » GARDÉ (${d2 && d2.sansDepot}), `
    + `VoiceOver entend « ${TRI_RETIRES} » — et la phrase TOMBE`,
  !!d2 && JSON.stringify(d2.flux) === JSON.stringify(['aucune']) && d2.sansDepot === true && d2.lieux === null
    && (await annonces()).includes(TRI_RETIRES) && !(await texteLu()).includes(DEBUT_PARTENT), JSON.stringify(await annonces()));
  await capture('2b5-r2-aucune-collecte');
  await toucher(parLibelle(RETOUR_DECHETS_LISTE));
  await jusqua(async () => (await enCarte()) && !(await texteLu()).includes(DEBUT_POINT_DECHETS), DELAI_ECRITURE + 3000);
  const n1 = await compteDansLaListe();
  verifier(`« ‹ Liste » : la liste relue, le point S’ÉTEINT (« Ce devis » : ${n0} → ${n1})`,
    (await enCarte()) && !(await texteLu()).includes(DEBUT_POINT_DECHETS) && n0 !== null && n1 === n0 - 1);
  await fermerLaListe();
  verifier(`…la rangée dit « ${RESUME_REMPLIES} »`, (await resumeDechets()) === `Déchets : ${RESUME_REMPLIES}. Ouvrir`, await resumeDechets());
  await noterHauteur(393, 'R2 : remplies, aucune collecte');

  /* UNE SORTE COCHÉE SOUS « AUCUN DÉPÔT » : la phrase REVIENT ; un lieu coché la fait TOMBER — et le devis revient à son départ. */
  await ouvrirLesDechets();
  await toucher(caseDechets('Bois'));
  await attendre(PAUSE_DEMO + 400);
  const d3 = await dechetsEnBase(OBJET_DECHETS);
  verifier(`« Bois » coché sous « ${AUCUN_DEPOT_DECHETS} » : la base dit ${JSON.stringify(d3 && d3.flux)}, et la phrase REVIENT`,
    !!d3 && JSON.stringify(d3.flux) === JSON.stringify(['bois']) && d3.sansDepot === true && (await texteLu()).includes(PARTENT_A_PART));
  await toucher(caseDechets(LIEU_DEMO_DECHETS));
  await attendre(PAUSE_DEMO + 400);
  const d4 = await dechetsEnBase(OBJET_DECHETS);
  verifier('le lieu coché : « Aucun dépôt » tombe, la phrase TOMBE, la base cite le lieu',
    !!d4 && d4.sansDepot === null && Array.isArray(d4.lieux) && d4.lieux.length === 1 && d4.lieux[0] === AVANT_2B5.lieux[0].id
    && !(await choisie(pastilleDechets(AUCUN_DEPOT_DECHETS))) && !(await texteLu()).includes(DEBUT_PARTENT));
  await fermerLesDechets();
  const d5 = await dechetsEnBase(OBJET_DECHETS);
  verifier('RIEN N’EST PERDU : la quantité (2 500 millièmes de m³), le coût (12 000 centimes), la réponse « Oui » n’ont pas bougé, et le '
    + `devis est revenu à son départ (${JSON.stringify(d5)})`,
  !!d5 && JSON.stringify({ ...d5, id: null }) === JSON.stringify({ ...d0, id: null }) && d5.id === d0.id);
  verifier(`la rangée : « Déchets : ${RESUME_REMPLIES}. Ouvrir »`, (await resumeDechets()) === `Déchets : ${RESUME_REMPLIES}. Ouvrir`,
    await resumeDechets());
  await noterHauteur(393, 'R2 : remplies, après');
  await page.setViewportSize({ width: 320, height: 852 });
  await attendre(600);
  await noterHauteur(320, 'R2 : remplies, après');
  await page.setViewportSize(tailleAvant);
  await attendre(400);
});

await section('2b-5 : « Déchets (mesure) » — « Corriger » et la garde de sortie, puis une écriture qui ne revient pas : la ligne d’état, « Réessayer », et la rangée qui ne bouge pas (§5.5)', async () => {
  const tailleAvant = page.viewportSize();
  await page.setViewportSize({ width: 393, height: 852 });
  await attendre(400);
  if (!(await dansLaSaisie())) { await allerAMesDevis(); await ouvrirLeDevis(OBJET_DECHETS); }
  /* UN « 0 » REFUSÉ, LA CARTE FERMÉE : la rangée le dit, la barre du bas est gardée. */
  await ouvrirLesDechets();
  const e0 = await ecrituresDemo();
  await viderEtTaper(parLibelle(CHAMP_QUANTITE_M3), '0');
  await quitterLeChamp(parLibelle(CHAMP_QUANTITE_M3));
  await toucher(parLibelle(RETOUR_DECHETS_DEVIS));
  await attendre(600);
  verifier(`la carte fermée sur un « 0 » refusé : AUCUNE écriture (${(await ecrituresDemo()) - e0}), la rangée dit « ${RESUME_REMPLIES} — pas enregistré »`,
    (await ecrituresDemo()) === e0 && (await resumeDechets()) === `Déchets : ${RESUME_REMPLIES} — pas enregistré. Ouvrir`, await resumeDechets());
  await noterHauteur(393, 'neuf : refusé à l’écran');
  await toucher(page.getByRole('tab', { name: 'Accueil' }));
  const bande = await jusqua(async () => (await texteLu()).includes(GARDE_QUANTITE), DELAI_ECRITURE + 3000);
  verifier(`la barre du bas : la garde NOMME « Quantité de déchets », et l’écran ne part pas`, !!bande && await dansLaSaisie());
  await capture('2b5-garde-quantite');
  await toucher(bouton('Corriger'));
  await page.getByText(TITRE_DECHETS, { exact: true }).first().waitFor({ timeout: 6000 });
  await attendre(800);
  const tq = await boiteDuTexte('Quantité estimée');
  verifier(`« Corriger » rouvre la carte SUR la quantité (titre à y = ${tq && Math.round(tq.y)}), le « 0 » refusé encore là, retour « ‹ Devis »`,
    !!tq && tq.y >= 0 && tq.bas <= tq.fenetre && net(await parLibelle(CHAMP_QUANTITE_M3).inputValue()) === '0'
    && (await parLibelle(RETOUR_DECHETS_DEVIS).count()) === 1);
  await viderEtTaper(parLibelle(CHAMP_QUANTITE_M3), '2,5');
  await quitterLeChamp(parLibelle(CHAMP_QUANTITE_M3));
  await fermerLesDechets();
  verifier(`rétabli : AUCUNE écriture (la base disait déjà 2,5 ; ${(await ecrituresDemo()) - e0}), la rangée sans « pas enregistré »`,
    (await ecrituresDemo()) === e0 && (await resumeDechets()) === `Déchets : ${RESUME_REMPLIES}. Ouvrir`, await resumeDechets());

  /* UNE ÉCRITURE QUI NE REVIENT PAS : la ligne d'état de la carte, puis la rangée. */
  await ouvrirLesDechets();
  await page.evaluate(() => { window.__opusSuspendreEcritures = true; });
  await toucher(caseDechets('Verre'));
  const enRoute = await jusqua(async () => (await texteLu()).includes('Enregistrement en cours…'), 3000);
  verifier('la case « Verre » partie : la ligne d’état de la carte dit « Enregistrement en cours… »', !!enRoute);
  const hEnRoute = await hauteurDechets();
  const rEnRoute = await resumeDechets();
  HAUTEURS_DECHETS[393].push(['neuf : en route', hEnRoute, rEnRoute.slice(10, 70)]);
  verifier(`…la rangée, dessous, dit « — enregistrement… » (« ${rEnRoute} »)`, rEnRoute === `Déchets : ${RESUME_REMPLIES} — enregistrement…. Ouvrir`
    || rEnRoute === `Déchets : ${RESUME_REMPLIES} — enregistrement… Ouvrir`, rEnRoute);
  const echec = await jusqua(async () => (await parLibelle(REESSAYER_DECHETS).count()) > 0, DELAI_ECRITURE + 5000);
  verifier(`l’écriture ne revient pas : la ligne d’état passe en échec, avec « Réessayer » (après ${DELAI_ECRITURE} ms)`, !!echec);
  const hEchec = await hauteurDechets();
  const rEchec = await resumeDechets();
  HAUTEURS_DECHETS[393].push(['neuf : en échec', hEchec, rEchec.slice(10, 70)]);
  verifier(`…la rangée dit « — pas enregistré » (« ${rEchec} »)`, rEchec === `Déchets : ${RESUME_REMPLIES} — pas enregistré. Ouvrir`, rEchec);
  await capture('2b5-ecriture-en-echec');
  await page.evaluate(() => { window.__opusSuspendreEcritures = false; });
  await toucher(parLibelle(REESSAYER_DECHETS));
  await jusqua(async () => (await parLibelle(REESSAYER_DECHETS).count()) === 0 && !(await texteLu()).includes('Enregistrement en cours…'), DELAI_ECRITURE + 3000);
  await attendre(PAUSE_DEMO + 400);
  const dv = await dechetsEnBase(OBJET_DECHETS);
  verifier(`« Réessayer » : l’écriture repart et revient, la base range « Verre » (${JSON.stringify(dv.flux)})`,
    (await parLibelle(REESSAYER_DECHETS).count()) === 0 && Array.isArray(dv.flux) && dv.flux.includes('verre'));
  await fermerLesDechets();
  verifier('la rangée revient au repos', (await resumeDechets()) === `Déchets : ${RESUME_REMPLIES}. Ouvrir`, await resumeDechets());
  await page.setViewportSize(tailleAvant);
  await attendre(400);
});

await section('2b-5 : les états des lieux dans la carte — en échec, en lecture (rien n’est dit), relus, vides (la démonstration lit une liste vide) — et la porte qui ouvre « Mon entreprise » SUR les lieux (§5.5, T12 bis, T25)', async () => {
  const tailleAvant = page.viewportSize();
  await page.setViewportSize({ width: 393, height: 852 });
  await attendre(400);
  if (await dansLaSaisie()) await quitterLaSaisie();
  await allerAMesDevis();
  /* EN ÉCHEC : la lecture du régime (qui porte les lieux) casse. */
  await page.evaluate(() => { window.__opusRegime.casser = true; window.__opusRegime.casses = 0; });
  await ouvrirLeDevis(OBJET_DECHETS);
  await jusqua(async () => (await resumeDechets()) === 'Déchets : Lieux de dépôt non lus. Ouvrir', 10000, 200);
  const rEchec = await resumeDechets();
  verifier(`la lecture des lieux en échec : la rangée dit « Lieux de dépôt non lus » — jamais « aucun lieu » (« ${rEchec} »)`,
    rEchec === 'Déchets : Lieux de dépôt non lus. Ouvrir', rEchec);
  HAUTEURS_DECHETS[393].push(['lieux non lus', await hauteurDechets(), rEchec.slice(10, 70)]);
  await ouvrirLesDechets();
  verifier(`EN ÉCHEC : « ${LIEUX_ECHEC} », « Réessayer » et la porte — ni case, ni « Aucun dépôt » (${await page.evaluate(() => window.__opusRegime.casses)} lecture(s) cassée(s))`,
    (await texteLu()).includes(LIEUX_ECHEC) && (await parLibelle(RELIRE_LIEUX).count()) === 1 && (await parLibelle(PORTE_LIEUX).count()) === 1
    && (await caseDechets(LIEU_DEMO_DECHETS).count()) === 0 && (await pastilleDechets(AUCUN_DEPOT_DECHETS).count()) === 0
    && !(await texteLu()).includes(LIEUX_VIDE));
  await capture('2b5-lieux-en-echec');
  await jugerLesDechets('la carte, lieux en échec');
  /* EN LECTURE : « Réessayer » relit — et la réponse est RETENUE (le crochet
     `__opusRegime.retenir` garde la suite que `lireRegime` pose sur la
     lecture), le temps de voir la rubrique pendant qu'elle se lit. */
  await page.evaluate(() => { window.__opusRegime.casser = false; window.__opusRegime.retenir = true; window.__opusRegime.retenues = []; });
  await toucher(parLibelle(RELIRE_LIEUX));
  const retenue = await jusqua(async () => (await page.evaluate(() => window.__opusRegime.retenues.length)) >= 1, 4000);
  await attendre(400);
  const tLecture = await texteLu();
  verifier('EN LECTURE : la rubrique des lieux ne dit RIEN — ni échec, ni « aucun lieu », ni case, ni « Aucun dépôt », ni porte',
    !!retenue && !tLecture.includes(LIEUX_ECHEC) && !tLecture.includes(LIEUX_VIDE) && (await caseDechets(LIEU_DEMO_DECHETS).count()) === 0
    && (await pastilleDechets(AUCUN_DEPOT_DECHETS).count()) === 0 && (await parLibelle(PORTE_LIEUX).count()) === 0
    && (await parLibelle(RELIRE_LIEUX).count()) === 0);
  await capture('2b5-lieux-en-lecture');
  await page.evaluate(() => { window.__opusRegime.retenir = false; window.__opusRegime.retenues.splice(0).forEach((f) => f()); });
  const relus = await jusqua(async () => (await caseDechets(LIEU_DEMO_DECHETS).count()) > 0, 8000, 200);
  verifier('…la réponse arrive : la case du lieu revient, cochée (le devis le cite toujours) — et l’aide des lieux est AFFICHÉE (CTL-1)',
    !!relus && (await coche(caseDechets(LIEU_DEMO_DECHETS))) && !(await texteLu()).includes(LIEUX_ECHEC)
    && (await texteLu()).includes(AIDE_LIEUX_CARTE));
  await fermerLesDechets();
  verifier(`…la rangée : « ${RESUME_REMPLIES} »`, (await resumeDechets()) === `Déchets : ${RESUME_REMPLIES}. Ouvrir`, await resumeDechets());
  await quitterLaSaisie();

  /* VIDE : la démonstration lit une liste VIDE (`__opusLieux.vider` : la
     copie de la fiche rend zéro lieu — sans rien retirer de la fiche). */
  await page.evaluate(() => { window.__opusLieux.vider = true; window.__opusLieux.vides = 0; });
  await ouvrirLeDevis(OBJET_DECHETS);
  await jusqua(async () => (await resumeDechets()) === 'Déchets : À compléter : lieu. Ouvrir', 6000);
  verifier(`une liste VIDE : le lieu cité n’existe plus pour Opus, la rangée dit « À compléter : lieu » (« ${await resumeDechets()} »)`,
    (await resumeDechets()) === 'Déchets : À compléter : lieu. Ouvrir', await resumeDechets());
  HAUTEURS_DECHETS[393].push(['lieux vides', await hauteurDechets(), (await resumeDechets()).slice(10, 70)]);
  await ouvrirLesDechets();
  verifier(`VIDE : « ${LIEUX_VIDE} », « Ajouter un lieu de dépôt », et « ${AUCUN_DEPOT_DECHETS} » — ni case, ni échec`,
    (await texteLu()).includes(LIEUX_VIDE) && (await parLibelle(AJOUTER_LIEU_CARTE).count()) === 1
    && (await pastilleDechets(AUCUN_DEPOT_DECHETS).count()) === 1 && (await caseDechets(LIEU_DEMO_DECHETS).count()) === 0
    && !(await texteLu()).includes(LIEUX_ECHEC));
  await capture('2b5-lieux-vides');
  /* LA PORTE : la carte s'enregistre, « Mon entreprise » s'ouvre SUR les lieux, en édition. */
  await toucher(parLibelle(AJOUTER_LIEU_CARTE));
  await parLibelle('Fermer « Mon entreprise »').waitFor({ timeout: 6000 });
  await attendre(1200);
  const tl = await boiteDuTexte(TITRE_LIEUX_ME);
  verifier(`« Ajouter un lieu de dépôt » ouvre « Mon entreprise » SUR « ${TITRE_LIEUX_ME} » (y = ${tl && Math.round(tl.y)}, fenêtre ${tl && tl.fenetre}), qui dit la liste vide`,
    !!tl && tl.y >= 0 && tl.bas <= tl.fenetre && (await texteLu()).includes(VIDE_LIEUX_ME)
    && (await bouton('Ajouter un lieu de dépôt').count()) === 1);
  await capture('2b5-mon-entreprise-lieux-vides');
  await page.evaluate(() => { window.__opusLieux.vider = false; });
  await toucher(parLibelle('Fermer « Mon entreprise »'));
  await jusqua(async () => (await parLibelle('Fermer « Mon entreprise »').count()) === 0, 4000);
  const revenus = await jusqua(async () => (await caseDechets(LIEU_DEMO_DECHETS).count()) > 0, 8000, 300);
  verifier('« Mon entreprise » refermée : la carte est TOUJOURS là, et les lieux relus reviennent (la case, cochée)',
    !!revenus && (await page.getByText(TITRE_DECHETS, { exact: true }).count()) > 0 && (await coche(caseDechets(LIEU_DEMO_DECHETS))));
  await fermerLesDechets();
  verifier(`…la rangée : « ${RESUME_REMPLIES} »`, (await resumeDechets()) === `Déchets : ${RESUME_REMPLIES}. Ouvrir`, await resumeDechets());
  await quitterLaSaisie();
  await page.setViewportSize(tailleAvant);
  await attendre(400);
});

/* RELECTURE ÉCRAN-3 DU 21/11 : une lecture des lieux EN COURS n'est jamais
   dite « en échec ». Deux chemins mesurés par la contradiction :
     1. « Mon entreprise » ouverte puis fermée, la relecture de la fermeture
        RETENUE (un réseau lent) — avant, la carte disait « n'ont pas pu
        être lus » et offrait « Réessayer », que la case remplaçait sans
        transition ; « Mon entreprise » remonte désormais les lieux qu'elle
        vient de lire, avec le régime ;
     2. une vraie panne, la porte « Mes lieux de dépôt », « Mon entreprise »
        fermée pendant que sa relecture est retenue, puis sa LECTURE revient
        après la fermeture (ce que fait `lireFiche`, sans garde de démontage)
        — son régime jetait la relecture en route : la carte ne doit jamais
        rester sans liste ET sans lecture. La lecture tardive est rejouée
        par la fonction même que « Mon entreprise » reçoit, avec ce que
        `lireFiche` lui passe (la fiche, ses lieux). */
const rubriqueDesLieuxDitEchec = async () => (await texteLu()).includes(LIEUX_ECHEC) || (await parLibelle(RELIRE_LIEUX).count()) > 0;
await section('2b-5 : une lecture des lieux EN COURS n’est jamais dite « en échec » — après « Mon entreprise » (relecture retenue), et quand sa lecture revient APRÈS sa fermeture (relecture ÉCRAN-3)', async () => {
  const tailleAvant = page.viewportSize();
  await page.setViewportSize({ width: 393, height: 852 });
  await attendre(400);
  if (await dansLaSaisie()) await quitterLaSaisie();
  /* 1. */
  await toucher(page.getByRole('tab', { name: 'Profil' }));
  await attendre(900);
  await toucher(parLibelle('Mon entreprise : identité et informations de devis'));
  await parLibelle('Fermer « Mon entreprise »').waitFor({ timeout: 6000 });
  await attendre(1500);
  await page.evaluate(() => { window.__opusRegime.retenir = true; window.__opusRegime.retenues = []; });
  await toucher(parLibelle('Fermer « Mon entreprise »'));
  await jusqua(async () => (await parLibelle('Fermer « Mon entreprise »').count()) === 0, 4000);
  await attendre(500);
  await allerAMesDevis();
  await ouvrirLeDevis(OBJET_DECHETS);
  await attendre(800);
  const retenues1 = await page.evaluate(() => window.__opusRegime.retenues.length);
  const r1 = await resumeDechets();
  await ouvrirLesDechets();
  await page.getByText('Où les déposerez-vous ?', { exact: true }).first().scrollIntoViewIfNeeded();
  await attendre(400);
  verifier(`1. « Mon entreprise » fermée, sa relecture RETENUE (${retenues1}) : la carte ne dit PAS « ${LIEUX_ECHEC} », n’offre pas « Réessayer », et montre la case du lieu, cochée — les lieux que « Mon entreprise » vient de lire (la rangée : « ${r1} »)`,
    retenues1 >= 1 && !(await rubriqueDesLieuxDitEchec()) && (await caseDechets(LIEU_DEMO_DECHETS).count()) === 1
    && (await coche(caseDechets(LIEU_DEMO_DECHETS))) && r1 === `Déchets : ${RESUME_REMPLIES}. Ouvrir`);
  await capture('2b5-ecran3-relecture-retenue');
  await page.evaluate(() => { window.__opusRegime.retenir = false; window.__opusRegime.retenues.splice(0).forEach((f) => f()); });
  await attendre(600);
  verifier('…la relecture relâchée : toujours la case, cochée, et jamais l’échec',
    !(await rubriqueDesLieuxDitEchec()) && (await coche(caseDechets(LIEU_DEMO_DECHETS))));
  await fermerLesDechets();
  await quitterLaSaisie();

  /* 2. */
  await allerAMesDevis();
  await page.evaluate(() => { window.__opusRegime.casser = true; window.__opusRegime.casses = 0; });
  await ouvrirLeDevis(OBJET_DECHETS);
  await jusqua(async () => (await resumeDechets()) === 'Déchets : Lieux de dépôt non lus. Ouvrir', 10000, 200);
  await ouvrirLesDechets();
  await page.getByText('Où les déposerez-vous ?', { exact: true }).first().scrollIntoViewIfNeeded();
  await attendre(400);
  const vraiEchec = await rubriqueDesLieuxDitEchec();
  await page.evaluate(() => { window.__opusRegime.casser = false; });
  await toucher(parLibelle(PORTE_LIEUX));
  await parLibelle('Fermer « Mon entreprise »').waitFor({ timeout: 6000 });
  await attendre(1200);
  const pris = await page.evaluate(() => {
    const el = document.querySelector('[aria-label="Fermer « Mon entreprise »"]');
    const k = el && Object.keys(el).find((x) => x.startsWith('__reactFiber$'));
    let f = k ? el[k] : null;
    while (f && !(f.memoizedProps && typeof f.memoizedProps.surEmetteur === 'function')) f = f.return;
    if (!f) return false;
    window.__surEmetteurGarde = f.memoizedProps.surEmetteur;
    return true;
  });
  await page.evaluate(() => { window.__opusRegime.retenir = true; window.__opusRegime.retenues = []; });
  await toucher(parLibelle('Fermer « Mon entreprise »'));
  await jusqua(async () => (await parLibelle('Fermer « Mon entreprise »').count()) === 0, 4000);
  await attendre(300);
  const retenues2 = await page.evaluate(() => window.__opusRegime.retenues.length);
  /* La lecture de « Mon entreprise » revient APRÈS la fermeture : la même
     fonction, avec ce que `lireFiche` lui passe. */
  await page.evaluate(async () => {
    const f = await window.__opusModule('src/lib/api.js').monEmetteur();
    /* 2b-6 (§3.7 bis) : la seconde moitié est un OBJET, comme `listesLues(d)`
       de `MonEntreprise` — les lieux, les signes de qualité, les sous-traitants. */
    window.__surEmetteurGarde(f.emetteur || null, {
      lieux: Array.isArray(f.lieux) ? f.lieux : null,
      labels: Array.isArray(f.labels) ? f.labels : null,
      sousTraitants: Array.isArray(f.sousTraitants) ? f.sousTraitants : null,
    });
  });
  await attendre(200);
  await page.evaluate(() => { window.__opusRegime.retenir = false; window.__opusRegime.retenues.splice(0).forEach((f) => f()); });
  await attendre(3000);
  verifier(`2. une vraie panne (« ${LIEUX_ECHEC} » : ${vraiEchec}), la porte, « Mon entreprise » fermée (relecture retenue : ${retenues2}), puis sa lecture revenue APRÈS la fermeture (fonction prise : ${pris}) : la carte n’est jamais muette — la case du lieu, cochée, sans échec ni « Réessayer »`,
    vraiEchec && pris && retenues2 >= 1 && !(await rubriqueDesLieuxDitEchec())
    && (await caseDechets(LIEU_DEMO_DECHETS).count()) === 1 && (await coche(caseDechets(LIEU_DEMO_DECHETS))));
  await capture('2b5-ecran3-lecture-tardive');
  await page.evaluate(() => { delete window.__surEmetteurGarde; });
  await fermerLesDechets();
  await quitterLaSaisie();
  await page.setViewportSize(tailleAvant);
  await attendre(400);
});

/* RELECTURE BASE-R1 / ÉCRAN-1 DU 21/11 : DIX LIEUX AU PLUS PAR DEVIS. Dix
   lieux de plus rangés par la porte de l'application (onze avec celui de la
   démonstration) ; le devis de mesure cite le lieu de démonstration ; neuf
   appuis le portent à dix ; le onzième n'écrit RIEN, la phrase se MONTRE à
   la place de la faute des lieux, la case reste décochée, et la garde de
   sortie ne se déclenche pas. Puis tout est rendu : neuf lieux décochés, les
   dix lieux d'essai retirés — la section suivante compte UN lieu. */
await section('2b-5 : dix lieux au plus par devis — le onzième n’écrit rien, la carte dit pourquoi, la garde de sortie ne se déclenche pas (relecture BASE-R1 / ÉCRAN-1)', async () => {
  const tailleAvant = page.viewportSize();
  await page.setViewportSize({ width: 393, height: 852 });
  await attendre(400);
  if (await dansLaSaisie()) await quitterLaSaisie();
  const ajoutes = await page.evaluate(async () => {
    const api = window.__opusModule('src/lib/api.js');
    const ids = [];
    for (let i = 1; i <= 10; i += 1) {
      const pose = await api.enregistrerLieuDepot({
        raison_sociale: `Plafond essai ${String(i).padStart(2, '0')}`, adresse: `${i} rue de la Mesure`, code_postal: '13410',
        ville: 'Lambesc', type_installation: 'decheterie_pro', libelle: null,
      });
      ids.push(pose.id);
    }
    return ids;
  });
  exiger(Array.isArray(ajoutes) && ajoutes.length === 10, 'dix lieux d’essai rangés par la porte de l’application');
  await allerAMesDevis();
  await ouvrirLeDevis(OBJET_DECHETS);
  await jusqua(async () => (await resumeDechets()) === `Déchets : ${RESUME_REMPLIES}. Ouvrir`, 8000, 200);
  await ouvrirLesDechets();
  const essai = (i) => caseDechets(`Plafond essai ${String(i).padStart(2, '0')}`);
  for (let i = 1; i <= 9; i += 1) {
    await essai(i).scrollIntoViewIfNeeded();
    await toucher(essai(i));
    await attendre(PAUSE_DEMO + 200);
  }
  await ecrituresEnRepos();
  await attendre(PAUSE_DEMO + 400);
  const d10 = await dechetsEnBase(OBJET_DECHETS);
  verifier(`neuf appuis : DIX lieux dans le devis (${d10 && d10.lieux && d10.lieux.length}), et pas de phrase de plafond`,
    !!d10 && Array.isArray(d10.lieux) && d10.lieux.length === 10 && !(await texteLu()).includes(PLAFOND_LIEUX));
  const e0 = await ecrituresDemo();
  await essai(10).scrollIntoViewIfNeeded();
  await toucher(essai(10));
  await attendre(PAUSE_DEMO + 600);
  const d11 = await dechetsEnBase(OBJET_DECHETS);
  const t11 = await texteLu();
  /* VISIBLE sans défiler : DANS le cadre du contenu qui défile (la barre
     d'onglets couvre le bas de la fenêtre ; un texte rogné par le cadre
     garde une boîte « dans la fenêtre »). */
  const vuPlafond = await page.evaluate((d) => {
    const plat = (x) => (x || '').replace(/[\u00a0\u202f]/g, ' ').replace(/\s+/g, ' ').trim();
    const e = [...document.querySelectorAll('div, span')].find((x) => x.children.length === 0 && plat(x.innerText) === plat(d)
      && !x.closest('[aria-hidden="true"]'));
    if (!e) return null;
    let c = e.parentElement;
    while (c && !/(auto|scroll)/.test(getComputedStyle(c).overflowY)) c = c.parentElement;
    const b = e.getBoundingClientRect();
    const k = c ? c.getBoundingClientRect() : { top: 0, bottom: window.innerHeight };
    return { y: Math.round(b.top), bas: Math.round(b.bottom), haut: Math.round(k.top), fin: Math.round(k.bottom) };
  }, PLAFOND_LIEUX);
  verifier(`le onzième : AUCUNE écriture (${(await ecrituresDemo()) - e0}), toujours dix lieux en base, la case NON cochée, « ${PLAFOND_LIEUX} » AFFICHÉE et VISIBLE sans défiler (${JSON.stringify(vuPlafond)}), et jamais « mettez Opus à jour »`,
    (await ecrituresDemo()) === e0 && !!d11 && d11.lieux.length === 10 && !(await coche(essai(10)))
    && t11.includes(PLAFOND_LIEUX) && !/mettez Opus à jour/.test(t11)
    && !!vuPlafond && vuPlafond.y >= vuPlafond.haut && vuPlafond.bas <= vuPlafond.fin);
  await capture('2b5-plafond-des-lieux');
  /* La garde de sortie : la carte se ferme, la saisie se quitte, sans bande. */
  await fermerLesDechets();
  verifier('…la carte refermée, la rangée ne dit ni « pas enregistré » ni « enregistrement… »',
    (await resumeDechets()) === `Déchets : ${RESUME_REMPLIES}. Ouvrir`, await resumeDechets());
  await quitterLaSaisie();
  verifier('…et la saisie se quitte sans que la garde de sortie se déclenche', !(await dansLaSaisie()));
  /* Tout rendre : neuf lieux décochés (le devis ne cite plus que le lieu de
     démonstration), puis les dix lieux d'essai retirés. */
  await ouvrirLeDevis(OBJET_DECHETS);
  await jusqua(async () => (await resumeDechets()) === `Déchets : ${RESUME_REMPLIES}. Ouvrir`, 8000, 200);
  await ouvrirLesDechets();
  await essai(1).scrollIntoViewIfNeeded();
  await toucher(essai(1));
  await attendre(PAUSE_DEMO + 300);
  verifier('décocher à dix : la phrase du plafond tombe', !(await texteLu()).includes(PLAFOND_LIEUX));
  for (let i = 2; i <= 9; i += 1) {
    await essai(i).scrollIntoViewIfNeeded();
    await toucher(essai(i));
    await attendre(PAUSE_DEMO + 200);
  }
  await fermerLesDechets();
  await quitterLaSaisie();
  await page.evaluate(async (ids) => {
    const api = window.__opusModule('src/lib/api.js');
    for (const id of ids) {
      await api.retirerLieuDepot(id);
    }
  }, ajoutes);
  const dFin = await dechetsEnBase(OBJET_DECHETS);
  const lieuxFin = await lieuxDemo();
  exiger(!!dFin && Array.isArray(dFin.lieux) && dFin.lieux.length === 1 && Array.isArray(lieuxFin) && lieuxFin.length === 1,
    `tout est rendu : le devis de mesure cite UN lieu (${JSON.stringify(dFin && dFin.lieux)}), la fiche en compte UN (${lieuxFin && lieuxFin.length})`);
  await page.setViewportSize(tailleAvant);
  await attendre(400);
});

/* LA BASE ADRESSE, POSÉE PAR UNE ROUTE (le navigateur d'essai ne la joint
   pas) : une adresse fictive, sur la commune du lieu de démonstration. */
const BAN_ESSAI_2B5 = {
  type: 'FeatureCollection',
  features: [{
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [5.26, 43.65] },
    properties: {
      label: '12 Route de la Mesure 13410 Lambesc', score: 0.95, housenumber: '12', id: '13050_essai_00012',
      name: '12 Route de la Mesure', postcode: '13410', citycode: '13050', city: 'Lambesc',
      context: '13, Bouches-du-Rhône, Provence-Alpes-Côte d’Azur', type: 'housenumber', street: 'Route de la Mesure',
    },
  }],
};

await section('2b-5 : « Mon entreprise » → les lieux de dépôt — lire, ajouter (la Base Adresse), la croix pendant un envoi, quitter sans enregistrer, un lieu cité puis retiré en deux appuis : son point revient (§5.5, T10)', async () => {
  const tailleAvant = page.viewportSize();
  await page.setViewportSize({ width: 393, height: 852 });
  await attendre(400);
  if (await dansLaSaisie()) await quitterLaSaisie();
  await page.route('**/api-adresse.data.gouv.fr/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(BAN_ESSAI_2B5) }));
  /* EN LECTURE : le bloc, le lieu, son type, son adresse, « Modifier mes lieux de dépôt ». */
  await toucher(page.getByRole('tab', { name: 'Profil' }));
  await attendre(900);
  await toucher(parLibelle('Mon entreprise : identité et informations de devis'));
  await parLibelle('Fermer « Mon entreprise »').waitFor({ timeout: 6000 });
  await attendre(1200);
  const tR = await texteLu();
  verifier(`en lecture : « ${TITRE_LIEUX_ME} », « ${LIEU_DEMO_DECHETS} », « Déchèterie professionnelle », « 3 Chemin de la Démonstration, 13410 Lambesc »`,
    tR.includes(TITRE_LIEUX_ME) && tR.includes(LIEU_DEMO_DECHETS) && tR.includes('Déchèterie professionnelle')
    && tR.includes('3 Chemin de la Démonstration, 13410 Lambesc') && (await bouton('Modifier mes lieux de dépôt').count()) === 1);
  await amenerAuTexte(TITRE_LIEUX_ME);
  await capture('2b5-mon-entreprise-lecture');
  await toucher(bouton('Modifier mes lieux de dépôt'));
  await attendre(1200);
  const tl = await boiteDuTexte(TITRE_LIEUX_ME);
  verifier(`« Modifier mes lieux de dépôt » : l’édition s’ouvre SUR les lieux (y = ${tl && Math.round(tl.y)}), une rangée par lieu, et « Ajouter un lieu de dépôt »`,
    !!tl && tl.y >= 0 && tl.bas <= tl.fenetre
    && (await bouton(`${LIEU_DEMO_DECHETS}, Déchèterie professionnelle, Lambesc. Modifier ce lieu de dépôt`).count()) === 1
    && (await bouton('Ajouter un lieu de dépôt').count()) === 1);
  await jugerCibles('« Mon entreprise », les lieux en édition', (c) => c.dansModale);
  /* AJOUTER : la Base Adresse remplit le code postal et la commune ; rien n'est coché d'office. */
  await toucher(bouton('Ajouter un lieu de dépôt'));
  await page.getByText('Ajouter un lieu de dépôt', { exact: true }).first().waitFor({ timeout: 5000 });
  await attendre(500);
  verifier('le formulaire : AUCUN type coché d’office', (await page.locator('[role="radio"][aria-checked="true"]').count()) === 0);
  const tForm = await texteLu();
  verifier('…et ses trois aides AFFICHÉES — la loi, dite EXACTE (DROIT-R4), la raison sociale, l’adresse (CTL-1)',
    AIDES_FORMULAIRE_LIEU.every((a) => tForm.includes(a)),
    AIDES_FORMULAIRE_LIEU.filter((a) => !tForm.includes(a)).map((a) => a.slice(0, 50)).join(' | ') || 'les trois');
  await viderEtTaper(page.getByPlaceholder('Le nom de l’exploitant').first(), RAISON_ESSAI);
  await viderEtTaper(page.getByPlaceholder('N° et rue').first(), '12 route de la');
  const sugg = await jusqua(async () => (await page.getByText('12 Route de la Mesure 13410 Lambesc', { exact: true }).count()) > 0, 6000);
  verifier('la Base Adresse (par la route) propose l’adresse ENTIÈRE', !!sugg);
  await toucher(page.getByText('12 Route de la Mesure 13410 Lambesc', { exact: true }).first());
  await attendre(600);
  verifier('un appui : la rue seule dans son champ, le code postal et la commune remplis',
    (await page.getByPlaceholder('N° et rue').first().inputValue()) === '12 Route de la Mesure'
    && (await page.getByPlaceholder('Code postal').first().inputValue()) === '13410'
    && (await page.getByPlaceholder('Commune').first().inputValue()) === 'Lambesc');
  await toucher(page.getByRole('radio', { name: 'Déchèterie publique', exact: true }));
  await jugerCibles('le formulaire d’un lieu de dépôt', (c) => c.dansModale);
  await capture('2b5-lieu-formulaire');
  const l0 = await page.evaluate(() => window.__opusEcrituresLieux);
  await toucher(bouton('Enregistrer ce lieu'));
  const enregistre = await jusqua(async () => (await texteLu()).includes(LIEU_ENREGISTRE), 6000);
  const lieux1 = await lieuxDemo();
  const ajoute = (lieux1 || []).find((x) => x.raison_sociale === RAISON_ESSAI);
  verifier(`« Enregistrer ce lieu » : UNE écriture (${(await page.evaluate(() => window.__opusEcrituresLieux)) - l0}), « ${LIEU_ENREGISTRE} », deux lieux, le nouveau à Lambesc, type « decheterie_publique »`,
    !!enregistre && (await page.evaluate(() => window.__opusEcrituresLieux)) - l0 === 1 && Array.isArray(lieux1) && lieux1.length === 2
    && !!ajoute && ajoute.code_postal === '13410' && ajoute.ville === 'Lambesc' && ajoute.adresse === '12 Route de la Mesure'
    && ajoute.type_installation === 'decheterie_publique');
  /* Le retour défile vers la section, ANIMÉ (`tenterDefilement`) : on le
     laisse finir avant de mesurer. */
  await attendre(1200);
  const tl2 = await boiteDuTexte(TITRE_LIEUX_ME);
  verifier(`…et le retour se fait SUR la section des lieux (y = ${tl2 && Math.round(tl2.y)}), avec la rangée du nouveau lieu`,
    !!tl2 && tl2.y >= -20 && tl2.y < tl2.fenetre
    && (await bouton(`${RAISON_ESSAI}, Déchèterie publique, Lambesc. Modifier ce lieu de dépôt`).count()) === 1);
  /* LA CROIX PENDANT UN ENVOI : la fenêtre ne se ferme pas, elle dit pourquoi. */
  await toucher(bouton(`${RAISON_ESSAI}, Déchèterie publique, Lambesc. Modifier ce lieu de dépôt`));
  await page.getByText('Modifier ce lieu de dépôt', { exact: true }).first().waitFor({ timeout: 5000 });
  await viderEtTaper(page.getByPlaceholder('Le nom de l’exploitant').first(), RAISON_ESSAI_2);
  await page.evaluate(() => { window.__opusPauseLieux = 3500; });
  await toucher(bouton('Enregistrer ce lieu'));
  await toucher(parLibelle('Fermer « Mon entreprise »'));
  const attendez = (await texteLu()).includes(ATTENDEZ_ME);
  verifier(`la croix PENDANT l’envoi : « Mon entreprise » reste ouverte et dit « ${ATTENDEZ_ME.slice(0, 40)}… » — pas de « Quitter sans enregistrer »`,
    attendez && (await parLibelle('Fermer « Mon entreprise »').count()) === 1 && (await bouton('Quitter sans enregistrer').count()) === 0);
  await capture('2b5-croix-pendant-envoi');
  await jusqua(async () => (await texteLu()).includes(LIEU_ENREGISTRE)
    && (await bouton(`${RAISON_ESSAI_2}, Déchèterie publique, Lambesc. Modifier ce lieu de dépôt`).count()) === 1, 8000);
  await page.evaluate(() => { window.__opusPauseLieux = null; });
  verifier('…l’envoi aboutit : le lieu porte son nouveau nom', ((await lieuxDemo()) || []).some((x) => x.raison_sociale === RAISON_ESSAI_2));
  /* QUITTER SANS ENREGISTRER : une frappe non enregistrée, la croix — la bande. */
  await toucher(bouton(`${RAISON_ESSAI_2}, Déchèterie publique, Lambesc. Modifier ce lieu de dépôt`));
  await page.getByText('Modifier ce lieu de dépôt', { exact: true }).first().waitFor({ timeout: 5000 });
  await viderEtTaper(page.getByPlaceholder('Le nom de l’exploitant').first(), 'Autre nom');
  await toucher(parLibelle('Fermer « Mon entreprise »'));
  verifier('une frappe non enregistrée, la croix : « Quitter sans enregistrer » s’offre, rien n’est écrit',
    (await bouton('Quitter sans enregistrer').count()) === 1 && ((await lieuxDemo()) || []).some((x) => x.raison_sociale === RAISON_ESSAI_2));
  await toucher(bouton('Annuler'));
  await attendre(1400);
  const tl3 = await boiteDuTexte(TITRE_LIEUX_ME);
  verifier(`« Annuler » : retour SUR la section des lieux (y = ${tl3 && Math.round(tl3.y)}), le lieu inchangé`,
    !!tl3 && tl3.y >= -20 && tl3.y < tl3.fenetre
    && (await bouton(`${RAISON_ESSAI_2}, Déchèterie publique, Lambesc. Modifier ce lieu de dépôt`).count()) === 1);
  await toucher(parLibelle('Fermer « Mon entreprise »'));
  await jusqua(async () => (await parLibelle('Fermer « Mon entreprise »').count()) === 0, 4000);
  verifier('…et la croix ferme, sans bande (rien n’attend)', (await parLibelle('Fermer « Mon entreprise »').count()) === 0);

  /* UN LIEU CITÉ, PUIS RETIRÉ (T10) : « Déchets (mesure) » ne cite que le nouveau. */
  const nouveau = ((await lieuxDemo()) || []).find((x) => x.raison_sociale === RAISON_ESSAI_2);
  await allerAMesDevis();
  await ouvrirLeDevis(OBJET_DECHETS);
  await ouvrirLesDechets();
  await toucher(caseDechets(RAISON_ESSAI_2));
  await toucher(caseDechets(LIEU_DEMO_DECHETS));
  await attendre(PAUSE_DEMO + 400);
  await fermerLesDechets();
  const dn = await dechetsEnBase(OBJET_DECHETS);
  verifier(`le brouillon ne cite plus que « ${RAISON_ESSAI_2} » (${JSON.stringify(dn.lieux)})`, !!nouveau && JSON.stringify(dn.lieux) === JSON.stringify([nouveau.id]));
  await quitterLaSaisie();
  await toucher(page.getByRole('tab', { name: 'Profil' }));
  await attendre(900);
  await toucher(parLibelle('Mon entreprise : identité et informations de devis'));
  await parLibelle('Fermer « Mon entreprise »').waitFor({ timeout: 6000 });
  await attendre(1000);
  await toucher(bouton('Modifier mes lieux de dépôt'));
  await attendre(1000);
  await toucher(bouton(`${RAISON_ESSAI_2}, Déchèterie publique, Lambesc. Modifier ce lieu de dépôt`));
  await page.getByText('Modifier ce lieu de dépôt', { exact: true }).first().waitFor({ timeout: 5000 });
  await toucher(bouton('Retirer ce lieu'));
  verifier('« Retirer ce lieu » : le PREMIER appui ne retire rien — il demande, et dit ce que cela coûte',
    (await bouton('Confirmer le retrait de ce lieu. Les brouillons qui le citent le perdront.').count()) === 1
    && (await texteLu()).includes('Les brouillons qui le citent le perdront.') && ((await lieuxDemo()) || []).length === 2);
  await capture('2b5-retrait-premier-appui');
  await toucher(bouton('Confirmer le retrait de ce lieu. Les brouillons qui le citent le perdront.'));
  const retire = await jusqua(async () => (await texteLu()).includes(LIEU_RETIRE), 6000);
  verifier(`le second : « ${LIEU_RETIRE} », un seul lieu, celui de la démonstration`,
    !!retire && JSON.stringify(((await lieuxDemo()) || []).map((x) => x.id)) === JSON.stringify([AVANT_2B5.lieux[0].id]));
  await toucher(parLibelle('Fermer « Mon entreprise »'));
  await jusqua(async () => (await parLibelle('Fermer « Mon entreprise »').count()) === 0, 4000);
  await allerAMesDevis();
  await ouvrirLeDevis(OBJET_DECHETS);
  const dOrphelin = await dechetsEnBase(OBJET_DECHETS);
  verifier(`le brouillon GARDE l’identifiant retiré (${JSON.stringify(dOrphelin.lieux)}), que plus rien ne compte : la rangée dit « À compléter : lieu »`,
    JSON.stringify(dOrphelin.lieux) === JSON.stringify([nouveau.id]) && (await resumeDechets()) === 'Déchets : À compléter : lieu. Ouvrir', await resumeDechets());
  await ouvrirLaListe();
  verifier('…et le point « La loi » revient', (await texteLu()).includes(POINT_DECHETS_LOI));
  await fermerLaListe();
  await ouvrirLesDechets();
  await toucher(caseDechets(LIEU_DEMO_DECHETS));
  await attendre(PAUSE_DEMO + 400);
  await fermerLesDechets();
  const dRepris = await dechetsEnBase(OBJET_DECHETS);
  verifier(`un appui sur une case : l’identifiant orphelin DISPARAÎT, seul le lieu de démonstration reste (${JSON.stringify(dRepris.lieux)})`,
    JSON.stringify(dRepris.lieux) === JSON.stringify([AVANT_2B5.lieux[0].id]) && (await resumeDechets()) === `Déchets : ${RESUME_REMPLIES}. Ouvrir`);
  await quitterLaSaisie();
  await page.unroute('**/api-adresse.data.gouv.fr/**');
  await page.setViewportSize(tailleAvant);
  await attendre(400);
});

await section('2b-5 : la hauteur de la rangée « Déchets » ne bouge jamais — à 393, puis à 320, dans tous les états mesurés (§5.5, T24)', async () => {
  for (const largeur of [393, 320]) {
    const hs = HAUTEURS_DECHETS[largeur];
    noter(`${largeur} : les hauteurs de la rangée`, JSON.stringify(hs));
    const valeurs = [...new Set(hs.map(([, h]) => h))];
    verifier(`${largeur} : ${hs.length} état(s) mesuré(s), UNE hauteur (${valeurs.join(', ')})`,
      hs.length >= (largeur === 393 ? 8 : 2) && valeurs.length === 1 && valeurs[0] > 0);
  }
});

await section('2b-5 : l’invariant — le brouillon de mesure supprimé, les brouillons, le lieu de dépôt et les déchets des devis de démonstration rendus à l’identique (§5.5)', async () => {
  await allerAMesDevis();
  await ouvrirLeDevis(OBJET_DECHETS);
  await toucher(bouton('Supprimer ce brouillon'));
  await toucher(bouton('Confirmer la suppression de ce brouillon'));
  await jusqua(async () => !(await dansLaSaisie()), 6000);
  verifier(`le brouillon « ${OBJET_DECHETS} » est supprimé`, !(await texte()).includes(OBJET_DECHETS));
  const objets = await brouillonsDeMesDevis();
  noter('les brouillons après les sections 2b-5', JSON.stringify(objets));
  verifier(`les sections 2b-5 ne laissent aucun brouillon : ${BROUILLONS_AVANT_2B5.liste ? BROUILLONS_AVANT_2B5.liste.length : '?'} avant, ${objets.length} après, les mêmes`,
    Array.isArray(BROUILLONS_AVANT_2B5.liste) && JSON.stringify([...objets].sort()) === JSON.stringify([...BROUILLONS_AVANT_2B5.liste].sort()));
  const lieux = await lieuxDemo();
  verifier('le lieu de dépôt de démonstration : IDENTIQUE (identifiant, nom, adresse, type, date)', JSON.stringify(lieux) === JSON.stringify(AVANT_2B5.lieux),
    JSON.stringify([AVANT_2B5.lieux, lieux]));
  const ecarts = [];
  for (const o of DEVIS_SUIVIS_2B5) {
    const d = await dechetsEnBase(o);
    if (JSON.stringify(d) !== JSON.stringify(AVANT_2B5.devis[o])) ecarts.push(`${o} : ${JSON.stringify([AVANT_2B5.devis[o], d])}`);
  }
  verifier(`les déchets de « Rénovation », « Muret » et « Terrasse » : identiques (${ecarts.length} écart(s))`, ecarts.length === 0, ecarts.join(' | '));
});

/* ======================================================================== */
/*  2b-6 — LA CARTE « ÉNERGIE ET LABEL RGE », SA RANGÉE ET SON POINT       */
/* ======================================================================== */
/* Les textes (annexes A.1, A.3, A.4, A.6), EN TOUTES LETTRES : une copie
   importée de `devis.js` ne verrait pas une phrase changée là-bas. Les
   espaces insécables de l'amende se lisent en espaces ordinaires (`net`). */
const OBJET_ENERGIE = 'Énergie (mesure)';
const TITRE_ENERGIE = 'Énergie et label RGE';
const RETOUR_ENERGIE_DEVIS = 'Enregistrer l’énergie et le label RGE et revenir au devis';
const RETOUR_ENERGIE_LISTE = 'Enregistrer l’énergie et le label RGE et revenir à ce qu’il manque pour remettre ce devis';
const INTRO_ENERGIE = 'Pour des travaux d’économies d’énergie ou d’énergie renouvelable chez un client qui commande à titre privé, la '
  + 'loi demande de dire sur le devis si vous détenez un label RGE, et qui fera les travaux.';
const ENTREPRISE_ENERGIE = 'Ce client commande pour son entreprise : la loi ne demande pas ces mentions. Ce que vous avez déjà écrit '
  + 'est gardé.';
const SOUS_TITRE_ENERGIE = 'Pour les droits de votre client';
const QUESTION_ENERGIE = 'Quels travaux d’économies d’énergie ou d’énergie renouvelable ce devis comporte-t-il ?';
const AUCUN_TRAVAUX = 'Aucun de ces travaux';
const TRAVAUX_RETIRES = 'Les travaux cochés ont été retirés.';
const TITRE_LABEL = 'Votre label RGE';
const TITRE_SOUS_TRAITANCE = 'Sous-traitance';
const ABSENT_LABEL = 'Aucun de vos signes de qualité ne porte ces travaux.';
const DECLARATION_LABEL = 'Je ne détiens pas de label RGE pour ces travaux';
const LABELS_ECHEC = 'Vos signes de qualité n’ont pas pu être lus.';
const LABELS_VIDE = 'Vous n’avez déclaré aucun signe de qualité.';
const ST_ECHEC = 'Vos sous-traitants n’ont pas pu être lus.';
const ST_VIDE = 'Vous n’avez encore aucun sous-traitant.';
const LESQUELLES = 'Laquelle, ou lesquelles ?';
const PLAFOND_ST = 'Dix sous-traitants au plus par devis : décochez-en un pour en choisir un autre.';
const PORTE_SIGNES = 'Mes signes de qualité : ouvrir « Mon entreprise » sur vos signes de qualité';
const PORTE_ST = 'Mes sous-traitants : ouvrir « Mon entreprise » sur vos sous-traitants';
const AJOUTER_ST_CARTE = 'Ajouter un sous-traitant : ouvrir « Mon entreprise » sur vos sous-traitants';
const RELIRE_SIGNES = 'Relire vos signes de qualité';
const RELIRE_ST = 'Relire vos sous-traitants';
const AMENDE_LABEL = 'Pour un client qui commande à titre privé, sans ces informations, le contrat est nul, et votre entreprise '
  + 's’expose à une amende administrative pouvant aller jusqu’à 15 000 €, 75 000 € pour une société.';
const AMENDE_ST = 'Pour un client qui commande à titre privé, sans ces informations, le contrat est nul.';
/* L'aide de la sous-traitance, BORNÉE à titre privé (relecture DROIT6-5). */
const AIDE_ST = 'Pour un client qui commande à titre privé, la loi demande de nommer, avant la signature, chaque entreprise qui fera '
  + 'une partie des travaux de ce devis, et de dire si elle détient un label RGE.';
/* LES PHRASES DU PROPRIÉTAIRE, du 24/11/2026 (après la relecture de 2b-6),
   mot pour mot : sous « Aucun de ces travaux » (DROIT6-3), la ligne d'état
   au repos d'une carte sans champ tapé (ÉCRAN-4) et celle d'une carte à
   champs, le second appui de « Retirer ce signe de qualité » (ÉCRAN-6). */
const SOUS_AUCUN_ST = 'Même alors, si une autre entreprise fait une partie de travaux d’économies d’énergie ou d’énergie '
  + 'renouvelable de ce devis, écrivez-le sur le devis, par exemple dans une réserve : la loi peut le demander.';
const ANCIEN_SOUS_AUCUN_ST = 'dites-le à votre client';
const REPOS_CHOIX = 'Chaque choix s’enregistre aussitôt.';
const REPOS_CHAMP = 'Chaque champ s’enregistre quand vous le quittez.';
const RETRAIT_SIGNE_COUTE = 'Les brouillons dont il était le seul à porter des travaux pourront vous redemander si vous détenez un label '
  + 'pour ces travaux.';
const ST_DEMO = 'Isolations de démonstration';
const SIRET_ST_DEMO = '000 004 960 00019';
const TITRE_SIGNES_ME = 'Vos signes de qualité (label RGE)';
const TITRE_ST_ME = 'Vos sous-traitants';
const RESUMES_ENERGIE = {
  sansObjet: 'Sans objet pour ce client', aucun: 'Aucun de ces travaux', aDire: 'Travaux d’énergie : à dire',
  dits: 'Label et sous-traitance : dits', label: 'À compléter : label', st: 'À compléter : sous-traitance',
  deux: 'À compléter : label, sous-traitance', nonLus: 'Labels ou sous-traitants non lus',
};
const libelleEnergie = (resume) => `Énergie (label RGE) : ${resume}. Ouvrir`;
const rangeeEnergie = () => page.getByRole('button', { name: /^Énergie \(label RGE\) : / }).first();
const resumeEnergie = async () => net((await rangeeEnergie().getAttribute('aria-label', { timeout: 3000 }).catch(() => '')) || '');
const hauteurEnergie = async () => {
  const b = await rangeeEnergie().boundingBox().catch(() => null);
  return b ? Math.round(b.height * 10) / 10 : null;
};
const HAUTEURS_ENERGIE = { 393: [], 320: [] };
const noterHauteurEnergie = async (largeur, etat) => {
  const h = await hauteurEnergie();
  HAUTEURS_ENERGIE[largeur].push([etat, h, (await resumeEnergie()).slice(20, 80)]);
  return h;
};
const caseEnergie = (debut) => page.getByRole('switch', { name: new RegExp(`^${echapper(debut)}`) });
const pastilleEnergie = (nom) => page.locator(`[role="button"][aria-label="${nom}"]`).first();
const ouvrirLEnergie = async () => {
  await toucher(rangeeEnergie());
  await page.getByText(TITRE_ENERGIE, { exact: true }).first().waitFor({ timeout: 6000 });
  await attendre(600);
};
const fermerLEnergie = async (libelle = RETOUR_ENERGIE_DEVIS) => {
  await toucher(parLibelle(libelle));
  await ecrituresEnRepos();
  await attendre(PAUSE_DEMO + 400);
};
/** Les quatre colonnes de l'énergie du devis dont l'objet COMMENCE par
 *  `objet`, LUES par la porte de l'application. */
const energieEnBase = (objet) => page.evaluate(async (o) => {
  const api = window.__opusModule('src/lib/api.js');
  const l = await api.mesDevis();
  const dv = (l.devis || []).find((x) => (x.objet || '').startsWith(o));
  if (!dv) return null;
  const r = await api.unDevis(dv.id);
  const d = r.devis;
  return { id: dv.id, travaux: d.energieTravaux, sansLabel: d.energieSansLabel, sousTraitance: d.energieSousTraitance, sousTraitants: d.energieSousTraitants };
}, objet);
/* LE PASSAGE COMPLET N'EST PAS UNE DÉMONSTRATION NEUVE (intégration 2b-6,
   24/11/2026, trouvé en jouant le fichier EN ENTIER : les sections 2b-6
   n'avaient été jouées que seules). Deux sections plus anciennes laissent
   leur trace, et c'est voulu : la section 2b-2 « À quel titre ? » répond
   « à titre privé » sur « Rénovation salle de bains » (on ne peut pas
   revenir à « rien de dit » à l'écran), et « Supprimer ce brouillon, deux
   appuis » SUPPRIME « Sol du séjour ». Les sections 2b-6 lisent donc l'état
   réel de la démonstration, par la porte de l'application, au lieu de le
   supposer. */
/** La réponse « À quel titre ? » VALABLE d'un devis de démonstration
 *  (`pourQuiValable`, la règle de la base), ou `undefined` s'il n'existe pas. */
const pourQuiVu = (objet) => page.evaluate(async (o) => {
  const api = window.__opusModule('src/lib/api.js');
  const l = await api.mesDevis();
  const dv = (l.devis || []).find((x) => (x.objet || '').startsWith(o));
  if (!dv) return undefined;
  const r = await api.unDevis(dv.id);
  return window.__opusModule('src/lib/devis.js').pourQuiValable(r.devis);
}, objet);
/** L'objet d'un brouillon de « Mes devis » dont la question des travaux est
 *  VIDE et où le rang 14 parle (réponse « À quel titre ? » vide, à titre
 *  privé, ou une association…) : « Sol du séjour » d'abord, s'il existe
 *  encore ; sinon le premier autre, dans l'ordre de « Mes devis ». `null` si
 *  aucun : un échec, jamais un silence. */
const devisAQuestionVide = () => page.evaluate(async () => {
  const api = window.__opusModule('src/lib/api.js');
  const D = window.__opusModule('src/lib/devis.js');
  const l = await api.mesDevis();
  const candidats = [];
  for (const x of (l.devis || [])) {
    if (!x.objet) continue;
    const d = (await api.unDevis(x.id)).devis;
    const v = D.pourQuiValable(d);
    if (d.energieTravaux == null && (v == null || v === 'consommateur' || v === 'non_professionnel')) candidats.push(x.objet);
  }
  return candidats.find((o) => o.startsWith('Sol du séjour')) || candidats[0] || null;
});
/** Les signes de qualité et les sous-traitants de la fiche de démonstration, LUS par la porte de l'application. */
const signesEtSousTraitantsDemo = () => page.evaluate(async () => {
  const f = await window.__opusModule('src/lib/api.js').monEmetteur();
  return JSON.parse(JSON.stringify({ labels: f.labels, sousTraitants: f.sousTraitants }));
});
const jjmmaaaa = (iso) => (/^(\d{4})-(\d{2})-(\d{2})/.exec(iso || '') || []).slice(1).reverse().join('/');
/** La boîte, à l'écran, d'une pastille ou d'un titre de la carte, et la fenêtre. */
const boiteDeLibelle = (libelle) => page.evaluate((l) => {
  const e = [...document.querySelectorAll('[aria-label]')].find((x) => x.getAttribute('aria-label') === l && !x.closest('[aria-hidden="true"]'));
  if (!e) return null;
  const b = e.getBoundingClientRect();
  return { y: Math.round(b.top), bas: Math.round(b.bottom), h: Math.round(b.height), l: Math.round(b.width), x: Math.round(b.left), fenetre: window.innerHeight };
}, libelle);
/** La place, DANS LE CONTENU qui défile, d'un élément visé par son
 *  étiquette : un appui qui fait défiler la carte ne la change pas — seul ce
 *  qui arrive AU-DESSUS la ferait bouger. */
const placeDansLaCarte = (libelle) => page.evaluate((l) => {
  const e = [...document.querySelectorAll('[aria-label]')].find((x) => x.getAttribute('aria-label') === l && !x.closest('[aria-hidden="true"]'));
  if (!e) return null;
  let d = e.parentElement;
  while (d && !/(auto|scroll)/.test(getComputedStyle(d).overflowY)) d = d.parentElement;
  const r = e.getBoundingClientRect();
  return d ? Math.round((r.top - d.getBoundingClientRect().top + d.scrollTop) * 10) / 10 : null;
}, libelle);
/** Les cibles DE LA CARTE « Énergie » (la saisie reste montée dessous). */
const ciblesDeLEnergie = () => page.evaluate((retours) => {
  let carte = retours.map((r) => document.querySelector(`[aria-label="${r}"]`)).find(Boolean) || null;
  while (carte && carte.parentElement && getComputedStyle(carte).position !== 'absolute') carte = carte.parentElement;
  if (!carte) return null;
  return {
    cibles: [...carte.querySelectorAll('[role="button"],[role="switch"],button,input')].map((e) => {
      const b = e.getBoundingClientRect();
      return { l: (e.getAttribute('aria-label') || e.innerText || '').slice(0, 60), w: Math.round(b.width), h: Math.round(b.height) };
    }).filter((c) => c.w > 0 && c.h > 0),
    imbriques: carte.querySelectorAll('[role="button"] [role="button"], [role="switch"] [role="switch"], button button').length,
  };
}, [RETOUR_ENERGIE_DEVIS, RETOUR_ENERGIE_LISTE]);
const jugerLEnergie = async (ou) => {
  const c = await ciblesDeLEnergie();
  const petites = c ? c.cibles.filter((x) => x.w < TOUCHE - 0.5 || x.h < TOUCHE - 0.5) : [];
  verifier(`${ou} : ${c ? c.cibles.length : 0} cible(s), toutes de ${TOUCHE} points au moins par leur BOÎTE, aucune dans une autre`,
    !!c && c.cibles.length > 0 && petites.length === 0 && c.imbriques === 0,
    c ? `${JSON.stringify(petites)} ; imbriquées : ${c.imbriques}` : 'la carte est introuvable');
};
const BROUILLONS_AVANT_2B6 = { liste: null };
const AVANT_2B6 = { fiche: null, devis: null, questionVide: null };
const DEVIS_SUIVIS_2B6 = ['Rénovation salle de bains', 'Sol du séjour', 'Muret de clôture', 'Terrasse en bois', 'Isolation des combles et des murs'];

await section('2b-6 : le compte des brouillons, les signes de qualité, les sous-traitants et l’énergie des devis de démonstration AVANT les sections 2b-6 (§5.6)', async () => {
  if (await dansLaSaisie()) await quitterLaSaisie();
  BROUILLONS_AVANT_2B6.liste = await brouillonsDeMesDevis();
  AVANT_2B6.fiche = await signesEtSousTraitantsDemo();
  AVANT_2B6.devis = {};
  for (const o of DEVIS_SUIVIS_2B6) AVANT_2B6.devis[o] = await energieEnBase(o);
  AVANT_2B6.questionVide = await devisAQuestionVide();
  noter('les brouillons avant les sections 2b-6', JSON.stringify(BROUILLONS_AVANT_2B6.liste));
  noter('l’énergie des cinq devis suivis', JSON.stringify(AVANT_2B6.devis));
  noter('le brouillon dont la question des travaux est vide, mesuré plus bas', JSON.stringify(AVANT_2B6.questionVide));
  /* « Sol du séjour » ABSENT n'est accepté que s'il a quitté « Mes devis »
     (supprimé plus tôt dans le passage complet) : sinon, c'est un défaut. */
  const solSupprime = AVANT_2B6.devis['Sol du séjour'] === null
    && !BROUILLONS_AVANT_2B6.liste.some((l) => l.startsWith('Ouvrir le brouillon Sol du séjour'));
  const suivis = DEVIS_SUIVIS_2B6.filter((o) => !(o === 'Sol du séjour' && solSupprime));
  const f = AVANT_2B6.fiche;
  verifier('UN signe de qualité de démonstration (l’isolation des murs, certificat joint) et UN sous-traitant (« Isolations de '
    + `démonstration », sans label), et les devis suivis lus (« Sol du séjour » ${solSupprime ? 'supprimé plus tôt, hors de « Mes devis »' : 'compris'})`,
  !!f && Array.isArray(f.labels) && f.labels.length === 1 && f.labels[0].categories.join() === 'isolation_exterieur'
    && !!f.labels[0].justificatif_chemin && Array.isArray(f.sousTraitants) && f.sousTraitants.length === 1
    && f.sousTraitants[0].raison_sociale === ST_DEMO && f.sousTraitants[0].label_detient === false
    && suivis.every((o) => !!AVANT_2B6.devis[o]), JSON.stringify(f));
  verifier('« Muret » et « Terrasse » : « Aucun de ces travaux » ; « Sol du séjour » : rien ; « Rénovation » : la ventilation ; « Isolation » : '
    + 'l’isolation des murs et des combles, rien d’autre (T14)',
  JSON.stringify(AVANT_2B6.devis['Muret de clôture'].travaux) === '["aucun"]'
    && JSON.stringify(AVANT_2B6.devis['Terrasse en bois'].travaux) === '["aucun"]'
    && (solSupprime || AVANT_2B6.devis['Sol du séjour'].travaux === null)
    && JSON.stringify(AVANT_2B6.devis['Rénovation salle de bains'].travaux) === '["ventilation"]'
    && JSON.stringify(AVANT_2B6.devis['Isolation des combles et des murs'].travaux) === '["isolation_exterieur","isolation_combles"]'
    && suivis.every((o) => AVANT_2B6.devis[o].sousTraitance === null && AVANT_2B6.devis[o].sousTraitants === null
      && AVANT_2B6.devis[o].sansLabel === null), JSON.stringify(AVANT_2B6.devis));
  verifier(`un brouillon dont la question des travaux est vide, pour la mesure du point « Par prudence » : « ${AVANT_2B6.questionVide} »`,
    typeof AVANT_2B6.questionVide === 'string' && (!AVANT_2B6.devis['Sol du séjour'] || AVANT_2B6.questionVide.startsWith('Sol du séjour')));
});

await section('2b-6 : la rangée « Énergie (label RGE) » — entre « Déchets » et « Conditions », ses résumés sur les devis de démonstration, et « Sol du séjour » : le point « Par prudence » qui ouvre la carte SUR la question (§5.6)', async () => {
  const tailleAvant = page.viewportSize();
  await page.setViewportSize({ width: 393, height: 852 });
  await attendre(400);
  await allerAMesDevis();
  for (const [o, attendu] of [['Muret de clôture', RESUMES_ENERGIE.aucun], ['Terrasse en bois', RESUMES_ENERGIE.aucun],
    ['Rénovation salle de bains', RESUMES_ENERGIE.deux], ['Isolation des combles et des murs', RESUMES_ENERGIE.deux]]) {
    await ouvrirLeDevis(o);
    await jusqua(async () => (await resumeEnergie()) === libelleEnergie(attendu), 6000);
    verifier(`« ${o} » : « ${libelleEnergie(attendu)} »`, (await resumeEnergie()) === libelleEnergie(attendu), await resumeEnergie());
    await noterHauteurEnergie(393, `${o} : ${attendu}`);
    await quitterLaSaisie();
  }
  /* « Rénovation salle de bains » coche la ventilation (T14), qu'aucun signe
     ne porte. Sans réponse « à quel titre » (la démonstration neuve), c'est
     la troisième clé du rang 14, « Par prudence » ; dans le PASSAGE COMPLET,
     la section 2b-2 y a répondu « à titre privé », et la ventilation est un
     travail du décret : c'est alors « La loi » (T5). La règle ne change pas,
     seul l'état de départ : la réponse attendue se lit dans la démonstration. */
  const vuR = await pourQuiVu('Rénovation salle de bains');
  const aTitrePriveR = vuR === 'consommateur';
  const attenduR = aTitrePriveR ? POINT_ENERGIE_LOI : POINT_ENERGIE_MENTIONS_PRUDENCE;
  const natureR = aTitrePriveR ? 'La loi' : 'Par prudence';
  const autresR = [POINT_ENERGIE_LOI, POINT_ENERGIE_MENTIONS_PRUDENCE, POINT_ENERGIE_PRUDENCE].filter((p) => p !== attenduR);
  await ouvrirLeDevis('Rénovation salle de bains');
  await ouvrirLaListe();
  const tR = await texteLu();
  const iR = tR.indexOf(attenduR);
  verifier(`« Rénovation salle de bains » (« à quel titre » : ${JSON.stringify(vuR ?? null)}) : « ${attenduR.slice(0, 60)}… », ENTIÈRE, « ${natureR} », `
    + 'UN bouton « Compléter : énergie et label RGE », et aucun autre point du rang 14',
  (vuR == null || vuR === 'consommateur' || vuR === 'non_professionnel')
    && iR >= 0 && tR.slice(Math.max(0, iR - 40), iR).includes(natureR) && autresR.every((p) => !tR.includes(p))
    && (await page.getByRole('button', { name: BOUTON_ENERGIE, exact: true }).count()) === 1, tR.slice(Math.max(0, iR - 60), iR + 40));
  await fermerLaListe();
  await quitterLaSaisie();
  /* LA QUESTION VIDE : « Sol du séjour » s'il existe encore, sinon le
     brouillon relevé par la section d'avant (même propriété). */
  const vide = AVANT_2B6.questionVide;
  await ouvrirLeDevis(vide);
  const bd = await rangeeDechets().boundingBox();
  const be = await rangeeEnergie().boundingBox();
  const bk = await page.getByLabel(/^Conditions : /).first().boundingBox();
  verifier(`la rangée « Énergie » est ENTRE « Déchets » (y = ${bd && Math.round(bd.y)}) et « Conditions » (y = ${bk && Math.round(bk.y)}) : y = ${be && Math.round(be.y)}`,
    !!bd && !!be && !!bk && bd.y < be.y && be.y < bk.y);
  verifier(`…et ${TOUCHE} points au moins (${be && Math.round(be.height)})`, !!be && be.height >= TOUCHE - 0.5);
  verifier(`« ${vide} » : « ${libelleEnergie(RESUMES_ENERGIE.aDire)} »`, (await resumeEnergie()) === libelleEnergie(RESUMES_ENERGIE.aDire),
    await resumeEnergie());
  await noterHauteurEnergie(393, 'Sol : à dire');
  await ouvrirLaListe();
  const tL = await texteLu();
  const iP = tL.indexOf(POINT_ENERGIE_PRUDENCE);
  verifier('la liste : « Dites quels travaux d’énergie… », ENTIÈRE, « Par prudence », et UN bouton « Compléter : énergie et label RGE »',
    iP >= 0 && tL.slice(Math.max(0, iP - 40), iP).includes('Par prudence')
    && (await page.getByRole('button', { name: BOUTON_ENERGIE, exact: true }).count()) === 1, tL.slice(Math.max(0, iP - 60), iP + 40));
  await amenerAuTexte('Dites quels travaux d’énergie');
  await capture('2b6-point-prudence');
  await toucher(bouton(BOUTON_ENERGIE));
  await page.getByText(TITRE_ENERGIE, { exact: true }).first().waitFor({ timeout: 6000 });
  await attendre(800);
  const tq = await boiteDuTexte(SOUS_TITRE_ENERGIE);
  const ba = await boiteDeLibelle(AUCUN_TRAVAUX);
  verifier(`le bouton ouvre la carte SUR la question (« ${SOUS_TITRE_ENERGIE} » à y = ${tq && Math.round(tq.y)}), « ${AUCUN_TRAVAUX} » à l’écran (bas ${ba && ba.bas}, fenêtre ${ba && ba.fenetre}), et son retour dit « ‹ Liste »`,
    !!tq && tq.y >= 0 && tq.bas <= tq.fenetre && !!ba && ba.y >= 0 && ba.bas <= ba.fenetre
    && (await parLibelle(RETOUR_ENERGIE_LISTE).count()) === 1 && (await texteLu()).includes('‹ Liste'));
  await toucher(parLibelle(RETOUR_ENERGIE_LISTE));
  await jusqua(enCarte, 4000);
  verifier('…sans rien toucher, « ‹ Liste » ramène à la liste, et le point est toujours là', (await enCarte()) && (await texteLu()).includes(POINT_ENERGIE_PRUDENCE));
  await fermerLaListe();
  await quitterLaSaisie();
  await page.setViewportSize(tailleAvant);
  await attendre(400);
});

await section('2b-6 : « Isolation des combles et des murs » — le point « La loi » qui ouvre la carte SUR le label, un travail déclaré dans « Mon entreprise », un autre qu’aucun signe ne porte et sa case, l’avis du label (§5.6)', async () => {
  const tailleAvant = page.viewportSize();
  await page.setViewportSize({ width: 393, height: 852 });
  await attendre(400);
  const fiche = await signesEtSousTraitantsDemo();
  const signe = fiche.labels[0];
  const COUVERT = `Déclaré dans « Mon entreprise » : ${signe.intitule}, valable jusqu’au ${jjmmaaaa(signe.valide_jusquau)}`;
  /* La seconde phrase : celle du propriétaire, du 24/11/2026 (DROIT6-6). */
  const AVIS_LABEL = `Votre signe de qualité « ${signe.intitule} » est valable jusqu’au ${jjmmaaaa(signe.valide_jusquau)}. Si ce devis est `
    + 'signé, ou ses travaux réalisés, après cette date sans que vous l’ayez renouvelé, votre client peut perdre des aides : '
    + 'renouvelez-le à temps.';
  await allerAMesDevis();
  await ouvrirLeDevis('Isolation des combles et des murs');
  await ouvrirLaListe();
  const tL = await texteLu();
  const iP = tL.indexOf(POINT_ENERGIE_LOI);
  verifier('la liste : « Dites si vous détenez un label RGE pour les travaux d’énergie cochés… », ENTIÈRE, « La loi », UN bouton, et rien '
    + 'd’autre pour « Ce devis » (« Ce devis — 1 point »)',
  iP >= 0 && tL.slice(Math.max(0, iP - 30), iP).includes('La loi') && tL.includes('Ce devis — 1 point')
    && (await page.getByRole('button', { name: BOUTON_ENERGIE, exact: true }).count()) === 1, tL.slice(Math.max(0, iP - 60), iP + 40));
  verifier('…et l’avis du label, ENTIER, sous « À vérifier » : le signe finit avant la fin de validité du devis (+ le délai par défaut)',
    tL.includes(AVIS_LABEL) && tL.indexOf(AVIS_LABEL) > tL.indexOf('À vérifier'), AVIS_LABEL);
  await capture('2b6-isolation-liste');
  await toucher(bouton(BOUTON_ENERGIE));
  await page.getByText(TITRE_ENERGIE, { exact: true }).first().waitFor({ timeout: 6000 });
  await attendre(800);
  const tl = await boiteDuTexte(TITRE_LABEL);
  verifier(`le bouton ouvre la carte SUR « ${TITRE_LABEL} » (y = ${tl && Math.round(tl.y)}, fenêtre ${tl && tl.fenetre}), la rubrique qui manque`,
    !!tl && tl.y >= 0 && tl.bas <= tl.fenetre && (await parLibelle(RETOUR_ENERGIE_LISTE).count()) === 1);
  const t = await texteLu();
  verifier('l’isolation des murs : « Déclaré dans « Mon entreprise » : … valable jusqu’au … » — jamais « Couvert par » ; l’isolation des '
    + 'combles : « Aucun de vos signes de qualité ne porte ces travaux. »',
  t.includes(COUVERT) && t.includes(ABSENT_LABEL) && !/Couvert par/.test(t), COUVERT);
  verifier('UNE seule case « Je ne détiens pas… » — sous les combles, pas sous les murs — non cochée ; la sous-traitance : « Non » et '
    + '« Oui », aucun choisi',
  (await caseEnergie(DECLARATION_LABEL).count()) === 1 && !(await coche(caseEnergie(DECLARATION_LABEL).first()))
    && !(await choisie(pastilleEnergie('Sous-traitance : Non'))) && !(await choisie(pastilleEnergie('Sous-traitance : Oui'))));
  /* RELECTURE DROIT6-1 : CHACUNE SOUS SA RUBRIQUE. Posée à la fin, après
     l'aide de la sous-traitance, l'amende du label se lisait comme la
     sanction de la sous-traitance, que la loi ne punit que de nullité. */
  const iTitreLabel = t.indexOf(`\n${TITRE_LABEL}\n`);
  const iPorteSignes = t.indexOf('\nMes signes de qualité\n', iTitreLabel);
  const iTitreST = t.indexOf(`\n${TITRE_SOUS_TRAITANCE}\n`, iTitreLabel);
  const iAmendeLabel = t.indexOf(AMENDE_LABEL);
  const iAideST = t.indexOf(AIDE_ST);
  const iAmendeST = t.indexOf(AMENDE_ST, iTitreST);
  verifier('l’amende du label, ENTIÈRE, SOUS « Votre label RGE » — après « Mes signes de qualité », AVANT « Sous-traitance » ; la nullité '
    + 'de la sous-traitance (sans amende), ENTIÈRE, juste APRÈS l’aide de la sous-traitance, bornée à titre privé — chacune sous sa '
    + 'rubrique (relecture DROIT6-1, DROIT6-5)',
  iTitreLabel >= 0 && iPorteSignes > iTitreLabel && iAmendeLabel > iPorteSignes && iTitreST > iAmendeLabel
    && iAideST > iTitreST && iAmendeST > iAideST && t.split(AMENDE_LABEL).length === 2,
    JSON.stringify({ iTitreLabel, iPorteSignes, iAmendeLabel, iTitreST, iAideST, iAmendeST }));
  /* RELECTURE ÉCRAN-2 : la case dit pour QUEL travail, et garde son aide. */
  const nomsCases = await caseEnergie(DECLARATION_LABEL).evaluateAll((es) => es.map((e) => e.getAttribute('aria-label')));
  verifier(`…la case « Je ne détiens pas… » NOMME son travail pour VoiceOver, et garde son aide (${JSON.stringify(nomsCases)})`,
    nomsCases.length === 1 && nomsCases[0].startsWith(`${DECLARATION_LABEL} — Isolation des combles perdus. Cochez seulement si c’est vrai`)
    && nomsCases[0].endsWith('avec une phrase sur ce que l’absence de label peut changer pour ses aides.'));
  await capture('2b6-isolation-carte');
  /* La case touchée, puis décochée : rien ne reste écrit. */
  const e0 = await ecrituresDemo();
  await toucher(caseEnergie(DECLARATION_LABEL).first());
  await attendre(PAUSE_DEMO + 400);
  const d1 = await energieEnBase('Isolation des combles et des murs');
  verifier(`la case touchée : une écriture (${(await ecrituresDemo()) - e0}), la base dit « les combles » (${JSON.stringify(d1 && d1.sansLabel)})`,
    (await ecrituresDemo()) - e0 === 1 && !!d1 && JSON.stringify(d1.sansLabel) === '["isolation_combles"]');
  await toucher(caseEnergie(DECLARATION_LABEL).first());
  await attendre(PAUSE_DEMO + 400);
  const d2 = await energieEnBase('Isolation des combles et des murs');
  verifier(`…décochée : la base revient à rien (${JSON.stringify(d2 && d2.sansLabel)}), jamais une liste vide`, !!d2 && d2.sansLabel === null);
  await fermerLEnergie(RETOUR_ENERGIE_LISTE);
  await jusqua(enCarte, 4000);
  await fermerLaListe();
  verifier(`…la rangée : « ${libelleEnergie(RESUMES_ENERGIE.deux)} »`, (await resumeEnergie()) === libelleEnergie(RESUMES_ENERGIE.deux), await resumeEnergie());
  await quitterLaSaisie();
  await page.setViewportSize(tailleAvant);
  await attendre(400);
});

await section('2b-6 : la carte « Énergie et label RGE » sur un brouillon NEUF, à 393 et 320 — « Aucun de ces travaux » à l’écran à l’ouverture, rien de coché, un travail puis un autre, la case qui éteint le label, « Oui » et le sous-traitant, « Non » qui garde, « Aucun » qui retire et s’annonce (§5.6)', async () => {
  const tailleAvant = page.viewportSize();
  await page.setViewportSize({ width: 393, height: 852 });
  await attendre(400);
  await allerAMesDevis();
  await toucher(bouton('Nouveau devis'));
  await page.getByText(BANDEAU).first().waitFor({ timeout: 8000 });
  await attendre(600);
  await viderEtTaper(parLibelle('Objet du devis'), OBJET_ENERGIE);
  await toucher(parLibelle('Ajouter un premier poste chiffré'));
  await taper('Isolation (mesure)');
  await toucher(parLibelle('forfait'));
  await viderEtTaper(parLibelle('Quantité'), '1');
  await viderEtTaper(parLibelle('Prix unitaire HT'), '1000');
  await toucher(parLibelle('TVA à 20 %'));
  await fermerCarte();
  await ecrituresEnRepos();
  await choisirAuCarnet('Mme Martin', 'mart');
  await toucher(bouton('Oui, à titre privé'));
  await reponseVue(REPONSE_PRIVE);
  await ecrituresEnRepos();
  await attendre(PAUSE_DEMO + 400);
  const d0 = await energieEnBase(OBJET_ENERGIE);
  exiger(!!d0 && [d0.travaux, d0.sansLabel, d0.sousTraitance, d0.sousTraitants].every((v) => v === null),
    `le brouillon neuf « ${OBJET_ENERGIE} » ne dit RIEN de l’énergie (les quatre colonnes vides)`);
  verifier(`la rangée : « ${libelleEnergie(RESUMES_ENERGIE.aDire)} »`, (await resumeEnergie()) === libelleEnergie(RESUMES_ENERGIE.aDire), await resumeEnergie());
  await noterHauteurEnergie(393, 'neuf : à dire');

  /* À L'OUVERTURE, à 393 × 852 puis à 320 × 568 : la question et « Aucun de
     ces travaux » sont DANS l'écran, avant les dix-neuf cases (ÉCRAN-3). */
  for (const [l, h] of [[393, 852], [320, 568]]) {
    await page.setViewportSize({ width: l, height: h });
    await attendre(500);
    await ouvrirLEnergie();
    const ba = await boiteDeLibelle(AUCUN_TRAVAUX);
    const bq = await boiteDuTexte(QUESTION_ENERGIE);
    const cases = page.getByRole('switch');
    const n = await cases.count();
    const cochees = await cases.evaluateAll((es) => es.filter((e) => e.getAttribute('aria-checked') === 'true').length);
    verifier(`${l} × ${h} : à l’ouverture, la question (y = ${bq && Math.round(bq.y)}) puis « ${AUCUN_TRAVAUX} » (bas ${ba && ba.bas}) DANS l’écran (${ba && ba.fenetre}) ; ${n} cases, ${cochees} cochée(s) — rien d’office`,
      !!bq && !!ba && bq.y >= 0 && ba.y > bq.y && ba.bas <= ba.fenetre && n === 19 && cochees === 0
      && !(await texteLu()).includes(TITRE_LABEL) && !(await texteLu()).includes(TITRE_SOUS_TRAITANCE));
    if (l === 393) {
      const t0 = await texteLu();
      verifier('la carte : « Énergie et label RGE », « ‹ Devis », l’introduction, « Pour les droits de votre client », la question, la phrase sous '
        + '« Aucun », celle sur la sous-traitance d’autres travaux, l’aide de la liste',
      (await parLibelle(RETOUR_ENERGIE_DEVIS).count()) === 1 && t0.includes('‹ Devis') && t0.includes(INTRO_ENERGIE)
        && t0.includes(SOUS_TITRE_ENERGIE) && t0.includes(QUESTION_ENERGIE)
        && t0.includes('Seulement si ce devis ne comporte aucun des travaux ci-dessous.')
        && t0.includes(SOUS_AUCUN_ST));
    }
    await jugerLEnergie(`la carte « Énergie », à ${l}`);
    await capture(`2b6-carte-${l}`);
    await fermerLEnergie();
  }
  await page.setViewportSize({ width: 393, height: 852 });
  await attendre(500);
  await ouvrirLEnergie();

  /* UN TRAVAIL : la ventilation — le label et la sous-traitance arrivent
     DESSOUS ; rien au-dessus ne bouge. */
  const yAvant = await placeDansLaCarte(AUCUN_TRAVAUX);
  const e0 = await ecrituresDemo();
  await toucher(caseEnergie('Ventilation mécanique').first());
  await attendre(PAUSE_DEMO + 400);
  const yApres = await placeDansLaCarte(AUCUN_TRAVAUX);
  const d1 = await energieEnBase(OBJET_ENERGIE);
  const t1 = await texteLu();
  verifier(`la ventilation cochée : une écriture (${(await ecrituresDemo()) - e0}), la base dit « ventilation » ; « ${TITRE_LABEL} » et « ${TITRE_SOUS_TRAITANCE} » arrivent DESSOUS — « Aucun » ne bouge pas DANS la carte (${yAvant} → ${yApres})`,
    (await ecrituresDemo()) - e0 === 1 && !!d1 && JSON.stringify(d1.travaux) === '["ventilation"]' && t1.includes(TITRE_LABEL)
    && t1.includes(TITRE_SOUS_TRAITANCE) && yAvant !== null && yAvant === yApres);
  verifier('…sous elle : « Aucun de vos signes de qualité ne porte ces travaux. » et la case « Je ne détiens pas… », non cochée',
    t1.includes(ABSENT_LABEL) && (await caseEnergie(DECLARATION_LABEL).count()) === 1 && !(await coche(caseEnergie(DECLARATION_LABEL).first())));
  /* UN AUTRE : l'isolation des murs, que le signe de démonstration porte. */
  await toucher(caseEnergie('Isolation des murs par l’extérieur').first());
  await attendre(PAUSE_DEMO + 400);
  const d2 = await energieEnBase(OBJET_ENERGIE);
  verifier('l’isolation des murs cochée : la base dit « ventilation, isolation des murs » (l’ordre du décret), et TOUJOURS une seule case '
    + '« Je ne détiens pas… » — un travail déclaré dans « Mon entreprise » n’en a pas',
  !!d2 && JSON.stringify(d2.travaux) === '["ventilation","isolation_exterieur"]' && (await caseEnergie(DECLARATION_LABEL).count()) === 1
    && (await texteLu()).includes('Déclaré dans « Mon entreprise » : '));
  /* RELECTURE ÉCRAN-2 : DEUX cases « Je ne détiens pas… », DEUX noms —
     chacun dit pour QUEL travail, et garde l'aide. Le travail ajouté pour
     la mesure est retiré aussitôt. */
  await toucher(caseEnergie('Pompe à chaleur pour le chauffage').first());
  await attendre(PAUSE_DEMO + 400);
  const nomsDeux = await caseEnergie(DECLARATION_LABEL).evaluateAll((es) => es.map((e) => e.getAttribute('aria-label')));
  verifier(`deux travaux sans signe : DEUX cases, DEUX noms différents, chacun avec son travail et l’aide (${JSON.stringify(nomsDeux)})`,
    nomsDeux.length === 2 && nomsDeux[0] !== nomsDeux[1]
    && nomsDeux.some((n) => n.startsWith(`${DECLARATION_LABEL} — Pompe à chaleur pour le chauffage. Cochez seulement`))
    && nomsDeux.some((n) => n.startsWith(`${DECLARATION_LABEL} — Ventilation mécanique. Cochez seulement`)));
  await toucher(caseEnergie('Pompe à chaleur pour le chauffage').first());
  await attendre(PAUSE_DEMO + 400);
  const d2b = await energieEnBase(OBJET_ENERGIE);
  exiger(!!d2b && JSON.stringify(d2b.travaux) === '["ventilation","isolation_exterieur"]',
    `la pompe à chaleur retirée : la base revient à « ventilation, isolation des murs » (${JSON.stringify(d2b && d2b.travaux)})`);
  await fermerLEnergie();
  verifier(`la rangée : « ${libelleEnergie(RESUMES_ENERGIE.deux)} »`, (await resumeEnergie()) === libelleEnergie(RESUMES_ENERGIE.deux), await resumeEnergie());
  await noterHauteurEnergie(393, 'neuf : label, sous-traitance');
  await ouvrirLEnergie();
  /* LA CASE : elle éteint le label. */
  await toucher(caseEnergie(DECLARATION_LABEL).first());
  await attendre(PAUSE_DEMO + 400);
  const d3 = await energieEnBase(OBJET_ENERGIE);
  verifier(`la case cochée : la base dit « ventilation » (${JSON.stringify(d3 && d3.sansLabel)})`, !!d3 && JSON.stringify(d3.sansLabel) === '["ventilation"]');
  await fermerLEnergie();
  verifier(`…la rangée : « ${libelleEnergie(RESUMES_ENERGIE.st)} »`, (await resumeEnergie()) === libelleEnergie(RESUMES_ENERGIE.st), await resumeEnergie());
  await noterHauteurEnergie(393, 'neuf : sous-traitance');
  await ouvrirLaListe();
  verifier('…la liste : le point du rang 14 est toujours là — la sous-traitance n’est pas dite (« La loi »)', (await texteLu()).includes(POINT_ENERGIE_LOI));
  await toucher(bouton(BOUTON_ENERGIE));
  await page.getByText(TITRE_ENERGIE, { exact: true }).first().waitFor({ timeout: 6000 });
  await attendre(800);
  const ts = await boiteDuTexte(TITRE_SOUS_TRAITANCE);
  verifier(`le point ouvre la carte SUR « ${TITRE_SOUS_TRAITANCE} » (y = ${ts && Math.round(ts.y)}), la rubrique qui manque`,
    !!ts && ts.y >= 0 && ts.bas <= ts.fenetre);
  /* « NON » À GAUCHE, puis « Oui » ; « Oui » : la liste des sous-traitants. */
  const bn = await boiteDeLibelle('Sous-traitance : Non');
  const bo = await boiteDeLibelle('Sous-traitance : Oui');
  verifier('« Non » vient AVANT « Oui » (à gauche, ou au-dessus), et les deux font 44 points au moins',
    !!bn && !!bo && (bn.y < bo.y - 4 || (Math.abs(bn.y - bo.y) <= 4 && bn.x < bo.x)) && Math.min(bn.h, bo.h, bn.l, bo.l) >= TOUCHE - 0.5);
  await toucher(pastilleEnergie('Sous-traitance : Oui'));
  await attendre(PAUSE_DEMO + 400);
  const cST = caseEnergie(ST_DEMO).first();
  const nomST = net((await cST.getAttribute('aria-label').catch(() => '')) || '');
  verifier(`« Oui » : « ${LESQUELLES} », et la case du sous-traitant de démonstration, son SIRET formaté puis son état en aide (« ${nomST} »)`,
    (await texteLu()).includes(LESQUELLES) && nomST === `${ST_DEMO}. ${SIRET_ST_DEMO} · Ne détient pas de label RGE` && !(await coche(cST)));
  await toucher(cST);
  await attendre(PAUSE_DEMO + 400);
  const d4 = await energieEnBase(OBJET_ENERGIE);
  verifier(`le sous-traitant coché : la base dit « Oui » et son identifiant (${JSON.stringify(d4 && d4.sousTraitants)})`,
    !!d4 && d4.sousTraitance === true && Array.isArray(d4.sousTraitants) && d4.sousTraitants.length === 1);
  await fermerLEnergie(RETOUR_ENERGIE_LISTE);
  await jusqua(async () => (await enCarte()) && !(await texteLu()).includes(POINT_ENERGIE_LOI), DELAI_ECRITURE + 3000);
  verifier('« ‹ Liste » ramène à la liste, relue : le point du rang 14 S’ÉTEINT', (await enCarte()) && !(await texteLu()).includes(POINT_ENERGIE_LOI));
  await fermerLaListe();
  verifier(`…la rangée : « ${libelleEnergie(RESUMES_ENERGIE.dits)} »`, (await resumeEnergie()) === libelleEnergie(RESUMES_ENERGIE.dits), await resumeEnergie());
  await noterHauteurEnergie(393, 'neuf : dits');
  /* « NON » GARDE les sous-traitants cochés (T23) ; « Oui » les rend. */
  await ouvrirLEnergie();
  await toucher(pastilleEnergie('Sous-traitance : Non'));
  await attendre(PAUSE_DEMO + 400);
  const d5 = await energieEnBase(OBJET_ENERGIE);
  verifier(`« Non » : la base dit « Non », et GARDE le sous-traitant (${JSON.stringify(d5 && d5.sousTraitants)}) ; la case n’est plus montrée`,
    !!d5 && d5.sousTraitance === false && Array.isArray(d5.sousTraitants) && d5.sousTraitants.length === 1 && (await caseEnergie(ST_DEMO).count()) === 0);
  await toucher(pastilleEnergie('Sous-traitance : Oui'));
  await attendre(PAUSE_DEMO + 400);
  verifier('…« Oui » de nouveau : le sous-traitant revient, coché', (await caseEnergie(ST_DEMO).count()) === 1 && (await coche(caseEnergie(ST_DEMO).first())));
  /* « AUCUN DE CES TRAVAUX » : il RETIRE les travaux cochés, et le DIT ; la
     déclaration et les sous-traitants sont GARDÉS (T23). */
  await oublierAnnonces();
  const yA = await placeDansLaCarte(AUCUN_TRAVAUX);
  await toucher(pastilleEnergie(AUCUN_TRAVAUX));
  await attendre(PAUSE_DEMO + 400);
  const d6 = await energieEnBase(OBJET_ENERGIE);
  const yB = await placeDansLaCarte(AUCUN_TRAVAUX);
  const tAucun = await texteLu();
  verifier(`« ${AUCUN_TRAVAUX} » : la base dit « aucun », GARDE la déclaration et le sous-traitant, la carte l’ANNONCE (« ${TRAVAUX_RETIRES} »), le label et la sous-traitance se taisent, et la pastille n’a pas bougé`,
    !!d6 && JSON.stringify(d6.travaux) === '["aucun"]' && JSON.stringify(d6.sansLabel) === '["ventilation"]' && d6.sousTraitance === true
    && (await annonces()).includes(TRAVAUX_RETIRES) && !tAucun.includes(TITRE_LABEL) && !tAucun.includes(TITRE_SOUS_TRAITANCE)
    && (await choisie(pastilleEnergie(AUCUN_TRAVAUX))) && yA !== null && yA === yB,
    JSON.stringify({ d6, yA, yB, annonces: await annonces(), label: tAucun.includes(TITRE_LABEL), st: tAucun.includes(TITRE_SOUS_TRAITANCE) }));
  await fermerLEnergie();
  verifier(`…la rangée : « ${libelleEnergie(RESUMES_ENERGIE.aucun)} »`, (await resumeEnergie()) === libelleEnergie(RESUMES_ENERGIE.aucun), await resumeEnergie());
  await noterHauteurEnergie(393, 'neuf : aucun');
  await ouvrirLEnergie();
  await toucher(pastilleEnergie(AUCUN_TRAVAUX));
  await attendre(PAUSE_DEMO + 400);
  const d7 = await energieEnBase(OBJET_ENERGIE);
  verifier('« Aucun » retouché : la base revient à rien (jamais une liste vide)', !!d7 && d7.travaux === null && !(await choisie(pastilleEnergie(AUCUN_TRAVAUX))));
  await toucher(caseEnergie('Ventilation mécanique').first());
  await attendre(PAUSE_DEMO + 400);
  verifier('la ventilation recochée : sa case « Je ne détiens pas… » revient, COCHÉE (la déclaration était gardée)',
    (await caseEnergie(DECLARATION_LABEL).count()) === 1 && (await coche(caseEnergie(DECLARATION_LABEL).first())));
  await fermerLEnergie();
  verifier(`…la rangée : « ${libelleEnergie(RESUMES_ENERGIE.dits)} »`, (await resumeEnergie()) === libelleEnergie(RESUMES_ENERGIE.dits), await resumeEnergie());
  await page.setViewportSize({ width: 320, height: 852 });
  await attendre(600);
  await noterHauteurEnergie(320, 'neuf : dits');
  await page.setViewportSize({ width: 393, height: 852 });
  await attendre(400);
  await quitterLaSaisie();
  await page.setViewportSize(tailleAvant);
  await attendre(400);
});

await section('2b-6 : les états des deux listes dans la carte — en échec, en lecture (rien n’est dit), relues, vides — et les deux portes qui ouvrent « Mon entreprise » SUR leur section (§5.6, ÉCRAN-5, ÉCRAN-10)', async () => {
  const tailleAvant = page.viewportSize();
  await page.setViewportSize({ width: 393, height: 852 });
  await attendre(400);
  if (await dansLaSaisie()) await quitterLaSaisie();
  await allerAMesDevis();
  /* EN ÉCHEC : la lecture du régime (qui porte les deux listes) casse. */
  await page.evaluate(() => { window.__opusRegime.casser = true; window.__opusRegime.casses = 0; });
  await ouvrirLeDevis(OBJET_ENERGIE);
  await jusqua(async () => (await resumeEnergie()) === libelleEnergie(RESUMES_ENERGIE.nonLus), 10000, 200);
  verifier(`les listes en échec : la rangée dit « ${RESUMES_ENERGIE.nonLus} » — jamais « dits » ni « à compléter »`,
    (await resumeEnergie()) === libelleEnergie(RESUMES_ENERGIE.nonLus), await resumeEnergie());
  HAUTEURS_ENERGIE[393].push(['listes non lues', await hauteurEnergie(), (await resumeEnergie()).slice(20, 80)]);
  await ouvrirLEnergie();
  const tE = await texteLu();
  verifier(`EN ÉCHEC : « ${LABELS_ECHEC} » et « ${ST_ECHEC} », leurs « Réessayer » et leurs portes ; aucune phrase d’état, la case de la ventilation (COCHÉE) seule, et aucun sous-traitant`,
    tE.includes(LABELS_ECHEC) && tE.includes(ST_ECHEC) && (await parLibelle(RELIRE_SIGNES).count()) === 1 && (await parLibelle(RELIRE_ST).count()) === 1
    && (await parLibelle(PORTE_SIGNES).count()) === 1 && (await parLibelle(PORTE_ST).count()) === 1
    && !tE.includes(ABSENT_LABEL) && (await caseEnergie(DECLARATION_LABEL).count()) === 1 && (await coche(caseEnergie(DECLARATION_LABEL).first()))
    && (await caseEnergie(ST_DEMO).count()) === 0 && !tE.includes(LABELS_VIDE) && !tE.includes(ST_VIDE));
  await capture('2b6-listes-en-echec');
  await jugerLEnergie('la carte, listes en échec');
  /* EN LECTURE : « Réessayer » relit, la réponse RETENUE. */
  await page.evaluate(() => { window.__opusRegime.casser = false; window.__opusRegime.retenir = true; window.__opusRegime.retenues = []; });
  await toucher(parLibelle(RELIRE_SIGNES));
  const retenue = await jusqua(async () => (await page.evaluate(() => window.__opusRegime.retenues.length)) >= 1, 4000);
  await attendre(400);
  const tLe = await texteLu();
  verifier('EN LECTURE : les deux listes ne disent RIEN — ni échec, ni « aucun », ni phrase d’état, ni sous-traitant, ni « Réessayer »',
    !!retenue && !tLe.includes(LABELS_ECHEC) && !tLe.includes(ST_ECHEC) && !tLe.includes(LABELS_VIDE) && !tLe.includes(ST_VIDE)
    && !tLe.includes(ABSENT_LABEL) && (await caseEnergie(ST_DEMO).count()) === 0 && (await parLibelle(RELIRE_SIGNES).count()) === 0
    && (await parLibelle(RELIRE_ST).count()) === 0);
  await capture('2b6-listes-en-lecture');
  await page.evaluate(() => { window.__opusRegime.retenir = false; window.__opusRegime.retenues.splice(0).forEach((f) => f()); });
  const relues = await jusqua(async () => (await caseEnergie(ST_DEMO).count()) > 0, 8000, 200);
  verifier('…la réponse arrive : la phrase d’état de la ventilation revient, et le sous-traitant, coché',
    !!relues && (await texteLu()).includes(ABSENT_LABEL) && (await coche(caseEnergie(ST_DEMO).first())));
  await fermerLEnergie();
  verifier(`…la rangée : « ${libelleEnergie(RESUMES_ENERGIE.dits)} »`, (await resumeEnergie()) === libelleEnergie(RESUMES_ENERGIE.dits), await resumeEnergie());
  await quitterLaSaisie();
  /* VIDES : la démonstration lit deux listes VIDES (`__opusLabels`,
     `__opusSousTraitants` : la copie de la fiche rend zéro ligne). */
  await page.evaluate(() => { window.__opusLabels.vider = true; window.__opusSousTraitants.vider = true; });
  await ouvrirLeDevis(OBJET_ENERGIE);
  await jusqua(async () => (await resumeEnergie()) === libelleEnergie(RESUMES_ENERGIE.st), 6000);
  verifier(`deux listes VIDES : le sous-traitant choisi n’existe plus pour Opus, la rangée dit « ${RESUMES_ENERGIE.st} »`,
    (await resumeEnergie()) === libelleEnergie(RESUMES_ENERGIE.st), await resumeEnergie());
  HAUTEURS_ENERGIE[393].push(['listes vides', await hauteurEnergie(), (await resumeEnergie()).slice(20, 80)]);
  await ouvrirLEnergie();
  const tV = await texteLu();
  verifier(`VIDES : « ${LABELS_VIDE} », « ${ST_VIDE} » et « Ajouter un sous-traitant » — ni échec, ni sous-traitant`,
    tV.includes(LABELS_VIDE) && tV.includes(ST_VIDE) && (await parLibelle(AJOUTER_ST_CARTE).count()) === 1
    && (await caseEnergie(ST_DEMO).count()) === 0 && !tV.includes(LABELS_ECHEC) && !tV.includes(ST_ECHEC));
  await capture('2b6-listes-vides');
  /* LA PORTE des sous-traitants : la carte s'enregistre, « Mon entreprise » s'ouvre SUR la section. */
  await toucher(parLibelle(AJOUTER_ST_CARTE));
  await parLibelle('Fermer « Mon entreprise »').waitFor({ timeout: 6000 });
  await attendre(1200);
  const tst = await boiteDuTexte(TITRE_ST_ME);
  verifier(`« Ajouter un sous-traitant » ouvre « Mon entreprise » SUR « ${TITRE_ST_ME} » (y = ${tst && Math.round(tst.y)}, fenêtre ${tst && tst.fenetre})`,
    !!tst && tst.y >= 0 && tst.bas <= tst.fenetre);
  await capture('2b6-mon-entreprise-sous-traitants');
  await page.evaluate(() => { window.__opusLabels.vider = false; window.__opusSousTraitants.vider = false; });
  await toucher(parLibelle('Fermer « Mon entreprise »'));
  await jusqua(async () => (await parLibelle('Fermer « Mon entreprise »').count()) === 0, 4000);
  const revenus = await jusqua(async () => (await caseEnergie(ST_DEMO).count()) > 0, 8000, 300);
  verifier('« Mon entreprise » refermée : la carte est TOUJOURS là, et les listes relues reviennent (le sous-traitant, coché)',
    !!revenus && (await page.getByText(TITRE_ENERGIE, { exact: true }).count()) > 0 && (await coche(caseEnergie(ST_DEMO).first())));
  /* LA PORTE des signes de qualité. */
  await toucher(parLibelle(PORTE_SIGNES));
  await parLibelle('Fermer « Mon entreprise »').waitFor({ timeout: 6000 });
  await attendre(1200);
  const tsq = await boiteDuTexte(TITRE_SIGNES_ME);
  verifier(`« Mes signes de qualité » ouvre « Mon entreprise » SUR « ${TITRE_SIGNES_ME} » (y = ${tsq && Math.round(tsq.y)}, fenêtre ${tsq && tsq.fenetre})`,
    !!tsq && tsq.y >= 0 && tsq.bas <= tsq.fenetre);
  await toucher(parLibelle('Fermer « Mon entreprise »'));
  await jusqua(async () => (await parLibelle('Fermer « Mon entreprise »').count()) === 0, 4000);
  await attendre(600);
  await fermerLEnergie();
  verifier(`…la rangée : « ${libelleEnergie(RESUMES_ENERGIE.dits)} »`, (await resumeEnergie()) === libelleEnergie(RESUMES_ENERGIE.dits), await resumeEnergie());
  await quitterLaSaisie();
  await page.setViewportSize(tailleAvant);
  await attendre(400);
});

await section('2b-6 : dix sous-traitants au plus par devis — le onzième n’écrit rien, la carte dit pourquoi, juste sous les cases (§5.6)', async () => {
  const tailleAvant = page.viewportSize();
  await page.setViewportSize({ width: 393, height: 852 });
  await attendre(400);
  if (await dansLaSaisie()) await quitterLaSaisie();
  const ajoutes = await page.evaluate(async () => {
    const api = window.__opusModule('src/lib/api.js');
    const ids = [];
    for (let i = 1; i <= 10; i += 1) {
      const pose = await api.enregistrerSousTraitant({
        raison_sociale: `Sous-traitant essai ${String(i).padStart(2, '0')}`, siret: '00000496000019', label_detient: false,
      });
      ids.push(pose.id);
    }
    return ids;
  });
  exiger(Array.isArray(ajoutes) && ajoutes.length === 10, 'dix sous-traitants d’essai rangés par la porte de l’application');
  await allerAMesDevis();
  await ouvrirLeDevis(OBJET_ENERGIE);
  await ouvrirLEnergie();
  const essai = (i) => caseEnergie(`Sous-traitant essai ${String(i).padStart(2, '0')}`).first();
  for (let i = 1; i <= 9; i += 1) {
    await essai(i).scrollIntoViewIfNeeded();
    await toucher(essai(i));
    await attendre(PAUSE_DEMO + 200);
  }
  await ecrituresEnRepos();
  await attendre(PAUSE_DEMO + 400);
  const d10 = await energieEnBase(OBJET_ENERGIE);
  verifier(`neuf appuis : DIX sous-traitants dans le devis (${d10 && d10.sousTraitants && d10.sousTraitants.length}), et pas de phrase de plafond`,
    !!d10 && Array.isArray(d10.sousTraitants) && d10.sousTraitants.length === 10 && !(await texteLu()).includes(PLAFOND_ST));
  const e0 = await ecrituresDemo();
  await oublierAnnonces();
  await essai(10).scrollIntoViewIfNeeded();
  await toucher(essai(10));
  await attendre(PAUSE_DEMO + 600);
  const d11 = await energieEnBase(OBJET_ENERGIE);
  const vu = await boiteDuTexte(PLAFOND_ST);
  verifier(`le onzième : AUCUNE écriture (${(await ecrituresDemo()) - e0}), toujours dix en base, la case NON cochée, « ${PLAFOND_ST} » AFFICHÉE dans l’écran (${JSON.stringify(vu)}) et annoncée`,
    (await ecrituresDemo()) === e0 && !!d11 && d11.sousTraitants.length === 10 && !(await coche(essai(10)))
    && !!vu && vu.y >= 0 && vu.bas <= vu.fenetre && (await annonces()).includes(PLAFOND_ST));
  const bCase = await essai(10).boundingBox();
  const bPorte = await parLibelle(PORTE_ST).boundingBox();
  verifier('…JUSTE SOUS les cases, avant la porte « Mes sous-traitants »', !!vu && !!bCase && !!bPorte && vu.y >= bCase.y + bCase.height - 1 && vu.bas <= bPorte.y + 1);
  await capture('2b6-plafond-sous-traitants');
  await fermerLEnergie();
  await quitterLaSaisie();
  verifier('…et la saisie se quitte sans que la garde de sortie se déclenche', !(await dansLaSaisie()));
  await page.evaluate(async (ids) => {
    const api = window.__opusModule('src/lib/api.js');
    for (const id of ids) await api.retirerSousTraitant(id);
  }, ajoutes);
  await page.setViewportSize(tailleAvant);
  await attendre(400);
});

/* RELECTURE ÉCRAN-1 DE 2b-6 (24/11/2026) : CE QUI VIENT D'ÊTRE RANGÉ DANS
   « MON ENTREPRISE » SE VOIT DANS LA CARTE DÈS LA FERMETURE — sans attendre
   la relecture qui la suit (`lireRegime`, discrète, GARDE les listes
   pendant qu'elle lit). Mesuré AVANT la correction : pendant toute cette
   relecture (jusqu'à 8 s sur la vraie base), la carte montrait l'ANCIENNE
   liste — « Aucun de vos signes de qualité ne porte ces travaux » et la
   case « Je ne détiens pas… » sous un travail qu'un signe venait de
   couvrir ; un sous-traitant retiré encore coché. La réponse de la
   relecture est RETENUE (`__opusRegime.retenir`), la carte et la rangée
   sont lues AVANT de la relâcher, puis après. Deux écritures par la VRAIE
   porte de l'application : le signe de démonstration MODIFIÉ (il porte
   aussi les combles), puis rendu ; un sous-traitant d'essai RETIRÉ. */
const sousLeTravail = async (libelle) => {
  const t = await texteLu();
  const j = t.indexOf(`\n${TITRE_LABEL}\n`);
  if (j < 0) return null;
  const i = t.indexOf(`\n${libelle}\n`, j);
  return i < 0 ? null : t.slice(i, i + 230);
};
await section('2b-6 : ce qui vient d’être rangé dans « Mon entreprise » se voit dans la carte DÈS la fermeture, la relecture retenue — un signe modifié, un sous-traitant retiré (relecture ÉCRAN-1)', async () => {
  const tailleAvant = page.viewportSize();
  await page.setViewportSize({ width: 393, height: 852 });
  await attendre(400);
  if (await dansLaSaisie()) await quitterLaSaisie();
  const fiche = await signesEtSousTraitantsDemo();
  const signe = fiche.labels[0];
  exiger(!!signe && !signe.categories.includes('isolation_combles'), 'le signe de démonstration ne porte pas les combles');

  /* 1. LE SIGNE MODIFIÉ PAR LA PORTE : il porte désormais les combles. */
  await allerAMesDevis();
  await ouvrirLeDevis('Isolation des combles et des murs');
  await ouvrirLEnergie();
  const avant = await sousLeTravail('Isolation des combles perdus');
  verifier('avant : sous les combles, « Aucun de vos signes de qualité ne porte ces travaux. » et UNE case « Je ne détiens pas… »',
    (avant || '').includes(ABSENT_LABEL) && (await caseEnergie(DECLARATION_LABEL).count()) === 1, JSON.stringify(avant));
  await toucher(parLibelle(PORTE_SIGNES));
  await parLibelle('Fermer « Mon entreprise »').waitFor({ timeout: 6000 });
  await attendre(1200);
  await toucher(page.getByRole('button', { name: new RegExp(`^${echapper(signe.intitule)}, `) }).first());
  await page.getByText('Un signe de qualité (label RGE)', { exact: true }).first().waitFor({ timeout: 6000 });
  await attendre(500);
  await toucher(page.locator('[aria-modal="true"]').last().getByRole('switch', { name: /^Isolation des combles perdus/ }).first());
  await attendre(300);
  await toucher(bouton('Enregistrer ce signe de qualité'));
  await jusqua(async () => (await bouton('Ajouter un signe de qualité').count()) === 1, 6000);
  await attendre(700);
  const f2 = await signesEtSousTraitantsDemo();
  exiger(f2.labels[0].categories.includes('isolation_combles'), 'le signe enregistré par la porte porte les combles');
  await page.evaluate(() => { window.__opusRegime.retenir = true; window.__opusRegime.retenues = []; });
  await toucher(parLibelle('Fermer « Mon entreprise »'));
  await jusqua(async () => (await parLibelle('Fermer « Mon entreprise »').count()) === 0, 4000);
  await attendre(400);
  const retenues1 = await page.evaluate(() => window.__opusRegime.retenues.length);
  const pendant = await sousLeTravail('Isolation des combles perdus');
  const casesPendant = await caseEnergie(DECLARATION_LABEL).count();
  const rangeePendant = await resumeEnergie();
  verifier(`PENDANT la relecture retenue (${retenues1}) : sous les combles, « Déclaré dans « Mon entreprise » : ${signe.intitule}… », AUCUNE `
    + `case « Je ne détiens pas… » (${casesPendant}), et la rangée « ${libelleEnergie(RESUMES_ENERGIE.st)} » (${rangeePendant})`,
  retenues1 >= 1 && (pendant || '').includes(`Déclaré dans « Mon entreprise » : ${signe.intitule}`) && casesPendant === 0
    && rangeePendant === libelleEnergie(RESUMES_ENERGIE.st), JSON.stringify(pendant));
  await capture('2b6-ecran1-signe-pendant');
  await page.evaluate(() => { window.__opusRegime.retenir = false; window.__opusRegime.retenues.splice(0).forEach((f) => f()); });
  await attendre(800);
  const apres = await sousLeTravail('Isolation des combles perdus');
  verifier('…la relecture relâchée : toujours « Déclaré dans « Mon entreprise » », toujours aucune case',
    (apres || '').includes('Déclaré dans « Mon entreprise »') && (await caseEnergie(DECLARATION_LABEL).count()) === 0);
  await fermerLEnergie(RETOUR_ENERGIE_DEVIS);
  /* Le signe est RENDU tel qu'il était (l'invariant de la fin le compare). */
  await page.evaluate(async (g) => {
    const api = window.__opusModule('src/lib/api.js');
    await api.enregistrerLabel({ organisme: g.organisme, intitule: g.intitule, reference: g.reference, categories: g.categories,
      valide_jusquau: g.valide_jusquau, justificatif_chemin: g.justificatif_chemin }, g.id);
  }, signe);
  const f3 = await signesEtSousTraitantsDemo();
  exiger(JSON.stringify(f3.labels) === JSON.stringify(fiche.labels), 'le signe de démonstration est rendu à l’identique');
  await quitterLaSaisie();

  /* 2. UN SOUS-TRAITANT RETIRÉ PAR LA PORTE, sur le brouillon de mesure (sa
        sous-traitance dit « Oui »). */
  const NOM_ST = 'Sous-traitant relecture';
  const idST = await page.evaluate(async (nom) => {
    const api = window.__opusModule('src/lib/api.js');
    const pose = await api.enregistrerSousTraitant({ raison_sociale: nom, siret: '00000496000019', label_detient: false });
    return pose.id;
  }, NOM_ST);
  exiger(!!idST, 'un sous-traitant d’essai rangé par la porte de l’application');
  await allerAMesDevis();
  await ouvrirLeDevis(OBJET_ENERGIE);
  await ouvrirLEnergie();
  verifier(`avant : la case « ${NOM_ST} » est dans la carte`, (await caseEnergie(NOM_ST).count()) === 1);
  await toucher(parLibelle(PORTE_ST));
  await parLibelle('Fermer « Mon entreprise »').waitFor({ timeout: 6000 });
  await attendre(1200);
  await toucher(page.getByRole('button', { name: new RegExp(`^${echapper(NOM_ST)}, `) }).first());
  await page.getByText('Un sous-traitant', { exact: true }).first().waitFor({ timeout: 6000 });
  await attendre(500);
  await toucher(bouton(/^Retirer ce sous-traitant/));
  await attendre(300);
  await toucher(bouton(/^Confirmer le retrait de ce sous-traitant/));
  await jusqua(async () => (await texteLu()).includes('Sous-traitant retiré.'), 6000);
  await attendre(600);
  const fST = await signesEtSousTraitantsDemo();
  exiger(!fST.sousTraitants.some((x) => String(x.id) === String(idST)), 'le sous-traitant d’essai est retiré par la porte');
  await page.evaluate(() => { window.__opusRegime.retenir = true; window.__opusRegime.retenues = []; });
  await toucher(parLibelle('Fermer « Mon entreprise »'));
  await jusqua(async () => (await parLibelle('Fermer « Mon entreprise »').count()) === 0, 4000);
  await attendre(400);
  const retenues2 = await page.evaluate(() => window.__opusRegime.retenues.length);
  const casePendant = await caseEnergie(NOM_ST).count();
  verifier(`PENDANT la relecture retenue (${retenues2}) : la case du sous-traitant RETIRÉ n’est plus dans la carte (${casePendant}), celle `
    + `de « ${ST_DEMO} » y est toujours`,
  retenues2 >= 1 && casePendant === 0 && (await caseEnergie(ST_DEMO).count()) === 1);
  await page.evaluate(() => { window.__opusRegime.retenir = false; window.__opusRegime.retenues.splice(0).forEach((f) => f()); });
  await attendre(800);
  verifier('…la relecture relâchée : toujours pas de case pour le sous-traitant retiré', (await caseEnergie(NOM_ST).count()) === 0);
  await fermerLEnergie();
  await quitterLaSaisie();
  await page.setViewportSize(tailleAvant);
  await attendre(400);
});

await section('2b-6 : un client qui commande pour son entreprise — « Sans objet pour ce client », la rangée à sa place, et la carte qui ne garde que sa phrase, rien d’effacé (§5.6)', async () => {
  const tailleAvant = page.viewportSize();
  await page.setViewportSize({ width: 393, height: 852 });
  await attendre(400);
  if (await dansLaSaisie()) await quitterLaSaisie();
  await allerAMesDevis();
  await ouvrirLeDevis(OBJET_ENERGIE);
  const avant = await energieEnBase(OBJET_ENERGIE);
  await choisirAuCarnet('SCI des Verlusses', 'verl');
  await toucher(bouton('Répondre'));
  await jusqua(async () => (await page.locator('[aria-modal="true"]').count()) === 1, 4000);
  await attendre(300);
  await toucher(rangeeDeLaFeuille(3));
  await reponseVue(REPONSE_PRO);
  await ecrituresEnRepos();
  await jusqua(async () => (await resumeEnergie()) === libelleEnergie(RESUMES_ENERGIE.sansObjet), 6000);
  verifier(`« pour son entreprise, dans son activité principale » : « ${libelleEnergie(RESUMES_ENERGIE.sansObjet)} »`,
    (await resumeEnergie()) === libelleEnergie(RESUMES_ENERGIE.sansObjet), await resumeEnergie());
  await noterHauteurEnergie(393, 'sans objet');
  await ouvrirLEnergie();
  const t = await texteLu();
  verifier('la carte : la seule phrase « Ce client commande pour son entreprise… », ni question, ni case, ni l’introduction',
    t.includes(ENTREPRISE_ENERGIE) && !t.includes(QUESTION_ENERGIE) && !t.includes(INTRO_ENERGIE) && (await page.getByRole('switch').count()) === 0);
  await capture('2b6-sans-objet');
  await fermerLEnergie();
  const apres = await energieEnBase(OBJET_ENERGIE);
  verifier('…et RIEN n’est effacé : les quatre colonnes sont celles d’avant', JSON.stringify(avant) === JSON.stringify(apres), JSON.stringify([avant, apres]));
  await page.setViewportSize({ width: 320, height: 852 });
  await attendre(600);
  await noterHauteurEnergie(320, 'sans objet');
  await page.setViewportSize({ width: 393, height: 852 });
  await attendre(400);
  await quitterLaSaisie();
  await page.setViewportSize(tailleAvant);
  await attendre(400);
});

await section('2b-6 : les phrases du propriétaire du 24/11 — sous « Aucun de ces travaux », la ligne d’état au repos de la carte « Énergie » (et celle de « Conditions »), « N travaux couverts » dans « Mon entreprise », en lecture et en édition, et le second appui de « Retirer ce signe de qualité » (DROIT6-3, ÉCRAN-4, ÉCRAN-6, ÉCRAN-7)', async () => {
  const tailleAvant = page.viewportSize();
  await page.setViewportSize({ width: 393, height: 852 });
  await attendre(400);
  if (await dansLaSaisie()) await quitterLaSaisie();
  const fiche = await signesEtSousTraitantsDemo();
  const signe = fiche.labels[0];
  /* Le nombre ATTENDU, compté ICI sur la donnée lue (jamais par la fonction
     de l'application), et écrit en toutes lettres : le signe de
     démonstration porte UN travail. */
  exiger(!!signe && Array.isArray(signe.categories) && new Set(signe.categories).size === 1,
    `le signe de démonstration « ${signe && signe.intitule} » porte UN travail (${JSON.stringify(signe && signe.categories)})`);

  /* 1. LA CARTE « ÉNERGIE », à titre privé : la phrase sous « Aucun »
        (DROIT6-3), et au repos « Chaque choix s’enregistre aussitôt. »
        (ÉCRAN-4) — l'ouvrir et la fermer n'écrit rien. */
  await allerAMesDevis();
  await ouvrirLeDevis('Isolation des combles et des murs');
  await ecrituresEnRepos();
  const e0 = await ecrituresDemo();
  await ouvrirLEnergie();
  await jusqua(async () => (await texteLu()).includes(REPOS_CHOIX), 4000);
  const tE = await texteLu();
  const iAucun = tE.indexOf(`\n${AUCUN_TRAVAUX}\n`);
  const iSousAucun = tE.indexOf(SOUS_AUCUN_ST);
  verifier('la carte « Énergie » : sous « Aucun de ces travaux », la phrase du propriétaire, ENTIÈRE (« ou d’énergie renouvelable », '
    + '« écrivez-le sur le devis, par exemple dans une réserve »), une fois, et plus « dites-le à votre client » (DROIT6-3)',
  iAucun >= 0 && iSousAucun > iAucun && tE.split(SOUS_AUCUN_ST).length === 2 && !tE.includes(ANCIEN_SOUS_AUCUN_ST),
    tE.slice(Math.max(0, iAucun), iAucun + 400));
  const iEtat = tE.indexOf(REPOS_CHOIX);
  const iIntro = tE.indexOf(INTRO_ENERGIE);
  verifier(`…au repos, sa ligne d’état dit « ${REPOS_CHOIX} », sous la barre et AVANT l’introduction — jamais « ${REPOS_CHAMP} » (ÉCRAN-4)`,
    iEtat >= 0 && iIntro > iEtat && tE.split(REPOS_CHOIX).length === 2 && !tE.includes(REPOS_CHAMP),
    tE.slice(0, Math.max(0, iIntro) + 40));
  await capture('2b6-phrases-energie');
  await fermerLEnergie();
  verifier(`…ouverte puis fermée sans un appui : aucune écriture (${(await ecrituresDemo()) - e0})`, (await ecrituresDemo()) - e0 === 0);

  /* 2. « CONDITIONS », une carte À CHAMPS TAPÉS : elle garde « Chaque champ
        s’enregistre quand vous le quittez. ». */
  await ouvrirConditionsDuDevis();
  await jusqua(async () => (await texteLu()).includes(REPOS_CHAMP), 4000);
  const tC = await texteLu();
  verifier(`« Conditions », une carte à champs tapés, garde « ${REPOS_CHAMP} » au repos, jamais « ${REPOS_CHOIX} »`,
    tC.split(REPOS_CHAMP).length === 2 && !tC.includes(REPOS_CHOIX), tC.slice(0, 200));
  await fermerConditionsDevis();
  await quitterLaSaisie();

  /* 3. « MON ENTREPRISE », EN LECTURE : sous l'intitulé du signe, sa ligne
        « 1 travail couvert », puis l'organisme et l'état (ÉCRAN-7). */
  const ouvrirMonEntreprise = async () => {
    await toucher(page.getByRole('tab', { name: 'Profil' }));
    await attendre(900);
    await toucher(parLibelle('Mon entreprise : identité et informations de devis'));
    await parLibelle('Fermer « Mon entreprise »').waitFor({ timeout: 6000 });
    await jusqua(async () => (await texteLu()).includes(signe.intitule), 6000);
    await attendre(400);
  };
  const fermerMonEntreprise = async () => {
    await toucher(parLibelle('Fermer « Mon entreprise »'));
    await attendre(500);
    /* Rien n'a été changé : si la fiche demande quand même, on quitte. */
    if ((await bouton('Quitter sans enregistrer').count()) > 0) await toucher(bouton('Quitter sans enregistrer'));
    await jusqua(async () => (await parLibelle('Fermer « Mon entreprise »').count()) === 0, 4000);
    await attendre(400);
  };
  const rangeeLue = (attendu) => `\n${signe.intitule}\n${attendu}\n${signe.organisme}\n`;
  await ouvrirMonEntreprise();
  const tLec = await texteLu();
  verifier(`« Mon entreprise », EN LECTURE : « ${signe.intitule} », puis « 1 travail couvert » sur SA ligne, puis l’organisme (ÉCRAN-7)`,
    tLec.includes(rangeeLue('1 travail couvert')) && tLec.indexOf(TITRE_SIGNES_ME) >= 0
    && tLec.indexOf(rangeeLue('1 travail couvert')) > tLec.indexOf(TITRE_SIGNES_ME),
    tLec.slice(Math.max(0, tLec.indexOf(signe.intitule) - 10), tLec.indexOf(signe.intitule) + 160));

  /* 4. EN ÉDITION : la même ligne, et le nom que lit VoiceOver la dit à la
        même place (« intitulé, 1 travail couvert, organisme, état. Modifier
        ce signe de qualité »). */
  await toucher(bouton(/^(Compléter|Modifier) mes informations de devis$/));
  const rangeeSigne = page.getByRole('button', { name: new RegExp(`^${echapper(signe.intitule)}, `) }).first();
  await rangeeSigne.waitFor({ timeout: 6000 });
  await rangeeSigne.scrollIntoViewIfNeeded();
  await attendre(400);
  const nomEd = net(await rangeeSigne.getAttribute('aria-label'));
  const texteEd = net(await rangeeSigne.innerText());
  verifier(`…EN ÉDITION, la rangée : « 1 travail couvert » sous l’intitulé, et dans son nom à la même place (« ${nomEd} »)`,
    nomEd.startsWith(`${signe.intitule}, 1 travail couvert, ${signe.organisme}, `) && nomEd.endsWith('. Modifier ce signe de qualité')
    && texteEd.startsWith(`${signe.intitule}\n1 travail couvert\n${signe.organisme}\n`), JSON.stringify(texteEd));
  await capture('2b6-phrases-signe-edition');

  /* 5. LE SECOND APPUI DE « RETIRER CE SIGNE DE QUALITÉ », SANS CONFIRMER
        (ÉCRAN-6) : la phrase du propriétaire à l'écran, et dans le nom du
        bouton ; puis « Annuler » — rien n'est retiré. */
  await toucher(rangeeSigne);
  await page.getByText('Un signe de qualité (label RGE)', { exact: true }).first().waitFor({ timeout: 6000 });
  await attendre(500);
  const avantRetrait = await texteLu();
  verifier('le formulaire du signe : avant tout appui sur « Retirer », la phrase des brouillons n’est PAS dite',
    !avantRetrait.includes(RETRAIT_SIGNE_COUTE) && (await bouton('Retirer ce signe de qualité').count()) === 1);
  await toucher(bouton('Retirer ce signe de qualité'));
  await attendre(400);
  const apresRetrait = await texteLu();
  const NOM_CONFIRMER = `Confirmer le retrait de ce signe de qualité. ${RETRAIT_SIGNE_COUTE}`;
  verifier('…au PREMIER appui (le second reste à faire) : « Confirmer le retrait », la phrase du propriétaire ENTIÈRE à l’écran, une '
    + 'fois, et le nom du bouton la dit (ÉCRAN-6)',
  apresRetrait.split(RETRAIT_SIGNE_COUTE).length === 2 && (await bouton(NOM_CONFIRMER).count()) === 1
    && (await bouton('Retirer ce signe de qualité').count()) === 0,
    apresRetrait.slice(Math.max(0, apresRetrait.indexOf('Confirmer le retrait') - 10), apresRetrait.indexOf('Confirmer le retrait') + 200));
  await capture('2b6-phrases-retirer-second-appui');
  await toucher(bouton('Annuler'));
  await jusqua(async () => (await page.getByText('Un signe de qualité (label RGE)', { exact: true }).count()) === 0, 4000);
  await attendre(400);
  const fApres = await signesEtSousTraitantsDemo();
  verifier('…« Annuler » : rien n’est retiré, le signe de démonstration est IDENTIQUE', JSON.stringify(fApres) === JSON.stringify(fiche));
  await fermerMonEntreprise();

  /* 6. LE PLURIEL ET LES DOUBLONS, au navigateur : le signe posé par la porte
        de l'application avec deux travaux, dont l'un écrit DEUX fois (la
        base les laisse passer) → « 2 travaux couverts », en lecture et en
        édition ; puis RENDU tel qu'il était. */
  const autre = signe.categories[0] === 'isolation_combles' ? 'ventilation' : 'isolation_combles';
  await page.evaluate(async ([g, a]) => {
    const api = window.__opusModule('src/lib/api.js');
    await api.enregistrerLabel({ organisme: g.organisme, intitule: g.intitule, reference: g.reference,
      categories: [...g.categories, a, ...g.categories], valide_jusquau: g.valide_jusquau, justificatif_chemin: g.justificatif_chemin }, g.id);
  }, [signe, autre]);
  const f2 = await signesEtSousTraitantsDemo();
  exiger(f2.labels[0].categories.length === 3 && new Set(f2.labels[0].categories).size === 2,
    `le signe porte trois catégories, dont deux distinctes (${JSON.stringify(f2.labels[0].categories)})`);
  await ouvrirMonEntreprise();
  const tLec2 = await texteLu();
  await toucher(bouton(/^(Compléter|Modifier) mes informations de devis$/));
  await rangeeSigne.waitFor({ timeout: 6000 });
  await rangeeSigne.scrollIntoViewIfNeeded();
  await attendre(400);
  const nomEd2 = net(await rangeeSigne.getAttribute('aria-label'));
  verifier(`deux travaux, dont un doublé : « 2 travaux couverts », en lecture ET en édition (« ${nomEd2} »)`,
    tLec2.includes(rangeeLue('2 travaux couverts')) && nomEd2.startsWith(`${signe.intitule}, 2 travaux couverts, ${signe.organisme}, `)
    && !tLec2.includes('3 travaux couverts'));
  await fermerMonEntreprise();
  await page.evaluate(async (g) => {
    const api = window.__opusModule('src/lib/api.js');
    await api.enregistrerLabel({ organisme: g.organisme, intitule: g.intitule, reference: g.reference, categories: g.categories,
      valide_jusquau: g.valide_jusquau, justificatif_chemin: g.justificatif_chemin }, g.id);
  }, signe);
  const f3 = await signesEtSousTraitantsDemo();
  exiger(JSON.stringify(f3) === JSON.stringify(fiche), 'le signe de démonstration est rendu à l’identique');
  await page.setViewportSize(tailleAvant);
  await attendre(400);
});

await section('2b-6 : la hauteur de la rangée « Énergie (label RGE) » ne bouge jamais — à 393, puis à 320, dans tous les états mesurés (§3.7, A.4)', async () => {
  for (const largeur of [393, 320]) {
    const hs = HAUTEURS_ENERGIE[largeur];
    noter(`${largeur} : les hauteurs de la rangée « Énergie »`, JSON.stringify(hs));
    const valeurs = [...new Set(hs.map(([, h]) => h))];
    verifier(`${largeur} : ${hs.length} état(s) mesuré(s), UNE hauteur (${valeurs.join(', ')})`,
      hs.length >= (largeur === 393 ? 10 : 2) && valeurs.length === 1 && valeurs[0] > 0);
  }
});

await section('2b-6 : l’invariant — le brouillon de mesure supprimé, les brouillons, les signes de qualité, les sous-traitants et l’énergie des devis de démonstration rendus à l’identique (§5.6)', async () => {
  await allerAMesDevis();
  await ouvrirLeDevis(OBJET_ENERGIE);
  await toucher(bouton('Supprimer ce brouillon'));
  await toucher(bouton('Confirmer la suppression de ce brouillon'));
  await jusqua(async () => !(await dansLaSaisie()), 6000);
  verifier(`le brouillon « ${OBJET_ENERGIE} » est supprimé`, !(await texte()).includes(OBJET_ENERGIE));
  const objets = await brouillonsDeMesDevis();
  noter('les brouillons après les sections 2b-6', JSON.stringify(objets));
  verifier(`les sections 2b-6 ne laissent aucun brouillon : ${BROUILLONS_AVANT_2B6.liste ? BROUILLONS_AVANT_2B6.liste.length : '?'} avant, ${objets.length} après, les mêmes`,
    Array.isArray(BROUILLONS_AVANT_2B6.liste) && JSON.stringify([...objets].sort()) === JSON.stringify([...BROUILLONS_AVANT_2B6.liste].sort()));
  const fiche = await signesEtSousTraitantsDemo();
  verifier('le signe de qualité et le sous-traitant de démonstration : IDENTIQUES', JSON.stringify(fiche) === JSON.stringify(AVANT_2B6.fiche),
    JSON.stringify([AVANT_2B6.fiche, fiche]));
  const ecarts = [];
  for (const o of DEVIS_SUIVIS_2B6) {
    const d = await energieEnBase(o);
    if (JSON.stringify(d) !== JSON.stringify(AVANT_2B6.devis[o])) ecarts.push(`${o} : ${JSON.stringify([AVANT_2B6.devis[o], d])}`);
  }
  verifier(`l’énergie des cinq devis de démonstration : identique (${ecarts.length} écart(s))`, ecarts.length === 0, ecarts.join(' | '));
});

await section('Les textes : la politique de confidentialité parle des devis', async () => {
  await toucher(page.getByRole('tab', { name: 'Profil' }));
  await attendre(900);
  await toucher(page.getByText('Confidentialité et sécurité', { exact: true }).first());
  await toucher(page.getByText('Politique de confidentialité', { exact: true }).first());
  await page.getByText('Les clients que vous enregistrez', { exact: true }).first().waitFor({ timeout: 6000 });
  const t = await texte();
  verifier('« Les clients que vous enregistrez » nomme les devis, et ce qu’une suppression de fiche n’efface pas',
    t.includes('de préparer des devis') && t.includes('Supprimer la fiche d’un client ne supprime pas ses devis'));
  verifier('« Combien de temps » dit ce qui relève de l’artisan', t.includes('relève de lui') && !/trois exceptions/.test(t));
  await page.getByText('Les clients que vous enregistrez', { exact: true }).first().scrollIntoViewIfNeeded();
  await capture('29-confidentialite-clients');
  await page.getByText('Combien de temps', { exact: true }).first().scrollIntoViewIfNeeded();
  await capture('30-confidentialite-combien');
});

await section('Un particulier n’a pas « Mes devis »', async () => {
  await toucher(page.getByRole('tab', { name: 'Profil' }));
  await attendre(900);
  await toucher(page.getByText('Se déconnecter', { exact: true }).first());
  await page.getByText('JE SUIS UN PARTICULIER').first().waitFor({ timeout: 10000 });
  await toucher(page.getByText('JE SUIS UN PARTICULIER').first());
  await attendre(2500);
  await toucher(page.getByRole('tab', { name: 'Profil' }));
  await attendre(1200);
  verifier('le profil d’un particulier ne montre ni « Mes devis » ni « Mes clients »',
    (await page.getByLabel('Mes devis', { exact: true }).count()) === 0
    && (await page.getByLabel('Mes clients', { exact: true }).count()) === 0);
  await capture('31-particulier');
});

/* « MON ENTREPRISE » → TVA : LE REFUS DE VIES, LA DÉCLARATION SUR L'HONNEUR,
   LE RETRAIT (lot 2b-2, cahier §3.7 et §5.5). La fiche pro de démonstration
   porte un numéro PUBLIÉ par l'annuaire : « Votre entreprise » n'y propose
   rien à écrire. Le chemin qui montre la saisie : un particulier qui passe
   pro avec l'entreprise d'essai SANS numéro publié (entrepreneur
   individuel), puis un numéro que la démonstration de VIES refuse. D'où sa
   place, la DERNIÈRE : elle part du compte particulier de la section
   d'avant, et n'en laisse aucun autre derrière elle.
   Ce qu'elle mesure : le bouton VIES qui NE BOUGE PAS quand la réponse
   arrive, le bloc « Vous êtes sûr de ce numéro ? » SOUS lui, la case (44
   points, décochée à chaque NOUVELLE réponse, et « Déclarer » qui dit ce qui
   manque tant qu'elle ne l'est pas), « déclaré » en vert, la déclaration qui
   reste quand VIES refuse de nouveau — et la case qui ne s'offre plus pour
   un numéro déjà déclaré —, puis le retrait en deux appuis. La règle P5
   (trois contrôles sans réponse en plus d'une heure) ne se mesure pas ici :
   il faudrait déplacer l'horloge ; elle est tenue par le banc de
   `verifier-tva`. */
const NUMERO_REFUSE = 'FRAB000004242';
const REFUS_VIES = 'VIES ne reconnaît pas ce numéro aujourd’hui.';
const PLUS_BAS = 'si vous le déclarez sur l’honneur, plus bas.';
const BLOC_DECLARATION = 'Vous êtes sûr de ce numéro ?';
const DECLARER = 'Déclarer ce numéro sur l’honneur';
const DECLARE_OK = 'Votre déclaration est enregistrée : ce numéro s’imprimera sur vos devis.';
const RETIRE_OK = 'Votre déclaration est retirée : ce numéro ne s’imprimera plus sur vos devis.';
await section('« Mon entreprise » → TVA : le refus de VIES, la déclaration sur l’honneur, le retrait (2b-2)', async () => {
  const tailleAvant = page.viewportSize();
  await page.setViewportSize({ width: 393, height: 852 });
  await attendre(400);
  await toucher(page.getByRole('tab', { name: 'Profil' }));
  await attendre(900);
  await toucher(page.getByText('Se déconnecter', { exact: true }).first());
  await page.getByText('JE SUIS UN PARTICULIER').first().waitFor({ timeout: 10000 });
  await toucher(page.getByText('JE SUIS UN PARTICULIER').first());
  await attendre(2500);
  await toucher(page.getByRole('tab', { name: 'Profil' }));
  await attendre(1200);
  await toucher(page.getByText('Je suis artisan : passer en compte professionnel', { exact: true }).first());
  await attendre(1200);
  await toucher(parLibelle('Afficher les numéros d’essai'));
  await attendre(400);
  await toucher(parLibelle('Essayer Entreprise active (entrepreneur individuel, sans nom)'));
  await attendre(1500);
  await toucher(page.getByRole('button', { name: /^Oui, c/ }).first());
  await attendre(800);
  await toucher(page.getByPlaceholder('Le nom que vos clients connaissent').first());
  await taper('Essai TVA');
  await toucher(bouton('Ajouter un métier'));
  await attendre(800);
  await toucher(parLibelle('Rechercher un métier'));
  await taper('maçon');
  await attendre(700);
  await toucher(page.getByRole('button', { name: /^Choisir le métier Maçon/ }).first());
  await attendre(800);
  if (await parLibelle('Fermer').count()) {
    const f = parLibelle('Fermer');
    if (await f.isVisible().catch(() => false)) { await toucher(f); await attendre(500); }
  }
  await toucher(page.getByLabel(/^Je déclare être le titulaire/).first());
  await toucher(bouton('Passer en compte professionnel'));
  await attendre(2500);
  if (await bouton('Plus tard').count()) { await toucher(bouton('Plus tard')); await attendre(600); }
  await toucher(page.getByRole('tab', { name: 'Profil' }));
  await attendre(1200);
  await toucher(parLibelle('Mon entreprise : identité et informations de devis'));
  await attendre(1200);
  exiger((await bouton('Écrire mon numéro de TVA').count()) === 1, 'l’entreprise d’essai n’a aucun numéro publié : « Écrire mon numéro de TVA » s’offre');
  await toucher(bouton('Écrire mon numéro de TVA'));
  await attendre(300);
  await toucher(parLibelle('Numéro de TVA intracommunautaire'));
  await taper(NUMERO_REFUSE);
  const vies0 = await bouton('Faire contrôler par VIES').boundingBox();
  await toucher(bouton('Faire contrôler par VIES'));
  const refus = await jusqua(async () => (await texteLu()).includes(REFUS_VIES), 8000);
  const vies1 = await bouton('Faire contrôler par VIES').boundingBox();
  const t2 = await texteLu();
  verifier(`le refus dit « …${PLUS_BAS} », et le bouton VIES ne bouge pas quand la réponse arrive (${vies0 && Math.round(vies0.y)} → ${vies1 && Math.round(vies1.y)})`,
    !!refus && t2.includes(PLUS_BAS) && !!vies0 && !!vies1 && Math.abs(vies0.y - vies1.y) < 1);
  verifier(`le bloc « ${BLOC_DECLARATION} » vient SOUS le bouton VIES`,
    t2.indexOf(BLOC_DECLARATION) > t2.indexOf('Faire contrôler par VIES') && t2.indexOf('Faire contrôler par VIES') > 0);
  await capture('2b2-tva-refus');
  const laCase = () => page.getByRole('checkbox').first();
  verifier('la case est décochée à l’arrivée de la réponse', (await laCase().getAttribute('aria-checked')) === 'false');
  await toucher(bouton(DECLARER));
  await attendre(400);
  verifier('case décochée : « Déclarer » DIT ce qui manque (« Cochez la déclaration… »), rien ne part', (await texteLu()).includes('Cochez la déclaration'));
  const caseBox = await laCase().boundingBox();
  verifier(`la case est une rangée de 44 points au moins (${caseBox && Math.round(caseBox.height)})`, !!caseBox && caseBox.height >= TOUCHE - 0.5);
  await toucher(laCase());
  await attendre(300);
  verifier('la case se coche', (await laCase().getAttribute('aria-checked')) === 'true');
  /* UNE NOUVELLE RÉPONSE DÉCOCHE LA CASE (S27) : le même numéro recontrôlé
     — le refus retenu revient — et la case cochée ne survit pas. */
  await toucher(bouton('Faire contrôler par VIES'));
  await jusqua(async () => (await texteLu()).includes(REFUS_VIES) && (await laCase().count()) === 1, 8000);
  await attendre(400);
  verifier('une nouvelle réponse de VIES : la case est DÉCOCHÉE de nouveau', (await laCase().getAttribute('aria-checked')) === 'false');
  await toucher(laCase());
  await attendre(300);
  await toucher(bouton(DECLARER));
  const decl = await jusqua(async () => (await texteLu()).includes(DECLARE_OK), 6000);
  const t3 = await texteLu();
  const couleur = await page.evaluate((debut) => {
    const e = [...document.querySelectorAll('body *')].find((x) => x.children.length === 0 && (x.innerText || '').startsWith(debut));
    let b = e;
    while (b && getComputedStyle(b).borderLeftWidth === '0px') b = b.parentElement;
    return b ? getComputedStyle(b).borderLeftColor : null;
  }, 'Votre déclaration est enregistrée');
  verifier(`« déclaré » se dit en vert (${couleur}), avec la note « Déclaré sur l’honneur par vous le … »`,
    !!decl && new RegExp(`Déclaré sur l’honneur par vous le ${DATE_JJ_MM}`).test(t3) && couleur === 'rgb(31, 122, 77)', couleur);
  await capture('2b2-tva-declaree');
  /* RECONTRÔLER SANS RETAPER : le refus retenu revient, la déclaration
     RESTE, et la case ne s'offre plus pour ce numéro déjà déclaré (S29). */
  await toucher(bouton('Faire contrôler de nouveau par VIES'));
  const reste = await jusqua(async () => new RegExp(`Votre déclaration sur l’honneur du ${DATE_JJ_MM} reste enregistrée : il continue de s’imprimer sur vos devis\\.`)
    .test(await texteLu()), 8000);
  verifier('recontrôlé : le refus garde la déclaration, et le dit — et la case ne s’offre pas pour un numéro déjà déclaré',
    !!reste && new RegExp('Déclaré sur l’honneur par vous le').test(await texteLu()) && (await page.getByRole('checkbox').count()) === 0);
  await capture('2b2-tva-recontrole');
  await toucher(bouton('Retirer cette déclaration'));
  await attendre(300);
  verifier('le retrait demande un second appui', (await bouton('Confirmer : retirer la déclaration').count()) === 1);
  await toucher(bouton('Confirmer : retirer la déclaration'));
  const ret = await jusqua(async () => (await texteLu()).includes(RETIRE_OK), 6000);
  verifier('la déclaration est retirée, et le dit', !!ret);
  await capture('2b2-tva-retiree');
  await toucher(parLibelle('Fermer « Mon entreprise »'));
  await page.setViewportSize(tailleAvant);
  await attendre(400);
});

/* ======================================================================== */
/*  « POUR LE REMETTRE » PASSE AU VERT — demande du propriétaire, 25/11/2026 */
/* ======================================================================== */
/* Le propriétaire, le 25/11 : « quand tout est ok c'est écrit ce devis 0
   point votre entreprise 0 point, c'est très bien, mais la case reste
   toujours en orange ; on pourrait la faire passer en vert quand tout est
   ok, comme ça en un coup d'œil on sait que c'est bon ».
   La RÈGLE est `ligneRemisePrete` (devis.js) : `verifier-devis` la fait
   tourner sur sa grille, sous `node`. Ce que seul un navigateur dit, c'est
   ici : la COULEUR CALCULÉE du filet et des deux titres, la COCHE posée
   APRÈS le titre (la couleur ne porte jamais l'information seule ; après,
   pour que le titre ne bouge pas — relecture du vert, E5),
   l'étiquette parlée, la HAUTEUR — le vert ne doit rien faire sauter sous le
   doigt —, et surtout que le vert ne s'allume JAMAIS sur ce qui n'est pas
   sûr : pendant un envoi, sur une ligne non enregistrée (la dernière liste
   peut pourtant dire « aucun point » partout), sur une lecture coupée —
   ni entre la CONFIRMATION d'une écriture et le retour de la liste
   (relecture du vert, VERT-1 : la liste d'avant l'écriture n'est plus
   sûre), ni quand la relecture des totaux échoue (VERT-2).

   POURQUOI EN DERNIER, ET POURQUOI ELLE RECHARGE LA PAGE. Pour voir le vert,
   il faut une entreprise SANS point ; la démonstration en garde cinq exprès
   (`verifier-emetteur` l'exige — comme chez le propriétaire, dont VIES
   refuse encore le n° de TVA). On les complète PAR L'ÉCRAN, comme le ferait
   l'artisan : les boutons « Compléter dans « Mon entreprise » » de la carte
   « Pour le remettre ». Or la démonstration GARDE en mémoire ce qu'on y
   écrit, tant que la page vit : posée plus haut, cette section aurait changé
   ce que mesurent les suivantes (le « Muret » de 2b-1 compte les points de
   l'entreprise et les veut ≥ 1 ; 2b-4 veut des frais de déplacement NON
   déclarés et « aucun avis » sur le « Muret »…). Elle vient donc APRÈS la
   dernière section, juste avant le résumé, et ne laisse rien derrière elle
   que ce résumé. Et elle RECHARGE la page d'abord : la section d'avant a
   quitté le compte de démonstration (un particulier passé pro, rangé en
   mémoire sous l'identifiant même du compte de démonstration) ; une
   démonstration NEUVE rend le « Muret » tel qu'il naît — 0 point au devis,
   cinq à l'entreprise —, qu'on joue cette section seule (`SEULEMENT=…`) ou
   après toutes les autres.

   CE QUI EST SIMULÉ : rien de plus que les crochets décrits en tête du
   fichier — l'écriture RALENTIE (`__opusPauseEcritures`), pour que l'envoi
   dure le temps d'être vu, la lecture de la liste COUPÉE
   (`__opusListe.casser`), et la relecture des TOTAUX RETENUE puis relâchée,
   telle quelle ou en échec (`__opusTotaux`, relecture du vert). Le reste est
   le vrai code de l'écran.

   LES COULEURS ATTENDUES sont écrites EN TOUTES LETTRES : une mesure qui les
   importerait du code ne vérifierait rien. Elles sont comparées à `theme.js`
   une fois, pour dire laquelle a bougé si l'une bouge.

   LES CAPTURES, pour le propriétaire : à 393 points de large et à DEUX
   pixels par point (la densité d'un iPhone), posée par le protocole de
   Chrome le temps de la photo, puis rendue. Avec `--captures <dossier>`
   seulement, comme les autres. */
const VERT_FILET = 'rgb(31, 122, 77)'; // C.ok, ce qu'on dessine (le filet, la coche)
const VERT_TITRE = 'rgb(28, 112, 70)'; // C.okTexte, ce qu'on lit (le titre)
const ORANGE_FILET = 'rgb(177, 66, 18)'; // C.accentTexte, l'orange de lecture
const BLEU_TITRE_BAS = 'rgb(27, 75, 107)'; // C.accent2, le titre de la rangée du bas
const VERT_DIT = 'Pour le remettre : ce devis — aucun point · votre entreprise — aucun point. Ouvrir la liste';
const RIEN_NE_MANQUE_DEVIS = 'Ce devis : rien ne manque de ce qu’Opus vérifie aujourd’hui.';
const EN_ROUTE_DIT = `Pour le remettre : ${EN_ROUTE_LIGNE} Ouvrir la liste`;
const NON_LUE_DIT = 'Liste de ce qu’il manque non lue. Réessayer';
/* Les cinq points de l'entreprise de démonstration (exigés par
   `verifier-emetteur` : capital, médiateur, modalités d'exécution,
   réclamations, frais de déplacement), par l'étiquette parlée de leur
   bouton — celle que `actionDuPoint` compose. */
const COMPLETER = 'Compléter dans « Mon entreprise » : ';
const POINTS_DEMO = [
  'Capital social', 'Médiateur de la consommation', 'Vos conditions, modalités d’exécution',
  'Vos conditions, réclamations', 'Vos tarifs',
].map((s) => `${COMPLETER}${s}`);
/* Le glyphe « check » de Feather, LU dans la table de `@expo/vector-icons` :
   la coche se reconnaît à son glyphe, pas à sa seule présence — le chevron
   de la ligne est un glyphe Feather lui aussi. */
const GLYPHES_FEATHER = JSON.parse(readFileSync('node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/glyphmaps/Feather.json', 'utf8'));
const GLYPHE_CHECK = GLYPHES_FEATHER.check;

/** LA SONDE, posée dans la page : les deux lignes « Pour le remettre » (la
 *  première est celle du haut, la dernière la rangée du bas), et pour
 *  chacune ce qu'on VOIT — le filet gauche, la couleur CALCULÉE du titre, le
 *  glyphe posé dans la rangée du titre (la coche), les boîtes — et ce qu'elle
 *  DIT (son étiquette). Le titre se cherche hors des gabarits cachés. */
const poserLaSondeDuVert = () => page.evaluate(() => {
  window.__opusSondeVert = () => {
    const plat = (x) => String(x || '').replace(/\s+/g, ' ').trim();
    const glyphe = (t) => {
      const c = [...String(t || '')];
      return c.length === 1 && c[0].codePointAt(0) >= 0xe000 && c[0].codePointAt(0) <= 0xf8ff;
    };
    const boite = (x) => {
      const b = x.getBoundingClientRect();
      const r = (v) => Math.round(v * 10) / 10;
      return { x: r(b.x), y: r(b.y), l: r(b.width), h: r(b.height) };
    };
    const lire = (e) => {
      const cs = getComputedStyle(e);
      const titre = [...e.querySelectorAll('*')]
        .find((x) => x.children.length === 0 && plat(x.innerText) === 'Pour le remettre' && !x.closest('[aria-hidden="true"]')) || null;
      const rangee = titre ? titre.parentElement : null;
      const glyphes = rangee ? [...rangee.querySelectorAll('*')].filter((x) => x !== titre && x.children.length === 0 && glyphe(x.innerText)) : [];
      const g = glyphes[0] || null;
      return {
        libelle: plat(e.getAttribute('aria-label')),
        filet: cs.borderLeftColor,
        filetLargeur: cs.borderLeftWidth,
        titre: titre ? getComputedStyle(titre).color : null,
        tailleTitre: titre ? getComputedStyle(titre).fontSize : null,
        boiteTitre: titre ? boite(titre) : null,
        boiteRangee: rangee ? boite(rangee) : null,
        coche: g ? {
          code: g.innerText.codePointAt(0), couleur: getComputedStyle(g).color, taille: getComputedStyle(g).fontSize, boite: boite(g),
        } : null,
        nbGlyphes: glyphes.length,
        hauteur: Math.round(e.getBoundingClientRect().height * 10) / 10,
      };
    };
    const ls = [...document.querySelectorAll('[aria-label^="Pour le remettre"], [aria-label^="Liste de ce qu"]')];
    return { nb: ls.length, haut: ls.length ? lire(ls[0]) : null, bas: ls.length > 1 ? lire(ls[ls.length - 1]) : null };
  };
});
const sondeDuVert = () => page.evaluate(() => window.__opusSondeVert());
/* Une ligne est « verte » dès que l'UN de ses signes l'est : le filet (en
   haut seulement — la rangée du bas n'en a pas), le titre, ou une coche. Un
   vert à moitié posé est un vert. */
const estVerte = (x, avecFilet) => !!x && ((avecFilet && x.filet === VERT_FILET) || x.titre === VERT_TITRE || x.titre === VERT_FILET || !!x.coche);

/** L'ENREGISTREUR : à chaque image, ce que les deux lignes disent et si
 *  elles sont vertes — on ne garde que les changements. Un vert qui ne
 *  durerait qu'une image se verrait ici, pas dans un relevé ponctuel. */
const demarrerLeTemoinDuVert = () => page.evaluate(({ vf, vt }) => {
  window.__opusVertVus = [];
  window.__opusVertFin = false;
  /* UNE GÉNÉRATION par enregistreur : relancé juste après l'arrêt du
     précédent, avant qu'une image ait passé, l'ancienne boucle relirait le
     drapeau remis à faux et continuerait — deux boucles, des doublons dans
     le relevé (vu le 25/11 sur la lecture coupée). Seule la dernière vit. */
  window.__opusVertGen = (window.__opusVertGen || 0) + 1;
  const gen = window.__opusVertGen;
  const vert = (x, f) => !!x && ((f && x.filet === vf) || x.titre === vt || x.titre === vf || !!x.coche);
  let prec = '';
  const pas = () => {
    if (window.__opusVertGen !== gen) return;
    const s = window.__opusSondeVert();
    const v = [s.haut ? s.haut.libelle : null, vert(s.haut, true), s.bas ? s.bas.libelle : null, vert(s.bas, false)];
    const k = JSON.stringify(v);
    if (k !== prec) { window.__opusVertVus.push(v); prec = k; }
    if (!window.__opusVertFin) requestAnimationFrame(pas);
  };
  requestAnimationFrame(pas);
}, { vf: VERT_FILET, vt: VERT_TITRE });
const arreterLeTemoinDuVert = () => page.evaluate(() => { window.__opusVertFin = true; return window.__opusVertVus.slice(); });
/** Juger un enregistrement : l'état mesuré (`vu`, une étiquette) a bien été
 *  VU — sinon la mesure ne prouve rien —, aucune image n'a été verte sous une
 *  autre étiquette que celle du 0 / 0 sûr, toute image qui dit le 0 / 0 sûr
 *  est verte (le dessin ne traîne pas derrière le texte), et la dernière est
 *  verte des deux côtés. */
const jugerLeTemoin = (vus, vu, ou) => {
  const vuOk = vus.some(([h]) => vu(h));
  const fautes = vus.filter(([h, vh, b, vb]) => (vh || vb) && !(h === VERT_DIT && b === VERT_DIT));
  const enRetard = vus.filter(([h, vh, b, vb]) => (h === VERT_DIT && !vh) || (b === VERT_DIT && !vb));
  const der = vus[vus.length - 1] || [];
  /* Ce qui est noté : chaque changement, l'étiquette du haut PUIS celle du
     bas (sans « Pour le remettre : » ni « Ouvrir la liste »), et leur vert. */
  const court = (x) => String(x || '').replace(/^Pour le remettre : /, '').replace(/\.? ?Ouvrir la liste$/, '');
  noter(`${ou} — images enregistrées (changements)`, `${vus.length} : ${JSON.stringify(vus.map(([h, vh, b, vb]) => [court(h), vh, court(b), vb]))}`);
  verifier(`${ou} : l’état mesuré a bien été VU (${vus.filter(([h]) => vu(h)).length} image(s)), et le vert ne s’est allumé à AUCUNE `
    + `image sous une autre étiquette que « aucun point · aucun point » (${fautes.length} faute(s))`, vuOk && fautes.length === 0,
  JSON.stringify(fautes.slice(0, 4)));
  verifier(`${ou} : toute image qui dit « aucun point · aucun point » est verte en haut ET en bas (${enRetard.length} en retard), et la `
    + 'dernière l’est', enRetard.length === 0 && der[0] === VERT_DIT && der[1] === true && der[2] === VERT_DIT && der[3] === true,
  JSON.stringify([enRetard.slice(0, 3), der]));
};

/** Les hauteurs des deux lignes, à 393 puis à 320 points de large (et
 *  l'étiquette lue à chaque largeur, pour qu'on sache ce qui a été mesuré). */
const hauteursDuVert = async () => {
  const r = {};
  for (const [L, H] of [[393, 852], [320, 568]]) {
    await page.setViewportSize({ width: L, height: H });
    await attendre(700);
    const s = await sondeDuVert();
    r[L] = { haut: s.haut && s.haut.hauteur, bas: s.bas && s.bas.hauteur, dit: s.haut && s.haut.libelle };
  }
  await page.setViewportSize({ width: 393, height: 852 });
  await attendre(600);
  return r;
};

/** UNE CAPTURE À DEUX PIXELS PAR POINT : `Emulation.setDeviceMetricsOverride`
 *  le temps de la photo (Playwright ne change pas la densité d'un contexte
 *  déjà ouvert), puis la densité d'avant, rendue et VÉRIFIÉE. `cible` est
 *  amenée au milieu de l'écran d'abord. Rend `{ chemin, largeur, hauteur }`
 *  lus dans l'en-tête du PNG, ou `null` sans `--captures`. */
const captureAuDouble = async (nom, cible = null) => {
  if (!DOSSIER) return null;
  if (cible) {
    await cible.evaluate((e) => e.scrollIntoView({ block: 'center' }));
    await attendre(500);
  }
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 393, height: 852, deviceScaleFactor: 2, mobile: true });
  await attendre(700);
  const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
  const octets = Buffer.from(data, 'base64');
  const chemin = `${DOSSIER}/${nom}.png`;
  writeFileSync(chemin, octets);
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 393, height: 852, deviceScaleFactor: 1, mobile: true });
  await page.setViewportSize({ width: 393, height: 852 });
  await attendre(500);
  const info = { chemin, largeur: octets.readUInt32BE(16), hauteur: octets.readUInt32BE(20) };
  noter(`capture « ${nom} »`, `${info.chemin} (${info.largeur} × ${info.hauteur} pixels)`);
  return info;
};

/** Le compte de l'entreprise, lu dans la carte ouverte : « Votre entreprise —
 *  N point(s) » ou « aucun point ». */
const pointsDeLEntreprise = async () => {
  const m = /Votre entreprise — (aucun point|\d+ points?)/.exec(await texteLu());
  return m ? nombre(m[1]) : null;
};
const boutonsCompleter = async () => (await page.getByRole('button', { name: /^Compléter dans « Mon entreprise » : / })
  .evaluateAll((es) => es.map((e) => e.getAttribute('aria-label') || ''))).map(net);
const enregistrerMonEntreprise = async () => {
  await toucher(bouton('Enregistrer mes informations de devis'));
  const ok = await jusqua(async () => (await bouton(/^(Compléter|Modifier) mes informations de devis$/).count()) > 0, 8000);
  verifier('« Mon entreprise » : enregistré, la fiche revient en lecture', !!ok, (await texteLu()).slice(0, 400));
  await toucher(parLibelle('Fermer « Mon entreprise »'));
  await jusqua(async () => (await parLibelle('Fermer « Mon entreprise »').count()) === 0, 4000);
  await attendre(600);
};

/* LA RANGÉE DE L'APERÇU (2c-1, cahier §6.1, §8.2) — mesurée ici parce
   qu'elle vit dans `BasDuDevis`, avec ses voisines ; ce que la CARTE fait
   (le cadre web, l'enregistrement, les refus) est dans `mesure-apercu`. */
const RANGEE_APERCU = 'Voir l’aperçu du devis, en pages A4, sans numéro. Opus ne l’envoie nulle part.';
const PHRASE_PAS_EN_BASE = 'L’aperçu sera possible dès que ce devis aura une ligne ou un objet.';
await section('2c-1 : la rangée « Aperçu du devis (page A4) » — dans le bas du devis, après « Pour le remettre » et avant « Supprimer ce brouillon », 44 points par sa BOÎTE ; un brouillon neuf : sa phrase, sur la même hauteur, et aucune rangée (cahier §6.1)', async () => {
  const tailleAvant = page.viewportSize();
  /* L'étape en cours, dite dans le message si un geste échoue : une cible
     introuvable doit dire LAQUELLE. */
  let etape = 'début';
  try {
    /* UNE DÉMONSTRATION NEUVE, sur le compte pro : la section d'avant (la
       TVA, 2b-2) laisse un particulier passé pro, sans les brouillons de
       la démonstration. Même geste que la section qui suit. */
    etape = 'une démonstration neuve, sur le compte pro';
    await page.setViewportSize({ width: 393, height: 852 });
    await page.goto(`http://localhost:${PORT}`, { waitUntil: 'domcontentloaded' });
    await jusqua(async () => (await page.getByText('JE SUIS UN PROFESSIONNEL').count()) > 0
      || (await page.getByRole('tab', { name: 'Profil' }).count()) > 0, 120000, 500);
    if (await page.getByText('JE SUIS UN PROFESSIONNEL').count()) {
      await toucher(page.getByText('JE SUIS UN PROFESSIONNEL').first());
      await attendre(3000);
    }
    if (await page.getByText('Plus tard').first().count()) { await toucher(page.getByText('Plus tard').first()); await attendre(800); }
    await toucher(page.getByRole('tab', { name: 'Profil' }));
    await attendre(900);
    if ((await parLibelle('Mes devis').count()) === 0) {
      await toucher(page.getByText('Se déconnecter', { exact: true }).first());
      await page.getByText('JE SUIS UN PROFESSIONNEL').first().waitFor({ timeout: 10000 });
      await toucher(page.getByText('JE SUIS UN PROFESSIONNEL').first());
      await attendre(3000);
      if (await page.getByText('Plus tard').first().count()) { await toucher(page.getByText('Plus tard').first()); await attendre(800); }
    }
    exiger(/MODE DÉMONSTRATION/.test(await texte()), 'la page rechargée est en démonstration, sur le compte pro');
    for (const largeur of [393, 320]) {
      etape = `à ${largeur}, « Mes devis »`;
      await page.setViewportSize({ width: largeur, height: 852 });
      await attendre(400);
      /* Déjà sur « Mes devis » (on en sort à chaque tour), la barre du bas
         n'y ramènerait pas : « Profil » y est déjà l'onglet choisi. */
      if (!(await page.getByText('Nouveau devis', { exact: true }).count())) await allerAMesDevis();
      etape = `à ${largeur}, ouvrir « Muret de clôture »`;
      const nom = 'Muret de clôture';
      await ouvrirLeDevis(nom);
      etape = `à ${largeur}, la rangée de l’aperçu`;
      const rangee = parLibelle(RANGEE_APERCU);
      await rangee.scrollIntoViewIfNeeded().catch(() => {});
      await attendre(300);
      const b = await rangee.boundingBox();
      const remise = await page.locator('[aria-label^="Pour le remettre"]').last().boundingBox();
      const conditions = await page.getByLabel(/^Conditions : /).first().boundingBox();
      const supprimer = await bouton('Supprimer ce brouillon').boundingBox();
      verifier(`à ${largeur} : « ${nom} » — la rangée est UNE (« ${(await rangee.innerText().catch(() => '')).split('\n')[0].trim()} »), ${TOUCHE} points au moins par sa boîte (${b && Math.round(b.height)} × ${b && Math.round(b.width)})`,
        (await page.getByLabel(RANGEE_APERCU, { exact: true }).count()) === 1 && !!b && b.height >= TOUCHE - 0.5 && b.width >= TOUCHE - 0.5
        && (await rangee.innerText().catch(() => '')).includes('Aperçu du devis (page A4)'));
      verifier(`…après « Conditions » (y ${conditions && Math.round(conditions.y)}) et la rangée « Pour le remettre » du bas (y ${remise && Math.round(remise.y)}), `
        + `avant « Supprimer ce brouillon » (y ${supprimer && Math.round(supprimer.y)}) : y ${b && Math.round(b.y)}`,
      !!b && !!remise && !!conditions && !!supprimer && conditions.y < b.y && remise.y < b.y && b.y + b.height <= supprimer.y + 0.5);
      await capture(`2c1-rangee-apercu-${largeur}`);
      etape = `à ${largeur}, quitter la saisie`;
      await quitterLaSaisie();
      /* UN BROUILLON NEUF, pas encore en base : la phrase, à la place de la
         rangée, sur la MÊME hauteur — rien ne saute quand il y entre. Rien
         n'est tapé : aucune écriture, aucun brouillon de plus. */
      etape = `à ${largeur}, « Nouveau devis »`;
      await toucher(page.getByText('Nouveau devis', { exact: true }).first());
      await page.getByText(BANDEAU).first().waitFor({ timeout: 8000 });
      await attendre(700);
      const phrase = page.getByText(PHRASE_PAS_EN_BASE, { exact: true }).first();
      await phrase.scrollIntoViewIfNeeded().catch(() => {});
      const hp = await phrase.evaluate((e) => e.parentElement.getBoundingClientRect().height).catch(() => null);
      verifier(`à ${largeur} : un brouillon neuf — « ${PHRASE_PAS_EN_BASE} », sur ${TOUCHE} points au moins (${hp && Math.round(hp)}), et aucune rangée`,
        (await phrase.count()) === 1 && hp >= TOUCHE - 0.5 && (await page.getByLabel(RANGEE_APERCU, { exact: true }).count()) === 0);
      etape = `à ${largeur}, quitter le brouillon neuf`;
      await quitterLaSaisie();
    }
  } catch (e) {
    throw new Error(`${etape} : ${e && e.message}`);
  } finally {
    await page.setViewportSize(tailleAvant).catch(() => {});
    await attendre(400);
  }
});

await section('2c-2 : la carte « Déchets » dit, sous le coût, que le devis le dira « compris dans les prix » (réponse Q5, cahier §6.2) — sur « Muret de clôture » et « Rénovation salle de bains »', async () => {
  /* Écrit ICI en toutes lettres (jamais lu dans `devis.js`) : une mesure qui
     relirait la constante suivrait un texte fautif. */
  const COMPRIS = 'Le devis dira que ce coût est compris dans les prix de vos lignes : s’il ne l’est pas, ajoutez une '
    + 'ligne pour l’évacuation des déchets.';
  const tailleAvant = page.viewportSize();
  await page.setViewportSize({ width: 393, height: 852 });
  await attendre(400);
  await allerAMesDevis();
  for (const nom of ['Muret de clôture', 'Rénovation salle de bains']) {
    await ouvrirLeDevis(nom);
    await ouvrirLesDechets();
    const t = await texteLu();
    const iAide = t.indexOf('Une estimation, qui ne s’ajoute pas au total.');
    const iCompris = t.indexOf(COMPRIS);
    verifier(`« ${nom} » : la phrase « Le devis dira que ce coût est compris dans les prix… », ENTIÈRE, juste après l’aide du coût`,
      iAide >= 0 && iCompris > iAide && iCompris - iAide < 400, `${iAide} / ${iCompris}`);
    await capture(`2c2-dechets-compris-${nom.startsWith('Muret') ? 'muret' : 'renovation'}`);
    await fermerLesDechets();
    await quitterLaSaisie();
  }
  if (tailleAvant) await page.setViewportSize(tailleAvant);
});

/* ======================================================================== */
/*  2c-3b-4a — « MES DEVIS » AVEC SES DEVIS VALIDÉS, LA FICHE, « SES        */
/*  DEVIS », LA SUPPRESSION (cahier §6.4 à §6.6, plan D.2)                  */
/*                                                                          */
/*  En démonstration : les deux GRAINES validées (`fabriquerDevisValidesDemo`*/
/*  — « Remplacement du ballon d’eau chaude », validé, son document rangé ; */
/*  « Reprise d’un enduit de façade », validé, son document PAS rangé) sont */
/*  versées par `baseDevisDeDemo()`. Ce qu'on attend est écrit EN TOUTES     */
/*  LETTRES (une mesure qui importerait les textes du code ne vérifierait    */
/*  rien) ; le jour de chaque validation se calcule ICI, depuis la date que  */
/*  la démonstration pose, par `Intl` à l'heure de Paris — une autre         */
/*  écriture que `jourAParis`. Elles viennent JUSTE AVANT la section du vert */
/*  (qui, avec celle de M2, doit finir le fichier : `verifier-devis`, s.) :  */
/*  la suppression retire un devis validé de la démonstration, et aucune des */
/*  deux sections qui suivent ne lit un devis validé.                        */
/* ======================================================================== */
const GRAINES_4A = fabriquerDevisValidesDemo(new Date());
const jourDeParis4a = (iso) => new Intl.DateTimeFormat('fr-FR', {
  timeZone: 'Europe/Paris', day: '2-digit', month: '2-digit', year: 'numeric',
}).format(new Date(iso));
const remisLe4a = (id) => (GRAINES_4A.validations.find((v) => v.devisId === id) || {}).remisLe;
const JOUR_VALIDE_4A = jourDeParis4a(remisLe4a(DEVIS_DEMO_IDS.valide));
const JOUR_A_RANGER_4A = jourDeParis4a(remisLe4a(DEVIS_DEMO_IDS.aRanger));
/* 2c-5a (constructeur 4, cahier 2c-5 v2 §5.8), AJOUTÉ EN LE DISANT : les
   graines de la réponse notée — validées aujourd'hui (l'une finit dans deux
   jours, l'autre est rangée du jour) ou l'an dernier (35 devis, numérotés
   dans LEUR année). Les nombres de « Mes devis » s'écrivent
   ICI, en toutes lettres : 39 validés, dont 2 documents à ranger ; 3 « En
   attente », 2 « À modifier », 29 « Acceptés » (28 cartes : la case est
   COUPÉE), 1 « Refusés », 2 « Sans suite ». (2c-5b, étape 3, EN LE DISANT :
   la nouvelle version ajoute une paire validée l'an dernier — l'ancien en
   « Sans suite », sa version en « À modifier » — et un sixième brouillon ;
   c'étaient 37, 1 et 1.) */
/* 2c-5b (29/12/2026, C19 du plan), CHANGÉ EN LE DISANT : LES NUMÉROS SE LISENT
   DANS LES GRAINES. La démonstration numérote d'après l'HORLOGE (l'année de
   Paris de chaque validation, un rang qui repart à 1 chaque 1er janvier) ;
   « DEV-2026-0001 » écrit ici en toutes lettres aurait fait rougir les
   sections 4a, 4b, 2c-4b et 2c-5a dès le 1er janvier 2027, sans qu'une ligne
   du code ait changé. La règle du numéro est RÉÉCRITE ici (jamais celle de
   `devis-demo.js`, que cette mesure juge) : les validations dans leur ordre,
   l'année de Paris, un compteur par année, quatre chiffres au moins. */
const NUMEROS_4A = {};
const RANGS_4A = {};
[...GRAINES_4A.validations].sort((a, b) => Date.parse(a.remisLe) - Date.parse(b.remisLe)).forEach((v) => {
  const annee = jourDeParis4a(v.remisLe).slice(-4);
  RANGS_4A[annee] = (RANGS_4A[annee] || 0) + 1;
  NUMEROS_4A[v.devisId] = `DEV-${annee}-${String(RANGS_4A[annee]).padStart(4, '0')}`;
});
const N_VALIDE_4A = NUMEROS_4A[DEVIS_DEMO_IDS.valide];
const N_A_RANGER_4A = NUMEROS_4A[DEVIS_DEMO_IDS.aRanger];
const N_FIN_PROCHE_4A = NUMEROS_4A[DEVIS_DEMO_IDS.finProche];
const N_DU_JOUR_4A = NUMEROS_4A[DEVIS_DEMO_IDS.duJour];
const N_A_RANGER_FINI_4A = NUMEROS_4A[DEVIS_DEMO_IDS.aRangerFini];
const N_REFUSE_4A = NUMEROS_4A[DEVIS_DEMO_IDS.refuse];
/* Les notés acceptés, la note la plus récente d'abord — l'ordre de leur case :
   le premier en tête, le 28e au bout de la liste, le 29e pas montré. */
const N_ACCEPTES_4A = GRAINES_4A.suites.filter((x) => x.suite === 'accepte')
  .sort((a, b) => Date.parse(b.noteLe) - Date.parse(a.noteLe)).map((x) => NUMEROS_4A[x.devisId]);
/* Le numéro que prendra la PROCHAINE validation : l'année de Paris
   d'aujourd'hui, le rang qui suit celui des graines de cette année. */
const N_SUIVANT_4A = (() => {
  const annee = jourDeParis4a(new Date().toISOString()).slice(-4);
  return `DEV-${annee}-${String((RANGS_4A[annee] || 0) + 1).padStart(4, '0')}`;
})();
const VALIDES_4A = '39 validés, dont 2 documents à ranger';
/* Les textes de la fiche et de la suppression, en toutes lettres (cahier §6.4,
   §6.5 ; `TEXTES_DE_LA_VALIDATION` les porte, `verifier-devis` B.1 compare).
   2c-4b (cahier 2c-4 v3 §4.7), CHANGÉS EN LE DISANT : `FIGE_4A`,
   `A_RANGER_4A` (E19) et `CORPS_4A` (E18). */
const FIGE_4A = 'Ce devis est validé : il ne se modifie plus. Opus ne garde aucune trace de ce que vous envoyez à votre client.';
const ESSAI_4A = 'Il a été validé pendant l’essai d’Opus : ses pages portent « Document d’essai — sans valeur », et le garderont.';
const A_RANGER_4A = 'Son document n’est pas encore rangé dans votre espace privé. Pour l’envoyer à votre client, rangez-le d’abord.';
const ECHEC_DOCUMENT_4A = 'Le document de ce devis n’a pas pu être retiré : rien n’a été supprimé. Réessayez.';
const ECHEC_DEVIS_4A = 'Le document a été retiré, mais pas le devis : il reste validé, et son document est à ranger. Réessayez la suppression.';
const FAITE_4A = `Devis ${N_VALIDE_4A} supprimé. Son numéro ne sera redonné à aucun autre devis de ce compte.`;
const CORPS_4A = 'Il sera supprimé d’Opus en entier, avec son document. Vous ne pourrez plus prouver ce que vous aviez validé. S’il est '
  + `déjà parti chez votre client, sa copie y reste. Son numéro (${N_VALIDE_4A}) ne sera redonné à aucun autre devis de ce compte.`;
/* 2c-3b-4b (étape F, plan v2 §F.4), CHANGÉ EN LE DISANT : la section 4a
   PERD `RIEN_DE_4B` (« ce qui vient en 4b, et que rien en 4a ne doit
   montrer ») — 4b existe. Ce qui reste vrai, et que la fiche garde au
   NAVIGATEUR (où cette mesure tourne) : aucun BOUTON du document ni de la
   validation (« Rouvrir » et « Ranger le document » vivent sur l'iPhone
   seulement : la fiche dit leurs phrases « sur iPhone » ; « Valider et
   numéroter » vit dans l'aperçu), et l'envoi n'existe nulle part (2c-4).
   2c-4b (cahier 2c-4 v3 §4.5.1) : l'envoi existe, sur l'iPhone SEULEMENT ;
   au navigateur, la fiche d'un devis rangé dit « s’ouvre sur iPhone » puis
   « Pour l’envoyer… », sans aucun bouton — la règle tient toujours ici.
   La règle se juge désormais sur les BOUTONS (leur nom accessible), plus
   sur le texte : la section 4b, elle, lit « Ranger le document » dans un
   bandeau. */
const BOUTONS_HORS_DE_LA_FICHE = /^(Rouvrir le document|Ranger le document|Valider et numéroter|Envoyer à votre client)$/;
const ENVOI_PAS_ENCORE = 'Envoyer à votre client';
const boutonsHorsDeLaFiche = () => page.locator('button, [role="button"]').evaluateAll((es, src) => {
  const re = new RegExp(src);
  return es.map((e) => (e.getAttribute('aria-label') || e.innerText || '').trim()).filter((n) => re.test(n));
}, BOUTONS_HORS_DE_LA_FICHE.source);
const RANGER_SUR_IPHONE_4B = 'Le document de ce devis se fabrique et se range sur iPhone.';
const OUVRIR_SUR_IPHONE_4B = 'Le document de ce devis s’ouvre sur iPhone.';
const CARTES_4A = 'button[aria-label^="Ouvrir le brouillon "], button[aria-label^="Ouvrir le devis validé "]';
const cartesDeMesDevis = () => page.locator(CARTES_4A).evaluateAll((es) => es.map((e) => ({
  libelle: e.getAttribute('aria-label'),
  texte: (e.innerText || '').replace(/[\u00a0\u202f]/g, ' '),
})));
/** Le contraste de la pastille d'une carte (son texte sur son fond), et son
 *  fond calculé. */
const pastillesDeMesDevis = () => page.locator(CARTES_4A).evaluateAll((es) => es.map((carte) => {
  const e = [...carte.querySelectorAll('div[dir="auto"]')]
    .find((x) => /^(Brouillon|Validé|Document à ranger)$/.test(x.innerText.trim()));
  if (!e) return null;
  const rgb = (s) => (s.match(/\d+(\.\d+)?/g) || []).slice(0, 3).map(Number);
  const lum = ([r, g, b]) => [r, g, b].map((v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; })
    .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  const l1 = lum(rgb(getComputedStyle(e).color));
  const fond = getComputedStyle(e.parentElement).backgroundColor;
  const l2 = lum(rgb(fond));
  return { texte: e.innerText.trim(), fond, contraste: Math.round(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)) * 100) / 100 };
}));
const nombre4a = (n, un, plusieurs) => `${n} ${n > 1 ? plusieurs : un}`;
const ouvrirLaFicheDepuisMesDevis = async (numero) => {
  /* 2c-5a (cahier 2c-5 v2 §5.2), CHANGÉ EN LE DISANT : « Mes devis » est
     en CASES ; un devis validé qui n'est pas « à ranger » (la bande) est
     dans la sienne — on la cherche, case par case, quand sa carte n'est pas
     affichée. */
  const carte = page.locator(`button[aria-label^="Ouvrir le devis validé ${numero}, "]`);
  if (!(await carte.count())) {
    for (const nom of ['En attente', 'À modifier', 'Acceptés', 'Refusés', 'Sans suite']) {
      const c = page.getByRole('tab', { name: new RegExp(`^${nom} \\(\\d+\\)$`) }).first();
      if (await c.count()) { await toucher(c); await attendre(300); }
      if (await carte.count()) break;
    }
  }
  await toucher(carte.first());
  await page.getByText(`DEVIS ${numero}`, { exact: true }).first().waitFor({ timeout: 8000 });
  await attendre(500);
};

await section('2c-3b-4a : « Mes devis » — les devis validés parmi les brouillons : sept cartes, le compte des trois états, l’ordre de la base, les pastilles et leur contraste, « validé le … », les cibles (cahier §6.6)', async () => {
  await allerAMesDevis();
  await page.getByText('Reprise d’un enduit de façade').first().waitFor({ timeout: 8000 });
  await attendre(500);
  /* 2c-5a (cahier 2c-5 v2 §5.2, T38), CHANGÉ EN LE DISANT : « Mes devis »
     est en CASES — la bande (la graine « à ranger ») au-dessus de la
     grille, les brouillons dans « Brouillons », la graine « validée » dans
     « En attente ». Les cartes (et leurs pastilles) se relèvent donc dans les
     deux cases, la bande une seule fois : la suite juge la même suite de
     cartes qu'avant — la bande, les brouillons, puis le devis validé. */
  const vueB = await cartesDeMesDevis();
  const pasB = await pastillesDeMesDevis();
  await toucher(page.getByRole('tab', { name: /^En attente \(\d+\)$/ }).first());
  await attendre(500);
  const vueA = await cartesDeMesDevis();
  const pasA = await pastillesDeMesDevis();
  const nouvelles = vueA.map((c, k) => [c, pasA[k]]).filter(([c]) => !vueB.some((b) => b.libelle === c.libelle));
  const cartes = [...vueB, ...nouvelles.map(([c]) => c)];
  const brouillons = cartes.filter((c) => c.libelle.startsWith('Ouvrir le brouillon '));
  const valides = cartes.filter((c) => c.libelle.startsWith('Ouvrir le devis validé '));
  /* 2c-5a (constructeur 4, graines §5.8), CHANGÉ EN LE DISANT : cinq cartes
     validées sur ces deux vues — les DEUX de la bande (la graine « à
     ranger », puis celle à la validité finie) et les TROIS de « En attente »
     (la fin la plus proche d'abord : la fin dans deux jours, la graine
     « validée », puis celle du jour). */
  verifier(`cinq cartes « Ouvrir le devis validé … » parmi ${cartes.length} (${brouillons.length} brouillons) — les brouillons de la `
    + 'démonstration, les deux cartes de la bande et les trois de « En attente »', valides.length === 5 && brouillons.length >= 1
    && cartes.length === brouillons.length + 5,
  cartes.map((c) => c.libelle).join(' | '));
  /* LE COMPTE (`compteDesDevis`) : les trois états, chaque morceau seulement
     s'il n'est pas nul — attendu depuis les cartes vues, écrit ici.
     2c-5a (constructeur 4), CHANGÉ EN LE DISANT : compté avec les nombres
     de la base (39 validés depuis 2c-5b : la case « Acceptés », coupée, en montre 28 de
     29). */
  const compte = `${nombre4a(brouillons.length, 'brouillon', 'brouillons')} · ${VALIDES_4A}`;
  verifier(`le compte : « ${compte} »`, (await texteLu()).includes(compte), (await texteLu()).slice(0, 200));
  /* L'ORDRE DE LA BASE (`mes_devis_en_liste`) : « à ranger », puis les
     brouillons, puis « Validé ».
     2c-5a (constructeur 4), CHANGÉ EN LE DISANT : la bande (deux cartes,
     le plus récemment validé d'abord), les brouillons, puis « En attente »
     dans l'ordre de leur fin. */
  const enAttente4a = cartes.slice(-3).map((c) => net(c.libelle));
  verifier(`l’ordre de la base : « ${N_A_RANGER_4A} » puis la graine de l’an dernier (documents à ranger) d’abord, les brouillons ensuite, `
    + `puis « En attente » : ${N_FIN_PROCHE_4A} (la fin dans deux jours), ${N_VALIDE_4A}, ${N_DU_JOUR_4A}`,
    /* 2c-3b-4b (étape D, décision 4, plan v2 §D.6), CHANGÉ EN LE DISANT :
       le libellé d'un devis validé nomme son client FIGÉ. */
    new RegExp(`^Ouvrir le devis validé ${N_A_RANGER_4A}, Reprise d’un enduit de façade, M\\. Rossi, Total TTC 800,80 €, document à ranger$`).test(net(cartes[0].libelle))
    && new RegExp(`^Ouvrir le devis validé ${N_A_RANGER_FINI_4A}, Remplacement d’une porte de cave, Mme Martin, Total TTC 462,00 €, document à ranger$`).test(net(cartes[1].libelle))
    /* 2c-5a (ECRAN-10), CHANGÉ EN LE DISANT : l'étiquette d'un devis
       validé finit par la mention de sa carte (« En attente » : sa
       validité). */
    && new RegExp(`^Ouvrir le devis validé ${N_FIN_PROCHE_4A}, Réparation d’une gouttière, M\\. Rossi, Total TTC 171,60 €, (?:Valable [^,]+|Dernier jour de validité)$`).test(enAttente4a[0])
    && new RegExp(`^Ouvrir le devis validé ${N_VALIDE_4A}, Remplacement du ballon d’eau chaude, Mme Martin, Total TTC 1 210,00 €, (?:Valable [^,]+|Dernier jour de validité)$`).test(enAttente4a[1])
    && new RegExp(`^Ouvrir le devis validé ${N_DU_JOUR_4A}, Remplacement d’un robinet de cuisine, Mme Martin, Total TTC 203,50 €, (?:Valable [^,]+|Dernier jour de validité)$`).test(enAttente4a[2])
    && cartes.slice(2, -3).every((c) => c.libelle.startsWith('Ouvrir le brouillon ')),
  cartes.map((c) => net(c.libelle)).join(' | '));
  /* LES PASTILLES : le texte dit l'état ; leur encre se calcule (`surFond`). */
  const pas = [...pasB, ...nouvelles.map(([, p]) => p)];
  const ACCENT2 = rgbDuTheme('accent2');
  const ACCENT_BG = rgbDuTheme('accentBg');
  /* 2c-3b-4b (étape D, décision 3, plan v2 §D.6), CHANGÉ EN LE DISANT :
     « Validé » sur l'encre (`C.ink`, NOIR). */
  const INK = rgbDuTheme('ink');
  verifier(`les pastilles : « Document à ranger » sur ${ACCENT_BG}, « Brouillon » sur ${ACCENT2}, « Validé » sur ${INK} (noir, 4b), chacune `
    + `à 4,5 : 1 au moins (${pas.map((p) => (p ? `${p.texte} ${p.contraste}` : '—')).join(' ; ')})`,
  pas.length === cartes.length && pas.every(Boolean)
    && pas.slice(0, 2).every((p) => p.texte === 'Document à ranger' && p.fond === ACCENT_BG)
    && pas.slice(-3).every((p) => p.texte === 'Validé' && p.fond === INK)
    && pas.slice(2, -3).every((p) => p.texte === 'Brouillon' && p.fond === ACCENT2)
    && pas.every((p) => p.contraste >= 4.5), JSON.stringify(pas));
  /* « VALIDÉ LE … » : le jour de Paris de la validation — jamais « modifié »
     ni « Client à choisir » sur un devis validé. */
  const t0 = cartes[0].texte;
  const tN = (cartes.find((c) => c.libelle.startsWith(`Ouvrir le devis validé ${N_VALIDE_4A}, `)) || { texte: '' }).texte;
  verifier(`« validé le ${JOUR_A_RANGER_4A} » sur « ${N_A_RANGER_4A} », « validé le ${JOUR_VALIDE_4A} » sur « ${N_VALIDE_4A} » — sans « modifié » `
    + 'ni « Client à choisir »',
  t0.includes(`validé le ${JOUR_A_RANGER_4A}`) && tN.includes(`validé le ${JOUR_VALIDE_4A}`)
    && ![t0, tN].some((x) => /modifié|Client à choisir|commencé le/.test(x)), `${t0} || ${tN}`);
  /* LE NOM DU CARNET N'EST PAS SUR LA CARTE D'UN DEVIS VALIDÉ (relecture
     ÉCRAN-1) : la fiche du client peut avoir été renommée depuis la
     validation ; la carte n'imprime que ce que le devis a figé.
     2c-3b-4b (étape D, décision 4, plan v2 §D.6, M-14), CHANGÉ EN LE
     DISANT : la carte dit le nom FIGÉ, lu par la projection du bloc
     (« M. Rossi » pour la graine « à ranger », « Mme Martin » pour la « validée »,
     les noms de leurs blocs de démonstration) — jamais celui de l'AUTRE. */
  const carteARanger4a = valides.find((c) => c.libelle.startsWith(`Ouvrir le devis validé ${N_A_RANGER_4A}, `));
  const carteValide4a = valides.find((c) => c.libelle.startsWith(`Ouvrir le devis validé ${N_VALIDE_4A}, `));
  verifier(`le nom FIGÉ (4b) sur la carte d’un devis validé : « M. Rossi » sur ${N_A_RANGER_4A}, « Mme Martin » sur ${N_VALIDE_4A}, jamais `
    + 'l’autre nom',
    valides.length === 5 && !!carteARanger4a && !!carteValide4a
    && /Rossi/.test(carteARanger4a.texte) && !/Martin/.test(carteARanger4a.texte) && /Martin/.test(carteValide4a.texte) && !/Rossi/.test(carteValide4a.texte),
  valides.map((c) => `${net(c.texte)} || ${net(c.libelle)}`).join(' | '));
  await jugerMontants('« Mes devis » avec les devis validés');
  await jugerCibles('« Mes devis » avec les devis validés');
  await capture('4a-01-mes-devis');
});

await section('2c-3b-4a : la fiche d’un devis « à ranger », puis celle d’un devis validé — ses textes, rien qui s’écrive, rien de 4b (cahier §6.4)', async () => {
  if (!(await page.locator(`button[aria-label^="Ouvrir le devis validé ${N_A_RANGER_4A}, "]`).count())) await allerAMesDevis();
  await ouvrirLaFicheDepuisMesDevis(N_A_RANGER_4A);
  let t = net(await texteLu());
  verifier(`« ${N_A_RANGER_4A} » : la FICHE (aucun bandeau de saisie), son titre, son numéro dans la barre de retour, « Document à ranger »`,
    !t.includes(BANDEAU) && t.includes(`DEVIS ${N_A_RANGER_4A}`) && t.includes('Document à ranger')
    && (await page.getByText(N_A_RANGER_4A, { exact: true }).count()) >= 1, t.slice(0, 300));
  /* 2c-5a (cahier 2c-5 v2 §5.3, T7), CHANGÉ EN LE DISANT : la ligne de la
     date devient celle de la VALIDITÉ (« Validé le … · valable jusqu’au …
     (30 jours) »), lue dans le rangement de la base. */
  const VALIDITE_4A = (jour) => new RegExp(`Validé le ${echapper(jour)} · valable jusqu’au \\d\\d/\\d\\d/\\d{4} \\(30 jours\\)`);
  verifier(`…« Validé le ${JOUR_A_RANGER_4A} · valable jusqu’au … (30 jours) », « M. Rossi », l’objet, « Total TTC » et 800,80 €`,
    VALIDITE_4A(JOUR_A_RANGER_4A).test(t) && t.includes('M. Rossi')
    && t.includes('Reprise d’un enduit de façade') && t.includes('Total TTC') && t.includes('800,80 €'), t.slice(0, 400));
  verifier('…ses trois phrases : le figé, l’essai, le document pas rangé', t.includes(FIGE_4A) && t.includes(ESSAI_4A) && t.includes(A_RANGER_4A));
  /* 2c-3b-4b (étape D, plan v2 §D.5), AJOUTÉ EN LE DISANT : au navigateur,
     « Ranger le document » n'est pas un bouton — sa phrase « sur iPhone ». */
  verifier('…au navigateur, la phrase « se fabrique et se range sur iPhone » (4b), et aucun bouton du document',
    t.includes(RANGER_SUR_IPHONE_4B) && !t.includes(OUVRIR_SUR_IPHONE_4B));
  const horsDeLaFiche = await boutonsHorsDeLaFiche();
  verifier('…au navigateur, aucun BOUTON « Rouvrir le document », « Ranger le document » ni « Valider et numéroter », aucun envoi, et aucun champ à remplir',
    horsDeLaFiche.length === 0 && !t.includes(ENVOI_PAS_ENCORE) && (await page.locator('input, textarea').count()) === 0, horsDeLaFiche.join(' | '));
  const sup = await bouton('Supprimer ce devis').boundingBox();
  verifier(`« Supprimer ce devis » : 44 points par sa boîte (${sup && Math.round(sup.height)})`, !!sup && sup.height >= TOUCHE - 0.5);
  await jugerCibles('la fiche d’un devis « à ranger »');
  await capture('4a-02-fiche-a-ranger');
  await toucher(parLibelle('Revenir en arrière'));
  await page.getByText('Nouveau devis', { exact: true }).first().waitFor({ timeout: 8000 });
  await attendre(500);
  /* 2c-5a (constructeur 4, graines §5.8), CHANGÉ EN LE DISANT : 37 validés ;
     2c-5b, étape 3 : 39. */
  verifier('le retour ramène à « Mes devis »', (await texteLu()).includes(VALIDES_4A));
  /* 2c-5a, AJOUTÉ EN LE DISANT : la graine « validée » est dans la case « En
     attente ». */
  await toucher(page.getByRole('tab', { name: /^En attente \(\d+\)$/ }).first());
  await attendre(400);
  await ouvrirLaFicheDepuisMesDevis(N_VALIDE_4A);
  t = net(await texteLu());
  const manques1 = Object.entries({
    titre: t.includes(`DEVIS ${N_VALIDE_4A}`),
    pasARanger: !t.includes('Document à ranger'),
    pastille: (await page.getByText('Validé', { exact: true }).count()) >= 1,
    date: VALIDITE_4A(JOUR_VALIDE_4A).test(t),
    client: t.includes('Mme Martin'),
    objet: t.includes('Remplacement du ballon d’eau chaude'),
    total: t.includes('1 210,00 €'),
    fige: t.includes(FIGE_4A),
    essai: t.includes(ESSAI_4A),
    pasLaPhraseARanger: !t.includes(A_RANGER_4A),
    aucunBoutonHorsDeLaFiche: (await boutonsHorsDeLaFiche()).length === 0 && !t.includes(ENVOI_PAS_ENCORE),
    /* 2c-3b-4b (étape D, plan v2 §D.5, CODE-3) : le document de
       la graine « validée » est relu RANGÉ dans l'espace de démonstration —
       « s'ouvre sur iPhone », au navigateur. */
    ouvrirSurIphone: t.includes(OUVRIR_SUR_IPHONE_4B) && !t.includes(RANGER_SUR_IPHONE_4B),
    pasDeSaisie: !t.includes(BANDEAU),
  }).filter(([, ok]) => !ok).map(([k]) => k);
  verifier(`« ${N_VALIDE_4A} » : « Validé » (pas « Document à ranger »), « Validé le ${JOUR_VALIDE_4A} · valable jusqu’au … », « Mme Martin », 1 210,00 €, le figé et `
    + 'l’essai, SANS la phrase du document pas rangé', manques1.length === 0, `manque : ${manques1.join(', ')} — ${t.slice(0, 600)}`);
  await capture('4a-03-fiche-validee');
  await toucher(parLibelle('Revenir en arrière'));
  await page.getByText('Nouveau devis', { exact: true }).first().waitFor({ timeout: 8000 });
  await attendre(400);
});

await section('2c-3b-4a : « Ses devis » de Mme Martin — « Validé · <son numéro> · le … », jamais « Brouillon », et l’appui ouvre la FICHE, pas la saisie (S60, S63 bis)', async () => {
  await toucher(page.getByRole('tab', { name: 'Profil' }));
  await attendre(900);
  await toucher(parLibelle('Mes clients'));
  await toucher(parLibelle('Ouvrir la fiche de Mme Martin'));
  await page.getByText('Ses devis', { exact: true }).first().waitFor({ timeout: 6000 });
  await attendre(800);
  const rangee = page.locator(`[aria-label^="Ouvrir le devis validé ${N_VALIDE_4A}, "]`).first();
  const libelle = net(await rangee.getAttribute('aria-label', { timeout: 4000 }).catch(() => ''));
  const texteRangee = net(await rangee.innerText().catch(() => ''));
  verifier(`la rangée : « Validé · ${N_VALIDE_4A} · le ${JOUR_VALIDE_4A} », son libellé « Ouvrir le devis validé ${N_VALIDE_4A}, … », jamais « Brouillon »`,
    texteRangee.includes(`Validé · ${N_VALIDE_4A} · le ${JOUR_VALIDE_4A}`)
    && libelle === `Ouvrir le devis validé ${N_VALIDE_4A}, Remplacement du ballon d’eau chaude` && !/rouillon/i.test(texteRangee),
  `${libelle} || ${texteRangee}`);
  const b = await rangee.boundingBox();
  verifier(`…44 points par sa boîte (${b && Math.round(b.height)})`, !!b && b.height >= TOUCHE - 0.5);
  await toucher(rangee);
  await page.getByText(`DEVIS ${N_VALIDE_4A}`, { exact: true }).first().waitFor({ timeout: 8000 });
  await attendre(400);
  const t = net(await texteLu());
  verifier('l’appui ouvre la FICHE du devis validé — aucun bandeau de saisie, aucun champ', !t.includes(BANDEAU)
    && (await page.locator('input, textarea').count()) === 0 && t.includes(FIGE_4A), t.slice(0, 200));
  /* Ouvrir un devis depuis la fiche d'un client REFERME cette fiche
     (`ouvrirDevisDepuisFiche` : `setFicheClient(null)`) : le retour ramène
     à la liste des clients, d'où elle s'ouvre de nouveau. */
  await toucher(parLibelle('Revenir en arrière'));
  const revenu = await jusqua(async () => (await page.getByLabel('Ouvrir la fiche de Mme Martin', { exact: true }).count()) > 0, 6000);
  verifier('le retour revient à « Mes clients » (la fiche du client s’était refermée en ouvrant le devis)',
    revenu && !(await texteLu()).includes(`DEVIS ${N_VALIDE_4A}`));
  await capture('4a-04-ses-devis');
});

await section('2c-3b-4a : supprimer un devis validé — la feuille et son numéro, « Annuler », l’échec au document, l’échec au devis (« à ranger »), puis la réussite, son bandeau, et le compte à jour (cahier §6.5, S58)', async () => {
  const TAILLE_4A = page.viewportSize();
  try {
    await allerAMesDevis();
    await ouvrirLaFicheDepuisMesDevis(N_VALIDE_4A);
    const ouvrirLaFeuille = async () => {
      await toucher(bouton('Supprimer ce devis'));
      await attendreModales(1);
      await attendre(300);
    };
    await ouvrirLaFeuille();
    const f = await texteDeLaFeuille();
    verifier('la feuille : « Supprimer ce devis validé ? » et son corps, avec le numéro', f.includes('Supprimer ce devis validé ?') && f.includes(CORPS_4A), f);
    await jugerCibles('la feuille de suppression', (c) => c.dansModale);
    await capture('4a-05-feuille');
    await toucher(boutonDeLaFeuille('Annuler'));
    await attendreModales(0);
    verifier('« Annuler » referme la feuille, et le devis est toujours là', (await texteLu()).includes(`DEVIS ${N_VALIDE_4A}`));
    /* L'ÉCHEC AU DOCUMENT : rien n'est supprimé. Joué à 320 × 568, le plus
       petit écran : la phrase doit se LIRE au-dessus du bouton, jamais
       dessous, sous la barre d'onglets (relecture ÉCRAN-2). */
    await page.setViewportSize({ width: 320, height: 568 });
    await attendre(400);
    await page.evaluate(() => globalThis.__opusSuppressionDemo('document'));
    await oublierAnnonces();
    await ouvrirLaFeuille();
    await toucher(boutonDeLaFeuille('Supprimer définitivement'));
    const vuD = await jusqua(async () => (await texteLu()).includes(ECHEC_DOCUMENT_4A), 8000);
    let t = net(await texteLu());
    verifier('un échec au DOCUMENT : la phrase, la feuille refermée, la fiche toujours « Validé » (rien n’a été supprimé), annoncée à VoiceOver',
      vuD && (await modales()) === 0 && t.includes(`DEVIS ${N_VALIDE_4A}`) && !t.includes('Document à ranger')
      && (await annonces()).includes(ECHEC_DOCUMENT_4A), t.slice(0, 300));
    const phraseD = page.getByText(ECHEC_DOCUMENT_4A, { exact: true }).first();
    const bE = await phraseD.boundingBox().catch(() => null);
    const bB = await bouton('Supprimer ce devis').boundingBox().catch(() => null);
    const visibleD = await phraseD.evaluate((e) => {
      const r = e.getBoundingClientRect();
      const sous = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return !!sous && (sous === e || e.contains(sous));
    }).catch(() => false);
    verifier('à 320 × 568, la phrase d’échec est AU-DESSUS de « Supprimer ce devis », et c’est elle qu’on voit à sa place (rien ne la recouvre)',
      !!bE && !!bB && bE.y + bE.height <= bB.y + 0.5 && bE.y >= 0 && visibleD, JSON.stringify({ bE, bB, visibleD }));
    await capture('4a-06-echec-document');
    await page.setViewportSize(TAILLE_4A);
    await attendre(400);
    /* L'ÉCHEC AU DEVIS : le document est parti, le devis reste — « à ranger ». */
    await page.evaluate(() => globalThis.__opusSuppressionDemo('devis'));
    await oublierAnnonces();
    await ouvrirLaFeuille();
    await toucher(boutonDeLaFeuille('Supprimer définitivement'));
    const vuV = await jusqua(async () => (await texteLu()).includes(ECHEC_DEVIS_4A), 8000);
    t = net(await texteLu());
    verifier('un échec au DEVIS : la phrase, la fiche passe à « Document à ranger » avec sa phrase, annoncée à VoiceOver',
      vuV && t.includes('Document à ranger') && t.includes(A_RANGER_4A) && (await annonces()).includes(ECHEC_DEVIS_4A), t.slice(0, 300));
    await capture('4a-07-echec-devis');
    /* LA RÉUSSITE. */
    await page.evaluate(() => globalThis.__opusSuppressionDemo(null));
    await ouvrirLaFeuille();
    await toucher(boutonDeLaFeuille('Supprimer définitivement'));
    const vuF = await jusqua(async () => (await texteLu()).includes(FAITE_4A), 8000);
    await page.getByText('Nouveau devis', { exact: true }).first().waitFor({ timeout: 8000 });
    await attendre(600);
    t = net(await texteLu());
    /* 2c-5a (cahier 2c-5 v2 §5.2), CHANGÉ EN LE DISANT : « Mes devis » est
       en CASES — les brouillons se comptent dans la leur, et la carte partie
       se cherche aussi dans « En attente », où elle était. */
    await toucher(page.getByRole('tab', { name: /^Brouillons \(\d+\)$/ }).first());
    await attendre(400);
    const cartes = await cartesDeMesDevis();
    await toucher(page.getByRole('tab', { name: /^En attente \(\d+\)$/ }).first());
    await attendre(400);
    const cartesA = await cartesDeMesDevis();
    const brouillons = cartes.filter((c) => c.libelle.startsWith('Ouvrir le brouillon ')).length;
    /* 2c-5a (constructeur 4, graines §5.8 ; 2c-5b, étape 3 : deux validés de
       plus), CHANGÉ EN LE DISANT : 38 validés
       après la suppression, dont les deux documents à ranger de la bande. */
    const compte = `${nombre4a(brouillons, 'brouillon', 'brouillons')} · 38 validés, dont 2 documents à ranger`;
    verifier(`la réussite : le bandeau « ${FAITE_4A} », le retour à « Mes devis », la carte partie, « ${compte} »`,
      vuF && ![...cartes, ...cartesA].some((c) => c.libelle.includes(N_VALIDE_4A)) && cartes.some((c) => c.libelle.includes(N_A_RANGER_4A))
      && t.includes(compte), `${t.slice(0, 300)} || ${cartes.map((c) => c.libelle).join(' | ')}`);
    await capture('4a-08-supprime');
  } finally {
    await page.evaluate(() => { if (globalThis.__opusSuppressionDemo) globalThis.__opusSuppressionDemo(null); }).catch(() => {});
    await page.setViewportSize(TAILLE_4A).catch(() => {});
  }
});

/* ======================================================================== */
/*  2c-3b-4b, ÉTAPE F (plan v2 de la reprise, §F.4) — « VALIDER ET          */
/*  NUMÉROTER », AU NAVIGATEUR, EN DÉMONSTRATION, AVEC DE VRAIS ÉVÉNEMENTS  */
/*  TACTILES. Juste avant la section du vert (qui reste la dernière avant   */
/*  M2 : la règle « s. » de `verifier-devis`). Une démonstration NEUVE (la  */
/*  page rechargée : la suppression de 4a a retiré la graine « validée »),    */
/*  « Mon entreprise » complétée PAR L'ÉCRAN, puis                          */
/*  « Muret de clôture » : le bouton, la feuille, les refus posés par le     */
/*  crochet `__opusValidationDemo`, la chaîne tenue, la chaîne jusqu'au      */
/*  bout (au navigateur, le document « se fabrique sur iPhone »), la fiche   */
/*  « à ranger » et « Mes devis ». Les phrases sont écrites ICI, en toutes  */
/*  lettres : une mesure qui les importerait suivrait un texte fautif.       */
/* ======================================================================== */
const T4B = {
  valider: 'Valider et numéroter',
  titre: 'Valider et numéroter ce devis ?',
  essai: 'Opus est en essai : chaque page de ce devis portera « Document d’essai — sans valeur », et le gardera.',
  refaire: 'Refaire l’aperçu',
  nonValide: 'Ce devis n’a pas été validé : le détail est dans « Ce que montre cet aperçu ».',
  revenirEpure: 'Pour valider, revenez à « Épuré », la présentation de vos devis.',
  enCours: 'Validation en cours : attendez la fin avant de quitter ce devis.',
  coupure: 'La connexion s’est coupée pendant la validation : Opus ne sait pas encore si ce devis a été validé. Touchez de nouveau « Valider et numéroter » : s’il l’a été, il gardera son numéro.',
  /* Le numéro : celui qui suit les graines validées cette année
     (`N_SUIVANT_4A`, 2c-5b : plus aucun numéro écrit en dur). */
  surIphone: `Devis validé : ${N_SUIVANT_4A}. Son document se fabrique sur iPhone : ouvrez ce devis dans Opus sur votre iPhone, puis touchez « Ranger le document ».`,
  rangerSurIphone: 'Le document de ce devis se fabrique et se range sur iPhone.',
};
/* Le jour de Paris d'aujourd'hui, JJ/MM/AAAA : celui que l'instantané de
   démonstration porte, donc celui que la feuille doit dire. */
const jourDeParis4b = () => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', day: '2-digit', month: '2-digit', year: 'numeric' })
    .formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { date: `${p.day}/${p.month}/${p.year}`, annee: p.year };
};
/* LA ZONE (piste B) et la part du document, mesurées à une largeur. */
const mesurerLaZone4b = (indice) => page.evaluate((ind) => {
  const vw = window.innerWidth; const vh = window.innerHeight;
  let barre = document.querySelector('[aria-label="Revenir au devis"]');
  while (barre && barre.parentElement && barre.getBoundingClientRect().width < vw - 1) barre = barre.parentElement;
  const f = document.querySelector('iframe');
  const onglets = document.querySelector('[role="tablist"]');
  const bo = onglets ? onglets.getBoundingClientRect() : null;
  const basUtile = bo && bo.height > 0 && bo.top < vh ? bo.top : vh;
  const hautUtile = barre ? barre.getBoundingClientRect().bottom : 0;
  const doc = f ? (f.parentElement || f).getBoundingClientRect() : null;
  const part = doc ? (Math.min(doc.bottom, basUtile) - Math.max(doc.top, hautUtile)) / (basUtile - hautUtile) : 0;
  const cand = [...document.querySelectorAll('div,button')].filter((e) => e.getAttribute('aria-label') === ind || e.innerText.trim() === ind);
  let zone = cand.length ? cand[cand.length - 1] : null;
  while (zone && !(getComputedStyle(zone).borderTopWidth === '1px' && zone.getBoundingClientRect().width >= vw - 1)) zone = zone.parentElement;
  const zb = zone ? zone.getBoundingClientRect() : null;
  const enf = zone && zone.firstElementChild ? zone.firstElementChild.getBoundingClientRect() : null;
  return { part, zone: zb ? { h: zb.height, bas: zb.bottom, enfantH: enf && enf.height, enfantL: enf && enf.width } : null, vh, vw };
}, indice);
const jugerLaZone4b = async (etiquette, indice, { bouton: estBouton = false } = {}) => {
  for (const [l, h] of [[393, 852], [320, 568]]) {
    await page.setViewportSize({ width: l, height: h });
    await attendre(900);
    const m = await mesurerLaZone4b(indice);
    const z = m.zone;
    verifier(`${etiquette} à ${l}×${h} : la zone ${z ? Math.round(z.h * 10) / 10 : '—'} points (filet compris), son enfant `
      + `${z ? `${Math.round(z.enfantH)} × ${Math.round(z.enfantL)}` : '—'}${estBouton ? ` (le bouton : 44 × ${l - 32})` : ''}, entière à l’écran ; `
      + `le document ${Math.round(100 * m.part)} % de la hauteur utile (≥ 60 %)`,
    !!z && Math.abs(z.h - 45) < 0.6 && z.bas <= m.vh + 0.5 && Math.abs(z.enfantH - TOUCHE) < 0.6 && m.part >= 0.6
      && (!estBouton || Math.abs(z.enfantL - (l - 32)) < 0.6), JSON.stringify(m));
    await capture(`4b-${etiquette.replace(/[^\p{L}\d]+/gu, '-')}-${l}`);
  }
  await page.setViewportSize({ width: 393, height: 852 });
  await attendre(600);
};
const choisirPresentation4b = async (nom) => {
  await toucher(page.getByRole('button', { name: /^Présentation : / }).first());
  await page.getByRole('radio').first().waitFor({ timeout: 4000 });
  await toucher(page.getByRole('radio', { name: new RegExp(`^${nom}\\.`) }).first());
  await jusqua(async () => (await page.getByRole('radio').count()) === 0 && (await page.locator('iframe').count()) > 0, 15000);
  await attendre(1000);
  const lu = await page.evaluate(() => { const d = document.querySelector('[aria-label^="Présentation : "]'); return d ? d.getAttribute('aria-label') : null; });
  exiger(lu === `Présentation : ${nom}`, `la présentation choisie dit « Présentation : ${nom} » (« ${lu} »)`);
};
const boutonValider4b = () => page.getByRole('button', { name: T4B.valider, exact: true });
const ouvrirLApercu4b = async () => {
  await toucher(parLibelle(RANGEE_APERCU));
  await jusqua(async () => (await page.locator('iframe').count()) > 0, 15000);
  await attendre(900);
};
/* Le bandeau rouge recouvre la rangée : on attend qu'il parte avant de
   toucher (`toucher` refuse une cible recouverte). */
const sansBandeau4b = () => jusqua(async () => (await page.locator('[aria-label^="Erreur : "], [aria-label^="Confirmation : "]').count()) === 0, 25000, 300);
const confirmerLaValidation4b = async () => {
  await toucher(boutonValider4b().first());
  await page.getByText(T4B.titre, { exact: true }).first().waitFor({ timeout: 4000 });
  await attendre(400);
  await toucher(boutonValider4b().last());
};

/* « MON ENTREPRISE » COMPLÉTÉE PAR L'ÉCRAN, depuis la liste « Pour le
   remettre » d'un devis ouvert (capital, médiateur, conditions, puis
   « Je ne facture pas de frais de déplacement ») — sortie de la section 4b
   le 21/12, pour servir aussi au brouillon créé dans la séance. */
const completerLEntreprise4b = async () => {
  await ouvrirLaListe();
  await toucher(bouton(POINTS_DEMO[0]));
  await parLibelle('Fermer « Mon entreprise »').waitFor({ timeout: 6000 });
  await bouton('Enregistrer mes informations de devis').waitFor({ timeout: 6000 });
  await attendre(600);
  await toucher(page.getByRole('radio', { name: 'Un montant', exact: true }));
  await toucher(parLibelle('Capital social, en euros'));
  await taper('1000');
  await toucher(parLibelle('Choisir mon médiateur dans la liste officielle'));
  await parLibelle('Chercher un médiateur dans la liste officielle').waitFor({ timeout: 6000 });
  await toucher(page.getByRole('button', { name: /\. Site\s*:\s/ }).first());
  const adresse = page.getByPlaceholder(/^Telle qu.elle figure sur votre contrat/).first();
  await adresse.waitFor({ timeout: 6000 });
  await toucher(adresse);
  await taper('Adresse de démonstration du médiateur');
  await toucher(page.getByPlaceholder(/^Comment se déroulent vos travaux/).first());
  await taper('Texte de démonstration — vos modalités d’exécution.');
  await toucher(page.getByPlaceholder(/^Comment un client vous adresse une réclamation/).first());
  await taper('Texte de démonstration — vos réclamations.');
  await enregistrerMonEntreprise();
  await jusqua(async () => (await pointsDeLEntreprise()) === 1, DELAI_ECRITURE + 4000);
  await toucher(bouton(POINTS_DEMO[4]));
  await parLibelle('Fermer « Mon entreprise »').waitFor({ timeout: 6000 });
  await bouton('Enregistrer mes informations de devis').waitFor({ timeout: 6000 });
  await attendre(600);
  await toucher(page.getByRole('switch', { name: /^Je ne facture pas de frais de déplacement/ }).first());
  await enregistrerMonEntreprise();
  exiger(await jusqua(async () => (await pointsDeLEntreprise()) === 0, DELAI_ECRITURE + 4000), '« Votre entreprise — aucun point »');
  await fermerLaListe();
};
/* Une démonstration NEUVE (la page rechargée), sur le compte pro. */
const demonstrationNeuve4b = async () => {
  await page.goto(`http://localhost:${PORT}`, { waitUntil: 'domcontentloaded' });
  await jusqua(async () => (await page.getByText('JE SUIS UN PROFESSIONNEL').count()) > 0
    || (await page.getByRole('tab', { name: 'Profil' }).count()) > 0, 120000, 500);
  if (await page.getByText('JE SUIS UN PROFESSIONNEL').count()) {
    await toucher(page.getByText('JE SUIS UN PROFESSIONNEL').first());
    await attendre(3000);
  }
  if (await page.getByText('Plus tard').first().count()) { await toucher(page.getByText('Plus tard').first()); await attendre(800); }
  exiger(/MODE DÉMONSTRATION/.test(await texte()), 'la page rechargée est en démonstration, sur le compte pro');
};

await section('2c-3b-4b : « Valider et numéroter » — le bouton (44 × 361 à 393, 44 × 288 à 320), la feuille exacte, OP029 (« Refaire l’aperçu », un aller-retour de présentation : B23), OP031, la chaîne tenue, puis la chaîne jusqu’au bout (au navigateur : « se fabrique sur iPhone », en ROUGE), la fiche « à ranger » et « Mes devis » (plan v2 §F.4)', async () => {
  const tailleAvant = page.viewportSize();
  let etape = 'la démonstration neuve';
  try {
    await page.setViewportSize({ width: 393, height: 852 });
    await demonstrationNeuve4b();
    await allerAMesDevis();
    await ouvrirLeDevis('Muret de clôture');

    etape = '« Mon entreprise » complétée par l’écran';
    await completerLEntreprise4b();

    etape = 'le bouton';
    await ouvrirLApercu4b();
    verifier('l’aperçu de « Muret de clôture » : UN bouton « Valider et numéroter »', (await boutonValider4b().count()) === 1);
    await jugerLaZone4b('le bouton', T4B.valider, { bouton: true });

    etape = 'la feuille';
    await toucher(boutonValider4b().first());
    await page.getByText(T4B.titre, { exact: true }).first().waitFor({ timeout: 4000 });
    const { date, annee } = jourDeParis4b();
    const CORPS = `Il prendra le prochain numéro de vos devis de ${annee}, avec la date du ${date} : c’est cette date qui sera imprimée `
      + 'dessus, et sa durée de validité (30 jours) court à partir d’elle. Ensuite, il ne se modifiera plus : pour le changer, vous ferez une '
      + 'nouvelle version, avec un autre numéro. Vous pourrez le supprimer, et son numéro ne sera redonné à aucun autre devis de ce compte.';
    const tf = net(await texteLu());
    const noms = await page.locator('[aria-modal="true"] button, [aria-modal="true"] [role="button"]').evaluateAll((es) => es.map((e) => (e.getAttribute('aria-label') || e.innerText || '').trim()).filter(Boolean));
    const iV = noms.lastIndexOf(T4B.valider);
    const iA = noms.indexOf('Annuler');
    verifier(`la feuille, mot pour mot : « ${T4B.titre} », le corps daté du jour de Paris (${date}), la ligne de l’essai, puis « Valider et `
      + 'numéroter » AVANT « Annuler »', tf.includes(T4B.titre) && tf.includes(CORPS) && tf.includes(T4B.essai) && iV >= 0 && iA > iV,
    `${JSON.stringify(noms)} — ${tf.slice(-700)}`);
    await capture('4b-feuille');
    await toucher(page.getByRole('button', { name: 'Annuler', exact: true }).last());
    await attendre(500);
    verifier('« Annuler » ferme la feuille : rien n’est validé, le bouton est toujours là',
      !(await texteLu()).includes(T4B.titre) && (await boutonValider4b().count()) === 1);

    etape = '« Classique »';
    await choisirPresentation4b('Classique');
    const vuClassique = await jusqua(async () => (await texteLu()).includes(T4B.revenirEpure), 8000);
    verifier('en « Classique » (une présentation qui n’est pas celle de « Mon entreprise ») : « Pour valider, revenez à « Épuré »… », et aucun bouton',
      !!vuClassique && (await boutonValider4b().count()) === 0);
    await jugerLaZone4b('revenez à Épuré', T4B.revenirEpure);
    await choisirPresentation4b('Épuré');
    verifier('…de retour en « Épuré » : le bouton revient', !!await jusqua(async () => (await boutonValider4b().count()) === 1, 8000));

    etape = 'OP029';
    await page.evaluate(() => globalThis.__opusValidationDemo('OP029'));
    await confirmerLaValidation4b();
    const vu29 = await jusqua(async () => (await page.getByRole('button', { name: T4B.refaire, exact: true }).count()) === 1, 8000);
    verifier('OP029 : « Refaire l’aperçu » À LA PLACE du bouton — jamais « Valider et numéroter » (B1)',
      !!vu29 && (await boutonValider4b().count()) === 0);
    await capture('4b-op029');
    await sansBandeau4b();
    await jugerLaZone4b('refaire', T4B.refaire, { bouton: true });
    await choisirPresentation4b('Classique');
    await attendre(1200);
    await choisirPresentation4b('Épuré');
    await attendre(1200);
    verifier('…après un aller-retour de présentation : toujours « Refaire l’aperçu », jamais le bouton (B23 : l’issue tient à la LECTURE, pas à la carte)',
      (await page.getByRole('button', { name: T4B.refaire, exact: true }).count()) === 1 && (await boutonValider4b().count()) === 0);
    await page.evaluate(() => globalThis.__opusValidationDemo(null));
    await toucher(bouton(T4B.refaire));
    verifier('« Refaire l’aperçu » RELIT, et le bouton revient', !!await jusqua(async () => (await boutonValider4b().count()) === 1, 10000));

    etape = 'OP031';
    await page.evaluate(() => globalThis.__opusValidationDemo('OP031'));
    await confirmerLaValidation4b();
    const vu31 = await jusqua(async () => (await texteLu()).includes(T4B.nonValide), 8000);
    verifier('OP031 : « Ce devis n’a pas été validé… » dans la rangée, ni « Valider et numéroter » ni « Refaire l’aperçu »',
      !!vu31 && (await boutonValider4b().count()) === 0 && (await page.getByRole('button', { name: T4B.refaire, exact: true }).count()) === 0);
    await capture('4b-op031');
    await sansBandeau4b();
    await jugerLaZone4b('non validé', T4B.nonValide);
    await page.evaluate(() => globalThis.__opusValidationDemo(null));
    await toucher(page.getByRole('button', { name: 'Revenir au devis', exact: true }).first());
    await attendre(800);
    await ouvrirLApercu4b();
    verifier('un aperçu NEUF efface l’issue : le bouton revient', !!await jusqua(async () => (await boutonValider4b().count()) === 1, 8000));

    etape = 'la chaîne tenue';
    /* En démonstration, la chaîne est trop brève pour un second appui au
       doigt : la confirmation et la sortie partent dans le MÊME tour (le
       verrou de la chaîne se pose avant le premier `await`). La coupure
       laisse le devis en brouillon : chaque essai se refait. */
    const SORTIES = [
      ['« ‹ Devis »', '[aria-label="Revenir au devis"]'],
      ['la flèche du haut', '[aria-label="Revenir en arrière"]'],
      ['le premier onglet', '[role="tab"]'],
      ['le dernier onglet', '[role="tablist"] [role="tab"]:last-child'],
    ];
    for (const [nom, sel] of SORTIES) {
      await sansBandeau4b();
      await toucher(boutonValider4b().first());
      await page.getByText(T4B.titre, { exact: true }).first().waitFor({ timeout: 4000 });
      await attendre(500);
      await page.evaluate(() => globalThis.__opusValidationDemo('coupure'));
      const r = await page.evaluate((s) => {
        const conf = [...document.querySelectorAll('[role="button"],button')].filter((e) => e.getAttribute('aria-label') === 'Valider et numéroter').pop();
        const sortie = document.querySelector(s);
        if (conf) conf.click();
        if (sortie) sortie.click();
        return { conf: !!conf, sortie: !!sortie };
      }, sel);
      const vu = await jusqua(async () => (await texte()).includes(T4B.enCours), 3000, 60);
      await attendre(1500);
      const encore = (await page.locator('iframe').count()) > 0;
      verifier(`la chaîne tenue contre ${nom} : « Validation en cours… », et l’aperçu toujours là`, !!vu && encore && r.conf && r.sortie, JSON.stringify(r));
      await page.evaluate(() => globalThis.__opusValidationDemo(null));
      await jusqua(async () => (await boutonValider4b().count()) === 1, 10000);
    }
    noter('la déconnexion', 'non touchée ici : son bouton vit sur « Mon profil », hors de l’aperçu ; elle passe par la même garde (`quitterSaisieDevis` → `sortir`, F.7 de verifier-devis)');

    etape = 'la chaîne jusqu’au bout';
    await sansBandeau4b();
    await page.evaluate(() => {
      window.__etapes4b = [];
      const o = new MutationObserver(() => {
        const t = document.body.innerText;
        for (const e of ['Enregistrement avant de valider…', 'Validation…', 'Fabrication du document…', 'Rangement du document…']) {
          if (t.includes(e) && !window.__etapes4b.includes(e)) window.__etapes4b.push(e);
        }
      });
      o.observe(document.body, { subtree: true, childList: true, characterData: true });
    });
    await confirmerLaValidation4b();
    const fin = await jusqua(async () => (await texte()).includes(T4B.surIphone), 15000, 100);
    const etapesVues = await page.evaluate(() => window.__etapes4b || []);
    verifier(`la chaîne jusqu’au bout, au NAVIGATEUR : « ${T4B.surIphone.slice(0, 60)}… » — elle s’arrête après le numéro, le document `
      + `se fabriquant sur iPhone (étapes vues : ${etapesVues.join(' → ') || 'aucune'})`, !!fin && etapesVues.includes('Enregistrement avant de valider…'));
    const rouge = await page.evaluate((p) => {
      const e = [...document.querySelectorAll('[aria-label^="Erreur : "], [aria-label^="Confirmation : "]')].find((x) => (x.getAttribute('aria-label') || '').includes(p.slice(0, 40)));
      if (!e) return null;
      let x = e;
      while (x && getComputedStyle(x).backgroundColor === 'rgba(0, 0, 0, 0)') x = x.parentElement;
      return { fond: x ? getComputedStyle(x).backgroundColor : null, erreur: (e.getAttribute('aria-label') || '').startsWith('Erreur : ') };
    }, T4B.surIphone);
    verifier(`…ce bandeau est ROUGE (${rouge && rouge.fond}, \`C.bad\`), un échec après le numéro (N13)`,
      !!rouge && rouge.erreur && rouge.fond === rgbDuTheme('bad') && rouge.fond === 'rgb(180, 67, 43)', JSON.stringify(rouge));
    const tf2 = net(await texteLu());
    verifier(`…et la FICHE de ${N_SUIVANT_4A} s’ouvre : « Document à ranger », la phrase « se fabrique et se range sur iPhone », aucun bouton du document`,
      tf2.includes(`DEVIS ${N_SUIVANT_4A}`) && tf2.includes('Document à ranger') && tf2.includes(T4B.rangerSurIphone)
      && (await page.getByRole('button', { name: /Ranger le document|Rouvrir le document/ }).count()) === 0, tf2.slice(0, 500));
    await capture('4b-fiche-0005');

    etape = '« Mes devis »';
    await sansBandeau4b();
    await toucher(parLibelle('Revenir en arrière'));
    await jusqua(async () => (await page.getByText('Nouveau devis', { exact: true }).count()) > 0, 8000);
    await attendre(1000);
    const libelles = (await page.locator('button[aria-label^="Ouvrir le devis validé "]').evaluateAll((es) => es.map((e) => e.getAttribute('aria-label')))).map(net);
    verifier(`« Mes devis » : ${N_SUIVANT_4A}, « Muret de clôture », le client FIGÉ (Mme Martin), « Total TTC » FIGÉ, document à ranger`,
      libelles.includes(`Ouvrir le devis validé ${N_SUIVANT_4A}, Muret de clôture, Mme Martin, Total TTC 2 098,80 €, document à ranger`),
    libelles.join(' | '));
    /* 2c-5a (cahier 2c-5 v2 §5.2), AJOUTÉ EN LE DISANT : un devis validé
       qui n'est pas « à ranger » est dans SA case (« En attente » pour
       la graine « validée », en démonstration) — sa pastille s'y lit. */
    await toucher(page.getByRole('tab', { name: /^En attente \(\d+\)$/ }).first());
    await attendre(400);
    const pas = await pastillesDeMesDevis();
    const valide = pas.find((p) => p && p.texte === 'Validé');
    verifier(`la pastille « Validé » sur l’encre (${valide && valide.fond}, \`C.ink\`)`, !!valide && valide.fond === rgbDuTheme('ink')
      && valide.fond === 'rgb(26, 27, 25)', JSON.stringify(pas));
    await capture('4b-mes-devis');
  } catch (e) {
    throw new Error(`${etape} : ${e && e.message}`);
  } finally {
    await page.evaluate(() => { if (typeof globalThis.__opusValidationDemo === 'function') globalThis.__opusValidationDemo(null); }).catch(() => {});
    await page.setViewportSize(tailleAvant).catch(() => {});
    await attendre(400);
  }
});

/* ======================================================================== */
/*  ESSAI SUR L'IPHONE DU 21/12 — « VALIDERETRANGER : IL MANQUE DEVISID ».   */
/*  Le propriétaire a CRÉÉ un brouillon dans la séance, l'a complété, et     */
/*  « Valider et numéroter » a levé : `outilsDeLaValidation` donnait à la    */
/*  chaîne `devisRef.current.id`, que n'a pas un brouillon neuf (il naît de  */
/*  `ouverture.valeurs`, son identifiant vit dans la file). La section 4b    */
/*  ne validait qu'un devis DÉJÀ en base à l'ouverture de la saisie          */
/*  (« Muret de clôture ») : elle ne pouvait pas le voir. Ce geste refait    */
/*  celui du propriétaire, au doigt : « Nouveau devis », chaque point fermé  */
/*  par l'écran, « Valider et numéroter » — et va au bout (le numéro, la      */
/*  fiche, « Mes devis »), sans aucune erreur de page. Éprouvé sur le code   */
/*  du 17/12 (942bb14) : il rougit.                                          */
/* ======================================================================== */
await section('2c-3b-4b : un brouillon CRÉÉ DANS LA SÉANCE se valide — « Nouveau devis », chaque point fermé par l’écran, « Valider et numéroter », le numéro, la fiche « à ranger » et « Mes devis », aucune erreur de page (essai sur l’iPhone du 21/12, « il manque devisId »)', async () => {
  const tailleAvant = page.viewportSize();
  const erreursAvant = erreursPage.length;
  let etape = 'la démonstration neuve';
  try {
    await page.setViewportSize({ width: 393, height: 852 });
    await demonstrationNeuve4b();
    /* 2c-5b (C19), CHANGÉ EN LE DISANT : le numéro qui suit les graines. */
    const NUMERO = N_SUIVANT_4A;
    const OBJET = 'Chaperon de muret (brouillon de la séance)';

    etape = '« Nouveau devis »';
    await allerAMesDevis();
    await toucher(page.getByText('Nouveau devis', { exact: true }).first());
    await page.getByText(BANDEAU).first().waitFor({ timeout: 8000 });
    await attendre(800);
    /* Le premier geste : le délai par défaut — le brouillon naît en base. */
    await toucher(bouton('Dans les 30 jours suivant la signature du devis'));
    await jusqua(async () => COMPTE.test(await libelleLigne()), DELAI_ECRITURE + 2000);
    await toucher(parLibelle('Objet du devis'));
    await taper(OBJET);
    await parLibelle('Objet du devis').evaluate((e) => e.blur());
    await attendre(600);

    etape = '« Mon entreprise » complétée par l’écran';
    await completerLEntreprise4b();

    etape = 'le client et « à quel titre »';
    await ouvrirLaListe();
    await toucher(bouton('Choisir le client'));
    await page.getByRole('button', { name: /Mme Martin/ }).first().waitFor({ timeout: 6000 });
    await toucher(page.getByRole('button', { name: /Mme Martin/ }).first());
    await jusqua(async () => (await enCarte()) && !(await texte()).includes('Ce devis ne s’adresse encore à personne'), DELAI_ECRITURE + 2000);
    await fermerLaListe();
    await toucher(bouton('Oui, à titre privé'));
    await attendre(800);

    etape = 'un poste';
    await toucher(parLibelle('Ajouter un premier poste chiffré'));
    await viderEtTaper(parLibelle('Désignation de la ligne'), 'Pose de chaperon');
    await toucher(parLibelle('forfait'));
    await viderEtTaper(parLibelle('Quantité'), '1');
    await viderEtTaper(parLibelle('Prix unitaire HT'), '120');
    await toucher(parLibelle('TVA à 20 %'));
    await fermerCarte();
    await attendre(800);

    etape = '« Conditions », « Déchets », « Énergie »';
    await toucher(page.getByRole('button', { name: /^Conditions : / }).first());
    await bouton('Valable 30 jours').waitFor({ timeout: 6000 });
    await toucher(bouton('Valable 30 jours'));
    await toucher(bouton(GRATUIT_2B4));
    await toucher(parLibelle(RETOUR_CONDITIONS_DEVIS));
    await attendre(600);
    await toucher(page.getByRole('button', { name: /^Déchets : / }).first());
    await bouton(NON_DECHETS).waitFor({ timeout: 6000 });
    await toucher(bouton(NON_DECHETS));
    await toucher(parLibelle(RETOUR_DECHETS_DEVIS));
    await attendre(600);
    await toucher(page.getByRole('button', { name: /^Énergie \(label RGE\) : / }).first());
    await bouton(AUCUN_TRAVAUX).waitFor({ timeout: 6000 });
    await toucher(bouton(AUCUN_TRAVAUX));
    await toucher(parLibelle(RETOUR_ENERGIE_DEVIS));
    const complet = await jusqua(async () => (await libelleLigne()) === 'Pour le remettre : ce devis — aucun point · votre entreprise — aucun point. Ouvrir la liste',
      DELAI_ECRITURE + 4000);
    verifier('le brouillon créé dans la séance, complété par l’écran : « ce devis — aucun point · votre entreprise — aucun point »',
      !!complet, await libelleLigne());

    etape = 'le bouton et la confirmation';
    await ouvrirLApercu4b();
    verifier('son aperçu : UN bouton « Valider et numéroter »', (await boutonValider4b().count()) === 1);
    const erreursAvantLaChaine = erreursPage.length;
    await confirmerLaValidation4b();
    const PHRASE = `Devis validé : ${NUMERO}. Son document se fabrique sur iPhone : ouvrez ce devis dans Opus sur votre iPhone, puis touchez « Ranger le document ».`;
    const fin = await jusqua(async () => (await texte()).includes(PHRASE), 15000, 100);
    const nouvelles = erreursPage.slice(erreursAvantLaChaine).filter((e) => !/play\(\)|Failed to load resource/.test(e));
    verifier(`« Valider et numéroter » sur le brouillon de la séance : AUCUNE erreur de page (le 21/12 : « il manque devisId »), et la chaîne `
      + `va au bout — « Devis validé : ${NUMERO}. Son document se fabrique sur iPhone… »`,
    !!fin && nouvelles.length === 0, nouvelles.slice(0, 3).join(' | ') || 'le bandeau n’est pas venu');
    const tf = net(await texteLu());
    verifier(`…et sa FICHE s’ouvre : « DEVIS ${NUMERO} », « Document à ranger », « se fabrique et se range sur iPhone »`,
      tf.includes(`DEVIS ${NUMERO}`) && tf.includes('Document à ranger') && tf.includes(T4B.rangerSurIphone), tf.slice(0, 400));
    await capture('4b-brouillon-de-la-seance-fiche');

    etape = '« Mes devis »';
    await sansBandeau4b();
    await toucher(parLibelle('Revenir en arrière'));
    await jusqua(async () => (await page.getByText('Nouveau devis', { exact: true }).count()) > 0, 8000);
    await attendre(1000);
    const libelles = (await page.locator('button[aria-label^="Ouvrir le devis validé "]').evaluateAll((es) => es.map((e) => e.getAttribute('aria-label')))).map(net);
    const brouillons = (await page.locator(`button[aria-label^="Ouvrir le brouillon ${OBJET}"]`).count());
    verifier(`« Mes devis » : ${NUMERO}, « ${OBJET} », Mme Martin, Total TTC 144,00 €, document à ranger — et plus aucun brouillon de cet objet`,
      libelles.includes(`Ouvrir le devis validé ${NUMERO}, ${OBJET}, Mme Martin, Total TTC 144,00 €, document à ranger`) && brouillons === 0,
      libelles.join(' | '));
    const delaSection = erreursPage.slice(erreursAvant).filter((e) => !/play\(\)|Failed to load resource/.test(e));
    verifier('toute la section : aucune erreur de page ni de console', delaSection.length === 0, delaSection.slice(0, 3).join(' | '));
    await capture('4b-brouillon-de-la-seance-mes-devis');
  } catch (e) {
    throw new Error(`${etape} : ${e && e.message}`);
  } finally {
    await page.setViewportSize(tailleAvant).catch(() => {});
    await attendre(400);
  }
});

/* ======================================================================== */
/*  2c-4b, COMMIT 8 (cahier 2c-4 v3 §6.8) — LA FICHE D'UN DEVIS VALIDÉ AU    */
/*  NAVIGATEUR, ET LE VOLET « ENVOYER À VOTRE CLIENT » PAR SES ÉTATS         */
/*  D'EXEMPLE (Opus Dev)                                                     */
/* ======================================================================== */
/* Au navigateur, la fiche ne prépare RIEN : elle dit « sur iPhone » (l'ordre
   de décision de §4.5.1 : le navigateur AVANT la démonstration — la phrase
   de la démonstration ne s'affiche donc pas ici). Le volet RÉEL ne s'ouvre
   que sur l'iPhone ; ses trente états d'exemple (`volet-exemples.js`, la
   VRAIE règle `contenuDuVolet`) le montrent ici, à 320 × 568 et 393 × 852 :
   le pied atteint sans défiler, chaque cible à 44 points, rien qui déborde,
   la liste qui défile DANS le volet ; la première alerte qui commence avant
   le pied, avant le corps et la liste ; « … quand même » seulement là où
   une pièce manque ou où l'alerte de la décennale le demande, entier dans
   le pied, sur deux lignes au plus.
   Les textes que la mesure cherche sont écrits EN TOUTES LETTRES (une
   mesure qui importerait la constante qu'elle juge ne vérifierait rien) ;
   `verifier-devis` compare chaque copie, mot pour mot, à
   `TEXTES_DE_L_ENVOI` (`envoi-devis.js`). Les états, eux, viennent du
   fichier d'exemple : ce qu'on mesure ici est la MISE EN PAGE, et la
   présence de « … quand même » se déduit des DONNÉES de chaque état (une
   manquante, ou `alerte.quandMeme`), pas de `contenuDuVolet`. */
const COPIES_ENVOI_2C4B = {
  surIphone: 'Pour l’envoyer à votre client, ouvrez ce devis dans Opus sur votre iPhone.',
  demonstration: 'En démonstration, l’envoi d’un devis n’est pas possible.',
  bouton: 'Envoyer à votre client',
  ouvrir: 'Ouvrir la feuille de partage',
  ouvrirQuandMeme: 'Ouvrir la feuille de partage quand même',
  corps: 'Opus ouvre la feuille de partage de votre iPhone : vous y choisissez l’application et le destinataire. Opus ne saura pas si le message est parti, ni s’il est arrivé.',
  listeTitre: 'Fichiers préparés pour la feuille de partage :',
};
const EXEMPLE_VOLET_2C4B = 'Exemple : volet d’envoi';
const { ETATS_DU_VOLET_EXEMPLE: ETATS_VOLET_2C4B } = await import('../src/data/volet-exemples.js');
await section('2c-4b : la fiche d’un devis validé au navigateur, et le volet « Envoyer à votre client » par ses trente états d’exemple, à 320 × 568 et 393 × 852 (cahier 2c-4 v3 §6.8)', async () => {
  const tailleAvant = page.viewportSize();
  let etape = `la fiche de ${N_VALIDE_4A}`;
  try {
    await allerAMesDevis();
    await ouvrirLaFicheDepuisMesDevis(N_VALIDE_4A);
    const t = net(await texteLu());
    const iOuvrir = t.indexOf(OUVRIR_SUR_IPHONE_4B);
    const iEnvoi = t.indexOf(COPIES_ENVOI_2C4B.surIphone);
    const envoi = await page.getByRole('button', { name: COPIES_ENVOI_2C4B.bouton, exact: true }).count();
    verifier('la fiche d’un devis validé RANGÉ, au navigateur : « s’ouvre sur iPhone », PUIS « Pour l’envoyer à votre client, ouvrez ce devis '
      + 'dans Opus sur votre iPhone. » ; aucun BOUTON « Envoyer à votre client » ; et pas la phrase de la démonstration (le navigateur décide '
      + 'avant elle, §4.5.1)',
    iOuvrir >= 0 && iEnvoi > iOuvrir && envoi === 0 && !t.includes(COPIES_ENVOI_2C4B.demonstration), t.slice(0, 500));
    await toucher(parLibelle('Revenir en arrière'));
    await page.getByText('Nouveau devis', { exact: true }).first().waitFor({ timeout: 8000 });
    await attendre(500);

    etape = 'l’exemple du volet';
    const porte = page.getByText(EXEMPLE_VOLET_2C4B, { exact: true }).first();
    await toucher(porte);
    await page.getByRole('button', { name: 'État suivant', exact: true }).first().waitFor({ timeout: 8000 });
    await attendre(600);
    const JEU = ETATS_VOLET_2C4B.map((e, i) => {
      const p = e.etape === 'pret' && e.pret ? e.pret : null;
      const manquantes = p && Array.isArray(p.manquantes) ? p.manquantes.length : 0;
      return {
        rang: i + 1,
        etape: e.etape,
        alerte: !!p && (manquantes > 0 || !!p.alerte),
        quandMeme: !!p && (manquantes > 0 || !!(p.alerte && p.alerte.quandMeme === true)),
      };
    });
    verifier(`les ${JEU.length} états d’exemple, dont ${JEU.filter((x) => x.alerte).length} avec des alertes et ${JEU.filter((x) => x.quandMeme).length} avec « … quand même »`,
      JEU.length === 30 && JEU.some((x) => x.alerte && !x.quandMeme) && JEU.some((x) => x.quandMeme));
    for (const [largeur, hauteur] of [[320, 568], [393, 852]]) {
      etape = `le volet à ${largeur} × ${hauteur}`;
      await page.setViewportSize({ width: largeur, height: hauteur });
      await attendre(500);
      /* Revenir au PREMIER état : le bouton « État précédent » jusqu'au bout. */
      for (let k = 0; k < 40; k += 1) {
        const prec = page.getByRole('button', { name: 'État précédent', exact: true }).first();
        if ((await prec.getAttribute('aria-disabled')) === 'true') break;
        await prec.click();
        await attendre(120);
      }
      const fautes = [];
      const alertesPartielles = [];
      let defilementVu = null;
      for (const x of JEU) {
        await attendre(150);
        const m = await page.evaluate(({ corps, listeTitre, qm }) => {
          const n2 = (t) => String(t || '').replace(/[\u00a0\u202f]/g, ' ').replace(/\s+/g, ' ').trim();
          const deroulants = [...document.querySelectorAll('div')].filter((d) => {
            const o = getComputedStyle(d).overflowY;
            const r = d.getBoundingClientRect();
            return (o === 'auto' || o === 'scroll') && r.height > 0 && r.top >= 0 && r.bottom <= innerHeight + 1;
          });
          /* Le défilement du volet : le plus bas des conteneurs qui défilent
             (au-dessus de lui, l'en-tête et la navigation de l'exemple). */
          const defile = deroulants.sort((a, b) => b.getBoundingClientRect().top - a.getBoundingClientRect().top)[0] || null;
          const rd = defile ? defile.getBoundingClientRect() : null;
          const boutons = [...document.querySelectorAll('[role="button"],button')].map((e) => ({ e, r: e.getBoundingClientRect() }))
            .filter(({ r }) => r.height > 0);
          const pied = rd ? boutons.filter(({ e, r }) => !defile.contains(e) && r.top >= rd.bottom - 1) : [];
          const piedHaut = pied.length ? Math.min(...pied.map(({ r }) => r.top)) : null;
          const dansLeVolet = rd ? boutons.filter(({ e, r }) => defile.contains(e) || (r.top >= rd.bottom - 1)) : [];
          const quandMeme = pied.filter(({ e }) => n2(e.getAttribute('aria-label') || e.innerText) === qm);
          const quandMemePartout = boutons.filter(({ e }) => n2(e.innerText).includes('quand même') || n2(e.getAttribute('aria-label')).includes('quand même'));
          const ligneDe = (e) => {
            const t = [...e.querySelectorAll('div,span')].filter((y) => n2(y.innerText) && !y.querySelector('div,span')).pop() || e;
            const lh = parseFloat(getComputedStyle(t).lineHeight) || 20;
            return Math.round(t.getBoundingClientRect().height / lh);
          };
          const boite = defile ? [...defile.querySelectorAll('div')].find((d) => getComputedStyle(d).borderLeftWidth === '3px') : null;
          const rb = boite ? boite.getBoundingClientRect() : null;
          const premiere = boite ? [...boite.querySelectorAll('div[dir="auto"],span')].find((y) => n2(y.innerText)) : null;
          const lhAlerte = premiere ? (parseFloat(getComputedStyle(premiere).lineHeight) || 21) : 0;
          const haut = (texte) => {
            if (!defile) return null;
            const e = [...defile.querySelectorAll('div[dir="auto"],span')].find((y) => n2(y.innerText) === texte);
            return e ? e.getBoundingClientRect().top : null;
          };
          return {
            ih: innerHeight, iw: innerWidth, sw: document.documentElement.scrollWidth,
            defile: !!defile, defileDepasse: defile ? defile.scrollHeight > defile.clientHeight + 1 : false,
            pied: pied.map(({ e, r }) => ({ n: n2(e.getAttribute('aria-label') || e.innerText), top: r.top, bottom: r.bottom, h: r.height, l: r.width, left: r.left, right: r.right })),
            petites: dansLeVolet.filter(({ r }) => r.height < 43.5 || r.width < 43.5).map(({ e, r }) => `${n2(e.getAttribute('aria-label') || e.innerText).slice(0, 30)} ${Math.round(r.width)}×${Math.round(r.height)}`),
            piedHaut,
            quandMeme: quandMeme.length, quandMemeLignes: quandMeme.length ? ligneDe(quandMeme[0].e) : 0, quandMemePartout: quandMemePartout.length,
            alerte: rb ? { top: rb.top, bottom: rb.bottom, ligne: lhAlerte } : null,
            corps: haut(corps), listeTitre: haut(listeTitre),
          };
        }, { corps: COPIES_ENVOI_2C4B.corps, listeTitre: COPIES_ENVOI_2C4B.listeTitre, qm: COPIES_ENVOI_2C4B.ouvrirQuandMeme });
        const o = `état ${x.rang} (${x.etape})`;
        if (!m.defile) fautes.push(`${o} : aucun défilement`);
        if (m.sw > m.iw + 0.5) fautes.push(`${o} : la page déborde (${m.sw} > ${m.iw})`);
        for (const b of m.pied) {
          if (b.h < TOUCHE - 0.5) fautes.push(`${o} : « ${b.n} » ${Math.round(b.h)} points de haut`);
          if (b.bottom > m.ih + 0.5 || b.top < 0) fautes.push(`${o} : « ${b.n} » hors de l’écran sans défiler (${Math.round(b.top)}-${Math.round(b.bottom)})`);
          if (b.left < -0.5 || b.right > m.iw + 0.5) fautes.push(`${o} : « ${b.n} » déborde en largeur`);
        }
        m.petites.forEach((c) => fautes.push(`${o} : cible sous 44 points — ${c}`));
        if (['pret', 'refus', 'fini'].includes(x.etape) && m.pied.length === 0) fautes.push(`${o} : aucun bouton dans le pied`);
        if (x.quandMeme && (m.quandMeme !== 1 || m.quandMemeLignes > 2)) fautes.push(`${o} : « … quand même » ${m.quandMeme} fois dans le pied, ${m.quandMemeLignes} ligne(s)`);
        if (!x.quandMeme && m.quandMemePartout > 0) fautes.push(`${o} : « … quand même » sans alerte qui le demande`);
        if (x.alerte) {
          if (!m.alerte) fautes.push(`${o} : aucune boîte d’alerte`);
          else {
            if (m.piedHaut === null || m.alerte.top + m.alerte.ligne > m.piedHaut + 0.5) fautes.push(`${o} : la première ligne de l’alerte n’est pas visible avant le pied (${Math.round(m.alerte.top)} ; pied ${m.piedHaut && Math.round(m.piedHaut)})`);
            if (m.corps === null || m.alerte.top >= m.corps) fautes.push(`${o} : l’alerte ne vient pas avant le corps`);
            if (m.listeTitre === null || m.alerte.top >= m.listeTitre) fautes.push(`${o} : l’alerte ne vient pas avant la liste`);
            if (m.piedHaut !== null && m.alerte.bottom > m.piedHaut + 0.5) alertesPartielles.push(`état ${x.rang} : ${Math.round(m.alerte.bottom - m.piedHaut)} points sous le haut du pied`);
          }
        } else if (m.alerte) fautes.push(`${o} : une boîte d’alerte sans alerte`);
        /* LA LISTE DÉFILE DANS LE VOLET : sur l'état le plus long (quatre
           fichiers, des avis), on défile jusqu'en bas — le pied ne bouge pas. */
        if (x.rang === 5) {
          const r = await page.evaluate(() => {
            const deroulants = [...document.querySelectorAll('div')].filter((d) => {
              const ov = getComputedStyle(d).overflowY;
              const rr = d.getBoundingClientRect();
              return (ov === 'auto' || ov === 'scroll') && rr.height > 0 && rr.top >= 0 && rr.bottom <= innerHeight + 1;
            }).sort((a, b) => b.getBoundingClientRect().top - a.getBoundingClientRect().top);
            const d = deroulants[0];
            if (!d) return null;
            const avant = d.scrollTop;
            d.scrollTop = d.scrollHeight;
            return { depasse: d.scrollHeight > d.clientHeight + 1, avant, apres: d.scrollTop };
          });
          await attendre(250);
          const piedApres = await page.evaluate(() => {
            const n2 = (t) => String(t || '').replace(/[\u00a0\u202f]/g, ' ').trim();
            const b = [...document.querySelectorAll('[role="button"],button')].filter((e) => n2(e.getAttribute('aria-label') || e.innerText) === 'Annuler');
            return b.length ? b[b.length - 1].getBoundingClientRect().top : null;
          });
          const piedAvant = (m.pied.find((b) => b.n === 'Annuler') || {}).top;
          defilementVu = r ? { ...r, piedAvant, piedApres } : null;
          if (r && r.depasse && (r.apres <= r.avant || Math.abs((piedApres ?? -1) - (piedAvant ?? -2)) > 0.5)) {
            fautes.push(`état 5 : le défilement n’a pas défilé, ou le pied a bougé (${JSON.stringify(defilementVu)})`);
          }
          await page.evaluate(() => {
            const d = [...document.querySelectorAll('div')].filter((e) => ['auto', 'scroll'].includes(getComputedStyle(e).overflowY)).pop();
            if (d) d.scrollTop = 0;
          });
        }
        if (x.rang < JEU.length) {
          await page.getByRole('button', { name: 'État suivant', exact: true }).first().click();
        }
      }
      verifier(`à ${largeur} × ${hauteur}, les ${JEU.length} états : le pied atteint sans défiler, chaque bouton du volet à ${TOUCHE} points, rien `
        + 'ne déborde ; la première alerte commence avant le pied, avant le corps et la liste ; « … quand même » là où une pièce manque ou où '
        + 'l’alerte de la décennale le demande, et nulle part ailleurs, sur deux lignes au plus',
      fautes.length === 0, fautes.slice(0, 6).join(' | '));
      noter(`à ${largeur} × ${hauteur}, l’état le plus long défile dans le volet`, defilementVu ? `dépasse : ${defilementVu.depasse}, `
        + `de ${Math.round(defilementVu.avant)} à ${Math.round(defilementVu.apres)}, pied ${Math.round(defilementVu.piedAvant ?? -1)} → ${Math.round(defilementVu.piedApres ?? -1)}` : '—');
      /* La boîte d'une alerte longue peut finir SOUS le haut du pied (la
         première ligne, elle, est au-dessus : jugé plus haut). Dit, pas
         refusé : l'écran d'exemple porte en plus sa navigation, que le volet
         réel n'a pas ; la longueur des alertes vient du cahier (T29, T30). */
      noter(`à ${largeur} × ${hauteur}, les alertes dont la boîte finit sous le haut du pied (dans l’écran d’EXEMPLE, avec sa navigation)`,
        alertesPartielles.join(' · ') || 'aucune');
      await capture(`2c4b-volet-${largeur}`);
    }
    await toucher(parLibelle('Revenir au devis'));
    await page.getByText('Nouveau devis', { exact: true }).first().waitFor({ timeout: 8000 }).catch(() => {});
  } catch (e) {
    throw new Error(`${etape} : ${e && e.message}`);
  } finally {
    await page.setViewportSize(tailleAvant).catch(() => {});
    await attendre(400);
  }
});

await section('2c-5a : « Mes devis » en cases (six cases de 44 points, la bande, une case vide qui le dit) ; la fiche d’un devis validé, la réponse notée par le mode plein écran (rien de pré-choisi, le calendrier borné, la confirmation du changement et du retrait), et le RETOUR dans la case du devis (cahier 2c-5 v2 §5.2 à §5.4, T35, T37)', async () => {
  const tailleAvant = page.viewportSize();
  try {
    for (const [W, H] of [[320, 568], [393, 852]]) {
      await page.setViewportSize({ width: W, height: H });
      await allerAMesDevis({ caseVoulue: null });
      await attendre(600);
      const grille = await page.evaluate(() => [...document.querySelectorAll('[role="tab"]')]
        .filter((e) => / \(\d+\)$/.test(e.getAttribute('aria-label') || ''))
        .map((e) => { const r = e.getBoundingClientRect(); return { l: e.getAttribute('aria-label'), sel: e.getAttribute('aria-selected'), y: r.y, h: r.height, w: r.width }; }));
      /* La bande (T38) porte les CARTES à ranger, au-dessus de la grille :
         avec plus d'une carte, à 320 × 568, la grille descend sous la barre
         d'onglets — voulu par le cahier (§5.2), dit ici, pas refusé. Avec au
         plus une carte, toute la grille se voit sans défiler. Depuis les
         graines de 2c-5a (§5.8), la démonstration en porte deux (la graine « à
         ranger » et celle de l'an dernier à la validité finie) : la NOTE dit la
         hauteur, c'est la question laissée à la relecture (écart 3). */
      const yGrille = Math.min(...grille.map((g) => g.y));
      const dansLaBande = await page.evaluate((y) => [...document.querySelectorAll('[aria-label^="Ouvrir le devis validé "]')]
        .filter((e) => e.getBoundingClientRect().y < y).length, yGrille);
      verifier(`${W} × ${H} : six cases, chacune de 44 points, de même largeur${dansLaBande <= 1 ? ', toutes au-dessus de la barre d’onglets' : ''} (${grille.map((g) => g.l).join(' · ')} ; ${dansLaBande} carte(s) dans la bande)`,
        grille.length === 6 && grille.every((g) => g.h >= TOUCHE - 0.5 && g.y >= 0 && (dansLaBande > 1 || g.y + g.h <= H - 69))
        && Math.max(...grille.map((g) => g.w)) - Math.min(...grille.map((g) => g.w)) <= 1);
      if (dansLaBande > 1) noter(`${W} × ${H} : la grille sous la bande (${dansLaBande} cartes à ranger)`, `haut de la grille à ${Math.round(yGrille)} points, barre d’onglets à ${H - 69}`);
      verifier(`${W} × ${H} : une seule case choisie (aria-selected)`, grille.filter((g) => g.sel === 'true').length === 1);
    }
    const t0 = await texte();
    /* Un document à ranger au moins : la graine « à ranger » et celle de
       l'an dernier, plus ceux que les sections de 2c-3b-4b viennent de
       valider au navigateur. */
    verifier('la bande des documents à ranger est au-dessus de la grille (« N document(s) à ranger »), sans le pied de 2c-3b-4a',
      /\d+ documents? à ranger/.test(t0) && !/Opus n’affiche que/.test(t0));
    /* 2c-5a (constructeur 4, graines §5.8), CHANGÉ EN LE DISANT : chaque case
       a désormais une graine. « Acceptés » en compte 29 et en montre 28 : la
       case COUPÉE le dit. Puis la case VIDE : la réponse de la graine
       refusée (l'an dernier, validité finie) est retirée — la
       confirmation nomme la case réelle, « Sans suite » (ECRAN-4) —,
       « Refusés (0) » dit où arrive un devis, et la graine est notée
       refusée de nouveau (la démonstration comme on l'a trouvée). */
    await toucher(page.getByRole('tab', { name: /^Acceptés \(29\)$/ }).first());
    await attendre(500);
    const cartesValidees = () => page.locator('[aria-label^="Ouvrir le devis validé "]')
      .evaluateAll((es) => es.map((e) => (e.getAttribute('aria-label') || '').replace(/[\u00a0\u202f]/g, ' ')));
    const enTete = await cartesValidees();
    /* La liste est VIRTUALISÉE (`FlatList`) : elle ne monte que ce qu'on voit.
       On la fait défiler jusqu'au bout (le conteneur qui défile, comme un
       doigt), puis on relit : la dernière carte, et la phrase du pied. */
    for (let i = 0; i < 12; i += 1) {
      await page.evaluate(() => {
        const carte = document.querySelector('[aria-label^="Ouvrir le devis validé "]');
        let e = carte ? carte.parentElement : null;
        while (e && !(e.scrollHeight > e.clientHeight + 4 && /(auto|scroll)/.test(getComputedStyle(e).overflowY))) e = e.parentElement;
        if (e) e.scrollTop = e.scrollHeight;
      });
      await attendre(250);
    }
    await attendre(500);
    const auBout = await cartesValidees();
    const tAcc = await texte();
    verifier(`la case COUPÉE : « Acceptés (29) », en tête le noté accepté de la démonstration (${N_ACCEPTES_4A[0]}) ; au bout de la liste, `
      + `la 28e carte (${N_ACCEPTES_4A[27]}), jamais la 29e (${N_ACCEPTES_4A[28]}), et la phrase « 1 devis de cette case n’est pas `
      + 'affiché : le plus ancien. »',
      N_ACCEPTES_4A.length === 29
      && enTete.some((l) => l.startsWith(`Ouvrir le devis validé ${N_ACCEPTES_4A[0]}, Carrelage d’une salle d’eau, `))
      && auBout.some((l) => l.startsWith(`Ouvrir le devis validé ${N_ACCEPTES_4A[27]}, `))
      && ![...enTete, ...auBout].some((l) => l.startsWith(`Ouvrir le devis validé ${N_ACCEPTES_4A[28]}, `))
      && /1 devis de cette case n’est pas affiché : le plus ancien\./.test(tAcc),
    `${enTete.length} en tête, ${auBout.length} au bout : ${auBout.slice(-2).join(' | ')}`);
    const REFUSE_4C4 = N_REFUSE_4A;
    await toucher(page.getByRole('tab', { name: /^Refusés \(1\)$/ }).first());
    await attendre(400);
    await toucher(page.locator(`[aria-label^="Ouvrir le devis validé ${REFUSE_4C4}, "]`).first());
    await page.getByRole('button', { name: 'Changer la réponse notée', exact: true }).first().waitFor({ timeout: 8000 });
    verifier('la graine refusée : « Vous l’avez noté refusé le … »', /Vous l’avez noté refusé le \d\d\/\d\d\/\d{4}\./.test(await texte()));
    await toucher(page.getByRole('button', { name: 'Changer la réponse notée', exact: true }).first());
    await toucher(page.getByRole('button', { name: 'Retirer la réponse notée', exact: true }).first());
    await attendre(300);
    verifier('le retrait d’un devis refusé à la validité finie nomme la case réelle (« Ce devis ira dans « Sans suite ». », ECRAN-4)',
      /Retirer la réponse notée \? Ce devis ira dans « Sans suite » : sa validité est finie\./.test(await texte()));
    await toucher(page.getByRole('button', { name: 'Retirer la réponse', exact: true }).first());
    await page.getByRole('button', { name: 'Noter la réponse de votre client', exact: true }).first().waitFor({ timeout: 8000 });
    await toucher(page.getByLabel('Revenir en arrière', { exact: true }).first());
    await attendre(1200);
    const choisieSS = await page.evaluate(() => [...document.querySelectorAll('[role="tab"][aria-selected="true"]')].map((e) => e.getAttribute('aria-label')));
    /* 2c-5b (étape 3, EN LE DISANT) : trois, avec l'ancien de la paire
       validée, dont une version plus récente existe. */
    verifier(`le RETOUR ouvre « Sans suite (3) », où est le devis maintenant (${choisieSS.join(', ')})`, choisieSS.some((l) => /^Sans suite \(3\)$/.test(l)));
    await toucher(page.getByRole('tab', { name: /^Refusés \(0\)$/ }).first());
    await attendre(300);
    verifier('une case vide dit où arrive un devis (« Aucun devis noté refusé. »)', /Aucun devis noté refusé\./.test(await texte()));
    await toucher(page.getByRole('tab', { name: /^Sans suite \(3\)$/ }).first());
    await attendre(400);
    await toucher(page.locator(`[aria-label^="Ouvrir le devis validé ${REFUSE_4C4}, "]`).first());
    await page.getByRole('button', { name: 'Noter la réponse de votre client', exact: true }).first().waitFor({ timeout: 8000 });
    await toucher(page.getByRole('button', { name: 'Noter la réponse de votre client', exact: true }).first());
    await toucher(page.getByRole('radio', { name: 'Refusé', exact: true }).first());
    await toucher(page.getByRole('button', { name: 'Enregistrer', exact: true }).first());
    await page.getByRole('button', { name: 'Changer la réponse notée', exact: true }).first().waitFor({ timeout: 8000 });
    await toucher(page.getByLabel('Revenir en arrière', { exact: true }).first());
    await attendre(1200);
    const choisieR = await page.evaluate(() => [...document.querySelectorAll('[role="tab"][aria-selected="true"]')].map((e) => e.getAttribute('aria-label')));
    verifier(`noté refusé de nouveau : le RETOUR ouvre « Refusés (1) » (${choisieR.join(', ')})`, choisieR.some((l) => /^Refusés \(1\)$/.test(l)));
    await toucher(page.getByRole('tab', { name: /^En attente \(\d+\)$/ }).first());
    await attendre(300);
    const carte = page.locator(`[aria-label^="Ouvrir le devis validé ${N_VALIDE_4A}, "]`).first();
    verifier('la carte « En attente » dit sa mention, dans son étiquette aussi (ECRAN-10)', /Valable/.test(await carte.getAttribute('aria-label')));
    await toucher(carte);
    await page.getByRole('button', { name: 'Noter la réponse de votre client', exact: true }).first().waitFor({ timeout: 8000 });
    const tf = await texte();
    verifier('la fiche : « Validé le … · valable jusqu’au … (30 jours) » et « Aucune réponse notée »',
      /Validé le \d\d\/\d\d\/\d{4} · valable jusqu’au \d\d\/\d\d\/\d{4} \(30 jours\)/.test(tf) && /Aucune réponse notée/.test(tf));
    await toucher(page.getByRole('button', { name: 'Noter la réponse de votre client', exact: true }).first());
    await attendre(500);
    const radios = await page.evaluate(() => [...document.querySelectorAll('[role="radio"]')].map((e) => e.getAttribute('aria-checked')));
    verifier('le mode « Qu’a répondu votre client ? » : rien de pré-choisi', /Qu’a répondu votre client \?/.test(await texte()) && radios.every((x) => x === 'false'));
    await toucher(page.getByRole('button', { name: 'Enregistrer', exact: true }).first());
    await attendre(300);
    verifier('« Enregistrer » sans choix n’écrit rien et dit ce qui manque', /Choisissez sa réponse\./.test(await texte()));
    await toucher(page.getByRole('radio', { name: 'Accepté', exact: true }).first());
    await toucher(page.getByRole('radio', { name: 'Une autre date', exact: true }).first());
    await attendre(400);
    const fermes = await page.evaluate(() => [...document.querySelectorAll('[role="button"][aria-label]')]
      .filter((e) => /^\d{1,2} [a-zéû]+ \d{4}$/.test(e.getAttribute('aria-label')))
      .map((e) => e.getAttribute('aria-disabled') === 'true'));
    /* Le devis de démonstration a six jours : au plus SEPT jours ouverts
       (moins si son jour tombe le mois d'avant — la grille s'ouvre sur le
       mois d'aujourd'hui). */
    verifier('le calendrier, en ligne : des jours fermés après aujourd’hui ou avant le devis, et au plus sept ouverts (le devis de démonstration a six jours)',
      fermes.length >= 28 && fermes.some((f) => f) && fermes.filter((f) => !f).length >= 1 && fermes.filter((f) => !f).length <= 7);
    await toucher(page.getByRole('radio', { name: 'Aujourd’hui', exact: true }).first());
    await toucher(page.getByRole('radio', { name: 'Par écrit (e-mail, SMS…)', exact: true }).first());
    await toucher(page.getByRole('button', { name: 'Enregistrer', exact: true }).first());
    await page.getByRole('button', { name: 'Changer la réponse notée', exact: true }).first().waitFor({ timeout: 8000 });
    verifier('noté accepté : la fiche dit « Vous l’avez noté accepté le … : accord du …, par écrit. »',
      /Vous l’avez noté accepté le \d\d\/\d\d\/\d{4} : accord du \d\d\/\d\d\/\d{4}, par écrit\./.test(await texte()));
    await toucher(page.getByRole('button', { name: 'Supprimer ce devis' }).first());
    await attendre(500);
    const tsup = await texte();
    verifier('la suppression d’un devis noté accepté prévient du contrat, jamais « il peut encore l’accepter » (Q4, ECRAN-5)',
      /c’est un contrat/.test(tsup) && !/peut encore l’accepter/.test(tsup));
    await toucher(page.getByRole('button', { name: 'Annuler', exact: true }).last());
    await attendre(500);
    await toucher(page.getByLabel('Revenir en arrière', { exact: true }).first());
    await attendre(1500);
    const choisie = await page.evaluate(() => [...document.querySelectorAll('[role="tab"][aria-selected="true"]')].map((e) => e.getAttribute('aria-label')));
    /* 2c-5a (constructeur 4, graines §5.8), CHANGÉ EN LE DISANT : 30 acceptés
       (29 graines, et la « validée »). */
    verifier(`le RETOUR ouvre la case où est le devis maintenant (« Acceptés (30) » : ${choisie.join(', ')})`, choisie.some((l) => /^Acceptés \(30\)$/.test(l)));
    /* Le devis de démonstration revient « En attente » : les sections qui
       suivent n'y comptent pas, mais on laisse la démonstration comme on l'a
       trouvée. */
    await toucher(page.locator(`[aria-label^="Ouvrir le devis validé ${N_VALIDE_4A}, "]`).first());
    await toucher(page.getByRole('button', { name: 'Changer la réponse notée', exact: true }).first());
    await toucher(page.getByRole('button', { name: 'Retirer la réponse notée', exact: true }).first());
    await attendre(300);
    /* Un devis noté ACCEPTÉ : la confirmation prévient du contrat (Q4), elle
       ne promet aucune case. */
    verifier('le retrait d’un devis noté accepté prévient du contrat (« … retirer la note ne le défait pas. »)',
      /Retirer la réponse notée \? S’il l’a vraiment accepté, le contrat existe : retirer la note ne le défait pas\./.test(await texte()));
    await toucher(page.getByRole('button', { name: 'Retirer la réponse', exact: true }).first());
    await page.getByRole('button', { name: 'Noter la réponse de votre client', exact: true }).first().waitFor({ timeout: 8000 });
    /* Puis un devis noté REFUSÉ : la confirmation nomme la case où il ira,
       la vraie (ECRAN-4) — ici « En attente », sa validité court. */
    await toucher(page.getByRole('button', { name: 'Noter la réponse de votre client', exact: true }).first());
    await toucher(page.getByRole('radio', { name: 'Refusé', exact: true }).first());
    await toucher(page.getByRole('button', { name: 'Enregistrer', exact: true }).first());
    await page.getByRole('button', { name: 'Changer la réponse notée', exact: true }).first().waitFor({ timeout: 8000 });
    await toucher(page.getByRole('button', { name: 'Changer la réponse notée', exact: true }).first());
    await toucher(page.getByRole('button', { name: 'Retirer la réponse notée', exact: true }).first());
    await attendre(300);
    verifier('la confirmation du retrait d’un devis noté refusé nomme la case réelle (« Ce devis ira dans « En attente ». », ECRAN-4)',
      /Retirer la réponse notée \? Ce devis ira dans « En attente »\./.test(await texte()));
    await toucher(page.getByRole('button', { name: 'Retirer la réponse', exact: true }).first());
    await page.getByRole('button', { name: 'Noter la réponse de votre client', exact: true }).first().waitFor({ timeout: 8000 });
    await toucher(page.getByLabel('Revenir en arrière', { exact: true }).first());
    await attendre(1200);
  } finally {
    await page.setViewportSize(tailleAvant).catch(() => {});
    await attendre(300);
  }
});

/* ======================================================================== */
/*  2c-5b, ÉTAPE 5 (plan, §3.3) — « FAIRE UNE NOUVELLE VERSION », AU         */
/*  NAVIGATEUR, EN DÉMONSTRATION, AVEC DE VRAIS ÉVÉNEMENTS TACTILES. Chaque  */
/*  phrase est écrite ICI, en toutes lettres : une mesure qui importerait le */
/*  texte qu'elle juge ne vérifierait rien. Une démonstration NEUVE à chaque */
/*  section (la page rechargée) : les sections d'avant notent, suppriment et */
/*  valident. Avant la section du vert, qui reste l'avant-dernière.          */
/* ======================================================================== */
const T5B = {
  faire: 'Faire une nouvelle version',
  ouvrir: 'Ouvrir la nouvelle version',
  titre: 'Faire une nouvelle version de ce devis ?',
  corps: 'Opus prépare un brouillon avec les mêmes lignes et les mêmes conditions ; si une réponse n’est pas reprise, il vous le dit en haut du '
    + 'brouillon. Vous le modifiez, puis vous le validez : il aura un nouveau numéro, et la date de ce jour-là.',
  court: (jour) => `Ce devis-ci ne change pas : si votre client l’a déjà, il peut encore l’accepter jusqu’au ${jour}, et vous restez tenu par lui.`,
  fini: (jour) => `Ce devis-ci ne change pas ; il était valable jusqu’au ${jour}.`,
  simple: 'Ce devis-ci ne change pas.',
  oui: 'Préparer la nouvelle version',
  attente: 'Préparation de la nouvelle version…',
  coupure: 'Opus ne sait pas si la nouvelle version a été préparée : vérifiez votre réseau, puis réessayez. Elle ne sera pas préparée deux fois.',
  prete: 'La nouvelle version est prête : elle est dans vos brouillons.',
  pasDeVersion: 'Noté accepté : pour des travaux en plus, faites un nouveau devis.',
  enCours: 'Nouvelle version en cours.',
  plusRecente: 'Une version plus récente existe.',
  neuf: 'Votre réponse à « Pour les droits de votre client » n’a pas été recopiée : répondez de nouveau dans « Le chantier ».',
  signature: 'Le paiement « À la signature » n’a pas été repris : choisissez-le de nouveau dans « Conditions », s’il est permis.',
  urgence: 'La marque « réparation urgente » d’une ligne n’a pas été reprise : marquez-la de nouveau si l’urgence demeure.',
  bloquee: (n) => `Le devis n° ${n} est noté accepté : tant qu’il l’est, cette nouvelle version ne se valide pas.`,
  lienAutre: 'Une fiche ou une demande liée à ce devis n’est plus à vous : faites plutôt un nouveau devis. Rien n’a été préparé.',
  accepte: 'Une nouvelle version est en préparation : tant que ce devis est noté accepté, elle ne se valide pas.',
  refusBase: (n) => `Le devis n° ${n}, auquel celui-ci fait suite, est noté accepté : cette nouvelle version ne se valide pas. Supprimez ce brouillon, `
    + `ou retirez d’abord la réponse notée sur le devis n° ${n}. Rien n’a été validé.`,
  nonVerifiee: (n) => `Opus n’a pas pu vérifier si toutes les réponses du devis n° ${n} ont été reprises.`,
  ancienAccepte: (n) => `Le devis n° ${n}, auquel celui-ci fait suite, est noté accepté.`,
  accepteValidee: (n) => `Une version plus récente est validée (n° ${n}) : si votre client l’a déjà, il peut encore l’accepter tant qu’elle est valable.`,
};
/* L'INSTANT DE CHAQUE VALIDATION SE LIT DANS LA PAGE, après son rechargement —
   pas dans `GRAINES_4A`, fabriquées au lancement de la mesure. Une graine de
   deux jours est validée « il y a 90 minutes » : une mesure lancée à 1 h 26 et
   qui recharge la page à 1 h 33 (heure de Paris) passe le minuit de cette
   validation, et l'attendu avait un jour de retard (constaté le 30/12/2026).
   Le JOUR, lui, se calcule toujours ici. */
let INSTANTS_5B = {};
const demonstrationNeuve5b = async () => {
  await demonstrationNeuve4b();
  INSTANTS_5B = await page.evaluate(async () => {
    const r = await window.__opusModule('src/lib/api.js').mesDevis();
    return Object.fromEntries((r.devis || []).filter((d) => d.remisLe).map((d) => [d.id, d.remisLe]));
  });
};
const jourValide5b = (id) => jourDeParis4a(INSTANTS_5B[id]);
/* La fin de validité d'une graine, calculée ICI : le jour de Paris de sa
   validation, plus ses jours — JJ/MM/AAAA. */
const finDeValidite5b = (id) => {
  const [j, m, a] = jourValide5b(id).split('/').map(Number);
  const jours = GRAINES_4A.devis.find((d) => d.id === id).validiteJours;
  const f = new Date(Date.UTC(a, m - 1, j) + jours * 86400000);
  return `${String(f.getUTCDate()).padStart(2, '0')}/${String(f.getUTCMonth() + 1).padStart(2, '0')}/${f.getUTCFullYear()}`;
};
const N_A_MODIFIER_5B = NUMEROS_4A[DEVIS_DEMO_IDS.aModifier];
const N_ANCIENNE_5B = NUMEROS_4A[DEVIS_DEMO_IDS.versionAncienne];
const N_VERSION_5B = NUMEROS_4A[DEVIS_DEMO_IDS.versionValidee];
const de5b = (id) => `Nouvelle version du devis n° ${NUMEROS_4A[id]} du ${jourValide5b(id)}.`;
/* L'APPEL, TENU, COUPÉ OU PERDU : l'export d'`api.js` remplacé dans la page.
   « tenir » attend qu'on lâche ; « coupure » ne fait RIEN et rend l'issue
   d'une coupure ; « perdue » FAIT la version, puis rend la même issue — une
   réponse perdue en route, ce que l'artisan ne peut pas distinguer ;
   « refus » rend un refus DÉFINITIF de la base dont la suite est un nouveau
   devis (OP036, `lien_autre`, qu'aucune graine ne provoque). Chaque
   appel garde ses deux arguments : l'identifiant proposé ne change pas. */
const poserAppel5b = (mode) => page.evaluate(([m, phrase, refus]) => {
  const api = window.__opusModule('src/lib/api.js');
  const w = window.__version5b || (window.__version5b = { vrai: api.faireUneNouvelleVersion, appels: [], mode: null, lacher: null });
  w.mode = m;
  w.appels.length = 0;
  const faux = async (...args) => {
    w.appels.push(args);
    const mode2 = w.mode;
    if (mode2 === 'tenir') await new Promise((r) => { w.lacher = r; });
    if (mode2 === 'coupure') return { ok: false, coupure: true, phrase };
    if (mode2 === 'refus') return { ok: false, definitif: true, code: 'OP036', detail: 'lien_autre', phrase: refus, nouveauDevis: true };
    const issue = await w.vrai(...args);
    return mode2 === 'perdue' ? { ok: false, coupure: true, phrase } : issue;
  };
  Object.defineProperty(api, 'faireUneNouvelleVersion', { configurable: true, enumerable: true, get: () => faux });
  return api.faireUneNouvelleVersion !== w.vrai;
}, [mode, T5B.coupure, T5B.lienAutre]);
const appels5b = () => page.evaluate(() => (window.__version5b ? window.__version5b.appels.slice() : []));
/* LA LECTURE DE CE QUI N'A PAS ÉTÉ REPRIS, RATÉE OU TENUE : « ratee » rend un
   échec sans rien demander ; « tenir » attend qu'on lâche, puis lit pour de
   vrai ; `null` lit pour de vrai. */
const poserLecture5b = (mode) => page.evaluate((m) => {
  const api = window.__opusModule('src/lib/api.js');
  const w = window.__lecture5b || (window.__lecture5b = { vrai: api.rangementDuDevis, appels: 0, mode: null, lacher: null });
  w.mode = m;
  w.appels = 0;
  const faux = async (...args) => {
    w.appels += 1;
    if (w.mode === 'ratee') return { ok: false, erreur: new Error('Failed to fetch') };
    if (w.mode === 'tenir') await new Promise((f) => { w.lacher = f; });
    return w.vrai(...args);
  };
  Object.defineProperty(api, 'rangementDuDevis', { configurable: true, enumerable: true, get: () => faux });
  return api.rangementDuDevis !== w.vrai;
}, mode);
const lacher5b = () => page.evaluate(() => { if (window.__version5b && window.__version5b.lacher) window.__version5b.lacher(); });
/* Les devis tels que la base de démonstration les rend (une LECTURE). */
const enBase5b = () => page.evaluate(async () => {
  const r = await window.__opusModule('src/lib/api.js').mesDevis();
  return (r.devis || r.liste || []).map((d) => ({ id: d.id, statut: d.statut, numero: d.numero || null, objet: d.objet || null }));
});
const brouillonsEnBase5b = async () => (await enBase5b()).filter((d) => d.statut === 'brouillon').length;
const TAILLES_5B = [[320, 568], [393, 852]];
const surLaFiche5b = async (numero) => (await page.getByText(`DEVIS ${numero}`, { exact: true }).count()) > 0;
const boite5b = async (loc) => loc.boundingBox({ timeout: 3000 }).catch(() => null);

await section('2c-5b : la fiche d’un devis validé — « Faire une nouvelle version » et sa confirmation dans ses trois formes, « Ouvrir la nouvelle version », la phrase d’un devis noté accepté, UNE ligne dans la carte ; rien ne s’écrit avant « Préparer la nouvelle version » (à 320 × 568 et 393 × 852)', async () => {
  const tailleAvant = page.viewportSize();
  let etape = 'la démonstration neuve';
  try {
    await demonstrationNeuve5b();
    exiger(await poserAppel5b(null), 'l’appel de la version se relève (l’export d’`api.js` se remplace)');
    const avant = await enBase5b();
    exiger(avant.length >= 40, `la démonstration rend ses devis (${avant.length})`);
    for (const [W, H] of TAILLES_5B) {
      await page.setViewportSize({ width: W, height: H });
      await attendre(500);
      let k = 0;
      for (const [quoi, id, suite] of [
        ['la validité court encore', DEVIS_DEMO_IDS.finProche, T5B.court(finDeValidite5b(DEVIS_DEMO_IDS.finProche))],
        ['la validité est finie', DEVIS_DEMO_IDS.sansSuite, T5B.fini(finDeValidite5b(DEVIS_DEMO_IDS.sansSuite))],
        ['noté refusé', DEVIS_DEMO_IDS.refuse, T5B.simple],
      ]) {
        etape = `${W} × ${H}, la confirmation, ${quoi}`;
        await allerAMesDevis({ caseVoulue: null });
        await ouvrirLaFicheDepuisMesDevis(NUMEROS_4A[id]);
        const b = await boite5b(bouton(T5B.faire));
        const noter5b = await boite5b(page.getByRole('button', { name: /^(Noter la réponse de votre client|Changer la réponse notée)$/ }).first());
        const sup = await boite5b(bouton('Supprimer ce devis'));
        verifier(`${W} × ${H}, ${quoi} : « Faire une nouvelle version », ${b && Math.round(b.height)} points, après la réponse et avant « Supprimer ce devis »`,
          !!b && b.height >= TOUCHE - 0.5 && !!noter5b && !!sup && b.y > noter5b.y && sup.y > b.y, JSON.stringify({ b, noter5b, sup }));
        await toucher(bouton(T5B.faire));
        await attendreModales(1);
        await attendre(400);
        const f = await texteDeLaFeuille();
        verifier(`${W} × ${H}, la confirmation, ${quoi} : son titre et son corps, mot pour mot (« … ${suite.slice(0, 46)}… »)`,
          f.replace(/\s+/g, ' ').includes(`${T5B.titre} `) && f.includes(`${T5B.corps} ${suite}`), f);
        const oui = await boite5b(boutonDeLaFeuille(T5B.oui));
        const non = await boite5b(boutonDeLaFeuille('Annuler'));
        const deborde = await page.evaluate(() => {
          const m = [...document.querySelectorAll('[aria-modal="true"]')].pop();
          return m ? [...m.querySelectorAll('div')].filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX !== 'visible').length : -1;
        });
        verifier(`${W} × ${H}, la confirmation, ${quoi} : ses deux boutons à l’écran sans défiler (${oui && Math.round(oui.height)} et ${non && Math.round(non.height)} points), rien ne déborde`,
          !!oui && !!non && oui.height >= TOUCHE - 0.5 && non.height >= TOUCHE - 0.5 && oui.y >= 0 && non.y > oui.y && non.y + non.height <= H && deborde === 0,
          JSON.stringify({ oui, non, deborde }));
        if (k === 0) await capture(`2c5b-confirmation-${W}`);
        /* Les trois sorties, une par forme : « Annuler », la croix, le voile. */
        if (k === 0) await toucher(boutonDeLaFeuille('Annuler'));
        else if (k === 1) await toucher(croixDeLaFeuille());
        else await toucherLeVoile();
        exiger(await attendreModales(0), `la feuille se ferme (${['« Annuler »', 'la croix', 'le voile'][k]})`);
        k += 1;
      }
      etape = `${W} × ${H}, un devis noté accepté`;
      await allerAMesDevis({ caseVoulue: null });
      await ouvrirLaFicheDepuisMesDevis(N_ACCEPTES_4A[0]);
      let t = await texteLu();
      verifier(`${W} × ${H}, noté accepté : « ${T5B.pasDeVersion} », aucun bouton`, t.includes(T5B.pasDeVersion)
        && (await page.getByRole('button', { name: /nouvelle version/ }).count()) === 0);
      etape = `${W} × ${H}, un devis « à modifier » qui a sa version en brouillon`;
      await allerAMesDevis({ caseVoulue: null });
      await ouvrirLaFicheDepuisMesDevis(N_A_MODIFIER_5B);
      t = await texteLu();
      const bo = await boite5b(bouton(T5B.ouvrir));
      const ch = await boite5b(bouton('Changer la réponse notée'));
      const li = await boite5b(page.getByText(T5B.enCours, { exact: true }).first());
      verifier(`${W} × ${H}, « à modifier » avec une version : « ${T5B.enCours} » sur UNE ligne (${li && Math.round(li.height)} points), et « Ouvrir la nouvelle version » (${bo && Math.round(bo.height)}) `
        + 'AVANT « Changer la réponse notée » ; pas de numéro, pas de « Faire »',
      !!li && li.height <= 24 && !!bo && bo.height >= TOUCHE - 0.5 && !!ch && bo.y < ch.y && !/, validée le/.test(t)
        && (await page.getByRole('button', { name: T5B.faire, exact: true }).count()) === 0, JSON.stringify({ li, bo, ch }));
      await capture(`2c5b-fiche-ancien-${W}`);
      etape = `${W} × ${H}, la paire validée`;
      await allerAMesDevis({ caseVoulue: null });
      await ouvrirLaFicheDepuisMesDevis(N_ANCIENNE_5B);
      t = await texteLu();
      const NUM5 = `${N_VERSION_5B}, validée le ${jourValide5b(DEVIS_DEMO_IDS.versionValidee)}.`;
      verifier(`${W} × ${H}, l’ancien d’une version validée : « ${T5B.plusRecente} », « ${NUM5} », « Ouvrir la nouvelle version »`,
        t.includes(T5B.plusRecente) && t.includes(NUM5) && (await bouton(T5B.ouvrir).count()) === 1, t.slice(0, 500));
      /* D'UNE FICHE À L'AUTRE, sans passer par « Mes devis » : la clé. Un
         échec posé sur l'ancienne ne reste pas sur la neuve. */
      await page.evaluate(() => globalThis.__opusSuppressionDemo('document'));
      await toucher(bouton('Supprimer ce devis'));
      await attendreModales(1);
      await attendre(300);
      await toucher(boutonDeLaFeuille('Supprimer définitivement'));
      const vuEchec = await jusqua(async () => (await texteLu()).includes(ECHEC_DOCUMENT_4A), 8000);
      await page.evaluate(() => globalThis.__opusSuppressionDemo(null));
      await toucher(bouton(T5B.ouvrir));
      const passe = await jusqua(async () => surLaFiche5b(N_VERSION_5B), 8000);
      await attendre(700);
      t = await texteLu();
      const suiteAu = `Fait suite au n° ${N_ANCIENNE_5B} du ${jourValide5b(DEVIS_DEMO_IDS.versionAncienne)}.`;
      verifier(`${W} × ${H}, « Ouvrir la nouvelle version » d’une version VALIDÉE ouvre SA fiche (jamais la saisie) : « ${suiteAu} », et l’échec de `
        + 'l’ancienne n’y est plus',
      !!vuEchec && !!passe && t.includes(suiteAu) && !t.includes(BANDEAU) && !t.includes(ECHEC_DOCUMENT_4A) && !(await surLaFiche5b(N_ANCIENNE_5B)), t.slice(0, 500));
      const b1 = await boite5b(bouton(T5B.faire));
      const b2 = await boite5b(bouton('Changer la réponse notée'));
      verifier(`${W} × ${H}, sa version notée « à modifier », sans version à elle : « Faire une nouvelle version » vient AVANT « Changer la réponse notée »`,
        !!b1 && !!b2 && b1.y < b2.y, JSON.stringify({ b1, b2 }));
      await jugerCibles(`la fiche d’une version validée, à ${W} × ${H}`);
      await toucher(parLibelle('Revenir en arrière'));
      await jusqua(async () => (await page.getByText('Nouveau devis', { exact: true }).count()) > 0, 8000);
    }
    const apres = await enBase5b();
    verifier('rien n’a été écrit : aucun appel de la version, les mêmes devis en base', (await appels5b()).length === 0
      && JSON.stringify(apres) === JSON.stringify(avant), `${apres.length} devis`);
  } catch (e) {
    throw new Error(`${etape} : ${e && e.message}`);
  } finally {
    await page.evaluate(() => { if (globalThis.__opusSuppressionDemo) globalThis.__opusSuppressionDemo(null); }).catch(() => {});
    await page.setViewportSize(tailleAvant).catch(() => {});
    await attendre(300);
  }
});

await section('2c-5b : préparer la nouvelle version — l’attente (la croix et le voile inertes), le brouillon et ses phrases, qui se taisent une à une ; une coupure, puis « Réessayer » avec le MÊME identifiant ; une réponse PERDUE, puis reprise : une seule version ; la fiche quittée : rien ne s’ouvre, un bandeau', async () => {
  const tailleAvant = page.viewportSize();
  let etape = 'la démonstration neuve';
  const ouvrirLaConfirmation = async () => {
    await toucher(bouton(T5B.faire));
    await attendreModales(1);
    await attendre(350);
  };
  try {
    await page.setViewportSize({ width: 320, height: 568 });
    await demonstrationNeuve5b();
    exiger(await poserAppel5b('coupure'), 'l’appel de la version se remplace');
    await oublierAnnonces();
    const avant = await brouillonsEnBase5b();

    etape = 'une coupure';
    await allerAMesDevis({ caseVoulue: null });
    await ouvrirLaFicheDepuisMesDevis(N_FIN_PROCHE_4A);
    await ouvrirLaConfirmation();
    await toucher(boutonDeLaFeuille(T5B.oui));
    const vuC = await jusqua(async () => (await texteLu()).includes(T5B.coupure), 8000);
    const c1 = await appels5b();
    const pC = await boite5b(page.getByText(T5B.coupure, { exact: true }).first());
    const bC = await boite5b(bouton('Réessayer'));
    verifier(`une coupure : deux appels avec le MÊME identifiant (${c1.map((x) => String(x[1]).slice(0, 8)).join(', ')}), la feuille refermée, « ${T5B.coupure} » au-dessus de « Réessayer », `
      + 'annoncée ; « Faire une nouvelle version » s’efface, rien en base',
    !!vuC && c1.length === 2 && c1[0][0] === DEVIS_DEMO_IDS.finProche && !!c1[0][1] && c1[0][1] === c1[1][1] && (await modales()) === 0
      && !!pC && !!bC && pC.y + pC.height <= bC.y + 0.5 && bC.height >= TOUCHE - 0.5
      && (await annonces()).includes(T5B.coupure) && (await bouton(T5B.faire).count()) === 0 && (await brouillonsEnBase5b()) === avant,
    JSON.stringify({ c1, pC, bC, annonces: await annonces() }));
    await capture('2c5b-coupure-320');

    etape = '« Réessayer », l’attente';
    /* La liste des appels repart de zéro à chaque mode posé : on garde
       l'identifiant de la coupure. */
    const garde = c1[0] && c1[0][1];
    await poserAppel5b('tenir');
    await oublierAnnonces();
    await toucher(bouton('Réessayer'));
    await attendreModales(1);
    await attendre(300);
    const attente = await page.evaluate((nom) => {
      const m = [...document.querySelectorAll('[aria-modal="true"]')].pop();
      const b = m ? [...m.querySelectorAll('button')].find((x) => (x.innerText || '').trim() === nom) : null;
      return b ? { ferme: b.disabled || b.getAttribute('aria-disabled') === 'true' } : null;
    }, T5B.attente);
    await toucher(croixDeLaFeuille());
    const apresCroix = await modales();
    await toucherLeVoile();
    const apresVoile = await modales();
    verifier(`« Réessayer » rouvre la feuille sur « ${T5B.attente} », le bouton fermé, annoncé ; la croix puis le voile ne ferment RIEN pendant l’appel`,
      !!attente && attente.ferme && apresCroix === 1 && apresVoile === 1 && (await annonces()).includes(T5B.attente), JSON.stringify({ attente, apresCroix, apresVoile }));
    await capture('2c5b-attente-320');
    await lacher5b();
    const ouvert = await jusqua(async () => (await dansLaSaisie()) && (await modales()) === 0, 10000);
    await attendre(900);
    const c2 = await appels5b();
    let t = await texteLu();
    verifier('la version préparée OUVRE son brouillon : le même identifiant encore, un brouillon de plus en base, le total de l’ancien (171,60 €)',
      !!ouvert && c2.length === 1 && c2[0][1] === garde && (await brouillonsEnBase5b()) === avant + 1 && t.includes('171,60 €')
      && (await enBase5b()).some((d) => d.id === garde && d.statut === 'brouillon'), JSON.stringify({ c2, garde }));

    etape = 'les phrases du brouillon';
    const ordre = [de5b(DEVIS_DEMO_IDS.finProche), T5B.signature, T5B.urgence];
    const places = ordre.map((p) => t.indexOf(p));
    const pDe = await boite5b(page.getByText(ordre[0], { exact: true }).first());
    const pRemise = await boite5b(page.locator('[aria-label^="Pour le remettre"], [aria-label^="Liste de ce qu’il manque"]').first());
    const large = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    verifier(`le haut du brouillon, dans l’ordre : « ${ordre[0]} », le paiement à la signature, la réparation urgente — rien du bâtiment neuf (l’ancien n’avait pas de réponse) — au-dessus `
      + 'de « Pour le remettre », sans déborder à 320',
    places.every((x) => x >= 0) && places[0] < places[1] && places[1] < places[2] && !t.includes(T5B.neuf) && large
      && !!pDe && !!pRemise && pDe.y < pRemise.y, JSON.stringify({ places, pDe, pRemise }));
    await capture('2c5b-brouillon-320');
    await page.setViewportSize({ width: 393, height: 852 });
    await attendre(500);
    await capture('2c5b-brouillon-393');
    /* Une réponse donnée fait taire SA phrase, et elle seule. */
    await toucher(rangee('Remplacement de quatre mètres de gouttière en zinc'));
    await parLibelle(RETOUR_CARTE).waitFor({ timeout: 6000 });
    await toucher(page.getByRole('switch', { name: /^Réparation urgente/ }).first());
    await fermerCarte();
    await attendre(700);
    t = await texteLu();
    verifier('la ligne marquée « réparation urgente » de nouveau : SA phrase se tait, celle de la signature reste',
      !t.includes(T5B.urgence) && t.includes(T5B.signature) && t.includes(ordre[0]), t.slice(0, 600));
    await toucher(page.getByRole('button', { name: /^Conditions : / }).first());
    await bouton('À la signature').waitFor({ timeout: 6000 });
    await toucher(bouton('À la signature'));
    await toucher(parLibelle(RETOUR_CONDITIONS_DEVIS));
    await attendre(700);
    t = await texteLu();
    verifier('« À la signature » choisi de nouveau : il ne reste que la première phrase', t.includes(ordre[0]) && !t.includes(T5B.signature) && !t.includes(T5B.urgence),
      t.slice(0, 600));
    await attendre(1200);
    await allerAMesDevis();
    await attendre(500);
    const cartes = (await cartesDeMesDevis()).filter((c) => net(c.libelle).includes(`Fait suite à ${N_FIN_PROCHE_4A}`));
    const mention = await page.evaluate((m) => {
      const e = [...document.querySelectorAll('div[dir="auto"]')].find((x) => x.innerText.trim() === m);
      return e ? { large: e.scrollWidth <= e.clientWidth, haut: Math.round(e.getBoundingClientRect().height) } : null;
    }, `Fait suite à ${N_FIN_PROCHE_4A}`);
    verifier(`« Mes devis » → « Brouillons » : la carte dit « Fait suite à ${N_FIN_PROCHE_4A} », VoiceOver aussi, sans être coupée`,
      cartes.length === 1 && /^Ouvrir le brouillon Réparation d’une gouttière, M\. Rossi, /.test(net(cartes[0].libelle)) && !!mention && mention.large && mention.haut <= 24,
      JSON.stringify({ cartes: cartes.map((c) => net(c.libelle)), mention }));
    await capture('2c5b-mes-devis-393');

    etape = 'une réponse PERDUE';
    await poserAppel5b('perdue');
    await allerAMesDevis({ caseVoulue: null });
    await ouvrirLaFicheDepuisMesDevis(N_VALIDE_4A);
    await ouvrirLaConfirmation();
    await toucher(boutonDeLaFeuille(T5B.oui));
    const vuO = await jusqua(async () => (await bouton(T5B.ouvrir).count()) === 1 && (await modales()) === 0, 10000);
    await attendre(400);
    t = await texteLu();
    const enB = await enBase5b();
    verifier(`une réponse PERDUE en route (deux fois) : la fiche relue porte « ${T5B.enCours} » et « Ouvrir la nouvelle version » — plus « Opus ne sait pas… », qui n’est plus vrai — ; UNE seule version en base`,
      !!vuO && t.includes(T5B.enCours) && !t.includes(T5B.coupure) && (await bouton('Réessayer').count()) === 0
      && enB.filter((d) => d.statut === 'brouillon' && d.objet === 'Remplacement du ballon d’eau chaude').length === 1 && (await brouillonsEnBase5b()) === avant + 2,
      t.slice(0, 500));
    await poserAppel5b(null);
    await toucher(bouton(T5B.ouvrir));
    const reprise = await jusqua(async () => dansLaSaisie(), 8000);
    await attendre(800);
    t = await texteLu();
    verifier(`« Ouvrir la nouvelle version » ouvre le brouillon perdu : « ${de5b(DEVIS_DEMO_IDS.valide)} », sans aucun appel de plus`,
      !!reprise && t.includes(de5b(DEVIS_DEMO_IDS.valide)) && t.includes('1 210,00 €') && (await appels5b()).length === 0, t.slice(0, 500));

    etape = 'un refus définitif';
    await poserAppel5b('refus');
    await allerAMesDevis({ caseVoulue: null });
    await ouvrirLaFicheDepuisMesDevis(N_A_RANGER_4A);
    await ouvrirLaConfirmation();
    await toucher(boutonDeLaFeuille(T5B.oui));
    const vuD = await jusqua(async () => (await texteLu()).includes(T5B.lienAutre), 8000);
    const cR = await appels5b();
    verifier('un refus DÉFINITIF dont la suite est un nouveau devis : UN appel, sa phrase, « Nouveau devis » — ni « Réessayer », ni « Faire une nouvelle version »',
      !!vuD && cR.length === 1 && (await modales()) === 0 && (await bouton('Nouveau devis').count()) === 1 && (await bouton('Réessayer').count()) === 0
      && (await bouton(T5B.faire).count()) === 0 && (await brouillonsEnBase5b()) === avant + 2, JSON.stringify(cR));
    await poserAppel5b(null);
    await toucher(bouton('Nouveau devis'));
    const neuf5b = await jusqua(async () => dansLaSaisie(), 8000);
    await attendre(600);
    t = await texteLu();
    verifier('…« Nouveau devis » ouvre un devis VIDE, qui ne dit venir d’aucun autre', !!neuf5b && !/Nouvelle version du devis/.test(t) && (await appels5b()).length === 0
      && (await brouillonsEnBase5b()) === avant + 2, t.slice(0, 300));

    etape = 'la fiche quittée pendant l’appel';
    /* Sous une `Modal`, la barre du bas ne se touche pas : on l'actionne par
       le DOM — ce que ferait un retour système. Rien ne doit s'ouvrir. */
    await allerAMesDevis({ caseVoulue: null });
    await ouvrirLaFicheDepuisMesDevis(N_DU_JOUR_4A);
    await poserAppel5b('tenir');
    await ouvrirLaConfirmation();
    await toucher(boutonDeLaFeuille(T5B.oui));
    await jusqua(async () => (await appels5b()).length === 1, 4000);
    await page.evaluate(() => { [...document.querySelectorAll('[role="tab"]')].find((e) => /^Accueil/.test(e.getAttribute('aria-label') || '')).click(); });
    await attendre(700);
    await oublierAnnonces();
    await lacher5b();
    const vuB = await jusqua(async () => (await texte()).includes(T5B.prete), 8000, 100);
    const vert = await page.locator('[aria-label^="Confirmation : "]').count();
    await attendre(900);
    verifier(`la fiche QUITTÉE pendant l’appel : « ${T5B.prete} » en bandeau de confirmation, et RIEN ne s’ouvre (ni saisie, ni fiche) ; le brouillon est en base`,
      !!vuB && vert >= 1 && !(await dansLaSaisie()) && !(await surLaFiche5b(N_DU_JOUR_4A)) && (await brouillonsEnBase5b()) === avant + 3);
    await poserAppel5b(null);
  } catch (e) {
    throw new Error(`${etape} : ${e && e.message}`);
  } finally {
    await lacher5b().catch(() => {});
    await poserAppel5b(null).catch(() => {});
    await page.setViewportSize(tailleAvant).catch(() => {});
    await attendre(300);
  }
});

await section('2c-5b : la version VALIDÉE dans la séance où elle naît — refusée tant que l’ancien est noté accepté, puis numérotée ; les deux fiches, qui se nomment l’une l’autre ; la suppression de l’une et de l’autre ; aucune erreur de page', async () => {
  const tailleAvant = page.viewportSize();
  const erreursAvant = erreursPage.length;
  let etape = 'la démonstration neuve';
  const ANCIEN = N_FIN_PROCHE_4A;
  const versLAncien = async () => {
    await sansBandeau4b();
    await allerAMesDevis({ caseVoulue: null });
    await ouvrirLaFicheDepuisMesDevis(ANCIEN);
  };
  const faireLaVersion = async () => {
    await toucher(bouton(T5B.faire));
    await attendreModales(1);
    await attendre(350);
    await toucher(boutonDeLaFeuille(T5B.oui));
    exiger(await jusqua(async () => (await dansLaSaisie()) && (await modales()) === 0, 10000), 'la version s’ouvre dans la saisie');
    await attendre(900);
  };
  const fermerLApercu = async () => {
    await toucher(page.getByRole('button', { name: 'Revenir au devis', exact: true }).first());
    await attendre(900);
  };
  try {
    await page.setViewportSize({ width: 393, height: 852 });
    await demonstrationNeuve5b();
    const JOUR_ANCIEN = jourValide5b(DEVIS_DEMO_IDS.finProche);
    exiger(await poserAppel5b(null), 'les appels de la version se relèvent');
    const avant = await enBase5b();
    const nbBrouillons = avant.filter((d) => d.statut === 'brouillon').length;

    etape = 'la version, et « Mon entreprise » complétée par l’écran';
    await versLAncien();
    await faireLaVersion();
    const idVersion = (await appels5b())[0][1];
    await completerLEntreprise4b();
    verifier('la version est complète : « ce devis — aucun point · votre entreprise — aucun point »',
      !!await jusqua(async () => (await libelleLigne()) === 'Pour le remettre : ce devis — aucun point · votre entreprise — aucun point. Ouvrir la liste', DELAI_ECRITURE + 4000),
      await libelleLigne());

    etape = 'l’ancien noté accepté';
    await versLAncien();
    await toucher(bouton('Noter la réponse de votre client'));
    await toucher(page.getByRole('radio', { name: 'Accepté', exact: true }).first());
    await attendre(300);
    const pAcc = await boite5b(page.getByText(T5B.accepte, { exact: true }).first());
    const rQuand = await boite5b(page.getByRole('radio', { name: 'Aujourd’hui', exact: true }).first());
    verifier(`« Accepté » sur un devis qui a une version en préparation : « ${T5B.accepte} », lue avant de dire quand`, !!pAcc && !!rQuand && pAcc.y < rQuand.y,
      JSON.stringify({ pAcc, rQuand }));
    await capture('2c5b-accepte-avec-version-393');
    await toucher(page.getByRole('radio', { name: 'Aujourd’hui', exact: true }).first());
    await toucher(page.getByRole('radio', { name: 'Par écrit (e-mail, SMS…)', exact: true }).first());
    await toucher(page.getByRole('button', { name: 'Enregistrer', exact: true }).first());
    await bouton('Changer la réponse notée').waitFor({ timeout: 8000 });
    await attendre(500);
    let t = await texteLu();
    verifier('noté accepté, il garde « Ouvrir la nouvelle version » (elle existe) — jamais « pour des travaux en plus, faites un nouveau devis »',
      (await bouton(T5B.ouvrir).count()) === 1 && !t.includes(T5B.pasDeVersion) && /Vous l’avez noté accepté le/.test(t), t.slice(0, 500));
    await toucher(bouton(T5B.ouvrir));
    exiger(await jusqua(async () => dansLaSaisie(), 8000), 'la version s’ouvre');
    await attendre(900);
    t = await texteLu();
    verifier(`le brouillon le dit : « ${T5B.bloquee(ANCIEN)} »`, t.includes(T5B.bloquee(ANCIEN)), t.slice(0, 600));

    etape = 'la validation refusée';
    await ouvrirLApercu4b();
    await jusqua(async () => (await boutonValider4b().count()) === 1, 8000);
    await confirmerLaValidation4b();
    const bandeauR = await jusqua(async () => (await page.locator('[aria-label^="Erreur : "]').evaluateAll((es) => es.map((e) => e.getAttribute('aria-label'))))
      .some((l) => net(l).includes(T5B.refusBase(ANCIEN))), 10000, 100);
    const vuR = await jusqua(async () => (await texteLu()).includes(T4B.nonValide), 8000);
    await sansBandeau4b();
    await toucher(page.getByRole('button', { name: /^Ce que montre cet aperçu/ }).first());
    await attendre(600);
    const detailR = (await texteLu()).includes(T5B.refusBase(ANCIEN));
    verifier(`la validation est REFUSÉE par la base : « ${T5B.refusBase(ANCIEN).slice(0, 110)}… » en bandeau, puis dans « Ce que montre cet aperçu » ; ni « Valider et numéroter », ni « Refaire l’aperçu », ni « Réessayer » ; la version reste un brouillon`,
      !!bandeauR && !!vuR && detailR && (await boutonValider4b().count()) === 0 && (await bouton(T4B.refaire).count()) === 0 && (await bouton('Réessayer').count()) === 0
      && (await enBase5b()).some((d) => d.id === idVersion && d.statut === 'brouillon'), `bandeau ${bandeauR}, zone ${vuR}, détail ${detailR}`);
    await capture('2c5b-validation-refusee-393');
    await fermerLApercu();

    etape = 'la réponse retirée, la version validée';
    await versLAncien();
    await toucher(bouton('Changer la réponse notée'));
    await toucher(bouton('Retirer la réponse notée'));
    await attendre(300);
    await toucher(page.getByRole('button', { name: 'Retirer la réponse', exact: true }).first());
    await bouton('Noter la réponse de votre client').waitFor({ timeout: 8000 });
    await attendre(500);
    await toucher(bouton(T5B.ouvrir));
    exiger(await jusqua(async () => dansLaSaisie(), 8000), 'la version s’ouvre de nouveau');
    await attendre(900);
    verifier('la phrase « est noté accepté » a disparu du brouillon', !(await texteLu()).includes(T5B.bloquee(ANCIEN)));
    await ouvrirLApercu4b();
    await jusqua(async () => (await boutonValider4b().count()) === 1, 8000);
    const page5b = await page.locator('iframe').first().evaluate((f) => f.contentDocument ? f.contentDocument.body.innerText : (f.getAttribute('srcdoc') || '')).catch(() => '');
    const srcPage = await page.locator('iframe').first().getAttribute('srcdoc').catch(() => null);
    verifier('sa page ne nomme pas l’ancien (elle ne le fera qu’en 2c-5c)', !!(srcPage || page5b) && !(srcPage || page5b).includes(ANCIEN) && !/fait suite/i.test(srcPage || page5b));
    const erreursAvantLaChaine = erreursPage.length;
    await confirmerLaValidation4b();
    const PHRASE = `Devis validé : ${N_SUIVANT_4A}. Son document se fabrique sur iPhone`;
    const fin = await jusqua(async () => (await texte()).includes(PHRASE), 15000, 100);
    const nouvelles = erreursPage.slice(erreursAvantLaChaine).filter((e) => !/play\(\)|Failed to load resource/.test(e));
    verifier(`la version VALIDÉE dans la séance où elle naît : « ${PHRASE}… », le numéro qui SUIT (le refus n’en a pas pris), aucune erreur de page`,
      !!fin && nouvelles.length === 0, nouvelles.slice(0, 3).join(' | ') || (await texte()).slice(0, 400));
    await jusqua(async () => surLaFiche5b(N_SUIVANT_4A), 8000);
    await jusqua(async () => (await texteLu()).includes('Fait suite au n°'), 6000);
    t = await texteLu();
    verifier(`sa FICHE : « Document à ranger », « Fait suite au n° ${ANCIEN} du ${JOUR_ANCIEN}. »`,
      t.includes(`DEVIS ${N_SUIVANT_4A}`) && t.includes('Document à ranger') && t.includes(`Fait suite au n° ${ANCIEN} du ${JOUR_ANCIEN}.`), t.slice(0, 600));
    await capture('2c5b-fiche-version-393');

    etape = 'l’ancien, une fois la version validée';
    await versLAncien();
    t = await texteLu();
    const NUM = `${N_SUIVANT_4A}, validée le ${jourDeParis4b().date}.`;
    verifier(`l’ancien : toujours validé, au même total ; « ${T5B.plusRecente} », « ${NUM} », « Ouvrir la nouvelle version »`,
      t.includes(`DEVIS ${ANCIEN}`) && t.includes('171,60 €') && t.includes(T5B.plusRecente) && t.includes(NUM) && (await bouton(T5B.ouvrir).count()) === 1, t.slice(0, 700));
    await toucher(bouton(T5B.ouvrir));
    verifier('« Ouvrir la nouvelle version » mène à la fiche de la version, jamais à la saisie',
      !!await jusqua(async () => surLaFiche5b(N_SUIVANT_4A), 8000) && !(await dansLaSaisie()));

    etape = 'la version supprimée';
    await toucher(bouton('Supprimer ce devis'));
    await attendreModales(1);
    await attendre(300);
    await toucher(boutonDeLaFeuille('Supprimer définitivement'));
    exiger(await jusqua(async () => (await texte()).includes(`Devis ${N_SUIVANT_4A} supprimé.`), 8000), 'la version est supprimée');
    await versLAncien();
    t = await texteLu();
    verifier('la version supprimée, l’ancien propose de nouveau « Faire une nouvelle version », et sa carte ne dit plus rien d’elle',
      (await bouton(T5B.faire).count()) === 1 && (await bouton(T5B.ouvrir).count()) === 0 && !t.includes(T5B.plusRecente) && !t.includes(T5B.enCours), t.slice(0, 500));

    etape = 'une seconde version, supprimée en brouillon';
    await faireLaVersion();
    const appels = await appels5b();
    const second = appels[appels.length - 1][1];
    await toucher(bouton('Supprimer ce brouillon'));
    await attendre(400);
    t = await texteLu();
    const DEFINITIF = `Définitif : ce brouillon et toutes ses lignes partent. Le devis n° ${ANCIEN} ne change pas.`;
    verifier(`une seconde version, un identifiant NEUF ; « Supprimer ce brouillon » dit : « ${DEFINITIF} »`,
      second !== idVersion && t.includes(DEFINITIF) && !t.includes('Rien n’avait été envoyé au client'), t.slice(-500));
    await toucher(bouton('Confirmer la suppression de ce brouillon'));
    exiger(await jusqua(async () => !(await dansLaSaisie()), 8000), 'le brouillon est supprimé');
    await versLAncien();
    verifier('l’ancien propose de nouveau « Faire une nouvelle version »', (await bouton(T5B.faire).count()) === 1
      && (await brouillonsEnBase5b()) === nbBrouillons);

    etape = 'l’ancien supprimé, sa version en brouillon';
    await faireLaVersion();
    await versLAncien();
    await toucher(bouton('Supprimer ce devis'));
    await attendreModales(1);
    await attendre(300);
    await toucher(boutonDeLaFeuille('Supprimer définitivement'));
    exiger(await jusqua(async () => (await texte()).includes(`Devis ${ANCIEN} supprimé.`), 8000), 'l’ancien est supprimé');
    await sansBandeau4b();
    await allerAMesDevis();
    await attendre(500);
    await toucher(page.locator('button[aria-label^="Ouvrir le brouillon Réparation d’une gouttière"]').first());
    exiger(await jusqua(async () => dansLaSaisie(), 8000), 'le brouillon s’ouvre');
    await attendre(900);
    t = await texteLu();
    const SUPPRIME = `Nouvelle version du devis n° ${ANCIEN} du ${JOUR_ANCIEN} (supprimé d’Opus).`;
    verifier(`l’ancien supprimé : le brouillon reste, et dit « ${SUPPRIME} », rien de plus`,
      t.includes(SUPPRIME) && !t.includes(T5B.signature) && !t.includes(T5B.urgence), t.slice(0, 600));
    await toucher(bouton('Supprimer ce brouillon'));
    await attendre(400);
    t = await texteLu();
    verifier('…et sa suppression ne promet plus rien de l’ancien', t.includes('Définitif : ce brouillon et toutes ses lignes partent.') && !t.includes('ne change pas'), t.slice(-400));
    await toucher(bouton('Confirmer la suppression de ce brouillon'));
    await jusqua(async () => !(await dansLaSaisie()), 8000);
    await attendre(600);
    const delaSection = erreursPage.slice(erreursAvant).filter((e) => !/play\(\)|Failed to load resource/.test(e));
    verifier('toute la section : aucune erreur de page ni de console', delaSection.length === 0, delaSection.slice(0, 3).join(' | '));
  } catch (e) {
    throw new Error(`${etape} : ${e && e.message}`);
  } finally {
    await page.setViewportSize(tailleAvant).catch(() => {});
    await attendre(300);
  }
});

await section('2c-5b : après la relecture du 30/12 — la lecture de ce qui n’a pas été repris, RATÉE, se dit et se relance (« Réessayer ») ; l’ancien noté accepté et sa version validée : deux offres du même travail, dites sur la fiche et dans le mode de la réponse, des deux côtés (à 320 × 568 et 393 × 852)', async () => {
  const tailleAvant = page.viewportSize();
  let etape = 'la démonstration neuve';
  const REESSAYER = 'Réessayer de lire ce qui n’a pas été repris';
  const N_FAITE = N_FIN_PROCHE_4A;
  const revenirALaVersion = async () => {
    await allerAMesDevis({ caseVoulue: null });
    await ouvrirLaFicheDepuisMesDevis(N_FAITE);
    await toucher(bouton(T5B.ouvrir));
    exiger(await jusqua(async () => dansLaSaisie(), 8000), 'la version s’ouvre dans la saisie');
    await attendre(900);
  };
  try {
    await page.setViewportSize({ width: 320, height: 568 });
    await demonstrationNeuve5b();
    exiger(await poserAppel5b(null), 'l’appel de la version se relève');

    etape = 'la version faite, sa lecture ratée';
    await allerAMesDevis({ caseVoulue: null });
    await ouvrirLaFicheDepuisMesDevis(N_FAITE);
    await toucher(bouton(T5B.faire));
    await attendreModales(1);
    await attendre(350);
    await oublierAnnonces();
    exiger(await poserLecture5b('ratee'), 'la lecture du rangement se remplace (l’export d’`api.js`)');
    await toucher(boutonDeLaFeuille(T5B.oui));
    exiger(await jusqua(async () => (await dansLaSaisie()) && (await modales()) === 0, 10000), 'la version s’ouvre dans la saisie');
    const RATEE = T5B.nonVerifiee(N_FAITE);
    const vuRatee = await jusqua(async () => (await texteLu()).includes(RATEE), 8000);
    await attendre(500);
    for (const [W, H] of TAILLES_5B) {
      await page.setViewportSize({ width: W, height: H });
      await attendre(500);
      const t = await texteLu();
      const pR = await boite5b(page.getByText(RATEE, { exact: true }).first());
      const bR = await boite5b(page.getByRole('button', { name: REESSAYER, exact: true }).first());
      const rem = await boite5b(page.locator('[aria-label^="Pour le remettre"], [aria-label^="Liste de ce qu’il manque"]').first());
      verifier(`${W} × ${H}, la lecture RATÉE se dit : « ${RATEE} », au-dessus de « Réessayer » (${bR && Math.round(bR.height)} points), lui-même au-dessus de « Pour le remettre » ; aucune des trois phrases ne `
        + 'fait croire que tout est repris', !!vuRatee && t.includes(de5b(DEVIS_DEMO_IDS.finProche)) && !t.includes(T5B.signature) && !t.includes(T5B.urgence)
        && !!pR && !!bR && !!rem && pR.y + pR.height <= bR.y + 0.5 && bR.height >= TOUCHE - 0.5 && bR.width >= TOUCHE - 0.5 && bR.y + bR.height <= rem.y + 0.5
        && bR.x >= 0 && bR.x + bR.width <= W && await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), JSON.stringify({ pR, bR, rem }));
      await capture(`2c5b-lecture-ratee-${W}`);
    }
    verifier('…et VoiceOver l’entend à l’ouverture', (await annonces()).some((a) => a.includes(RATEE)), JSON.stringify(await annonces()));

    etape = '« Réessayer »';
    await poserLecture5b('tenir');
    await oublierAnnonces();
    await toucher(page.getByRole('button', { name: REESSAYER, exact: true }).first());
    await attendre(300);
    const enRoute = await page.getByRole('button', { name: REESSAYER, exact: true }).first().evaluate((e) => e.disabled || e.getAttribute('aria-disabled') === 'true').catch(() => null);
    const pendant = (await texteLu()).includes(RATEE);
    await page.evaluate(() => window.__lecture5b.lacher());
    const relue = await jusqua(async () => (await texteLu()).includes(T5B.signature), 8000);
    await attendre(300);
    const t2 = await texteLu();
    const dits = await annonces();
    verifier('« Réessayer » : la phrase reste et le bouton attend pendant la relecture ; réussie, le bouton et la phrase s’en vont, ce qui n’a pas été repris paraît, annoncé ; UNE lecture',
      enRoute === true && pendant && !!relue && !t2.includes(RATEE) && t2.includes(T5B.urgence) && (await page.getByRole('button', { name: REESSAYER, exact: true }).count()) === 0
      && dits.some((a) => a.includes(T5B.signature) && a.includes(T5B.urgence)) && (await page.evaluate(() => window.__lecture5b.appels)) === 1, JSON.stringify({ enRoute, pendant, dits }));
    await poserLecture5b(null);
    await revenirALaVersion();
    verifier('rouverte, la lecture réussie ne montre aucun « Réessayer »', (await page.getByRole('button', { name: REESSAYER, exact: true }).count()) === 0
      && (await texteLu()).includes(T5B.signature));

    etape = 'l’ancien noté accepté, sa version validée';
    await page.setViewportSize({ width: 320, height: 568 });
    await attendre(400);
    await allerAMesDevis({ caseVoulue: null });
    await ouvrirLaFicheDepuisMesDevis(N_ANCIENNE_5B);
    await toucher(bouton('Changer la réponse notée'));
    await toucher(page.getByRole('radio', { name: 'Accepté', exact: true }).first());
    await attendre(300);
    const VALIDEE = T5B.accepteValidee(N_VERSION_5B);
    const pV = await boite5b(page.getByText(VALIDEE, { exact: true }).first());
    const rQ = await boite5b(page.getByRole('radio', { name: 'Aujourd’hui', exact: true }).first());
    verifier(`« Accepté » sur un devis dont la version est VALIDÉE : « ${VALIDEE} », lue avant de dire quand — jamais « ${T5B.accepte.slice(0, 48)}… »`,
      !!pV && !!rQ && pV.y < rQ.y && !(await texteLu()).includes(T5B.accepte), JSON.stringify({ pV, rQ }));
    await capture('2c5b-accepte-version-validee-320');
    await toucher(page.getByRole('radio', { name: 'Aujourd’hui', exact: true }).first());
    await toucher(page.getByRole('radio', { name: 'Par écrit (e-mail, SMS…)', exact: true }).first());
    await toucher(page.getByRole('button', { name: 'Enregistrer', exact: true }).first());
    /* Sa validité est finie depuis un an : le mode le dit et demande de
       confirmer. */
    await toucher(bouton('Le noter accepté'));
    await bouton(T5B.ouvrir).waitFor({ timeout: 8000 });
    await attendre(500);
    await toucher(bouton(T5B.ouvrir));
    exiger(await jusqua(async () => surLaFiche5b(N_VERSION_5B), 8000), 'la fiche de la version s’ouvre');
    const ACCEPTE = T5B.ancienAccepte(N_ANCIENNE_5B);
    const vuA = await jusqua(async () => (await texteLu()).includes(ACCEPTE), 8000);
    for (const [W, H] of TAILLES_5B) {
      await page.setViewportSize({ width: W, height: H });
      await attendre(500);
      const t = await texteLu();
      const pA = await boite5b(page.getByText(ACCEPTE, { exact: true }).first());
      verifier(`${W} × ${H}, la fiche de la version : « ${ACCEPTE} » (${pA && Math.round(pA.height)} points, deux lignes au plus), à la place de « Fait suite au n°… »`,
        !!vuA && !!pA && pA.height <= 44 && pA.x >= 0 && pA.x + pA.width <= W && !t.includes('Fait suite au n°'), JSON.stringify({ pA }));
      await capture(`2c5b-fiche-ancien-accepte-${W}`);
    }
    await toucher(bouton('Changer la réponse notée'));
    await toucher(page.getByRole('radio', { name: 'Accepté', exact: true }).first());
    await attendre(300);
    verifier(`et sous « Accepté », pour la version : « ${ACCEPTE} »`, (await page.getByText(ACCEPTE, { exact: true }).count()) >= 1 && !(await texteLu()).includes(VALIDEE));
  } catch (e) {
    throw new Error(`${etape} : ${e && e.message}`);
  } finally {
    await poserLecture5b(null).catch(() => {});
    await poserAppel5b(null).catch(() => {});
    await page.setViewportSize(tailleAvant).catch(() => {});
    await attendre(300);
  }
});

await section('Pour le remettre passe au VERT quand rien ne manque — « Muret de clôture », l’entreprise complétée par l’écran : le filet, le titre, la coche, l’étiquette, la hauteur à 393 et 320 ; jamais de vert pendant un envoi, sur une ligne non enregistrée ni sur une lecture coupée (demande du 25/11/2026)', async () => {
  const tailleAvant = page.viewportSize();
  try {
    /* LES COULEURS ATTENDUES, face à `theme.js`. */
    verifier(`les couleurs attendues sont celles de theme.js (ok ${rgbDuTheme('ok')}, okTexte ${rgbDuTheme('okTexte')}, accentTexte `
      + `${ORANGE_DE_LECTURE}, accent2 ${rgbDuTheme('accent2')}) ; le glyphe « check » de Feather : ${GLYPHE_CHECK}`,
    rgbDuTheme('ok') === VERT_FILET && rgbDuTheme('okTexte') === VERT_TITRE && ORANGE_DE_LECTURE === ORANGE_FILET
      && rgbDuTheme('accent2') === BLEU_TITRE_BAS && Number.isInteger(GLYPHE_CHECK) && GLYPHE_CHECK !== GLYPHES_FEATHER['chevron-right']);

    /* UNE DÉMONSTRATION NEUVE (voir plus haut), sur le compte pro. */
    await page.setViewportSize({ width: 393, height: 852 });
    await page.goto(`http://localhost:${PORT}`, { waitUntil: 'domcontentloaded' });
    await jusqua(async () => (await page.getByText('JE SUIS UN PROFESSIONNEL').count()) > 0
      || (await page.getByRole('tab', { name: 'Profil' }).count()) > 0, 120000, 500);
    if (await page.getByText('JE SUIS UN PROFESSIONNEL').count()) {
      await toucher(page.getByText('JE SUIS UN PROFESSIONNEL').first());
      await attendre(3000);
    }
    if (await page.getByText('Plus tard').first().count()) { await toucher(page.getByText('Plus tard').first()); await attendre(800); }
    await toucher(page.getByRole('tab', { name: 'Profil' }));
    await attendre(900);
    if ((await parLibelle('Mes devis').count()) === 0) {
      await toucher(page.getByText('Se déconnecter', { exact: true }).first());
      await page.getByText('JE SUIS UN PROFESSIONNEL').first().waitFor({ timeout: 10000 });
      await toucher(page.getByText('JE SUIS UN PROFESSIONNEL').first());
      await attendre(3000);
      if (await page.getByText('Plus tard').first().count()) { await toucher(page.getByText('Plus tard').first()); await attendre(800); }
    }
    exiger(/MODE DÉMONSTRATION/.test(await texte()), 'la page rechargée est en démonstration, sur le compte pro');
    await ecouterLaListe(true);
    await poserLaSondeDuVert();
    await allerAMesDevis();
    await ouvrirLeDevis('Muret de clôture');

    /* a. AU DÉPART : le devis complet, l'entreprise non — orange. */
    const c0 = await compteDeLaLigne();
    exiger(c0.devis === 0 && c0.entreprise >= 1, `« Muret de clôture » : 0 point au devis, au moins 1 à l’entreprise (« ${c0.libelle} »)`);
    const s0 = await sondeDuVert();
    const jugerOrange = (s, ou) => {
      verifier(`${ou} — la ligne du haut : filet ${s.haut && s.haut.filet} ${s.haut && s.haut.filetLargeur} (orange de lecture), titre `
        + `${s.haut && s.haut.titre} (orange de lecture), aucune coche`,
      s.nb === 2 && !!s.haut && s.haut.filet === ORANGE_FILET && s.haut.filetLargeur === '3px' && s.haut.titre === ORANGE_FILET
        && !s.haut.coche && s.haut.nbGlyphes === 0, JSON.stringify(s.haut));
      verifier(`${ou} — la rangée du bas : titre ${s.bas && s.bas.titre} (bleu, C.accent2), aucune coche`,
        !!s.bas && s.bas.titre === BLEU_TITRE_BAS && !s.bas.coche && s.bas.nbGlyphes === 0, JSON.stringify(s.bas));
    };
    jugerOrange(s0, `au départ (« ${c0.libelle.slice(19, 80)} »)`);
    const h0 = await hauteursDuVert();
    noter(`hauteurs au départ, l’entreprise à ${c0.entreprise} points (haut / bas)`, JSON.stringify(h0));

    /* b. L'ENTREPRISE À 0 POINT, PAR L'ÉCRAN — d'abord quatre points sur
       cinq, par le bouton « Capital social » de la carte : « Mon
       entreprise » s'ouvre en édition sur cette section, et le reste se
       remplit dans la même édition, comme l'artisan le ferait. */
    await ouvrirLaListe();
    const boutons0 = await boutonsCompleter();
    exiger(boutons0.length === POINTS_DEMO.length && POINTS_DEMO.every((b) => boutons0.includes(b)),
      `la carte propose les cinq boutons attendus de l’entreprise de démonstration (${JSON.stringify(boutons0)})`);
    await toucher(bouton(POINTS_DEMO[0]));
    await parLibelle('Fermer « Mon entreprise »').waitFor({ timeout: 6000 });
    await bouton('Enregistrer mes informations de devis').waitFor({ timeout: 6000 });
    await attendre(600);
    await toucher(page.getByRole('radio', { name: 'Un montant', exact: true }));
    await toucher(parLibelle('Capital social, en euros'));
    await taper('1000');
    await toucher(parLibelle('Choisir mon médiateur dans la liste officielle'));
    await parLibelle('Chercher un médiateur dans la liste officielle').waitFor({ timeout: 6000 });
    const mediateur = page.getByRole('button', { name: /\. Site\s*:\s/ }).first();
    noter('le médiateur choisi dans la liste', net((await mediateur.getAttribute('aria-label')) || '').slice(0, 90));
    await toucher(mediateur);
    const adresse = page.getByPlaceholder(/^Telle qu.elle figure sur votre contrat/).first();
    await adresse.waitFor({ timeout: 6000 });
    await toucher(adresse);
    await taper('Adresse de démonstration du médiateur');
    await toucher(page.getByPlaceholder(/^Comment se déroulent vos travaux/).first());
    await taper('Texte de démonstration — vos modalités d’exécution.');
    await toucher(page.getByPlaceholder(/^Comment un client vous adresse une réclamation/).first());
    await taper('Texte de démonstration — vos réclamations.');
    await enregistrerMonEntreprise();
    const p1 = await jusqua(async () => ((await pointsDeLEntreprise()) === 1 ? 1 : null), DELAI_ECRITURE + 4000);
    const boutons1 = await boutonsCompleter();
    verifier(`la carte, relue à la fermeture de « Mon entreprise » : « Votre entreprise — 1 point », celui des frais de déplacement `
      + `(${JSON.stringify(boutons1)})`, p1 === 1 && boutons1.length === 1 && boutons1[0] === POINTS_DEMO[4], (await texteLu()).slice(0, 300));
    await fermerLaListe();

    /* a (suite) et d. UN SEUL POINT : toujours orange, aucune coche — et la
       hauteur de référence, à 393 puis à 320. */
    const c1 = await compteDeLaLigne();
    verifier(`la ligne du haut : « ${c1.libelle} »`, c1.devis === 0 && c1.entreprise === 1, c1.libelle);
    const s1 = await sondeDuVert();
    jugerOrange(s1, 'un point à l’entreprise');
    const h1 = await hauteursDuVert();
    noter('hauteurs, l’entreprise à 1 point (haut / bas)', JSON.stringify(h1));
    await captureAuDouble('vert-01-orange-haut', ligneHaut());
    await captureAuDouble('vert-02-orange-bas', page.locator('[aria-label^="Pour le remettre"]').last());

    /* b (fin). LE DERNIER POINT, par SON bouton : « Je ne facture pas de
       frais de déplacement » — l'interrupteur, le 0 d'un choix. */
    await ouvrirLaListe();
    await toucher(bouton(POINTS_DEMO[4]));
    await parLibelle('Fermer « Mon entreprise »').waitFor({ timeout: 6000 });
    await bouton('Enregistrer mes informations de devis').waitFor({ timeout: 6000 });
    await attendre(600);
    const frais = page.getByRole('switch', { name: /^Je ne facture pas de frais de déplacement/ }).first();
    await toucher(frais);
    verifier('« Je ne facture pas de frais de déplacement » est allumé', (await frais.getAttribute('aria-checked')) === 'true');
    await enregistrerMonEntreprise();
    const p0 = await jusqua(async () => ((await pointsDeLEntreprise()) === 0 ? 'zero' : null), DELAI_ECRITURE + 4000);
    verifier('la carte, relue : « Votre entreprise — aucun point », et plus aucun bouton « Compléter dans « Mon entreprise » »',
      p0 === 'zero' && (await boutonsCompleter()).length === 0, (await texteLu()).slice(0, 300));
    await fermerLaListe();

    /* c. LE VERT : la ligne du haut et la rangée du bas, à 0 / 0. */
    const vertVu = await jusqua(async () => (await libelleLigne()) === VERT_DIT, DELAI_ECRITURE + 4000);
    const s2 = await sondeDuVert();
    verifier(`l’étiquette parlée de la ligne du haut, EXACTE : « ${s2.haut && s2.haut.libelle} »`, !!vertVu && !!s2.haut && s2.haut.libelle === VERT_DIT);
    verifier(`…et celle de la rangée du bas, la MÊME : « ${s2.bas && s2.bas.libelle} »`, !!s2.bas && s2.bas.libelle === VERT_DIT);
    const jugerVert = (x, ou, avecFilet) => {
      const t = x && x.boiteTitre;
      const c = x && x.coche;
      if (avecFilet) {
        verifier(`${ou} : le filet ${x && x.filet}, ${x && x.filetLargeur} (vert ${VERT_FILET}, la même largeur que l’orange)`,
          !!x && x.filet === VERT_FILET && x.filetLargeur === '3px', JSON.stringify(x));
      }
      verifier(`${ou} : le titre ${x && x.titre} (vert ${VERT_TITRE})`, !!x && x.titre === VERT_TITRE, JSON.stringify(x));
      verifier(`${ou} : UNE coche — le glyphe « check » (${c && c.code}), ${c && c.couleur}, ${c && c.taille} comme le titre (${x && x.tailleTitre}) `
        + `— posée APRÈS le titre (titre ${t && t.x}+${t && t.l}, coche ${c && c.boite.x}), pas plus haute que lui `
        + `(${c && c.boite.h} ≤ ${t && t.h}), la rangée du titre de la hauteur du titre (${x && x.boiteRangee && x.boiteRangee.h})`,
      !!x && !!c && !!t && x.nbGlyphes === 1 && c.code === GLYPHE_CHECK && c.couleur === VERT_FILET && c.taille === x.tailleTitre
        && c.boite.x >= t.x + t.l - 0.5 && c.boite.h <= t.h + 0.5 && Math.abs(x.boiteRangee.h - t.h) <= 0.5, JSON.stringify(x));
    };
    jugerVert(s2.haut, 'la ligne du haut', true);
    jugerVert(s2.bas, 'la rangée du bas', false);
    /* LE TITRE NE BOUGE PAS quand le vert s'allume (relecture du vert, E5) :
       la coche venait DEVANT lui, et il reculait de 15 points en haut, de 17
       en bas, à chaque passage — mesuré. Il est maintenant à la MÊME
       abscisse en orange (un point) et en vert, en haut comme en bas. */
    verifier(`le titre ne se déplace pas quand le vert s’allume : en haut, x ${s1.haut && s1.haut.boiteTitre && s1.haut.boiteTitre.x} en orange `
      + `et ${s2.haut && s2.haut.boiteTitre && s2.haut.boiteTitre.x} en vert ; en bas, ${s1.bas && s1.bas.boiteTitre && s1.bas.boiteTitre.x} et `
      + `${s2.bas && s2.bas.boiteTitre && s2.bas.boiteTitre.x}`,
    !!s1.haut && !!s2.haut && !!s1.bas && !!s2.bas && !!s1.haut.boiteTitre && !!s2.haut.boiteTitre && !!s1.bas.boiteTitre
      && !!s2.bas.boiteTitre && Math.abs(s1.haut.boiteTitre.x - s2.haut.boiteTitre.x) <= 0.5
      && Math.abs(s1.bas.boiteTitre.x - s2.bas.boiteTitre.x) <= 0.5, JSON.stringify([s1.haut, s2.haut, s1.bas, s2.bas]));

    /* d. LA HAUTEUR NE BOUGE PAS : orange (1 point) et vert, à 393 et 320. */
    const h2 = await hauteursDuVert();
    noter('hauteurs, en vert (haut / bas)', JSON.stringify(h2));
    for (const L of [393, 320]) {
      verifier(`${L} points : la ligne du haut fait ${h1[L].haut} en orange (1 point) et ${h2[L].haut} en vert ; la rangée du bas, `
        + `${h1[L].bas} et ${h2[L].bas} — rien ne saute`, h1[L].haut != null && h1[L].haut === h2[L].haut && h1[L].bas != null
        && h1[L].bas === h2[L].bas && h2[L].dit === VERT_DIT, JSON.stringify([h1[L], h2[L]]));
    }
    await captureAuDouble('vert-03-vert-haut', ligneHaut());
    await captureAuDouble('vert-04-vert-bas', page.locator('[aria-label^="Pour le remettre"]').last());
    const dpr = await page.evaluate(() => window.devicePixelRatio);
    verifier(`après les captures, la densité d’avant est rendue (devicePixelRatio ${dpr})`, dpr === 1);

    /* h. LA CARTE, OUVERTE DEPUIS LA LIGNE VERTE : « rien ne manque » ne
       se dit jamais seul — « Pas encore vérifié : … » le suit. */
    await ouvrirLaListe();
    const tc = await texteLu();
    const iRien = tc.indexOf(RIEN_NE_MANQUE_DEVIS);
    const suite = iRien >= 0 ? tc.slice(iRien + RIEN_NE_MANQUE_DEVIS.length).trim() : '';
    verifier(`la carte dit « ${RIEN_NE_MANQUE_DEVIS} », PUIS « Pas encore vérifié : … » (la phrase entière de 2b-6)`,
      iRien >= 0 && suite.startsWith(PAS_ENCORE_2B6), suite.slice(0, 120));
    noter('la carte, pour l’entreprise', (/Votre entreprise[^\n]*/.exec(tc) || ['(rien)'])[0]);
    await captureAuDouble('vert-05-carte');
    await fermerLaListe();

    /* e. ON TAPE DANS « Objet du devis » : pendant la frappe puis pendant
       l'envoi (ralenti à 1,5 s pour être vu), « Des changements partent… »
       — jamais de vert ; il revient quand la liste revient. */
    const objet = parLibelle('Objet du devis');
    const objetAvant = await objet.inputValue();
    await demarrerLeTemoinDuVert();
    await page.evaluate(() => { window.__opusPauseEcritures = 1500; });
    await toucher(objet);
    await page.keyboard.press('End');
    await taper(' vert');
    const pendantFrappe = await jusqua(async () => (await libelleLigne()) === EN_ROUTE_DIT, 3000);
    const s3 = await sondeDuVert();
    verifier(`pendant la FRAPPE : « ${s3.haut && s3.haut.libelle} », filet ${s3.haut && s3.haut.filet}, titres ${s3.haut && s3.haut.titre} / `
      + `${s3.bas && s3.bas.titre} — pas de vert, pas de coche`, !!pendantFrappe && !estVerte(s3.haut, true) && !estVerte(s3.bas, false)
      && s3.haut.filet === ORANGE_FILET, JSON.stringify(s3));
    await objet.evaluate((e) => e.blur());
    await attendre(300);
    const s4 = await sondeDuVert();
    verifier(`pendant l’ENVOI (le champ quitté) : « ${s4.haut && s4.haut.libelle} » — pas de vert`,
      !!s4.haut && s4.haut.libelle === EN_ROUTE_DIT && !estVerte(s4.haut, true) && !estVerte(s4.bas, false), JSON.stringify(s4));
    await jusqua(async () => (await libelleLigne()) === VERT_DIT, DELAI_ECRITURE + 4000);
    await attendre(300);
    jugerLeTemoin(await arreterLeTemoinDuVert(), (h) => h === EN_ROUTE_DIT, 'e. la frappe et l’envoi');
    await page.evaluate(() => { window.__opusPauseEcritures = null; });
    await objet.fill(objetAvant);
    await objet.evaluate((e) => e.blur());
    await jusqua(async () => (await libelleLigne()) === VERT_DIT, DELAI_ECRITURE + 4000);

    /* f. UNE LIGNE LAISSÉE INCOMPLÈTE : la dernière liste dit encore
       « aucun point » partout — mais cette ligne-là n'y est pas comptée.
       Pas de vert. Retirée, le vert revient. */
    await demarrerLeTemoinDuVert();
    await toucher(page.getByRole('button', { name: 'Ajouter un poste chiffré', exact: true }).first());
    await attendre(400);
    await page.locator('[aria-label="Désignation de la ligne"]').last().fill('Chaperon (essai du vert)');
    await fermerCarte();
    const PAS_COMPTE_DIT = `Pour le remettre : ${PAS_COMPTE_1} Dernière liste : ce devis — aucun point · votre entreprise — aucun point. Ouvrir la liste`;
    const incomplete = await jusqua(async () => (await libelleLigne()) === PAS_COMPTE_DIT, 4000);
    const s5 = await sondeDuVert();
    verifier(`une ligne non enregistrée : « ${s5.haut && s5.haut.libelle} » — la dernière liste à 0 / 0, et PAS de vert`,
      !!incomplete && !estVerte(s5.haut, true) && !estVerte(s5.bas, false) && s5.haut.filet === ORANGE_FILET, JSON.stringify(s5));
    await captureAuDouble('vert-06-ligne-incomplete-orange', ligneHaut());
    await toucher(parLibelle('Ligne incomplète. La compléter'));
    await toucher(parLibelle('Retirer cette ligne'));
    await toucher(parLibelle('Confirmer : retirer cette ligne'));
    await jusqua(async () => (await libelleLigne()) === VERT_DIT, DELAI_ECRITURE + 4000);
    await attendre(300);
    jugerLeTemoin(await arreterLeTemoinDuVert(), (h) => h === PAS_COMPTE_DIT, 'f. la ligne incomplète, puis retirée');

    /* g. UNE LECTURE DE LA LISTE COUPÉE : l'écriture passe, la relecture
       échoue — la ligne devient « Réessayer », jamais verte ; « Réessayer »
       relit, et le vert revient. */
    await demarrerLeTemoinDuVert();
    await page.evaluate(() => { window.__opusListe.casser = 'reseau'; });
    await objet.fill(`${objetAvant} (lecture coupée)`);
    await objet.evaluate((e) => e.blur());
    const coupee = await jusqua(async () => (await libelleLigne()) === NON_LUE_DIT, DELAI_ECRITURE + 4000);
    const s6 = await sondeDuVert();
    verifier(`une lecture COUPÉE : « ${s6.haut && s6.haut.libelle} », en haut ET en bas — pas de vert`,
      !!coupee && !!s6.bas && s6.bas.libelle === NON_LUE_DIT && !estVerte(s6.haut, true) && !estVerte(s6.bas, false)
      && s6.haut.filet === ORANGE_FILET, JSON.stringify(s6));
    await page.evaluate(() => { window.__opusListe.casser = null; });
    await toucher(page.getByRole('button', { name: NON_LUE_DIT, exact: true }).first());
    await jusqua(async () => (await libelleLigne()) === VERT_DIT, DELAI_ECRITURE + 4000);
    await attendre(300);
    jugerLeTemoin(await arreterLeTemoinDuVert(), (h) => h === NON_LUE_DIT, 'g. la lecture coupée, puis « Réessayer »');
    await objet.fill(objetAvant);
    await objet.evaluate((e) => e.blur());
    await jusqua(async () => (await libelleLigne()) === VERT_DIT, DELAI_ECRITURE + 4000);

    /* i. LA RELECTURE DES TOTAUX RETENUE après une écriture CONFIRMÉE
       (relecture du vert, VERT-1 et VERT-4, 25/11/2026). Sur la vraie base,
       un aller-retour sépare la confirmation de l'écriture du retour des
       totaux, qui seul relit la liste ; on le RETIENT ici (`__opusTotaux`).
       Pendant ce temps, la liste d'avant l'écriture n'est plus sûre : la
       ligne dit « Des changements partent… », en haut ET en bas, jamais le
       0 / 0 vert. Et le vert ne revient qu'UNE fois, au retour de la liste —
       avant la correction, il clignotait vert → orange → VERT → orange →
       vert à chaque champ quitté. */
    await demarrerLeTemoinDuVert();
    await page.evaluate(() => { window.__opusTotaux.retenir = true; });
    await objet.fill(`${objetAvant} (totaux retenus)`);
    await objet.evaluate((e) => e.blur());
    const retenus = await jusqua(async () => (await page.evaluate(() => window.__opusTotaux.retenues.length)) > 0, DELAI_ECRITURE + 4000);
    await attendre(600);
    const s7 = await sondeDuVert();
    verifier(`l’écriture CONFIRMÉE, la relecture des totaux RETENUE : « ${s7.haut && s7.haut.libelle} », en haut et en bas — jamais `
      + 'le 0 / 0 vert d’avant l’écriture (VERT-1)',
    !!retenus && !!s7.haut && s7.haut.libelle === EN_ROUTE_DIT && !!s7.bas && s7.bas.libelle === EN_ROUTE_DIT
      && !estVerte(s7.haut, true) && !estVerte(s7.bas, false), JSON.stringify(s7));
    await page.evaluate(() => { window.__opusTotaux.retenir = false; window.__opusTotaux.lacher(false); });
    await jusqua(async () => (await libelleLigne()) === VERT_DIT, DELAI_ECRITURE + 4000);
    await attendre(300);
    const vus7 = await arreterLeTemoinDuVert();
    jugerLeTemoin(vus7, (h) => h === EN_ROUTE_DIT, 'i. la relecture des totaux retenue');
    const remontees = vus7.filter(([h], k) => k > 0 && h === VERT_DIT && vus7[k - 1][0] !== VERT_DIT).length;
    verifier(`…et le vert ne revient qu’UNE fois, au retour de la liste — aucun clignotement vert → orange → vert → orange → vert `
      + `(VERT-4) : ${remontees} remontée(s) au vert`, remontees === 1, JSON.stringify(vus7));

    /* j. …ET SI CETTE RELECTURE DES TOTAUX ÉCHOUE (VERT-2) : la liste se
       relit QUAND MÊME — avant, rien ne la relisait, et la ligne gardait,
       en vert, la liste d'avant l'écriture pendant que le pied disait « les
       totaux peuvent dater ». On compte les lectures de la liste : au moins
       une de plus après l'échec. Puis « Relire », sous les totaux, les
       remet. */
    await demarrerLeTemoinDuVert();
    await page.evaluate(() => { window.__opusTotaux.retenir = true; });
    await objet.fill(objetAvant);
    await objet.evaluate((e) => e.blur());
    const retenus2 = await jusqua(async () => (await page.evaluate(() => window.__opusTotaux.retenues.length)) > 0, DELAI_ECRITURE + 4000);
    const lecturesAvant = await page.evaluate(() => window.__opusListe.lectures);
    await page.evaluate(() => { window.__opusTotaux.retenir = false; window.__opusTotaux.lacher(true); });
    const illisibles = await jusqua(async () => (await texteLu()).includes('Les totaux n’ont pas pu être relus'), 4000);
    await jusqua(async () => (await page.evaluate(() => window.__opusListe.lectures)) > lecturesAvant, 4000);
    await jusqua(async () => (await libelleLigne()) === VERT_DIT, DELAI_ECRITURE + 4000);
    await attendre(300);
    const lecturesApres = await page.evaluate(() => window.__opusListe.lectures);
    jugerLeTemoin(await arreterLeTemoinDuVert(), (h) => h === EN_ROUTE_DIT, 'j. la relecture des totaux en échec');
    verifier(`la relecture des totaux en ÉCHEC : le pied le dit, et la liste se RELIT quand même (${lecturesApres - lecturesAvant} `
      + 'lecture(s) de plus) — VERT-2', !!retenus2 && !!illisibles && lecturesApres > lecturesAvant, `${lecturesAvant} → ${lecturesApres}`);
    await toucher(page.getByRole('button', { name: 'Relire', exact: true }).first());
    const relus = await jusqua(async () => !(await texteLu()).includes('Les totaux n’ont pas pu être relus'), 4000);
    await jusqua(async () => (await libelleLigne()) === VERT_DIT, DELAI_ECRITURE + 4000);
    verifier('…et « Relire » remet les totaux', !!relus);
    verifier('à la fin, l’objet rendu, la ligne est verte de nouveau', estVerte((await sondeDuVert()).haut, true)
      && (await libelleLigne()) === VERT_DIT, await libelleLigne());
    await quitterLaSaisie();
  } finally {
    await page.evaluate(() => {
      window.__opusPauseEcritures = null;
      window.__opusVertFin = true;
      if (window.__opusListe) { window.__opusListe.casser = null; window.__opusListe.ecoute = false; }
      if (window.__opusTotaux) { window.__opusTotaux.retenir = false; window.__opusTotaux.lacher(false); }
    }).catch(() => {});
    await page.setViewportSize(tailleAvant).catch(() => {});
    await attendre(400);
  }
});

/* ======================================================================== */
/*  M2, ÉTAPE 4 — « Mon entreprise » → « Présentation de vos devis »         */
/* ======================================================================== */
/* LA DERNIÈRE SECTION (cahier M2 §7.9, EN DERNIER) : elle recharge une
   démonstration neuve, et rend la fiche de démonstration sans présentation
   ni logo en partant (`__opusPresentationDemo(null, null)`). Les phrases
   sont écrites ICI en toutes lettres — une mesure qui les importerait du
   code suivrait un texte fautif. Le logo d'essai est le dessin du logo de
   l'écran de démarrage (`assets/splash-icon.png`, PNG transparent de
   1024 × 1024) : rien d'inventé, rien de réel envoyé nulle part. */
await section('M2 : « Mon entreprise » → « Présentation de vos devis » — la carte ; le mode qui n’écrit rien sans appui (« Épuré » touché n’est pas un changement) ; un logo choisi par la Photothèque, préparé, son cadre qui suit la présentation ; la bande sur une image préparée ; tout inactif pendant l’envoi ; enregistré ; retiré en deux appuis ; l’aperçu d’un brouillon s’ouvre dans la présentation enregistrée (cahier §5.1, §5.2, §7.9)', async () => {
  const tailleAvant = page.viewportSize();
  let etape = 'début';
  const LOGO_ESSAI = 'assets/splash-icon.png';
  const P = {
    titre: 'Présentation de vos devis',
    aucune: 'Aucune choisie : l’aperçu de vos devis s’ouvre en « Épuré ».',
    aucunLogo: 'Aucun logo.',
    aideCarte: 'Elle vaut pour tous vos devis. Pour voir un de vos devis dans chaque présentation : ouvrez-le, puis « Aperçu du devis » (sur iPhone).',
    choisir: 'Choisir la présentation et le logo',
    modifier: 'Modifier la présentation et le logo',
    intro: 'Elle vaut pour tous vos devis : leur aperçu s’ouvre dans cette présentation, et vous pouvez y essayer les deux autres sans rien changer.',
    parDefaut: 'C’est la présentation par défaut.',
    aPeuPres: 'Votre logo s’imprimera à peu près ainsi. La vraie page se voit dans « Aperçu du devis » d’un de vos devis.',
    preparation: 'Préparation de votre logo…',
    envoi: 'Envoi du logo…',
    enregistrer: 'Enregistrer la présentation',
    nePasGarder: 'Ne pas garder cette image',
    retirer: 'Retirer le logo de vos devis',
    /* La phrase du coût EN DÉMONSTRATION (`coutDuRetraitDemo`, emetteur.js ;
       FichePresentation la choisit quand `api.mode === 'demo'`, depuis M2,
       3e04c0f) : cette mesure tourne sans `.env`. Celle de la vraie base
       (« Le fichier reste dans votre espace privé… ») ne doit PAS s'y lire. */
    /* 2c-3b-4b (plan v2 de la reprise, §E.3) : « vos prochains devis ». */
    cout: 'Vos prochains devis s’imprimeront sans logo ; un devis déjà validé garde le sien. Touchez de nouveau pour confirmer.',
    coutBase: 'Le fichier reste dans votre espace privé jusqu’à la suppression de votre compte.',
    enAttente: 'Le logo sera retiré à l’enregistrement.',
    lesDeux: 'Logo et présentation enregistrés pour la démonstration : rien n’est écrit en base.',
    retire: 'Logo retiré pour la démonstration : rien n’est écrit en base.',
    logoSeul: 'Logo enregistré pour la démonstration : rien n’est écrit en base.',
    classique: 'Présentation : Classique.',
    imageMode: 'Votre logo, à peu près comme il s’imprimera',
    imageCarte: 'Votre logo',
  };
  const FERMER_ME = 'Fermer « Mon entreprise »';
  const enMode = async () => (await texteLu()).includes(P.intro);
  const ouvrirMonEntreprise = async () => {
    await toucher(page.getByRole('tab', { name: 'Profil' }));
    await attendre(900);
    await toucher(parLibelle('Mon entreprise : identité et informations de devis'));
    await parLibelle(FERMER_ME).waitFor({ timeout: 6000 });
    await jusqua(async () => (await texteLu()).includes(P.titre), 6000);
    await attendre(500);
  };
  const ouvrirLeMode = async () => {
    if (!(await parLibelle(FERMER_ME).count())) await ouvrirMonEntreprise();
    await toucher(page.getByRole('button', { name: new RegExp(`^(${echapper(P.choisir)}|${echapper(P.modifier)})`) }).first());
    await jusqua(enMode, 6000);
    await attendre(400);
  };
  /* La place du cadre dans sa bande blanche : à gauche, au centre, à droite. */
  const placeDuCadre = () => page.evaluate((alt) => {
    const img = document.querySelector(`img[alt="${alt}"]`);
    if (!img) return null;
    const b = img.getBoundingClientRect();
    let bande = img.parentElement;
    while (bande && bande.getBoundingClientRect().width < b.width + 12) bande = bande.parentElement;
    if (!bande) return null;
    const p = bande.getBoundingClientRect();
    const gauche = b.left - p.left;
    const droite = p.right - b.right;
    let cote = 'centre';
    if (gauche < droite - 8) cote = 'gauche';
    else if (droite < gauche - 8) cote = 'droite';
    return { cote, gauche: Math.round(gauche), droite: Math.round(droite), largeur: Math.round(b.width) };
  }, P.imageMode);
  const radio = (nom) => page.getByRole('radio', { name: new RegExp(`^${nom}`) }).first();
  const choisirFichier = async (porte) => {
    const [chooser] = await Promise.all([
      page.waitForEvent('filechooser', { timeout: 12000 }),
      toucher(page.getByRole('button', { name: new RegExp(`^${porte} : `) }).first()),
    ]);
    await chooser.setFiles(LOGO_ESSAI);
  };
  try {
    /* UNE DÉMONSTRATION NEUVE, sur le compte pro (le geste de 2c-1). */
    etape = 'une démonstration neuve, sur le compte pro';
    await page.setViewportSize({ width: 393, height: 852 });
    await page.goto(`http://localhost:${PORT}`, { waitUntil: 'domcontentloaded' });
    await jusqua(async () => (await page.getByText('JE SUIS UN PROFESSIONNEL').count()) > 0
      || (await page.getByRole('tab', { name: 'Profil' }).count()) > 0, 120000, 500);
    if (await page.getByText('JE SUIS UN PROFESSIONNEL').count()) {
      await toucher(page.getByText('JE SUIS UN PROFESSIONNEL').first());
      await attendre(3000);
    }
    if (await page.getByText('Plus tard').first().count()) { await toucher(page.getByText('Plus tard').first()); await attendre(800); }
    exiger(/MODE DÉMONSTRATION/.test(await texte()), 'la page rechargée est en démonstration, sur le compte pro');
    exiger(await page.evaluate(() => typeof globalThis.__opusPresentationDemo === 'function'
      && globalThis.__opusPresentationDemo(null, null) === true), 'la fiche de démonstration part sans présentation ni logo (le crochet de développement)');

    /* 1. LA CARTE, en lecture. */
    etape = 'la carte, en lecture';
    await ouvrirMonEntreprise();
    const t1 = await texteLu();
    verifier(`la carte « ${P.titre} » : « ${P.aucune} », « ${P.aucunLogo} », son aide, et « ${P.choisir} »`,
      t1.includes(P.aucune) && t1.includes(P.aucunLogo) && t1.includes(P.aideCarte)
      && (await page.getByRole('button', { name: new RegExp(`^${echapper(P.choisir)}`) }).count()) === 1);
    await amenerAuTexte(P.titre);
    await capture('m2-carte-vide');

    /* 2. LE MODE : rien d'écrit sans appui ; « Épuré » touché n'est pas un changement. */
    etape = 'le mode, à l’ouverture';
    await ouvrirLeMode();
    const t2 = await texteLu();
    verifier(`le mode : son intro, « ${P.parDefaut} », trois boutons radio et « Épuré » seul coché — aucune écriture`,
      t2.includes(P.parDefaut) && (await page.locator('[role="radio"]').count()) === 3
      && (await page.locator('[role="radio"][aria-checked="true"]').count()) === 1
      && (await radio('Épuré').getAttribute('aria-checked')) === 'true');
    await jugerCibles('le mode « Présentation de vos devis »', (c) => c.dansModale);
    await toucher(parLibelle(FERMER_ME));
    await attendre(500);
    verifier('S51 — ouvert puis la croix, sans rien toucher : AUCUNE bande « Quitter sans enregistrer »', (await bouton('Quitter sans enregistrer').count()) === 0);
    if (await bouton('Quitter sans enregistrer').count()) await toucher(bouton('Rester'));
    await ouvrirLeMode();
    await toucher(radio('Épuré'));
    await toucher(parLibelle(FERMER_ME));
    await attendre(500);
    verifier('S59 — « Épuré » touché quand rien n’est enregistré, puis la croix : AUCUNE bande (ce n’est pas un changement)',
      (await bouton('Quitter sans enregistrer').count()) === 0);
    if (await bouton('Quitter sans enregistrer').count()) await toucher(bouton('Rester'));

    /* 3. LE LOGO, par la Photothèque : préparé, son cadre suit la présentation. */
    etape = 'le logo, par la Photothèque';
    await ouvrirLeMode();
    await toucher(radio('Classique'));
    await page.evaluate((phrase) => {
      window.__opusPreparationVue = false;
      const o = new MutationObserver(() => { if (document.body.innerText.includes(phrase)) window.__opusPreparationVue = true; });
      o.observe(document.body, { childList: true, subtree: true, characterData: true });
      window.__opusObservateurPreparation = o;
    }, P.preparation);
    await choisirFichier('Photothèque');
    const pret = await jusqua(async () => /\d+ × \d+ pixels/.test(await texteLu()), 20000);
    await page.evaluate(() => { if (window.__opusObservateurPreparation) window.__opusObservateurPreparation.disconnect(); });
    const t3 = await texteLu();
    const dims = (t3.match(/(\d+) × (\d+) pixels/) || []);
    verifier(`la Photothèque : « ${P.preparation} » le temps de la préparation, puis l’image prête — « ${dims[0] || '?'} », « ${P.aPeuPres.slice(0, 40)}… », « ${P.nePasGarder} »`,
      !!pret && (await page.evaluate(() => window.__opusPreparationVue)) === true
      && Number(dims[1]) > 0 && Number(dims[1]) <= 1024 && t3.includes(P.aPeuPres)
      && (await bouton(P.nePasGarder).count()) === 1 && (await page.locator(`img[alt="${P.imageMode}"]`).count()) === 1);
    const places = {};
    for (const [nom, attendue] of [['Classique', 'centre'], ['Épuré', 'gauche'], ['Compact', 'droite'], ['Classique', 'centre']]) {
      await toucher(radio(nom));
      await attendre(300);
      places[nom] = await placeDuCadre();
      verifier(`…le cadre du logo suit la présentation : « ${nom} » → ${attendue} (${JSON.stringify(places[nom])})`,
        !!places[nom] && places[nom].cote === attendue);
    }
    await amenerAuTexte(P.aPeuPres);
    await capture('m2-mode-image-prete');
    etape = 'la bande sur une image préparée';
    await toucher(parLibelle(FERMER_ME));
    await attendre(500);
    verifier('une image préparée, puis la croix : la bande « Quitter sans enregistrer » s’offre (rien n’est écrit)',
      (await bouton('Quitter sans enregistrer').count()) === 1);
    await toucher(bouton('Rester'));
    await attendre(400);

    /* 4. ENREGISTRER : pendant l'envoi, rien n'est actif ; la croix attend. */
    etape = 'l’envoi';
    const envois0 = await page.evaluate(() => window.__opusEcrituresLieux);
    await page.evaluate(() => { window.__opusPauseLieux = 3000; });
    await toucher(bouton(P.enregistrer));
    await jusqua(async () => (await texteLu()).includes(P.envoi), 2500, 50);
    const pendant = await page.evaluate(() => {
      const porte = (debut) => [...document.querySelectorAll('[role="button"],button')].find((b) => (b.getAttribute('aria-label') || '').startsWith(debut));
      const groupe = document.querySelector('[role="radiogroup"]');
      const parTexte = (t) => [...document.querySelectorAll('[role="button"],button')].find((b) => (b.innerText || '').trim() === t);
      const inactif = (b) => !!b && (b.getAttribute('aria-disabled') === 'true' || b.disabled === true);
      return {
        photos: inactif(porte('Photothèque : ')),
        fichiers: inactif(porte('Fichiers : ')),
        groupe: !!groupe && getComputedStyle(groupe).pointerEvents === 'none',
        enregistrer: inactif(parTexte('Envoi du logo…')),
        annuler: inactif(parTexte('Annuler')),
      };
    });
    verifier(`S97 — PENDANT l’envoi (« ${P.envoi} ») : les deux portes, le groupe des présentations, le bouton principal et « Annuler » sont inactifs (${JSON.stringify(pendant)})`,
      Object.values(pendant).every((v) => v === true));
    await toucher(parLibelle(FERMER_ME));
    verifier(`…la croix PENDANT l’envoi : « Mon entreprise » reste ouverte et dit « ${ATTENDEZ_ME.slice(0, 40)}… » — pas de « Quitter sans enregistrer »`,
      (await texteLu()).includes(ATTENDEZ_ME) && (await parLibelle(FERMER_ME).count()) === 1 && (await bouton('Quitter sans enregistrer').count()) === 0);
    const fini = await jusqua(async () => (await texteLu()).includes(P.lesDeux), 10000);
    await page.evaluate(() => { window.__opusPauseLieux = null; });
    const t4 = await texteLu();
    verifier(`enregistré : « ${P.lesDeux.slice(0, 45)}… », UN envoi (${(await page.evaluate(() => window.__opusEcrituresLieux)) - envois0}), la carte dit « ${P.classique} », montre le logo, et propose « ${P.modifier} »`,
      !!fini && (await page.evaluate(() => window.__opusEcrituresLieux)) - envois0 === 1
      && t4.includes(P.classique) && (await page.locator(`img[alt="${P.imageCarte}"]`).count()) === 1
      && (await page.getByRole('button', { name: new RegExp(`^${echapper(P.modifier)}`) }).count()) === 1);
    await amenerAuTexte(P.titre);
    await capture('m2-carte-classique-logo');

    /* 5. RETIRER : deux appuis, rien d'écrit avant « Enregistrer ». */
    etape = 'retirer le logo';
    await ouvrirLeMode();
    const ecr0 = await page.evaluate(() => window.__opusEcrituresLieux);
    await toucher(bouton(P.retirer));
    const t5a = await texteLu();
    verifier(`S53 — premier appui sur « ${P.retirer} » : la phrase du coût, « Confirmer le retrait », et rien d’autre`,
      t5a.includes(P.cout) && !t5a.includes(P.coutBase) && (await page.getByText('Confirmer le retrait', { exact: true }).count()) === 1 && !t5a.includes(P.enAttente));
    await toucher(page.getByText('Confirmer le retrait', { exact: true }).first());
    const t5b = await texteLu();
    verifier(`…second appui : « ${P.enAttente} » et « Annuler le retrait » — le retrait est EN ATTENTE, et la carte du logo s’est effacée`,
      t5b.includes(P.enAttente) && (await bouton('Annuler le retrait').count()) === 1
      && (await page.locator(`img[alt="${P.imageMode}"]`).count()) === 0);
    await toucher(bouton(P.enregistrer));
    const retire = await jusqua(async () => (await texteLu()).includes(P.retire), 8000);
    verifier(`…« ${P.enregistrer} » : « ${P.retire.slice(0, 40)}… », la carte dit « ${P.aucunLogo} », et aucun envoi de fichier (${(await page.evaluate(() => window.__opusEcrituresLieux)) - ecr0})`,
      !!retire && (await texteLu()).includes(P.aucunLogo) && (await page.locator(`img[alt="${P.imageCarte}"]`).count()) === 0
      && (await page.evaluate(() => window.__opusEcrituresLieux)) - ecr0 === 0);

    /* 6. UN LOGO SEUL, par Fichiers : la présentation n'est pas réécrite. */
    etape = 'un logo seul, par Fichiers';
    await ouvrirLeMode();
    await choisirFichier('Fichiers');
    await jusqua(async () => /\d+ × \d+ pixels/.test(await texteLu()), 20000);
    await toucher(bouton(P.enregistrer));
    const seul = await jusqua(async () => (await texteLu()).includes(P.logoSeul), 8000);
    verifier(`S100 — un logo seul : « ${P.logoSeul.slice(0, 30)}… » (la présentation n’est PAS réécrite), la carte garde « ${P.classique} »`,
      !!seul && (await texteLu()).includes(P.classique));
    await toucher(parLibelle(FERMER_ME));
    await jusqua(async () => (await parLibelle(FERMER_ME).count()) === 0, 4000);

    /* 7. L'APERÇU D'UN BROUILLON s'ouvre dans la présentation ENREGISTRÉE. */
    etape = 'l’aperçu de « Muret de clôture »';
    await allerAMesDevis();
    await ouvrirLeDevis('Muret de clôture');
    const rangee = parLibelle(RANGEE_APERCU);
    await rangee.scrollIntoViewIfNeeded().catch(() => {});
    await toucher(rangee);
    const ouvert = await jusqua(async () => (await page.locator('iframe').count()) === 1, 30000);
    await attendre(1000);
    const lu = await page.evaluate(() => {
      const d = document.querySelector('[aria-label^="Présentation : "]');
      return d ? d.getAttribute('aria-label') : null;
    });
    const doc = await page.locator('iframe').first().evaluate((f) => f.getAttribute('srcdoc') || '').catch(() => '');
    verifier(`l’aperçu d’un brouillon s’ouvre dans la présentation ENREGISTRÉE (« ${lu} »), avec les titres de colonnes de « Classique » et UNE image : le logo`,
      !!ouvert && lu === 'Présentation : Classique' && doc.includes('class="colonnes-entete"') && (doc.match(/<img /g) || []).length === 1);
    await capture('m2-apercu-classique');
    await toucher(parLibelle('Revenir au devis'));
    await attendre(600);
    await quitterLaSaisie();
  } catch (e) {
    throw new Error(`${etape} : ${e && e.message}`);
  } finally {
    await page.evaluate(() => {
      window.__opusPauseLieux = null;
      if (typeof globalThis.__opusPresentationDemo === 'function') globalThis.__opusPresentationDemo(null, null);
    }).catch(() => {});
    await page.setViewportSize(tailleAvant).catch(() => {});
    await attendre(400);
  }
});

/* LA PROPRIÉTÉ DES RANGÉES, en un chiffre : combien de propositions ont été
   jugées, dont combien à 320 points, et combien de détails la garde d'une
   ligne a coupés (l'historique ou l'origine, jamais le prix). */
console.log('\nLes propositions vues');
noter('propositions jugées « titre de deux lignes au plus + détail d’une ligne »',
  `${PROPOSITIONS_VUES.length}, dont ${PROPOSITIONS_VUES.filter((p) => p.largeur === 320).length} à 320 points ; détails coupés : ${PROPOSITIONS_VUES.filter((p) => p.coupe).length}`);

console.log('\nCe que la page a dit');
const vraies = erreursPage.filter((e) => !/play\(\)|Failed to load resource/.test(e));
verifier('aucune erreur de page ni de console', vraies.length === 0, vraies.slice(0, 5).join(' | '));

await ctx.close();
await n.close();
console.log('');
if (echecs) {
  console.error(`✘ ${echecs} mesure(s) en échec.\n`);
  process.exit(1);
}
console.log('✔ La saisie d’un devis tient ses mesures — au NAVIGATEUR.');
console.log('  Le clavier, le pouce et le rendu d’iOS, eux, ne se jugent que sur l’iPhone.\n');
