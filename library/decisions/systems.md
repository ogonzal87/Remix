# Which decisions should a system make for us?

These notes paraphrase published accounts. Timestamps refer to transcripts. We did not verify video playback.

## Start with familiar parts and leave the distinctive decision open

**Source summary** Van Dijk described the customization that Framer sections still needed after assembly. He discussed a proposed generator that would choose sections and draft their style, words and imagery. The interview gives no measured time savings. [Jorn van Dijk · 22:20–24:00](https://www.dive.club/deep-dives/jorn-van-dijk)

**Remix’s take** An assembled draft saves little work if changing its most important choice means rebuilding everything around it.

**Try** an assembled first pass with one choice that changes the whole result. Count what the designer must redo to make that change.

## Carry behavior through visual changes

**Source summary** Schirano discussed the need for guidance on motion timing and contrast in a design system used by MagicPath. [Pietro Schirano · 46:27–48:00](https://www.dive.club/deep-dives/pietro-schirano)

**Remix’s take** Two panels can look identical in a screenshot and behave differently when someone dismisses them.

**Try** changing a theme while preserving the panel’s exit behavior and focus return. Check both by interrupting it. A static comparison misses changes to the way the product works.

## Automate the repeatable adaptation

**Source summary** Evil Rabbit described how repeated resizing held up work at Vercel. Once the billboard grid settled, a tool adapted graphics to different placements. Designers took on the work of maintaining it. [Evil Rabbit · 26:52–30:00](https://www.dive.club/deep-dives/evil-rabbit)

**Remix’s take** Once the layout is predictable, the cost of handling exceptions may determine whether automation pays off.

**Try** the widest and narrowest formats first. If both retain the hierarchy, automate the middle. Track ongoing fixes. Frequent art direction at each size can erase the time saved.

## Expose the exception people keep needing

**Source summary** For smaller teams Hellmuth recommended a simple collection of numbers named by use. Recurring choices such as icon sizes could justify their own controls. Larger teams have different coordination costs. [Molly Hellmuth · 11:28–14:51](https://www.dive.club/deep-dives/molly-hellmuth)

**Remix’s take** The part people repeatedly change back is a good candidate for its own control.

**Try** coupling several style changes and watching which one people repeatedly undo. Let them pin that part. One unusual request is weak evidence for a permanent control.

## Let comprehension decide how short to go

**Source summary** Dill first preferred a short Stripe headline because it scanned quickly. Her team pointed out that the broad label could leave readers guessing what Stripe offered. They chose a fuller sentence. Dill described a judgment call. [Katie Dill · 05:00–06:00](https://www.dive.club/deep-dives/katie-dill)

**Remix’s take** A few extra words may save a visitor the effort of working out what the company sells.

**Try** two lengths with first-time visitors. After a glance, ask what they could actually do here. Your audience may understand the shorter version.

## Try the content before choosing the component

**Source summary** Mall starts workshops by asking people to put the actual content in a browser. With the words in place, the team can use its component library to try several ways of presenting the same information. [Dan Mall · Larry Swanson interview, plain text in a browser](https://ellessmedia.com/dpi/dan-mall/)

**Remix’s take** Real content can reveal which differences between items people need to compare.

**Try** showing the same six campaign decisions as cards and as a table. Ask someone which campaign needs attention and why. Repeat with a long explanation. A layout that wins with six short labels may bury the one exception that matters.

## Share the behavior across platforms

**Source summary** Curtis describes a team that might rebuild a button to avoid importing a whole stylesheet. He explains how a shared design specification can support separate implementations. [Nathan Curtis · SpoolCast, the cost of importing one button](https://archive.uie.com/brainsparks/2015/09/09/nathan-curtis-building-scalable-design-systems-and-style-guides/)

**Remix’s take** Two platforms can share a promise about what happens after approval while using different controls.

**Try** giving web and mobile teams a common promise for approval. One press schedules the campaign once, and both views show the result. Let each team choose its control. Interrupt the connection on both devices. A common label can hide different retry behavior.

## Build the part others cannot finish themselves

**Source summary** Aravena saw families enlarging small homes after moving in. His team designed a structure that could accommodate the larger home and spent the initial budget on work families would struggle to do themselves. [Alejandro Aravena · Alain Elkann interview, the housing subsidy and the frame](https://www.alainelkanninterviews.com/alejandro-aravena/)

**Remix’s take** A shared component should handle the parts that individual teams would find hardest to get right on their own.

**Try** building focus management, keyboard dismissal and focus return into a shared dialog. Leave teams room to write the decision in their own words. Give a new team a real task. If they must write custom code for an accessible title, the system left them the wrong work.
