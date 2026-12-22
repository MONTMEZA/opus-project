/**
 * LE VOLET « ENVOYER À VOTRE CLIENT » (étape 2c-4b, cahier 2c-4 v3 §4.5.2).
 *
 * UN COMPOSANT DE PRÉSENTATION PUR : il reçoit `contenu` — ce que rend
 * `contenuDuVolet(envoi)` (`envoi-devis.js`, que `node` fait tourner) — et
 * deux gestionnaires. Il ne COMPOSE aucun texte et n'écrit aucun mot dans son
 * JSX (CTL-5) : chaque phrase vient de `TEXTES_DE_L_ENVOI` (ou du texte du
 * geste en cours, repris de la validation), remplie par la règle pure avec
 * des valeurs du BLOC ou de la mesure — jamais d'une erreur. La barre du haut
 * reprend la barre existante de la fiche (« ‹ Devis », `TEXTES_DE_L_ECRAN`).
 *
 * TROIS ÉTAGES, et le troisième est FIXE (E9) :
 *   - en haut, la barre « ‹ Devis », TOUJOURS active, 44 points par sa boîte :
 *     elle arrête la préparation (T21) ou revient à la fiche (rien n'est
 *     effacé, T13) — c'est la fiche qui le décide, par `voletApres` ;
 *   - au milieu, un `ScrollView` (la gouttière dans `contentContainerStyle`,
 *     jamais dans `style` : lot 7) qui porte les phrases, la liste des
 *     fichiers préparés et les avis ;
 *   - en bas, un PIED hors du `ScrollView`, qui porte les boutons de l'étape :
 *     le bouton d'action est toujours atteint SANS défiler, sur le plus petit
 *     écran aussi.
 *
 * CE QUE LE VOLET SIGNALE SE LIT D'ABORD (T31, garantie 31) : `contenuDuVolet`
 * range les ALERTES juste après le sous-titre ; elles sont montrées ici dans
 * UNE boîte bordée (de la STRUCTURE : angle vif, un filet à gauche, dans
 * l'encre orange lisible `C.accentTexte` — 4,52 : 1 sur le fond), avant le
 * corps et la liste. L'annonce de VoiceOver, elle, est faite par la fiche
 * (`retour.annoncer`, l'ordre `annoncer` de la machine), jamais ici.
 *
 * VoiceOver : la roue de la préparation porte `busy` ; chaque bouton a son
 * nom (son texte) ; la liste est du texte, une ligne par fichier.
 */
import React from 'react';
import {
  View, Text, ScrollView, Pressable, ActivityIndicator, StyleSheet,
} from 'react-native';
import {
  C, F, T, S, GOUTTIERE, TOUCHE, APPUI, interligne,
} from '../theme';
import { BtnMain, BtnOutline } from './ui';
import { TEXTES_DE_L_ECRAN } from '../lib/etapes-apercu';

/* Les blocs, regroupés pour l'affichage : les alertes CONSÉCUTIVES dans une
   seule boîte, les lignes de fichiers dans une liste. L'ORDRE reste celui de
   `contenuDuVolet`. */
function enGroupes(blocs) {
  const groupes = [];
  for (const b of Array.isArray(blocs) ? blocs : []) {
    const dernier = groupes[groupes.length - 1];
    if ((b.genre === 'alerte' || b.genre === 'ligne') && dernier && dernier.genre === b.genre) dernier.textes.push(b.texte);
    else groupes.push({ genre: b.genre, textes: [b.texte] });
  }
  return groupes;
}

/* Le style de chaque genre de bloc. */
const STYLE_DU_GENRE = {
  titre: 'titre', sousTitre: 'sousTitre', phrase: 'phrase', avancement: 'meta', listeTitre: 'listeTitre', avis: 'avis',
};

/**
 * `contenu` : `contenuDuVolet(envoi)` ; `onRetour()` : la barre « ‹ Devis » ;
 * `onBouton(bouton)` : un bouton du pied — `bouton` est celui que rend
 * `contenuDuVolet` (`{ cle, texte, evenement, principal }`).
 */
export default function VoletEnvoi({ contenu, onRetour, onBouton }) {
  const c = contenu && typeof contenu === 'object' ? contenu : { blocs: [], boutons: [], roue: false };
  const groupes = enGroupes(c.blocs);
  const boutons = Array.isArray(c.boutons) ? c.boutons : [];
  return (
    <View style={s.volet}>
      <Pressable
        onPress={onRetour}
        accessibilityRole="button"
        accessibilityLabel={TEXTES_DE_L_ECRAN.retourVoix}
        style={({ pressed }) => [s.retour, pressed && APPUI.discret]}
      >
        <Text style={s.retourTexte}>{TEXTES_DE_L_ECRAN.retour}</Text>
      </Pressable>
      <ScrollView style={s.defile} contentContainerStyle={s.contenu}>
        {c.roue && (
          <ActivityIndicator color={C.accent} accessibilityState={{ busy: true }} style={s.roue} />
        )}
        {groupes.map((g, i) => {
          const cle = `${g.genre}-${i}`;
          if (g.genre === 'alerte') {
            return (
              <View key={cle} style={s.alertes}>
                {g.textes.map((t, j) => <Text key={`${cle}-${j}`} style={j === 0 ? s.alertePremiere : s.alerte}>{t}</Text>)}
              </View>
            );
          }
          if (g.genre === 'ligne') {
            return (
              <View key={cle} style={s.liste}>
                {g.textes.map((t, j) => <Text key={`${cle}-${j}`} style={s.ligne}>{t}</Text>)}
              </View>
            );
          }
          return <Text key={cle} style={s[STYLE_DU_GENRE[g.genre] || 'phrase']}>{g.textes[0]}</Text>;
        })}
      </ScrollView>
      {boutons.length > 0 && (
        <View style={s.pied}>
          {boutons.map((b) => (b.principal
            ? <BtnMain key={b.cle} block label={b.texte} onPress={() => onBouton(b)} />
            : <BtnOutline key={b.cle} label={b.texte} onPress={() => onBouton(b)} />))}
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  volet: { flex: 1, backgroundColor: C.bg },
  /* La barre du haut : 44 points par sa BOÎTE (jamais `hitSlop`, que le
     navigateur ignore), la même que celle du document ouvert de la fiche. */
  retour: { minHeight: TOUCHE, justifyContent: 'center', paddingHorizontal: GOUTTIERE, backgroundColor: C.surface },
  retourTexte: { fontFamily: F.oswald6, fontSize: T.corps, color: C.accent2 },
  defile: { flex: 1 },
  /* La gouttière va dans le CONTENU, jamais dans `style` (lot 7). */
  contenu: { padding: GOUTTIERE, gap: S.md },
  roue: { alignSelf: 'flex-start' },
  titre: { fontFamily: F.oswald6, fontSize: T.titre, color: C.ink },
  sousTitre: { fontFamily: F.inter6, fontSize: T.corps, color: C.ink, lineHeight: interligne(T.corps) },
  phrase: { fontFamily: F.inter, fontSize: T.corps, color: C.ink, lineHeight: interligne(T.corps) },
  meta: { fontFamily: F.inter, fontSize: T.petit, color: C.muted, lineHeight: interligne(T.petit) },
  /* Les ALERTES : de la STRUCTURE posée sur le volet (angle vif, un filet à
     gauche dans l'encre orange lisible), jamais un fond teinté derrière le
     texte — c'est le texte qu'on vient lire. */
  alertes: {
    backgroundColor: C.surface, borderLeftWidth: 3, borderLeftColor: C.accentTexte, padding: S.md, gap: S.sm,
  },
  alertePremiere: { fontFamily: F.inter6, fontSize: T.corps, color: C.ink, lineHeight: interligne(T.corps) },
  alerte: { fontFamily: F.inter, fontSize: T.corps, color: C.ink, lineHeight: interligne(T.corps) },
  listeTitre: { fontFamily: F.inter6, fontSize: T.corps, color: C.ink, lineHeight: interligne(T.corps) },
  liste: { gap: S.xs },
  ligne: { fontFamily: F.inter, fontSize: T.corps, color: C.ink, lineHeight: interligne(T.corps) },
  avis: { fontFamily: F.inter, fontSize: T.petit, color: C.muted, lineHeight: interligne(T.petit) },
  /* LE PIED : hors du `ScrollView`, toujours à l'écran (E9). */
  pied: {
    paddingHorizontal: GOUTTIERE, paddingVertical: S.md, gap: S.sm,
    backgroundColor: C.surface, borderTopWidth: 1, borderTopColor: C.line,
  },
});
