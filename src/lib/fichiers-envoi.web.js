/**
 * LES FICHIERS PRÉPARÉS POUR LA FEUILLE DE PARTAGE — LE JUMEAU DU NAVIGATEUR
 * (étape 2c-4, cahier v2 §4.2.1, §4.10).
 *
 * Au navigateur, Opus ne prépare aucun fichier pour une feuille de partage :
 * l'envoi d'un devis à un client se fait sur iPhone. Metro prend ce fichier-ci
 * à la place de `fichiers-envoi.js` (les importeurs écrivent
 * `'../lib/fichiers-envoi'` SANS extension), et il ne fait RIEN : il ne
 * charge pas `expo-file-system`, il ne crée, ne télécharge ni n'efface aucun
 * fichier. Ses exports sont EXACTEMENT ceux du téléphone (`verifier-imports`
 * les compare), pour qu'un appel écrit pour le téléphone ne lève pas ici :
 *   - `dossierDUnEnvoi` → `null` (aucun dossier) ;
 *   - `telecharger` → `{ ok: false, erreur: null, raison: null }` ;
 *   - `tailleDe`, `empreinteDe` → `null` ; `nomsDans` → `[]` ;
 *   - `effacerLesEnvois`, `effacerLeDossier` → 0 (rien à effacer).
 */

export function dossierDUnEnvoi() {
  return null;
}

export async function telecharger() {
  return { ok: false, erreur: null, raison: null };
}

export function tailleDe() {
  return null;
}

export function empreinteDe() {
  return null;
}

export function nomsDans() {
  return [];
}

export function effacerLesEnvois() {
  return 0;
}

export function effacerLeDossier() {
  return 0;
}
