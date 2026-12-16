/**
 * « MON ENTREPRISE » — l'identité de l'entreprise ET ce qui rend un devis
 * légal (lot 0a du module devis, section 46 de `schema.sql`).
 *
 * UNE SEULE « MON ENTREPRISE », DEUX PORTES, LE MÊME TRAVAIL
 * ----------------------------------------------------------
 * Elle s'ouvre depuis « Mon profil » (une rangée sous « Mes clients ») et
 * depuis « Modifier mon profil » (la rangée qui résume l'entreprise). Les
 * deux appellent `ouvrirMonEntreprise()` dans `OpusApp`, qui la monte UNE
 * fois, à la racine, avec une `key` qui change à chaque ouverture : elle
 * repart toujours de ce qui est en base. Jamais deux écrans du même nom
 * (plan 10.1) — l'ancienne feuille `FeuilleEntreprise.js` a disparu.
 *
 * PLEIN ÉCRAN, ET PAS UNE FEUILLE DU BAS
 * --------------------------------------
 * Une vingtaine de champs ne tiennent pas dans une feuille collée au bas de
 * l'écran : le clavier de l'iPhone la recouvre, champ ET croix — le « je
 * suis bloqué » du 04/10. Ici la croix est EN HAUT, dans une boîte de 44
 * points (pas un `hitSlop`, que le navigateur ignore), et le conteneur qui
 * défile porte `{...CLAVIER}` : c'est son CONTENU qui remonte au-dessus du
 * clavier. Aucun `KeyboardAvoidingView` par-dessus — la hauteur du clavier
 * serait comptée deux fois.
 *
 * HUIT MODES DANS LA MÊME FENÊTRE, jamais deux fenêtres empilées (deux
 * `Modal` l'une sur l'autre laissent sur iPhone un voile invisible qui
 * avale les touches) :
 *   - `lecture`      : prêt à émettre ? l'entreprise, l'aperçu de l'en-tête,
 *                      la présentation de vos devis et votre logo, vos
 *                      tarifs, vos lieux de dépôt des déchets, vos signes
 *                      de qualité, vos sous-traitants ;
 *   - `edition`      : les informations de devis (`FicheEmetteur`) ;
 *   - `assurance`    : une assurance (`FicheAssurance`) ;
 *   - `lieu`         : un lieu de dépôt des déchets (`FicheLieuDepot`, étape
 *                      2b-5) — sur le modèle exact d'une assurance ;
 *   - `label`        : un signe de qualité, label RGE (`FicheLabel`, étape
 *                      2b-6) — le modèle d'une assurance, certificat joint ;
 *   - `sousTraitant` : un sous-traitant (`FicheSousTraitant`, étape 2b-6) —
 *                      le modèle d'un lieu de dépôt, justificatif joint ;
 *   - `presentation` : la présentation de vos devis et votre logo
 *                      (`FichePresentation`, M2) — les DEUX colonnes que le
 *                      grand formulaire n'envoie jamais ; il s'ouvre depuis
 *                      sa carte et y revient ;
 *   - `mediateur`    : la liste officielle — une `FlatList` qui REMPLACE le
 *                      `ScrollView`, parce qu'une liste virtualisée ne va pas
 *                      dans un `ScrollView` de même orientation.
 * Partir choisir un médiateur, une assurance, un lieu de dépôt, un signe de
 * qualité ou un sous-traitant démonte le formulaire : son état est gardé
 * dans un BROUILLON, et il revient avec ce qu'on avait tapé.
 *
 * LES MESSAGES VIVENT DANS LA FENÊTRE. Le bandeau d'`OpusApp` est SOUS
 * elle : un message posé là ne se verrait qu'une fois la fenêtre fermée.
 *
 * SES TARIFS (lot T, section 47) : « Mon entreprise » est la SEULE porte qui
 * les écrit. En lecture, un bloc « Vos tarifs » dit s'ils sont affichés, les
 * MONTRE tels que les particuliers les voient (ou les verraient), et dit ce
 * que devient le réglage d'urgence — la phrase d'`etatReglageSos`, reçue
 * d'`OpusApp`, jamais réécrite ici. Chaque lecture et chaque enregistrement
 * de la fiche remonte les tarifs à `OpusApp` (`onTarifs`) : le réglage
 * d'urgence et « Mes tarifs » lisent la même ligne.
 *
 * UN ÉCHEC DE LECTURE N'OUVRE JAMAIS UN FORMULAIRE VIDE : il ferait croire
 * que rien n'est enregistré, et un « Enregistrer » touché là effacerait ce
 * qui l'était. Le bouton est désactivé tant que la lecture n'a pas répondu,
 * et remplacé par une explication si elle a échoué.
 */
import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, Modal, ScrollView, FlatList, Pressable, StyleSheet, Linking,
} from 'react-native';
import {
  C, F, T, S, R, TOUCHE, APPUI, interligne,
} from '../theme';
import { BtnMain, BtnMini, BandeDemo } from './ui';
import { X } from './icons';
import { CLAVIER } from '../lib/clavier';
import * as api from '../lib/api';
import * as retour from '../lib/retour';
import { messageClair, messageDeContrainte } from '../lib/erreurs';
import {
  validerEmetteur, validerTarifs, avisEmetteur, chercherMediateur,
  TEXTES_DE_LA_PRESENTATION, textePresentation, messageApresPresentation, CE_QUE_GARDE_UN_DEVIS_VALIDE,
} from '../lib/emetteur';
import { dateFrancaise } from '../lib/entreprise';
import { messageTva } from '../lib/tva';
import { messageDOccupationTva } from '../lib/declaration-tva';
import { PRESENTATIONS_DE_L_ECRAN, nomDeLaPresentation } from '../lib/etapes-apercu';
import { effacerCopie } from '../lib/media';
import {
  QUI_VOIT_LES_TARIFS, QUI_VERRAIT_LES_TARIFS, TARIFS_NON_AFFICHES, lignesTarifs,
} from '../lib/tarifs';
import IdentiteEntreprise from './IdentiteEntreprise';
import TarifsPublics from './TarifsPublics';
import PretAEmettre from './PretAEmettre';
import ApercuEntete from './ApercuEntete';
import FicheEmetteur, {
  etatDepuis, memeEtat, SECTION_DU_CHAMP, LieuxDeDepotEnLecture, SignesDeQualiteEnLecture, SousTraitantsEnLecture,
} from './FicheEmetteur';
import FicheAssurance from './FicheAssurance';
import FicheLieuDepot from './FicheLieuDepot';
import FicheLabel from './FicheLabel';
import FicheSousTraitant from './FicheSousTraitant';
import FichePresentation, { CadreDuLogo } from './FichePresentation';
import {
  EnteteMediateurs, RangeeMediateur, PiedMediateurs, AucunMediateur,
} from './ListeMediateurs';

/* `lieux: null` : NON LUS, jamais `[]` (2b-5, cahier T12) — pendant la
   lecture, après un échec, ou quand la table n'existe pas encore. De même,
   depuis 2b-6 (T24), les signes de qualité et les sous-traitants. */
const FICHE_EN_LECTURE = {
  etat: 'charge', emetteur: null, assurances: [], tarifs: null, preuveTva: null, lieux: null,
  labels: null, sousTraitants: null,
};

/* LES TROIS LISTES DE « MON ENTREPRISE » QUE LA SAISIE D'UN DEVIS LIT, telles
   que la lecture vient de les rendre — chacune un tableau, ou `null` (la
   table absente : NON LUE, jamais `[]`). Elles remontent à `OpusApp` dans UN
   OBJET (`surEmetteur`, cahier 2b-6 §3.7 bis) : une liste d'arguments qui
   s'allonge à chaque étape finit par se décaler, et une liste oubliée
   resterait l'ANCIENNE dans la carte du devis — « aucun de vos signes de
   qualité ne porte ces travaux » d'un label qu'on vient de ranger. */
const listesLues = (d) => ({
  lieux: Array.isArray(d.lieux) ? d.lieux : null,
  labels: Array.isArray(d.labels) ? d.labels : null,
  sousTraitants: Array.isArray(d.sousTraitants) ? d.sousTraitants : null,
});

/* LA LISTE APRÈS UNE ÉCRITURE RÉUSSIE (relecture ÉCRAN-1 de 2b-6,
   24/11/2026) : la ligne que la BASE vient de rendre remplace la sienne, ou
   s'ajoute ; une ligne retirée part. La MÊME règle fait la liste de cette
   fenêtre (`setDonnees`) et celle qui REMONTE à la saisie d'un devis
   (`surEmetteur`). Sans la remontée, la carte « Énergie et label RGE » (et
   « Déchets ») montrait l'ANCIENNE liste pendant toute la relecture qui
   suit la fermeture : « Aucun de vos signes de qualité ne porte ces
   travaux », et la case « Je ne détiens pas… », sous un travail qu'un signe
   venait de couvrir — un appui sur la case, dans cette fenêtre, écrivait
   une déclaration fausse (mesuré ; jusqu'à 8 s sur la vraie base). */
const avecLaLigne = (liste, pose, existant) => {
  const avant = Array.isArray(liste) ? liste : [];
  return existant ? avant.map((x) => (String(x.id) === String(pose.id) ? pose : x)) : [...avant, pose];
};
const sansLaLigne = (liste, id) => (Array.isArray(liste) ? liste : []).filter((x) => String(x.id) !== String(id));
const MANQUES_EN_LECTURE = { etat: 'charge', liste: [] };

/* LES DEUX LECTURES, hors du composant : elles ne posent leur résultat
   qu'APRÈS la réponse, jamais pendant le rendu ni au début d'un effet.
   `surTarifs` reçoit les tarifs lus : `OpusApp` garde ainsi `mesTarifs` à
   jour, et un réglage d'urgence qui disait « vos tarifs n'ont pas pu être
   lus » se corrige dès qu'ils l'ont été ici. */
async function lireFiche(poser, surTarifs = null, surEmetteur = null) {
  try {
    const d = await api.monEmetteur();
    poser({ etat: 'pret', ...d });
    if (surTarifs) surTarifs(d.tarifs || null);
    /* LOT 1 DU DEVIS : la fiche lue remonte aussi, pour le RÉGIME DE TVA de
       la saisie. Sans elle, l'artisan envoyé ici par le bandeau « régime non
       déclaré » y déclarait son régime… et retrouvait le bandeau. */
    /* …et les LIEUX DE DÉPÔT lus par la MÊME lecture (relecture ÉCRAN-3) :
       un tableau, ou `null` (la table absente) — jamais `undefined` ici. Et,
       depuis 2b-6, les SIGNES DE QUALITÉ et les SOUS-TRAITANTS, sur la même
       règle, dans le même objet (`listesLues`). */
    if (surEmetteur) surEmetteur(d.emetteur || null, listesLues(d));
    return d;
  } catch (e) {
    poser({ ...FICHE_EN_LECTURE, etat: 'echec' });
    return null;
  }
}

/* L'ADRESSE DE L'IMAGE DU LOGO, pour la carte « Présentation de vos devis »
   (M2, cahier §5.1) : une adresse signée d'une heure dans l'espace privé
   `logos` (en démonstration, l'adresse locale gardée à côté du chemin). Le
   résultat PORTE SON CHEMIN : la carte ne pose une adresse que si ce chemin
   est encore celui de la fiche (ECT-7, S102). Son échec n'atteint aucune
   autre section. */
async function lireAdresseDuLogo(chemin, poser) {
  try {
    const uri = await api.adresseDuLogo(chemin);
    poser({ chemin, uri: uri || null, echec: !uri, locale: false });
  } catch (e) {
    poser({ chemin, uri: null, echec: true, locale: false });
  }
}

async function lireManques(poser) {
  try {
    const liste = await api.emetteurIncomplet();
    poser({ etat: 'pret', liste });
    return liste;
  } catch (e) {
    poser({ etat: 'echec', liste: [] });
    return null;
  }
}

/* Les colonnes DÉCLARÉES d'une ligne de tarifs : sans aucune, et sans
   « Afficher », la ligne est vide — et une ligne vide ne s'écrit pas. */
const TARIFS_DECLARES = [
  'frais_deplacement_centimes', 'frais_deplacement_texte', 'taux_horaire_centimes',
  'majoration_pct', 'decompte_temps_texte', 'prix_devis_centimes',
];

/* Le champ d'un refus de la BASE sur `tarifs_pro`, d'après le nom de la
   contrainte : le message va sous le bon champ, et l'écran y défile. Un
   refus qui n'en nomme aucune (une règle, le réseau) ne vise aucun champ. */
const CHAMP_DE_LA_CONTRAINTE = {
  tarif_affiche_check: 'affiche',
  tarif_taux_horaire_check: 'taux_horaire_centimes',
  tarif_majoration_check: 'majoration_pct',
  tarif_devis_check: 'prix_devis_centimes',
  tarif_decompte_texte_check: 'decompte_temps_texte',
  tarif_frais_check: 'frais_deplacement_centimes',
  tarif_frais_texte_check: 'frais_deplacement_texte',
  tarif_frais_zero_check: 'frais_deplacement_texte',
};

/* Le séparateur de la liste des médiateurs, déclaré au niveau du MODULE :
   écrit en fonction fléchée, ce serait un type de composant neuf à chaque
   rendu, et React démonterait puis remonterait tous les séparateurs. Et
   l'espace va DANS la cellule — jamais un `gap` dans le conteneur d'une
   liste, où le fenêtrage tombe dans les trous (17/10). */
function SeparateurMediateurs() {
  return <View style={s.separateur} />;
}

const choses = (n) => (n > 1 ? `${n} choses` : `${n} chose`);

export default function MonEntreprise({
  sectionInitiale = null, onFermer,
  entreprise = null, entrepriseRetiree = null, badge = false, entrepriseEtat = 'jamais',
  onChargerEntreprise, onRattacherSiret,
  proId = null, metiers = [], telephoneFiche = '', emailFiche = '', emailCompte = '',
  attestationBadge = null,
  /* Lot T : ce que dit le réglage d'urgence (`etatReglageSos`, calculé par
     `OpusApp`), ou `null` s'il n'y a rien à en dire ; et la remontée des
     tarifs lus ou enregistrés. */
  etatSos = null, onTarifs = null,
  /* Lot 1 du devis : la fiche (et donc le régime de TVA) lue ou
     enregistrée, remontée à `OpusApp` — sur le modèle d'`onTarifs`. */
  surEmetteur = null,
}) {
  const [mode, setMode] = useState('lecture');
  const [donnees, setDonnees] = useState(FICHE_EN_LECTURE);
  const [manques, setManques] = useState(MANQUES_EN_LECTURE);
  const [brouillon, setBrouillon] = useState(null);
  const [cleFiche, setCleFiche] = useState(0);
  const [erreur, setErreur] = useState(null);
  const [message, setMessage] = useState(null);
  const [quitter, setQuitter] = useState(false);
  const [assurance, setAssurance] = useState(null);
  const [recherche, setRecherche] = useState('');
  const [occupe, setOccupe] = useState(false);
  /* Une assurance en cours d'envoi ou de retrait (son formulaire le dit
     par `onOccupe`) : pendant ce temps, fermer ne doit pas proposer de
     « quitter sans enregistrer » — l'écriture est déjà partie. */
  const [occupeAssurance, setOccupeAssurance] = useState(false);
  /* LE LIEU DE DÉPÔT ouvert dans le mode `lieu` (2b-5), et son envoi en
     cours — la même règle que pour une assurance : pendant un envoi ou un
     retrait, la croix attend et le dit. */
  const [lieu, setLieu] = useState(null);
  const [occupeLieu, setOccupeLieu] = useState(false);
  /* LE SIGNE DE QUALITÉ et LE SOUS-TRAITANT ouverts dans les modes `label` et
     `sousTraitant` (2b-6), et leurs envois en cours — la même règle : pendant
     un envoi (le certificat ou le justificatif d'abord, la ligne ensuite) ou
     un retrait, la croix attend et le dit. */
  const [label, setLabel] = useState(null);
  const [occupeLabel, setOccupeLabel] = useState(false);
  const [sousTraitant, setSousTraitant] = useState(null);
  const [occupeSousTraitant, setOccupeSousTraitant] = useState(false);
  /* « PRÉSENTATION DE VOS DEVIS » (M2) : un envoi du logo ou une écriture
     des deux colonnes en cours — la croix attend et le dit, comme pour une
     assurance. */
  const [occupePresentation, setOccupePresentation] = useState(false);
  /* L'IMAGE DU LOGO de la carte : `{ chemin, uri, echec, locale }`, ou
     `null` (pas encore lue). `locale` : l'image préparée qu'on vient
     d'enregistrer, montrée SANS réseau (cahier §5.1). */
  const [logoCarte, setLogoCarte] = useState(null);
  const [essaiLogo, setEssaiLogo] = useState(0);
  /* Le fichier local montré par la carte après un enregistrement : effacé du
     cache quand la fenêtre se ferme (cahier §4.2, étape 6) — jamais en
     démonstration, où cette adresse est le seul logo qui existe. */
  const logoLocal = useRef(null);
  /* Un contrôle de n° de TVA en vol (section 48) : VIES met souvent 10 à
     30 secondes. Fermer la fenêtre ne l'annulerait pas — la fonction Edge
     écrirait quand même la preuve —, et rouvrir montrait un écran qui
     disait le contraire de ce qui se passait, puis laissait partir un
     second contrôle (relecture du 20/10/2026). On attend, comme pour un
     enregistrement. */
  /* …et depuis 2b-2, CE QUI PART : `null`, `'controle'`, `'declaration'`
     ou `'retrait'` — le message d'attente le nomme (`messageDOccupationTva`,
     declaration-tva.js). Une déclaration ou un retrait en vol ne s'annule pas
     plus qu'un contrôle : la fonction Edge finirait d'écrire. */
  const [occupeTva, setOccupeTva] = useState(null);
  /* Un message « attendez » ne survit pas à ce qu'il fait attendre : resté
     affiché après la réponse de VIES, il disait « en cours » au-dessus d'un
     numéro déjà reconnu (capture du 20/10/2026). Il part au moment même où
     l'envoi se termine — dans le rappel, pas dans un effet. */
  const occuperTva = (quoi) => {
    setOccupeTva(quoi || null);
    if (!quoi) setMessage((m) => (m && m.ton === 'attente' ? null : m));
  };
  /* Le garde du RETRAIT, dans une référence : deux appuis arrivés dans la
     même image verraient encore tous les deux l'ancien état. */
  const retraitEnCours = useRef(false);
  /* …et celui du retrait d'un LIEU DE DÉPÔT (2b-5) : le même garde, à part
     — un retrait d'assurance en vol ne doit pas en bloquer un de lieu. */
  const retraitLieuEnCours = useRef(false);
  /* …et ceux d'un SIGNE DE QUALITÉ et d'un SOUS-TRAITANT (2b-6) : chacun le
     sien, pour la même raison. */
  const retraitLabelEnCours = useRef(false);
  const retraitSousTraitantEnCours = useRef(false);

  const fiche = useRef(null);
  const ficheAssurance = useRef(null);
  const ficheLieu = useRef(null);
  const ficheLabel = useRef(null);
  const ficheSousTraitant = useRef(null);
  const fichePresentation = useRef(null);
  const defile = useRef(null);
  /* Où se trouvent les sections, pour y défiler : l'identité (en lecture),
     le formulaire, et chacune de ses sections. */
  const positions = useRef({
    identite: null, fiche: null, sections: {}, presentation: null,
  });
  const cible = useRef(null);

  useEffect(() => {
    if (sectionInitiale === 'entreprise') cible.current = 'entreprise';
    (async () => {
      const d = await lireFiche(setDonnees, onTarifs, surEmetteur);
      if (d && sectionInitiale && sectionInitiale !== 'entreprise') {
        cible.current = sectionInitiale;
        setCleFiche((k) => k + 1);
        setMode('edition');
      }
    })();
    lireManques(setManques);
  }, [sectionInitiale, onTarifs, surEmetteur]);

  const reference = { emetteur: donnees.emetteur, tarifs: donnees.tarifs };
  const demo = api.mode === 'demo';

  /* LE LOGO DE LA CARTE (M2) : lu quand le CHEMIN de la fiche change — et
     pas quand la carte montre déjà l'image locale qu'on vient
     d'enregistrer. Une réponse arrivée pour un autre chemin est jetée. */
  const cheminDuLogo = donnees.etat === 'pret' && donnees.emetteur ? donnees.emetteur.logo_chemin || null : null;
  const logoDejaLocal = !!(logoCarte && logoCarte.locale && logoCarte.chemin === cheminDuLogo);
  useEffect(() => {
    if (!cheminDuLogo || logoDejaLocal) return undefined;
    let vivant = true;
    lireAdresseDuLogo(cheminDuLogo, (r) => {
      if (vivant && r.chemin === cheminDuLogo) setLogoCarte(r);
    });
    return () => { vivant = false; };
  }, [cheminDuLogo, logoDejaLocal, essaiLogo]);
  useEffect(() => () => {
    if (logoLocal.current && api.mode !== 'demo') effacerCopie(logoLocal.current);
  }, []);

  /* ------------------------------------------------------------------ */
  /*  Les messages, dans la fenêtre                                      */
  /* ------------------------------------------------------------------ */
  const afficher = (texte, ton = 'ok') => {
    setMessage({ texte, ton });
    retour.annoncer(texte);
  };

  /* ------------------------------------------------------------------ */
  /*  Défiler jusqu'à une section                                        */
  /* ------------------------------------------------------------------ */
  const tenterDefilement = () => {
    const c = cible.current;
    if (!c || !defile.current) return;
    const p = positions.current;
    let y = null;
    if (c === 'entreprise') y = p.identite;
    else if (c === 'presentation') y = p.presentation;
    else if (p.fiche != null && p.sections[c] != null) y = p.fiche + p.sections[c];
    if (y == null) return;
    defile.current.scrollTo({ y: Math.max(0, y - S.md), animated: true });
    cible.current = null;
  };

  const enHaut = () => { if (defile.current) defile.current.scrollTo({ y: 0, animated: false }); };

  /* ------------------------------------------------------------------ */
  /*  Les passages d'un mode à l'autre                                   */
  /* ------------------------------------------------------------------ */
  const entrerEnEdition = (section = null) => {
    if (donnees.etat !== 'pret') {
      afficher('Vos informations de devis n’ont pas pu être lues : réessayez avant de les compléter.',
        'erreur');
      return;
    }
    if (occupeTva) {
      afficher(messageDOccupationTva(occupeTva), 'attente');
      return;
    }
    setBrouillon(null);
    setErreur(null);
    setMessage(null);
    setQuitter(false);
    positions.current.sections = {};
    cible.current = section;
    setCleFiche((k) => k + 1);
    setMode('edition');
    if (!section) enHaut();
  };

  const completer = (motif) => {
    if (motif.section === 'entreprise') {
      cible.current = 'entreprise';
      tenterDefilement();
      return;
    }
    entrerEnEdition(motif.section);
  };

  /* Revenir au formulaire depuis une assurance ou la liste des médiateurs :
     il se remonte sur le BROUILLON, et défile jusqu'à la section d'où l'on
     était parti. */
  const revenirAuFormulaire = (section) => {
    setQuitter(false);
    positions.current.sections = {};
    cible.current = section;
    setCleFiche((k) => k + 1);
    setMode('edition');
  };

  const ouvrirAssurance = (a) => {
    setBrouillon(fiche.current ? fiche.current.instantane() : brouillon);
    setAssurance({ fiche: a || null });
    setErreur(null);
    setQuitter(false);
    setMode('assurance');
    enHaut();
  };

  /* UN LIEU DE DÉPÔT (2b-5) : le chemin d'une assurance, à l'identique —
     le formulaire de « Mon entreprise » part dans le BROUILLON, et revient
     sur la section des lieux. */
  const ouvrirLieu = (l) => {
    setBrouillon(fiche.current ? fiche.current.instantane() : brouillon);
    setLieu({ fiche: l || null });
    setErreur(null);
    setQuitter(false);
    setMode('lieu');
    enHaut();
  };

  /* UN SIGNE DE QUALITÉ et UN SOUS-TRAITANT (2b-6) : le chemin d'un lieu de
     dépôt, à l'identique — le formulaire de « Mon entreprise » part dans le
     BROUILLON, et revient sur SA section. */
  const ouvrirLabel = (g) => {
    setBrouillon(fiche.current ? fiche.current.instantane() : brouillon);
    setLabel({ fiche: g || null });
    setErreur(null);
    setQuitter(false);
    setMode('label');
    enHaut();
  };

  const ouvrirSousTraitant = (st) => {
    setBrouillon(fiche.current ? fiche.current.instantane() : brouillon);
    setSousTraitant({ fiche: st || null });
    setErreur(null);
    setQuitter(false);
    setMode('sousTraitant');
    enHaut();
  };

  /* « PRÉSENTATION DE VOS DEVIS » (M2) : le mode s'ouvre depuis sa carte,
     et y revient (« Annuler », un enregistrement réussi) — le retour défile
     jusqu'à la carte (la cible `presentation`). Ouvrir n'écrit rien. */
  const ouvrirPresentation = () => {
    if (donnees.etat !== 'pret') return;
    if (occupeTva) {
      afficher(messageDOccupationTva(occupeTva), 'attente');
      return;
    }
    setErreur(null);
    setMessage(null);
    setQuitter(false);
    setCleFiche((k) => k + 1);
    setMode('presentation');
    enHaut();
  };

  const revenirALaCarte = () => {
    setQuitter(false);
    cible.current = 'presentation';
    setMode('lecture');
  };

  const choisirMediateur = (instantane) => {
    setBrouillon(instantane);
    setRecherche('');
    setQuitter(false);
    setMode('mediateur');
  };

  const mediateurChoisi = (m) => {
    setBrouillon((b) => {
      const base = b || etatDepuis(reference);
      /* Le même médiateur garde l'adresse déjà recopiée ; un autre la
         vide : ce n'est plus la même adresse. La liste publiée ne la donne
         pas, et la contrainte refuse un médiateur à moitié écrit. */
      const meme = base.mediateur && base.mediateur.nom === m.nom;
      return {
        ...base,
        mediateur: { mode: 'liste', nom: m.nom, site: m.site },
        textes: {
          ...base.textes,
          mediateur_nom: m.nom,
          mediateur_site: m.site,
          mediateur_adresse: meme ? base.textes.mediateur_adresse : '',
        },
      };
    });
    revenirAuFormulaire('mediateur');
  };

  const mediateurLibre = () => {
    setBrouillon((b) => ({ ...(b || etatDepuis(reference)), mediateur: { mode: 'libre', nom: null, site: null } }));
    revenirAuFormulaire('mediateur');
  };

  /* ------------------------------------------------------------------ */
  /*  Fermer, et la bande « Quitter sans enregistrer »                   */
  /* ------------------------------------------------------------------ */
  const aDesChangements = () => {
    if (mode === 'edition') return !!(fiche.current && fiche.current.aDesChangements());
    if (mode === 'assurance' && ficheAssurance.current && ficheAssurance.current.aDesChangements()) return true;
    if (mode === 'lieu' && ficheLieu.current && ficheLieu.current.aDesChangements()) return true;
    if (mode === 'label' && ficheLabel.current && ficheLabel.current.aDesChangements()) return true;
    if (mode === 'sousTraitant' && ficheSousTraitant.current && ficheSousTraitant.current.aDesChangements()) return true;
    if (mode === 'presentation' && fichePresentation.current && fichePresentation.current.aDesChangements()) return true;
    if (mode === 'assurance' || mode === 'lieu' || mode === 'label' || mode === 'sousTraitant' || mode === 'mediateur') {
      return !!brouillon && !memeEtat(brouillon, etatDepuis(reference));
    }
    return false;
  };

  /* LA BANDE DIT VRAI, OU ELLE N'EST PAS LÀ — relecture du 18/10/2026.
     Elle restait affichée après un enregistrement réussi (« vos
     modifications ne sont pas enregistrées », juste au-dessus de
     « Enregistré »), et, touchée PENDANT l'envoi, la croix proposait
     « Quitter sans enregistrer » alors que l'écriture partie aboutissait
     quand même. Un renoncement qui n'en est pas un. Donc : chaque succès et
     chaque changement de mode la referme, et pendant un envoi on attend.
     LES TROIS SORTIES PASSENT ICI — la croix, le geste de retour d'Android,
     et « Quitter sans enregistrer » de la bande (relecture 5 de 2b-1,
     RELIRE4-A, 07/11/2026 : ce bouton appelait `onFermer` directement, et
     touché pendant un envoi il fermait quand même). */
  const fermer = () => {
    if (occupe || occupeAssurance || occupeLieu || occupeLabel || occupeSousTraitant || occupePresentation) {
      afficher('Enregistrement en cours : attendez qu’il se termine. L’interrompre ne '
        + 'l’annulerait pas.');
      return;
    }
    if (occupeTva) {
      afficher(messageDOccupationTva(occupeTva, { fermer: true }), 'attente');
      return;
    }
    if (!quitter && aDesChangements()) {
      setQuitter(true);
      retour.avertissement();
      retour.annoncer('Vos modifications ne sont pas enregistrées.');
      return;
    }
    onFermer();
  };

  /* ------------------------------------------------------------------ */
  /*  Enregistrer les informations de devis                              */
  /* ------------------------------------------------------------------ */
  const refuser = (champ, texte) => {
    setErreur({ champ, message: texte });
    retour.echec();
    retour.annoncer(texte);
    const section = SECTION_DU_CHAMP[champ];
    /* Le champ refusé est dans une section affichée : on y va. Sinon (une
       section que la forme de l'entreprise ne montre pas), le message ne
       peut vivre que dans la bande du haut — jamais nulle part. */
    if (section && positions.current.sections[section] != null) {
      cible.current = section;
      tenterDefilement();
    } else {
      afficher(texte, 'erreur');
    }
  };

  const phraseApres = (liste) => {
    const debut = demo
      ? 'Enregistré pour la démonstration : rien n’est écrit en base.'
      : 'Enregistré.';
    if (liste == null) return `${debut} Ce qui manque n’a pas pu être relu : réessayez.`;
    if (!liste.length) return `${debut} Vos informations d’entreprise sont complètes.`;
    return `${debut} Il manque encore ${choses(liste.length)}.`;
  };

  const enregistrer = async () => {
    if (occupe || !fiche.current) return;
    const lu = fiche.current.lirePourEnregistrer();
    if (!lu.ok) { refuser(lu.champ, lu.message); return; }
    /* LES MÊMES REFUS QUE LA BASE, AVANT L'ENVOI, avec les mêmes mots :
       `messageDeContrainte` est la table qui traduit aussi un refus de la
       vraie base. Le formulaire garde tout. */
    const v = validerEmetteur(lu.emetteur);
    if (!v.ok) { refuser(v.champ, messageDeContrainte(v.contrainte)); return; }
    const vt = validerTarifs(lu.tarifs);
    if (!vt.ok) { refuser(vt.champ, messageDeContrainte(vt.contrainte)); return; }

    setOccupe(true);
    setErreur(null);
    setMessage(null);
    try {
      /* UNE LIGNE DE TARIFS VIDE NE S'ÉCRIT PAS. Sans ligne, « non déclaré »
         se dit déjà ; deux `null` créés sans qu'on ait touché aux frais ne
         feraient qu'apparaître vides dans l'export de ses données (relevé
         sur la vraie base le 18/10). Une ligne qui EXISTE, elle, se met à
         jour même vers rien : c'est ainsi qu'on retire ses frais. */
      /* Lot T : vide = les SIX valeurs non déclarées ET « Afficher » éteint.
         Un 0 n'est pas un vide : c'est un interrupteur touché. */
      const tarifsVides = !lu.tarifs || (TARIFS_DECLARES
        .every((c) => lu.tarifs[c] == null || lu.tarifs[c] === '') && lu.tarifs.affiche !== true);
      const tarifs = tarifsVides && !donnees.tarifs ? undefined : lu.tarifs;
      const r = await api.enregistrerEmetteur({ emetteur: lu.emetteur, tarifs });
      setDonnees((d) => ({
        ...d, etat: 'pret', emetteur: r.emetteur || d.emetteur, tarifs: r.tarifs || d.tarifs,
      }));
      if (onTarifs) onTarifs(r.tarifs || donnees.tarifs || null);
      if (surEmetteur) surEmetteur(r.emetteur || donnees.emetteur || null);
      setBrouillon(null);
      setQuitter(false);
      setMode('lecture');
      enHaut();
      retour.reussite();
      const liste = await lireManques(setManques);
      afficher(phraseApres(liste));
    } catch (e) {
      retour.echec();
      if (e && e.etape === 'tarifs') {
        /* LA FICHE EST PARTIE, LES TARIFS NON — et l'écran le dit, au lieu
           de laisser croire que rien ne l'est. On relit, pour que le
           formulaire compare désormais à ce qui est vraiment en base. */
        lireFiche(setDonnees, onTarifs, surEmetteur);
        const texte = `Vos informations de devis sont enregistrées, mais pas vos tarifs. ${messageClair(e)}`;
        const nom = (String((e && e.message) || '').match(/"(tarif_[a-z_]+_check)"/) || [])[1];
        const champ = nom ? CHAMP_DE_LA_CONTRAINTE[nom] : null;
        setErreur(champ ? { champ, message: messageClair(e, 'Vos tarifs') } : null);
        afficher(texte, 'erreur');
      } else {
        afficher(messageClair(e, 'Vos informations de devis'), 'erreur');
      }
    }
    setOccupe(false);
  };

  /* ------------------------------------------------------------------ */
  /*  Les assurances                                                     */
  /* ------------------------------------------------------------------ */
  /* L'ATTESTATION D'ABORD, LA LIGNE ENSUITE : une ligne qui pointerait un
     fichier pas encore arrivé serait un lien mort. */
  const enregistrerAssurance = async (valeurs, doc) => {
    let chemin = valeurs.attestation_chemin || null;
    if (doc) chemin = await api.envoyerAttestation(doc);
    const existante = assurance && assurance.fiche;
    const pose = await api.enregistrerAssurance(
      { ...valeurs, attestation_chemin: chemin }, existante ? existante.id : null,
    );
    setDonnees((d) => ({
      ...d,
      assurances: existante
        ? d.assurances.map((x) => (String(x.id) === String(pose.id) ? pose : x))
        : [...d.assurances, pose],
    }));
    retour.reussite();
    setQuitter(false);
    afficher(demo
      ? 'Assurance enregistrée pour la démonstration : rien n’est écrit en base.'
      : 'Assurance enregistrée.');
    lireManques(setManques);
    revenirAuFormulaire('assurances');
  };

  /* UN SEUL RETRAIT, même sous un double appui (relecture du 18/10/2026 :
     deux suppressions partaient, deux vibrations, deux messages). Et la
     phrase ne parle d'une attestation conservée que s'il y en avait une. */
  const retirerAssurance = async (a) => {
    if (retraitEnCours.current) return;
    retraitEnCours.current = true;
    try {
      await api.retirerAssurance(a.id);
      setDonnees((d) => ({ ...d, assurances: d.assurances.filter((x) => String(x.id) !== String(a.id)) }));
      retour.reussite();
      setQuitter(false);
      afficher(a.attestation_chemin
        ? 'Assurance retirée. Son attestation reste dans vos documents professionnels.'
        : 'Assurance retirée.');
      lireManques(setManques);
      revenirAuFormulaire('assurances');
    } catch (e) {
      retour.echec();
      afficher(messageClair(e, 'Cette assurance n’a pas pu être retirée'), 'erreur');
    } finally {
      retraitEnCours.current = false;
    }
  };

  /* ------------------------------------------------------------------ */
  /*  Les lieux de dépôt des déchets (étape 2b-5)                         */
  /* ------------------------------------------------------------------ */
  /* LE MODÈLE DES ASSURANCES : la ligne part, la liste locale suit ce que la
     BASE a rendu (sa date de création, son identifiant), puis on revient à
     la section. « Ce qui manque » n'est pas relu : `emetteur_incomplet()`
     ne lit pas les lieux, qui se jugent devis par devis. Et aucun devis
     n'est récrit ici. La nouvelle liste REMONTE à la saisie d'un devis
     (`surEmetteur`, `avecLaLigne`, relecture ÉCRAN-1 de 2b-6), qui la
     relit aussi quand cette fenêtre se ferme (`OpusApp`, `lireRegime`). */
  const enregistrerLieu = async (valeurs) => {
    const existant = lieu && lieu.fiche;
    const pose = await api.enregistrerLieuDepot(valeurs, existant ? existant.id : null);
    const lieux = avecLaLigne(donnees.lieux, pose, existant);
    setDonnees((d) => ({ ...d, lieux: avecLaLigne(d.lieux, pose, existant) }));
    if (surEmetteur) surEmetteur(donnees.emetteur || null, { lieux });
    retour.reussite();
    setQuitter(false);
    afficher(demo
      ? 'Lieu de dépôt enregistré pour la démonstration : rien n’est écrit en base.'
      : 'Lieu de dépôt enregistré.');
    revenirAuFormulaire('lieux');
  };

  /* UN SEUL RETRAIT, même sous un double appui — la leçon des assurances
     (18/10/2026). Et la phrase dit ce qu'il coûte : un brouillon qui citait
     ce lieu garde son identifiant, que plus rien ne compte. */
  const retirerLieu = async (l) => {
    if (retraitLieuEnCours.current) return;
    retraitLieuEnCours.current = true;
    try {
      await api.retirerLieuDepot(l.id);
      const lieux = sansLaLigne(donnees.lieux, l.id);
      setDonnees((d) => ({ ...d, lieux: sansLaLigne(d.lieux, l.id) }));
      if (surEmetteur) surEmetteur(donnees.emetteur || null, { lieux });
      retour.reussite();
      setQuitter(false);
      afficher('Lieu de dépôt retiré. Les brouillons qui le citaient l’ont perdu.');
      revenirAuFormulaire('lieux');
    } catch (e) {
      retour.echec();
      afficher(messageClair(e, 'Ce lieu de dépôt n’a pas pu être retiré'), 'erreur');
    } finally {
      retraitLieuEnCours.current = false;
    }
  };

  /* ------------------------------------------------------------------ */
  /*  Les signes de qualité et les sous-traitants (étape 2b-6)            */
  /* ------------------------------------------------------------------ */
  /* LE MODÈLE DES ASSURANCES ET DES LIEUX : le FICHIER D'ABORD (certificat
     ou justificatif, dans l'espace privé `documents`), la LIGNE ENSUITE avec
     son chemin — une ligne qui pointerait un fichier pas encore arrivé
     serait un lien mort ; puis la liste locale suit ce que la BASE a rendu,
     et on revient à la section. « Ce qui manque » n'est pas relu :
     `emetteur_incomplet()` ne lit ni les labels ni les sous-traitants, qui
     se jugent devis par devis (rang 14). Aucun devis n'est récrit ici. La
     nouvelle liste REMONTE à la saisie d'un devis APRÈS chaque écriture
     réussie (`surEmetteur`, `avecLaLigne`, `sansLaLigne` : relecture
     ÉCRAN-1) — la relecture de la fermeture (`OpusApp`, `lireRegime`)
     GARDE les listes pendant qu'elle lit, et la carte « Énergie et label
     RGE » montrait sinon l'ANCIENNE. */
  const enregistrerLabel = async (valeurs, doc) => {
    let chemin = valeurs.justificatif_chemin || null;
    if (doc) chemin = await api.envoyerCertificat(doc);
    const existant = label && label.fiche;
    const pose = await api.enregistrerLabel({ ...valeurs, justificatif_chemin: chemin }, existant ? existant.id : null);
    const labels = avecLaLigne(donnees.labels, pose, existant);
    setDonnees((d) => ({ ...d, labels: avecLaLigne(d.labels, pose, existant) }));
    if (surEmetteur) surEmetteur(donnees.emetteur || null, { labels });
    retour.reussite();
    setQuitter(false);
    afficher(demo
      ? 'Signe de qualité enregistré pour la démonstration : rien n’est écrit en base.'
      : 'Signe de qualité enregistré.');
    revenirAuFormulaire('labels');
  };

  /* UN SEUL RETRAIT, même sous un double appui — la leçon des assurances
     (18/10/2026). Le certificat reste dans l'espace privé (aucun client ne
     retire un fichier de `documents`, lot S-a) : la phrase le dit s'il y en
     avait un. */
  const retirerLabel = async (g) => {
    if (retraitLabelEnCours.current) return;
    retraitLabelEnCours.current = true;
    try {
      await api.retirerLabel(g.id);
      const labels = sansLaLigne(donnees.labels, g.id);
      setDonnees((d) => ({ ...d, labels: sansLaLigne(d.labels, g.id) }));
      if (surEmetteur) surEmetteur(donnees.emetteur || null, { labels });
      retour.reussite();
      setQuitter(false);
      afficher(g.justificatif_chemin
        ? 'Signe de qualité retiré. Son certificat reste dans vos documents professionnels.'
        : 'Signe de qualité retiré.');
      revenirAuFormulaire('labels');
    } catch (e) {
      retour.echec();
      afficher(messageClair(e, 'Ce signe de qualité n’a pas pu être retiré'), 'erreur');
    } finally {
      retraitLabelEnCours.current = false;
    }
  };

  /* UN SOUS-TRAITANT : le justificatif n'est envoyé que sous « Oui » (le
     formulaire ne le passe pas autrement) — sous « Non », le déclencheur
     efface le label de la ligne, et un fichier envoyé pour rien serait un
     document d'un tiers orphelin de plus dans l'espace privé. */
  const enregistrerSousTraitant = async (valeurs, doc) => {
    let chemin = valeurs.label_justificatif_chemin || null;
    if (doc && valeurs.label_detient === true) chemin = await api.envoyerJustificatif(doc);
    const existant = sousTraitant && sousTraitant.fiche;
    const pose = await api.enregistrerSousTraitant(
      { ...valeurs, label_justificatif_chemin: chemin }, existant ? existant.id : null,
    );
    const sousTraitants = avecLaLigne(donnees.sousTraitants, pose, existant);
    setDonnees((d) => ({ ...d, sousTraitants: avecLaLigne(d.sousTraitants, pose, existant) }));
    if (surEmetteur) surEmetteur(donnees.emetteur || null, { sousTraitants });
    retour.reussite();
    setQuitter(false);
    afficher(demo
      ? 'Sous-traitant enregistré pour la démonstration : rien n’est écrit en base.'
      : 'Sous-traitant enregistré.');
    revenirAuFormulaire('sousTraitants');
  };

  /* UN SEUL RETRAIT, et la phrase dit ce qu'il coûte : un brouillon qui
     citait ce sous-traitant garde son identifiant, que plus rien ne compte. */
  const retirerSousTraitant = async (st) => {
    if (retraitSousTraitantEnCours.current) return;
    retraitSousTraitantEnCours.current = true;
    try {
      await api.retirerSousTraitant(st.id);
      const sousTraitants = sansLaLigne(donnees.sousTraitants, st.id);
      setDonnees((d) => ({ ...d, sousTraitants: sansLaLigne(d.sousTraitants, st.id) }));
      if (surEmetteur) surEmetteur(donnees.emetteur || null, { sousTraitants });
      retour.reussite();
      setQuitter(false);
      afficher('Sous-traitant retiré. Les brouillons qui le citaient l’ont perdu.');
      revenirAuFormulaire('sousTraitants');
    } catch (e) {
      retour.echec();
      afficher(messageClair(e, 'Ce sous-traitant n’a pas pu être retiré'), 'erreur');
    } finally {
      retraitSousTraitantEnCours.current = false;
    }
  };

  /* ------------------------------------------------------------------ */
  /*  La présentation de vos devis et le logo (M2, étape 4)              */
  /* ------------------------------------------------------------------ */
  /* LE FICHIER EST DÉJÀ PARTI quand cette fonction est appelée
     (`FichePresentation`, le fichier d'abord) : elle n'écrit que les
     COLONNES, et `api.enregistrerPresentation` rend la LIGNE ENTIÈRE —
     `surEmetteur` y relit le régime de TVA (ECT-6). Un échec remonte au
     mode, qui le dit (T28 si le fichier est parti) : ni `setDonnees`, ni
     `surEmetteur`. */
  const enregistrerPresentation = async (colonnes, image) => {
    const ligne = await api.enregistrerPresentation(colonnes);
    setDonnees((d) => ({ ...d, etat: 'pret', emetteur: ligne || d.emetteur }));
    if (surEmetteur) surEmetteur(ligne || donnees.emetteur || null);
    if (Object.prototype.hasOwnProperty.call(colonnes, 'logo_chemin')) {
      if (colonnes.logo_chemin && image && image.uri) {
        if (logoLocal.current && logoLocal.current !== image.uri && !demo) effacerCopie(logoLocal.current);
        logoLocal.current = image.uri;
        setLogoCarte({ chemin: colonnes.logo_chemin, uri: image.uri, echec: false, locale: true });
      } else {
        setLogoCarte(null);
      }
    }
    retour.reussite();
    setQuitter(false);
    const nom = colonnes.presentation_devis ? nomDeLaPresentation(colonnes.presentation_devis) || '' : '';
    afficher(messageApresPresentation({ colonnes, nom, demo }));
    revenirALaCarte();
  };

  const reessayerLogo = () => {
    setLogoCarte(null);
    setEssaiLogo((n) => n + 1);
  };

  /* L'image n'a pas pu s'afficher (son adresse a expiré, le réseau) : T6, et
     « Réessayer » relit l'adresse — seulement pour le chemin qu'elle montrait. */
  const imageDuLogoEnEchec = (chemin) => {
    setLogoCarte((l) => (l && l.chemin === chemin ? { ...l, uri: null, echec: true, locale: false } : l));
  };

  /* Ouvrir un certificat ou un justificatif : une adresse SIGNÉE de cinq
     minutes, comme une attestation (`lienAttestation` signe n'importe quel
     fichier de l'espace privé `documents`) ; rien en démonstration. */
  const voirPiece = async (chemin) => {
    try {
      const url = await api.lienAttestation(chemin);
      if (url) Linking.openURL(url);
      else afficher('Ce document ne peut pas s’ouvrir ici.', 'erreur');
    } catch (e) {
      afficher(messageClair(e, 'Ce document n’a pas pu s’ouvrir'), 'erreur');
    }
  };

  const voirAttestation = async (chemin) => {
    try {
      const url = await api.lienAttestation(chemin);
      if (url) Linking.openURL(url);
      else afficher('Cette attestation ne peut pas s’ouvrir ici.', 'erreur');
    } catch (e) {
      afficher(messageClair(e, 'L’attestation n’a pas pu s’ouvrir'), 'erreur');
    }
  };

  /* Rattacher son SIRET depuis le bloc « Votre entreprise » : ce qui manque
     change avec l'entreprise, on le relit. */
  const rattacher = async (siret) => {
    const identite = await onRattacherSiret(siret);
    afficher('Votre entreprise est rattachée à votre fiche.');
    lireManques(setManques);
    return identite;
  };

  /* Faire contrôler son n° de TVA par VIES (section 48). La fonction Edge a
     DÉJÀ écrit (ou retiré) la preuve quand elle répond : l'écran pose ce
     qu'elle a dit, puis relit ce qui manque — c'est la base qui décide si
     le motif `conso_tva_intra` s'éteint. */
  const controlerTva = async (numero) => {
    const r = await api.controlerTva(numero);
    if (r.issue === 'reconnu' && entreprise) {
      setDonnees((d) => ({
        ...d,
        preuveTva: { siren: entreprise.siren, numero: r.numero, reconnu_le: r.reconnu_le || null, source: 'vies' },
      }));
      lireManques(setManques);
    } else if (r.issue === 'refuse') {
      /* UNE DÉCLARATION DE CE NUMÉRO RESTE (la fonction le dit par
         `declare_le`, 2b-2) : la preuve reste — ou redevient — une
         déclaration. Sinon, la preuve locale du même numéro part, comme
         avant. */
      setDonnees((d) => {
        if (r.declare_le && entreprise) {
          return {
            ...d,
            preuveTva: {
              siren: entreprise.siren, numero: r.numero, reconnu_le: r.declare_le, source: 'declaration', declare_le: r.declare_le,
            },
          };
        }
        return d.preuveTva && d.preuveTva.numero === r.numero ? { ...d, preuveTva: null } : d;
      });
      lireManques(setManques);
    } else if (r.issue === 'deja_publie') {
      /* La base a déjà le numéro de l'annuaire, et l'écran ne l'avait pas
         (une revérification par l'administration, un autre appareil) : on
         RELIT l'entreprise — sans redemander le SIRET — et ce qui manque.
         Le bloc de saisie disparaît avec l'arrivée du numéro : le message
         vit dans la bande de la fenêtre. */
      if (onChargerEntreprise) onChargerEntreprise();
      lireManques(setManques);
      afficher(messageTva('deja_publie').texte);
    }
    return r;
  };

  /* DÉCLARER SON NUMÉRO SUR L'HONNEUR, OU RETIRER SA DÉCLARATION (2b-2) —
     la fonction Edge a DÉJÀ écrit quand elle répond : l'écran pose ce
     qu'elle a dit, puis relit ce qui manque (la base décide si
     `conso_tva_intra` s'éteint). La date est celle de la BASE. */
  const declarerTva = async (numero, options) => {
    const r = await api.declarerTva(numero, options);
    if (r.issue === 'declare' && entreprise) {
      setDonnees((d) => ({
        ...d,
        preuveTva: {
          siren: entreprise.siren, numero: r.numero, reconnu_le: r.declare_le || null, source: 'declaration',
          declare_le: r.declare_le || null,
        },
      }));
      lireManques(setManques);
    } else if (r.issue === 'deja_publie') {
      if (onChargerEntreprise) onChargerEntreprise();
      lireManques(setManques);
    }
    return r;
  };
  const retirerTva = async () => {
    const r = await api.retirerDeclarationTva();
    if (r.issue === 'retire' || r.issue === 'rien_a_retirer') {
      /* « Plus rien à retirer » peut vouloir dire que VIES a reconnu le
         numéro entre-temps : on RELIT la fiche plutôt que de deviner. */
      if (r.issue === 'retire') setDonnees((d) => (d.preuveTva && d.preuveTva.source === 'declaration' ? { ...d, preuveTva: null } : d));
      else lireFiche(setDonnees, onTarifs, surEmetteur);
      lireManques(setManques);
    }
    return r;
  };

  const reessayerFiche = () => { setDonnees(FICHE_EN_LECTURE); lireFiche(setDonnees, onTarifs, surEmetteur); };
  const reessayerManques = () => { setManques(MANQUES_EN_LECTURE); lireManques(setManques); };

  /* Le bloc « Vos tarifs » de la lecture. */
  const tarifsLus = donnees.tarifs || null;
  const tarifsAffiches = !!(tarifsLus && tarifsLus.affiche === true);
  const afficheLe = tarifsAffiches && tarifsLus.affiche_le ? dateFrancaise(tarifsLus.affiche_le) : null;
  const aDesTarifs = lignesTarifs(tarifsLus).length > 0;

  /* La carte « Présentation de vos devis » : la présentation lue (T2 à T4),
     et l'image du logo — seulement celle du chemin de la fiche. */
  const TP = TEXTES_DE_LA_PRESENTATION;
  const presentationLue = donnees.emetteur ? donnees.emetteur.presentation_devis || null : null;
  const presentationConnue = presentationLue != null && PRESENTATIONS_DE_L_ECRAN.includes(presentationLue);
  let phrasePresentation = TP.aucune;
  if (presentationConnue) phrasePresentation = textePresentation(TP.presentation, { nom: nomDeLaPresentation(presentationLue) });
  else if (presentationLue != null) phrasePresentation = TP.inconnue;
  const logoDeLaCarte = cheminDuLogo && logoCarte && logoCarte.chemin === cheminDuLogo ? logoCarte : null;
  const uriDuLogo = logoDeLaCarte && !logoDeLaCarte.echec ? logoDeLaCarte.uri : null;
  const libellePresentation = presentationLue == null && !cheminDuLogo ? TP.choisir : TP.modifier;

  const titreBouton = manques.etat === 'pret' && manques.liste.length === 0 && donnees.emetteur
    ? 'Modifier mes informations de devis'
    : 'Compléter mes informations de devis';

  return (
    <Modal visible animationType="slide" transparent={false} onRequestClose={fermer}>
      <View style={s.ecran}>
        <BandeDemo visible={demo} />
        <View style={s.entete}>
          <Text style={s.titre} accessibilityRole="header">Mon entreprise</Text>
          <Pressable
            onPress={fermer}
            accessibilityRole="button"
            accessibilityLabel="Fermer « Mon entreprise »"
            style={({ pressed }) => [s.croix, pressed && APPUI.discret]}
          >
            <X size={20} color={C.ink} />
          </Pressable>
        </View>

        {quitter && (
          <View style={s.quitter}>
            <Text style={s.quitterTexte}>Vos modifications ne sont pas enregistrées.</Text>
            <View style={s.quitterBoutons}>
              <BtnMini outline label="Rester" onPress={() => setQuitter(false)} style={s.cible} />
              {/* PAR `fermer`, COMME LA CROIX (relecture 5 de 2b-1, RELIRE4-A) :
                  pendant un envoi, il attend et le dit — l'écriture partie
                  aboutirait quand même, et la saisie d'un devis relirait sa
                  liste avant elle. Sans envoi, `quitter` est déjà vrai :
                  `fermer` ferme, sans rien enregistrer. */}
              <BtnMain ton="danger" label="Quitter sans enregistrer" onPress={fermer} />
            </View>
          </View>
        )}

        {!!message && (
          <View style={[s.message, message.ton === 'erreur' && s.messageErreur,
            message.ton === 'attente' && s.messageAttente]}
          >
            <Text style={s.messageTexte}>{message.texte}</Text>
            <Pressable
              onPress={() => setMessage(null)}
              accessibilityRole="button"
              accessibilityLabel="Masquer ce message"
              style={({ pressed }) => [s.croix, pressed && APPUI.discret]}
            >
              <X size={16} color={C.muted} />
            </Pressable>
          </View>
        )}

        {mode === 'mediateur' ? (
          <FlatList
            {...CLAVIER}
            data={chercherMediateur(recherche)}
            keyExtractor={(m) => m.cle}
            renderItem={({ item }) => <RangeeMediateur mediateur={item} onChoisir={mediateurChoisi} />}
            ItemSeparatorComponent={SeparateurMediateurs}
            ListHeaderComponent={(
              <EnteteMediateurs
                recherche={recherche}
                onChercher={setRecherche}
                onRevenir={() => revenirAuFormulaire('mediateur')}
              />
            )}
            ListFooterComponent={<PiedMediateurs onLibre={mediateurLibre} />}
            ListEmptyComponent={AucunMediateur}
            initialNumToRender={12}
            maxToRenderPerBatch={8}
            windowSize={5}
            contentContainerStyle={s.listeMediateurs}
          />
        ) : (
          <ScrollView {...CLAVIER} ref={defile} contentContainerStyle={s.contenu}>
            {mode === 'lecture' && (
              <>
                {/* 2c-3b-4b (plan v2 de la reprise, §E.3) : en tête, en lecture
                    ET en édition — ce qu'on change ici ne touche que les
                    PROCHAINS devis ; un devis validé garde sa copie figée. */}
                <Text style={s.intro}>{CE_QUE_GARDE_UN_DEVIS_VALIDE}</Text>
                <PretAEmettre
                  etat={manques.etat}
                  motifs={manques.liste}
                  avis={donnees.etat === 'pret'
                    ? avisEmetteur({ assurances: donnees.assurances, emetteur: donnees.emetteur })
                    : []}
                  onReessayer={reessayerManques}
                  onCompleter={donnees.etat === 'pret' ? completer : null}
                />
                <IdentiteEntreprise
                  entreprise={entreprise}
                  retiree={entrepriseRetiree}
                  badge={badge}
                  etat={entrepriseEtat}
                  onRecharger={onChargerEntreprise}
                  onRattacher={rattacher}
                  onLayout={(e) => { positions.current.identite = e.nativeEvent.layout.y; tenterDefilement(); }}
                  preuveTva={donnees.etat === 'pret' ? donnees.preuveTva : null}
                  regimeTva={donnees.etat === 'pret' && donnees.emetteur ? donnees.emetteur.regime_tva : null}
                  onControlerTva={donnees.etat === 'pret' ? controlerTva : null}
                  onDeclarerTva={donnees.etat === 'pret' ? declarerTva : null}
                  onRetirerTva={donnees.etat === 'pret' ? retirerTva : null}
                  onOccupeTva={occuperTva}
                />
                {donnees.etat === 'pret' && entrepriseEtat === 'pret' && (
                  <ApercuEntete
                    entreprise={entreprise}
                    emetteur={donnees.emetteur}
                    assurances={donnees.assurances}
                    tarifs={donnees.tarifs}
                    preuveTva={donnees.preuveTva}
                  />
                )}
                {/* LA PRÉSENTATION DE VOS DEVIS ET VOTRE LOGO (M2, cahier §5.1) —
                    juste après l'en-tête : c'est ce qui s'imprime en tête du
                    devis, vu autrement. SEULEMENT une fois la fiche LUE (la
                    règle de toutes les sections) ; elle ne dépend pas de
                    l'entreprise. */}
                {donnees.etat === 'pret' && (
                  <View
                    style={s.blocTarifs}
                    onLayout={(e) => { positions.current.presentation = e.nativeEvent.layout.y; tenterDefilement(); }}
                  >
                    <Text style={s.titreBloc} accessibilityRole="header">{TP.titre}</Text>
                    <Text style={s.texte}>{phrasePresentation}</Text>
                    {!cheminDuLogo && <Text style={s.texte}>{TP.aucunLogo}</Text>}
                    {!!uriDuLogo && (
                      <CadreDuLogo
                        presentation={presentationConnue ? presentationLue : null}
                        uri={uriDuLogo}
                        libelle={TP.imageDuLogo}
                        onErreur={() => imageDuLogoEnEchec(cheminDuLogo)}
                      />
                    )}
                    {!!cheminDuLogo && !logoDeLaCarte && <Text style={s.texte}>{TP.lectureDuLogo}</Text>}
                    {!!(logoDeLaCarte && logoDeLaCarte.echec) && (
                      <>
                        <Text style={s.texte}>{TP.logoNonAffiche}</Text>
                        <BtnMini outline label={TP.reessayer} onPress={reessayerLogo} style={s.cible} />
                      </>
                    )}
                    <Text style={s.intro}>{TP.aideDeLaCarte}</Text>
                    <Pressable
                      onPress={ouvrirPresentation}
                      accessibilityRole="button"
                      accessibilityLabel={libellePresentation}
                      style={({ pressed }) => [s.rangee, pressed && APPUI.discret]}
                    >
                      <Text style={s.rangeeTexte}>{libellePresentation}</Text>
                    </Pressable>
                  </View>
                )}
                {/* VOS TARIFS (lot T) — SEULEMENT une fois la fiche LUE : pendant
                    la lecture ou après un échec, `tarifs` vaut `null`, et le
                    bloc dirait « Non affichés » de tarifs qu'on n'a pas lus. */}
                {donnees.etat === 'pret' && (
                  <View style={s.blocTarifs}>
                    <Text style={s.titreBloc} accessibilityRole="header">Vos tarifs</Text>
                    <Text style={s.texte}>
                      {tarifsAffiches
                        ? `Affichés sur votre fiche${afficheLe ? ` depuis le ${afficheLe}` : ''}.`
                        : `Non affichés. ${TARIFS_NON_AFFICHES}`}
                    </Text>
                    {/* Le réglage d'urgence, en une phrase : celle de
                        `etatReglageSos`, la même que dans « Modifier mon
                        profil ». */}
                    {!!etatSos && <Text style={s.texte}>{etatSos.phrase}</Text>}
                    {/* ON MONTRE AVANT DE PUBLIER, ET À QUI : l'aperçu est le
                        bloc exact de la fiche, avec la phrase qui dit que seuls
                        les particuliers le voient — au CONDITIONNEL quand ils
                        ne sont pas affichés : sous « Ce que verraient… », le
                        présent « Visibles des particuliers » disait faux
                        (relecture du 19/10/2026). */}
                    {aDesTarifs && (
                      <TarifsPublics
                        tarifs={donnees.tarifs}
                        titre={tarifsAffiches ? 'Ce que voient les particuliers' : 'Ce que verraient les particuliers'}
                        quiLesVoit={tarifsAffiches ? QUI_VOIT_LES_TARIFS : QUI_VERRAIT_LES_TARIFS}
                        dansUnePage={false}
                      />
                    )}
                    <Pressable
                      onPress={() => entrerEnEdition('frais')}
                      accessibilityRole="button"
                      accessibilityLabel={aDesTarifs ? 'Modifier mes tarifs' : 'Déclarer mes tarifs'}
                      style={({ pressed }) => [s.rangee, pressed && APPUI.discret]}
                    >
                      <Text style={s.rangeeTexte}>{aDesTarifs ? 'Modifier mes tarifs' : 'Déclarer mes tarifs'}</Text>
                    </Pressable>
                  </View>
                )}
                {/* VOS LIEUX DE DÉPÔT DES DÉCHETS (2b-5, T13) — eux aussi
                    SEULEMENT une fois la fiche LUE : pendant la lecture ou
                    après un échec, `lieux` vaut `null`, et le bloc dirait
                    « n'ont pas pu être lus » de lieux qu'on lit encore. Une
                    fiche lue SANS eux (la table pas encore là), elle, le dit,
                    avec « Réessayer ». */}
                {donnees.etat === 'pret' && (
                  <LieuxDeDepotEnLecture
                    lieux={donnees.lieux}
                    onModifier={() => entrerEnEdition('lieux')}
                    onReessayer={reessayerFiche}
                  />
                )}
                {/* VOS SIGNES DE QUALITÉ ET VOS SOUS-TRAITANTS (2b-6, T24) — la
                    règle des lieux : SEULEMENT une fois la fiche LUE ; une
                    fiche lue sans eux (la table pas encore là) le dit, avec
                    « Réessayer ». */}
                {donnees.etat === 'pret' && (
                  <SignesDeQualiteEnLecture
                    labels={donnees.labels}
                    onModifier={() => entrerEnEdition('labels')}
                    onReessayer={reessayerFiche}
                  />
                )}
                {donnees.etat === 'pret' && (
                  <SousTraitantsEnLecture
                    sousTraitants={donnees.sousTraitants}
                    onModifier={() => entrerEnEdition('sousTraitants')}
                    onReessayer={reessayerFiche}
                  />
                )}
                {donnees.etat === 'echec' ? (
                  <View style={s.echec}>
                    <Text style={s.texte}>
                      Vos informations de devis n’ont pas pu être lues. Ce n’est pas qu’elles sont
                      vides : réessayez.
                    </Text>
                    <BtnMini outline label="Réessayer" onPress={reessayerFiche} style={s.cible} />
                  </View>
                ) : (
                  <BtnMain
                    block
                    label={donnees.etat === 'pret' ? titreBouton : 'Lecture de vos informations de devis…'}
                    disabled={donnees.etat !== 'pret'}
                    onPress={() => entrerEnEdition(null)}
                  />
                )}
                {!!(donnees.emetteur && donnees.emetteur.modifie_le) && (
                  <Text style={s.pied}>
                    {`Dernière modification le ${dateFrancaise(donnees.emetteur.modifie_le)}`}
                  </Text>
                )}
              </>
            )}

            {mode === 'edition' && (
              <>
                <Text style={s.intro}>{CE_QUE_GARDE_UN_DEVIS_VALIDE}</Text>
                <Text style={s.intro}>
                  Ce qui rend vos devis légaux et que le répertoire Sirene (INSEE) ne donne pas.
                  Rien n’est coché à votre place : ce que vous ne savez pas encore peut rester vide,
                  et « Prêt à émettre un devis ? » dira ce qui manque.
                </Text>
                <View onLayout={(e) => { positions.current.fiche = e.nativeEvent.layout.y; tenterDefilement(); }}>
                  <FicheEmetteur
                    key={`fiche-${cleFiche}`}
                    ref={fiche}
                    entreprise={entrepriseEtat === 'pret' ? entreprise : null}
                    preuveTva={donnees.preuveTva}
                    reference={reference}
                    depart={brouillon}
                    assurances={donnees.assurances}
                    onAjouterAssurance={() => ouvrirAssurance(null)}
                    onOuvrirAssurance={ouvrirAssurance}
                    lieux={donnees.lieux}
                    onAjouterLieu={() => ouvrirLieu(null)}
                    onOuvrirLieu={ouvrirLieu}
                    labels={donnees.labels}
                    onAjouterLabel={() => ouvrirLabel(null)}
                    onOuvrirLabel={ouvrirLabel}
                    sousTraitants={donnees.sousTraitants}
                    onAjouterSousTraitant={() => ouvrirSousTraitant(null)}
                    onOuvrirSousTraitant={ouvrirSousTraitant}
                    onChoisirMediateur={choisirMediateur}
                    telephoneFiche={telephoneFiche}
                    emailFiche={emailFiche}
                    emailCompte={emailCompte}
                    erreur={erreur}
                    onEffacerErreur={() => setErreur(null)}
                    onPosition={(cle, y) => { positions.current.sections[cle] = y; tenterDefilement(); }}
                  />
                </View>
                <BtnMain
                  block
                  disabled={occupe}
                  label={occupe ? 'Enregistrement…' : 'Enregistrer mes informations de devis'}
                  onPress={enregistrer}
                  style={s.enregistrer}
                />
              </>
            )}

            {mode === 'presentation' && (
              <FichePresentation
                key={`presentation-${cleFiche}`}
                ref={fichePresentation}
                lue={donnees.emetteur}
                logoEnregistre={uriDuLogo}
                onEnregistrer={enregistrerPresentation}
                onAnnuler={revenirALaCarte}
                onOccupe={setOccupePresentation}
              />
            )}

            {mode === 'assurance' && (
              <FicheAssurance
                key={`assurance-${cleFiche}`}
                ref={ficheAssurance}
                assurance={assurance ? assurance.fiche : null}
                metiers={metiers}
                proId={proId}
                attestationBadge={attestationBadge}
                voirPossible={!demo}
                onEnregistrer={enregistrerAssurance}
                onRetirer={retirerAssurance}
                onOccupe={setOccupeAssurance}
                onAnnuler={() => revenirAuFormulaire('assurances')}
                onVoir={voirAttestation}
              />
            )}

            {mode === 'lieu' && (
              <FicheLieuDepot
                key={`lieu-${cleFiche}`}
                ref={ficheLieu}
                lieu={lieu ? lieu.fiche : null}
                onEnregistrer={enregistrerLieu}
                onRetirer={retirerLieu}
                onOccupe={setOccupeLieu}
                onAnnuler={() => revenirAuFormulaire('lieux')}
              />
            )}

            {mode === 'label' && (
              <FicheLabel
                key={`label-${cleFiche}`}
                ref={ficheLabel}
                label={label ? label.fiche : null}
                proId={proId}
                voirPossible={!demo}
                onEnregistrer={enregistrerLabel}
                onRetirer={retirerLabel}
                onOccupe={setOccupeLabel}
                onAnnuler={() => revenirAuFormulaire('labels')}
                onVoir={voirPiece}
              />
            )}

            {mode === 'sousTraitant' && (
              <FicheSousTraitant
                key={`sous-traitant-${cleFiche}`}
                ref={ficheSousTraitant}
                sousTraitant={sousTraitant ? sousTraitant.fiche : null}
                proId={proId}
                voirPossible={!demo}
                onEnregistrer={enregistrerSousTraitant}
                onRetirer={retirerSousTraitant}
                onOccupe={setOccupeSousTraitant}
                onAnnuler={() => revenirAuFormulaire('sousTraitants')}
                onVoir={voirPiece}
              />
            )}
          </ScrollView>
        )}
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  ecran: { flex: 1, backgroundColor: C.bg, paddingTop: S.xxl + S.md },
  entete: {
    flexDirection: 'row', alignItems: 'center', gap: S.md,
    paddingLeft: S.lg, paddingRight: S.xs, backgroundColor: C.surface,
    borderBottomWidth: 1, borderBottomColor: C.line,
  },
  titre: { flex: 1, fontFamily: F.oswald6, fontSize: T.titre, color: C.ink },
  /* LA CROIX : une boîte de 44 × 44, pas un `hitSlop` — le navigateur
     ignore celui-ci, et on ne mesurerait rien. */
  croix: { minWidth: TOUCHE, minHeight: TOUCHE, alignItems: 'center', justifyContent: 'center' },
  quitter: {
    gap: S.sm, padding: S.md, backgroundColor: C.surface,
    borderBottomWidth: 1, borderBottomColor: C.line, borderLeftWidth: S.xs, borderLeftColor: C.bad,
  },
  quitterTexte: { fontFamily: F.inter6, fontSize: T.courant, color: C.ink },
  quitterBoutons: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: S.sm },
  message: {
    flexDirection: 'row', alignItems: 'center', gap: S.sm, paddingLeft: S.md,
    backgroundColor: C.surface, borderBottomWidth: 1, borderBottomColor: C.line,
    borderLeftWidth: S.xs, borderLeftColor: C.ok,
  },
  messageErreur: { borderLeftColor: C.bad },
  /* Ni une réussite (vert) ni une erreur : une attente. */
  messageAttente: { borderLeftColor: C.accent2 },
  messageTexte: {
    flex: 1, minWidth: 0, paddingVertical: S.sm, fontFamily: F.inter, fontSize: T.courant,
    color: C.ink, lineHeight: interligne(T.courant),
  },
  /* La marge d'un conteneur qui défile va dans `contentContainerStyle`. */
  contenu: { padding: S.lg, paddingBottom: S.xxl * 2, gap: S.lg },
  listeMediateurs: { padding: S.lg, paddingBottom: S.xxl * 2 },
  separateur: { height: S.sm },
  intro: { fontFamily: F.inter, fontSize: T.courant, color: C.muted, lineHeight: interligne(T.courant) },
  texte: { fontFamily: F.inter, fontSize: T.courant, color: C.ink, lineHeight: interligne(T.courant) },
  echec: {
    gap: S.sm, padding: S.md, backgroundColor: C.surface,
    borderLeftWidth: S.xs, borderLeftColor: C.bad, borderRadius: R.vif,
  },
  enregistrer: { marginTop: S.lg },
  pied: { fontFamily: F.inter, fontSize: T.petit, color: C.muted, textAlign: 'center' },
  cible: { minHeight: TOUCHE, alignSelf: 'flex-start' },
  /* Le bloc « Vos tarifs » PORTE l'information : angle vif. */
  blocTarifs: {
    gap: S.sm, padding: S.md, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line,
    borderRadius: R.vif,
  },
  titreBloc: { fontFamily: F.oswald6, fontSize: T.sousTitre, color: C.ink },
  /* Une rangée de réglage : 44 points par sa boîte, jamais un `hitSlop`. */
  rangee: {
    flexDirection: 'row', alignItems: 'center', minHeight: TOUCHE,
    paddingHorizontal: S.md, borderWidth: 1, borderColor: C.bordChamp, backgroundColor: C.surface,
  },
  rangeeTexte: { flex: 1, fontFamily: F.inter6, fontSize: T.courant, color: C.accent2 },
});
