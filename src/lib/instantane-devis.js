/**
 * L'INSTANTANÉ D'UN DEVIS — les FAITS qu'un aperçu imprime, pris au moment du
 * geste (étape 2c-1, cahier §3).
 *
 * CE QUE CE FICHIER FAIT
 * ----------------------
 * Il reçoit ce que les lectures existantes rendent — le devis lu
 * (`api.unDevis`), l'entreprise (`api.monEntreprise`), la fiche « Mon
 * entreprise » (`api.monEmetteur`), la fiche du client (`api.ficheDuCarnet`)
 * —, et il en garde une LISTE FERMÉE de faits, aux noms des colonnes de la
 * base, rangés par table d'origine. Rien d'autre : ni phrase, ni HTML. Les
 * phrases sont la composition (`document-devis.js`), la page le gabarit.
 *
 * Trois séparations, et chacune a sa raison (D1) : un fait se vérifie contre
 * la base ; une phrase se relit ; une page se mesure. Mêlés, aucun des trois
 * ne se vérifie.
 *
 * LA LISTE FERMÉE VIT DANS UN FICHIER : `supabase/champs-instantane.json`
 * (K10). Les clés produites ici sont celles du fichier, dans les deux sens —
 * `verifier-apercu` le fait tourner —, et l'essai SQL de 2c-3a la relira :
 * c'est ce que la base FIGERA à la remise.
 *
 * CE QUI N'Y ENTRE JAMAIS (§3.9) : le téléphone, l'e-mail et les NOTES d'un
 * client — une fiche passée avec ces champs ressort sans eux —, la source du
 * devis, le texte d'une demande ou d'une urgence (décision du 29/10), les
 * dates du devis (sa création, sa dernière modification), son numéro
 * d'écriture, un badge, un prix de référence — et, depuis 2c-2, les lignes de
 * « Mon entreprise » que le devis ne nomme pas, ni le `pro_id` ni le
 * `created_at` de celles qu'il nomme.
 *
 * CE FICHIER N'IMPORTE QUE DEUX FICHIERS PURS (`devis.js`, `formats.js`) :
 * `node` le fait tourner, dans trois fuseaux et sous deux horloges fausses,
 * et exige la MÊME sortie (A.6). Il ne lit aucune horloge : `maintenant` est
 * donné par l'appelant, et le jour se résout à PARIS (`jourAParis`, D28).
 */

import {
  coherenceRegime, pourQuiValable, trierLignes, lieuxDuDevis, signesDuDevis, sousTraitantsDuDevis, listesNecessaires,
  ligneDepuisBase,
} from './devis.js';
import { jourAParis } from './formats.js';

/** Le numéro de la forme de l'instantané : 2c-3 le figera avec lui.
 *  2 depuis le 29/11/2026 (2c-2, TEMPS 1 du cahier §3.17) : 14 colonnes du
 *  devis de plus, les trois listes de « Mon entreprise » que le devis CHOISIT,
 *  et le texte de la déclaration sur l'honneur du n° de TVA. Au TEMPS 1, la
 *  composition et le gabarit ne les lisaient pas (`verifier-apercu`, B.15, a
 *  prouvé qu'aucun document n'avait changé) ; au TEMPS 2, ils les lisent, et
 *  leurs versions sont montées à 2 (`VERSIONS_DU_RENDU`).
 *  3 depuis le 05/12/2026 (étape « modèles et logo », M2, étape 2a, cahier M2
 *  §3.4) : deux colonnes de « Mon entreprise » de plus, `presentation_devis`
 *  (la présentation choisie une fois pour tous les devis) et `logo_chemin`
 *  (où le logo est rangé, dans l'espace privé `logos`). Montée SEULE : la
 *  composition et le gabarit gardent leurs versions, et `verifier-apercu`
 *  (B.15) prouve qu'aucun document ni aucune page ancienne n'a changé. Aucun
 *  « fait » du logo (type, pixels, octets) n'entre ici : la base ne sait pas
 *  les poser ; les OCTETS du logo sont un paramètre de la composition. */
export const VERSION_INSTANTANE = 3;

/**
 * LES VERSIONS DU RENDU qu'un instantané porte (`versions`) : celle de la
 * composition (`VERSION_COMPOSITION`, `document-devis.js`) et celle du
 * gabarit (`VERSION_GABARIT`, `devis-html.js`). Ce fichier n'importe ni l'un
 * ni l'autre — la composition le lit, le gabarit n'importe rien — : les
 * nombres sont écrits ici une seconde fois, et `verifier-apercu` les compare.
 * Composition 3 depuis la relecture DROIT-1 du 30/11/2026 ; 4 depuis le
 * 01/12/2026 (M1, étape 1b : les cases, les titres des colonnes et la liste
 * des marqueurs de la page). Gabarit 3 depuis le même jour (M1, étape 2 :
 * les trois présentations, et l'orange des marqueurs tiré de la
 * composition) ; 4 depuis le 02/12/2026 (M1 bis : dans « Classique », les
 * colonnes de chiffres ajustées au devis, et le « filet » des lignes — la
 * composition, elle, ne change pas). Composition 5 ET gabarit 5 depuis le
 * 05/12/2026 (M2, étape 2b, cahier M2 §3.6) : le logo — la clé `logo` du
 * document, son élément et ses règles dans la page —, posé à l'étape 2a
 * sans toucher ces deux numéros ; montés ici ensemble, une fois prouvé
 * qu'aucun document ni aucune page ancienne n'avait changé. L'instantané,
 * lui, garde sa forme (3).
 */
export const VERSIONS_DU_RENDU = Object.freeze({ composition: 5, gabarit: 5 });

/**
 * LES MODES, en liste FERMÉE qui ferme par défaut (K-m7) : un mode hors de
 * la liste LÈVE. Aucun ne retire la marque « APERÇU » : `remis` n'existe pas
 * encore (2c-3).
 */
export const MODES = Object.freeze(['apercu', 'exemple']);

/** Les statuts de l'éditeur (`STATUT`, `src/data/legal.js`), écrits ici : ce
 *  fichier n'importe pas les textes légaux. « Document d'essai — sans
 *  valeur » tant que `STATUT` vaut `essai`. Un statut inconnu LÈVE : une
 *  faute de frappe ne doit pas retirer la marque d'essai en silence. */
export const STATUTS_EDITEUR = Object.freeze(['essai', 'particulier', 'micro', 'societe']);

/* Les colonnes gardées, table par table — le CONTENU INITIAL du fichier de la
   liste (`champs-instantane.json`) ; c'est le fichier qui fait foi, et le
   contrôle compare. `[nom de la base, nom de l'application]` quand la
   source est une conversion de l'application (`rowToDevis`,
   `ligneDepuisBase`, `clientDepuisBase`) ; le nom seul quand la source est
   déjà une ligne brute de la base. */
const DEVIS = Object.freeze([
  ['id', 'id'],
  ['objet', 'objet'],
  ['lieu_adresse', 'lieuAdresse'],
  ['lieu_code_postal', 'lieuCodePostal'],
  ['lieu_ville', 'lieuVille'],
  ['delai_execution', 'delaiExecution'],
  ['validite_jours', 'validiteJours'],
  ['cout_devis_centimes', 'coutDevisCentimes'],
  ['retenue_garantie_centiemes', 'retenueGarantieCentiemes'],
  ['remise_centiemes', 'remiseCentiemes'],
  ['remise_centimes', 'remiseCentimes'],
  ['remise_ht_centimes', 'remiseHtCentimes'],
  ['acompte_centiemes', 'acompteCentiemes'],
  ['acompte_centimes', 'acompteCentimes'],
  ['acompte_nature', 'acompteNature'],
  ['acompte_ttc_centimes', 'acompteTtcCentimes'],
  ['total_ht_centimes', 'totalHtCentimes'],
  ['total_tva_centimes', 'totalTvaCentimes'],
  ['total_ttc_centimes', 'totalTtcCentimes'],
  ['total_ttc_options_centimes', 'totalTtcOptionsCentimes'],
  ['client_id', 'clientId'],
  /* Trois faits qui ne s'impriment PAS encore, mais qui décident des places
     de 2c-2 (D24, relecture « contenu » du 27/11) : sans eux, la page ne
     pouvait pas marquer les déchets, le label RGE ni l'attestation
     décennale, et l'écran disait pourtant « ce qui viendra est marqué ». */
  ['dechets_concerne', 'dechetsConcerne'],
  ['energie_travaux', 'energieTravaux'],
  ['engage_decennale', 'engageDecennale'],
  /* QUATORZE FAITS DE PLUS (2c-2, cahier §3.16) — ceux qui décident des blocs
     de droit et de ce qu'ils disent : quand le client paie, les deux
     réponses du chantier (et la date du « Oui », que la base seule pose : elle
     ne s'imprime pas), les déchets du chantier, le label RGE et la
     sous-traitance. Les identifiants choisis (`dechets_lieux`,
     `energie_sous_traitants`) ne s'impriment pas : ils CHOISISSENT les lignes
     des listes ci-dessous. */
  ['acompte_a_la_signature', 'acompteALaSignature'],
  ['chantier_neuf_conso', 'chantierNeufConso'],
  ['chantier_neuf_conso_le', 'chantierNeufConsoLe'],
  ['chantier_neuf_tva', 'chantierNeufTva'],
  ['dechets_quantite_milliemes', 'dechetsQuantiteMilliemes'],
  ['dechets_unite', 'dechetsUnite'],
  ['dechets_flux', 'dechetsFlux'],
  ['dechets_sur_place', 'dechetsSurPlace'],
  ['dechets_lieux', 'dechetsLieux'],
  ['dechets_sans_depot', 'dechetsSansDepot'],
  ['dechets_cout_centimes', 'dechetsCoutCentimes'],
  ['energie_sans_label', 'energieSansLabel'],
  ['energie_sous_traitance', 'energieSousTraitance'],
  ['energie_sous_traitants', 'energieSousTraitants'],
]);
const VENTILATION = Object.freeze([
  ['taux_tva_centiemes', 'taux'],
  ['base_centimes', 'base'],
  ['remise_centimes', 'remise'],
  ['tva_centimes', 'tva'],
  ['nb_lignes', 'nbLignes'],
]);
const LIGNES = Object.freeze([
  ['id', 'id'],
  ['ordre', 'ordre'],
  ['type', 'type'],
  ['designation', 'designation'],
  ['quantite_milliemes', 'quantiteMilliemes'],
  ['unite', 'unite'],
  ['prix_unitaire_centimes', 'prixUnitaireCentimes'],
  ['taux_tva_centiemes', 'tauxTvaCentiemes'],
  ['total_centimes', 'totalCentimes'],
  ['offert', 'offert'],
  ['fourniture_non_comprise', 'fournitureNonComprise'],
  ['urgence', 'urgence'],
]);
const CLIENT = Object.freeze([
  ['nom', 'nom'],
  ['type', 'type'],
  ['siret', 'siret'],
  ['adresse', 'adresse'],
  ['code_postal', 'codePostal'],
  ['ville', 'ville'],
]);
const ENTREPRISE = Object.freeze([
  'siren', 'siret', 'denomination', 'nom_commercial', 'est_ei', 'forme_juridique', 'tva',
  'est_siege', 'adresse', 'code_postal', 'commune', 'maj_insee', 'verifie_le', 'source',
]);
/* Les deux JOURS de l'entreprise, résolus à Paris (D28) : `maj_insee` est
   une date (rendue telle quelle), `verifie_le` un horodatage — lu à l'heure
   du téléphone, « consultée le » changeait de jour selon le fuseau. */
const JOURS_DE_L_ENTREPRISE = Object.freeze(['maj_insee', 'verifie_le']);
const EMETTEUR = Object.freeze([
  'denomination_ei', 'registre', 'greffe_ville', 'capital_centimes', 'capital_variable',
  'en_liquidation', 'locataire_gerant',
  'etablissement_adresse', 'etablissement_code_postal', 'etablissement_ville',
  'siege_adresse', 'siege_code_postal', 'siege_ville',
  'telephone', 'email', 'regime_tva',
  'mediateur_nom', 'mediateur_adresse', 'mediateur_site',
  'garantie_legale_texte', 'garantie_commerciale_texte', 'sav_texte',
  'modalites_paiement_texte', 'modalites_execution_texte', 'reclamations_texte',
  /* M2 (cahier §3.4) : la présentation enregistrée (elle CHOISIT la page,
     elle ne s'imprime pas) et le chemin du logo (jamais imprimé : 2c-3
     copiera le FICHIER, comme une attestation). */
  'presentation_devis', 'logo_chemin',
]);
const ASSURANCES = Object.freeze([
  'nature', 'libelle', 'assureur_nom', 'assureur_coordonnees', 'couverture', 'numero_contrat',
  'valide_jusquau', 'created_at', 'attestation_chemin',
]);
const TARIFS = Object.freeze(['frais_deplacement_centimes', 'frais_deplacement_texte']);
/* `declaration_texte` (2c-2) : le texte que l'artisan a coché en déclarant
   son n° de TVA sur l'honneur. Il ne s'imprime JAMAIS (la provenance d'un
   numéro ne s'imprime pas) ; 2c-3 le figera avec le devis remis. */
const PREUVE_TVA = Object.freeze(['numero', 'siren', 'source', 'reconnu_le', 'declare_le', 'declaration_texte']);
/* LES TROIS LISTES DE « MON ENTREPRISE » (2c-2, cahier §3.16), aux noms de la
   base, SANS `pro_id` ni `created_at` : l'appartenance est au LECTEUR (la RLS
   et `.eq('pro_id', …)`), l'ordre est déjà posé à la capture. */
const LIEUX = Object.freeze(['id', 'raison_sociale', 'adresse', 'code_postal', 'ville', 'type_installation', 'libelle']);
const LABELS = Object.freeze(['id', 'organisme', 'intitule', 'reference', 'categories', 'valide_jusquau', 'justificatif_chemin']);
const SOUS_TRAITANTS = Object.freeze([
  'id', 'raison_sociale', 'siret', 'label_detient', 'label_categories', 'label_valide_jusquau', 'label_justificatif_chemin',
]);

/** Les colonnes, par table : lues par `verifier-apercu` pour comparer au
 *  fichier de la liste. */
export const COLONNES_DE_L_INSTANTANE = Object.freeze({
  devis: Object.freeze(DEVIS.map(([b]) => b)),
  ventilation: Object.freeze(VENTILATION.map(([b]) => b)),
  lignes: Object.freeze(LIGNES.map(([b]) => b)),
  client: Object.freeze(CLIENT.map(([b]) => b)),
  entreprise: ENTREPRISE,
  emetteur: EMETTEUR,
  assurances: ASSURANCES,
  tarifs: TARIFS,
  preuve_tva: PREUVE_TVA,
  lieux: LIEUX,
  labels: LABELS,
  sous_traitants: SOUS_TRAITANTS,
});

/* Une valeur absente de la ligne source vaut `null` : une clé de la liste
   existe toujours quand sa table existe. */
const valeur = (o, cle) => (o && Object.prototype.hasOwnProperty.call(o, cle) && o[cle] !== undefined ? o[cle] : null);
const depuisLApplication = (o, colonnes) => Object.fromEntries(colonnes.map(([base, appli]) => [base, valeur(o, appli)]));
const depuisLaBase = (o, colonnes) => Object.fromEntries(colonnes.map((c) => [c, valeur(o, c)]));
/* Une ligne d'une liste, aux noms de la base : ses tableaux (`categories`,
   `label_categories`) RECOPIÉS — l'instantané ne partage rien avec la
   lecture. */
const ligneDeLaListe = (o, colonnes) => Object.fromEntries(colonnes.map((c) => {
  const v = valeur(o, c);
  return [c, Array.isArray(v) ? [...v] : v];
}));
/* Une liste filtrée par le devis : `null` (pas lue) reste `null`. */
const listeDeLInstantane = (liste, colonnes) => (Array.isArray(liste) ? liste.map((x) => ligneDeLaListe(x, colonnes)) : null);

/* Comparaison PAR POINTS DE CODE (jamais `localeCompare`, §3.6). */
const parPointsDeCode = (a, b) => {
  if (a < b) return -1;
  return a > b ? 1 : 0;
};

/* Un instant de l'appelant : une `Date` (ou ce qui en a la forme) ou un
   nombre de millisecondes. Rien d'autre : une chaîne se lirait selon le
   moteur. */
function instantValable(m) {
  if (m && typeof m === 'object' && typeof m.getTime === 'function') return Number.isFinite(m.getTime());
  return typeof m === 'number' && Number.isFinite(m);
}

const ENTREES = Object.freeze([
  'devisLu', 'entreprise', 'emetteur', 'assurances', 'tarifs', 'preuveTva', 'lieux', 'labels', 'sousTraitants', 'client',
  'maintenant', 'statut', 'mode',
]);
/* Les entrées des FAITS (2c-3a, cahier §4.3) : les mêmes, sans `statut` ni
   `mode` — ce que la base ne sait pas, et que l'application ajoute pour
   l'aperçu. */
const ENTREES_DES_FAITS = Object.freeze(ENTREES.filter((c) => c !== 'statut' && c !== 'mode'));

/** Les listes qu'un aperçu peut refuser de deviner (`liste_non_lue`), sous
 *  le nom que l'instantané leur donne. */
export const LISTES_DE_L_INSTANTANE = Object.freeze(['lieux', 'labels', 'sous_traitants']);

/* Les entrées absentes, dans l'ordre de la liste : une clé oubliée LÈVE. */
const entreesAbsentes = (e, liste) => liste.filter((c) => !Object.prototype.hasOwnProperty.call(e, c) || e[c] === undefined);

/* LES FAITS, CALCULÉS UNE FOIS (2c-3a) : ce qu'`instantaneDuDevis` faisait
   après le contrôle D13 — les trois listes filtrées par le devis, la fiche
   du client, l'entreprise, les assurances, le jour —, sans `statut`, `mode`
   ni `versions`. `nom` ne sert qu'au message d'une faute de l'appelant. Les
   clés sont posées dans l'ordre de l'instantané : `instantaneDuDevis` y
   ajoute les trois siennes, et rend exactement ce qu'il rendait. */
function calculerLesFaits(e, nom) {
  const lu = e.devisLu;
  const d = lu && lu.devis;
  if (!d) return { ok: false, raison: 'devis_absent' };
  const lignesLues = Array.isArray(lu.lignes) ? lu.lignes : [];

  /* LES TROIS LISTES, FILTRÉES PAR LE DEVIS (2c-2, cahier §3.16, BA7) : les
     lieux qu'il choisit, les signes qui portent un travail coché, les
     sous-traitants qu'il nomme — par les règles de `devis.js`, celles de la
     composition et du miroir de la liste « Pour le remettre ». `null` : le
     devis y cherche quelque chose, et la liste n'a pas été lue. */
  const choisis = {
    lieux: lieuxDuDevis(d, e.lieux),
    labels: signesDuDevis(d, e.labels),
    sous_traitants: sousTraitantsDuDevis(d, e.sousTraitants),
  };
  const necessaires = listesNecessaires(d, pourQuiValable(d));
  const besoin = { lieux: necessaires.lieux, labels: necessaires.labels, sous_traitants: necessaires.sousTraitants };
  const nonLue = LISTES_DE_L_INSTANTANE.find((l) => besoin[l] && choisis[l] === null);
  if (nonLue) return { ok: false, raison: 'liste_non_lue', liste: nonLue };

  /* La fiche du client ne vaut que pour le client du DEVIS. Sans client au
     devis, aucune fiche ; une fiche d'un AUTRE client est une faute de
     l'appelant. La comparaison ignore la casse, comme deux `uuid`. */
  let client = null;
  if (d.clientId != null && e.client) {
    if (String(e.client.id).toLowerCase() !== String(d.clientId).toLowerCase()) {
      throw new Error(`${nom} : la fiche passée n’est pas celle du client du devis`);
    }
    client = depuisLApplication(e.client, CLIENT);
  }

  const entreprise = e.entreprise ? depuisLaBase(e.entreprise, ENTREPRISE) : null;
  if (entreprise) {
    for (const c of JOURS_DE_L_ENTREPRISE) entreprise[c] = entreprise[c] == null ? null : jourAParis(entreprise[c]);
  }

  /* Les assurances, DANS L'ORDRE D'IMPRESSION (§3.6) — par la date de
     création comparée par points de code, puis par l'identifiant —, et
     sans l'identifiant, qui ne s'imprime pas : l'ordre suffit. Une date
     VIDE vaut la chaîne vide, donc vient d'abord : la base range de même
     (`created_at nulls first`, prouvé par la parité, situation 8). */
  const assurances = [...(Array.isArray(e.assurances) ? e.assurances : [])]
    .sort((x, y) => parPointsDeCode(String(valeur(x, 'created_at') ?? ''), String(valeur(y, 'created_at') ?? ''))
      || parPointsDeCode(String(valeur(x, 'id') ?? ''), String(valeur(y, 'id') ?? '')))
    .map((a) => depuisLaBase(a, ASSURANCES));

  const jour = jourAParis(e.maintenant);
  const faits = {
    version: VERSION_INSTANTANE,
    devis: {
      ...depuisLApplication(d, DEVIS),
      /* La ventilation telle que la BASE l'a calculée : les taux qui ont des
         lignes, du plus fort au plus faible. */
      ventilation: (Array.isArray(lu.ventilation) ? lu.ventilation : [])
        .filter((v) => Number(v && v.nbLignes) > 0)
        .map((v) => depuisLApplication(v, VENTILATION))
        .sort((a, b) => Number(b.taux_tva_centiemes) - Number(a.taux_tva_centiemes)),
      /* LA RÉPONSE « À QUEL TITRE » VALABLE, jamais imprimée (J9) : elle
         choisit les mentions (D7) et les places de 2c-2 (D24). */
      pour_qui_valable: pourQuiValable(d),
    },
    /* Les lignes, par `ordre` puis `id` (`trierLignes`) : la même règle que
       la base et que l'écran. */
    lignes: trierLignes(lignesLues).map((l) => depuisLApplication(l, LIGNES)),
    entreprise,
    emetteur: e.emetteur ? depuisLaBase(e.emetteur, EMETTEUR) : null,
    assurances,
    tarifs: e.tarifs ? depuisLaBase(e.tarifs, TARIFS) : null,
    preuve_tva: e.preuveTva ? depuisLaBase(e.preuveTva, PREUVE_TVA) : null,
    lieux: listeDeLInstantane(choisis.lieux, LIEUX),
    labels: listeDeLInstantane(choisis.labels, LABELS),
    sous_traitants: listeDeLInstantane(choisis.sous_traitants, SOUS_TRAITANTS),
    client,
    jour,
    annee: Number(jour.slice(0, 4)),
  };
  return { ok: true, faits };
}

/* Les trois clés que l'APPLICATION ajoute aux faits, pour l'aperçu
   seulement (2c-3a, cahier §0.3) : la base ne les sait pas encore. */
const cleDeLApplication = (statut, mode) => ({
  statut,
  mode,
  versions: { composition: VERSIONS_DU_RENDU.composition, gabarit: VERSIONS_DU_RENDU.gabarit },
});

/**
 * LES FAITS D'UN DEVIS (2c-3a, cahier §4.3) — le MIROIR de la fonction de la
 * base `instantane_du_devis` (section 49.10 de `schema.sql`), comme
 * `motifsDeRemise` l'est de `motifs_refus_remise` : la base fait autorité,
 * et ce miroir se PROUVE sur sa sortie (`supabase/cas-instantane.json`,
 * `verifier-apercu` J.1).
 *
 * Les entrées de `instantaneDuDevis`, SANS `statut` ni `mode` (passés, ils
 * sont ignorés) ; toutes les autres obligatoires, `null` explicite pour une
 * absence. Rend `{ ok: true, faits }` (les 14 clés de la base : `version`,
 * `devis`, `lignes`, `entreprise`, `emetteur`, `assurances`, `tarifs`,
 * `preuve_tva`, `lieux`, `labels`, `sous_traitants`, `client`, `jour`,
 * `annee`), ou `{ ok: false, raison: 'devis_absent' }`, ou `{ ok: false,
 * raison: 'liste_non_lue', liste }`. AUCUN contrôle D13 : la base rend les
 * faits d'un devis contradictoire, et c'est l'application qui refuse
 * l'aperçu (`instantaneDeLaBase`, `instantaneDuDevis`).
 * LÈVE sur une entrée absente, un `maintenant` illisible, ou une fiche de
 * client qui n'est pas celle du devis.
 */
export function faitsDuDevis(entrees) {
  const e = entrees && typeof entrees === 'object' ? entrees : {};
  const manquantes = entreesAbsentes(e, ENTREES_DES_FAITS);
  if (manquantes.length) throw new Error(`faitsDuDevis : entrée absente (${manquantes.join(', ')}) — passez null`);
  if (!instantValable(e.maintenant)) throw new Error('faitsDuDevis : « maintenant » absent ou illisible');
  return calculerLesFaits(e, 'faitsDuDevis');
}

/**
 * L'INSTANTANÉ D'UN DEVIS (§3.10).
 *
 * `entrees` = `{ devisLu, entreprise, emetteur, assurances, tarifs,
 * preuveTva, lieux, labels, sousTraitants, client, maintenant, statut, mode }`,
 * TOUTES obligatoires : une
 * absence se passe en `null` EXPLICITE (une clé oubliée LÈVE — un appelant
 * qui oublie le client ne doit pas fabriquer un devis « sans client »).
 *   - `devisLu` : ce que rend `api.unDevis(id)` (`{ devis, lignes,
 *     ventilation }`, aux noms de l'application) ;
 *   - `entreprise` : la ligne de `entreprise_registre` (`api.monEntreprise`) ;
 *   - `emetteur`, `assurances`, `tarifs`, `preuveTva` : les lignes brutes de
 *     `api.monEmetteur()` ;
 *   - `lieux`, `labels`, `sousTraitants` : les listes ENTIÈRES de
 *     `api.monEmetteur()` (lignes brutes), ou `null` quand la lecture n'a
 *     pas pu les rendre (une table que la base ne connaît pas encore) ; seules
 *     les lignes que le devis CHOISIT entrent dans l'instantané (`lieuxDuDevis`,
 *     `signesDuDevis`, `sousTraitantsDuDevis`, `devis.js`) ;
 *   - `client` : la fiche du carnet (`clientDepuisBase`), ou `null` ;
 *   - `maintenant` : une `Date` ou des millisecondes, donnée par l'appelant ;
 *   - `statut` : `STATUT` (`legal.js`) ; `mode` : `apercu` ou `exemple`.
 *
 * Rend `{ ok: true, instantane }`, ou :
 *   - `{ ok: false, raison: 'devis_absent' }` quand il n'y a pas de devis ;
 *   - `{ ok: false, raison: 'regime_contradictoire', phrase }` dans les DEUX
 *     cas de D13 seulement — la franchise avec des lignes taxées, le régime
 *     non déclaré avec des lignes chiffrées —, avec la phrase EXACTE de
 *     `coherenceRegime`. Au régime réel, une ligne à 0 n'empêche PAS
 *     l'aperçu (C-m1) : elle imprime « sans TVA » et un marqueur ;
 *   - `{ ok: false, raison: 'liste_non_lue', liste }` (2c-2, cahier §3.16,
 *     D17) quand une liste dont le devis a besoin (`listesNecessaires`) n'a
 *     pas été lue ET que le devis y cherche quelque chose : `liste` vaut
 *     `lieux`, `labels` ou `sous_traitants`. Jamais un bloc deviné : ce
 *     qu'Opus n'a pas lu ne s'imprime pas.
 * LÈVE sur un mode hors liste, un `maintenant` absent ou illisible, un statut
 * inconnu, une clé d'entrée manquante, ou une fiche de client qui n'est pas
 * celle du devis : des fautes de programmation, pas des états de l'écran.
 *
 * DEPUIS 2c-3a : les FAITS sont calculés par `calculerLesFaits` (le corps de
 * `faitsDuDevis`), et la sortie est la même, au caractère près (B.15, H.6 et
 * les deux références des pages le tiennent).
 */
export function instantaneDuDevis(entrees) {
  const e = entrees && typeof entrees === 'object' ? entrees : {};
  const manquantes = entreesAbsentes(e, ENTREES);
  if (manquantes.length) throw new Error(`instantaneDuDevis : entrée absente (${manquantes.join(', ')}) — passez null`);
  if (!MODES.includes(e.mode)) throw new Error(`instantaneDuDevis : mode inconnu « ${String(e.mode)} »`);
  if (!instantValable(e.maintenant)) throw new Error('instantaneDuDevis : « maintenant » absent ou illisible');
  if (!STATUTS_EDITEUR.includes(e.statut)) throw new Error(`instantaneDuDevis : statut inconnu « ${String(e.statut)} »`);

  const lu = e.devisLu;
  const d = lu && lu.devis;
  if (!d) return { ok: false, raison: 'devis_absent' };
  const lignesLues = Array.isArray(lu.lignes) ? lu.lignes : [];

  /* D13 : deux cas seulement. `coherenceRegime` écrit aussi une phrase pour
     le régime réel (une ligne à 0) : là, pas de refus. */
  const regime = e.emetteur ? depuisLaBase(e.emetteur, EMETTEUR).regime_tva : null;
  if (regime !== 'reel') {
    const phrase = coherenceRegime(lignesLues, regime === 'franchise' ? 'franchise' : null);
    if (phrase) return { ok: false, raison: 'regime_contradictoire', phrase };
  }

  const r = calculerLesFaits(e, 'instantaneDuDevis');
  if (!r.ok) return r;
  return { ok: true, instantane: { ...r.faits, ...cleDeLApplication(e.statut, e.mode) } };
}

/* LES 14 CLÉS DE LA BASE (cahier §3.2), dans l'ordre où elle les pose. */
const CLES_DE_LA_BASE = Object.freeze([
  'version', 'devis', 'lignes', 'entreprise', 'emetteur', 'assurances', 'tarifs', 'preuve_tva',
  'lieux', 'labels', 'sous_traitants', 'client', 'jour', 'annee',
]);
const LISTES_DE_LA_BASE = Object.freeze(['lignes', 'assurances', 'lieux', 'labels', 'sous_traitants']);
const OBJETS_OU_RIEN = Object.freeze(['entreprise', 'emetteur', 'tarifs', 'preuve_tva', 'client']);
const estObjet = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
/* « AAAA-MM-JJ », lu caractère par caractère (aucune horloge, aucun moteur
   de dates). */
const CHIFFRES = '0123456789';
const estUnJour = (j) => typeof j === 'string' && j.length === 10 && j[4] === '-' && j[7] === '-'
  && [0, 1, 2, 3, 5, 6, 8, 9].every((i) => CHIFFRES.includes(j[i]));

/* LES CLÉS ATTENDUES DANS CHAQUE OBJET IMBRIQUÉ (relecture ECR-3) : celles
   de la liste fermée (`COLONNES_DE_L_INSTANTANE`), et, pour le devis, ses
   deux clés calculées (`ventilation`, `pour_qui_valable`). Seule leur
   PRÉSENCE est jugée : une clé ABSENTE ou RENOMMÉE — le cas dangereux, qui
   composait en silence une page fausse (un total, un nom de client), ou
   faisait lever la composition — est refusée ; une clé EN TROP reste
   acceptée (sinon chaque colonne ajoutée par la base forcerait la montée de
   la version). Le premier niveau, lui, reste fermé : les 14 clés, ni plus
   ni moins. */
const CLES_IMBRIQUEES = Object.freeze({
  devis: Object.freeze([...COLONNES_DE_L_INSTANTANE.devis, 'ventilation', 'pour_qui_valable']),
  lignes: COLONNES_DE_L_INSTANTANE.lignes,
  entreprise: COLONNES_DE_L_INSTANTANE.entreprise,
  emetteur: COLONNES_DE_L_INSTANTANE.emetteur,
  assurances: COLONNES_DE_L_INSTANTANE.assurances,
  tarifs: COLONNES_DE_L_INSTANTANE.tarifs,
  preuve_tva: COLONNES_DE_L_INSTANTANE.preuve_tva,
  lieux: COLONNES_DE_L_INSTANTANE.lieux,
  labels: COLONNES_DE_L_INSTANTANE.labels,
  sous_traitants: COLONNES_DE_L_INSTANTANE.sous_traitants,
  client: COLONNES_DE_L_INSTANTANE.client,
});
const aLesCles = (o, cles) => cles.every((c) => Object.prototype.hasOwnProperty.call(o, c));

/* La FORME des faits rendus par la base (PT-10) : les 14 clés, ni plus ni
   moins, et leurs genres ; puis, dans chaque objet imbriqué — le devis,
   chaque taux de sa ventilation, chaque élément des listes, chaque objet
   présent —, les clés attendues (`CLES_IMBRIQUEES`, ECR-3). */
function formeDeLaBase(f) {
  const cles = Object.keys(f);
  if (cles.length !== CLES_DE_LA_BASE.length || !CLES_DE_LA_BASE.every((c) => Object.prototype.hasOwnProperty.call(f, c))) return false;
  if (!estObjet(f.devis) || !Array.isArray(f.devis.ventilation) || !f.devis.ventilation.every(estObjet)) return false;
  if (!LISTES_DE_LA_BASE.every((c) => Array.isArray(f[c]) && f[c].every(estObjet))) return false;
  if (!OBJETS_OU_RIEN.every((c) => f[c] === null || estObjet(f[c]))) return false;
  if (!estUnJour(f.jour)) return false;
  if (!(Number.isInteger(f.annee) && f.annee === Number(f.jour.slice(0, 4)))) return false;
  if (!aLesCles(f.devis, CLES_IMBRIQUEES.devis)) return false;
  if (!f.devis.ventilation.every((v) => aLesCles(v, COLONNES_DE_L_INSTANTANE.ventilation))) return false;
  if (!LISTES_DE_LA_BASE.every((c) => f[c].every((x) => aLesCles(x, CLES_IMBRIQUEES[c])))) return false;
  return OBJETS_OU_RIEN.every((c) => f[c] === null || aLesCles(f[c], CLES_IMBRIQUEES[c]));
}

/**
 * L'INSTANTANÉ À PARTIR DES FAITS DE LA BASE (2c-3a, cahier §4.3) — ce que
 * rend `instantane_du_devis` (une ligne de la base), complété de ce que
 * l'application ajoute pour l'aperçu : `statut`, `mode`, `versions`.
 *
 * Rend `{ ok: true, instantane }` — la forme de `instantaneDuDevis` —, ou :
 *   - `{ ok: false, raison: 'base_en_retard', version }` : la base rend une
 *     forme PLUS ANCIENNE que celle que cette application compose (la
 *     migration n'est pas passée) ;
 *   - `{ ok: false, raison: 'version_base', version }` : une forme PLUS
 *     RÉCENTE (l'application est en retard) ;
 *   - `{ ok: false, raison: 'forme_base' }` : une version illisible, pas
 *     exactement les 14 clés de leurs genres, ou (relecture ECR-3) une clé
 *     attendue qui manque dans un objet imbriqué (le devis, un taux de sa
 *     ventilation, un élément d'une liste, un objet présent ; une clé EN
 *     TROP y reste acceptée). Seules la PRÉSENCE et le genre sont jugés, pas
 *     le type de chaque valeur : une exception plus loin reste possible, et
 *     c'est `composerLApercu` qui, sur ce chemin, la change à son tour en
 *     `forme_base` (« Revenir au devis », jamais « Réessayer » sur le même
 *     échec) ;
 *   - `{ ok: false, raison: 'regime_contradictoire', phrase }` : D13, refait
 *     sur les lignes de la base, avec la phrase de `coherenceRegime`.
 * LÈVE sur un statut ou un mode inconnus : des fautes de programmation.
 */
export function instantaneDeLaBase(faits, { statut, mode } = {}) {
  if (!MODES.includes(mode)) throw new Error(`instantaneDeLaBase : mode inconnu « ${String(mode)} »`);
  if (!STATUTS_EDITEUR.includes(statut)) throw new Error(`instantaneDeLaBase : statut inconnu « ${String(statut)} »`);
  if (!estObjet(faits) || !Number.isInteger(faits.version)) return { ok: false, raison: 'forme_base' };
  if (faits.version < VERSION_INSTANTANE) return { ok: false, raison: 'base_en_retard', version: faits.version };
  if (faits.version > VERSION_INSTANTANE) return { ok: false, raison: 'version_base', version: faits.version };
  if (!formeDeLaBase(faits)) return { ok: false, raison: 'forme_base' };
  const regime = faits.emetteur ? faits.emetteur.regime_tva : null;
  if (regime !== 'reel') {
    const phrase = coherenceRegime(faits.lignes.map(ligneDepuisBase), regime === 'franchise' ? 'franchise' : null);
    if (phrase) return { ok: false, raison: 'regime_contradictoire', phrase };
  }
  return { ok: true, instantane: { ...faits, ...cleDeLApplication(statut, mode) } };
}

/**
 * LES CHEMINS DES CLÉS d'un instantané, pour les comparer au fichier de la
 * liste : `devis.objet`, `lignes[].designation`, `devis.ventilation[].tva_centimes`…
 * Un tableau d'OBJETS se dit `[]` (vide, il ne produit rien) ; un tableau
 * de VALEURS SIMPLES est une feuille — c'est une colonne `text[]` de la base
 * (`devis.energie_travaux`), pas une table ; un objet `null` (pas
 * d'entreprise, pas de client) ne produit que son propre chemin. Les
 * feuilles seulement.
 */
export function cheminsDeLInstantane(instantane) {
  const chemins = new Set();
  const simple = (x) => x === null || typeof x !== 'object';
  const parcourir = (v, prefixe) => {
    if (Array.isArray(v) && v.length > 0 && v.every(simple)) {
      chemins.add(prefixe);
      return;
    }
    if (Array.isArray(v)) {
      v.forEach((x) => parcourir(x, `${prefixe}[]`));
      return;
    }
    if (v && typeof v === 'object') {
      Object.keys(v).forEach((k) => parcourir(v[k], prefixe ? `${prefixe}.${k}` : k));
      return;
    }
    chemins.add(prefixe);
  };
  parcourir(instantane, '');
  return chemins;
}

/**
 * LES CHEMINS OÙ DEUX OBJETS JSON DIFFÈRENT (2c-3a, cahier §4.3) — la liste
 * TRIÉE (par points de code) des chemins de FEUILLES, avec l'indice des
 * listes (`lignes[3].designation`) : une valeur ou un type différents, une
 * clé en trop ou en moins, une longueur de liste différente (le chemin de la
 * liste). `sauf` : des chemins exceptés, eux et tout ce qu'ils contiennent
 * (`jour`, `annee`). Deux racines différentes qui ne sont pas des objets :
 * `(racine)`. Elle sert la comparaison d'Opus Dev, qui ne dit jamais une
 * valeur : seulement OÙ la base et le téléphone ne s'accordent pas.
 */
export function cheminsQuiDifferent(a, b, { sauf = [] } = {}) {
  const exceptes = new Set(Array.isArray(sauf) ? sauf : []);
  const trouves = [];
  const genre = (x) => {
    if (x === null) return 'null';
    if (Array.isArray(x)) return 'liste';
    return typeof x;
  };
  const parcourir = (x, y, chemin) => {
    if (chemin && exceptes.has(chemin)) return;
    const gx = genre(x);
    const gy = genre(y);
    if (gx !== gy) { trouves.push(chemin || '(racine)'); return; }
    if (gx === 'liste') {
      if (x.length !== y.length) { trouves.push(chemin || '(racine)'); return; }
      x.forEach((v, i) => parcourir(v, y[i], `${chemin}[${i}]`));
      return;
    }
    if (gx === 'object') {
      const cles = [...new Set([...Object.keys(x), ...Object.keys(y)])];
      cles.forEach((k) => {
        const ici = chemin ? `${chemin}.${k}` : k;
        const dansX = Object.prototype.hasOwnProperty.call(x, k);
        const dansY = Object.prototype.hasOwnProperty.call(y, k);
        if (dansX !== dansY) {
          if (!exceptes.has(ici)) trouves.push(ici);
          return;
        }
        parcourir(x[k], y[k], ici);
      });
      return;
    }
    if (!Object.is(x, y)) trouves.push(chemin || '(racine)');
  };
  parcourir(a, b, '');
  return [...new Set(trouves)].sort(parPointsDeCode);
}
