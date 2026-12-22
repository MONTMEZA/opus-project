/**
 * LES ÉTATS D'EXEMPLE DU VOLET « ENVOYER À VOTRE CLIENT » — Opus Dev
 * SEULEMENT (étape 2c-4b, cahier 2c-4 v3 §4.5.4).
 *
 * POURQUOI : le volet ne se voit, sur la vraie base, qu'après une vraie
 * préparation — un devis validé, son document rangé, ses pièces relues — et
 * ses refus ne se provoquent pas à la demande. Ces états le montrent TOUS,
 * passés par la VRAIE règle (`contenuDuVolet`, `envoi-devis.js`) : la
 * préparation et son avancement ; un devis prêt, d'essai et non d'essai, avec
 * et sans avis, avec quatre pièces ; six états prêts AVEC des alertes (T29,
 * T30, T31) ; chaque refus ; la feuille demandée ; chaque fin. Ils servent à
 * `mesure-devis` (le pied atteint sans défiler, les cibles de 44 points, la
 * première alerte visible) au navigateur, à 320 × 568 et 393 × 852, et à
 * l'œil dans Opus Dev.
 *
 * CE QU'ILS NE SONT PAS : ils ne lisent ni n'écrivent la base, ne
 * téléchargent rien, n'ouvrent aucune feuille ; leurs noms, leurs numéros et
 * leurs libellés sont INVENTÉS (jamais le numéro d'un vrai devis). Ils ne
 * sont JAMAIS dans la version publiée : `OpusApp` charge leur écran par
 * `__DEV__ ? require(…) : null` (la forme que Metro retire du paquet publié,
 * M0), et `lire-exports` le vérifie par une marque de ce fichier.
 */
import {
  typeTransmis, avisDesFichiers, alerteDecennale, nomsDesFichiers, messageDAccompagnement, TEXTES_DE_L_ENVOI,
} from '../lib/envoi-devis.js';

/* Le numéro INVENTÉ des exemples — jamais celui d'un vrai devis. */
const NUMERO = 'DEV-2026-0742';
/* Le jour des exemples : une attestation qui finit le 30/09/2026 a pris fin. */
const JOUR = '2026-12-22';

/* Un fichier préparé, tel que `preparerLEnvoi` le rend. */
function fichier({ genre, type, octets, libelle = null, fin = null, empreinteComparee = true }) {
  const t = typeTransmis({ type, chemin: '' });
  return Object.freeze({
    genre, type: t.type, format: t.format, image: t.image, formatRare: t.formatRare, libelleType: t.libelle,
    libelle: genre === 'devis' ? NUMERO : libelle, octets, empreinteComparee, ...(fin ? { fin } : {}),
  });
}

/* Les fichiers d'un exemple, avec leurs NOMS (la vraie règle, en ASCII). */
function nommes(liste, essai) {
  const n = nomsDesFichiers({
    numero: NUMERO, essai, entrees: liste.map((f) => ({ genre: f.genre, extension: typeTransmis({ type: f.type, chemin: '' }).extension })),
  });
  return Object.freeze(liste.map((f, i) => Object.freeze({ ...f, nom: n.ok ? n.noms[i] : `Devis ${NUMERO} ${i + 1}.pdf` })));
}

const DEVIS = fichier({ genre: 'devis', type: 'application/pdf', octets: 184320 });
const DECENNALE = fichier({ genre: 'decennale', type: 'application/pdf', octets: 412345, fin: '2027-03-31' });
const DECENNALE_FINIE = fichier({ genre: 'decennale', type: 'application/pdf', octets: 398112, fin: '2026-09-30' });
const SIGNE = fichier({ genre: 'signe', type: 'image/jpeg', octets: 2411724, libelle: 'Label de l’exemple du volet' });
const SOUS_TRAITANT = fichier({ genre: 'sous_traitant', type: 'image/heic', octets: 1933211, libelle: 'Martin Isolation, sous-traitant de l’exemple' });
const SIGNE_SANS_EMPREINTE = fichier({
  genre: 'signe', type: 'application/pdf', octets: 101234, libelle: 'Label de l’exemple du volet', empreinteComparee: false,
});

/* Un état `pret`, comme le rend la chaîne — les avis, l'alerte et le message
   calculés par la VRAIE règle. */
function pret({ essai = false, fichiers, manquantes = [], neuf = false, labelsCites = 0, poids = null }) {
  const f = nommes(fichiers, essai);
  const poidsTotal = Number.isFinite(poids) ? poids : f.reduce((s, x) => s + x.octets, 0);
  return Object.freeze({
    etape: 'pret',
    jeton: 1,
    pret: Object.freeze({
      genre: 'pret',
      dossier: 'file:///exemple/devis-envois/exemple/',
      fichiers: f,
      manquantes: Object.freeze(manquantes.map((m) => Object.freeze(m))),
      alerte: alerteDecennale(f, JOUR),
      poidsTotal,
      avis: avisDesFichiers(f, poidsTotal),
      devis: Object.freeze({
        numero: NUMERO, essai, client: 'Mme Exemple', neuf, pourQuiValable: 'consommateur', labelsCites,
      }),
      accompagnement: messageDAccompagnement({ numero: NUMERO, jour: JOUR, entreprise: 'Entreprise de l’exemple', fichiers: f, essai }),
      generation: 0,
    }),
  });
}

/* Les refus : chaque clé que la chaîne peut rendre. */
const CLES_DE_REFUS = Object.keys(TEXTES_DE_L_ENVOI).filter((k) => /^(refus|documentAbsentEnvoi|fichiersAbsents|essaiAilleurs)/.test(k));

/**
 * LES ÉTATS, dans l'ordre où l'écran d'exemple les fait défiler. Chacun est
 * un état de la machine (`voletApres`), passé tel quel à `contenuDuVolet`.
 */
export const ETATS_DU_VOLET_EXEMPLE = Object.freeze([
  Object.freeze({ etape: 'preparation', jeton: 1, avancement: Object.freeze({ n: 2, total: 4, ecrits: 1258291, attendus: 4941600 }) }),
  pret({ fichiers: [DEVIS, DECENNALE] }),
  pret({ essai: true, fichiers: [DEVIS, DECENNALE] }),
  pret({ fichiers: [DEVIS, DECENNALE, SIGNE, SOUS_TRAITANT], labelsCites: 2 }),
  pret({ essai: true, fichiers: [DEVIS, DECENNALE, SIGNE, SOUS_TRAITANT], labelsCites: 2, poids: 23068672 }),
  pret({ fichiers: [DEVIS, SIGNE_SANS_EMPREINTE], labelsCites: 1, neuf: true }),
  /* LES SIX ÉTATS PRÊTS AVEC DES ALERTES (T29, T30, T31). */
  pret({ fichiers: [DEVIS], manquantes: [{ genre: 'decennale', libelle: null, raison: 'introuvable' }] }),
  pret({
    essai: true,
    fichiers: [DEVIS, DECENNALE],
    labelsCites: 2,
    manquantes: [
      { genre: 'signe', libelle: 'Label de l’exemple du volet', raison: 'introuvable' },
      { genre: 'sous_traitant', libelle: 'Martin Isolation, sous-traitant de l’exemple', raison: 'type' },
    ],
  }),
  pret({
    fichiers: [DEVIS, DECENNALE], labelsCites: 1, manquantes: [{ genre: 'sous_traitant', libelle: 'Martin Isolation, sous-traitant de l’exemple', raison: 'sans_fichier' }],
  }),
  pret({ fichiers: [DEVIS, DECENNALE_FINIE] }),
  pret({ essai: true, fichiers: [DEVIS, DECENNALE_FINIE, DECENNALE] }),
  pret({
    fichiers: [DEVIS, DECENNALE_FINIE], labelsCites: 1, manquantes: [{ genre: 'signe', libelle: 'Label de l’exemple du volet', raison: 'introuvable' }],
  }),
  ...CLES_DE_REFUS.map((cle) => Object.freeze({
    etape: 'refus', jeton: 1, refus: Object.freeze({ cle, valeur: cle === 'refusPieceDifferente' ? 'le justificatif du label « Label de l’exemple du volet »' : null }),
  })),
  Object.freeze({ etape: 'refus', jeton: 1, refus: Object.freeze({ cle: 'gesteEnCours', valeur: null }) }),
  Object.freeze({ etape: 'feuille', jeton: 1 }),
  ...['termine', 'ferme', 'erreur'].map((issue) => Object.freeze({ etape: 'fini', jeton: 1, fini: Object.freeze({ issue }) })),
]);
