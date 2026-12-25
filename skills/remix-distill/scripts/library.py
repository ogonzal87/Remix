"""Compatibility entry point for saved lookup commands. All skills now use core."""
from pathlib import Path
import runpy
import sys

core = Path(__file__).resolve().parents[3] / "core"
sys.path.insert(0, str(core))
runpy.run_path(str(core / "library.py"), run_name="__main__")
