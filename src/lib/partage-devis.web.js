/**
 * L'ENVELOPPE DU PARTAGE — LE JUMEAU DU NAVIGATEUR (étape 2c-4, cahier v2
 * §4.2.2, §4.10).
 *
 * Au navigateur, il n'y a pas de feuille de partage d'iPhone : l'envoi d'un
 * devis à un client se fait sur iPhone. Metro prend ce fichier-ci à la place
 * de `partage-devis.js` (les importeurs écrivent `'../lib/partage-devis'` SANS
 * extension), et il ne charge RIEN — ni le paquet du partage, ni aucun
 * module natif : la sonde dit non, aucun paquet n'est chargé, aucune feuille ne
 * s'ouvre. Ses exports sont EXACTEMENT ceux du téléphone (`verifier-imports`
 * les compare), pour qu'un appel écrit pour le téléphone ne lève pas ici.
 */

export function partageDansLApplication() {
  return false;
}

export function paquetCharge() {
  return false;
}

export function erreurDuPaquet() {
  return null;
}

export function paquetAttrapeParMetro() {
  return false;
}

export async function ouvrirLaFeuille() {
  return Object.freeze({ genre: 'erreur', erreur: null });
}
