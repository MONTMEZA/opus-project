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
  View, Text, ScrollView, Pressable, ActivityIndicator, Platform, StyleSheet,
} from 'react-native';
import {
  C, F, T, S, R, GOUTTIERE, CARTE_PLEINE, TOUCHE, APPUI, interligne, surFond,
} from '../theme';
import { BtnMain, BtnOutline } from '../components/ui';
import FeuilleBas from '../components/FeuilleBas';
/* 2c-3b-4b : l'afficheur du document rangé, écrit SANS extension (Metro
   prend la variante de la plateforme, K12) — il ne s'ouvre que sur l'iPhone. */
import AfficheurPdf from '../components/AfficheurPdf';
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

const TX = TEXTES_DE_LA_VALIDATION;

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
 */
export default function FicheDevisValide({
  devis, onSupprime, onRevenir, aRanger = null, onDocumentRange = null,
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
  /* Un document ouvert ne survit pas à la fiche : il porte le nom et
     l'adresse d'un client. */
  useEffect(() => () => {
    monte.current = false;
    try { effacerLesDocumentsOuverts(); } catch (e) { /* ne lève jamais */ }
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
     phrase ailleurs — jamais un bouton qui ne mènerait nulle part. */
  const surIphone = Platform.OS === 'ios';
  const etatDuGeste = aRangerForce ? 'a_ranger' : etatDuDocument;
  let doc = { geste: null, bouton: null, phrase: null, reessayer: false };
  if (etatDuGeste === 'range') {
    doc = surIphone ? { ...doc, geste: 'rouvrir', bouton: TX.rouvrir } : { ...doc, phrase: TX.ouvrirSurIphone };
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

  /* L'échec d'un geste du document : sous son bouton, en rouge, annoncé. */
  const direEchecDocument = useCallback((phrase) => {
    if (!monte.current) return;
    setEchecDocument(phrase);
    retour.echec();
    retour.annoncer(phrase);
  }, []);

  /* « ROUVRIR LE DOCUMENT » (plan v2 §D.5) : une adresse signée NEUVE, le
     fichier téléchargé, sa taille comparée à celle qui a été rangée ;
     l'afficheur reçoit le CHEMIN LOCAL. */
  const rouvrir = useCallback(async () => {
    if (verrou.current || !lu || !lu.devis || !lu.bloc) return;
    verrou.current = true;
    setGeste('rouvrir');
    setEchecDocument(null);
    try {
      const a = await api.adresseDuDocument(lu.devis.proId, lu.devis.id);
      if (!a || a.ok !== true) { direEchecDocument(TX.telechargementImpossible); return; }
      const o = await ouvrirLeDocumentRange({ url: a.url, devisId: lu.devis.id, octetsAttendus: octetsDuBloc(lu.bloc) });
      if (!o || o.ok !== true) {
        direEchecDocument(o && o.raison === 'taille' ? TX.documentAbsent : TX.telechargementImpossible);
        return;
      }
      /* La fiche est partie pendant le téléchargement (une déconnexion la
         démonte, ou l'artisan l'a quittée) : le fichier arrivé ensuite ne
         reste pas — il porte le nom et l'adresse d'un client (relecture
         SECURITE-1). */
      if (monte.current) setOuvert(o.uri);
      else effacerLeDocumentOuvert(o.uri);
    } finally {
      verrou.current = false;
      if (monte.current) setGeste(null);
    }
  }, [lu, direEchecDocument]);

  /* Le document ouvert se ferme : son fichier est effacé. */
  const fermerLeDocument = useCallback(() => {
    try { effacerLesDocumentsOuverts(); } catch (e) { /* ne lève jamais */ }
    setOuvert(null);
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
        <View style={s.afficheur}>
          <AfficheurPdf key={ouvert} uri={ouvert} onEchec={echecDeLAffichage} />
        </View>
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
          {!!fiche.date && <Text style={s.meta}>{fiche.date}</Text>}
          {!!fiche.client && <Text style={s.client}>{fiche.client}</Text>}
          <Text style={s.objet}>{fiche.objet}</Text>
          {!!fiche.total && (
            <View style={s.total}>
              <Text style={s.totalLibelle}>{fiche.libelleTotal}</Text>
              <Text style={s.totalMontant}>{fiche.total}</Text>
            </View>
          )}
        </View>
        <Text style={s.phrase}>{TX.ficheFige}</Text>
        {fiche.essai && <Text style={s.phrase}>{TX.ficheEssai}</Text>}
        {fiche.aRanger && <Text style={s.phrase}>{TX.ficheARanger}</Text>}
        {/* 2c-3b-4b (plan v2 §D.5) — LE DOCUMENT : son geste sur l'iPhone, sa
            phrase ailleurs ; son échec SOUS son bouton, en rouge. */}
        {!!doc.phrase && <Text style={doc.reessayer ? s.erreur : s.phrase}>{doc.phrase}</Text>}
        {!!doc.bouton && (
          <BtnMain
            block
            label={doc.bouton}
            disabled={!!geste || occupe}
            onPress={doc.geste === 'rouvrir' ? rouvrir : ranger}
          />
        )}
        {doc.reessayer && <BtnOutline label={TX.ficheReessayer} onPress={() => setRelire((n) => n + 1)} />}
        {!!echecDocument && <Text style={s.erreur}>{echecDocument}</Text>}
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
});
