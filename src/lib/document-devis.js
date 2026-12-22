/**
 * LE DOCUMENT D'UN DEVIS — l'instantané devenu des PHRASES (étape 2c-1,
 * cahier §4.2 à §4.8 ; étape 2c-2, cahier §3 : les blocs de droit).
 *
 * CE QUE CE FICHIER FAIT
 * ----------------------
 * Il reçoit un instantané (`instantane-devis.js` : des FAITS aux noms de la
 * base) et rend un objet de CHAÎNES, bloc par bloc, dans l'ordre de la page
 * (§4.3 de 2c-1, §3.0 de 2c-2). Le gabarit (`devis-html.js`) ne fera que les
 * ranger et les échapper : il ne calcule rien. Rien ici ne lit une horloge,
 * un fuseau ou la base : une même entrée donne la même sortie, partout (A.6).
 *
 * IL N'ÉCRIT AUCUNE PHRASE QU'UNE FONCTION EXISTANTE ÉCRIT DÉJÀ (§4.2) :
 * l'identité, les mentions et la source viennent d'`enteteImprimeDetaille` ;
 * les totaux de `rangeesImprimees` ; les montants de `centimesLisibles`, le
 * seul formateur d'argent de la chaîne ; les taux de `tauxLisible`, les
 * quantités de `milliemesLisibles`, le pluriel de `nombreDe`, la TVA d'une
 * option de `tvaDe` (le miroir de `devis_tva_de`). LES TEXTES DE DROIT
 * (2c-2) viennent TOUS de `../data/mentions-devis.js` — les textes
 * reproduits (`REPRODUITS`), les rédactions d'Opus (`OPUS`), les marqueurs
 * (`MARQUEURS_DROIT`) — et QUI les reçoit, des règles de `devis.js`, écrites
 * une fois : `droitsDuClient` (la grille du §3.0), `signaturePermise` (le
 * rang 10), `etatDeLAttestation` (le rang 11), `motifDesDechets` et
 * `rubriquesDesDechets` (le rang 13), `motifDeLEnergie`,
 * `rubriquesDeLEnergie` et `etatsDesTravaux` (le rang 14),
 * `cleDuTauxDeLaLigne` (le rang 3). Ce fichier n'en réécrit aucune : un
 * marqueur posé dans la page est le point que la liste « Pour le remettre »
 * compte, par la même fonction (B.4).
 *
 * LES DEUX SORTES DE CROCHETS, et aucune ne se confond :
 *   - « [à compléter : …] » (`PREFIXE_MANQUE`) : ce que l'artisan doit encore
 *     dire. Chacun porte la CLÉ du point de la liste « Pour le remettre »
 *     qu'il montre ; les clés posées sont dans `marqueursVus` ;
 *   - « [pour un particulier : …] » : la même chose, due à un particulier
 *     seulement (`enteteImprimeDetaille`).
 * Les places « [prochaine version d’Opus : …] » de 2c-1 ont DISPARU (2c-2) :
 * chaque bloc qu'elles annonçaient est imprimé. Le bâtiment neuf n'en a pas
 * (décision du propriétaire du 29/11, Q2 = C) : un avis de l'écran le dit.
 *
 * Trois « [à compléter : …] » ne montrent AUCUN point de la liste, et n'ont
 * donc pas de clé : la désignation vide (la base l'interdit,
 * `devis_ligne_designation_check` ; le marqueur n'est qu'un filet de
 * sécurité), une attestation d'assurance échue (D8 : la liste juge la
 * décennale autrement, au rang 11 — et pour la décennale, le marqueur du
 * rang 11 la REMPLACE, les deux ne se cumulent pas), et une coordonnée de
 * l'entreprise qui manque dans l'information sur la rétractation ou dans le
 * formulaire (« voir l’en-tête », D9 : le point est compté une fois, par
 * l'en-tête).
 *
 * LA FORME D'UN BLOC DE DROIT (2c-2, §3.0) — B.1 refuse tout booléen hors de
 * `numero.enAttente`, et C.9 veut que le gabarit n'écrive aucun texte :
 *   bloc        = { titre, enveloppes: [ [ element, … ], … ] }
 *   element     = { genre, texte } — `genre` dans `GENRES_DES_ELEMENTS`
 *   signatures  = { titre, colonnes: [ { titre, elements }, … ], pied }
 * Une ENVELOPPE est ce que le découpage en pages ne coupe pas
 * (`grouperDroit`) : un intertitre reste avec le paragraphe qui le suit ; la
 * phrase de l'urgence, celle du devis mixte, le premier intertitre et le
 * premier paragraphe font une enveloppe (« ci-dessous » doit désigner
 * quelque chose) ; chaque autre paragraphe, zone ou ligne est la sienne.
 * Les signatures, elles, sont rangées par le GABARIT dans la dernière
 * enveloppe de ce qui les précède (D10) : jamais seules.
 *
 * LE MOT « ARTISAN » (décision du propriétaire, Q1, recommandation A) : Opus
 * ne l'écrit jamais de lui-même ; la forme juridique telle que l'INSEE la
 * nomme, le nom de l'entreprise et ce que l'artisan tape s'impriment TELS
 * QUELS.
 *
 * LE LOGO DE L'ENTREPRISE (M2, cahier §3.4) : ses OCTETS sont un paramètre
 * de la composition (`reglages.logo`), pas un fait de l'instantané — la base
 * ne sait ni lire la largeur d'une image ni la figer. Le document ne porte la
 * clé `logo` QUE pour un logo lisible (`faitsDuLogo`, `logo.js`) : aucun
 * document ancien ne change, et un logo illisible donne EXACTEMENT le
 * document sans logo. Un appelant qui oublie le logo d'une fiche qui en a un
 * fait LEVER la composition, au lieu de rendre une page sans logo.
 *
 * CE FICHIER N'IMPORTE QUE DES FICHIERS PURS (`devis.js`, `emetteur.js`,
 * `centimes.js`, `formats.js`, `logo.js`, `../data/mentions-devis.js`,
 * `../data/travaux-energie.js`) : `node` le fait tourner.
 */

import {
  UNITES_IMPRIMEES, tauxLisible, milliemesLisibles, tvaDe, lignesDeLaPiece, sommeDesLignesLues,
  totauxDuDevisLu, rangeesImprimees, mentionComptee, DETAIL_URGENCE, texteNet, typeDe, travauxCoches,
  droitsDuClient, signaturePermise, cleDuTauxDeLaLigne, etatDeLAttestation, libellesDesTotaux,
  motifDesDechets, rubriquesDesDechets, triNommeUneSorte, RUBRIQUES_DES_DECHETS, FLUX_DECHETS, SUR_PLACE_DECHETS,
  motifDeLEnergie, rubriquesDeLEnergie, etatsDesTravaux,
} from './devis.js';
import {
  enteteImprimeDetaille, adresseImprimee, PREFIXE_MANQUE, LIBELLES_IMPRIMES, avisEmetteur, formaterSiret,
  NATURES_ASSURANCE,
} from './emetteur.js';
import { centimesLisibles } from './centimes.js';
import { nombreDe } from './formats.js';
import { faitsDuLogo } from './logo.js';
import { REPRODUITS, OPUS, MARQUEURS_DROIT, TYPES_INSTALLATION_IMPRIMES } from '../data/mentions-devis.js';
import { TRAVAUX_ENERGIE } from '../data/travaux-energie.js';

/** Le numéro de la composition : `verifier-apercu` fige l'empreinte de chaque
 *  document SOUS ce numéro. Une phrase qui change sans lui est refusée.
 *  2 : les blocs de droit de 2c-2 (cahier §3), sans aucune place
 *  « [prochaine version d’Opus : …] ».
 *  3 (relecture DROIT-1 du 30/11/2026) : l'exception des réparations
 *  urgentes ne vaut plus, sur la page, que pour les réponses où la base
 *  l'applique (`REPONSES_EXCEPTION_URGENCE`) ; pour une petite entreprise
 *  hors de son activité ou sans réponse, un devis à lignes urgentes garde
 *  l'avis, la demande de commencer et les sept jours. Les empreintes de la
 *  version 2 étaient déjà envoyées (252dbcb).
 *  Toujours 3 — la version 3 n'a JAMAIS été envoyée, ces deux changements
 *  vont avec elle (décisions du propriétaire du 30/11) :
 *  - DROIT-6 (« Ne rien imprimer ») : pour un client « pour son entreprise »
 *    (`professionnel`), quand l'artisan n'a pas touché « Quand le client
 *    paie », la page ne dit plus rien de l'échéance de l'acompte ; ce qu'il
 *    choisit (« Dès le 8e jour » ou « À la signature ») s'imprime ;
 *  - DROIT-3 (« Oui, ce texte ») : sur un devis « Oui » au bâtiment neuf, le
 *    marqueur du rang 10 renvoie à « Conditions »
 *    (`MARQUEURS_DROIT.acompteSignatureNeuf`) au lieu de dire « pas avant
 *    sept jours pour ce client ».
 *
 * 4 depuis le 01/12/2026 (étape « modèles et logo », M1, étape 1b) : le
 * document EXPOSE, sans qu'aucune page ne change (B.15 le prouve : aucune
 * empreinte `html` ne bouge) —
 *  - `cases` sur chaque ligne du détail et des options : la quantité, le prix
 *    à l'unité, le taux de TVA et les précisions, chacun à part, pour la
 *    présentation « Classique » (étape 2) ;
 *  - `intitules` sur les SEULES lignes devant lesquelles « Classique » posera
 *    la rangée des titres de colonnes (réponse (a) du propriétaire à Q1) ;
 *  - `marqueursDeLaPage` : la liste des textes que la composition a posés
 *    COMME marqueurs (« [à compléter : …] », « [pour un particulier : …] »),
 *    pour que le gabarit les colore par ce qu'ils SONT, plus par leur
 *    premier caractère (TECH-4, étape 2).
 * Toujours 4 à l'étape 2a de M2 (05/12/2026) : le document peut porter une
 * clé `logo`, mais SEULEMENT quand la fiche a un logo lisible — aucun
 * document ancien ne change (B.15 le prouve sous cette même version) ;
 * l'étape 2b la montera.
 *
 * 5 depuis l'étape 2b de M2 (05/12/2026, cahier M2 §3.6) : la composition
 * qui sait poser `logo` reçoit son numéro, en même temps que le gabarit
 * (5). Montée APRÈS l'étape 2a, qui a prouvé sous la version 4 qu'aucun
 * document ancien ne changeait : à cette montée, un document ancien ne
 * change QUE par son numéro (`version`, ci-dessous), et aucune page ne
 * change (`verifier-apercu` : C.11 a, la référence des pages avec logo,
 * H.6 ; et le script de comparaison des empreintes de l'étape, qui
 * recompose chaque document avec l'ancien numéro). */
export const VERSION_COMPOSITION = 5;

/* L'espace insécable et la case, par leur code : aucun caractère invisible
   ni aucune séquence d'échappement dans ce fichier. */
const NBSP = String.fromCharCode(0xa0);
const CASE = String.fromCharCode(0x25a1);

/** Les trois marques de la page (D14, P2, P6, D19). */
export const MARQUES = Object.freeze({
  apercu: 'APERÇU — ce document n’est pas remis',
  essai: 'Document d’essai — sans valeur',
  exemple: 'Exemple — données inventées',
});

/** Les quatre points médians du rang en attente (U+00B7) : la place du
 *  numéro, à la largeur de quatre chiffres (§4.6). */
export const RANG_EN_ATTENTE = '····';

/** La ligne de source d'un exemple (C-M10) : jamais « répertoire Sirene »,
 *  jamais « DGFiP » — rien de l'exemple ne vient d'eux. */
export const SOURCE_EXEMPLE = 'Identité inventée pour l’exemple';

/** La phrase qui suit les frais de déplacement (D25) : le total du devis ne
 *  les contient pas, la page le dit. */
export const FRAIS_HORS_DU_TOTAL = 'Facturé seulement s’il figure dans le détail des travaux.';

/** Les GENRES d'un élément de bloc de droit (2c-2, §3.0), une liste FERMÉE.
 *  Le gabarit range chacun par son genre, jamais par son texte :
 *   - `texte` : un paragraphe, ou un morceau d'une rangée (« OUI », « NON ») ;
 *   - `intertitre` : « Droit de rétractation », « Effets de rétractation » —
 *     en Inter gras, jamais en Oswald ;
 *   - `zone` : un libellé suivi d'une place pour écrire (une date, un nom) ;
 *   - `zone_signature` : la même chose, haute assez pour une signature —
 *     un genre À PART : le gabarit ne lit pas le texte pour savoir laquelle
 *     est une signature (écart au cahier, qui en comptait cinq) ;
 *   - `case` : « □ », jamais cochée ;
 *   - `pointilles` : la suite de points d'un modèle, le MÊME texte, élargie
 *     par le gabarit. */
export const GENRES_DES_ELEMENTS = Object.freeze(['texte', 'intertitre', 'zone', 'zone_signature', 'case', 'pointilles']);

const aCompleter = (quoi) => `${PREFIXE_MANQUE}${quoi}]`;

/* Le nom de la décennale DANS une phrase, tiré de `NATURES_ASSURANCE` (donc
   de `pieces-justificatives.js`), jamais recopié — la règle de
   `verifier-pieces` ; sa première lettre en minuscule. Exporté depuis 2c-4b :
   l'envoi d'un devis remplit la même place `{assuranceDecennale}` dans ses
   textes (`envoi-devis.js`, la « porte des noms »), sans réécrire la règle. */
export const DECENNALE_DANS_LA_PHRASE = (() => {
  const n = NATURES_ASSURANCE.find((x) => x.cle === 'decennale');
  return n ? `${n.libelle.charAt(0).toLowerCase()}${n.libelle.slice(1)}` : 'assurance';
})();

/** Les marqueurs « [à compléter : …] » de 2c-1 que la composition pose
 *  elle-même (les autres viennent d'`enteteImprimeDetaille`, ceux des blocs
 *  de droit de `MARQUEURS_DROIT`), avec la clé du point de la liste qu'ils
 *  montrent. */
export const MARQUEURS = Object.freeze({
  client: Object.freeze({ texte: aCompleter('le client de ce devis'), cle: 'devis_client' }),
  lieu: Object.freeze({ texte: aCompleter('le lieu des travaux'), cle: 'devis_lieu' }),
  delai: Object.freeze({ texte: aCompleter('le délai d’exécution'), cle: 'devis_delai' }),
  validite: Object.freeze({ texte: aCompleter('la durée de validité'), cle: 'devis_validite' }),
  cout: Object.freeze({ texte: aCompleter('gratuit ou payant'), cle: 'devis_cout' }),
  lignes: Object.freeze({ texte: aCompleter('au moins un poste chiffré'), cle: 'devis_lignes' }),
  designation: Object.freeze({ texte: aCompleter('la désignation'), cle: null }),
  nature: Object.freeze({ texte: aCompleter('acompte ou arrhes'), cle: 'devis_acompte_nature' }),
  tauxDeLaLigne: Object.freeze({ texte: aCompleter('le taux de TVA de cette ligne'), cle: 'devis_taux_sans_tva' }),
});

/* Le nombre et son mot, sur le PAPIER : une espace INSÉCABLE entre les deux
   (« 30 jours », « 12,5 m² » ne se coupent pas en fin de ligne). `nombreDe`
   choisit le singulier ou le pluriel ; le nombre écrit n'a jamais d'espace
   ordinaire (`milliemesLisibles` sépare les milliers par une insécable). */
const nombreSurLePapier = (n, singulier, pluriel, ecrit = null) => nombreDe(n, singulier, pluriel, ecrit).replace(' ', NBSP);

/* Un montant ; `null` ne s'imprime jamais (une page qui dirait « null »). */
const montant = (c) => centimesLisibles(c) || '—';

/* « AAAA-MM-JJ » → « JJ/MM/AAAA », sans horloge : une date seule. */
function jourFrancais(jour) {
  const m = String(jour || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : null;
}

/**
 * REMPLIR UN MODÈLE DE `mentions-devis.js` : chaque `{place}` reçoit sa
 * valeur, par une FONCTION de remplacement (un « $ » tapé ne se lit jamais
 * comme un motif). Une place sans valeur LÈVE : une page qui imprimerait
 * « {nom} » ou « null » est pire que pas d'aperçu.
 */
function remplir(modele, valeurs) {
  return String(modele).replace(/\{([A-Za-z]+)\}/g, (tout, cle) => {
    const v = valeurs ? valeurs[cle] : undefined;
    if (v == null) throw new Error(`documentDuDevis : la place « ${cle} » n’a pas de valeur`);
    return String(v);
  });
}
/* La ligne de l'attestation décennale, écrite UNE fois : la composition la
   pose, `faitsDeLApercu` la reconnaît par ÉGALITÉ (jamais par un mot qu'un
   texte tapé pourrait contenir). */
export const LIGNE_DECENNALE = remplir(OPUS.decennale, { assuranceDecennale: DECENNALE_DANS_LA_PHRASE });
/* Un morceau d'un modèle remplacé par un autre : le morceau DOIT y être (un
   texte de `mentions-devis.js` qui changerait se verrait ici). */
function remplacerDans(modele, morceau, par) {
  if (!String(modele).includes(morceau)) throw new Error(`documentDuDevis : « ${morceau} » manque au modèle`);
  return String(modele).split(morceau).join(par);
}

/* Une liste dans une phrase : « a », « a et b », « a, b et c ». */
function enumeration(liste) {
  const l = liste.filter(Boolean);
  if (l.length <= 1) return l.join('');
  return `${l.slice(0, -1).join(', ')} et ${l[l.length - 1]}`;
}

/* Un élément, un paragraphe. `lie` : ce paragraphe reste avec le suivant
   (dans la même enveloppe) ; il ne sort jamais de ce fichier. */
const element = (genre, texte) => {
  if (!GENRES_DES_ELEMENTS.includes(genre)) throw new Error(`documentDuDevis : un genre inconnu (${genre})`);
  if (typeof texte !== 'string' || texte === '') throw new Error('documentDuDevis : un élément sans texte');
  return { genre, texte };
};
const paragraphe = (elements, lie = false) => ({ elements, lie });
const texte = (t) => paragraphe([element('texte', t)]);

/**
 * LES ENVELOPPES (2c-2, §3.0, D29), écrites UNE fois : des paragraphes
 * `{ elements, lie }` → des enveloppes (des listes d'éléments). Un
 * paragraphe `lie` reste avec le suivant ; un paragraphe fait d'un seul
 * INTERTITRE aussi, toujours (« Droit de rétractation » ne se sépare jamais
 * du sien). Chaque autre paragraphe ferme son enveloppe.
 */
export function grouperDroit(paragraphes) {
  const sortie = [];
  let attente = [];
  for (const p of paragraphes) {
    if (!p || !Array.isArray(p.elements) || !p.elements.length) continue;
    attente.push(...p.elements);
    const seulIntertitre = p.elements.length === 1 && p.elements[0].genre === 'intertitre';
    if (p.lie || seulIntertitre) continue;
    sortie.push(attente);
    attente = [];
  }
  if (attente.length) sortie.push(attente);
  return sortie;
}
const bloc = (titre, paragraphes) => {
  const enveloppes = grouperDroit(paragraphes);
  return enveloppes.length ? { titre, enveloppes } : null;
};

/* Une suite de mots où « □ » est une case : « OUI □ NON □ » → quatre
   éléments, dans l'ordre du texte reproduit. */
const motsEtCases = (t) => String(t).split(' ').filter(Boolean)
  .map((m) => element(m === CASE ? 'case' : 'texte', m));

/* Un modèle de certification : « Je soussigné(e) », ses POINTS (le même
   texte, élargi par le gabarit), et la suite — mot pour mot. */
function modeleCertifie(t) {
  const m = /^(Je soussigné\(e\))(\.{3,})([\s\S]+)$/.exec(String(t));
  if (!m) throw new Error('documentDuDevis : le modèle de certification n’a plus sa forme');
  return [element('texte', m[1]), element('pointilles', m[2]), element('texte', m[3])];
}

/* La vue d'une ligne de l'instantané aux noms de l'application : les
   fonctions de `devis.js` lisent ceux-là. Un simple renommage, rien n'est
   calculé. */
const vueDeLaLigne = (l) => ({
  id: l.id, ordre: l.ordre, type: typeDe(l), designation: l.designation, totalCentimes: l.total_centimes,
  urgence: l.urgence, tauxTvaCentiemes: l.taux_tva_centiemes,
});

/* La vue du devis aux noms de l'application, pour les règles des rangs 10,
   11, 13 et 14. `proId: null` : les listes de l'instantané sont DÉJÀ celles
   de l'entreprise du devis (la RLS et `.eq('pro_id')` du téléphone ; l'
   instantané ne garde pas `pro_id`). */
const vueDuDevis = (d) => ({
  proId: null,
  acompteCentiemes: d.acompte_centiemes,
  acompteCentimes: d.acompte_centimes,
  acompteNature: d.acompte_nature,
  acompteALaSignature: d.acompte_a_la_signature,
  engageDecennale: d.engage_decennale,
  dechetsConcerne: d.dechets_concerne,
  dechetsQuantiteMilliemes: d.dechets_quantite_milliemes,
  dechetsUnite: d.dechets_unite,
  dechetsFlux: d.dechets_flux,
  dechetsSurPlace: d.dechets_sur_place,
  dechetsLieux: d.dechets_lieux,
  dechetsSansDepot: d.dechets_sans_depot,
  dechetsCoutCentimes: d.dechets_cout_centimes,
  energieTravaux: d.energie_travaux,
  energieSansLabel: d.energie_sans_label,
  energieSousTraitance: d.energie_sous_traitance,
  energieSousTraitants: d.energie_sous_traitants,
});

/* Les totaux de l'instantané, lus par `totauxDuDevisLu` (la même fonction que
   la saisie) : un renommage des colonnes de la base vers les noms de
   `rowToDevis`, et la ventilation vers ceux de `totauxDepuisBase`. */
function totauxDeLInstantane(i) {
  const d = i.devis || {};
  return totauxDuDevisLu({
    devis: {
      totalHtCentimes: d.total_ht_centimes,
      totalTvaCentimes: d.total_tva_centimes,
      totalTtcCentimes: d.total_ttc_centimes,
      remiseHtCentimes: d.remise_ht_centimes,
      acompteTtcCentimes: d.acompte_ttc_centimes,
      totalTtcOptionsCentimes: d.total_ttc_options_centimes,
      remiseCentimes: d.remise_centimes,
      remiseCentiemes: d.remise_centiemes,
      acompteCentimes: d.acompte_centimes,
      acompteCentiemes: d.acompte_centiemes,
      acompteNature: d.acompte_nature,
      retenueGarantieCentiemes: d.retenue_garantie_centiemes,
    },
    ventilation: (d.ventilation || []).map((v) => ({
      taux: v.taux_tva_centiemes, base: v.base_centimes, remise: v.remise_centimes, tva: v.tva_centimes, nbLignes: v.nb_lignes,
    })),
  });
}

/* La nature d'une assurance dans la phrase de D8 : « de votre assurance
   décennale », « … responsabilité civile professionnelle », « … assurance
   « Bris de machine » » — le libellé d'une « autre » assurance, tel que
   l'artisan l'a écrit, entre guillemets. Les deux NOMS viennent de
   `NATURES_ASSURANCE` (donc de `pieces-justificatives.js`), jamais recopiés :
   un nom de pièce écrit deux fois se périme sans bruit (`verifier-pieces`).
   En milieu de phrase, sa première lettre passe en minuscule. */
const enMinuscule = (s) => `${s.charAt(0).toLowerCase()}${s.slice(1)}`;
function natureDansLaPhrase(a) {
  if (a.nature === 'autre') return `assurance « ${a.libelle || 'Autre assurance'} »`;
  const n = NATURES_ASSURANCE.find((x) => x.cle === a.nature);
  return n ? enMinuscule(n.libelle) : 'assurance';
}

/**
 * LES CASES D'UNE LIGNE (M1, étape 1a) : les MORCEAUX du détail, chacun à
 * part — `{ quantite, prixUnitaire, tva, precisions }`, des chaînes ou
 * `null`. Le détail d'Épuré en est fait (`assemblerLeDetail`) ; demain, la
 * présentation « Classique » les imprimera dans ses colonnes. Pourquoi une
 * seule fonction pour les deux : une quantité ou un prix calculés deux fois
 * finiraient par dire deux choses différentes sur la même page.
 *
 *  - `quantite` et `prixUnitaire` : seulement pour une ligne CHIFFRÉE (une
 *    quantité ET un prix) — une ligne incomplète n'a ni l'une ni l'autre,
 *    comme aujourd'hui son détail ; au réel, le prix dit « HT » (B.9 : hors
 *    des totaux, tout montant dit HT ou TTC) ;
 *  - `tva` : au réel seulement, pour une ligne qui a un taux écrit —
 *    « 10 % », ou « sans TVA » pour un taux 0 (`tauxLisible(0)` rend `null`,
 *    D13) ; hors du réel, rien de la TVA ;
 *  - `precisions` : « fourniture non comprise », « réparation urgente »,
 *    jointes par « · ».
 */
function casesDeLaLigne(l, reel) {
  const q = milliemesLisibles(l.quantite_milliemes);
  const u = UNITES_IMPRIMEES[l.unite];
  const quantite = q && u ? nombreSurLePapier(Number(l.quantite_milliemes) / 1000, u.singulier, u.pluriel, q) : q;
  const prix = centimesLisibles(l.prix_unitaire_centimes);
  const chiffree = !!(quantite && prix);
  let tva = null;
  if (reel && l.taux_tva_centiemes != null) {
    const taux = tauxLisible(l.taux_tva_centiemes);
    tva = taux || 'sans TVA';
  }
  const precisions = [];
  if (l.fourniture_non_comprise === true) precisions.push('fourniture non comprise');
  if (l.urgence === true) precisions.push(DETAIL_URGENCE);
  return {
    quantite: chiffree ? quantite : null,
    prixUnitaire: chiffree ? `${prix}${reel ? `${NBSP}HT` : ''}` : null,
    tva,
    precisions: precisions.length ? precisions.join(' · ') : null,
  };
}

/**
 * LE DÉTAIL D'UNE LIGNE CHIFFRÉE (D4), RASSEMBLÉ DE SES CASES : « 12,5 m² ×
 * 45,00 € HT · TVA 10 % », puis « · fourniture non comprise »,
 * « · réparation urgente ». C'est exactement la chaîne d'avant M1, au
 * caractère près (la preuve : les empreintes de B.15, inchangées sans
 * `--figer`) : la page d'Épuré ne bouge pas. La clé `detail` d'une ligne
 * n'est faite que par elle, sur les `cases` de CETTE ligne (B.17 le lit
 * dans le code).
 */
function assemblerLeDetail(c) {
  const morceaux = [];
  if (c.quantite && c.prixUnitaire) morceaux.push(`${c.quantite} × ${c.prixUnitaire}`);
  if (c.tva) morceaux.push(c.tva === 'sans TVA' ? 'sans TVA' : `TVA ${c.tva}`);
  if (c.precisions) morceaux.push(c.precisions);
  return morceaux.join(' · ');
}

/**
 * LES TITRES DES COLONNES de la présentation « Classique » (M1, cahier §2.2,
 * §2.3) : un objet NEUF à chaque ligne qui les porte (aucun objet partagé
 * dans le document). La colonne « TVA » n'existe qu'au régime réel — même
 * pour une ligne sans taux, dont la case restera vide ; en franchise et au
 * régime non déclaré, `tva` vaut `null`.
 */
const intitulesDesColonnes = (reel) => ({
  designation: 'Désignation', quantite: 'Quantité', prixUnitaire: 'Prix unitaire', tva: reel ? 'TVA' : null, total: 'Total',
});

/**
 * OÙ « CLASSIQUE » POSERA LES TITRES DES COLONNES (cahier §2.3, réponse (a)
 * du propriétaire à Q1) : sur la PREMIÈRE ligne du détail, puis sur la
 * première ligne qui suit CHAQUE zone et CHAQUE pièce (une réserve entre les
 * deux ne compte pas), et sur la première ligne des options. « Ligne » veut
 * dire une entrée de genre `ligne`, chiffrée ou non : une ligne incomplète a
 * ses cases vides, mais elle a quand même besoin de ses titres. La clé est
 * ABSENTE des autres lignes. Un détail sans ligne n'en porte aucune.
 */
function poserLesIntitules(decompte, lignesDesOptions, reel) {
  let attendre = true;
  for (const e of decompte) {
    if (e.genre === 'zone' || e.genre === 'piece') attendre = true;
    else if (e.genre === 'ligne') {
      if (attendre) e.intitules = intitulesDesColonnes(reel);
      attendre = false;
    }
  }
  if (lignesDesOptions.length) lignesDesOptions[0].intitules = intitulesDesColonnes(reel);
}

/**
 * LA PHRASE DES FRAIS DE DÉPLACEMENT (D25) : « Tarif de déplacement :
 * 35,00 € TTC — au-delà de 20 km. Facturé seulement s’il figure dans le
 * détail des travaux. » — « TTC » au réel seulement (les tarifs se déclarent
 * TTC, lot T). Le texte de l'artisan s'imprime tel quel ; la phrase ne
 * double pas son point final.
 */
function phraseDesFrais(t, reel) {
  const texteLibre = texteNet(t.frais_deplacement_texte);
  const debut = t.frais_deplacement_centimes != null
    ? `${montant(t.frais_deplacement_centimes)}${reel ? `${NBSP}TTC` : ''}${texteLibre ? ` — ${texteLibre}` : ''}`
    : texteLibre;
  return `Tarif de déplacement : ${debut}${/[.!?…]$/.test(debut) ? ' ' : '. '}${FRAIS_HORS_DU_TOTAL}`;
}

/* Les libellés des travaux d'énergie, dans l'ORDRE DU DEVIS, ceux de
   `TRAVAUX_ENERGIE` (la seule liste) — une clé inconnue ne s'imprime pas. */
const libellesDesTravaux = (cles) => cles.map((c) => (TRAVAUX_ENERGIE.find((t) => t.cle === c) || {}).libelle)
  .filter(Boolean).join(', ');

/**
 * LES COORDONNÉES DE L'ENTREPRISE dans l'information sur la rétractation et
 * dans le formulaire (§3.1, §3.4) : le nom tel que l'en-tête l'imprime,
 * l'adresse de l'ÉTABLISSEMENT telle que l'en-tête l'imprime
 * (`adresseImprimee`, jamais une autre), puis, dans l'information, le
 * téléphone, et l'adresse électronique. Une coordonnée qui manque devient
 * « [à compléter : voir l’en-tête] » (D9) — une seule fois pour plusieurs
 * qui se suivent.
 */
function coordonnees({ nom, etablissement, telephone, email }, avecTelephone) {
  const parties = [nom, etablissement.length ? etablissement.join(', ') : null];
  if (avecTelephone) parties.push(telephone ? `tél. ${telephone}` : null);
  parties.push(email);
  const voir = MARQUEURS_DROIT.voirEnTete.texte;
  return parties.map((x) => x || voir).filter((x, k, t) => !(x === voir && k > 0 && t[k - 1] === voir)).join(', ');
}

/* LE LOGO D'UNE COMPOSITION (M2) : jugé AVANT tout le reste (une faute de
   l'appelant ne doit pas passer pour une page sans logo), puis `{ type,
   base64 }` si `faitsDuLogo` le dit imprimable, sinon `null`. */
function logoDeLaComposition(emetteur, reglages) {
  const o = reglages && typeof reglages === 'object' ? reglages : {};
  const chemin = emetteur.logo_chemin;
  const rempli = chemin != null && chemin !== '';
  const donne = Object.prototype.hasOwnProperty.call(o, 'logo') && o.logo !== undefined;
  if (rempli && !donne) throw new Error('documentDuDevis : la fiche « Mon entreprise » a un logo (logo_chemin) — passez le logo, ou null');
  const logo = donne ? o.logo : null;
  if (logo === null) return null;
  if (typeof logo !== 'object') throw new Error('documentDuDevis : un logo qui n’est ni null ni un objet');
  if (!rempli) throw new Error('documentDuDevis : un logo, alors que la fiche n’a pas de logo_chemin');
  if (logo.chemin !== chemin) throw new Error('documentDuDevis : un logo dont le chemin n’est pas celui de la fiche');
  const lu = typeof logo.base64 === 'string';
  if (lu === (typeof logo.echec === 'string')) throw new Error('documentDuDevis : un logo a son base64 OU son échec, jamais les deux ni aucun');
  if (!lu) return null;
  const f = faitsDuLogo(logo.base64);
  return f.ok ? { type: f.type, base64: logo.base64 } : null;
}

/**
 * LE DOCUMENT COMPOSÉ (§4.2) — un objet de CHAÎNES (et `version`, un entier ;
 * `numero.enAttente`, un booléen ; des `null`). Aucun objet venu de la base,
 * aucun autre nombre (B.1).
 *
 * `instantane` : la sortie d'`instantaneDuDevis` (`.instantane`). Un
 * instantané absent LÈVE : la composition ne se fait que sur un aperçu
 * possible.
 *
 * `reglages.logo` (M2, cahier §3.4 — le cahier le nomme `options`, nom déjà
 * pris ici par la liste des lignes en option) : le logo de la fiche « Mon entreprise »,
 * sous une de ses trois formes — `null` (rien à lire), `{ chemin, base64 }`
 * (lu), `{ chemin, echec }` (pas pu être lu). Il LÈVE quand la fiche a un
 * `logo_chemin` et que `reglages` n'a pas de clé `logo` À ELLE (« passez le
 * logo, ou null »), sur un logo non nul sans `logo_chemin`, sur un `chemin`
 * qui n'est pas `logo_chemin`, et sur un logo qui n'a ni `base64` ni `echec`.
 * `document.logo` = `{ type, base64 }` seulement si `faitsDuLogo` le juge
 * imprimable ; sinon, PAS de clé `logo` du tout.
 */
/* LE RÉGIME ET LES DROITS D'UN INSTANTANÉ (2c-4b, T8) : écrits UNE fois,
   pour la composition et pour `piecesCiteesParLaPage`, qui doivent juger la
   même page. Rien n'est calculé de neuf : ce sont les deux expressions que
   `composerLeDocument` portait en ligne. */
function regimeDeLEmetteur(e) {
  const regime = e.regime_tva === 'reel' || e.regime_tva === 'franchise' ? e.regime_tva : null;
  return regime;
}
const droitsDeLInstantane = (d, regime, vues) => droitsDuClient({
  valable: d.pour_qui_valable ?? null, chantierNeuf: d.chantier_neuf_conso, chantierNeufTva: d.chantier_neuf_tva, regime, lignes: vues,
  energieTravaux: d.energie_travaux,
});

/* LES PIÈCES QUE LA PAGE CITE, telles que la composition les décide (2c-4b,
   T8) : la décennale (le rang 11, au jour de l'instantané), les signes
   RETENUS pour les travaux couverts, et ce que chaque sous-traitant détient
   pour les travaux cochés. Extraite de `composerLeDocument`, qui s'en sert
   pour poser la ligne de la décennale, les phrases des signes et celles des
   sous-traitants : la règle n'est écrite qu'ICI, et l'envoi (2c-4b) lit la
   MÊME décision par `piecesCiteesParLaPage`. Extraite sans changer un
   caractère d'aucun document (B.15, les deux références des pages et H.6
   identiques, sans `--figer` ; l'oracle des chemins de `verifier-devis` la
   jugeait déjà avant). Elle ne lit QUE l'instantané. */
function piecesDeLaComposition(i, droits, vue) {
  const d = i.devis;
  const labels = Array.isArray(i.labels) ? i.labels : [];
  const sousTraitants = Array.isArray(i.sous_traitants) ? i.sous_traitants : [];

  /* L'ATTESTATION DÉCENNALE (2c-2, §3.11) : la règle du rang 11
     (`etatDeLAttestation`), au jour de l'instantané. Les assurances de
     l'instantané sont DÉJÀ celles de l'entreprise (la lecture le fait) :
     aucune n'a de `pro_id`. Quand la ligne est posée, CHAQUE décennale
     valable au jour part (T9 : deux valables, les deux), dans l'ordre de
     l'instantané — chacune, seule, ferait poser la ligne. */
  const etatDecennale = d.engage_decennale !== false ? etatDeLAttestation(i.assurances, i.jour) : null;
  const decennales = etatDecennale === 'valable'
    ? (Array.isArray(i.assurances) ? i.assurances : []).filter((a) => etatDeLAttestation([a], i.jour) === 'valable')
    : [];

  const energie = { coches: [], etats: [], signes: [], sousTraitants: [] };
  if (droits.energie) {
    const coches = travauxCoches(vue);
    energie.coches = coches;
    if (coches.length) {
      const etats = etatsDesTravaux(vue, labels, { proId: null, jour: i.jour }) || [];
      energie.etats = etats;
      /* Le signe retenu pour un travail couvert : le PREMIER de la liste
         (l'ordre de l'instantané) qui, seul, le couvre jusqu'à la même date
         — exactement celui que `plusTardif` garde (le premier à la date la
         plus tardive). La règle reste celle d'`etatsDesTravaux`. */
      for (const x of etats.filter((y) => y.etat === 'couvert')) {
        const lab = labels.find((l) => {
          const seul = etatsDesTravaux({ energieTravaux: [x.cle] }, [l], { proId: null, jour: i.jour });
          return seul && seul[0] && seul[0].etat === 'couvert' && seul[0].fin === x.fin;
        });
        if (!lab) continue;
        let g = energie.signes.find((s) => s.label === lab);
        if (!g) { g = { label: lab, cles: [] }; energie.signes.push(g); }
        g.cles.push(x.cle);
      }
      if (d.energie_sous_traitance === true && sousTraitants.length) {
        for (const s of sousTraitants) {
          if (s.label_detient !== true && s.label_detient !== false) {
            energie.sousTraitants.push({ s, labelDit: false, couverts: [], autres: [], joint: false });
            continue;
          }
          /* Son label, comparé aux TRAVAUX COCHÉS (DR6) : valable au jour de
             l'instantané, il dit ce qu'il couvre ; expiré, ou qui ne couvre
             aucun travail coché : « ne détient pas » pour tous. « Ce signe
             porte ce travail » ne s'écrit qu'UNE fois, dans
             `etatsDesTravaux` (CTL6-5) : le label du sous-traitant lui est
             passé comme un signe à lui seul. Valable suffit, justificatif
             joint ou non (`couvert` ou `sans_certificat`) : la phrase dit
             « son justificatif à annexer à ce devis » ; `joint` dit si un
             fichier existe (`couvert`). */
          const sonSigne = s.label_detient === true ? [{
            categories: s.label_categories, valide_jusquau: s.label_valide_jusquau,
            justificatif_chemin: s.label_justificatif_chemin,
          }] : [];
          const etatsDuSien = etatsDesTravaux({ energieTravaux: coches }, sonSigne, { proId: null, jour: i.jour }) || [];
          const couverts = etatsDuSien.filter((x) => x.etat === 'couvert' || x.etat === 'sans_certificat').map((x) => x.cle);
          const autres = coches.filter((c) => !couverts.includes(c));
          const joint = etatsDuSien.some((x) => x.etat === 'couvert');
          energie.sousTraitants.push({ s, labelDit: true, couverts, autres, joint });
        }
      }
    }
  }
  return { etatDecennale, decennales, energie };
}

const gelerProfond = (o) => {
  if (o && typeof o === 'object' && !Object.isFrozen(o)) {
    Object.values(o).forEach(gelerProfond);
    Object.freeze(o);
  }
  return o;
};

/* LES PIÈCES QUE LA PAGE CITE (2c-4b, T8, cahier 2c-4 v3 §4.1.1), pour
   l'envoi : ce que la page dit « à joindre » ou « à annexer à ce devis »,
   avec le chemin de chaque fichier (qui ne s'imprime pas). La MÊME décision
   que la composition (`piecesDeLaComposition`) :
   - `decennale` : vide si la page ne pose pas LIGNE_DECENNALE ; sinon chaque
     décennale valable au jour de l'instantané (nature 'decennale', chemin
     écrit, fin au moins le jour), dans l'ordre de l'instantané (T9) ;
   - `signes` : les signes RETENUS, dans l'ordre où la page les imprime ;
   - `sousTraitants` : ceux dont la page dit « son justificatif à annexer »
     (un label dit, valable pour au moins un travail coché) ; `chemin` vaut
     `null` quand aucun justificatif n'est joint (une manquante, T29).
   Le jour est celui de l'INSTANTANÉ, jamais du téléphone. Gelée. */
export function piecesCiteesParLaPage(instantane) {
  const i = instantane;
  if (!i || typeof i !== 'object' || !i.devis) throw new Error('piecesCiteesParLaPage : instantané absent');
  const d = i.devis;
  const regime = regimeDeLEmetteur(i.emetteur || {});
  const vues = (Array.isArray(i.lignes) ? i.lignes : []).map(vueDeLaLigne);
  const pieces = piecesDeLaComposition(i, droitsDeLInstantane(d, regime, vues), vueDuDevis(d));
  return gelerProfond({
    decennale: pieces.decennales.map((a) => ({ chemin: a.attestation_chemin, fin: a.valide_jusquau })),
    signes: pieces.energie.signes.map((g) => ({
      id: g.label.id, intitule: texteNet(g.label.intitule), organisme: texteNet(g.label.organisme),
      chemin: g.label.justificatif_chemin, fin: g.label.valide_jusquau, travaux: [...g.cles],
    })),
    sousTraitants: pieces.energie.sousTraitants.filter((x) => x.labelDit && x.couverts.length).map((x) => ({
      id: x.s.id, raisonSociale: texteNet(x.s.raison_sociale), siret: x.s.siret ?? null,
      chemin: x.joint ? x.s.label_justificatif_chemin : null, fin: x.s.label_valide_jusquau, travaux: [...x.couverts],
    })),
  });
}

/** LE NOM DE L'ENTREPRISE, TEL QUE L'EN-TÊTE L'IMPRIME (2c-4b) : la
 *  première ligne de `enteteImprimeDetaille`, quand c'est son nom et pas un
 *  marqueur — celui des coordonnées de la rétractation, du formulaire et des
 *  signatures, et celui du message d'accompagnement de l'envoi
 *  (`envoi-devis.js`). Écrit UNE fois ; `null` quand il manque. */
export function nomImprimeDeLEntete(entete) {
  const premiere = entete && Array.isArray(entete.identite) ? entete.identite[0] : null;
  return premiere && premiere.genre === 'nom' && premiere.cle == null ? premiere.texte : null;
}

export function documentDuDevis(instantane, reglages = {}) {
  return composerLeDocument(instantane, reglages, null);
}

/** LA FORME D'UN NUMÉRO DE DEVIS VALIDÉ (2c-3b-2) : « DEV-2026-0001 », le
 *  rang sur quatre chiffres au moins (`devis_remis_check`, section 49.5 :
 *  `lpad(…, greatest(4, …))` — le 10 000ᵉ devis d'une année s'écrit
 *  « DEV-2026-10000 »). */
export const FORME_DU_NUMERO_VALIDE = /^DEV-[0-9]{4}-[0-9]{4,}$/;

/**
 * LE DOCUMENT D'UN DEVIS VALIDÉ (2c-3b-2, cahier §4.1, §4.2) — la MÊME
 * composition que l'aperçu (`composerLeDocument`), depuis le bloc figé par
 * la base, avec TROIS différences et le numéro des signatures, et rien
 * d'autre (`verifier-apercu`, K.1, le prouve au caractère près sur chaque
 * cas du corpus) :
 *   - `numero` : `{ libelle: 'N°', prefixe, rang, enAttente: false }` — le
 *     rang lu du devis, posé par la base ;
 *   - `enTete.date` : « Date : JJ/MM/AAAA », le jour de l'INSTANTANÉ (le jour
 *     de Paris de la validation, posé par la base) — jamais l'horloge du
 *     téléphone ;
 *   - `marques.apercu` : `null` (la page n'est plus un aperçu ; « Document
 *     d’essai — sans valeur » reste tant que le bloc figé dit `essai`) ;
 *   - le « Bon pour accord sur le devis n° … » des signatures : le numéro
 *     écrit, plus les quatre points.
 * `reglages` : le même que celui de `documentDuDevis` (`{ logo }`) — le cahier
 * l'écrit « (i, logo, valide) », en lisant l'ancienne forme. `valide` :
 * `{ numero, rang? }`, lus du devis (`devis.numero`) ; `rang`, s'il est donné,
 * doit être ce qui suit le préfixe. Il LÈVE sur un numéro qui n'a pas la
 * forme `FORME_DU_NUMERO_VALIDE`, dont l'année n'est pas celle de
 * l'instantané (`i.annee`), dont le rang ne vaut que des zéros, ou sur un jour
 * illisible : mieux vaut pas de page qu'une page fausse sous un numéro.
 */
export function documentDuDevisValide(instantane, reglages, valide) {
  const i = instantane;
  if (!i || typeof i !== 'object' || !i.devis) throw new Error('documentDuDevisValide : instantané absent');
  if (!valide || typeof valide !== 'object') throw new Error('documentDuDevisValide : le numéro du devis validé manque');
  const numero = valide.numero;
  if (typeof numero !== 'string' || !FORME_DU_NUMERO_VALIDE.test(numero)) {
    throw new Error('documentDuDevisValide : un numéro qui n’a pas la forme « DEV-AAAA-0001 »');
  }
  const prefixe = `DEV-${i.annee}-`;
  if (!numero.startsWith(prefixe)) throw new Error('documentDuDevisValide : un numéro d’une autre année que celle de l’instantané');
  const rang = numero.slice(prefixe.length);
  if (/^0+$/.test(rang)) throw new Error('documentDuDevisValide : un rang qui ne vaut que des zéros');
  if (valide.rang !== undefined && valide.rang !== rang) throw new Error('documentDuDevisValide : le rang ne suit pas le numéro');
  if (!jourFrancais(i.jour)) throw new Error('documentDuDevisValide : le jour de l’instantané est illisible');
  return composerLeDocument(i, reglages, { numero, rang });
}

/* LA COMPOSITION, POUR LES DEUX CHEMINS : `valide` vaut `null` pour l'aperçu
   (la sortie de `documentDuDevis`, inchangée au caractère près), ou
   `{ numero, rang }` déjà jugés par `documentDuDevisValide`. */
function composerLeDocument(instantane, reglages, valide) {
  const i = instantane;
  if (!i || typeof i !== 'object' || !i.devis) throw new Error('documentDuDevis : instantané absent');
  const d = i.devis;
  const e = i.emetteur || {};
  const logoDuDocument = logoDeLaComposition(e, reglages);
  const regime = regimeDeLEmetteur(e);
  const reel = regime === 'reel';
  const valable = d.pour_qui_valable ?? null;
  const lignes = Array.isArray(i.lignes) ? i.lignes : [];
  const vues = lignes.map(vueDeLaLigne);
  const vue = vueDuDevis(d);
  const vus = [];
  /* LES MARQUEURS DE LA PAGE (M1, cahier §5.2) : chaque texte que la
     composition POSE comme marqueur passe par `marquer`, et SEULEMENT par
     elle — ceux de `poser` (les `MARQUEURS` de ce fichier et les
     `MARQUEURS_DROIT`), les lignes « à compléter » de l'en-tête (celles dont
     `quoi` n'est pas vide, dans l'identité ET dans les mentions), les
     attestations échues (D8), le client qui manque et la désignation qui
     manque. Pourquoi : le gabarit les colorera par ce qu'ils SONT (TECH-4),
     plus par leur premier caractère — un texte TAPÉ qui commence par « [ »
     ne doit pas s'imprimer en orange, comme si Opus disait qu'il manque
     quelque chose. */
  const marqueursPoses = new Set();
  const marquer = (t) => { marqueursPoses.add(t); return t; };
  const poser = (m, valeurs = null) => {
    if (m.cle) vus.push(m.cle);
    return marquer(valeurs ? remplir(m.texte, valeurs) : m.texte);
  };
  const lieux = Array.isArray(i.lieux) ? i.lieux : [];
  const labels = Array.isArray(i.labels) ? i.labels : [];
  const sousTraitants = Array.isArray(i.sous_traitants) ? i.sous_traitants : [];

  /* LES DROITS DU CLIENT (2c-2, §3.0) : la grille, écrite UNE fois dans
     `devis.js` — qui reçoit quel bloc, selon la réponse « à quel titre »
     VALABLE, le bâtiment neuf, les lignes urgentes et le régime. */
  const droits = droitsDeLInstantane(d, regime, vues);
  /* LES PIÈCES QUE LA PAGE CITE (2c-4b, T8) : la décennale, les signes
     retenus, ce que détient chaque sous-traitant — décidés UNE fois, ici
     comme pour l'envoi. */
  const pieces = piecesDeLaComposition(i, droits, vue);

  /* LES MARQUES (D14) : l'aperçu toujours ; l'essai tant que `STATUT` vaut
     « essai » (P6) ; l'exemple en mode exemple (D19). */
  const marques = {
    apercu: valide ? null : MARQUES.apercu,
    essai: i.statut === 'essai' ? MARQUES.essai : null,
    exemple: i.mode === 'exemple' ? MARQUES.exemple : null,
  };
  const prefixe = `DEV-${i.annee}-`;
  const numeroAffiche = valide ? valide.numero : `${prefixe}${RANG_EN_ATTENTE}`;

  /* L'EN-TÊTE DE DROITE (§4.3, bloc 2). */
  let validite;
  if (d.validite_jours != null) {
    validite = `Validité de l’offre : ${nombreSurLePapier(d.validite_jours, 'jour', 'jours')} à compter de la date du devis`;
  } else validite = poser(MARQUEURS.validite);
  let cout;
  if (d.cout_devis_centimes === 0) cout = 'Devis gratuit';
  else if (d.cout_devis_centimes != null) cout = `Devis payant : ${montant(d.cout_devis_centimes)}${reel ? `${NBSP}TTC` : ''}`;
  else cout = poser(MARQUEURS.cout);

  /* L'ÉMETTEUR (D7) : chaque ligne de l'en-tête, sauf une ligne qui MANQUE
     et que la liste ne compte pas pour cette réponse (`mentionComptee`) —
     rangée par son GENRE, jamais par son texte. */
  const entete = enteteImprimeDetaille({
    entreprise: i.entreprise, emetteur: i.emetteur, assurances: i.assurances, tarifs: i.tarifs, preuveTva: i.preuve_tva,
  });
  const garder = (l) => !(l.cle && !mentionComptee(l.cle, valable));
  const texteDe = (l) => {
    if (l.cle) vus.push(l.cle);
    return l.quoi != null ? marquer(l.texte) : l.texte;
  };
  const identite = entete.identite.filter(garder).map(texteDe);
  const exemple = i.mode === 'exemple' || (i.entreprise && i.entreprise.source === 'exemple');
  const source = exemple ? SOURCE_EXEMPLE : (entete.source || null);
  /* Le NOM de l'entreprise, tel que l'en-tête l'imprime (sa première ligne,
     quand ce n'est pas un marqueur) : celui des coordonnées de la
     rétractation, du formulaire et des signatures. */
  const nomImprime = nomImprimeDeLEntete(entete);
  const contact = {
    nom: nomImprime,
    etablissement: i.entreprise || i.emetteur ? adresseImprimee(i.entreprise, i.emetteur).etablissement : [],
    telephone: texteNet(e.telephone),
    email: texteNet(e.email),
  };

  /* LE CLIENT (§4.3, bloc 4) : le SIRET d'une entreprise seulement ; jamais
     son type (J9), son téléphone, son e-mail ni ses notes (l'instantané ne
     les a pas). */
  let client;
  if (i.client) {
    const c = i.client;
    const ville = [texteNet(c.code_postal), texteNet(c.ville)].filter(Boolean).join(' ');
    client = [texteNet(c.nom) || marquer(MARQUEURS.client.texte), texteNet(c.adresse), ville || null,
      c.type === 'entreprise' && texteNet(c.siret) ? `SIRET ${formaterSiret(c.siret)}` : null].filter(Boolean);
  } else {
    client = [d.client_id == null ? poser(MARQUEURS.client) : marquer(MARQUEURS.client.texte)];
  }

  /* LE CHANTIER (§4.3, bloc 5). L'objet vide ne s'imprime pas : c'est un
     AVIS de la liste, pas un point. */
  const chantier = [];
  const objet = texteNet(d.objet);
  if (objet) chantier.push(`Objet : ${objet}`);
  const villeDuLieu = [texteNet(d.lieu_code_postal), texteNet(d.lieu_ville)].filter(Boolean).join(' ');
  const lieu = [texteNet(d.lieu_adresse), villeDuLieu || null].filter(Boolean).join(', ');
  chantier.push(lieu ? `Lieu d’exécution : ${lieu}` : poser(MARQUEURS.lieu));
  const delai = texteNet(d.delai_execution);
  chantier.push(delai ? `Délai d’exécution : ${delai}` : poser(MARQUEURS.delai));

  /* LE DÉTAIL DES TRAVAUX (§4.3, bloc 6) et LES OPTIONS (bloc 7). */
  const designation = (l) => texteNet(l.designation) || marquer(MARQUEURS.designation.texte);
  /* Le marqueur d'une ligne, par LA clé du rang 3 (`cleDuTauxDeLaLigne`, la
     règle de la liste) : au réel, un taux ÉCRIT à 0 (D13) ; et, quand
     l'artisan a répondu « Oui » à la question TVA du chantier, une ligne à
     10 % ou 5,5 % (2c-2, `devis_taux_reduit_neuf`) — sur CHAQUE ligne
     fautive, comme la liste. */
  const marqueursDeLaLigne = (l) => {
    const vueLigne = vueDeLaLigne(l);
    const cle = cleDuTauxDeLaLigne(vueLigne, regime, d.chantier_neuf_tva);
    if (cle === MARQUEURS.tauxDeLaLigne.cle) return [poser(MARQUEURS.tauxDeLaLigne)];
    if (cle === MARQUEURS_DROIT.tauxReduitNeuf.cle) return [poser(MARQUEURS_DROIT.tauxReduitNeuf)];
    return [];
  };
  const decompte = [];
  const options = [];
  /* Le TYPE d'une ligne se lit par `typeDe` (sans type, c'est un poste) :
     la règle que la liste « Pour le remettre » applique, écrite une fois. */
  for (const l of lignes) {
    const type = typeDe(l);
    if (type === 'zone' || type === 'piece') {
      const postes = lignesDeLaPiece(vues, l.id).filter((x) => x.type === 'poste');
      const somme = postes.length ? sommeDesLignesLues(postes) : null;
      decompte.push({
        genre: type,
        titre: designation(l),
        sousTotal: somme == null ? null : `Sous-total : ${montant(somme)}${reel ? `${NBSP}HT` : ''}`,
      });
    } else if (type === 'reserve') {
      decompte.push({ genre: 'reserve', texte: `Réserve : ${designation(l)}` });
    } else if (type === 'option') {
      let total;
      if (l.offert === true) total = 'Offert';
      else if (reel) {
        const tva = tvaDe(l.total_centimes, l.taux_tva_centiemes);
        total = `${montant(l.total_centimes)}${NBSP}HT, soit ${montant(tva == null ? null : l.total_centimes + tva)}${NBSP}TTC`;
      } else total = montant(l.total_centimes);
      /* Les cases d'abord, le détail fait D'ELLES (`assemblerLeDetail`) :
         ce que « Classique » mettra en colonnes et ce qu'Épuré écrit sous
         la désignation ne peuvent pas se contredire. */
      const cases = casesDeLaLigne(l, reel);
      options.push({
        genre: 'ligne', designation: designation(l), detail: assemblerLeDetail(cases), cases, total, marqueurs: marqueursDeLaLigne(l),
      });
    } else {
      const cases = casesDeLaLigne(l, reel);
      decompte.push({
        genre: 'ligne',
        designation: designation(l),
        detail: assemblerLeDetail(cases),
        cases,
        total: l.offert === true ? 'Offert' : `${montant(l.total_centimes)}${reel ? `${NBSP}HT` : ''}`,
        marqueurs: marqueursDeLaLigne(l),
      });
    }
  }
  const decompteVide = lignes.some((l) => typeDe(l) === 'poste') ? null : poser(MARQUEURS.lignes);
  poserLesIntitules(decompte, options, reel);

  /* LES TOTAUX (§4.3, bloc 8 ; D12, D27) : ceux de la BASE. */
  const totaux = totauxDeLInstantane(i);
  const { rangees, notes } = rangeesImprimees(totaux, regime, {
    nbOptions: options.length, sansNature: MARQUEURS.nature.texte,
  });
  const tableau = reel && totaux.ventilation.length ? {
    colonnes: ['Taux', Number(totaux.reduction) > 0 ? 'Base HT après réduction' : 'Base HT', 'TVA'],
    lignes: totaux.ventilation.map((v) => [tauxLisible(v.taux) || 'Sans TVA', montant(v.base), montant(v.tva)]),
  } : null;
  const rangeesImprimeesTexte = rangees.map((r) => {
    if (r.natureManque) vus.push(MARQUEURS.nature.cle);
    return {
      cle: r.cle, libelle: r.libelle, montant: r.moins ? `−${NBSP}${montant(r.centimes)}` : montant(r.centimes),
      ton: r.fort ? 'fort' : 'normal',
    };
  });

  /* QUAND LE CLIENT PAIE (2c-2, §3.6 ; Q1 = A) — juste après les modalités
     de paiement :
       - la phrase des SEPT JOURS, sur CHAQUE devis où `droits.septJours`
         vaut (un client protégé, ni bâtiment neuf, ni tout urgent), acompte
         ou non — une règle d'Opus faite des mots de L. 221-10, sans le citer ;
       - la phrase de la somme demandée d'avance : le marqueur du rang 10
         quand « À la signature » n'est pas permis (`signaturePermise`, la
         règle de la base — elle ne lit pas le bâtiment neuf, R1 du 13/11) ;
         sur un devis « Oui » au bâtiment neuf, ce marqueur a sa VARIANTE,
         qui renvoie à « Conditions » au lieu de dire « pas avant sept
         jours » (décision du propriétaire du 30/11, DROIT-3 : ces chantiers
         n'ont pas les sept jours, et la construction d'un logement peut en
         avoir dix, CCH L. 271-1 et L. 271-2) ; hors de ce marqueur, rien
         sur un devis « Oui » au neuf ; « à la signature » quand c'est
         permis ; « au plus tôt le huitième jour » sinon, hors des sept
         jours (qui le disent déjà) ;
       - SAUF pour un client qui commande pour son entreprise, dans son
         activité principale (`professionnel`), quand l'artisan n'a PAS
         touché « Quand le client paie » (`acompte_a_la_signature` vide) :
         la page ne dit RIEN de l'échéance (décision du propriétaire du
         30/11, DROIT-6, « Ne rien imprimer »). « Dès le 8e jour » n'est
         qu'une valeur par défaut, faite pour protéger un particulier : à ce
         client, la loi n'impose ni les sept jours ni le huitième jour, et
         une clause que l'artisan n'a pas choisie ne doit pas l'engager. Ce
         qu'il CHOISIT (« Dès le 8e jour » ou « À la signature ») s'imprime,
         pour lui comme pour tout autre client. */
  const acompteDemande = d.acompte_centiemes != null || d.acompte_centimes != null;
  const rang10 = d.acompte_a_la_signature === true && acompteDemande
    && !signaturePermise({ reponse: valable, toutUrgent: droits.toutUrgent });
  const nature = d.acompte_nature === 'acompte' || d.acompte_nature === 'arrhes' ? d.acompte_nature : 'sansNature';
  let phraseAcompte = null;
  if (rang10) phraseAcompte = poser(droits.neuf ? MARQUEURS_DROIT.acompteSignatureNeuf : MARQUEURS_DROIT.acompteSignature);
  else if (acompteDemande && !droits.neuf) {
    if (d.acompte_a_la_signature === true) phraseAcompte = OPUS.payableALaSignature[nature];
    else if (!droits.septJours && (valable !== 'professionnel' || d.acompte_a_la_signature === false)) {
      phraseAcompte = OPUS.payableAuHuitiemeJour[nature];
    }
  }
  const paiement = [droits.septJours ? OPUS.septJours : null, phraseAcompte].filter(Boolean);

  /* L'ATTESTATION DÉCENNALE (2c-2, §3.11) : son état vient de
     `piecesDeLaComposition` (la règle du rang 11, au jour de
     l'instantané). */
  const { etatDecennale } = pieces;
  const marqueurDecennale = etatDecennale != null && etatDecennale !== 'valable';
  let ligneDecennale = null;
  if (etatDecennale === 'valable') ligneDecennale = LIGNE_DECENNALE;
  else if (marqueurDecennale) {
    let m = MARQUEURS_DROIT.attestation;
    if (d.engage_decennale !== true) m = MARQUEURS_DROIT.decennale;
    else if (etatDecennale === 'sans_date') m = MARQUEURS_DROIT.attestationDate;
    ligneDecennale = poser(m, { assuranceDecennale: DECENNALE_DANS_LA_PHRASE });
  }

  /* LES CONDITIONS (§4.3, bloc 9) et LES INFORMATIONS (bloc 10), rangées par
     le GENRE de la ligne de l'en-tête. Les frais montrent la phrase de D25,
     jamais la ligne de « Mon entreprise » ; « Déplacement offert » et le
     marqueur restent. */
  const conditions = [];
  const informations = [];
  const t = i.tarifs || {};
  /* Le paiement suit les modalités de paiement — et il ne disparaît pas avec
     elles : face à un client professionnel, la ligne qui manque est retirée
     (`mentionComptee`), le paiement reste, en tête des conditions. La même
     demande donne la même page. */
  let paiementPose = false;
  /* L'attestation décennale se place après les assurances (L. 243-2 : elle
     est jointe au devis, quel que soit le client) — en tête des
     informations s'il n'y en a aucune. */
  let apresLesAssurances = 0;
  for (const l of entete.mentions) {
    if (!garder(l)) continue;
    if (l.genre === 'modalites_paiement') {
      conditions.push(texteDe(l));
      if (!paiementPose) { conditions.push(...paiement); paiementPose = true; }
    } else if (l.genre === 'modalites_execution') {
      conditions.push(texteDe(l));
    } else if (l.genre === 'frais') {
      const montre = l.cle == null && l.texte !== LIBELLES_IMPRIMES.fraisNonFactures;
      conditions.push(montre ? phraseDesFrais(t, reel) : texteDe(l));
    } else {
      informations.push(texteDe(l));
      /* Une attestation échue (D8) : le marqueur sans clé — sauf pour une
         décennale quand le marqueur du rang 11 est posé : les deux ne se
         cumulent pas (cahier §8.1, B.7). */
      if (l.genre === 'assurance' && l.assurance && l.assurance.valideJusquau
        && l.assurance.valideJusquau.slice(0, 10) < i.jour
        && !(marqueurDecennale && l.assurance.nature === 'decennale')) {
        informations.push(marquer(aCompleter(`la nouvelle attestation de votre ${natureDansLaPhrase(l.assurance)}, la précédente était `
          + `valable jusqu’au ${jourFrancais(l.assurance.valideJusquau)}`)));
      }
      if (l.genre === 'assurance') apresLesAssurances = informations.length;
    }
  }
  if (!paiementPose) conditions.unshift(...paiement);
  if (ligneDecennale) informations.splice(apresLesAssurances, 0, ligneDecennale);
  /* LA RETENUE DE GARANTIE (2c-2, §3.8) : la phrase de la loi n° 71-584, à
     la place de la ligne de 2c-1. */
  const tauxRetenue = d.retenue_garantie_centiemes != null ? tauxLisible(d.retenue_garantie_centiemes) : null;
  if (tauxRetenue) conditions.push(remplir(OPUS.retenue, { taux: tauxRetenue }));

  /* BLOC 11 — LES DÉCHETS (2c-2, §3.9 ; Q5 = A) : tant que la réponse n'est
     pas « Non » (vide vaut « Oui », la règle du rang 13). Les rubriques
     présentes s'impriment ; ce qui manque, un marqueur, avec la clé que
     choisit `motifDesDechets`. Les lieux : ceux de l'instantané, déjà
     choisis par le devis (`lieuxDuDevis`). */
  let dechets = null;
  if (d.dechets_concerne !== false) {
    const p = [];
    const flux = Array.isArray(d.dechets_flux) ? d.dechets_flux : [];
    const unite = OPUS.dechetsUnites[d.dechets_unite];
    if (d.dechets_quantite_milliemes != null && unite) {
      const q = d.dechets_quantite_milliemes;
      const mesure = nombreSurLePapier(Number(q) / 1000, unite.singulier, unite.pluriel, milliemesLisibles(q));
      p.push(texte(remplir(remplacerDans(OPUS.dechetsQuantite, '{quantite} {unite}', '{mesure}'), { mesure })));
    }
    if (triNommeUneSorte(flux)) {
      const noms = FLUX_DECHETS.filter((f) => flux.includes(f.cle)).map((f) => f.libelle);
      if (noms.length) p.push(texte(remplir(OPUS.dechetsCollecte, { flux: noms.join(', ') })));
    } else if (flux.length) p.push(texte(OPUS.dechetsAucuneCollecte));
    const surPlace = SUR_PLACE_DECHETS.filter((s) => Array.isArray(d.dechets_sur_place) && d.dechets_sur_place.includes(s.cle))
      .map((s) => s.libelle);
    if (surPlace.length) p.push(texte(remplir(OPUS.dechetsSurPlace, { surPlace: surPlace.join(' ; ') })));
    if (d.dechets_sans_depot === true && !triNommeUneSorte(flux)) p.push(texte(OPUS.dechetsAucunDepot));
    else if (lieux.length) {
      p.push(paragraphe([element('texte', OPUS.dechetsPoints)], true));
      for (const l of lieux) {
        const imprime = TYPES_INSTALLATION_IMPRIMES.find((x) => x.cle === l.type_installation);
        const type = imprime ? (imprime.libelle || texteNet(l.libelle)) : null;
        const ligneLieu = remplir(type ? OPUS.dechetsLieu : remplacerDans(OPUS.dechetsLieu, ' — {type}', ''), {
          raisonSociale: texteNet(l.raison_sociale), adresse: texteNet(l.adresse), codePostal: texteNet(l.code_postal),
          commune: texteNet(l.ville), type,
        });
        p.push(texte(ligneLieu));
      }
    }
    if (d.dechets_cout_centimes != null) {
      const ht = libellesDesTotaux(regime).taxe ? `${NBSP}HT` : '';
      p.push(texte(remplir(OPUS.dechetsCout, { montant: `${montant(d.dechets_cout_centimes)}${ht}` })));
    }
    const cleDechets = motifDesDechets(vue, lieux);
    if (cleDechets === MARQUEURS_DROIT.dechets.cle) p.push(texte(poser(MARQUEURS_DROIT.dechets)));
    else if (cleDechets === MARQUEURS_DROIT.dechetsRubriques.cle) {
      const r = rubriquesDesDechets(vue, lieux);
      const manquent = RUBRIQUES_DES_DECHETS.filter((k) => r[k] !== true).map((k) => OPUS.dechetsRubriques[k]);
      p.push(texte(poser(MARQUEURS_DROIT.dechetsRubriques, { rubriques: enumeration(manquent) })));
    }
    dechets = bloc(OPUS.dechetsTitre, p);
  }

  /* BLOC 12 — LE LABEL RGE ET LES SOUS-TRAITANTS (2c-2, §3.10 ; Q3 = A) :
     pour un client à qui la loi les doit (`droits.energie`, la règle du rang
     14), sauf « Aucun de ces travaux ». Des FAITS déclarés, regroupés : une
     phrase par SIGNE (celui qu'`etatsDesTravaux` retient pour chaque travail
     couvert), une pour les travaux déclarés sans label, une par
     sous-traitant, la phrase des aides une fois — et le marqueur que choisit
     `motifDeLEnergie`. Les travaux pas dits : le marqueur seul. */
  let energie = null;
  if (droits.energie) {
    const p = [];
    const { coches, etats, signes } = pieces.energie;
    let unNeDetientPas = false;
    if (coches.length) {
      /* Les signes RETENUS (un par signe, avec ses travaux couverts) :
         `piecesDeLaComposition` les décide. */
      for (const g of signes) {
        const organisme = texteNet(g.label.organisme);
        const reference = texteNet(g.label.reference);
        let delivre = '';
        if (organisme) delivre = remplir(reference ? OPUS.energieDelivreParNumero : OPUS.energieDelivrePar, { organisme, reference });
        p.push(texte(remplir(OPUS.energieSigne, {
          travaux: libellesDesTravaux(g.cles), intitule: texteNet(g.label.intitule), delivre, fin: jourFrancais(g.label.valide_jusquau),
        })));
      }
      /* Les travaux déclarés sans label sur CE devis : seulement ceux
         qu'aucun signe valable ne porte (expirés ou absents) — on ne déclare
         pas ne pas détenir ce qu'on a dit détenir (la règle du rang 14). */
      const declares = Array.isArray(d.energie_sans_label) ? d.energie_sans_label : [];
      const sansLabel = etats.filter((x) => (x.etat === 'expire' || x.etat === 'absent') && declares.includes(x.cle)).map((x) => x.cle);
      if (sansLabel.length) {
        p.push(texte(remplir(OPUS.energieNonDetenu, { travaux: libellesDesTravaux(sansLabel) })));
        unNeDetientPas = true;
      }
      if (d.energie_sous_traitance === false) p.push(texte(OPUS.energieSansSousTraitant));
      else if (d.energie_sous_traitance === true && sousTraitants.length) {
        p.push(paragraphe([element('texte', OPUS.energieSousTraitants)], true));
        /* Chaque sous-traitant, dans l'ordre de l'instantané : ce que son
           label couvre parmi les travaux cochés, décidé par
           `piecesDeLaComposition` (DR6, CTL6-5). */
        for (const { s, labelDit, couverts, autres } of pieces.energie.sousTraitants) {
          const qui = { raisonSociale: texteNet(s.raison_sociale), siret: s.siret ? formaterSiret(s.siret) : null };
          if (!labelDit) {
            /* Le label pas dit : le nom et le SIRET seuls ; le marqueur le
               dit (le sous-traitant n'est pas complet). */
            p.push(texte(remplir(remplacerDans(OPUS.energieSousTraitant, ' : {etat}', ''), qui)));
            continue;
          }
          const morceaux = [];
          if (couverts.length) {
            morceaux.push(remplir(OPUS.energieSousTraitantDetient, {
              travaux: libellesDesTravaux(couverts), fin: jourFrancais(s.label_valide_jusquau),
            }));
          }
          if (autres.length) {
            morceaux.push(remplir(OPUS.energieSousTraitantNeDetientPas, { travaux: libellesDesTravaux(autres) }));
            unNeDetientPas = true;
          }
          p.push(texte(remplir(OPUS.energieSousTraitant, { ...qui, etat: morceaux.join(OPUS.energieSousTraitantSeparateur) })));
        }
      }
      if (unNeDetientPas) p.push(texte(OPUS.energieAides));
    }
    const cleEnergie = motifDeLEnergie(vue, labels, sousTraitants, i.jour, valable);
    if (cleEnergie === MARQUEURS_DROIT.energie.cle) p.push(texte(poser(MARQUEURS_DROIT.energie)));
    else if (cleEnergie) {
      const r = rubriquesDeLEnergie(vue, labels, sousTraitants, i.jour);
      const manque = enumeration([r.label !== true ? OPUS.energieManque.label : null,
        r.sousTraitance !== true ? OPUS.energieManque.sousTraitance : null]);
      const m = cleEnergie === MARQUEURS_DROIT.energieMentions.cle ? MARQUEURS_DROIT.energieMentions
        : MARQUEURS_DROIT.energieMentionsPrudence;
      p.push(texte(poser(m, { manque })));
    }
    energie = bloc(OPUS.energieTitre, p);
  }

  /* BLOC 13 — LA RÉTRACTATION ET LA RÉPARATION URGENTE (2c-2, §3.1, §3.2) :
     l'information type, reproduite (`REPRODUITS.avisType`), quand
     `droits.avis` vaut ; la phrase de l'urgence en tête, et, sur un devis
     MIXTE, la phrase du devis mixte, dans l'enveloppe du premier paragraphe ;
     un devis TOUT urgent : la phrase de l'urgence seule, sous « Droit de
     rétractation ». Les coordonnées : celles de l'en-tête. */
  let retractation = null;
  const a = REPRODUITS.avisType;
  if (droits.avis) {
    const p = [];
    /* La phrase de l'urgence et celle du devis mixte restent avec le premier
       intertitre et son paragraphe : une seule enveloppe. */
    if (droits.mixte) {
      p.push(paragraphe([element('texte', OPUS.urgence)], true), paragraphe([element('texte', OPUS.mixte)], true));
    }
    p.push(paragraphe([element('intertitre', a[1]), element('texte', a[2])]), texte(a[3]));
    p.push(texte(remplacerDans(a[4], '{nom}, {adresse}, {codePostal} {commune}, tél. {telephone}, {email}',
      coordonnees(contact, true))));
    p.push(texte(a[5]), paragraphe([element('intertitre', a[6])]), texte(a[7]), texte(a[8]));
    retractation = bloc(a[0], p);
  } else if (droits.phraseUrgence) {
    retractation = bloc(OPUS.titreUrgenceSeule, [texte(OPUS.urgence)]);
  }

  /* BLOC 14 — LES PIÈCES REMPLACÉES (2c-2, §3.5 ; Q4 = A) : pour un client
     protégé, sur tous ses devis. Les cases ne sont jamais cochées, « Lu et
     approuvé » n'est jamais écrit à la place du client. */
  let piecesRemplacees = null;
  if (droits.pieces) {
    const r = REPRODUITS.piecesRemplacees;
    piecesRemplacees = bloc(OPUS.piecesTitre, [paragraphe([element('texte', r[0]), ...motsEtCases(r[1]),
      element('zone_signature', r[2])])]);
  }

  /* BLOC 15 — LA CERTIFICATION DU TAUX RÉDUIT (2c-2, §3.7) : au régime réel,
     une ligne à 10 % ou 5,5 %, et pas « Oui » à la question TVA du chantier
     (`droits.certification`). Un modèle PAR TAUX ; le préfixe du
     photovoltaïque quand le devis le coche ; la date et la signature dans
     l'enveloppe du dernier modèle. */
  let certification = null;
  if (droits.certification) {
    const modeles = [];
    if (droits.certification10) {
      modeles.push([element('texte', OPUS.certificationPrefixe10), ...modeleCertifie(REPRODUITS.certification10[0])]);
    }
    if (droits.certification55) {
      const photovoltaique = Array.isArray(d.energie_travaux) && d.energie_travaux.includes('photovoltaique');
      modeles.push([element('texte', photovoltaique ? OPUS.certificationPrefixe55Photovoltaique : OPUS.certificationPrefixe55),
        ...modeleCertifie(REPRODUITS.certification55[0])]);
    }
    modeles[modeles.length - 1].push(element('zone', OPUS.certificationDate), element('zone_signature', OPUS.certificationSignature));
    certification = bloc(OPUS.certificationTitre, modeles.map((m) => paragraphe(m)));
  }

  /* BLOC 16 — LA DEMANDE DE COMMENCER AVANT LA FIN DU DÉLAI (2c-2, §3.3) :
     avec l'information sur la rétractation ; la case jamais cochée. Le
     gabarit y range les signatures (D30) : la signature du devis la couvre. */
  const executionAnticipee = droits.avis
    ? bloc(OPUS.demandeTitre, [paragraphe([element('case', CASE), element('texte', OPUS.demande)])]) : null;

  /* BLOC 17 — LES SIGNATURES (2c-2, §3.13 ; Q6 = B) : toujours. Au-dessus de
     la signature du client, le devis qu'il accepte : son numéro tel que
     l'en-tête l'imprime, et son total LU, suivi de « TTC » au régime réel
     (`libellesDesTotaux`) — en franchise, « Total » seul, comme dans les
     totaux. Une seule date par signataire. */
  const unite = libellesDesTotaux(regime).unite;
  const nomDuClient = i.client ? texteNet(i.client.nom) : null;
  const signatures = {
    titre: OPUS.signaturesTitre,
    colonnes: [
      {
        titre: OPUS.signaturesEntreprise,
        elements: [nomImprime ? element('texte', nomImprime) : null, element('zone', OPUS.signaturesDate),
          element('zone_signature', OPUS.signaturesSignature)].filter(Boolean),
      },
      {
        titre: OPUS.signaturesClient,
        elements: [nomDuClient ? element('texte', nomDuClient) : null,
          element('texte', remplir(OPUS.signaturesBonPourAccord, {
            numero: numeroAffiche, montant: `${montant(totaux.ttc)}${unite ? `${NBSP}${unite}` : ''}`,
          })),
          element('zone', OPUS.signaturesDate), element('zone_signature', OPUS.signaturesSignature)].filter(Boolean),
      },
    ],
    pied: OPUS.signaturesPied,
  };

  /* BLOC 19 — LE FORMULAIRE DE RÉTRACTATION (2c-2, §3.4), au mot, au début
     d'une page (le gabarit) : pour un client protégé, hors bâtiment neuf, un
     devis tout urgent COMPRIS (L. 221-9 al. 4, DR4). Le crochet de l'annexe
     remplacé par le nom, l'adresse et l'adresse électronique de
     l'entreprise ; six lignes deviennent des zones ; rien n'est pré-rempli. */
  let formulaire = null;
  if (droits.formulaire) {
    const f = REPRODUITS.formulaire;
    formulaire = bloc(f[0], [
      texte(f[1]),
      texte(remplacerDans(f[2], '{nom}, {adresse}, {codePostal} {commune}, {email}', coordonnees(contact, false))),
      paragraphe([element('zone', f[3])]), paragraphe([element('zone', f[4])]), paragraphe([element('zone', f[5])]),
      paragraphe([element('zone', f[6])]), paragraphe([element('zone_signature', f[7])]), paragraphe([element('zone', f[8])]),
      texte(f[9]),
    ]);
  }

  /* CE QUE L'ÉCRAN DIT, jamais la page (C-M8) : l'avis des modalités qui
     parlent d'un paiement à la signature — la phrase d'`avisEmetteur`, au
     jour de l'instantané (aucune horloge). */
  const avisEcran = avisEmetteur({ assurances: [], emetteur: i.emetteur, aujourdhui: i.jour })
    .filter((x) => x.cle === 'a_la_signature').map((x) => x.texte);

  return {
    version: VERSION_COMPOSITION,
    marques,
    numero: valide ? { libelle: 'N°', prefixe, rang: valide.rang, enAttente: false } : { libelle: 'N°', prefixe, enAttente: true },
    titre: 'DEVIS',
    titres: { client: 'Client', decompte: 'Détail des travaux' },
    enTete: { date: valide ? `Date : ${jourFrancais(i.jour)}` : 'Date : le jour où ce devis sera remis', validite, cout },
    emetteur: { identite, source },
    client,
    chantier,
    decompte,
    decompteVide,
    options: options.length ? { titre: 'Options, non comprises dans le total', lignes: options } : null,
    totaux: { tableau, rangees: rangeesImprimeesTexte, notes },
    conditions,
    informations,
    dechets,
    energie,
    retractation,
    piecesRemplacees,
    certification,
    executionAnticipee,
    signatures,
    formulaire,
    avisEcran,
    /* Le logo, SEULEMENT quand il est lisible : sinon la clé n'existe pas. */
    ...(logoDuDocument ? { logo: logoDuDocument } : {}),
    marqueursVus: vus,
    numeroAffiche,
    /* Triés par l'ordre des unités de code (`a < b`, jamais `localeCompare`,
       qui dépend du moteur), sans doublon : la même composition donne la
       même liste sur l'iPhone et sous `node`. Rien ne l'imprime : c'est une
       liste de textes que la page imprime AILLEURS. */
    marqueursDeLaPage: [...marqueursPoses].sort((a, b) => {
      if (a < b) return -1;
      return a > b ? 1 : 0;
    }),
  };
}
