"""Look up Remix decisions and validate imports to the private workspace."""
import argparse
from collections import Counter
from dataclasses import dataclass
from hashlib import sha256
import json
from math import log
from pathlib import Path
import re
import sys
import tempfile
import os

import workspace as ws

FIELDS = ("Evidence", "Tags", "Use when", "Avoid when", "Try")
STOP = set("""a an and are as at be been but by can could did do does for from had has
have how i if in into is it its like me my of on one or our out own should so that
the their them they this to up us was we what when which who why will with would
you your someone something get every see all there were then than about""".split())


def require(condition, message):
    if not condition:
        raise ValueError(message)


def fields(body):
    pairs = re.findall(r"^\*\*([^*\n]+)\*\* (.+)$", body, re.M)
    require(len(dict(pairs)) == len(pairs), "Repeated field in " + body[:65])
    return {k: v.strip() for k, v in pairs}


def digest_meta(header):
    """New digests use three quoted YAML scalars. Older bold metadata still works."""
    if not header.startswith("---\n"):
        return fields(header)
    block, end, rest = header[4:].partition("\n---\n")
    require(end, "Unclosed digest frontmatter")
    meta = fields(rest)
    for line in block.splitlines():
        if not line.strip():
            continue
        key, _, raw = line.partition(":")
        name = {"clip": "Clip", "source": "Source", "sha256": "SHA256"}.get(key)
        require(name and name not in meta, "Unknown or repeated frontmatter key " + key)
        try:
            value = json.loads(raw.strip())
        except json.JSONDecodeError as exc:
            raise ValueError(f"Use a double-quoted value for {key}") from exc
        require(isinstance(value, str) and len(value.splitlines()) == 1, "Expected a quoted string for " + key)
        meta[name] = value
    return meta


def terms(text):
    text = re.sub(r"https?://\S+", "", text.lower())
    return {s[:-1] if len(s) > 4 and s.endswith("s") and not s.endswith(("ss", "us", "is")) else s
            for s in re.findall(r"[a-z0-9]+", text) if s not in STOP and len(s) > 1}


@dataclass
class Note:
    key: str
    title: str
    body: str
    source: str
    data: dict
    disciplines: tuple = ()

    @property
    def origin(self):
        return "private" if self.data else "shared"

    def preview(self):
        # Preserve the distinction between a condition for reuse and a suggested exercise.
        when = (self.data or fields(self.body)).get("Use when")
        if when:
            cue = "When " + when
        else:
            example = self.body.partition("**Try**")[2].strip().split("\n")[0]
            first = re.split(r'(?<=[.!?])\s+|(?<=[.!?][”’"])\s+', example, maxsplit=1)[0]
            cue = "Try " + first if first else ""
        if len(cue) > 165:
            cue = cue[:165].rsplit(" ", 1)[0] + "…"
        row = f"{self.key} | {self.title} | {cue}".rstrip(" |")
        return row + (" | " + ", ".join(self.disciplines) if self.disciplines else "")

    def weights(self):
        if self.data:
            focus = self.data["Tags"] + " " + self.data["Use when"]
            detail = self.data["Evidence"]
        else:
            detail, _, focus = self.body.partition("**Try**")
            # Repeated labels should never make every note match a search.
            detail = re.sub(r"^\*\*[^*\n]+\*\* ", "", detail, flags=re.M)
        counts = Counter(terms(detail))
        counts.update({w: 2 for w in terms(focus)})
        counts.update({w: 3 for w in terms(self.title)})
        counts.update(terms(" ".join(self.disciplines)))
        return counts


def check_clip(header, raw, clip, notes):
    require(sha256(raw).hexdigest() == header["SHA256"], "Clip hash changed. Recheck source.")
    text = raw.decode("utf-8-sig")
    require(clip.name == header["Clip"], "Wrong clip filename")
    require(header["Source"] in text, "Source URL absent from clip")
    stamps = set(re.findall(r"^\*\*(\d+:\d\d(?::\d\d)?)\*\*", text, re.M))
    total = 0
    for n in notes:
        evidence = n.data["Evidence"]
        links = re.findall(r"\[([^\]]+)\]\(([^)]+)\)", evidence)
        require(links and len(links) == evidence.count("]("), n.key + " needs a locator")
        for label, url in links:
            base = header["Source"]
            if stamps:
                require(label in stamps, f"{n.key} time {label} absent from transcript")
                seconds = 0
                for part in label.split(":"):
                    seconds = seconds * 60 + int(part)
                expected = base + ("&" if "?" in base else "?") + f"t={seconds}s"
                require(url == expected, f"{n.key} wrong link for {label}")
            else:
                headings = re.findall(r"^#{1,6} (.+)$", text, re.M)
                require(label in headings and url.split("#")[0] == base, n.key + " invalid heading")
            total += 1
    print(f"{clip.name} · {len(notes)} decisions · {total} locators · hash and links match")


def existing_disciplines(directory):
    # The original notes stay byte-for-byte intact. New decisions carry their own tags.
    path = directory / "disciplines.json"
    require(not path.is_symlink(), "Linked discipline maps are unsupported.")
    if not path.is_file():
        return {}
    tags = json.loads(path.read_text(encoding="utf-8"))
    require(isinstance(tags, dict), f"Expected a mapping in {path}")
    return tags


def read_library(mode, clip=None, draft=None):
    notes = {}
    seen_clips = set()
    seen_sources = set()

    def add(note, defaults):
        require(note.key not in notes, "Duplicate ID " + note.key)
        inline = (note.data or fields(note.body)).get("Disciplines", "")
        tags = inline.split(",") if inline else defaults.get(note.key, [])
        require(isinstance(tags, list) and all(isinstance(t, str) for t in tags),
                f"Invalid disciplines for {note.key}")
        note.disciplines = tuple(dict.fromkeys(t.strip().lower() for t in tags if t.strip()))
        notes[note.key] = note

    require(ws.ROOT in ws.SHARED.resolve().parents, "Shared library must be inside the checkout.")
    shared = existing_disciplines(ws.SHARED)
    for path in sorted(ws.SHARED.glob("*.md")):
        require(not path.is_symlink(), "Expected regular shared notes.")
        for section in re.split(r"^## ", path.read_text(encoding="utf-8"), flags=re.M)[1:]:
            title, _, body = section.strip().partition("\n")
            slug = re.sub("[^a-z0-9]+", "-", title.lower().replace("’", "").replace("'", "")).strip("-")
            add(Note(path.stem + "/" + slug, title, body.strip(), path.name, {}), shared)
    require(notes, "Missing shared decisions. Install from the complete Remix folder.")
    if mode == "standard":
        require(clip is None and draft is None, "Import and verification require Personal mode.")
        return notes

    folder = ws.private_dir()
    private = existing_disciplines(folder)

    def digest(name, text):
        header, *sections = re.split(r"^## ", text, flags=re.M)
        meta = digest_meta(header)
        for k in ("Source", "Clip", "SHA256", "Thesis"):
            require(meta.get(k), f"{name} missing {k}")
        require(sections, f"No decisions in {name}")
        require(meta["Clip"] == Path(meta["Clip"]).name, "Use a clip filename without its directory.")
        require(meta["Clip"] not in seen_clips, "Duplicate clip. Existing decisions were kept.")
        seen_clips.add(meta["Clip"])
        group = []
        for section in sections:
            line, _, body = section.strip().partition("\n")
            key, sep, title = line.partition(" · ")
            require(sep and title and re.fullmatch("[a-z0-9-]+", key), "Invalid heading " + line)
            data = fields(body)
            for k in FIELDS:
                require(data.get(k), f"{key} missing {k}")
            note = Note(key, title, body.strip(), meta["Clip"], data)
            add(note, private)
            group.append(note)
        return meta, group

    selected = None
    for path in sorted(folder.glob("*.md")):
        require(not path.is_symlink(), "Expected regular private digests.")
        meta, group = digest(path.name, path.read_text(encoding="utf-8"))
        seen_sources.add(meta["Source"])
        if clip and clip.name == meta["Clip"]:
            selected = meta, group
    if draft is not None:
        selected = digest("new digest", draft)
        meta, group = selected
        require(all(1 <= len(n.disciplines) <= 2 for n in group),
                "Give each new decision one or two disciplines.")
        require(meta["Source"] not in seen_sources,
                "This source already has a private digest. Review it before adding another.")
    if clip:
        require(selected, "No matching digest for this clip.")
        check_clip(selected[0], clip.read_bytes(), clip, selected[1])
        for n in notes.values():
            for kind in ("Overlap", "Compare"):
                if kind in n.data:
                    other, _, why = n.data[kind].partition(" — ")
                    require(other in notes and other != n.key and why, f"{n.key} invalid {kind} {other}")
                    if kind == "Overlap":
                        links = re.findall(r"\]\(([^)]+)\)", n.data["Evidence"])
                        require(any(re.split(r"[?&]t=|#", url)[0] in notes[other].body for url in links),
                                f"{n.key} overlap does not share a source")
    return notes


def save_digest(draft):
    # Validate the exact bytes in memory first. A hard link cannot replace an existing file.
    match = re.search(r"^## ([a-z0-9-]+) · ", draft, re.M)
    require(match, "Give the first decision a valid heading.")
    key = match.group(1)
    folder = ws.ensure_library()
    dest = folder / (key + ".md")
    fd, tmp = tempfile.mkstemp(dir=folder)
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as stream:
            stream.write(draft)
        os.link(tmp, dest)
    finally:
        Path(tmp).unlink(missing_ok=True)
    print("Saved private digest", dest.name)


def principles(settings, numbers):
    path = ws.connection(settings, "judgment")
    if not path:
        print("No working principles connected in this mode.")
        return
    text = path.read_text(encoding="utf-8")
    header = re.search(r"^#{1,6}\s+Working principles[ \t]*$", text, re.M | re.I)
    require(header, "Add a Markdown heading called Working principles to the connected note.")
    block = re.split(r"^#{1,6}\s", text[header.end():], maxsplit=1, flags=re.M)[0]
    items = re.split(r"(?m)^(?=\*\*[^*\n]+\*\*)", block.strip())
    items = [v.strip() for v in items if v.strip().startswith("**")]
    require(items, "Begin each working principle with a bold phrase.")
    require(all(1 <= n <= len(items) for n in numbers), "Unknown principle number.")
    for i, item in enumerate(items, 1):
        if not numbers:
            print(i, item.split("**")[1])
        elif i in numbers:
            print(i, item)


def find(notes, query, limit):
    # Rank shared cues by rarity. The agent checks applicability against the full source.
    index = {key: n.weights() for key, n in notes.items()}
    count = Counter(w for row in index.values() for w in row)
    hits = []
    words = terms(query)
    for key, row in index.items():
        common = words.intersection(row)
        if common:
            score = sum(log((1 + len(index)) / count[w]) * (1 + log(row[w])) for w in sorted(common))
            hits.append((-score, key, common))
    if not hits:
        print("No matching terms. Continue without a precedent.")
    for _, key, common in sorted(hits)[:limit]:
        n = notes[key]
        print(f"[{n.origin}] {key} · {n.title} [{', '.join(sorted(common))}]")
        if n.disciplines:
            print("  Disciplines", ", ".join(n.disciplines))
        for label in ("Use when", "Avoid when", "Overlap", "Compare"):
            if label in n.data:
                print(" ", label, n.data[label])


def main():
    p = argparse.ArgumentParser(description=__doc__)
    sub = p.add_subparsers(dest="action", required=True)
    for command, help_text in (
        ("status", "Count decisions and check optional connections"),
        ("index", "Print all cues in this mode"),
        ("show", "Read decisions by ID"),
        ("find", "Look up a term"),
        ("principles", "List authorized headings or read selected principles"),
        ("path", "Locate a connected inbox or optional tool"),
        ("check", "Verify the local digest of a selected clip"),
        ("add", "Validate and save one new digest from a file or stdin"),
    ):
        cmd = sub.add_parser(command, help=help_text)
        modes = cmd.add_mutually_exclusive_group()
        modes.add_argument("--standard", "--legacy-only", dest="mode", action="store_const",
                           const="standard", help="Use shared decisions only")
        modes.add_argument("--personal", dest="mode", action="store_const", const="personal",
                           help="Include this user's local library and connected resources")
        if command == "find":
            cmd.add_argument("query")
            cmd.add_argument("--limit", type=int, default=3)
        if command == "show":
            cmd.add_argument("ids", nargs="+")
        if command == "principles":
            cmd.add_argument("numbers", nargs="*", type=int)
        if command == "path":
            cmd.add_argument("key", choices=["inbox", "rule-lab", "brand-studio"])
        if command in ("check", "add"):
            cmd.add_argument("clip", type=Path)
        if command == "add":
            cmd.add_argument("digest", help="Path to a draft or - for stdin")
    args = p.parse_args()
    try:
        settings = ws.active_settings(args.mode)
        mode = settings["mode"]
        if args.action == "principles":
            return principles(settings, args.numbers)
        if args.action == "path":
            path = ws.connection(settings, args.key.replace("-", "_"))
            print(path if path else "Unavailable in this mode.")
            return
        draft = None
        if args.action in ("add", "check"):
            require(mode == "personal", "This command requires Personal mode. Nothing changed.")
        if args.action == "add":
            draft = sys.stdin.read() if args.digest == "-" else Path(args.digest).read_text(encoding="utf-8")
        notes = read_library(mode, getattr(args, "clip", None), draft)
        if args.action == "add":
            save_digest(draft)
            if ws.read_settings()["mode"] == "standard":
                print("Standard remains the default. Use --personal to include this digest.")
        elif args.action == "status":
            private = sum(bool(n.data) for n in notes.values())
            print(f"{mode} | {len(notes)-private} shared | {private} private | {len(notes)} total")
            for key in ws.CONNECTIONS:
                state = "connected" if ws.connection(settings, key) else (
                    "missing" if key in settings else "off")
                print(key.replace("_", "-"), state)
        elif args.action == "index":
            for note in notes.values():
                print(note.preview() + " | " + note.origin)
        elif args.action == "find":
            require(args.limit > 0, "Limit must be positive")
            find(notes, args.query, args.limit)
        elif args.action == "show":
            for key in args.ids:
                require(key in notes, "Unknown ID in this mode: " + key)
            for key in dict.fromkeys(args.ids):
                n = notes[key]
                print(f"## {key} · {n.title}\n[{n.origin}] {n.source}\n")
                if n.disciplines and "**Disciplines**" not in n.body:
                    print("**Disciplines** " + ", ".join(n.disciplines) + "\n")
                print(n.body + "\n")
    except (OSError, ValueError, TypeError) as exc:
        p.error(str(exc))


if __name__ == "__main__":
    main()
