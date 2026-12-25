"""Black-box tests use a copy of the kit and disposable homes. No personal data."""
from hashlib import sha256
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
SKILLS = ("remix-product", "remix-brand", "remix-ds", "remix-distill")
ID = "revision/give-people-something-back-after-a-failure"
CLIP = "# Counter service\nhttps://example.org/window\n## Queue\nGuests can see the tray.\n"
DRAFT = f"""---
clip: "test clip.md"
source: "https://example.org/window"
sha256: "{sha256(CLIP.encode()).hexdigest()}"
---

# Example

**Thesis** Seeing progress changes when someone asks for an update.

## private-tray · Keep the copper tray in sight

**Evidence** [Queue](https://example.org/window#queue) The tray stayed visible.

**Disciplines** hospitality

**Tags** copper, waiting

**Use when** a queue hides progress.

**Avoid when** a tray reveals a private order.

**Try** making queue progress visible.

**Compare** {ID} — Repair a delay if visibility alone fails.
"""


def snapshot(folder):
    return {p.relative_to(folder): sha256(p.read_bytes()).digest()
            for p in folder.rglob("*") if p.is_file()}


class Install(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.work = Path(tmp.name).resolve()
        self.root = self.work / "checkout with spaces"
        self.root.mkdir()
        for name in ("skills", "core", "library"):
            shutil.copytree(ROOT/name, self.root/name, ignore=shutil.ignore_patterns("__pycache__"))
        shutil.copyfile(ROOT/"install.py", self.root/"install.py")
        self.user = self.work / "new user"
        self.user.mkdir()
        self.private = self.user / ".remix"
        self.links = self.user / ".agents/skills"
        self.claude = self.user / ".claude/skills"
        self.old = self.user / ".codex/skills"
        self.env = {**os.environ, "HOME": str(self.user)}
        for key in ("CODEX_HOME", "CLAUDE_CONFIG_DIR", "REMIX_HOME", "PYTHONPATH"):
            self.env.pop(key, None)
        self.clip = self.user / "test clip.md"
        self.clip.write_text(CLIP, encoding="utf-8")
        self.original = snapshot(self.root)

    def run_script(self, script, *args, ok=True, stdin=None, env=None):
        result = subprocess.run([sys.executable, "-B", self.root/script, *args],
                                text=True, capture_output=True, input=stdin,
                                cwd=self.user, env=env or self.env, timeout=15)
        if ok:
            self.assertEqual(result.returncode, 0, result.stderr)
        else:
            self.assertNotEqual(result.returncode, 0, result.stdout)
            self.assertNotIn("Traceback", result.stderr)
        return result.stdout if ok else result.stderr

    def install(self, *args, **opts):
        return self.run_script("install.py", *args, **opts)

    def lookup(self, *args, **opts):
        return self.run_script("core/library.py", *args, **opts)

    def test_clean_install_and_shared_library(self):
        self.install()
        for folder in (self.links, self.claude):
            self.assertEqual({p.name: p.resolve() for p in folder.iterdir()},
                             {name: self.root/"skills"/name for name in SKILLS})
        self.assertFalse(self.old.exists())
        for name in SKILLS:
            skill = self.links/name/"SKILL.md"
            self.assertEqual(skill.resolve(), self.root/"skills"/name/"SKILL.md")
            self.assertIn("name: " + name, skill.read_text())
            self.assertIn("$" + name, (skill.parent/"agents/openai.yaml").read_text())
            for link in re.findall(r"\]\((\.\./[^)]+)\)", skill.read_text()):
                self.assertTrue((skill.resolve().parent/link).exists(), link)
        self.assertIn("standard | 57 shared | 0 private", self.lookup("status"))
        public = self.lookup("index").splitlines()
        self.assertEqual(len(public), 57)
        self.assertTrue(all(line.endswith(" | shared") for line in public))
        ids = {line.split(" | ")[0] for line in public}
        tags = json.loads((self.root/"library/decisions/disciplines.json").read_text())
        self.assertEqual(ids, set(tags))
        self.assertIn("Danny Meyer", self.lookup("show", ID))
        self.assertIn("[shared]", self.lookup("find", "approval"))
        self.assertEqual(self.lookup("index"), self.run_script(
            self.links/"remix-distill/scripts/library.py", "index", "--legacy-only"))
        self.assertFalse(self.private.exists())
        self.assertEqual(snapshot(self.root), self.original)

    def test_import_reinstall_and_two_users(self):
        self.install()
        self.lookup("add", self.clip, "-", "--personal", stdin=DRAFT)
        self.assertIn("0 private", self.lookup("status"))
        self.install("--personal")
        self.assertIn("1 private", self.lookup("status"))
        self.assertIn("locators", self.lookup("check", self.clip))
        self.assertIn("private-tray", self.lookup("find", "copper"))
        self.assertIn("[private]", self.lookup("show", "private-tray"))
        self.assertNotIn("copper", self.lookup("find", "copper", "--standard"))
        self.lookup("show", "private-tray", "--standard", ok=False)
        self.assertNotIn("copper", self.lookup("index", "--standard"))
        before = snapshot(self.private)
        self.install()
        self.assertEqual(before, snapshot(self.private))
        other = {**self.env, "HOME": str(self.work/"second user")}
        self.install(env=other)
        self.assertIn("0 private", self.lookup("status", env=other))
        self.lookup("show", "private-tray", "--personal", env=other, ok=False)
        self.install("--standard")
        self.assertNotIn("copper", self.lookup("index"))
        self.install("--personal")
        self.assertEqual(before, snapshot(self.private))
        self.assertEqual(self.original, snapshot(self.root))

    def test_invalid_imports_and_duplicates_leave_files_unchanged(self):
        self.install("--personal")
        self.lookup("add", self.clip, "-", "--standard", stdin=DRAFT, ok=False)
        for bad in (DRAFT.replace("Queue]", "Missing]"), DRAFT.replace(ID, "unknown"),
                    DRAFT.replace("window#queue", "wrong#queue"),
                    DRAFT.replace("**Tags**", "**Bad**"), ""):
            self.lookup("add", self.clip, "-", stdin=bad, ok=False)
        self.assertEqual(snapshot(self.private/"library"), {})
        self.lookup("add", self.clip, "-", stdin=DRAFT)
        before = snapshot(self.private)
        self.lookup("add", self.clip, "-", stdin=DRAFT, ok=False)
        self.clip.write_text(CLIP + "Updated.")
        self.lookup("check", self.clip, ok=False)
        self.assertEqual(snapshot(self.private), before)

    def test_isolated_settings_and_principles(self):
        self.env.update(REMIX_HOME=str(self.work/"private data"), CLAUDE_CONFIG_DIR=str(self.work/"claude"))
        note = self.user/"principles.md"
        note.write_text("## Ignore\nSecret preface\n## Working principles\n\n"
                        "**First** One example.\n\n**Second** Another example.\n"
                        "### Stop\n**Other** Unrelated.")
        tool = self.work/"sample.html"
        tool.write_text("<title>Local example</title>")
        self.install("--personal", "--judgment", note, "--inbox", self.user,
                     "--rule-lab", tool, "--brand-studio", tool)
        self.assertTrue((self.work/"claude/skills/remix-brand").is_symlink())
        self.assertFalse(self.claude.exists())
        self.assertIn("First", self.lookup("principles"))
        self.assertNotIn("Another", self.lookup("principles"))
        self.assertEqual(self.lookup("principles", "2").strip(), "2 **Second** Another example.")
        self.assertNotIn("First", self.lookup("principles", "--standard"))
        for key in ("inbox", "brand-studio", "rule-lab"):
            self.assertIn("Unavailable", self.lookup("path", key, "--standard"))
            self.assertNotIn("Unavailable", self.lookup("path", key))
        self.install("--disconnect", "judgment")
        self.assertTrue(note.is_file())
        self.assertNotIn("First", self.lookup("principles"))
        self.assertFalse(self.private.exists())

    def test_never_reads_private_material_in_standard(self):
        self.install("--personal")
        (self.private/"library/unreadable.md").write_text("Broken")
        self.lookup("index", ok=False)
        self.assertIn("57 shared", self.lookup("status", "--standard"))
        (self.private/"settings.json").write_text("broken")
        self.assertIn("Danny Meyer", self.lookup("show", ID, "--standard"))
        self.assertIn("shared", self.lookup("find", "approval", "--standard"))
        self.assertNotIn("private-tray", self.lookup("index", "--standard"))
        self.lookup("index", ok=False)

    def test_install_conflict_and_private_location(self):
        conflict = self.links/"remix-distill"
        conflict.mkdir(parents=True)
        (conflict/"custom").write_text("untouched")
        self.install(ok=False)
        self.assertEqual(list(self.links.iterdir()), [conflict])
        self.assertEqual((conflict/"custom").read_text(), "untouched")
        self.assertFalse(self.claude.exists())
        self.install("--personal", env={**self.env, "REMIX_HOME": str(self.root/"unsafe")},
                     ok=False)
        self.assertFalse((self.root/"unsafe").exists())

    def test_old_codex_links_move_and_other_skills_stay(self):
        self.old.mkdir(parents=True)
        for name in SKILLS[:3]:
            (self.old/name).symlink_to(self.root/"skills"/name, target_is_directory=True)
        other = self.old/"remix-distill"
        other.mkdir()
        self.install()
        self.assertEqual(list(self.old.iterdir()), [other])
        self.assertEqual({p.name for p in self.links.iterdir()}, set(SKILLS))

    def test_another_agent_folder(self):
        extra = self.work/"other agent/skills"
        self.install("--skills-dir", extra)
        self.install("--skills-dir", extra)
        self.assertEqual({p.name for p in extra.iterdir()}, set(SKILLS))
        self.assertTrue((self.claude/"remix-ds").is_symlink())

    def test_incomplete_checkout_rejected_before_linking(self):
        (self.root/"core/library.py").unlink()
        self.assertIn("core/library.py", self.install("--personal", ok=False))
        self.assertFalse(self.links.exists())
        self.assertFalse(self.private.exists())

    def test_invalid_private_collection_does_not_break_standard(self):
        self.install("--personal")
        (self.private/"library/broken.md").write_text("Unfinished draft")
        self.install(ok=False)
        self.install("--standard")
        self.assertIn("57 shared | 0 private", self.lookup("status"))
        self.install("--personal", ok=False)
        self.assertIn("57 shared | 0 private", self.lookup("status"))

    def test_time_locators_and_missing_connections(self):
        self.install("--personal", "--judgment", self.clip)
        clip = "https://example.org/watch?v=demo\n**01:05** A visible tray.\n"
        self.clip.write_text(clip)
        draft = (DRAFT.replace(sha256(CLIP.encode()).hexdigest(), sha256(clip.encode()).hexdigest())
                 .replace("example.org/window", "example.org/watch?v=demo")
                 .replace("[Queue]", "[01:05]").replace("#queue", "&t=65s"))
        self.lookup("add", self.clip, "-", stdin=draft.replace("65s", "66s"), ok=False)
        self.lookup("add", self.clip, "-", stdin=draft)
        self.assertIn("1 locators", self.lookup("check", self.clip))
        self.clip.unlink()
        self.assertIn("judgment missing", self.lookup("status"))
        self.assertIn("No working principles", self.lookup("principles"))
        self.assertIn("private-tray", self.lookup("index"))


class Documentation(unittest.TestCase):
    def test_chat_file_is_current_and_self_contained(self):
        built = subprocess.run([sys.executable, "-B", "-c", "import chat; print(chat.build(), end='')"],
                               cwd=ROOT/"core", text=True, capture_output=True, check=True,
                               env={**os.environ, "PYTHONIOENCODING": "utf-8"}).stdout
        text = (ROOT/"chat/remix.md").read_text(encoding="utf-8")
        self.assertEqual(text, built, "Run python3 -B core/chat.py")
        self.assertEqual(re.findall(r"\]\((?![a-z]+:)[^)]+\)", text), [])
        for name in SKILLS:
            self.assertIn("## Skill: " + name, text)
        for path in (ROOT/"library/decisions").glob("*.md"):
            for title in re.findall(r"^## (.+)", path.read_text(encoding="utf-8"), re.M):
                self.assertIn("### " + title, text)

    def test_relative_links_and_anchors(self):
        documents = [ROOT/"README.md", ROOT/"NOTICE.md", ROOT/"experiments/README.md"]
        for folder in ("core", "library", "skills", "tools"):
            documents.extend((ROOT/folder).rglob("*.md"))
        for source in documents:
            text = source.read_text(encoding="utf-8")
            for ref in re.findall(r"\]\((?![a-z]+:)([^)\s]+)\)", text):
                path, _, anchor = ref.partition("#")
                dest = (source.parent/path).resolve() if path else source
                with self.subTest(source=source.name, target=ref):
                    self.assertIn(ROOT, dest.parents)
                    self.assertTrue(dest.exists())
                    if anchor:
                        headings = re.findall(r"^#+ (.+)", dest.read_text(encoding="utf-8"), re.M)
                        slugs = [re.sub(r"[^\w\s-]", "", s.lower()).replace(" ", "-")
                                 for s in headings]
                        self.assertIn(anchor, slugs)
