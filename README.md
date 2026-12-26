# Remix

**Remix is an experiment: a creative partner for product designers.**

It connects ideas from a [curated library of real design decisions](library/README.md) to the problems you're solving. Explore different approaches, challenge assumptions, and discover possibilities you might otherwise overlook.

> My Second Brain is getting smarter. Am I?

I kept saving interviews, articles and examples from designers I admired. I rarely went back to them when I had a design decision to make. The AI agents I worked with had no way to use them either.

I built [Remix Product Design](skills/remix-product/SKILL.md) to bring those ideas into the conversation while I work. It draws on decisions from people who faced similar constraints, sometimes in a different field. Ask what inspired an idea and where the analogy breaks.

Give `remix-product` an open-ended problem. By default, it explores **three possible explanations** and shows what using each proposed product would feel like. If research has settled the problem or you’ve chosen a direction, Remix skips reframing unless you ask.

## Try Remix before installing

[Open the demo gallery](https://ogonzal87.github.io/Remix/) or choose a demo below. All three run in your browser without an account. They use fictional campaigns for **Postpetal** and **Odd Cup Studio**. You can try approvals without publishing anything. For offline use, open the HTML files from a local copy of the repository.

| Live demo | What to try | Local file |
| --- | --- | --- |
| [Pottery Studio](https://ogonzal87.github.io/Remix/pottery-studio/) | Open **Mixing Desk**, pin the photo and move the slider. See what carries into a second campaign. | [HTML](experiments/pottery-studio/index.html) |
| [Brand Studio](https://ogonzal87.github.io/Remix/brand-studio/) | Adjust a dial and see the same direction across six formats. Try it on a seventh. | [HTML](tools/brand-studio/index.html) |
| [Rule Lab](https://ogonzal87.github.io/Remix/rule-lab/#button) | Open **Review queue**. Compare the number of highlighted actions on screen with the file check. | [HTML](tools/rule-lab/index.html) |

For a private project, work in a separate folder. Keep client examples and exports out of the Remix checkout. The [design notes](experiments/README.md) explain which decisions inspired these examples.

## Use it with your AI

Remix isn’t tied to one provider. Pick the row that matches how you work.

| You use | Set up | Start with |
| --- | --- | --- |
| Codex | Run the installer below. | `$remix-product` |
| Claude Code | Run the installer below. | `/remix-product` |
| Grok Build | Run the installer below. | `/remix-product` |
| Gemini CLI | Run the installer below. | “Use remix-product” |
| Another agent that reads `SKILL.md` folders | Run the installer with `--skills-dir "/path/to/its/skills"`. | Name the skill |
| ChatGPT, Claude, Grok, Gemini or another chat app | Attach [chat/remix.md](chat/remix.md) to a conversation or project. No installation. | “Use remix-product” |

The chat file holds all four skills and the shared library. It has no private library or lookup script, and Distill shows its result without saving it. The examples below name the skill in plain words, which works everywhere.

## Install for coding agents

Start with the complete Remix folder. Keep it where you want the installation to live. The installer links all four skills to this copy so you can update them together. Installing individual skill folders would leave out the shared lookup. Use Python 3.9 or newer on a system that supports directory symlinks. The installation has been tested on macOS. No package download, private vault, dedicated API key or server is required by the toolkit. You still need an AI agent to use the skills in conversation.

From the folder containing `install.py`, run these commands.

```sh
python3 -B install.py
python3 -B core/library.py status
```

On a new installation expect `standard | 57 shared | 0 private | 57 total`. Open a fresh conversation in your agent. If your current session still shows the old list, restart the client.

> Use remix-product. After six apartment tours, a couple’s photos blur together. They remember the prettiest kitchen but disagree about which place would work best for their daily routines. How could we help?

Here are three directions that brief could take.

- **What did we forget?** A voice journal plays back the couple’s first impressions alongside their photos.
- **What can’t a tour tell us?** A neighborhood trial lets them plan a weeknight commute, meet at the front door and shop for dinner.
- **What do we both want?** A guided conversation asks each partner to defend the other’s favorite. They discover they both want to be home in time to cook together and change their search.

Try asking “Where did the second idea come from?” or narrow the task with “We chose the commute idea. Design the first five minutes.”

## Which skill should I use?

| Skill | When to use it | A question you can ask |
| --- | --- | --- |
| [Product Design](skills/remix-product/SKILL.md) · `remix-product` | Explore a user problem, compare workflows and choose what to prototype. | How could a founder ask for a revision without writing a design brief? |
| [Brand](skills/remix-brand/SKILL.md) · `remix-brand` | Turn a message into distinct visual ideas and test whether the direction holds across formats. | How could the offer stand out on a poster and still feel like us in a newsletter? |
| [Design Systems](skills/remix-ds/SKILL.md) · `remix-ds` | Inspect a component in use and test where its rule holds or needs an exception. | Should every draft in the queue have a prominent Approve button? |
| [Distill](skills/remix-distill/SKILL.md) · `remix-distill` | Add transferable decisions from a source you select to the [knowledge library](library/README.md). | What did this designer try, why did they change it and where would it fail? |

The [optional tools](tools/README.md) let you try a visual direction or a component rule. The skills work without them. [Design experiments](experiments/README.md) explain how an interview influenced a decision.

## Make it yours

Ask “Use only the public Remix library for this brief” whenever you want a Standard run.

**Standard** uses the [shared library](library/README.md) alone. **Personal** adds your digests, optional design principles and connected tools. To compare ideas independently, start a fresh conversation for each run.

To build your own collection, run this once from the Remix folder.

```sh
python3 -B install.py --personal
```

> Use remix-distill. Read the attached interview. Save useful decisions in my private library. Tell me which ones could change my next design and where they might fail.

Provide a source file with its original URL and labeled timestamps or Markdown headings. Distill checks the [digest](library/schema/decision.md) against that file before saving. A new decision appears on the next Personal lookup. If you supply only an image or a link without verifiable passages, you can still discuss it. Saving a clip never means you endorse it.

### Connect existing notes

This step is optional. Give the installer the paths you want to use. Supply either option or both. Your files stay where they are.

```sh
python3 -B install.py --personal --inbox "/path/to/clips" --judgment "/path/to/principles.md"
```

The note and inbox must live outside the Remix checkout. The reader uses the text below a heading called **Working principles** until the next heading. Start each principle with a bold phrase, followed by its reasoning or an exception.

```md
## Working principles

**Let people protect a detail while exploring.** Test whether the detail still works in a new format.
```

All three design skills can consult these principles. Ask “What did you borrow from me?” to distinguish your preferences from other people’s decisions and the agent’s interpretation. Distill keeps personal judgment separate from evidence.

To see the headings Remix can use, run `python3 -B core/library.py principles`. Use `python3 -B core/library.py principles 1` to read the first passage. These commands print personal guidance only in Personal mode.

### Verify the scope

```sh
python3 -B core/library.py status
python3 -B core/library.py index --standard
python3 -B core/library.py show revision/give-people-something-back-after-a-failure --standard
python3 -B core/library.py find "approval" --standard
```

Pass `--standard` or `--personal` after a command for one lookup. Run `python3 -B install.py --standard` to change the default without deleting your library. Run `python3 -B install.py --personal` to switch back. Standard skips personal notes, inboxes and tool settings. It cannot erase information already shared with an agent.

## Where things live

| Location | What belongs there |
| --- | --- |
| [library/](library/README.md) | Shared decisions, source links, disciplines and the digest format. |
| [core/](core/guide.md) | One lookup and one set of rules for applying evidence across skills. |
| [skills/](skills/) | Product Design, Brand, Design Systems and Distill. |
| [chat/](chat/remix.md) | One generated file for chat apps. |
| [tools/](tools/README.md) | Brand Studio and Rule Lab, plus instructions for connecting your own copies. |
| [experiments/](experiments/README.md) | Examples of how we test the idea. |
| `~/.remix/` | Your own `library/` and `settings.json`. This workspace lives outside the checkout. |

The installer links the skills into `~/.agents/skills/`, which Codex, Grok Build and Gemini CLI read, and `~/.claude/skills/` for Claude Code. You can set `CLAUDE_CONFIG_DIR` and `REMIX_HOME` to absolute paths before installing. Keep those environment variables consistent when you run Remix. A different person can use the same checkout with their own home directory.

Lookup runs locally. In Personal mode the agent can see private summaries and the passages it requests. Use Standard for public demos. Keep private drafts, source files and personal settings outside the checkout. Back up your private workspace and original notes separately.

## Update and verify

If you used a previous development version, keep the original digests until you have verified the new library. The installer never imports a previous collection automatically. For an existing collection of Remix digests, copy the Markdown files and any `disciplines.json` into an empty private `library/` with a backup first. Then check `status` and compare IDs.

Update the complete checkout in place and rerun `python3 -B install.py`. Existing links and personal settings are preserved. Links an earlier version made in `~/.codex/skills/` move to the shared folder. If a different skill already occupies a destination, the installer stops before creating any links. Inspect the conflict and move only the old link aside if switching checkouts. Use `--disconnect judgment` or `--disconnect inbox` to forget a path without changing the original.

After changing a skill, the guide or the shared library, run `python3 -B core/chat.py` to rebuild the chat file.

Run `python3 -B -m unittest discover -s tests -v` from this folder to exercise a fresh installation, isolated libraries and updates using fictional data.

## What earns the Remix name?

**A Remix tool should help you decide which parts of someone else’s solution fit your own problem.** You can question the original choice, try an alternative and compare the results. My hope is that this practice helps designers sharpen their judgment over time.

[Explore six fields](library/README.md#ideas-from-six-fields) · [Who decides what’s good?](experiments/README.md#who-decides-whats-good) · [Design systems example](experiments/README.md#remix-design-systems)

## Reuse

The original software, skills and demo code use the [MIT license](LICENSE). The shared decision notes, their index metadata and the four READMEs use [CC BY 4.0](LICENSES/CC-BY-4.0.txt). See [credits and scope](NOTICE.md) for attribution, font and photograph licenses, and third-party exclusions.
