# Clinical authoring guide · Review 04

Edit **clinical-content-v1-1.json**. The separate **clinical-content-v1-1.schema.json** defines the keys, types and values accepted by this version of the authoring format. Save an earlier copy before revising a published package. Keep the framework ID and bump the module's content version when teaching or measurement meaning changes. Use `reviewStatus: "draft"` until the clinician has reviewed the wording and interactive organiser. Use generic or synthetic examples only.

Every module includes `purpose`, `lookFor`, `language` and five distinct `lessons` (Learn, Watch a Model, Practise Together, Apply Independently, Transfer and Reflect). The clinician record gets its observable skill from `lookFor`.

| Organiser | What to write |
|---|---|
| Semantic hierarchy | Supply topic, rule and the node list with stable IDs and parent IDs. Use `practiceOmit` to leave example slots open, `practiceMoves` for intentionally misplaced examples, and `alternatives` to regroup the same items. |
| Classification board | Supply definition, defining features and separate model, practice and independent items, with the answer lane and its reason. Put additional topics under `concepts`. A contested concept may include an alternative definition. |
| Attribute web | Supply one target and eight ordered attribute/response pairs for each variation. Use `exercises` for missing, vague, irrelevant and distinguishing information or a coherent presentation task. The blank reference uses the same eight labels. |
| Reasoning map | Each route supplies a purpose question, rows of labelled cards, and directed connections. Each connection has a starting ID, ending ID and a short relationship label. Supply a worked answer for each card and one observable common error. F01 can also include instruction-word, example-question and response-structure triples in `questionDemands`. |
| Comparison matrix | Supply the comparison question, subject names and source wording, relevant dimensions and the completed sample. Include a mismatch and explain how to compare the same feature in every subject. |

Suggested check in the toolkit source folder:

```powershell
Get-Content -Raw clinical-content-v1-1.json | Test-Json -SchemaFile clinical-content-v1-1.schema.json
node build-modules.cjs
```

The browser build checks parent references, duplicate IDs, connected reasoning rows and the dimensions of worked matrices. The same code renders each author's content. The older version stays available as an archive.

When reviewing a module, test the completed example, the partially completed stage, independent construction, and transfer. Review one saved response with its matching clinician observation. The preview links those records locally by ID and content version. Live participant access and permanent storage remain pending.
