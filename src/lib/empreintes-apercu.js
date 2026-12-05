/**
 * LES EMPREINTES DE CONTRÔLE D'OPUS DEV (K9, cahier 2c-1 §6.2) — de quoi
 * prouver, sur l'iPhone, que Hermes compose et tamponne comme `node` :
 * l'empreinte FNV-1a (huit caractères) de la page HTML des exemples
 * composés à un instant FIXÉ (le sixième, avec un logo, depuis M2 : El), et celle du tampon posé sur le PDF témoin
 * (`scripts/donnees/apercu-chromium-1.pdf`, recopié dans `pdf-temoin.js`)
 * avec les marques d'essai. `verifier-apercu` (H.6) imprime les valeurs
 * attendues ; les Détails de la fabrication (`__DEV__`) montrent celles du
 * téléphone. Rien d'un vrai devis n'y entre (C-M13).
 *
 * POURQUOI UN FICHIER À PART (étape 0 bis de M2, 05/12/2026, TECHNIQUE-2) :
 * ce code vivait dans `composition-apercu.js`, que la saisie d'un devis
 * charge dès le démarrage — il partait donc dans la version PUBLIÉE, où il
 * ne sert jamais. Ici, il n'est chargé QUE par `empreintesDuTelephone`
 * (`devis-pdf.js`), par un `require` écrit DANS la branche
 * « if (__DEV__) { … } » : la règle de M0 (une sortie anticipée
 * « if (!__DEV__) return » ne retire RIEN du paquet publié ; un `require`
 * dans la branche, si). `verifier-apercu` (H.4) exige cette forme, et
 * `lire-exports` vérifie dans le paquet construit que les marques de ce
 * fichier ne sont pas dans le `.hbc` publié, et qu'elles sont dans le paquet
 * de développement. Le CODE est celui de `composition-apercu.js`, déplacé tel
 * quel : les huit empreintes ne bougent pas (H.6, en dur).
 *
 * LES MARQUES DE CE FICHIER (lire-exports) : les deux listes de paires
 * « empreinte:fonction » et « empreinte:présentation », écrites en UNE
 * chaîne chacune et découpées par `paires`. Ce sont des DONNÉES du calcul
 * (les mêmes tableaux qu'avant, élément pour élément), pas un nom ni un
 * commentaire : la construction publiée garderait ces chaînes si le fichier
 * y entrait, et leur absence prouve donc quelque chose.
 *
 * `exemples` : le module `apercu-exemples.js` ; `temoin` : le PDF témoin
 * (base64 ou octets : `pdf-lib` lit les deux) ; `pdfLib`, `polices` : les
 * modules chargés par l'enveloppe.
 *
 * CE FICHIER N'IMPORTE QUE DES FICHIERS PURS : `node` le fait tourner.
 */
import { composerLApercu } from './composition-apercu.js';
import { MARQUES, RANG_EN_ATTENTE } from './document-devis.js';
import { tamponner } from './tampon-apercu.js';
import * as A4 from './format-a4.js';
import { empreinteFnv1a } from './etapes-apercu.js';

export const MAINTENANT_DES_EMPREINTES = Date.UTC(2026, 10, 26, 9, 30);
export const MARQUES_DU_TEMOIN = Object.freeze({ apercu: MARQUES.apercu, essai: MARQUES.essai, exemple: null });

/* « E1:exempleUneLigne E5:… » → [['E1', 'exempleUneLigne'], ['E5', …], …]. */
const paires = (texte) => texte.split(' ').map((paire) => paire.split(':'));

export async function empreintesDeControle({ exemples, temoin, pdfLib, polices }) {
  const e = {};
  /* 2c-2 (cahier §7) : deux exemples de plus, Eu (« tout urgent ») et En
     (« bâtiment neuf ») — six empreintes en tout, dans l'ordre de l'écran. */
  const LISTE = paires('E1:exempleUneLigne E5:exempleCinqPostes E60:exempleSoixanteLignes Eu:exempleToutUrgent En:exempleBatimentNeuf');
  const lus = [];
  for (const [nom, fonction] of LISTE) {
    const lu = await exemples[fonction](MAINTENANT_DES_EMPREINTES);
    lus.push(lu);
    const c = lu && lu.ok ? composerLApercu(lu.donnees, MAINTENANT_DES_EMPREINTES, polices) : null;
    e[nom] = c && c.ok ? empreinteFnv1a(c.html) : 'refus';
  }
  /* M1, étape 2 (cahier §7.8) : Ec et Ek, les cinq exemples rendus en
     « Classique » (resp. « Compact ») — l'empreinte de la suite de leurs
     empreintes, mises bout à bout dans l'ordre E1, E5, E60, Eu, En. Un seul
     refus, et la valeur est « refus » : huit caractères qui ne disent rien
     ne prouveraient rien. */
  for (const [nom, presentation] of paires('Ec:classique Ek:compact')) {
    const suite = lus.map((lu) => {
      const c = lu && lu.ok ? composerLApercu(lu.donnees, MAINTENANT_DES_EMPREINTES, polices, { presentation }) : null;
      return c && c.ok ? empreinteFnv1a(c.html) : null;
    });
    e[nom] = suite.every(Boolean) ? empreinteFnv1a(suite.join('')) : 'refus';
  }
  /* M2 (cahier §3.6, §5.3, §5.5) : El, le sixième exemple (« avec un
     logo ») rendu dans les TROIS présentations, Épuré, Classique, Compact —
     l'empreinte de leurs trois empreintes mises bout à bout. Une page qui
     n'imprimerait pas le logo, ou un refus, rend « refus » : El ne prouve que
     ce qu'elle annonce, que le téléphone compose la page AVEC le logo comme
     `node`. Le logo de démonstration est un littéral figé : El ne dépend pas
     de la version de zlib. */
  const luLogo = typeof exemples.exempleAvecUnLogo === 'function' ? await exemples.exempleAvecUnLogo(MAINTENANT_DES_EMPREINTES) : null;
  const suiteLogo = ['epure', 'classique', 'compact'].map((presentation) => {
    const c = luLogo && luLogo.ok ? composerLApercu(luLogo.donnees, MAINTENANT_DES_EMPREINTES, polices, { presentation }) : null;
    return c && c.ok && c.document.logo ? empreinteFnv1a(c.html) : null;
  });
  e.El = suiteLogo.every(Boolean) ? empreinteFnv1a(suiteLogo.join('')) : 'refus';
  if (!pdfLib || pdfLib.absent || !temoin) e.tampon = 'pdf-lib absent';
  else {
    const t = await tamponner(pdfLib, temoin, { textes: MARQUES_DU_TEMOIN, numeroAffiche: `DEV-2026-${RANG_EN_ATTENTE}`, a4: A4 });
    e.tampon = empreinteFnv1a(t.octets);
  }
  return e;
}
