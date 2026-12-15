#!/usr/bin/env python3

from __future__ import annotations

import json
import os
import re
import subprocess
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
SHA = re.compile(r"^[0-9a-f]{40}$")
DIGEST = re.compile(r"^sha256:[0-9a-f]{64}$")
WHITESPACE = re.compile(r"\s")
SKIP_DIRS = {".git", ".astro", "dist", "node_modules"}

# Static program for Ruby's stock Psych parser. It builds the YAML node tree without loading
# objects and prints one JSON list per workflow of [line, "ref" | "error", text] records for
# jobs.*.uses and jobs.*.steps[*].uses only. Aliases resolve one level to unique anchors;
# merge keys and other unsupported structures are reported as errors.
WORKFLOW_PARSER = r"""
require "json"
require "psych"

NULLS = ["", "~", "null", "Null", "NULL"].freeze

class WorkflowError < StandardError
  attr_reader :line

  def initialize(node, message)
    @line = node && node.start_line + 1
    super(message)
  end
end

def collect_anchors(root)
  anchors = {}
  pending = [root]
  until pending.empty?
    node = pending.pop
    next if node.is_a?(Psych::Nodes::Alias)
    if node.anchor
      raise WorkflowError.new(node, "duplicate anchor #{node.anchor}") if anchors.key?(node.anchor)
      anchors[node.anchor] = node
    end
    pending.concat(node.children) unless node.is_a?(Psych::Nodes::Scalar)
  end
  anchors
end

def resolve(node, anchors)
  return node unless node.is_a?(Psych::Nodes::Alias)
  anchors.fetch(node.anchor) { raise WorkflowError.new(node, "unknown alias #{node.anchor}") }
end

def pairs(node, anchors, label)
  node = resolve(node, anchors)
  raise WorkflowError.new(node, "expected #{label} mapping") unless node.is_a?(Psych::Nodes::Mapping)
  node.children.each_slice(2).map do |key, value|
    name = resolve(key, anchors)
    raise WorkflowError.new(key, "unsupported #{label} key") unless name.is_a?(Psych::Nodes::Scalar)
    raise WorkflowError.new(key, "unsupported merge key") if name.value == "<<"
    [key, name.value, value]
  end
end

def action_ref(key, value, anchors)
  value = resolve(value, anchors)
  raise WorkflowError.new(value, "expected scalar action ref") unless value.is_a?(Psych::Nodes::Scalar)
  [key.start_line + 1, "ref", value.plain && NULLS.include?(value.value) ? "" : value.value]
end

def workflow_refs(path)
  stream = Psych.parse_stream(File.read(path, encoding: "UTF-8"))
  raise WorkflowError.new(nil, "expected one YAML document") unless stream.children.size == 1
  root = stream.children.first.root
  anchors = collect_anchors(root)
  jobs = pairs(root, anchors, "workflow").select { |_, name, _| name == "jobs" }
  raise WorkflowError.new(root, "missing jobs") if jobs.empty?
  refs = []
  jobs.each do |_, _, jobs_node|
    pairs(jobs_node, anchors, "jobs").each do |_, _, job|
      pairs(job, anchors, "job").each do |key, name, value|
        refs << action_ref(key, value, anchors) if name == "uses"
        next unless name == "steps"
        steps = resolve(value, anchors)
        raise WorkflowError.new(steps, "expected steps sequence") unless steps.is_a?(Psych::Nodes::Sequence)
        steps.children.each do |step|
          pairs(step, anchors, "step").each do |step_key, step_name, step_value|
            refs << action_ref(step_key, step_value, anchors) if step_name == "uses"
          end
        end
      end
    end
  end
  refs
end

results = ARGV.map do |path|
  begin
    workflow_refs(path)
  rescue WorkflowError => error
    [[error.line, "error", error.message]]
  rescue StandardError => error
    [[nil, "error", "#{error.class}: #{error.message}"]]
  end
end
print JSON.generate(results)
"""


def valid_record(record: object) -> bool:
    return (
        isinstance(record, list)
        and len(record) == 3
        and (record[0] is None or type(record[0]) is int)
        and record[1] in ("ref", "error")
        and isinstance(record[2], str)
    )


def parse_workflows(workflows: list[Path]) -> list:
    try:
        result = subprocess.run(
            ["ruby", "-e", WORKFLOW_PARSER, "--", *map(str, workflows)],
            cwd=ROOT,
            capture_output=True,
            encoding="utf-8",
            timeout=120,
            check=False,
        )
    except (OSError, ValueError, subprocess.SubprocessError) as error:
        raise RuntimeError(f"cannot run Ruby YAML parser: {error}") from error
    if result.returncode != 0:
        raise RuntimeError(f"Ruby YAML parser exited with {result.returncode}: {result.stderr.strip()}")
    try:
        results = json.loads(result.stdout)
    except ValueError as error:
        raise RuntimeError(f"invalid Ruby YAML parser output: {error}") from error
    if not (
        isinstance(results, list)
        and len(results) == len(workflows)
        and all(isinstance(records, list) and all(map(valid_record, records)) for records in results)
    ):
        raise RuntimeError("unexpected Ruby YAML parser output")
    return results


def check_reference(location: str, reference: str) -> str | None:
    if not reference.strip():
        return f"{location}: empty action ref"
    if WHITESPACE.search(reference):
        return f"{location}: malformed action ref {' '.join(reference.split())}"
    if reference.startswith("./"):
        return None
    action, separator, version = reference.rpartition("@")
    if not separator:
        return f"{location}: missing action ref"
    if action.startswith("docker://"):
        return None if DIGEST.fullmatch(version) else f"{location}: mutable container action {reference}"
    return None if SHA.fullmatch(version) else f"{location}: mutable action {reference}"


def check_workflows() -> list[str]:
    workflows = sorted((ROOT / ".github" / "workflows").glob("*.y*ml"))
    if not workflows:
        return []
    try:
        results = parse_workflows(workflows)
    except RuntimeError as error:
        return [f".github/workflows: {error}"]
    errors = []
    for workflow, records in zip(workflows, results):
        path = workflow.relative_to(ROOT)
        for line, kind, text in records:
            location = str(path) if line is None else f"{path}:{line}"
            if kind == "error":
                errors.append(f"{location}: invalid workflow: {text}")
            else:
                errors.append(check_reference(location, text))
    return [error for error in dict.fromkeys(errors) if error]


def check_dockerfiles() -> list[str]:
    errors = []
    for directory, subdirectories, files in os.walk(ROOT):
        subdirectories[:] = [
            name for name in subdirectories if name not in SKIP_DIRS and not name.startswith(".venv")
        ]
        for filename in files:
            if not filename.startswith("Dockerfile"):
                continue
            dockerfile = Path(directory) / filename
            for line_number, line in enumerate(dockerfile.read_text(encoding="utf-8").splitlines(), 1):
                stripped = line.strip()
                if not stripped.upper().startswith("FROM "):
                    continue
                tokens = stripped.split()
                image = next((token for token in tokens[1:] if not token.startswith("--")), "")
                if not re.search(r"@sha256:[0-9a-f]{64}$", image):
                    errors.append(f"{dockerfile.relative_to(ROOT)}:{line_number}: mutable base image {image}")
    return errors


def main() -> None:
    errors = check_workflows() + check_dockerfiles()
    if errors:
        raise SystemExit("Supply-chain pinning check failed:\n" + "\n".join(f"- {error}" for error in errors))
    print("Supply-chain pinning checks passed")


if __name__ == "__main__":
    main()
