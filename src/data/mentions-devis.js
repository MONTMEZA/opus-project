/**
 * LES TEXTES DE DROIT QUE LE DEVIS IMPRIME — étape 2c-2 (cahier §5.1,
 * annexe A.1). Ce fichier N'IMPORTE RIEN : `node` le fait tourner, et le
 * paquet de l'application n'y trouve que ce qui s'imprime.
 *
 * CE QU'IL CONTIENT, ET RIEN D'AUTRE
 * ----------------------------------
 *   - `REPRODUITS` : les trois textes OFFICIELS reproduits mot pour mot (le
 *     formulaire de rétractation, l'information sur la rétractation, les
 *     pièces remplacées) et les deux modèles de certification du taux réduit
 *     de l'administration (BOFiP), un paragraphe par chaîne, DÉJÀ mis à la
 *     typographie d'Opus par `commeImprime` et complétés par leurs `PAIRES` ;
 *   - `PAIRES` : pour chaque texte reproduit, la source, les paragraphes
 *     retenus et les substitutions, écrites sous leur forme NORMALISÉE, chacune
 *     avec son genre ;
 *   - `OPUS` : les rédactions d'Opus (aucune ne se présente comme un texte
 *     officiel) ;
 *   - `MARQUEURS_DROIT` : ce que la page écrit à la place d'une mention qui
 *     manque, avec la clé du point de « Pour le remettre » qu'il montre ;
 *   - `TYPES_INSTALLATION_IMPRIMES` : le type d'un lieu de dépôt, tel que le
 *     devis l'imprime ;
 *   - `MENTION_FRANCHISE`, écrite une fois.
 *
 * Ce qui NE s'imprime PAS vit hors de `src/`, dans `scripts/donnees/` : les
 * sources avec leur texte et leur SHA-256 (`mentions-sources.json`), la liste
 * des mentions obligatoires avec leurs citations (`mentions-obligatoires.mjs`),
 * la grille « qui » (`grille-2c-2.json`), les mots interdits
 * (`mots-interdits.mjs`). `verifier-mentions` compare chaque texte reproduit
 * à sa source (`commeImprime(source)` puis ses paires, et rien d'autre), et
 * chaque rédaction d'Opus à une copie écrite en toutes lettres.
 *
 * LA TYPOGRAPHIE (D7) : dans un texte REPRODUIT, seuls l'apostrophe et les
 * guillemets changent ; AUCUNE ESPACE n'est touchée (les trois annexes de
 * LEGI ont des espaces ordinaires avant « : ; ? ! », le BOFiP une espace
 * insécable avant « % » dans le modèle du § 10, une espace ORDINAIRE dans
 * celui du § 20 — mesuré, et gardé tel quel). Ce qu'écrit Opus met une
 * espace ordinaire avant « : ; ? ! » et dans « », comme la page de 2c-1 ; une
 * insécable entre un nombre et « % », comme `tauxLisible`.
 *
 * LES DONNÉES : `{nom}` et ses sœurs sont des PLACES que la composition
 * remplit (`{assuranceDecennale}` aussi, depuis `DECENNALE.nom` : voir
 * `OPUS.decennale`) ; une donnée absente y est remplacée par
 * `MARQUEURS_DROIT.voirEnTete`
 * (D9). Aucun texte de ce fichier n'écrit « artisan », « vérifié »,
 * « agréé », « signé électroniquement », ni « TVA 0 % ». « Joindre » et
 * « annexer » ne s'écrivent qu'à l'infinitif, « à joindre », « à annexer » :
 * rien ne part avec le devis avant 2c-4 (DR8).
 *
 * Aucune séquence d'échappement : l'espace insécable par `String.fromCharCode`.
 * Tout est gelé.
 */

const NBSP = String.fromCharCode(0xa0);

/** La date de lecture des sources (`scripts/donnees/mentions-sources.json`). */
export const VERSION_MENTIONS = '2026-11-29';

/**
 * LA NORMALISATION D7, écrite UNE fois : l'apostrophe droite devient « ’ » ;
 * les guillemets droits, deux par deux sur une même ligne, deviennent « et »
 * EN GARDANT les espaces de la source ; « “ » et « ” » deviennent « et ». Rien
 * d'autre : ni une espace, ni une lettre (« A l’attention » reste sans accent,
 * comme le texte). Une ligne au nombre IMPAIR de guillemets droits lève : on
 * ne devine pas lequel ouvre.
 */
export function commeImprime(source) {
  return String(source).split('\n').map((ligne) => {
    const n = (ligne.match(/"/g) || []).length;
    if (n % 2 !== 0) throw new Error(`commeImprime : des guillemets droits sans leur pair dans « ${ligne} »`);
    let k = 0;
    return ligne
      .replace(/"/g, () => {
        k += 1;
        return k % 2 === 1 ? '«' : '»';
      })
      .replace(/'/g, '’')
      .replace(/“/g, '«')
      .replace(/”/g, '»');
  }).join('\n');
}

/**
 * LES PAIRES : comment chaque texte reproduit se refait depuis sa source
 * (`scripts/donnees/mentions-sources.json`). On prend les paragraphes
 * `lignes` (début compris, fin exclue), on les passe par `commeImprime`, PUIS
 * on applique les paires dans l'ordre : `de` doit paraître UNE fois et
 * devient `vers` ; `vers: null` retire le paragraphe qui vaut `de`.
 *
 * Trois genres, et seulement trois (DR22) :
 *   - `donnee` : une coordonnée de l'entreprise, que l'instruction ordonne
 *     d'insérer ;
 *   - `passage_officiel` : un passage du MÊME texte que l'instruction ordonne
 *     d'insérer ;
 *   - `retrait` : ce que l'instruction ne fait insérer que dans un cas qui
 *     n'est pas celui d'un devis de travaux (le (3), le (4), le (5)), ou les
 *     guillemets qui ENTOURENT un modèle du BOFiP.
 * Toute autre substitution ferait du texte une rédaction d'Opus, rangée dans
 * `OPUS`.
 */
export const PAIRES = Object.freeze({
  avisType: Object.freeze({
    source: 'conso_annexe_R221_3',
    lignes: Object.freeze([0, 10]),
    paires: Object.freeze([
      Object.freeze({
        de: 'jour (1).', vers: 'jour de la conclusion du contrat.', genre: 'passage_officiel',
        origine: 'l’instruction (1), passage a) — un contrat de service — sans ses guillemets ; PROVISOIRE jusqu’à la question n° 2 du juriste (D5)',
      }),
      Object.freeze({
        de: 'notifier (2) votre', vers: 'notifier ({nom}, {adresse}, {codePostal} {commune}, tél. {telephone}, {email}) votre',
        genre: 'donnee', origine: 'l’instruction (2) : le nom, l’adresse géographique, le numéro de téléphone et l’adresse électronique',
      }),
      Object.freeze({
        de: 'obligatoire (3).', vers: 'obligatoire.', genre: 'retrait',
        origine: 'l’instruction (3) ne vaut que pour une rétractation en ligne, qu’Opus ne propose pas',
      }),
      Object.freeze({
        de: 'pour vous (4).', vers: 'pour vous.', genre: 'retrait', origine: 'l’instruction (4) ne vaut que pour une vente',
      }),
      Object.freeze({
        de: '(5)', vers: null, genre: 'retrait',
        origine: 'l’instruction (5) ne vaut que si le consommateur a reçu des biens (au juriste, avec la question n° 2)',
      }),
      Object.freeze({
        de: '(6)',
        vers: 'Si vous avez demandé de commencer la prestation de services pendant le délai de rétractation, vous devrez nous '
          + 'payer un montant proportionnel à ce qui vous a été fourni jusqu’au moment où vous nous avez informé de votre '
          + 'rétractation du présent contrat, par rapport à l’ensemble des prestations prévues par le contrat.',
        genre: 'passage_officiel',
        origine: 'l’instruction (6), sans ses guillemets, la mention inutile supprimée comme elle le demande '
          + '(« ou la fourniture d’eau/de gaz/d’électricité/de chauffage urbain [supprimer les mentions inutiles] »)',
      }),
    ]),
  }),
  formulaire: Object.freeze({
    source: 'conso_annexe_R221_1',
    lignes: Object.freeze([0, 10]),
    paires: Object.freeze([
      Object.freeze({
        de: '[le professionnel insère ici son nom, son adresse géographique et son adresse électronique]',
        vers: '{nom}, {adresse}, {codePostal} {commune}, {email}', genre: 'donnee',
        origine: 'le crochet lui-même : le nom, l’adresse géographique et l’adresse électronique',
      }),
    ]),
  }),
  piecesRemplacees: Object.freeze({
    source: 'arrete_2017_annexe2',
    lignes: Object.freeze([0, 3]),
    paires: Object.freeze([]),
  }),
  certification10: Object.freeze({
    source: 'bofip_lettre_000280',
    lignes: Object.freeze([5, 6]),
    paires: Object.freeze([
      Object.freeze({ de: `«${NBSP}`, vers: '', genre: 'retrait', origine: 'les guillemets qui entourent le modèle dans le BOFiP' }),
      Object.freeze({ de: `${NBSP}»`, vers: '', genre: 'retrait', origine: 'les guillemets qui entourent le modèle dans le BOFiP' }),
    ]),
  }),
  certification55: Object.freeze({
    source: 'bofip_lettre_000280',
    lignes: Object.freeze([8, 9]),
    paires: Object.freeze([
      Object.freeze({ de: `«${NBSP}`, vers: '', genre: 'retrait', origine: 'les guillemets qui entourent le modèle dans le BOFiP' }),
      Object.freeze({ de: `${NBSP}»`, vers: '', genre: 'retrait', origine: 'les guillemets qui entourent le modèle dans le BOFiP' }),
    ]),
  }),
});

/**
 * LES TEXTES REPRODUITS, un paragraphe par chaîne, déjà normalisés et
 * complétés (`commeImprime`, puis `PAIRES`). Ce sont les MOTS du texte : où
 * s'arrête un titre, ce qui devient une zone pour écrire ou une case, la
 * composition le décide (cahier §3.1, §3.4, §3.5, §3.7). Les modèles du BOFiP
 * sont des « illustrations » de l'administration (BOI-LETTRE-000280, § 1) :
 * jamais présentés comme LE texte officiel.
 */
export const REPRODUITS = Object.freeze({
  avisType: Object.freeze([
    'INFORMATIONS CONCERNANT L’EXERCICE DU DROIT DE RÉTRACTATION',
    'Droit de rétractation',
    'Vous avez le droit de vous rétracter du présent contrat sans donner de motif dans un délai de quatorze jours.',
    'Le délai de rétractation expire quatorze jours après le jour de la conclusion du contrat.',
    'Pour exercer le droit de rétractation, vous devez nous notifier ({nom}, {adresse}, {codePostal} {commune}, '
      + 'tél. {telephone}, {email}) votre décision de rétractation du présent contrat au moyen d’une déclaration dénuée '
      + 'd’ambiguïté (par exemple, lettre envoyée par la poste ou courrier électronique). Vous pouvez utiliser le '
      + 'modèle de formulaire de rétractation mais ce n’est pas obligatoire.',
    'Pour que le délai de rétractation soit respecté, il suffit que vous transmettiez votre communication relative '
      + 'à l’exercice du droit de rétractation avant l’expiration du délai de rétractation.',
    'Effets de rétractation',
    'En cas de rétractation de votre part du présent contrat, nous vous rembourserons tous les paiements reçus de '
      + 'vous, y compris les frais de livraison (à l’exception des frais supplémentaires découlant du fait que vous '
      + 'avez choisi, le cas échéant, un mode de livraison autre que le mode moins coûteux de livraison standard '
      + 'proposé par nous) sans retard excessif et, en tout état de cause, au plus tard quatorze jours à compter du '
      + 'jour où nous sommes informés de votre décision de rétractation du présent contrat. Nous procéderons au '
      + 'remboursement en utilisant le même moyen de paiement que celui que vous aurez utilisé pour la transaction '
      + 'initiale, sauf si vous convenez expressément d’un moyen différent ; en tout état de cause, ce remboursement '
      + 'n’occasionnera pas de frais pour vous.',
    'Si vous avez demandé de commencer la prestation de services pendant le délai de rétractation, vous devrez nous '
      + 'payer un montant proportionnel à ce qui vous a été fourni jusqu’au moment où vous nous avez informé de votre '
      + 'rétractation du présent contrat, par rapport à l’ensemble des prestations prévues par le contrat.',
  ]),
  formulaire: Object.freeze([
    'MODÈLE DE FORMULAIRE DE RÉTRACTATION',
    '(Veuillez compléter et renvoyer le présent formulaire uniquement si vous souhaitez vous rétracter du contrat.)',
    'A l’attention de {nom}, {adresse}, {codePostal} {commune}, {email} :',
    'Je/nous (*) vous notifie/notifions (*) par la présente ma/notre (*) rétractation du contrat portant sur la '
      + 'vente du bien (*)/pour la prestation de services (*) ci-dessous :',
    'Commandé le (*)/reçu le (*) :',
    'Nom du (des) consommateur(s) :',
    'Adresse du (des) consommateur(s) :',
    'Signature du (des) consommateur(s) (uniquement en cas de notification du présent formulaire sur papier) :',
    'Date :',
    '(*) Rayez la mention inutile.',
  ]),
  piecesRemplacees: Object.freeze([
    'Souhaitez-vous conserver les pièces, éléments ou appareils remplacés ?',
    'OUI □ NON □',
    'Signature du consommateur précédée de la mention manuscrite « Lu et approuvé ».',
  ]),
  certification10: Object.freeze([
    'Je soussigné(e)............................ certifie, que les travaux réalisés concernent des locaux à usage '
      + 'd’habitation achevés depuis plus de deux ans et qu’ils n’auront pas pour effet, sur une période de deux ans au '
      + 'plus, de concourir à la production d’un immeuble neuf au sens du 2° du 2 du I de l’article 257 du CGI, ni '
      + `d’entraîner une augmentation de la surface de plancher des locaux existants supérieure à 10${NBSP}%.`,
  ]),
  certification55: Object.freeze([
    'Je soussigné(e)........................... (Nom, prénoms) certifie, en qualité de preneur de la prestation, '
      + 'que les travaux réalisés concernent des locaux à usage d’habitation achevés depuis plus de deux ans, qu’ils '
      + 'n’auront pas pour effet, sur une période de deux ans au plus, de concourir à la production d’un immeuble neuf '
      + 'au sens du 2° du 2 du I de l’article 257 du CGI, ni d’entraîner une augmentation de la surface de plancher des '
      + 'locaux existants supérieure à 10 % et qu’ils ont la nature de travaux de rénovation énergétique.',
  ]),
});

/**
 * LES RÉDACTIONS D'OPUS (annexe A.1, avec les réponses du propriétaire du
 * 29/11 : Q1 = A, Q3 = A, Q4 = A, Q5 = A, Q6 = « Bon pour accord sur le devis
 * n° … d’un montant de … € TTC » ; Q2 = C, donc AUCUN texte du bâtiment neuf
 * parmi ces rédactions — seul le marqueur du rang 10 a une variante pour lui,
 * `MARQUEURS_DROIT.acompteSignatureNeuf`, plus bas). `{…}` : une place que la
 * composition remplit.
 */
export const OPUS = Object.freeze({
  /* L'information sur la rétractation (§3.1) : son titre et ses intertitres
     sont ceux du texte reproduit (`REPRODUITS.avisType`). Quand le devis est
     TOUT urgent, le bloc ne porte que la phrase de l'urgence, sous ce titre
     (Oswald) — et le formulaire suit (DR4). */
  titreUrgenceSeule: 'Droit de rétractation',
  /* La réparation urgente (§3.2, A.1.2 ; DR3) : la RÈGLE, avec les mots de la
     loi, sans faire constater les faits au client. 392 caractères. */
  urgence: 'Le droit de rétractation ne peut être exercé pour les travaux d’entretien ou de réparation à réaliser en '
    + 'urgence au domicile du consommateur et expressément sollicités par lui, dans la limite des pièces de rechange et '
    + 'travaux strictement nécessaires pour répondre à l’urgence (code de la consommation, art. L. 221-28, 8°). Les '
    + 'lignes marquées « réparation urgente » sont proposées à ce titre.',
  /* Le devis mixte (A.1.3 ; D6) : dans l'enveloppe de la phrase de l'urgence
     et du premier paragraphe de l'avis. 99 caractères. */
  mixte: 'Les informations ci-dessous valent pour les travaux qui ne sont pas marqués « réparation urgente ».',
  /* La demande de commencer (§3.3, A.1.4) : la case « □ » est un élément à
     part, jamais pré-coché. 214 caractères sans la case. */
  demandeTitre: 'Demande de commencer les travaux avant la fin du délai de rétractation',
  demande: 'Je demande que l’exécution des travaux commence avant la fin du délai de rétractation. Je reconnais '
    + 'qu’après que le professionnel aura entièrement exécuté le contrat, je ne disposerai plus du droit de rétractation.',
  /* Les pièces remplacées (§3.5, A.1.6 ; Q4 = A) : le titre est d'Opus, le
     texte reproduit (`REPRODUITS.piecesRemplacees`). */
  piecesTitre: 'Pièces, éléments ou appareils remplacés',
  /* La certification du taux réduit (§3.7, A.1.7) : un préfixe par taux, puis
     le modèle de l'administration ; le préfixe du photovoltaïque quand le
     devis le coche (DR13, 90 caractères). */
  certificationTitre: 'Certification du client pour le taux réduit de TVA',
  certificationPrefixe10: `Pour les travaux au taux de 10${NBSP}% :`,
  certificationPrefixe55: `Pour les travaux au taux de 5,5${NBSP}% :`,
  certificationPrefixe55Photovoltaique: `Pour les travaux au taux de 5,5${NBSP}%, autres que l’installation de panneaux `
    + 'photovoltaïques :',
  certificationDate: 'Date :',
  certificationSignature: 'Signature du client :',
  /* La retenue de garantie (§3.8, A.1.8) : elle REMPLACE la ligne
     « Retenue de garantie : x % » de 2c-1. « Du montant de chaque acompte » :
     PROVISOIRE (DR14, question n° 8 du juriste). Jamais « un an » sans
     « opposition ». 1 035 caractères pour 5 %. */
  retenue: 'Retenue de garantie : {taux} du montant de chaque acompte (loi n° 71-584 du 16 juillet 1971). Elle garantit '
    + 'l’exécution des travaux, pour satisfaire, le cas échéant, aux réserves faites à la réception par le maître de '
    + 'l’ouvrage. Le maître de l’ouvrage consigne une somme égale à la retenue entre les mains d’un consignataire accepté '
    + 'par les deux parties ou, à défaut, désigné par le président du tribunal judiciaire ou du tribunal de commerce. La '
    + 'retenue n’est pas pratiquée si l’entrepreneur fournit, pour un montant égal, une caution personnelle et solidaire '
    + 'd’une banque, d’un établissement financier habilité ou d’une société de caution mutuelle. À l’expiration d’un délai '
    + 'd’un an à compter de la réception des travaux, faite avec ou sans réserve, la caution est libérée ou les sommes '
    + 'consignées sont versées à l’entrepreneur, même en l’absence de mainlevée, si le maître de l’ouvrage n’a pas '
    + 'notifié à la caution ou au consignataire, par lettre recommandée, son opposition motivée par l’inexécution des '
    + 'obligations de l’entrepreneur.',
  /* Les déchets (§3.9, A.1.9 ; Q5 = A) : une enveloppe par rubrique et par
     lieu. `{montant}` porte déjà « HT » au régime réel (`libelleDuCout`). */
  dechetsTitre: 'Déchets du chantier',
  dechetsQuantite: 'Estimation de la quantité totale de déchets : {quantite} {unite}.',
  dechetsUnites: Object.freeze({
    m3: Object.freeze({ singulier: 'm³', pluriel: 'm³' }),
    t: Object.freeze({ singulier: 'tonne', pluriel: 'tonnes' }),
  }),
  dechetsCollecte: 'Collecte séparée prévue pour : {flux}.',
  dechetsAucuneCollecte: 'Aucune collecte séparée n’est prévue.',
  dechetsSurPlace: 'Sur le chantier : {surPlace}.',
  dechetsPoints: 'Points de collecte prévus :',
  dechetsLieu: '{raisonSociale}, {adresse}, {codePostal} {commune} — {type}',
  dechetsAucunDepot: 'Aucun dépôt : rien ne quittera le chantier.',
  dechetsCout: 'Estimation des coûts de gestion et d’enlèvement de ces déchets : {montant} (compris dans les prix du devis).',
  /* Ce que le marqueur `devis_dechets_rubriques` nomme à la place de
     `{rubriques}` (A.1.16) : les rubriques du décret qui manquent, dans
     l'ordre de la carte (`RUBRIQUES_DES_DECHETS`), jointes par « , » et
     « et ». Le marqueur s'adresse à l'entreprise, comme les autres
     « [à compléter : …] ». (Ajouté à la composition, temps 2.) */
  dechetsRubriques: Object.freeze({
    quantite: 'l’estimation de la quantité',
    tri: 'le tri',
    lieu: 'les points de collecte',
    cout: 'l’estimation des coûts',
  }),
  /* Le label RGE et les sous-traitants (§3.10, A.1.10, A.1.11 ; Q3 = A) : des
     FAITS déclarés, regroupés par signe et par sous-traitant ; « détient »,
     le mot de la loi ; « à annexer », jamais « joint » ni « annexé » (DR8). */
  energieTitre: 'Travaux d’économies d’énergie ou d’énergie renouvelable',
  energieSigne: '{travaux} : l’entreprise détient le label ou signe de qualité « {intitule} »{delivre}, valable jusqu’au '
    + '{fin} ; son justificatif est à annexer à ce devis.',
  energieDelivrePar: ' (délivré par {organisme})',
  energieDelivreParNumero: ' (délivré par {organisme}, n° {reference})',
  energieNonDetenu: '{travaux} : l’entreprise ne détient pas de label ou de signe de qualité pour ces catégories de travaux.',
  energieSansSousTraitant: 'L’entreprise ne recourt à aucun sous-traitant pour ces travaux.',
  energieSousTraitants: 'Sous-traitants qui contribueront à l’exécution du contrat :',
  energieSousTraitant: '{raisonSociale}, SIRET {siret} : {etat}.',
  energieSousTraitantDetient: 'détient un label ou signe de qualité pour {travaux}, valable jusqu’au {fin}, son '
    + 'justificatif à annexer à ce devis',
  energieSousTraitantNeDetientPas: 'ne détient pas de label ou de signe de qualité pour {travaux}',
  energieSousTraitantSeparateur: ' ; ',
  /* Ce que le marqueur des mentions de l'énergie nomme à la place de
     `{manque}` (A.1.16) : les rubriques du rang 14 qui manquent
     (`rubriquesDeLEnergie`), jointes par « et ». (Ajouté à la composition,
     temps 2.) */
  energieManque: Object.freeze({
    label: 'le label des travaux cochés',
    sousTraitance: 'la réponse sur les sous-traitants',
  }),
  /* La phrase des aides (A.1.11 ; Q3 = A), une fois, dès qu'un « ne détient
     pas » est imprimé. PROVISOIRE (J-V11). 258 caractères. */
  energieAides: 'Lorsque l’octroi d’une aide financière est subordonné à la détention d’un label ou d’un signe de qualité '
    + 'pour une catégorie de travaux, cette aide ne peut pas être obtenue pour les travaux de cette catégorie réalisés '
    + 'par une entreprise qui ne le détient pas.',
  /* Le paiement (§3.6, A.1.13 ; Q1 = A) : la phrase des sept jours, sur
     CHAQUE devis où elle vaut, acompte ou non, SANS citer la loi (DR2) ;
     « ne sera reçu », le mot de la loi (166 caractères). La nature choisie
     dit le sujet de la phrase de l'acompte ; sans nature, « la somme
     demandée d’avance ». */
  septJours: 'Aucun paiement ni aucune contrepartie, sous quelque forme que ce soit, ne sera reçu avant l’expiration d’un '
    + 'délai de sept jours à compter de la conclusion du contrat.',
  payableALaSignature: Object.freeze({
    acompte: 'L’acompte est payable à la signature du devis.',
    arrhes: 'Les arrhes sont payables à la signature du devis.',
    sansNature: 'La somme demandée d’avance est payable à la signature du devis.',
  }),
  payableAuHuitiemeJour: Object.freeze({
    acompte: 'L’acompte est payable au plus tôt le huitième jour suivant la conclusion du contrat.',
    arrhes: 'Les arrhes sont payables au plus tôt le huitième jour suivant la conclusion du contrat.',
    sansNature: 'La somme demandée d’avance est payable au plus tôt le huitième jour suivant la conclusion du contrat.',
  }),
  /* L'attestation décennale (§3.11, A.1.14 ; DR8) : « à joindre », jamais
     « jointe » avant 2c-4. 73 caractères une fois composée. Le nom de
     l'assurance est une PLACE, `{assuranceDecennale}`, que la composition
     remplit depuis la seule porte des noms de pièces (`DECENNALE.nom`, par
     `NATURES_ASSURANCE`, comme 2c-1) : `verifier-pieces` refuse « assurance
     décennale » écrit à la main dans `src/`, et ce fichier n'importe rien. */
  decennale: 'Attestation d’{assuranceDecennale} de l’entreprise : à joindre à ce devis.',
  /* Les signatures (§3.13, A.1.12 ; Q6) : deux colonnes ; au-dessus de la
     signature du client, la phrase de Q6, où `{numero}` est le numéro tel que
     l'en-tête l'imprime (« DEV-2026-···· » en 2c-2) et `{montant}` le total
     LU, suivi de « TTC » au régime réel (en franchise, « Total » seul, comme
     dans les totaux) ; dessous, le nombre des originaux, écrit à la main. */
  signaturesTitre: 'Signatures',
  signaturesEntreprise: 'Pour l’entreprise',
  signaturesClient: 'Le client',
  signaturesBonPourAccord: 'Bon pour accord sur le devis n° {numero} d’un montant de {montant}',
  signaturesDate: 'Date :',
  signaturesSignature: 'Signature :',
  signaturesPied: 'Fait en ……… exemplaires originaux.',
});

/**
 * LES MARQUEURS NOUVEAUX (annexe A.1.16), chacun avec la clé du point de
 * « Pour le remettre » qu'il montre ; `cle: null` pour la coordonnée absente
 * de l'avis et du formulaire (le point est compté une fois, dans l'en-tête,
 * D9). Le marqueur du rang 10 ne contient plus « à la signature » (CT5).
 * Le bâtiment neuf n'a aucun BLOC ni aucun marqueur À LUI (Q2 = C) : la page
 * ne dit rien du code de la construction, un avis de l'écran le fait. Une
 * seule VARIANTE pour lui : le marqueur du rang 10 (`acompteSignatureNeuf`,
 * décision du propriétaire du 30/11, « Oui, ce texte »). Sur un devis « Oui »
 * au neuf, « pas avant sept jours pour ce client » serait faux ou incomplet
 * — ces chantiers sortent des règles des contrats hors établissement
 * (L. 221-2), et pour la construction d'un logement le code de la
 * construction peut demander dix jours (CCH L. 271-1 et L. 271-2) : le
 * marqueur renvoie à « Conditions », qui dit la vraie raison. Même clé,
 * `devis_acompte_signature` : c'est le même point de la liste. Ni l'un ni
 * l'autre ne dit « à la signature » (CT5).
 */
export const MARQUEURS_DROIT = Object.freeze({
  acompteSignature: Object.freeze({
    texte: '[à compléter : quand se paie la somme demandée d’avance — pas avant sept jours pour ce client]',
    cle: 'devis_acompte_signature',
  }),
  acompteSignatureNeuf: Object.freeze({
    texte: '[à compléter : quand se paie la somme demandée d’avance — voyez « Conditions »]',
    cle: 'devis_acompte_signature',
  }),
  decennale: Object.freeze({
    texte: '[à compléter : l’attestation de votre {assuranceDecennale}, ou « Non » dans « Le chantier »]',
    cle: 'devis_decennale',
  }),
  attestationDate: Object.freeze({
    texte: '[à compléter : la date de fin de votre attestation décennale]', cle: 'devis_attestation_date',
  }),
  attestation: Object.freeze({ texte: '[à compléter : l’attestation de votre {assuranceDecennale}]', cle: 'devis_attestation' }),
  dechets: Object.freeze({
    texte: '[à compléter : ce que deviendront les déchets du chantier, ou « Non » si ce ne sont ni des travaux sur un '
      + 'bâtiment ni du jardinage]',
    cle: 'devis_dechets',
  }),
  dechetsRubriques: Object.freeze({ texte: '[à compléter : {rubriques} des déchets du chantier]', cle: 'devis_dechets_rubriques' }),
  energie: Object.freeze({
    texte: '[à compléter : les travaux d’économies d’énergie de ce devis, ou « Aucun de ces travaux »]', cle: 'devis_energie',
  }),
  energieMentions: Object.freeze({
    texte: '[à compléter : {manque} — label RGE et sous-traitance]', cle: 'devis_energie_mentions',
  }),
  energieMentionsPrudence: Object.freeze({
    texte: '[à compléter : {manque} — label RGE et sous-traitance]', cle: 'devis_energie_mentions_prudence',
  }),
  tauxReduitNeuf: Object.freeze({
    texte: '[à compléter : un taux réduit sur un bâtiment neuf — voyez « Le chantier »]', cle: 'devis_taux_reduit_neuf',
  }),
  voirEnTete: Object.freeze({ texte: '[à compléter : voir l’en-tête]', cle: null }),
});

/**
 * LE TYPE D'UN LIEU DE DÉPÔT, TEL QUE LE DEVIS L'IMPRIME (§3.9) : les douze
 * clés de `emetteur_lieu_type_check`, dans l'ordre de `TYPES_INSTALLATION`
 * (`src/lib/emetteur.js`, que ce fichier n'importe pas — `verifier-mentions`
 * compare les deux listes). Les libellés de l'écran, sauf « Dépôt de votre
 * entreprise », qui devient « Dépôt de l’entreprise » (la page parle au
 * client) ; pour `autre`, `libelle: null` : c'est le libellé que
 * l'entreprise a PRÉCISÉ qui s'imprime.
 */
export const TYPES_INSTALLATION_IMPRIMES = Object.freeze([
  Object.freeze({ cle: 'decheterie_publique', libelle: 'Déchèterie publique' }),
  Object.freeze({ cle: 'decheterie_pro', libelle: 'Déchèterie professionnelle' }),
  Object.freeze({ cle: 'negoce', libelle: 'Point de reprise d’un distributeur de matériaux' }),
  Object.freeze({ cle: 'tri', libelle: 'Installation de tri, de transit ou de regroupement' }),
  Object.freeze({ cle: 'valorisation', libelle: 'Installation de valorisation (recyclage)' }),
  Object.freeze({ cle: 'stockage_inertes', libelle: 'Installation de stockage de déchets inertes' }),
  Object.freeze({ cle: 'stockage_non_dangereux', libelle: 'Installation de stockage de déchets non dangereux' }),
  Object.freeze({ cle: 'stockage_dangereux', libelle: 'Installation de stockage de déchets dangereux' }),
  Object.freeze({ cle: 'vegetaux', libelle: 'Plateforme de compostage ou de broyage de végétaux' }),
  Object.freeze({ cle: 'collecteur', libelle: 'Collecteur (benne posée sur le chantier)' }),
  Object.freeze({ cle: 'depot_entreprise', libelle: 'Dépôt de l’entreprise' }),
  Object.freeze({ cle: 'autre', libelle: null }),
]);

/** La mention de franchise (CGI, art. 293 E, II), les mots sans les
 *  guillemets de LEGI. `devis.js` et `emetteur.js` l'importeront au lieu de
 *  la réécrire (D16). */
export const MENTION_FRANCHISE = 'TVA non applicable, article 293 B du CGI';
