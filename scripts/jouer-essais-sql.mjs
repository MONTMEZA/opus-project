/**
 * LES ESSAIS SQL, JOUÉS TOUT SEULS — étape 2c-E (26/11/2026).
 *
 *   npm run essais-sql                         tout, sur une grappe neuve
 *   npm run essais-sql -- essais-section-49 …  seulement ceux-là (il le dit)
 *   npm run essais-sql -- --sorties <dossier>  garder les sorties brutes là
 *   npm run essais-sql -- --figer <nom> …      réécrire l'oracle de ces essais
 *   npm run essais-sql -- --figer --oracle     tout refiger, quand L'ORACLE change
 *   npm run essais-sql -- --figer --accepter-la-perte <nom>
 *                                              figer un essai qui a perdu TOUS ses refus,
 *                                              ses valeurs ou ses cas (à dire dans le commit)
 *   npm run essais-sql -- --comme-github       rejouer depuis un clone propre de HEAD (complet)
 * Sous CI (GitHub), le passage est COMPLET : aucun nom d'essai n'y est accepté.
 *
 * POURQUOI IL MANQUAIT
 * --------------------
 * Les fichiers `supabase/essais-*.sql` ne tournaient qu'à la main, et on les
 * jugeait en comparant leur sortie à « un relevé d'avant » que personne ne
 * gardait. `npm run verifier` ne joue aucun SQL. Ce que ça a coûté, écrit
 * dans CLAUDE.md : la garde de 49.6 ter neutralisée laissait l'essai à 2
 * erreurs au lieu de 4, sans un seul « f » ; sept fichiers d'essais cassés
 * pendant DEUX JOURS par un verrou d'une autre section, sans que rien ne
 * rougisse. Et à partir de 2c-3, un devis remis est FIGÉ : une régression de
 * la base y deviendrait définitive.
 *
 * CE QU'IL FAIT, DANS L'ORDRE
 * ---------------------------
 *  1. la LISTE FERMÉE (plus bas) est comparée à ce qui existe sur le disque :
 *     un essai ajouté demain qui n'est rangé nulle part fait rougir, et tout
 *     `.sql` qui ressemble à un essai, à toute profondeur de `supabase/` ;
 *  2. il crée SA grappe PostgreSQL 16 (`initdb` dans un dossier temporaire,
 *     une socket privée, aucun port TCP, aucun mot de passe), et la détruit à
 *     la fin. Sur une interruption, PAS tout de suite : Ctrl+C n'arrête que
 *     l'essai en cours, la grappe part après les essais qui restent ; et un
 *     SIGHUP (le terminal fermé) ou un SIGKILL la laisse dans /tmp, serveur
 *     compris (relecture de 2c-E, M3 : docs/A-FAIRE.md). Une grappe PARTAGÉE garde les rôles
 *     et leurs attributs d'un passage à l'autre : mesuré par la critique du
 *     cahier, un prélude qui perdait `bypassrls` donnait 0 rouge sur la
 *     grappe du conteneur et 5 sur une grappe neuve. C'est aussi ce qui fait
 *     que GitHub joue EXACTEMENT ce que joue le conteneur de travail ;
 *  3. une base MODÈLE : le prélude, sa SONDE (un prélude qui accorde moins
 *     que la production fait passer des essais de sécurité pour la mauvaise
 *     raison — le défaut du 07/10), `schema.sql` deux fois ;
 *  4. chaque essai, l'un après l'autre, sur un clone neuf du modèle, jugé par
 *     son ORACLE (`supabase/essais-attendus/<essai>.txt`, engendré par
 *     `--figer`, jamais écrit à la main) ;
 *  5. le rattrapage du lot T, sur la base que la vraie base avait reçue ;
 *  6. la famille D, « deux sessions » (la concurrence, la requête tardive, le
 *     plafond par demande), que l'en-tête de l'essai 49 décrit ;
 *  7. les PARITÉS (la liste `PARITES`) : le `--verifier` de chaque générateur
 *     (aujourd'hui `generer-cas-remise`, qui juge `cas-remise.json`).
 *
 * CE QUE VEUT DIRE SON CODE DE SORTIE
 * -----------------------------------
 *   0  tout ce qui a été joué rend ce qu'il rendait ;
 *   1  un essai ne le rend plus, ou la liste, le prélude, le schéma ; et,
 *      sous CI, un passage qui n'a pas joué TOUTES les entrées ;
 *   2  les essais n'ont pas pu se jouer (pas de PostgreSQL 16, clone
 *      superficiel, mauvais réglage) : c'est la machine qu'on corrige.
 *
 * Il n'est PAS dans `npm run verifier` (son nom ne commence pas par
 * `verifier-`) : celui-ci doit passer partout, y compris sans base.
 * `verifier-atelier` lit la liste fermée exportée ici, sans rien lancer.
 */
import { spawn, spawnSync } from 'node:child_process';
import {
  chownSync, closeSync, existsSync, mkdirSync, mkdtempSync, openSync,
  readFileSync, readdirSync, realpathSync, rmSync, writeFileSync, appendFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ICI = fileURLToPath(import.meta.url);
const RACINE = join(dirname(ICI), '..');

/* La VERSION de l'oracle (critique M3). Elle est écrite dans chaque fichier
   d'attendus. Le jour où la façon de juger change (la normalisation, la
   signature d'une erreur), TOUS les attendus deviennent faux à la fois, et
   rien ne le dirait : on monte ce nombre, et `--figer --oracle` les refige
   d'un coup EN REFUSANT si le sens d'un seul a changé.
   Version 2 (26/11/2026, relecture de 2c-E, G1/M1/C1) : une date que
   l'essai ÉCRIT n'est plus jamais normalisée, et celles de la base ne le
   sont plus qu'à deux jours du passage (voir `normaliseur`). */
export const ORACLE = 2;
export const DOSSIER_ATTENDUS = 'supabase/essais-attendus';

/* ==========================================================================
   LA LISTE FERMÉE — chaque fichier `supabase/essais-*.sql` est ICI, ou dans
   HORS_LISTE avec sa raison. `verifier-atelier` (donc `npm run verifier`,
   sans base) rougit sinon, et ce script aussi. Le NOMBRE d'entrées est figé
   dans verifier-atelier (relecture de 2c-E, C10) : en sortir une se décide.

   Les champs d'une entrée :
     audit     l'essai écrit « (attendu : ERROR … / UPDATE 0 …) » dans ses
               titres : chaque annonce est revérifiée à chaque passage (M5) ;
     annonce   l'essai écrit lui-même son compte d'erreurs (« FIN — 79 refus
               attendus ») : le compte vu doit égaler le compte LU dans le
               fichier, à chaque passage (M5) ;
     exceptions  une colonne `…_attendu_…` dont le suffixe ne suit pas la
               convention, avec sa valeur exacte ;
     libres    une colonne qui n'est pas un verdict mais un « 1 qui rend le 0
               crédible » : jugée par une règle, masquée dans la sortie figée ;
     procedure l'essai ne se joue pas d'un seul `psql -f`.
   ========================================================================== */
export const ESSAIS = [
  { nom: 'essais-section-25', raison: 'le back-office : les deux files, le badge qui ne se décerne pas soi-même, le journal' },
  { nom: 'essais-section-27', raison: 'le référentiel côté administration : accepter une demande applique VRAIMENT les métiers' },
  { nom: 'essais-section-28', raison: 'les pièces jointes : lisibles des deux seules personnes de la conversation' },
  { nom: 'essais-section-29', raison: 'la Place des pros : le compteur public, le détail des réponses privé' },
  { nom: 'essais-section-31', raison: 'un compte d’artisan ne se crée plus à moitié ; le badge ne se décerne pas à la création' },
  { nom: 'essais-section-32', raison: 'le lieu d’une publication, hérité de la fiche quand l’application n’a pas pu le placer' },
  { nom: 'essais-section-33', raison: 'le fil filtré, tenu par la base, sans contourner le blocage' },
  { nom: 'essais-section-34', raison: '« c’est un conseil » : une étiquette, la signature de fil_filtre inchangée' },
  { nom: 'essais-section-35', raison: 'les vues : l’artisan voit combien, jamais qui' },
  { nom: 'essais-section-36', raison: 'le chantier : le verrou du texte laisse passer chantier_id, et rien d’autre' },
  { nom: 'essais-section-37', raison: 'la cloche : une notification mène à sa cible' },
  { nom: 'essais-section-38', raison: 'le journal de l’IA : la limite, et le revoke à TROIS rôles (le défaut du 07/10)' },
  { nom: 'essais-section-39', raison: 'le récit d’un chantier : la date posée par la base' },
  { nom: 'essais-section-40', raison: 'le nom de l’agent : un nom, pas une permission ; le compteur ne redescend pas' },
  { nom: 'essais-section-41', raison: 'le carnet de clients : privé, nettoyé par la base' },
  {
    nom: 'essais-section-43',
    raison: 'les portes : aucune fonction de déclencheur appelable, et les écritures passent encore',
    /* Le cas 2 COMPTE les fonctions de déclencheur (« il y en a bien, sinon
       l'essai 1 ne prouve rien ») : ce nombre monte à chaque déclencheur
       ajouté au schéma (56 → 60 en quatre lots, mesuré). Figé, il ferait
       rougir l'essai à chaque lot pour une raison qui n'en est pas une. */
    libres: { fonctions_de_declencheur: { regle: 'au moins une', test: (v) => Number(v) >= 1 } },
  },
  { nom: 'essais-section-44', raison: 'être professionnel ne se décide pas soi-même (OP004, OP005)', audit: true },
  { nom: 'essais-section-45', raison: 'le SIRET à l’inscription : la preuve, un SIREN par compte, la porte de secours', audit: true },
  { nom: 'essais-section-45-bis', raison: 'la réserve d’un SIREN survit au compte', audit: true },
  { nom: 'essais-section-46', raison: '« Mon entreprise » : ce qu’un devis remis imprimera' },
  { nom: 'essais-section-47', raison: 'les tarifs réunis : lus des particuliers connectés seulement' },
  {
    nom: 'essais-section-47-rattrapage',
    raison: 'le rattrapage du lot T, rejoué sur la base de d0560e8 : le seul essai d’une base « d’avant »',
    procedure: 'rattrapage-lot-t',
  },
  { nom: 'essais-section-48', raison: 'le n° de TVA : la preuve que seule la fonction écrit, la déclaration sur l’honneur' },
  {
    nom: 'essais-section-49',
    raison: 'le chiffrage : l’argent, les liens, l’horloge, les plafonds, le catalogue',
    annonce: { motif: /FIN — (\d+) refus attendus/ },
    /* Le seul suffixe qui DÉCRIT l'ordre au lieu de l'écrire (l'essai l'abrège
       lui-même pour ne montrer aucun OID). Renommer la colonne toucherait
       l'essai : 2c-E n'en touche aucun. */
    exceptions: {
      ordre_attendu_ri_puis_trg_recalcule_devis:
        'RI_ConstraintTrigger_c_… → RI_ConstraintTrigger_c_… → trg_recalcule_devis',
    },
  },
  {
    nom: 'essais-section-49-conditions',
    raison: 'réduction, acompte, validité : la répartition au plus fort reste',
    annonce: { motif: /EXACTEMENT (\d+) lignes « psql:… ERROR »/ },
  },
  {
    nom: 'essais-section-49-rattrapage',
    raison: 'la garde de 49.6 ter, qui ne se juge QUE par le compte de ses erreurs',
    annonce: { motif: /EXACTEMENT (\d+) lignes « psql:… ERROR », dont (\d+) « P0001/, codeCompte: 'P0001' },
  },
  { nom: 'essais-section-49-remise', raison: 'ce qui empêche la remise d’un devis : le cœur de 2c' },
  {
    nom: 'essais-section-49-instantane',
    raison: 'l’instantané d’un devis calculé par la base (2c-3a) : la garde, les filtres éprouvés par une enveloppe '
      + 'definer, le jour de Paris, les droits, les chemins de champs-instantane.json',
    annonce: { motif: /FIN — (\d+) refus attendus/ },
    audit: true,
  },
  {
    nom: 'essais-section-50',
    raison: 'la base de postes, et la parité de la clé de rapprochement',
    annonce: { motif: /FIN — (\d+) refus attendus/ },
  },
  { nom: 'essais-section-51a', raison: 'le stockage, et le badge suspendu', audit: true },
  { nom: 'essais-section-51b', raison: 'les demandes, le blocage, les partenariats, les réponses', audit: true },
  { nom: 'essais-section-51c', raison: 'les compteurs, les dates, la remise en avant', audit: true },
  { nom: 'essais-section-51d', raison: 'ce que chacun lit des autres, et l’export RGPD', audit: true },
  { nom: 'essais-section-54', raison: 'le logo des devis : un espace privé, la forme du nom, la présentation enregistrée (M2)', audit: true },
  {
    nom: 'essais-section-55',
    raison: 'la validation d’un devis (2c-3b-1) : le numéro, la photo figée, le figeage et ses portes, les refus OP027 à '
      + 'OP033, les barrières éprouvées par des copies dérivées, le jour de Paris à des instants fixés',
    annonce: { motif: /FIN — (\d+) refus attendus/ },
    audit: true,
  },
  {
    nom: 'essais-section-56',
    raison: 'le document d’un devis validé (2c-3b-3) : l’espace privé `devis` et ses trois règles, ranger le '
      + 'document (OP027, OP034, `deja`), « Mes devis » triés par la base et leur borne, la suppression en entier (Q2)',
    annonce: { motif: /FIN — (\d+) refus attendus/ },
    audit: true,
  },
  {
    nom: 'essais-section-57',
    raison: 'la réponse du client à un devis validé (2c-5a) : la fin de validité au jour de Paris, les bornes d’un accord, '
      + 'la règle des cases, la table devis_suites (RLS, droits de colonne, OP035 et ses détails, la date posée par la base), '
      + 'l’écriture tardive, le rangement d’un devis, « Mes devis » en cases et leurs vrais nombres, l’export',
    annonce: { motif: /FIN — (\d+) refus attendus/ },
    audit: true,
  },
  {
    nom: 'essais-section-58',
    raison: '« Faire une nouvelle version » (2c-5b) : deux anciens dont CHAQUE colonne est remplie, comparés d’après le '
      + 'catalogue, l’ancien jamais écrit, le jour de Paris, OP027 et les six détails d’OP036, une seule version, la seconde '
      + 'garde à la validation, la vie d’une version, l’horloge, la fiche et la liste, les gardes sans la RLS, le catalogue',
    annonce: { motif: /FIN — (\d+) refus attendus/ },
    audit: true,
  },
  { nom: 'essais-suppression-compte', raison: 'le chemin de sortie, que 2c-3 fera passer par des devis figés' },
];

/* Ce qui n'est PAS joué, et pourquoi. (Hors de `supabase/essais-*.sql`, et
   donc pas dans cette liste : `generer-cas-badge`, qui n'a pas de mode
   `--verifier` — l'ajouter toucherait un générateur dont la sortie est
   commitée, décision Q2 du cahier laissée au propriétaire ; la procédure D
   de l'essai 50, le verrou d'un étranger ; l'empreinte de TOUT Unicode de
   l'essai 50, une cinquantaine de secondes à rejouer à la main quand la table
   de la clé change.) */
export const HORS_LISTE = [
  {
    nom: 'essais-section-49-temoin',
    raison: 'un OUTIL, pas un essai : il pose un déclencheur qui dort 2 s pour la famille D '
      + '(la concurrence, procédure A) ; joué seul, il ne prouve rien. Ce script le pose lui-même.',
  },
];

/* Les PARITÉS : un générateur qui fait parler une VRAIE fonction de la base
   et range sa sortie dans un fichier commité, dont un contrôle fait tourner
   le miroir JavaScript. Chaque entrée porte son `script` (lancé ici avec
   `--verifier`) ET son `fichier` (ce que le générateur compare) : la
   plomberie — `jouerParite`, `pariteVersTexte`, `ceQuiNEstPasCommite` — ne
   nomme aucun générateur en dur (étape 0 de 2c-3a, CT-6 : elle était écrite
   pour UNE parité, et une seconde aurait nommé le mauvais fichier dans son
   message et le mauvais script dans l'en-tête de son oracle). */
export const PARITES = [
  {
    nom: 'parite-cas-remise',
    script: 'scripts/generer-cas-remise.mjs',
    fichier: 'supabase/cas-remise.json',
    raison: 'la moitié « base » de la parité du point de remise : la vraie fonction rejouée sur les '
      + 'situations de supabase/cas-remise.json, dont `verifier-devis` fait tourner le miroir',
  },
  /* 2c-3a (commit 2, cahier 2c-3a §5.1) : la seconde parité — la fonction de
     la base `instantane_du_devis` contre son miroir `faitsDuDevis`. */
  {
    nom: 'parite-cas-instantane',
    script: 'scripts/generer-cas-instantane.mjs',
    fichier: 'supabase/cas-instantane.json',
    raison: 'la moitié « base » de la parité de l’instantané : la vraie fonction rejouée sur les situations de '
      + 'supabase/cas-instantane.json, dont verifier-apercu fait tourner le miroir',
  },
  /* 2c-3b-4a (étape A, plan A.4) : la troisième parité — les fonctions de
     la base `valider_devis`, `ranger_le_document` et `mes_devis_en_liste`,
     jouées sur une SUITE de gestes, contre leurs jumeaux de démonstration
     (`devis-demo.js`). */
  {
    nom: 'parite-cas-validation',
    script: 'scripts/generer-cas-validation.mjs',
    fichier: 'supabase/cas-validation.json',
    raison: 'la moitié « base » de la parité de la validation : les vraies fonctions rejouées sur la suite de gestes de '
      + 'supabase/cas-validation.json (refus et phrases, « déjà », rangs, ordre et états de la liste ; la réponse notée ; '
      + '« Faire une nouvelle version »), dont verifier-devis fait tourner les jumeaux',
  },
];

/* La famille D (critique M1) : les procédures à DEUX sessions de l'en-tête
   de `essais-section-49.sql`. Leur oracle est en VALEURS, écrit ici : il ne
   dépend d'aucun relevé. */
export const PROCEDURES_A_DEUX = [
  { nom: 'concurrence-sans-temoin', titre: 'A, passage 2 : deux insertions simultanées dans le même devis' },
  { nom: 'concurrence-avec-temoin', titre: 'A, passage 4 : la même, la fenêtre élargie par le témoin' },
  { nom: 'requete-tardive', titre: 'B : une modification ancienne (n° 12) arrivée après la récente (n° 13)' },
  { nom: 'plafond-par-demande', titre: 'C : deux 20e devis sur la même demande, en même temps' },
  /* 2c-3b-1 (cahier 2c-3b v2, §3.10) : les quatre procédures de la
     validation, sur un décor À ELLES posé après celui de l'essai 49. */
  { nom: 'validation-meme-devis', titre: 'P1 : deux validations du MÊME devis — la seconde attend, puis « déjà », le même numéro' },
  { nom: 'validation-deux-devis', titre: 'P2 : deux devis de la même entreprise validés en même temps — les rangs 1 et 2' },
  { nom: 'validation-contre-ligne', titre: 'P3 : une ligne écrite pendant la validation, dans les deux ordres — la LIGNE refusée, avec sa phrase' },
  { nom: 'validation-contre-suppression', titre: 'P4 : la validation d’abord, contre la suppression du compte du même artisan — la suppression attend ; aucun interblocage' },
  /* La relecture de 2c-3b-1 (CON-1) : l'AUTRE ordre, que P4 ne jouait pas
     (son devis n'a aucun lien), s'interbloquait sur un devis LIÉ à une
     demande ou à une urgence reçue (40P01, mesuré). */
  { nom: 'validation-apres-suppression', titre: 'P4 b : la suppression du compte d’abord, sur un devis lié à une demande puis à une urgence — la validation attend, puis OP027 ; aucun interblocage' },
  /* 2c-5a (cahier 2c-5 v2, §4.11, T12) : l'ÉCRITURE TARDIVE d'une réponse du
     client, à deux sessions, sur le décor des procédures de la validation. */
  { nom: 'reponse-tardive', titre: 'R : deux écritures conditionnées sur le MÊME `note_le` — la seconde attend, puis ne touche rien (UPDATE 0, puis DELETE 0)' },
  /* 2c-5b (plan de 2c-5b, étape 2 ; ses corrections C1 à C3) : « Faire une
     nouvelle version » à deux sessions, sur le même décor. */
  { nom: 'refaire-deux-fois', titre: 'V : deux « nouvelle version » du MÊME devis à la fois, sur une demande à dix-neuf devis, puis sur un devis libre — la seconde attend, puis rend la MÊME version ; la première annulée, la seconde crée la sienne' },
  { nom: 'refaire-contre-suppression', titre: 'V 2 : l’ancien, puis le compte, supprimés PENDANT la copie, et le compte supprimé d’abord — l’un attend l’autre ; la version garde ses lignes ; aucun interblocage' },
];

/* --------------------------------------------------------------------------
   Les constantes de l'environnement
   -------------------------------------------------------------------------- */
const MAJEURE = 16;
/* Le schéma que la vraie base avait reçu au lot 0a, rejoué par le rattrapage
   du lot T. Son EMPREINTE git est écrite ici (critique m3) : une histoire
   récrite qui ferait pointer `d0560e8` ailleurs ne passerait pas en silence. */
const COMMIT_LOT_0A = 'd0560e8';
const BLOB_SCHEMA_LOT_0A = 'cb5efd1a69791f67db59eae86f1ac5c8b66acd0e';
/* Le plus long essai (50, la clé sous quatre collations) prend 80 s dans le
   conteneur : 600 s laissent sept fois sa durée à une machine plus lente. */
const DELAI_ESSAI_S = 600;
const DELAI_SESSION_S = 120;
const PORT = '5432';
/* La fenêtre des dates de la BASE, en jours autour du jour (UTC) du serveur
   au départ du passage — la règle et sa mesure sont dans `normaliseur`. */
export const FENETRE_JOURS = 2;

/* Les comptes et la demande de l'essai 49, qui sert de DÉCOR à la famille D. */
const D_A = 'a4900000-0000-4000-8000-00000000000a';
const D_QA = 'e4900000-0000-4000-8000-00000000a0a1';
const D_DEVIS = 'd4990000-0000-4000-8000-0000000000c1';
const D_LIGNE = 'f4990000-0000-4000-8000-0000000000c1';

/* 2c-3b-1 : le décor des procédures P1 à P4 de la validation, À ELLES. Le
   décor de l'essai 49 n'a aucun devis validable (OP030 partout), et le
   prototype réutilisait ses identifiants `a4900000…` : il aurait heurté ses
   propres lignes (critique m-5). Un artisan complet (« Mon entreprise » en
   franchise, une décennale et son fichier, des tarifs), un client et la
   réponse « à quel titre » donnée pour lui, trois brouillons complets dont la
   liste « Pour le remettre » est vide, un particulier, sa demande et son
   urgence acceptées. Le SIRET est FICTIF (000055020, clé de Luhn juste,
   absent de tous les essais). */
const V_A = 'a5510000-0000-4000-8000-00000000000a';
const V_P = 'a5510000-0000-4000-8000-00000000000e';
const V_C = 'c5510000-0000-4000-8000-0000000000c1';
const V_QA = 'e5510000-0000-4000-8000-00000000a0a1';
const V_SQ = 'e5510000-0000-4000-8000-00000000b0a1';
const V_D1 = 'd5510000-0000-4000-8000-0000000000d1';
const V_D2 = 'd5510000-0000-4000-8000-0000000000d2';
const V_D3 = 'd5510000-0000-4000-8000-0000000000d3';
/* 2c-5b : les identifiants que deux téléphones proposent pour la nouvelle
   version (procédures `refaire-…`). */
const V_N1 = 'd5510000-0000-4000-8000-0000000000f1';
const V_N2 = 'd5510000-0000-4000-8000-0000000000f2';
const DECOR_VALIDATION = [
  `insert into public.preuves_siret (siret, denomination, est_ei, forme_juridique, est_siege, tva, adresse, code_postal, commune, `
    + `statut_diffusion, maj_insee, source, expire_le, pour_email) values ('00005502000010', 'ESSAIS 55 PROCEDURES', false, '5499', `
    + `true, null, '1 RUE DE L ESSAI 13410 LAMBESC', '13410', 'LAMBESC', 'O', '2026-09-02', 'registre', now() + interval '1 hour', null)`,
  `insert into auth.users (id, email, raw_user_meta_data) values `
    + `('${V_A}', 'a-55p@exemple-opus.test', jsonb_build_object('type', 'pro', 'siret', '00005502000010', 'nom', 'A Procédures', `
    + `'entreprise', 'A Procédures', 'metiers', jsonb_build_array('macon'), 'ville', 'Lambesc (13)')), `
    + `('${V_P}', 'p-55p@exemple-opus.test', jsonb_build_object('type', 'particulier', 'nom', 'P Procédures', 'ville', 'Lambesc (13)'))`,
  `insert into public.clients (id, pro_id, type, nom, adresse, code_postal, ville) `
    + `values ('${V_C}', '${V_A}', 'particulier', 'Client des procédures', '4 rue de l''Essai', '13410', 'Lambesc')`,
  `insert into public.quote_requests (id, client_id, professional_id, metier, description, ville, budget, statut) `
    + `values ('${V_QA}', '${V_P}', '${V_A}', 'macon', 'Refaire la salle de bain', 'Lambesc', 'environ 2 000 €', 'accepte')`,
  `insert into public.sos_requests (id, client_id, professional_id, metier_key, probleme_key, statut) `
    + `values ('${V_SQ}', '${V_P}', '${V_A}', 'plomberie', 'fuite', 'acceptee')`,
  `insert into public.emetteur (pro_id, registre, greffe_ville, capital_centimes, telephone, email, regime_tva, mediateur_nom, `
    + `mediateur_adresse, mediateur_site, garantie_legale_texte, modalites_paiement_texte, modalites_execution_texte, reclamations_texte) `
    + `values ('${V_A}', 'rcs', 'Aix-en-Provence', 100000, '04 42 00 00 00', 'contact@exemple-opus.test', 'franchise', `
    + `'Médiateur d’essai', '1 rue de l’Essai, 13410 Lambesc', 'https://mediateur.exemple-opus.test', `
    + `'Garantie de parfait achèvement, biennale et décennale.', 'Paiement à réception de facture.', `
    + `'Travaux réalisés aux dates convenues.', 'Par écrit, réponse sous quinze jours.')`,
  `insert into public.tarifs_pro (pro_id, frais_deplacement_centimes) values ('${V_A}', 3500)`,
  `insert into public.emetteur_assurances (pro_id, nature, assureur_nom, assureur_coordonnees, couverture, attestation_chemin, `
    + `valide_jusquau) values ('${V_A}', 'decennale', 'Assureur d’essai', '1 rue de l’Essai, 13410 Lambesc', 'France métropolitaine', `
    + `'${V_A}/attestation.pdf', '2999-12-31')`,
  `insert into storage.objects (bucket_id, name, metadata) `
    + `values ('documents', '${V_A}/attestation.pdf', '{"size": 1234, "mimetype": "application/pdf"}')`,
  `insert into public.devis (id, pro_id, source, client_id, objet, lieu_adresse, lieu_code_postal, lieu_ville, delai_execution, `
    + `validite_jours, pour_qui, pour_qui_client, cout_devis_centimes, dechets_concerne, energie_travaux, generation) `
    + `select x, '${V_A}', 'manuelle', '${V_C}', 'Salle de bain', '4 rue de l''Essai', '13410', 'Lambesc', `
    + `'Dans les 30 jours suivant la signature', 30, 'consommateur', '${V_C}', 0, false, array['aucun'], 1 `
    + `from unnest(array['${V_D1}', '${V_D2}', '${V_D3}']::uuid[]) x`,
  `insert into public.devis_lignes (devis_id, ordre, type, designation, quantite_milliemes, unite, prix_unitaire_centimes, `
    + `taux_tva_centiemes, offert, generation) select x, 1000, 'poste', 'Ligne d’essai', 1000, 'forfait', 100000, 0, false, 2 `
    + `from unnest(array['${V_D1}', '${V_D2}', '${V_D3}']::uuid[]) x`,
].join(';\n');

/* ==========================================================================
   LA LISTE, COMPARÉE À CE QUI EXISTE — avant toute base
   ========================================================================== */
/* Tout fichier `.sql` qui RESSEMBLE à un essai, à toute profondeur de
   `supabase/`, sans tenir compte de la casse (relecture de 2c-E, C8) : un
   `essai-section-52.sql` (le singulier), un `Essais-….sql`, un `….SQL` ou un
   essai rangé dans un sous-dossier ne tournaient nulle part, et rien ne
   rougissait — même avec une division par zéro dedans. Seule la forme
   `supabase/essais-<nom>.sql` est jouée ; les autres sont des écarts.
   `verifier-atelier` appelle CETTE fonction au lieu d'en recopier le motif. */
function fichiersQuiRessemblentAUnEssai(racine) {
  const vus = [];
  const parcourir = (dossier, relatif) => {
    for (const e of readdirSync(dossier, { withFileTypes: true })) {
      const rel = relatif ? `${relatif}/${e.name}` : e.name;
      if (e.isDirectory()) parcourir(join(dossier, e.name), rel);
      else if (/^essais?/i.test(e.name) && /\.sql$/i.test(e.name)) vus.push(rel);
    }
  };
  parcourir(join(racine, 'supabase'), '');
  return vus.sort();
}

export function ecartsDeLaListe(racine = RACINE) {
  const ecarts = [];
  const ressemblent = fichiersQuiRessemblentAUnEssai(racine);
  for (const rel of ressemblent.filter((f) => !/^essais-[^/]*\.sql$/.test(f))) {
    ecarts.push(`Le fichier supabase/${rel} ressemble à un essai, mais il ne sera JAMAIS joué : seul un fichier `
      + '`supabase/essais-<nom>.sql` (directement dans supabase/, en minuscules) l’est. Renommez-le ou déplacez-le, '
      + 'puis rangez-le dans ESSAIS ou dans HORS_LISTE.');
  }
  const surLeDisque = ressemblent.filter((f) => /^essais-[^/]*\.sql$/.test(f)).map((f) => f.replace(/\.sql$/, ''));
  const dedans = new Set(ESSAIS.map((e) => e.nom));
  const dehors = new Set(HORS_LISTE.map((e) => e.nom));
  for (const nom of surLeDisque) {
    if (!dedans.has(nom) && !dehors.has(nom)) {
      ecarts.push(`Le fichier supabase/${nom}.sql n’est dans aucune liste : rangez-le dans ESSAIS `
        + `(scripts/jouer-essais-sql.mjs) puis \`npm run essais-sql -- --figer ${nom}\`, ou dans HORS_LISTE avec sa raison.`);
    }
  }
  for (const e of [...ESSAIS, ...HORS_LISTE]) {
    if (!surLeDisque.includes(e.nom)) ecarts.push(`L’entrée « ${e.nom} » de la liste n’a plus de fichier supabase/${e.nom}.sql.`);
    if (!e.raison) ecarts.push(`L’entrée « ${e.nom} » n’a pas de raison.`);
  }
  for (const nom of [...dedans].filter((n) => dehors.has(n))) ecarts.push(`« ${nom} » est à la fois dans la liste et hors de la liste.`);
  /* Une parité sans son script ou sans son fichier ferait nommer « undefined »
     au message et à l'en-tête de l'oracle (CT-6). */
  for (const p of PARITES) {
    for (const champ of ['nom', 'script', 'fichier', 'raison']) {
      if (typeof p[champ] !== 'string' || !p[champ]) ecarts.push(`La parité « ${p.nom ?? '(sans nom)'} » n’a pas de \`${champ}\`.`);
    }
  }
  const attendus = existsSync(join(racine, DOSSIER_ATTENDUS))
    ? readdirSync(join(racine, DOSSIER_ATTENDUS)).filter((f) => f.endsWith('.txt')).map((f) => f.replace(/\.txt$/, ''))
    : [];
  const doivent = [...ESSAIS.map((e) => e.nom), ...PARITES.map((p) => p.nom)];
  for (const nom of doivent) {
    if (!attendus.includes(nom)) {
      ecarts.push(`« ${nom} » n’a pas d’oracle (${DOSSIER_ATTENDUS}/${nom}.txt) : \`npm run essais-sql -- --figer ${nom}\`.`);
      continue;
    }
    const v = (readFileSync(join(racine, DOSSIER_ATTENDUS, `${nom}.txt`), 'utf8').match(/^oracle: (\d+)$/m) || [])[1];
    if (Number(v) !== ORACLE) {
      ecarts.push(`L’oracle de « ${nom} » est à la version ${v ?? '(aucune)'}, le script à la version ${ORACLE} : `
        + 'la façon de juger a changé — `npm run essais-sql -- --figer --oracle`, puis relire que seule la FORME a bougé.');
    }
  }
  for (const nom of attendus) if (!doivent.includes(nom)) ecarts.push(`Le fichier ${DOSSIER_ATTENDUS}/${nom}.txt n’a plus d’entrée dans la liste : un oracle orphelin.`);
  return ecarts;
}

/* ==========================================================================
   LA LECTURE D'UNE SORTIE DE PSQL — tout ce qui juge est ici, pur
   ========================================================================== */
const RE_UUID = /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi;
const RE_HORO = /\b(\d{4})-(\d{2})-(\d{2})[ T]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:[+-]\d{2}(?::?\d{2})?|Z)?/g;
const RE_JOUR = /\b(\d{4})-(\d{2})-(\d{2})\b/g;
const RE_JOUR_FR = /\b(\d{2})\/(\d{2})\/(\d{4})\b/g;
const RE_PREFIXE = /^psql:[^:\n]*:\d+: /;
const RE_MESSAGE = /^psql:[^:\n]*:\d+: (ERROR|WARNING|NOTICE|INFO|LOG|DEBUG\d?|FATAL|PANIC): {2}(.*)$/;
const RE_CHAMP = /^(DETAIL|HINT|QUERY|CONTEXT|STATEMENT|LOCATION|SCHEMA NAME|TABLE NAME|COLUMN NAME|DATATYPE NAME|CONSTRAINT NAME): {2}(.*)$/;
const RE_OUTIL = /^psql:[^:\n]*:\d+: (error|warning|fatal): |^psql: (error|warning|fatal)\b|server closed the connection|could not connect to server|connection to server .* failed/;
const RE_SEPARATEUR = /^-+(\+-+)*$/;
const RE_NOMBRE = /^ *[-+]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[-+]?\d+)?$/i;
const NUL = '∅';
const ESPACE = '␣';

/* Ce que l'essai écrit lui-même : ses titres (les `\echo '…'` LITTÉRAUX, une
   seule chaîne, ses '' rendus en '), sa dernière annonce, les UUID qu'il nomme
   (ils disent QUI : on les garde), ses DATES (elles disent quand : on les
   garde aussi, voir `normaliseur`), et les fichiers qu'il lit. `annexes` :
   le texte des fichiers de DONNÉES qu'il lit par `cat` (une date qui en vient
   est écrite par l'essai, tout autant). */
export function lireSource(texte, annexes = []) {
  const echos = [];
  for (const l of texte.split('\n')) {
    const m = l.match(/^\s*\\echo\s+'((?:[^']|'')*)'\s*$/);
    if (m) echos.push(m[1].replace(/''/g, '\''));
  }
  const fichiers = [];
  for (const m of texte.matchAll(/^\s*\\(i|ir|include|include_relative)\s+(\S+)/gm)) fichiers.push({ commande: m[1], chemin: m[2] });
  for (const m of texte.matchAll(/`cat\s+([^`\s]+)`/g)) fichiers.push({ commande: 'cat', chemin: m[1] });
  /* Les dates écrites telles quelles, par FORME : « 2026-10-15 » protège
     « 2026-10-15 » et tout horodatage de ce jour-là (« 2026-10-15 00:00:00+00 »,
     la même valeur rendue en timestamptz) ; « 30/10/2026 » protège
     « 30/10/2026 ». Le source entier est lu, commentaires compris : une date
     fixe que la base calcule (`'2026-10-12'::date + 8`) se garde en l'écrivant
     dans l'essai, un commentaire suffit (le refus de `--figer` le dit). */
  const tout = [texte, ...annexes].join('\n');
  const joursIso = new Set([...tout.matchAll(/\b(\d{4}-\d{2}-\d{2})\b/g)].map((m) => m[1]));
  const joursFr = new Set([...tout.matchAll(/\b(\d{2}\/\d{2}\/\d{4})\b/g)].map((m) => m[1]));
  return {
    texte,
    echos,
    titres: new Set(echos.filter((e) => e.trim() !== '')),
    derniere: echos.filter((e) => e.trim() !== '').pop() ?? null,
    uuidFixes: new Set((tout.match(RE_UUID) || []).map((u) => u.toLowerCase())),
    joursIso,
    joursFr,
    fichiers,
  };
}

/* Le nombre de jours entre deux dates du calendrier, par Date.UTC : une
   soustraction de deux `new Date()` traverserait un changement d'heure. */
const jourUtc = (a, m, j) => Date.UTC(Number(a), Number(m) - 1, Number(j)) / 86400000;

/* LA NORMALISATION : ce qui bouge d'un passage à l'autre SANS que rien
   n'ait changé. Un UUID tiré au hasard, et une date que la BASE pose
   (`now()`, `clock_timestamp()`, `current_date`).

   CE QUE L'ESSAI ÉCRIT N'EST JAMAIS NORMALISÉ (relecture de 2c-E, G1/M1/C1).
   La version 1 de l'oracle réduisait toute date à ±2 ANS de l'année du
   passage — y compris « 2026-10-15 » (la version des conditions que l'essai
   45 envoie) ou « 30/10/2026 » dans un titre. Deux défauts, mesurés : le
   01/01/2029, ces dates sortaient de la fenêtre et cinq essais rougissaient
   sur un dépôt immobile (45, 47, 49, 51c, suppression-compte) ; et
   aujourd'hui, une régression qui rendait « 2026-10-16 » à la place de
   « 2026-10-15 » restait VERTE à l'essai 45, la cellule valant `<jour>`
   dans les deux cas. Les titres, eux, ne passent plus du tout par ici
   (`analyser`) : c'est le texte de l'essai.

   LES DATES DE LA BASE : à DEUX JOURS au plus du jour UTC du serveur au
   départ du passage, pas à deux ans. Relevé le 26/11/2026 sur les 33
   essais : les dates que la base AFFICHE sont toutes à moins d'un jour —
   `now()`, `clock_timestamp()`, `prepare_le`, le journal de l'IA,
   `now() - interval '2 hours'` (33), et la date du jour dans deux fuseaux
   (49-remise : Kiritimati, à +14 h, et un fuseau à −11 h qui rend la
   veille). Les relatifs lointains (`now() - interval '400 days'`, 46 et
   49-remise) sont ÉCRITS en base, jamais affichés. Un jour couvre les
   fuseaux (−12 à +14 h), le second un passage qui traverse minuit. Plus
   large, la fenêtre masquerait une régression qui change une date fixe en
   une autre date proche (la contre-épreuve de M1).

   Et ce qui la rend sûre : `--figer` REFUSE une date de la sortie qui n'est
   ni écrite par l'essai ni proche du passage (`datesInexpliquees`). Une date
   qui dépendrait de `now()` sans être proche (`now() - 400 jours`) changerait
   chaque jour : elle ne peut donc pas entrer dans un oracle, et GitHub ne
   rougit pas un matin sur un dépôt immobile.

   Ce qui reste, et se dit : le jour où la base rend une date qui est AUSSI
   écrite, sous la même forme, dans le même essai — aujourd'hui toutes les
   dates écrites par les essais sont passées, sauf 2099 —, cette date n'est
   pas normalisée : `--figer` le refuse ce jour-là (« hier, aujourd'hui ou
   demain »), et un passage ordinaire ce jour-là rougirait, le lendemain non.

   `jour` : « AAAA-MM-JJ », le jour UTC du serveur au départ du passage. */
export function normaliseur(source, jour) {
  const [a0, m0, j0] = jour.split('-');
  const ref = jourUtc(a0, m0, j0);
  const proche = (a, m, j) => Math.abs(jourUtc(a, m, j) - ref) <= FENETRE_JOURS;
  return (s) => s
    .replace(RE_UUID, (u) => (source.uuidFixes.has(u.toLowerCase()) ? u : '<uuid>'))
    .replace(RE_HORO, (h, a, m, j) => (!source.joursIso.has(`${a}-${m}-${j}`) && proche(a, m, j) ? '<horodatage>' : h))
    .replace(RE_JOUR, (d, a, m, j) => (!source.joursIso.has(d) && proche(a, m, j) ? '<jour>' : d))
    .replace(RE_JOUR_FR, (d, j, m, a) => (!source.joursFr.has(d) && proche(a, m, j) ? '<jour>' : d));
}

/* Les dates qu'une sortie DÉJÀ normalisée porte encore et que l'essai n'écrit
   pas : elles ne sont pas proches du passage (sinon elles seraient devenues
   `<jour>`), et rien ne dit qu'elles sont fixes. `--figer` les refuse. Les
   titres sont exclus : c'est le texte de l'essai. */
export function datesInexpliquees(projection, titres, source) {
  const vues = new Set();
  projection.forEach((l, i) => {
    if (titres.has(i)) return;
    for (const m of l.matchAll(RE_HORO)) if (!source.joursIso.has(`${m[1]}-${m[2]}-${m[3]}`)) vues.add(m[0]);
    for (const m of l.replace(RE_HORO, '').matchAll(RE_JOUR)) if (!source.joursIso.has(m[0])) vues.add(m[0]);
    for (const m of l.matchAll(RE_JOUR_FR)) if (!source.joursFr.has(m[0])) vues.add(m[0]);
  });
  return [...vues];
}

/* Un message du serveur et ses champs. En mode verbeux, le bloc finit à
   `LOCATION:` (toujours le dernier) ; sans lui, aux champs nommés. */
function lireBloc(lignes, i) {
  const m = lignes[i].match(RE_MESSAGE);
  const niveau = m[1];
  let reste = m[2];
  let code = null;
  const c = reste.match(/^([0-9A-Z]{5}): (.*)$/);
  if (c) { [, code, reste] = c; }
  const champs = { MESSAGE: [reste] };
  let champ = 'MESSAGE';
  let finLocation = -1;
  if (code) {
    for (let k = i + 1; k < Math.min(lignes.length, i + 400); k++) {
      if (/^LOCATION: {2}/.test(lignes[k])) { finLocation = k; break; }
      if (RE_PREFIXE.test(lignes[k])) break;
    }
  }
  let j = i + 1;
  for (; j < lignes.length; j++) {
    const l = lignes[j];
    const f = l.match(RE_CHAMP);
    if (f) {
      champ = f[1];
      (champs[champ] ??= []).push(f[2]);
      if (champ === 'LOCATION') { j += 1; break; }
      continue;
    }
    if (/^LINE \d+: /.test(l) || /^ *\^ *$/.test(l)) { champ = 'LINE'; continue; }
    if (finLocation > j) { (champs[champ] ??= []).push(l); continue; }
    break;
  }
  return { niveau, code, champs, fin: j };
}

export function signature(bloc, norm) {
  const texte = (k) => norm(bloc.champs[k].join('\n')).replace(/\n/g, ' ⏎ ');
  /* Le message ENTIER (critique M4) : trois paires de refus du projet ne
     diffèrent qu'après leur 60e caractère — « Celle-ci » / « Cette ligne »
     (OP015), « pour ce devis » / « pour cette ligne » (OP016), les deux
     branches de la garde de 49.6 ter. Et pour un code du projet, son DETAIL
     et son HINT : c'est là que certains disent quel cas a mordu. */
  let sig = `${bloc.code ?? '—'} ${texte('MESSAGE')}`;
  if (bloc.code && (/^OP/.test(bloc.code) || bloc.code === 'P0001')) {
    for (const k of ['DETAIL', 'HINT']) if (bloc.champs[k]) sig += ` · ${k} : ${texte(k)}`;
  }
  return sig;
}

function lireTable(lignes, i, source) {
  const entete = lignes[i];
  const bornes = [];
  for (let k = 0; k < lignes[i + 1].length; k++) if (lignes[i + 1][k] === '+') bornes.push(k);
  const nb = bornes.length + 1;
  const parPositions = (s) => {
    const c = []; let d = 0;
    for (const b of bornes) { c.push(s.slice(d, b)); d = b + 1; }
    c.push(s.slice(d));
    return c;
  };
  /* On découpe sur « | » encadré d'espaces ; si le compte n'y est pas (un
     « | » dans une valeur), aux positions des « + » du trait. */
  const couper = (s) => {
    let c = s.split(' | ');
    let lisible = true;
    if (c.length !== nb) { c = parPositions(s); lisible = c.length === nb; }
    c[0] = c[0].replace(/^ /, '');
    return { cellules: c.map((x) => x.replace(/ +$/, '')), lisible };
  };
  const noms = couper(entete).cellules.map((x) => x.trim());
  const brutes = [];
  let j = i + 2;
  for (; j < lignes.length; j++) {
    const l = lignes[j];
    if (l === '' || /^\(\d+ rows?\)$/.test(l) || RE_PREFIXE.test(l) || source.titres.has(l)) break;
    brutes.push(couper(l));
  }
  /* psql aligne les NOMBRES à droite : leurs espaces de tête sont du
     bourrage. Une colonne dont toutes les cellules sont des nombres (ou
     NULL) est rognée des deux côtés, et une cellule NULL l'est toujours (dans
     une colonne numérique, psql l'aligne à droite elle aussi : mesuré, cinq
     `…_attendu_null` de l'essai 49) ; ailleurs, un espace de tête est du
     CONTENU — c'est exactement ce que juge un essai de rognage (critique G2). */
  const numerique = noms.map((_, k) => {
    const v = brutes.map((r) => r.cellules[k] ?? '').filter((x) => x.trim() !== '' && x.trim() !== NUL);
    return v.length > 0 && v.every((x) => RE_NOMBRE.test(x));
  });
  const rangees = brutes.map((r) => ({
    lisible: r.lisible,
    cellules: r.cellules.map((x, k) => (numerique[k] || x.trim() === NUL ? x.trim() : x)),
  }));
  /* Les noms tels qu'affichés pour la sortie figée ; en minuscules pour
     reconnaître une colonne jugée ou libre. */
  return { noms, cles: noms.map((n) => n.toLowerCase()), rangees, fin: j };
}

const visible = (s) => s.replace(/^ +/, (x) => ESPACE.repeat(x.length)).replace(/ {2,}/g, (x) => ESPACE.repeat(x.length));
const plat = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
/* La convention de l'en-tête de l'essai 50 : « LES VALEURS ATTENDUES SONT
   DANS LE NOM DES COLONNES ». `null` attend la cellule NULL (affichée ∅) ;
   `vide`, la chaîne vide ; le reste se compare sans casse ni accents. */
const SPECIAUX = { t: 't', f: 'f', true: 't', false: 'f', null: NUL, vide: '', tiret: '—', zero: '0' };

export function juger(nom, valeur, exceptions = {}) {
  if (Object.hasOwn(exceptions, nom)) return valeur === exceptions[nom];
  const m = nom.match(/_attendu_([a-z0-9_]+)$/);
  if (!m) return true;
  /* Un espace de tête, ou deux d'affilée, dans une cellule jugée : la règle
     floue des suffixes les effacerait (« Dupont » = «  Dupont  »). */
  if (/^ | {2}/.test(valeur)) return false;
  if (Object.hasOwn(SPECIAUX, m[1])) return valeur === SPECIAUX[m[1]];
  return plat(valeur) === m[1];
}

/* Une sortie entière : ses erreurs rattachées à leur cas, ses erreurs de
   l'OUTIL, ses cellules jugées, sa projection. */
export function analyser(texte, source, entree, norm) {
  const lignes = texte.replace(/\n$/, '').split('\n');
  const res = { erreurs: [], outil: [], cellules: [], ecarts: [], libres: [], illisibles: 0, projection: [], titres: new Set(), vues: new Set() };
  const exceptions = entree.exceptions || {};
  const libres = entree.libres || {};
  let cas = '(avant le premier titre)';
  for (let i = 0; i < lignes.length; i++) {
    const s = lignes[i];
    res.vues.add(s);
    /* Aucune ligne figée ne finit par un espace : un éditeur qui les retire à
       l'enregistrement ne doit pas pouvoir changer un oracle (ni `git diff
       --check` le signaler). Une dernière cellule VIDE se lit au « | » final. */
    /* Un titre est le TEXTE de l'essai : il ne passe pas par la normalisation
       (une date qu'il cite, un UUID qu'il nomme restent tels quels). On garde
       sa place dans la projection : les gardes de `--figer` ne le lisent pas. */
    if (source.titres.has(s)) { cas = s.replace(/ +$/, ''); res.titres.add(res.projection.length); res.projection.push(cas); continue; }
    if (i + 1 < lignes.length && RE_SEPARATEUR.test(lignes[i + 1]) && s.startsWith(' ') && !source.titres.has(lignes[i + 1])) {
      const t = lireTable(lignes, i, source);
      res.projection.push(t.noms.join(' | ').replace(/ +$/, ''), '----');
      for (const r of t.rangees) {
        if (!r.lisible && t.cles.some((n) => /_attendu_/.test(n))) res.illisibles += 1;
        res.projection.push(r.cellules.map((c, k) => (Object.hasOwn(libres, t.cles[k])
          ? `<libre : ${libres[t.cles[k]].regle}>` : visible(norm(c)))).join(' | ').replace(/ +$/, ''));
        r.cellules.forEach((c, k) => {
          const n = t.cles[k];
          if (Object.hasOwn(libres, n)) {
            res.libres.push(n);
            if (!libres[n].test(c)) res.ecarts.push(`la colonne libre « ${n} » vaut « ${c} » : la règle est « ${libres[n].regle} »`);
            return;
          }
          if (!/_attendu_[a-z0-9_]+$/.test(n)) return;
          res.cellules.push(`${n} = ${visible(norm(c))}`.replace(/ +$/, ''));
          if (!juger(n, c, exceptions)) res.ecarts.push(`la valeur \`${n}\` vaut « ${visible(c)} »`);
        });
      }
      i = t.fin - 1;
      continue;
    }
    if (RE_MESSAGE.test(s)) {
      const b = lireBloc(lignes, i);
      if (b.niveau === 'ERROR') {
        const sig = signature(b, norm).replace(/ +$/, '');
        res.erreurs.push({ cas, signature: sig });
        res.projection.push(`ERREUR ${sig}`);
      } else {
        res.projection.push(`${b.niveau} ${norm(b.champs.MESSAGE.join(' ⏎ '))}`.replace(/ +$/, ''));
        if (b.niveau === 'FATAL' || b.niveau === 'PANIC') res.outil.push(s);
      }
      i = b.fin - 1;
      continue;
    }
    if (RE_OUTIL.test(s)) { res.outil.push(s.replace(RE_PREFIXE, 'psql: ')); res.projection.push(norm(s.replace(RE_PREFIXE, 'psql: ')).replace(/ +$/, '')); continue; }
    if (/^Time: [\d.]+ ms/.test(s)) continue;
    res.projection.push(norm(s).replace(/ +$/, ''));
  }
  return res;
}

/* L'audit des annonces (critique M5) : un titre qui annonce « (attendu :
   … ERROR …) » montre une erreur avant le titre suivant ; un titre qui
   annonce « UPDATE 0 », « DELETE 1 », « INSERT 0 1 » le montre. Le titre,
   ici, c'est un `\echo` littéral qui commence par « --- », « === » ou
   « ##### » : l'en-tête d'un tableau commence aussi par des tirets (le piège
   du premier audit du cahier). */
export function auditer(texte, source) {
  const l = texte.split('\n');
  const debuts = [];
  l.forEach((s, i) => { if (source.titres.has(s) && /^(--- |=== |##### )/.test(s)) debuts.push(i); });
  let annoncees = 0;
  const ko = [];
  debuts.forEach((d, k) => {
    const m = l[d].match(/attendu\s*:\s*([^)]*)/i);
    if (!m) return;
    annoncees += 1;
    const att = m[1].split(/—|avant/)[0];
    const corps = l.slice(d + 1, debuts[k + 1] ?? l.length);
    const erreurAttendue = /\bERROR\b/.test(att);
    const erreurVue = corps.some((x) => /^psql:[^:\n]*:\d+: ERROR:/.test(x));
    if (erreurAttendue && !erreurVue) ko.push(`le cas « ${l[d]} » annonce une erreur, et n’en montre aucune`);
    if (!erreurAttendue && erreurVue) ko.push(`le cas « ${l[d]} » n’annonce pas d’erreur, et en montre une`);
    for (const tag of att.match(/\b(UPDATE|DELETE|INSERT 0) \d+\b/g) || []) {
      if (!corps.includes(tag)) ko.push(`le cas « ${l[d]} » annonce « ${tag} », que la sortie ne montre pas`);
    }
  });
  return { annoncees, ko };
}

/* ==========================================================================
   LE FICHIER D'ATTENDUS — du texte, pour qu'un diff se lise
   ========================================================================== */
const ENTETE_ATTENDUS = (nom, quoi) => [
  `# Ce que doit rendre ${quoi}, joué par \`npm run essais-sql\``,
  '# (scripts/jouer-essais-sql.mjs). ENGENDRÉ par',
  `# \`npm run essais-sql -- --figer ${nom}\` : ne s'écrit pas à la main. Un changement`,
  '# se relit dans le diff — [sortie] est la sortie de psql, normalisée, ligne à',
  '# ligne —, puis se commite avec sa raison. Le compte d’erreurs figé ici doit',
  '# rester celui que l’essai ANNONCE quand il en annonce un.',
];

function ecrirePartie(nom, r) {
  const o = [`[partie ${nom}]`, `erreurs: ${r.erreurs.length}`, `valeurs-jugees: ${r.cellules.length}`, '[erreurs]'];
  let cas = null;
  for (const e of r.erreurs) {
    if (e.cas !== cas) { o.push(`| @ ${e.cas}`); cas = e.cas; }
    o.push(`|   ${e.signature}`);
  }
  o.push('[valeurs]', ...r.cellules.map((c) => `| ${c}`), '[sortie]', ...r.projection.map((p) => (p === '' ? '|' : `| ${p}`)));
  return o;
}

export function lireAttendus(texte) {
  const res = { entete: {}, parties: {} };
  let partie = null;
  let bloc = null;
  for (const l of texte.split('\n')) {
    if (l.startsWith('#') || l === '') continue;
    let m;
    if ((m = l.match(/^\[partie (.+)\]$/))) { partie = { erreurs: [], valeurs: [], sortie: [], cles: {} }; res.parties[m[1]] = partie; bloc = null; continue; }
    if ((m = l.match(/^\[(erreurs|valeurs|sortie)\]$/))) { bloc = m[1]; continue; }
    if (l === '|' || l.startsWith('| ')) {
      const t = l === '|' ? '' : l.slice(2);
      if (bloc === 'sortie') partie.sortie.push(t);
      else if (bloc === 'valeurs') partie.valeurs.push(t);
      else if (bloc === 'erreurs') {
        if (t.startsWith('@ ')) partie.cas = t.slice(2);
        else partie.erreurs.push({ cas: partie.cas, signature: t.replace(/^ {2}/, '') });
      }
      continue;
    }
    if ((m = l.match(/^([a-z-]+): (.*)$/))) { (partie ? partie.cles : res.entete)[m[1]] = m[2]; }
  }
  return res;
}

/* La comparaison d'une partie à son oracle : UNE phrase par écart, qui dit
   où et quoi. */
export function comparer(nom, r, a) {
  const pb = [];
  if (r.erreurs.length !== a.erreurs.length || r.erreurs.some((e, i) => e.cas !== a.erreurs[i].cas || e.signature !== a.erreurs[i].signature)) {
    const k = r.erreurs.findIndex((e, i) => !a.erreurs[i] || e.cas !== a.erreurs[i].cas || e.signature !== a.erreurs[i].signature);
    const i = k >= 0 ? k : r.erreurs.length;
    const vu = r.erreurs[i];
    const fige = a.erreurs[i];
    const cas = (fige || vu).cas;
    pb.push(`${r.erreurs.length} erreur(s) au lieu de ${a.erreurs.length}. Premier écart, dans le cas « ${cas} » : `
      + `attendu « ${fige ? fige.signature : '(plus aucune erreur)'} », reçu « ${vu ? (vu.cas === cas ? vu.signature : `(aucune ici ; la suivante est au cas « ${vu.cas} »)`) : '(plus aucune erreur)'} ».`);
  }
  if (r.cellules.length !== a.valeurs.length) {
    pb.push(`${r.cellules.length} valeur(s) jugée(s) au lieu de ${a.valeurs.length} — l’essai s’est arrêté avant sa fin, ou des cas ont disparu.`);
  } else {
    const k = r.cellules.findIndex((c, i) => c !== a.valeurs[i]);
    if (k >= 0) pb.push(`la valeur jugée n° ${k + 1} a changé : attendu « ${a.valeurs[k]} », reçu « ${r.cellules[k]} ».`);
  }
  const k = r.projection.findIndex((p, i) => p !== a.sortie[i]);
  if (k >= 0 || r.projection.length !== a.sortie.length) {
    const i = k >= 0 ? k : Math.min(r.projection.length, a.sortie.length);
    pb.push(`la sortie a changé, ligne ${i + 1} : attendu « ${a.sortie[i] ?? '(fin de la sortie)'} », reçu « ${r.projection[i] ?? '(fin de la sortie)'} ». `
      + `Si c’est voulu : \`npm run essais-sql -- --figer ${nom}\`, relire le diff, commiter avec sa raison.`);
  }
  return pb;
}

/* ==========================================================================
   LA MACHINE : les programmes, la grappe, psql
   ========================================================================== */
class Environnement extends Error {}

const ENV_BASE = (() => {
  const env = {};
  /* Aucune variable PG* héritée : ce script ne parle qu'à SA grappe, jamais
     à une base que l'environnement désignerait (la vraie, par exemple). */
  for (const [k, v] of Object.entries(process.env)) if (!/^PG/.test(k) && k !== 'LANGUAGE' && k !== 'PSQLRC') env[k] = v;
  return Object.assign(env, { LC_ALL: 'C.UTF-8', LANG: 'C.UTF-8', PGTZ: 'UTC', PGCLIENTENCODING: 'UTF8', PSQLRC: '/dev/null' });
})();

function trouverPostgres() {
  const candidats = [process.env.PG_BIN, `/usr/lib/postgresql/${MAJEURE}/bin`];
  const pgc = spawnSync('pg_config', ['--bindir'], { encoding: 'utf8' });
  if (pgc.status === 0) candidats.push(pgc.stdout.trim());
  for (const dir of candidats.filter(Boolean)) {
    if (!['initdb', 'pg_ctl', 'psql', 'postgres'].every((b) => existsSync(join(dir, b)))) continue;
    const v = (spawnSync(join(dir, 'postgres'), ['--version'], { encoding: 'utf8' }).stdout || '').match(/\(PostgreSQL\) (\d+)\.(\d+)/);
    const c = (spawnSync(join(dir, 'psql'), ['--version'], { encoding: 'utf8' }).stdout || '').match(/\(PostgreSQL\) (\d+)\.(\d+)/);
    if (v && c && Number(v[1]) === MAJEURE && Number(c[1]) === MAJEURE) return { dir, version: `${v[1]}.${v[2]}` };
  }
  throw new Environnement(`PostgreSQL ${MAJEURE} est introuvable (ni PG_BIN, ni /usr/lib/postgresql/${MAJEURE}/bin, ni pg_config) : `
    + `installez-le (\`sudo apt-get install -y postgresql-${MAJEURE}\` sur Ubuntu). Les essais sont figés en ${MAJEURE} : une autre `
    + 'version majeure ne se joue pas en silence.');
}

class Grappe {
  constructor(pg) {
    this.pg = pg;
    this.enRoot = typeof process.getuid === 'function' && process.getuid() === 0;
    /* `/tmp` d'abord : le chemin d'une socket est borné à ~107 octets, et un
       TMPDIR très long la rendrait impossible. */
    const parent = existsSync('/tmp') ? '/tmp' : tmpdir();
    this.dossier = mkdtempSync(join(parent, 'opus-essais-sql-'));
    this.donnees = join(this.dossier, 'grappe');
    this.socket = join(this.dossier, 'sock');
    this.journal = join(this.dossier, 'serveur.log');
    mkdirSync(this.socket);
    if (this.socket.length > 90) throw new Environnement(`Le dossier temporaire ${this.socket} est trop long pour une socket.`);
    if (this.enRoot) {
      /* `initdb` refuse de tourner en root : le serveur tourne sous le compte
         système `postgres` (sur GitHub, sous `runner`, directement). */
      const id = spawnSync('id', ['-u', 'postgres'], { encoding: 'utf8' });
      const gid = spawnSync('id', ['-g', 'postgres'], { encoding: 'utf8' });
      if (id.status !== 0) {
        rmSync(this.dossier, { recursive: true, force: true });
        throw new Environnement('En root, il faut le compte système « postgres » pour faire tourner le serveur.');
      }
      for (const d of [this.dossier, this.socket]) chownSync(d, Number(id.stdout), Number(gid.stdout));
    }
    this.env = { ...ENV_BASE, PGHOST: this.socket, PGPORT: PORT, PGUSER: 'postgres', PGDATABASE: 'postgres', PATH: `${pg.dir}:${process.env.PATH || ''}` };
  }

  serveur(programme, args) {
    const bin = join(this.pg.dir, programme);
    const r = this.enRoot
      ? spawnSync('runuser', ['-u', 'postgres', '--', bin, ...args], { encoding: 'utf8', env: this.env, cwd: this.dossier })
      : spawnSync(bin, args, { encoding: 'utf8', env: this.env, cwd: this.dossier });
    return r;
  }

  demarrer() {
    const i = this.serveur('initdb', ['-D', this.donnees, '--locale=C.UTF-8', '--encoding=UTF8', '-U', 'postgres', '-A', 'trust', '--no-sync', '--no-instructions']);
    if (i.status !== 0) throw new Environnement(`initdb a échoué : ${(i.stderr || i.stdout).trim().split('\n').slice(-3).join(' / ')}`);
    /* Les réglages des essais, IMPOSÉS au serveur puis RELUS (critique m2) :
       ce qu'une session voit d'office ne dépend plus de la machine. `fsync`
       éteint : la grappe meurt avec le passage. */
    appendFileSync(join(this.donnees, 'postgresql.conf'), [
      '', '# --- scripts/jouer-essais-sql.mjs (étape 2c-E) ---',
      "listen_addresses = ''", `unix_socket_directories = '${this.socket}'`, `port = ${PORT}`,
      'fsync = off', 'synchronous_commit = off', 'full_page_writes = off',
      "timezone = 'UTC'", "log_timezone = 'UTC'", "lc_messages = 'C.UTF-8'",
      "datestyle = 'ISO, MDY'", "intervalstyle = 'postgres'", 'extra_float_digits = 1',
      'standard_conforming_strings = on', 'max_connections = 40',
      /* La compilation JIT ne change aucun résultat, mais elle dépend de la
         façon dont PostgreSQL a été construit (LLVM ou non) : éteinte, une
         machine ne diffère pas d'une autre par le temps qu'elle y passe —
         et trois essais mesurent des durées (49, 50, 51d). */
      'jit = off', '',
    ].join('\n'));
    const s = this.serveur('pg_ctl', ['-D', this.donnees, '-l', this.journal, '-w', '-t', '60', 'start']);
    if (s.status !== 0) {
      const fin = existsSync(this.journal) ? readFileSync(this.journal, 'utf8').trim().split('\n').slice(-4).join(' / ') : '';
      throw new Environnement(`le serveur n'a pas démarré : ${fin || (s.stderr || '').trim()}`);
    }
    this.demarre = true;
  }

  arreter() {
    if (this.demarre) this.serveur('pg_ctl', ['-D', this.donnees, '-m', 'immediate', '-w', 'stop']);
    this.demarre = false;
    rmSync(this.dossier, { recursive: true, force: true });
  }

  psql(args, { input, base = 'postgres' } = {}) {
    return spawnSync(join(this.pg.dir, 'psql'), ['-X', '-d', base, ...args], {
      cwd: RACINE, env: this.env, input, encoding: 'utf8', maxBuffer: 1 << 28,
    });
  }

  /* Une requête courte, dont on lit la réponse ; une erreur arrête tout. */
  requete(sql, base = 'postgres') {
    const r = this.psql(['-At', '-F', '\t', '-v', 'ON_ERROR_STOP=1', '-c', sql], { base });
    if (r.status !== 0) throw new Error(`requête refusée (${base}) : ${(r.stderr || '').trim()}\n  ${sql.slice(0, 200)}`);
    return r.stdout.replace(/\n$/, '');
  }

  /* Un fichier, sa sortie standard ET sa sortie d'erreur dans UN SEUL fichier,
     dans l'ordre : c'est l'ordre qui rattache une erreur à son cas. */
  jouer(base, fichier, sortie, { arret = false, verbeux = true, vars = {}, delai = DELAI_ESSAI_S } = {}) {
    const args = ['-X', '-d', base, '-v', `ON_ERROR_STOP=${arret ? 1 : 0}`];
    /* `VERBOSITY=verbose` donne à chaque erreur son code ; `SHOW_CONTEXT=never`
       retire le contexte PL/pgSQL, qui porte des n° de ligne de fonctions et
       bougerait à chaque retouche du schéma ; `null=∅` distingue NULL de la
       chaîne vide (critique G2 : « les blancs deviennent null » est un
       verdict de plusieurs sections). */
    if (verbeux) args.push('-v', 'VERBOSITY=verbose', '-v', 'SHOW_CONTEXT=never', '-P', `null=${NUL}`);
    else args.push('-q');
    for (const [k, v] of Object.entries(vars)) args.push('-v', `${k}=${v}`);
    args.push('-f', fichier);
    const fd = openSync(sortie, 'w');
    const t0 = Date.now();
    const r = spawnSync(join(this.pg.dir, 'psql'), args, {
      cwd: RACINE, env: this.env, stdio: ['ignore', fd, fd], timeout: delai * 1000, killSignal: 'SIGKILL',
    });
    closeSync(fd);
    return {
      code: r.status, duree: Date.now() - t0, delaiDepasse: r.error?.code === 'ETIMEDOUT',
      texte: readFileSync(sortie, 'utf8'),
    };
  }

  creerBase(nom, modele = null) {
    this.requete(modele
      ? `create database "${nom}" template "${modele}"`
      : `create database "${nom}" template template0 encoding 'UTF8' locale 'C.UTF-8'`);
  }

  supprimerBase(nom) {
    this.psql(['-q', '-c', `drop database if exists "${nom}" with (force)`]);
  }

  /* Une session de la famille D, en tâche de fond. */
  session(base, ordres, sortie) {
    return new Promise((fin) => {
      const args = ['-X', '-d', base, '-v', 'ON_ERROR_STOP=1', '-v', 'VERBOSITY=verbose'];
      for (const o of ordres) args.push('-c', o);
      const fd = openSync(sortie, 'w');
      const p = spawn(join(this.pg.dir, 'psql'), args, { cwd: RACINE, env: this.env, stdio: ['ignore', fd, fd] });
      const minuterie = setTimeout(() => p.kill('SIGKILL'), DELAI_SESSION_S * 1000);
      p.on('close', (code) => { clearTimeout(minuterie); closeSync(fd); fin({ code, texte: readFileSync(sortie, 'utf8') }); });
    });
  }
}

/* ==========================================================================
   LE MODÈLE : le prélude, sa sonde, le schéma deux fois
   ========================================================================== */
/* LA SONDE DU PRÉLUDE (critique G3, sabotage S7 du cahier). Un prélude qui
   accorde MOINS que la production fait passer des essais de sécurité pour la
   mauvaise raison : le 07/10, la section 38 passait au vert pendant que, sur
   la vraie base, n'importe qui pouvait appeler `enregistrer_appel_ia`. Ce que
   Supabase accorde d'office, vérifié AVANT le schéma (qui, lui, retire des
   droits par défaut à sa fin). */
const SONDE = [
  ['les fonctions nées dans public sont exécutables par anon, authenticated, service_role (Supabase les accorde d’office)',
    `select count(distinct a.grantee) = 3 from pg_default_acl d, aclexplode(d.defaclacl) a
      where d.defaclnamespace = 'public'::regnamespace and d.defaclrole = 'postgres'::regrole and d.defaclobjtype = 'f'
        and a.privilege_type = 'EXECUTE' and a.grantee in ('anon'::regrole, 'authenticated'::regrole, 'service_role'::regrole)`],
  ['les tables nées dans public accordent tous les droits de table aux trois rôles',
    `select count(*) = 21 from pg_default_acl d, aclexplode(d.defaclacl) a
      where d.defaclnamespace = 'public'::regnamespace and d.defaclrole = 'postgres'::regrole and d.defaclobjtype = 'r'
        and a.privilege_type in ('SELECT', 'INSERT', 'UPDATE', 'DELETE', 'TRUNCATE', 'REFERENCES', 'TRIGGER')
        and a.grantee in ('anon'::regrole, 'authenticated'::regrole, 'service_role'::regrole)`],
  ['les séquences nées dans public aussi',
    `select count(*) = 9 from pg_default_acl d, aclexplode(d.defaclacl) a
      where d.defaclnamespace = 'public'::regnamespace and d.defaclrole = 'postgres'::regrole and d.defaclobjtype = 'S'
        and a.privilege_type in ('USAGE', 'SELECT', 'UPDATE')
        and a.grantee in ('anon'::regrole, 'authenticated'::regrole, 'service_role'::regrole)`],
  ['service_role ignore la RLS (bypassrls), comme la clé de service de Supabase',
    "select rolbypassrls from pg_roles where rolname = 'service_role'"],
  ['anon, authenticated, service_role se connectent pas (nologin) et ont usage sur public, auth, storage',
    `select bool_and(not r.rolcanlogin and has_schema_privilege(r.rolname, 'public', 'usage')
        and has_schema_privilege(r.rolname, 'auth', 'usage') and has_schema_privilege(r.rolname, 'storage', 'usage'))
       and count(*) = 3 from pg_roles r where r.rolname in ('anon', 'authenticated', 'service_role')`],
  ['storage.foldername rend {} pour un fichier posé à la racine, {a} pour a/x (la forme de la production)',
    "select storage.foldername('x') = '{}'::text[] and storage.foldername('a/x') = '{a}'::text[]"],
  ['l’index unique objects_bucket_nom existe (l’arbitre de l’upsert de storage-api)',
    "select exists (select 1 from pg_indexes where schemaname = 'storage' and indexname = 'objects_bucket_nom')"],
  ['les trois rôles lisent et écrivent storage.objects et storage.buckets',
    `select bool_and(has_table_privilege(r, t, 'select, insert, update, delete'))
       from unnest(array['anon', 'authenticated', 'service_role']) r, unnest(array['storage.objects', 'storage.buckets']) t`],
  ['auth.uid() lit request.jwt.claim.sub, comme chez Supabase',
    `select auth.uid() = '${D_A}'::uuid from (select set_config('request.jwt.claim.sub', '${D_A}', false)) s`],
];

function construireModele(g, nom, sorties, sonder) {
  g.creerBase(nom);
  const r0 = g.jouer(nom, 'supabase/local-prelude.sql', join(sorties, `${nom}.prelude.sortie`), { arret: true, verbeux: false });
  if (r0.code !== 0) return [`le prélude (supabase/local-prelude.sql) ne passe pas : « ${premiereErreur(r0.texte)} »`];
  if (sonder) {
    const ko = [];
    for (const [quoi, sql] of SONDE) {
      let v;
      try { v = g.requete(sql, nom); } catch (e) { v = e.message; }
      if (v !== 't') ko.push(`la sonde du prélude refuse : ${quoi} (rendu « ${v} »). Un prélude qui accorde MOINS que la production `
        + 'fait passer les essais de sécurité pour la mauvaise raison.');
    }
    if (ko.length) return ko;
  }
  for (const n of [1, 2]) {
    const r = g.jouer(nom, 'supabase/schema.sql', join(sorties, `${nom}.schema-${n}.sortie`), { arret: true, verbeux: false });
    if (r.code !== 0) {
      return [n === 1
        ? `supabase/schema.sql ne passe pas sur une base neuve : « ${premiereErreur(r.texte)} »`
        : `supabase/schema.sql ne se rejoue pas : son second passage a rendu « ${premiereErreur(r.texte)} »`];
    }
  }
  return [];
}

const premiereErreur = (t) => (t.split('\n').find((l) => /ERROR|error:|FATAL/.test(l)) || t.trim().split('\n').pop() || '(rien)')
  .replace(RE_PREFIXE, (p) => p.replace(/^psql:/, '').replace(/: $/, ' : ')).slice(0, 300);

/* ==========================================================================
   UN ESSAI D'UN SEUL `psql -f`
   ========================================================================== */
function verifierFichiersLus(source, nom) {
  const ko = [];
  for (const f of source.fichiers) {
    const chemin = f.commande === 'ir' || f.commande === 'include_relative' ? join(RACINE, 'supabase', f.chemin) : join(RACINE, f.chemin);
    if (!existsSync(chemin)) ko.push(`l’essai lit ${f.chemin} (par \\${f.commande === 'cat' ? '`cat`' : f.commande}), qui n’existe pas : `
      + 'psql ne le dirait que par une ligne « error: » ou une variable vide.');
  }
  if (!ko.length) return ko;
  return ko.map((k) => `${nom} : ${k}`);
}

/* Tout ce qui ne dépend PAS de l'oracle figé : psql rend 0, l'outil n'a pas
   failli, toutes les valeurs jugées sont justes, la fin est là, le compte
   annoncé, l'audit. C'est aussi ce que `--figer` exige avant d'écrire. */
export function verdictPropre(entree, source, run, r) {
  const pb = [];
  if (run.delaiDepasse) pb.push(`l’essai n’a pas fini en ${DELAI_ESSAI_S} s : arrêté.`);
  else if (run.code !== 0) pb.push(`psql a rendu le code ${run.code} (un fichier introuvable, une connexion perdue, ou ON_ERROR_STOP).`);
  for (const o of r.outil) pb.push(`erreur de l’outil psql, pas de l’essai : « ${o} » (un \\gset sans ligne, un \\ir introuvable…).`);
  if (r.illisibles) pb.push(`${r.illisibles} ligne(s) d’un tableau jugé n’ont pas pu être lues.`);
  pb.push(...r.ecarts);
  if (entree.libres) {
    for (const n of Object.keys(entree.libres)) if (!r.libres.includes(n)) pb.push(`la colonne libre « ${n} » n’apparaît plus : sa règle n’éprouve plus rien.`);
  }
  if (!entree.procedure && source.derniere && !r.vues.has(source.derniere)) {
    pb.push(`sa dernière annonce (« ${source.derniere} ») n’est pas dans la sortie : l’essai s’est arrêté avant sa fin.`);
  }
  if (entree.annonce) {
    const lus = source.echos.map((e) => e.match(entree.annonce.motif)).filter(Boolean);
    if (lus.length !== 1) pb.push(`l’essai devait annoncer son compte d’erreurs (${entree.annonce.motif}) : trouvé ${lus.length} fois. Un contrôle qui ne trouve pas sa cible ne vérifie rien.`);
    else {
      const n = Number(lus[0][1]);
      if (n !== r.erreurs.length) pb.push(`l’essai annonce ${n} refus, il en a rendu ${r.erreurs.length} : corrigez l’essai OU le schéma, jamais l’attendu seul.`);
      if (entree.annonce.codeCompte) {
        const m = Number(lus[0][2]);
        const vus = r.erreurs.filter((e) => e.signature.startsWith(`${entree.annonce.codeCompte} `)).length;
        if (m !== vus) pb.push(`l’essai annonce ${m} erreur(s) ${entree.annonce.codeCompte}, il en a rendu ${vus}.`);
      }
    }
  }
  if (entree.audit) {
    const a = auditer(run.texte, source);
    if (a.annoncees === 0) pb.push('l’audit des « (attendu : … ) » ne trouve plus aucun titre annoncé : il n’éprouve plus rien.');
    pb.push(...a.ko);
  }
  return pb;
}

/* Le source d'un essai, et le texte des fichiers de DONNÉES qu'il lit par
   `cat` (les `\ir` de 49-rattrapage lisent schema.sql : c'est le code
   éprouvé, pas l'essai — une date qu'il écrit et que la base rend s'écrit
   AUSSI dans l'essai pour être gardée). */
function sourceDe(fichier) {
  const texte = readFileSync(join(RACINE, fichier), 'utf8');
  const premiere = lireSource(texte);
  const annexes = premiere.fichiers.filter((f) => f.commande === 'cat' && existsSync(join(RACINE, f.chemin)))
    .map((f) => readFileSync(join(RACINE, f.chemin), 'utf8'));
  return annexes.length ? lireSource(texte, annexes) : premiere;
}

function jouerEssai(g, modele, entree, sorties, jour, suffixe = '') {
  const fichier = `supabase/${entree.nom}.sql`;
  const source = sourceDe(fichier);
  const base = `e_${process.pid}_${entree.nom.replace(/[^a-z0-9]/g, '_')}${suffixe}`;
  g.creerBase(base, modele);
  try {
    const run = g.jouer(base, fichier, join(sorties, `${entree.nom}${suffixe}.sortie`));
    const r = analyser(run.texte, source, entree, normaliseur(source, jour));
    return { run, r, source, propres: verdictPropre(entree, source, run, r) };
  } finally {
    g.supprimerBase(base);
  }
}

/* ==========================================================================
   LE RATTRAPAGE DU LOT T — douze étapes, sur la base de d0560e8
   ========================================================================== */
function ancienSchema() {
  const e = spawnSync('git', ['-C', RACINE, 'cat-file', '-e', `${COMMIT_LOT_0A}^{commit}`], { encoding: 'utf8' });
  if (e.status !== 0) {
    throw new Environnement(`le commit ${COMMIT_LOT_0A} (le schéma que la vraie base avait reçu au lot 0a) manque : clone superficiel ? `
      + '`git fetch --unshallow` (sur GitHub : `fetch-depth: 0` dans actions/checkout).');
  }
  const b = spawnSync('git', ['-C', RACINE, 'rev-parse', `${COMMIT_LOT_0A}:supabase/schema.sql`], { encoding: 'utf8' });
  if (b.status !== 0 || b.stdout.trim() !== BLOB_SCHEMA_LOT_0A) {
    throw new Environnement(`${COMMIT_LOT_0A}:supabase/schema.sql n’est plus le fichier attendu (empreinte ${b.stdout.trim() || '?'}, `
      + `attendue ${BLOB_SCHEMA_LOT_0A}) : l’historique a été récrit.`);
  }
  return spawnSync('git', ['-C', RACINE, 'show', `${COMMIT_LOT_0A}:supabase/schema.sql`], { encoding: 'utf8', maxBuffer: 1 << 28 }).stdout;
}

const MOITIES = [
  ['avant', 'avant', true], ['apres-1', 'apres', false], ['apres-2', 'apres', false],
  ['retrait', 'retrait', true], ['apres-retrait', 'apres_retrait', false],
];

function jouerRattrapage(g, entree, sorties, jour, suffixe = '') {
  const fichier = `supabase/${entree.nom}.sql`;
  const source = sourceDe(fichier);
  const norm = normaliseur(source, jour);
  const ancien = join(g.dossier, `schema-${COMMIT_LOT_0A}.sql`);
  writeFileSync(ancien, ancienSchema());
  const base = `r_${process.pid}${suffixe}`;
  const res = { parties: {}, problemes: [], notice: null, duree: 0, source };
  const t0 = Date.now();
  g.creerBase(base);
  try {
    const sortie = (n) => join(sorties, `${entree.nom}${suffixe}.${n}.sortie`);
    const pas = (fichierSql, etiquette, opts) => {
      const r = g.jouer(base, fichierSql, sortie(etiquette), opts);
      if (r.code !== 0) res.problemes.push(`l’étape « ${etiquette} » a rendu le code ${r.code} : « ${premiereErreur(r.texte)} »`);
      return r;
    };
    pas('supabase/local-prelude.sql', 'prelude', { arret: true, verbeux: false });
    pas(ancien, 'ancien-schema-1', { arret: true, verbeux: false });
    pas(ancien, 'ancien-schema-2', { arret: true, verbeux: false });
    const notices = (t) => t.split('\n').map((l) => l.match(/NOTICE: {2}(?:00000: )?(Section 47 .*)$/)).filter(Boolean).map((m) => m[1]);
    let schemaN = 0;
    const schema = () => {
      schemaN += 1;
      return notices(pas('supabase/schema.sql', `schema-${schemaN}`, { arret: true, verbeux: false }).texte);
    };
    const moitie = (nom, valeur, arret) => {
      const run = pas(fichier, nom, { arret, vars: { moitie: valeur } });
      const r = analyser(run.texte, source, entree, norm);
      res.parties[nom] = r;
      for (const p of verdictPropre(entree, source, run, r)) if (!/code \d/.test(p)) res.problemes.push(`moitié « ${nom} » : ${p}`);
    };
    if (!res.problemes.length) {
      moitie(...MOITIES[0]);
      const n1 = schema();
      /* LA NOTICE du premier rejeu dit ce que le rattrapage a fait ; le
         second ne doit RIEN refaire. */
      if (n1.length !== 1) res.problemes.push(`le premier rejeu du nouveau schéma devait écrire UNE notice « Section 47 : … », il en a écrit ${n1.length}.`);
      res.notice = n1.join(' ⏎ ');
      moitie(...MOITIES[1]);
      const n2 = schema();
      if (n2.length) res.problemes.push(`le second rejeu a refait le rattrapage : « ${n2.join(' ⏎ ')} ». Il ne doit tourner qu’une fois.`);
      moitie(...MOITIES[2]);
      const [a, b] = [res.parties['apres-1'], res.parties['apres-2']];
      if (a && b && a.projection.join('\n') !== b.projection.join('\n')) res.problemes.push('les deux moitiés « apres » diffèrent : rejouer le schéma a changé quelque chose.');
      moitie(...MOITIES[3]);
      schema();
      schema();
      moitie(...MOITIES[4]);
    }
  } finally {
    g.supprimerBase(base);
    res.duree = Date.now() - t0;
  }
  return res;
}

/* ==========================================================================
   LA FAMILLE D — deux sessions (critique M1)
   La seconde session ne part qu'une fois la première VUE en `PgSleep` dans
   pg_stat_activity (et non « une seconde après ») : une machine lente ne
   fabrique ainsi ni faux rouge (sur le schéma juste, le résultat ne dépend
   pas du recouvrement), ni faux vert de cette façon.
   ========================================================================== */
const COMME_A = ['begin', 'set local role authenticated', `set local request.jwt.claim.sub = '${D_A}'`];
const ligneSql = (ordre, n) => `insert into public.devis_lignes (devis_id, ordre, type, designation, quantite_milliemes, unite, `
  + `prix_unitaire_centimes, taux_tva_centiemes, generation) values ('${D_DEVIS}', ${ordre}, 'poste', 'Ligne ${ordre}', 1000, 'u', 1000, 1000, ${n})`;

async function attendreLeSommeil(g, base) {
  const fin = Date.now() + 30000;
  while (Date.now() < fin) {
    const n = g.requete(`select count(*) from pg_stat_activity where datname = '${base}' and wait_event = 'PgSleep'`);
    if (Number(n) >= 1) return true;
    await new Promise((r) => setTimeout(r, 50));
  }
  return false;
}

/* 2c-3b-1 : les outils des procédures P1 à P4. */
const COMME_V = ['begin', 'set local role authenticated', `set local request.jwt.claim.sub = '${V_A}'`];
/* L'empreinte se LIT dans la session (critique m-4 : un prototype la portait
   en dur, et elle porte le jour et l'année). Les arguments sont évalués AVANT
   l'appel : l'aperçu est calculé sur le cliché de la session, avant toute
   attente de verrou. La PAIRE (composition, gabarit) se lit de même dans
   `rendus_acceptes()` (2c-5c, E0a) : une version de la page qui monte ne
   touche pas ces procédures. */
const validerV = (d) => `select public.valider_devis('${d}', public.apercu_du_devis('${d}') ->> 'empreinte', r.composition, r.gabarit) `
  + 'from jsonb_to_record(public.rendus_acceptes() -> 0) as r(composition integer, gabarit integer)';
const ligneV = `insert into public.devis_lignes (devis_id, ordre, type, designation, quantite_milliemes, unite, `
  + `prix_unitaire_centimes, taux_tva_centiemes, generation) values ('${V_D1}', 2000, 'poste', `
  + `'Ligne écrite pendant la validation', 1000, 'u', 1000, 0, 100)`;
/* La PHRASE, et pas seulement le code (critique S15) : la garde du recalcul
   retirée, la ligne est QUAND MÊME refusée, par la porte D11 du devis, avec
   « Ce devis est validé : il ne se modifie plus. ». */
const PHRASE_LIGNES = 'Ce devis est validé : ses lignes ne se modifient plus. Rien n’a été enregistré.';
const PHRASE_DEVIS = 'Ce devis est validé : il ne se modifie plus. Rien n’a été enregistré.';
const PHRASE_OP027 = 'Ce devis n’existe pas, ou il n’est pas le vôtre.';
/* La réponse jsonb d'une validation, lue dans la sortie de la session (le
   numéro n'est jamais écrit dans ce script : il porte l'année, CT-2). */
function reponseDeValidation(texte) {
  for (const l of texte.split('\n')) {
    const t = l.trim();
    if (t.startsWith('{') && t.includes('"numero"')) {
      try { return JSON.parse(t); } catch { /* une autre ligne */ }
    }
  }
  return null;
}
/* 2c-5b : une nouvelle version demandée, et la réponse jsonb lue dans la
   sortie de la session (`existante` n'est que dans celle-là). */
const refaireV = (d, n) => `select public.refaire_devis('${d}', '${n}')`;
function reponseDeVersion(texte) {
  for (const l of texte.split('\n')) {
    const t = l.trim();
    if (t.startsWith('{') && t.includes('"existante"')) {
      try { return JSON.parse(t); } catch { /* une autre ligne */ }
    }
  }
  return null;
}
/* MINUIT À PARIS (critique m-3) : l'empreinte porte le jour de Paris ; deux
   sessions de part et d'autre d'un minuit de Paris ne valideraient pas la même
   photo, et l'année de deux numéros pourrait différer. À moins de 15 s du
   prochain minuit de Paris, on attend qu'il soit passé de 15 s. */
async function apresMinuitDeParis(q) {
  const reste = Number(q(`select extract(epoch from (date_trunc('day', now() at time zone 'Europe/Paris') + interval '1 day') `
    + `- (now() at time zone 'Europe/Paris'))`));
  if (reste < 15) await new Promise((r) => setTimeout(r, (reste + 15) * 1000));
}

async function jouerProcedure(g, decor, p, sorties) {
  const base = `d_${process.pid}_${p.nom.replace(/-/g, '_')}`;
  const pb = [];
  const t0 = Date.now();
  g.creerBase(base, decor);
  try {
    const q = (sql) => g.requete(sql, base);
    const sortie = (n) => join(sorties, `${p.nom}.${n}.sortie`);
    let s1;
    let s2;
    const deux = async (o1, o2) => {
      const premiere = g.session(base, o1, sortie('session-1'));
      if (!(await attendreLeSommeil(g, base))) pb.push('la première session n’a jamais dormi : la procédure n’a pas eu lieu.');
      s2 = await g.session(base, o2, sortie('session-2'));
      s1 = await premiere;
    };
    if (p.nom.startsWith('concurrence')) {
      q(`insert into public.devis (id, pro_id, generation) values ('${D_DEVIS}', '${D_A}', 10)`);
      if (p.nom === 'concurrence-avec-temoin') {
        const t = g.jouer(base, 'supabase/essais-section-49-temoin.sql', sortie('temoin'), { arret: true, vars: { etape: 'poser' } });
        if (t.code !== 0 || !t.texte.includes('Le témoin est posé')) pb.push(`le témoin n’a pas pu être posé : « ${premiereErreur(t.texte)} »`);
      }
      await deux([...COMME_A, ligneSql(1, 20), 'select pg_sleep(3)', 'commit'], [...COMME_A, ligneSql(2, 21), 'commit']);
      for (const [n, s] of [[1, s1], [2, s2]]) {
        if (/40P01|deadlock detected/.test(s.texte)) pb.push(`session ${n} : « deadlock detected » (40P01) — le verrou de recalcule_devis n’est plus « for no key update ».`);
        else if (s.code !== 0) pb.push(`session ${n} : code ${s.code}, « ${premiereErreur(s.texte)} »`);
      }
      const [lignes, ht, nb] = q(`select (select count(*) from public.devis_lignes where devis_id = '${D_DEVIS}'), d.total_ht_centimes, `
        + `(select nb_lignes from public.devis_tva where devis_id = d.id and taux_tva_centiemes = 1000) from public.devis d where d.id = '${D_DEVIS}'`).split('\t');
      if (lignes !== '2') pb.push(`${lignes} ligne(s) en base au lieu de 2.`);
      if (ht !== '2000') pb.push(`le total HT vaut ${ht} au lieu de 2000 — une ligne enregistrée en même temps qu’une autre a été oubliée par le recalcul.`);
      if (nb !== '2') pb.push(`la ventilation compte ${nb} ligne(s) au lieu de 2.`);
    } else if (p.nom === 'requete-tardive') {
      q(`insert into public.devis (id, pro_id, generation) values ('${D_DEVIS}', '${D_A}', 10)`);
      q(`insert into public.devis_lignes (id, devis_id, ordre, type, designation, quantite_milliemes, unite, prix_unitaire_centimes, `
        + `taux_tva_centiemes, generation) values ('${D_LIGNE}', '${D_DEVIS}', 1, 'poste', 'Ligne', 1000, 'u', 4000, 1000, 11)`);
      const maj = (prix, n) => `update public.devis_lignes set prix_unitaire_centimes = ${prix}, generation = ${n} where id = '${D_LIGNE}'`;
      await deux([...COMME_A, maj(6000, 13), 'select pg_sleep(3)', 'commit'], [...COMME_A, maj(5000, 12), 'commit']);
      if (s1.code !== 0) pb.push(`la modification récente (n° 13) a échoué : « ${premiereErreur(s1.texte)} »`);
      if (!/OP015/.test(s2.texte)) pb.push(`la modification tardive (n° 12) n’a pas été refusée par OP015 : « ${premiereErreur(s2.texte)} »`);
      const prix = q(`select prix_unitaire_centimes from public.devis_lignes where id = '${D_LIGNE}'`);
      if (prix !== '6000') pb.push(`la base garde ${prix} au lieu de 6000 : la modification ANCIENNE a écrasé la récente.`);
    } else if (p.nom === 'plafond-par-demande') {
      q(`insert into public.devis (pro_id, quote_request_id, generation) select '${D_A}', '${D_QA}', 1 from generate_series(1, 19)`);
      const vingtieme = `insert into public.devis (pro_id, quote_request_id, generation) values ('${D_A}', '${D_QA}', 1)`;
      await deux([...COMME_A, vingtieme, 'select pg_sleep(3)', 'commit'], [...COMME_A, vingtieme, 'commit']);
      if (s1.code !== 0) pb.push(`le premier 20e devis a échoué : « ${premiereErreur(s1.texte)} »`);
      if (!/OP017/.test(s2.texte)) pb.push(`le second 20e devis n’a pas été refusé par OP017 : « ${premiereErreur(s2.texte)} »`);
      const n = q(`select count(*) from public.devis where quote_request_id = '${D_QA}'`);
      if (n !== '20') pb.push(`${n} devis liés à la demande au lieu de 20 : deux insertions simultanées ont compté chacune 19.`);
    } else if (p.nom.startsWith('validation-') || p.nom.startsWith('refaire-') || p.nom === 'reponse-tardive') {
      /* P1 à P4 (cahier 2c-3b v2, §3.10). Aucun oracle ne juge une durée
         (m-2) : « a attendu » est un booléen (> 1 s), l'ordre et les
         résultats sont jugés ; aucun ne porte un numéro ni une année (CT-2). */
      const sur = async (b, o1, o2) => {
        const qb = (sql) => g.requete(sql, b);
        const premiere = g.session(b, o1, sortie(`${b === base ? 'a' : 'b'}.session-1`));
        if (!(await attendreLeSommeil(g, b))) pb.push('la première session n’a jamais dormi : la procédure n’a pas eu lieu.');
        const t = Date.now();
        const r2 = await g.session(b, o2, sortie(`${b === base ? 'a' : 'b'}.session-2`));
        const d2 = Date.now() - t;
        const r1 = await premiere;
        for (const [n, x] of [[1, r1], [2, r2]]) {
          if (/40P01|deadlock detected/.test(x.texte)) pb.push(`session ${n} : « deadlock detected » (40P01).`);
        }
        return { r1, r2, d2, qb };
      };
      const poser = (b) => g.requete(DECOR_VALIDATION, b);
      poser(base);
      await apresMinuitDeParis(q);
      /* La liste « Pour le remettre » se lit au nom de l'artisan (sa garde :
         OP027 sans jeton) ; `-c` rend chaque résultat : le compte est le dernier. */
      const motifs = q(`set request.jwt.claim.sub = '${V_A}'; select count(*) from public.motifs_refus_remise('${V_D1}')`)
        .split('\n').pop();
      if (motifs !== '0') pb.push(`le décor des procédures a ${motifs} point(s) dans « Pour le remettre » : D1 n’est pas validable.`);
      if (p.nom === 'validation-meme-devis') {
        const { r1, r2, d2 } = await sur(base, [...COMME_V, validerV(V_D1), 'select pg_sleep(3)', 'commit'],
          [...COMME_V, validerV(V_D1), 'commit']);
        const [v1, v2] = [reponseDeValidation(r1.texte), reponseDeValidation(r2.texte)];
        if (r1.code !== 0 || !v1) pb.push(`la première validation a échoué : « ${premiereErreur(r1.texte)} »`);
        if (r2.code !== 0 || !v2) pb.push(`la seconde validation a échoué : « ${premiereErreur(r2.texte)} »`);
        const [numero, blocs, compteur] = q(`select (select numero from public.devis where id = '${V_D1}'), `
          + `(select count(*) from public.devis_figes where devis_id = '${V_D1}'), `
          + `(select coalesce(sum(dernier), 0) from public.devis_compteurs where pro_id = '${V_A}')`).split('\t');
        if (v1 && v1.deja !== false) pb.push('la première validation a rendu « déjà » : elle n’a pas validé.');
        if (v2 && v2.deja !== true) pb.push('la seconde validation, avec la même empreinte, n’a pas rendu « déjà ».');
        if (v1 && v2 && (v1.numero !== numero || v2.numero !== numero)) pb.push('les deux réponses ne portent pas le numéro rangé sur le devis.');
        if (v1 && v2 && v1.remis_le !== v2.remis_le) pb.push('les deux réponses ne portent pas la même date de validation.');
        if (blocs !== '1') pb.push(`${blocs} bloc(s) figé(s) au lieu d’un.`);
        if (compteur !== '1') pb.push(`le compteur vaut ${compteur} au lieu de 1 : la seconde validation a consommé un numéro.`);
        if (d2 <= 1000) pb.push('la seconde validation n’a pas attendu la première : le devis n’est plus verrouillé.');
      } else if (p.nom === 'validation-deux-devis') {
        const { r1, r2, d2 } = await sur(base, [...COMME_V, validerV(V_D1), 'select pg_sleep(3)', 'commit'],
          [...COMME_V, validerV(V_D2), 'commit']);
        const [v1, v2] = [reponseDeValidation(r1.texte), reponseDeValidation(r2.texte)];
        if (r1.code !== 0 || !v1) pb.push(`la validation de D1 a échoué : « ${premiereErreur(r1.texte)} »`);
        if (r2.code !== 0 || !v2) pb.push(`la validation de D2 a échoué : « ${premiereErreur(r2.texte)} »`);
        const [rang1, rang2, n2, compteur] = q(`select (select rang from public.devis where id = '${V_D1}'), `
          + `(select rang from public.devis where id = '${V_D2}'), (select numero from public.devis where id = '${V_D2}'), `
          + `(select coalesce(sum(dernier), 0) from public.devis_compteurs where pro_id = '${V_A}')`).split('\t');
        if (rang1 !== '1' || rang2 !== '2') pb.push(`les rangs valent ${rang1} et ${rang2} au lieu de 1 et 2.`);
        if (v2 && v2.numero !== n2) pb.push('la réponse de D2 ne porte pas le numéro rangé sur le devis.');
        if (v2 && v2.rang !== 2) pb.push(`la réponse de D2 porte le rang ${v2.rang} au lieu de 2.`);
        if (compteur !== '2') pb.push(`le compteur vaut ${compteur} au lieu de 2.`);
        if (d2 <= 1000) pb.push('la seconde validation n’a pas attendu la ligne du compteur : deux numéros ont pu se croiser.');
      } else if (p.nom === 'validation-contre-ligne') {
        /* a) la LIGNE d'abord, retenue par le témoin de 49 entre sa clé et le
           recalcul ; la validation passe, et la ligne est refusée au réveil. */
        const t = g.jouer(base, 'supabase/essais-section-49-temoin.sql', sortie('temoin'), { arret: true, vars: { etape: 'poser' } });
        if (t.code !== 0 || !t.texte.includes('Le témoin est posé')) pb.push(`le témoin n’a pas pu être posé : « ${premiereErreur(t.texte)} »`);
        const a = await sur(base, [...COMME_V, ligneV, 'commit'], [...COMME_V, validerV(V_D1), 'commit']);
        const va = reponseDeValidation(a.r2.texte);
        if (a.r2.code !== 0 || !va || va.deja !== false) pb.push(`a) la validation a échoué : « ${premiereErreur(a.r2.texte)} »`);
        if (a.r1.code === 0) pb.push('a) la ligne écrite pendant la validation a été enregistrée dans un devis validé.');
        else if (!a.r1.texte.includes(PHRASE_LIGNES)) {
          pb.push(`a) la ligne est refusée, mais pas par la garde du recalcul : « ${premiereErreur(a.r1.texte)} »`
            + (a.r1.texte.includes(PHRASE_DEVIS) ? ' (la phrase du DEVIS : la garde de recalcule_devis ne tient plus)' : ''));
        }
        const [statutA, lignesA, blocsA] = q(`select (select statut from public.devis where id = '${V_D1}'), `
          + `(select count(*) from public.devis_lignes where devis_id = '${V_D1}'), `
          + `(select count(*) from public.devis_figes where devis_id = '${V_D1}')`).split('\t');
        if (statutA !== 'remis' || lignesA !== '1' || blocsA !== '1') pb.push(`a) le devis : ${statutA}, ${lignesA} ligne(s), ${blocsA} bloc(s) au lieu de remis, 1, 1.`);
        /* b) la VALIDATION d'abord ; la ligne attend, puis est refusée. */
        const baseB = `${base}_b`;
        g.creerBase(baseB, decor);
        try {
          poser(baseB);
          const b = await sur(baseB, [...COMME_V, validerV(V_D1), 'select pg_sleep(3)', 'commit'], [...COMME_V, ligneV, 'commit']);
          const vb = reponseDeValidation(b.r1.texte);
          if (b.r1.code !== 0 || !vb || vb.deja !== false) pb.push(`b) la validation a échoué : « ${premiereErreur(b.r1.texte)} »`);
          if (b.r2.code === 0) pb.push('b) la ligne écrite pendant la validation a été enregistrée dans un devis validé.');
          else if (!b.r2.texte.includes(PHRASE_LIGNES)) pb.push(`b) la ligne est refusée, mais pas par la garde du recalcul : « ${premiereErreur(b.r2.texte)} »`);
          if (b.d2 <= 1000) pb.push('b) la ligne n’a pas attendu la validation.');
          const [statutB, lignesB] = b.qb(`select (select statut from public.devis where id = '${V_D1}'), `
            + `(select count(*) from public.devis_lignes where devis_id = '${V_D1}')`).split('\t');
          if (statutB !== 'remis' || lignesB !== '1') pb.push(`b) le devis : ${statutB}, ${lignesB} ligne(s) au lieu de remis, 1.`);
        } finally {
          g.supprimerBase(baseB);
        }
      } else if (p.nom === 'validation-contre-suppression') {
        /* Le témoin de la critique BS-1 : la validation dort 3 s avant
           l'insertion du compteur, dont la clé étrangère vise la fiche que la
           suppression du compte retire. */
        q('create function public.essai_55_temoin_compteur() returns trigger language plpgsql as $f$ '
          + 'begin perform pg_sleep(3); return new; end; $f$');
        q('create trigger zz_essai_55_temoin before insert on public.devis_compteurs '
          + 'for each row execute function public.essai_55_temoin_compteur()');
        const annee = q(`select extract(year from now() at time zone 'Europe/Paris')::int`);
        const { r1, r2, d2 } = await sur(base, [...COMME_V, validerV(V_D1), 'commit'],
          [...COMME_V, 'select public.preparer_suppression_compte() is not null as suppr', 'commit']);
        const v1 = reponseDeValidation(r1.texte);
        if (r1.code !== 0 || !v1) pb.push(`la validation a échoué : « ${premiereErreur(r1.texte)} »`);
        else if (v1.numero !== `DEV-${annee}-0001` || v1.deja !== false) pb.push('la validation n’a pas rendu le premier numéro de l’année.');
        if (r2.code !== 0) pb.push(`la suppression du compte a échoué : « ${premiereErreur(r2.texte)} »`);
        if (d2 <= 1000) pb.push('la suppression du compte n’a pas attendu la validation.');
        const [devis, blocs, compteurs] = q(`select (select count(*) from public.devis where pro_id = '${V_A}'), `
          + `(select count(*) from public.devis_figes where pro_id = '${V_A}'), `
          + `(select count(*) from public.devis_compteurs where pro_id = '${V_A}')`).split('\t');
        if (devis !== '0' || blocs !== '0' || compteurs !== '0') pb.push(`après la suppression : ${devis} devis, ${blocs} bloc(s), ${compteurs} compteur(s) au lieu de 0, 0, 0.`);
      } else if (p.nom === 'validation-apres-suppression') {
        /* P4 b (relecture CON-1) : la SUPPRESSION du compte d'abord, sur D1
           LIÉ à la demande de P (a), puis à son urgence (b). Un témoin la fait
           dormir 3 s AVANT `delete from public.users` (son étape 4) : à cet
           instant, son étape 2 a déjà vidé le lien de D1 (la cascade des
           demandes et des urgences reçues), donc le tient. La validation
           part pendant ce sommeil. Tant que la suppression ne prenait la
           fiche qu'à l'étape 4, les deux s'interbloquaient (40P01, mesuré par
           les deux liens) ; elle la prend désormais à sa première ligne : la
           validation attend, puis ne trouve plus le devis (OP027). */
        for (const [lettre, b, lien] of [['a', base, `quote_request_id = '${V_QA}'`], ['b', `${base}_b`, `sos_request_id = '${V_SQ}'`]]) {
          if (b !== base) {
            g.creerBase(b, decor);
            poser(b);
          }
          try {
            const qb = (sql) => g.requete(sql, b);
            qb(`update public.devis set ${lien}, generation = generation + 1 where id = '${V_D1}'`);
            qb('create function public.essai_55_temoin_users() returns trigger language plpgsql as $f$ '
              + 'begin perform pg_sleep(3); return old; end; $f$');
            qb('create trigger zz_essai_55_temoin before delete on public.users '
              + 'for each row execute function public.essai_55_temoin_users()');
            const r = await sur(b, [...COMME_V, 'select public.preparer_suppression_compte() is not null as suppr', 'commit'],
              [...COMME_V, validerV(V_D1), 'commit']);
            if (r.r1.code !== 0) pb.push(`${lettre}) la suppression du compte a échoué : « ${premiereErreur(r.r1.texte)} »`);
            if (r.r2.code === 0) pb.push(`${lettre}) la validation est passée pendant la suppression du compte : « ${(reponseDeValidation(r.r2.texte) || {}).numero} »`);
            else if (!/OP027/.test(r.r2.texte) || !r.r2.texte.includes(PHRASE_OP027)) pb.push(`${lettre}) la validation n’a pas été refusée par OP027 : « ${premiereErreur(r.r2.texte)} »`);
            if (r.d2 <= 1000) pb.push(`${lettre}) la validation n’a pas attendu la suppression du compte.`);
            const [devis, blocs, compteurs, comptes] = qb(`select (select count(*) from public.devis where pro_id = '${V_A}'), `
              + `(select count(*) from public.devis_figes where pro_id = '${V_A}'), `
              + `(select count(*) from public.devis_compteurs where pro_id = '${V_A}'), `
              + `(select count(*) from public.users where id = '${V_A}')`).split('\t');
            if (devis !== '0' || blocs !== '0' || compteurs !== '0' || comptes !== '0') {
              pb.push(`${lettre}) après la suppression : ${devis} devis, ${blocs} bloc(s), ${compteurs} compteur(s), ${comptes} compte(s) au lieu de 0, 0, 0, 0.`);
            }
          } finally {
            if (b !== base) g.supprimerBase(b);
          }
        }
      } else if (p.nom === 'reponse-tardive') {
        /* R (2c-5a, cahier 2c-5 v2, §4.11, T12) : D1 validé, son document
           rangé, une réponse « refusé » notée. Deux écritures portent le MÊME
           `note_le` (deux appuis, ou un écran resté sur une lecture
           ancienne). La première passe et DORT ; la seconde attend le verrou
           de la ligne, puis PostgreSQL relit sa condition sur la ligne
           nouvelle (lecture validée) : le déclencheur a reposé `note_le`, la
           condition est fausse, elle ne touche RIEN. Sans la date reposée à
           CHAQUE écriture (S41), la seconde passerait et écraserait la
           première. a) deux modifications ; b) une modification, puis un
           retrait. Aucun oracle ne porte une date. */
        const commeA = (sql) => `begin; set local role authenticated; set local request.jwt.claim.sub = '${V_A}'; ${sql}; commit;`;
        q(commeA(validerV(V_D1)));
        q(`insert into storage.objects (bucket_id, name, owner, metadata) values ('devis', '${V_A}/${V_D1}.pdf', '${V_A}', `
          + `jsonb_build_object('eTag', '"0123456789abcdef0123456789abcdef"', 'size', 123456, 'mimetype', 'application/pdf'))`);
        q(commeA(`select public.ranger_le_document('${V_D1}') is not null`));
        q(commeA(`insert into public.devis_suites (devis_id, pro_id, suite) values ('${V_D1}', '${V_A}', 'refuse')`));
        const noteLe = () => q(`select note_le from public.devis_suites where devis_id = '${V_D1}'`);
        const ecrire = (suite, n) => `update public.devis_suites set suite = '${suite}' where devis_id = '${V_D1}' and note_le = '${n}'`;
        const n0 = noteLe();
        const a = await sur(base, [...COMME_V, ecrire('a_modifier', n0), 'select pg_sleep(3)', 'commit'],
          [...COMME_V, ecrire('refuse', n0), 'commit']);
        if (a.r1.code !== 0 || !/^UPDATE 1$/m.test(a.r1.texte)) pb.push(`a) la première modification n’a pas touché la réponse : « ${premiereErreur(a.r1.texte)} »`);
        if (a.r2.code !== 0) pb.push(`a) la seconde modification a échoué : « ${premiereErreur(a.r2.texte)} »`);
        else if (!/^UPDATE 0$/m.test(a.r2.texte)) pb.push('a) la seconde modification, qui portait l’ancien `note_le`, a touché la réponse : la date n’est plus reposée à chaque écriture.');
        if (a.d2 <= 1000) pb.push('a) la seconde modification n’a pas attendu la première.');
        const [suiteA, nombreA] = q(`select (select suite from public.devis_suites where devis_id = '${V_D1}'), `
          + `(select count(*) from public.devis_suites where devis_id = '${V_D1}')`).split('\t');
        if (suiteA !== 'a_modifier' || nombreA !== '1') pb.push(`a) la réponse vaut ${suiteA} (${nombreA} ligne) au lieu de a_modifier (1 ligne) : l’écriture ANCIENNE a écrasé la récente.`);
        const n1 = noteLe();
        if (n1 === n0) pb.push('a) `note_le` n’a pas bougé à la modification.');
        const b = await sur(base, [...COMME_V, ecrire('refuse', n1), 'select pg_sleep(3)', 'commit'],
          [...COMME_V, `delete from public.devis_suites where devis_id = '${V_D1}' and note_le = '${n1}'`, 'commit']);
        if (b.r1.code !== 0 || !/^UPDATE 1$/m.test(b.r1.texte)) pb.push(`b) la modification n’a pas touché la réponse : « ${premiereErreur(b.r1.texte)} »`);
        if (b.r2.code !== 0) pb.push(`b) le retrait a échoué : « ${premiereErreur(b.r2.texte)} »`);
        else if (!/^DELETE 0$/m.test(b.r2.texte)) pb.push('b) le retrait, qui portait l’ancien `note_le`, a retiré la réponse modifiée.');
        if (b.d2 <= 1000) pb.push('b) le retrait n’a pas attendu la modification.');
        const suiteB = q(`select coalesce((select suite from public.devis_suites where devis_id = '${V_D1}'), 'aucune')`);
        if (suiteB !== 'refuse') pb.push(`b) la réponse vaut ${suiteB} au lieu de refuse.`);
      } else if (p.nom === 'refaire-deux-fois') {
        /* V (2c-5b, plan §1, C3) : deux téléphones proposent chacun SON
           identifiant, en même temps. a) D1 est lié à la demande de P, qui a
           dix-neuf devis : la seconde attend le verrou d'OP017, puis compte
           le vingtième que la première vient de créer — elle serait refusée à
           tort (« demande pleine ») si la version qui existe n'était pas
           relue avant tout refus. b) D2, sans lien : la seconde attend
           l'index unique, puis relit ; un index qui ne serait plus unique
           laisserait DEUX versions. c) D3, la première ANNULÉE : la seconde
           crée la sienne. */
        const commeA = (sql) => `begin; set local role authenticated; set local request.jwt.claim.sub = '${V_A}'; ${sql}; commit;`;
        q(`update public.devis set quote_request_id = '${V_QA}', generation = generation + 1 where id = '${V_D1}'`);
        for (const d of [V_D1, V_D2, V_D3]) q(commeA(validerV(d)));
        q(commeA(`insert into public.devis (pro_id, quote_request_id, generation) select '${V_A}', '${V_QA}', 1 from generate_series(1, 18)`));
        const lies = q(`select count(*) from public.devis where quote_request_id = '${V_QA}'`);
        if (lies !== '19') pb.push(`le décor a ${lies} devis liés à la demande au lieu de 19.`);
        for (const [lettre, d, fin] of [['a', V_D1, 'commit'], ['b', V_D2, 'commit'], ['c', V_D3, 'rollback']]) {
          const [n1, n2] = [V_N1, V_N2].map((n) => n.replace('00000000f', `0000000${lettre}f`));
          const r = await sur(base, [...COMME_V, refaireV(d, n1), 'select pg_sleep(3)', fin], [...COMME_V, refaireV(d, n2), 'commit']);
          const [v1, v2] = [reponseDeVersion(r.r1.texte), reponseDeVersion(r.r2.texte)];
          if (r.r1.code !== 0 || !v1) pb.push(`${lettre}) la première a échoué : « ${premiereErreur(r.r1.texte)} »`);
          if (r.r2.code !== 0 || !v2) pb.push(`${lettre}) la seconde a échoué : « ${premiereErreur(r.r2.texte)} »`);
          if (r.d2 <= 1000) pb.push(`${lettre}) la seconde n’a pas attendu la première.`);
          if (v1 && (v1.id !== n1 || v1.existante !== false)) pb.push(`${lettre}) la première n’a pas créé la version qu’elle proposait.`);
          const garde = fin === 'commit' ? n1 : n2;
          if (v2 && (v2.id !== garde || v2.existante !== (fin === 'commit'))) {
            pb.push(fin === 'commit' ? `${lettre}) la seconde n’a pas rendu la version de la première.` : `${lettre}) la première annulée, la seconde n’a pas créé la sienne.`);
          }
          const [versions, lignes, id] = q(`select (select count(*) from public.devis where remplace_id = '${d}'), `
            + `(select count(*) from public.devis_lignes l join public.devis v on v.id = l.devis_id where v.remplace_id = '${d}'), `
            + `(select min(id::text) from public.devis where remplace_id = '${d}')`).split('\t');
          if (versions !== '1' || lignes !== '1' || id !== garde) pb.push(`${lettre}) ${versions} version(s), ${lignes} ligne(s) au lieu d’une version et d’une ligne.`);
        }
        const pleine = q(`select count(*) from public.devis where quote_request_id = '${V_QA}'`);
        if (pleine !== '20') pb.push(`${pleine} devis liés à la demande au lieu de 20.`);
      } else if (p.nom === 'refaire-contre-suppression') {
        /* V 2 (2c-5b, plan §1, C1 et C2). Un témoin fait dormir la copie 3 s
           juste AVANT l'insertion de l'en-tête (le dernier des déclencheurs
           d'avant) : l'ancien est déjà tenu, la clé vers la fiche de
           l'entreprise n'est pas encore vérifiée. Posé après, l'interblocage
           ne se reproduit pas (mesuré). a) l'ANCIEN supprimé pendant ce
           sommeil : sans le verrou de `refaire_devis` sur lui, la nouvelle
           version naît à ZÉRO ligne. b) le COMPTE supprimé pendant ce
           sommeil : sans la fiche prise d'abord, les deux s'interbloquent
           (40P01). c) l'ordre inverse, le compte d'abord (le témoin de
           P4 b) : la copie attend, puis OP027. */
        const commeA = (sql) => `begin; set local role authenticated; set local request.jwt.claim.sub = '${V_A}'; ${sql}; commit;`;
        const temoin = (b, nom, quand, table) => {
          g.requete(`create function public.${nom}() returns trigger language plpgsql as $f$ `
            + `begin ${table === 'devis' ? 'if new.remplace_id is not null then perform pg_sleep(3); end if; return new;' : 'perform pg_sleep(3); return old;'} end; $f$`, b);
          g.requete(`create trigger zz_${nom} before ${quand} on public.${table} for each row execute function public.${nom}()`, b);
        };
        const suppression = 'select public.preparer_suppression_compte() is not null as suppr';
        const resteDuCompte = (qb) => qb(`select (select count(*) from public.devis where pro_id = '${V_A}'), `
          + `(select count(*) from public.devis_lignes l where not exists (select 1 from public.devis d where d.id = l.devis_id)), `
          + `(select count(*) from public.users where id = '${V_A}')`);
        q(commeA(validerV(V_D1)));
        q(commeA(validerV(V_D2)));
        temoin(base, 'essai_58_temoin_devis', 'insert', 'devis');
        const a = await sur(base, [...COMME_V, refaireV(V_D1, V_N1), 'commit'], [...COMME_V, `delete from public.devis where id = '${V_D1}'`, 'commit']);
        const va = reponseDeVersion(a.r1.texte);
        if (a.r1.code !== 0 || !va || va.id !== V_N1) pb.push(`a) la nouvelle version a échoué : « ${premiereErreur(a.r1.texte)} »`);
        if (a.r2.code !== 0 || !/^DELETE 1$/m.test(a.r2.texte)) pb.push(`a) l’ancien n’a pas été supprimé : « ${premiereErreur(a.r2.texte)} »`);
        if (a.d2 <= 1000) pb.push('a) la suppression de l’ancien n’a pas attendu la copie : l’ancien n’est plus tenu.');
        const [ancienA, lignesA, totalA] = q(`select (select count(*) from public.devis where id = '${V_D1}'), `
          + `(select count(*) from public.devis_lignes where devis_id = '${V_N1}'), `
          + `(select total_ht_centimes from public.devis where id = '${V_N1}')`).split('\t');
        if (ancienA !== '0') pb.push('a) l’ancien est toujours là.');
        if (lignesA !== '1' || totalA !== '100000') pb.push(`a) la nouvelle version a ${lignesA} ligne(s) et un total de ${totalA} au lieu d’une ligne et 100000 : l’ancien est parti pendant la copie.`);
        const b = await sur(base, [...COMME_V, refaireV(V_D2, V_N2), 'commit'], [...COMME_V, suppression, 'commit']);
        if (b.r1.code !== 0 || !reponseDeVersion(b.r1.texte)) pb.push(`b) la nouvelle version a échoué : « ${premiereErreur(b.r1.texte)} »`);
        if (b.r2.code !== 0) pb.push(`b) la suppression du compte a échoué : « ${premiereErreur(b.r2.texte)} »`);
        if (b.d2 <= 1000) pb.push('b) la suppression du compte n’a pas attendu la copie.');
        if (resteDuCompte(q) !== '0\t0\t0') pb.push(`b) après la suppression : ${resteDuCompte(q).replace(/\t/g, ', ')} (devis, lignes orphelines, compte) au lieu de 0, 0, 0.`);
        const baseC = `${base}_c`;
        g.creerBase(baseC, decor);
        try {
          poser(baseC);
          g.requete(commeA(validerV(V_D1)), baseC);
          temoin(baseC, 'essai_58_temoin_users', 'delete', 'users');
          const c = await sur(baseC, [...COMME_V, suppression, 'commit'], [...COMME_V, refaireV(V_D1, V_N1), 'commit']);
          if (c.r1.code !== 0) pb.push(`c) la suppression du compte a échoué : « ${premiereErreur(c.r1.texte)} »`);
          if (c.r2.code === 0) pb.push('c) une nouvelle version est née pendant la suppression du compte.');
          else if (!/OP027/.test(c.r2.texte) || !c.r2.texte.includes(PHRASE_OP027)) pb.push(`c) la nouvelle version n’a pas été refusée par OP027 : « ${premiereErreur(c.r2.texte)} »`);
          if (c.d2 <= 1000) pb.push('c) la nouvelle version n’a pas attendu la suppression du compte.');
          if (resteDuCompte(c.qb) !== '0\t0\t0') pb.push(`c) après la suppression : ${resteDuCompte(c.qb).replace(/\t/g, ', ')} (devis, lignes orphelines, compte) au lieu de 0, 0, 0.`);
        } finally {
          g.supprimerBase(baseC);
        }
      } else {
        /* Banc de 2c-3b-1 (AT-H1) : un nom changé dans PROCEDURES_A_DEUX
           sans sa branche ne jouait plus RIEN, et la procédure passait au
           vert. Une procédure qu'aucune branche ne joue est un rouge. */
        pb.push(`aucune branche ne joue « ${p.nom} » : la procédure n’a pas eu lieu.`);
      }
    } else {
      pb.push(`aucune branche ne joue « ${p.nom} » : la procédure n’a pas eu lieu.`);
    }
  } catch (e) {
    pb.push(`la procédure n’a pas pu se jouer : ${e.message.split('\n')[0]}`);
  } finally {
    g.supprimerBase(base);
  }
  return { problemes: pb, duree: Date.now() - t0 };
}

/* ==========================================================================
   LES PARITÉS — le `--verifier` de chaque générateur de `PARITES`
   ========================================================================== */
function jouerParite(g, p, sorties) {
  const t0 = Date.now();
  const r = spawnSync(process.execPath, [join(RACINE, p.script), '--verifier'], {
    cwd: RACINE, env: g.env, encoding: 'utf8', timeout: DELAI_ESSAI_S * 1000, killSignal: 'SIGKILL', maxBuffer: 1 << 26,
  });
  const texte = `${r.stdout || ''}${r.stderr || ''}`;
  writeFileSync(join(sorties, `${p.nom}.sortie`), texte);
  const m = texte.match(/✔ .*\((\d+) cas\)/);
  const pb = [];
  if (r.status === 1 && /ne correspond plus/.test(texte)) pb.push(`${p.fichier} ne correspond plus à ce que la base rend : relancer le générateur, relire le diff.`);
  else if (r.status !== 0 || !m) pb.push(`le générateur n’a pas pu se lancer (code ${r.status}) : « ${texte.trim().split('\n').slice(-2).join(' / ').slice(0, 300)} »`);
  return { cas: m ? Number(m[1]) : null, problemes: pb, duree: Date.now() - t0 };
}

/* ==========================================================================
   LE PASSAGE
   ========================================================================== */
const s1 = (ms) => `${(ms / 1000).toFixed(1).replace('.', ',')} s`;
const lire = (nom) => {
  const f = join(RACINE, DOSSIER_ATTENDUS, `${nom}.txt`);
  return existsSync(f) ? lireAttendus(readFileSync(f, 'utf8')) : null;
};

function ceQuiNEstPasCommite() {
  const r = spawnSync('git', ['-C', RACINE, 'status', '--porcelain', '--', 'supabase', 'scripts/jouer-essais-sql.mjs',
    ...PARITES.map((p) => p.script), 'src/lib', 'src/data', 'package.json', '.github/workflows/verifier.yml'], { encoding: 'utf8' });
  if (r.status !== 0) return null;
  return r.stdout.split('\n').filter(Boolean);
}

function comparerSens(ancien, neuf) {
  /* Un changement d'ORACLE change la forme, jamais le sens : la même suite de
     codes d'erreur, les mêmes valeurs jugées (critique M3). */
  const codes = (p) => p.erreurs.map((e) => e.signature.split(' ')[0]).join(',');
  const valeurs = (p) => p.valeurs.map((v) => v.replace(/ +$/, '')).join('\n');
  return codes(ancien) === codes(neuf) && valeurs(ancien) === valeurs(neuf);
}

function versAttendue(r) {
  return { erreurs: r.erreurs, valeurs: r.cellules, sortie: r.projection };
}

/* Les jours d'hier, d'aujourd'hui et de demain, en UTC et à Paris, sous les
   formes qu'un essai pourrait afficher et que la normalisation ne réduirait
   pas : une sortie qui en contient une rougirait le lendemain. */
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
function joursProches(maintenant = Date.now()) {
  const j = new Set();
  for (const d of [-1, 0, 1]) {
    for (const tz of ['UTC', 'Europe/Paris']) {
      const [a, m, jj] = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' })
        .format(new Date(maintenant + d * 86400000)).split('-');
      j.add(`${a}-${m}-${jj}`).add(`${jj}/${m}/${a}`).add(`${a}/${m}/${jj}`).add(`${Number(jj)} ${MOIS[Number(m) - 1]} ${a}`);
    }
  }
  return [...j];
}

/* Les « cas » d'une sortie figée : ses lignes de TEXTE — ce qui n'est ni un
   tableau (l'en-tête, le trait, les lignes, « (n rows) »), ni une étiquette
   de psql (BEGIN, INSERT 0 1, CREATE TABLE…), ni un message, ni une ligne
   vide. Ce sont les `\echo` de l'essai. La forme de l'audit (« --- »,
   « === », « ##### ») ne suffit pas : l'essai 25 numérote ses cas « 0. »,
   « 1. »… (trouvé par le banc de la correction : vidé, il n'avait « perdu »
   aucun cas). Pur : `verifier-juge-sql` le fait tourner. */
export function casDeLaSortie(sortie) {
  const cas = [];
  for (let i = 0; i < sortie.length; i++) {
    if (sortie[i + 1] === '----') {
      i += 2;
      while (i < sortie.length && !/^\(\d+ rows?\)$/.test(sortie[i])) i++;
      continue;
    }
    const l = sortie[i];
    if (l === '' || /^\(\d+ rows?\)$/.test(l) || /^[A-Z][A-Z_ ]*( -?\d+)*$/.test(l) || /^(ERREUR|NOTICE|WARNING|INFO|LOG|DEBUG\d?|psql:) /.test(l)) continue;
    cas.push(l);
  }
  return cas;
}

/* CE QUE `--figer` EXIGE D'UNE PARTIE AVANT DE L'ÉCRIRE, en plus du verdict
   propre (pur : `verifier-juge-sql` le fait tourner).
     1. aucune date d'hier, d'aujourd'hui ou de demain sous une forme que la
        normalisation ne réduit pas (« 2026/11/26 », « 26 novembre 2026 ») ;
     2. aucune date que l'essai n'écrit pas et qui n'est pas proche du
        passage (`datesInexpliquees`) — c'est ce qui rend sûre la fenêtre
        étroite de `normaliseur` ;
     3. PAS DE PERTE (relecture de 2c-E, C9) : un essai VIDÉ — réduit à un
        seul `\echo` — s'écrivait sans broncher, « erreurs 9 → 0 », et
        rejouait vert ensuite. Perdre TOUS ses refus, TOUTES ses valeurs
        jugées, ou TOUS ses cas (aucun titre de l'oracle d'avant ne revient)
        est refusé, sauf `--accepter-la-perte`, qui se tape à la main.
   Les titres ne sont pas lus par 1 et 2 : c'est le texte de l'essai. */
export function gardesDeFiger(r, source, ancien, { accepterLaPerte = false, maintenant = Date.now() } = {}) {
  const pb = [];
  const lignes = r.projection.filter((_, i) => !r.titres.has(i));
  const proches = joursProches(maintenant).filter((j) => lignes.some((p) => p.includes(j)));
  if (proches.length) pb.push(`la sortie contient la date d’hier, d’aujourd’hui ou de demain (${proches.join(', ')}) : figée, elle rougirait demain.`);
  const inexpliquees = datesInexpliquees(r.projection, r.titres, source);
  if (inexpliquees.length) {
    pb.push(`la sortie contient ${inexpliquees.slice(0, 4).map((d) => `« ${d} »`).join(', ')}, que l’essai n’écrit pas et qui n’est pas `
      + `proche du passage : si elle dépend de now() (now() - interval '400 days'), elle changerait chaque jour — affichez plutôt un `
      + 't/f ; si elle est fixe, écrivez-la dans l’essai (un commentaire suffit).');
  }
  if (ancien && !accepterLaPerte) {
    if (ancien.erreurs.length > 0 && r.erreurs.length === 0) {
      pb.push(`l’essai a perdu TOUS ses refus (${ancien.erreurs.length} → 0) : un essai vidé ne se fige pas. Si c’est voulu, `
        + '`--figer --accepter-la-perte <nom>`, et le dire dans le commit.');
    }
    if (ancien.valeurs.length > 0 && r.cellules.length === 0) {
      pb.push(`l’essai a perdu TOUTES ses valeurs jugées (${ancien.valeurs.length} → 0). Si c’est voulu, \`--figer --accepter-la-perte <nom>\`.`);
    }
    const casAvant = casDeLaSortie(ancien.sortie);
    const apres = new Set(r.projection);
    if (casAvant.length > 0 && !casAvant.some((c) => apres.has(c))) {
      pb.push(`aucun des ${casAvant.length} cas de l’oracle d’avant ne revient : l’essai a perdu tous ses cas. Si c’est voulu, `
        + '`--figer --accepter-la-perte <nom>`.');
    }
  }
  return pb;
}

/* LE CODE DE SORTIE, pur (relecture de 2c-E, C4 et C3) : `verifier-juge-sql`
   le fait tourner, sans base, à chaque `npm run verifier`. Un `return 0`
   glissé ici rendait GitHub vert sur un essai rouge, et rien ne le voyait.
   Sous CI (GitHub), un passage qui n'a pas joué TOUTES les entrées est un
   rouge : on n'y passe aucun nom (refusé plus tôt), et rien ne lève cette
   règle — le workflow est figé par `verifier-atelier`. */
export function codeDuBilan({ rouges, joues, total, ci }) {
  const partiel = joues < total ? ` (${joues} sur ${total} joués : ce n’est PAS le passage complet)` : '';
  if (rouges) return { code: 1, phrase: `✘ ${rouges} essai(s) sur ${joues} ne rendent plus ce qu’ils rendaient${partiel}.` };
  if (ci && joues !== total) {
    return { code: 1, phrase: `✘ Sous CI, le passage doit jouer les ${total} entrées : il en a joué ${joues}. Un passage partiel ne prouve rien.` };
  }
  return { code: 0, phrase: `✔ Les ${joues} essais rendent ce qu’ils rendaient${partiel}.` };
}

async function principal(argv) {
  const opts = { noms: [], figer: false, oracle: false, sorties: null, commeGithub: false, accepterLaPerte: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--figer') opts.figer = true;
    else if (a === '--oracle') opts.oracle = true;
    else if (a === '--comme-github') opts.commeGithub = true;
    else if (a === '--accepter-la-perte') opts.accepterLaPerte = true;
    else if (a === '--sorties') opts.sorties = argv[++i];
    else if (a.startsWith('--')) { console.error(`Option inconnue : ${a}`); return 2; }
    else opts.noms.push(a.replace(/^supabase\//, '').replace(/\.sql$/, ''));
  }
  /* Sous CI, le passage est COMPLET (relecture de 2c-E, C3) : un job ou une
     commande npm restreints à un essai rendaient GitHub vert avec 1 essai
     sur 38. Refusé ici, avant toute base ; le bilan le refuse encore. */
  if (process.env.CI && opts.noms.length && !opts.figer) {
    console.error(`  ✘ Sous CI, le passage est COMPLET : aucun nom d’essai (reçu : ${opts.noms.join(', ')}). `
      + 'Jouer un seul essai se fait à la main, hors CI.');
    return 2;
  }
  if (opts.commeGithub) {
    /* --comme-github pose CI=true : il rejoue le passage COMPLET, comme
       GitHub, et rien d'autre (la contradiction de C3). */
    if (opts.noms.length || opts.figer) {
      console.error('  ✘ --comme-github rejoue le passage COMPLET, comme GitHub : sans nom d’essai ni --figer.');
      return 2;
    }
    return commeGithub(argv.filter((a) => a !== '--comme-github'));
  }
  if (opts.accepterLaPerte && (!opts.figer || opts.oracle || !opts.noms.length)) {
    console.error('  ✘ --accepter-la-perte ne va qu’avec --figer et des noms d’essais (jamais avec --oracle) : c’est un geste à la main, essai par essai.');
    return 2;
  }

  console.log('\nOpus — les essais SQL\n');
  /* 1. LA LISTE, avant toute base. */
  const ecarts = ecartsDeLaListe();
  if (opts.figer) {
    /* --figer écrit des oracles : il tolère ceux qui manquent ou qui sont à
       une autre version — c'est pour ça qu'on le lance. */
    const tolere = (e) => /n’a pas d’oracle|est à la version/.test(e);
    const bloquants = ecarts.filter((e) => !tolere(e));
    if (bloquants.length) { bloquants.forEach((e) => console.error(`  ✘ ${e}`)); return 1; }
  } else if (ecarts.length) {
    ecarts.forEach((e) => console.error(`  ✘ ${e}`));
    console.error(`\n✘ La liste fermée ne correspond pas à ce qui existe (${ecarts.length} écart(s)).\n`);
    return 1;
  }
  const tous = [...ESSAIS.map((e) => e.nom), ...PROCEDURES_A_DEUX.map((p) => p.nom), ...PARITES.map((p) => p.nom)];
  const inconnus = opts.noms.filter((n) => !tous.includes(n));
  if (inconnus.length) { console.error(`  ✘ Inconnu(s) : ${inconnus.join(', ')}. Les noms : ${tous.join(', ')}.`); return 2; }
  if (opts.figer) {
    if (process.env.CI) { console.error('  ✘ --figer refuse de tourner en intégration continue : un oracle se fige à la main, et se relit.'); return 2; }
    if (!opts.oracle && !opts.noms.length) { console.error('  ✘ --figer attend le nom d’un essai : on ne fige pas tout d’un coup (sauf --figer --oracle).'); return 2; }
    const sansFichier = opts.noms.filter((n) => PROCEDURES_A_DEUX.some((p) => p.nom === n));
    if (sansFichier.length) { console.error(`  ✘ ${sansFichier.join(', ')} : l’oracle d’une procédure à deux sessions est écrit dans le script, il ne se fige pas.`); return 2; }
  }
  const choisis = new Set(opts.noms.length ? opts.noms : tous);
  const veut = (n) => choisis.has(n);

  let pg;
  let g;
  const propreSorties = !opts.sorties;
  const sorties = opts.sorties ? resolve(opts.sorties) : mkdtempSync(join(tmpdir(), 'opus-essais-sql-sorties-'));
  mkdirSync(sorties, { recursive: true });
  const nettoyer = () => { try { g?.arreter(); } catch { /* déjà parti */ } };
  for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => { nettoyer(); process.exit(130); });

  let rouges = 0;
  let joues = 0;
  try {
    pg = trouverPostgres();
    g = new Grappe(pg);
    g.demarrer();
    /* 2. CE QUE LA MACHINE EST, imprimé : quand GitHub rougit et pas le
       conteneur, c'est la première chose à lire. */
    const [vnum, qui, superu, lcm, tz, ds, is, efd, scs, senc, cenc, coll, version, icu, maintenant] = g.requete(
      "select current_setting('server_version_num'), current_user, (select rolsuper from pg_roles where rolname = current_user), "
      + "current_setting('lc_messages'), current_setting('TimeZone'), current_setting('DateStyle'), current_setting('IntervalStyle'), "
      + "current_setting('extra_float_digits'), current_setting('standard_conforming_strings'), current_setting('server_encoding'), "
      + "current_setting('client_encoding'), (select datcollate || '/' || datctype from pg_database where datname = 'template1'), version(), "
      + "coalesce((select pg_collation_actual_version(oid) from pg_collation where collname = 'und-x-icu'), '—'), "
      + "to_char(now() at time zone 'UTC', 'YYYY-MM-DD')").split('\t');
    const glibc = process.report?.getReport?.()?.header?.glibcVersionRuntime ?? '?';
    console.log(`  ${version}`);
    console.log(`  ICU des collations ${icu} · glibc ${glibc} · Node ${process.version} · template1 ${coll} · ${g.enRoot ? 'serveur sous « postgres » (lancé en root)' : 'serveur sous l’utilisateur courant'}`);
    const attendu = [[vnum.slice(0, 2), String(MAJEURE), 'la version majeure du serveur'], [qui, 'postgres', 'l’utilisateur'],
      [superu, 't', 'superutilisateur'], [lcm, 'C.UTF-8', 'lc_messages'], [tz, 'UTC', 'TimeZone'], [ds, 'ISO, MDY', 'DateStyle'],
      [is, 'postgres', 'IntervalStyle'], [efd, '1', 'extra_float_digits'], [scs, 'on', 'standard_conforming_strings'],
      [senc, 'UTF8', 'server_encoding'], [cenc, 'UTF8', 'client_encoding'], [coll, 'C.UTF-8/C.UTF-8', 'la collation de template1']];
    const faux = attendu.filter(([v, a]) => v !== a);
    if (faux.length) throw new Environnement(`la grappe n’a pas les réglages des essais : ${faux.map(([v, a, q]) => `${q} vaut « ${v} » au lieu de « ${a} »`).join(' ; ')}.`);
    /* Le jour UTC du SERVEUR au départ du passage : c'est autour de lui que
       la normalisation réduit les dates de la base (`normaliseur`). */
    const jour = maintenant;

    /* 3. LE MODÈLE. */
    const modele = `m_${process.pid}`;
    const t0 = Date.now();
    const km = construireModele(g, modele, sorties, true);
    if (km.length) { km.forEach((k) => console.error(`  ✘ ${k}`)); return 1; }
    console.log(`  ✔ le modèle : prélude sondé, schema.sql rejoué deux fois (${s1(Date.now() - t0)})\n`);
    /* Pour --figer : un SECOND modèle, construit après le premier — ses OID
       sont décalés. Une sortie qui en dépendrait ne se figerait pas. */
    let modeleBis = null;
    if (opts.figer) {
      modeleBis = `m_${process.pid}_bis`;
      const kb = construireModele(g, modeleBis, sorties, false);
      if (kb.length) { kb.forEach((k) => console.error(`  ✘ ${k}`)); return 1; }
    }

    const aEcrire = [];
    const refus = [];
    const ligne = (ok, nom, duree, detail, pbs = []) => {
      const f = ok ? console.log : console.error;
      f(`  ${ok ? '✔' : '✘'} ${nom.padEnd(30)} ${duree.padStart(7)}   ${detail}`);
      pbs.forEach((p) => f(`        ${p}`));
    };

    /* 4. LES ESSAIS D'UN `-f`, puis le rattrapage. */
    for (const entree of ESSAIS) {
      if (!veut(entree.nom)) continue;
      joues += 1;
      if (entree.procedure === 'rattrapage-lot-t') {
        const r = jouerRattrapage(g, entree, sorties, jour);
        let pbs = [...r.problemes];
        const a = lire(entree.nom);
        if (opts.figer) {
          const r2 = jouerRattrapage(g, entree, sorties, jour, '_bis');
          const pareil = MOITIES.every(([n]) => r.parties[n] && r2.parties[n] && r.parties[n].projection.join('\n') === r2.parties[n].projection.join('\n'));
          if (!pareil) pbs.push('deux passages de la procédure ne rendent pas la même sortie : rien à figer.');
          for (const [n] of MOITIES) {
            if (!r.parties[n]) continue;
            pbs.push(...gardesDeFiger(r.parties[n], r.source, a?.parties[n], { accepterLaPerte: opts.accepterLaPerte })
              .map((p) => `moitié « ${n} » : ${p}`));
          }
          if (pbs.length) refus.push([entree.nom, pbs]);
          else aEcrire.push([entree.nom, rattrapageVersTexte(entree.nom, r), a, r]);
          ligne(!pbs.length, entree.nom, s1(r.duree), pbs.length ? 'NON FIGÉ' : 'à figer', pbs);
          if (pbs.length) rouges += 1;
          continue;
        }
        if (a) {
          if (a.entete['notice-premier-rejeu'] !== r.notice) pbs.push(`la notice du rattrapage a changé : attendu « ${a.entete['notice-premier-rejeu']} », reçu « ${r.notice} ».`);
          for (const [n] of MOITIES) {
            if (!r.parties[n]) continue;
            if (!a.parties[n]) { pbs.push(`moitié « ${n} » absente de l’oracle.`); continue; }
            pbs.push(...comparer(entree.nom, r.parties[n], a.parties[n]).map((p) => `moitié « ${n} » : ${p}`));
          }
        }
        const nbc = MOITIES.map(([n]) => r.parties[n]?.cellules.length ?? 0).join(' / ');
        ligne(!pbs.length, entree.nom, s1(r.duree), `12 étapes · valeurs jugées ${nbc}`, pbs);
        if (pbs.length) rouges += 1;
        continue;
      }
      const source = lireSource(readFileSync(join(RACINE, `supabase/${entree.nom}.sql`), 'utf8'));
      const kf = verifierFichiersLus(source, entree.nom);
      if (kf.length) { ligne(false, entree.nom, '—', 'pas joué', kf); rouges += 1; continue; }
      const { run, r, propres, source: lue } = jouerEssai(g, modele, entree, sorties, jour);
      writeFileSync(join(sorties, `${entree.nom}.projection`), `${r.projection.join('\n')}\n`);
      const detail = `${String(r.erreurs.length).padStart(3)} erreurs attendues · ${String(r.cellules.length).padStart(3)} valeurs jugées`;
      if (opts.figer) {
        const pbs = [...propres];
        const bis = jouerEssai(g, modeleBis, entree, sorties, jour, '_bis');
        if (bis.r.projection.join('\n') !== r.projection.join('\n')) {
          const k = r.projection.findIndex((p, i) => p !== bis.r.projection[i]);
          pbs.push(`deux modèles construits l’un après l’autre ne rendent pas la même sortie (ligne ${k + 1} : « ${r.projection[k]} » / « ${bis.r.projection[k]} ») : rien à figer.`);
        }
        const ancien = lire(entree.nom);
        pbs.push(...gardesDeFiger(r, lue, ancien?.parties.essai, { accepterLaPerte: opts.accepterLaPerte }));
        if (pbs.length) { refus.push([entree.nom, pbs]); rouges += 1; } else aEcrire.push([entree.nom, essaiVersTexte(entree.nom, r), ancien, { parties: { essai: r } }]);
        ligne(!pbs.length, entree.nom, s1(run.duree), `${detail} · ${pbs.length ? 'NON FIGÉ' : 'à figer'}`, pbs);
        continue;
      }
      const a = lire(entree.nom);
      const pbs = [...propres, ...(a?.parties.essai ? comparer(entree.nom, r, a.parties.essai)
        : [`l’oracle ${DOSSIER_ATTENDUS}/${entree.nom}.txt n’a pas de partie « essai » : refigez-le.`])];
      ligne(!pbs.length, entree.nom, s1(run.duree), detail, pbs);
      if (pbs.length) rouges += 1;
    }

    /* 5. LA FAMILLE D, sur le décor de l'essai 49. */
    const procedures = PROCEDURES_A_DEUX.filter((p) => veut(p.nom));
    if (opts.figer && procedures.length) console.log('\n  (la famille D ne se fige pas : son oracle est écrit dans le script)');
    if (procedures.length && !opts.figer) {
      const decor = `decor_${process.pid}`;
      g.creerBase(decor, modele);
      const d = g.jouer(decor, 'supabase/essais-section-49.sql', join(sorties, 'decor-famille-d.sortie'));
      if (d.code !== 0) {
        procedures.forEach((p) => ligne(false, p.nom, '—', 'pas joué', [`le décor (l’essai 49) a rendu le code ${d.code}`]));
        rouges += procedures.length;
      } else {
        console.log('');
        for (const p of procedures) {
          joues += 1;
          const r = await jouerProcedure(g, decor, p, sorties);
          ligne(!r.problemes.length, p.nom, s1(r.duree), p.titre, r.problemes);
          if (r.problemes.length) rouges += 1;
        }
      }
      g.supprimerBase(decor);
    }

    /* 6. LA PARITÉ. */
    for (const p of PARITES) {
      if (!veut(p.nom)) continue;
      joues += 1;
      console.log('');
      const r = jouerParite(g, p, sorties);
      const a = lire(p.nom);
      const pbs = [...r.problemes];
      if (opts.figer) {
        if (pbs.length) { refus.push([p.nom, pbs]); rouges += 1; } else aEcrire.push([p.nom, pariteVersTexte(p, r.cas), a, null]);
      } else if (a && r.cas !== null && Number(a.entete.cas) !== r.cas) {
        /* Le NOMBRE est figé exprès : retirer des situations du générateur
           PUIS régénérer le fichier laisse `--verifier` vert (« une parité ne
           voit pas ce qui bouge des deux côtés à la fois », 2b-3). */
        pbs.push(`${r.cas} cas au lieu de ${a.entete.cas} : des situations ont été retirées (ou ajoutées) du générateur. Si c’est voulu : \`npm run essais-sql -- --figer ${p.nom}\`.`);
      }
      ligne(!pbs.length, p.nom, s1(r.duree), `${r.cas ?? '?'} cas`, pbs);
      if (pbs.length && !opts.figer) rouges += 1;
    }

    /* 7. --figer : écrire, ou refuser. */
    if (opts.figer) {
      if (opts.oracle) {
        for (const [nom, , ancien, neuf] of aEcrire) {
          if (!ancien || !neuf) continue;
          for (const [n, part] of Object.entries(neuf.parties)) {
            if (ancien.parties[n] && !comparerSens(ancien.parties[n], versAttendue(part))) refus.push([nom, [`le SENS de la partie « ${n} » a changé (codes d’erreur ou valeurs jugées) : ce n’est pas un changement d’oracle.`]]);
          }
        }
      }
      if (refus.length) {
        console.error(`\n✘ Rien n’est écrit : ${refus.length} refus.\n`);
        refus.forEach(([n, pbs]) => pbs.forEach((p) => console.error(`  ${n} : ${p}`)));
        return 1;
      }
      mkdirSync(join(RACINE, DOSSIER_ATTENDUS), { recursive: true });
      console.log('');
      for (const [nom, texte, ancien, neuf] of aEcrire) {
        writeFileSync(join(RACINE, DOSSIER_ATTENDUS, `${nom}.txt`), texte);
        if (ancien && neuf) {
          for (const [n, part] of Object.entries(neuf.parties)) {
            const av = ancien.parties[n];
            if (!av) continue;
            const ap = versAttendue(part);
            const diff = ap.sortie.filter((l, i) => l !== av.sortie[i]).length + Math.abs(ap.sortie.length - av.sortie.length);
            console.log(`  ✎ ${nom}${n === 'essai' ? '' : ` (${n})`} : erreurs ${av.erreurs.length} → ${ap.erreurs.length}, `
              + `valeurs jugées ${av.valeurs.length} → ${ap.valeurs.length}, ${diff} ligne(s) de sortie changée(s)`);
          }
        } else if (ancien && texte.includes('\nparite: ')) {
          console.log(`  ✎ ${nom} : cas ${ancien.entete.cas} → ${(texte.match(/^cas: (\d+)$/m) || [])[1]}`);
        } else console.log(`  ✎ ${nom} : figé pour la première fois`);
      }
      console.log(`\n✔ ${aEcrire.length} oracle(s) écrit(s) dans ${DOSSIER_ATTENDUS}/ : relisez le diff AVANT de commiter.\n`);
      return 0;
    }
  } catch (e) {
    if (e instanceof Environnement) {
      console.error(`\n✘ Les essais n’ont pas pu se jouer : ${e.message}\n`);
      return 2;
    }
    throw e;
  } finally {
    nettoyer();
    /* Un passage qui n'a rien joué (la machine) ne laisse pas de dossier vide. */
    if (propreSorties && existsSync(sorties) && readdirSync(sorties).length === 0) rmSync(sorties, { recursive: true, force: true });
  }

  /* 8. LE BILAN. Le code vient de `codeDuBilan`, pure, éprouvée sans base par
     `verifier-juge-sql` ; cette colle-ci y est comparée ENTIÈRE. */
  const total = ESSAIS.length + PROCEDURES_A_DEUX.length + PARITES.length;
  const nonCommites = ceQuiNEstPasCommite();
  if (nonCommites && nonCommites.length) {
    console.log(`\n  ⚠ ${nonCommites.length} fichier(s) lu(s) par les essais ne sont pas commités — GitHub jouera la version COMMITÉE :`);
    nonCommites.slice(0, 12).forEach((l) => console.log(`      ${l}`));
    console.log('    Après le commit, avant l’envoi : `npm run essais-sql -- --comme-github`.');
  }
  const bilan = codeDuBilan({ rouges, joues, total, ci: !!process.env.CI });
  if (bilan.code !== 0) {
    console.error(`\n${bilan.phrase}`);
    console.error(`  Les sorties brutes : ${sorties}\n`);
    return bilan.code;
  }
  if (propreSorties) rmSync(sorties, { recursive: true, force: true });
  console.log(`\n${bilan.phrase}\n`);
  return bilan.code;
}

export function essaiVersTexte(nom, r) {
  return [...ENTETE_ATTENDUS(nom, `supabase/${nom}.sql`), `oracle: ${ORACLE}`, `essai: ${nom}`, '', ...ecrirePartie('essai', r), ''].join('\n');
}

function rattrapageVersTexte(nom, r) {
  const o = [...ENTETE_ATTENDUS(nom, `supabase/${nom}.sql (douze étapes, sur le schéma de ${COMMIT_LOT_0A})`),
    `oracle: ${ORACLE}`, `essai: ${nom}`, `notice-premier-rejeu: ${r.notice}`, ''];
  for (const [n] of MOITIES) o.push(...ecrirePartie(n, r.parties[n]), '');
  return o.join('\n');
}

export function pariteVersTexte(p, cas) {
  return [...ENTETE_ATTENDUS(p.nom, `\`node ${p.script} --verifier\``), `oracle: ${ORACLE}`, `parite: ${p.nom}`, `cas: ${cas}`, ''].join('\n');
}

/* --comme-github (critique M6) : ce qui est joué ici doit être ce que GitHub
   jouera. Un clone propre de HEAD — l'historique entier, AUCUN fichier non
   commité, AUCUN node_modules —, `CI=true`, la même commande. */
function commeGithub(argv) {
  const sha = spawnSync('git', ['-C', RACINE, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).stdout.trim();
  const dossier = mkdtempSync(join(existsSync('/tmp') ? '/tmp' : tmpdir(), 'opus-comme-github-'));
  try {
    const c = spawnSync('git', ['clone', '--quiet', '--no-checkout', RACINE, join(dossier, 'depot')], { encoding: 'utf8' });
    const k = spawnSync('git', ['-C', join(dossier, 'depot'), 'checkout', '--quiet', '--detach', sha], { encoding: 'utf8' });
    if (c.status !== 0 || k.status !== 0) { console.error(`✘ Le clone de ${sha} a échoué : ${c.stderr}${k.stderr}`); return 2; }
    console.log(`\nComme GitHub : un clone propre de ${sha.slice(0, 7)}, sans node_modules, CI=true\n`);
    const r = spawnSync('npm', ['run', '--silent', 'essais-sql', '--', ...argv], {
      cwd: join(dossier, 'depot'), env: { ...process.env, CI: 'true' }, stdio: 'inherit',
    });
    return r.status ?? 1;
  } finally {
    rmSync(dossier, { recursive: true, force: true });
  }
}

/* Le travail ne part que si CE fichier est lancé, et pas quand on l'importe
   (`verifier-atelier`, `verifier-juge-sql`). Les chemins se comparent
   RÉSOLUS des deux côtés (relecture de 2c-E, m1) : Node résout
   `import.meta.url` à travers les liens, pas `process.argv[1]` — lancé par un
   chemin qui passe par un lien (sur un Mac, `/tmp` en est un), le script ne
   faisait RIEN et rendait 0. */
const lanceDirectement = () => {
  if (!process.argv[1]) return false;
  try { return realpathSync(process.argv[1]) === realpathSync(ICI); } catch { return false; }
};

if (lanceDirectement()) {
  principal(process.argv.slice(2)).then((code) => process.exit(code), (e) => {
    console.error(`\n✘ Le script a planté : ${e.stack || e}\n`);
    process.exit(2);
  });
}
