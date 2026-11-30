/**
 * LA LISTE UNIQUE DES MOTS INTERDITS DANS CE QU'OPUS IMPRIME — étape 2c-2
 * (cahier §5.2, §5.6 ; CT3, CT6, CT19).
 *
 * POURQUOI UNE SEULE LISTE
 * ------------------------
 * Jusqu'en 2c-1, les mots interdits vivaient dans `verifier-apercu.mjs`
 * (B.14). 2c-2 en ajoute un second lecteur, `verifier-mentions`, qui juge les
 * textes de `src/data/mentions-devis.js`. Deux copies d'une liste finissent
 * par diverger : un mot refusé ici et accepté là, et personne ne le voit.
 * Cette liste est la SEULE ; les deux contrôles l'importent.
 *
 * CE QU'ON JUGE AVEC
 * ------------------
 * Ce qu'Opus ÉCRIT LUI-MÊME : les textes de la page, et les objets EXPORTÉS
 * de `mentions-devis.js` (`REPRODUITS`, `OPUS`, `MARQUEURS_DROIT`,
 * `TYPES_INSTALLATION_IMPRIMES`) — jamais le texte du fichier, jamais les
 * sources ni les citations de `scripts/donnees/`, qui ne s'impriment pas (une
 * source de loi dit « garantie » et « registre », et c'est normal). Ce que
 * l'entreprise ou le client ont TAPÉ s'imprime tel quel : le lecteur le
 * masque avant de juger (B.14, `saisiesDe`).
 *
 * LA FRONTIÈRE DE MOT — une seule, celle de B.14 : ni lettre, ni chiffre, ni
 * trait de soulignement de part et d'autre (`\b` de JavaScript ne voit pas
 * une lettre accentuée : « vérifié »\b ne correspond jamais, mesuré le
 * 18/10). Deux règles de nombres (« 0 % », « TVA 0 ») ajoutent la virgule,
 * pour qu'un « 5,0 % » ne soit pas pris pour « 0 % » : c'est dit à leur place.
 *
 * LES EXCEPTIONS — NOMMÉES et FERMÉES, chacune avec sa raison et un VOISIN :
 * un texte proche qui n'est PAS l'exception et que la règle doit refuser. Une
 * exception est retirée du texte, mot pour mot, avant de juger. Quand elle
 * vient d'un texte de `mentions-devis.js`, elle est PRISE dans l'objet
 * exporté : elle ne peut pas diverger de ce qui s'imprime.
 *
 * Ce qui a changé depuis la liste de B.14 (2c-1), et pourquoi :
 *   - « certifi… » couvre toutes les formes (« certifie », « certification »,
 *     « certificat ») : les deux modèles de certification du BOFiP et le titre
 *     du bloc sont des exceptions nommées (cahier §5.6) ;
 *   - « Opus » n'a plus l'exception `PREFIXE_A_VENIR` : en 2c-2 les neuf
 *     places « [prochaine version d’Opus : …] » sont remplies, et la seule
 *     qui devait rester, celle du bâtiment neuf, n'existe pas (décision du
 *     propriétaire du 29/11, Q2 = C). B.14 ne doit importer cette liste
 *     qu'avec la composition de 2c-2, qui retire ces places ;
 *   - « garanti(e)(s) » perd l'exception « ce que la loi dit de la retenue de
 *     garantie » (une place « à venir », remplie par la retenue de 2c-2) ;
 *   - « à la signature » a ses trois exceptions, les phrases de
 *     `OPUS.payableALaSignature` (le marqueur du rang 10 ne la contient plus,
 *     CT5) ;
 *   - quatre règles nouvelles : la signature électronique, les clauses de
 *     juridiction, « joint(e) à ce devis » / « annexé(e) à ce devis » (DR8 :
 *     rien ne part avec le devis avant 2c-4), et « artisan » prend la même
 *     frontière que les autres ;
 *   - une règle ajoutée par le banc des sabotages de 2c-2 (S7) : la MARQUE
 *     d'instruction d'un texte officiel, « (1) » à « (9) », ne s'imprime
 *     jamais telle quelle. Avant elle, un « (5) » posé par la composition
 *     n'était vu par B.14 que si la liste des chaînes changeait de compte.
 *
 * Ce fichier importe deux fichiers de `src/data/`, qui n'importent rien.
 */

import { FORMES_JURIDIQUES } from '../../src/data/formes-juridiques.js';
import { OPUS, REPRODUITS } from '../../src/data/mentions-devis.js';

const NBSP = String.fromCharCode(0xa0);
const NNBSP = String.fromCharCode(0x202f);

/** La frontière de mot, écrite UNE fois (B.14). */
export const AVANT = '(?<![\\p{L}\\p{N}_])';
export const APRES = '(?![\\p{L}\\p{N}_])';

const re = (corps, drapeaux = 'iu') => new RegExp(corps, drapeaux);
/* Une exception : son nom, son texte EN TOUTES LETTRES, sa raison, son
   voisin, et, quand elle reprend un texte imprimé de `mentions-devis.js`, la
   valeur de l'objet exporté (`imprime`) : la contre-épreuve exige les deux
   égales. Un texte imprimé qui change sans sa copie ici, ou l'inverse,
   rougit — l'exception ne suit jamais en silence ce qu'elle excuse. */
const exc = (nom, texte, pourquoi, voisin, imprime) => Object.freeze({ nom, texte, pourquoi, voisin, imprime });

/* Les deux modèles de certification de l'administration (BOI-LETTRE-000280,
   § 10 et § 20), tels qu'ils s'impriment : les espaces de la source (une
   insécable avant « % » au § 10, une ordinaire au § 20, D7). */
const MODELE_10 = 'Je soussigné(e)............................ certifie, que les travaux réalisés concernent des locaux'
  + ' à usage d’habitation achevés depuis plus de deux ans et qu’ils n’auront pas pour effet, sur une'
  + ' période de deux ans au plus, de concourir à la production d’un immeuble neuf au sens du 2° du 2 du'
  + ' I de l’article 257 du CGI, ni d’entraîner une augmentation de la surface de plancher des locaux'
  + ` existants supérieure à 10${NBSP}%.`;
const MODELE_55 = 'Je soussigné(e)........................... (Nom, prénoms) certifie, en qualité de preneur de la'
  + ' prestation, que les travaux réalisés concernent des locaux à usage d’habitation achevés depuis plus'
  + ' de deux ans, qu’ils n’auront pas pour effet, sur une période de deux ans au plus, de concourir à la'
  + ' production d’un immeuble neuf au sens du 2° du 2 du I de l’article 257 du CGI, ni d’entraîner une'
  + ' augmentation de la surface de plancher des locaux existants supérieure à 10 % et qu’ils ont la'
  + ' nature de travaux de rénovation énergétique.';

/* Les trois formes juridiques que l'INSEE nomme « artisanale » (Q1 de
   2c-1) : elles s'impriment telles que l'INSEE les nomme. */
const FORMES_ARTISANALES = ['5453', '5553', '5653'];

export const MOTS_INTERDITS = Object.freeze([
  Object.freeze({
    cle: 'artisan',
    nom: '« artisan », toute forme, toute casse (K1)',
    re: re(`${AVANT}artisan`),
    exceptions: Object.freeze(FORMES_ARTISANALES.map((code) => exc(`forme juridique ${code}`, FORMES_JURIDIQUES[code],
      'la forme juridique telle que l’INSEE la nomme', FORMES_JURIDIQUES[code].replace('coopérative ', '')))),
    fautif: Object.freeze(['Fait par un artisan', 'Artisanal', 'Deux artisans', 'COOPÉRATIVE ARTISANALE']),
    juste: Object.freeze(['partisan', 'Une SARL']),
  }),
  Object.freeze({
    cle: 'verifie',
    nom: '« vérifié », « agréé », « conforme », « aux normes »',
    re: re(`${AVANT}(v[ée]rifi[ée]e?s?|agr[ée][ée]e?s?|conformes?|aux normes)${APRES}`),
    exceptions: Object.freeze([]),
    fautif: Object.freeze(['travail vérifié', 'installateur agréé', 'Agréée', 'conforme', 'aux normes']),
    juste: Object.freeze(['vérification à venir', 'agrément']),
  }),
  Object.freeze({
    cle: 'certifi',
    nom: '« certifi… », toutes ses formes, hors des modèles de l’administration et du titre de leur bloc',
    re: re(`${AVANT}certifi\\p{L}*`),
    exceptions: Object.freeze([
      exc('le modèle de certification au taux de 10 %', MODELE_10,
        'le modèle de l’administration (BOI-LETTRE-000280, § 10), que le client signe', MODELE_10.slice(0, -2),
        REPRODUITS.certification10[0]),
      exc('le modèle de certification au taux de 5,5 %', MODELE_55,
        'le modèle de l’administration (BOI-LETTRE-000280, § 20), que le client signe', MODELE_55.slice(0, -2),
        REPRODUITS.certification55[0]),
      exc('le titre du bloc', 'Certification du client pour le taux réduit de TVA', 'il nomme le bloc des deux modèles',
        'Certification de l’entreprise pour le taux réduit de TVA', OPUS.certificationTitre),
    ]),
    fautif: Object.freeze(['Entreprise certifiée', 'Je certifie que', 'Certificat RGE', 'certification Qualibat']),
    juste: Object.freeze(['justificatif', 'Certification du client pour le taux réduit de TVA', MODELE_10]),
  }),
  Object.freeze({
    cle: 'garanti',
    nom: '« garanti(e)(s) » hors des termes imposés',
    re: re(`${AVANT}garanti(e|es|s)?${APRES}`),
    exceptions: Object.freeze([
      exc('Garantie légale', 'Garantie légale : ', 'le libellé de la mention due à un particulier (L. 111-1)', 'Garantie : '),
      exc('Garantie commerciale', 'Garantie commerciale : ', 'le libellé de la mention due à un particulier (L. 111-1)',
        'Garantie maison : '),
      exc('Retenue de garantie', 'Retenue de garantie : ', 'le mot de la loi n° 71-584 (et `OPUS.retenue` commence ainsi)',
        'Retenue garantie : ', OPUS.retenue.slice(0, 'Retenue de garantie : '.length)),
      exc('le reste à payer', 'avant la retenue de garantie', 'le libellé des totaux (`totauxDuDevisLu`)',
        'avant la garantie'),
      exc('le marqueur des garanties légales', 'vos garanties légales',
        'le marqueur « [pour un particulier : vos garanties légales] » de l’en-tête', 'nos garanties'),
    ]),
    fautif: Object.freeze(['garantie totale', 'Travaux garantis', 'garantie décennale']),
    juste: Object.freeze(['Retenue de garantie : 5 %', 'Garantie légale : …', 'Elle garantit l’exécution des travaux']),
  }),
  Object.freeze({
    cle: 'registre',
    nom: '« registre » (mot entier), hors de la forme juridique 6901',
    re: re(`${AVANT}registres?${APRES}`),
    exceptions: Object.freeze([exc('forme juridique 6901', FORMES_JURIDIQUES['6901'],
      'la seule forme de l’INSEE qui contient le mot, imprimée telle quelle', 'Personne inscrite au registre')]),
    fautif: Object.freeze(['inscrit au registre']),
    juste: Object.freeze(['enregistrement', 'RCS', 'RNE', FORMES_JURIDIQUES['6901']]),
  }),
  Object.freeze({
    cle: 'remise',
    nom: '« remise » (mot entier) : la page dit « Réduction »',
    re: re(`${AVANT}remises?${APRES}`),
    exceptions: Object.freeze([]),
    fautif: Object.freeze(['une remise de 5 %', 'Remise']),
    juste: Object.freeze(['le jour où ce devis sera remis', 'Réduction']),
  }),
  Object.freeze({
    cle: 'opus',
    nom: '« Opus » hors de la source d’essai',
    re: re(`${AVANT}Opus${APRES}`, 'u'),
    exceptions: Object.freeze([exc('la source d’une preuve d’essai', 'preuve d’essai posée par Opus',
      'la provenance d’un numéro de TVA d’essai (`emetteur.js`)', 'preuve posée par Opus')]),
    fautif: Object.freeze(['Opus le dit', '[prochaine version d’Opus : les signatures]']),
    juste: Object.freeze(['n° de TVA : preuve d’essai posée par Opus, non soumise à VIES']),
  }),
  Object.freeze({
    cle: 'vies',
    nom: '« VIES » hors de la source d’essai',
    re: re(`${AVANT}VIES${APRES}`, 'u'),
    exceptions: Object.freeze([exc('la source d’une preuve d’essai', 'non soumise à VIES',
      'la provenance d’un numéro de TVA d’essai (`emetteur.js`)', 'reconnu par VIES')]),
    fautif: Object.freeze(['reconnu par VIES']),
    juste: Object.freeze(['non soumise à VIES']),
  }),
  Object.freeze({
    cle: 'a_la_signature',
    nom: '« à la signature » hors des trois phrases du paiement',
    re: re(`${AVANT}à la signature${APRES}`),
    exceptions: Object.freeze([
      exc('l’acompte payable à la signature', 'L’acompte est payable à la signature du devis.',
        'la phrase du moment du paiement (§3.6)', 'L’acompte est payé à la signature du devis.',
        OPUS.payableALaSignature.acompte),
      exc('les arrhes payables à la signature', 'Les arrhes sont payables à la signature du devis.',
        'la phrase du moment du paiement (§3.6)', 'Les arrhes sont versées à la signature du devis.',
        OPUS.payableALaSignature.arrhes),
      exc('la somme payable à la signature', 'La somme demandée d’avance est payable à la signature du devis.',
        'la phrase du moment du paiement (§3.6)', 'La somme demandée d’avance est due à la signature du devis.',
        OPUS.payableALaSignature.sansNature),
    ]),
    fautif: Object.freeze(['payé à la signature', 'À la signature']),
    juste: Object.freeze(['signature', 'Signature du client :', 'Les arrhes sont payables à la signature du devis.']),
  }),
  Object.freeze({
    cle: 'unites',
    nom: '« ml », « 0 % », « TVA 0 » (la virgule compte aussi comme frontière d’un nombre)',
    re: re(`${AVANT}ml${APRES}|${AVANT}(?<!,)0[ ${NBSP}${NNBSP}]?%|${AVANT}TVA[ ${NBSP}${NNBSP}]0(?![\\p{L}\\p{N}_,])`),
    exceptions: Object.freeze([]),
    fautif: Object.freeze(['12 ml', `0${NNBSP}%`, `0${NBSP}%`, '0 %', 'TVA 0', `TVA${NBSP}0`]),
    juste: Object.freeze([`10${NNBSP}%`, `10${NBSP}%`, `5,5${NBSP}%`, 'TVA 20', 'mlle']),
  }),
  Object.freeze({
    cle: 'vide',
    nom: '« undefined », « null », « NaN », « [object Object] »',
    re: re(`${AVANT}(undefined|null|NaN)${APRES}|\\[object Object\\]`, 'u'),
    exceptions: Object.freeze([]),
    fautif: Object.freeze(['undefined', 'Tél. null', 'NaN €', '[object Object]']),
    juste: Object.freeze(['nulle', 'annulé']),
  }),
  Object.freeze({
    cle: 'signature_electronique',
    nom: '« signé électroniquement », « signature électronique » (aucune signature ne se fait dans Opus)',
    re: re(`${AVANT}(sign[ée]e?s?[ ${NBSP}][ée]lectroniquement|signatures?[ ${NBSP}][ée]lectroniques?)${APRES}`),
    exceptions: Object.freeze([]),
    fautif: Object.freeze(['Devis signé électroniquement', 'Signature électronique', 'signatures électroniques']),
    juste: Object.freeze(['Signature :', 'signé à la main']),
  }),
  Object.freeze({
    cle: 'juridiction',
    nom: 'une clause de juridiction ou de loi applicable (Opus n’en écrit aucune)',
    re: re(`${AVANT}(tribunal[ ${NBSP}]compétent|tribunaux[ ${NBSP}]compétents|seule?s?[ ${NBSP}]compétente?s?`
      + `|compétence[ ${NBSP}]exclusive|attribution[ ${NBSP}]de[ ${NBSP}]juridiction|droit[ ${NBSP}]applicable`
      + `|loi[ ${NBSP}]applicable)${APRES}`),
    exceptions: Object.freeze([]),
    fautif: Object.freeze(['le tribunal compétent', 'seul compétent', 'Compétence exclusive', 'attribution de juridiction',
      'Droit applicable', 'la loi applicable']),
    juste: Object.freeze(['le président du tribunal judiciaire ou du tribunal de commerce', 'compétences']),
  }),
  Object.freeze({
    cle: 'marque_instruction',
    nom: 'une marque d’instruction d’un texte officiel, « (1) » à « (9) », imprimée telle quelle (banc de 2c-2, S7)',
    /* Un seul chiffre entre parenthèses : c'est ainsi que les annexes de
       R. 221-1 et R. 221-3 marquent ce que le professionnel doit remplacer
       ou retirer (D5). « (*) » du formulaire n'est pas un chiffre, « (13) »
       en a deux. Ce que l'entreprise ou le client tapent est masqué avant
       de juger (B.14, `saisiesDe`). */
    re: re('\\([1-9]\\)', 'u'),
    exceptions: Object.freeze([]),
    fautif: Object.freeze(['(5)', 'après le jour (1).', 'vous devez nous notifier (2) votre décision']),
    juste: Object.freeze(['(*) Rayez la mention inutile.', 'Lambesc (13)', 'Je soussigné(e)', '(Nom, prénoms)', 'du 2° du 2 du I']),
  }),
  Object.freeze({
    cle: 'joint_annexe',
    nom: '« joint(e) à ce devis », « annexé(e) à ce devis » (rien ne part avec le devis avant 2c-4, DR8)',
    re: re(`${AVANT}(jointe?s?|annex[ée]e?s?)[ ${NBSP}]à[ ${NBSP}]ce[ ${NBSP}]devis${APRES}`),
    exceptions: Object.freeze([]),
    fautif: Object.freeze(['justificatif joint à ce devis', 'attestation jointe à ce devis', 'annexé à ce devis',
      'Annexée à ce devis']),
    juste: Object.freeze(['à annexer à ce devis', 'à joindre à ce devis']),
  }),
]);

/** Retire les exceptions de la règle, mot pour mot, puis cherche le mot. */
export function juger(regle, texte) {
  const reste = regle.exceptions.reduce((t, e) => t.split(e.texte).join(''), String(texte));
  return regle.re.test(reste);
}

/** Les règles qu'un texte enfreint (leur `cle`), dans l'ordre de la liste. */
export function fautesDesMots(texte) {
  return MOTS_INTERDITS.filter((r) => juger(r, texte)).map((r) => r.cle);
}

/**
 * LA CONTRE-ÉPREUVE, à jouer par chaque lecteur avant de se servir de la
 * liste : une règle qui ne refuse rien ne garde rien, une règle qui refuse la
 * sortie juste serait affaiblie un jour. Pour chaque règle : ses exemples
 * fautifs refusés, ses exemples justes acceptés ; pour chaque exception : son
 * texte non vide, ACCEPTÉ par sa règle, son voisin REFUSÉ. Rend la liste des
 * fautes, vide si tout tient.
 */
export function contreEpreuves() {
  const fautes = [];
  const cles = new Set();
  for (const r of MOTS_INTERDITS) {
    if (cles.has(r.cle)) fautes.push(`${r.cle} : clé en double`);
    cles.add(r.cle);
    if (!r.fautif.length) fautes.push(`${r.cle} : aucun exemple fautif`);
    r.fautif.forEach((t) => { if (!juger(r, t)) fautes.push(`${r.cle} : n’a pas refusé « ${t} »`); });
    r.juste.forEach((t) => { if (juger(r, t)) fautes.push(`${r.cle} : a refusé « ${t} »`); });
    for (const e of r.exceptions) {
      if (typeof e.texte !== 'string' || !e.texte.trim()) fautes.push(`${r.cle} / ${e.nom} : exception vide`);
      else {
        if (!r.re.test(e.texte)) fautes.push(`${r.cle} / ${e.nom} : la règle seule n’y trouve rien (exception morte)`);
        if (juger(r, e.texte)) fautes.push(`${r.cle} / ${e.nom} : refusée malgré l’exception`);
      }
      if (!e.voisin || !juger(r, e.voisin)) fautes.push(`${r.cle} / ${e.nom} : son voisin n’est pas refusé`);
      if (e.imprime !== undefined && e.imprime !== e.texte) {
        fautes.push(`${r.cle} / ${e.nom} : le texte imprimé a changé sans sa copie ici (ou l’inverse)`);
      }
    }
  }
  return fautes;
}
