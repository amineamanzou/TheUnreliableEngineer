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
    `        run: 'echo "uses: actions/checkout@v4"'`,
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

function reportedErrors(result) {
  return result.messages.filter((message) => message.startsWith("- "));
}

test("inspects uses fields in flow-style jobs and steps", () => {
  const result = runChecker([
    "name: ci",
    "on: push",
    "jobs:",
    "  shared: {uses: 'octo-org/shared/.github/workflows/build.yml@main'}",
    '  local: { "uses": ./.github/workflows/local.yml }',
    `  pinned: {needs: [shared], uses: "octo-org/shared/.github/workflows/build.yml@${sha}"}`,
    "  build:",
    "    runs-on: ubuntu-latest",
    `    steps: [{uses: actions/checkout@v4}, {name: Pinned, uses: "actions/cache@${sha}"}, {uses: actions/setup-node@v6}]`,
    '  deploy: {runs-on: ubuntu-latest, steps: [{uses: "docker://alpine@latest"}, {uses: ./.github/actions/local}]}',
    "  flow:",
    "    runs-on: ubuntu-latest",
    "    steps:",
    "      - {name: Mutable, uses: actions/upload-artifact@v7}  # trailing comment",
  ]);
  assert.equal(result.status, 1, result.stdout);
  assert.deepEqual(reportedErrors(result), [
    `- ${file}:4: mutable action octo-org/shared/.github/workflows/build.yml@main`,
    `- ${file}:9: mutable action actions/checkout@v4`,
    `- ${file}:9: mutable action actions/setup-node@v6`,
    `- ${file}:10: mutable container action docker://alpine@latest`,
    `- ${file}:14: mutable action actions/upload-artifact@v7`,
  ]);
});

test("ignores uses text in scripts and unrelated data keys", () => {
  const result = runChecker([
    "name: ci",
    "on: push",
    "env:",
    "  uses: actions/checkout@v4",
    "jobs:",
    "  build:",
    "    runs-on: ubuntu-latest",
    "    env: {uses: actions/checkout@v4}",
    "    steps:",
    `      - uses: actions/checkout@${sha}`,
    "        with:",
    "          uses: actions/setup-node@v6",
    "      - name: Emit workflow",
    "        run: |",
    "          cat <<'YAML' > generated.yml",
    "          jobs:",
    "            nested:",
    "              uses: octo-org/shared/.github/workflows/build.yml@main",
    "              steps:",
    "                - uses: actions/checkout@v4",
    "          uses: actions/cache@v4",
    "          YAML",
    "      - name: Folded script",
    "        run: >-",
    "          echo uses: actions/checkout@v4",
    "          && echo done",
    "      - uses: >-",
    `          actions/setup-node@${sha}`,
    "      - uses:",
    `          "actions/cache@${sha}"`,
    "  containers:",
    "    runs-on: ubuntu-latest",
    "    services:",
    '      uses: {image: "uses: actions/checkout@v4"}',
    `    steps: [{run: "uses: actions/checkout@v4", uses: "actions/checkout@${sha}"}]`,
  ]);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /Supply-chain pinning checks passed/);
});

test("reports only parsed step fields after a heredoc", () => {
  const result = runChecker([
    ...header,
    "      - name: Heredoc",
    "        run: |",
    "          cat <<'YAML'",
    "          - uses: actions/checkout@v4",
    "          YAML",
    "      - uses: actions/setup-node@v6",
  ]);
  assert.equal(result.status, 1, result.stdout);
  assert.deepEqual(reportedErrors(result), [`- ${file}:12: mutable action actions/setup-node@v6`]);
});

test("resolves anchored action references", () => {
  const result = runChecker([
    "name: ci",
    "on: push",
    "x-defaults:",
    `  checkout: &checkout {uses: "actions/checkout@${sha}"}`,
    "  node: &node actions/setup-node@v6",
    "jobs:",
    "  build:",
    "    runs-on: ubuntu-latest",
    "    steps:",
    "      - *checkout",
    "      - uses: *node",
    "      - &cache {uses: actions/cache@v4}",
    "      - *cache",
  ]);
  assert.equal(result.status, 1, result.stdout);
  assert.deepEqual(reportedErrors(result), [
    `- ${file}:11: mutable action actions/setup-node@v6`,
    `- ${file}:12: mutable action actions/cache@v4`,
  ]);
});

test("fails closed on invalid or unsupported workflow structure", () => {
  const cases = [
    [["name: ci", "on: push"], "invalid workflow: missing jobs"],
    [["name: ci", "on: push", "jobs: [build]"], `${file}:3: invalid workflow: expected jobs mapping`],
    [[...header, "      uses: actions/checkout@v4"], "invalid workflow: expected steps sequence"],
    [[...header, `      - actions/checkout@${sha}`], `${file}:7: invalid workflow: expected step mapping`],
    [[...header, "      - uses: [actions/checkout@v4]"], `${file}:7: invalid workflow: expected scalar action ref`],
    [
      [...header, `      - &base {uses: "actions/checkout@${sha}"}`, "      - <<: *base", "        name: Merged"],
      `${file}:8: invalid workflow: unsupported merge key`,
    ],
    [[...header, "      - uses: *missing"], `${file}:7: invalid workflow: unknown alias missing`],
    [
      [...header, `      - &step {uses: "actions/checkout@${sha}"}`, `      - &step {uses: "actions/cache@${sha}"}`],
      "invalid workflow: duplicate anchor step",
    ],
    [["name: ci", "on: push", "jobs: {build: [}"], "invalid workflow: Psych::SyntaxError"],
    [["name: ci", "on: push", "jobs: {}", "---", "jobs: {}"], "invalid workflow: expected one YAML document"],
  ];
  for (const [lines, expected] of cases) {
    const result = runChecker(lines);
    assert.equal(result.status, 1, result.stdout);
    assert.equal(result.messages[0], "Supply-chain pinning check failed:");
    assert.ok(reportedErrors(result).some((message) => message.includes(expected)), result.stderr);
  }
});
