# Reprise de 2c-3b-4b — le résumé de la session (au 16/12/2026, avant la perte)

Recopié du résumé que la session gardait, tel quel (en anglais). Les chemins `scratchpad/...` qu'il cite n'existent plus.

Summary:
1. Primary Request and Intent:
   - **The project.** Opus is built with React Native 0.86.3, Expo SDK 57.0.34 and Supabase (project `lqzqdoiiqgqapqldrewg`).
     - Repository: MONTMEZA/opus-project, branch `claude/vibrant-heisenberg-gfibrv`.
     - The owner is a beginner. Speak simple French and explain why (« Parle en français stp »).
   - **How we work.** Ultracode is on, so substantive work goes through workflows.
   - **« Accélérer ».**
     - One adversarial review per step.
     - Only a grave defect (data loss, something displayed wrong, security) relaunches a round.
     - Graves and moyens are corrected. Minors go to `docs/A-FAIRE.md`.
   - **The current intent.** Build 2c-3b-4b, the last delivery of « Valider et numéroter ».
     - 2c-3b-4a is done and pushed (0a46ed1, 2ef3e90, f70d338). CI is green.
     - The user wrote « Je ne peut pas tester pour le moment on peut passez à l'étape suivante ? ».
     - So the work is: build 4b, then one review, then corrections, then an épreuve, then commit and push.
     - After that: the owner pastes the SQL editor piece, then the essai on the real base, then the iPhone essai (4a and 4b together), then the documentation.

2. Key Technical Concepts:
   - **The weight alarm.**
     - `PLAFOND_HBC_IOS = 8227733` in `scripts/lire-exports.mjs`. It was raised on 14/12, commit f12529c.
     - The rule: below 15 000 bytes of margin, warn the owner before continuing, after first looking for what to lighten.
     - The `.hbc` size is NOT additive.
     - Compare sizes only under equal conditions: a real `node_modules` (never a symlink), `--clear`, and the same path.
   - **New finding: Hermes writes TMPDIR into the `.hbc`.**
     - The size changes by a few bytes with the TMPDIR path.
     - `lire-exports` goes red by mistake if TMPDIR contains the repository path.
     - So always use a TMPDIR under `/dev/shm`.
     - This goes in `docs/A-FAIRE.md`.
   - **Weight measurements (investigation of 16/12).**

     | build | iOS `.hbc` (bytes) | JS (bytes) |
     |---|---|---|
     | HEAD 452c55d | 8 166 526 | 5 385 044 |
     | HEAD + the 4b tree | 8 236 017 | 5 421 786 |

     - The 4b tree is 8 284 bytes OVER the alarm.
     - Growth by file:

       | file | added |
       |---|---|
       | validation-devis.js | +9 002 |
       | devis.js | +6 983 |
       | FicheDevisValide | +4 658 |
       | api.js | +3 932 |

     - Hermes stores duplicate string literals only once, so removing duplicates gains nothing.
   - **Lightenings measured.**
     - **pC, icons imported by subpath:** −187 370 `.hbc` and −269 196 JS. Nothing changes for the user. 60 of 60 controls pass. After pC alone, the margin is about 179 082. 17 icon fonts leave the app (−2.7 MB of assets).
     - **pD, the 12 unused standard fonts of pdf-lib** replaced through `metro.config.js`: −94 916. Medium risk. NOT applied.
     - **pG, culori, html-entities and node-html-better-parser replaced by shims:** −217 319 more. High risk. NOT applied.
     - **pE, demo twins under `__DEV__`:** about −5 KB. Two controls go red. NOT applied.
     - **pK, dead exports:** with pC it makes the `.hbc` HEAVIER by 5 974. NOT applied.
     - **pJ:** NOT applied.
     - **pF, the demo without `.env` taken out:** −104 111. This is a product decision. NOT applied.
   - **The 60 % criterion at 320×568.**
     - With step D, the document sheet gets only 50 % (181 of 360 pt). At 393×852 it gets 72 %.
     - Cause: the validation zone takes 61 pt with the button and 49 pt with the sentence.
     - **Piste B was chosen:**
       - one row of 45 pt under the document (rule 1 pt + button 44 pt, no `BtnMain block` top margin, no bottom margin);
       - the sentence on two lines at most;
       - « Détails de la fabrication » (only in Opus Dev) moves to the last line of the « Ce que montre cet aperçu » dépliant.
     - Measured by style alone: 63.9 % with the button, 65.0 % with the sentence. On the iPhone (deduced): about 62 %.
     - Piste A (the button in the top bar) and piste C (a shorter sentence) were rejected.
   - **What 4b delivers** (cahier `scratchpad/lot2c/2c-3b/cahier-v2.md` §6.1–6.4 and §6.7, plan `livraison-4b/plan-v2.md` steps A→F):
     - the « Valider et numéroter » button, with `peutValider` (9 rules, rule 8 = option A1, marker refusal);
     - a confirmation sheet (`FeuilleBas`);
     - the chain: `attendreLaFile` → `valider_devis` → build the PDF → upload to `devis/<pro_id>/<devis_id>.pdf` → `ranger_le_document`;
     - « Rouvrir le document » and « Ranger le document » in the fiche;
     - the texts in `legal.js` and its `VERSION`.
   - **Plan critique points**, all held by step D according to the D review:
     - G1: the lock `validationRef` is read at the head of `sortir`, `fermerCarte` and `changerPresentationApercu`;
     - M1: `peutValider` is called only in `ApercuDevis`;
     - M2, M7, CODE-3, PAGE-7;
     - decisions 3 and 4.
   - **Disk.** `/` is at 96 % with 1.8 GB free. `/dev/shm` has 16 GB free. Heavy work goes in `/dev/shm`.

3. Files and Code Sections:
   - **Uncommitted 4b working tree** (27 entries in git status; HEAD 452c55d, the semver lockfile commit, pushed, CI green).
     - `scripts/`: generer-cas-validation.mjs, mesure-apercu.mjs, mesure-devis.mjs, verifier-apercu.mjs, verifier-devis.mjs, verifier-legal.mjs, verifier-stockage.mjs.
     - `src/OpusApp.js`.
     - `src/components/`: AfficheurPdf.web.js, ApercuDevis.js, CarteApercu.js.
     - `src/data/`: devis-demo.js, legal.js.
     - `src/lib/`: api.js, composition-apercu.js, devis-pdf.js, devis-pdf.web.js, devis.js, etapes-apercu.js, fabrication-apercu.js, storage.js.
     - `src/screens/`: DevisScreen.js, FicheDevisValide.js, SaisieDevisScreen.js.
     - `supabase/`: cas-validation.json, essais-attendus/parite-cas-validation.txt.
     - New, untracked: `src/lib/validation-devis.js`.
     - `supabase/schema.sql` must NOT change.
   - **`livraison-4b/notes-D.md`** (the review of step D, written after the restart).
     - D.1 to D.6 are done.
     - Gaps:
       - the fiche uses `onDocumentRange` instead of `onBandeau`, so there is no banner after « Ranger »;
       - two stale comments remain in ApercuDevis.js (l.66 and l.393: « le bouton et son aide »);
       - `TEXTES_DE_LA_VALIDATION.aideValider` (devis.js l.9267) is dead text, still frozen in verifier-devis (l.18274, l.18343);
       - the §6.7 sentence is already in legal.js, but `VERSION` was not changed;
       - no controls yet for N17 (the lock at the head of `sortir`) or M1 (`peutValider` called once).
     - D measurements: `npm run verifier` code 0 (×3); linter 32; mesure-devis 4a 34/0; four exports code 0; `lire-exports` code 1 (weight only).
     - The 8 non-breaking spaces in `scripts/mesure-devis.mjs` already existed before (from fde72f9 and 2e18d85, in a regex class). Not added by D. Leave them.
   - **`livraison-4b/notes-poids.md` and `notes-contre-mesure.md`:** the weight analysis summarized above.
   - **Ready-made diffs:** `livraison-4b/contre-mesure/pC.diff` (also pD-metro, pE.diff, pG-metro, pK.diff, not used).
   - **The pC diff (to apply), icons.js:**
     ```
     -import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
     +import Feather from '@expo/vector-icons/Feather';
     +import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
     ```
   - **The pC diff, verifier-devis.mjs around l.12083:** the rule is replaced by
     ```
     && (ICO.match(/^import Feather from '@expo\/vector-icons\/Feather';$/gm) || []).length === 1
     && (ICO.match(/^import MaterialCommunityIcons from '@expo\/vector-icons\/MaterialCommunityIcons';$/gm) || []).length === 1
     && !/from '@expo\/vector-icons';/.test(ICO)
     ```
   - **Previous step notes:** `livraison-4b/notes-A.md`, `notes-B.md`, `notes-C.md`. They list the texts to show the owner (35 keys in `TEXTES_DE_LA_VALIDATION`, the « module » sentence, and others).
   - **Old construction workflow:** `.../workflows/scripts/construire-2c-3b-4b-wf_720dfba4-67d.js`, run wf_720dfba4-67d. Its D agent was interrupted. It is replaced by the new workflow below.
   - **New workflow (just launched):** `/root/.claude/projects/-home-user-opus-project/a2127d61-1962-51f3-a8e4-0f0b428a2023/workflows/scripts/construire-2c-3b-4b-suite-wf_1a684517-ed5.js`, run wf_1a684517-ed5, task wxqq6r9qx, transcript dir `.../subagents/workflows/wf_1a684517-ed5`.
     - **Phase D-bis:**
       1. apply pC, and add a guard that refuses any import of the `@expo/vector-icons` index in src/, App.js and index.js, tested by reverting the import;
       2. piste B, with verifier-apercu G and mesure-apercu updated (mesure-apercu must give code 0 and report the percentages);
       3. remove `aideValider` and its frozen lines; fix the two stale comments; keep `onDocumentRange` as an accepted difference from the plan;
       4. mesure-devis 4a;
       5. weight (expected margin about 170–180 KB).
       - Writes `notes-Dbis.md`.
     - **Phase E:** CGU « Vos devis », §6.7 sentences (do not duplicate the one already in legal.js), AIDE_VALIDITE, numeroEtDate, « Mon entreprise » header sentence, closed-list vocabulary rule (M5), `VERSION` = today's date in Paris (2026-12-16), « VERSION PRÉCÉDENTE » line (M6). Weight; `arret` if margin < 15 000.
     - **Phase F:** new controls, including:
       - `peutValider` with all rules;
       - `validerEtRanger` and `rangerDepuisLaFiche` with fake tools;
       - only one caller of `peutValider` (M1);
       - the lock at the head of `sortir`, `fermerCarte` and `changerPresentationApercu` (N17);
       - the logout order `quitterSaisieDevis` → `effacerLesDevisValides` → `effacerLesDocumentsOuverts` (N18);
       - verifier-apercu G and H, verifier-etats, verifier-legal, verifier-stockage;
       - new mesure-devis sections;
       - weight.
     - **Phase Banc:**
       - the §F.5 sabotages, plus: the icons index import, « Détails » outside the dépliant, `peutValider` in a second file, the lock read after `parLeRetour`;
       - holes are closed in the repo;
       - writes `notes-banc.md`.
     - **Phase Fin:**
       - verifier, linter, essais-sql, generators with `--verifier`, the four exports and lire-exports;
       - schema.sql unchanged; no invisible characters added; `VERSION` equals the date;
       - mesure-apercu, and mesure-devis 4a/4b;
       - writes `notes-fin.md` with the complete list of texts to show and a draft commit message (no model identifier, no migration, the SQL editor piece to paste).

4. Errors and fixes:
   - **Step D was interrupted by a container restart.** The work was in the tree but had no notes and no cached workflow result. Fixed by running the investigation workflow (wf_37f87f45-1cb), which wrote `notes-D.md` and the weight notes, then a new continuation workflow with a D-bis step.
   - **The weight went over the alarm by 8 281 bytes.** Fixed by deciding to apply pC (−187 KB, nothing changes for the user).
   - **The 60 % criterion failed at 320×568 (50 %).** Fixed by deciding on piste B.
   - **Errors found by the contre-mesure agent:**
     - pK first raised the linter to 33, because of now-unused imports (SUPABASE_URL and SUPABASE_ANON_KEY in ai.js, MAP_SPECIALITES in ChampSpecialites.js);
     - its first shim triggered no-var.
     - Neither is applied.
   - **Earlier (carried over):**
     - step C returned `ok:false` because of the semver advisory; fixed by commit 452c55d;
     - a SupabaseLecture query used a column `type` that does not exist (42703); the right column is `nature`;
     - `sleep 60` was refused; use `run_in_background` or Monitor instead.

5. Problem Solving:
   - **Solved:** semver (452c55d); the weight decision (pC); the 60 % decision (piste B).
   - **Not asked to the owner:**
     - pC changes nothing for the user, and the margin goes back to about 179 KB, so the < 15 000 rule no longer applies after the lightening;
     - piste B changes nothing in the published app.
     - Both must be TOLD to the owner, and the icons must be checked during the iPhone essai (they have not been seen under Hermes).
   - **Ongoing:** the continuation workflow wxqq6r9qx is running in the background.

6. All user messages:
   - Recent (after the previous compaction): no new user message. The only events were the task notification of w2gryzxnq and a system note saying the user had not heard from me in a while.
   - **From the previous summary:**
     - « Je ne peut pas tester pour le moment on peut passez à l'étape suivante ? »
     - AskUserQuestion answers, 15/12:
       - CGU « Vos devis »: « Oui, ce texte (Recommandé) »;
       - 200 places: « Plus tard (Recommandé) »;
       - pastille colours: « Validé en noir (Recommandé) »;
       - name on a validated card: « Afficher le nom figé ».
     - CONTRE-SEC-1: « L'application refuse (Recommandé) ».
     - « Ok on passe à l'étape suivante »
     - « Relever l'alarme (Recommandé) »
     - « Ok j'attend ton retour »
     - « Oui c'est fermé sur les deux, vas-y »
     - « je vais pouvoir tester sur mon iphone alor dit moi ce que je doit faire et quoi tester stp »
     - « donne moi la commande pour etre sur le bon dossieer stp »
     - « 1 oui / 2 oui / 3 oui / 4 oui / 5 oui »
     - « Je ne peut pas tester pour le moment je pourrais tester que demain on peut passez quand même à l'étape suivante ? »
     - « J'ai reçu sa »
     - « Oui tous est acceptée »
     - « Oui tu peut »
     - « Oui tous est fermer »
     - the 10/12 decisions: « Valider et numéroter (Recommandé) », « Oui, avec confirmation (Recommandé) », « Phrase maintenant, écran après (Recommandé) », « Ta présentation seulement (Recommandé) »
     - « Parle en français stp »
   - **Standing owner constraints (verbatim):**
     - «Ne refais pas le module devis à cause de ce document.»
     - «Ne casse et ne supprime aucune fonctionnalité existante.»
     - «Ne développe pas automatiquement l'intégralité du Dossier Travaux ou du système QR maintenant.»
     - «Pour le moment, notre priorité reste de terminer correctement la partie devis.»
     - «Ne commence aucune refonte importante sans ma validation.»
     - «Ne désactive aucune sécurité globale.»
     - «N'active pas un mode du type « bypass permissions » ou une autorisation totale»
     - «Ne modifie pas Supabase lui-même»
     - «Ne touche pas aux données de production.»
     - «Ne change aucune permission avant de m'avoir présenté ton diagnostic.»
     - «Si elle nécessite d'autoriser sans confirmation toutes les requêtes Execute SQL, y compris les requêtes destructives, NE LE FAIS PAS.»
     - «Laisse tomber les pub pour le moment je ne veut pas casser ce qui existe sur opus»
     - Parrainage: «Ne jamais lire les contacts du téléphone, ne jamais envoyer d'invitation automatiquement», «Ne pas encore afficher de récompense chiffrée», «Vérifie chaque écriture pour de vrai dans Supabase, comme le demande CLAUDE.md».
   - **Project rules — Supabase and secrets:**
     - read through SupabaseLecture, by FORM only, never content;
     - write to the real base only with the owner's explicit agreement and with Opus closed;
     - never bypass the connector's drop/delete refusals;
     - never put `mcp__Supabase__execute_sql` in allow;
     - no secrets and no owner identity in the repo;
     - never commit `.env`.
   - **Project rules — git:**
     - no model identifier in commits;
     - `git add` by named paths only;
     - no PR unless asked;
     - commits end with « Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com> » and « Claude-Session: https://claude.ai/code/session_019GxUTjHYSDQFDD7kgHyaNW ».
   - **Project rules — commands:**
     - never `npm audit fix --force`, `npx expo install --fix`, `$env:APP_VARIANT`, or `npx expo prebuild` in the repo;
     - never `pkill -f`; stop only programs I started, by their ID;
     - `rm -rf` only on full absolute paths.
   - **Project rules — testing and texts:**
     - throwaway `@exemple-opus.test` accounts are deleted through the app's path;
     - never write «artisan», «vérifié», «certifié», «agréé», «garanti» in validation texts;
     - J-V1 « Pas encore »: no real devis is validated before a lawyer's answer.
   - **Auto mode:** an approval question goes in its own final paragraph, naming the action and its target in plain words.

7. Pending Tasks:
   - **Task #75 (in progress): finish 4b.**
     - Wait for wxqq6r9qx (D-bis, E, F, Banc, Fin).
     - Then the single review (« Accélérer »), corrections, the épreuve, commits by named paths, push, CI.
     - Then tell the owner, in simple French:
       - pC was applied: icons are imported by subpath, nothing changes for him, about −187 KB;
       - piste B was applied for small iPhones;
       - the list of new texts to show him;
       - the 4a choices still to validate: `piedTronque`, `suppressionInconnueDocument`, `suppressionInconnueDevis`, and whether « Reprendre » / « Ouvrir » are clear;
       - the fiche has no banner after « Ranger le document ».
   - **Task #76 (pending).**
     - The owner pastes `scratchpad/lot2c/2c-3b/construction-1/migration/v3/sortie/m1-editeur.sql` (3 982 bytes, file md5 dae2e98b192847c1f75739139780fc33) into the Supabase SQL Editor.
     - After that, the md5 of the `preparer_suppression_compte` body must be 771f8a4335f8ace3f8f189ea65127f2b. Today it is b5267c6b….
     - Then: the essai on the real base (§10.5), the iPhone essai (§10.6, the 4a points, and a check that the icons look the same), and the documentation: CLAUDE.md, A-FAIRE (including the TMPDIR-in-`.hbc` finding and the rejected lightenings pD/pG/pE/pF), PLAN-DEVIS 10.34, and archiving the cahier to `docs/CAHIER-LOT-2C-3B.md`.
   - **Task #70 (pending, not approved):** move the address API to data.geopf.fr/geocodage.
   - The décennale attestation in Opus ends around 01/01/2027. The owner has already been told.

8. Current Work:
   - Just before this summary:
     - I read the result of the investigation workflow w2gryzxnq: `notes-poids.md`, `notes-D.md` and `notes-contre-mesure.md`.
     - I checked the repo state: HEAD 452c55d, 27 entries, `/` at 96 %, date 2026-12-16 03:31 in Paris.
     - I told the user in one line: « Les trois mesures sont terminées. Je relance la construction avec ce qu'elles ont montré. »
     - I launched the continuation workflow `construire-2c-3b-4b-suite` (run wf_1a684517-ed5, task wxqq6r9qx) in the background, with decisions 6 (pC only) and 7 (piste B) written into its rules.
   - The 4b changes stay uncommitted in the working tree.

9. Optional Next Step:
   - Wait for the completion notification of task wxqq6r9qx.
   - Then read the journal (`.../subagents/workflows/wf_1a684517-ed5/journal.jsonl`) and the notes: `notes-Dbis.md`, `notes-E.md`, `notes-F.md`, `notes-banc.md`, `notes-fin.md`.
   - Check that the margin is about 170 KB and that `mesure-apercu` gives code 0.
   - Then launch the single adversarial review of 4b (« Accélérer »), and after that corrections, an épreuve, and commits by named paths with the draft message from `notes-fin.md`.
   - Then give the owner, in French, the summary of what was lightened (pC) and changed (piste B) and the texts to show him.
   - If a step returns `arret=true` or `ok=false`, read its notes before deciding. Resume with `Workflow({scriptPath: ".../construire-2c-3b-4b-suite-wf_1a684517-ed5.js", resumeFromRunId: "wf_1a684517-ed5", args: {continuer: [...]}})` only for an external cause.

If you need specific details from before compaction (like exact code snippets, error messages, or content you generated), read the full transcript at: /root/.claude/projects/-home-user-opus-project/a2127d61-1962-51f3-a8e4-0f0b428a2023.jsonl
Continue the conversation from where it left off without asking the user any further questions. Resume directly — do not acknowledge the summary, do not recap what was happening, do not preface with "I'll continue" or similar. Pick up the last task as if the break never happened.

The messages after this summary are the most recent messages from before compaction, kept verbatim. The summary was written without seeing them, so something it says has not happened yet may already have happened in them.
