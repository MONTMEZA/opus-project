/**
 * « MON ENTREPRISE » POUR LES DEVIS — ce qui rend un devis légal (lot 0a).
 *
 * CE QUE CE FICHIER FAIT, ET POURQUOI IL EST À PART
 * -------------------------------------------------
 * Il porte TOUT le calcul de la fiche d'entreprise du devis, sans rien
 * afficher : ce qui manque (`motifsEmetteur`, miroir de la fonction SQL
 * `emetteur_incomplet()`), les refus (`CONTRAINTES`, miroirs des contraintes
 * de la section 46 de `schema.sql`), le nettoyage (`nettoyer*`, miroirs des
 * déclencheurs), l'en-tête tel qu'il s'imprimera (`enteteImprime`), et les
 * avis qui ne bloquent rien (`avisEmetteur`).
 *
 * Il n'importe QUE des fichiers que `node` sait ouvrir — `entreprise.js`,
 * `formes-juridiques.js`, `siret.js`, `mediateurs.js`,
 * `pieces-justificatives.js` pour le NOM des assurances, et, depuis 2b-6,
 * `travaux-energie.js` pour les travaux que couvre un signe de qualité —,
 * jamais `erreurs.js`,
 * `theme.js` ni rien qui charge React Native : `verifier-emetteur` le FAIT
 * TOURNER, et un contrôle qui plante ne vérifie rien (treizième application
 * de la leçon de `cloudinary-adresses.js`). Le contrôle tient cette liste.
 *
 * LES NOMS SONT CEUX DE LA BASE, partout — `denomination_ei`,
 * `frais_deplacement_centimes` —, comme `src/lib/entreprise.js`. Deux
 * écritures du même objet finissent par diverger.
 *
 * LES RÉPONSES DU PROPRIÉTAIRE DU 18/10/2026, appliquées ici
 * ---------------------------------------------------------
 *   1. Le code de la CONSOMMATION ne vaut que face à un consommateur. Ce
 *      qu'il exige — téléphone, e-mail, adresse de l'établissement, garantie
 *      légale, modalités de paiement, d'exécution et de réclamation, n° de
 *      TVA au régime réel, médiateur, profession réglementée — devient un
 *      motif préfixé `conso_` : il ne bloque qu'un devis à un particulier
 *      (le filtrage par destinataire vient au lot 2). Le code de COMMERCE,
 *      lui, vaut pour tout document : mention EI (R. 526-27), capital d'une
 *      SARL ou d'une société par actions (R. 123-238), et, pour une
 *      entreprise immatriculée au RCS, la mention RCS, la ville du greffe et
 *      le LIEU DU SIÈGE (R. 123-237, qui ne vise que le RCS : relu le
 *      18/10/2026). Ce n'est pas un choix. Un artisan inscrit au seul RNE
 *      ne doit son adresse qu'au particulier : `conso_`.
 *   2. AUCUNE assurance n'est exigée en général : la table et l'écran
 *      restent, l'assurance est facultative. Ce qui est dû selon les
 *      travaux d'un devis (la décennale jointe pour un ouvrage) relève de
 *      l'étape 2b-3 (le rang 11 de `motifs_refus_remise()`, au DEVIS) ;
 *      ici, un AVIS seulement (`avisEmetteur`).
 *   3. La seule règle plus stricte que la loi qu'il garde : relire le SIRET
 *      chaque année (`entreprise_ancienne`), présentée comme une règle
 *      d'Opus. Les frais de déplacement restent à déclarer pour tout devis :
 *      c'est le choix déjà fait par le plan (10.3), et la phrase le dit.
 *   4. Ce qui s'imprime quand l'artisan touche « Je ne facture pas de frais
 *      de déplacement » : « Déplacement offert ».
 *
 * LE LOT T (19/10/2026) Y AJOUTE LE FORMULAIRE DES TARIFS RÉUNIS — taux
 * horaire, décompte du temps, majoration de nuit et de week-end, prix du
 * devis, et l'interrupteur « Afficher mes tarifs sur ma fiche » —, écrit
 * en TTC, à trois états (`null` non déclaré, `0` écrit par un interrupteur
 * seulement, un montant). Le côté PUBLIC de ces tarifs — ce que voient les
 * particuliers, l'estimation des urgences — vit à part, dans
 * `src/lib/tarifs.js`.
 */
import { dateFrancaise } from './entreprise.js';
import { formeCourte } from '../data/formes-juridiques.js';
import { formaterSiret, cleSiretValide } from './siret.js';
import { FORME_TVA } from './tva.js';
import { versCentimes, centimesLisibles } from './centimes.js';
import { MEDIATEURS, MEDIATEURS_RELEVES_LE } from '../data/mediateurs.js';
import { DECENNALE, RC_PRO } from '../data/pieces-justificatives.js';
/* 2b-6 : les dix-neuf travaux d'économies d'énergie, avec les MÊMES clés que
   le devis (`devis.js`, que ce fichier n'importe pas) — un fichier de
   données qui n'importe RIEN. */
import { TRAVAUX_ENERGIE } from '../data/travaux-energie.js';
/* 2c-2 (D16) : la mention de franchise, écrite UNE fois dans le fichier des
   textes imprimés, qui n'importe RIEN. */
import { MENTION_FRANCHISE } from '../data/mentions-devis.js';

/* ================================================================== */
/*  CE QUE LE CLIENT A LE DROIT D'ENVOYER                              */
/* ================================================================== */

/**
 * Les colonnes que l'application écrit, table par table.
 *
 * Exclues, et c'est le point : `pro_id` (posé par l'API depuis la session),
 * `regime_tva_declare_le` et `modifie_le` (posées par la BASE, toute valeur
 * du client est ignorée), `id` et `created_at` d'une assurance. Le contrôle
 * compare cette liste aux trois `create table`, dans les deux sens : une
 * colonne écrite par personne, ou envoyée sans exister, se voit tout de suite.
 */
export const COLONNES_ECRITES = Object.freeze({
  emetteur: Object.freeze([
    'denomination_ei', 'registre', 'greffe_ville', 'capital_centimes', 'capital_variable',
    'en_liquidation', 'locataire_gerant',
    'etablissement_adresse', 'etablissement_code_postal', 'etablissement_ville',
    'siege_adresse', 'siege_code_postal', 'siege_ville',
    'telephone', 'email', 'regime_tva',
    'mediateur_nom', 'mediateur_adresse', 'mediateur_site',
    'garantie_legale_texte', 'garantie_commerciale_texte', 'sav_texte',
    'modalites_paiement_texte', 'modalites_execution_texte', 'reclamations_texte',
  ]),
  emetteur_assurances: Object.freeze([
    'nature', 'libelle', 'assureur_nom', 'assureur_coordonnees', 'couverture',
    'numero_contrat', 'valide_jusquau', 'attestation_chemin',
  ]),
  /* Chaque colonne de cette liste devient lisible par tous les particuliers
     connectés pour l'artisan qui affiche ses tarifs (section 47 : une règle
     RLS filtre des LIGNES, jamais des colonnes). Un prix interne — marge,
     prix d'achat, prix de référence du lot P — n'y entre JAMAIS : il vivra
     dans une table à lui. `affiche_le` n'y est pas : c'est la BASE qui la
     pose, au moment où l'artisan allume « Afficher mes tarifs sur ma
     fiche ». `verifier-tarifs` compare cette liste aux colonnes de la table,
     dans les deux sens. */
  tarifs_pro: Object.freeze([
    'frais_deplacement_centimes', 'frais_deplacement_texte',
    'taux_horaire_centimes', 'majoration_pct', 'decompte_temps_texte', 'prix_devis_centimes',
    'affiche',
  ]),
  /* 2b-5 (46.2 bis) : un lieu où l'artisan dépose les déchets de ses
     chantiers — ce que la loi demande d'écrire sur le devis (raison sociale,
     adresse, type d'installation ; D. 541-45-1 I 3°), et le libellé d'un
     type « autre ». Ni `id`, ni `pro_id` (posé par l'API depuis la session),
     ni `created_at` (posée par la BASE, toute valeur du client ignorée). */
  emetteur_lieux_depot: Object.freeze([
    'raison_sociale', 'adresse', 'code_postal', 'ville', 'type_installation', 'libelle',
  ]),
  /* 2b-6 (46.2 ter) : un signe de qualité (label RGE) de l'entreprise — ce
     que le devis devra dire (L. 224-114) : l'organisme qui l'a délivré, son
     intitulé, son numéro (facultatif), les travaux qu'il couvre (les clés de
     `TRAVAUX_ENERGIE`), sa date de fin, et le chemin de son certificat dans
     l'espace PRIVÉ `documents`. Ni `id`, ni `pro_id` (posé par l'API depuis
     la session), ni `created_at` (posée par la BASE). */
  emetteur_labels: Object.freeze([
    'organisme', 'intitule', 'reference', 'categories', 'valide_jusquau', 'justificatif_chemin',
  ]),
  /* 2b-6 (46.2 quater) : un sous-traitant — une AUTRE entreprise, que
     l'artisan range sous sa responsabilité (L. 224-115) : son nom ou sa
     raison sociale, son SIRET, s'il détient un label RGE, pour quels
     travaux, jusqu'à quand, et le chemin de son justificatif (dans le
     dossier de l'ARTISAN, qui l'envoie). Jamais un lien vers un compte
     Opus. */
  emetteur_sous_traitants: Object.freeze([
    'raison_sociale', 'siret', 'label_detient', 'label_categories', 'label_valide_jusquau', 'label_justificatif_chemin',
  ]),
});

/**
 * LES DEUX COLONNES DE « PRÉSENTATION DE VOS DEVIS » (M2, 46.1 bis) — à
 * part, et c'est le point. Le grand formulaire de « Mon entreprise »
 * (`pourLaBase('emetteur', …)`, qui ne lit que `COLONNES_ECRITES.emetteur`)
 * ne les envoie JAMAIS : ouvert sur une lecture ancienne, il renverrait un
 * logo ou un choix périmé, et l'effacerait. Seul le mode « Présentation de
 * vos devis » les écrit, et seulement celles qu'un appui a changées.
 * `verifier-emetteur` exige : les colonnes d'`emetteur` (hors celles que
 * pose la base) = `COLONNES_ECRITES.emetteur` + cette liste, les deux
 * DISJOINTES.
 */
export const COLONNES_DE_LA_PRESENTATION = Object.freeze(['presentation_devis', 'logo_chemin']);

/** Une chaîne vide ou faite de blancs ne dit rien : `null`. Il n'y a qu'UNE façon de dire « vide ». */
function videEnNull(v) {
  return typeof v === 'string' && v.trim() === '' ? null : v;
}

/**
 * Ce qui part vers la base : les seules colonnes écrites, `''` → `null`.
 * Une clé absente (`undefined`) n'est PAS envoyée : un `upsert` qui la
 * nommerait l'écraserait.
 */
export function pourLaBase(table, objet) {
  const colonnes = COLONNES_ECRITES[table];
  if (!colonnes) throw new Error(`Table inconnue : ${table}`);
  const sortie = {};
  for (const c of colonnes) {
    if (objet && objet[c] !== undefined) sortie[c] = videEnNull(objet[c]);
  }
  return sortie;
}

/**
 * LA LIGNE CHARGÉE, CORRIGÉE DE CE QUE LE FORMULAIRE A LU — et rien d'autre.
 *
 * Une section que l'écran n'affiche pas (le nom d'EI pour une société, le
 * capital pour un EI, les adresses quand le répertoire les donne) n'a aucun
 * champ monté : sa lecture rend `undefined`. Sans cette fusion, l'`upsert`
 * enverrait ces colonnes vides et EFFACERAIT ce qui était enregistré —
 * sans un mot, puisque rien n'aurait échoué. On part donc de la ligne
 * chargée, et on ne remplace que les clés réellement lues.
 */
export function fusionnerFormulaire(charge, lu) {
  const sortie = { ...(charge || {}) };
  for (const [cle, valeur] of Object.entries(lu || {})) {
    if (valeur === undefined) continue;
    sortie[cle] = videEnNull(valeur);
  }
  return sortie;
}

/** Les choix du formulaire — des `Option`, jamais des champs texte. */
export const CHOIX_DU_FORMULAIRE = Object.freeze([
  'registre', 'regime_tva', 'capital', 'frais', 'majoration', 'devis',
]);

/**
 * LES CHOIX DE DÉPART — et RIEN de pré-coché.
 *
 * Une ligne `null` (fiche jamais enregistrée) donne les six choix à
 * `null`. C'est la règle du plan (10.1) : un franchisé présumé à tort
 * émettrait des devis sans TVA, et Opus ne coche jamais à la place de
 * l'artisan. Les deux drapeaux « en liquidation » et « locataire-gérant »
 * ne sont pas des choix mais des interrupteurs, lus sur la ligne chargée —
 * et « Afficher mes tarifs sur ma fiche » (`affiche`) non plus : c'est un
 * interrupteur, ÉTEINT par défaut (décision du 17/10/2026), que l'écran lit
 * sur la ligne de tarifs comme il lit `en_liquidation`.
 *
 *   capital     'montant' | 'variable' | null
 *   frais       'aucun' (« Je ne facture pas de frais de déplacement »)
 *               | 'facture' (un montant ou des conditions) | null
 *   majoration  'aucune' (« Je ne majore pas la nuit ni le week-end »)
 *               | 'taux' (un pourcentage) | null
 *   devis       'gratuit' (« Mes devis sont gratuits ») | 'payant' | null
 *
 * Le 0 enregistré veut dire « l'artisan a touché l'interrupteur », et rien
 * d'autre : c'est pourquoi il redevient ici le choix, jamais un chiffre.
 */
export function etatInitialFormulaire(emetteur, tarifs = null) {
  const e = emetteur || null;
  const t = tarifs || null;
  let capital = null;
  if (e && e.capital_variable === true) capital = 'variable';
  else if (e && e.capital_centimes != null) capital = 'montant';
  let frais = null;
  if (t && t.frais_deplacement_centimes === 0) frais = 'aucun';
  else if (t && (t.frais_deplacement_centimes != null || t.frais_deplacement_texte != null)) {
    frais = 'facture';
  }
  let majoration = null;
  if (t && t.majoration_pct === 0) majoration = 'aucune';
  else if (t && t.majoration_pct > 0) majoration = 'taux';
  let devis = null;
  if (t && t.prix_devis_centimes === 0) devis = 'gratuit';
  else if (t && t.prix_devis_centimes > 0) devis = 'payant';
  return {
    registre: e && e.registre != null ? e.registre : null,
    regime_tva: e && e.regime_tva != null ? e.regime_tva : null,
    capital,
    frais,
    majoration,
    devis,
  };
}

/* ================================================================== */
/*  LES LONGUEURS, LES CHOIX, LES LIBELLÉS                             */
/* ================================================================== */

/**
 * Les longueurs maximales, IDENTIQUES des deux côtés : le formulaire les
 * pose en `maxLength`, et `emetteur_longueurs_check`,
 * `emetteur_assurance_longueurs_check` et `tarif_frais_texte_check` les
 * tiennent en base. `telephone` (30) est tenu par `emetteur_telephone_check`.
 */
export const LONGUEUR_MAX = Object.freeze({
  emetteur: Object.freeze({
    denomination_ei: 160,
    greffe_ville: 80,
    etablissement_adresse: 200,
    siege_adresse: 200,
    etablissement_ville: 120,
    siege_ville: 120,
    telephone: 30,
    email: 254,
    mediateur_nom: 160,
    mediateur_adresse: 300,
    mediateur_site: 200,
    garantie_legale_texte: 2000,
    garantie_commerciale_texte: 2000,
    sav_texte: 1000,
    modalites_paiement_texte: 1000,
    modalites_execution_texte: 1000,
    reclamations_texte: 1000,
  }),
  emetteur_assurances: Object.freeze({
    libelle: 80,
    assureur_nom: 160,
    assureur_coordonnees: 300,
    couverture: 120,
    numero_contrat: 60,
    attestation_chemin: 300,
  }),
  /* Deux textes, deux contraintes : `tarif_frais_texte_check` et
     `tarif_decompte_texte_check` (section 47). */
  tarifs_pro: Object.freeze({ frais_deplacement_texte: 300, decompte_temps_texte: 200 }),
  /* 2b-5 (46.2 bis) : `emetteur_lieu_longueurs_check`. Le code postal n'y
     est pas : `emetteur_lieu_code_postal_check` le veut de cinq chiffres. */
  emetteur_lieux_depot: Object.freeze({ raison_sociale: 120, adresse: 200, ville: 100, libelle: 80 }),
  /* 2b-6 : `emetteur_label_longueurs_check` et
     `emetteur_sous_traitant_longueurs_check`. Le SIRET n'y est pas :
     `emetteur_sous_traitant_siret_check` le veut de quatorze chiffres ; ni
     les chemins, qu'Opus fabrique. */
  emetteur_labels: Object.freeze({ organisme: 120, intitule: 120, reference: 60 }),
  emetteur_sous_traitants: Object.freeze({ raison_sociale: 120 }),
});

/** Où l'entreprise est immatriculée. « Registre » ne désigne ici que le RCS et le RNE. */
export const REGISTRES = Object.freeze([
  Object.freeze({
    cle: 'rcs',
    libelle: 'Au registre du commerce et des sociétés (RCS)',
    aide: 'Le devis portera « RCS » suivi de la ville du greffe et de votre numéro SIREN.',
  }),
  Object.freeze({
    cle: 'rne',
    libelle: 'Au registre national des entreprises (RNE) seulement',
    aide: 'C’est le cas d’un artisan qui n’est pas commerçant : le devis portera votre numéro SIREN.',
  }),
  Object.freeze({
    cle: 'aucun',
    libelle: 'Nulle part (ni RCS ni RNE)',
    aide: 'Rare depuis 2023 : presque toutes les entreprises sont inscrites au registre national '
      + 'des entreprises.',
  }),
]);

/** La phrase posée quand seule l'option RCS est proposée (forme de catégorie 5 ou 6). */
export const REGISTRE_D_UNE_SOCIETE = 'Pour une société, commerciale ou civile, c’est le RCS.';

/** Le régime de TVA. Rien n'est coché d'avance (voir `etatInitialFormulaire`). */
export const REGIMES_TVA = Object.freeze([
  Object.freeze({
    cle: 'franchise',
    libelle: 'Franchise en base de TVA',
    aide: 'Vos devis porteront « TVA non applicable, article 293 B du CGI », sans aucune TVA.',
  }),
  Object.freeze({
    cle: 'reel',
    libelle: 'Régime réel : je facture la TVA',
    aide: 'Chaque ligne de vos devis portera son taux de TVA.',
  }),
]);

/**
 * La nature d'une assurance. « Autre » demande un libellé : il ne dit rien au client.
 *
 * Les deux NOMS viennent de `pieces-justificatives.js`, qui les porte déjà
 * pour le badge : un nom de pièce recopié ailleurs se périme sans bruit
 * (c'est ainsi que « extrait Kbis » est resté affiché à des
 * micro-entrepreneurs), et `verifier-pieces` refuse qu'on l'écrive deux
 * fois. Les CLÉS, elles, sont celles de la contrainte
 * `emetteur_assurance_nature_check` (`rc_pro`, avec un souligné).
 */
export const NATURES_ASSURANCE = Object.freeze([
  Object.freeze({ cle: 'decennale', libelle: DECENNALE.nom }),
  Object.freeze({ cle: 'rc_pro', libelle: RC_PRO.nom }),
  Object.freeze({ cle: 'autre', libelle: 'Autre assurance' }),
]);

/**
 * LES TYPES D'UN LIEU DE DÉPÔT DES DÉCHETS (2b-5, annexe A.5 du cahier) —
 * ce que la loi demande d'écrire sur le devis : le « type d'installation »
 * (D. 541-45-1 I 3°). Les CLÉS sont celles de `emetteur_lieu_type_check`
 * (section 46.2 bis), écrites en toutes lettres des deux côtés ; les
 * LIBELLÉS, ceux qui s'afficheront dans « Mon entreprise » et dans la carte
 * « Déchets » d'un devis. Aucun n'est choisi d'office. « Autre installation
 * autorisée (précisez) » demande un libellé (`emetteur_lieu_complet_check`).
 * Aucun « agréé » : Opus ne sait pas si l'installation l'est (la loi demande
 * à l'artisan de s'assurer que le repreneur est autorisé).
 */
export const TYPES_INSTALLATION = Object.freeze([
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
  Object.freeze({ cle: 'depot_entreprise', libelle: 'Dépôt de votre entreprise' }),
  Object.freeze({ cle: 'autre', libelle: 'Autre installation autorisée (précisez)' }),
]);

/**
 * LE TYPE D'UN LIEU DE DÉPÔT, tel qu'une RANGÉE le dit (2b-5) — dans « Mon
 * entreprise », en édition comme en lecture, et dans la carte « Déchets »
 * d'un devis : « Déchèterie professionnelle », et pour un type « autre », ce
 * que l'artisan a PRÉCISÉ (« Autre installation autorisée (précisez) » sur
 * une rangée ne dirait rien du lieu). Écrit UNE fois : trois rangées qui le
 * calculeraient chacune finiraient par ne plus dire la même chose. Une clé
 * inconnue (une version en avance sur l'application) se dit comme telle,
 * jamais par un libellé emprunté à un autre type.
 */
export function libelleDuTypeDeLieu(lieu) {
  if (!lieu) return '';
  if (lieu.type_installation === 'autre') return lieu.libelle || 'Autre installation';
  const t = TYPES_INSTALLATION.find((x) => x.cle === lieu.type_installation);
  return t ? t.libelle : 'Type d’installation inconnu d’Opus';
}

/**
 * Les deux libellés que l'aperçu imprime dès le 0a. Depuis 2c-2 (D16), la
 * mention de franchise vient de `mentions-devis.js` (le fichier des textes
 * IMPRIMÉS, qui n'importe rien) au lieu d'être réécrite ici : une seule
 * écriture, que `verifier-emetteur` exige. « Déplacement offert » est le
 * choix du propriétaire (18/10/2026), à la place de « Frais de
 * déplacement : non facturés ».
 */
export const LIBELLES_IMPRIMES = Object.freeze({
  franchise: MENTION_FRANCHISE,
  fraisNonFactures: 'Déplacement offert',
});

/**
 * Les métiers dont l'appartenance à une profession réglementée ne fait pas
 * de doute (R. 111-2 6°). IDENTIQUE au tableau SQL d'`emetteur_incomplet()` :
 * le contrôle compare les deux, et vérifie que chaque clé existe au
 * catalogue des métiers. La liste est à confirmer avec un juriste.
 */
export const METIERS_PROFESSION_REGLEMENTEE = Object.freeze([
  'architecte', 'geometre-expert', 'avocat-construction', 'avocat-immobilier', 'expert-comptable-btp',
]);

/* ================================================================== */
/*  CE QUE L'ON SAIT DE LA FORME JURIDIQUE                             */
/* ================================================================== */

/* LA LOGIQUE À TROIS VALEURS DE POSTGRESQL, écrite une fois.
   `emetteur_incomplet()` produit un motif seulement quand sa condition vaut
   VRAI — une condition qui vaut `null` n'en produit pas. Le miroir doit
   rendre la même chose sur les mêmes données, `null` compris : une forme
   juridique inconnue ne doit ni réclamer un capital, ni s'en dispenser par
   accident. `null` = « on ne sait pas ». */
const et3 = (...v) => (v.some((x) => x === false) ? false : v.some((x) => x == null) ? null : true);
const ou3 = (...v) => (v.some((x) => x === true) ? true : v.some((x) => x == null) ? null : false);
const egal3 = (a, b) => (a == null || b == null ? null : a === b);
const premiereLettre = (forme) => (forme == null ? null : String(forme).charAt(0));

/** `coalesce(r.est_ei, r.forme_juridique = '1000')`, en trois valeurs. */
function eiSql(r) {
  if (!r) return null;
  if (r.est_ei === true || r.est_ei === false) return r.est_ei;
  return egal3(r.forme_juridique == null ? null : String(r.forme_juridique), '1000');
}
const socSql = (r) => (r ? egal3(premiereLettre(r.forme_juridique), '5') : null);
/* LE CAPITAL N'EST DÛ QUE PAR UNE SARL OU UNE SOCIÉTÉ PAR ACTIONS
   (code de commerce, R. 123-238 3° et 4°, relu le 18/10/2026) : une SNC ou
   une SCS indique sa forme, pas son capital. Les codes de l'INSEE : 54
   (SARL), 55 et 56 (SA), 57 (SAS), 58 (SE), et les sociétés en commandite
   PAR ACTIONS 5308, 5309, 5370, 5385. Le tableau est le MÊME en SQL
   (`emetteur_incomplet`), et le contrôle compare les deux. Les coopératives
   particulières (51xx) n'y sont pas : aucun artisan n'en relève, et leur
   forme ne se lit pas dans le code. */
export const CAPITAL_DU_PREFIXES = Object.freeze(['54', '55', '56', '57', '58']);
export const CAPITAL_DU_FORMES = Object.freeze(['5308', '5309', '5370', '5385']);
const capitalDuSql = (r) => {
  if (!r || r.forme_juridique == null) return null;
  const f = String(r.forme_juridique);
  return CAPITAL_DU_PREFIXES.includes(f.slice(0, 2)) || CAPITAL_DU_FORMES.includes(f);
};
const rcsObligeSql = (r) => {
  if (!r) return null;
  const l = premiereLettre(r.forme_juridique);
  return l == null ? null : l === '5' || l === '6';
};

/** Entrepreneur individuel (une EIRL est rangée sous le même code 1000 : l'écran ne peut pas la distinguer). */
export function estEI(entreprise) {
  return eiSql(entreprise) === true;
}

/**
 * Société commerciale (catégorie INSEE 5) : le formulaire lui montre le
 * capital, et l'aperçu l'imprime s'il est écrit — une SNC « à capital
 * variable » le dit aussi (L. 231-2). Mais seules une SARL ou une société
 * par actions le DOIVENT : c'est `doitIndiquerSonCapital`.
 */
export function estSocieteCommerciale(entreprise) {
  return socSql(entreprise) === true;
}

/** SARL ou société par actions : le capital est dû sur tout devis (R. 123-238). */
export function doitIndiquerSonCapital(entreprise) {
  return capitalDuSql(entreprise) === true;
}

/** Catégorie 5 ou 6 (dont SCI, SCM, GIE, SCP d'architectes et de géomètres) : immatriculée au RCS. */
export function rcsOblige(entreprise) {
  return rcsObligeSql(entreprise) === true;
}

/**
 * IMMATRICULÉE AU RCS : la forme l'impose (catégorie 5 ou 6), ou l'artisan
 * l'a déclaré (un entrepreneur individuel commerçant). Vrai ou faux, jamais
 * « on ne sait pas » — tant que rien n'est déclaré, le motif `registre`
 * bloque de toute façon. C'est ce qui décide si l'adresse du siège est due
 * sur TOUT devis (R. 123-237, qui ne vise que le RCS) ou seulement face à
 * un particulier (`conso_`). Même expression en SQL (`n.rcs`).
 */
export function soumisAuRcs(entreprise, emetteur) {
  return (emetteur || {}).registre === 'rcs' || rcsObligeSql(entreprise) === true;
}

/* ================================================================== */
/*  LES MONTANTS — en centimes, et sans jamais un nombre à virgule     */
/* ================================================================== */

/* `versCentimes()` et `centimesLisibles()` vivent désormais dans
   `centimes.js` (lot 1 du module devis, 21/10/2026) : le chiffrage d'un
   devis s'en sert aussi, et une règle ne s'écrit qu'à UN endroit. Elles
   sont RÉEXPORTÉES d'ici, pour que tout ce qui les importait de
   `emetteur.js` — `tarifs.js`, `FicheEmetteur`, les contrôles — continue
   de les trouver sans changer une ligne. C'est la MÊME fonction, pas une
   copie : `verifier-devis` le vérifie par `===`. */
export { versCentimes, centimesLisibles } from './centimes.js';

/** La phrase du refus de « 0 » tapé dans le montant : elle renvoie à l'interrupteur. */
export const MESSAGE_ZERO_TAPE = 'Pour dire que vous ne facturez pas de déplacement, touchez « Je ne '
  + 'facture pas de frais de déplacement » ; pour des conditions sans forfait, laissez le montant vide.';

/**
 * LES FRAIS DE DÉPLACEMENT, tels que le formulaire les rend à la base.
 *
 * Trois états, et ils ne se ressemblent pas : `null` (non déclaré), `0`
 * (l'artisan a touché « Je ne facture pas de frais de déplacement »), et un
 * montant et/ou des conditions. CETTE FONCTION EST LE SEUL ENDROIT QUI ÉCRIT
 * LE 0 — et un « 0 » TAPÉ dans le montant est refusé, parce qu'à côté de
 * conditions (« gratuit jusqu'à 20 km, puis 0,50 €/km ») il ferait imprimer
 * « Déplacement offert », ce qui est faux. La base refuse le même cas
 * (`tarif_frais_zero_check`) : ici, on le refuse AVANT l'envoi.
 */
export function fraisDepuisFormulaire({ aucun, montant, texte } = {}) {
  if (aucun === true) {
    return { ok: true, valeurs: { frais_deplacement_centimes: 0, frais_deplacement_texte: null }, message: null };
  }
  const m = versCentimes(montant);
  if (!m.ok) return { ok: false, champ: 'frais_deplacement_centimes', valeurs: null, message: m.message };
  if (m.centimes === 0) {
    return { ok: false, champ: 'frais_deplacement_centimes', valeurs: null, message: MESSAGE_ZERO_TAPE };
  }
  const t = videEnNull(texte == null ? null : String(texte));
  return {
    ok: true,
    valeurs: { frais_deplacement_centimes: m.centimes, frais_deplacement_texte: t },
    message: null,
  };
}

/* Les phrases du « 0 » tapé dans les trois autres champs de tarifs. Chacune
   dit ce que le 0 aurait voulu dire, et où le dire : un interrupteur, ou
   un champ vide. */
export const MESSAGE_TAUX_ZERO = '0 € de l’heure n’est pas un taux : si vous ne travaillez qu’au '
  + 'forfait, laissez le champ vide.';
export const MESSAGE_MAJORATION_ZERO = 'Pour dire que vous ne majorez pas, touchez « Je ne majore pas '
  + 'la nuit ni le week-end ».';
export const MESSAGE_DEVIS_ZERO = 'Pour dire que vos devis sont gratuits, touchez « Mes devis sont '
  + 'gratuits ».';

/**
 * « 40 », « 40 % », « 40% », «  40  » → 40. Vide → `null` (non renseigné).
 *
 * Un entier seulement : une majoration de 40,5 % ne se lirait sur aucune
 * fiche, et un nombre à virgule n'entre pas dans un calcul de prix. Les
 * bornes (0 à 200) ne sont pas vérifiées ici : c'est le travail du miroir
 * de `tarif_majoration_check`, qui a sa phrase.
 */
export function pourcentDepuisSaisie(texte) {
  const brut = String(texte == null ? '' : texte).replace(/[\s\u00a0\u202f]/g, '').replace(/%$/, '');
  if (brut === '') return { ok: true, valeur: null, message: null };
  if (!/^\d+$/.test(brut)) {
    return { ok: false, valeur: null, message: 'Écrivez un pourcentage en chiffres, par exemple 40.' };
  }
  return { ok: true, valeur: Number(brut), message: null };
}

/**
 * LES TARIFS, tels que le formulaire les rend à la base — section 47.
 *
 *   frais       { aucun, montant, texte } — passé à `fraisDepuisFormulaire`,
 *               qui reste le seul à écrire le 0 des frais ;
 *   taux        le texte du taux horaire TTC ;
 *   decompte    le texte du décompte du temps (la base le rogne) ;
 *   majoration  { aucune, pct } ;
 *   devis       { gratuit, montant } ;
 *   affiche     l'interrupteur « Afficher mes tarifs sur ma fiche ».
 *
 * Rend `{ ok, champ, valeurs, message }` ; `valeurs` porte TOUTES les
 * colonnes écrites de `tarifs_pro`.
 *
 * CETTE FONCTION EST LE SEUL ENDROIT QUI ÉCRIT LES DEUX AUTRES 0 — la
 * majoration (« Je ne majore pas ») et le prix du devis (« Mes devis sont
 * gratuits ») ; celui des frais reste à `fraisDepuisFormulaire`, qu'elle
 * appelle. `verifier-tarifs` refuse qu'un écran en écrive un ailleurs.
 * Un 0 TAPÉ est refusé partout, avec la phrase qui renvoie à
 * l'interrupteur — et un taux horaire n'a PAS de 0 : « 0 € de l'heure »
 * donnerait une estimation « 0 – 0 € » devant une urgence. Un `null` n'est
 * pas un `0` : un champ vide reste « non déclaré ».
 */
export function tarifsDepuisFormulaire({
  frais = {}, taux = '', decompte = null, majoration = {}, devis = {}, affiche = false,
} = {}) {
  const refus = (champ, message) => ({ ok: false, champ, valeurs: null, message });

  const f = fraisDepuisFormulaire(frais || {});
  if (!f.ok) return refus(f.champ, f.message);

  const t = versCentimes(taux);
  if (!t.ok) return refus('taux_horaire_centimes', t.message);
  if (t.centimes === 0) return refus('taux_horaire_centimes', MESSAGE_TAUX_ZERO);

  const maj = majoration || {};
  let majorationPct = null;
  if (maj.aucune === true) {
    majorationPct = 0;
  } else {
    const p = pourcentDepuisSaisie(maj.pct);
    if (!p.ok) return refus('majoration_pct', p.message);
    if (p.valeur === 0) return refus('majoration_pct', MESSAGE_MAJORATION_ZERO);
    majorationPct = p.valeur;
  }

  const dev = devis || {};
  let prixDevis = null;
  if (dev.gratuit === true) {
    prixDevis = 0;
  } else {
    const d = versCentimes(dev.montant);
    if (!d.ok) return refus('prix_devis_centimes', d.message);
    if (d.centimes === 0) return refus('prix_devis_centimes', MESSAGE_DEVIS_ZERO);
    prixDevis = d.centimes;
  }

  return {
    ok: true,
    champ: null,
    valeurs: {
      ...f.valeurs,
      taux_horaire_centimes: t.centimes,
      majoration_pct: majorationPct,
      decompte_temps_texte: videEnNull(decompte == null ? null : String(decompte)),
      prix_devis_centimes: prixDevis,
      affiche: affiche === true,
    },
    message: null,
  };
}

/* ================================================================== */
/*  LES MIROIRS DES DÉCLENCHEURS — pour la démonstration seulement     */
/* ================================================================== */

/* Rognage d'un texte : espaces, tabulations et retours à la ligne aux deux
   bouts, et un texte qui ne contient que cela devient `null`. Le
   déclencheur fait la même chose — `btrim(x, E' \t\r\n')` : un champ
   multiligne fait d'un seul retour à la ligne ne doit pas compter comme une
   garantie écrite. */
function rogner(v) {
  if (v == null) return null;
  const s = String(v).replace(/^[ \t\r\n]+|[ \t\r\n]+$/g, '');
  return s === '' ? null : s;
}

const TEXTES_EMETTEUR = [
  'denomination_ei', 'registre', 'greffe_ville',
  'etablissement_adresse', 'etablissement_code_postal', 'etablissement_ville',
  'siege_adresse', 'siege_code_postal', 'siege_ville',
  'telephone', 'email', 'regime_tva',
  'mediateur_nom', 'mediateur_adresse', 'mediateur_site',
  'garantie_legale_texte', 'garantie_commerciale_texte', 'sav_texte',
  'modalites_paiement_texte', 'modalites_execution_texte', 'reclamations_texte',
  // M2 (46.1 bis) : `tient_l_emetteur()` les rogne aussi.
  'presentation_devis', 'logo_chemin',
];
const enIso = (d) => (d instanceof Date ? d : new Date(d)).toISOString();

/**
 * Miroir de `tient_l_emetteur()`. `ancien` est la ligne avant écriture
 * (`null` pour une insertion), `maintenant` l'heure de l'écriture.
 *
 * La DATE DU RÉGIME est posée ici comme en base, dans les deux branches :
 * à l'insertion si un régime est choisi ; à la mise à jour seulement s'il
 * CHANGE — sinon l'ancienne date reste. Toute date envoyée par le client
 * est ignorée : « déclaré le … » ne doit dépendre d'aucune horloge de
 * téléphone.
 */
export function nettoyerEmetteur(v, ancien = null, maintenant = new Date()) {
  const n = { ...(v || {}) };
  for (const c of TEXTES_EMETTEUR) n[c] = rogner(n[c]);
  if (n.email) n.email = n.email.toLowerCase();
  if (n.capital_variable === true) n.capital_centimes = null;
  if (n.registre !== 'rcs') {
    n.greffe_ville = null;
    n.en_liquidation = false;
    n.locataire_gerant = false;
  }
  n.en_liquidation = n.en_liquidation === true;
  n.locataire_gerant = n.locataire_gerant === true;
  n.capital_variable = n.capital_variable == null ? null : n.capital_variable === true;
  if (n.capital_centimes === undefined) n.capital_centimes = null;
  const date = n.regime_tva != null ? enIso(maintenant) : null;
  if (!ancien) n.regime_tva_declare_le = date;
  else if (n.regime_tva !== (ancien.regime_tva == null ? null : ancien.regime_tva)) n.regime_tva_declare_le = date;
  else n.regime_tva_declare_le = ancien.regime_tva_declare_le == null ? null : ancien.regime_tva_declare_le;
  n.modifie_le = enIso(maintenant);
  return n;
}

const TEXTES_ASSURANCE = [
  'nature', 'libelle', 'assureur_nom', 'assureur_coordonnees', 'couverture', 'numero_contrat',
  'valide_jusquau', 'attestation_chemin',
];

/**
 * Miroir de `tient_l_assurance()` : rognage, libellé effacé hors « autre »,
 * et `created_at` POSÉ PAR LA BASE — à la création, l'heure de l'écriture,
 * quoi que le client envoie (relecture du 18/10/2026 : une date forcée à
 * l'insertion faisait passer une assurance en tête de la liste et de
 * l'en-tête) ; ensuite, jamais récrite.
 */
export function nettoyerAssurance(a, ancien = null, maintenant = new Date()) {
  const n = { ...(a || {}) };
  for (const c of TEXTES_ASSURANCE) n[c] = rogner(n[c]);
  if (n.nature !== 'autre') n.libelle = null;
  n.created_at = ancien ? ancien.created_at : enIso(maintenant);
  return n;
}

const TEXTES_LIEU_DEPOT = ['raison_sociale', 'adresse', 'ville', 'libelle'];

/**
 * Miroir de `tient_le_lieu_de_depot()` (section 46.2 bis, étape 2b-5) :
 *   - la raison sociale, l'adresse, la commune et le libellé rognés par la
 *     classe de blancs des textes qui s'AFFICHENT, invisibles compris
 *     (`rognerTarif`, `BLANCS_TARIFS` — la base l'écrit en `chr(n)`) : ces
 *     textes s'imprimeront sur un devis ;
 *   - le CODE POSTAL par la MÊME fonction que celui de « Mon entreprise »
 *     (`rogner` : aux bouts, la petite classe — espace, tabulation, retour
 *     chariot, saut de ligne — sans toucher l'intérieur), décision T22 du
 *     cahier : le lieu appartient à « Mon entreprise », et une troisième
 *     forme de nettoyage ne serait comparée à rien ;
 *   - le libellé effacé hors du type « autre » ;
 *   - `created_at` POSÉ PAR LA BASE : à la création, l'heure de l'écriture,
 *     quoi que le client envoie ; ensuite, jamais récrite (la leçon des
 *     assurances, 18/10/2026 : une date forcée faisait passer une ligne en
 *     tête de la liste).
 * Le type n'est pas rogné : c'est une clé, que l'écran choisit dans
 * `TYPES_INSTALLATION`.
 */
export function nettoyerLieuDepot(l, ancien = null, maintenant = new Date()) {
  const n = { ...(l || {}) };
  for (const c of TEXTES_LIEU_DEPOT) n[c] = rognerTarif(n[c]);
  n.code_postal = rogner(n.code_postal);
  if (n.type_installation !== 'autre') n.libelle = null;
  n.created_at = ancien ? ancien.created_at : enIso(maintenant);
  return n;
}

const TEXTES_LABEL = ['organisme', 'intitule', 'reference'];

/**
 * Miroir de `tient_le_label()` (section 46.2 ter, étape 2b-6) :
 *   - l'organisme, l'intitulé et le numéro rognés par la classe de blancs
 *     des textes qui s'AFFICHENT, invisibles compris (`rognerTarif`,
 *     `BLANCS_TARIFS` — la base l'écrit en `chr(n)`) : ils s'imprimeront ;
 *   - le CHEMIN du certificat par la PETITE classe (`rogner` : espace,
 *     tabulation, retour chariot, saut de ligne — BASE-6, le modèle de
 *     `tient_l_assurance()`) : un chemin suivi d'une espace ne compte pas
 *     « joint » pour une autre forme, et une chaîne vide devient vide de
 *     valeur au lieu d'un refus mal dit ;
 *   - `created_at` POSÉ PAR LA BASE : à la création, l'heure de l'écriture,
 *     quoi que le client envoie ; ensuite, jamais récrite.
 * Les catégories ne sont pas rognées : ce sont des clés, que l'écran choisit
 * dans `TRAVAUX_ENERGIE`.
 */
export function nettoyerLabel(l, ancien = null, maintenant = new Date()) {
  const n = { ...(l || {}) };
  for (const c of TEXTES_LABEL) n[c] = rognerTarif(n[c]);
  n.justificatif_chemin = rogner(n.justificatif_chemin);
  n.created_at = ancien ? ancien.created_at : enIso(maintenant);
  return n;
}

/**
 * Miroir de `tient_le_sous_traitant()` (section 46.2 quater, étape 2b-6) :
 *   - le nom ou la raison sociale rogné par la classe des textes qui
 *     s'affichent (`rognerTarif`) ;
 *   - le SIRET réduit à ses CHIFFRES (« 000 480 090 00013 » se range
 *     « 00048009000013 ») — vide de valeur s'il n'en reste aucun ;
 *   - le chemin du justificatif par la petite classe (`rogner`, BASE-6) ;
 *   - les champs du label EFFACÉS quand la réponse n'est pas « Oui »
 *     (BASE-7 : garder ces valeurs sous « Non » casserait la croisée, et
 *     garderait sans usage des données d'une autre entreprise ; le
 *     formulaire le DIT avant d'enregistrer) ;
 *   - `created_at` POSÉ PAR LA BASE, comme ci-dessus.
 */
export function nettoyerSousTraitant(st, ancien = null, maintenant = new Date()) {
  const n = { ...(st || {}) };
  n.raison_sociale = rognerTarif(n.raison_sociale);
  n.label_justificatif_chemin = rogner(n.label_justificatif_chemin);
  const chiffres = n.siret == null ? '' : String(n.siret).replace(/[^0-9]/g, '');
  n.siret = chiffres === '' ? null : chiffres;
  if (n.label_detient !== true) {
    n.label_categories = null;
    n.label_valide_jusquau = null;
    n.label_justificatif_chemin = null;
  }
  n.created_at = ancien ? ancien.created_at : enIso(maintenant);
  return n;
}

/* LES BLANCS DES TARIFS : ceux de `rogner`, PLUS les caractères qu'on ne
   voit pas — l'espace insécable, les espaces de largeur nulle, le
   joint de mot et l'indicateur d'ordre des octets. Trouvé par la relecture
   du 19/10/2026 : des conditions faites d'un seul U+200B passaient
   `tarif_affiche_check` sans aucun prix (`trim()` ne le retire pas), et la
   fiche montrait aux particuliers un bloc « Ses tarifs » vide. Ces textes
   s'AFFICHENT : un tarif invisible n'est pas un tarif déclaré.
   `tient_les_tarifs()` et `tient_les_tarifs_publics()` rognent le MÊME
   jeu, et `verifier-tarifs` compare les trois écritures. */
export const BLANCS_TARIFS = ' \t\r\n\u00a0\u200b\u200c\u200d\u2060\ufeff';
const BORDS_TARIFS = new RegExp(`^[${BLANCS_TARIFS}]+|[${BLANCS_TARIFS}]+$`, 'g');
function rognerTarif(v) {
  if (v == null) return null;
  const r = String(v).replace(BORDS_TARIFS, '');
  return r === '' ? null : r;
}

/**
 * Miroir de `tient_les_tarifs()` (section 46) ET de
 * `tient_les_tarifs_publics()` (section 47) : le rognage des deux textes,
 * `affiche` qui ne vaut jamais `null`, et les montants absents qui
 * deviennent `null` — RIEN D'AUTRE.
 *
 * Il ne vide surtout pas les conditions quand le montant vaut 0 : la
 * version précédente le faisait, et un artisan qui tapait « 0 » et
 * « gratuit jusqu'à 20 km, puis 0,50 €/km » perdait ses conditions sans un
 * mot. C'est la contrainte qui refuse, avec une phrase qui dit quoi faire.
 *
 * Il ne pose PAS `affiche_le` : cette date est celle d'un geste, et seule
 * la base la pose (`clock_timestamp()`). Un miroir qui la fabriquerait
 * depuis l'horloge du téléphone dirait une date que rien ne garantit.
 */
export function nettoyerTarifs(t) {
  const n = { ...(t || {}) };
  n.frais_deplacement_texte = rognerTarif(n.frais_deplacement_texte);
  n.decompte_temps_texte = rognerTarif(n.decompte_temps_texte);
  n.affiche = n.affiche === true;
  for (const c of ['frais_deplacement_centimes', 'taux_horaire_centimes', 'majoration_pct', 'prix_devis_centimes']) {
    if (n[c] === undefined) n[c] = null;
  }
  return n;
}

/* ================================================================== */
/*  LES MIROIRS DES CONTRAINTES                                         */
/* ================================================================== */

/* Le nombre de CARACTÈRES, comme `char_length` — et non d'unités UTF-16. */
const longueur = (s) => [...String(s)].length;
const tropLong = (objet, maxima) => Object.keys(maxima)
  .find((c) => objet[c] != null && longueur(objet[c]) > maxima[c]) || null;

/* Les motifs de la section 46, recopiés. PostgreSQL : `\m…\M` sont les
   bornes d'un mot (lettres, chiffres, soulignés, accents compris) ; `~*`
   ignore la casse. */
const MOTIF_EI = /(^|[^\p{L}\p{N}_])(EI|EIRL)(?![\p{L}\p{N}_])|entrepreneur individuel/iu;
/* LA MENTION SEULE NE FAIT PAS UN NOM — relecture du 18/10/2026 : « EI »,
   « EIRL » ou « entrepreneur individuel » tout court passaient, et l'en-tête
   s'imprimait « EI ». R. 526-27 demande le NOM suivi de la mention. Une fois
   la mention retirée, il doit rester au moins DEUX caractères qui ne sont ni
   une ponctuation, ni un chiffre, ni un blanc. Les lettres accentuées de « à
   responsabilité limitée » sont écrites `.` : aucune expression ne dépend de
   la casse d'une lettre accentuée, ni ici ni dans la contrainte SQL, qui
   porte la même chose. La recherche du mot se fait par un regard en ARRIÈRE
   (sans consommer le caractère d'avant), comme `\m` en SQL. */
const MENTION_EI = /(?<![\p{L}\p{N}_])(EI|EIRL)(?![\p{L}\p{N}_])|entrepreneur individuel( . responsabilit. limit.e)?/giu;
const SEPARATEURS_NOM = /[ \t\r\n0-9,.;:'’"«»()/&+–—\u00a0\u202f-]/g;
function nomSansLaMention(nom) {
  return [...String(nom).replace(MENTION_EI, '').replace(SEPARATEURS_NOM, '')].length;
}
const MOTIF_SITE = /^(https?:\/\/)?[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+(\/\S*)?$/i;

/** `client_email_check` : une arobase qui n'est pas la première lettre, et un point dans le domaine, pas en tête. */
function emailAcceptable(email) {
  if (email == null) return true;
  const s = String(email);
  const domaine = s.split('@')[1] || '';
  return s.indexOf('@') > 0 && domaine.indexOf('.') > 0;
}

/**
 * Les contraintes des sections 46 et 47 (le lot T y ajoute celles des
 * tarifs réunis), une par NOM de la base.
 *
 * Chacune rend `null` quand la ligne passe, sinon la COLONNE fautive — pour
 * que l'écran défile jusqu'à elle. Elles reproduisent la logique de
 * PostgreSQL, `null` compris : une contrainte `check` dont l'expression vaut
 * `null` LAISSE PASSER. Elles s'appliquent à une ligne déjà nettoyée
 * (`valider*` s'en charge), comme en base, où le déclencheur `before`
 * passe avant les contraintes.
 */
export const CONTRAINTES = Object.freeze({
  emetteur: Object.freeze({
    emetteur_capital_check: (e) => (e.capital_centimes == null
      || (Number.isInteger(e.capital_centimes) && e.capital_centimes >= 1 && e.capital_centimes <= 999999999999999)
      ? null : 'capital_centimes'),
    emetteur_capital_variable_check: (e) => (e.capital_variable === true && e.capital_centimes != null
      ? 'capital_centimes' : null),
    emetteur_code_postal_check: (e) => (['etablissement_code_postal', 'siege_code_postal']
      .find((c) => e[c] != null && !/^[0-9]{5}$/.test(e[c])) || null),
    emetteur_denomination_ei_check: (e) => (e.denomination_ei == null
      || (MOTIF_EI.test(e.denomination_ei) && nomSansLaMention(e.denomination_ei) >= 2)
      ? null : 'denomination_ei'),
    emetteur_email_check: (e) => (emailAcceptable(e.email) ? null : 'email'),
    emetteur_greffe_check: (e) => {
      const ok = ou3(
        et3(egal3(e.registre, 'rcs'), e.greffe_ville != null),
        et3(e.registre !== 'rcs', e.greffe_ville == null),
      );
      return ok === false ? 'greffe_ville' : null;
    },
    emetteur_longueurs_check: (e) => tropLong(e, Object.fromEntries(Object.entries(LONGUEUR_MAX.emetteur)
      .filter(([c]) => c !== 'telephone'))),
    /* M2 (46.1 bis) : un chemin dans le dossier de SON entreprise, un
       niveau, au nom que l'application écrit. La base lit `pro_id` sur la
       LIGNE : sans `pro_id` (une ligne de formulaire), l'expression vaut
       `null` en base et LAISSE PASSER — le miroir aussi. `startsWith` puis
       une expression sur le reste : l'identifiant n'entre jamais dans une
       expression régulière. */
    emetteur_logo_chemin_check: (e) => {
      if (e.logo_chemin == null || e.pro_id == null) return null;
      const prefixe = `${String(e.pro_id)}/`;
      const chemin = String(e.logo_chemin);
      return chemin.startsWith(prefixe) && /^logo-[0-9]{13}[.](png|jpg)$/.test(chemin.slice(prefixe.length))
        ? null : 'logo_chemin';
    },
    emetteur_mediateur_check: (e) => {
      const champs = ['mediateur_nom', 'mediateur_adresse', 'mediateur_site'];
      const remplis = champs.filter((c) => e[c] != null).length;
      return remplis === 0 || remplis === 3 ? null : champs.find((c) => e[c] == null);
    },
    emetteur_mediateur_site_check: (e) => (e.mediateur_site == null || MOTIF_SITE.test(e.mediateur_site)
      ? null : 'mediateur_site'),
    /* M2 (46.1 bis) : les trois présentations de `PRESENTATIONS`
       (`devis-html.js`, que ce fichier n'importe pas : `verifier-emetteur`
       compare les trois listes). */
    emetteur_presentation_check: (e) => (e.presentation_devis == null
      || ['epure', 'classique', 'compact'].includes(e.presentation_devis) ? null : 'presentation_devis'),
    emetteur_registre_check: (e) => (e.registre == null || ['rcs', 'rne', 'aucun'].includes(e.registre)
      ? null : 'registre'),
    emetteur_telephone_check: (e) => {
      if (e.telephone == null) return null;
      const chiffres = String(e.telephone).replace(/\D/g, '').length;
      return longueur(e.telephone) <= 30 && chiffres >= 6 && chiffres <= 15 ? null : 'telephone';
    },
    emetteur_tva_check: (e) => (e.regime_tva == null || ['franchise', 'reel'].includes(e.regime_tva)
      ? null : 'regime_tva'),
  }),
  emetteur_assurances: Object.freeze({
    /* La croisée n° 2 : nature, assureur, coordonnées, couverture. Le n° de
       contrat N'Y EST PAS : aucun texte ne l'exige sur un devis, il figure
       dans l'attestation (A. 243-3). */
    emetteur_assurance_chemin_check: (a, proId) => {
      if (a.attestation_chemin == null) return null;
      const prefixe = `${String(proId)}/`;
      const reste = String(a.attestation_chemin).slice(prefixe.length);
      return String(a.attestation_chemin).startsWith(prefixe) && reste !== '' && !reste.includes('/')
        ? null : 'attestation_chemin';
    },
    emetteur_assurance_complete_check: (a) => (['nature', 'assureur_nom', 'assureur_coordonnees', 'couverture']
      .find((c) => a[c] == null) || null),
    emetteur_assurance_libelle_check: (a) => (a.nature !== 'autre' || a.libelle != null ? null : 'libelle'),
    emetteur_assurance_longueurs_check: (a) => tropLong(a, LONGUEUR_MAX.emetteur_assurances),
    emetteur_assurance_nature_check: (a) => (a.nature == null || ['decennale', 'rc_pro', 'autre'].includes(a.nature)
      ? null : 'nature'),
  }),
  /* 2b-5 (46.2 bis) : un lieu de dépôt des déchets. La CROISÉE de la loi —
     raison sociale, adresse, code postal, commune et type, tous écrits ; le
     libellé si et seulement si le type est « autre » — est UNE contrainte
     nommée, pas des `not null` (un `not null` violé rend un refus anonyme,
     sans phrase). Le type, dans la liste FERMÉE de `TYPES_INSTALLATION`. */
  emetteur_lieux_depot: Object.freeze({
    emetteur_lieu_code_postal_check: (l) => (l.code_postal == null || /^[0-9]{5}$/.test(l.code_postal)
      ? null : 'code_postal'),
    emetteur_lieu_complet_check: (l) => (['raison_sociale', 'adresse', 'code_postal', 'ville', 'type_installation']
      .find((c) => l[c] == null) || ((l.type_installation === 'autre') !== (l.libelle != null) ? 'libelle' : null)),
    emetteur_lieu_longueurs_check: (l) => tropLong(l, LONGUEUR_MAX.emetteur_lieux_depot),
    emetteur_lieu_type_check: (l) => (l.type_installation == null
      || TYPES_INSTALLATION.some((t) => t.cle === l.type_installation) ? null : 'type_installation'),
  }),
  /* 2b-6 (46.2 ter) : un signe de qualité. Les catégories : de 1 à 19 clés
     de `TRAVAUX_ENERGIE` (jamais `aucun`, qui n'existe que sur le devis),
     jamais un tableau vide (la forme `case … else false` de la base) ; le
     chemin du certificat dans le dossier de l'artisan, un niveau ; la
     CROISÉE de ce qui s'imprimera — l'organisme, l'intitulé, les travaux, la
     date de fin, tous écrits (le certificat, non : une ligne sans lui ne
     couvre rien, et la carte du devis le dit) ; les longueurs. */
  emetteur_labels: Object.freeze({
    emetteur_label_categories_check: (l) => (l.categories == null || categoriesRecevables(l.categories)
      ? null : 'categories'),
    emetteur_label_chemin_check: (l, proId) => (cheminDansSonDossier(l.justificatif_chemin, l.pro_id ?? proId)
      ? null : 'justificatif_chemin'),
    emetteur_label_complet_check: (l) => (['organisme', 'intitule', 'categories', 'valide_jusquau']
      .find((c) => l[c] == null) || null),
    emetteur_label_longueurs_check: (l) => tropLong(l, LONGUEUR_MAX.emetteur_labels),
  }),
  /* 2b-6 (46.2 quater) : un sous-traitant. La CROISÉE : l'identité écrite (le
     nom et le SIRET), et « Oui » SI ET SEULEMENT SI les travaux et la date
     sont écrits — la SECONDE barrière de « jamais labellisé sans date » (la
     première est la forme `is not true` du rang 14, CTL-7). Le SIRET :
     quatorze chiffres, sans clé de Luhn (l'exception de La Poste) — c'est
     l'écran qui refuse une clé fausse (`validerSousTraitant`). */
  emetteur_sous_traitants: Object.freeze({
    emetteur_sous_traitant_categories_check: (st) => (st.label_categories == null
      || categoriesRecevables(st.label_categories) ? null : 'label_categories'),
    emetteur_sous_traitant_chemin_check: (st, proId) => (cheminDansSonDossier(st.label_justificatif_chemin,
      st.pro_id ?? proId) ? null : 'label_justificatif_chemin'),
    emetteur_sous_traitant_complet_check: (st) => {
      const manque = ['raison_sociale', 'siret'].find((c) => st[c] == null);
      if (manque) return manque;
      const detient = st.label_detient === true;
      const dit = st.label_categories != null && st.label_valide_jusquau != null;
      if (detient === dit) return null;
      if (!detient) return 'label_detient';
      return st.label_categories == null ? 'label_categories' : 'label_valide_jusquau';
    },
    emetteur_sous_traitant_longueurs_check: (st) => tropLong(st, LONGUEUR_MAX.emetteur_sous_traitants),
    emetteur_sous_traitant_siret_check: (st) => (st.siret == null || /^[0-9]{14}$/.test(String(st.siret))
      ? null : 'siret'),
  }),
  tarifs_pro: Object.freeze({
    /* UN BLOC AFFICHÉ N'EST JAMAIS VIDE (section 47) : au moins UN prix —
       des frais (montant, « offert » ou conditions), un taux horaire ou un
       prix de devis. La majoration et le décompte modifient un taux : seuls,
       ils ne disent pas un prix. Un dépanneur au forfait peut donc afficher
       ses frais et son prix de devis sans taux horaire. */
    tarif_affiche_check: (t) => (t.affiche === true
      && t.frais_deplacement_centimes == null && t.frais_deplacement_texte == null
      && t.taux_horaire_centimes == null && t.prix_devis_centimes == null
      ? 'affiche' : null),
    tarif_decompte_texte_check: (t) => tropLong(t,
      { decompte_temps_texte: LONGUEUR_MAX.tarifs_pro.decompte_temps_texte }),
    /* 0 = « Mes devis sont gratuits », écrit par l'interrupteur seulement. */
    tarif_devis_check: (t) => (t.prix_devis_centimes == null
      || (Number.isInteger(t.prix_devis_centimes)
        && t.prix_devis_centimes >= 0 && t.prix_devis_centimes <= 100000)
      ? null : 'prix_devis_centimes'),
    tarif_frais_check: (t) => (t.frais_deplacement_centimes == null
      || (Number.isInteger(t.frais_deplacement_centimes)
        && t.frais_deplacement_centimes >= 0 && t.frais_deplacement_centimes <= 1000000)
      ? null : 'frais_deplacement_centimes'),
    /* Le texte des FRAIS seulement : avec tout `LONGUEUR_MAX.tarifs_pro`,
       un décompte trop long aurait été refusé sous le nom des frais, et
       l'écran aurait défilé jusqu'au mauvais champ. */
    tarif_frais_texte_check: (t) => tropLong(t,
      { frais_deplacement_texte: LONGUEUR_MAX.tarifs_pro.frais_deplacement_texte }),
    tarif_frais_zero_check: (t) => (t.frais_deplacement_centimes === 0 && t.frais_deplacement_texte != null
      ? 'frais_deplacement_texte' : null),
    /* 0 = « Je ne majore pas la nuit ni le week-end », par l'interrupteur
       seulement ; 200 %, la borne de la majoration du SOS (section 10). */
    tarif_majoration_check: (t) => (t.majoration_pct == null
      || (Number.isInteger(t.majoration_pct) && t.majoration_pct >= 0 && t.majoration_pct <= 200)
      ? null : 'majoration_pct'),
    /* De 1 € à 1 000 € TTC de l'heure. PAS DE 0 : la borne basse garantit
       qu'une estimation d'urgence ne vaut jamais « 0 – 0 € ». */
    tarif_taux_horaire_check: (t) => (t.taux_horaire_centimes == null
      || (Number.isInteger(t.taux_horaire_centimes)
        && t.taux_horaire_centimes >= 100 && t.taux_horaire_centimes <= 100000)
      ? null : 'taux_horaire_centimes'),
  }),
});

/* LES CATÉGORIES D'UN SIGNE DE QUALITÉ (`emetteur_label_categories_check`,
   `emetteur_sous_traitant_categories_check`) : un tableau de 1 à 19 clés de
   `TRAVAUX_ENERGIE`, sans élément vide. Un doublon passe, comme en base. */
const CLES_DES_TRAVAUX = Object.freeze(TRAVAUX_ENERGIE.map((t) => t.cle));
function categoriesRecevables(v) {
  return Array.isArray(v) && v.length >= 1 && v.length <= CLES_DES_TRAVAUX.length
    && v.every((c) => CLES_DES_TRAVAUX.includes(c));
}
/* Un chemin dans le DOSSIER de l'entreprise, à un seul niveau — le miroir de
   `chemin ~ ('^' || pro_id::text || '/[^/]+$')` ; `null` passe. */
function cheminDansSonDossier(chemin, proId) {
  if (chemin == null) return true;
  const prefixe = `${String(proId)}/`;
  const reste = String(chemin).slice(prefixe.length);
  return String(chemin).startsWith(prefixe) && reste !== '' && !reste.includes('/');
}

/* PostgreSQL vérifie les contraintes `check` d'une table dans l'ORDRE
   ALPHABÉTIQUE de leur nom, et s'arrête à la première qui refuse : c'est
   elle que nomme son message. On fait pareil, pour que la démonstration et
   la vraie base refusent la MÊME ligne avec la MÊME phrase. */
function premierRefus(table, ligne, proId) {
  const noms = Object.keys(CONTRAINTES[table]).sort();
  for (const nom of noms) {
    const champ = CONTRAINTES[table][nom](ligne, proId);
    if (champ) return { ok: false, contrainte: nom, champ };
  }
  return { ok: true, contrainte: null, champ: null };
}

/**
 * `{ ok, contrainte, champ }`, SANS message : l'écran appelle
 * `messageDeContrainte(contrainte)` (src/lib/erreurs.js), la même table de
 * phrases que celle qui traduit un refus de la vraie base.
 */
export function validerEmetteur(v) {
  return premierRefus('emetteur', nettoyerEmetteur(v), null);
}

export function validerAssurance(a, proId) {
  return premierRefus('emetteur_assurances', nettoyerAssurance(a), proId);
}

export function validerTarifs(t) {
  return premierRefus('tarifs_pro', nettoyerTarifs(t), null);
}

/* 2b-5 : un lieu de dépôt des déchets, nettoyé comme la base le nettoiera,
   puis jugé dans l'ordre de ses contraintes. */
export function validerLieuDepot(l) {
  return premierRefus('emetteur_lieux_depot', nettoyerLieuDepot(l), null);
}

/* 2b-6 : un signe de qualité, nettoyé comme la base le nettoiera, puis jugé
   dans l'ordre de ses contraintes. `proId` : l'entreprise, pour le chemin du
   certificat (celui de la ligne d'abord). */
export function validerLabel(l, proId = null) {
  return premierRefus('emetteur_labels', nettoyerLabel(l), proId);
}

/** Ce que l'écran dit d'un SIRET de sous-traitant à clé fausse (annexe A.5 ;
 *  CTL-6 : « relisez », jamais « vérifiez »). */
export const MESSAGE_SIRET_FAUX = 'Ce numéro SIRET n’est pas valable : relisez ses quatorze chiffres.';

/**
 * 2b-6 : un sous-traitant, nettoyé comme la base le nettoiera, jugé dans
 * l'ordre de ses contraintes — PUIS, si `cleSiret` (le formulaire), la clé
 * du SIRET nettoyé (`cleSiretValide`, l'exception de La Poste comprise) :
 * `{ ok: false, contrainte: null, champ: 'siret', message: MESSAGE_SIRET_FAUX }`.
 * La BASE, elle, ne vérifie aucune clé : la démonstration, qui doit refuser
 * ce que la base refuse et rien d'autre, appelle `{ cleSiret: false }`.
 */
export function validerSousTraitant(st, proId = null, { cleSiret = true } = {}) {
  const n = nettoyerSousTraitant(st);
  const refus = premierRefus('emetteur_sous_traitants', n, proId);
  if (!refus.ok || !cleSiret) return refus;
  if (!cleSiretValide(n.siret)) return { ok: false, contrainte: null, champ: 'siret', message: MESSAGE_SIRET_FAUX };
  return refus;
}

/* ================================================================== */
/*  CE QUI MANQUE — les motifs d'`emetteur_incomplet()`                */
/* ================================================================== */

/**
 * LES MOTIFS, dans l'ordre d'affichage, AU MOT PRÈS de la fonction SQL.
 *
 * `emetteur_incomplet()` rend des chaînes « cle: phrase », et c'est SA
 * phrase que l'écran affiche (`lireMotifs`) : une version de l'application
 * en retard sur la base montre quand même un motif qu'elle ne connaît pas.
 * Cette table sert au miroir de démonstration et au contrôle, qui compare
 * les deux écritures à l'octet. La section 46 de `schema.sql` reprend ces
 * phrases telles quelles.
 *
 * Ce que les phrases respectent, et que le contrôle vérifie :
 *   - « répertoire Sirene (INSEE) », jamais « registre » pour Sirene ;
 *   - « registre » seulement dans « registre du commerce et des sociétés »
 *     et « registre national des entreprises » ;
 *   - une phrase qui parle de « TVA intracommunautaire » nomme la DGFiP,
 *     jamais le répertoire ;
 *   - aucun « vérifié », « certifié » ni « agréé » ;
 *   - une obligation du code de la consommation est toujours dite « pour un
 *     devis à un particulier », et son motif porte le préfixe `conso_` ;
 *   - un choix d'Opus se dit comme tel, jamais comme la loi ;
 *   - l'apostrophe typographique ’ seulement, et aucune date interpolée.
 *
 * `section` est l'ancre de l'écran qui permet de compléter : une section du
 * formulaire, ou `entreprise` pour le bloc « Votre entreprise » (rattacher,
 * « Mettre à jour »). `null` : rien à compléter dans Opus aujourd'hui.
 */
export const MOTIFS = Object.freeze([
  Object.freeze({
    cle: 'entreprise',
    section: 'entreprise',
    phrase: 'Aucune entreprise n’est rattachée à votre compte. Un devis porte le nom, l’adresse et '
      + 'le SIRET de l’entreprise qui l’émet : le bloc « Votre entreprise » dit comment la rattacher.',
  }),
  /* LE NOM LÉGAL, quand l'entreprise n'est pas (ou pas sûrement) un
     entrepreneur individuel — un EI écrit le sien (`nom_ei`). Une identité
     ouverte par l'administration n'a que son SIREN et son SIRET, et sa
     nature est inconnue : elle réclame un nom aussi (relecture du
     18/10/2026), sinon l'écran disait « Oui » au-dessus d'un en-tête sans
     nom. D'où « le nom légal de votre entreprise », vrai dans les deux cas. */
  Object.freeze({
    cle: 'identite',
    section: 'entreprise',
    phrase: 'Le nom légal de votre entreprise manque à l’entreprise rattachée à votre compte : il '
      + 'doit figurer sur un devis. Si votre entreprise a été lue au répertoire Sirene (INSEE), '
      + '« Mettre à jour » la relit (votre SIRET vous sera redemandé) ; sinon, cela ne peut pas '
      + 'encore se corriger depuis l’application.',
  }),
  /* L'ADRESSE DE L'ÉTABLISSEMENT QUAND ELLE N'A PAS ÉTÉ TRANSMISE — deux
     motifs, qui ne s'excluent jamais l'un l'autre par erreur : ils se
     partagent `est_siege` et l'immatriculation au RCS.
     - L'établissement EST le siège ET l'entreprise est au RCS : son adresse
       est le « lieu du siège social » que le code de COMMERCE demande sur
       tous les papiers d'affaires (R. 123-237 3°). Dû sur tout devis : pas
       de préfixe.
     - Sinon : seul le code de la consommation la demande (L. 111-1,
       R. 111-1 1°) → `conso_`. R. 123-237 ne vise que « toute personne
       immatriculée » au RCS (son 2° : « la mention RCS »), dans le
       chapitre des commerçants : un artisan inscrit au seul RNE n'en
       relève pas (relu dans le texte le 18/10/2026, après une relecture
       qui avait raison contre la première version de ce lot).
     C'est le cas le plus fréquent d'une adresse non diffusée : un
     entrepreneur individuel qui travaille chez lui s'est opposé à la
     diffusion de son domicile, et son établissement est son siège. */
  Object.freeze({
    cle: 'adresse_etablissement',
    section: 'adresses',
    phrase: 'L’adresse de votre établissement, qui est aussi le siège de votre entreprise, n’a pas '
      + 'été transmise — c’est le cas quand son titulaire s’est opposé à sa diffusion. Une entreprise '
      + 'immatriculée au registre du commerce et des sociétés porte le lieu de son siège sur tous ses '
      + 'devis (code de commerce, R. 123-237) : écrivez-la. Elle ne s’affiche que sur vos devis.',
  }),
  Object.freeze({
    cle: 'conso_adresse_etablissement',
    section: 'adresses',
    phrase: 'Pour un devis à un particulier : l’adresse de votre établissement n’a pas été transmise '
      + '— c’est le cas quand son titulaire s’est opposé à sa diffusion —, et la loi demande de '
      + 'l’écrire sur le devis (code de la consommation, L. 111-1). Écrivez-la : elle ne s’affiche '
      + 'que sur vos devis.',
  }),
  Object.freeze({
    cle: 'entreprise_ancienne',
    section: 'entreprise',
    phrase: 'Votre entreprise a été lue au répertoire Sirene (INSEE) il y a plus d’un an : une '
      + 'entreprise déménagée ou cessée depuis imprimerait une identité fausse. Touchez « Mettre à '
      + 'jour » dans « Votre entreprise » pour la relire (votre SIRET vous sera redemandé). C’est une '
      + 'règle d’Opus, pas une obligation de la loi.',
  }),
  Object.freeze({
    cle: 'nom_ei',
    section: 'identite',
    phrase: 'Vous êtes entrepreneur individuel : votre devis doit porter votre nom suivi de « EI » ou '
      + 'de « entrepreneur individuel » (code de commerce, R. 526-27) ; une EIRL écrit « EIRL » ou '
      + '« entrepreneur individuel à responsabilité limitée ». Écrivez-le tel qu’il doit s’imprimer : '
      + 'Opus ne le compose pas à votre place.',
  }),
  /* Le SIÈGE, quand l'établissement ne l'est pas — même partage que
     l'établissement : au RCS, le code de commerce le demande sur tout devis
     (R. 123-237 3°) ; hors RCS, seul le code de la consommation le demande,
     face à un particulier (R. 111-1 1° : « si elle est différente, celle du
     siège social »). */
  Object.freeze({
    cle: 'adresse_siege',
    section: 'adresses',
    phrase: 'Votre établissement n’est pas le siège de votre entreprise : une entreprise '
      + 'immatriculée au registre du commerce et des sociétés porte aussi le lieu de son siège sur '
      + 'tous ses devis (code de commerce, R. 123-237). Opus ne l’a pas encore enregistrée : '
      + 'écrivez-la telle qu’elle figure sur votre extrait d’immatriculation.',
  }),
  Object.freeze({
    cle: 'conso_adresse_siege',
    section: 'adresses',
    phrase: 'Pour un devis à un particulier : votre établissement n’est pas le siège de votre '
      + 'entreprise, et la loi demande d’indiquer aussi l’adresse du siège (code de la consommation, '
      + 'R. 111-1). Opus ne l’a pas encore enregistrée : écrivez-la telle qu’elle figure sur votre '
      + 'attestation d’immatriculation.',
  }),
  Object.freeze({
    cle: 'registre',
    section: 'immatriculation',
    phrase: 'Dites où votre entreprise est immatriculée : au registre du commerce et des sociétés '
      + '(RCS) avec la ville du greffe, au registre national des entreprises (RNE) seulement, ou '
      + 'nulle part. Une entreprise immatriculée au RCS doit l’écrire sur ses devis, avec la ville '
      + 'du greffe (code de commerce, R. 123-237) : Opus a besoin de le savoir. Pour une société, '
      + 'commerciale ou civile, c’est le RCS.',
  }),
  Object.freeze({
    cle: 'capital',
    section: 'capital',
    phrase: 'Une SARL ou une société par actions (SA, SAS, société en commandite par actions) '
      + 'indique son capital social sur ses devis, ou « à capital variable » si c’est son cas (code '
      + 'de commerce, R. 123-238 et L. 231-2).',
  }),
  Object.freeze({
    cle: 'conso_telephone',
    section: 'contact',
    phrase: 'Pour un devis à un particulier : indiquez un numéro de téléphone, pour que le client '
      + 'puisse vous joindre ; la loi demande de l’écrire sur le devis (code de la consommation, '
      + 'L. 111-1).',
  }),
  Object.freeze({
    cle: 'conso_email',
    section: 'contact',
    phrase: 'Pour un devis à un particulier : indiquez une adresse e-mail de contact ; la loi demande '
      + 'des coordonnées électroniques sur le devis (code de la consommation, L. 111-1). Elle ne '
      + 's’affiche pas sur votre fiche publique.',
  }),
  Object.freeze({
    cle: 'regime_tva',
    section: 'tva',
    phrase: 'Déclarez votre régime de TVA. En franchise, vos devis porteront « TVA non applicable, '
      + 'article 293 B du CGI » ; au régime réel, la TVA de chaque ligne. Opus ne peut pas le '
      + 'deviner : votre chiffre d’affaires n’est pas dans Opus.',
  }),
  Object.freeze({
    cle: 'conso_tva_intra',
    section: 'entreprise',
    phrase: 'Pour un devis à un particulier : vous avez déclaré le régime réel, mais Opus n’a aucun '
      + 'numéro de TVA intracommunautaire pour votre entreprise : l’annuaire des entreprises '
      + '(liste de la DGFiP) ne lui en a transmis aucun, VIES n’en a reconnu aucun, et vous n’en '
      + 'avez déclaré aucun sur l’honneur. La loi demande de le communiquer au client (code de la '
      + 'consommation, R. 111-2) ; Opus l’imprime sur le devis. Si vous êtes en réalité en franchise '
      + 'en base de TVA, choisissez-la dans « TVA ». Sinon, écrivez votre numéro dans « Votre '
      + 'entreprise » : Opus le fait contrôler par VIES, le service de la Commission européenne. '
      + 'S’il le refuse, ou ne répond pas à trois contrôles en plus d’une heure, alors que vous êtes '
      + 'sûr de ce numéro, vous pourrez le déclarer sur l’honneur ; votre service des impôts des '
      + 'entreprises peut dire pourquoi VIES le refuse, et l’activer.',
  }),
  Object.freeze({
    cle: 'conso_mediateur',
    section: 'mediateur',
    phrase: 'Pour un devis à un particulier : indiquez le médiateur de la consommation auquel vous '
      + 'adhérez, avec son nom, son adresse et son site (code de la consommation, L. 111-1 et '
      + 'R. 111-1). Ce n’est pas une information à trouver : il faut adhérer à un médiateur '
      + 'référencé. Un devis à un professionnel n’en a généralement pas besoin, sauf pour un petit '
      + 'professionnel démarché hors de son activité principale.',
  }),
  Object.freeze({
    cle: 'conso_garantie_legale',
    section: 'garanties',
    phrase: 'Pour un devis à un particulier : décrivez, en vos mots, les garanties légales qui '
      + 'couvrent vos travaux ; la loi demande de les rappeler sur le devis (code de la consommation, '
      + 'L. 111-1). Opus ne rédige pas cette mention à votre place.',
  }),
  Object.freeze({
    cle: 'conso_modalites_paiement',
    section: 'conditions',
    phrase: 'Pour un devis à un particulier : indiquez vos modalités de paiement, c’est-à-dire quand '
      + 'et comment le client paie (code de la consommation, R. 111-1). L’acompte et sa date se '
      + 'fixeront sur chaque devis.',
  }),
  Object.freeze({
    cle: 'conso_modalites_execution',
    section: 'conditions',
    phrase: 'Pour un devis à un particulier : indiquez vos modalités d’exécution des travaux (code '
      + 'de la consommation, R. 111-1). Le délai, lui, s’écrira sur chaque devis.',
  }),
  Object.freeze({
    cle: 'conso_reclamations',
    section: 'conditions',
    phrase: 'Pour un devis à un particulier : indiquez comment un client peut vous adresser une '
      + 'réclamation, et comment vous la traitez (code de la consommation, R. 111-1).',
  }),
  Object.freeze({
    cle: 'frais_deplacement',
    section: 'frais',
    phrase: 'Déclarez vos frais de déplacement : un montant, vos conditions, ou « je n’en facture '
      + 'pas ». Pour un dépannage, une réparation ou un entretien chez un particulier, la loi demande '
      + 'de les écrire sur le devis quand vous en facturez (arrêté du 24 janvier 2017) ; Opus demande '
      + 'que vous le disiez pour tous vos devis, parce qu’un champ vide et « aucun » ne se '
      + 'distinguent pas.',
  }),
  Object.freeze({
    cle: 'conso_profession_reglementee',
    section: null,
    phrase: 'Votre métier est une profession réglementée : pour un devis à un particulier, la loi '
      + 'demande de communiquer au client votre titre professionnel, l’État où il vous a été délivré '
      + 'et l’ordre ou l’organisme auquel vous appartenez (code de la consommation, R. 111-2). Opus '
      + 'les imprimerait sur le devis, mais ne sait pas encore les écrire : vos devis à des '
      + 'particuliers attendront qu’il le sache.',
  }),
]);

/**
 * LE N° DE TVA RECONNU PAR VIES (section 48), OU DÉCLARÉ SUR L'HONNEUR
 * (2b-2) — la preuve, si elle vaut pour CETTE entreprise, ou null.
 *
 * Elle ne vaut que pour le SIREN de l'identité ACTIVE, comme la jointure de
 * `emetteur_incomplet()` : une preuve faite pour une autre entreprise (le
 * compte en a changé) ne prête pas son numéro. Et elle doit avoir la forme
 * d'un numéro qui DÉSIGNE ce SIREN — la base l'exige déjà ; l'écran ne
 * l'imprime pas sans l'avoir relu.
 *
 * Trois sources, comme la base (`preuve_tva_source_check`) : `vies`,
 * `essai`, et `declaration` — la déclaration sur l'honneur éteint
 * `conso_tva_intra` EXACTEMENT comme la base (sa jointure ne filtre pas la
 * source) ; sans elle, le miroir réclamerait un numéro que la base ne
 * réclame plus.
 */
export function preuveTvaPour(entreprise, preuveTva) {
  const r = entreprise || null;
  const p = preuveTva || null;
  if (!r || !p || !r.siren || p.siren !== r.siren) return null;
  if (p.source != null && !['vies', 'essai', 'declaration'].includes(p.source)) return null;
  const numero = String(p.numero || '');
  if (!FORME_TVA.test(numero) || numero.slice(4) !== r.siren) return null;
  return p;
}

/**
 * LE N° DE TVA QUI S'IMPRIME, et d'où il vient : `{ numero, origine }` ou
 * null. L'ANNUAIRE GARDE LE DERNIER MOT : quand il publie un numéro, c'est
 * lui, même si une preuve VIES existe.
 */
export function numeroTvaImprime(entreprise, preuveTva) {
  const r = entreprise || null;
  if (r && r.tva) return { numero: r.tva, origine: 'annuaire' };
  const p = preuveTvaPour(r, preuveTva);
  if (!p) return null;
  /* Une preuve « essai » est posée par le connecteur, sans aucun appel à
     VIES : elle ne se dit jamais « reconnue par VIES ». */
  if (p.source === 'essai') return { numero: p.numero, origine: 'essai', reconnu_le: p.reconnu_le || null };
  /* UNE DÉCLARATION SUR L'HONNEUR (2b-2) ne se dit jamais « reconnue » non
     plus : sa date est celle de la déclaration (`declare_le`), et
     `reconnu_le`, qui la recopie en base, n'est pas une reconnaissance. Une
     preuve `vies` qui porte une ANCIENNE déclaration (VIES a fini par
     reconnaître le numéro) reste, elle, d'origine VIES. */
  if (p.source === 'declaration') return { numero: p.numero, origine: 'declaration', declare_le: p.declare_le || null };
  return { numero: p.numero, origine: 'vies', reconnu_le: p.reconnu_le || null };
}

/** Chaque clé de motif → l'ancre de l'écran qui permet de le compléter. */
export const SECTION_DU_MOTIF = Object.freeze(Object.fromEntries(MOTIFS.map((m) => [m.cle, m.section])));

const UN_AN_MS = 365 * 24 * 3600 * 1000;
const tempsDe = (valeur) => (valeur instanceof Date ? valeur.getTime() : new Date(valeur).getTime());

/**
 * MIROIR DE DÉMONSTRATION d'`emetteur_incomplet()` — même entrée, même sortie.
 *
 * `entreprise` est l'identité ACTIVE (`retiree_le` vide), comme la jointure
 * SQL ; on peut aussi passer toutes les identités de la fiche, et seule
 * l'active compte — une identité retirée qui avait un n° de TVA ne prête
 * pas ce numéro à la suivante. `metiers` vient de la fiche pro, et c'est la
 * seule chose qu'on y lit : jamais `verifie`, jamais `entreprise` (le nom
 * public, libre). `nbAssurances` n'est plus lu pour bloquer — aucune
 * assurance n'est exigée (réponse du 18/10) — et reste accepté pour que les
 * appelants n'aient pas à changer. `preuveTva` est la ligne de
 * `preuves_tva` (section 48) : elle ne compte que pour le SIREN actif.
 *
 * Rend des chaînes « cle: phrase », dans l'ordre de `MOTIFS`.
 */
export function motifsEmetteur({
  entreprise = null, emetteur = null, tarifs = null, metiers = null, maintenant = new Date(),
  preuveTva = null,
} = {}) {
  const identites = Array.isArray(entreprise) ? entreprise : [entreprise];
  const r = identites.find((x) => x && x.retiree_le == null) || null;
  const e = emetteur || {};
  const t = tarifs || {};
  const ei = eiSql(r);
  const incomplete = (prefixe) => e[`${prefixe}_adresse`] == null || e[`${prefixe}_code_postal`] == null
    || e[`${prefixe}_ville`] == null;
  const adresseInconnue = !!r && r.adresse == null && incomplete('etablissement');
  /* Au RCS — la forme l'impose ou l'artisan l'a déclaré : l'adresse du
     siège est due sur TOUT devis (R. 123-237). Hors RCS, seulement face à un
     particulier. `soumisAuRcs` rend vrai ou faux, jamais `null`. */
  const rcs = soumisAuRcs(r, e);
  const siegeInconnu = !!r && r.est_siege === false && incomplete('siege');
  const reglemente = Array.isArray(metiers)
    ? metiers.some((m) => METIERS_PROFESSION_REGLEMENTEE.includes(m)) : null;

  const conditions = {
    entreprise: !r,
    identite: !!r && ei !== true && r.denomination == null,
    adresse_etablissement: adresseInconnue && r.est_siege === true && rcs,
    conso_adresse_etablissement: adresseInconnue && (r.est_siege !== true || !rcs),
    entreprise_ancienne: !!r && ['registre', 'essai'].includes(r.source)
      && tempsDe(r.verifie_le) < tempsDe(maintenant) - UN_AN_MS,
    nom_ei: et3(ei, e.denomination_ei == null),
    adresse_siege: siegeInconnu && rcs,
    conso_adresse_siege: siegeInconnu && !rcs,
    registre: ou3(e.registre == null, et3(rcsObligeSql(r), e.registre !== 'rcs')),
    capital: et3(capitalDuSql(r), e.capital_centimes == null, e.capital_variable !== true),
    conso_telephone: e.telephone == null,
    conso_email: e.email == null,
    regime_tva: e.regime_tva == null,
    conso_tva_intra: e.regime_tva === 'reel' && !!r && r.tva == null && !preuveTvaPour(r, preuveTva),
    conso_mediateur: e.mediateur_nom == null,
    conso_garantie_legale: e.garantie_legale_texte == null,
    conso_modalites_paiement: e.modalites_paiement_texte == null,
    conso_modalites_execution: e.modalites_execution_texte == null,
    conso_reclamations: e.reclamations_texte == null,
    frais_deplacement: t.frais_deplacement_centimes == null && t.frais_deplacement_texte == null,
    conso_profession_reglementee: reglemente,
  };
  return MOTIFS.filter((m) => conditions[m.cle] === true).map((m) => `${m.cle}: ${m.phrase}`);
}

/**
 * CE QUE LA BASE A RENDU, prêt pour l'écran : `[{ cle, phrase, conso, section }]`.
 *
 * C'est la phrase DE LA BASE qui s'affiche. Un élément mal formé ou une clé
 * inconnue s'affiche QUAND MÊME, et ne compte jamais comme « réservé au
 * particulier » : une version de l'application en retard sur la base ne
 * doit pas pouvoir faire passer un motif nouveau pour une absence de motif.
 */
export function lireMotifs(liste) {
  if (!Array.isArray(liste)) return [];
  return liste.map((brut) => {
    if (brut && typeof brut === 'object' && typeof brut.cle === 'string') return brut;
    const texte = brut == null ? '' : String(brut);
    const m = texte.match(/^([a-z_]+): ([\s\S]+)$/);
    if (!m) {
      return {
        cle: null,
        phrase: texte.trim() || 'Un élément manque, mais il n’a pas pu être lu : réessayez.',
        conso: false,
        section: null,
      };
    }
    const cle = m[1];
    const connue = Object.prototype.hasOwnProperty.call(SECTION_DU_MOTIF, cle);
    return {
      cle,
      phrase: m[2],
      conso: connue && cle.startsWith('conso_'),
      section: connue ? SECTION_DU_MOTIF[cle] : null,
    };
  });
}

/** `{ pret, pretPourPro, manque, manqueParticulier }` — ce qu'un devis peut faire aujourd'hui. */
export function etatPreparation(motifs) {
  const lus = lireMotifs(motifs);
  const manque = lus.filter((m) => !m.conso);
  const manqueParticulier = lus.filter((m) => m.conso);
  return {
    pret: lus.length === 0,
    pretPourPro: manque.length === 0,
    manque,
    manqueParticulier,
  };
}

const choses = (n) => (n > 1 ? `${n} choses` : `${n} chose`);

/**
 * LE TITRE DU BLOC « PRÊT À ÉMETTRE UN DEVIS ? ».
 *
 * `etat` vaut `charge` (lecture en cours), `echec` (la lecture a échoué) ou
 * `pret` (la base a répondu). Tout autre état est traité comme un échec.
 * UN ÉCHEC NE REND JAMAIS « OUI » : un travail qui n'a pas pu se
 * faire ne doit jamais ressembler à un travail fait — la règle de « Pour
 * moi » du 05/10. Le contrôle le fait tourner.
 *
 * `ton` : `neutre` | `echec` | `pret` | `partiel` | `manque`.
 */
export function titrePreparation(etat, motifs) {
  if (etat === 'charge') return { titre: 'Lecture de ce qui manque…', detail: null, ton: 'neutre' };
  if (etat !== 'pret') {
    return {
      titre: 'Impossible de savoir ce qui manque pour l’instant. Ce n’est pas que tout est prêt : '
        + 'réessayez.',
      detail: null,
      ton: 'echec',
    };
  }
  const p = etatPreparation(motifs);
  if (p.pret) {
    return {
      titre: 'Oui : vos informations d’entreprise sont complètes',
      detail: 'Chaque devis demandera encore ce qui lui est propre : le client, les travaux, le délai.',
      ton: 'pret',
    };
  }
  if (p.pretPourPro) {
    return {
      titre: 'Prêt pour un devis à un professionnel. Pour un particulier, il manque :',
      detail: null,
      ton: 'partiel',
    };
  }
  const total = p.manque.length + p.manqueParticulier.length;
  return {
    titre: `Il manque ${choses(total)}`,
    detail: p.manqueParticulier.length
      ? `dont ${p.manqueParticulier.length} seulement pour un devis à un particulier`
      : null,
    ton: 'manque',
  };
}

/* ================================================================== */
/*  L'EN-TÊTE TEL QU'IL S'IMPRIMERA                                    */
/* ================================================================== */

/**
 * Une ligne « à compléter », posée à la place de ce qui manque — et DEUX
 * sortes : ce qui manque à tout devis, et ce qui ne manque qu'à un devis
 * pour un particulier (le code de la consommation). Sans la seconde
 * étiquette, l'aperçu laissait croire que téléphone, médiateur ou
 * garanties manquaient aussi à un devis entre professionnels, juste sous
 * « Prêt pour un devis à un professionnel » (relecture du 18/10/2026).
 */
export const PREFIXE_MANQUE = '[à compléter : ';
export const PREFIXE_MANQUE_PARTICULIER = '[pour un particulier : ';
const aCompleter = (quoi) => `${PREFIXE_MANQUE}${quoi}]`;
const aCompleterParticulier = (quoi) => `${PREFIXE_MANQUE_PARTICULIER}${quoi}]`;
export const estUnManque = (ligne) => typeof ligne === 'string'
  && (ligne.startsWith(PREFIXE_MANQUE) || ligne.startsWith(PREFIXE_MANQUE_PARTICULIER));

const sirenLisible = (siren) => {
  const s = String(siren || '').replace(/\D/g, '');
  return s.length === 9 ? `${s.slice(0, 3)} ${s.slice(3, 6)} ${s.slice(6)}` : s;
};

/**
 * LES ADRESSES — et le répertoire gagne.
 *
 * Le format d'`entreprise_registre.adresse`, MESURÉ sur la vraie base le
 * 18/10/2026 (une entreprise active, trois booléens, sans lire l'adresse) :
 * la colonne CONTIENT déjà le code postal et la commune — c'est l'adresse
 * complète que rend l'API Recherche d'entreprises (« 12 RUE … 13410
 * LAMBESC »). La démonstration, elle, range la rue seule. Les deux formats
 * sont gérés : quand le code postal figure dans l'adresse, on la coupe là ;
 * sinon on ajoute « code postal + commune ».
 *
 * L'adresse saisie dans `emetteur` ne sert QUE quand le répertoire ne la
 * donne pas. Quand il la donne, c'est lui qui s'imprime, partout.
 */
export function adresseImprimee(entreprise, emetteur) {
  const r = entreprise || null;
  const e = emetteur || {};
  let etablissement = [];
  if (r && r.adresse) {
    const adresse = String(r.adresse).trim();
    const cp = r.code_postal ? String(r.code_postal) : null;
    const i = cp ? adresse.lastIndexOf(cp) : -1;
    if (i > 0) {
      etablissement = [adresse.slice(0, i).replace(/[\s,]+$/, ''), adresse.slice(i).trim()];
    } else if (i === 0) {
      etablissement = [adresse];
    } else {
      const commune = r.commune ? String(r.commune) : '';
      const finit = commune && adresse.toLowerCase().endsWith(commune.toLowerCase());
      const derniere = finit ? '' : [cp, commune].filter(Boolean).join(' ');
      etablissement = [adresse, derniere].filter(Boolean);
    }
  } else if (e.etablissement_adresse && e.etablissement_code_postal && e.etablissement_ville) {
    etablissement = [e.etablissement_adresse, `${e.etablissement_code_postal} ${e.etablissement_ville}`];
  }
  let siege = null;
  if (r && r.est_siege !== true && e.siege_adresse && e.siege_code_postal && e.siege_ville) {
    siege = [e.siege_adresse, `${e.siege_code_postal} ${e.siege_ville}`];
  }
  return { etablissement, siege };
}

/**
 * LA SOURCE DE L'IDENTITÉ, imprimée en petit sous l'en-tête.
 *
 * C'est la date de CONSULTATION du répertoire (`verifie_le`), jamais une
 * « date de vérification » : ce mot appartient au badge. La Licence
 * Ouverte demande la source et la date de mise à jour de la fiche. Le n° de
 * TVA de l'annuaire a une autre source, la liste de la DGFiP, réutilisée
 * sous Licence Ouverte : la ligne la dit dès qu'il est imprimé.
 *
 * UN NUMÉRO RECONNU PAR VIES NE PORTE PAS SA PROVENANCE SUR LE DEVIS
 * (relecture du 20/10/2026). R. 111-2 demande le numéro, pas d'où il vient ;
 * aucune licence n'oblige à citer VIES ; et son avertissement juridique
 * interdit de retransmettre son contenu au-delà de ce qu'il faut à
 * l'utilisateur pour ses propres factures, la Commission « n'assumant
 * aucune responsabilité » sur des données qui viennent des administrations
 * fiscales. La date du contrôle reste dans « Mon entreprise » et dans
 * l'export. Une preuve d'ESSAI, elle, se dit pour ce qu'elle est.
 *
 * Un numéro DÉCLARÉ sur l'honneur (2b-2) ne porte pas non plus sa
 * provenance : rien sur le devis ne dit que VIES ne le reconnaît pas — Opus
 * le dit à l'artisan SEUL, dans « Mon entreprise » (PLAN-DEVIS 10.19).
 *
 * Une identité ouverte par l'administration (`administration`) ne vient
 * pas du répertoire : seule la source du n° de TVA s'imprime, s'il y en a
 * une à dire.
 */
export function ligneSource(entreprise, preuveTva = null) {
  const r = entreprise || null;
  if (!r) return null;
  const tva = numeroTvaImprime(r, preuveTva);
  let sourceTva = null;
  if (tva && tva.origine === 'annuaire') sourceTva = 'n° de TVA : liste de la DGFiP, par l’annuaire des entreprises';
  if (tva && tva.origine === 'essai') sourceTva = 'n° de TVA : preuve d’essai posée par Opus, non soumise à VIES';
  if (!['registre', 'essai'].includes(r.source)) {
    return sourceTva ? `N${sourceTva.slice(1)}` : null;
  }
  const maj = dateFrancaise(r.maj_insee);
  const vu = dateFrancaise(r.verifie_le);
  return 'Identité : répertoire Sirene (INSEE), '
    + (maj ? `fiche mise à jour le ${maj}` : 'date de mise à jour non publiée')
    + (vu ? `, consultée le ${vu}` : '')
    + (sourceTva ? ` ; ${sourceTva}` : '');
}

const libelleNature = (a) => {
  if (a.nature === 'autre') return a.libelle || 'Autre assurance';
  const n = NATURES_ASSURANCE.find((x) => x.cle === a.nature);
  return n ? n.libelle : 'Assurance';
};

/**
 * L'ORDRE D'IMPRESSION DES ASSURANCES (2c-1, §3.6) : par la date de création,
 * comparée PAR POINTS DE CODE, puis par l'identifiant. `localeCompare`
 * dépend de la langue et du moteur — la critique du cahier a mesuré deux
 * rangements différents de « …00+00:00 » et « …00.5+00:00 » — : la page d'un
 * aperçu ne doit pas changer d'ordre selon le téléphone. Une copie : la liste
 * reçue n'est jamais réordonnée.
 */
function parPointsDeCode(a, b) {
  if (a < b) return -1;
  return a > b ? 1 : 0;
}
export function assurancesDansLOrdre(assurances) {
  return [...(assurances || [])].sort((x, y) => parPointsDeCode(String(x.created_at || ''), String(y.created_at || ''))
    || parPointsDeCode(String(x.id == null ? '' : x.id), String(y.id == null ? '' : y.id)));
}

/**
 * L'EN-TÊTE DU DEVIS, LIGNE PAR LIGNE, AVEC CE QUE CHAQUE LIGNE EST (2c-1,
 * D7, C-m3) : `{ identite, mentions, source }`, chaque ligne
 * `{ texte, genre, cle, quoi }` :
 *   - `genre` dit CE QUE la ligne dit (`nom`, `adresse_etablissement`,
 *     `telephone`, `assurance`, `modalites_paiement`, `frais`…) : c'est par
 *     lui que l'aperçu range une ligne dans son bloc, jamais par son texte ;
 *   - `cle` n'existe que pour une ligne qui MANQUE : la clé du motif
 *     d'`emetteur_incomplet()` qu'elle montre (`conso_telephone`…), pour que
 *     l'aperçu ne garde, pour un client professionnel, que ce que la liste
 *     compte (`mentionComptee`) ; `quoi` est ce qui manque, en mots ;
 *   - une ligne `assurance` porte aussi `assurance` : sa nature (la clé),
 *     son libellé (une « autre » assurance) et sa fin de validité
 *     (`valideJusquau`), pour que l'aperçu dise une attestation échue (D8) ;
 *   - `seulementSurLeDevis` : une ligne que la PAGE d'un devis montre et que
 *     l'aperçu de « Mon entreprise » ne montre pas — la seule aujourd'hui :
 *     une société qui doit être au RCS et a déclaré le RNE ou « aucun
 *     registre » (le motif `registre` est allumé, la page le dit à sa place).
 *
 * C'est la LOGIQUE de l'en-tête, écrite une fois ; `enteteImprime` la lit, et
 * rend EXACTEMENT ce qu'il rendait avant 2c-1 (comparé, au caractère près,
 * aux sorties figées avant la refonte, cahier §1.4 étape 0).
 */
export function enteteImprimeDetaille({
  entreprise = null, emetteur = null, assurances = [], tarifs = null, preuveTva = null,
} = {}) {
  const r = entreprise || null;
  const e = emetteur || {};
  const t = tarifs || {};
  const identite = [];
  const mentions = [];
  const ligne = (texte, genre) => ({ texte, genre, cle: null, quoi: null });
  const manque = (quoi, genre, cle) => ({ texte: aCompleter(quoi), genre, cle, quoi });
  const manqueParticulier = (quoi, genre, cle) => ({ texte: aCompleterParticulier(quoi), genre, cle, quoi });
  /* Même partage que les motifs : au RCS, l'adresse du siège est due sur
     tout devis ; hors RCS, seulement face à un particulier. */
  const rcs = soumisAuRcs(r, e);
  if (!r) {
    identite.push(manque('l’entreprise rattachée à votre compte', 'nom', 'entreprise'));
  } else if (estEI(r)) {
    identite.push(e.denomination_ei ? ligne(e.denomination_ei, 'nom') : manque('votre nom suivi de « EI »', 'nom', 'nom_ei'));
  } else {
    /* Une société, ou une entreprise de nature INCONNUE (ouverte par
       l'administration, SIREN et SIRET seuls) : le motif `identite` la
       réclame, et l'aperçu ne dit « société » que quand c'en est une. */
    /* Une ligne « à compléter » est TOUJOURS une ligne à elle : l'écran la
       repère à son début (`estUnManque`), et un manque collé au milieu
       d'une phrase passerait inaperçu. */
    const forme = formeCourte(r.forme_juridique);
    let capital = '';
    let capitalManque = false;
    if (estSocieteCommerciale(r)) {
      if (e.capital_variable === true) capital = ' à capital variable';
      else if (e.capital_centimes != null) capital = ` au capital de ${centimesLisibles(e.capital_centimes)}`;
      else capitalManque = doitIndiquerSonCapital(r);
    }
    if (r.denomination) {
      identite.push(ligne(`${r.denomination}${forme ? ` — ${forme}` : ''}${capital}`, 'nom'));
    } else {
      identite.push(manque(eiSql(r) === false ? 'la dénomination de votre société' : 'le nom légal de votre entreprise',
        'nom', 'identite'));
      if (forme) identite.push(ligne(`${forme}${capital}`, 'forme'));
    }
    if (capitalManque) identite.push(manque('votre capital social', 'capital', 'capital'));
  }
  if (r && r.nom_commercial && r.nom_commercial !== r.denomination) {
    identite.push(ligne(`Nom commercial : ${r.nom_commercial}`, 'nom_commercial'));
  }

  if (r) {
    const adr = adresseImprimee(r, e);
    if (adr.etablissement.length) identite.push(...adr.etablissement.map((x) => ligne(x, 'adresse_etablissement')));
    else if (r.est_siege === true && rcs) {
      identite.push(manque('l’adresse de votre établissement', 'adresse_etablissement', 'adresse_etablissement'));
    } else {
      identite.push(manqueParticulier('l’adresse de votre établissement', 'adresse_etablissement', 'conso_adresse_etablissement'));
    }
    if (adr.siege) identite.push(ligne(`Siège : ${adr.siege.join(', ')}`, 'adresse_siege'));
    else if (r.est_siege === false) {
      identite.push(rcs ? manque('l’adresse du siège', 'adresse_siege', 'adresse_siege')
        : manqueParticulier('l’adresse du siège', 'adresse_siege', 'conso_adresse_siege'));
    }
    if (r.siret) identite.push(ligne(`SIRET ${formaterSiret(r.siret)}`, 'siret'));
  }

  if (e.registre === 'rcs' && !e.greffe_ville) {
    identite.push(manque('la ville du greffe', 'registre', 'registre'));
  } else if (e.registre === 'rcs') {
    let texte = `RCS ${e.greffe_ville}${r ? ` ${sirenLisible(r.siren)}` : ''}`;
    if (e.en_liquidation === true) texte += ' — en liquidation';
    if (e.locataire_gerant === true) texte += ' — locataire-gérant';
    identite.push(ligne(texte, 'registre'));
  } else if (e.registre === 'rne') {
    identite.push(ligne(r ? `RNE · SIREN ${sirenLisible(r.siren)}` : 'RNE', 'registre'));
  } else if (e.registre == null) {
    identite.push(manque('où votre entreprise est immatriculée', 'registre', 'registre'));
  }
  /* UNE SOCIÉTÉ QUI DOIT ÊTRE AU RCS et a déclaré le RNE ou « aucun
     registre » : le motif `registre` est allumé (`emetteur_incomplet()`),
     et la page d'un devis doit le montrer à sa place (2c-1, §4.2 bis).
     L'aperçu de « Mon entreprise » ne l'a jamais montré : la ligne lui est
     cachée (`seulementSurLeDevis`), et `enteteImprime` ne change pas. */
  if (r && (e.registre === 'rne' || e.registre === 'aucun') && rcsObligeSql(r) === true) {
    identite.push({ ...manque('où votre entreprise est immatriculée', 'registre', 'registre'), seulementSurLeDevis: true });
  }

  /* LE N° DE TVA S'IMPRIME DÈS QU'IL EXISTE, quel que soit le régime :
     R. 111-2 5° vise tout assujetti identifié, et un franchisé peut avoir
     un numéro. En franchise, la mention 293 B s'ajoute, elle ne le remplace
     pas. Celui de l'annuaire d'abord ; sinon celui que VIES a reconnu
     (section 48), pour le SIREN actif seulement. */
  const tva = numeroTvaImprime(r, preuveTva);
  if (tva) identite.push(ligne(`N° de TVA intracommunautaire : ${tva.numero}`, 'tva_numero'));
  if (e.regime_tva === 'franchise') identite.push(ligne(LIBELLES_IMPRIMES.franchise, 'tva_regime'));
  else if (e.regime_tva == null) identite.push(manque('votre régime de TVA', 'tva_regime', 'regime_tva'));
  else if (e.regime_tva === 'reel' && r && !tva) {
    identite.push(manqueParticulier('votre numéro de TVA intracommunautaire', 'tva_numero', 'conso_tva_intra'));
  }

  identite.push(e.telephone ? ligne(`Tél. ${e.telephone}`, 'telephone')
    : manqueParticulier('votre téléphone', 'telephone', 'conso_telephone'));
  identite.push(e.email ? ligne(`E-mail : ${e.email}`, 'email')
    : manqueParticulier('votre adresse e-mail', 'email', 'conso_email'));

  for (const a of assurancesDansLOrdre(assurances)) {
    mentions.push({
      ...ligne(`${libelleNature(a)} — ${a.assureur_nom}, ${a.assureur_coordonnees}. `
        + `Couverture : ${a.couverture}${a.numero_contrat ? `. Contrat n° ${a.numero_contrat}` : ''}`, 'assurance'),
      assurance: Object.freeze({
        nature: a.nature ?? null,
        libelle: a.libelle ?? null,
        valideJusquau: a.valide_jusquau == null ? null : String(a.valide_jusquau),
      }),
    });
  }
  mentions.push(e.mediateur_nom
    ? ligne(`Médiateur de la consommation : ${e.mediateur_nom}, ${e.mediateur_adresse}, ${e.mediateur_site}`, 'mediateur')
    : manqueParticulier('votre médiateur de la consommation', 'mediateur', 'conso_mediateur'));
  mentions.push(e.garantie_legale_texte
    ? ligne(`Garantie légale : ${e.garantie_legale_texte}`, 'garantie_legale')
    : manqueParticulier('vos garanties légales', 'garantie_legale', 'conso_garantie_legale'));
  if (e.garantie_commerciale_texte) {
    mentions.push(ligne(`Garantie commerciale : ${e.garantie_commerciale_texte}`, 'garantie_commerciale'));
  }
  if (e.sav_texte) mentions.push(ligne(`Service après-vente : ${e.sav_texte}`, 'sav'));
  mentions.push(e.modalites_paiement_texte
    ? ligne(`Modalités de paiement : ${e.modalites_paiement_texte}`, 'modalites_paiement')
    : manqueParticulier('vos modalités de paiement', 'modalites_paiement', 'conso_modalites_paiement'));
  mentions.push(e.modalites_execution_texte
    ? ligne(`Modalités d’exécution : ${e.modalites_execution_texte}`, 'modalites_execution')
    : manqueParticulier('vos modalités d’exécution', 'modalites_execution', 'conso_modalites_execution'));
  mentions.push(e.reclamations_texte
    ? ligne(`Réclamations : ${e.reclamations_texte}`, 'reclamations')
    : manqueParticulier('le traitement des réclamations', 'reclamations', 'conso_reclamations'));

  if (t.frais_deplacement_centimes === 0) {
    mentions.push(ligne(LIBELLES_IMPRIMES.fraisNonFactures, 'frais'));
  } else if (t.frais_deplacement_centimes != null) {
    mentions.push(ligne(`Frais de déplacement : ${centimesLisibles(t.frais_deplacement_centimes)}`
      + (t.frais_deplacement_texte ? ` — ${t.frais_deplacement_texte}` : ''), 'frais'));
  } else if (t.frais_deplacement_texte) {
    mentions.push(ligne(`Frais de déplacement : ${t.frais_deplacement_texte}`, 'frais'));
  } else {
    mentions.push(manque('vos frais de déplacement', 'frais', 'frais_deplacement'));
  }

  return { identite, mentions, source: ligneSource(r, preuveTva) };
}

/**
 * L'EN-TÊTE DU DEVIS, tel qu'il s'imprimera : `{ identite, mentions, source, manques }`.
 *
 * Les noms sont ceux de la base, pour que le lot 2 lui passe l'instantané
 * figé au moment de la remise. Ce qui manque s'imprime À SA PLACE,
 * « [à compléter : …] », et les mots portent l'information, pas la
 * couleur. JAMAIS imprimé : le badge, une juridiction, le mot « vérifié »,
 * le nom brut du répertoire, « garantie contractuelle », « extension de
 * garantie ». Aucune assurance n'est réclamée : celles qui sont déclarées
 * s'impriment, aucune ligne « à compléter » n'en tient lieu.
 *
 * Depuis 2c-1, elle LIT `enteteImprimeDetaille` (la logique) et rend les
 * mêmes chaînes qu'avant, au caractère près — l'aperçu de « Mon entreprise »
 * ne change pas ; les lignes `seulementSurLeDevis` ne s'y montrent pas.
 */
export function enteteImprime({
  entreprise = null, emetteur = null, assurances = [], tarifs = null, preuveTva = null,
} = {}) {
  const d = enteteImprimeDetaille({ entreprise, emetteur, assurances, tarifs, preuveTva });
  const montree = (l) => !l.seulementSurLeDevis;
  const identite = d.identite.filter(montree);
  const mentions = d.mentions.filter(montree);
  return {
    identite: identite.map((l) => l.texte),
    mentions: mentions.map((l) => l.texte),
    source: d.source,
    manques: [...identite, ...mentions].filter((l) => l.quoi != null).map((l) => l.quoi),
  };
}

/** Le SIRET tel que l'en-tête l'imprime (« 123 456 789 00012 ») : la même
 *  écriture pour le SIRET d'un CLIENT sur la page de l'aperçu (2c-1). */
export { formaterSiret };

/* ================================================================== */
/*  LES AVIS — ce qui mérite d'être dit, et ne bloque rien             */
/* ================================================================== */

/**
 * « À LA SIGNATURE », repéré sur des LIMITES DE MOT.
 *
 * Ne sert qu'à un avis. La version précédente était une contrainte de la
 * base, et elle refusait « … au plus tôt le 8e jour après la signature » :
 * le « a » final de « la » suffisait. C'est pourtant la formule à
 * conseiller. Le détecteur exige donc une préposition ENTIÈRE (« à »,
 * « dès », « lors de ») suivie directement de « la signature », « la
 * commande » ou « l'acceptation ».
 */
export const A_LA_SIGNATURE = Object.freeze([
  /(^|[^\p{L}])(à|a)\s+(la\s+)?(signature|commande)(?!\p{L})/iu,
  /(^|[^\p{L}])dès\s+(la\s+|l['’]\s*)?(signature|commande|acceptation)(?!\p{L})/iu,
  /(^|[^\p{L}])lors\s+de\s+la\s+signature(?!\p{L})/iu,
  /(^|[^\p{L}])(à|a)\s+l['’]\s*acceptation(?!\p{L})/iu,
]);

export function parleDUnPaiementALaSignature(texte) {
  if (texte == null) return false;
  return A_LA_SIGNATURE.some((r) => r.test(String(texte)));
}

/* « aujourd'hui » en AAAA-MM-JJ, au jour LOCAL : une attestation valable
   jusqu'au 18 l'est encore toute la journée du 18, quelle que soit l'heure
   UTC. Les dates se comparent comme des chaînes, la leçon du 04/10. */
function jourLocal(valeur) {
  if (typeof valeur === 'string' && /^\d{4}-\d{2}-\d{2}/.test(valeur)) return valeur.slice(0, 10);
  const d = valeur instanceof Date ? valeur : new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/**
 * UNE ATTESTATION JOINTE : son chemin est ÉCRIT. C'est la règle de
 * `tient_l_assurance()` (`btrim(…, E' \t\r\n')` ramène à `null` un chemin fait
 * seulement d'espaces, de tabulations et de retours à la ligne), donc celle de
 * `rogner` ci-dessus — et celle de `cheminEcrit` dans `devis.js`, qui décide
 * si une décennale est « jointe » pour le rang 11. Elle est écrite ici une
 * seconde fois, et pas importée : `devis.js` n'est pas dans la liste fermée
 * des imports de ce fichier ; `verifier-emetteur` compare les deux écritures
 * et les fait tourner sur les mêmes chemins. Un chemin écrit dit qu'un
 * fichier est désigné, pas qu'il existe (2c le vérifiera).
 */
export function attestationJointe(a) {
  return rogner(a ? a.attestation_chemin : null) !== null;
}

/**
 * L'ÉTAT D'UNE ASSURANCE, sur SA ligne dans « Mon entreprise » (2b-3,
 * cahier §3.2 et §3.9) : « Valable jusqu'au JJ/MM/AAAA » ; « Sans date de
 * fin » ; « Expirée le JJ/MM/AAAA ». Comparée au jour LOCAL du téléphone
 * (`jourLocal`), comme une CHAÎNE. La base, elle, juge l'attestation d'un
 * devis au jour de PARIS (49.9) : outre-mer, entre minuit à Paris et minuit
 * local, les deux peuvent différer quelques heures — dit au cahier, noté
 * dans `A-FAIRE`.
 *
 * « Valable » parle de la DATE seulement. Pour une DÉCENNALE sans fichier
 * joint (`attestationJointe`), la ligne commence donc par « Attestation non
 * jointe · », puis l'état de la date en minuscule : « Attestation non jointe ·
 * valable jusqu'au JJ/MM/AAAA ». Relecture de 2b-3, E1 et P7 : c'est cet
 * écran qu'ouvre le bouton du point « Joignez … votre attestation décennale »,
 * et l'avis `decennale_sans_attestation` ne s'affiche qu'en LECTURE ; ici,
 * en édition, « Valable jusqu'au … » seul laissait croire l'attestation en
 * ordre. Une autre assurance, ou une décennale jointe : rien ne change.
 */
export function etatDeLAssurance(a, jour = jourLocal(new Date())) {
  const fin = a && a.valide_jusquau != null ? String(a.valide_jusquau).match(/^(\d{4}-\d{2}-\d{2})/) : null;
  const nonJointe = !!a && a.nature === 'decennale' && !attestationJointe(a);
  if (!fin) return nonJointe ? 'Attestation non jointe · sans date de fin' : 'Sans date de fin';
  const auJour = jourLocal(jour);
  const date = dateFrancaise(fin[1]);
  if (fin[1] >= auJour) return nonJointe ? `Attestation non jointe · valable jusqu’au ${date}` : `Valable jusqu’au ${date}`;
  return nonJointe ? `Attestation non jointe · expirée le ${date}` : `Expirée le ${date}`;
}

/* ================================================================== */
/*  LES SIGNES DE QUALITÉ ET LES SOUS-TRAITANTS, LIGNE PAR LIGNE (2b-6) */
/* ================================================================== */

/** Le libellé d'un travail d'économies d'énergie (sa clé), tel que la carte
 *  du devis et « Mon entreprise » l'écrivent ; `null` pour une clé inconnue. */
export function libelleDuTravail(cle) {
  const t = TRAVAUX_ENERGIE.find((x) => x.cle === cle);
  return t ? t.libelle : null;
}

/* La date de fin d'une ligne, « AAAA-MM-JJ », ou `null` : comparée comme une
   CHAÎNE au jour, jamais par `new Date(…)` (la leçon des dates de la Place
   des pros). */
function finDeLaLigne(v) {
  const m = v == null ? null : String(v).match(/^(\d{4}-\d{2}-\d{2})/);
  return m ? m[1] : null;
}

/**
 * L'ÉTAT D'UN SIGNE DE QUALITÉ, sur SA ligne dans « Mon entreprise » (T26,
 * annexe A.5) — `'valable'`, `'sans_certificat'` ou `'expire'`, au jour
 * LOCAL du téléphone (`jourLocal`, comme les assurances ; la base juge au
 * jour de Paris) :
 *   - `'expire'` : la date de fin est passée (ou absente), certificat joint
 *     ou non ;
 *   - `'sans_certificat'` : valable, mais son certificat n'est pas joint (le
 *     chemin n'est pas ÉCRIT, la règle de `rogner`) ;
 *   - `'valable'` : valable, certificat joint.
 * Elle dit d'UNE ligne ce que `etatsDesTravaux` (`devis.js`) dit d'un
 * travail que cette seule ligne porte : `verifier-emetteur` les fait tourner
 * d'accord sur un même jeu (CTL-8) — `valable` ↔ `couvert`, et les deux
 * autres à l'identique. Ce fichier n'importe pas `devis.js` : c'est le
 * contrôle qui tient les deux écritures ensemble.
 */
export function etatDuLabel(label, jour = jourLocal(new Date())) {
  const fin = finDeLaLigne(label ? label.valide_jusquau : null);
  if (fin === null || fin < jourLocal(jour)) return 'expire';
  return rogner(label ? label.justificatif_chemin : null) === null ? 'sans_certificat' : 'valable';
}

/** Ce que la ligne d'un signe de qualité DIT de son état (annexe A.5 ;
 *  DROIT-16 : « Fin de validité dépassée », jamais « Expiré depuis le », qui
 *  se trompait d'un jour). Une ligne sans date (la base n'en range aucune)
 *  dit seulement que sa fin est dépassée. */
export function libelleEtatDuLabel(label, jour = jourLocal(new Date())) {
  const etat = etatDuLabel(label, jour);
  const fin = finDeLaLigne(label ? label.valide_jusquau : null);
  const date = fin ? dateFrancaise(fin) : null;
  if (etat === 'valable') return `Valable jusqu’au ${date}`;
  if (etat === 'sans_certificat') return `Certificat non joint · valable jusqu’au ${date}`;
  return date ? `Fin de validité dépassée (valable jusqu’au ${date})` : 'Fin de validité dépassée';
}

/**
 * COMBIEN DE TRAVAUX UN SIGNE DE QUALITÉ COUVRE, sur SA ligne dans « Mon
 * entreprise » — « 1 travail couvert », « 3 travaux couverts » (décision du
 * propriétaire du 24/11/2026, relecture 2b-6, ÉCRAN-7 : le NOMBRE, pas les
 * libellés — les dix-neuf joints font plus de mille caractères). Une ligne
 * À ELLE, sous l'intitulé : la ligne d'état (`libelleEtatDuLabel`) ne change
 * pas.
 * Les catégories DISTINCTES de la liste fermée (`TRAVAUX_ENERGIE`) — un
 * doublon, que la base laisse passer, ne compte qu'une fois. Et `null`, la
 * ligne se TAIT, dans tout autre cas, parce qu'un nombre faux ne doit
 * jamais s'afficher :
 *   - aucune catégorie (`null`, pas une liste, une liste vide) : la base ne
 *     range pas un signe sans travaux (`emetteur_label_complet_check`), et
 *     le formulaire ne l'envoie pas — « 0 travail couvert » serait faux sur
 *     un signe qu'on n'aurait pas lu en entier ;
 *   - une catégorie INCONNUE de cette version d'Opus (une clé ajoutée
 *     demain à la liste, lue par une application en retard ; la base la
 *     refuse aujourd'hui, `emetteur_label_categories_check`) : compter les
 *     seules connues dirait MOINS que le signe ne couvre.
 */
export function travauxCouvertsDuLabel(label) {
  const liste = label ? label.categories : null;
  if (!Array.isArray(liste) || liste.length === 0) return null;
  if (!liste.every((c) => typeof c === 'string' && CLES_DES_TRAVAUX.includes(c))) return null;
  const n = new Set(liste).size;
  return n > 1 ? `${n} travaux couverts` : '1 travail couvert';
}

/**
 * L'ÉTAT D'UN SOUS-TRAITANT, sur SA ligne dans « Mon entreprise » (annexe
 * A.5) — `'detient'`, `'justificatif'`, `'expire'`, `'non'` ou `'a_dire'`,
 * au jour LOCAL :
 *   - `'a_dire'` : la question de son label n'a pas de réponse ;
 *   - `'non'` : il ne détient pas de label ;
 *   - `'expire'` : « Oui », mais la date de fin est passée (ou absente) ;
 *   - `'justificatif'` : « Oui », valable, mais le justificatif n'est pas
 *     joint (réponse P13 du 24/11 : il est exigé) ;
 *   - `'detient'` : « Oui », valable, justificatif joint.
 * `'detient'` et `'non'` sont EXACTEMENT les cas où `sousTraitantComplet`
 * (`devis.js`) le dit complet — l'identité, elle, est garantie par la
 * contrainte de la table, et ni l'un ni l'autre ne la juge (la parité avec
 * le rang 14) : `verifier-emetteur` les fait tourner d'accord (CTL-8).
 */
export function etatDuSousTraitant(st, jour = jourLocal(new Date())) {
  if (!st || (st.label_detient !== true && st.label_detient !== false)) return 'a_dire';
  if (st.label_detient === false) return 'non';
  const fin = finDeLaLigne(st.label_valide_jusquau);
  if (fin === null || fin < jourLocal(jour)) return 'expire';
  return rogner(st.label_justificatif_chemin) === null ? 'justificatif' : 'detient';
}

/** Ce que la ligne d'un sous-traitant DIT de son label (annexe A.5). */
export function libelleEtatDuSousTraitant(st, jour = jourLocal(new Date())) {
  const etat = etatDuSousTraitant(st, jour);
  const fin = finDeLaLigne(st ? st.label_valide_jusquau : null);
  const date = fin ? dateFrancaise(fin) : null;
  if (etat === 'detient') return `Détient un label RGE · valable jusqu’au ${date}`;
  if (etat === 'justificatif') return 'Label RGE déclaré · justificatif non joint';
  if (etat === 'expire') {
    return date ? `Label RGE : fin de validité dépassée (valable jusqu’au ${date})` : 'Label RGE : fin de validité dépassée';
  }
  if (etat === 'non') return 'Ne détient pas de label RGE';
  return 'Label RGE : à dire';
}

/** Le SIRET d'un sous-traitant, en groupes (« 000 480 090 00013 ») pour
 *  l'aide de sa case dans la carte du devis — deux homonymes ne se
 *  confondent plus (ÉCRAN-11). */
export function siretDuSousTraitant(st) {
  return st && st.siret ? formaterSiret(st.siret) : null;
}

/**
 * CE QU'ÉCRIT UN APPUI sur une case « Travaux couverts » d'un signe de
 * qualité ou du label d'un sous-traitant, dans « Mon entreprise » (2b-6) —
 * `liste` : les clés que le formulaire tient ; `cle` : la case touchée.
 *   - la case se coche ou se décoche, et l'ORDRE est celui de
 *     `TRAVAUX_ENERGIE` (le décret, puis les deux lignes de prudence) : deux
 *     lignes qui portent les mêmes travaux s'écrivent pareil ;
 *   - la DERNIÈRE case décochée rend `null`, JAMAIS `[]` — la base refuse le
 *     tableau vide (`emetteur_label_categories_check`), et « rien de coché »
 *     ne s'écrit qu'une façon : vide de valeur (la leçon de 2b-5) ;
 *   - une clé inconnue (ou « aucun », qui n'existe que sur le devis) ne
 *     change rien ;
 *   - rien n'est jamais coché sans un appui : cette fonction ne part que
 *     d'une case touchée. Toujours un tableau NEUF.
 * Le jumeau de `sansLabelApresAppui` (`devis.js`), que ce fichier n'importe
 * pas : la liste des clés vient de la MÊME source, `travaux-energie.js`.
 */
export function categoriesApresAppui(liste, cle) {
  if (!CLES_DES_TRAVAUX.includes(cle)) return Array.isArray(liste) && liste.length ? [...liste] : null;
  const avant = Array.isArray(liste) ? liste.filter((c) => CLES_DES_TRAVAUX.includes(c)) : [];
  const apres = avant.includes(cle) ? avant.filter((c) => c !== cle) : [...avant, cle];
  const range = CLES_DES_TRAVAUX.filter((c) => apres.includes(c));
  return range.length ? range : null;
}

/* ================================================================== */
/*  LES TEXTES DES DEUX SECTIONS ET DES DEUX FORMULAIRES (2b-6, A.5)    */
/* ================================================================== */
/*
 * ÉCRITS UNE FOIS, ICI, et pas dans les écrans : `FicheEmetteur.js`,
 * `FicheLabel.js`, `FicheSousTraitant.js` et `MonEntreprise.js` les lisent,
 * et `verifier-emetteur` les compare MOT POUR MOT à l'annexe A.5 du cahier
 * 2b-6 — puis leur applique la règle du vocabulaire (T10) : jamais
 * « certifié » (la pièce s'appelle un certificat), jamais « agréé », jamais
 * « vérifié », jamais « garanti ». Une phrase rangée dans un composant ne se
 * ferait tourner par aucun contrôle.
 *
 * Ce que ces textes disent, et pourquoi :
 *   - « rien ne s’affiche sur votre fiche publique » (T29) : le badge public
 *     « Certification RGE » de « Modifier mon profil » reste À PART, et
 *     2b-6 ne le lit ni ne l'écrit — un artisan qui range ici son label ne
 *     doit pas croire qu'il apparaît sur sa fiche ;
 *   - l'aide des travaux couverts (DROIT-4) : le 3° couvre le 4°, le 5° le
 *     6°, dans un seul sens (arrêté du 1er décembre 2015) — ce n'est PAS une
 *     règle d'Opus, c'est une phrase qui dit de cocher les deux ;
 *   - la pratique commerciale trompeuse (DROIT-16, les mots de L. 121-4 2°) ;
 *   - une page de l'annuaire RGE n'est pas délivrée par l'organisme (DROIT-16) ;
 *   - « La loi demande », dans les deux aides des pièces, est BORNÉ au
 *     client qui commande à titre privé (relecture DROIT6-5) :
 *     L. 224-114 et L. 224-115 ne visent que le consommateur ;
 *   - le justificatif d'un sous-traitant se FOURNIT au client (DROIT-16),
 *     et ce sont des données d'une AUTRE entreprise, rangées sous la
 *     responsabilité de l'artisan, qui partent avec SON compte (DROIT-11) ;
 *   - sous « Non », ce que l'enregistrement retire, AVANT de le faire
 *     (BASE-7, ÉCRAN-13) : le déclencheur efface le label d'un sous-traitant
 *     hors « Oui ».
 */
export const TEXTES_SIGNES_DE_QUALITE = Object.freeze({
  section: 'Vos signes de qualité (label RGE)',
  phrase: 'Les signes de qualité que vous détenez, avec leur certificat. Opus s’en sert pour vos devis de travaux '
    + 'd’économies d’énergie ; rien ne s’affiche sur votre fiche publique.',
  vide: 'Vous n’avez déclaré aucun signe de qualité. Vos devis de travaux d’économies d’énergie vous le demanderont.',
  nonLus: 'Vos signes de qualité n’ont pas pu être lus.',
  nonLusEdition: 'Vos signes de qualité n’ont pas pu être lus. Ce n’est pas que vous n’en avez aucun : fermez « Mon '
    + 'entreprise », puis rouvrez-la pour réessayer.',
  ajouter: 'Ajouter un signe de qualité',
  modifier: 'Modifier ce signe de qualité',
  modifierLesMiens: 'Modifier mes signes de qualité',
  declarerLesMiens: 'Déclarer mes signes de qualité',
  formulaire: 'Un signe de qualité (label RGE)',
  organisme: 'Organisme qui l’a délivré',
  organismePlaceholder: 'Nom de l’organisme',
  intitule: 'Intitulé',
  intitulePlaceholder: 'Tel qu’il figure sur votre certificat',
  reference: 'Numéro du certificat (facultatif)',
  travaux: 'Travaux couverts',
  travauxAide: 'Cochez les travaux que votre certificat nomme. Une qualification pour un appareil au bois relié au '
    + 'chauffage central vaut aussi pour un poêle ou un insert indépendant, et une pompe à chaleur de chauffage pour un '
    + 'chauffe-eau thermodynamique : cochez-les aussi.',
  fin: 'Valable jusqu’au',
  finAide: 'La date de fin de validité écrite sur votre certificat ; sans date, demandez-la à l’organisme.',
  joindre: 'Joindre le certificat',
  joindreAide: 'Le certificat ou la décision que l’organisme vous a remis. Pour un client qui commande à titre privé, la '
    + 'loi demande de le joindre au devis ; une page de l’annuaire RGE n’est pas délivrée par l’organisme et n’en tient '
    + 'pas lieu.',
  joint: 'Certificat joint',
  voir: 'Voir le certificat',
  trompeuse: 'Afficher un signe de qualité sans l’avoir obtenu est une pratique commerciale trompeuse : ne déclarez '
    + 'que ceux que vous détenez, pour les travaux qu’ils couvrent.',
  enregistrer: 'Enregistrer ce signe de qualité',
  retirer: 'Retirer ce signe de qualité',
  /* Au SECOND appui de « Retirer » — la phrase du propriétaire, du
     24/11/2026 (relecture 2b-6, ÉCRAN-6), sur le modèle du lieu et du
     sous-traitant (« Les brouillons qui le citent le perdront. ») : un
     brouillon ne perd le label que si ce signe était le SEUL à porter ses
     travaux, et le point demande de DIRE si l'on en détient un, pas d'en
     avoir un. « pourront », et non « vous redemanderont » : décision du
     propriétaire du 24/11, après l'épreuve (ÉPR-1) — un brouillon qui
     portait déjà « Je ne détiens pas de label » pour ce travail, ou dont
     le client commande pour son entreprise, ne redemande rien. */
  retirerCoute: 'Les brouillons dont il était le seul à porter des travaux pourront vous redemander si vous détenez un label '
    + 'pour ces travaux.',
});

export const TEXTES_SOUS_TRAITANTS = Object.freeze({
  section: 'Vos sous-traitants',
  phrase: 'Les entreprises qui font une partie, ou la totalité, de vos travaux. Rangées ici une fois, elles se '
    + 'choisissent ensuite dans vos devis de travaux d’économies d’énergie.',
  vide: 'Vous n’avez encore aucun sous-traitant.',
  nonLus: 'Vos sous-traitants n’ont pas pu être lus.',
  nonLusEdition: 'Vos sous-traitants n’ont pas pu être lus. Ce n’est pas que vous n’en avez aucun : fermez « Mon '
    + 'entreprise », puis rouvrez-la pour réessayer.',
  ajouter: 'Ajouter un sous-traitant',
  modifier: 'Modifier ce sous-traitant',
  modifierLesMiens: 'Modifier mes sous-traitants',
  declarerLesMiens: 'Déclarer mes sous-traitants',
  formulaire: 'Un sous-traitant',
  nom: 'Nom ou raison sociale',
  nomPlaceholder: 'Le nom de l’entreprise',
  siret: 'Numéro SIRET',
  siretPlaceholder: 'Quatorze chiffres',
  detient: 'Détient-il un label RGE ?',
  non: 'Non',
  oui: 'Oui',
  /* Sous « Non » (relecture DROIT6-8). 2c-2 (cahier §6.2, DR19) : la page
     imprime désormais, dès qu'un « ne détient pas » est imprimé, la phrase
     sur les aides (`OPUS.energieAides`) — l'aide le dit, au lieu de dire
     qu'Opus ne l'écrit pas encore. */
  nonAide: 'Le devis le dira à votre client, avec une phrase sur ce que l’absence de label peut changer pour ses aides.',
  retraitDuLabel: 'En enregistrant, son label et son justificatif seront retirés de cette fiche.',
  travaux: 'Travaux couverts',
  fin: 'Valable jusqu’au',
  joindre: 'Joindre son justificatif',
  joindreAide: 'Le certificat que son organisme lui a remis, et qu’il vous a transmis. Pour un client qui commande à '
    + 'titre privé, la loi demande de le fournir avec le devis.',
  joint: 'Justificatif joint',
  voir: 'Voir le justificatif',
  /* 2c-3b-4b (plan v2 de la reprise, §E.3) : un devis validé garde le nom,
     le numéro SIRET du sous-traitant qu'il nomme et ce qui est dit de son
     label (détient ou non, pour quels travaux, jusqu'à quand) — ils sont
     dans sa copie figée (`devis_figes`, l'instantané). Relecture DROIT-2 et
     DROIT-6 du 17/12 : la phrase disait « son nom et son numéro SIRET »
     seulement, et « qui le nomme » avait un antécédent ambigu — « ce
     sous-traitant » le nomme. */
  tiers: 'Ces informations concernent une autre entreprise : ne rangez que ce qui sert à vos devis. Retirer un '
    + 'sous-traitant ne retire pas son justificatif de votre espace : il part avec votre compte. Un devis validé qui '
    + 'nomme ce sous-traitant garde son nom, son numéro SIRET et ce qui est dit de son label.',
  enregistrer: 'Enregistrer ce sous-traitant',
  retirer: 'Retirer ce sous-traitant',
  retirerCoute: 'Les brouillons qui le citent le perdront.',
});

function plusUnAn(jour) {
  const [a, m, j] = jour.split('-');
  return `${Number(a) + 1}-${m}-${j}`;
}

/**
 * LES AVIS : `[{ cle, texte }]`, des remarques qui NE BLOQUENT PAS.
 *
 * Aucun ne dit « la loi l'exige » quand ce n'est pas dans tous les cas. Ils
 * s'affichent en encre discrète, sous le bloc de préparation.
 *
 *   sans_assurance              aucune assurance déclarée (rien n'est exigé
 *                               en général, mais celles qu'on a se déclarent) ;
 *   decennale_sans_attestation  une décennale sans attestation jointe ;
 *   attestation_expiree         une date de validité dépassée ;
 *   liste_mediateurs_ancienne   la liste des médiateurs d'Opus a plus d'un an ;
 *   a_la_signature              « à la signature » dans les modalités de paiement.
 */
export function avisEmetteur({ assurances = [], emetteur = null, aujourdhui = new Date() } = {}) {
  const jour = jourLocal(aujourdhui);
  const e = emetteur || {};
  const liste = assurances || [];
  const avis = [];
  if (!liste.length) {
    avis.push({
      cle: 'sans_assurance',
      /* 2b-3 (annexe A.6) : un devis dont les travaux peuvent engager la
         décennale ne se REMETTRA qu'avec son attestation (le rang 11) — un
         futur : rien ne s'imprime avant 2c (M9 droit). « Assurance de
         responsabilité professionnelle » : les mots de R. 111-2 9°. */
      texte: 'Aucune assurance déclarée. Opus n’en exige aucune pour votre fiche ; mais un devis dont les travaux '
        + 'peuvent engager votre garantie décennale ne se remettra qu’avec son attestation, et pour un devis à un '
        + 'particulier, la loi demande de lui communiquer l’assurance de responsabilité professionnelle que vous avez '
        + 'souscrite (code de la consommation, R. 111-2) : si vous en avez une, déclarez-la, Opus l’imprimera sur vos '
        + 'devis.',
    });
  }
  for (const a of liste) {
    /* L'ASSUREUR EST NOMMÉ : deux décennales sans attestation donnaient deux
       avis identiques, sans dire de laquelle il s'agissait. Et `id` voyage
       avec l'avis, pour que l'écran lui donne une clé unique. */
    const chez = a.assureur_nom ? ` (${a.assureur_nom})` : '';
    if (a.nature === 'decennale' && !a.attestation_chemin) {
      /* L. 243-2 joint l'attestation « aux devis et factures des
         professionnels assurés » — PAS SEULEMENT pour un particulier (relu
         le 18/10/2026). La première version la réservait au particulier, et
         un artisan l'aurait crue facultative pour une SCI ou un promoteur.
         2b-3 (D6) : « quel que soit le client » était faux dans l'autre
         sens — un sous-traitant n'est peut-être pas concerné (J3). Et
         chaque devis le DEMANDE désormais : le rang 11. */
      avis.push({
        cle: 'decennale_sans_attestation',
        id: a.id == null ? null : a.id,
        texte: `Votre décennale${chez} n’a pas d’attestation jointe. Pour des travaux qui peuvent engager votre `
          + 'décennale, son attestation est jointe au devis, et pas seulement pour un particulier (code des '
          + 'assurances, L. 243-2) : chaque devis le demandera selon ses travaux.',
      });
    }
    if (a.valide_jusquau && String(a.valide_jusquau).slice(0, 10) < jour) {
      avis.push({
        cle: 'attestation_expiree',
        id: a.id == null ? null : a.id,
        texte: `L’assurance « ${libelleNature(a)} »${chez} était valable jusqu’au `
          + `${dateFrancaise(a.valide_jusquau)} : mettez-la à jour avec votre nouvelle attestation.`,
      });
    }
  }
  if (plusUnAn(MEDIATEURS_RELEVES_LE) < jour) {
    avis.push({
      cle: 'liste_mediateurs_ancienne',
      texte: `La liste des médiateurs proposée par Opus a été relevée le `
        + `${dateFrancaise(MEDIATEURS_RELEVES_LE)}, il y a plus d’un an : un médiateur a pu être `
        + 'référencé ou retiré depuis par la CECMC.',
    });
  }
  if (parleDUnPaiementALaSignature(e.modalites_paiement_texte)) {
    /* 2b-3 (annexe A.6, réponse P2 du 12/11) : chaque devis dit désormais,
       dans ses conditions, QUAND le client paie (« Dès le 8e jour » ou « À
       la signature »). L'ancienne phrase promettait « chaque devis dira,
       au moment de le remettre, comment il est signé » — une question
       qu'Opus ne pose pas (décision du 09/11). « Juste après l'avoir
       rencontré ailleurs » : L. 221-1 I 2° b ; la petite entreprise :
       L. 221-3. */
    avis.push({
      cle: 'a_la_signature',
      texte: 'Vos modalités de paiement parlent d’un paiement à la signature (ou à la commande). Elles s’imprimeront '
        + 'sur tous vos devis. Pour un devis à un particulier ou à une petite entreprise, signé hors de vos locaux '
        + '(chez lui, sur le chantier, ou dans vos locaux juste après l’avoir rencontré ailleurs), la loi interdit de '
        + 'recevoir un paiement avant le 8e jour, sauf exceptions (code de la consommation, L. 221-10) : retirez cette '
        + 'formule de vos modalités, et dites, dans les conditions de chaque devis, quand le client paie.',
    });
  }
  return avis;
}

/* ================================================================== */
/*  LA LISTE DES MÉDIATEURS                                            */
/* ================================================================== */

/* Sans accents, sans casse : « mediation » trouve « Médiation ». */
const sansAccents = (s) => String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '')
  .toLowerCase();
/* Un site se compare sans son protocole, son « www. » ni sa barre finale. */
const siteNu = (s) => sansAccents(s).trim().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/+$/, '');

/** Les médiateurs dont le nom, le site ou un secteur contient le texte cherché ; tous si rien n'est tapé. */
export function chercherMediateur(texte) {
  const q = sansAccents(texte).trim();
  if (!q) return [...MEDIATEURS];
  return MEDIATEURS.filter((m) => [m.nom, m.site, m.secteur, ...m.secteurs.map((s) => s.libelle)]
    .some((champ) => sansAccents(champ).includes(q)));
}

/**
 * L'entrée de la liste qu'une fiche a choisie, reconnue à son NOM et à son
 * SITE — sans colonne de plus en base. `null` pour un médiateur saisi à la
 * main, ou retiré de la liste depuis.
 */
export function mediateurDeLaListe(nom, site) {
  if (!nom || !site) return null;
  const n = sansAccents(nom).trim();
  const s = siteNu(site);
  return MEDIATEURS.find((m) => sansAccents(m.nom).trim() === n && siteNu(m.site) === s) || null;
}

/**
 * CE QU'UN DEVIS VALIDÉ GARDE DE « MON ENTREPRISE » (étape 2c-3b-4b, plan
 * v2 de la reprise, §E.3). Valider un devis fige sa page : la base en garde
 * une copie (`devis_figes`, l'instantané), qui porte ce que « Mon
 * entreprise » disait ce jour-là — l'identité, les assurances, le régime de
 * TVA, les lieux de dépôt, les signes de qualité, les sous-traitants, la
 * présentation et le logo. Changer ou retirer ensuite une de ces
 * informations ne touche donc que les PROCHAINS devis. Dit en tête de « Mon
 * entreprise », en lecture ET en édition : c'est là qu'on change ce qu'un
 * devis validé ne suivra pas.
 */
export const CE_QUE_GARDE_UN_DEVIS_VALIDE = 'Un devis déjà validé garde ce qui était écrit ici le jour de sa '
  + 'validation.';

/* ================================================================== */
/*  « PRÉSENTATION DE VOS DEVIS » — LE MODE QUI ÉCRIT LES DEUX COLONNES */
/*  (M2, étape 4 ; cahier §4.3, §5.1, §5.2, §6.1, §6.2)                */
/* ================================================================== */

/**
 * LES TEXTES DE « PRÉSENTATION DE VOS DEVIS », mot pour mot (cahier §6.1 et
 * §6.2, T1 à T34) — UNE constante, lue par l'écran (`MonEntreprise`,
 * `FichePresentation`) et comparée MOT POUR MOT par `verifier-emetteur`
 * (ECT-22). Les refus de la préparation (R1 à R8) vivent dans `logo.js`, à
 * côté du plan qui les choisit ; R5 à R7 dans `erreurs.js`. « {nom} »,
 * « {largeur} », « {hauteur} », « {motif} » sont remplis par
 * `textePresentation`, qui ne lit jamais un nom comme un motif de `replace`
 * (la règle de 2b-6, ÉCRAN-3).
 *
 * Deux libellés de plus que le cahier ne numérote pas : « Réessayer » (T6)
 * et « Annuler », et les textes de VoiceOver de l'image (§5.6 : jamais
 * « tel qu'il s'imprimera », qui promettrait la page exacte).
 */
export const TEXTES_DE_LA_PRESENTATION = Object.freeze({
  /* T1, T11 */
  titre: 'Présentation de vos devis',
  /* T2 à T4 : la présentation, en lecture. */
  presentation: 'Présentation : {nom}.',
  aucune: 'Aucune choisie : l’aperçu de vos devis s’ouvre en « Épuré ».',
  inconnue: 'Votre présentation n’est pas connue de cette version d’Opus : l’aperçu de vos devis s’ouvre en « Épuré ». '
    + 'Mettez Opus à jour.',
  /* T5 à T7 : le logo, en lecture. */
  lectureDuLogo: 'Lecture de votre logo…',
  logoNonAffiche: 'Votre logo n’a pas pu s’afficher ici. Il n’est pas perdu : réessayez.',
  reessayer: 'Réessayer',
  aucunLogo: 'Aucun logo.',
  /* T8 à T10 */
  aideDeLaCarte: 'Elle vaut pour tous vos devis. Pour voir un de vos devis dans chaque présentation : ouvrez-le, puis '
    + '« Aperçu du devis » (sur iPhone).',
  choisir: 'Choisir la présentation et le logo',
  modifier: 'Modifier la présentation et le logo',
  /* T12, T13 : le mode. */
  intro: 'Elle vaut pour tous vos devis : leur aperçu s’ouvre dans cette présentation, et vous pouvez y essayer les deux '
    + 'autres sans rien changer.',
  titrePresentation: 'Présentation',
  parDefaut: 'C’est la présentation par défaut.',
  /* T14 à T17 : le logo, dans le mode. La fin de T14 suit la réponse Q1 du
     02/12 (« Compact » : en haut à droite). */
  titreDuLogo: 'Votre logo',
  aideDuLogo: 'En PNG ou en JPEG, depuis la Photothèque ou Fichiers ; une photo de votre iPhone, ou une image dans un autre '
    + 'format, est convertie. Opus le réduit s’il est grand, ne l’agrandit jamais et garde la transparence d’un PNG. Aucun '
    + 'écran d’Opus ne le montre à quelqu’un d’autre que vous ; il s’imprime en tête de vos devis : en haut à gauche en '
    + '« Épuré », au centre en « Classique », en haut à droite en « Compact ».',
  aPeuPres: 'Votre logo s’imprimera à peu près ainsi. La vraie page se voit dans « Aperçu du devis » d’un de vos devis.',
  pixels: '{largeur} × {hauteur} pixels',
  petit: 'Votre logo est petit ({largeur} × {hauteur} pixels) : imprimé, il risque d’être flou. Si vous en avez une '
    + 'version plus grande, choisissez-la.',
  /* T18, T19 : les deux portes — jamais l'Appareil photo (décision du 01/12). */
  photos: Object.freeze({ libelle: 'Photothèque', aide: 'Une image déjà enregistrée' }),
  fichiers: Object.freeze({ libelle: 'Fichiers', aide: 'Une image reçue par e-mail, par exemple' }),
  /* T20 à T22 */
  retirer: 'Retirer le logo de vos devis',
  /* 2c-3b-4b (plan v2 de la reprise, §E.3) : « vos PROCHAINS devis », ici et
     dans `logoEnregistre`, `lesDeuxEnregistres` et `logoRetire` — un devis
     déjà validé garde le chemin de son logo dans sa copie figée, et
     l'espace `logos` n'a aucune règle de suppression (D5) : le fichier y
     reste jusqu'à la suppression du compte. */
  coutDuRetrait: 'Vos prochains devis s’imprimeront sans logo ; un devis déjà validé garde le sien. Le fichier reste '
    + 'dans votre espace privé jusqu’à la suppression de votre compte. Touchez de nouveau pour confirmer.',
  /* T21 en démonstration : sans la phrase du fichier — il n'y a pas
     d'espace privé, comme T29 (ECT-12 ; ECR-4, relecture du 05/12). */
  coutDuRetraitDemo: 'Vos prochains devis s’imprimeront sans logo ; un devis déjà validé garde le sien. Touchez de '
    + 'nouveau pour confirmer.',
  nePasGarder: 'Ne pas garder cette image',
  /* T23 à T25 */
  enregistrer: 'Enregistrer la présentation',
  envoi: 'Envoi du logo…',
  ecriture: 'Enregistrement…',
  /* T26 à T29 : ce qui est dit après un enregistrement réussi. */
  presentationEnregistree: 'Présentation enregistrée : l’aperçu de vos devis s’ouvrira en « {nom} ».',
  logoEnregistre: 'Logo enregistré : il s’imprimera en tête de vos prochains devis.',
  lesDeuxEnregistres: 'Logo et présentation enregistrés : l’aperçu de vos prochains devis s’ouvrira en « {nom} », avec '
    + 'votre logo.',
  envoyeNonEnregistre: 'Votre logo est envoyé, mais pas enregistré : touchez de nouveau « Enregistrer », il ne sera pas '
    + 'renvoyé.',
  logoRetire: 'Logo retiré de vos prochains devis. Le fichier reste dans votre espace privé jusqu’à la suppression de '
    + 'votre compte.',
  /* T30 */
  retraitEnAttente: 'Le logo sera retiré à l’enregistrement.',
  annulerRetrait: 'Annuler le retrait',
  /* T31, T32, T34 */
  preparation: 'Préparation de votre logo…',
  logoPret: 'Logo prêt, {largeur} × {hauteur} pixels : touchez « Enregistrer » pour le garder.',
  envoiImpossible: 'Votre logo n’a pas pu être envoyé, et rien n’est enregistré : {motif}',
  /* Le sélecteur n'a rien rendu (ECR-1, relecture du 05/12) : un refus
     d'accès aux photos a sa phrase à lui (`PHRASES_CONNUES_DU_CHOIX`) ;
     tout le reste — une exception native, en anglais, d'expo-document-picker
     ou d'expo-image-picker — dit CELLE-CI, affichée sous les portes. */
  choixImpossible: 'Le fichier n’a pas pu être ouvert : réessayez, ou choisissez-en un autre.',
  /* VoiceOver (§5.6), et les deux derniers boutons. */
  imageDuLogo: 'Votre logo',
  imageDuLogoMode: 'Votre logo, à peu près comme il s’imprimera',
  annuler: 'Annuler',
  /* La phrase de `fermer()` de « Mon entreprise » : pendant l'envoi,
     la croix de la fenêtre la dit (« Annuler » est désactivé). */
  occupe: 'Enregistrement en cours : attendez qu’il se termine. L’interrompre ne l’annulerait pas.',
  /* En démonstration, jamais T29 (« le fichier reste dans votre espace
     privé » : il n'y a pas de fichier, ECT-12) — la forme des phrases de
     démonstration de la fenêtre. */
  demo: '{quoi} pour la démonstration : rien n’est écrit en base.',
});

/** LES PHRASES QUE `choisirLogo` (media.js) PEUT LEVER ET QUI S'AFFICHENT
 *  TELLES QUELLES : celles qu'Opus écrit lui-même, en français, et qui disent
 *  quoi faire. `verifier-emetteur` exige que chacune soit écrite, au
 *  caractère près, dans le corps de `choisirLogo`. */
export const PHRASES_CONNUES_DU_CHOIX = Object.freeze([
  'Accès aux photos refusé. Autorisez-le dans les réglages du téléphone.',
]);

/** LA PHRASE D'UN CHOIX QUI A ÉCHOUÉ (ECR-1) : une phrase connue
 *  (`PHRASES_CONNUES_DU_CHOIX`), sinon `choixImpossible` — jamais le message
 *  d'une exception native, qui serait en anglais. */
export function phraseDuChoixDuLogo(erreur) {
  const m = erreur && typeof erreur.message === 'string' ? erreur.message : null;
  return m && PHRASES_CONNUES_DU_CHOIX.includes(m) ? m : TEXTES_DE_LA_PRESENTATION.choixImpossible;
}

/** Remplit chaque « {cle} » sans jamais lire un nom comme un motif de
 *  `replace` : ni « $& », ni « $' » (ÉCRAN-3 de 2b-6). */
export function textePresentation(gabarit, valeurs = {}) {
  /* `split` puis `join` : aucune chaîne n'y est lue comme un motif — le même
     service qu'une fonction de remplacement, pour CHAQUE occurrence. */
  return Object.keys(valeurs).reduce((t, cle) => t.split(`{${cle}}`).join(String(valeurs[cle])), String(gabarit));
}

/** Les présentations que la base accepte (`emetteur_presentation_check`) —
 *  la même liste que `PRESENTATIONS` de `devis-html.js`, que ce fichier
 *  n'importe pas : `verifier-emetteur` compare les trois. */
export const PRESENTATIONS_DE_LA_FICHE = Object.freeze(['epure', 'classique', 'compact']);

const lueDe = (lue) => ({
  presentation_devis: lue && lue.presentation_devis != null ? String(lue.presentation_devis) : null,
  logo_chemin: lue && lue.logo_chemin != null ? String(lue.logo_chemin) : null,
});

/**
 * L'ÉTAT DE DÉPART DU MODE, depuis la fiche LUE. Rien n'est choisi : ouvrir
 * le mode n'écrit rien, pas même « epure » (S51).
 *   - `phase` : `'repos'`, `'preparation'`, `'envoi'`, `'ecriture'` — hors
 *     du repos, AUCUN geste n'est pris (ECT-1, ECT-2) ;
 *   - `choisie` : la clé d'une `Option` TOUCHÉE, ou `null` ;
 *   - `image` : l'image préparée (`preparerLogo`), pas encore enregistrée ;
 *   - `cheminEnvoye` : le chemin où CETTE image est déjà rangée — un
 *     enregistrement de la colonne qui échoue (T28) ne renvoie pas le
 *     fichier au prochain appui (ECT-3) ;
 *   - `retrait` : le retrait du logo EN ATTENTE (le seul « Enregistrer »
 *     l'écrit, ECT-4) ; `confirmeRetrait` : le premier appui fait ;
 *   - `generation` : le numéro de la DERNIÈRE préparation lancée — une
 *     préparation plus ancienne qui finit après est jetée (ECT-1) ;
 *   - `alerte` : la phrase d'un refus ou d'un échec, sous les boutons.
 */
export function etatInitialDeLaPresentation(lue = null) {
  return Object.freeze({
    lue: Object.freeze(lueDe(lue)),
    phase: 'repos',
    choisie: null,
    image: null,
    cheminEnvoye: null,
    retrait: false,
    confirmeRetrait: false,
    generation: 0,
    alerte: null,
  });
}

/**
 * LES CHANGEMENTS DU MODE — une fonction PURE, que `verifier-emetteur` fait
 * tourner (ECT-19) ; l'écran la passe à `useReducer`. Un événement qui
 * n'a pas de sens dans la phase rend l'état INCHANGÉ (le même objet) :
 *   - `option` (`cle`) : une présentation touchée — au repos ;
 *   - `retirer` : premier appui → la phrase du coût ; second → le retrait
 *     EN ATTENTE, rien d'écrit (S53, S99) — seulement s'il y a un logo
 *     ENREGISTRÉ, pas d'image préparée, et pas déjà de retrait ;
 *   - `annulerRetrait`, `nePasGarder` (l'image préparée oubliée) ;
 *   - `preparation` (`generation`) → la phase `preparation` ;
 *   - `prete` (`generation`, `image`) et `refusee` (`generation`, `phrase`) :
 *     seulement la préparation de la MÊME génération (S96) ;
 *   - `envoi` → `envoye` (`chemin`) → `ecriture` ; `echec` (`phrase`) revient
 *     au repos en GARDANT l'image et le chemin envoyé.
 */
export function changementsDeLaPresentation(etat, evenement) {
  const e = etat || etatInitialDeLaPresentation();
  const ev = evenement || {};
  const avec = (champs) => Object.freeze({ ...e, ...champs });
  const auRepos = e.phase === 'repos';
  switch (ev.type) {
    case 'option':
      if (!auRepos || !PRESENTATIONS_DE_LA_FICHE.includes(ev.cle)) return e;
      return avec({ choisie: ev.cle, confirmeRetrait: false, alerte: null });
    case 'retirer':
      if (!auRepos || e.lue.logo_chemin == null || e.image || e.retrait) return e;
      if (!e.confirmeRetrait) return avec({ confirmeRetrait: true, alerte: null });
      return avec({ retrait: true, confirmeRetrait: false, alerte: null });
    case 'annulerRetrait':
      if (!auRepos || (!e.retrait && !e.confirmeRetrait)) return e;
      return avec({ retrait: false, confirmeRetrait: false });
    case 'nePasGarder':
      if (!auRepos || !e.image) return e;
      return avec({ image: null, cheminEnvoye: null, alerte: null });
    case 'preparation':
      if (!auRepos || !Number.isInteger(ev.generation) || ev.generation <= e.generation) return e;
      return avec({ phase: 'preparation', generation: ev.generation, confirmeRetrait: false, alerte: null });
    case 'prete':
      if (e.phase !== 'preparation' || ev.generation !== e.generation || !ev.image) return e;
      return avec({ phase: 'repos', image: ev.image, cheminEnvoye: null, retrait: false, alerte: null });
    case 'refusee':
      if (e.phase !== 'preparation' || ev.generation !== e.generation) return e;
      return avec({ phase: 'repos', alerte: ev.phrase || null });
    case 'envoi':
      if (!auRepos || !e.image || e.cheminEnvoye) return e;
      return avec({ phase: 'envoi', confirmeRetrait: false, alerte: null });
    case 'envoye':
      if (e.phase !== 'envoi' || !ev.chemin) return e;
      return avec({ phase: 'ecriture', cheminEnvoye: String(ev.chemin) });
    case 'ecriture':
      if (!auRepos) return e;
      return avec({ phase: 'ecriture', confirmeRetrait: false, alerte: null });
    case 'echec':
      if (e.phase !== 'envoi' && e.phase !== 'ecriture') return e;
      return avec({ phase: 'repos', alerte: ev.phrase || null });
    /* Une phrase À AFFICHER, au repos seulement : un choix qui a échoué
       avant toute préparation (un accès aux photos refusé, une erreur du
       sélecteur). Sans elle, ce refus n'était qu'une vibration et une
       annonce VoiceOver (ECR-1, relecture du 05/12). */
    case 'alerte':
      if (!auRepos || typeof ev.phrase !== 'string' || !ev.phrase) return e;
      return avec({ alerte: ev.phrase, confirmeRetrait: false });
    default:
      return e;
  }
}

/** La présentation que le mode montre COCHÉE : celle qu'on a touchée ; sinon
 *  la valeur lue ; « epure » quand rien n'est enregistré ; AUCUNE quand la
 *  valeur lue est inconnue de cette version (T4, ECT-5). */
export function optionCochee(etat) {
  if (etat && etat.choisie) return etat.choisie;
  const lue = etat && etat.lue ? etat.lue.presentation_devis : null;
  if (lue == null) return 'epure';
  return PRESENTATIONS_DE_LA_FICHE.includes(lue) ? lue : null;
}

/**
 * CE QUI PART VERS LA BASE (cahier §4.3, ECT-5) — seulement ce qu'un APPUI a
 * changé :
 *   - `presentation_devis`, si une `Option` a été touchée ET que sa clé
 *     diffère de la valeur lue (`null` lu comme « epure » : toucher
 *     « Épuré », déjà affiché coché, n'écrit rien, S59) — une valeur lue
 *     INCONNUE n'est donc jamais écrite sans appui ;
 *   - `logo_chemin`, le chemin d'un envoi NEUF, ou `null` pour un retrait —
 *     jamais la présentation pour un logo seul (S100).
 */
export function colonnesAEnvoyer({ lue = null, choisie = null, cheminNeuf = null, retrait = false } = {}) {
  const l = lueDe(lue);
  const sortie = {};
  if (choisie != null && PRESENTATIONS_DE_LA_FICHE.includes(choisie)) {
    const vue = l.presentation_devis == null ? 'epure' : l.presentation_devis;
    if (choisie !== vue) sortie.presentation_devis = choisie;
  }
  if (cheminNeuf) sortie.logo_chemin = String(cheminNeuf);
  else if (retrait === true && l.logo_chemin != null) sortie.logo_chemin = null;
  return sortie;
}

/** Y a-t-il quelque chose qui serait perdu en quittant ? Une préparation ou
 *  un envoi en cours, une image préparée, un retrait en attente, ou une
 *  présentation touchée qui CHANGERAIT la base (S59 : « Épuré » touché quand
 *  rien n'est enregistré n'en est pas un). */
export function aDesChangementsDeLaPresentation(etat) {
  if (!etat) return false;
  if (etat.phase !== 'repos' || etat.image || etat.retrait) return true;
  return Object.prototype.hasOwnProperty.call(
    colonnesAEnvoyer({ lue: etat.lue, choisie: etat.choisie }), 'presentation_devis',
  );
}

/**
 * LA PHRASE APRÈS UN ENREGISTREMENT RÉUSSI (T26, T27, T29 ; en
 * démonstration, la forme « … pour la démonstration : rien n’est écrit en
 * base. », jamais T29). `colonnes` : ce qui est parti ; `nom` : le NOM de la
 * présentation écrite. Rien n'est parti → `null` (rien n'est dit
 * d'enregistré).
 */
export function messageApresPresentation({ colonnes = {}, nom = '', demo = false } = {}) {
  const T = TEXTES_DE_LA_PRESENTATION;
  const p = Object.prototype.hasOwnProperty.call(colonnes, 'presentation_devis');
  const l = Object.prototype.hasOwnProperty.call(colonnes, 'logo_chemin');
  const retire = l && colonnes.logo_chemin == null;
  const pose = l && !retire;
  if (!p && !l) return null;
  if (demo) {
    let quoi = 'Logo retiré';
    if (p && pose) quoi = 'Logo et présentation enregistrés';
    else if (p && retire) quoi = 'Présentation enregistrée et logo retiré';
    else if (p) quoi = 'Présentation enregistrée';
    else if (pose) quoi = 'Logo enregistré';
    return textePresentation(T.demo, { quoi });
  }
  if (p && pose) return textePresentation(T.lesDeuxEnregistres, { nom });
  if (p && retire) return `${textePresentation(T.presentationEnregistree, { nom })} ${T.logoRetire}`;
  if (p) return textePresentation(T.presentationEnregistree, { nom });
  if (pose) return T.logoEnregistre;
  return T.logoRetire;
}

/**
 * LA FICHE APRÈS UN ENREGISTREMENT DE LA PRÉSENTATION, en démonstration —
 * l'upsert PARTIEL de la base : les colonnes envoyées remplacent, toutes les
 * autres RESTENT (le régime de TVA compris : `recevoirEmetteur` le relit
 * dans la ligne reçue, ECT-6). Seules les deux colonnes du mode passent.
 * Une fiche absente naît de ces seules colonnes.
 */
export function fusionnerPresentation(fiche, colonnes) {
  return { ...(fiche || {}), ...pourLaPresentation(colonnes) };
}

/** CE QUI PART du mode « Présentation de vos devis » : les deux colonnes
 *  DONNÉES, et rien d'autre (une clé absente n'est pas envoyée — un upsert
 *  qui la nommerait l'écraserait). Le pendant de `pourLaBase`, qui ne les
 *  envoie jamais. */
export function pourLaPresentation(colonnes) {
  const sortie = {};
  for (const c of COLONNES_DE_LA_PRESENTATION) {
    if (colonnes && Object.prototype.hasOwnProperty.call(colonnes, c)) sortie[c] = colonnes[c] == null ? null : colonnes[c];
  }
  return sortie;
}
