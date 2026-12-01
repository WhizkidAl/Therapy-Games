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
