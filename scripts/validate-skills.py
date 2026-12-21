#!/usr/bin/env python3
"""Validate skills, commands, shared gates, SDLC templates, and personal-repo hygiene."""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKILLS_DIR = ROOT / "skills"
COMMANDS_DIR = ROOT / "commands"
SHARED_DIR = ROOT / "shared"
TEMPLATES_SDLC_DIR = ROOT / "templates" / "sdlc"
DOCS_DIR = ROOT / "docs"

FRONTMATTER_RE = re.compile(r"\A---\n(.*?)\n---\n", re.DOTALL)
REF_SKILL_RE = re.compile(r"~/.agents/skills/([a-z0-9-]+)/SKILL\.md")
REF_SHARED_RE = re.compile(r"~/.agents/dev-agent-kit/shared/([a-z0-9-]+\.md)")
REF_TMPL_RE = re.compile(r"~/.agents/dev-agent-kit/templates/sdlc/([a-z0-9._-]+)")
REF_DOC_RE = re.compile(r"~/.agents/dev-agent-kit/docs/([A-Za-z0-9._-]+\.md)")

FORBIDDEN_PATTERNS = [
    (re.compile(r"\b(?:acuity|squarespace|sqsp|4cu1ty|sctl|bifrost|rosetta|appspace)\b", re.I), "work/org term"),
    (re.compile(r"\b(?:sbheemanathini|jturner|PurgeTables|ServerBuilder|PRODUCTOWNERS|DDTrace)\b", re.I), "work/PII symbol"),
    (re.compile(r"\b(?:webpack:build:csp|webpack:build:dev-tools|phpstan-baseline|appointment-types)\b", re.I), "work-repo build/domain string"),
    (re.compile(r"~/.cursor/(?:skills|commands|docs)/"), "stale ~/.cursor/ primary path"),
]


def parse_frontmatter(text: str) -> dict[str, str] | None:
    match = FRONTMATTER_RE.match(text)
    if not match:
        return None
    fields: dict[str, str] = {}
    current_key: str | None = None
    for raw_line in match.group(1).splitlines():
        if not raw_line.strip() or raw_line.lstrip().startswith("#"):
            continue
        if raw_line.startswith((" ", "\t")) and current_key is not None:
            fields[current_key] = (fields[current_key] + " " + raw_line.strip()).strip()
            continue
        if ":" in raw_line:
            key, val = raw_line.split(":", 1)
            key = key.strip()
            val = val.strip().strip('"').strip("'")
            if val in (">-", ">", "|", "|-"):
                val = ""
            fields[key] = val
            current_key = key
    return fields


def validate_skills(errors: list[str]) -> set[str]:
    skill_names: set[str] = set()
    if not SKILLS_DIR.is_dir():
        errors.append("Missing skills/ directory")
        return skill_names

    for entry in sorted(SKILLS_DIR.iterdir()):
        if not entry.is_dir() or entry.name.startswith("."):
            continue
        skill_file = entry / "SKILL.md"
        if not skill_file.is_file():
            errors.append(f"skills/{entry.name}: missing SKILL.md")
            continue
        fm = parse_frontmatter(skill_file.read_text(encoding="utf-8"))
        if fm is None:
            errors.append(f"skills/{entry.name}/SKILL.md: missing YAML frontmatter")
            continue
        name = fm.get("name", "")
        desc = fm.get("description", "")
        if not name:
            errors.append(f"skills/{entry.name}/SKILL.md: missing frontmatter 'name'")
        elif name != entry.name:
            errors.append(f"skills/{entry.name}/SKILL.md: frontmatter name '{name}' != folder '{entry.name}'")
        if not desc:
            errors.append(f"skills/{entry.name}/SKILL.md: missing frontmatter 'description'")
        skill_names.add(entry.name)
    return skill_names


def validate_commands(errors: list[str], skill_names: set[str]) -> int:
    count = 0
    for cmd_file in sorted(COMMANDS_DIR.glob("*.md")):
        if cmd_file.name == "README.md":
            continue
        count += 1
        text = cmd_file.read_text(encoding="utf-8")
        fm = parse_frontmatter(text)
        if fm is None or not fm.get("description"):
            errors.append(f"commands/{cmd_file.name}: missing YAML frontmatter 'description'")
        for referenced in REF_SKILL_RE.findall(text):
            if referenced != "find-skills" and referenced not in skill_names:
                errors.append(f"commands/{cmd_file.name}: references missing skill '{referenced}'")
    return count


def validate_templates(errors: list[str]) -> None:
    expected = ("config.json", "spec.md", "plan.md", "decision.md")
    for fname in expected:
        path = TEMPLATES_SDLC_DIR / fname
        if not path.is_file():
            errors.append(f"templates/sdlc/{fname}: missing")
            continue
        if fname.endswith(".json"):
            try:
                json.loads(path.read_text(encoding="utf-8"))
            except json.JSONDecodeError as exc:
                errors.append(f"templates/sdlc/{fname}: invalid JSON ({exc})")


def validate_references_and_hygiene(errors: list[str], skill_names: set[str]) -> None:
    scan_roots = [SKILLS_DIR, COMMANDS_DIR, SHARED_DIR, ROOT / "templates", DOCS_DIR]
    files = [
        p
        for base in scan_roots
        if base.is_dir()
        for p in sorted(base.rglob("*"))
        if p.is_file() and p.suffix in {".md", ".json", ".py"}
    ]
    for path in (ROOT / "README.md", ROOT / "INSTALL.md"):
        if path.is_file():
            files.append(path)

    for path in files:
        rel = path.relative_to(ROOT)
        text = path.read_text(encoding="utf-8")

        for ref in REF_SKILL_RE.findall(text):
            if ref != "find-skills" and ref not in skill_names:
                errors.append(f"{rel}: references missing skill '~/.agents/skills/{ref}/SKILL.md'")
        for ref in REF_SHARED_RE.findall(text):
            if not (SHARED_DIR / ref).is_file():
                errors.append(f"{rel}: references missing shared gate 'shared/{ref}'")
        for ref in REF_TMPL_RE.findall(text):
            if not (TEMPLATES_SDLC_DIR / ref).is_file():
                errors.append(f"{rel}: references missing SDLC template 'templates/sdlc/{ref}'")
        for ref in REF_DOC_RE.findall(text):
            if not (DOCS_DIR / ref).is_file():
                errors.append(f"{rel}: references missing doc 'docs/{ref}'")

        for pattern, label in FORBIDDEN_PATTERNS:
            match = pattern.search(text)
            if match:
                errors.append(f"{rel}: forbidden {label} matched '{match.group(0)}'")


def main() -> int:
    errors: list[str] = []
    skill_names = validate_skills(errors)
    cmd_count = validate_commands(errors, skill_names)
    validate_templates(errors)
    validate_references_and_hygiene(errors, skill_names)

    print(f"Checked {len(skill_names)} skills, {cmd_count} commands, shared gates, and SDLC templates.")
    if errors:
        print(f"FAILED with {len(errors)} error(s):")
        for err in errors:
            print(f"  - {err}")
        return 1
    print("OK: all skills, commands, shared references, SDLC templates, and hygiene checks passed.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
