# Communication Toolkit — development register

Updated 1 December 2026. This register continues the existing toolkit; it does not establish another application. The earlier branch had a README and proposal but no dedicated register file, so the initial work is recorded below as the baseline.

| ID | Development | Status | Evidence / remaining work |
|---|---|---|---|
| CRT-001 | Stable F01–F12 library, generic browser prototype | Built and technically tested | Original branch commit `0323cab3344655531baaa9f30f33001e5804ceb3`. Parent IDs retained; original catalogue archived as `content-v0.1.0.json`. |
| CRT-002 | F02.2 Conceptual classification | Built and technically tested; clinical review pending | Working definition, defining/associated features, examples/non-examples/borderline decisions, unfamiliar transfer and justification. Interactive classification cards with feedback and uncertainty. |
| CRT-003 | F04.3 Explaining actions and techniques | Built and technically tested; clinical review pending | Action → mechanism → purpose → effect → connection organiser. Purpose and effect each have observed/reported/inferred/unknown evidence labels. Intended outcomes are not equated with actual effects. |
| CRT-004 | F09.1 Figurative language and idioms | Built and technically tested; clinical review pending | Literal/figurative contrast, paraphrase, contextual clues, seven-question inference organiser. |
| CRT-005 | F09.2 Shared knowledge and contextual inference | Built and technically tested; clinical review pending | Explicit information versus background knowledge; missing premise, alternative interpretations and checking uncertainty. |
| CRT-006 | F09.3 Hidden references, Easter eggs and allusions | Built and technically tested; clinical review pending | Hidden-clue activity, source identification, evidence versus inferred creator intent, create-and-explain a fictional reference. |
| CRT-007 | F09.4 Shared knowledge, social connection and belonging | Built and technically tested; clinical review pending | Insider/newcomer/explainer perspectives; respectful clarification, exclusion and choice not to participate. Recognition is one possible pathway, never a condition of acceptance. |
| CRT-008 | Teach Me | Built and technically tested; rubric review pending | Listener knowledge before/after; explanation response; separately anchored contextual information, specificity, explanatory structure and listener-awareness ratings. |
| CRT-009 | Interchangeable generic contexts | Built and technically tested | Films, history, literature, cultural references, science, memes, inside jokes and everyday conversation. Original or described examples; no copied media or clinical material. |
| CRT-010 | Assignments, response capture and longitudinal review | Synthetic workflow tested | Version-pinned module assignments; append-only saved responses; dates, first-response links, rubric values and support conditions. Synthetic session storage survives refresh; closing the tab may remove it. |
| CRT-011 | Separate support measures | Built and technically tested | Independence is explicit; visual scaffold none/independent/prompted/not observed; distinct counts for general verbal prompts, specific cues and clinician modelling. Contradictory independent/support labels rejected. |
| CRT-012 | Existing Supabase integration | Adapter built and mock-tested; activation blocked | Uses existing authenticated Supabase client and participant registry. Schema/content SQL prepared but NOT applied. No development branch or local Postgres runtime available in this session. |
| CRT-013 | Production authorisation | Not activated | Earlier instruction prohibits production changes. Need isolated database execution/denial tests, approved explicit toolkit memberships, host authentication wiring and live save/reopen/revocation acceptance before release. |
| CRT-014 | Optional printable / Canva materials | Generic export tested | CSV excludes responses and participant records; print media hides all response/history panels. No Canva API dependency. Actual Canva import and physical print review remain pending. |

## Teaching model

Presented information + prior knowledge → inferred meaning → shared recognition → potential social connection.

Each F09 module asks: what is explicit; what knowledge is needed; what additional meaning follows; who might recognise it; what connection might result; how to explain it to an unfamiliar listener; and how to seek missing knowledge independently. Neither certainty nor social connection is guaranteed. Different experience, cultural access and interests are not deficits.

## Content and measurement version rules

- F01–F12 retain their identities. F02/F04/F09 parent entries advance to 0.2.0; new submodules begin at 0.1.0. All are draft clinical content.
- Assignments pin module content and rubric versions. Do not overwrite a released version; add another version and assignment. Original draft catalogue is preserved.
- Four Teach Me dimensions use 0/1/2 anchored descriptions, with null for not observed or inapplicable. These are proposed descriptive ratings, not standardised scores or validated cut-offs.
- Save a first response before revealing feedback or modelling. Record teaching/transfer separately and link to the first response when relevant. Independent visual scaffold use remains distinguishable from no scaffold and clinician prompting.
- The interface cannot know about prior exposure outside the tool or validate clinical judgement. Record actual conditions; do not infer a cold probe from the phase label. The same content repeatedly shown is not a novel generalisation probe.
- Longitudinal groups preserve module/content/rubric, context, activity mode, phase and support. Ratings are displayed by date rather than pooled into a mastery percentage.
- Caregiver/learner login, audio recording, automatic scoring and cross-clinician handover are not introduced in this release. The proposed first cloud release is clinician-operated with explicit participant-specific access.

## Verification record

Five test groups pass with Microsoft Edge and Node: library/content contract; expanded browser workflow; cloud duplicate-retry read-back; mismatch/expired identity rejection; and authorised-host simulation including uncertain save, reopening and sign-out clearing. Browser checks include synthetic refresh persistence, participant separation, F04 evidence labels, Teach Me ratings/support fields, HTML treated as text, generic CSV exclusion, print-media hiding and 390px layout. No HTTP requests occur in the default demo.

Database SQL has been reviewed as source but has NOT been executed. Mock cloud tests do not prove RLS. Before release, test an authorised clinician, a second participant's clinician, a parent, anonymous access, revoked membership, content/version mismatch, forged assignment links, support/rating validation, duplicate retries and attempts to update/delete immutable records. Run Supabase security/performance/health advisors after isolated schema application.

## Next development sequence

1. Clinician review of defining-feature examples, action/effect distinctions, culturally respectful F09 material and Teach Me rating anchors.
2. Apply the additive schema and generic content seed in an isolated database containing only synthetic participants; execute the denial and persistence acceptance matrix.
3. Wire the existing approved sign-in client into the toolkit host; provision explicit toolkit access without expanding permissions in unrelated tools.
4. Complete real-browser sign-in, saved response/reload, revocation and concurrent-use checks; review retention and amendments before recording real participants.
5. Release only after the production restriction is explicitly lifted. Keep this work on the existing development branch until then.

## Clinical Development Update 02 — 1 December 2026

The complete master specification is in `CLINICAL_UPDATE_02.md`. This update implements the requested priorities incrementally, not every proposed module at once.

| ID | Development | Status / next action |
|---|---|---|
| CRT-015 | F01.2 Formulating my own questions | Built and technically tested: six-stage organiser and all nine question types; clinical review pending. |
| CRT-016 | Investigate recurring mode | Built and technically tested: ten-step workflow, participant-selected topic, integrated F02/F06 references and linked continuation responses. |
| CRT-017 | Things I Wonder About | Built and technically tested: per-participant question collection, refresh persistence in synthetic mode, revisit into Investigate. Question entries are excluded from outcome counts. Live persistence remains pending. |
| CRT-018 | F10.2 How people and groups work | Nine-topic investigation bank available. Full graded teaching sequence remains planned. Understanding, not neurotypical conformity, is the aim. |
| CRT-019 | F08.2 Understanding my own responses | Full specification recorded; implementation queued. Acceptance, resilience, compromise, suppression, privacy and protection are exploratory possibilities, allowing mixed feelings and uncertainty. |
| CRT-020 | F11.2 Agency, privacy and boundaries | Full specification and configurable agreement requirements recorded; implementation queued. Preserve existing F11 access. Canonical non-negotiable trigger list needs clinician verification; do not invent or replace it. |
| CRT-021 | Teach Me extension | Built and technically tested: participant-selected topic, six self-check questions, oral/written/visual presentation metadata. No audio capture. |
| CRT-022 | Additional operational measures | Built and technically tested: eight targets; optional numerator/denominator; separate independence, complexity, cueing, familiarity, presentation and qualitative observations. No automatic mastery threshold. |
| CRT-023 | Update 02 version preservation | Prior catalogue archived as `content-v0.2.0.json`. F01 parent advances to 0.2.0; F01.2 starts at 0.1.0. Activity and measurement metadata advance to 0.2.0; prior responses are retained. |

Verification: six test groups pass. Added coverage for saving/reopening questions, excluding questions from response counts, participant isolation, continuation links without overwriting earlier responses, invalid accuracy denominators, optional unscored observations, all question types, Teach Me self-checks and mobile width. Existing cloud-adapter simulations continue to pass. No live schema was applied and no genuine clinical records were entered.

Cloud schema changes remain unapplied proposals. Questions use a distinct `entryType: wonder` in the existing planned append-only response store, with no clinical score; investigations reference the original question and prior response. Server validation is prepared for participant-scoped links and measurement bounds but still needs isolated PostgreSQL execution and RLS testing. The production restriction remains in effect.

## Clinical Development Update 03 — 1 December 2026

Duplicate copies of the request are consolidated into one update. Existing IDs, architecture and prior development priorities are retained.

| ID | Development | Status / next action |
|---|---|---|
| CRT-024 | F07 comparative discourse | Built and technically tested: choose relevant dimensions before the matrix opens; nine dimensions; two to six subjects; editable attributes, examples and evidence; relevance, similarity, contrast, significance and oral/written output. Six language scaffold types include both, whereas, although, tends to and however. Clinical review pending. |
| CRT-025 | F04.3 relational explanation | Built and technically tested alongside the original action/mechanism/purpose/effect/connection organiser. Five relational panels and generic examples for people, objects, processes, relationships and abstract concepts. Existing observed/reported/inferred evidence labels retained. |
| CRT-026 | F01.3 unexpected questions | Built and technically tested: understand, identify demand, retrieve, select framework, formulate, clarify/repair. Scripts support thinking time, uncertainty and limited background knowledge. Speed is not a success criterion. |
| CRT-027 | F09 humour and shared knowledge | Built and technically tested: expectation, surprise, ambiguity, background, shared reference and enjoyment prompts. Teach Me and Investigate retain participant-led topics. |
| CRT-028 | Enjoy and share | Built and technically tested: optional mode without scores, assignments or saved responses. Temporary notes are discarded when changing mode. No cloud write or clinical outcome is produced. Available across the library. |
| CRT-029 | Version preservation | Update 02 catalogue archived as content-v0.3.0.json. Activity version 0.3.0; F07 and F04.3 version 0.2.0; F01/F04/F09 parents version 0.3.0; F01.3 starts at 0.1.0. Earlier records and module IDs remain unchanged. |

Verification: seven automated test groups pass in Edge, including selection-before-comparison, three-subject evidence persistence, separate output format, mobile width, retained F04.3 evidence fields, unexpected-question scripts, and enjoyment without scoring/saving. Existing sample isolation, private export exclusion and simulated cloud retry/sign-out tests remain passing. Fixed narrow-screen matrix overflow by containing horizontal scrolling within the table.

These are prototype implementations, not clinical validation. Live participant assignments, saved responses and longitudinal measurement remain blocked on isolated database execution, RLS denial tests, approved host sign-in integration and explicit release authorisation. No live schema changes, deployment, merge or identifiable participant content are included. Earlier queued F08.2/F10.2/F11.2 work and safety/access priorities retain their order.

## Evidence and measurement review — 1 December 2026

| ID | Development | Status |
|---|---|---|
| CRT-030 | Evidence rationale and pilot protocol | Selective targeted review, scope and limits documented. Explicit text structure and guided inferencing have supporting research. Toolkit efficacy, transfer to real interaction and scoring agreement remain untested. |
| CRT-031 | Quick longitudinal pilot record | Built for F01.3, F02.2, F04.3, F07, F09.1 and F09.2. One criterion per opportunity with comparable-series/item codes, exposure, phase, result or not sampled, and existing cue fields. Earliest versions retain their original record shape. |
| CRT-032 | Data recording review | Corrected assignment clearing an existing draft. Worked relational examples mark teaching exposure. Oral pilot probes can save without building a teaching matrix. Synthetic-only pilot CSV omits responses, notes and participant identifiers. |
| CRT-033 | Integration recheck | Beam, Therapy-Games and PAT main heads matched earlier inspection. Track advanced with consultation-only file changes. Metadata confirmed Track participant and therapy tables, with no toolkit tables and no available database branch. No live rows read. |

Eight automated test groups passed. Before using identifiable records, review scoring and sample parity with a clinician, run the proposed schema and seed with synthetic identities in an isolated database, test signed-in save/read-back and permission denial/revocation, and confirm the amendment workflow. Browser tests do not exercise live access policies.

## Telehealth and Delivery Infrastructure

### CRT-034 · Shared media viewing

**Status:** Future development. Queue for a later delivery release. No dependency for the current pilot.

- Let an authorised clinician and participant watch the same video at the same time in a telehealth session. Synchronise play, pause and replay at the same position across both devices.
- Play audio locally on each device. Each viewer controls their own volume and mute without affecting shared playback. The telehealth microphone or screen share is not the source of the video's audio.
- Keep communication frameworks, comprehension questions and visual organisers available alongside the video so that either viewer can refer to them during a pause or replay.
- Integrate with **Teach Me**, where the participant can explain or replay a moment for the listener, and **Investigate**, where the pair can revisit a moment to check a clue or discuss competing interpretations.
- Acceptance check: two separate devices can play, pause and replay together, maintain local audio controls, and recover a shared play position after a brief disconnection. Confirm both activity modes can show their teaching supports beside the video.

## Teaching stage and secondary curriculum update

**CRT-035 · Stage organisers.** Each framework now displays a separate guide for Recognise, Watch a model, Try together, Present, Use independently, and Transfer and reflect. The full framework steps remain available as a reference. The sample answer appears when the model stage is selected or the user asks to see it. Changing stages preserves the draft. Worked examples mark teaching exposure for clinical recording.

**CRT-036 · First worked pathways.** Five activities have their own prompts for every stage. F04.3 includes the Fawkes film moment, an original group-project example and a Year 7 Science friction example (WA7SSUP1). F07 includes a Year 8 English comparison of notices for different audiences (WA8ELYA1). F09.2 includes a Year 8 English task linking imagery, context and inferred effect (WA8ELIEX2). The school tasks cite the relevant SCSA content. Continue adding pathways based on learner interests and current school texts or topics after clinician review. Examples of transfer need checking for prior exposure and comparable task demands.

**CRT-037 · Clearer labels.** The teaching stage and example are chosen together. Clarification opens only when wanted and says when a question can help. The clinician record asks for the skill, observed response and help used. The dated pilot form is labelled Record one observation. New attempts save activity version 0.4.0. Curated examples have their own IDs and context version. Nine automated tests pass. Clinician review and live authorisation remain pending.

## F02 branching organiser and science demo

**CRT-038.** Added a focused F02 workspace with Learn, Model, Practice and Apply. A real connected tree displays the topic, classification rule, branches and example placements. It opens with the periodic table and offers Forces as an alternative. My words and My questions are linked to their source tree and use browser-tab demo storage. The separate clinician screen reuses the current assignment and observation history. Tested with ten automated groups. This is a local synthetic prototype for review. The full clinician-authored F02 module and live participant integration remain separate work.

## F02, F02.2 and F03 visual implementation preview

**CRT-039 · Participant shell.** Added the seven participant destinations and five teaching stages specified in the visual implementation brief. The layout uses the specified tokens, a 230px desktop navigation rail, 44px action targets and locally embedded Lucide icons. The clinician view separately reuses existing assignment, cue, observation and response-history controls. The previous full library remains available.

**CRT-040 · My Words and Meanings.** Implemented editable sample entries, reference/source, independent first and current explanations, a separate clinician-supported definition, multiple meanings/contexts, separate grammatical and semantic fields, collections, searchable entries, related words, images, framework links and learning status/review date. Preview entries are stored only in the selected synthetic tab workspace. Real participant editing, sharing and permanent storage require the verified authorised host.

**CRT-041 · First three organisers.** Implemented F02 branching hierarchy with Transport first and optional Periodic Table and Forces examples, F02.2 definition-to-justification classification board, and the F03 watering-can attribute web with people, places, events and abstract-concept variations. Included worked, guided and independent stages, editable diagrams, language scaffolds, feedback, saved presentations and transfer tasks. All content and visual implementations are for clinician review.

**CRT-042 · Clinical authoring format.** Added version 1 JSON Schema, editable draft content, a build-time structural validator and the authoring guide. Existing framework IDs and assignment/measurement versions are preserved. Later visual work remains queued for F04's six explanation types, F06 argument and warrant maps, F07 dimension teaching, F09 shared-knowledge and inference diagrams, F10 observation/interpretation panels and F11 safety and independence. No real participant recording has been activated.

## Clinical Review 04

**CRT-043 · Vocabulary and classification.** Added editable grammatical and semantic category records with definitions, characteristics, examples and non-examples. A word can link to several categories with a separate explanation for each. A map shows links to words and concepts, with a named relationship. Added recognition, classification, definition and transfer practice while preserving the first independent, revised and clinician-supported explanations.

**CRT-044 · F02, F02.2 and F03 refinements.** F02 includes a misplaced transport example, a second sorting rule for the same items, overlapping placements and an abstract school-rule example. F02.2 adds functional, scientific, linguistic, abstract and contested decisions alongside the concrete triangle example. F03 adds guided work on missing, vague, irrelevant and distinguishing details and coherent presentation, with a permanent blank reference for each variation.

**CRT-045 · Preview of the next visual frameworks.** F04 includes six distinct maps and retains F04.3 action and technique plus relational explanation. F06 links evidence and reasons through a warrant, then branches to alternatives and a qualified conclusion. F07 teaches dimension selection before building a shared matrix, with the existing multi-subject and evidence workflow available in the teaching workspace. F01, F01.2 and F01.3 contain distinct question maps and response structures.

**CRT-046 · Linked observations.** A synthetic saved response can open a clinician observation linked by work ID, example, framework, teaching stage, organiser and authored content version. Observations retain existing assignments and explicit performance/support conditions. Learner activity totals are displayed separately from observed skills.

**CRT-047 · Authoring version 1.1.** Published the editable package, schema and guide. All reviewed changes remain clinical drafts. The previously queued F05, F08, F09, F10, F11, F12 and telehealth work remain in the register. Before real participant use, implement durable work storage, server-enforced participant-scoped links and policies, and verify authentication, access denial and retention. Twelve automated test groups pass.
