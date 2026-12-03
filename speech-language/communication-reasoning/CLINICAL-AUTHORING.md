# Editing a clinical module

This is the authoring format for the first three visual organisers. Each module stays a draft until its teaching and visual design have been reviewed.

Start with **clinical-content-v1.json**. Use **clinical-content-v1.schema.json** to check the structure. Edit the text in the content file without changing the renderer. You can also return an edited copy of the content file for inclusion in the toolkit. Use synthetic or generic examples in these files.

| Set this field | What it controls |
|---|---|
| `schemaVersion` | Format of the package. Keep `1.0.0` for this set of organisers. |
| `id` and `contentVersion` | The permanent framework ID and version of the authored material. Use F02, F02.2 or F03 as appropriate. Change the content version when the wording, task or scoring meaning changes. |
| `title`, `purpose` and `lookFor` | The learner's title and purpose, and the skill the clinician can observe. Keep observable criteria in the latter. |
| `lessons` | Five separate instructions for Learn, Watch a Model, Practise Together, Apply Independently, and Transfer and Reflect. Supply a complete teaching model, including the words a learner could say. |
| `language` | Exact language scaffolds for the module. |
| `reviewStatus` | Use `draft` until the clinician has reviewed the wording and tested the visual activity. |

**Semantic hierarchy.** Each example has a topic, sorting rule, and a list of nodes. Give every node a stable ID. A category sits directly under the topic, with `parent: null`. A subcategory or example names its parent's ID. Use `practiceOmit` for the leaf nodes the learner has to place. Supply a possible answer and, if the example differs from the main topic, its own spoken model.

**Classification board.** Write the definition and the non-negotiable defining characteristics. Supply distinct items for the model, practice and independent sets. Set each item to `examples`, `non-examples` or `uncertain`. Give the reason and, for unclear cases, say what information would resolve it. Transfer can begin from a word the learner has saved.

**Attribute web.** Give each variation a target and eight ordered label-and-example pairs. The first variation is the default. Provide its spoken model in the lesson, and a different spoken model where a variation needs one.

Keep the earlier version if it has been used. Drafts are keyed to the module and authoring version. The separate clinician preview records that authoring version as the example version while reusing the existing assignment version. If a future submodule title overlaps an existing one, record the old ID and version and its proposed successor in the register before changing the mapping.

To validate a package locally, run this in the toolkit folder:

```powershell
Get-Content -Raw clinical-content-v1.json | Test-Json -SchemaFile clinical-content-v1.schema.json
node build-modules.cjs
```

The build also checks unique IDs, tree relationships and the expected activities. Open the generated HTML and review the completed, partial and independent versions. F04, F06, F07, F09, F10 and F11 are available through the existing framework library. Their new organiser types are the next authoring-format extension.
