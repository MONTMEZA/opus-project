/**
 * LES RECETTES DES TEXTES REPRODUITS — comment chaque texte officiel que le
 * devis imprime (`REPRODUITS`, dans `src/data/mentions-devis.js`) se refait
 * depuis sa source (`mentions-sources.json`) : la normalisation D7
 * (`commeImprime`) et les PAIRES (étape 2c-2, cahier §5.1, DR22).
 *
 * POURQUOI ICI, ET PLUS DANS `src/` (étape 0 bis de M2, 05/12/2026) : ces
 * deux exports ne servent qu'aux CONTRÔLES (`verifier-mentions` les rejoue
 * pour refaire chaque texte ; `verifier-legal` les compte dans l'empreinte de
 * ce que le juriste relit). Rangés dans `mentions-devis.js`, que la page
 * importe, ils partaient dans le paquet du téléphone — des notes de
 * développeur jamais imprimées (3 936 octets de source, MESURÉ en M0). Ils
 * sont DÉPLACÉS tels quels, au caractère près : les textes imprimés ne
 * bougent pas, `verifier-mentions` refait les mêmes textes depuis les mêmes
 * paires, et l'empreinte des mentions (`verifier-legal`) est la MÊME qu'avant
 * — elle lit `commeImprime` par son texte source, qui n'a pas changé.
 *
 * Ce fichier N'IMPORTE RIEN, et aucun fichier de `src/` ne l'importe
 * (`verifier-imports` refuse qu'un fichier de `src/` charge un fichier hors
 * de `src/`, `assets/`, `package.json` et `app.json`).
 *
 * Aucune séquence d'échappement : l'espace insécable par `String.fromCharCode`.
 * Tout est gelé.
 */

const NBSP = String.fromCharCode(0xa0);

/**
 * LA NORMALISATION D7, écrite UNE fois : l'apostrophe droite devient « ’ » ;
 * les guillemets droits, deux par deux sur une même ligne, deviennent « et »
 * EN GARDANT les espaces de la source ; « “ » et « ” » deviennent « et ». Rien
 * d'autre : ni une espace, ni une lettre (« A l’attention » reste sans accent,
 * comme le texte). Une ligne au nombre IMPAIR de guillemets droits lève : on
 * ne devine pas lequel ouvre.
 */
export function commeImprime(source) {
  return String(source).split('\n').map((ligne) => {
    const n = (ligne.match(/"/g) || []).length;
    if (n % 2 !== 0) throw new Error(`commeImprime : des guillemets droits sans leur pair dans « ${ligne} »`);
    let k = 0;
    return ligne
      .replace(/"/g, () => {
        k += 1;
        return k % 2 === 1 ? '«' : '»';
      })
      .replace(/'/g, '’')
      .replace(/“/g, '«')
      .replace(/”/g, '»');
  }).join('\n');
}

/**
 * LES PAIRES : comment chaque texte reproduit se refait depuis sa source
 * (`scripts/donnees/mentions-sources.json`). On prend les paragraphes
 * `lignes` (début compris, fin exclue), on les passe par `commeImprime`, PUIS
 * on applique les paires dans l'ordre : `de` doit paraître UNE fois et
 * devient `vers` ; `vers: null` retire le paragraphe qui vaut `de`.
 *
 * Trois genres, et seulement trois (DR22) :
 *   - `donnee` : une coordonnée de l'entreprise, que l'instruction ordonne
 *     d'insérer ;
 *   - `passage_officiel` : un passage du MÊME texte que l'instruction ordonne
 *     d'insérer ;
 *   - `retrait` : ce que l'instruction ne fait insérer que dans un cas qui
 *     n'est pas celui d'un devis de travaux (le (3), le (4), le (5)), ou les
 *     guillemets qui ENTOURENT un modèle du BOFiP.
 * Toute autre substitution ferait du texte une rédaction d'Opus, rangée dans
 * `OPUS`.
 */
export const PAIRES = Object.freeze({
  avisType: Object.freeze({
    source: 'conso_annexe_R221_3',
    lignes: Object.freeze([0, 10]),
    paires: Object.freeze([
      Object.freeze({
        de: 'jour (1).', vers: 'jour de la conclusion du contrat.', genre: 'passage_officiel',
        origine: 'l’instruction (1), passage a) — un contrat de service — sans ses guillemets ; PROVISOIRE jusqu’à la question n° 2 du juriste (D5)',
      }),
      Object.freeze({
        de: 'notifier (2) votre', vers: 'notifier ({nom}, {adresse}, {codePostal} {commune}, tél. {telephone}, {email}) votre',
        genre: 'donnee', origine: 'l’instruction (2) : le nom, l’adresse géographique, le numéro de téléphone et l’adresse électronique',
      }),
      Object.freeze({
        de: 'obligatoire (3).', vers: 'obligatoire.', genre: 'retrait',
        origine: 'l’instruction (3) ne vaut que pour une rétractation en ligne, qu’Opus ne propose pas',
      }),
      Object.freeze({
        de: 'pour vous (4).', vers: 'pour vous.', genre: 'retrait', origine: 'l’instruction (4) ne vaut que pour une vente',
      }),
      Object.freeze({
        de: '(5)', vers: null, genre: 'retrait',
        origine: 'l’instruction (5) ne vaut que si le consommateur a reçu des biens (au juriste, avec la question n° 2)',
      }),
      Object.freeze({
        de: '(6)',
        vers: 'Si vous avez demandé de commencer la prestation de services pendant le délai de rétractation, vous devrez nous '
          + 'payer un montant proportionnel à ce qui vous a été fourni jusqu’au moment où vous nous avez informé de votre '
          + 'rétractation du présent contrat, par rapport à l’ensemble des prestations prévues par le contrat.',
        genre: 'passage_officiel',
        origine: 'l’instruction (6), sans ses guillemets, la mention inutile supprimée comme elle le demande '
          + '(« ou la fourniture d’eau/de gaz/d’électricité/de chauffage urbain [supprimer les mentions inutiles] »)',
      }),
    ]),
  }),
  formulaire: Object.freeze({
    source: 'conso_annexe_R221_1',
    lignes: Object.freeze([0, 10]),
    paires: Object.freeze([
      Object.freeze({
        de: '[le professionnel insère ici son nom, son adresse géographique et son adresse électronique]',
        vers: '{nom}, {adresse}, {codePostal} {commune}, {email}', genre: 'donnee',
        origine: 'le crochet lui-même : le nom, l’adresse géographique et l’adresse électronique',
      }),
    ]),
  }),
  piecesRemplacees: Object.freeze({
    source: 'arrete_2017_annexe2',
    lignes: Object.freeze([0, 3]),
    paires: Object.freeze([]),
  }),
  certification10: Object.freeze({
    source: 'bofip_lettre_000280',
    lignes: Object.freeze([5, 6]),
    paires: Object.freeze([
      Object.freeze({ de: `«${NBSP}`, vers: '', genre: 'retrait', origine: 'les guillemets qui entourent le modèle dans le BOFiP' }),
      Object.freeze({ de: `${NBSP}»`, vers: '', genre: 'retrait', origine: 'les guillemets qui entourent le modèle dans le BOFiP' }),
    ]),
  }),
  certification55: Object.freeze({
    source: 'bofip_lettre_000280',
    lignes: Object.freeze([8, 9]),
    paires: Object.freeze([
      Object.freeze({ de: `«${NBSP}`, vers: '', genre: 'retrait', origine: 'les guillemets qui entourent le modèle dans le BOFiP' }),
      Object.freeze({ de: `${NBSP}»`, vers: '', genre: 'retrait', origine: 'les guillemets qui entourent le modèle dans le BOFiP' }),
    ]),
  }),
});
