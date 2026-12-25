"""Resolve an installation from the real checkout. Private storage is always separate."""
import json
import os
from pathlib import Path
import tempfile

ROOT = Path(__file__).resolve().parents[1]
SHARED = ROOT / "library" / "decisions"
SKILLS = ("remix-product", "remix-brand", "remix-ds", "remix-distill")
CONNECTIONS = ("judgment", "inbox", "rule_lab", "brand_studio")


def outside(root):
    path = Path(root).expanduser().resolve()
    if path == ROOT or ROOT in path.parents:
        raise ValueError("Keep private storage outside the Remix checkout.")
    return path


def home():
    value = os.environ.get("REMIX_HOME") or Path.home() / ".remix"
    if not Path(value).expanduser().is_absolute():
        raise ValueError("REMIX_HOME must be absolute.")
    return outside(value)


def private_dir():
    dest = home() / "library"
    if dest.is_symlink():
        raise ValueError("The private library must be a real directory inside REMIX_HOME.")
    return dest


def settings_path():
    path = home() / "settings.json"
    if path.is_symlink():
        raise ValueError("Expected a regular settings file.")
    return path


def read_settings():
    path = settings_path()
    if not path.exists():
        return {"mode": "standard"}
    settings = json.loads(path.read_text(encoding="utf-8"))
    if not isinstance(settings, dict) or settings.get("mode") not in ("standard", "personal"):
        raise ValueError("Invalid Remix settings. Use --standard to bypass personal settings.")
    for key in CONNECTIONS:
        if key in settings and (not isinstance(settings[key], str)
                                or not Path(settings[key]).is_absolute()):
            raise ValueError(f"Expected absolute path for {key}.")
    return settings


def active_settings(mode=None):
    # A public request never even opens the local settings file.
    if mode == "standard":
        return {"mode": "standard"}
    config = read_settings()
    if mode:
        config["mode"] = mode
    return config if config["mode"] == "personal" else {"mode": "standard"}


def write_settings(settings):
    path = settings_path()
    path.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
    fd, name = tempfile.mkstemp(dir=path.parent)
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as stream:
            json.dump(settings, stream, indent=2)
            stream.write("\n")
        os.replace(name, path)
    finally:
        Path(name).unlink(missing_ok=True)


def connection(config, key):
    if config["mode"] == "personal" and key in config:
        path = Path(config[key])
        available = path.is_dir() if key == "inbox" else path.is_file()
        if available:
            return path
    if key in ("brand_studio", "rule_lab"):
        path = ROOT / "tools" / key.replace("_", "-") / "index.html"
        if path.is_file() and not path.is_symlink() and ROOT in path.resolve().parents:
            return path
    return None


def ensure_library():
    path = private_dir()
    home().mkdir(mode=0o700, parents=True, exist_ok=True)
    path.mkdir(mode=0o700, exist_ok=True)
    return path
