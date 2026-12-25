"""Check the public examples and attribution without opening a network connection."""
import base64
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
STUDIO = ROOT / "tools/brand-studio"
LAB = ROOT / "tools/rule-lab/index.html"
POTTERY = ROOT / "experiments/pottery-studio/index.html"


class Release(unittest.TestCase):
    def test_bundled_tools_work_without_a_profile(self):
        with tempfile.TemporaryDirectory() as home:
            env = dict(os.environ, HOME=home, REMIX_HOME=str(Path(home)/".remix"),
                       CODEX_HOME=str(Path(home)/".codex"))
            for tool in ("brand-studio", "rule-lab"):
                result = subprocess.check_output(
                    [sys.executable, "-B", ROOT/"core/library.py", "path", tool, "--standard"],
                    cwd=home, env=env, text=True,
                )
                expected = ROOT / "tools" / tool / "index.html"
                self.assertEqual(result.strip(), str(expected))
                self.assertTrue(expected.is_file())
                self.assertIn("Postpetal", expected.read_text(encoding="utf-8"))
            self.assertFalse((Path(home)/".remix").exists())

    def test_shared_notes_distinguish_sources_from_suggestions(self):
        for path in (ROOT/"library/decisions").glob("*.md"):
            sections = re.split(r"^## ", path.read_text(encoding="utf-8"), flags=re.M)[1:]
            self.assertTrue(sections, path.name)
            for section in sections:
                with self.subTest(section=section.splitlines()[0]):
                    labels = re.findall(r"^\*\*([^*\n]+)\*\* ", section, re.M)
                    self.assertEqual(labels, ["Source summary", "Remix’s take", "Try"])
                    account, rest = section.split("**Remix’s take** ")
                    interpretation, experiment = rest.split("**Try** ")
                    self.assertRegex(account, r"\]\(https://[^)\s]+\)")
                    self.assertTrue(interpretation.strip() and experiment.strip())

    def test_demo_assets_are_local(self):
        for path in (STUDIO/"index.html", LAB, POTTERY):
            html = path.read_text(encoding="utf-8")
            for target in re.findall(r'<(?:script|link|img)\b[^>]*?\b(?:src|href)="([^"]+)"', html):
                if target.startswith("data:"):
                    continue
                asset = (path.parent / target).resolve()
                self.assertIn(ROOT, asset.parents)
                self.assertTrue(asset.is_file(), target)
        signatures = {"font/woff2": b"wOF2", "image/jpeg": b"\xff\xd8\xff"}
        for path in (LAB, POTTERY, STUDIO/"brand.js"):
            content = path.read_text(encoding="utf-8")
            assets = re.findall(r"data:([^;,]+);base64,([a-zA-Z0-9+/=]+)", content)
            self.assertTrue(assets, path.name)
            for media, encoded in assets:
                self.assertIn(media, signatures)
                self.assertTrue(base64.b64decode(encoded, validate=True).startswith(signatures[media]))

    def test_license_notices(self):
        notice = (ROOT/"NOTICE.md").read_text(encoding="utf-8")
        for path, phrase in (
            (ROOT/"LICENSE", "MIT License"),
            (ROOT/"LICENSES/CC-BY-4.0.txt", "Attribution 4.0 International"),
            (ROOT/"LICENSES/Fraunces-OFL.txt", "SIL OPEN FONT LICENSE"),
            (STUDIO/"fonts/DM-Sans-LICENSE.txt", "SIL OPEN FONT LICENSE"),
            (STUDIO/"fonts/Instrument-Serif-LICENSE.txt", "SIL OPEN FONT LICENSE"),
        ):
            self.assertIn(phrase, path.read_text(encoding="utf-8"))
            self.assertIn(str(path.relative_to(ROOT)), notice)
        for page in re.findall(r"https://unsplash.com/\S+", (STUDIO/"brand.js").read_text(encoding="utf-8")):
            self.assertIn(page, notice)


if __name__ == "__main__":
    unittest.main()
