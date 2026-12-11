/**
 * LE TAMPON D'UN DEVIS VALIDÉ — ce qui s'écrit sur CHAQUE page du PDF d'un
 * devis validé, après la mise en page (étape 2c-3b-2, cahier 2c-3b §4.1,
 * §4.2).
 *
 * POURQUOI UN FICHIER À CÔTÉ DE `tampon-apercu.js`, et pas une option de
 * celui-ci. Le chemin de l'aperçu doit rester INCAPABLE de produire une page
 * sans « APERÇU » (la règle du cahier, §1, règle 5) : `tamponner` exige la
 * marque, le numéro EN ATTENTE, et pose la diagonale. Ce fichier-ci est la
 * seconde porte, avec ses propres listes fermées :
 *   - le numéro ÉCRIT, et lui seul (`FORME_DU_NUMERO_VALIDE`) — jamais
 *     « DEV-2026-···· » ;
 *   - la marque « APERÇU » REFUSÉE (`hors_liste`) ; seules « Document d’essai
 *     — sans valeur » et « Exemple — données inventées » s'écrivent en tête ;
 *   - AUCUNE diagonale ;
 *   - quand il n'y a aucune marque à écrire (un éditeur en société, un statut
 *     « micro »), NI ligne de tête NI filet, et leur géométrie n'est pas
 *     calculée (PT-7 : `geometrieDuTampon` ferait `Math.max(...[])`, soit
 *     `-Infinity`, et un filet `NaN`, que `pdf-lib` refuse) ;
 *   - le pied, « Devis DEV-2026-0001 — Page 2 sur 4 », par la MÊME fonction
 *     que l'aperçu (`piedDeLaPage`) ;
 *   - le titre du PDF, « Devis DEV-2026-0001 » (`doc.setTitle`) : le
 *     chargement se fait, comme pour l'aperçu, sans toucher aux métadonnées
 *     (`updateMetadata: false`), puis le titre est posé APRÈS le tampon.
 *
 * IL IMPORTE LES MORCEAUX DU TAMPON DE L'APERÇU, SANS EN CHANGER UNE LIGNE
 * (`TEXTES_DU_TAMPON`, `SEPARATEUR_TETE` par `lignesDeLaTete`,
 * `piedDeLaPage`, `geometrieDuTampon`, `sEcritTelQuel`, `policesDuDocument`,
 * `POLICES_STANDARD`) : une seule écriture des textes et des places. Sa clé de
 * `verifier-apercu` (B.15, `tampon_valide`) empreinte donc AUSSI
 * `tampon-apercu.js` et `format-a4.js`, et la version de `pdf-lib` : une
 * virgule changée dans « Page 2 sur 4 » changerait le PDF d'un devis validé
 * sans toucher ce fichier (CT-11), et la règle « un tampon changé ⇒
 * VERSION_GABARIT monté » le voit.
 *
 * CE FICHIER N'IMPORTE QUE `./tampon-apercu.js` (qui n'importe rien) : le
 * module `pdf-lib` et les positions du format A4 (`format-a4.js`) lui sont
 * PASSÉS, comme au tampon de l'aperçu — `pdf-lib` ne se charge que dans
 * l'enveloppe du téléphone (`devis-pdf.js`, la règle de `verifier-imports`).
 * `node` le fait tourner avec le vrai `pdf-lib` (`verifier-apercu`, E.* bis).
 */
import {
  TEXTES_DU_TAMPON, piedDeLaPage, lignesDeLaTete, geometrieDuTampon, sEcritTelQuel, policesDuDocument,
} from './tampon-apercu.js';

/** Le numéro d'un devis validé, et lui seul : « DEV-2026-0001 », le rang sur
 *  quatre chiffres au moins (`devis_remis_check`, section 49.5 de
 *  `schema.sql`). Les quatre points de l'aperçu n'y passent pas. */
export const FORME_DU_NUMERO_VALIDE = /^DEV-[0-9]{4}-[0-9]{4,}$/;

/** Le titre du PDF d'un devis validé. */
export const titreDuPdfValide = (numero) => `${TEXTES_DU_TAMPON.devis} ${numero}`;

/* Une erreur du tampon, avec sa cause (les mêmes que l'aperçu) : `vide`,
   `hors_liste`, `encodage`, `largeur`, `parametres`. */
function erreur(code, message) {
  const e = new Error(`tampon validé : ${message}`);
  e.code = code;
  return e;
}

/**
 * LES MARQUES DE LA TÊTE D'UN DEVIS VALIDÉ. `textes` : les marques du
 * document (`{ apercu, essai, exemple }`, une marque absente vaut `null`).
 * La marque « APERÇU » est REFUSÉE (`hors_liste`) ; chaque autre marque
 * présente doit être EXACTEMENT celle de la liste. La liste rendue peut être
 * VIDE : un devis validé hors de l'essai et hors d'un exemple n'a aucune
 * marque.
 */
export function marquesDeLaTeteValide(textes) {
  const T = TEXTES_DU_TAMPON;
  if (!textes || typeof textes !== 'object') throw erreur('parametres', 'les marques manquent');
  if (textes.apercu != null) throw erreur('hors_liste', 'la marque « APERÇU » ne va pas sur un devis validé');
  const marques = [];
  for (const cle of ['essai', 'exemple']) {
    const v = textes[cle];
    if (v == null) continue;
    if (v !== T[cle]) throw erreur('hors_liste', `la marque « ${cle} » n’est pas celle de la liste`);
    marques.push(v);
  }
  const inconnues = Object.keys(textes).filter((k) => !['apercu', 'essai', 'exemple'].includes(k));
  if (inconnues.length) throw erreur('hors_liste', `des textes hors de la liste : ${inconnues.join(', ')}`);
  return marques;
}

/**
 * OÙ TOMBE CHAQUE CHOSE SUR UNE PAGE D'UN DEVIS VALIDÉ — un calcul pur, que
 * le contrôle refait (E.3 bis). Avec des lignes de tête : le filet, les
 * lignes et le pied de `geometrieDuTampon` (la diagonale qu'elle calcule
 * n'est PAS gardée). Sans aucune ligne : `filet: null`, aucune ligne, et le
 * pied à la MÊME place que celui de l'aperçu (la même formule), sans jamais
 * appeler `geometrieDuTampon` (PT-7).
 */
export function geometrieDuTamponValide({ boite, mesures, lignes, pied, a4 }) {
  if (lignes.length) {
    const g = geometrieDuTampon({ boite, mesures, lignes, pied, a4 });
    return { filet: g.filet, lignes: g.lignes, pied: g.pied };
  }
  const largeurPied = mesures.largeurPied(pied);
  return {
    filet: null,
    lignes: [],
    pied: {
      texte: pied,
      x: boite.x + (boite.largeur - largeurPied) / 2,
      y: boite.y + a4.TAMPON.piedDepuisLeBasMm * a4.MM,
      largeur: largeurPied,
    },
  };
}

/* « #6A665C » → la couleur de `pdf-lib` (la même conversion que l'aperçu). */
function couleur(PDFLib, hex) {
  const n = (k) => parseInt(hex.slice(k, k + 2), 16) / 255;
  return PDFLib.rgb(n(1), n(3), n(5));
}

/**
 * TAMPONNER UN DEVIS VALIDÉ — `PDFLib` : le module `@cantoo/pdf-lib` ;
 * `octets` : le PDF fabriqué par le téléphone ; `textes` : les marques du
 * document (sans « APERÇU ») ; `numeroAffiche` : « DEV-2026-0001 » ; `a4` :
 * le module `format-a4.js`.
 *   → { octets, pages, tailles, polices, metadonnees }
 * Il LÈVE (avec un `code`) sur la marque « APERÇU », un texte hors de la
 * liste, un numéro qui n'a pas la forme d'un numéro validé, un PDF de zéro
 * page, un texte que Helvetica ne sait pas écrire tel quel.
 */
export async function tamponnerValide(PDFLib, octets, { textes, numeroAffiche, a4 } = {}) {
  if (!PDFLib || !PDFLib.PDFDocument) throw erreur('parametres', 'pdf-lib manque');
  if (!a4 || !a4.TAMPON || !(a4.LARGEUR_CONTENU_PT > 0)) throw erreur('parametres', 'le format A4 manque');
  const marques = marquesDeLaTeteValide(textes);
  if (typeof numeroAffiche !== 'string' || !FORME_DU_NUMERO_VALIDE.test(numeroAffiche)) {
    throw erreur('hors_liste', 'le numéro n’est pas celui d’un devis validé');
  }
  const doc = await PDFLib.PDFDocument.load(octets, { updateMetadata: false });
  const total = doc.getPageCount();
  if (total === 0) throw erreur('vide', 'le document n’a aucune page');

  const polices = policesDuDocument(PDFLib, doc);
  const metadonnees = {
    createur: doc.getCreator() ?? null,
    producteur: doc.getProducer() ?? null,
    titre: doc.getTitle() ?? null,
  };

  const t = a4.TAMPON;
  const normal = await doc.embedFont(PDFLib.StandardFonts.Helvetica);
  /* La police grasse ne s'ajoute que s'il y a une ligne de tête à écrire :
     rien d'inutile dans le fichier. */
  const gras = marques.length ? await doc.embedFont(PDFLib.StandardFonts.HelveticaBold) : null;
  const largeurTete = (s) => gras.widthOfTextAtSize(s, t.tailleTete);
  const lignes = marques.length ? lignesDeLaTete(marques, largeurTete, a4.LARGEUR_CONTENU_PT) : [];
  const mesures = {
    largeurTete,
    montantTete: gras ? gras.heightAtSize(t.tailleTete, { descender: false }) : 0,
    largeurPied: (s) => normal.widthOfTextAtSize(s, t.taillePied),
    largeurDiagonale: gras ? gras.widthOfTextAtSize(TEXTES_DU_TAMPON.diagonale, t.tailleDiagonale) : 0,
    montantDiagonale: gras ? gras.heightAtSize(t.tailleDiagonale, { descender: false }) : 0,
  };
  /* Chaque texte, avant d'en écrire un seul : tel quel, ou rien. */
  const aEcrire = [
    ...lignes.map((s) => [gras, s]),
    [normal, piedDeLaPage(numeroAffiche, total, total)],
  ];
  for (const [police, s] of aEcrire) {
    if (!sEcritTelQuel(police, s)) throw erreur('encodage', `« ${s} » ne s’écrit pas tel quel dans la police du tampon`);
  }

  const encre = couleur(PDFLib, t.encre);
  const gris = couleur(PDFLib, t.gris);
  const tailles = [];
  doc.getPages().forEach((page, k) => {
    const b = page.getMediaBox();
    tailles.push({ largeur: b.width, hauteur: b.height });
    const pied = piedDeLaPage(numeroAffiche, k + 1, total);
    const g = geometrieDuTamponValide({ boite: { x: b.x, y: b.y, largeur: b.width, hauteur: b.height }, mesures, lignes, pied, a4 });
    if (g.filet) {
      page.drawRectangle({
        x: g.filet.x, y: g.filet.y, width: g.filet.largeur, height: g.filet.hauteur, borderWidth: t.filet, borderColor: encre,
      });
    }
    g.lignes.forEach((l) => page.drawText(l.texte, { x: l.x, y: l.y, size: t.tailleTete, font: gras, color: encre }));
    page.drawText(g.pied.texte, { x: g.pied.x, y: g.pied.y, size: t.taillePied, font: normal, color: gris });
  });

  doc.setTitle(titreDuPdfValide(numeroAffiche));
  const sortie = await doc.save({ useObjectStreams: true, addDefaultPage: false });
  return { octets: sortie, pages: total, tailles, polices, metadonnees };
}
