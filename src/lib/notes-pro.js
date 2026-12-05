/**
 * LA NOTE D'UN ARTISAN, ET CE QU'UN AVIS PUBLIÉ OU RETIRÉ Y CHANGE —
 * des fonctions qui servent EN VRAI (le fil, Découvrir, le SOS, la fiche
 * d'un artisan, « Mon profil »), sorties de `src/data/demo.js` le 05/12/2026
 * (M2, étape 4, décision Q4 du propriétaire du 02/12) : le texte inventé de
 * la démonstration ne part plus dans la version publiée, et ce qui sert
 * aussi sur la vraie base ne pouvait pas partir avec lui. Ce fichier
 * n'importe rien ; `demo.js` les ré-exporte, pour que les contrôles qui les
 * font tourner (`verifier-notes`, `verifier-demo`) les trouvent où ils les
 * ont toujours trouvées.
 */

/**
 * Moyenne des avis sur 3 critères :
 * respect des délais, qualité du travail, rapport qualité-prix.
 */
/**
 * La note d'un artisan.
 *
 * DEUX SOURCES, ET L'ORDRE COMPTE
 *   - si les AVIS sont chargés, on les calcule. C'est ce qui fait que la
 *     note bouge tout de suite quand on en publie un ;
 *   - sinon, on prend la moyenne tenue par la base (`note_delais`,
 *     `note_qualite`, `note_tarif`, `avis_count`), mise à jour par un
 *     trigger à chaque avis ajouté, modifié ou supprimé.
 *
 * Pourquoi cette seconde source existe : les listes (Découvrir, SOS, le fil)
 * affichent une note pour chaque artisan. Les calculer à partir des avis
 * obligeait à télécharger TOUS les avis de TOUS les artisans à chaque
 * ouverture de l'application — dix mille lignes pour dix étoiles.
 */
export function avgReviews(pro) {
  const rs = (pro && pro.reviews) || [];
  const n = (pro && pro.avisCount) || 0;

  /* On recalcule depuis les avis CHARGÉS — c'est ce qui fait bouger la note
     tout de suite après qu'on a publié le sien —, mais seulement s'ils sont
     TOUS là (relecture du 26/10). La lecture cache à quelqu'un les avis
     d'une personne qu'il a bloquée : recalculée sur ce qui reste, la note
     de la fiche différait de celle des listes, et un avis qui existe ne
     comptait plus dans la note affichée. Il en manque : la note de la base. */
  if (rs.length > 0 && rs.length >= n) {
    const sum = (k) => rs.reduce((a, r) => a + r[k], 0) / rs.length;
    const delais = sum('delais'), qualite = sum('qualite'), tarif = sum('tarif');
    return { delais, qualite, tarif, global: (delais + qualite + tarif) / 3, count: rs.length };
  }

  if (n === 0) return { delais: 0, qualite: 0, tarif: 0, global: 0, count: 0 };

  const delais = Number(pro.noteDelais) || 0;
  const qualite = Number(pro.noteQualite) || 0;
  const tarif = Number(pro.noteTarif) || 0;
  return { delais, qualite, tarif, global: (delais + qualite + tarif) / 3, count: n };
}

/**
 * La fiche d'un artisan juste après qu'on a publié SON avis (lot S-b,
 * seconde relecture du 27/10). L'avis entre dans la liste, ET le nombre
 * d'avis et les trois moyennes de la base bougent avec lui — sans quoi :
 *   - un avis masqué (on a bloqué son auteur) plus le sien faisaient
 *     « tous les avis sont là » par compensation, et la note retombait sur
 *     les seuls avis visibles, avec un compte faux ;
 *   - deux avis masqués plus le sien laissaient la note de la base,
 *     PÉRIMÉE : elle ne bougeait pas après la publication.
 * Ici chaque moyenne vaut (ancienne × n + nouvelle) / (n + 1). Les listes
 * (Découvrir, SOS), qui lisent la note de la base, la voient aussi.
 */
export function avecAvisPublie(pro, avis) {
  const n = (pro && pro.avisCount) || 0;
  const moyenne = (ancienne, nouvelle) => ((Number(ancienne) || 0) * n + nouvelle) / (n + 1);
  return {
    ...pro,
    reviews: [avis, ...((pro && pro.reviews) || [])],
    avisCount: n + 1,
    noteDelais: moyenne(pro && pro.noteDelais, avis.delais),
    noteQualite: moyenne(pro && pro.noteQualite, avis.qualite),
    noteTarif: moyenne(pro && pro.noteTarif, avis.tarif),
  };
}

/**
 * LE GESTE INVERSE — « Retirer mon avis » (lot S-c, décision du 29/10).
 *
 * La base recalcule la note à la suppression (`trg_notes_pro`) ; l'écran
 * fait de même, tout de suite : chaque moyenne vaut (moyenne × n − retirée)
 * / (n − 1), et revient à 0 quand il ne reste aucun avis — « pas d'avis »
 * n'est pas « une mauvaise note », et c'est ce que la base écrit.
 * `verifier-demo` la fait tourner, avec `avecAvisPublie` : publier puis
 * retirer rend la fiche d'avant.
 */
export function avecAvisRetire(pro, avis) {
  const n = (pro && pro.avisCount) || 0;
  const reviews = ((pro && pro.reviews) || []).filter((r) => String(r.id) !== String(avis && avis.id));
  if (n <= 1) {
    return { ...pro, reviews, avisCount: 0, noteDelais: 0, noteQualite: 0, noteTarif: 0 };
  }
  const moyenne = (ancienne, retiree) => ((Number(ancienne) || 0) * n - retiree) / (n - 1);
  return {
    ...pro,
    reviews,
    avisCount: n - 1,
    noteDelais: moyenne(pro.noteDelais, avis.delais),
    noteQualite: moyenne(pro.noteQualite, avis.qualite),
    noteTarif: moyenne(pro.noteTarif, avis.tarif),
  };
}
