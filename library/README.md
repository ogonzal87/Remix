# Design Precedents

All three design skills read the same index. The shared lookup builds it on demand from the **57 shared notes** in [decisions](decisions/). Personal mode adds private digests from a separate workspace. The index is built in memory for each lookup. A row ends in `shared` or `private`.

## Whose idea is it?

Each heading names a lesson Remix draws from the material. **Source summary** paraphrases the linked account. **Remix’s take** explains how we think the decision might apply elsewhere. **Try** describes an experiment we propose. Its outcome is still an open question.

For example, [Danny Meyer describes how restaurant staff make amends](decisions/revision.md#give-people-something-back-after-a-failure). Applying that idea to a failed image upload is our suggestion. If you share the example, credit Meyer for the hospitality practice and Remix for the upload experiment.

## Find a decision

Each decision can carry one or two discipline tags such as `brand`, `interaction` or `motion`. Start with the problem. Then use the tags to look beyond your own field. Keep a connection only if it changes what you would try.

Distill records disciplines alongside each new decision. Older entries can use a `disciplines.json` file in their own folder, keyed by decision ID. Untagged entries remain searchable. Repeated accounts of one event count as one source.

From the repository root, try the same lookup the skills use.

```sh
python3 -B core/library.py index --standard
python3 -B core/library.py show revision/give-people-something-back-after-a-failure --standard
```

The first 45 shared notes draw on 30 Dive Club interviews. Another 12 draw on published interviews and features across six fields. Each connects a decision to its source, a way to try it and a reason to question it. A transcript can locate a discussion. Verifying what happened on screen requires viewing the interaction.

| What are you deciding? | Start with |
| --- | --- |
| [How can we get past the obvious idea?](decisions/unexpected.md) | Andy Allen on breaking a taste preference, Maheen Sohail on preserving a child’s drawing |
| [How can people steer AI while they think?](decisions/voice.md) | Geoffrey Litt on pointing, Henry Modisett on starting a voice turn |
| [What should a correction change?](decisions/revision.md) | Vitaly Friedman on local edits, Emmet Connolly on testing new instructions |
| [What needs to work under someone’s thumb?](decisions/feel.md) | Janum Trivedi on interruptions, Gavin Nelson on hidden gestures |
| [Which decisions belong in the system?](decisions/systems.md) | Evil Rabbit on repeated adaptations, Molly Hellmuth on exceptions |
| [Where should we start?](decisions/first-test.md) | Sam Stephenson on the last real occasion, Jenny Wen on open questions |
| [Where should attention go?](decisions/attention.md) | Timing, volume and the next action |
| [What should stay stable?](decisions/control.md) | Authorship, memory and control |
| [What gives an interaction character?](decisions/character.md) | Identity, anticipation and relationships |

The [digest format](schema/decision.md) describes how to add personal notes. The shared Markdown sections keep their original IDs, derived from filenames and headings. Preserve those IDs when editing. Private digests have explicit IDs. [Installation and scope](../README.md) explain how to select a library.

## Ideas from six fields

The suggestions in this table are Remix’s interpretations. Follow a name to read the source summary and see how to test the idea.

| Field | First example | Second example |
| --- | --- | --- |
| Design systems | Try the content before choosing the component. [Dan Mall](decisions/systems.md#try-the-content-before-choosing-the-component) | Share the behavior across platforms. [Nathan Curtis](decisions/systems.md#share-the-behavior-across-platforms) |
| Architecture | Distinguish passing through from staying. [Jan Gehl](decisions/attention.md#distinguish-passing-through-from-staying) | Build the part others cannot finish themselves. [Alejandro Aravena](decisions/systems.md#build-the-part-others-cannot-finish-themselves) |
| Psychology | Preserve the first reaction before the group weighs in. [Elizabeth Loftus](decisions/revision.md#preserve-the-first-reaction-before-the-group-weighs-in) | Make removing a step a real option. [Gabrielle Adams](decisions/unexpected.md#make-removing-a-step-a-real-option) |
| Hospitality | Trade sides before choosing a compromise. [Will Guidara](decisions/unexpected.md#trade-sides-before-choosing-a-compromise) | Give people something back after a failure. [Danny Meyer](decisions/revision.md#give-people-something-back-after-a-failure) |
| Branding | Check who gets credit for a memorable campaign. [Paula Scher](decisions/character.md#check-who-gets-credit-for-a-memorable-campaign) | Find an identity in a familiar practice. [Michael Bierut](decisions/character.md#find-an-identity-in-a-familiar-practice) |
| Industrial design | Let people change the movement and keep the result. [Vivek Gohil and Chris Kujawski](decisions/feel.md#let-people-change-the-movement-and-keep-the-result) | Separate the first skill from the next one. [Ryan McFarland](decisions/first-test.md#separate-the-first-skill-from-the-next-one) |

## Reuse the notes

The original summaries and experiments are available under [CC BY 4.0](../LICENSES/CC-BY-4.0.txt). Follow the source links for the creators’ own accounts. See [attribution and exclusions](../NOTICE.md).
