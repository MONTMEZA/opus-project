/**
 * LA DÉMONSTRATION NE MENT PAS — ni sur les gens, ni sur elle-même.
 *
 * POURQUOI CE CONTRÔLE EXISTE — 26/10/2026
 * ---------------------------------------
 * Les vidéos et les captures PUBLICITAIRES d'Opus se tournent en mode
 * démonstration. Relevé au tournage du 25/10, puis vérifié deux fois :
 *
 *   - cinq artisans de démonstration portaient le nom d'une VRAIE entreprise
 *     du même métier (« Faure Charpente », société active en charpente) ; les
 *     deux publicités, le nom d'une enseigne de négoce et celui d'un courtier,
 *     avec une offre chiffrée inventée ;
 *   - tous les numéros de téléphone tombaient dans des tranches ATTRIBUÉES à
 *     un opérateur — ils pouvaient appartenir à quelqu'un ;
 *   - la démonstration se démentait : un badge « vérifié » sur une fiche à qui
 *     il manquait une pièce, une notification au nom d'un autre artisan, une
 *     réponse annoncée que la feuille ne montrait pas ;
 *   - et à la place des photos, des dégradés de couleur.
 *
 * Ce fichier FAIT TOURNER les données (il les importe), il ne les relit pas.
 * Les photos, elles, sont vérifiées par leurs FICHIERS : présence, poids,
 * licence écrite à côté. `photos-demo.js` charge les images par `require`,
 * que `node` ne sait pas ouvrir : on lit donc sa table comme du texte.
 *
 * Ce que ce contrôle NE PEUT PAS dire : qu'un nom inventé n'existe dans aucun
 * registre de MARQUES (la base de l'INPI ne s'interroge pas sans compte), ni
 * qu'une photo ne montre personne. Les deux ont été vérifiés à la main, et
 * `assets/demo/LICENCES.md` dit comment.
 *
 *   npm run verifier-demo
 */
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';

let echecs = 0;
const verifier = (nom, ok, detail = '') => {
  if (ok) { console.log(`  ✔ ${nom}`); return; }
  echecs += 1;
  console.error(`  ✘ ${nom}${detail ? `\n      ${detail}` : ''}`);
};
const lire = (f) => readFileSync(f, 'utf8');
const sansCommentaires = (c) => c
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/^\s*\/\/.*$/gm, '');

const demo = await import('../src/data/demo.js');
const pros = demo.proProfiles;

console.log('\nLes noms sont inventés, et le restent');
{
  /* Les anciens noms, retrouvés dans l'annuaire Sirene (entreprises réelles
     du même métier, ou enseignes connues). Ils ne doivent JAMAIS revenir. */
  const INTERDITS = [
    'Belaïd Maçonnerie', 'BELAID MACONNERIE', 'Renaud Élec', 'YC Carrelage',
    'Dubreuil Plomberie', 'Faure Charpente', 'Amrani Serrurerie',
    'Nogaret Chauffage', 'Sanchez Plomberie', 'BricoPro', 'AssurBTP',
    'Bâti Démo', 'BATI DEMO',
  ];
  /* 2c-1 (cahier §7, §8.2) : les exemples de l'aperçu (Opus Dev) sont des
     données inventées, comme la démonstration — relus pareil. */
  const fichiers = [
    'src/data/demo.js', 'src/data/siret-demo.js', 'src/data/tarifs-demo.js',
    'src/data/devis-demo.js', 'src/data/emetteur-demo.js', 'src/data/apercu-exemples.js', 'supabase/seed.sql',
  ].filter(existsSync);
  const trouves = [];
  fichiers.forEach((f) => {
    const c = sansCommentaires(lire(f));
    INTERDITS.forEach((n) => { if (c.includes(n)) trouves.push(`${f} : « ${n} »`); });
  });
  verifier('aucun ancien nom d’entreprise réelle ne revient dans les données',
    trouves.length === 0, trouves.join('\n      '));

  /* 2b-6 (cahier T26, CTL-4) : AUCUN ORGANISME RÉEL dans la démonstration,
     ni dans les deux formulaires de « Mon entreprise » qui la montrent. Un
     signe de qualité de démonstration au nom de Qualibat ou de Qualit’EnR
     ferait dire à une capture publicitaire qu'un organisme réel a qualifié
     une entreprise inventée — et pour un label RGE, c'est exactement la
     pratique commerciale trompeuse que l'écran dénonce (L. 121-4). Les noms
     sont ceux des organismes et des marques de qualification du bâtiment
     et de l'énergie, cherchés EN MOTS ENTIERS (une frontière posée à la
     main : `\b` ne voit pas une lettre accentuée), sans tenir compte de la
     casse — « Qualifications de démonstration » n'en est pas un. Les
     commentaires sont retirés : celui de `emetteur-demo.js` les nomme pour
     les INTERDIRE. */
  const ORGANISMES = ['qualibat', 'qualit[\'’ ]?enr', 'qualipac', 'qualisol', 'qualibois', 'qualipv', 'qualifelec', 'certibat',
    'cequami', 'cerqual', 'afnor', 'eco[ -]?artisan', 'pros de la performance énerg[ée]tique', 'promotelec'];
  const motOrganisme = new RegExp(`(^|[^\\p{L}])(${ORGANISMES.join('|')})(?![\\p{L}])`, 'iu');
  const fichiersOrganismes = [
    'src/data/demo.js', 'src/data/siret-demo.js', 'src/data/tarifs-demo.js', 'src/data/devis-demo.js',
    'src/data/emetteur-demo.js', 'src/components/FicheLabel.js', 'src/components/FicheSousTraitant.js',
    'src/data/apercu-exemples.js',
  ].filter(existsSync);
  const organismesTrouves = fichiersOrganismes.map((f) => [f, sansCommentaires(lire(f)).match(motOrganisme)])
    .filter(([, m]) => m).map(([f, m]) => `${f} : « ${m[2]} »`);
  verifier('aucun organisme réel de qualification (Qualibat, Qualit’EnR, Qualifelec…) dans la démonstration ni dans les deux formulaires '
    + 'des signes de qualité et des sous-traitants (2b-6, CTL-4)',
  organismesTrouves.length === 0 && fichiersOrganismes.length === 8
    && motOrganisme.test('Qualibat') && motOrganisme.test('QUALIT’ENR') && motOrganisme.test('certifié par Qualifelec.')
    && !motOrganisme.test('Qualifications de démonstration') && !motOrganisme.test('qualibatiment'),
  `${organismesTrouves.join('\n      ')} | ${fichiersOrganismes.length} fichiers relus`);

  const nomsPros = new Set(Object.values(pros).map((p) => p.nom));
  const clients = [
    ...demo.initialDemandesRecues.map((d) => d.nom),
    ...demo.initialDemandes.map((d) => d.auteur),
  ].filter(Boolean);
  const confondus = clients.filter((n) => nomsPros.has(n));
  verifier('aucun particulier ne porte le nom d’un artisan de la démonstration',
    confondus.length === 0, confondus.join(', '));
}

console.log('\nLes numéros sont ceux que l’Arcep réserve à la fiction');
{
  /* Plan national de numérotation, décision Arcep n° 2018-0881, art. 2.5.12 :
     six racines réservées aux œuvres audiovisuelles, jamais attribuées. */
  const FICTION = ['01 99 00', '02 61 91', '03 53 01', '04 65 71', '05 36 49', '06 39 98'];
  const NUMERO = /\b0[1-9](?: \d\d){4}\b/g;
  const fichiers = [
    'src/data/demo.js', 'src/data/emetteur-demo.js', 'src/data/tarifs-demo.js',
    'src/data/devis-demo.js', 'src/screens/ProfilEditScreen.js',
    'src/components/FicheClient.js', 'src/components/FicheEmetteur.js',
    'src/data/apercu-exemples.js',
  ].filter(existsSync);
  const hors = [];
  let vus = 0;
  fichiers.forEach((f) => {
    (sansCommentaires(lire(f)).match(NUMERO) || []).forEach((n) => {
      vus += 1;
      if (!FICTION.some((r) => n.startsWith(r))) hors.push(`${f} : ${n}`);
    });
  });
  verifier('chaque numéro affiché commence par une racine de fiction',
    vus > 0 && hors.length === 0, hors.join('\n      '));
}

console.log('\nLa démonstration ne se dément pas');
{
  /* La base pose `verifie = kbis_valide AND assurance_valide`
     (synchronise_verification) : une fiche vérifiée sans une de ses pièces
     n'existe pas — la démonstration ne doit pas la montrer. */
  const faux = Object.values(pros).filter((p) =>
    !!p.verifie !== !!(p.kbis && p.kbis.valide && p.assurance && p.assurance.valide));
  verifier('un badge « vérifié » n’existe qu’avec ses deux pièces validées',
    faux.length === 0, faux.map((p) => p.entreprise).join(', '));

  /* Une notification nomme celui qui a agi : l'artisan dont l'identifiant
     est donné, ou le client de la demande qu'elle vise. */
  const clientsParId = new Map(demo.initialDemandesRecues.map((d) => [d.clientId, d.nom]));
  const menteuses = demo.initialNotifications.filter((n) => {
    if (typeof n.acteurId === 'number') {
      return !pros[n.acteurId] || pros[n.acteurId].entreprise !== n.acteurNom;
    }
    if (clientsParId.has(n.acteurId)) return clientsParId.get(n.acteurId) !== n.acteurNom;
    return false;
  });
  verifier('chaque notification porte le nom de celui qui a vraiment agi',
    menteuses.length === 0, menteuses.map((n) => `notification ${n.id} (${n.acteurNom})`).join(', '));

  /* LE NOM QU'ON LIT est dans `texte` — `acteurNom` ne donne que les
     initiales de l'avatar (NotificationsScreen). Relecture du 26/10/2026 :
     ce contrôle ne lisait jamais `texte`, et « Julie M. vous demande un
     devis » sous l'avatar de Marc passait au vert. Le texte commence par le
     nom de celui qui a agi, ou ne nomme personne ; et il ne contient le nom
     d'aucun AUTRE client. */
  const nomsClients = [...new Set(demo.initialDemandesRecues.map((d) => d.nom))];
  const mauvaisTexte = demo.initialNotifications.filter((n) => {
    const t = String(n.texte || '');
    if (n.acteurNom && !t.startsWith(`${n.acteurNom} `)) return true;
    return nomsClients.some((nom) => nom !== n.acteurNom && t.includes(nom));
  });
  verifier('le TEXTE affiché commence par le nom de celui qui a agi, et n’en nomme aucun autre',
    mauvaisTexte.length === 0, mauvaisTexte.map((n) => `notification ${n.id} : « ${n.texte} »`).join(', '));

  /* CE QUE LA BASE ENVOIE, type par type (`notifie_demande()`) — relecture
     du 26/10/2026 : la règle d'avant exigeait le CLIENT pour acteur de toute
     notification qui vise une demande, l'inverse de la base pour un
     `*_accepte` ou un refus, qui partent vers le client AU NOM de l'artisan.
     Et elle bénissait un `rappel_accepte` envoyé à l'artisan, que la base
     n'envoie jamais. Chaque notification de demande reprend donc le MODÈLE
     de la base pour son type, mot pour mot. */
  const demandesParId = new Map(demo.initialDemandesRecues.map((d) => [d.id, d]));
  /* LES TEXTES D'ARRIVÉE SONT LUS DANS `schema.sql` (lot S-b) — dans la
     DERNIÈRE définition de `notifie_demande()`, celle qui gagne au rejeu.
     Recopiés ici, ils auraient survécu au changement de la base : la
     démonstration aurait gardé « souhaite être rappelé » pendant que la
     base écrivait « attend votre appel », et ce contrôle serait resté vert. */
  const SCHEMA_SQL = lire('supabase/schema.sql');
  const corpsNotifie = SCHEMA_SQL.split('create or replace function public.notifie_demande()').pop()
    .split(/\nend; \$\$;/)[0];
  const texteDArrivee = (genre) => {
    const m = corpsNotifie.match(new RegExp(`when '${genre}'\\s+then nom_client \\|\\| '([^']+)'`))
      || (genre === 'sos' && corpsNotifie.match(/else\s+nom_client \|\| '([^']+)'/));
    return m ? m[1] : null;
  };
  const ARRIVEE = {
    devis: (nom) => `${nom}${texteDArrivee('devis')}`,
    rappel: (nom) => `${nom}${texteDArrivee('rappel')}`,
    sos: (nom) => `${nom}${texteDArrivee('sos')}`,
  };
  verifier('les textes d’arrivée d’une demande sont LUS dans la base (`notifie_demande()`, sa dernière définition)',
    texteDArrivee('devis') === ' vous demande un devis' && texteDArrivee('rappel') === ' attend votre appel'
      && texteDArrivee('sos') === ' a besoin de vous EN URGENCE',
    `${texteDArrivee('devis')} | ${texteDArrivee('rappel')} | ${texteDArrivee('sos')}`);
  const REPONSE = {
    devis_accepte: (pro) => `${pro} a accepté votre demande`,
    rappel_accepte: (pro) => `${pro} a accepté votre demande`,
    sos_accepte: (pro) => `${pro} a accepté votre demande`,
    demande_refusee: (pro) => `${pro} ne peut pas donner suite`,
  };
  const deTravers = demo.initialNotifications.filter((n) => {
    const cible = n.devisId || n.rappelId || n.sosId;
    if (!cible) return false;
    if (ARRIVEE[n.type]) {
      /* À l'ARRIVÉE d'une demande : l'artisan la reçoit, au nom du client. */
      const d = demandesParId.get(cible);
      return !d || d.genre !== n.type || d.clientId !== n.acteurId || d.nom !== n.acteurNom
        || n.texte !== ARRIVEE[n.type](d.nom);
    }
    if (REPONSE[n.type]) {
      /* La RÉPONSE : le client la reçoit, au nom de l'artisan — elle ne
         vise donc jamais une demande que le compte a REÇUE. */
      const pro = pros[n.acteurId];
      return !pro || demandesParId.has(cible) || n.texte !== REPONSE[n.type](pro.entreprise);
    }
    return true;   // un type de demande que la base n'envoie pas
  });
  verifier('une notification de demande dit, mot pour mot, ce que la base envoie pour son type',
    deTravers.length === 0, deTravers.map((n) => `notification ${n.id} (${n.type})`).join(', '));
}

/* DÉFAUT D11 DU TOURNAGE, tranché par le propriétaire le 26/10/2026 : le
   compte de démonstration — maçon et carreleur — recevait une urgence de
   PLOMBERIE. La base ne propose une urgence qu'à un artisan dont la fiche
   porte le métier : aucun maçon ne reçoit une fuite d'eau. L'urgence est
   devenue une ANCIENNE urgence d'électricité, du temps où ce compte était
   électricien — il en garde la ligne d'urgence (`MES_SOS_DEMO`). */
console.log('\nLes urgences reçues tiennent debout');
{
  const { MES_SOS_DEMO } = await import('../src/data/tarifs-demo.js');
  const { METIERS_SOS } = await import('../src/data/urgences.js');
  const { dateDeDemandeDemo } = await import('../src/data/devis-demo.js');
  const clesSos = new Set(METIERS_SOS.map((m) => m.key));
  const mesLignes = new Set(MES_SOS_DEMO.lignes.map((l) => l.metierKey));
  const urgences = demo.initialDemandesRecues.filter((d) => d.genre === 'sos');
  verifier('il y a au moins une urgence reçue en démonstration', urgences.length > 0);
  const horsCles = urgences.filter((d) => !clesSos.has(d.metier));
  verifier('une urgence porte une clé d’URGENCE (« electricite »), pas une clé du catalogue',
    horsCles.length === 0, horsCles.map((d) => `${d.id} : ${d.metier}`).join(', '));
  const sansLigne = urgences.filter((d) => !mesLignes.has(d.metier));
  verifier('une urgence reçue est d’un métier pour lequel le compte a une ligne d’urgence',
    sansLigne.length === 0, sansLigne.map((d) => `${d.id} : ${d.metier}`).join(', '));
  const plomberie = urgences.filter((d) => d.metier === 'plomberie');
  verifier('le maçon de démonstration ne reçoit plus de fuite d’eau', plomberie.length === 0);

  /* L'ANCIENNETÉ EST ÉCRITE DEUX FOIS : en texte dans `demo.js`
     (« Il y a 21 j ») et en durée dans `devis-demo.js`, qui date « depuis
     une demande du … ». Les deux doivent dire la même chose — et le texte
     doit être EXACTEMENT celui que l'application écrirait : la règle
     d'avant lisait un intervalle, et laissait passer « Il y a 26 h », que
     l'application n'écrit jamais (elle dit « Hier ») — relecture du
     26/10/2026. `relativeTime` vit dans `formats.js`, qui n'importe rien :
     on la FAIT TOURNER. */
  const { relativeTime } = await import('../src/lib/formats.js');
  const maintenant = new Date('2026-10-26T12:00:00Z').getTime();
  const discordantes = demo.initialDemandesRecues.filter((d) => {
    const iso = dateDeDemandeDemo(d.id, new Date(maintenant));
    return !iso || relativeTime(iso, maintenant) !== d.quand;
  });
  verifier('l’ancienneté écrite (« Il y a 21 j ») est mot pour mot celle que l’application écrirait',
    discordantes.length === 0, discordantes.map((d) => `${d.id} : « ${d.quand} »`).join(', '));
  /* LES PUBLICATIONS AUSSI (lot S-c, 30/10/2026) : chacune porte une vraie
     date (`publieLe`), qui ORDONNE le fil et décide de la remise en avant,
     et un texte (`time`) qui l'affiche. Les deux doivent dire la même
     chose — « Hier » sur une publication de trente heures, pas « Il y a
     4 h ». `ilYA()` compte depuis le lancement : on compare à l'instant
     présent, et une publicité aussi. */
  const maintenantPubs = Date.now();
  const sansDate = demo.initialPosts.filter((p) => !p.publieLe).map((p) => p.id);
  const discordantesPubs = demo.initialPosts
    .filter((p) => p.publieLe && p.time && relativeTime(p.publieLe, maintenantPubs) !== p.time)
    .map((p) => `${p.id} : « ${p.time} » ≠ « ${relativeTime(p.publieLe, maintenantPubs)} »`);
  verifier('chaque publication de démonstration a sa date (`publieLe`), et son ancienneté écrite est celle de cette date',
    sansDate.length === 0 && discordantesPubs.length === 0,
    `${sansDate.length ? `sans date : ${sansDate.join(', ')} ; ` : ''}${discordantesPubs.join(', ')}`);
  /* Et la notification d'arrivée d'une demande naît AVEC elle (même
     transaction, dans la base) : même ancienneté. */
  const parId = new Map(demo.initialDemandesRecues.map((d) => [d.id, d]));
  const decalees = demo.initialNotifications.filter((n) => {
    if (!['devis', 'rappel', 'sos'].includes(n.type)) return false;
    const d = parId.get(n.devisId || n.rappelId || n.sosId);
    return !d || n.time !== d.quand;
  });
  verifier('une notification d’arrivée a l’ancienneté de sa demande',
    decalees.length === 0, decalees.map((n) => `notification ${n.id} : « ${n.time} »`).join(', '));
}

console.log('\nDe vraies photos, libres de droit, à la place des dégradés');
{
  const DEGRADE = /^#[0-9a-f]{6},#[0-9a-f]{6}$/i;
  const medias = [];
  Object.values(pros).forEach((p) => (p.portfolio || []).forEach((m) => medias.push(['portfolio', p.entreprise, m])));
  demo.initialPosts.forEach((p) => {
    if (p.media) medias.push(['publication', p.id, p.media]);
    (p.medias || []).forEach((m) => medias.push(['publication', p.id, m]));
  });
  demo.initialChantiers.forEach((c) => medias.push(['chantier', c.id, c.couverture]));
  demo.initialDemandes.forEach((d) => { if (d.media) medias.push(['demande', d.id, d.media]); });
  demo.initialAnnonces.forEach((a) => { if (a.media) medias.push(['annonce', a.id, a.media]); });

  const degrades = medias.filter(([, , m]) => typeof m === 'string' && DEGRADE.test(m));
  verifier('plus aucun dégradé de couleur à la place d’une photo',
    degrades.length === 0, degrades.map(([t, id]) => `${t} ${id}`).join(', '));

  const cles = new Set(medias.map(([, , m]) => m)
    .filter((m) => typeof m === 'string' && m.startsWith('demo:'))
    .map((m) => m.slice(5)));

  /* La table des photos, lue comme du texte : `cle: require('…/fichier.jpg')`. */
  const table = sansCommentaires(lire('src/data/photos-demo.js'));
  const entrees = [...table.matchAll(/'([a-z0-9-]+)':\s*require\('\.\.\/\.\.\/assets\/demo\/([a-z0-9-]+\.jpg)'\)/g)]
    .map(([, cle, fichier]) => ({ cle, fichier }));
  const connues = new Set(entrees.map((e) => e.cle));
  const manquantes = [...cles].filter((c) => !connues.has(c));
  verifier('chaque photo nommée dans les données existe dans la table des photos',
    cles.size > 0 && manquantes.length === 0, manquantes.join(', '));

  const inutiles = entrees.filter((e) => !cles.has(e.cle));
  verifier('…et la table ne garde aucune photo que personne n’affiche',
    inutiles.length === 0,
    'une photo inutile alourdit l’application pour rien : ' + inutiles.map((e) => e.cle).join(', '));

  const dossier = 'assets/demo';
  const surDisque = existsSync(dossier) ? readdirSync(dossier).filter((f) => f.endsWith('.jpg')) : [];
  const absents = entrees.filter((e) => !surDisque.includes(e.fichier));
  verifier('chaque fichier de la table est bien dans assets/demo',
    absents.length === 0, absents.map((e) => e.fichier).join(', '));
  const orphelins = surDisque.filter((f) => !entrees.some((e) => e.fichier === f));
  verifier('…et assets/demo ne contient aucun fichier que la table ne nomme pas',
    orphelins.length === 0, orphelins.join(', '));

  /* Une photo de démonstration voyage DANS l'application : chacune est
     réduite à 1080 px et pèse moins de 260 Ko, et l'ensemble reste borné. */
  const poids = surDisque.map((f) => [f, statSync(`${dossier}/${f}`).size]);
  const lourdes = poids.filter(([, o]) => o > 260 * 1024);
  verifier('chaque photo pèse moins de 260 Ko',
    lourdes.length === 0, lourdes.map(([f, o]) => `${f} : ${Math.round(o / 1024)} Ko`).join(', '));
  const total = poids.reduce((t, [, o]) => t + o, 0);
  verifier('l’ensemble des photos pèse moins de 6 Mo',
    total <= 6 * 1024 * 1024, `${(total / 1024 / 1024).toFixed(1)} Mo`);

  /* LA LICENCE EST ÉCRITE À CÔTÉ DE CHAQUE PHOTO. Seules deux sont admises :
     CC0 (l'auteur renonce à ses droits) et le domaine public. Toute autre —
     même CC-BY — exigerait de citer l'auteur dans l'application et dans
     chaque publicité, ce que personne ne pensera à faire. */
  const licences = existsSync(`${dossier}/LICENCES.md`) ? lire(`${dossier}/LICENCES.md`) : '';
  const sansLicence = surDisque.filter((f) => {
    /* Son TITRE, et pas la première mention du nom : l'introduction en
       cite un, et le bloc lu aurait alors été celui de quelqu'un d'autre. */
    const i = licences.indexOf(`### \`${f}\``);
    if (i < 0) return true;
    /* Le bloc entier, jusqu'au titre suivant : une fenêtre de taille fixe
       perdait la ligne « Licence » derrière une description longue. */
    const bloc = licences.slice(i).split(/\n### /)[0];
    return !/Licence : (CC0 1\.0|domaine public)/.test(bloc) || !/Source : https:\/\//.test(bloc);
  });
  verifier('chaque photo a sa licence (CC0 ou domaine public) et sa source dans LICENCES.md',
    surDisque.length > 0 && sansLicence.length === 0, sansLicence.join(', '));
  verifier('LICENCES.md n’admet aucune autre licence',
    licences.length > 0 && !/Licence : (?!CC0 1\.0|domaine public)/.test(licences));
}

console.log('\nLe blocage se voit en démonstration (relecture du 26/10)');
{
  /* UNE PERSONNE, UN IDENTIFIANT : Julie commentait sous « demo-julie » et
     demandait sous « u-julie ». La bloquer depuis son commentaire — la seule
     porte de la démonstration — n'atteignait pas sa demande reçue, et le
     refus OP020 ne se voyait nulle part sans `.env`. */
  /* TOUS les identifiants vus pour un nom — pas le dernier : un seul
     commentaire resté sous l'ancien identifiant passait au vert (trouvé en
     cassant, 26/10). */
  const auteurs = new Map();
  const parcourir = (cs) => (cs || []).forEach((c) => {
    if (c.auteurType === 'particulier') {
      if (!auteurs.has(c.auteur)) auteurs.set(c.auteur, new Set());
      auteurs.get(c.auteur).add(String(c.auteurId));
    }
    parcourir(c.reponses);
  });
  demo.initialPosts.forEach((p) => parcourir(p.comments));
  const ecarts = demo.initialDemandesRecues
    .filter((d) => auteurs.has(d.nom) && [...auteurs.get(d.nom)].some((id) => id !== String(d.clientId)))
    .map((d) => `${d.nom} : ${[...auteurs.get(d.nom)].join('/')} ≠ ${d.clientId}`);
  const communs = demo.initialDemandesRecues.filter((d) => auteurs.has(d.nom));
  verifier('un client qui commente ET a une demande reçue porte le MÊME identifiant des deux côtés (il y en a au moins un)',
    communs.length >= 1 && ecarts.length === 0, ecarts.join(', ') || `${communs.length} commun(s)`);
  /* …et SES NOTIFICATIONS aussi (troisième banc du 27/10) : une
     notification de Julie restée sous un ancien identifiant passait au
     vert — l'avatar change de couleur d'un écran à l'autre, et le jour où
     la démonstration taira les notifications d'un compte bloqué, elle ne
     tairait pas celles-là. */
  const idsConnus = new Map();
  auteurs.forEach((ids, nom) => idsConnus.set(nom, new Set(ids)));
  demo.initialDemandesRecues.forEach((d) => {
    if (!idsConnus.has(d.nom)) idsConnus.set(d.nom, new Set());
    idsConnus.get(d.nom).add(String(d.clientId));
  });
  const notifsParticulier = demo.initialNotifications
    .filter((n) => typeof n.acteurId === 'string' && idsConnus.has(n.acteurNom));
  const ecartsNotif = notifsParticulier
    .filter((n) => [...idsConnus.get(n.acteurNom)].some((id) => id !== n.acteurId))
    .map((n) => `notification ${n.id} : ${n.acteurId} ≠ ${[...idsConnus.get(n.acteurNom)].join('/')}`);
  verifier('une notification d’un particulier porte le MÊME identifiant que ses commentaires et ses demandes (il y en a au moins une)',
    notifsParticulier.length >= 1 && ecartsNotif.length === 0,
    ecartsNotif.join(', ') || `${notifsParticulier.length} notification(s)`);
  /* LA NOTE D'UNE FICHE (relecture du 26/10) : recalculée sur les avis
     chargés seulement s'ils sont TOUS là — la lecture cache à celui qui a
     bloqué un auteur l'avis de cet auteur, et la note de la fiche
     différait alors de celle des listes. */
  const base = { avisCount: 2, noteDelais: 3, noteQualite: 3, noteTarif: 3 };
  const masque = demo.avgReviews({ ...base, reviews: [{ delais: 5, qualite: 5, tarif: 5 }] });
  const complet = demo.avgReviews({ ...base, reviews: [{ delais: 5, qualite: 5, tarif: 5 }, { delais: 1, qualite: 1, tarif: 1 }] });
  const plus = demo.avgReviews({ avisCount: 1, noteDelais: 1, noteQualite: 1, noteTarif: 1,
    reviews: [{ delais: 5, qualite: 5, tarif: 5 }, { delais: 3, qualite: 3, tarif: 3 }] });
  verifier('`avgReviews` : un avis masqué → la note de la BASE ; tous chargés → recalcul ; son propre avis tout juste publié → recalcul',
    masque.global === 3 && masque.count === 2 && complet.global === 3 && complet.count === 2
      && plus.global === 4 && plus.count === 2, JSON.stringify([masque, complet, plus]));
  /* SON PROPRE AVIS, PUBLIÉ AVEC DES AVIS MASQUÉS (seconde relecture du
     27/10) : la note doit être celle de TOUS les avis, le sien compris.
     La base en compte trois (5, 5, 1), le lecteur a bloqué l'auteur du 1 ;
     il publie un 2 → 3,25 sur 4 avis. Et quand la base en compte quatre
     (5, 5, 1, 1), les deux 1 masqués, plus le sien (2) → 2,8 sur 5 avis. */
  const av = (x) => ({ delais: x, qualite: x, tarif: x });
  const fiche1 = { avisCount: 3, noteDelais: 11 / 3, noteQualite: 11 / 3, noteTarif: 11 / 3, reviews: [av(5), av(5)] };
  const apres1 = demo.avgReviews(demo.avecAvisPublie(fiche1, av(2)));
  const fiche2 = { avisCount: 4, noteDelais: 3, noteQualite: 3, noteTarif: 3, reviews: [av(5), av(5)] };
  const apres2 = demo.avgReviews(demo.avecAvisPublie(fiche2, av(2)));
  const fiche3 = { reviews: [av(4)] };
  const apres3 = demo.avgReviews(demo.avecAvisPublie(fiche3, av(2)));
  const proche = (a, b) => Math.abs(a - b) < 1e-9;
  verifier('`avecAvisPublie` : après son avis, un avis masqué → 3,25 sur 4 ; deux masqués → 2,8 sur 5 ; une fiche sans compte de la base → le recalcul sur ce qui est chargé',
    proche(apres1.global, 3.25) && apres1.count === 4 && proche(apres2.global, 2.8) && apres2.count === 5
      && proche(apres3.global, 3) && apres3.count === 2,
    JSON.stringify([apres1, apres2, apres3]));
  /* Et l'écran S'EN SERT : `submitReview` passe par elle. */
  /* La forme ENTIÈRE, commentaires retirés (troisième relecture du 27/10) :
     `avecAvisPublie(pro, review) && { … }` jetait son résultat au vert. */
  const opus = readFileSync('src/OpusApp.js', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  verifier('…et `submitReview` met à jour la fiche par `avecAvisPublie` — son résultat, tel quel',
    /return \{ \.\.\.prev, \[proId\]: avecAvisPublie\(pro, review\) \};/.test(opus)
      && (opus.match(/avecAvisPublie\(/g) || []).length === 1);
}

/* 2c-5a (constructeur 4, cahier 2c-5 v2 §5.8 et §7.4) : LES GRAINES DE LA
   RÉPONSE NOTÉE ne prêtent rien à personne — chacune vise une fiche du
   carnet de démonstration (ses noms et ses numéros sont tenus plus haut),
   aucune n'écrit un téléphone, un e-mail, un nom ou une adresse à elle, et
   leurs textes (objets, désignations) n'ont ni chiffre de téléphone ni
   arobase. La démonstration ne montre jamais un état que la base refuse :
   les jumeaux refusent une réponse de graine impossible au chargement
   (`verifier-devis`, e et e bis, les comptent). 2c-5b (29/12/2026), EN LE
   DISANT : trois graines de plus, la NOUVELLE VERSION — un brouillon qui fait
   suite au devis « à modifier », et une paire validée : quarante. */
console.log('\nLes graines de la réponse notée (2c-5a) et de la nouvelle version (2c-5b)');
{
  const { fabriquerDevisValidesDemo } = await import('../src/data/devis-demo.js');
  const { initialClients } = await import('../src/data/demo.js');
  const g = fabriquerDevisValidesDemo(new Date(Date.UTC(2026, 5, 15, 12, 0, 0)));
  const carnet = new Set(initialClients.map((c) => c.id));
  const hors = g.devis.filter((d) => !carnet.has(d.clientId)).map((d) => d.id);
  const champs = g.devis.flatMap((d) => Object.keys(d).filter((k) => /telephone|email|^nom$|^clientNom$/i.test(k) && d[k] != null)
    .map((k) => `${d.id}.${k}`));
  const textes = [...g.devis.map((d) => d.objet), ...g.lignes.map((l) => l.designation)];
  const suspects = textes.filter((t) => /@|\d{2}[ .]?\d{2}[ .]?\d{2}[ .]?\d{2}[ .]?\d{2}/.test(String(t)));
  verifier(`les ${g.devis.length} graines (dont la version en brouillon) visent une fiche du carnet de démonstration, n’écrivent ni téléphone, ni e-mail, ni nom `
    + 'à elles, et leurs objets et désignations n’ont ni numéro ni arobase', g.devis.length >= 40 && hors.length === 0
    && champs.length === 0 && suspects.length === 0, [...hors, ...champs, ...suspects].slice(0, 4).join(' | '));
}

console.log('');
if (echecs) {
  console.error(`✘ ${echecs} vérification(s) en échec.\n`);
  process.exit(1);
}
console.log('✔ La démonstration ne prête un nom, un numéro ou une photo à personne, et elle ne se dément pas.\n');
