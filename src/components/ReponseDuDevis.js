/**
 * LA RÉPONSE DU CLIENT, SUR LA FICHE D'UN DEVIS VALIDÉ (étape 2c-5a,
 * cahier 2c-5 v2 §5.3, §5.4 ; T20, T37).
 *
 * POURQUOI UN FICHIER À PART : la fiche (`FicheDevisValide.js`) est FIGÉE
 * par deux contrôles de `verifier-devis` (4b.17, l'ordre de ses boutons ;
 * 4b.19, ses effets, ses `api.<nom>` et ses imports). Le cahier ne lui
 * permet qu'UN import de plus — celui-ci — et AUCUN effet ni aucun appel à
 * la base de plus : tout ce que la réponse demande vit donc ici, et les
 * ÉCRITURES passent par des rappels d'`OpusApp` (comme la suppression),
 * qui rendent la ligne écrite (T20).
 *
 * CE QUE CE FICHIER EXPORTE, ET POURQUOI CHAQUE MORCEAU EST À SA PLACE :
 *   - `LigneDeValidite` (par défaut) et `LigneDeLaReponse` : les deux
 *     LIGNES de la carte, sans appui (ECRAN-7 : un bloc appuyable poussait
 *     « Envoyer à votre client » sous la barre d'onglets à 320 × 568) — la
 *     validité, à la place de la date, puis la réponse notée, sous le
 *     total ;
 *   - `BoutonDeLaReponse` : « Noter la réponse de votre client » ou
 *     « Changer la réponse notée », un bouton bordé, ABSENT tant que le
 *     document n'a jamais été rangé (T4 : un devis jamais rangé n'a pas pu
 *     être donné au client) ;
 *   - `PhraseDeLaSuppression` : ce que la confirmation de suppression dit
 *     en plus (Q4 = A, ECRAN-5) — jamais « votre client peut encore
 *     l'accepter » sur un devis noté accepté ;
 *   - `ModeDeLaReponse` : « Qu’a répondu votre client ? », en PLEIN ÉCRAN à
 *     la place du contenu de la fiche (T37), « ‹ Devis » en haut,
 *     « Enregistrer » dans un pied FIXE. Aucun champ à taper, donc aucun
 *     clavier ; le calendrier EN LIGNE, jamais une feuille dans une feuille
 *     (deux `Modal` empilées laissent un voile qui avale les touches) ; les
 *     confirmations aussi, sans `Modal` : leur PHRASE (et celle d'un refus)
 *     au bout de ce qui défile, leurs BOUTONS seuls dans le pied — en texte
 *     agrandi sur un petit iPhone, une phrase posée dans le pied fixe
 *     poussait ses boutons hors de l'écran (relecture E-2, mesuré par une
 *     simulation au navigateur).
 *
 * CE QUI N'EST JAMAIS FAIT ICI : calculer la case, la fin de validité ou
 * les bornes d'un accord. Tout se LIT dans le `rangement` rendu par la base
 * (`reponse-devis.js`, que `verifier-devis` fait tourner) — le jour
 * « d'aujourd'hui » compris, qui est celui de la BASE (le jour de Paris),
 * jamais celui de l'horloge du téléphone.
 *
 * `reponse` (posée par `OpusApp`) : `{ etat, rangement }` — `etat` vaut
 * `'lecture'` (rien n'est encore lu : on ne dit rien), `'lu'` ou
 * `'illisible'` (la ligne dit qu'elle n'a pas pu être lue, sans inventer).
 */
import React, { useRef, useState } from 'react';
import {
  View, Text, ScrollView, Pressable, StyleSheet,
} from 'react-native';
import {
  C, F, T, S, R, GOUTTIERE, TOUCHE, APPUI, interligne,
} from '../theme';
import { BtnMain, BtnOutline, Option } from './ui';
import { Calendrier } from './Calendrier';
import * as retour from '../lib/retour';
import { messageClair } from '../lib/erreurs';
import {
  TEXTES_DE_LA_REPONSE, SUITES, FACONS, ligneDeValidite, ligneDeLaReponse, boutonDeLaReponse,
  etatInitialDeLaReponse, bornesDuCalendrier, hierPermis, jourDeLAccord, manqueDeLaReponse, accordTardif,
  phraseTardif, confirmationDuChangement, confirmationDuRetrait, phraseDeLaSuppression, rangementLu,
  reponseDansLeRangement, avertissementAccepteAvecVersion,
} from '../lib/reponse-devis';

const TR = TEXTES_DE_LA_REPONSE;
/* Les deux textes de la barre de retour sont ceux de l'aperçu et du volet
   (« ‹ Devis ») : écrits une fois, dans `etapes-apercu.js`, et passés par
   la fiche — ce fichier ne les réécrit pas. */

/** Le rangement de la réponse, LU (ou `null` quand on ne sait pas encore,
 *  ou qu'il n'a pas pu se lire). */
function leRangementDe(reponse) {
  return reponse && reponse.etat === 'lu' ? rangementLu(reponse.rangement) : null;
}

/**
 * LA PREMIÈRE LIGNE DE LA CARTE (§5.3) : la validité — « Validé le … ·
 * valable jusqu’au … (30 jours) », « Validité finie le … », ou, sur un
 * devis noté accepté ou refusé, « Validé le … (valable 30 jours) ». Elle
 * prend la place de la ligne « Validé le … » d'avant 2c-5a (c'est la même
 * date, avec sa fin) ; `dateDeRepli`, cette ligne d'avant, reste tant que
 * le rangement ne s'est pas lu — un rangement illisible ne fait pas
 * disparaître la date du devis. `validiteJours` vient du bloc figé.
 */
export default function LigneDeValidite({ reponse = null, validiteJours = null, dateDeRepli = null }) {
  const r = leRangementDe(reponse);
  const validite = (r && ligneDeValidite(r, validiteJours)) || dateDeRepli;
  if (!validite) return null;
  return <Text style={s.meta}>{validite}</Text>;
}

/**
 * LA SECONDE LIGNE DE LA CARTE (§5.3), sous le total : la réponse notée —
 * « Aucune réponse notée », « Vous l’avez noté accepté le … », « Vous
 * pourrez noter sa réponse quand le document de ce devis sera rangé. » ;
 * `nonLue` quand le rangement n'a pas pu se lire ; rien pendant la lecture.
 * Puis ce que le mode a laissé à dire en revenant (`avis` : « modifiée
 * entre-temps »).
 */
export function LigneDeLaReponse({ reponse = null, jamaisRange = false, avis = null }) {
  const r = leRangementDe(reponse);
  let ligne = null;
  if (r) ligne = ligneDeLaReponse(r, { jamaisRange });
  else if (reponse && reponse.etat === 'illisible') ligne = TR.nonLue;
  return (
    <>
      {!!ligne && <Text style={s.ligne}>{ligne}</Text>}
      {!!avis && <Text style={s.ligne} accessibilityLiveRegion="polite">{avis}</Text>}
    </>
  );
}

/** « Noter la réponse de votre client » / « Changer la réponse notée » —
 *  ou rien (le document jamais rangé, le rangement pas lu). */
export function BoutonDeLaReponse({
  reponse = null, jamaisRange = false, disabled = false, onPress,
}) {
  const libelle = boutonDeLaReponse(leRangementDe(reponse), { jamaisRange });
  if (!libelle) return null;
  return <BtnOutline label={libelle} disabled={disabled} onPress={onPress} />;
}

/** Ce que la confirmation de suppression dit EN PLUS du corps de 2c-3b-4a
 *  (Q4 = A, ECRAN-5) — ou rien (refusé, validité finie, rangement pas lu). */
export function PhraseDeLaSuppression({ reponse = null }) {
  const phrase = phraseDeLaSuppression(leRangementDe(reponse));
  if (!phrase) return null;
  return <Text style={s.phrase}>{phrase}</Text>;
}

/**
 * « QU’A RÉPONDU VOTRE CLIENT ? » (§5.4, T37).
 *
 * `onEcrire(saisie)` (le rappel d'`OpusApp`, par la fiche) : `saisie` vaut
 * `{ suite, accordLe, accordMoyen }` pour noter ou changer, `{ retirer:
 * true }` pour retirer ; il rend l'issue de `issueDeLaReponse` :
 * `{ ok: true, reponse }`, `{ ok: false, entreTemps: true }`, `{ ok: false,
 * existeDeja: true }` ou `{ ok: false, erreur, definitif }` — jamais une
 * exception (un refus inattendu se dit quand même).
 * `onFini(phrase)` : la fiche reprend sa place, et la phrase est annoncée.
 */
export function ModeDeLaReponse({
  reponse = null, retourTexte, retourVoix, onRetour, onEcrire, onFini,
}) {
  const rangement = leRangementDe(reponse);
  const deja = rangement && rangement.suite && typeof rangement.suite === 'object' ? rangement.suite : null;
  /* AUCUNE RÉPONSE PRÉ-CHOISIE (§5.4) : ni la suite, ni le jour — jamais
     « Aujourd’hui » d'avance —, ni la façon. Même pour CHANGER une réponse :
     on dit à nouveau ce qu'a répondu le client, plutôt que de valider d'un
     appui distrait ce qui était noté. */
  const [choix, setChoix] = useState(etatInitialDeLaReponse);
  /* `null`, `'ecriture'` (« Enregistrement… », le mode ne se ferme pas),
     ou une CONFIRMATION en attente : `{ genre, phrase, bouton }`. */
  const [attente, setAttente] = useState(null);
  /* Ce que le mode dit sous ses choix : ce qui manque, un refus de la base
     (OP035, sans « Réessayer » : la même écriture rendrait le même refus),
     une coupure (avec « Réessayer »). */
  const [message, setMessage] = useState(null);
  /* Un geste à la fois : deux appuis rapprochés partiraient tous les deux
     avant le rendu suivant (une référence, pas l'état). */
  const enCours = useRef(false);
  /* CE QUI DÉFILE, et la demande d'en montrer le BOUT au prochain
     changement de taille (relecture E-2) : la phrase d'une confirmation ou
     d'un refus y arrive, sous les choix ; sans le défilement, elle naîtrait
     hors de la vue. Une référence et `onContentSizeChange` — aucun effet
     (2c-5a.k). */
  const defile = useRef(null);
  const versLeBas = useRef(false);

  const bornes = bornesDuCalendrier(rangement);
  const hierOuvert = hierPermis(rangement);
  const accordLe = choix.suite === 'accepte' ? jourDeLAccord(rangement, choix) : null;
  const ecriture = attente === 'ecriture';
  /* 2c-5b : un AUTRE devis du même travail est en jeu — une nouvelle version de
     CE devis encore en brouillon (tant qu'il est noté accepté, la base
     refusera de la valider, OP036), une version déjà validée, ou l'ancien,
     lui-même noté accepté (relecture ED-3). */
  const versionBloquee = avertissementAccepteAvecVersion(rangement);

  const poser = (patch) => {
    if (enCours.current || ecriture) return;
    setMessage(null);
    setAttente(null);
    setChoix((c) => ({ ...c, ...patch }));
  };

  /* L'ÉCRITURE ELLE-MÊME — après les confirmations. */
  const ecrire = async (saisie) => {
    if (enCours.current) return;
    enCours.current = true;
    setAttente('ecriture');
    setMessage(null);
    let issue;
    try {
      issue = await onEcrire(saisie);
    } catch (e) {
      issue = { ok: false, erreur: e, definitif: false };
    }
    enCours.current = false;
    if (issue && issue.ok === true) {
      setAttente(null);
      retour.reussite();
      /* L'ANNONCE (§5.4) : la ligne que la fiche va montrer, tirée de la
         ligne RENDUE par l'écriture (T20) — la même règle que la fiche. */
      const apres = reponseDansLeRangement(rangement, issue.reponse || null);
      const ligne = apres ? ligneDeLaReponse(apres) : null;
      if (ligne) retour.annoncer(ligne);
      if (onFini) onFini(null);
      return;
    }
    setAttente(null);
    if (issue && issue.entreTemps) {
      /* « Modifiée entre-temps » : la fiche reprend sa place et se relit
         (par `OpusApp`), la phrase le dit. */
      retour.avertissement();
      if (onFini) onFini(TR.entreTemps);
      return;
    }
    if (issue && issue.existeDeja) {
      retour.avertissement();
      if (onFini) onFini(TR.entreTemps);
      return;
    }
    const definitif = !!(issue && issue.definitif);
    /* Une phrase déjà écrite (le verrou du devis tenu par un autre geste :
       `gesteEnCours`) se dit telle quelle ; sinon `messageClair`, qui
       connaît OP035 et la coupure réseau. */
    const phrase = issue && issue.phrase ? issue.phrase : messageClair(issue ? issue.erreur : null, 'La réponse de votre client');
    versLeBas.current = true;
    setMessage({ texte: phrase, reessayer: !definitif, saisie });
    retour.echec();
    retour.annoncer(phrase);
  };

  /* « ENREGISTRER » : n'écrit rien tant qu'un choix manque — une ligne dit
     lequel ; puis les confirmations, dans l'ordre : changer un « Accepté »
     (`changerAccepte`), un accord après la fin de validité (`tardif`,
     Q3 = A). */
  const enregistrer = () => {
    if (enCours.current || ecriture) return;
    const manque = manqueDeLaReponse(rangement, choix);
    if (manque) {
      versLeBas.current = true;
      setMessage({ texte: manque, reessayer: false });
      retour.echec();
      retour.annoncer(manque);
      return;
    }
    const saisie = {
      suite: choix.suite,
      accordLe: choix.suite === 'accepte' ? accordLe : null,
      accordMoyen: choix.suite === 'accepte' ? choix.accordMoyen : null,
    };
    if (deja && deja.suite === 'accepte') {
      const phrase = confirmationDuChangement(rangement);
      if (phrase) {
        versLeBas.current = true;
        setAttente({ genre: 'changer', phrase, bouton: TR.confirmerChangement, saisie });
        retour.annoncer(phrase);
        return;
      }
    }
    if (saisie.suite === 'accepte' && accordTardif(rangement, saisie.accordLe)) {
      const phrase = phraseTardif(rangement, saisie.accordLe);
      versLeBas.current = true;
      setAttente({ genre: 'tardif', phrase, bouton: TR.confirmerTardif, saisie });
      retour.annoncer(phrase);
      return;
    }
    ecrire(saisie);
  };

  /* Une confirmation confirmée : la suivante s'il y en a une (un
     « Accepté » changé pour un accord tardif passe par les deux), sinon
     l'écriture. */
  const confirmer = () => {
    if (!attente || attente === 'ecriture') return;
    if (attente.genre === 'retirer') { ecrire({ retirer: true }); return; }
    if (attente.genre === 'changer' && attente.saisie && attente.saisie.suite === 'accepte'
      && accordTardif(rangement, attente.saisie.accordLe)) {
      const phrase = phraseTardif(rangement, attente.saisie.accordLe);
      versLeBas.current = true;
      setAttente({ genre: 'tardif', phrase, bouton: TR.confirmerTardif, saisie: attente.saisie });
      retour.annoncer(phrase);
      return;
    }
    ecrire(attente.saisie);
  };

  /* « Retirer la réponse notée » : la confirmation nomme la case RÉELLE
     où ira le devis, lue dans `zone_sans_reponse` (ECRAN-4). */
  const demanderLeRetrait = () => {
    if (enCours.current || ecriture) return;
    const phrase = confirmationDuRetrait(rangement);
    if (!phrase) return;
    setMessage(null);
    versLeBas.current = true;
    setAttente({ genre: 'retirer', phrase, bouton: TR.confirmerRetrait });
    retour.annoncer(phrase);
  };

  const annuler = () => {
    if (ecriture) return;
    setAttente(null);
  };

  const confirmation = attente && attente !== 'ecriture' ? attente : null;

  return (
    <View style={s.mode}>
      <Pressable
        onPress={ecriture ? undefined : onRetour}
        disabled={ecriture}
        accessibilityRole="button"
        accessibilityLabel={retourVoix}
        accessibilityState={{ disabled: ecriture }}
        style={({ pressed }) => [s.retour, pressed && APPUI.discret]}
      >
        <Text style={s.retourTexte}>{retourTexte}</Text>
      </Pressable>
      <ScrollView
        ref={defile}
        style={s.defile}
        contentContainerStyle={s.contenu}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={() => {
          if (!versLeBas.current) return;
          versLeBas.current = false;
          try { if (defile.current) defile.current.scrollToEnd({ animated: true }); } catch (e) { /* rien à défiler */ }
        }}
      >
        <Text style={s.titre} accessibilityRole="header">{TR.titre}</Text>
        {SUITES.map((k) => (
          <Option key={k} choisi={choix.suite === k} libelle={TR.choix[k]} onPress={() => poser({ suite: k })} />
        ))}
        {choix.suite === 'accepte' && (
          <View style={s.bloc}>
            {!!versionBloquee && <Text style={s.phrase}>{versionBloquee}</Text>}
            <Text style={s.question}>{TR.quand}</Text>
            <Option
              choisi={choix.quand === 'aujourdhui'}
              libelle={TR.quandChoix.aujourdhui}
              onPress={() => poser({ quand: 'aujourdhui' })}
            />
            {hierOuvert ? (
              <Option choisi={choix.quand === 'hier'} libelle={TR.quandChoix.hier} onPress={() => poser({ quand: 'hier' })} />
            ) : (
              /* « Hier » FERMÉ quand le devis a été validé aujourd'hui
                 (ECRAN-21) : une rangée qu'on ne touche pas, sa phrase
                 dessous — jamais un choix qui ne mènerait à rien. */
              <View style={s.ferme} accessibilityState={{ disabled: true }}>
                <View style={s.rondFerme} />
                <View style={s.fermeTextes}>
                  <Text style={s.fermeLibelle}>{TR.quandChoix.hier}</Text>
                  <Text style={s.aide}>{TR.hierFerme}</Text>
                </View>
              </View>
            )}
            <Option
              choisi={choix.quand === 'autre'}
              libelle={TR.quandChoix.autre}
              onPress={() => poser({ quand: 'autre' })}
            />
            {choix.quand === 'autre' && (
              /* LA GRILLE EN LIGNE (T37), bornée par le jour du devis et
                 par aujourd'hui (le jour de la base), ouverte sur le mois de
                 la borne haute. */
              <Calendrier
                debut={choix.autreDate}
                fin={null}
                minimum={bornes.minimum}
                maximum={bornes.maximum}
                onJour={(iso) => poser({ autreDate: iso })}
              />
            )}
            <Text style={s.question}>{TR.facon}</Text>
            {FACONS.map((k) => (
              <Option
                key={k}
                choisi={choix.accordMoyen === k}
                libelle={TR.faconChoix[k]}
                onPress={() => poser({ accordMoyen: k })}
              />
            ))}
            {choix.accordMoyen === 'oral' && <Text style={s.phrase}>{TR.oral}</Text>}
          </View>
        )}
        <Text style={s.aide}>{TR.aide}</Text>
        {!!deja && (
          <BtnOutline label={TR.retirerLaReponse} disabled={ecriture} onPress={demanderLeRetrait} />
        )}
        {/* CE QUE LE MODE DIT AVANT D'ÉCRIRE, AU BOUT DE CE QUI DÉFILE
            (relecture E-2) : ce qui manque, un refus, ou la phrase de la
            confirmation en attente — jamais dans le pied fixe, où une phrase
            longue, en texte agrandi, poussait les boutons hors de l'écran. */}
        {!!message && (
          <Text style={s.erreur} accessibilityLiveRegion="polite">{message.texte}</Text>
        )}
        {!!confirmation && <Text style={s.phrase}>{confirmation.phrase}</Text>}
      </ScrollView>
      {/* LE PIED FIXE : des BOUTONS seulement — « Réessayer » après une
          coupure, puis « Enregistrer », ou la confirmation en attente (son
          bouton et « Annuler »). */}
      <View style={s.pied}>
        {!!message && message.reessayer && !!message.saisie && (
          <BtnOutline label="Réessayer" disabled={ecriture} onPress={() => ecrire(message.saisie)} />
        )}
        {confirmation ? (
          <>
            <BtnMain block label={confirmation.bouton} onPress={confirmer} />
            <BtnOutline label={TR.annuler} onPress={annuler} />
          </>
        ) : (
          <BtnMain block label={ecriture ? TR.enregistrement : TR.enregistrer} disabled={ecriture} onPress={enregistrer} />
        )}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  meta: { fontFamily: F.inter, fontSize: T.petit, color: C.muted, lineHeight: interligne(T.petit) },
  ligne: { fontFamily: F.inter, fontSize: T.petit, color: C.ink, lineHeight: interligne(T.petit) },
  phrase: { fontFamily: F.inter, fontSize: T.corps, color: C.ink, lineHeight: interligne(T.corps) },
  mode: { flex: 1, backgroundColor: C.bg },
  /* La barre de retour : 44 points par sa BOÎTE (jamais `hitSlop`, que le
     navigateur ignore) — la forme de celle du volet et du document. */
  retour: { minHeight: TOUCHE, justifyContent: 'center', paddingHorizontal: GOUTTIERE, backgroundColor: C.surface },
  retourTexte: { fontFamily: F.oswald6, fontSize: T.corps, color: C.accent2 },
  defile: { flex: 1 },
  /* La gouttière va dans le CONTENU, jamais dans `style` (lot 7). */
  contenu: { padding: GOUTTIERE, gap: S.sm },
  titre: { fontFamily: F.oswald6, fontSize: T.sousTitre, color: C.ink, marginBottom: S.xs },
  bloc: { gap: S.sm, marginTop: S.sm },
  question: { fontFamily: F.oswald6, fontSize: T.corps, color: C.ink, marginTop: S.sm },
  aide: { fontFamily: F.inter, fontSize: T.petit, color: C.muted, lineHeight: interligne(T.petit) },
  erreur: { fontFamily: F.inter, fontSize: T.petit, color: C.bad, lineHeight: interligne(T.petit) },
  /* « Hier » fermé : la forme d'une `Option` (un rond, un libellé), en
     gris, sans appui. */
  ferme: {
    flexDirection: 'row', alignItems: 'flex-start', gap: S.sm, minHeight: TOUCHE, paddingVertical: S.sm,
    paddingHorizontal: S.md, borderWidth: 1, borderColor: C.line, borderRadius: R.vif, backgroundColor: C.bg,
  },
  rondFerme: { width: S.lg, height: S.lg, borderRadius: R.gelule, borderWidth: 1, borderColor: C.line },
  fermeTextes: { flex: 1, minWidth: 0, gap: S.xs },
  fermeLibelle: { fontFamily: F.inter6, fontSize: T.corps, color: C.muted },
  /* Le pied FIXE : de la structure, angle vif, posé sur un filet. */
  pied: {
    padding: GOUTTIERE, gap: S.sm, backgroundColor: C.surface, borderTopWidth: 1, borderTopColor: C.line,
  },
});
