# What we tried

These examples document the design process. The four skills run independently of the demos. The demos use Postpetal, a fictional campaign planner, and Odd Cup Studio, a fictional pottery business.

## Pottery studio

A studio owner wants to correct a post without writing a brief. In the [pottery demo](https://ogonzal87.github.io/Remix/pottery-studio/), the owner can approve the marketer’s recommendation, or open **Mixing Desk**. Pin the mug, try a quieter direction and decide whether to carry it into the next campaign. The demo uses prepared examples and local state.

**Why a slider and a pin?** [Josh Puckett](../library/decisions/control.md#give-people-control-over-the-effect-they-care-about) connected three controls so someone could explore a range in one gesture. In [Ableton Live](https://www.ableton.com/en/live-manual/12/the-mixer/), a track can stay outside a crossfade. The design bet is that people can recognize a better direction and protect the part they already like.

## Who decides what’s good?

Each design skill asks the agent to recommend an idea and explain the trade-off. Curation already shapes that recommendation. The library reflects whose work we save, what we notice and which examples the agent retrieves. Ten designers repeating an idea can still share the same blind spot.

For example, [Katie Dill’s team at Stripe](../library/decisions/systems.md#let-comprehension-decide-how-short-to-go) chose a longer headline when a shorter one left the offer unclear. The transferable question is whether a visitor understands the offer. Copying the word count would lose the lesson.

The aim is to make three judgments visible when they matter.

- **What happened?** Keep the source, the circumstances and any observed outcome together. A designer’s account can explain a choice even when the effect is unknown.
- **What would we try here?** The agent should take a position, compare it with the simplest credible alternative and name what would change its mind. Customer evidence and the team’s commitments carry more weight than a famous example.
- **What should become a default?** The team decides what carries forward. Keep the reason, a case where the choice breaks and a way to check it. One person’s preference can stay local.

In Personal mode, all three design skills can consult one connected private note across projects. At the start of a brief, Remix checks the working principles you’ve shared and tests relevant ones against the brief. Ask “What did you borrow from me?” to see which preference influenced the idea and where the agent made its own call.

During a session, Remix can flag a recurring choice at a natural pause. “Keep the mug in this ad” applies to that draft. “Let me protect one detail while I explore” might travel to other projects. You decide what gets saved. The skill runs when invoked and leaves private notes out of the public library.

## Remix Design Systems

The [Remix Design Systems skill](../skills/remix-ds/SKILL.md) reads a component’s guidance, implementation and uses. Ask the agent to find a decision worth testing and build a small experiment. [Rule Lab](https://ogonzal87.github.io/Remix/rule-lab/) is an optional companion prototype where the designer can compare versions, see what inspired each test and draft guidance. The team decides what to adopt.

> $remix-ds Find a component we haven’t discussed. Challenge one assumption in a working prototype. Show what the code suggested first and what the library changed.

**Can I stop just one post?** In the Switch simulation, the owner wants to change one scheduled post. [Vitaly Friedman’s recipe discussion](../library/decisions/revision.md#change-the-part-that-is-wrong) suggested changing just one item. Compare a Stop action in a task menu with a visible shortcut. [Alex Cornell’s work on Muse](../library/decisions/control.md#put-recent-activity-next-to-current-status) inspired a second test. Return after a post has gone live and check whether you can tell what switching off can still prevent.

**Should every campaign have a prominent approval button?** Imagine a product reserves a bright button for the primary action. Its validator counts those buttons per source file. Consider two hypothetical cases.

| Try this | What the check could miss | What I’d recommend |
| --- | --- | --- |
| Render the same campaign row six times. | One button in the file becomes six competing actions on screen. | Give each row a quieter review action. Reserve the primary treatment for approval once the owner opens a campaign. |
| Put a draft and its confirmation in the same file. Only one is visible at a time. | Two buttons in the file can trigger a warning even when each screen has one. | Keep the hierarchy. Check each visible state before asking anyone to change the design. |

The team could compare both states and decide whether to update the component guidance, improve the check or leave the decision to a designer. Then try an unfamiliar screen. Can another designer or agent apply the principle and recognize the exception without the original author explaining it?

## What Remix borrows from DOS

These three sketches show how ideas from a separate design workflow called the Design Operating System can change the pottery studio experience. They’re proposals for a future version.

**Borrow someone’s judgment.** Imagine a marketer you can call any time. Ask Rue “Should we discount Friday’s class?” If Rue sees one open seat and three people on the waitlist, he can suggest inviting the next person at full price. If he can’t see bookings, he should say what he needs to check. The owner can think out loud without changing a price or sending an invitation.

**Borrow a physical action.** You carry a paint sample from room to room before choosing a color. What if you could try the style of Friday’s poster on next week’s date-night invitation before deciding whether to reuse it? Let the owner preview the second poster, then decide. The current demo makes that choice first.

**Change one fact and play it again.** “Skip discounts this week” and “We never discount” produce the same poster today. Next week, with plenty of seats available, only one instruction still applies. Ask someone what they expect Rue to do before showing the next draft.

## Explore out loud

Try dictating this to the chat tool you already use. Remix receives the text. It needs a selection or shared image to know where you are pointing.

> $remix-product bananas I need to help a shop owner react to a draft. What if we threw out the editor? Wait, keep the ad in view. Give me three strange ways they could respond.

One experiment to try is **acting out the interface**. Say “I slide left, the photo changes. Wait, I liked the mug. Back one. Just change the words.” Remix can turn that hesitation into an idea for a control. It could offer to keep the photo the moment you reverse direction. Test whether the offer helps or just interrupts someone comparing options. This is a proposed variation on the existing pin.

Bananas is an optional way to explore. Pick a direction and say “build just that moment” to try it. You can also ask “where did that come from?” or “show me the original interaction.” A surprising idea can be original, borrowed or a combination. Ask for the distinction.

## How the pieces fit together

Here’s how a product design project can use the library. The designer can start with a question or bring an existing research brief.

```text
       DOS                    Second Brain
         ↓                         ↓
     Discovery               Remix Distill
         ↓                         ↓
     UX Scoping            Design Precedents
         ↓                         ↓
    Design Brief          Relevant decisions
         └───────────┬─────────────┘
                     ↓
           Remix Product Design
                     ↓
            Creative Exploration
                     ↓
            Working Prototypes
                     ↓
             Test & Evaluate
```

**Customer research establishes what matters. Design knowledge expands how we might address it.**

| Component | Role |
| --- | --- |
| Design Operating System (DOS) | Optional research and scoping turn customer evidence into a brief covering the people, their jobs to be done, scope, and open questions. |
| Second Brain | The private collection of original clips, articles, and examples saved in Obsidian. |
| Design Precedents | Short notes organized by design problem. Each captures a decision, its rationale, alternatives, limits, and links to the evidence. |
| Remix Product Design | The design partner that uses the brief and relevant notes to explore different ways to solve the problem. |

## From a clip to a prototype

1. **Save** something interesting. No explanation required.
2. **Distill** new clips on request. Keep the designer’s account, observed behavior, and our interpretation separate.
3. **Design** from a brief or a question. If the collection has no useful match, keep exploring.
4. **Try** the prototypes before seeing who inspired them. Ask for the source or another application only when curious.
5. **Test** the chosen direction against the customer’s circumstances. Add lessons back to Design Precedents with the designer’s approval.

This diagram shows one personal workflow. Start with the brief and shared library alone or connect your own collection. Both approaches use the same installed skills.

## What changed

In an early experiment about family stories, both approaches converged on the same details. The designer found them too similar. An early workspace prototype also asked the designer to learn a new interface. We moved exploration back into conversation and widened the search before choosing what to build. The pottery demo is one promising result. We have yet to measure whether Remix improves the work or saves time.

[Back to Remix](../README.md)
