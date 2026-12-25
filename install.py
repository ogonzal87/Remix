"""Link a complete checkout to your AI agents without copying personal files into it."""
import argparse
import os
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parent


def base(variable, default):
    path = Path(os.environ.get(variable) or Path.home() / default).expanduser()
    if not path.is_absolute():
        raise ValueError(f"{variable} must be absolute.")
    return path


def destinations(extra):
    # Codex, Grok Build and Gemini CLI share one folder. Claude Code has its own.
    found = [Path.home() / ".agents/skills", base("CLAUDE_CONFIG_DIR", ".claude") / "skills"]
    found += [path.expanduser().absolute() for path in extra]
    return list(dict.fromkeys(found))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    required = ("core/workspace.py", "core/library.py", "core/guide.md",
                "library/schema/decision.md", "library/decisions/disciplines.json")
    for relative in required:
        if not (ROOT / relative).is_file():
            parser.error(f"Missing {relative}. Install from a complete Remix folder.")
    sys.path.insert(0, str(ROOT / "core"))
    import workspace as ws
    import library

    modes = parser.add_mutually_exclusive_group()
    for mode in ("standard", "personal"):
        modes.add_argument("--" + mode, dest="mode", action="store_const", const=mode,
                           help=f"Make {mode} the default. Existing notes are preserved.")
    for key in ws.CONNECTIONS:
        parser.add_argument("--" + key.replace("_", "-"), type=Path,
                            help="Optional local path for Personal mode.")
    parser.add_argument("--skills-dir", type=Path, action="append", default=[],
                        help="Also link the skills into another agent's skills folder.")
    parser.add_argument("--disconnect", choices=ws.CONNECTIONS, action="append", default=[],
                        help="Remove a connection without changing its files.")
    args = parser.parse_args()
    try:
        if sys.version_info < (3, 9):
            raise ValueError("Use Python 3.9 or newer.")
        profile = ws.read_settings()
        initial = profile.copy()
        if args.mode:
            profile["mode"] = args.mode
        for key in args.disconnect:
            profile.pop(key, None)
        for key in ws.CONNECTIONS:
            value = getattr(args, key)
            if value is None:
                continue
            if profile["mode"] != "personal":
                raise ValueError("Use --personal to connect a local path.")
            value = value.expanduser().resolve()
            if key in ("judgment", "inbox"):
                ws.outside(value)
            available = value.is_dir() if key == "inbox" else value.is_file()
            if not available:
                raise ValueError(f"Invalid {key} path.")
            profile[key] = str(value)
        # Validate the selected library before changing settings or linking any skills.
        notes = library.read_library(profile["mode"])
        folders = destinations(args.skills_dir)
        # Earlier versions linked here. Codex would list each skill twice if both stayed.
        old = base("CODEX_HOME", ".codex") / "skills"
        pending = []
        retired = []
        for name in ws.SKILLS:
            src = ws.ROOT / "skills" / name
            if not (src / "SKILL.md").is_file() or not (src / "agents/openai.yaml").is_file():
                raise ValueError(f"Missing skill files for {name}.")
            for folder in folders:
                link = folder / name
                if link.is_symlink() and link.resolve() == src:
                    continue
                if link.is_symlink() or link.exists():
                    raise ValueError(f"Existing installation at {link}. Move it aside before linking.")
                pending.append((src, link))
            link = old / name
            if old not in folders and link.is_symlink() and link.resolve() == src:
                retired.append(link)
        if profile["mode"] == "personal":
            ws.ensure_library()
        for folder in folders:
            folder.mkdir(mode=0o700, parents=True, exist_ok=True)
        created = []
        try:
            for src, link in pending:
                link.symlink_to(src, target_is_directory=True)
                created.append((src, link))
            if profile != initial:
                ws.write_settings(profile)
        except BaseException:
            for src, link in created:
                if link.is_symlink() and link.resolve() == src:
                    link.unlink()
            raise
        for link in retired:
            link.unlink()
        print(f"Remix ready. {len(ws.SKILLS)} skills, {len(created)} new links. "
              f"Default mode is {profile['mode']} with {len(notes)} decisions.")
        for folder in folders:
            print("  " + str(folder))
    except (ValueError, OSError, TypeError) as e:
        parser.error(str(e))


if __name__ == "__main__":
    main()
