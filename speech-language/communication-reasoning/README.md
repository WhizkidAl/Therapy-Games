# Communication and Reasoning Toolkit

Status: Built and technically tested synthetic prototype; not clinically reviewed or released.

Open `index.html` locally. No installation, sign-in, network request or production credentials are needed. All sample state stays in tab memory and is lost on refresh. Do not use for real participant records.

This lives in `speech-language/communication-reasoning/` because its primary target is language organisation and communication. Social reasoning, self-advocacy and metacognition are secondary tags. It follows the repository's generic, lowercase, hyphen-separated naming and plain HTML convention. No homepage, existing tool, database or deployment configuration is changed.

## Try it

1. Open F02 and assign v0.1.0 to Demo learner 01.
2. Explore Recognise, Watch a model, Try together, Present, Use independently, and Transfer and reflect.
3. Record an uncued first response separately from a teaching response. The baseline form rejects a clinician cue or a currently selected modelling/guided stage. This does not establish stimulus novelty or prove that an actual response was uncued; the clinician must verify conditions.
4. Switch to Demo learner 02: assignments and observations are separate. This is a UI simulation, not authentication or RLS.
5. Export the selected generic reference as CSV for optional Canva use, or print it. CSV has no participant or observation fields. No Canva connection or import test is implied.
6. Export synthetic observations as JSON if needed. There is no import or cloud save in this prototype.

`content.json` is the generic v0.1.0 draft catalogue; the standalone HTML embeds the same catalogue for file-based use. Keep them identical when editing. Framework IDs remain stable; released versions must be immutable. Do not rename or repurpose IDs.

## Clinical scope

F01 Understand the question; F02 Organise my ideas; F03 Describe it; F04 Explain it; F05 Tell what happened; F06 Build and test an argument; F07 Compare two things; F08 Reflect on an experience; F09 Beyond the literal meaning; F10 Understand a social situation; F11 Protect my independence; F12 Manage uncertainty.

Each has a purpose, reference steps and a generic worked example. These are starting drafts, not complete intervention protocols or validated instruments. F02 and F06 are the recommended first content-review targets. F04 still needs separate process, cause, purpose and justification rubrics. F11 must remain available regardless of scores in other tools. No mastery or diagnostic conclusion is calculated. Independent use of a reference card is valid; clinician cueing is recorded separately.

## Proposed production contract — not implemented

- Immutable `framework_versions` keyed by `(framework_id, content_version)`, with rubric version, review status, provenance and content hash.
- Private `toolkit_assignments`: participant, framework/content/rubric version, clinician, goal, stage, status, timestamps and superseded assignment. Content updates create new versions and assignments; they never rewrite historical observations.
- Private `toolkit_sessions` and append-only `toolkit_observations`: assignment, participant, clinician identity, stimulus/version, task context, phase, first-response ID, response sequence, component ratings, applicable denominator, cue type/count/timing, framework selection, independent reference use, participation observations and dates. Corrections reference a superseded record and retain authorship.
- Private `toolkit_access`: per-participant roles and explicit toolkit permissions. Do not infer permission from membership in any other tool or from a client-side selector.
- Use existing approved Supabase email-code patterns with server-side RLS and explicit grants. No new production backend connection in this branch.
- Keep participant data out of URLs, static pages, generic exports, application caches and public source. Clinical export is a separate authorised action to a restricted destination.

## Verification

With Node and Playwright installed: `node --test test.cjs`. The test uses installed Microsoft Edge; set `PLAYWRIGHT_MODULE` if Playwright is supplied by an external runtime.

Verified on 1 December 2026: 12 tools; assignment gate; cue/baseline rejection; two sample workspaces separated; invalid component counts rejected; generic CSV excludes participant/observation data; JSON preserves record IDs and versions; desktop and 390px layout; refresh clears state; no HTTP requests and no JavaScript errors. Desktop and mobile screenshots visually reviewed.

Release blockers: clinically reviewed rubrics and examples; approved participant identity/access model; backend migrations and denial tests in a non-production environment; genuine sign-in/save/reload/revocation/conflict tests; accessibility and print-output acceptance; optional Canva import acceptance. Browser print is provided but a PDF export was not verified. This is not a production-ready client dashboard.
