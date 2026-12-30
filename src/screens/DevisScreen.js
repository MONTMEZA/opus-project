/**
 * « MES DEVIS » — la liste des devis (lot 1 du module devis, 22/10/2026 ;
 * les devis validés depuis 2c-3b-4a).
 *
 * Ouverte depuis « Mon profil », au même rang que « Mes clients » et « Mon
 * entreprise » : un outil de travail se trouve sans fouiller. Pour un compte
 * professionnel seulement — un particulier n'a pas de devis à écrire.
 *
 * CE QU'ELLE DIT, ET CE QU'ELLE NE DIT PAS
 * ----------------------------------------
 *   - TROIS ÉTATS, et le deuxième n'est jamais confondu avec le troisième :
 *     « Lecture impossible » avec un vrai bouton « Réessayer », jamais
 *     « Aucun devis » devant une lecture qui a échoué (la règle de « Pour
 *     moi » du 05/10 : un travail qui n'a pas pu se faire ne ressemble
 *     jamais à un travail fait). Une base où la section 49 n'est pas posée
 *     le dit aussi : « la base n'est pas à jour » ;
 *   - BORNÉE, et elle le DIT : depuis 2c-5a, chaque CASE porte au plus 28
 *     cartes, et une case coupée dit combien elle n'affiche pas (le pied de
 *     2c-3b-4a, `piedTronque`, a disparu) — une liste coupée en silence
 *     cache du travail ;
 *   - DANS L'ORDRE DE LA BASE (`mes_devis_en_liste`, 57.6 depuis 2c-5a) :
 *     une bande en tête pour les devis validés dont le document n'est pas
 *     rangé (« Document à ranger »), puis les six cases (Brouillons, En
 *     attente, À modifier, Acceptés, Refusés, Sans suite). La case d'un
 *     devis et sa place viennent de la base, jamais de l'écran : « En
 *     attente » commence par la validité qui finit le plus TÔT, « Sans
 *     suite » par celle qui a fini le plus récemment, les autres par le plus
 *     récent. TROIS pastilles : « Brouillon », « Validé », « Document à
 *     ranger » ; le compte en tête les dit, accordés (« 2 brouillons · 2
 *     validés, dont 1 document à ranger », `compteDesDevis`) ;
 *   - UN APPUI OUVRE LE BON ÉCRAN : un brouillon ouvre la SAISIE, un devis
 *     validé sa FICHE — la carte rend le DEVIS (son statut et son état),
 *     jamais un identifiant seul : la porte unique (`ouvrirUnDevis`,
 *     `OpusApp`) choisit selon le statut lu ;
 *   - « Total TTC » au régime réel, « Total » en franchise ou quand le
 *     régime n'est pas connu : un artisan en franchise ne facture pas de
 *     TVA, et un régime qu'on n'a pas pu lire ne permet pas de nommer la
 *     taxe.
 *
 * « MA BASE DE POSTES » (lot P) : une porte pleine largeur — sous la ligne
 * du compte jusqu'à 2c-5a, au PIED de la liste depuis (la grille des cases
 * vient juste sous « Nouveau devis », cahier 2c-5 v2 §5.2). C'est l'une des deux portes ;
 * l'autre est dans « Mon profil », parce que cet en-tête n'existe pas
 * pendant la toute première lecture de la liste.
 *
 * LES EXEMPLES DE L'APERÇU (2c-1, cahier §6.4) — Opus Dev SEULEMENT : sous
 * « Ma base de postes », quand `__DEV__` ET `STATUT === 'essai'`, une ligne et
 * cinq boutons EN COLONNE (trois côte à côte ne tenaient déjà pas à 320
 * points ; deux de plus en 2c-2).
 * Ils ne lisent ni n'écrivent la base : l'exemple est fabriqué en mémoire, au
 * geste (`apercu-exemples.js`, chargé à ce moment-là par OpusApp). Une
 * version publiée ne les montre jamais : `__DEV__` y est faux. Leur liste et
 * leurs noms (`EXEMPLES_APERCU`, `TEXTES_D_OPUS_DEV`) vivent dans
 * `empreintes-apercu.js` depuis l'allègement de 2c-3b-2 : ils partaient
 * d'ici dans la version publiée ; ils sont lus dans le `?` d'un ternaire sur
 * `__DEV__`, la seule forme que Metro retire du paquet publié (M0).
 *
 * EN CASES (2c-5a, cahier 2c-5 v2 §5.2, T35 à T40). Deux rangées de trois
 * cases de même largeur — « Brouillons · En attente · À modifier » /
 * « Acceptés · Refusés · Sans suite » —, chacune un bouton d'au moins 44
 * points, 96 points réservés, qui ne sautent jamais. Le nombre d'une case
 * vient de ce que la BASE a compté avant la coupe (`totaux`), jamais du
 * nombre de cartes reçues. La case d'une carte est celle que la base a
 * rendue (`rangement.zone`), jamais recalculée ici (T15). Les cartes dont
 * le document est à ranger s'épinglent dans une BANDE au-dessus de la
 * grille, quelle que soit la case (T38). Une case vide dit où arrive un
 * devis ; une case coupée dit combien ne sont pas affichés ; JAMAIS
 * « Aucun… » sous une case qui en compte (T17). La case choisie vit dans
 * `OpusApp` (T35) : au retour d'un devis, c'est la sienne, et la liste
 * défile jusqu'à lui. Aucune grille quand l'artisan n'a aucun devis
 * (ECRAN-22). Les exemples d'Opus Dev passent en PIED de liste (ECRAN-16).
 *
 * LA SONDE DU PARTAGE (2c-4a) a vécu ici, dans Opus Dev, le temps de son
 * diagnostic (l'essai du 22/12 sur l'iPhone) ; elle est RETIRÉE avec 2c-4b
 * (cahier 2c-4 v3 §3.1, E23). Quitter « Mes devis » efface toujours les
 * fichiers préparés d'un envoi (`OpusApp`, T13, CTL-21).
 */
import React from 'react';
import {
  View, Text, FlatList, Pressable, ActivityIndicator, Platform, StyleSheet,
} from 'react-native';
import {
  C, F, T, S, R, GOUTTIERE, CARTE_PLEINE, TOUCHE, APPUI, interligne, surFond,
} from '../theme';
import {
  BtnMain, BtnOutline, EmptyState, Montant,
} from '../components/ui';
import { FileText, ChevronRight } from '../components/icons';
import { CLAVIER } from '../lib/clavier';
import {
  origineLisible, depuisLisible, libelleCarteDevis, libelleCarteDevisValide,
  TEXTES_DE_LA_VALIDATION, compteDesDevis, titreDeLaListe, etatDansMesDevis, estValide, pastilleDeLaListe, jourDeValidation,
  remplirTexte, libelleDuTotalFige,
} from '../lib/devis';
import { dateFrancaise } from '../lib/entreprise';
import { STATUT } from '../data/legal';
import {
  ZONES, TEXTES_DE_LA_REPONSE, caseDeLaCarte, nomDeLaCase, phraseDeLaCase, mentionDeLaCarte, titreDeLaBande,
  phraseDesNonClasses,
} from '../lib/reponse-devis';

/* La grille, dans l'ordre du propriétaire (Q1) : deux rangées de trois. */
const RANGEES_DE_LA_GRILLE = Object.freeze([ZONES.slice(0, 3), ZONES.slice(3, 6)]);

/* Le fond de chaque pastille — son ENCRE se calcule (`surFond`) : écrite en
   dur, elle serait fausse le jour où ce fond change. Les fonds du cahier
   (§6.4) : le bleu acier pour « Brouillon » (inchangé) ET pour « Validé »,
   l'orange pâle pour ce qui attend (« Document à ranger »). Le TEXTE de la
   pastille dit l'état, jamais la couleur seule. Exporté : la fiche d'un
   devis validé (`FicheDevisValide`, étape C) prend les MÊMES fonds, écrits
   ici une seule fois.
   2c-3b-4b (décision 3 du propriétaire, plan v2 §D.6) : « Validé » passe
   en NOIR (`C.ink`) — on le distingue d'un brouillon d'un coup d'œil ; son
   encre reste calculée. */
export const FOND_PAR_ETAT = Object.freeze({ brouillon: C.accent2, valide: C.ink, a_ranger: C.accentBg });

/* Une carte par devis, mémorisée : elle ne reçoit que des VALEURS. Un devis
   VALIDÉ (2c-3b-4a) : son numéro puis son objet, « validé le … » à la place
   de « commencé le … », et AUCUNE ligne de client sans lien (jamais « Client
   à choisir » : il en a un, figé dans le devis). */
const CarteDevis = React.memo(function CarteDevis({
  id, etat = 'brouillon', numero = null, valideLe = null, objet, client, origine, total, libelleTotal, reduction = false,
  modifie, commence, mention = null, onOuvrir,
}) {
  const valide = etat === 'valide' || etat === 'a_ranger';
  const fond = FOND_PAR_ETAT[etat] || FOND_PAR_ETAT.brouillon;
  return (
    <Pressable
      onPress={() => onOuvrir(id)}
      accessibilityRole="button"
      /* Sur iOS, cette étiquette REMPLACE celles des enfants : elle dit donc
         aussi le total et « réduction comprise », écrits dessous (relecture
         ÉCRAN-14 du lot 2a). Un devis validé a son préfixe à lui : « Ouvrir
         le brouillon » ne compte que les brouillons. */
      accessibilityLabel={valide
        ? libelleCarteDevisValide({
          numero, objet, client, libelleTotal, total, reduction, aRanger: etat === 'a_ranger', mention,
        })
        : libelleCarteDevis({
          objet, client, libelleTotal, total, reduction, mention,
        })}
      style={({ pressed }) => [s.carte, pressed && APPUI.discret]}
    >
      <View style={s.haut}>
        <View style={[s.pastille, { backgroundColor: fond }]}>
          <Text style={[s.pastilleTexte, { color: surFond(fond) }]}>{pastilleDeLaListe({ etat })}</Text>
        </View>
        <Text style={s.modifie} numberOfLines={1}>{!valide && modifie ? `modifié ${modifie}` : ''}</Text>
      </View>
      <View style={s.corps}>
        <View style={s.textes}>
          {valide && <Text style={s.numero} numberOfLines={1}>{numero || TEXTES_DE_LA_VALIDATION.sansNumero}</Text>}
          <Text style={s.objet} numberOfLines={2}>{objet || 'Sans objet'}</Text>
          {valide
            ? (!!client && <Text style={s.client} numberOfLines={1}>{client}</Text>)
            : <Text style={s.client} numberOfLines={1}>{client || 'Client à choisir'}</Text>}
          {!!origine && <Text style={s.meta} numberOfLines={1}>{origine}</Text>}
          {/* « Commencé le … » : la date de CRÉATION du brouillon, jamais une
              date de rédaction. Un devis validé dit le JOUR de sa validation,
              celui que sa page imprime (le jour de Paris). */}
          {valide
            ? (!!valideLe && (
              <Text style={s.meta} numberOfLines={1}>{remplirTexte(TEXTES_DE_LA_VALIDATION.valideLe, valideLe)}</Text>
            ))
            : (!!commence && <Text style={s.meta} numberOfLines={1}>{`commencé le ${commence}`}</Text>)}
          {/* 2c-5a (§5.2, ECRAN-9) : la MENTION de la case — 170 points au
              plus, sur une ligne : la date partait la première. */}
          {!!mention && <Text style={s.mention} numberOfLines={1}>{mention}</Text>}
        </View>
        <View style={s.droite}>
          <Text style={s.libelle}>{libelleTotal}</Text>
          <Montant centimes={total} fort />
          {/* Le total est NET : une réduction se dit sous lui (lot 2a). */}
          {reduction && <Text style={s.libelle}>réduction comprise</Text>}
        </View>
        <ChevronRight size={15} color={C.muted} />
      </View>
    </Pressable>
  );
});

/* Le séparateur, déclaré au niveau du MODULE. */
function Intervalle() {
  return <View style={s.intervalle} />;
}

/* UNE CASE DE LA GRILLE : un bouton d'onglet, de 44 points de haut quoi
   qu'il arrive (la grille ne saute jamais), qui dit son nom ET son nombre ;
   choisie, elle se remplit d'encre — et le dit à VoiceOver (`selected`,
   `aria-selected` au navigateur), jamais par la couleur seule. */
function CaseDeLaGrille({ zone, libelle, choisie, onChoisir }) {
  return (
    <Pressable
      onPress={() => onChoisir(zone)}
      accessibilityRole="tab"
      accessibilityState={{ selected: !!choisie }}
      aria-selected={!!choisie}
      accessibilityLabel={libelle}
      style={({ pressed }) => [s.case_, choisie && s.caseChoisie, pressed && APPUI.plein]}
    >
      <Text style={[s.caseTexte, choisie && s.caseTexteChoisie]} numberOfLines={2}>{libelle}</Text>
    </Pressable>
  );
}

export default function DevisScreen({
  devis = [], etat = 'vide', lus = false, enRetard = false, regime = null,
  totaux = null, zone = null, onZone = null, cible = null, onCibleVue = null,
  onRecharger, onOuvrir, onNouveau, onMaBase = null, onExemple = null, onExempleVolet = null,
}) {
  const libelleTotal = regime === 'reel' ? 'Total TTC' : 'Total';
  /* L'appui rend le DEVIS LU (son statut, son état, son numéro), jamais un
     identifiant seul : la porte unique choisit la saisie ou la fiche. */
  const parId = React.useMemo(() => new Map(devis.map((d) => [String(d.id), d])), [devis]);
  const ouvrir = React.useCallback((id) => {
    const d = parId.get(String(id));
    if (d && onOuvrir) onOuvrir(d);
  }, [parId, onOuvrir]);
  const liste = React.useRef(null);

  /* LES CARTES, PAR CASE — la case que la base a rendue (`caseDeLaCarte`),
     dans l'ordre de la liste lue, jamais retriée (D.4). */
  const parCase = React.useMemo(() => {
    const m = new Map([...['a_ranger', ...ZONES].map((z) => [z, []]), [null, []]]);
    for (const d of devis) {
      const z = caseDeLaCarte(d);
      (m.get(m.has(z) ? z : null)).push(d);
    }
    return m;
  }, [devis]);
  /* LES NOMBRES DES CASES, ou `null` tant qu'ils ne sont pas connus (la
     liste n'a jamais été lue : la saisie a pu y poser un brouillon) — les
     cases s'écrivent alors SANS nombre, et aucune phrase de case ne se dit
     (relecture CODE-3 : « Brouillons (0) » et « Aucun brouillon. » sous la
     carte d'un brouillon). `nombre` vaut 0 pour un nombre inconnu : « aucun
     devis » ne se juge que sur la liste. */
  const t = totaux && typeof totaux === 'object' ? totaux : null;
  const nombre = (z) => (t && Number.isSafeInteger(Number(t[z])) && Number(t[z]) > 0 ? Number(t[z]) : 0);
  const choisie = ZONES.includes(zone) ? zone : 'brouillon';
  const cartes = parCase.get(choisie) || [];
  const bande = parCase.get('a_ranger') || [];
  const nonClasses = parCase.get(null) || [];

  /* LE DEVIS QU'ON VIENT DE QUITTER (T35) : s'il est parmi les cartes de sa
     case, la liste défile jusqu'à lui, une fois ; s'il n'y est pas alors
     que la case est coupée, une phrase le dit — jamais un défilement vers
     rien. */
  const indexCible = cible && cible.zone === choisie ? cartes.findIndex((d) => String(d.id) === String(cible.id)) : -1;
  const cibleCachee = !!cible && cible.zone === choisie && indexCible < 0 && nombre(choisie) > cartes.length;
  React.useEffect(() => {
    if (indexCible < 0 || !liste.current) return undefined;
    const minuterie = setTimeout(() => {
      try { liste.current.scrollToIndex({ index: indexCible, viewPosition: 0.3, animated: true }); } catch (e) { /* plus haut */ }
      if (onCibleVue) onCibleVue();
    }, 50);
    return () => clearTimeout(minuterie);
  }, [indexCible, onCibleVue]);

  if ((etat === 'chargement' || etat === 'vide') && devis.length === 0) {
    return (
      <View style={s.attente}>
        <ActivityIndicator color={C.accent} />
        <Text style={s.attenteTexte}>Lecture de vos devis…</Text>
      </View>
    );
  }

  /* UNE RELECTURE RATÉE NE VIDE PAS L'ÉCRAN DE TRAVAIL (relecture « écran »
     des étapes 4 à 7, B3) : la liste est relue à chaque retour d'un devis, et
     sur un chantier le réseau va et vient. Ce qui a déjà été lu RESTE, sous
     une rangée qui dit qu'il n'est pas à jour. « Lecture impossible » plein
     écran, seulement quand rien n'a jamais été lu. */
  const echec = etat === 'echec';
  const garderLaListe = echec && lus;
  /* AUCUN DEVIS DU TOUT (ECRAN-22) : ni grille, ni bande — la phrase qui
     dit ce qu'est « Mes devis » et où arrive un devis. Jugé sur ce que la
     base a COMPTÉ, pas sur des cartes : une case coupée n'est pas vide. */
  const aucun = !echec && devis.length === 0 && ['a_ranger', ...ZONES].every((z) => nombre(z) === 0);

  const vide = etat === 'echec'
    ? (
      <EmptyState
        icone={FileText}
        titre="Lecture impossible"
        action={onRecharger ? { label: 'Réessayer', onPress: onRecharger } : null}
      >
        {enRetard
          ? 'La base n’est pas encore à jour pour les devis : ce n’est pas que vous n’en avez pas. Réessayez plus tard.'
          : 'Vos devis n’ont pas pu être lus. Ce n’est pas que vous n’en avez pas : la base n’a pas répondu.'}
      </EmptyState>
    )
    : (
      <EmptyState
        icone={FileText}
        titre="Aucun devis pour le moment"
        action={onNouveau ? { label: 'Nouveau devis', onPress: onNouveau } : null}
      >
        {TEXTES_DE_LA_VALIDATION.listeVide}
      </EmptyState>
    );

  /* LE COMPTE NE SE DIT QUE D'UNE LECTURE RÉUSSIE : au-dessus de « Lecture
     impossible », « 0 brouillon » disait exactement « Aucun devis » — ce que
     la règle interdit (B2). Depuis 2c-3b-4a, il dit les trois états, chaque
     morceau seulement s'il n'est pas nul ; sinon le titre — « Mes devis »
     dès qu'un devis validé est dans la liste gardée, « Mes brouillons »
     autrement. */
  /* 2c-5a (constructeur 4) : avec les nombres que la base a comptés avant
     la coupe (`totaux`, ceux des cases) — une case coupée ne fait plus dire
     un compte faux. */
  const compte = etat === 'ok' ? compteDesDevis(devis, totaux) : '';

  /* UNE CARTE — écrite UNE fois, pour la bande comme pour la liste (le nom
     figé du client et le libellé de son total ne s'écrivent qu'ici). */
  const carte = (item) => (
    <CarteDevis
      id={item.id}
      etat={etatDansMesDevis(item) || 'brouillon'}
      numero={item.numero}
      valideLe={jourDeValidation(item)}
      objet={item.objet}
      /* LE NOM DU CARNET NE VA QU'AUX BROUILLONS (relecture ÉCRAN-1 de
         2c-3b-4a) : celui d'un devis validé est FIGÉ dans son bloc, et
         la fiche du carnet peut avoir été renommée depuis — la carte
         aurait dit un autre nom que la fiche du même devis.
         2c-3b-4b (décision 4, plan v2 §D.6, M-14) : la carte d'un devis
         validé dit le nom FIGÉ, lu par la projection (`item.fige`) ;
         illisible → aucun nom, JAMAIS celui du carnet d'aujourd'hui. Son
         libellé de total suit le régime FIGÉ ; un brouillon garde celui
         d'aujourd'hui. */
      client={estValide(item) ? (item.fige ? item.fige.clientNom : null) : (item.client && item.client.nom)}
      origine={origineLisible(item)}
      total={item.totalTtcCentimes}
      libelleTotal={estValide(item) ? libelleDuTotalFige(item.fige ? item.fige.regime : null) : libelleTotal}
      reduction={Number(item.remiseHtCentimes) > 0}
      modifie={depuisLisible(item.modifieLe)}
      commence={dateFrancaise(item.createdAt)}
      /* 2c-5b : un BROUILLON aussi porte sa mention quand il est la nouvelle
         version d'un devis (« Fait suite à DEV-… ») ; un brouillon ordinaire
         n'en a pas (`mentionDeLaCarte` rend `null`). */
      mention={mentionDeLaCarte(item.rangement)}
      onOuvrir={ouvrir}
    />
  );

  const phraseCase = phraseDeLaCase(choisie, { total: t ? nombre(choisie) : null, affichees: cartes.length });
  const titreBande = titreDeLaBande(bande.length);
  const entete = (
    <View style={s.entete}>
      <View style={s.ligneHaut}>
        <Text style={s.compte}>
          {compte || titreDeLaListe(devis)}
        </Text>
        <BtnMain label="Nouveau devis" onPress={onNouveau} />
      </View>
      {garderLaListe && (
        <View style={s.nonActualisee} accessibilityLiveRegion="polite">
          <Text style={s.nonActualiseeTexte}>
            {enRetard
              ? 'Liste non actualisée : la base n’est pas encore à jour pour les devis. Ce qui est affiché date de votre dernière lecture.'
              : 'Liste non actualisée : vos devis n’ont pas pu être relus. Ce qui est affiché date de votre dernière lecture.'}
          </Text>
          {!!onRecharger && <BtnOutline label="Réessayer" onPress={onRecharger} />}
        </View>
      )}
      {/* LA BANDE (T38) : au-dessus de la grille, quelle que soit la case —
          au navigateur, la phrase qui dit que le document se range sur
          iPhone. */}
      {!aucun && bande.length > 0 && (
        <View style={s.bande}>
          <Text style={s.bandeTitre}>{titreBande}</Text>
          {Platform.OS !== 'ios' && <Text style={s.phraseCase}>{TEXTES_DE_LA_REPONSE.bandeSurIphone}</Text>}
          {bande.map((d) => <View key={String(d.id)}>{carte(d)}</View>)}
        </View>
      )}
      {/* LA GRILLE (T36, ECRAN-1) : deux rangées de trois cases égales. */}
      {!aucun && (
        <View style={s.grille} accessibilityRole="tablist">
          {RANGEES_DE_LA_GRILLE.map((rangee) => (
            <View key={rangee.join('-')} style={s.rangee}>
              {rangee.map((z) => (
                <CaseDeLaGrille
                  key={z}
                  zone={z}
                  libelle={nomDeLaCase(z, t)}
                  choisie={z === choisie}
                  onChoisir={(x) => { if (onZone) onZone(x); }}
                />
              ))}
            </View>
          ))}
        </View>
      )}
      {/* Une carte que cette version ne sait pas classer : montrée, et dite
          — jamais une case inventée. */}
      {!aucun && nonClasses.length > 0 && (
        <View style={s.bande}>
          <Text style={s.phraseCase}>{phraseDesNonClasses(nonClasses.length)}</Text>
          {nonClasses.map((d) => <View key={String(d.id)}>{carte(d)}</View>)}
        </View>
      )}
      {!aucun && cibleCachee && <Text style={s.phraseCase} accessibilityLiveRegion="polite">{TEXTES_DE_LA_REPONSE.cibleCachee}</Text>}
      {/* Une case VIDE dit où arrive un devis (T17) — sous la grille. */}
      {!aucun && cartes.length === 0 && !!phraseCase && <Text style={s.phraseCase}>{phraseCase}</Text>}
    </View>
  );

  /* LE PIED : une case COUPÉE dit combien ne sont pas affichés (T17) — elle
     ne dit jamais « Aucun… » quand son total est positif ; puis les exemples
     d'Opus Dev (ECRAN-16 : en tête, sous huit boutons, la première carte
     tombait à y = 666). */
  const pied = (
    <View style={s.piedBoite}>
      {cartes.length > 0 && !!phraseCase && <Text style={s.pied}>{phraseCase}</Text>}
      {/* « MA BASE DE POSTES » DESCEND AU PIED (2c-5a) : le cahier v2 (§5.2)
          veut l'en-tête réduit au titre et à « Nouveau devis », PUIS la
          grille — à 320 × 568, la porte poussait la seconde rangée de
          cases sous la barre d'onglets (MESURÉ au navigateur). La seconde
          porte reste dans « Mon profil ». */}
      {!!onMaBase && (
        <BtnOutline
          label="Ma base de postes"
          accessibilityLabel="Ma base de postes : vos phrases et vos prix de référence"
          onPress={onMaBase}
        />
      )}

      {/* Jamais sur Android : l'aperçu en pages A4 se fait sur iPhone, et un
          exemple y finirait sur « mettez Opus à jour », qui est faux
          (relectures « technique » et « écran » du 27/11). */}
      {__DEV__ && STATUT === 'essai' && Platform.OS !== 'android' && !!onExemple && (
        <View style={s.exemples}>
          <Text style={s.exemplesTitre}>
            {__DEV__ ? require('../lib/empreintes-apercu').TEXTES_D_OPUS_DEV.exemplesTitre : ''}
          </Text>
          {(__DEV__ ? require('../lib/empreintes-apercu').EXEMPLES_APERCU : []).map((x) => (
            <BtnOutline key={x.fonction} label={x.libelle} onPress={() => onExemple(x.fonction)} />
          ))}
          {/* 2c-4b (cahier 2c-4 v3 §4.5.4) : l'exemple du VOLET D'ENVOI —
              ses états passés par la vraie règle, au navigateur aussi. */}
          {!!onExempleVolet && (
            <BtnOutline
              label={__DEV__ ? require('../lib/empreintes-apercu').TEXTES_D_OPUS_DEV.exempleVolet : ''}
              onPress={onExempleVolet}
            />
          )}
        </View>
      )}
    </View>
  );

  return (
    <FlatList
      {...CLAVIER}
      ref={liste}
      data={(echec && !garderLaListe) || aucun ? [] : cartes}
      keyExtractor={(d) => String(d.id)}
      renderItem={({ item }) => carte(item)}
      ListHeaderComponent={entete}
      ListHeaderComponentStyle={s.enteteBoite}
      ListEmptyComponent={echec || aucun ? vide : null}
      ListFooterComponent={pied}
      ItemSeparatorComponent={Intervalle}
      initialNumToRender={8}
      maxToRenderPerBatch={8}
      windowSize={5}
      /* Le devis à montrer n'est pas encore mesuré : on approche, puis on
         recale — jamais une erreur. */
      onScrollToIndexFailed={(x) => {
        if (!liste.current) return;
        try { liste.current.scrollToOffset({ offset: Math.max(0, x.averageItemLength * x.index), animated: false }); } catch (e) { /* rien */ }
      }}
      contentContainerStyle={s.contenu}
    />
  );
}

const s = StyleSheet.create({
  intervalle: { height: S.sm },
  contenu: { padding: GOUTTIERE, paddingBottom: S.xxl * 2 },
  enteteBoite: { marginBottom: S.md },
  entete: { gap: S.md },
  /* Les exemples de l'aperçu (Opus Dev) : une colonne, sous « Ma base de
     postes ». */
  exemples: { gap: S.sm },
  exemplesTitre: { fontFamily: F.inter, fontSize: T.petit, color: C.muted, lineHeight: interligne(T.petit) },
  ligneHaut: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: S.md },
  /* De la STRUCTURE posée sur la liste : angle vif, un filet rouge brique —
     la même famille que les bandes de la saisie. */
  nonActualisee: {
    backgroundColor: C.surface, borderLeftWidth: 3, borderLeftColor: C.bad, padding: S.md, gap: S.sm,
  },
  nonActualiseeTexte: { fontFamily: F.inter, fontSize: T.corps, color: C.ink, lineHeight: interligne(T.corps) },
  compte: { flex: 1, minWidth: 0, fontFamily: F.oswald6, fontSize: T.sousTitre, color: C.ink },
  /* Une carte de CONTENU : angle vif. */
  carte: { ...CARTE_PLEINE, gap: S.sm, minHeight: TOUCHE },
  haut: { flexDirection: 'row', alignItems: 'center', gap: S.sm },
  /* La pastille de statut FLOTTE : arrondie. */
  pastille: { paddingHorizontal: S.sm, paddingVertical: S.xs, borderRadius: R.gelule },
  pastilleTexte: { fontFamily: F.oswald6, fontSize: T.micro, letterSpacing: 0.5 },
  modifie: { flex: 1, minWidth: 0, textAlign: 'right', fontFamily: F.inter, fontSize: T.petit, color: C.muted },
  corps: { flexDirection: 'row', alignItems: 'center', gap: S.sm },
  textes: { flex: 1, minWidth: 0 },
  objet: { fontFamily: F.oswald6, fontSize: T.corps, color: C.ink },
  /* Le numéro d'un devis validé, avant son objet. */
  numero: { fontFamily: F.oswald6, fontSize: T.corps, color: C.ink, letterSpacing: 0.5 },
  client: { fontFamily: F.inter, fontSize: T.petit, color: C.ink, marginTop: S.xs },
  meta: { fontFamily: F.inter, fontSize: T.petit, color: C.muted, lineHeight: interligne(T.petit) },
  droite: { alignItems: 'flex-end' },
  libelle: { fontFamily: F.inter, fontSize: T.micro, color: C.muted },
  pied: {
    fontFamily: F.inter, fontSize: T.petit, color: C.muted, textAlign: 'center',
    lineHeight: interligne(T.petit),
  },
  piedBoite: { gap: S.md, marginTop: S.md },
  /* 2c-5a — LA GRILLE : 2 × 44 points + l'intervalle = 96 points, réservés
     quoi qu'il arrive. Une case FLOTTE (on appuie dessus) : arrondie. */
  grille: { gap: S.sm },
  rangee: { flexDirection: 'row', gap: S.sm },
  case_: {
    flex: 1, minWidth: 0, height: TOUCHE, justifyContent: 'center', alignItems: 'center', paddingHorizontal: S.xs,
    borderWidth: 1, borderColor: C.bordChamp, borderRadius: R.doux, backgroundColor: C.surface,
  },
  caseChoisie: { backgroundColor: C.ink, borderColor: C.ink },
  caseTexte: {
    fontFamily: F.oswald6, fontSize: T.petit, color: C.ink, textAlign: 'center', lineHeight: interligne(T.petit),
  },
  caseTexteChoisie: { color: surFond(C.ink) },
  /* La bande des documents à ranger : ses cartes gardent leur pastille
     orange pâle (« Document à ranger ») — la couleur de ce qui attend. */
  bande: { gap: S.sm },
  bandeTitre: { fontFamily: F.oswald6, fontSize: T.corps, color: C.ink },
  phraseCase: { fontFamily: F.inter, fontSize: T.petit, color: C.muted, lineHeight: interligne(T.petit) },
  /* La mention de la carte : 170 points au plus (ECRAN-9). */
  mention: {
    fontFamily: F.inter6, fontSize: T.petit, color: C.ink, lineHeight: interligne(T.petit), maxWidth: 170, marginTop: S.xs,
  },
  attente: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: S.sm, backgroundColor: C.bg },
  attenteTexte: { fontFamily: F.inter, fontSize: T.corps, color: C.muted },
});
