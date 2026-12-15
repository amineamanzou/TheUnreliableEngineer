import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const checker = fileURLToPath(new URL("../scripts/qa/check-supply-chain-pins.py", import.meta.url));
const sha = createHash("sha1").update("fixture").digest("hex");
const digest = createHash("sha256").update("fixture").digest("hex");
const file = join(".github", "workflows", "ci.yml");
const header = ["name: ci", "on: push", "jobs:", "  build:", "    runs-on: ubuntu-latest", "    steps:"];

function runChecker(lines) {
  const root = mkdtempSync(join(tmpdir(), "action-versions-"));
  try {
    const script = join(root, "scripts", "qa", "check-supply-chain-pins.py");
    mkdirSync(join(root, "scripts", "qa"), { recursive: true });
    mkdirSync(join(root, ".github", "workflows"), { recursive: true });
    copyFileSync(checker, script);
    writeFileSync(join(root, file), `${lines.join("\n")}\n`);
    const result = spawnSync("python3", ["-I", script], { cwd: root, encoding: "utf8" });
    assert.ifError(result.error);
    return { ...result, messages: result.stderr.split(/\r?\n/) };
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

test("accepts pinned block-style action references", () => {
  const result = runChecker([
    "name: ci",
    "on: push",
    "# uses: actions/checkout@v4",
    "jobs:",
    "  shared:",
    "    needs: build",
    `    uses: octo-org/shared/.github/workflows/build.yml@${sha}`,
    "  local:",
    "    uses: ./.github/workflows/local.yml",
    "  build:",
    "    runs-on: ubuntu-latest",
    "    steps:",
    `      - uses: actions/checkout@${sha}`,
    "      - name: Setup",
    `        uses: actions/setup-node@${sha} # v6.0.0`,
    `      -   uses: 'actions/cache@${sha}'`,
    `      - uses: "actions/upload-artifact@${sha}"   # v7.0.0`,
    `      - uses: docker://alpine@sha256:${digest}`,
    "      - uses: ./.github/actions/local",
    '      - name: "uses: actions/checkout@v4"',
    '        run: echo "uses: actions/checkout@v4"',
    "        # uses: actions/checkout@v4",
  ]);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /Supply-chain pinning checks passed/);
});

test("rejects a mutable action version", () => {
  const result = runChecker([...header, "      - uses: actions/checkout@v4"]);
  assert.equal(result.status, 1, result.stdout);
  assert.equal(result.messages[0], "Supply-chain pinning check failed:");
  assert.ok(result.messages.includes(`- ${file}:7: mutable action actions/checkout@v4`), result.stderr);
});

test("rejects mutable, empty and malformed references", () => {
  const shortDigest = digest.slice(0, 12);
  const result = runChecker([
    ...header,
    "      - name: Setup",
    '        uses: "actions/setup-node@v6" # tag',
    `      - uses: docker://alpine@sha256:${shortDigest}`,
    "      - uses:",
    `      - uses: actions/checkout@${sha} extra`,
    "      - uses: actions/cache",
  ]);
  assert.equal(result.status, 1, result.stdout);
  for (const message of [
    `${file}:8: mutable action actions/setup-node@v6`,
    `${file}:9: mutable container action docker://alpine@sha256:${shortDigest}`,
    `${file}:10: empty action ref`,
    `${file}:11: malformed action ref actions/checkout@${sha} extra`,
    `${file}:12: missing action ref`,
  ]) {
    assert.ok(result.messages.includes(`- ${message}`), result.stderr);
  }
});
