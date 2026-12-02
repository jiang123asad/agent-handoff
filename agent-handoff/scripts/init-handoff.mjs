#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PROFILES = ["paper", "code", "cad", "doc", "generic"];

function fail(msg) {
  console.error(`init-handoff: ${msg}`);
  process.exit(1);
}

function parseArgs(argv) {
  const out = { type: "generic", root: process.cwd(), force: false, help: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--type") out.type = argv[++i];
    else if (arg === "--root") out.root = argv[++i];
    else if (arg === "--force") out.force = true;
    else if (arg === "--help" || arg === "-h") out.help = true;
    else fail(`unknown argument: ${arg}`);
  }
  return out;
}

const args = parseArgs(process.argv.slice(2));

if (args.help) {
  console.log(`Usage: node init-handoff.mjs [--type <${PROFILES.join("|")}>] [--root <path>] [--force]

Creates:
  <root>/_handoff/   task, acceptance, plan, state, manifest, prompts, handoff.ps1
  <root>/result/     artifacts
  <root>/review/     plan and result review rounds
  <root>/sources/    paper and doc profiles only

Existing files are kept unless --force is passed.`);
  process.exit(0);
}

if (!PROFILES.includes(args.type)) {
  fail(`unknown type "${args.type}". Use: ${PROFILES.join(", ")}`);
}

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const templateDir = path.resolve(scriptDir, "..", "assets", "templates");
if (!fs.existsSync(templateDir)) fail(`templates not found: ${templateDir}`);

const root = path.resolve(args.root);
const handoffDir = path.join(root, "_handoff");
const dirs = [
  handoffDir,
  path.join(root, "result"),
  path.join(root, "review"),
];
if (args.type === "paper" || args.type === "doc") {
  dirs.push(path.join(root, "sources"));
}

for (const dir of dirs) fs.mkdirSync(dir, { recursive: true });

const today = new Date().toISOString().slice(0, 10);
const created = [];
const kept = [];

const PROFILE_ONLY = {
  "claims.csv": "paper",
  "numbers.csv": "paper",
  "readback.txt": "cad",
};
const DESTINATION = {
  "claims.csv": "_handoff",
  "numbers.csv": "_handoff",
  "readback.txt": "result",
};

for (const name of fs.readdirSync(templateDir)) {
  const src = path.join(templateDir, name);
  if (!fs.statSync(src).isFile()) continue;
  const requiredType = PROFILE_ONLY[name];
  if (requiredType && args.type !== requiredType) continue;
  const destDir = path.join(root, DESTINATION[name] || "_handoff");
  const dest = path.join(destDir, name);
  if (fs.existsSync(dest) && !args.force) {
    kept.push(name);
    continue;
  }
  let text = fs.readFileSync(src, "utf8");
  text = text.replaceAll("{{TYPE}}", args.type).replaceAll("{{DATE}}", today);
  fs.writeFileSync(dest, text, "utf8");
  created.push(name);
}

console.log(`type: ${args.type}`);
console.log(`root: ${root}`);
console.log(`created: ${created.length ? created.join(", ") : "-"}`);
if (kept.length) console.log(`kept: ${kept.join(", ")} (use --force to overwrite)`);
console.log("");
console.log("Next:");
console.log("  1. Fill _handoff/task.md with the original wording and absolute input paths.");
console.log("  2. Fill _handoff/acceptance.md from references/<type>.md.");
console.log("  3. Give _handoff/builder_prompt.txt to the executor; it writes plan.md first.");
console.log("  4. Plan gate: run _handoff/handoff.ps1 -Stage plan.");
console.log("  5. Result gate: run _handoff/handoff.ps1 after execution.");
