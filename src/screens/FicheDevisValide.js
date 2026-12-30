/**
 * LA FICHE D'UN DEVIS VALIDÉ (2c-3b-4a, étape C, cahier 2c-3b §6.4 et §6.5).
 *
 * Un ÉCRAN NEUF, jamais un mode « lecture seule » de la saisie : la saisie
 * porte la file d'écriture, ses cartes d'édition et sa garde de sortie ; une
 * porte oubliée y écrirait sur un devis figé — la base refuserait (OP003),
 * mais l'écran aurait menti. Ici, rien ne s'écrit, sauf la suppression.
 *
 * TOUT CE QU'ELLE MONTRE VIENT DU BLOC FIGÉ (`devis_figes`) et des quatre
 * colonnes du numéro (`api.unDevisValide`, lu à chaque ouverture), mis en
 * textes par `ficheDuDevisValide` (`devis.js`, que `verifier-devis` fait
 * tourner) — jamais de la fiche client ni de « Mon entreprise »
 * d'aujourd'hui. La phrase de l'essai suit le statut FIGÉ dans le bloc,
 * jamais celui d'Opus aujourd'hui (DR-9).
 *
 * LE DOCUMENT (2c-3b-4b, plan v2 §D.5). CODE-3 : la fiche RELIT l'objet de
 * son dossier dans l'espace privé (`api.relireLeDocument`) et en tire
 * `etatDuDocumentLu` — jamais « rangé » sur la seule foi du chemin écrit
 * dans le bloc. Rangé → « Rouvrir le document » : une adresse signée NEUVE,
 * le PDF téléchargé sur le téléphone, l'afficheur reçoit le CHEMIN LOCAL
 * (S63 quinquies), effacé à la fermeture. À ranger → « Ranger le document »
 * (`rangerDepuisLaFiche`) : la paire déjà fabriquée, ou le document refait
 * depuis le bloc figé ; la réussite se dit en vert par `OpusApp`
 * (`onDocumentRange`), qui relit aussi « Mes devis » ; l'échec, ICI, en
 * rouge, sous le bouton. Lecture du document ratée → ni l'un ni l'autre :
 * « Lecture impossible » et « Réessayer ». Hors de l'iPhone, une phrase et
 * AUCUN bouton : le document se fabrique, se range et s'ouvre sur iPhone.
 *
 * ENVOYER À VOTRE CLIENT (2c-4b, cahier 2c-4 v3 §4.5.1, §4.5.2). Dans la
 * branche du document RANGÉ, et dans l'ordre E15, décidé AU RENDU : hors de
 * l'iPhone, deux phrases et aucun bouton ; en démonstration, deux phrases
 * (`demonstration`, `documentEnDemonstration`) ; le module du partage absent
 * de l'application (`partageDansLApplication`, la sonde qui ne charge pas le
 * paquet) : « Rouvrir le document » et `moduleAbsent` ; un bloc d'ESSAI hors
 * d'Opus Dev (Q1 = A, T28) : « Rouvrir » et `essaiAilleurs` ; sinon
 * « Envoyer à votre client », puis « Rouvrir le document » en bouton bordé
 * (T18). Le premier appui PRÉPARE (`preparerLEnvoi`, la chaîne pure, ses
 * outils injectés, jamais « Mon entreprise ») ; le volet (`VoletEnvoi`)
 * remplace alors le contenu de la fiche, piloté UNIQUEMENT par la machine
 * d'états `voletApres` (T22) : la fiche exécute ses ORDRES, dans l'ordre, et
 * ne décide rien elle-même. La feuille de partage ne s'ouvre qu'au SECOND
 * appui (« Ouvrir la feuille de partage », ou « Rouvrir la feuille »), par
 * `ouvrirDepuisLeBouton` et nulle part ailleurs (garantie 5). Opus passe en
 * arrière-plan pendant la préparation : elle s'arrête et le dit (T21). La
 * fiche se démonte : la préparation s'arrête, et les fichiers préparés sont
 * effacés (T13, garantie 11). Tout appel d'une chaîne est dans le `try`
 * d'une instruction qui a un `catch` (M4) — `rangerDepuisLaFiche` compris.
 *
 * « ROUVRIR LE DOCUMENT » TIENT LA MÊME PREUVE QUE L'ENVOI (T12, garantie
 * 23) : la taille ET l'empreinte MD5 comparées à celles du bloc ; « absent »
 * se décide par la LISTE (la signature qui le dit, ou un téléchargement
 * échoué dont la relecture ne trouve plus l'objet) — la fiche se RELIT alors,
 * et montre « Ranger le document ».
 *
 * SUPPRIMER (décision Q2) : « Supprimer ce devis » ouvre la feuille du
 * cahier (§6.5, mot pour mot) ; « Supprimer définitivement » retire le
 * document PUIS le devis (`api.supprimerDevisValide`), puis efface les
 * fichiers de ce devis restés sur le téléphone (`effacerLesFichiersDuDevis`
 * — en 4a aucun n'y est jamais fabriqué : une garde posée d'avance). Un seul
 * geste à la fois (une référence, pas l'état : deux appuis rapprochés
 * partiraient tous les deux avant le rendu suivant). Le bandeau de la
 * réussite est posé par `OpusApp` (`onSupprime`), qui retire aussi la ligne
 * de « Mes devis » ; un échec se dit ICI, en rouge, AU-DESSUS du bouton
 * (dessous, il tombait sous la barre d'onglets sur un petit écran — relecture
 * ÉCRAN-2), et VoiceOver l'annonce.
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View, Text, ScrollView, Pressable, ActivityIndicator, Platform, StyleSheet, AppState,
} from 'react-native';
import {
  C, F, T, S, R, GOUTTIERE, CARTE_PLEINE, TOUCHE, APPUI, interligne, surFond,
} from '../theme';
import { BtnMain, BtnOutline } from '../components/ui';
import FeuilleBas from '../components/FeuilleBas';
/* 2c-3b-4b : l'afficheur du document rangé, écrit SANS extension (Metro
   prend la variante de la plateforme, K12) — il ne s'ouvre que sur l'iPhone. */
import AfficheurPdf from '../components/AfficheurPdf';
/* 2c-4b : le volet de l'envoi — un composant de présentation pur. */
import VoletEnvoi from '../components/VoletEnvoi';
/* 2c-5a (cahier 2c-5 v2 §5.3, §5.4, T20) : LA RÉPONSE DU CLIENT — ses deux
   lignes, son bouton, la phrase de plus de la suppression et le mode plein
   écran « Qu’a répondu votre client ? ». L'UNIQUE import de plus que le
   cahier permet à cette fiche : aucun effet ni aucun `api.<nom>` de plus —
   le rangement est lu par `OpusApp` (`reponseDuClient`), et l'écriture passe par
   son rappel (`onEcrireLaReponse`), qui rend la ligne écrite. */
import LigneDeValidite, {
  LigneDeLaReponse, BoutonDeLaReponse, PhraseDeLaSuppression, ModeDeLaReponse,
} from '../components/ReponseDuDevis';
/* 2c-5b (le plan, §2, étape 5) : LA NOUVELLE VERSION — sa ligne dans la
   carte, et son bouton, qui tient lui-même sa confirmation, son attente et
   son échec. L'unique import de plus : la fiche ne gagne ni effet, ni état,
   ni `api.<nom>` ; l'appel et l'ouverture passent par les rappels
   d'`OpusApp`. */
import { LigneDeLaVersion, BoutonDeLaVersion } from '../components/VersionDuDevis';
import { TEXTES_DE_L_ECRAN } from '../lib/etapes-apercu';
import { FOND_PAR_ETAT } from './DevisScreen';
import * as api from '../lib/api';
import * as retour from '../lib/retour';
import { messageClair, REFUS_VALIDATION } from '../lib/erreurs';
import {
  TEXTES_DE_LA_VALIDATION, ficheDuDevisValide, issueDeLaSuppression, remplirTexte, etatDuDocumentLu,
} from '../lib/devis';
import {
  effacerLesFichiersDuDevis,
  /* 2c-3b-4b : les outils de « Ranger le document » et de « Rouvrir le
     document » (plan v2 §A.4, §C.3). */
  purgerLesDevisValides, documentDejaFabrique, generationDesFichiers, effacerLaPaire, fabriquerLeDocumentDuDevis,
  ouvrirLeDocumentRange, effacerLesDocumentsOuverts, effacerLeDocumentOuvert,
} from '../lib/devis-pdf';
import { rangerDepuisLaFiche, VERROU_DES_DEVIS } from '../lib/validation-devis';
/* 2c-4b (cahier v3 §4.5) : les décisions de l'envoi (pures, que `node` fait
   tourner), les fichiers préparés et l'ENVELOPPE du partage — toutes deux
   écrites SANS extension (Metro prend la variante de la plateforme). */
import {
  TEXTES_DE_L_ENVOI, VOLET_AU_REPOS, voletApres, contenuDuVolet, preparerLEnvoi, empreinteDeLEtag, delaiPour,
} from '../lib/envoi-devis';
import {
  effacerLesEnvois, dossierDUnEnvoi, telecharger, tailleDe, empreinteDe, effacerLeDossier,
} from '../lib/fichiers-envoi';
import { partageDansLApplication, ouvrirLaFeuille } from '../lib/partage-devis';
import { jourAParis } from '../lib/formats';

const TX = TEXTES_DE_LA_VALIDATION;
const TE = TEXTES_DE_L_ENVOI;

/* LES VIBRATIONS QUE LA MACHINE DEMANDE (l'ordre `vibrer`) : une table
   fermée — un genre inconnu ne vibre pas. */
const VIBRATIONS = Object.freeze({ decision: retour.decision, avertissement: retour.avertissement, echec: retour.echec });

/* « Réessayez » dans un texte ⇔ un bouton « Réessayer » sous lui (T27). */
const ditReessayez = (t) => typeof t === 'string' && (t.includes('Réessayez') || t.includes('réessayez'));

/* La taille rangée, en nombre — la base peut la rendre en texte. */
const octetsDuBloc = (bloc) => {
  const n = Number(bloc && bloc.document_octets);
  return Number.isSafeInteger(n) && n > 0 ? n : undefined;
};

/**
 * `devis` : `{ id, numero, objet, remisLe, etatLu }` (posé par `OpusApp`) ;
 * `aRanger` : les identifiants « à ranger » de « Mes devis » lu, ou `null`
 * (la purge de « Ranger le document » les garde) ; `onDocumentRange(id,
 * phrase)` : le document vient d'être rangé — `OpusApp` dit le bandeau vert
 * et relit « Mes devis ».
 * 2c-5a : `reponseDuClient` — `{ etat, rangement }`, le rangement de ce devis LU
 * par `OpusApp` (`api.rangementDuDevis`), ou `null` ; `onEcrireLaReponse(id,
 * saisie)` — noter, changer ou retirer la réponse du client, par `OpusApp`
 * (le verrou du devis, puis la relecture de « Mes devis ») ; il rend
 * l'issue de l'écriture, avec la ligne écrite.
 * 2c-5b : `onFaireUneVersion(id)` — la base prépare la nouvelle version, et
 * rend l'issue ; `onOuvrirLaVersion({ id, statut, numero })` — la porte unique
 * d'un devis en base ; `onNouveauDevis()` — un devis vide, après un refus dont
 * c'est la suite.
 */
export default function FicheDevisValide({
  devis, onSupprime, onRevenir, aRanger = null, onDocumentRange = null, reponseDuClient = null, onEcrireLaReponse = null,
  onFaireUneVersion = null, onOuvrirLaVersion = null, onNouveauDevis = null,
}) {
  const id = devis && devis.id ? devis.id : null;
  const [relire, setRelire] = useState(0);
  /* Ce que la DERNIÈRE lecture a rendu, avec la clé de la lecture qu'elle
     répond : une réponse d'une lecture plus ancienne (un « Réessayer » de
     plus) ne s'affiche pas, et tant que la lecture en cours n'a pas
     répondu, l'écran dit « Lecture du devis… » — sans rien poser pendant
     l'effet (`react-hooks/set-state-in-effect`). */
  const cle = `${id}:${relire}`;
  const [reponse, setReponse] = useState(null);
  const enCours = !reponse || reponse.cle !== cle;
  const etat = !id ? 'absent' : (enCours ? 'chargement' : reponse.etat);
  const lu = !enCours ? reponse.lu : null;
  const erreur = !enCours ? reponse.erreur : null;
  /* L'ÉTAT DU DOCUMENT LU (CODE-3) : `range`, `a_ranger` ou `inconnu`. */
  const etatDuDocument = !enCours ? reponse.document : null;
  const [feuille, setFeuille] = useState(false);
  const [occupe, setOccupe] = useState(false);
  const [echec, setEchec] = useState(null);
  /* Après un échec au DEVIS (le document est parti, le devis reste) : la
     fiche passe à « Document à ranger », quoi qu'ait dit « Mes devis ». */
  const [aRangerForce, setARangerForce] = useState(false);
  /* 2c-3b-4b : le geste du document en cours (`'rouvrir'`, `'ranger'`), son
     échec (sous son bouton), et le document OUVERT (son chemin local). */
  const [geste, setGeste] = useState(null);
  const [echecDocument, setEchecDocument] = useState(null);
  const [ouvert, setOuvert] = useState(null);
  const verrou = useRef(false);
  const monte = useRef(true);
  /* 2c-4b — L'ENVOI : l'état du volet (`VOLET_AU_REPOS` quand rien n'est en
     cours), tenu UNIQUEMENT par `voletApres` (T22) ; sa copie dans une
     référence, pour que deux événements rapprochés partent chacun de l'état
     laissé par l'autre ; le contrôleur de la préparation en cours (l'ordre
     `abandonner`) ; celui du téléchargement de « Rouvrir » (le démontage
     l'arrête) ; la feuille demandée et pas encore rendue. */
  const [envoi, setEnvoi] = useState(VOLET_AU_REPOS);
  const envoiRef = useRef(VOLET_AU_REPOS);
  const preparationRef = useRef(null);
  const rouvrirRef = useRef(null);
  const feuilleRef = useRef(false);
  /* Le dernier échec de « Rouvrir » dit « Réessayez » : un bouton « Réessayer »
     sous lui (T27). */
  const [reessayerRouvrir, setReessayerRouvrir] = useState(false);
  /* 2c-5a (§5.4, T37) : le mode « Qu’a répondu votre client ? », qui
     REMPLACE le contenu de la fiche (comme le volet de l'envoi) ; et ce
     qu'il laisse à dire en revenant (« modifiée entre-temps »). */
  const [modeReponse, setModeReponse] = useState(false);
  const [avisReponse, setAvisReponse] = useState(null);
  /* Le document rouvert sans empreinte MD5 dans son bloc (un eTag d'une
     autre forme) : seule la taille a été comparée, et l'écran du document
     le dit au-dessus de lui (T12 : « la taille et l'avis »). */
  const [avisOuvert, setAvisOuvert] = useState(null);
  /* L'aiguillage des événements, gardé dans une référence (posée après
     chaque rendu) : la préparation et la feuille, qui rendent la main plus
     tard, y envoient leur résultat sans dépendre du rendu où elles ont
     commencé. */
  const evenementRef = useRef(() => {});
  /* Un document ouvert ne survit pas à la fiche : il porte le nom et
     l'adresse d'un client. Et L'ENVOI NON PLUS (T13, garantie 11) : le
     démontage arrête la préparation, rend les verrous, et efface les
     fichiers préparés — c'est la machine qui le décide (`demontage`). */
  useEffect(() => () => {
    monte.current = false;
    try { evenementRef.current({ type: 'demontage' }); } catch (e) { /* ne lève jamais */ }
    try { if (rouvrirRef.current) rouvrirRef.current.abort(); } catch (e) { /* rien à arrêter */ }
    try { effacerLesDocumentsOuverts(); } catch (e) { /* ne lève jamais */ }
  }, []);
  /* OPUS PASSE EN ARRIÈRE-PLAN (T21, MESURÉ par la sonde le 22/12) : un
     téléchargement en cours s'arrête et finit en « La requête a expiré »
     plus d'une minute après — la préparation s'arrête donc tout de suite, et
     le volet le dit. Pendant la feuille, rien : c'est elle qui couvre
     l'écran. La machine ignore l'événement hors de la préparation. */
  useEffect(() => {
    const abonnement = AppState.addEventListener('change', (etatDeLApplication) => {
      if (etatDeLApplication === 'background') evenementRef.current({ type: 'arriere_plan' });
    });
    return () => {
      try { abonnement.remove(); } catch (e) { /* rien */ }
    };
  }, []);

  /* LIRE, à chaque ouverture et à chaque « Réessayer ». Un devis absent
     (supprimé ailleurs, ou qui n'est pas à moi) : la phrase d'OP027. Un
     devis qui n'est pas « remis », ou SANS bloc : une incohérence, dite
     sans rien inventer. */
  useEffect(() => {
    let vivant = true;
    if (!id) return () => { vivant = false; };
    const ici = `${id}:${relire}`;
    api.unDevisValide(id).then((r) => {
      if (!vivant) return;
      if (!r || !r.devis) { setReponse({ cle: ici, etat: 'absent', lu: null, erreur: null }); return; }
      if (r.devis.statut !== 'remis' || !r.bloc) {
        setReponse({ cle: ici, etat: 'echec', lu: null, erreur: TX.ficheSansBloc });
        return;
      }
      /* CODE-3 : l'objet de SON dossier, relu — jamais « rangé » sur la
         seule foi du chemin écrit dans le bloc. Une lecture ratée rend
         `inconnu`, jamais « à ranger ». */
      api.relireLeDocument(r.devis.proId, id).then((o) => {
        if (!vivant) return;
        const document = etatDuDocumentLu({
          bloc: r.bloc, objet: o && o.ok === true ? (o.objet || null) : null,
          lecture: o && o.ok === true ? 'ok' : 'echec', entreprise: r.devis.proId,
        });
        setReponse({ cle: ici, etat: 'pret', lu: r, erreur: null, document });
      }, () => {
        if (!vivant) return;
        setReponse({ cle: ici, etat: 'pret', lu: r, erreur: null, document: 'inconnu' });
      });
    }, (e) => {
      if (!vivant) return;
      setReponse({ cle: ici, etat: 'echec', lu: null, erreur: messageClair(e, 'Ce devis', { rienAffiche: true }) });
    });
    return () => { vivant = false; };
  }, [id, relire]);

  /* L'état que la fiche montre : celui du document RELU quand il se lit
     (CODE-3), celui que « Mes devis » a lu sinon ; « à ranger » après un
     échec de la suppression qui a retiré le document. */
  const etatLu = aRangerForce ? 'a_ranger'
    : (etatDuDocument === 'range' ? 'valide' : (etatDuDocument === 'a_ranger' ? 'a_ranger' : (devis && devis.etatLu) || null));
  const fiche = lu ? ficheDuDevisValide({ devis: lu.devis, bloc: lu.bloc, etatLu }) : null;
  /* LE GESTE DU DOCUMENT (plan v2 §D.5) : un bouton sur l'iPhone, une
     phrase ailleurs — jamais un bouton qui ne mènerait nulle part.
     2c-4b (cahier v3 §4.5.1), CHANGÉ EN LE DISANT : dans la branche du
     document RANGÉ, l'envoi et « Rouvrir », dans l'ORDRE E15 — la première
     condition qui vaut, lue AU RENDU (la sonde du partage ne charge pas le
     paquet, E14) :
       1. hors de l'iPhone (le navigateur, Android) : `ouvrirSurIphone`, puis
          `surIphone` ; aucun bouton ;
       2. en démonstration : `demonstration` à la place de l'envoi,
          `documentEnDemonstration` à la place de « Rouvrir » (E16) ;
       3. le module du partage absent de cette application : `moduleAbsent`
          à la place de l'envoi, puis « Rouvrir » ;
       4. un bloc d'ESSAI hors d'Opus Dev (Q1 = A, T28) : `essaiAilleurs`,
          puis « Rouvrir » ;
       5. sinon : « Envoyer à votre client », puis « Rouvrir le document »,
          en bouton bordé (T18).
     Deux PLACES de phrase (`phrase`, `phraseSuivante`), dans l'ordre où la
     fiche les montre ; « Rouvrir » dit « Téléchargement du document… »
     pendant son téléchargement (E4). Pendant TOUT geste de la fiche (le
     document, la suppression, l'envoi), les boutons du document sont
     désactivés (`occupee`). */
  const surIphone = Platform.OS === 'ios';
  const enDemonstration = api.mode === 'demo';
  const etatDuGeste = aRangerForce ? 'a_ranger' : etatDuDocument;
  const occupee = !!geste || occupe || envoi.etape !== 'repos';
  const libelleRouvrir = geste === 'rouvrir' ? TE.rouvrirEnCours : TX.rouvrir;
  let doc = {
    geste: null, bouton: null, envoyer: false, rouvrir: null, phrase: null, phraseSuivante: null, reessayer: false,
  };
  if (etatDuGeste === 'range') {
    if (!surIphone) doc = { ...doc, phrase: TX.ouvrirSurIphone, phraseSuivante: TE.surIphone };
    else if (enDemonstration) doc = { ...doc, phrase: TE.demonstration, phraseSuivante: TE.documentEnDemonstration };
    else if (!partageDansLApplication()) doc = { ...doc, phrase: TE.moduleAbsent, rouvrir: libelleRouvrir };
    else if (fiche && fiche.essai && !__DEV__) doc = { ...doc, phrase: TE.essaiAilleurs, rouvrir: libelleRouvrir };
    else doc = { ...doc, envoyer: true, rouvrir: libelleRouvrir };
  } else if (etatDuGeste === 'a_ranger') {
    doc = surIphone ? { ...doc, geste: 'ranger', bouton: geste === 'ranger' ? TX.etapeRangement : TX.ranger }
      : { ...doc, phrase: TX.rangerSurIphone };
  } else if (etatDuGeste === 'inconnu') {
    doc = { ...doc, phrase: TX.ficheLectureImpossible, reessayer: true };
  }

  const ouvrirFeuille = useCallback(() => {
    if (verrou.current) return;
    setEchec(null);
    setFeuille(true);
  }, []);

  const fermerFeuille = useCallback(() => {
    if (verrou.current) return;
    setFeuille(false);
  }, []);

  const supprimer = useCallback(async () => {
    if (verrou.current || !lu || !lu.devis) return;
    /* LE VERROU DU DEVIS (plan v2 §A.5) : une validation ou un rangement de
       CE devis en cours, et la suppression attend — jamais les deux à la
       fois sur le même document. */
    if (!VERROU_DES_DEVIS.prendre(lu.devis.id)) {
      setFeuille(false);
      setEchec(TX.gesteEnCours);
      retour.echec();
      retour.annoncer(TX.gesteEnCours);
      return;
    }
    verrou.current = true;
    setOccupe(true);
    retour.decision();
    const numero = lu.devis.numero || null;
    let r;
    try {
      r = await api.supprimerDevisValide({ devisId: lu.devis.id, generation: lu.devis.generation });
    } catch (e) {
      r = { ok: false, etape: 'document', erreur: e };
    } finally {
      VERROU_DES_DEVIS.rendre(lu.devis.id);
    }
    const issue = issueDeLaSuppression(r, numero);
    if (issue.ok) {
      /* Le devis n'existe plus en base : ses fichiers sur ce téléphone non
         plus (ne lève jamais). */
      try { effacerLesFichiersDuDevis(lu.devis.id); } catch (e) { /* rien */ }
      verrou.current = false;
      if (monte.current) { setOccupe(false); setFeuille(false); }
      if (onSupprime) onSupprime(lu.devis.id, numero);
      return;
    }
    verrou.current = false;
    if (!monte.current) return;
    setOccupe(false);
    setFeuille(false);
    if (issue.aRanger) setARangerForce(true);
    setEchec(issue.phrase);
    retour.echec();
    retour.annoncer(issue.phrase);
  }, [lu, onSupprime]);

  /* L'échec d'un geste du document : sous son bouton, en rouge, annoncé ;
     « Réessayer » sous lui quand il le dit, et que c'est « Rouvrir » qui a
     échoué (T27). */
  const direEchecDocument = useCallback((phrase, depuisRouvrir = false) => {
    if (!monte.current) return;
    setEchecDocument(phrase);
    setReessayerRouvrir(depuisRouvrir && ditReessayez(phrase));
    retour.echec();
    retour.annoncer(phrase);
  }, []);

  /* « ROUVRIR LE DOCUMENT » (plan v2 §D.5 ; 2c-4b, cahier v3 §4.4, T12) :
     une adresse signée NEUVE, le fichier téléchargé (avec son délai, et
     arrêté au démontage), sa taille ET son empreinte comparées à celles du
     bloc ; l'afficheur reçoit le CHEMIN LOCAL. « Absent » se décide par la
     LISTE (T20, garantie 23) : la signature qui le dit, ou un téléchargement
     échoué dont la relecture ne trouve plus l'objet — la fiche se RELIT
     alors, et montre « Ranger le document » (`documentAbsent` le dit). */
  const rouvrir = useCallback(async () => {
    if (verrou.current || !lu || !lu.devis || !lu.bloc) return;
    verrou.current = true;
    setGeste('rouvrir');
    setEchecDocument(null);
    setReessayerRouvrir(false);
    const controle = new AbortController();
    rouvrirRef.current = controle;
    try {
      const a = await api.adresseDuDocument(lu.devis.proId, lu.devis.id);
      if (!a || a.ok !== true) {
        if (a && a.raison === 'absent') { setRelire((n) => n + 1); direEchecDocument(TX.documentAbsent); return; }
        direEchecDocument(TX.telechargementImpossible, true);
        return;
      }
      const o = await ouvrirLeDocumentRange({
        url: a.url, devisId: lu.devis.id, octetsAttendus: octetsDuBloc(lu.bloc),
        empreinteAttendue: empreinteDeLEtag(lu.bloc.document_etag), delai: delaiPour(octetsDuBloc(lu.bloc)), signal: controle.signal,
      });
      if (!o || o.ok !== true) {
        if (o && o.raison === 'different') { direEchecDocument(TE.refusDocumentDifferent, true); return; }
        const l = await api.relireLeDocument(lu.devis.proId, lu.devis.id);
        if (l && l.ok === true && !l.objet) { setRelire((n) => n + 1); direEchecDocument(TX.documentAbsent); return; }
        direEchecDocument(TX.telechargementImpossible, true);
        return;
      }
      /* La fiche est partie pendant le téléchargement (une déconnexion la
         démonte, ou l'artisan l'a quittée) : le fichier arrivé ensuite ne
         reste pas — il porte le nom et l'adresse d'un client (relecture
         SECURITE-1). */
      if (monte.current) {
        setAvisOuvert(o.empreinteComparee === false ? remplirTexte(TE.avisEmpreinte, lu.devis.numero || TX.sansNumero) : null);
        setOuvert(o.uri);
      } else effacerLeDocumentOuvert(o.uri);
    } catch (e) {
      /* Les quatre outils de « Rouvrir » ne lèvent jamais ; si l'un levait,
         l'échec se dirait quand même (M4). */
      direEchecDocument(TX.telechargementImpossible, true);
    } finally {
      if (rouvrirRef.current === controle) rouvrirRef.current = null;
      verrou.current = false;
      if (monte.current) setGeste(null);
    }
  }, [lu, direEchecDocument]);

  /* Le document ouvert se ferme : son fichier est effacé. */
  const fermerLeDocument = useCallback(() => {
    try { effacerLesDocumentsOuverts(); } catch (e) { /* ne lève jamais */ }
    setOuvert(null);
    setAvisOuvert(null);
  }, []);
  const echecDeLAffichage = useCallback(() => {
    fermerLeDocument();
    direEchecDocument(TX.telechargementImpossible);
  }, [fermerLeDocument, direEchecDocument]);

  /* « RANGER LE DOCUMENT » (plan v2 §A.4, §D.5) : la paire déjà fabriquée,
     ou le document refait depuis le bloc figé RELU par cette fiche, puis
     l'envoi et le rangement. La réussite : le bandeau vert d'`OpusApp`, qui
     relit « Mes devis », et la fiche se relit ; l'échec, sous le bouton. */
  const ranger = useCallback(async () => {
    if (verrou.current || !lu || !lu.devis || !lu.bloc) return;
    verrou.current = true;
    setGeste('ranger');
    setEchecDocument(null);
    let issue;
    try {
      issue = await rangerDepuisLaFiche({
        devisId: lu.devis.id,
        proId: lu.devis.proId,
        plateforme: Platform.OS,
        bloc: lu.bloc,
        devis: { id: lu.devis.id, numero: lu.devis.numero },
        verrou: VERROU_DES_DEVIS,
        aRanger: Array.isArray(aRanger) ? aRanger : [],
        purger: (garder) => purgerLesDevisValides(garder),
        documentDejaFabrique: (devisId, bloc) => documentDejaFabrique(devisId, bloc),
        lireLeLogo: (chemin) => api.lireMonLogo(chemin),
        fabriquer: (x) => fabriquerLeDocumentDuDevis(x),
        envoyer: (x) => api.envoyerLeDocument(x),
        ranger: (devisId) => api.rangerLeDocument(devisId),
        effacerLaPaire: (uri) => effacerLaPaire(uri),
        generation: () => generationDesFichiers(),
      });
    } catch (e) {
      /* M4 (cahier 2c-4 v3 §4.5.2) — un défaut EXISTANT, corrigé ici :
         `rangerDepuisLaFiche` LÈVE quand il lui manque un outil (la forme
         exacte du défaut « il manque devisId » du 21/12) ; un `try … finally`
         sans `catch` laissait sortir l'erreur. L'échec se dit, sans rien
         inventer : le document n'est pas rangé. */
      issue = null;
    } finally {
      verrou.current = false;
      if (monte.current) setGeste(null);
    }
    if (!monte.current) return;
    if (issue && issue.ok === true) {
      retour.reussite();
      setARangerForce(false);
      if (onDocumentRange) onDocumentRange(lu.devis.id, issue.phrase);
      setRelire((n) => n + 1);
      return;
    }
    direEchecDocument(issue && issue.phrase ? issue.phrase : remplirTexte(TX.documentNonRange, lu.devis.numero || TX.sansNumero));
  }, [lu, aRanger, onDocumentRange, direEchecDocument]);

  /* ================================================================ */
  /*  L'ENVOI (2c-4b, cahier v3 §4.5.2) — la fiche EXÉCUTE les ordres de  */
  /*  la machine `voletApres`, dans l'ordre, et ne décide rien.          */
  /* ================================================================ */

  /* LA PRÉPARATION (l'ordre `lancerPreparation`) : la chaîne pure, avec ses
     outils — la liste FERMÉE `OUTILS_DE_L_ENVOI`, aucun qui lise « Mon
     entreprise » (Q4 = B, garantie 3). Son résultat, et son avancement,
     reviennent à la machine avec leur jeton : un résultat d'une préparation
     abandonnée (« ‹ Devis », l'arrière-plan, le démontage) ne change rien,
     et s'il a préparé un dossier, la machine le fait effacer. */
  const lancerLaPreparation = useCallback((jeton) => {
    if (!lu || !lu.devis) return;
    const controle = new AbortController();
    preparationRef.current = controle;
    const devisId = lu.devis.id;
    (async () => {
      let resultat;
      try {
        resultat = await preparerLEnvoi({
          plateforme: Platform.OS,
          demonstration: api.mode === 'demo',
          partageDansLApplication,
          essaiPermis: __DEV__,
          devisId,
          proId: lu.devis.proId,
          relireLeBloc: () => api.relireLeBloc(devisId),
          verrou: VERROU_DES_DEVIS,
          effacerLesEnvois,
          generation: generationDesFichiers,
          jour: () => jourAParis(new Date()),
          lireUnePiece: api.lireUnePiece,
          relireLeDocument: api.relireLeDocument,
          adresseDuDocument: api.adresseDuDocument,
          adresseDUnePiece: api.adresseDUnePiece,
          dossierDUnEnvoi,
          telecharger,
          tailleDe,
          empreinteDe,
          effacerLeDossier,
          signal: controle.signal,
          surAvancement: (avancement) => evenementRef.current({ type: 'avancement', jeton, avancement }),
        });
      } catch (e) {
        /* `preparerLEnvoi` ne lève jamais ; si elle levait, le refus le plus
           prudent (M4). */
        resultat = { genre: 'refus', cle: 'refusInattendu' };
      }
      if (preparationRef.current === controle) preparationRef.current = null;
      evenementRef.current({ type: 'preparation_rendue', jeton, resultat });
    })();
  }, [lu]);

  /* UN ORDRE DE LA MACHINE — tous, sauf `ouvrirLaFeuille`, que SEUL le
     second appui exécute (`ouvrirDepuisLeBouton`, garantie 5). */
  const executerUnOrdre = useCallback((o) => {
    switch (o && o.type) {
      case 'prendreVerrouLocal': verrou.current = true; break;
      case 'rendreVerrouLocal': verrou.current = false; break;
      case 'effacerLesEchecs':
        if (monte.current) { setEchec(null); setEchecDocument(null); setReessayerRouvrir(false); }
        break;
      case 'lancerPreparation': lancerLaPreparation(o.jeton); break;
      case 'abandonner':
        try { if (preparationRef.current) preparationRef.current.abort(); } catch (e) { /* rien à arrêter */ }
        preparationRef.current = null;
        break;
      case 'effacerDossier':
        try { effacerLeDossier(o.dossier); } catch (e) { /* ne lève jamais */ }
        break;
      case 'relireLaFiche': if (monte.current) setRelire((n) => n + 1); break;
      case 'prendreFeuille': feuilleRef.current = true; break;
      case 'rendreFeuille': feuilleRef.current = false; break;
      case 'annoncer': if (o.texte) retour.annoncer(o.texte); break;
      case 'vibrer': if (VIBRATIONS[o.genre]) VIBRATIONS[o.genre](); break;
      default: break;
    }
  }, [lancerLaPreparation]);

  /* UN ÉVÉNEMENT : l'état suivant, puis ses ordres. */
  const evenement = useCallback((ev) => {
    const r = voletApres(envoiRef.current, ev);
    envoiRef.current = r.etat;
    if (monte.current) setEnvoi(r.etat);
    for (const o of r.ordres) executerUnOrdre(o);
  }, [executerUnOrdre]);
  useEffect(() => { evenementRef.current = evenement; }, [evenement]);

  /* LE SECOND APPUI — « Ouvrir la feuille de partage » (ou « … quand même »)
     et « Rouvrir la feuille de partage » : le SEUL chemin qui ouvre la
     feuille (garantie 5, CTL-9). La génération des fichiers est lue AU
     MOMENT DE L'APPUI : une déconnexion depuis la préparation, et rien ne
     s'ouvre (garantie 12). La feuille peut ne jamais rendre la main : la
     machine ne compte pas dessus (« ‹ Devis » libère tout). */
  const ouvrirDepuisLeBouton = useCallback(async (type) => {
    const r = voletApres(envoiRef.current, { type, generation: generationDesFichiers() });
    envoiRef.current = r.etat;
    if (monte.current) setEnvoi(r.etat);
    let demande = null;
    for (const o of r.ordres) {
      if (o.type === 'ouvrirLaFeuille') demande = o;
      else executerUnOrdre(o);
    }
    if (!demande) return;
    let issue;
    try {
      issue = await ouvrirLaFeuille(demande.argument);
    } catch (e) {
      /* `ouvrirLaFeuille` ne lève jamais ; si elle levait, une erreur de la
         feuille, jamais son texte (M4). */
      issue = { genre: 'erreur', erreur: null };
    }
    evenementRef.current({ type: 'feuille_rendue', jeton: demande.jeton, issue });
  }, [executerUnOrdre]);

  /* LE PREMIER APPUI, « Envoyer à votre client ». */
  const envoyer = useCallback(() => {
    evenement({ type: 'envoyer', verrouLocalPris: verrou.current });
  }, [evenement]);

  /* Un bouton du PIED du volet : son événement (`contenuDuVolet`). */
  const toucherUnBouton = useCallback((b) => {
    if (!b) return;
    if (b.evenement === 'ouvrir' || b.evenement === 'rouvrir') {
      ouvrirDepuisLeBouton(b.evenement);
      return;
    }
    evenement({ type: b.evenement, verrouLocalPris: verrou.current });
  }, [evenement, ouvrirDepuisLeBouton]);

  /* La barre « ‹ Devis » du volet : la machine décide (arrêter la
     préparation, ou revenir à la fiche sans rien effacer, T13). */
  const retourDuVolet = useCallback(() => {
    evenement({ type: 'retour' });
  }, [evenement]);

  /* ================================================================ */
  /*  LA RÉPONSE DU CLIENT (2c-5a, cahier v2 §5.4, T20, T37)            */
  /* ================================================================ */

  /* « Noter la réponse de votre client » : le mode s'ouvre — jamais
     pendant un autre geste de la fiche (le verrou, une préparation
     d'envoi, une suppression). */
  const ouvrirLaReponse = () => {
    if (verrou.current || occupee) return;
    setAvisReponse(null);
    setModeReponse(true);
  };
  /* « ‹ Devis » du mode : la fiche revient, rien n'est écrit. */
  const fermerLaReponse = () => { setModeReponse(false); };
  /* L'écriture : par le rappel d'`OpusApp`, qui prend le verrou du devis ;
     le verrou de la fiche est tenu pendant ce temps (aucun autre geste ne
     part). Ne lève jamais : un refus inattendu se dit dans le mode. */
  const ecrireLaReponse = async (saisie) => {
    if (!onEcrireLaReponse || !lu || !lu.devis) return { ok: false, erreur: null, definitif: true };
    if (verrou.current) return { ok: false, phrase: TX.gesteEnCours, definitif: false };
    verrou.current = true;
    try {
      return await onEcrireLaReponse(lu.devis.id, saisie);
    } catch (e) {
      return { ok: false, erreur: e, definitif: false };
    } finally {
      verrou.current = false;
    }
  };
  /* Le mode a fini : la fiche reprend sa place ; `phrase` (« modifiée
     entre-temps ») s'affiche sous la réponse, qu'`OpusApp` relit. */
  const reponseEcrite = (phrase) => {
    if (!monte.current) return;
    setModeReponse(false);
    setAvisReponse(phrase || null);
  };

  /* LE DOCUMENT OUVERT, À LA PLACE DE LA FICHE : « ‹ Devis » le ferme (et
     efface son fichier). */
  if (ouvert) {
    return (
      <View style={s.ecran}>
        <Pressable
          onPress={fermerLeDocument}
          accessibilityRole="button"
          accessibilityLabel={TEXTES_DE_L_ECRAN.retourVoix}
          style={({ pressed }) => [s.retour, pressed && APPUI.discret]}
        >
          <Text style={s.retourTexte}>{TEXTES_DE_L_ECRAN.retour}</Text>
        </Pressable>
        {!!avisOuvert && <Text style={s.avisOuvert}>{avisOuvert}</Text>}
        <View style={s.afficheur}>
          <AfficheurPdf key={ouvert} uri={ouvert} onEchec={echecDeLAffichage} />
        </View>
      </View>
    );
  }

  /* LE VOLET DE L'ENVOI, À LA PLACE DU CONTENU DE LA FICHE (§4.5.2) — avant
     la lecture : la fiche qui se RELIT (un document disparu) laisse le refus
     à l'écran jusqu'à « Revenir au devis ». */
  if (envoi.etape !== 'repos') {
    return (
      <View style={s.ecran}>
        <VoletEnvoi contenu={contenuDuVolet(envoi)} onRetour={retourDuVolet} onBouton={toucherUnBouton} />
      </View>
    );
  }

  /* LE MODE « QU’A RÉPONDU VOTRE CLIENT ? », À LA PLACE DU CONTENU DE LA
     FICHE (T37) — seulement sur une fiche LUE. */
  if (modeReponse && lu && lu.devis) {
    return (
      <View style={s.ecran}>
        <ModeDeLaReponse
          reponse={reponseDuClient}
          retourTexte={TEXTES_DE_L_ECRAN.retour}
          retourVoix={TEXTES_DE_L_ECRAN.retourVoix}
          onRetour={fermerLaReponse}
          onEcrire={ecrireLaReponse}
          onFini={reponseEcrite}
        />
      </View>
    );
  }

  if (etat === 'chargement') {
    return (
      <View style={s.ecran}>
        <View style={s.attente}>
          <ActivityIndicator color={C.accent} />
          <Text style={s.meta}>{TX.ficheLecture}</Text>
        </View>
      </View>
    );
  }

  if (etat === 'absent') {
    return (
      <View style={s.ecran}>
        <View style={s.carte}>
          <Text style={s.phrase}>{REFUS_VALIDATION.OP027}</Text>
        </View>
        {!!onRevenir && <BtnOutline label={TX.ficheRevenir} onPress={onRevenir} />}
      </View>
    );
  }

  if (etat === 'echec' || !fiche) {
    return (
      <View style={s.ecran}>
        <View style={s.carte}>
          <Text style={s.titreEchec}>{TX.ficheLectureImpossible}</Text>
          {!!erreur && <Text style={s.phrase}>{erreur}</Text>}
        </View>
        <BtnOutline label={TX.ficheReessayer} onPress={() => setRelire((n) => n + 1)} />
      </View>
    );
  }

  const fond = FOND_PAR_ETAT[fiche.etat] || FOND_PAR_ETAT.valide;
  /* 2c-5a : le document a-t-il été rangé UNE fois au moins (T4, la
     définition de la base : le bloc porte un chemin) ? Jamais rangé : on ne
     note pas de réponse. Et la validité vient du bloc figé. */
  const jamaisRange = !(lu.bloc && lu.bloc.document_chemin);
  const joursDeValidite = Number(lu.bloc && lu.bloc.instantane && lu.bloc.instantane.devis
    ? lu.bloc.instantane.devis.validite_jours : null);
  return (
    <View style={s.ecran}>
      <ScrollView style={s.defile} contentContainerStyle={s.contenu}>
        <View style={s.carte}>
          <View style={s.haut}>
            <Text style={s.numero} numberOfLines={1}>{fiche.titre}</Text>
            <View style={[s.pastille, { backgroundColor: fond }]}>
              <Text style={[s.pastilleTexte, { color: surFond(fond) }]}>{fiche.pastille}</Text>
            </View>
          </View>
          {/* 2c-5a (§5.3) : la validité, à la place de la date (la date
              d'avant tant que le rangement ne se lit pas). */}
          <LigneDeValidite
            reponse={reponseDuClient}
            validiteJours={Number.isInteger(joursDeValidite) ? joursDeValidite : null}
            dateDeRepli={fiche.date}
          />
          {!!fiche.client && <Text style={s.client}>{fiche.client}</Text>}
          <Text style={s.objet}>{fiche.objet}</Text>
          {!!fiche.total && (
            <View style={s.total}>
              <Text style={s.totalLibelle}>{fiche.libelleTotal}</Text>
              <Text style={s.totalMontant}>{fiche.total}</Text>
            </View>
          )}
          {/* 2c-5a (§5.3) : la réponse notée, sous le total, sans appui. */}
          <LigneDeLaReponse reponse={reponseDuClient} jamaisRange={jamaisRange} avis={avisReponse} />
          {/* 2c-5b : la version, UNE ligne sans appui (son bouton est plus bas). */}
          <LigneDeLaVersion reponse={reponseDuClient} />
        </View>
        <Text style={s.phrase}>{TX.ficheFige}</Text>
        {fiche.essai && <Text style={s.phrase}>{TX.ficheEssai}</Text>}
        {fiche.aRanger && <Text style={s.phrase}>{TX.ficheARanger}</Text>}
        {/* 2c-3b-4b (plan v2 §D.5) — LE DOCUMENT : son geste sur l'iPhone, sa
            phrase ailleurs ; son échec SOUS son bouton, en rouge. */}
        {!!doc.phrase && <Text style={doc.reessayer ? s.erreur : s.phrase}>{doc.phrase}</Text>}
        {!!doc.phraseSuivante && <Text style={s.phrase}>{doc.phraseSuivante}</Text>}
        {doc.envoyer && <BtnMain block label={TE.bouton} disabled={occupee} onPress={envoyer} />}
        {!!doc.bouton && <BtnMain block label={doc.bouton} disabled={occupee} onPress={ranger} />}
        {/* 2c-5b : LA NOUVELLE VERSION, ici quand le client a demandé des
            modifications (c'est alors le geste attendu), sinon après la
            réponse : le composant décide de sa place, jamais les deux. */}
        <BoutonDeLaVersion
          enPremier
          reponse={reponseDuClient}
          disabled={occupee}
          onFaire={onFaireUneVersion}
          onOuvrir={onOuvrirLaVersion}
          onNouveauDevis={onNouveauDevis}
        />
        {!!doc.rouvrir && <BtnOutline label={doc.rouvrir} disabled={occupee} onPress={rouvrir} />}
        {doc.reessayer && <BtnOutline label={TX.ficheReessayer} onPress={() => setRelire((n) => n + 1)} />}
        {!!echecDocument && <Text style={s.erreur}>{echecDocument}</Text>}
        {reessayerRouvrir && <BtnOutline label={TE.reessayer} disabled={occupee} onPress={rouvrir} />}
        {/* 2c-5a (§5.3) : « Noter la réponse de votre client » ou « Changer
            la réponse notée », bordé, APRÈS les boutons du document et
            avant « Supprimer » ; absent tant que le document n'a jamais été
            rangé. */}
        <BoutonDeLaReponse reponse={reponseDuClient} jamaisRange={jamaisRange} disabled={occupee} onPress={ouvrirLaReponse} />
        <BoutonDeLaVersion
          reponse={reponseDuClient}
          disabled={occupee}
          onFaire={onFaireUneVersion}
          onOuvrir={onOuvrirLaVersion}
          onNouveauDevis={onNouveauDevis}
        />
        {/* L'ÉCHEC SE LIT AU-DESSUS DU BOUTON (relecture ÉCRAN-2 de 2c-3b-4a,
            mesuré à 320 × 568) : posé dessous, il tombait sous la barre
            d'onglets, coupé ou invisible, et seule la pastille changeait. */}
        {!!echec && <Text style={s.erreur}>{echec}</Text>}
        <Pressable
          onPress={ouvrirFeuille}
          disabled={occupe}
          accessibilityRole="button"
          accessibilityLabel={TX.supprimer}
          accessibilityState={{ disabled: occupe, busy: occupe }}
          style={({ pressed }) => [s.supprimer, pressed && APPUI.plein]}
        >
          <Text style={s.supprimerTexte}>{occupe ? TX.suppressionEnCours : TX.supprimer}</Text>
        </Pressable>
      </ScrollView>
      {feuille && (
        <FeuilleBas titre={TX.suppressionTitre} onFermer={fermerFeuille}>
          <Text style={s.phrase}>{remplirTexte(TX.suppressionCorps, fiche.numero)}</Text>
          {/* 2c-5a (Q4 = A, ECRAN-5) : ce que la suppression ne défait pas —
              l'offre qui court, ou le contrat d'un devis noté accepté. */}
          <PhraseDeLaSuppression reponse={reponseDuClient} />
          <View style={s.boutons}>
            <BtnMain
              block
              ton="danger"
              label={occupe ? TX.suppressionEnCours : TX.suppressionConfirmer}
              disabled={occupe}
              onPress={supprimer}
            />
            <BtnOutline label={TX.suppressionAnnuler} onPress={fermerFeuille} />
          </View>
        </FeuilleBas>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  ecran: { flex: 1, backgroundColor: C.bg },
  defile: { flex: 1 },
  /* La gouttière va dans le CONTENU, jamais dans `style` (lot 7). */
  contenu: { padding: GOUTTIERE, gap: S.md },
  attente: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: S.sm, padding: GOUTTIERE },
  /* Une carte de CONTENU : angle vif. */
  carte: { ...CARTE_PLEINE, gap: S.xs },
  haut: { flexDirection: 'row', alignItems: 'center', gap: S.sm },
  numero: { flex: 1, minWidth: 0, fontFamily: F.oswald6, fontSize: T.sousTitre, color: C.ink },
  /* La pastille de statut FLOTTE : arrondie. Son TEXTE dit l'état, jamais
     la couleur seule. */
  pastille: { paddingHorizontal: S.sm, paddingVertical: S.xs, borderRadius: R.gelule },
  pastilleTexte: { fontFamily: F.oswald6, fontSize: T.micro, letterSpacing: 0.5 },
  client: { fontFamily: F.inter, fontSize: T.corps, color: C.ink, lineHeight: interligne(T.corps) },
  objet: { fontFamily: F.oswald6, fontSize: T.corps, color: C.ink },
  total: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: S.xs,
    paddingTop: S.sm, borderTopWidth: 1, borderTopColor: C.line,
  },
  totalLibelle: { fontFamily: F.inter6, fontSize: T.corps, color: C.ink },
  totalMontant: { fontFamily: F.oswald6, fontSize: T.sousTitre, color: C.ink, fontVariant: ['tabular-nums'] },
  meta: { fontFamily: F.inter, fontSize: T.petit, color: C.muted, lineHeight: interligne(T.petit) },
  phrase: { fontFamily: F.inter, fontSize: T.corps, color: C.ink, lineHeight: interligne(T.corps) },
  titreEchec: { fontFamily: F.oswald6, fontSize: T.corps, color: C.ink },
  erreur: { fontFamily: F.inter, fontSize: T.petit, color: C.bad, lineHeight: interligne(T.petit) },
  /* Le bouton de suppression FLOTTE : arrondi, cible de 44 points par sa
     BOÎTE (jamais `hitSlop`, que le navigateur ignore). */
  supprimer: {
    minHeight: TOUCHE, justifyContent: 'center', alignItems: 'center', marginTop: S.md,
    borderWidth: 1, borderColor: C.bad, borderRadius: R.doux, backgroundColor: C.surface,
  },
  supprimerTexte: { fontFamily: F.oswald6, fontSize: T.petit, color: C.bad },
  boutons: { gap: S.sm, marginTop: S.md },
  /* 2c-3b-4b : le document ouvert — la barre de retour (44 points par sa
     boîte) et l'afficheur, qui prend le reste. */
  retour: { minHeight: TOUCHE, justifyContent: 'center', paddingHorizontal: GOUTTIERE, backgroundColor: C.surface },
  retourTexte: { fontFamily: F.oswald6, fontSize: T.corps, color: C.accent2 },
  afficheur: { flex: 1 },
  /* L'avis d'un document rouvert dont seule la taille a été comparée : une
     ligne, sous la barre de retour, au-dessus du document. */
  avisOuvert: {
    fontFamily: F.inter, fontSize: T.petit, color: C.ink, lineHeight: interligne(T.petit),
    paddingHorizontal: GOUTTIERE, paddingVertical: S.sm, backgroundColor: C.surface,
  },
});
