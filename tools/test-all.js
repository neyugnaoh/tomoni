#!/usr/bin/env node
/* Runs every check in one go (used by the pre-push hook):  node tools/test-all.js
 * Exit code 1 if anything fails. Add new test scripts to CHECKS. */
const { spawnSync } = require("child_process");
const path = require("path");
const ROOT = path.join(__dirname, "..");
const CHECKS = [
  ["syntax: app.js", ["node", "--check", "app.js"]],
  ["syntax: sw.js", ["node", "--check", "sw.js"]],
  ["smoke (views, URLs, data drift)", ["node", "tools/smoke.js"]],
  ["lumina handoff protocol", ["node", "tools/test-handoff.js"]],
];
let failed = 0;
for (const [name, [cmd, ...args]] of CHECKS) {
  const r = spawnSync(cmd, args, { cwd: ROOT, encoding: "utf8" });
  const ok = r.status === 0;
  console.log(`${ok ? "ok  " : "FAIL"} ${name}`);
  if (!ok) { failed++; console.log((r.stdout || "").split("\n").filter((l) => /FAIL|Error|missing/.test(l)).slice(0, 12).join("\n") + (r.stderr ? "\n" + r.stderr.split("\n").slice(0, 8).join("\n") : "")); }
}
console.log(failed ? `\n${failed} check(s) failed` : "\nall checks passed");
process.exit(failed ? 1 : 0);
