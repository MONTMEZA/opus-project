/**
 * L'ÉCRAN DES EXEMPLES DU VOLET D'ENVOI — Opus Dev SEULEMENT (étape 2c-4b,
 * cahier 2c-4 v3 §4.5.4).
 *
 * Il fait défiler les états de `volet-exemples.js`, chacun passé par la
 * VRAIE règle (`contenuDuVolet`) et montré par le VRAI volet (`VoletEnvoi`) :
 * ce que l'artisan verrait, sans base, sans téléchargement, sans feuille. Les
 * boutons du pied d'un état ne font rien (un exemple n'envoie rien) ; la
 * barre « ‹ Devis » revient à « Mes devis ». Deux boutons, au-dessus du
 * volet, passent d'un état à l'autre.
 *
 * Chargé par `OpusApp` par un `require` écrit DANS une branche
 * « if (__DEV__) { … } » (M0) : la version publiée n'en contient rien, ni ses
 * états, ni ses textes. Ses textes (`TEXTES_D_OPUS_DEV`,
 * `empreintes-apercu.js`) lui arrivent par `textes`, lus par `OpusApp` sous la
 * même garde : ce fichier n'importe pas `empreintes-apercu.js` en haut (H.4
 * de `verifier-apercu`).
 */
import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import {
  C, F, T, S, GOUTTIERE, interligne,
} from '../theme';
import { BtnOutline } from './ui';
import VoletEnvoi from './VoletEnvoi';
import { contenuDuVolet } from '../lib/envoi-devis.js';
import { ETATS_DU_VOLET_EXEMPLE } from '../data/volet-exemples';

/* Un gabarit d'Opus Dev, rempli par une FONCTION (jamais une chaîne de
   remplacement). */
const remplir = (modele, valeurs) => String(modele).replace(/[{](\w+)[}]/g, (tout, cle) => (cle in valeurs ? String(valeurs[cle]) : tout));

/* Un exemple n'envoie rien : les boutons du pied ne font rien. */
const rienAFaire = () => {};

export default function ExemplesDuVolet({ textes, onRevenir }) {
  const DEV = textes || {};
  const [rang, setRang] = useState(0);
  const total = ETATS_DU_VOLET_EXEMPLE.length;
  const etat = ETATS_DU_VOLET_EXEMPLE[rang];
  return (
    <View style={s.ecran}>
      <View style={s.navigation}>
        <Text style={s.position}>{remplir(DEV.voletPosition, { n: rang + 1, total, etape: etat.etape })}</Text>
        <View style={s.boutons}>
          <View style={s.moitie}>
            <BtnOutline label={DEV.voletPrecedent} disabled={rang === 0} onPress={() => setRang((r) => Math.max(0, r - 1))} />
          </View>
          <View style={s.moitie}>
            <BtnOutline label={DEV.voletSuivant} disabled={rang === total - 1} onPress={() => setRang((r) => Math.min(total - 1, r + 1))} />
          </View>
        </View>
      </View>
      <VoletEnvoi key={rang} contenu={contenuDuVolet(etat)} onRetour={onRevenir} onBouton={rienAFaire} />
    </View>
  );
}

const s = StyleSheet.create({
  ecran: { flex: 1, backgroundColor: C.bg },
  /* Les deux boutons côte à côte, chacun la moitié de la largeur : à 320
     points, deux libellés et leur remplissage ne tiennent pas sur une ligne
     avec la position. */
  navigation: {
    gap: S.xs, paddingHorizontal: GOUTTIERE, paddingVertical: S.xs, borderBottomWidth: 1, borderBottomColor: C.line,
  },
  boutons: { flexDirection: 'row', gap: S.sm },
  moitie: { flex: 1, minWidth: 0 },
  position: {
    textAlign: 'center', fontFamily: F.inter, fontSize: T.petit, color: C.muted, lineHeight: interligne(T.petit),
  },
});
