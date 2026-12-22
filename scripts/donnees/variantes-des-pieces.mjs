/**
 * LES VARIANTES DES PIÈCES (étape 2c-4b, commit 1 ; cahier 2c-4 v3 §3.2
 * étape 1, §6.2, T8, CTL-1) — des devis INVENTÉS, faits pour tromper une
 * règle qui choisirait les mauvais fichiers.
 *
 * POURQUOI ICI. 2c-4b extrait de la composition la règle « quelles pièces la
 * page cite » (`piecesCiteesParLaPage`, `document-devis.js`, T8) : la ligne
 * de l'attestation décennale, les signes de qualité retenus, les
 * sous-traitants dont la page dit « son justificatif à annexer ». Or une
 * page n'IMPRIME aucun chemin : ni B.15 ni les références des pages ne
 * voient un fichier changé. D'où, AVANT l'extraction (la critique CTL-1 de la
 * v1 : une parité faite après compare la fonction à elle-même) :
 *   - ces variantes entrent dans le corpus de B.15 (`CAS_A` de
 *     `verifier-apercu`, à la fin), et leurs pages sont FIGÉES : l'extraction
 *     ne doit en changer aucune ;
 *   - l'ORACLE DES CHEMINS, écrit en toutes lettres dans `verifier-devis`
 *     (« 2c-4b — l'oracle des chemins »), dit pour chacune la liste exacte
 *     des pièces citées, et la juge sur la composition D'AVANT (par les
 *     phrases et la ligne qu'elle pose), puis sur `piecesCiteesParLaPage`.
 *
 * CE FICHIER NE PORTE QUE DES DONNÉES, à la forme de l'INSTANTANÉ (les
 * colonnes de `COLONNES_DE_L_INSTANTANE`, aux noms de la base) — il n'importe
 * rien et ne dit RIEN de ce qui est attendu (l'oracle est dans
 * `verifier-devis`, jamais ici : une donnée et son verdict écrits au même
 * endroit se corrigent ensemble). Les deux contrôles le lisent :
 *   - `verifier-apercu` en fait des lignes brutes (les assurances gagnent un
 *     `id` et un `pro_id`, les signes et les sous-traitants un `pro_id` et un
 *     `created_at` croissant dans l'ordre de la liste) et les passe par le
 *     MIROIR (`instantaneDuDevis`), puis vérifie (A.9) que l'instantané
 *     obtenu porte EXACTEMENT ces listes et ces réponses ;
 *   - `verifier-devis` les pose dans un instantané rendu par la VRAIE base
 *     (`supabase/cas-instantane.json`, situation 1), à la place des siennes.
 *
 * LES RÈGLES DE CES DONNÉES (tenues par A.9 et par l'oracle) :
 *   - chaque chemin écrit est DISTINCT, dans la variante et dans tout le
 *     fichier (un chemin confondu avec un autre cacherait une erreur de
 *     chemin) ; chacun est dans le dossier de l'entreprise `pro-1`, à un
 *     niveau, comme la base l'exige pour une attestation ou un justificatif ;
 *   - chaque intitulé de signe et chaque raison sociale de sous-traitant est
 *     DISTINCT : c'est par eux que l'oracle rattache une phrase de la page à
 *     un chemin ;
 *   - chaque signe porte au moins un travail coché, et les sous-traitants
 *     sont dans l'ordre des identifiants choisis par le devis : le miroir ne
 *     les filtre ni ne les range autrement (sauf la variante « sous-traitance
 *     « Non » », dont le miroir écarte le sous-traitant — l'oracle, lui, le
 *     garde dans son instantané, pour voir qu'il n'est pas donné) ;
 *   - le JOUR est celui de `verifier-apercu` (le 26/11/2026 à Paris) : les
 *     dates de fin se jugent contre lui (la veille, le jour même, après) ;
 *   - des SIRET FICTIFS, à cinq zéros en tête ; des organismes, des
 *     assureurs et des intitulés inventés.
 *
 * Ajouter une variante : à la FIN (aucun cas ancien de B.15 ne bouge), avec
 * son verdict dans l'oracle de `verifier-devis`, puis `--figer` (B.15) et les
 * deux références des pages (la constante à null, `--figer-reference`,
 * `--figer-reference-validees`, l'empreinte recopiée) — une décision visible
 * dans le diff.
 */

/** Le jour de l'instantané des variantes (celui de `MAINTENANT`, dans
 *  `verifier-apercu`, à Paris). */
export const JOUR_DES_VARIANTES = '2026-11-26';

/** Le dossier de l'entreprise des variantes (le `pro_id` des cas de
 *  `verifier-apercu`). */
export const ENTREPRISE_DES_VARIANTES = 'pro-1';

/* Une assurance, à la forme de l'instantané (`assurances[]`, sans `id`). */
const assurance = (nature, assureur, contrat, fin, creee, chemin) => Object.freeze({
  nature, libelle: null, assureur_nom: assureur, assureur_coordonnees: '1 rue de l’Assureur témoin, Paris',
  couverture: 'France métropolitaine', numero_contrat: contrat, valide_jusquau: fin, created_at: creee, attestation_chemin: chemin,
});
/* Un signe de qualité, à la forme de l'instantané (`labels[]`). */
const signe = (id, organisme, intitule, reference, categories, fin, chemin) => Object.freeze({
  id, organisme, intitule, reference, categories: Object.freeze([...categories]), valide_jusquau: fin, justificatif_chemin: chemin,
});
/* Un sous-traitant, à la forme de l'instantané (`sous_traitants[]`). */
const sousTraitant = (id, raison, siret, detient, categories, fin, chemin) => Object.freeze({
  id, raison_sociale: raison, siret, label_detient: detient, label_categories: categories ? Object.freeze([...categories]) : null,
  label_valide_jusquau: fin, label_justificatif_chemin: chemin,
});
/* Les six réponses du devis que les variantes posent toujours (les autres
   colonnes du devis sont celles du cas de départ de chaque contrôle). */
const reponses = (o) => Object.freeze({
  engage_decennale: null, pour_qui: 'consommateur', energie_travaux: Object.freeze(['aucun']), energie_sans_label: null,
  energie_sous_traitance: null, energie_sous_traitants: null, ...o,
});
const liste = (x) => (x == null ? null : Object.freeze([...x]));

export const VARIANTES_DES_PIECES = Object.freeze([
  Object.freeze({
    nom: 'deux décennales valables, la réponse « décennale » vide (elle compte « Oui »)',
    devis: reponses({}),
    assurances: Object.freeze([
      assurance('decennale', 'Assureur V01 A', 'V01-A', '2027-03-31', '2026-09-01T08:00:00+00:00', 'pro-1/v01-attestation-decennale-a.pdf'),
      assurance('decennale', 'Assureur V01 B', 'V01-B', '2027-09-30', '2026-10-01T08:00:00+00:00', 'pro-1/v01-attestation-decennale-b.pdf'),
    ]),
    labels: Object.freeze([]),
    sous_traitants: Object.freeze([]),
  }),
  Object.freeze({
    nom: 'une décennale échue la veille, une valable jusqu’au jour même, une RC professionnelle',
    devis: reponses({ engage_decennale: true }),
    assurances: Object.freeze([
      assurance('decennale', 'Assureur V02 A', 'V02-A', '2026-11-25', '2026-08-01T08:00:00+00:00', 'pro-1/v02-attestation-decennale-echue.pdf'),
      assurance('decennale', 'Assureur V02 B', 'V02-B', '2026-11-26', '2026-09-01T08:00:00+00:00', 'pro-1/v02-attestation-decennale-au-jour.pdf'),
      assurance('rc_pro', 'Assureur V02 C', null, '2027-12-31', '2026-10-01T08:00:00+00:00', 'pro-1/v02-attestation-rc-pro.pdf'),
    ]),
    labels: Object.freeze([]),
    sous_traitants: Object.freeze([]),
  }),
  Object.freeze({
    nom: 'une décennale échue la veille, seule',
    devis: reponses({ engage_decennale: true }),
    assurances: Object.freeze([
      assurance('decennale', 'Assureur V03', 'V03', '2026-11-25', '2026-09-01T08:00:00+00:00', 'pro-1/v03-attestation-decennale-echue.pdf'),
    ]),
    labels: Object.freeze([]),
    sous_traitants: Object.freeze([]),
  }),
  Object.freeze({
    nom: '« Ces travaux peuvent-ils engager votre garantie décennale ? » : Non, une décennale valable',
    devis: reponses({ engage_decennale: false }),
    assurances: Object.freeze([
      assurance('decennale', 'Assureur V04', 'V04', '2027-06-30', '2026-09-01T08:00:00+00:00', 'pro-1/v04-attestation-decennale.pdf'),
    ]),
    labels: Object.freeze([]),
    sous_traitants: Object.freeze([]),
  }),
  Object.freeze({
    nom: 'un sous-traitant au label valable, sans justificatif',
    devis: reponses({ engage_decennale: false, energie_travaux: liste(['isolation_combles']), energie_sous_traitance: true,
      energie_sous_traitants: liste(['v05-st']) }),
    assurances: Object.freeze([]),
    labels: Object.freeze([]),
    sous_traitants: Object.freeze([
      sousTraitant('v05-st', 'Sous-traitant V05', '00000496000019', true, ['isolation_combles'], '2027-05-31', null),
    ]),
  }),
  Object.freeze({
    nom: 'trois sous-traitants : un label échu la veille, un valable, un échu depuis un mois',
    devis: reponses({ engage_decennale: false, energie_travaux: liste(['chaudiere']), energie_sous_traitance: true,
      energie_sous_traitants: liste(['v06-st-a', 'v06-st-b', 'v06-st-c']) }),
    assurances: Object.freeze([]),
    labels: Object.freeze([]),
    sous_traitants: Object.freeze([
      sousTraitant('v06-st-a', 'Sous-traitant V06 A', '00000496000027', true, ['chaudiere'], '2026-11-25', 'pro-1/v06-justificatif-a.pdf'),
      sousTraitant('v06-st-b', 'Sous-traitant V06 B', '00000496000035', true, ['chaudiere'], '2027-01-31', 'pro-1/v06-justificatif-b.pdf'),
      sousTraitant('v06-st-c', 'Sous-traitant V06 C', '00000496000043', true, ['chaudiere'], '2026-10-31', 'pro-1/v06-justificatif-c.pdf'),
    ]),
  }),
  Object.freeze({
    nom: 'un signe de qualité valable, sans certificat',
    devis: reponses({ engage_decennale: false, energie_travaux: liste(['fenetres']), energie_sous_traitance: false }),
    assurances: Object.freeze([]),
    labels: Object.freeze([
      signe('v07-signe', 'Organisme V07', 'Signe V07 sans certificat', null, ['fenetres'], '2027-06-30', null),
    ]),
    sous_traitants: Object.freeze([]),
  }),
  Object.freeze({
    nom: 'pour son entreprise : une décennale, un signe et un sous-traitant labellisés',
    devis: reponses({ engage_decennale: true, pour_qui: 'professionnel', energie_travaux: liste(['isolation_combles']),
      energie_sous_traitance: true, energie_sous_traitants: liste(['v08-st']) }),
    assurances: Object.freeze([
      assurance('decennale', 'Assureur V08', 'V08', '2027-06-30', '2026-09-01T08:00:00+00:00', 'pro-1/v08-attestation-decennale.pdf'),
    ]),
    labels: Object.freeze([
      signe('v08-signe', 'Organisme V08', 'Signe V08', null, ['isolation_combles'], '2027-06-30', 'pro-1/v08-certificat.pdf'),
    ]),
    sous_traitants: Object.freeze([
      sousTraitant('v08-st', 'Sous-traitant V08', '00000496000050', true, ['isolation_combles'], '2027-06-30', 'pro-1/v08-justificatif.pdf'),
    ]),
  }),
  Object.freeze({
    nom: 'sous-traitance « Non », un signe joint, et un sous-traitant labellisé qui ne doit pas venir',
    devis: reponses({ engage_decennale: false, energie_travaux: liste(['isolation_combles']), energie_sous_traitance: false,
      energie_sous_traitants: liste(['v09-st']) }),
    assurances: Object.freeze([]),
    labels: Object.freeze([
      signe('v09-signe', 'Organisme V09', 'Signe V09', null, ['isolation_combles'], '2027-04-30', 'pro-1/v09-certificat.pdf'),
    ]),
    sous_traitants: Object.freeze([
      sousTraitant('v09-st', 'Sous-traitant V09', '00000496000068', true, ['isolation_combles'], '2027-04-30', 'pro-1/v09-justificatif.pdf'),
    ]),
  }),
  Object.freeze({
    nom: 'des panneaux photovoltaïques seuls, un signe joint avec son numéro',
    devis: reponses({ engage_decennale: false, energie_travaux: liste(['photovoltaique']), energie_sous_traitance: false }),
    assurances: Object.freeze([]),
    labels: Object.freeze([
      signe('v10-signe', 'Organisme V10', 'Signe V10 photovoltaïque', 'QP-10', ['photovoltaique'], '2027-02-28', 'pro-1/v10-certificat.pdf'),
    ]),
    sous_traitants: Object.freeze([]),
  }),
  Object.freeze({
    nom: 'un signe de qualité qui couvre deux travaux cochés',
    devis: reponses({ engage_decennale: false, energie_travaux: liste(['isolation_combles', 'chaudiere']), energie_sous_traitance: false }),
    assurances: Object.freeze([]),
    labels: Object.freeze([
      signe('v11-signe', 'Organisme V11', 'Signe V11 deux travaux', null, ['chaudiere', 'isolation_combles'], '2027-04-30',
        'pro-1/v11-certificat.pdf'),
    ]),
    sous_traitants: Object.freeze([]),
  }),
  Object.freeze({
    nom: 'quatre signes pour le même travail : un plus tôt, le plus tardif, un sans certificat plus tardif encore, un à égalité',
    devis: reponses({ engage_decennale: false, energie_travaux: liste(['fenetres']), energie_sous_traitance: false }),
    assurances: Object.freeze([]),
    labels: Object.freeze([
      signe('v12-signe-x', 'Organisme V12', 'Signe V12 X', null, ['fenetres'], '2027-03-31', 'pro-1/v12-certificat-x.pdf'),
      signe('v12-signe-y', 'Organisme V12', 'Signe V12 Y', null, ['fenetres'], '2027-08-31', 'pro-1/v12-certificat-y.pdf'),
      signe('v12-signe-z', 'Organisme V12', 'Signe V12 Z sans certificat', null, ['fenetres'], '2028-01-31', null),
      signe('v12-signe-w', 'Organisme V12', 'Signe V12 W', null, ['fenetres'], '2027-08-31', 'pro-1/v12-certificat-w.pdf'),
    ]),
    sous_traitants: Object.freeze([]),
  }),
  Object.freeze({
    nom: 'un sous-traitant au label pas dit, un autre sans label',
    devis: reponses({ engage_decennale: false, energie_travaux: liste(['isolation_combles']), energie_sous_traitance: true,
      energie_sous_traitants: liste(['v13-st-a', 'v13-st-b']) }),
    assurances: Object.freeze([]),
    labels: Object.freeze([]),
    sous_traitants: Object.freeze([
      sousTraitant('v13-st-a', 'Sous-traitant V13 A', '00000496000076', null, null, null, null),
      sousTraitant('v13-st-b', 'Sous-traitant V13 B', '00000496000084', false, null, null, null),
    ]),
  }),
  Object.freeze({
    nom: 'une décennale, deux signes et deux sous-traitants à la fois (et un travail déclaré sans label)',
    devis: reponses({ engage_decennale: null, energie_travaux: liste(['isolation_combles', 'chaudiere', 'fenetres']),
      energie_sans_label: liste(['chaudiere']), energie_sous_traitance: true, energie_sous_traitants: liste(['v14-st-1', 'v14-st-2']) }),
    assurances: Object.freeze([
      assurance('decennale', 'Assureur V14 A', 'V14-A', '2027-06-30', '2026-09-01T08:00:00+00:00', 'pro-1/v14-attestation-decennale.pdf'),
      assurance('rc_pro', 'Assureur V14 B', null, '2027-12-31', '2026-10-01T08:00:00+00:00', 'pro-1/v14-attestation-rc-pro.pdf'),
    ]),
    labels: Object.freeze([
      signe('v14-signe-a', 'Organisme V14', 'Signe V14 A', null, ['isolation_combles'], '2027-05-31', 'pro-1/v14-certificat-a.pdf'),
      signe('v14-signe-b', 'Organisme V14', 'Signe V14 B', 'QB-14', ['fenetres'], '2027-07-31', 'pro-1/v14-certificat-b.pdf'),
    ]),
    sous_traitants: Object.freeze([
      sousTraitant('v14-st-1', 'Sous-traitant V14 un', '00000496000092', true, ['chaudiere'], '2027-01-31', 'pro-1/v14-justificatif-1.pdf'),
      sousTraitant('v14-st-2', 'Sous-traitant V14 deux', '00000496000100', true, ['fenetres', 'isolation_combles'], '2027-03-31',
        'pro-1/v14-justificatif-2.pdf'),
    ]),
  }),
]);
