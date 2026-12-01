// Phrases are in English and Arabic. Each category counts only once.
const CATEGORIES = [
  {
    name: "urgency",
    points: 10,
    message: "The email uses urgent language to pressure you into acting quickly",
    messageAr: "الإيميل يستخدم لغة مستعجلة للضغط عليك حتى تتصرف بسرعة",
    phrases: [
      "urgent", "immediately", "act now", "within 24 hours", "within 48 hours", "as soon as possible", "right away",
      "final notice", "last chance", "expires today", "action required", "respond immediately", "expires soon",
      "عاجل", "فورا", "فوراً", "على الفور", "خلال 24 ساعة", "آخر فرصة",
    ],
  },
  {
    name: "threat",
    points: 10,
    message: "The email threatens negative consequences if you do not act",
    messageAr: "الإيميل يهددك بعواقب سيئة إذا لم تتصرف",
    phrases: [
      "suspended", "will be closed", "locked", "unauthorized", "legal action", "deactivated", "restricted", "terminated",
      "suspicious activity", "unusual activity", "unusual sign-in", "has been disabled", "will be deleted",
      "password expires", "password has expired", "mailbox is full", "storage is full", "exceeded your storage",
      "سيتم إيقاف", "تم إيقاف", "سيتم تعليق", "تم تعليق", "سيتم إغلاق", "سيتم حظر", "نشاط مشبوه", "دخول غير معتاد",
    ],
  },
  {
    name: "credential",
    points: 15,
    message: "The email asks you to provide or confirm sensitive information",
    messageAr: "الإيميل يطلب منك إدخال أو تأكيد معلومات حساسة",
    phrases: [
      "password", "verify your", "confirm your", "click here to verify", "login details", "credit card", "bank account",
      "pin code", "security code", "update your", "sign in to your", "log in to your", "verify your identity",
      "account verification", "billing information", "payment information", "payment details",
      "كلمة المرور", "كلمة السر", "الرقم السري", "رقم البطاقة", "رمز التحقق", "تحديث بياناتك", "تأكيد حسابك", "تأكيد بياناتك",
    ],
  },
  {
    name: "reward",
    points: 10,
    message: "The email promises a reward or prize, which is a common trick",
    messageAr: "الإيميل يعدك بجائزة أو مكافأة، وهذه حيلة شائعة",
    phrases: [
      "you have won", "you've won", "congratulations", "prize", "free gift", "gift card", "lottery", "claim your",
      "reward", "inheritance", "selected to receive",
      "مبروك", "لقد ربحت", "فزت", "جائزة", "هدية مجانية",
    ],
  },
];

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// English phrases must match whole words ("prize" is not found in "surprized").
// \b does not work with Arabic letters, so Arabic phrases are matched as they are.
function containsPhrase(text, phrase) {
  if (/^[\x00-\x7F]+$/.test(phrase)) {
    return new RegExp(`\\b${escapeRegex(phrase)}\\b`, "i").test(text);
  }
  return text.includes(phrase);
}

function findPhrases(text, phrases) {
  return phrases.filter((phrase) => containsPhrase(text, phrase));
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
