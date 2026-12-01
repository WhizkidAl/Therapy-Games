# Clinical Development Update 02 — master specification

1 December 2026. Applies to the existing Communication and Reasoning Toolkit. Stable parent IDs, navigation, assignments and measurement history are retained. Participant-specific formulations belong only in authorised clinical records, never in generic learner resources.

## Implemented priority: F01.2 Formulating my own questions

The visual organiser is Notice → Identify → Explore → Formulate → Investigate → Reflect. It moves from an observation or uncertainty to a specific question, an information-seeking plan and reflection on further questions.

Nine explicit question types: definition (What is it?), description (What is it like?), mechanism (How does it work?), causation (Why does it happen?), motivation (Why do people do it?), comparison (What is the difference?), hypothetical reasoning (What would happen if?), evidence (How do we know?) and qualification/exceptions (Is this always true?).

An investigable question need not have one factual answer. Scope, relevance and an appropriate way of exploring it matter. Participants may decline a topic or choose their own intellectual interests. No personal disclosure is required.

## Implemented priority: Investigate

1. Notice something interesting.
2. Formulate a question — F01.
3. Gather and check information.
4. Organise concepts and examples — F02.
5. Describe observations — F03.
6. Explain relationships or mechanisms — F04.
7. Develop and test a conclusion — F06.
8. Consider alternative perspectives — F07/F10.
9. Present findings to another person.
10. Reflect on learning — F08.

The mode is available within the existing framework workspace. A primary assignment pins the version; other frameworks can be combined through the organiser and reference scaffolds. F02 and F06 references can be opened without losing the response. The participant can type an original topic; the generic stimulus is optional. Saved investigations can be continued as new linked responses, preserving the earlier response and collecting fresh support/measurement data.

“Things I Wonder About” saves questions separately from outcome entries. Revisit starts an investigation linked to the original question. Questions are excluded from clinical response counts and contain no assumed performance rating. In the demo, session storage preserves them on refresh within the same browser tab. Closing a tab may remove this synthetic state. Cloud storage is prepared through the existing adapter, but remains inactive until infrastructure acceptance.

## F10.2 How people and groups work — topic bank available; full sequence planned

| Investigation topic | Concepts |
|---|---|
| Belonging | What brings people together; belonging without sameness |
| Shared knowledge | Inside jokes, references, language and shared experiences |
| Popularity | How something becomes fashionable, interesting or desirable |
| Group dynamics | Formation, organisation, change and overlapping memberships |
| Social norms | Explicit/implicit expectations and respectful clarification |
| Identity | Individuality, interests, values and differences |
| Conformity | Possible reasons for changing behaviour around other people |
| Friendship | Trust, reciprocity, respect, shared interests and differences |
| Personal agency | Choices based on one's own interests, preferences and values |

All nine are optional prompts in Investigate. Full F10.2 graded activities, source packs and clinician-reviewed examples remain queued. Films, history, literature, cultural practices, memes, hobbies and everyday experiences can be exchanged as content. The goal is understanding social phenomena, not conformity to neurotypical expectations. Avoid attributing one motive or social rule to a whole group.

## F08.2 Understanding my own responses — specified and queued

| Exploratory concept | Participant-facing possibility |
|---|---|
| Genuine acceptance | This does not bother me. |
| Resilience | This bothers me, but I can manage it. |
| Compromise | I choose to accept something because another outcome matters more. |
| Suppression | I am not expressing what I actually think, feel or need. |
| Privacy | I choose not to share something personal. |
| Protection | I am concerned about what might happen if I speak up. |

These possibilities can overlap. They are not fixed categories, diagnoses or clinician inferences about private experience. Allow uncertainty, mixed feelings, a fictional scenario and the choice not to answer.

Planned organiser: What happened? What did I think? How did I feel? What mattered most? Did I have a genuine choice? What did I decide? Would I make the same decision again? Implementation follows clinical review of language, choice and privacy safeguards. Do not turn selecting a label or disclosing feelings into a success criterion.

## F11.2 Personal agency, privacy and boundaries — specified and queued

Cover individual interests and preferences; disagreeing while remaining part of a group; choosing disclosure; privacy versus feeling unable to speak; voluntary compromise; personal boundaries; seeking help while retaining independence; and distinguishing manageable discomfort from situations needing support.

The existing F11 reference remains available. Assistance must not depend on interpreting another person's intention or proving harmful intent. The complete canonical list of non-negotiable safety triggers was not supplied in these software materials: verify and preserve it with the clinician before adding a configurable agreement. Do not replace it with inferred rules or mark it as implemented.

### Planned Safety and Independence Agreement

Participant and relevant trusted adults jointly configure an individually reviewed version. Include preferred communication formats; multiple trusted help pathways; a backup if the first person is unavailable or unhelpful; what the participant wants adults to do; and how decisions will be reviewed.

Core commitments: safe disclosure; no punishment for reporting concerns; proportionate safety responses; participant involvement; autonomy preserved wherever safely possible; and clear explanation of who may need information and why. Do not promise absolute confidentiality or that restrictions will never be necessary. The agreement does not override non-negotiable safety triggers.

Store the agreement, trusted-adult details and review history only in secured participant records. Version the participant/adult agreement and record review/acceptance without implying consent from merely opening or completing the resource. No real agreement is created by this update.

## Teach Me extension — implemented

Participants choose their own topic and can present orally, in writing or through a visual organiser. Oral presentation is represented by clinician-entered observations; no audio capture was added.

Self-check: Have I explained the topic? Provided enough background? Used specific examples? Explained why it matters? Connected my ideas? Considered what the listener might still not understand? Answers may be yes, revisit or unsure; completing the checklist is not a clinical outcome by itself.

The existing context, specificity, explanatory-structure and listener-awareness rubric is retained, with new activity version metadata. Different activity versions are not silently pooled in longitudinal comparisons.

## Operational measurement additions — implemented as optional fields

| Target | Operational observation |
|---|---|
| Question formulation | A specific, relevant, investigable question; independence separately recorded |
| Shared knowledge | Identifies information needed by the listener |
| Conceptual differentiation | Distinguishes related concepts and explains the distinction |
| Reflective discourse | Communicates chosen thoughts, feelings, preferences or reasons |
| Reasoning flexibility | Considers alternatives and appropriately qualifies conclusions |
| Personal agency | Identifies choices and communicates a preference with reasons |
| Strategy selection | Identifies and accesses an appropriate framework; independence recorded separately |
| Generalisation | Uses a framework with unfamiliar content or in a functional situation |

Record target/criterion, optional successful and applicable opportunities, independence, task complexity, cueing, content familiarity, presentation format and qualitative observations separately. Define opportunities before scoring; blank/not assessed is not zero. Rubric ratings remain informal proposed measures. Independence does not mean memorising a scaffold: using a visual support independently is valid.

Agreement with the clinician, personal disclosure, conformity and resource completion are explicitly excluded as success criteria. Participation/engagement remains distinct from learning or functional performance. Do not infer internal feelings or effectiveness from politeness, silence or willingness to complete a resource.

## Release status

Implemented features are technically tested on the existing branch with synthetic data. F08.2 and the full F11.2 agreement are planned, not released. The F10.2 topic bank is available; full modules remain planned. No production changes or public participant pages. Live storage still requires isolated database tests, clinical review and explicit lifting of the earlier no-production-change restriction.
