# Communication and Reasoning Toolkit

Clinical development update — 1 December 2026. This extends the same toolkit on `codex/communication-reasoning-prototype`; no separate app or production release was created.

Open `index.html` locally to review the synthetic workflow. F01–F12 retain their IDs. F02.2, F04.3 and F09.1–F09.4 are expandable teaching modules. Choose a framework, module and content context; assign the module version; choose Visual organiser or Teach Me; record responses and clinician observations; review like conditions over time.

## What is usable now

- F02.2 conceptual classification, with defining features and interactive example/non-example/borderline cards.
- F04.3 action, mechanism, purpose, effect and connection, with evidence labels for purpose and effect.
- Four F09 modules with the seven-question organiser, distinct learning tasks and the presented-information/prior-knowledge/inference/recognition/connection model.
- Eight interchangeable generic content contexts, respectful clarification and belonging activities.
- Teach Me with listener knowledge before/after and anchored context, specificity, structure and listener-awareness ratings.
- Separate independent performance, visual scaffold use, general verbal prompts, specific cues and modelling.
- Versioned sample assignments, saved text responses, immutable observation entries and longitudinal comparisons by conditions.
- Generic CSV/print outputs without participant responses. Canva is optional.

The default demo stores only user-entered fictional records in sessionStorage. Samples survive refresh in the same tab; closing the tab may remove them. Reset clears them. Never enter real clinical material in this mode. No HTTP request occurs in the default demo. JSON export is enabled only for synthetic records.

## Existing authorised infrastructure

`cloud.js` implements an adapter for an existing signed-in Supabase JS client. The host provides `window.ToolkitHost = { client: existingSupabaseClient }` before the toolkit app runs. The adapter verifies identity with `getUser`, lists explicitly authorised participants, saves assignments/attempts, reads them back and reuses a response ID on uncertain retries. It rejects a different read-back instead of overwriting. The UI clears private records on host sign-out/account change and keeps no private responses in localStorage/sessionStorage. Existing host authentication handles sign-in; this is not a new account system.

Cloud activation is NOT complete. `schema.sql` and generated `content-seed.sql` are additive proposals for the existing Track project, using `participants` and `participant_access`. They have not been applied. No live host client or production credentials are configured in the standalone page. The sample is not a secure participant portal.

The proposed access model requires both current clinician membership for that participant and an explicit administrator-provisioned `toolkit_access` entry. Recording additionally requires existing write permission and `can_record`. Users cannot grant themselves toolkit access. No parent or learner write pathway is added. Foreign keys bind attempts to the participant and assignment; a server trigger validates versions, support conditions and rubric values. Records are append-only with no client update/delete grants. An amendment workflow is still needed before clinical release.

## Versioning and development register

See `DEVELOPMENT_REGISTER.md` for the current feature register, clinical review items, test evidence and release blockers. The baseline catalogue remains in `content-v0.1.0.json`. Expanded parent versions are 0.2.0; new submodules are 0.1.0. Content is draft and the rubric is an informal proposed measure, not a validated score.

Source: `content.json`, `app.js`, `cloud.js`, `style.css`. `develop-content.cjs` rebuilds the new catalogue from the archived baseline. `build-modules.cjs` embeds the generic content and scripts into the same standalone `index.html` and regenerates the generic SQL seed. It contains no private records.

Build and test:

    node develop-content.cjs
    node build-modules.cjs
    node --test test.cjs

Tests need Node, Playwright and Microsoft Edge. Set `PLAYWRIGHT_MODULE` when using a bundled external runtime. Five test groups pass, including the authorised-host simulation. No dependencies were installed or upgraded. Database SQL was not executed; simulated tests are not RLS proof. No real sign-in, production save, migration, deployment or email occurred.

Before activation: isolated database permission/denial tests; genuine host sign-in/save/reopen/revocation checks; clinical content and rubric approval; retention/amendment design; accessibility and print acceptance. The existing no-production-change instruction remains in force.

## Update 02

See `CLINICAL_UPDATE_02.md` and the register for current scope. F01.2, Investigate, Things I Wonder About, Teach Me self-checks and eight optional operational measures are now available. F10.2 has an optional nine-topic bank; F08.2 and the F11.2 agreement remain specified for later implementation. The prior catalogue is archived in `content-v0.2.0.json`. Six test groups now pass. Run the same build/test commands; `develop-content.cjs` also uses `update-02-content.cjs`.

Select F01, assign F01.2, save a question in Things I Wonder About, then choose Revisit question. Continue investigation creates another linked response with fresh measurement conditions rather than rewriting earlier work. The current save model retains question and response history; no background sync or audio recording is added. The standalone copy remains synthetic-only.

## Update 03
Comparative matrices, relational explanation, unexpected-question practice and unscored enjoyment now extend the same toolkit. See CLINICAL_UPDATE_03.md and register entries CRT-024–CRT-029. Seven test groups pass. Real cloud storage remains pending; no production release is included. Rebuild with develop-content.cjs followed by build-modules.cjs. Content archives retain prior versions.

## Longitudinal pilot review

The optional quick record captures one opportunity at a time across baseline, practice, transfer and delayed follow-up, with outcome, task exposure and separate cue fields. It is available in F01.3, F02.2, F04.3, F07, F09.1 and F09.2. Rows are ordered by date. Export synthetic pilot CSV for analysis of the selected fictional workspace. Eight browser and adapter test groups pass. The optional pilot validation in the proposed SQL remains unexecuted.

## Teaching stages and examples

In the toolkit choose a framework, then choose an example under What will we work on? Each stage shows its own action and organiser. The initial worked pathways cover F04.3, F07 and F09.2 with generic materials, a film reference and SCSA curriculum links. The full reference remains available for each framework. Record one observation uses the same dated pilot and separate support fields. Nine automated test groups pass.

## Visual implementation preview

Open index.html for the new teaching workspace. The clinician workspace opens the preserved assignment and observation interface. The full prior library is available from that workspace. Phase one includes My Words and Meanings and the three diagram types F02, F02.2 and F03. See CLINICAL-AUTHORING.md for the editable content package and schema. The package is draft for clinician review. These activities use synthetic browser-tab storage only. Eleven automated test groups pass.

## Clinical Review 04 authoring package

The active copy is now clinical-content-v1-1.json (schemaVersion 1.1.0) with clinical-content-v1-1.schema.json. Keep the 1.0 package as a historical reference. The preview adds authorable routes, comparison tables, classification concepts and description exercises. The builder reads the editable JSON directly. The draft source script documents how the initial Review 04 package was assembled. It is not part of the build and should not replace an edited package.
