#!/usr/bin/env node
/**
 * Engendre le fichier de la troisième parité (`supabase/`, voir `SORTIE`) :
 * ce que la BASE rend quand on VALIDE, qu'on RANGE le document et qu'on
 * LISTE ses devis — `valider_devis` (section 55.7), `ranger_le_document`
 * (56.3), `mes_devis_en_liste` (56.4), et les déclencheurs qui figent un
 * devis validé (55.5) —, sur une SUITE fermée de gestes joués l'un après
 * l'autre (lot 2c, étape 2c-3b-4a, plan A.3).
 *
 * POURQUOI CE FICHIER EXISTE
 * --------------------------
 * Sans fichier `.env`, la démonstration doit faire VIVRE la validation —
 * le numéro, « déjà validé », le refus de toute écriture, le document à
 * ranger, l'ordre de « Mes devis » — sans base. Ce sont des JUMEAUX, écrits
 * dans `src/data/devis-demo.js`. Deux écritures d'une règle finissent par
 * diverger, sauf si l'une est éprouvée sur la sortie de l'autre : ce script
 * fait jouer chaque geste par les VRAIES fonctions, sur un PostgreSQL local,
 * et range ce qu'elles rendent ; `verifier-devis` (section « Les jumeaux
 * rejoués ») rejoue la MÊME suite sur les jumeaux et exige la même issue,
 * geste par geste : le refus (son code ET sa phrase), « déjà », le rang,
 * la forme du numéro, l'état et l'ORDRE de la liste. C'est le procédé des
 * deux autres parités (`generer-cas-remise.mjs`,
 * `generer-cas-instantane.mjs`).
 *
 *   node scripts/generer-cas-validation.mjs               # écrit le fichier
 *   node scripts/generer-cas-validation.mjs --verifier    # compare, n'écrit rien
 *
 * Le script CRÉE SES PROPRES BASES (`cas_validation_<n° du processus>`, puis
 * deux copies `…_1`, `…_2` de celle-ci), y joue `local-prelude.sql` puis
 * `schema.sql` DEUX fois, et les SUPPRIME à la fin, même en cas d'échec. Il
 * lui faut un PostgreSQL joignable (par défaut `-h /tmp -p 5433 -U
 * postgres`, ou `PGHOST`, `PGPORT`, `PGUSER`) — JAMAIS LA VRAIE BASE : il
 * écrit dans `auth.users` et dans `storage.objects`. D'où la garde de
 * `PGHOST` (BS-8), la même que celle des deux autres générateurs.
 *
 * CE QUE LA PARITÉ JUGE, ET CE QU'ELLE NE JUGE PAS
 * -------------------------------------------------
 * Les jumeaux ne calculent ni les points de « Pour le remettre » (tenus par
 * la parité de « Pour le remettre »), ni l'instantané (tenu par celle de
 * l'instantané), ni l'empreinte de l'aperçu (un md5 que seule la base
 * calcule) : ils les REÇOIVENT. Ce fichier range donc, pour chaque
 * validation, les FAITS que le geste a rencontrés dans la base — le nombre
 * de points (lu par `apercu_du_devis`, dans la même transaction), les
 * rendus acceptés, un blocage, un fichier cité absent —, et le rejeu les
 * donne aux jumeaux. La parité juge l'ORDRE des refus, leurs phrases, le
 * compteur qui ne recule jamais (même après une suppression), « déjà » de
 * la validation et du rangement, le refus de toute écriture d'un devis
 * validé, les trois états de la liste, leur ordre et sa borne. OP033 (une
 * forme d'instantané que la base ne sait pas figer, une erreur d'Opus) n'est
 * PAS jouée : les jumeaux n'ont pas d'instantané à juger.
 *
 * 2c-5b — « FAIRE UNE NOUVELLE VERSION » (section 58) : `refaire_devis`, les
 * deux gardes de son déclencheur, et les deux liens (`version_plus_recente`,
 * `fait_suite_a`) plus la clé `ancien` du rangement. LA COUVERTURE, DITE : les
 * SIX détails d'OP036 sont joués, leur ORDRE compris (la demande d'un autre,
 * puis la demande pleine, puis le blocage) ; chaque COUPLE (case de l'ancien ×
 * état de sa version) ; la copie, dans les deux formes d'une réduction et d'un
 * acompte ; et le refus `ancien_accepte` ne prend aucun rang. CE QU'ELLE NE
 * JUGE PAS, tenu par l'essai 58 et ses deux procédures : les verrous, deux
 * appuis simultanés, le jour de l'ancien à minuit de Paris, les droits, une
 * colonne échangée avec une autre À LA FOIS dans la base et dans le jumeau.
 *
 * AUCUN NUMÉRO NI AUCUNE ANNÉE EN CLAIR (critique CT-2) : le numéro imprime
 * l'année, et un fichier « DEV-2026-0001 » rougirait le 01/01/2027 sur un
 * dépôt immobile. Le script VÉRIFIE, dans la même transaction, que le numéro
 * rendu vaut `DEV-` + l'année de Paris lue par PostgreSQL + le rang sur
 * quatre chiffres au moins, puis il ne range que sa FORME (`DEV-AAAA-0001`),
 * y compris dans la phrase « déjà validé (n° …) ». Les identifiants sont
 * rendus SYMBOLIQUES (`A`, `D1`, `L1`…) ; aucun horodatage n'est rangé (la
 * garde des horodatages proches le vérifie).
 *
 * L'ORDRE DE LA LISTE se juge sur la SUITE : chaque geste est sa propre
 * transaction, l'un après l'autre ; les devis du décor naissent un par un
 * (D1 le plus ancien). La base range par `coalesce(remis_le, modifie_le)` ;
 * le rejeu donne aux jumeaux une horloge qui avance à chaque lecture, et
 * refait les MÊMES écritures dans le même ordre.
 *
 * LA STABILITÉ : la suite est jouée DEUX fois, sur deux copies neuves de la
 * base préparée ; les deux textes doivent être identiques.
 *
 * À RELANCER, et le fichier à COMMITER, dès que l'une de ces fonctions ou
 * les jumeaux changent. Son entrée dans `PARITES` (`jouer-essais-sql.mjs`)
 * le rejoue à chaque `npm run essais-sql`, et sur GitHub.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RACINE = join(dirname(fileURLToPath(import.meta.url)), '..');
const SORTIE = join(RACINE, 'supabase', 'cas-validation.json');
const VERIFIER = process.argv.includes('--verifier');

const HOTE = process.env.PGHOST || '/tmp';
const PORT = process.env.PGPORT || '5433';
const QUI = process.env.PGUSER || 'postgres';
const BASE = `cas_validation_${process.pid}`;

/* LA GARDE DE L'HÔTE (BS-8) : « jamais la vraie base » ne doit pas être
   qu'un commentaire. */
{
  const local = HOTE.startsWith('/') || HOTE.startsWith('@') || HOTE === 'localhost' || HOTE === '127.0.0.1';
  if (!local || HOTE.includes(',') || process.env.PGHOSTADDR || process.env.PGSERVICE) {
    console.error(`✘ PGHOST « ${HOTE} » refusé : ce script écrit dans auth.users et dans storage.objects ; il ne joue que sur un `
      + 'PostgreSQL local (une socket par un chemin absolu, une socket abstraite @…, localhost ou 127.0.0.1), sans PGHOSTADDR ni PGSERVICE.');
    process.exit(2);
  }
}

const psql = (args, input) => execFileSync('psql',
  ['-X', '-h', HOTE, '-p', PORT, '-U', QUI, '-v', 'ON_ERROR_STOP=1', ...args],
  { input, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'], maxBuffer: 1e8 });

/* La barre oblique inverse des méta-commandes de psql (`set`, `gset`),
   écrite par son point de code : aucune barre dans ce fichier — l'outil
   d'édition en a déjà changé en route (CLAUDE.md, lot 1). */
const BS = String.fromCharCode(92);

/* Les littéraux SQL : une apostrophe se double ; rien d'autre n'est écrit
   tel quel dans une chaîne. */
const q = (v) => (v === null || v === undefined ? 'null' : typeof v === 'number' ? String(v)
  : typeof v === 'boolean' ? String(v) : `'${String(v).split("'").join("''")}'`);

/* ---------------------------------------------------------------------------
   LES IDENTIFIANTS, TOUS ÉCRITS EN DUR, ET LEUR NOM SYMBOLIQUE.
   --------------------------------------------------------------------------- */
// A : l'artisan dont on valide les devis ; B : un autre artisan ; P : un
// particulier (sa demande, adressée à A et acceptée, porte D7). Les SIRET
// sont ceux de l'essai 55 (absents du répertoire Sirene).
const IDS = {
  A: 'a7a00000-0000-4000-8000-00000000000a',
  B: 'a7a00000-0000-4000-8000-00000000000b',
  P: 'a7a00000-0000-4000-8000-00000000000e',
  Q: 'a7a00000-0000-4000-8000-00000000000f',
  C1: 'c7a00000-0000-4000-8000-0000000000c1',
  QA: 'e7a00000-0000-4000-8000-00000000a0a1',
  QB: 'e7a00000-0000-4000-8000-00000000a0a2',
  SB: 'e7a00000-0000-4000-8000-00000000b0a1',
  INVENTE: 'd7a00000-0000-4000-8000-0000000000ff',
  LX: 'f7a00000-0000-4000-8000-0000000000e1',
};
// Neuf devis de A, nés dans cet ordre (D1 le plus ancien) :
//   D1, D2, D4, D5, D6, D8 : complets (« Pour le remettre » est vide) ;
//   D3 : un point manque (la validité) ; D9 : deux (le délai, la validité) ;
//   D7 : complet, rattaché à la demande de P.
for (let k = 1; k <= 9; k += 1) {
  IDS[`D${k}`] = `d7a00000-0000-4000-8000-0000000000d${k}`;
  IDS[`L${k}`] = `f7a00000-0000-4000-8000-0000000000d${k}`;
}
// 2c-5a : quatre devis de A validés DANS LE PASSÉ (le geste `poser_passe`,
// le chemin de l'éditeur SQL) — « Sans suite », un accord tardif, « À
// modifier » sur une validité finie, « Refusé ».
// 2c-5b : six de plus — P8 (rattaché à la demande de P, qui a bloqué A), P9
// et P10 (une paire : l'ancien, fini, et sa version validée), P11 et P12
// (remplis : la copie s'y juge), P13 (rattaché à une demande ET à une urgence
// de Q, que personne n'a bloqué : la copie des liens s'y juge).
for (let k = 1; k <= 13; k += 1) IDS[`P${k}`] = `d7a00000-0000-4000-8000-0000000000a${k.toString(16)}`;
// 2c-5b : les identifiants que le téléphone PROPOSE pour une nouvelle version.
// V5 et V9 ne doivent JAMAIS exister : tout geste qui les propose est refusé,
// ou rend la version qui existe déjà.
for (let k = 1; k <= 12; k += 1) IDS[`V${k}`] = `d7a00000-0000-4000-8000-0000000000e${k.toString(16)}`;
// Les lignes de P11 (R1 à R5, au MÊME `ordre`) et de P12 (R6), deux lignes
// écrites par le téléphone (LV, LW), et ce qu'un devis choisit dans « Mon
// entreprise » (des identifiants sans clé étrangère : 49.4 sexies, septies).
for (let k = 1; k <= 6; k += 1) IDS[`R${k}`] = `f7a00000-0000-4000-8000-0000000000b${k}`;
Object.assign(IDS, {
  LV: 'f7a00000-0000-4000-8000-0000000000e2', LW: 'f7a00000-0000-4000-8000-0000000000e3',
  G1: '1a7a0000-0000-4000-8000-000000000001', G2: '1a7a0000-0000-4000-8000-000000000002',
  T1: '2a7a0000-0000-4000-8000-000000000001', T2: '2a7a0000-0000-4000-8000-000000000002',
});
const SYMBOLE = new Map(Object.entries(IDS).map(([s, id]) => [id, s]));
const symbole = (id) => {
  if (!SYMBOLE.has(id)) throw new Error(`identifiant inattendu dans la sortie : ${id}`);
  return SYMBOLE.get(id);
};
/* Le chemin d'un document, rendu symbolique (`A/D1.pdf`). */
const cheminSymbolique = (c) => {
  const m = /^([0-9a-f-]{36})[/]([0-9a-f-]{36})[.]pdf$/.exec(String(c));
  if (!m) throw new Error(`chemin de document inattendu : ${c}`);
  return `${symbole(m[1])}/${symbole(m[2])}.pdf`;
};
/* Un numéro d'écriture plus grand que tout ce que le décor a écrit, et la
   borne de la base (49.5 bis). */
const ECRITURE = 9000000000000001;
const BORNE = 9007199254740991;
/* Les deux fichiers PDF du stockage : ce que storage-api range (une taille,
   un type, un eTag). Le second a un autre eTag : le « même nom, autre
   fichier » de SEC-1/STO-1. */
const PDF1 = { mimetype: 'application/pdf', octets: 123456, etag: '"0123456789abcdef0123456789abcdef"' };
const PDF2 = { mimetype: 'application/pdf', octets: 123456, etag: '"fedcba9876543210fedcba9876543210"' };
const PNG = { mimetype: 'image/png', octets: 2345, etag: '"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"' };
/* 2c-3b-4b (plan v2 §C.4) : quatre fichiers de plus. `PDF3` a le MÊME eTag
   que `PDF1` et UN octet de plus — la TAILLE seule change, et aucun geste ne
   l'éprouvait ; `PDF_MAX` et `PDF_TROP` sont les deux côtés de la borne de
   l'espace (10 485 760 octets) ; `PDF_CHARSET` porte un type avec un
   paramètre, que l'espace accepterait et que le rangement refuse (STO-3). */
const PDF3 = { mimetype: 'application/pdf', octets: 123457, etag: '"0123456789abcdef0123456789abcdef"' };
const PDF_MAX = { mimetype: 'application/pdf', octets: 10485760, etag: '"11111111111111111111111111111111"' };
const PDF_TROP = { mimetype: 'application/pdf', octets: 10485761, etag: '"22222222222222222222222222222222"' };
const PDF_CHARSET = { mimetype: 'application/pdf; charset=binary', octets: 123456, etag: '"33333333333333333333333333333333"' };

/* ---------------------------------------------------------------------------
   LE DÉCOR — celui de l'essai 55 : A complet (fiche, entreprise, « Mon
   entreprise » en franchise, tarifs, une décennale et son fichier, une fiche
   client), B (une fiche), P (sa demande à A, acceptée), Q (une demande et une
   urgence à A, acceptées : 2c-5b). En superutilisateur,
   comme l'éditeur SQL ; puis les neuf devis de A, chacun DANS SA
   TRANSACTION et par le chemin d'un client (droits de colonne,
   déclencheurs, recalcul).
   --------------------------------------------------------------------------- */
let decor = `${BS}set QUIET on
set timezone to 'UTC';
insert into public.preuves_siret
  (siret, denomination, est_ei, forme_juridique, est_siege, tva, adresse, code_postal, commune,
   statut_diffusion, maj_insee, source, expire_le, pour_email) values
  ('00005500400014', 'CAS VALIDATION A', false, '5499', true, null,
   '1 RUE DE L ESSAI 13410 LAMBESC', '13410', 'LAMBESC', 'O', '2026-09-02',
   'registre', now() + interval '1 hour', null),
  ('00005501200017', 'CAS VALIDATION B', false, '5499', true, null,
   '2 RUE DE L ESSAI 13100 AIX-EN-PROVENCE', '13100', 'AIX-EN-PROVENCE', 'O', '2026-09-02',
   'registre', now() + interval '1 hour', null);
begin;
insert into auth.users (id, email, raw_user_meta_data) values
 (${q(IDS.A)}, 'a-validation@exemple-opus.test', jsonb_build_object('type', 'pro', 'siret', '00005500400014', 'nom', 'A Validation',
   'entreprise', 'A Validation', 'metiers', jsonb_build_array('macon'), 'ville', 'Lambesc (13)')),
 (${q(IDS.B)}, 'b-validation@exemple-opus.test', jsonb_build_object('type', 'pro', 'siret', '00005501200017', 'nom', 'B Validation',
   'entreprise', 'B Validation', 'metiers', jsonb_build_array('plombier'), 'ville', 'Aix (13)')),
 (${q(IDS.P)}, 'p-validation@exemple-opus.test', jsonb_build_object('type', 'particulier', 'nom', 'P Validation', 'ville', 'Lambesc (13)')),
 (${q(IDS.Q)}, 'q-validation@exemple-opus.test', jsonb_build_object('type', 'particulier', 'nom', 'Q Validation', 'ville', 'Lambesc (13)'));
insert into public.clients (id, pro_id, type, nom, adresse, code_postal, ville) values
 (${q(IDS.C1)}, ${q(IDS.A)}, 'particulier', 'Client de validation', '4 rue de l''Essai', '13410', 'Lambesc');
insert into public.quote_requests (id, client_id, professional_id, metier, description, ville, budget, statut) values
 (${q(IDS.QA)}, ${q(IDS.P)}, ${q(IDS.A)}, 'macon', 'Refaire la salle de bain', 'Lambesc', 'environ 2 000 €', 'accepte'),
 (${q(IDS.QB)}, ${q(IDS.Q)}, ${q(IDS.A)}, 'macon', 'Reprendre un mur', 'Lambesc', null, 'accepte');
insert into public.sos_requests (id, client_id, professional_id, metier_key, probleme_key, statut) values
 (${q(IDS.SB)}, ${q(IDS.Q)}, ${q(IDS.A)}, 'plomberie', 'fuite', 'acceptee');
insert into public.emetteur
    (pro_id, registre, greffe_ville, capital_centimes, telephone, email, regime_tva,
     mediateur_nom, mediateur_adresse, mediateur_site, garantie_legale_texte,
     modalites_paiement_texte, modalites_execution_texte, reclamations_texte)
  values
    (${q(IDS.A)}, 'rcs', 'Aix-en-Provence', 100000, '04 42 00 00 00', 'contact@exemple-opus.test', 'franchise',
     'Médiateur d’essai', '1 rue de l’Essai, 13410 Lambesc', 'https://mediateur.exemple-opus.test',
     'Garantie de parfait achèvement, biennale et décennale.',
     'Paiement à réception de facture.', 'Travaux réalisés aux dates convenues.',
     'Par écrit, réponse sous quinze jours.');
insert into public.tarifs_pro (pro_id, frais_deplacement_centimes) values (${q(IDS.A)}, 3500);
insert into public.emetteur_assurances (id, pro_id, nature, assureur_nom, assureur_coordonnees, couverture,
                                        attestation_chemin, valide_jusquau) values
 ('4a7a0000-0000-4000-8000-000000000001', ${q(IDS.A)}, 'decennale', 'Assureur d’essai', '1 rue de l’Essai, 13410 Lambesc',
  'France métropolitaine', ${q(`${IDS.A}/attestation.pdf`)}, '2999-12-31');
insert into storage.objects (bucket_id, name, metadata) values
 ('documents', ${q(`${IDS.A}/attestation.pdf`)}, '{"size": 1234, "mimetype": "application/pdf"}');
/* LA FONCTION DE CE SCRIPT qui ATTRAPE une erreur et rend son code et sa
   phrase — ou, sans erreur, ce que l'ordre a rendu. security invoker :
   l'ordre s'exécute sous le rôle de l'appelant. */
create function public.cas_tente(p_sql text)
returns jsonb
language plpgsql
as $f$
declare
  r jsonb;
  c text;
  m text;
  d text;
begin
  execute p_sql into r;
  return jsonb_build_object('code', null, 'rendu', r);
exception when others then
  get stacked diagnostics c = returned_sqlstate, m = message_text, d = pg_exception_detail;
  return jsonb_build_object('code', c, 'phrase', m, 'detail', d);
end;
$f$;
commit;
`;
const COLONNES = 'id, pro_id, source, quote_request_id, client_id, objet, lieu_adresse, lieu_code_postal, lieu_ville, '
  + 'delai_execution, validite_jours, pour_qui, pour_qui_client, cout_devis_centimes, dechets_concerne, energie_travaux, generation';
for (let k = 1; k <= 9; k += 1) {
  const D = IDS[`D${k}`];
  const delai = k === 9 ? null : 'Dans les 30 jours suivant la signature';
  const validite = k === 3 || k === 9 ? null : 30;
  const source = k === 7 ? 'demande' : 'manuelle';
  const demande = k === 7 ? IDS.QA : null;
  decor += `begin;
set local role authenticated;
set local request.jwt.claim.sub = ${q(IDS.A)};
insert into public.devis (${COLONNES}) values
 (${q(D)}, ${q(IDS.A)}, ${q(source)}, ${q(demande)}, ${q(IDS.C1)}, ${q(`Devis ${k}`)}, '4 rue de l''Essai', '13410', 'Lambesc',
  ${q(delai)}, ${q(validite)}, 'consommateur', ${q(IDS.C1)}, 0, false, array['aucun'], 1);
insert into public.devis_lignes (id, devis_id, ordre, type, designation, quantite_milliemes, unite, prix_unitaire_centimes,
                                 taux_tva_centiemes, offert, generation) values
 (${q(IDS[`L${k}`])}, ${q(D)}, 1000, 'poste', 'Ligne d’essai', 1000, 'forfait', 100000, 0, false, 2);
commit;
`;
}

/* ---------------------------------------------------------------------------
   LA SUITE — chaque geste, dans l'ordre. `faits` : ce que le geste DÉCLARE
   (un blocage posé, un fichier retiré) ; le nombre de points et les rendus
   acceptés sont LUS dans la base, au moment du geste — et, depuis 2c-5c
   (E0a), LA PAIRE qu'une validation envoie aussi : `LUE` est le premier
   rendu accepté, remplacé par ses deux nombres dans le fichier. Une version
   de la page qui monte ne demande plus de retoucher ce script. Seule une
   paire REFUSÉE exprès s'écrit en dur (0, 0).
   --------------------------------------------------------------------------- */
const LUE = 'la paire acceptée';
const VALIDES = { composition: LUE, gabarit: LUE };
const SUITE = [
  { geste: 'liste', acteur: 'A', args: { limite: 201 } },
  { geste: 'valider', acteur: 'A', devis: 'D1', args: { empreinte: 'apercu', ...VALIDES } },
  { geste: 'valider', acteur: 'A', devis: 'D1', args: { empreinte: 'figee', ...VALIDES } },
  { geste: 'valider', acteur: 'A', devis: 'D1', args: { empreinte: 'autre', ...VALIDES } },
  { geste: 'valider', acteur: 'B', devis: 'D1', args: { empreinte: 'autre', ...VALIDES } },
  { geste: 'valider', acteur: 'P', devis: 'D1', args: { empreinte: 'autre', ...VALIDES } },
  { geste: 'valider', acteur: 'A', devis: 'INVENTE', args: { empreinte: 'autre', ...VALIDES } },
  { geste: 'valider', acteur: 'A', devis: 'D2', args: { empreinte: 'apercu', composition: 0, gabarit: 0 } },
  { geste: 'valider', acteur: 'A', devis: 'D3', args: { empreinte: 'autre', ...VALIDES } },
  { geste: 'valider', acteur: 'A', devis: 'D9', args: { empreinte: 'apercu', ...VALIDES } },
  { geste: 'valider', acteur: 'A', devis: 'D4', args: { empreinte: 'autre', ...VALIDES } },
  { geste: 'valider', acteur: 'A', devis: 'D4', args: { empreinte: 'aucune', ...VALIDES } },
  { geste: 'valider', acteur: 'A', devis: 'D5', args: { empreinte: 'apercu', ...VALIDES }, faits: { fichier: 'votre logo' },
    avant: `update public.emetteur set logo_chemin = ${q(`${IDS.A}/logo-1234567890123.png`)} where pro_id = ${q(IDS.A)};` },
  { geste: 'valider', acteur: 'A', devis: 'D5', args: { empreinte: 'apercu', ...VALIDES }, faits: { fichier: 'une attestation d’assurance' },
    avant: `delete from storage.objects where bucket_id = 'documents' and name = ${q(`${IDS.A}/attestation.pdf`)};` },
  { geste: 'bloquer', acteur: 'P' },
  { geste: 'valider', acteur: 'A', devis: 'D7', args: { empreinte: 'apercu', ...VALIDES }, faits: { blocage: true } },
  { geste: 'ecrire', acteur: 'A', devis: 'D1', args: { quoi: 'devis', action: 'modifier', generation: ECRITURE, valeurs: { objet: 'Objet changé' } } },
  { geste: 'ecrire', acteur: 'A', devis: 'D1', args: { quoi: 'ligne', action: 'inserer', ligne: 'LX', generation: ECRITURE + 1,
    valeurs: { ordre: 2000, type: 'poste', designation: 'Ligne ajoutée', quantiteMilliemes: 1000, unite: 'forfait',
      prixUnitaireCentimes: 1000, tauxTvaCentiemes: 0, offert: false } } },
  { geste: 'ecrire', acteur: 'A', devis: 'D1', args: { quoi: 'ligne', action: 'modifier', ligne: 'L1', generation: ECRITURE + 2,
    valeurs: { designation: 'Ligne changée' } } },
  { geste: 'ecrire', acteur: 'A', devis: 'D1', args: { quoi: 'ligne', action: 'supprimer', ligne: 'L1', generationMax: BORNE } },
  { geste: 'liste', acteur: 'A', args: { limite: 201 } },
  { geste: 'ranger', acteur: 'A', devis: 'D2' },
  { geste: 'ranger', acteur: 'B', devis: 'D1' },
  { geste: 'ranger', acteur: 'A', devis: 'INVENTE' },
  { geste: 'ranger', acteur: 'A', devis: 'D1' },
  { geste: 'poser_objet', acteur: 'A', devis: 'D1', args: PNG },
  { geste: 'ranger', acteur: 'A', devis: 'D1' },
  { geste: 'poser_objet', acteur: 'A', devis: 'D1', args: PDF1 },
  { geste: 'ranger', acteur: 'A', devis: 'D1' },
  { geste: 'ranger', acteur: 'A', devis: 'D1' },
  { geste: 'liste', acteur: 'A', args: { limite: 201 } },
  { geste: 'poser_objet', acteur: 'A', devis: 'D1', args: PDF2 },
  { geste: 'liste', acteur: 'A', args: { limite: 201 } },
  { geste: 'ranger', acteur: 'A', devis: 'D1' },
  { geste: 'liste', acteur: 'A', args: { limite: 201 } },
  { geste: 'valider', acteur: 'A', devis: 'D4', args: { empreinte: 'apercu', ...VALIDES } },
  { geste: 'supprimer', acteur: 'A', devis: 'D4', args: { generationMax: BORNE } },
  { geste: 'valider', acteur: 'A', devis: 'D6', args: { empreinte: 'apercu', ...VALIDES } },
  { geste: 'liste', acteur: 'A', args: { limite: 201 } },
  { geste: 'supprimer', acteur: 'A', devis: 'D1', args: { generationMax: BORNE } },
  { geste: 'valider', acteur: 'A', devis: 'D8', args: { empreinte: 'apercu', ...VALIDES } },
  { geste: 'liste', acteur: 'A', args: { limite: 201 } },
  { geste: 'liste', acteur: 'A', args: { limite: 1 } },
  { geste: 'liste', acteur: 'A', args: { limite: 0 } },
  { geste: 'liste', acteur: 'B', args: { limite: 201 } },
  /* « Supprimer ce brouillon » (relecture CODE-1 de 2c-3b-4a) : la file ne
     supprime qu'un BROUILLON (`brouillonSeulement`, la condition
     `statut = 'brouillon'` d'`api.js`). Sur un devis validé ailleurs, rien
     n'est supprimé, et l'application le dit par la phrase de la base
     (OP003) ; sur un brouillon, il part. */
  { geste: 'ecrire', acteur: 'A', devis: 'D6', args: { quoi: 'devis', action: 'supprimer', brouillonSeulement: true, generationMax: BORNE } },
  { geste: 'ecrire', acteur: 'A', devis: 'D9', args: { quoi: 'devis', action: 'supprimer', brouillonSeulement: true, generationMax: BORNE } },
  { geste: 'liste', acteur: 'A', args: { limite: 201 } },
  /* 2c-3b-4b (plan v2 §C.4) — seize gestes qui ajoutent une preuve, sur D8
     (validé sans document) et D2 (brouillon complet). Le rangement d'un
     fichier, puis la TAILLE seule qui change (49 à 53) ; l'objet RETIRÉ du
     stockage : « à ranger » (54, 55 — STO-1) ; la borne haute acceptée
     (56, 57), la borne + 1 refusée (58, 59), un type avec un paramètre
     refusé (60, 61 — STO-3) ; puis le chemin « Refaire l’aperçu » de
     CODE-1 : OP029 avec une autre empreinte, puis un numéro avec celle de
     l'aperçu (62, 63) ; et l'état final (64). */
  { geste: 'poser_objet', acteur: 'A', devis: 'D8', args: PDF1 },
  { geste: 'ranger', acteur: 'A', devis: 'D8' },
  { geste: 'poser_objet', acteur: 'A', devis: 'D8', args: PDF3 },
  { geste: 'liste', acteur: 'A', args: { limite: 201 } },
  { geste: 'ranger', acteur: 'A', devis: 'D8' },
  { geste: 'retirer_objet', acteur: 'A', devis: 'D8' },
  { geste: 'liste', acteur: 'A', args: { limite: 201 } },
  { geste: 'poser_objet', acteur: 'A', devis: 'D8', args: PDF_MAX },
  { geste: 'ranger', acteur: 'A', devis: 'D8' },
  { geste: 'poser_objet', acteur: 'A', devis: 'D8', args: PDF_TROP },
  { geste: 'ranger', acteur: 'A', devis: 'D8' },
  { geste: 'poser_objet', acteur: 'A', devis: 'D8', args: PDF_CHARSET },
  { geste: 'ranger', acteur: 'A', devis: 'D8' },
  { geste: 'valider', acteur: 'A', devis: 'D2', args: { empreinte: 'autre', ...VALIDES } },
  { geste: 'valider', acteur: 'A', devis: 'D2', args: { empreinte: 'apercu', ...VALIDES } },
  { geste: 'liste', acteur: 'A', args: { limite: 201 } },
  /* 2c-5a (cahier §3.6, §7.5) — LA RÉPONSE NOTÉE ET LES CASES (section 57).
     Les jours s'écrivent RELATIVEMENT au jour de Paris que la base a lu
     dans la MÊME transaction (`J`, `J-1`, `J+30`…, CONTROLES-1) : aucune
     date du jour n'est rangée dans le fichier. Une note (`note_le`) se
     NOMME (`nomme`) et se reprend par son nom (`note`) : la chaîne que la
     base a rendue revient TELLE QUELLE dans le filtre (T12). D2, rangé, est
     « En attente » ; D6 n'a jamais été rangé ; D8 l'a été, mais son
     fichier n'est plus celui-là (« à ranger » d'après le fichier, la base
     juge la réponse d'après le bloc, BASE-11). */
  { geste: 'poser_objet', acteur: 'A', devis: 'D2', args: PDF1 },
  { geste: 'ranger', acteur: 'A', devis: 'D2' },
  { geste: 'liste', acteur: 'A', args: { limite: 201 } },
  { geste: 'rangement', acteur: 'A', devis: 'D2' },
  { geste: 'noter', acteur: 'A', devis: 'D2', args: { suite: 'a_modifier', accord: 'J', moyen: 'oral', nomme: 'N1' } },
  { geste: 'liste', acteur: 'A', args: { limite: 201 } },
  { geste: 'changer', acteur: 'A', devis: 'D2', args: { note: 'N1', suite: 'accepte', accord: 'J', moyen: 'message', nomme: 'N2' } },
  { geste: 'changer', acteur: 'A', devis: 'D2', args: { note: 'N1', suite: 'refuse', accord: null, moyen: null } },
  { geste: 'retirer', acteur: 'A', devis: 'D2', args: { note: 'N1' } },
  { geste: 'noter', acteur: 'A', devis: 'D2', args: { suite: 'refuse', accord: null, moyen: null } },
  { geste: 'noter', acteur: 'B', devis: 'D2', args: { suite: 'refuse', accord: null, moyen: null } },
  { geste: 'noter', acteur: 'A', devis: 'INVENTE', args: { suite: 'refuse', accord: null, moyen: null } },
  { geste: 'noter', acteur: 'A', devis: 'D3', args: { suite: 'refuse', accord: null, moyen: null } },
  { geste: 'noter', acteur: 'A', devis: 'D6', args: { suite: 'refuse', accord: null, moyen: null } },
  { geste: 'noter', acteur: 'A', devis: 'D8', args: { suite: 'accepte', accord: 'J-1', moyen: 'message' } },
  { geste: 'noter', acteur: 'A', devis: 'D8', args: { suite: 'accepte', accord: 'J+1', moyen: 'message' } },
  { geste: 'noter', acteur: 'A', devis: 'D8', args: { suite: 'accepte', accord: 'J', moyen: null } },
  { geste: 'noter', acteur: 'A', devis: 'D8', args: { suite: 'vendu', accord: null, moyen: null } },
  { geste: 'noter', acteur: 'A', devis: 'D8', args: { suite: 'accepte', accord: 'J', moyen: 'pigeon' } },
  { geste: 'noter', acteur: 'A', devis: 'D8', args: { suite: 'refuse', accord: null, moyen: null, noteEnvoyee: true } },
  { geste: 'rangement', acteur: 'B', devis: 'D2' },
  { geste: 'rangement', acteur: 'A', devis: 'INVENTE' },
  { geste: 'rangement', acteur: 'A', devis: 'D3' },
  { geste: 'poser_passe', acteur: 'A', devis: 'P1', args: { jours: -40, validite: 30, rang: 901 } },
  { geste: 'poser_passe', acteur: 'A', devis: 'P2', args: { jours: -40, validite: 30, rang: 902 } },
  { geste: 'poser_passe', acteur: 'A', devis: 'P3', args: { jours: -40, validite: 30, rang: 903 } },
  { geste: 'poser_passe', acteur: 'A', devis: 'P4', args: { jours: -40, validite: 30, rang: 904 } },
  { geste: 'liste', acteur: 'A', args: { limite: 201 } },
  { geste: 'noter', acteur: 'A', devis: 'P2', args: { suite: 'accepte', accord: 'J-5', moyen: 'papier', nomme: 'N3' } },
  { geste: 'noter', acteur: 'A', devis: 'P3', args: { suite: 'a_modifier', accord: null, moyen: null, nomme: 'N4' } },
  { geste: 'noter', acteur: 'A', devis: 'P4', args: { suite: 'refuse', accord: null, moyen: null, nomme: 'N5' } },
  { geste: 'rangement', acteur: 'A', devis: 'P2' },
  { geste: 'rangement', acteur: 'A', devis: 'P3' },
  { geste: 'rangement', acteur: 'A', devis: 'P1' },
  { geste: 'liste', acteur: 'A', args: { limite: 201 } },
  { geste: 'changer', acteur: 'A', devis: 'P2', args: { note: 'N3', suite: 'accepte', accord: 'J-41', moyen: 'oral' } },
  { geste: 'retirer', acteur: 'A', devis: 'P3', args: { note: 'N4' } },
  { geste: 'rangement', acteur: 'A', devis: 'P3' },
  { geste: 'supprimer', acteur: 'A', devis: 'P4', args: { generationMax: BORNE } },
  { geste: 'rangement', acteur: 'A', devis: 'P4' },
  { geste: 'noter', acteur: 'A', devis: 'P4', args: { suite: 'refuse', accord: null, moyen: null } },
  { geste: 'liste', acteur: 'A', args: { limite: 201 } },
  /* Le banc du constructeur 2 (S22, S29) : l'ORDRE dans « En attente » (fin
     croissante) et dans « Sans suite » (fin décroissante) ne se voyait pas —
     tous les devis du passé avaient la même fin ; et un accord LE JOUR de la
     fin de validité (pas tardif) non plus. Trois devis du passé de plus, aux
     fins différentes (J+20, J+25, J-30), et P2 noté accepté le jour même de
     sa fin (J-10). Ajoutés À LA FIN : les gestes d'avant gardent leur
     numéro. */
  { geste: 'poser_passe', acteur: 'A', devis: 'P5', args: { jours: -10, validite: 30, rang: 905 } },
  { geste: 'poser_passe', acteur: 'A', devis: 'P6', args: { jours: -5, validite: 30, rang: 906 } },
  { geste: 'poser_passe', acteur: 'A', devis: 'P7', args: { jours: -60, validite: 30, rang: 907 } },
  { geste: 'changer', acteur: 'A', devis: 'P2', args: { note: 'N3', suite: 'accepte', accord: 'J-10', moyen: 'papier', nomme: 'N6' } },
  { geste: 'rangement', acteur: 'A', devis: 'P2' },
  { geste: 'liste', acteur: 'A', args: { limite: 201 } },
  /* Le correcteur de 2c-5a (27/12, banc N-S30) : un devis NOTÉ ACCEPTÉ dont
     le fichier quitte le stockage redevient « à ranger » — la bande
     l'emporte sur la réponse (57.1, la règle de la case, sa deuxième
     ligne), et la réponse reste. Aucun geste ne portait un « à ranger »
     AVEC une réponse : le jumeau pouvait juger la réponse d'abord sans que
     la parité le voie (seul 2c-5a.b le voyait). Ajoutés À LA FIN. */
  { geste: 'retirer_objet', acteur: 'A', devis: 'P2' },
  { geste: 'rangement', acteur: 'A', devis: 'P2' },
  { geste: 'liste', acteur: 'A', args: { limite: 201 } },
  /* 2c-5b (plan, étape 4) — « FAIRE UNE NOUVELLE VERSION » (section 58).
     Ajoutés À LA FIN : les 115 gestes d'avant gardent leur numéro, et rendent
     ce qu'ils rendaient. `nouveau` : l'identifiant que le téléphone PROPOSE ;
     V9 est proposé chaque fois que rien ne doit naître. D'abord ce qui se
     refuse : un brouillon, un devis inventé, celui d'un autre, un devis noté
     accepté (D2, la note N2). */
  { geste: 'refaire', acteur: 'A', devis: 'D3', args: { nouveau: 'V9' } },
  { geste: 'refaire', acteur: 'A', devis: 'INVENTE', args: { nouveau: 'V9' } },
  { geste: 'refaire', acteur: 'B', devis: 'D6', args: { nouveau: 'V9' } },
  { geste: 'refaire', acteur: 'A', devis: 'D2', args: { nouveau: 'V9' } },
  /* La première version, sur un devis « à ranger » : le lien des deux côtés ;
     un second appel, avec un AUTRE identifiant, rend la même. */
  { geste: 'refaire', acteur: 'A', devis: 'D6', args: { nouveau: 'V1' } },
  { geste: 'rangement', acteur: 'A', devis: 'D6' },
  { geste: 'rangement', acteur: 'A', devis: 'V1' },
  { geste: 'refaire', acteur: 'A', devis: 'D6', args: { nouveau: 'V9' } },
  { geste: 'liste', acteur: 'A', args: { limite: 201 } },
  /* La version validée (le rang suivant), puis une version de la version :
     V1 porte alors les DEUX liens. L'ancien supprimé, son numéro et son jour
     restent sur V1, `existe` devient faux, et la clé `ancien` disparaît. */
  { geste: 'valider', acteur: 'A', devis: 'V1', args: { empreinte: 'apercu', ...VALIDES } },
  { geste: 'rangement', acteur: 'A', devis: 'D6' },
  { geste: 'refaire', acteur: 'A', devis: 'D6', args: { nouveau: 'V9' } },
  { geste: 'refaire', acteur: 'A', devis: 'V1', args: { nouveau: 'V2' } },
  { geste: 'rangement', acteur: 'A', devis: 'V1' },
  { geste: 'supprimer', acteur: 'A', devis: 'D6', args: { generationMax: BORNE } },
  { geste: 'rangement', acteur: 'A', devis: 'V1' },
  /* BASE-2 : l'ancien noté accepté ENTRE-TEMPS. La version ne se valide pas,
     et ne prend AUCUN rang ; elle se rend quand même (l'existante passe avant
     « accepté ») ; la note retirée, elle prend le rang suivant. D2 a été
     validé PAR LA SUITE : son numéro est de l'année de Paris du jour — un
     devis posé dans le passé ferait lever le générateur en janvier. */
  { geste: 'retirer', acteur: 'A', devis: 'D2', args: { note: 'N2' } },
  { geste: 'refaire', acteur: 'A', devis: 'D2', args: { nouveau: 'V3' } },
  { geste: 'rangement', acteur: 'A', devis: 'D2' },
  { geste: 'noter', acteur: 'A', devis: 'D2', args: { suite: 'accepte', accord: 'J', moyen: 'papier', nomme: 'N7' } },
  { geste: 'rangement', acteur: 'A', devis: 'D2' },
  { geste: 'rangement', acteur: 'A', devis: 'V3' },
  { geste: 'valider', acteur: 'A', devis: 'V3', args: { empreinte: 'apercu', ...VALIDES } },
  { geste: 'refaire', acteur: 'A', devis: 'D2', args: { nouveau: 'V9' } },
  { geste: 'retirer', acteur: 'A', devis: 'D2', args: { note: 'N7' } },
  { geste: 'valider', acteur: 'A', devis: 'V3', args: { empreinte: 'apercu', ...VALIDES } },
  { geste: 'liste', acteur: 'A', args: { limite: 201 } },
  /* LES CASES DE L'ANCIEN, sa version VALIDÉE (la validité de D2 court) : en
     attente, et l'offre court toujours ; puis noté accepté, refusé, à
     modifier. */
  { geste: 'rangement', acteur: 'A', devis: 'D2' },
  { geste: 'noter', acteur: 'A', devis: 'D2', args: { suite: 'accepte', accord: 'J', moyen: 'message', nomme: 'N8' } },
  { geste: 'rangement', acteur: 'A', devis: 'D2' },
  { geste: 'changer', acteur: 'A', devis: 'D2', args: { note: 'N8', suite: 'refuse', accord: null, moyen: null, nomme: 'N9' } },
  { geste: 'rangement', acteur: 'A', devis: 'D2' },
  { geste: 'changer', acteur: 'A', devis: 'D2', args: { note: 'N9', suite: 'a_modifier', accord: null, moyen: null, nomme: 'N10' } },
  { geste: 'rangement', acteur: 'A', devis: 'D2' },
  /* …et sa version en BROUILLON (la validité de P3 est finie) : à modifier —
     il le reste tant que la version n'est pas validée —, refusé, puis sans
     réponse (sans suite). */
  { geste: 'noter', acteur: 'A', devis: 'P3', args: { suite: 'a_modifier', accord: null, moyen: null, nomme: 'N11' } },
  { geste: 'refaire', acteur: 'A', devis: 'P3', args: { nouveau: 'V4' } },
  { geste: 'liste', acteur: 'A', args: { limite: 201 } },
  { geste: 'rangement', acteur: 'A', devis: 'P3' },
  { geste: 'changer', acteur: 'A', devis: 'P3', args: { note: 'N11', suite: 'refuse', accord: null, moyen: null, nomme: 'N12' } },
  { geste: 'rangement', acteur: 'A', devis: 'P3' },
  { geste: 'retirer', acteur: 'A', devis: 'P3', args: { note: 'N12' } },
  { geste: 'rangement', acteur: 'A', devis: 'P3' },
  /* Le BLOCAGE : P8 est rattaché à la demande de P, qui a bloqué A. Rien n'est
     préparé : ni version, ni lien. */
  { geste: 'poser_passe', acteur: 'A', devis: 'P8', args: { jours: -5, validite: 30, rang: 908, demande: 'QA' } },
  { geste: 'refaire', acteur: 'A', devis: 'P8', args: { nouveau: 'V5' } },
  { geste: 'rangement', acteur: 'A', devis: 'V5' },
  { geste: 'rangement', acteur: 'A', devis: 'P8' },
  /* « À modifier » → « sans suite » : la validité finie ET une version plus
     récente VALIDÉE. */
  { geste: 'poser_passe', acteur: 'A', devis: 'P9', args: { jours: -40, validite: 30, rang: 909 } },
  { geste: 'poser_passe', acteur: 'A', devis: 'P10', args: { jours: -2, validite: 30, rang: 910, remplace: 'P9' } },
  { geste: 'noter', acteur: 'A', devis: 'P9', args: { suite: 'a_modifier', accord: null, moyen: null, nomme: 'N13' } },
  { geste: 'rangement', acteur: 'A', devis: 'P9' },
  { geste: 'rangement', acteur: 'A', devis: 'P10' },
  /* LA COPIE, première forme : la réduction et l'acompte en pour cent, « Oui »
     aux deux réponses qui s'effacent, cinq lignes au MÊME `ordre` écrites dans
     le désordre, deux urgentes, une offerte. Un second appel rend la même
     version, et le rangement les MÊMES trois faits. */
  { geste: 'poser_passe', acteur: 'A', devis: 'P11', args: { jours: -3, validite: 45, rang: 911,
    valeurs: { lieuAdresse: '12 chemin des Pins', lieuCodePostal: '13100', lieuVille: 'Rognes', delaiExecution: 'Trois semaines à partir du 5',
      retenueGarantieCentiemes: 300, remiseCentiemes: 1250, acompteCentiemes: 2750, acompteNature: 'arrhes',
      pourQui: 'professionnel_hors_activite', pourQuiClient: 'C1', chantierNeufConso: true, chantierNeufTva: true, engageDecennale: false,
      acompteALaSignature: true, coutDevisCentimes: 4200, dechetsConcerne: true, dechetsQuantiteMilliemes: 1700, dechetsUnite: 't',
      dechetsFlux: ['bois', 'platre'], dechetsSurPlace: ['compostage'], dechetsLieux: ['G1', 'G2'], dechetsCoutCentimes: 8800,
      energieTravaux: ['ventilation', 'fenetres'], energieSansLabel: ['fenetres'], energieSousTraitance: true, energieSousTraitants: ['T1', 'T2'] },
    lignes: [
      { ligne: 'R4', ordre: 2000, type: 'option', designation: 'Peinture du plafond', quantiteMilliemes: 24700, unite: 'm2',
        prixUnitaireCentimes: 1700, tauxTvaCentiemes: 2000, mainOeuvre: true },
      { ligne: 'R2', ordre: 2000, type: 'poste', designation: 'Dépose de l’ancien évier', quantiteMilliemes: 2500, unite: 'h',
        prixUnitaireCentimes: 4505, tauxTvaCentiemes: 1000, mainOeuvre: true, urgence: true },
      { ligne: 'R5', ordre: 2000, type: 'reserve', designation: 'Support humide à vérifier' },
      { ligne: 'R1', ordre: 2000, type: 'piece', designation: 'Cuisine', surfaceSolMilliemes: 12500, surfaceMursMilliemes: 31200 },
      { ligne: 'R3', ordre: 2000, type: 'poste', designation: 'Recherche de la fuite', quantiteMilliemes: 1000, unite: 'forfait',
        prixUnitaireCentimes: 7200, tauxTvaCentiemes: 2000, offert: true, fournitureNonComprise: true, urgence: true },
    ] } },
  { geste: 'refaire', acteur: 'A', devis: 'P11', args: { nouveau: 'V6' } },
  { geste: 'rangement', acteur: 'A', devis: 'V6' },
  { geste: 'contenu', acteur: 'A', devis: 'V6' },
  { geste: 'refaire', acteur: 'A', devis: 'P11', args: { nouveau: 'V9' } },
  { geste: 'rangement', acteur: 'A', devis: 'V6' },
  /* La première écriture du téléphone dans la copie : « lue + 1 » passe ; le
     numéro d'un brouillon NEUF (2) est refusé — l'horloge de la copie est
     l'heure du serveur, une version s'ouvre donc comme un devis en base. */
  { geste: 'ecrire', acteur: 'A', devis: 'V6', args: { quoi: 'ligne', action: 'inserer', ligne: 'LV', generation: 'lue+1',
    valeurs: { ordre: 6000, type: 'poste', designation: 'Ligne ajoutée à la version', quantiteMilliemes: 1000, unite: 'forfait',
      prixUnitaireCentimes: 5000, tauxTvaCentiemes: 2000, offert: false } } },
  { geste: 'ecrire', acteur: 'A', devis: 'V6', args: { quoi: 'ligne', action: 'inserer', ligne: 'LW', generation: 2,
    valeurs: { ordre: 7000, type: 'poste', designation: 'Ligne en retard', quantiteMilliemes: 1000, unite: 'forfait',
      prixUnitaireCentimes: 5000, tauxTvaCentiemes: 2000, offert: false } } },
  { geste: 'contenu', acteur: 'A', devis: 'V6' },
  { geste: 'liste', acteur: 'A', args: { limite: 201 } },
  /* LA COPIE, seconde forme : la réduction et l'acompte en euros, « Non » et
     « Dès le 8e jour » CHOISIS — ils restent (C4). */
  { geste: 'poser_passe', acteur: 'A', devis: 'P12', args: { jours: -1, validite: 20, rang: 912,
    valeurs: { retenueGarantieCentiemes: 450, remiseCentimes: 5000, acompteCentimes: 60000, acompteNature: 'acompte', pourQui: 'professionnel',
      pourQuiClient: 'C1', chantierNeufConso: false, chantierNeufTva: false, engageDecennale: true, acompteALaSignature: false,
      coutDevisCentimes: 0, dechetsConcerne: false, dechetsFlux: ['aucune'], dechetsSansDepot: true, energieTravaux: ['aucun'],
      energieSousTraitance: false },
    lignes: [
      { ligne: 'R6', ordre: 10, type: 'poste', designation: 'Remplacement du siphon', quantiteMilliemes: 1333, unite: 'u',
        prixUnitaireCentimes: 90000, tauxTvaCentiemes: 550, urgence: true },
    ] } },
  { geste: 'refaire', acteur: 'A', devis: 'P12', args: { nouveau: 'V7' } },
  { geste: 'rangement', acteur: 'A', devis: 'V7' },
  { geste: 'contenu', acteur: 'A', devis: 'V7' },
  /* Une version encore en brouillon SUPPRIMÉE : l'ancien n'a plus de version,
     et se refait. */
  { geste: 'ecrire', acteur: 'A', devis: 'V4', args: { quoi: 'devis', action: 'supprimer', brouillonSeulement: true, generationMax: BORNE } },
  { geste: 'rangement', acteur: 'A', devis: 'P3' },
  { geste: 'refaire', acteur: 'A', devis: 'P3', args: { nouveau: 'V10' } },
  /* UN ANCIEN REFUSÉ SE REFAIT : seul « accepté » est un contrat — et sa
     version se valide (V2 fait suite à V1, noté refusé : le rang 8). */
  { geste: 'noter', acteur: 'A', devis: 'P5', args: { suite: 'refuse', accord: null, moyen: null, nomme: 'N14' } },
  { geste: 'refaire', acteur: 'A', devis: 'P5', args: { nouveau: 'V11' } },
  { geste: 'rangement', acteur: 'A', devis: 'P5' },
  { geste: 'poser_objet', acteur: 'A', devis: 'V1', args: PDF1 },
  { geste: 'ranger', acteur: 'A', devis: 'V1' },
  { geste: 'noter', acteur: 'A', devis: 'V1', args: { suite: 'refuse', accord: null, moyen: null, nomme: 'N15' } },
  { geste: 'valider', acteur: 'A', devis: 'V2', args: { empreinte: 'apercu', ...VALIDES } },
  { geste: 'rangement', acteur: 'A', devis: 'V1' },
  /* L'ancien noté accepté ENTRE-TEMPS ne ferme que la validation : le
     brouillon s'écrit encore. */
  { geste: 'noter', acteur: 'A', devis: 'P12', args: { suite: 'accepte', accord: 'J', moyen: 'oral', nomme: 'N16' } },
  { geste: 'ecrire', acteur: 'A', devis: 'V7', args: { quoi: 'devis', action: 'modifier', generation: 'lue+1', valeurs: { objet: 'Objet de la version' } } },
  { geste: 'rangement', acteur: 'A', devis: 'V7' },
  /* LES LIENS de l'ancien : la demande, l'urgence et l'origine sont copiées. */
  { geste: 'poser_passe', acteur: 'A', devis: 'P13', args: { jours: -4, validite: 30, rang: 913, demande: 'QB', urgence: 'SB' } },
  { geste: 'refaire', acteur: 'A', devis: 'P13', args: { nouveau: 'V12' } },
  { geste: 'contenu', acteur: 'A', devis: 'V12' },
  /* LE PLAFOND SEUL, sur une demande que rien ne ferme : P13 et dix-neuf
     brouillons font vingt devis, la version supprimée ne se refait plus. */
  { geste: 'ecrire', acteur: 'A', devis: 'V12', args: { quoi: 'devis', action: 'supprimer', brouillonSeulement: true, generationMax: BORNE } },
  { geste: 'remplir_demande', acteur: 'A', args: { demande: 'QB', nombre: 19, depuis: 100 } },
  { geste: 'refaire', acteur: 'A', devis: 'P13', args: { nouveau: 'V5' } },
  /* L'identifiant d'un AUTRE devis (23505, brut : `issueDeLaVersion` le
     reconnaît), puis un ancien dont la fiche client a quitté le carnet : la
     version naît sans client. */
  { geste: 'refaire', acteur: 'A', devis: 'P1', args: { nouveau: 'D3' } },
  { geste: 'supprimer_client', acteur: 'A' },
  { geste: 'refaire', acteur: 'A', devis: 'P1', args: { nouveau: 'V8' } },
  { geste: 'contenu', acteur: 'A', devis: 'V8' },
  /* L'ORDRE DES REFUS (passation 3) : la demande de P, bloquée, reçoit
     dix-huit brouillons de plus (vingt devis avec D7 et P8) — « pleine » passe avant
     « bloquée » ; puis elle n'est plus adressée à A — « plus à vous » passe
     avant tout. EN DERNIER : ces brouillons ne sont dans aucune liste. */
  { geste: 'remplir_demande', acteur: 'A', args: { demande: 'QA', nombre: 18 } },
  { geste: 'refaire', acteur: 'A', devis: 'P8', args: { nouveau: 'V5' } },
  { geste: 'perdre_demande', acteur: 'A', args: { demande: 'QA' } },
  { geste: 'refaire', acteur: 'A', devis: 'P8', args: { nouveau: 'V5' } },
];

/* Les noms de l'application (ceux de la file d'écriture) vers ceux de la
   base : les colonnes que la suite écrit, et, depuis 2c-5b, celles que
   `contenu` relit — l'en-tête d'une version en entier (les trente-deux
   colonnes copiées, les deux réponses remises, le lien, les totaux), puis ses
   lignes. Une seconde écriture, voulue : le générateur n'importe rien de
   `src/`. */
const COLONNES_DE_L_ENTETE = {
  statut: 'statut', numero: 'numero', clientId: 'client_id', quoteRequestId: 'quote_request_id', sosRequestId: 'sos_request_id', source: 'source',
  objet: 'objet', lieuAdresse: 'lieu_adresse', lieuCodePostal: 'lieu_code_postal', lieuVille: 'lieu_ville', delaiExecution: 'delai_execution',
  retenueGarantieCentiemes: 'retenue_garantie_centiemes', remiseCentiemes: 'remise_centiemes', remiseCentimes: 'remise_centimes',
  acompteCentiemes: 'acompte_centiemes', acompteCentimes: 'acompte_centimes', acompteNature: 'acompte_nature', validiteJours: 'validite_jours',
  pourQui: 'pour_qui', pourQuiClient: 'pour_qui_client', chantierNeufConso: 'chantier_neuf_conso', chantierNeufConsoLe: 'chantier_neuf_conso_le',
  chantierNeufTva: 'chantier_neuf_tva', engageDecennale: 'engage_decennale', acompteALaSignature: 'acompte_a_la_signature',
  coutDevisCentimes: 'cout_devis_centimes', dechetsConcerne: 'dechets_concerne', dechetsQuantiteMilliemes: 'dechets_quantite_milliemes',
  dechetsUnite: 'dechets_unite', dechetsFlux: 'dechets_flux', dechetsSurPlace: 'dechets_sur_place', dechetsLieux: 'dechets_lieux',
  dechetsSansDepot: 'dechets_sans_depot', dechetsCoutCentimes: 'dechets_cout_centimes', energieTravaux: 'energie_travaux',
  energieSansLabel: 'energie_sans_label', energieSousTraitance: 'energie_sous_traitance', energieSousTraitants: 'energie_sous_traitants',
  remplaceId: 'remplace_id', remplaceNumero: 'remplace_numero', remplaceJour: 'remplace_jour',
  totalHtCentimes: 'total_ht_centimes', totalTvaCentimes: 'total_tva_centimes', totalTtcCentimes: 'total_ttc_centimes',
  remiseHtCentimes: 'remise_ht_centimes', acompteTtcCentimes: 'acompte_ttc_centimes', totalTtcOptionsCentimes: 'total_ttc_options_centimes',
};
const COLONNES_D_UNE_LIGNE = {
  ordre: 'ordre', type: 'type', designation: 'designation', quantiteMilliemes: 'quantite_milliemes', unite: 'unite',
  prixUnitaireCentimes: 'prix_unitaire_centimes', tauxTvaCentiemes: 'taux_tva_centiemes', offert: 'offert', mainOeuvre: 'main_oeuvre',
  fournitureNonComprise: 'fourniture_non_comprise', surfaceSolMilliemes: 'surface_sol_milliemes', surfaceMursMilliemes: 'surface_murs_milliemes',
  urgence: 'urgence',
};
const COLONNE = { ...COLONNES_DE_L_ENTETE, ...COLONNES_D_UNE_LIGNE };
const colonne = (c) => {
  if (!COLONNE[c]) throw new Error(`colonne non écrite par la suite : ${c}`);
  return COLONNE[c];
};
/* 2c-5b : les colonnes qui portent un IDENTIFIANT — écrites et relues par
   leur nom symbolique. */
const IDENTIFIANTS = new Set(['clientId', 'pourQuiClient', 'quoteRequestId', 'sosRequestId', 'dechetsLieux', 'energieSousTraitants', 'remplaceId']);
const identifiant = (s) => {
  if (!IDS[s]) throw new Error(`identifiant symbolique inconnu : ${s}`);
  return IDS[s];
};
const litteral = (c, v) => {
  if (Array.isArray(v)) {
    return `array[${v.map((x) => q(IDENTIFIANTS.has(c) ? identifiant(x) : x)).join(', ')}]::${IDENTIFIANTS.has(c) ? 'uuid' : 'text'}[]`;
  }
  return q(IDENTIFIANTS.has(c) && v !== null ? identifiant(v) : v);
};
const tente = (sql) => `public.cas_tente(${q(sql)})`;
const commeClient = (qui) => `set local role authenticated;${'\n'}set local request.jwt.claim.sub = ${q(IDS[qui])};${'\n'}`;
const ligneDeSortie = (n, corps) => `select 'CAS|${n}|' || (${corps})::text;${'\n'}`;
/* L'année de Paris, lue par PostgreSQL dans la MÊME transaction que la
   validation : c'est elle que le numéro doit porter (figée dans
   `verifier-juge-sql`, comme `jourParLaBase` de l'autre générateur — jamais
   `jourAParis`). */
function anneeDeParisEnSql() {
  return "extract(year from (now() at time zone 'Europe/Paris'))::int";
}
const anneeParis = anneeDeParisEnSql();
/* 2c-5a : le jour de Paris, lu par PostgreSQL dans la MÊME transaction que
   le geste (`now()`, le début de la transaction) — c'est lui qui juge les
   bornes d'un accord et la case. */
function jourDeParisEnSql() {
  return "(now() at time zone 'Europe/Paris')::date";
}
/* `J`, `J-1`, `J+30` → 0, -1, 30. */
function decalage(relatif) {
  const m = /^J([+-][0-9]+)?$/.exec(String(relatif));
  if (!m) throw new Error(`jour relatif illisible : ${relatif}`);
  return m[1] ? Number(m[1]) : 0;
}

let suite = `${BS}set QUIET on${'\n'}${BS}pset format unaligned${'\n'}${BS}pset tuples_only on${'\n'}set timezone to 'UTC';${'\n'}`;
SUITE.forEach((g, k) => {
  const n = k + 1;
  const D = g.devis ? IDS[g.devis] : null;
  let s = 'begin;\n';
  if (g.avant) s += `${g.avant}\n`;
  if (g.geste === 'valider') {
    const aLui = g.acteur === 'A' && g.devis !== 'INVENTE';
    s += `select coalesce((select f.empreinte from public.devis_figes f where f.devis_id = ${q(D)}), '') as figee ${BS}gset\n`;
    s += "select r::text as rendus, r -> 0 ->> 'composition' as composition, r -> 0 ->> 'gabarit' as gabarit "
      + `from (select public.rendus_acceptes() as r) x ${BS}gset\n`;
    const nombre = (cle) => (g.args[cle] === LUE ? `:${cle}` : String(g.args[cle]));
    s += commeClient(g.acteur);
    if (aLui) {
      s += `select jsonb_array_length(r -> 'motifs') as nmotifs, r ->> 'empreinte' as emp from (select public.apercu_du_devis(${q(D)}) as r) x ${BS}gset\n`;
    } else {
      s += `select 0 as nmotifs, '' as emp ${BS}gset\n`;
    }
    const emp = { apercu: ":'emp'", figee: ":'figee'", autre: "'autre-empreinte'", aucune: 'null' }[g.args.empreinte];
    if (!emp) throw new Error(`empreinte inconnue : ${g.args.empreinte}`);
    s += ligneDeSortie(n, `jsonb_build_object('motifs', :nmotifs, 'rendus', :'rendus'::jsonb, 'annee_paris', ${anneeParis}, `
      + `'tente', public.cas_tente(format('select public.valider_devis(%L::uuid, %L, %s, %s)', ${q(D)}, ${emp}, `
      + `${nombre('composition')}, ${nombre('gabarit')})))`);
  } else if (g.geste === 'liste') {
    s += commeClient(g.acteur);
    /* 2c-5a : la case de chaque ligne (`rangement.zone`) et les nombres des
       sept cases (`totaux`, le même objet dans chaque ligne : celui de la
       première). 2c-5b : les deux liens de version, que la carte dit. */
    s += ligneDeSortie(n, `jsonb_build_object('jour', ${jourDeParisEnSql()}, 'liste', coalesce((select jsonb_agg(jsonb_build_object('id', l.devis ->> 'id', 'etat', l.etat, `
      + `'zone', l.devis -> 'rangement' ->> 'zone', 'plus', l.devis -> 'rangement' -> 'version_plus_recente', `
      + `'avant', l.devis -> 'rangement' -> 'fait_suite_a') order by l.n) from public.mes_devis_en_liste(${g.args.limite}) with ordinality `
      + `as l(devis, etat, n)), '[]'::jsonb), 'totaux', (select l.devis -> 'totaux' from public.mes_devis_en_liste(${g.args.limite}) `
      + 'with ordinality as l(devis, etat, n) order by l.n limit 1))');
  } else if (g.geste === 'ranger') {
    s += commeClient(g.acteur);
    s += ligneDeSortie(n, `jsonb_build_object('tente', ${tente(`select public.ranger_le_document(${q(D)}::uuid)`)})`);
  } else if (g.geste === 'ecrire') {
    let ordre;
    let relireApres = false;
    const a = g.args;
    /* 2c-5b : « lue + 1 », ce que le téléphone écrit après avoir OUVERT un
       devis en base (`file-ecriture.js`). */
    const generation = a.generation === 'lue+1' ? `(select d.generation + 1 from public.devis d where d.id = ${q(D)})` : a.generation;
    if (a.quoi === 'devis' && a.action === 'modifier') {
      const sets = Object.entries(a.valeurs).map(([c, v]) => `${colonne(c)} = ${q(v)}`).join(', ');
      ordre = `with w as (update public.devis set ${sets}, generation = ${generation} where id = ${q(D)} returning 1) `
        + 'select to_jsonb(count(*)) from w';
    } else if (a.quoi === 'ligne' && a.action === 'inserer') {
      const cols = Object.keys(a.valeurs);
      ordre = `with w as (insert into public.devis_lignes (id, devis_id, ${cols.map(colonne).join(', ')}, generation) values `
        + `(${q(IDS[a.ligne])}, ${q(D)}, ${cols.map((c) => q(a.valeurs[c])).join(', ')}, ${generation}) returning 1) `
        + 'select to_jsonb(count(*)) from w';
    } else if (a.quoi === 'ligne' && a.action === 'modifier') {
      const sets = Object.entries(a.valeurs).map(([c, v]) => `${colonne(c)} = ${q(v)}`).join(', ');
      ordre = `with w as (update public.devis_lignes set ${sets}, generation = ${a.generation} where id = ${q(IDS[a.ligne])} returning 1) `
        + 'select to_jsonb(count(*)) from w';
    } else if (a.quoi === 'ligne' && a.action === 'supprimer') {
      ordre = `with w as (delete from public.devis_lignes where id = ${q(IDS[a.ligne])} and generation < ${a.generationMax} returning 1) `
        + 'select to_jsonb(count(*)) from w';
    } else if (a.quoi === 'devis' && a.action === 'supprimer' && a.brouillonSeulement === true) {
      /* La suppression d'un BROUILLON par la file (CODE-1) : la condition
         d'`api.js`, puis, comme lui, une relecture du devis ; s'il est encore
         là ET validé, la phrase de la BASE, celle d'une écriture refusée sur
         un devis validé (`fige_le_devis`). */
      ordre = `with w as (delete from public.devis where id = ${q(D)} and generation < ${a.generationMax} `
        + "and statut = 'brouillon' returning 1) select to_jsonb(count(*)) from w";
      relireApres = true;
    } else {
      throw new Error(`écriture inconnue : ${a.quoi} / ${a.action}`);
    }
    s += commeClient(g.acteur);
    if (relireApres) {
      const refus = `with w as (update public.devis set objet = objet, generation = ${ECRITURE + 9} where id = ${q(D)} returning 1) `
        + 'select to_jsonb(count(*)) from w';
      s += `select ${tente(ordre)}::text as tente_supp ${BS}gset
`;
      s += `select coalesce((select d.statut from public.devis d where d.id = ${q(D)}), '') as statut_apres ${BS}gset
`;
      s += ligneDeSortie(n, `jsonb_build_object('tente', :'tente_supp'::jsonb, 'statut', :'statut_apres', 'refus', `
        + `case when :'statut_apres' = 'remis' then ${tente(refus)} end)`);
    } else {
      s += ligneDeSortie(n, `jsonb_build_object('tente', ${tente(ordre)})`);
    }
  } else if (g.geste === 'supprimer') {
    /* Le chemin de l'application : le document par son chemin CALCULÉ
       (storage-api, ici en superutilisateur), puis le devis entier. */
    s += `delete from storage.objects where bucket_id = 'devis' and name = ${q(`${IDS.A}/${D}.pdf`)};\n`;
    s += commeClient(g.acteur);
    s += ligneDeSortie(n, `jsonb_build_object('tente', ${tente(`with w as (delete from public.devis where id = ${q(D)} `
      + `and generation < ${g.args.generationMax} returning 1) select to_jsonb(count(*)) from w`)})`);
  } else if (g.geste === 'poser_objet') {
    /* Ce que storage-api ferait d'un envoi : la ligne de storage.objects et
       ses métadonnées. Le même nom une seconde fois REMPLACE le fichier (le
       superutilisateur le peut ; STO-2 l'a mesuré sur la vraie base). */
    const nom = `${IDS.A}/${D}.pdf`;
    s += `delete from storage.objects where bucket_id = 'devis' and name = ${q(nom)};\n`;
    s += `insert into storage.objects (bucket_id, name, owner, metadata) values ('devis', ${q(nom)}, ${q(IDS.A)}, `
      + `jsonb_build_object('eTag', ${q(g.args.etag)}, 'size', ${g.args.octets}, 'mimetype', ${q(g.args.mimetype)}));\n`;
    s += ligneDeSortie(n, "jsonb_build_object('fait', true)");
  } else if (g.geste === 'retirer_objet') {
    /* Un objet RETIRÉ du stockage hors de l'application (2c-3b-4b, STO-1) :
       sa ligne de storage.objects part, le bloc garde son document. */
    s += `delete from storage.objects where bucket_id = 'devis' and name = ${q(`${IDS.A}/${D}.pdf`)};\n`;
    s += ligneDeSortie(n, "jsonb_build_object('fait', true)");
  } else if (g.geste === 'bloquer') {
    s += `insert into public.blocages (bloqueur_id, bloque_id) values (${q(IDS.P)}, ${q(IDS.A)});\n`;
    s += ligneDeSortie(n, "jsonb_build_object('fait', true)");
  } else if (g.geste === 'poser_passe') {
    /* 2c-5a : un devis de A validé DANS LE PASSÉ, à midi de Paris il y a
       `jours` jours, posé comme l'éditeur SQL le poserait
       (`session_replication_role = replica` : les déclencheurs qui figent
       se taisent, les contraintes `check` restent ; le précédent de l'essai
       57, cas 3 n et 3 o). Son numéro est hors du compteur (qui n'avance
       pas) ; son document est rangé, et son fichier présent. 2c-5b : une
       demande, une urgence, des colonnes, des lignes et un ancien, quand le geste les dit. */
    const P = IDS[g.devis];
    const nom = `${IDS.A}/${P}.pdf`;
    const a = g.args;
    const plus = Object.entries(a.valeurs || {});
    s += 'set local session_replication_role = replica;\n';
    s += `insert into public.devis (id, pro_id, source, quote_request_id, client_id, objet, validite_jours, statut, numero, annee, rang, remis_le, `
      + `sos_request_id, generation, remplace_id, remplace_numero, remplace_jour${plus.map(([c]) => `, ${colonne(c)}`).join('')}) `
      + `select ${q(P)}, ${q(IDS.A)}, ${q(a.demande ? 'demande' : 'manuelle')}, ${q(a.demande ? identifiant(a.demande) : null)}::uuid, ${q(IDS.C1)}, `
      + `${q(`Devis passé ${g.devis}`)}, ${a.validite}, 'remis', `
      + `'DEV-' || y || '-' || lpad('${a.rang}', 4, '0'), y, ${a.rang}, r, ${q(a.urgence ? identifiant(a.urgence) : null)}::uuid, 1, `
      + `x.id, x.numero, (x.remis_le at time zone 'Europe/Paris')::date${plus.map(([c, v]) => `, ${litteral(c, v)}`).join('')} `
      + `from (select r, extract(year from (r at time zone 'Europe/Paris'))::int as y from (select ((((now() at time zone 'Europe/Paris')::date `
      + `+ (${a.jours})) + time '12:00') at time zone 'Europe/Paris') as r) a) b `
      + `left join public.devis x on x.id = ${q(a.remplace ? identifiant(a.remplace) : null)}::uuid;\n`;
    /* Ses lignes, dans l'ordre du geste — pas celui de la page. */
    for (const l of a.lignes || []) {
      const { ligne, ...v } = l;
      const cols = Object.entries(v);
      /* Son total : celui que le déclencheur, muet ici, aurait posé. */
      const total = v.prixUnitaireCentimes === undefined ? 'null' : (v.offert ? '0'
        : `public.devis_total_ligne(${v.quantiteMilliemes}, ${v.prixUnitaireCentimes})`);
      s += `insert into public.devis_lignes (id, devis_id, generation, total_centimes, ${cols.map(([c]) => colonne(c)).join(', ')}) values `
        + `(${q(identifiant(ligne))}, ${q(P)}, 1, ${total}, ${cols.map(([c, x]) => litteral(c, x)).join(', ')});\n`;
    }
    s += 'insert into public.devis_figes (devis_id, pro_id, instantane, empreinte, statut_document, composition, gabarit, '
      + 'document_chemin, document_octets, document_etag, document_range_le) '
      + `select ${q(P)}, ${q(IDS.A)}, '{}'::jsonb, md5(${q(`passe ${g.devis}`)}), 'essai', r.composition, r.gabarit, ${q(nom)}, ${PDF1.octets}, ${q(PDF1.etag)}, `
      + `d.remis_le from public.devis d, jsonb_to_record(public.rendus_acceptes() -> 0) as r(composition integer, gabarit integer) where d.id = ${q(P)};\n`;
    s += `insert into storage.objects (bucket_id, name, owner, metadata) values ('devis', ${q(nom)}, ${q(IDS.A)}, `
      + `jsonb_build_object('eTag', ${q(PDF1.etag)}, 'size', ${PDF1.octets}, 'mimetype', ${q(PDF1.mimetype)}));\n`;
    s += 'set local session_replication_role = origin;\n';
    s += ligneDeSortie(n, "jsonb_build_object('fait', true)");
  } else if (g.geste === 'rangement') {
    s += commeClient(g.acteur);
    s += ligneDeSortie(n, `jsonb_build_object('jour', ${jourDeParisEnSql()}, 'tente', `
      + `${tente(`select public.rangement_du_devis(${q(D)}::uuid)`)})`);
  } else if (g.geste === 'noter' || g.geste === 'changer' || g.geste === 'retirer') {
    /* 2c-5a : les TROIS écritures de l'application, sous sa forme — NOTER,
       un `insert` des cinq colonnes du droit (et, pour l'épreuve des droits,
       `note_le` en plus : 42501) ; CHANGER et RETIRER, conditionnés sur la
       chaîne `note_le` que la base a rendue. Le jour de l'accord : celui de
       la base, décalé (`J-1`…), calculé dans la MÊME transaction. */
    const a = g.args;
    const jour = jourDeParisEnSql();
    const accord = a.accord == null ? 'null' : `(${jour} + (${decalage(a.accord)}))::text`;
    const pro = IDS[g.acteur];
    const ret = "returning suite, accord_le, accord_moyen, note_le) select coalesce(jsonb_agg(to_jsonb(w)), ''[]''::jsonb) from w";
    let ordre;
    if (g.geste === 'noter') {
      ordre = a.noteEnvoyee
        ? `format('with w as (insert into public.devis_suites (devis_id, pro_id, suite, accord_le, accord_moyen, note_le) values (%L, %L, %L, %L, %L, now()) ${ret}', `
          + `${q(D)}, ${q(pro)}, ${q(a.suite)}, ${accord}, ${q(a.moyen)})`
        : `format('with w as (insert into public.devis_suites (devis_id, pro_id, suite, accord_le, accord_moyen) values (%L, %L, %L, %L, %L) ${ret}', `
          + `${q(D)}, ${q(pro)}, ${q(a.suite)}, ${accord}, ${q(a.moyen)})`;
    } else if (g.geste === 'changer') {
      ordre = `format('with w as (update public.devis_suites set suite = %L, accord_le = %L, accord_moyen = %L where devis_id = %L and note_le = %L ${ret}', `
        + `${q(a.suite)}, ${accord}, ${q(a.moyen)}, ${q(D)}, :'note_${a.note.toLowerCase()}')`;
    } else {
      ordre = `format('with w as (delete from public.devis_suites where devis_id = %L and note_le = %L returning devis_id) `
        + `select coalesce(jsonb_agg(to_jsonb(w)), ''[]''::jsonb) from w', ${q(D)}, :'note_${a.note.toLowerCase()}')`;
    }
    s += commeClient(g.acteur);
    s += `select public.cas_tente(${ordre})::text as tente_${n} ${BS}gset\n`;
    s += ligneDeSortie(n, `jsonb_build_object('jour', ${jour}, 'tente', :'tente_${n}'::jsonb)`);
    if (a.nomme) s += `select coalesce(:'tente_${n}'::jsonb -> 'rendu' -> 0 ->> 'note_le', '') as note_${a.nomme.toLowerCase()} ${BS}gset\n`;
  } else if (g.geste === 'refaire') {
    /* 2c-5b : « Faire une nouvelle version », par le chemin d'un client. */
    s += commeClient(g.acteur);
    s += ligneDeSortie(n, `jsonb_build_object('tente', `
      + `${tente(`select public.refaire_devis(${q(D)}::uuid, ${q(identifiant(g.args.nouveau))}::uuid)`)})`);
  } else if (g.geste === 'contenu') {
    /* 2c-5b : la version telle que le téléphone l'ouvre — sa ligne entière,
       puis ses lignes dans l'ordre de la page (`ordre`, puis `id`). */
    s += commeClient(g.acteur);
    s += ligneDeSortie(n, `jsonb_build_object('jour', ${jourDeParisEnSql()}, 'devis', (select to_jsonb(d) from public.devis d where d.id = ${q(D)}), `
      + `'lignes', (select coalesce(jsonb_agg(to_jsonb(l) order by l.ordre, l.id), '[]'::jsonb) from public.devis_lignes l where l.devis_id = ${q(D)}))`);
  } else if (g.geste === 'supprimer_client') {
    /* 2c-5b : la fiche du carnet supprimée par l'artisan ; la cascade vide le
       lien de chaque devis, validés compris (D3, D11). */
    s += commeClient(g.acteur);
    s += ligneDeSortie(n, `jsonb_build_object('tente', ${tente(`with w as (delete from public.clients where id = ${q(IDS.C1)} returning 1) `
      + 'select to_jsonb(count(*)) from w')})`);
  } else if (g.geste === 'remplir_demande') {
    /* 2c-5b : des brouillons VIDES de A sur la même demande, posés comme
       l'éditeur SQL les poserait (celle de P est bloquée : un client ne peut
       plus y rattacher un devis). `depuis` : là où commencent leurs
       identifiants, quand deux demandes sont remplies. */
    const depuis = g.args.depuis || 0;
    s += 'set local session_replication_role = replica;\n';
    s += `insert into public.devis (id, pro_id, source, quote_request_id, generation) select ('d7b00000-0000-4000-8000-0000000000' `
      + `|| lpad(to_hex(k), 2, '0'))::uuid, ${q(IDS.A)}, 'demande', ${q(identifiant(g.args.demande))}, 1 from generate_series(${depuis + 1}, ${depuis + g.args.nombre}) k;\n`;
    s += 'set local session_replication_role = origin;\n';
    s += ligneDeSortie(n, "jsonb_build_object('fait', true)");
  } else if (g.geste === 'perdre_demande') {
    /* 2c-5b : la demande n'est plus adressée à A, mais à B. */
    s += 'set local session_replication_role = replica;\n';
    s += `update public.quote_requests set professional_id = ${q(IDS.B)} where id = ${q(identifiant(g.args.demande))};\n`;
    s += 'set local session_replication_role = origin;\n';
    s += ligneDeSortie(n, "jsonb_build_object('fait', true)");
  } else {
    throw new Error(`geste inconnu : ${g.geste}`);
  }
  s += 'reset role;\n';

  s += g.avant ? 'rollback;\n' : 'commit;\n';
  suite += s;
});

/* ---------------------------------------------------------------------------
   LES BASES JETABLES : une base PRÉPARÉE (le prélude, le schéma deux fois,
   le décor), puis deux copies, une par passage de la suite — supprimées
   quoi qu'il arrive.
   --------------------------------------------------------------------------- */
const sorties = [];
const COPIES = [`${BASE}_1`, `${BASE}_2`];
psql(['-d', 'postgres', '-q', '-c', `drop database if exists ${BASE}`, '-c', `create database ${BASE}`]);
try {
  psql(['-d', BASE, '-q', '-f', join(RACINE, 'supabase', 'local-prelude.sql')]);
  psql(['-d', BASE, '-q', '-f', join(RACINE, 'supabase', 'schema.sql')]);
  psql(['-d', BASE, '-q', '-f', join(RACINE, 'supabase', 'schema.sql')]);
  psql(['-d', BASE, '-q'], decor);
  for (const copie of COPIES) {
    psql(['-d', 'postgres', '-q', '-c', `drop database if exists ${copie}`, '-c', `create database ${copie} template ${BASE}`]);
    sorties.push(psql(['-d', copie], suite));
    psql(['-d', 'postgres', '-q', '-c', `drop database if exists ${copie}`]);
  }
} finally {
  for (const copie of COPIES) psql(['-d', 'postgres', '-q', '-c', `drop database if exists ${copie}`]);
  psql(['-d', 'postgres', '-q', '-c', `drop database if exists ${BASE}`]);
}

/* ---------------------------------------------------------------------------
   UN PASSAGE → ses cas. Le numéro et l'année sont VÉRIFIÉS ici, puis réduits
   à leur forme.
   --------------------------------------------------------------------------- */
/* Le numéro que la base a rendu vaut `DEV-<année de Paris>-<rang sur
   quatre chiffres au moins>`, et sa date est là : vérifié AVANT d'être
   réduit à sa forme (figée dans `verifier-juge-sql`). */
function numeroDeLaBase(n, rendu, anneeDeParis) {
  const attendu = `DEV-${rendu.annee}-${String(rendu.rang).padStart(Math.max(4, String(rendu.rang).length), '0')}`;
  if (rendu.numero !== attendu || rendu.annee !== anneeDeParis || typeof rendu.remis_le !== 'string') {
    throw new Error(`geste ${n} : le numéro « ${rendu.numero} » n’est pas DEV-<année de Paris>-<rang> (année de Paris : ${anneeDeParis})`);
  }
  return rendu.numero;
}
const formeDuNumero = (t) => String(t).replace(/DEV-([0-9]{4})-([0-9]{4,})/g, (_, a, r) => `DEV-AAAA-${r}`);
/* 2c-5a — LES JOURS RELATIFS (CONTROLES-1) : un jour « AAAA-MM-JJ » rendu
   par la base devient `J`, `J-1`, `J+30`… par rapport au jour de Paris que
   la base a lu dans la MÊME transaction ; une date « JJ/MM/AAAA » d'une
   phrase aussi. Le fichier ne porte ainsi aucune date du jour : il ne
   change pas avec le calendrier. */
const joursDepuis = (jour, d) => {
  const [a, m, j] = String(jour).split('-').map(Number);
  const [b, n, k] = String(d).split('-').map(Number);
  return Math.round((Date.UTC(b, n - 1, k) - Date.UTC(a, m - 1, j)) / 86400000);
};
const relatif = (jour, d) => {
  if (d === null || d === undefined) return null;
  if (!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(String(d))) throw new Error(`un jour illisible rendu par la base : ${d}`);
  const k = joursDepuis(jour, d);
  return k === 0 ? 'J' : `J${k > 0 ? '+' : ''}${k}`;
};
const phraseRelative = (phrase, jour) => String(phrase)
  .replace(/([0-9]{2})[/]([0-9]{2})[/]([0-9]{4})/g, (_, j, m, a) => relatif(jour, `${a}-${m}-${j}`));
/* La note : une CHAÎNE `timestamptz` au format JSON de la base, en UTC, à
   la microseconde au plus, ses zéros de fin retirés (écart 3 du
   constructeur 1) — vérifiée, puis réduite à « note ». */
const noteDeLaBase = (n, note) => {
  if (!/^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}([.][0-9]{1,6})?[+]00:00$/.test(String(note))
    || /[.][0-9]*0[+]/.test(String(note))) {
    throw new Error(`geste ${n} : la note « ${note} » n’a pas la forme que la base rend`);
  }
  return 'note';
};
/* 2c-5b — LES DEUX LIENS DE VERSION, réduits : l'identifiant par son nom, le
   numéro par sa forme, le jour RELATIF. Les clés sont EXIGÉES : une clé de
   plus, ou de moins, rendue par la base ne se perd pas en silence. */
function exigerLesCles(n, quoi, objet, cles) {
  const lues = objet && typeof objet === 'object' && !Array.isArray(objet) ? Object.keys(objet).sort() : null;
  if (JSON.stringify(lues) !== JSON.stringify(cles)) {
    throw new Error(`geste ${n} : ${quoi} rend les clés ${JSON.stringify(lues)}, attendu ${JSON.stringify(cles)}`);
  }
}
const CLES_D_UN_LIEN = { version_plus_recente: ['id', 'jour', 'numero', 'statut'], fait_suite_a: ['existe', 'id', 'jour', 'numero'] };
const lienRelatif = (n, quoi, lien, jour) => {
  if (lien === null) return null;
  exigerLesCles(n, quoi, lien, CLES_D_UN_LIEN[quoi]);
  if (lien.numero !== null && !/^DEV-[0-9]{4}-[0-9]{4,}$/.test(lien.numero)) throw new Error(`geste ${n} : ${quoi}, le numéro « ${lien.numero} »`);
  const numero = lien.numero === null ? null : formeDuNumero(lien.numero);
  return quoi === 'version_plus_recente'
    ? { id: symbole(lien.id), numero, statut: lien.statut, jour: relatif(jour, lien.jour) }
    : { id: symbole(lien.id), numero, jour: relatif(jour, lien.jour), existe: lien.existe };
};
const ancienLu = (n, x) => {
  exigerLesCles(n, 'ancien', x, ['accepte', 'neuf', 'signature', 'urgences']);
  return { accepte: x.accepte, neuf: x.neuf, signature: x.signature, urgences: x.urgences };
};
/* 2c-5b — CE QU'UNE VERSION CONTIENT, aux noms de l'application et dans
   l'ordre de `COLONNES_DE_L_ENTETE` : les identifiants par leur nom, le numéro
   de l'ancien par sa forme, son jour relatif. `horloge` : le numéro
   d'écriture de l'en-tête couvre celui de chaque ligne (le téléphone écrit
   ensuite « lue + 1 »). Un devis qui ne se lit pas arrête le script. */
const contenuDe = (n, r) => {
  if (!r.devis || !Array.isArray(r.lignes)) throw new Error(`geste ${n} : la version ne se lit pas`);
  const lue = (c, brut) => {
    if (brut === undefined) throw new Error(`geste ${n} : la colonne ${colonne(c)} n’existe pas`);
    if (brut === null) return null;
    if (IDENTIFIANTS.has(c)) return Array.isArray(brut) ? brut.map(symbole) : symbole(brut);
    if (c === 'remplaceNumero') return formeDuNumero(brut);
    if (c === 'remplaceJour') return relatif(r.jour, brut);
    return brut;
  };
  const lire = (colonnes, ligne) => Object.fromEntries(Object.keys(colonnes).map((c) => [c, lue(c, ligne[COLONNE[c]])]));
  return {
    entete: lire(COLONNES_DE_L_ENTETE, r.devis),
    lignes: r.lignes.map((l) => lire(COLONNES_D_UNE_LIGNE, l)),
    horloge: r.lignes.every((l) => l.generation <= r.devis.generation),
  };
};
/* L'objet « rangement », dans un ORDRE de clés FIXE (celui de
   `rangement_de`, 57.1 — la base range les clés d'un jsonb à sa façon), ses
   jours relatifs, sa note réduite. Les jumeaux sont réduits de la même
   façon par `verifier-devis`. */
const rangementRelatif = (n, rg, jour) => {
  if (!rg || typeof rg !== 'object' || rg.jour !== jour) throw new Error(`geste ${n} : un rangement sans le jour de la transaction`);
  const s = rg.suite;
  return {
    zone: rg.zone,
    jour: relatif(jour, rg.jour),
    jour_du_devis: relatif(jour, rg.jour_du_devis),
    fin_validite: relatif(jour, rg.fin_validite),
    zone_sans_reponse: rg.zone_sans_reponse,
    suite: s ? { suite: s.suite, accord_le: relatif(jour, s.accord_le), accord_moyen: s.accord_moyen, note_le: noteDeLaBase(n, s.note_le),
      accord_tardif: s.accord_tardif } : null,
    version_plus_recente: lienRelatif(n, 'version_plus_recente', rg.version_plus_recente, jour),
    fait_suite_a: lienRelatif(n, 'fait_suite_a', rg.fait_suite_a, jour),
    /* 2c-5b : ce que l'ancien avait et que la version n'a pas repris — la clé
       n'est là que quand l'ancien existe encore. */
    ...('ancien' in rg ? { ancien: ancienLu(n, rg.ancien) } : {}),
  };
};
const casDe = (sortieBrute) => {
  const lu = {};
  for (const l of sortieBrute.split('\n')) {
    const m = /^CAS[|]([0-9]+)[|](.*)$/.exec(l);
    if (m) {
      if (lu[m[1]]) throw new Error(`deux lignes pour le geste ${m[1]}`);
      lu[m[1]] = JSON.parse(m[2]);
    }
  }
  const annees = new Set();
  const jours = new Set();
  const lesCas = SUITE.map((g, k) => {
    const n = k + 1;
    const r = lu[n];
    if (!r) throw new Error(`le geste ${n} n’a rien rendu`);
    const c = { n, geste: g.geste, acteur: g.acteur };
    if (g.devis) c.devis = g.devis;
    if (g.args) c.args = g.args;
    if (g.geste === 'valider') {
      /* La paire LUE, par ses nombres : ce que l'application enverrait. */
      c.args = Object.fromEntries(Object.entries(g.args).map(([cle, v]) => [cle, v === LUE ? r.rendus[0][cle] : v]));
      c.faits = { motifs: r.motifs, rendus: r.rendus, blocage: !!(g.faits && g.faits.blocage),
        fichier: (g.faits && g.faits.fichier) || null };
    }
    if (g.geste === 'liste') {
      /* Les nombres des cases dans un ORDRE FIXE (celui de la liste) : la
         base range les clés d'un jsonb à sa façon. Une liste vide n'a pas de
         ligne, donc pas de nombres (`null`). */
      const totaux = r.totaux ? Object.fromEntries(['a_ranger', 'brouillon', 'en_attente', 'a_modifier', 'accepte', 'refuse', 'sans_suite']
        .map((z) => [z, r.totaux[z]])) : null;
      jours.add(r.jour);
      c.attendu = { liste: r.liste.map((x) => ({ devis: symbole(x.id), etat: x.etat, zone: x.zone,
        /* 2c-5b : les liens, seulement là où il y en a (les listes d'avant
           ne changent pas d'un caractère). */
        ...(x.plus ? { version_plus_recente: lienRelatif(n, 'version_plus_recente', x.plus, r.jour) } : {}),
        ...(x.avant ? { fait_suite_a: lienRelatif(n, 'fait_suite_a', x.avant, r.jour) } : {}) })), totaux };
      return c;
    }
    /* 2c-5a : la réponse notée et le rangement d'un devis. */
    if (g.geste === 'noter' || g.geste === 'changer' || g.geste === 'retirer' || g.geste === 'rangement') {
      jours.add(r.jour);
      const t = r.tente;
      if (t.code) {
        c.attendu = { ok: false, code: t.code, phrase: phraseRelative(t.phrase, r.jour) };
        if (t.code === 'OP035') c.attendu.detail = t.detail;
        return c;
      }
      if (g.geste === 'rangement') {
        c.attendu = { ok: true, rangement: rangementRelatif(n, t.rendu, r.jour) };
        return c;
      }
      if (!Array.isArray(t.rendu)) throw new Error(`geste ${n} : une écriture qui ne rend pas de liste`);
      c.attendu = { ok: true, lignes: t.rendu.length };
      if (g.geste !== 'retirer' && t.rendu.length === 1) {
        const l = t.rendu[0];
        noteDeLaBase(n, l.note_le);
        c.attendu.reponse = { suite: l.suite, accord_le: relatif(r.jour, l.accord_le), accord_moyen: l.accord_moyen };
      }
      return c;
    }
    /* 2c-5b : ce qu'une version contient, lu comme le téléphone le lit. */
    if (g.geste === 'contenu') {
      jours.add(r.jour);
      c.attendu = contenuDe(n, r);
      return c;
    }
    if (['poser_objet', 'retirer_objet', 'bloquer', 'poser_passe', 'remplir_demande', 'perdre_demande'].includes(g.geste)) {
      if (r.fait !== true) throw new Error(`geste ${n} : le décor n’a pas été posé`);
      c.attendu = { fait: true };
      return c;
    }
    /* La suppression d'un brouillon par la file (CODE-1) : rien de supprimé
       parce que le devis est VALIDÉ, c'est OP003 et la phrase de la base ;
       un brouillon supprimé, une ligne. Tout autre cas n'est pas modélisé :
       le script le refuse. */
    if (g.geste === 'ecrire' && g.args.quoi === 'devis' && g.args.action === 'supprimer') {
      const ts = r.tente;
      if (ts.code) throw new Error(`geste ${n} : la suppression d’un brouillon refusée (${ts.code}) n’est pas modélisée`);
      if (ts.rendu === 0 && r.statut === 'remis') {
        if (!r.refus || r.refus.code !== 'OP003') throw new Error(`geste ${n} : un devis validé, mais la base ne dit pas OP003`);
        c.attendu = { ok: false, code: r.refus.code, phrase: r.refus.phrase };
        return c;
      }
      if (ts.rendu !== 1 || r.statut !== '') throw new Error(`geste ${n} : une suppression de brouillon que l’application ne sait pas dire`);
      c.attendu = { ok: true, lignes: 1 };
      return c;
    }
    const t = r.tente;
    if (t.code) {
      const phrase = formeDuNumero(t.phrase);
      if (phrase !== t.phrase) {
        const m = /DEV-([0-9]{4})-/.exec(t.phrase);
        if (Number(m[1]) !== r.annee_paris) throw new Error(`geste ${n} : le numéro de la phrase n’est pas de l’année de Paris`);
        annees.add(Number(m[1]));
      }
      c.attendu = { ok: false, code: t.code, phrase };
      /* 2c-5b : le détail d'OP036, celui que l'écran lit. */
      if (t.code === 'OP036') c.attendu.detail = t.detail;
      return c;
    }
    const rendu = t.rendu;
    if (g.geste === 'valider') {
      numeroDeLaBase(n, rendu, r.annee_paris);
      annees.add(rendu.annee);
      if (annees.size > 1) throw new Error('la suite a traversé le changement d’année à Paris : relancez le script');
      c.attendu = { ok: true, deja: rendu.deja, rang: rendu.rang, numeroForme: formeDuNumero(rendu.numero) };
    } else if (g.geste === 'refaire') {
      exigerLesCles(n, 'refaire_devis', rendu, ['existante', 'id', 'statut']);
      c.attendu = { ok: true, version: symbole(rendu.id), statut: rendu.statut, existante: rendu.existante };
    } else if (g.geste === 'ranger') {
      c.attendu = { ok: true, deja: rendu.deja, chemin: cheminSymbolique(rendu.chemin), octets: rendu.octets };
    } else {
      c.attendu = { ok: true, lignes: rendu };
    }
    return c;
  });
  if (jours.size > 1) throw new Error('la suite a traversé minuit à Paris : relancez le script');
  return lesCas;
};
const cas = casDe(sorties[0]);
const casBis = casDe(sorties[1]);

/* ---------------------------------------------------------------------------
   LES GARDES DE COUVERTURE (le procédé de 2b-5) : le script REFUSE de
   s'arrêter vert si une branche n'est pas atteinte.
   --------------------------------------------------------------------------- */
{
  const gardes = [];
  const garde = (quoi, ok) => { if (!ok) gardes.push(quoi); };
  const refus = (code, debut) => cas.some((c) => c.attendu && c.attendu.ok === false && c.attendu.code === code
    && c.attendu.phrase.startsWith(debut));
  garde('OP027 (le devis d’un autre, ou inventé)', refus('OP027', 'Ce devis n’existe pas'));
  garde('OP028 (une version que la base n’accepte pas)', refus('OP028', 'Cette version'));
  garde('OP030, un point', refus('OP030', 'Il manque encore 1 point'));
  garde('OP030, deux points', refus('OP030', 'Il manque encore 2 points'));
  garde('OP029 (une autre empreinte)', refus('OP029', 'Ce devis a changé'));
  garde('OP031 (un blocage)', refus('OP031', 'Ce devis est rattaché'));
  garde('OP032, le logo', refus('OP032', 'Votre logo'));
  garde('OP032, une attestation', refus('OP032', 'Un fichier que ce devis cite'));
  garde('OP003, déjà validé (n° …)', refus('OP003', 'Ce devis est déjà validé (n° DEV-AAAA-'));
  garde('OP003, le devis', refus('OP003', 'Ce devis est validé : il ne se modifie plus'));
  garde('OP003, ses lignes', cas.filter((c) => c.attendu && c.attendu.ok === false && c.attendu.code === 'OP003'
    && c.attendu.phrase.startsWith('Ce devis est validé : ses lignes')).length === 3);
  garde('OP034, pas validé', refus('OP034', 'Ce devis n’est pas validé'));
  garde('OP034, le document (un PNG, aucun objet, la borne + 1, un type avec un paramètre)', cas.filter((c) => c.attendu
    && c.attendu.code === 'OP034' && c.attendu.phrase.startsWith('Le document de ce devis')).length === 4);
  garde('« Supprimer ce brouillon » sur un devis validé : rien de supprimé, OP003 (CODE-1)', cas.some((c) => c.geste === 'ecrire'
    && c.args.quoi === 'devis' && c.args.action === 'supprimer' && c.attendu.ok === false && c.attendu.code === 'OP003'));
  garde('« Supprimer ce brouillon » sur un brouillon : supprimé (CODE-1)', cas.some((c) => c.geste === 'ecrire'
    && c.args.quoi === 'devis' && c.args.action === 'supprimer' && c.attendu.ok === true && c.attendu.lignes === 1));
  garde('une validation « déjà »', cas.some((c) => c.geste === 'valider' && c.attendu.ok && c.attendu.deja === true));
  garde('un rangement « déjà »', cas.some((c) => c.geste === 'ranger' && c.attendu.ok && c.attendu.deja === true));
  /* 2c-5b : 6, 7 et 8, les trois nouvelles versions validées — sans trou : le
     refus `ancien_accepte`, entre les deux premières, n'a pris aucun rang. */
  garde('les rangs 1, 2, 3, 4, 5, 6, 7, 8, jamais redonnés après trois suppressions, aucun de sauté',
    JSON.stringify(cas.filter((c) => c.geste === 'valider' && c.attendu.ok && !c.attendu.deja).map((c) => c.attendu.rang))
      === JSON.stringify([1, 2, 3, 4, 5, 6, 7, 8]));
  /* 2c-3b-4b (plan v2 §C.4) : ce que les seize gestes nouveaux prouvent. */
  const etatDe = (c, d) => ((c.attendu.liste || []).find((x) => x.devis === d) || {}).etat || null;
  const listeApres = (geste, d) => {
    const k = cas.findIndex((c) => c.geste === geste && c.devis === d && (geste !== 'poser_objet' || c.args.octets === PDF3.octets));
    return k >= 0 ? cas.slice(k + 1).find((c) => c.geste === 'liste' && c.acteur === 'A') || null : null;
  };
  const apresTaille = listeApres('poser_objet', 'D8');
  garde('la TAILLE seule change (le même eTag) : « à ranger »', !!apresTaille && etatDe(apresTaille, 'D8') === 'a_ranger');
  const apresRetrait = listeApres('retirer_objet', 'D8');
  garde('un objet retiré du stockage : « à ranger » (STO-1)', !!apresRetrait && etatDe(apresRetrait, 'D8') === 'a_ranger');
  garde('la borne haute de l’espace (10 485 760 octets) se range', cas.some((c) => c.geste === 'ranger' && c.attendu.ok
    && c.attendu.octets === PDF_MAX.octets));
  garde('un rangement « récrit » (une autre taille, le même nom : deja faux)', cas.filter((c) => c.geste === 'ranger' && c.devis === 'D8'
    && c.attendu.ok && c.attendu.deja === false).length >= 3);
  garde('OP029 puis un numéro sur le MÊME devis (le chemin « Refaire l’aperçu »)', cas.some((c, k) => c.geste === 'valider'
    && c.attendu.code === 'OP029' && cas.slice(k + 1).some((x) => x.geste === 'valider' && x.devis === c.devis && x.attendu.ok)));
  const etats = new Set(cas.filter((c) => c.geste === 'liste').flatMap((c) => c.attendu.liste.map((x) => x.etat)));
  garde('les trois états de la liste', ['a_ranger', 'brouillon', 'valide'].every((e) => etats.has(e)));
  garde('la borne de la liste (1, et 0 ramené à 1)', cas.filter((c) => c.geste === 'liste' && c.args.limite <= 1)
    .every((c) => c.attendu.liste.length === 1));
  garde('B ne voit aucun devis de A', cas.some((c) => c.geste === 'liste' && c.acteur === 'B' && c.attendu.liste.length === 0));
  garde('chaque validation de A lit au moins un rendu accepté', cas.filter((c) => c.geste === 'valider')
    .every((c) => Array.isArray(c.faits.rendus) && c.faits.rendus.length >= 1));
  /* 2c-5a (cahier §7.5) : les SEPT cases de la liste, chaque détail
     d'OP035, les trois contraintes, l'écriture tardive des deux côtés, le
     doublon, le droit de `note_le`, l'accord tardif, « À modifier » sur une
     validité finie, OP027 du rangement, et la cascade. */
  const zones = new Set(cas.filter((c) => c.geste === 'liste').flatMap((c) => c.attendu.liste.map((x) => x.zone)));
  for (const z of ['a_ranger', 'brouillon', 'en_attente', 'a_modifier', 'accepte', 'refuse', 'sans_suite']) {
    garde(`la case ${z} dans une liste`, zones.has(z));
  }
  garde('les nombres des cases d’une liste comptent chaque ligne rendue', cas.filter((c) => c.geste === 'liste' && c.attendu.liste.length)
    .every((c) => Object.values(c.attendu.totaux).reduce((x, y) => x + y, 0) >= c.attendu.liste.length
      && Object.keys(c.attendu.totaux).every((z) => c.attendu.totaux[z] >= c.attendu.liste.filter((x) => x.zone === z).length)));
  const op035 = (detail) => cas.some((c) => c.attendu && c.attendu.code === 'OP035' && c.attendu.detail === detail);
  for (const d of ['non_valide', 'non_range', 'avant', 'futur']) garde(`OP035 ${d}`, op035(d));
  garde('OP035 avant, la date du devis dans la phrase, relative (« le J » et « le J-40 »)',
    cas.some((c) => c.attendu.detail === 'avant' && c.attendu.phrase.includes('(le J)'))
    && cas.some((c) => c.attendu.detail === 'avant' && c.attendu.phrase.includes('(le J-40)')));
  for (const k of ['devis_suite_accord_check', 'devis_suite_check', 'devis_suite_moyen_check']) {
    garde(`la contrainte ${k}`, cas.some((c) => c.attendu.code === '23514' && c.attendu.phrase.includes(`"${k}"`)));
  }
  garde('une réponse notée deux fois : 23505', cas.some((c) => c.geste === 'noter' && c.attendu.code === '23505'));
  garde('`note_le` envoyée : 42501', cas.some((c) => c.geste === 'noter' && c.args.noteEnvoyee && c.attendu.code === '42501'));
  garde('changer avec une note ancienne : aucune ligne', cas.some((c) => c.geste === 'changer' && c.attendu.ok && c.attendu.lignes === 0));
  garde('retirer avec une note ancienne : aucune ligne', cas.some((c) => c.geste === 'retirer' && c.attendu.ok && c.attendu.lignes === 0));
  garde('retirer avec la note du moment : une ligne', cas.some((c) => c.geste === 'retirer' && c.attendu.ok && c.attendu.lignes === 1));
  garde('changer avec la note du moment : une ligne, la réponse rendue', cas.some((c) => c.geste === 'changer' && c.attendu.ok
    && c.attendu.lignes === 1 && c.attendu.reponse));
  garde('hors « accepté », la date et la façon vidées par la base', cas.some((c) => c.geste === 'noter' && c.args.suite !== 'accepte'
    && c.args.accord && c.attendu.ok && c.attendu.reponse.accord_le === null && c.attendu.reponse.accord_moyen === null));
  const rg = (z, f) => cas.some((c) => c.geste === 'rangement' && c.attendu.ok && c.attendu.rangement.zone === z && f(c.attendu.rangement));
  garde('un accord tardif : noté, « accepté », sinon « sans suite »', rg('accepte', (r) => r.suite && r.suite.accord_tardif === true
    && r.zone_sans_reponse === 'sans_suite'));
  garde('« à modifier » sur une validité finie (aucune version plus récente)', rg('a_modifier', (r) => /^J-/.test(r.fin_validite)));
  garde('« sans suite » sans réponse', rg('sans_suite', (r) => r.suite === null));
  garde('« en attente », la fin à J+30', rg('en_attente', (r) => r.fin_validite === 'J+30' && r.jour_du_devis === 'J'));
  garde('un brouillon : sa case, ni jour du devis ni fin', rg('brouillon', (r) => r.jour_du_devis === null && r.fin_validite === null));
  garde('OP027 du rangement (un autre, un devis inventé, un devis supprimé)', cas.filter((c) => c.geste === 'rangement'
    && c.attendu.code === 'OP027' && !/^V/.test(c.devis)).length === 3);
  garde('un accord le jour même de la fin de validité : PAS tardif', rg('accepte', (r) => r.suite && r.suite.accord_le === r.fin_validite
    && r.suite.accord_tardif === false));
  garde('un devis noté accepté dont le fichier a quitté le stockage : « à ranger », sa réponse gardée (banc N-S30)',
    rg('a_ranger', (r) => r.suite && r.suite.suite === 'accepte'));
  const derniere = cas.filter((c) => c.geste === 'liste' && c.acteur === 'A').pop();
  const dansLaCase = (z) => (derniere ? derniere.attendu.liste.filter((x) => x.zone === z).map((x) => x.devis) : []);
  garde('« en attente » porte deux fins différentes (P5 à J+20, P6 à J+25)', ['P5', 'P6'].every((d) => dansLaCase('en_attente').includes(d)));
  garde('« sans suite » porte deux fins différentes (P1 à J-10, P7 à J-30)', ['P1', 'P7'].every((d) => dansLaCase('sans_suite').includes(d)));
  /* 2c-5b (plan, étape 4) — LA COUVERTURE DE « FAIRE UNE NOUVELLE VERSION ».
     LES SIX détails d'OP036 sont joués ici, `lien_autre` et `demande_pleine`
     compris (le plan les laissait à l'essai 58, qui les tient aussi) ; les
     verrous, deux appuis simultanés, minuit à Paris et les droits restent à
     l'essai 58 et à ses deux procédures. */
  const refaits = cas.filter((c) => c.geste === 'refaire');
  const op036 = cas.filter((c) => c.attendu && c.attendu.code === 'OP036');
  for (const d of ['non_valide', 'accepte', 'blocage', 'demande_pleine', 'lien_autre']) {
    garde(`OP036 ${d}, par refaire_devis`, op036.some((c) => c.geste === 'refaire' && c.attendu.detail === d));
  }
  garde('OP036 ancien_accepte, à la validation : le numéro de l’ancien deux fois dans la phrase', op036.some((c) => c.geste === 'valider'
    && c.attendu.detail === 'ancien_accepte' && c.attendu.phrase.split('DEV-AAAA-').length === 3));
  garde('la même demande : bloquée, puis pleine ET bloquée, puis plus à vous (l’ordre des refus)',
    JSON.stringify(refaits.filter((c) => c.devis === 'P8').map((c) => c.attendu.detail)) === JSON.stringify(['blocage', 'demande_pleine', 'lien_autre']));
  garde('la demande pleine, sans blocage : le plafond seul', refaits.some((c) => c.devis === 'P13' && c.attendu.detail === 'demande_pleine'));
  garde('OP027 : le devis d’un autre et un devis inventé, la même phrase', refaits.some((c) => c.acteur === 'B' && c.attendu.code === 'OP027')
    && refaits.some((c) => c.devis === 'INVENTE' && c.attendu.code === 'OP027')
    && new Set(refaits.filter((c) => c.attendu.code === 'OP027').map((c) => c.attendu.phrase)).size === 1);
  garde('l’identifiant d’un autre devis : 23505', refaits.some((c) => c.attendu.code === '23505' && c.attendu.phrase.includes('"devis_pkey"')));
  garde('la version existante, avec un AUTRE identifiant : en brouillon, puis validée', ['brouillon', 'remis'].every((e) => refaits.some((c) => c.attendu.ok
    && c.attendu.existante === true && c.attendu.version !== c.args.nouveau && c.attendu.statut === e)));
  garde('la version existante passe avant « noté accepté »', refaits.some((c) => c.attendu.existante === true
    && (cas.slice(0, c.n - 1).filter((x) => x.geste === 'rangement' && x.devis === c.devis).pop() || { attendu: { rangement: {} } })
      .attendu.rangement.zone === 'accepte'));
  garde('V5 et V9 n’ont jamais existé', !cas.some((c) => c.attendu && (['V5', 'V9'].includes(c.attendu.version)
    || (c.attendu.liste || []).some((x) => ['V5', 'V9'].includes(x.devis)))) && cas.some((c) => c.devis === 'V5' && c.attendu.code === 'OP027'));
  {
    const i = cas.findIndex((c) => c.geste === 'valider' && c.attendu.detail === 'ancien_accepte');
    const j = cas.findIndex((c, k) => k > i && i >= 0 && c.geste === 'valider' && c.devis === cas[i].devis && c.attendu.ok);
    const avant = cas.slice(0, Math.max(i, 0)).filter((c) => c.geste === 'valider' && c.attendu.ok && !c.attendu.deja).pop();
    garde('ancien_accepte, puis la même version validée au rang SUIVANT : le refus n’en a pris aucun', j > 0 && !!avant
      && cas[j].attendu.rang === avant.attendu.rang + 1);
  }
  const lus = cas.filter((c) => c.geste === 'rangement' && c.attendu.ok).map((c) => ({ ...c.attendu.rangement, n: c.n, devis: c.devis }));
  for (const z of ['a_ranger', 'en_attente', 'a_modifier', 'accepte', 'refuse', 'sans_suite']) {
    for (const e of ['brouillon', 'remis']) {
      garde(`un ancien « ${z} », sa version « ${e} »`, lus.some((x) => x.zone === z && x.version_plus_recente && x.version_plus_recente.statut === e));
    }
  }
  garde('« à modifier », la validité finie : il y reste tant que la version est un brouillon, « sans suite » une fois qu’elle est validée',
    [['a_modifier', 'brouillon'], ['sans_suite', 'remis']].every(([z, e]) => lus.some((x) => x.zone === z && x.suite && x.suite.suite === 'a_modifier'
      && /^J-/.test(x.fin_validite) && x.version_plus_recente && x.version_plus_recente.statut === e)));
  garde('une version en brouillon n’a ni numéro ni jour ; validée, les deux', lus.filter((x) => x.version_plus_recente)
    .every((x) => (x.version_plus_recente.numero !== null) === (x.version_plus_recente.statut === 'remis')
      && (x.version_plus_recente.jour !== null) === (x.version_plus_recente.statut === 'remis')));
  garde('le milieu d’une chaîne : les deux liens à la fois', lus.some((x) => x.version_plus_recente && x.fait_suite_a));
  garde('l’ancien supprimé : son numéro et son jour restent, `existe` faux, `ancien` absent', lus.some((x) => x.fait_suite_a
    && x.fait_suite_a.existe === false && x.fait_suite_a.numero && x.fait_suite_a.jour && !('ancien' in x)));
  garde('`ancien` présent exactement quand l’ancien existe', lus.every((x) => ('ancien' in x) === !!(x.fait_suite_a && x.fait_suite_a.existe)));
  garde('`ancien.accepte` vrai, puis faux, sur la même version', lus.some((x) => x.ancien && x.ancien.accepte === true)
    && lus.some((x) => x.ancien && x.ancien.accepte === false));
  {
    /* À la création ET après le second appel : les MÊMES faits. */
    const i = cas.findIndex((c) => c.geste === 'refaire' && c.args.nouveau === 'V6' && c.attendu.existante === false);
    const j = cas.findIndex((c, k) => k > i && c.geste === 'refaire' && c.attendu.version === 'V6' && c.attendu.existante === true);
    const faits = (a, b) => cas.slice(a + 1, b).filter((c) => c.geste === 'rangement' && c.devis === 'V6').map((c) => JSON.stringify(c.attendu.rangement.ancien));
    const voulus = JSON.stringify({ accepte: false, neuf: true, signature: true, urgences: 2 });
    garde('ce que l’ancien avait et que la version n’a pas repris : à la création ET après le second appel', i >= 0 && j > i
      && faits(i, j).includes(voulus) && faits(j, cas.length).includes(voulus));
  }
  garde('« Non », « Dès le 8e jour » et une seule urgence : rien de perdu que la marque', lus.some((x) => x.ancien
    && JSON.stringify(x.ancien) === JSON.stringify({ accepte: false, neuf: false, signature: false, urgences: 1 })));
  const contenus = cas.filter((c) => c.geste === 'contenu').map((c) => ({ ...c.attendu, devis: c.devis }));
  const remplies = new Set(contenus.flatMap((x) => Object.keys(x.entete).filter((c) => x.entete[c] !== null)));
  garde('la copie remplit chaque colonne de l’en-tête, sauf le numéro et la date du « Oui » au neuf (l’essai 58 les tient)',
    JSON.stringify(Object.keys(COLONNES_DE_L_ENTETE).filter((c) => !remplies.has(c)))
      === JSON.stringify(['numero', 'chantierNeufConsoLe']));
  garde('« Oui » s’efface, « Non » reste : le bâtiment neuf et « À la signature »', contenus.some((x) => x.devis === 'V6'
    && x.entete.chantierNeufConso === null && x.entete.acompteALaSignature === null)
    && contenus.some((x) => x.devis === 'V7' && x.entete.chantierNeufConso === false && x.entete.acompteALaSignature === false));
  garde('aucune ligne d’une version n’est urgente', contenus.every((x) => x.lignes.every((l) => l.urgence === false)));
  garde('les lignes dans l’ordre de la page, renumérotées', contenus.some((x) => x.devis === 'V6'
    && JSON.stringify(x.lignes.map((l) => [l.ordre, l.type])) === JSON.stringify([[1000, 'piece'], [2000, 'poste'], [3000, 'poste'], [4000, 'option'], [5000, 'reserve']])));
  garde('une réduction et un acompte, dans les deux formes, et leurs effectifs', contenus.some((x) => x.entete.remiseCentiemes && x.entete.remiseHtCentimes > 0
    && x.entete.acompteCentiemes && x.entete.acompteTtcCentimes > 0) && contenus.some((x) => x.entete.remiseCentimes && x.entete.remiseHtCentimes > 0
    && x.entete.acompteCentimes && x.entete.acompteTtcCentimes > 0));
  garde('la première écriture du téléphone (« lue + 1 ») passe ; le numéro d’un brouillon neuf : OP015', cas.some((c) => c.geste === 'ecrire'
    && c.args.generation === 'lue+1' && c.attendu.ok && c.attendu.lignes === 1) && cas.some((c) => c.geste === 'ecrire' && c.attendu.code === 'OP015'));
  garde('la fiche client supprimée : la version naît sans client', contenus.some((x) => x.entete.clientId === null) && contenus.some((x) => x.entete.clientId === 'C1'));
  garde('un ancien refusé se refait, et la version d’un ancien refusé se valide', refaits.some((c) => c.devis === 'P5' && c.attendu.existante === false)
    && lus.some((x) => x.devis === 'P5' && x.zone === 'refuse' && x.version_plus_recente && x.version_plus_recente.id === 'V11')
    && lus.some((x) => x.devis === 'V1' && x.zone === 'refuse' && x.version_plus_recente && x.version_plus_recente.statut === 'remis'));
  garde('l’ancien noté accepté entre-temps : le brouillon s’écrit encore', cas.some((c, k) => c.geste === 'ecrire' && c.devis === 'V7'
    && c.args.quoi === 'devis' && c.attendu.ok && c.attendu.lignes === 1
    && cas[k + 1].geste === 'rangement' && cas[k + 1].devis === 'V7' && cas[k + 1].attendu.rangement.ancien.accepte === true));
  garde('la demande, l’urgence et l’origine de l’ancien sont copiées', contenus.some((x) => x.entete.source === 'demande'
    && x.entete.quoteRequestId === 'QB' && x.entete.sosRequestId === 'SB'));
  garde('une version en brouillon supprimée : plus de lien, et l’ancien se refait', cas.some((c, k) => c.geste === 'ecrire' && c.devis === 'V4' && c.attendu.ok
    && lus.some((x) => x.n > k && x.devis === 'P3' && x.version_plus_recente === null)
    && cas.slice(k + 1).some((x) => x.geste === 'refaire' && x.devis === 'P3' && x.attendu.existante === false)));
  garde('la liste porte les deux liens', ['version_plus_recente', 'fait_suite_a'].every((l) => cas.some((c) => c.geste === 'liste'
    && c.attendu.liste.some((x) => x[l]))));
  if (gardes.length) throw new Error(`branches non atteintes : ${gardes.join(' | ')}`);
}

const LISEZ_MOI = 'Engendré par scripts/generer-cas-validation.mjs : ce que valider_devis (schema.sql, section 55.7), '
  + 'ranger_le_document (56.3), mes_devis_en_liste (57.6) et les déclencheurs qui figent un devis validé (55.5) rendent, sur une SUITE '
  + 'de gestes jouée l’un après l’autre par la VRAIE base (le décor de l’essai 55 en superutilisateur ; les devis, les validations, '
  + 'les écritures, les rangements et les listes par le chemin d’un client, session en UTC). Chaque cas : { n, geste, acteur, devis '
  + '(symbolique), args, faits (pour une validation : le nombre de points et les rendus acceptés LUS dans la base, un blocage ou un '
  + 'fichier absent DÉCLARÉS par le geste), attendu (un refus : son code et sa phrase ; une validation : deja, rang et la FORME du '
  + 'numéro ; un rangement : deja, chemin symbolique, octets ; une écriture : le nombre de lignes ; une liste : les devis, leur '
  + 'état et leur case, dans l’ordre, et les nombres des sept cases). DEPUIS 2c-5a : la réponse notée (devis_suites, section 57 : '
  + 'noter, changer, retirer — une note se nomme et se reprend par son nom), le rangement d’un devis (rangement_du_devis, 57.5) et '
  + 'sept devis validés dans le passé (poser_passe, le chemin de l’éditeur SQL) ; une réponse : sa suite, le jour de l’accord et sa '
  + 'façon ; un refus OP035 : son détail. DEPUIS 2c-5b : « Faire une nouvelle version » (refaire_devis, section 58) — refaire (la version '
  + 'rendue, son état, existante ; un refus OP036 : son détail), les deux liens du rangement et de la liste, la clé ancien (ce que la version '
  + 'n’a pas repris), et contenu (l’en-tête et les lignes d’une version, aux noms de l’application). Les jours sont RELATIFS au jour de Paris de la transaction (J, J-1, J+30) : aucune date en '
  + 'clair. Aucun numéro ni aucune année en clair, aucun horodatage, aucun identifiant réel. verifier-devis (les '
  + 'jumeaux rejoués) rejoue la suite sur les jumeaux de src/data/devis-demo.js et exige la même issue, geste par geste. À relancer '
  + 'et commiter dès que l’une de ces fonctions ou les jumeaux changent.';
const texte = `{"_lisez_moi": ${JSON.stringify(LISEZ_MOI)},\n"cas": [\n${cas.map((c) => JSON.stringify(c)).join(',\n')}\n]}\n`;

/* LA STABILITÉ : deux passages, un seul texte. */
if (casBis.map((c) => JSON.stringify(c)).join(',\n') !== cas.map((c) => JSON.stringify(c)).join(',\n')) {
  console.error('✘ deux passages rendent deux textes : une issue dépend d’un tirage ou de l’horloge.');
  process.exit(1);
}

/* LA GARDE D'ÉCRITURE : aucun horodatage, aucun numéro, aucune année en
   clair, aucun identifiant réel. */
{
  const ecarts = [];
  if (/[0-9]{4}-[0-9]{2}-[0-9]{2}[T ][0-9]{2}:[0-9]{2}/.test(texte)) ecarts.push('un horodatage');
  if (/DEV-[0-9]{4}-/.test(texte)) ecarts.push('un numéro en clair');
  /* 2c-5a (CONTROLES-1) : aucune date, ni « AAAA-MM-JJ » ni « JJ/MM/AAAA » —
     les jours sont relatifs (`J`, `J-1`…). */
  if (/[0-9]{4}-[0-9]{2}-[0-9]{2}/.test(texte)) ecarts.push('une date AAAA-MM-JJ');
  if (/[0-9]{2}[/][0-9]{2}[/][0-9]{4}/.test(texte)) ecarts.push('une date JJ/MM/AAAA');
  if (Object.values(IDS).some((id) => texte.includes(id))) ecarts.push('un identifiant réel');
  if (ecarts.length) {
    console.error(`✘ le fichier porterait ${ecarts.join(', ')} : réduisez-le à sa forme.`);
    process.exit(1);
  }
}

if (VERIFIER) {
  let actuel = '';
  try { actuel = readFileSync(SORTIE, 'utf8'); } catch { /* absent : écart */ }
  if (actuel !== texte) {
    console.error('✘ supabase/cas-validation.json ne correspond plus à ce que la base rend : relancez '
      + '`node scripts/generer-cas-validation.mjs`, relisez le diff, et commitez-le.');
    process.exit(1);
  }
  console.log(`✔ supabase/cas-validation.json correspond à ce que la base rend (${cas.length} cas)`);
} else {
  writeFileSync(SORTIE, texte);
  console.log(`${cas.length} cas écrits dans supabase/cas-validation.json`);
}
