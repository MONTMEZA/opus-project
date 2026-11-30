/**
 * LES MENTIONS QU'UN DEVIS DOIT PORTER — `MENTIONS_OBLIGATOIRES`, étape 2c-2
 * (cahier §5.3, annexe B ; PLAN-DEVIS §3.10 (a)).
 *
 * POURQUOI CE FICHIER, ET POURQUOI ICI
 * ------------------------------------
 * La liste est écrite depuis le DOSSIER JURIDIQUE (les textes tirés de LEGI
 * et du BOFiP, `scripts/donnees/mentions-sources.json`), jamais depuis la
 * page : une liste écrite de la même main que la composition laisserait
 * VERTE une mention absente des deux (PLAN §3.10). Elle ne s'imprime pas et
 * n'entre pas dans le paquet de l'application (EC17) : elle vit hors de
 * `src/`, et sert au contrôle `verifier-mentions`, qui :
 *   - compare son NOMBRE d'entrées à un nombre écrit EN DUR dans le contrôle
 *     (retirer une entrée doit faire rougir : sinon la liste se vide et tout
 *     reste vert) ;
 *   - vérifie que chaque `citation` est une sous-chaîne EXACTE du texte de sa
 *     source (une apostrophe droite comprise : c'est le texte de LEGI) ;
 *   - juge chaque `nature` contre la grille (`grille-2c-2.json`) ;
 *   - et, sur un plan de cas, cherche chaque `temoin` à sa clé `ou` du
 *     document composé, EXACTEMENT quand `qui` et `quand` le disent.
 *
 * AUCUN PROGRAMME NE PEUT SAVOIR SI CETTE LISTE EST COMPLÈTE : un contrôle
 * vérifie que chaque entrée est imprimée, pas qu'il n'en manque pas une. Seul
 * un juriste le peut, et le drapeau `MENTIONS_RELUES_*` de `src/data/legal.js`
 * est l'endroit où il le dira (cahier §5.5).
 *
 * LES CHAMPS D'UNE ENTRÉE (onze, tous présents)
 * --------------------------------------------
 *   cle       un nom, pour que le contrôle la nomme dans son refus ;
 *   source    { cle, texte, article, identifiant } — `cle` est celle d'une
 *             source de `mentions-sources.json`, celle d'où vient la citation ;
 *   citation  les mots du texte, VERBATIM — ou `null` pour une entrée de la
 *             liste fermée `SANS_CITATION` (une décision du propriétaire) ;
 *   cas       les listes qui la portent (une clé de source, ou une clé de
 *             `CAS_HORS_SOURCES`) : une mention présente dans trois listes est
 *             UNE entrée avec trois `cas`, jamais trois entrées ;
 *   qui       les réponses à « À quel titre ? » pour lesquelles elle est due
 *             (`C` `N` `H` `P` `V`, voir `REPONSES`) ;
 *   quand     un prédicat de la liste fermée `QUAND` ;
 *   ou        la clé du document où elle s'imprime, de la liste fermée `OU`,
 *             ou `aucun` (elle ne s'imprime pas : 2c-3 la posera, ou Opus ne
 *             sait pas encore l'écrire, ou le propriétaire a décidé) ;
 *   temoin    ce qui PROUVE la mention à sa clé `ou` : une liste de GROUPES,
 *             chacun une liste d'alternatives ; chaque groupe doit être trouvé
 *             (une de ses alternatives). Une alternative est un texte fixe, ou
 *             `{chemin}` (la valeur de ce chemin de l'instantané, telle
 *             qu'elle s'imprime ; pour un chemin de liste `a[].b`, la valeur
 *             d'un de ses éléments), ou un des jetons calculés de
 *             `JETONS_DU_TEMOIN`. Quand la donnée manque, un groupe est aussi
 *             tenu par le marqueur d'une clé de `bloque`, vu à `ou`
 *             (`marqueursVus`). `null` pour une entrée `ou: 'aucun'` ;
 *   faits     les chemins de l'instantané qu'elle lit — chacun dans
 *             `supabase/champs-instantane.json` (les chemins NOUVEAUX de 2c-2,
 *             cahier §3.16, y entrent au TEMPS 1 de la construction) ;
 *   bloque    les clés de « Pour le remettre » qui la gardent — chacune dans
 *             `MOTIFS_DEVIS` (`src/lib/devis.js`) ou `MOTIFS`
 *             (`src/lib/emetteur.js`) ;
 *   nature    UNE nature par réponse, `{ C, N, H, P, V }` : `loi`,
 *             `prudence`, `regle_opus` ou `aucun` — ÉGALE à la grille.
 *
 * LE COMPTE : 39 entrées — les 38 de l'annexe B du cahier, l'entrée 21
 * coupée en deux (21 et 21 bis, voir à leur place : la page imprime les
 * modalités dans les conditions et les réclamations dans les informations,
 * et une entrée n'a qu'une clé du document ; 30/11/2026). L'entrée 38
 * (`information_construction_neuve`) reste, NON IMPRIMÉE (`ou: 'aucun'`) :
 * le propriétaire a répondu C à la question Q2 le 29/11 (« Le remettre quand
 * même ») ; la garder dit que l'obligation est CONNUE et sciemment pas
 * imprimée, et c'est un avis à l'écran (« À vérifier ») qui la rappelle à
 * l'entreprise. Le compte ne se déplace que dans un commit qui dit pourquoi.
 *
 * CE QUI N'EST PAS UNE ENTRÉE, ET POURQUOI (annexe B, DÉDUIT) : R. 111-2 4°
 * (l'autorité d'autorisation), 7° (les conditions générales) et 8° (les
 * clauses de législation et de juridiction) ne s'appliquent qu'« s'il y a
 * lieu », et Opus n'en porte aucune colonne : c'est au juriste de dire s'il
 * faut les demander.
 *
 * Ce fichier n'importe rien. Aucune séquence d'échappement : les apostrophes
 * droites des citations (le texte de LEGI) sont dans des chaînes entre
 * guillemets doubles ; l'espace insécable par `String.fromCharCode`.
 */

const NBSP = String.fromCharCode(0xa0);

/** Les cinq réponses, la réponse VALABLE à « À quel titre ? » (`POUR_QUI`,
 *  `src/lib/devis.js`) ou vide. */
export const REPONSES = Object.freeze({
  C: 'consommateur',
  N: 'non_professionnel',
  H: 'professionnel_hors_activite',
  P: 'professionnel',
  V: null,
});

/** Les natures, celles de la grille. */
export const NATURES = Object.freeze(['loi', 'prudence', 'regle_opus', 'aucun']);

/** LA LISTE FERMÉE DES PRÉDICATS `quand` (cahier §5.3). `placeNeuf` du cahier
 *  n'existe plus (Q2 = C) : il est remplacé par `neuf`, le fait seul. */
export const QUAND = Object.freeze({
  toujours: 'sur tout devis',
  remise: 'à la remise du devis (2c-3) — rien dans l’aperçu',
  reel: 'l’entreprise est au régime réel de TVA',
  reelTaux10: 'au régime réel, une ligne poste ou option à 10 %, et pas « Oui » à la question TVA du chantier',
  reelTaux55: 'au régime réel, une ligne poste ou option à 5,5 %, et pas « Oui » à la question TVA du chantier',
  avis: 'droitsDuClient(…).avis : un client protégé, pas « Oui » au bâtiment neuf, pas toutes les lignes urgentes',
  formulaire: 'droitsDuClient(…).formulaire : un client protégé, pas « Oui » au bâtiment neuf (un devis tout urgent compris)',
  phraseUrgence: 'droitsDuClient(…).phraseUrgence : un client protégé, pas « Oui » au bâtiment neuf, une ligne urgente',
  septJours: 'droitsDuClient(…).septJours : comme `avis`',
  pieces: 'droitsDuClient(…).pieces : un client protégé (Q4 = A)',
  energie: 'droitsDuClient(…).energie : la règle du rang 14 (energieConcerne), des travaux cochés ou pas dits',
  retenue: 'une retenue de garantie est demandée',
  dechets: 'la réponse « bâtiment ou jardinage » n’est pas « Non »',
  decennale: 'la réponse décennale n’est pas « Non »',
  franchise: 'l’entreprise est en franchise de TVA',
  acompte: 'une somme est demandée d’avance',
  neuf: '« Oui » à « Pour les droits de votre client » (bâtiment neuf ou transformation importante)',
  garantieEcrite: 'l’entreprise a écrit une garantie commerciale ou un service après-vente',
  reglementee: 'un métier de l’entreprise est une profession réglementée',
});

/** LA LISTE FERMÉE DES CLÉS DU DOCUMENT où une mention s'imprime (`aucun` :
 *  elle ne s'imprime pas). `chantierNeuf` du cahier n'existe plus (Q2 = C). */
export const OU = Object.freeze([
  'enTete', 'emetteur', 'client', 'chantier', 'decompte', 'totaux', 'conditions', 'informations', 'dechets', 'energie',
  'retractation', 'piecesRemplacees', 'certification', 'executionAnticipee', 'signatures', 'formulaire', 'aucun',
]);

/** Les jetons calculés d'un témoin (une valeur que la composition IMPRIME et
 *  qu'aucun chemin de l'instantané ne porte tel quel). */
export const JETONS_DU_TEMOIN = Object.freeze({
  '{forme_imprimee}': 'la forme juridique telle que l’en-tête l’imprime (`formeCourte`), ou « EI » dans `emetteur.denomination_ei`',
  '{premiere_designation}': 'la désignation de la première ligne poste du devis, telle que le détail l’imprime',
  '{premiere_ligne_chiffree}': 'le détail (« quantité × prix ») de la première ligne poste du devis, tel que le détail l’imprime',
});

/** Les listes que porte une mention et qui ne sont pas une source à elles
 *  seules (les paragraphes de l'article 4 de l'arrêté du 24/01/2017 ; les
 *  décisions du propriétaire). Toute autre valeur de `cas` est la clé d'une
 *  source de `mentions-sources.json`. */
export const CAS_HORS_SOURCES = Object.freeze({
  arrete_2017_art4_I: 'arrêté du 24/01/2017, art. 4, I — le devis détaillé en établissement',
  arrete_2017_art4_II: 'arrêté du 24/01/2017, art. 4, II — le devis hors établissement',
  arrete_2017_art4_III: 'arrêté du 24/01/2017, art. 4, III — les pièces remplacées',
  decision_2026_11_03: 'décision du propriétaire du 03/11 : la nature de la somme demandée d’avance, à chaque devis, sans défaut',
  decision_2026_11_05: 'décision du propriétaire du 05/11 : le numéro de TVA intracommunautaire, une règle d’Opus',
  decision_2026_11_29_q2: 'décision du propriétaire du 29/11 (Q2 = C) : un devis « Oui » au bâtiment neuf se remet sans bloc ni place',
});

/** Les entrées SANS citation : une décision du propriétaire, pas un texte. */
export const SANS_CITATION = Object.freeze(['nature_acompte']);

/* Les sources, nommées une fois (la clé de `mentions-sources.json`). */
const S = Object.freeze({
  arrete4: { cle: 'arrete_2017_art4', texte: 'Arrêté du 24 janvier 2017', article: 'art. 4', identifiant: 'LEGIARTI000033959893' },
  L111_1: { cle: 'conso_L111_1', texte: 'Code de la consommation', article: 'L. 111-1', identifiant: 'LEGIARTI000044142438' },
  R111_1: { cle: 'conso_R111_1', texte: 'Code de la consommation', article: 'R. 111-1', identifiant: 'LEGIARTI000045987238' },
  R111_2: { cle: 'conso_R111_2', texte: 'Code de la consommation', article: 'R. 111-2', identifiant: 'LEGIARTI000046074299' },
  L214_1: { cle: 'conso_L214_1', texte: 'Code de la consommation', article: 'L. 214-1', identifiant: 'LEGIARTI000032226990' },
  L221_5: { cle: 'conso_L221_5', texte: 'Code de la consommation', article: 'L. 221-5', identifiant: 'LEGIARTI000053310511' },
  L221_9: { cle: 'conso_L221_9', texte: 'Code de la consommation', article: 'L. 221-9', identifiant: 'LEGIARTI000044563126' },
  L221_10: { cle: 'conso_L221_10', texte: 'Code de la consommation', article: 'L. 221-10', identifiant: 'LEGIARTI000032226864' },
  L221_25: { cle: 'conso_L221_25', texte: 'Code de la consommation', article: 'L. 221-25', identifiant: 'LEGIARTI000044563179' },
  L224_114: { cle: 'conso_L224_114', texte: 'Code de la consommation', article: 'L. 224-114', identifiant: 'LEGIARTI000051828342' },
  CGI_293_E: { cle: 'cgi_293_E', texte: 'Code général des impôts', article: '293 E, II', identifiant: 'LEGIARTI000048826675' },
  CGI_279_0_bis: { cle: 'cgi_279_0_bis', texte: 'Code général des impôts', article: '279-0 bis, 3', identifiant: 'LEGIARTI000051215062' },
  CGI_278_0_bis_A: { cle: 'cgi_278_0_bis_A', texte: 'Code général des impôts', article: '278-0 bis A, IV', identifiant: 'LEGIARTI000053545596' },
  civil1375: { cle: 'civil_1375', texte: 'Code civil', article: '1375', identifiant: 'LEGIARTI000032042416' },
  loi71: { cle: 'loi_71_584_art1', texte: 'Loi n° 71-584 du 16 juillet 1971', article: 'art. 1er', identifiant: 'LEGIARTI000039280616' },
  D541: { cle: 'env_D541_45_1', texte: 'Code de l’environnement', article: 'D. 541-45-1, I', identifiant: 'LEGIARTI000042879507' },
  L243_2: { cle: 'assur_L243_2', texte: 'Code des assurances', article: 'L. 243-2, al. 2', identifiant: 'LEGIARTI000031010272' },
  L271_1: { cle: 'cch_L271_1', texte: 'Code de la construction et de l’habitation', article: 'L. 271-1, avant-dernier al.', identifiant: 'LEGIARTI000037667917' },
});

/* Les natures, dans l'ordre C · N · H · P · V (annexe B). */
const N = (C, Nn, H, P, V) => Object.freeze({ C, N: Nn, H, P, V });
const L = 'loi';
const Pr = 'prudence';
const O = 'regle_opus';
const A = 'aucun';
const TOUS = Object.freeze(['C', 'N', 'H', 'P', 'V']);
const PROTEGES = Object.freeze(['C', 'N', 'H', 'V']);

function entree(e) {
  return Object.freeze({
    cle: e.cle,
    source: Object.freeze({ ...e.source }),
    citation: e.citation,
    cas: Object.freeze([...e.cas]),
    qui: Object.freeze([...e.qui]),
    quand: e.quand,
    ou: e.ou,
    temoin: e.temoin == null ? null : Object.freeze(e.temoin.map((g) => Object.freeze([...g]))),
    faits: Object.freeze([...e.faits]),
    bloque: Object.freeze([...e.bloque]),
    nature: e.nature,
  });
}

const IDENTITE_ETABLISSEMENT = ['entreprise.denomination', 'emetteur.denomination_ei', 'emetteur.etablissement_adresse',
  'emetteur.etablissement_code_postal', 'emetteur.etablissement_ville'];
const PROTECTION = ['devis.pour_qui_valable', 'devis.chantier_neuf_conso', 'lignes[].urgence', 'lignes[].type'];

export const MENTIONS_OBLIGATOIRES = Object.freeze([
  /* 1 — posée à la remise (2c-3 changera son `ou` en `enTete`). */
  entree({
    cle: 'date_redaction', source: S.arrete4, citation: 'la date de rédaction',
    cas: ['arrete_2017_art4_I', 'conso_L221_9'], qui: TOUS, quand: 'remise', ou: 'aucun', temoin: null,
    faits: [], bloque: [], nature: N(L, Pr, L, O, Pr),
  }),
  /* 2 */
  entree({
    cle: 'nom_adresse_entreprise', source: S.R111_1,
    citation: "Son nom ou sa dénomination sociale, l'adresse géographique de son établissement et, si elle est différente, celle du siège social",
    cas: ['conso_R111_1', 'commerce_R123_237', 'conso_L221_5', 'arrete_2017_art4_I'], qui: TOUS, quand: 'toujours', ou: 'emetteur',
    temoin: [['{entreprise.denomination}', '{emetteur.denomination_ei}']],
    faits: ['entreprise.denomination', 'entreprise.nom_commercial', 'entreprise.est_ei', 'entreprise.adresse', 'entreprise.code_postal',
      'entreprise.commune', 'entreprise.est_siege', 'emetteur.denomination_ei', 'emetteur.etablissement_adresse',
      'emetteur.etablissement_code_postal', 'emetteur.etablissement_ville', 'emetteur.siege_adresse', 'emetteur.siege_code_postal',
      'emetteur.siege_ville'],
    bloque: ['entreprise', 'identite', 'adresse_etablissement', 'conso_adresse_etablissement', 'adresse_siege', 'conso_adresse_siege'],
    nature: N(L, L, L, L, L),
  }),
  /* 3 — le capital d'une société est rangé ICI (R. 123-238 le demande avec la
     forme), et non avec l'immatriculation comme l'écrivait l'annexe B. */
  entree({
    cle: 'forme_juridique', source: S.R111_2, citation: "Le statut et la forme juridique de l'entreprise",
    cas: ['conso_R111_2', 'commerce_R123_238', 'commerce_R123_237'], qui: TOUS, quand: 'toujours', ou: 'emetteur',
    temoin: [['{forme_imprimee}']],
    faits: ['entreprise.forme_juridique', 'entreprise.est_ei', 'emetteur.denomination_ei', 'emetteur.capital_centimes',
      'emetteur.capital_variable'],
    bloque: ['identite', 'nom_ei', 'capital'], nature: N(L, L, L, L, L),
  }),
  /* 4 */
  entree({
    cle: 'immatriculation', source: S.R111_2,
    citation: "le numéro d'inscription au registre du commerce et des sociétés ou au Registre national des entreprises",
    cas: ['conso_R111_2', 'commerce_R123_237'], qui: TOUS, quand: 'toujours', ou: 'emetteur', temoin: [['RCS ', 'RNE']],
    faits: ['emetteur.registre', 'emetteur.greffe_ville', 'emetteur.en_liquidation', 'emetteur.locataire_gerant', 'entreprise.siren',
      'entreprise.siret'],
    bloque: ['registre'], nature: N(L, L, L, L, L),
  }),
  /* 5 — imprimée chez TOUS quand elle est écrite ; le MARQUEUR n'est posé
     que pour un client protégé (`mentionComptee`). */
  entree({
    cle: 'telephone_email', source: S.R111_1, citation: 'son numéro de téléphone et son adresse électronique',
    cas: ['conso_R111_1', 'conso_L221_5', 'conso_R111_2'], qui: PROTEGES, quand: 'toujours', ou: 'emetteur',
    temoin: [['Tél. '], ['E-mail : ']], faits: ['emetteur.telephone', 'emetteur.email', 'devis.pour_qui_valable'],
    bloque: ['conso_telephone', 'conso_email'], nature: N(L, Pr, L, A, Pr),
  }),
  /* 6 */
  entree({
    cle: 'numero_tva', source: S.R111_2,
    citation: "S'il est assujetti à la taxe sur la valeur ajoutée et identifié par un numéro individuel en application de l'article 286 ter du code général des impôts, son numéro individuel d'identification",
    cas: ['conso_R111_2', 'decision_2026_11_05'], qui: TOUS, quand: 'reel', ou: 'emetteur',
    temoin: [['N° de TVA intracommunautaire : ']],
    faits: ['preuve_tva.numero', 'preuve_tva.siren', 'preuve_tva.source', 'entreprise.tva', 'emetteur.regime_tva'],
    bloque: ['conso_tva_intra'], nature: N(O, O, O, O, O),
  }),
  /* 7 */
  entree({
    cle: 'regime_franchise', source: S.CGI_293_E, citation: 'TVA non applicable, article 293 B du CGI',
    cas: ['cgi_293_E'], qui: TOUS, quand: 'franchise', ou: 'emetteur', temoin: [['TVA non applicable, article 293 B du CGI']],
    faits: ['emetteur.regime_tva'], bloque: ['regime_tva'], nature: N(L, L, L, L, L),
  }),
  /* 8 */
  entree({
    cle: 'nom_client', source: S.arrete4, citation: 'le nom du client',
    cas: ['arrete_2017_art4_I'], qui: TOUS, quand: 'toujours', ou: 'client', temoin: [['{client.nom}']],
    faits: ['client.nom', 'devis.client_id'], bloque: ['devis_client', 'devis_pour_qui'], nature: N(L, Pr, Pr, O, Pr),
  }),
  /* 9 */
  entree({
    cle: 'lieu_execution', source: S.arrete4, citation: "le lieu d'exécution de l'opération",
    cas: ['arrete_2017_art4_I'], qui: TOUS, quand: 'toujours', ou: 'chantier', temoin: [['Lieu d’exécution : ']],
    faits: ['devis.lieu_adresse', 'devis.lieu_code_postal', 'devis.lieu_ville'], bloque: ['devis_lieu'], nature: N(L, Pr, Pr, O, Pr),
  }),
  /* 10 */
  entree({
    cle: 'nature_travaux', source: S.arrete4, citation: 'la nature exacte des réparations à effectuer',
    cas: ['arrete_2017_art4_I', 'conso_L221_5', 'conso_L111_1'], qui: TOUS, quand: 'toujours', ou: 'decompte',
    temoin: [['{premiere_designation}']], faits: ['lignes[].designation', 'lignes[].type'], bloque: ['devis_lignes'],
    nature: N(L, Pr, L, O, Pr),
  }),
  /* 11 */
  entree({
    cle: 'decompte_detaille', source: S.arrete4,
    citation: "le décompte détaillé, en quantité et en prix, de chaque prestation et produit nécessaire à l'opération prévue",
    cas: ['arrete_2017_art4_I', 'arrete_2017_art4_II'], qui: TOUS, quand: 'toujours', ou: 'decompte',
    temoin: [['{premiere_ligne_chiffree}']],
    faits: ['lignes[].designation', 'lignes[].type', 'lignes[].quantite_milliemes', 'lignes[].unite', 'lignes[].prix_unitaire_centimes',
      'lignes[].taux_tva_centiemes', 'lignes[].total_centimes', 'lignes[].offert'],
    bloque: ['devis_lignes', 'devis_taux_sans_tva'], nature: N(L, Pr, Pr, O, Pr),
  }),
  /* 12 — la page dit « Tarif de déplacement : … » (D25 de 2c-1). */
  entree({
    cle: 'frais_deplacement', source: S.arrete4, citation: 'le cas échéant, les frais de déplacement',
    cas: ['arrete_2017_art4_I', 'arrete_2017_art4_II', 'arrete_2017_art2'], qui: TOUS, quand: 'toujours', ou: 'conditions',
    temoin: [['Tarif de déplacement : ', 'Déplacement offert']],
    faits: ['tarifs.frais_deplacement_centimes', 'tarifs.frais_deplacement_texte'], bloque: ['frais_deplacement'],
    nature: N(L, Pr, Pr, O, Pr),
  }),
  /* 13 */
  entree({
    cle: 'somme_globale', source: S.arrete4, citation: 'la somme globale à payer hors taxes et toutes taxes comprises',
    cas: ['arrete_2017_art4_I', 'conso_L221_5', 'conso_L111_1'], qui: TOUS, quand: 'toujours', ou: 'totaux', temoin: [['Total']],
    faits: ['devis.total_ht_centimes', 'devis.total_tva_centimes', 'devis.total_ttc_centimes', 'devis.remise_ht_centimes',
      'devis.total_ttc_options_centimes', 'emetteur.regime_tva'],
    bloque: [], nature: N(L, Pr, L, O, Pr),
  }),
  /* 14 */
  entree({
    cle: 'taux_tva_par_taux', source: S.arrete4, citation: 'en précisant le taux de TVA',
    cas: ['arrete_2017_art4_I'], qui: TOUS, quand: 'reel', ou: 'totaux', temoin: [['TVA']],
    faits: ['devis.ventilation[].taux_tva_centiemes', 'devis.ventilation[].base_centimes', 'devis.ventilation[].tva_centimes',
      'emetteur.regime_tva'],
    bloque: [], nature: N(L, Pr, Pr, O, Pr),
  }),
  /* 15 */
  entree({
    cle: 'validite', source: S.arrete4, citation: "la durée de validité de l'offre",
    cas: ['arrete_2017_art4_I'], qui: TOUS, quand: 'toujours', ou: 'enTete', temoin: [['Validité de l’offre : ']],
    faits: ['devis.validite_jours'], bloque: ['devis_validite'], nature: N(L, Pr, Pr, O, Pr),
  }),
  /* 16 */
  entree({
    cle: 'payant_gratuit', source: S.arrete4, citation: "l'indication du caractère payant ou gratuit du devis",
    cas: ['arrete_2017_art4_I', 'arrete_2017_art2'], qui: TOUS, quand: 'toujours', ou: 'enTete',
    temoin: [['Devis gratuit', 'Devis payant : ']], faits: ['devis.cout_devis_centimes'], bloque: ['devis_cout'],
    nature: N(L, Pr, Pr, O, Pr),
  }),
  /* 17 */
  entree({
    cle: 'delai_execution', source: S.L111_1,
    citation: "la date ou le délai auquel le professionnel s'engage à délivrer le bien ou à exécuter le service",
    cas: ['conso_L111_1', 'conso_L221_5'], qui: TOUS, quand: 'toujours', ou: 'chantier', temoin: [['Délai d’exécution : ']],
    faits: ['devis.delai_execution'], bloque: ['devis_delai'], nature: N(L, Pr, L, O, Pr),
  }),
  /* 18 — imprimée chez TOUS quand elle est écrite (comme l'entrée 5). */
  entree({
    cle: 'garanties_legales', source: S.R111_1,
    citation: "L'existence et les modalités de mise en œuvre de la garantie légale de conformité",
    cas: ['conso_R111_1', 'conso_L111_1', 'conso_L221_5'], qui: PROTEGES, quand: 'toujours', ou: 'informations',
    temoin: [['Garantie légale : ']], faits: ['emetteur.garantie_legale_texte', 'devis.pour_qui_valable'],
    bloque: ['conso_garantie_legale'], nature: N(L, Pr, L, A, Pr),
  }),
  /* 19 */
  entree({
    cle: 'garantie_commerciale_sav', source: S.R111_1,
    citation: "L'existence et les modalités de mise en œuvre de la garantie commerciale mentionnée aux articles L. 217-21 et suivants et du service après-vente",
    cas: ['conso_R111_1', 'conso_L111_1'], qui: PROTEGES, quand: 'garantieEcrite', ou: 'informations',
    temoin: [['Garantie commerciale : ', 'Service après-vente : ']],
    faits: ['emetteur.garantie_commerciale_texte', 'emetteur.sav_texte'], bloque: [], nature: N(L, Pr, Pr, A, Pr),
  }),
  /* 20 — imprimée chez TOUS quand elle est écrite (comme l'entrée 5). */
  entree({
    cle: 'mediateur', source: S.R111_1, citation: 'Les coordonnées du ou des médiateurs de la consommation dont il relève',
    cas: ['conso_R111_1', 'conso_L111_1', 'conso_L221_5'], qui: PROTEGES, quand: 'toujours', ou: 'informations',
    temoin: [['Médiateur de la consommation : ']],
    faits: ['emetteur.mediateur_nom', 'emetteur.mediateur_adresse', 'emetteur.mediateur_site', 'devis.pour_qui_valable'],
    bloque: ['conso_mediateur'], nature: N(L, Pr, L, A, Pr),
  }),
  /* 21 — DEUX entrées, et non une (30/11/2026, construction de
     `verifier-mentions`) : la phrase de R. 111-1 nomme les modalités de
     paiement et d'exécution, ET le traitement des réclamations ; la page (2c-1)
     imprime les deux premières dans les CONDITIONS et la troisième dans les
     INFORMATIONS. Une entrée n'a qu'UNE clé du document : écrite à
     `conditions`, son témoin « Réclamations : » n'y était jamais trouvé, et le
     contrôle l'a dit. Le compte passe de 38 à 39, pour cette raison seule. */
  entree({
    cle: 'modalites_paiement_execution', source: S.R111_1,
    citation: "Les modalités de paiement, de livraison et d'exécution du contrat",
    cas: ['conso_R111_1', 'conso_L221_5'], qui: PROTEGES, quand: 'toujours', ou: 'conditions',
    temoin: [['Modalités de paiement : '], ['Modalités d’exécution : ']],
    faits: ['emetteur.modalites_paiement_texte', 'emetteur.modalites_execution_texte', 'devis.pour_qui_valable'],
    bloque: ['conso_modalites_paiement', 'conso_modalites_execution'], nature: N(L, Pr, L, A, Pr),
  }),
  /* 21 bis — le traitement des réclamations, imprimé dans les informations. */
  entree({
    cle: 'traitement_reclamations', source: S.R111_1,
    citation: 'celles prévues par le professionnel pour le traitement des réclamations',
    cas: ['conso_R111_1', 'conso_L221_5'], qui: PROTEGES, quand: 'toujours', ou: 'informations',
    temoin: [['Réclamations : ']],
    faits: ['emetteur.reclamations_texte', 'devis.pour_qui_valable'],
    bloque: ['conso_reclamations'], nature: N(L, Pr, L, A, Pr),
  }),
  /* 22 */
  entree({
    cle: 'assurance_professionnelle', source: S.R111_2,
    citation: "L'éventuelle garantie financière ou assurance de responsabilité professionnelle souscrite par lui, les coordonnées de l'assureur ou du garant ainsi que la couverture géographique du contrat ou de l'engagement",
    cas: ['conso_R111_2'], qui: TOUS, quand: 'toujours', ou: 'informations', temoin: [['Couverture : ']],
    faits: ['assurances[].nature', 'assurances[].assureur_nom', 'assurances[].assureur_coordonnees', 'assurances[].couverture'],
    bloque: [], nature: N(L, Pr, Pr, O, Pr),
  }),
  /* 23 — `pas_encore` : la page ne sait pas encore l'écrire (le motif
     `conso_profession_reglementee` le dit, D18). Les métiers ne sont pas dans
     l'instantané : aucun fait. */
  entree({
    cle: 'profession_reglementee', source: S.R111_2,
    citation: "S'il est membre d'une profession réglementée, son titre professionnel",
    cas: ['conso_R111_2'], qui: PROTEGES, quand: 'reglementee', ou: 'aucun', temoin: null,
    faits: [], bloque: ['conso_profession_reglementee'], nature: N(L, Pr, Pr, A, Pr),
  }),
  /* 24 */
  entree({
    cle: 'retractation_information', source: S.L221_5,
    citation: "Lorsque le droit de rétractation existe, les conditions, le délai et les modalités d'exercice de ce droit",
    cas: ['conso_L221_5', 'conso_R221_3', 'conso_annexe_R221_3', 'conso_L221_18', 'conso_L221_9', 'conso_L221_3'], qui: PROTEGES,
    quand: 'avis', ou: 'retractation', temoin: [['Vous avez le droit de vous rétracter du présent contrat']],
    faits: [...PROTECTION, ...IDENTITE_ETABLISSEMENT, 'emetteur.telephone', 'emetteur.email'], bloque: [], nature: N(L, Pr, L, A, Pr),
  }),
  /* 25 */
  entree({
    cle: 'formulaire_retractation', source: S.L221_9,
    citation: "Le contrat est accompagné du formulaire type de rétractation mentionné au 7° de l'article L. 221-5.",
    cas: ['conso_L221_9', 'conso_L221_5', 'conso_R221_1', 'conso_annexe_R221_1', 'conso_L221_3'], qui: PROTEGES, quand: 'formulaire',
    ou: 'formulaire', temoin: [['MODÈLE DE FORMULAIRE DE RÉTRACTATION']],
    faits: ['devis.pour_qui_valable', 'devis.chantier_neuf_conso', ...IDENTITE_ETABLISSEMENT, 'emetteur.email'], bloque: [],
    nature: N(L, Pr, L, A, Pr),
  }),
  /* 26 — pour qui Opus applique l'exception des réparations urgentes : un
     client à titre privé (C) et, par prudence comme pour le rang 10, une
     association, une copropriété, une société civile (N). Jamais une petite
     entreprise hors de son activité (H) ni une réponse vide (V) : L. 221-28
     8° vise « le domicile du consommateur », et la base refuse alors « à la
     signature » ; la page leur imprime l'avis et les sept jours comme à un
     devis sans urgence (relecture DROIT-1, 30/11/2026 : H était « loi » et V
     « prudence »). `conso_L221_3` reste dans `cas` : la famille de la règle,
     pas la réponse. */
  entree({
    cle: 'pas_de_retractation_urgence', source: S.L221_5,
    citation: "Lorsque le droit de rétractation ne peut être exercé en application de l'article L. 221-28, l'information selon laquelle le consommateur ne bénéficie pas de ce droit",
    cas: ['conso_L221_5', 'conso_L221_28', 'conso_L221_3'], qui: ['C', 'N'], quand: 'phraseUrgence', ou: 'retractation',
    temoin: [['Les lignes marquées « réparation urgente » sont proposées à ce titre.']], faits: [...PROTECTION], bloque: [],
    nature: N(L, Pr, A, A, A),
  }),
  /* 27 */
  entree({
    cle: 'demande_execution_anticipee', source: S.L221_25,
    citation: 'le professionnel recueille sa demande expresse par tout moyen pour les contrats conclus à distance et sur papier ou sur support durable pour les contrats conclus hors établissement',
    cas: ['conso_L221_25', 'conso_L221_28', 'conso_L221_3'], qui: PROTEGES, quand: 'avis', ou: 'executionAnticipee',
    temoin: [['Je demande que l’exécution des travaux commence']], faits: [...PROTECTION], bloque: [], nature: N(L, Pr, L, A, Pr),
  }),
  /* 28 — une règle d'Opus faite des mots de L. 221-10, qui ne cite pas la
     loi (DR2) ; sur CHAQUE devis où `septJours` vaut, acompte ou non (Q1). */
  entree({
    cle: 'sept_jours', source: S.L221_10,
    citation: "Le professionnel ne peut recevoir aucun paiement ou aucune contrepartie, sous quelque forme que ce soit, de la part du consommateur avant l'expiration d'un délai de sept jours à compter de la conclusion du contrat hors établissement.",
    cas: ['conso_L221_10', 'conso_L221_3'], qui: PROTEGES, quand: 'septJours', ou: 'conditions',
    temoin: [['ne sera reçu avant l’expiration d’un délai de sept jours']],
    faits: [...PROTECTION, 'devis.acompte_centiemes', 'devis.acompte_centimes', 'devis.acompte_nature', 'devis.acompte_a_la_signature'],
    bloque: ['devis_acompte_signature'], nature: N(O, O, O, A, O),
  }),
  /* 29 — une décision du propriétaire (03/11), pas un texte : sans citation. */
  entree({
    cle: 'nature_acompte', source: S.L214_1, citation: null,
    cas: ['conso_L214_1', 'decision_2026_11_03'], qui: TOUS, quand: 'acompte', ou: 'totaux', temoin: [['Acompte', 'Arrhes']],
    faits: ['devis.acompte_nature', 'devis.acompte_centiemes', 'devis.acompte_centimes'], bloque: ['devis_acompte_nature'],
    nature: N(O, O, O, O, O),
  }),
  /* 30 */
  entree({
    cle: 'exemplaire_date_signe', source: S.civil1375, citation: 'Chaque original doit mentionner le nombre des originaux qui en ont été faits.',
    cas: ['civil_1375', 'conso_L221_9'], qui: TOUS, quand: 'toujours', ou: 'signatures',
    temoin: [['Fait en ……… exemplaires originaux.']],
    faits: ['entreprise.denomination', 'emetteur.denomination_ei', 'client.nom', 'devis.total_ttc_centimes', 'annee', 'emetteur.regime_tva'],
    bloque: [], nature: N(O, O, O, O, O),
  }),
  /* 31 */
  entree({
    cle: 'pieces_remplacees', source: S.arrete4,
    citation: "le consommateur doit être informé qu'il peut conserver les pièces, les éléments ou appareils remplacés",
    cas: ['arrete_2017_art4_III', 'arrete_2017_annexe2', 'arrete_2017_art1'], qui: PROTEGES, quand: 'pieces', ou: 'piecesRemplacees',
    temoin: [['Souhaitez-vous conserver les pièces']], faits: ['devis.pour_qui_valable'], bloque: [], nature: N(L, Pr, Pr, A, Pr),
  }),
  /* 32 */
  entree({
    cle: 'certification_10', source: S.CGI_279_0_bis,
    citation: "à condition que le preneur certifie sur le devis ou la facture que ces travaux se rapportent à des locaux d'habitation achevés depuis plus de deux ans et ne répondent pas aux conditions mentionnées au 2",
    cas: ['cgi_279_0_bis', 'bofip_lettre_000280'], qui: TOUS, quand: 'reelTaux10', ou: 'certification',
    temoin: [[`Pour les travaux au taux de 10${NBSP}% :`]],
    faits: ['emetteur.regime_tva', 'devis.chantier_neuf_tva', 'lignes[].taux_tva_centiemes', 'lignes[].type'],
    bloque: ['devis_taux_reduit_neuf'], nature: N(L, L, L, L, L),
  }),
  /* 33 */
  entree({
    cle: 'certification_55', source: S.CGI_278_0_bis_A,
    citation: 'le preneur de la prestation certifie sur le devis ou la facture que les conditions prévues au même I sont remplies',
    cas: ['cgi_278_0_bis_A', 'bofip_lettre_000280'], qui: TOUS, quand: 'reelTaux55', ou: 'certification',
    temoin: [[`Pour les travaux au taux de 5,5${NBSP}%`]],
    faits: ['emetteur.regime_tva', 'devis.chantier_neuf_tva', 'lignes[].taux_tva_centiemes', 'lignes[].type', 'devis.energie_travaux'],
    bloque: ['devis_taux_reduit_neuf'], nature: N(L, L, L, L, L),
  }),
  /* 34 */
  entree({
    cle: 'retenue_garantie', source: S.loi71, citation: "peuvent être amputés d'une retenue égale au plus à 5 p. 100 de leur montant",
    cas: ['loi_71_584_art1', 'loi_71_584_art2'], qui: TOUS, quand: 'retenue', ou: 'conditions', temoin: [['Retenue de garantie : ']],
    faits: ['devis.retenue_garantie_centiemes'], bloque: [], nature: N(L, L, L, L, L),
  }),
  /* 35 */
  entree({
    cle: 'dechets', source: S.D541, citation: "Les devis concernant les travaux mentionnés à l'article L. 541-21-2-3 indiquent",
    cas: ['env_D541_45_1', 'env_L541_21_2_3'], qui: TOUS, quand: 'dechets', ou: 'dechets',
    temoin: [['Estimation de la quantité totale de déchets']],
    faits: ['devis.dechets_concerne', 'devis.dechets_quantite_milliemes', 'devis.dechets_unite', 'devis.dechets_flux',
      'devis.dechets_sur_place', 'devis.dechets_lieux', 'devis.dechets_sans_depot', 'devis.dechets_cout_centimes',
      'lieux[].raison_sociale', 'lieux[].adresse', 'lieux[].code_postal', 'lieux[].ville', 'lieux[].type_installation',
      'lieux[].libelle', 'emetteur.regime_tva'],
    bloque: ['devis_dechets', 'devis_dechets_rubriques'], nature: N(L, L, L, L, L),
  }),
  /* 36 */
  entree({
    cle: 'attestation_decennale', source: S.L243_2,
    citation: "prennent la forme d'attestations d'assurance, jointes aux devis et factures des professionnels assurés",
    cas: ['assur_L243_2'], qui: TOUS, quand: 'decennale', ou: 'informations',
    temoin: [['Attestation d’assurance décennale de l’entreprise']],
    faits: ['devis.engage_decennale', 'assurances[].nature', 'assurances[].valide_jusquau', 'assurances[].attestation_chemin', 'jour'],
    bloque: ['devis_decennale', 'devis_attestation_date', 'devis_attestation'], nature: N(L, L, L, L, L),
  }),
  /* 37 */
  entree({
    cle: 'label_et_sous_traitants', source: S.L224_114,
    citation: "s'il détient ou non un tel label ou un tel signe de qualité pour les catégories de travaux concernés",
    cas: ['conso_L224_114', 'conso_L224_115'], qui: ['C', 'N', 'V'], quand: 'energie', ou: 'energie',
    temoin: [['Travaux d’économies d’énergie ou d’énergie renouvelable']],
    faits: ['devis.pour_qui_valable', 'devis.energie_travaux', 'devis.energie_sans_label', 'devis.energie_sous_traitance',
      'devis.energie_sous_traitants', 'labels[].organisme', 'labels[].intitule', 'labels[].reference', 'labels[].categories',
      'labels[].valide_jusquau', 'labels[].justificatif_chemin', 'sous_traitants[].raison_sociale', 'sous_traitants[].siret',
      'sous_traitants[].label_detient', 'sous_traitants[].label_categories', 'sous_traitants[].label_valide_jusquau',
      'sous_traitants[].label_justificatif_chemin', 'jour'],
    bloque: ['devis_energie', 'devis_energie_mentions', 'devis_energie_mentions_prudence'], nature: N(L, Pr, A, A, Pr),
  }),
  /* 38 — CONNUE ET NON IMPRIMÉE (Q2 = C, 29/11). Aucun point ne la garde
     (ni rang 15, ni `devis_chantier_neuf`) ; elle ne s'imprime nulle part ;
     c'est l'avis du bâtiment neuf, sous « À vérifier » (`avisDuDevis`), qui
     la rappelle à l'entreprise. Si le juriste dit un jour ce qu'un devis de
     travaux doit en porter, son `ou` change dans un commit qui le dit. */
  entree({
    cle: 'information_construction_neuve', source: S.L271_1,
    citation: "Les actes mentionnés au présent article indiquent, de manière lisible et compréhensible, les informations relatives aux conditions et aux modalités d'exercice du droit de rétractation ou de réflexion.",
    cas: ['cch_L271_1', 'cch_L271_2', 'decision_2026_11_29_q2'], qui: TOUS, quand: 'neuf', ou: 'aucun', temoin: null,
    faits: ['devis.chantier_neuf_conso'], bloque: [], nature: N(Pr, Pr, Pr, Pr, Pr),
  }),
]);
