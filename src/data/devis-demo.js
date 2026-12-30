/**
 * LE CHIFFRAGE EN DÉMONSTRATION — lot 1 du module devis (étape 4, 22/10/2026).
 *
 * POURQUOI CE FICHIER FAIT PLUS QUE RANGER DES DONNÉES
 * ----------------------------------------------------
 * Sans fichier `.env`, `api.js` n'a pas de base : chaque écriture finirait
 * en `noop`, et l'écran de saisie aurait l'air parfait pendant que la vraie
 * base refuserait l'enregistrement — la règle qui a déjà coûté cher
 * (CLAUDE.md, le format « montage »). La démonstration du devis doit donc
 * FAIRE VIVRE le mécanisme, pas le simuler :
 *   - les écritures passent par la MÊME file d'écriture que sur la vraie
 *     base (`file-ecriture.js`), avec ses états (« enregistrement… »,
 *     « non enregistrée », « Réessayer ») — c'est la seule façon de les voir
 *     sans `.env` ;
 *   - ce qui suit joue le rôle de la BASE : les miroirs des déclencheurs
 *     (`nettoyerDevis`, `nettoyerLigne`), des contraintes (`validerDevis`,
 *     `validerLigne`, dans l'ordre alphabétique de PostgreSQL), du
 *     recalcul (`totauxDevis`), et des refus écrits par la section 49.6
 *     (OP013 à OP017) — AVEC LES MOTS DE LA BASE (`REFUS_DEVIS`, comparés à
 *     `schema.sql` par `verifier-devis`). Jamais plus aimable que le
 *     serveur ;
 *   - les totaux ne sont PAS écrits dans les données : ils sont calculés au
 *     chargement, et `verifier-devis` refait le calcul ;
 *   - les dates sont CALCULÉES depuis l'heure où l'on regarde (« il y a
 *     2 h », « il y a 3 jours ») : une date figée dans ce fichier vieillirait
 *     (la leçon des demandes de démonstration du 04/10).
 *
 * Ce fichier n'importe que des fichiers purs (`devis.js`, `postes.js`,
 * `erreurs.js`, `demo.js`, `emetteur-demo.js`, et depuis 2c-3b-4a
 * `instantane-devis.js`) : `verifier-devis` et `verifier-postes` le FONT
 * TOURNER sous `node` — il écrit des lignes et des postes, en refuse, en
 * retire, et compare ce qu'il rend à ce que la base rendrait. Et il ne
 * retouche AUCUNE donnée de démonstration existante : `initialDemandesRecues`,
 * `emetteur-demo.js` et `tarifs-demo.js` sont lus par d'autres contrôles.
 *
 * LA BASE DE POSTES (lot P, section 50) vit dans la même base de
 * démonstration : huit postes (`fabriquerPostesDemo`), les mêmes refus que
 * la base — dans le même ordre, avec les mêmes noms —, le doublon reconnu à
 * une variante près, le plafond (OP018, avec la phrase de la base),
 * l'écriture SOUS CONDITION sur la date lue, et un devis supprimé qui vide
 * le lien d'origine de ses postes. UNE REQUÊTE DE POSTES À LA FOIS : la
 * seconde attend la première, comme sur la vraie base où le plafond se
 * compte sous un verrou — c'est ce qui fait vivre « ce poste existe déjà »
 * sans `.env`.
 *
 * LE JEU, ET CE QU'IL PERMET DE VOIR SANS `.env`
 * ----------------------------------------------
 *   1. « Rénovation salle de bains » pour Mme Martin (`cl-martin`), ouvert
 *      depuis sa fiche (`devisDepuisClient` : le lieu des travaux est la
 *      COPIE de son adresse) : une zone, une pièce AVEC ses surfaces, quatre
 *      postes à DEUX taux (10 % et 20 %) — dont une main-d'œuvre à l'heure,
 *      une « Chape sèche avant carrelage collé » à 45,00 € le m², et une
 *      ligne « fourniture non comprise » —, un poste « Offert » QUI GARDE SA
 *      VALEUR, une réserve, une option, une retenue de garantie de 5 % ;
 *   2. un brouillon SANS client (« Pour qui ? — à choisir ») : la même
 *      chape à 52,00 €, et sa variante « fourniture non comprise » à
 *      38,00 €. Sans eux, « deux prix → UNE proposition qui porte les deux »
 *      (la réponse du 23/10, lot P) et « avec et sans fourniture → deux
 *      propositions » ne se verraient nulle part sans `.env` (ce paragraphe
 *      disait « deux prix → deux suggestions » jusqu'au lot P) ;
 *   3. le lien vers une DEMANDE se vit par le geste, pas par une donnée
 *      truquée : la demande de devis de démonstration est « en attente »
 *      (`demo.js`) ; on l'ACCEPTE dans « Pour moi », et « Faire un devis »
 *      apparaît — le brouillon qu'il ouvre porte son lien, et la base de
 *      démonstration vérifie qu'elle vous est adressée (OP013) et qu'il n'y
 *      en a pas déjà vingt (OP017) ;
 *   4. depuis le lot P, le second devis porte trois lignes de plus (des
 *      orthographes qui se regroupent, une ligne qui porte un poste écrit
 *      autrement) : la mémoire, sur « chape », rend désormais DEUX
 *      propositions (52 € puis 45 € dans la même, et 38 € « fourniture non
 *      comprise »), la base de postes en tête quand elle les connaît ;
 *   5. depuis le lot 2b-1, deux brouillons de plus pour Mme Martin, plus
 *      anciens que les deux premiers (« Mes devis » les range en bas) :
 *      « Muret de clôture », dont « Ce devis » est COMPLET (client, lieu,
 *      délai, validité, poste, acompte avec sa nature) — la liste « Ce qu'il
 *      manque pour remettre ce devis » y dit « rien ne manque » pour le devis,
 *      et garde les cinq manques de l'entreprise de démonstration ; et
 *      « Terrasse en bois », à qui il ne manque que la validité et la nature
 *      de l'acompte. Sans eux, ces deux états ne se verraient nulle part sans
 *      `.env` (critique E-14). « Mes devis » montre donc QUATRE brouillons
 *      — CINQ depuis 2b-6 (point 8) : les contrôles qui en comptaient deux,
 *      puis quatre, changent avec cette raison ;
 *   6. depuis 2b-4, le prix du devis LUI-MÊME : « Muret » est GRATUIT (il
 *      reste à « rien ne manque » et sans avis), « Terrasse » est PAYANT
 *      (30,00 € TTC : ses deux points ne bougent pas, et l'avis du devis
 *      payant se voit), et les deux premiers n'en disent rien (`null`
 *      ÉCRIT) — le point « Dites si le devis lui-même est gratuit ou
 *      payant » se voit sur eux. Un brouillon NEUF naît sans prix
 *      (`videDevis`), donc avec ce point ;
 *   7. depuis 2b-5, les DÉCHETS DU CHANTIER (cahier T15) : « Muret » et
 *      « Terrasse » répondent « Oui » et remplissent les quatre rubriques —
 *      quantité (en m³ pour l'un, en tonnes pour l'autre), tri, le lieu de
 *      dépôt de démonstration (`LIEU_DEPOT_DEMO_ID`, `emetteur-demo.js`, un
 *      lieu INVENTÉ), coût estimé : ils gardent leurs parcours (« rien ne
 *      manque » pour « Muret », deux points pour « Terrasse ») ; « Rénovation
 *      salle de bains » répond « Oui » mais n'a pas de coût estimé — on y
 *      voit `devis_dechets_rubriques`, et son bouton ouvre la carte SUR le
 *      coût ; « Sol du séjour » ne répond pas — on y voit `devis_dechets`.
 *      La démonstration ne répond JAMAIS « Non » à la place d'un devis. Les
 *      huit colonnes sont ÉCRITES sur chaque devis, `null` quand rien n'est
 *      dit (jamais une clé absente). Un brouillon NEUF naît sans réponse
 *      (`videDevis`), donc avec le point `devis_dechets` ;
 *   8. depuis 2b-6, les TRAVAUX D'ÉNERGIE ET LE LABEL RGE (cahier T14) :
 *      « Muret » et « Terrasse » répondent « Aucun de ces travaux » (ils
 *      gardent leurs parcours) ; « Sol du séjour » ne répond pas — on y voit
 *      `devis_energie` ; « Rénovation salle de bains » coche la ventilation,
 *      que rien ne porte, et sa réponse « à quel titre » est vide — on y voit
 *      `devis_energie_mentions_prudence` ; et un CINQUIÈME brouillon,
 *      « Isolation des combles et des murs », à titre privé, complet aux
 *      rangs 1 à 13, coche les deux : les murs portés par le signe de
 *      qualité de démonstration, les combles par aucun — on y voit
 *      `devis_energie_mentions` (« La loi ») et l'avis du label qui finit
 *      avant la fin de validité du devis. Le plus ancien des cinq : « Mes
 *      devis » le range en dernier. Les signes de qualité et les
 *      sous-traitants de démonstration vivent dans la fiche
 *      (`emetteur-demo.js`), comme les lieux. Les quatre colonnes sont
 *      ÉCRITES sur chaque devis (`energie`), `null` quand rien n'est dit ;
 *      un brouillon NEUF naît sans réponse, donc avec `devis_energie`.
 *
 * L'artisan est la fiche `1` — un NOMBRE ici, une CHAÎNE ailleurs
 * (`Object.keys()`) : toute comparaison passe par `String()`, le piège des
 * trois `===` du lot E.
 */
import {
  nettoyerDevis, validerDevis, nettoyerLigne, validerLigne, totauxDevis, trierLignes, trierDevis,
  devisDepuisClient, choisirChamps, CHAMPS_DEVIS, CHAMPS_LIGNE, TYPES_CHIFFRES, LIGNES_MAX,
  DEVIS_PAR_DEMANDE_MAX, PLAFOND_LISTE, MEMOIRE_MAX, DELAI_PAR_DEFAUT, cleDeLigne, demandeDuDevis,
  cheminDuDocument,
} from '../lib/devis.js';
import { nettoyerPoste, validerPoste, POSTES_MAX } from '../lib/postes.js';
import {
  REFUS_DEVIS, SUPPRESSION_DEPASSEE, REFUS_POSTES, REFUS_DEMANDES, REFUS_VALIDATION, REFUS_REPONSE,
  REFUS_NOUVELLE_VERSION,
} from '../lib/erreurs.js';
/* 2c-5a : le jour décalé (sans `new Date('AAAA-MM-JJ')`), les cases et les
   réponses de « Mes devis » — un fichier pur, qui n'importe que
   `formats.js`. */
import {
  jourDecale, dateCourte, CASES_DE_LA_LISTE, CARTES_PAR_CASE, SUITES, FACONS,
} from '../lib/reponse-devis.js';
/* 2c-3b-4a : la composition et le gabarit que figent les graines — un
   fichier pur, que `node` fait tourner (il n'importe que `devis.js` et
   `formats.js`). */
import { VERSIONS_DU_RENDU } from '../lib/instantane-devis.js';
import { initialClients } from './demo.js';
/* 2c-3b-4a : l'année de Paris d'une graine validée (`formats.js` n'importe rien). */
import { jourAParis } from '../lib/formats.js';
/* 2b-5 : l'identifiant du lieu de dépôt de démonstration — `emetteur-demo.js`
   n'importe RIEN : ce fichier reste ouvrable par `node`. */
import { LIEU_DEPOT_DEMO_ID } from './emetteur-demo.js';

/** L'artisan de démonstration : la fiche 1 (`Object.keys(proProfiles)[0]`). */
export const PRO_DEMO_DEVIS = 1;

const MINUTE = 60_000;
const HEURE = 60 * MINUTE;
const JOUR = 24 * HEURE;

/** Les identifiants des devis de démonstration — des UUID v4, comme ceux
 *  que le téléphone fabrique (`identifiant.js`). Deux depuis le lot 1 ;
 *  deux de plus au lot 2b-1 (`muret`, `terrasse`), pour la liste « Ce qu'il
 *  manque pour remettre ce devis » — voir `fabriquerDevisDemo`. */
export const DEVIS_DEMO_IDS = Object.freeze({
  renovation: 'de000001-0000-4000-8000-000000000001',
  sejour: 'de000002-0000-4000-8000-000000000002',
  muret: 'de000003-0000-4000-8000-000000000003',
  terrasse: 'de000004-0000-4000-8000-000000000004',
  /* 2b-6 (cahier T14) : le cinquième, pour le rang 14 et l'avis du label. */
  isolation: 'de000005-0000-4000-8000-000000000005',
  /* 2c-3b-4a (plan A.2) : les deux GRAINES validées — versées dans la base
     de démonstration par le seul drapeau `avecValidesDeDemonstration`
     (`fabriquerDevisValidesDemo`, plus bas). */
  valide: 'de000006-0000-4000-8000-000000000006',
  aRanger: 'de000007-0000-4000-8000-000000000007',
  /* 2c-5a (cahier 2c-5 v2 §5.8, ECRAN-26) : les graines de la réponse
     notée — un devis rangé du jour, un dont la validité finit dans deux
     jours, un noté accepté, un à modifier, un refusé, un sans suite, un
     « à ranger » à la validité finie. Versées, elles aussi, par le seul
     drapeau (`fabriquerDevisValidesDemo`). */
  duJour: 'de000008-0000-4000-8000-000000000008',
  finProche: 'de000009-0000-4000-8000-000000000009',
  accepte: 'de000010-0000-4000-8000-000000000010',
  aModifier: 'de000011-0000-4000-8000-000000000011',
  refuse: 'de000012-0000-4000-8000-000000000012',
  sansSuite: 'de000013-0000-4000-8000-000000000013',
  aRangerFini: 'de000014-0000-4000-8000-000000000014',
  /* 2c-5b (plan, étape 3) : la NOUVELLE VERSION — un brouillon qui fait suite
     au devis « à modifier », puis une paire validée (l'ancien et sa version).
     Les numéros 15 à 42 sont pris par `DEVIS_DEMO_ACCEPTES`. */
  versionEnCours: 'de000043-0000-4000-8000-000000000043',
  versionAncienne: 'de000044-0000-4000-8000-000000000044',
  versionValidee: 'de000045-0000-4000-8000-000000000045',
});

/* 2c-5a (cahier 2c-5 v2 §5.8) : ASSEZ D'ACCEPTÉS POUR QU'UNE CASE SOIT
   COUPÉE — « Acceptés » montre 28 cartes au plus (`CARTES_PAR_CASE`, 57.6) ;
   avec la graine `accepte`, ces 28 de plus en font 29, donc une carte que la
   case ne montre pas, et la phrase qui le dit. Leurs identifiants suivent
   ceux de `DEVIS_DEMO_IDS` (de000015 à de000042). */
export const ACCEPTES_DE_DEMONSTRATION = 28;
export const DEVIS_DEMO_ACCEPTES = Object.freeze(Array.from({ length: ACCEPTES_DE_DEMONSTRATION }, (_, k) => {
  const n = String(15 + k);
  return `de${n.padStart(6, '0')}-0000-4000-8000-${n.padStart(12, '0')}`;
}));

/* Le devis d'une ligne de démonstration, par son numéro (1 à 5). */
const DEVIS_PAR_NUMERO = Object.freeze({
  1: DEVIS_DEMO_IDS.renovation,
  2: DEVIS_DEMO_IDS.sejour,
  3: DEVIS_DEMO_IDS.muret,
  4: DEVIS_DEMO_IDS.terrasse,
  5: DEVIS_DEMO_IDS.isolation,
});

/* L'identifiant d'une ligne de démonstration : le devis, puis son rang —
   `de0001a0-…` pour le premier devis, `de0002a0-…` pour le second, comme
   depuis le lot 1 (des contrôles les nomment), puis `de0003a0`, `de0004a0`. */
const idLigne = (devis, rang) => `de${String(devis).padStart(4, '0')}a0-0000-4000-8000-${String(rang).padStart(12, '0')}`;

/**
 * L'ANCIENNETÉ DES DEMANDES DE DÉMONSTRATION.
 *
 * `initialDemandesRecues` (`demo.js`) dit son ancienneté en TEXTE (« Il y a
 * 21 j », « Il y a 2 h », « Hier ») et ne porte aucune date — et on n'y
 * touche pas : d'autres contrôles la lisent. Or « depuis une demande du
 * 15/09/2026 » (`origineLisible`) a besoin de la date qu'elle aurait en
 * base. Elle est donc calculée ICI, au moment où l'on regarde, d'après ce
 * même texte. Sans elle, un devis ouvert depuis une demande dirait
 * « depuis une demande » tout court — la phrase réservée au lien devenu
 * vide, c'est-à-dire un mensonge.
 */
const ANCIENNETE_DEMANDES = Object.freeze({
  /* Une urgence d'électricité vieille de trois semaines (décision du
     26/10/2026, voir `demo.js`) : « Il y a 21 j » là-bas, 21 jours ici. */
  'dr-sos-1': 21 * JOUR,
  'dr-devis-1': 2 * HEURE,
  'dr-rappel-1': 26 * HEURE,
});

/** La date « en base » d'une demande de démonstration, ou `null`. */
export function dateDeDemandeDemo(id, maintenant = new Date()) {
  const ecart = ANCIENNETE_DEMANDES[id];
  return ecart === undefined ? null : new Date(maintenant.getTime() - ecart).toISOString();
}

/**
 * Les deux devis et leurs lignes, AUX NOMS DE L'APPLICATION (camelCase),
 * datés depuis `maintenant`. Aucun total : la base de démonstration les
 * calcule (`creerBaseDevisDemo`), et `verifier-devis` vérifie qu'aucun
 * n'est écrit ici.
 */
/* LES HUIT COLONNES DES DÉCHETS d'un devis de démonstration (2b-5), TOUTES
   écrites — `null` quand rien n'est dit, jamais une clé absente : la
   cohérence de 2b-4 (une clé absente se lirait `undefined`, et la carte
   comparerait `undefined` à `null`). Les listes sont des tableaux NEUFS,
   jamais vides (la base refuse `[]`). */
function dechets({
  concerne = null, quantite = null, unite = null, flux = null, surPlace = null, lieux = null, sansDepot = null, cout = null,
} = {}) {
  return {
    dechetsConcerne: concerne,
    dechetsQuantiteMilliemes: quantite,
    dechetsUnite: unite,
    dechetsFlux: flux ? [...flux] : null,
    dechetsSurPlace: surPlace ? [...surPlace] : null,
    dechetsLieux: lieux ? [...lieux] : null,
    dechetsSansDepot: sansDepot,
    dechetsCoutCentimes: cout,
  };
}

/* LES QUATRE COLONNES DE L'ÉNERGIE d'un devis de démonstration (2b-6,
   cahier T14), TOUTES écrites — `null` quand rien n'est dit, jamais une clé
   absente (la règle des déchets) ; des listes NEUVES, jamais vides (la base
   refuse `[]`). Rien n'y est déduit de l'objet du devis ni de ses lignes :
   « Opus propose, l'artisan confirme » vaut aussi pour la démonstration. */
function energie({
  travaux = null, sansLabel = null, sousTraitance = null, sousTraitants = null,
} = {}) {
  return {
    energieTravaux: travaux ? [...travaux] : null,
    energieSansLabel: sansLabel ? [...sansLabel] : null,
    energieSousTraitance: sousTraitance,
    energieSousTraitants: sousTraitants ? [...sousTraitants] : null,
  };
}

export function fabriquerDevisDemo(maintenant = new Date()) {
  const t = maintenant.getTime();
  const il = (ms) => new Date(t - ms).toISOString();
  /* Le numéro d'écriture d'une ligne ancienne : l'heure de son écriture en
     millisecondes, comme la file le fabrique (49.5 bis). Toujours au plus
     l'horloge de son devis. */
  const num = (ms) => t - ms;
  const martin = initialClients.find((c) => c.id === 'cl-martin') || { id: 'cl-martin' };

  const devis = [
    {
      id: DEVIS_DEMO_IDS.renovation,
      proId: PRO_DEMO_DEVIS,
      quoteRequestId: null,
      sosRequestId: null,
      ...devisDepuisClient(martin),
      statut: 'brouillon',
      objet: 'Rénovation salle de bains',
      delaiExecution: DELAI_PAR_DEFAUT.texte,
      retenueGarantieCentiemes: 500,
      /* 2b-4 (cahier T13) : le prix du devis LUI-MÊME n'est pas dit — `null`
         ÉCRIT, jamais une clé absente (A-7) : c'est ici que le point
         « Dites si le devis lui-même est gratuit ou payant » se voit sans
         `.env`. */
      coutDevisCentimes: null,
      /* 2b-5 (T15) : « Oui », une quantité, le tri, le lieu — mais PAS de coût
         estimé : la rubrique qui manque. Le point `devis_dechets_rubriques`
         se voit ici sans `.env`, et son bouton ouvre la carte SUR le coût. */
      ...dechets({
        concerne: true, quantite: 2500, unite: 'm3', flux: ['mineral', 'platre'], lieux: [LIEU_DEPOT_DEMO_ID], cout: null,
      }),
      /* 2b-6 (T14) : la ventilation est cochée (une VMC refaite dans la
         salle de bains), et aucun signe de qualité de démonstration ne la
         porte. Sa réponse « à quel titre » est VIDE : on y voit
         `devis_energie_mentions_prudence`, et la phrase de prudence de la
         carte. */
      ...energie({ travaux: ['ventilation'] }),
      generation: num(3 * JOUR),
      createdAt: il(5 * JOUR),
      modifieLe: il(3 * JOUR),
    },
    {
      id: DEVIS_DEMO_IDS.sejour,
      proId: PRO_DEMO_DEVIS,
      clientId: null,
      quoteRequestId: null,
      sosRequestId: null,
      source: 'manuelle',
      statut: 'brouillon',
      objet: 'Sol du séjour',
      lieuAdresse: null,
      lieuCodePostal: null,
      lieuVille: null,
      delaiExecution: null,
      retenueGarantieCentiemes: null,
      /* 2b-2 : « Oui » à la question TVA du chantier — ses lignes à 10 %
         portent `devis_taux_reduit_neuf` : le seul endroit où ce motif se
         voit sans `.env` (cahier §3.9). */
      chantierNeufTva: true,
      /* 2b-3 (réponse P1 du 12/11 : « A ») : « Oui » à la question de la
         décennale — un sol refait engage la garantie. L'attestation de
         démonstration (`emetteur-demo.js`) est jointe et valable : le rang 11
         se tait, et la réponse se voit dans la rangée « Le chantier ». */
      engageDecennale: true,
      /* 2b-4 (T13) : le prix du devis lui-même n'est pas dit, ÉCRIT `null`. */
      coutDevisCentimes: null,
      /* 2b-5 (T15) : la question des déchets n'a PAS de réponse — le point
         `devis_dechets` se voit ici sans `.env`, et son bouton ouvre la carte
         EN HAUT, sur la question. Les huit colonnes ÉCRITES `null`. */
      ...dechets({}),
      /* 2b-6 (T14) : la question des travaux d'énergie n'a PAS de réponse —
         `devis_energie` (« Par prudence ») se voit ici, et son bouton ouvre
         la carte « Énergie et label RGE » SUR la question. */
      ...energie({}),
      generation: num(2 * HEURE),
      createdAt: il(26 * HEURE),
      modifieLe: il(2 * HEURE),
    },
    /* LES DEUX BROUILLONS DE LA LISTE « CE QU'IL MANQUE POUR REMETTRE CE
       DEVIS » (lot 2b-1, critique E-14 : sans eux, « rien ne manque » ne se
       voyait nulle part sans `.env`). Ajoutés APRÈS les deux premiers, et
       plus ANCIENS qu'eux : « Mes devis » les range en bas, et les contrôles
       qui cherchent le premier devis de Mme Martin trouvent toujours la
       rénovation.
         - « Muret de clôture » : « Ce devis » est COMPLET — un client, le
           lieu (copié de sa fiche), un délai, une validité, un poste, un
           acompte AVEC sa nature. La partie « Ce devis » dit « rien ne
           manque » ; « Votre entreprise » garde les cinq manques de la
           fiche de démonstration (`emetteur-demo.js`), exprès, comme chez
           le propriétaire tant que son n° de TVA est refusé par VIES ;
         - « Terrasse en bois » : tout est là SAUF la validité et la nature
           de l'acompte — exactement deux points dans « Ce devis ».
       Aucune réduction : le contrôle §7 de `verifier-devis` compare les
       totaux de la base de démonstration à ceux des lignes seules. */
    {
      id: DEVIS_DEMO_IDS.muret,
      proId: PRO_DEMO_DEVIS,
      quoteRequestId: null,
      sosRequestId: null,
      ...devisDepuisClient(martin),
      statut: 'brouillon',
      objet: 'Muret de clôture',
      delaiExecution: DELAI_PAR_DEFAUT.texte,
      retenueGarantieCentiemes: null,
      validiteJours: 30,
      acompteCentiemes: 3000,
      acompteNature: 'acompte',
      /* 2b-2 : Mme Martin commande à titre privé — la réponse est donnée
         POUR elle (`pourQuiClient`) : sans elle, « Ce devis » ne serait plus
         complet (`devis_pour_qui`). */
      pourQui: 'consommateur',
      pourQuiClient: martin.id,
      /* 2b-4 (T13) : le devis lui-même est GRATUIT — dit d'un appui sur
         « Gratuit » (0). Sans lui, « Ce devis » ne serait plus complet
         (`devis_cout`, rang 12), et « aucun avis » non plus. */
      coutDevisCentimes: 0,
      /* 2b-5 (T15) : les quatre rubriques des déchets — sans elles, « Ce
         devis » ne serait plus complet (le rang 13). Des blocs à bancher et
         un crépi : la fraction minérale, en m³. */
      ...dechets({
        concerne: true, quantite: 3000, unite: 'm3', flux: ['mineral'], lieux: [LIEU_DEPOT_DEMO_ID], cout: 12000,
      }),
      /* 2b-6 (T14) : « Aucun de ces travaux » — un muret ne comporte aucun
         travail d'économies d'énergie ; sans cette réponse, « Ce devis » ne
         serait plus complet (`devis_energie`, rang 14). */
      ...energie({ travaux: ['aucun'] }),
      generation: num(8 * JOUR),
      createdAt: il(9 * JOUR),
      modifieLe: il(8 * JOUR),
    },
    {
      id: DEVIS_DEMO_IDS.terrasse,
      proId: PRO_DEMO_DEVIS,
      quoteRequestId: null,
      sosRequestId: null,
      ...devisDepuisClient(martin),
      statut: 'brouillon',
      objet: 'Terrasse en bois',
      delaiExecution: DELAI_PAR_DEFAUT.texte,
      retenueGarantieCentiemes: null,
      validiteJours: null,
      acompteCentiemes: 3000,
      acompteNature: null,
      pourQui: 'consommateur',
      pourQuiClient: martin.id,
      /* 2b-4 (T13) : le devis lui-même est PAYANT, 30,00 € TTC — « Terrasse »
         garde ses DEUX points (validité, nature de l'acompte), et l'avis du
         devis payant se voit sous « À vérifier » (Mme Martin commande à
         titre privé). */
      coutDevisCentimes: 3000,
      /* 2b-5 (T15) : les quatre rubriques aussi — « Terrasse » garde ses DEUX
         points (validité, nature de l'acompte) jusqu'à « rien ne manque »,
         le parcours de la section 2b-1 de `mesure-devis`. Des chutes de
         bois, en TONNES : l'autre unité se voit. */
      ...dechets({
        concerne: true, quantite: 500, unite: 't', flux: ['bois'], lieux: [LIEU_DEPOT_DEMO_ID], cout: 6000,
      }),
      /* 2b-6 (T14) : « Aucun de ces travaux » aussi — « Terrasse » garde ses
         DEUX points. */
      ...energie({ travaux: ['aucun'] }),
      generation: num(6 * JOUR),
      createdAt: il(7 * JOUR),
      modifieLe: il(6 * JOUR),
    },
    /* LE CINQUIÈME BROUILLON (2b-6, cahier T14 et §3.9) : « Isolation des
       combles et des murs » — l'objet dit les DEUX travaux (ÉCRAN-9). Pour
       Mme Martin, à titre privé, COMPLET aux rangs 1 à 13 (client, lieu,
       délai, validité, poste, acompte et sa nature, la décennale de
       démonstration jointe, le prix du devis dit, ses déchets REMPLIS —
       jamais « Non »). Les deux travaux cochés : les murs par l'extérieur
       sont portés par le signe de qualité de démonstration (jusqu'à dans
       45 jours, certificat joint : « couvert ») ; les combles, par AUCUN —
       et rien n'est déclaré, la sous-traitance n'a pas de réponse. On y voit
       donc `devis_energie_mentions` (« La loi »), et l'avis du label : la
       fin du signe (45 jours) tombe avant la fin de validité du devis
       (30 jours, plus trente pour le délai par défaut). Le plus ANCIEN des
       cinq : « Mes devis » le range en dernier, et l'ordre des quatre autres
       ne bouge pas. */
    {
      id: DEVIS_DEMO_IDS.isolation,
      proId: PRO_DEMO_DEVIS,
      quoteRequestId: null,
      sosRequestId: null,
      ...devisDepuisClient(martin),
      statut: 'brouillon',
      objet: 'Isolation des combles et des murs',
      delaiExecution: DELAI_PAR_DEFAUT.texte,
      retenueGarantieCentiemes: null,
      validiteJours: 30,
      acompteCentiemes: 3000,
      acompteNature: 'acompte',
      pourQui: 'consommateur',
      pourQuiClient: martin.id,
      engageDecennale: true,
      coutDevisCentimes: 0,
      ...dechets({
        concerne: true, quantite: 4000, unite: 'm3', flux: ['laines'], lieux: [LIEU_DEPOT_DEMO_ID], cout: 9000,
      }),
      ...energie({ travaux: ['isolation_exterieur', 'isolation_combles'] }),
      generation: num(10 * JOUR),
      createdAt: il(11 * JOUR),
      modifieLe: il(10 * JOUR),
    },
  ];

  /* Une ligne, toutes colonnes dites : ce que la base rangerait. */
  const ligne = (devisNo, rang, valeurs, age) => ({
    id: idLigne(devisNo, rang),
    devisId: DEVIS_PAR_NUMERO[devisNo],
    ordre: rang * 1000,
    type: 'poste',
    designation: null,
    quantiteMilliemes: null,
    unite: null,
    prixUnitaireCentimes: null,
    tauxTvaCentiemes: null,
    offert: false,
    mainOeuvre: false,
    fournitureNonComprise: false,
    surfaceSolMilliemes: null,
    surfaceMursMilliemes: null,
    /* 2b-3 : `false`, jamais une clé absente — `renvoyerLaLigne` compare
       `?? null`, et `false` contre `null` ferait croire à un changement.
       Aucune ligne de démonstration n'est marquée « réparation urgente » :
       la marque ne se pose que d'un appui. */
    urgence: false,
    ...valeurs,
    generation: num(age),
    modifieLe: il(age),
  });
  /* Les lignes du premier devis, écrites il y a 3 jours, une minute
     d'écart chacune (la plus ancienne d'abord) — toujours au plus
     l'horloge du devis. */
  const vieux = (rang) => 3 * JOUR + (10 - rang) * MINUTE;
  const lignes = [
    ligne(1, 1, { type: 'zone', designation: 'R+1' }, vieux(1)),
    ligne(1, 2, { type: 'piece', designation: 'Salle de bains', surfaceSolMilliemes: 6200, surfaceMursMilliemes: 18500 }, vieux(2)),
    ligne(1, 3, {
      designation: 'Pose de faïence murale', mainOeuvre: true, unite: 'h',
      quantiteMilliemes: 12000, prixUnitaireCentimes: 4500, tauxTvaCentiemes: 1000,
    }, vieux(3)),
    ligne(1, 4, {
      designation: 'Chape sèche avant carrelage collé', unite: 'm2',
      quantiteMilliemes: 6200, prixUnitaireCentimes: 4500, tauxTvaCentiemes: 1000,
    }, vieux(4)),
    ligne(1, 5, {
      designation: 'Pose d’un meuble vasque', unite: 'u', fournitureNonComprise: true,
      quantiteMilliemes: 1000, prixUnitaireCentimes: 18000, tauxTvaCentiemes: 1000,
    }, vieux(5)),
    /* Le second taux : une fourniture SEULE, sans pose, est au taux normal. */
    ligne(1, 6, {
      designation: 'Sèche-serviettes électrique (fourniture seule, sans pose)', unite: 'u',
      quantiteMilliemes: 1000, prixUnitaireCentimes: 32000, tauxTvaCentiemes: 2000,
    }, vieux(6)),
    /* « Offert » GARDE SON PRIX : le total de la ligne vaut 0, la valeur
       reste (150,00 €), et éteindre l'interrupteur la fait revenir. */
    ligne(1, 7, {
      designation: 'Évacuation des gravats en déchetterie', unite: 'forfait', offert: true,
      quantiteMilliemes: 1000, prixUnitaireCentimes: 15000, tauxTvaCentiemes: 1000,
    }, vieux(7)),
    ligne(1, 8, {
      type: 'reserve',
      designation: 'Les reprises de plomberie derrière la cloison existante ne sont pas comprises.',
    }, vieux(8)),
    ligne(1, 9, {
      type: 'option', designation: 'Niche murale carrelée', unite: 'u',
      quantiteMilliemes: 1000, prixUnitaireCentimes: 24000, tauxTvaCentiemes: 1000,
    }, vieux(9)),

    /* Le second devis : la même chape, à un autre prix, et sa variante sans
       la fourniture. Écrites il y a deux heures : elles sont les plus
       récentes de la mémoire. */
    ligne(2, 1, {
      designation: 'Chape sèche avant carrelage collé', unite: 'm2',
      quantiteMilliemes: 24000, prixUnitaireCentimes: 5200, tauxTvaCentiemes: 1000,
    }, 2 * HEURE + 3 * MINUTE),
    ligne(2, 2, {
      designation: 'Chape sèche avant carrelage collé', unite: 'm2', fournitureNonComprise: true,
      quantiteMilliemes: 10000, prixUnitaireCentimes: 3800, tauxTvaCentiemes: 1000,
    }, 2 * HEURE + 2 * MINUTE),
    ligne(2, 3, {
      designation: 'Seuil de porte en aluminium (fourniture seule, sans pose)', unite: 'u',
      quantiteMilliemes: 2000, prixUnitaireCentimes: 2500, tauxTvaCentiemes: 2000,
    }, 2 * HEURE + MINUTE),

    /* LES TROIS LIGNES DE LA BASE DE POSTES (lot P), dans ce devis-ci et
       pas dans le premier : `mesure-devis` compte EXACTEMENT quatre postes
       chiffrés dans « Rénovation salle de bains », alors que le total de
       celui-ci est toujours recalculé. Chacune fait voir une réponse du
       propriétaire du 23/10 (« reconnaître les phrases… pas trop de
       propositions ») sans fichier `.env`, et chacune reste au plus
       l'horloge du devis (deux heures).
         - « Seuils » à 23 €, écrite AVANT « Seuil » à 25 € : deux
           orthographes, UNE proposition, titrée par la plus récente, qui
           porte les deux prix — et plus tard le chemin « ce poste existe
           déjà » ;
         - « Depose… » sans accent : une ligne qui PORTE un poste écrit
           autrement (« Dépose… ») — la référence le nomme, et l'écart
           (20 € contre 18 €) pose sa question ;
         - « evacuation… » tapée vite, la plus récente : elle titre la
           proposition qui regroupe aussi « Évacuation… » offerte à 150 €
           du premier devis. C'est la règle de la phrase la plus RÉCENTE, et
           sa conséquence, sous les yeux. */
    ligne(2, 4, {
      designation: 'Seuils de porte en aluminium (fourniture seule, sans pose)', unite: 'u',
      quantiteMilliemes: 1000, prixUnitaireCentimes: 2300, tauxTvaCentiemes: 2000,
    }, 2 * HEURE + 4 * MINUTE),
    ligne(2, 5, {
      designation: 'Depose de l’ancien carrelage au sol', unite: 'm2',
      quantiteMilliemes: 24000, prixUnitaireCentimes: 2000, tauxTvaCentiemes: 1000,
    }, 2 * HEURE + 30 * 1000),
    ligne(2, 6, {
      designation: 'evacuation des gravats en dechetterie', unite: 'forfait',
      quantiteMilliemes: 1000, prixUnitaireCentimes: 18000, tauxTvaCentiemes: 1000,
    }, 2 * HEURE),

    /* LES LIGNES DES DEUX BROUILLONS DU LOT 2b-1, chacune au plus l'horloge
       de son devis. Leurs mots ne croisent AUCUN de ceux que la mémoire et
       la base de postes font chercher aux contrôles (« chape », « Pos »,
       « faience », « Dalles », « beton », « carrelages », « seuils »,
       « gravats ») ni de ceux que `mesure-devis` tape : elles nourrissent la
       mémoire sans changer une seule proposition attendue. Un taux de 10 % :
       l'aide du taux réduit (`AIDE_TAUX_REDUIT`) s'y voit. */
    ligne(3, 1, {
      designation: 'Muret en blocs à bancher, hauteur 1 m', unite: 'm',
      quantiteMilliemes: 12000, prixUnitaireCentimes: 9500, tauxTvaCentiemes: 1000,
    }, 8 * JOUR + 2 * MINUTE),
    ligne(3, 2, {
      designation: 'Crépi gratté, deux faces du muret', unite: 'm2',
      quantiteMilliemes: 24000, prixUnitaireCentimes: 3200, tauxTvaCentiemes: 1000,
    }, 8 * JOUR + MINUTE),
    ligne(4, 1, {
      designation: 'Platelage de terrasse en pin traité', unite: 'm2',
      quantiteMilliemes: 18000, prixUnitaireCentimes: 7800, tauxTvaCentiemes: 1000,
    }, 6 * JOUR + MINUTE),

    /* LES DEUX LIGNES DU CINQUIÈME BROUILLON (2b-6), au plus l'horloge de
       son devis. Leurs mots ne croisent aucun de ceux que les contrôles
       cherchent dans la mémoire ou tapent (« chape », « Pos », « enduit »,
       « tir », « seuil », « carrelage », « mart »…), ni AUCUNE des syllabes que
       `verifier-postes` (cas 45) tape pour s'assurer qu'elle ne trouve RIEN
       (« les », « aux », « des », « pas »…) : « combles » ou « panneaux »
       les contenaient, et le cas 45 a rougi (mesuré). Au taux de 5,5 % des
       travaux d'économies d'énergie — et ce taux ne dépend d'AUCUN label
       (la garde TVA, T9). Rien de ces lignes ne coche un travail dans la
       carte : seul un appui le fait. */
    ligne(5, 1, {
      designation: 'Isolation du comble perdu, laine minérale soufflée en 30 cm', unite: 'm2',
      quantiteMilliemes: 64000, prixUnitaireCentimes: 2800, tauxTvaCentiemes: 550,
    }, 10 * JOUR + 2 * MINUTE),
    ligne(5, 2, {
      designation: 'Isolation thermique extérieure, panneau de fibre de bois', unite: 'm2',
      quantiteMilliemes: 85000, prixUnitaireCentimes: 13500, tauxTvaCentiemes: 550,
    }, 10 * JOUR + MINUTE),
  ];

  return { devis, lignes };
}

/** Les identifiants des postes de démonstration — des UUID v4 à chiffres
 *  hexadécimaux, comme ceux que la base fabrique (`gen_random_uuid()`). */
const idPoste = (rang) => `ba5e${String(rang).padStart(4, '0')}-0000-4000-8000-${String(rang).padStart(12, '0')}`;

/**
 * LA BASE DE POSTES DE DÉMONSTRATION — huit postes (lot P, section 50).
 *
 * AUX NOMS DE L'APPLICATION, comme `rowToPoste` les rend, plus l'entreprise
 * (`proId`). Les prix sont INVENTÉS, jamais ceux des devis du propriétaire,
 * et le mot « chape » n'apparaît que dans le premier poste. Chacun fait
 * VOIR quelque chose sans fichier `.env` :
 *   1. la chape à 45 € : la référence sur la ligne du premier devis (pas
 *      d'écart), l'ÉCART sur celle du second (52 €), et la base en tête sur
 *      « chape », qui masque la mémoire à 52 € et 45 € ;
 *   2. la faïence à l'heure, SANS prix : « dans votre base, sans prix de
 *      référence », et sa proposition reprend le dernier prix écrit (45 €) ;
 *   3. la faïence au forfait : choisie sur la ligne de faïence (12 h),
 *      « l'unité est passée de heure à forfait » ;
 *   4. le ragréage : une phrase longue, coupée à trois lignes dans la page ;
 *   5. la dépose : son devis d'origine a été supprimé — « Ajouté le … » sans
 *      origine ; et la ligne « Depose… » du second devis la fait reconnaître ;
 *   6. les plinthes, fixées il y a quarante jours : AVANT la déclaration du
 *      régime de démonstration (vingt jours, `emetteur-demo.js`) — « …
 *      vérifiez-le » ;
 *   7. le meuble vasque « fourniture non comprise » : la ligne du premier
 *      devis est dans la base, sans écart ;
 *   8. la dalle : aucune ligne ne la porte — taper « Dalles » ou « beton »
 *      la propose, la réponse du propriétaire mise à l'épreuve.
 *
 * LES DATES SONT COHÉRENTES AVEC LES DEVIS : un poste rangé depuis le
 * premier devis l'a été APRÈS que ses lignes ont été écrites (il y a trois
 * jours), jamais avant que le devis existe. Toutes, sauf les plinthes, sont
 * postérieures à la déclaration du régime. Calculées depuis `maintenant`,
 * comme le reste de ce fichier.
 */
export function fabriquerPostesDemo(maintenant = new Date()) {
  const t = maintenant.getTime();
  const il = (ms) => new Date(t - ms).toISOString();
  const poste = (rang, valeurs, age, origine = null) => ({
    id: idPoste(rang),
    proId: PRO_DEMO_DEVIS,
    designation: null,
    unite: null,
    fournitureNonComprise: false,
    mainOeuvre: false,
    prixReferenceCentimes: null,
    ...valeurs,
    prixFixeLe: valeurs.prixReferenceCentimes == null ? null : il(age),
    devisOrigineId: origine,
    createdAt: il(age),
    modifieLe: il(age),
  });
  /* Juste après les lignes du premier devis (écrites il y a 3 jours et
     quelques minutes). */
  const apresLeDevis1 = (minutes) => 3 * JOUR - minutes * MINUTE;
  return [
    poste(1, { designation: 'Chape sèche avant carrelage collé', unite: 'm2', prixReferenceCentimes: 4500 },
      apresLeDevis1(20), DEVIS_DEMO_IDS.renovation),
    poste(2, { designation: 'Pose de faïence murale', unite: 'h', mainOeuvre: true },
      apresLeDevis1(25), DEVIS_DEMO_IDS.renovation),
    poste(3, { designation: 'Faïence murale, forfait pour une salle d’eau complète', unite: 'forfait', prixReferenceCentimes: 90000 },
      7 * JOUR),
    poste(4, {
      designation: 'Ragréage autolissant fibré sur plancher bois, après pose d’un primaire d’accrochage et d’une bande '
        + 'périphérique, épaisseur moyenne 5 mm, nettoyage compris',
      unite: 'm2',
      prixReferenceCentimes: 2800,
    }, 12 * JOUR),
    poste(5, { designation: 'Dépose de l’ancien carrelage au sol', unite: 'm2', prixReferenceCentimes: 1800 }, 15 * JOUR),
    poste(6, { designation: 'Pose de plinthes carrelées', unite: 'm', prixReferenceCentimes: 1200 }, 40 * JOUR),
    poste(7, { designation: 'Pose d’un meuble vasque', unite: 'u', fournitureNonComprise: true, prixReferenceCentimes: 18000 },
      apresLeDevis1(30), DEVIS_DEMO_IDS.renovation),
    poste(8, { designation: 'Dalle béton armé, épaisseur 12 cm, sur hérisson', unite: 'm2', prixReferenceCentimes: 8500 },
      5 * JOUR),
  ];
}

/**
 * LES GRAINES VALIDÉES de la démonstration (2c-3b-4a, plan A.2 ; 2c-5a,
 * cahier 2c-5 v2 §5.8) : sans elles, « Mes devis » ne montrerait jamais un
 * devis validé, un document à ranger, ni une case de la réponse notée sans
 * `.env`. Elles ne sont versées dans la base de démonstration QUE par le
 * drapeau `avecValidesDeDemonstration` de `creerBaseDevisDemo` :
 * `fabriquerDevisDemo` rend toujours les CINQ brouillons, que d'autres
 * contrôles comptent, et les exemples d'Opus Dev ne bougent pas.
 *
 *   - « Remplacement du ballon d'eau chaude » (Mme Martin) : validé il y a
 *     six jours, son document RANGÉ — « En attente » (DEV-…-0001) ;
 *   - « Reprise d'un enduit de façade » (M. Rossi) : validé il y a deux
 *     heures, son document PAS rangé — la bande « à ranger » (DEV-…-0002) ;
 *   - 2c-5a — « Réparation d'une gouttière » : validé aujourd'hui, valable
 *     deux jours (sa validité finit dans deux jours), rangé (DEV-…-0003) ;
 *   - 2c-5a — « Remplacement d'un robinet de cuisine » : validé et rangé
 *     aujourd'hui, en attente (DEV-…-0004) ;
 *   - 2c-5a, validés L'AN DERNIER (plus de 366 jours : leur numéro est
 *     celui de leur année, et ne déplace aucun numéro de l'année en
 *     cours) — un noté ACCEPTÉ (accord d'il y a trois jours, par écrit,
 *     dans sa validité), un noté À MODIFIER, un noté REFUSÉ, un à la
 *     validité finie sans réponse (« Sans suite »), un « à ranger » à la
 *     validité finie (dans la bande), et 28 acceptés de plus : « Acceptés »
 *     en compte 29, la case est COUPÉE ;
 *   - 2c-5b, la NOUVELLE VERSION : un BROUILLON qui fait suite au devis « à
 *     modifier » (sa carte dit « Fait suite à … », celle de l'ancien
 *     « Nouvelle version en cours ») ; et une PAIRE validée l'an dernier, il y
 *     a plus de 366 jours et moins de 367 (les deux derniers numéros de cette
 *     année-là) — l'ancien, dont la validité est finie, va dans « Sans suite »
 *     (« Une version plus récente existe »), sa version est notée « à
 *     modifier ». La seule ligne de la gouttière est une « réparation
 *     urgente », payable à la signature : en faire une nouvelle version montre
 *     les deux phrases « … n’a pas été repris… ».
 *
 * Toutes les dates se CALCULENT depuis `maintenant` (jamais une date
 * figée). Validées par le geste de l'éditeur SQL, pas par « Valider et
 * numéroter » : l'entreprise de démonstration a des points « Pour le
 * remettre » EXPRÈS, et la validation les refuserait. Le compteur les
 * couvre (la règle SEC-1 : un rang que le compteur ne couvre pas ne se fige
 * pas). Le statut figé : « essai ». Aucun lien vers une demande ni une
 * urgence. Une réponse n'est notée que sur un devis dont le document est
 * rangé (OP035 `non_range`), et après sa validation.
 *
 * Rend `{ devis, lignes, validations, suites, versions }` : les devis
 * ENCORE brouillons (la base les fige au chargement — sauf la version en
 * cours, qui le reste), leurs lignes, pour chacun la date de sa validation,
 * son empreinte, son document quand il est rangé, les réponses notées
 * (`suites`, aux noms de l'application : `devisId`, `suite`, `accordLe`,
 * `accordMoyen`, `noteLe`), et les liens de version (`versions` :
 * `{ devisId, remplace }`) — le numéro et le jour de l'ancien, la base les
 * copie elle-même.
 */
export function fabriquerDevisValidesDemo(maintenant = new Date()) {
  const t = maintenant.getTime();
  const il = (ms) => new Date(t - ms).toISOString();
  const num = (ms) => t - ms;
  const client = (id) => initialClients.find((c) => c.id === id) || { id };
  const graine = (id, c, objet, age, validiteJours = 30) => ({
    ...videDevis(),
    ...devisDepuisClient(c),
    id,
    proId: PRO_DEMO_DEVIS,
    quoteRequestId: null,
    sosRequestId: null,
    statut: 'brouillon',
    objet,
    delaiExecution: DELAI_PAR_DEFAUT.texte,
    validiteJours,
    pourQui: 'consommateur',
    pourQuiClient: c.id,
    engageDecennale: false,
    coutDevisCentimes: 0,
    ...dechets({ concerne: false }),
    ...energie({ travaux: ['aucun'] }),
    generation: num(age),
    createdAt: il(age + 2 * JOUR),
    modifieLe: il(age),
  });
  const poste = (devisNo, rang, valeurs, age) => ({
    ...videLigne(),
    id: idLigne(devisNo, rang),
    devisId: valeurs.devisId,
    ordre: rang * 1000,
    type: 'poste',
    offert: false,
    mainOeuvre: false,
    fournitureNonComprise: false,
    urgence: false,
    ...valeurs,
    generation: num(age) - 1,
    modifieLe: il(age),
  });
  /* L'empreinte et l'eTag d'une graine : 32 chiffres hexadécimaux, son
     numéro au bout (« …de06 »). */
  const hex = (n) => `${'0'.repeat(28)}de${String(n).padStart(2, '0')}`;
  const rangee = (n, octets) => ({ octets, etag: `"${hex(n)}"`, mimetype: 'application/pdf' });
  const V = DEVIS_DEMO_IDS.valide;
  const R = DEVIS_DEMO_IDS.aRanger;
  const devis = [
    graine(V, client('cl-martin'), 'Remplacement du ballon d’eau chaude', 8 * JOUR),
    graine(R, client('cl-ancien'), 'Reprise d’un enduit de façade', 3 * HEURE),
  ];
  const lignes = [
    poste(6, 1, {
      devisId: V, designation: 'Chauffe-eau électrique de 200 litres, fourni et posé', unite: 'u',
      quantiteMilliemes: 1000, prixUnitaireCentimes: 98000, tauxTvaCentiemes: 1000,
    }, 8 * JOUR),
    poste(6, 2, {
      devisId: V, designation: 'Dépose et évacuation de l’ancien ballon', unite: 'forfait',
      quantiteMilliemes: 1000, prixUnitaireCentimes: 12000, tauxTvaCentiemes: 1000,
    }, 8 * JOUR),
    poste(7, 1, {
      devisId: R, designation: 'Reprise d’enduit de façade à la chaux', unite: 'm2',
      quantiteMilliemes: 14000, prixUnitaireCentimes: 5200, tauxTvaCentiemes: 1000,
    }, 3 * HEURE),
  ];
  const validations = [
    { devisId: V, remisLe: il(6 * JOUR), empreinte: hex(6), document: rangee(6, 98765) },
    { devisId: R, remisLe: il(2 * HEURE), empreinte: hex(7), document: null },
  ];
  const suites = [];
  const versions = [];
  /* 2c-5a : une graine de plus — le devis, son unique poste, sa validation,
     et sa réponse notée s'il en a une. `valideIl` : l'âge de sa validation ;
     `document` : son document est-il rangé ? `plus` : ce que CE devis dit de
     plus que les autres. */
  const ajouter = ({
    n, id, cl, objet, validiteJours, valideIl, document = true, ligne, suite = null, plus = {},
  }) => {
    const age = valideIl + 2 * HEURE;
    devis.push({ ...graine(id, client(cl), objet, age, validiteJours), ...plus });
    lignes.push(poste(n, 1, { devisId: id, tauxTvaCentiemes: 1000, ...ligne }, age));
    validations.push({ devisId: id, remisLe: il(valideIl), empreinte: hex(n), document: document ? rangee(n, 90000 + n * 113) : null });
    if (suite) suites.push({ devisId: id, ...suite });
  };
  /* Validés aujourd'hui, APRÈS la graine « à ranger » : DEV-…-0003 et 0004. */
  ajouter({
    n: 9, id: DEVIS_DEMO_IDS.finProche, cl: 'cl-ancien', objet: 'Réparation d’une gouttière', validiteJours: 2,
    valideIl: 90 * MINUTE,
    /* 2c-5b : une réparation urgente demandée par le client, payée à la
       signature (permis : toutes ses lignes sont urgentes, à titre privé). */
    ligne: {
      designation: 'Remplacement de quatre mètres de gouttière en zinc', unite: 'm', quantiteMilliemes: 4000, prixUnitaireCentimes: 3900,
      urgence: true,
    },
    plus: { acompteALaSignature: true },
  });
  ajouter({
    n: 8, id: DEVIS_DEMO_IDS.duJour, cl: 'cl-martin', objet: 'Remplacement d’un robinet de cuisine', validiteJours: 30,
    valideIl: HEURE,
    ligne: { designation: 'Mitigeur de cuisine, fourni et posé', unite: 'u', quantiteMilliemes: 1000, prixUnitaireCentimes: 18500 },
  });
  /* Validés L'AN DERNIER : plus de 366 jours, donc avant le 1er janvier de
     l'année en cours, quel que soit le jour. Le noté accepté : 367 jours,
     valable 365 jours — sa validité a fini il y a deux jours environ, après
     l'accord d'il y a trois jours (pas d'accord tardif). */
  ajouter({
    n: 10, id: DEVIS_DEMO_IDS.accepte, cl: 'cl-martin', objet: 'Carrelage d’une salle d’eau', validiteJours: 365,
    valideIl: 367 * JOUR,
    ligne: { designation: 'Pose de carrelage au sol', unite: 'm2', quantiteMilliemes: 6000, prixUnitaireCentimes: 6500 },
    suite: { suite: 'accepte', accordLe: jourAParis(il(3 * JOUR)), accordMoyen: 'message', noteLe: il(3 * JOUR - 2 * HEURE) },
  });
  ajouter({
    n: 11, id: DEVIS_DEMO_IDS.aModifier, cl: 'cl-ancien', objet: 'Rénovation d’un escalier en bois', validiteJours: 30,
    valideIl: 380 * JOUR,
    ligne: { designation: 'Ponçage et vitrification des marches', unite: 'forfait', quantiteMilliemes: 1000, prixUnitaireCentimes: 72000 },
    suite: { suite: 'a_modifier', accordLe: null, accordMoyen: null, noteLe: il(375 * JOUR) },
  });
  ajouter({
    n: 12, id: DEVIS_DEMO_IDS.refuse, cl: 'cl-martin', objet: 'Isolation d’un garage', validiteJours: 30,
    valideIl: 390 * JOUR,
    ligne: { designation: 'Isolation des murs du garage', unite: 'm2', quantiteMilliemes: 22000, prixUnitaireCentimes: 3400 },
    suite: { suite: 'refuse', accordLe: null, accordMoyen: null, noteLe: il(383 * JOUR) },
  });
  ajouter({
    n: 13, id: DEVIS_DEMO_IDS.sansSuite, cl: 'cl-ancien', objet: 'Ravalement d’un mur de clôture', validiteJours: 30,
    valideIl: 410 * JOUR,
    ligne: { designation: 'Nettoyage et peinture du mur', unite: 'm2', quantiteMilliemes: 18000, prixUnitaireCentimes: 2600 },
  });
  ajouter({
    n: 14, id: DEVIS_DEMO_IDS.aRangerFini, cl: 'cl-martin', objet: 'Remplacement d’une porte de cave', validiteJours: 15,
    valideIl: 420 * JOUR, document: false,
    ligne: { designation: 'Porte de cave, fournie et posée', unite: 'u', quantiteMilliemes: 1000, prixUnitaireCentimes: 42000 },
  });
  /* Les 28 acceptés de plus : un poste chacun, l'accord de un à neuf jours
     après la validation (dans ses 30 jours), noté le jour même. */
  const OBJETS = [
    ['Entretien de la chaudière', 'Visite d’entretien de la chaudière', 'forfait', 1000, 14000],
    ['Remplacement d’un interrupteur', 'Interrupteur, fourni et posé', 'u', 2000, 3500],
    ['Débouchage d’une canalisation', 'Débouchage à l’eau sous pression', 'forfait', 1000, 16000],
    ['Réglage des volets', 'Réglage et graissage des volets', 'u', 6000, 2500],
    ['Remplacement d’un joint de douche', 'Joint silicone de la douche', 'm', 5000, 1200],
    ['Reprise de plâtre dans un couloir', 'Rebouchage et enduit', 'm2', 4000, 3800],
    ['Pose d’une étagère', 'Étagère murale, fournie et posée', 'u', 1000, 9500],
  ];
  DEVIS_DEMO_ACCEPTES.forEach((id, k) => {
    const [objet, designation, unite, quantiteMilliemes, prixUnitaireCentimes] = OBJETS[k % OBJETS.length];
    const valideIl = (430 + k) * JOUR;
    const apres = (1 + (k % 9)) * JOUR;
    ajouter({
      n: 15 + k, id, cl: k % 2 === 0 ? 'cl-ancien' : 'cl-martin', objet, validiteJours: 30, valideIl,
      ligne: { designation, unite, quantiteMilliemes, prixUnitaireCentimes },
      suite: {
        suite: 'accepte', accordLe: jourAParis(il(valideIl - apres)), accordMoyen: FACONS[k % FACONS.length],
        noteLe: il(valideIl - apres - 2 * HEURE),
      },
    });
  });
  /* 2c-5b — LA NOUVELLE VERSION. Le brouillon qui fait suite au devis « à
     modifier » : le même client, le même objet, la même ligne, un prix
     changé — modifié il y a cinquante jours, donc après les cinq brouillons
     de `fabriquerDevisDemo` dans la case. */
  const ageVersion = 50 * JOUR;
  devis.push(graine(DEVIS_DEMO_IDS.versionEnCours, client('cl-ancien'), 'Rénovation d’un escalier en bois', ageVersion));
  lignes.push(poste(43, 1, {
    devisId: DEVIS_DEMO_IDS.versionEnCours, designation: 'Ponçage et vitrification des marches', unite: 'forfait',
    quantiteMilliemes: 1000, prixUnitaireCentimes: 68000, tauxTvaCentiemes: 1000,
  }, ageVersion));
  versions.push({ devisId: DEVIS_DEMO_IDS.versionEnCours, remplace: DEVIS_DEMO_IDS.aModifier });
  /* La paire validée : l'ancien il y a 366 jours et 20 heures, noté « à
     modifier » deux heures plus tard, sa version douze heures après lui —
     plus de 366 jours, comme les autres : leurs numéros sont ceux de cette
     année-là, et la prochaine validation garde le sien. */
  const PORTE = { designation: 'Porte coulissante en applique, fournie et posée', unite: 'u', quantiteMilliemes: 1000 };
  ajouter({
    n: 44, id: DEVIS_DEMO_IDS.versionAncienne, cl: 'cl-ancien', objet: 'Pose d’une porte coulissante', validiteJours: 30,
    valideIl: 366 * JOUR + 20 * HEURE,
    ligne: { ...PORTE, prixUnitaireCentimes: 54000 },
    suite: { suite: 'a_modifier', accordLe: null, accordMoyen: null, noteLe: il(366 * JOUR + 18 * HEURE) },
  });
  ajouter({
    n: 45, id: DEVIS_DEMO_IDS.versionValidee, cl: 'cl-ancien', objet: 'Pose d’une porte coulissante', validiteJours: 30,
    valideIl: 366 * JOUR + 8 * HEURE,
    ligne: { ...PORTE, prixUnitaireCentimes: 49500 },
    suite: { suite: 'a_modifier', accordLe: null, accordMoyen: null, noteLe: il(360 * JOUR) },
    /* Née après la validation de l'ancien. */
    plus: { createdAt: il(366 * JOUR + 14 * HEURE) },
  });
  versions.push({ devisId: DEVIS_DEMO_IDS.versionValidee, remplace: DEVIS_DEMO_IDS.versionAncienne });
  return { devis, lignes, validations, suites, versions };
}

/* ================================================================== */
/*  LA BASE DE DÉMONSTRATION                                            */
/* ================================================================== */

/* Le plus grand numéro d'écriture que la base accepte (49.5 bis, OP016). */
const NUMERO_MAX = 9007199254740991;
/* La plus grande taille d'un document rangé (`ranger_le_document`, 56.3 ;
   la limite de l'espace `devis`, 56.1). */
const OCTETS_MAX_DU_DOCUMENT = 10485760;
const numeroValable = (g) => Number.isSafeInteger(g) && g >= 1 && g <= NUMERO_MAX;
/* Une colonne `integer` : au-delà, PostgreSQL rend 22003. */
const ENTIER_MAX = 2147483647;

/* LES ERREURS, À LA FORME DE POSTGREST : un `code`, un `message` (celui de
   PostgreSQL 16, mot pour mot), des `details`. `messageClair()` les
   traduit des deux côtés — vraie base ou démonstration — par le même
   chemin. */
function refus(code, message, details = null) {
  const e = new Error(message);
  e.code = code;
  e.details = details;
  e.hint = null;
  return e;
}
const refusCheck = (table, nom) => refus('23514', `new row for relation "${table}" violates check constraint "${nom}"`);
const refusAcces = (table) => refus('42501', `new row violates row-level security policy for table "${table}"`);
const refusCle = (table, id) => refus('23505', `duplicate key value violates unique constraint "${table}_pkey"`,
  `Key (id)=(${id}) already exists.`);
const refusNul = (colonne, table) => refus('23502',
  `null value in column "${colonne}" of relation "${table}" violates not-null constraint`);
const refusEntier = () => refus('22003', 'integer out of range');

/**
 * L'EMPREINTE DE DÉMONSTRATION (2c-3b-4b, plan v2 §C.1) — sans base, aucun
 * md5 n'est calculé par `empreinte_de_l_apercu` : l'aperçu de démonstration
 * rend celle-ci, 32 caractères hexadécimaux (la FORME d'un md5, que la règle
 * 2 de `peutValider` exige), DÉTERMINISTES — la même entrée, la même
 * empreinte, sur tout appareil et à toute heure. Quatre FNV-1a de 32 bits, à
 * graines différentes, bout à bout. L'aperçu et la validation l'appellent
 * sur le MÊME texte (l'instantané et le statut) : sinon la démonstration
 * rendrait « Ce devis a changé depuis votre aperçu » (OP029) à chaque fois.
 * Ce n'est PAS une empreinte de sécurité : un jeu de démonstration.
 */
export function empreinteDeDemonstration(texte) {
  const t = String(texte ?? '');
  return [0x811c9dc5, 0x050c5d1f, 0x1b873593, 0xcc9e2d51].map((graine) => {
    let h = graine >>> 0;
    for (let i = 0; i < t.length; i += 1) {
      h ^= t.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h.toString(16).padStart(8, '0');
  }).join('');
}

/**
 * LA VALIDATION DE DÉMONSTRATION, ASSEMBLÉE ICI (2c-3b-4b, plan v2 §C.1) —
 * ce que `api.js` injecte dans `creerBaseDevisDemo({ validation })`. Il
 * passe trois fonctions (l'aperçu de démonstration, le triplet de cette
 * application, le blocage) ; le quatrième nom qu'exige `exigerValidation`
 * est posé ICI : la démonstration n'a pas d'espace de stockage où un
 * fichier pourrait manquer. Écrit dans `api.js`, ce nom entrerait dans le
 * paquet publié — et `lire-exports` le garde, comme marque de ce fichier,
 * hors du `.hbc` publié.
 */
export function validationDeDemonstration({ apercuDe, rendusAcceptes, blocageDe }) {
  return { apercuDe, rendusAcceptes, blocageDe, fichierAbsentDe: async () => null };
}

/* LES REFUS QU'UNE MESURE PEUT POSER SUR LA PROCHAINE VALIDATION
   (2c-3b-4b, plan v2 §C.1, le crochet `__opusValidationDemo` d'`OpusApp`) —
   l'erreur que la BASE lèverait, à la forme de PostgREST (son code, sa
   phrase), ou une coupure du réseau. Les phrases OP sont celles de
   `REFUS_VALIDATION`, copiées de la base. */
const REFUS_DE_VALIDATION_POSABLES = Object.freeze({
  OP027: () => refus('OP027', REFUS_VALIDATION.OP027),
  OP028: () => refus('OP028', REFUS_VALIDATION.OP028),
  OP029: () => refus('OP029', REFUS_VALIDATION.OP029),
  OP030: () => refus('OP030', REFUS_VALIDATION.OP030_un),
  OP031: () => refus('OP031', REFUS_VALIDATION.OP031),
  OP032: () => refus('OP032', REFUS_VALIDATION.OP032_logo),
  OP033: () => refus('OP033', REFUS_VALIDATION.OP033),
  '40P01': () => refus('40P01', 'deadlock detected'),
  '57014': () => refus('57014', 'canceling statement due to statement timeout'),
  '42501': () => refus('42501', 'permission denied for function valider_devis'),
  PGRST202: () => refus('PGRST202', 'Could not find the function public.valider_devis(p_composition, p_devis, p_empreinte, '
    + 'p_gabarit) in the schema cache'),
  coupure: () => new TypeError('Failed to fetch'),
});
/* LA BASE DE POSTES, AUX MOTS DE POSTGRESQL 16 (relevés sur l'essai 50). Le
   nom de la table n'est écrit qu'ICI, une fois : `verifier-postes` (D)
   refuse ce nom partout dans `src/` hors des quatre fonctions de `api.js` —
   et ce fichier ne charge aucun client Supabase, il ne peut que l'imiter. */
const TABLE_POSTES = 'base_postes';
/* Le doublon : la table a la RLS, donc PostgreSQL ne détaille PAS la clé
   (mesuré) — aucune valeur dans `details`. */
const refusDoublon = () => refus('23505', 'duplicate key value violates unique constraint "idx_base_postes_rapprochement"');
/* La clé composée du lien d'origine : le devis d'un autre et un devis
   inexistant rendent le MÊME refus, sans valeur — aucun oracle. */
const refusLienOrigine = () => refus('23503',
  `insert or update on table "${TABLE_POSTES}" violates foreign key constraint "base_postes_devis_origine_fkey"`,
  'Key is not present in table "devis".');
/* Une modification qui n'a touché AUCUNE ligne — la règle d'accès ne la
   montre pas, ou elle n'existe plus. PostgREST rend 204 sans rien dire ;
   `api.js` le DIT, avec le code que `messageClair()` traduit par « cet
   enregistrement n'existe plus… rechargez l'écran ». */
const introuvable = () => refus('PGRST116', 'JSON object requested, multiple (or no) rows returned',
  'La ligne visée n’existe plus en base : aucune ligne modifiée.');
/* Une requête annulée (le délai de la file) n'est jamais partie. */
function annulee() {
  const e = new Error('The operation was aborted.');
  e.name = 'AbortError';
  return e;
}

const estAMoi = (d, proId) => Boolean(d) && String(d.proId) === String(proId);
/* UNE COPIE, ses LISTES comprises (2b-5 : les déchets triés, les lieux
   choisis) : la vraie base rend toujours un tableau NEUF. Partager le même
   tableau entre la base de démonstration et l'écran laisserait un `push`
   de l'écran changer la « base » en silence — et un tel défaut ne se
   verrait qu'en démonstration, jamais sur la vraie base. */
const copieListes = (x) => Object.fromEntries(Object.entries(x).map(([k, v]) => [k, Array.isArray(v) ? [...v] : v]));
const copie = (x) => (x ? copieListes(x) : null);
const videDevis = () => Object.fromEntries(CHAMPS_DEVIS.map((c) => [c, null]));
const videLigne = () => Object.fromEntries(CHAMPS_LIGNE.map((c) => [c, null]));

/* « Le plus récent d'abord », comme `order('modifie_le', { ascending:
   false }).order('id')`. */
function plusRecentDAbord(a, b) {
  const ta = Date.parse(a.modifieLe || '') || 0;
  const tb = Date.parse(b.modifieLe || '') || 0;
  if (ta !== tb) return tb - ta;
  return String(a.id).toLowerCase() < String(b.id).toLowerCase() ? -1 : 1;
}

/**
 * Une base de devis EN MÉMOIRE, qui se comporte comme la section 49.
 *
 * @param {object} o
 * @param {Function} [o.maintenant]  l'heure (remplaçable pour les contrôles)
 * @param {Function} [o.demandeDe]   (genre, id) → la demande reçue, ou `null` —
 *                                   `api.js` lit sa copie vivante des demandes,
 *                                   pour qu'une demande acceptée dans l'écran
 *                                   le soit aussi ici
 * @param {number}   [o.pauseMs]     le temps d'une écriture : sans lui, les états
 *                                   « enregistrement… » ne se verraient pas
 * @param {object}   [o.donnees]     un autre jeu que celui de démonstration
 *
 * Chaque fonction prend l'artisan (`proId`) en premier : ce qui n'est pas à
 * lui n'existe pas pour lui, comme sous la règle d'accès de la base.
 */
/**
 * La règle « un NOUVEAU lien sous blocage » de la démonstration (lot S-b,
 * seconde relecture du 27/10), écrite ici pour être FAITE TOURNER : rangée
 * dans `api.js`, qui charge Supabase, aucun contrôle ne pouvait l'ouvrir —
 * débrancher le refus, ou lire le mauvais identifiant, passait au vert.
 *
 * Elle compare le GENRE et l'identifiant (un rappel et une urgence ne se
 * confondent pas), et lit le CLIENT de la demande — c'est lui qu'on bloque.
 * `demandesRecues` et `blocages` sont lus à chaque appel : la démonstration
 * bloque et débloque en cours de route.
 */
export function creerLienFermeDemo(demandesRecues, blocages) {
  return (genre, id) => {
    const d = (demandesRecues || []).find((x) => x.genre === genre && x.id === id);
    return !!(d && blocages && blocages.has(String(d.clientId)));
  };
}

/* ================================================================== */
/*  2c-5a — LES JUMEAUX DES FONCTIONS PURES DE LA SECTION 57.1          */
/*                                                                      */
/*  La règle de la case, la fin de validité, les bornes d'un accord et   */
/*  l'objet « rangement » sont écrits UNE fois, dans la BASE              */
/*  (`fin_de_validite`, `borne_de_l_accord`, `zone_de`, `rangement_de`).  */
/*  L'écran ne les recalcule JAMAIS : il lit ce que la base a rendu.      */
/*  Ces jumeaux ne servent qu'à la DÉMONSTRATION (sans base) et aux        */
/*  contrôles ; `verifier-devis` les compare, geste par geste, à ce que    */
/*  la VRAIE base a rendu (`cas-validation.json`). Un jour s'écrit          */
/*  « AAAA-MM-JJ » et se compare comme une CHAÎNE — jamais par              */
/*  `new Date('AAAA-MM-JJ')`, qui tombe à minuit UTC (la veille aux         */
/*  Antilles).                                                            */
/* ================================================================== */

const UN_JOUR = /^\d{4}-\d{2}-\d{2}$/;
const unJour = (x) => (typeof x === 'string' && UN_JOUR.test(x) ? x : null);

/** `fin_de_validite` (57.1) : le jour de Paris de la validation, plus le
 *  nombre de jours de l'offre ; vide si l'un manque (`date + null`). */
export function finDeValidite(remisLe, validiteJours) {
  if (remisLe == null || validiteJours == null || validiteJours === '') return null;
  const n = Number(validiteJours);
  if (!Number.isInteger(n)) return null;
  const jour = jourAParis(remisLe);
  return jour ? jourDecale(jour, n) : null;
}

/** `borne_de_l_accord` (57.1) : `avant` si l'accord précède le jour du
 *  devis, `futur` s'il dépasse le jour de l'écriture, sinon `null` — une
 *  comparaison avec une valeur absente n'est jamais vraie (SQL). */
export function bornesDeLAccord(jourDuDevis, accord, jour) {
  const a = unJour(accord);
  if (!a) return null;
  const j0 = unJour(jourDuDevis);
  if (j0 && a < j0) return 'avant';
  const j = unJour(jour);
  if (j && a > j) return 'futur';
  return null;
}

/** `zone_de` (57.1), dans le MÊME ordre : brouillon, à ranger, accepté,
 *  refusé, à modifier (sans suite si la validité est finie ET une version
 *  plus récente est validée), la validité finie sans réponse (sans suite),
 *  sinon en attente. `plusRecente` doit être `true`, pas seulement vrai
 *  (`is true`). */
export function zoneDe(statut, aRanger, suite, fin, jour, plusRecente) {
  const f = unJour(fin);
  const j = unJour(jour);
  const finie = Boolean(f && j && f < j);
  if (statut === 'brouillon') return 'brouillon';
  if (aRanger === true) return 'a_ranger';
  if (suite === 'accepte') return 'accepte';
  if (suite === 'refuse') return 'refuse';
  if (suite === 'a_modifier') return finie && plusRecente === true ? 'sans_suite' : 'a_modifier';
  if (finie) return 'sans_suite';
  return 'en_attente';
}

/** `rangement_de` (57.1) : l'objet « rangement », aux noms de la base. La
 *  réponse (`suite`) est celle de `devis_suites`, ses dates TELLES QUE la
 *  base les rend (`note_le`, une chaîne). `plusRecente` et `faitSuiteA` :
 *  les deux liens de version de 2c-5b, vides en 2c-5a. */
export function rangementDe({
  statut, aRanger, remisLe, validiteJours, jour, suite = null, accordLe = null, accordMoyen = null, noteLe = null,
  plusRecente = null, faitSuiteA = null,
} = {}) {
  const fin = finDeValidite(remisLe, validiteJours);
  const plus = plusRecente && typeof plusRecente === 'object' ? plusRecente.statut === 'remis' : null;
  const a = unJour(accordLe);
  return {
    zone: zoneDe(statut, aRanger, suite, fin, jour, plus),
    jour: unJour(jour),
    jour_du_devis: remisLe == null ? null : jourAParis(remisLe),
    fin_validite: fin,
    zone_sans_reponse: zoneDe(statut, aRanger, null, fin, jour, plus),
    suite: suite == null ? null : {
      suite,
      accord_le: a,
      accord_moyen: accordMoyen ?? null,
      note_le: noteLe ?? null,
      accord_tardif: Boolean(a && fin && a > fin),
    },
    version_plus_recente: plusRecente ?? null,
    fait_suite_a: faitSuiteA ?? null,
  };
}

/* L'heure de la note, comme PostgreSQL la RENDRAIT (`clock_timestamp()`,
   un `timestamptz` en UTC) : « 2026-12-27T15:12:03.12345+00:00 » — la
   microseconde, les zéros de fin RETIRÉS (PostgreSQL ne les écrit pas),
   aucun point quand il n'y a pas de fraction. Deux notes ne sont jamais
   égales : la base a la microseconde. */
function noteDeLaBase(micros) {
  const ms = Math.floor(micros / 1000);
  const reste = micros - ms * 1000;
  const iso = new Date(ms).toISOString();
  const fraction = `${iso.slice(20, 23)}${String(reste).padStart(3, '0')}`.replace(/0+$/, '');
  return `${iso.slice(0, 19)}${fraction ? `.${fraction}` : ''}+00:00`;
}

/* Une heure envoyée par l'écran, lue comme PostgreSQL la lit, à la
   microseconde : `AAAA-MM-JJ[T ]HH:MM:SS[.ffffff](Z|±HH[:MM])`. Une autre
   forme ne vaut rien (aucune ligne ne lui sera égale). C'est ce qui rend
   fausse une heure passée par `new Date(…)` : la milliseconde perd la
   microseconde, et la ligne n'est plus retrouvée (CONTROLES-5). */
export function microsDeLaNote(texte) {
  const m = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2}):(\d{2})(?:[.](\d{1,6}))?(Z|[+-]\d{2}(?::?\d{2})?)$/.exec(String(texte ?? ''));
  if (!m) return null;
  const [, a, mo, j, h, mi, se, fr = '', z] = m;
  let decalage = 0;
  if (z !== 'Z') {
    const signe = z[0] === '-' ? -1 : 1;
    const chiffres = z.slice(1).replace(':', '');
    decalage = signe * (Number(chiffres.slice(0, 2)) * 60 + Number(chiffres.slice(2, 4) || '0'));
  }
  const ms = Date.UTC(Number(a), Number(mo) - 1, Number(j), Number(h), Number(mi), Number(se)) - decalage * 60000;
  return ms * 1000 + Number(fr.padEnd(6, '0'));
}

export function creerBaseDevisDemo({
  maintenant = () => new Date(),
  demandeDe = () => null,
  lienFerme = () => false,
  pauseMs = 0,
  donnees = null,
  validation = null,
  avecValidesDeDemonstration = false,
  instantaneDesGraines = null,
} = {}) {
  const jeu = donnees || fabriquerDevisDemo(maintenant());
  const devis = new Map();
  const lignes = new Map();
  (jeu.devis || []).forEach((d) => devis.set(d.id, copieListes(d)));
  (jeu.lignes || []).forEach((l) => lignes.set(l.id, { ...l }));

  /* 2c-3b-4a — LES JUMEAUX DE LA VALIDATION (plan A.1). Trois états de
     plus, dans la fermeture : le BLOC figé de chaque devis validé (les noms
     de `devis_figes`, section 55.2), le COMPTEUR des numéros par entreprise
     et par année (`devis_compteurs`, 55.1 : il ne recule JAMAIS, même quand
     un devis validé est supprimé), et le STOCKAGE de l'espace `devis`
     (`chemin → { octets, etag, mimetype }`, ce que storage-api range). */
  const blocs = new Map();
  const compteurs = new Map();
  const objets = new Map();
  let echecSuppression = null;
  /* Le refus posé par une mesure sur la prochaine validation (2c-3b-4b) :
     une clé de `REFUS_DE_VALIDATION_POSABLES`, ou `null`. */
  let refusDeValidation = null;
  /* 2c-5a — LA RÉPONSE NOTÉE (section 57.2) : une ligne au plus par devis
     validé, aux noms de `devis_suites`. « En attente », c'est AUCUNE ligne.
     L'heure de la dernière note, en microsecondes : deux notes ne sont
     jamais égales. */
  const suites = new Map();
  let derniereNote = 0;

  /* LES GRAINES VALIDÉES (plan A.2), versées par le SEUL drapeau. Sans la
     photo figée de chacune, elles n'existeraient qu'à moitié : la fiche d'un
     devis validé recompose sa page depuis le bloc. */
  const graines = avecValidesDeDemonstration
    ? ((donnees && donnees.valides) || fabriquerDevisValidesDemo(maintenant()))
    : null;
  if (graines && typeof instantaneDesGraines !== 'function') {
    throw new Error('Les devis validés de démonstration demandent `instantaneDesGraines` : sans lui, ils n’auraient pas de photo '
      + 'figée.');
  }
  if (graines) {
    (graines.devis || []).forEach((d) => devis.set(d.id, copieListes(d)));
    (graines.lignes || []).forEach((l) => lignes.set(l.id, { ...l }));
  }

  const lignesDe = (devisId) => [...lignes.values()].filter((l) => l.devisId === devisId);
  const horodatage = () => maintenant().toISOString();
  /* Les CONDITIONS d'un devis (lot 2a) — la réduction et l'acompte —, telles
     qu'il les porte : le calcul les lit à chaque fois, comme
     `recalcule_devis()` et `tient_le_devis()`. */
  const conditionsDe = (d) => choisirChamps(d, CHAMPS_DEVIS);
  const poserTotaux = (d, t) => {
    d.totalHtCentimes = t.ht;
    d.totalTvaCentimes = t.tva;
    d.totalTtcCentimes = t.ttc;
    d.remiseHtCentimes = t.reduction.effectif;
    d.acompteTtcCentimes = t.acompte.effectif;
    d.totalTtcOptionsCentimes = t.ttcOptions;
  };

  /* LES TOTAUX DU JEU, CALCULÉS — jamais lus dans les données. */
  devis.forEach((d) => {
    const t = totauxDevis(lignesDe(d.id), conditionsDe(d));
    if (!t.ok) throw new Error(`Devis de démonstration irrecevable (${t.contrainte}) : corrigez devis-demo.js.`);
    poserTotaux(d, t);
  });

  const pause = () => (pauseMs > 0 ? new Promise((r) => { setTimeout(r, pauseMs); }) : Promise.resolve());

  /* ---------------------------------------------------------------- */
  /*  LA VALIDATION — les jumeaux des sections 55 et 56 (2c-3b-4a)      */
  /*                                                                    */
  /*  Chacun suit l'ORDRE de la vraie fonction, et rend ses mots         */
  /*  (`REFUS_VALIDATION`). `scripts/generer-cas-validation.mjs` fait     */
  /*  jouer une suite de gestes par la VRAIE base, et `verifier-devis`   */
  /*  la rejoue ici : la même issue, geste par geste.                    */
  /* ---------------------------------------------------------------- */

  /* Une validation, un rangement à la fois — comme la base, où la ligne du
     devis est verrouillée : la seconde voit la première faite. */
  let fileValidation = Promise.resolve();
  const enSerie = (f) => {
    const r = fileValidation.then(f, f);
    fileValidation = r.then(() => {}, () => {});
    return r;
  };

  /* Ce que les jumeaux ne CALCULENT pas, ils le REÇOIVENT (injecté, le
     modèle de `demandeDe`) : l'aperçu que la base aurait rendu
     (`apercu_du_devis` : ses points « Pour le remettre », son empreinte,
     son statut, son instantané), les rendus acceptés, un blocage, un
     fichier cité absent. Sans eux, la démonstration ne sait pas valider —
     et le DIT : ce n'est pas un refus de la base, c'est un oubli d'Opus. */
  const exigerValidation = () => {
    const v = validation || {};
    const manque = ['apercuDe', 'rendusAcceptes', 'blocageDe', 'fichierAbsentDe'].filter((k) => typeof v[k] !== 'function');
    if (manque.length) {
      throw new Error(`La démonstration ne sait pas encore valider un devis : il lui manque ${manque.join(', ')}.`);
    }
    return v;
  };

  /* Le numéro, comme la base : `DEV-<année>-<rang sur quatre chiffres au
     moins>`. */
  const numeroDuDevis = (annee, rang) => `DEV-${annee}-${String(rang).padStart(4, '0')}`;

  /* Le compteur (55.1) : le rang suivant de l'année, et il ne recule pas. */
  function prendreUnRang(proId, annee) {
    const cle = `${String(proId)}:${annee}`;
    const rang = (compteurs.get(cle) || 0) + 1;
    compteurs.set(cle, rang);
    return rang;
  }

  /* FIGER : le bloc, puis le devis qui passe à « remis ». La MÊME fonction
     pour `valider` (après ses refus) et pour les graines (sans eux : le
     geste de l'éditeur SQL). */
  function figer(d, bloc, annee, rang, remisLe) {
    blocs.set(d.id, {
      devis_id: d.id,
      pro_id: d.proId,
      instantane: bloc.instantane ?? null,
      empreinte: bloc.empreinte ?? null,
      statut_document: bloc.statut ?? null,
      composition: bloc.composition,
      gabarit: bloc.gabarit,
      document_chemin: null,
      document_octets: null,
      document_etag: null,
      document_range_le: null,
    });
    Object.assign(d, {
      statut: 'remis', annee, rang, numero: numeroDuDevis(annee, rang), remisLe, generation: d.generation + 1, modifieLe: remisLe,
    });
  }

  /* LA PHOTO TIENT-ELLE ? Le document posé au chemin du devis est-il CELUI
     qui a été rangé (même eTag, même taille) — sinon « à ranger » (SEC-1,
     STO-1). */
  function etatDe(d) {
    if (d.statut === 'brouillon') return 'brouillon';
    const b = blocs.get(d.id);
    const o = b && b.document_chemin != null ? objets.get(b.document_chemin) : null;
    return o && o.etag === b.document_etag && String(o.octets) === String(b.document_octets) ? 'valide' : 'a_ranger';
  }

  /* `valider_devis` (55.7), dans son ordre : OP027 → déjà validé (la même
     empreinte : `deja`, une autre : OP003 avec le numéro) → OP028 → OP033
     (le SEUL cas que le jumeau sait voir : un instantané sans année, qu'il
     ne saurait pas numéroter) → OP030 → OP029 → OP031 → OP032 →
     OP036 (`ancien_accepte`, 2c-5b) → le compteur, le bloc, le devis. */
  async function valider(proId, { devisId, empreinte = null, composition, gabarit } = {}) {
    await pause();
    return enSerie(async () => {
      /* Le refus POSÉ par une mesure (2c-3b-4b) : levé AVANT tout, à chaque
         validation, jusqu'à ce qu'on pose `null` — rien n'est validé. */
      if (refusDeValidation) throw REFUS_DE_VALIDATION_POSABLES[refusDeValidation]();
      const d = devis.get(devisId);
      if (!estAMoi(d, proId)) throw refus('OP027', REFUS_VALIDATION.OP027);
      if (d.statut !== 'brouillon') {
        const b = blocs.get(d.id);
        if (b && (b.empreinte ?? null) === (empreinte ?? null)) {
          return { numero: d.numero, remis_le: d.remisLe, annee: d.annee, rang: d.rang, deja: true };
        }
        throw refus('OP003', REFUS_VALIDATION.OP003_deja.replace('%', d.numero));
      }
      const v = exigerValidation();
      const rendus = await v.rendusAcceptes();
      const rendu = (Array.isArray(rendus) ? rendus : []).find((r) => r
        && Number(r.composition) === Number(composition) && Number(r.gabarit) === Number(gabarit));
      if (!rendu) throw refus('OP028', REFUS_VALIDATION.OP028);
      const a = (await v.apercuDe(proId, copie(d))) || {};
      const annee = a.instantane && typeof a.instantane === 'object' ? Number(a.instantane.annee) : NaN;
      if (!Number.isInteger(annee)) throw refus('OP033', REFUS_VALIDATION.OP033);
      const n = Array.isArray(a.motifs) ? a.motifs.length : (Number(a.motifs) || 0);
      if (n === 1) throw refus('OP030', REFUS_VALIDATION.OP030_un);
      if (n > 1) throw refus('OP030', REFUS_VALIDATION.OP030_plusieurs.replace('%', String(n)));
      if (empreinte == null || empreinte !== a.empreinte) throw refus('OP029', REFUS_VALIDATION.OP029);
      if (await v.blocageDe(copie(d))) throw refus('OP031', REFUS_VALIDATION.OP031);
      const quoi = await v.fichierAbsentDe(copie(d), a);
      if (quoi === 'votre logo') throw refus('OP032', REFUS_VALIDATION.OP032_logo);
      if (quoi) throw refus('OP032', REFUS_VALIDATION.OP032_fichier.replace('%', String(quoi)));
      /* 2c-5b — LA SECONDE GARDE de `tient_la_version_du_devis` (58.1) :
         l'ancien a été noté accepté entre-temps. La base la joue quand le
         devis passe à « remis », et annule toute la transaction : aucun
         numéro n'est pris. Ici, donc, AVANT le rang. */
      if (noteAccepte(d.remplaceId)) throw refusDeLaVersion('ancien_accepte', d.remplaceNumero);
      const rang = prendreUnRang(d.proId, annee);
      const remisLe = horodatage();
      figer(d, { instantane: a.instantane, empreinte, statut: a.statut ?? null, composition, gabarit }, annee, rang, remisLe);
      return { numero: d.numero, remis_le: remisLe, annee, rang, deja: false };
    });
  }

  /* `ranger_le_document` (56.3), dans son ordre : OP027 → OP034 « pas
     validé » → OP034 « le document » (absent, autre type que PDF, taille
     hors de 1 à 10 485 760, eTag d'une autre forme) → le même fichier :
     `deja` ; sinon les quatre colonnes du document. */
  async function ranger(proId, devisId) {
    await pause();
    return enSerie(async () => {
      const d = devis.get(devisId);
      if (!estAMoi(d, proId)) throw refus('OP027', REFUS_VALIDATION.OP027);
      const b = blocs.get(d.id);
      if (d.statut !== 'remis' || !b) throw refus('OP034', REFUS_VALIDATION.OP034_non_valide);
      const chemin = cheminDuDocument(d.proId, d.id);
      const o = objets.get(chemin);
      const octets = o && /^[1-9][0-9]{0,7}$/.test(String(o.octets)) ? Number(o.octets) : null;
      if (!o || o.mimetype !== 'application/pdf' || octets === null || octets > OCTETS_MAX_DU_DOCUMENT
        || !/^"?[0-9A-Za-z-]{8,64}"?$/.test(String(o.etag ?? ''))) {
        throw refus('OP034', REFUS_VALIDATION.OP034_document);
      }
      if (b.document_chemin != null && b.document_etag === o.etag && b.document_octets === octets) {
        return { chemin: b.document_chemin, octets: b.document_octets, deja: true };
      }
      Object.assign(b, { document_chemin: chemin, document_octets: octets, document_etag: o.etag, document_range_le: horodatage() });
      return { chemin, octets, deja: false };
    });
  }

  /* ---------------------------------------------------------------- */
  /*  LA RÉPONSE NOTÉE — les jumeaux de la section 57 (2c-5a)           */
  /*                                                                    */
  /*  Chacun suit l'ORDRE de la vraie base et rend ses mots              */
  /*  (`REFUS_REPONSE`) : les droits de colonne (`note_le` n'est dans     */
  /*  aucun droit : 42501 sur la requête ENTIÈRE), le déclencheur          */
  /*  `tient_la_suite_du_devis` (OP035 et ses détails, la date et la       */
  /*  façon vidées hors « accepté », `note_le` posée par la base), puis    */
  /*  les contraintes (dans l'ordre de leur NOM, comme PostgreSQL), puis   */
  /*  la clé. Une écriture CONDITIONNÉE sur `note_le` qui ne retrouve rien  */
  /*  rend une liste vide, sans erreur — comme PostgREST.                  */
  /* ---------------------------------------------------------------- */
  const TABLE_SUITES = 'devis_suites';
  /* Le jour de Paris que la base lirait (`now()`), ou celui qu'un contrôle
     impose. */
  const jourDeLaBase = (jour) => unJour(jour) || jourAParis(maintenant());
  const prochaineNote = () => {
    let us = maintenant().getTime() * 1000;
    if (us <= derniereNote) us = derniereNote + 1;
    derniereNote = us;
    return noteDeLaBase(us);
  };
  const refusDeLaReponse = (detail, quoi = null) => refus('OP035',
    REFUS_REPONSE[`OP035_${detail}`].replace('%', quoi ?? '%'), detail);
  const refusDroit = () => refus('42501', `permission denied for table ${TABLE_SUITES}`);
  const COLONNES_INSERT_SUITES = ['devis_id', 'pro_id', 'suite', 'accord_le', 'accord_moyen'];
  const COLONNES_UPDATE_SUITES = ['suite', 'accord_le', 'accord_moyen'];

  /* `tient_la_suite_du_devis` (57.4), dans son ordre. `row` aux noms de la
     base ; il la MODIFIE comme le déclencheur modifie `new`. */
  function tenirLaSuite(proId, row, jour) {
    const d = devis.get(row.devis_id);
    if (!estAMoi(d, proId) || String(d.proId) !== String(row.pro_id) || d.statut !== 'remis') {
      throw refusDeLaReponse('non_valide');
    }
    const b = blocs.get(d.id);
    if (!b || b.document_chemin == null) throw refusDeLaReponse('non_range');
    if (row.suite !== 'accepte') {
      row.accord_le = null;
      row.accord_moyen = null;
    } else {
      const jourDuDevis = jourAParis(d.remisLe);
      const borne = bornesDeLAccord(jourDuDevis, row.accord_le, jourDeLaBase(jour));
      if (borne === 'avant') throw refusDeLaReponse('avant', dateCourte(jourDuDevis));
      if (borne === 'futur') throw refusDeLaReponse('futur');
    }
    row.note_le = prochaineNote();
  }

  /* Les contraintes de `devis_suites` (57.2), comme PostgreSQL : la colonne
     obligatoire d'abord, puis les `check` dans l'ordre de leur NOM. */
  function contraintesDeLaSuite(row) {
    if (row.suite == null) throw refusNul('suite', TABLE_SUITES);
    const accepte = row.suite === 'accepte';
    if (!((accepte && row.accord_le != null && row.accord_moyen != null)
      || (!accepte && row.accord_le == null && row.accord_moyen == null))) {
      throw refusCheck(TABLE_SUITES, 'devis_suite_accord_check');
    }
    if (!SUITES.includes(row.suite)) throw refusCheck(TABLE_SUITES, 'devis_suite_check');
    if (row.accord_moyen != null && !FACONS.includes(row.accord_moyen)) throw refusCheck(TABLE_SUITES, 'devis_suite_moyen_check');
  }

  /* Une date mal écrite ne passe pas le premier pas de PostgreSQL. */
  function dateLisible(x) {
    if (x == null) return null;
    if (unJour(x) && jourDecale(x, 0) === x) return x;
    throw refus('22007', `invalid input syntax for type date: "${x}"`);
  }

  /* La réponse que la base rendrait par `.select()`. */
  const ligneDeLaSuite = (s) => ({ suite: s.suite, accord_le: s.accord_le, accord_moyen: s.accord_moyen, note_le: s.note_le });

  /* Ma ligne, si la note envoyée est la sienne, à la MICROSECONDE (le
     filtre `note_le = …` de PostgREST, lu comme un `timestamptz`). */
  function maSuiteA(proId, devisId, noteLe) {
    const s = suites.get(devisId);
    if (!s || String(s.pro_id) !== String(proId)) return null;
    const envoyee = microsDeLaNote(noteLe);
    return envoyee !== null && envoyee === microsDeLaNote(s.note_le) ? s : null;
  }

  /* 2c-5b — LA NOUVELLE VERSION : la version d'un devis (une au plus :
     l'index unique `idx_devis_remplace`), l'ancien d'une version s'il existe
     encore, et « est-il noté accepté ? ». */
  const versionDe = (proId, devisId) => [...devis.values()].find((v) => v.remplaceId != null && v.remplaceId === devisId
    && estAMoi(v, proId)) || null;
  const noteAccepte = (id) => id != null && (suites.get(id) || {}).suite === 'accepte';
  const ancienDe = (d) => {
    const a = d.remplaceId != null ? devis.get(d.remplaceId) : null;
    return a && String(a.proId) === String(d.proId) ? a : null;
  };

  /* Le rangement d'un devis, comme `rangement_du_devis` et la liste : les
     faits, puis `rangementDe`. « À ranger » est l'état que relit `etatDe`
     (le même test que la base : le nom, l'eTag et la taille). */
  const rangementDuDevisDe = (d, jour) => {
    const s = suites.get(d.id) || null;
    /* 2c-5b : les deux liens de version, aux noms de la base (57.5, 57.6). Le
       numéro et le jour de l'ancien sont les COPIES du devis : ils restent
       quand l'ancien est supprimé, seul `existe` change. */
    const v = versionDe(d.proId, d.id);
    return rangementDe({
      statut: d.statut, aRanger: etatDe(d) !== 'valide', remisLe: d.remisLe ?? null, validiteJours: d.validiteJours ?? null,
      jour, suite: s ? s.suite : null, accordLe: s ? s.accord_le : null, accordMoyen: s ? s.accord_moyen : null,
      noteLe: s ? s.note_le : null,
      plusRecente: v ? {
        id: v.id, numero: v.numero ?? null, statut: v.statut, jour: v.remisLe ? jourAParis(v.remisLe) : null,
      } : null,
      faitSuiteA: d.remplaceId != null ? {
        id: d.remplaceId, numero: d.remplaceNumero ?? null, jour: d.remplaceJour ?? null, existe: ancienDe(d) !== null,
      } : null,
    });
  };

  /* L'ordre DANS une case (57.6) : « en attente », la fin la plus proche ;
     « sans suite », la fin la plus récente ; « à modifier », « acceptés »,
     « refusés », la note la plus récente ; « à ranger », le plus récemment
     validé ; « brouillons », le plus récemment modifié ; puis
     l'identifiant. Une valeur absente va à la fin. */
  const instant = (x) => {
    const t = Date.parse(x || '');
    return Number.isFinite(t) ? t : null;
  };
  function ordreDansLaCase(zone) {
    const cle = (x) => {
      if (zone === 'en_attente' || zone === 'sans_suite') return x.rangement.fin_validite;
      if (zone === 'a_modifier' || zone === 'accepte' || zone === 'refuse') {
        return x.rangement.suite ? microsDeLaNote(x.rangement.suite.note_le) : null;
      }
      if (zone === 'a_ranger') return instant(x.d.remisLe);
      return instant(x.d.modifieLe);
    };
    const croissant = zone === 'en_attente';
    return (x, y) => {
      const a = cle(x);
      const b = cle(y);
      if (a !== b) {
        if (a === null) return 1;
        if (b === null) return -1;
        if (a < b) return croissant ? -1 : 1;
        return croissant ? 1 : -1;
      }
      const i = String(x.d.id).toLowerCase();
      const j = String(y.d.id).toLowerCase();
      if (i < j) return -1;
      return i > j ? 1 : 0;
    };
  }

  /** Noter une réponse : l'`insert` d'`api.js` (une fois, jamais
   *  d'`upsert`). Rend la ligne (`{ suite, accord_le, accord_moyen,
   *  note_le }`) ; rejette avec l'erreur que la base rendrait. */
  async function noterReponse(proId, valeurs, { jour = null } = {}) {
    await pause();
    const v = valeurs && typeof valeurs === 'object' ? valeurs : {};
    if (Object.keys(v).some((k) => !COLONNES_INSERT_SUITES.includes(k))) throw refusDroit();
    const row = {
      devis_id: v.devis_id ?? null, pro_id: v.pro_id ?? null, suite: v.suite ?? null,
      accord_le: dateLisible(v.accord_le ?? null), accord_moyen: v.accord_moyen ?? null, note_le: null,
    };
    tenirLaSuite(proId, row, jour);
    contraintesDeLaSuite(row);
    if (suites.has(row.devis_id)) throw refus('23505', `duplicate key value violates unique constraint "${TABLE_SUITES}_pkey"`);
    suites.set(row.devis_id, row);
    return ligneDeLaSuite(row);
  }

  /** Changer une réponse : l'`update` CONDITIONNÉ sur `note_le`. Rend les
   *  lignes changées (`[]` : changée ou retirée entre-temps). */
  async function changerReponse(proId, devisId, noteLe, valeurs, { jour = null } = {}) {
    await pause();
    const v = valeurs && typeof valeurs === 'object' ? valeurs : {};
    if (Object.keys(v).some((k) => !COLONNES_UPDATE_SUITES.includes(k))) throw refusDroit();
    const s = maSuiteA(proId, devisId, noteLe);
    if (!s) return [];
    const row = { ...s };
    COLONNES_UPDATE_SUITES.forEach((k) => {
      if (Object.prototype.hasOwnProperty.call(v, k)) row[k] = k === 'accord_le' ? dateLisible(v[k] ?? null) : (v[k] ?? null);
    });
    tenirLaSuite(proId, row, jour);
    contraintesDeLaSuite(row);
    suites.set(row.devis_id, row);
    return [ligneDeLaSuite(row)];
  }

  /** Retirer une réponse : le `delete` CONDITIONNÉ sur `note_le`. Rend les
   *  lignes retirées (`[]` : changée ou retirée entre-temps). */
  async function retirerReponse(proId, devisId, noteLe) {
    await pause();
    const s = maSuiteA(proId, devisId, noteLe);
    if (!s) return [];
    suites.delete(devisId);
    return [{ devis_id: devisId }];
  }

  /** `rangement_du_devis` (57.5) : le rangement d'UN devis, pour sa fiche ;
   *  OP027 pour celui d'un autre, ou un devis inventé. */
  async function rangementDuDevis(proId, devisId, { jour = null } = {}) {
    await pause();
    const d = devis.get(devisId);
    if (!estAMoi(d, proId)) throw refus('OP027', REFUS_VALIDATION.OP027);
    const r = rangementDuDevisDe(d, jourDeLaBase(jour));
    /* 2c-5b : la clé `ancien`, dans cette lecture SEULE (la liste ne l'a
       pas) et seulement quand l'ancien existe encore — ce qu'il avait et que
       la version n'a pas repris, relu à chaque ouverture. */
    const a = ancienDe(d);
    return a ? {
      ...r,
      ancien: {
        accepte: noteAccepte(a.id),
        neuf: a.chantierNeufConso === true,
        signature: a.acompteALaSignature === true,
        urgences: lignesDe(a.id).filter((l) => l.urgence === true).length,
      },
    } : r;
  }

  /* ---------------------------------------------------------------- */
  /*  LA NOUVELLE VERSION D'UN DEVIS — les jumeaux de la section 58      */
  /*  (2c-5b) : `refaire_devis` et son déclencheur, dans leur ordre et    */
  /*  avec leurs mots (`REFUS_NOUVELLE_VERSION`).                         */
  /* ---------------------------------------------------------------- */
  const refusDeLaVersion = (detail, numero = null) => refus('OP036',
    REFUS_NOUVELLE_VERSION[`OP036_${detail}`].split('%').join(numero ?? '%'), detail);
  let numeroVersion = 0;

  /** `refaire_devis(p_devis, p_nouveau)` (58.2) : la version qui existe déjà
   *  d'abord, quel que soit l'identifiant proposé ; sinon une COPIE de
   *  l'ancien, en brouillon, reliée à lui — les lignes dans l'ordre de la
   *  page, renumérotées. Rien n'est écrit tant que tout n'est pas accepté :
   *  un refus ne laisse ni en-tête ni ligne. Rend
   *  `{ id, statut, existante }`. */
  async function refaire(proId, devisId, nouveauId = null) {
    await pause();
    return enSerie(async () => {
      const deja = versionDe(proId, devisId);
      if (deja) return { id: deja.id, statut: deja.statut, existante: true };
      const ancien = devis.get(devisId);
      if (!estAMoi(ancien, proId)) throw refus('OP027', REFUS_VALIDATION.OP027);
      if (ancien.statut !== 'remis') throw refusDeLaVersion('non_valide');
      if (noteAccepte(ancien.id)) throw refusDeLaVersion('accepte');
      numeroVersion += 1;
      const suffixe = String(numeroVersion).padStart(4, '0');
      const id = nouveauId ?? `de5b${suffixe}-0000-4000-8000-000000000000`;
      const x = copieListes(choisirChamps(ancien, CHAMPS_DEVIS));
      /* Une fiche du carnet SUPPRIMÉE vide le lien des devis (la cascade
         `on delete set null` de la base) : en démonstration, le carnet la
         retire sans toucher au devis — c'est donc ici que le lien se vide. */
      if (x.clientId != null && !initialClients.some((c) => String(c.id) === String(x.clientId))) x.clientId = null;
      /* Seul « Oui » s'efface, dans les deux réponses qui retirent un droit au
         client ou permettent d'être payé tout de suite ; un « Non » choisi
         reste (58.2). */
      if (x.chantierNeufConso === true) x.chantierNeufConso = null;
      if (x.acompteALaSignature === true) x.acompteALaSignature = null;
      try {
        /* L'ordre de la base : « pas à vous » (OP013), le plafond (OP017),
           puis le blocage (OP020). */
        try {
          verifierLiens(proId, x, null);
        } catch (e) {
          if (e.code === 'OP020') verifierPlafond(proId, x, null, id);
          throw e;
        }
        verifierPlafond(proId, x, null, id);
      } catch (e) {
        const detail = { OP013: 'lien_autre', OP017: 'demande_pleine', OP020: 'blocage' }[e.code];
        throw detail ? refusDeLaVersion(detail) : e;
      }
      if (devis.has(id)) throw refusCle('devis', id);
      const g = maintenant().getTime();
      const n = horodatage();
      const neuves = trierLignes(lignesDe(ancien.id)).map((l, i) => ({
        ...videLigne(), ...choisirChamps(l, CHAMPS_LIGNE),
        id: `de5c${suffixe}-0000-4000-8000-${String(i + 1).padStart(12, '0')}`,
        devisId: id, ordre: (i + 1) * 1000, urgence: false, generation: g + i + 1, modifieLe: n,
      }));
      const neuf = {
        ...x, chantierNeufConsoLe: null, id, proId, statut: 'brouillon',
        remplaceId: ancien.id, remplaceNumero: ancien.numero, remplaceJour: jourAParis(ancien.remisLe),
        generation: g + neuves.length, createdAt: n, modifieLe: n,
      };
      const t = totauxDevis(neuves, conditionsDe(neuf));
      if (!t.ok) throw refusCheck(t.contrainte === 'devis_plafond_check' ? 'devis' : 'devis_lignes', t.contrainte);
      poserTotaux(neuf, t);
      devis.set(id, neuf);
      neuves.forEach((l) => lignes.set(l.id, l));
      return { id, statut: 'brouillon', existante: false };
    });
  }

  /* Un échec simulé de la suppression d'un devis validé (pour la mesure des
     deux phrases d'échec au navigateur) : celui d'un réseau coupé. Il dit
     À QUELLE ÉTAPE il est arrivé (étape C) : `api.supprimerDevisValide` en
     fait l'issue de la vraie fonction — `{ ok: false, etape }`. */
  const echecReseau = (etape, plus = {}) => Object.assign(new TypeError('Failed to fetch'), { etape, ...plus });

  /* LES GRAINES, FIGÉES au chargement, dans l'ordre de leurs validations :
     le compteur de chaque année les couvre, et le document de celle qui est
     rangée est posé au chemin calculé, avec la même taille et le même eTag
     que son bloc. */
  if (graines) {
    [...(graines.validations || [])].sort((x, y) => (x.remisLe < y.remisLe ? -1 : 1)).forEach((g) => {
      const d = devis.get(g.devisId);
      const annee = Number(String(jourAParis(g.remisLe)).slice(0, 4));
      const instantane = instantaneDesGraines(copie(d), trierLignes(lignesDe(d.id).map(copie)), g.remisLe);
      figer(d, {
        instantane, empreinte: g.empreinte, statut: 'essai',
        composition: VERSIONS_DU_RENDU.composition, gabarit: VERSIONS_DU_RENDU.gabarit,
      }, annee, prendreUnRang(d.proId, annee), g.remisLe);
      if (g.document) {
        const chemin = cheminDuDocument(d.proId, d.id);
        objets.set(chemin, { ...g.document });
        Object.assign(blocs.get(d.id), {
          document_chemin: chemin, document_octets: g.document.octets, document_etag: g.document.etag, document_range_le: g.remisLe,
        });
      }
    });
    /* 2c-5a (cahier 2c-5 v2 §5.8) : LES RÉPONSES NOTÉES DES GRAINES, posées
       comme la base les aurait gardées — seulement sur un devis validé dont
       le document est rangé (OP035 `non_range`), un accord
       dans ses bornes (ni avant le jour du devis, ni après aujourd'hui), et
       `note_le` à la microseconde, après la validation. Une graine que la
       base refuserait arrête le chargement : la démonstration ne montre
       jamais un état que la base ne peut pas avoir. La prochaine note sera
       plus récente que toutes celles-ci. */
    (graines.suites || []).forEach((g) => {
      const d = devis.get(g.devisId);
      const b = d ? blocs.get(d.id) : null;
      const micros = Date.parse(g.noteLe) * 1000;
      const jourDuDevis = d && d.remisLe ? jourAParis(d.remisLe) : null;
      if (!d || d.statut !== 'remis' || !b || b.document_chemin == null || !Number.isFinite(micros)
        || micros <= Date.parse(d.remisLe) * 1000 || !SUITES.includes(g.suite)
        || (g.suite === 'accepte' && (!FACONS.includes(g.accordMoyen)
          || bornesDeLAccord(jourDuDevis, g.accordLe, jourAParis(maintenant())) !== null))
        || (g.suite !== 'accepte' && (g.accordLe != null || g.accordMoyen != null))) {
        throw new Error(`La réponse notée de la graine ${g.devisId} est un état que la base refuserait.`);
      }
      suites.set(d.id, {
        devis_id: d.id, pro_id: d.proId, suite: g.suite, accord_le: g.accordLe ?? null, accord_moyen: g.accordMoyen ?? null,
        note_le: noteDeLaBase(micros),
      });
      if (micros > derniereNote) derniereNote = micros;
    });
    /* 2c-5b — LES LIENS DE VERSION DES GRAINES, posés comme `refaire_devis`
       les aurait laissés : l'ancien validé AVANT que la version ne naisse, pas
       noté accepté, une version au plus ; le numéro et le jour de l'ancien,
       copiés de lui — jamais écrits dans la graine. Un lien que la base
       refuserait arrête le chargement. */
    (graines.versions || []).forEach((g) => {
      const d = devis.get(g.devisId);
      const a = devis.get(g.remplace);
      if (!d || !a || a.statut !== 'remis' || String(a.proId) !== String(d.proId) || noteAccepte(a.id)
        || versionDe(a.proId, a.id) || !(Date.parse(d.createdAt) > Date.parse(a.remisLe))) {
        throw new Error(`La version de démonstration ${g.devisId} est un état que la base refuserait.`);
      }
      Object.assign(d, { remplaceId: a.id, remplaceNumero: a.numero, remplaceJour: jourAParis(a.remisLe) });
    });
  }

  /* Une fiche du carnet est-elle à moi ? Le carnet de démonstration est
     VIVANT (`api.js` y ajoute, en modifie, en retire). */
  const clientAMoi = (proId, id) => initialClients.some((c) => String(c.id) === String(id)
    && String(c.proId) === String(proId));

  /* LES LIENS (OP013) : vérifiés quand ils CHANGENT et ne sont pas vides —
     un lien qui passe à vide passe toujours (D3, D11). */
  function verifierLiens(proId, x, ancien) {
    const change = (col) => x[col] != null && (!ancien || x[col] !== ancien[col]);
    if (change('clientId') && !clientAMoi(proId, x.clientId)) throw refus('OP013', REFUS_DEVIS.OP013_client);
    if (change('quoteRequestId') && !demandeDe('devis', x.quoteRequestId)) throw refus('OP013', REFUS_DEVIS.OP013_demande);
    if (change('sosRequestId') && !demandeDe('sos', x.sosRequestId)) throw refus('OP013', REFUS_DEVIS.OP013_urgence);
    /* UN NOUVEAU LIEN SOUS BLOCAGE (OP020, lot S-b) — APRÈS « pas à vous »,
       comme la base (`trg_tient_le_devis` avant `trg_tient_le_lien_du_devis`) :
       un artisan à qui la demande n'est pas adressée n'apprend rien d'un
       blocage. Relecture du 26/10 : la démonstration ne le refusait pas. */
    if (change('quoteRequestId') && lienFerme('devis', x.quoteRequestId)) {
      throw refus('OP020', REFUS_DEMANDES.OP020_devis_demande);
    }
    if (change('sosRequestId') && lienFerme('sos', x.sosRequestId)) {
      throw refus('OP020', REFUS_DEMANDES.OP020_devis_urgence);
    }
  }

  /* LE PLAFOND PAR DEMANDE ET PAR URGENCE (OP017), quand le lien change. */
  function verifierPlafond(proId, x, ancien, id) {
    [['quoteRequestId', 'OP017_demande'], ['sosRequestId', 'OP017_urgence']].forEach(([col, phrase]) => {
      if (x[col] == null || (ancien && x[col] === ancien[col])) return;
      const n = [...devis.values()].filter((d) => estAMoi(d, proId) && d[col] === x[col] && d.id !== id).length;
      if (n >= DEVIS_PAR_DEMANDE_MAX) throw refus('OP017', REFUS_DEVIS[phrase]);
    });
  }

  /* L'ordre d'une ligne : une colonne `integer not null`. */
  function verifierOrdre(x) {
    if (x.ordre === null || x.ordre === undefined) throw refusNul('ordre', 'devis_lignes');
    if (!Number.isSafeInteger(x.ordre) || Math.abs(x.ordre) > ENTIER_MAX) throw refusEntier();
  }

  /* LE RECALCUL (49.6), sur les lignes telles qu'elles seraient : l'horloge
     d'abord (OP015), puis le plafond de lignes (OP014) — une suppression ne
     porte pas de numéro et n'est jamais refusée —, puis le plafond du
     devis, que la base refuse sur le DEVIS (`devis_plafond_check`). */
  function recalculer(d, generation, finales) {
    if (generation != null && generation <= d.generation) throw refus('OP015', REFUS_DEVIS.OP015_ligne);
    if (generation != null && finales.length > LIGNES_MAX) throw refus('OP014', REFUS_DEVIS.OP014);
    const t = totauxDevis(finales, conditionsDe(d));
    if (!t.ok) throw refusCheck(t.contrainte === 'devis_plafond_check' ? 'devis' : 'devis_lignes', t.contrainte);
    return t;
  }
  function appliquerAuDevis(d, t, generation) {
    poserTotaux(d, t);
    d.modifieLe = horodatage();
    if (generation != null) d.generation = generation;
  }

  /* ---------------------------------------------------------------- */
  /*  LES ÉCRITURES — le contrat de `file-ecriture.js`                  */
  /* ---------------------------------------------------------------- */

  function insererDevis(proId, op) {
    const x = nettoyerDevis({ ...videDevis(), ...choisirChamps(op.valeurs, CHAMPS_DEVIS) });
    /* Le déclencheur d'abord (OP016, OP013, OP017), puis les contraintes,
       puis la clé : l'ordre de PostgreSQL. */
    if (!numeroValable(op.generation)) throw refus('OP016', REFUS_DEVIS.OP016_devis);
    verifierLiens(proId, x, null);
    verifierPlafond(proId, x, null, op.id);
    const c = validerDevis(x);
    if (!c.ok) throw refusCheck('devis', c.contrainte);
    if (devis.has(op.id)) throw refusCle('devis', op.id);
    const n = horodatage();
    devis.set(op.id, {
      ...copieListes(choisirChamps(x, CHAMPS_DEVIS)),
      /* La date du « Oui » au chantier neuf : posée par la base, à l'instant
         où la réponse DEVIENT vraie (`tient_le_devis()`, point 1 bis). */
      chantierNeufConsoLe: x.chantierNeufConso === true ? n : null,
      id: op.id,
      proId,
      statut: 'brouillon',
      totalHtCentimes: 0,
      totalTvaCentimes: 0,
      totalTtcCentimes: 0,
      remiseHtCentimes: 0,
      acompteTtcCentimes: 0,
      totalTtcOptionsCentimes: 0,
      generation: op.generation,
      createdAt: n,
      modifieLe: n,
    });
  }

  function modifierDevis(proId, op) {
    const d = devis.get(op.id);
    if (!estAMoi(d, proId)) throw introuvable();
    /* UN DEVIS VALIDÉ NE SE MODIFIE PLUS (2c-3b-4a, `fige_le_devis`,
       55.5) : le déclencheur qui fige passe AVANT celui qui tient le devis
       (OP016, OP015) — l'ordre alphabétique de PostgreSQL. */
    if (d.statut !== 'brouillon') throw refus('OP003', REFUS_VALIDATION.OP003_devis);
    if (!numeroValable(op.generation)) throw refus('OP016', REFUS_DEVIS.OP016_devis);
    /* Une écriture DIRECTE du devis fait monter l'horloge, ou elle est
       refusée — y compris la « levée » sans valeur (49.5 bis, point 13). */
    if (op.generation <= d.generation) throw refus('OP015', REFUS_DEVIS.OP015_devis);
    const x = nettoyerDevis({ ...choisirChamps(d, CHAMPS_DEVIS), ...choisirChamps(op.valeurs, CHAMPS_DEVIS) });
    x.source = d.source;   // le geste qui a ouvert le brouillon ne se récrit pas (D3)
    verifierLiens(proId, x, d);
    verifierPlafond(proId, x, d, d.id);
    const c = validerDevis(x);
    if (!c.ok) throw refusCheck('devis', c.contrainte);
    /* LES CONDITIONS CHANGENT LES TOTAUX (lot 2a) : la réduction refait la
       ventilation (le déclencheur `trg_recalcule_apres_reduction`), l'acompte
       se repose à chaque écriture (`tient_le_devis()`). Recalculé avant
       d'écrire : un changement de réduction qui ferait dépasser le plafond
       est REFUSÉ, comme par la base — y compris la RETIRER, ou la baisser,
       quand c'est elle qui faisait tenir le TTC sous la borne (le HT est
       borné sur le brut, le TTC et les options nets : relecture BASE-4 du
       lot 2a). Cette ligne disait « une réduction ne fait jamais dépasser
       un plafond » : on pouvait la lire comme « retirer une réduction passe
       toujours », ce qui est faux. */
    const t = totauxDevis(lignesDe(d.id), conditionsDe(x));
    if (!t.ok) throw refusCheck(t.contrainte === 'devis_plafond_check' ? 'devis' : 'devis_lignes', t.contrainte);
    /* La date du « Oui » au chantier neuf, comme `tient_le_devis()` : posée
       quand la réponse DEVIENT vraie, GARDÉE tant qu'elle le reste (renvoyer
       « Oui » ne la rajeunit pas), effacée quand elle cesse de l'être. Une
       date envoyée n'existe pas : elle n'est pas dans `CHAMPS_DEVIS`. */
    const confirmeLe = x.chantierNeufConso === true
      ? (d.chantierNeufConso === true && d.chantierNeufConsoLe ? d.chantierNeufConsoLe : horodatage())
      : null;
    Object.assign(d, copieListes(choisirChamps(x, CHAMPS_DEVIS)), {
      source: d.source, generation: op.generation, modifieLe: horodatage(), chantierNeufConsoLe: confirmeLe,
    });
    poserTotaux(d, t);
  }

  function supprimerDevis(proId, op) {
    if (!numeroValable(op.generationMax)) throw refus('OP016', REFUS_DEVIS.OP016_devis);
    const d = devis.get(op.id);
    /* « Supprimer ce brouillon » ne supprime qu'un BROUILLON (relecture
       CODE-1) : la condition `statut = 'brouillon'` que pose `api.js`. Un
       devis validé n'est pas touché, et la base le DIT — sa phrase (OP003),
       comme le déclencheur qui refuse toute écriture d'un devis validé. */
    const brouillonVise = !op.brouillonSeulement || (d && d.statut === 'brouillon');
    if (estAMoi(d, proId) && d.generation < op.generationMax && brouillonVise) {
      lignesDe(d.id).forEach((l) => lignes.delete(l.id));   // la cascade
      /* …le bloc figé d'un devis validé aussi (décision Q2) ; le COMPTEUR,
         lui, reste : un numéro n'est jamais redonné (55.1). */
      blocs.delete(d.id);
      /* …et sa réponse notée (2c-5a : `on delete cascade`). */
      suites.delete(d.id);
      devis.delete(d.id);
      viderLeLienDOrigine(d.id);
      return;
    }
    /* Rien de supprimé : déjà parti, ou retouché depuis par une écriture
       plus récente — et ça, il faut le DIRE. */
    if (estAMoi(d, proId) && op.brouillonSeulement && d.statut === 'remis') throw refus('OP003', REFUS_VALIDATION.OP003_devis);
    if (estAMoi(d, proId)) throw refus('OP015', SUPPRESSION_DEPASSEE.devis);
  }

  function insererLigne(proId, op) {
    const v = op.valeurs || {};
    /* Les lignes d'un devis validé ne se modifient plus (`fige_la_ligne_de_
       devis`, 55.5) : AVANT le numéro d'écriture (OP016), la règle d'accès et
       les contraintes. Seulement pour MON devis : celui d'un autre est
       invisible au déclencheur, comme sous la règle d'accès. */
    const cible = devis.get(v.devisId);
    if (estAMoi(cible, proId) && cible.statut !== 'brouillon') throw refus('OP003', REFUS_VALIDATION.OP003_lignes);
    if (!numeroValable(op.generation)) throw refus('OP016', REFUS_DEVIS.OP016_ligne);
    const x = nettoyerLigne({ ...videLigne(), ...choisirChamps(v, CHAMPS_LIGNE) });
    const d = devis.get(v.devisId);
    if (!estAMoi(d, proId)) throw refusAcces('devis_lignes');
    verifierOrdre(x);
    const c = validerLigne(x);
    if (!c.ok) throw refusCheck('devis_lignes', c.contrainte);
    if (lignes.has(op.id)) throw refusCle('devis_lignes', op.id);
    const neuve = { ...x, id: op.id, devisId: d.id, generation: op.generation, modifieLe: horodatage() };
    const t = recalculer(d, op.generation, [...lignesDe(d.id), neuve]);
    lignes.set(op.id, neuve);
    appliquerAuDevis(d, t, op.generation);
  }

  function modifierLigne(proId, op) {
    const l = lignes.get(op.id);
    const d = l && devis.get(l.devisId);
    if (!l || !estAMoi(d, proId)) throw introuvable();
    if (d.statut !== 'brouillon') throw refus('OP003', REFUS_VALIDATION.OP003_lignes);
    if (!numeroValable(op.generation)) throw refus('OP016', REFUS_DEVIS.OP016_ligne);
    const x = nettoyerLigne({ ...choisirChamps(l, CHAMPS_LIGNE), ...choisirChamps(op.valeurs, CHAMPS_LIGNE) });
    verifierOrdre(x);
    const c = validerLigne(x);
    if (!c.ok) throw refusCheck('devis_lignes', c.contrainte);
    const neuve = { ...l, ...x, id: l.id, devisId: l.devisId, generation: op.generation, modifieLe: horodatage() };
    const t = recalculer(d, op.generation, lignesDe(d.id).map((y) => (y.id === l.id ? neuve : y)));
    lignes.set(l.id, neuve);
    appliquerAuDevis(d, t, op.generation);
  }

  function supprimerLigne(proId, op) {
    if (!numeroValable(op.generationMax)) throw refus('OP016', REFUS_DEVIS.OP016_ligne);
    const l = lignes.get(op.id);
    const d = l && devis.get(l.devisId);
    if (l && estAMoi(d, proId) && l.generation < op.generationMax) {
      if (d.statut !== 'brouillon') throw refus('OP003', REFUS_VALIDATION.OP003_lignes);
      const t = recalculer(d, null, lignesDe(d.id).filter((y) => y.id !== l.id));
      lignes.delete(l.id);
      appliquerAuDevis(d, t, null);
      return;
    }
    if (l && estAMoi(d, proId)) throw refus('OP015', SUPPRESSION_DEPASSEE.ligne);
  }

  const ECRITURES = {
    'devis:inserer': insererDevis,
    'devis:modifier': modifierDevis,
    'devis:supprimer': supprimerDevis,
    'ligne:inserer': insererLigne,
    'ligne:modifier': modifierLigne,
    'ligne:supprimer': supprimerLigne,
  };

  /* ---------------------------------------------------------------- */
  /*  LA BASE DE POSTES — le miroir de la section 50 (lot P)            */
  /*                                                                    */
  /*  Elle REÇOIT ce que l'application envoie (`posteVersBase`, dans    */
  /*  `api.js` : les noms de la base, `designation`, `pro_id`…) et rend */
  /*  ce que `rowToPoste` rendrait (les noms de l'application). Les      */
  /*  deux côtés passent donc par la MÊME traduction, en démonstration  */
  /*  comme sur la vraie base.                                          */
  /* ---------------------------------------------------------------- */
  const postes = new Map();
  (donnees ? (donnees.postes || []) : fabriquerPostesDemo(maintenant())).forEach((p) => postes.set(p.id, { ...p }));
  let numeroPoste = 100;
  const posteAMoi = (p, proId) => Boolean(p) && String(p.proId) === String(proId);
  const postesDe = (proId) => [...postes.values()].filter((p) => posteAMoi(p, proId));
  /* Ce que la lecture rend : les dix colonnes de `COLONNES_POSTE`, ni
     l'entreprise ni la clé de rapprochement. */
  const posteLu = (p) => ({
    id: p.id,
    designation: p.designation,
    unite: p.unite,
    fournitureNonComprise: p.fournitureNonComprise === true,
    mainOeuvre: p.mainOeuvre === true,
    prixReferenceCentimes: p.prixReferenceCentimes,
    prixFixeLe: p.prixFixeLe,
    devisOrigineId: p.devisOrigineId,
    createdAt: p.createdAt,
    modifieLe: p.modifieLe,
  });
  /* Les colonnes que la base connaît, et leur nom dans l'application. */
  const COLONNES_ECRITES = {
    designation: 'designation',
    unite: 'unite',
    fourniture_non_comprise: 'fournitureNonComprise',
    main_oeuvre: 'mainOeuvre',
    prix_reference_centimes: 'prixReferenceCentimes',
  };
  const aLaColonne = (o, c) => Boolean(o) && Object.prototype.hasOwnProperty.call(o, c) && o[c] !== undefined;

  /* LA CASCADE `on delete set null (devis_origine_id)` d'un devis supprimé :
     elle tourne plus profond que l'écriture directe, donc `modifieLe` NE
     BOUGE PAS (section 50.4, `pg_trigger_depth()`) — un poste que personne
     n'a touché ne doit pas devenir « modifié entre-temps ». */
  function viderLeLienDOrigine(devisId) {
    postes.forEach((p) => {
      if (p.devisOrigineId === devisId) p.devisOrigineId = null;
    });
  }

  /* UNE REQUÊTE DE POSTES À LA FOIS, comme sur la vraie base où le
     plafond se compte sous un verrou (section 50.4) : la seconde attend
     que la première ait fini. C'est ce qui fait qu'un second ajout du même
     poste, parti pendant que le premier est en route, reçoit le 23505 au
     lieu de faire un doublon. */
  let tourDesPostes = Promise.resolve();
  function unALaFois(faire) {
    const tour = tourDesPostes.then(faire);
    tourDesPostes = tour.then(() => undefined, () => undefined);
    return tour;
  }
  /* LA PAUSE NOMMÉE (`PAUSE_POSTES_DEMO`, dans `api.js`) : elle s'arrête
     dès que la requête est annulée (le délai de 8 s), pour qu'une requête
     abandonnée ne fasse pas attendre la suivante. */
  function attendrePostes(ms, signal) {
    if (!(ms > 0) || (signal && signal.aborted)) return Promise.resolve();
    return new Promise((fini) => {
      let minuteur = null;
      const arreter = () => {
        clearTimeout(minuteur);
        if (signal && typeof signal.removeEventListener === 'function') signal.removeEventListener('abort', arreter);
        fini();
      };
      minuteur = setTimeout(arreter, ms);
      if (signal && typeof signal.addEventListener === 'function') signal.addEventListener('abort', arreter);
    });
  }
  function requeteDePostes({ signal = null, pauseMs: p = 0 } = {}, faire) {
    return unALaFois(async () => {
      if (signal && signal.aborted) throw annulee();
      await attendrePostes(p, signal);
      /* Une requête annulée pendant sa pause n'est jamais partie. */
      if (signal && signal.aborted) throw annulee();
      return faire();
    });
  }

  /* Le doublon, sur la clé COMPLÈTE (`cleDeLigne` : la phrase à une
     variante près, l'unité, la fourniture) — donc aussi pour une VARIANTE
     d'un poste existant, comme `idx_base_postes_rapprochement`. */
  function doublon(proId, x, sauf = null) {
    const cle = cleDeLigne(x);
    return postesDe(proId).some((q) => q.id !== sauf && cleDeLigne(q) === cle);
  }

  /** Ma base : les postes triés par l'identifiant, bornés au plafond, et
   *  leur nombre (le `count: 'exact'` de la vraie lecture). */
  function lirePostes(proId, opts) {
    return requeteDePostes(opts, () => {
      const miens = postesDe(proId).sort((a, b) => (a.id < b.id ? -1 : 1));
      return { postes: miens.slice(0, POSTES_MAX).map(posteLu), compte: miens.length };
    });
  }

  /** Un ajout, dans l'ordre de PostgreSQL : le déclencheur (la phrase
   *  rognée, les dates, le plafond OP018 sous verrou), puis la règle
   *  d'accès, puis les contraintes dans l'ordre alphabétique, puis l'index
   *  du doublon, puis la clé étrangère du lien d'origine. */
  function ajouterUnPoste(proId, ligne, opts) {
    return requeteDePostes(opts, () => {
      /* Seules les colonnes que l'artisan écrit sont lues ; les dates, la
         base les pose. La colonne GÉNÉRÉE de la clé n'est pas imitée (la
         vraie base refuserait sa valeur par 428C9) : son nom n'a rien à
         faire dans `src/` (`verifier-postes` D), et `posteVersBase` — que
         D fait tourner — ne l'envoie jamais. */
      const r = ligne || {};
      const x = nettoyerPoste(Object.fromEntries(Object.entries(COLONNES_ECRITES).map(([c, k]) => [k, aLaColonne(r, c) ? r[c] : null])));
      /* Le plafond ne se compte que pour SA propre entreprise (section
         50.4) : un étranger qui écrit au nom d'un autre n'apprend pas que
         sa base est pleine — il reçoit le refus de la règle d'accès. */
      const aMoi = String(r.pro_id) === String(proId);
      if (aMoi && postesDe(proId).length >= POSTES_MAX) throw refus('OP018', REFUS_POSTES.OP018);
      if (!aMoi) throw refusAcces(TABLE_POSTES);
      const c = validerPoste(x);
      if (!c.ok) throw refusCheck(TABLE_POSTES, c.contrainte);
      if (doublon(proId, x)) throw refusDoublon();
      const lien = r.devis_origine_id == null ? null : r.devis_origine_id;
      if (lien !== null && !estAMoi(devis.get(lien), proId)) throw refusLienOrigine();
      const n = horodatage();
      numeroPoste += 1;
      const p = {
        ...x,
        id: aLaColonne(r, 'id') ? r.id : idPoste(numeroPoste),
        proId: r.pro_id,
        devisOrigineId: lien,
        prixFixeLe: x.prixReferenceCentimes == null ? null : n,
        createdAt: n,
        modifieLe: n,
      };
      postes.set(p.id, p);
      return posteLu(p);
    });
  }

  /** Une modification SOUS CONDITION : sur la date lue (`modifieLe`). Ce qui
   *  n'est pas à moi, ce qui n'existe plus, ce qui a changé depuis : aucune
   *  ligne — `[]`, comme PostgREST. Le déclencheur fige l'identifiant,
   *  l'entreprise et la date de création, ne laisse le lien d'origine que
   *  disparaître, et pose les dates. */
  function modifierUnPoste(proId, id, patch, opts = {}) {
    return requeteDePostes(opts, () => {
      const r = patch || {};
      const p = postes.get(id);
      if (!posteAMoi(p, proId) || String(p.modifieLe) !== String(opts.modifieLe)) return [];
      const x = nettoyerPoste(Object.fromEntries(Object.entries(COLONNES_ECRITES).map(([c, k]) => [k, aLaColonne(r, c) ? r[c] : p[k]])));
      const c = validerPoste(x);
      if (!c.ok) throw refusCheck(TABLE_POSTES, c.contrainte);
      if (doublon(proId, x, p.id)) throw refusDoublon();
      const n = horodatage();
      const prixChange = x.prixReferenceCentimes !== p.prixReferenceCentimes;
      Object.assign(p, x, {
        devisOrigineId: aLaColonne(r, 'devis_origine_id') && r.devis_origine_id === null ? null : p.devisOrigineId,
        prixFixeLe: prixChange ? (x.prixReferenceCentimes == null ? null : n) : p.prixFixeLe,
        modifieLe: n,
      });
      return [posteLu(p)];
    });
  }

  /** Un retrait sous la même condition : `[{ id }]`, ou `[]`. */
  function retirerUnPoste(proId, id, opts = {}) {
    return requeteDePostes(opts, () => {
      const p = postes.get(id);
      if (!posteAMoi(p, proId) || String(p.modifieLe) !== String(opts.modifieLe)) return [];
      postes.delete(id);
      return [{ id }];
    });
  }

  /* ---------------------------------------------------------------- */
  /*  CE QUE LA BASE REND                                               */
  /* ---------------------------------------------------------------- */

  /* Un devis avec ce que la requête de `api.js` y joint : le nom du client
     (si la fiche est à moi — la règle d'accès du carnet), la date, le budget
     et le TEXTE de la demande, la date et le problème de l'urgence — le
     texte est lu par le lien, jamais recopié dans le devis (29/10/2026). */
  function avecLiens(d) {
    const client = d.clientId
      ? initialClients.find((c) => String(c.id) === String(d.clientId) && String(c.proId) === String(d.proId))
      : null;
    const dem = d.quoteRequestId ? demandeDe('devis', d.quoteRequestId) : null;
    const urg = d.sosRequestId ? demandeDe('sos', d.sosRequestId) : null;
    const date = (x) => x.createdAt || dateDeDemandeDemo(x.id, maintenant());
    return {
      ...copieListes(d),
      /* Le type et le SIRET de la fiche (2b-2), comme `LIENS_DU_DEVIS_OUVERT` :
         le type choisit la phrase de la proposition, le SIRET nourrit un avis.
         Sans valeur par défaut. */
      client: client ? { nom: client.nom, type: client.type ?? null, siret: client.siret ?? null } : null,
      demande: dem ? { createdAt: date(dem), budget: dem.budget ?? null, texte: dem.titre ?? null } : null,
      urgence: urg ? { createdAt: date(urg), texte: urg.titre ?? null } : null,
    };
  }

  function ventilationDe(devisId) {
    const t = totauxDevis(lignesDe(devisId), conditionsDe(devis.get(devisId) || {}));
    return t.ok ? t.ventilation.filter((v) => v.nbLignes > 0) : [];
  }

  return {
    /** Une écriture de la file. Rejette avec l'erreur que la base rendrait. */
    async ecrire(proId, op) {
      await pause();
      if (op && op.signal && op.signal.aborted) throw annulee();
      const f = ECRITURES[`${op && op.quoi}:${op && op.action}`];
      if (!f) throw new Error(`Écriture de devis inconnue : ${op && op.quoi} / ${op && op.action}.`);
      f(proId, op);
      return true;
    },

    /** Le devis ou la ligne, tels qu'en base (numéro compris), ou `null`. */
    async relireUn(proId, { quoi, id }) {
      if (quoi === 'devis') {
        const d = devis.get(id);
        return estAMoi(d, proId) ? copie(d) : null;
      }
      const l = lignes.get(id);
      return l && estAMoi(devis.get(l.devisId), proId) ? copie(l) : null;
    },

    /** Les totaux et la ventilation (les taux qui ont des lignes), ou `null`. */
    async relireTotaux(proId, devisId) {
      const d = devis.get(devisId);
      if (!estAMoi(d, proId)) return null;
      return {
        ht: d.totalHtCentimes, tva: d.totalTvaCentimes, ttc: d.totalTtcCentimes,
        reduction: d.remiseHtCentimes, brut: d.totalHtCentimes + d.remiseHtCentimes,
        acompte: d.acompteTtcCentimes, ttcOptions: d.totalTtcOptionsCentimes,
        /* La demande que la base a vue, comme `totauxDepuisBase` (relecture
           ÉCRAN-1 du lot 2a) : la carte ne juge « ramenée » que contre elle. */
        demande: demandeDuDevis(d),
        ventilation: ventilationDe(d.id), generation: d.generation, modifieLe: d.modifieLe,
      };
    },

    /** « Mes devis » : les 201 plus récents (201 : pour savoir s'il y en a plus de 200). */
    async liste(proId) {
      return trierDevis([...devis.values()].filter((d) => estAMoi(d, proId))).slice(0, PLAFOND_LISTE + 1).map(avecLiens);
    },

    /** Un devis, ses lignes (rangées par `ordre`, puis `id`) et sa ventilation. */
    async un(proId, id) {
      const d = devis.get(id);
      if (!estAMoi(d, proId)) return null;
      return { devis: avecLiens(d), lignes: trierLignes(lignesDe(id).map(copie)), ventilation: ventilationDe(id) };
    },

    /** Les devis d'une fiche du carnet : 21 au plus, pour dire « et d'autres ». */
    async duClient(proId, clientId) {
      return trierDevis([...devis.values()].filter((d) => estAMoi(d, proId) && String(d.clientId) === String(clientId)))
        .slice(0, 21).map(avecLiens);
    },

    /** Les devis déjà faits depuis une demande (« Reprendre », « Ouvrir ») :
     *  leur statut, leur numéro et leur date de validation (2c-3b-4a, DR-4) —
     *  vingt au plus, le plafond de la base par demande (OP017) : le compte
     *  est exact. */
    async deLaDemande(proId, genre, id) {
      const col = genre === 'sos' ? 'sosRequestId' : 'quoteRequestId';
      return trierDevis([...devis.values()].filter((d) => estAMoi(d, proId) && d[col] === id))
        .slice(0, DEVIS_PAR_DEMANDE_MAX).map((d) => ({
          id: d.id, objet: d.objet, modifieLe: d.modifieLe, statut: d.statut, numero: d.numero ?? null, remisLe: d.remisLe ?? null,
        }));
    },

    /** Les LIENS des devis de « Mes devis » (2c-3b-4a, étape B) : la seconde
     *  lecture de la vraie base (`LIENS_DE_LA_LISTE`), qui joint le client, la
     *  demande et l'urgence que `mes_devis_en_liste` ne rend pas. Aux noms de
     *  la base pour la ligne (`id`), aux noms de l'application pour les liens,
     *  comme `avecLiens`. Un identifiant qui n'est pas le mien ne rend rien. */
    async liensDe(proId, ids) {
      const voulus = new Set((Array.isArray(ids) ? ids : []).map(String));
      return [...devis.values()].filter((d) => estAMoi(d, proId) && voulus.has(String(d.id)))
        .map((d) => {
          const l = avecLiens(d);
          return { id: d.id, client: l.client, demande: l.demande, urgence: l.urgence };
        });
    },

    /* LA VALIDATION (2c-3b-4a) — les jumeaux de `valider_devis`,
       `ranger_le_document` et `mes_devis_en_liste`, et la suppression d'un
       devis validé par le chemin de l'application (le document, puis le
       devis). */
    valider,
    ranger,

    /** « Mes devis » EN CASES, comme `mes_devis_en_liste` (57.6, 2c-5a) :
     *  `[{ devis, etat }]`. Chaque devis aux noms de l'application, plus
     *  deux clés aux noms de la base : `rangement` (l'objet de
     *  `rangementDe`) et `totaux` (les SEPT cases, comptées AVANT la coupe —
     *  le même objet dans chaque ligne). Les cases dans l'ordre de la base
     *  (`CASES_DE_LA_LISTE`), 28 au plus par case, l'ordre DANS une case
     *  d'`ordreDansLaCase` ; `limite` ramenée entre 1 et 201 (vide : 201).
     *  `etat` garde ses trois valeurs (`brouillon`, `a_ranger`, `valide`).
     *  `jour` : celui qu'un contrôle impose ; sinon celui de l'horloge. */
    async enListe(proId, limite = PLAFOND_LISTE + 1, { jour = null } = {}) {
      const borne = Math.min(Math.max(Number.isFinite(limite) ? Math.trunc(limite) : PLAFOND_LISTE + 1, 1), PLAFOND_LISTE + 1);
      const j = jourDeLaBase(jour);
      const tous = [...devis.values()].filter((d) => estAMoi(d, proId)).map((d) => {
        const rangement = rangementDuDevisDe(d, j);
        return { d, rangement, etat: etatDe(d) };
      });
      const totaux = Object.fromEntries(CASES_DE_LA_LISTE.map((c) => [c, tous.filter((x) => x.rangement.zone === c).length]));
      return CASES_DE_LA_LISTE
        .flatMap((c) => tous.filter((x) => x.rangement.zone === c).sort(ordreDansLaCase(c)).slice(0, CARTES_PAR_CASE))
        .slice(0, borne)
        .map((x) => ({ devis: { ...copie(x.d), rangement: x.rangement, totaux: { ...totaux } }, etat: x.etat }));
    },

    /* LA RÉPONSE NOTÉE (2c-5a) — les jumeaux de l'écriture dans
       `devis_suites` et de `rangement_du_devis`. */
    noterReponse,
    changerReponse,
    retirerReponse,
    rangementDuDevis,

    /* LA NOUVELLE VERSION (2c-5b) — le jumeau de `refaire_devis`. */
    refaire,

    /** Un devis validé et son bloc figé (aux noms de `devis_figes`), ou `null`. */
    async unValide(proId, devisId) {
      const d = devis.get(devisId);
      const b = d && blocs.get(d.id);
      if (!estAMoi(d, proId) || d.statut === 'brouillon' || !b) return null;
      return { devis: avecLiens(d), bloc: JSON.parse(JSON.stringify(b)) };
    },

    /** Supprimer un devis validé (décision Q2) : le document au chemin
     *  CALCULÉ d'abord (absent : pas un échec), puis le devis entier, par le
     *  MÊME chemin que `devis:supprimer` (OP016, OP015, la cascade). Le
     *  compteur reste. `depuisLeDevis` : l'étape du devis SEULE — après une
     *  issue inconnue au document, relu absent (la relecture CODE-4). */
    async supprimerValide(proId, devisId, { generationMax, depuisLeDevis = false } = {}) {
      await pause();
      const d = devis.get(devisId);
      /* `documentRetire` (2c-3b-4b, M-11) : VRAI seulement quand un objet
         était au chemin du document et que ce retrait l'a emporté — comme
         la liste que le stockage rend (vide pour un chemin absent). Il
         voyage avec l'échec de l'étape du devis. */
      let documentRetire = false;
      if (!depuisLeDevis) {
        if (echecSuppression === 'document') throw echecReseau('document');
        if (estAMoi(d, proId)) documentRetire = objets.delete(cheminDuDocument(d.proId, d.id));
      }
      if (echecSuppression === 'devis') throw echecReseau('devis', { documentRetire });
      try {
        supprimerDevis(proId, { id: devisId, generationMax });
      } catch (e) {
        if (e && typeof e === 'object') e.documentRetire = documentRetire;
        throw e;
      }
      return true;
    },

    /** Le document de CE devis est-il encore dans l'espace `devis` ? La
     *  relecture d'une suppression dont l'issue est inconnue (relecture
     *  CODE-4) — le jumeau de l'adresse signée d'`api.js`. Seulement pour MON
     *  devis : celui d'un autre n'a pas de document visible. */
    async aLeDocument(proId, devisId) {
      const d = devis.get(devisId);
      if (d && !estAMoi(d, proId)) return false;
      return objets.has(cheminDuDocument(String(proId), String(devisId)));
    },

    /** L'objet rangé au chemin du document de CE devis (2c-3b-4b, plan v2
     *  §C.1) — `{ octets, etag }`, ce que la liste du stockage rendrait
     *  (`metadata.size`, `metadata.eTag`), ou `null`. Seulement pour MON
     *  devis : celui d'un autre n'a pas de document visible. */
    async leDocument(proId, devisId) {
      const d = devis.get(devisId);
      if (d && !estAMoi(d, proId)) return null;
      const o = objets.get(cheminDuDocument(String(proId), String(devisId)));
      return o ? { octets: o.octets, etag: o.etag } : null;
    },

    /** LA PROJECTION DU BLOC FIGÉ que « Mes devis » lit pour la carte d'un
     *  devis validé (2c-3b-4b, plan v2 §C.1, décision 4) — comme
     *  `devis_figes?select=devis_id,client_nom:instantane->client->>nom,
     *  regime:instantane->emetteur->>regime_tva` : le nom du client et le
     *  régime de TVA FIGÉS, aux noms de la base, pour MES devis seulement.
     *  La flèche `->>` rend un texte, ou `null`. */
    async projectionsDe(proId, ids) {
      const voulus = new Set((Array.isArray(ids) ? ids : []).map(String));
      const texte = (x) => (x === null || x === undefined ? null : (typeof x === 'object' ? JSON.stringify(x) : String(x)));
      return [...blocs.values()].filter((b) => voulus.has(String(b.devis_id)) && estAMoi(devis.get(b.devis_id), proId))
        .map((b) => {
          const inst = b.instantane && typeof b.instantane === 'object' ? b.instantane : {};
          const cl = inst.client && typeof inst.client === 'object' ? inst.client : null;
          const em = inst.emetteur && typeof inst.emetteur === 'object' ? inst.emetteur : null;
          return { devis_id: b.devis_id, client_nom: cl ? texte(cl.nom) : null, regime: em ? texte(em.regime_tva) : null };
        });
    },

    /** Le crochet de démonstration de la VALIDATION (2c-3b-4b, plan v2 §C.1)
     *  : une clé de `REFUS_DE_VALIDATION_POSABLES` (`'OP029'`, `'OP031'`,
     *  `'coupure'`…) — levée à chaque validation suivante —, ou `null`
     *  (plus de refus). Une clé inconnue vaut `null`. */
    poserRefusDeValidation(code) {
      refusDeValidation = Object.prototype.hasOwnProperty.call(REFUS_DE_VALIDATION_POSABLES, code) ? code : null;
    },

    /** UN DEVIS VALIDÉ DANS LE PASSÉ, posé comme l'éditeur SQL le poserait
     *  (2c-5a) — le jumeau du décor de la parité (`poser_passe`,
     *  `generer-cas-validation.mjs`, sous `session_replication_role =
     *  replica`) : le devis naît « remis » à `remisLe`, sans ligne (sauf
     *  celles que `lignes` donne), avec son
     *  numéro (`rang`, hors du compteur, qui n'avance pas), son bloc figé et
     *  son document rangé, présent au chemin calculé. Seule une validation
     *  dans le passé fait voir « Sans suite » et un accord tardif : la
     *  validation, elle, ne date jamais que d'aujourd'hui. Jamais appelé par
     *  un écran. 2c-5b : `valeurs` (des colonnes de `CHAMPS_DEVIS`, écrites
     *  telles quelles), `lignes` (chacune avec son `id`) et `remplace`
     *  (l'ancien dont il est la nouvelle version : le numéro et le jour sont
     *  COPIÉS de lui, comme par la base). */
    figerUnDevisPasse(proId, {
      id, objet = 'Devis passé', validiteJours = null, remisLe, rang, document, valeurs = {}, lignes: siennes = [], remplace = null,
    } = {}) {
      const annee = Number(String(jourAParis(remisLe)).slice(0, 4));
      const a = remplace != null ? devis.get(remplace) : null;
      const d = {
        ...videDevis(), source: 'manuelle', ...copieListes(choisirChamps(valeurs, CHAMPS_DEVIS)), id, proId, objet, validiteJours, statut: 'remis',
        annee, rang, numero: numeroDuDevis(annee, rang), remisLe, generation: 1, createdAt: remisLe, modifieLe: remisLe,
        ...(a ? { remplaceId: a.id, remplaceNumero: a.numero, remplaceJour: jourAParis(a.remisLe) } : {}),
      };
      const posees = siennes.map((l) => ({
        ...videLigne(), offert: false, mainOeuvre: false, fournitureNonComprise: false, urgence: false, ...choisirChamps(l, CHAMPS_LIGNE),
        id: l.id, devisId: id, generation: 1, modifieLe: remisLe,
      }));
      posees.forEach((l) => lignes.set(l.id, l));
      poserTotaux(d, totauxDevis(posees, conditionsDe(d)));
      devis.set(id, d);
      const chemin = cheminDuDocument(proId, id);
      blocs.set(id, {
        devis_id: id, pro_id: proId, instantane: {}, empreinte: `passe:${id}`, statut_document: 'essai',
        composition: VERSIONS_DU_RENDU.composition, gabarit: VERSIONS_DU_RENDU.gabarit,
        document_chemin: chemin, document_octets: document.octets, document_etag: document.etag, document_range_le: remisLe,
      });
      objets.set(chemin, { ...document });
    },

    /** Le crochet de démonstration : `'document'`, `'devis'` ou `null`. */
    poserEchecSuppression(etape) {
      echecSuppression = etape === 'document' || etape === 'devis' ? etape : null;
    },

    /** Ce que storage-api range d'un envoi dans l'espace `devis` (le rejeu,
     *  les graines) — jamais appelé par un écran en 2c-3b-4a. */
    poserObjet(proId, chemin, { octets, etag, mimetype = 'application/pdf' } = {}) {
      objets.set(String(chemin), { octets, etag, mimetype });
    },
    retirerObjet(chemin) {
      objets.delete(String(chemin));
    },

    /* La base de postes (lot P) — voir plus haut. Chaque fonction prend
       l'artisan en premier, puis `{ signal, pauseMs }` en dernier : la
       pause NOMMÉE de `api.js`, et l'annulation de son délai. Leurs noms ne
       sont PAS ceux de `api.js` (`ajouterPoste`…) : ce sont les gestes de
       la BASE, et `verifier-postes` (D) cherche le nom `ajouterPoste` pour
       savoir qui, dans les écrans, range un poste. */
    lirePostes,
    ajouterUnPoste,
    modifierUnPoste,
    retirerUnPoste,

    /** La mémoire : les postes et options de MES devis, avec leur devis
     *  d'origine, la plus récente d'abord — 500 au plus. */
    async memoire(proId) {
      return [...lignes.values()]
        .filter((l) => TYPES_CHIFFRES.includes(l.type) && estAMoi(devis.get(l.devisId), proId))
        .sort(plusRecentDAbord)
        .slice(0, MEMOIRE_MAX)
        .map((l) => {
          const d = devis.get(l.devisId);
          return {
            ...l,
            devis: {
              id: d.id, objet: d.objet, source: d.source, modifieLe: d.modifieLe,
              creeLe: d.createdAt ?? null, remplaceId: d.remplaceId ?? null, remplaceJour: d.remplaceJour ?? null,
            },
          };
        });
    },
  };
}
