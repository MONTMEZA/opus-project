/**
 * Les textes légaux : cohérence avec le STATUT déclaré.
 *
 * POURQUOI CE SCRIPT EXISTE
 * -------------------------
 * Ce qu'il faut afficher dépend entièrement du statut juridique du projet.
 * Afficher « SAS au capital de… » quand on est micro-entrepreneur est aussi
 * faux que de ne rien afficher du tout — et une mention légale fausse engage
 * la responsabilité de celui qui la publie.
 *
 * Le piège précis qu'on veut éviter : passer STATUT à 'micro' ou 'societe'
 * en oubliant de remplir les champs, et ne s'en apercevoir qu'une fois
 * l'application en ligne. Ici, l'oubli se voit tout de suite.
 *
 * À LIRE AVANT LA PARTIE « TARIFS ET PRIX » : UN CONTRÔLE QUI LIT DU TEXTE
 * NE PEUT PAS VOIR TOUTES LES FORMES QU'UN SQL PEUT PRENDRE ; LA PREUVE DE
 * SÉCURITÉ EST L'ESSAI, QUI INTERROGE LE CATALOGUE DE LA BASE REJOUÉE. Ce
 * fichier lit `schema.sql` comme du texte pour tenir la promesse « vos tarifs
 * et vos prix » (la liste fermée des lecteurs, C16, les vues, les fonctions
 * Edge). Il attrape tôt les fautes ordinaires ; il ne PROUVE rien. Les deux
 * relectures de l'étape 3 du lot 1 l'ont montré sur des copies sabotées,
 * fuites à l'appui (B lisait 86 545 c, les prix de A) : guillemets, `begin
 * atomic`, corps entre APOSTROPHES, PROCÉDURE, `public . x`, `insert into x
 * (cols)` non qualifié, appel non qualifié… Les motifs ci-dessous en
 * reconnaissent désormais la plupart ; ce qu'ils manqueront demain, c'est
 * `supabase/essais-section-49.sql` qui le tient, par le catalogue :
 *   - toute `security definer`, quels que soient son nom, son corps, son genre
 *     et la façon d'écrire la table — cas 27b et 27c, deux listes FERMÉES
 *     (sabotages N6, N7, N7b, N7c, N8, N9, N10, N11) ;
 *   - les politiques des tables du devis, quel que soit leur nom — cas 12 et
 *     28 (`pg_policies` ; N1 à N4) ;
 *   - les DROITS de table et de colonne, quelle que soit l'écriture du
 *     `grant` (sans `public.`, en masse sur les tables, par colonne, à PUBLIC)
 *     — cas 26 (N5, N5b, N12) : ce fichier ne les lit pas du tout ;
 *   - les vues et les RÈGLES — cas 27e.
 *
 * node scripts/verifier-legal.mjs
 */
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import {
  VERSION, STATUT, DOMAINE, EDITEUR, MENTIONS, CGU, CONFIDENTIALITE,
  editeurComplet, manquesEditeur, rappelStatut,
  CE_QUI_RESTE_EN_LIGNE, CE_QUI_EST_GARDE, CE_QUE_LA_SUPPRESSION_GARDE,
  EFFACEMENT_CLOUDINARY, PAYS_CLOUDINARY, EXCLUSIONS_DE_L_EXPORT, BORNES_DE_L_EXPORT,
  MENTIONS_RELUES_PAR, MENTIONS_RELUES_LE, MENTIONS_RELUES_EMPREINTE,
} from '../src/data/legal.js';
import {
  AVERTISSEMENT_SUSPENSION, RAPPEL_SUSPENSION, METIERS_FIGES_SUSPENSION,
} from '../src/lib/verification.js';

let echecs = 0;
const verifier = (nom, ok, detail = '') => {
  if (ok) { console.log(`  ✔ ${nom}`); return; }
  echecs += 1;
  console.error(`  ✘ ${nom}${detail ? `\n      ${detail}` : ''}`);
};

const STATUTS = ['essai', 'particulier', 'micro', 'societe'];

console.log(`\nStatut déclaré : « ${STATUT} »`);
verifier('le statut est l’un des quatre prévus', STATUTS.includes(STATUT),
  `attendu : ${STATUTS.join(', ')}`);
verifier('la version est une date lisible', /^\d{4}-\d{2}-\d{2}$/.test(VERSION), VERSION);
/* 2c-3b-1 (section 55.2 ; cahier 2c-3b §3.6, sabotage S22) : le statut que
   la BASE imprime sur un devis validé (« Document d’essai — sans valeur »
   tant qu'il vaut `essai`) est celui que déclare ce fichier. Le changer dans
   `legal.js` sans changer `statut_d_opus()` (une migration) imprimerait
   l'ancien sur chaque devis figé ; l'inverse, un statut que les textes ne
   tiennent pas. Lu dans le schéma, commentaires retirés : UNE définition,
   et son corps rend exactement le littéral de `STATUT`. */
{
  const schemaStatut = readFileSync('supabase/schema.sql', 'utf8').replace(/--[^\n]*/g, '');
  const defs = [...schemaStatut.matchAll(/create\s+(?:or\s+replace\s+)?function\s+public\.statut_d_opus\s*\(\s*\)([\s\S]*?)\$\$([\s\S]*?)\$\$/gi)];
  const corps = defs.length === 1 ? defs[0][2].replace(/\s+/g, ' ').trim() : '';
  verifier('`statut_d_opus()` (section 55, ce que la base imprime sur un devis validé) rend EXACTEMENT `STATUT` — une seule définition',
    defs.length === 1 && corps === `select '${STATUT}'::text`, `${defs.length} définition(s) ; corps « ${corps} »`);
}

console.log('\nLes trois textes');
[['MENTIONS', MENTIONS], ['CGU', CGU], ['CONFIDENTIALITE', CONFIDENTIALITE]].forEach(([nom, blocs]) => {
  verifier(`${nom} : ${blocs.length} sections, toutes remplies`,
    blocs.length > 0 && blocs.every((b) => b.titre && b.texte && b.texte.trim().length > 20),
    (blocs.find((b) => !b.texte || b.texte.trim().length <= 20) || {}).titre);
});
/* ------------------------------------------------------------------ */
/*  L'ADRESSE DE CONTACT — et le défaut du 12/10/2026                  */
/*                                                                     */
/*  Ce contrôle disait seulement : « il y a un @ ». Il est donc passé   */
/*  au vert pendant des semaines sur `contact@opus-project.fr` — un     */
/*  domaine qui appartient à ÉLECTRICITÉ DE FRANCE (vérifié au          */
/*  registre du .fr). L'adresse était parfaitement bien formée, elle    */
/*  était affichée à ONZE endroits des textes légaux, et personne       */
/*  n'aurait jamais pu relever cette boîte.                            */
/*                                                                     */
/*  C'est la famille de défauts que ce projet connaît bien : un         */
/*  contrôle qui vérifie une SYNTAXE au lieu d'une PROPRIÉTÉ. Qu'une    */
/*  adresse existe et soit RELEVÉE, aucun script ne peut le savoir —    */
/*  d'où un DRAPEAU que seul un humain coche, sur le modèle             */
/*  d'`identiteRemiseALHebergeur` et de `contratSousTraitance`.         */
/* ------------------------------------------------------------------ */
const aUneAdresse = typeof EDITEUR.email === 'string' && /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(EDITEUR.email);

verifier('si une adresse est écrite, elle est bien formée',
  EDITEUR.email === null || aUneAdresse,
  `email = ${JSON.stringify(EDITEUR.email)}`);

/* CELLE-CI SE VÉRIFIE MÉCANIQUEMENT, et elle aurait attrapé EDF toute seule :
   une adresse de contact est sur LE domaine du projet, pas sur un autre. */
verifier('le domaine du projet est nommé et plausible',
  typeof DOMAINE === 'string' && /^[a-z0-9-]+\.[a-z]{2,}$/i.test(DOMAINE), DOMAINE);

verifier(`une adresse écrite est SUR le domaine du projet (@${DOMAINE})`,
  !aUneAdresse || EDITEUR.email.toLowerCase().endsWith(`@${DOMAINE.toLowerCase()}`),
  `email = ${JSON.stringify(EDITEUR.email)} — attendu un @${DOMAINE}. Le `
  + '12/10/2026, l’adresse écrite ici était sur opus-project.FR, qui '
  + 'appartient à ÉLECTRICITÉ DE FRANCE. Une adresse sur un domaine qu’on ne '
  + 'possède pas ne sera jamais relevée, et les textes légaux promettent une '
  + 'réponse sous un mois.');

verifier('une adresse écrite est confirmée RELEVÉE par un humain',
  !aUneAdresse || EDITEUR.emailReleve === true,
  'EDITEUR.email est renseigné mais emailReleve vaut false. Une adresse '
  + 'publiée dans les textes légaux doit EXISTER et être relevée : c’est '
  + 'par là qu’on exerce ses droits, et la confidentialité promet une '
  + 'réponse sous un mois. Le 12/10/2026, l’adresse écrite ici était sur '
  + 'un domaine appartenant à EDF.');

verifier('le drapeau n’est pas coché sans adresse',
  !(EDITEUR.emailReleve === true && !aUneAdresse),
  'emailReleve vaut true alors qu’aucune adresse n’est écrite.');

/* ET LE GARDE-FOU MÉCANIQUE : on relit les textes ENGENDRÉS. Une adresse
   manquante ne doit jamais se voir à l'écran sous la forme d'un « null » —
   c'est ce qui arriverait si quelqu'un remettait `${EDITEUR.email}` dans un
   texte au lieu de passer par `ligneContact()` ou `parEcrit()`. */
const TOUS_LES_TEXTES = [...MENTIONS, ...CGU, ...CONFIDENTIALITE];
/* LA SOUS-CHAÎNE, SAUF UN MOT FRANÇAIS QUI CONTINUE — 15/10/2026.

   Un premier relâchement cherchait le MOT « null » (`\bnull\b`), parce que
   la suite de lettres avait refusé « ne s’affiche nulle part ». La
   relecture adverse l'a démoli : une valeur absente COLLÉE à un mot
   (`'Données d’entreprise' + EDITEUR.email`) donne « entreprisenull »,
   sans frontière de mot, et le contrôle passait au vert — pendant qu'il
   servait à laisser passer une phrase FAUSSE (« ne s’affiche nulle part »,
   corrigée depuis dans « Le badge vérifié »). On a tordu le contrôle au
   lieu de corriger le texte.

   On cherche donc de nouveau la sous-chaîne, n'importe où, et on n'épargne
   QUE ce qui est un mot français : « null » suivi d'une lettre (« nulle »,
   « nullement »). « entreprisenull », « null : », « (null) » sont refusés. */
const TROUS = [
  ['null', /null(?![a-zàâäéèêëïîôöùûüç])/i],
  ['undefined', /undefined/i],
  ['[object', /\[object/],
  ['NaN', /NaN/],
];
const trouves = TOUS_LES_TEXTES
  .flatMap((b) => TROUS.filter(([, motif]) => motif.test(String(b.texte)))
    .map(([t]) => `${b.titre} → « ${t} »`));
verifier('aucun texte légal n’affiche « null » ni « undefined »',
  trouves.length === 0, trouves.join(' · '));

/* Et dès qu'on quitte l'essai, l'adresse devient OBLIGATOIRE : la loi pour la
   confiance dans l'économie numérique exige un moyen de contact, et le RGPD
   une voie pour l'opposition et la limitation — les deux seuls droits qui ne
   s'exercent pas par un bouton dans Opus. */
if (STATUT !== 'essai') {
  verifier('une adresse de contact est donnée (obligatoire hors essai)',
    aUneAdresse && EDITEUR.emailReleve === true,
    'Sans elle, les textes annoncent eux-mêmes que l’opposition et la '
    + 'limitation ne peuvent pas s’exercer — ce qui est vrai, et ce qui ne '
    + 'peut pas rester vrai une fois ouvert au public.');
}

console.log('\nCohérence avec le statut');
verifier('« complet » et « ce qui manque » disent la même chose',
  editeurComplet() === (manquesEditeur().length === 0));

/* La vérification qui compte vraiment dès qu'on quitte l'essai : plus rien
   ne doit manquer, sinon l'application affichera un bandeau orange à des
   utilisateurs réels. */
if (STATUT !== 'essai') {
  verifier('plus rien ne manque pour ce statut', editeurComplet(),
    manquesEditeur().join(' · '));
}

if (STATUT === 'essai') {
  verifier('un essai n’exige rien de plus', manquesEditeur().length === 0);
  verifier('mais le rappel « pas encore public » est bien affiché', !!rappelStatut());
  verifier('aucune mention n’invente une identité',
    !MENTIONS.some((b) => /\[à compléter/.test(b.texte) && b.titre === 'Éditeur'));
}

if (STATUT === 'particulier') {
  verifier('la dispense d’anonymat suppose l’identité remise à l’hébergeur',
    EDITEUR.identiteRemiseALHebergeur === true,
    'article 6-III-2 de la LCEN : sans cette remise, la dispense ne s’applique pas');
  verifier('le rappel « la dispense tombe si ça rapporte » est affiché', !!rappelStatut());
}

if (STATUT === 'micro' || STATUT === 'societe') {
  verifier('le numéro d’immatriculation est renseigné', !!EDITEUR.siren);
  verifier('l’adresse est renseignée', !!EDITEUR.adresse);
  verifier('le nom est renseigné', !!EDITEUR.denomination);
  verifier('aucun « [à compléter] » ne subsiste dans les mentions',
    !MENTIONS.some((b) => b.texte.includes('[à compléter')),
    (MENTIONS.find((b) => b.texte.includes('[à compléter')) || {}).titre);
}

if (STATUT === 'micro') {
  verifier('pas de forme juridique ni de capital affichés',
    !MENTIONS.some((b) => /capital/i.test(b.texte)),
    'une entreprise individuelle n’a ni l’un ni l’autre');
}

if (STATUT === 'societe') {
  verifier('un directeur de la publication est désigné', !!EDITEUR.directeurPublication);
}

console.log('\nCe que les textes doivent dire, quel que soit le statut');
const tout = [...MENTIONS, ...CGU, ...CONFIDENTIALITE].map((b) => b.texte).join(' ');
verifier('l’envoi de texte à l’IA est annoncé', /Anthropic/.test(tout));

/* LE DESTINATAIRE QU'ON OUBLIE PARCE QU'IL EST PUBLIC. Ce contrôle ne
   réclamait qu'`Anthropic` : une section « à qui vos données sont
   transmises » qui ne nomme pas la Base Adresse Nationale le satisfaisait,
   alors que chaque champ de lieu du projet l'interroge depuis le premier
   jour — et que depuis le 11/10/2026 c'est l'ADRESSE D'UN CLIENT qui y
   part, celle d'une personne qui n'a pas de compte et n'a rien accepté.
   Un oubli de bonne foi reste un destinataire non déclaré. */
/* ET DANS LA BONNE SECTION. Mesuré en cassant : retirer la Base Adresse de
   « À qui vos données sont transmises » laissait le contrôle VERT, parce
   que la section du carnet de clients la nomme aussi. Or c'est la section
   des destinataires qu'on va lire pour savoir à qui ses données partent —
   un contrôle qui accepte n'importe quel endroit vise une PLACE et non une
   chose, ce qui est la faute que ce projet documente depuis le 05/10. */
const destinataires = CONFIDENTIALITE
  .filter((b) => /transmises/i.test(b.titre))
  .map((b) => b.texte)
  .join(' ');
verifier('la section des destinataires EXISTE',
  destinataires.length > 50,
  'Sans elle, la vérification suivante passerait au vert en n’éprouvant '
  + 'rien — le défaut que ce projet traque depuis `verifier-montage`.');
verifier('la Base Adresse Nationale y est nommée',
  /Base Adresse Nationale/.test(destinataires)
  && /api-adresse\.data\.gouv\.fr/.test(destinataires),
  'Chaque suggestion de ville ou d’adresse lui envoie le texte en cours de '
  + 'saisie, depuis le premier jour — et depuis le 11/10 c’est l’adresse '
  + 'd’un CLIENT, donc d’une personne qui n’a pas de compte. Il faut la '
  + 'nommer là où on cherche les destinataires.');

/* ET DANS LA MÊME SECTION, pour la même raison, mesurée au même sabotage :
   la phrase « jamais le nom de votre client » existe aussi dans la section
   du carnet, donc la chercher dans TOUS les textes laissait le contrôle
   vert alors que la section des destinataires ne disait plus rien. */
verifier('…et ce qui part y est dit : le texte tapé, jamais le nom du client',
  /seul le texte/.test(destinataires)
  && /jamais celui de votre client/.test(destinataires),
  'Nommer un destinataire sans dire ce qu’on lui envoie laisse croire au '
  + 'pire. Ce qui part est le texte en cours de saisie, et rien d’autre.');
verifier('l’absence de cookies est expliquée, pas passée sous silence',
  /cookie/i.test(tout));
verifier('la suppression du compte est annoncée', /[Ss]upprimer (mon|votre) compte/.test(tout));
verifier('le droit de récupérer ses données est annoncé', /portabilité/i.test(tout));
verifier('la CNIL est citée comme recours', /CNIL/.test(tout));
verifier('le délai d’examen des signalements est annoncé', /48\s*heures/.test(tout));

/* LE CARNET DE CLIENTS RENVERSE LES RÔLES (section 41, 11/10/2026).
   Partout ailleurs, l'éditeur est responsable du traitement : les données
   sont celles que ses utilisateurs ont écrites sur EUX-MÊMES. Un carnet de
   clients porte le nom et l'adresse de personnes qui n'ont pas de compte :
   l'artisan en est le responsable, et Opus son SOUS-TRAITANT (art. 28).

   > **`STATUT = 'essai'` ne protège rien ici.** Le premier vrai client
   > inscrit dans un carnet est une personne qui n'a rien accepté. Mais
   > aujourd'hui le seul artisan de cette base est aussi l'éditeur : il n'y
   > a pas encore deux parties à lier par un contrat. D'où deux exigences
   > de force différente. */
verifier('le carnet de clients et son régime sont annoncés',
  /carnet de clients/i.test(tout) && /sous-traitant/i.test(tout),
  'Une table qui porte des données personnelles sur des TIERS doit être '
  + 'annoncée dans la politique de confidentialité, et son régime dit. '
  + 'Sans cela, la seule chose écrite reste « le responsable du traitement '
  + 'est l’auteur de l’application » — ce qui est faux pour ces lignes-là.');

if (STATUT !== 'essai') {
  /* ET LÀ, CE N'EST PLUS UNE ANNONCE : il faut l'acte juridique. */
  /* ON VÉRIFIE UN DRAPEAU, PAS UNE PHRASE. Le premier jet cherchait les
     mots « contrat de sous-traitance » dans les textes : il est passé au
     VERT aussitôt, puisque le texte qui ANNONCE le contrat les contient.
     Un contrôle satisfait par sa propre documentation ne garde rien —
     c'est, pour la dixième fois, le défaut que ce projet traque depuis
     `verifier-montage`. Seul un humain sait si l'acte existe. */
  verifier('un contrat de sous-traitance existe VRAIMENT',
    EDITEUR.contratSousTraitance === true,
    'Dès qu’un AUTRE artisan que l’éditeur tient un carnet de clients, '
    + 'l’article 28.3 du RGPD exige un acte juridique entre eux — huit '
    + 'obligations nommées. Tant qu’il n’existe pas, on ne quitte pas '
    + '« essai ». Mettre `EDITEUR.contratSousTraitance` à `true` sans '
    + 'l’avoir écrit serait une fausse mention légale, et une fausse '
    + 'mention légale engage la responsabilité de son auteur.');

  verifier('…et le texte ne l’annonce plus au futur',
    !/n’est pas encore\s*'?\s*\+?\s*'?\s*publié/i.test(tout)
    && !/sera publié ici/i.test(tout),
    'Le texte est branché sur le drapeau, pas sur le statut : il doit avoir '
    + 'changé de branche en même temps.');
}

/* ==================================================================
   LE SIRET, CONDITION DE L'INSCRIPTION PROFESSIONNELLE — 15/10/2026
   (section 45 de `schema.sql`, relecture « droit » du plan, constats 5,
   9 à 13). Chaque exigence vise la SECTION où l'on va chercher
   l'information, jamais « quelque part dans les textes » : la leçon de la
   Base Adresse, que ce fichier a apprise en se laissant tromper.
   ================================================================== */
console.log('\nLe SIRET : ce qu’il ouvre, ce qu’il ne prouve pas');
{
  const section = (blocs, motif) => blocs.filter((b) => motif.test(b.titre))
    .map((b) => b.texte).join(' ');

  verifier('la version des textes a changé avec le lot (15/10/2026 au moins)',
    VERSION >= '2026-10-15',
    `VERSION = ${VERSION}. Qui peut s’inscrire, la décision automatique, ce qui est `
    + 'collecté ont changé DE FOND : une acceptation ancienne ne couvre pas ces textes.');

  const destinatairesSiret = section(CONFIDENTIALITE, /transmises/i);
  verifier('le service de l’État est nommé parmi les destinataires',
    /recherche-entreprises\.api\.gouv\.fr/.test(destinatairesSiret),
    'chaque consultation lui envoie un numéro : un destinataire non déclaré, même '
    + 'public, reste non déclaré');
  verifier('…et ce qui part y est dit : seul ce numéro',
    /seul ce numéro/.test(destinatairesSiret),
    'nommer un destinataire sans dire ce qu’on lui envoie laisse croire au pire');

  const collecte = section(CONFIDENTIALITE, /Ce que nous collectons/);
  verifier('« Ce que nous collectons » nomme le SIRET',
    /SIRET/.test(collecte),
    'il est collecté depuis le premier jour (l’ancien champ libre) ; depuis ce lot, '
    + 'avec ce que le répertoire en dit');
  verifier('…et l’empreinte d’adresse IP, sans prétendre que l’adresse n’est jamais vue',
    /empreinte/.test(collecte) && !/adresse IP n.est jamais conservée/i.test(collecte),
    'les journaux de l’hébergeur gardent l’IP en clair (mesuré) : « jamais '
    + 'conservée » serait faux');

  const mentions = MENTIONS.map((b) => b.texte).join(' ');
  verifier('les mentions citent la source : www.insee.fr et la Licence Ouverte',
    /www\.insee\.fr/.test(mentions) && /Licence Ouverte/.test(mentions),
    'la Licence Ouverte 2.0 l’exige pour toute réutilisation de Sirene');
  verifier('…et disent que ce n’est pas une caution de l’État',
    /ni agrément ni caution/.test(mentions),
    'la même licence interdit de suggérer une reconnaissance par l’INSEE');

  /* L'ARTICLE 22 : une décision automatique qui peut refuser un compte doit
     être annoncée, ET dire comment la faire revoir par un humain — dans la
     MÊME section, sinon l'une se lit sans l'autre. */
  const unAutre = CONFIDENTIALITE.some((b) => /automatique/i.test(b.texte) && /humain/i.test(b.texte));
  verifier('la décision automatique est annoncée, avec son réexamen humain, ensemble',
    unAutre,
    'RGPD, article 22 (supposé par la relecture, Légifrance étant injoignable) : '
    + 'refuser un compte professionnel peut affecter quelqu’un');

  verifier('« Qui peut s’inscrire » dit la règle : répertoire, une entreprise un compte',
    /répertoire Sirene/.test(section(CGU, /Qui peut/)) && /un seul compte professionnel/.test(section(CGU, /Qui peut/)),
    '« une activité réellement déclarée » était une déclaration que rien ne '
    + 'contrôlait, et l’unicité n’y était pas');

  verifier('l’usurpation d’une entreprise et son issue sont écrites',
    /SIRET d’une entreprise qui n’est pas la sienne/.test(section(CGU, /interdit/))
    && /retirée du compte/.test(section(CGU, /interdit/)),
    'vrai depuis `admin_retirer_entreprise` : sans ce texte, le retrait n’a pas de '
    + 'fondement écrit');

  verifier('le justificatif d’une demande est couvert par « Vos documents professionnels »',
    /demande d’ouverture de compte/.test(section(CONFIDENTIALITE, /documents professionnels/)),
    'il vit dans le même espace privé que le Kbis : le texte doit le dire');

  /* LES TROIS PHRASES QUI NE DOIVENT PLUS JAMAIS REVENIR. */
  verifier('plus de « six mois, comme la loi l’impose » : c’était faux',
    !/six mois/.test(tout) && !/comme la loi l.impose/.test(tout),
    'en offre gratuite, Supabase garde ses journaux un jour (mesuré par la '
    + 'relecture) ; et rien ne fondait « la loi l’impose »');
  /* AUCUNE DURÉE CHIFFRÉE POUR L'EMPREINTE NI POUR LA CONSULTATION — la
     première version ne connaissait que « au plus tard » et « sous » : « dans
     les 24 heures » passait (relecture adverse). On refuse donc tout nombre
     d'heures ou de jours dans la même phrase que l'empreinte ou que le
     résultat d'une consultation. */
  const combien = section(CONFIDENTIALITE, /Combien de temps/);
  const phrasesDuree = combien.split(/(?<=[.;:])\s+/)
    .filter((p) => /empreinte|résultat d.une consultation/i.test(p))
    .filter((p) => /\b\d+\s*(h|heures?|jours?|semaines?|mois|ans?)\b/i.test(p));
  verifier('aucune durée promise pour l’empreinte d’IP ni pour la consultation : rien ne la tient',
    phrasesDuree.length === 0,
    `${phrasesDuree.join(' | ')} — la purge n’a lieu qu’à l’occasion d’une consultation : `
    + 'sans appel pendant un mois, les lignes restent. Promettre une durée qu’on ne tient '
    + 'pas est pire que n’en promettre aucune');
  /* Et aucune promesse sur l'adresse IP elle-même : les journaux de
     l'hébergeur la gardent en clair. « N'est jamais enregistrée » passait,
     parce que seul « n'est jamais conservée » était refusé. */
  verifier('aucune promesse que l’adresse IP ne serait jamais gardée',
    !/adresse IP[^.]{0,40}jamais\s+(conserv|enregistr|gard|stock|rang)/i.test(tout)
    && !/jamais[^.]{0,20}(conserv|enregistr|gard|stock)\w*[^.]{0,20}adresse IP/i.test(tout),
    'les journaux techniques de l’hébergeur contiennent l’adresse IP des appareils');

  /* LE VOCABULAIRE DU BADGE, PARTOUT — la première version ne connaissait
     que deux expressions exactes : « Entreprise vérifiée au répertoire
     Sirene » passait (relecture adverse). Le niveau du répertoire ne dit
     jamais « vérifié(e) » d'une entreprise ou d'un SIRET, ni « vérifié au
     registre / au répertoire » — section du badge comprise. */
  verifier('aucune mention « entreprise / SIRET … vérifié(e) » ni « vérifié(e) au registre / au répertoire »',
    !/(entreprise|siret)[^.]{0,40}v[ée]rifi[ée]/i.test(tout.replace(/vérification à la main/gi, ''))
    && !/v[ée]rifi[ée]e?s?\s+au\s+(registre|répertoire)/i.test(tout)
    && !/SIRET actif/i.test(tout),
    'le plan l’a écartée : obtenue en trente secondes avec le numéro d’un autre, '
    + 'elle serait un outil d’hameçonnage — et les textes ne décrivent pas ce qui '
    + 'n’existe pas');
  /* « CERTIFICAT » EST PERMIS, ET LUI SEUL (étape 2b-6, 24/11/2026, décidé
     EN LE DISANT). Jusqu'ici la racine « certifi » entière était refusée.
     Depuis 2b-6, les textes nomment la PIÈCE qu'un organisme délivre à
     l'artisan — « le certificat » d'un signe de qualité (cahier 2b-6 §4 :
     « Ce que nous collectons », « Vos documents professionnels », « Combien
     de temps ») — et c'est le mot de l'écran (« Joindre le certificat »). Un
     certificat est un document délivré par un TIERS, pas une caution d'Opus,
     de l'État ni de l'INSEE. Ce qui reste refusé, et c'est le but de la
     garde : « certifié », « certifie », « certifier », « certification »,
     « certificateur »… — toute autre forme du mot (cahier 2b-6, T10). Le
     motif est éprouvé juste en dessous : il doit refuser les unes et
     laisser l'autre. */
  const CERTIFI = /certifi(?!cats?(?![\p{L}_]))/iu;
  verifier('…ni rien qui suggère une caution publique (certifié, agréé, validé par l’État ou l’INSEE) — « certificat », la pièce d’un organisme, seul permis',
    !CERTIFI.test(tout.replace(/ni agrément ni (caution|une validation)[^.]*\./gi, ''))
    && !/agré[ée]|validée? par l.(État|INSEE)/i.test(
      tout.replace(/ni agrément ni (caution|une validation)[^.]*\./gi, '')),
    'la Licence Ouverte interdit de suggérer une reconnaissance de l’INSEE');
  verifier('…et le motif est éprouvé : il refuse « certifié », « certifie », « certification », « certifier », « certificateur », et laisse « certificat », « certificats »',
    ['certifié', 'Certifiée', 'il certifie', 'la certification', 'certifier', 'un certificateur'].every((t) => CERTIFI.test(t))
    && ['le certificat', 'les certificats de vos signes', 'Certificat.'].every((t) => !CERTIFI.test(t)));

  /* LA CONSULTATION NE S'AFFICHE PAS SUR LA FICHE PUBLIQUE — et c'est tout
     ce qu'on peut dire : « Mon profil », le rappel de vérification, « Mon
     entreprise » et l'administration la montrent. « Ne s'affiche nulle
     part » était faux, dans un texte opposable. */
  verifier('« Le badge vérifié » dit que la consultation n’apparaît pas sur la fiche PUBLIQUE',
    /fiche publique/i.test(section(CGU, /badge/i))
    && !/s.affiche nulle part/i.test(section(CGU, /badge/i)),
    'elle s’affiche à son titulaire et à l’administration : seule la fiche publique ne la montre pas');

  /* LE NOM COMPLET DU RÉPERTOIRE est recopié dans l'identité privée ; pour
     un entrepreneur individuel, c'est son nom civil. */
  verifier('« Ce que nous collectons » nomme le nom complet du répertoire',
    /nom complet/i.test(section(CONFIDENTIALITE, /Ce que nous collectons/)),
    'une donnée obtenue auprès d’une autre source que la personne doit être nommée');

  /* LA PORTE QUI N'EXISTE PAS POUR UN PRO : la demande à la main est
     réservée aux comptes particuliers (et à l'inscription). */
  verifier('« Ce qui est interdit » ne promet pas la demande à la main à un compte déjà professionnel',
    /compte déjà professionnel ne peut pas encore/i.test(section(CGU, /interdit/)),
    'la base refuse la demande d’un pro (`not est_un_pro()`), et l’application le dit');

  /* LA DATE DE MISE À JOUR : là où elle est vraiment écrite, et le
     répertoire ne la publie pas toujours. */
  verifier('les Sources ne promettent pas la date « à chaque donnée affichée »',
    !/chaque donnée affichée/i.test(mentions) && /Mon entreprise/.test(section(MENTIONS, /Sources/)),
    'le rappel de vérification et la ligne sous le nom n’en portent pas');
}

/* ==================================================================
   LES TARIFS D'UN ARTISAN — l'engagement écrit du 18/10/2026
   (lot 0a du devis, section 46 de `schema.sql`).

   Le propriétaire a tranché le préalable de `DONNEES-DES-ARTISANS.md` §5.2
   — « personne ne lit les prix d'un autre artisan, éditeur SQL compris » —
   par un ENGAGEMENT ÉCRIT. Un engagement se vérifie de deux façons, et il
   faut les deux :

     - LE TEXTE dit vrai : c'est un engagement, PAS une impossibilité
       technique (l'éditeur pourrait lire la base avec les outils de
       l'hébergeur), et il ne promet aucun journal des lectures, qui
       n'existe pas encore ;
     - LE CODE rend vraie la phrase « aucun écran d'Opus ne les montre à un
       autre » : l'API ne les lit que pour le compte connecté, ou ne lit
       que des lignes AFFICHÉES ; la base ne les ouvre en écriture qu'à leur
       titulaire et, depuis le lot T (19/10/2026), en lecture aux seuls
       PARTICULIERS pour l'artisan qui choisit de les afficher — aucune
       politique pour `anon` ni pour l'administration, aucune fonction hors
       d'une liste fermée ne les lit. Le jour où un écran d'administration
       les afficherait, le texte opposable deviendrait faux : c'est CE
       contrôle qui doit rougir, pas un lecteur des conditions six mois
       plus tard.

   Les phrases sont cherchées DANS LEUR SECTION, jamais « quelque part » :
   la leçon de la Base Adresse.
   ================================================================== */
console.log('\nLes tarifs d’un artisan : un engagement écrit, et le code qui le rend vrai');
/* LES PROPOSITIONS d'un texte : bornées par . ; : ? ! (l'espace français
   avant les deux-points compris) ou par un tiret long. Une négation, un
   « artisan » ou « éditeur », un verbe de lecture — chacun en mot entier :
   dans un texte français, `\b` ne voit pas une lettre accentuée. */
const propositionsDe = (texte) => String(texte || '').split(/\s*[.;:!?](?:\s+|$)|\s+—\s+/).filter(Boolean);
const NEGATION = /(^|[^\p{L}])(ne|ni|jamais|aucune?|personne)(?![\p{L}])|(^|[^\p{L}])n’/u;
const ARTISAN_OU_EDITEUR = /(^|[^\p{L}])(artisans?|éditeur)(?![\p{L}])/u;
const LIRE_OU_VOIR = /(^|[^\p{L}])(lire|lisent|lit|lisibles?|voir|voit|voient|consult\p{L}*|affich\p{L}*|montr\p{L}*)(?![\p{L}])/u;
{
  const section = (blocs, motif) => blocs.filter((b) => motif.test(b.titre))
    .map((b) => b.texte).join(' ');
  const engagement = section(CGU, /tarifs et vos prix/i);

  /* LE LOT T (19/10/2026) A CHANGÉ CE QUI EST PRIVÉ : des tarifs peuvent
     devenir lisibles par les particuliers, au choix de l'artisan. C'est un
     changement de fond, donc une version nouvelle. */
  verifier('la version des textes a changé avec les tarifs réunis (19/10/2026 au moins)',
    VERSION >= '2026-10-19',
    `VERSION = ${VERSION}. Des tarifs qui peuvent devenir lisibles par les particuliers, c’est un `
    + 'changement de fond : une acceptation ancienne ne le couvre pas.');
  /* L'ENGAGEMENT PORTE SUR CE QUI N'EST PAS AFFICHÉ — les tarifs affichés,
     tout particulier connecté les lit déjà. « il s'engage à ne pas les
     consulter », l'ancienne formule, promettrait de ne pas regarder ce que
     n'importe quel particulier voit. */
  verifier('les conditions portent l’engagement de l’éditeur sur les prix QU’UN ARTISAN N’AFFICHE PAS',
    engagement.length > 0 && /s’engage à ne pas consulter ceux que vous n’affichez pas/.test(engagement)
    && !/s’engage à ne pas les consulter/.test(engagement)
    && /outils d’administration/.test(engagement),
    'section « Vos tarifs et vos prix » introuvable, ou sans l’engagement restreint aux tarifs non '
    + 'affichés, par les outils d’administration de la base');
  verifier('…dit que c’est un ENGAGEMENT, pas une impossibilité technique',
    /pas une impossibilité technique/.test(engagement),
    'l’éditeur peut lire la base avec les outils de l’hébergeur : écrire le contraire dans un '
    + 'texte opposable serait une fausse promesse, qui engage son auteur');
  const sansAveu = tout.replace(/pas une impossibilité technique/g, '');
  verifier('…et aucun texte ne prétend que l’éditeur NE PEUT PAS lire les prix',
    !/ne (peut|pourra|pourrait|sait)\s+(pas|jamais|en aucun cas)[^.]{0,80}(prix|tarif)/i.test(sansAveu)
    && !/impossib[^.]{0,80}(prix|tarif)/i.test(sansAveu),
    'c’est le seul mensonge qu’on serait tenté d’écrire, et le plus grave');
  /* NI UN JOURNAL QUI EXISTERAIT, NI UN JOURNAL QUI VIENDRAIT. « Aucun
     journal n'enregistre ENCORE une telle lecture » laissait attendre un
     journal dans un texte opposable, et « un journal viendra en 2027 »
     passait ce contrôle (relecture du 18/10/2026, éprouvé). Le journal est
     « pour plus tard, quand il y aura du monde » : une note dans
     `docs/A-FAIRE.md`, jamais une promesse aux artisans. */
  const futur = /(encore|viendra|sera|seront|prévu|prévue|bientôt|prochainement|à venir|\b20\d\d\b)(?![\p{L}])/iu;
  const phrasesJournal = engagement.split(/(?<=\.)\s+/).filter((ph) => /journal|registre des lectures/i.test(ph));
  verifier('…ni qu’un journal enregistre les lectures, ni qu’il en viendra un : il n’existe pas',
    /aucun journal/.test(engagement)
    && !/(chaque|toute) lecture[^.]{0,40}(est|sera) (enregistrée|journalisée|tracée|consignée)/i.test(tout)
    && phrasesJournal.length > 0 && phrasesJournal.every((ph) => !futur.test(ph)),
    `${phrasesJournal.filter((ph) => futur.test(ph)).join(' | ') || 'aucune phrase sur le journal'} — `
    + 'le journal des lectures est « pour plus tard, quand il y aura du monde » (docs/A-FAIRE.md), '
    + 'pas une promesse');
  /* ------------------------------------------------------------------
     LE TEXTE SUIT LE SCHÉMA — lot T, réponses du propriétaire du 19/10.

     Une promesse se vérifie contre ce qui la tient : les POLITIQUES de
     `tarifs_pro` et le `where` d'`artisans_urgence()`. Dans les DEUX sens :
     un texte qui annonce l'affichage devant une base qui ne le permet pas
     ment autant qu'une base qui affiche devant un texte qui le tait.
       - une lecture publique existe (une politique `for select` autre que
         « mes tarifs ») ⇔ le texte dit « Afficher mes tarifs sur ma
         fiche », « Opus enregistre la date » et l'engagement restreint ;
       - cette lecture exige `not public.est_un_pro()` ⇔ le texte dit « les
         particuliers qui ont un compte Opus », « Ils ne s’affichent pas aux
         autres artisans » ET la LIMITE : « pas un verrou », « Opus ne
         vérifie pas l’identité des particuliers ». La limite est EXIGÉE,
         pas seulement permise : sans elle, le texte promettrait un verrou ;
       - le `where` d'`artisans_urgence` exige `t.affiche is true` ⇔ « Répondre
         aux urgences demande de les afficher ».
     Une phrase à MOITIÉ là rougit aussi : sans la politique, le texte ne
     doit en contenir AUCUNE.
     ------------------------------------------------------------------ */
  const schemaSansCommentaires = readFileSync('supabase/schema.sql', 'utf8')
    .replace(/--[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
  const lecturesPubliques = [...schemaSansCommentaires
    .matchAll(/create policy "([^"]+)" on public\.tarifs_pro[\s\S]*?;/g)]
    .filter((m) => m[1] !== 'mes tarifs' && /\bfor select\b/.test(m[0]));
  const publique = lecturesPubliques.length > 0;
  const particuliersSeuls = publique && lecturesPubliques.every((m) => /not public\.est_un_pro\(\)/.test(m[0]));
  const suit = (vrai, phrases) => (vrai
    ? phrases.every((x) => engagement.includes(x))
    : phrases.every((x) => !engagement.includes(x)));
  const PHRASES_AFFICHAGE = ['« Afficher mes tarifs sur ma fiche »', 'Opus enregistre la date',
    's’engage à ne pas consulter ceux que vous n’affichez pas'];
  verifier('…le texte suit le schéma : il annonce l’affichage SI ET SEULEMENT SI une lecture publique existe',
    suit(publique, PHRASES_AFFICHAGE),
    `${publique ? 'une' : 'aucune'} lecture publique sur \`tarifs_pro\` ; le texte doit `
    + `${publique ? 'contenir' : 'ne contenir aucune de'} : ${PHRASES_AFFICHAGE.join(' · ')}`);
  /* LA LIMITE EN ENTIER, et pas ses mots-clés : la relecture droit du
     19/10/2026 a gardé « pas un verrou » et « Opus ne vérifie pas
     l’identité des particuliers » en écrivant juste après « et pourtant
     aucun artisan ne peut les lire » — le contrôle restait vert devant une
     promesse de verrou. C'est la PROPOSITION qui est exigée. */
  const LIMITE = 'un artisan compris, peut les lire';
  /* Et L'ÉDITEUR « DEPUIS SON COMPTE » : « dans l'application » disait plus
     que la vérité — il peut ouvrir un compte particulier, et le cahier lui
     demande justement d'essayer la carte SOS ainsi (relecture droit du
     19/10/2026). C'est son COMPTE qui est professionnel, pas lui. */
  const PHRASES_PARTICULIERS = ['les particuliers qui ont un compte Opus',
    'Ils ne s’affichent pas aux autres artisans', 'pas un verrou',
    'Opus ne vérifie pas l’identité des particuliers', LIMITE,
    'l’éditeur d’Opus ne les voit pas non plus depuis son compte, qui est professionnel'];
  verifier('…il dit « les particuliers seulement », ET LA LIMITE du second compte, SI ET SEULEMENT SI la base exige `not est_un_pro()`',
    suit(particuliersSeuls, PHRASES_PARTICULIERS),
    particuliersSeuls
      ? 'la base réserve les tarifs affichés aux particuliers : le texte doit le dire, et dire que '
        + 'c’est une barrière, pas un verrou — Opus ne vérifie pas l’identité des particuliers.'
      : 'la base n’exige pas `not est_un_pro()` : promettre « les particuliers seulement » serait faux.');
  const urgence = (schemaSansCommentaires.match(/create or replace function public\.artisans_urgence\([\s\S]*?\$\$;/) || [''])[0];
  const whereUrgence = (urgence.match(/\bwhere\b([\s\S]*?)\border by\b/) || [])[1] || '';
  verifier('…« Répondre aux urgences demande de les afficher » SI ET SEULEMENT SI `artisans_urgence` exige `t.affiche is true`',
    urgence.length > 0
    && /\bt\.affiche is true\b/.test(whereUrgence) === engagement.includes('Répondre aux urgences demande de les afficher'),
    'réponse du propriétaire du 19/10 (question 1) : répondre aux urgences exige d’afficher ses tarifs.');

  /* LES FORMES QUI REVIENDRAIENT PAR MÉGARDE — celles de la version 2 du
     cahier, écartées le 19/10 : « lisibles par toute personne qui a un
     compte », « y compris les autres artisans / l'éditeur ». Viser la FORME
     attrape aussi ses variantes. Et ni « sans compte » ni « visiteur »
     comme LECTEUR des tarifs affichés : aucun visiteur ne lit une ligne de
     tarifs (la base n'accorde rien à `anon`). */
  const phrasesEngagement = engagement.split(/(?<=[.!?])\s+/);
  const lecteursInterdits = phrasesEngagement.filter((ph) => /(lisibles? par|peuvent les lire|peut les lire)/.test(ph)
    && /(sans compte|visiteur)/.test(ph));
  const yCompris = phrasesEngagement.filter((ph) => /y compris[^.]*(artisan|l’éditeur)/.test(ph));
  verifier('…ni « toute personne qui a un compte », ni « y compris » un artisan ou l’éditeur, ni un visiteur parmi les lecteurs',
    !/toute personne qui a un compte/.test(engagement) && yCompris.length === 0 && lecteursInterdits.length === 0
    && !/ne les voit pas non plus dans l’application/.test(engagement),
    [...yCompris, ...lecteursInterdits].join(' | ') || '« toute personne qui a un compte » : la formule de la '
      + 'version 2, écartée le 19/10 — les tarifs affichés ne vont qu’aux particuliers.');
  /* QUI LIT, PROPOSITION PAR PROPOSITION — relecture droit du 19/10/2026.
     Viser deux formes (« toute personne qui a un compte », « y compris »)
     laissait passer toutes les autres : « Les autres artisans et l’éditeur
     peuvent aussi les lire depuis leur compte. » restait vert, et la suite
     complète aussi. La PROPRIÉTÉ : dans une proposition (bornée par . ; :
     ou un tiret), « artisan » ou « éditeur » ne voisine jamais un verbe
     de lecture — lire, voir, consulter, afficher, montrer, lisible — SANS
     négation. Deux propositions sont permises, et seulement elles : la
     limite (« un artisan compris, peut les lire ») et l'aveu sur les
     outils de l'hébergeur, qui porte sur les tarifs NON affichés. */
  const lecteursEnTrop = (texte) => propositionsDe(texte).filter((p) => ARTISAN_OU_EDITEUR.test(p)
    && LIRE_OU_VOIR.test(p) && !NEGATION.test(p)
    && ![LIMITE, 'pourrait techniquement les lire avec les outils d’administration de l’hébergeur']
      .some((permise) => p.includes(permise)));
  const enTropCgu = lecteursEnTrop(engagement);
  verifier('…et aucune proposition ne range un artisan ou l’éditeur parmi les lecteurs, sans négation',
    enTropCgu.length === 0,
    `${enTropCgu.join(' | ')} — les tarifs affichés ne vont qu’aux particuliers (réponse du 19/10) ; `
    + 'seule la limite du second compte dit qu’un artisan peut les lire.');
  /* LA MAJORATION NE SERT À AUCUN DEVIS — par PROPOSITION (bornée par . ou
     ;), et pas par phrase : « …le prix de vos devis serviront à préparer
     vos devis, et la majoration aussi à l’estimation des urgences »
     passait, puisque « estimation des urgences » suivait dans la même
     phrase (relecture droit du 19/10/2026). Une proposition qui nomme la
     majoration dit l'estimation des urgences, et JAMAIS les devis. */
  const propositionsMajoration = engagement.split(/[.;]/).filter((ph) => /majoration/.test(ph));
  verifier('…et la majoration n’est jamais rangée parmi ce qui sert aux devis',
    propositionsMajoration.length > 0
    && propositionsMajoration.every((ph) => /estimation des urgences/.test(ph)
      && !/(préparer vos devis|serv\p{L}* (à|aux) (vos )?devis)/u.test(ph)),
    propositionsMajoration.join(' | ') || 'aucune phrase ne nomme la majoration : elle est collectée, elle se dit');

  /* LA SOURCE DU N° DE TVA (cahier 5.8, a) : c'est la liste de la DGFiP,
     par l'annuaire des entreprises — le répertoire Sirene ne le publie pas.
     L'ancienne phrase le rangeait dans « ce que le répertoire Sirene de
     l'INSEE en dit » : on vise l'énumération du répertoire elle-même. */
  const collecte = section(CONFIDENTIALITE, /Ce que nous collectons/);
  const iSirene = collecte.indexOf('ce que le répertoire Sirene de l’INSEE en dit');
  const enumeration = iSirene < 0 ? '' : collecte.slice(iSirene, collecte.indexOf(' — ;', iSirene));
  verifier('« Ce que nous collectons » attribue le n° de TVA à la DGFiP, jamais au répertoire Sirene',
    enumeration.length > 40 && !/TVA/.test(enumeration)
    && /numéro de TVA intracommunautaire que publie la DGFiP/.test(collecte),
    'le répertoire Sirene ne publie aucun numéro de TVA : le lui attribuer est faux, et c’est '
    + 'l’attribution que la Licence Ouverte demande d’écrire juste');
  verifier('« Vos documents professionnels » dit que l’attestation accompagne aussi les devis',
    /accompagner vos devis/.test(section(CONFIDENTIALITE, /documents professionnels/)),
    'une finalité nouvelle s’annonce : l’attestation jointe dans « Mon entreprise » part avec les devis');
  verifier('la politique de confidentialité y renvoie, depuis « Ce que nous collectons »',
    /« Vos tarifs et vos prix »/.test(section(CONFIDENTIALITE, /Ce que nous collectons/)),
    'la collecte des frais de déplacement doit nommer l’engagement qui les protège');
  /* LOT T : la collecte dit QUI lit les tarifs affichés — les particuliers,
     et la limite — et dit enfin la disponibilité aux urgences, lisible de
     tous depuis le premier jour et dite nulle part. */
  /* Relecture droit du 19/10/2026 : la collecte disait « par eux seuls —
     ni par les autres artisans », puis, une phrase plus loin, qu'un
     artisan peut les lire — sans « pas un verrou » ; et la disponibilité
     aux urgences ne se disait que pour qui « répond » encore, alors qu'une
     ligne éteinte reste lisible de tous. La LIMITE en entier, comme dans la
     CGU ; « par eux seuls » refusé ; aucune proposition qui range un
     artisan ou l'éditeur parmi les lecteurs. */
  const EXIGES_COLLECTE = ['Si vous répondez ou avez répondu aux urgences',
    'même après avoir cessé d’y répondre', 'lisibles par les particuliers qui ont un compte Opus',
    'pas un verrou', 'Opus ne vérifie pas l’identité des particuliers', LIMITE];
  const enTropCollecte = lecteursEnTrop(collecte);
  verifier('« Ce que nous collectons » : les tarifs affichés vont aux particuliers, la limite est dite EN ENTIER, et les urgences aussi',
    EXIGES_COLLECTE.every((x) => collecte.includes(x))
    && !/lisibles par toute personne qui a un compte Opus/.test(collecte)
    && !/par eux seuls/.test(collecte) && enTropCollecte.length === 0,
    `${EXIGES_COLLECTE.filter((x) => !collecte.includes(x)).map((x) => `« ${x} » manque`).join(' · ')}`
    + `${enTropCollecte.length ? ` ${enTropCollecte.join(' | ')}` : ''} — « par eux seuls » promettrait un `
    + 'verrou ; la disponibilité aux urgences reste lisible de tous après qu’on a cessé d’y répondre.');

  /* --- ce que le texte promet, le CODE le tient --- */
  const sansCommentairesJs = (c) => c.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  /* LA LISTE `PERMIS` — « seuls les fichiers de Mon entreprise nomment les
     tarifs » — EST RETIRÉE au lot T (19/10/2026). Elle restait verte
     pendant que `SosScreen.js` affichait des tarifs publics sans jamais
     nommer `tarifs_pro` : elle vérifiait un NOM de fichier, pas ce qui est
     montré. Et depuis le lot T, des écrans montrent légitimement les tarifs
     AFFICHÉS aux particuliers (la fiche, la carte SOS). Ce qui garde la
     pièce : la BASE (les politiques, plus bas, et `verifier-emetteur`),
     l'API (juste dessous) et le texte opposable, qui suit le schéma. */

  /* L'API : tout `from('tarifs_pro')` désigne SOIT le compte connecté
     (`currentUserId` — lire et écrire « Mon entreprise »), SOIT des lignes
     AFFICHÉES (`.eq('affiche', true)`), et alors il ne fait que LIRE. Un
     appel qui ne dit ni l'un ni l'autre lirait les prix privés d'un autre :
     le titulaire, lui, lit sa propre ligne non affichée par « mes tarifs »,
     et c'est exactement pour ça que la lecture publique doit filtrer
     `affiche` elle-même. */
  const api = sansCommentairesJs(readFileSync('src/lib/api.js', 'utf8'));
  const appels = [...api.matchAll(/from\('tarifs_pro'\)[\s\S]*?;/g)].map((m) => m[0]);
  const fautifs = appels.filter((a) => !(/currentUserId/.test(a)
    || (/\.eq\(\s*'affiche'\s*,\s*true\s*\)/.test(a) && !/\.(upsert|insert|update|delete)\s*\(/.test(a))));
  verifier(`…l’API ne les lit et ne les écrit que pour le compte connecté, ou ne LIT que des lignes affichées (${appels.length} appels)`,
    /* Cinq depuis le lot T : lire et écrire « Mon entreprise »,
       `mesTarifs`, `tarifsAffichesDe`, le complément de la carte SOS. */
    appels.length >= 5 && fautifs.length === 0,
    fautifs.length ? `${fautifs.map((a) => a.replace(/\s+/g, ' ').slice(0, 100)).join(' | ')} — un \`from('tarifs_pro')\` `
      + 'qui ne désigne ni `currentUserId` ni `.eq(\'affiche\', true)` lirait les prix d’un autre.'
      : 'moins de cinq appels trouvés : ce contrôle a perdu sa cible');

  const sql = readFileSync('supabase/schema.sql', 'utf8').replace(/--[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
  const politiques = [...sql.matchAll(/create policy "[^"]+" on public\.tarifs_pro[\s\S]*?;/g)].map((m) => m[0]);
  /* DEPUIS LE LOT T, DEUX POLITIQUES : « mes tarifs », la seule qui écrit,
     pour le titulaire ; et UNE lecture publique pour les PARTICULIERS —
     `using` exactement `affiche is true and not est_un_pro() and not
     est_masque(pro_id)`, sans `or` (réponse du propriétaire du 19/10). Un
     autre artisan ne lit pas, l'administration non plus (son compte est
     pro), un visiteur non plus. La même propriété est tenue par
     `verifier-emetteur` et `verifier-tarifs`. */
  const ecriture = politiques.filter((x) => !/\bfor select\b/.test(x));
  const lecture = politiques.filter((x) => /\bfor select\b/.test(x));
  const termes = (x) => {
    const u = (x.match(/\busing\s*\(([\s\S]*)\)\s*;\s*$/) || [])[1];
    if (u == null || /\bor\b/i.test(u)) return null;
    return u.replace(/\s+/g, ' ').trim().split(/\s+and\s+/i).map((t) => t.trim()).sort().join(' & ');
  };
  const ATTENDUS = ['affiche is true', 'not public.est_masque(pro_id)', 'not public.est_un_pro()'].sort().join(' & ');
  verifier('…la base ne les ouvre en écriture qu’à leur titulaire, en lecture qu’aux PARTICULIERS — rien pour `anon` ni l’administration',
    ecriture.length === 1 && /for all to authenticated/.test(ecriture[0])
    && (ecriture[0].match(/public\.est_mon_entreprise\(pro_id\)/g) || []).length === 2
    && lecture.length <= 1 && lecture.every((x) => /for select to authenticated\s+using/.test(x) && termes(x) === ATTENDUS)
    && politiques.every((x) => !/est_admin|\banon\b|\bto public\b|auth\.uid\(\)/.test(x))
    && /revoke all on public\.tarifs_pro\s+from anon;/.test(sql),
    `${politiques.length} politique(s) sur tarifs_pro (${lecture.length} de lecture). Une lecture pour `
    + 'l’administration ferait mentir « ni dans l’espace d’administration » ; une lecture sans '
    + '`not est_un_pro()` montrerait les prix d’un artisan à ses concurrents.');
  /* LES TABLES DU DEVIS, MÊME PROMESSE — relecture des essais de l'étape 3
     du lot 1 (I-3) : une politique `using (true)` sur `public.devis`, posée
     hors de la section 49, ouvrait tous les devis à tout compte connecté, et
     ce contrôle n'en savait rien (verifier-devis tient la liste EXACTE ; ici,
     la promesse « ni un autre artisan, ni l'administration »). Dans TOUT le
     fichier, toute politique sur ces trois tables est `to authenticated`,
     passe par `mes_entreprises()`, et n'écrit ni `true`, ni `est_admin`, ni
     `auth.uid()`, ni `anon`. */
  /* LE NOM AVEC OU SANS GUILLEMETS, LA TABLE QUALIFIÉE, ESPACÉE, ENTRE
     GUILLEMETS OU NON (relecture des essais, 2e tour, N1 à N4) : chacune de
     ces formes passait l'un des deux contrôles, et ouvrait les devis de A à
     B et à P (prouvé). L'essai (cas 12, 28) les voit toutes par
     `pg_policies`. */
  const sqlDeplie = sql.replace(/"([a-z_][a-z0-9_]*)"/g, '$1');
  const politiquesDevis = [...sqlDeplie.matchAll(/create\s+policy\s+(?:"[^"]+"|[a-z_][\w$]*)\s+on\s+(?:only\s+)?(?:public\s*\.\s*)?(?:devis|devis_lignes|devis_tva)\b[\s\S]*?;/gi)].map((m) => m[0]);
  const ouvertesDevis = politiquesDevis.filter((x) => !/\bto authenticated\b/.test(x) || /\bto (anon|public)\b/.test(x)
    || /\(\s*true\s*\)|\btrue\b|est_admin|auth\.uid\(\)/.test(x) || !/public\.mes_entreprises\(\)/.test(x));
  verifier(`…et les tables du DEVIS ne s’ouvrent qu’à leur entreprise : ${politiquesDevis.length} politique(s) dans tout le fichier, `
    + 'chacune par `mes_entreprises()`, sans `true`, ni `est_admin`, ni `anon`',
  politiquesDevis.length === 3 && ouvertesDevis.length === 0,
  ouvertesDevis.map((x) => x.replace(/\s+/g, ' ').slice(0, 120)).join(' | ') || `${politiquesDevis.length} politique(s) au lieu de 3`);
  /* LA BASE DE POSTES, MÊME PROMESSE — lot P (section 50, 23/10/2026).
     « Aucun écran d'Opus ne montre les prix d'un artisan à un autre »
     couvre désormais ses PHRASES et ses PRIX DE RÉFÉRENCE. Le cahier l'a
     mesuré : avec la table posée, ce contrôle restait VERT — il ne protège
     pas une table qu'il ne nomme pas. Dans TOUT le fichier : UNE politique,
     `to authenticated`, par `mes_entreprises()` des deux côtés, sans
     `true`, ni `est_admin`, ni `auth.uid()`, ni `anon` ; et `anon` n'a
     aucun droit de table. */
  const politiquesPostes = [...sqlDeplie.matchAll(/create\s+policy\s+(?:"[^"]+"|[a-z_][\w$]*)\s+on\s+(?:only\s+)?(?:public\s*\.\s*)?base_postes\b[\s\S]*?;/gi)].map((m) => m[0]);
  const ouvertesPostes = politiquesPostes.filter((x) => !/\bto authenticated\b/.test(x) || /\bto (anon|public)\b/.test(x)
    || /\(\s*true\s*\)|\btrue\b|est_admin|auth\.uid\(\)/.test(x) || (x.match(/public\.mes_entreprises\(\)/g) || []).length !== 2);
  verifier(`…et la BASE DE POSTES ne s’ouvre qu’à son entreprise : ${politiquesPostes.length} politique(s) dans tout le fichier, `
    + 'par `mes_entreprises()` en lecture comme en écriture, sans `true`, ni `est_admin`, ni `anon` — et `anon` n’a aucun droit de table',
  politiquesPostes.length === 1 && ouvertesPostes.length === 0
    && /revoke\s+all\s+on\s+public\.base_postes\s+from\s+anon\s*,\s*authenticated\s*;/i.test(sql)
    && !/grant\s+[^;]*\bon\s+(?:table\s+)?(?:public\s*\.\s*)?base_postes\b[^;]*\bto\b[^;]*\b(anon|public)\b/i.test(sqlDeplie),
  ouvertesPostes.map((x) => x.replace(/\s+/g, ' ').slice(0, 120)).join(' | ') || `${politiquesPostes.length} politique(s) au lieu de 1`);
  /* UNE PROPRIÉTÉ, PAS UN NOM — relecture du 18/10/2026. Ce contrôle ne
     regardait que les fonctions nommées `admin_…` : une fonction `security
     definer` sous un autre nom (`frais_d_un_artisan`), accordée à `anon`,
     rendait les frais de n'importe quel artisan à un visiteur, et les 47
     contrôles restaient verts (éprouvé). Il vise désormais CE QUI LIT :
       - toute fonction de `schema.sql` qui nomme une des trois tables, quel
         que soit son nom, doit être dans une liste FERMÉE — les trois
         déclencheurs, `emetteur_incomplet`, `mes_donnees` — et AUCUNE ne
         peut être `security definer` (elle lirait par-dessus les
         politiques) ;
       - aucune vue ne les nomme ;
       - aucune fonction Edge ne les nomme : avec la clé de service, elle
         lirait tout, sans aucune politique.
     LA LISTE DES TABLES S'EST ALLONGÉE au lot 1 du devis (section 49,
     21/10/2026) : les prix des lignes de devis entrent dans la promesse
     « les tarifs et les prix que vous enregistrez pour vos devis ». Les
     trois tables du devis se nomment ici SOUS LEUR NOM QUALIFIÉ
     (`public.devis`, `public.devis_lignes`, `public.devis_tva`), jamais par
     le mot « devis » : ce lecteur GARDE les chaînes, et le mot est dans les
     phrases de `notifie_demande`, `mes_demandes_recues`, `emetteur_incomplet`
     (relecture « base » du cahier, B2).

     ET LA RÈGLE « AUCUNE `security definer` » EST DEVENUE « AUCUNE `security
     definer` EXÉCUTABLE PAR UN CLIENT » (cahier C16) : `devis_tva` n'a
     aucune politique d'écriture, seule une fonction `definer` peut la
     remplir — `recalcule_devis`. Une telle fonction doit donc avoir, JUSTE
     APRÈS ELLE, son `revoke … from public, anon, authenticated`, et rien ne
     doit la rendre. SANS EXEMPTION pour les fonctions de déclencheur : le
     balayage de la section 43 leur retire bien le droit d'appel, mais une
     fonction de déclencheur `definer` posée sur une table publique pourrait
     RECOPIER des prix dans cette table — l'appelabilité n'est pas le seul
     risque d'un `definer` (CR-B M3).

     Le SQL est lu SANS SES COMMENTAIRES, par un lecteur qui respecte les
     chaînes (y compris `E'…\'…'`) : un nom de table cité dans un commentaire
     ne compte pas, un nom caché dans un `execute $q$…$q$` compte. */
  /* `public . devis_lignes` (espacé) et `insert into devis_lignes (…)` (non
     qualifié) sont les mêmes tables (relecture des essais, 2e tour, N9 et
     N11, prouvés : un déclencheur `definer` écrivait dans le devis d'un
     autre ; une `definer` rendait à B les prix de A). */
  const DEVIS_NOMME = /\bpublic\s*\.\s*devis(_lignes|_tva)?\b|\b(?:from|join|into|update|table|only|using)\s+devis(_lignes|_tva)?\b/i;
  /* LES LIEUX DE DÉPÔT DES DÉCHETS, étape 2b-5 (section 46.2 bis,
     21/11/2026) : `emetteur_lieux_depot` entre ici, et dans `LISTES` et
     `PRIVEES_EDGE` plus bas. Le trait de soulignement est une LETTRE de mot
     (pour JavaScript comme pour PostgreSQL) : `\bemetteur\b` ne voit pas
     `emetteur_lieux_depot`, et une fonction `security definer`, une vue ou
     une fonction Edge qui ne lirait QUE cette table passait ces trois
     gardes au vert (critique CTL-8 du cahier, rejouée avec `node` ; le
     précédent est `base_postes`, au lot P). Ce ne sont pas des prix : la
     promesse que ces gardes tiennent pour elle est « Aucun écran d’Opus ne
     les montre à quelqu’un d’autre que vous » (« Ce que nous collectons »),
     et c'est la même menace — une lecture par-dessus les politiques. */
  /* LES SIGNES DE QUALITÉ ET LES SOUS-TRAITANTS, étape 2b-6 (sections 46.2
     ter et 46.2 quater, 24/11/2026) : `emetteur_labels` et
     `emetteur_sous_traitants` entrent ici, dans `LISTES` et dans
     `PRIVEES_EDGE` plus bas, EN LE DÉCIDANT — pour la même raison que les
     lieux : le trait de soulignement est une lettre de mot, `\bemetteur\b`
     ne les voit pas, et une `definer`, une vue ou une fonction Edge qui ne
     lirait qu'elles passerait au vert (cahier 2b-6 §2.8, n° 7). Ce ne sont
     pas des prix : la promesse tenue pour elles est « Aucun écran d’Opus ne
     les montre à quelqu’un d’autre que vous » (« Ce que nous collectons »),
     et pour les sous-traitants ce sont, en plus, les données d'une AUTRE
     entreprise. Et une PROPRIÉTÉ (CTL-11), après la garde des fonctions
     Edge : chaque table créée dans la section 46 de `schema.sql` est vue par
     ces trois listes — un oubli rougit de lui-même. */
  const PRIVEES = new RegExp(`\\b(tarifs_pro|emetteur_assurances|emetteur_lieux_depot|emetteur_labels|emetteur_sous_traitants|emetteur|base_postes)\\b|${DEVIS_NOMME.source}`, 'i');
  /* DEUX LISTES depuis le lot T : `artisans_urgence()` lit `tarifs_pro` — à
     travers « tarifs affiches », en `security invoker` — et elle seule de
     plus. Elle n'a rien à faire dans `emetteur` ni `emetteur_assurances`,
     qui ne s'affichent nulle part : une liste commune l'y aurait admise.
     `tient_l_urgence()` (lot S-b) y entre aussi : elle REFUSE une urgence
     vers un artisan qui n'apparaîtrait pas dans la recherche, avec les
     mêmes conditions, en `security invoker` — elle ne rend aucun tarif. */
  /* `motifs_refus_remise()` ENTRE DANS DEUX LISTES AU LOT 2b-1 (section
     49.9, 05/11/2026) — « ce qu'il manque pour remettre ce devis » :
       - la liste « émetteur » : elle lit le RÉGIME de TVA de l'entreprise
         (`emetteur.regime_tva`), pour juger le taux de chaque ligne. Une
         liste fermée ouvre la TABLE ; c'est sa forme ENTIÈRE, comparée par
         `verifier-devis` (section 40), et la lecture d'UNE colonne exigée
         par `verifier-emetteur`, qui la restreignent au régime (critique B4).
         Elle n'entre pas dans la liste « tarifs » : elle appelle
         `emetteur_incomplet`, sans nommer `tarifs_pro` ;
       - la liste « devis » : elle lit le devis et ses lignes, pour
         l'entreprise de l'appelant seule (la garde `est_mon_entreprise` est
         dans sa lecture), en `security invoker`, sans rien écrire.
     Aucun écran ne montre à un artisan les prix d'un autre : elle ne rend
     aucun montant, seulement des phrases (« Vos tarifs et vos prix » ne
     change pas).
     DEPUIS 2b-3 (12/11/2026, réponse P1 = A), elle lit AUSSI
     `emetteur_assurances` — la MÊME liste « émetteur » (son expression
     couvre les deux tables) : la décennale jointe de l'entreprise du devis,
     trois colonnes réduites à deux booléens, pour dire qu'aucune attestation
     valable n'est à joindre (rang 11). Sa porte étroite, réécrite en le
     décidant, est tenue par `verifier-emetteur` ; elle ne rend toujours
     aucun montant, ni rien de l'assureur. */
  /* …ET `instantane_du_devis` DEPUIS 2c-3a (section 49.10, décidé au commit
     1 ; cahier 2c-3a §3.8), dans les listes « émetteur », « tarifs »,
     « devis », « lieux », « signes » et « sous-traitants » — pas dans celle
     de la base de postes, qu'elle ne lit pas. Elle rend les faits qu'un
     aperçu de devis imprime : elle lit donc les prix (le devis, ses lignes,
     les tarifs) et « Mon entreprise », mais pour le SEUL titulaire du
     devis — `security invoker`, la garde `est_mon_entreprise` dans sa
     lecture (OP027 pour le devis d'un autre comme pour un devis inventé),
     un filtre `pro_id = v_pro` sur chaque table, éprouvé par l'essai
     `essais-section-49-instantane.sql` (cas 9, une enveloppe `security
     definer`). « Vos tarifs et vos prix » reste vrai : aucun écran ne montre
     à un artisan les prix d'un autre, et elle ne rend que les siens. Sa
     forme entière est comparée par `verifier-devis` (section 27). */
  /* …ET LA SECTION 55 DEPUIS 2c-3b-1 (décidé au commit du schéma ; cahier
     2c-3b §3.6) :
       - `valider_devis` entre dans la liste « émetteur » (elle NOMME la clé
         `'emetteur'` de l'instantané que la base a calculé, pour vérifier le
         logo dans `logos` ; elle ne lit aucune de ces tables : c'est
         `instantane_du_devis`, qu'elle appelle) et dans la liste « devis »
         (elle lit le devis sous sa garde, et l'écrit UNE fois : son statut et
         son numéro). Elle est `security definer`, et l'artisan l'appelle :
         l'EXCEPTION NOMMÉE de C16, tenue plus bas à cinq conditions ;
       - `fige_la_ligne_de_devis` (le statut du devis d'une ligne) et
         `fige_le_bloc` (le devis d'un bloc figé existe-t-il encore) entrent
         dans la liste « devis » : deux déclencheurs `security invoker`,
         appelables par personne, qui ne rendent aucun prix.
     « Vos tarifs et vos prix » reste vrai : `valider_devis` ne rend AUCUN
     montant (le numéro, la date, l'année, le rang, « déjà »). */
  /* …ET LA SECTION 56 DEPUIS 2c-3b-3 (décidé au commit du schéma ; cahier
     2c-3b §5.3 et §5.4) :
       - `ranger_le_document` entre dans la liste « devis » (elle lit le
         statut du devis sous sa garde OP027, et ne l'écrit JAMAIS) et dans
         la liste des blocs figés (elle écrit les quatre colonnes du DOCUMENT
         du bloc, rien d'autre — `fige_le_bloc` refuse le reste). Elle est
         `security definer` (aucun client n'écrit le bloc), et l'artisan
         l'appelle : la SECONDE exception nommée de C16, tenue plus bas aux
         mêmes cinq conditions que `valider_devis` ;
       - `mes_devis_en_liste` entre dans les deux mêmes listes : elle lit les
         devis, leurs blocs et le stockage pour trier « Mes devis » —
         `security invoker`, la RLS tient, elle ne rend que les devis de
         l'appelant.
     « Vos tarifs et vos prix » reste vrai : `ranger_le_document` ne rend
     AUCUN montant (le chemin, la taille du fichier, « déjà »), et
     `mes_devis_en_liste` ne rend que les devis de celui qui l'appelle. */
  /* …ET LA SECTION 57 DEPUIS 2c-5a (décidé au commit du schéma ; cahier
     2c-5 v2, §4.4 à §4.6 et §7.3) :
       - `rangement_du_devis` entre dans la liste « devis » et dans celle des
         blocs figés : elle lit le devis, son bloc, sa réponse et le stockage
         pour dire sa CASE à sa fiche — `security invoker`, la RLS tient, sa
         garde OP027 dans sa lecture ;
       - `tient_la_suite_du_devis`, le déclencheur de `devis_suites`, entre
         dans les deux mêmes listes : il lit le statut du devis et le chemin
         de son document avant de laisser noter une réponse (OP035) —
         `security invoker`, appelable par personne ;
       - une NEUVIÈME liste, `devis_suites` : ses lecteurs sont la fiche, la
         liste et l'export, rien d'autre.
     « Vos tarifs et vos prix » reste vrai : aucune ne rend un montant (une
     case, des dates, la réponse notée), et chacune ne rend que les devis de
     celui qui l'appelle. */
  /* …ET LA SECTION 58 DEPUIS 2c-5b (décidé au commit du schéma ; plan 2c-5b
     §1, C20, et §4.1) :
       - `refaire_devis`, « Faire une nouvelle version », entre dans la liste
         « devis » : elle lit SON devis validé et ses lignes, et en écrit la
         copie dans un brouillon — `security invoker`, la RLS et les droits de
         colonne tiennent, sa garde OP027 dans sa première lecture. Elle lit
         le VRAI devis, jamais son bloc figé (la liste des blocs ne bouge
         pas) ;
       - `tient_la_version_du_devis`, le déclencheur de `devis.remplace_id`,
         entre dans la liste « devis » (il lit le statut, le numéro et le jour
         de l'ancien) et dans celle des réponses (`devis_suites` : on ne
         refait pas un devis que le client a accepté) — `security invoker`,
         appelable par personne, il ne rend rien.
     « Vos tarifs et vos prix » reste vrai : `refaire_devis` rend un
     identifiant, un état et « existe déjà », jamais un montant, et tout ce
     qu'elle lit et écrit est à celui qui l'appelle. */
  const LISTES = [
    { tables: /\b(emetteur_assurances|emetteur)\b/,
      permises: ['tient_l_emetteur', 'tient_l_assurance', 'emetteur_incomplet', 'mes_donnees', 'motifs_refus_remise', 'instantane_du_devis',
        'valider_devis'] },
    { tables: /\btarifs_pro\b/,
      permises: ['tient_les_tarifs', 'emetteur_incomplet', 'mes_donnees', 'artisans_urgence', 'tient_l_urgence', 'instantane_du_devis'] },
    /* LA TROISIÈME, au lot 1 du devis : les prix des lignes. Le cahier y
       mettait aussi `tient_la_ligne_de_devis` ; elle n'en nomme plus depuis
       que le plafond de lignes compte sous le verrou de `recalcule_devis`
       (étape 3, 21/10/2026 — `verifier-devis` B-22 tient la liste EXACTE). */
    { tables: DEVIS_NOMME,
      permises: ['tient_le_devis', 'recalcule_devis', 'mes_donnees', 'motifs_refus_remise', 'instantane_du_devis', 'valider_devis',
        'fige_la_ligne_de_devis', 'fige_le_bloc', 'ranger_le_document', 'mes_devis_en_liste',
        /* 2c-3b-3, second commit (la relecture SEC-2) : le déclencheur qui
           fige la ventilation d'un devis validé lit le statut du devis —
           `security invoker`, appelable par personne. */
        'fige_la_ventilation',
        /* 2c-5a (section 57) : la case d'un devis, et le déclencheur des réponses. */
        'rangement_du_devis', 'tient_la_suite_du_devis',
        /* 2c-5b (section 58) : la copie d'un devis validé en brouillon, et le déclencheur de son lien. */
        'refaire_devis', 'tient_la_version_du_devis'] },
    /* LA QUATRIÈME, au lot P (section 50) : les phrases et les prix de
       référence de la base de postes. Son déclencheur et l'export, rien
       d'autre — ni une fonction `admin_*`, ni une fonction de la section 49.
       Le jour où l'agent la lira (PLAN-DEVIS), la règle se réconciliera,
       avec sa raison (cahier du lot P, C12). */
    { tables: /\bbase_postes\b/,
      permises: ['tient_le_poste', 'mes_donnees'] },
    /* LA CINQUIÈME, à l'étape 2b-5 (section 46.2 bis) : les lieux de dépôt
       des déchets. Leur déclencheur (qui ne nomme aucune table, mais la
       liste est une permission, pas une exigence), l'export, et
       `motifs_refus_remise`, qui compte les lieux CHOISIS d'un devis qui
       existent encore chez son artisan (rang 13, filtre `pro_id = v_pro`).
       Ni `tient_l_emetteur`, ni une fonction `admin_*` : la première entrée
       ne les couvre PAS (mot entier), et c'est voulu. */
    { tables: /\bemetteur_lieux_depot\b/,
      permises: ['tient_le_lieu_de_depot', 'mes_donnees', 'motifs_refus_remise', 'instantane_du_devis'] },
    /* LA SIXIÈME ET LA SEPTIÈME, à l'étape 2b-6 (sections 46.2 ter et 46.2
       quater) : les signes de qualité et les sous-traitants. Leur
       déclencheur (qui ne nomme aucune table : une permission, pas une
       exigence), l'export, et `motifs_refus_remise`, qui lit, pour le rang
       14, les signes de l'entreprise du devis et les sous-traitants CHOISIS
       qui existent chez elle (filtre `pro_id = v_pro`, colonnes nommées —
       la porte étroite est tenue par `verifier-emetteur`). Ni
       `tient_l_emetteur`, ni `emetteur_incomplet`, ni une fonction
       `admin_*` : aucune n'a à les lire, et la première entrée ne les
       couvre PAS (mot entier), c'est voulu. */
    { tables: /\bemetteur_labels\b/,
      permises: ['tient_le_label', 'mes_donnees', 'motifs_refus_remise', 'instantane_du_devis'] },
    { tables: /\bemetteur_sous_traitants\b/,
      permises: ['tient_le_sous_traitant', 'mes_donnees', 'motifs_refus_remise', 'instantane_du_devis'] },
    /* LA HUITIÈME, au banc de 2c-3b-1 (section 55) : les blocs figés et les
       compteurs des numéros. Un bloc figé porte l'instantané ENTIER — les
       prix de chaque ligne compris — : il est sous l'engagement « Vos tarifs
       et vos prix » comme les tables du devis. La liste « devis » ci-dessus
       ne le couvrait PAS : `devis_figes` n'a pas de frontière de mot après
       « devis » (le trait de soulignement est une lettre), et une fonction
       `security invoker` de plus qui le lisait ne rougissait nulle part
       (MESURÉ par le banc, L8). Ses lecteurs d'aujourd'hui : `fige_le_devis`
       (un devis ne passe « remis » qu'avec son bloc), `valider_devis` (qui
       l'écrit, et lit le bloc d'un devis déjà validé), l'export. */
    { tables: /\bdevis_(figes|compteurs)\b/,
      permises: ['fige_le_devis', 'valider_devis', 'mes_donnees', 'ranger_le_document', 'mes_devis_en_liste',
        /* 2c-5a (section 57) : la fiche et le déclencheur des réponses lisent le chemin du document rangé. */
        'rangement_du_devis', 'tient_la_suite_du_devis'] },
    /* LA NEUVIÈME, à 2c-5a (section 57) : les réponses des clients. Une
       réponse n'est pas un prix, mais elle est une donnée de l'artisan sur
       SON client : ses lecteurs sont la fiche (`rangement_du_devis`), la
       liste (`mes_devis_en_liste`) et l'export. Le déclencheur
       `tient_la_suite_du_devis` ne la NOMME pas (il ne lit que NEW et OLD) :
       il n'y est pas, exprès. Depuis 2c-5b (section 58),
       `tient_la_version_du_devis` la lit : on ne refait pas un devis que le
       client a accepté. */
    { tables: /\bdevis_suites\b/,
      permises: ['rangement_du_devis', 'mes_devis_en_liste', 'mes_donnees', 'tient_la_version_du_devis'] },
  ];
  const sansCommentairesSql = (t) => {
    let sortie = '';
    let i = 0;
    while (i < t.length) {
      const c = t[i];
      const suite = t[i + 1];
      if (c === '-' && suite === '-') { while (i < t.length && t[i] !== '\n') i += 1; continue; }
      if (c === '/' && suite === '*') {
        const fin = t.indexOf('*/', i + 2);
        i = fin < 0 ? t.length : fin + 2;
        sortie += ' ';
        continue;
      }
      if (c === "'") {
        const echappe = /[eE]/.test(t[i - 1] || '') && !/[\w$]/.test(t[i - 2] || '');
        let j = i + 1;
        while (j < t.length) {
          if (echappe && t[j] === '\\') { j += 2; continue; }
          if (t[j] === "'" && t[j + 1] === "'") { j += 2; continue; }
          if (t[j] === "'") break;
          j += 1;
        }
        sortie += t.slice(i, j + 1);
        i = j + 1;
        continue;
      }
      sortie += c;
      i += 1;
    }
    return sortie;
  };
  /* LES IDENTIFIANTS ENTRE GUILLEMETS SONT DÉPLIÉS, et LES TROIS FORMES DE
     CORPS sont lues — relecture des essais de l'étape 3 du lot 1 (I-2), avec
     une fuite prouvée : une `definer` qui lisait `public."devis_lignes"`, ou
     dont le corps était `begin atomic … end`, passait ce contrôle, et rendait
     à un autre artisan la somme des prix de A. Le même lecteur que
     `verifier-devis`, dans n'importe quel schéma. */
  const deplier = (t) => t.replace(/"([a-z_][a-z0-9_]*)"/g, '$1');
  const sansChaines = (t) => t.replace(/'(?:[^']|'')*'/g, (m) => `'${' '.repeat(Math.max(0, m.length - 2))}'`);
  const sqlNu = deplier(sansCommentairesSql(readFileSync('supabase/schema.sql', 'utf8')));
  const fonctions = [];
  {
    /* …ET LES PROCÉDURES, ET UN CORPS ENTRE APOSTROPHES (`as '…'`), ET
       `public . nom` (relecture des essais, 2e tour, N7c et N8, prouvés :
       B lisait 86 545 c par l'une et par l'autre). */
    const debut = /create\s+(?:or\s+replace\s+)?(?:function|procedure)\s+((?:\w+\s*\.\s*)?\w+)\s*\(/gi;
    let m;
    while ((m = debut.exec(sqlNu))) {
      const base = m.index + m[0].length;
      const apres = sqlNu.slice(base);
      const dollar = /\bas\s+(\$\w*\$)/i.exec(apres);
      const atomique = /\bbegin\s+atomic\b/i.exec(apres);
      const retour = /\breturn\s/i.exec(apres);
      const apostrophe = /\bas\s+([eE]?)'/.exec(apres);
      const premier = [dollar, atomique, retour, apostrophe].filter(Boolean).sort((a, b) => a.index - b.index)[0];
      if (!premier) continue;
      let corps; let fin;
      if (premier === apostrophe) {
        const echappe = apostrophe[1] !== '';
        let j = apostrophe.index + apostrophe[0].length;
        const cDebut = j;
        while (j < apres.length) {
          if (echappe && apres[j] === '\\') { j += 2; continue; }
          if (apres[j] === "'" && apres[j + 1] === "'") { j += 2; continue; }
          if (apres[j] === "'") break;
          j += 1;
        }
        corps = apres.slice(cDebut, j).replace(/''/g, "'"); fin = j + 1;
      } else if (premier === dollar) {
        const cDebut = dollar.index + dollar[0].length;
        const cFin = apres.indexOf(dollar[1], cDebut);
        if (cFin < 0) continue;
        corps = apres.slice(cDebut, cFin); fin = cFin + dollar[1].length;
      } else if (premier === atomique) {
        const cDebut = atomique.index + atomique[0].length;
        const mots = /\b(case|begin|end)\b/gi; mots.lastIndex = cDebut;
        let p = 1; let w; fin = apres.length;
        while ((w = mots.exec(apres))) {
          if (/^end$/i.test(w[1])) { p -= 1; if (p === 0) { fin = w.index + w[0].length; break; } } else p += 1;
        }
        corps = apres.slice(cDebut, fin);
      } else {
        fin = apres.indexOf(';', retour.index); if (fin < 0) fin = apres.length;
        corps = apres.slice(retour.index, fin);
      }
      fonctions.push({ nom: m[1].replace(/\s+/g, '').split('.').pop(), attributs: apres.slice(0, premier.index), corps, index: m.index, fin: base + fin });
      debut.lastIndex = base + fin;
    }
  }
  /* 78 fonctions le 18/10/2026 (deux « create function » de plus dans le
     fichier ne sont que des exemples écrits en commentaire). Moins de 60 :
     le lecteur a perdu sa cible, et le contrôle le dit au lieu de passer. */
  const lisent = fonctions.filter((f) => PRIVEES.test(f.corps));
  const horsListe = [...new Set(LISTES.flatMap((l) => fonctions
    .filter((f) => l.tables.test(f.corps) && !l.permises.includes(f.nom)).map((f) => f.nom)))];
  const definer = [...new Set(lisent.filter((f) => /security\s+definer/i.test(f.attributs)).map((f) => f.nom))];
  verifier(`…aucune fonction hors d’une liste fermée ne lit ces tables, quel que soit son nom (${fonctions.length} fonctions lues, ${lisent.length} les nomment)`,
    fonctions.length >= 60 && lisent.length >= 2 && horsListe.length === 0,
    horsListe.length ? `${horsListe.join(', ')} : une fonction de plus qui lit les tarifs ferait mentir `
      + '« Vos tarifs et vos prix ». Si elle est légitime, elle entre dans la liste, avec sa raison.'
      : 'le lecteur ne trouve plus les fonctions, ou plus celles qui lisent ces tables : il est devenu aveugle');
  /* C16 : une `definer` qui nomme une table de prix n'est exécutable par
     AUCUN client — le `revoke` juste après elle, et rien qui le rende.
     SAUF L'EXCEPTION NOMMÉE (2c-3b-1, section 55 ; cahier 2c-3b §3.6) :
     `valider_devis` écrit ce qu'aucun client n'écrit (le numéro, le compteur,
     le bloc figé), donc elle ne peut pas être `invoker`, et l'artisan doit
     pouvoir l'appeler. Ce n'est pas une sécurité désactivée : elle est tenue
     ci-dessous à CINQ conditions (la liste exacte, le corps entier, la
     première instruction et la première lecture du devis, ce qu'elle rend,
     ses droits). `ranger_le_document` l'a rejointe en 2c-3b-3 (section 56 ;
     cahier 2c-3b §5.3) : elle écrit les colonnes du DOCUMENT du bloc figé,
     qu'aucun client n'écrit, et l'artisan l'appelle ; tenue aux mêmes cinq
     conditions, plus bas. Liste TRIÉE. */
  const EXCEPTIONS_C16 = ['ranger_le_document', 'valider_devis'];
  const ouvertesBrutes = definer.filter((nom) => {
    const f = fonctions.find((x) => x.nom === nom);
    const suivante = fonctions.find((x) => x.index > f.index);
    const apres = sqlNu.slice(f.fin, suivante ? suivante.index : sqlNu.length).replace(/^\s*;/, '');
    /* Les rôles se lisent comme un ENSEMBLE (relecture des essais, M4). */
    const roles = (new RegExp(`^\\s*revoke\\s+all\\s+on\\s+(?:function|procedure|routine)\\s+public\\.${nom}\\s*\\([^)]*\\)\\s+from\\s+([\\w\\s,]+?)\\s*;`, 'i').exec(apres) || [])[1] || '';
    const retiree = [...new Set(roles.split(',').map((r) => r.trim().toLowerCase()).filter(Boolean))].sort().join(',') === 'anon,authenticated,public';
    const rendue = new RegExp(`grant[^;]*\\b(?:function|procedure|routine)\\s+(?:public\\s*\\.\\s*)?${nom}\\b[^;]*\\bto\\b[^;]*\\b(public|anon|authenticated)\\b`, 'i').test(sqlNu);
    return !retiree || rendue;
  });
  const ouvertes = ouvertesBrutes.filter((nom) => !EXCEPTIONS_C16.includes(nom));
  verifier(`…et celles qui les lisent en \`security definer\` (${definer.filter((n) => !EXCEPTIONS_C16.includes(n)).join(', ') || 'aucune'}) ne sont `
    + 'exécutables par AUCUN client : `revoke … from public, anon, authenticated` juste après elles, et rien qui le rende — fonctions '
    + 'de déclencheur comprises — hors l’exception nommée ci-dessous',
  lisent.length >= 2 && ouvertes.length === 0, `${ouvertes.join(', ')} : une fonction qui lit par-dessus les politiques, `
    + 'appelable par `/rest/v1/rpc`, lirait les prix de n’importe quel artisan (la faille du 18/10 était une `definer` accordée à `anon`).');
  /* L'EXCEPTION NOMMÉE, À CINQ CONDITIONS (cahier 2c-3b §3.6). Changer l'une
     se DÉCIDE, dans le même commit que le schéma, avec l'essai 55. */
  {
    const f = fonctions.find((x) => x.nom === 'valider_devis');
    const reduit = (t) => String(t || '').replace(/\s+/g, ' ').trim();
    /* 1. La liste EXACTE des `definer` exécutables par un client qui nomment
          une table de prix. */
    verifier('C16, les exceptions NOMMÉES (2c-3b-1, 2c-3b-3) : les `security definer` qui nomment une table de prix ET qu’un client peut '
      + 'appeler sont EXACTEMENT `ranger_le_document` et `valider_devis` — une autre, sous n’importe quel nom, rougit',
    JSON.stringify([...ouvertesBrutes].sort()) === JSON.stringify(EXCEPTIONS_C16), JSON.stringify(ouvertesBrutes));
    /* 2. Son corps ENTIER (commentaires retirés, blancs réduits), signature
          et attributs compris. */
    const ATTRIBUTS_VALIDER = "p_devis uuid, p_empreinte text, p_composition integer, p_gabarit integer) returns jsonb language plpgsql volatile security definer set search_path = public set timezone = 'UTC'";
    const CORPS_VALIDER = String.raw`declare d record; v_fige text; v_rendu jsonb; v_a jsonb; v_inst jsonb; v_client uuid; v_annee integer; v_rang integer; v_numero text; v_quoi text; v_n integer; begin perform 1 from public.professional_profiles p where p.id = auth.uid() for key share; select x.id, x.pro_id, x.statut, x.quote_request_id, x.sos_request_id, x.numero, x.remis_le, x.annee, x.rang into d from public.devis x where x.id = p_devis and public.est_mon_entreprise(x.pro_id) for no key update; if not found then raise exception 'Ce devis n’existe pas, ou il n’est pas le vôtre.' using errcode = 'OP027'; end if; if d.statut <> 'brouillon' then select f.empreinte into v_fige from public.devis_figes f where f.devis_id = d.id; if v_fige is not distinct from p_empreinte then return jsonb_build_object('numero', d.numero, 'remis_le', d.remis_le, 'annee', d.annee, 'rang', d.rang, 'deja', true); end if; raise exception 'Ce devis est déjà validé (n° %) : il ne se modifie plus.', d.numero using errcode = 'OP003'; end if; select r into v_rendu from jsonb_array_elements(public.rendus_acceptes()) r where (r->>'composition')::integer = p_composition and (r->>'gabarit')::integer = p_gabarit limit 1; if v_rendu is null then raise exception 'Cette version de l’application ne compose pas les devis comme la base d’Opus l’attend : mettez Opus à jour, puis réessayez. Rien n’a été validé.' using errcode = 'OP028'; end if; v_a := public.apercu_du_devis(d.id); v_inst := v_a->'instantane'; if (v_inst->>'version')::integer is distinct from (v_rendu->>'instantane')::integer or (select count(*) from jsonb_object_keys(v_inst)) <> 14 then raise exception 'La base d’Opus a préparé ce devis sous une forme qu’elle ne sait pas figer : ce n’est pas que ce devis ait un problème, c’est une erreur d’Opus. Rien n’a été validé.' using errcode = 'OP033'; end if; v_n := jsonb_array_length(v_a->'motifs'); if v_n = 1 then raise exception 'Il manque encore 1 point pour valider ce devis : regardez « Pour le remettre ». Rien n’a été validé.' using errcode = 'OP030'; elsif v_n > 1 then raise exception 'Il manque encore % points pour valider ce devis : regardez « Pour le remettre ». Rien n’a été validé.', v_n using errcode = 'OP030'; end if; if p_empreinte is null or v_a->>'empreinte' <> p_empreinte then raise exception 'Ce devis a changé depuis votre aperçu (ce que vous y avez écrit, « Mon entreprise », la fiche de votre client, ou le jour) : regardez-le de nouveau avant de le valider. Rien n’a été validé.' using errcode = 'OP029'; end if; if exists ( select 1 from (select q.client_id as c from public.quote_requests q where q.id = d.quote_request_id union select s.client_id from public.sos_requests s where s.id = d.sos_request_id) l join public.blocages b on (b.bloqueur_id = d.pro_id and b.bloque_id = l.c) or (b.bloqueur_id = l.c and b.bloque_id = d.pro_id)) then raise exception 'Ce devis est rattaché à une demande ou à une urgence à laquelle vous ne pouvez plus répondre : il ne peut pas être validé. Rien n’a été validé.' using errcode = 'OP031'; end if; select q.quoi into v_quoi from (select 'votre logo' as quoi, 'logos' as espace, v_inst->'emetteur'->>'logo_chemin' as chemin, true as image union all select 'une attestation d’assurance', 'documents', a->>'attestation_chemin', false from jsonb_array_elements(v_inst->'assurances') a union all select 'le certificat d’un signe de qualité', 'documents', g->>'justificatif_chemin', false from jsonb_array_elements(v_inst->'labels') g union all select 'le justificatif d’un sous-traitant', 'documents', s->>'label_justificatif_chemin', false from jsonb_array_elements(v_inst->'sous_traitants') s) q where q.chemin is not null and not exists (select 1 from storage.objects o where o.bucket_id = q.espace and o.name collate "C" = q.chemin and coalesce((o.metadata->>'size')::bigint, 0) >= 1 and (not q.image or ((o.metadata->>'size')::bigint <= 2097152 and o.metadata->>'mimetype' in ('image/png', 'image/jpeg')))) limit 1; if v_quoi = 'votre logo' then raise exception 'Votre logo n’a pas pu être lu : choisissez-le de nouveau dans « Mon entreprise », « Présentation de vos devis », puis réessayez. Rien n’a été validé.' using errcode = 'OP032'; elsif v_quoi is not null then raise exception 'Un fichier que ce devis cite n’a pas été trouvé, ou n’a pas pu être lu (%) : joignez-le de nouveau dans « Mon entreprise », puis réessayez. Rien n’a été validé.', v_quoi using errcode = 'OP032'; end if; v_annee := (v_inst->>'annee')::integer; insert into public.devis_compteurs as c (pro_id, annee, dernier) values (d.pro_id, v_annee, 1) on conflict (pro_id, annee) do update set dernier = c.dernier + 1 returning c.dernier into v_rang; v_numero := 'DEV-' || v_annee::text || '-' || lpad(v_rang::text, greatest(4, length(v_rang::text)), '0'); insert into public.devis_figes (devis_id, pro_id, instantane, empreinte, statut_document, composition, gabarit) values (d.id, d.pro_id, v_inst, p_empreinte, v_a->>'statut', p_composition, p_gabarit); update public.devis x set statut = 'remis', annee = v_annee, rang = v_rang, numero = v_numero, remis_le = now(), generation = x.generation + 1 where x.id = d.id; return jsonb_build_object('numero', v_numero, 'remis_le', now(), 'annee', v_annee, 'rang', v_rang, 'deja', false); end;`;
    verifier('…son en-tête (signature, `volatile`, `security definer`, `search_path`, `timezone = UTC`) et son corps ENTIER sont égaux '
      + 'à leur copie écrite ici — changer l’un se décide, dans le même commit que le schéma',
    !!f && reduit(f.attributs) === ATTRIBUTS_VALIDER && reduit(f.corps) === CORPS_VALIDER
      && fonctions.filter((x) => x.nom === 'valider_devis').length === 1,
    !f ? 'introuvable' : (() => {
      const vu = reduit(f.corps); let i = 0;
      while (i < vu.length && vu[i] === CORPS_VALIDER[i]) i += 1;
      return reduit(f.attributs) !== ATTRIBUTS_VALIDER ? `en-tête : « ${reduit(f.attributs)} »`
        : `diffère au caractère ${i} : « …${vu.slice(Math.max(0, i - 40), i + 80)}… »`;
    })());
    /* 3. La PREMIÈRE instruction prend la fiche de l'appelant `for key
          share` (BS-1 : aucun interblocage avec la suppression du compte,
          procédure P4) ; la première lecture du DEVIS porte
          `est_mon_entreprise` et `for no key update`, et lève OP027 sinon. */
    const apresBegin = reduit(f && f.corps).replace(/^[\s\S]*?\bbegin\s+/i, '');
    verifier('…sa PREMIÈRE instruction prend la fiche de l’appelant `for key share` ; sa première lecture du devis porte '
      + '`public.est_mon_entreprise(x.pro_id)` et `for no key update`, et lève OP027 sinon',
    apresBegin.startsWith('perform 1 from public.professional_profiles p where p.id = auth.uid() for key share; ')
      && /^perform[^;]*;\s*select [^;]*\bfrom public\.devis x where x\.id = p_devis and public\.est_mon_entreprise\(x\.pro_id\) for no key update; if not found then raise exception '[^']*' using errcode = 'OP027'; end if;/.test(apresBegin),
    apresBegin.slice(0, 200));
    /* 4. Ce qu'elle RENDS : aucun montant — le numéro, la date, l'année,
          le rang, « déjà ». */
    const rendus = [...reduit(f && f.corps).matchAll(/\breturn\s+jsonb_build_object\(([^;]*)\);/gi)]
      .map((m) => [...m[1].matchAll(/'([a-z_]+)'\s*,/g)].map((k) => k[1]).sort().join(','));
    const tousLesReturn = (reduit(f && f.corps).match(/\breturn\b/gi) || []).length;
    verifier('…ce qu’elle REND ne contient aucun montant : `numero`, `remis_le`, `annee`, `rang`, `deja` — à chacun de ses `return`',
    rendus.length >= 2 && rendus.length === tousLesReturn && rendus.every((k) => k === 'annee,deja,numero,rang,remis_le'),
    JSON.stringify(rendus));
    /* 5. Ses droits : `revoke … from public, anon` JUSTE APRÈS elle, `grant
          execute … to authenticated`, et rien d'autre. */
    const suivante = f ? fonctions.find((x) => x.index > f.index) : null;
    const apresF = f ? sqlNu.slice(f.fin, suivante ? suivante.index : sqlNu.length).replace(/^\s*;/, '') : '';
    const droits = [...sqlNu.matchAll(/\b(?:grant|revoke)\b[^;]*\bfunction\s+(?:public\s*\.\s*)?valider_devis\b[^;]*;/gi)].map((m) => reduit(m[0]));
    verifier('…ses droits : `revoke all … from public, anon` JUSTE APRÈS elle, puis `grant execute … to authenticated` — et aucun '
      + 'autre droit sur elle dans tout le fichier',
    /^\s*revoke all on function public\.valider_devis\(uuid, text, integer, integer\) from public, anon;\s*grant execute on function public\.valider_devis\(uuid, text, integer, integer\) to authenticated;/.test(apresF)
      && JSON.stringify(droits) === JSON.stringify(['revoke all on function public.valider_devis(uuid, text, integer, integer) from public, anon;',
        'grant execute on function public.valider_devis(uuid, text, integer, integer) to authenticated;']),
    JSON.stringify(droits));
  }
  /* LA SECONDE EXCEPTION NOMMÉE, `ranger_le_document` (2c-3b-3, section
     56 ; cahier 2c-3b §5.3), AUX MÊMES CINQ CONDITIONS. Changer l'une se
     DÉCIDE, dans le même commit que le schéma, avec l'essai 56. */
  {
    const f = fonctions.find((x) => x.nom === 'ranger_le_document');
    const reduit = (t) => String(t || '').replace(/\s+/g, ' ').trim();
    /* 2. Son corps ENTIER (commentaires retirés, blancs réduits), signature
          et attributs compris. */
    const ATTRIBUTS_RANGER = 'p_devis uuid) returns jsonb language plpgsql volatile security definer set search_path = public';
    const CORPS_RANGER = String.raw`declare d record; f record; v_meta jsonb; v_chemin text; v_octets bigint; begin select x.id, x.pro_id, x.statut into d from public.devis x where x.id = p_devis and public.est_mon_entreprise(x.pro_id) for no key update; if not found then raise exception 'Ce devis n’existe pas, ou il n’est pas le vôtre.' using errcode = 'OP027'; end if; select ff.document_chemin, ff.document_octets, ff.document_etag into f from public.devis_figes ff where ff.devis_id = d.id for update; if d.statut <> 'remis' or not found then raise exception 'Ce devis n’est pas validé : il n’a pas encore de document à ranger.' using errcode = 'OP034'; end if; v_chemin := d.pro_id::text || '/' || d.id::text || '.pdf'; select o.metadata into v_meta from storage.objects o where o.bucket_id = 'devis' and o.name collate "C" = v_chemin; if coalesce(v_meta->>'size', '') ~ '^[1-9][0-9]{0,7}$' then v_octets := (v_meta->>'size')::bigint; end if; if v_meta is null or coalesce(v_meta->>'mimetype', '') <> 'application/pdf' or coalesce(v_octets, 0) not between 1 and 10485760 or coalesce(v_meta->>'eTag', '') !~ '^"?[0-9A-Za-z-]{8,64}"?$' then raise exception 'Le document de ce devis n’est pas arrivé, ou il n’a pas le type d’un PDF : rangez-le de nouveau. Votre devis, lui, reste validé.' using errcode = 'OP034'; end if; if f.document_chemin is not null and f.document_etag = v_meta->>'eTag' and f.document_octets = v_octets then return jsonb_build_object('chemin', f.document_chemin, 'octets', f.document_octets, 'deja', true); end if; update public.devis_figes set document_chemin = v_chemin, document_octets = v_octets, document_etag = v_meta->>'eTag', document_range_le = now() where devis_id = d.id; return jsonb_build_object('chemin', v_chemin, 'octets', v_octets, 'deja', false); end;`;
    verifier('C16, `ranger_le_document` (2c-3b-3) : son en-tête (signature, `volatile`, `security definer`, `search_path`) et son corps '
      + 'ENTIER sont égaux à leur copie écrite ici — changer l’un se décide, dans le même commit que le schéma',
    !!f && reduit(f.attributs) === ATTRIBUTS_RANGER && reduit(f.corps) === CORPS_RANGER
      && fonctions.filter((x) => x.nom === 'ranger_le_document').length === 1,
    !f ? 'introuvable' : (() => {
      const vu = reduit(f.corps); let i = 0;
      while (i < vu.length && vu[i] === CORPS_RANGER[i]) i += 1;
      return reduit(f.attributs) !== ATTRIBUTS_RANGER ? `en-tête : « ${reduit(f.attributs)} »`
        : `diffère au caractère ${i} : « …${vu.slice(Math.max(0, i - 40), i + 80)}… »`;
    })());
    /* 3. Sa PREMIÈRE instruction lit le devis sous `est_mon_entreprise` et
          `for no key update`, et lève OP027 sinon — AVANT tout OP034 : B ne
          doit pas apprendre qu'un devis de A existe et n'est pas validé
          (essai 56, cas 5 h). */
    const apresBegin = reduit(f && f.corps).replace(/^[\s\S]*?\bbegin\s+/i, '');
    verifier('…sa PREMIÈRE instruction lit le devis sous `public.est_mon_entreprise(x.pro_id)` et `for no key update`, et lève OP027 '
      + 'sinon — avant tout OP034',
    /^select [^;]*\bfrom public\.devis x where x\.id = p_devis and public\.est_mon_entreprise\(x\.pro_id\) for no key update; if not found then raise exception '[^']*' using errcode = 'OP027'; end if;/.test(apresBegin)
      && apresBegin.indexOf("'OP027'") < apresBegin.indexOf("'OP034'"),
    apresBegin.slice(0, 200));
    /* 4. Ce qu'elle REND : aucun montant — le chemin, la taille du FICHIER,
          « déjà ». */
    const rendus = [...reduit(f && f.corps).matchAll(/\breturn\s+jsonb_build_object\(([^;]*)\);/gi)]
      .map((m) => [...m[1].matchAll(/'([a-z_]+)'\s*,/g)].map((k) => k[1]).sort().join(','));
    const tousLesReturn = (reduit(f && f.corps).match(/\breturn\b/gi) || []).length;
    verifier('…ce qu’elle REND ne contient aucun montant : `chemin`, `octets` (la taille du fichier), `deja` — à chacun de ses `return`',
    rendus.length === 2 && rendus.length === tousLesReturn && rendus.every((k) => k === 'chemin,deja,octets'),
    JSON.stringify(rendus));
    /* 5. Ses droits : `revoke … from public, anon` JUSTE APRÈS elle, `grant
          execute … to authenticated`, et rien d'autre. */
    const suivante = f ? fonctions.find((x) => x.index > f.index) : null;
    const apresF = f ? sqlNu.slice(f.fin, suivante ? suivante.index : sqlNu.length).replace(/^\s*;/, '') : '';
    const droits = [...sqlNu.matchAll(/\b(?:grant|revoke)\b[^;]*\bfunction\s+(?:public\s*\.\s*)?ranger_le_document\b[^;]*;/gi)].map((m) => reduit(m[0]));
    verifier('…ses droits : `revoke all … from public, anon` JUSTE APRÈS elle, puis `grant execute … to authenticated` — et aucun '
      + 'autre droit sur elle dans tout le fichier',
    /^\s*revoke all on function public\.ranger_le_document\(uuid\) from public, anon;\s*grant execute on function public\.ranger_le_document\(uuid\) to authenticated;/.test(apresF)
      && JSON.stringify(droits) === JSON.stringify(['revoke all on function public.ranger_le_document(uuid) from public, anon;',
        'grant execute on function public.ranger_le_document(uuid) to authenticated;']),
    JSON.stringify(droits));
  }
  /* …ET RIEN NE LES REND SANS LES NOMMER (relecture des essais, I-4,
     prouvé : un autre artisan figeait le devis de A, l'horloge au maximum)
     : `grant … on all functions in schema` après la section 49 rendrait
     `recalcule_devis` à tout compte connecté ; `alter default privileges …
     on functions` rendrait d'office toute fonction à naître. */
  const iS49 = sqlNu.search(/create\s+table\s+if\s+not\s+exists\s+public\.devis\s*\(/i);
  const enMasse = [...sqlNu.matchAll(/grant\s+[^;]*\bon\s+all\s+(functions|routines|procedures)\s+in\s+schema\b[^;]*;/gi)]
    .filter((m) => iS49 > 0 && m.index > iS49).map((m) => m[0].replace(/\s+/g, ' '));
  const parDefaut = [...sqlNu.matchAll(/alter\s+default\s+privileges\b[^;]*\bgrant\b[^;]*\bon\s+(functions|routines)\b[^;]*;/gi)].map((m) => m[0].replace(/\s+/g, ' '));
  verifier('…et aucun `grant … on all functions in schema` après la section 49, aucun `alter default privileges … on functions` : '
    + 'ils rendraient une `definer` de prix sans la nommer', iS49 > 0 && enMasse.length === 0 && parDefaut.length === 0,
  [...enMasse, ...parDefaut].join(' | ') || 'la section 49 est introuvable');
  /* UNE VUE lit avec les droits de son propriétaire : aucune ne nomme ces
     tables — et pour celles du devis, QUALIFIÉES OU NON (relecture des
     essais, I-2 : `from (select 1) x, devis_lignes l` passait), cherché
     sans les chaînes. */
  const vues = [...sqlNu.matchAll(/create\s+(?:or\s+replace\s+)?(?:materialized\s+)?view\s+[\s\S]*?;/gi)]
    .map((m) => m[0]).filter((v) => PRIVEES.test(v) || /\bdevis(_lignes|_tva)?\b/i.test(sansChaines(v)));
  verifier('…aucune vue ne les nomme', vues.length === 0, vues.map((v) => v.slice(0, 80)).join(' | '));
  const edge = execFileSync('git',
    ['ls-files', '--cached', '--others', '--exclude-standard', 'supabase/functions'], { encoding: 'utf8' })
    .split('\n').filter((f) => /\.(ts|js|mjs)$/.test(f));
  /* Une fonction Edge nommerait les tables du devis par supabase-js
     (`from('devis_lignes')`), pas par leur nom qualifié — et sous TOUTES les
     formes d'une chaîne, gabarit compris (relecture des essais, I-2 :
     `from(\`devis_lignes\`)` passait). Et un `.from(` dont l'argument n'est
     pas une chaîne écrite en toutes lettres ne se relit pas : la table
     viendrait d'une variable. Seuls `storage.from(espace)` (le stockage,
     pas une table) et `Array.from(…)` y échappent. */
  const PRIVEES_EDGE = /\b(tarifs_pro|emetteur_assurances|emetteur_lieux_depot|emetteur_labels|emetteur_sous_traitants|emetteur|base_postes)\b|\bfrom\(\s*['"`]devis(_lignes|_tva)?['"`]|\bpublic\.devis(_lignes|_tva)?\b/;
  const FROM_ILLISIBLE = /(?<!\bstorage|\bArray)\.from\(\s*(?!['"][\w.-]*['"]\s*\))/;
  const edgeQuiLisent = edge.filter((f) => {
    const src = sansCommentairesJs(readFileSync(f, 'utf8'));
    return PRIVEES_EDGE.test(src) || FROM_ILLISIBLE.test(src);
  });
  verifier(`…et aucune fonction Edge ne les nomme (${edge.length} fichiers lus) : la clé de service lirait tout`,
    edge.length >= 3 && edgeQuiLisent.length === 0,
    edgeQuiLisent.length ? edgeQuiLisent.join(', ') : 'moins de trois fichiers de fonctions Edge : le contrôle a perdu sa cible');

  /* LA PROPRIÉTÉ « SECTION 46 » (étape 2b-6, cahier §2.8, critique CTL-11
     et sa contradiction) : chaque table CRÉÉE dans la section 46 de
     `schema.sql` (« Mon entreprise pour mes devis ») est vue par `PRIVEES`,
     par au moins une entrée de `LISTES`, et par `PRIVEES_EDGE`. Les trois
     listes sont écrites à la main, et le trait de soulignement est une
     lettre de mot : une table de plus, nommée `emetteur_…`, passait au
     travers des trois sans que rien ne rougisse (la leçon B48/B49 de 2b-5,
     et la moitié `verifier-legal` du sabotage S17 du cahier v1, qui passait
     au vert). La portée est la SECTION, pas le classement : `clients` et
     `preuves_tva` sont rangées « soi » ailleurs, et la fonction `tva` nomme
     `preuves_tva` par construction. La section se lit entre ses deux
     en-têtes, dans le schéma BRUT (les en-têtes sont des commentaires). */
  const schemaBrut46 = readFileSync('supabase/schema.sql', 'utf8');
  const debut46 = schemaBrut46.search(/^--\s+46\.\s+MON ENTREPRISE POUR MES DEVIS/m);
  const fin46 = schemaBrut46.search(/^--\s+47\.\s+LES TARIFS RÉUNIS/m);
  const tables46 = debut46 < 0 || fin46 < debut46 ? []
    : [...new Set([...sansCommentairesSql(schemaBrut46.slice(debut46, fin46))
      .matchAll(/create\s+table\s+(?:if\s+not\s+exists\s+)?(?:public\s*\.\s*)?"?([a-z_][a-z0-9_]*)"?\s*\(/gi)]
      .map((m) => m[1].toLowerCase()))];
  const malVues46 = tables46.filter((t) => !PRIVEES.test(`select 1 from public.${t}`)
    || !LISTES.some((l) => l.tables.test(`select 1 from public.${t}`))
    || !PRIVEES_EDGE.test(`supabase.from('${t}')`));
  verifier(`…et chaque table créée dans la section 46 de \`schema.sql\` est vue par \`PRIVEES\`, \`LISTES\` et \`PRIVEES_EDGE\` (${tables46.length} tables : ${tables46.join(', ')})`,
    tables46.length >= 6 && malVues46.length === 0,
    tables46.length < 6
      ? 'moins de six tables trouvées dans la section 46 (entre « 46. MON ENTREPRISE POUR MES DEVIS » et « 47. LES TARIFS RÉUNIS ») : ce contrôle a perdu sa cible'
      : `${malVues46.join(', ')} : une table de la section 46 qu’une des trois listes ne voit pas — une \`definer\`, une vue ou une fonction Edge qui la lirait passerait au vert`);
}

/* ==================================================================
   LE CHIFFRAGE D'UN DEVIS — lot 1, 22/10/2026 (section 49 de
   `schema.sql`, cahier du lot 1, §5).

   Un devis porte souvent l'ADRESSE DES TRAVAUX, c'est-à-dire le domicile
   d'une personne qui n'a pas de compte. Ce que les textes en disent se
   vérifie ici, PROPRIÉTÉ par propriété, et chacune dans SA section :
     - les devis entrent dans « Les clients que vous enregistrez », avec la
       même promesse que le carnet — et aucune phrase de cette section ne
       suggère une anonymisation qui n'a pas lieu (la v1 du cahier écrivait
       « sans son nom » : supprimer une fiche DÉTACHE ses devis, elle ne les
       efface pas) ;
     - la vérité sur l'effacement est dite dans les DEUX branches du texte
       (avec et sans contrat de sous-traitance) : l'autre branche est FAITE
       TOURNER sur une copie de `legal.js`, drapeau basculé — sinon elle
       disparaîtrait sans bruit le jour où le contrat existera ;
     - « Combien de temps » n'annonce plus le NOMBRE de ses exceptions, et
       dit que ce qu'un artisan a repris d'une demande relève de lui ;
     - aucune durée de conservation d'un devis n'est promise : la purge à un
       an est une décision du 17/10 dont le mécanisme est au lot 4.
   ================================================================== */
console.log('\nLe chiffrage d’un devis : ce que les textes en disent (lot 1)');
{
  const section = (blocs, motif) => blocs.filter((b) => motif.test(b.titre))
    .map((b) => b.texte).join(' ');
  const clients = section(CONFIDENTIALITE, /clients que vous enregistrez/i);
  const combien = section(CONFIDENTIALITE, /Combien de temps/);
  const collecte = section(CONFIDENTIALITE, /Ce que nous collectons/);

  verifier('la version des textes a changé avec le chiffrage (22/10/2026 au moins)',
    VERSION >= '2026-10-22',
    `VERSION = ${VERSION}. Des devis qui portent l’adresse des travaux et ce qui survit à `
    + 'une suppression : c’est un changement de fond, une acceptation ancienne ne le couvre pas.');

  verifier('« Les clients que vous enregistrez » EXISTE et nomme les devis, et l’adresse des travaux',
    clients.length > 200 && /préparer des devis/.test(clients) && /adresse des travaux/.test(clients),
    'un devis rattache une fiche du carnet et porte le domicile du client : la section qui dit '
    + 'les rôles (responsable, sous-traitant) doit les couvrir');
  verifier('…et dit que personne d’autre ne les voit : ni votre client, ni l’espace d’administration',
    /aucun écran d’Opus ne les montre/.test(clients) && /ni à votre client/.test(clients)
    && /ni dans l’espace d’administration/.test(clients),
    'l’essai 49 le prouve (cas 12, 28, 33f : aucun administrateur ne lit un devis) ; le texte '
    + 'doit le dire sans rien omettre');

  /* « SANS SON NOM » — sabotage 59. Aucune proposition de la section ne
     suggère qu'une donnée y est anonymisée : il n'y a aucune anonymisation
     d'un devis ni d'une fiche. La forme, pas la chaîne : « sans le nom du
     client », « sans nom de client », « anonymisé » sont refusés aussi. */
  const ANONYMISATION = /sans\s+(?:(?:son|leur|le|les|aucun|ses)\s+)?noms?(?![\p{L}])|anonym/iu;
  const fautesAnonymes = propositionsDe(clients).filter((p) => ANONYMISATION.test(p));
  verifier('…et ne suggère aucune anonymisation (« sans son nom », « sans nom de client »…)',
    fautesAnonymes.length === 0,
    `${fautesAnonymes.join(' | ')} — supprimer la fiche d’un client détache ses devis, elle ne les `
    + 'efface pas : ils gardent l’adresse des travaux et l’objet, qui suffisent souvent à '
    + 'reconnaître quelqu’un');
  /* ET LA BASE DE POSTES, depuis le lot P (24/10/2026) — critique « droit »
     du cahier, CD1, mesurée sur PostgreSQL : une phrase rangée dans la base
     peut nommer le client, et elle survit à la fiche ET au devis. Le chemin
     d'effacement qui s'arrêterait aux devis serait incomplet sans le dire.
     Exigé ici, donc dans les DEUX branches (l'autre est faite tourner plus
     bas avec la même fonction). */
  /* ET LE DEVIS D'UN AUTRE CLIENT (relecture « textes », TEXTES3, mesuré) :
     une phrase de la base, reprise par un appui dans le devis de M. Durand,
     survivait au chemin d'effacement de Mme Martin — et « Mes devis » n'a pas
     de recherche. Le texte doit dire qu'elle y reste, et où la corriger.

     ET LES RÔLES NOMMENT LA BASE (TEXTES7) : la partie de la section qui dit
     qui est responsable et qui est sous-traitant — tout ce qui précède
     « Supprimer la fiche d’un client », où la base est nommée de toute
     façon — doit nommer la base de postes elle-même. Sans cela, le jour où le
     contrat de sous-traitance existera, la branche affichée décrira un
     contrat qui ne la couvre pas. */
  const ROLES_NOMMENT_LA_BASE = (texte) => /base de postes/.test(String(texte).split('Supprimer la fiche d’un client')[0]);
  const VERITE_EFFACEMENT = (texte) => /Supprimer la fiche d’un client ne supprime pas ses devis/.test(texte)
    && /adresse des travaux/.test(texte) && /supprimez aussi ses devis/.test(texte)
    && /retirez de votre base de postes toute phrase qui le nommerait/.test(texte)
    && /cherchez son nom dans « Ma base de postes »/.test(texte)
    && /repris une de ces phrases dans le devis d’un autre client, elle y reste aussi : corrigez-la dans ce devis/.test(texte)
    && ROLES_NOMMENT_LA_BASE(texte);
  verifier('…et dit ce qu’une suppression de fiche n’efface pas, et comment l’effacer — base de postes et devis '
    + 'd’un autre client compris, la base nommée parmi les rôles',
    VERITE_EFFACEMENT(clients),
    `${ROLES_NOMMENT_LA_BASE(clients) ? '' : 'la partie « rôles » (avant « Supprimer la fiche d’un client ») ne nomme pas '
      + 'la base de postes — '}« Supprimer la fiche d’un client ne supprime pas ses devis : ils restent, avec l’adresse des `
    + 'travaux… Pour effacer les données de ce client, supprimez aussi ses devis, et retirez de votre '
    + 'base de postes toute phrase qui le nommerait : un poste n’est rattaché à aucun client, cherchez '
    + 'son nom dans « Ma base de postes ». Si vous avez repris une de ces phrases dans le devis d’un autre '
    + 'client, elle y reste aussi : corrigez-la dans ce devis. »');

  /* L'ÉCRAN OÙ L'ON SUPPRIME LA FICHE LE DIT AUSSI — relecture « textes »,
     TEXTES1. Le texte opposable était juste, et l'écran que l'artisan lit
     AU MOMENT de supprimer ne parlait que des devis, et seulement s'il en
     avait : sans devis, une phrase de la base est la dernière copie de son
     nom, et rien ne s'affichait. La PROPRIÉTÉ, et pas un nom de variable :
       - la phrase (importée de `postes.js`, et FAITE TOURNER) nomme la base,
         dit où chercher et parle du devis d'un autre client ;
       - la fiche l'importe, et la rend sous la condition EXACTE
         `confirmeSuppression` — rien sur les devis ;
       - au même niveau que le bouton « Confirmer la suppression » : les
         accolades et parenthèses ouvertes entre le bouton et l'avertissement
         se referment toutes. Glissée dans un bloc « s'il a des devis », elle
         ne l'est plus. */
  {
    const fiche = readFileSync('src/components/FicheClient.js', 'utf8')
      .replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    let phrase = '';
    try {
      phrase = (await import('../src/lib/postes.js')).PHRASE_POSTES_D_UN_CLIENT || '';
    } catch (e) {
      phrase = '';
    }
    const usage = fiche.match(/\{\s*([^{}]*?)\s*&&\s*<Text\b[^>]*>\s*\{PHRASE_POSTES_D_UN_CLIENT\}\s*<\/Text>\s*\}/);
    const bouton = fiche.indexOf('s.actionDanger]}');
    const debutBouton = bouton >= 0 ? fiche.lastIndexOf('<Pressable', bouton) : -1;
    let solde = null;
    if (usage && debutBouton >= 0 && usage.index > debutBouton) {
      solde = 0;
      for (const c of fiche.slice(debutBouton, usage.index)) {
        if ('{(['.includes(c)) solde += 1;
        else if ('})]'.includes(c)) solde -= 1;
      }
    }
    verifier('…et la fiche d’un client le DIT au moment de la supprimer, avec ou sans devis (TEXTES1)',
      /base de postes/.test(phrase) && /cherchez son nom dans « Ma base de postes »/.test(phrase)
      && /devis d’un autre client/.test(phrase)
      && /import \{[^}]*\bPHRASE_POSTES_D_UN_CLIENT\b[^}]*\} from '\.\.\/lib\/postes'/.test(fiche)
      && !!usage && usage[1] === 'confirmeSuppression' && solde === 0,
      !phrase ? '`PHRASE_POSTES_D_UN_CLIENT` est introuvable dans `postes.js`'
        : !usage ? 'la fiche ne rend pas `PHRASE_POSTES_D_UN_CLIENT` dans un `<Text>`'
          : usage[1] !== 'confirmeSuppression' ? `la condition est « ${usage[1]} » : elle doit être \`confirmeSuppression\`, sans rien sur les devis`
            : `rendue ${solde === null ? 'avant le bouton' : `à ${solde} niveau(x) de plus que le bouton « Confirmer la suppression »`} : `
              + 'elle doit être sa voisine, hors de tout bloc qui dépend des devis');
  }

  /* L'AUTRE BRANCHE, FAITE TOURNER — `legal.js` n'importe rien : une copie
     dont le drapeau `contratSousTraitance` est basculé s'importe telle
     quelle. Lire le source et y chercher un nom de constante viserait une
     ÉCRITURE ; on vérifie ce que la branche AFFICHE. */
  {
    const { mkdtempSync, writeFileSync, rmSync } = await import('node:fs');
    const { tmpdir } = await import('node:os');
    const { join } = await import('node:path');
    const { pathToFileURL } = await import('node:url');
    const source = readFileSync('src/data/legal.js', 'utf8');
    const drapeau = /contratSousTraitance:\s*(true|false)\s*,/;
    const valeur = (source.match(drapeau) || [])[1];
    let autre = '';
    let pose = false;
    if (valeur) {
      const dossier = mkdtempSync(join(tmpdir(), 'legal-autre-branche-'));
      const fichier = join(dossier, 'legal.mjs');
      writeFileSync(fichier, source.replace(drapeau,
        `contratSousTraitance: ${valeur === 'true' ? 'false' : 'true'},`));
      try {
        const m = await import(pathToFileURL(fichier).href);
        pose = m.EDITEUR.contratSousTraitance !== EDITEUR.contratSousTraitance;
        autre = m.CONFIDENTIALITE.filter((b) => /clients que vous enregistrez/i.test(b.titre))
          .map((b) => b.texte).join(' ');
      } finally {
        rmSync(dossier, { recursive: true, force: true });
      }
    }
    const fautesAutre = propositionsDe(autre).filter((p) => ANONYMISATION.test(p));
    /* …ET SON EXCEPTION : « ne les transmet à personne d'autre » s'étend
       aux devis, dont le lieu des travaux part à la Base Adresse — dite dans
       la branche actuelle seulement (relecture « conformité » des étapes 4
       à 7, mineur 2). */
    verifier('…dans l’AUTRE branche aussi (celle du contrat de sous-traitance), faite tourner — exception de la Base '
      + 'Adresse comprise',
      pose && autre !== clients && /devis/.test(autre) && VERITE_EFFACEMENT(autre)
      && fautesAutre.length === 0 && /Base Adresse Nationale/.test(autre) && /lieu des travaux d’un devis/.test(autre),
      !pose ? 'le drapeau `contratSousTraitance` est introuvable ou n’a pas basculé : le contrôle a '
        + 'perdu sa cible'
        : 'le jour où le contrat existera, la branche affichée sera celle-là : elle doit nommer les '
          + 'devis et dire ce qu’une suppression de fiche n’efface pas');
  }

  /* « À TROIS EXCEPTIONS PRÈS » — sabotage 59. Une énumération qui annonce
     son nombre se trompe le jour où elle s'allonge — et elle venait de
     s'allonger. Partout, et sous toutes ses formes. */
  const nombreAnnonce = /(?:^|[^\p{L}])(?:deux|trois|quatre|cinq|six|sept|huit|\d+)\s+exceptions?(?![\p{L}])/iu;
  verifier('aucun texte n’annonce le NOMBRE de ses exceptions (« à trois exceptions près »)',
    !nombreAnnonce.test(tout),
    `${(tout.match(/[^.]{0,60}exceptions?[^.]{0,30}/gi) || []).join(' | ')} — la liste des `
    + 'exceptions s’est allongée avec les devis ; un nombre écrit à côté finit faux');
  const phraseReprise = combien.split(/(?<=[.])\s+/).find((ph) => /relève de lui/.test(ph)) || '';
  verifier('« Combien de temps » dit que ce qu’un artisan a repris d’une demande relève de lui, et à qui s’adresser',
    /demande/.test(phraseReprise) && /devis/.test(phraseReprise) && /carnet/.test(phraseReprise)
    && /ne l’efface pas/.test(phraseReprise) && /adressez-vous à lui/.test(phraseReprise),
    phraseReprise || 'aucune phrase « relève de lui » : le texte d’une demande recopié dans un devis '
      + 'survit à la suppression du compte du particulier (essai 49, cas 23) — il faut le dire');

  /* LES GENRES DE DEMANDE QUI Y SONT NOMMÉS, TIRÉS DU CODE — et pas d'une
     liste écrite ici. « Ajouter à mes clients » est offert sur TOUTE demande
     reçue acceptée ou terminée, rappels compris, et la phrase disait « de
     devis ou d'urgence » : le texte opposable disait moins que la vérité,
     et ce contrôle passait (relecture « conformité » des étapes 4 à 7,
     important 1). On lit la GARDE de chacun des deux boutons qui RECOPIENT
     une demande (« Ajouter à mes clients », « Faire un devis ») : sans
     condition de genre, ce sont les trois ; sinon, ceux qu'elle nomme. */
  {
    const DR = readFileSync('src/screens/DemandesRecuesScreen.js', 'utf8')
      .replace(/\{\/\*[\s\S]*?\*\/\}/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
    const devisJs = readFileSync('src/lib/devis.js', 'utf8');
    const TOUS = ['devis', 'rappel', 'sos'];
    const MOT = { devis: 'de devis', rappel: 'de rappel', sos: 'd’urgence' };
    /* La garde d'un bouton : du `{` qui ouvre sa condition jusqu'à son
       `<BtnMini` — le libellé peut être une expression (« Vérification… »
       pendant une lecture), on le cherche donc comme CHAÎNE dans la balise. */
    const gardeDe = (libelle) => {
      const i = Math.max(DR.indexOf(`"${libelle}"`), DR.indexOf(`'${libelle}'`));
      if (i < 0) return null;
      const iBouton = DR.lastIndexOf('<BtnMini', i);
      if (iBouton < 0) return null;
      const j = DR.lastIndexOf('{', iBouton);
      return j < 0 ? null : DR.slice(j, iBouton);
    };
    const genresDe = (garde) => {
      if (!garde) return [];
      if (/peutFaireUnDevis\(/.test(garde)) {
        const bloc = (devisJs.match(/const STATUTS_QUI_OUVRENT = Object\.freeze\(\{([\s\S]*?)\}\);/) || [])[1] || '';
        return TOUS.filter((g) => new RegExp(`\\b${g}:`).test(bloc));
      }
      const nommes = TOUS.filter((g) => new RegExp(`genre\\s*===\\s*'${g}'`).test(garde));
      return nommes.length ? nommes : TOUS;
    };
    const gardeAjouter = gardeDe('Ajouter à mes clients');
    const gardeFaire = gardeDe('Faire un devis');
    const genres = [...new Set([...genresDe(gardeAjouter), ...genresDe(gardeFaire)])];
    const manquent = genres.filter((g) => !phraseReprise.includes(MOT[g]));
    verifier('…et y nomme CHAQUE genre de demande qu’un bouton recopie dans un carnet ou un devis — liste tirée du code '
      + '(« Ajouter à mes clients », « Faire un devis »)',
    !!gardeAjouter && !!gardeFaire && genres.length >= 2 && manquent.length === 0,
    `${genres.map((g) => MOT[g]).join(', ')} attendus ; manquent : ${manquent.map((g) => MOT[g]).join(', ') || '—'}`);
  }
  /* 2c-3b-4b (plan v2 de la reprise, §E.2, critique M-9) : « vos devis en
     préparation » devient « vos devis, en préparation ou validés » — un
     devis validé suit la même règle, et part avec le compte. */
  verifier('…et que les devis, en préparation ou validés, partent avec le compte de l’artisan, sans autre durée',
    /devis, en préparation ou validés, sont conservés tant que vous ne les supprimez pas/.test(combien)
    && /partent avec votre compte/.test(combien),
    'la seule durée vraie aujourd’hui : jusqu’à ce que l’artisan les supprime, ou son compte');

  /* AUCUNE DURÉE DE CONSERVATION D'UN DEVIS — par PROPOSITION, partout : une
     proposition qui nomme un devis ne porte aucun nombre de jours, de mois
     ou d'années. Le mécanisme de la purge n'existe pas (lot 4). */
  const DUREE = /(?:^|[^\p{L}\d])(?:\d+|un|une|deux|trois|quatre|cinq|six|dix|douze)\s+(?:ans?|années?|mois|semaines?|jours?)(?![\p{L}])/iu;
  const dureesDevis = propositionsDe(tout).filter((p) => /devis/i.test(p) && DUREE.test(p));
  verifier('aucune durée de conservation d’un devis n’est promise',
    dureesDevis.length === 0,
    `${dureesDevis.join(' | ')} — la purge à un an est une décision du 17/10 dont le mécanisme est `
    + 'au lot 4 : promettre une durée qu’aucun code ne tient serait faux');

  /* LA COLLECTE NOMME LES DEVIS, colonne par colonne de la section 49. */
  /* Par PHRASE et non par proposition (l'énumération suit un deux-points),
     et à partir de « devis, en préparation ou validés » seulement : le début
     de la même phrase énumère les TARIFS (« prix du devis »), qui
     satisferaient « prix » à la place des lignes. L'ancre était « devis en
     préparation » jusqu'à 2c-3b-4b (plan v2 de la reprise, §E.2, V2-b) : la
     phrase nomme désormais les devis validés aussi, et toutes les ancres de
     ce fichier changent ensemble. */
  const phraseDevis = collecte.split(/(?<=[.!?])\s+/).find((p) => /devis, en préparation ou validés/.test(p)) || '';
  const propDevis = phraseDevis.slice(Math.max(0, phraseDevis.indexOf('devis, en préparation ou validés')));
  const COMPOSANTS = ['objet', 'le lieu', 'délai des travaux', 'retenue de garantie', 'lignes', 'prix',
    'totaux', 'client de votre carnet', 'demande ou l’urgence'];
  verifier('« Ce que nous collectons » nomme les devis, en préparation ou validés, et ce qu’ils portent',
    COMPOSANTS.every((x) => propDevis.includes(x)),
    `${COMPOSANTS.filter((x) => !propDevis.includes(x)).map((x) => `« ${x} » manque`).join(' · ') || ''}`
    + ' — une donnée collectée qui n’est pas nommée n’est pas annoncée');

  /* LA PROMESSE DES PRIX COUVRE LES LIGNES — inchangée, et elle doit le
     rester : « Vos tarifs et vos prix » dit déjà que les autres prix d'un
     devis ne sont montrés à personne. */
  verifier('« Vos tarifs et vos prix » couvre toujours les prix des devis',
    /les autres prix que vous enregistrez pour vos devis, ne sont montrés à personne d’autre que vous/
      .test(section(CGU, /tarifs et vos prix/i)),
    'les prix des lignes d’un devis sont « les autres prix que vous enregistrez pour vos devis »');

  /* LE LIEU DES TRAVAUX PART À LA BASE ADRESSE PAR LE MÊME CHAMP — sinon
     le destinataire nommé ne serait pas le bon. Le texte dit « le lieu des
     travaux d'un devis » : le code doit passer par `ChampVille`. */
  const entete = readFileSync('src/components/EnteteDevis.js', 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  verifier('…et le lieu des travaux passe par le même champ que les autres lieux (`ChampVille`)',
    /<ChampVille\b/.test(entete) && /lieu des travaux d’un devis/.test(clients)
    && !/api-adresse|data\.gouv/.test(entete),
    'la section des destinataires dit la Base Adresse « chaque fois qu’un champ de lieu vous propose '
    + 'des suggestions » : un autre chemin vers elle serait un destinataire non relu');
}

/* ==================================================================
   LA BASE DE POSTES — lot P du module devis (section 50 de `schema.sql`,
   24/10/2026). Ce que les textes en disent, PROPRIÉTÉ par propriété, et
   chacune dans SA section (cahier du lot P, §5 et §6.2 ; critique « droit »
   CD1, CD4, CD5, CD8, CD9) :
     - la version a changé : une collecte, une finalité et un engagement
       nouveaux sont des changements de fond ;
     - la collecte nomme chaque colonne de `base_postes`, LUE DANS LE
       SCHÉMA — une colonne ajoutée demain sans sa place dans le texte fait
       rougir ce contrôle —, dans une phrase posée APRÈS celle des devis et
       AVANT « Aucun écran d’Opus ne les montre », qui la couvre ;
     - l'engagement de l'éditeur couvre les PHRASES, pas seulement les prix,
       garde « ni dans l’espace d’administration » et l'aveu (« pas une
       impossibilité technique »), et se pose À CÔTÉ de la phrase tenue mot
       pour mot plus haut, jamais dedans ;
     - la finalité est ÉTROITE : celle de l'écran d'aujourd'hui ; aucune
       phrase qui nomme la base n'annonce une mise en commun, une
       statistique, un entraînement ou l'agent de demain ;
     - « Combien de temps » : elle part avec le compte, sans durée propre,
       et supprimer un devis ne la vide pas ;
     - « Vos droits » renvoie à « Ma base de postes », et cette porte EXISTE
       sur le profil d'un artisan ;
     - « cherchez son nom dans « Ma base de postes » » : la recherche de la
       page trouve VRAIMENT un nom de client dans une phrase — faite
       tourner, pas lue ;
     - nulle part « aucune donnée de client » : la base n'a aucune COLONNE
       de client, mais une phrase peut en nommer un.
   La vérité sur l'effacement (`VERITE_EFFACEMENT`) est exigée plus haut,
   dans les deux branches de « Les clients que vous enregistrez ».
   ================================================================== */
console.log('\nLa base de postes : ce que les textes en disent (lot P)');
{
  const section = (blocs, motif) => blocs.filter((b) => motif.test(b.titre))
    .map((b) => b.texte).join(' ');
  const phrasesDe = (texte) => String(texte || '').split(/(?<=[.!?])\s+/);
  const sansCommentaires = (c) => c.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  const collecte = section(CONFIDENTIALITE, /Ce que nous collectons/);
  const engagement = section(CGU, /tarifs et vos prix/i);
  const pourquoi = section(CONFIDENTIALITE, /Pourquoi, et sur quelle base/);
  const combien = section(CONFIDENTIALITE, /Combien de temps/);
  const droits = section(CONFIDENTIALITE, /Vos droits/);

  verifier('la version des textes a changé avec la base de postes (24/10/2026 au moins)',
    VERSION >= '2026-10-24',
    `VERSION = ${VERSION}. Une collecte, une finalité et un engagement nouveaux : c’est un `
    + 'changement de fond, une acceptation ancienne ne le couvre pas.');

  /* LA COLLECTE SUIT LE SCHÉMA. Chaque colonne de `base_postes` est soit
     NOMMÉE dans la phrase (le mot attendu est écrit ici), soit TECHNIQUE
     (la raison aussi). Une colonne qui n'est ni l'une ni l'autre — posée
     demain dans la table ou par un `alter table … add column` — fait
     rougir : une donnée collectée qui n'est pas nommée n'est pas annoncée. */
  const schemaBrut = readFileSync('supabase/schema.sql', 'utf8')
    .replace(/--[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
  const corpsTable = (schemaBrut.match(/create table if not exists public\.base_postes\s*\(([\s\S]*?)\n\);/) || [])[1] || '';
  const colonnesPostes = [...new Set([
    ...corpsTable.split('\n').map((l) => (l.match(/^\s+([a-z_][a-z0-9_]*)\s+/) || [])[1])
      .filter((c) => c && c !== 'constraint' && c !== 'references'),
    ...[...schemaBrut.matchAll(/alter table (?:only )?public\.base_postes\s+add column (?:if not exists )?([a-z_][a-z0-9_]*)/g)]
      .map((m) => m[1]),
  ])];
  const NOMMEES = {
    designation: 'les phrases que vous y rangez',
    unite: 'leur unité',
    /* Deux CASES, pas deux montants (relecture « textes », TEXTES6) : « la
       fourniture et la main-d’œuvre » se lisait comme le coût de l'une et
       de l'autre. */
    fourniture_non_comprise: 'si la fourniture est comprise',
    main_oeuvre: 's’il s’agit de main-d’œuvre',
    prix_reference_centimes: 'le prix de référence que vous fixez',
    prix_fixe_le: 'sa date',
    devis_origine_id: 'le devis depuis lequel vous avez ajouté chaque poste',
  };
  const TECHNIQUES = {
    id: 'un identifiant, qui ne dit rien de personne',
    pro_id: 'le compte lui-même, déjà nommé',
    cle_rapprochement: 'la phrase mise à plat par la base : pas une donnée de plus',
    created_at: 'une date technique',
    modifie_le: 'la date qui garde les écritures tardives',
  };
  const phrasePostes = phrasesDe(collecte).find((p) => /base de postes/.test(p)) || '';
  const sansPlace = colonnesPostes.filter((c) => !(c in NOMMEES) && !(c in TECHNIQUES));
  const absentes = Object.entries(NOMMEES).filter(([c, mot]) => colonnesPostes.includes(c) && !phrasePostes.includes(mot));
  verifier(`« Ce que nous collectons » nomme chaque colonne de \`base_postes\`, lue dans le schéma (${colonnesPostes.length} colonnes)`,
    colonnesPostes.length >= 10 && sansPlace.length === 0 && absentes.length === 0
    && /prix de référence/.test(phrasePostes),
    colonnesPostes.length < 10
      ? 'la table `base_postes` est introuvable dans le schéma : ce contrôle a perdu sa cible'
      : `${[...sansPlace.map((c) => `\`${c}\` n’a de place ni dans le texte ni parmi les colonnes techniques`),
        ...absentes.map(([c, mot]) => `« ${mot} » (\`${c}\`) manque`)].join(' · ') || 'aucune phrase ne nomme la base de postes'}`
        + ' — une donnée collectée qui n’est pas nommée n’est pas annoncée');
  /* …et le RENVOI vers l'engagement des conditions nomme la base de postes :
     ses phrases ne sont ni des tarifs ni des prix (TEXTES6). */
  const phraseRenvoi = phrasesDe(collecte).find((p) => /engagement écrit dans les conditions d’utilisation/.test(p)) || '';
  verifier('…et son renvoi vers l’engagement des conditions nomme la base de postes',
    /base de postes/.test(phraseRenvoi) && /« Vos tarifs et vos prix »/.test(phraseRenvoi),
    phraseRenvoi || 'aucune phrase de « Ce que nous collectons » ne renvoie à l’engagement des conditions');
  const iDevis = collecte.indexOf('devis, en préparation ou validés');
  const iPostes = phrasePostes ? collecte.indexOf(phrasePostes) : -1;
  const iPromesse = collecte.indexOf('Aucun écran d’Opus ne les montre');
  verifier('…dans une phrase posée APRÈS celle des devis et AVANT « Aucun écran d’Opus ne les montre », qui la couvre',
    iDevis >= 0 && iPostes > iDevis && iPromesse > iPostes,
    `devis à ${iDevis}, base de postes à ${iPostes}, promesse à ${iPromesse} — posée ailleurs, la phrase `
    + 'sortirait de la portée de « Aucun écran d’Opus ne les montre »');

  /* L'ENGAGEMENT DE L'ÉDITEUR COUVRE LES PHRASES (CD4) : ouvrir la table,
     c'est lire les deux. « Les consulter » reste refusé par le contrôle du
     lot T, plus haut.

     LA RELECTURE « TEXTES » (TEXTES4) a trouvé trois défauts dans la
     première écriture, que ces vérifications tiennent désormais par des
     PROPRIÉTÉS :
       - la phrase qui nomme la base dit ce qu'aucun écran ne montre (ses
         phrases ET ses prix de référence, ni dans l'administration) ;
       - l'engagement de ne pas consulter couvre la base, dans la phrase
         même de l'engagement sur les tarifs non affichés ;
       - L'AVEU EST ÉCRIT UNE FOIS : « pas une impossibilité technique » et
         « C’est un engagement » n'apparaissent qu'une fois dans la section,
         et APRÈS les deux engagements — c'est ce qui le fait porter sur les
         deux (la première écriture le répétait en quatre lignes) ;
       - « BASE » NE S'ÉCRIT JAMAIS SEULE : « base de données » ou « base de
         postes ». Posée juste avant « La base de données le garantit », la
         phrase de la base de postes faisait lire « le » et « cette base »
         comme SA base de postes. */
  const phraseEngagement = phrasesDe(engagement).find((p) => /base de postes/.test(p)) || '';
  const EXIGES_ENGAGEMENT = ['phrases', 'prix de référence',
    'aucun écran d’Opus ne la montre à quelqu’un d’autre que vous', 'ni dans l’espace d’administration'];
  verifier('« Vos tarifs et vos prix » : la base de postes — ses PHRASES et ses prix de référence — n’est montrée à '
    + 'personne d’autre, ni dans l’espace d’administration',
    EXIGES_ENGAGEMENT.every((x) => phraseEngagement.includes(x)),
    `${EXIGES_ENGAGEMENT.filter((x) => !phraseEngagement.includes(x)).map((x) => `« ${x} » manque`).join(' · ')} `
    + '— un engagement qui ne couvre que les prix laisse lire les phrases, qui portent parfois un nom de client');
  const phraseNePasConsulter = phrasesDe(engagement).find((p) => /s’engage à ne pas consulter/.test(p)) || '';
  const iNePasConsulter = phraseNePasConsulter ? engagement.indexOf(phraseNePasConsulter) : -1;
  const aveux = engagement.split('pas une impossibilité technique').length - 1;
  const cestUn = (engagement.match(/c’est un engagement/gi) || []).length;
  const iAveu = engagement.indexOf('pas une impossibilité technique');
  verifier('…l’éditeur s’engage à ne pas consulter la base de postes, et l’aveu — UNE fois, après les deux engagements — '
    + 'les couvre tous les deux',
    /ceux que vous n’affichez pas, ni votre base de postes/.test(phraseNePasConsulter)
    && aveux === 1 && cestUn === 1 && iNePasConsulter >= 0 && iAveu > iNePasConsulter
    && engagement.indexOf(phraseEngagement) < iNePasConsulter,
    `engagement : « ${phraseNePasConsulter || 'introuvable'} » ; « pas une impossibilité technique » ×${aveux}, `
    + `« C’est un engagement » ×${cestUn} — l’aveu se dit une fois, après l’engagement qui nomme la base de postes`);
  const basesSeules = (engagement.match(/[^.]{0,40}(?<![\p{L}])bases?(?![\p{L}])(?! de (?:données|postes))[^.]{0,30}/gu) || []);
  verifier('…et « base » ne s’y écrit jamais seule : « base de données » ou « base de postes »',
    basesSeules.length === 0,
    `${basesSeules.join(' | ')} — pour un artisan qui vient de lire « votre base de postes », « cette base » `
    + 'désigne sa base de postes');
  const iPortent = engagement.indexOf('Vos devis portent ceux qui leur servent');
  verifier('…posée APRÈS « Vos devis portent… », à côté de la phrase tenue mot pour mot, jamais dedans',
    iPortent >= 0 && phraseEngagement.length > 0 && engagement.indexOf(phraseEngagement) > iPortent
    && /les autres prix que vous enregistrez pour vos devis, ne sont montrés à personne d’autre que vous/.test(engagement),
    'le cahier du lot P la place juste après « Vos devis portent ceux qui leur servent… » ; insérée '
    + 'ailleurs, elle casserait la phrase des prix des devis, ou en changerait la portée');
  /* L'EXCEPTION COUVRE LES PHRASES (TEXTES4) : les relevés de FORME prévus
     sur la vraie base comptent les postes et mesurent la longueur des
     phrases (cahier du lot P, §7.4, CD6) — « sans lire vos prix » seul ne
     permettait rien de tel pour la base de postes. */
  verifier('…et l’aveu de ce qu’il faut bien faire reste : compter les lignes ou vérifier la structure, sans lire les '
    + 'prix NI les phrases de la base de postes',
    /compter les lignes ou vérifier la structure de la base de données sans lire vos prix ni les phrases de votre base de postes/
      .test(engagement),
    'sans cette exception, l’engagement promettrait de ne jamais toucher une base qu’il faut entretenir — et elle '
    + 'doit couvrir les phrases, que les relevés de forme comptent et mesurent');

  /* LA FINALITÉ, ÉTROITE (CD5) : celle de l'écran d'aujourd'hui. Et aucune
     phrase qui nomme la base n'annonce un usage futur — une finalité se
     fixe à la première collecte, un intérêt futur ne s'annonce pas pour se
     couvrir. Par PHRASE, pas par proposition : « Votre base de postes — … —
     pourra être mise en commun » se coupe au tiret. */
  const phraseFinalite = phrasesDe(pourquoi).find((p) => /base de postes/.test(p)) || '';
  verifier('« Pourquoi, et sur quelle base » : la base de postes a SA finalité, étroite, et sa base légale',
    /pendant que vous chiffrez/.test(phraseFinalite) && /les phrases et les prix de référence/.test(phraseFinalite)
    && /vous signaler un écart/.test(phraseFinalite) && /: exécution du contrat\.$/.test(phraseFinalite),
    phraseFinalite || 'aucune phrase de cette section ne nomme la base de postes : une donnée collectée a une finalité, '
      + 'et elle se dit');
  /* AUCUN USAGE FUTUR — et la relecture « textes » (TEXTES15) a mesuré que
     ce contrôle n'en était pas un : sur neuf phrases qui annoncent un usage
     futur, il n'en refusait QU'UNE (« mise en commun »). « Mutualisée »
     passait par sa majuscule (pas de drapeau `i`), et « aider d’autres
     artisans », « améliorer Opus », « transmise à nos partenaires »,
     « nourrir notre assistant », « entrainer un modèle » par leurs mots.
     Trois couches désormais, et chacune dit ce qu'elle voit :
       1. LES MOTS, sans souci de casse, élargis aux familles relevées ;
       2. LE FUTUR : une phrase qui nomme la base de postes ne dit pas ce
          qu'elle « pourra », « servira » ou « sera » ;
       3. UN INVENTAIRE FERMÉ : chaque phrase qui nomme la base — dans tous
          les textes, ET dans la branche du contrat de sous-traitance — est
          une des phrases RELUES ci-dessous, avec sa raison. C'est la seule
          couche qui attrape une paraphrase qu'aucun motif n'a prévue (« nous
          en tirerons des tendances ») : une phrase nouvelle rougit jusqu'à
          ce qu'un humain l'ait relue et ajoutée.
     CE QU'AUCUNE NE VOIT, et il faut le dire : une phrase qui annonce un
     usage de la base SANS la nommer (« vos données de chiffrage pourront
     servir à… »). L'inventaire ne lit que les phrases qui disent « base de
     postes » ; la parade, c'est la relecture humaine de tout changement de
     `legal.js`, que `VERSION` et son bloc d'historique rendent visible. */
  const USAGE_FUTUR = new RegExp('(?<![\\p{L}])(?:communs?|communes?|mutualis\\p{L}*|partag\\p{L}*|statistiq\\p{L}*'
    + '|entra[iî]n\\p{L}*|agrég\\p{L}*|anonymis\\p{L}*|agents?|intelligence artificielle|réutilis\\p{L}*|transmi\\p{L}*'
    + '|partenaires?|autres artisans|région\\p{L}*|indices?|modèles?|assistants?|amélior\\p{L}*|nourri\\p{L}*'
    + '|vend\\p{L}*|commercialis\\p{L}*|tendances?|référentiels?|prix (?:du|de) marché|moyennes?)(?![\\p{L}])'
    + '|(?<![\\p{L}])IA(?![\\p{L}])', 'iu');
  const FUTUR = /(?<![\p{L}])(?:pourra|pourront|servira|serviront|sera|seront|deviendra|deviendront|permettra|permettront)(?![\p{L}])/iu;
  const brancheDuContrat = await (async () => {
    const { mkdtempSync, writeFileSync, rmSync } = await import('node:fs');
    const { tmpdir } = await import('node:os');
    const { join } = await import('node:path');
    const { pathToFileURL } = await import('node:url');
    const source = readFileSync('src/data/legal.js', 'utf8');
    const drapeau = /contratSousTraitance:\s*(true|false)\s*,/;
    const valeur = (source.match(drapeau) || [])[1];
    if (!valeur) return '';
    const dossier = mkdtempSync(join(tmpdir(), 'legal-inventaire-'));
    const fichier = join(dossier, 'legal.mjs');
    writeFileSync(fichier, source.replace(drapeau, `contratSousTraitance: ${valeur === 'true' ? 'false' : 'true'},`));
    try {
      const m = await import(pathToFileURL(fichier).href);
      return m.CONFIDENTIALITE.filter((b) => /clients que vous enregistrez/i.test(b.titre)).map((b) => b.texte).join(' ');
    } finally {
      rmSync(dossier, { recursive: true, force: true });
    }
  })();
  const phrasesBase = [...new Set([...phrasesDe(tout), ...phrasesDe(brancheDuContrat)])].filter((p) => /base de postes/i.test(p));
  const futures = phrasesBase.filter((p) => USAGE_FUTUR.test(p) || FUTUR.test(p));
  verifier(`…et aucune phrase qui nomme la base de postes n’annonce un usage futur — ni par ses mots, ni par un futur `
    + `(${phrasesBase.length} phrases)`,
    phrasesBase.length >= 6 && futures.length === 0,
    futures.length ? `${futures.join(' | ')} — une mise en commun demanderait une case à part, non cochée (cahier du lot P, C10)`
      : 'moins de six phrases nomment la base de postes (la collecte, l’engagement, la finalité, la durée, les droits, '
        + 'l’effacement d’un client) : l’une a disparu, ou ce contrôle a perdu sa cible');
  /* L'INVENTAIRE : le début de chaque phrase relue, et pourquoi elle est là. */
  const INVENTAIRE_BASE = [
    ['Votre base de postes — ses phrases comme ses prix de référence — suit la même règle', 'CGU : aucun écran ne la montre'],
    ['L’éditeur d’Opus, qui administre cette base de données, pourrait techniquement les lire', 'CGU : ne pas la consulter, et l’aveu'],
    ['Pour faire fonctionner le service, il peut compter les lignes', 'CGU : l’exception des relevés de forme'],
    ['Et votre base de postes : les phrases que vous y rangez', 'la collecte, colonne par colonne'],
    ['Pour vos tarifs, vos prix et votre base de postes, l’éditeur prend en plus un engagement', 'le renvoi vers l’engagement'],
    ['Vous proposer, pendant que vous chiffrez, les phrases et les prix de référence', 'la finalité, étroite'],
    ['Il en va de même d’une phrase de votre base de postes qui nommerait un client', 'les rôles (branche affichée)'],
    /* 2c-5a (cahier 2c-5 v2 §6.1, DROIT-17), CHANGÉ EN LE DISANT : la
       branche du contrat nomme aussi la réponse que l'artisan note — le
       début relu gagne « , la réponse de ses clients qu’il y note ». */
    ['Le carnet de clients d’un artisan, les devis qu’il prépare, la réponse de ses clients qu’il y note et, quand une phrase y nomme un client, sa base de postes',
      'les rôles (branche du contrat de sous-traitance)'],
    ['Pour effacer les données de ce client, supprimez aussi ses devis', 'l’effacement d’un client'],
    ['Votre base de postes aussi ; supprimer un devis ne retire pas les phrases', 'combien de temps'],
    ['Rectification : Profil → Modifier mon profil ; votre base de postes', 'le droit de rectification'],
  ];
  const horsInventaire = phrasesBase.filter((p) => !INVENTAIRE_BASE.some(([debut]) => p.startsWith(debut)));
  verifier(`…et chaque phrase qui la nomme est une phrase RELUE (inventaire fermé de ${INVENTAIRE_BASE.length} débuts)`,
    phrasesBase.length > 0 && horsInventaire.length === 0,
    `${horsInventaire.join(' | ')} — une phrase NOUVELLE sur la base de postes : relisez-la (annonce-t-elle un usage, une `
    + 'finalité, un destinataire ?), puis ajoutez son début à `INVENTAIRE_BASE`, avec sa raison');

  /* COMBIEN DE TEMPS : aucune durée propre, et la vérité qu'on croirait
     inverse — supprimer un devis VIDE le lien d'origine (`on delete set
     null`) et laisse la phrase. « aussi » renvoie aux devis : la phrase doit
     les suivre immédiatement. Depuis 2c-3b-4b (plan v2 de la reprise,
     §E.2), la phrase des devis gagne, après son point-virgule, ce qu'un
     devis validé garde avec lui : « aussi » suit cette phrase, et renvoie
     toujours à sa première proposition (« conservés tant que vous ne les
     supprimez pas, et partent avec votre compte »). */
  const DUREE = /(?:^|[^\p{L}\d])(?:\d+|un|une|deux|trois|quatre|cinq|six|dix|douze|quinze)\s+(?:ans?|années?|mois|semaines?|jours?|heures?)(?![\p{L}])/iu;
  const phraseCombien = phrasesDe(combien).find((p) => /base de postes/.test(p)) || '';
  verifier('« Combien de temps » : la base de postes part avec le compte, sans durée propre, et supprimer un devis ne la vide pas',
    /partent avec votre compte ; un devis validé garde avec lui sa copie figée et son document\. Votre base de postes aussi/.test(combien)
    && /supprimer un devis ne retire pas les phrases que vous en avez rangées dans votre base/.test(phraseCombien)
    && phrasesBase.every((p) => !DUREE.test(p)),
    phraseCombien || 'aucune phrase de cette section ne nomme la base de postes');

  /* VOS DROITS : la base se corrige ailleurs que dans « Modifier mon
     profil » (CD9) — et un renvoi vers un écran qui n'existe pas ne vaut
     rien : la porte est relue sur le profil et dans `OpusApp`. Bornée à
     l'élément `<ProfilOwnScreen … />` : « Mes devis » porte aussi un
     `onMaBase`, et une recherche paresseuse l'aurait trouvé à sa place. */
  const profil = sansCommentaires(readFileSync('src/screens/ProfilOwnScreen.js', 'utf8'));
  const opus = sansCommentaires(readFileSync('src/OpusApp.js', 'utf8'));
  const elementProfil = (opus.match(/<ProfilOwnScreen\b[\s\S]*?\n\s*\/>/) || [''])[0];
  verifier('« Vos droits » : la base de postes se rectifie dans « Ma base de postes », et cette porte existe sur le profil',
    /Rectification : [^.]*votre base de postes : Profil → Ma base de postes\./.test(droits)
    && /label="Ma base de postes"[\s\S]{0,200}?onPress=\{onMaBase\}/.test(profil)
    && /onMaBase=\{[^}]*\bouvrirMaBase\b[^}]*\}/.test(elementProfil),
    'le texte doit dire « votre base de postes : Profil → Ma base de postes », et le profil d’un artisan '
    + 'doit porter cette rangée, branchée sur `ouvrirMaBase`');

  /* « CHERCHEZ SON NOM DANS « MA BASE DE POSTES » » — la promesse est
     FAITE TOURNER : la page filtre `designation` par `correspondALaRecherche`
     (lue dans l'écran), et cette fonction, importée de `devis.js`, trouve un
     nom de client écrit dans une phrase, quelle que soit sa casse — et ne
     trouve rien quand il n'y est pas. Un import qui échoue est un ✘, pas un
     plantage. */
  const ecranPostes = sansCommentaires(readFileSync('src/screens/PostesScreen.js', 'utf8'));
  let trouve = false;
  let detailRecherche = '';
  try {
    const { correspondALaRecherche } = await import('../src/lib/devis.js');
    const PHRASE = 'Reprise des fissures, maison Martin';
    trouve = correspondALaRecherche(PHRASE, 'Martin') === true
      && correspondALaRecherche(PHRASE, 'martin') === true
      && correspondALaRecherche(PHRASE, 'MARTIN') === true
      && correspondALaRecherche('Chape sèche avant carrelage collé', 'Martin') === false;
    if (!trouve) detailRecherche = '`correspondALaRecherche` ne trouve pas « Martin » dans « maison Martin », ou le trouve ailleurs';
  } catch (e) {
    detailRecherche = `\`src/lib/devis.js\` ne s’importe pas sous node : ${e && e.message}`;
  }
  /* La recherche de la page est décidée par `vueDeLaPage` (`postes.js`)
     depuis les corrections « écran » du lot P (24/10/2026) : on la FAIT
     TOURNER, sur un poste qui nomme un client, plutôt que de chercher le
     texte d'un filtre dans l'écran. */
  let pageTrouve = false;
  try {
    const PM = await import('../src/lib/postes.js');
    const v = PM.vueDeLaPage({
      postes: [{ id: 'm', designation: 'Dépose de la maison Martin', unite: 'u' }, { id: 'a', designation: 'Pose de plinthes', unite: 'm' }],
      etat: 'ok', lus: true, recherche: 'MARTIN',
    });
    /* …ET LE NOM TEL QUE LA FICHE L'ÉCRIT (relecture « textes », TEXTES12) :
       « Mme Martin », recopié de la fiche, ne trouvait pas « maison MARTIN »
       — « Aucun poste ne contient « Mme Martin » » se lisait comme la preuve
       qu'il n'y avait rien à effacer. La civilité ne compte pas. */
    const civil = PM.vueDeLaPage({
      postes: [{ id: 'm', designation: 'Reprise fissures maison MARTIN', unite: 'u' }, { id: 'a', designation: 'Pose de plinthes', unite: 'm' }],
      etat: 'ok', lus: true, recherche: 'Mme Martin',
    });
    pageTrouve = v.visibles.length === 1 && v.visibles[0].id === 'm' && civil.visibles.length === 1 && civil.visibles[0].id === 'm';
  } catch (e) {
    pageTrouve = false;
  }
  verifier('« cherchez son nom dans « Ma base de postes » » : la recherche de la page trouve vraiment un nom dans une phrase',
    trouve && pageTrouve && /<BarreRecherche\b/.test(ecranPostes)
    && /vueDeLaPage\(\{ postes, etat, lus, recherche, incomplete, total \}\)/.test(ecranPostes) && /data=\{vue\.visibles\}/.test(ecranPostes),
    detailRecherche || 'la page « Ma base de postes » doit porter sa barre de recherche et montrer les phrases que rend '
      + '`vueDeLaPage` (qui cherche par la clé : « MARTIN » trouve « Martin ») : sinon le chemin d’effacement promis n’existe pas');

  /* NULLE PART « AUCUNE DONNÉE DE CLIENT » : vrai des COLONNES, faux des
     phrases (CD10). La forme, pas la chaîne. */
  const aucuneDonnee = /aucune\s+(?:donnée|information)s?\s+(?:de|du|d’un|sur\s+(?:un|le|vos|les))\s+clients?/i;
  verifier('aucun texte ne dit « aucune donnée de client »',
    !aucuneDonnee.test(tout),
    `${(tout.match(/[^.]{0,60}aucune\s+(?:donnée|information)[^.]{0,40}/gi) || []).join(' | ')} — la base de postes n’a `
    + 'aucune COLONNE de client, mais une phrase peut en nommer un, et l’écran le signale');
}

/* ------------------------------------------------------------------ */
/*  LOT S-a (25/10/2026) — CLOUDINARY ET LE BADGE SUSPENDU             */
/* ------------------------------------------------------------------ */
console.log('\nLot S-a — ce qui reste en ligne, et le badge suspendu');
{
  const bloc = (liste, titre) => (liste.find((b) => b.titre === titre) || {}).texte || '';
  const sansCommentaires = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, '');
  const ecranSans = sansCommentaires(readFileSync('src/screens/ConfidentialiteScreen.js', 'utf8'));
  const publicationsSans = sansCommentaires(readFileSync('src/screens/MesPublicationsScreen.js', 'utf8'));
  const fonctionCompte = sansCommentaires(readFileSync('supabase/functions/compte/index.ts', 'utf8'));
  const schema = readFileSync('supabase/schema.sql', 'utf8');
  const rappelSans = sansCommentaires(readFileSync('src/components/RappelVerification.js', 'utf8'));
  const sourceLegalComplet = readFileSync('src/data/legal.js', 'utf8');

  /* LA GARDE TIENT AU DRAPEAU HUMAIN, PAS AU TEXTE DE LA FONCTION (relecture
     « textes », T10) : elle se levait dès que le mot « cloudinary » paraissait
     dans `compte/index.ts` — une ligne de journal suffisait. Elle ne se lève
     plus que si EFFACEMENT_CLOUDINARY est coché, ET que la fonction appelle
     vraiment l'API de suppression de Cloudinary : le drapeau seul se coche
     d'un doigt. */
  const appelSuppressionCloudinary = /api\.cloudinary\.com\/v1_1\/[^'"`\s]*\/resources\//.test(fonctionCompte)
    && /method\s*:\s*['"]DELETE['"]/.test(fonctionCompte);
  const effacementConstruit = EFFACEMENT_CLOUDINARY === true && appelSuppressionCloudinary;
  verifier('EFFACEMENT_CLOUDINARY n’est coché que si la fonction `compte` appelle la suppression de Cloudinary',
    EFFACEMENT_CLOUDINARY !== true || appelSuppressionCloudinary,
    'un drapeau coché sans appel de suppression ferait dire aux textes ce qui n’est pas fait');

  verifier('`CE_QUI_RESTE_EN_LIGNE` dit que les vidéos et les musiques restent chez Cloudinary',
    typeof CE_QUI_RESTE_EN_LIGNE === 'string' && /Cloudinary/.test(CE_QUI_RESTE_EN_LIGNE)
    && /restent en ligne/.test(CE_QUI_RESTE_EN_LIGNE) && /vidéos/.test(CE_QUI_RESTE_EN_LIGNE)
    && /musiques/.test(CE_QUI_RESTE_EN_LIGNE) && /pour la plupart/.test(CE_QUI_RESTE_EN_LIGNE),
    'la vérité est écrite UNE fois, et elle nomme ce qui reste — « pour la plupart » : '
    + 'sans Cloudinary configuré, une vidéo va chez Supabase (relecture « textes », T13)');
  verifier('…sans adresse publiée, elle dit qu’aucun moyen n’existe encore (parEcrit, jamais « Contact : »)',
    EDITEUR.email ? CE_QUI_RESTE_EN_LIGNE.includes(EDITEUR.email)
      : (/ne peut pas encore être demandé/.test(CE_QUI_RESTE_EN_LIGNE) && !/Contact\s*:/.test(CE_QUI_RESTE_EN_LIGNE)),
    'ligneContact() glisserait « Contact : … » au milieu d’une phrase et ferait croire qu’un chemin existe');
  verifier('…et elle est servie à « Fermer son compte » et à « Combien de temps »',
    bloc(CGU, 'Fermer son compte').includes(CE_QUI_RESTE_EN_LIGNE)
    && bloc(CONFIDENTIALITE, 'Combien de temps').includes(CE_QUI_RESTE_EN_LIGNE));

  /* L'ÉCRAN DE SUPPRESSION : la constante doit être DANS le texte affiché
     (`dangerTexte`), pas seulement importée — un JSX jamais monté satisfaisait
     l'ancienne vérification (relecture « textes », S2c). */
  const debutDanger = ecranSans.indexOf('<Text style={s.dangerTexte}>');
  const danger = debutDanger < 0 ? '' : ecranSans.slice(debutDanger, ecranSans.indexOf('</Text>', debutDanger));
  verifier('l’écran de suppression AFFICHE `CE_QUI_RESTE_EN_LIGNE` et `CE_QUI_EST_GARDE` dans son texte',
    /import\s*\{[^}]*\bCE_QUI_RESTE_EN_LIGNE\b[^}]*\}\s*from\s*'\.\.\/data\/legal'/.test(ecranSans)
    && /import\s*\{[^}]*\bCE_QUI_EST_GARDE\b[^}]*\}\s*from\s*'\.\.\/data\/legal'/.test(ecranSans)
    && /\{CE_QUI_RESTE_EN_LIGNE\}/.test(danger) && /\{CE_QUI_EST_GARDE\}/.test(danger),
    'ConfidentialiteScreen.js doit afficher les deux constantes dans le bloc `dangerTexte`');
  verifier('…et il ne dit plus « Rien n’est récupérable » (les vidéos le sont, à leur adresse)',
    !/récupérable/.test(danger.replace(/\s+/g, ' ')));
  verifier('`CE_QUI_EST_GARDE` renvoie à « Combien de temps », qui énumère ces exceptions',
    typeof CE_QUI_EST_GARDE === 'string' && /Combien de temps/.test(CE_QUI_EST_GARDE)
    && /signalements/.test(CE_QUI_EST_GARDE) && /carnet/.test(CE_QUI_EST_GARDE)
    && /les signalements sont conservés sans le nom[^;]*aucune durée maximale ne peut encore être promise/
      .test(bloc(CONFIDENTIALITE, 'Combien de temps').replace(/\s+/g, ' ')));
  /* « conservés un an » était FAUX (lot S-d, 30/10) : aucune purge des
     signalements n'existe. Plus aucun texte ne promet une durée qu'aucun
     mécanisme ne tient. */
  verifier('aucun texte ne promet de garder les signalements « un an » : aucune purge ne le tient',
    ![...CGU, ...CONFIDENTIALITE, ...MENTIONS].some((b) => /signalement[^.]{0,200}\bun an\b/i.test(b.texte))
    && !/\bun an\b/.test(CE_QUI_EST_GARDE),
    'le jour où l’effacement automatique existera, ce contrôle changera AVEC lui');

  /* SUPPRIMER UNE PUBLICATION (T4) : « définitivement » taisait les fichiers
     et le portfolio. */
  const debutConfirm = publicationsSans.indexOf('<Text style={s.confirmationTexte}>', publicationsSans.indexOf('enSuppression ?'));
  const confirm = debutConfirm < 0 ? '' : publicationsSans.slice(debutConfirm, publicationsSans.indexOf('</Text>', debutConfirm));
  verifier('supprimer une publication dit ce qui reste (fichiers, portfolio) — la constante de legal.js',
    /\{CE_QUE_LA_SUPPRESSION_GARDE\}/.test(confirm) && !/définitivement/.test(confirm)
    && /portfolio/.test(CE_QUE_LA_SUPPRESSION_GARDE) && /restent en ligne/.test(CE_QUE_LA_SUPPRESSION_GARDE));

  /* « effacé(e)s », « effacement … immédiat », « s'exercent … dans
     l'application » : chaque PHRASE qui promet un effacement doit dire
     l'exception dans la phrase même — renvoyer à « Combien de temps » ou
     nommer Cloudinary —, ou son texte doit porter la constante (T1). */
  const promet = [
    /(?:données|fichiers)[^.]{0,80}effacé(?:e?s)?(?![\p{L}_])/iu,
    /effacement[^.]{0,120}immédiat/iu,
    /d’effacement[^.]{0,80}s’exercent[^.]{0,80}dans l’application/iu,
    /effacé(?:e?s)?[^.]{0,40}immédiatement/iu,
  ];
  const tousLesTextes = [
    ...[...CGU, ...CONFIDENTIALITE].map((b) => [b.titre, b.texte]),
    ...MENTIONS.map((b) => [b.titre, b.texte]),
  ];
  /* PHRASE PAR PHRASE, même dans un texte qui porte la constante : sinon
     « Toutes vos données, partout, sont effacées » glissé dans « Fermer son
     compte » passait, puisque la constante y est (relecture « textes »,
     S12). Une phrase qui promet dit son exception — « sauf ce… », le
     renvoi à « Combien de temps », ou Cloudinary. */
  const effaceSans = [];
  for (const [titre, texte] of tousLesTextes) {
    for (const phrase of texte.split(/(?<=[.!?])\s+/)) {
      if (promet.some((m) => m.test(phrase)) && !/Combien de temps|Cloudinary|\bsauf ce/.test(phrase)) {
        effaceSans.push(`${titre} : « ${phrase.slice(0, 90)}… »`);
      }
    }
  }
  verifier('aucune phrase ne promet un effacement sans dire ce qui reste chez Cloudinary',
    effacementConstruit || effaceSans.length === 0,
    effaceSans.join(' | '));
  const dangerPlat = danger.replace(/\s+/g, ' ');
  verifier('…et l’écran de suppression non plus : ni « vos fichiers sont effacés », ni « tout », ni « partout »',
    effacementConstruit || (!/(?:tous|toutes|tout)\s+(?:vos|ce|est)[^.]{0,60}effacé/i.test(dangerPlat)
      && !/partout/i.test(dangerPlat) && !/(?:vos|les|tous les)\s+fichiers\s+sont\s+effacés/i.test(dangerPlat)),
    '« vos fichiers sont effacés » était faux : les vidéos restent chez Cloudinary');

  /* AUCUN DÉLAI PROMIS dans les phrases de ce lot (T11) : « sous 48 heures »
     visait une adresse qui n'existe pas. */
  const phrasesDuLot = {
    CE_QUI_RESTE_EN_LIGNE, CE_QUI_EST_GARDE, CE_QUE_LA_SUPPRESSION_GARDE,
    AVERTISSEMENT_SUSPENSION, RAPPEL_SUSPENSION, METIERS_FIGES_SUSPENSION,
  };
  const delai = /\bsous\s+(?:\d+|vingt|quarante|trente|quinze|huit|deux|trois)[^.]{0,20}(?:heures?|jours?|semaines?|mois|h)(?![\p{L}_])/iu;
  const avecDelai = Object.entries(phrasesDuLot).filter(([, t]) => delai.test(t)).map(([n]) => n);
  verifier('aucune phrase du lot ne promet un délai (« sous N heures / jours »)',
    avecDelai.length === 0, avecDelai.join(', '));

  /* LE BADGE SUSPENDU : on dit ce qui se passe sans promettre l'issue (T2).
     L'administration le REND ou le REFUSE ; un examen partiel le laisse
     suspendu. */
  const notifSuspension = (schema.match(/'verification_suspendue',\s*case[\s\S]*?end\);/) || [''])[0];
  const phrasesBadge = {
    AVERTISSEMENT_SUSPENSION, RAPPEL_SUSPENSION, METIERS_FIGES_SUSPENSION,
    'notification de la base': notifSuspension,
    'CGU « Le badge vérifié »': bloc(CGU, 'Le badge vérifié'),
    'décision automatique': bloc(CONFIDENTIALITE, 'Une décision automatique, et comment la faire revoir'),
    RappelVerification: rappelSans,
  };
  const promesse = /reviendra|revient automatiquement|vous sera rendu|retiré définitivement|badge est retiré|pendant l.examen/iu;
  const promettent = Object.entries(phrasesBadge).filter(([, t]) => promesse.test(t)).map(([n]) => n);
  verifier('les phrases du badge suspendu ne promettent ni son retour ni son retrait définitif',
    notifSuspension.length > 0 && promettent.length === 0, promettent.join(', '));
  const sansIssue = ['AVERTISSEMENT_SUSPENSION', 'RAPPEL_SUSPENSION', 'notification de la base',
    'CGU « Le badge vérifié »', 'décision automatique']
    .filter((n) => !/le rend(?:e)? ou le refuse/.test(phrasesBadge[n].replace(/''/g, '’')));
  verifier('…et elles disent les deux issues : l’administration le rend ou le refuse',
    sansIssue.length === 0, sansIssue.join(', '));

  /* LA SUPPRESSION DE COMPTE DIT CE QUI S'EST PASSÉ (T8, T14) : « Vos
     données ont bien été supprimées » quand le ménage des fichiers n'avait
     pas tourné, et « écrivez-nous sous 48 heures » vers une adresse qui
     n'existe pas ; et la réponse de la fonction `compte`, qui dit ce qui a
     résisté, était jetée. */
  const apiSans = sansCommentaires(readFileSync('src/lib/api.js', 'utf8'));
  const iSupp = apiSans.indexOf('export const supprimerMonCompte');
  const supp = iSupp < 0 ? '' : apiSans.slice(iSupp, apiSans.indexOf('\n  };', iSupp));
  verifier('la suppression de compte ne promet rien qu’elle ne sait pas (ni « bien été supprimées », ni délai, ni « écrivez-nous »)',
    supp.length > 0 && !/bien été supprimées/.test(supp) && !/\bsous\s+\d+\s*heures/.test(supp) && !/[ÉE]crivez-nous/.test(supp));
  verifier('…et elle LIT la réponse de la fonction `compte` (ce qui a résisté)',
    /const \{ data, error \} = await supabase\.functions\.invoke\('compte'/.test(supp)
    && /reponse\.fichiers/.test(supp) && /fichiersRestes/.test(supp)
    && /resultat\.fichiersRestes/.test(sansCommentaires(readFileSync('src/OpusApp.js', 'utf8'))));

  /* L'HISTORIQUE DE VERSION redit la limite (T12) : ré-acceptation et
     préavis de quinze jours. */
  const iVersion = sourceLegalComplet.indexOf(`export const VERSION = '${VERSION}';`);
  const histoire = iVersion < 0 ? '' : sourceLegalComplet.slice(iVersion, sourceLegalComplet.indexOf('*/', iVersion));
  verifier('le bloc d’historique de la VERSION en cours redit « LA MÊME LIMITE » (ré-acceptation, préavis de 15 jours)',
    /LA MÊME LIMITE/.test(histoire) && /2019\/1150/.test(histoire) && !/avant ce jour : \*\//.test(sourceLegalComplet));

  const tousTextes = [...MENTIONS, ...CGU, ...CONFIDENTIALITE].map((b) => b.texte).join(' ');
  verifier('Cloudinary HÉBERGE : jamais « transit », « y passent » ni « de passage » à côté de Cloudinary',
    !/Cloudinary[^.]{0,160}(?:transit|y passent|passent par|de passage)|(?:transit|de passage)[^.]{0,160}Cloudinary/i.test(tousTextes));
  verifier('« Où vos données sont hébergées » nomme Cloudinary pour les vidéos',
    /Cloudinary/.test(bloc(CONFIDENTIALITE, 'Où vos données sont hébergées')));
  verifier('« Hébergement » (mentions légales) nomme le second hébergeur, Cloudinary (LCEN art. 6-III)',
    /* le NOM, sur sa ligne — « [à compléter : … console Cloudinary] » contient
       aussi le mot, et suffisait à faire passer une mention sans hébergeur. */
    !!EDITEUR.hebergeurVideos && EDITEUR.hebergeurVideos.nom === 'Cloudinary'
    && /(?:^|\n)Les vidéos et les musiques publiées : Cloudinary\n/.test(bloc(MENTIONS, 'Hébergement')),
    'la politique dit que Cloudinary héberge les vidéos : les mentions doivent le nommer');
  const sourceLegal = readFileSync('src/data/legal.js', 'utf8');
  verifier('…et quitter `essai` exige son adresse et son pays (EXIGENCES des trois autres statuts)',
    (sourceLegal.match(/\['hebergeurVideos\.adresse'/g) || []).length === 3
    && (sourceLegal.match(/\['hebergeurVideos\.pays'/g) || []).length === 3);

  /* PROPRIÉTÉ INTELLECTUELLE (T6) : l'autorisation garde sa DURÉE — une
     autorisation délimite sa durée (CPI L.131-3) —, et la conservation des
     fichiers est dite à part, avec un renvoi. */
  const pi = bloc(MENTIONS, 'Propriété intellectuelle');
  verifier('« Propriété intellectuelle » garde la durée de l’autorisation et renvoie à « Combien de temps »',
    /le temps qu.ils y sont publiés/.test(pi) && /Combien de temps/.test(pi) && /portfolio/.test(pi));

  /* « répertoire Sirene », jamais « registre » — la règle n'était tenue que
     pour les messages SIRET (T11, S16). « registre du commerce » reste juste. */
  const registre = /(?<![\p{L}_])registres?(?![\p{L}_])(?!\s+(?:du commerce|national des entreprises|des métiers))/iu;
  verifier('les textes légaux ne disent jamais « registre » pour le répertoire Sirene',
    !registre.test(tousTextes));

  verifier('les CGU disent que remplacer une pièce suspend le badge, y compris une attestation renouvelée',
    /suspend le badge/.test(bloc(CGU, 'Le badge vérifié')) && /renouvelée/.test(bloc(CGU, 'Le badge vérifié')));
  verifier('…et la politique la range parmi les décisions automatiques, avec son effet et sans délai promis',
    (() => {
      const t = bloc(CONFIDENTIALITE, 'Une décision automatique, et comment la faire revoir');
      return /suspendu automatiquement/.test(t) && /professionnels vérifiés/.test(t) && /Aucun délai d’examen n’est promis/.test(t);
    })());

  if (STATUT !== 'essai') {
    verifier('ouvrir au public suppose l’effacement chez Cloudinary construit (EFFACEMENT_CLOUDINARY)',
      effacementConstruit,
      'on n’ouvre pas une application qui ne sait pas effacer ce qu’elle publie');
    verifier('…et le pays et l’adresse de Cloudinary relevés',
      !!PAYS_CLOUDINARY && !!EDITEUR.hebergeurVideos.adresse && !tousTextes.includes('[à compléter'));
  }
}

/* LA POSITION DU TÉLÉPHONE — une promesse écrite, et le paquet qui la
   démentirait (26/10/2026). La politique de confidentialité dit : « Votre
   position n'est jamais relevée par votre téléphone. » C'est VRAI tant
   qu'Opus n'embarque aucun module de localisation. Le jour où quelqu'un
   ajoute `expo-location` — l'idée des urgences par la position est notée
   dans A-FAIRE —, rien ne rougissait : la phrase serait devenue fausse en
   silence, dans un texte qui engage. Les deux ne peuvent plus coexister :
   ajouter le paquet oblige à réécrire la phrase dans le même lot (avec le
   consentement propre à Opus et l'analyse d'impact que la recherche du
   26/10 juge très probablement obligatoire). */
console.log('\nLot S-b — le blocage, les avis, le partenariat refusé : le texte et la base disent la même chose');
{
  /* Trois promesses du lot S-b (26/10/2026), chacune tenue par un objet de
     la base. Le texte est comparé à l'OBJET, dans les deux sens : si la
     base change, le texte doit changer avec elle — et l'inverse. */
  const sqlS = readFileSync('supabase/schema.sql', 'utf8').replace(/--[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
  const bloc = (titre) => ([...MENTIONS, ...CGU, ...CONFIDENTIALITE].find((b) => b.titre === titre) || {}).texte || '';
  const bloquer = bloc('Bloquer quelqu’un');
  /* LA VERSION SUIT LE TEXTE (seconde relecture du 27/10) : le lot S-b
     change les CGU (le blocage, les avis, la durée d'un refus de
     partenariat), et ses corrections du 27/10 les changent encore. Ramener
     VERSION au 25/10 passait au vert. */
  verifier('VERSION est au moins celle du lot S-b relu une troisième fois (28/10/2026)',
    VERSION >= '2026-10-28',
    `VERSION = ${VERSION}. Le blocage (ce qui revient, ce qui disparaît, l'exception de l'administration), les avis et le partenariat refusé : un changement de fond, sous une version nouvelle.`);
  /* LE PARAGRAPHE ENTIER (troisième relecture du 27/10) : les motifs
     ci-dessous cherchent des TOURNURES — « vos conversations reviennent dès
     que vous retirez le vôtre », phrase fausse sous un blocage mutuel,
     passait au vert parce qu'elle n'était pas écrite comme les deux
     interdites. Ce texte engage : il se compare mot pour mot à celui qui a
     été relu contre la base, et le changer se DÉCIDE ici, dans le même lot. */
  /* 2c-3b-4b (plan v2 de la reprise, §E.2) : changé EN LE DÉCIDANT — un
     devis déjà commencé « ne peut pas être validé tant qu’il reste rattaché
     à une demande ou à une urgence de cette personne » (OP031 de
     `valider_devis`, section 55.7 ; « tant qu’il reste rattaché » : détacher
     la demande lève le refus, SEC-4), et « un devis déjà validé reste tel
     quel » (OP003). Rien d'autre.
     2c-4b (cahier 2c-4 v3 §8.2, T14, commit 7) : changé EN LE DÉCIDANT —
     après « … et l’artisan qu’il concerne le lit toujours. », la phrase
     APPROUVÉE MOT POUR MOT par le propriétaire le 22/12/2026 : « Envoyer un
     devis déjà validé passe par les applications de votre téléphone, hors
     d’Opus : le blocage ne l’arrête pas. » Rien d'autre. */
  const BLOQUER_RELU = "Bloquer une personne masque ses publications et ses commentaires des deux côtés, et arrête tout ce qui est nouveau entre vous, dans un sens comme dans l’autre : plus de message, de commentaire, de « j’aime », d’abonnement ni d’avis ; plus de demande de devis, de rappel ou d’urgence, ni de réponse à une demande ou à une annonce ; plus de demande de partenariat, et un artisan ne peut plus accepter une demande, ni y rattacher un nouveau devis. Rien n’est effacé : vos conversations avec cette personne — vos messages et les pièces jointes compris — sont masquées des deux côtés tant que dure le blocage, et reviennent quand plus aucun blocage ne vous sépare. Ce qui engage l’un de vous reste en place : une demande déjà reçue peut encore être refusée ou marquée terminée, un devis déjà commencé reste modifiable — mais ne peut pas être validé tant qu’il reste rattaché à une demande ou à une urgence de cette personne —, un devis déjà validé reste tel quel, un avis déjà écrit reste — et l’artisan qu’il concerne le lit toujours. Envoyer un devis déjà validé passe par les applications de votre téléphone, hors d’Opus : le blocage ne l’arrête pas. Vous ne recevez plus aucune notification de la personne que vous avez bloquée — sauf, si vous administrez Opus, une demande d’ouverture de compte professionnel, qui doit pouvoir être examinée ; elle, en revanche, est encore prévenue si vous refusez sa demande, pour qu’elle ne l’attende pas en vain. Aucune notification ne lui annonce le blocage, mais elle peut s’en apercevoir : vos publications et vos commentaires ne lui apparaissent plus. Le blocage se retire quand vous le souhaitez, depuis Profil → Confidentialité et sécurité.";
  verifier('« Bloquer quelqu’un » a EXACTEMENT le texte relu contre la base (28/10/2026 ; la validation, 2c-3b-4b)',
    bloquer === BLOQUER_RELU, bloquer);
  /* …et son exception SUIT LA BASE : les notifications que
     `tait_les_notifications_bloquees` ne tait jamais sont celles que le
     texte nomme. Un type ajouté à cette liste oblige à réécrire la phrase. */
  {
    const tait = (sqlS.split('create or replace function public.tait_les_notifications_bloquees(')[1] || '').split('$$;')[0];
    const jamaisTus = ((tait.match(/new\.type in \(([^)]*)\)/) || [])[1] || '').match(/'[^']+'/g) || [];
    verifier('…et l’exception du texte (une demande d’ouverture de compte professionnel) est EXACTEMENT la liste des notifications que la base ne tait jamais',
      JSON.stringify(jamaisTus) === JSON.stringify(["'demande_pro_nouvelle'"])
        && /sauf, si vous administrez Opus, une demande d’ouverture de compte professionnel/.test(bloquer),
      jamaisTus.join(', '));
  }
  /* Réponse D2 du propriétaire (25/10) : « Rien ne disparaît, plus rien de
     neuf ». Le texte en dit les deux moitiés, et les deux sens. */
  verifier('« Bloquer quelqu’un » dit les deux moitiés : plus rien de nouveau, dans les deux sens — et rien n’est effacé',
    /arrête tout ce qui est nouveau entre vous, dans un sens comme dans l’autre/.test(bloquer)
      && /Rien n’est effacé/.test(bloquer) && !/ne disparaît pas/.test(bloquer));
  /* LES CONVERSATIONS SONT MASQUÉES DES DEUX CÔTÉS — leurs propres messages
     compris (relecture du 26/10) : « ce qui existait avant ne disparaît
     pas » se lisait « reste visible », et c'était faux pour la messagerie.
     Le texte suit la politique de lecture, dans les deux sens : le jour où
     « mes conversations » cesse de masquer, la phrase doit partir. */
  /* TOUTES LES POLITIQUES DE LECTURE, et pas la seule « mes conversations »
     (seconde relecture du 27/10) : des politiques s'ADDITIONNENT en OU, et
     une seconde lecture, sous n'importe quel nom, rendait la conversation
     visible sous blocage — au vert. Chaque politique qui laisse LIRE (`for
     select` ou `for all`), prise dans sa DERNIÈRE définition, doit masquer :
     sur `conversations` les deux côtés, sur `messages` l'expéditeur ET la
     conversation (qu'elle relit, donc masquée elle aussi), et sur
     `storage.objects` toute lecture qui peut atteindre l'espace
     `pieces-jointes`. */
  const derniereDe = (table, schema = 'public') => {
    const parNom = new Map();
    for (const m of sqlS.matchAll(new RegExp(`create policy "([^"]+)"\\s+on\\s+${schema}\\.${table}\\b([\\s\\S]*?);`, 'g'))) {
      parNom.set(m[1], m[2].replace(/\s+/g, ' '));
    }
    return [...parNom.entries()];
  };
  const lit = (corps) => /\bfor (select|all)\b/.test(corps) || !/\bfor (insert|update|delete)\b/.test(corps);
  const lecturesConv = derniereDe('conversations').filter(([, c]) => lit(c));
  const lecturesMsg = derniereDe('messages').filter(([, c]) => lit(c));
  const lecturesPj = derniereDe('objects', 'storage').filter(([, c]) => lit(c))
    .filter(([, c]) => !/bucket_id (=|in) /.test(c) || /'pieces-jointes'/.test(c));
  const masqueConv = lecturesConv.length >= 1 && lecturesConv.every(([, c]) => /not public\.est_masque\(professional_id\)/.test(c)
    && /not public\.est_masque\(client_id\)/.test(c));
  const masqueMsg = lecturesMsg.length >= 1 && lecturesMsg.every(([, c]) => /not public\.est_masque\(sender_id\)/.test(c)
    && /exists \( ?select 1 from public\.conversations c where c\.id = messages\.conversation_id/.test(c));
  const masquePj = lecturesPj.length >= 1 && lecturesPj.every(([, c]) => /not public\.est_masque\(c\.client_id\)/.test(c)
    && /not public\.est_masque\(c\.professional_id\)/.test(c));
  const masque = masqueConv && masqueMsg && masquePj;
  const phraseConv = 'vos conversations avec cette personne — vos messages et les pièces jointes compris — sont masquées des deux côtés tant que dure le blocage, et reviennent quand plus aucun blocage ne vous sépare';
  const ecranConf = readFileSync('src/screens/ConfidentialiteScreen.js', 'utf8').replace(/\s+/g, ' ');
  const ecranSig = readFileSync('src/components/Signaler.js', 'utf8').replace(/\s+/g, ' ');
  verifier(`…« vos conversations … sont masquées des deux côtés » tant que TOUTES les lectures des conversations (${lecturesConv.length}), des messages (${lecturesMsg.length}) et des pièces jointes (${lecturesPj.length}) appliquent le blocage — et les deux écrans le disent`,
    masque === bloquer.includes(phraseConv)
      && masque === ecranConf.includes('vos conversations avec eux sont masquées des deux côtés tant que dure le blocage, et reviennent quand plus aucun blocage ne vous sépare')
      && masque === ecranSig.includes('Vos conversations avec elle sont masquées des deux côtés, sans rien effacer : elles reviennent quand plus aucun blocage ne vous sépare'),
    masque ? 'un texte ne le dit plus' : `la base ne masque plus (conversations ${masqueConv}, messages ${masqueMsg}, pièces jointes ${masquePj}) : les textes doivent changer`);
  /* « QUAND PLUS AUCUN BLOCAGE NE VOUS SÉPARE », jamais « si vous le
     retirez » : `est_masque()` regarde les deux sens, et retirer le sien ne
     rend rien quand l'autre vous a bloqué aussi (seconde relecture du 27/10,
     essai 51 b, F10). */
  const promesseRetrait = [bloquer, ecranConf, ecranSig]
    .some((t) => /reviennent si vous (le |ce blocage )?retirez|reviennent si vous retirez ce blocage/.test(t));
  verifier('…et aucun texte ne promet que les conversations « reviennent si vous le retirez » : il faut que PLUS AUCUN blocage ne sépare les deux personnes',
    !promesseRetrait);
  /* « Une demande déjà reçue peut encore être refusée ou marquée terminée »
     — et JAMAIS acceptée : la base répond OP020 (relecture du 26/10). */
  const reste = (bloquer.match(/une demande déjà reçue[^;]*?terminée/) || [''])[0];
  verifier('…« une demande déjà reçue peut encore être refusée ou marquée terminée », et le mot « accept » n’y est pas',
    reste === 'une demande déjà reçue peut encore être refusée ou marquée terminée' && !/accept/i.test(reste), reste);
  /* ÊTRE BLOQUÉ SE SAIT (relecture du 26/10) : les phrases de refus ne le
     nomment jamais, mais c'est une politesse — vos contenus disparaissent
     pour lui. Le dire évite de promettre un secret. */
  verifier('…et le texte ne promet pas le secret : « elle peut s’en apercevoir »',
    /Aucune notification ne lui annonce le blocage, mais elle peut s’en apercevoir/.test(bloquer));
  /* …ET IL NE DIT PAS PLUS QUE LA BASE (seconde relecture du 27/10) : la
     fiche, la disponibilité aux urgences, un avis ou une demande déjà reçus
     restent lisibles. Ce qui disparaît, ce sont les publications et les
     commentaires — les deux lectures qui appellent `est_masque()`. */
  const lectPosts = (sqlS.match(/create policy "lecture posts" on public\.posts([\s\S]*?);/g) || []).pop() || '';
  const lectComments = (sqlS.match(/create policy "lecture comments" on public\.comments([\s\S]*?);/g) || []).pop() || '';
  const masquePub = /est_masque\(author_id\)/.test(lectPosts) && /est_masque\(author_id\)/.test(lectComments);
  verifier('…« vos publications et vos commentaires ne lui apparaissent plus » — pas « vos contenus » —, tant que les deux lectures masquent l’auteur',
    masquePub && /mais elle peut s’en apercevoir : vos publications et vos commentaires ne lui apparaissent plus/.test(bloquer)
      && !/vos contenus ne lui apparaissent plus/.test(bloquer)
      && /^Bloquer une personne masque ses publications et ses commentaires des deux côtés/.test(bloquer),
    masquePub ? 'le texte ne le dit plus' : 'les lectures ne masquent plus l’auteur');
  /* Q1 du propriétaire : « Oui, le refus passe ». La base ne tait QUE les
     notifications reçues par celui qui a bloqué (`bloqueur_id = user_id`) :
     celle d'un refus, envoyée à la personne bloquée, part encore. */
  const tait = (sqlS.split('create or replace function public.tait_les_notifications_bloquees()')[1] || '').split('$$;')[0];
  /* L'autre sens n'existe que pour un COMMENTAIRE (une notification qui
     désigne un commentaire que la lecture cache) : un refus de demande ne
     porte pas de commentaire, il part toujours. */
  const autreSens = tait.match(/b\.bloqueur_id = new\.acteur_id/g) || [];
  const unSens = /if exists \(select 1 from public\.blocages b\s+where b\.bloqueur_id = new\.user_id and b\.bloque_id = new\.acteur_id\) then\s+return null;\s+end if;/.test(tait)
    && autreSens.length === 1
    && /if new\.comment_id is not null\s+and exists \(select 1 from public\.blocages b\s+where b\.bloqueur_id = new\.acteur_id and b\.bloque_id = new\.user_id\) then/.test(tait);
  verifier('…« elle est encore prévenue si vous refusez sa demande » : la base ne tait que les notifications REÇUES par qui a bloqué',
    unSens && /elle, en revanche, est encore prévenue si vous refusez sa demande/.test(bloquer)
      && /Vous ne recevez plus aucune notification de la personne que vous avez bloquée/.test(bloquer),
    unSens ? 'le texte ne le dit plus' : 'la base tait désormais les deux sens : le texte promet une notification qui ne part plus');
  verifier('…et aucune notification n’annonce le blocage (aucun déclencheur sur `blocages` n’écrit dans `notifications`)',
    /Aucune notification ne lui annonce le blocage/.test(bloquer)
      && !/create (or replace )?trigger \w+\s+(after|before) insert[^;]*on public\.blocages/.test(sqlS));
  /* « l'artisan qu'il concerne le lit toujours » : c'est la clause
     `or professional_id = auth.uid()` de « lecture reviews ». */
  const lectureAvis = (sqlS.match(/create policy "lecture reviews" on public\.reviews([\s\S]*?);/) || [])[1] || '';
  const litToujours = /not public\.est_masque\(author_id\) or professional_id = auth\.uid\(\)/.test(lectureAvis);
  verifier('« l’artisan qu’il concerne le lit toujours » : « lecture reviews » garde `or professional_id = auth.uid()`',
    litToujours && /l’artisan qu’il concerne le lit toujours/.test(bloquer)
      && /l’artisan qu’il concerne le lit toujours, même s’il a bloqué son auteur ou a été bloqué par lui/.test(bloc('Les avis')),
    litToujours ? 'le texte ne le dit plus' : 'la base ne le permet plus : le texte promet une lecture qui n’existe plus');

  /* « Il n'existe pas encore de bouton pour signaler un avis » : vrai tant
     que `signalements_cible_type_check` n'accepte pas l'avis. Le jour où
     il l'accepte, la phrase devient fausse — et elle doit partir. */
  const cibles = (sqlS.match(/add constraint signalements_cible_type_check\s+check \(cible_type in \(([^)]*)\)\)/) || [])[1] || '';
  const avisSignalable = /'(avis|review|reviews)'/.test(cibles);
  const ditPasDeBouton = /Il n’existe pas encore de bouton pour signaler un avis/.test(bloc('Les avis'));
  verifier('« Les avis » : « pas encore de bouton pour signaler un avis » tant que la base ne l’accepte pas — et plus après',
    cibles.length > 0 && ditPasDeBouton === !avisSignalable,
    avisSignalable ? 'la base accepte le signalement d’un avis : retirer la phrase' : 'la phrase manque');
  /* LA RÈGLE ELLE-MÊME, et non l'existence de la fonction (relecture du
     26/10) : compter une demande seulement ENVOYÉE, ou cesser de compter
     les urgences, laissait le texte faux au vert — et aucun essai ne la
     jouait. Une seule définition ; les trois sortes de demande, ACCEPTÉES
     ou terminées ; et la mention se garde à l'anonymisation. */
  const morceauxCv = sqlS.split('create or replace function public.calcule_client_verifie()');
  const cv = (morceauxCv[1] || '').split('$$;')[0].replace(/\s+/g, ' ');
  verifier('…et « client vérifié » : une demande de devis, de rappel ou d’urgence ACCEPTÉE (ou terminée) — rien d’autre',
    morceauxCv.length === 2
      && /Opus ne vérifie ni que les travaux ont eu lieu, ni ce que l’avis raconte, ni les notes données/.test(bloc('Les avis'))
      && /une demande de devis, de rappel ou d’urgence acceptée par l’artisan qu’il note/.test(bloc('Les avis'))
      && /from public\.quote_requests q where q\.client_id = new\.author_id and q\.professional_id = new\.professional_id and q\.statut in \('accepte', 'termine'\)/.test(cv)
      && /from public\.callback_requests c where c\.client_id = new\.author_id and c\.professional_id = new\.professional_id and c\.statut in \('accepte', 'termine'\)/.test(cv)
      && /from public\.sos_requests s where s\.client_id = new\.author_id and s\.professional_id = new\.professional_id and s\.statut in \('acceptee', 'termine'\)/.test(cv)
      && (cv.match(/exists \(/g) || []).length === 3,
    `${morceauxCv.length - 1} définition(s)`);
  /* « ÉCRIT », PLUS « ÉCRIT OU MODIFIÉ » (lot S-c, 30/10/2026) : un avis ne
     se modifie plus — l'UPDATE est retiré par un droit de table. Le texte et
     le droit vont ensemble : « ou modifié » revenu, ou le droit rendu, et
     l'un des deux ment. Seule l'anonymisation (un UPDATE de la base, quand
     l'auteur part) écrit encore sur un avis, et elle GARDE la mention. */
  const lesAvis = bloc('Les avis');
  verifier('…« au moment où il l’a écrit » (plus « ou modifié ») : un avis ne se modifie plus, et l’anonymisation GARDE la mention',
    /au moment où il l’a écrit, une demande de devis/.test(lesAvis)
      && !/écrit ou modifié/.test(lesAvis)
      && /^revoke update on public\.reviews from anon, authenticated;$/m.test(sqlS)
      && !/^grant[^;]*\bupdate\b[^;]*on public\.reviews\b/m.test(sqlS)
      && /if tg_op = 'UPDATE' and new\.author_id is null then new\.client_verifie := old\.client_verifie; return new; end if;/.test(cv));
  verifier('…et le texte dit qu’un avis se RETIRE depuis la fiche, puis qu’on peut en écrire un autre (décision du 29/10)',
    /Un avis ne se modifie pas une fois publié ; son auteur peut le retirer, depuis la fiche de l’artisan, puis en écrire un autre\./.test(lesAvis));

  /* « Une demande de partenariat refusée reste enregistrée… celui-ci peut
     l'effacer » : c'est « je romps un partenariat ». */
  const romps = (sqlS.match(/create policy "je romps un partenariat" on public\.professional_partners([\s\S]*?);/) || [])[1] || '';
  const refusGarde = /\(auth\.uid\(\) = professional_id and statut <> 'refuse'\)\s*or auth\.uid\(\) = partner_id/.test(romps);
  const combien = bloc('Combien de temps');
  verifier('« Combien de temps » : le partenariat refusé reste, et seul celui qui a refusé peut l’effacer — comme la base',
    refusGarde && /Une demande de partenariat refusée reste enregistrée tant que les deux comptes existent/.test(combien)
      && /celui-ci peut l’effacer/.test(combien),
    refusGarde ? 'le texte ne le dit plus' : 'la règle de la base a changé');

  /* Les écrans disaient « vous ne verrez plus RIEN de ce compte » : faux
     depuis S-b (un avis reste lisible par l'artisan qu'il concerne, une
     demande déjà reçue reste). */
  const ecrans = ['src/components/Signaler.js', 'src/screens/ConfidentialiteScreen.js']
    .map((f) => [f, readFileSync(f, 'utf8')]);
  /* Par le SENS, pas par les tournures d'avant (relecture du 26/10) :
     « vous ne verrez plus rien de cette personne » passait. Seul « plus
     rien de NOUVEAU » est vrai. */
  const menteurs = ecrans.filter(([, c]) => /plus rien d(e ce compte|u vôtre)|ne (voyez|verrez|verra|voient|verront) plus rien(?! de nouveau)|plus rien de (vous|ces comptes|cette personne)/.test(c.replace(/\s+/g, ' '))).map(([f]) => f);
  verifier('aucun écran ne dit plus « vous ne verrez plus RIEN de ce compte » — sous aucune tournure', menteurs.length === 0, menteurs.join(', '));
  /* LE BLOC ENTIER, et pas une liste de tournures interdites (seconde
     relecture du 27/10) : « vous ne verrez plus JAMAIS rien » passait la
     liste. Ce qui s'affiche après un blocage est relu mot pour mot, les
     commentaires retirés d'abord — une phrase rangée dans un commentaire ne
     s'affiche pas. Changer ces phrases se décide, et se recopie ici. */
  const noeud = (fichier, debut) => {
    const c = readFileSync(fichier, 'utf8').replace(/\{\/\*[\s\S]*?\*\/\}/g, '')
      .replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\s+/g, ' ');
    const i = c.indexOf(debut);
    return i < 0 ? '' : c.slice(i, c.indexOf('</Text>', i)).trim();
  };
  const BLOCS = [
    ['src/screens/ConfidentialiteScreen.js', 'Vous ne voyez plus leurs publications',
      'Vous ne voyez plus leurs publications ni leurs commentaires, ils ne voient plus les vôtres, et plus rien de nouveau ne passe entre vous — ni message, ni demande. Rien n’est effacé : vos conversations avec eux sont masquées des deux côtés tant que dure le blocage, et reviennent quand plus aucun blocage ne vous sépare. Le blocage se retire quand vous le voulez.'],
    ['src/components/Signaler.js', '{auteurNom || \'Cette personne\'} est bloquée.',
      '{auteurNom || \'Cette personne\'} est bloquée. Vous ne verrez plus ses publications ni ses commentaires, elle ne verra plus les vôtres, et plus rien de nouveau ne peut passer entre vous — ni message, ni demande. Vos conversations avec elle sont masquées des deux côtés, sans rien effacer : elles reviennent quand plus aucun blocage ne vous sépare. Vous pouvez retirer le vôtre à tout moment, depuis Profil → Confidentialité et sécurité.'],
  ];
  for (const [fichier, debut, attendu] of BLOCS) {
    const vu = noeud(fichier, debut);
    verifier(`…\`${fichier.split('/').pop()}\` affiche, après un blocage, exactement le texte relu`, vu === attendu, vu || 'texte introuvable');
  }
}

console.log('\nLot S-c — les avis, la remise en avant, la sécurité : mot pour mot, et liés à la base');
{
  /* RELECTURE DU 30/10 : du lot S-c, ce contrôle ne vérifiait que trois
     choses dans « Les avis ». L'ancienne phrase « Sécurité » (fausse)
     remise, la collecte ou la durée de l'historique retirées, `VERSION`
     ramenée au 28/10, l'ordre des avis inversé, « l'artisan peut les
     modifier » — tout passait au vert. Ces textes ENGAGENT : ils se
     comparent mot pour mot à ceux qui ont été relus contre la base, et
     chaque promesse est reliée à l'objet qui la tient. Changer l'un ou
     l'autre se DÉCIDE ici, dans le même lot. */
  const sqlS = readFileSync('supabase/schema.sql', 'utf8').replace(/--[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
  const sansCom = (t) => t.replace(/\{\/\*[\s\S]*?\*\/\}/g, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  const bloc = (titre) => ([...MENTIONS, ...CGU, ...CONFIDENTIALITE].find((b) => b.titre === titre) || {}).texte || '';
  verifier('VERSION est au moins celle du lot S-c (30/10/2026)',
    VERSION >= '2026-10-30',
    `VERSION = ${VERSION}. L'ordre du fil, la remise en avant, les avis qui ne se modifient plus, la sécurité : un changement de fond, sous une version nouvelle.`);

  /* LA VERSION N'EST PAS DANS LE FUTUR (lot S-d, 30/10/2026). La base ne
     range la version acceptée que si c'est une date au plus LENDEMAIN de
     la sienne (`version_cgu_ou_null`, section 13, en UTC) : au-delà, elle
     range `null` — la trace d'acceptation est perdue, sans une erreur.
     Une version posée « en avance » pour un texte qu'on publiera dans une
     semaine ferait donc accepter des CGU que personne ne saurait dater. */
  const demainUTC = new Date(Date.now() + 86400e3).toISOString().slice(0, 10);
  verifier('VERSION n’est pas plus loin que le lendemain (au-delà, la base range la trace d’acceptation à vide)',
    /^\d{4}-\d{2}-\d{2}$/.test(VERSION) && VERSION <= demainUTC
      && /if d < date '2026-09-01' or d > current_date \+ 1 then\s+return null;/.test(sqlS),
    `VERSION = ${VERSION}, au plus ${demainUTC}`);
  verifier('VERSION est au moins celle du lot S-d (31/10/2026) : un changement de fond, sous une version nouvelle',
    VERSION >= '2026-10-31', `VERSION = ${VERSION}`);

  const AVIS_RELU = "Un avis porte la mention « client vérifié » quand son auteur avait, au moment où il l’a écrit, une demande de devis, de rappel ou d’urgence acceptée par l’artisan qu’il note. C’est tout ce que cette mention atteste : Opus ne vérifie ni que les travaux ont eu lieu, ni ce que l’avis raconte, ni les notes données. Les autres avis sont publiés sans cette mention, et sans contrôle préalable. Chacun ne laisse qu’un avis par artisan, jamais sur sa propre fiche. Un avis ne se modifie pas une fois publié ; son auteur peut le retirer, depuis la fiche de l’artisan, puis en écrire un autre. Chaque avis affiche le mois et l’année de sa publication, enregistrés par Opus ; les avis sont présentés du plus récent au plus ancien. La note et le nombre d’avis d’une fiche sont calculés par Opus à partir des avis publiés : l’artisan ne peut pas les modifier. Un avis compte dans la note de l’artisan tant qu’il existe ; l’artisan qu’il concerne le lit toujours, même s’il a bloqué son auteur ou a été bloqué par lui. Il n’existe pas encore de bouton pour signaler un avis : c’est à ajouter avant l’ouverture d’Opus au public.";
  verifier('« Les avis » a EXACTEMENT le texte relu contre la base (30/10/2026)', bloc('Les avis') === AVIS_RELU, bloc('Les avis'));
  const SECURITE_RELUE = "Les échanges sont chiffrés. Les règles d’accès, les compteurs et les dates qu’Opus affiche — « j’aime », commentaires, vues, abonnés, nombre d’avis et note, date d’une publication, d’un commentaire, d’un avis, d’un message ou d’une demande — sont tenus par la base de données elle-même, et non par l’application : une version modifiée de l’application ne peut pas les changer. Elle peut en revanche lire, par l’interface d’Opus, des informations que l’application n’affiche pas. Ces règles ne sont pas parfaites : quand un défaut y est trouvé, il est corrigé dans la base de données. Les clés des services extérieurs ne se trouvent jamais dans l’application installée sur votre téléphone.";
  verifier('« Sécurité » a EXACTEMENT le texte relu — et plus « ne permettrait pas d’y accéder davantage », qui était faux',
    bloc('Sécurité') === SECURITE_RELUE && !/ne permettrait pas d’y accéder davantage/.test(bloc('Sécurité')), bloc('Sécurité'));

  const PHRASES = [
    ['Ce qui est interdit', 'Gonfler ses « j’aime », ses abonnés, ses vues, ses avis ou sa note, par exemple depuis un second compte. Écrire un avis sur son propre travail, ou sur celui d’un concurrent, en se faisant passer pour un client.'],
    ['Pourquoi, et sur quelle base', 'Remettre en avant vos publications et appliquer ses limites — une fois tous les sept jours par publication, trois sur sept jours par professionnel — : exécution du contrat.'],
    ['Ce que nous collectons', 'Si vous remettez en avant une de vos publications : la date de cette remise en avant, enregistrée avec la publication — comme le reste de la publication, elle peut être lue par toute personne qui la consulte —, et l’historique de vos remises en avant (leur date, et la publication concernée tant qu’elle existe), que l’application ne montre qu’à vous.'],
    ['Combien de temps', 'L’historique de vos remises en avant est conservé tant que votre compte existe, y compris pour une publication supprimée depuis, et part avec votre compte.'],
  ];
  for (const [titre, phrase] of PHRASES) {
    verifier(`« ${titre} » porte, mot pour mot, la phrase du lot S-c : « ${phrase.slice(0, 60)}… »`, bloc(titre).includes(phrase));
  }

  /* CHAQUE PROMESSE, RELIÉE À CE QUI LA TIENT. */
  const remontees = (sqlS.match(/create table if not exists public\.remontees \(([\s\S]*?)\n\);/) || [])[1] || '';
  verifier('« la publication concernée tant qu’elle existe » et « part avec votre compte » : `post_id … set null`, `auteur_id … cascade`, et l’export les rend',
    /post_id\s+uuid references public\.posts\(id\) on delete set null/.test(remontees)
      && /auteur_id\s+uuid not null references public\.users\(id\) on delete cascade/.test(remontees)
      && /'mes_remontees',/.test(sqlS));
  const api = sansCom(readFileSync('src/lib/api.js', 'utf8'));
  verifier('« présentés du plus récent au plus ancien » : la fiche lit ses avis `order(created_at, descendant)`, et aucun écran ne les retrie',
    /supabase\.from\('reviews'\)\.select\('\*, users:author_id\(nom\)'\)\s*\.eq\('professional_id', id\)\.order\('created_at', \{ ascending: false \}\)/.test(api)
      && !/reviews[\s\S]{0,40}\.sort\(/.test(sansCom(readFileSync('src/screens/ProfilProScreen.js', 'utf8'))));
  verifier('« le mois et l’année de sa publication, enregistrés par Opus » : `formatDate` écrit le mois et l’année de `created_at`, que la base pose',
    /date: formatDate\(row\.created_at\),/.test(api)
      && /return `\$\{MOIS\[d\.getMonth\(\)\]\} \$\{d\.getFullYear\(\)\}`;/.test(api)
      && /create or replace trigger trg_pose_la_date_reviews\s+before insert on public\.reviews/.test(sqlS));
  verifier('« calculés par Opus… l’artisan ne peut pas les modifier » : `trg_notes_pro` recalcule après toute écriture, `tient_la_reputation` garde la fiche',
    /create trigger trg_notes_pro\s+after insert or update or delete on public\.reviews\s+for each row execute function public\.maj_notes_pro\(\);/.test(sqlS)
      && /create or replace trigger trg_tient_la_reputation\s+before insert or update on public\.professional_profiles\s+for each row execute function public\.tient_la_reputation\(\);/.test(sqlS));

  /* « Un avis ne se modifie pas » : AUCUN droit d'écriture rendu sur
     `reviews` — pas seulement les `grant` qui disent « update » (relecture
     du 30/10 : `grant all on public.reviews` passait). */
  const grantsAvis = [...sqlS.matchAll(/\bgrant\b[^;]*?\bon (?:table )?(?:public\.)?reviews\b[^;]*;/g)].map((m) => m[0].replace(/\s+/g, ' '));
  const iRevoke = sqlS.indexOf('revoke update on public.reviews from anon, authenticated;');
  verifier('…aucun `grant` sur `reviews` autre qu’une LECTURE, et aucun `grant … on all tables` après le retrait',
    iRevoke > 0 && grantsAvis.every((g) => /^grant select\b/.test(g))
      && !/\bgrant\b[^;]*\bon all tables in schema\b/.test(sqlS.slice(iRevoke)),
    grantsAvis.join(' | '));
}

console.log('\nLot S-c — retirer son avis : la décision FAIT TOURNER, les phrases mot pour mot');
{
  const sansCom = (t) => t.replace(/\{\/\*[\s\S]*?\*\/\}/g, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  const { issueDuRetrait, AVIS_DEJA_PARTI, CONFIRMATION_RETRAIT_AVIS } = await import('../src/lib/avis.js');
  const essai = (r) => { try { return issueDuRetrait(r); } catch (e) { return `ERREUR ${e.message}`; } };
  const panne = new Error('panne');
  verifier('un retrait d’UNE ligne réussit ; ZÉRO ligne, `null` ou une erreur ne réussissent JAMAIS',
    essai({ data: [{ id: 'a' }], error: null }) === true
      && essai({ data: [], error: null }) === `ERREUR ${AVIS_DEJA_PARTI}`
      && essai({ data: null, error: null }) === `ERREUR ${AVIS_DEJA_PARTI}`
      && essai({ data: [{ id: 'a' }], error: panne }) === 'ERREUR panne'
      && essai(undefined) === `ERREUR ${AVIS_DEJA_PARTI}`);
  const api = sansCom(readFileSync('src/lib/api.js', 'utf8'));
  verifier('…et `retirerAvis` passe par elle, sur un `delete … select(\'id\')` de SES avis',
    /export const retirerAvis = !hasSupabase\s*\? async \(\) => true\s*: async \(id\) => issueDuRetrait\(await supabase\.from\('reviews'\)\s*\.delete\(\)\.eq\('id', id\)\.eq\('author_id', currentUserId\)\.select\('id'\)\);/.test(api));
  const app = sansCom(readFileSync('src/OpusApp.js', 'utf8'));
  verifier('…et un échec n’affiche JAMAIS le bandeau de succès : l’erreur, puis `return false`, AVANT « Avis retiré »',
    /const retirerMonAvis = async \(proId, avis\) => \{\s*try \{\s*await api\.retirerAvis\(avis\.id\);\s*\} catch \(e\) \{\s*showErreur\(messageClair\(e, 'Avis non retiré'\)\);\s*return false;\s*\}\s*setPros\([\s\S]*?\);\s*showBanner\('Avis retiré\. Vous pouvez en écrire un autre\.'\);/.test(app));
  verifier('la confirmation dit la règle des CGU, MOT POUR MOT, et l’écran l’affiche telle quelle',
    CONFIRMATION_RETRAIT_AVIS === 'Retirer votre avis ? Il disparaît de la fiche et la note se recalcule. Un avis ne se modifie pas une fois publié : vous pourrez ensuite en écrire un autre.'
      && /<Text style=\{s\.confirmeRetraitTexte\}>\{CONFIRMATION_RETRAIT_AVIS\}<\/Text>/.test(sansCom(readFileSync('src/screens/ProfilProScreen.js', 'utf8'))));
  /* Les commentaires partent : celui qui EXPLIQUE l'ancienne phrase la cite. */
  const erreurs = sansCom(readFileSync('src/lib/erreurs.js', 'utf8'));
  verifier('le second avis dit QUOI FAIRE (retirer le sien), mot pour mot — plus « créé entre-temps, depuis un autre appareil »',
    /reviews_professional_id_author_id_key: 'vous avez déjà laissé un avis à cet artisan\. Pour en écrire un autre, '\s*\+ 'retirez d’abord le vôtre depuis sa fiche \(« Retirer mon avis »\)\.',/.test(erreurs)
      && !/créé entre-temps, depuis un autre appareil/.test(erreurs));
}

console.log('\nLa position du téléphone : la promesse et le paquet ne se contredisent pas');
{
  const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
  const paquets = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
  const MODULES_POSITION = ['expo-location', 'react-native-geolocation-service',
    '@react-native-community/geolocation', 'expo-task-manager'];
  const presents = MODULES_POSITION.filter((m) => m in paquets);
  const textes = [...MENTIONS, ...CGU, ...CONFIDENTIALITE].map((b) => b.texte).join(' ');
  const promesse = /position n.est jamais relevée par votre téléphone/.test(textes);
  verifier('aucun module de localisation tant que les textes promettent « jamais relevée »',
    !(promesse && presents.length > 0), `présents : ${presents.join(', ')}`);
  /* Et la promesse doit être LÀ tant que rien ne la dément : la retirer sans
     raison laisserait le texte muet sur une question qu'on se pose. */
  verifier('…et la promesse est écrite tant qu’aucun module de localisation n’est installé',
    presents.length > 0 || promesse);
  /* Le code non plus ne lit pas la position : une API du navigateur suffirait
     à la relever au web, sans aucun paquet. */
  const src = execFileSync('git', ['ls-files', 'src'], { encoding: 'utf8' })
    .split('\n').filter((f) => /\.(js|jsx|ts|tsx)$/.test(f));
  const lecteurs = src.filter((f) => /\bgeolocation\s*\.\s*(getCurrentPosition|watchPosition)|getCurrentPositionAsync|watchPositionAsync|requestForegroundPermissionsAsync|requestBackgroundPermissionsAsync/
    .test(readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')));
  verifier('aucun fichier de src/ ne lit la position du téléphone',
    !(promesse && lecteurs.length > 0), lecteurs.join(', '));
}

/* LES TEXTES DU LOT S-d, GARDÉS MOT POUR MOT (relecture du 30/10, RT12).
   Revenir à « vous rend tout ce que nous avons », retirer « Ce que d'autres
   écrivent sur vous », remettre un cookie unique, réduire le paragraphe
   d'Anthropic ou rendre les urgences « lisibles par tous » passait tous les
   contrôles : seule « 5 000 » quelque part était gardé. Chaque paragraphe
   est comparé à une EMPREINTE (espaces réduits) ; ce qui dépend de
   l'adresse de contact (« Opposition et limitation », la phrase de
   Cloudinary) est retiré avant. Changer un de ces textes se DÉCIDE :
   VERSION, son bloc d'historique, et cette empreinte, dans le même lot. */
{
  const { createHash } = await import('node:crypto');
  const empreinte = (t) => createHash('sha256').update(t.replace(/\s+/g, ' ').trim()).digest('hex');
  const section = (liste, titre) => (liste.find((b) => b.titre === titre) || { texte: '' }).texte;
  const TEXTES = {
    'CONFIDENTIALITE:Ce que d’autres écrivent sur vous': [section(CONFIDENTIALITE, 'Ce que d’autres écrivent sur vous'),
      '0a656d58e78f9f2bc134e8de9d8b7c5935f8512100f62ca9a96f375d7d4d804d'],
    /* Étape 2b-2 (10/11/2026) : la déclaration sur l'honneur — gardée,
       effacée par son retrait, remplacée, jointe — et le compte des
       silences de VIES, retenu un jour (annexe A.7, VERSION 2026-11-10). */
    /* Étape 2b-6 (24/11/2026, cahier 2b-6 §4, critique DROIT-11, VERSION
       2026-11-24) : UNE phrase de plus, mot pour mot celle du cahier, avant
       les photos restées en ligne — « Un certificat, un justificatif ou une
       attestation retiré d’une fiche reste dans votre espace privé jusqu’à
       la suppression de votre compte. » Rien d'autre (empreinte d'avant :
       7120c2e7…, celle de 2b-2). La phrase est en plus gardée en toutes
       lettres par la section « Étape 2b-6 », plus bas.
       Étape M2 (05/12/2026, cahier M2 §6.4, VERSION 2026-12-05) : la même
       phrase, élargie au logo — « Un certificat, un justificatif ou une
       attestation retiré d’une fiche, et un logo retiré ou remplacé,
       restent dans votre espace privé jusqu’à la suppression de votre
       compte. » Rien d'autre (empreinte d'avant : 2dcfa381…, celle de
       2b-6). Gardée en toutes lettres par la section « Étape M2 ».
       Relecture du 05/12 (ECR-5, sous la même VERSION, jamais publiée) : la
       phrase dit aussi le logo « envoyé sans être enregistré » — « Un
       certificat, un justificatif, une attestation ou un logo qui ne sert
       plus — retiré d’une fiche, remplacé, ou envoyé sans être enregistré —
       reste dans votre espace privé jusqu’à la suppression de votre
       compte. » Rien d'autre (empreinte d'avant : 6b124ea3…).
       Étape 2c-3b-4b (plan v2 de la reprise, §E.2, VERSION de 2c-3b-4b) :
       « vos devis, en préparation ou validés, sont conservés… », « un devis
       validé garde avec lui sa copie figée et son document », et une phrase
       sur le compteur des numéros, qui reste tant que le compte existe et
       part avec lui. Rien d'autre (empreinte d'avant : 539a2591…).
       Étape 2c-5a (cahier 2c-5 v2 §6.1), CHANGÉE EN LE DISANT : une phrase
       après celle du compteur, « Une réponse que vous notez suit son
       devis. », sans aucune durée (Q6 = A). Rien d'autre (empreinte
       d'avant : d93e2e03…). Gardée en toutes lettres par « Étape 2c-5a ».
       Étape 2c-5b (plan 2c-5b, étape 6), CHANGÉE EN LE DISANT : une phrase
       après elle, approuvée mot pour mot le 29/12/2026 — « Une nouvelle
       version garde le numéro et la date du devis auquel elle fait suite,
       même si vous le supprimez. » Rien d'autre (empreinte d'avant :
       83c6923a…). Gardée en toutes lettres par « Étape 2c-5b ». */
    'CONFIDENTIALITE:Combien de temps': [section(CONFIDENTIALITE, 'Combien de temps').split(CE_QUI_RESTE_EN_LIGNE).join('[CE_QUI_RESTE_EN_LIGNE]'),
      '669a3a736029adb5ed7b8134baab56a077cd46d5efd916db6c6fe95ed6f853d3'],
    /* Étape M2 (05/12/2026) : « Vos droits » sert `EXCLUSIONS_DE_L_EXPORT`
       telle quelle, qui gagne l'exception d'un fichier retiré (plus bas) ;
       rien d'autre (empreinte d'avant : 5601e935…).
       Épreuve des corrections du 06/12 (suite d'ECR-5, sous la même
       VERSION, jamais publiée) : la liste fermée nomme aussi le fichier
       « remplacé, ou envoyé sans être enregistré » (empreinte d'avant :
       9f3d2a66…).
       Étape 2c-3b-4b : la liste fermée gagne le document d'un devis validé
       pas encore rangé (plus bas) ; rien d'autre (empreinte d'avant :
       636f998a…). */
    'CONFIDENTIALITE:Vos droits, et comment les exercer ICI': [section(CONFIDENTIALITE, 'Vos droits, et comment les exercer ICI').split('Opposition et limitation')[0],
      'e5070b439214d234ae4acc0035fbcb098c417617b58f4ba98cd87316c86d3366'],
    /* Étape M2 (05/12/2026, ECT-15) : « un logo » dans la liste des copies
       du dossier temporaire, et UNE phrase de plus — le logo lu pour
       l'aperçu n'est jamais écrit sur le téléphone. Rien d'autre (empreinte
       d'avant : e54cdc32…). Gardées en toutes lettres par « Étape M2 ».
       Relecture du 05/12 (ECR-2, sous la même VERSION, jamais publiée) :
       « jamais écrit sur le téléphone » était FAUX — le PDF de l'aperçu,
       logo compris, est écrit dans `Paths.cache/apercu-devis/` le temps de
       l'aperçu (fabrication-apercu.js, devis-pdf.js). La phrase devient :
       « L’aperçu d’un devis, avec votre logo, est fabriqué dans le dossier
       temporaire de l’application : Opus l’efface quand vous fermez
       l’aperçu, et le prochain aperçu efface ceux qu’une fermeture forcée
       aurait laissés. » Rien d'autre (empreinte d'avant : 136f2723…).
       Étape 2c-3b-4b (plan v2 de la reprise, §E.2, mineurs 12 et 13) : deux
       phrases de plus, après celle de l'aperçu — le document d'un devis
       validé, fabriqué dans le même dossier, effacé une fois rangé et au plus
       tard à la déconnexion ; un document rouvert, téléchargé puis effacé.
       « Six éléments » ne change pas : ces fichiers de travail sont dits hors
       de ce compte, comme l'aperçu. Rien d'autre (empreinte d'avant :
       460ab267…).
       Étape 2c-4b (cahier 2c-4 v3 §8.2, T13, T23, commit 7) : la phrase du
       document rouvert gagne « , et au plus tard à la prochaine ouverture
       d’Opus » (la purge du montage efface `devis-ouverts/`), et une phrase
       de plus pour les fichiers préparés pour la feuille de partage — dont
       l'effacement (quitter la fiche, en préparer de nouveaux, la prochaine
       ouverture, la déconnexion) et la copie que garde l'application
       choisie. Rien d'autre (empreinte d'avant : 377339b9…). Gardées en
       toutes lettres par la section « Étape 2c-4b ». */
    'CONFIDENTIALITE:Cookies et traceurs': [section(CONFIDENTIALITE, 'Cookies et traceurs'),
      '7af046f908c2c5c309ab57d5d6b4c73f1bd7c69353fdf0473b966cfb1a35f779'],
    /* Étape 2c-4b (cahier 2c-4 v3 §8.2, DROIT-M9, commit 7) : une phrase
       APRÈS celle des clauses contractuelles types — Opus ne transmet le
       devis à personne, l'application choisie l'achemine et n'est pas un
       prestataire d'Opus. Rien d'autre (empreinte d'avant : b67871c0…).
       Gardée en toutes lettres, et l'ordre, par « Étape 2c-4b ». */
    'CONFIDENTIALITE:À qui vos données sont transmises': [section(CONFIDENTIALITE, 'À qui vos données sont transmises'),
      'ae6a7c7e13a131803f9bc82608b8f07c97d8435d287fcadd1949936b5c2057df'],
    'CGU:Qui peut s’inscrire': [section(CGU, 'Qui peut s’inscrire'),
      '0fe83b44e5b708324e1c9ccf090af824b20e543de3da53390ca7fd2a3f626bfa'],
    /* Étape M2 (05/12/2026, BS7) : « vos fichiers eux-mêmes » dit son
       exception — un fichier retiré d'une fiche (une attestation, un
       certificat, un logo) n'est rendu ni par son contenu ni par son
       adresse. Rien d'autre (empreinte d'avant : ffff7c4a…).
       Épreuve des corrections du 06/12 : « Combien de temps » disait déjà
       le logo « envoyé sans être enregistré » (ECR-5) ; la LISTE FERMÉE de
       l'export, non — un tel fichier n'y figure pas, et n'était dans
       aucune exception. Elle dit désormais « un fichier qui ne sert plus
       (… — retiré d’une fiche, remplacé, ou envoyé sans être
       enregistré) » (empreinte d'avant : 56b75f87…).
       Étape 2c-3b-4b (plan v2 de la reprise, §E.2) : « le document d’un devis
       validé qui n’a pas encore été rangé, dont l’emplacement n’est rendu
       qu’une fois rangé » — l'export rend `mes_devis_valides`, dont
       `document_chemin` n'est posé que par `ranger_le_document`. Rien d'autre
       (empreinte d'avant : 95ddf60c…). */
    EXCLUSIONS_DE_L_EXPORT: [EXCLUSIONS_DE_L_EXPORT, '1c2681151dea84e4d04bc1445f2db69784d44355cca287087b203ee16a74e374'],
    BORNES_DE_L_EXPORT: [BORNES_DE_L_EXPORT, '4f4390b9444521024b15b0a74608e379218a03218e925375d389b234d28fccff'],
    /* Étape 2c-3b-4b (plan v2 de la reprise, §E.2) : « dans son carnet ou dans
       ses devis, validés compris » — un devis validé garde ce qu'il a repris
       d'une demande. Rien d'autre (empreinte d'avant : 1df85a6f…). */
    CE_QUI_EST_GARDE: [CE_QUI_EST_GARDE, '0609e9a49f959ee7685a9895d5b7a1834eb2cfa7e7c03fbc6668d3705e1f479f'],
    /* Et la copie d'inscription corrigée (seconde relecture du 31/10,
       R2T-11) : elle n'avait pas d'empreinte. */
    /* Étape 2b-2 (10/11/2026) : la déclaration sur l'honneur du n° de TVA,
       et ce que les devis portent depuis les lots 2a et 2b-2 (réduction,
       acompte et sa nature, validité, à quel titre, le chantier).
       Étape 2b-3 (13/11/2026, annexe A.7 du cahier 2b-3, VERSION
       2026-11-13) : si les travaux peuvent engager la garantie décennale,
       quand l'acompte ou les arrhes sont payés, et, pour chaque ligne, si
       c'est une réparation urgente expressément demandée par le client.
       Étape 2b-4 (17/11/2026, annexe A.6 du cahier 2b-4, VERSION
       2026-11-17) : s'ils sont gratuits ou payants, et ce que coûte un
       devis payant (`devis.cout_devis_centimes`), insérés après « leur durée
       de validité » ; RIEN d'autre dans la section (empreinte d'avant :
       58d1524f…, celle de 2b-3).
       Étape 2b-5 (21/11/2026, cahier 2b-5 §4, VERSION 2026-11-21) : DEUX
       insertions, et rien d'autre dans la section — dans la phrase de
       « Mon entreprise », « vos lieux de dépôt des déchets (raison sociale,
       adresse, type d’installation) », avant « et vos tarifs » ; dans la
       phrase des devis, « s’il s’agit ou non de travaux sur un bâtiment ou
       de jardinage, ce que deviendront leurs déchets (quantité, tri, lieux de
       dépôt, coût estimé) », avant « leurs lignes ». Les deux sont gardées
       en toutes lettres par la section « Étape 2b-5 » (empreinte d'avant :
       3d67dfe0…, celle de 2b-4). La relecture du 21/11 (DROIT-R7) y a
       ajouté « ou non » : « s’il s’agit ou non de travaux sur un bâtiment ou
       de jardinage » — sans lui, la phrase se lisait comme une condition
       (empreinte de la construction : a29287d0…).
       Étape 2b-6 (24/11/2026, cahier 2b-6 §4, VERSION 2026-11-24) : DEUX
       insertions et UNE phrase élargie, rien d'autre dans la section —
       dans la phrase de « Mon entreprise », après les lieux de dépôt et
       avant « et vos tarifs », « vos signes de qualité (label RGE : …) » et
       « vos sous-traitants (…) » ; dans la phrase des devis, après les
       déchets et avant « leurs lignes », « les travaux d’économies
       d’énergie ou d’énergie renouvelable qu’ils comportent, ceux pour
       lesquels vous déclarez ne pas détenir de label RGE, et si une autre
       entreprise fera une partie ou la totalité de leurs travaux, et
       laquelle » ; et « Les attestations jointes, comme vos autres documents
       professionnels, sont aussi lisibles par l’administration d’Opus »
       nomme les certificats des signes de qualité et les justificatifs des
       sous-traitants. Les trois sont gardés en toutes lettres par la
       section « Étape 2b-6 » (empreinte d'avant : e07dd3e2…, celle de
       2b-5).
       Étape « modèles et logo », M2 (05/12/2026, cahier M2 §6.4, VERSION
       2026-12-05) : DEUX insertions, et rien d'autre — dans la phrase de
       « Mon entreprise », après les sous-traitants et avant « et vos
       tarifs », « la présentation choisie pour vos devis et votre logo si
       vous en envoyez un » ; après la phrase des pièces lisibles par
       l'administration, « Votre logo, lui, est rangé dans un espace privé à
       part, que les outils de l’administration d’Opus ne lisent pas. ».
       Gardées en toutes lettres par la section « Étape M2 » (empreinte
       d'avant : da2007fb…, celle de 2b-6).
       Étape 2c-3b-4b (plan v2 de la reprise, §E.2, M-9, M-10 et V2-c) :
       « vos devis, en préparation ou validés, eux-mêmes » ; « et, pour un
       devis validé, son numéro et sa date de validation » à la fin de la
       phrase des devis ; une phrase de plus, la copie figée, le document et
       le compteur, avant la base de postes ; et « Votre logo et les
       documents de vos devis validés, eux, sont rangés dans des espaces
       privés à part ». Gardés en toutes lettres par les sections « Étape
       2b-6 » et « Étape M2 » (empreinte d'avant : e1a79ba8…, celle de M2).
       Étape 2c-5a (cahier 2c-5 v2 §6.1, Q2 = A), CHANGÉE EN LE DISANT : à
       la fin de la phrase des devis, avant son point, « et, si vous la
       notez, la réponse de votre client à un devis validé (accepté, refusé,
       ou des modifications demandées), le jour où vous avez eu son accord et
       de quelle façon, et la date à laquelle Opus a enregistré votre note ».
       Rien d'autre (empreinte d'avant : ae25609c…, celle de 2c-3b-4b).
       Gardée en toutes lettres par « Étape 2b-6 » (la phrase des devis,
       entière) et « Étape 2c-5a » (colonne par colonne).
       Étape 2c-5b (cahier 2c-5 v2 §6.1 ; plan 2c-5b, étape 6), CHANGÉE EN LE
       DISANT : à la fin de la même phrase, avant son point, « et, pour une
       nouvelle version, le numéro et la date du devis auquel elle fait
       suite ». Rien d'autre (empreinte d'avant : cda3cc72…). Gardée en
       toutes lettres par « Étape 2b-6 » (la phrase entière) et « Étape
       2c-5b ». */
    'CONFIDENTIALITE:Ce que nous collectons': [section(CONFIDENTIALITE, 'Ce que nous collectons'),
      'ae88e45cbd876ec4502407d80e8a35ef39be81f8911e0942c399ad85b46c9b85'],
    /* Étape M2 du lot S-d (02/11/2026) : la section qui dit qui lit quoi.
       Étape « modèles et logo », M2 (05/12/2026, cahier M2 §6.4) : « vos
       justificatifs, les pièces jointes des messages et le logo de vos
       devis, eux, sont rangés dans des espaces privés » — rien d'autre
       (empreinte d'avant : fa6e62b2…).
       Étape 2c-3b-4b (plan v2 de la reprise, §E.2) : « …, le logo de vos
       devis et les documents de vos devis validés, eux, sont rangés dans des
       espaces privés » — rien d'autre (empreinte d'avant : 8da2df69…).
       Étape 2c-4b (cahier 2c-4 v3 §8.2, DROIT-m6, commit 7) : une phrase à
       la fin, « Votre client ne voit le document d’un devis validé et les
       pièces qu’il cite que quand vous les lui envoyez vous-même, depuis
       votre téléphone. » — un ÉCART au cahier, dit dans `legal.js` et dans
       le commit (« ne sortent de ces espaces que… » disait plus que le
       code). Rien d'autre (empreinte d'avant : 35eb72ed…). */
    'CONFIDENTIALITE:Ce que les autres voient de vous': [section(CONFIDENTIALITE, 'Ce que les autres voient de vous'),
      '5e0c7c493c2a6b1b4731e68ad23701d883f1672005457430ea18bc697e998158'],
  };
  for (const [nom, [texte, attendue]] of Object.entries(TEXTES)) {
    const e = empreinte(texte);
    verifier(`« ${nom} » : mot pour mot le texte relu (empreinte)`, texte.length > 0 && e === attendue,
      texte.length === 0 ? 'section introuvable' : `empreinte ${e} — si le changement est voulu : VERSION, historique, puis cette empreinte`);
  }
  verifier('« Vos droits » sert la liste fermée et les bornes de l’export TELLES QUELLES',
    section(CONFIDENTIALITE, 'Vos droits, et comment les exercer ICI').includes(EXCLUSIONS_DE_L_EXPORT)
    && section(CONFIDENTIALITE, 'Vos droits, et comment les exercer ICI').includes(BORNES_DE_L_EXPORT));
  const textesCollecte = section(CONFIDENTIALITE, 'Ce que nous collectons');
  verifier('la disponibilité aux urgences : « plus par un visiteur sans compte » (la base la ferme aux visiteurs)',
    /lisibles par les utilisateurs connectés d’Opus — plus par un visiteur sans compte —/.test(textesCollecte)
    && !/urgences[^.]{0,300}lisibles? (?:par )?(?:tous|tout le monde|de tous)/.test(textesCollecte));
  const tous = [...MENTIONS, ...CGU, ...CONFIDENTIALITE].map((b) => b.texte)
    .concat([CE_QUI_EST_GARDE, CE_QUI_RESTE_EN_LIGNE, CE_QUE_LA_SUPPRESSION_GARDE, EXCLUSIONS_DE_L_EXPORT, BORNES_DE_L_EXPORT]);
  verifier('aucun texte ne promet « tout ce que nous avons » ni « tout ce qu’Opus conserve »',
    tous.every((t) => !/tout ce que nous avons|tout ce qu[’']Opus conserve/i.test(t)));
  /* Aucune durée près d'un signalement, quelle que soit la façon de
     l'écrire (« un an », « douze mois », « 30 jours ») : aucune purge ne
     tient de durée aujourd'hui. Les heures restent permises — « examen sous
     48 heures » est un délai de traitement, pas de conservation. */
  /* N'IMPORTE QUELLE UNITÉ de durée, quel que soit le nombre (seconde
     relecture du 31/10, R2T-10) : la liste des nombres s'arrêtait à
     « trente », et « un semestre » ou « soixante jours » passaient. */
  const DUREE_SIG = /(?:^|[^\p{L}\d])(?:ans?|années?|mois|semaines?|jours?|trimestres?|semestres?|quinzaines?|décennies?)(?![\p{L}])/iu;
  const promesses = [];
  for (const t of tous) {
    for (const m of t.matchAll(/signalement/giu)) {
      const zone = t.slice(Math.max(0, m.index - 200), m.index + 200);
      const d = DUREE_SIG.exec(zone);
      if (d) promesses.push(`« ${d[0].trim()} » près de « signalement »`);
    }
  }
  verifier('aucune durée de conservation n’est promise près d’un signalement (sous aucune forme)',
    promesses.length === 0, promesses.join(' | '));
  /* L'écran sert les deux constantes AVANT l'appui, en entier. */
  const ecranConf = readFileSync('src/screens/ConfidentialiteScreen.js', 'utf8')
    .replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
  const mesDonnees = (ecranConf.match(/<SectionLabel>Mes données<\/SectionLabel>[\s\S]*?<\/Text>/) || [''])[0];
  verifier('l’écran « Mes données » affiche la liste fermée et les bornes, importées de `legal.js`',
    /\{EXCLUSIONS_DE_L_EXPORT\}/.test(mesDonnees) && /\{BORNES_DE_L_EXPORT\}/.test(mesDonnees)
    && /import\s*\{[^}]*\bEXCLUSIONS_DE_L_EXPORT\b[^}]*\bBORNES_DE_L_EXPORT\b[^}]*\}\s*from\s*'\.\.\/data\/legal'/.test(ecranConf)
    && !/tout ce qu/i.test(mesDonnees));
  /* …et sa phrase d'introduction, mot pour mot (R2T-11) : seule « tout ce
     qu » y était refusée. */
  const EMPREINTE_ECRAN = 'd35b068af85c39615ce5a5dda638b14055afe8e3ec2337f956f6b4a6906dde5a';
  verifier('…et la phrase de l’écran « Mes données » est celle qui a été relue (empreinte)',
    mesDonnees.length > 0 && empreinte(mesDonnees) === EMPREINTE_ECRAN, `empreinte ${empreinte(mesDonnees)}`);
  /* DEUX BLOCS DE MÊME TITRE : `section()` lit le premier, et le second
     échappait à toute empreinte (R2T-11). */
  for (const [nomListe, liste] of [['MENTIONS', MENTIONS], ['CGU', CGU], ['CONFIDENTIALITE', CONFIDENTIALITE]]) {
    const titres = liste.map((b) => b.titre);
    const doubles = titres.filter((t, k) => titres.indexOf(t) !== k);
    verifier(`${nomListe} : aucun titre n’est écrit deux fois`, doubles.length === 0, doubles.join(', '));
  }
}

/* « CE QUE LES AUTRES VOIENT DE VOUS » (lot S-d, étape M2, 02/11/2026).
   Cette section dit ce que la BASE laisse lire, table par table et colonne
   par colonne. Elle ne reste vraie que si tout ce que la base ouvre y est
   CLASSÉ, et le contrôle relève lui-même ce qui est ouvert :

   - les tables : TOUTES celles que `schema.sql` crée dans `public` (pas
     seulement celles qu'une règle lit — une table sans règle de lecture est
     classée « personne ») ; chacune doit avoir la RLS activée, et aucune
     ne naît d'un `create table … as` (qui ne porterait aucune règle) ;
   - les règles de lecture : lues de façon TOLÉRANTE (nom avec ou sans
     guillemets, schéma facultatif, `as permissive|restrictive`, casse,
     retours à la ligne) — un contrôle de texte ne voit que la forme qu'il
     cherche (lot S-b) ;
   - une table classée « soi seul » ou « administration » : ses règles de
     lecture doivent être EXACTEMENT les formes écrites ci-dessous. Une règle
     ajoutée qui l'ouvre à d'autres fait rougir le contrôle ;
   - les colonnes : les 38 colonnes que 53.9 rend lisibles sur une fiche pro,
     les huit qu'elle ferme, et les quatre que 18.1 rend lisibles sur
     `users`, sont chacune rattachées à une phrase de la section.

   Ajouter une table, une colonne ou une règle de lecture se DÉCIDE ici. */
console.log('\n« Ce que les autres voient de vous » : chaque table, chaque règle de lecture et chaque colonne lisible est classée');
{
  const sqlNu = readFileSync('supabase/schema.sql', 'utf8').replace(/--[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
  const NOM = String.raw`(?:"([^"]+)"|(\w+))`;
  const QUALIFIE = String.raw`(?:(?:"?(\w+)"?)\s*\.\s*)?"?(\w+)"?`;
  /* Les tables de `public`, relevées dans chaque `create table`. */
  const tables = new Set();
  /* Une table TEMPORAIRE vit dans `pg_temp`, pas dans `public`, et
     disparaît avec sa transaction (`sos_a_copier`, le rattrapage du lot T) :
     elle n'est lisible par personne d'autre que la session qui la crée. */
  for (const m of sqlNu.matchAll(new RegExp(String.raw`\bcreate\s+((?:global\s+|local\s+)?(?:temp|temporary)\s+)?(?:unlogged\s+)?table\s+(?:if\s+not\s+exists\s+)?${QUALIFIE}`, 'gi'))) {
    if (m[1]) continue;
    if ((m[2] || 'public').toLowerCase() === 'public') tables.add(m[3].toLowerCase());
  }
  verifier('aucune table de `public` ne naît d’un `create table … as` (elle ne porterait aucune règle)',
    ![...sqlNu.matchAll(/\bcreate\s+((?:global\s+|local\s+)?(?:temp|temporary)\s+)?(?:unlogged\s+)?table\b[^;(]*?\bas\s*\(?\s*(?:select|with|values|table|execute)\b/gi)].some((m) => !m[1]));
  const avecRls = new Set();
  for (const m of sqlNu.matchAll(new RegExp(String.raw`\balter\s+table\s+(?:if\s+exists\s+)?(?:only\s+)?${QUALIFIE}\s+enable\s+row\s+level\s+security`, 'gi'))) {
    if ((m[1] || 'public').toLowerCase() === 'public') avecRls.add(m[2].toLowerCase());
  }
  const sansRls = [...tables].filter((t) => !avecRls.has(t));
  verifier('chaque table de `public` a la RLS activée (sinon toute la table est lisible, quoi qu’en disent les règles)',
    tables.size >= 46 && sansRls.length === 0, `${tables.size} tables ; sans RLS : ${sansRls.join(', ') || '—'}`);
  verifier('…et rien ne la DÉSACTIVE ni ne la contourne plus bas',
    !/\b(?:disable|no\s+force)\s+row\s+level\s+security\b/i.test(sqlNu) && !/\bbypassrls\b/i.test(sqlNu.replace(/alter\s+role\s+service_role[^;]*;/gi, '')));

  /* Les règles de lecture : `for select`, `for all`, ou sans `for`. */
  const lectures = new Map();
  const reglePol = new RegExp(String.raw`\bcreate\s+policy\s+${NOM}\s+on\s+${QUALIFIE}([\s\S]*?);`, 'gi');
  for (const m of sqlNu.matchAll(reglePol)) {
    if ((m[3] || 'public').toLowerCase() !== 'public') continue;
    const table = m[4].toLowerCase();
    const reste = m[5];
    const cmd = ((/^\s*(?:as\s+\w+\s+)?for\s+(\w+)/i.exec(reste) || [])[1] || 'all').toLowerCase();
    if (cmd !== 'all' && cmd !== 'select') continue;
    const i = reste.search(/\busing\s*\(/i);
    let clause = null;
    if (i >= 0) {
      let k = reste.indexOf('(', i), d = 0, j = k;
      for (; j < reste.length; j++) { if (reste[j] === '(') d++; else if (reste[j] === ')') { d--; if (!d) break; } }
      clause = reste.slice(k + 1, j).toLowerCase().replace(/"/g, '').replace(/\s+/g, '').replace(/public\./g, '');
    }
    if (!lectures.has(table)) lectures.set(table, []);
    lectures.get(table).push({ nom: (m[1] || m[2]), clause, restrictive: /^\s*as\s+restrictive\b/i.test(reste) });
  }
  /* Une règle peut aussi être RÉÉCRITE plus bas : `alter policy … using`.
     Ce fichier n'en écrit aucune (le lot S-b les refuse déjà) ; on le
     redit ici, puisque la forme d'une règle « soi seul » en dépend. */
  verifier('aucune règle de lecture n’est réécrite par `alter policy`', !/\balter\s+policy\b/i.test(sqlNu));

  const section = (CONFIDENTIALITE.find((b) => b.titre === 'Ce que les autres voient de vous') || { texte: '' }).texte;
  const SOI = 'auth.uid()';
  /* [table, genre, phrase de la section, formes de lecture attendues].
     genre : 'autres' (d'autres la lisent : la phrase le dit),
             'soi' (le titulaire seul), 'admin' (l'administration seule),
             'soi+admin', 'opus' (une donnée d'Opus, sur personne),
             'personne' (aucune règle de lecture : seules les fonctions de
             la base y touchent).
     Pour 'soi', 'admin', 'soi+admin' : l'ensemble EXACT des clauses
     `using` de ses règles de lecture, réduites (minuscules, sans blancs,
     sans guillemets, sans `public.`). */
  const ENTREPRISE = 'est_mon_entreprise(pro_id)';
  const MES_DEVIS = 'devis_idin(selectd.idfromdevisdwhered.pro_idin(selectmes_entreprises()))';
  const CLASSEMENT = [
    ['users', 'autres', 'le nom, la photo et le type de compte'],
    ['professional_profiles', 'autres', 'votre fiche se lit par tous'],
    ['posts', 'autres', 'leurs publications'],
    ['comments', 'autres', 'les commentaires'],
    ['reviews', 'autres', 'les avis'],
    ['chantiers', 'autres', 'leurs chantiers'],
    ['demandes', 'autres', 'Les demandes qu’un particulier publie'],
    ['demande_reponses', 'autres', 'La réponse d’un professionnel à une demande'],
    ['quote_requests', 'autres', 'Une demande de devis, de rappel ou d’urgence'],
    ['callback_requests', 'autres', 'Une demande de devis, de rappel ou d’urgence'],
    ['sos_requests', 'autres', 'Une demande de devis, de rappel ou d’urgence'],
    ['conversations', 'autres', 'Vos messages se lisent par vous et par la personne avec qui vous échangez'],
    ['messages', 'autres', 'Vos messages se lisent par vous et par la personne avec qui vous échangez'],
    ['annonces_pro', 'autres', 'Les annonces de la Place des pros'],
    ['annonce_reponses', 'autres', 'une réponse à une annonce'],
    ['professional_partners', 'autres', 'Un partenariat accepté'],
    ['sos_availability', 'autres', 'La disponibilité aux urgences'],
    ['tarifs_pro', 'autres', 'les tarifs, seulement s’ils sont affichés'],
    ['signalements', 'autres', 'les signalements, avec un court extrait du contenu signalé'],
    ['demandes_pro', 'autres', 'les demandes d’ouverture de compte professionnel'],
    ['post_likes', 'soi', 'Vos « j’aime »', [`${SOI}=user_id`]],
    ['follows', 'soi', 'les professionnels que vous suivez', [`${SOI}=follower_id`]],
    ['saved_posts', 'soi', 'les publications que vous enregistrez', [`${SOI}=user_id`]],
    ['post_vues', 'soi', 'celles que vous avez regardées', [`spectateur_id=${SOI}`]],
    ['notifications', 'soi', 'vos notifications ne se lisent que par vous', [`${SOI}=user_id`]],
    ['blocages', 'soi', 'La liste des personnes que vous bloquez ne se lit que par vous', [`${SOI}=bloqueur_id`]],
    ['journal_ia', 'soi', null, [`user_id=${SOI}`], 'ce que votre agent a fait : vous seul (« Ce que nous collectons »)'],
    ['remontees', 'soi', null, [`${SOI}=auteur_id`], 'l’historique de vos remises en avant : vous seul'],
    ['metier_demandes', 'soi+admin', 'les demandes de changement de métier', [`${SOI}=professional_id`],
      'vos demandes de métier : vous, et l’administration par ses outils (53.2)'],
    ['specialites_proposees', 'soi+admin', 'les spécialités proposées', [`${SOI}=propose_par`],
      'vos spécialités proposées : vous, et l’administration par ses outils'],
    ['clients', 'soi', null, [ENTREPRISE], 'le carnet d’un artisan : lui seul (« Les clients que vous enregistrez »)'],
    ['devis', 'soi', null, ['pro_idin(selectmes_entreprises())'], 'les devis d’un artisan : lui seul'],
    ['devis_lignes', 'soi', null, [MES_DEVIS], 'les devis d’un artisan : lui seul'],
    ['devis_tva', 'soi', null, [MES_DEVIS], 'les devis d’un artisan : lui seul'],
    ['base_postes', 'soi', null, ['pro_idin(selectmes_entreprises())'], 'la base de postes : lui seul (« Vos tarifs et vos prix »)'],
    ['emetteur', 'soi', null, [ENTREPRISE], 'ses informations de devis : lui seul'],
    ['emetteur_assurances', 'soi', null, [ENTREPRISE], 'ses assurances : lui seul'],
    /* Étape 2b-5 (section 46.2 bis) : une RAISON, pas une phrase (cahier
       §2.7 et §4, critique CTL-14) — la section garde son empreinte, et ce
       qui est vrai se lit déjà dans « Ce que nous collectons » : « Aucun
       écran d’Opus ne les montre à quelqu’un d’autre que vous ». La forme
       exacte de la règle (`est_mon_entreprise(pro_id)`, rien d'autre) fait
       rougir le jour où une politique l'ouvrirait à l'administration. */
    ['emetteur_lieux_depot', 'soi', null, [ENTREPRISE],
      'ses lieux de dépôt des déchets : lui seul (« Ce que nous collectons »)'],
    /* Étape 2b-6 (sections 46.2 ter et 46.2 quater) : deux RAISONS, pas
       de phrase, sur le modèle des lieux (cahier 2b-6 §2.8, n° 8) — « Ce
       que les autres voient de vous » garde son empreinte (la décision T29 :
       la « Certification RGE » de la fiche publique ne bouge pas), et ce qui
       est vrai se lit dans « Ce que nous collectons » : « Aucun écran d’Opus
       ne les montre à quelqu’un d’autre que vous ». La forme exacte de la
       règle (`est_mon_entreprise(pro_id)`, rien d'autre) fait rougir le
       jour où une politique les ouvrirait à l'administration ou à d'autres.
       Ce que cette garde ne couvre PAS, et que les textes disent : le
       certificat et le justificatif eux-mêmes, rangés dans `documents`,
       que l'administration lit comme toute pièce de cet espace. */
    ['emetteur_labels', 'soi', null, [ENTREPRISE],
      'ses signes de qualité (label RGE) : lui seul (« Ce que nous collectons »)'],
    ['emetteur_sous_traitants', 'soi', null, [ENTREPRISE],
      'ses sous-traitants, les données d’une autre entreprise : lui seul (« Ce que nous collectons », « Les clients que vous enregistrez »)'],
    ['preuves_tva', 'soi', null, [ENTREPRISE], 'sa preuve de TVA : lui seul'],
    /* Étape 2c-3b-1 (section 55, décidé au commit du schéma ; cahier 2c-3b
       §3.6) : deux RAISONS, pas de phrase — la numérotation et le bloc figé
       d'un devis remis sont les devis d'un artisan, que lui seul lit (une
       seule politique, `for select`, `pro_id in (select mes_entreprises())`) ;
       personne ne les écrit, sauf `valider_devis`. La forme exacte fait
       rougir le jour où une politique les ouvrirait à l'administration. */
    ['devis_compteurs', 'soi', null, ['pro_idin(selectmes_entreprises())'],
      'la numérotation de ses devis : lui seul (« Ce que nous collectons »)'],
    ['devis_figes', 'soi', null, ['pro_idin(selectmes_entreprises())'],
      'le bloc figé de ses devis remis : lui seul (« Ce que nous collectons »)'],
    /* Étape 2c-5a (section 57, décidé au commit du schéma ; cahier 2c-5
       v2, §4.2 et §4.3) : une RAISON, pas de phrase — la réponse de son
       client à un devis validé, notée par l'artisan, que lui seul lit et
       écrit (une politique `for all to authenticated`, `pro_id in (select
       mes_entreprises())`, rien d'autre). La forme exacte fait rougir le
       jour où une politique l'ouvrirait à l'administration ou à d'autres. */
    ['devis_suites', 'soi', null, ['pro_idin(selectmes_entreprises())'],
      'la réponse de ses clients à ses devis validés, notée par lui : lui seul'],
    ['entreprise_registre', 'soi+admin', 'l’entreprise rattachée à chaque compte professionnel', [`${ENTREPRISE}orest_admin()`],
      'son entreprise lue au répertoire : lui et l’administration'],
    ['administrateurs', 'admin', null, ['est_admin()'], 'la liste des administrateurs : l’administration seule'],
    ['journal_admin', 'admin', null, ['est_admin()'], 'le journal de l’administration : elle seule'],
    ['metiers_catalogue', 'opus', null, null, 'le catalogue des métiers : une donnée d’Opus, sur personne'],
    ['metiers_categories', 'opus', null, null, 'les catégories de métiers : une donnée d’Opus, sur personne'],
    ['preuves_siret', 'personne', null, null, 'ce que la fonction `siret` a lu au répertoire : aucune règle de lecture'],
    ['sirens_reserves', 'personne', null, null, 'les SIREN réservés : aucune règle de lecture'],
    ['siret_limites', 'personne', null, null, 'les compteurs de la fonction `siret` : aucune règle de lecture'],
  ];
  const classees = new Map(CLASSEMENT.map((c) => [c[0], c]));
  verifier('les tables et leurs règles de lecture sont relevées (sinon ce contrôle ne regarde rien)',
    tables.size >= 46 && lectures.size >= 40, `${tables.size} tables, ${lectures.size} lues`);
  const nonClassees = [...tables].filter((t) => !classees.has(t));
  verifier('chaque table de `public` est CLASSÉE (nommée dans la section, « soi seul », administration, Opus ou personne)',
    nonClassees.length === 0, `à décider : ${nonClassees.join(', ')}`);
  /* 2c-3b-1 (sabotage S19 du cahier 2c-3b §7.2) : la numérotation et les
     blocs figés ne s'ÉCRIVENT que par `valider_devis` — aucun droit
     d'écriture pour un client, seulement `grant select … to authenticated`,
     et rien pour `anon`. La RLS les arrêterait sans politique d'écriture,
     mais un droit qui n'a aucune raison d'exister ne doit pas attendre
     qu'une politique le rattrape (la leçon de la section 18.2). */
  {
    const sqlDroits = readFileSync('supabase/schema.sql', 'utf8').replace(/--[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
    for (const t of ['devis_compteurs', 'devis_figes']) {
      const grants = [...sqlDroits.matchAll(new RegExp(`\\bgrant\\b[^;]*\\bon\\s+(?:table\\s+)?(?:public\\s*\\.\\s*)?${t}\\b[^;]*;`, 'gi'))]
        .map((m) => m[0].replace(/\s+/g, ' ').trim());
      verifier(`\`${t}\` (section 55) : un seul droit, \`grant select … to authenticated\` — aucune écriture pour un client, rien pour \`anon\``,
        JSON.stringify(grants) === JSON.stringify([`grant select on public.${t} to authenticated;`]), JSON.stringify(grants));
    }
  }
  const fantomes = [...classees.keys()].filter((t) => !tables.has(t));
  verifier('…et la liste ne garde aucune table qui n’existe plus', fantomes.length === 0, fantomes.join(', '));
  const malPersonne = CLASSEMENT.filter(([t, g]) => g === 'personne' && lectures.has(t));
  verifier('une table classée « personne » n’a AUCUNE règle de lecture', malPersonne.length === 0,
    malPersonne.map(([t]) => t).join(', '));
  const sansLecture = CLASSEMENT.filter(([t, g]) => g !== 'personne' && !lectures.has(t));
  verifier('…et une table classée lisible en a au moins une', sansLecture.length === 0, sansLecture.map(([t]) => t).join(', '));
  /* La FORME des règles des tables « soi seul » et « administration ». */
  const formesFausses = [];
  for (const [t, g, , formes] of CLASSEMENT) {
    if (!['soi', 'admin', 'soi+admin'].includes(g)) continue;
    const lues = (lectures.get(t) || []).filter((r) => !r.restrictive).map((r) => r.clause);
    const attendues = new Set(formes);
    const ecart = lues.filter((c) => !attendues.has(c));
    const manque = formes.filter((f) => !lues.includes(f));
    if (ecart.length || manque.length) formesFausses.push(`${t} : ${ecart.join(' | ') || '—'} (attendu ${formes.join(' | ')})`);
  }
  verifier('chaque table « soi seul » ou « administration » n’est lue QUE par ses formes écrites ici (une règle qui l’ouvre fait rougir)',
    formesFausses.length === 0, formesFausses.join(' ; '));
  const absentes = CLASSEMENT.filter(([, , phrase]) => phrase && !section.includes(phrase));
  verifier('chaque table que la section doit nommer y est NOMMÉE par sa phrase',
    section.length > 0 && absentes.length === 0, absentes.map(([t, , ph]) => `${t} (« ${ph} »)`).join(' | '));
  const sansRaison = CLASSEMENT.filter(([, , phrase, , raison]) => !phrase && !raison);
  verifier('…et une table que la section ne nomme pas porte sa RAISON', sansRaison.length === 0, sansRaison.map(([t]) => t).join(', '));

  /* LES COLONNES. La liste blanche de 53.9 et de 18.1, relue dans le
     schéma, doit être EXACTEMENT celle que la section décrit. */
  const listeGrant = (table, roles) => {
    const re = new RegExp(String.raw`\bgrant\s+select\s*\(([^)]*)\)\s*on\s+(?:table\s+)?(?:"?public"?\s*\.\s*)?"?${table}"?\s+to\s+${roles}\s*;`, 'gi');
    const tous = [...sqlNu.matchAll(re)];
    return tous.length === 1 ? tous[0][1].split(',').map((c) => c.trim().replace(/"/g, '').toLowerCase()).filter(Boolean).sort() : null;
  };
  const COLONNES_PRO = {
    id: null,
    nom: 'le nom de votre profil', entreprise: 'celui de votre entreprise',
    metier: 'vos métiers', metiers: 'vos métiers', specialites: 'vos spécialités',
    experience_annees: 'vos années d’expérience',
    ville: 'votre commune', code_postal: 'son code postal', latitude: 'sa position', longitude: 'sa position',
    zone_km: 'votre zone d’intervention', horaires: 'vos horaires',
    bio: 'votre présentation', portfolio: 'vos réalisations',
    avatar_url: 'votre photo', banner_url: 'votre bannière',
    note_delais: 'vos notes', note_qualite: 'vos notes', note_tarif: 'vos notes',
    avis_count: 'votre nombre d’avis et d’abonnés', followers_count: 'votre nombre d’avis et d’abonnés',
    telephone: 'votre téléphone', email_pro: 'votre e-mail de contact',
    verifie: 'votre badge',
    assurance_valide: 'l’état et les dates de vos justificatifs et de leur vérification',
    assurance_expire: 'l’état et les dates de vos justificatifs et de leur vérification',
    kbis_valide: 'l’état et les dates de vos justificatifs et de leur vérification',
    kbis_maj: 'l’état et les dates de vos justificatifs et de leur vérification',
    rge: 'l’état et les dates de vos justificatifs et de leur vérification',
    rge_declare: 'l’état et les dates de vos justificatifs et de leur vérification',
    rge_expire: 'l’état et les dates de vos justificatifs et de leur vérification',
    verification_statut: 'l’état et les dates de vos justificatifs et de leur vérification',
    verifie_le: 'l’état et les dates de vos justificatifs et de leur vérification',
    kbis_url: 'l’adresse interne où chaque pièce est rangée ne permet pas de l’ouvrir',
    assurance_url: 'l’adresse interne où chaque pièce est rangée ne permet pas de l’ouvrir',
    rge_url: 'l’adresse interne où chaque pièce est rangée ne permet pas de l’ouvrir',
    agent_nom: 'le nom que vous donnez à votre agent',
  };
  const FERMEES_PRO = {
    verification_note: 'le motif d’un refus de vérification',
    badge_suspendu_le: 'la date d’une suspension du badge',
    demandes_vues_le: 'la date de votre dernière visite de l’onglet Demandes',
    agent_propositions: 'le nombre de fois où la fenêtre « nommez votre agent » vous a été proposée',
    siret: 'un ancien numéro SIRET saisi à la main',
    rge_numero: 'le numéro RGE que vous déclarez',
    code_insee: 'le code de votre commune utilisé par l’INSEE',
    created_at: 'la date de création de la fiche',
  };
  const COLONNES_USERS = { id: null, type: 'le type de compte', nom: 'le nom', avatar_url: 'la photo' };
  const ouvertesPro = listeGrant('professional_profiles', 'anon\\s*,\\s*authenticated');
  const attenduesPro = Object.keys(COLONNES_PRO).sort();
  verifier('fiche pro : la liste blanche de 53.9 est EXACTEMENT les colonnes que la section décrit (une colonne ouverte demain doit y être dite)',
    ouvertesPro && ouvertesPro.join(',') === attenduesPro.join(','),
    ouvertesPro ? `ouvertes non décrites : ${ouvertesPro.filter((c) => !COLONNES_PRO[c] && COLONNES_PRO[c] !== null).join(',') || '—'} ; décrites non ouvertes : ${attenduesPro.filter((c) => !ouvertesPro.includes(c)).join(',') || '—'}` : 'liste blanche introuvable (ou écrite deux fois)');
  const phrasesPro = Object.entries(COLONNES_PRO).filter(([, ph]) => ph && !section.includes(ph));
  verifier('…et chaque colonne ouverte a sa phrase dans la section', phrasesPro.length === 0,
    phrasesPro.map(([c, ph]) => `${c} (« ${ph} »)`).join(' | '));
  const huit = (/Huit informations de la fiche ne se lisent que par vous[^:]*:([^.]*)\./.exec(section) || [])[1] || '';
  const phrasesFermees = Object.entries(FERMEES_PRO).filter(([, ph]) => !huit.includes(ph));
  verifier('les huit colonnes fermées sont dites UNE par UNE dans la phrase « Huit informations… »',
    huit.length > 0 && phrasesFermees.length === 0 && Object.keys(FERMEES_PRO).length === 8,
    phrasesFermees.map(([c]) => c).join(', '));
  const fermeesHorsListe = Object.keys(FERMEES_PRO).filter((c) => ouvertesPro && ouvertesPro.includes(c));
  verifier('…et aucune n’est dans la liste blanche', fermeesHorsListe.length === 0, fermeesHorsListe.join(', '));
  const ouvertesUsers = listeGrant('users', 'authenticated');
  verifier('compte : la liste blanche de 18.1 est EXACTEMENT « le nom, la photo et le type de compte » (et l’identifiant)',
    ouvertesUsers && ouvertesUsers.join(',') === Object.keys(COLONNES_USERS).sort().join(','),
    ouvertesUsers ? ouvertesUsers.join(',') : 'liste blanche introuvable (ou écrite deux fois)');
  verifier('…et un visiteur n’a aucune colonne de `users` : aucun `grant select` à `anon` sur cette table',
    !new RegExp(String.raw`\bgrant\s+[^;]*\bon\s+(?:table\s+)?(?:"?public"?\s*\.\s*)?"?users"?\s+to\s+[^;]*\banon\b`, 'i').test(sqlNu));

  /* La vérité que l'étape M2 rend vraie, mot pour mot. */
  verifier('…la ville d’un particulier : par lui et les professionnels connectés, son code postal : par aucun autre',
    /La ville d’un particulier, sur son profil, ne se lit que par lui-même et par les professionnels connectés — sauf si l’un a bloqué l’autre ; son code postal et sa date d’inscription, par aucun autre utilisateur\./.test(section));
  verifier('…un visiteur sans compte ne voit aucun particulier',
    /Sans compte, un visiteur ne voit aucun particulier : ni son nom, ni sa photo, ni sa ville\./.test(section));
  verifier('…passer en compte professionnel rend public le nom du profil et la commune',
    section.includes('Passer en compte professionnel rend donc publics le nom de votre profil et votre commune.'));
  verifier('…être bloqué se sait : la section le dit, et renvoie aux conditions d’utilisation',
    section.includes('une personne que vous avez bloquée peut s’en apercevoir (« Bloquer quelqu’un », dans les conditions d’utilisation)')
    && CGU.some((b) => b.titre === 'Bloquer quelqu’un'));
  verifier('l’ancien SIRET saisi à la main n’est plus dit « lisible par l’interface publique »',
    !/interface publique/.test([...MENTIONS, ...CGU, ...CONFIDENTIALITE].map((b) => b.texte).join(' ')));
  verifier('VERSION est au moins celle de l’étape M2 du lot S-d (02/11/2026) : un changement de fond, sous une version nouvelle',
    VERSION >= '2026-11-02', `VERSION = ${VERSION}`);

  /* La phrase sous « Ville » d'un particulier, dans « Modifier mon profil » :
     dans la branche PARTICULIER (après « Votre nom »), entre le champ ville
     et « Téléphone », sans condition qui l'entoure. */
  const ecranEdit = readFileSync('src/screens/ProfilEditScreen.js', 'utf8').replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, '');
  const iNom = ecranEdit.indexOf('<Text style={s.label}>Votre nom</Text>');
  const iVille = ecranEdit.indexOf('<Text style={s.label}>Ville</Text>', iNom);
  const iTel = ecranEdit.indexOf('<Text style={s.label}>Téléphone</Text>', iVille);
  const entre = iNom > 0 && iVille > iNom && iTel > iVille ? ecranEdit.slice(iVille, iTel) : '';
  verifier('« Modifier mon profil » dit, sous la ville d’un particulier, qui la voit — dans SA branche, entre « Ville » et « Téléphone », sans condition',
    /<Text style=\{s\.aide\}>\s*Votre profil ne la montre qu'aux professionnels connectés\. La\s+commune d'une demande que vous publiez est lue par tous les\s+professionnels\.\s*<\/Text>/.test(entre)
    && !/&&|\?\s*\(|\?\s*</.test(entre)
    && !/\bestPro\b/.test(ecranEdit.slice(ecranEdit.lastIndexOf(') : (', iNom), iNom)));
}

/* ==================================================================
   ÉTAPE 2b-2 DU DEVIS (10/11/2026) — le n° de TVA déclaré sur
   l'honneur, à quel titre le client commande, le chantier neuf
   (cahier 2b-2, §4 et annexe A.7 ; sections 46, 48 et 49 de
   `schema.sql`, fonction Edge `tva`).

   Les passages réécrits sont gardés MOT POUR MOT : ils engagent, et une
   tournure qui glisse (« n'est gardé que si VIES… », « qu'aucune
   administration ne reconnaît », « Aucune vérification par un humain
   n'existe encore ») redeviendrait fausse sans bruit. Et chaque promesse
   est reliée à ce qui la tient :
     - la collecte des devis nomme CHAQUE colonne de `devis`, LUE DANS LE
       SCHÉMA (création et `alter table … add column`) : une colonne
       ajoutée demain sans sa place dans le texte fait rougir ;
     - les nombres que les textes disent (« trois contrôles », « en plus
       d'une heure », « quelques heures », « un jour ») sont comparés aux
       constantes de `tva.js` que la fonction Edge applique ;
     - « effacée si vous la retirez » et « reprend effet s'il le refuse de
       nouveau » sont comparés à ce que la fonction Edge écrit ;
     - aucun texte ne dit « certifié », et la phrase de la case
       (`DECLARATION_TVA`, qui dit « Je certifie… ») n'y est jamais
       recopiée : c'est l'entreprise qui s'engage, et la Licence Ouverte
       interdit de suggérer une caution.
   ================================================================== */
console.log('\nÉtape 2b-2 — la déclaration sur l’honneur, à quel titre, le chantier : les textes et ce qui les tient');
{
  const bloc = (liste, titre) => (liste.find((b) => b.titre === titre) || {}).texte || '';
  const sources = bloc(MENTIONS, 'Sources');
  const collecte = bloc(CONFIDENTIALITE, 'Ce que nous collectons');
  const pourquoi = bloc(CONFIDENTIALITE, 'Pourquoi, et sur quelle base');
  const decision = bloc(CONFIDENTIALITE, 'Une décision automatique, et comment la faire revoir');
  const combien = bloc(CONFIDENTIALITE, 'Combien de temps');
  const interdit = bloc(CGU, 'Ce qui est interdit');

  verifier('VERSION est au moins celle de l’étape 2b-2 (10/11/2026) : une collecte et une décision automatique nouvelles',
    VERSION >= '2026-11-10', `VERSION = ${VERSION}`);

  /* LES PASSAGES DE L'ANNEXE A.7, mot pour mot (P5 = oui). */
  const A7 = [
    ['Sources', sources, 'Un numéro de TVA que cette API ne publie pas, écrit par l’entreprise elle-même, est gardé si VIES, le service de la Commission européenne qui interroge l’administration fiscale de chaque pays, le reconnaît, et la date de ce contrôle l’accompagne ; sinon, seulement si l’entreprise déclare sur l’honneur, après un refus de VIES, ou après trois contrôles sans réponse, qu’il est celui que l’administration fiscale lui a attribué, et la date de cette déclaration l’accompagne.'],
    ['Ce que nous collectons (TVA)', collecte, 'et le numéro de TVA intracommunautaire que publie la DGFiP, s’il en existe un — sinon, celui que vous écrivez vous-même, et la date à laquelle VIES, le service de la Commission européenne, l’a reconnu — ou, s’il le refuse ou ne répond pas à trois contrôles, votre déclaration sur l’honneur, son texte et sa date.'],
    /* « Ce que nous collectons (devis) » a quitté cette liste à l'étape
       2b-3 (13/11/2026) : la phrase s'est allongée (la décennale, le moment
       du paiement, la réparation urgente d'une ligne), et elle est gardée
       mot pour mot, ENTIÈRE, par la section « Étape 2b-3 » plus bas — avec
       les réponses de 2b-2, qui en font toujours partie. */
    ['Pourquoi', pourquoi, 'Faire contrôler par VIES le numéro de TVA que vous écrivez, et le garder : exécution du contrat — c’est ce qui permet de l’imprimer sur vos devis — et intérêt légitime à ce qu’un devis ne porte pas un numéro que ni l’administration ne reconnaît, ni l’entreprise n’a déclaré sur l’honneur comme le sien. Garder votre déclaration sur l’honneur, son texte et sa date : exécution du contrat — c’est ce qui permet d’imprimer ce numéro sur vos devis — et intérêt légitime à garder la trace de votre engagement. Limiter le nombre de ces contrôles par compte : intérêt légitime, protéger le service et VIES contre les abus. Compter ceux auxquels VIES n’a pas répondu, pour vous proposer la déclaration sur l’honneur après trois : exécution du contrat.'],
    ['Combien de temps', combien, 'Le numéro de TVA que VIES a reconnu, et la date de ce contrôle, restent attachés à votre compte et partent avec lui ; de même votre déclaration sur l’honneur, son texte et sa date. Elle est effacée si vous la retirez, ou remplacée si un autre numéro prend sa place — un numéro que vous déclarez, ou que VIES reconnaît ; si VIES reconnaît ensuite ce même numéro, elle reste jointe à sa preuve, et reprend effet s’il le refuse de nouveau. Pour limiter les contrôles auprès de VIES, Opus compte ceux de chaque compte, et retient quelques heures qu’un numéro vient d’être refusé, et un jour que VIES n’a pas répondu pour lui, sous une empreinte qui ne laisse lire ni le compte ni le numéro ;'],
    ['Ce qui est interdit (P4)', interdit, 'Déclarer sur l’honneur un numéro de TVA qui n’est pas celui que l’administration fiscale a attribué à son entreprise : le compte peut être fermé.'],
  ];
  for (const [nom, texte, phrase] of A7) {
    verifier(`« ${nom} » porte, mot pour mot, le texte de l’annexe A.7`, texte.includes(phrase),
      `attendu : « ${phrase.slice(0, 120)}… »`);
  }

  /* LA PARTIE TVA DE « UNE DÉCISION AUTOMATIQUE », ENTIÈRE : de « Le numéro
     de TVA que vous écrivez » à « Enfin, » (la partie du badge). Une phrase
     glissée au milieu — « un humain peut revoir… », un délai — se voit.
     2c-3b-4b (plan v2 de la reprise, §E.2) : changé EN LE DÉCIDANT, le
     temps seulement — « et Opus ne vous laisse pas en valider un pour un
     particulier, ni pour un client qu’Opus traite comme tel » au lieu de
     « et, quand Opus permettra de remettre des devis, il ne vous laissera
     pas en remettre un… » : la base refuse déjà (OP030). */
  const DECISION_TVA = 'Le numéro de TVA que vous écrivez suit une autre règle, et c’est une règle d’Opus : Opus le fait contrôler par VIES, le service de la Commission européenne qui interroge l’administration fiscale française. S’il le reconnaît, Opus l’imprime sur vos devis. S’il le refuse, ou s’il ne répond pas à trois contrôles en plus d’une heure, vous pouvez déclarer sur l’honneur que ce numéro est celui que l’administration fiscale a attribué à votre entreprise : Opus garde cette déclaration, son texte et sa date, et imprime alors ce numéro sur vos devis. Cette déclaration vous engage. Opus contrôle la forme du numéro et qu’il désigne bien votre entreprise, mais pas qu’il vous a été attribué ; et personne chez Opus ne revoit les refus de VIES. Vous pouvez retirer votre déclaration tant que c’est elle qui fait imprimer ce numéro sur vos devis. Si VIES reconnaît ensuite ce même numéro, elle reste jointe à sa preuve et ne peut plus être retirée ; elle reprend effet s’il le refuse de nouveau, et vous pouvez alors la retirer. Tant que vous n’avez ni numéro reconnu ni déclaration, au régime réel de TVA, « Mon entreprise » vous signale qu’il manque une information pour vos devis à des particuliers, et Opus ne vous laisse pas en valider un pour un particulier, ni pour un client qu’Opus traite comme tel — une association, une copropriété, une société civile, ou une entreprise de 5 salariés au plus pour des travaux hors de son activité principale —, tant qu’elle manque. Votre service des impôts des entreprises peut activer ou corriger votre numéro auprès de l’administration fiscale, et vous pouvez le faire contrôler de nouveau, quelques heures après un refus. Si vous relevez en réalité de la franchise en base de TVA, choisissez-la dans « Mon entreprise » : ce numéro n’est alors pas demandé.';
  const iTva = decision.indexOf('Le numéro de TVA que vous écrivez');
  const iBadge = decision.indexOf(' Enfin, ', iTva);
  const partieTva = iTva >= 0 && iBadge > iTva ? decision.slice(iTva, iBadge) : '';
  verifier('« Une décision automatique » : la partie TVA est EXACTEMENT celle de l’annexe A.7 (porte de sortie, retrait, ce qu’Opus contrôle et ne contrôle pas)',
    partieTva === DECISION_TVA, partieTva || 'partie TVA introuvable (entre « Le numéro de TVA que vous écrivez » et « Enfin, »)');
  verifier('…et le recours humain reste dit pour le SIRET, avec la suspension du badge qui suit',
    /Cette décision peut toujours être revue par un humain/.test(decision) && decision.indexOf('Enfin, ') > iTva
    && /Aucun délai d’examen n’est promis\.$/.test(decision));

  /* LES PHRASES DEVENUES FAUSSES NE REVIENNENT PAS — partout. */
  const tousTextes2b2 = [...MENTIONS, ...CGU, ...CONFIDENTIALITE].map((b) => b.texte)
    .concat([CE_QUI_EST_GARDE, CE_QUI_RESTE_EN_LIGNE, CE_QUE_LA_SUPPRESSION_GARDE, EXCLUSIONS_DE_L_EXPORT, BORNES_DE_L_EXPORT])
    .join(' ');
  const FAUSSES = [
    /n’est gardé que si VIES/,
    /qu’aucune administration ne reconnaît/,
    /Aucune vérification par un humain n’existe encore/,
    /S’il ne le reconnaît pas, Opus ne l’imprime pas/,
    /ne le garde que si VIES le reconnaît/,
    /* « à tout moment » était faux (relecture du 10/11, T1) : une déclaration
       jointe à une preuve VIES du même numéro ne se retire pas. */
    /retirer votre déclaration à tout moment/,
  ];
  const revenues = FAUSSES.filter((m) => m.test(tousTextes2b2)).map(String);
  verifier('aucune phrase devenue fausse avec la déclaration ne revient (« gardé que si VIES », « aucune administration », « Aucune vérification par un humain », « ne l’imprime pas », « retirer votre déclaration à tout moment »)',
    revenues.length === 0, revenues.join(' · '));

  /* « CERTIFIÉ » NULLE PART, et LA CASE JAMAIS RECOPIÉE. */
  const { DECLARATION_TVA, SANS_REPONSE_TVA, REFUS_RETENU_MS } = await import('../src/lib/tva.js');
  /* …À UN MOT PRÈS, depuis 2b-6 (24/11/2026) : « certificat », la PIÈCE
     qu'un organisme délivre (le certificat d'un signe de qualité, cahier
     2b-6 §4), est permis — et lui seul. « Certifié », « je certifie »,
     « certification » restent refusés : c'est la case de la déclaration
     qui fait certifier l'artisan, jamais Opus (le motif est éprouvé dans
     la section du SIRET, plus haut, `CERTIFI`). */
  verifier('aucun texte légal ne dit « certifi… », sauf « certificat » (la pièce d’un organisme) (constantes servies aux écrans comprises)',
    !/certifi(?!cats?(?![\p{L}_]))/iu.test(tousTextes2b2));
  verifier('…et la phrase de la case (`DECLARATION_TVA`) n’y est jamais recopiée, ni sa fin',
    typeof DECLARATION_TVA === 'string' && DECLARATION_TVA.length > 40
    && !tousTextes2b2.includes(DECLARATION_TVA)
    && !tousTextes2b2.includes(DECLARATION_TVA.replace(/^Je certifie sur l’honneur que /, '')));

  /* LES NOMBRES DES TEXTES SONT CEUX QUE LA FONCTION EDGE APPLIQUE. */
  const HEURE = 60 * 60 * 1000;
  verifier('« trois contrôles … en plus d’une heure » et « un jour » : `SANS_REPONSE_TVA` vaut 3 contrôles, 1 heure, 24 heures',
    SANS_REPONSE_TVA && SANS_REPONSE_TVA.controles === 3 && SANS_REPONSE_TVA.ecart_ms === HEURE
    && SANS_REPONSE_TVA.fenetre_ms === 24 * HEURE,
    JSON.stringify(SANS_REPONSE_TVA));
  verifier('« quelques heures » après un refus : `REFUS_RETENU_MS` est de deux à douze heures',
    typeof REFUS_RETENU_MS === 'number' && REFUS_RETENU_MS >= 2 * HEURE && REFUS_RETENU_MS <= 12 * HEURE,
    String(REFUS_RETENU_MS));
  verifier('…et les trois passages qui la disent parlent tous de « trois contrôles » (Sources, collecte, décision)',
    [sources, collecte, decision].every((t) => /trois contrôles/.test(t)));

  /* « EFFACÉE SI VOUS LA RETIREZ », « REPREND EFFET S'IL LE REFUSE DE
     NOUVEAU » : ce que la fonction Edge écrit. Le retrait supprime SA
     ligne `declaration` et elle seule ; un refus de VIES fait renaître la
     déclaration jointe à une preuve VIES du même numéro, puis retire les
     preuves qui ne sont pas des déclarations. */
  const edgeTva = readFileSync('supabase/functions/tva/index.ts', 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  verifier('« effacée si vous la retirez » : `retirer` supprime la ligne `declaration` du compte, et elle seule — une déclaration jointe à une preuve VIES « ne peut plus être retirée »',
    /\.from\('preuves_tva'\)\s*\.delete\(\)\s*\.eq\('pro_id', moi\)\s*\.eq\('source', 'declaration'\)/.test(edgeTva));
  verifier('« reprend effet s’il le refuse de nouveau » : un refus fait renaître la déclaration (`source: \'declaration\'`), et le retrait du contrôle épargne les déclarations',
    /\.update\(\{\s*source: 'declaration',\s*vies_le: null\s*\}\)/.test(edgeTva)
    && /\.neq\('source', 'declaration'\)/.test(edgeTva));

  /* LA COLLECTE DES DEVIS SUIT LE SCHÉMA : chaque colonne de `devis` —
     création ET `alter table … add column` — est NOMMÉE dans la phrase
     des devis, ou TECHNIQUE, avec sa raison. */
  const schemaDevis = readFileSync('supabase/schema.sql', 'utf8')
    .replace(/--[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
  const corpsDevis = (schemaDevis.match(/create table if not exists public\.devis\s*\(([\s\S]*?)\n\);/) || [])[1] || '';
  const colonnesDevis = [...new Set([
    ...corpsDevis.split('\n').map((l) => (l.match(/^\s+([a-z_][a-z0-9_]*)\s+/) || [])[1])
      .filter((c) => c && !['constraint', 'references', 'primary', 'unique', 'check', 'foreign'].includes(c)),
    ...[...schemaDevis.matchAll(/alter table (?:only )?public\.devis\b([^;]*);/g)]
      .flatMap((m) => [...m[1].matchAll(/add column (?:if not exists )?([a-z_][a-z0-9_]*)/g)].map((x) => x[1])),
  ])];
  const NOMMEES_DEVIS = {
    objet: 'leur objet',
    lieu_adresse: 'le lieu',
    lieu_code_postal: 'le lieu',
    lieu_ville: 'le lieu',
    delai_execution: 'délai des travaux',
    retenue_garantie_centiemes: 'retenue de garantie',
    remise_centiemes: 'leur réduction',
    remise_centimes: 'leur réduction',
    remise_ht_centimes: 'leur réduction',
    acompte_centiemes: 'leur acompte',
    acompte_centimes: 'leur acompte',
    acompte_ttc_centimes: 'leur acompte',
    acompte_nature: 'leur acompte et sa nature',
    validite_jours: 'leur durée de validité',
    pour_qui: 'à quel titre le client commande',
    chantier_neuf_conso: 'si les travaux portent sur un bâtiment neuf ou une transformation importante',
    chantier_neuf_conso_le: 'la date à laquelle vous l’avez confirmé',
    chantier_neuf_tva: 's’ils font partie d’un chantier qui crée un bâtiment neuf, pour la TVA',
    /* 2b-3 (annexe A.7 du cahier 2b-3) : deux réponses de l'artisan sur le
       devis. La troisième, la réparation urgente, vit sur la LIGNE
       (`devis_lignes.urgence`) : la phrase la dit avec les lignes. */
    engage_decennale: 'si leurs travaux peuvent engager votre garantie décennale',
    acompte_a_la_signature: 'quand l’acompte ou les arrhes sont payés',
    /* 2b-4 (annexe A.6 du cahier 2b-4) : le prix du devis lui-même — vide
       (rien de dit), 0 (gratuit) ou un montant (payant). « s’ils sont
       gratuits ou payants » le nomme ; « et ce que coûte un devis payant »
       suit, dans la phrase que la section « Étape 2b-4 », plus bas, garde
       ENTIÈRE. Sans cette ligne, la colonne née en 49.4 quinquies fait
       rougir le contrôle ci-dessous (mesuré, cahier BASE-9 / ÉCRAN-7). */
    cout_devis_centimes: 's’ils sont gratuits ou payants',
    /* 2b-5 (cahier 2b-5 §4, 49.4 sexies) : les huit colonnes des déchets.
       La question a SES mots, ceux de l'écran ; la parenthèse est celle du
       cahier, chacun de ses quatre mots porte ses colonnes. Ce qui reste
       sur le chantier (`dechets_sur_place` : broyage, compostage) est ce
       que DEVIENNENT ces déchets — la tête de l'énumération le nomme ;
       « Aucun dépôt » (`dechets_sans_depot`) est une réponse à la rubrique
       des lieux (qu'il ne remplit que si le tri ne nomme aucune sorte, depuis
       la décision DROIT-R2 du 21/11 : la donnée reste une donnée des lieux). Les mots de la parenthèse sont cherchés AVEC leur
       ponctuation : « tri » seul se lirait dans un autre mot. */
    dechets_concerne: 's’il s’agit ou non de travaux sur un bâtiment ou de jardinage',
    dechets_quantite_milliemes: 'leurs déchets (quantité,',
    dechets_unite: 'leurs déchets (quantité,',
    dechets_flux: '(quantité, tri,',
    dechets_sur_place: 'ce que deviendront leurs déchets',
    dechets_lieux: ', lieux de dépôt,',
    dechets_sans_depot: ', lieux de dépôt,',
    dechets_cout_centimes: ', coût estimé)',
    /* 2b-6 (cahier 2b-6 §4, 49.4 septies) : les quatre colonnes de
       l'énergie, chacune avec ses mots dans le fragment du cahier, mot pour
       mot. La déclaration (`energie_sans_label`) se fait sur CE devis,
       travail par travail (décision P11) : « ceux pour lesquels vous
       déclarez » ; la sous-traitance est une réponse (`…_sous_traitance`,
       vide, « Non » ou « Oui ») puis un choix dans « Mes sous-traitants »
       (`…_sous_traitants`, des identifiants) : « et laquelle ». */
    energie_travaux: 'les travaux d’économies d’énergie ou d’énergie renouvelable qu’ils comportent',
    energie_sans_label: 'ceux pour lesquels vous déclarez ne pas détenir de label RGE',
    energie_sous_traitance: 'si une autre entreprise fera une partie ou la totalité de leurs travaux',
    energie_sous_traitants: 'de leurs travaux, et laquelle,',
    total_ht_centimes: 'leurs totaux',
    total_tva_centimes: 'leurs totaux',
    total_ttc_centimes: 'leurs totaux',
    total_ttc_options_centimes: 'leurs totaux',
    client_id: 'le client de votre carnet auquel ils sont rattachés',
    quote_request_id: 'la demande ou l’urgence d’où ils viennent',
    sos_request_id: 'la demande ou l’urgence d’où ils viennent',
    source: 'la demande ou l’urgence d’où ils viennent',
    /* 2c-3b-4b (plan v2 de la reprise, §E.2, V2-c) : les quatre colonnes de
       la validation (49.4 octies), que seule `valider_devis` pose — l'année
       et le rang FONT le numéro (`DEV-AAAA-NNNN`), la date est celle de la
       validation. Elles ont QUITTÉ `NOMMEES_QUAND_ON_VALIDERA` (déplacées,
       jamais laissées dans les deux : relecture CTL-6) : la phrase des
       devis les nomme désormais, avant son point. */
    annee: 'pour un devis validé, son numéro',
    rang: 'pour un devis validé, son numéro',
    numero: 'pour un devis validé, son numéro',
    remis_le: 'sa date de validation',
    /* 2c-5b, étape 6 (49.4 nonies) : les deux copies du devis remplacé,
       posées par la base (58.1). Elles ont QUITTÉ la liste d'attente
       `NOMMEES_AVEC_LA_VERSION` (déplacées, jamais laissées dans les deux) :
       la phrase des devis les nomme désormais, à sa fin. Chacune a SES mots. */
    remplace_numero: 'et, pour une nouvelle version, le numéro',
    remplace_jour: 'la date du devis auquel elle fait suite',
  };
  const TECHNIQUES_DEVIS = {
    id: 'un identifiant, qui ne dit rien de personne',
    pro_id: 'le compte lui-même, déjà nommé',
    /* 2c-3b-1 : deux états depuis la section 55 — « brouillon », et « remis »,
       que SEULE la validation de la base pose (l'écran dira « validé »). */
    statut: 'deux états, « brouillon » et « remis », que seule la validation de la base pose ; l’écran dira « validé »',
    generation: 'l’horloge qui garde les écritures tardives',
    created_at: 'une date technique',
    modifie_le: 'une date technique',
    pour_qui_client: 'le client pour lequel la réponse a été donnée : la fiche du carnet, déjà nommée',
    /* 2c-5b (49.4 nonies) : le lien d'une nouvelle version vers le devis
       qu'elle remplace — ce devis est nommé par son numéro et sa date
       (`remplace_numero`, `remplace_jour`, dans `NOMMEES_DEVIS`). */
    remplace_id: 'le lien vers ce devis, déjà nommé par son numéro',
  };
  /* LES DEUX COPIES DU DEVIS REMPLACÉ (2c-5b, 49.4 nonies). De l'étape 1 à
     l'étape 6 de 2c-5b, elles attendaient leur phrase dans
     `NOMMEES_AVEC_LA_VERSION`, une liste qui n'était juste que tant que la
     phrase n'y était pas. Ce jour est venu (étape 6, 30/12/2026) : la phrase
     des devis finit par « et, pour une nouvelle version, le numéro et la date
     du devis auquel elle fait suite », les deux clés sont DÉPLACÉES dans
     `NOMMEES_DEVIS`, et la liste d'attente a disparu avec elles — le procédé
     de `NOMMEES_QUAND_ON_VALIDERA` (2c-3b-1, puis 2c-3b-4b). LA GARDE reste
     une PROPRIÉTÉ, juste après celle des quatre colonnes de la validation. */
  const COLONNES_DU_DEVIS_REMPLACE = ['remplace_numero', 'remplace_jour'];
  /* LES QUATRE COLONNES DE LA VALIDATION (2c-3b-1, 49.4 octies) — l'année,
     le rang, le numéro et la date d'un devis validé. Jusqu'à 2c-3b-4b, elles
     vivaient dans `NOMMEES_QUAND_ON_VALIDERA`, « nommées plus tard, et
     seulement tant que rien ne valide » : aucun écran ne validait un devis,
     et le cahier 2c-3b rangeait leur phrase parmi les textes de 2c-3b-4b.
     Ce jour est venu (plan v2 de la reprise, §E.2 et §11 : l'étape E passe
     AVANT l'étape C, qui fait appeler `valider_devis` par l'application —
     V2-c) : la phrase des devis les nomme (« et, pour un devis validé, son
     numéro et sa date de validation »), et elles sont DÉPLACÉES dans
     `NOMMEES_DEVIS` — la liste d'attente a disparu avec elles. LA GARDE
     reste une PROPRIÉTÉ : les quatre sont des colonnes de `devis` lues dans
     le schéma, NOMMÉES, jamais classées techniques. */
  const COLONNES_DE_LA_VALIDATION = ['annee', 'rang', 'numero', 'remis_le'];
  verifier('les quatre colonnes de la validation (annee, rang, numero, remis_le) sont des colonnes de `devis`, NOMMÉES dans la '
    + 'phrase des devis (« son numéro et sa date de validation »), jamais techniques (2c-3b-4b, V2-c)',
  COLONNES_DE_LA_VALIDATION.every((c) => colonnesDevis.includes(c) && (c in NOMMEES_DEVIS) && !(c in TECHNIQUES_DEVIS)),
  COLONNES_DE_LA_VALIDATION.filter((c) => !colonnesDevis.includes(c) || !(c in NOMMEES_DEVIS) || (c in TECHNIQUES_DEVIS)).join(', '));
  const iPhraseDevis = collecte.indexOf('devis, en préparation ou validés');
  const phraseDevis2b2 = iPhraseDevis < 0 ? '' : collecte.slice(iPhraseDevis, collecte.indexOf('. ', iPhraseDevis));
  verifier('les deux copies du devis remplacé (remplace_numero, remplace_jour) sont des colonnes de `devis`, NOMMÉES dans la phrase des '
    + 'devis (« le numéro et la date du devis auquel elle fait suite »), jamais techniques ; le lien, `remplace_id`, est technique (2c-5b, étape 6)',
  COLONNES_DU_DEVIS_REMPLACE.every((c) => colonnesDevis.includes(c) && (c in NOMMEES_DEVIS) && !(c in TECHNIQUES_DEVIS))
    && colonnesDevis.includes('remplace_id') && ('remplace_id' in TECHNIQUES_DEVIS) && !('remplace_id' in NOMMEES_DEVIS),
  [...COLONNES_DU_DEVIS_REMPLACE, 'remplace_id'].filter((c) => !colonnesDevis.includes(c)
    || (c === 'remplace_id' ? !(c in TECHNIQUES_DEVIS) || (c in NOMMEES_DEVIS) : !(c in NOMMEES_DEVIS) || (c in TECHNIQUES_DEVIS))).join(', '));
  const sansPlaceDevis = colonnesDevis.filter((c) => !(c in NOMMEES_DEVIS) && !(c in TECHNIQUES_DEVIS));
  const absentesDevis = Object.entries(NOMMEES_DEVIS).filter(([c, mot]) => colonnesDevis.includes(c) && !phraseDevis2b2.includes(mot));
  verifier(`« Ce que nous collectons » nomme chaque colonne de \`devis\`, lue dans le schéma (${colonnesDevis.length} colonnes), dans la phrase des devis`,
    colonnesDevis.length >= 33 && sansPlaceDevis.length === 0 && absentesDevis.length === 0,
    colonnesDevis.length < 33
      ? `${colonnesDevis.length} colonnes lues : la table \`devis\` a changé de forme, ou ce contrôle a perdu sa cible`
      : [...sansPlaceDevis.map((c) => `\`${c}\` n’a de place ni dans le texte ni parmi les colonnes techniques`),
        ...absentesDevis.map(([c, mot]) => `« ${mot} » (\`${c}\`) manque`)].join(' · '));
}

/* ==================================================================
   ÉTAPE 2b-3 DU DEVIS (13/11/2026) — la réparation urgente d'une ligne,
   la garantie décennale d'un devis, le moment où l'acompte est payé
   (cahier 2b-3, §4 et annexe A.7 ; section 49 de `schema.sql` ; réponses
   du propriétaire du 12/11 : P1 = A, P2 = oui).

   Une seule phrase change, et elle est gardée MOT POUR MOT, ENTIÈRE —
   avec ce que 2a et 2b-2 y avaient mis : une donnée collectée qui n'est
   pas nommée n'est pas annoncée. Et ce qui la tient :
     - la phrase de 2b-3 garde son ORDRE : les deux réponses du devis
       avant « leurs lignes », la marque d'une ligne DANS « leurs lignes »
       (elle appartient à la ligne, pas au devis), et la base de postes
       toujours APRÈS (« devis, en préparation ou validés » — « devis en
       préparation » jusqu'à 2c-3b-4b — est l'ancre de plusieurs contrôles
       plus haut) ;
     - chaque colonne de `devis_lignes`, LUE DANS LE SCHÉMA (création et
       `alter table … add column`), est NOMMÉE dans la phrase des devis
       ou TECHNIQUE, avec sa raison : la marque d'urgence est née par un
       `add column`, une colonne ajoutée demain sans sa place fait rougir ;
     - « expressément » est dit, comme sur l'interrupteur (`LIBELLE_URGENCE`)
       et dans la loi (L. 221-28 8°) : le texte ne dit pas moins que l'écran ;
     - RIEN D'AUTRE ne bouge (cahier §4) : « Une décision automatique » ne
       parle ni de la décennale, ni de la réparation urgente, ni du moment
       du paiement — un motif dit à l'artisan ce qui manque à SON devis, il
       ne décide rien pour personne ; et aucun texte ne promet quoi que ce
       soit sur l'urgence ou l'attestation, puisque rien ne sort avant 2c ;
     - le vocabulaire (annexe B, points 19 et 20) : jamais une attestation
       « vérifiée », jamais « la loi l'exige », jamais « la rénovation n'est
       pas concernée ».
   ================================================================== */
console.log('\nÉtape 2b-3 — la réparation urgente, la décennale, le moment du paiement : les textes et ce qui les tient');
{
  const bloc = (liste, titre) => (liste.find((b) => b.titre === titre) || {}).texte || '';
  const collecte = bloc(CONFIDENTIALITE, 'Ce que nous collectons');
  const decision = bloc(CONFIDENTIALITE, 'Une décision automatique, et comment la faire revoir');

  verifier('VERSION est au moins celle de l’étape 2b-3 (13/11/2026) : une donnée nouvelle collectée pour les devis',
    VERSION >= '2026-11-13', `VERSION = ${VERSION}`);

  /* LE BLOC D'HISTOIRE DE 2b-3 dit les trois faits et la limite connue —
     cherché par son TITRE et non par la date (si le commit se fait un
     autre jour, la date change avec `VERSION`). */
  const sourceLegal2b3 = readFileSync('src/data/legal.js', 'utf8');
  const iHist = sourceLegal2b3.indexOf('LA RÉPARATION URGENTE, LA GARANTIE DÉCENNALE ET LE MOMENT OÙ');
  const histoire2b3 = iHist < 0 ? '' : sourceLegal2b3.slice(iHist, sourceLegal2b3.indexOf('*/', iHist));
  verifier('le bloc d’historique de 2b-3 nomme les trois faits (décennale, moment du paiement, réparation urgente) et la limite connue',
    /garantie\s+décennale/.test(histoire2b3) && /l'acompte ou les arrhes\s+sont payés/.test(histoire2b3)
    && /réparations urgentes expressément demandées par le client/.test(histoire2b3)
    && /LA MÊME LIMITE/.test(histoire2b3) && /ré-accepter/.test(histoire2b3) && /2019\/1150/.test(histoire2b3),
    histoire2b3 ? histoire2b3.slice(0, 160) : 'bloc introuvable (« LA RÉPARATION URGENTE, LA GARANTIE DÉCENNALE ET LE MOMENT OÙ »)');

  /* LA PHRASE DES DEVIS, ENTIÈRE, a quitté cette section à l'étape 2b-4
     (17/11/2026), comme celle de 2b-2 avait quitté la sienne à 2b-3 : elle
     s'est allongée (« s’ils sont gratuits ou payants, et ce que coûte un
     devis payant »), et elle est gardée mot pour mot, ENTIÈRE, par la
     section « Étape 2b-4 » plus bas — avec les réponses de 2b-3, qui en font
     toujours partie. L'ORDRE de 2b-3, lui, reste vérifié ici : l'insertion
     de 2b-4 vient avant « leurs lignes », elle ne le dérange pas. */
  const iDevis3 = collecte.indexOf('devis, en préparation ou validés');
  const iPostes3 = collecte.indexOf('base de postes', iDevis3);
  const iLignes3 = collecte.indexOf('leurs lignes', iDevis3);
  verifier('« Ce que nous collectons (devis) » garde l’ORDRE de 2b-3 : les deux réponses du devis avant « leurs lignes », la réparation urgente dans « leurs lignes », la base de postes après',
    iDevis3 >= 0 && iLignes3 > iDevis3 && iPostes3 > iLignes3
    && collecte.indexOf('garantie décennale', iDevis3) < iLignes3
    && collecte.indexOf('quand l’acompte ou les arrhes sont payés', iDevis3) < iLignes3
    && collecte.indexOf('réparation urgente', iDevis3) > iLignes3
    && collecte.indexOf('réparation urgente', iDevis3) < collecte.indexOf('leurs prix', iDevis3)
    && collecte.indexOf('leurs prix', iDevis3) < iPostes3);

  /* « EXPRESSÉMENT » : le texte ne dit pas moins que l'interrupteur. Le
     libellé de l'écran est lu dans `devis.js`, pas recopié ici. */
  const { LIBELLE_URGENCE } = await import('../src/lib/devis.js');
  verifier('…et « réparation urgente expressément demandée par le client » est le libellé de l’interrupteur (`LIBELLE_URGENCE`), sans un mot de moins',
    typeof LIBELLE_URGENCE === 'string' && /expressément/.test(LIBELLE_URGENCE)
    && collecte.includes(LIBELLE_URGENCE.charAt(0).toLowerCase() + LIBELLE_URGENCE.slice(1)),
    String(LIBELLE_URGENCE));

  /* CHAQUE COLONNE DE `devis_lignes`, lue dans le schéma, a sa place. */
  const schemaLignes = readFileSync('supabase/schema.sql', 'utf8')
    .replace(/--[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
  const corpsLignes = (schemaLignes.match(/create table if not exists public\.devis_lignes\s*\(([\s\S]*?)\n\);/) || [])[1] || '';
  const colonnesLignes = [...new Set([
    ...corpsLignes.split('\n').map((l) => (l.match(/^\s+([a-z_][a-z0-9_]*)\s+/) || [])[1])
      .filter((c) => c && !['constraint', 'references', 'primary', 'unique', 'check', 'foreign'].includes(c)),
    ...[...schemaLignes.matchAll(/alter table (?:only )?public\.devis_lignes\b([^;]*);/g)]
      .flatMap((m) => [...m[1].matchAll(/add column (?:if not exists )?([a-z_][a-z0-9_]*)/g)].map((x) => x[1])),
  ])];
  const NOMMEES_LIGNES = {
    /* Ce qu'une ligne DIT : « leurs lignes ». */
    type: 'leurs lignes',
    ordre: 'leurs lignes',
    designation: 'leurs lignes',
    quantite_milliemes: 'leurs lignes',
    unite: 'leurs lignes',
    taux_tva_centiemes: 'leurs lignes',
    offert: 'leurs lignes',
    main_oeuvre: 'leurs lignes',
    fourniture_non_comprise: 'leurs lignes',
    surface_sol_milliemes: 'leurs lignes',
    surface_murs_milliemes: 'leurs lignes',
    /* Ce qu'elle COÛTE : « leurs prix ». */
    prix_unitaire_centimes: 'leurs prix',
    total_centimes: 'leurs prix',
    /* 2b-3 : la marque, nommée en toutes lettres — elle retire un droit au
       client, et l'artisan doit savoir qu'elle est gardée. */
    urgence: 'si c’est une réparation urgente expressément demandée par le client',
  };
  const TECHNIQUES_LIGNES = {
    id: 'un identifiant, qui ne dit rien de personne',
    devis_id: 'le devis lui-même, déjà nommé',
    generation: 'l’horloge qui garde les écritures tardives',
    modifie_le: 'une date technique',
  };
  const iPhrase3 = collecte.indexOf('devis, en préparation ou validés');
  const phraseDevis2b3 = iPhrase3 < 0 ? '' : collecte.slice(iPhrase3, collecte.indexOf('. ', iPhrase3));
  const sansPlaceLignes = colonnesLignes.filter((c) => !(c in NOMMEES_LIGNES) && !(c in TECHNIQUES_LIGNES));
  const absentesLignes = Object.entries(NOMMEES_LIGNES).filter(([c, mot]) => colonnesLignes.includes(c) && !phraseDevis2b3.includes(mot));
  verifier(`« Ce que nous collectons » nomme chaque colonne de \`devis_lignes\`, lue dans le schéma (${colonnesLignes.length} colonnes), dans la phrase des devis`,
    colonnesLignes.length >= 18 && colonnesLignes.includes('urgence') && sansPlaceLignes.length === 0 && absentesLignes.length === 0,
    colonnesLignes.length < 18 || !colonnesLignes.includes('urgence')
      ? `${colonnesLignes.length} colonnes lues${colonnesLignes.includes('urgence') ? '' : ', sans `urgence`'} : la table \`devis_lignes\` a changé de forme, ou ce contrôle a perdu sa cible`
      : [...sansPlaceLignes.map((c) => `\`${c}\` n’a de place ni dans le texte ni parmi les colonnes techniques`),
        ...absentesLignes.map(([c, mot]) => `« ${mot} » (\`${c}\`) manque`)].join(' · '));

  /* RIEN D'AUTRE : aucune décision automatique nouvelle, aucune promesse. */
  verifier('« Une décision automatique » ne parle ni de la décennale, ni de la réparation urgente, ni du moment du paiement (un motif n’est pas une décision)',
    decision.length > 0 && !/décennale|réparation urgente|urgente|à la signature|8e jour|arrhes/i.test(decision));
  const tousTextes2b3 = [...MENTIONS, ...CGU, ...CONFIDENTIALITE].map((b) => b.texte)
    .concat([CE_QUI_EST_GARDE, CE_QUI_RESTE_EN_LIGNE, CE_QUE_LA_SUPPRESSION_GARDE, EXCLUSIONS_DE_L_EXPORT, BORNES_DE_L_EXPORT]);
  const occurrencesUrgente = tousTextes2b3.join(' ').split('réparation urgente').length - 1;
  verifier('« réparation urgente » n’apparaît qu’UNE fois dans les textes légaux : dans la collecte (aucune promesse avant 2c)',
    occurrencesUrgente === 1, `${occurrencesUrgente} occurrence(s)`);
  const avecDecennale = [...MENTIONS, ...CGU, ...CONFIDENTIALITE].filter((b) => /décennale/.test(b.texte)).map((b) => b.titre);
  verifier('…et « décennale » ne se lit que dans « Le badge vérifié » (les pièces) et dans la collecte',
    avecDecennale.length === 2 && avecDecennale.includes('Le badge vérifié') && avecDecennale.includes('Ce que nous collectons'),
    avecDecennale.join(' · '));
  verifier('aucun texte légal ne promet un délai de rétractation, ni son absence (rien ne s’imprime avant 2c)',
    !/rétractation/i.test(tousTextes2b3.join(' ')));

  /* LE VOCABULAIRE (annexe B, points 19 et 20). */
  const fautes = [];
  if (/attestations? (?:d.assurance |décennales? )?vérifiée/i.test(tousTextes2b3.join(' '))) fautes.push('une attestation « vérifiée »');
  if (/la loi l.exige/i.test(tousTextes2b3.join(' '))) fautes.push('« la loi l’exige »');
  if (/rénovation n.est pas concernée/i.test(tousTextes2b3.join(' '))) fautes.push('« la rénovation n’est pas concernée »');
  verifier('le vocabulaire : jamais une attestation « vérifiée », jamais « la loi l’exige », jamais « la rénovation n’est pas concernée »',
    fautes.length === 0, fautes.join(' · '));
}

/* ==================================================================
   ÉTAPE 2b-4 DU DEVIS (17/11/2026) — le prix du devis lui-même : gratuit
   ou payant, et ce que coûte un devis payant (cahier 2b-4, §4 et annexe
   A.6 ; section 49 de `schema.sql`, colonne `devis.cout_devis_centimes`,
   49.4 quinquies ; réponses du propriétaire du 16/11 : Q1 = trois étapes,
   Q2 = un point « par prudence », Q3 = pas pour l'instant).

   Une seule phrase change, et elle est gardée MOT POUR MOT, ENTIÈRE —
   avec ce que 2a, 2b-2 et 2b-3 y avaient mis : une donnée collectée qui
   n'est pas nommée n'est pas annoncée. Il n'en existe qu'UNE écriture (le
   cahier v1 en laissait deux possibles, « et leur prix » et « et ce que
   coûte un devis payant » : critiques BASE-9 et ÉCRAN-7). Et ce qui la
   tient :
     - la colonne est NOMMÉE (`NOMMEES_DEVIS`, section 2b-2 plus haut, qui
       lit les colonnes de `devis` DANS LE SCHÉMA) ; et ici, le schéma la
       range bien : sans cette vérification, une colonne retirée du schéma
       disparaîtrait de `NOMMEES_DEVIS` sans bruit, et le texte annoncerait
       une donnée que la base ne range pas ;
     - l'ORDRE : après « leur durée de validité », avant « à quel titre le
       client commande », donc avant « leurs lignes » ; « ce que coûte un
       devis payant » ne se lit jamais comme le prix des lignes, que
       « leurs prix et leurs totaux » nomme plus loin ;
     - « Vos tarifs et vos prix » ne change pas d'UN mot (son empreinte) :
       sa promesse sur « le prix de vos devis » devient vraie par l'ÉCRAN,
       jamais par la base. `coutDuDevisPropose` (devis.js) lit ce prix dans
       les tarifs que la saisie reçoit déjà, et il est FAIT TOURNER ici. Que
       `motifs_refus_remise` ne lise toujours pas `tarifs_pro`, c'est la
       liste fermée « tarifs » de la section des tarifs (plus haut) et la
       porte étroite de `verifier-emetteur` qui le tiennent — aucune des
       deux ne change à 2b-4 ;
     - RIEN D'AUTRE (cahier §4) : « Une décision automatique » ne parle pas
       du prix du devis — le point « Dites si le devis lui-même est gratuit
       ou payant » est un motif, pas une décision ; aucun texte ne promet la
       mention « gratuit » ou « payant » imprimée (rien ne sort avant 2c) ;
       aucun ne parle de services à la personne (réponse Q3) ni de déchets
       (2b-5), et le label RGE ne se lit que là où il se lisait avant (le
       RGE du devis est l'étape 2b-6). DEPUIS 2b-5 : la phrase ENTIÈRE et la
       moitié « déchets » de cette garde sont tenues par la section
       « Étape 2b-5 », plus bas ; ici restent le fragment de 2b-4, son
       ordre, et la moitié « services à la personne ».
   ================================================================== */
console.log('\nÉtape 2b-4 — le prix du devis lui-même : les textes et ce qui les tient');
{
  const { createHash } = await import('node:crypto');
  const plat = (t) => String(t || '').replace(/\s+/g, ' ').trim();
  const bloc = (liste, titre) => (liste.find((b) => b.titre === titre) || {}).texte || '';
  const collecte = bloc(CONFIDENTIALITE, 'Ce que nous collectons');
  const decision = bloc(CONFIDENTIALITE, 'Une décision automatique, et comment la faire revoir');
  const engagement = bloc(CGU, 'Vos tarifs et vos prix');

  /* UNE VERSION NOUVELLE : plus récente que celle de 2b-3, plutôt que « au
     moins la date de 2b-4 » — la propriété, c'est qu'une donnée collectée
     de plus ne se range jamais sous la version d'avant, quel que soit le
     jour du commit (« pas plus loin que le lendemain » est tenu plus haut). */
  verifier('VERSION est plus récente que celle de 2b-3 (13/11/2026) : une donnée nouvelle collectée pour les devis, sous une version nouvelle',
    VERSION > '2026-11-13', `VERSION = ${VERSION}`);

  /* LE BLOC D'HISTOIRE DE 2b-4, cherché par son TITRE (si le commit se fait
     un autre jour, la date change avec `VERSION`), et la version d'avant
     juste après lui : un bloc posé ailleurs ne dirait plus de quelle
     version il raconte le changement. */
  const sourceLegal2b4 = readFileSync('src/data/legal.js', 'utf8');
  const iHist4 = sourceLegal2b4.indexOf('LE PRIX DU DEVIS LUI-MÊME (étape 2b-4');
  const finHist4 = iHist4 < 0 ? -1 : sourceLegal2b4.indexOf('*/', iHist4);
  const histoire2b4 = finHist4 < 0 ? '' : plat(sourceLegal2b4.slice(iHist4, finHist4));
  const ATTENDUS_HISTOIRE = ["s'ils sont gratuits ou payants", 'ce que coûte un devis payant', "RIEN D'AUTRE",
    "« Vos tarifs et vos prix » ne change pas d'un mot", 'LA MÊME LIMITE', 'ré-accepter', '2019/1150'];
  verifier('le bloc d’historique de 2b-4 nomme le fait (gratuits ou payants, ce que coûte un devis payant), « RIEN D’AUTRE » (« Vos tarifs et vos prix » compris) et la limite connue',
    ATTENDUS_HISTOIRE.every((x) => histoire2b4.includes(x)),
    histoire2b4 ? ATTENDUS_HISTOIRE.filter((x) => !histoire2b4.includes(x)).map((x) => `« ${x} » manque`).join(' · ')
      : 'bloc introuvable (« LE PRIX DU DEVIS LUI-MÊME (étape 2b-4 »)');
  verifier('…et il est suivi de la version précédente, celle de 2b-3',
    finHist4 > 0 && sourceLegal2b4.slice(finHist4 + 2).trimStart().startsWith("/* VERSION PRÉCÉDENTE : '2026-11-13'. */"));

  /* LA PHRASE DES DEVIS, ENTIÈRE, a quitté cette section à l'étape 2b-5
     (21/11/2026), comme celle de 2b-3 avait quitté la sienne à 2b-4 : elle
     s'est allongée (« s’il s’agit ou non de travaux sur un bâtiment ou
     de jardinage, ce que deviendront leurs déchets (quantité, tri, lieux de
     dépôt, coût estimé) »), et elle est gardée mot pour mot, ENTIÈRE, par
     la section « Étape 2b-5 » plus bas — avec le prix du devis de 2b-4, qui
     en fait toujours partie. Ce qui reste ici : le FRAGMENT de 2b-4, en
     toutes lettres, et son ORDRE (l'insertion de 2b-5 vient après le
     moment du paiement, avant « leurs lignes » : elle ne le dérange pas). */
  const FRAGMENT_2B4 = 'leur durée de validité, s’ils sont gratuits ou payants, et ce que coûte un devis payant, à quel titre le client commande';
  verifier('« Ce que nous collectons (devis) » porte, mot pour mot, le fragment de 2b-4 (« s’ils sont gratuits ou payants, et ce que coûte un devis payant »), entre la validité et « à quel titre » — la phrase ENTIÈRE est gardée par la section 2b-5',
    collecte.includes(FRAGMENT_2B4), `attendu : « …${FRAGMENT_2B4}… »`);
  const iDevis4 = collecte.indexOf('devis, en préparation ou validés');
  const REPERES = ['leur durée de validité', 's’ils sont gratuits ou payants', 'et ce que coûte un devis payant',
    'à quel titre le client commande', 'leurs lignes', 'leurs prix et leurs totaux', 'base de postes'];
  const positions = REPERES.map((x) => collecte.indexOf(x, Math.max(0, iDevis4)));
  verifier('…dans l’ORDRE : après « leur durée de validité », avant « à quel titre le client commande » et « leurs lignes » — « ce que coûte un devis payant » ne se lit pas comme le prix des lignes',
    iDevis4 >= 0 && positions.every((p, k) => p > (k === 0 ? iDevis4 : positions[k - 1])),
    REPERES.map((x, k) => `${x} : ${positions[k]}`).join(' · '));

  /* LE SCHÉMA RANGE CE QUE LA PHRASE ANNONCE : `NOMMEES_DEVIS` (plus haut)
     ne juge une colonne que si le schéma la porte ; sans ceci, retirer la
     colonne du schéma laisserait la phrase annoncer une donnée qui n'existe
     pas, et tout resterait vert. */
  const schema2b4 = readFileSync('supabase/schema.sql', 'utf8')
    .replace(/--[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
  const colonne2b4 = [...schema2b4.matchAll(/alter table (?:only )?public\.devis\b([^;]*);/g)]
    .some((m) => /add column (?:if not exists )?cout_devis_centimes bigint\b/.test(m[1]));
  verifier('…et le schéma range bien ce qu’elle annonce : `devis.cout_devis_centimes bigint` (49.4 quinquies)',
    colonne2b4 && collecte.includes('s’ils sont gratuits ou payants'),
    colonne2b4 ? 'la phrase ne nomme pas le prix du devis' : 'la colonne est absente du schéma : la phrase annoncerait une donnée que la base ne range pas');

  /* « PAYANT » NE SE LIT QUE LÀ : deux fois, dans cette phrase de la
     collecte (« gratuits ou payants », « un devis payant »). Un « payant »
     de plus ailleurs serait une promesse que le cahier n'a pas décidée. */
  const tous2b4 = [...MENTIONS, ...CGU, ...CONFIDENTIALITE].map((b) => b.texte)
    .concat([CE_QUI_EST_GARDE, CE_QUI_RESTE_EN_LIGNE, CE_QUE_LA_SUPPRESSION_GARDE, EXCLUSIONS_DE_L_EXPORT, BORNES_DE_L_EXPORT]);
  const nbPayant = tous2b4.join(' ').split('payant').length - 1;
  verifier('« payant » ne se lit que dans la phrase des devis de la collecte, deux fois (« gratuits ou payants », « un devis payant »)',
    nbPayant === 2 && FRAGMENT_2B4.split('payant').length - 1 === 2, `${nbPayant} occurrence(s) dans les textes légaux`);

  /* « VOS TARIFS ET VOS PRIX » NE CHANGE PAS D'UN MOT (cahier §4) : son
     empreinte est celle de 2b-3, et la promesse du prix des devis y est. */
  const EMPREINTE_ENGAGEMENT = 'ce663c1785dd70a7fc1adea0745cd1b68730f339c92c034c4d8341e3f13069e4';
  const eEngagement = createHash('sha256').update(plat(engagement)).digest('hex');
  verifier('« Vos tarifs et vos prix » ne change pas d’UN mot à 2b-4 (empreinte de 2b-3) : sa promesse devient vraie par l’écran, pas par le texte',
    engagement.length > 0 && eEngagement === EMPREINTE_ENGAGEMENT
    && engagement.includes('et le prix de vos devis serviront à préparer vos devis'),
    `empreinte ${eEngagement} — si le changement est voulu : VERSION, historique, puis cette empreinte`);
  /* …ET LA PROMESSE EST TENUE PAR LE CODE : la carte « Conditions » propose
     le prix lu dans les tarifs (`coutDuDevisPropose`), et « Payant » ne
     reprend qu'un prix PAYANT (`coutAProposer` : jamais 0, critique
     ÉCRAN-2). Fait tourner, pas lu. */
  const { coutDuDevisPropose, coutAProposer } = await import('../src/lib/devis.js');
  const proposes = typeof coutDuDevisPropose === 'function' ? {
    payant: coutDuDevisPropose({ prix_devis_centimes: 3000 }),
    gratuit: coutDuDevisPropose({ prix_devis_centimes: 0 }),
    rien: coutDuDevisPropose(null),
  } : null;
  verifier('…et « le prix de vos devis serviront à préparer vos devis » est TENU : `coutDuDevisPropose` lit le prix dans les tarifs (30,00 € → payant, 0 → gratuit, aucune ligne → rien), et « Payant » ne reprend qu’un prix payant',
    proposes !== null && typeof coutAProposer === 'function'
    && proposes.payant.etat === 'payant' && proposes.payant.centimes === 3000
    && proposes.gratuit.etat === 'gratuit' && proposes.rien.etat === 'rien'
    && coutAProposer(proposes.payant) === 3000 && coutAProposer(proposes.gratuit) === null,
    JSON.stringify(proposes));

  /* RIEN D'AUTRE (cahier §4). */
  verifier('« Une décision automatique » ne parle pas du prix du devis : le point « gratuit ou payant » est un motif, pas une décision',
    decision.length > 0 && !/gratuit|payant|prix du devis|devis lui-même|coûte/i.test(decision));
  const propositionsDuPrix = tous2b4.flatMap((t) => t.split(/[.;:!?]\s+|\s+—\s+/))
    .filter((p) => /payant|gratuits ou/i.test(p));
  verifier('aucun texte ne promet la mention « gratuit » ou « payant » imprimée (rien ne sort avant 2c)',
    propositionsDuPrix.length > 0 && propositionsDuPrix.every((p) => !/imprim|mention|figur/i.test(p)),
    propositionsDuPrix.filter((p) => /imprim|mention|figur/i.test(p)).join(' | ') || 'aucune proposition ne nomme le prix du devis');
  /* LA GARDE EST SCINDÉE à l'étape 2b-5 (critique CTL-14 du cahier
     2b-5) : la moitié « services à la personne » reste ENTIÈRE (décision
     Q3 du 16/11 : pas pour l'instant) ; la moitié « déchets » est devenue
     « ne se lit QUE dans les deux fragments de la collecte », dans la
     section « Étape 2b-5 » plus bas. La supprimer d'un bloc aurait emporté
     la décision Q3 avec elle. */
  verifier('aucun texte ne parle de services à la personne (réponse Q3 : pas pour l’instant)',
    !tous2b4.some((t) => /services? à la personne/i.test(t)));
  /* LA GARDE « RGE » EST RÉCRITE à l'étape 2b-6 (24/11/2026), EN LE
     DÉCIDANT (cahier 2b-6 §4, critique CTL-15) : le RGE du devis est arrivé,
     et « Ce que nous collectons » le nomme désormais, dans ses deux
     fragments de 2b-6. Elle n'est ni retirée ni relâchée : HORS de cette
     section, le RGE ne se lit toujours que là où il se lisait avant 2b-4 —
     « Ce que les autres voient de vous », le numéro déclaré sur la fiche
     publique, que 2b-6 ne touche pas (décision T29). Que, DANS la
     collecte, il ne se lise QUE dans les deux fragments est tenu par la
     section « Étape 2b-6 », plus bas, sur le modèle de « déchet ». */
  const avecRge = [...MENTIONS, ...CGU, ...CONFIDENTIALITE].filter((b) => /\bRGE\b/.test(b.texte)).map((b) => b.titre)
    .filter((t) => t !== 'Ce que nous collectons');
  verifier('…et, hors de « Ce que nous collectons » (le RGE du devis, étape 2b-6), le label RGE ne se lit que là où il se lisait avant 2b-4 : « Ce que les autres voient de vous », le numéro déclaré sur la fiche',
    avecRge.length === 1 && avecRge[0] === 'Ce que les autres voient de vous', avecRge.join(' · ') || 'aucun');
}

/* ==================================================================
   ÉTAPE 2b-5 DU DEVIS (21/11/2026) — les déchets du chantier (cahier 2b-5
   §4 ; sections 46.2 bis et 49 de `schema.sql` : la table privée
   `emetteur_lieux_depot` et les huit colonnes `devis.dechets_*`, 49.4
   sexies ; décision Q4 = 1 du 17/11, réponses du propriétaire du 21/11).

   Deux phrases changent, et chacune reste UNE phrase :
     - celle de « Mon entreprise » nomme « vos lieux de dépôt des déchets
       (raison sociale, adresse, type d’installation) », AVANT « et vos
       tarifs », donc avant « Aucun écran d’Opus ne les montre » : c'est ce
       qui range les lieux dans cette promesse, et la base la tient (une
       seule politique, `est_mon_entreprise`, rien pour l'administration ni
       pour `anon`) ;
     - celle des devis nomme la question (« s’il s’agit ou non de travaux sur un
       bâtiment ou de jardinage », les mots de l'écran) et « ce que
       deviendront leurs déchets (quantité, tri, lieux de dépôt, coût
       estimé) », la parenthèse du cahier, AVANT « leurs lignes », comme
       2b-2 à 2b-4. Elle était gardée ici, MOT POUR MOT et ENTIÈRE : elle
       avait quitté la section 2b-4, comme celle de 2b-3 avait quitté la
       sienne — et depuis 2b-6 elle a quitté celle-ci à son tour : seul son
       FRAGMENT y reste, avec son ordre.
   Et ce qui la tient :
     - chaque colonne de `devis` (la liste `NOMMEES_DEVIS`, section 2b-2
       plus haut) ET chaque colonne de `emetteur_lieux_depot`, LUES DANS LE
       SCHÉMA, ont leurs mots ou une raison technique ; et le schéma range
       bien ce que les phrases annoncent (la table, les huit colonnes et
       leurs types) — sinon une colonne retirée du schéma disparaîtrait de
       la comparaison sans bruit, et le texte annoncerait une donnée que la
       base ne range pas ;
     - « déchet » ne se lit QUE dans ces deux fragments : la moitié
       « déchets » de la garde de 2b-4, scindée (critique CTL-14) — la
       moitié « services à la personne », elle, reste entière là-haut ;
     - RIEN D'AUTRE (cahier §4) : « Une décision automatique » ne parle
       pas des déchets — le point du rang 13 est un motif, pas une
       décision ; aucun texte ne promet que les déchets s'imprimeront (rien
       ne sort avant 2c) ; « Ce que les autres voient de vous » ne change
       pas d'un mot (son empreinte, plus haut ; la table s'y classe par une
       RAISON, dans `CLASSEMENT`) ; « Vos tarifs et vos prix » non plus
       (son empreinte, section 2b-4).
   ================================================================== */
console.log('\nÉtape 2b-5 — les déchets du chantier : les textes et ce qui les tient');
{
  const plat = (t) => String(t || '').replace(/\s+/g, ' ').trim();
  const bloc = (liste, titre) => (liste.find((b) => b.titre === titre) || {}).texte || '';
  const collecte = bloc(CONFIDENTIALITE, 'Ce que nous collectons');
  const decision = bloc(CONFIDENTIALITE, 'Une décision automatique, et comment la faire revoir');

  /* UNE VERSION NOUVELLE, plus récente que celle de 2b-4 : des données
     collectées de plus ne se rangent jamais sous la version d'avant (« pas
     plus loin que le lendemain » est tenu plus haut, section S-d). */
  verifier('VERSION est plus récente que celle de 2b-4 (17/11/2026) : des données nouvelles collectées (les lieux de dépôt, les déchets des devis), sous une version nouvelle',
    VERSION > '2026-11-17', `VERSION = ${VERSION}`);

  /* LE BLOC D'HISTOIRE DE 2b-5, cherché par son TITRE (la date change avec
     `VERSION` si le commit se fait un autre jour), suivi de la version
     d'avant : un bloc posé ailleurs ne dirait plus de quelle version il
     raconte le changement. */
  const sourceLegal2b5 = readFileSync('src/data/legal.js', 'utf8');
  const iHist5 = sourceLegal2b5.indexOf('LES DÉCHETS DU CHANTIER (étape 2b-5');
  const finHist5 = iHist5 < 0 ? -1 : sourceLegal2b5.indexOf('*/', iHist5);
  const histoire2b5 = finHist5 < 0 ? '' : plat(sourceLegal2b5.slice(iHist5, finHist5));
  const ATTENDUS_HISTOIRE = ['vos lieux de dépôt des déchets', 'raison sociale', "s'il s'agit ou non de travaux sur un bâtiment ou de jardinage",
    'ce que deviendront leurs déchets', 'le coût estimé', 'DROIT-R7', "RIEN D'AUTRE", "« Ce que les autres voient de vous » ne change pas d'un mot",
    '« Vos tarifs et vos prix » non plus', 'LA MÊME LIMITE', 'ré-accepter', '2019/1150'];
  verifier('le bloc d’historique de 2b-5 nomme les faits (les lieux de dépôt, la question, ce que deviendront les déchets, le coût estimé), « RIEN D’AUTRE » (les deux sections qui ne changent pas comprises) et la limite connue',
    ATTENDUS_HISTOIRE.every((x) => histoire2b5.includes(x)),
    histoire2b5 ? ATTENDUS_HISTOIRE.filter((x) => !histoire2b5.includes(x)).map((x) => `« ${x} » manque`).join(' · ')
      : 'bloc introuvable (« LES DÉCHETS DU CHANTIER (étape 2b-5 »)');
  verifier('…et il est suivi de la version précédente, celle de 2b-4',
    finHist5 > 0 && sourceLegal2b5.slice(finHist5 + 2).trimStart().startsWith("/* VERSION PRÉCÉDENTE : '2026-11-17'. */"));

  /* LA PHRASE DES DEVIS, ENTIÈRE, a quitté cette section à l'étape 2b-6
     (24/11/2026), comme celle de 2b-4 avait quitté la sienne à 2b-5 : elle
     s'est allongée (« les travaux d’économies d’énergie ou d’énergie
     renouvelable qu’ils comportent, ceux pour lesquels vous déclarez ne pas
     détenir de label RGE, et si une autre entreprise fera une partie ou la
     totalité de leurs travaux, et laquelle »), et elle est gardée mot pour
     mot, ENTIÈRE, par la section « Étape 2b-6 » plus bas — avec les déchets
     de 2b-5, qui en font toujours partie, et la vérification « UNE
     phrase ». Ce qui reste ici : le FRAGMENT de 2b-5, en toutes lettres,
     juste après le moment du paiement, et son ORDRE (l'insertion de 2b-6
     vient après les déchets, avant « leurs lignes » : elle ne le dérange
     pas). */
  const FRAGMENT_2B5 = 'quand l’acompte ou les arrhes sont payés, s’il s’agit ou non de travaux sur un bâtiment ou de jardinage, ce que deviendront leurs déchets (quantité, tri, lieux de dépôt, coût estimé), ';
  verifier('« Ce que nous collectons (devis) » porte, mot pour mot, le fragment de 2b-5 (la question, puis ce que deviendront les déchets), juste après le moment du paiement — la phrase ENTIÈRE est gardée par la section 2b-6',
    collecte.includes(FRAGMENT_2B5), `attendu : « …${FRAGMENT_2B5}… »`);
  const iDevis5 = collecte.indexOf('devis, en préparation ou validés');
  const REPERES = ['quand l’acompte ou les arrhes sont payés', 's’il s’agit ou non de travaux sur un bâtiment ou de jardinage',
    'ce que deviendront leurs déchets (quantité, tri, lieux de dépôt, coût estimé)', 'leurs lignes', 'leurs prix et leurs totaux', 'base de postes'];
  const positions = REPERES.map((x) => collecte.indexOf(x, Math.max(0, iDevis5)));
  verifier('…dans l’ORDRE : après le moment du paiement, la question puis ce que deviendront les déchets, avant « leurs lignes » — la base de postes toujours après',
    iDevis5 >= 0 && positions.every((p, k) => p > (k === 0 ? iDevis5 : positions[k - 1])),
    REPERES.map((x, k) => `${x} : ${positions[k]}`).join(' · '));

  /* LA QUESTION EST CELLE DE L'ÉCRAN : le texte ne la reformule pas — il
     en reprend les deux termes, lus dans `LES_DECHETS` (devis.js), pas
     recopiés ici. Si l'écran change de question (« Ces travaux
     produisent-ils des déchets ? », écartée par la réponse P1), le texte
     opposable doit changer avec lui. */
  const { LES_DECHETS } = await import('../src/lib/devis.js');
  /* `LES_DECHETS.question` est le BLOC de la question (sous-titre,
     question, pastilles, aide) ; la phrase posée est sa clé `question`. */
  const question = String((LES_DECHETS && LES_DECHETS.question && LES_DECHETS.question.question) || '');
  verifier('…et la question nommée est celle de l’écran (`LES_DECHETS.question.question` : « travaux sur un bâtiment », « jardinage »)',
    /travaux sur un bâtiment/.test(question) && /jardinage/.test(question)
    && collecte.includes('s’il s’agit ou non de travaux sur un bâtiment ou de jardinage'),
    question || '`LES_DECHETS.question` introuvable');

  /* LA PHRASE DE « MON ENTREPRISE » : les lieux AVANT « et vos tarifs »,
     donc avant la phrase des devis et avant « Aucun écran d’Opus ne les
     montre » — dont la promesse les couvre ainsi. */
  const FRAGMENT_LIEUX = 'vos lieux de dépôt des déchets (raison sociale, adresse, type d’installation)';
  const iPro5 = collecte.indexOf('Si vous êtes professionnel, pour vos devis');
  const ORDRE_LIEUX = [FRAGMENT_LIEUX, 'et vos tarifs (frais de déplacement', 'et vos devis, en préparation ou validés', 'Aucun écran d’Opus ne les montre'];
  const posLieux = ORDRE_LIEUX.map((x) => collecte.indexOf(x, Math.max(0, iPro5)));
  verifier('« Ce que nous collectons » nomme, mot pour mot, « vos lieux de dépôt des déchets (raison sociale, adresse, type d’installation) » dans la phrase de « Mon entreprise » : avant les tarifs, avant les devis, avant « Aucun écran d’Opus ne les montre »',
    iPro5 >= 0 && posLieux.every((p, k) => p > (k === 0 ? iPro5 : posLieux[k - 1]))
    && collecte.slice(iPro5, posLieux[0]).indexOf('. ') < 0,
    ORDRE_LIEUX.map((x, k) => `${x} : ${posLieux[k]}`).join(' · '));

  /* LE SCHÉMA RANGE CE QUE LES PHRASES ANNONCENT. */
  const schema2b5 = readFileSync('supabase/schema.sql', 'utf8')
    .replace(/--[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
  const COLONNES_2B5 = {
    dechets_concerne: 'boolean', dechets_quantite_milliemes: 'bigint', dechets_unite: 'text',
    dechets_flux: 'text[]', dechets_sur_place: 'text[]', dechets_lieux: 'uuid[]',
    dechets_sans_depot: 'boolean', dechets_cout_centimes: 'bigint',
  };
  const ajoutsDevis = [...schema2b5.matchAll(/alter table (?:only )?public\.devis\b([^;]*);/g)].map((m) => m[1]).join('\n');
  const manquentAuSchema = Object.entries(COLONNES_2B5).filter(([c, t]) =>
    !new RegExp(`add column (?:if not exists )?${c}\\s+${t.replace('[', '\\[').replace(']', '\\]')}(?![\\w\\[])`).test(ajoutsDevis));
  verifier('…et le schéma range bien ce que la phrase des devis annonce : les huit colonnes `devis.dechets_*` et leurs types (49.4 sexies)',
    manquentAuSchema.length === 0, manquentAuSchema.map(([c, t]) => `\`${c} ${t}\` absente`).join(' · ')
      + ' — la phrase annoncerait une donnée que la base ne range pas');

  /* CHAQUE COLONNE DE LA TABLE DES LIEUX, lue dans le schéma, a ses mots
     dans le fragment de « Mon entreprise », ou une raison technique. Une
     colonne posée demain sans sa place fait rougir : une donnée collectée
     qui n'est pas nommée n'est pas annoncée. */
  const corpsLieux = (schema2b5.match(/create table if not exists public\.emetteur_lieux_depot\s*\(([\s\S]*?)\n\);/) || [])[1] || '';
  const colonnesLieux = [...new Set([
    ...corpsLieux.split('\n').map((l) => (l.match(/^\s+([a-z_][a-z0-9_]*)\s+/) || [])[1])
      .filter((c) => c && !['constraint', 'references', 'primary', 'unique', 'check', 'foreign'].includes(c)),
    ...[...schema2b5.matchAll(/alter table (?:only )?public\.emetteur_lieux_depot\b([^;]*);/g)]
      .flatMap((m) => [...m[1].matchAll(/add column (?:if not exists )?([a-z_][a-z0-9_]*)/g)].map((x) => x[1])),
  ])];
  const NOMMEES_LIEUX = {
    raison_sociale: 'raison sociale',
    /* L'adresse d'un lieu, c'est sa rue, son code postal et sa commune. */
    adresse: 'adresse',
    code_postal: 'adresse',
    ville: 'adresse',
    /* La précision d'un type « autre » (« Autre installation autorisée
       (précisez) ») fait partie du type. */
    type_installation: 'type d’installation',
    libelle: 'type d’installation',
  };
  const TECHNIQUES_LIEUX = {
    id: 'un identifiant, qui ne dit rien de personne',
    pro_id: 'le compte lui-même, déjà nommé',
    created_at: 'une date technique, posée par la base',
  };
  const sansPlaceLieux = colonnesLieux.filter((c) => !(c in NOMMEES_LIEUX) && !(c in TECHNIQUES_LIEUX));
  const absentesLieux = Object.entries(NOMMEES_LIEUX).filter(([c, mot]) => colonnesLieux.includes(c) && !FRAGMENT_LIEUX.includes(mot));
  verifier(`« Ce que nous collectons » nomme chaque colonne de \`emetteur_lieux_depot\`, lue dans le schéma (${colonnesLieux.length} colonnes), dans le fragment des lieux`,
    colonnesLieux.length >= 8 && collecte.includes(FRAGMENT_LIEUX) && sansPlaceLieux.length === 0 && absentesLieux.length === 0,
    colonnesLieux.length < 8
      ? 'la table `emetteur_lieux_depot` est introuvable dans le schéma : ce contrôle a perdu sa cible'
      : [...sansPlaceLieux.map((c) => `\`${c}\` n’a de place ni dans le texte ni parmi les colonnes techniques`),
        ...absentesLieux.map(([c, mot]) => `« ${mot} » (\`${c}\`) manque`)].join(' · ') || 'le fragment des lieux manque à la collecte');

  /* « AUCUN ÉCRAN D’OPUS NE LES MONTRE À QUELQU’UN D’AUTRE QUE VOUS » EST
     TENU PAR LA BASE pour les lieux : dans TOUT le fichier, UNE politique,
     `to authenticated`, `est_mon_entreprise(pro_id)` des deux côtés, sans
     `true`, ni `est_admin`, ni `auth.uid()`, ni `anon` ; `anon` n'a aucun
     droit de table, et rien ne le lui rend. (`CLASSEMENT`, plus haut, tient
     la forme de la LECTURE ; ceci tient aussi l'écriture et les droits.) */
  const sqlLieux = schema2b5.replace(/"([a-z_][a-z0-9_]*)"/g, '$1');
  const politiquesLieux = [...sqlLieux.matchAll(/create\s+policy\s+(?:"[^"]+"|[a-z_][\w$]*)\s+on\s+(?:only\s+)?(?:public\s*\.\s*)?emetteur_lieux_depot\b[\s\S]*?;/gi)].map((m) => m[0]);
  const ouvertesLieux = politiquesLieux.filter((x) => !/\bto authenticated\b/.test(x) || /\bto (anon|public)\b/.test(x)
    || /\(\s*true\s*\)|\btrue\b|est_admin|auth\.uid\(\)/.test(x) || (x.match(/public\.est_mon_entreprise\(pro_id\)/g) || []).length !== 2);
  verifier(`…et la base les ferme à tout autre que leur titulaire : ${politiquesLieux.length} politique(s) sur \`emetteur_lieux_depot\` dans tout le fichier, `
    + 'par `est_mon_entreprise(pro_id)` en lecture comme en écriture, sans `true`, ni `est_admin`, ni `anon` — et `anon` n’a aucun droit de table',
  politiquesLieux.length === 1 && ouvertesLieux.length === 0
    && /revoke\s+all\s+on\s+public\.emetteur_lieux_depot\s+from\s+anon\s*;/i.test(sqlLieux)
    && !/grant\s+[^;]*\bon\s+(?:table\s+)?(?:public\s*\.\s*)?emetteur_lieux_depot\b[^;]*\bto\b[^;]*\b(anon|public)\b/i.test(sqlLieux),
  ouvertesLieux.map((x) => x.replace(/\s+/g, ' ').slice(0, 120)).join(' | ') || `${politiquesLieux.length} politique(s) au lieu de 1`);

  /* « DÉCHET » NE SE LIT QUE DANS LES DEUX FRAGMENTS (la moitié « déchets »
     de la garde de 2b-4, scindée) : retirés, il ne reste aucun « déchet »
     dans aucun texte légal — ni dans les CGU, ni dans « Une décision
     automatique », ni dans « Ce que les autres voient de vous ». Et
     exactement deux occurrences en tout : un « déchet » de plus ailleurs
     serait une promesse que le cahier n'a pas décidée. */
  const FRAGMENT_DECHETS = 'ce que deviendront leurs déchets (quantité, tri, lieux de dépôt, coût estimé)';
  const tous2b5 = [...MENTIONS, ...CGU, ...CONFIDENTIALITE].map((b) => b.texte)
    .concat([CE_QUI_EST_GARDE, CE_QUI_RESTE_EN_LIGNE, CE_QUE_LA_SUPPRESSION_GARDE, EXCLUSIONS_DE_L_EXPORT, BORNES_DE_L_EXPORT]);
  const nbDechets = tous2b5.join(' ').split(/déchet/i).length - 1;
  const restes = tous2b5.map((t) => t.split(FRAGMENT_LIEUX).join('').split(FRAGMENT_DECHETS).join(''))
    .filter((t) => /déchet/i.test(t));
  verifier('« déchet » ne se lit QUE dans les deux fragments de « Ce que nous collectons » (les lieux, la phrase des devis) — deux occurrences en tout',
    collecte.includes(FRAGMENT_LIEUX) && collecte.includes(FRAGMENT_DECHETS) && nbDechets === 2 && restes.length === 0,
    `${nbDechets} occurrence(s)${restes.length ? ` ; hors des fragments : ${restes.map((t) => t.slice(Math.max(0, t.search(/déchet/i) - 60), t.search(/déchet/i) + 60)).join(' | ')}` : ''}`);
  /* …et « lieu(x) de dépôt » non plus : la même règle, pour qu'une
     promesse sur les lieux ne naisse pas sans le mot « déchet ». */
  const restesDepot = tous2b5.map((t) => t.split(FRAGMENT_LIEUX).join('').split(FRAGMENT_DECHETS).join(''))
    .filter((t) => /lieux? de dépôt/i.test(t));
  verifier('…et « lieu(x) de dépôt » non plus, hors de ces deux fragments',
    restesDepot.length === 0, restesDepot.map((t) => t.slice(0, 80)).join(' | '));

  /* RIEN D'AUTRE (cahier §4). Le point du rang 13 est un motif : il dit à
     l'artisan ce qui manque à SON devis, il ne décide rien pour personne. */
  verifier('« Une décision automatique » ne parle pas des déchets ni des lieux de dépôt : le point du rang 13 est un motif, pas une décision',
    decision.length > 0 && !/déchet|dépôt|jardinage/i.test(decision));
  const propositionsDechets = tous2b5.flatMap((t) => t.split(/[.;:!?]\s+|\s+—\s+/))
    .filter((p) => /déchet/i.test(p));
  verifier('aucun texte ne promet que les déchets s’imprimeront sur le devis (rien ne sort avant 2c)',
    propositionsDechets.length > 0 && propositionsDechets.every((p) => !/imprim|mention|figur/i.test(p)),
    propositionsDechets.filter((p) => /imprim|mention|figur/i.test(p)).join(' | ') || 'aucune proposition ne nomme les déchets');
}

/* ==================================================================
   ÉTAPE 2b-6 DU DEVIS (24/11/2026) — le label RGE et les sous-traitants
   (cahier 2b-6 §4 ; sections 46.2 ter, 46.2 quater et 49 de `schema.sql` :
   les tables privées `emetteur_labels` et `emetteur_sous_traitants`, et les
   quatre colonnes `devis.energie_*`, 49.4 septies ; décisions du
   propriétaire du 23/11 — Q5, P1, P3 — et du 24/11 — P11 à P14).

   Ce qui change, et chaque phrase reste UNE phrase :
     - « Ce que nous collectons » : dans la phrase de « Mon entreprise »,
       « vos signes de qualité (label RGE : …) » et « vos sous-traitants
       (…) », après les lieux de dépôt (intacts) et avant « et vos tarifs »,
       donc avant « Aucun écran d’Opus ne les montre » ; dans la phrase des
       devis, ce que les devis disent de l'énergie, après les déchets et
       avant « leurs lignes » ; et la phrase des pièces lisibles par
       l'administration nomme les certificats et les justificatifs. La
       phrase des devis est gardée ici, MOT POUR MOT et ENTIÈRE : elle a
       quitté la section 2b-5, comme celle de 2b-4 avait quitté la sienne ;
     - « Vos documents professionnels » : les deux pièces nouvelles, et leur
       finalité, vos devis (critique DROIT-11) ;
     - « Combien de temps » : une pièce retirée d'une fiche reste dans
       l'espace privé jusqu'à la suppression du compte ;
     - « Les clients que vous enregistrez » : les sous-traitants, dans les
       DEUX branches ; dans la branche affichée, APRÈS la garantie, qui
       reste limitée au carnet et aux devis, et le texte le dit (la
       contradiction de DROIT-11) ;
     - « Ce qui est interdit » : la phrase (b) de la décision P14, MOT POUR
       MOT.
   Et ce qui la tient :
     - chaque colonne de `devis` (`NOMMEES_DEVIS`, section 2b-2 plus haut)
       ET chaque colonne des deux tables, LUES DANS LE SCHÉMA, ont leurs
       mots dans LEUR fragment, ou une raison technique ; et le schéma range
       bien ce que les phrases annoncent (les quatre colonnes et leurs
       types) ;
     - la base ferme les deux tables à tout autre que leur titulaire (une
       politique chacune, `est_mon_entreprise` des deux côtés, rien pour
       `anon`) — c'est ce qui rend vraie « Aucun écran d’Opus ne les
       montre » ; `CLASSEMENT`, plus haut, tient la forme de la lecture ;
     - « RGE » ne se lit QUE dans « Ce que les autres voient de vous » (la
       fiche publique, qui ne change pas : T29) et, dans « Ce que nous
       collectons », QUE dans les trois fragments de 2b-6 — la garde de 2b-4
       récrite EN LE DÉCIDANT (critique CTL-15), sur le modèle de
       « déchet » : la phrase de P14 ne dit pas « RGE », et ne l'exige pas ;
     - RIEN D'AUTRE (cahier §4, CTL-15) : « Une décision automatique » ne
       parle ni du label, ni d'un signe de qualité, ni d'un sous-traitant —
       le point du rang 14 est un motif, pas une décision ; aucun texte ne
       promet que le label, les sous-traitants ou leurs pièces
       s'imprimeront (rien ne sort avant 2c) ; aucun ne dit « certifié »,
       « agréé » ni « Reconnu garant de l'environnement » (T10).
   ================================================================== */
console.log('\nÉtape 2b-6 — le label RGE et les sous-traitants : les textes et ce qui les tient');
{
  const plat = (t) => String(t || '').replace(/\s+/g, ' ').trim();
  const bloc = (liste, titre) => (liste.find((b) => b.titre === titre) || {}).texte || '';
  const collecte = bloc(CONFIDENTIALITE, 'Ce que nous collectons');
  const decision = bloc(CONFIDENTIALITE, 'Une décision automatique, et comment la faire revoir');
  const documents = bloc(CONFIDENTIALITE, 'Vos documents professionnels');
  const combien = bloc(CONFIDENTIALITE, 'Combien de temps');
  const clients = bloc(CONFIDENTIALITE, 'Les clients que vous enregistrez');
  const interdit = bloc(CGU, 'Ce qui est interdit');

  /* UNE VERSION NOUVELLE, plus récente que celle de 2b-5. */
  verifier('VERSION est plus récente que celle de 2b-5 (21/11/2026) : des données nouvelles collectées (signes de qualité, sous-traitants, l’énergie des devis), sous une version nouvelle',
    VERSION > '2026-11-21', `VERSION = ${VERSION}`);

  /* LE BLOC D'HISTOIRE DE 2b-6, cherché par son TITRE, suivi de la version
     d'avant. */
  const sourceLegal2b6 = readFileSync('src/data/legal.js', 'utf8');
  const iHist6 = sourceLegal2b6.indexOf('LE LABEL RGE ET LES SOUS-TRAITANTS (étape 2b-6');
  const finHist6 = iHist6 < 0 ? -1 : sourceLegal2b6.indexOf('*/', iHist6);
  const histoire2b6 = finHist6 < 0 ? '' : plat(sourceLegal2b6.slice(iHist6, finHist6));
  const ATTENDUS_HISTOIRE = ['vos signes de qualité', 'vos sous-traitants', 'ne pas détenir de label RGE',
    'si une autre entreprise fera une partie ou la totalité', 'DES PIÈCES DE TIERS', '« Combien de temps »',
    '« Les clients que vous enregistrez »', 'elle dit elle-même ce qui vaut', 'DROIT6-11', '« Ce qui est interdit »',
    "RIEN D'AUTRE", "« Ce que les autres voient de vous » ne change pas d'un mot", '« Vos tarifs et vos prix » non plus',
    'LA MÊME LIMITE', 'ré-accepter', '2019/1150'];
  verifier('le bloc d’historique de 2b-6 nomme les faits (signes de qualité, sous-traitants, l’énergie des devis, les pièces de tiers, les sous-traitants dans « Les clients », l’interdiction), « RIEN D’AUTRE » et la limite connue',
    ATTENDUS_HISTOIRE.every((x) => histoire2b6.includes(x)),
    histoire2b6 ? ATTENDUS_HISTOIRE.filter((x) => !histoire2b6.includes(x)).map((x) => `« ${x} » manque`).join(' · ')
      : 'bloc introuvable (« LE LABEL RGE ET LES SOUS-TRAITANTS (étape 2b-6 »)');
  verifier('…et il est suivi de la version précédente, celle de 2b-5',
    finHist6 > 0 && sourceLegal2b6.slice(finHist6 + 2).trimStart().startsWith("/* VERSION PRÉCÉDENTE : '2026-11-21'. */"));

  /* LA PHRASE DES DEVIS, ENTIÈRE (2a, 2b-2, 2b-3, 2b-4, 2b-5 et 2b-6). Il
     n'en existe qu'UNE écriture : la changer se DÉCIDE — VERSION, son bloc
     d'historique, l'empreinte de « Ce que nous collectons » et cette
     constante, dans le même lot.
     2c-3b-4b (plan v2 de la reprise, §E.2, M-9 et V2-c) : décidé ainsi —
     « vos devis, en préparation ou validés, eux-mêmes », et la phrase finit
     par « et, pour un devis validé, son numéro et sa date de validation » :
     les quatre colonnes de la validation y sont nommées (`NOMMEES_DEVIS`). */
  const FRAGMENT_ENERGIE = 'les travaux d’économies d’énergie ou d’énergie renouvelable qu’ils comportent, ceux pour lesquels vous déclarez ne pas détenir de label RGE, et si une autre entreprise fera une partie ou la totalité de leurs travaux, et laquelle';
  const PHRASE_DEVIS = 'et vos devis, en préparation ou validés, eux-mêmes : leur objet, le lieu et le délai des travaux, une éventuelle retenue de garantie, leur réduction, leur acompte et sa nature, leur durée de validité, s’ils sont gratuits ou payants, et ce que coûte un devis payant, à quel titre le client commande, si les travaux portent sur un bâtiment neuf ou une transformation importante (et la date à laquelle vous l’avez confirmé), et s’ils font partie d’un chantier qui crée un bâtiment neuf, pour la TVA, si leurs travaux peuvent engager votre garantie décennale, quand l’acompte ou les arrhes sont payés, s’il s’agit ou non de travaux sur un bâtiment ou de jardinage, ce que deviendront leurs déchets (quantité, tri, lieux de dépôt, coût estimé), '
    + `${FRAGMENT_ENERGIE}, leurs lignes — et, pour chacune, si c’est une réparation urgente expressément demandée par le client —, leurs prix et leurs totaux, le client de votre carnet auquel ils sont rattachés et, s’il y a lieu, la demande ou l’urgence d’où ils viennent, `
    + 'et, pour un devis validé, son numéro et sa date de validation, '
    /* 2c-5a (cahier 2c-5 v2 §6.1, Q2 = A), CHANGÉE EN LE DISANT : la
       réponse notée, à la fin, avant le point — la phrase reste UNE phrase. */
    + 'et, si vous la notez, la réponse de votre client à un devis validé (accepté, refusé, ou des modifications demandées), le jour où vous avez eu son accord et de quelle façon, et la date à laquelle Opus a enregistré votre note, '
    /* 2c-5b (cahier 2c-5 v2 §6.1 ; plan 2c-5b, étape 6), CHANGÉE EN LE
       DISANT : les deux copies du devis remplacé, après la réponse notée et
       avant le point — la phrase reste UNE phrase. */
    + 'et, pour une nouvelle version, le numéro et la date du devis auquel elle fait suite.';
  verifier('« Ce que nous collectons (devis) » porte, mot pour mot et ENTIÈRE, la phrase des devis (2a, 2b-2 à 2b-6, le numéro et la date de validation de 2c-3b-4b, la réponse notée de 2c-5a, et le devis remplacé de 2c-5b)',
    collecte.includes(PHRASE_DEVIS), `attendu : « …${PHRASE_DEVIS.slice(720, 980)}… »`);
  /* …UNE phrase : `NOMMEES_DEVIS` (section 2b-2) la découpe de « devis, en
     préparation ou validés » au point suivant ; un point au milieu en
     couperait la fin, et les colonnes nommées après lui seraient déclarées
     absentes. Depuis 2c-3b-4b, elle finit par « sa date de validation » :
     c'est là que les quatre colonnes de la validation sont nommées. */
  /* 2c-5a, CHANGÉ EN LE DISANT : la phrase finit désormais par la réponse
     notée (« … la date à laquelle Opus a enregistré votre note ») ; « son
     numéro et sa date de validation » reste JUSTE avant elle.
     2c-5b, CHANGÉ EN LE DISANT : elle finit désormais par le devis remplacé
     (« … le numéro et la date du devis auquel elle fait suite »), JUSTE après
     la réponse notée. */
  verifier('…et elle reste UNE phrase (aucun « . » avant sa fin) : la découpe de `NOMMEES_DEVIS` va jusqu’à « le numéro et la date du devis auquel elle fait suite », après la réponse notée et « son numéro et sa date de validation »',
    PHRASE_DEVIS.indexOf('. ') < 0 && PHRASE_DEVIS.endsWith('d’où ils viennent, et, pour un devis validé, son numéro et sa date de validation, et, si vous la notez, la réponse de votre client à un devis validé (accepté, refusé, ou des modifications demandées), le jour où vous avez eu son accord et de quelle façon, et la date à laquelle Opus a enregistré votre note, et, pour une nouvelle version, le numéro et la date du devis auquel elle fait suite.'));
  const iDevis6 = collecte.indexOf('devis, en préparation ou validés');
  const REPERES = ['ce que deviendront leurs déchets (quantité, tri, lieux de dépôt, coût estimé)', FRAGMENT_ENERGIE,
    'leurs lignes', 'leurs prix et leurs totaux', 'base de postes'];
  const positions = REPERES.map((x) => collecte.indexOf(x, Math.max(0, iDevis6)));
  verifier('…dans l’ORDRE : l’énergie juste après les déchets, avant « leurs lignes » — la base de postes toujours après',
    iDevis6 >= 0 && positions.every((p, k) => p > (k === 0 ? iDevis6 : positions[k - 1]))
    && collecte.includes(`coût estimé), ${FRAGMENT_ENERGIE}, leurs lignes`),
    REPERES.map((x, k) => `${x.slice(0, 40)} : ${positions[k]}`).join(' · '));

  /* LA PHRASE DE « MON ENTREPRISE » : les signes de qualité puis les
     sous-traitants, JUSTE après les lieux de dépôt (dont le fragment reste
     intact) et juste avant « et vos tarifs » — donc avant les devis et
     avant « Aucun écran d’Opus ne les montre », dont la promesse les couvre. */
  const FRAGMENT_LIEUX = 'vos lieux de dépôt des déchets (raison sociale, adresse, type d’installation)';
  const FRAGMENT_SIGNES = 'vos signes de qualité (label RGE : l’organisme, l’intitulé, le numéro, les travaux couverts, la date de fin et le certificat)';
  const FRAGMENT_ST = 'vos sous-traitants (nom ou raison sociale, numéro SIRET, s’ils détiennent un label RGE, pour quels travaux, jusqu’à quand, et leur justificatif)';
  const iPro6 = collecte.indexOf('Si vous êtes professionnel, pour vos devis');
  /* M2 (05/12/2026, cahier M2 §6.4) : la présentation et le logo
     s'insèrent ENTRE les sous-traitants et « et vos tarifs » — la règle
     d'ici est récrite EN LE DISANT : les signes et les sous-traitants
     restent juste après les lieux, et le fragment de M2 (gardé mot pour mot
     par la section « Étape M2 ») les sépare des tarifs. */
  const FRAGMENT_M2_ICI = 'la présentation choisie pour vos devis et votre logo si vous en envoyez un';
  const enchaine = `${FRAGMENT_LIEUX}, ${FRAGMENT_SIGNES}, ${FRAGMENT_ST}, ${FRAGMENT_M2_ICI}, et vos tarifs (frais de déplacement`;
  const iEnchaine = collecte.indexOf(enchaine);
  const iAucunEcran = collecte.indexOf('Aucun écran d’Opus ne les montre');
  verifier('« Ce que nous collectons » nomme, mot pour mot, les signes de qualité puis les sous-traitants dans la phrase de « Mon entreprise » : juste après les lieux de dépôt (intacts), juste avant « et vos tarifs », donc avant « Aucun écran d’Opus ne les montre »',
    iPro6 >= 0 && iEnchaine > iPro6 && collecte.slice(iPro6, iEnchaine).indexOf('. ') < 0
    && iAucunEcran > iEnchaine && collecte.indexOf('et vos devis, en préparation ou validés') > iEnchaine,
    `attendu : « …${enchaine}… »`);

  /* LES PIÈCES LISIBLES PAR L'ADMINISTRATION (cahier §4, DROIT-11) : la
     phrase des attestations nomme aussi les certificats et les
     justificatifs, et elle vient APRÈS « Aucun écran d’Opus ne les
     montre », qu'elle corrige pour les pièces. */
  const ADMIN_PIECES = 'Les attestations jointes, les certificats de vos signes de qualité et les justificatifs de vos sous-traitants, comme vos autres documents professionnels, sont aussi lisibles par l’administration d’Opus.';
  verifier('…et la phrase des pièces lisibles par l’administration nomme, mot pour mot, les certificats et les justificatifs, après « Aucun écran d’Opus ne les montre »',
    collecte.indexOf(ADMIN_PIECES) > iAucunEcran && iAucunEcran > 0, `attendu : « ${ADMIN_PIECES} »`);

  /* LE SCHÉMA RANGE CE QUE LES PHRASES ANNONCENT. */
  const schema2b6 = readFileSync('supabase/schema.sql', 'utf8')
    .replace(/--[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
  const COLONNES_2B6 = {
    energie_travaux: 'text[]', energie_sans_label: 'text[]',
    energie_sous_traitance: 'boolean', energie_sous_traitants: 'uuid[]',
  };
  const ajoutsDevis6 = [...schema2b6.matchAll(/alter table (?:only )?public\.devis\b([^;]*);/g)].map((m) => m[1]).join('\n');
  const manquentAuSchema6 = Object.entries(COLONNES_2B6).filter(([c, t]) =>
    !new RegExp(`add column (?:if not exists )?${c}\\s+${t.replace('[', '\\[').replace(']', '\\]')}(?![\\w\\[])`).test(ajoutsDevis6));
  verifier('…et le schéma range bien ce que la phrase des devis annonce : les quatre colonnes `devis.energie_*` et leurs types (49.4 septies)',
    manquentAuSchema6.length === 0, manquentAuSchema6.map(([c, t]) => `\`${c} ${t}\` absente`).join(' · ')
      + ' — la phrase annoncerait une donnée que la base ne range pas');

  /* CHAQUE COLONNE DES DEUX TABLES, lue dans le schéma, a ses mots dans
     SON fragment (pas ailleurs dans la collecte : « le numéro » se lit
     partout), ou une raison technique. Le modèle des lieux. */
  const colonnesDe = (table) => {
    const corps = (schema2b6.match(new RegExp(`create table if not exists public\\.${table}\\s*\\(([\\s\\S]*?)\\n\\);`)) || [])[1] || '';
    return [...new Set([
      ...corps.split('\n').map((l) => (l.match(/^\s+([a-z_][a-z0-9_]*)\s+/) || [])[1])
        .filter((c) => c && !['constraint', 'references', 'primary', 'unique', 'check', 'foreign'].includes(c)),
      ...[...schema2b6.matchAll(new RegExp(`alter table (?:only )?public\\.${table}\\b([^;]*);`, 'g'))]
        .flatMap((m) => [...m[1].matchAll(/add column (?:if not exists )?([a-z_][a-z0-9_]*)/g)].map((x) => x[1])),
    ])];
  };
  const TECHNIQUES_2B6 = {
    id: 'un identifiant, qui ne dit rien de personne',
    pro_id: 'le compte lui-même, déjà nommé',
    created_at: 'une date technique, posée par la base',
  };
  const TABLES_2B6 = [
    ['emetteur_labels', FRAGMENT_SIGNES, {
      organisme: 'l’organisme', intitule: 'l’intitulé',
      /* Le numéro du certificat, facultatif. */
      reference: 'le numéro',
      categories: 'les travaux couverts', valide_jusquau: 'la date de fin',
      justificatif_chemin: 'le certificat',
    }],
    ['emetteur_sous_traitants', FRAGMENT_ST, {
      raison_sociale: 'nom ou raison sociale', siret: 'numéro SIRET',
      label_detient: 's’ils détiennent un label RGE', label_categories: 'pour quels travaux',
      label_valide_jusquau: 'jusqu’à quand', label_justificatif_chemin: 'leur justificatif',
    }],
  ];
  for (const [table, fragment, nommees] of TABLES_2B6) {
    const colonnes = colonnesDe(table);
    const sansPlace = colonnes.filter((c) => !(c in nommees) && !(c in TECHNIQUES_2B6));
    const absentes = Object.entries(nommees).filter(([c, mot]) => colonnes.includes(c) && !fragment.includes(mot));
    verifier(`« Ce que nous collectons » nomme chaque colonne de \`${table}\`, lue dans le schéma (${colonnes.length} colonnes), dans SON fragment`,
      colonnes.length >= 9 && collecte.includes(fragment) && sansPlace.length === 0 && absentes.length === 0,
      colonnes.length < 9
        ? `la table \`${table}\` est introuvable dans le schéma : ce contrôle a perdu sa cible`
        : [...sansPlace.map((c) => `\`${c}\` n’a de place ni dans le texte ni parmi les colonnes techniques`),
          ...absentes.map(([c, mot]) => `« ${mot} » (\`${c}\`) manque`)].join(' · ') || 'le fragment manque à la collecte');
  }

  /* « AUCUN ÉCRAN D’OPUS NE LES MONTRE À QUELQU’UN D’AUTRE QUE VOUS » EST
     TENU PAR LA BASE pour les deux tables — le modèle des lieux : dans
     TOUT le fichier, UNE politique chacune, `to authenticated`,
     `est_mon_entreprise(pro_id)` des deux côtés, sans `true`, ni
     `est_admin`, ni `auth.uid()`, ni `anon` ; `anon` n'a aucun droit de
     table, et rien ne le lui rend. */
  const sql6 = schema2b6.replace(/"([a-z_][a-z0-9_]*)"/g, '$1');
  for (const [table] of TABLES_2B6) {
    const politiques = [...sql6.matchAll(new RegExp(String.raw`create\s+policy\s+(?:"[^"]+"|[a-z_][\w$]*)\s+on\s+(?:only\s+)?(?:public\s*\.\s*)?${table}\b[\s\S]*?;`, 'gi'))].map((m) => m[0]);
    const ouvertes = politiques.filter((x) => !/\bto authenticated\b/.test(x) || /\bto (anon|public)\b/.test(x)
      || /\(\s*true\s*\)|\btrue\b|est_admin|auth\.uid\(\)/.test(x) || (x.match(/public\.est_mon_entreprise\(pro_id\)/g) || []).length !== 2);
    verifier(`…et la base ferme \`${table}\` à tout autre que son titulaire : ${politiques.length} politique(s) dans tout le fichier, `
      + 'par `est_mon_entreprise(pro_id)` en lecture comme en écriture, sans `true`, ni `est_admin`, ni `anon` — et `anon` n’a aucun droit de table',
    politiques.length === 1 && ouvertes.length === 0
      && new RegExp(String.raw`revoke\s+all\s+on\s+public\.${table}\s+from\s+anon\s*;`, 'i').test(sql6)
      && !new RegExp(String.raw`grant\s+[^;]*\bon\s+(?:table\s+)?(?:public\s*\.\s*)?${table}\b[^;]*\bto\b[^;]*\b(anon|public)\b`, 'i').test(sql6),
    ouvertes.map((x) => x.replace(/\s+/g, ' ').slice(0, 120)).join(' | ') || `${politiques.length} politique(s) au lieu de 1`);
  }

  /* « VOS DOCUMENTS PROFESSIONNELS » (cahier §4, DROIT-11) : les deux
     pièces nouvelles dans la liste de l'espace privé, et leur finalité —
     accompagner vos devis. */
  verifier('« Vos documents professionnels » range dans l’espace PRIVÉ les certificats de vos signes de qualité et les justificatifs de vos sous-traitants, et leur donne la finalité de l’attestation : accompagner vos devis',
    documents.includes('l’attestation d’assurance, les certificats de vos signes de qualité et les justificatifs de vos sous-traitants sont rangés dans un espace PRIVÉ, lisible par vous et par l’administration d’Opus seulement')
    /* Relecture DROIT6-4 : DEUX phrases de finalité, celle des pièces du
       profil (le badge, une demande d'ouverture) et celle des pièces de
       « Mon entreprise » (vos devis) — une énumération collective prêtait
       au justificatif d'un sous-traitant une finalité qu'il n'a pas. */
    && documents.includes('Les pièces de votre profil (le Kbis ou l’extrait d’immatriculation, l’attestation d’assurance) servent au contrôle du badge vérifié et à l’examen d’une demande d’ouverture de compte professionnel')
    && documents.includes('L’attestation d’assurance, les certificats de vos signes de qualité et les justificatifs de vos sous-traitants que vous joignez dans « Mon entreprise » servent à accompagner vos devis.')
    && !/certificats[^.]*badge|justificatifs de vos sous-traitants[^.]*badge/.test(documents),
    documents.slice(0, 200));

  /* « COMBIEN DE TEMPS » : une pièce retirée d'une fiche reste (aucun
     client ne retire un fichier de `documents`, lot S-a). Vrai aussi des
     attestations, que les textes taisaient. */
  /* M2 (05/12/2026, cahier M2 §6.4, 3) : la phrase est élargie au logo,
     EN LE DISANT — « et un logo retiré ou remplacé, restent » ; la section
     « Étape M2 » la garde aussi. Puis récrite par la relecture du 05/12
     (ECR-5) : un logo ENVOYÉ SANS ÊTRE ENREGISTRÉ (l'envoi parti, la colonne
     non ; « Ne pas garder » ensuite) reste lui aussi, et la phrase ne le
     disait pas. */
  const PIECE_RETIREE = 'Un certificat, un justificatif, une attestation ou un logo qui ne sert plus — retiré d’une fiche, remplacé, ou envoyé sans être enregistré — reste dans votre espace privé jusqu’à la suppression de votre compte.';
  verifier('« Combien de temps » dit, mot pour mot, qu’un certificat, un justificatif, une attestation ou un logo qui ne sert plus — retiré d’une fiche, remplacé, ou envoyé sans être enregistré (ECR-5) — reste dans l’espace privé jusqu’à la suppression du compte',
    combien.includes(PIECE_RETIREE), `attendu : « ${PIECE_RETIREE} »`);

  /* « LES CLIENTS QUE VOUS ENREGISTREZ » : la phrase des sous-traitants
     dans les DEUX branches (l'autre est FAITE TOURNER sur une copie de
     `legal.js`, drapeau basculé, comme au lot P) ; et dans la branche qui
     porte la garantie, la phrase vient APRÈS elle, la garantie ne nomme
     pas les sous-traitants, et la phrase qui suit la dit limitée au carnet
     et aux devis (la contradiction de DROIT-11). */
  /* Relecture DROIT6-11 (24/11/2026) : la phrase ne dit plus « il en va de
     même » (qui se lisait comme l'extension de la garantie, puis la retirait
     EN ENTIER) ; elle dit pièce par pièce ce qui vaut. Et la branche du
     contrat a SA forme, à la troisième personne. */
  const PHRASE_ST = 'Le nom, le numéro SIRET et le justificatif d’une entreprise à qui vous sous-traitez des travaux concernent cette autre entreprise, qui n’a souvent pas de compte Opus : vous en êtes là aussi le responsable du traitement.';
  const LIMITE = 'Son nom et son numéro SIRET ne sont lisibles que de vous ; son justificatif, comme vos autres documents professionnels, l’est aussi de l’administration d’Opus, et reste dans votre espace privé jusqu’à la suppression de votre compte.';
  const PHRASE_ST_CONTRAT = 'Le nom, le numéro SIRET et le justificatif d’une entreprise à qui l’artisan sous-traite des travaux concernent cette autre entreprise, qui n’a souvent pas de compte Opus.';
  const autreBranche = await (async () => {
    const { mkdtempSync, writeFileSync, rmSync } = await import('node:fs');
    const { tmpdir } = await import('node:os');
    const { join } = await import('node:path');
    const { pathToFileURL } = await import('node:url');
    const drapeau = /contratSousTraitance:\s*(true|false)\s*,/;
    const valeur = (sourceLegal2b6.match(drapeau) || [])[1];
    if (!valeur) return '';
    const dossier = mkdtempSync(join(tmpdir(), 'legal-2b6-'));
    const fichier = join(dossier, 'legal.mjs');
    writeFileSync(fichier, sourceLegal2b6.replace(drapeau, `contratSousTraitance: ${valeur === 'true' ? 'false' : 'true'},`));
    try {
      const m = await import(pathToFileURL(fichier).href);
      return bloc(m.CONFIDENTIALITE, 'Les clients que vous enregistrez');
    } finally {
      rmSync(dossier, { recursive: true, force: true });
    }
  })();
  /* Chaque branche porte SA forme, et la branche à la troisième personne ne
     dit jamais « vos sous-traitants » (relecture DROIT6-11, b) ; aucune ne
     dit « il en va de même » (a). */
  const brancheDuContrat = [clients, autreBranche].find((t) => t.includes('L’artisan en est le responsable')) || '';
  const brancheAffichee = [clients, autreBranche].find((t) => t.includes('Ce qui est déjà garanti')) || '';
  verifier('« Les clients que vous enregistrez » nomme les entreprises à qui l’artisan sous-traite, mot pour mot, dans ses DEUX branches (avec et sans contrat de sous-traitance), chacune à SA personne, et jamais « il en va de même »',
    autreBranche.length > 0 && brancheAffichee.includes(PHRASE_ST) && brancheDuContrat.includes(PHRASE_ST_CONTRAT)
    && !/vos sous-traitants|il en va de même de vos/i.test(brancheDuContrat)
    && ![clients, autreBranche].some((t) => /Il en va de même de vos sous-traitants/.test(t)),
    autreBranche.length === 0 ? 'l’autre branche n’a pas pu être lue (le drapeau `contratSousTraitance` est introuvable)'
      : `attendu : « ${PHRASE_ST} » (branche affichée) et « ${PHRASE_ST_CONTRAT} » (branche du contrat)`);
  const avecGarantie = [clients, autreBranche].find((t) => t.includes('Ce qui est déjà garanti')) || '';
  const iGarantie = avecGarantie.indexOf('Ce qui est déjà garanti');
  const iFinGarantie = avecGarantie.indexOf('ni dans l’espace d’administration', iGarantie);
  const iPhraseSt = avecGarantie.indexOf(PHRASE_ST);
  const garantie = iGarantie < 0 || iPhraseSt < 0 ? '' : avecGarantie.slice(iGarantie, iPhraseSt);
  verifier('…et, dans la branche qui porte la garantie, la phrase vient APRÈS « … ni dans l’espace d’administration », la garantie ne nomme aucun sous-traitant, et la phrase suivante dit pièce par pièce ce qui vaut : le nom et le SIRET lisibles de l’artisan seul, le justificatif aussi de l’administration, gardé jusqu’à la suppression du compte (relecture DROIT6-11)',
    iGarantie >= 0 && iFinGarantie > iGarantie && iPhraseSt > iFinGarantie
    && !/vos sous-traitants|d’un sous-traitant|leur justificatif|sous-traitez/.test(garantie)
    && avecGarantie.indexOf(LIMITE) > iPhraseSt
    && avecGarantie.slice(iPhraseSt, avecGarantie.indexOf(LIMITE)).indexOf('\n') < 0,
    iGarantie < 0 ? 'aucune branche ne porte « Ce qui est déjà garanti » : ce contrôle a perdu sa cible'
      : `attendu, après la garantie : « ${PHRASE_ST} … ${LIMITE} »`);

  /* « CE QUI EST INTERDIT » : la phrase (b) de la décision P14, MOT POUR
     MOT, juste après celle du n° de TVA dont elle suit le modèle. */
  const PHRASE_P14B = 'Déclarer dans « Mon entreprise » un signe de qualité que son entreprise ne détient pas, ou pour des travaux qu’il ne couvre pas : le compte peut être fermé.';
  verifier('« Ce qui est interdit » porte, mot pour mot, la phrase (b) de la décision P14 du 24/11 (un signe de qualité déclaré à tort), juste après celle du n° de TVA',
    interdit.includes(`attribué à son entreprise : le compte peut être fermé. ${PHRASE_P14B}`),
    `attendu : « ${PHRASE_P14B} »`);

  /* « RGE » NE SE LIT QUE LÀ — la garde de 2b-4 récrite EN LE DÉCIDANT
     (CTL-15), sur le modèle de « déchet » : deux sections en tout ; dans
     « Ce que les autres voient de vous », le numéro déclaré sur la fiche
     publique (une fois, et la section garde son empreinte) ; dans « Ce que
     nous collectons », QUE dans les trois fragments de 2b-6. Un « RGE » de
     plus ailleurs serait une promesse que le cahier n'a pas décidée. */
  const tous2b6 = [...MENTIONS, ...CGU, ...CONFIDENTIALITE].map((b) => b.texte)
    .concat([CE_QUI_EST_GARDE, CE_QUI_RESTE_EN_LIGNE, CE_QUE_LA_SUPPRESSION_GARDE, EXCLUSIONS_DE_L_EXPORT, BORNES_DE_L_EXPORT]);
  const blocsRge = [...MENTIONS, ...CGU, ...CONFIDENTIALITE].filter((b) => /\bRGE\b/.test(b.texte)).map((b) => b.titre).sort();
  const autres = bloc(CONFIDENTIALITE, 'Ce que les autres voient de vous');
  const resteCollecte = collecte.split(FRAGMENT_SIGNES).join('').split(FRAGMENT_ST).join('').split(FRAGMENT_ENERGIE).join('');
  const nbRge = tous2b6.join(' ').split(/\bRGE\b/).length - 1;
  verifier('« RGE » ne se lit QUE dans « Ce que les autres voient de vous » (une fois : le numéro déclaré sur la fiche) et dans les trois fragments de 2b-6 de « Ce que nous collectons » — quatre occurrences en tout',
    blocsRge.join(' · ') === 'Ce que les autres voient de vous · Ce que nous collectons'
    && (autres.split(/\bRGE\b/).length - 1) === 1 && !/\bRGE\b/.test(resteCollecte) && nbRge === 4,
    `${blocsRge.join(' · ') || 'aucun bloc'} ; ${nbRge} occurrence(s)${/\bRGE\b/.test(resteCollecte) ? ' ; un « RGE » hors des fragments dans « Ce que nous collectons »' : ''}`);

  /* RIEN D'AUTRE (cahier §4, CTL-15) : aucune décision automatique, aucune
     promesse d'impression, aucun mot de caution. */
  verifier('« Une décision automatique » ne parle ni du label, ni d’un signe de qualité, ni d’un sous-traitant : le point du rang 14 est un motif, pas une décision',
    decision.length > 0 && !/\bRGE\b|\blabel|signes? de qualité|sous-traitan|certificat/i.test(decision));
  const propositionsLabel = tous2b6.flatMap((t) => t.split(/[.;:!?]\s+|\s+—\s+/))
    .filter((p) => /\blabel|signes? de qualité|vos sous-traitants|d’un sous-traitant|certificats?(?![\p{L}])/iu.test(p));
  verifier('aucun texte ne promet que le label, les sous-traitants ou leurs pièces s’imprimeront sur le devis (rien ne sort avant 2c)',
    propositionsLabel.length > 0 && propositionsLabel.every((p) => !/imprim|mention|figur/i.test(p)),
    propositionsLabel.filter((p) => /imprim|mention|figur/i.test(p)).join(' | ') || 'aucune proposition ne nomme le label');
  const fautes6 = [];
  const toutJoint = tous2b6.join(' ');
  if (/certifiée?s?\s+RGE|RGE\s+certifiée?s?/i.test(toutJoint)) fautes6.push('« certifié RGE »');
  if (/reconnu\s+garant/i.test(toutJoint)) fautes6.push('« Reconnu garant de l’environnement »');
  if (/(?<![\p{L}])agré\p{L}*/iu.test(toutJoint.replace(/ni agrément ni (caution|une validation)[^.]*\./gi, ''))) fautes6.push('« agréé »');
  if (/certifi(?!cats?(?![\p{L}_]))/iu.test(toutJoint)) fautes6.push('« certifié » ou une autre forme que « certificat »');
  verifier('le vocabulaire (T10) : jamais « certifié RGE », « agréé » ni « Reconnu garant de l’environnement » — de la famille « certifi », seul « certificat », la pièce',
    fautes6.length === 0, fautes6.join(' · '));
}

/* LA RELECTURE DES MENTIONS DES DEVIS (étape 2c-2, cahier §5.5 ; CT10,
   DR22, D23). Trois drapeaux humains dans `legal.js` : le RÔLE de celui qui
   a relu, le jour, et l'EMPREINTE de ce qu'il a relu.

   L'EMPREINTE est écrite UNE fois, ici : le SHA-256 des OCTETS (UTF-8) d'un
   JSON CANONIQUE — clés triées à chaque niveau, AUCUNE normalisation des
   blancs (une espace insécable changée en espace ordinaire change
   l'empreinte : S54) — de TOUT ce qu'exporte `src/data/mentions-devis.js`
   (les textes reproduits, les rédactions d'Opus, les marqueurs, les types
   d'installation, la mention de franchise, la version des sources) ET
   `scripts/donnees/mentions-recettes.mjs` (les paires, et le TEXTE SOURCE de
   `commeImprime` : deux recettes sorties de `mentions-devis.js` à l'étape
   0 bis de M2, pour ne plus partir dans le paquet du téléphone — l'objet
   haché garde la MÊME forme, une seule clé `mentionsDevis` qui porte les
   huit exports, donc la MÊME empreinte), de la grille
   (`scripts/donnees/grille-2c-2.json`) et de `MENTIONS_OBLIGATOIRES`. Ce
   n'est PAS l'empreinte des textes légaux plus haut, qui réduit les blancs
   (`\s+`) : elle n'aurait pas vu une insécable.

   LA RÈGLE est une fonction PURE, `fautesDeRelecture`, appelée une fois
   avec les VRAIES valeurs (`statut: STATUT` — un appel qui passerait
   `'essai'` en dur ne garderait plus rien, S55 bis : l'appel est relu mot
   pour mot), et éprouvée sur des entrées FABRIQUÉES (un `return []` caché
   dans la règle rougit, S55). Elle garde le passage de `STATUT`, pas la
   remise d'un devis : un devis d'essai porte de toute façon « Document
   d'essai — sans valeur ». */
const RELECTEURS = Object.freeze(['avocat', 'juriste']);
const AVERTISSEMENT_RELECTURE = 'aucun programme ne peut savoir si une liste de mentions légales est complète, ni si une phrase dit '
  + 'bien ce que la loi veut : seul un juriste le peut — faites relire les mentions des devis (src/data/mentions-devis.js, '
  + 'scripts/donnees/), puis écrivez dans src/data/legal.js son rôle, le jour et l’empreinte affichée ici';

function canonique(v) {
  if (v === null || typeof v !== 'object') return JSON.stringify(v);
  if (Array.isArray(v)) return `[${v.map(canonique).join(',')}]`;
  return `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${canonique(v[k])}`).join(',')}}`;
}

/** La règle, pure : rend la liste des fautes (vide si tout tient). */
function fautesDeRelecture({ statut, relecture, empreinte, aujourdhui }) {
  const fautes = [];
  const { par, le, empreinte: relue } = relecture || {};
  const remplis = [par, le, relue].filter((x) => x != null).length;
  if (remplis !== 0 && remplis !== 3) {
    fautes.push('les trois valeurs MENTIONS_RELUES_* se remplissent ENSEMBLE (le rôle, le jour, l’empreinte), ou restent vides ensemble');
  }
  if (par != null && !RELECTEURS.includes(par)) fautes.push(`MENTIONS_RELUES_PAR vaut « ${par} » : un rôle, ${RELECTEURS.join(' ou ')}`);
  if (le != null) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(le));
    const d = m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])) : null;
    const bienForme = !!m && d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3];
    if (!bienForme) fautes.push(`MENTIONS_RELUES_LE vaut « ${le} » : un jour qui existe, écrit AAAA-MM-JJ`);
    else if (typeof aujourdhui !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(aujourdhui)) fautes.push('le jour d’aujourd’hui manque à la règle');
    else if (le > aujourdhui) fautes.push(`MENTIONS_RELUES_LE vaut ${le} : un jour à venir`);
  }
  if (relue != null && relue !== empreinte) {
    fautes.push(`la relecture est PÉRIMÉE : elle porte l’empreinte ${String(relue).slice(0, 12)}…, les textes d’aujourd’hui ont `
      + `${String(empreinte).slice(0, 12)}… — un texte a changé depuis qu’il a été relu`);
  }
  if (statut !== 'essai' && remplis !== 3) fautes.push(`Opus quitte « essai » sans relecture des mentions des devis : ${AVERTISSEMENT_RELECTURE}`);
  return fautes;
}

console.log('\nLa relecture des mentions des devis (2c-2) : trois drapeaux, et l’empreinte de ce qui a été relu');
{
  const { createHash } = await import('node:crypto');
  const MD = await import('../src/data/mentions-devis.js');
  const RECETTES = await import('./donnees/mentions-recettes.mjs');
  const { MENTIONS_OBLIGATOIRES } = await import('./donnees/mentions-obligatoires.mjs');
  const { jourAParis } = await import('../src/lib/formats.js');
  const GRILLE = JSON.parse(readFileSync(new URL('./donnees/grille-2c-2.json', import.meta.url), 'utf8'));
  /* Tout ce qu'exporte `mentions-devis.js`, RELEVÉ (et non nommé à la
     main) : un export ajouté demain entre dans l'empreinte tout seul ; une
     fonction y entre par son texte source. La liste attendue est écrite
     plus bas : un export inconnu se DÉCIDE. */
  const exportsImprimes = Object.keys(MD).sort();
  const exportsRecettes = Object.keys(RECETTES).sort();
  const tous = { ...MD, ...RECETTES };
  const exportsMentions = Object.keys(tous).sort();
  const objet = {
    mentionsDevis: Object.fromEntries(exportsMentions.map((k) => [k, typeof tous[k] === 'function' ? tous[k].toString() : tous[k]])),
    grille: GRILLE,
    mentionsObligatoires: MENTIONS_OBLIGATOIRES,
  };
  const EMPREINTE_DES_MENTIONS = createHash('sha256').update(Buffer.from(canonique(objet), 'utf8')).digest('hex');
  console.log(`  · l’empreinte de ce qu’il y a à relire aujourd’hui : ${EMPREINTE_DES_MENTIONS}`);
  const EXPORTS_ATTENDUS = ['MARQUEURS_DROIT', 'MENTION_FRANCHISE', 'OPUS', 'PAIRES', 'REPRODUITS', 'TYPES_INSTALLATION_IMPRIMES',
    'VERSION_MENTIONS', 'commeImprime'];
  /* Les six de `mentions-devis.js`, les deux des recettes, aucun des deux
     côtés à la fois (une réunion cacherait un doublon). */
  const EXPORTS_RECETTES = ['PAIRES', 'commeImprime'];
  verifier('l’empreinte couvre EXACTEMENT les huit exports des mentions — les six textes imprimés de `mentions-devis.js` et les deux '
    + 'recettes de `scripts/donnees/mentions-recettes.mjs` (dont `commeImprime` par son texte) —, la grille et les mentions '
    + 'obligatoires — un export nouveau se décide ici',
  JSON.stringify(exportsMentions) === JSON.stringify(EXPORTS_ATTENDUS)
    && JSON.stringify(exportsRecettes) === JSON.stringify(EXPORTS_RECETTES)
    && JSON.stringify(exportsImprimes) === JSON.stringify(EXPORTS_ATTENDUS.filter((k) => !EXPORTS_RECETTES.includes(k)))
    && Array.isArray(GRILLE.lignes) && GRILLE.lignes.length > 0
    && Array.isArray(MENTIONS_OBLIGATOIRES) && MENTIONS_OBLIGATOIRES.length > 0
    && objet.mentionsDevis.commeImprime.includes('replace'),
  `${JSON.stringify(exportsImprimes)} | ${JSON.stringify(exportsRecettes)}`);
  const NBSP = String.fromCharCode(0xa0);
  const avecUneEspace = { ...objet, mentionsDevis: { ...objet.mentionsDevis, OPUS: { ...MD.OPUS, certificationPrefixe10: MD.OPUS.certificationPrefixe10.split(NBSP).join(' ') } } };
  verifier('…et elle lit les OCTETS : la même chose, une insécable changée en espace ordinaire, rend une AUTRE empreinte (S54) ; '
    + 'un ordre de clés différent rend la MÊME',
  MD.OPUS.certificationPrefixe10.includes(NBSP)
    && createHash('sha256').update(Buffer.from(canonique(avecUneEspace), 'utf8')).digest('hex') !== EMPREINTE_DES_MENTIONS
    && canonique({ b: 1, a: [2, { d: 3, c: 4 }] }) === canonique({ a: [2, { c: 4, d: 3 }], b: 1 }));

  /* LA CONTRE-ÉPREUVE, sur des entrées fabriquées. */
  const E = EMPREINTE_DES_MENTIONS;
  const J = '2026-11-30';
  const vide = { par: null, le: null, empreinte: null };
  const bonne = { par: 'juriste', le: '2026-11-15', empreinte: E };
  const cas = [
    ['en essai, rien de relu', { statut: 'essai', relecture: vide }, 0],
    ['en essai, une relecture juste', { statut: 'essai', relecture: bonne }, 0],
    ['hors essai, une relecture juste', { statut: 'micro', relecture: bonne }, 0],
    ['hors essai (société), rien de relu', { statut: 'societe', relecture: vide }, 1],
    ['hors essai (particulier), rien de relu', { statut: 'particulier', relecture: vide }, 1],
    ['en essai, le rôle seul', { statut: 'essai', relecture: { ...vide, par: 'avocat' } }, 1],
    ['en essai, le jour et l’empreinte sans le rôle', { statut: 'essai', relecture: { ...bonne, par: null } }, 1],
    ['un rôle hors de la liste', { statut: 'essai', relecture: { ...bonne, par: 'Maître Dupont' } }, 1],
    ['un jour mal écrit (30/11/2026)', { statut: 'essai', relecture: { ...bonne, le: '30/11/2026' } }, 1],
    ['un jour qui n’existe pas (2026-02-30)', { statut: 'essai', relecture: { ...bonne, le: '2026-02-30' } }, 1],
    ['un jour à venir', { statut: 'essai', relecture: { ...bonne, le: '2026-12-01' } }, 1],
    ['le jour même', { statut: 'essai', relecture: { ...bonne, le: J } }, 0],
    ['une relecture PÉRIMÉE (une autre empreinte)', { statut: 'essai', relecture: { ...bonne, empreinte: `0${E.slice(1)}` } }, 1],
    ['une relecture périmée hors essai', { statut: 'micro', relecture: { ...bonne, empreinte: 'f'.repeat(64) } }, 1],
  ];
  const ratés = cas.filter(([, entree, n]) => {
    const f = fautesDeRelecture({ ...entree, empreinte: E, aujourdhui: J });
    return n === 0 ? f.length !== 0 : f.length === 0;
  }).map(([nom]) => nom);
  verifier(`fautesDeRelecture, éprouvée sur ${cas.length} entrées fabriquées : les trois ensemble ou aucune, un rôle d’une liste fermée `
    + `(${RELECTEURS.join(', ')}), un jour qui existe et n’est pas à venir, l’empreinte d’AUJOURD’HUI (une relecture périmée rougit), `
    + 'et hors essai les trois remplies', ratés.length === 0, ratés.join(' | '));
  const horsEssai = fautesDeRelecture({ statut: 'micro', relecture: vide, empreinte: E, aujourdhui: J }).join(' ');
  verifier('…et hors essai, le refus DIT pourquoi : « aucun programme ne peut savoir si une liste de mentions légales est complète »',
    horsEssai.includes('aucun programme ne peut savoir si une liste de mentions légales est complète'));

  /* L'APPEL RÉEL, une fois, avec les vraies valeurs. Et relu dans ce
     fichier, mot pour mot : passer `'essai'` en dur, ou une empreinte
     relue en guise d'empreinte calculée, ne garderait plus rien (S55 bis). */
  const reelles = fautesDeRelecture({
    statut: STATUT,
    relecture: { par: MENTIONS_RELUES_PAR, le: MENTIONS_RELUES_LE, empreinte: MENTIONS_RELUES_EMPREINTE },
    empreinte: EMPREINTE_DES_MENTIONS,
    aujourdhui: jourAParis(new Date()),
  });
  verifier(`la relecture des mentions des devis, pour le statut « ${STATUT} » : `
    + `${MENTIONS_RELUES_PAR == null ? 'personne n’a encore relu (permis tant qu’Opus est en essai)' : `relue par un ${MENTIONS_RELUES_PAR} le ${MENTIONS_RELUES_LE}`}`,
  reelles.length === 0, reelles.join(' | '));
  const moi = readFileSync(new URL(import.meta.url), 'utf8').replace(/\s+/g, ' ');
  /* (coupé en deux morceaux pour que ce littéral ne soit pas lui-même pris
     pour un appel par le compte ci-dessous) */
  const APPEL = 'const reelles = fautesDeRelecture(' + '{ statut: STATUT, relecture: { par: MENTIONS_RELUES_PAR, le: MENTIONS_RELUES_LE, '
    + 'empreinte: MENTIONS_RELUES_EMPREINTE }, empreinte: EMPREINTE_DES_MENTIONS, aujourdhui: jourAParis(new Date()), });';
  verifier('…et cet appel réel est écrit mot pour mot, UNE fois : `statut: STATUT` (jamais `\'essai\'` en dur), les trois valeurs de '
    + '`legal.js`, l’empreinte CALCULÉE, le jour de Paris', moi.split(APPEL).length === 2
    && (moi.match(/\bfautesDeRelecture\(\{ statut: STATUT\b/g) || []).length === 1);
}

/* ==================================================================
   ÉTAPE « MODÈLES ET LOGO », M2 (05/12/2026) — LA PRÉSENTATION DE VOS
   DEVIS ET VOTRE LOGO (cahier M2 §6.4, §7.7 ; décisions du propriétaire du
   01/12 et du 02/12, dont Q3 : les deux phrases des conditions).
     - UNE VERSION NOUVELLE, plus récente que celle de 2b-6, et son bloc
       d'historique (les faits, « RIEN D'AUTRE », la limite connue), suivi de
       la version d'avant (S78) ;
     - CHAQUE PHRASE DU §6.4, MOT POUR MOT, à sa place : la collecte (« la
       présentation choisie… », « Votre logo, lui, est rangé dans un espace
       privé à part… »), ce que les autres voient, « Combien de temps »
       (S79), « Pourquoi », « Cookies et traceurs » (S119), l'export ;
     - LES DEUX PHRASES DE Q3, mot pour mot ;
     - JAMAIS « public », « sur votre fiche » ni « lisible que par vous »
       près d'un logo (ECT-13, S81, S105) — ni dans les textes légaux, ni
       dans ceux de l'écran (`TEXTES_DE_LA_PRESENTATION`) ;
     - « que les outils de l’administration d’Opus ne lisent pas » ⇔ AUCUNE
       lecture par l'administration (ECT-14) : aucune politique de
       `storage.objects` qui nomme `logos` et `est_admin`, aucune fonction de
       `schema.sql` qui nomme `logos`, aucun appel à `logos` dans l'écran
       d'administration.
   ================================================================== */
console.log('\nÉtape M2 — la présentation de vos devis et votre logo : les textes et ce qui les tient');
{
  const { TEXTES_DE_LA_PRESENTATION } = await import('../src/lib/emetteur.js');
  const plat = (t) => String(t || '').replace(/\s+/g, ' ').trim();
  const bloc = (liste, titre) => (liste.find((b) => b.titre === titre) || {}).texte || '';
  const collecte = bloc(CONFIDENTIALITE, 'Ce que nous collectons');
  const autres = bloc(CONFIDENTIALITE, 'Ce que les autres voient de vous');
  const combien = bloc(CONFIDENTIALITE, 'Combien de temps');
  const pourquoi = bloc(CONFIDENTIALITE, 'Pourquoi, et sur quelle base');
  const cookies = bloc(CONFIDENTIALITE, 'Cookies et traceurs');
  const interdit = bloc(CGU, 'Ce qui est interdit');

  verifier('VERSION est plus récente que celle de 2b-6 (24/11/2026) : des données nouvelles collectées (la présentation, le logo), sous une version nouvelle (S78)',
    VERSION > '2026-11-24', `VERSION = ${VERSION}`);

  const sourceLegalM2 = readFileSync('src/data/legal.js', 'utf8');
  const iHistM2 = sourceLegalM2.indexOf('LA PRÉSENTATION DE VOS DEVIS ET VOTRE LOGO (étape « modèles');
  const finHistM2 = iHistM2 < 0 ? -1 : sourceLegalM2.indexOf('*/', iHistM2);
  const histoireM2 = finHistM2 < 0 ? '' : plat(sourceLegalM2.slice(iHistM2, finHistM2));
  const ATTENDUS_HISTOIRE_M2 = ['la présentation choisie pour vos devis et votre logo', '`logos`', 'UN FICHIER QUI NE SERT PLUS RESTE',
    '« Combien de temps »', '`EXCLUSIONS_DE_L_EXPORT`', 'UNE BASE LÉGALE', '« Cookies et traceurs »', '« Votre logo »',
    '« Ce qui est interdit »', 'Q3', "RIEN D'AUTRE", '« Vos tarifs et vos prix » ne change pas', 'LA MÊME LIMITE', 'ré-accepter', '2019/1150'];
  verifier('le bloc d’historique de M2 nomme les faits (la présentation et le logo, l’espace privé `logos`, le fichier qui ne sert plus et qui reste (ECR-5), la base légale, le téléphone, la section « Votre logo » et l’interdiction de Q3), « RIEN D’AUTRE » et la limite connue',
    ATTENDUS_HISTOIRE_M2.every((x) => histoireM2.includes(x)),
    histoireM2 ? ATTENDUS_HISTOIRE_M2.filter((x) => !histoireM2.includes(x)).map((x) => `« ${x} » manque`).join(' · ')
      : 'bloc introuvable (« LA PRÉSENTATION DE VOS DEVIS ET VOTRE LOGO (étape « modèles »)');
  verifier('…et il est suivi de la version précédente, celle de 2b-6',
    finHistM2 > 0 && sourceLegalM2.slice(finHistM2 + 2).trimStart().startsWith("/* VERSION PRÉCÉDENTE : '2026-11-24'. */"));

  /* LA COLLECTE : le fragment de M2 juste après les sous-traitants et juste
     avant « et vos tarifs » — donc avant « Aucun écran d’Opus ne les
     montre », dont la promesse le couvre ; et la phrase de l'espace à part,
     JUSTE après celle des pièces lisibles par l'administration. */
  const FRAGMENT_ST_M2 = 'vos sous-traitants (nom ou raison sociale, numéro SIRET, s’ils détiennent un label RGE, pour quels travaux, jusqu’à quand, et leur justificatif)';
  const FRAGMENT_M2 = 'la présentation choisie pour vos devis et votre logo si vous en envoyez un';
  const enchaineM2 = `${FRAGMENT_ST_M2}, ${FRAGMENT_M2}, et vos tarifs (frais de déplacement`;
  const iEnchaineM2 = collecte.indexOf(enchaineM2);
  const iPro = collecte.indexOf('Si vous êtes professionnel, pour vos devis');
  verifier('« Ce que nous collectons » nomme, mot pour mot, « la présentation choisie pour vos devis et votre logo si vous en envoyez un » dans la phrase de « Mon entreprise » : après les sous-traitants, avant « et vos tarifs », donc avant « Aucun écran d’Opus ne les montre »',
    iPro >= 0 && iEnchaineM2 > iPro && collecte.slice(iPro, iEnchaineM2).indexOf('. ') < 0
    && collecte.indexOf('Aucun écran d’Opus ne les montre') > iEnchaineM2, `attendu : « …${enchaineM2}… »`);
  /* 2c-3b-4b (plan v2 de la reprise, §E.2) : changé EN LE DÉCIDANT — les
     documents des devis validés rejoignent le logo : l'espace `devis` n'a,
     comme `logos`, aucune règle qui l'ouvre à l'administration (section
     56). La phrase de M2 était « Votre logo, lui, est rangé dans un espace
     privé à part, que les outils de l’administration d’Opus ne lisent pas. » */
  const ADMIN_ET_LOGO = 'Les attestations jointes, les certificats de vos signes de qualité et les justificatifs de vos sous-traitants, comme vos autres documents professionnels, sont aussi lisibles par l’administration d’Opus. Votre logo et les documents de vos devis validés, eux, sont rangés dans des espaces privés à part, que les outils de l’administration d’Opus ne lisent pas.';
  verifier('…et, juste après la phrase des pièces lisibles par l’administration : « Votre logo et les documents de vos devis validés, eux, sont rangés dans des espaces privés à part, que les outils de l’administration d’Opus ne lisent pas. » (M2, puis 2c-3b-4b)',
    collecte.includes(ADMIN_ET_LOGO), `attendu : « ${ADMIN_ET_LOGO.slice(-120)} »`);

  const PHRASES_M2 = [
    /* 2c-3b-4b (plan v2 de la reprise, §E.2) : les deux phrases suivantes
       ont été allongées EN LE DÉCIDANT — les documents des devis validés
       rejoignent les espaces privés ; la base légale de la validation
       s'insère entre le logo et la remise en avant. */
    ['Ce que les autres voient de vous', autres, 'vos justificatifs, les pièces jointes des messages, le logo de vos devis et les documents de vos devis validés, eux, sont rangés dans des espaces privés.'],
    ['Combien de temps (S79)', combien, 'Un certificat, un justificatif, une attestation ou un logo qui ne sert plus — retiré d’une fiche, remplacé, ou envoyé sans être enregistré — reste dans votre espace privé jusqu’à la suppression de votre compte.'],
    ['Pourquoi, et sur quelle base', pourquoi, 'Garder la présentation de vos devis et votre logo, et imprimer ce logo sur vos devis : exécution du contrat. Valider et numéroter vos devis'],
    ['Cookies et traceurs (S119)', cookies, '— une photo réduite, une attestation, une pièce jointe, un logo —'],
    ['Cookies et traceurs (S119)', cookies, 'L’aperçu d’un devis, avec votre logo, est fabriqué dans le dossier temporaire de l’application : Opus l’efface quand vous fermez l’aperçu, et le prochain aperçu efface ceux qu’une fermeture forcée aurait laissés.'],
    ['EXCLUSIONS_DE_L_EXPORT', EXCLUSIONS_DE_L_EXPORT, 'vos fichiers eux-mêmes, que le fichier rend par leur adresse pour rester lisible — sauf un fichier qui ne sert plus (une attestation, un certificat, un logo — retiré d’une fiche, remplacé, ou envoyé sans être enregistré), qui n’est rendu ni par son contenu ni par son adresse, mais reste dans votre espace privé jusqu’à la suppression de votre compte ;'],
  ];
  for (const [nom, texte, phrase] of PHRASES_M2) {
    verifier(`« ${nom} » porte, mot pour mot, la phrase du cahier M2 §6.4 : « ${phrase.slice(0, 70)}… »`, texte.includes(phrase),
      `attendu : « ${phrase} »`);
  }

  /* LES DEUX PHRASES DE Q3, MOT POUR MOT (décision du 02/12/2026). */
  const PHRASE_Q3 = 'Le logo que vous enregistrez dans « Mon entreprise » reste le vôtre. En l’enregistrant, vous autorisez Opus à le conserver dans un espace privé et à le reproduire sur les devis que vous préparez avec Opus — leur aperçu, et les documents que vous remettrez à vos clients —, aussi longtemps que ces devis sont conservés. Vous garantissez avoir le droit de l’utiliser.';
  verifier('la section « Votre logo » des conditions a EXACTEMENT la phrase de la décision Q3 du 02/12',
    plat(bloc(CGU, 'Votre logo')) === PHRASE_Q3, plat(bloc(CGU, 'Votre logo')) || 'section introuvable');
  const PHRASE_P14B_M2 = 'Déclarer dans « Mon entreprise » un signe de qualité que son entreprise ne détient pas, ou pour des travaux qu’il ne couvre pas : le compte peut être fermé.';
  const INTERDIT_Q3 = 'Enregistrer comme logo celui d’une autre entreprise, ou une marque, sans en avoir le droit : le compte peut être fermé.';
  verifier('« Ce qui est interdit » porte, mot pour mot, la phrase de Q3 sur le logo, juste après celle du signe de qualité',
    plat(interdit).includes(`${PHRASE_P14B_M2} ${INTERDIT_Q3}`), `attendu : « ${INTERDIT_Q3} »`);

  /* JAMAIS « public », « sur votre fiche », « lisible que par vous » PRÈS D'UN
     LOGO (ECT-13) : chaque proposition des textes légaux qui nomme un logo ;
     et, pour l'écran, TOUS les textes de « Présentation de vos devis » (leur
     « il » ou « le » désigne le logo). */
  const INTERDITS_LOGO = /lisibles? (?:que|seulement) (?:par|de|à) vous|\bpubli(?:c|que|quement)\b|sur votre fiche/i;
  const tousM2 = [...MENTIONS, ...CGU, ...CONFIDENTIALITE].map((b) => b.texte)
    .concat([CE_QUI_EST_GARDE, CE_QUI_RESTE_EN_LIGNE, CE_QUE_LA_SUPPRESSION_GARDE, EXCLUSIONS_DE_L_EXPORT, BORNES_DE_L_EXPORT]);
  const propositionsLogo = tousM2.flatMap((t) => t.split(/[.;:!?]\s+|\s+—\s+/)).filter((p) => /\blogos?\b/i.test(p));
  const fautives = propositionsLogo.filter((p) => INTERDITS_LOGO.test(p));
  verifier('aucune proposition des textes légaux qui nomme un logo ne dit « public », « sur votre fiche » ni « lisible que par vous » (ECT-13, S81)',
    propositionsLogo.length >= 6 && fautives.length === 0,
    fautives.length ? fautives.map((p) => `« ${p.slice(0, 90)} »`).join(' · ') : `${propositionsLogo.length} proposition(s) seulement`);
  const textesEcran = Object.values(TEXTES_DE_LA_PRESENTATION).flatMap((v) => (v && typeof v === 'object' ? Object.values(v) : [v]));
  const ecranFautif = textesEcran.filter((t) => INTERDITS_LOGO.test(String(t)));
  verifier('…ni aucun texte de « Présentation de vos devis » (`TEXTES_DE_LA_PRESENTATION`) : T14 ne dit plus « lisible que par vous » (S105)',
    textesEcran.length > 20 && ecranFautif.length === 0, ecranFautif.map((t) => `« ${String(t).slice(0, 80)} »`).join(' · '));

  /* « QUE LES OUTILS DE L’ADMINISTRATION D’OPUS NE LISENT PAS » ⇔ AUCUNE
     LECTURE PAR L'ADMINISTRATION (ECT-14), sur la forme de la garde des
     conversations masquées. */
  const schemaM2 = readFileSync('supabase/schema.sql', 'utf8').replace(/--[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
  const politiquesObjets = [...schemaM2.matchAll(/create policy\s+"[^"]*"\s+on\s+storage\.objects\b([\s\S]*?);/gi)].map((m) => m[1]);
  const politiquesLogos = politiquesObjets.filter((c) => /'logos'/.test(c));
  verifier('aucune politique de `storage.objects` qui nomme `logos` n’ouvre la lecture à l’administration (`est_admin`)',
    politiquesLogos.length >= 2 && politiquesLogos.every((c) => !/est_admin|administrateurs/i.test(c)),
    `${politiquesLogos.length} politique(s) sur logos`);
  /* SAUF `valider_devis` (2c-3b-1, section 55 ; décidé au commit du schéma,
     cahier 2c-3b §3.6) : avant de figer un devis, elle vérifie que le logo
     que l'instantané nomme EXISTE dans `logos` (le refus `logo_absent`). Elle
     LIT `storage.objects`, elle n'y écrit rien, et le chemin vient de la
     fiche de l'appelant : elle n'ouvre aucun fichier à personne. */
  const fonctionsLogosTout = [...schemaM2.matchAll(/create (?:or replace )?function\s+([a-z0-9_.]+)\s*\(([\s\S]*?)\$\$([\s\S]*?)\$\$/gi)]
    .filter((m) => /\blogos\b/.test(m[3]));
  const fonctionsLogos = fonctionsLogosTout.map((m) => m[1]).filter((n) => n !== 'public.valider_devis');
  verifier('aucune fonction de `schema.sql` ne nomme l’espace `logos` (la fonction Edge `compte`, qui efface les fichiers d’un compte supprimé, vit hors du schéma) '
    + '— sauf `valider_devis`, qui vérifie que le logo existe',
    fonctionsLogos.length === 0, fonctionsLogos.join(', '));
  const valLogos = fonctionsLogosTout.find((m) => m[1] === 'public.valider_devis');
  verifier('…et `valider_devis` ne fait que LIRE `storage.objects` : aucun `insert`, `update` ni `delete` sur le stockage',
    !!valLogos && /\bfrom\s+storage\.objects\b/i.test(valLogos[3])
      && !/\b(?:insert\s+into|update|delete\s+from)\s+storage\./i.test(valLogos[3]),
    valLogos ? '' : 'introuvable');
  const admin = readFileSync('src/screens/AdminScreen.js', 'utf8');
  verifier('l’écran d’administration n’appelle jamais l’espace `logos`',
    !/['"`]logos['"`]/.test(admin) && !/adresseDuLogo|lireMonLogo|lireLeLogo/.test(admin));
}

/* ================================================================== */
/*  2c-3b-4b, ÉTAPE F (plan v2 de la reprise, §F.3) — VALIDER ET        */
/*  NUMÉROTER : la version, son bloc d'historique, la CGU « Vos devis »  */
/*  MOT POUR MOT, chaque phrase de §E.2 en toutes lettres, la collecte   */
/*  de `devis_figes` et de `devis_compteurs` lue dans le schéma, et la   */
/*  règle de vocabulaire sur la liste FERMÉE des textes écrits par 4b.   */
/* ================================================================== */
console.log('\nÉtape 2c-3b-4b — valider et numéroter un devis : les textes et ce qui les tient');
{
  const plat = (t) => String(t || '').replace(/\s+/g, ' ').trim();
  const bloc = (liste, titre) => (liste.find((b) => b.titre === titre) || {}).texte || '';
  const sourceLegal = readFileSync('src/data/legal.js', 'utf8');
  /* Une constante NON exportée de `legal.js` (une branche qui ne
     s'affiche pas, comme celle du contrat), évaluée depuis sa source :
     une suite de chaînes jointes par `+`, et rien d'autre. */
  const constanteLegal = (nom) => {
    const m = new RegExp(`\\nconst ${nom} = ((?:'(?:[^'\\\\]|\\\\.)*'\\s*\\+?\\s*)+);`).exec(sourceLegal);
    return m ? Function(`return ${m[1]}`)() : null;
  };

  /* S64 : une version NOUVELLE (des données nouvelles sont collectées), et
     jamais plus loin que le lendemain (le plafond existant, M-7). */
  const demain4b = new Date(Date.now() + 86400e3).toISOString().slice(0, 10);
  verifier('S64 VERSION est plus récente que celle de M2 (2026-12-05) : des données nouvelles collectées (la copie figée, le document, le '
    + 'compteur), sous une version nouvelle — et jamais après demain (M-7)',
  /^\d{4}-\d{2}-\d{2}$/.test(VERSION) && VERSION > '2026-12-05' && VERSION <= demain4b, `VERSION = ${VERSION}`);

  /* N24 : le bloc d'historique SUIT `VERSION`, et la version précédente le
     suit ; il nomme les faits. Il commence par le 17/12 depuis que les
     corrections de la relecture (DROIT-2), commitées ce jour-là, ont fait
     avancer `VERSION` (la règle du 24/10, dite dans `legal.js`).
     2c-4b (cahier 2c-4 v3 §6.5, commit 7), CHANGÉ EN LE DISANT : depuis
     que `VERSION` a monté (2c-4), ce bloc ne suit plus `VERSION` : il suit
     « VERSION PRÉCÉDENTE : '2026-12-17' », qui suit le bloc de 2c-4 —
     cherché par son titre, comme ceux de M2 et de 2b-6 ; la section
     « Étape 2c-4b », plus bas, tient le bloc qui suit `VERSION`. */
  const ancre4b = "/* VERSION PRÉCÉDENTE : '2026-12-17'. */";
  const iAncre4b = sourceLegal.indexOf(ancre4b);
  const apresVersion = iAncre4b < 0 ? '' : sourceLegal.slice(iAncre4b + ancre4b.length).trimStart();
  const finHist = apresVersion.startsWith('/*') ? apresVersion.indexOf('*/') : -1;
  const histoire = finHist < 0 ? '' : plat(apresVersion.slice(0, finHist));
  const ATTENDUS_HISTOIRE = ['VALIDER ET NUMÉROTER UN DEVIS', '`devis_figes`', '`devis_compteurs`', 'section 56', 'UNE BASE LÉGALE',
    'CE QUI RESTE', 'LE TÉLÉPHONE', 'UNE DÉCISION AUTOMATIQUE DÉJÀ ANNONCÉE', 'OP031', '« Vos devis »', "RIEN D'AUTRE",
    'LA MÊME LIMITE', '2019/1150', 'Q3'];
  verifier('N24 le bloc d’historique « VALIDER ET NUMÉROTER UN DEVIS » suit IMMÉDIATEMENT « VERSION PRÉCÉDENTE : \'2026-12-17\' » (2c-4b), nomme les faits (la copie figée, le '
    + 'compteur, l’espace `devis`, la base légale, ce qui reste, le téléphone, la décision automatique, OP031, « Vos devis », « RIEN '
    + 'D’AUTRE », la limite connue) — et il est suivi de « VERSION PRÉCÉDENTE : \'2026-12-05\' »',
  histoire.startsWith('/* 17/12/2026 — VALIDER ET NUMÉROTER UN DEVIS') && ATTENDUS_HISTOIRE.every((x) => histoire.includes(x))
    && apresVersion.slice(finHist + 2).trimStart().startsWith("/* VERSION PRÉCÉDENTE : '2026-12-05'. */"),
  histoire ? ATTENDUS_HISTOIRE.filter((x) => !histoire.includes(x)).map((x) => `« ${x} » manque`).join(' · ') || 'la suite'
    : 'aucun bloc juste après « VERSION PRÉCÉDENTE : \'2026-12-17\' »');

  /* LA CGU « Vos devis », MOT POUR MOT (texte approuvé le 16/12), après
     « Votre logo » et avant « Ce qui est interdit ».
     2c-4b (cahier 2c-4 v3 §8.2, §6.5, commit 7), CHANGÉE EN LE DISANT : à
     la fin, la phrase APPROUVÉE MOT POUR MOT par le propriétaire le
     22/12/2026 (`docs/travail-2c-4/7-questions.md`) — « Avec « Envoyer à
     votre client », c’est vous qui transmettez… n’en garde aucune trace. »
     Rien d'autre ; la CGU entière reste jugée par la règle de 4b (plus bas),
     et cette phrase ne porte aucun de ses mots.
     2c-5a (cahier 2c-5 v2 §6.2), CHANGÉE EN LE DISANT : JUSTE AVANT la phrase
     du 22/12, la phrase APPROUVÉE MOT POUR MOT par le propriétaire le
     27/12/2026 (`docs/travail-2c-5/8-reponses.md`) — « Vous pouvez noter la
     réponse de votre client… Opus ne garde aucun devis au-delà de votre
     compte. » Celle du 22/12 reste la dernière ; la section « Étape 2c-5a »,
     plus bas, tient la phrase nouvelle à sa place.
     2c-5b (cahier 2c-5 v2 §6.2 ; plan 2c-5b, étape 6), CHANGÉE EN LE DISANT :
     entre les deux, la phrase APPROUVÉE MOT POUR MOT par le propriétaire le
     29/12/2026 (même fichier) — « « Faire une nouvelle version » prépare un
     nouveau brouillon… peut encore l’accepter. » Celle du 22/12 reste la
     dernière ; la section « Étape 2c-5b » tient la nouvelle à sa place. */
  const CGU_VOS_DEVIS = 'Les informations que vous avez déclarées dans Opus et que vos devis impriment — celles de « Mon entreprise », de la '
    + 'fiche de votre client et du devis lui-même — y figurent sous votre responsabilité. C’est vous qui validez chaque devis, avec « Valider '
    + 'et numéroter » : il prend alors un numéro et la date du jour, et il ne se modifie plus. Vous pouvez le supprimer ; son numéro n’est '
    + 'redonné à aucun autre devis de ce compte. Un devis validé pendant l’essai d’Opus porte « Document d’essai — sans valeur » sur chaque '
    + 'page, et le garde. Vous pouvez noter la réponse de votre client à un devis validé : accepté, refusé, ou des modifications demandées, '
    + 'et le jour où vous avez eu son accord. Cette note est la vôtre : Opus ne sait pas si elle est exacte, et elle ne prouve pas l’accord '
    + 'de votre client ; ce qui peut le prouver, c’est d’abord ce qu’il vous a lui-même signé ou écrit : gardez-le. Opus ne garde aucun '
    + 'devis au-delà de votre compte. « Faire une nouvelle version » prépare un nouveau brouillon à partir d’un devis validé : il prend un '
    + 'nouveau numéro quand vous le validez, et l’ancien devis ne change pas ; tant qu’il est valable, votre client, s’il l’a déjà, peut '
    + 'encore l’accepter. Avec « Envoyer à votre client », c’est vous qui transmettez, sous votre responsabilité, le document d’un devis '
    + 'validé et ses pièces, par l’application de votre téléphone que vous choisissez — y compris quand Opus vous signale qu’une pièce '
    + 'manque ou qu’une attestation a pris fin ; Opus ne l’envoie pas lui-même, ne sait pas s’il est arrivé, et n’en garde aucune trace.';
  const titresCgu = CGU.map((b) => b.titre);
  const iVos = titresCgu.indexOf('Vos devis');
  verifier('la CGU « Vos devis », MOT POUR MOT (approuvée le 16/12 ; à la fin, ce qui a été approuvé le 27/12, puis le 29/12, puis le 22/12), juste après « Votre logo » et avant « Ce qui est interdit »',
    bloc(CGU, 'Vos devis') === CGU_VOS_DEVIS && iVos > 0 && titresCgu[iVos - 1] === 'Votre logo' && titresCgu[iVos + 1] === 'Ce qui est interdit',
    `${JSON.stringify(titresCgu.slice(Math.max(0, iVos - 1), iVos + 2))} : « ${bloc(CGU, 'Vos devis').slice(0, 80)}… »`);

  /* CHAQUE PHRASE DE §E.2, EN TOUTES LETTRES, à SA place (le bloc rendu,
     ou la constante d'une branche qui ne s'affiche pas). */
  const collecte = bloc(CONFIDENTIALITE, 'Ce que nous collectons');
  const FIGEE = 'Quand vous validez un devis, Opus en garde aussi une copie figée : ce qui compose sa page ce jour-là — votre entreprise, '
    + 'votre client, ses lignes, ses totaux, sa présentation, l’emplacement dans vos espaces privés de votre logo et des pièces qu’elle cite, '
    + 'et les réponses qui décident de ce qu’elle porte, dont la façon dont votre numéro de TVA a été reconnu ou déclaré —, l’état d’Opus '
    + 'ce jour-là (en essai ou non), la version de l’application qui a composé la page et une empreinte de cette copie ; puis le document '
    + 'PDF qu’Opus en fabrique, avec son emplacement, sa taille, son empreinte et la date où il a été rangé ; et, pour chaque année, le '
    + 'dernier numéro donné à vos devis.';
  const PHRASES_E2 = {
    'collecte (1)': ['Ce que nous collectons', collecte, 'et vos devis, en préparation ou validés, eux-mêmes :'],
    /* 2c-5a (cahier 2c-5 v2 §6.1), CHANGÉ EN LE DISANT : entre « sa date
       de validation » et la copie figée, la réponse notée, qui finit la
       phrase des devis. 2c-5b (plan 2c-5b, étape 6), CHANGÉ EN LE DISANT : le
       devis remplacé, juste après elle, la finit désormais. */
    'collecte (2)': ['Ce que nous collectons', collecte, `et, s’il y a lieu, la demande ou l’urgence d’où ils viennent, et, pour un devis validé, son numéro et sa date de validation, et, si vous la notez, la réponse de votre client à un devis validé (accepté, refusé, ou des modifications demandées), le jour où vous avez eu son accord et de quelle façon, et la date à laquelle Opus a enregistré votre note, et, pour une nouvelle version, le numéro et la date du devis auquel elle fait suite. ${FIGEE} Et votre base de postes`],
    'pourquoi': ['Pourquoi, et sur quelle base', bloc(CONFIDENTIALITE, 'Pourquoi, et sur quelle base'),
      'Garder la présentation de vos devis et votre logo, et imprimer ce logo sur vos devis : exécution du contrat. Valider et numéroter vos devis, garder leur copie figée, leur document et le compteur de leurs numéros : exécution du contrat — c’est ce qui fait d’un devis un document daté qui ne change plus — et intérêt légitime à ce qu’un numéro ne soit jamais donné deux fois dans votre compte.'],
    'décision automatique': ['Une décision automatique, et comment la faire revoir', bloc(CONFIDENTIALITE, 'Une décision automatique, et comment la faire revoir'),
      'et Opus ne vous laisse pas en valider un pour un particulier, ni pour un client qu’Opus traite comme tel — une association, une copropriété, une société civile, ou une entreprise de 5 salariés au plus pour des travaux hors de son activité principale —, tant qu’elle manque.'],
    'bloquer': ['Bloquer quelqu’un', bloc(CGU, 'Bloquer quelqu’un'),
      'un devis déjà commencé reste modifiable — mais ne peut pas être validé tant qu’il reste rattaché à une demande ou à une urgence de cette personne —, un devis déjà validé reste tel quel, un avis déjà écrit reste'],
    'CE_QUI_RESTE_D_UN_CLIENT': ['const', constanteLegal('CE_QUI_RESTE_D_UN_CLIENT'),
      'elle y reste aussi : corrigez-la dans ce devis. Un devis validé, lui, garde le nom, le numéro SIRET et l’adresse du client, et l’adresse des travaux, tels qu’ils étaient le jour de sa validation, dans son document aussi : seule la suppression du devis, ou du compte, les efface.'],
    'SOUS_TRAITANTS_D_UNE_AUTRE_ENTREPRISE': ['const', constanteLegal('SOUS_TRAITANTS_D_UNE_AUTRE_ENTREPRISE'),
      'et reste dans votre espace privé jusqu’à la suppression de votre compte. Un devis validé qui nomme cette entreprise garde son nom, son numéro SIRET et ce qui est dit de son label, tels qu’ils étaient le jour de sa validation, même si vous la retirez de « Mon entreprise » : seule la suppression du devis, ou de votre compte, les efface.'],
    'SOUS_TRAITANTS_D_UNE_AUTRE_ENTREPRISE_CONTRAT': ['const', constanteLegal('SOUS_TRAITANTS_D_UNE_AUTRE_ENTREPRISE_CONTRAT'),
      'qui n’a souvent pas de compte Opus. Un devis validé qui la nomme garde son nom, son numéro SIRET et ce qui est dit de son label, tels qu’ils étaient le jour de sa validation ; seule la suppression du devis, ou du compte de l’artisan, les efface.'],
    'EXCLUSIONS_DE_L_EXPORT': ['const', EXCLUSIONS_DE_L_EXPORT,
      'mais reste dans votre espace privé jusqu’à la suppression de votre compte ; le document d’un devis validé qui n’a pas encore été rangé, dont l’emplacement n’est rendu qu’une fois rangé ;'],
    'CE_QUI_EST_GARDE': ['const', CE_QUI_EST_GARDE, 'dans son carnet ou dans ses devis, validés compris.'],
    'combien de temps': ['Combien de temps', bloc(CONFIDENTIALITE, 'Combien de temps'),
      'Si vous êtes artisan, vos devis, en préparation ou validés, sont conservés tant que vous ne les supprimez pas, et partent avec votre compte ; un devis validé garde avec lui sa copie figée et son document. Votre base de postes aussi ; supprimer un devis ne retire pas les phrases que vous en avez rangées dans votre base. Le compteur des numéros de vos devis reste tant que votre compte existe, pour qu’un numéro ne soit jamais redonné à un autre devis de ce compte, et part avec lui.'],
    /* 2c-4b (cahier 2c-4 v3 §8.2, T23, commit 7), CHANGÉ EN LE DISANT : la
       phrase du document rouvert gagne « , et au plus tard à la prochaine
       ouverture d’Opus » — la purge du montage d'OpusApp efface
       `devis-ouverts/`. Rien d'autre ici ; la phrase des fichiers préparés,
       qui suit, est tenue par la section « Étape 2c-4b ». */
    'cookies': ['Cookies et traceurs', bloc(CONFIDENTIALITE, 'Cookies et traceurs'),
      'et le prochain aperçu efface ceux qu’une fermeture forcée aurait laissés. Le document d’un devis que vous validez y est fabriqué lui aussi : Opus l’efface quand ce téléphone l’a rangé dans votre espace privé et, dans tous les cas, au plus tard à votre déconnexion. Un document que vous rouvrez y est téléchargé, puis effacé quand vous le fermez, et à votre déconnexion, et au plus tard à la prochaine ouverture d’Opus.'],
  };
  const absentesE2 = Object.entries(PHRASES_E2).filter(([, [, texte, phrase]]) => typeof texte !== 'string' || !texte.includes(phrase)).map(([n]) => n);
  verifier(`chaque phrase de §E.2 (${Object.keys(PHRASES_E2).length}), en toutes lettres, à sa place — dont la branche du CONTRAT, qui ne s’affiche pas, `
    + 'lue dans sa constante ; et la « décision automatique » ne parle plus au futur (« quand Opus permettra de remettre »)',
  absentesE2.length === 0 && !bloc(CONFIDENTIALITE, 'Une décision automatique, et comment la faire revoir').includes('quand Opus permettra de remettre'),
  absentesE2.join(', '));

  /* LA COLLECTE de `devis_figes` et de `devis_compteurs` : chaque
     colonne, lue dans le schéma, est NOMMÉE dans la phrase de la copie
     figée ou classée technique — comme pour `devis`. */
  const schema4b = readFileSync('supabase/schema.sql', 'utf8').replace(/--[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
  const colonnes4b = (table) => {
    const corps = (schema4b.match(new RegExp(`create table if not exists public\\.${table}\\s*\\(([\\s\\S]*?)\\n\\);`)) || [])[1] || '';
    return [...new Set([
      ...corps.split('\n').map((l) => (l.match(/^\s+([a-z_][a-z0-9_]*)\s+/) || [])[1])
        .filter((c) => c && !['constraint', 'references', 'primary', 'unique', 'check', 'foreign'].includes(c)),
      ...[...schema4b.matchAll(new RegExp(`alter table (?:only )?public\\.${table}\\b([^;]*);`, 'g'))]
        .flatMap((m) => [...m[1].matchAll(/add column (?:if not exists )?([a-z_][a-z0-9_]*)/g)].map((x) => x[1])),
    ])];
  };
  const CLASSEMENT_4B = {
    devis_figes: {
      nommees: {
        instantane: 'une copie figée : ce qui compose sa page ce jour-là',
        empreinte: 'une empreinte de cette copie',
        statut_document: 'l’état d’Opus ce jour-là (en essai ou non)',
        composition: 'la version de l’application qui a composé la page',
        gabarit: 'la version de l’application qui a composé la page',
        document_chemin: 'le document PDF qu’Opus en fabrique, avec son emplacement',
        document_octets: 'sa taille',
        document_etag: 'son empreinte et la date où il a été rangé',
        document_range_le: 'la date où il a été rangé',
      },
      techniques: { devis_id: 'le devis lui-même, déjà nommé', pro_id: 'le compte lui-même, déjà nommé' },
    },
    devis_compteurs: {
      nommees: { annee: 'pour chaque année', dernier: 'le dernier numéro donné à vos devis' },
      techniques: { pro_id: 'le compte lui-même, déjà nommé' },
    },
  };
  const iFigee = collecte.indexOf('Quand vous validez un devis, Opus en garde aussi une copie figée');
  const phraseFigee = iFigee < 0 ? '' : collecte.slice(iFigee, collecte.indexOf('le dernier numéro donné à vos devis.', iFigee) + 'le dernier numéro donné à vos devis.'.length);
  const fautes4b = [];
  for (const [table, { nommees, techniques }] of Object.entries(CLASSEMENT_4B)) {
    const cols = colonnes4b(table);
    if (cols.length < 3) fautes4b.push(`${table} : ${cols.length} colonne(s) lue(s), le contrôle a perdu sa cible`);
    for (const c of cols) if (!(c in nommees) && !(c in techniques)) fautes4b.push(`${table}.${c} n’est ni nommée ni technique`);
    for (const [c, mot] of Object.entries(nommees)) {
      if (!cols.includes(c)) fautes4b.push(`${table}.${c} n’existe plus dans le schéma`);
      if (!phraseFigee.includes(mot)) fautes4b.push(`${table}.${c} : « ${mot} » manque à la phrase de la copie figée`);
    }
  }
  verifier('« Ce que nous collectons » nomme chaque colonne de `devis_figes` et de `devis_compteurs`, LUE DANS LE SCHÉMA, dans la phrase de '
    + 'la copie figée (ou la classe technique, avec sa raison) — une colonne ajoutée sans être nommée rougit',
  phraseFigee === FIGEE && fautes4b.length === 0, fautes4b.join(' · ') || 'la phrase de la copie figée a changé');

  /* LA RÈGLE DE VOCABULAIRE, sur la liste FERMÉE des textes écrits par 4b
     : aucun « remis », « envoyé », « engage », « vérifi », « certifi »,
     « agréé », « garanti », « artisan » — sauf la branche du CONTRAT, qui
     parle de l'artisan à la troisième personne, et les mots ANCIENS hors
     des fragments (« Si vous êtes artisan, » de « Combien de temps »). Une
     frontière de mot à la main : `\b` ne voit pas une lettre accentuée. */
  const { TEXTES_DE_LA_VALIDATION: TV4b, AIDE_VALIDITE: AIDE_VALIDITE_4B } = await import('../src/lib/devis.js');
  const {
    CE_QUE_GARDE_UN_DEVIS_VALIDE: GARDE_4B, TEXTES_DE_LA_PRESENTATION: TP4b, TEXTES_SOUS_TRAITANTS: TST4b,
  } = await import('../src/lib/emetteur.js');
  const { PHRASES_DU_DEVIS_VALIDE } = await import('../src/lib/fabrication-apercu.js');
  const { TEXTES_DE_L_ECRAN } = await import('../src/lib/etapes-apercu.js');
  /* N28bis : les 41 clés de 4a, EN TOUTES LETTRES ; chaque clé de
     `TEXTES_DE_LA_VALIDATION` est classée « de 4a » ou « de 4b ».
     2c-4b (cahier 2c-4 v3 §4.7, commit 6) : `listeVide`, `ficheFige`,
     `ficheARanger` et `suppressionCorps` ont changé de texte ; elles
     RESTENT classées « de 4a » (N28bis garde 83 clés) — la règle de 4b ne
     les juge pas. Elles sont dans `TEXTES_2C4` depuis le commit 8 de 2c-4b,
     jugées par la règle de vocabulaire de 2c-4 (§8.3, section « Étape
     2c-4b », plus bas) : `CLES_4A` n'a donc pas à changer. */
  const CLES_4A = ['pastilleBrouillon', 'pastilleValide', 'pastilleARanger', 'titreDevis', 'titreBrouillons', 'piedTronque', 'listeVide',
    'valideLe', 'carteValide', 'carteARanger', 'sansNumero', 'sesDevisValide', 'sesDevisValideSansDate', 'sesDevisLibelleValide', 'copieFigee',
    'unValide', 'plusieursValides', 'ouvrirLeValide', 'ouvrirLeValideLibelle', 'ficheTitre', 'ficheValideLe', 'ficheValable', 'ficheFige',
    'ficheEssai', 'ficheARanger', 'ficheLecture', 'ficheLectureImpossible', 'ficheSansBloc', 'ficheReessayer', 'ficheRevenir', 'supprimer',
    'suppressionTitre', 'suppressionCorps', 'suppressionConfirmer', 'suppressionAnnuler', 'suppressionEnCours', 'suppressionFaite',
    'suppressionEchecDocument', 'suppressionEchecDevis', 'suppressionInconnueDocument', 'suppressionInconnueDevis'];
  const CLES_4B = ['valider', 'confirmationTitre', 'confirmationCorps', 'confirmationEssai', 'confirmer', 'annuler', 'etapeEnregistrement',
    'etapeValidation', 'etapeFabrication', 'etapeRangement', 'devisValide', 'coupureValidation', 'documentNonRange', 'envoiCoupe',
    'fabricationSurIphone', 'fabricationRefusee', 'documentTropLourd', 'validationEnCours', 'pasValide', 'refaireLApercu', 'nonValide',
    'pasSurCetAppareil', 'basePasPrete', 'mettreAJour', 'motifsNonLus', 'completer', 'presentationInconnue', 'revenirALaPresentation',
    'logoNonLu', 'logoIncomplet', 'logoAChoisir', 'marqueursSurLaPage', 'rouvrir', 'ranger', 'ouvrirSurIphone', 'rangerSurIphone',
    'telechargementImpossible', 'documentAbsent', 'documentRange', 'gesteEnCours', 'suppressionEchecDevisSansDocument',
    /* AJOUTÉE EN LE DISANT (essai sur l'iPhone du 21/12, « il manque
       devisId ») : l'issue d'une erreur sortie de la chaîne. Classée de 4b,
       donc jugée par la règle de vocabulaire. */
    'erreurDeLaChaine'];
  const toutes = Object.keys(TV4b);
  const nonClassees = toutes.filter((k) => !CLES_4A.includes(k) && !CLES_4B.includes(k));
  const enDouble = CLES_4A.filter((k) => CLES_4B.includes(k));
  const fantomes = [...CLES_4A, ...CLES_4B].filter((k) => !toutes.includes(k));
  verifier('N28bis les clés de `TEXTES_DE_LA_VALIDATION` : 41 « de 4a » et 42 « de 4b » (`erreurDeLaChaine` depuis le 21/12), écrites en '
    + 'toutes lettres ; CHAQUE clé classée une fois — une clé nouvelle se classe, et si elle est de 4b, la règle de vocabulaire la juge',
  CLES_4A.length === 41 && CLES_4B.length === 42 && nonClassees.length === 0 && enDouble.length === 0 && fantomes.length === 0
    && toutes.length === 83, `non classées : ${nonClassees.join(', ')} ; en double : ${enDouble.join(', ')} ; fantômes : ${fantomes.join(', ')}`);
  /* La liste FERMÉE des textes de 4b : un NOM, et son texte. N28 : un nom
     sans texte (une clé retirée, un fragment qui n'est plus à sa place)
     rougit — la règle ne juge pas du vide. */
  const fragment = (nom) => PHRASES_E2[nom][2];
  const TEXTES_4B = [
    ...CLES_4B.map((k) => [`TEXTES_DE_LA_VALIDATION.${k}`, TV4b[k]]),
    ['PHRASES_DU_DEVIS_VALIDE.module', PHRASES_DU_DEVIS_VALIDE.module],
    ['PHRASES_DU_DEVIS_VALIDE.moduleAbsent', PHRASES_DU_DEVIS_VALIDE.moduleAbsent],
    ['TEXTES_DE_L_ECRAN.bandeWebValide', TEXTES_DE_L_ECRAN.bandeWebValide],
    ['CGU « Vos devis »', bloc(CGU, 'Vos devis')],
    ['collecte (1)', 'et vos devis, en préparation ou validés, eux-mêmes :'],
    ['collecte (2)', fragment('collecte (2)').slice('et, s’il y a lieu, la demande ou l’urgence d’où ils viennent'.length)],
    ['pourquoi', fragment('pourquoi').slice(fragment('pourquoi').indexOf('Valider et numéroter vos devis'))],
    ['décision automatique', 'et Opus ne vous laisse pas en valider un'],
    ['bloquer', 'mais ne peut pas être validé tant qu’il reste rattaché à une demande ou à une urgence de cette personne —, un devis déjà validé reste tel quel'],
    ['CE_QUI_RESTE_D_UN_CLIENT', fragment('CE_QUI_RESTE_D_UN_CLIENT').slice(fragment('CE_QUI_RESTE_D_UN_CLIENT').indexOf('Un devis validé'))],
    ['SOUS_TRAITANTS_D_UNE_AUTRE_ENTREPRISE', fragment('SOUS_TRAITANTS_D_UNE_AUTRE_ENTREPRISE').slice(fragment('SOUS_TRAITANTS_D_UNE_AUTRE_ENTREPRISE').indexOf('Un devis validé'))],
    ['EXCLUSIONS_DE_L_EXPORT', 'le document d’un devis validé qui n’a pas encore été rangé, dont l’emplacement n’est rendu qu’une fois rangé ;'],
    ['CE_QUI_EST_GARDE', 'validés compris.'],
    ['combien de temps', fragment('combien de temps').slice('Si vous êtes artisan, '.length)],
    ['cookies', fragment('cookies').slice(fragment('cookies').indexOf('Le document d’un devis'))],
    ['ADMIN (espaces privés)', 'Votre logo et les documents de vos devis validés, eux, sont rangés dans des espaces privés à part, que les outils de l’administration d’Opus ne lisent pas.'],
    /* Relecture DROIT-9 du 17/12 : DIX textes écrits ou changés par 4b
       manquaient à la liste — tenus par leur seule copie mot pour mot, un
       mot interdit changé AVEC sa copie passait (MESURÉ : « Un devis déjà
       remis et envoyé garde… »). Ils entrent ici, EN LE DÉCIDANT. Le
       fragment de « Ce que les autres voient de vous » est cherché dans la
       section : absent, il n'a pas de texte (N28 rougit). */
    ['AIDE_VALIDITE', AIDE_VALIDITE_4B],
    ['TEXTES_DE_L_ECRAN.numeroEtDate', TEXTES_DE_L_ECRAN.numeroEtDate],
    ['CE_QUE_GARDE_UN_DEVIS_VALIDE', GARDE_4B],
    ['TEXTES_DE_LA_PRESENTATION.coutDuRetrait', TP4b.coutDuRetrait],
    ['TEXTES_DE_LA_PRESENTATION.coutDuRetraitDemo', TP4b.coutDuRetraitDemo],
    ['TEXTES_DE_LA_PRESENTATION.logoEnregistre', TP4b.logoEnregistre],
    ['TEXTES_DE_LA_PRESENTATION.lesDeuxEnregistres', TP4b.lesDeuxEnregistres],
    ['TEXTES_DE_LA_PRESENTATION.logoRetire', TP4b.logoRetire],
    ['TEXTES_SOUS_TRAITANTS.tiers', TST4b.tiers],
    ['autres voient (espaces privés)', (() => {
      const f = 'le logo de vos devis et les documents de vos devis validés, eux, sont rangés dans des espaces privés.';
      return bloc(CONFIDENTIALITE, 'Ce que les autres voient de vous').includes(f) ? f : '';
    })()],
  ];
  const sansTexte = TEXTES_4B.filter(([, t]) => typeof t !== 'string' || !t.trim()).map(([n]) => n);
  verifier(`N28 chacun des ${TEXTES_4B.length} noms de la liste FERMÉE des textes de 4b a son texte — un nom sans texte rougit (la règle de vocabulaire ne juge pas du vide)`,
    /* 42 clés depuis le 21/12 (`erreurDeLaChaine`, CHANGÉ EN LE DISANT). */
    sansTexte.length === 0 && TEXTES_4B.length === 42 + 3 + 1 + 12 + 10, sansTexte.join(', '));
  const L4 = '(?<![\\p{L}_])';
  const R4 = '(?![\\p{L}_])';
  const MOTS_INTERDITS_4B = [
    ['remis', new RegExp(`${L4}remis(?:e|es)?${R4}`, 'iu')],
    ['envoyé', new RegExp(`${L4}envoyé(?:e|s|es)?${R4}`, 'iu')],
    ['engage', new RegExp(`${L4}engag\\p{L}*`, 'iu')],
    ['vérifi', new RegExp(`${L4}vérifi\\p{L}*`, 'iu')],
    ['certifi', new RegExp(`${L4}certifi\\p{L}*`, 'iu')],
    ['agréé', new RegExp(`${L4}agréé\\p{L}*`, 'iu')],
    ['garanti', new RegExp(`${L4}garanti\\p{L}*`, 'iu')],
    ['artisan', new RegExp(`${L4}artisan\\p{L}*`, 'iu')],
    /* Relecture DROIT-1 du 17/12 : le NOM « envoi » aussi — dans ces écrans,
       il dit l'envoi AU CLIENT, qui n'existe pas encore (« l’envoi viendra
       dans une prochaine version d’Opus »). Ajouté EN FIN de liste : les
       indices [4] et [7] sont jugés plus bas. « enverrez » n'est pas
       « envoi » (`envois?` exige le mot entier). */
    ['envoi', new RegExp(`${L4}envois?${R4}`, 'iu')],
  ];
  /* UNE exception NOMMÉE pour « vérifi » : la consigne « vérifiez votre
     réseau » (un impératif, la même que `messageClair`), dans
     `telechargementImpossible` — ce n'est pas une affirmation qu'Opus aurait
     vérifié quoi que ce soit. Toute autre forme reste refusée. */
  const CONSIGNE_RESEAU = 'vérifiez votre réseau';
  const fautesVocab = [];
  for (const [nom, t] of TEXTES_4B) {
    const juge = typeof t === 'string' ? t.split(CONSIGNE_RESEAU).join('') : t;
    for (const [mot, re] of MOTS_INTERDITS_4B) if (typeof juge === 'string' && re.test(juge)) fautesVocab.push(`${nom} : « ${mot} »`);
  }
  /* La seule exception, NOMMÉE : la branche du contrat (« du compte de
     l’artisan », à la troisième personne) — jugée sans le mot « artisan ». */
  const contrat = fragment('SOUS_TRAITANTS_D_UNE_AUTRE_ENTREPRISE_CONTRAT');
  const contrat4b = contrat.slice(contrat.indexOf('Un devis validé'));
  MOTS_INTERDITS_4B.filter(([mot]) => mot !== 'artisan').forEach(([mot, re]) => { if (re.test(contrat4b)) fautesVocab.push(`branche du contrat : « ${mot} »`); });
  verifier('la règle de vocabulaire sur la liste FERMÉE des textes écrits par 4b (les 42 clés, les phrases du module, la bande du navigateur, '
    + 'la CGU, les fragments de §E.2, et les dix textes de DROIT-9) : aucun « remis », « envoyé », « engage », « vérifi », « certifi », '
    + '« agréé », « garanti », « artisan », ni le nom « envoi » (DROIT-1) '
    + '— seule la branche du contrat garde « l’artisan », et la consigne « vérifiez votre réseau » ; « enverrez » n’est pas « envoyé »',
  fautesVocab.length === 0 && MOTS_INTERDITS_4B.every(([, re]) => !re.test('vous l’enverrez')) && MOTS_INTERDITS_4B[7][1].test('Artisans')
    && MOTS_INTERDITS_4B[8][1].test('L’envoi de son document') && !MOTS_INTERDITS_4B[8][1].test('un envoyeur')
    && MOTS_INTERDITS_4B[4][1].test('certifié') && MOTS_INTERDITS_4B[0][1].test('un devis remis') && !MOTS_INTERDITS_4B[0][1].test('un compromis'),
  fautesVocab.join(' · '));
}

/* ================================================================== */
/*  2c-4b, COMMIT 7 (cahier 2c-4 v3 §6.5, §8) — ENVOYER UN DEVIS À SON   */
/*  CLIENT : la version et son bloc d'historique, et chaque phrase de    */
/*  §8.2 en toutes lettres, À SA PLACE. Les deux phrases des conditions  */
/*  sont celles que le propriétaire a APPROUVÉES MOT POUR MOT le          */
/*  22/12/2026 (« Vos devis » : `CGU_VOS_DEVIS` ; « Bloquer quelqu’un » : */
/*  `BLOQUER_RELU`, plus haut). Une phrase ajoutée APRÈS un fragment figé */
/*  n'est jugée, côté vocabulaire, que par la règle de 2c-4 (commit 8,   */
/*  `TEXTES_2C4`) — sauf celle de « Vos devis », jugée AUSSI par la règle */
/*  de 4b, qui juge la CGU entière (DROIT-m11).                          */
/* ================================================================== */
console.log('\nÉtape 2c-4b — envoyer un devis à son client : la version, son historique, et chaque phrase de §8.2 à sa place');
{
  const plat = (t) => String(t || '').replace(/\s+/g, ' ').trim();
  const bloc = (liste, titre) => (liste.find((b) => b.titre === titre) || {}).texte || '';
  const sourceLegal = readFileSync('src/data/legal.js', 'utf8');
  const constanteLegal = (nom) => {
    const m = new RegExp(`\\nconst ${nom} = ((?:'(?:[^'\\\\]|\\\\.)*'\\s*\\+?\\s*)+);`).exec(sourceLegal);
    return m ? Function(`return ${m[1]}`)() : null;
  };

  /* S64 (2c-4) : une version NOUVELLE — jamais celle de 2c-3b-4b (la règle
     du 24/10 : deux textes ne portent jamais la même version) —, et jamais
     plus loin que le lendemain (le plafond, M-7). Aucune donnée nouvelle
     n'est collectée (Q2 = A) : c'est le fond des CONDITIONS qui change. */
  const demain = new Date(Date.now() + 86400e3).toISOString().slice(0, 10);
  verifier('S64 (2c-4) VERSION est plus récente que celle de 2c-3b-4b (2026-12-17) — les conditions changent (« Vos devis », « Bloquer '
    + 'quelqu’un ») — et jamais après demain (M-7)',
  /^\d{4}-\d{2}-\d{2}$/.test(VERSION) && VERSION > '2026-12-17' && VERSION <= demain, `VERSION = ${VERSION}`);

  /* N24 (2c-4) : le bloc d'historique de 2c-4 porte sa date (« 22/12/2026 —
     ENVOYER UN DEVIS À SON CLIENT (étape 2c-4 »), nomme ses faits, et il est
     suivi de « VERSION PRÉCÉDENTE : '2026-12-17' ».
     2c-5a (cahier 2c-5 v2 §6.4), CHANGÉ EN LE DISANT : depuis que `VERSION`
     a monté (2c-5a), ce bloc ne suit plus `VERSION` : il suit « VERSION
     PRÉCÉDENTE : '2026-12-22' », qui suit le bloc de 2c-5a — comme celui de
     2c-3b-4b depuis 2c-4 ; la section « Étape 2c-5a », plus bas, tient le
     bloc qui suit `VERSION`. Sa date est désormais écrite en dur : celle de
     la version de 2c-4, le 22/12/2026. */
  const ancre2c4 = "/* VERSION PRÉCÉDENTE : '2026-12-22'. */";
  const iVersion = sourceLegal.indexOf(ancre2c4);
  const apresVersion = iVersion < 0 ? '' : sourceLegal.slice(iVersion + ancre2c4.length).trimStart();
  const finHist = apresVersion.startsWith('/*') ? apresVersion.indexOf('*/') : -1;
  const histoire = finHist < 0 ? '' : plat(apresVersion.slice(0, finHist));
  const dateFr = '22/12/2026';
  const ATTENDUS_HISTOIRE = ['ENVOYER UN DEVIS À SON CLIENT (étape 2c-4', 'AUCUNE migration', 'UN GESTE NOUVEAU, CELUI DE L\'ARTISAN',
    '« Envoyer à votre client »', 'feuille de partage', 'CE QU\'OPUS NE VOIT PAS ET NE GARDE PAS', 'LES FICHIERS PRÉPARÉS',
    'jamais à la réponse de la feuille', 'UNE BASE LÉGALE', 'LE JUSTIFICATIF D\'UN SOUS-TRAITANT PART', 'LA COPIE RESTE CHEZ LE CLIENT',
    '« BLOQUER QUELQU\'UN »', '« VOS DEVIS », À LA FIN', 'approuvée le 22/12, mot pour mot', 'Q3', 'Q4', "RIEN D'AUTRE",
    '« Ce que nous collectons » ne change pas', 'LA MÊME LIMITE', '2019/1150', 'ré-accepter'];
  verifier('N24 (2c-4) le bloc d’historique « ENVOYER UN DEVIS À SON CLIENT » suit IMMÉDIATEMENT « VERSION PRÉCÉDENTE : \'2026-12-22\' » (2c-5a), porte sa date, nomme les faits '
    + '(le geste de l’artisan, ce qu’Opus ne voit pas, les fichiers préparés et leur effacement, la base légale, le justificatif d’un '
    + 'sous-traitant, la copie qui reste, le blocage, « Vos devis », Q3 et Q4, « RIEN D’AUTRE », la limite connue) — et il est suivi de '
    + '« VERSION PRÉCÉDENTE : \'2026-12-17\' »',
  dateFr !== '' && histoire.startsWith(`/* ${dateFr} — ENVOYER UN DEVIS À SON CLIENT (étape 2c-4`)
    && ATTENDUS_HISTOIRE.every((x) => histoire.includes(x))
    && apresVersion.slice(finHist + 2).trimStart().startsWith("/* VERSION PRÉCÉDENTE : '2026-12-17'. */"),
  histoire ? ATTENDUS_HISTOIRE.filter((x) => !histoire.includes(x)).map((x) => `« ${x} » manque`).join(' · ') || `le début ou la suite (${dateFr})`
    : 'aucun bloc juste après « VERSION PRÉCÉDENTE : \'2026-12-22\' »');

  /* CHAQUE PHRASE DE §8.2, EN TOUTES LETTRES, à SA place : son texte, et
     le FRAGMENT qui la précède immédiatement (la phrase ne s'insère pas
     n'importe où — DROIT-M9 pour « À qui… », DROIT-M10 pour les clients).
     Les écarts au cahier v3, dits dans `legal.js` et dans le commit : « Ce
     que les autres voient de vous » (le cahier en disait plus que le code)
     et « Cookies et traceurs » (« avant », plus « juste avant »). */
  const clients = bloc(CONFIDENTIALITE, 'Les clients que vous enregistrez');
  const sourceClients = (() => {
    const i = sourceLegal.indexOf("titre: 'Les clients que vous enregistrez'");
    return i < 0 ? '' : sourceLegal.slice(i, sourceLegal.indexOf("titre: 'À qui vos données sont transmises'", i));
  })();
  /* La branche du contrat ne s'affiche pas : son texte se lit dans la
     source, entre « : 'Le carnet de clients d’un artisan » et la fin de la
     section, chaînes jointes. */
  const brancheContrat = (() => {
    const m = /\n\s*: ('Le carnet de clients d’un artisan[\s\S]*?),\n\s*\},\n/.exec(sourceClients);
    if (!m) return '';
    try {
      return Function('SOUS_TRAITANTS_D_UNE_AUTRE_ENTREPRISE_CONTRAT', 'CE_QUI_RESTE_D_UN_CLIENT', `return ${m[1]}`)(
        constanteLegal('SOUS_TRAITANTS_D_UNE_AUTRE_ENTREPRISE_CONTRAT'), constanteLegal('CE_QUI_RESTE_D_UN_CLIENT'));
    } catch (e) { return ''; }
  })();
  const PHRASES_2C4 = {
    /* 2c-5a (cahier 2c-5 v2 §6.2, DROIT-15), CHANGÉ EN LE DISANT : la phrase
       de 2c-4 suit désormais la phrase de 2c-5a, dont la fin devient son
       fragment ; « page, et le garde. » précède la phrase de 2c-5a (tenu
       par la section « Étape 2c-5a »).
       2c-5b (plan 2c-5b, étape 6), CHANGÉ EN LE DISANT : elle suit désormais
       la phrase de 2c-5b, dont la fin devient son fragment. */
    'CGU « Vos devis »': [bloc(CGU, 'Vos devis'), 'votre client, s’il l’a déjà, peut encore l’accepter.',
      'Avec « Envoyer à votre client », c’est vous qui transmettez, sous votre responsabilité, le document d’un devis validé et ses pièces, par l’application de votre téléphone que vous choisissez — y compris quand Opus vous signale qu’une pièce manque ou qu’une attestation a pris fin ; Opus ne l’envoie pas lui-même, ne sait pas s’il est arrivé, et n’en garde aucune trace.'],
    'CGU « Bloquer quelqu’un »': [bloc(CGU, 'Bloquer quelqu’un'), 'et l’artisan qu’il concerne le lit toujours.',
      'Envoyer un devis déjà validé passe par les applications de votre téléphone, hors d’Opus : le blocage ne l’arrête pas.'],
    'À qui vos données sont transmises': [bloc(CONFIDENTIALITE, 'À qui vos données sont transmises'),
      'transferts hors Union européenne reposent sur les clauses contractuelles types de la Commission européenne.',
      'Quand vous envoyez un devis à votre client, Opus ne le transmet à personne : votre téléphone ouvre sa feuille de partage, et c’est l’application que vous choisissez qui l’achemine, selon ses propres conditions — ce n’est pas un prestataire d’Opus.'],
    'Les clients que vous enregistrez (branche affichée)': [clients, 'vous pouvez les exporter et les supprimer à tout moment ; et ils partent entièrement avec votre compte.',
      'Le document d’un devis validé porte le nom de votre client, et son adresse si sa fiche en a une. Quand vous le lui transmettez, c’est vous qui le faites, par l’application de votre téléphone que vous choisissez : Opus ne le transmet à personne, et ce que vous lui avez transmis reste chez lui, même si vous supprimez ensuite le devis ou votre compte.'],
    'Les clients que vous enregistrez (branche du contrat)': [brancheContrat, 'et les restitue ou les efface sur demande.',
      'Le document d’un devis validé porte le nom du client, et son adresse si sa fiche en a une ; c’est l’artisan qui le lui transmet, par l’application de son téléphone qu’il choisit : l’éditeur ne le transmet à personne, et ce que l’artisan lui a transmis reste chez lui, même si le devis ou le compte de l’artisan est supprimé ensuite.'],
    'CE_QUI_RESTE_D_UN_CLIENT': [constanteLegal('CE_QUI_RESTE_D_UN_CLIENT'), 'seule la suppression du devis, ou du compte, les efface.',
      'Ce que vous avez déjà transmis à votre client reste chez lui : supprimer le devis dans Opus ne l’efface pas chez lui.'],
    'SOUS_TRAITANTS_D_UNE_AUTRE_ENTREPRISE': [constanteLegal('SOUS_TRAITANTS_D_UNE_AUTRE_ENTREPRISE'), 'seule la suppression du devis, ou de votre compte, les efface.',
      'Quand vous envoyez à votre client un devis qui dit que cette entreprise détient un label, Opus prépare son justificatif pour l’accompagner ; une fois chez votre client, supprimer ce devis dans Opus ne l’efface pas chez lui.'],
    'SOUS_TRAITANTS_D_UNE_AUTRE_ENTREPRISE_CONTRAT': [constanteLegal('SOUS_TRAITANTS_D_UNE_AUTRE_ENTREPRISE_CONTRAT'), 'seule la suppression du devis, ou du compte de l’artisan, les efface.',
      'Quand l’artisan envoie à son client un devis qui dit que cette entreprise détient un label, l’éditeur prépare son justificatif pour l’accompagner ; une fois chez le client, supprimer ce devis ne l’efface pas chez lui.'],
    'Cookies et traceurs': [bloc(CONFIDENTIALITE, 'Cookies et traceurs'),
      'Un document que vous rouvrez y est téléchargé, puis effacé quand vous le fermez, et à votre déconnexion, et au plus tard à la prochaine ouverture d’Opus.',
      'Le document d’un devis et ses pièces, quand vous les préparez pour votre client, y sont téléchargés avant que votre téléphone ouvre sa feuille de partage : Opus les efface quand vous quittez la fiche du devis, quand vous en préparez de nouveaux, et au plus tard à la prochaine ouverture d’Opus ou à votre déconnexion. L’application que vous choisissez pour l’envoyer en garde sa propre copie, selon ses règles.'],
    'Pourquoi, et sur quelle base': [bloc(CONFIDENTIALITE, 'Pourquoi, et sur quelle base'), 'et intérêt légitime à ce qu’un numéro ne soit jamais donné deux fois dans votre compte.',
      'Télécharger sur votre téléphone le document d’un devis validé et ses pièces, pour que vous les transmettiez à votre client : exécution du contrat.'],
    'Ce que nous ne collectons pas': [bloc(CONFIDENTIALITE, 'Ce que nous ne collectons pas'), 'elle ne s’affiche qu’à vous, dans « Mon entreprise ».',
      'Quand vous envoyez un devis, Opus ne sait pas à qui, ne voit pas le message tel que vous l’envoyez, et ne garde pas l’application choisie.'],
    'Vos documents professionnels': [bloc(CONFIDENTIALITE, 'Vos documents professionnels'), 'que vous joignez dans « Mon entreprise » servent à accompagner vos devis.',
      'Opus prépare ceux qu’un devis validé cite, pour qu’ils l’accompagnent quand vous l’envoyez à votre client.'],
    'Ce que les autres voient de vous': [bloc(CONFIDENTIALITE, 'Ce que les autres voient de vous'), 'il prend l’engagement écrit dans les conditions d’utilisation.',
      'Votre client ne voit le document d’un devis validé et les pièces qu’il cite que quand vous les lui envoyez vous-même, depuis votre téléphone.'],
  };
  const fautes = [];
  for (const [nom, [texte, avant, phrase]] of Object.entries(PHRASES_2C4)) {
    const t = plat(texte);
    if (!t) { fautes.push(`${nom} : texte introuvable`); continue; }
    if (t.split(phrase).length !== 2) { fautes.push(`${nom} : la phrase manque, ou est en double`); continue; }
    if (!t.includes(`${avant} ${phrase}`)) fautes.push(`${nom} : la phrase n’est pas juste après « ${avant.slice(-50)} »`);
  }
  verifier(`chaque phrase de §8.2 (${Object.keys(PHRASES_2C4).length}), en toutes lettres, une fois, JUSTE APRÈS son fragment — dont la `
    + 'branche du CONTRAT, qui ne s’affiche pas, lue dans sa source ; la phrase de « À qui… » APRÈS les clauses contractuelles types (DROIT-M9)',
  fautes.length === 0, fautes.join(' · '));
  /* Les phrases de la CGU sont à la FIN de « Vos devis » ; celle de « À
     qui… », à la FIN de sa section (rien n'est venu après elle). */
  verifier('la phrase approuvée de « Vos devis » FINIT la CGU, et celle de « À qui… » finit sa section',
    plat(bloc(CGU, 'Vos devis')).endsWith('n’en garde aucune trace.')
      && plat(bloc(CONFIDENTIALITE, 'À qui vos données sont transmises')).endsWith('ce n’est pas un prestataire d’Opus.'));
  /* LES SECTIONS QUE 2c-4 CHANGE, ET QU'AUCUNE EMPREINTE NE TENAIT : sans
     elle, une phrase CONTRAIRE ajoutée ailleurs dans la même section (« Opus
     garde l’application choisie pour un envoi », MESURÉ au banc du commit 7)
     passait, la nôtre restant en place. Leur texte entier se compare donc à
     une EMPREINTE (espaces réduits), comme les sections de l'étape M2 du lot
     S-d : changer un de ces textes se DÉCIDE — VERSION, son historique, et
     cette empreinte. « Les clients que vous enregistrez » : la branche
     AFFICHÉE (`EDITEUR.contratSousTraitance` faux). */
  const { createHash } = await import('node:crypto');
  const empreinte = (t) => createHash('sha256').update(String(t).replace(/\s+/g, ' ').trim()).digest('hex');
  /* 2c-5a (cahier 2c-5 v2 §6.1, §7.3), CHANGÉES EN LE DISANT : « Ce que
     nous ne collectons pas » gagne, à la fin, « Opus ne recueille pas la
     signature de votre client : quand vous notez qu’il a accepté un devis,
     c’est votre déclaration. » (empreinte d'avant : fe979f3e…) ; « Pourquoi,
     et sur quelle base », après la phrase de 2c-4, « Noter la réponse de
     votre client à un devis validé, et garder cette note : exécution du
     contrat. » (empreinte d'avant : 409da8af…). Rien d'autre ; les deux
     phrases sont tenues en toutes lettres par « Étape 2c-5a ». « Les clients
     que vous enregistrez » ne change pas : sa branche AFFICHÉE est la même
     (la réponse entre dans la branche du contrat, qui ne s'affiche pas). */
  const EMPREINTES_2C4 = {
    'Ce que nous ne collectons pas': 'b9381dc389f7ab73afc5038047bafd28c12dd79ccc7211dd5fae263102444e41',
    'Vos documents professionnels': '782c1261c88c658a2433dbdc306793f9b8ed11578a852926f8c3574978223121',
    'Pourquoi, et sur quelle base': 'b7c487def845143ed0812beeed8acafc3dedb6867a66acaea5b08783f98da0ec',
    'Les clients que vous enregistrez': '1feb8c7c4f8af580881a2d6c8ea849527f2905666efd6eac98096db819cb7c60',
  };
  for (const [titre, attendue] of Object.entries(EMPREINTES_2C4)) {
    const t = bloc(CONFIDENTIALITE, titre);
    const e = empreinte(t);
    verifier(`« ${titre} » (2c-4) : mot pour mot le texte relu (empreinte)`, t.length > 0 && e === attendue,
      t.length === 0 ? 'section introuvable' : `empreinte ${e} — si le changement est voulu : VERSION, historique, puis cette empreinte`);
  }
  /* RIEN D'AUTRE (Q2 = A) : aucune donnée collectée en plus — « Ce que nous
     collectons » ne nomme ni l'envoi, ni l'application choisie, ni le
     destinataire. Son empreinte, plus haut, n'a pas bougé. */
  const collecte = bloc(CONFIDENTIALITE, 'Ce que nous collectons');
  verifier('« Ce que nous collectons » ne change pas (Q2 = A) : il ne nomme ni l’envoi, ni la feuille de partage, ni l’application choisie, '
    + 'ni le destinataire',
  !/feuille de partage|Envoyer à votre client|application (?:que vous )?choisi|destinataire|envoi/i.test(collecte));

  /* ---------------------------------------------------------------- */
  /*  LA RÈGLE DE VOCABULAIRE DE 2c-4 (commit 8 ; cahier v3 §8.3,      */
  /*  §6.5 ; DROIT-M2, DROIT-M3, CTL-20). Opus n'affirme jamais de lui- */
  /*  même qu'un devis est envoyé, reçu, remis, arrivé, parti, joint… : */
  /*  il ne le sait pas (garantie 10, Q2 = A). Elle s'applique à la     */
  /*  liste FERMÉE `TEXTES_2C4` ET aux SORTIES de `contenuDuVolet` et de */
  /*  `messageDAccompagnement`, les valeurs tapées remplacées par un    */
  /*  jeton neutre avant le jugement.                                   */
  /* ---------------------------------------------------------------- */
  const { TEXTES_DE_L_ENVOI: TE, contenuDuVolet, messageDAccompagnement } = await import('../src/lib/envoi-devis.js');
  const { TEXTES_DE_LA_VALIDATION: TV } = await import('../src/lib/devis.js');
  const { phraseDesPiecesAJoindre } = await import('../src/lib/etapes-apercu.js');
  const { ETATS_DU_VOLET_EXEMPLE } = await import('../src/data/volet-exemples.js');

  /* LES CLÉS DE `TEXTES_DE_L_ENVOI`, EN TOUTES LETTRES : une clé ajoutée
     sans être écrite ici rougit — et une fois écrite, la règle la juge. */
  const CLES_DE_L_ENVOI = ['bouton', 'surIphone', 'demonstration', 'documentEnDemonstration', 'moduleAbsent', 'essaiAilleurs',
    'rouvrirEnCours', 'preparation', 'avancement', 'avancementSansTaille', 'titre', 'titreEssai', 'sousTitre', 'sousTitreSansClient',
    'manquanteUne', 'manquantesPlusieurs', 'manqueDecennale', 'manqueSigne', 'manqueSousTraitant', 'raisonIntrouvable',
    'raisonSansFichier', 'raisonType', 'coutDecennaleManquante', 'coutLabelManquant', 'suiteManquantes', 'avisDecennaleFinie',
    'avisDecennalesFinies', 'avisDecennalesEnPartieFinies', 'corps', 'essai', 'accord', 'neuf', 'labelAvantSignature', 'listeTitre',
    'ligneDevis', 'ligneDecennale', 'ligneSigne', 'ligneSousTraitant', 'typePdf', 'typeImage', 'avisImage', 'avisFormatImage', 'avisPoids',
    'avisEmpreinte', 'ouvrir', 'ouvrirQuandMeme', 'annuler', 'feuilleDemandee', 'termine', 'ferme', 'rouvrirFeuille', 'erreurFeuille',
    'fichiersAbsents', 'revenir', 'reessayer', 'refusReseau', 'refusTelechargement', 'refusLent', 'refusArrierePlan',
    'refusDocumentDifferent', 'documentAbsentEnvoi', 'refusPieceDifferente', 'refusDevisDisparu', 'refusBloc', 'refusBlocIllisible',
    'refusInattendu', 'pieceDecennale', 'piecesDecennales', 'pieceSigne', 'pieceSousTraitant', 'objetMessage',
    'objetMessageSansEntreprise', 'messageEssai', 'messageBonjour', 'messageSansPiece', 'messageAvecPieces'];
  const clesEnvoi = Object.keys(TE);
  const nonEcrites = clesEnvoi.filter((k) => !CLES_DE_L_ENVOI.includes(k));
  const fantomesEnvoi = CLES_DE_L_ENVOI.filter((k) => !clesEnvoi.includes(k));
  verifier('2c-4 : les 76 clés de `TEXTES_DE_L_ENVOI` sont écrites en toutes lettres dans le contrôle — une clé nouvelle se classe, et la '
    + 'règle de vocabulaire de 2c-4 la juge',
  CLES_DE_L_ENVOI.length === 76 && clesEnvoi.length === 76 && nonEcrites.length === 0 && fantomesEnvoi.length === 0
    && new Set(CLES_DE_L_ENVOI).size === 76, `non écrites : ${nonEcrites.join(', ')} ; fantômes : ${fantomesEnvoi.join(', ')}`);

  /* LA LISTE FERMÉE `TEXTES_2C4` : un NOM, et son texte. Les quatre textes
     de la fiche et de la suppression changés par 2c-4 (commit 6 ; ils
     restent classés « de 4a » par N28bis, qui garde 83 clés), les phrases
     que `phraseDesPiecesAJoindre` peut rendre (ses quatre phrases, la
     première sous ses deux formes), et les treize phrases de §8.2. */
  const TEXTES_2C4 = [
    ...CLES_DE_L_ENVOI.map((k) => [`TEXTES_DE_L_ENVOI.${k}`, TE[k]]),
    ...['listeVide', 'ficheFige', 'ficheARanger', 'suppressionCorps'].map((k) => [`TEXTES_DE_LA_VALIDATION.${k}`, TV[k]]),
    ...[[true, 0], [true, 1], [true, 2], [false, 1], [false, 2]].map(([d, n]) => [`phraseDesPiecesAJoindre(${d}, ${n})`, phraseDesPiecesAJoindre(d, n)]),
    ...Object.entries(PHRASES_2C4).map(([nom, [, , phrase]]) => [`§8.2 ${nom}`, phrase]),
  ];
  const sansTexte2c4 = TEXTES_2C4.filter(([, t]) => typeof t !== 'string' || !t.trim()).map(([n]) => n);
  verifier(`2c-4 : chacun des ${TEXTES_2C4.length} noms de la liste FERMÉE \`TEXTES_2C4\` a son texte (76 + 4 + 5 + 13) — un nom sans texte rougit`,
    sansTexte2c4.length === 0 && TEXTES_2C4.length === 76 + 4 + 5 + 13, sansTexte2c4.join(', '));

  /* LA RÈGLE : celle de 4b SAUF le nom « envoi » (le geste existe : c'est
     l'artisan qui le fait), même frontière de mot à la main (`\b` ne voit
     pas une lettre accentuée), plus les RACINES de §8.3. */
  const L2 = '(?<![\\p{L}_])';
  const R2 = '(?![\\p{L}_])';
  const RACINES_2C4 = [
    ['remis', `${L2}remis(?:e|es)?${R2}`], ['envoyé', `${L2}envoyé(?:e|s|es)?${R2}`], ['engage', `${L2}engag\\p{L}*`],
    ['vérifi', `${L2}vérifi\\p{L}*`], ['certifi', `${L2}certifi\\p{L}*`], ['agréé', `${L2}agréé\\p{L}*`], ['garanti', `${L2}garanti\\p{L}*`],
    ['artisan', `${L2}artisan\\p{L}*`],
    ['arriv', `${L2}arriv\\p{L}*`], ['reçu', `${L2}reçu(?:e|s|es)?${R2}`], ['recevr', `${L2}recevr\\p{L}*`], ['réception', `${L2}réception\\p{L}*`],
    ['transmis', `${L2}transmis(?:e|es)?${R2}`], ['transmettr', `${L2}transmettr\\p{L}*`], ['expédi', `${L2}expédi\\p{L}*`],
    ['parvenu', `${L2}parvenu(?:e|s|es)?${R2}`], ['parti', `${L2}parti(?:e|s|es)?${R2}`], ['réussi', `${L2}réussi\\p{L}*`],
    ['joint', `${L2}joint(?:e|s|es)?${R2}`], ['ci-joint', `${L2}ci-joint\\p{L}*`], ['annexé', `${L2}annexé(?:e|s|es)?${R2}`],
    ['livré', `${L2}livré(?:e|s|es)?${R2}`], ['délivré', `${L2}délivré(?:e|s|es)?${R2}`], ['s’envoie', `${L2}s[’']envoi(?:e|ent)${R2}`],
    ['Opus + verbe', `${L2}Opus${R2}.{0,20}?${L2}(?:envoie|enverra|envoyer|a envoyé|transmet|a transmis|transmettra|achemine)${R2}`],
  ].map(([nom, src]) => [nom, new RegExp(src, 'giu')]);
  /* LES PHRASES PERMISES, en toutes lettres, chacune avec sa raison (une
     négation, une condition, un geste de l'artisan, ou le texte d'une loi
     repris par référence). Un passage attrapé doit être couvert EN ENTIER
     par l'une d'elles ; une phrase permise qui ne couvre plus rien rougit
     (la liste ne pourrit pas). Mesurée le 22/12/2026 sur `TEXTES_2C4` et
     sur les sorties : le cahier en annonçait d'autres (« l’éditeur ne le
     transmet à personne », « Opus ne sait pas à qui ») que la règle
     n'attrape pas — elles n'y sont donc pas (DROIT-M2 : la liste se mesure
     à la construction). `seulement` : la phrase n'est permise que dans
     ces textes (les deux formes du CONTRAT, à la troisième personne). */
  const PERMISES_2C4 = [
    ['Opus ne saura pas si le message est parti, ni s’il est arrivé', 'une négation : Opus ne le sait pas (`corps`)'],
    ['Opus ne sait pas si le devis est arrivé chez votre client', 'une négation (`termine`)'],
    ['rien n’est parti', 'une négation : chaque refus le dit'],
    ['Rien n’est parti', 'une négation (`refusPieceDifferente`)'],
    ['vérifiez votre réseau', 'une consigne (un impératif), la même que `messageClair` — l’exception de 4b'],
    ['tout engagement de payer', 'l’engagement du CLIENT, le texte du code de la construction repris par référence (`neuf`, T25)'],
    ['S’il est déjà parti chez votre client', 'une condition (`suppressionCorps`)'],
    ['n’est pas encore jointe', 'une négation (`phraseDesPiecesAJoindre`)'],
    ['n’est pas encore joint', 'une négation (`phraseDesPiecesAJoindre`)'],
    ['ne sont pas encore joints', 'une négation (`phraseDesPiecesAJoindre`)'],
    ['Opus ne l’envoie pas lui-même', 'une négation (la CGU « Vos devis »)'],
    ['ne sait pas s’il est arrivé', 'une négation (la CGU « Vos devis »)'],
    ['Opus ne le transmet à personne', 'une négation (« À qui… », la branche affichée de « Les clients… »)'],
    ['ce que vous lui avez transmis', 'le geste de l’artisan (la branche affichée de « Les clients… »)'],
    ['Ce que vous avez déjà transmis à votre client', 'le geste de l’artisan (`CE_QUI_RESTE_D_UN_CLIENT`)'],
    ['c’est l’artisan qui le lui transmet', 'la troisième personne du CONTRAT', ['§8.2 Les clients que vous enregistrez (branche du contrat)']],
    ['ce que l’artisan lui a transmis', 'le geste de l’artisan, à la troisième personne du CONTRAT', ['§8.2 Les clients que vous enregistrez (branche du contrat)']],
    ['le compte de l’artisan', 'la troisième personne du CONTRAT', ['§8.2 Les clients que vous enregistrez (branche du contrat)']],
    ['Quand l’artisan envoie à son client', 'la troisième personne du CONTRAT', ['§8.2 SOUS_TRAITANTS_D_UNE_AUTRE_ENTREPRISE_CONTRAT']],
  ];
  const JETON = '⟦tapé⟧';
  /* Les passages attrapés d'un texte qu'aucune phrase permise ne couvre ;
     `servies` reçoit les phrases permises qui ont servi. */
  const servies = new Set();
  const passagesRefuses = (nom, texte, permises = PERMISES_2C4) => {
    const t = String(texte);
    const zones = [];
    for (const [phrase, , seulement] of permises) {
      if (seulement && !seulement.includes(nom)) continue;
      for (let i = t.indexOf(phrase); i >= 0; i = t.indexOf(phrase, i + 1)) zones.push([i, i + phrase.length, phrase]);
    }
    const refuses = [];
    for (const [racine, re] of RACINES_2C4) {
      re.lastIndex = 0;
      for (const m of t.matchAll(re)) {
        const a = m.index;
        const b = a + m[0].length;
        const z = zones.find(([d, f]) => d <= a && b <= f);
        if (z) servies.add(z[2]);
        else refuses.push(`« ${racine} » : …${t.slice(Math.max(0, a - 30), b + 15)}…`);
      }
    }
    return refuses;
  };
  const fautes2c4 = [];
  for (const [nom, t] of TEXTES_2C4) passagesRefuses(nom, t).forEach((x) => fautes2c4.push(`${nom} : ${x}`));

  /* LES SORTIES COMPOSÉES (CTL-20) : les trente états d'exemple du volet,
     puis chacun de leurs états `pret` avec des VALEURS TAPÉES qui portent
     les mots interdits (un intitulé de signe, une raison sociale de
     sous-traitant, le nom du client, la pièce d'un refus) — remplacées par
     un jeton neutre AVANT le jugement : seul ce qu'Opus écrit est jugé. Et
     le message d'accompagnement, sur leurs fichiers, avec et sans pièce,
     en essai ou non, avec un nom d'entreprise tapé. */
  const TAPES = ['Isolation envoyée, reçue et transmise', 'Label joint, annexé et livré', 'Artisan parti, arrivé'];
  const tape = (i) => TAPES[i % TAPES.length];
  const avecTapes = (etat, k) => {
    const e = JSON.parse(JSON.stringify(etat));
    if (e.pret) {
      (e.pret.fichiers || []).forEach((f, i) => { if (f.genre === 'signe' || f.genre === 'sous_traitant') f.libelle = tape(k + i); });
      (e.pret.manquantes || []).forEach((m, i) => { if (m.genre !== 'decennale') m.libelle = tape(k + i + 1); });
      if (e.pret.devis) e.pret.devis.client = tape(k + 2);
    }
    if (e.refus && typeof e.refus.valeur === 'string') e.refus.valeur = tape(k);
    return e;
  };
  const sortiesDuVolet = (etat) => {
    const c = contenuDuVolet(etat);
    return [...c.blocs.map((b) => b.texte), ...c.boutons.map((b) => b.texte), c.annonce].filter((x) => typeof x === 'string');
  };
  const neutre = (t) => TAPES.reduce((acc, v) => acc.split(v).join(JETON), String(t));
  let composees = 0;
  let tapesVus = 0;
  ETATS_DU_VOLET_EXEMPLE.forEach((etat, k) => {
    for (const [variante, e] of [['tel quel', etat], ['valeurs tapées', avecTapes(etat, k)]]) {
      for (const t of sortiesDuVolet(e)) {
        composees += 1;
        if (TAPES.some((v) => t.includes(v))) tapesVus += 1;
        passagesRefuses('sortie du volet', neutre(t)).forEach((x) => fautes2c4.push(`état ${k} (${variante}) : ${x}`));
      }
    }
  });
  const messages = [];
  const fichiersPret = ETATS_DU_VOLET_EXEMPLE.filter((e) => e.etape === 'pret').map((e) => e.pret.fichiers);
  fichiersPret.forEach((fichiers, k) => {
    const tapes = fichiers.map((f) => (f.genre === 'signe' || f.genre === 'sous_traitant' ? { ...f, libelle: tape(k) } : f));
    for (const essai of [false, true]) {
      for (const entreprise of [null, 'Entreprise de l’exemple', tape(k + 1)]) {
        for (const liste of [fichiers.filter((f) => f.genre === 'devis'), fichiers, tapes]) {
          messages.push(messageDAccompagnement({ numero: 'DEV-2026-0742', jour: '2026-12-22', entreprise, fichiers: liste, essai }));
        }
      }
    }
  });
  for (const m of messages) {
    for (const t of [m.objet, m.message]) {
      composees += 1;
      if (TAPES.some((v) => t.includes(v))) tapesVus += 1;
      passagesRefuses('message', neutre(t)).forEach((x) => fautes2c4.push(`message : ${x}`));
      if (/http/i.test(t)) fautes2c4.push(`message : « http » — ${t.slice(0, 60)}`);
    }
  }
  const fantomesPermises = PERMISES_2C4.map(([p]) => p).filter((p) => !servies.has(p));
  verifier(`2c-4 : la règle de vocabulaire de 2c-4 (§8.3) sur les ${TEXTES_2C4.length} textes de \`TEXTES_2C4\` et sur ${composees} sorties `
    + `composées (${ETATS_DU_VOLET_EXEMPLE.length} états du volet, tels quels et avec des valeurs tapées ; ${messages.length} messages) — aucun `
    + 'passage attrapé hors des phrases permises, aucun « http » dans un message, et chaque phrase permise sert',
  fautes2c4.length === 0 && fantomesPermises.length === 0 && tapesVus > 0 && composees > 100,
  [...fautes2c4.slice(0, 6), ...fantomesPermises.map((p) => `phrase permise qui ne sert plus : « ${p} »`)].join(' · ')
    || `valeurs tapées vues : ${tapesVus}`);

  /* LES CONTRE-ÉPREUVES, écrites ici (cahier v3 §8.3) : les dix de la
     lecture « droit » (sept refusées, trois permises), les huit de la
     critique qui passaient l'ancienne règle, celles de CTL-20, les trois de
     la v3 — chacune doit être refusée par la MÊME règle, phrases permises
     comprises. Et « Devis envoyé » dans un texte COMPOSÉ, valeurs tapées
     neutralisées : refusé ; une valeur tapée qui porte « envoyé » : jugée
     neutre seulement APRÈS le jeton (sans lui, elle serait refusée). */
  const REFUSEES = ['Devis envoyé à votre client.', 'Votre client a reçu le devis.', 'Opus envoie le devis.', 'L’attestation est jointe.',
    'Le devis a été remis.', 'Le devis est bien arrivé.', 'Le devis a été reçu.',
    'Le devis est arrivé chez votre client.', 'Votre client recevra le devis.', 'Devis transmis à votre client.',
    'Opus a transmis le devis à votre client.', 'Opus vous l’envoie tout de suite.', 'Le devis s’envoie depuis Opus.',
    'Envoi réussi : votre client a le devis.', 'Le devis est parti chez votre client.',
    'Votre application transmettra le devis.', 'Devis expédié.', 'Le devis est parvenu à votre client.', 'Opus achemine le devis.',
    'La pièce manquante est partie.', 'Votre client recevra l’attestation finie.', 'Elle est jointe quand même.',
    'Accusé de réception de votre client.', 'Le devis est livré.', 'Voici le devis ci-joint.', 'L’attestation est annexée.'];
  const PASSENT = ['Envoyer à votre client', 'Opus ne l’envoie pas lui-même', 'Opus ne sait pas s’il est arrivé', 'La loi demande de joindre l’attestation.'];
  const fausses = [
    ...REFUSEES.filter((t) => passagesRefuses('contre-épreuve', t).length === 0).map((t) => `passe : « ${t} »`),
    ...PASSENT.filter((t) => passagesRefuses('contre-épreuve', t).length > 0).map((t) => `refusée : « ${t} »`),
  ];
  const composeFaux = sortiesDuVolet(ETATS_DU_VOLET_EXEMPLE.find((e) => e.etape === 'fini' && e.fini.issue === 'termine'))
    .map((t) => t.replace('Le partage s’est fait.', 'Devis envoyé.'));
  const ligneTapee = `Le justificatif du label « ${TAPES[0]} » : introuvable dans votre espace privé.`;
  verifier(`2c-4 : les contre-épreuves de la règle (${REFUSEES.length} refusées, ${PASSENT.length} permises) ; « Devis envoyé » dans un texte `
    + 'composé est refusé ; une valeur tapée qui porte « envoyé » n’est neutre qu’après le jeton',
  fausses.length === 0 && composeFaux.some((t) => passagesRefuses('sortie du volet', neutre(t)).length > 0)
    && passagesRefuses('sortie du volet', ligneTapee).length > 0 && passagesRefuses('sortie du volet', neutre(ligneTapee)).length === 0,
  fausses.join(' · '));
}

/* ================================================================== */
/*  2c-5a (cahier 2c-5 v2 §6, §7.2) — LA RÉPONSE DU CLIENT : la version */
/*  et son bloc d'historique ; la phrase de « Vos devis » APPROUVÉE MOT */
/*  POUR MOT par le propriétaire le 27/12/2026 (`docs/travail-2c-5/     */
/*  8-reponses.md`), JUSTE AVANT celle du 22/12, qui reste la dernière ; */
/*  chaque phrase de §6.1 en toutes lettres, À SA PLACE ; les colonnes  */
/*  de `devis_suites` nommées dans la phrase des devis ; l'écran de     */
/*  suppression du compte ; et la règle de vocabulaire de 2c-5 (§6.3),  */
/*  sur la liste FERMÉE `TEXTES_2C5`, avec ses phrases permises écrites */
/*  en toutes lettres (`PERMISES_2C5`), chacune qui SERT.                */
/*  DEPUIS 2c-5b (30/12/2026) : `VERSION` et la phrase qui précède celle  */
/*  du 22/12 sont celles de 2c-5b, tenues par la section suivante.       */
/* ================================================================== */
console.log('\nÉtape 2c-5a — la réponse du client : la version, son historique, chaque phrase à sa place, et la règle de vocabulaire de 2c-5');
/* La règle de vocabulaire de 2c-5, posée à la fin de cette section et PRÊTÉE à
   la suivante (« Étape 2c-5b »), qui lui donne ses trois phrases légales : une
   seule écriture de la règle. Tant qu'elle n'est pas posée, tout est refusé. */
let jugerSelonLaRegleDe2c5 = () => ['la règle de vocabulaire de 2c-5 n’a pas été posée'];
{
  const plat = (t) => String(t || '').replace(/\s+/g, ' ').trim();
  const bloc = (liste, titre) => (liste.find((b) => b.titre === titre) || {}).texte || '';
  const sourceLegal = readFileSync('src/data/legal.js', 'utf8');
  const constanteLegal = (nom) => {
    const m = new RegExp(`\\nconst ${nom} = ((?:'(?:[^'\\\\]|\\\\.)*'\\s*\\+?\\s*)+);`).exec(sourceLegal);
    return m ? Function(`return ${m[1]}`)() : null;
  };

  /* S64 (2c-5a) : une version NOUVELLE — jamais celle de 2c-4 (la règle du
     24/10) —, et jamais plus loin que le lendemain (M-7). Une donnée
     nouvelle est collectée (la réponse notée) : c'est un changement de
     fond. */
  const demain = new Date(Date.now() + 86400e3).toISOString().slice(0, 10);
  verifier('S64 (2c-5a) VERSION est plus récente que celle de 2c-4 (2026-12-22) — une donnée nouvelle collectée (la réponse notée), une '
    + 'phrase de « Vos devis » — et jamais après demain (M-7)',
  /^\d{4}-\d{2}-\d{2}$/.test(VERSION) && VERSION > '2026-12-22' && VERSION <= demain, `VERSION = ${VERSION}`);

  /* N24 (2c-5a) : le bloc d'historique de 2c-5a porte sa date (« 27/12/2026
     — LA RÉPONSE DU CLIENT (étape 2c-5a »), nomme ses faits, et il est suivi
     de « VERSION PRÉCÉDENTE : '2026-12-22' ».
     2c-5b (plan 2c-5b, étape 6), CHANGÉ EN LE DISANT : depuis que `VERSION` a
     monté (2c-5b), ce bloc ne suit plus `VERSION` : il suit « VERSION
     PRÉCÉDENTE : '2026-12-27' », qui suit le bloc de 2c-5b — comme celui de
     2c-4 depuis 2c-5a ; la section « Étape 2c-5b », plus bas, tient le bloc
     qui suit `VERSION`. Sa date est désormais écrite en dur. */
  const ancre2c5a = "/* VERSION PRÉCÉDENTE : '2026-12-27'. */";
  const iVersion = sourceLegal.indexOf(ancre2c5a);
  const apresVersion = iVersion < 0 ? '' : sourceLegal.slice(iVersion + ancre2c5a.length).trimStart();
  const finHist = apresVersion.startsWith('/*') ? apresVersion.indexOf('*/') : -1;
  const histoire = finHist < 0 ? '' : plat(apresVersion.slice(0, finHist));
  const dateFr = '27/12/2026';
  const ATTENDUS_HISTOIRE = ['LA RÉPONSE DU CLIENT (étape 2c-5a', 'section 57', 'UNE DONNÉE NOUVELLE COLLECTÉE', '`devis_suites.suite`',
    '`accord_le`', '`accord_moyen`', '`note_le`', 'UNE BASE LÉGALE', 'CE QU\'OPUS NE RECUEILLE PAS', 'LA DURÉE', 'LE CONTRAT DE SOUS-TRAITANCE',
    'DROIT-17', '« VOS DEVIS »', 'approuvée le 27/12, mot pour mot', 'JUSTE AVANT', 'L\'ÉCRAN DE SUPPRESSION DU COMPTE', 'suppressionCompte',
    "RIEN D'AUTRE", 'aucune décision automatique', 'Q6', 'LA MÊME LIMITE', '2019/1150', 'ré-accepter'];
  verifier('N24 (2c-5a) le bloc d’historique « LA RÉPONSE DU CLIENT » suit IMMÉDIATEMENT « VERSION PRÉCÉDENTE : \'2026-12-27\' » (2c-5b), porte sa date, nomme les faits (la '
    + 'donnée nouvelle, colonne par colonne, la base légale, la signature qu’Opus ne recueille pas, la durée, le contrat, « Vos devis », '
    + 'l’écran de suppression, « RIEN D’AUTRE », la limite connue) — et il est suivi de « VERSION PRÉCÉDENTE : \'2026-12-22\' »',
  histoire.startsWith(`/* ${dateFr} — LA RÉPONSE DU CLIENT (étape 2c-5a`)
    && ATTENDUS_HISTOIRE.every((x) => histoire.includes(x))
    && apresVersion.slice(finHist + 2).trimStart().startsWith("/* VERSION PRÉCÉDENTE : '2026-12-22'. */"),
  histoire ? ATTENDUS_HISTOIRE.filter((x) => !histoire.includes(x)).map((x) => `« ${x} » manque`).join(' · ') || `le début ou la suite (${dateFr})`
    : 'aucun bloc juste après « VERSION PRÉCÉDENTE : \'2026-12-27\' »');

  /* LA PHRASE DE LA CGU, APPROUVÉE MOT POUR MOT le 27/12/2026 — écrite ici
     EN TOUTES LETTRES, et relue dans `8-reponses.md` (la citation entre
     « > ») : une retouche de l'une sans l'autre rougit. */
  const CGU_2C5A = 'Vous pouvez noter la réponse de votre client à un devis validé : accepté, refusé, ou des modifications demandées, et le jour '
    + 'où vous avez eu son accord. Cette note est la vôtre : Opus ne sait pas si elle est exacte, et elle ne prouve pas l’accord de votre '
    + 'client ; ce qui peut le prouver, c’est d’abord ce qu’il vous a lui-même signé ou écrit : gardez-le. Opus ne garde aucun devis '
    + 'au-delà de votre compte.';
  const reponses = readFileSync('docs/travail-2c-5/8-reponses.md', 'utf8');
  const citation = plat(((reponses.split('## La phrase approuvée mot pour mot (2c-5a)')[1] || '').split('(Apostrophes')[0] || '')
    .split('\n').filter((l) => l.startsWith('>')).map((l) => l.replace(/^>\s?/, '')).join(' '));
  verifier('la phrase de « Vos devis » de 2c-5a est, au caractère près, celle APPROUVÉE le 27/12 (`docs/travail-2c-5/8-reponses.md`)',
    citation === CGU_2C5A, citation ? `citation : « ${citation.slice(0, 80)}… »` : 'citation introuvable dans 8-reponses.md');

  /* CHAQUE PHRASE DE §6.1 ET §6.2, EN TOUTES LETTRES, une fois, JUSTE APRÈS
     son fragment (le bloc rendu ; la branche du contrat, qui ne s'affiche
     pas, lue dans sa source) — et JUSTE AVANT ce qui la suit quand c'est dit. */
  const sourceClients = (() => {
    const i = sourceLegal.indexOf("titre: 'Les clients que vous enregistrez'");
    return i < 0 ? '' : sourceLegal.slice(i, sourceLegal.indexOf("titre: 'À qui vos données sont transmises'", i));
  })();
  const brancheContrat = (() => {
    const m = /\n\s*: ('Le carnet de clients d’un artisan[\s\S]*?),\n\s*\},\n/.exec(sourceClients);
    if (!m) return '';
    try {
      return Function('SOUS_TRAITANTS_D_UNE_AUTRE_ENTREPRISE_CONTRAT', 'CE_QUI_RESTE_D_UN_CLIENT', `return ${m[1]}`)(
        constanteLegal('SOUS_TRAITANTS_D_UNE_AUTRE_ENTREPRISE_CONTRAT'), constanteLegal('CE_QUI_RESTE_D_UN_CLIENT'));
    } catch (e) { return ''; }
  })();
  /* 2c-5b (plan 2c-5b, étape 6), CHANGÉES EN LE DISANT : ce qui SUIT trois de
     ces phrases est désormais une phrase de 2c-5b (la CGU, « Combien de
     temps »), ou la fin que 2c-5b ajoute à la même phrase (la collecte, où
     « votre note. » devient « votre note, »). Leurs mots n'ont pas bougé ; la
     section « Étape 2c-5b » tient les nouvelles à leur place. */
  const PHRASES_2C5 = {
    'CGU « Vos devis »': [bloc(CGU, 'Vos devis'), 'page, et le garde.', CGU_2C5A,
      '« Faire une nouvelle version » prépare un nouveau brouillon'],
    'Ce que nous collectons': [bloc(CONFIDENTIALITE, 'Ce que nous collectons'), 'et, pour un devis validé, son numéro et sa date de validation,',
      'et, si vous la notez, la réponse de votre client à un devis validé (accepté, refusé, ou des modifications demandées), le jour où vous avez eu son accord et de quelle façon, et la date à laquelle Opus a enregistré votre note,',
      'et, pour une nouvelle version, le numéro et la date'],
    'Pourquoi, et sur quelle base': [bloc(CONFIDENTIALITE, 'Pourquoi, et sur quelle base'),
      'pour que vous les transmettiez à votre client : exécution du contrat.',
      'Noter la réponse de votre client à un devis validé, et garder cette note : exécution du contrat.', 'Remettre en avant vos publications'],
    'Ce que nous ne collectons pas': [bloc(CONFIDENTIALITE, 'Ce que nous ne collectons pas'), 'et ne garde pas l’application choisie.',
      'Opus ne recueille pas la signature de votre client : quand vous notez qu’il a accepté un devis, c’est votre déclaration.', null],
    'Combien de temps': [bloc(CONFIDENTIALITE, 'Combien de temps'),
      'pour qu’un numéro ne soit jamais redonné à un autre devis de ce compte, et part avec lui.',
      'Une réponse que vous notez suit son devis.', 'Une nouvelle version garde le numéro et la date du devis'],
    'Les clients que vous enregistrez (branche du contrat)': [brancheContrat, null,
      'Le carnet de clients d’un artisan, les devis qu’il prépare, la réponse de ses clients qu’il y note et, quand une phrase y nomme un client, sa base de postes, contiennent des données personnelles sur des tiers.',
      'L’artisan en est le responsable du traitement'],
  };
  const fautes = [];
  for (const [nom, [texte, avant, phrase, apres]] of Object.entries(PHRASES_2C5)) {
    const t = plat(texte);
    if (!t) { fautes.push(`${nom} : texte introuvable`); continue; }
    if (t.split(phrase).length !== 2) { fautes.push(`${nom} : la phrase manque, ou est en double`); continue; }
    if (avant === null ? !t.startsWith(phrase) : !t.includes(`${avant} ${phrase}`)) {
      fautes.push(`${nom} : la phrase n’est pas juste après « ${avant === null ? '(le début)' : avant.slice(-50)} »`);
    }
    if (apres === null ? !t.endsWith(phrase) : !t.includes(`${phrase} ${apres}`)) {
      fautes.push(`${nom} : la phrase n’est pas juste avant « ${apres === null ? '(la fin)' : apres.slice(0, 50)} »`);
    }
  }
  verifier(`chaque phrase de §6.1 et §6.2 (${Object.keys(PHRASES_2C5).length}), en toutes lettres, une fois, JUSTE APRÈS son fragment et JUSTE `
    + 'AVANT ce qui la suit — la CGU entre « page, et le garde. » et la phrase de 2c-5b ; la branche du CONTRAT, qui ne s’affiche pas, lue '
    + 'dans sa source, la commence ; « Ce que nous ne collectons pas » finit par elle',
  fautes.length === 0, fautes.join(' · '));
  /* …et la phrase du 22/12 FINIT toujours la CGU (DROIT-15). 2c-5b, CHANGÉ
     EN LE DISANT : celle de 2c-5a n'en est plus l'avant-dernière, mais
     l'ANTÉPÉNULTIÈME ; la phrase de 2c-5b est entre elle et celle du 22/12,
     et rien d'autre ne s'est glissé (« Étape 2c-5b » compare la fin ENTIÈRE
     de la CGU). */
  const cgu = plat(bloc(CGU, 'Vos devis'));
  verifier('la phrase du 22/12 FINIT toujours « Vos devis », et celle de 2c-5a est l’antépénultième : la phrase de 2c-5b entre elles (DROIT-15)',
    cgu.endsWith('n’en garde aucune trace.') && cgu.includes(`${CGU_2C5A} « Faire une nouvelle version »`)
      && cgu.indexOf(CGU_2C5A) < cgu.indexOf('« Faire une nouvelle version »')
      && cgu.indexOf('« Faire une nouvelle version »') < cgu.indexOf('Avec « Envoyer à votre client »'));

  /* LA COLLECTE DE `devis_suites`, COLONNE PAR COLONNE, LUE DANS LE SCHÉMA :
     chaque colonne est NOMMÉE dans la phrase des devis (découpée de
     « devis, en préparation ou validés » au point suivant), ou classée
     technique, avec sa raison. Une colonne ajoutée demain sans sa place
     rougit. */
  const schema5 = readFileSync('supabase/schema.sql', 'utf8').replace(/--[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
  const corpsSuites = (schema5.match(/create table if not exists public\.devis_suites\s*\(([\s\S]*?)\n\);/) || [])[1] || '';
  const colonnesSuites = [...new Set([
    ...corpsSuites.split('\n').map((l) => (l.match(/^\s+([a-z_][a-z0-9_]*)\s+/) || [])[1])
      .filter((c) => c && !['constraint', 'references', 'primary', 'unique', 'check', 'foreign'].includes(c)),
    ...[...schema5.matchAll(/alter table (?:only )?public\.devis_suites\b([^;]*);/g)]
      .flatMap((m) => [...m[1].matchAll(/add column (?:if not exists )?([a-z_][a-z0-9_]*)/g)].map((x) => x[1])),
  ])];
  const NOMMEES_SUITES = {
    suite: 'la réponse de votre client à un devis validé (accepté, refusé, ou des modifications demandées)',
    accord_le: 'le jour où vous avez eu son accord',
    accord_moyen: 'et de quelle façon',
    note_le: 'la date à laquelle Opus a enregistré votre note',
  };
  const TECHNIQUES_SUITES = { devis_id: 'le devis lui-même, déjà nommé', pro_id: 'le compte lui-même, déjà nommé' };
  const collecte = bloc(CONFIDENTIALITE, 'Ce que nous collectons');
  const iPhrase = collecte.indexOf('devis, en préparation ou validés');
  const phraseDesDevis = iPhrase < 0 ? '' : collecte.slice(iPhrase, collecte.indexOf('. ', iPhrase));
  const fautesSuites = [];
  if (colonnesSuites.length < 5) fautesSuites.push(`${colonnesSuites.length} colonne(s) lue(s) : le contrôle a perdu sa cible`);
  for (const c of colonnesSuites) if (!(c in NOMMEES_SUITES) && !(c in TECHNIQUES_SUITES)) fautesSuites.push(`\`${c}\` n’est ni nommée ni technique`);
  for (const [c, mot] of Object.entries(NOMMEES_SUITES)) {
    if (!colonnesSuites.includes(c)) fautesSuites.push(`\`${c}\` n’existe plus dans le schéma`);
    if (!phraseDesDevis.includes(mot)) fautesSuites.push(`« ${mot} » (\`${c}\`) manque à la phrase des devis`);
  }
  verifier(`« Ce que nous collectons » nomme chaque colonne de \`devis_suites\`, LUE DANS LE SCHÉMA (${colonnesSuites.length} colonnes), dans la `
    + 'phrase des devis (ou la classe technique, avec sa raison) — une colonne ajoutée sans être nommée rougit',
  fautesSuites.length === 0, fautesSuites.join(' · '));
  /* …et la promesse « Aucun écran d’Opus ne les montre » la couvre : la
     phrase des devis est AVANT elle. */
  verifier('…et la réponse notée est AVANT « Aucun écran d’Opus ne les montre », qui la couvre',
    iPhrase >= 0 && collecte.indexOf('la date à laquelle Opus a enregistré votre note') > iPhrase
      && collecte.indexOf('Aucun écran d’Opus ne les montre') > collecte.indexOf('la date à laquelle Opus a enregistré votre note'));

  /* L'ÉCRAN DE SUPPRESSION DU COMPTE (cahier §6.1) : sous `CE_QUI_EST_GARDE`,
     DANS le bloc `dangerTexte`, la phrase `suppressionCompte` — pour un
     artisan seulement (`artisan`), et `OpusApp` passe `artisan={canPublish}`. */
  const ecranConf = readFileSync('src/screens/ConfidentialiteScreen.js', 'utf8')
    .replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
  const iDanger = ecranConf.indexOf('<Text style={s.dangerTexte}>');
  const danger = iDanger < 0 ? '' : ecranConf.slice(iDanger, ecranConf.indexOf('</Text>', iDanger));
  const opusApp = readFileSync('src/OpusApp.js', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const balise = (opusApp.match(/<ConfidentialiteScreen\b[\s\S]*?\/>/) || [''])[0];
  verifier('l’écran de suppression du compte dit à un ARTISAN que ses devis partent avec son compte (`suppressionCompte`), juste après '
    + '`CE_QUI_EST_GARDE`, dans le bloc `dangerTexte` — et `OpusApp` passe `artisan={canPublish}`',
  /import\s*\{\s*TEXTES_DE_LA_REPONSE\s*\}\s*from\s*'\.\.\/lib\/reponse-devis'/.test(ecranConf)
    && /\{CE_QUI_EST_GARDE\}\s*\{artisan \? `\\n\\n\$\{TEXTES_DE_LA_REPONSE\.suppressionCompte\}` : null\}/.test(danger)
    && /\bartisan = false,/.test(ecranConf) && /\bartisan=\{canPublish\}/.test(balise),
  'ConfidentialiteScreen.js et OpusApp.js');

  /* ---------------------------------------------------------------- */
  /*  LA RÈGLE DE VOCABULAIRE DE 2c-5 (cahier v2 §6.3 ; DROIT-14,      */
  /*  CONTROLES-13). Opus n'écrit jamais qu'il recueille une signature, */
  /*  qu'il date avec valeur de preuve, qu'il prouve, qu'il archive, ni  */
  /*  que le client A ACCEPTÉ (il ne le sait pas : DROIT-6) ; il ne dit  */
  /*  « ranger » que d'un document, jamais d'une case ; aucune durée ;   */
  /*  aucune relance par téléphone (L. 223-1). Sur la liste FERMÉE       */
  /*  `TEXTES_2C5` : chaque texte de `TEXTES_DE_LA_REPONSE` (ses clés     */
  /*  écrites en toutes lettres), les phrases d'OP035, et les phrases de  */
  /*  §6.1 et §6.2. DEPUIS 2c-5b (plan, étape 3, 29/12/2026), EN LE       */
  /*  DISANT : les vingt-neuf textes de LA NOUVELLE VERSION d'un devis,   */
  /*  ses trois mentions de carte et les six phrases d'OP036             */
  /*  (`REFUS_NOUVELLE_VERSION`). Aucun passage de plus n'est permis :    */
  /*  `PERMISES_2C5` ne change pas.                                       */
  /* ---------------------------------------------------------------- */
  const { TEXTES_DE_LA_REPONSE: TR } = await import('../src/lib/reponse-devis.js');
  const { REFUS_REPONSE, REFUS_NOUVELLE_VERSION } = await import('../src/lib/erreurs.js');
  const CLES_DE_LA_REPONSE = ['zones', 'aucune', 'pasEncore', 'noteAccepte', 'noteAccepteTardif', 'noteRefuse', 'noteAModifier',
    'faconDansLaPhrase', 'noter', 'changer', 'titre', 'choix', 'quand', 'quandChoix', 'facon', 'faconChoix', 'oral', 'aide', 'hierFerme',
    'tardif', 'manque', 'changerAccepte', 'retirer', 'retirerSansSuite', 'retirerAccepte', 'retirerSansDestination', 'entreTemps',
    'suppressionOffre', 'suppressionAccepte', 'suppressionCompte', 'vides', 'partiels', 'partielsAttente', 'partielUn', 'partielUnAttente',
    'bande', 'bandePlusieurs', 'bandeSurIphone', 'mentions', 'ficheValableJusquau', 'ficheFinie', 'ficheValableNote', 'enregistrer',
    'enregistrement', 'retirerLaReponse', 'annuler', 'confirmerTardif', 'confirmerChangement', 'confirmerRetrait', 'nonLue', 'cibleCachee',
    'nonClasse', 'nonClasses',
    /* Les quatre du correcteur de 2c-5a (27/12 : DROIT-A1 et E-1) — à
       montrer au propriétaire, et les trois premières au juriste (J-C15). */
    'changerAccepteTardif', 'retirerAccepteTardif', 'suppressionAccepteTardif', 'jourChange',
    /* 2c-5b : la nouvelle version d'un devis (plan, §3.1) — à montrer au
       propriétaire. */
    'faireVersion', 'ouvrirVersion', 'pasDeVersion', 'versionTitre', 'versionCorps', 'versionCorpsCourt', 'versionCorpsFini',
    'versionCorpsSimple', 'versionOui', 'versionAttente', 'versionCoupure', 'versionPrete', 'versionBasePasPrete', 'versionIdentifiant',
    'plusRecente', 'enCours', 'numeroDeLaVersion', 'faitSuiteAu', 'faitSuiteSupprime', 'versionDe', 'versionDeSupprime', 'versionBloquee',
    'neufNonRecopie', 'signatureRetiree', 'urgencesRetirees', 'urgenceRetiree', 'accepteAvecVersion', 'suppressionVersion',
    'suppressionVersionSeule',
    /* Les trois du correcteur de 2c-5b (30/12 : ED-2, CODE-1 et ED-3) — à
       montrer au propriétaire, et les deux dernières au juriste (J-C5). */
    'versionNonVerifiee', 'ancienAccepte', 'accepteAvecVersionValidee'];
  const clesReponse = Object.keys(TR);
  const nonEcrites = clesReponse.filter((k) => !CLES_DE_LA_REPONSE.includes(k));
  const fantomesCles = CLES_DE_LA_REPONSE.filter((k) => !clesReponse.includes(k));
  verifier(`2c-5 : les ${CLES_DE_LA_REPONSE.length} clés de \`TEXTES_DE_LA_REPONSE\` sont écrites en toutes lettres dans le contrôle — une clé `
    + 'nouvelle se classe, et la règle de vocabulaire de 2c-5 la juge',
  CLES_DE_LA_REPONSE.length === 89 && clesReponse.length === 89 && nonEcrites.length === 0 && fantomesCles.length === 0
    && new Set(CLES_DE_LA_REPONSE).size === 89, `non écrites : ${nonEcrites.join(', ')} ; fantômes : ${fantomesCles.join(', ')}`);
  const feuilles = (prefixe, x) => (typeof x === 'string' ? [[prefixe, x]]
    : Object.entries(x || {}).flatMap(([k, v]) => feuilles(`${prefixe}.${k}`, v)));
  const TEXTES_2C5 = [
    ...CLES_DE_LA_REPONSE.flatMap((k) => feuilles(`TEXTES_DE_LA_REPONSE.${k}`, TR[k])),
    ...Object.entries(REFUS_REPONSE).map(([k, t]) => [`REFUS_REPONSE.${k}`, t]),
    ...Object.entries(REFUS_NOUVELLE_VERSION).map(([k, t]) => [`REFUS_NOUVELLE_VERSION.${k}`, t]),
    ...Object.entries(PHRASES_2C5).map(([nom, [, , phrase]]) => [`§6 ${nom}`, phrase]),
  ];
  const sansTexte = TEXTES_2C5.filter(([, t]) => typeof t !== 'string' || !t.trim()).map(([n]) => n);
  verifier(`2c-5 : chacun des ${TEXTES_2C5.length} noms de la liste FERMÉE \`TEXTES_2C5\` a son texte (121 textes de la réponse et de la nouvelle version + 4 phrases `
    + 'd’OP035 + 6 d’OP036 + 6 phrases de §6) — un nom sans texte rougit',
  sansTexte.length === 0 && TEXTES_2C5.length === 121 + 4 + 6 + 6, `${TEXTES_2C5.length} ; sans texte : ${sansTexte.join(', ')}`);

  /* LA RÈGLE : une frontière de mot à la main (`\b` ne voit pas une lettre
     accentuée), le drapeau `u`, la casse ignorée. Chaque ligne du tableau
     de §6.3, et un peu plus là où le cahier disait « dit comme un fait » :
     « il/client (l’)a accepté » et « le contrat existe » sont ATTRAPÉS —
     c'est ce qui fait servir les deux phrases permises du contrat, que le
     cahier croyait ne relever d'aucune règle — ; une durée se cherche dans
     tout le texte, « plusieurs » et « quelques » compris (la règle des
     durées du lot 4 ne les voit pas). Ce qu'aucune expression ne tient :
     « refusé » dit d'un silence (C. civ. 1120) — les textes, relus, ne le
     font pas ; c'est à la relecture humaine. */
  const L5 = '(?<![\\p{L}_])';
  const R5 = '(?![\\p{L}_])';
  const RACINES_2C5 = [
    ['signé électroniquement', `${L5}signée?s?\\s+électroniquement${R5}`],
    ['signature électronique', `${L5}signatures?\\s+électroniques?${R5}`],
    ['e-signature', `${L5}e-signatures?${R5}`],
    ['signé dans Opus', `${L5}signée?s?\\s+dans\\s+Opus${R5}`],
    ['horodat', `${L5}horodat\\p{L}*`],
    ['preuve', `${L5}preuves?${R5}`],
    ['prouv', `${L5}prouv\\p{L}*`],
    ['valeur juridique, légale, probante', `${L5}valeurs?\\s+(?:juridiques?|légales?|probantes?)${R5}`],
    ['opposable', `${L5}opposabl\\p{L}*`],
    ['fait foi', `${L5}(?:fait|font|faire|faisant)\\s+foi${R5}`],
    ['certifi', `${L5}certifi\\p{L}*`],
    ['authenti', `${L5}authenti\\p{L}*`],
    ['coffre-fort', `${L5}coffres?-forts?${R5}`],
    ['archiv', `${L5}archiv\\p{L}*`],
    ['a accepté', `${L5}(?:il|elle|client)\\s+(?:l[’']\\s*)?a\\s+(?:bien\\s+|vraiment\\s+|déjà\\s+)?accepté(?:e|s|es)?${R5}`],
    ['accepté par le client', `${L5}accepté(?:e|s|es)?\\s+par\\s+(?:le|votre)\\s+client${R5}`],
    ['contrat signé, conclu', `${L5}contrats?\\s+(?:est\\s+|a\\s+été\\s+)?(?:signé|conclu|formé)(?:e|s|es)?${R5}`],
    ['c’est un contrat', `${L5}c[’']est\\s+un\\s+contrat${R5}`],
    ['le contrat existe', `${L5}contrat\\s+existe${R5}`],
    ['envoyé', `${L5}envoyé(?:e|s|es)?${R5}`],
    ['reçu', `${L5}reçu(?:e|s|es)?${R5}`],
    ['parvenu', `${L5}parvenu(?:e|s|es)?${R5}`],
    ['annul', `${L5}annul\\p{L}*`],
    ['expir', `${L5}expir\\p{L}*`],
    ['ranger', `${L5}rang(?:er|é|ée|és|ées|ez|e|es|ent|eons|eant)${R5}`],
    ['une durée', `${L5}(?:\\d+|un|une|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|douze|quinze|trente|plusieurs|quelques)\\s+(?:ans?|années?|mois|semaines?|jours?)${R5}`],
    ['appel', `${L5}appel\\p{L}*`],
  ].map(([nom, src]) => [nom, new RegExp(src, 'giu')]);
  /* LES PHRASES PERMISES, en toutes lettres, chacune avec sa raison — écrites
     AVANT de juger (DROIT-14), et MESURÉES le 27/12/2026 sur `TEXTES_2C5` :
     un passage attrapé doit être couvert EN ENTIER par l'une d'elles, et
     une phrase permise qui ne couvre plus rien rougit (aucune phrase
     « fantôme »). « Le jour où vous avez eu son accord » n'y est pas :
     aucune règle ne l'attrape (le cahier l'avait mesuré). `seulement` :
     permise dans ces textes-là, et nulle part ailleurs. */
  const PERMISES_2C5 = [
    ['ne prouve pas l’accord de votre client', 'une négation (la CGU, `aide`)'],
    ['ce qui peut le prouver, c’est d’abord', 'ce que le CLIENT a signé ou écrit, jamais Opus (la CGU, `aide`)'],
    ['S’il l’a vraiment accepté, le contrat existe', 'une condition (`changerAccepte`, `retirerAccepte`)'],
    ['si votre client l’a accepté, c’est un contrat', 'une condition (`suppressionAccepte`)'],
    /* Les deux du correcteur de 2c-5a (DROIT-A1, 27/12) : l'accord noté
       APRÈS la fin de validité ne forme le contrat que si l'artisan a
       accepté à son tour (C. civ. 1117 ; la phrase `tardif` le dit déjà).
       Des CONDITIONS, comme les deux au-dessus — à montrer au propriétaire
       et au juriste (J-C15). */
    ['S’il l’a vraiment accepté et que vous avez accepté sa réponse à votre tour, le contrat existe',
      'une condition (`changerAccepteTardif`, `retirerAccepteTardif`)'],
    ['si vous avez accepté sa réponse à votre tour, c’est un contrat', 'une condition (`suppressionAccepteTardif`)'],
    ['quand vous notez qu’il a accepté un devis', 'ce que l’artisan note, jamais ce qu’Opus affirme (« Ce que nous ne collectons pas »)'],
    ['quand le document de ce devis sera rangé', 'ranger le DOCUMENT (`pasEncore`)'],
    ['Le document de ce devis n’est pas encore rangé : rangez-le d’abord', 'ranger le DOCUMENT (OP035 `non_range`)'],
    ['document à ranger', 'ranger le DOCUMENT (`bande`)', ['TEXTES_DE_LA_REPONSE.bande']],
    ['documents à ranger', 'ranger les DOCUMENTS (`bandePlusieurs`)', ['TEXTES_DE_LA_REPONSE.bandePlusieurs']],
    ['ouvrez ces devis pour ranger leur document', 'ranger le DOCUMENT (`bandeSurIphone`)'],
    ['Annuler', 'le bouton d’une confirmation, jamais une offre (§6.3)', ['TEXTES_DE_LA_REPONSE.annuler']],
    ['conserver plusieurs années', 'ce que la loi peut demander à l’artisan, sans chiffre (DROIT-16)',
      ['TEXTES_DE_LA_REPONSE.suppressionAccepte', 'TEXTES_DE_LA_REPONSE.suppressionAccepteTardif']],
  ];
  const servies = new Set();
  const passagesRefuses = (nom, texte) => {
    const t = String(texte);
    const zones = [];
    for (const [phrase, , seulement] of PERMISES_2C5) {
      if (seulement && !seulement.includes(nom)) continue;
      for (let i = t.indexOf(phrase); i >= 0; i = t.indexOf(phrase, i + 1)) zones.push([i, i + phrase.length, phrase]);
    }
    const refuses = [];
    for (const [racine, re] of RACINES_2C5) {
      re.lastIndex = 0;
      for (const m of t.matchAll(re)) {
        const a = m.index;
        const b = a + m[0].length;
        const z = zones.find(([d, f]) => d <= a && b <= f);
        if (z) servies.add(z[2]);
        else refuses.push(`« ${racine} » : …${t.slice(Math.max(0, a - 30), b + 15)}…`);
      }
    }
    return refuses;
  };
  const fautes2c5 = [];
  for (const [nom, t] of TEXTES_2C5) passagesRefuses(nom, t).forEach((x) => fautes2c5.push(`${nom} : ${x}`));
  const fantomes = PERMISES_2C5.map(([p]) => p).filter((p) => !servies.has(p));
  verifier(`2c-5 : la règle de vocabulaire de 2c-5 (§6.3) sur les ${TEXTES_2C5.length} textes de \`TEXTES_2C5\` — aucun passage attrapé hors des `
    + `${PERMISES_2C5.length} phrases permises, et chaque phrase permise sert`,
  fautes2c5.length === 0 && fantomes.length === 0,
  [...fautes2c5.slice(0, 6), ...fantomes.map((p) => `phrase permise qui ne sert plus : « ${p} »`)].join(' · '));

  /* LES CONTRE-ÉPREUVES (cahier §6.3 : « éprouvé en lui donnant chaque mot
     interdit, et une phrase permise changée d'un mot ») : chacune doit être
     REFUSÉE par la même règle, phrases permises comprises ; les PASSENT,
     acceptées. Jugées sous le nom « contre-épreuve » : une phrase permise
     « seulement » ailleurs (« Annuler ») y est donc refusée. */
  const REFUSEES = ['Signé électroniquement par votre client.', 'La signature électronique de votre client.', 'Un accord par e-signature.',
    'Ce devis a été signé dans Opus.', 'Votre note est horodatée.', 'L’horodatage de votre note.', 'Cette note est une preuve.',
    'Elle prouve l’accord de votre client.', 'Opus peut le prouver.', 'Une note à valeur probante.', 'Une note à valeur juridique.',
    'Cette note est opposable.', 'La note fait foi.', 'Un accord certifié.', 'Un accord authentifié.', 'Le coffre-fort de vos devis.',
    'Ce devis est archivé.', 'Votre client a accepté ce devis.', 'Il l’a accepté.', 'Un devis accepté par le client.', 'Le contrat est signé.',
    'Le contrat est conclu.', 'C’est un contrat.', 'Le contrat existe.', 'Le devis a été envoyé.', 'Votre client l’a reçu.',
    'Le devis lui est parvenu.', 'Offre annulée.', 'Annuler ce devis.', 'Ce devis a expiré.', 'Rangez ce devis dans « Acceptés ».',
    'Devis rangé dans « Refusés ».', 'Opus garde ce devis dix ans.', 'Gardez-le cinq ans.', 'Gardez-le quelques mois.',
    'Appelez votre client pour le relancer.',
    /* …une phrase permise changée d'un mot : */
    'Elle ne prouve que l’accord de votre client.', 'Ce qui va le prouver, c’est d’abord ce qu’il a écrit.',
    'Il l’a vraiment accepté, le contrat existe.', 'Puisque votre client l’a accepté, c’est un contrat.',
    'Quand il a accepté un devis, c’est votre déclaration.', 'Le devis de ce client sera rangé.', 'Annuler',
    'Vous devez le conserver plusieurs années.',
    /* …et les deux phrases permises du correcteur de 2c-5a, changées d'un mot : */
    'S’il l’a vraiment accepté et que vous l’avez accepté à votre tour, le contrat existe.',
    'Si vous avez accepté sa réponse, c’est un contrat.'];
  const PASSENT = ['Cette note est la vôtre : Opus ne sait pas si elle est exacte.', 'Elle ne prouve pas l’accord de votre client.',
    'S’il l’a vraiment accepté, le contrat existe : changer la note ne le défait pas.', 'Vous l’avez noté accepté le 12/01/2027.',
    'Quand avez-vous eu son accord ?', 'Retirer la réponse notée ? Ce devis ira dans « En attente ».'];
  const fausses = [
    ...REFUSEES.filter((t) => passagesRefuses('contre-épreuve', t).length === 0).map((t) => `passe : « ${t} »`),
    ...PASSENT.filter((t) => passagesRefuses('contre-épreuve', t).length > 0).map((t) => `refusée : « ${t} »`),
  ];
  verifier(`2c-5 : les contre-épreuves de la règle (${REFUSEES.length} refusées — chaque mot interdit, et chaque phrase permise changée d’un `
    + `mot —, ${PASSENT.length} acceptées)`, fausses.length === 0, fausses.join(' · '));
  jugerSelonLaRegleDe2c5 = passagesRefuses;
}

/* ================================================================== */
/*  2c-5b (cahier 2c-5 v2 §6 ; plan 2c-5b, étape 6) — LA NOUVELLE       */
/*  VERSION D'UN DEVIS : la version et son bloc d'historique ; DEUX      */
/*  phrases APPROUVÉES MOT POUR MOT par le propriétaire le 29/12/2026   */
/*  (`docs/travail-2c-5/8-reponses.md`), celle de « Vos devis » et celle */
/*  de « Combien de temps » ; la fin de « Ce que nous collectons » ;     */
/*  chacune une fois, À SA PLACE ; le nom des boutons que la CGU cite ;  */
/*  ce que le schéma doit tenir pour qu'elles soient vraies ; et aucune  */
/*  promesse sur la page du nouveau devis (2c-5c).                       */
/*  Les colonnes de `devis` sont jugées par « Étape 2b-2 »               */
/*  (`NOMMEES_DEVIS`), les textes de l'écran par « Étape 2c-5a »         */
/*  (`TEXTES_2C5`).                                                      */
/* ================================================================== */
console.log('\nÉtape 2c-5b — la nouvelle version d’un devis : la version, son historique, les phrases approuvées le 29/12 à leur place');
{
  const plat = (t) => String(t || '').replace(/\s+/g, ' ').trim();
  const bloc = (liste, titre) => (liste.find((b) => b.titre === titre) || {}).texte || '';
  const sourceLegal = readFileSync('src/data/legal.js', 'utf8');

  /* S64 (2c-5b) : une version NOUVELLE — jamais celle de 2c-5a (la règle du
     24/10) —, et jamais plus loin que le lendemain (M-7). Une donnée nouvelle
     est gardée (le numéro et la date du devis remplacé). La date du COMMIT,
     elle, ne se vérifie pas ici : elle se tient au commit (la leçon de
     2b-5). */
  const demain = new Date(Date.now() + 86400e3).toISOString().slice(0, 10);
  verifier('S64 (2c-5b) VERSION est plus récente que celle de 2c-5a (2026-12-27) — une donnée nouvelle (le numéro et la date du devis '
    + 'remplacé), une phrase de « Vos devis » — et jamais après demain (M-7)',
  /^\d{4}-\d{2}-\d{2}$/.test(VERSION) && VERSION > '2026-12-27' && VERSION <= demain, `VERSION = ${VERSION}`);

  /* N24 (2c-5b) : le bloc d'historique SUIT IMMÉDIATEMENT `VERSION`, porte la
     date de la version (« JJ/MM/AAAA — UNE NOUVELLE VERSION D'UN DEVIS (étape
     2c-5b »), nomme ses faits, et il est suivi de « VERSION PRÉCÉDENTE :
     '2026-12-27' ». */
  const ancre = `export const VERSION = '${VERSION}';`;
  const iVersion = sourceLegal.indexOf(ancre);
  const apresVersion = iVersion < 0 ? '' : sourceLegal.slice(iVersion + ancre.length).trimStart();
  const finHist = apresVersion.startsWith('/*') ? apresVersion.indexOf('*/') : -1;
  const histoire = finHist < 0 ? '' : plat(apresVersion.slice(0, finHist));
  const dateFr = /^\d{4}-\d{2}-\d{2}$/.test(VERSION) ? VERSION.split('-').reverse().join('/') : '';
  const ATTENDUS_HISTOIRE = ['UNE NOUVELLE VERSION D\'UN DEVIS (étape 2c-5b', 'section 58', 'UN GESTE NOUVEAU, CELUI DE L\'ARTISAN',
    '« Faire une nouvelle version »', 'UNE DONNÉE NOUVELLE', '`remplace_id`', '`remplace_numero`', '`remplace_jour`', 'LA DURÉE',
    '« Combien de temps » le dit', '« VOS DEVIS »', 'approuvée le 29/12, mot pour mot', 'JUSTE AVANT', "RIEN D'AUTRE",
    'aucune décision automatique', 'OP036', '2c-5c', 'LA MÊME LIMITE', '2019/1150', 'ré-accepter'];
  verifier('N24 (2c-5b) le bloc d’historique « UNE NOUVELLE VERSION D’UN DEVIS » suit IMMÉDIATEMENT `VERSION`, porte sa date, nomme les faits '
    + '(le geste, la donnée nouvelle colonne par colonne, la durée, « Vos devis », « RIEN D’AUTRE » et la décision automatique, la page '
    + 'reportée à 2c-5c, la limite connue) — et il est suivi de « VERSION PRÉCÉDENTE : \'2026-12-27\' »',
  dateFr !== '' && histoire.startsWith(`/* ${dateFr} — UNE NOUVELLE VERSION D'UN DEVIS (étape 2c-5b`)
    && ATTENDUS_HISTOIRE.every((x) => histoire.includes(x))
    && apresVersion.slice(finHist + 2).trimStart().startsWith("/* VERSION PRÉCÉDENTE : '2026-12-27'. */"),
  histoire ? ATTENDUS_HISTOIRE.filter((x) => !histoire.includes(x)).map((x) => `« ${x} » manque`).join(' · ') || `le début ou la suite (${dateFr})`
    : 'aucun bloc juste après VERSION');

  /* LES DEUX PHRASES APPROUVÉES le 29/12/2026, écrites ici EN TOUTES LETTRES,
     et relues dans `8-reponses.md` : la citation (« > ») sous SON titre —
     deux titres qui ne se renomment plus —, à côté de la réponse du
     propriétaire. Une retouche de l'une sans l'autre rougit. */
  const CGU_2C5B = '« Faire une nouvelle version » prépare un nouveau brouillon à partir d’un devis validé : il prend un nouveau numéro '
    + 'quand vous le validez, et l’ancien devis ne change pas ; tant qu’il est valable, votre client, s’il l’a déjà, peut encore '
    + 'l’accepter.';
  const DUREE_2C5B = 'Une nouvelle version garde le numéro et la date du devis auquel elle fait suite, même si vous le supprimez.';
  const reponses = readFileSync('docs/travail-2c-5/8-reponses.md', 'utf8');
  const sectionDesReponses = (titre) => (reponses.split(`\n${titre}\n`)[1] || '').split('\n## ')[0];
  const citationSous = (titre) => plat(sectionDesReponses(titre).split('\n').filter((l) => l.startsWith('>'))
    .map((l) => l.replace(/^>\s?/, '')).join(' '));
  const APPROUVEES = [
    ['« Vos devis »', '## Les deux réponses du 29/12/2026 (2c-5b)', CGU_2C5B],
    ['« Combien de temps »', '## La phrase de « Combien de temps » (2c-5b), le 29/12/2026 au soir', DUREE_2C5B],
  ];
  const nonApprouvees = APPROUVEES.filter(([, titre, phrase]) => citationSous(titre) !== phrase
    || !plat(sectionDesReponses(titre)).includes('« Oui, cette phrase (Recommandé) »'));
  verifier('les deux phrases de 2c-5b (« Vos devis », « Combien de temps ») sont, au caractère près, celles APPROUVÉES le 29/12 '
    + '(`docs/travail-2c-5/8-reponses.md`), chacune sous sa réponse « Oui, cette phrase (Recommandé) »',
  nonApprouvees.length === 0, nonApprouvees.map(([nom, titre]) => `${nom} : « ${citationSous(titre).slice(0, 70)}… »`).join(' · '));

  /* CHAQUE PHRASE, EN TOUTES LETTRES, une fois, JUSTE APRÈS son fragment et
     JUSTE AVANT ce qui la suit. */
  const collecte = plat(bloc(CONFIDENTIALITE, 'Ce que nous collectons'));
  const cgu = plat(bloc(CGU, 'Vos devis'));
  const COLLECTE_2C5B = 'et, pour une nouvelle version, le numéro et la date du devis auquel elle fait suite.';
  const PHRASES_2C5B = {
    'CGU « Vos devis »': [cgu, 'Opus ne garde aucun devis au-delà de votre compte.', CGU_2C5B, 'Avec « Envoyer à votre client », c’est vous qui transmettez'],
    'Ce que nous collectons': [collecte, 'et la date à laquelle Opus a enregistré votre note,', COLLECTE_2C5B,
      'Quand vous validez un devis, Opus en garde aussi une copie figée'],
    'Combien de temps': [plat(bloc(CONFIDENTIALITE, 'Combien de temps')), 'Une réponse que vous notez suit son devis.', DUREE_2C5B,
      'Si l’administration a retiré une entreprise à votre compte'],
  };
  const fautes = [];
  for (const [nom, [t, avant, phrase, apres]] of Object.entries(PHRASES_2C5B)) {
    if (!t) { fautes.push(`${nom} : texte introuvable`); continue; }
    if (t.split(phrase).length !== 2) { fautes.push(`${nom} : la phrase manque, ou est en double`); continue; }
    if (!t.includes(`${avant} ${phrase} ${apres}`)) fautes.push(`${nom} : la phrase n’est pas entre « ${avant.slice(-40)} » et « ${apres.slice(0, 40)} »`);
  }
  verifier(`chaque phrase de 2c-5b (${Object.keys(PHRASES_2C5B).length}), en toutes lettres, une fois, JUSTE APRÈS son fragment et JUSTE AVANT ce `
    + 'qui la suit — la CGU entre la phrase de 2c-5a et celle du 22/12, qui reste la dernière',
  fautes.length === 0, fautes.join(' · '));
  /* …et la promesse « Aucun écran d’Opus ne les montre » couvre le devis
     remplacé : la fin de la phrase des devis est AVANT elle. */
  verifier('…et le devis remplacé est AVANT « Aucun écran d’Opus ne les montre », qui le couvre',
    collecte.includes(COLLECTE_2C5B) && collecte.indexOf('Aucun écran d’Opus ne les montre') > collecte.indexOf(COLLECTE_2C5B));

  /* LES BOUTONS QUE LA CGU CITE PORTENT CE NOM À L'ÉCRAN (préparation 3,
     §2.1) : un bouton renommé d'un seul côté laisserait les conditions parler
     d'un geste qui n'existe pas. Les trois, dont deux qu'aucun contrôle ne
     comparait. */
  const { TEXTES_DE_LA_REPONSE: TR } = await import('../src/lib/reponse-devis.js');
  const { TEXTES_DE_LA_VALIDATION: TV } = await import('../src/lib/devis.js');
  const { TEXTES_DE_L_ENVOI: TE } = await import('../src/lib/envoi-devis.js');
  const BOUTONS_CITES = {
    'TEXTES_DE_LA_VALIDATION.valider': TV.valider, 'TEXTES_DE_LA_REPONSE.faireVersion': TR.faireVersion, 'TEXTES_DE_L_ENVOI.bouton': TE.bouton,
  };
  const malCites = Object.entries(BOUTONS_CITES).filter(([, t]) => typeof t !== 'string' || !t || !cgu.includes(`« ${t} »`));
  verifier('les trois boutons que cite la CGU « Vos devis » (« Valider et numéroter », « Faire une nouvelle version », « Envoyer à votre client ») '
    + 'portent EXACTEMENT ce nom à l’écran',
  malCites.length === 0, malCites.map(([k, t]) => `\`${k}\` vaut « ${t} »`).join(' · '));

  /* CE QUE LE SCHÉMA DOIT TENIR POUR QUE « MÊME SI VOUS LE SUPPRIMEZ » SOIT
     VRAI : les trois colonnes n'ont AUCUNE clé étrangère — une clé `on delete
     cascade` emporterait la nouvelle version avec l'ancien devis, une clé `on
     delete set null` viderait le lien. (Leur vie est éprouvée par l'essai 58,
     groupe 7.) */
  const schema = readFileSync('supabase/schema.sql', 'utf8').replace(/--[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
  const ajouts = ['remplace_id', 'remplace_numero', 'remplace_jour'].map((c) => [c,
    [...schema.matchAll(new RegExp(`add column(?: if not exists)?\\s+${c}\\b([^;,]*)[;,]`, 'gi'))].map((m) => plat(m[1]).toLowerCase())]);
  const TYPES = { remplace_id: 'uuid', remplace_numero: 'text', remplace_jour: 'date' };
  const cleEtrangere = [...schema.matchAll(/foreign\s+key\s*\(([^)]*)\)/gi)].filter((m) => /\bremplace_/i.test(m[1])).map((m) => m[0]);
  const fautesSchema = [
    ...ajouts.filter(([c, l]) => l.length !== 1 || l[0] !== TYPES[c]).map(([c, l]) => `\`${c}\` : ${l.length ? l.join(' | ') : 'introuvable'}`),
    ...cleEtrangere,
  ];
  verifier('« même si vous le supprimez » : les trois colonnes du devis remplacé sont nues dans le schéma (un type, aucune clé étrangère, ni '
    + 'défaut) — supprimer l’ancien devis ne les efface pas',
  fautesSchema.length === 0, fautesSchema.join(' · '));

  /* AUCUN TEXTE LÉGAL NE PROMET LA PAGE (plan 2c-5b, C12) : la page du
     nouveau devis ne dit pas encore quel devis elle suit — c'est 2c-5c.
     « Fait suite » ne se lit donc qu'aux DEUX endroits où l'on parle de ce
     qu'Opus GARDE. 2c-5c changera ce compte, en le disant. */
  const tousTextes = [...MENTIONS, ...CGU, ...CONFIDENTIALITE].map((b) => [b.titre, plat(b.texte)]);
  const ouFaitSuite = tousTextes.flatMap(([titre, t]) => [...t.matchAll(/fai(?:t|sant|re|sait)\s+suite/giu)].map(() => titre));
  verifier('aucun texte légal ne promet que la page du nouveau devis nomme l’ancien (2c-5c) : « fait suite » ne se lit que dans « Ce que nous '
    + 'collectons » et « Combien de temps », une fois chacun',
  ouFaitSuite.slice().sort().join(' · ') === ['Ce que nous collectons', 'Combien de temps'].join(' · '), ouFaitSuite.join(' · ') || 'nulle part');

  /* « NOUVELLE VERSION » NE SE LIT QU'À TROIS ENDROITS (banc de l'écran,
     30/12/2026) : une promesse écrite avec d'autres mots que « fait suite »
     passait au vert dans dix-sept sections, dont « Ce qui est interdit » et
     « Fermer son compte ». Une quatrième phrase se décide ici. */
  const ouVersion = tousTextes.flatMap(([titre, t]) => [...t.matchAll(/nouvelles?\s+versions?/giu)].map(() => titre));
  verifier('« nouvelle version » ne se lit que dans « Vos devis », « Ce que nous collectons » et « Combien de temps » (leurs trois phrases)',
    ouVersion.slice().sort().join(' · ') === ['Ce que nous collectons', 'Combien de temps', 'Vos devis'].join(' · '), ouVersion.join(' · ') || 'nulle part');

  /* LA RÈGLE DE VOCABULAIRE DE 2c-5, sur les trois phrases (la CGU entière
     est jugée AUSSI par la règle de 4b, plus haut) ; et la règle prêtée est
     bien LA règle : un mot interdit y est refusé. */
  const refuses = Object.entries(PHRASES_2C5B).flatMap(([nom, [, , phrase]]) => jugerSelonLaRegleDe2c5(`§6 (2c-5b) ${nom}`, phrase).map((x) => `${nom} : ${x}`));
  verifier('la règle de vocabulaire de 2c-5 ne refuse aucune des trois phrases de 2c-5b, et refuse le témoin (« une preuve »)',
    refuses.length === 0 && jugerSelonLaRegleDe2c5('témoin', 'L’ancien devis reste une preuve.').length === 1, refuses.join(' · '));
}

console.log('');
if (echecs) {
  console.error(`✘ ${echecs} vérification(s) en échec.\n`);
  process.exit(1);
}
console.log('✔ Tout est cohérent.\n');
