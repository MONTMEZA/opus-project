/**
 * « PRÉSENTATION DE VOS DEVIS » — le huitième mode de « Mon entreprise »
 * (M2, étape 4 ; cahier §5.2, §6.2). Il écrit les DEUX colonnes que le grand
 * formulaire n'envoie jamais : `presentation_devis` et `logo_chemin`.
 *
 * POURQUOI UN MODE À PART, ET PAS UNE SECTION DU GRAND FORMULAIRE
 * ----------------------------------------------------------------
 * L'envoi d'un FICHIER ne doit pas bloquer l'enregistrement de vingt
 * champs ; c'est le chemin éprouvé d'une pièce (une assurance, un signe de
 * qualité) ; il n'y a aucun brouillon à garder ; et aucun champ de texte,
 * donc rien pour le clavier.
 *
 * CE QUI DÉCIDE N'EST PAS ICI. Les états vivent dans une fonction PURE,
 * `changementsDeLaPresentation` (`emetteur.js`), que `verifier-emetteur`
 * fait tourner ; ce qui part, dans `colonnesAEnvoyer` ; ce qui se fait d'une
 * image choisie, dans le PLAN de `planDePreparation` (`logo.js`), que
 * `preparerLogo` (`media.js`) exécute. Cet écran ne fait que les brancher.
 *
 * TROIS RÈGLES, et aucune n'est cosmétique :
 *   - AUCUNE ÉCRITURE SANS APPUI : ouvrir le mode n'écrit rien, pas même
 *     « epure » ; toucher « Épuré » quand rien n'est enregistré n'est pas un
 *     changement (S51, S59) ;
 *   - LE FICHIER D'ABORD, LA COLONNE ENSUITE, et le chemin envoyé GARDÉ :
 *     si la colonne échoue (T28), un nouvel appui n'écrit que la colonne,
 *     sans renvoyer le fichier (S58, S98) ;
 *   - PENDANT LA PRÉPARATION ET L'ENVOI, RIEN N'EST ACTIF : ni les choix, ni
 *     les portes, ni « Retirer », ni « Enregistrer », ni « Annuler » ; la
 *     croix de la fenêtre dit d'attendre (ECT-1, ECT-2, S97). Une
 *     préparation plus ancienne qui finirait après une plus récente est
 *     jetée (la GÉNÉRATION, S96).
 */
import React, {
  forwardRef, useEffect, useImperativeHandle, useReducer, useRef,
} from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import {
  C, F, T, S, R, TOUCHE, APPUI, interligne, surFond,
} from '../theme';
import { BtnMain, BtnMini, Option } from './ui';
import { Trash } from './icons';
import * as api from '../lib/api';
import * as retour from '../lib/retour';
import { messageClair } from '../lib/erreurs';
import {
  choisirLogo, preparerLogo, effacerCopie, SOURCES_DU_LOGO,
} from '../lib/media';
import {
  TEXTES_DE_LA_PRESENTATION as TX, textePresentation, etatInitialDeLaPresentation,
  changementsDeLaPresentation, optionCochee, aDesChangementsDeLaPresentation, colonnesAEnvoyer, phraseDuChoixDuLogo,
} from '../lib/emetteur';
import { PRESENTATIONS_DE_L_ECRAN, TEXTES_DE_L_ECRAN, nomDeLaPresentation } from '../lib/etapes-apercu';
import { PLACE_DU_LOGO, PRESENTATION_PAR_DEFAUT } from '../lib/devis-html';
import { LARGEUR_CONTENU_PT, MM } from '../lib/format-a4';

/* La largeur utile de la page, en millimètres (180 : la page A4 moins ses
   deux marges) — tirée de `format-a4.js`, jamais écrite à la main. */
const LARGEUR_UTILE_MM = LARGEUR_CONTENU_PT / MM;

/**
 * LE CADRE DU LOGO, à peu près comme il s'imprimera : une bande BLANCHE à
 * angle VIF (elle porte l'information), le haut d'une page vu de loin, et
 * dedans le cadre de la présentation — ses PROPORTIONS et sa place (à
 * gauche, au centre, à droite) viennent de `PLACE_DU_LOGO` (`devis-html.js`),
 * la même source que la page. Un logo à fond de couleur s'y voit comme un
 * rectangle : c'est voulu. Servi par la carte de « Mon entreprise » ET par
 * le mode : une seule écriture.
 */
export function CadreDuLogo({
  presentation, uri, libelle, onErreur = null,
}) {
  const place = PLACE_DU_LOGO[presentation] || PLACE_DU_LOGO[PRESENTATION_PAR_DEFAUT];
  const alignement = { gauche: 'flex-start', centre: 'center', droite: 'flex-end' }[place.cote] || 'flex-start';
  const dimensions = {
    width: `${(place.largeurMm / LARGEUR_UTILE_MM) * 100}%`,
    aspectRatio: place.largeurMm / place.hauteurMm,
    alignSelf: alignement,
  };
  return (
    <View style={s.page}>
      <View style={[s.cadre, dimensions]}>
        {!!uri && (
          <Image
            source={{ uri }}
            contentFit="contain"
            style={s.image}
            accessible
            accessibilityRole="image"
            accessibilityLabel={libelle}
            onError={onErreur || undefined}
          />
        )}
      </View>
    </View>
  );
}

const FichePresentation = forwardRef(function FichePresentation({
  lue = null, logoEnregistre = null, onEnregistrer, onAnnuler, onOccupe = () => {},
}, ref) {
  const [etat, envoyer] = useReducer(changementsDeLaPresentation, lue, etatInitialDeLaPresentation);
  /* LA GÉNÉRATION : le numéro de la dernière préparation lancée. Deux
     choix rapprochés — seule la dernière préparation pose son image ; une
     plus ancienne qui finit après est jetée, et son fichier effacé. */
  const generation = useRef(0);
  /* Le garde d'un enregistrement EN COURS, dans une référence : deux appuis
     arrivés dans la même image n'envoient qu'une fois. */
  const enCours = useRef(false);
  /* Le garde d'un SÉLECTEUR ouvert, dans une référence : `repos` reste vrai
     pendant `await choisirLogo`, et deux appuis rapprochés ouvraient deux
     sélecteurs — le second levait une exception native, en anglais (ECR-1,
     relecture du 05/12). Posé avant l'appel, relâché dans un `finally`. */
  const choixEnCours = useRef(false);
  /* L'image préparée du moment, et si « Mon entreprise » l'a GARDÉE (elle
     s'affiche alors dans la carte) : une image qu'on quitte sans
     l'enregistrer est effacée du cache au démontage. */
  const imageCourante = useRef(null);
  const gardee = useRef(false);
  const monte = useRef(true);

  useEffect(() => { imageCourante.current = etat.image; }, [etat.image]);
  useEffect(() => () => {
    monte.current = false;
    if (imageCourante.current && !gardee.current) effacerCopie(imageCourante.current.uri);
  }, []);

  useImperativeHandle(ref, () => ({
    aDesChangements: () => aDesChangementsDeLaPresentation(etat),
  }));

  const repos = etat.phase === 'repos';
  const occupe = !repos;
  const cochee = optionCochee(etat);
  const lueInconnue = etat.lue.presentation_devis != null && optionCochee({ lue: etat.lue }) == null;
  /* T21 : en démonstration, sans la phrase du fichier — il n'y a pas
     d'espace privé (ECR-4, relecture du 05/12 ; comme T29, ECT-12). */
  const coutDuRetrait = api.mode === 'demo' ? TX.coutDuRetraitDemo : TX.coutDuRetrait;

  const alerter = (phrase) => {
    retour.echec();
    retour.annoncer(phrase);
  };

  /* CHOISIR, PUIS PRÉPARER : le plan d'abord, le manipulateur ensuite
     (`preparerLogo`). Rien ne s'écrit : l'image attend « Enregistrer ». */
  const choisir = async (depuis) => {
    if (!repos || enCours.current || choixEnCours.current) return;
    choixEnCours.current = true;
    let choisi;
    try {
      choisi = await choisirLogo(depuis);
    } catch (e) {
      /* AFFICHÉE, pas seulement annoncée (ECR-1) : la phrase connue d'Opus
         (« Accès aux photos refusé… »), sinon une phrase française —
         jamais le message d'une exception native. */
      const phrase = phraseDuChoixDuLogo(e);
      if (monte.current) envoyer({ type: 'alerte', phrase });
      alerter(phrase);
      return;
    } finally {
      choixEnCours.current = false;
    }
    if (!choisi || !monte.current) return;
    const g = generation.current + 1;
    generation.current = g;
    envoyer({ type: 'preparation', generation: g });
    retour.annoncer(TX.preparation);
    const r = await preparerLogo(choisi);
    if (!monte.current || generation.current !== g) {
      if (r.ok) effacerCopie(r.uri);
      return;
    }
    if (r.ok) {
      const ancienne = etat.image;
      envoyer({ type: 'prete', generation: g, image: r });
      if (ancienne && ancienne.uri !== r.uri) effacerCopie(ancienne.uri);
      const pret = textePresentation(TX.logoPret, { largeur: r.largeur, hauteur: r.hauteur });
      retour.annoncer(r.petit && r.original
        ? `${pret} ${textePresentation(TX.petit, { largeur: r.original.largeur, hauteur: r.original.hauteur })}`
        : pret);
    } else {
      envoyer({ type: 'refusee', generation: g, phrase: r.phrase });
      alerter(r.phrase);
    }
  };

  const nePasGarder = () => {
    if (!repos || !etat.image) return;
    const image = etat.image;
    envoyer({ type: 'nePasGarder' });
    effacerCopie(image.uri);
  };

  /* ENREGISTRER : le fichier d'abord (s'il y a une image et qu'aucun chemin
     envoyé ne lui correspond), la colonne ensuite. S'il n'y a rien à écrire,
     rien ne part, et rien n'est dit d'enregistré. */
  const enregistrer = async () => {
    if (enCours.current || !repos) return;
    const depart = etat;
    const aEcrire = colonnesAEnvoyer({
      lue: depart.lue, choisie: depart.choisie, cheminNeuf: depart.image ? 'chemin à venir' : null, retrait: depart.retrait,
    });
    if (!Object.keys(aEcrire).length) { onAnnuler(); return; }
    enCours.current = true;
    onOccupe(true);
    let chemin = depart.image ? depart.cheminEnvoye : null;
    try {
      if (depart.image && !chemin) {
        envoyer({ type: 'envoi' });
        try {
          chemin = await api.envoyerLogo(depart.image);
          if (!chemin) throw new Error('L’envoi n’a rendu aucun chemin.');
        } catch (e) {
          const motif = messageClair(e);
          const phrase = textePresentation(TX.envoiImpossible, { motif: motif.charAt(0).toLowerCase() + motif.slice(1) });
          envoyer({ type: 'echec', phrase });
          alerter(phrase);
          return;
        }
        envoyer({ type: 'envoye', chemin });
      } else {
        envoyer({ type: 'ecriture' });
      }
      const colonnes = colonnesAEnvoyer({
        lue: depart.lue, choisie: depart.choisie, cheminNeuf: depart.image ? chemin : null, retrait: depart.retrait,
      });
      try {
        /* GARDÉE AVANT l'appel : un enregistrement réussi démonte ce mode
           (retour à la carte, qui montre cette image) — le démontage ne doit
           pas l'effacer. Un échec la rend au mode. */
        gardee.current = !!depart.image;
        await onEnregistrer(colonnes, depart.image);
      } catch (e) {
        gardee.current = false;
        /* LE FICHIER EST PARTI, LA COLONNE NON (T28) : le chemin est gardé,
           et le prochain appui ne le renverra pas. Sauf un refus de la BASE
           (une contrainte, R6, R7) : renvoyer referait le même refus — la
           phrase de la contrainte, alors. */
        const brut = String((e && e.message) || '');
        const contrainte = (e && e.code === '23514') || /check constraint/i.test(brut);
        const phrase = depart.image && !contrainte ? TX.envoyeNonEnregistre : messageClair(e, TX.titre);
        envoyer({ type: 'echec', phrase });
        alerter(phrase);
      }
    } finally {
      enCours.current = false;
      onOccupe(false);
    }
  };

  /* Ce que le cadre montre : l'image préparée ; sinon le logo enregistré
     (l'adresse que la carte a lue) ; rien pendant un retrait en attente. */
  const uriMontree = etat.image ? etat.image.uri
    : (etat.lue.logo_chemin && !etat.retrait && logoEnregistre ? logoEnregistre : null);
  const peutRetirer = repos && !!etat.lue.logo_chemin && !etat.retrait && !etat.image;

  let libelleEnregistrer = TX.enregistrer;
  if (etat.phase === 'envoi') libelleEnregistrer = TX.envoi;
  else if (etat.phase === 'ecriture') libelleEnregistrer = TX.ecriture;

  return (
    <View style={s.fiche}>
      <Text style={s.titre} accessibilityRole="header">{TX.titre}</Text>
      <Text style={s.aide}>{TX.intro}</Text>

      {/* LA PRÉSENTATION : un groupe de boutons radio, les noms et les
          phrases pris dans `TEXTES_DE_L_ECRAN.presentations` — une seule
          écriture, celle de l'aperçu. `Option` n'a pas d'état « désactivé »
          (sa signature est figée par deux contrôles) : pendant la
          préparation et l'envoi, le GROUPE ne reçoit plus les touches, et
          le réducteur refuse de toute façon un choix hors du repos. */}
      <Text style={s.label}>{TX.titrePresentation}</Text>
      {lueInconnue && <Text style={s.aide}>{TX.inconnue}</Text>}
      <View
        style={s.options}
        accessibilityRole="radiogroup"
        pointerEvents={occupe ? 'none' : 'auto'}
        aria-disabled={occupe}
      >
        {PRESENTATIONS_DE_L_ECRAN.map((p) => (
          <View key={p} style={s.optionBloc}>
            <Option
              choisi={p === cochee}
              libelle={nomDeLaPresentation(p)}
              aide={TEXTES_DE_L_ECRAN.presentations[p].phrase}
              onPress={() => envoyer({ type: 'option', cle: p })}
            />
            {p === PRESENTATION_PAR_DEFAUT && etat.lue.presentation_devis == null && (
              <Text style={s.aide}>{TX.parDefaut}</Text>
            )}
          </View>
        ))}
      </View>

      {/* LE LOGO */}
      <Text style={s.label}>{TX.titreDuLogo}</Text>
      <Text style={s.aide}>{TX.aideDuLogo}</Text>
      {!!uriMontree && (
        <>
          <CadreDuLogo presentation={cochee || PRESENTATION_PAR_DEFAUT} uri={uriMontree} libelle={TX.imageDuLogoMode} />
          <Text style={s.aide}>{TX.aPeuPres}</Text>
          {!!etat.image && (
            <Text style={s.pixels}>{textePresentation(TX.pixels, { largeur: etat.image.largeur, hauteur: etat.image.hauteur })}</Text>
          )}
        </>
      )}
      {!!(etat.image && etat.image.petit && etat.image.original) && (
        <Text style={s.avis}>
          {textePresentation(TX.petit, { largeur: etat.image.original.largeur, hauteur: etat.image.original.hauteur })}
        </Text>
      )}
      {etat.phase === 'preparation' && <Text style={s.etat}>{TX.preparation}</Text>}

      {/* DEUX PORTES — jamais l'Appareil photo (décision du 01/12). */}
      <View style={s.sources}>
        {SOURCES_DU_LOGO.map((cle) => {
          const porte = TX[cle];
          return (
            <Pressable
              key={cle}
              onPress={() => choisir(cle)}
              disabled={occupe}
              aria-disabled={occupe}
              accessibilityRole="button"
              accessibilityLabel={`${porte.libelle} : ${porte.aide}`}
              accessibilityState={{ disabled: occupe }}
              style={({ pressed }) => [s.source, occupe && s.inactif, pressed && !occupe && APPUI.plein]}
            >
              <Text style={s.sourceTexte}>{porte.libelle}</Text>
            </Pressable>
          );
        })}
      </View>

      {!!etat.image && (
        <BtnMini outline label={TX.nePasGarder} onPress={nePasGarder} disabled={occupe} style={s.cible} />
      )}

      {/* RETIRER : deux appuis, et le premier DIT ce que coûte le second
          (T21) ; le second n'écrit RIEN — le retrait est EN ATTENTE, et le
          seul « Enregistrer » l'écrira (ECT-4). */}
      {peutRetirer && (
        <>
          <Pressable
            onPress={() => envoyer({ type: 'retirer' })}
            disabled={occupe}
            accessibilityRole="button"
            accessibilityLabel={etat.confirmeRetrait ? `Confirmer le retrait du logo. ${coutDuRetrait}` : TX.retirer}
            style={({ pressed }) => [s.retirer, etat.confirmeRetrait && s.retirerConfirme, pressed && APPUI.plein]}
          >
            <Trash size={15} color={etat.confirmeRetrait ? surFond(C.bad) : C.bad} />
            <Text style={[s.retirerTexte, etat.confirmeRetrait && s.retirerTexteConfirme]}>
              {etat.confirmeRetrait ? 'Confirmer le retrait' : TX.retirer}
            </Text>
          </Pressable>
          {etat.confirmeRetrait && <Text style={s.aide}>{coutDuRetrait}</Text>}
        </>
      )}
      {etat.retrait && (
        <>
          <Text style={s.etat}>{TX.retraitEnAttente}</Text>
          <BtnMini outline label={TX.annulerRetrait} onPress={() => envoyer({ type: 'annulerRetrait' })} disabled={occupe} style={s.cible} />
        </>
      )}

      {!!etat.alerte && <Text style={s.erreur} accessibilityLiveRegion="polite">{etat.alerte}</Text>}

      <BtnMain block disabled={occupe} label={libelleEnregistrer} onPress={enregistrer} style={s.principal} />
      <BtnMini outline label={TX.annuler} onPress={onAnnuler} disabled={occupe} style={s.cible} />
    </View>
  );
});

export default FichePresentation;

const s = StyleSheet.create({
  fiche: { gap: S.xs },
  titre: { fontFamily: F.oswald6, fontSize: T.titre, color: C.ink, marginBottom: S.xs },
  label: { fontFamily: F.oswald6, fontSize: T.petit, color: C.ink, marginTop: S.md },
  aide: { fontFamily: F.inter, fontSize: T.petit, color: C.muted, lineHeight: interligne(T.petit) },
  pixels: { fontFamily: F.inter6, fontSize: T.petit, color: C.ink },
  avis: {
    fontFamily: F.inter, fontSize: T.petit, color: C.ink, lineHeight: interligne(T.petit),
    borderLeftWidth: S.xs, borderLeftColor: C.accent2, paddingLeft: S.sm, marginTop: S.xs,
  },
  etat: { fontFamily: F.inter6, fontSize: T.courant, color: C.ink, marginTop: S.xs },
  erreur: {
    fontFamily: F.inter, fontSize: T.petit, color: C.bad, lineHeight: interligne(T.petit),
    borderLeftWidth: S.xs, borderLeftColor: C.bad, paddingLeft: S.sm, marginTop: S.xs,
  },
  options: { gap: S.xs, marginTop: S.xs },
  optionBloc: { gap: S.xs },
  /* Le haut d'une page vu de loin : une bande BLANCHE à angle VIF. */
  page: {
    padding: S.sm, marginTop: S.xs, backgroundColor: C.surface,
    borderWidth: 1, borderColor: C.line, borderRadius: R.vif,
  },
  /* Le cadre du logo : vif lui aussi, il porte l'information. */
  cadre: {
    backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, borderRadius: R.vif, overflow: 'hidden',
  },
  image: { width: '100%', height: '100%' },
  sources: { flexDirection: 'row', flexWrap: 'wrap', gap: S.sm, marginTop: S.sm },
  /* Des boutons qui FLOTTENT : arrondis, et 44 points de haut. */
  source: {
    minHeight: TOUCHE, justifyContent: 'center', paddingHorizontal: S.md,
    borderWidth: 1, borderColor: C.bordChamp, borderRadius: R.gelule, backgroundColor: C.surface,
  },
  sourceTexte: { fontFamily: F.oswald6, fontSize: T.courant, color: C.ink },
  inactif: { opacity: 0.6 },
  principal: { marginTop: S.xl },
  cible: { minHeight: TOUCHE, alignSelf: 'flex-start', marginTop: S.sm },
  retirer: {
    flexDirection: 'row', alignItems: 'center', gap: S.sm, alignSelf: 'flex-start',
    minHeight: TOUCHE, paddingHorizontal: S.md, marginTop: S.xl,
    borderWidth: 1, borderColor: C.line, borderRadius: R.doux,
  },
  retirerConfirme: { backgroundColor: C.bad, borderColor: C.bad },
  retirerTexte: { fontFamily: F.oswald6, fontSize: T.petit, color: C.bad },
  /* MESURÉ, pas choisi : le blanc sur #B4432B donne 5,56 : 1. */
  retirerTexteConfirme: { color: surFond(C.bad) },
});
