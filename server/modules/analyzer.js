const { analyzeSender } = require("./senderAnalysis");
const { analyzeText } = require("./textAnalysis");
const { analyzeUrls } = require("./urlInspection");
const { analyzeAttachments } = require("./attachmentCheck");
const { checkSafeBrowsing } = require("./safeBrowsing");
const { classify, getRecommendations } = require("./riskScoring");

// Each detection module, in the order its reasons are shown to the user.
const MODULES = {
  sender: (parsed) => analyzeSender(parsed.sender),
  text: (parsed) => analyzeText(parsed.subject, parsed.body),
  url: (parsed) => analyzeUrls(parsed.urls, parsed.links),
  attachment: (parsed) => analyzeAttachments(parsed.attachments),
  safeBrowsing: (parsed) => checkSafeBrowsing(parsed.urls),
};

const MODULE_NAMES = Object.keys(MODULES);

// Runs every module. Modules listed in `skip` return zero points
// (used by the ablation study and to evaluate without Google).
async function runModules(parsed, { skip = [] } = {}) {
  const results = {};

  for (const name of MODULE_NAMES) {
    results[name] = skip.includes(name)
      ? { points: 0, reasons: [] }
      : await MODULES[name](parsed);
  }

  return results;
}

// Adds up the points of the modules, caps the score at 100 and classifies it.
function combine(moduleResults) {
  const results = Object.values(moduleResults);
  const totalPoints = results.reduce((sum, result) => sum + result.points, 0);
  const score = Math.min(totalPoints, 100);
  const classification = classify(score);

  return {
    score: score,
    classification: classification,
    reasons: results.flatMap((result) => result.reasons),
    recommendations: getRecommendations(classification),
  };
}

async function analyzeEmail(parsed, options) {
  const moduleResults = await runModules(parsed, options);
  return { ...combine(moduleResults), parsed: parsed };
}

module.exports = { analyzeEmail, runModules, combine, MODULE_NAMES };
