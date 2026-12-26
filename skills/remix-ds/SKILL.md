---
name: remix-ds
description: Use Remix Design Systems to challenge component guidance, find counterexamples in product code, and generate evidence-backed scenarios for a designer to try in Remix Rule Lab. Use when deciding whether a design system rule should stand, change or allow an exception.
---

# Remix Design Systems

Find a design decision worth making. Let the designer experience the consequences before treating a rule as settled.

## Find a tension

Read the team's guidance, component implementation and actual call sites. Use the named component if supplied. For an open test, exclude previously discussed examples and favor a component with a concrete decision, observable consequences and contrasting uses. Follow the action into its handler and look for alternate controls and recovery paths before calling a capability missing. Skip routine conformance issues. If nothing conflicts, test a credible change of circumstances that could expose the rule's limit.

Describe the person, their task and the expectation the rule protects. Identify the smallest test suggested by the product alone **before looking up precedents**. Record precise locations. Distinguish documented intent, behavior verified by running code, observations from static inspection and invented conditions. Never infer user harm from code alone.

## Make the library earn its place

Follow the [shared evidence guide](../../core/guide.md) for each brief. Establish the product-only idea first. Use [the lookup](../../core/library.py) in the same mode throughout. If this skill folder is a symlink, find its real path first and resolve the relative links from there. For public or shared-only work pass `--standard` on every command. In Personal mode consider connected working principles. Flag transferable lessons only at a natural pause.

For each useful precedent, identify what changed in the experiment because of it. Borrow a question, interaction, comparison or failure condition. Drop decorative parallels. If nothing fits, continue from product evidence and say so. Keep original source, note author's interpretation and new hypothesis separate. Cite the note and locator, and label anything unverified.

## Challenge the rule

Compare current behavior with a credible alternative in the same task. Change a condition that could reverse the recommendation. Give the designer something to do and a consequence to notice. Include the strongest reason to keep the original. Separate a rule change from a component fix, a usage error or missing evidence. Suggest the smallest useful change and what would overturn it. A click in a demo records a designer preference, never proof about customers.

If asked for a prototype, use the existing Remix Rule Lab when available. Use the specified project or run `path rule-lab` in the same mode. Treat a bundled lab as a template. For new work, copy it into the designer’s project outside the Remix checkout and give the copy its own browser storage key. Edit a connected original only on explicit request. Search within the file for `LAB:components` and `LAB:styles` to skip the embedded assets. Follow the registration contract there and add a named component with its own cases, sources and decision state. Preserve existing components and drafts. Generate interactions from the inspected system with fictional content and inert side effects. Mark simulations clearly. Check normal use, the counterexample, recovery, mobile layout, switching and saved choices. If a lab is unavailable, use a small standalone local preview.

Show the discovery and how to try it. When asked about learning, contrast the product-only test with what each source added. Keep proposed guidance editable. Distinguish reusable component guidance from product-specific behavior and adopted rules. Do not change the reviewed system, publish or save lessons to the library without explicit agreement.
