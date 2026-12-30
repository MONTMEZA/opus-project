/**
 * LA NOUVELLE VERSION D'UN DEVIS, SUR LA FICHE D'UN DEVIS VALIDÉ (étape
 * 2c-5b ; le plan : docs/travail-2c-5/construction-2c-5b/PLAN-2C-5B.md).
 *
 * UN DEVIS VALIDÉ NE CHANGE JAMAIS. Quand le client demande une modification,
 * la BASE recopie ce devis en un brouillon relié à lui (`refaire_devis`) ; ce
 * brouillon se modifie, se valide, et prend SON numéro et la date de ce
 * jour-là. L'ancien reste tel qu'il a été validé, et l'offre qu'il fait
 * court toujours : la confirmation le dit avant de préparer quoi que ce soit.
 *
 * POURQUOI UN FICHIER À PART, et pas la suite de `ReponseDuDevis.js` : un
 * contrôle (2c-5a.k) y refuse toute feuille — le mode de la réponse est déjà
 * plein écran — et la confirmation en est une. Et la fiche
 * (`FicheDevisValide.js`) ne gagne ni effet, ni état, ni appel à la base :
 * tout ce que ce geste demande vit ici, et l'écriture passe par un rappel
 * d'`OpusApp` (`onFaire`), comme la réponse du client.
 *
 * CE QUE CE FICHIER EXPORTE :
 *   - `LigneDeLaVersion` : UNE ligne courte dans la carte, sans appui (une
 *     ligne appuyable de 44 points poussait « Envoyer à votre client » sous
 *     la barre d'onglets à 320 × 568 — mesuré) ;
 *   - `BoutonDeLaVersion` : « Faire une nouvelle version », « Ouvrir la
 *     nouvelle version », ou la phrase d'un devis noté accepté ; il tient SON
 *     état — la feuille de confirmation, l'attente, l'échec. Posé DEUX fois
 *     sur la fiche, il ne se montre qu'à SA place (`versionEnPremier`) :
 *     juste après « Envoyer » quand le client a demandé des modifications,
 *     sinon après la réponse.
 *
 * LA FEUILLE RESTE OUVERTE PENDANT L'APPEL, la croix et le voile inertes
 * (la forme de la suppression) : sous une `Modal`, la barre de retour
 * d'Opus ne se touche pas — on ne quitte pas la fiche au milieu d'une
 * préparation qui, à la fin, OUVRE un écran. `OpusApp` garde quand même la
 * seconde porte : la fiche quittée malgré tout, rien ne s'ouvre, un bandeau
 * le dit (`quittee`).
 *
 * CE QUI N'EST JAMAIS FAIT ICI : décider si une version est permise, juger une
 * date avec l'horloge du téléphone, ou dire « rien n'a été préparé » quand on
 * ne sait pas. Tout se LIT dans le rangement rendu par la base et dans
 * l'issue de l'appel (`reponse-devis.js`, que `verifier-devis` fait
 * tourner).
 */
import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import {
  C, F, T, S, interligne,
} from '../theme';
import { BtnMain, BtnOutline } from './ui';
import FeuilleBas from './FeuilleBas';
import * as retour from '../lib/retour';
import {
  TEXTES_DE_LA_REPONSE, rangementLu, boutonDeLaVersion, corpsDeLaVersion, ligneDeLaVersion, numeroDeLaVersion,
  versionAOuvrir, versionEnPremier, issueDeLaVersion,
} from '../lib/reponse-devis';

const TR = TEXTES_DE_LA_REPONSE;

/** Le rangement LU, ou `null` (pas encore lu, ou illisible) : sur un état
 *  qu'on ne connaît pas, ni ligne ni bouton. */
function leRangementDe(reponse) {
  return reponse && reponse.etat === 'lu' ? rangementLu(reponse.rangement) : null;
}

/** LA LIGNE DE LA CARTE : « Nouvelle version en cours. », « Une version plus
 *  récente existe. », ou « Fait suite au n° … du … » — ou rien ; et d'abord
 *  l'ancien devis noté ACCEPTÉ, sur la fiche de sa version (ED-3). */
export function LigneDeLaVersion({ reponse = null }) {
  const ligne = ligneDeLaVersion(leRangementDe(reponse));
  if (!ligne) return null;
  return <Text style={s.ligne}>{ligne}</Text>;
}

/**
 * LE BOUTON, ET CE QUI LE SUIT.
 *
 * `reponse` : `{ id, etat, rangement }`, posé par `OpusApp` pour CE devis.
 * `onFaire(id)` rend l'issue de `issueDeLaVersion` (jamais une exception ;
 * une exception se dit quand même) ; `onOuvrir({ id, statut, numero })`
 * ouvre la version par la porte unique ; `onNouveauDevis()` ouvre un devis
 * vide, après un refus dont c'est la suite.
 */
export function BoutonDeLaVersion({
  reponse = null, enPremier = false, disabled = false, onFaire, onOuvrir, onNouveauDevis,
}) {
  const rangement = leRangementDe(reponse);
  const quoi = boutonDeLaVersion(rangement);
  /* La confirmation OUVERTE : le corps qu'elle montrait à son ouverture, ou
     `null`. Il sert si le rangement relu pendant l'appel n'en a plus (la
     version existe déjà). */
  const [feuille, setFeuille] = useState(null);
  const [occupe, setOccupe] = useState(false);
  /* Ce qu'a répondu la dernière tentative : `{ phrase, definitif,
     nouveauDevis }`. Il part avec la place du bouton : ouvrir la réponse, le
     document ou l'envoi remplace le contenu de la fiche. */
  const [echec, setEchec] = useState(null);
  /* Un geste à la fois : deux appuis rapprochés partiraient tous les deux
     avant le rendu suivant (une référence, pas l'état). */
  const enCours = useRef(false);

  const demander = () => {
    const corps = corpsDeLaVersion(rangement);
    if (!corps) return;
    setEchec(null);
    setFeuille(corps);
  };
  /* La croix, le voile et « Annuler » : inertes pendant l'appel. */
  const fermer = () => {
    if (enCours.current) return;
    setFeuille(null);
  };

  /* « PRÉPARER LA NOUVELLE VERSION », et « Réessayer », qui rouvre la feuille
     sur l'attente. La feuille se ferme AVANT que la version s'ouvre. */
  const preparer = async () => {
    if (enCours.current || !reponse) return;
    enCours.current = true;
    setEchec(null);
    setFeuille((f) => f || corpsDeLaVersion(rangement));
    setOccupe(true);
    retour.decision();
    retour.annoncer(TR.versionAttente);
    let issue;
    try {
      issue = await onFaire(reponse.id);
    } catch (e) {
      issue = issueDeLaVersion({ error: e });
    }
    enCours.current = false;
    setOccupe(false);
    setFeuille(null);
    /* La fiche n'est plus là : `OpusApp` l'a dit en bandeau, rien ne s'ouvre. */
    if (issue && issue.quittee) return;
    if (issue && issue.ok === true) {
      retour.reussite();
      onOuvrir({ id: issue.id, statut: issue.statut });
      return;
    }
    const phrase = (issue && issue.phrase) || TR.versionCoupure;
    setEchec({ phrase, definitif: !!(issue && issue.definitif), nouveauDevis: !!(issue && issue.nouveauDevis) });
    retour.echec();
    retour.annoncer(phrase);
  };

  if (!feuille && (!quoi || versionEnPremier(rangement) !== enPremier)) return null;
  const version = quoi === 'ouvrir' ? versionAOuvrir(rangement) : null;
  const numero = quoi === 'ouvrir' ? numeroDeLaVersion(rangement) : null;
  /* Une version relue après une coupure RÉPOND à l'échec : elle s'ouvre, et
     « Opus ne sait pas… » n'est plus vrai. */
  const dit = quoi === 'ouvrir' ? null : echec;
  return (
    <>
      {/* L'échec AU-DESSUS du bouton (la règle de la suppression : dessous, il
          tombait sous la barre d'onglets). « Réessayer » seulement quand
          recommencer peut réussir ; « Nouveau devis » quand c'est la suite
          que dit la phrase de la base. */}
      {!!dit && <Text style={s.erreur} accessibilityLiveRegion="polite">{dit.phrase}</Text>}
      {!!dit && dit.nouveauDevis && <BtnOutline label="Nouveau devis" disabled={disabled} onPress={onNouveauDevis} />}
      {!!dit && !dit.definitif && quoi === 'faire' && <BtnOutline label="Réessayer" disabled={disabled} onPress={preparer} />}
      {!dit && quoi === 'faire' && <BtnOutline label={TR.faireVersion} disabled={disabled} onPress={demander} />}
      {!dit && quoi === 'pasDeVersion' && <Text style={s.phrase}>{TR.pasDeVersion}</Text>}
      {!!numero && <Text style={s.ligne}>{numero}</Text>}
      {!!version && <BtnOutline label={TR.ouvrirVersion} disabled={disabled} onPress={() => onOuvrir(version)} />}
      {!!feuille && (
        <FeuilleBas titre={TR.versionTitre} onFermer={fermer}>
          <Text style={s.phrase}>{corpsDeLaVersion(rangement) || feuille}</Text>
          <View style={s.boutons}>
            <BtnMain block label={occupe ? TR.versionAttente : TR.versionOui} disabled={occupe} onPress={preparer} />
            <BtnOutline label={TR.annuler} disabled={occupe} onPress={fermer} />
          </View>
        </FeuilleBas>
      )}
    </>
  );
}

const s = StyleSheet.create({
  ligne: { fontFamily: F.inter, fontSize: T.petit, color: C.ink, lineHeight: interligne(T.petit) },
  phrase: { fontFamily: F.inter, fontSize: T.corps, color: C.ink, lineHeight: interligne(T.corps) },
  erreur: { fontFamily: F.inter, fontSize: T.petit, color: C.bad, lineHeight: interligne(T.petit) },
  boutons: { gap: S.sm, marginTop: S.md },
});
