/**
 * LE CORPS DE L'APERÇU — ce que l'écran montre d'une SÉANCE (étape 2c-1,
 * cahier §6.2, §6.3).
 *
 * Il reçoit une séance (`creerSeance`, `etapes-apercu.js`) et RIEN d'autre :
 * le cadre de la saisie (`CarteApercu.js`) et l'écran des exemples d'OpusApp
 * le montent tous les deux. Il lit la séance par `useSyncExternalStore`, et
 * l'ARRÊTE dans le nettoyage d'un effet : quel que soit le chemin de sortie
 * (la flèche, la barre du bas, un autre écran, la saisie démontée), la
 * chaîne s'arrête là où elle en est et le fichier de l'aperçu est effacé.
 *
 * LA FABRICATION PART DU GESTE (K2), jamais d'un effet au montage : c'est
 * l'appelant qui démarre la séance. Ce composant ne la redémarre que sur
 * « Réessayer ».
 *
 * CE QU'IL MONTRE, UNE FOIS PRÊT (E-M2), de haut en bas : une ligne de
 * résumé (« 3 pages · « APERÇU » sur chaque page », iPhone seulement) ; une
 * rangée « Ce que montre cet aperçu », qui déplie ses phrases À LA PLACE du
 * document ; le document, en `flex: 1`, JAMAIS dans un `ScrollView` (une
 * `WebView` qui défile dans un `ScrollView` vertical empêche de faire
 * défiler l'une ou l'autre) ; et, en `__DEV__` seulement, « Détails de la
 * fabrication », qui les montre À LA PLACE du document — ils ne reçoivent
 * jamais le document (C-M13).
 *
 * LES REFUS ONT UN SEUL BOUTON (§6.3) : « Réessayer » quand réessayer peut
 * réussir, « Revenir au devis » quand réessayer tout de suite rendrait la
 * même réponse (relecture ECR-9 : un devis à changer, mais aussi une base en
 * retard, un droit refusé, une forme illisible). En `__DEV__` seulement,
 * sous le bouton : le détail de l'erreur, puis la ligne « Base et
 * téléphone » de la comparaison d'Opus Dev quand la séance en porte une
 * (relecture ECR-1 : c'est sur un refus de la base qu'elle dit le plus, et
 * « Détails de la fabrication » n'existe pas sur l'écran de refus) — écrite
 * par `lignesDeLaComparaison` (`empreintes-apercu.js`), chargée par
 * `comparaisonDev` DANS la branche `__DEV__` (étape 0 de 2c-3b, TEL-5),
 * jamais réécrite ici.
 *
 * LA PRÉSENTATION (M1, cahier §6.3, §6.4). Une fois prêt, la rangée porte
 * DEUX cibles sœurs, sur la même hauteur : « Ce que montre cet aperçu », et
 * « Présentation — Épuré ». La seconde déplie, À LA PLACE du document, les
 * trois présentations (des `Option`, « bouton radio ») ; en toucher une
 * autre appelle `onChoisirPresentation(cle, seance)` — c'est le PARENT qui
 * crée, pose et démarre la séance neuve (la fabrication part du geste, et
 * ce corps ne démarre une séance que sur « Réessayer »). Rien n'est écrit,
 * rien n'est relu : la séance neuve reprend la lecture de celle-ci. Le nom
 * se lit dans l'état de la séance (`etat.presentation`), et nulle part
 * ailleurs ; sans `onChoisirPresentation`, ou sans nom connu, la cible
 * n'existe pas. Pendant l'attente et un refus, elle n'existe pas non plus :
 * on ne change pas de présentation au milieu d'une fabrication.
 *
 * M2 (cahier §5.3) : l'aperçu s'ouvre dans la présentation de « Mon
 * entreprise » — le nom est celui de la présentation MONTRÉE. La tête du
 * dépliant (`teteDuChoix`) dit où vit le choix ; « Ce que montre cet
 * aperçu » distingue l'enregistrée, la présentation par défaut et un essai.
 * UN LOGO ILLISIBLE : la phrase A9 AU-DESSUS du document, sur l'iPhone ET
 * au navigateur (ECT-9 : la phrase des polices, son modèle, ne vit que sur
 * l'iPhone ; recopiée ainsi, A9 n'existerait pas au navigateur).
 *
 * AUCUN BOUTON D'OPUS QUI ENVOIE, PARTAGE OU IMPRIME.
 */
import React, { useEffect, useState, useSyncExternalStore } from 'react';
import {
  View, Text, Pressable, ScrollView, ActivityIndicator, Platform, StyleSheet,
} from 'react-native';
import {
  C, F, T, S, TOUCHE, APPUI, interligne,
} from '../theme';
import { BtnMain, Option } from './ui';
import { ChevronRight, ChevronDown } from './icons';
import AfficheurPdf from './AfficheurPdf';
import {
  TEXTES_DE_L_ECRAN, BOUTONS, PHRASE_POLICES_DU_TELEPHONE, resumeDuDocument, ligneAvantLeDocument, phrasesDeLApercu,
  detailsDeFabrication, PRESENTATIONS_DE_L_ECRAN, nomDeLaPresentation, teteDuChoix, logoIllisible,
} from '../lib/etapes-apercu';
import { issueDesPolices } from '../lib/tampon-apercu';
import { empreintesDuTelephone } from '../lib/devis-pdf';

/* LES LIGNES « BASE ET TÉLÉPHONE » D'OPUS DEV (2c-3a ; étape 0 de 2c-3b,
   TEL-5) : écrites par `lignesDeLaComparaison` (`empreintes-apercu.js`), qui
   n'est chargé que par un `require` écrit DANS la branche
   « if (__DEV__) { … } » — la seule forme que Metro retire du paquet
   publié (M0 ; `verifier-apercu`, H.4). Dans la version publiée : aucune
   ligne, et ni le code ni les phrases de la comparaison dans le `.hbc`. */
function comparaisonDev(etat) {
  if (__DEV__) {
    return require('../lib/empreintes-apercu').lignesDeLaComparaison(etat && etat.controle);
  }
  return [];
}

/* M1 : l'étape « Présentation « … »… » d'une séance née d'un choix est une
   attente comme les autres. */
const ATTENTE = new Set(['repos', 'attente_precedent', 'enregistrement', 'lecture', 'presentation', 'mise_en_page', 'marque']);

/* Les phrases de « Ce que montre cet aperçu » (A.2 ; 2c-2, cahier §6.1) :
   la règle, une phrase par fait et par état, vit dans `etapes-apercu.js`
   (`phrasesDeLApercu`, que `node` fait tourner) ; l'écran ne lui donne que
   l'état de la séance. Le fichier ne se dit que sur l'iPhone : au
   navigateur, il n'y en a pas. */
const phrasesDeLEtat = (etat) => phrasesDeLApercu({
  places: etat.places,
  faits: etat.faits,
  avisEcran: etat.avisEcran,
  pret: etat.etape === 'pret',
  policesDuTelephone: etat.etape === 'pret' && issueDesPolices(etat.polices) === 'telephone',
  presentation: etat.presentation,
  presentationEnregistree: etat.presentationEnregistree,
  presentationInconnue: etat.presentationInconnue,
});

/**
 * `seance` : la séance (`creerSeance`) ; `onRevenir()` : « Revenir au devis »
 * (la carte se ferme) ; `onChoisirPresentation(cle, seance)` (M1) : une
 * autre présentation est choisie.
 */
export default function ApercuDevis({ seance, onRevenir = null, onChoisirPresentation = null }) {
  const etat = useSyncExternalStore(seance.abonner, seance.lire, seance.lire);
  /* L'ARRÊT AU DÉMONTAGE : un seul mécanisme pour tous les chemins de sortie. */
  useEffect(() => () => seance.arreter(), [seance]);

  /* `null` : le document ; `ce_qu_il_montre` ; `presentation` (M1) ;
     `details` (`__DEV__`). */
  const [vue, setVue] = useState(null);
  const [adresses, setAdresses] = useState(null);
  const [empreintes, setEmpreintes] = useState(null);

  const basculer = (v) => setVue((avant) => (avant === v ? null : v));
  const ouvrirDetails = () => {
    basculer('details');
    if (empreintes === null) {
      setEmpreintes('calcul');
      empreintesDuTelephone().then((e) => setEmpreintes(e || {}), (e) => setEmpreintes({ erreur: String(e && e.message) }));
    }
  };

  if (ATTENTE.has(etat.etape)) {
    return (
      <View style={s.attente} accessibilityLiveRegion="polite">
        <ActivityIndicator color={C.accent2} />
        {!!etat.texte && <Text style={s.etape}>{etat.texte}</Text>}
        {!!etat.phraseLongue && <Text style={s.aide}>{etat.phraseLongue}</Text>}
      </View>
    );
  }

  if (etat.etape === 'refus') {
    const revenir = etat.bouton === 'revenir';
    return (
      <ScrollView style={s.fondRefus} contentContainerStyle={s.refus}>
        <Text style={s.refusTexte} accessibilityRole="alert">{etat.phrase}</Text>
        {revenir
          ? <BtnMain label={BOUTONS.revenir} onPress={() => { if (onRevenir) onRevenir(); }} />
          : <BtnMain label={BOUTONS.reessayer} onPress={() => { seance.demarrer(); }} />}
        {__DEV__ && !!etat.detail && <Text style={s.detail}>{etat.detail}</Text>}
        {__DEV__ && !!etat.controle && comparaisonDev(etat).map((l) => <Text key={l} style={s.detail}>{l}</Text>)}
      </ScrollView>
    );
  }

  /* PRÊT (l'iPhone) ou WEB (le navigateur). */
  const surLeTelephone = etat.etape === 'pret';
  const montre = vue === 'ce_qu_il_montre';
  const Chevron = montre ? ChevronDown : ChevronRight;
  /* M1 : le nom vient de l'état de la séance, et de lui seul (E4). */
  const nom = nomDeLaPresentation(etat.presentation);
  const choix = vue === 'presentation';
  const ChevronChoix = choix ? ChevronDown : ChevronRight;
  return (
    <View style={s.pret}>
      {surLeTelephone && (
        <Text style={s.resume} accessibilityRole="header">{resumeDuDocument(etat.pages)}</Text>
      )}
      {/* DEUX CIBLES SŒURS, jamais l'une dans l'autre (un bouton dans un
          bouton ne s'annonce pas), sur UNE rangée : sa hauteur ne change pas
          (45 points, bordure comprise, MESURÉ par la critique de l'écran). */}
      <View style={s.rangeeDouble}>
        <Pressable
          onPress={() => basculer('ce_qu_il_montre')}
          accessibilityRole="button"
          accessibilityState={{ expanded: montre }}
          aria-expanded={montre}
          accessibilityLabel={TEXTES_DE_L_ECRAN.depliant}
          style={({ pressed }) => [s.rangee, s.rangeeSansFilet, s.cibleGauche, pressed && APPUI.discret]}
        >
          <Text style={s.rangeeTexte}>{TEXTES_DE_L_ECRAN.depliant}</Text>
          <Chevron size={16} color={C.accent2} />
        </Pressable>
        {!!nom && !!onChoisirPresentation && (
          <Pressable
            onPress={() => basculer('presentation')}
            accessibilityRole="button"
            accessibilityState={{ expanded: choix }}
            aria-expanded={choix}
            accessibilityLabel={`${TEXTES_DE_L_ECRAN.presentationCible} : ${nom}`}
            accessibilityHint={choix ? TEXTES_DE_L_ECRAN.presentationIndiceOuvert : TEXTES_DE_L_ECRAN.presentationIndice}
            style={({ pressed }) => [s.cibleDroite, pressed && APPUI.discret]}
          >
            <View>
              <Text style={s.cibleTitre}>{TEXTES_DE_L_ECRAN.presentationCible}</Text>
              <Text style={s.rangeeTexte}>{nom}</Text>
            </View>
            <ChevronChoix size={16} color={C.accent2} />
          </Pressable>
        )}
      </View>

      {/* LE CHOIX DE LA PRÉSENTATION, à la place du document : trois rangées
          « bouton radio ». Toucher celle qui est déjà choisie rend le
          document, sans rien refaire ; une autre, c'est le parent qui la
          fabrique. Rien n'est gardé : un essai n'écrit rien (M2 : la tête dit
          où vit le choix, `teteDuChoix`). */}
      {choix && (
        <ScrollView style={s.place} contentContainerStyle={s.phrases}>
          <Text style={s.phraseListe}>
            {teteDuChoix({
              enregistree: etat.presentationEnregistree,
              inconnue: etat.presentationInconnue,
              exemple: !!(etat.faits && etat.faits.exemple),
            })}
          </Text>
          <View accessibilityRole="radiogroup" style={s.options}>
            {PRESENTATIONS_DE_L_ECRAN.map((p) => (
              <Option
                key={p}
                choisi={p === etat.presentation}
                libelle={nomDeLaPresentation(p)}
                aide={TEXTES_DE_L_ECRAN.presentations[p].phrase}
                onPress={() => (p === etat.presentation ? setVue(null) : onChoisirPresentation(p, seance))}
              />
            ))}
          </View>
        </ScrollView>
      )}

      {vue === 'ce_qu_il_montre' && (
        <ScrollView style={s.place} contentContainerStyle={s.phrases}>
          {phrasesDeLEtat(etat).map((p) => <Text key={p} style={s.phraseListe}>{p}</Text>)}
        </ScrollView>
      )}

      {vue === 'details' && (
        <ScrollView style={s.place} contentContainerStyle={s.phrases}>
          <Text style={s.rangeeTexte} accessibilityRole="header">{TEXTES_DE_L_ECRAN.details}</Text>
          {detailsDeFabrication({
            etat,
            plateforme: { version: Platform.Version },
            afficheur: adresses,
            empreintes: empreintes && typeof empreintes === 'object' ? empreintes : null,
            comparaison: comparaisonDev(etat),
          }).map((l) => <Text key={l} style={s.detail}>{l}</Text>)}
          {empreintes === 'calcul' && <Text style={s.detail}>{TEXTES_DE_L_ECRAN.calculEmpreintes}</Text>}
        </ScrollView>
      )}

      {vue === null && (
        <View style={s.place}>
          {logoIllisible(etat.faits) && <Text style={s.phrase}>{TEXTES_DE_L_ECRAN.logoIllisible}</Text>}
          {surLeTelephone && issueDesPolices(etat.polices) === 'telephone' && (
            <Text style={s.phrase}>{PHRASE_POLICES_DU_TELEPHONE}</Text>
          )}
          {surLeTelephone && <Text style={s.avant}>{ligneAvantLeDocument(etat.pages)}</Text>}
          {surLeTelephone ? (
            <AfficheurPdf
              key={etat.uri}
              uri={etat.uri}
              onEchec={(detail) => seance.echecAffichage(detail)}
              onAdresses={setAdresses}
            />
          ) : (
            <AfficheurPdf html={etat.html} />
          )}
        </View>
      )}

      {/* UNE RANGÉE de 44 points, comme « Ce que montre cet aperçu », et non
          un grand bouton : mesuré au navigateur (`mesure-apercu`, 27/11), le
          bouton et sa marge prenaient 61 points, et le document tombait sous
          60 % de la hauteur utile à 320 × 568 (E-M2). */}
      {__DEV__ && (
        <View style={s.dev}>
          <Pressable
            onPress={ouvrirDetails}
            accessibilityRole="button"
            accessibilityState={{ expanded: vue === 'details' }}
            accessibilityLabel={vue === 'details' ? TEXTES_DE_L_ECRAN.replier : TEXTES_DE_L_ECRAN.details}
            style={({ pressed }) => [s.rangee, s.rangeeSansFilet, pressed && APPUI.discret]}
          >
            <Text style={s.rangeeTexte}>{vue === 'details' ? TEXTES_DE_L_ECRAN.replier : TEXTES_DE_L_ECRAN.details}</Text>
            <ChevronRight size={16} color={C.accent2} />
          </Pressable>
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  attente: {
    flex: 1, alignItems: 'center', justifyContent: 'center', gap: S.sm, padding: S.lg, backgroundColor: C.surface,
  },
  etape: {
    fontFamily: F.inter6, fontSize: T.courant, color: C.ink, lineHeight: interligne(T.courant), textAlign: 'center',
  },
  aide: {
    fontFamily: F.inter, fontSize: T.petit, color: C.muted, lineHeight: interligne(T.petit), textAlign: 'center',
  },
  /* Le fond blanc, comme l'attente et le document : sur le béton de l'écran
     des exemples, le rouge du refus ne donnait que 4,37 : 1 (5,56 sur blanc,
     relecture « écran » du 27/11). */
  fondRefus: { backgroundColor: C.surface },
  refus: { padding: S.lg, gap: S.md },
  refusTexte: { fontFamily: F.inter, fontSize: T.courant, color: C.bad, lineHeight: interligne(T.courant) },
  pret: { flex: 1, backgroundColor: C.surface },
  resume: {
    fontFamily: F.oswald6, fontSize: T.corps, color: C.ink, paddingHorizontal: S.lg, paddingTop: S.sm,
  },
  /* UNE RANGÉE comme celles du devis : 44 points par sa BOÎTE. */
  rangee: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: S.sm, minHeight: TOUCHE,
    paddingHorizontal: S.lg, borderBottomWidth: 1, borderBottomColor: C.line,
  },
  rangeeTexte: { fontFamily: F.oswald6, fontSize: T.corps, color: C.accent2 },
  /* M1 : la rangée porte deux cibles ; c'est ELLE qui porte le filet. La
     cible de gauche prend la place qui reste et se raccourcit la première ;
     celle de droite garde sa largeur, 44 × 44 au moins, et un filet à
     gauche — structure, angle vif. `paddingVertical: S.xs` au plus : avec
     `S.sm`, la rangée passait à 49 points (MESURÉ par la critique). */
  rangeeDouble: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: C.line },
  cibleGauche: { flex: 1, flexShrink: 1, minWidth: 0 },
  cibleDroite: {
    flexDirection: 'row', alignItems: 'center', gap: S.sm, flexShrink: 0, minWidth: TOUCHE, minHeight: TOUCHE,
    paddingVertical: S.xs, paddingHorizontal: S.md, borderLeftWidth: 1, borderLeftColor: C.line,
  },
  cibleTitre: { fontFamily: F.inter, fontSize: T.micro, color: C.muted },
  options: { gap: S.xs },
  place: { flex: 1 },
  phrases: { padding: S.lg, gap: S.sm },
  phraseListe: { fontFamily: F.inter, fontSize: T.courant, color: C.ink, lineHeight: interligne(T.courant) },
  /* La phrase des polices, AU-DESSUS du document (§4.9). */
  phrase: {
    fontFamily: F.inter, fontSize: T.courant, color: C.ink, lineHeight: interligne(T.courant), paddingHorizontal: S.lg,
    paddingTop: S.sm,
  },
  avant: { fontFamily: F.inter, fontSize: T.petit, color: C.muted, paddingHorizontal: S.lg, paddingVertical: S.xs },
  detail: { fontFamily: F.inter, fontSize: T.petit, color: C.muted, lineHeight: interligne(T.petit) },
  rangeeSansFilet: { borderBottomWidth: 0 },
  dev: { borderTopWidth: 1, borderTopColor: C.line },
});
