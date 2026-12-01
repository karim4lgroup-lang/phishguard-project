const { BRANDS, baseDomain } = require("./senderAnalysis");

const SHORTENERS = ["bit.ly", "tinyurl.com", "goo.gl", "t.co", "ow.ly", "is.gd", "buff.ly", "cutt.ly", "rebrand.ly", "shorturl.at"];

// Domain endings that security reports list among the most abused for phishing and spam.
const RISKY_TLDS = ["xyz", "top", "best", "icu", "buzz", "click", "link", "rest", "monster", "cfd", "sbs", "cyou", "bond", "tk", "ml", "ga", "cf", "gq", "zip", "mov"];

function getHostname(url) {
  try {
    return new URL(url).hostname.toLowerCase();
  } catch (error) {
    return null;
  }
}

function isIpAddress(hostname) {
  return /^\d{1,3}(\.\d{1,3}){3}$/.test(hostname);
}

function isOfficialDomain(hostname, officialDomains) {
  return officialDomains.some(
    (official) => hostname === official || hostname.endsWith("." + official)
  );
}

function levenshtein(a, b) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[a.length][b.length];
}

function checkBrand(hostname) {
  for (const brand in BRANDS) {
    if (isOfficialDomain(hostname, BRANDS[brand])) return null;
  }

  for (const brand in BRANDS) {
    if (hostname.includes(brand)) return { type: "impersonation", brand };
  }

  const labels = hostname.split(".");
  const name = labels.length >= 2 ? labels[labels.length - 2] : labels[0];
  const words = name.split("-");

  // Short brand names are too close to normal words (adobe/adore), so only
  // brands of 6+ letters are checked, and 2 changes are allowed only for long ones.
  for (const brand in BRANDS) {
    if (brand.length < 6) continue;
    const maxDistance = brand.length >= 7 ? 2 : 1;
    for (const word of words) {
      const distance = levenshtein(word, brand);
      if (word.length >= 4 && distance >= 1 && distance <= maxDistance) {
        return { type: "typosquatting", brand, word };
      }
    }
  }

  return null;
}

// A link whose visible text shows one website but which opens another.
function findMismatchedLink(links) {
  for (const link of links || []) {
    const shown = (link.text || "").match(/(?:https?:\/\/)?((?:[a-z0-9-]+\.)+[a-z]{2,})/i);
    const target = getHostname(link.href);
    if (!shown || !target || !/^https?:/i.test(link.href)) continue;
    if (baseDomain(shown[1]) !== baseDomain(target)) {
      return { shown: shown[1], target };
    }
  }
  return null;
}

function analyzeUrls(urls, links = []) {
  const result = { points: 0, reasons: [] };
  const shortened = [];
  const ipBased = [];
  const riskyEnding = [];
  const international = [];
  let typosquat = null;
  let impersonation = null;

  for (const url of urls || []) {
    const hostname = getHostname(url);
    if (!hostname) continue;

    if (SHORTENERS.includes(hostname.replace(/^www\./, ""))) shortened.push(url);
    if (isIpAddress(hostname)) ipBased.push(url);
    if (RISKY_TLDS.includes(hostname.split(".").pop())) riskyEnding.push(hostname);
    if (hostname.split(".").some((label) => label.startsWith("xn--"))) international.push(hostname);

    const brandCheck = checkBrand(hostname);
    if (brandCheck && brandCheck.type === "typosquatting" && !typosquat) typosquat = { url, ...brandCheck };
    if (brandCheck && brandCheck.type === "impersonation" && !impersonation) impersonation = { url, ...brandCheck };
  }

  if (shortened.length > 0) {
    result.points += 15;
    result.reasons.push({
      en: `The email contains shortened links that hide the real destination: ${shortened.join(", ")}.`,
      ar: `الإيميل يحتوي على روابط مختصرة تُخفي وجهتها الحقيقية: ${shortened.join(", ")}.`,
    });
  }

  if (ipBased.length > 0) {
    result.points += 15;
    result.reasons.push({
      en: `The email contains links that use a number address (IP) instead of a website name: ${ipBased.join(", ")}.`,
      ar: `الإيميل يحتوي على روابط تستخدم عنوانًا رقميًا (IP) بدلًا من اسم موقع: ${ipBased.join(", ")}.`,
    });
  }

  if (typosquat) {
    result.points += 20;
    result.reasons.push({
      en: `The link "${typosquat.url}" looks like ${typosquat.brand} but is spelled differently ("${typosquat.word}"). This trick is called typosquatting.`,
      ar: `الرابط "${typosquat.url}" يشبه ${typosquat.brand} لكنه مكتوب بشكل مختلف ("${typosquat.word}"). هذه الحيلة اسمها انتحال النطاق (Typosquatting).`,
    });
  }

  if (impersonation) {
    result.points += 20;
    result.reasons.push({
      en: `The link "${impersonation.url}" uses the name ${impersonation.brand} but does not belong to the official ${impersonation.brand} website.`,
      ar: `الرابط "${impersonation.url}" يستخدم اسم ${impersonation.brand} لكنه لا ينتمي للموقع الرسمي لـ ${impersonation.brand}.`,
    });
  }

  const mismatch = findMismatchedLink(links);
  if (mismatch) {
    result.points += 20;
    result.reasons.push({
      en: `A link shows the website "${mismatch.shown}" but actually opens "${mismatch.target}".`,
      ar: `أحد الروابط يُظهر الموقع "${mismatch.shown}" لكنه في الحقيقة يفتح "${mismatch.target}".`,
    });
  }

  if (riskyEnding.length > 0) {
    const names = [...new Set(riskyEnding)].join(", ");
    result.points += 10;
    result.reasons.push({
      en: `The email links to websites with an ending often used by scammers: ${names}.`,
      ar: `الإيميل يحتوي على روابط لمواقع بامتداد يستخدمه المحتالون كثيرًا: ${names}.`,
    });
  }

  if (international.length > 0) {
    const names = [...new Set(international)].join(", ");
    result.points += 15;
    result.reasons.push({
      en: `The email links to a website name written with international letters, which can imitate a known website: ${names}.`,
      ar: `الإيميل يحتوي على رابط لموقع مكتوب بحروف دولية يمكن أن تقلّد موقعًا معروفًا: ${names}.`,
    });
  }

  return result;
}

module.exports = { analyzeUrls, levenshtein, checkBrand, findMismatchedLink };
