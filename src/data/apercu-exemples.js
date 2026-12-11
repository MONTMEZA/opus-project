/**
 * LES EXEMPLES DE L'APERÇU — six devis INVENTÉS, pour essayer l'aperçu sur
 * l'iPhone sans toucher un vrai devis (étape 2c-1, cahier §6.4, §7 ; deux de
 * plus à l'étape 2c-2, cahier §7 ; le sixième, avec un logo, à l'étape M2,
 * cahier M2 §5.5) — et un SEPTIÈME, la page d'un devis VALIDÉ (2c-3b-2,
 * cahier 2c-3b §4.8 : `exempleDevisValide`, tout en bas).
 *
 * DANS OPUS DEV SEULEMENT (`__DEV__ && STATUT === 'essai'`, décidé par
 * l'écran « Mes devis ») : une version publiée ne les montre jamais.
 *
 * CE FICHIER N'EST JAMAIS IMPORTÉ EN HAUT D'UN FICHIER (T17) : Metro n'a pas
 * `inlineRequires`, un `import` du haut s'exécuterait au démarrage d'Opus. Il
 * est `require`d au geste, par l'écran des exemples. Et il n'exporte que des
 * FONCTIONS : rien n'est fabriqué à son chargement.
 *
 * LES SIX, nommés comme à l'écran et dans le protocole de l'essai :
 *   - « Exemple : 1 ligne » — le devis « Terrasse en bois » de la
 *     démonstration : un poste, un devis payant de 30,00 €, sans validité ni
 *     nature d'acompte (deux marqueurs « [à compléter : …] ») ; Mme Martin
 *     commande à titre privé : la fin d'un devis à un particulier, le
 *     formulaire de rétractation seul sur sa page ;
 *   - « Exemple : 5 postes (9 lignes) » — le devis « Rénovation salle de
 *     bains » : une zone, une pièce, cinq postes à 10 % et 20 %, une réserve,
 *     une option, la retenue de garantie ; la réponse « à quel titre » vide
 *     (les blocs de droit « par prudence ») ;
 *   - « Exemple : 60 lignes » — ENGENDRÉ ici sans hasard : 4 zones, 8 pièces,
 *     44 postes, 2 réserves, 2 options ; les sept unités (dont 8 au mètre
 *     linéaire, 3 m³, 3 jours), les trois taux, une désignation d'environ
 *     300 caractères, un « Offert », trois « fourniture non comprise », une
 *     « réparation urgente » (donc un devis MIXTE) ; une réduction de 5 %,
 *     des arrhes de 30 % demandées « à la signature » (ce que la règle du
 *     rang 10 ne permet pas ici : son marqueur), une retenue de 5 %,
 *     30 jours, un devis gratuit ; un client « Łukasz Ağaoğlu » et une pièce
 *     « Łazienka » (le latin étendu d'Inter, jamais Oswald). Depuis 2c-2 :
 *     les déchets restent sur le chantier (« Aucun dépôt »), et quatre
 *     travaux d'énergie — deux signes de qualité (l'un pour deux travaux, sa
 *     phrase regroupée), un travail pour lequel l'entreprise ne détient pas
 *     de label, et un sous-traitant labellisé pour un seul des quatre ;
 *   - « Exemple : tout urgent » (2c-2) — deux réparations urgentes, à titre
 *     privé : la phrase de l'urgence, le formulaire, AUCUN avis de
 *     rétractation ni demande de commencer, ni les sept jours ; et un
 *     acompte « à la signature », que la règle du rang 10 permet ici ;
 *   - « Exemple : bâtiment neuf » (2c-2) — « Oui » au bâtiment neuf et
 *     « Oui » à la question TVA, une ligne à 10 % : son marqueur
 *     (`devis_taux_reduit_neuf`), aucune certification du taux réduit, aucun
 *     bloc de rétractation (réponse Q2 du propriétaire, le 29/11 : aucune
 *     place non plus) ; les pièces remplacées restent ;
 *   - « Exemple : avec un logo » (M2) — les données de « 5 postes », et le
 *     LOGO DE DÉMONSTRATION (`LOGO_DEMO`, plus bas) : un toit, trois barres,
 *     quatre traits, aucune lettre ni aucun nom. La fiche n'a pas de
 *     présentation enregistrée : il s'ouvre en « Épuré », et s'essaie dans
 *     les deux autres. Les cinq autres passent `logo: null` : leurs pages, et
 *     les codes vus sur l'iPhone, ne changent pas (E5 ne bouge pas : le
 *     sixième fabrique ses données à part, sur des COPIES).
 *
 * L'ÉMETTEUR, L'IDENTITÉ ET LE CLIENT SONT CEUX DE LA DÉMONSTRATION
 * (« Maçonnerie Ferlane », un SIREN fictif ; Mme Martin), avec leurs cinq
 * manques voulus, qui se voient en « [à compléter : …] ». L'identité porte
 * `source: 'exemple'` et l'instantané le mode `exemple` : la ligne de source
 * devient « Identité inventée pour l’exemple », et « Exemple — données
 * inventées » est dans le tampon de CHAQUE page (D19, C-M10).
 *
 * LA DÉMONSTRATION N'EST PAS CHANGÉE (2c-2, cahier §7, EC3) : ce qui n'y est
 * pas — un second signe de qualité, le label du sous-traitant — est FABRIQUÉ
 * ici, pour le seul « 60 lignes », sur des COPIES. Aucun nom nouveau
 * d'entreprise ni d'organisme : l'organisme « Qualifications de
 * démonstration » et le sous-traitant « Isolations de démonstration » sont
 * ceux de `emetteur-demo.js`, cherchés absents du répertoire Sirene le
 * 24/11/2026 ; « Label de démonstration — isolation des combles et des
 * planchers » est l'intitulé d'un label, pas une entreprise. Les fins de
 * validité de ces copies sont des jours de PARIS (`jourAParis`) : la page,
 * donc son empreinte, ne dépend pas du fuseau de la machine qui la compose.
 *
 * LES TOTAUX viennent du calcul du téléphone (`totauxDevis`, le miroir dont la
 * parité avec la base est prouvée par `cas-devis.json`) : un exemple prouve la
 * MISE EN PAGE, pas un calcul.
 *
 * `node` le fait tourner (`verifier-apercu`, H.4 ; `verifier-demo` relit ses
 * mots) : il n'importe que des fichiers purs.
 */
import {
  creerBaseDevisDemo, DEVIS_DEMO_IDS, PRO_DEMO_DEVIS,
} from './devis-demo.js';
import {
  fabriquerEmetteurDemo, LIEU_DEPOT_DEMO_ID, LABEL_DEMO_ID, SOUS_TRAITANT_DEMO_ID, PRO_DEMO_EMETTEUR,
} from './emetteur-demo.js';
import { IDENTITE_DEMO_DU_PRO } from './siret-demo.js';
import { initialClients } from './demo.js';
import { totauxDevis, totalLigne, avecLesTotauxDeLigne } from '../lib/devis.js';
import { jourAParis } from '../lib/formats.js';
import { faitsDuDevis, VERSIONS_DU_RENDU } from '../lib/instantane-devis.js';

const JOUR = 24 * 3600 * 1000;

/* Un instant de l'appelant : une `Date` ou des millisecondes. */
const enDate = (m) => (m instanceof Date ? m : new Date(Number(m)));

/* Le refus d'un exemple qui ne se fabrique pas (des lignes qu'un contrôle
   de la base refuserait) : la phrase de la séance, jamais une page fausse. */
const PAS_FABRIQUE = Object.freeze({ ok: false, phrase: '[lecture du devis] L’exemple n’a pas pu être fabriqué.', bouton: 'reessayer' });

/* « Mon entreprise » et l'identité de la démonstration, au moment voulu.
   `listes` : les trois listes à donner À LA PLACE de celles de la
   démonstration (le « 60 lignes » seul s'en sert) — jamais la démonstration
   elle-même n'est changée. */
function entrepriseEtFiche(maintenant, listes = null) {
  const m = enDate(maintenant);
  const fiche = fabriquerEmetteurDemo(m);
  const a = listes ? listes(fiche, m) : fiche;
  return {
    entreprise: { ...IDENTITE_DEMO_DU_PRO, verifie_le: new Date(m.getTime() - 20 * JOUR).toISOString(), source: 'exemple' },
    emetteur: fiche.emetteur,
    assurances: fiche.assurances,
    tarifs: fiche.tarifs,
    preuveTva: null,
    /* 2c-2 (cahier §3.16) : les trois listes de « Mon entreprise » (un lieu,
       un signe, un sous-traitant dans la démonstration), ENTIÈRES —
       l'instantané ne garde que celles que l'exemple choisit. */
    lieux: a.lieux,
    labels: a.labels,
    sousTraitants: a.sousTraitants,
  };
}

/* Les données que la séance compose : un exemple n'a pas de liste « Pour le
   remettre » (`motifs: null`), et l'écran tait alors le compte des points.
   `logo: null` (M2, cahier §3.4) : la clé est OBLIGATOIRE pour
   `composerLApercu`, et ces cinq exemples n'ont pas de logo (leur fiche n'a
   pas de `logo_chemin`) — leurs pages, et les codes vus sur l'iPhone, ne
   changent pas. */
const donnees = (devisLu, client, maintenant, listes = null) => ({
  ok: true,
  donnees: {
    devisLu, ...entrepriseEtFiche(maintenant, listes), client, statut: 'essai', mode: 'exemple', motifs: null, logo: null,
  },
});

/* Un devis de la démonstration, relu comme `api.unDevis` le relit. */
async function devisDeLaDemonstration(id, maintenant) {
  const m = enDate(maintenant);
  const base = creerBaseDevisDemo({ maintenant: () => m });
  const lu = await base.un(PRO_DEMO_DEVIS, id);
  if (!lu) return PAS_FABRIQUE;
  const fiche = initialClients.find((c) => String(c.id) === String(lu.devis.clientId)) || null;
  return donnees({ ...lu, lignes: avecLesTotauxDeLigne(lu.lignes) }, fiche ? { ...fiche } : null, m);
}

/* LES COLONNES D'UN DEVIS FABRIQUÉ, toutes écrites — `null` quand rien n'est
   dit, jamais une clé absente (la règle de `devis-demo.js`) : un exemple ne
   doit pas montrer une page qu'un devis lu de la base ne montrerait pas. */
const DEVIS_VIDE = Object.freeze({
  quoteRequestId: null, sosRequestId: null, source: 'manuelle', statut: 'brouillon',
  remiseCentiemes: null, remiseCentimes: null, acompteCentiemes: null, acompteCentimes: null, acompteNature: null,
  acompteALaSignature: null, retenueGarantieCentiemes: null, validiteJours: null, coutDevisCentimes: null,
  pourQui: null, pourQuiClient: null, engageDecennale: null,
  chantierNeufConso: null, chantierNeufConsoLe: null, chantierNeufTva: null,
  dechetsConcerne: null, dechetsQuantiteMilliemes: null, dechetsUnite: null, dechetsFlux: null, dechetsSurPlace: null,
  dechetsLieux: null, dechetsSansDepot: null, dechetsCoutCentimes: null,
  energieTravaux: null, energieSansLabel: null, energieSousTraitance: null, energieSousTraitants: null,
});

/* UN DEVIS FABRIQUÉ ICI, relu comme `api.unDevis` le relit : ses lignes
   avec leur total, ses totaux par le miroir du téléphone, sa ventilation. */
function devisFabrique(m, { id, client, lignes, champs, listes = null }) {
  const avecTotaux = lignes.map((l) => (l.type === 'poste' || l.type === 'option' ? { ...l, totalCentimes: totalLigne(l) } : l));
  const sansTotaux = { ...DEVIS_VIDE, ...champs };
  const t = totauxDevis(avecTotaux, sansTotaux);
  if (!t.ok) return PAS_FABRIQUE;
  const devis = {
    ...sansTotaux, id, proId: PRO_DEMO_DEVIS, clientId: client.id,
    totalHtCentimes: t.ht, totalTvaCentimes: t.tva, totalTtcCentimes: t.ttc, remiseHtCentimes: t.reduction.effectif,
    acompteTtcCentimes: t.acompte.effectif, totalTtcOptionsCentimes: t.ttcOptions,
    createdAt: new Date(m.getTime() - 2 * JOUR).toISOString(), modifieLe: new Date(m.getTime() - JOUR).toISOString(),
  };
  return donnees({ devis, lignes: avecTotaux, ventilation: t.ventilation.filter((v) => v.nbLignes > 0) }, client, m, listes);
}

/* Une ligne fabriquée, toutes colonnes dites (ce que la base rangerait). */
const ligneFabriquee = (id, devisId, rang, o) => ({
  id, devisId, ordre: rang * 1000, type: 'poste', designation: 'Poste', quantiteMilliemes: 1000,
  unite: 'forfait', prixUnitaireCentimes: 10000, tauxTvaCentiemes: 2000, totalCentimes: null, offert: false, mainOeuvre: false,
  fournitureNonComprise: false, surfaceSolMilliemes: null, surfaceMursMilliemes: null, urgence: false, ...o,
});

/* La cliente de la démonstration (à titre privé), et le lieu des travaux :
   SON adresse — une réparation urgente se fait chez elle. */
const madameMartin = () => {
  const c = initialClients.find((x) => x.id === 'cl-martin');
  return c ? { ...c } : null;
};
const lieuChez = (client) => ({ lieuAdresse: client.adresse, lieuCodePostal: client.codePostal, lieuVille: client.ville });

/** « Exemple : 1 ligne ». */
export function exempleUneLigne(maintenant) {
  return devisDeLaDemonstration(DEVIS_DEMO_IDS.terrasse, maintenant);
}

/** « Exemple : 5 postes (9 lignes) ». */
export function exempleCinqPostes(maintenant) {
  return devisDeLaDemonstration(DEVIS_DEMO_IDS.renovation, maintenant);
}

/* LE LOGO DE DÉMONSTRATION (M2, cahier §5.5) : un PNG à palette, 480 × 180,
   un toit, trois barres, quatre traits — aucune lettre, aucun nom, aucune
   police, deux couleurs hors de la palette d'Opus. Un LITTÉRAL FIGÉ, écrit
   UNE fois par `scripts/generer-logo-demo.mjs` : refabriqué au passage par
   le `deflate` de la machine, ses octets pourraient changer avec la version
   de `node`, et la page de l'exemple avec eux (PT-14). `verifier-apercu`
   (H.4) DÉCODE ce littéral et compare ses PIXELS au dessin du script. Il ne
   vit QUE dans ce fichier, qui ne part jamais dans la version publiée
   (`lire-exports` en prend une tranche du milieu comme marque). */
/* <logo-demo> écrit par scripts/generer-logo-demo.mjs : ne pas modifier à la main. */
export const LOGO_DEMO = 'iVBORw0KGgoAAAANSUhEUgAAAeAAAAC0CAMAAAB7Yg/yAAAACVBMVEX///8ua088PDwfj9qgAAAAA3RSTlMA//9EUNYhAAACNUlEQVR42u3aUXKDMAxFUcj+F50ldFJkS36c+5tOxfhMTcC9LkmSJEmSJEmSJEmSJEmSJEmSJEmSJOmn7tsaZPsSTvclnO5LON2XcLov4XRfwum+hAHraN9Nwvdra/fdcwmAr8Y/JMApwH0XAbh3nwScANx5GYC7d0nApwP3XghgwIAXrzDgk4G7LwXwhB0S8KnA/RcDeMb+CPhE4AmXA3jK7gj4NODZx1sCrOK90Zpl+xJO9yWc7ks43ZdwgO+fH+twX8LpvoRzgX/5GZ3rSzjdl3C6L+F0313Cn6SO8t0kDHjvA9KDHwf8Oct3jzDgPt8twoCbbsC7bsOAO303CANu9V0vDLjXd7kw4Gbf1cKAu30XCwPueUDa9rAEuN13rTDgft+lwoCbb8Crb8OAJ/guFAY8wtf5f8IJP+E3+xJO9yWc7kv4JN97xC/UKF/C2Ru0TTrfl3C6L+F0X8LpvoTTfQmn+xJO9y2d4ARw4tuIwhGAR26ggLN9C6cAHvoFqGoO4KlfcIsmAR77AFMzC/DcB9SSaYAHv4ComAd48gumgomAJ73gWDAS8Og3xICzfQumAh5+wvN0LuDpJ3gPJwMe7vt0NuDpvs7/81eYcPr6Ek5fXcKSJEmSJEmSjs7/sgMG/N+lrPoUMGDAgAEDBgwYMGDAgAEDBgwYMGDAgAEDBgwYMGCHqoAFWIAFWIABAwYMGLAAC7AACzBgwIABAwYMWIAFWIAFGDBgSZIkSZIkSZJe0xe6+WspOtGPfQAAAABJRU5ErkJggg==';
/* </logo-demo> */

/* Le chemin de ce logo, de la forme que la base exige
   (`<uid>/logo-<13 chiffres>.png`) : un instant inventé, fixe — la page de
   l'exemple ne doit pas dépendre de l'heure. Il n'est jamais lu : l'exemple
   passe ses OCTETS, comme la saisie passe ceux qu'elle a lus. */
const CHEMIN_DU_LOGO_DEMO = `${PRO_DEMO_EMETTEUR}/logo-1764547200000.png`;

/** « Exemple : avec un logo » (M2) — « 5 postes », sur des COPIES de sa
 *  fiche, avec le logo de démonstration. */
export async function exempleAvecUnLogo(maintenant) {
  const lu = await devisDeLaDemonstration(DEVIS_DEMO_IDS.renovation, maintenant);
  if (!lu || !lu.ok || !lu.donnees.emetteur) return PAS_FABRIQUE;
  return {
    ok: true,
    donnees: {
      ...lu.donnees,
      emetteur: { ...lu.donnees.emetteur, logo_chemin: CHEMIN_DU_LOGO_DEMO },
      logo: { chemin: CHEMIN_DU_LOGO_DEMO, base64: LOGO_DEMO },
    },
  };
}

/* LES SOIXANTE LIGNES — sans hasard. Les désignations sont génériques et
   inventées. */
const TRAVAUX = Object.freeze(['Dépose et évacuation', 'Ragréage du sol', 'Pose de plaques de plâtre', 'Enduit et ponçage',
  'Peinture deux couches', 'Pose de plinthes', 'Câblage et prises', 'Raccordement des évacuations', 'Pose de carrelage',
  'Joints et finitions', 'Isolation', 'Pose de menuiseries']);
const ZONES = Object.freeze([
  ['Rez-de-chaussée', ['Séjour', 'Cuisine']],
  ['Étage', ['Chambre', 'Łazienka']],
  ['Combles', ['Bureau', 'Rangement']],
  ['Extérieur', ['Terrasse', 'Garage']],
]);
const TAUX = Object.freeze([2000, 1000, 550]);
/* L'unité du poste n (1 à 44) : 8 au mètre linéaire, 3 au m³, 3 au jour, le
   reste en m², unités, heures et forfaits, à tour de rôle. */
const AU_METRE = Object.freeze([2, 8, 13, 17, 22, 29, 35, 41]);
const AU_M3 = Object.freeze([4, 20, 38]);
const AU_JOUR = Object.freeze([10, 27, 43]);
const AUTRES = Object.freeze(['m2', 'u', 'h', 'forfait']);
function uniteDu(n) {
  if (AU_METRE.includes(n)) return 'm';
  if (AU_M3.includes(n)) return 'm3';
  if (AU_JOUR.includes(n)) return 'jour';
  return AUTRES[n % AUTRES.length];
}
const LONGUE = 'Reprise complète du support avant pose : décollement des anciens revêtements, rebouchage des fissures au mortier de '
  + 'réparation, application d’un primaire d’accrochage, ragréage autolissant sur l’ensemble de la surface, contrôle de la '
  + 'planéité à la règle de deux mètres, et nettoyage soigné du chantier en fin de journée';

const ID_DEVIS_60 = 'de000060-0000-4000-8000-000000000060';
const ID_CLIENT_60 = 'cl-exemple-60';
const idLigne60 = (k) => `de0060a0-0000-4000-8000-${String(k).padStart(12, '0')}`;

/* LE SECOND SIGNE DE QUALITÉ DU « 60 LIGNES » (2c-2, cahier §7) — un
   identifiant de la forme d'un UUID, distinct de `LABEL_DEMO_ID`. */
const ID_LABEL_60 = '00000000-0000-4000-8000-0000000a1be2';
/* Les quatre travaux d'énergie du « 60 lignes », dans l'ordre du catalogue :
   les murs par l'extérieur (le signe de la démonstration), les combles et
   les planchers (le second signe, une phrase pour les deux), les fenêtres
   (l'entreprise ne détient pas de label : déclaré sur ce devis). */
const TRAVAUX_ENERGIE_60 = Object.freeze(['fenetres', 'isolation_exterieur', 'isolation_combles', 'isolation_plancher']);

/* LES LISTES DE « MON ENTREPRISE » DU « 60 LIGNES » : des COPIES de celles
   de la démonstration (le lieu tel quel), un second signe, et le
   sous-traitant de la démonstration labellisé pour les combles SEULEMENT.
   Les fins de validité sont des jours de Paris. */
function listesDuSoixante(fiche, m) {
  const t = m.getTime();
  const fin = (jours) => jourAParis(t + jours * JOUR);
  const [signe] = fiche.labels.filter((l) => l.id === LABEL_DEMO_ID);
  const [sous] = fiche.sousTraitants.filter((s) => s.id === SOUS_TRAITANT_DEMO_ID);
  return {
    lieux: fiche.lieux.map((l) => ({ ...l })),
    labels: [
      { ...signe, categories: [...signe.categories], valide_jusquau: fin(45) },
      {
        id: ID_LABEL_60,
        pro_id: PRO_DEMO_EMETTEUR,
        organisme: signe.organisme,
        intitule: 'Label de démonstration — isolation des combles et des planchers',
        reference: 'EXEMPLE-0001',
        categories: ['isolation_combles', 'isolation_plancher'],
        valide_jusquau: fin(300),
        justificatif_chemin: `${PRO_DEMO_EMETTEUR}/certificat-signe-qualite-exemple.pdf`,
        created_at: new Date(t - 10 * JOUR).toISOString(),
      },
    ],
    sousTraitants: [{
      ...sous,
      label_detient: true,
      label_categories: ['isolation_combles'],
      label_valide_jusquau: fin(200),
      label_justificatif_chemin: `${PRO_DEMO_EMETTEUR}/justificatif-sous-traitant-exemple.pdf`,
    }],
  };
}

/** « Exemple : 60 lignes ». */
export async function exempleSoixanteLignes(maintenant) {
  const m = enDate(maintenant);
  const lignes = [];
  let k = 0;
  let poste = 0;
  const ligne = (o) => {
    k += 1;
    lignes.push(ligneFabriquee(idLigne60(k), ID_DEVIS_60, k, o));
  };
  const titre = (type, designation) => ligne({
    type, designation, quantiteMilliemes: null, unite: null, prixUnitaireCentimes: null, tauxTvaCentiemes: null,
  });
  for (const [zone, pieces] of ZONES) {
    titre('zone', zone);
    for (const piece of pieces) {
      titre('piece', piece);
      const combien = piece === 'Rangement' || piece === 'Garage' ? 5 : 6;
      for (let n = 0; n < combien && poste < 44; n += 1) {
        poste += 1;
        const unite = uniteDu(poste);
        ligne({
          designation: poste === 7 ? LONGUE : `${TRAVAUX[poste % TRAVAUX.length]} — ${piece.toLowerCase()}`,
          unite,
          tauxTvaCentiemes: TAUX[poste % TAUX.length],
          quantiteMilliemes: unite === 'forfait' ? 1000 : 1500 + ((poste * 750) % 24000),
          prixUnitaireCentimes: 1200 + ((poste * 1370) % 9800),
          offert: poste === 12,
          fournitureNonComprise: [5, 19, 33].includes(poste),
          urgence: poste === 26,
        });
      }
    }
    if (zone === 'Étage') titre('reserve', 'Sous réserve de l’état des solives');
    if (zone === 'Extérieur') titre('reserve', 'Sous réserve de l’accès des engins');
  }
  ligne({
    type: 'option', designation: 'Option : faïence murale décorative', unite: 'm2', quantiteMilliemes: 6000,
    prixUnitaireCentimes: 5500, tauxTvaCentiemes: 1000,
  });
  ligne({
    type: 'option', designation: 'Option : volets roulants motorisés', unite: 'u', quantiteMilliemes: 2000,
    prixUnitaireCentimes: 42000, tauxTvaCentiemes: 550,
  });

  const client = {
    id: ID_CLIENT_60, type: 'particulier', nom: 'Łukasz Ağaoğlu', siret: null, adresse: '7 chemin Imaginaire',
    codePostal: '13410', ville: 'Lambesc',
  };
  return devisFabrique(m, {
    id: ID_DEVIS_60,
    client,
    lignes,
    listes: listesDuSoixante,
    champs: {
      objet: 'Rénovation d’une maison', ...lieuChez(client), delaiExecution: 'Six semaines à compter de la signature',
      validiteJours: 30, coutDevisCentimes: 0,
      remiseCentiemes: 500, acompteCentiemes: 3000, acompteNature: 'arrhes', retenueGarantieCentiemes: 500,
      /* 2c-2 : « à la signature », alors qu'une seule ligne est urgente — la
         règle du rang 10 ne le permet pas, et la page en porte le marqueur. */
      acompteALaSignature: true,
      pourQui: 'consommateur', pourQuiClient: ID_CLIENT_60, engageDecennale: true,
      /* 2c-2 : des gravats concassés et remis en place — aucune collecte
         séparée, et « Aucun dépôt : rien ne quittera le chantier ». */
      dechetsConcerne: true, dechetsQuantiteMilliemes: 3000, dechetsUnite: 'm3', dechetsFlux: ['aucune'],
      dechetsSurPlace: ['broyage'], dechetsLieux: null, dechetsSansDepot: true, dechetsCoutCentimes: 25000,
      energieTravaux: [...TRAVAUX_ENERGIE_60], energieSansLabel: ['fenetres'], energieSousTraitance: true,
      energieSousTraitants: [SOUS_TRAITANT_DEMO_ID],
    },
  });
}

/* « TOUT URGENT » (2c-2, cahier §7) — deux réparations urgentes chez
   Mme Martin, à titre privé. */
const ID_DEVIS_URGENT = 'de000091-0000-4000-8000-000000000091';
const idLigneUrgente = (k) => `de0091a0-0000-4000-8000-${String(k).padStart(12, '0')}`;

/** « Exemple : tout urgent ». */
export async function exempleToutUrgent(maintenant) {
  const m = enDate(maintenant);
  const client = madameMartin();
  if (!client) return PAS_FABRIQUE;
  const lignes = [
    ligneFabriquee(idLigneUrgente(1), ID_DEVIS_URGENT, 1, {
      designation: 'Étaiement d’urgence du mur de façade fissuré', unite: 'forfait', quantiteMilliemes: 1000,
      prixUnitaireCentimes: 65000, tauxTvaCentiemes: 2000, urgence: true,
    }),
    ligneFabriquee(idLigneUrgente(2), ID_DEVIS_URGENT, 2, {
      designation: 'Bâchage provisoire de la toiture endommagée', unite: 'm2', quantiteMilliemes: 24000,
      prixUnitaireCentimes: 1800, tauxTvaCentiemes: 2000, urgence: true,
    }),
  ];
  return devisFabrique(m, {
    id: ID_DEVIS_URGENT,
    client,
    lignes,
    champs: {
      objet: 'Réparation d’urgence après la tempête', ...lieuChez(client), delaiExecution: 'Intervention sous vingt-quatre heures',
      validiteJours: 15, coutDevisCentimes: 0,
      /* Tout est urgent, et la cliente commande à titre privé : « à la
         signature » est permis (la règle du rang 10). */
      acompteCentiemes: 5000, acompteNature: 'acompte', acompteALaSignature: true,
      pourQui: 'consommateur', pourQuiClient: client.id, engageDecennale: false,
      dechetsConcerne: true, dechetsQuantiteMilliemes: 500, dechetsUnite: 'm3', dechetsFlux: ['mineral'],
      dechetsLieux: [LIEU_DEPOT_DEMO_ID], dechetsCoutCentimes: 3500,
      energieTravaux: ['aucun'],
    },
  });
}

/* « BÂTIMENT NEUF » (2c-2, cahier §7) — une extension chez Mme Martin, à
   titre privé : « Oui » au bâtiment neuf, « Oui » à la question TVA. */
const ID_DEVIS_NEUF = 'de000092-0000-4000-8000-000000000092';
const idLigneNeuve = (k) => `de0092a0-0000-4000-8000-${String(k).padStart(12, '0')}`;

/** « Exemple : bâtiment neuf ». */
export async function exempleBatimentNeuf(maintenant) {
  const m = enDate(maintenant);
  const client = madameMartin();
  if (!client) return PAS_FABRIQUE;
  const lignes = [
    ligneFabriquee(idLigneNeuve(1), ID_DEVIS_NEUF, 1, {
      designation: 'Fondations et dalle de l’extension', unite: 'forfait', quantiteMilliemes: 1000,
      prixUnitaireCentimes: 820000, tauxTvaCentiemes: 2000,
    }),
    ligneFabriquee(idLigneNeuve(2), ID_DEVIS_NEUF, 2, {
      designation: 'Élévation des murs en blocs de béton', unite: 'm2', quantiteMilliemes: 38000,
      prixUnitaireCentimes: 6200, tauxTvaCentiemes: 2000,
    }),
    /* La ligne à 10 % : sur un chantier qui crée un bâtiment neuf, elle porte
       le marqueur `devis_taux_reduit_neuf`, et aucune certification ne
       s'imprime. */
    ligneFabriquee(idLigneNeuve(3), ID_DEVIS_NEUF, 3, {
      designation: 'Enduit de façade de l’extension', unite: 'm2', quantiteMilliemes: 45000,
      prixUnitaireCentimes: 2800, tauxTvaCentiemes: 1000,
    }),
  ];
  return devisFabrique(m, {
    id: ID_DEVIS_NEUF,
    client,
    lignes,
    champs: {
      objet: 'Extension de la maison : une pièce de vie', ...lieuChez(client),
      delaiExecution: 'Trois mois à compter de la signature', validiteJours: 60, coutDevisCentimes: 0,
      acompteCentiemes: 3000, acompteNature: 'acompte',
      pourQui: 'consommateur', pourQuiClient: client.id, engageDecennale: true,
      /* La date du « Oui », que la base pose seule : elle ne s'imprime pas. */
      chantierNeufConso: true, chantierNeufConsoLe: new Date(m.getTime() - JOUR).toISOString(), chantierNeufTva: true,
      dechetsConcerne: true, dechetsQuantiteMilliemes: 6000, dechetsUnite: 'm3', dechetsFlux: ['mineral', 'bois'],
      dechetsLieux: [LIEU_DEPOT_DEMO_ID], dechetsCoutCentimes: 48000,
      energieTravaux: ['aucun'],
    },
  });
}

/* L'EXEMPLE « DEVIS VALIDÉ » (2c-3b-2, cahier 2c-3b §4.8) — la page d'un
   devis VALIDÉ, composée par la SECONDE porte (`composerLeDevisValide`, en
   mode `exemple`) et marquée par le tampon validé, sans « APERÇU ». Le
   devis est celui de « 5 postes » ; le BLOC est ce que la base figerait :
   ses faits (`instantane`, par le miroir `faitsDuDevis`, la forme que rend
   `instantane_du_devis`), le statut d'essai, les versions de CETTE
   application (`VERSIONS_DU_RENDU`). Le numéro et la date sont des valeurs
   INVENTÉES, jamais en base : DEV-2026-0001, et le 10 décembre 2026 à midi,
   heure de Paris (11 h UTC) — un instant FIXE, lu dans une seule chaîne :
   la page ne dépend ni du jour ni de l'heure où on l'ouvre (le `maintenant`
   reçu n'est pas lu), et ses empreintes (Er) non plus. Pas de logo (la
   fiche de « 5 postes » n'en a pas). */
const INSTANT_DE_L_EXEMPLE_VALIDE = Date.parse('2026-12-10T11:00:00Z');
const NUMERO_DE_L_EXEMPLE_VALIDE = 'DEV-2026-0001';

/** « Exemple : devis validé » (2c-3b-2). */
export async function exempleDevisValide() {
  const lu = await devisDeLaDemonstration(DEVIS_DEMO_IDS.renovation, INSTANT_DE_L_EXEMPLE_VALIDE);
  if (!lu || !lu.ok) return PAS_FABRIQUE;
  const d = lu.donnees;
  let r;
  try {
    r = faitsDuDevis({
      devisLu: d.devisLu, entreprise: d.entreprise, emetteur: d.emetteur, assurances: d.assurances, tarifs: d.tarifs,
      preuveTva: d.preuveTva, lieux: d.lieux, labels: d.labels, sousTraitants: d.sousTraitants, client: d.client,
      maintenant: INSTANT_DE_L_EXEMPLE_VALIDE,
    });
  } catch (e) {
    return PAS_FABRIQUE;
  }
  if (!r || !r.ok) return PAS_FABRIQUE;
  const id = DEVIS_DEMO_IDS.renovation;
  return {
    ok: true,
    donnees: {
      bloc: {
        devis_id: id, instantane: r.faits, statut_document: 'essai',
        composition: VERSIONS_DU_RENDU.composition, gabarit: VERSIONS_DU_RENDU.gabarit,
      },
      devis: { id, numero: NUMERO_DE_L_EXEMPLE_VALIDE },
      logo: null,
    },
  };
}
