"use strict";

const assert = require("assert");
const { spawnSync } = require("child_process");
const path = require("path");

const commitlintBin = path.resolve(
  __dirname,
  "../node_modules/.bin",
  process.platform === "win32" ? "commitlint.cmd" : "commitlint"
);

function lint(message) {
  const res = spawnSync(commitlintBin, ["--config", ".commitlintrc.js"], {
    input: message,
    encoding: "utf8",
    cwd: path.resolve(__dirname, "..")
  });
  return {
    ok: res.status === 0,
    output: (res.stdout || "") + (res.stderr || "")
  };
}

const validMessages = [
  "Feature(api): add new endpoint",
  "Fix(auth): handle expired token",
  "Build(deps): upgrade commitlint",
  "CI(actions): add smoke tests",
  "Docs(readme): update installation instructions",
  "Refactor: simplify rule exports",
  "Test(rules): verify commitlint config"
];

const invalidMessages = [
  { msg: "feat(api): lowercase type should fail", reason: "lowercase type" },
  { msg: "Unknown(api): unlisted type should fail", reason: "unknown type" },
  { msg: "Fix(API): uppercase scope should fail", reason: "uppercase scope" },
  { msg: "Fix(api): Capitalized subject should fail", reason: "sentence-case subject" },
  { msg: "Fix(api): trailing period should fail.", reason: "subject full stop" },
  { msg: "Fix(api): ", reason: "empty subject" }
];

for (const msg of validMessages) {
  const res = lint(msg);
  assert.strictEqual(res.ok, true, `Expected valid commit to pass: "${msg}"\n${res.output}`);
}

for (const { msg, reason } of invalidMessages) {
  const res = lint(msg);
  assert.strictEqual(res.ok, false, `Expected invalid commit (${reason}) to fail: "${msg}"`);
}

console.log(
  `All ${validMessages.length + invalidMessages.length} commitlint config tests passed!`
);
