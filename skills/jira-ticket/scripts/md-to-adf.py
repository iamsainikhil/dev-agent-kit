#!/usr/bin/env python3
"""Convert Jira ticket markdown drafts to Jira ADF JSON (stdout).

Headings: # and ## → ADF level 2; ### → level 3; #### → level 4.
Never emits ADF heading level 1 (Jira renders ## as visual section titles).
Fenced code blocks (```lang ... ```) → ADF codeBlock nodes with newlines and
indentation preserved; this is what lets Jira render code instead of a flat,
space-joined paragraph with literal backticks.
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path
from typing import Any

# Named groups — bold before em so **x** isn't consumed as *x* with leading *.
INLINE_RE = re.compile(
	r"(?P<link>\[(?P<link_text>[^\]]+)\]\((?P<link_href>[^)]+)\))"
	r"|(?P<bold>\*\*(?P<bold_text>[^*]+)\*\*)"
	r"|(?P<strike>~~(?P<strike_text>[^~]+)~~)"
	r"|(?P<em>\*(?P<em_text>[^*]+)\*)"
	r"|(?P<code>`(?P<code_text>[^`]+)`)"
)

# Opening fence: ``` optionally followed by a language token (json, php, ...).
FENCE_RE = re.compile(r"^```\s*([\w+-]*)\s*$")


def parse_inline(text: str) -> list[dict[str, Any]]:
	nodes: list[dict[str, Any]] = []
	pos = 0
	for m in INLINE_RE.finditer(text):
		if m.start() > pos:
			nodes.append({"type": "text", "text": text[pos : m.start()]})
		if m.group("link_text") is not None:
			nodes.append(
				{
					"type": "text",
					"text": m.group("link_text"),
					"marks": [{"type": "link", "attrs": {"href": m.group("link_href")}}],
				}
			)
		elif m.group("bold_text") is not None:
			nodes.append({"type": "text", "text": m.group("bold_text"), "marks": [{"type": "strong"}]})
		elif m.group("strike_text") is not None:
			nodes.append({"type": "text", "text": m.group("strike_text"), "marks": [{"type": "strike"}]})
		elif m.group("em_text") is not None:
			nodes.append({"type": "text", "text": m.group("em_text"), "marks": [{"type": "em"}]})
		elif m.group("code_text") is not None:
			nodes.append({"type": "text", "text": m.group("code_text"), "marks": [{"type": "code"}]})
		pos = m.end()
	if pos < len(text):
		nodes.append({"type": "text", "text": text[pos:]})
	# Return empty list — callers must guard against empty content arrays.
	return nodes


def paragraph(line: str) -> dict[str, Any]:
	return {"type": "paragraph", "content": parse_inline(line.strip())}


def heading(line: str) -> dict[str, Any]:
	m = re.match(r"^(#{1,6})\s+(.+)$", line)
	assert m
	hashes, title = m.group(1), m.group(2).strip()
	# Map # and ## → 2; ### → 3; #### → 4. Cap at 4 for ticket templates.
	level = min(max(len(hashes), 2), 4)
	return {
		"type": "heading",
		"attrs": {"level": level},
		"content": parse_inline(title),
	}


def bullet_list(items: list[str]) -> dict[str, Any]:
	return {
		"type": "bulletList",
		"content": [
			{
				"type": "listItem",
				"content": [paragraph(item)],
			}
			for item in items
		],
	}


def ordered_list(items: list[str]) -> dict[str, Any]:
	return {
		"type": "orderedList",
		"attrs": {"order": 1},
		"content": [
			{
				"type": "listItem",
				"content": [paragraph(item)],
			}
			for item in items
		],
	}


def parse_table_cells(line: str) -> list[str]:
	stripped = line.strip()
	if stripped.startswith("|"):
		stripped = stripped[1:]
	if stripped.endswith("|"):
		stripped = stripped[:-1]
	# Split on | not preceded by \ (escaped pipes are literal content).
	cells = re.split(r"(?<!\\)\|", stripped)
	# Unescape \| within each cell and strip whitespace.
	return [cell.strip().replace("\\|", "|") for cell in cells]


def is_separator_row(line: str) -> bool:
	inner = line.strip().strip("|")
	return bool(re.match(r"^[\s\-:|]+$", inner)) and "-" in inner


def _cell_content(cell: str) -> list[dict[str, Any]]:
	"""Return paragraph content for a table cell. Empty → content:[] mirrors Jira's own editor output."""
	return parse_inline(cell)


def table_node(rows: list[str]) -> dict[str, Any]:
	sep_idx = next((i for i, r in enumerate(rows) if is_separator_row(r)), None)
	if sep_idx is None:
		return paragraph(" ".join(rows))
	header_rows = rows[:sep_idx]
	data_rows = rows[sep_idx + 1 :]
	adf_rows = []
	for row in header_rows:
		adf_rows.append({
			"type": "tableRow",
			"content": [
				{
					"type": "tableHeader",
					"attrs": {},
					"content": [{"type": "paragraph", "content": _cell_content(cell)}],
				}
				for cell in parse_table_cells(row)
			],
		})
	for row in data_rows:
		adf_rows.append({
			"type": "tableRow",
			"content": [
				{
					"type": "tableCell",
					"attrs": {},
					"content": [{"type": "paragraph", "content": _cell_content(cell)}],
				}
				for cell in parse_table_cells(row)
			],
		})
	return {
		"type": "table",
		"attrs": {"isNumberColumnEnabled": False, "layout": "default"},
		"content": adf_rows,
	}


def code_block(code_lines: list[str], lang: str) -> dict[str, Any]:
	# Raw text node, no inline marks: code content is not re-parsed, and
	# newlines/indentation are preserved verbatim.
	block: dict[str, Any] = {"type": "codeBlock"}
	if lang:
		block["attrs"] = {"language": lang}
	text = "\n".join(code_lines)
	if text:
		block["content"] = [{"type": "text", "text": text}]
	return block


def md_to_adf(markdown: str) -> dict[str, Any]:
	lines = markdown.replace("\r\n", "\n").split("\n")
	content: list[dict[str, Any]] = []
	i = 0
	while i < len(lines):
		line = lines[i]
		stripped = line.strip()

		if not stripped:
			i += 1
			continue

		# Fenced code block: collect raw lines (preserve indentation) until the
		# closing fence. Must run before the heading/list/paragraph branches so
		# code content containing #, -, or 1. is not reinterpreted as markdown.
		fence = FENCE_RE.match(stripped)
		if fence:
			lang = fence.group(1)
			code_lines: list[str] = []
			i += 1
			while i < len(lines) and lines[i].strip() != "```":
				code_lines.append(lines[i])
				i += 1
			i += 1  # skip closing fence (if present)
			content.append(code_block(code_lines, lang))
			continue

		if stripped.startswith("#"):
			content.append(heading(stripped))
			i += 1
			continue

		if re.match(r"^[-*]\s+", stripped):
			items: list[str] = []
			while i < len(lines):
				s = lines[i].strip()
				m = re.match(r"^[-*]\s+(.+)$", s)
				if not m:
					break
				items.append(m.group(1))
				i += 1
			content.append(bullet_list(items))
			continue

		if re.match(r"^\d+\.\s+", stripped):
			items = []
			while i < len(lines):
				s = lines[i].strip()
				m = re.match(r"^\d+\.\s+(.+)$", s)
				if not m:
					break
				items.append(m.group(1))
				i += 1
			content.append(ordered_list(items))
			continue

		# Markdown table: collect consecutive | rows (header + separator + data).
		if stripped.startswith("|"):
			table_rows: list[str] = []
			while i < len(lines):
				s = lines[i].strip()
				if not s.startswith("|"):
					break
				table_rows.append(s)
				i += 1
			content.append(table_node(table_rows))
			continue

		# Paragraph: collect consecutive non-blank, non-special lines.
		# FENCE_RE check prevents code-fence lines from being absorbed here.
		para_lines: list[str] = []
		while i < len(lines):
			s = lines[i].strip()
			if (
				not s
				or s.startswith("#")
				or s.startswith("|")
				or FENCE_RE.match(s)
				or re.match(r"^[-*]\s+", s)
				or re.match(r"^\d+\.\s+", s)
			):
				break
			para_lines.append(s)
			i += 1
		content.append(paragraph(" ".join(para_lines)))

	return {"type": "doc", "version": 1, "content": content}


def main() -> None:
	if len(sys.argv) < 2:
		print("Usage: md-to-adf.py <markdown-file>", file=sys.stderr)
		sys.exit(1)
	md = Path(sys.argv[1]).read_text(encoding="utf-8")
	json.dump(md_to_adf(md), sys.stdout, ensure_ascii=False, indent=2)
	sys.stdout.write("\n")


if __name__ == "__main__":
	main()
