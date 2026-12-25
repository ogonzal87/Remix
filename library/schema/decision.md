# Private digest format

Use one frontmatter block per file. Use the three lowercase keys below. Double-quote each value on one line using JSON escaping so the reader needs no YAML package. Use a filename without its directory, a URL without a playback offset and the original file’s SHA-256. Older bold metadata is still supported.

Separate body fields with blank lines. Repeat the second-level heading and its fields per decision. Keep IDs unique and stable. The thesis is your reading of the source. Evidence is a paraphrase of the speaker’s account. The remaining fields are your interpretation.

Add `**Disciplines**` per decision. An interview can cover several kinds of work. Use one or two comma-separated, lowercase labels such as `product`, `brand`, `design-systems`, `interaction`, `motion`, `research`, `content` or `hospitality`. Reuse an existing label where it fits. Keep specific ideas such as semantic contrast in `**Tags**`. A discipline helps a reader notice an unexpected connection across fields. It never limits which skills can retrieve a decision.

Older notes still work. The index uses labels in the note first, then any matching ID in the same folder’s `disciplines.json`. Leave those files alone for new extractions.

```md
---
clip: "Example.md"
source: "https://www.youtube.com/watch?v=VIDEO"
sha256: "replace with the original file hash"
---

# Speaker and topic

**Coverage** What was read, missing or unverified.

**Thesis** One sentence connecting the most useful decisions.

**Terms** Explain local names that another designer would not recognize.

## source-decision · A short title describing the choice

**Evidence** [01:20](https://www.youtube.com/watch?v=VIDEO&t=80s) Explain what changed and why, including the abandoned alternative if known.

**Disciplines** interaction, motion

**Tags** problem, mechanism, constraint

**Use when** a specific constraint makes the decision useful elsewhere.

**Avoid when** a different condition changes the recommendation.

**Try** Describe a different application and an observation that could overturn it.

**Overlap** existing-id — Explain which evidence is shared.

**Compare** other-id — Explain what the other decision adds or challenges.
```

Omit Terms, Overlap or Compare if absent. Copy existing IDs from `index`. Keep the title and Use when line short enough to scan together. Put the proposed test in Try. For a timed Obsidian transcript, use the exact bold time label from the text and the same source URL with `t=` in seconds. For an article, link an exact section heading in the text to its original URL. If neither exists, report the locator gap and keep the draft out of the search directory. Compute the digest with `shasum -a 256 "$CLIP"`. Pass the draft to `python3 -B core/library.py add "$CLIP" - --personal` on standard input, or replace `-` with an external draft path. For a sandbox use an absolute `REMIX_HOME` outside the checkout.
