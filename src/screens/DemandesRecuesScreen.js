/**
 * « Pour moi » — qui veut me faire travailler.
 *
 * POURQUOI CET ÉCRAN EXISTE
 * -------------------------
 * Jusqu'au 01/10/2026, il n'existait pas. Un client remplissait une demande
 * de devis, de rappel ou une urgence ; la base enregistrait la ligne ; et
 * personne ne la relisait jamais. Trois tables écrites, aucune lue. Pendant
 * ce temps, l'application affichait au client « l'artisan est prévenu ».
 *
 * C'est le défaut le plus grave de tout l'audit, et ce n'est pas une
 * question d'apparence : c'est la promesse du produit.
 *
 * POURQUOI UNE SEULE LISTE POUR TROIS FORMULAIRES
 * -----------------------------------------------
 * Un artisan ne range pas sa journée par type de formulaire. Il ouvre son
 * téléphone entre deux chantiers et veut savoir QUI l'attend, dans l'ordre
 * où c'est arrivé. Le genre devient donc une couleur de bandeau — comme sur
 * la Place des pros —, pas un onglet de plus.
 *
 * L'ORDRE N'EST PAS LA DATE SEULE
 * -------------------------------
 * Une urgence encore en attente passe devant tout le reste : c'est la seule
 * demande qui se périme. Un devis d'hier reste utile demain ; une fuite
 * d'eau, non. Pour le reste, le plus récent d'abord.
 *
 * ET ACCEPTER N'EST PAS UN BOUTON ANODIN
 * --------------------------------------
 * C'est lui qui rend un avis « client vérifié » (déclencheur
 * `calcule_client_verifie` en base). C'est l'argument d'Opus contre un
 * groupe Facebook, et il se joue ici. L'écran le dit.
 */
import React, { useState } from 'react';
import {
  View, Text, FlatList, Pressable, Linking, StyleSheet, ScrollView,
} from 'react-native';
import {
  C, F, T, S, APPUI, interligne, surFond, CARTE, GOUTTIERE, TOUCHE,
} from '../theme';
import { Avatar, BtnMini, EmptyState } from '../components/ui';
import { PastilleBascule } from '../components/FiltresPlace';
import { Phone, Check, X, Clock, AlertTriangle } from '../components/icons';
import { nomMetier } from '../lib/metiers';
import { libelleBudget } from '../data/annonces';
import { METIERS_SOS } from '../data/urgences';
/* Lot 1 du devis : « Faire un devis » lit, au moment de l'appui, si un
   brouillon existe déjà pour cette demande. */
import * as api from '../lib/api';
import { REFUS_DEMANDES } from '../lib/erreurs';
import { peutFaireUnDevis, ligneDesDevisDeLaDemande, TEXTES_DE_LA_VALIDATION } from '../lib/devis';
import { issueDeFaireUnDevis } from '../lib/transitions-demandes';

/**
 * LE MÉTIER NE SE NOMME PAS PAREIL SELON L'ORIGINE, et c'est un piège réel :
 * `quote_requests.metier` porte une clé du CATALOGUE (`macon`), tandis que
 * `sos_requests.metier_key` porte une clé d'URGENCE (`plomberie`, pas
 * `plombier`). Passer les deux par `nomMetier()` affichait « plomberie »
 * brut à l'écran — exactement la faute que `captures-metiers.mjs` traque
 * depuis le 30/09 : une clé affichée ressemble à une faute de frappe, donc
 * personne ne la signale.
 */
export function nomDuMetier(demande) {
  if (!demande.metier) return null;
  if (demande.genre === 'sos') {
    const m = METIERS_SOS.find((x) => x.key === demande.metier);
    return m ? m.label : nomMetier(demande.metier);
  }
  return nomMetier(demande.metier);
}

/* Le bandeau dit d'un coup d'œil de quoi il s'agit. Les couleurs sont
   celles du thème, et le rouge brique est réservé à l'urgence — c'est déjà
   le code du SOS partout ailleurs dans l'application. */
const GENRES = {
  sos: {
    titre: 'URGENCE', fond: C.sos, Icone: AlertTriangle,
    aide: 'Une urgence se périme. Répondez, même pour refuser.',
  },
  devis: {
    titre: 'Demande de devis', fond: C.accent2, Icone: Clock,
    aide: null,
  },
  rappel: {
    titre: 'Demande de rappel', fond: C.accent, Icone: Phone,
    aide: null,
  },
};

/* Les mots de la base ne sont pas ceux de l'écran : 'accepte' pour un devis,
   'acceptee' pour une urgence. On lit les deux, on n'en écrit aucun. */
const EN_ATTENTE = ['en_attente', 'envoyee'];
const ACCEPTEE = ['accepte', 'acceptee'];
const REFUSEE = ['refuse', 'refusee'];

/* Ce que `mes_demandes_recues()` rend au plus — la même valeur qu'en base.
   Les deux doivent rester d'accord : `npm run verifier-demandes` le tient. */
export const PLAFOND = 200;

const estEnAttente = (d) => EN_ATTENTE.includes(d.statut);
const estAcceptee = (d) => ACCEPTEE.includes(d.statut);
const estRefusee = (d) => REFUSEE.includes(d.statut);

/**
 * LES TROIS ÉTATS D'UNE DEMANDE — 05/10/2026
 *
 * POURQUOI TROIS, ET PAS DEUX
 * ---------------------------
 * Relevé sur la vraie base ce jour-là : **6 demandes traitées sur 8**, après
 * trois semaines. Dans un an, c'est 95 % de la liste. Le tri de la veille
 * les descend en bas, mais il faut toujours les faire défiler pour arriver
 * au bout — et la page ne sert QU'À savoir qui attend.
 *
 * Le propriétaire : « si tout simplement une demande déjà faite ou répondue
 * partait dans une page "mes demandes à jour", ça éviterait d'avoir des
 * pages et des pages à parcourir pour trouver les nouvelles ».
 *
 * Mais deux états ne suffisent pas, et c'est le point de ce lot : une
 * demande ACCEPTÉE n'est pas réglée, c'est un chantier en cours — et c'est
 * là que vit le numéro de téléphone du client. La ranger avec les terminées
 * la ferait disparaître au moment précis où on en a besoin.
 *
 * `'termine'` existe dans les trois contraintes `check` depuis le premier
 * jour, et le bouton « Marquer terminé » aussi. Personne ne s'en servait,
 * faute de voir à quoi il sert : il sert à ça.
 *
 * ET UN REFUS EST RANGÉ AVEC LES TERMINÉES. Pour l'artisan, c'est la même
 * chose : il n'y a plus rien à faire. Lui donner sa propre pastille
 * ajouterait une quatrième colonne pour l'état le moins consulté de tous.
 */
export const VUES = [
  { cle: 'attente', label: 'À traiter' },
  { cle: 'cours', label: 'En cours' },
  { cle: 'finies', label: 'Terminées' },
];

export function etatDe(d) {
  if (estEnAttente(d)) return 'attente';
  if (estAcceptee(d)) return 'cours';
  return 'finies';
}

export function compterParEtat(demandes = []) {
  const compte = { attente: 0, cours: 0, finies: 0 };
  demandes.forEach((d) => { compte[etatDe(d)] += 1; });
  return compte;
}

/**
 * Le tri, isolé pour être contrôlable par `npm run verifier-demandes`.
 *
 * TROIS RANGS, ET LE DEUXIÈME A ÉTÉ AJOUTÉ LE 04/10/2026
 * ------------------------------------------------------
 * Il n'y en avait que deux : l'urgence en attente, puis la date. Un devis
 * refusé ce matin passait donc devant un devis en attente d'hier — et cet
 * écran ne sert QU'À SAVOIR QUI ATTEND. Il fallait lire chaque carte pour
 * trouver le travail, ce qui est exactement ce que le titre annonce déjà
 * en chiffres (« 2 demandes à traiter »).
 *
 * C'est aussi ce qui rend honnête la borne de 200 posée en base le même
 * jour : la base trie elle-même ce qui attend en premier, donc la limite
 * ne coupe jamais que du traité.
 */
export function trierDemandes(demandes = []) {
  const rang = (d) => {
    if (!estEnAttente(d)) return 2;
    return d.genre === 'sos' ? 0 : 1;
  };
  return [...demandes].sort((a, b) => {
    const r = rang(a) - rang(b);
    if (r !== 0) return r;
    return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
  });
}

export default function DemandesRecuesScreen({
  demandes = [], chargement = false, echec = false, onReessayer,
  onRepondre, onAppeler, onVoirProfil, onAjouterClient,
  /* « Faire un devis » (lot 1) : absent pour un particulier. */
  onFaireDevis = null,
  /* Les demandes qu'on ne peut plus ACCEPTER (lot S-b, OP020) : leur carte
     ne garde que « Refuser ». Un `Set` d'identifiants, tenu par OpusApp. */
  fermees = null,
  /* La demande qu'une notification désigne (section 37), et le moyen de
     dire qu'on l'a consommée. */
  demandeCible = null, onCibleConsommee,
}) {
  /* LE CHOIX DE VUE VIT ICI, et c'est la règle du lot 4 : un filtre posé
     dans `OpusApp` ferait redessiner toute l'application à chaque appui. */
  const [vueChoisie, setVueChoisie] = useState('attente');

  /* ET LES CROCHETS PASSENT AVANT LES SORTIES ANTICIPÉES. React exige
     qu'ils soient appelés dans le même ordre à chaque rendu : un `useState`
     écrit sous un `if (chargement) return …` ne serait appelé qu'une fois
     sur deux, et l'écran se casserait au moment où les données arrivent. */
  if (chargement) {
    return <EmptyState>Chargement de vos demandes…</EmptyState>;
  }
  /**
   * L'ÉCHEC NE DOIT PAS RESSEMBLER À UNE BOÎTE VIDE — trouvé le 04/10/2026.
   *
   * `demandesRecuesEtat` valait déjà 'echec' dans `OpusApp` ; il n'était
   * simplement pas passé ici. Un chargement raté affichait donc « Aucune
   * demande pour le moment », c'est-à-dire une bonne nouvelle. Le bandeau
   * rouge, lui, disparaît au bout de quelques secondes.
   *
   * Même famille que le ménage de compte des pièces jointes, qui répondait
   * « retires: 0 » sans erreur en laissant le fichier en place : un travail
   * qui n'a pas pu se faire ne doit jamais ressembler à un travail fait.
   */
  if (echec) {
    return (
      <EmptyState
        icone={AlertTriangle}
        titre="Lecture impossible"
        /* UN BOUTON, PAS UN MOT SOULIGNÉ DANS UN PARAGRAPHE. Le premier
           essai posait « Réessayer » dans le texte ; au navigateur, le
           clic ne partait pas, et sur un chantier viser un mot au pouce
           est de toute façon le défaut que le lot 5 a passé une journée à
           corriger. `EmptyState` sait déjà porter une action. */
        action={onReessayer ? { label: 'Réessayer', onPress: onReessayer } : null}
      >
        Vos demandes n'ont pas pu être chargées. Ce n'est pas qu'il n'y en a
        pas — c'est qu'on n'a pas réussi à les lire.
      </EmptyState>
    );
  }
  if (!demandes.length) {
    return (
      <EmptyState>
        Aucune demande pour le moment. C'est ici qu'arriveront les devis, les
        rappels et les urgences qu'on vous adresse — et vous serez prévenu
        par une notification.
      </EmptyState>
    );
  }

  const toutes = trierDemandes(demandes);
  const compte = compterParEtat(toutes);

  /* UNE NOTIFICATION OUVRE LA BONNE PASTILLE, et c'est un état DÉRIVÉ —
     pas un `setVue` posé dans un effet. Recopier une prop dans un état,
     c'est deux vérités pour une seule chose, et le linter du projet le
     refuse (`react-hooks/set-state-in-effect`).

     La demande ciblée décide donc de la vue AFFICHÉE, tant que personne
     n'a touché une pastille. « Melina a accepté votre demande » n'ouvre
     pas « À traiter » : elle ouvre « En cours », là où la demande est
     VRAIMENT — et c'est tout l'intérêt, puisque c'est là que vit le
     numéro de téléphone du client. */
  const ciblee = demandeCible
    ? toutes.find((d) => String(d.id) === String(demandeCible.id)
      && d.genre === demandeCible.origine) || null
    : null;
  const vue = ciblee ? etatDe(ciblee) : vueChoisie;
  const liste = toutes.filter((d) => etatDe(d) === vue);
  const vueCourante = VUES.find((v) => v.cle === vue) || VUES[0];

  /* Toucher une pastille REND la cible : sans ça, on serait ramené sur la
     vue de la notification à chaque appui, et l'écran paraîtrait bloqué. */
  const choisirVue = (k) => {
    setVueChoisie(k);
    if (onCibleConsommee) onCibleConsommee();
  };

  return (
    <FlatList
      style={s.pad}
      data={liste}
      keyExtractor={(d) => `${d.genre}-${d.id}`}
      /* Les réglages que CLAUDE.md impose à toute liste longue. Un artisan
         qui travaille depuis six mois en a des centaines. */
      initialNumToRender={4}
      maxToRenderPerBatch={6}
      windowSize={5}
      /* LA MARGE VA DANS LE CONTENEUR DU CONTENU, pas sur les cartes :
         c'est la règle du lot 7, et c'est elle qui fait que l'en-tête, les
         pastilles et les cartes tombent sur la même verticale sans qu'on
         ait à le régler trois fois. */
      contentContainerStyle={{ paddingHorizontal: GOUTTIERE, paddingBottom: S.xl }}
      /* LA BORNE SE DIT. La base en rend 200 au plus (section 24), les plus
         récentes et tout ce qui attend. Une liste tronquée en silence
         laisserait croire qu'il n'y a rien avant — c'est la règle du
         « 3 annonces sans lieu précisé ne sont pas affichées ». */
      ListFooterComponent={liste.length >= PLAFOND ? (
        <Text style={s.borne}>
          Les {PLAFOND} demandes les plus récentes. Tout ce qui attend une
          réponse est au-dessus.
        </Text>
      ) : null}
      ListHeaderComponentStyle={{ marginBottom: S.sm }}
      /* LA MÊME LIGNE DE PASTILLES QUE LA PLACE DES PROS ET LES DEMANDES.
         Les trois pages de Découvrir sont jumelles : elles doivent se
         ressembler, et on ne réinvente pas un troisième motif de filtre. */
      ListHeaderComponent={(
        <View>
          <View style={s.ligneCompte}>
            <Text style={s.compte}>
              {toutes.length} demande{toutes.length > 1 ? 's' : ''}
              {compte.attente > 0
                ? ` · ${compte.attente} à traiter`
                : ' · tout est traité'}
            </Text>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={s.pastilles}
          >
            {VUES.map((v) => (
              <PastilleBascule
                key={v.cle}
                /* LE NOMBRE EST DANS LA PASTILLE, et c'est ce qui rend la
                   ligne utile sans rien ouvrir : on voit d'un coup s'il y
                   a quelque chose à aller voir ailleurs. */
                label={`${v.label} (${compte[v.cle]})`}
                on={vue === v.cle}
                onPress={() => choisirVue(v.cle)}
              />
            ))}
          </ScrollView>
        </View>
      )}
      /* UNE VUE VIDE DIT LAQUELLE, ET OÙ EST LE RESTE. « Aucune demande »
         tout court ferait croire que la page est cassée alors qu'on vient
         justement de ranger les autres ailleurs. */
      ListEmptyComponent={(
        <EmptyState>
          {vue === 'attente'
            ? 'Rien n’attend de réponse. Tout ce que vous avez accepté est dans « En cours ».'
            : `Aucune demande dans « ${vueCourante.label} ».`}
        </EmptyState>
      )}
      renderItem={({ item }) => (
        <Demande
          d={item}
          /* LA demande dont on vient de toucher la notification. Le neuf —
             ou l'important — se marque au BORD : règle du 04/10. */
          visee={!!ciblee && String(item.id) === String(ciblee.id)
            && item.genre === ciblee.genre}
          onRepondre={onRepondre}
          onAppeler={onAppeler}
          onVoirProfil={onVoirProfil}
          onAjouterClient={onAjouterClient}
          onFaireDevis={onFaireDevis}
          fermee={!!fermees && fermees.has(item.id)}
        />
      )}
    />
  );
}

function Demande({
  d, onRepondre, onAppeler, onVoirProfil, onAjouterClient, onFaireDevis = null, visee = false,
  fermee = false,
}) {
  /* « FAIRE UN DEVIS » NE RECRÉE PAS UN BROUILLON QUI EXISTE (la critique
     « écran », I10). L'appui lit `devisDeLaDemande()` À CE MOMENT-LÀ —
     aucune requête de plus au démarrage. S'il y en a un, la carte le dit
     SUR PLACE (pas de fenêtre) : « Reprendre » ou « Nouveau devis ».
     Plusieurs devis pour une même demande restent permis ; on ne les crée
     plus sans le savoir. `null` : rien demandé ; `{ etat }` sinon. */
  const [brouillons, setBrouillons] = useState(null);
  /* UN NOUVEAU DEVIS — attendu, lui aussi : la fiche du client se crée
     d'abord, et le bouton reste sur « Vérification… ». Un geste déjà en
     cours ailleurs (une autre carte) le DIT, au lieu de ne rien faire
     (relecture du 29/10/2026). */
  const nouveauDevis = async () => {
    setBrouillons({ etat: 'lecture' });
    const r = await onFaireDevis(d);
    setBrouillons(r === 'occupe' ? { etat: 'occupe' } : null);
  };
  /* ET UN NOUVEAU DEVIS EST-IL ENCORE POSSIBLE ? (lot S-b) Sous un blocage
     — posé par le client, que l'artisan ne voit pas —, la base refuse tout
     NOUVEAU devis rattaché à la demande (OP020). On le demande à la base
     AVANT d'ouvrir la saisie : sinon l'artisan tape sa première ligne, et
     c'est elle qui reçoit le refus. Un brouillon déjà commencé, lui, se
     reprend toujours. */
  /* `Promise.allSettled`, et pas `all` (relecture du 26/10) : avec `all`,
     un échec de la seule PERMISSION (réseau coupé sur elle) faisait dire
     « je n'ai pas pu vérifier s'il existe un brouillon » — faux, la liste
     avait été lue — et retirait « Reprendre ». La décision vit dans
     `issueDeFaireUnDevis()` (`transitions-demandes.js`, qui n'importe
     rien), que `verifier-demandes` fait tourner sur chaque cas. */
  const faireUnDevis = async () => {
    if (brouillons && brouillons.etat === 'lecture') return;
    setBrouillons({ etat: 'lecture' });
    const [rListe, rPermis] = await Promise.allSettled([
      api.devisDeLaDemande(d.genre, d.id),
      api.nouveauDevisPermis(d.genre, d.id),
    ]);
    const issue = issueDeFaireUnDevis(rListe, rPermis);
    /* Le geste peut CRÉER la fiche du client avant d'ouvrir le devis
       (29/10/2026) : on l'attend, et le bouton reste sur « Vérification… »
       pendant ce temps — sinon on touche, rien ne bouge pendant une seconde,
       et l'on retouche. */
    if (issue.etat === 'ouvrir') { await nouveauDevis(); return; }
    setBrouillons(issue);
  };
  /* CE QUE LA RANGÉE DIT DES DEVIS DÉJÀ FAITS (2c-3b-4a, DR-4) : les
     brouillons d'un côté (« Reprendre » le plus récent DES BROUILLONS), les
     devis validés de l'autre (« Ouvrir » le plus récent, sa fiche) — jamais
     « brouillon » pour un devis validé. Calculé à chaque rendu, depuis la
     liste lue (`ligneDesDevisDeLaDemande`, `devis.js`, que `verifier-devis`
     fait tourner). */
  const rangee = brouillons && brouillons.etat === 'trouve' ? ligneDesDevisDeLaDemande(brouillons.liste) : null;
  /* Les deux appuis passent le DEVIS LU (son statut) à la porte unique. */
  const ouvrirLeDevis = (devis) => { setBrouillons(null); onFaireDevis(d, { devis }); };
  /* Le verrou contre le double appui : accepter deux fois une urgence
     enverrait deux fois l'artisan. Même famille de défaut que le bouton
     « Choisir » du SOS. */
  const [envoi, setEnvoi] = useState(null);
  const genre = GENRES[d.genre] || GENRES.devis;
  const { Icone } = genre;

  const repondre = async (statut) => {
    if (envoi) return;
    setEnvoi(statut);
    try { await onRepondre(d, statut); } finally { setEnvoi(null); }
  };

  return (
    <View style={[s.carte, visee && s.carteVisee]}>
      {/* Rouge brique pour une urgence, bleu pour un devis, ORANGE pour un
          rappel : trois fonds, donc une encre calculée. En blanc fixe, le
          bandeau « Demande de rappel » tombait à 3,51 : 1. */}
      <View style={[s.bandeau, { backgroundColor: genre.fond }]}>
        <Icone size={13} color={surFond(genre.fond)} />
        <Text style={[s.bandeauTexte, { color: surFond(genre.fond) }]}>{genre.titre}</Text>
        <Text style={[s.quand, { color: surFond(genre.fond) }]}>{d.quand}</Text>
      </View>

      <View style={s.corps}>
        <Pressable
          style={({ pressed }) => [s.client, pressed && APPUI.discret]}
          onPress={() => onVoirProfil && onVoirProfil(d.clientId)}
          accessibilityRole="button"
          accessibilityLabel={`Voir le profil de ${d.nom}`}
        >
          <Avatar seed={d.clientId} uri={d.avatarUrl} size={34} nom={d.nom} />
          {/* LE MÉTIER N'EST PAS CELUI DU CLIENT. Écrit sous son nom, il se
              lisait « Julie M., plombier-chauffagiste » — or Julie n'est pas
              plombière, elle en CHERCHE un. Il est descendu avec les autres
              informations de la demande. */}
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={s.nom} numberOfLines={1}>{d.nom}</Text>
          </View>
        </Pressable>

        {!!d.titre && <Text style={s.titre}>{d.titre}</Text>}
        {!!d.details && <Text style={s.details}>{d.details}</Text>}

        <View style={s.infos}>
          {!!nomDuMetier(d) && <Info>{nomDuMetier(d)}</Info>}
          {!!d.ville && <Info>{d.ville}</Info>}
          {!!d.budget && <Info>Budget {libelleBudget(d.budget)}</Info>}
          {!!d.creneau && <Info>{libelleCreneau(d.creneau)}</Info>}
          {/* « TTC » : la fourchette a été calculée sur des tarifs déclarés
              toutes taxes comprises (section 47, lot T) — la même unité que
              celle que le particulier a vue avant de vous choisir. */}
          {d.prixMin != null && d.prixMax != null && (
            <Info>Estimation {d.prixMin}–{d.prixMax} € TTC</Info>
          )}
        </View>

        {/* Le numéro n'est PAS celui du compte du client : c'est celui qu'il
            a écrit dans sa demande, pour vous. Il peut donc manquer. */}
        {estEnAttente(d) ? (
          <View style={s.boutons}>
            {/* FERMÉE (OP020) : on ne peut plus l'accepter, on peut encore la
                refuser. Le bouton disparaît au lieu d'échouer une seconde
                fois — la phrase de la base a déjà dit pourquoi. */}
            {!fermee && (
              <BtnMini
                label={envoi === 'accepte' ? 'Envoi…' : 'Accepter'}
                disabled={!!envoi}
                onPress={() => repondre('accepte')}
              >
                <Check size={12} color={C.surAccent} />
                <Text style={s.btnTexte}>
                  {envoi === 'accepte' ? 'Envoi…' : 'Accepter'}
                </Text>
              </BtnMini>
            )}
            <BtnMini
              outline
              label={envoi === 'refuse' ? 'Envoi…' : 'Refuser'}
              disabled={!!envoi}
              onPress={() => repondre('refuse')}
            >
              <X size={12} color={C.ink} />
              <Text style={[s.btnTexte, { color: C.ink }]}>
                {envoi === 'refuse' ? 'Envoi…' : 'Refuser'}
              </Text>
            </BtnMini>
          </View>
        ) : (
          <View style={s.boutons}>
            {estAcceptee(d) && !!d.telephone && (
              <BtnMini
                accessibilityLabel={`Appeler ${d.nom} au ${d.telephone}`}
                onPress={() => onAppeler && onAppeler(d.telephone)}
              >
                <Phone size={12} color={C.surAccent} />
                <Text style={s.btnTexte}>{d.telephone}</Text>
              </BtnMini>
            )}
            {estAcceptee(d) && (
              <BtnMini
                outline
                label={envoi === 'termine' ? 'Envoi…' : 'Marquer terminé'}
                disabled={!!envoi}
                onPress={() => repondre('termine')}
              />
            )}
            {/* AJOUTER CE CLIENT AU CARNET (section 41).
                Il n'apparaît QU'À PARTIR du moment où la demande est
                acceptée : avant, on ne sait pas si ce sera un client, et un
                carnet rempli de gens à qui on n'a jamais répondu ne sert à
                personne.

                Le formulaire arrive PRÉ-REMPLI avec ce que le client a
                lui-même écrit dans sa demande — le nom, le numéro, la
                commune. C'est ce qui remplace le lien vers un compte Opus
                que la section 41 a refusé d'écrire : un geste utile
                aujourd'hui plutôt qu'une colonne que personne ne lirait.

                Et le téléphone est celui de la DEMANDE, jamais
                `users.telephone`, fermé à tout le monde le 29/09 : le
                remettre à l'écran par cette porte annulerait ce travail
                sans bruit. */}
            {(estAcceptee(d) || d.statut === 'termine') && !!onAjouterClient && (
              <BtnMini
                outline
                label="Ajouter à mes clients"
                accessibilityLabel={`Ajouter ${d.nom} à mon carnet de clients`}
                onPress={() => onAjouterClient(d)}
              />
            )}
            {/* FAIRE UN DEVIS, à côté d'« Ajouter à mes clients » : deux
                cibles voisines, jamais imbriquées. Une demande de devis ou
                une urgence ACCEPTÉE (ou terminée) — jamais un rappel, qui
                n'a pas de lien d'origine : après un rappel, on passe par
                « Ajouter à mes clients », puis « Faire un devis » sur la
                fiche. Un `BtnMini` comme ses voisins, pour que la rangée
                reste d'une hauteur (36 de boîte, 40 de visée). */}
            {peutFaireUnDevis(d) && !!onFaireDevis && (
              <BtnMini
                outline
                label={brouillons && brouillons.etat === 'lecture' ? 'Vérification…' : 'Faire un devis'}
                accessibilityLabel={`Faire un devis pour la demande de ${d.nom}`}
                disabled={!!brouillons && brouillons.etat === 'lecture'}
                onPress={faireUnDevis}
              />
            )}
            {estRefusee(d) && <Text style={s.etat}>Refusée</Text>}
            {d.statut === 'termine' && <Text style={s.etat}>Terminée</Text>}
          </View>
        )}

        {!!rangee && (
          <View style={s.brouillon}>
            {!!rangee.brouillons && <Text style={s.brouillonTexte}>{rangee.brouillons.texte}</Text>}
            {!!rangee.valides && <Text style={s.brouillonTexte}>{rangee.valides.texte}</Text>}
            <View style={s.boutons}>
              {/* 44 points PAR LA BOÎTE (`s.cible`) : cette rangée est à elle,
                  aucune voisine dont il faudrait garder la hauteur — la seule
                  exception nommée du lot est « Faire un devis », à côté
                  d'« Ajouter à mes clients ». Mesuré par `mesure-devis` le
                  22/10/2026 : 36 de haut avant. */}
              {!!rangee.brouillons && (
                <BtnMini
                  label="Reprendre"
                  accessibilityLabel="Reprendre le brouillon le plus récent pour cette demande"
                  style={s.cible}
                  onPress={() => ouvrirLeDevis(rangee.brouillons.devis)}
                />
              )}
              {!!rangee.valides && (
                <BtnMini
                  outline={!!rangee.brouillons}
                  label={TEXTES_DE_LA_VALIDATION.ouvrirLeValide}
                  accessibilityLabel={TEXTES_DE_LA_VALIDATION.ouvrirLeValideLibelle}
                  style={s.cible}
                  onPress={() => ouvrirLeDevis(rangee.valides.devis)}
                />
              )}
              {brouillons.nouveauPermis !== false && (
                <BtnMini
                  outline
                  label="Nouveau devis"
                  style={s.cible}
                  onPress={nouveauDevis}
                />
              )}
            </View>
            {brouillons.nouveauPermis === false && (
              <Text style={s.brouillonTexte}>{REFUS_DEMANDES[d.genre === 'sos' ? 'OP020_devis_urgence' : 'OP020_devis_demande']}</Text>
            )}
          </View>
        )}
        {!!brouillons && brouillons.etat === 'occupe' && (
          <View style={s.brouillon}>
            <Text style={s.brouillonTexte}>
              Un devis est déjà en train de s’ouvrir : attendez qu’il s’affiche, puis recommencez si besoin.
            </Text>
          </View>
        )}
        {!!brouillons && brouillons.etat === 'ferme' && (
          <View style={s.brouillon}>
            <Text style={s.brouillonTexte}>
              {REFUS_DEMANDES[d.genre === 'sos' ? 'OP020_devis_urgence' : 'OP020_devis_demande']}
            </Text>
          </View>
        )}
        {!!brouillons && brouillons.etat === 'echec' && (
          <View style={s.brouillon}>
            <Text style={s.brouillonTexte}>
              Je n’ai pas pu vérifier s’il existe déjà un brouillon pour cette demande.
            </Text>
            <View style={s.boutons}>
              <BtnMini label="Réessayer" style={s.cible} onPress={faireUnDevis} />
              <BtnMini
                outline
                label="Nouveau devis quand même"
                style={s.cible}
                onPress={nouveauDevis}
              />
            </View>
          </View>
        )}

        {/* Une carte FERMÉE (on ne peut plus l'accepter, OP020) n'a plus de
            bouton « Accepter » : l'aide qui l'explique part avec lui. Celle
            d'une urgence (« Répondez, même pour refuser ») reste vraie. */}
        {estEnAttente(d) && (genre.aide || !fermee) && (
          <Text style={s.aide}>
            {genre.aide
              || 'Accepter permet à ce client de laisser un avis « client vérifié » '
                + 'sur votre fiche. Sans demande acceptée, son avis s’affichera sans '
                + 'cette mention.'}
          </Text>
        )}
      </View>
    </View>
  );
}

function Info({ children }) {
  return <Text style={s.info}>{children}</Text>;
}

function libelleCreneau(c) {
  if (c === 'immediat') return 'Tout de suite';
  if (c === 'journee') return 'Dans la journée';
  if (c === 'demain') return 'Demain';
  return c;
}

/** Ouvrir le téléphone. Si l'appareil ne sait pas, on ne casse rien. */
export function appeler(numero) {
  const propre = String(numero || '').replace(/[^+\d]/g, '');
  if (!propre) return;
  Linking.openURL(`tel:${propre}`).catch(() => {});
}

const s = StyleSheet.create({
  pad: { flex: 1, backgroundColor: C.bg },

  /* Une carte PORTE l'information : angle vif, comme partout ailleurs. */
  carte: { ...CARTE, marginBottom: S.md },
  /* LA demande désignée par une notification. Un trait au bord, pas un
     fond : le fond du bandeau porte déjà le genre de la demande (bleu,
     orange, rouge brique), et un second fond ne voudrait plus rien dire.
     Même règle que le « Nouveau » des demandes de travaux, le 04/10. */
  carteVisee: { borderLeftWidth: 3, borderLeftColor: C.accent },
  bandeau: {
    flexDirection: 'row', alignItems: 'center', gap: S.sm - 2,
    paddingVertical: S.sm - 2, paddingHorizontal: S.md,
  },
  bandeauTexte: {
    fontFamily: F.oswald6, fontSize: T.petit, letterSpacing: 0.5,
  },
  quand: { marginLeft: 'auto', fontFamily: F.inter, fontSize: T.micro, opacity: 0.85 },

  corps: { padding: S.md, gap: S.sm },
  client: { flexDirection: 'row', alignItems: 'center', gap: S.sm, minHeight: 40 },
  nom: { fontFamily: F.oswald6, fontSize: T.sousTitre, color: C.ink },

  titre: {
    fontFamily: F.inter6, fontSize: T.corps, color: C.ink,
    lineHeight: interligne(T.corps),
  },
  details: {
    fontFamily: F.inter, fontSize: T.courant, color: C.muted,
    lineHeight: interligne(T.courant),
  },

  infos: { flexDirection: 'row', flexWrap: 'wrap', gap: S.sm },
  info: { fontFamily: F.inter5, fontSize: T.petit, color: C.accent2 },

  boutons: { flexDirection: 'row', flexWrap: 'wrap', gap: S.sm, marginTop: S.xs },
  /* Le brouillon déjà ouvert : dit SUR PLACE, au bord, comme la demande
     visée. */
  brouillon: { marginTop: S.sm, paddingLeft: S.sm, borderLeftWidth: 3, borderLeftColor: C.accent2, gap: S.xs },
  brouillonTexte: { fontFamily: F.inter, fontSize: T.petit, color: C.ink },
  cible: { minHeight: TOUCHE },
  btnTexte: { fontFamily: F.oswald6, fontSize: T.petit, color: C.surAccent, letterSpacing: 0.3 },
  etat: { fontFamily: F.inter5, fontSize: T.petit, color: C.muted },
  /* Repris à l'identique de `DemandesScreen` : les deux pages sont
     jumelles, elles ne doivent pas se décaler d'un pixel. */
  ligneCompte: { marginBottom: S.sm },
  compte: {
    fontFamily: F.oswald6, fontSize: T.petit, color: C.muted, letterSpacing: 0.6,
  },
  pastilles: { flexDirection: 'row', gap: S.sm, paddingRight: S.lg, paddingBottom: S.sm },

  borne: {
    fontFamily: F.inter, fontSize: T.micro, color: C.muted,
    textAlign: 'center', paddingTop: S.md,
    lineHeight: interligne(T.micro),
  },

  aide: {
    fontFamily: F.inter, fontSize: T.micro, color: C.muted,
    lineHeight: interligne(T.micro), paddingTop: S.xs,
  },
});
