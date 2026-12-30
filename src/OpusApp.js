/**
 * Racine de l'application : contient l'état et enchaîne les écrans,
 * exactement comme le composant OpusProject du prototype.
 *
 * Principe : l'écran met à jour l'état local tout de suite (l'app reste fluide),
 * puis on écrit dans Supabase en arrière-plan via src/lib/api.js.
 * Sans .env, l'écriture Supabase ne fait rien : l'app tourne en mode démo.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  View, StyleSheet, KeyboardAvoidingView, Platform, AppState,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Image } from 'expo-image';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { C, M } from './theme';
import { BandeDemo, BandeHorsLigne, ConfirmBanner, PillToggle } from './components/ui';
import { TopBrand, BackBar } from './components/TopBar';
import BottomNav from './components/BottomNav';
import QuoteModal from './components/QuoteModal';
import CommentsSheet from './components/CommentsSheet';
import RappelVerification from './components/RappelVerification';
import OnboardingScreen from './screens/OnboardingScreen';
import AuthScreen from './screens/AuthScreen';
import HomeScreen from './screens/HomeScreen';
import PublicationScreen from './screens/PublicationScreen';
import DecouvrirScreen from './screens/DecouvrirScreen';
import PlaceProScreen from './screens/PlaceProScreen';
import CreerScreen from './screens/CreerScreen';
import MessagesScreen from './screens/MessagesScreen';
import ConversationScreen from './screens/ConversationScreen';
import NotificationsScreen from './screens/NotificationsScreen';
import SqueletteFil from './components/Squelette';
import ProfilOwnScreen from './screens/ProfilOwnScreen';
import ProfilProScreen from './screens/ProfilProScreen';
import ChantierScreen from './screens/ChantierScreen';
import ClientsScreen from './screens/ClientsScreen';
import NouveauChantier from './components/NouveauChantier';
import { destinationNotif } from './lib/notifications';
import ProfilPublicScreen from './screens/ProfilPublicScreen';
import ConfidentialiteScreen from './screens/ConfidentialiteScreen';
import LegalScreen, { TITRES_LEGAUX } from './screens/LegalScreen';
import Signaler from './components/Signaler';
import ProfilEditScreen from './screens/ProfilEditScreen';
import MesPublicationsScreen from './screens/MesPublicationsScreen';
import GererPortfolioScreen from './screens/GererPortfolioScreen';
import SosScreen, { ADRESSE_SANS_POSITION } from './screens/SosScreen';
import DemandesScreen from './screens/DemandesScreen';
import DemandesRecuesScreen, { appeler } from './screens/DemandesRecuesScreen';
import AdminScreen from './screens/AdminScreen';
import PasserProScreen from './screens/PasserProScreen';
import { avecAvisPublie, avecAvisRetire, avgReviews } from './lib/notes-pro';
import { METIER_PAR_DEFAUT, nomMetier , metiersDe } from './lib/metiers';
import { etapesPourLeRecit } from './lib/recit';
import { FORMATS_VISUELS, FORMATS_VIDEO, POST_GRADIENTS } from './lib/formats-publication';
import { jourAParis } from './lib/formats';
import * as api from './lib/api';
import * as retour from './lib/retour';
import { useMouvementReduit } from './lib/retour';
import {
  messageClair, estUnProblemeDeReseau, avecDelai, avecReprise,
} from './lib/erreurs';
import { hasSupabase } from './lib/supabase';
/* Les tarifs réunis (lot T) : l'état du réglage d'urgence, une seule
   écriture partagée avec « Modifier mon profil », et la recherche SOS de
   démonstration, qui lit les tarifs AFFICHÉS comme la base. */
import { artisansDisponiblesDemo, etatReglageSos, metierSosDeLaFiche } from './lib/tarifs';
import { TARIFS_DEMO } from './data/tarifs-demo';
import { envoyerFichier, estFichierLocal } from './lib/storage';
import {
  aCloudinary, urlMontage, envoyerVideo as envoyerVideoCloudinary,
} from './lib/cloudinary';
import { aiMatchPros, aiRecitChantier, surTravailAgent } from './lib/ai';
import { doitProposerLeNom, nomAgent } from './lib/agent';
import {
  clientDepuisDemande, ficheAPartirDeLaDemande, lieuDeLaDemande, POURQUOI_LA_FICHE, lireLeCarnet,
} from './lib/clients';
import { nouvelIdentifiant } from './lib/identifiant';
import { conversationConcerne, obtenirConversation, repondreEtOuvrir } from './lib/repondre-demande';
import { apresEnvoiDesPieces, envoiSuspendLeBadge } from './lib/verification';
import { partagerPost } from './lib/partage';
import PagesGlissantes from './components/PagesGlissantes';
import { completerLieu } from './lib/adresse';
import { chiffresSeuls, formaterSiret } from './lib/siret';
import { VERSION as VERSION_CGU, STATUT } from './data/legal';
import AsyncStorage from '@react-native-async-storage/async-storage';
import FeuilleRecherche from './components/FeuilleRecherche';
import FenetreAgent from './components/FenetreAgent';
import FicheClient from './components/FicheClient';
import MonEntreprise from './components/MonEntreprise';
/* Le chiffrage d'un devis (lot 1) : la liste, la saisie, et les deux façons
   d'ouvrir un brouillon pré-rempli (depuis une fiche, depuis une demande). */
import DevisScreen from './screens/DevisScreen';
/* 2c-1 : l'aperçu des EXEMPLES (Opus Dev seulement, cahier §6.4) — le corps
   seul, sa séance, et l'enveloppe de l'impression, écrite SANS extension
   (au navigateur, Metro prend `devis-pdf.web.js`). Les exemples eux-mêmes ne
   sont chargés qu'au geste. */
import ApercuDevis from './components/ApercuDevis';
import { creerSeance } from './lib/etapes-apercu';
import {
  fabriqueDuTelephone, composerPourLApercu, policesDuDevis, effacerLesDevisValides, effacerLesDocumentsOuverts,
} from './lib/devis-pdf';
/* 2c-4a (cahier 2c-4 v2 §4.2.1, §4.6) : les fichiers préparés pour la
   feuille de partage, à effacer — écrit SANS extension (au navigateur,
   Metro prend `fichiers-envoi.web.js`, qui ne fait rien). Il n'importe que
   `expo-file-system` : sûr au démarrage, et il ne fait pas entrer le paquet
   du partage dans la version publiée. */
import { effacerLesEnvois } from './lib/fichiers-envoi';
import SaisieDevisScreen from './screens/SaisieDevisScreen';
/* La base de postes (lot P) : la page, ouverte par deux portes. */
import PostesScreen from './screens/PostesScreen';
import {
  devisDepuisClient, devisDepuisDemande, devisDepuisDemandeEtFiche, rangerDansMesDevis,
  issueDeLaSuppression, TEXTES_DE_LA_VALIDATION,
} from './lib/devis';
/* La fiche d'un devis validé (2c-3b-4a) : l'écran que la porte unique ouvre
   pour un devis dont le statut est « remis ». */
import FicheDevisValide from './screens/FicheDevisValide';
/* 2c-5a (cahier 2c-5 v2 §5.2, §5.7) : la réponse du client et « Mes devis »
   en cases — les mises en forme PURES (`reponse-devis.js`, que `node` fait
   tourner), et le verrou d'un devis (un seul geste à la fois sur lui). */
import {
  ZONES, comptesDesCartes, totauxAffiches, totauxDeLaListe, zoneParDefaut, caseDuRetour, caseDeLaCarte,
  reponseDansLeRangement, TEXTES_DE_LA_REPONSE,
} from './lib/reponse-devis';
import { VERROU_DES_DEVIS } from './lib/validation-devis';
import { etatAuDepartDeLaLecture, issueDeLaLecture } from './lib/postes';
import { maFiche } from './lib/ma-fiche';
import { CONVERSATION_IMPOSSIBLE } from './lib/profil-public';
import { phraseDuRefus, bandeauApresRemise } from './lib/remontee';
import { apresPage, apresEchec } from './lib/mes-publications';
import {
  FILTRE_VIDE, filtreActif, resumeFiltre, argumentsDuFil,
} from './lib/filtre-fil';

/* LE SECTEUR SURVIT À LA FERMETURE, LE MÉTIER NON — et c'est la réponse
   exacte à la crainte du propriétaire : « si un jour il a besoin d'un
   couvreur il faut pas qu'il soit bloqué que sur des maçons ».

   Les deux n'ont pas la même durée de vie. Le secteur, c'est l'endroit où
   l'on habite : il ne change pas, et le redemander tous les matins serait
   absurde. Le métier, c'est un besoin du moment : il change. À la
   réouverture de l'application, il n'y a donc plus que le secteur — et
   personne ne peut rester enfermé sur un métier sans l'avoir voulu. */
const CLE_SECTEUR = 'opus.fil.secteur';

/* LE MESSAGE D'UNE DEMANDE DE COMPTE PRO, en attente de la première
   connexion — 15/10/2026, relecture adverse.

   Le message ne voyage pas dans les métadonnées du compte (elles restent
   dans `auth.users`, hors de l'export RGPD : section 45.4). Il s'ajoute
   donc APRÈS l'inscription, avec une session. Or quand la confirmation
   par e-mail est demandée, `signUp()` ne rend PAS de session : le message
   tapé était perdu sans un mot — exactement le défaut de la section 31,
   où les CGU tombaient derrière le même `return`. Il attend donc sur CE
   téléphone, avec l'adresse du compte, et part à la première connexion de
   ce compte-là. L'écran de confirmation le dit. */
const CLE_MESSAGE_DEMANDE = 'opus.demandePro.message';

/**
 * Ce qu'on annonce à l'artisan, selon l'endroit où sa publication est partie.
 *
 * ET SELON LE MODE, parce que « Votre publication est en ligne » était FAUX
 * sans fichier `.env` : `api.js` remplace alors chaque écriture par rien.
 * C'est la panne qui a laissé passer le format `montage` refusé par la base
 * pendant plusieurs jours — les essais ne voyaient rien.
 */
const MESSAGE_PUBLICATION = api.mode === 'demo' ? {
  fil: 'Démonstration : la publication s’affiche, mais rien n’est enregistré.',
  portfolio: 'Démonstration : rien n’est enregistré.',
  deux: 'Démonstration : rien n’est enregistré.',
} : {
  fil: 'Votre publication est en ligne.',
  portfolio: 'Ajouté à votre portfolio.',
  deux: 'En ligne, et ajouté à votre portfolio.',
};

/**
 * `onSortie` et `messageInitial` viennent d'`App.js` : se déconnecter
 * REMONTE ce composant entier, au lieu d'en vider les états un par un.
 * Le raisonnement est écrit là-bas.
 */
/* L'instant présent, en ISO. Hors du composant : lu seulement dans un
   GESTE (publier, remettre en avant), jamais pendant un rendu. */
function instantPresent() {
  return new Date().toISOString();
}

/* LE CROCHET DE DÉVELOPPEMENT DE LA PRÉSENTATION ET DU LOGO (M2, cahier
   §5.4, ECT-12) — pour les mesures au navigateur (`mesure-apercu`) : poser
   une présentation et un logo dans la fiche de DÉMONSTRATION sans passer par
   l'écran. `globalThis.__opusPresentationDemo(cle, logo)` : `cle` une
   présentation ou `null` ; `logo` `true` (le logo de démonstration),
   `'illisible'` (un chemin sans octets à lire), ou rien. Sous `__DEV__` SEUL
   (la branche disparaît de la version publiée, et le logo de démonstration
   avec elle : il ne se charge qu'à l'appel, depuis `apercu-exemples.js`),
   et inerte sur la vraie base (`poserPresentationDemo` ne fait rien avec un
   fichier `.env`). */
if (__DEV__) {
  globalThis.__opusPresentationDemo = (cle = null, logo = null) => api.poserPresentationDemo(cle, logo === true
    ? `data:image/png;base64,${require('./data/apercu-exemples').LOGO_DEMO}`
    : (logo === 'illisible' ? 'illisible' : null));
  /* LE CROCHET DES DEUX ÉCHECS DE LA SUPPRESSION D'UN DEVIS VALIDÉ (2c-3b-4a,
     étape C) — pour les mesures au navigateur : `'document'` (le retrait du
     document échoue : rien n'est supprimé), `'devis'` (le document part, le
     devis reste), ou `null` (plus d'échec). L'échec posé vaut jusqu'à
     ce qu'on pose `null`. Inerte sur la vraie base. */
  globalThis.__opusSuppressionDemo = (etape = null) => api.poserEchecSuppressionDemo(etape);
  /* LE CROCHET DES REFUS DE LA VALIDATION (2c-3b-4b, plan v2 §C.1) — pour
     les mesures au navigateur : `'OP029'`, `'OP030'`, `'OP031'`, `'OP032'`,
     `'40P01'`, `'coupure'`… — l'erreur que la base lèverait, à chaque
     validation suivante, jusqu'à ce qu'on pose `null`. Inerte sur la vraie
     base. */
  globalThis.__opusValidationDemo = (code = null) => api.poserRefusDeValidationDemo(code);
}

/* LE TITRE DE L'ÉCRAN D'UN EXEMPLE D'APERÇU (2c-3b-2, l'allègement du
   paquet) : il vit dans `TEXTES_D_OPUS_DEV` (`empreintes-apercu.js`), lu par
   un `require` écrit DANS la branche « if (__DEV__) { … } » (la règle de M0,
   H.4) — l'écran des exemples n'existe qu'en `__DEV__`. */
function titreDeLExempleDev() {
  if (__DEV__) {
    return require('./lib/empreintes-apercu').TEXTES_D_OPUS_DEV.titreExemple;
  }
  return '';
}

/* L'EXEMPLE DU VOLET D'ENVOI (2c-4b, cahier 2c-4 v3 §4.5.4) — Opus Dev
   SEULEMENT : son titre et son écran, chargés par un `require` écrit DANS la
   branche « if (__DEV__) { … } » (la règle de M0) — la version publiée n'en
   garde rien, ni l'écran, ni ses états (`volet-exemples.js`), ni ses textes. */
function textesDuVoletDev() {
  if (__DEV__) {
    return require('./lib/empreintes-apercu').TEXTES_D_OPUS_DEV;
  }
  return null;
}
function titreDeLExempleDuVoletDev() {
  const textes = textesDuVoletDev();
  return textes ? textes.titreExempleVolet : '';
}
function EcranDesExemplesDuVolet({ onRevenir }) {
  if (__DEV__) {
    const ExemplesDuVolet = require('./components/ExemplesDuVolet').default;
    return <ExemplesDuVolet textes={textesDuVoletDev()} onRevenir={onRevenir} />;
  }
  return null;
}

/* LA PURGE DES FICHIERS PRÉPARÉS (2c-4a, cahier 2c-4 v2 T23, M6, CTL-18)
   — au MONTAGE d'OpusApp (le démarrage, et chaque remontage après une
   déconnexion) et au DÉBUT de chaque `start()` (le démarrage avec une
   session, et chaque connexion) : les fichiers préparés pour la feuille de
   partage (`devis-envois/`) et les documents rouverts depuis la fiche d'un
   devis validé (`devis-ouverts/`). Une fermeture d'Opus par iOS, ou une
   session perdue sans déconnexion, les laissait au compte suivant : ils
   peuvent porter le nom et l'adresse d'un client. JAMAIS `devis-valides/` :
   la page d'un devis « à ranger » doit survivre. Ne lève jamais. */
function purgerLesFichiersPrepares() {
  try { effacerLesEnvois(); } catch (e) { /* rien à faire de plus */ }
  try { effacerLesDocumentsOuverts(); } catch (e) { /* rien à faire de plus */ }
}

export default function OpusApp({ onSortie, messageInitial = null }) {
  const [userType, setUserType] = useState(null);
  const [loading, setLoading] = useState(false);
  const [demarrage, setDemarrage] = useState(true);   // reprise de session
  /* « Réduire les animations » : lu une fois ici, et respecté par la
     transition d'écran comme par l'ouverture. */
  const sansMouvement = useMouvementReduit();
  const [typeChoisi, setTypeChoisi] = useState(null); // type retenu avant connexion
  const [screen, setScreen] = useState('home');
  /* L'ÉCRAN COURANT, LU PAR UNE RÉFÉRENCE : un geste qui ATTEND (« Faire un
     devis » lit, crée, puis ouvre) ne doit pas décider sur l'écran figé du
     rendu où il a commencé — la garde de la saisie l'aurait crue fermée
     (relecture du 29/10/2026). */
  const ecranRef = useRef(screen);
  useEffect(() => { ecranRef.current = screen; }, [screen]);
  /* QUITTER « MES DEVIS » EFFACE LES FICHIERS PRÉPARÉS (2c-4a, cahier 2c-4
     v2 §4.6, T13, CTL-21) — en 2c-4a, ceux de la sonde du partage d'Opus
     Dev, retirée avec 2c-4b ; la règle reste : la fiche d'un devis validé
     s'ouvre depuis « Mes devis », et ses fichiers d'envoi s'effacent aussi
     à son démontage (la machine du volet, `demontage`). JAMAIS à la
     résolution de la feuille : une messagerie peut lire les fichiers APRÈS
     avoir rendu la main. Ne lève jamais. */
  const ecranPrecedentRef = useRef(screen);
  useEffect(() => {
    if (ecranPrecedentRef.current === 'devis' && screen !== 'devis') {
      try { effacerLesEnvois(); } catch (e) { /* rien à faire de plus */ }
    }
    ecranPrecedentRef.current = screen;
  }, [screen]);
  /* 'filVideo' quand la fiche d'un artisan a été ouverte depuis le fil
     vidéo — par le glissement comme par un appui sur son nom. */
  const [origineProfil, setOrigineProfil] = useState(null);
  /* L'AMORCE D'UN MESSAGE — « Bonjour, je suis Dylan M., Lambesc. »
     Elle vivait dans `setMsgDraft`, supprimé au lot 4 quand le brouillon
     est descendu dans le champ. Les deux appels, eux, sont restés : ils
     levaient un `ReferenceError` à chaque fois qu'un particulier
     contactait un artisan, et à chaque réponse à une annonce.
     Personne ne l'avait vu — c'est le linter du lot 8 qui l'a trouvé. */
  const [amorceMessage, setAmorceMessage] = useState('');
  const [feedMode, setFeedMode] = useState('classic');
  /* La PUBLICATION sur laquelle ouvrir le plein écran, quand on y arrive en
     touchant une vidéo — l'objet, pas son identifiant : absente de la page du
     fil, elle doit pouvoir être montrée quand même (`fil-video.js`). */
  const [videoCible, setVideoCible] = useState(null);
  const [feedTab, setFeedTab] = useState('pourvous');

  /* Le filtre du fil, et la feuille qui le règle. Posé par la LOUPE de la
     barre du haut — le propriétaire ne voulait pas de rangée de pastilles
     sur le fil, qui est le seul écran d'Opus où l'on vient pour regarder. */
  const [filtreFil, setFiltreFil] = useState(FILTRE_VIDE);
  const [loupeOuverte, setLoupeOuverte] = useState(false);
  /* LE NOM DE L'AGENT (section 40). `agentATravaille` est le signal qui
     fait revenir la fenêtre au bon MOMENT plutôt qu'au bout d'un certain
     temps ; `renommerAgent` est la porte du réglage, ouverte depuis
     « Confidentialité et sécurité ». */
  const [agentATravaille, setAgentATravaille] = useState(false);
  const [renommerAgent, setRenommerAgent] = useState(false);
  /* L'ÉCRAN OÙ L'AGENT VENAIT DE TRAVAILLER. Trouvé sur une capture, et pas
     en relisant : la fenêtre s'ouvrait PAR-DESSUS les trois propositions
     que l'agent venait d'écrire. On demandait « comment voulez-vous
     l'appeler ? » à quelqu'un qui n'avait pas encore pu lire son travail.
     Elle attend donc qu'il ait fini — c'est-à-dire qu'il quitte l'écran. */
  const [ecranAuTravail, setEcranAuTravail] = useState(null);
  const ecranCourant = useRef('home');

  const [pros, setPros] = useState({});
  const [posts, setPosts] = useState([]);
  /* LES CHANTIERS (section 36), par identifiant. Un dictionnaire, comme
     `pros` : la publication ne porte que l'identifiant, et c'est l'écran
     qui a besoin du TITRE. Il se remplit de deux côtés — les chantiers des
     publications affichées, et les miens, que je dois voir même quand ils
     ne portent encore aucune publication. */
  const [chantiers, setChantiers] = useState({});
  const [chantierOuvert, setChantierOuvert] = useState(null);
  const [publicationsChantier, setPublicationsChantier] = useState([]);
  const [chantierCharge, setChantierCharge] = useState(false);
  const [createChantier, setCreateChantier] = useState(null);
  const [feuilleChantier, setFeuilleChantier] = useState(false);

  /* RANGE DES CHANTIERS DANS LE DICTIONNAIRE, sans écraser les autres.
     Déclarée ICI, au-dessus de tout ce qui l'appelle — le démarrage s'en
     sert dès la première page du fil. Posée plus bas, c'était une
     `const` lue avant sa déclaration : ce fichier a déjà livré un écran
     blanc pour ça, deux fois, sans que le linter ni `expo export` ne
     disent quoi que ce soit. */
  const rangerChantiers = useCallback((liste) => {
    if (!liste || liste.length === 0) return;
    setChantiers((d) => {
      const suite = { ...d };
      liste.forEach((c) => { suite[c.id] = c; });
      return suite;
    });
  }, []);

  const [followingIds, setFollowingIds] = useState(new Set());
  const [savedIds, setSavedIds] = useState(new Set());
  const [hiddenIds, setHiddenIds] = useState(new Set());
  const [openCommentsId, setOpenCommentsId] = useState(null);
  /* LES TROIS CIBLES D'UNE NOTIFICATION (section 37). Elles vivent ici
     parce qu'elles traversent des écrans : la cloche est dans la barre du
     haut, et la destination est trois écrans plus loin. Chacune se REMET À
     NULL dès que l'écran visé l'a consommée — une cible qui traîne
     rouvrirait la même chose au prochain passage, et on croirait à un
     écran qui se bloque. */
  const [commentaireCible, setCommentaireCible] = useState(null);
  /* LA PUBLICATION VERS LAQUELLE LE FIL DOIT DÉFILER. Séparée de
     `commentaireCible` à dessein : `openCommentsId` se pose aussi
     quand on touche simplement le bouton « commentaires » d'une carte,
     et faire sauter le fil sous le doigt de quelqu'un qui est déjà
     devant la bonne publication serait désagréable. Le défilement
     n'appartient donc qu'au chemin de la CLOCHE. */
  /* LA PUBLICATION OUVERTE SUR SA PAGE — l'OBJET, et plus un identifiant à
     chercher dans le fil (lot S-c, 30/10/2026). « Mes publications » ouvre
     des publications ANCIENNES, absentes de la page chargée : la cloche les
     insérait EN TÊTE du fil pour les retrouver — une publication de
     quarante jours au-dessus de tout, même filtrée par la loupe —, et ses
     commentaires ne se chargeaient jamais (critique du 29/10). La page lit
     maintenant cet objet ; `majPost` le tient à jour comme le fil. */
  const [publicationOuverte, setPublicationOuverte] = useState(null);
  /* D'où l'on vient : la flèche y ramène. */
  const [originePublication, setOriginePublication] = useState('notifications');
  /* « MES PUBLICATIONS » — SA PROPRE LECTURE (lot S-c). Elle se déduisait
     du fil chargé : un artisan qui a trois publications lisait « Vous
     n'avez encore rien publié » dès que vingt publications plus récentes
     d'autres artisans étaient arrivées. `etat` : 'jamais', 'chargement',
     'pret', 'echec' — une liste illisible n'est JAMAIS « rien publié ». */
  const [mesPubs, setMesPubs] = useState({ liste: [], fin: false, etat: 'jamais' });
  /* Le curseur de « Mes publications » : la date de PUBLICATION brute de la
     dernière ligne, rendue par `api.mesPublications` — jamais
     `post.curseur`, qui est la clé du FIL (une remise en avant en fin de
     page faisait redemander la même page, sans fin). Dans une référence :
     deux appels rapprochés doivent lire la même valeur. */
  const curseurMesPubs = useRef(null);
  const chargementMesPubs = useRef(false);
  /* Combien j'ai de publications, lu par la base ; `null` = je ne sais pas,
     et l'écran n'affiche alors RIEN, jamais « (0) ». */
  const [nbMesPubs, setNbMesPubs] = useState(null);
  /* Le refus d'une remise en avant, GARDÉ sous la carte : le bandeau
     d'erreur ne vit que quelques secondes, et c'est la seule information
     sur la date à partir de laquelle ce sera possible. */
  const [refusRemontee, setRefusRemontee] = useState({});
  const remonteeEnCours = useRef(null);
  /* La publication dont la remise en avant est EN COURS, pour l'écran : son
     bouton dit « Remise en avant… » et les autres s'éteignent, jusqu'à la
     fin du geste (rechargement du fil et bandeau compris). La référence
     ci-dessus garde la porte ; cet état la MONTRE. */
  const [remiseEnCours, setRemiseEnCours] = useState(null);
  const [annonceCible, setAnnonceCible] = useState(null);
  const [demandeCible, setDemandeCible] = useState(null);
  const [openContactId, setOpenContactId] = useState(null);

  const [conversations, setConversations] = useState([]);
  const [activeConvId, setActiveConvId] = useState(null);

  const [notifications, setNotifications] = useState([]);
  const [viewedProId, setViewedProId] = useState(null);
  const [commentsPostId, setCommentsPostId] = useState(null);  // fil vidéo
  // Fiche publique d'un particulier, ouverte depuis un commentaire.
  const [profilPublic, setProfilPublic] = useState(null);
  const [profilPublicCharge, setProfilPublicCharge] = useState(false);
  /* La lecture de la fiche a échoué : un état à lui, que l'écran dit
     durablement — le bandeau, lui, s'efface en quelques secondes, et
     « Ce profil n'est plus disponible » laissait croire à un compte
     supprimé (relecture du 30/10). */
  const [profilPublicEchec, setProfilPublicEchec] = useState(false);
  /* La fiche DEMANDÉE en dernier, et son repli. Une réponse arrivée en
     retard pour une fiche quittée ne remplace jamais celle qu'on regarde. */
  const profilDemande = useRef({ id: null, repli: null });
  /* L'écran d'où l'on a ouvert cette fiche : le retour y ramène. « Voir le
     profil » d'un client, dans « Pour moi », ramenait au fil, et l'artisan
     perdait la demande qu'il traitait (relecture du 30/10). */
  const [origineProfilPublic, setOrigineProfilPublic] = useState('home');
  const [navHeight, setNavHeight] = useState(0);               // hauteur de la nav flottante

  /* Espace « Demandes » : l'inverse du fil, réservé aux particuliers qui publient. */
  const [decouvrirTab, setDecouvrirTab] = useState('artisans');
  const [demandes, setDemandes] = useState([]);
  const [demandeFiltre, setDemandeFiltre] = useState(null);
  /* DEUX DATES, ET C'EST VOULU.
     `demandesVuesLe` est celle qui vient de la BASE au chargement : elle ne
     bouge pas de la session, et c'est elle qui décide ce qui porte
     « Nouveau ». Sans ça, ouvrir l'onglet effacerait les badges SOUS LES
     YEUX de celui qui vient les regarder.
     `demandesVuesMaj` est posée au moment où l'on ouvre l'onglet : elle
     n'éteint que le POINT, tout de suite, et la base retient l'heure pour
     la prochaine fois. */
  const [demandesVuesLe, setDemandesVuesLe] = useState(null);
  const [demandesVuesMaj, setDemandesVuesMaj] = useState(false);
  /* Les demandes qui me sont ADRESSÉES — devis, rappels, urgences. Elles ne
     partent pas avec `loadAll()` : le démarrage est déjà le point sensible,
     et elles n'intéressent que l'artisan au moment où il ouvre l'onglet.
     Le SIGNAL, lui, est gratuit : c'est la notification que la base écrit. */
  /* Pourquoi le chargement a échoué, pour pouvoir proposer de réessayer
     plutôt que de laisser des listes vides qui ressemblent à « il n'y a
     rien ». */
  const [echecChargement, setEchecChargement] = useState(null);
  /* Une clé par message envoyé, pour retrouver SA bulle quand la réponse du
     serveur arrive — l'index dans la liste bouge, lui. */
  const compteurEnvoi = useRef(0);
  /* LE BACK-OFFICE. `admin` reste `null` tant qu'on n'a pas demandé — et on
     ne demande QU'EN OUVRANT le profil, jamais au démarrage. CLAUDE.md
     retient un repère mesuré : « 24 requêtes, et `loadAll` ne part qu'une
     fois ». Ajouter un appel sur le chemin du démarrage pour afficher un
     bouton que presque personne ne verra serait un mauvais échange. */
  const [admin, setAdmin] = useState(null);
  const adminDemande = useRef(false);
  /* L'ENTREPRISE RATTACHÉE ET LA DEMANDE DE COMPTE PRO (section 45).
     Même règle que le back-office : chargées à la PREMIÈRE ouverture du
     profil, jamais au démarrage. 'jamais' tant qu'on n'a pas demandé — et
     ce n'est PAS « aucune » : « SIRET jamais rattaché » écrit pendant le
     chargement serait faux pour tous ceux qui en ont un. */
  const [monEntreprise, setMonEntreprise] = useState(null);
  /* La dernière entreprise retirée par l'administration, quand il n'y en a
     plus d'active : « Mon entreprise » dit alors pourquoi, au lieu de
     proposer un rattachement que la base refuserait. */
  const [entrepriseRetiree, setEntrepriseRetiree] = useState(null);
  const [entrepriseEtat, setEntrepriseEtat] = useState('jamais');
  /* « MON ENTREPRISE », la fenêtre plein écran (lot 0a du devis). Montée
     UNE fois, à la racine, avec une `key` qui change à chaque ouverture :
     elle repart toujours de ce qui est en base. `section` est l'ancre où
     elle s'ouvre (`null` : en haut). Déclarés ICI, avec l'entreprise —
     une `const` lue avant sa déclaration, c'est l'écran blanc. */
  const [entrepriseOuverte, setEntrepriseOuverte] = useState(false);
  const [ouvertureEntreprise, setOuvertureEntreprise] = useState({ cle: 0, section: null });
  /* CHAQUE FERMETURE DE « MON ENTREPRISE » (lot 2b-1) : un compteur que la
     saisie d'un devis regarde pour RELIRE « ce qu'il manque pour remettre ce
     devis ». La fenêtre écrit par d'autres chemins que la file du devis (la
     fiche, les assurances, les tarifs, la preuve VIES) : sans ce signal, un
     médiateur choisi là restait signalé au retour (critique E-1). La
     FERMETURE, et pas `surEmetteur` seul : elle couvre tous ces chemins, et
     un régime inchangé ne change rien à ce que `surEmetteur` remonte. */
  const [retourEntreprise, setRetourEntreprise] = useState(0);
  const [maDemandePro, setMaDemandePro] = useState(null);
  const [demandeProEtat, setDemandeProEtat] = useState('jamais');
  /* Le SIRET avec lequel « Passer en compte professionnel » s'ouvre :
     celui de la demande en attente, quand on vient de « Revérifier ». */
  const [passerProSiret, setPasserProSiret] = useState('');
  /* Ouvert depuis une demande DÉJÀ en attente : la porte de secours n'y a
     plus de sens — une seconde demande serait refusée par la base. */
  const [passerProEnAttente, setPasserProEnAttente] = useState(false);
  const [demandesRecues, setDemandesRecues] = useState([]);
  const [demandesRecuesEtat, setDemandesRecuesEtat] = useState('jamais');
  /* Un MIROIR de l'état, parce que l'abonnement au temps réel est posé une
     fois pour toutes dans un `useEffect` : la valeur qu'il capture ne
     bougerait plus jamais. Un `ref`, lui, est toujours à jour.
     C'est le piège classique de la fermeture périmée, et il ne se voit
     qu'à l'usage — l'écran ne se rafraîchirait simplement jamais. */
  const demandesRecuesChargees = useRef(false);

  /* Compte : profil du particulier, et disponibilité SOS du professionnel. */
  const [monProfil, setMonProfil] = useState({
    nom: 'Vous', ville: '', telephone: '', email: '',
    avatarUrl: null, bannerUrl: null,
  });
  // Partenariats en cours : reçus d'un côté, envoyés de l'autre.
  const [demandesPartenariat, setDemandesPartenariat] = useState([]);
  const [partenariatsEnvoyes, setPartenariatsEnvoyes] = useState([]);
  /* Les paires où un REFUS reste en base, dans un sens ou dans l'autre (lot
     S-b) : on ne les propose plus comme candidates — la base refuserait. */
  const [partenariatsClos, setPartenariatsClos] = useState([]);
  /* LES DEMANDES REÇUES QU'ON NE PEUT PLUS ACCEPTER (lot S-b, OP020) : la
     carte garde « Refuser », perd « Accepter ». Pas de retour à l'état
     d'avant tant que rien n'a changé, qui reproposerait le même bouton.
     Mais l'ensemble SE VIDE (relecture du 26/10) à chaque relecture réussie
     de la liste, et à chaque déblocage fait ici : un blocage levé — par
     l'artisan, ou par le client, ce que l'artisan ne voit pas — laissait la
     carte avec « Refuser » pour seul geste, alors que la base acceptait. Si
     le blocage tient encore, la base redit OP020 et la carte se referme. */
  const [demandesFermees, setDemandesFermees] = useState(() => new Set());
  /* Même chose pour les PARTENARIATS qu'on ne peut plus accepter (OP020). */
  const [partenariatsFermes, setPartenariatsFermes] = useState(() => new Set());
  const [mesSos, setMesSos] = useState(null);
  /* MES TARIFS (section 47, lot T) : `null` (rien de déclaré, ou pas encore
     lu), la ligne, ou `{ echec: true }` — « je n'ai pas pu lire » ne se dit
     pas comme « il n'y en a pas ». Une seule source pour le réglage
     d'urgence, « Mes tarifs » et « Mon entreprise ». Lus pour un compte pro
     seulement. */
  const [mesTarifs, setMesTarifs] = useState(null);
  /* LA GÉNÉRATION DE « MES TARIFS » : chaque lecture de démarrage en prend
     une, et chaque écriture venue de « Mon entreprise » (`recevoirMesTarifs`)
     en prend une nouvelle. Une réponse dont la génération n'est plus la
     dernière est JETÉE. Sans elle (relecture application du 19/10/2026),
     une lecture de démarrage lente revenait APRÈS un enregistrement et
     rendait à l'écran des tarifs que l'artisan venait de retirer. */
  const generationMesTarifs = useRef(0);
  /* LES TARIFS AFFICHÉS DES AUTRES ARTISANS, par fiche, relus à chaque
     ouverture d'une fiche — pour un PARTICULIER seulement (réponse du
     propriétaire du 19/10/2026). Une clé absente : rien à montrer. */
  const [tarifsAffiches, setTarifsAffiches] = useState({});
  /* Même garde, fiche par fiche : deux ouvertures rapprochées de la même
     fiche, et seule la DERNIÈRE lecture a le droit d'écrire. */
  const generationTarifsDe = useRef({});
  /* La demande de modification des métiers en cours d'examen, s'il y en a
     une. Elle empêche d'en déposer une seconde — la base le refuse aussi. */
  const [demandeMetiers, setDemandeMetiers] = useState(null);
  /* La Place des pros : les annonces entre professionnels, et les demandes
     de particuliers auxquelles j'ai déjà répondu. */
  const [annonces, setAnnonces] = useState([]);
  const [mesReponsesDemandes, setMesReponsesDemandes] = useState(new Set());

  const [quote, setQuote] = useState({ open: false, pro: null, mode: 'devis' });
  /* Le bandeau peut ARRIVER avec le composant : « Votre compte a été
     supprimé » est dit par l'instance qui part et lu par celle qui naît
     (voir `deconnexion`). */
  const [banner, setBanner] = useState(
    () => (messageInitial ? { texte: messageInitial, erreur: false } : null),
  );
  const bannerTimer = useRef(null);

  const [aiMatches, setAiMatches] = useState(null);
  const [aiMatchLoading, setAiMatchLoading] = useState(false);
  const [aiMatchError, setAiMatchError] = useState(null);

  /* `search`, `filterMetier` et `aiQuery` vivaient ici, à la racine de
     l'application. Conséquence : CHAQUE LETTRE tapée dans « Découvrir »
     re-rendait OpusApp en entier — tous les écrans, toutes les listes.
     Mesuré au navigateur avec le processeur bridé six fois, pour imiter un
     téléphone : 219 ms par lettre. Sur un iPhone, le champ paraît
     simplement ne pas répondre, et c'est ce qui a été constaté le
     29/09/2026 sur l'assistant IA.

     Ils sont désormais DANS DecouvrirScreen : une lettre ne re-rend plus
     que cet écran-là. Rien d'autre ne les lisait. */

  const [createType, setCreateType] = useState('photo');
  /* « C'est un conseil » — une ÉTIQUETTE qui se combine à n'importe quel
     format (section 34). Elle se REMET À FAUX après chaque publication, à la
     différence de la ville : un conseil est exceptionnel, et une case restée
     cochée étiquetterait la photo de chantier suivante sans que personne ne
     l'ait demandé. */
  const [createConseil, setCreateConseil] = useState(false);
  // Où va la publication : le fil, le portfolio, ou les deux.
  const [createDestination, setCreateDestination] = useState('deux');
  // Fichiers choisis pour la publication en cours, et sa bande-son.
  const [medias, setMedias] = useState([]);

  /* La pagination du fil. `finDuFil` évite que l'écran redemande une page à
     chaque fois qu'on touche le bas alors qu'il n'y a plus rien. */
  const [finDuFil, setFinDuFil] = useState(false);
  const [chargePage, setChargePage] = useState(false);
  const [rafraichit, setRafraichit] = useState(false);

  /* Signalement : une seule modale pour toute l'application. Chaque écran
     lui dit QUOI est signalé ; elle s'occupe du reste. */
  const [aSignaler, setASignaler] = useState(null);
  /* Quel texte légal est affiché (mentions / cgu / confidentialite). */
  const [texteLegal, setTexteLegal] = useState('cgu');
  /* Les textes légaux doivent être lisibles AVANT d'avoir un compte : c'est
     une exigence des magasins d'applications, et c'est logique — on ne peut
     pas accepter des conditions qu'on n'a pas pu lire. */
  const [legalAvantConnexion, setLegalAvantConnexion] = useState(null);
  const [musique, setMusique] = useState(null);
  // Progression de l'envoi : { index, total, part } ou null.
  const [envoi, setEnvoi] = useState(null);
  // Dernier refus, affiché sur l'écran Publier jusqu'au prochain essai.
  const [erreurPublication, setErreurPublication] = useState(null);
  const [createMetier, setCreateMetier] = useState(METIER_PAR_DEFAUT);
  const [createVille, setCreateVille] = useState('');

  /* Une confirmation se lit en trois secondes : « Profil enregistré. » Un
     échec, non — il porte un motif technique, et c'est justement lui qui
     sert. Il reste donc neuf secondes, en rouge, et se ferme d'une touche. */
  const showBanner = (msg, erreur = false) => {
    /* Le bandeau sort en HAUT de l'écran, et on regarde rarement le haut de
       l'écran quand on vient d'appuyer en bas. La vibration est souvent la
       seule chose qui prévient — surtout pour un échec. Voir la doctrine
       dans `src/lib/retour.js` : elle passe toute par ici, donc elle ne se
       disperse pas dans trente fichiers. */
    if (erreur) retour.echec(); else retour.reussite();
    /* ET À VOIX HAUTE. `accessibilityLiveRegion` n'existe que sur Android :
       sur iPhone, un échec passait complètement inaperçu pour qui se sert
       de VoiceOver — on appuyait sur « Publier », on n'entendait rien, on
       recommençait. */
    retour.annoncer(msg);
    setBanner({ texte: msg, erreur });
    if (bannerTimer.current) clearTimeout(bannerTimer.current);
    bannerTimer.current = setTimeout(() => setBanner(null), erreur ? 9000 : 3000);
  };
  const showErreur = (msg) => showBanner(msg, true);

  useEffect(() => () => { if (bannerTimer.current) clearTimeout(bannerTimer.current); }, []);

  /* Le message hérité de l'instance précédente : posé dès le premier
     rendu par `useState`, il lui faut encore sa minuterie et sa voix pour
     VoiceOver. `messageInitial` ne change pas pendant la vie de cette
     instance — la suivante naîtra avec le sien —, donc cet effet ne court
     qu'une fois. */
  useEffect(() => {
    if (!messageInitial) return;
    retour.annoncer(messageInitial);
    bannerTimer.current = setTimeout(() => setBanner(null), 3000);
  }, [messageInitial]);

  /* ---------- chargement (démo ou Supabase) ---------- */
  /**
   * ON ENTRE DANS L'APPLICATION DÈS QUE LA SESSION EST VALIDE.
   *
   * Avant, `setUserType` et `setScreen('home')` étaient à la FIN, après
   * `loadAll()`. Sans réseau, le chargement échouait, les deux lignes
   * n'étaient jamais atteintes, et un artisan déjà connecté se retrouvait
   * devant « Choisissez votre profil » — comme s'il n'avait pas de compte.
   *
   * Désormais la session ouvre la porte, et l'échec de chargement se
   * traite À L'INTÉRIEUR : on voit ses écrans, on lit « pas de
   * connexion », et on peut réessayer. C'est la différence entre une
   * application qui attend le réseau et une application qui en dépend.
   */
  const start = useCallback(async (type) => {
    /* La purge de T23 (2c-4a), avant tout : le compte qui entre ne trouve
       aucun fichier préparé par le précédent. */
    purgerLesFichiersPrepares();
    setLoading(true);
    try {
      await api.ensureSession();
      /* La porte, ici et pas plus bas. */
      setUserType(type);
      setScreen('home');
      setEchecChargement(null);
      /* Un changement de compte ou de type remet l'entreprise et la demande
         à « pas encore lues » : celles d'avant appartenaient à un autre
         état du compte. */
      setMonEntreprise(null);
      setEntrepriseEtat('jamais');
      setMaDemandePro(null);
      setDemandeProEtat('jamais');
      /* Même règle pour les tarifs : ceux lus en particulier ne doivent pas
         rester à l'écran d'un compte devenu pro, ni l'inverse. Et pour un
         pro, l'état dit dès MAINTENANT qu'ils sont en cours de lecture :
         l'écran s'ouvre avant `loadAll`, et `null` voudrait dire « rien de
         déclaré » à qui ouvrirait « Modifier mon profil » entre-temps. Une
         génération nouvelle : une lecture de la session d'avant ne peut
         plus rien écrire. */
      generationMesTarifs.current += 1;
      setMesTarifs(type === 'pro' ? { chargement: true } : null);
      setTarifsAffiches({});
      /* AVEC UN DÉLAI, et ce n'est pas une précaution théorique : sans lui,
         une base injoignable laissait l'application figée sur son squelette
         de démarrage pour toujours. Une requête qui ne revient jamais
         n'atteint jamais la ligne suivante, et aucun `catch` n'y peut rien.
         Mesuré en coupant la liaison le 01/10/2026.

         ET AVEC UN SECOND ESSAI, ajouté le 02/10/2026. Le propriétaire a
         vu « Le chargement a échoué » pendant que la couche API de Supabase
         REDÉMARRAIT — aucune requête refusée, personne au bout du fil. Il a
         dû fermer et rouvrir l'application ; or rouvrir, côté réseau, c'est
         exactement redemander. L'application le fait donc elle-même, une
         fois, et une seule. */
      const data = await avecReprise(() => api.loadAll(), { quoi: 'La base' });
      setPros(data.pros);
      setPosts(data.posts);
      setFinDuFil(!!data.finDuFil);
      /* LES CHANTIERS DES PUBLICATIONS CHARGÉES — une seule requête pour
         toute la page, et aucune tant qu'aucune publication n'appartient à
         un chantier. On ne touche PAS à `fil_filtre()` : lui ajouter une
         jointure voudrait dire changer sa signature, donc la surcharger, et
         le fil tomberait sur « is not unique » (leçon du lot C). */
      api.chantiersDeCesPosts(data.posts).then(rangerChantiers).catch(() => {});
      setConversations(data.conversations);
      setDemandes(data.demandes || []);
      setDemandesVuesLe(data.demandesVuesLe || null);
      setDemandesVuesMaj(false);
      setMesSos(data.mesSos || null);
      setNotifications(data.notifications);
      setFollowingIds(new Set(data.followingIds));
      setSavedIds(new Set(data.savedIds));
      setDemandesPartenariat(data.demandesPartenariat || []);
      setPartenariatsEnvoyes(data.partenariatsEnvoyes || []);
      setPartenariatsClos(data.partenariatsClos || []);
      setPartenariatsFermes(new Set());
      /* Une demande de modification des métiers déjà déposée doit réapparaître
         à la reconnexion, sinon l'artisan la redépose et la base la refuse. */
      if (type === 'pro') {
        /* LA RÉPARATION DE FICHE A ÉTÉ RETIRÉE LE 15/10/2026 (section 45).
           Elle recréait une fiche depuis l'application, sans entreprise, en
           relisant des métadonnées que le client réécrit à volonté. La base
           refuse désormais cet INSERT (OP010) : toute fiche naît dans une
           fonction de la base qui exige une entreprise trouvée au
           répertoire Sirene. Un compte pro sans fiche ne se « répare » donc
           plus ici — il n'en existe qu'un sur la vraie base, une session
           anonyme du 14/09 que le propriétaire supprimera. */

        /* MA fiche complète : mon portfolio et ma présentation s'affichent
           sur mon propre profil, qui n'est pas la page publique. */
        try {
          const moiComplet = await api.chargerProfilPro(api.getUserId());
          if (moiComplet) {
            setPros((ps) => (ps[api.getUserId()]
              ? { ...ps, [api.getUserId()]: { ...ps[api.getUserId()], ...moiComplet, portfolioCharge: true } }
              : ps));
          }
        } catch (e) { /* la fiche légère suffit à afficher l'écran */ }

        /* MES TARIFS — dans la branche PRO seulement : un particulier n'en a
           pas, et la lecture ne part pas pour lui. Une requête de plus au
           démarrage d'un artisan ; aucune pour un particulier. Un échec est
           DIT (`{ echec: true }`), jamais confondu avec « aucun tarif ».

           ET ELLE N'EST PAS ATTENDUE (relecture application du 19/10/2026) :
           le démarrage n'a pas besoin de mes tarifs pour ouvrir l'écran, et
           une requête qui ne revient jamais laissait l'artisan sur le
           squelette de démarrage POUR TOUJOURS — l'incident du 01/10. Elle
           part donc à côté, AVEC un délai, et pendant qu'elle court l'état
           le DIT (`{ chargement: true }`) : `null` voudrait dire « rien de
           déclaré », et le réglage d'urgence affirmait « vos tarifs ne sont
           pas affichés » d'un artisan dont les tarifs l'étaient. */
        {
          generationMesTarifs.current += 1;
          const generation = generationMesTarifs.current;
          const recevoir = (t) => { if (generationMesTarifs.current === generation) setMesTarifs(t); };
          setMesTarifs({ chargement: true });
          const lecture = api.mesTarifs();
          /* La réponse, MÊME TARDIVE, corrige l'écran : au bout du délai on
             dit « n'ont pas pu être lus », et si elle arrive ensuite — sans
             qu'une écriture soit passée entre-temps —, c'est elle qui a
             raison. */
          lecture.then((t) => recevoir(t)).catch(() => {});
          avecDelai(lecture, 8000, 'La base').catch(() => recevoir({ echec: true }));
        }

        try { setDemandeMetiers(await api.chargerDemandeMetiers()); }
        catch (e) { setDemandeMetiers(null); }
        try { setAnnonces(await api.chargerAnnonces()); }
        catch (e) { setAnnonces([]); }
        try { setMesReponsesDemandes(new Set(await api.mesReponsesDemandes())); }
        catch (e) { setMesReponsesDemandes(new Set()); }
      }
      // Sans ça, un particulier qui se reconnecte s'appelle « Vous ».
      if (data.monCompte && data.monCompte.nom) {
        setMonProfil((p) => ({ ...p, ...data.monCompte }));
      }
      setEchecChargement(null);
    } catch (e) {
      /* Si la session elle-même n'a pas pu s'ouvrir, on n'est entré nulle
         part : il faut le dire et laisser l'écran d'accueil. Sinon, on est
         DEDANS, et c'est le contenu qui manque — pas le compte. */
      setEchecChargement(estUnProblemeDeReseau(e) ? 'reseau' : 'autre');
      /* `rienAffiche` (09/12/2026, relecture COMP-3) : au démarrage, rien
         n'est encore chargé — « ce qui est déjà affiché reste lisible »
         serait faux, comme l'était « votre dernière visite » de la bande. */
      showErreur(messageClair(e, 'Chargement impossible', { rienAffiche: true }));
      /* La lecture de mes tarifs n'est jamais partie : « en cours » ne
         serait plus vrai. On dit qu'elle n'a pas pu se faire. */
      if (type === 'pro') {
        generationMesTarifs.current += 1;
        setMesTarifs({ echec: true });
      }
    }
    setLoading(false);
  }, []);

  /* LA PURGE DU MONTAGE (2c-4a, T23) : au démarrage, et à chaque
     remontage après une déconnexion — avec ou sans session. */
  useEffect(() => { purgerLesFichiersPrepares(); }, []);

  /* Une session déjà ouverte sur ce téléphone évite de redemander le mot de passe. */
  useEffect(() => {
    let vivant = true;
    (async () => {
      try {
        /* DEUX TEMPS, ET C'EST TOUT L'INTÉRÊT.
           D'abord ce que le téléphone sait tout seul : la session et le
           type de compte, lus localement, sans réseau. Ensuite seulement on
           demande à la base de confirmer — et si elle ne répond pas, on est
           DÉJÀ entré. Avant, les deux étaient collés : sans réseau, un
           artisan connecté se retrouvait devant « Choisissez votre
           profil », comme s'il n'avait pas de compte. */
        const locale = await api.sessionLocale();
        if (locale && vivant) {
          await start(locale.userType);
          /* La confirmation, en arrière-plan. Elle ne bloque plus rien. */
          avecDelai(api.restoreSession(), 8000, 'La base')
            .then((s2) => { if (s2 && vivant && s2.userType !== locale.userType) start(s2.userType); })
            .catch(() => {});
        }
      } catch (e) {
        // pas de session valide : on montre l'écran d'accueil
      } finally {
        /* `finally` et pas après le `catch` : si une promesse n'aboutit
           jamais, on n'arrive pas non plus au `catch`. C'est le délai
           ci-dessus qui garantit qu'on y arrive — les deux vont ensemble. */
        if (vivant) setDemarrage(false);
      }
    })();
    return () => { vivant = false; };
  }, [start]);

  /* ---------- création de compte et connexion ---------- */
  const choisirType = (type) => {
    // En mode démo, il n'y a pas de compte : on entre directement.
    if (!hasSupabase) { start(type); return; }
    setTypeChoisi(type);
  };

  /**
   * Inscription.
   *
   * CE QUI A CHANGÉ LE 05/10/2026, ET POURQUOI C'EST PLUS COURT
   * -----------------------------------------------------------
   * Cette fonction créait elle-même la fiche professionnelle et
   * enregistrait les CGU — après le `return` du cas « confirmation par
   * e-mail ». Les deux étaient donc perdus dès que la confirmation était
   * demandée, et l'artisan se retrouvait avec un demi-compte : un compte
   * `pro` sans fiche, qui n'apparaît nulle part et ne reçoit rien.
   *
   * Les deux moitiés viennent maintenant de la BASE, qui les crée ensemble
   * à partir des métadonnées (section 31 de `schema.sql`). Il ne reste ici
   * qu'à envoyer le formulaire.
   */
  const handleSignUp = async ({
    email, motDePasse, nom, entreprise, metiers, cguVersion,
    ville, codePostal, codeInsee, latitude, longitude,
    inscription = 'particulier', siret = null, demandePro = null, message = null,
  }) => {
    /* LE SIRET SE REVÉRIFIE JUSTE AVANT DE CRÉER LE COMPTE (section 45).
       La réponse sort du cache de la fonction Edge, sans délai. Elle
       transforme le message muet de GoTrue — « Database error saving new
       user », HTTP 500, quand la base refuse le compte — en une issue
       PRÉCISE : la preuve a expiré pendant qu'on remplissait le formulaire,
       ou quelqu'un vient de prendre l'entreprise. L'écran revient alors au
       SIRET et le dit. */
    if (inscription === 'pro') {
      const r = await api.verifierSiret(siret);
      if (!r || r.issue !== 'ok') {
        return { reverification: { ...(r || { issue: 'service_indisponible' }), pour: chiffresSeuls(siret) } };
      }
    }

    /* LE LIEU SE COMPLÈTE AVANT DE CRÉER LE COMPTE — 05/10/2026.
       PostgreSQL ne sait pas appeler la Base Adresse Nationale, donc le
       déclencheur qui crée les deux fiches ne peut pas placer le compte sur
       une carte. Même endroit et même raison que l'enregistrement du profil
       et la publication d'une annonce : là où il y a déjà une attente
       visible. Et l'échec ne bloque rien : sans coordonnées, on n'apparaît
       pas dans une recherche par secteur ; sans compte, nulle part. */
    let lieu = { ville, codePostal, codeInsee, latitude, longitude };
    if (ville) {
      try {
        lieu = await completerLieu({
          affichage: ville, codePostal, codeInsee, latitude, longitude,
        });
      } catch { /* on crée le compte sans coordonnées */ }
    }
    const { session } = await api.signUp({
      email, password: motDePasse,
      /* LE TYPE EFFECTIF, jamais `typeChoisi`. La porte de secours part du
         bouton « Je suis un professionnel », et crée pourtant un compte
         PARTICULIER : démarrer en pro sur ce compte affichait, mesuré par
         la relecture, « Ce compte est un compte particulier » en rouge au
         premier écran, et une interface pro qui ne pouvait rien faire. */
      userType: inscription === 'pro' ? 'pro' : 'particulier',
      nom, entreprise, metiers, cguVersion,
      ville, codePostal: lieu.codePostal || codePostal || null,
      latitude: lieu.latitude || null,
      longitude: lieu.longitude || null,
      siret: inscription === 'pro' ? siret : null,
      demandePro: inscription === 'secours' ? demandePro : null,
    });
    if (!session) {
      if (inscription === 'secours' && message && message.trim()) {
        try {
          await AsyncStorage.setItem(CLE_MESSAGE_DEMANDE, JSON.stringify({
            email: String(email || '').trim().toLowerCase(),
            message: message.trim(),
          }));
          return { confirmationRequise: true, messageEnAttente: true };
        } catch {
          /* Un stockage illisible ne coûte pas le compte : l'écran dira
             seulement que le message n'est pas parti. */
          return { confirmationRequise: true, messagePerdu: true };
        }
      }
      return { confirmationRequise: true };
    }

    /* Le MESSAGE de la demande ne voyage pas dans les métadonnées (elles
       suivent chaque jeton, hors de l'export RGPD) : il s'ajoute ici, une
       fois le compte ouvert. Un échec ne coûte pas le compte, et se dit. */
    if (inscription === 'secours' && message && message.trim()) {
      try {
        await api.completerMaDemandePro({ message: message.trim() });
      } catch (e) {
        showErreur(messageClair(e, 'Votre message n’a pas pu être joint à la demande'));
      }
    }
    await start(inscription === 'pro' ? 'pro' : 'particulier');
    return {};
  };

  const handleSignIn = async ({ email, motDePasse }) => {
    const { userType: type } = await api.signIn({ email, password: motDePasse });
    await start(type || typeChoisi);
  };

  /** Mon compte professionnel : le mien s'il existe, sinon le premier de la liste. */
  const myProId = pros[api.getUserId()] ? api.getUserId() : Object.keys(pros)[0];
  /* MA FICHE, pour savoir quelles publications sont les miennes — `null`
     chez un particulier, et jamais « la première venue » sur la vraie base
     (`src/lib/ma-fiche.js` dit pourquoi). Sur sa propre publication, un
     artisan ne voit ni « Suivre » ni « Contacter » : décidé le 26/10/2026. */
  const maFicheId = maFiche({ userType, pros, userId: api.getUserId(), mode: api.mode });

  /**
   * MES CHANTIERS EN COURS — ceux que l'écran de publication propose.
   *
   * Dérivés du dictionnaire, jamais recopiés dans un second état : deux
   * listes pour une seule vérité finissent toujours par se contredire,
   * c'est la leçon des voyants du 04/10.
   */
  const mesChantiers = useMemo(
    () => Object.values(chantiers)
      /* `String(…)` des DEUX côtés, et ce n'est pas de la prudence : en mode
         démonstration `myProId` vient de `Object.keys(pros)[0]`, qui rend
         TOUJOURS une chaîne, alors que les chantiers d'exemple portent un
         identifiant numérique. Un `===` strict rendait donc une liste vide,
         et le bloc « Mes chantiers » ne s'affichait JAMAIS sans fichier
         `.env` — trouvé au navigateur, pas en relisant. `mesPublications`
         tenait déjà cette garde. */
      .filter((c) => String(c.proId) === String(myProId))
      .sort((a, b) => (a.statut === 'en_cours' ? 0 : 1) - (b.statut === 'en_cours' ? 0 : 1)),
    [chantiers, myProId],
  );
  const mesChantiersEnCours = mesChantiers.filter((c) => c.statut === 'en_cours');

  /**
   * LES CHANTIERS D'UN ARTISAN, à l'ouverture de sa fiche.
   *
   * Une requête de plus, et seulement quand on ouvre une fiche — pas au
   * démarrage. La règle du fil : on ne télécharge pas cinq cents dossiers
   * pour en regarder un.
   */
  const chargerChantiersDuPro = useCallback(async (proId) => {
    if (!proId) return;
    try { rangerChantiers(await api.chantiersDuPro(proId)); }
    catch { /* la fiche reste utilisable sans sa bande */ }
  }, [rangerChantiers]);

  /**
   * LES TARIFS AFFICHÉS D'UN ARTISAN, à CHAQUE ouverture de sa fiche.
   *
   * Comme ses chantiers, et pas comme son portfolio : `portfolioCharge`
   * empêcherait toute relecture, et un artisan qui éteint ses tarifs
   * resterait affiché, pour la session, chez qui avait déjà ouvert sa
   * fiche — pendant que la carte SOS, relue à chaque recherche, dirait le
   * contraire. Succès : la ligne, ou `null`. Échec : la clé est RETIRÉE —
   * aucun bloc, et jamais un ancien tarif.
   *
   * Appelée pour un PARTICULIER seulement (`viewProfile` le garde) : la
   * base ne rend rien à un compte pro, et la démonstration ne doit pas
   * montrer à un artisan ce que la vraie base lui refuse.
   */
  const chargerTarifsDuPro = useCallback(async (proId) => {
    if (!proId) return;
    const retirer = () => setTarifsAffiches((m) => {
      if (!(proId in m)) return m;
      const reste = { ...m };
      delete reste[proId];
      return reste;
    });
    /* LA CLÉ PART DÈS L'OUVERTURE, pas à la réponse (relecture application
       du 19/10/2026) : sinon la fiche montrait l'ANCIEN tarif pendant
       toute la relecture — et pour toujours si elle ne revenait pas — d'un
       artisan qui venait peut-être de cesser de les afficher. Pas de bloc
       tant que la réponse n'est pas là ; un délai pour qu'elle arrive. */
    retirer();
    const generation = (generationTarifsDe.current[proId] || 0) + 1;
    generationTarifsDe.current[proId] = generation;
    const derniere = () => generationTarifsDe.current[proId] === generation;
    try {
      const t = await avecDelai(api.tarifsAffichesDe(proId), 8000, 'La base');
      if (derniere()) setTarifsAffiches((m) => ({ ...m, [proId]: t }));
    } catch {
      if (derniere()) retirer();
    }
  }, []);

  /* CE QUE « MON ENTREPRISE » VIENT DE LIRE OU D'ÉCRIRE de mes tarifs. Une
     génération NOUVELLE : la lecture de démarrage, si elle traîne encore,
     ne pourra plus écraser cette valeur fraîche. */
  const recevoirMesTarifs = useCallback((t) => {
    generationMesTarifs.current += 1;
    setMesTarifs(t);
  }, []);

  /**
   * CRÉER UN CHANTIER, et le choisir aussitôt.
   *
   * L'enchaînement compte : on vient de le nommer parce qu'on s'apprête à
   * publier dedans. Le laisser à « Aucun » obligerait à le rechoisir juste
   * après, et c'est exactement le genre de pas de plus qu'on oublie.
   */
  const creerChantier = async ({ titre, ville }) => {
    try {
      const c = await api.creerChantier({ titre, ville });
      if (c) {
        rangerChantiers([c]);
        setCreateChantier(c.id);
      }
      setFeuilleChantier(false);
      showBanner(hasSupabase ? 'Chantier créé.' : 'Chantier créé (démonstration).');
    } catch (e) {
      showErreur(messageClair(e));
    }
  };

  /**
   * TERMINER UN CHANTIER, OU LE ROUVRIR — un seul chemin pour les deux.
   *
   * Il reste visible dans les deux cas : il cesse seulement d'être « en
   * cours », donc l'écran de publication ne le propose plus. Et la bascule
   * est volontaire : terminer d'un appui sans pouvoir revenir en arrière
   * laisserait un chantier clos par erreur, sans aucune porte.
   */
  const basculerStatutChantier = async (chantier) => {
    const vers = chantier.statut === 'en_cours' ? 'termine' : 'en_cours';
    try {
      const c = await api.changerStatutChantier(chantier.id, vers);
      if (c) {
        rangerChantiers([c]);
        setChantierOuvert(c);
      }
      showBanner(vers === 'termine'
        ? 'Chantier marqué terminé.'
        : 'Chantier rouvert : il revient dans « en cours ».');
    } catch (e) {
      showErreur(messageClair(e));
    }
  };

  /**
   * DEMANDER LE RÉCIT À L'AGENT (section 39).
   *
   * Il rend un TEXTE, et rien de plus : l'écran le met dans un champ,
   * l'artisan le lit, et c'est lui qui publie. « L'agent écrit, l'artisan
   * publie » est la première permission du §4 — rien ne part sur une
   * vitrine publique sans qu'un humain l'ait relu.
   *
   * Le métier part avec : « dépose » et « enduit » n'appartiennent pas au
   * même chantier, et l'agent doit garder le vocabulaire de celui qui
   * parle.
   */
  const ecrireRecitChantier = async () => {
    if (!chantierOuvert) return '';
    const fiche = pros[chantierOuvert.proId] || {};
    return aiRecitChantier({
      chantierId: chantierOuvert.id,
      titre: chantierOuvert.titre,
      ville: chantierOuvert.ville,
      metier: nomMetier((fiche.metiers && fiche.metiers[0]) || fiche.metier || ''),
      etapes: etapesPourLeRecit(publicationsChantier),
    });
  };

  /** …et l'enregistrer, une fois qu'il l'a lu. Une chaîne vide le retire. */
  const enregistrerRecitChantier = async (texte) => {
    if (!chantierOuvert) return;
    const c = await api.enregistrerRecit(chantierOuvert.id, texte);
    if (c) {
      rangerChantiers([c]);
      setChantierOuvert(c);
    }
    showBanner(texte
      ? 'Récit publié sur la page du chantier.'
      : 'Récit retiré.');
  };

  /**
   * OUVRIR UN CHANTIER. Les publications arrivent dans l'ordre où elles
   * ont été faites — c'est le seul écran d'Opus qui remonte le temps à
   * l'endroit, parce qu'une histoire ne se raconte pas à l'envers.
   */
  const ouvrirChantier = async (chantier) => {
    if (!chantier) return;
    setChantierOuvert(chantier);
    setPublicationsChantier([]);
    setChantierCharge(false);
    setScreen('chantier');
    try {
      setPublicationsChantier(await api.publicationsDuChantier(chantier.id));
    } catch (e) {
      showErreur(messageClair(e));
    } finally {
      setChantierCharge(true);
    }
  };

  /* MES CHANTIERS, dès que je suis identifié. Ils ne viennent pas du fil :
     un chantier tout neuf, sans aucune publication, doit quand même
     apparaître dans l'écran de publication — sinon on le crée et on ne le
     retrouve pas. */
  useEffect(() => {
    if (!myProId || userType !== 'pro') return undefined;
    /* `vivant` : si l'écran est démonté pendant la requête — on se
       déconnecte, on ferme —, on ne pose plus rien. Poser un état après le
       démontage ne casse rien de visible, et c'est exactement pour ça que
       ça traîne longtemps avant d'être remarqué. */
    let vivant = true;
    api.chantiersDuPro(myProId)
      .then((liste) => { if (vivant) rangerChantiers(liste); })
      .catch(() => { /* la liste reste vide, on ne bloque pas l'écran */ });
    return () => { vivant = false; };
  }, [myProId, userType, rangerChantiers]);

  /* « L'AGENT VIENT DE TRAVAILLER » — un seul témoin, posé une seule fois.
     La porte est dans `src/lib/ai.js` : toutes les actions y passent, et
     celles qui viendront aussi. Brancher chaque écran aurait voulu dire
     cinq branchements aujourd'hui et un oubli silencieux au prochain lot.

     `surTravailAgent` rend sa propre fonction de désinscription, donc le
     tableau de dépendances est vide : il n'y a rien qui change. */
  useEffect(() => { ecranCourant.current = screen; }, [screen]);
  useEffect(() => surTravailAgent(() => {
    setEcranAuTravail(ecranCourant.current);
    setAgentATravaille(true);
  }), []);

  /** Ma photo, d'où qu'elle vienne : fiche pro pour un artisan, compte sinon. */
  const monAvatar = userType === 'pro' && pros[myProId]
    ? pros[myProId].avatarUrl
    : monProfil.avatarUrl;

  /**
   * Toucher une vidéo dans le fil l'ouvre en plein écran, sur elle-même.
   *
   * Dans le fil, une vidéo filmée debout n'est vue qu'en partie et reste
   * muette : c'est un aperçu. Le plein écran, lui, la montre entière, avec le
   * son. Renvoyer au début de la liste ferait perdre celle qu'on regardait.
   *
   * LA SEULE PORTE VERS LE PLEIN ÉCRAN PAR UN APPUI (relecture du lot S-c,
   * 30/10) : le fil, la page d'une publication, « Mes publications » et
   * l'étape d'un chantier passent tous par ici. La page d'une publication
   * n'y arrivait pas — l'appui posait le mode vidéo sans quitter la page, et
   * rien ne bougeait. Et c'est l'OBJET qui part, pas son identifiant : la
   * vidéo touchée peut ne pas être dans la page du fil chargée.
   */
  const ouvrirVideoEnGrand = (post) => {
    if (!post) return;
    setVideoCible(post);
    setFeedMode('video');
    setOpenCommentsId(null);
    setCommentaireCible(null);
    setScreen('home');
  };


  /* ---------- actions publication ---------- */
  /* UNE PUBLICATION, PARTOUT OÙ ELLE EST AFFICHÉE — lot S-c, 30/10/2026.
     Le fil, la page d'une publication, « Mes publications » : trois copies
     de la même publication, et chaque geste (aimer, commenter, corriger,
     remettre en avant) doit les toucher TOUTES. Une seule fonction, sinon
     la copie de demain sera oubliée.

     LA QUATRIÈME COPIE EST « MES CONSEILS », et elle n'est PAS ici : un
     conseil de la fiche ne porte que ce qu'elle affiche (identifiant,
     format, texte, image, âge), sans commentaires ni « j'aime » — lui
     appliquer un changement du fil le casserait. Le seul geste qui la
     change est la correction du texte, et c'est `majMesConseils`, appelée
     par `modifierPublication` (relecture du 30/10 : l'ancien texte restait
     sous « Mes conseils » jusqu'au redémarrage). */
  const majPost = (id, changement) => {
    const meme = (p) => p && String(p.id) === String(id);
    setPosts((ps) => ps.map((p) => (meme(p) ? changement(p) : p)));
    setPublicationOuverte((p) => (meme(p) ? changement(p) : p));
    setMesPubs((m) => (m.liste.some(meme)
      ? { ...m, liste: m.liste.map((p) => (meme(p) ? changement(p) : p)) }
      : m));
  };
  const majMesConseils = (id, champs) => {
    if (!myProId) return;
    const meme = (c) => c && String(c.id) === String(id);
    setPros((ps) => {
      const fiche = ps[myProId];
      if (!fiche || !(fiche.conseils || []).some(meme)) return ps;
      return {
        ...ps,
        [myProId]: {
          ...fiche,
          conseils: fiche.conseils.map((c) => (meme(c) ? { ...c, ...champs } : c)),
        },
      };
    });
  };
  /* La copie la plus FRAÎCHE d'une publication : la page ouverte d'abord,
     puis le fil, puis « Mes publications ». */
  const trouverPost = (id) => {
    const meme = (p) => p && String(p.id) === String(id);
    if (meme(publicationOuverte)) return publicationOuverte;
    return posts.find(meme) || mesPubs.liste.find(meme) || null;
  };

  /* La décision AVANT la mise à jour : une variable posée DANS la fonction
     de mise à jour de React ne l'est que si React l'exécute tout de suite
     (la leçon de « Suivre », 26/10). */
  const toggleLike = (id) => {
    const actuel = trouverPost(id);
    if (!actuel) return;
    const liked = !actuel.liked;
    majPost(id, (p) => (p.liked === liked
      ? p
      : { ...p, liked, likes: (p.likes || 0) + (liked ? 1 : -1) }));
    api.setLike(id, liked).catch(() => showErreur("Le j'aime n'a pas pu être enregistré."));
  };

  const toggleSave = (id) => {
    let saved = false;
    setSavedIds((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id); else { n.add(id); saved = true; }
      return n;
    });
    api.setSaved(id, saved).catch(() => {});
  };

  const hidePost = (id) => setHiddenIds((s) => new Set(s).add(id));
  /**
   * La page suivante du fil, quand on arrive en bas.
   *
   * `chargePage` sert de verrou : une liste peut appeler `onEndReached`
   * plusieurs fois de suite pendant un défilement rapide, et sans lui on
   * demanderait trois fois la même page.
   */
  const chargerPlusDeFil = async () => {
    if (chargePage || finDuFil || posts.length === 0) return;
    const dernier = posts[posts.length - 1];
    if (!dernier || !dernier.curseur) { setFinDuFil(true); return; }

    setChargePage(true);
    try {
      const { posts: suite, fin } = await api.chargerPageFil({
        curseur: dernier.curseur,
        filtre: argumentsDuFil(filtreFil, {
          abonnements: feedTab === 'abonnements', videos: feedMode === 'video',
        }),
      });
      /* On écarte ce qu'on a déjà : si quelqu'un publie entre deux pages, la
         même publication peut revenir. Mieux vaut un doublon écarté qu'un
         doublon affiché.

         Et une page qui n'apporte RIEN laisse la liste telle quelle
         (15/10/2026) : la même liste plutôt qu'une copie identique. Ce
         n'est PAS, à lui seul, un rendu évité — une relecture l'a montré :
         `setFinDuFil` et `setChargePage` redessinent l'application de toute
         façon, et le fil reçoit un tableau filtré neuf à chaque rendu.
         Le vrai gain demande des rappels stables et un fil mémorisé
         (correction 6 du plan du 15/10, pas encore faite). */
      setPosts((ps) => {
        const connus = new Set(ps.map((x) => String(x.id)));
        const neuves = suite.filter((x) => !connus.has(String(x.id)));
        return neuves.length ? [...ps, ...neuves] : ps;
      });
      setFinDuFil(fin);
    } catch (e) {
      showErreur('La suite du fil n’a pas pu être chargée.');
    }
    setChargePage(false);
  };

  /** Tirer vers le bas : on recharge la première page, rien d'autre. */
  const rafraichirFil = async () => {
    setRafraichit(true);
    try {
      const { posts: page, fin } = await api.chargerPageFil({
        filtre: argumentsDuFil(filtreFil, {
          abonnements: feedTab === 'abonnements', videos: feedMode === 'video',
        }),
      });
      setPosts(page);
      setFinDuFil(fin);
    } catch (e) {
      showErreur('Le fil n’a pas pu être rafraîchi.');
    }
    setRafraichit(false);
  };

  /**
   * LA SEULE PORTE QUI CHANGE CE QU'ON VOIT DANS LE FIL.
   *
   * Filtre, « Fil / Vidéos », « Tout / Abonnements » : les trois
   * passent par ici, parce que les trois sont la même chose — une question
   * posée à la base. Avant, les deux derniers filtraient À L'ÉCRAN les
   * vingt publications déjà téléchargées : avec mille artisans, les vingt
   * dernières publications de toute la France n'en contiennent AUCUNE de
   * vos abonnements, et l'onglet affiche une page vide.
   *
   * On passe les trois valeurs en ARGUMENT plutôt que de lire l'état :
   * `setFeedTab(x)` puis `rechargerFil()` lirait l'ANCIEN onglet — un état
   * React ne change pas dans la foulée de l'appel qui l'a posé. C'est
   * exactement le piège de la réponse à une annonce, le 04/10.
   */
  /* Rend la page reçue, ou `null` si le chargement a échoué. `silencieux` :
     l'appelant dit lui-même ce qui s'est passé (la remise en avant, qui a
     RÉUSSI même si le fil ne se recharge pas). */
  const changerCeQuOnVoit = async ({
    filtre = filtreFil, mode = feedMode, tab = feedTab, silencieux = false,
  } = {}) => {
    setFiltreFil(filtre);
    setFeedMode(mode);
    setFeedTab(tab);
    if (mode !== feedMode) setVideoCible(null);

    setChargePage(true);
    let page = null;
    try {
      const reponse = await api.chargerPageFil({
        filtre: argumentsDuFil(filtre, {
          abonnements: tab === 'abonnements', videos: mode === 'video',
        }),
      });
      page = reponse.posts;
      setPosts(page);
      setFinDuFil(reponse.fin);
    } catch (e) {
      if (!silencieux) showErreur(messageClair(e, 'Le fil n’a pas pu être chargé.'));
    }
    setChargePage(false);
    return page;
  };

  /* LES TROIS ENVELOPPES SONT DÉCLARÉES ICI, ET PAS PLUS HAUT.
     Elles appellent `changerCeQuOnVoit` : écrites au-dessus, elles liraient
     une `const` avant sa déclaration. Ça fonctionne — elles ne sont
     appelées qu'au doigt —, et ce projet a quand même perdu deux écrans
     blancs sur cette famille d'erreur (`noop`, puis les trois voyants).
     L'ordre du fichier est la seule chose qui l'empêche vraiment. */

  /* Bascule manuelle Fil / Vidéos : on oublie la vidéo visée, sinon le fil
     rouvrirait toujours au même endroit. Et on repasse par la porte unique,
     parce que « Vidéos » est un filtre comme les autres depuis le
     05/10/2026 : il est appliqué par la base, pas sur ce qui revient. */
  const changerFeedMode = (mode) => { changerCeQuOnVoit({ mode }); };

  /* Même raison pour « Tout » / « Abonnements ». Deux façons d'arriver
     au même écran doivent faire exactement le même travail — c'est la leçon
     du glissement de Découvrir, le 04/10. */
  const changerFeedTab = (tab) => { changerCeQuOnVoit({ tab }); };

  /* LE MESSAGE EN ATTENTE part à la première connexion du compte qui l'a
     écrit — et de lui seul : un téléphone partagé ne doit pas joindre le
     message de l'un à la demande de l'autre. Sans demande ouverte (elle a
     été tranchée, ou n'a pas pu naître), il n'a plus nulle part où aller :
     on le retire. Toute autre panne le garde pour la fois suivante. */
  useEffect(() => {
    if (userType !== 'particulier' || !monProfil.email) return undefined;
    let vivant = true;
    AsyncStorage.getItem(CLE_MESSAGE_DEMANDE)
      .then(async (brut) => {
        if (!vivant || !brut) return;
        const enAttente = JSON.parse(brut);
        if (!enAttente || enAttente.email !== String(monProfil.email).toLowerCase()) return;
        try {
          await api.completerMaDemandePro({ message: enAttente.message });
          await AsyncStorage.removeItem(CLE_MESSAGE_DEMANDE);
          if (vivant) showBanner('Votre message a été joint à votre demande de compte professionnel.');
        } catch (e) {
          if (e && e.code === 'P0002') await AsyncStorage.removeItem(CLE_MESSAGE_DEMANDE);
        }
      })
      .catch(() => {});
    return () => { vivant = false; };
  }, [userType, monProfil.email]);

  /* Et le filtre de la loupe. Seul le SECTEUR est enregistré : à la
     réouverture, le métier a disparu, donc personne ne reste enfermé sur
     des maçons le jour où il cherche un couvreur. */
  const appliquerFiltre = (filtre) => {
    changerCeQuOnVoit({ filtre });
    const secteur = filtre && filtre.secteur;
    (secteur && secteur.rayonKm
      ? AsyncStorage.setItem(CLE_SECTEUR, JSON.stringify(secteur))
      : AsyncStorage.removeItem(CLE_SECTEUR)).catch(() => {});
  };

  /**
   * Le secteur enregistré, relu au démarrage.
   *
   * `try`/`catch` autour de CHAQUE accès : un stockage illisible — première
   * installation, mémoire pleine, navigateur en navigation privée — ne doit
   * pas empêcher le fil de s'afficher. Même règle que le vibreur de
   * `retour.js`.
   */
  useEffect(() => {
    let vivant = true;
    AsyncStorage.getItem(CLE_SECTEUR)
      .then((brut) => {
        if (!vivant || !brut) return;
        const secteur = JSON.parse(brut);
        if (!secteur || !secteur.rayonKm) return;
        setFiltreFil((f) => ({ ...f, secteur }));
        return api.chargerPageFil({ filtre: argumentsDuFil({ secteur }) })
          .then(({ posts: page, fin }) => {
            if (!vivant) return;
            setPosts(page);
            setFinDuFil(fin);
          });
      })
      .catch(() => {});
    return () => { vivant = false; };
  }, []);

  /**
   * Tirer vers le bas, sur les autres écrans.
   *
   * Le geste n'existait que sur le fil. Ailleurs — notifications, messages,
   * demandes, Place des pros —, tirer ne faisait rien : l'écran paraissait
   * figé alors qu'il suffisait de redemander. Une seule fonction, parce que
   * ces quatre listes viennent toutes du même chargement.
   *
   * `echecChargement` est remis à zéro en cas de succès : la bande « pas de
   * connexion » disparaît alors d'elle-même, ce qui est la seule preuve
   * honnête que le réseau est revenu.
   */
  const rafraichirEcran = async () => {
    setRafraichit(true);
    try {
      const data = await api.loadAll();
      setPosts(data.posts);
      setFinDuFil(!!data.finDuFil);
      setConversations(data.conversations);
      setDemandes(data.demandes || []);
      setDemandesVuesLe(data.demandesVuesLe || null);
      setDemandesVuesMaj(false);
      setNotifications(data.notifications);
      setPros(data.pros);
      if (userType === 'pro') {
        try { setAnnonces(await api.chargerAnnonces()); } catch (e) { /* liste conservée */ }
      }
      setEchecChargement(null);
    } catch (e) {
      setEchecChargement(estUnProblemeDeReseau(e) ? 'reseau' : 'autre');
      showErreur(messageClair(e, 'Rafraîchissement impossible'));
    }
    setRafraichit(false);
  };

  /**
   * Ouvrir les commentaires d'une publication — et aller les chercher si
   * c'est la première fois. Depuis que le fil se charge par pages, ils ne
   * sont plus téléchargés d'avance.
   */
  /* OUVRIR, ET ALLER CHERCHER — une seule porte, parce qu'il y en a DEUX
     qui y mènent : le bouton « commentaires » de la carte, et la cloche.

     Le lot G a d'abord posé `setOpenCommentsId(...)` à la main dans
     `ouvrirNotification`. Le panneau s'ouvrait donc VIDE : depuis que le
     fil se charge par pages, `post.comments` n'existe pas tant que
     personne ne l'a demandé, et c'était `toggleComments` — et lui seul —
     qui allait le chercher.

     Vérifié au navigateur, sur la vraie base : le bon post arrivait bien à
     l'écran, et le commentaire n'apparaissait pas. C'est-à-dire le défaut
     exact que le propriétaire a signalé — « ça me ramène sur le fil » —
     corrigé à moitié.

     > DEUX FAÇONS D'ARRIVER AU MÊME ÉCRAN DOIVENT FAIRE EXACTEMENT LE MÊME
     > TRAVAIL. C'est la règle écrite le 04/10 pour `changerOngletDecouvrir`,
     > et je venais de la violer dans l'autre sens : là, un état changeait
     > sans le travail qui va avec ; ici, un panneau s'ouvrait sans son
     > contenu. */
  /* `objet` : la publication qu'on vient d'ouvrir, quand l'appelant l'a —
     la cloche et « Mes publications » l'ouvrent dans le MÊME geste, et la
     fermeture de cette fonction lit encore l'état d'avant (critique du
     29/10 : « Chargement des commentaires… » pour toujours). */
  const ouvrirCommentaires = async (id, objet = null) => {
    setOpenCommentsId(id);

    const post = objet || trouverPost(id);
    if (!post || Array.isArray(post.comments)) return;

    try {
      const liste = await api.chargerCommentaires(id);
      majPost(id, (p) => ({ ...p, comments: liste }));
    } catch (e) {
      showErreur('Les commentaires n’ont pas pu être chargés.');
      majPost(id, (p) => ({ ...p, comments: [] }));
    }
  };

  const toggleComments = async (id) => {
    if (openCommentsId === id) { setOpenCommentsId(null); return; }
    await ouvrirCommentaires(id);
  };
  const toggleContact = (id) => setOpenContactId((c) => (c === id ? null : id));

  /**
   * Ajoute un commentaire, ou une réponse à un commentaire existant.
   * On l'affiche tout de suite, avant la réponse du serveur : sinon
   * l'utilisateur tape, et rien ne se passe pendant une seconde.
   */
  const addComment = (postId, texte, parentId = null) => {
    const nouveau = {
      id: `local-${Date.now()}`,
      auteurId: api.getUserId(),
      auteur: userType === 'pro' && pros[myProId]
        ? pros[myProId].entreprise
        : (monProfil.nom || 'Vous'),
      auteurType: userType,
      avatarUrl: monAvatar,
      texte,
      time: "À l'instant",
      reponses: [],
    };

    majPost(postId, (p) => {
      /* `comments` peut valoir null : on commente depuis un endroit où ils
         n'ont pas été chargés. On part alors d'une liste vide plutôt que de
         planter. Le compteur, lui, avance dans tous les cas. */
      const actuels = Array.isArray(p.comments) ? p.comments : [];
      const nbCommentaires = (p.nbCommentaires || 0) + 1;
      if (!parentId) return { ...p, nbCommentaires, comments: [...actuels, nouveau] };
      return {
        ...p,
        nbCommentaires,
        comments: actuels.map((c) => (c.id === parentId
          ? { ...c, reponses: [...(c.reponses || []), nouveau] }
          : c)),
      };
    });

    /* `nouveau` : ce que l'écran affiche. La démonstration le retient
       (« Mes publications » et la page d'une publication relisent la
       démonstration) ; la vraie base l'ignore. */
    api.addComment(postId, texte, parentId, nouveau)
      .catch(() => showErreur("Le commentaire n'a pas pu être envoyé."));
  };

  /**
   * Retirer un commentaire — le SIEN, et rien d'autre.
   *
   * La règle est tenue par la base : la politique RLS des commentaires ne
   * laisse passer que `auth.uid() = author_id`. Vérifié sur PostgreSQL —
   * même l'auteur de la publication se fait refuser la suppression du
   * commentaire de quelqu'un d'autre. Cet écran ne fait que proposer le
   * geste à qui y a droit ; il ne décide de rien.
   *
   * Supprimer un commentaire emporte ses réponses (`on delete cascade`) :
   * le compteur baisse donc de 1 PLUS le nombre de réponses.
   */
  /**
   * Corriger son commentaire.
   *
   * Le texte change TOUT DE SUITE à l'écran, et la base suit. Si elle
   * refuse, on remet l'ancien et on le dit : c'est le seul cas où revenir
   * en arrière est moins déroutant que de laisser un texte qui n'existe
   * que sur ce téléphone.
   */
  /**
   * Une spécialité écrite à la main rejoint la file du référentiel.
   *
   * Elle est DÉJÀ sur la fiche : cette remontée ne bloque rien et ne dit
   * rien à l'artisan, ni en succès ni en échec. Un message — même vert —
   * laisserait croire qu'il attend une autorisation, alors que non.
   */
  const proposerSpecialite = (texte, metier) => {
    api.proposerSpecialite(texte, metier);
  };

  const modifierCommentaire = async (postId, commentaire, texte) => {
    const remplacer = (c) => (c.id === commentaire.id
      ? { ...c, texte, modifie: true }
      : { ...c, reponses: (c.reponses || []).map(remplacer) });
    const restaurer = (c) => (c.id === commentaire.id
      ? { ...c, texte: commentaire.texte, modifie: commentaire.modifie }
      : { ...c, reponses: (c.reponses || []).map(restaurer) });

    const appliquer = (fn) => majPost(postId, (p) => (!Array.isArray(p.comments)
      ? p
      : { ...p, comments: p.comments.map(fn) }));

    appliquer(remplacer);
    try {
      await api.modifierCommentaire(commentaire.id, texte);
    } catch (e) {
      appliquer(restaurer);
      /* `OP001` est le code que la base renvoie quand quelqu'un a répondu
         après ce commentaire : il ne se corrige plus (section 20.1 bis de
         schema.sql). On dit POURQUOI — un « échec » sans raison passerait
         pour un bug, alors que c'est une règle. Le cas se produit quand une
         réponse arrive pendant qu'on est en train de corriger. */
      showErreur(e && e.code === 'OP001'
        ? 'Trop tard : quelqu\u2019un a répondu, ce commentaire ne se corrige plus.'
        : "Le commentaire n'a pas pu être corrigé.");
    }
  };

  const supprimerCommentaire = async (postId, commentaire) => {
    const nbReponses = (commentaire.reponses || []).length;

    /* Retrait immédiat, avant la réponse du serveur : sinon on appuie et
       rien ne bouge pendant une seconde. */
    majPost(postId, (p) => {
      const actuels = Array.isArray(p.comments) ? p.comments : [];
      const restants = actuels
        .filter((c) => c.id !== commentaire.id)
        .map((c) => ({
          ...c,
          reponses: (c.reponses || []).filter((r) => r.id !== commentaire.id),
        }));
      return {
        ...p,
        comments: restants,
        nbCommentaires: Math.max((p.nbCommentaires || 0) - 1 - nbReponses, 0),
      };
    });

    try {
      await api.supprimerCommentaire(commentaire.id);
    } catch (e) {
      showErreur("Le commentaire n'a pas pu être supprimé. Rechargez le fil.");
    }
  };

  /**
   * TOUCHER LE NOM D'UNE PERSONNE — une seule porte (lot S-d). Un
   * professionnel a sa page ; un particulier a sa fiche publique, qu'on va
   * chercher à la demande. Elle sert au nom sous un commentaire comme à
   * « Voir le profil » d'un client dans « Pour moi », qui ouvrait jusque-là
   * la page PRO — vide — d'un particulier.
   *
   * `repli` : ce qu'on sait déjà (le nom sous le commentaire), affiché le
   * temps de la lecture — et, en DÉMONSTRATION seulement, gardé si la
   * personne n'y est pas connue (un commentaire qu'on vient d'écrire porte
   * l'identifiant de démonstration, qui n'est la fiche de personne).
   *
   * `garderLaFiche` : « Réessayer » sous des demandes illisibles ne relit
   * que pour elles. La fiche déjà lue reste affichée, et un nouvel échec ne
   * l'efface pas (seconde relecture du 31/10).
   */
  const voirPersonne = async (id, repli = null, { garderLaFiche = false } = {}) => {
    if (!id) return;
    setOpenContactId(null);
    if (pros[id]) { viewProfile(id); return; }
    /* SON PROPRE nom, en démonstration : l'identifiant du compte n'est pas
       celui de sa fiche (`maFiche()`). Un pro arrive sur SA page ; sans
       cette ligne, l'écran disait que son compte « n'est plus disponible ». */
    if (maFicheId && String(id) === String(api.getUserId()) && pros[maFicheId]) {
      viewProfile(maFicheId);
      return;
    }

    /* Un OBJET neuf par demande, comparé par identité : « Réessayer » sur la
       même fiche fait deux demandes du même `id`, et la réponse tardive de
       la première (un échec) ne doit pas marquer en échec la seconde. */
    const demande = { id, repli };
    profilDemande.current = demande;
    setOrigineProfilPublic(screen === 'profilPublic' ? origineProfilPublic : screen);
    setScreen('profilPublic');
    setProfilPublicCharge(true);
    setProfilPublicEchec(false);
    const deRepli = repli && repli.nom
      ? { id, nom: repli.nom, avatarUrl: repli.avatarUrl || null, type: null, demandes: [] }
      : null;
    if (!garderLaFiche) setProfilPublic(deRepli);
    /* La réponse ne vaut que si l'on regarde ENCORE cette fiche : une autre
       demandée entre-temps (relecture du 30/10), ou l'écran quitté par le
       retour (seconde relecture du 31/10 — l'échec tombait en bandeau sur
       le fil). */
    const toujoursLa = () => profilDemande.current === demande && ecranRef.current === 'profilPublic';
    try {
      /* Un délai, comme les lectures du démarrage : une requête qui ne
         revient JAMAIS laissait l'indicateur tourner pour toujours, sans
         « Réessayer » (seconde relecture). */
      const fiche = await avecDelai(api.chargerProfilPublic(id, { jeSuisPro: userType === 'pro' }), 12000, 'La fiche');
      if (!toujoursLa()) return;
      if (fiche) setProfilPublic(fiche);
      else setProfilPublic(api.mode === 'demo' && deRepli ? { ...deRepli, type: 'particulier', demandesEchec: false } : null);
    } catch (e) {
      if (!toujoursLa()) return;
      /* L'échec se dit par l'ÉTAT de l'écran (« Lecture impossible »,
         avec son bouton), pas par un bandeau : le bandeau restait affiché
         au-dessus de la fiche relue, et suivait au retour. */
      setProfilPublicEchec(true);
      if (garderLaFiche) setProfilPublic((p) => (p && String(p.id) === String(id) ? { ...p, demandesEchec: true } : p));
    }
    setProfilPublicCharge(false);
  };
  const relireProfilPublic = () => {
    const { id, repli } = profilDemande.current;
    if (id) voirPersonne(id, repli);
  };
  const relireDemandesDuProfil = () => {
    const { id, repli } = profilDemande.current;
    if (id) voirPersonne(id, repli, { garderLaFiche: true });
  };
  const voirCommentateur = (c) => voirPersonne(c.auteurId, { nom: c.auteur, avatarUrl: c.avatarUrl });

  /* L'état voulu se décide AVANT, sur ce qui est affiché : une variable
     posée dans la fonction de mise à jour ne l'est que si React l'exécute
     tout de suite, ce qu'il ne garantit pas. Et un refus de la base DÉFAIT
     l'affichage et se dit — il laissait « Suivi ✓ » sur un abonnement que
     la base n'avait pas enregistré (relecture du 26/10/2026). */
  const toggleFollow = (proId) => {
    const suivre = !followingIds.has(proId);
    /* LE COMPTEUR SUIT LE GESTE (lot S-d, relecture du 30/10). La fiche
       ajoutait « 1 si je suis » au nombre lu en base — qui me comptait DÉJÀ
       quand je suivais au chargement : deux abonnés pour un (mesuré), et un
       de trop après un désabonnement. Le nombre de la fiche bouge
       maintenant avec l'appui, et revient s'il est refusé. */
    const poser = (oui) => {
      setFollowingIds((s) => {
        const n = new Set(s);
        if (oui) n.add(proId); else n.delete(proId);
        return n;
      });
      setPros((ps) => (ps[proId]
        ? { ...ps, [proId]: { ...ps[proId], followers: Math.max(0, (ps[proId].followers || 0) + (oui ? 1 : -1)) } }
        : ps));
    };
    poser(suivre);
    api.setFollow(proId, suivre).catch((e) => {
      poser(!suivre);
      showErreur(messageClair(e, suivre ? 'Abonnement impossible' : 'Désabonnement impossible'));
    });
  };

  /**
   * Ouvrir la page d'un artisan.
   *
   * La fiche connue est légère : elle n'a ni présentation, ni réalisations,
   * ni avis — ces trois-là ne servent que sur cette page, et les charger
   * pour tout le monde au démarrage revenait à télécharger cinq cents
   * portfolios pour en regarder un.
   *
   * On affiche donc TOUT DE SUITE ce qu'on a — nom, métier, ville, note —
   * et le reste arrive derrière. Attendre pour montrer une page complète
   * donnerait l'impression que l'application est lente.
   */
  const viewProfile = async (proId, origine = null) => {
    setViewedProId(proId);
    /* D'OÙ L'ON VIENT, et pourquoi il faut s'en souvenir.
       Le glissement de retour n'est proposé sur la fiche d'un artisan que
       si le fil vidéo est réellement DERRIÈRE elle. Ouverte depuis la
       Place des pros ou depuis une notification, le même geste
       téléporterait l'artisan dans un fil qu'il n'a pas demandé.
       Un argument qui vaut `null` par défaut remet donc le compteur à
       zéro : tous les autres appels à `viewProfile` ferment le geste sans
       avoir à y penser. */
    setOrigineProfil(origine);
    setScreen('profilPro');
    setOpenContactId(null);

    /* LES CHANTIERS SE CHARGENT AVANT LA SORTIE ANTICIPÉE — et il a fallu
       s'en apercevoir. Posés en dessous, ils n'étaient JAMAIS demandés en
       mode démonstration, où `portfolioCharge` vaut vrai dès le départ : la
       bande serait restée vide sur toutes les fiches, sans erreur et sans
       que rien ne le dise. Ils ont leur propre requête, donc leur propre
       raison de partir. */
    chargerChantiersDuPro(proId);
    /* SES TARIFS, même raison, même place — et pour un particulier
       seulement : les tarifs affichés ne vont qu'aux particuliers (réponse
       du propriétaire du 19/10/2026). */
    if (userType === 'particulier') chargerTarifsDuPro(proId);

    const connu = pros[proId];
    /* `portfolioCharge` distingue « pas encore demandé » de « demandé, et
       il est vide ». Sans lui, on redemanderait à chaque ouverture le
       profil d'un artisan qui n'a aucune réalisation. */
    if (connu && connu.portfolioCharge) return;

    try {
      const complet = await api.chargerProfilPro(proId);
      if (!complet) return;
      setPros((ps) => (ps[proId]
        ? { ...ps, [proId]: { ...ps[proId], ...complet, portfolioCharge: true } }
        : ps));
    } catch (e) {
      /* La page reste utilisable avec ce qu'on a déjà : on ne bloque pas
         pour une présentation manquante. */
      showErreur("Le profil n'a pas pu être chargé entièrement.");
    }
  };

  /* ---------- contact / devis / rappel ---------- */
  /* ELLE REND LA CONVERSATION depuis le 04/10/2026. Répondre à une annonce
     doit pouvoir y écrire DANS LA FOULÉE — l'état React, lui, n'aura pas
     encore bougé. */
  const handleContact = async (pro, mode) => {
    setOpenContactId(null);
    if (mode !== 'message') { setQuote({ open: true, pro, mode }); return null; }

    let conv = conversations.find((c) => c.proId === pro.id);
    if (!conv) {
      let id = `local-${Date.now()}`;
      try {
        const row = await api.createConversation(pro.id);
        if (row) id = row.id;
      } catch (e) {
        showErreur("La conversation n'a pas pu être créée.");
      }
      conv = {
        id,
        proId: pro.id,
        autre: { id: pro.id, nom: pro.entreprise, avatarUrl: pro.avatarUrl || null, type: 'pro' },
        messages: [],
      };
      setConversations((cs) => [conv, ...cs]);

      /* Première prise de contact : on amorce le message avec ce qu'on sait
         déjà du client. Un artisan qui reçoit « Bonjour » tout court doit
         redemander qui écrit et d'où. Le texte reste modifiable, et
         effaçable — c'est une amorce, pas un message imposé. */
      if (userType !== 'pro') {
        const nom = monProfil.nom && monProfil.nom !== 'Vous' ? monProfil.nom : '';
        const ville = monProfil.ville || '';
        const presentation = nom && ville ? `${nom}, ${ville}`
          : nom || ville;
        // Beaucoup de gens s'inscrivent sous « Dylan M. » : sans ce nettoyage,
        // l'amorce se terminerait par deux points.
        setAmorceMessage(presentation
          ? `Bonjour, je suis ${presentation.replace(/\.+$/, '')}. `
          : 'Bonjour, ');
      }
    }
    await ouvrirConversation(conv.id);
    return conv;
  };

  const submitQuote = async (form) => {
    const { pro, mode } = quote;
    const { memoriser, ...donnees } = form;
    setQuote({ open: false, pro: null, mode: 'devis' });
    try {
      if (mode === 'devis') {
        await api.createQuoteRequest({ proId: pro.id, ...donnees });
      } else {
        await api.createCallbackRequest({ proId: pro.id, ...donnees });
      }
      // Coordonnées saisies dans le formulaire : on les garde, pour que la
      // demande suivante parte déjà remplie.
      if (memoriser) {
        const { nom, telephone, ville } = donnees;
        setMonProfil((p) => ({
          ...p,
          nom: nom || p.nom,
          telephone: telephone || p.telephone,
          ville: ville || p.ville,
        }));
        api.enregistrerCoordonnees({ nom, telephone, ville }).catch(() => {});
      }
      /* « Envoyée » et rien d'autre, c'était vrai — mais ça laissait le
         client devant un écran muet, sans savoir ce qui allait se passer.
         Depuis que la base prévient l'artisan (section 24), on peut
         annoncer la suite, et elle arrive vraiment. */
      showBanner(mode === 'devis'
        ? `Demande de devis envoyée à ${pro.entreprise}. Vous serez prévenu dès qu'il répond.`
        : `Demande de rappel envoyée à ${pro.entreprise}. Vous serez prévenu dès qu'il répond.`);
    } catch (e) {
      showErreur(messageClair(e, 'Envoi impossible'));
    }
  };

  /* ---------- messagerie ---------- */

  /**
   * Ouvrir une conversation : aller chercher ses messages, et marquer comme
   * lus ceux qu'on vient de lire.
   *
   * Les messages ne sont plus téléchargés d'avance — `messages` vaut `null`
   * tant qu'on n'a pas ouvert. Avant, l'application téléchargeait TOUS les
   * messages de TOUTES ses conversations à chaque ouverture, pour n'afficher
   * qu'un aperçu.
   */
  /* `donnee` : une conversation qu'on vient d'AJOUTER — l'état n'est pas
     encore relu dans cette fermeture, et une conversation relue de la base
     doit pouvoir charger ses messages (seconde relecture du 27/10). */
  const ouvrirConversation = async (id, donnee = null) => {
    setActiveConvId(id);
    setScreen('messages');

    const conv = conversations.find((c) => c.id === id) || donnee;
    if (!conv) return;

    if (!Array.isArray(conv.messages)) {
      try {
        const liste = await api.chargerMessages(id);
        setConversations((cs) => cs.map((c) => (c.id === id ? { ...c, messages: liste } : c)));
      } catch (e) {
        showErreur("La conversation n'a pas pu être chargée.");
        setConversations((cs) => cs.map((c) => (c.id === id ? { ...c, messages: [] } : c)));
      }
    }

    /* Le compteur retombe tout de suite : on est en train de les lire. Si
       l'appel échoue, ils repasseront non-lus au prochain chargement — mieux
       que de laisser une pastille sur une conversation ouverte. */
    if (conv.nonLus) {
      setConversations((cs) => cs.map((c) => (c.id === id ? { ...c, nonLus: 0 } : c)));
      api.marquerLus(id).catch(() => {});
    }
  };

  /**
   * Envoyer un message.
   *
   * LE MESSAGE S'AFFICHE AVANT D'ÊTRE PARTI — c'est la bonne pratique, et
   * elle était déjà là. Ce qui manquait, c'est la SUITE : en cas d'échec,
   * la bulle restait exactement comme une bulle envoyée, et le bandeau
   * sortait en VERT avec une coche (`showBanner` sans le drapeau d'erreur).
   * On croyait donc avoir écrit à quelqu'un qui n'avait rien reçu.
   *
   * Chaque bulle porte désormais son état : `envoi`, `envoye`, `echec`. Et
   * une bulle en échec se touche pour réessayer — sans ça, le seul recours
   * serait de retaper le message.
   */
  /* `convId` EST EXPLICITE DEPUIS LE 04/10/2026, et ce n'est pas du confort.
     Répondre à une annonce crée la conversation PUIS envoie le message : à
     cet instant, `activeConvId` ne vaut pas encore la nouvelle conversation
     — un état React ne change pas dans la foulée de l'appel qui l'a posé.
     Le message serait parti dans la conversation d'avant, ou nulle part. */
  const sendMessage = (texteDonne, piece = null, convId = null) => {
    const cible = convId || activeConvId;
    const texte = String(texteDonne || '').trim();
    /* Un fichier seul suffit depuis le 04/10 : la base accepte un message
       sans texte dès qu'il porte une pièce (section 28). */
    if ((!texte && !piece) || cible == null) return Promise.resolve();

    const cle = `envoi-${compteurEnvoi.current}`;
    compteurEnvoi.current += 1;

    const majEtat = (etat) => setConversations((cs) => cs.map((c) => (c.id === cible
      ? { ...c, messages: (c.messages || []).map((m) => (m.cle === cle ? { ...m, etat } : m)) }
      : c)));

    /* La bulle optimiste porte déjà le NOM du fichier : sur un chantier en
       4G, un envoi de 8 Mo prend du temps, et un écran qui ne montre rien
       pendant ce temps-là fait recommencer. `chemin` reste vide — la pièce
       n'est pas encore là, on ne peut pas l'ouvrir. */
    const apercu = piece
      ? { chemin: null, nom: piece.nom, taille: piece.taille, type: piece.type }
      : null;
    const resume = texte || (piece ? `📎 ${piece.nom}` : '');

    setConversations((cs) => cs.map((c) => (c.id === cible
      ? {
        ...c,
        messages: [...(Array.isArray(c.messages) ? c.messages : []),
          { cle, from: 'moi', texte, piece: apercu, heure: "à l'instant", etat: 'envoi' }],
        dernier: { texte: resume, heure: "à l'instant", de: api.getUserId() },
      }
      : c)));

    return api.envoyerMessage(cible, texte, piece)
      .then((ligne) => {
        majEtat('envoye');
        /* On remplace l'aperçu par la VRAIE pièce : sans son chemin, la
           bulle resterait un libellé qu'on ne peut pas ouvrir jusqu'au
           prochain chargement. */
        if (ligne && ligne.piece_url) {
          setConversations((cs) => cs.map((c) => (c.id === cible
            ? {
              ...c,
              messages: (c.messages || []).map((m) => (m.cle === cle
                ? { ...m, id: ligne.id, piece: { chemin: ligne.piece_url, nom: ligne.piece_nom, taille: ligne.piece_taille, type: ligne.piece_type } }
                : m)),
            }
            : c)));
        }
      })
      .catch((e) => {
        majEtat('echec');
        showErreur(messageClair(e, 'Message non envoyé'));
      });
  };

  /** Retenter un message resté en échec, sans avoir à le retaper. */
  const renvoyerMessage = (m) => {
    setConversations((cs) => cs.map((c) => (c.id === activeConvId
      ? { ...c, messages: (c.messages || []).filter((x) => x.cle !== m.cle) }
      : c)));
    /* On ne renvoie que le TEXTE : le fichier local a pu disparaître du
       cache du téléphone entre-temps, et renvoyer un chemin mort ferait
       échouer une seconde fois sans rien expliquer. */
    sendMessage(m.texte);
  };

  /**
   * Le temps réel : un message reçu apparaît sans rien faire.
   *
   * L'abonnement suit la session : on le referme à la déconnexion, sinon il
   * survivrait au changement de compte et le suivant recevrait les messages
   * du précédent.
   */
  useEffect(() => {
    if (!userType) return undefined;

    const fermer = api.ecouterMessagerie({
      onMessage: ({ conversationId, message }) => {
        setConversations((cs) => cs.map((c) => {
          if (c.id !== conversationId) return c;
          const dejaLa = Array.isArray(c.messages)
            && c.messages.some((m) => m.id && m.id === message.id);
          if (dejaLa) return c;
          return {
            ...c,
            messages: Array.isArray(c.messages) ? [...c.messages, message] : c.messages,
            dernier: { texte: message.texte, heure: message.heure, de: message.auteurId },
            /* La conversation ouverte à l'écran est lue à l'instant : pas de
               pastille sur ce qu'on est en train de regarder. */
            nonLus: conversationId === activeConvId ? 0 : (c.nonLus || 0) + 1,
          };
        }));

        if (conversationId === activeConvId) api.marquerLus(conversationId).catch(() => {});
      },
      onNotification: (n) => {
        /* LA MÊME traduction que le chargement (`notificationDepuisLigne`) :
           celle d'ici oubliait les cibles, et « votre compte professionnel
           est ouvert : touchez ici » ne menait nulle part tant qu'on
           n'avait pas relancé l'application (relecture adverse, 15/10). */
        setNotifications((ns) => (ns.some((x) => x.id === n.id) ? ns : [{
          ...api.notificationDepuisLigne(n),
          lue: false,
          time: "À l'instant",
        }, ...ns]));

        /* Une demande qui arrive PENDANT qu'on regarde l'écran « Pour moi »
           doit s'y poser toute seule. Sans cela, l'artisan voit la
           notification et une liste qui ne bouge pas : il croit à une
           panne. Silencieux, parce que l'écran affiche déjà quelque
           chose. */
        if (['devis', 'rappel', 'sos'].includes(n.type) && demandesRecuesChargees.current) {
          chargerDemandesRecues({ silencieux: true });
        }
      },
    });

    return fermer;
  }, [userType, activeConvId]);

  /* ---------- création ---------- */
  /**
   * `legende` arrive de l'écran, qui la lit à l'instant où on appuie.
   *
   * Elle ne vit plus ici depuis le 02/10/2026 : tant qu'elle y était,
   * chaque lettre redessinait toute l'application — 203 ms par lettre,
   * mesuré. Voir `src/components/ChampLocal.js`.
   */
  const publish = async (legende = '') => {
    if (envoi) return;                     // envoi déjà en cours
    if (userType !== 'pro') {
      showBanner("Le fil d'actualité est réservé aux professionnels.");
      return;
    }

    // Un texte et un conseil n'ont rien à montrer : ils ne vont que dans le fil.
    const aUnVisuel = FORMATS_VISUELS.has(createType);
    const destination = aUnVisuel ? createDestination : 'fil';
    const versLeFil = destination !== 'portfolio';
    const versLePortfolio = aUnVisuel && destination !== 'fil';

    if (versLeFil && !String(legende).trim()) {
      showBanner('Ajoute une description avant de publier.');
      return false;
    }
    if (aUnVisuel && medias.length === 0) {
      showBanner('Choisis une photo ou une vidéo avant de publier.');
      return false;
    }
    if (createType === 'avantapres' && medias.length < 2) {
      showBanner("Un avant/après demande deux photos : l'avant, puis l'après.");
      return false;
    }

    const texte = String(legende).trim();
    let id = `local-${Date.now()}`;
    let envoyes = medias;
    let urlMusique = musique ? musique.uri : null;
    // Identifiants Cloudinary des clips, nécessaires pour fabriquer le montage.
    const identifiants = [];
    let identifiantMusique = null;
    let montageUrl = null;
    const versCloudinary = FORMATS_VIDEO.has(createType) && aCloudinary;

    /* On ne met pas le voile de chargement : il masquerait la jauge. C'est
       elle qui dit que l'application travaille, et combien il reste. */
    const total = medias.length + (musique ? 1 : 0);
    setErreurPublication(null);
    setEnvoi({ index: 1, total, part: 0 });
    try {
      /* Les fichiers partent d'abord vers Supabase Storage : un chemin local
         « file://… » ne veut rien dire sur le téléphone de quelqu'un d'autre. */
      const uid = api.getUserId();
      envoyes = [];
      for (const uri of medias) {
        const rang = envoyes.length + 1;
        setEnvoi({ index: rang, total, part: 0 });
        const suivi = (part) => setEnvoi({ index: rang, total, part });

        if (!estFichierLocal(uri)) { envoyes.push(uri); continue; }

        /* Les vidéos passent par Cloudinary quand il est configuré : lui seul
           sait les compresser et, surtout, assembler un montage en un seul
           fichier. Les photos — et tout le reste si Cloudinary manque —
           restent dans Supabase Storage, où les règles d'accès sont déjà
           écrites. */
        if (versCloudinary) {
          const clip = await envoyerVideoCloudinary({ uri, onProgress: suivi });
          identifiants.push(clip.publicId);
          envoyes.push(clip.url);
        } else {
          envoyes.push(await envoyerFichier({
            uri, bucket: 'publications', nom: 'media', userId: uid, onProgress: suivi,
          }));
        }
      }
      if (musique && estFichierLocal(musique.uri)) {
        setEnvoi({ index: total, total, part: 0 });
        const suiviSon = (part) => setEnvoi({ index: total, total, part });

        /* La musique suit le même chemin que les clips. Elle doit se trouver
           chez Cloudinary pour pouvoir entrer dans le montage assemblé : une
           bande-son restée chez Supabase serait injoignable au moment de
           fabriquer le fichier unique. Cloudinary range l'audio parmi les
           ressources vidéo, l'envoi est donc identique. */
        if (versCloudinary) {
          const son = await envoyerVideoCloudinary({ uri: musique.uri, onProgress: suiviSon });
          identifiantMusique = son.publicId;
          urlMusique = son.url;
        } else {
          urlMusique = await envoyerFichier({
            uri: musique.uri, bucket: 'publications', nom: 'musique', userId: uid,
            onProgress: suiviSon,
          });
        }
      }

      // La vignette est le premier média : c'est elle que montrent les listes.
      /* PAS DE FAUSSE COUVERTURE POUR UNE PUBLICATION SANS VISUEL — 05/10/2026.
         Cette ligne valait `envoyes[0] || POST_GRADIENTS[0]` : faute de
         fichier, un DÉGRADÉ de démonstration. Un conseil au format « Texte »
         publié sur la vraie base recevait donc une fausse image, rangée en
         base pour toujours, et tout ce qui lit `media` en concluait « il y a
         un visuel » — vignette grise et pastille « agrandir » sur un texte.

         Trouvé en publiant pour de vrai, pas en relisant : en mode
         démonstration les conseils d'exemple portent `media: null`, écrit à
         la main. L'écran était juste là où je l'avais regardé, et faux là où
         le propriétaire l'aurait vu. */
      const couverture = envoyes[0] || (aUnVisuel ? POST_GRADIENTS[0] : null);

      /* Le montage assemblé : une seule adresse, que Cloudinary fabriquera au
         premier visionnage puis gardera en cache. Un montage d'un seul clip
         n'a rien à assembler. */
      if (createType === 'montage' && identifiants.length > 1) {
        montageUrl = urlMontage(identifiants, { musique: identifiantMusique });
      }

      if (versLeFil) {
        /* OÙ SE PASSE CETTE PUBLICATION — 05/10/2026.
           `createVille` est un champ de TEXTE LIBRE : il ne porte aucune
           coordonnée. On le complète ici, au moment de publier, exactement
           comme `publierAnnonce` le fait depuis le 04/10 — et pas dans le
           champ, où compléter en arrière-plan pendant la frappe ferait
           bouger la valeur sans que personne ne l'ait demandé.

           Un échec ne bloque pas la publication : le déclencheur
           `pose_le_lieu_du_post()` (section 32) fait alors hériter la
           publication de la commune déclarée sur la fiche. Il y a donc deux
           filets, et le second est tenu par la base. */
        let lieuPost = {};
        if (createVille.trim()) {
          try { lieuPost = await completerLieu({ affichage: createVille }); }
          catch { lieuPost = {}; }
        }
        const row = await api.createPost({
          type: createType, texte, media: couverture, medias: envoyes,
          musique: urlMusique, montageUrl, metier: createMetier, ville: createVille,
          latitude: lieuPost.latitude || null,
          longitude: lieuPost.longitude || null,
          /* `versLeFil` est vrai ici par construction — on est dans sa
             branche. L'étiquette n'existe donc que pour ce qui part dans le
             fil, et la case elle-même disparaît pour le portfolio seul
             (voir CreerScreen) : les deux disent la même chose, et c'est
             voulu. Une seule des deux gardes suffirait, et c'est justement
             pour ça qu'il y en a deux. */
          conseil: createConseil,
          /* LE CHANTIER. Comme la case « conseil », il n'existe que pour
             ce qui part dans le fil — une publication rangée au seul
             portfolio ne crée aucune ligne dans `posts`. */
          chantierId: createChantier,
        });
        if (row) id = row.id;
      }
      if (versLePortfolio) {
        for (const url of envoyes) await api.ajouterAuPortfolio(url);
      }
    } catch (e) {
      setEnvoi(null);
      /* Par `messageClair`, comme partout (09/12/2026) : `e.message` tout
         court montrait sur l'iPhone « Error: fetch failed: … » sous « La
         publication n'est pas partie », en anglais, à chaque coupure. Une
         phrase qu'Opus a déjà écrite en français ressort telle quelle. */
      setErreurPublication(messageClair(e, ''));
      showErreur('Publication non enregistrée.');
      return;
    }
    setEnvoi(null);

    const couverture = envoyes[0] || (aUnVisuel ? POST_GRADIENTS[0] : null);
    if (versLeFil) {
      /* `publieLe` et `remonteLe` comme `rowToPost` les pose : sans eux,
         « Remettre en avant » ne saurait pas dater sa règle sur une
         publication qu'on vient d'écrire. */
      const maintenant = instantPresent();
      const neuve = {
        id, type: 'post', format: createType, proId: myProId, time: "À l'instant",
        conseil: createConseil, chantierId: createChantier,
        texte, media: couverture, medias: envoyes, musique: urlMusique, montageUrl,
        likes: 0, liked: false, comments: [],
        publieLe: maintenant, remonteLe: null, curseur: maintenant,
      };
      setPosts((ps) => [neuve, ...ps]);
      /* « Mes publications » déjà lue la reçoit en tête ; jamais lue, elle
         la lira en base à son ouverture. Le compte gagne un — connu, il
         sera relu en base à la prochaine ouverture du profil ; inconnu, il
         le reste. */
      setMesPubs((m) => (m.etat === 'jamais' ? m : { ...m, liste: [neuve, ...m.liste] }));
      setNbMesPubs((n) => (typeof n === 'number' ? n + 1 : n));
    }
    if (versLePortfolio && myProId) {
      setPros((ps) => (ps[myProId]
        ? { ...ps, [myProId]: { ...ps[myProId], portfolio: [...ps[myProId].portfolio, ...envoyes] } }
        : ps));
    }
    /* UN CONSEIL APPARAÎT TOUT DE SUITE DANS « Ses conseils ».
       Sans ça, l'artisan coche la case, publie, ouvre sa fiche — et ne voit
       rien. `chargerProfilPro()` ne repasse pas : `portfolioCharge` est déjà
       vrai, c'est tout l'intérêt de ce drapeau. Il faudrait fermer puis
       relancer l'application pour voir son propre conseil, et entre-temps on
       conclut que la case ne sert à rien. */
    if (versLeFil && createConseil && myProId) {
      setPros((ps) => (ps[myProId]
        ? {
          ...ps,
          [myProId]: {
            ...ps[myProId],
            conseils: [
              { id, format: createType, texte, media: couverture, time: "À l'instant" },
              ...(ps[myProId].conseils || []),
            ],
          },
        }
        : ps));
    }

    /* LA VILLE NE SE VIDE PLUS APRÈS UNE PUBLICATION — 05/10/2026.
       On publie trois photos du même chantier à la suite ; la vider
       obligeait à la retaper chaque fois, et c'est elle qui place la
       publication sur la carte. Un champ qu'on retape est un champ
       qu'on finit par laisser vide. */
    setMedias([]); setMusique(null); setCreateConseil(false);
    /* LE CHANTIER RESTE CHOISI, à la différence de la case « conseil ».
       On publie deux ou trois étapes du même chantier dans la journée ; le
       remettre à « Aucun » obligerait à le rechoisir à chaque fois, et un
       réglage qu'on retape est un réglage qu'on finit par ne plus poser.
       C'est le même raisonnement que la ville, qui ne se vide plus depuis
       le 05/10.

       Et on RELIT le chantier : son compteur et sa couverture viennent de
       changer côté base (déclencheur de la section 36). Sans ça, la bande
       afficherait « 3 publications » sur un chantier qui en a quatre. */
    if (versLeFil && createChantier) {
      api.chantiersDuPro(myProId).then(rangerChantiers).catch(() => {});
    }
    // Le fil des vidéos ne montre que des vidéos : on y renvoie l'artisan
    // quand c'est là que sa publication vient d'atterrir.
    if (versLeFil) setFeedMode(FORMATS_VIDEO.has(createType) ? 'video' : 'classic');
    setScreen(versLeFil ? 'home' : 'profil');
    showBanner(MESSAGE_PUBLICATION[destination]);
    /* L'écran vide SON champ lui-même : le texte ne vit plus ici, donc on
       ne peut plus le remettre à zéro d'ici. On dit juste que c'est parti. */
    return true;
  };

  /* ---------- avis ---------- */
  const submitReview = async (proId, { delais, qualite, tarif, commentaire }) => {
    let verifie = true;   // en démo, l'avis est considéré comme vérifié
    let id = `local-${Date.now()}`;
    try {
      const row = await api.createReview({ proId, delais, qualite, tarif, commentaire });
      if (row) { id = row.id; verifie = !!row.client_verifie; }
    } catch (e) {
      showErreur(messageClair(e, 'Avis non enregistré'));
      return;
    }

    setPros((prev) => {
      const pro = prev[proId];
      if (!pro) return prev;
      const review = {
        id, mien: true, auteur: 'Vous', verifie, date: "À l'instant", delais, qualite, tarif, commentaire,
      };
      /* Le nombre d'avis et les moyennes de la base bougent avec lui
         (`avecAvisPublie`, `demo.js`, que `verifier-demo` fait tourner). */
      return { ...prev, [proId]: avecAvisPublie(pro, review) };
    });

    showBanner(verifie
      ? 'Avis publié — vous êtes un client vérifié.'
      : 'Avis publié (non vérifié : aucun devis accepté avec ce pro).');
  };

  /* RETIRER MON AVIS (lot S-c) — un avis ne se modifie plus ; on le retire,
     puis on en écrit un autre (décision du propriétaire du 29/10). La note
     suit tout de suite à l'écran (`avecAvisRetire`), puis les AVIS sont
     relus (`chargerProfilPro`) : la moyenne affichée se recalcule sur eux.
     La note RANGÉE par la base (`note_*`, `avis_count`) n'est pas relue —
     ce commentaire disait le contraire (relecture du 30/10). Avec un avis
     masqué (son auteur est bloqué), la moyenne affichée peut s'écarter de
     la note de la base d'un centième au plus, sous l'arrondi au dixième. */
  const retirerMonAvis = async (proId, avis) => {
    try {
      await api.retirerAvis(avis.id);
    } catch (e) {
      showErreur(messageClair(e, 'Avis non retiré'));
      return false;
    }
    setPros((prev) => (prev[proId] ? { ...prev, [proId]: avecAvisRetire(prev[proId], avis) } : prev));
    showBanner('Avis retiré. Vous pouvez en écrire un autre.');
    if (api.mode !== 'demo') {
      try {
        const complet = await api.chargerProfilPro(proId);
        if (complet) {
          setPros((ps) => (ps[proId]
            ? { ...ps, [proId]: { ...ps[proId], ...complet, portfolioCharge: true } }
            : ps));
        }
      } catch (e) { /* la fiche garde ce qu'on vient de calculer */ }
    }
    return true;
  };

  /* ---------- partenaires ----------
     Un partenariat engage les deux noms : il se demande, il ne se prend pas.
     Rien n'apparaît sur les profils tant que l'autre n'a pas accepté. */
  const demanderPartenariat = async (otherId) => {
    try {
      await api.demanderPartenariat(otherId);
    } catch (e) {
      showErreur(messageClair(e, 'Demande impossible'));
      return;
    }
    setPartenariatsEnvoyes((l) => [...new Set([...l, otherId])]);
    showBanner('Demande envoyée. Le partenariat apparaîtra une fois acceptée.');
  };

  /* DÉBLOQUER ROUVRE CE QUE LE BLOCAGE AVAIT FERMÉ À L'ÉCRAN (relecture du
     26/10) : les cartes et les rangées passées « fermées » sur un OP020
     retrouvent « Accepter ». Si un autre blocage tient encore — celui que
     l'autre a posé —, la base redira OP020 au prochain appui. */
  const debloquerEtRouvrir = async (id) => {
    await api.debloquer(id);
    setDemandesFermees(new Set());
    setPartenariatsFermes(new Set());
  };

  const repondrePartenariat = async (demandeurId, accepte) => {
    try {
      await api.repondrePartenariat(demandeurId, accepte);
    } catch (e) {
      /* La demande n'est plus en attente (OP019 : annulée, ou traitée
         ailleurs) : elle quitte la liste au lieu d'y rester avec des
         boutons qui ne font plus rien. OP020 : on ne peut plus l'accepter,
         mais la refuser reste possible — elle reste. */
      if (String((e && e.code) || '') === 'OP019') {
        setDemandesPartenariat((l) => l.filter((id) => id !== demandeurId));
      }
      /* OP020 : la rangée garde « Refuser » et perd « Accepter » — sinon
         chaque appui refaisait le même refus (relecture du 26/10). */
      if (String((e && e.code) || '') === 'OP020') {
        setPartenariatsFermes((f) => new Set([...f, demandeurId]));
      }
      showErreur(messageClair(e, 'Réponse impossible'));
      return;
    }
    setDemandesPartenariat((l) => l.filter((id) => id !== demandeurId));
    if (!accepte) {
      setPartenariatsClos((l) => [...new Set([...l, demandeurId])]);
      showBanner('Demande refusée.');
      return;
    }

    // Accepté : chacun apparaît maintenant chez l'autre.
    setPros((prev) => {
      if (!prev[myProId] || !prev[demandeurId]) return prev;
      return {
        ...prev,
        [myProId]: { ...prev[myProId], partners: [...new Set([...prev[myProId].partners, demandeurId])] },
        [demandeurId]: { ...prev[demandeurId], partners: [...new Set([...prev[demandeurId].partners, myProId])] },
      };
    });
    showBanner('Partenariat accepté.');
  };

  /* ---------- mes publications ---------- */
  /* « MES PUBLICATIONS » SE CHARGE PAR LA BASE, page par page (lot S-c).
     `suite` : la page suivante, au bas de la liste. Un échec garde la liste
     déjà lue et le DIT — jamais « Vous n'avez encore rien publié ». */
  const chargerMesPublications = async ({ suite = false } = {}) => {
    if (chargementMesPubs.current) return;
    if (suite && (mesPubs.fin || !curseurMesPubs.current)) return;
    chargementMesPubs.current = true;
    setMesPubs((m) => ({ ...m, etat: 'chargement' }));
    try {
      const { posts: page, fin, curseur } = await api.mesPublications({
        avant: suite ? curseurMesPubs.current : null,
      });
      curseurMesPubs.current = curseur;
      setMesPubs((m) => apresPage(m, { page, fin, suite }));
    } catch (e) {
      /* La liste déjà lue reste, et l'échec se DIT (`mes-publications.js`,
         que `verifier-remontee` fait tourner). */
      setMesPubs((m) => apresEchec(m, suite));
    }
    chargementMesPubs.current = false;
  };

  /* Combien j'en ai. Relu à l'ouverture du profil, après une publication et
     après une suppression ; illisible, il vaut `null` et rien ne s'affiche. */
  const lireNbMesPublications = async () => {
    if (!canPublish) return;
    try {
      setNbMesPubs(await api.nbMesPublications());
    } catch (e) {
      setNbMesPubs(null);
    }
  };

  const ouvrirMesPublications = () => {
    setRefusRemontee({});
    setScreen('mesPublications');
    chargerMesPublications();
    lireNbMesPublications();
  };

  /**
   * Corriger le texte d'une de mes publications.
   *
   * Le texte SEULEMENT : changer la photo d'une publication que des gens
   * ont déjà aimée en ferait autre chose. La base tient la même règle,
   * indépendamment de cet écran (section 20 de schema.sql).
   */
  const modifierPublication = async (post, texte) => {
    majPost(post.id, (p) => ({ ...p, texte, modifie: true }));
    majMesConseils(post.id, { texte });
    try {
      await api.modifierPost(post.id, texte);
      showBanner('Publication corrigée.');
    } catch (e) {
      majPost(post.id, (p) => ({ ...p, texte: post.texte, modifie: post.modifie }));
      majMesConseils(post.id, { texte: post.texte });
      showErreur(messageClair(e, 'Correction impossible'));
    }
  };

  /* Supprimer : la carte part de PARTOUT tout de suite (le fil, « Mes
     publications », « Mes conseils », la page ouverte) et revient si la base
     refuse. */
  const supprimerPublication = async (post) => {
    const meme = (p) => String(p.id) === String(post.id);
    const avantFil = posts;
    const avantMes = mesPubs.liste;
    /* « Mes conseils » aussi revient si la base refuse — elle restait vidée
       (relecture du 30/10). Sa liste d'avant, prise ICI : relire `pros` dans
       le `catch` lirait l'état du rendu qui a lancé la suppression, pas
       forcément le dernier. */
    const avantConseils = myProId && pros[myProId] ? pros[myProId].conseils : undefined;
    setPosts((ps) => ps.filter((p) => !meme(p)));
    setMesPubs((m) => ({ ...m, liste: m.liste.filter((p) => !meme(p)) }));
    setPublicationOuverte((p) => (p && meme(p) ? null : p));
    if (myProId) {
      setPros((ps) => (ps[myProId] && (ps[myProId].conseils || []).some(meme)
        ? { ...ps, [myProId]: { ...ps[myProId], conseils: ps[myProId].conseils.filter((c) => !meme(c)) } }
        : ps));
    }
    try {
      await api.supprimerPost(post.id);
      showBanner('Publication supprimée.');
      lireNbMesPublications();
    } catch (e) {
      setPosts(avantFil);
      setMesPubs((m) => ({ ...m, liste: avantMes }));
      if (myProId && avantConseils) {
        setPros((ps) => (ps[myProId]
          ? { ...ps, [myProId]: { ...ps[myProId], conseils: avantConseils } }
          : ps));
      }
      showErreur(messageClair(e, 'Suppression impossible'));
    }
  };

  /* REMETTRE EN AVANT — lot S-c, 30/10/2026. C'est la BASE qui décide
     (`remonter_publication()`) : une fois tous les sept jours par
     publication, trois sur sept jours par professionnel. Avant, ce geste
     changeait la date de publication, la base la remettait aussitôt, et
     l'écran disait « remise en tête du fil » : le bouton ne faisait RIEN.

     Le refus se dit avec SA date, à l'heure du téléphone
     (`phraseDuRefus`, AVANT `messageClair`, qui ne connaît que la phrase de
     la base, sans date), et il reste SOUS la carte.

     Le bandeau se décide sur la page RECHARGÉE : la publication reprend sa
     place parmi les plus récentes, mais un fil filtré (abonnements, vidéos,
     métier, secteur, note) peut ne pas la montrer — et « en tête » serait
     faux dès que quelqu'un publie. */
  const remettreEnAvant = async (post) => {
    let instant = null;
    try {
      instant = await api.remonterPublication(post.id);
    } catch (e) {
      const phrase = phraseDuRefus(e) || messageClair(e, 'Remise en avant impossible');
      setRefusRemontee((r) => ({ ...r, [post.id]: phrase }));
      showErreur(phrase);
      return;
    }
    const quand = typeof instant === 'string' ? instant : instantPresent();
    setRefusRemontee((r) => { const c = { ...r }; delete c[post.id]; return c; });
    majPost(post.id, (p) => ({ ...p, remonteLe: quand }));

    /* `null` si le rechargement a échoué : la remise en avant a RÉUSSI,
       c'est le fil qui n'a pas été relu. Les phrases, et le choix entre
       elles, sont dans `remontee.js` (`bandeauApresRemise`), que
       `verifier-remontee` fait tourner. */
    const page = await changerCeQuOnVoit({ silencieux: true });
    showBanner(bandeauApresRemise(page, post.id, feedMode));
  };
  const republierPublication = async (post) => {
    if (remonteeEnCours.current) return;
    remonteeEnCours.current = post.id;
    setRemiseEnCours(post.id);
    /* Le verrou tient jusqu'à la FIN du geste — il était relâché dès la
       réponse de la base, avant le rechargement du fil et le bandeau
       (relecture du 30/10). */
    try {
      await remettreEnAvant(post);
    } finally {
      remonteeEnCours.current = null;
      setRemiseEnCours(null);
    }
  };

  /* Ouvrir une de mes publications SUR SA PAGE, comme la cloche — et
     revenir à « Mes publications » par la flèche. Une vidéo garde le
     comportement d'avant : le fil vidéo en plein écran, avec le son — et
     s'ouvre bien sur ELLE, même plus ancienne que la page chargée du fil
     (`fil-video.js`). */
  const ouvrirMaPublication = (p) => {
    if (FORMATS_VIDEO.has(p.format)) {
      ouvrirVideoEnGrand(p);
      return;
    }
    setPublicationOuverte(p);
    setOriginePublication('mesPublications');
    setCommentaireCible(null);
    ouvrirCommentaires(p.id, p);
    setScreen('publication');
  };

  const partagerPublication = async (post) => {
    try {
      const message = await partagerPost(post, pros[post.proId]);
      if (message) showBanner(message);
    } catch (e) {
      showErreur(messageClair(e, 'Partage impossible'));
    }
  };

  /* ---------- portfolio ---------- */
  const enregistrerPortfolio = async (liste) => {
    if (!myProId) return;
    const avant = pros[myProId] ? pros[myProId].portfolio : [];
    setPros((ps) => (ps[myProId]
      ? { ...ps, [myProId]: { ...ps[myProId], portfolio: liste } }
      : ps));
    try {
      await api.definirPortfolio(liste);
      showBanner('Réalisations enregistrées.');
      setScreen('profil');
    } catch (e) {
      setPros((ps) => (ps[myProId]
        ? { ...ps, [myProId]: { ...ps[myProId], portfolio: avant } }
        : ps));
      showErreur(messageClair(e, 'Enregistrement impossible'));
    }
  };

  /* ---------- notifications ---------- */
  const readNotification = (id) => {
    setNotifications((ns) => ns.map((n) => (n.id === id ? { ...n, lue: true } : n)));
    api.markNotificationRead(id).catch(() => {});
  };

  /**
   * Toucher une notification doit mener au contenu, pas seulement la marquer
   * lue. On revient au fil et on ouvre la discussion concernée — en remettant
   * l’onglet « Tout », sinon la publication resterait invisible derrière
   * le filtre « Abonnements ».
   */
  /**
   * TOUCHER UNE NOTIFICATION MÈNE EXACTEMENT LÀ OÙ ÇA SE PASSE.
   *
   * Demandé par le propriétaire le 06/10/2026, après l'avoir essayée sur
   * son iPhone : « si je reçois "Melina a commenté votre publication", je
   * voudrais que ça nous redirige sur le post en question et que ça ouvre
   * le commentaire en question — et pareil pour toutes les autres ».
   *
   * CE QU'IL Y AVAIT AVANT, et ce que ça valait, mesuré sur la vraie base :
   *
   *     if (!n.postId) return;   // ← 11 notifications sur 15
   *
   * Annonce, partenariat, badge vérifié, devis, rappel, demande refusée :
   * onze sur quinze étaient des CULS-DE-SAC. On appuyait, l'écran ne
   * bougeait pas. C'est ce que ce projet interdit depuis le lot 5 — « une
   * cible qui ne répond pas est pire que pas de cible » — et c'était dans
   * le code pendant tout ce temps.
   *
   * > **UNE SEULE PORTE, et une destination par TYPE.** Même procédé que
   * > `changerOngletDecouvrir` : deux façons d'arriver au même écran
   * > doivent faire le même travail, et un type qu'on ajoute demain doit
   * > se voir refuser par un contrôle s'il ne sait pas où il mène.
   */
  const ouvrirNotification = async (n) => {
    /* Une notification ouverte depuis la saisie d'un devis passe par sa garde. */
    if (!(await quitterSaisieDevis())) return;
    readNotification(n.id);
    const ou = destinationNotif(n);

    /* 1. UNE PUBLICATION — et elle se cherche EN BASE si elle n'est pas
       dans la page chargée. Avant, `posts.some(...)` ne regardait que les
       vingt publications du fil courant (filtrées par la loupe depuis le
       lot B) : un commentaire du 21/09 répondait « Cette publication n'est
       plus disponible » alors qu'elle existait. Un message précis et faux
       est pire qu'un message général et juste — la leçon de la liste vide
       du 04/10. */
    if (ou.quoi === 'post') {
      /* La publication est posée sur SA page (`publicationOuverte`), et
         n'entre plus dans le fil (lot S-c, 30/10/2026) : glissée en tête de
         `posts`, une publication de septembre s'affichait au-dessus de
         celles d'aujourd'hui, et le fil, trié par la base, ne la montrait
         plus jamais à sa place. */
      let trouve = posts.find((p) => String(p.id) === String(ou.postId)) || null;
      if (!trouve) {
        try {
          trouve = await api.publicationParId(ou.postId);
        } catch (e) { /* on retombe sur le message ci-dessous */ }
      }
      if (!trouve) {
        showBanner("Cette publication n'est plus disponible.");
        return;
      }
      setHiddenIds((h) => { const c = new Set(h); c.delete(ou.postId); return c; });
      setPublicationOuverte(trouve);
      setOriginePublication('notifications');
      /* `ouvrirCommentaires` et PAS `setOpenCommentsId` : c'est elle qui va
         CHERCHER le fil de discussion. Le panneau s'ouvrait vide, et on
         revoyait exactement le défaut signalé. */
      ouvrirCommentaires(ou.postId, trouve);
      /* LE commentaire, pas le panneau. `comment_id` est rempli par
         `notifie_commentaire()` depuis le premier jour et n'était lu par
         PERSONNE — le défaut du 01/10 dans sa forme la plus pure, puisque
         l'écran en avait précisément besoin. */
      setCommentaireCible(ou.commentId);
      /* ON OUVRE LA PUBLICATION SUR SA PROPRE PAGE, au lieu de chercher à
         faire défiler le fil jusqu'à elle. Deux tentatives de défilement
         ont échoué sur son iPhone — voir l'en-tête de
         `PublicationScreen.js` : `scrollToIndex` ne sait pas sauter à une
         carte qui n'est pas montée, et ça ne se vérifie pas au navigateur.
         Ici il n'y a plus de rang, plus de fil, plus de virtualisation. */
      setScreen('publication');
      return;
    }

    /* 2. UNE ANNONCE DE LA PLACE DES PROS → ses réponses. C'est le cas que
       le propriétaire a nommé : « quand c'est des notifications de réponse
       à la Place des pros et que l'on clique dessus, rien ne se passe ». */
    if (ou.quoi === 'annonce') {
      setCommentaireCible(null);
      if (!changerOngletDecouvrir('artisans')) return;
      setAnnonceCible(ou.annonceId);
      setScreen('decouvrir');
      return;
    }

    /* 3. UNE DEMANDE → « Pour moi », sur CETTE demande. Les trois colonnes
       de la section 37 disent aussi QUELLE sorte, donc quelle pastille
       ouvrir : l'écran n'a pas à interpréter le texte du type. */
    if (ou.quoi === 'demande') {
      setCommentaireCible(null);
      if (!changerOngletDecouvrir('pourmoi')) return;
      setDemandeCible({ id: ou.id, origine: ou.origine });
      setScreen('decouvrir');
      return;
    }

    /* 4. LA PORTE DE SECOURS (section 45). Une demande de compte pro
       vient d'arriver : l'administrateur va à la file. */
    if (ou.quoi === 'administration') {
      setCommentaireCible(null);
      if (!adminDemande.current) { adminDemande.current = true; chargerResumeAdmin(); }
      setScreen('admin');
      return;
    }

    /* Le compte vient d'être ouvert en professionnel par l'administration.
       La base a changé `users.type` ; la session, elle, croit encore le
       compte particulier. On réaligne PUIS on redémarre en pro — un
       `setUserType` seul afficherait l'interface pro sans la fiche. */
    if (ou.quoi === 'compte_pro') {
      setCommentaireCible(null);
      await api.alignerTypeDuCompte('pro');
      await start('pro');
      chargerMonEntreprise();
      setScreen('profil');
      showBanner('Votre compte professionnel est ouvert : vous pouvez publier.');
      return;
    }

    /* 5. CE QUI SE PASSE SUR MA PROPRE FICHE : une demande de partenariat,
       un badge accordé ou refusé, des métiers acceptés — et, depuis la
       section 45, une demande de compte pro refusée ou une entreprise
       retirée. Ces deux-là se RELISENT : la carte du profil doit dire ce
       que la base vient de décider, pas ce qu'on savait ce matin. */
    if (ou.quoi === 'profil') {
      setCommentaireCible(null);
      if (n.type === 'demande_pro_refusee') chargerMaDemandePro();
      if (n.type === 'entreprise_retiree') chargerMonEntreprise();
      setScreen('profil');
      chargerPourLeProfil();
      return;
    }

    /* 6. ET CE QUI NE MÈNE NULLE PART LE DIT. Une notification dont la
       cible a disparu — la base passe en `on delete cascade`, mais une
       vieille ligne peut rester — ne doit pas laisser croire à une panne :
       on l'explique, au lieu de ne rien faire. `verifier-notifications`
       refuse qu'un type CONNU tombe ici. */
    showBanner('Cette notification n\u2019a plus rien à montrer.');
  };

  /**
   * Tout marquer comme lu.
   *
   * L'écran se met à jour TOUT DE SUITE, et la base suit. Attendre la
   * réponse du serveur pour effacer vingt points orange donnerait
   * l'impression que le bouton n'a pas marché — et si l'écriture échoue,
   * les notifications repasseront non lues au prochain chargement, ce qui
   * est exactement le bon comportement : on n'a rien perdu.
   */
  const toutMarquerLu = async () => {
    setNotifications((liste) => liste.map((n) => ({ ...n, lue: true })));
    try {
      await api.marquerToutesNotificationsLues();
    } catch (e) {
      showErreur(messageClair(e, "Les notifications n'ont pas pu être marquées lues"));
    }
  };

  /* ---------- les demandes qu'on m'adresse ---------- */

  /**
   * Charger « Pour moi ».
   *
   * À LA DEMANDE, et pas au démarrage : `loadAll()` est déjà ce qui décide
   * si l'application s'ouvre vite ou non. Ces demandes n'intéressent que
   * l'artisan, et seulement quand il ouvre l'onglet.
   *
   * `silencieux` sert au rafraîchissement d'arrière-plan : on ne remet pas
   * l'écran en « Chargement… » alors qu'il affiche déjà quelque chose.
   */
  /* LE SIGNAL NE COÛTE RIEN.
     On ne charge pas les demandes au démarrage pour savoir s'il y en a : la
     base vient d'écrire une notification pour chacune, et elle est déjà
     chargée. Une notification non lue de type `devis`, `rappel` ou `sos`
     veut dire, littéralement, « une demande vient d'arriver ». */
  const TYPES_DEMANDE = ['devis', 'rappel', 'sos'];
  const nouvellesDemandes = notifications.filter(
    (n) => !n.lue && TYPES_DEMANDE.includes(n.type),
  );

  /* QUI PEUT ADMINISTRER EST DÉCIDÉ PAR LA BASE, pas par une liste
     d'adresses écrite ici. `admin_resume()` rend `{ admin: false }` à tout
     le monde sauf aux lignes de `public.administrateurs`, et elle ne lève
     PAS d'erreur pour les autres : un utilisateur ordinaire ne doit pas
     remplir les journaux d'erreurs du projet en ouvrant son profil.

     `aTraiter` additionne les deux files : c'est ce que porte la pastille,
     et une pastille qui compte une seule des deux ferait manquer l'autre. */
  const chargerResumeAdmin = async () => {
    try {
      const r = await api.resumeAdmin();
      /* TOUTES LES FILES, et d'abord celle qui compte le plus : un artisan
         qui attend qu'on ouvre son compte n'a encore RIEN d'autre (section
         45). Les deux files du référentiel n'y étaient pas non plus —
         relevé par la relecture du plan : une pastille qui compte une file
         sur cinq fait manquer les quatre autres. */
      setAdmin(r && r.admin
        ? {
          ...r,
          aTraiter: (r.verifications || 0) + (r.signalements || 0)
            + (r.demandes_pro || 0) + (r.metiers || 0) + (r.specialites || 0),
        }
        : null);
    } catch (e) {
      /* Un back-office qui ne répond pas n'est PAS une panne de
         l'application : on n'affiche simplement pas le bouton. Afficher un
         bandeau rouge ici alarmerait tout le monde pour une fonction que
         presque personne n'utilise. */
      setAdmin(null);
    }
  };

  /* ---------- l'entreprise et la demande de compte pro (section 45) ---------- */

  /* Lues À LA DEMANDE, comme le résumé d'administration : un appel de plus
     au démarrage pour une ligne que l'on ne regarde que sur son profil
     serait un mauvais échange. Un échec ne bloque rien — il se DIT, sur la
     carte concernée, au lieu de ressembler à « aucune entreprise ». */
  const chargerMonEntreprise = async () => {
    setEntrepriseEtat('charge');
    try {
      const active = await api.monEntreprise();
      setMonEntreprise(active);
      setEntrepriseRetiree(active ? null : await api.monEntrepriseRetiree());
      setEntrepriseEtat('pret');
    } catch (e) {
      setEntrepriseEtat('echec');
    }
  };

  /**
   * OUVRIR « MON ENTREPRISE » — la même porte pour « Mon profil » et pour
   * « Modifier mon profil ». Deux façons d'arriver au même écran doivent
   * faire exactement le même travail (la règle de `changerOngletDecouvrir`) :
   * lire l'entreprise si elle ne l'a pas encore été — ou si la lecture
   * avait échoué —, puis monter la fenêtre sur une clé neuve.
   *
   * `section` doit être une CHAÎNE : passée telle quelle à un `onPress`,
   * cette fonction recevrait l'événement d'appui comme ancre.
   */
  const ouvrirMonEntreprise = (section = null) => {
    if (entrepriseEtat === 'jamais' || entrepriseEtat === 'echec') chargerMonEntreprise();
    setOuvertureEntreprise((o) => ({ cle: o.cle + 1, section: typeof section === 'string' ? section : null }));
    setEntrepriseOuverte(true);
  };

  const chargerMaDemandePro = async () => {
    setDemandeProEtat('charge');
    try {
      setMaDemandePro(await api.maDemandePro());
      setDemandeProEtat('pret');
    } catch (e) {
      setDemandeProEtat('echec');
    }
  };

  /* Ce que le profil doit savoir, la première fois qu'on l'ouvre. */
  const chargerPourLeProfil = () => {
    if (userType === 'pro' && entrepriseEtat === 'jamais') chargerMonEntreprise();
    /* « N publications » sur le profil : COMPTÉ par la base, plus déduit
       des vingt publications du fil chargé (lot S-c). */
    if (userType === 'pro') lireNbMesPublications();
    if (userType === 'particulier' && demandeProEtat === 'jamais') chargerMaDemandePro();
  };

  /**
   * PASSER EN COMPTE PROFESSIONNEL — un particulier dont le répertoire
   * connaît l'entreprise.
   *
   * La base fait tout (`devenir_pro`) ; ici, on REDÉMARRE en pro. Pas un
   * `setUserType('pro')` seul : il faut charger la fiche qui vient de
   * naître, sinon l'écran pro s'afficherait sur une fiche absente.
   */
  const devenirPro = async ({ siret, entreprise, metiers }) => {
    await api.devenirPro({ siret, entreprise, metiers, cguVersion: VERSION_CGU });
    await start('pro');
    /* `start()` remet l'entreprise à « jamais lue » : sans cette lecture,
       le profil qui s'ouvre ne disait ni l'entreprise ni l'étape 1 du
       rappel tant qu'on ne retouchait pas l'onglet (relecture adverse).
       Et pas `chargerPourLeProfil()` : elle lit l'ANCIEN type de compte,
       celui de sa fermeture. */
    chargerMonEntreprise();
    setScreen('profil');
    showBanner('Votre compte est professionnel. Vous pouvez publier.');
  };

  /* La porte de secours, depuis un compte particulier déjà ouvert. */
  const demanderComptePro = async (demande) => {
    await api.demanderComptePro(demande);
    await chargerMaDemandePro();
    setScreen('profil');
    showBanner('Demande envoyée. Opus vous répondra dans vos notifications.');
  };

  /* LE JUSTIFICATIF va dans l'espace PRIVÉ `documents`, sous
     `<compte>/demande-pro/…` — jamais par la messagerie, où une pièce
     jointe ne se retire pas et se lit à deux. La base refuse d'ailleurs un
     chemin rangé dans le dossier d'un autre (`demande_pro_justificatif_check`). */
  const joindreJustificatif = async (doc) => {
    try {
      const chemin = await envoyerFichier({
        uri: doc.uri, bucket: 'documents', nom: 'demande-pro/justificatif',
        userId: api.getUserId(), nomOrigine: doc.nom || null, typeMime: doc.type || null,
      });
      await api.completerMaDemandePro({ justificatif: chemin });
      await chargerMaDemandePro();
      showBanner('Justificatif joint à votre demande.');
    } catch (e) {
      showErreur(messageClair(e, 'Le justificatif n’a pas pu être joint'));
    }
  };

  const annulerDemandePro = async () => {
    try {
      await api.annulerMaDemandePro();
      await chargerMaDemandePro();
      showBanner('Votre demande est annulée.');
    } catch (e) {
      showErreur(messageClair(e, 'La demande n’a pas pu être annulée'));
    }
  };

  /* « Revérifier mon SIRET », « Faire une nouvelle demande », « Je suis
     artisan » : la même porte, ouverte sur le bon numéro. */
  const ouvrirPasserPro = (siret = '', { demandeEnAttente = false } = {}) => {
    setPasserProSiret(siret || '');
    setPasserProEnAttente(!!demandeEnAttente);
    setScreen('passerPro');
  };

  /* RATTACHER SON SIRET depuis « Mon entreprise ». Immédiat, avec son
     propre bouton : rien à voir avec « Enregistrer ». L'écran reçoit
     l'identité rendue par la base, pas celle qu'il a affichée. */
  const rattacherMonSiret = async (siret) => {
    const identite = await api.rattacherMonSiret(siret);
    setMonEntreprise(identite);
    setEntrepriseEtat('pret');
    showBanner('Votre entreprise est rattachée à votre fiche.');
    return identite;
  };

  /**
   * ÉCRIRE AU DEMANDEUR, depuis l'administration.
   *
   * La conversation EXISTANTE si elle existe — sinon on en ouvre une —, et
   * un message PRÉREMPLI qui dit qui écrit et pourquoi. Dans la liste des
   * conversations, l'administrateur apparaît sous le nom de SA fiche
   * d'artisan : sans cette phrase, le demandeur recevrait d'un « artisan »
   * inconnu une question sur son entreprise — le schéma d'hameçonnage
   * qu'il faudrait au contraire apprendre à refuser. Et on n'y demande
   * JAMAIS une pièce : elle se joint depuis le profil, dans l'espace privé.
   */
  const ecrireAuDemandeur = async ({ compteId, nom, ville, siret }) => {
    setAmorceMessage('Bonjour, ici l’administration d’Opus, au sujet de votre demande de '
      + `compte professionnel (SIRET ${formaterSiret(siret)}). `);
    const existante = conversations.find((c) => (c.autre && String(c.autre.id) === String(compteId))
      || (c.contact && c.contact.id === `part-${compteId}`));
    if (existante) {
      await ouvrirConversation(existante.id);
      return;
    }
    const ouverte = await contacterParticulier({
      id: compteId, nom: nom || 'Demandeur', ville, avatarUrl: null,
    });
    /* L'AMORCE NE SURVIT PAS À UN ÉCHEC (relecture adverse, 15/10). Restée
       en attente, elle se versait dans le premier champ vide de la
       conversation SUIVANTE — celle d'un client, par exemple, qui aurait
       reçu « ici l'administration d'Opus… » avec le SIRET d'un autre. */
    if (!ouverte) setAmorceMessage('');
  };

  const chargerDemandesRecues = async ({ silencieux = false } = {}) => {
    if (!silencieux) setDemandesRecuesEtat('charge');
    try {
      setDemandesRecues(await api.chargerDemandesRecues());
      setDemandesFermees(new Set());
      setDemandesRecuesEtat('pret');
      demandesRecuesChargees.current = true;
    } catch (e) {
      setDemandesRecuesEtat('echec');
      showErreur(messageClair(e, "Vos demandes n'ont pas pu être chargées"));
    }
  };

  /**
   * Accepter, refuser, clore.
   *
   * L'écran se met à jour tout de suite et la base suit — même raison que
   * pour les notifications : attendre le serveur pour faire bouger un
   * bouton donne l'impression qu'il n'a pas marché. En cas d'échec, on
   * remet la demande dans son état d'avant ET on le dit : une demande
   * qu'on croit acceptée alors qu'elle ne l'est pas, c'est un client qui
   * attend pour rien.
   */
  /** Éteindre le signal : les notifications de demande passent lues. */
  const marquerDemandesVues = () => {
    const aEteindre = nouvellesDemandes.map((n) => n.id);
    if (!aEteindre.length) return;
    setNotifications((liste) => liste.map((n) => (
      aEteindre.includes(n.id) ? { ...n, lue: true } : n
    )));
    /* On n'attend pas, et on ne crie pas si ça échoue : au pire la
       pastille revient au prochain chargement, ce qui est le bon
       comportement — on n'a rien perdu. */
    aEteindre.forEach((id) => { api.markNotificationRead(id).catch(() => {}); });
  };

  const repondreDemandeRecue = async (demande, statut) => {
    const avant = demande.statut;
    setDemandesRecues((liste) => liste.map((d) => (
      d.id === demande.id ? { ...d, statut } : d
    )));
    try {
      const { statut: enBase } = await api.repondreDemandeRecue(demande.genre, demande.id, statut);
      setDemandesRecues((liste) => liste.map((d) => (
        d.id === demande.id ? { ...d, statut: enBase } : d
      )));
      /* « LE CLIENT EST PRÉVENU » NE S'ÉCRIT QUE QUAND C'EST VRAI (lot S-b).
         Une acceptation le prévient toujours : la base refuse d'accepter
         sous un blocage, dans un sens comme dans l'autre (OP020). Un REFUS,
         lui, se tait si le client a bloqué l'artisan — et l'artisan ne voit
         pas les blocages des autres : la phrase ne promet donc rien. */
      if (statut === 'accepte') {
        showBanner(demande.telephone
          ? `Demande acceptée. Vous pouvez appeler ${demande.nom} au ${demande.telephone}.`
          : 'Demande acceptée. Le client est prévenu.');
      } else if (statut === 'refuse') {
        showBanner('Demande refusée. Elle passe dans « Terminées ».');
      } else {
        showBanner('Demande close.');
      }
    } catch (e) {
      const code = String((e && e.code) || '');
      if (code === 'OP020') {
        /* On ne peut plus l'ACCEPTER : la carte garde « Refuser ». */
        setDemandesFermees((f) => new Set([...f, demande.id]));
        setDemandesRecues((liste) => liste.map((d) => (
          d.id === demande.id ? { ...d, statut: avant } : d
        )));
      } else if (code === 'OP019') {
        /* L'ÉTAT A CHANGÉ AILLEURS (un autre téléphone, une autre session) :
           on RELIT plutôt que de remettre un état qui reproposerait le même
           bouton. La phrase de la base dit déjà où en est la demande. */
        chargerDemandesRecues({ silencieux: true });
      } else {
        setDemandesRecues((liste) => liste.map((d) => (
          d.id === demande.id ? { ...d, statut: avant } : d
        )));
      }
      showErreur(messageClair(e, "La réponse n'est pas partie"));
    }
  };

  /* ---------- mon compte ---------- */
  /**
   * Demande de modification des métiers, pour un profil déjà vérifié.
   * La base n'en accepte qu'une en attente à la fois : le message d'erreur
   * le dit plutôt que de laisser croire à une panne.
   */
  const demanderMetiers = async ({ metiersVoulus, motif }) => {
    const moi = pros[myProId] || {};
    try {
      await api.demanderChangementMetiers({
        metiersActuels: moi.metiers || (moi.metier ? [moi.metier] : []),
        metiersVoulus,
        motif,
      });
      setDemandeMetiers({ metiers_voulus: metiersVoulus, motif, statut: 'en_attente' });
      showBanner('Demande envoyée. Vos métiers actuels restent en place en attendant.');
    } catch (e) {
      const dejaUne = String(e.message || e).includes('idx_metier_demande_unique_en_attente');
      showErreur(dejaUne
        ? 'Vous avez déjà une demande en cours d\'examen.'
        : messageClair(e, 'Demande impossible'));
    }
  };

  const enregistrerProfil = async ({ profil, sos }) => {
    let complet = profil;

    /* TROIS ÉTAPES, TROIS MESSAGES DISTINCTS
       --------------------------------------
       Tout était dans un seul `try`, et l'échec s'annonçait toujours par
       « Enregistrement impossible ». Or ces trois étapes échouent pour des
       raisons qui n'ont rien à voir : l'envoi d'une image dépend du réseau
       et du stockage, l'écriture de la fiche dépend de la base. Le
       29/09/2026, une photo de profil refusait de s'enregistrer, et le
       message ne disait pas laquelle des trois avait lâché.

       On nomme donc l'étape. Sur un défaut qu'on ne peut pas reproduire —
       l'envoi depuis un téléphone n'existe pas dans le conteneur où je
       travaille — c'est la moitié du chemin. */
    const uid = api.getUserId();
    let avatarUrl = profil.avatarUrl;
    let bannerUrl = profil.bannerUrl;

    if (estFichierLocal(profil.avatarUrl)) {
      try {
        avatarUrl = await envoyerFichier({
          uri: profil.avatarUrl, bucket: 'avatars', nom: 'avatar', userId: uid,
        });
      } catch (e) {
        showErreur(messageClair(e, 'Envoi de la photo de profil impossible'));
        return;
      }
    }

    if (estFichierLocal(profil.bannerUrl)) {
      try {
        bannerUrl = await envoyerFichier({
          uri: profil.bannerUrl, bucket: 'bannieres', nom: 'banniere', userId: uid,
        });
      } catch (e) {
        showErreur(messageClair(e, 'Envoi de la bannière impossible'));
        return;
      }
    }

    /* MÊME RATTRAPAGE POUR LA FICHE PRO, et c'est celui qui compte le plus :
       sans MES coordonnées, aucun filtre « autour de moi » ne peut
       fonctionner, quelles que soient les coordonnées des autres. Relevé le
       04/10/2026 : 1 fiche sur 7 en avait. */
    let lieuPro = profil;
    try {
      lieuPro = await completerLieu({
        affichage: profil.ville, codePostal: profil.codePostal,
        codeInsee: profil.codeInsee,
        latitude: profil.latitude, longitude: profil.longitude,
      });
    } catch { lieuPro = profil; }

    complet = {
      ...profil,
      avatarUrl,
      bannerUrl,
      codePostal: lieuPro.codePostal || null,
      codeInsee: lieuPro.codeInsee || null,
      latitude: lieuPro.latitude || null,
      longitude: lieuPro.longitude || null,
    };

    try {
      await api.updateProfile({ userType, profil: complet });
    } catch (e) {
      showErreur(messageClair(e, 'Enregistrement de la fiche impossible'));
      return;
    }

    if (sos) {
      try {
        await api.updateSosAvailability(sos);
      } catch (e) {
        showErreur(messageClair(e, 'Disponibilité aux urgences non enregistrée'));
        return;
      }
    }

    if (userType === 'pro') {
      setPros((prev) => (prev[myProId]
        ? { ...prev, [myProId]: { ...prev[myProId], ...complet } }
        : prev));
    } else {
      setMonProfil((p) => ({ ...p, ...complet }));
    }
    /* `mesSos` est une LISTE de lignes : celle qu'on vient d'écrire, et les
       autres ÉTEINTES — exactement ce que `updateSosAvailability` vient de
       faire en base. Sans ce recalcul, l'écran garderait la forme d'avant
       et dirait qu'une disponibilité éteinte est toujours active. */
    if (sos) {
      setMesSos((m) => {
        const avant = m && Array.isArray(m.lignes) ? m.lignes : [];
        const autres = avant
          .filter((l) => l.metierKey !== sos.metierKey)
          .map((l) => ({ ...l, actif: false }));
        const ecrite = sos.metierKey
          ? [{
            metierKey: sos.metierKey, actif: sos.actif, rayonKm: sos.rayonKm, delaiMinutes: sos.delaiMinutes,
          }]
          : [];
        return { lignes: [...ecrite, ...autres] };
      });
    }

    setScreen('profil');
    showBanner('Profil enregistré.');
  };

  /**
   * Envoi du Kbis et de l'attestation d'assurance.
   * Le profil passe en « en attente » : c'est vous qui validez depuis Supabase.
   */
  const envoyerDocuments = async ({ kbis, assurance, rgeFichier, rge }) => {
    try {
      const uid = api.getUserId();
      const kbisPath = kbis
        ? await envoyerFichier({ uri: kbis.uri, bucket: 'documents', nom: 'kbis', userId: uid })
        : null;
      const assurancePath = assurance
        ? await envoyerFichier({ uri: assurance.uri, bucket: 'documents', nom: 'assurance', userId: uid })
        : null;
      /* L'attestation RGE rejoint les deux autres dans l'espace privé
         `documents` : elle porte un numéro de qualification, elle n'a rien
         à faire dans un espace public. */
      const rgePath = rgeFichier
        ? await envoyerFichier({ uri: rgeFichier.uri, bucket: 'documents', nom: 'rge', userId: uid })
        : null;

      await api.submitDocuments({ kbisPath, assurancePath, rgePath, rge });

      /* L'ÉTAT AFFICHÉ SUIT LA RÈGLE DE LA BASE (lot S-a) : une pièce
         validée remplacée est suspendue, et le badge avec elle. Sans ça,
         l'écran gardait « À jour » à côté de « En attente », et le badge,
         jusqu'au prochain rechargement. `apresEnvoiDesPieces()` redit la
         règle de `tient_le_profil_pro()` ; elle vit dans un fichier que
         `node` sait ouvrir, pour qu'un contrôle la fasse tourner. */
      const avant = pros[myProId];
      const suspendu = !!(avant && avant.verifie
        && envoiSuspendLeBadge(avant, { kbis: !!kbisPath, assurance: !!assurancePath }));
      setPros((prev) => (prev[myProId]
        ? {
            ...prev,
            [myProId]: apresEnvoiDesPieces(prev[myProId],
              { kbisPath, assurancePath, rgePath, rge }),
          }
        : prev));

      setScreen('profil');
      /* Un envoi RGE sans fichier est une DÉCLARATION, et elle peut être un
         retrait : « Certification RGE envoyée » à quelqu'un qui vient de la
         retirer serait faux (relecture « écran »). */
      showBanner(suspendu
        ? 'Documents envoyés. Votre badge est suspendu jusqu’à ce que l’administration regarde la nouvelle pièce.'
        : (kbisPath || assurancePath)
          ? 'Documents envoyés. Votre profil passe en vérification.'
          : rgePath
            ? 'Attestation RGE envoyée.'
            : (rge && !rge.declare)
              ? 'Déclaration RGE retirée.'
              : 'Déclaration RGE enregistrée.');
    } catch (e) {
      showErreur(messageClair(e, 'Envoi impossible'));
    }
  };

  /**
   * DÉCONNEXION : on rend la main à `App.js`, qui REMONTE ce composant.
   *
   * Cette fonction vidait vingt-cinq états à la main ; il y en a
   * quatre-vingt-dix. Constaté le 17/10/2026 en changeant de compte sur
   * l'iPhone : « Administration » ne revenait pas (`admin` et
   * `adminDemande` n'étaient pas dans la liste), et surtout le carnet de
   * clients, les demandes reçues et un brouillon de publication du compte
   * d'avant restaient à l'écran pour le suivant. Un remontage n'oublie
   * rien, et n'oubliera pas non plus l'état qu'on ajoutera demain.
   *
   * `message` : ce que la nouvelle instance doit afficher en arrivant.
   */
  const deconnexion = async (message = null) => {
    /* Rien de tapé dans un devis ne se perd sans le dire : la garde AVANT de
       fermer la session. */
    if (!(await quitterSaisieDevis())) return;
    try { await api.signOut(); } catch (e) { /* rien à faire de plus */ }
    /* LE SECTEUR DU FIL NE PASSE PAS AU COMPTE SUIVANT (lot S-d). Il survit
       à la fermeture de l'application — c'est voulu —, mais une commune et
       ses coordonnées restées sur le téléphone se retrouvaient chez le
       prochain compte qui s'y connectait. Le message d'une demande de compte
       pro, lui, reste : il porte l'adresse du compte auquel il est destiné,
       et ne part qu'à sa première connexion. */
    try { await AsyncStorage.removeItem(CLE_SECTEUR); } catch (e) { /* rien à faire de plus */ }
    /* LES PHOTOS GARDÉES SUR LE TÉLÉPHONE pour s'afficher plus vite —
       vignettes des pièces jointes PRIVÉES de la messagerie comprises —
       ne passent pas non plus au compte suivant (relecture du 30/10). Un
       cache vide n'est pas une panne : les photos se rechargent. */
    try {
      if (typeof Image.clearDiskCache === 'function') await Image.clearDiskCache();
      if (typeof Image.clearMemoryCache === 'function') await Image.clearMemoryCache();
    } catch (e) { /* rien à faire de plus */ }
    /* LES PAGES DES DEVIS VALIDÉS gardées sur le téléphone (2c-3b-2, cahier
       2c-3b §4.4) — `Paths.cache/devis-valides/` : un PDF qui porte le nom
       et l'adresse d'un client ne passe pas au compte suivant, ni ne survit
       à un compte supprimé (`supprimerMonCompte` passe par ici). La même
       porte que les autres fichiers du compte ; ne lève jamais. */
    try { effacerLesDevisValides(); } catch (e) { /* rien à faire de plus */ }
    /* 2c-3b-4b (plan v2 §D.7, M-8) : les documents ROUVERTS depuis la fiche
       d'un devis validé (`Paths.cache/devis-ouverts/`), pour la même raison.
       Ne lève jamais. */
    try { effacerLesDocumentsOuverts(); } catch (e) { /* rien à faire de plus */ }
    /* 2c-4a (cahier 2c-4 v2 §4.6, T13) : les fichiers préparés pour la
       feuille de partage (`Paths.cache/devis-envois/`), pour la même raison,
       juste après les documents rouverts. Ne lève jamais. */
    try { effacerLesEnvois(); } catch (e) { /* rien à faire de plus */ }
    /* Seul un TEXTE passe : un événement d'appui glissé là par erreur
       ferait planter le bandeau de l'instance suivante. */
    onSortie(typeof message === 'string' ? message : null);
  };

  /* ---------- modération et droits des personnes ---------- */

  /**
   * Supprimer son compte.
   *
   * La suppression côté serveur se fait en deux temps (voir api.js). Quoi
   * qu'il arrive ensuite, on repart de l'écran d'accueil et on vide tout ce
   * qui est en mémoire : laisser des publications affichées après une
   * suppression donnerait l'impression qu'elle n'a pas eu lieu.
   */
  const supprimerMonCompte = async () => {
    try {
      const resultat = await api.supprimerMonCompte();
      /* Le message passe PAR la déconnexion : posé ici avec `showBanner`,
         il s'afficherait sur une instance qui est en train de partir. Et il
         dit quand une partie des fichiers a résisté (lot S-a). */
      if (resultat && resultat.fichiersRestes) {
        await deconnexion('Votre compte a été supprimé, mais une partie de vos fichiers n’a pas pu être retirée.');
        return;
      }
      await deconnexion('Votre compte a été supprimé. Merci d’être passé par Opus.');
    } catch (e) {
      /* Cas particulier : les données sont parties mais le compte de
         connexion subsiste. On le DIT, au lieu de laisser croire à un
         échec complet — et on déconnecte quand même. */
      if (e && e.partiel) {
        await deconnexion(e.message);
        return;
      }
      throw e;
    }
  };

  /**
   * Signaler un contenu. L'écran ouvre la modale en disant QUOI ; elle
   * s'occupe du reste, y compris du blocage si la personne préfère ça.
   */
  const ouvrirSignalement = (cible) => setASignaler(cible);

  const bloquerPersonne = async (userId) => {
    await api.bloquer(userId);
    /* On retire tout de suite ce qui vient de cette personne : la base ne le
       renverra plus, mais ce qui est déjà affiché à l'écran, si. */
    setPosts((ps) => ps.filter((post) => String(post.proId) !== String(userId)));
    setDemandes((ds) => ds.filter((d) => String(d.auteurId) !== String(userId)));
    /* Les TROIS formes d'une conversation (chargée, ou construite à
       l'instant par « Répondre » ou « Envoyer un message ») : regarder
       `proId` seul laissait celle d'un particulier tout juste contacté
       (troisième relecture du 27/10). */
    setConversations((cs) => cs.filter((c) => !conversationConcerne(c, userId)));
    setFollowingIds((ids) => {
      const suite = new Set(ids);
      suite.delete(userId);
      return suite;
    });
    /* La fiche ouverte de cette personne : plus de « Envoyer un message »,
       que la base refuserait (seconde relecture du 31/10). */
    setProfilPublic((p) => (p && String(p.id) === String(userId) ? { ...p, bloque: true } : p));
  };

  /* ---------- demandes de particuliers ---------- */
  const publierDemande = async ({
    metier, ville, texte, codePostal, latitude, longitude, photos = [],
    budget = null, urgence = 'quand_possible',
  }) => {
    let id = `local-${Date.now()}`;
    let envoyees = photos;
    let lieu = { affichage: ville, codePostal, latitude, longitude };
    setLoading(true);
    try {
      const uid = api.getUserId();
      envoyees = [];
      for (const uri of photos) {
        envoyees.push(estFichierLocal(uri)
          ? await envoyerFichier({ uri, bucket: 'publications', nom: 'demande', userId: uid })
          : uri);
      }
      /* LES COORDONNÉES, RETROUVÉES AU MOMENT D'ENREGISTRER — comme
         l'annonce, le profil, la publication et l'inscription. Une ville
         TAPÉE sans toucher de suggestion n'en avait aucune, et la demande
         passait derrière tout le reste dès que « Les plus proches » est
         allumée — urgente, de mon métier, dans ma commune, derrière un
         chantier à 300 km (relecture du 26/10/2026). Le centre de la
         COMMUNE, jamais une adresse. L'échec ne bloque rien : la demande
         part sans, et l'écran dit qu'elle n'est pas placée. */
      try {
        lieu = await completerLieu(lieu);
      } catch { /* jamais de demande refusée pour ça */ }
      const ligne = await api.createDemande({
        metier, ville, texte,
        codePostal: lieu.codePostal || codePostal || null,
        latitude: lieu.latitude,
        longitude: lieu.longitude,
        media: envoyees[0] || null, medias: envoyees,
        budget, urgence,
      });
      if (ligne) id = ligne.id;
    } catch (e) {
      setLoading(false);
      showErreur(messageClair(e, 'Publication impossible'));
      return;
    }
    setLoading(false);

    setDemandes((ds) => [{
      id,
      auteurId: api.getUserId(),
      auteur: monProfil.nom || 'Vous',
      avatarUrl: monProfil.avatarUrl || null,
      metier,
      ville: ville || 'Non précisée',
      codePostal: lieu.codePostal || codePostal || null,
      latitude: lieu.latitude,
      longitude: lieu.longitude,
      texte,
      media: envoyees[0] || null,
      medias: envoyees,
      time: "À l'instant",
      reponses: 0,
      budget, urgence,
    }, ...ds]);
    /* Rien ne PRÉVIENT les professionnels d'une demande publiée (aucune
       notification), et tous la voient, pas seulement ceux du métier : le
       message dit ce que la base fait, comme l'encart (26/10/2026). */
    showBanner('Votre demande est publiée. Les professionnels d’Opus la voient dans leur onglet Demandes.');
  };

  const repondreDemande = async (demande) => {
    /* LA RÉPONSE D'ABORD, LA CONVERSATION ENSUITE, ET « VOUS AVEZ RÉPONDU »
       SEULEMENT UNE FOIS LA CONVERSATION OUVERTE (lot S-b, relectures du 26
       et du 27/10). Tout le geste vit dans `repondre-demande.js`, qui
       n'importe rien et que `verifier-demandes` fait tourner : un échec de
       la conversation laisse « Répondre » sur la carte, et un nouvel appui
       repart — la réponse déjà comptée ne compte pas deux fois. */
    const issue = await repondreEtOuvrir({
      demande,
      conversations,
      repondre: (id) => api.repondreADemande(id, null),
      creer: (id) => api.createConversationWithClient(id),
      relire: (id) => api.conversationAvecClient(id),
    });
    if (issue.etat === 'fermee') {
      /* Une phrase NEUTRE, qui couvre la demande fermée comme le blocage
         sans dire lequel — et la carte quitte la liste : la base ne la
         rendrait plus, ni fermée, ni masquée. (Sa PROPRE demande n'a pas
         de « Répondre » : `DemandesScreen` le cache.) */
      showErreur(issue.message);
      setDemandes((ds) => ds.filter((d) => d.id !== demande.id));
      return;
    }
    if (issue.etat === 'echec_reponse') {
      showErreur(messageClair(issue.erreur, 'Votre réponse n’a pas été enregistrée'));
      return;
    }
    if (issue.comptee) {
      setDemandes((ds) => ds.map((d) => (
        d.id === demande.id && Number.isInteger(d.reponses) ? { ...d, reponses: d.reponses + 1 } : d
      )));
    }
    if (issue.etat === 'echec_conversation') {
      showErreur('Votre réponse est enregistrée, mais la conversation n’a pas pu s’ouvrir : '
        + 'touchez « Répondre » de nouveau.');
      return;
    }

    let conv = conversations.find((c) => c.id === issue.id) || null;
    if (!conv) {
      conv = {
        id: issue.id || `local-${Date.now()}`,
        /* La MÊME forme qu'une conversation chargée de la base, où `proId`
           vaut l'identifiant de l'autre (`api.js`) : `null` laissait la
           conversation affichée après un blocage. */
        proId: demande.auteurId,
        /* La photo du particulier arrive avec la demande : on la reprend,
           au lieu de laisser une pastille vide jusqu'au prochain
           rechargement. */
        autre: {
          id: demande.auteurId,
          nom: demande.auteur,
          avatarUrl: demande.avatarUrl || null,
          type: 'particulier',
        },
        contact: {
          id: `part-${demande.auteurId}`,
          titre: demande.auteur,
          metier: `Demande · ${nomMetier(demande.metier)}`,
          avatarUrl: demande.avatarUrl || null,
        },
        /* Relue de la base : elle a peut-être déjà des messages, on les
           charge en l'ouvrant (`null` = pas encore chargés). Neuve : aucun. */
        messages: issue.relue ? null : [],
      };
      const neuve = conv;
      setConversations((cs) => (cs.some((c) => c.id === neuve.id) ? cs : [neuve, ...cs]));
    }

    /* Se souvenir qu'on a répondu — APRÈS l'ouverture, jamais avant. */
    setMesReponsesDemandes((r) => new Set([...r, demande.id]));
    await ouvrirConversation(conv.id, conv);
  };

  /**
   * « J'AI TROUVÉ » — l'auteur referme sa demande, ou la rouvre.
   *
   * `statut` existait depuis le premier jour et RIEN ne le lisait : une
   * demande ne se fermait jamais, et la liste des artisans gardait des
   * chantiers faits depuis six mois. C'est la même famille que les trois
   * tables du 01/10 — une colonne écrite que personne ne relit.
   *
   * On met à jour l'écran AVANT la base, puis on remet en place si elle
   * refuse : fermer sa demande est un geste sans conséquence, et attendre
   * le réseau pour voir une étiquette changer donne l'impression que rien
   * ne s'est passé.
   */
  const changerStatutDemande = async (id, statut) => {
    const avant = demandes;
    setDemandes((ds) => ds.map((d) => (d.id === id ? { ...d, statut } : d)));
    try {
      await api.changerStatutDemande(id, statut);
      showBanner(statut === 'pourvue'
        ? 'Demande fermée. Les artisans ne la voient plus.'
        : 'Demande rouverte.');
    } catch (e) {
      setDemandes(avant);
      showErreur(messageClair(e, 'La demande n’a pas pu être modifiée'));
    }
  };

  /* ---------- la Place des pros ---------- */
  const publierAnnonce = async (annonce) => {
    let id = `local-${Date.now()}`;
    /* LES PHOTOS PARTENT AVANT L'ANNONCE, exactement comme pour une demande
       de particulier : ce qui est rangé en base, ce sont des ADRESSES, et
       une adresse qui pointe encore sur le téléphone ne s'affiche chez
       personne. `estFichierLocal` laisse passer ce qui est déjà en ligne —
       sans quoi republier renverrait les mêmes photos une seconde fois. */
    let medias = annonce.medias || [];
    let lieu = annonce;
    setLoading(true);
    try {
      const uid = api.getUserId();
      const envoyees = [];
      for (const uri of medias) {
        envoyees.push(estFichierLocal(uri)
          ? await envoyerFichier({ uri, bucket: 'publications', nom: 'annonce', userId: uid })
          : uri);
      }
      medias = envoyees.filter(Boolean);
      /* LES COORDONNÉES, RETROUVÉES AU MOMENT D'ENREGISTRER.
         Le champ ville du formulaire est PRÉ-REMPLI depuis le profil :
         personne ne le touche, donc personne ne choisit de suggestion,
         donc aucune annonce n'avait jamais de coordonnées — relevé le
         04/10/2026, 0 sur 4 sur la vraie base. Sans elles, le filtre par
         secteur ne trouve rien et le tri par proximité ne trie rien.
         L'échec ne bloque pas : la ligne part sans, et le prochain
         enregistrement la complétera. */
      try {
        lieu = await completerLieu({
          affichage: annonce.ville, codePostal: annonce.codePostal,
          latitude: annonce.latitude, longitude: annonce.longitude,
        });
      } catch { lieu = annonce; }   // jamais de publication refusée pour ça
      const ligne = await api.publierAnnonce({
        ...annonce, medias,
        codePostal: lieu.codePostal || null,
        latitude: lieu.latitude || null,
        longitude: lieu.longitude || null,
      });
      if (ligne) id = ligne.id;
    } catch (e) {
      setLoading(false);
      showErreur(messageClair(e, 'Publication impossible'));
      return;
    }
    setLoading(false);
    const moi = pros[myProId] || {};
    setAnnonces((as) => [{
      ...annonce,
      codePostal: lieu.codePostal || null,
      latitude: lieu.latitude || null,
      longitude: lieu.longitude || null,
      medias,
      id,
      time: "À l'instant",
      reponses: 0,
      aMoi: true,
      jyAiRepondu: false,
      auteurId: myProId,
      auteur: {
        id: myProId,
        entreprise: moi.entreprise,
        metier: moi.metier,
        metiers: moi.metiers || [],
        ville: moi.ville,
        verifie: !!moi.verifie,
        avatarUrl: moi.avatarUrl,
        latitude: moi.latitude,
        longitude: moi.longitude,
      },
    }, ...as]);
    showBanner('Annonce publiée sur la Place des pros.');
  };

  /**
   * Répondre à une annonce ouvre une conversation avec son auteur : c'est
   * un artisan, donc le mécanisme des messages entre pros existe déjà.
   */
  /**
   * RÉPONDRE À UNE ANNONCE — et le message part VRAIMENT.
   *
   * Avant le 04/10/2026, cette fonction écrivait la ligne de réponse puis
   * posait une AMORCE dans la conversation : un brouillon. Si le répondant
   * l'abandonnait — ce que fait la moitié des gens —, l'auteur voyait son
   * compteur monter et n'entendait jamais personne. Un « 3 réponses » qui
   * ne veut rien dire.
   *
   * L'ORDRE COMPTE, et il est l'inverse de ce qu'on écrirait d'instinct :
   * on envoie le message D'ABORD, on enregistre la réponse ENSUITE. Si
   * l'envoi échoue, il n'y a pas de réponse fantôme à expliquer.
   */
  const repondreAnnonce = async (annonce, texte) => {
    if (!annonce.auteur) return;
    const message = String(texte || '').trim();
    if (!message) return;

    try {
      const conv = await handleContact({ id: annonce.auteur.id }, 'message');
      if (!conv) throw new Error('La conversation n’a pas pu être ouverte.');
      await sendMessage(message, null, conv.id);
      await api.repondreAnnonce(annonce.id, message);
    } catch (e) {
      showErreur(messageClair(e, 'Réponse impossible'));
      return;
    }

    setAnnonces((as) => as.map((a) => (
      a.id === annonce.id ? { ...a, jyAiRepondu: true, reponses: a.reponses + 1 } : a
    )));
  };

  const fermerAnnonce = async (annonce) => {
    try {
      await api.fermerAnnonce(annonce.id);
    } catch (e) {
      showErreur(messageClair(e, 'Retrait impossible'));
      return;
    }
    setAnnonces((as) => as.filter((a) => a.id !== annonce.id));
    showBanner('Annonce retirée.');
  };

  /**
   * Ouvrir une conversation avec un particulier depuis sa fiche publique.
   * Même mécanique que la réponse à une demande, sans la demande.
   */
  const contacterParticulier = async (profil) => {
    /* La même recherche et la même relecture que « Répondre »
       (`repondre-demande.js`) : une conversation chargée de la base n'a pas
       de `contact`, et la chercher par là la faisait recréer — refusée par
       la clé unique (seconde relecture du 27/10). */
    let issue;
    try {
      issue = await obtenirConversation({
        conversations,
        idParticulier: profil.id,
        creer: (id) => api.createConversationWithClient(id),
        relire: (id) => api.conversationAvecClient(id),
      });
    } catch (e) {
      /* La base REFUSE (un blocage, dans un sens ou dans l'autre) : une
         phrase qui le dit sans dire pourquoi, au lieu de laisser croire à
         une panne (seconde relecture du 31/10). */
      showErreur(e && e.code === '42501'
        ? CONVERSATION_IMPOSSIBLE
        : "La conversation n'a pas pu être ouverte.");
      return false;
    }
    let conv = conversations.find((c) => c.id === issue.id) || null;
    if (!conv) {
      conv = {
        id: issue.id || `local-${Date.now()}`,
        proId: profil.id,
        autre: {
          id: profil.id,
          nom: profil.nom,
          avatarUrl: profil.avatarUrl || null,
          type: 'particulier',
        },
        contact: {
          id: `part-${profil.id}`,
          titre: profil.nom,
          metier: profil.ville || 'Particulier',
          avatarUrl: profil.avatarUrl || null,
        },
        messages: issue.relue ? null : [],
      };
      const neuve = conv;
      setConversations((cs) => (cs.some((c) => c.id === neuve.id) ? cs : [neuve, ...cs]));
    }

    await ouvrirConversation(conv.id, conv);
    return true;
  };

  /* ---------- SOS : intervention d'urgence ---------- */

  /**
   * Cherche les artisans disponibles autour de l'adresse déclarée.
   * Avec Supabase, c'est la base qui trie par distance et écarte ceux dont
   * le rayon ne couvre pas l'intervention. En démonstration, on se rabat sur
   * les disponibilités d'exemple et leurs distances simulées.
   */
  const chercherArtisansUrgence = async ({ metierKey, latitude, longitude }) => {
    if (!hasSupabase) {
      return artisansDisponiblesDemo(metierKey, { sos: api.sosArtisansDemo(), tarifs: TARIFS_DEMO, pros });
    }
    if (typeof latitude !== 'number' || typeof longitude !== 'number') {
      /* Le FILET : l'écran SOS refuse déjà, sous le champ, une adresse sans
         position (`exigeCoordonnees`). S'il laissait passer, l'erreur
         porte `champ: 'adresse'` et l'écran ramène au champ — jamais un
         « Réessayer » qui relancerait la même recherche sans fin. */
      throw Object.assign(new Error(ADRESSE_SANS_POSITION), { champ: 'adresse' });
    }
    return api.chercherArtisansUrgence({ metierKey, latitude, longitude });
  };

  const envoyerSos = async (demande) => {
    /* La fiche connue, ou, pour un artisan inscrit après le démarrage, ce
       que la recherche a rendu de lui : le bandeau le nomme quand même. */
    const pro = pros[demande.proId] || (demande.entreprise ? { entreprise: demande.entreprise } : null);
    try {
      /* Le nom et le numéro partent avec la demande : une urgence sans
         numéro ne sert à rien, l'artisan ne peut même pas dire qu'il
         arrive. L'écran du SOS le dit avant qu'on appuie. */
      await api.createSosRequest({
        ...demande,
        nom: monProfil.nom || null,
        telephone: monProfil.telephone || null,
      });
    } catch (e) {
      showErreur(messageClair(e, 'Envoi impossible'));
      /* L'écran du SOS doit SAVOIR que l'envoi a échoué (relecture du
         26/10) : sur OP025 — l'artisan ne répond plus aux urgences —, il
         relance la recherche au lieu de garder sa carte et son « Choisir »,
         qui refaisait le même refus. */
      return { ok: false, code: String((e && e.code) || '') };
    }
    setScreen('home');
    /* ON NE POUSSE PLUS DE FAUSSE NOTIFICATION ICI.
       Celle qui vivait à cet endroit n'existait que sur CE téléphone :
       elle annonçait « l'artisan a été prévenu » à celui qui venait
       d'écrire, et personne d'autre ne la voyait jamais. C'est maintenant
       la base qui prévient — déclencheur `notifie_demande`, section 24 de
       schema.sql —, donc l'artisan la reçoit pour de bon, et le client est
       prévenu en retour quand elle est acceptée. */
    showBanner(
      pro
        ? `Votre demande est partie à ${pro.entreprise}. Vous serez prévenu dès qu'il répond. `
          + `Estimation ${demande.prixMin}–${demande.prixMax} € TTC.`
        : 'Votre demande d\'urgence est partie.',
    );
    return { ok: true };
  };

  /* ---------- assistant IA ---------- */
  const askAiMatch = async (texte) => {
    const demande = String(texte || '').trim();
    if (!demande) return;
    setAiMatchLoading(true); setAiMatchError(null); setAiMatches(null);
    try {
      /* On envoie TOUS les métiers exercés, pas seulement le principal :
         sinon un plombier-chauffagiste reste invisible pour une demande de
         chauffage. C'est le même oubli qui avait été corrigé dans la
         recherche par mot-clé. */
      const liste = Object.values(pros).map((p) => {
        const avg = avgReviews(p);
        return {
          proId: p.id, metiers: metiersDe(p), ville: p.ville, exp: p.exp,
          note: avg.count ? avg.global.toFixed(1) : null, bio: p.bio,
        };
      });
      const recs = await aiMatchPros(demande, liste);
      setAiMatches(recs.filter((r) => pros[r.proId]));
    } catch (e) {
      setAiMatchError(e && e.message
        ? e.message
        : "L'assistant IA n'a pas pu répondre. Réessayez.");
    }
    setAiMatchLoading(false);
  };

  /* ---------- dérivés ---------- */
  const visiblePosts = posts.filter((p) => !hiddenIds.has(p.id));
  /* LE FIL NE SE REFILTRE PLUS À L'ÉCRAN — 05/10/2026.
     `feedAbonnements` retenait ici les publications de mes abonnements
     PARMI LES VINGT DÉJÀ TÉLÉCHARGÉES. Avec trois abonnements et seize
     publications, personne ne le voit. Avec mille artisans, les vingt
     dernières publications de toute la France n'en contiennent aucune :
     l'onglet affiche une page vide, et la suivante aussi.
     `fil_filtre()` (section 33 de schema.sql) le fait dans la base, et
     `changerCeQuOnVoit` est la seule porte qui le lui demande.
     Il ne reste ici que « masquer cette publication », qui est un geste de
     lecture, immédiat, et qui ne doit pas coûter une requête. */
  /**
   * Le fil « Vidéos » ne retient que ce qui se regarde en plein écran — les
   * vidéos ET les montages — et pas les publicités, qui n'en sont pas. Le fil
   * « Fil » garde tout : une vidéo y apparaît comme une carte, avec sa
   * pastille de lecture.
   *
   * Ce tri n'est PAS ici : entré par la pastille, la base l'a déjà fait
   * (`p_videos`) ; entré en touchant une vidéo, la page n'est pas rechargée,
   * et c'est `HomeScreen` qui retire photos et publicités par
   * `filVideo()` (`src/lib/fil-video.js`). Ce commentaire disait « pas les
   * publicités » au-dessus d'une liste qui les gardait (relecture du lot
   * S-c, 30/10).
   */
  const feedFiltered = visiblePosts;

  /**
   * L'interlocuteur d'une conversation. C'est un professionnel quand un
   * particulier l'a contacté, et un particulier quand un pro répond à une
   * demande : la messagerie fonctionne dans les deux sens.
   */
  const contactDe = (conv) => {
    /* 1. Un professionnel : sa fiche est la plus riche — raison sociale,
          métier, badge vérifié. */
    if (conv.proId && pros[conv.proId]) {
      const p = pros[conv.proId];
      return {
        id: p.id, titre: p.entreprise, metier: p.metier,
        avatarUrl: p.avatarUrl, verifie: p.verifie,
      };
    }

    /* 2. Un PARTICULIER : il n'a pas de fiche professionnelle, mais il a un
          nom et une photo dans `users`. C'est ce qui manquait — la
          messagerie affichait « Contact » à la place de la personne dès
          qu'un artisan parlait à un client. */
    if (conv.autre && conv.autre.nom) {
      return {
        id: conv.autre.id,
        titre: conv.autre.nom,
        avatarUrl: conv.autre.avatarUrl || null,
      };
    }

    /* 3. Une conversation ouverte à l'instant, pas encore rechargée. */
    if (conv.contact) return conv.contact;

    /* 4. Le compte a été supprimé. On le dit, plutôt que « Contact » — qui
          ne veut rien dire et laisse croire à un défaut d'affichage. */
    return { id: conv.id, titre: 'Compte supprimé' };
  };

  const conversationsAffichees = conversations.map((c) => ({ ...c, contact: contactDe(c) }));
  const activeConv = conversationsAffichees.find((c) => c.id === activeConvId);
  const unreadCount = notifications.filter((n) => !n.lue).length;
  /* Le total des messages non lus, pour la pastille de la barre du bas. */
  const messagesNonLus = conversations.reduce((n, c) => n + (c.nonLus || 0), 0);

  /** Le fil d'actualité est réservé aux professionnels. */
  const canPublish = userType === 'pro';

  /* CE QUE DIT LE RÉGLAGE D'URGENCE DE MA FICHE, pour le bloc « Vos tarifs »
     de « Mon entreprise » (lot T) — la phrase d'`etatReglageSos`, la même
     que dans « Modifier mon profil » : deux écrans, une seule formule.
     `null` quand il n'y a rien à dire : ni métier d'urgence, ni ligne
     restée active sur un autre (une ligne « orpheline »). Si la lecture de
     ma disponibilité a échoué, la phrase le dit — rien n'est affirmé.
     Déclaré APRÈS `canPublish`, `mesSos` et `mesTarifs` : une `const` lue
     avant sa déclaration, c'est un écran blanc au démarrage. */
  const etatSosDeMaFiche = (() => {
    if (!canPublish) return null;
    const fiche = pros[myProId] || {};
    const sosMetier = metierSosDeLaFiche(fiche.metiers && fiche.metiers.length ? fiche.metiers : [fiche.metier]);
    const lignes = mesSos && Array.isArray(mesSos.lignes) ? mesSos.lignes : [];
    if (!sosMetier && !lignes.some((l) => l.actif === true)) return null;
    const ligne = sosMetier ? lignes.find((l) => l.metierKey === sosMetier.key) : null;
    return etatReglageSos({
      sos: mesSos,
      sosMetier,
      interrupteur: !!(ligne && ligne.actif === true),
      enregistre: true,
      tarifs: mesTarifs,
      aDesCoordonnees: fiche.latitude != null && fiche.longitude != null,
      /* La phrase s'affiche dans « Mon entreprise », où « Enregistrer »
         n'éteint aucune disponibilité et où l'interrupteur n'est pas : elle
         dit donc OÙ agir (« Modifier mon profil »). */
      ecran: 'entreprise',
    });
  })();

  /* ------------------------------------------------------------------
     LES DEUX VOYANTS DE « DÉCOUVRIR », ÉCRITS UNE SEULE FOIS

     Relevé par le propriétaire le 04/10/2026 : « on voit un point orange
     sur Découvrir, ça veut dire qu'il y a quelque chose à aller voir.
     Après on clique, et là on a trois choix, mais le point ne s'affiche
     pas — donc on ne sait pas ce qui doit être vu. »

     Le défaut n'était pas que les onglets manquaient de point : c'est que
     la barre du bas calculait SA condition dans son coin. Deux formules
     pour une seule vérité, et rien pour les tenir ensemble.

     > **Un voyant de parent est exactement le OU de ses enfants.** Pas
     > « à peu près » : exactement, sinon il s'allume pour quelque chose
     > qu'on ne trouvera jamais — et au bout de trois fois, on cesse de le
     > regarder. C'est ce qui était arrivé à la cloche des notifications.

     Les deux conditions vivent donc ici, nommées, et la barre du bas n'a
     plus le droit d'en inventer une troisième.

     ET ELLES SONT ÉCRITES SOUS `canPublish`, PAS PLUS HAUT : une `const`
     lue avant sa déclaration lève un `ReferenceError` au démarrage — pas
     un avertissement, un écran blanc. Le linter ne l'a pas signalé.
     ------------------------------------------------------------------ */
  const voyantPourMoi = nouvellesDemandes.length > 0;
  /* CE QUI EST NOUVEAU : déposé APRÈS ma dernière visite de l'onglet, et
     pas par moi. Avant, le point s'allumait sur `demandes.length > 0` —
     c'est-à-dire sur l'EXISTENCE d'une demande, pas sur sa nouveauté. Avec
     une seule demande vieille de trois semaines dans la base, il était
     allumé en permanence, et un point toujours allumé ne veut plus rien
     dire. C'est le défaut que le propriétaire a signalé le 04/10. */
  const estNouvelleDemande = (d) => !!d.deposeeLe
    && String(d.auteurId) !== String(api.getUserId())
    && (!demandesVuesLe || d.deposeeLe > demandesVuesLe);
  const nbDemandesNouvelles = demandes.filter(estNouvelleDemande).length;
  const voyantDemandes = canPublish && !demandesVuesMaj && nbDemandesNouvelles > 0;
  const voyantDecouvrir = voyantPourMoi || voyantDemandes;

  /* ------------------------------------------------------------------
     L'AGENT A-T-IL UN NOM ? — et quand on le demande (section 40)

     Demandé par le propriétaire : « quand la fenetre s'ouvre il puisse
     dire plus tard mais je pence qu'il faut que de temp en temps elle lui
     re propose pour pas qu'il ne saute cette etape ».

     Toute la règle vit dans `src/lib/agent.js`, qui n'importe rien, et le
     contrôle la fait tourner : trois propositions au plus, et la deuxième
     comme la troisième n'arrivent qu'après que l'agent a VRAIMENT
     travaillé pour lui. Ici, on ne fait que poser la question et afficher.

     ET CE BLOC EST SOUS `canPublish`, comme les voyants : une `const` lue
     avant sa déclaration lève un `ReferenceError` au démarrage — pas un
     avertissement, un écran blanc. Le linter ne le signale pas, et c'est
     arrivé deux fois dans ce projet.
     ------------------------------------------------------------------ */
  const maFichePro = (canPublish && pros[myProId]) ? pros[myProId] : null;

  /* On n'ouvre RIEN pendant le démarrage : `theme.js` l'interdit depuis le
     lot 1 — on anime, et on interrompt, ce qui est prêt, pas ce qui
     attend. Une feuille posée par-dessus les barrières de l'ouverture
     serait aussi la première chose que verrait un artisan d'Opus. */
  /* 2c-4b (cahier 2c-4 v3 §4.6, T2) : JAMAIS sur la fiche d'un devis validé
     — la fenêtre se poserait par-dessus le volet de l'envoi, ou par-dessus
     la feuille de partage qui revient, au moment précis où l'artisan donne
     son devis à son client. Elle attend qu'il quitte la fiche. */
  const proposerLeNomAgent = !demarrage && !renommerAgent && screen !== 'devisValide' && doitProposerLeNom({
    estPro: canPublish,
    agentNom: maFichePro ? maFichePro.agentNom : null,
    propositions: maFichePro ? maFichePro.agentPropositions : 0,
    /* ON ATTEND QU'IL AIT FINI DE LIRE. Le signal part dès que l'agent a
       répondu, mais le résultat s'affiche à cet instant précis : ouvrir la
       fenêtre là recouvrirait exactement ce qu'on vient de lui donner. Elle
       attend donc qu'il quitte l'écran — ce qui, pour un formulaire, veut
       dire qu'il en a fini. */
    vientDeTravailler: agentATravaille && screen !== ecranAuTravail,
  });

  /** Le nom tel qu'on l'écrit dans une phrase : le sien, ou « votre agent ». */
  const nomDeMonAgent = nomAgent(maFichePro ? maFichePro.agentNom : null);

  /* ================================================================== */
  /*  LE CARNET DE CLIENTS — section 41                                  */
  /*                                                                     */
  /*  IL NE SE CHARGE PAS AU DÉMARRAGE, et c'est voulu : la règle du fil  */
  /*  — on ne télécharge pas ce qu'on n'a pas demandé. Un carnet ne sert  */
  /*  qu'à qui l'ouvre, et le chemin critique du démarrage est ce qui a   */
  /*  bloqué l'iPhone plusieurs secondes le 29/09.                       */
  /*                                                                     */
  /*  Les crochets sont ICI, c'est-à-dire AVANT les deux sorties          */
  /*  anticipées de ce composant (`if (demarrage)` et `if (!userType)`).  */
  /*  Un `useState` posé en dessous ferait que React n'appelle plus le    */
  /*  même nombre de crochets d'un rendu à l'autre — l'écran casserait au */
  /*  moment précis où les données arrivent (constaté le 05/10).         */
  /* ================================================================== */
  const [clients, setClients] = useState([]);
  const [clientsEtat, setClientsEtat] = useState('vide');
  /* `null` = fermée. `{ fiche, depuis }` = ouverte, soit sur une fiche
     existante, soit vierge avec ce qu'une demande reçue savait déjà. */
  const [ficheClient, setFicheClient] = useState(null);
  /* UNE CLÉ QUI CHANGE À CHAQUE OUVERTURE. Le formulaire lit son état de
     départ au MONTAGE ; sans cette clé, ouvrir une deuxième fiche
     afficherait la première. C'est le piège de `defaut` sur `ChampLocal`,
     rencontré au lot I avec le brouillon du récit. */
  const [cleFiche, setCleFiche] = useState(0);

  const chargerClients = async () => {
    setClientsEtat('chargement');
    try {
      const liste = await api.mesClients();
      setClients(liste || []);
      setClientsEtat('ok');
    } catch (e) {
      setClientsEtat('echec');
      showErreur(messageClair(e, "Votre carnet de clients n'a pas pu être lu"));
    }
  };

  const ouvrirCarnet = () => {
    setScreen('clients');
    if (clientsEtat === 'vide') chargerClients();
  };

  /* `apres` : ce qu'il faut faire de la fiche une fois CRÉÉE — la saisie d'un
     devis s'en sert (« Pour qui ? → Nouveau client » : la fiche créée devient
     le client du devis). Une référence, pas un état : ce n'est pas quelque
     chose qu'on affiche. Et la fiche ouverte depuis la saisie ne propose ni
     « Ses devis » ni « Faire un devis » : quitter la saisie ne se fait que
     par sa garde. */
  const apresFicheClient = useRef(null);
  const ouvrirFicheClient = (fiche = null, depuis = null, apres = null, pourquoi = null, { carnetLu = false } = {}) => {
    apresFicheClient.current = apres;
    setCleFiche((k) => k + 1);
    setFicheClient({ fiche, depuis, depuisLaSaisie: !!apres, pourquoi });
    /* On peut arriver ici sans être passé par le carnet — depuis une
       demande reçue. L'avertissement « vous avez déjà un client de ce
       nom » a besoin de la liste : on la demande, et son absence ne
       bloque rien. `carnetLu` : l'appelant vient de le lire — un geste qui
       a attendu verrait encore `clientsEtat` de son premier rendu, et le
       relirait pour rien. */
    if (clientsEtat === 'vide' && !carnetLu) chargerClients();
  };

  /** Remplace une fiche dans la liste, ou l'ajoute. Une seule porte :
   *  deux endroits qui rangeraient la même fiche finiraient par se
   *  contredire (la leçon des voyants du 04/10). */
  const rangerClient = (fiche) => setClients((liste) => {
    const i = liste.findIndex((c) => String(c.id) === String(fiche.id));
    if (i < 0) return [...liste, fiche];
    const copie = liste.slice();
    copie[i] = fiche;
    return copie;
  });

  const enregistrerFicheClient = async (valeurs, id) => {
    try {
      const pose = await api.enregistrerClient(valeurs, id);
      rangerClient(pose);
      /* UNE FICHE EXISTANTE ouverte POUR UN DEVIS, et corrigée : elle reste
         ouverte, à jour, avec « Choisir ce client pour ce devis ». La
         refermer jetait le devis qu'on était venu faire — il fallait tout
         recommencer (relecture du 29/10/2026). */
      if (id && apresFicheClient.current) {
        setCleFiche((k) => k + 1);
        setFicheClient((f) => (f ? { ...f, fiche: pose } : f));
        showBanner(`La fiche de ${pose.nom} est à jour.`);
        return;
      }
      setFicheClient(null);
      const apres = apresFicheClient.current;
      apresFicheClient.current = null;
      if (apres && !id) apres(pose);
      showBanner(id
        ? `La fiche de ${pose.nom} est à jour.`
        : `${pose.nom} est dans votre carnet.`);
    } catch (e) {
      showErreur(messageClair(e, "Cette fiche n'a pas pu être enregistrée"));
    }
  };

  const archiverFicheClient = async (fiche, archive) => {
    try {
      const pose = await api.archiverClient(fiche.id, archive);
      rangerClient(pose);
      setFicheClient(null);
      showBanner(archive
        ? `${pose.nom} est archivé.`
        : `${pose.nom} est revenu dans votre liste.`);
    } catch (e) {
      showErreur(messageClair(e, "Cette fiche n'a pas pu être archivée"));
    }
  };

  const supprimerFicheClient = async (fiche) => {
    try {
      await api.supprimerClient(fiche.id);
      setClients((liste) => liste.filter((c) => String(c.id) !== String(fiche.id)));
      setFicheClient(null);
      showBanner('La fiche a été supprimée.');
    } catch (e) {
      showErreur(messageClair(e, "Cette fiche n'a pas pu être supprimée"));
    }
  };

  /**
   * AJOUTER À MES CLIENTS, DEPUIS UNE DEMANDE REÇUE.
   *
   * C'est ce qui remplace le lien vers un compte Opus que la section 41 a
   * refusé d'écrire : au lieu d'une colonne que personne ne lirait, un
   * geste qui PRÉ-REMPLIT le formulaire avec ce que le client a lui-même
   * écrit dans sa demande.
   *
   * On n'ouvre PAS le carnet au passage : le formulaire est une fenêtre
   * plein écran, donc on la referme et on est toujours devant sa demande.
   * Changer d'écran sous le doigt de quelqu'un qui n'a rien demandé est
   * désagréable, et il faudrait ensuite revenir.
   */
  const ajouterClientDepuisDemande = async (demande) => {
    /* Une urgence porte son adresse À PART : on la relit, comme « Faire un
       devis » — deux gestes qui préremplissent la même fiche doivent faire
       le même travail (relecture du 29/10/2026). Sans elle, la fiche
       s'ouvre quand même. */
    let complete = demande;
    if (demande && demande.genre === 'sos') {
      try {
        const lu = await api.lieuDeLUrgence(demande.id);
        if (lu) complete = { ...demande, adresse: lu.adresse, codePostal: lu.codePostal };
      } catch (e) { /* la fiche s'ouvre sans l'adresse : l'artisan la voit vide */ }
    }
    ouvrirFicheClient(null, clientDepuisDemande(complete));
  };

  /* ================================================================== */
  /*  LES DEVIS — lot 1 du module devis (22/10/2026)                     */
  /*                                                                     */
  /*  Chargés À LA DEMANDE, à l'ouverture de « Mes devis » ou d'une      */
  /*  saisie, jamais au démarrage : le carnet de clients a montré la     */
  /*  voie. Et les crochets sont ICI, avant les deux sorties anticipées. */
  /* ================================================================== */
  const [devis, setDevis] = useState([]);
  const [devisEtat, setDevisEtat] = useState('vide');
  const [devisTronque, setDevisTronque] = useState(false);
  const [devisEnRetard, setDevisEnRetard] = useState(false);
  /* LA LISTE A-T-ELLE DÉJÀ ÉTÉ LUE, une fois au moins ? Une relecture ratée
     (au retour d'un devis, sur un chantier où le réseau va et vient) ne doit
     pas VIDER l'écran de travail : les cartes déjà lues restent, sous une
     rangée « Liste non actualisée — Réessayer ». « Lecture impossible »
     plein écran, seulement quand rien n'a jamais été lu (relecture « écran »
     des étapes 4 à 7, B3). */
  const [devisLus, setDevisLus] = useState(false);
  /* 2c-5a (cahier v2 §5.2, T40) — LES NOMBRES DES CASES : ceux que la base a
     comptés AVANT la coupe (`totaux`), et le nombre de cartes de chaque
     case dans la liste LUE ; les nombres montrés s'en DÉDUISENT
     (`totauxAffiches`) : un brouillon posé par la saisie compte +1, un devis
     supprimé −1, jusqu'à la relecture. */
  const [devisTotauxLus, setDevisTotauxLus] = useState(null);
  const [devisComptesLus, setDevisComptesLus] = useState(null);
  /* LA CASE CHOISIE (T35, ECRAN-2) : elle vit ICI, pas dans l'écran — chaque
     changement d'écran démonte le bloc (`key={screen}`), et l'artisan qui
     ouvre un devis la retrouve en revenant. `null` : la première ouverture,
     où `zoneParDefaut` décide. Et LE DEVIS QU'ON VIENT DE QUITTER
     (`{ id, zone }`) : la liste défile jusqu'à lui, ou dit qu'il est parmi
     ceux qu'elle n'affiche pas. */
  const [zoneMesDevis, setZoneMesDevis] = useState(null);
  const [cibleMesDevis, setCibleMesDevis] = useState(null);
  /* Le dernier devis que la saisie a rangé : au retour de la saisie, c'est
     lui que « Mes devis » montre (un brouillon neuf n'a son identifiant que
     dans la saisie). */
  const dernierDevisRange = useRef(null);
  /* LA RÉPONSE DU CLIENT DE LA FICHE OUVERTE (T20) : `{ id, etat, rangement }`
     — lue ICI (`api.rangementDuDevis`), jamais par la fiche, qui ne gagne
     aucun appel à la base ; une génération pour qu'une lecture lente d'un
     autre devis n'écrase pas celle-ci. Sa copie dans une référence : le
     rappel d'écriture lit la DERNIÈRE. */
  const [reponseFiche, setReponseFiche] = useState(null);
  const reponseFicheRef = useRef(null);
  useEffect(() => { reponseFicheRef.current = reponseFiche; }, [reponseFiche]);
  const generationReponse = useRef(0);
  /* CHAQUE OUVERTURE d'une fiche de devis validé (correction CODE-2 de
     2c-5a) : une écriture de la réponse qui finit après qu'on a quitté la
     fiche — ou ouvert celle d'un AUTRE devis — ne touche plus à la fiche à
     l'écran. Et « Mes devis » déjà lu, dans une référence : une écriture
     qui finit plusieurs secondes plus tard lit la DERNIÈRE valeur. */
  const ouvertureFiche = useRef(0);
  const devisLusRef = useRef(false);
  useEffect(() => { devisLusRef.current = devisLus; }, [devisLus]);
  /* 2c-5b — L'IDENTIFIANT CHOISI POUR LA NOUVELLE VERSION de chaque devis
     (l'ancien vers le neuf), gardé tant qu'on ne sait pas si elle a été
     préparée : « Réessayer » renvoie LE MÊME, et une première requête restée
     en route ne fait pas un second brouillon. La base s'en passe (elle rend la
     version qui existe) : le perdre est sans danger. */
  const versionsEnRoute = useRef(new Map());
  /* Le devis ouvert dans la saisie : `{ devisId }` pour un brouillon en
     base, `{ valeurs, demande, urgence, demandeSource, client }` pour un
     brouillon neuf pré-rempli. */
  const [devisOuvert, setDevisOuvert] = useState(null);
  /* UN COMPTEUR qui change à chaque devis ouvert — jamais l'identifiant du
     devis : rouvrir le même devis doit remonter l'écran, avec sa file. */
  const [cleDevis, setCleDevis] = useState(0);
  /* D'où l'on vient, pour y revenir : la liste, le carnet, « Pour moi ». */
  const [origineDevis, setOrigineDevis] = useState('devis');
  /* LE DEVIS VALIDÉ OUVERT (2c-3b-4a) : celui que la porte unique a reçu —
     son identifiant, son numéro, son objet, sa date de validation, et l'état
     que « Mes devis » a lu (« valide » ou « a_ranger »), quand il vient
     d'elle. Sa fiche (`FicheDevisValide`) relira le reste. */
  const [devisValideOuvert, setDevisValideOuvert] = useState(null);
  /* 2c-3b-4b (plan v2 §D.7) — LES DEVIS « À RANGER » DE « MES DEVIS » LU :
     la purge de la chaîne et de « Ranger le document » garde leurs pages
     déjà fabriquées (la copie que « Ranger » renverra). `null` tant que la
     liste n'a pas été lue : la saisie et la fiche passent alors `[]` (le
     plan, §C.3), et la purge ne garde QUE le devis du geste — elle efface
     les pages déjà fabriquées des autres devis, « à ranger » compris.
     Celles-ci se refabriquent depuis leur bloc figé tant que leurs versions
     sont celles de l'application (d'où la règle de livraison 2 : compter
     les devis « à ranger » avant de monter une version). Ce commentaire
     disait l'inverse (« la purge n'efface alors que ce qui n'est à
     personne ») : relecture CODE-2 / SECURITE-6 du 17/12. */
  const devisARanger = useMemo(
    () => (devisLus ? devis.filter((d) => d && d.etat === 'a_ranger').map((d) => d.id) : null),
    [devisLus, devis],
  );
  /* Le titre de la pièce quand une carte de ligne est ouverte (le titre du
     retour). */
  const [titreCarteDevis, setTitreCarteDevis] = useState(null);
  /* LE RÉGIME DE TVA, À CINQ ÉTATS : `undefined` (pas encore lu),
     `{ chargement }`, `{ echec }`, `'franchise'`, `'reel'`, ou `null` (lu,
     et non déclaré). Un échec n'est JAMAIS « non déclaré ». */
  const [monRegime, setMonRegime] = useState(undefined);
  const generationRegime = useRef(0);
  /* LA GARDE DE SORTIE : ce que la saisie y inscrit (`sortir`,
     `enregistrerTout`) pour qu'aucune porte ne la démonte sans avoir lu ce
     qui est tapé. */
  const gardeSortie = useRef(null);
  /* LA DATE DE DÉCLARATION DU RÉGIME DE TVA (lot P), lue AVEC le régime
     (`monRegimeEtSaDate`) : une référence fixée avant ne se compare plus au
     prix d'une ligne, elle se vérifie. */
  const [regimeDeclareLe, setRegimeDeclareLe] = useState(null);
  /* MES ASSURANCES (2b-4, cahier T9 et §3.4), lues par la MÊME lecture que le
     régime (`monRegimeEtSaDate`) — aucune requête de plus. `undefined` : pas
     encore lues, et l'avis « votre attestation décennale est valable
     jusqu'au … » se TAIT (`avisDuDevis`). GARDÉES pendant une relecture,
     REMPLACÉES à la réponse, et REMISES à `undefined` sur un échec : un avis
     d'échéance calculé sur des assurances qu'on n'a pas pu relire ne doit pas
     rester (critique ÉCRAN-19). `recevoirEmetteur` n'y touche PAS : « Mon
     entreprise » ne fait remonter que la fiche et ses trois listes (lieux,
     signes de qualité, sous-traitants), jamais les assurances, que la
     fermeture RELIT (`lireRegime`). Ce n'est donc PAS « la dernière
     lecture » : la lecture de « Mon entreprise » peut répondre après sa
     fermeture (mesuré en 2b-5), et ses écritures réussies remontent leur
     liste avant (relecture ÉCRAN-1 de 2b-6). Une date de fin d'attestation
     changée là garde son ancienne valeur dans la saisie le temps de la
     relecture — un cousin connu, à `docs/A-FAIRE.md`. */
  const [mesAssurances, setMesAssurances] = useState(undefined);
  /* MES LIEUX DE DÉPÔT DES DÉCHETS (2b-5, cahier T12 et T12 bis), lus par la
     MÊME lecture que le régime et les assurances (`monRegimeEtSaDate`) —
     aucune requête de plus. Les mêmes trois règles que les assurances :
     `undefined` tant qu'ils ne sont pas lus, GARDÉS pendant une relecture,
     REMPLACÉS à la réponse, REMIS à `undefined` sur un échec. Une réponse
     qui ne les porte pas (la table pas encore là) les pose à `null` : NON
     LUS, jamais `[]` — « aucun lieu » dirait à un artisan qui en a qu'il n'en
     a pas. L'état de la liste (« en lecture », « pas pu être lus », « vide »,
     « lus ») se déduit de celui du régime (`etatDesLieux`, devis.js). C'est
     la FERMETURE de « Mon entreprise » qui les relit, avec le régime : c'est
     là que l'artisan les ajoute, les modifie, les retire. */
  const [mesLieux, setMesLieux] = useState(undefined);
  /* MES SIGNES DE QUALITÉ (label RGE) ET MES SOUS-TRAITANTS (2b-6, cahier
     T24 et §3.7 bis), lus par la MÊME lecture que le régime, les assurances
     et les lieux (`monRegimeEtSaDate`) — aucune requête de plus. Les mêmes
     trois règles que les lieux : `undefined` tant qu'ils ne sont pas lus,
     GARDÉS pendant une relecture, REMPLACÉS à la réponse, REMIS à
     `undefined` sur un échec ; une réponse qui ne les porte pas (la table pas
     encore là) les pose à `null` — NON LUS, jamais `[]` : « aucun de vos
     signes de qualité ne porte ces travaux » dirait faux à un artisan qui en
     a un, et lui proposerait de déclarer qu'il n'en détient pas. La carte
     « Énergie et label RGE » d'un devis en tire ses états et ses cases ;
     c'est la FERMETURE de « Mon entreprise » qui les relit. */
  const [mesLabels, setMesLabels] = useState(undefined);
  const [mesSousTraitants, setMesSousTraitants] = useState(undefined);

  /* ================================================================== */
  /*  LA BASE DE POSTES — lot P du module devis (24/10/2026)             */
  /*                                                                     */
  /*  Lue À LA DEMANDE — à la première carte chiffrée d'un devis, ou à   */
  /*  l'ouverture de « Ma base de postes » —, jamais au démarrage, comme */
  /*  le carnet et les devis. L'état vit ICI, au-dessus de la saisie et  */
  /*  de la page : un poste ajouté depuis une ligne se voit aussitôt     */
  /*  dans la page, et l'inverse.                                         */
  /* ================================================================== */
  const [postes, setPostes] = useState([]);
  /* `'vide'` (jamais demandée), `'chargement'`, `'ok'`, `'echec'`. Une
     relecture d'une base déjà lue reste `'ok'` pendant qu'elle part : ce
     qui a été lu continue de servir. */
  const [postesEtat, setPostesEtat] = useState('vide');
  const [postesLus, setPostesLus] = useState(false);
  const [postesEnRetard, setPostesEnRetard] = useState(false);
  const [postesIncomplete, setPostesIncomplete] = useState(false);
  /* Le compte de la base, quand elle l'a donné : une liste coupée écrit le
     VRAI nombre de postes (relecture « textes », TEXTES12). */
  const [postesTotal, setPostesTotal] = useState(null);
  /* DEUX COMPTEURS, et pas un : une lecture peut être DÉPASSÉE (une lecture
     plus récente est partie — c'est elle qui décidera) ou JETÉE (un poste a
     été rangé pendant qu'elle était en route — sa liste ne doit pas
     l'écraser). Ce n'est pas la même chose : avec un seul compteur, une
     lecture jetée revenait sans rien poser, et la base restait « en
     lecture » pour toujours (relecture « écran », ECRAN5). */
  const lecturesPostes = useRef(0);
  const ecrituresPostes = useRef(0);
  /* D'où l'on a ouvert « Ma base de postes », pour y revenir. */
  const [origineMaBase, setOrigineMaBase] = useState('profil');
  /* 2c-1 : la séance de l'exemple d'aperçu ouvert, et sa clé (un exemple
     rouvert est un aperçu NEUF). */
  const [seanceExemple, setSeanceExemple] = useState(null);
  const [cleExemple, setCleExemple] = useState(0);

  /** Lire la base de postes. Rend la liste lue, ou `null` sur un échec —
   *  la feuille d'ajout s'en sert après un refus 23505 : elle MONTRE le
   *  poste qui existe, ou dit qu'elle ne le voit pas. Un échec n'est JAMAIS
   *  « votre base est vide ».
   *
   *  CE QU'UNE LECTURE LAISSE derrière elle est décidé par
   *  `etatAuDepartDeLaLecture` et `issueDeLaLecture` (`postes.js`, que
   *  `verifier-postes` fait tourner) : aucune issue ne laisse la base « en
   *  lecture » sans qu'une autre lecture soit en route. */
  const chargerPostes = useCallback(() => {
    const lire = async (relancee) => {
      lecturesPostes.current += 1;
      const g = lecturesPostes.current;
      const ecritures = ecrituresPostes.current;
      setPostesEtat((e) => etatAuDepartDeLaLecture(e));
      let lu = null;
      let erreur = null;
      try {
        lu = await api.mesPostes();
      } catch (e) {
        erreur = e || new Error('lecture');
      }
      const issue = issueDeLaLecture({
        reussie: !erreur, depassee: lecturesPostes.current !== g, jetee: ecrituresPostes.current !== ecritures, relancee,
      });
      if (issue.relancer) return lire(true);
      if (issue.prendre) {
        setPostes(lu.postes || []);
        setPostesIncomplete(!!lu.incomplete);
        setPostesTotal(Number.isSafeInteger(lu.total) ? lu.total : null);
        setPostesLus(true);
      }
      if (issue.etat === 'ok') setPostesEnRetard(false);
      if (issue.etat === 'echec') setPostesEnRetard(!!(erreur && erreur.baseEnRetard));
      if (issue.etat) setPostesEtat(issue.etat);
      return erreur ? null : (lu.postes || []);
    };
    return lire(false);
  }, []);

  /** UNE SEULE PORTE pour RANGER un poste (le modèle de `rangerClient`) —
   *  et elle REMPLACE le tableau, jamais une mutation en place : c'est ce
   *  qui invalide les clés gardées en cache sur l'ancien (`postesPrepares`).
   *  `retire` : il n'existe plus. Une écriture de plus : une lecture partie
   *  AVANT ne peut plus écraser ce poste (elle est « jetée », et relancée). */
  const rangerPoste = useCallback((p, { retire = false } = {}) => {
    if (!p || p.id == null) return;
    ecrituresPostes.current += 1;
    setPostes((liste) => {
      const autres = liste.filter((x) => String(x.id) !== String(p.id));
      if (retire) return autres;
      const i = liste.findIndex((x) => String(x.id) === String(p.id));
      if (i < 0) return [...liste, p];
      const copie = liste.slice();
      copie[i] = p;
      return copie;
    });
  }, []);

  /* Une GÉNÉRATION pour la liste (correction CODE-2 de 2c-5a, 27/12) : deux
     lectures peuvent se croiser — le retour d'une fiche en lance une, une
     réponse enregistrée une autre ; seule la DERNIÈRE PARTIE se pose. Sans
     elle, une lecture partie avant l'écriture et revenue après rendait la
     case et la mention d'avant. */
  const generationDevis = useRef(0);
  const chargerDevis = async () => {
    generationDevis.current += 1;
    const g = generationDevis.current;
    setDevisEtat('chargement');
    try {
      const r = await api.mesDevis();
      if (generationDevis.current !== g) return;
      setDevis(r.devis || []);
      /* 2c-5a : les nombres comptés par la base, et ceux des cartes lues —
         les nombres montrés s'en déduisent (`totauxAffiches`). */
      const totaux = r.totaux && typeof r.totaux === 'object' ? totauxDeLaListe([{ totaux: r.totaux }]) : null;
      setDevisTotauxLus(totaux);
      setDevisComptesLus(comptesDesCartes(r.devis || []));
      /* La case de la PREMIÈRE ouverture (T35) — jamais changée ensuite par
         une relecture. */
      if (totaux) setZoneMesDevis((z) => z || zoneParDefaut(totaux));
      /* Le devis qu'on vient de quitter, dont la case n'était pas encore
         sûre (une réponse écrite, pas encore relue) : la liste relue la dit,
         s'il y est. */
      setCibleMesDevis((c) => {
        if (!c || c.zone) return c;
        const trouve = (r.devis || []).find((x) => x && String(x.id) === String(c.id));
        const z = trouve ? caseDeLaCarte(trouve) : null;
        if (z && ZONES.includes(z)) setZoneMesDevis(z);
        return trouve ? { id: c.id, zone: z } : null;
      });
      setDevisTronque(!!r.tronque);
      setDevisEnRetard(false);
      setDevisLus(true);
      setDevisEtat('ok');
    } catch (e) {
      if (generationDevis.current !== g) return;
      /* « Lecture impossible », JAMAIS « Aucun devis » : un travail qui n'a
         pas pu se faire ne ressemble pas à un travail fait. */
      setDevisEnRetard(!!(e && e.baseEnRetard));
      setDevisEtat('echec');
      /* La phrase du réseau ne promet « ce qui est affiché reste lisible »
         que si une liste a DÉJÀ été lue — sinon, il n'y a rien d'affiché. */
      showErreur(messageClair(e, "Vos devis n'ont pas pu être lus", { rienAffiche: !devisLus }));
    }
  };

  /**
   * LE RÉGIME DE TVA — lu par `monRegime()`, avec un délai et une
   * génération (le modèle de `mesTarifs`) : une lecture lente qui revient
   * après un enregistrement dans « Mon entreprise » ne peut plus écraser ce
   * qui vient d'y être déclaré. `discret` : une relecture qui ne fait pas
   * repasser l'écran par « en lecture » quand une valeur est déjà connue.
   */
  const lireRegime = useCallback(({ discret = false } = {}) => {
    generationRegime.current += 1;
    const g = generationRegime.current;
    if (!discret) setMonRegime({ chargement: true });
    /* LE RÉGIME ET LA DATE DE SA DÉCLARATION, par la même lecture : deux
       lectures écrites à part finiraient par ne plus dire la même chose. */
    const lecture = api.monRegimeEtSaDate();
    lecture.then((r) => {
      if (generationRegime.current !== g) return;
      setMonRegime(r && r.regime != null ? r.regime : null);
      setRegimeDeclareLe(r && r.declareLe ? r.declareLe : null);
      /* 2b-4 : les assurances de la MÊME réponse — une liste, ou `null`
         quand la fiche ne les porte pas (l'avis se tait aussi). */
      setMesAssurances(r && Array.isArray(r.assurances) ? r.assurances : null);
      /* 2b-5 : les lieux de dépôt de la MÊME réponse — une liste, ou `null`
         (non lus). */
      setMesLieux(r && Array.isArray(r.lieux) ? r.lieux : null);
      /* 2b-6 : les signes de qualité et les sous-traitants de la MÊME
         réponse — une liste, ou `null` (non lus). */
      setMesLabels(r && Array.isArray(r.labels) ? r.labels : null);
      setMesSousTraitants(r && Array.isArray(r.sousTraitants) ? r.sousTraitants : null);
    }).catch(() => {});
    avecDelai(lecture, 8000, 'La lecture de votre régime de TVA')
      .catch(() => {
        if (generationRegime.current !== g) return;
        setMonRegime({ echec: true });
        /* Un échec OUBLIE les assurances (ÉCRAN-19) : l'avis se tait. */
        setMesAssurances(undefined);
        /* …et les lieux de dépôt (2b-5) : la carte « Déchets » dira « n'ont
           pas pu être lus », jamais « aucun lieu ». */
        setMesLieux(undefined);
        /* …et les signes de qualité et les sous-traitants (2b-6) : la carte
           « Énergie et label RGE » dira « n'ont pas pu être lus », jamais
           « aucun ». */
        setMesLabels(undefined);
        setMesSousTraitants(undefined);
      });
  }, []);

  /* CE QUE « MON ENTREPRISE » VIENT DE LIRE OU D'ÉCRIRE — `surEmetteur`, sur
     le modèle de `recevoirMesTarifs`. Sans lui, l'artisan envoyé dans « Mon
     entreprise » par le bandeau du régime y déclarait son régime… et
     retrouvait le bandeau.
     LES LIEUX DE DÉPÔT VIENNENT AVEC (relecture ÉCRAN-3 du 21/11) : ce
     régime passe la génération, donc JETTE une lecture du régime en route —
     et avec elle les lieux qu'elle aurait posés. Sans les lieux ici, la
     carte « Déchets » restait sans liste ET sans lecture en route
     (mesuré : une lecture de « Mon entreprise » qui répond après sa
     fermeture). `lieux` : le tableau lu (ou `null`, la table absente) quand
     « Mon entreprise » vient de LES lire ; `undefined` quand elle ne les
     porte pas (un enregistrement de la fiche) — on n'y touche pas alors.
     DEPUIS 2b-6 (cahier §3.7 bis, ÉCRAN-4), UN OBJET : `{ lieux, labels,
     sousTraitants }`, chaque clé posée SEULEMENT si elle est un tableau ou
     `null`. Les signes de qualité et les sous-traitants sont dans le cas des
     lieux, en pire : `lireRegime` GARDE les listes pendant une relecture, et
     ce régime la JETTE — sans eux ici, la carte « Énergie et label RGE »
     montrerait l'ANCIENNE liste, et dirait « aucun de vos signes de qualité
     ne porte ces travaux » d'un label qu'on vient de ranger. Une liste
     d'arguments qui s'allonge à chaque étape finirait par se décaler : un
     objet nomme chaque liste. */
  const recevoirEmetteur = useCallback((emetteur, listes = {}) => {
    generationRegime.current += 1;
    setMonRegime(emetteur && emetteur.regime_tva != null ? emetteur.regime_tva : null);
    setRegimeDeclareLe(emetteur && emetteur.regime_tva_declare_le ? emetteur.regime_tva_declare_le : null);
    const { lieux, labels, sousTraitants } = listes || {};
    if (Array.isArray(lieux) || lieux === null) setMesLieux(lieux);
    if (Array.isArray(labels) || labels === null) setMesLabels(labels);
    if (Array.isArray(sousTraitants) || sousTraitants === null) setMesSousTraitants(sousTraitants);
  }, []);

  const ouvrirMesDevis = () => {
    setScreen('devis');
    if (devisEtat === 'vide' || devisEtat === 'echec') chargerDevis();
    lireRegime({ discret: typeof monRegime === 'string' });
  };

  /**
   * « MA BASE DE POSTES » — UNE fonction pour les deux portes (« Mes devis »
   * et « Mon profil ») : deux façons d'arriver au même écran font le même
   * travail. La page se RELIT à chaque ouverture (une base vue la veille sur
   * un autre appareil n'est plus celle d'aujourd'hui), et le régime aussi
   * (l'étiquette « HT » et la date de sa déclaration en dépendent). Aucune
   * porte ne l'ouvre depuis la saisie d'un devis : changer sa référence s'y
   * fait par une feuille posée par-dessus, sans la quitter.
   */
  /**
   * UN EXEMPLE D'APERÇU (2c-1, cahier §6.4) — Opus Dev SEULEMENT, et les
   * DEUX conditions : `__DEV__` (une version publiée ne les montre jamais) et
   * `STATUT === 'essai'`. L'appui crée la séance et la démarre (K2) : elle ne
   * lit ni n'écrit la base, n'attend aucune file (il n'y a pas de saisie), et
   * l'exemple est FABRIQUÉ à ce moment-là — `apercu-exemples.js` n'est chargé
   * qu'ici, jamais au démarrage d'Opus. La flèche revient à « Mes devis ».
   *
   * DEUX GARDES, ET CE N'EST PAS UN DOUBLON (M0, mesuré le 30/11/2026) : la
   * sortie anticipée protège l'EXÉCUTION (rien ne s'ouvre hors d'Opus Dev en
   * essai) ; le ternaire `__DEV__ ? require(…) : null` protège le PAQUET. Une
   * sortie anticipée seule ne retire rien du paquet publié — Metro garde le
   * code qui suit un `return` — ; un `require` DANS la branche `__DEV__`
   * en sort, et c'est la seule forme qu'Opus accepte (la règle est écrite
   * dans `devis-pdf.js`, `empreintesDuTelephone`). `null` n'est jamais rendu dans une version
   * publiée (la sortie anticipée passe avant) ; s'il l'était, la séance le
   * refuserait comme une lecture inattendue.
   */
  const ouvrirExemple = (fonction) => {
    if (!(__DEV__ && STATUT === 'essai')) return;
    /* L'EXEMPLE « DEVIS VALIDÉ » (2c-3b-2, cahier 2c-3b §4.8) passe par la
       SECONDE porte : la composition d'un devis validé (en mode exemple) et
       le tampon validé, sans « APERÇU ». Les six autres gardent le chemin de
       l'aperçu, qui ne sait pas produire une page sans « APERÇU ». Son
       `composer` et sa fabrique vivent dans `empreintes-apercu.js`, chargé
       dans le `?` d'un ternaire sur `__DEV__` — la forme qui le retire du
       paquet publié (2c-3b-2, allègement ; M0). */
    const valide = fonction === 'exempleDevisValide';
    const outilsDev = __DEV__ ? require('./lib/empreintes-apercu') : null;
    const seance = creerSeance({
      attendreLaFile: async () => ({ ok: true }),
      lire: async () => (__DEV__ ? require('./data/apercu-exemples')[fonction](new Date()) : null),
      composer: valide ? outilsDev.composerDeLExempleValide(policesDuDevis()) : composerPourLApercu,
      fabrique: valide ? outilsDev.fabriqueDeLExempleValide(fabriqueDuTelephone()) : fabriqueDuTelephone(),
      maintenant: () => new Date(),
      attendre: (ms) => new Promise((resoudre) => { setTimeout(resoudre, ms); }),
      annoncer: retour.annoncer,
      vibrer: (nom) => (nom === 'reussite' ? retour.reussite() : retour.echec()),
    });
    setSeanceExemple(seance);
    setCleExemple((k) => k + 1);
    setScreen('apercuExemple');
    seance.demarrer();
  };

  /* UNE AUTRE PRÉSENTATION D'UN EXEMPLE (M1, cahier §6.5) — le jumeau de
     `changerPresentationApercu` (la saisie) : la séance prête en rend une
     NEUVE, qui reprend la lecture de l'exemple déjà fabriqué ; aucun
     `require` ici. Ce qui reste ouvert, et c'est dit : quitter l'écran des
     exemples dans le même instant qu'un choix laisserait la séance neuve
     sans corps (Opus Dev seulement). */
  /* L'EXEMPLE DU VOLET D'ENVOI (2c-4b) : les deux conditions d'Opus Dev,
     comme les exemples de l'aperçu ; rien ne se lit ni ne s'écrit. */
  const ouvrirExempleDuVolet = () => {
    if (!(__DEV__ && STATUT === 'essai')) return;
    setScreen('voletExemple');
  };

  const changerPresentationExemple = (presentation, seance) => {
    if (!(__DEV__ && STATUT === 'essai') || !seance) return;
    const neuve = seance.dansLaPresentation(presentation);
    if (!neuve) return;
    setSeanceExemple(neuve);
    setCleExemple((k) => k + 1);
    neuve.demarrer();
  };

  const ouvrirMaBase = () => {
    setOrigineMaBase(screen === 'devis' ? 'devis' : 'profil');
    setScreen('postes');
    chargerPostes();
    lireRegime({ discret: typeof monRegime === 'string' });
  };

  /**
   * UNE SEULE PORTE POUR OUVRIR UN DEVIS — la liste, la fiche d'un client et
   * « Pour moi » l'appellent toutes. Deux façons d'arriver au même écran
   * doivent faire exactement le même travail (la règle de
   * `changerOngletDecouvrir`) : une clé neuve, l'origine retenue, le régime
   * relu.
   *
   * `quoi` : un devis en base (`{ id }`), ou un brouillon neuf
   * (`{ valeurs, demande, urgence, demandeSource, client }`).
   */
  const ouvrirDevis = async (quoi, depuis = 'devis') => {
    if (!quoi) return;
    /* UN DEVIS EN BASE N'OUVRE LA SAISIE QUE S'IL EST UN BROUILLON LU
       (2c-3b-4a, cahier §6.6) : la porte unique, `ouvrirUnDevis`, lui passe
       le statut qu'elle a lu ; un devis validé ouvre sa FICHE, et un devis
       dont on n'a pas lu le statut n'ouvre rien. Un brouillon NEUF (`{
       valeurs, … }`) n'a pas d'identifiant : il s'ouvre toujours. */
    if (quoi.id && quoi.statut !== 'brouillon') return;
    /* UNE SIXIÈME PORTE, trouvée par la relecture « écran » des étapes 4 à 7
       (bloquant A1) : depuis la saisie, « Nouveau client » → un nom déjà
       pris → « Ouvrir sa fiche » → « Faire un devis » changeait la clé de
       la saisie SANS passer par la garde, et deux lignes incomplètes
       disparaissaient sans un mot. La garde est donc ICI, dans la seule
       porte qui ouvre un devis : quel que soit le chemin, une saisie en
       cours ne se démonte pas sans avoir été lue. `verifier-devis` (E-28)
       exige que toute fonction qui change la clé ou pose la saisie l'attende
       d'abord — la propriété, plus une liste de noms. */
    if (!(await quitterSaisieDevis())) return;
    setOrigineDevis(depuis);
    setCleDevis((k) => k + 1);
    setTitreCarteDevis(null);
    setDevisOuvert(quoi.id ? { devisId: quoi.id } : { ...quoi, devisId: null });
    setScreen('devisSaisie');
    lireRegime({ discret: typeof monRegime === 'string' });
  };

  /** Une seule porte pour RANGER un devis dans « Mes devis » — le modèle de
   *  `rangerClient`. `retire` : il n'existe plus. Depuis 2c-5a, seuls les
   *  BROUILLONS se rangent ici, entre eux (un brouillon enregistré remonte
   *  en tête de sa case) ; la case et la place d'un devis validé ne viennent
   *  que de la base, à la relecture de la liste (57.6). La règle vit dans
   *  `rangerDansMesDevis` (`devis.js`), que `verifier-devis` fait tourner
   *  (relectures CTL-3 et CTL-5) ; l'heure du téléphone n'y sert que sans
   *  l'heure de la BASE, jusqu'à la prochaine lecture de la liste. */
  const rangerDevis = useCallback((d, { retire = false } = {}) => {
    setDevis((liste) => rangerDansMesDevis(liste, d, { retire, maintenant: new Date().toISOString() }));
  }, []);
  /* 2c-5a (T35) : le brouillon que la saisie vient de ranger — au retour, «
     Mes devis » s'ouvre sur « Brouillons » et défile jusqu'à lui. Gardé à
     part de `rangerDevis`, dont la forme est figée (D.4 bis). */
  const rangerDevisDeLaSaisie = useCallback((d, options) => {
    if (d && d.id != null && !(options && options.retire)) dernierDevisRange.current = String(d.id);
    rangerDevis(d, options);
  }, [rangerDevis]);

  /* 2c-5a (T35) — LA CASE OÙ REVENIR, et le devis à montrer : de la saisie,
     « Brouillons » (« Nouveau devis » y ramène aussi) ; de la fiche d'un
     devis validé, la case de SON rangement lu — une réponse écrite et pas
     encore relue laisse la liste relue la dire ; un devis « à ranger » est
     dans la bande, au-dessus de la grille, quelle que soit la case. */
  const poserLaCaseDuRetour = () => {
    if (ecranRef.current === 'devisSaisie') {
      setZoneMesDevis('brouillon');
      const id = (devisOuvert && devisOuvert.devisId) || dernierDevisRange.current;
      setCibleMesDevis(id ? { id: String(id), zone: 'brouillon' } : null);
      return;
    }
    if (ecranRef.current === 'devisValide' && devisValideOuvert) {
      const id = String(devisValideOuvert.id);
      const r = reponseFicheRef.current;
      const lu = r && String(r.id) === id && r.etat === 'lu' ? r.rangement : null;
      const z = caseDuRetour(lu);
      if (z) {
        setZoneMesDevis(z);
        setCibleMesDevis({ id, zone: z });
      } else if (lu && lu.zone === 'a_ranger') setCibleMesDevis(null);
      else setCibleMesDevis({ id, zone: null });
    }
  };

  /* Revenir d'où l'on vient — APRÈS la garde. */
  const revenirDuDevis = () => {
    poserLaCaseDuRetour();
    setTitreCarteDevis(null);
    if (origineDevis === 'clients') setScreen('clients');
    else if (origineDevis === 'decouvrir') setScreen('decouvrir');
    else {
      setScreen('devis');
      /* La liste est relue : ce que la base a gardé fait foi (une écriture
         peut encore finir derrière nous). */
      if (devisEtat !== 'chargement') chargerDevis();
    }
  };

  /**
   * LA GARDE DE SORTIE — UNE seule porte pour quitter la saisie d'un devis.
   *
   * Le retour, la barre du bas, la cloche, l'ouverture d'une notification
   * et la déconnexion passent TOUS par elle quand l'écran est la saisie :
   * chaque changement d'écran démonte le bloc entier (`key={screen}`), et un
   * texte qui n'est que dans un champ démonté est perdu. Elle rend `true`
   * quand on peut partir : tout est en base, ou l'artisan a choisi de
   * quitter sans ce qui n'a pas pu l'être. `parLeRetour` : une carte de
   * ligne ouverte se FERME (elle s'enregistre) au lieu de quitter l'écran.
   */
  const quitterSaisieDevis = async ({ parLeRetour = false } = {}) => {
    if (ecranRef.current !== 'devisSaisie' || !gardeSortie.current) return true;
    return gardeSortie.current.sortir({ parLeRetour });
  };

  /* La saisie s'inscrit ici (et se désinscrit en partant). */
  const inscrireGarde = useCallback((g) => { gardeSortie.current = g; }, []);

  /* 2c-5b : l'identifiant d'un devis qu'on vient de supprimer ne resservira
     pas à une autre version. */
  const oublierLaVersion = (id) => {
    for (const [ancien, nouveau] of versionsEnRoute.current) {
      if (String(nouveau) === String(id)) versionsEnRoute.current.delete(ancien);
    }
  };

  /* Un brouillon supprimé depuis la saisie : il sort de la liste, et l'on
     revient d'où l'on venait — SANS la garde, il n'y a plus rien à garder. */
  const devisSupprime = (id) => {
    oublierLaVersion(id);
    rangerDevis({ id }, { retire: true });
    showBanner('Le brouillon a été supprimé.');
    revenirDuDevis();
    /* Il n'existe plus : la liste n'a rien à montrer (T35). */
    setCibleMesDevis(null);
  };

  /* Un devis VALIDÉ supprimé depuis sa fiche (2c-3b-4a, étape C, décision
     Q2) : la fiche a retiré le document PUIS le devis, et effacé ses
     fichiers sur le téléphone. Il sort de la liste, le bandeau du cahier
     (§6.5) le dit avec son numéro — qui ne sera redonné à aucun autre devis
     de ce compte —, et l'on revient d'où l'on venait (la liste est relue). */
  const devisValideSupprime = (id, numero) => {
    oublierLaVersion(id);
    rangerDevis({ id }, { retire: true });
    showBanner(issueDeLaSuppression({ ok: true }, numero).phrase);
    revenirDuDevis();
    /* Il n'existe plus : la case reste, la liste n'a rien à montrer (T35). */
    setCibleMesDevis(null);
  };

  /**
   * LA PORTE UNIQUE D'UN DEVIS EN BASE (2c-3b-4a, cahier §6.6) — « Mes
   * devis », « Ses devis » de la fiche d'un client, « Reprendre » et
   * « Ouvrir » de « Pour moi » passent TOUS par elle. Elle choisit selon le
   * STATUT LU : un brouillon ouvre la SAISIE (par `ouvrirDevis`, et sa
   * garde) ; un devis validé ouvre sa FICHE ; un statut qu'on n'a pas lu
   * n'ouvre rien — jamais la saisie d'un devis figé, que la base refuserait
   * d'écrire, et dont l'écran mentirait.
   */
  const ouvrirUnDevis = async (devis, depuis = 'devis') => {
    if (!devis || !devis.id) return;
    if (devis.statut === 'brouillon') {
      await ouvrirDevis({ id: devis.id, statut: 'brouillon' }, depuis);
      return;
    }
    if (devis.statut === 'remis') await ouvrirFicheDuDevis(devis, depuis);
  };

  /* LA FICHE D'UN DEVIS VALIDÉ — posée SANS la garde par la passation de la
     saisie (`devisDevenuValide`), où il n'y a plus rien à garder ; ouverte
     par la porte unique APRÈS la garde, comme la saisie (une saisie en cours
     ne se démonte pas sans avoir été lue). */
  /* 2c-5a (T20) : LE RANGEMENT DE LA FICHE OUVERTE, lu ICI. `discret` : une
     relecture qui garde ce qui est déjà affiché tant qu'elle n'a pas
     répondu (après une écriture, après « Ranger le document »). Un échec
     garde un rangement déjà lu (la fiche n'a rien à perdre), et ne dit
     « n'a pas pu être lue » que s'il n'y en avait aucun. Ne lève jamais. */
  const lireLeRangementDeLaFiche = (id, { discret = false } = {}) => {
    if (!id) return;
    generationReponse.current += 1;
    const g = generationReponse.current;
    if (!discret) {
      setReponseFiche((r) => (r && String(r.id) === String(id) && r.etat === 'lu' ? r : { id, etat: 'lecture', rangement: null }));
    }
    api.rangementDuDevis(id).then((x) => {
      if (generationReponse.current !== g) return;
      if (x && x.ok === true) setReponseFiche({ id, etat: 'lu', rangement: x.rangement });
      else setReponseFiche((r) => (r && String(r.id) === String(id) && r.etat === 'lu' ? r : { id, etat: 'illisible', rangement: null }));
    }, () => {
      if (generationReponse.current !== g) return;
      setReponseFiche((r) => (r && String(r.id) === String(id) && r.etat === 'lu' ? r : { id, etat: 'illisible', rangement: null }));
    });
  };

  /* 2c-5a (T20, §5.4) — NOTER, CHANGER OU RETIRER LA RÉPONSE, le rappel de
     la fiche : le verrou du devis (une suppression, une validation ou un
     rangement de CE devis en cours, et la réponse attend), l'écriture
     conditionnée par la note relue (`note_le`, une chaîne, jamais une
     date), puis la fiche montre la ligne RENDUE par l'écriture ; « Mes
     devis » est relu s'il a déjà été lu, et le rangement aussi (sa case).
     Rend l'issue telle quelle.

     Deux corrections de la relecture (27/12) :
     - E-1 / CODE-1 : « Aujourd’hui » et « Hier » se calculent sur le jour
       que la base a rendu à la DERNIÈRE lecture. Une fiche laissée ouverte
       au-delà de minuit gardait la veille : « Aujourd’hui » écrivait hier,
       sans erreur. Avant d'écrire un ACCORD, le rangement est donc relu,
       sous le verrou : si le jour de la base a changé, rien n'est écrit, la
       fiche reçoit le jour nouveau, et le mode dit pourquoi (`jourChange`).
       Une relecture qui échoue n'arrête rien : la base refuse d'elle-même
       un accord futur, ou antérieur au devis.
     - CODE-2 : la barre de retour de l'application reste active pendant
       l'écriture. Ce qui suit l'écriture ne touche donc la fiche que si
       c'est ENCORE la même ouverture de la fiche (`ouvertureFiche`) — sinon
       une fiche voisine, ouverte entre-temps, perdait sa réponse ; « Mes
       devis » est relu dans tous les cas (la case de ce devis repart de la
       liste relue) ; et un échec sans fiche à l'écran se dit en bandeau. */
  const ecrireLaReponse = async (devisId, saisie) => {
    const leDevis = String(devisId);
    const r = reponseFicheRef.current;
    const rangement = r && String(r.id) === leDevis && r.etat === 'lu' ? r.rangement : null;
    if (!rangement) return { ok: false, erreur: null, definitif: true };
    if (!VERROU_DES_DEVIS.prendre(leDevis)) return { ok: false, phrase: TEXTES_DE_LA_VALIDATION.gesteEnCours, definitif: false };
    const ouverture = ouvertureFiche.current;
    const noteLe = rangement.suite && typeof rangement.suite === 'object' ? rangement.suite.note_le : null;
    let issue;
    try {
      const relu = saisie && !saisie.retirer && saisie.suite === 'accepte'
        ? await api.rangementDuDevis(leDevis).then((x) => x, () => null) : null;
      if (relu && relu.ok === true && relu.rangement && relu.rangement.jour !== rangement.jour) {
        issue = { ok: false, jourChange: true, rangement: relu.rangement, phrase: TEXTES_DE_LA_REPONSE.jourChange, definitif: true };
      } else if (saisie && saisie.retirer) issue = await api.retirerLaReponse({ devisId: leDevis, noteLe });
      else if (noteLe) {
        issue = await api.changerLaReponse({
          devisId: leDevis, noteLe, suite: saisie.suite, accordLe: saisie.accordLe, accordMoyen: saisie.accordMoyen,
        });
      } else {
        issue = await api.noterLaReponse({
          devisId: leDevis, suite: saisie.suite, accordLe: saisie.accordLe, accordMoyen: saisie.accordMoyen,
        });
      }
    } catch (e) {
      issue = { ok: false, erreur: e, definitif: false };
    } finally {
      VERROU_DES_DEVIS.rendre(leDevis);
    }
    const memeFiche = ecranRef.current === 'devisValide' && ouvertureFiche.current === ouverture;
    if (issue && issue.ok === true) {
      if (memeFiche) {
        generationReponse.current += 1;
        setReponseFiche((x) => (x && String(x.id) === leDevis
          ? { ...x, etat: 'lu', rangement: reponseDansLeRangement(x.rangement, issue.reponse || null) } : x));
        lireLeRangementDeLaFiche(leDevis, { discret: true });
      }
      /* Sa case repart de la liste relue (T35) : la case du retour, posée
         avant la fin de l'écriture, était celle d'AVANT. */
      setCibleMesDevis((c) => (c && String(c.id) === leDevis ? { id: c.id, zone: null } : c));
      if (devisLusRef.current) chargerDevis();
    } else if (issue && issue.jourChange) {
      if (memeFiche) {
        generationReponse.current += 1;
        setReponseFiche((x) => (x && String(x.id) === leDevis ? { id: x.id, etat: 'lu', rangement: issue.rangement } : x));
      }
    } else if (issue && (issue.entreTemps || issue.existeDeja)) {
      if (memeFiche) lireLeRangementDeLaFiche(leDevis, { discret: true });
      if (devisLusRef.current) chargerDevis();
    }
    if (!memeFiche && !(issue && issue.ok === true)) {
      showErreur(issue && issue.phrase ? issue.phrase : messageClair(issue ? issue.erreur : null, 'La réponse de votre client'));
    }
    return issue;
  };

  /* 2c-5b — « FAIRE UNE NOUVELLE VERSION », le rappel de la fiche : la BASE
     recopie ce devis validé en un brouillon relié à lui, ou rend la version
     qui existe déjà. L'ancien ne change pas. Rend l'issue telle quelle
     (`issueDeLaVersion`) ; c'est la fiche qui l'ouvre, par la porte unique.
     - Le verrou de l'ANCIEN devis : un envoi, un rangement, une réponse ou
       une suppression de CE devis en cours, et la version attend.
     - Une coupure ne dit pas si la base a préparé la version : un second
       appel part tout de suite, avec LE MÊME identifiant (la règle de
       `validerEtRanger`), puis on dit qu'on ne sait pas, et le rangement de la
       fiche est relu — la version y est, le bouton devient « Ouvrir ».
     - L'identifiant s'oublie à la réussite, à un refus définitif, et quand
       il est déjà pris (23505) : le garder rendrait le même refus.
     - La fiche QUITTÉE pendant l'appel (la leçon CODE-2 de 2c-5a) : rien ne
       s'ouvre — on n'arrache pas l'écran où l'artisan est allé —, un bandeau
       le dit, et « Mes devis » est relu. */
  const faireUneNouvelleVersion = async (devisId) => {
    const ancien = String(devisId);
    if (!VERROU_DES_DEVIS.prendre(ancien)) return { ok: false, phrase: TEXTES_DE_LA_VALIDATION.gesteEnCours, definitif: false };
    const ouverture = ouvertureFiche.current;
    const nouveau = versionsEnRoute.current.get(ancien) || nouvelIdentifiant();
    let issue;
    try {
      if (!nouveau) issue = { ok: false, definitif: true, phrase: TEXTES_DE_LA_REPONSE.versionIdentifiant };
      else {
        versionsEnRoute.current.set(ancien, nouveau);
        issue = await api.faireUneNouvelleVersion(ancien, nouveau);
        if (issue && issue.coupure) issue = await api.faireUneNouvelleVersion(ancien, nouveau);
      }
    } catch (e) {
      issue = null;
    } finally {
      VERROU_DES_DEVIS.rendre(ancien);
    }
    /* L'appel ne lève jamais ; s'il levait, on ne saurait pas : la même
       phrase qu'une coupure, le même identifiant au prochain essai. */
    if (!issue) issue = { ok: false, coupure: true, phrase: TEXTES_DE_LA_REPONSE.versionCoupure };
    const faite = issue.ok === true;
    if (faite || issue.definitif || issue.identifiantPris) versionsEnRoute.current.delete(ancien);
    const memeFiche = ecranRef.current === 'devisValide' && ouvertureFiche.current === ouverture;
    /* Sur la fiche, une coupure ne relit que son rangement (« Mes devis » se
       relit au retour) : hors ligne, l'échec de la liste couvrirait celui-ci. */
    if (devisLusRef.current && (faite || (issue.coupure && !memeFiche))) chargerDevis();
    if (memeFiche) {
      if (!faite) lireLeRangementDeLaFiche(ancien, { discret: true });
      return issue;
    }
    if (!faite) showErreur(issue.phrase);
    else showBanner(issue.statut === 'remis' ? TEXTES_DE_LA_REPONSE.plusRecente : TEXTES_DE_LA_REPONSE.versionPrete);
    return { ...issue, quittee: true };
  };

  /* 2c-5a, E-1 (correction du 27/12) — LE JOUR D'UNE FICHE QUI RESTE
     OUVERTE. L'iPhone garde une application suspendue toute une nuit : une
     fiche ouverte le soir montrait encore, le lendemain, « Hier » fermé pour
     un devis validé « aujourd’hui », et un calendrier qui s'arrêtait à la
     veille. Au retour au premier plan, et une fois par minute tant que la
     fiche est ouverte, le jour de Paris du TÉLÉPHONE est comparé au dernier
     vu ; s'il a changé, le rangement est relu (sans rien effacer de ce qui
     est affiché). C'est le jour de la BASE qui reste celui de l'accord
     (`ecrireLaReponse` le relit avant d'écrire) : le téléphone ne fait que
     dire QUAND relire. La fonction de lecture passe par une référence : un
     effet qui s'abonne une fois par fiche, pas à chaque rendu. */
  const lireLaFicheRef = useRef(null);
  useEffect(() => { lireLaFicheRef.current = lireLeRangementDeLaFiche; });
  const idFicheOuverte = screen === 'devisValide' && devisValideOuvert ? String(devisValideOuvert.id) : null;
  useEffect(() => {
    if (!idFicheOuverte) return undefined;
    let jourVu = jourAParis(new Date());
    const regarder = () => {
      const j = jourAParis(new Date());
      if (j === jourVu) return;
      jourVu = j;
      if (lireLaFicheRef.current) lireLaFicheRef.current(idFicheOuverte, { discret: true });
    };
    const abonnement = AppState.addEventListener('change', (etat) => { if (etat === 'active') regarder(); });
    const minuteur = setInterval(regarder, 60000);
    return () => { abonnement.remove(); clearInterval(minuteur); };
  }, [idFicheOuverte]);

  const poserFicheDuDevis = (devis, depuis) => {
    ouvertureFiche.current += 1;
    setOrigineDevis(depuis);
    setTitreCarteDevis(null);
    /* 2c-5a : le rangement que « Mes devis » a lu, tout de suite ; puis
       relu (une carte d'une autre porte n'en a pas). */
    generationReponse.current += 1;
    setReponseFiche(devis && devis.rangement && typeof devis.rangement === 'object'
      ? { id: devis.id, etat: 'lu', rangement: devis.rangement } : { id: devis.id, etat: 'lecture', rangement: null });
    lireLeRangementDeLaFiche(devis.id, { discret: !!(devis && devis.rangement) });
    setDevisValideOuvert({
      id: devis.id,
      numero: devis.numero ?? null,
      objet: devis.objet ?? null,
      remisLe: devis.remisLe ?? null,
      etatLu: devis.etat === 'valide' || devis.etat === 'a_ranger' ? devis.etat : null,
    });
    setScreen('devisValide');
  };
  const ouvrirFicheDuDevis = async (devis, depuis = 'devis') => {
    if (!devis || !devis.id) return;
    if (!(await quitterSaisieDevis())) return;
    poserFicheDuDevis(devis, depuis);
  };

  /* LA PASSATION DE LA SAISIE (2c-3b-4a, cahier §6.6) : le devis ouvert est
     validé — lu tel à l'ouverture (un autre appareil l'a validé), ou une
     écriture refusée par la base (OP003). La saisie se ferme et la fiche
     s'ouvre, SANS la garde : la base refuse toute écriture, il n'y a plus
     rien à garder (le précédent : `devisSupprime`). La phrase de la base se
     dit quand il y en a une ; à l'ouverture, la fiche le dit elle-même.
     « MES DEVIS » EST RELU, jamais rangé depuis la saisie (relecture
     ÉCRAN-7, mesuré) : la saisie ne connaît ni le numéro, ni la date, ni
     l'état du document, et son objet est celui qu'elle a ENVOYÉ — refusé
     par la base. Rangé tel quel, il s'affichait « Validé » sans date, avec
     l'objet refusé, et le compte se trompait jusqu'à la relecture. Relu
     seulement si une liste a DÉJÀ été lue : sinon « Mes devis » se lira à
     son ouverture (`ouvrirMesDevis`), et un échec de lecture ne s'annonce
     pas sur la fiche, à quelqu'un qui n'a pas ouvert « Mes devis ». */
  const devisDevenuValide = (devis, phrase) => {
    if (phrase) showErreur(phrase);
    if (!devis || !devis.id) { revenirDuDevis(); return; }
    if (devisLus && devisEtat !== 'chargement') chargerDevis();
    poserFicheDuDevis(devis, origineDevis);
  };

  /* 2c-3b-4b (plan v2 §D.7) — LA PASSATION D'UNE CHAÎNE « VALIDER ET
     NUMÉROTER », la SEULE porte : un numéro a été obtenu. Le bandeau dit
     l'issue — VERT quand le document est rangé (`ok`), ROUGE pour un échec
     APRÈS le numéro (le devis est validé, son document reste à ranger).
     « Mes devis » est relu s'il a déjà été lu (comme `devisDevenuValide`) ;
     la fiche s'ouvre SANS la garde — il n'y a plus rien à garder —,
     « Validé » ou « Document à ranger ». */
  const devisNumerote = (r) => {
    const ok = !!r && r.ok === true;
    if (r && r.phrase) {
      if (ok) showBanner(r.phrase);
      else showErreur(r.phrase);
    }
    const d = r && r.devis ? r.devis : null;
    if (!d || !d.id) { revenirDuDevis(); return; }
    if (devisLus && devisEtat !== 'chargement') chargerDevis();
    poserFicheDuDevis({ ...d, etat: ok ? 'valide' : 'a_ranger' }, origineDevis);
  };

  /* 2c-3b-4b (plan v2 §D.5) — « RANGER LE DOCUMENT » A RÉUSSI depuis la
     fiche : le bandeau VERT, et « Mes devis » relu s'il a déjà été lu (la
     carte quitte « Document à ranger »). La fiche se relit elle-même. */
  const documentRange = (id, phrase) => {
    if (phrase) showBanner(phrase);
    if (devisLus && devisEtat !== 'chargement') chargerDevis();
    /* 2c-5a : rangé, le devis quitte la bande — et sa réponse peut se
       noter. */
    lireLeRangementDeLaFiche(id, { discret: true });
  };

  /**
   * « FAIRE UN DEVIS » SUR UNE DEMANDE OU UNE URGENCE ACCEPTÉE — la fiche du
   * client d'abord, le devis ensuite (décision du propriétaire, 29/10/2026 :
   * « du moment qu'on accepte une demande de devis en cliquant sur faire un
   * devis, ça devrait déjà créer un client avec toutes les informations de
   * la personne, et ensuite le diriger sur le devis avec toutes les infos »).
   *
   * Ce que la demande sait — le nom et le téléphone ÉCRITS dans la demande,
   * la ville du chantier, l'adresse d'une urgence — va sur la fiche ET dans
   * le lieu des travaux. `ficheAPartirDeLaDemande()` (`clients.js`, que
   * `verifier-clients` fait tourner) décide :
   *   - rien de douteux → la fiche se CRÉE, et le devis s'ouvre dessus ;
   *   - le même NUMÉRO déjà dans le carnet → cette fiche s'affiche, avec
   *     « Choisir ce client pour ce devis » : pas de doublon ;
   *   - un homonyme, aucun vrai nom, ou un carnet illisible → la fiche
   *     s'ouvre PRÉ-REMPLIE, et c'est l'artisan qui l'enregistre — on ne crée
   *     pas à l'aveugle, et « le doublon s'avertit » (section 41).
   * La fiche refermée sans être enregistrée, rien ne s'ouvre : on est
   * toujours devant la demande.
   *
   * L'ordre n'est pas libre : la fiche doit exister en base AVANT la première
   * écriture du devis — sa clé étrangère et OP013 refuseraient sinon. Le
   * brouillon, lui, naît toujours à la première ligne (lot 1).
   *
   * Et un seul geste à la fois : un second appui pendant que la fiche se
   * crée en créerait une seconde.
   */
  const devisDemandeEnCours = useRef(false);
  const faireDevisDepuisDemande = async (demande, { devis = null } = {}) => {
    /* « Reprendre » un brouillon, « Ouvrir » un devis validé : la porte
       unique, avec le devis LU (son statut) — 2c-3b-4a. */
    if (devis) { ouvrirUnDevis(devis, 'decouvrir'); return 'ouvert'; }
    if (!devisDepuisDemande(demande)) return null;
    /* Un geste à la fois — et le second appui le SAIT : la carte dit « déjà
       en cours » au lieu de ne rien faire (relecture du 29/10/2026). */
    if (devisDemandeEnCours.current) return 'occupe';
    devisDemandeEnCours.current = true;
    /* L'artisan a-t-il QUITTÉ l'écran pendant les lectures ? On ne lui
       arrache pas l'écran où il est allé : rien ne s'ouvre, et on le dit. */
    const parti = () => ecranRef.current !== 'decouvrir';
    try {
      /* L'URGENCE : son adresse et son texte, relus à part. Une lecture
         ratée ne crée pas une fiche SANS adresse en annonçant un succès :
         la fiche s'ouvre pré-remplie, et elle le DIT. */
      let complete = demande;
      let lieuLu = true;
      let texteUrgence = null;
      if (demande.genre === 'sos') {
        try {
          const lu = await api.lieuDeLUrgence(demande.id);
          if (lu) {
            complete = { ...demande, adresse: lu.adresse, codePostal: lu.codePostal };
            texteUrgence = lu.texte;
          } else lieuLu = false;
        } catch (e) { lieuLu = false; }
      }
      const valeurs = clientDepuisDemande(complete);
      const lieu = lieuDeLaDemande(complete);

      /* LE CARNET, RELU — on ne décide pas d'un doublon sur une liste
         ancienne ; et un carnet illisible ouvre le formulaire. */
      const carnet = await lireLeCarnet(() => avecDelai(api.mesClients(), 8000, 'La lecture de votre carnet'));
      if (carnet) {
        setClients(carnet);
        setClientsEtat('ok');
      }

      const date = demande.createdAt || (api.mode === 'demo' ? api.dateDeDemandeDemo(demande.id) : null);
      /* Le lieu des travaux : celui de la demande quand il se découpe
         SÛREMENT ; sinon, celui de la fiche — que l'artisan vient de
         vérifier. */
      const ouvrirAvec = (fiche) => ouvrirDevis({
        valeurs: devisDepuisDemandeEtFiche(demande, fiche, lieu.sur ? lieu : {}),
        demande: demande.genre === 'devis'
          ? { createdAt: date, budget: demande.budget || null, texte: demande.titre || null } : null,
        urgence: demande.genre === 'sos'
          ? { createdAt: date, texte: texteUrgence || demande.titre || null } : null,
        /* Le TYPE et le SIRET de la fiche voyagent avec (2b-2) : le bloc « À
           quel titre ? » ne propose « à titre privé » que pour un type lu. */
        client: fiche ? {
          nom: fiche.nom, ville: fiche.ville || null, type: fiche.type ?? null, siret: fiche.siret ?? null,
        } : null,
        demandeSource: complete,
      }, 'decouvrir');

      if (parti()) {
        showBanner('« Faire un devis » n’a rien ouvert : vous avez changé d’écran entre-temps.');
        return 'parti';
      }
      const decision = ficheAPartirDeLaDemande(valeurs, carnet, { lieuLu, lieuSur: lieu.sur });
      if (decision.geste === 'existante') {
        ouvrirFicheClient(decision.fiche, null, ouvrirAvec, POURQUOI_LA_FICHE[decision.raison], { carnetLu: true });
        return 'fiche';
      }
      if (decision.geste === 'formulaire') {
        ouvrirFicheClient(null, valeurs, ouvrirAvec, POURQUOI_LA_FICHE[decision.raison] || null,
          { carnetLu: Array.isArray(carnet) });
        return 'fiche';
      }

      /* LA FICHE SE CRÉE, sous un identifiant CHOISI ICI : un délai dépassé
         n'annule pas une insertion déjà partie. Sans réponse, on la RELIT
         avant de conclure — sinon l'écran annoncerait un échec pendant que
         la fiche arrive en base, et « Nouveau client » en créerait une
         seconde (relecture du 29/10/2026). */
      const idNeuf = nouvelIdentifiant();
      let pose = null;
      try {
        pose = await avecDelai(api.enregistrerClient(decision.valeurs, null, { idNeuf }), 8000, 'L’enregistrement de la fiche');
      } catch (e) {
        const refusee = !!(e && typeof e.code === 'string' && /^[0-9A-Z]{5}$/.test(e.code));
        let relue = null;
        if (!refusee) {
          try { relue = await api.ficheDuCarnet(idNeuf); } catch (e2) { relue = undefined; }
        }
        if (relue) pose = relue;
        else {
          /* Le carnet sera RELU à la prochaine ouverture : une fiche arrivée
             en retard y apparaîtra, et l'avertissement de doublon la verra. */
          setClientsEtat('vide');
          showErreur(refusee
            ? `${messageClair(e, 'La fiche du client n’a pas pu être créée')} `
              + 'Le devis s’ouvre sans client : choisissez-le dans « Pour qui ? ».'
            : 'Opus ne sait pas si la fiche du client a été créée (pas de réponse). '
              + 'Vérifiez votre carnet avant d’en créer une autre. Le devis s’ouvre sans client.');
          if (parti()) return 'parti';
          await ouvrirAvec(null);
          return 'ouvert';
        }
      }
      rangerClient(pose);
      if (parti()) {
        showBanner(`${pose.nom} est dans votre carnet de clients. Le devis ne s’est pas ouvert : `
          + 'vous avez changé d’écran — touchez de nouveau « Faire un devis ».');
        return 'parti';
      }
      showBanner(`${pose.nom} est dans votre carnet de clients.`);
      await ouvrirAvec(pose);
      return 'ouvert';
    } finally {
      devisDemandeEnCours.current = false;
    }
  };

  /* Depuis la fiche d'un client : la fiche se FERME, puis le devis s'ouvre —
     jamais deux fenêtres empilées. */
  const faireDevisDepuisFiche = (fiche) => {
    setFicheClient(null);
    ouvrirDevis({
      valeurs: devisDepuisClient(fiche),
      client: {
        nom: fiche.nom, ville: fiche.ville || null, type: fiche.type ?? null, siret: fiche.siret ?? null,
      },
    }, screen);
  };
  const ouvrirDevisDepuisFiche = (d) => {
    setFicheClient(null);
    ouvrirUnDevis(d, screen);
  };
  /* LA FICHE D'UN AUTRE CLIENT, OUVERTE DEPUIS LA SAISIE (l'avertissement
     « vous avez déjà un client de ce nom ») : elle hérite de la saisie — ni
     « Ses devis » ni « Faire un devis », mais « Choisir ce client pour ce
     devis », qui fait ce que le geste cherchait. La référence se lit au
     moment de l'appui, jamais pendant le rendu. */
  const choisirFichePourLeDevis = (f) => {
    const apres = apresFicheClient.current;
    apresFicheClient.current = null;
    setFicheClient(null);
    if (apres && f) apres(f);
  };
  const ouvrirAutreFiche = (autre) => ouvrirFicheClient(autre, null, apresFicheClient.current);

  const nommerMonAgent = async (nom) => {
    const pose = await api.nommerAgent(nom);
    /* On range le nom dans `pros` tout de suite : sans ça, la fenêtre se
       fermerait et `doitProposerLeNom()` la rouvrirait au rendu suivant,
       puisque la fiche en mémoire n'aurait toujours pas de nom. */
    setPros((ps) => (ps[myProId]
      ? { ...ps, [myProId]: { ...ps[myProId], agentNom: pose || nom } }
      : ps));
    setAgentATravaille(false);
    setEcranAuTravail(null);
    setRenommerAgent(false);
    showBanner(`Votre agent s’appelle ${pose || nom}.`);
  };

  /* « PLUS TARD » — et on COMPTE le refus. Une sortie qui ne le compte pas
     ferait revenir la fenêtre à chaque démarrage, et annulerait en silence
     tout le garde-fou contre l'insistance. */
  const plusTardPourLAgent = async () => {
    const fait = (maFichePro ? maFichePro.agentPropositions : 0) || 0;
    setPros((ps) => (ps[myProId]
      ? { ...ps, [myProId]: { ...ps[myProId], agentPropositions: fait + 1 } }
      : ps));
    setAgentATravaille(false);
    setEcranAuTravail(null);
    await api.noterRefusAgent();
  };

  /* ------------------------------------------------------------------
     LES ONGLETS DE « DÉCOUVRIR » — une seule liste, deux lecteurs.

     Elle sert à la fois à la rangée de pastilles et aux pages qu'on fait
     défiler au doigt. Deux listes séparées se désaligneraient le jour où
     l'on ajoute un onglet : la pastille dirait « Demandes » et le doigt
     ouvrirait autre chose, sans la moindre erreur. Même raisonnement que
     les trois voyants ci-dessus.

     L'ORDRE EST UN CHOIX. « Pour moi » d'abord, parce qu'une demande qui
     m'est nommément adressée passe avant une annonce publique : c'est du
     travail qui attend une réponse, pas une occasion à saisir. Et un
     artisan n'a pas besoin qu'on lui trouve un artisan — son deuxième
     onglet est sa place de marché entre pros.
     ------------------------------------------------------------------ */
  const ongletsDecouvrir = canPublish ? [
    { key: 'pourmoi', label: 'Pour moi', dot: voyantPourMoi },
    { key: 'artisans', label: 'Place des pros' },
    { key: 'demandes', label: 'Demandes', dot: voyantDemandes },
  ] : [
    { key: 'artisans', label: 'Artisans' },
    { key: 'demandes', label: 'Demandes', dot: voyantDemandes },
  ];

  const indexDecouvrir = Math.max(
    0, ongletsDecouvrir.findIndex((o) => o.key === decouvrirTab),
  );

  /**
   * CHANGER D'ONGLET — par la pastille OU par le glissement.
   *
   * Les deux chemins passent ici, et c'est la règle des voyants du 04/10
   * appliquée d'avance : deux façons d'arriver au même écran doivent faire
   * exactement le même travail. Sans cette fonction unique, glisser jusqu'à
   * « Pour moi » n'aurait ni rechargé les demandes ni éteint le point — et
   * personne ne l'aurait remarqué, puisque l'écran, lui, s'affiche.
   */
  const changerOngletDecouvrir = (k) => {
    /* UNE CLÉ INCONNUE NE DOIT PAS RETOMBER SUR LA PREMIÈRE PAGE EN
       SILENCE. C'est le défaut du lot G, trouvé au navigateur : la cloche
       appelait `changerOngletDecouvrir('pros')`, et la clé de la Place des
       pros est `'artisans'`. `indexDecouvrir` fait
       `Math.max(0, findIndex(...))`, donc −1 devenait 0 : on atterrissait
       sur « Pour moi », AUCUNE pastille n'était active — l'onglet demandé
       ne correspondait à rien —, et rien n'a levé la moindre alerte.
       « Pour moi » marchait, lui, par pur hasard : c'est la page de repli.

       Et le cas qui reste, qui n'est pas une faute de frappe : un
       PARTICULIER n'a pas d'onglet « Pour moi ». Une notification « a
       accepté votre demande » lui est pourtant destinée. Il n'existe
       aujourd'hui aucun écran « mes demandes envoyées » : on le dit, au
       lieu de le poser sur une page au hasard. */
    if (!ongletsDecouvrir.some((o) => o.key === k)) {
      showBanner('Cet écran n’existe pas encore pour votre compte.');
      return false;
    }
    setDecouvrirTab(k);
    if (k === 'demandes') {
      /* Le POINT s'éteint tout de suite ; les badges « Nouveau », eux,
         restent jusqu'au prochain chargement — on ne les retire pas sous
         les yeux de celui qui vient justement les lire. */
      setDemandesVuesMaj(true);
      /* Et la base retient l'heure, pour que le point ne revienne pas au
         prochain lancement. L'échec n'est pas remonté : ne pas réussir à
         éteindre un point n'est pas une raison d'afficher une erreur. */
      api.marquerDemandesVues().catch(() => {});
    }
    /* On recharge à chaque ouverture : une demande peut être arrivée depuis
       la dernière fois, et l'artisan vient justement vérifier ça.
       Silencieux si on a déjà quelque chose à montrer. */
    if (k === 'pourmoi') {
      chargerDemandesRecues({ silencieux: demandesRecuesEtat === 'pret' });
      /* Venir les lire ÉTEINT le signal. Sans cela, la pastille resterait
         allumée pour toujours et finirait par ne plus rien vouloir dire —
         c'est exactement ce qui était arrivé à la cloche des
         notifications. */
      marquerDemandesVues();
    }
    return true;
  };

  /** Le post dont on regarde les commentaires dans le fil vidéo. */
  const commentsPost = commentsPostId != null
    ? posts.find((p) => p.id === commentsPostId)
    : null;

  /* ---------- rendu ---------- */

  /* Reprise d'une session existante : on évite de faire clignoter l'accueil.
     Un rond qui tourne sur fond vide, c'est ce qu'on regarde en se demandant
     si l'application est plantée. Le squelette, lui, montre la forme de ce
     qui arrive — on reconnaît le fil avant même qu'il soit là. */
  if (demarrage) {
    return (
      <View style={{ flex: 1, backgroundColor: C.bg }}>
        <StatusBar style="dark" />
        <SqueletteFil />
      </View>
    );
  }

  if (!userType) {
    return (
      <>
        <StatusBar style={legalAvantConnexion ? 'dark' : 'light'} />
        {typeChoisi ? (
          <AuthScreen
            userType={typeChoisi}
            onSignUp={handleSignUp}
            onSignIn={handleSignIn}
            onRetour={() => setTypeChoisi(null)}
            onLireLegal={setLegalAvantConnexion}
          />
        ) : (
          <OnboardingScreen onChoose={choisirType} />
        )}
        {/* La connexion est partie : on quitte l'écran d'accueil pour
            montrer ce qui arrive, plutôt qu'un rond par-dessus un
            formulaire qu'on ne peut plus utiliser. */}
        {loading && (
          <View style={s.chargementPleinEcran}>
            <SqueletteFil />
          </View>
        )}
        {/* UN TEXTE LÉGAL LU DEPUIS L'INSCRIPTION se pose PAR-DESSUS, et
            l'écran d'inscription reste monté dessous. Le commentaire d'ici
            l'affirmait depuis longtemps ; le code faisait l'inverse — un
            `return` anticipé qui démontait l'inscription. Mesuré au
            navigateur le 15/10/2026 : SIRET vérifié, nom, ville et e-mail
            saisis, un appui sur « conditions d’utilisation », et au retour
            tout était à refaire, consultation du répertoire comprise. */}
        {!!legalAvantConnexion && (
          <View style={s.legalPleinEcran} accessibilityViewIsModal>
            <BackBar
              title={TITRES_LEGAUX[legalAvantConnexion] || 'Informations légales'}
              onBack={() => setLegalAvantConnexion(null)}
            />
            <LegalScreen texte={legalAvantConnexion} />
          </View>
        )}
        {/* LE BANDEAU EXISTE AUSSI AVANT LA CONNEXION — 17/10/2026.
            Il ne vivait que dans l'application connectée. Or le seul
            message qui s'adresse à quelqu'un de DÉCONNECTÉ est le plus
            important de tous : « Votre compte a été supprimé ». Il était
            écrit, annoncé à VoiceOver… et jamais affiché. Trouvé en
            essayant la déconnexion au navigateur. */}
        <ConfirmBanner
          msg={banner && banner.texte}
          erreur={!!(banner && banner.erreur)}
          onClose={() => setBanner(null)}
        />
      </>
    );
  }

  const showBack = screen === 'publication'
    || screen === 'profilPro' || screen === 'creer' || screen === 'sos'
    || screen === 'profilEdit' || screen === 'profilPublic'
    || screen === 'mesPublications' || screen === 'gererPortfolio'
    || screen === 'confidentialite' || screen === 'legal' || screen === 'admin'
    || screen === 'clients' || screen === 'passerPro'
    || screen === 'devis' || screen === 'devisSaisie' || screen === 'devisValide' || screen === 'postes'
    || (__DEV__ && screen === 'apercuExemple')
    || (__DEV__ && screen === 'voletExemple')
    || (screen === 'messages' && activeConvId);

  const backTitle = screen === 'publication' ? 'Publication'
    : screen === 'profilPro'
    ? (pros[viewedProId] ? pros[viewedProId].entreprise : '')
    : screen === 'profilPublic' ? (profilPublic ? profilPublic.nom : 'Profil')
    : screen === 'sos' ? 'SOS — Urgence'
    : screen === 'profilEdit' ? 'Modifier mon profil'
    : screen === 'mesPublications' ? 'Mes publications'
    : screen === 'gererPortfolio' ? 'Organiser mes réalisations'
    : screen === 'confidentialite' ? 'Confidentialité et sécurité'
    : screen === 'admin' ? 'Administration'
    : screen === 'clients' ? 'Mes clients'
    : screen === 'devis' ? 'Mes devis'
    : screen === 'postes' ? 'Ma base de postes'
    /* L'écran des exemples n'existe qu'en Opus Dev : la barre de retour ne
       le connaît qu'en `__DEV__` (son titre, son retour), et son titre vient
       de `titreDeLExempleDev` (2c-3b-2, allègement, pistes A et B). */
    : __DEV__ && screen === 'apercuExemple' ? titreDeLExempleDev()
    : __DEV__ && screen === 'voletExemple' ? titreDeLExempleDuVoletDev()
    /* En saisie, le titre de la PIÈCE quand une carte de ligne est ouverte :
       on ne voit plus les lignes voisines, le titre dit où l'on est. */
    : screen === 'devisSaisie'
    ? (titreCarteDevis || (devisOuvert && devisOuvert.devisId ? 'Devis' : 'Nouveau devis'))
    /* La fiche d'un devis validé : son numéro quand il est lu. */
    : screen === 'devisValide'
    ? ((devisValideOuvert && devisValideOuvert.numero) || 'Devis validé')
    : screen === 'passerPro' ? 'Passer en compte professionnel'
    : screen === 'legal' ? (TITRES_LEGAUX[texteLegal] || 'Informations légales')
    : screen === 'creer' ? 'Publier'
    : activeConv && activeConv.contact ? activeConv.contact.titre : '';

  /* En mode "Vidéos", la diapositive occupe tout l'écran : on retire la barre
     du haut et la navigation du bas passe en flottant par-dessus. */
  const videoMode = screen === 'home' && feedMode === 'video' && !showBack;

  return (
    <View style={[s.app, videoMode && { backgroundColor: C.dark }]}>
      <StatusBar style={videoMode ? 'light' : 'dark'} />

      {!videoMode && (showBack ? (
        <BackBar
          title={backTitle}
          onBack={() => {
            /* LA SAISIE D'UN DEVIS PASSE PAR SA GARDE : une carte ouverte se
               ferme (elle s'enregistre) ; sinon tout est lu et envoyé avant
               le démontage, et ce qui n'a pas pu l'être se DIT. */
            if (screen === 'devisSaisie') {
              quitterSaisieDevis({ parLeRetour: true }).then((ok) => { if (ok) revenirDuDevis(); });
              return;
            }
            if (screen === 'devis') { setScreen('profil'); return; }
            /* La fiche d'un devis validé revient d'où on l'a ouverte (« Mes
               devis » relit sa liste) — aucune garde : la seule écriture de
               la fiche, la réponse du client (2c-5a), finit sans elle et ne
               touche plus la fiche quittée (`ouvertureFiche`, correction
               CODE-2) ; un échec se dit alors en bandeau. */
            if (screen === 'devisValide') { revenirDuDevis(); return; }
            /* On revient d'où l'on a ouvert la base : « Mes devis » ou le
               profil. */
            if (screen === 'postes') { setScreen(origineMaBase); return; }
            /* L'exemple d'aperçu revient à « Mes devis », d'où il s'ouvre ; le
               corps arrête sa séance en se démontant. */
            if (__DEV__ && screen === 'apercuExemple') { setScreen('devis'); return; }
            if (__DEV__ && screen === 'voletExemple') { setScreen('devis'); return; }
            /* On revient d'où l'on vient : la cloche. Repartir sur le
               fil ferait perdre la liste qu'on était en train de lire. */
            if (screen === 'publication') {
              setPublicationOuverte(null);
              /* Le panneau de commentaires de la page est celui du FIL
                 (`openCommentsId`) : laissé ouvert, il réapparaissait dans
                 le fil au retour sur l'Accueil (relecture du 30/10). */
              setOpenCommentsId(null);
              setCommentaireCible(null);
              setScreen(originePublication === 'mesPublications' ? 'mesPublications' : 'notifications');
            }
            else if (screen === 'messages') setActiveConvId(null);
            else if (screen === 'legal') setScreen('confidentialite');
            else if (screen === 'profilPublic') setScreen(origineProfilPublic || 'home');
            else if (screen === 'profilEdit' || screen === 'mesPublications'
                     || screen === 'gererPortfolio' || screen === 'admin'
                     || screen === 'clients' || screen === 'passerPro'
                     || screen === 'confidentialite') setScreen('profil');
            else setScreen('home');
          }}
        />
      ) : (
        <TopBrand
          unreadCount={unreadCount}
          onBell={() => quitterSaisieDevis().then((ok) => { if (ok) setScreen('notifications'); })}
          /* La loupe n'apparaît QUE sur le fil : c'est le fil qu'elle
             filtre. Sur Découvrir, Messages ou Profil, elle ouvrirait une
             feuille qui ne changerait rien à ce qu'on regarde. */
          onLoupe={screen === 'home' ? () => setLoupeOuverte(true) : null}
          filtreActif={filtreActif(filtreFil)}
          resumeFiltre={resumeFiltre(filtreFil)}
        />
      ))}

      {/* LE CORPS MONTE AVEC LE CLAVIER — pendant une CONVERSATION seulement
          (29/10/2026). La barre de saisie d'une conversation est collée en
          bas : elle doit MONTER. Un `KeyboardAvoidingView` mesure sa place
          par rapport à son PARENT ; posé dans l'écran de conversation, son
          parent commençait SOUS la barre de retour (128 points sur un
          iPhone 16, zone de l'encoche comprise), et le décalage écrit en dur
          (90) laissait la barre de saisie 38 points sous le clavier. Ici, le
          parent est `s.app`, qui commence en haut de la fenêtre, et la barre
          de retour est une SŒUR : le calcul est juste par construction, sans
          aucun nombre à régler — c'est ce qui rend `AuthScreen` juste.
          `enabled` le limite à la conversation : les autres écrans font
          remonter leur CONTENU (`CLAVIER`, `src/lib/clavier.js`), et les
          deux mécanismes ensemble compteraient le clavier deux fois.
          LA CLÉ LE FAIT RENAÎTRE à chaque entrée et sortie d'une
          conversation (relecture du 29/10/2026) : désactivé, le composant
          continue de suivre le clavier sans se redessiner, et rattrape d'un
          coup en se réactivant — arriver dans une conversation avec le
          clavier d'un AUTRE champ encore ouvert faisait sauter la page, et
          en revenir clavier ouvert laissait une image avec l'ancienne
          marge. Neuf, il part de zéro, comme celui que la conversation
          portait elle-même. */}
      <KeyboardAvoidingView
        key={screen === 'messages' && activeConv ? `conversation-${activeConvId}` : 'corps'}
        style={[s.body, videoMode && { backgroundColor: C.dark }]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        enabled={screen === 'messages' && !!activeConv}
      >
        {/* Elle est DANS le corps et pas flottante : on ne doit ni pouvoir
            la rater, ni la confondre avec un message passager. */}
        <BandeDemo visible={api.mode === 'demo'} />
        <BandeHorsLigne
          raison={echecChargement}
          enCours={loading}
          onReessayer={() => start(userType)}
        />

        <ConfirmBanner
          msg={banner && banner.texte}
          erreur={!!(banner && banner.erreur)}
          onClose={() => setBanner(null)}
        />

        {/* UNE TRANSITION, ET POURQUOI ELLE EST SI COURTE.
            On passait d'un écran à l'autre par un remplacement sec : rien
            ne reliait les deux, et l'application paraissait assemblée de
            morceaux. Un fondu très bref avec une montée de quelques
            pixels suffit à les relier — au-delà, on ATTEND l'écran, ce qui
            est exactement le défaut qu'on voulait corriger.

            `key={screen}` est ce qui déclenche l'animation : React remonte
            le bloc à chaque changement, comme il le faisait déjà. On
            n'ajoute donc aucun montage, seulement l'animation de celui qui
            avait déjà lieu.

            Et elle se tait pendant le DÉMARRAGE : `theme.js` l'interdit
            depuis le lot 1 — on anime ce qui est prêt, pas ce qui
            attend. */}
        <Animated.View
          key={screen}
          style={{ flex: 1 }}
          entering={(sansMouvement || demarrage) ? undefined : FadeInDown.duration(M.bref)}
        >
        {screen === 'home' && (
          <HomeScreen
            /* LES VUES (section 35). On passe la fonction d'API telle
               quelle : le compte à rebours, le regroupement en paquets et
               l'envoi vivent dans `src/lib/compteur-vues.js`, pour qu'un
               défilement ne redessine jamais cet écran-ci. En mode
               démonstration `api.enregistrerVues` est un `noop` — il n'y a
               pas de base, et un compteur qui monterait sans rien
               enregistrer serait le mensonge que la bande noire sert à
               éviter. */
            onVues={api.enregistrerVues}
            /* LE DICTIONNAIRE DES CHANTIERS, pas la liste : la carte n'a
               besoin que du sien, et elle le trouve par son identifiant. */
            chantiers={chantiers} onOuvrirChantier={ouvrirChantier}
            posts={feedFiltered} pros={pros}
            feedMode={feedMode} setFeedMode={changerFeedMode}
            videoCible={videoCible} onOuvrirVideo={ouvrirVideoEnGrand}
            onVoirDepuisVideo={(proId) => viewProfile(proId, 'filVideo')}
            feedTab={feedTab} setFeedTab={changerFeedTab}
            resumeFiltre={resumeFiltre(filtreFil)}
            onEffacerFiltre={() => appliquerFiltre(FILTRE_VIDE)}
            onOuvrirFiltre={() => setLoupeOuverte(true)}
            followingIds={followingIds} savedIds={savedIds}
            openCommentsId={openCommentsId} openContactId={openContactId}
            /* LE commentaire qu'une notification désigne (section 37) :
               il se repère à un trait orange, parce qu'ouvrir le panneau
               et laisser chercher, c'est ce que faisait l'application
               avant — et le propriétaire l'a dit : « ça me ramène sur le
               fil », alors qu'il voulait arriver SUR le commentaire. */
            commentaireCible={commentaireCible}
            bottomInset={videoMode ? navHeight : 0}
            rappel={canPublish && pros[myProId] ? (
              <RappelVerification
                pro={pros[myProId]}
                statut={pros[myProId].verificationStatut}
                note={pros[myProId].verificationNote}
                onAction={() => setScreen('profilEdit')}
              />
            ) : null}
            onLike={toggleLike} onFollow={toggleFollow} onView={viewProfile} onHide={hidePost}
            onSignaler={ouvrirSignalement}
            onChargerPlus={chargerPlusDeFil}
            onSupprimerCommentaire={supprimerCommentaire}
            onModifierCommentaire={modifierCommentaire}
            moiId={api.getUserId()}
            maFicheId={maFicheId}
            chargePage={chargePage}
            finDuFil={finDuFil}
            rafraichit={rafraichit}
            onRafraichir={rafraichirFil}
            onToggleComments={toggleComments} onAddComment={addComment}
            onVoirCommentateur={voirCommentateur}
            onSave={toggleSave} onToggleContact={toggleContact}
            onContact={handleContact} onShare={showBanner}
            onComment={(post) => setCommentsPostId(post.id)}
          />
        )}

        {screen === 'publication' && (
          <PublicationScreen
            /* SA propre copie, et pas une recherche dans le fil : la loupe
               ne doit pas pouvoir cacher la publication qu'une notification
               — ou « Mes publications » — désigne. On vient la lire, pas la
               filtrer. */
            post={publicationOuverte}
            pros={pros}
            chantiers={chantiers}
            onOuvrirChantier={ouvrirChantier}
            commentaireCible={commentaireCible}
            followingIds={followingIds}
            savedIds={savedIds}
            openContactId={openContactId}
            moiId={api.getUserId()}
            maFicheId={maFicheId}
            onLike={toggleLike}
            onFollow={toggleFollow}
            onView={viewProfile}
            onHide={hidePost}
            onOuvrirVideo={ouvrirVideoEnGrand}
            onSignaler={ouvrirSignalement}
            onAddComment={addComment}
            onVoirCommentateur={voirCommentateur}
            onSupprimerCommentaire={supprimerCommentaire}
            onModifierCommentaire={modifierCommentaire}
            onSave={toggleSave}
            onToggleContact={toggleContact}
            onContact={handleContact}
            onShare={showBanner}
          />
        )}

        {screen === 'decouvrir' && (
          <View style={{ flex: 1 }}>
            <View style={s.subTabs}>
              <PillToggle
                small
                value={decouvrirTab}
                /* LA PASTILLE ET LE GLISSEMENT APPELLENT LA MÊME FONCTION.
                   C'est la règle des voyants du 04/10, appliquée d'avance :
                   deux chemins qui mènent au même écran doivent faire
                   exactement le même travail. Sinon, glisser jusqu'à « Pour
                   moi » n'aurait ni rechargé les demandes ni éteint le
                   point — et personne ne l'aurait remarqué, puisque
                   l'écran, lui, s'affiche. */
                onChange={changerOngletDecouvrir}
                /* « Place des pros » ne porte jamais de point : rien n'y
                   est adressé à quelqu'un en particulier. Un voyant sur une
                   place publique voudrait dire « il s'est passé quelque
                   chose », ce qui est vrai en permanence et ne se termine
                   jamais. */
                options={ongletsDecouvrir}
              />
            </View>

            {/* LES TROIS PAGES CÔTE À CÔTE, qu'on fait défiler au doigt —
                demandé par le propriétaire le 04/10/2026 : « c'est plus
                simple de scroller je trouve ».

                Chaque page est une FONCTION, pas un élément : elle n'est
                APPELÉE que lorsque la page a été visitée au moins une
                fois. Écrire les trois écrans directement les monterait
                tous les trois au premier affichage de « Découvrir » —
                trois listes, trois en-têtes, trois barres de recherche —
                et c'est exactement le défaut qui bloquait l'iPhone
                plusieurs secondes au démarrage le 29/09. */}
            <PagesGlissantes
              pages={ongletsDecouvrir.map((o) => ({
                key: o.key,
                rendu: () => {
                  if (o.key === 'pourmoi') {
                    return (
                      <DemandesRecuesScreen
                        demandes={demandesRecues}
                        /* La demande qu'une notification désigne — elle
                           décide aussi de la PASTILLE ouverte, puisque
                           « a accepté votre demande » vit dans « En
                           cours » et pas dans « À traiter » (section 37). */
                        demandeCible={demandeCible}
                        onCibleConsommee={() => setDemandeCible(null)}
                        /* « Jamais lues » n'est pas « vides » : la page voisine,
                           montée au repos, affichait « Aucune demande » à
                           mi-glissement, sous une pastille qui annonçait des
                           nouveautés (relevé le 26/10/2026). */
                        chargement={demandesRecuesEtat === 'charge' || demandesRecuesEtat === 'jamais'}
                        /* L'échec était calculé et jamais transmis : l'écran
                           annonçait « aucune demande » quand il n'avait rien
                           pu lire. Corrigé le 04/10/2026. */
                        echec={demandesRecuesEtat === 'echec'}
                        /* Le carnet de clients (section 41) : le formulaire
                           s'ouvre PAR-DESSUS cette page, pré-rempli, et on
                           revient ici en le fermant. */
                        onAjouterClient={ajouterClientDepuisDemande}
                        /* « Faire un devis » sur une demande acceptée : la
                           MÊME porte que les autres (`ouvrirDevis`). */
                        onFaireDevis={canPublish ? faireDevisDepuisDemande : null}
                        onReessayer={() => chargerDemandesRecues()}
                        onRepondre={repondreDemandeRecue}
                        /* Les cartes où « Accepter » n'est plus possible
                           (OP020) : elles ne proposent plus que « Refuser ». */
                        fermees={demandesFermees}
                        onAppeler={appeler}
                        /* Un client est un PARTICULIER : sa fiche publique,
                           et le retour ramène ici (lot S-d). */
                        onVoirProfil={(id) => voirPersonne(id)}
                      />
                    );
                  }
                  if (o.key === 'artisans') {
                    return canPublish ? (
                      <PlaceProScreen
                        onRafraichir={rafraichirEcran} rafraichit={rafraichit}
                        annonces={annonces}
                        /* L'annonce qu'une notification désigne, et le
                           moyen de rendre la cible une fois consommée
                           (section 37). */
                        annonceCible={annonceCible}
                        onCibleConsommee={() => setAnnonceCible(null)}
                        moi={pros[myProId] || null}
                        onPublier={publierAnnonce}
                        onRepondre={repondreAnnonce}
                        /* Écrire à quelqu'un qui a répondu : le même chemin
                           que « Contacter », donc la même conversation s'il
                           y en a déjà une. */
                        onEcrire={(pro) => handleContact({ id: pro.id }, 'message')}
                        onFermer={fermerAnnonce}
                        onVoirProfil={viewProfile}
                        onErreur={showErreur}
                        onSignaler={ouvrirSignalement}
                      />
                    ) : (
                      <DecouvrirScreen
                        pros={pros}
                        askAiMatch={askAiMatch}
                        onEffacerIa={() => { setAiMatches(null); setAiMatchError(null); }}
                        aiMatches={aiMatches}
                        aiMatchLoading={aiMatchLoading}
                        aiMatchError={aiMatchError}
                        onView={viewProfile} onContact={handleContact}
                      />
                    );
                  }
                  return (
                    <DemandesScreen
                      onRafraichir={rafraichirEcran} rafraichit={rafraichit}
                      userType={userType}
                      mesMetiers={metiersDe(pros[myProId])}
                      demandes={demandes}
                      filtreMetier={demandeFiltre}
                      setFiltreMetier={setDemandeFiltre}
                      onPublier={publierDemande}
                      onRepondre={repondreDemande}
                      moi={userType === 'pro' ? (pros[myProId] || null) : monProfil}
                      mesReponses={mesReponsesDemandes}
                      vuesLe={demandesVuesLe}
                      monId={api.getUserId()}
                      onChangerStatut={changerStatutDemande}
                      onErreur={showErreur}
                      onSignaler={ouvrirSignalement}
                    />
                  );
                },
              }))}
              index={indexDecouvrir}
              onIndex={changerOngletDecouvrir}
            />
          </View>
        )}

        {screen === 'creer' && (
          <CreerScreen
            moi={pros[myProId] || null}
            createType={createType} setCreateType={setCreateType}
            createConseil={createConseil} setCreateConseil={setCreateConseil}
            mesChantiers={mesChantiersEnCours}
            createChantier={createChantier} setCreateChantier={setCreateChantier}
            onNouveauChantier={() => setFeuilleChantier(true)}
            createDestination={createDestination} setCreateDestination={setCreateDestination}
            medias={medias} setMedias={setMedias}
            musique={musique} setMusique={setMusique}
            envoi={envoi} erreur={erreurPublication}
            onErreur={showErreur}
            createMetier={createMetier} setCreateMetier={setCreateMetier}
            createVille={createVille} setCreateVille={setCreateVille}
            onPublish={publish}
          />
        )}

        {screen === 'messages' && !activeConv && (
          <MessagesScreen
            conversations={conversationsAffichees}
            onOpen={ouvrirConversation}
            onRafraichir={rafraichirEcran}
            rafraichit={rafraichit}
          />
        )}

        {screen === 'messages' && activeConv && (
          <ConversationScreen
            conversation={{ ...activeConv, messages: activeConv.messages || [] }}
            chargement={!Array.isArray(activeConv.messages)}
            onSend={sendMessage}
            onRenvoyer={renvoyerMessage}
            onSignaler={ouvrirSignalement}
            onErreur={showErreur}
            amorce={amorceMessage}
            onAmorceUtilisee={() => setAmorceMessage('')}
            interlocuteur={activeConv.proId && pros[activeConv.proId]
              ? pros[activeConv.proId].entreprise
              : (activeConv.contact ? activeConv.contact.titre : null)}
          />
        )}

        {screen === 'mesPublications' && (
          <MesPublicationsScreen
            posts={mesPubs.liste}
            etat={mesPubs.etat}
            echecDe={mesPubs.echecDe}
            fin={mesPubs.fin}
            total={nbMesPubs}
            refus={refusRemontee}
            enRemise={remiseEnCours}
            onPlus={() => chargerMesPublications({ suite: true })}
            onRecharger={() => chargerMesPublications()}
            onSupprimer={supprimerPublication}
            onModifier={modifierPublication}
            onRepublier={republierPublication}
            onPartager={partagerPublication}
            onOuvrir={ouvrirMaPublication}
          />
        )}

        {screen === 'gererPortfolio' && (
          <GererPortfolioScreen
            portfolio={(pros[myProId] && pros[myProId].portfolio) || []}
            onEnregistrer={enregistrerPortfolio}
            onAnnuler={() => setScreen('profil')}
          />
        )}

        {screen === 'profilEdit' && (
          <ProfilEditScreen
            userType={userType}
            profil={userType === 'pro' ? (pros[myProId] || {}) : monProfil}
            /* L'adresse du COMPTE, pour la proposer d'un appui — elle n'est
               pas dans `pros[]`, qui est public. */
            emailCompte={monProfil.email || ''}
            sos={mesSos}
            /* Lot T : le réglage d'urgence MONTRE mes tarifs et renvoie à
               « Mon entreprise » pour les changer ; il n'en écrit aucun. */
            tarifs={mesTarifs}
            aDesCoordonnees={!!(pros[myProId] && pros[myProId].latitude != null
              && pros[myProId].longitude != null)}
            onSave={enregistrerProfil}
            onEnvoyerDocuments={envoyerDocuments}
            onDemanderMetiers={demanderMetiers}
            demandeMetiers={demandeMetiers}
            onProposerSpecialite={proposerSpecialite}
            onErreur={showErreur}
            /* « Mon entreprise » : la rangée résume l'identité rattachée et
               ouvre la fenêtre plein écran — la même que depuis « Mon
               profil ». Une flèche : l'événement d'appui ne doit pas
               devenir une ancre. */
            identiteEntreprise={monEntreprise}
            entrepriseEtat={entrepriseEtat}
            /* L'ANCRE vient de l'écran (`'frais'`, `'affiche'`) ou n'est pas
               là ; `ouvrirMonEntreprise` ignore tout ce qui n'est pas une
               chaîne, donc jamais l'événement d'appui. */
            onOuvrirEntreprise={(section) => ouvrirMonEntreprise(section)}
          />
        )}

        {screen === 'passerPro' && userType === 'particulier' && (
          <PasserProScreen
            siretInitial={passerProSiret}
            demandeEnAttente={passerProEnAttente}
            onDevenirPro={devenirPro}
            onDemander={demanderComptePro}
            onErreur={showErreur}
          />
        )}

        {screen === 'sos' && (
          <SosScreen
            pros={pros}
            onEnvoyer={envoyerSos}
            onChercherArtisans={chercherArtisansUrgence}
            /* Sur la vraie base, la recherche a besoin d'une position : une
               adresse tapée sans choisir de suggestion est refusée sous le
               champ, AVANT de chercher. La démonstration n'en a pas besoin. */
            exigeCoordonnees={hasSupabase}
          />
        )}

        {screen === 'notifications' && (
          <NotificationsScreen
            onRafraichir={rafraichirEcran} rafraichit={rafraichit}
            notifications={notifications}
            onOuvrir={ouvrirNotification}
            onToutLire={toutMarquerLu}
          />
        )}

        {screen === 'profil' && (
          <ProfilOwnScreen
            mesChantiers={mesChantiers} onOuvrirChantier={ouvrirChantier}
            /* « Mes tarifs » : la même source que le réglage d'urgence et
               « Mon entreprise ». */
            tarifs={mesTarifs}
            userType={userType} pros={pros} myProId={myProId} monProfil={monProfil}
            followingIds={followingIds} savedIds={savedIds}
            demandesPartenariat={demandesPartenariat}
            partenariatsEnvoyes={partenariatsEnvoyes}
            partenariatsClos={partenariatsClos}
            partenariatsFermes={partenariatsFermes}
            onDemanderPartenariat={demanderPartenariat}
            onRepondrePartenariat={repondrePartenariat}
            onViewProfile={viewProfile}
            onEdit={() => { chargerPourLeProfil(); setScreen('profilEdit'); }}
            onMesPublications={ouvrirMesPublications}
            /* La carte de la demande de compte pro, lue EN BASE (section 45),
               et la ligne sous le nom d'un artisan. */
            entreprise={monEntreprise}
            entrepriseEtat={entrepriseEtat}
            demandePro={maDemandePro}
            demandeProEtat={demandeProEtat}
            onRechargerDemandePro={chargerMaDemandePro}
            onPasserPro={ouvrirPasserPro}
            onJoindreJustificatif={joindreJustificatif}
            onAnnulerDemandePro={annulerDemandePro}
            onEntrerEnPro={async () => {
              await api.alignerTypeDuCompte('pro');
              await start('pro');
              chargerMonEntreprise();
              setScreen('profil');
            }}
            onErreur={showErreur}
            /* Un particulier n'a pas de clients : la rangée n'existe pas
               pour lui (la règle du §3 appliquée à l'écran). */
            onClients={canPublish ? ouvrirCarnet : null}
            /* « Mes devis » : un particulier n'en écrit pas, la rangée
               n'existe pas pour lui. */
            onDevis={canPublish ? ouvrirMesDevis : null}
            /* « Ma base de postes » (lot P) : un particulier n'en a pas. */
            onMaBase={canPublish ? ouvrirMaBase : null}
            /* « Mon entreprise », sous « Mes clients » : un particulier n'a
               pas d'entreprise, la rangée n'existe pas pour lui. Une flèche,
               pour que l'événement d'appui ne devienne pas une ancre. */
            onEntreprise={canPublish ? () => ouvrirMonEntreprise() : null}
            onGererPortfolio={() => setScreen('gererPortfolio')}
            nbPublications={nbMesPubs}
            onConfidentialite={() => setScreen('confidentialite')}
            admin={admin}
            onAdmin={() => setScreen('admin')}
            /* Une flèche, et pas `deconnexion` tout court : un `Pressable`
               passe son ÉVÉNEMENT en premier argument, qui deviendrait le
               « message » affiché par l'instance suivante. */
            onLogout={() => deconnexion()}
          />
        )}

        {screen === 'confidentialite' && (
          <ConfidentialiteScreen
            onCharger={async () => ({
              blocages: await api.chargerBlocages(),
              signalements: await api.mesSignalements(),
            })}
            /* À PART, exprès : voir le commentaire de l'écran. Le journal de
               l'agent ne doit pas pouvoir emporter l'export RGPD ni la
               suppression de compte en tombant. */
            onChargerActionsIA={api.mesActionsIA}
            nomAgent={nomDeMonAgent}
            /* Absent pour un particulier : il n'a pas d'agent (§3), et la
               rangée ne s'affiche donc pas du tout. */
            onRenommerAgent={canPublish ? () => setRenommerAgent(true) : null}
            /* 2c-5a : l'écran de suppression dit à un artisan que ses devis
               partent avec son compte (cahier 2c-5 v2 §6.1). */
            artisan={canPublish}
            onDebloquer={debloquerEtRouvrir}
            onExporter={api.exporterMesDonnees}
            onSupprimer={supprimerMonCompte}
            onLire={(cle) => { setTexteLegal(cle); setScreen('legal'); }}
            onErreur={showErreur}
          />
        )}

        {screen === 'legal' && <LegalScreen texte={texteLegal} />}

        {screen === 'admin' && (
          <AdminScreen
            onRafraichirResume={chargerResumeAdmin}
            onErreur={showErreur}
            onEcrire={ecrireAuDemandeur}
          />
        )}

        {screen === 'clients' && (
          <ClientsScreen
            clients={clients}
            chargement={clientsEtat === 'chargement'}
            echec={clientsEtat === 'echec'}
            onRecharger={chargerClients}
            onOuvrir={(c) => ouvrirFicheClient(c)}
            onNouveau={() => ouvrirFicheClient(null)}
          />
        )}

        {screen === 'devis' && (
          <DevisScreen
            devis={devis}
            etat={devisEtat}
            lus={devisLus}
            tronque={devisTronque}
            enRetard={devisEnRetard}
            regime={monRegime}
            totaux={devisTotauxLus ? totauxAffiches(devisTotauxLus, devisComptesLus, devis) : null}
            zone={zoneMesDevis}
            onZone={(z) => { setZoneMesDevis(z); setCibleMesDevis(null); }}
            cible={cibleMesDevis}
            onCibleVue={() => setCibleMesDevis(null)}
            onRecharger={chargerDevis}
            onOuvrir={(d) => ouvrirUnDevis(d, 'devis')}
            onNouveau={() => ouvrirDevis({ valeurs: { source: 'manuelle' } }, 'devis')}
            onMaBase={ouvrirMaBase}
            onExemple={ouvrirExemple}
            onExempleVolet={ouvrirExempleDuVolet}
          />
        )}

        {__DEV__ && screen === 'apercuExemple' && !!seanceExemple && (
          <ApercuDevis
            key={`exemple-${cleExemple}`}
            seance={seanceExemple}
            onRevenir={() => setScreen('devis')}
            onChoisirPresentation={changerPresentationExemple}
          />
        )}

        {__DEV__ && screen === 'voletExemple' && <EcranDesExemplesDuVolet onRevenir={() => setScreen('devis')} />}

        {screen === 'devisValide' && !!devisValideOuvert && (
          <FicheDevisValide
            /* 2c-5b : on passe désormais d'une fiche à une AUTRE (« Ouvrir la
               nouvelle version » d'un devis déjà validé) sans changer
               d'écran. Sans clé, l'état de l'ancienne — un échec, « à
               ranger », le mode de la réponse, un document ouvert — resterait
               sur la nouvelle. */
            key={`fiche-${devisValideOuvert.id}`}
            devis={devisValideOuvert}
            onSupprime={devisValideSupprime}
            onRevenir={revenirDuDevis}
            aRanger={devisARanger}
            onDocumentRange={documentRange}
            reponseDuClient={reponseFiche && devisValideOuvert && String(reponseFiche.id) === String(devisValideOuvert.id) ? reponseFiche : null}
            onEcrireLaReponse={ecrireLaReponse}
            onFaireUneVersion={faireUneNouvelleVersion}
            onOuvrirLaVersion={(v) => ouvrirUnDevis(v, origineDevis)}
            onNouveauDevis={() => ouvrirDevis({ valeurs: { source: 'manuelle' } }, origineDevis)}
          />
        )}

        {screen === 'postes' && (
          <PostesScreen
            postes={postes}
            etat={postesEtat}
            lus={postesLus}
            incomplete={postesIncomplete}
            total={postesTotal}
            enRetard={postesEnRetard}
            regime={monRegime}
            regimeDeclareLe={regimeDeclareLe}
            onRecharger={chargerPostes}
            onRanger={rangerPoste}
            onRelire={chargerPostes}
          />
        )}

        {screen === 'devisSaisie' && !!devisOuvert && (
          <SaisieDevisScreen
            key={`devis-${cleDevis}`}
            ouverture={devisOuvert}
            regime={monRegime}
            tarifs={mesTarifs}
            /* 2b-4 : les assurances, pour l'avis de l'attestation qui arrive
               à sa fin — `undefined` tant qu'elles ne sont pas lues. */
            assurances={mesAssurances}
            /* 2b-5 : les lieux de dépôt des déchets, pour la carte « Déchets » —
               `undefined` tant qu'ils ne sont pas lus, `null` s'ils n'ont pas
               pu l'être ; jamais un `[]` inventé. */
            lieux={mesLieux}
            /* 2b-6 : les signes de qualité (label RGE) et les sous-traitants,
               pour la carte « Énergie et label RGE » — les trois règles des
               lieux : `undefined` (pas lus), `null` (non lus), une liste. */
            labels={mesLabels}
            sousTraitants={mesSousTraitants}
            clients={clients}
            clientsEtat={clientsEtat}
            onGarde={inscrireGarde}
            onRelireRegime={() => lireRegime()}
            onMonEntreprise={(section) => ouvrirMonEntreprise(section)}
            /* Lot 2b-1 : « Mon entreprise » vient de se fermer — la saisie
               relit ce qu'il manque pour remettre le devis. */
            retourEntreprise={retourEntreprise}
            onChargerClients={chargerClients}
            onNouveauClient={(depuis, apres) => ouvrirFicheClient(null, depuis, apres)}
            onCarte={setTitreCarteDevis}
            onRanger={rangerDevisDeLaSaisie}
            onSupprime={devisSupprime}
            /* 2c-3b-4a : le devis ouvert est validé (lu tel, ou OP003) — la
               saisie se ferme, sa fiche s'ouvre, SANS la garde. */
            onDevisValide={devisDevenuValide}
            /* 2c-3b-4b : la passation d'une chaîne « Valider et numéroter »,
               et les devis « à ranger » de « Mes devis » lu (la purge les
               garde). */
            onDevisNumerote={devisNumerote}
            aRanger={devisARanger}
            onErreur={showErreur}
            /* La base de postes (lot P) : lue et rangée ICI, jamais par la
               saisie elle-même — et aucune de ces fonctions ne change
               d'écran. */
            postes={postes}
            postesEtat={postesEtat}
            regimeDeclareLe={regimeDeclareLe}
            onChargerPostes={chargerPostes}
            onRangerPoste={rangerPoste}
          />
        )}

        {screen === 'chantier' && chantierOuvert && (
          <ChantierScreen
            chantier={chantierOuvert}
            publications={publicationsChantier}
            chargement={!chantierCharge}
            pro={pros[chantierOuvert.proId] || null}
            /* `userType` d'abord : chez un particulier, `myProId` désigne le
               PREMIER artisan chargé — il voyait « Terminer » et « Demander
               le récit » sur le chantier de cet artisan (relevé le 26/10). La
               base refusait l'écriture ; l'écran ne doit pas la proposer. */
            estLeMien={userType === 'pro' && String(chantierOuvert.proId) === String(myProId)}
            onRetour={() => setScreen(
              userType === 'pro' && String(chantierOuvert.proId) === String(myProId)
                ? 'profil' : 'profilPro')}
            onBasculerStatut={basculerStatutChantier}
            nomAgent={nomDeMonAgent}
            onEcrireRecit={ecrireRecitChantier}
            onEnregistrerRecit={enregistrerRecitChantier}
            onErreur={showErreur}
            /* Toucher une étape ouvre la publication dans le fil vidéo si
               c'en est une ; sinon on reste dans l'histoire. Un appui qui
               ne fait rien serait pire que pas d'appui du tout. */
            onOuvrirPublication={(p) => {
              if (!FORMATS_VIDEO.has(p.format)) return;
              ouvrirVideoEnGrand(p);
            }}
          />
        )}

        {screen === 'profilPublic' && (
          <ProfilPublicScreen
            profil={profilPublic}
            chargement={profilPublicCharge}
            echec={profilPublicEchec}
            onReessayer={relireProfilPublic}
            onRelireDemandes={relireDemandesDuProfil}
            jeSuisPro={canPublish}
            monId={api.getUserId()}
            onContacter={contacterParticulier}
            onSignaler={ouvrirSignalement}
          />
        )}

        {screen === 'profilPro' && viewedProId && pros[viewedProId] && (
          <ProfilProScreen
            pro={pros[viewedProId]} pros={pros}
            /* La fiche s'ouvre AVANT d'être complète : la version légère,
               celle des listes, n'a ni avis ni réalisations. Sans ce
               drapeau, l'écran affichait « Aucun avis — soyez le premier »
               sur un artisan qui en a trente. */
            charge={!!pros[viewedProId].portfolioCharge}
            /* Le geste inverse de celui qui a amené ici. `setFeedMode` est
               une ceinture : on n'arrive de 'filVideo' qu'en mode vidéo,
               mais si quelque chose l'avait changé entre-temps, revenir
               au fil CLASSIQUE serait la pire des réponses. */
            onRetourFilVideo={origineProfil === 'filVideo' ? () => {
              setFeedMode('video');
              setScreen('home');
              setOrigineProfil(null);
            } : null}
            chantiers={Object.values(chantiers)
              .filter((c) => String(c.proId) === String(viewedProId))}
            onOuvrirChantier={ouvrirChantier}
            /* SES TARIFS AFFICHÉS, pour un PARTICULIER seulement (réponse du
               19/10/2026). La garde est ICI aussi, et pas seulement à la
               lecture : un particulier qui devient pro dans la session
               (`devenirPro` relance `start('pro')` sans remonter ce
               composant) ne garde pas à l'écran ce qu'il a lu en
               particulier. */
            tarifs={userType === 'particulier' ? tarifsAffiches[viewedProId] : null}
            following={followingIds.has(viewedProId)}
            onFollow={toggleFollow} onContact={handleContact}
            onViewProfile={viewProfile} onSubmitReview={submitReview}
            onRetirerAvis={retirerMonAvis}
            onSignaler={ouvrirSignalement}
            mienne={!!maFicheId && String(viewedProId) === maFicheId}
          />
        )}
        </Animated.View>
      </KeyboardAvoidingView>

      <BottomNav
        /* Sa propre fiche allume « Profil » ; celle d'un autre, rien —
           comme toute page de détail. `maFicheId`, et pas `myProId` : chez
           un particulier, `myProId` désigne le PREMIER artisan chargé, et
           `maFiche()` le sait (la même règle que les boutons de la fiche). */
        screen={screen === 'profilPro' && !!maFicheId
          && String(viewedProId) === maFicheId ? 'profil' : screen}
        dark={videoMode}
        canPublish={canPublish}
        avatarUrl={monAvatar}
        avatarSeed={myProId || 'moi'}
        /* Sans photo, la barre du bas montrait un rond beige vide. Deux
           lettres suffisent à ce qu'on s'y reconnaisse. */
        avatarNom={(myProId && pros[myProId] && pros[myProId].entreprise) || monProfil.nom}
        dots={{
          /* Le OU des deux voyants d'onglet, et rien d'autre : voir le
             bloc « LES DEUX VOYANTS DE DÉCOUVRIR ». */
          decouvrir: voyantDecouvrir,
          messages: messagesNonLus > 0,
        }}
        onLayout={(e) => setNavHeight(e.nativeEvent.layout.height)}
        onNavigate={async (key) => {
          /* La saisie d'un devis ne se démonte pas sans sa garde. */
          if (!(await quitterSaisieDevis())) return;
          setScreen(key);
          setActiveConvId(null);
          /* Une seule fois par session : le droit d'administrer ne change
             pas pendant qu'on se promène dans l'application. */
          if (key === 'profil' && !adminDemande.current) {
            adminDemande.current = true;
            chargerResumeAdmin();
          }
          if (key === 'profil') chargerPourLeProfil();
        }}
      />

      {/* LA FEUILLE DE RECHERCHE DU FIL.
          Montée seulement quand elle est ouverte : `FeuilleBas` est un
          `Modal`, et un `Modal` fermé reste un nœud de plus dans l'arbre —
          avec, ici, un sélecteur de métiers de 92 lignes derrière lui. */}
      {loupeOuverte && (
        <FeuilleRecherche
          filtre={filtreFil}
          /* Mes coordonnées viennent de MA fiche pro quand j'en ai une,
             de mon compte sinon. Un particulier n'a pas de fiche, et c'est
             précisément lui qui cherche « autour de moi ». */
          moi={(userType === 'pro' && pros[myProId]) ? pros[myProId] : monProfil}
          onValider={appliquerFiltre}
          onFermer={() => setLoupeOuverte(false)}
        />
      )}

      {/* LA FENÊTRE QUI PROPOSE DE NOMMER L'AGENT (section 40).
          Montée seulement quand elle est ouverte, comme la loupe : un
          `Modal` fermé reste un nœud de plus dans l'arbre.

          Deux portes, un seul composant : la PROPOSITION, qui se compte et
          se tait au bout de trois refus, et le RENOMMAGE, qui vient des
          réglages et n'a rien à refuser. Deux composants se seraient
          désalignés le jour où l'on change la validation du nom. */}
      {(proposerLeNomAgent || renommerAgent) && (
        <FenetreAgent
          visible
          nomActuel={renommerAgent ? (maFichePro ? maFichePro.agentNom : null) : null}
          vientDeTravailler={agentATravaille}
          onNommer={nommerMonAgent}
          onPlusTard={plusTardPourLAgent}
          onFermer={() => setRenommerAgent(false)}
        />
      )}

      {/* LE FORMULAIRE EST ICI, et pas dans l'écran du carnet : il doit
          pouvoir s'ouvrir depuis une demande reçue sans changer d'écran.
          C'est une fenêtre plein écran, donc on la referme et on est
          toujours là où on était. */}
      {!!ficheClient && (
        <FicheClient
          key={`fiche-client-${cleFiche}`}
          ouvert
          fiche={ficheClient.fiche}
          depuis={ficheClient.depuis}
          tousLesClients={clients}
          onFermer={() => { apresFicheClient.current = null; setFicheClient(null); }}
          onEnregistrer={enregistrerFicheClient}
          onArchiver={archiverFicheClient}
          onSupprimer={supprimerFicheClient}
          /* L'autre fiche HÉRITE de la saisie (`apres`) : ouverte depuis
             elle, elle n'offre ni « Ses devis » ni « Faire un devis ». */
          onOuvrirAutre={ouvrirAutreFiche}
          /* « Ses devis » et « Faire un devis » (lot 1) — jamais depuis la
             saisie d'un devis : la quitter ne se fait que par sa garde. */
          lireSesDevis={canPublish && !ficheClient.depuisLaSaisie ? api.devisDuClient : null}
          onOuvrirDevis={canPublish && !ficheClient.depuisLaSaisie ? ouvrirDevisDepuisFiche : null}
          onFaireDevis={canPublish && !ficheClient.depuisLaSaisie ? faireDevisDepuisFiche : null}
          onChoisirPourLeDevis={ficheClient.depuisLaSaisie && !!ficheClient.fiche ? choisirFichePourLeDevis : null}
          pourquoi={ficheClient.pourquoi || null}
        />
      )}

      {/* « MON ENTREPRISE » EST ICI, à la racine, et pas dans un écran : ses
          deux portes (« Mon profil », « Modifier mon profil ») ouvrent la
          MÊME fenêtre. Réservée aux professionnels : un particulier n'a ni
          entreprise ni devis. */}
      {entrepriseOuverte && canPublish && (
        <MonEntreprise
          key={`mon-entreprise-${ouvertureEntreprise.cle}`}
          sectionInitiale={ouvertureEntreprise.section}
          onFermer={() => {
            setEntrepriseOuverte(false);
            setRetourEntreprise((n) => n + 1);
            /* 2b-4 (critique ÉCRAN-19) : c'est dans « Mon entreprise » que
               l'artisan change la date de fin de son attestation décennale —
               les assurances se RELISENT à la fermeture, avec le régime, par
               la même lecture. Discrète quand le régime est déjà connu, comme
               les trois autres appels. Depuis 2b-5, les LIEUX DE DÉPÔT des
               déchets reviennent par cette même lecture : c'est ici qu'un
               lieu ajouté ou retiré atteint la carte « Déchets » d'un devis.
               Depuis 2b-6, les SIGNES DE QUALITÉ et les SOUS-TRAITANTS aussi :
               la carte « Énergie et label RGE » les retrouve à la fermeture. */
            lireRegime({ discret: typeof monRegime === 'string' });
          }}
          entreprise={monEntreprise}
          entrepriseRetiree={entrepriseRetiree}
          badge={!!(pros[myProId] && pros[myProId].verifie)}
          entrepriseEtat={entrepriseEtat}
          onChargerEntreprise={chargerMonEntreprise}
          onRattacherSiret={rattacherMonSiret}
          proId={myProId}
          metiers={(pros[myProId] && pros[myProId].metiers) || []}
          telephoneFiche={(pros[myProId] && pros[myProId].telephone) || ''}
          emailFiche={(pros[myProId] && pros[myProId].emailPro) || ''}
          /* L'adresse du COMPTE, proposée d'un appui et MONTRÉE avant d'être
             posée : elle ne va que sur les devis, jamais sur la fiche. */
          emailCompte={monProfil.email || ''}
          attestationBadge={(pros[myProId] && pros[myProId].assurancePath) || null}
          /* Lot T : ce que dit le réglage d'urgence, pour le bloc « Vos
             tarifs » — la phrase d'`etatReglageSos`, jamais réécrite. Et
             chaque lecture ou enregistrement de mes tarifs remonte ici :
             le réglage qui disait « vos tarifs n'ont pas pu être lus » se
             corrige dès que « Mon entreprise » les a lus. */
          etatSos={etatSosDeMaFiche}
          onTarifs={recevoirMesTarifs}
          /* Lot 1 du devis : la fiche lue ou enregistrée remonte, et avec
             elle le régime de TVA de la saisie — sans recharger. */
          surEmetteur={recevoirEmetteur}
        />
      )}

      {feuilleChantier && (
        <NouveauChantier
          villeParDefaut={createVille || (pros[myProId] ? pros[myProId].ville : '')}
          onFermer={() => setFeuilleChantier(false)}
          onCreer={creerChantier}
        />
      )}

      <Signaler
        ouvert={!!aSignaler}
        cibleType={aSignaler ? aSignaler.cibleType : 'publication'}
        cibleId={aSignaler ? aSignaler.cibleId : null}
        auteurId={aSignaler ? aSignaler.auteurId : null}
        auteurNom={aSignaler ? aSignaler.auteurNom : null}
        extrait={aSignaler ? aSignaler.extrait : null}
        onFermer={() => setASignaler(null)}
        onSignaler={api.signaler}
        onBloquer={bloquerPersonne}
      />

      <QuoteModal
        quote={quote}
        moi={userType === 'pro' && pros[myProId]
          ? { nom: pros[myProId].entreprise, ville: pros[myProId].ville, telephone: monProfil.telephone }
          : monProfil}
        onClose={() => setQuote({ open: false, pro: null, mode: 'devis' })}
        onSubmit={submitQuote}
      />

      <CommentsSheet
        visible={!!commentsPost}
        post={commentsPost}
        pros={pros}
        onClose={() => setCommentsPostId(null)}
        onAddComment={addComment}
        onVoirCommentateur={voirCommentateur}
        onSignaler={ouvrirSignalement}
        onSupprimerCommentaire={supprimerCommentaire}
        onModifierCommentaire={modifierCommentaire}
        moiId={api.getUserId()}
      />
    </View>
  );
}

const s = StyleSheet.create({
  app: { flex: 1, backgroundColor: C.bg },
  demarrage: { flex: 1, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' },
  subTabs: {
    paddingVertical: 10, paddingHorizontal: 14,
    backgroundColor: C.surface, borderBottomWidth: 1, borderBottomColor: C.line,
  },
  body: { flex: 1, backgroundColor: C.bg },
  chargementPleinEcran: {
    ...StyleSheet.absoluteFill,
    backgroundColor: C.bg,
    zIndex: 30,
  },
  legalPleinEcran: {
    ...StyleSheet.absoluteFill,
    backgroundColor: C.bg,
    zIndex: 40,
  },
});
