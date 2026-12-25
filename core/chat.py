"""Build one shareable file for chat apps that cannot read the Remix folder."""
from pathlib import Path
import re

import workspace as ws

DEST = ws.ROOT / "chat" / "remix.md"
INTRO = """# Remix for chat apps

You have the Remix skills, the evidence guide and the shared library in this one file. Use the skill the person names. If they name none, choose the closest match and say which one you chose. Start when they give you a brief. Do not summarize this file.

This is a Standard session. You have no Remix scripts, private library or connected tools here. Wherever a skill tells you to run a lookup, read the matching section below. Wherever it saves to a private library, show the result in chat and say it was not saved. If you cannot build a working prototype here, describe the interaction instead.

The skills and guide use the MIT license. The library uses [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Credit Remix contributors and link to the [project](https://github.com/ogonzal87/Remix) when you share it.
"""


def section(path, title):
    text = path.read_text(encoding="utf-8")
    if text.startswith("---\n"):
        text = text.split("\n---\n", 1)[1]
    text = re.sub(r"\A\s*# .+\n", "", text)
    # Files beside this one do not travel with it. Keep web links and drop local ones.
    text = re.sub(r"\[([^\]]+)\]\((?![a-z]+:)[^)]+\)", r"\1", text)
    # Nest every heading below the section title.
    text = re.sub(r"^(#+ )", r"#\1", text, flags=re.M)
    return f"## {title}\n\n{text.strip()}\n"


def build():
    parts = [INTRO]
    parts += [section(ws.ROOT / "skills" / name / "SKILL.md", "Skill: " + name) for name in ws.SKILLS]
    parts.append(section(ws.ROOT / "core/guide.md", "Evidence guide"))
    parts.append(section(ws.ROOT / "library/schema/decision.md", "Digest format"))
    parts += [section(path, "Library: " + path.stem) for path in sorted(ws.SHARED.glob("*.md"))]
    return "\n".join(parts)


if __name__ == "__main__":
    DEST.parent.mkdir(exist_ok=True)
    DEST.write_text(build(), encoding="utf-8")
    print("Wrote", DEST.relative_to(ws.ROOT))
