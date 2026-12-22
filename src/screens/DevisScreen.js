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
 *   - BORNÉE À 200, et elle le DIT au-delà : une liste coupée en silence
 *     cache du travail ;
 *   - DANS L'ORDRE DE LA BASE (2c-3b-4a, cahier §6.6) : `mes_devis_en_liste`
 *     range d'abord ce qui attend — un devis validé dont le document n'est
 *     pas rangé (« Document à ranger ») —, puis les brouillons, puis les
 *     devis validés ; chacun du plus récent au plus ancien. TROIS
 *     pastilles : « Brouillon », « Validé », « Document à ranger » ; le
 *     compte en tête les dit, accordés (« 2 brouillons · 2 validés, dont 1
 *     document à ranger », `compteDesDevis`) ;
 *   - UN APPUI OUVRE LE BON ÉCRAN : un brouillon ouvre la SAISIE, un devis
 *     validé sa FICHE — la carte rend le DEVIS (son statut et son état),
 *     jamais un identifiant seul : la porte unique (`ouvrirUnDevis`,
 *     `OpusApp`) choisit selon le statut lu ;
 *   - « Total TTC » au régime réel, « Total » en franchise ou quand le
 *     régime n'est pas connu : un artisan en franchise ne facture pas de
 *     TVA, et un régime qu'on n'a pas pu lire ne permet pas de nommer la
 *     taxe.
 *
 * « MA BASE DE POSTES » (lot P) : une porte pleine largeur, sous la ligne
 * du compte — à 390 points de large, l'en-tête n'a pas la place d'un
 * second bouton à côté de « Nouveau devis ». C'est l'une des deux portes ;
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
 * LA SONDE DU PARTAGE (2c-4a, cahier 2c-4 v2 §4.8) — Opus Dev SEULEMENT,
 * quand `STATUT` vaut `'essai'`, et sur iPhone seulement (jamais au
 * navigateur ni sur Android) : sous les exemples, deux lignes d'état, six
 * essais et la ligne de leur résultat, pour mesurer sur le téléphone ce que
 * fait la feuille de partage avec des fichiers INVENTÉS. Tout vit dans
 * `essai-du-partage.js`, chargé par le `?` d'un ternaire sur `__DEV__`
 * (M0) : la version publiée n'en contient rien. Quitter « Mes devis » efface
 * ses fichiers (`OpusApp`, T13, CTL-21).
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
  PLAFOND_LISTE, origineLisible, depuisLisible, libelleCarteDevis, libelleCarteDevisValide,
  TEXTES_DE_LA_VALIDATION, compteDesDevis, titreDeLaListe, etatDansMesDevis, estValide, pastilleDeLaListe, jourDeValidation,
  remplirTexte, libelleDuTotalFige,
} from '../lib/devis';
import { dateFrancaise } from '../lib/entreprise';
import { STATUT } from '../data/legal';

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
  modifie, commence, onOuvrir,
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
          numero, objet, client, libelleTotal, total, reduction, aRanger: etat === 'a_ranger',
        })
        : libelleCarteDevis({
          objet, client, libelleTotal, total, reduction,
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

export default function DevisScreen({
  devis = [], etat = 'vide', lus = false, tronque = false, enRetard = false, regime = null,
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

  if ((etat === 'chargement' || etat === 'vide') && devis.length === 0) {
    return (
      <View style={s.attente}>
        <ActivityIndicator color={C.accent} />
        <Text style={s.attenteTexte}>Lecture de vos devis…</Text>
      </View>
    );
  }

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

  /* UNE RELECTURE RATÉE NE VIDE PAS L'ÉCRAN DE TRAVAIL (relecture « écran »
     des étapes 4 à 7, B3) : la liste est relue à chaque retour d'un devis, et
     sur un chantier le réseau va et vient. Ce qui a déjà été lu RESTE, sous
     une rangée qui dit qu'il n'est pas à jour. « Lecture impossible » plein
     écran, seulement quand rien n'a jamais été lu. */
  const echec = etat === 'echec';
  const garderLaListe = echec && lus;

  /* LE COMPTE NE SE DIT QUE D'UNE LECTURE RÉUSSIE : au-dessus de « Lecture
     impossible », « 0 brouillon » disait exactement « Aucun devis » — ce que
     la règle interdit (B2). Depuis 2c-3b-4a, il dit les trois états, chaque
     morceau seulement s'il n'est pas nul ; sinon le titre — « Mes devis »
     dès qu'un devis validé est dans la liste gardée, « Mes brouillons »
     autrement. */
  const compte = etat === 'ok' ? compteDesDevis(devis) : '';
  /* LA SONDE DU PARTAGE (2c-4a) : Opus Dev, essai, iPhone — sinon rien.
     Son `require` est dans le `?` d'un ternaire sur `__DEV__` seul (M0) :
     Metro le retire du paquet publié avec le fichier qu'il charge. */
  let EssaiDuPartage = null;
  if (__DEV__ && STATUT === 'essai' && Platform.OS === 'ios') {
    EssaiDuPartage = __DEV__ ? require('../lib/essai-du-partage').EssaiDuPartage : null;
  }
  const entete = (
    <View style={s.entete}>
      <View style={s.ligneHaut}>
        <Text style={s.compte}>
          {compte || titreDeLaListe(devis)}
        </Text>
        <BtnMain label="Nouveau devis" onPress={onNouveau} />
      </View>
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
      {!!EssaiDuPartage && <EssaiDuPartage />}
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
    </View>
  );

  /* LA TRONCATURE SE DIT — et elle se dit de ce que la LECTURE a rendu
     (`tronque` : la base avait plus de PLAFOND_LISTE devis), jamais d'un
     compte de cartes : 200 devis exactement ne sont pas une liste coupée.
     ET ELLE DIT L'ORDRE RÉEL (relecture CODE-2 de 2c-3b-4a) : depuis 4a, la
     base range d'abord ce qui est à ranger, puis TOUS les brouillons, puis
     les devis validés — « vos 200 devis les plus récents » était faux dès
     que la liste était coupée (des brouillons anciens montrés, des devis
     validés récents cachés). */
  const pied = tronque
    ? <Text style={s.pied}>{remplirTexte(TEXTES_DE_LA_VALIDATION.piedTronque, PLAFOND_LISTE)}</Text>
    : null;

  return (
    <FlatList
      {...CLAVIER}
      data={echec && !garderLaListe ? [] : devis}
      keyExtractor={(d) => String(d.id)}
      renderItem={({ item }) => (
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
          onOuvrir={ouvrir}
        />
      )}
      ListHeaderComponent={entete}
      ListHeaderComponentStyle={s.enteteBoite}
      ListEmptyComponent={vide}
      ListFooterComponent={pied}
      ItemSeparatorComponent={Intervalle}
      initialNumToRender={8}
      maxToRenderPerBatch={8}
      windowSize={5}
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
    marginTop: S.md, lineHeight: interligne(T.petit),
  },
  attente: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: S.sm, backgroundColor: C.bg },
  attenteTexte: { fontFamily: F.inter, fontSize: T.corps, color: C.muted },
});
