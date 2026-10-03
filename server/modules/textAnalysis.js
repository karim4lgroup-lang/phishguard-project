const CATEGORIES = [
  {
    name: "urgency",
    points: 10,
    message: "The email uses urgent language to pressure you into acting quickly",
    messageAr: "الإيميل يستخدم لغة مستعجلة للضغط عليك حتى تتصرف بسرعة",
    phrases: ["urgent", "immediately", "act now", "within 24 hours", "as soon as possible", "right away", "final notice", "last chance", "expires today"],
  },
  {
    name: "threat",
    points: 10,
    message: "The email threatens negative consequences if you do not act",
    messageAr: "الإيميل يهددك بعواقب سيئة إذا لم تتصرف",
    phrases: ["suspended", "will be closed", "locked", "unauthorized", "legal action", "deactivated", "restricted", "terminated"],
  },
  {
    name: "credential",
    points: 15,
    message: "The email asks you to provide or confirm sensitive information",
    messageAr: "الإيميل يطلب منك إدخال أو تأكيد معلومات حساسة",
    phrases: ["password", "verify your", "confirm your", "click here to verify", "login details", "credit card", "bank account", "pin code", "security code"],
  },
  {
    name: "reward",
    points: 10,
    message: "The email promises a reward or prize, which is a common trick",
    messageAr: "الإيميل يعدك بجائزة أو مكافأة، وهذه حيلة شائعة",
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
      const words = found.join('", "');
      result.points += category.points;
      result.reasons.push({
        en: `${category.message} (found: "${words}").`,
        ar: `${category.messageAr} (الكلمات المكتشفة: "${words}").`,
      });
    }
  }

  return result;
}

module.exports = { analyzeText };