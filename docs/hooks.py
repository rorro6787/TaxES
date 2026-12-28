"""MkDocs native build hooks for automatic version and changelog synchronization.

Extracts live metadata from version.txt, package.json, and CHANGELOG.md at build
time so documentation never drifts from the released version.
"""

from __future__ import annotations

import json
import pathlib
from typing import Any

REPO_ROOT = pathlib.Path(__file__).resolve().parent.parent


def _read_version() -> str:
    version_file = REPO_ROOT / "version.txt"
    if version_file.exists():
        return version_file.read_text(encoding="utf-8").strip()
    pkg_file = REPO_ROOT / "package.json"
    if pkg_file.exists():
        data = json.loads(pkg_file.read_text(encoding="utf-8"))
        return str(data.get("version", "0.0.0"))
    return "0.0.0"


def _read_changelog_body() -> str:
    changelog_file = REPO_ROOT / "CHANGELOG.md"
    if not changelog_file.exists():
        return "_No hay entradas en el changelog todavía._"
    lines = changelog_file.read_text(encoding="utf-8").splitlines()
    if lines and lines[0].strip().startswith("# "):
        lines = lines[1:]
    return "\n".join(lines).strip()


_CACHE: dict[str, str] = {}


def on_config(config: dict[str, Any], **kwargs: Any) -> dict[str, Any]:
    """Populate cached live metadata once per MkDocs build."""
    version = _read_version()
    _CACHE.clear()
    _CACHE.update(
        {
            "taxes_version": version,
            "taxes_fiscal_year": "2027",
            "taxes_territories_count": "19",
            "taxes_changelog": _read_changelog_body(),
        }
    )

    config.setdefault("extra", {})
    config["extra"]["version"] = version
    return config


def on_page_markdown(markdown: str, **kwargs: Any) -> str:
    """Replace dynamic {{ taxes_* }} placeholders with live content."""
    if "{{ taxes_" not in markdown:
        return markdown
    for key, value in _CACHE.items():
        token = f"{{{{ {key} }}}}"
        if token in markdown:
            markdown = markdown.replace(token, value)
    return markdown
