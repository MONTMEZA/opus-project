#!/usr/bin/env node
/**
 * Engendre `supabase/cas-instantane.json` : ce que la BASE rend comme FAITS
 * d'un devis — `instantane_du_devis(p_devis)`, section 49.10 de
 * `schema.sql` (lot 2c, étape 2c-3a) —, sur une liste FERMÉE de situations,
 * avec, pour chacune, les LECTURES BRUTES que le téléphone fait aujourd'hui
 * (`api.unDevis`, `api.monEmetteur`, `api.monEntreprise`,
 * `api.ficheDuCarnet`).
 *
 * POURQUOI CE FICHIER EXISTE
 * --------------------------
 * La base fait AUTORITÉ ; le téléphone garde un MIROIR de la fonction
 * (`faitsDuDevis`, `src/lib/instantane-devis.js`) pour les exemples d'Opus
 * Dev, la démonstration et le corpus des contrôles. Deux écritures d'une
 * règle finissent par diverger — sauf si l'une est éprouvée sur la sortie de
 * l'autre. Ce script fait jouer chaque situation par la VRAIE fonction, sur
 * un PostgreSQL local, et range les lectures et la sortie ; `verifier-apercu`
 * (section J) fait tourner le miroir sur les lectures et exige que ses faits
 * soient EXACTEMENT ceux de la base (J.1), puis compose les deux par
 * `composerLApercu` et exige les mêmes pages (J.3). C'est le procédé de
 * `cas-remise.json` (`generer-cas-remise.mjs`).
 *
 *   node scripts/generer-cas-instantane.mjs               # écrit le fichier
 *   node scripts/generer-cas-instantane.mjs --verifier    # compare, n'écrit rien
 *
 * Le script CRÉE SA PROPRE BASE (`cas_instantane_<n° du processus>`), y joue
 * `local-prelude.sql` puis `schema.sql` DEUX fois, et la SUPPRIME à la fin,
 * même en cas d'échec. Il lui faut un PostgreSQL joignable (par défaut `-h
 * /tmp -p 5433 -U postgres`, ou `PGHOST`, `PGPORT`, `PGUSER`) — JAMAIS LA
 * VRAIE BASE : il écrit dans `auth.users` et coupe les déclencheurs le temps
 * de quelques ordres. D'où la garde de `PGHOST` (BS-8) : un chemin absolu
 * (une socket locale), une socket abstraite (`@…`), `localhost` ou
 * `127.0.0.1`, rien d'autre ; ni `PGHOSTADDR`, ni `PGSERVICE`.
 *
 * CE QUI EST FIXÉ, POUR QUE LE FICHIER NE DÉPENDE D'AUCUN TIRAGE NI D'AUCUNE
 * HORLOGE :
 *   - TOUT identifiant (comptes, devis, lignes, assurances, lieux, signes,
 *     sous-traitants, clients) et TOUT numéro d'écriture (`generation`) ;
 *   - les horodatages que la base pose et que l'instantané emploie (les
 *     `created_at` des assurances et des signes — dont deux égaux et un
 *     VIDE —, `chantier_neuf_conso_le`, `reconnu_le`, `declare_le`,
 *     `entreprise_registre.verifie_le`), posés sous `session_replication_role
 *     = replica` le temps de ces seuls ordres, puis `origin` AFFIRMÉ (sinon
 *     le script s'arrête) : un `replica` resté posé sauterait les
 *     déclencheurs du devis et le recalcul, sans un mot ;
 *   - les horodatages VOLATILS que l'instantané n'emploie ni comme valeur ni
 *     pour un ordre (`VOLATILES`, une liste FERMÉE, table par table) sont
 *     remis à `null` dans les lectures : si l'instantané en employait un, J.1
 *     le verrait (le miroir ne rendrait plus la base) ;
 *   - le JOUR : le script vérifie que `base.jour` est le jour de Paris lu par
 *     PostgreSQL DANS LA MÊME TRANSACTION, et `base.annee` son année ; puis il
 *     les remplace par ceux de l'instant FIXE du cas (`maintenant`, en
 *     millisecondes), CONVERTIS PAR POSTGRESQL (`jourParLaBase`) — jamais par
 *     `jourAParis`, sinon J.1 comparerait `jourAParis` à lui-même ;
 *   - LA GARDE D'ÉCRITURE : le script refuse d'écrire (et `--verifier` de
 *     comparer) si un horodatage `AAAA-MM-JJ hh:mm` daté à moins de deux
 *     jours du passage reste dans le fichier ;
 *   - LA STABILITÉ : les situations sont jouées DEUX fois, dans deux
 *     transactions ; les deux textes doivent être identiques.
 *
 * LES LECTURES (session en UTC — en `Europe/Paris`, quatre chemins
 * divergeraient) sont faites par le CHEMIN D'UN CLIENT (rôle `authenticated`,
 * jeton de l'artisan), sur les colonnes et dans l'ordre d'`api.js` ; les
 * assurances, qu'`api.js` ne range que par `created_at`, sont départagées
 * par `id` DÉCROISSANT — un ordre permis par `api.js`, choisi CONTRAIRE à
 * celui de l'impression : le miroir doit ranger lui-même. Le devis et ses
 * lignes sont écrits par le même chemin (droits de colonne,
 * `tient_le_devis`, recalcul) ; le décor, en superutilisateur.
 *
 * LE FORMAT DE CHAQUE CAS (un par ligne) : `{ n, nom, maintenant, lectures:
 * { devis, lignes, devis_tva, entreprise, emetteur, assurances, tarifs,
 * preuve_tva, lieux, labels, sous_traitants, client }, base }` — les
 * lectures aux noms de la BASE (pas la sortie de `rowToDevis`).
 *
 * À RELANCER, et le fichier à COMMITER, dès que la fonction ou le miroir
 * change. Son entrée dans `PARITES` (`jouer-essais-sql.mjs`) le rejoue à
 * chaque `npm run essais-sql`, et sur GitHub.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RACINE = join(dirname(fileURLToPath(import.meta.url)), '..');
const SORTIE = join(RACINE, 'supabase', 'cas-instantane.json');
const VERIFIER = process.argv.includes('--verifier');

const HOTE = process.env.PGHOST || '/tmp';
const PORT = process.env.PGPORT || '5433';
const QUI = process.env.PGUSER || 'postgres';
const BASE = `cas_instantane_${process.pid}`;

/* LA GARDE DE L'HÔTE (BS-8) : « jamais la vraie base » ne doit pas être
   qu'un commentaire. */
{
  const local = HOTE.startsWith('/') || HOTE.startsWith('@') || HOTE === 'localhost' || HOTE === '127.0.0.1';
  if (!local || HOTE.includes(',') || process.env.PGHOSTADDR || process.env.PGSERVICE) {
    console.error(`✘ PGHOST « ${HOTE} » refusé : ce script écrit dans auth.users et coupe des déclencheurs ; il ne joue que sur un `
      + 'PostgreSQL local (une socket par un chemin absolu, une socket abstraite @…, localhost ou 127.0.0.1), sans PGHOSTADDR ni PGSERVICE.');
    process.exit(2);
  }
}

const psql = (args, input) => execFileSync('psql',
  ['-X', '-h', HOTE, '-p', PORT, '-U', QUI, '-v', 'ON_ERROR_STOP=1', ...args],
  { input, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'], maxBuffer: 1e8 });

/* Les littéraux SQL. Un tableau s'écrit « '{"a","b"}' », que la colonne
   type elle-même ; un élément qui porterait un guillemet, une apostrophe ou
   une barre oblique inverse est REFUSÉ (aucune situation n'en a besoin), et
   un tableau vide n'est jamais écrit (la base le refuse). */
const elementDeTableau = (e) => {
  const t = String(e);
  if (t.includes('"') || t.includes("'") || t.includes(String.fromCharCode(92))) throw new Error(`élément de tableau non écrit tel quel : ${t}`);
  return `"${t}"`;
};
const tableau = (v) => {
  if (v.length === 0) throw new Error('tableau vide : la base le refuse');
  return `'{${v.map(elementDeTableau).join(',')}}'`;
};
const q = (v) => (v === null || v === undefined ? 'null' : typeof v === 'number' ? String(v)
  : typeof v === 'boolean' ? String(v) : Array.isArray(v) ? tableau(v)
  : `'${String(v).split("'").join("''")}'`);

/* ---------------------------------------------------------------------------
   LES IDENTIFIANTS, TOUS ÉCRITS EN DUR.
   --------------------------------------------------------------------------- */
// Trois artisans FICTIFS : A (le devis complet), B (présent dans chaque
// table, que les filtres doivent écarter), C (sans « Mon entreprise »). Les
// SIRET sont ceux des essais 49 et 46 (absents du répertoire Sirene).
const A = 'a3c00000-0000-4000-8000-00000000000a';
const B = 'a3c00000-0000-4000-8000-00000000000b';
const C = 'a3c00000-0000-4000-8000-00000000000c';
const CA1 = 'c3c00000-0000-4000-8000-0000000000a1';
const CA2 = 'c3c00000-0000-4000-8000-0000000000a2';
const CB = 'c3c00000-0000-4000-8000-0000000000b1';
// Les assurances : AS1 et AS2 au MÊME `created_at`, AS2 écrite APRÈS AS1
// mais d'identifiant PLUS PETIT (l'ordre se départage par `id`) ; AS3 la plus
// récente — rangée DERNIÈRE —, VIDE dans la situation 8 (rangée alors en TÊTE).
const AS1 = '4c000000-0000-4000-8000-0000000000a2';
const AS2 = '4c000000-0000-4000-8000-0000000000a1';
const AS3 = '4c000000-0000-4000-8000-0000000000a3';
const ASB = '4c000000-0000-4000-8000-0000000000b1';
// Les lieux de dépôt : LA3 n'est choisi par aucun devis ; LX n'existe pas
// (l'ORPHELIN : un lieu retiré laisse son identifiant dans le devis).
const LA1 = '1c000000-0000-4000-8000-0000000000a1';
const LA2 = '1c000000-0000-4000-8000-0000000000a2';
const LA3 = '1c000000-0000-4000-8000-0000000000a3';
const LB1 = '1c000000-0000-4000-8000-0000000000b1';
const LX = '1c000000-0000-4000-8000-0000000000ff';
// Les signes de qualité : GA1 et GA2 au MÊME `created_at`, GA2 écrit APRÈS
// GA1 mais d'identifiant PLUS PETIT ; GA3 plus ancien ; GA4 VIDE dans la
// situation 8 ; GA5 ne porte aucun travail coché ; GB1 est à B et porte des
// travaux que les devis de A cochent.
const GA1 = '2c000000-0000-4000-8000-0000000000a2';
const GA2 = '2c000000-0000-4000-8000-0000000000a1';
const GA3 = '2c000000-0000-4000-8000-0000000000a3';
const GA4 = '2c000000-0000-4000-8000-0000000000a4';
const GA5 = '2c000000-0000-4000-8000-0000000000a5';
const GB1 = '2c000000-0000-4000-8000-0000000000b1';
// Les sous-traitants : TX n'existe pas (l'ORPHELIN).
const TA1 = '3c000000-0000-4000-8000-0000000000a1';
const TA2 = '3c000000-0000-4000-8000-0000000000a2';
const TB1 = '3c000000-0000-4000-8000-0000000000b1';
const TX = '3c000000-0000-4000-8000-0000000000ff';
const DEVIS_DE_B = 'd3c00000-0000-4000-8000-0000000000b0';
/* 2c-5c (E1, la photo en version 4) : LE DEVIS VALIDÉ que la dernière
   situation remplace — à A, le douzième de 2026, validé le 14 juillet à
   22 h 30 UTC, c'est-à-dire le 15 à minuit et demi, à Paris. C'est ce jour-là,
   celui de PARIS, que la base doit copier (58.1) et que la photo doit
   rendre ; une session en UTC, comme celle-ci, dirait « le 14 ». */
const DEVIS_REMPLACE = 'd3c00000-0000-4000-8000-0000000000a0';
const idDevis = (n) => `d3c00000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const idLigne = (n, i) => `f3c00000-0000-4000-8000-${String(n).padStart(6, '0')}${String(i).padStart(6, '0')}`;

/* L'UNICODE qui ne doit pas changer en route : un émoji hors du plan de base,
   un accent COMBINÉ (e suivi de l'accent aigu), une espace insécable et une
   fine insécable — écrits par leurs points de code, aucune barre oblique
   inverse dans ce fichier. */
const EMOJI = String.fromCodePoint(0x1F9F1);
const E_COMBINE = `e${String.fromCodePoint(0x301)}`;
const INSECABLE = String.fromCodePoint(0xA0);
const FINE = String.fromCodePoint(0x202F);

/* L'INSTANT du passage, FIXE : le 20/11/2026 à 9 h 30 UTC (10 h 30 à Paris),
   pour toutes les situations sauf les dix bords du jour de Paris. */
const MAINTENANT = Date.UTC(2026, 10, 20, 9, 30, 0);
/* LES DIX BORDS DU JOUR DE PARIS (cahier §5.2, PT-5) : minuit de Paris juste
   avant et juste après — avant et après le passage à l'heure d'été, avant
   et après le retour à l'heure d'hiver, et le changement d'année.
   ÉCART AU CAHIER : le changement d'année est celui du 31/12/2025, et non du
   31/12/2026 — `entreprise.verifie_le` est posé sur ces instants, et un
   horodatage à moins de deux jours du passage fait refuser l'écriture (la
   garde ci-dessous) : les bords du 31/12/2026 auraient fait échouer la
   parité du 29/12/2026 au 02/01/2027, sur un dépôt immobile. Le bord passé
   éprouve la même règle (l'année change à Paris une heure avant UTC). */
const BORDS = [
  ['2026-03-28T22:59:59Z', 'avant le passage à l’heure d’été, juste avant minuit à Paris'],
  ['2026-03-28T23:00:00Z', 'avant le passage à l’heure d’été, minuit à Paris'],
  ['2026-03-29T21:59:59Z', 'après le passage à l’heure d’été, juste avant minuit à Paris'],
  ['2026-03-29T22:00:00Z', 'après le passage à l’heure d’été, minuit à Paris'],
  ['2026-10-24T21:59:59Z', 'avant le retour à l’heure d’hiver, juste avant minuit à Paris'],
  ['2026-10-24T22:00:00Z', 'avant le retour à l’heure d’hiver, minuit à Paris'],
  ['2026-10-25T22:59:59Z', 'après le retour à l’heure d’hiver, juste avant minuit à Paris'],
  ['2026-10-25T23:00:00Z', 'après le retour à l’heure d’hiver, minuit à Paris'],
  ['2025-12-31T22:59:59Z', 'le 31 décembre, juste avant minuit à Paris (l’année 2025)'],
  ['2025-12-31T23:00:00Z', 'le 31 décembre, minuit à Paris (l’année 2026)'],
];

/* LES HORODATAGES FIXES (toujours PASSÉS : une date à venir ferait un jour
   refuser l'écriture), aux fractions de seconde variées. */
const T = {
  labelsEgaux: '2026-02-03 09:10:11.120479+00',
  labelAncien: '2026-01-15 07:00:00+00',
  labelFraction: '2026-02-03 09:10:11.1+00',
  labelTardif: '2026-02-04 10:00:00+00',
  labelDeB: '2026-01-10 08:00:00+00',
  assurancesEgales: '2026-03-01 12:00:00.5+00',
  assuranceTardive: '2026-03-02 08:00:00+00',
  assuranceDeB: '2026-01-01 00:00:00+00',
  declareLe: '2026-04-05 06:07:08.120479+00',
  reconnuLe: '2026-06-15 10:20:30.5+00',
  reconnuDeB: '2026-01-20 10:00:00+00',
  verifieLe: '2026-09-02 08:15:30.120479+00',
  chantierNeuf: '2026-05-04 07:08:09.1+00',
  retireeLe: '2026-08-01 12:00:00+00',
  remisDuRemplace: '2026-07-14 22:30:00+00',
};

/* LES TEXTES DU DÉCOR. */
const DECLARATION = 'Je certifie sur l’honneur que ce numéro est celui que l’administration fiscale a attribué à mon entreprise.';

/* ---------------------------------------------------------------------------
   LES DEVIS. Le devis « complet » touche TOUTES les sources ; une situation
   le change par `devis` (des colonnes, aux noms de la base) et ses lignes.
   --------------------------------------------------------------------------- */
const COMPLET = {
  source: 'manuelle',
  client_id: CA1,
  objet: `Rénovation « salle d’eau » ${EMOJI} — cr${E_COMBINE}dence et faïence`,
  lieu_adresse: `4${INSECABLE}rue de l’Essai`,
  lieu_code_postal: '13410',
  lieu_ville: 'Lambesc',
  delai_execution: `Trois${FINE}semaines`,
  validite_jours: 30,
  retenue_garantie_centiemes: 500,
  remise_centiemes: 500,
  acompte_centiemes: 3000,
  acompte_nature: 'arrhes',
  acompte_a_la_signature: false,
  pour_qui: 'consommateur',
  pour_qui_client: CA1,
  chantier_neuf_conso: false,
  chantier_neuf_tva: false,
  engage_decennale: true,
  cout_devis_centimes: 2500,
  dechets_concerne: true,
  dechets_quantite_milliemes: 2500,
  dechets_unite: 'm3',
  dechets_flux: ['bois', 'platre'],
  dechets_sur_place: ['broyage'],
  // L'ordre du DEVIS, un lieu de B, un orphelin et un doublon.
  dechets_lieux: [LA2, LB1, LA1, LX, LA2],
  dechets_cout_centimes: 12000,
  energie_travaux: ['isolation_combles', 'chaudiere'],
  energie_sans_label: ['chaudiere'],
  energie_sous_traitance: true,
  // Un doublon, un sous-traitant de B, un orphelin.
  energie_sous_traitants: [TA2, TB1, TA1, TX, TA2],
};
/* Les lignes du devis complet : deux niveaux de titre, deux postes au MÊME
   `ordre` (écrits dans l'ordre CONTRAIRE de leurs identifiants), une
   réparation urgente, un poste offert, une fourniture non comprise, une
   option, une réserve ; trois taux. `i` fixe l'identifiant. */
const poste = (i, ordre, designation, quantite, unite, prix, taux, extra = {}) => ({
  i, ordre, type: 'poste', designation, quantite, unite, prix, taux, offert: false, fourniture: false, urgence: false, ...extra,
});
const titre = (i, ordre, type, designation) => ({ i, ordre, type, designation });
const LIGNES_COMPLETES = [
  titre(1, 1000, 'zone', 'Rez-de-chaussée'),
  titre(2, 2000, 'piece', `Salle d’eau${INSECABLE}n° 1`),
  poste(4, 3000, 'Carrelage au sol', 2500, 'm2', 4500, 2000, { fourniture: true }),
  poste(3, 3000, `Dépose de l’ancienne faïence ${EMOJI}`, 1000, 'forfait', 15000, 1000, { offert: true }),
  poste(5, 4000, 'Recherche de fuite', 1000, 'forfait', 9000, 550, { urgence: true }),
  { ...poste(6, 5000, `Faïence murale cr${E_COMBINE}me`, 3333, 'm2', 2999, 550), type: 'option' },
  titre(7, 6000, 'reserve', 'Sous réserve de l’état du support.'),
];
// Les lignes d'un devis SANS régime de TVA (l'artisan C) : aucune ligne
// chiffrée — la base refuse un poste sans taux, et un taux sans régime
// ferait refuser l'aperçu (D13).
const LIGNES_SANS_CHIFFRE = [
  titre(1, 1000, 'zone', 'Étage'),
  titre(2, 2000, 'piece', 'Chambre'),
  titre(3, 3000, 'reserve', 'Chiffrage après visite.'),
];

/* LE DÉCOR ADDITIONNEL D'UNE SITUATION, en superutilisateur, AVANT le devis
   (`avant`), sous `replica` (`dates`), et APRÈS le devis (`apres`, en
   `authenticated` ; `datesApres`, sous `replica`). */
const SITUATIONS = [
  { nom: 'le devis complet : toutes les sources, deux lignes au même ordre, une option, une réduction, des arrhes, une retenue, '
      + 'de l’Unicode ; une déclaration de TVA sur l’honneur ; les lieux et les sous-traitants avec doublon, orphelin et autre entreprise' },
  { nom: 'la réponse « à quel titre » donnée pour un AUTRE client', devis: { pour_qui_client: CA2 } },
  { nom: 'sans client', devis: { client_id: null, pour_qui: null, pour_qui_client: null } },
  { nom: 'déchets « Non », des lieux choisis', devis: { dechets_concerne: false, dechets_lieux: [LA1, LA2] } },
  { nom: 'déchets sans réponse, des lieux choisis', devis: { dechets_concerne: null, dechets_lieux: [LA1, LB1, LA2] } },
  { nom: 'énergie « Aucun de ces travaux »', devis: { energie_travaux: ['aucun'], energie_sans_label: null } },
  { nom: 'énergie sans réponse', devis: { energie_travaux: null, energie_sans_label: null } },
  { nom: 'un travail que seul un signe de B porte (le photovoltaïque)', devis: { energie_travaux: ['photovoltaique'], energie_sans_label: null } },
  { nom: 'sous-traitance « Non », des identifiants choisis', devis: { energie_sous_traitance: false, energie_sous_traitants: [TA1, TB1] } },
  { nom: 'sous-traitance sans réponse, des identifiants choisis', devis: { energie_sous_traitance: null, energie_sous_traitants: [TA1, TA2] } },
  { nom: 'un signe et une assurance au created_at VIDE (rangés en tête), et les égalités départagées par l’identifiant',
    dates: [`update public.emetteur_labels set created_at = null where id = '${GA4}';`,
      `update public.emetteur_assurances set created_at = null where id = '${AS3}';`] },
  { nom: 'sans lignes', lignes: [] },
  { nom: 'un taux tombé à zéro ligne (la ventilation le garde à 0)',
    apres: [`delete from public.devis_lignes where id = '${idLigne(0, 3)}' and generation < 1000;`] },
  { nom: 'le devis d’un troisième artisan, sans « Mon entreprise », qui cite les lieux, signes et sous-traitants des autres',
    moi: C, lignes: LIGNES_SANS_CHIFFRE,
    devis: { client_id: null, pour_qui: null, pour_qui_client: null, dechets_lieux: [LA1, LB1], energie_travaux: ['isolation_combles'],
      energie_sans_label: null, energie_sous_traitants: [TA1, TB1] } },
  { nom: 'une entreprise retirée',
    avant: [`update public.entreprise_registre set retiree_le = '${T.retireeLe}', retrait_motif = 'Essai de la parité'
  where pro_id = '${A}' and retiree_le is null;`] },
  { nom: 'une preuve de TVA reconnue par VIES',
    avant: [`delete from public.preuves_tva where pro_id = '${A}';`,
      `insert into public.preuves_tva (pro_id, siren, numero, source) values ('${A}', '000049007', 'FR78000049007', 'vies');`],
    dates: [`update public.preuves_tva set reconnu_le = '${T.reconnuLe}' where pro_id = '${A}';`] },
  { nom: 'aucune preuve de TVA', avant: [`delete from public.preuves_tva where pro_id = '${A}';`] },
  { nom: '« Oui » au bâtiment neuf (la date du « Oui » posée par la base, puis fixée)', devis: { chantier_neuf_conso: true },
    datesApres: (d) => [`update public.devis set chantier_neuf_conso_le = '${T.chantierNeuf}' where id = '${d}';`] },
  { nom: 'la franchise avec des lignes taxées (D13 : les faits sont rendus, l’aperçu refusé)',
    avant: [`update public.emetteur set regime_tva = 'franchise' where pro_id = '${A}';`] },
  { nom: 'une présentation enregistrée (« Compact ») et un logo PNG',
    avant: [`update public.emetteur set presentation_devis = 'compact', logo_chemin = '${A}/logo-1764000000000.png' where pro_id = '${A}';`] },
  { nom: 'une présentation enregistrée (« Classique ») et un logo JPEG illisible',
    avant: [`update public.emetteur set presentation_devis = 'classique', logo_chemin = '${A}/logo-1764000000001.jpg' where pro_id = '${A}';`] },
  { nom: 'un client « entreprise » avec SIRET, pour son entreprise', devis: { client_id: CA2, pour_qui: 'professionnel', pour_qui_client: CA2 } },
  { nom: 'la réponse « pour son entreprise »', devis: { pour_qui: 'professionnel' } },
  { nom: 'la réponse « association, copropriété ou société civile »', devis: { pour_qui: 'non_professionnel' } },
  { nom: 'la réponse « petite entreprise hors de son activité principale »', devis: { pour_qui: 'professionnel_hors_activite' } },
  { nom: 'la réponse « à quel titre » vide', devis: { pour_qui: null, pour_qui_client: null } },
  ...BORDS.map(([instant, quoi]) => ({
    nom: `bord du jour de Paris : ${instant} (${quoi})`,
    maintenant: Date.parse(instant),
    dates: [`update public.entreprise_registre set verifie_le = '${instant}' where pro_id = '${A}' and retiree_le is null;`],
  })),
  /* 2c-5c (E1) — À LA FIN, pour que les 36 autres gardent leur rang et donc
     leurs identifiants. L'ANCIEN est posé sous `replica` : seule
     `valider_devis` sait valider, et elle demanderait un devis complet, son
     aperçu et son bloc ; la photo n'en lit rien. LE NOUVEAU, lui, naît par le
     chemin d'un client, avec le SEUL identifiant de l'ancien : le numéro et
     le jour, c'est le déclencheur de la section 58 qui les copie. */
  { nom: 'une nouvelle version d’un devis validé, qui dit le numéro et le jour de l’ancien (validé à minuit et demi, à Paris)',
    dates: [`insert into public.devis (id, pro_id, source, objet, statut, annee, rang, numero, remis_le, generation)
values ('${DEVIS_REMPLACE}', '${A}', 'manuelle', 'Le devis remplacé', 'remis', 2026, 12, 'DEV-2026-0012', '${T.remisDuRemplace}', 1);`],
    devis: { remplace_id: DEVIS_REMPLACE } },
];

/* LES VOLATILS (cahier §5.1, 4) : table → colonnes que l'instantané n'emploie
   ni comme valeur ni pour un ordre, et que la base pose à la microseconde du
   passage (ou tire au hasard : l'identifiant de l'entreprise). Remis à
   `null` dans les lectures. Une liste FERMÉE : ajouter une colonne se décide. */
const VOLATILES = Object.freeze({
  devis: ['created_at', 'modifie_le'],
  lignes: ['modifie_le'],
  entreprise: ['id'],
  emetteur: ['regime_tva_declare_le', 'modifie_le'],
  tarifs: ['affiche_le'],
  lieux: ['created_at'],
  sous_traitants: ['created_at'],
  client: ['created_at', 'modifie_le'],
});

/* Les colonnes que `api.monEntreprise` lit (`COLONNES_ENTREPRISE`, api.js). */
const COLONNES_ENTREPRISE = ['id', 'siren', 'siret', 'denomination', 'sigle', 'nom_commercial', 'est_ei', 'forme_juridique',
  'date_creation', 'tva', 'ape', 'naf25', 'est_siege', 'adresse', 'code_postal', 'commune', 'code_insee', 'statut_diffusion',
  'maj_insee', 'source', 'verifie_le'];

/* ---------------------------------------------------------------------------
   LE SQL : un décor commun, puis chaque situation dans son savepoint.
   --------------------------------------------------------------------------- */
const affirmerOrigine = (ou) => `do $$ begin
  if current_setting('session_replication_role') <> 'origin' then
    raise exception 'session_replication_role n’est pas revenu à origin (${ou})';
  end if;
end $$;`;
const sousReplica = (ordres, ou) => (ordres.length
  ? `set local session_replication_role = replica;\n${ordres.join('\n')}\nset local session_replication_role = origin;\n${affirmerOrigine(ou)}\n`
  : '');

const insererLignes = (n, d, lignes, generationDepart) => lignes.map((l, k) => {
  const id = idLigne(n, l.i);
  const generation = generationDepart + k;
  if (l.type === 'poste' || l.type === 'option') {
    return `insert into public.devis_lignes (id, devis_id, ordre, type, designation, quantite_milliemes, unite, prix_unitaire_centimes,
  taux_tva_centiemes, offert, fourniture_non_comprise, urgence, generation)
values ('${id}', '${d}', ${l.ordre}, '${l.type}', ${q(l.designation)}, ${l.quantite}, ${q(l.unite)}, ${l.prix}, ${l.taux}, ${l.offert === true},
  ${l.fourniture === true}, ${l.urgence === true}, ${generation});`;
  }
  return `insert into public.devis_lignes (id, devis_id, ordre, type, designation, generation)
values ('${id}', '${d}', ${l.ordre}, '${l.type}', ${q(l.designation)}, ${generation});`;
}).join('\n');

const jsonEntreprise = COLONNES_ENTREPRISE.map((c) => `'${c}', r.${c}`).join(', ');
const lectures = (n, d, moi) => `select 'CAS|${n}|' || jsonb_build_object(
  'lectures', jsonb_build_object(
    'devis', (select to_jsonb(x) || jsonb_build_object(
        'client', (select jsonb_build_object('nom', c.nom, 'type', c.type, 'siret', c.siret) from public.clients c where c.id = x.client_id),
        'demande', (select jsonb_build_object('created_at', r.created_at, 'budget', r.budget, 'description', r.description)
                      from public.quote_requests r where r.id = x.quote_request_id),
        'urgence', (select jsonb_build_object('created_at', s.created_at, 'probleme_label', s.probleme_label, 'details', s.details)
                      from public.sos_requests s where s.id = x.sos_request_id))
      from public.devis x where x.id = '${d}'),
    'lignes', (select coalesce(jsonb_agg(to_jsonb(l) order by l.ordre, l.id), '[]'::jsonb) from public.devis_lignes l where l.devis_id = '${d}'),
    'devis_tva', (select coalesce(jsonb_agg(jsonb_build_object('taux_tva_centiemes', t.taux_tva_centiemes, 'base_centimes', t.base_centimes,
        'remise_centimes', t.remise_centimes, 'tva_centimes', t.tva_centimes, 'nb_lignes', t.nb_lignes) order by t.taux_tva_centiemes), '[]'::jsonb)
      from public.devis_tva t where t.devis_id = '${d}'),
    'entreprise', (select jsonb_build_object(${jsonEntreprise}) from public.entreprise_registre r
      where r.pro_id = '${moi}' and r.retiree_le is null),
    'emetteur', (select to_jsonb(e) from public.emetteur e where e.pro_id = '${moi}'),
    'assurances', (select coalesce(jsonb_agg(to_jsonb(a) order by a.created_at, a.id desc), '[]'::jsonb)
      from public.emetteur_assurances a where a.pro_id = '${moi}'),
    'tarifs', (select to_jsonb(t) from public.tarifs_pro t where t.pro_id = '${moi}'),
    'preuve_tva', (select jsonb_build_object('siren', v.siren, 'numero', v.numero, 'reconnu_le', v.reconnu_le, 'source', v.source,
        'declare_le', v.declare_le, 'declaration_texte', v.declaration_texte) from public.preuves_tva v where v.pro_id = '${moi}'),
    'lieux', (select coalesce(jsonb_agg(to_jsonb(l) order by l.created_at, l.id), '[]'::jsonb)
      from public.emetteur_lieux_depot l where l.pro_id = '${moi}'),
    'labels', (select coalesce(jsonb_agg(to_jsonb(g) order by g.created_at, g.id), '[]'::jsonb)
      from public.emetteur_labels g where g.pro_id = '${moi}'),
    'sous_traitants', (select coalesce(jsonb_agg(to_jsonb(s) order by s.created_at, s.id), '[]'::jsonb)
      from public.emetteur_sous_traitants s where s.pro_id = '${moi}'),
    'client', (select to_jsonb(c) from public.clients c
      where c.id = (select x.client_id from public.devis x where x.id = '${d}') and c.pro_id = '${moi}')),
  'base', public.instantane_du_devis('${d}'),
  'jour', to_char((now() at time zone 'Europe/Paris')::date, 'YYYY-MM-DD'),
  'origine', current_setting('session_replication_role'))::text;`;

let sql = `\\set QUIET on
\\pset format unaligned
\\pset tuples_only on
set timezone to 'UTC';
begin;
insert into public.preuves_siret
  (siret, denomination, est_ei, forme_juridique, est_siege, tva, adresse, code_postal, commune,
   statut_diffusion, maj_insee, source, expire_le, pour_email) values
  ('00004900700016', 'ESSAIS 49 A', false, '5499', true, null,
   '1 RUE DE L ESSAI 13410 LAMBESC', '13410', 'LAMBESC', 'O', '2026-09-02', 'registre', now() + interval '1 hour', null),
  ('00004910600016', 'ESSAIS 49 B', false, '5499', true, null,
   '2 RUE DE L ESSAI 13100 AIX-EN-PROVENCE', '13100', 'AIX-EN-PROVENCE', 'O', '2026-09-02', 'registre', now() + interval '1 hour', null),
  ('00004603700016', 'ESSAIS 46 C', false, '5499', true, null,
   '3 RUE DE L ESSAI 13090 AIX-EN-PROVENCE', '13090', 'AIX-EN-PROVENCE', 'O', '2026-09-02', 'registre', now() + interval '1 hour', null);
insert into auth.users (id, email, raw_user_meta_data) values
 ('${A}', 'a-cas-instantane@exemple-opus.test', jsonb_build_object('type', 'pro', 'siret', '00004900700016', 'nom', 'A Essais',
   'entreprise', 'A Essais', 'metiers', jsonb_build_array('macon'), 'ville', 'Lambesc (13)')),
 ('${B}', 'b-cas-instantane@exemple-opus.test', jsonb_build_object('type', 'pro', 'siret', '00004910600016', 'nom', 'B Essais',
   'entreprise', 'B Essais', 'metiers', jsonb_build_array('plombier'), 'ville', 'Aix (13)')),
 ('${C}', 'c-cas-instantane@exemple-opus.test', jsonb_build_object('type', 'pro', 'siret', '00004603700016', 'nom', 'C Essais',
   'entreprise', 'C Essais', 'metiers', jsonb_build_array('peintre'), 'ville', 'Aix (13)'));

-- « Mon entreprise » de A, au régime réel ; celle de B, en franchise. C n'en a pas.
insert into public.emetteur (pro_id, registre, greffe_ville, capital_centimes, telephone, email, regime_tva,
   mediateur_nom, mediateur_adresse, mediateur_site, garantie_legale_texte,
   modalites_paiement_texte, modalites_execution_texte, reclamations_texte)
values ('${A}', 'rcs', 'Aix-en-Provence', 100000, '04 42 00 00 00', 'contact@exemple-opus.test', 'reel',
  'Médiateur d’essai', '1 rue de l’Essai, 13410 Lambesc', 'https://mediateur.exemple-opus.test',
  'Garantie de parfait achèvement.', 'Paiement à réception.', 'Aux dates convenues.', 'Par écrit.');
insert into public.emetteur (pro_id, regime_tva, telephone) values ('${B}', 'franchise', '04 00 00 00 0B');
insert into public.tarifs_pro (pro_id, frais_deplacement_centimes, frais_deplacement_texte)
values ('${A}', 3500, 'Au-delà de 20 km'), ('${B}', 9999, null);
insert into public.preuves_tva (pro_id, siren, numero, source, declaration_texte)
values ('${A}', '000049007', 'FR78000049007', 'declaration', ${q(DECLARATION)});
insert into public.preuves_tva (pro_id, siren, numero, source) values ('${B}', '000049106', 'FR84000049106', 'vies');

insert into public.emetteur_assurances (id, pro_id, nature, libelle, assureur_nom, assureur_coordonnees, couverture, numero_contrat,
                                        attestation_chemin, valide_jusquau) values
 ('${AS1}', '${A}', 'decennale', null, 'Assureur 1', '1 rue de l’Essai', 'France', 'C-001', '${A}/attestation-1.pdf', '2999-01-01'),
 ('${AS2}', '${A}', 'rc_pro', null, 'Assureur 2', '2 rue de l’Essai', 'France', null, null, null),
 ('${AS3}', '${A}', 'decennale', null, 'Assureur 3', '3 rue de l’Essai', 'Europe', 'C-003', null, '2001-01-01'),
 ('${ASB}', '${B}', 'decennale', null, 'Assureur B', '4 rue de l’Essai', 'France', null, null, null);

insert into public.emetteur_lieux_depot (id, pro_id, raison_sociale, adresse, code_postal, ville, type_installation, libelle) values
 ('${LA1}', '${A}', 'Déchèterie des Essais', '1 chemin des Essais', '13410', 'Lambesc', 'decheterie_pro', null),
 ('${LA2}', '${A}', 'Plateforme ${EMOJI} de tri', '2 chemin des Essais', '13410', 'Lambesc', 'autre', 'Plateforme de tri'),
 ('${LA3}', '${A}', 'Lieu jamais choisi', '3 chemin des Essais', '13410', 'Lambesc', 'tri', null),
 ('${LB1}', '${B}', 'Lieu de B', '4 chemin des Essais', '13100', 'Aix-en-Provence', 'tri', null);

-- GA1 avant GA2 (GA2 a le plus petit identifiant) : l'ordre d'écriture n'est pas l'ordre rendu.
insert into public.emetteur_labels (id, pro_id, organisme, intitule, reference, categories, valide_jusquau, justificatif_chemin) values
 ('${GA1}', '${A}', 'Organisme d’essai', 'Label combles et fenêtres', 'R-1', '{"isolation_combles","fenetres"}', '2999-01-01',
  '${A}/certificat-1.pdf'),
 ('${GA2}', '${A}', 'Organisme d’essai', 'Label chaudière expiré', null, '{"chaudiere"}', '2001-01-01', null),
 ('${GA3}', '${A}', 'Organisme d’essai', 'Label chaudière ancien', 'R-3', '{"chaudiere"}', '2999-01-01', null),
 ('${GA4}', '${A}', 'Organisme d’essai', 'Label combles cr${E_COMBINE}é', null, '{"isolation_combles"}', '2999-01-01', null),
 ('${GA5}', '${A}', 'Organisme d’essai', 'Label sans rapport', null, '{"geothermie"}', '2999-01-01', null),
 ('${GB1}', '${B}', 'Organisme d’essai', 'Label de B', null, '{"isolation_combles","photovoltaique"}', '2999-01-01', null);

insert into public.emetteur_sous_traitants (id, pro_id, raison_sociale, siret, label_detient, label_categories,
                                            label_valide_jusquau, label_justificatif_chemin) values
 ('${TA1}', '${A}', 'Sous-traitant labellisé', '00004910600016', true, '{"isolation_combles"}', '2999-01-01', '${A}/justificatif-1.pdf'),
 ('${TA2}', '${A}', 'Sous-traitant sans label', '00004910600016', false, null, null, null),
 ('${TB1}', '${B}', 'Sous-traitant de B', '00004900700016', null, null, null, null);

insert into public.clients (id, pro_id, type, nom, siret, adresse, code_postal, ville) values
 ('${CA1}', '${A}', 'particulier', 'Zo${E_COMBINE} Essai', null, '4 rue de l''Essai', '13410', 'Lambesc'),
 ('${CA2}', '${A}', 'entreprise', 'SCI des Essais', '12345678900012', '6 rue de l''Essai', '13410', 'Lambesc'),
 ('${CB}', '${B}', 'particulier', 'Client de B', null, null, null, null);

-- LES HORODATAGES FIXES du décor (cahier §5.1, 2) : sous replica le temps de
-- ces seuls ordres, puis origin AFFIRMÉ.
${sousReplica([
    `update public.emetteur_labels set created_at = '${T.labelsEgaux}' where id in ('${GA1}', '${GA2}');`,
    `update public.emetteur_labels set created_at = '${T.labelAncien}' where id = '${GA3}';`,
    `update public.emetteur_labels set created_at = '${T.labelFraction}' where id = '${GA4}';`,
    `update public.emetteur_labels set created_at = '${T.labelTardif}' where id = '${GA5}';`,
    `update public.emetteur_labels set created_at = '${T.labelDeB}' where id = '${GB1}';`,
    `update public.emetteur_assurances set created_at = '${T.assurancesEgales}' where id in ('${AS1}', '${AS2}');`,
    `update public.emetteur_assurances set created_at = '${T.assuranceTardive}' where id = '${AS3}';`,
    `update public.emetteur_assurances set created_at = '${T.assuranceDeB}' where id = '${ASB}';`,
    // Une déclaration : `reconnu_le` vaut `declare_le` (2b-2), les deux posés par la base.
    `update public.preuves_tva set declare_le = '${T.declareLe}', reconnu_le = '${T.declareLe}' where pro_id = '${A}';`,
    `update public.preuves_tva set reconnu_le = '${T.reconnuDeB}' where pro_id = '${B}';`,
    `update public.entreprise_registre set verifie_le = '${T.verifieLe}' where pro_id in ('${A}', '${B}', '${C}');`,
  ], 'décor')}
-- B a aussi un devis, et une ligne : la fonction ne les lit que par le devis gardé.
set local role authenticated;
set local request.jwt.claim.sub = '${B}';
insert into public.devis (id, pro_id, source, objet, generation) values ('${DEVIS_DE_B}', '${B}', 'manuelle', 'Devis de B', 1);
insert into public.devis_lignes (id, devis_id, ordre, type, designation, generation)
values ('f3c00000-0000-4000-8000-0000000000b1', '${DEVIS_DE_B}', 1000, 'reserve', 'Ligne de B', 2);
reset role;
`;

SITUATIONS.forEach((s, k) => {
  const n = k + 1;
  const d = idDevis(n);
  const moi = s.moi || A;
  const cols = { ...COMPLET, ...(s.devis || {}) };
  const noms = Object.keys(cols).filter((c) => cols[c] !== null);
  const lignes = s.lignes || LIGNES_COMPLETES;
  sql += `savepoint s${n};\n${(s.avant || []).join('\n')}\n${sousReplica(s.dates || [], `situation ${n}, avant le devis`)}`;
  sql += `set local role authenticated;\nset local request.jwt.claim.sub = '${moi}';\n`;
  sql += `insert into public.devis (id, pro_id, ${noms.join(', ')}, generation)
values ('${d}', '${moi}', ${noms.map((c) => q(cols[c])).join(', ')}, 1);\n`;
  sql += `${insererLignes(n, d, lignes, 2)}\n`;
  // Les identifiants de lignes cités par `apres` sont écrits avec le rang 0 :
  // on les remplace par ceux de la situation.
  sql += `${(s.apres || []).map((o) => o.split(idLigne(0, 3)).join(idLigne(n, 3))).join('\n')}\n`;
  sql += 'reset role;\n';
  sql += sousReplica(s.datesApres ? s.datesApres(d) : [], `situation ${n}, après le devis`);
  sql += `set local role authenticated;\nset local request.jwt.claim.sub = '${moi}';\n${lectures(n, d, moi)}\nreset role;\n`;
  sql += `rollback to savepoint s${n};\n`;
});
sql += 'rollback;\n';

/* ---------------------------------------------------------------------------
   LE JOUR, CONVERTI PAR POSTGRESQL (cahier §5.1, 6 ; S41) : l'instant FIXE du
   cas, en millisecondes, rendu en jour de Paris par la MÊME expression que la
   fonction. Jamais par `jourAParis` : J.1 comparerait `jourAParis` à
   lui-même. `verifier-juge-sql` fige cette fonction.
   --------------------------------------------------------------------------- */
function jourParLaBase(client, maintenant) {
  if (!Number.isInteger(maintenant)) throw new Error(`jourParLaBase : un instant en millisecondes entières, pas « ${maintenant} »`);
  const jour = client(`select to_char((to_timestamp(${maintenant} / 1000.0) at time zone 'Europe/Paris')::date, 'YYYY-MM-DD');`).trim();
  if (!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(jour)) throw new Error(`jourParLaBase : la base a rendu « ${jour} »`);
  return { jour, annee: Number(jour.slice(0, 4)) };
}

/* ---------------------------------------------------------------------------
   LA BASE JETABLE : créée, rejouée, interrogée DEUX fois, supprimée — quoi
   qu'il arrive.
   --------------------------------------------------------------------------- */
const sorties = [];
const jours = new Map();
psql(['-d', 'postgres', '-q', '-c', `drop database if exists ${BASE}`, '-c', `create database ${BASE}`]);
try {
  psql(['-d', BASE, '-q', '-f', join(RACINE, 'supabase', 'local-prelude.sql')]);
  psql(['-d', BASE, '-q', '-f', join(RACINE, 'supabase', 'schema.sql')]);
  psql(['-d', BASE, '-q', '-f', join(RACINE, 'supabase', 'schema.sql')]);
  sorties.push(psql(['-d', BASE], sql));
  sorties.push(psql(['-d', BASE], sql));
  const client = (texte) => psql(['-d', BASE, '-At'], texte);
  for (const s of SITUATIONS) {
    const m = s.maintenant ?? MAINTENANT;
    if (!jours.has(m)) jours.set(m, jourParLaBase(client, m));
  }
} finally {
  psql(['-d', 'postgres', '-q', '-c', `drop database if exists ${BASE}`]);
}

/* UN PASSAGE → ses cas. */
const LECTURES = ['devis', 'lignes', 'devis_tva', 'entreprise', 'emetteur', 'assurances', 'tarifs', 'preuve_tva', 'lieux', 'labels',
  'sous_traitants', 'client'];
const casDe = (sortieBrute) => {
  const lu = {};
  for (const l of sortieBrute.split('\n')) {
    const m = /^CAS\|([0-9]+)\|(.*)$/.exec(l);
    if (m) {
      if (lu[m[1]]) throw new Error(`deux lignes pour la situation ${m[1]}`);
      lu[m[1]] = JSON.parse(m[2]);
    }
  }
  return SITUATIONS.map((s, k) => {
    const n = k + 1;
    const r = lu[n];
    if (!r) throw new Error(`la situation ${n} n’a rien rendu`);
    if (r.origine !== 'origin') throw new Error(`situation ${n} : lue sous session_replication_role = ${r.origine}`);
    const ecarts = Object.keys(r.lectures).filter((c) => !LECTURES.includes(c)).concat(LECTURES.filter((c) => !(c in r.lectures)));
    if (ecarts.length) throw new Error(`situation ${n} : lectures inattendues (${ecarts.join(', ')})`);
    for (const [table, colonnes] of Object.entries(VOLATILES)) {
      const v = r.lectures[table];
      const lignes = Array.isArray(v) ? v : (v ? [v] : []);
      for (const ligne of lignes) for (const c of colonnes) if (c in ligne) ligne[c] = null;
    }
    const base = r.base;
    if (!base || base.jour !== r.jour || base.annee !== Number(r.jour.slice(0, 4))) {
      throw new Error(`situation ${n} : le jour de la base (${base && base.jour}, ${base && base.annee}) n’est pas le jour de Paris lu par `
        + `PostgreSQL dans la même transaction (${r.jour})`);
    }
    const maintenant = s.maintenant ?? MAINTENANT;
    const { jour, annee } = jours.get(maintenant);
    const lectures = Object.fromEntries(LECTURES.map((c) => [c, r.lectures[c]]));
    return { n, nom: s.nom, maintenant, lectures, base: { ...base, jour, annee } };
  });
};
const cas = casDe(sorties[0]);
const casBis = casDe(sorties[1]);

/* ---------------------------------------------------------------------------
   LES GARDES DE COUVERTURE (le procédé de 2b-5) : le script REFUSE de
   s'arrêter vert si une branche n'est pas atteinte. `verifier-apercu` (J.4)
   refait ces jugements sur le fichier.
   --------------------------------------------------------------------------- */
{
  const parNom = (debut) => {
    const c = cas.find((x) => x.nom.startsWith(debut));
    if (!c) throw new Error(`aucune situation « ${debut}… »`);
    return c;
  };
  const ids = (liste) => liste.map((x) => x.id);
  const gardes = [];
  const garde = (quoi, ok) => { if (!ok) gardes.push(quoi); };
  const complet = parNom('le devis complet');
  garde('le complet : les lieux dans l’ordre du devis, sans le lieu de B, l’orphelin ni le doublon',
    JSON.stringify(ids(complet.base.lieux)) === JSON.stringify([LA2, LA1]));
  garde('le complet : les sous-traitants dans l’ordre du devis, sans celui de B, l’orphelin ni le doublon',
    JSON.stringify(ids(complet.base.sous_traitants)) === JSON.stringify([TA2, TA1]));
  garde('le complet : les signes des travaux cochés, par created_at puis id (GA3, GA4, GA2, GA1), sans GA5 ni celui de B',
    JSON.stringify(ids(complet.base.labels)) === JSON.stringify([GA3, GA4, GA2, GA1]));
  garde('le complet : les assurances par created_at puis id (AS2, AS1, AS3)',
    complet.base.assurances.length === 3 && complet.base.assurances.map((a) => a.assureur_nom).join('|') === 'Assureur 2|Assureur 1|Assureur 3');
  garde('le complet : deux lignes au même ordre, rangées par id', complet.base.lignes[2].id === idLigne(1, 3)
    && complet.base.lignes[3].id === idLigne(1, 4));
  garde('le complet : une ventilation à trois taux', complet.base.devis.ventilation.length === 3);
  garde('le complet : la réponse valable « consommateur »', complet.base.devis.pour_qui_valable === 'consommateur');
  garde('le complet : une déclaration de TVA, sa date fixée', complet.base.preuve_tva && complet.base.preuve_tva.source === 'declaration'
    && String(complet.base.preuve_tva.declare_le).startsWith('2026-04-05T06:07:08.120479'));
  garde('le complet : l’Unicode rendu tel qu’écrit', complet.base.devis.objet === COMPLET.objet);
  garde('le complet : une option et une réserve', complet.base.lignes.some((l) => l.type === 'option')
    && complet.base.lignes.some((l) => l.type === 'reserve'));
  garde('le complet : « consultée le » au jour de Paris', complet.base.entreprise && complet.base.entreprise.verifie_le === '2026-09-02');
  garde('« à quel titre » pour un autre client : aucune réponse valable', parNom('la réponse « à quel titre » donnée pour un AUTRE')
    .base.devis.pour_qui_valable === null);
  garde('sans client : aucune fiche', parNom('sans client').base.client === null);
  garde('déchets « Non » : aucun lieu', parNom('déchets « Non »').base.lieux.length === 0);
  garde('déchets sans réponse : les lieux de A', JSON.stringify(ids(parNom('déchets sans réponse').base.lieux)) === JSON.stringify([LA1, LA2]));
  garde('énergie « Aucun » : aucun signe', parNom('énergie « Aucun').base.labels.length === 0);
  garde('énergie sans réponse : aucun signe', parNom('énergie sans réponse').base.labels.length === 0);
  garde('le photovoltaïque : le signe de B écarté', parNom('un travail que seul un signe de B').base.labels.length === 0);
  garde('sous-traitance « Non » : aucun sous-traitant', parNom('sous-traitance « Non »').base.sous_traitants.length === 0);
  garde('sous-traitance sans réponse : aucun sous-traitant', parNom('sous-traitance sans réponse').base.sous_traitants.length === 0);
  const vides = parNom('un signe et une assurance au created_at VIDE');
  garde('le created_at VIDE : en tête des signes (GA4, GA3, GA2, GA1)',
    JSON.stringify(ids(vides.base.labels)) === JSON.stringify([GA4, GA3, GA2, GA1]));
  garde('le created_at VIDE : en tête des assurances', vides.base.assurances[0].created_at === null
    && vides.base.assurances[0].assureur_nom === 'Assureur 3');
  garde('sans lignes : aucune ligne, aucune ventilation', parNom('sans lignes').base.lignes.length === 0
    && parNom('sans lignes').base.devis.ventilation.length === 0);
  const tombe = parNom('un taux tombé');
  garde('le taux tombé : à 0 dans la lecture, absent de la ventilation', tombe.lectures.devis_tva.some((t) => t.nb_lignes === 0)
    && tombe.base.devis.ventilation.length === 2 && tombe.base.lignes.length === LIGNES_COMPLETES.length - 1);
  const deC = parNom('le devis d’un troisième artisan');
  garde('le troisième artisan : ni émetteur, ni tarifs, ni preuve, ni listes', deC.base.emetteur === null && deC.base.tarifs === null
    && deC.base.preuve_tva === null && deC.base.assurances.length === 0 && deC.base.lieux.length === 0 && deC.base.labels.length === 0
    && deC.base.sous_traitants.length === 0 && deC.base.entreprise !== null);
  garde('l’entreprise retirée : aucune entreprise', parNom('une entreprise retirée').base.entreprise === null);
  garde('VIES : la date fixée', String(parNom('une preuve de TVA reconnue').base.preuve_tva.reconnu_le).startsWith('2026-06-15T10:20:30.5'));
  garde('aucune preuve de TVA', parNom('aucune preuve de TVA').base.preuve_tva === null);
  garde('le bâtiment neuf : la date fixée', String(parNom('« Oui » au bâtiment neuf').base.devis.chantier_neuf_conso_le)
    .startsWith('2026-05-04T07:08:09.1'));
  garde('la franchise et des lignes taxées', parNom('la franchise avec des lignes taxées').base.emetteur.regime_tva === 'franchise');
  garde('une présentation et un logo PNG', parNom('une présentation enregistrée (« Compact »)').base.emetteur.logo_chemin.endsWith('.png'));
  garde('une présentation et un logo JPEG', parNom('une présentation enregistrée (« Classique »)').base.emetteur.logo_chemin.endsWith('.jpg'));
  garde('sans présentation enregistrée', complet.base.emetteur.presentation_devis === null);
  garde('un client « entreprise » avec SIRET', parNom('un client « entreprise »').base.client.siret === '12345678900012');
  for (const [debut, reponse] of [['la réponse « pour son entreprise »', 'professionnel'], ['la réponse « association', 'non_professionnel'],
    ['la réponse « petite entreprise', 'professionnel_hors_activite'], ['la réponse « à quel titre » vide', null]]) {
    garde(`la réponse ${reponse}`, parNom(debut).base.devis.pour_qui_valable === reponse);
  }
  for (const [instant] of BORDS) {
    const b = cas.find((c) => c.maintenant === Date.parse(instant));
    garde(`le bord ${instant}`, !!b && b.base.entreprise && b.base.entreprise.verifie_le === b.base.jour);
  }
  /* 2c-5c (E1) : la nouvelle version dit le numéro et le jour de PARIS de
     l'ancien, jamais son identifiant ; aucun autre cas n'en dit un. */
  const suite = parNom('une nouvelle version d’un devis validé');
  garde('la nouvelle version : le numéro et le jour de Paris de l’ancien, que la base a copiés', suite.lectures.devis.remplace_id === DEVIS_REMPLACE
    && suite.base.devis.remplace_numero === 'DEV-2026-0012' && suite.base.devis.remplace_jour === '2026-07-15');
  garde('la nouvelle version : l’identifiant de l’ancien n’est nulle part dans la photo', !JSON.stringify(suite.base).includes(DEVIS_REMPLACE)
    && !('remplace_id' in suite.base.devis));
  garde('les autres cas : ni numéro ni jour d’un ancien devis, et les deux clés sont là, vides', cas.every((c) => c === suite
    || (c.base.devis.remplace_numero === null && c.base.devis.remplace_jour === null && c.lectures.devis.remplace_id === null)));
  garde('les bords : l’année change à Paris (2025 → 2026)', cas.some((c) => c.base.annee === 2025)
    && cas.some((c) => c.maintenant === Date.parse('2025-12-31T23:00:00Z') && c.base.annee === 2026));
  if (gardes.length) throw new Error(`branches non atteintes : ${gardes.join(' | ')}`);
}

const LISEZ_MOI = 'Engendré par scripts/generer-cas-instantane.mjs : ce que instantane_du_devis() (schema.sql, section 49.10) rend '
  + 'pour chaque situation, jouée par la VRAIE base (le décor en superutilisateur ; le devis et ses lignes, les lectures et la '
  + 'fonction par le chemin d’un client, session en UTC), avec les lectures BRUTES que le téléphone fait aujourd’hui (api.unDevis, '
  + 'api.monEmetteur, api.monEntreprise, api.ficheDuCarnet), aux noms de la base. Chaque cas : { n, nom, maintenant (un instant FIXE, '
  + 'en millisecondes), lectures { devis, lignes, devis_tva, entreprise, emetteur, assurances, tarifs, preuve_tva, lieux, labels, '
  + 'sous_traitants, client }, base }. FIXÉS : tout identifiant, tout numéro d’écriture, et les horodatages que l’instantané emploie '
  + '(posés sous session_replication_role = replica, puis origin affirmé). REMIS À null dans les lectures : les horodatages volatils que '
  + 'l’instantané n’emploie pas, et l’identifiant de l’entreprise (VOLATILES). Le jour et l’année de base : ceux de PostgreSQL vérifiés '
  + 'dans la même transaction, puis remplacés par ceux de maintenant, CONVERTIS PAR POSTGRESQL (jourParLaBase). verifier-apercu '
  + '(section J) fait tourner faitsDuDevis (src/lib/instantane-devis.js) sur les lectures et exige base, puis compose les deux par '
  + 'composerLApercu. À relancer et commiter dès que la fonction ou le miroir change.';
const texte = `{"_lisez_moi": ${JSON.stringify(LISEZ_MOI)},\n"cas": [\n${cas.map((c) => JSON.stringify(c)).join(',\n')}\n]}\n`;

/* LA STABILITÉ : deux générations, un seul texte (S36). */
if (casBis.map((c) => JSON.stringify(c)).join(',\n') !== cas.map((c) => JSON.stringify(c)).join(',\n')) {
  console.error('✘ deux générations rendent deux textes : une valeur dépend d’un tirage ou de l’horloge (un identifiant, une date '
    + 'posée par la base qui n’est ni fixée ni dans VOLATILES).');
  process.exit(1);
}

/* LA GARDE D'ÉCRITURE (PT-3) : aucun horodatage à moins de deux jours du
   passage — un horodatage de la base qui ne serait ni fixé ni volatil. */
{
  const proches = [];
  const ici = Date.now();
  for (const m of texte.matchAll(/([0-9]{4})-([0-9]{2})-([0-9]{2})[T ]([0-9]{2}):([0-9]{2})/g)) {
    const t = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4]), Number(m[5]));
    if (Math.abs(t - ici) < 2 * 24 * 3600 * 1000) proches.push(m[0]);
  }
  if (proches.length) {
    console.error(`✘ des horodatages du jour du passage restent dans le fichier (${[...new Set(proches)].slice(0, 5).join(', ')}) : `
      + 'fixez-les, ou ajoutez la colonne à VOLATILES si l’instantané ne l’emploie pas.');
    process.exit(1);
  }
}

if (VERIFIER) {
  let actuel = '';
  try { actuel = readFileSync(SORTIE, 'utf8'); } catch { /* absent : écart */ }
  if (actuel !== texte) {
    console.error('✘ supabase/cas-instantane.json ne correspond plus à ce que la base rend : relancez '
      + '`node scripts/generer-cas-instantane.mjs`, relisez le diff, et commitez-le.');
    process.exit(1);
  }
  console.log(`✔ supabase/cas-instantane.json correspond à ce que la base rend (${cas.length} cas)`);
} else {
  writeFileSync(SORTIE, texte);
  console.log(`${cas.length} cas écrits dans supabase/cas-instantane.json`);
}
