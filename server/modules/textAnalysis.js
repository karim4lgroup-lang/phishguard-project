const CATEGORIES = [
  {
    name: "urgency",
    points: 10,
    message: "The email uses urgent language to pressure you into acting quickly",
    phrases: ["urgent", "immediately", "act now", "within 24 hours", "as soon as possible", "right away", "final notice", "last chance", "expires today"],
  },
  {
    name: "threat",
    points: 10,
    message: "The email threatens negative consequences if you do not act",
    phrases: ["suspended", "will be closed", "locked", "unauthorized", "legal action", "deactivated", "restricted", "terminated"],
  },
  {
    name: "credential",
    points: 15,
    message: "The email asks you to provide or confirm sensitive information",
    phrases: ["password", "verify your", "confirm your", "click here to verify", "login details", "credit card", "bank account", "pin code", "security code"],
  },
  {
    name: "reward",
    points: 10,
    message: "The email promises a reward or prize, which is a common trick",
    phrases: ["you have won", "congratulations", "prize", "free gift", "lottery", "claim your", "reward", "inheritance"],
  },
];

function findPhrases(text, phrases) {
  return phrases.filter((phrase) => new RegExp(`\\b${phrase}\\b`, "i").test(text));
}

function analyzeText(subject, body) {
  const result = { points: 0, reasons: [] };
  const text = `${subject || ""} ${body || ""}`;

  for (const category of CATEGORIES) {
    const found = findPhrases(text, category.phrases);

    if (found.length > 0) {
      result.points += category.points;
      result.reasons.push(`${category.message} (found: "${found.join('", "')}").`);
    }
  }

  return result;
}

module.exports = { analyzeText };