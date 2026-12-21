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
 * l'iPhone ; recopiée ainsi, A9 n'existerait pas au navigateur) — SAUF
 * quand la zone de validation parle (relecture CODE-6 du 17/12, décision 7
 * du propriétaire : le document garde 60 % de la hauteur à 320 × 568 dans
 * CHAQUE état). A9 et la zone ensemble ne lui laissaient que 42 % (MESURÉ) :
 * quand la zone parle, A9 ne vit plus que dans « Ce que montre cet aperçu »,
 * où elle était déjà, et dans l'annonce de VoiceOver (« sans votre logo ») ;
 * la zone, elle, dit la règle du logo dès qu'elle est celle qui bloque
 * (`logoAChoisir`, `logoNonLu`, `logoIncomplet`).
 *
 * VALIDER ET NUMÉROTER (2c-3b-4b, plan v2 §D.1, piste B — décision 7 du
 * propriétaire). Sous le document, UNE rangée de 45 points : un filet d'un
 * point, puis UN enfant de 44 points, sans marge au-dessus ni remplissage en
 * bas — sur un iPhone de 320 × 568, c'est ce qui garde au document 60 % de
 * la hauteur. L'enfant dit, selon `peutValider` (appelée UNE fois par rendu,
 * ici et nulle part ailleurs : `validation-devis.js`, la seule porte), l'état
 * de la chaîne et l'ISSUE que la saisie lui passe :
 *   - le bouton « Valider et numéroter », qui ouvre la feuille de
 *     confirmation (datée par l'INSTANTANÉ, `confirmationDeLaValidation`) ;
 *     « Valider et numéroter » dans la feuille ferme la feuille PUIS rend la
 *     décision lue à l'appui à la saisie (`onValider`) ;
 *   - « Refaire l’aperçu » quand refaire l'aperçu peut suffire (une liste
 *     non lue, un logo arrivé en partie ; OP029, OP030) — sa phrase va en
 *     PREMIÈRE ligne de « Ce que montre cet aperçu », et VoiceOver l'annonce ;
 *   - la phrase COURTE d'une règle en échec, sur deux lignes au plus ;
 *   - « Ce devis n’a pas été validé… » après un refus définitif ;
 *   - pendant la chaîne, l'étape en cours, sans bouton — et « Présentation »
 *     cachée (N21) : on ne change pas de présentation au milieu d'une
 *     validation.
 * APRÈS UN REFUS, JAMAIS LE BOUTON « VALIDER ET NUMÉROTER » (CODE-1) : la
 * même empreinte rendrait le même refus. L'issue appartient à la LECTURE
 * (M-1) : c'est la saisie qui la garde, et qui ne la passe qu'à une séance
 * de la même lecture — un changement de présentation la garde, « Refaire
 * l’aperçu » l'efface.
 * « Détails de la fabrication » (Opus Dev) est la DERNIÈRE ligne du dépliant
 * « Ce que montre cet aperçu », et n'occupe plus de rangée sous le document.
 *
 * AUCUN BOUTON D'OPUS QUI ENVOIE, PARTAGE OU IMPRIME.
 */
import React, {
  useEffect, useRef, useState, useSyncExternalStore,
} from 'react';
import {
  View, Text, Pressable, ScrollView, ActivityIndicator, Platform, StyleSheet,
} from 'react-native';
import {
  C, F, T, S, TOUCHE, APPUI, interligne,
} from '../theme';
import { BtnMain, BtnOutline, Option } from './ui';
import { ChevronRight, ChevronDown } from './icons';
import AfficheurPdf from './AfficheurPdf';
import FeuilleBas from './FeuilleBas';
import * as retour from '../lib/retour';
import { TEXTES_DE_LA_VALIDATION } from '../lib/devis';
import { peutValider, confirmationDeLaValidation, texteDeLEtape } from '../lib/validation-devis';
import {
  TEXTES_DE_L_ECRAN, BOUTONS, PHRASE_POLICES_DU_TELEPHONE, resumeDuDocument, ligneAvantLeDocument, phrasesDeLApercu,
  PRESENTATIONS_DE_L_ECRAN, nomDeLaPresentation, teteDuChoix, logoIllisible,
  resumeDuDocumentValide,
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

/* CE QUI NE SERT QU'À OPUS DEV DANS CET ÉCRAN (2c-3b-2, allègement du
   paquet publié) : les « Détails de la fabrication » (`detailsDeFabrication`)
   et leurs textes (`TEXTES_D_OPUS_DEV`) vivent dans `empreintes-apercu.js`,
   chargé par ce `require` DANS la branche « if (__DEV__) { … } » (M0) ; leur
   vue ne se rend que sous `__DEV__ &&`, que Metro plie. Dans la version
   publiée : ni leur code ni leurs phrases dans le `.hbc`. */
function outilsDev() {
  if (__DEV__) {
    return require('../lib/empreintes-apercu');
  }
  return null;
}

/* M1 : l'étape « Présentation « … »… » d'une séance née d'un choix est une
   attente comme les autres ; 2c-3b-2 : celle de la marque d'une page
   validée aussi. */
const ATTENTE = new Set(['repos', 'attente_precedent', 'enregistrement', 'lecture', 'presentation', 'mise_en_page', 'marque',
  'marque_valide']);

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
  valide: etat.valide === true,
});

/* 2c-3b-2 (cahier 2c-3b §4.8, DR-20) : le résumé et la ligne pour VoiceOver
   d'une page VALIDÉE (l'exemple « devis validé » d'Opus Dev) sont les
   SIENS — « « APERÇU » sur chaque page » y serait faux. Le résumé LIT les
   marques que la page porte (`etat.marques`). */
const resumeDeLEtat = (etat) => (etat.valide === true ? resumeDuDocumentValide(etat.pages, etat.marques) : resumeDuDocument(etat.pages));
/* La ligne de l'exemple « devis validé » (`ligneAvantLExempleValide`) vit
   dans `empreintes-apercu.js` (2c-3b-2, allègement), lue dans le `?` d'un
   ternaire sur `__DEV__` : aujourd'hui, seule une séance d'Opus Dev (cet
   exemple) a une page validée. Dans la version publiée, une page validée
   retombe sur la ligne de l'aperçu — inatteignable aujourd'hui ; le jour où
   un vrai devis validé s'affichera (2c-3b-4), il lui faudra SA ligne, que
   « Exemple de devis validé » n'aurait pas été non plus. */
const ligneAvantDeLEtat = (etat) => (etat.valide === true
  ? (__DEV__ ? require('../lib/empreintes-apercu').ligneAvantLExempleValide(etat.pages) : ligneAvantLeDocument(etat.pages))
  : ligneAvantLeDocument(etat.pages));

const TV = TEXTES_DE_LA_VALIDATION;

/**
 * `seance` : la séance (`creerSeance`) ; `onRevenir()` : « Revenir au devis »
 * (la carte se ferme) ; `onChoisirPresentation(cle, seance)` (M1) : une
 * autre présentation est choisie.
 * 2c-3b-4b (plan v2 §D.1) : `plateforme` (`'ios'`, `'android'`, `'web'`,
 * passée par la carte) ; `issue` : l'issue de la dernière validation de
 * CETTE lecture (la saisie la garde) ; `etapeDeLaChaine` : l'étape de la
 * chaîne en cours (`'enregistrement'`, `'validation'`, `'fabrication'`,
 * `'rangement'`), `null` hors de la chaîne ; `onValider(decision)` : la
 * confirmation est donnée ; `onRefaire()` : « Refaire l’aperçu ». Sans
 * `onValider` (les exemples d'Opus Dev), la zone ne s'affiche jamais : leur
 * séance est un exemple, et `peutValider` se tait.
 */
export default function ApercuDevis({
  seance, onRevenir = null, onChoisirPresentation = null,
  plateforme = null, issue = null, etapeDeLaChaine = null, onValider = null, onRefaire = null,
}) {
  const etat = useSyncExternalStore(seance.abonner, seance.lire, seance.lire);
  /* L'ARRÊT AU DÉMONTAGE : un seul mécanisme pour tous les chemins de sortie. */
  useEffect(() => () => seance.arreter(), [seance]);

  /* LA ZONE DE VALIDATION (plan v2 §D.1) : la décision, UNE fois par rendu
     (`peutValider` n'est appelée qu'ici) ; l'étape de la chaîne ; et les
     trois gardes, telles quelles. */
  const decision = peutValider(etat, plateforme);
  const enChaine = typeof etapeDeLaChaine === 'string' && etapeDeLaChaine !== '';
  /* UNE ERREUR SORTIE DE LA CHAÎNE (issue `inconnue`, 21/12) : on ne sait
     pas si le devis a été validé — ni le bouton (rejouer rejouerait la même
     erreur), ni « n’a pas été validé » (ce serait peut-être faux) : sa
     phrase, qui renvoie à « Mes devis ». */
  const issueInconnue = !!issue && issue.genre === 'inconnue';
  const boutonValider = !enChaine && !(issue && issue.genre === 'refus') && !issueInconnue && decision.visible === true && decision.suite === 'valider';
  const boutonRefaire = !enChaine && (decision.suite === 'refaire' || (issue && issue.genre === 'refus' && issue.suite === 'refaire'));
  const phraseNonValide = !enChaine && issue && issue.genre === 'refus' && issue.suite === 'revenir';
  const phraseInconnue = !enChaine && issueInconnue;
  /* La zone de validation PARLE-t-elle ? (la même suite de conditions que
     son rendu, plus bas). Si oui, A9 ne se pose pas au-dessus du document
     (CODE-6) : elle reste dans « Ce que montre cet aperçu ». */
  const zoneParle = !!(enChaine || boutonValider || boutonRefaire || phraseNonValide || phraseInconnue || decision.phrase);
  /* La PREMIÈRE ligne du dépliant : la phrase d'un refus (la base l'a dit,
     le bandeau aussi), ou celle d'une règle qui propose « Refaire
     l’aperçu » — la rangée n'a pas la place de la dire. */
  const premiereLigne = enChaine ? null : (issue && issue.genre === 'refus' && issue.phrase
    ? issue.phrase : (decision.suite === 'refaire' ? decision.phrase : null));
  /* …et VoiceOver l'annonce : une phrase qu'on ne voit qu'en ouvrant le
     dépliant n'existe pas, sinon, pour qui ne voit pas l'écran. */
  const phraseAAnnoncer = !enChaine && decision.suite === 'refaire' ? decision.phrase : null;
  useEffect(() => {
    if (phraseAAnnoncer) retour.annoncer(phraseAAnnoncer);
  }, [phraseAAnnoncer]);

  /* LA FEUILLE DE CONFIRMATION, relue à l'OUVERTURE dans l'état de
     l'instant : un double appui n'en ouvre qu'une (une référence : deux
     appuis rapprochés passent tous les deux avant le rendu suivant). */
  /* `null` : le document ; `ce_qu_il_montre` ; `presentation` (M1) ;
     `details` (`__DEV__`). */
  const [vue, setVue] = useState(null);
  const [confirmation, setConfirmation] = useState(null);
  const ouverteRef = useRef(false);
  const ouvrirConfirmation = () => {
    if (ouverteRef.current || enChaine || !onValider) return;
    const c = confirmationDeLaValidation(seance.pourValider());
    if (!c) return;
    ouverteRef.current = true;
    setConfirmation(c);
  };
  const fermerConfirmation = () => {
    ouverteRef.current = false;
    setConfirmation(null);
  };
  /* « Valider et numéroter » DANS la feuille : la feuille se ferme, PUIS la
     décision lue à l'appui part à la saisie (M-2 : elle ne la recalcule
     pas). */
  /* Le choix de la présentation se replie aussi : pendant la chaîne, on
     ne change pas de présentation (N21). */
  const confirmer = () => {
    fermerConfirmation();
    setVue((v) => (v === 'presentation' ? null : v));
    if (onValider) onValider(decision);
  };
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
        <Text style={s.resume} accessibilityRole="header">{resumeDeLEtat(etat)}</Text>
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
        {!!nom && !!onChoisirPresentation && !enChaine && (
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
          {!!premiereLigne && <Text style={s.phrasePremiere}>{premiereLigne}</Text>}
          {phrasesDeLEtat(etat).map((p) => <Text key={p} style={s.phraseListe}>{p}</Text>)}
          {/* « DÉTAILS DE LA FABRICATION » (Opus Dev) : la DERNIÈRE ligne du
              dépliant (piste B, décision 7) — plus une rangée sous le
              document, qui prenait 45 points au document sur un petit
              iPhone. */}
          {__DEV__ && (
            <View style={s.dev}>
              <Pressable
                onPress={ouvrirDetails}
                accessibilityRole="button"
                accessibilityState={{ expanded: false }}
                accessibilityLabel={outilsDev().TEXTES_D_OPUS_DEV.details}
                style={({ pressed }) => [s.rangee, s.rangeeSansFilet, s.rangeeDansLaListe, pressed && APPUI.discret]}
              >
                <Text style={s.rangeeTexte}>{outilsDev().TEXTES_D_OPUS_DEV.details}</Text>
                <ChevronRight size={16} color={C.accent2} />
              </Pressable>
            </View>
          )}
        </ScrollView>
      )}

      {__DEV__ && vue === 'details' && (
        <ScrollView style={s.place} contentContainerStyle={s.phrases}>
          {/* « Revenir au document » ferme les Détails (X2). */}
          <Pressable
            onPress={() => setVue(null)}
            accessibilityRole="button"
            accessibilityLabel={outilsDev().TEXTES_D_OPUS_DEV.replier}
            style={({ pressed }) => [s.rangee, s.rangeeDansLaListe, pressed && APPUI.discret]}
          >
            <Text style={s.rangeeTexte}>{outilsDev().TEXTES_D_OPUS_DEV.replier}</Text>
            <ChevronDown size={16} color={C.accent2} />
          </Pressable>
          <Text style={s.rangeeTexte} accessibilityRole="header">{outilsDev().TEXTES_D_OPUS_DEV.details}</Text>
          {outilsDev().detailsDeFabrication({
            etat,
            plateforme: { version: Platform.Version },
            afficheur: adresses,
            empreintes: empreintes && typeof empreintes === 'object' ? empreintes : null,
            comparaison: comparaisonDev(etat),
          }).map((l) => <Text key={l} style={s.detail}>{l}</Text>)}
          {empreintes === 'calcul' && <Text style={s.detail}>{outilsDev().TEXTES_D_OPUS_DEV.calculEmpreintes}</Text>}
        </ScrollView>
      )}

      {vue === null && (
        <View style={s.place}>
          {logoIllisible(etat.faits) && !zoneParle && <Text style={s.phrase}>{TEXTES_DE_L_ECRAN.logoIllisible}</Text>}
          {surLeTelephone && issueDesPolices(etat.polices) === 'telephone' && (
            <Text style={s.phrase}>{PHRASE_POLICES_DU_TELEPHONE}</Text>
          )}
          {surLeTelephone && <Text style={s.avant}>{ligneAvantDeLEtat(etat)}</Text>}
          {surLeTelephone ? (
            <AfficheurPdf
              key={etat.uri}
              uri={etat.uri}
              onEchec={(detail) => seance.echecAffichage(detail)}
              onAdresses={setAdresses}
            />
          ) : (
            <AfficheurPdf html={etat.html} valide={etat.valide === true} />
          )}
        </View>
      )}

      {/* LA ZONE DE VALIDATION (piste B) : un filet d'un point, puis UN
          enfant de 44 points — rien d'autre, ni marge au-dessus ni
          remplissage en bas. Elle n'existe que quand elle a quelque chose à
          dire (jamais pour un exemple). */}
      {enChaine ? (
        <View style={s.zone} accessibilityLiveRegion="polite">
          <View style={s.zoneEnfant}>
            <Text style={s.zonePhrase} numberOfLines={2}>{texteDeLEtape(etapeDeLaChaine)}</Text>
          </View>
        </View>
      ) : boutonValider ? (
        <View style={s.zone}>
          <BtnMain label={TV.valider} onPress={ouvrirConfirmation} style={s.zoneBouton} />
        </View>
      ) : boutonRefaire ? (
        <View style={s.zone}>
          <BtnMain label={TV.refaireLApercu} onPress={() => { if (onRefaire) onRefaire(); }} style={s.zoneBouton} />
        </View>
      ) : phraseNonValide ? (
        <View style={s.zone}>
          <View style={s.zoneEnfant}>
            <Text style={s.zonePhrase} numberOfLines={2}>{TV.nonValide}</Text>
          </View>
        </View>
      ) : phraseInconnue ? (
        <View style={s.zone}>
          <View style={s.zoneEnfant}>
            <Text style={s.zonePhrase} numberOfLines={2}>{TV.erreurDeLaChaine}</Text>
          </View>
        </View>
      ) : decision.phrase ? (
        <View style={s.zone}>
          <View style={s.zoneEnfant}>
            <Text style={s.zonePhrase} numberOfLines={2}>{decision.phrase}</Text>
          </View>
        </View>
      ) : null}

      {!!confirmation && (
        <FeuilleBas titre={confirmation.titre} onFermer={fermerConfirmation}>
          <Text style={s.phraseListe}>{confirmation.corps}</Text>
          {!!confirmation.essai && <Text style={s.phraseListe}>{confirmation.essai}</Text>}
          <View style={s.feuilleBoutons}>
            <BtnMain block label={confirmation.confirmer} onPress={confirmer} />
            <BtnOutline label={confirmation.annuler} onPress={fermerConfirmation} />
          </View>
        </FeuilleBas>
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
  /* « Détails de la fabrication » dans le dépliant : la liste porte déjà la
     gouttière. */
  rangeeDansLaListe: { paddingHorizontal: 0 },
  dev: { borderTopWidth: 1, borderTopColor: C.line },
  /* La première ligne du dépliant : la phrase d'un refus, ou d'une règle qui
     propose « Refaire l’aperçu » — dite d'abord. */
  phrasePremiere: { fontFamily: F.inter6, fontSize: T.courant, color: C.ink, lineHeight: interligne(T.courant) },
  /* LA ZONE (piste B) : 1 + 44 = 45 points. La structure (le filet) a
     l'angle vif ; le bouton FLOTTE (arrondi, `BtnMain`), sans la marge de
     `block`. La phrase : deux lignes au plus (2 × 16 + 8 ≤ 44). */
  zone: { borderTopWidth: 1, borderTopColor: C.line, paddingHorizontal: S.lg, backgroundColor: C.surface },
  zoneBouton: { alignSelf: 'stretch', marginTop: 0 },
  zoneEnfant: { minHeight: TOUCHE, justifyContent: 'center', alignItems: 'center', paddingVertical: S.xs },
  zonePhrase: {
    fontFamily: F.inter, fontSize: T.petit, color: C.ink, lineHeight: interligne(T.petit), textAlign: 'center',
  },
  feuilleBoutons: { gap: S.sm, marginTop: S.md },
});
