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
 * CE QU'ELLE N'A PAS EN 4a, exprès : « Rouvrir le document » et « Ranger le
 * document » (2c-3b-4b), ni rien qui les promette. Un devis « à ranger » le
 * dit par sa pastille et par une phrase de FAIT, sans geste.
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
  View, Text, ScrollView, Pressable, ActivityIndicator, StyleSheet,
} from 'react-native';
import {
  C, F, T, S, R, GOUTTIERE, CARTE_PLEINE, TOUCHE, APPUI, interligne, surFond,
} from '../theme';
import { BtnMain, BtnOutline } from '../components/ui';
import FeuilleBas from '../components/FeuilleBas';
import { FOND_PAR_ETAT } from './DevisScreen';
import * as api from '../lib/api';
import * as retour from '../lib/retour';
import { messageClair, REFUS_VALIDATION } from '../lib/erreurs';
import {
  TEXTES_DE_LA_VALIDATION, ficheDuDevisValide, issueDeLaSuppression, remplirTexte,
} from '../lib/devis';
import { effacerLesFichiersDuDevis } from '../lib/devis-pdf';

const TX = TEXTES_DE_LA_VALIDATION;

export default function FicheDevisValide({ devis, onSupprime, onRevenir }) {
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
  const [feuille, setFeuille] = useState(false);
  const [occupe, setOccupe] = useState(false);
  const [echec, setEchec] = useState(null);
  /* Après un échec au DEVIS (le document est parti, le devis reste) : la
     fiche passe à « Document à ranger », quoi qu'ait dit « Mes devis ». */
  const [aRangerForce, setARangerForce] = useState(false);
  const verrou = useRef(false);
  const monte = useRef(true);
  useEffect(() => () => { monte.current = false; }, []);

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
      setReponse({ cle: ici, etat: 'pret', lu: r, erreur: null });
    }, (e) => {
      if (!vivant) return;
      setReponse({ cle: ici, etat: 'echec', lu: null, erreur: messageClair(e, 'Ce devis', { rienAffiche: true }) });
    });
    return () => { vivant = false; };
  }, [id, relire]);

  const fiche = lu ? ficheDuDevisValide({
    devis: lu.devis, bloc: lu.bloc, etatLu: aRangerForce ? 'a_ranger' : (devis && devis.etatLu) || null,
  }) : null;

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
    verrou.current = true;
    setOccupe(true);
    retour.decision();
    const numero = lu.devis.numero || null;
    let r;
    try {
      r = await api.supprimerDevisValide({ devisId: lu.devis.id, generation: lu.devis.generation });
    } catch (e) {
      r = { ok: false, etape: 'document', erreur: e };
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
});
