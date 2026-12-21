#!/usr/bin/env python3
"""Build acli --from-json payloads from markdown description + metadata."""

from __future__ import annotations

import argparse
import json
import subprocess
import sys
from pathlib import Path

SCRIPT_DIR = Path(__file__).resolve().parent


def adf_from_markdown(md_path: Path) -> dict:
	out = subprocess.check_output(
		[sys.executable, str(SCRIPT_DIR / "md-to-adf.py"), str(md_path)],
		text=True,
	)
	return json.loads(out)


def main() -> None:
	parser = argparse.ArgumentParser()
	parser.add_argument("--mode", choices=["create", "edit"], required=True)
	parser.add_argument("--markdown", required=True, help="Path to approved .md draft")
	parser.add_argument("--output", required=True, help="Path to write JSON payload")
	parser.add_argument("--key", help="Issue key(s), comma-separated (edit)")
	parser.add_argument("--project", required=True)
	parser.add_argument("--type", help="Story|Bug|Task|Epic (create)")
	parser.add_argument("--summary", help="Summary (create or edit)")
	parser.add_argument("--assignee", help="Edit only — forbidden on create; user must explicitly request assignee")
	args = parser.parse_args()

	if args.mode == "create" and args.assignee:
		parser.error("--assignee is not allowed on create; leave the ticket unassigned")

	adf = adf_from_markdown(Path(args.markdown))

	if args.mode == "edit":
		if not args.key:
			parser.error("--key required for edit")
		payload: dict = {
			"issues": [k.strip() for k in args.key.split(",")],
			"description": adf,
		}
		if args.summary:
			payload["summary"] = args.summary
		if args.assignee:
			payload["assignee"] = args.assignee
	else:
		if not args.type or not args.summary:
			parser.error("--type and --summary required for create")
		payload = {
			"projectKey": args.project,
			"type": args.type,
			"summary": args.summary,
			"description": adf,
		}

	Path(args.output).write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
	print(args.output)


if __name__ == "__main__":
	main()
