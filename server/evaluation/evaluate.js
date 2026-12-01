// PhishGuard evaluation and ablation study.
//
// Usage (from the server folder):
//   node evaluation/evaluate.js --phishing <folder> --legit <folder> [--limit 500] [--legit-offset 0] [--safe-browsing]
//
// --legit-offset skips the first N legitimate emails, so a test run can use
// different legitimate emails from the ones used while developing the rules.
//
// Each folder can hold single email files (.eml or no extension) and/or
// mbox files that contain many emails (like the Nazario phishing corpus).
// The results are printed and saved in evaluation/results/.

const fs = require("fs");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const { parseEml } = require("../modules/parser");
const { runModules, MODULE_NAMES } = require("../modules/analyzer");
const { classify } = require("../modules/riskScoring");

// ---------- reading the dataset ----------

function readArgs() {
  const args = process.argv.slice(2);
  const get = (name) => {
    const i = args.indexOf(name);
    return i === -1 ? null : args[i + 1];
  };
  return {
    phishing: get("--phishing"),
    legit: get("--legit"),
    limit: Number(get("--limit")) || Infinity,
    legitOffset: Number(get("--legit-offset")) || 0,
    safeBrowsing: args.includes("--safe-browsing"),
  };
}

function listFiles(folder) {
  const files = [];
  for (const entry of fs.readdirSync(folder, { withFileTypes: true })) {
    const full = path.join(folder, entry.name);
    if (entry.isDirectory()) files.push(...listFiles(full));
    else if (!entry.name.startsWith(".")) files.push(full);
  }
  return files.sort();
}

// An mbox file starts each email with a line "From sender date".
function splitEmails(buffer) {
  const text = buffer.toString("latin1");
  if (!text.startsWith("From ")) return [buffer];

  return text
    .split(/\r?\n(?=From \S+.*\r?\n)/)
    .map((part) => part.replace(/^From .*\r?\n/, ""))
    .filter((part) => part.trim().length > 0)
    // The first message of a Nazario mbox file is a mail-system placeholder, not an email.
    .filter((part) => !/^Subject: DON'T DELETE THIS MESSAGE -- FOLDER INTERNAL DATA/m.test(part))
    .map((part) => Buffer.from(part, "latin1"));
}

function loadEmails(folder, label, limit, offset) {
  const emails = [];
  for (const file of listFiles(folder)) {
    const messages = splitEmails(fs.readFileSync(file));
    messages.forEach((buffer, index) => {
      const name = messages.length > 1 ? `${path.basename(file)}#${index + 1}` : path.basename(file);
      emails.push({ name, label, buffer });
    });
    if (emails.length >= offset + limit) break;
  }
  return emails.slice(offset, offset + limit);
}

// ---------- scoring ----------

function metrics(rows, threshold, skip = []) {
  let tp = 0, fp = 0, tn = 0, fn = 0;

  for (const row of rows) {
    const total = MODULE_NAMES.filter((m) => !skip.includes(m)).reduce((sum, m) => sum + row.points[m], 0);
    const score = Math.min(total, 100);
    const predictedPhishing = score > threshold;
    const isPhishing = row.label === "phishing";

    if (predictedPhishing && isPhishing) tp++;
    else if (predictedPhishing && !isPhishing) fp++;
    else if (!predictedPhishing && !isPhishing) tn++;
    else fn++;
  }

  const ratio = (a, b) => (b === 0 ? 0 : a / b);
  const precision = ratio(tp, tp + fp);
  const recall = ratio(tp, tp + fn);

  return {
    tp, fp, tn, fn,
    accuracy: ratio(tp + tn, rows.length),
    precision,
    recall,
    f1: ratio(2 * precision * recall, precision + recall),
    falsePositiveRate: ratio(fp, fp + tn),
  };
}

const pct = (x) => `${(x * 100).toFixed(1)}%`;

function row(name, m) {
  return `| ${name} | ${pct(m.accuracy)} | ${pct(m.precision)} | ${pct(m.recall)} | ${pct(m.f1)} | ${pct(m.falsePositiveRate)} |`;
}

const HEADER = "| Configuration | Accuracy | Precision | Recall | F1 | False positive rate |\n|---|---|---|---|---|---|";

// ---------- main ----------

async function main() {
  const options = readArgs();
  if (!options.phishing || !options.legit) {
    console.log("Usage: node evaluation/evaluate.js --phishing <folder> --legit <folder> [--limit 500] [--legit-offset 0] [--safe-browsing]");
    process.exit(1);
  }

  const emails = [
    ...loadEmails(options.phishing, "phishing", options.limit, 0),
    ...loadEmails(options.legit, "legit", options.limit, options.legitOffset),
  ];

  const skip = options.safeBrowsing ? [] : ["safeBrowsing"];
  const active = MODULE_NAMES.filter((m) => !skip.includes(m));
  const rows = [];
  let unreadable = 0;

  for (const [i, email] of emails.entries()) {
    try {
      const parsed = await parseEml(email.buffer);
      const results = await runModules(parsed, { skip });
      const points = Object.fromEntries(MODULE_NAMES.map((m) => [m, results[m].points]));
      const reasons = Object.values(results).flatMap((r) => r.reasons.map((x) => x.en));
      rows.push({ name: email.name, label: email.label, points, reasons });
    } catch {
      unreadable++;
    }
    if ((i + 1) % 100 === 0) console.log(`Analysed ${i + 1} / ${emails.length}`);
  }

  const phishingCount = rows.filter((r) => r.label === "phishing").length;
  const legitCount = rows.length - phishingCount;

  // Main results at both thresholds
  const lines = [];
  lines.push("# PhishGuard evaluation results", "");
  lines.push(`Date: ${new Date().toISOString().slice(0, 10)}`);
  lines.push(`Folders: ${options.phishing} and ${options.legit} (legitimate offset ${options.legitOffset}, limit ${options.limit} each)`);
  lines.push(`Emails analysed: ${rows.length} (${phishingCount} phishing, ${legitCount} legitimate), ${unreadable} could not be read`);
  lines.push(`Modules: ${active.join(", ")}${options.safeBrowsing ? "" : " (Google Safe Browsing off)"}`, "");

  const thresholds = [
    { value: 30, title: "Flagged = Suspicious or Likely Phishing (score > 30)" },
    { value: 60, title: "Flagged = Likely Phishing only (score > 60)" },
  ];

  for (const t of thresholds) {
    const m = metrics(rows, t.value);
    lines.push(`## ${t.title}`, "");
    lines.push("| | Predicted phishing | Predicted legitimate |", "|---|---|---|");
    lines.push(`| Actually phishing | TP = ${m.tp} | FN = ${m.fn} |`);
    lines.push(`| Actually legitimate | FP = ${m.fp} | TN = ${m.tn} |`, "");
    lines.push(HEADER, row("All modules", m), "");
  }

  // Ablation: remove one module at a time
  lines.push("## Ablation study (score > 30)", "");
  lines.push(HEADER, row("All modules", metrics(rows, 30)));
  for (const m of active) lines.push(row(`Without ${m}`, metrics(rows, 30, [...skip, m])));
  lines.push("");

  // How often each module fired, per class
  lines.push("## How often each module found something", "");
  lines.push("| Module | Phishing emails | Legitimate emails |", "|---|---|---|");
  for (const m of active) {
    const fired = (label) => rows.filter((r) => r.label === label && r.points[m] > 0).length;
    lines.push(`| ${m} | ${fired("phishing")} / ${phishingCount} | ${fired("legit")} / ${legitCount} |`);
  }
  lines.push("");

  // Examples for the discussion chapter
  const scoreOf = (r) => Math.min(active.reduce((s, m) => s + r.points[m], 0), 100);
  const examples = (label, wrong) =>
    rows.filter((r) => r.label === label && wrong(scoreOf(r))).slice(0, 5);

  lines.push("## Examples of mistakes (score > 30)", "");
  lines.push("Missed phishing (false negatives):");
  for (const r of examples("phishing", (s) => s <= 30)) lines.push(`- ${r.name}: score ${scoreOf(r)} (${classify(scoreOf(r))})`);
  lines.push("", "Legitimate emails flagged (false positives):");
  for (const r of examples("legit", (s) => s > 30)) {
    lines.push(`- ${r.name}: score ${scoreOf(r)}. ${r.reasons.join(" | ")}`);
  }

  const report = lines.join("\n");
  console.log("\n" + report);

  const outDir = path.join(__dirname, "results");
  fs.mkdirSync(outDir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
  fs.writeFileSync(path.join(outDir, `results-${stamp}.md`), report);
  fs.writeFileSync(
    path.join(outDir, `scores-${stamp}.csv`),
    ["name,label," + active.join(",") + ",score"]
      .concat(rows.map((r) => [JSON.stringify(r.name), r.label, ...active.map((m) => r.points[m]), scoreOf(r)].join(",")))
      .join("\n")
  );
  console.log(`\nSaved to ${outDir}`);
}

main();
