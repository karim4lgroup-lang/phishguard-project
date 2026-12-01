const { compact, hasMixedScripts } = require("./lookalike");

// Well-known brands and their official email domains.
const BRANDS = {
  paypal: ["paypal.com"],
  amazon: ["amazon.com", "amazon.eg", "amazon.co.uk"],
  apple: ["apple.com", "icloud.com"],
  microsoft: ["microsoft.com", "outlook.com", "live.com"],
  office365: ["microsoft.com", "office.com", "office365.com"],
  outlook: ["microsoft.com", "outlook.com"],
  onedrive: ["microsoft.com", "onedrive.com"],
  sharepoint: ["microsoft.com", "sharepoint.com"],
  google: ["google.com"],
  netflix: ["netflix.com"],
  facebook: ["facebook.com", "facebookmail.com"],
  instagram: ["instagram.com", "mail.instagram.com"],
  whatsapp: ["whatsapp.com"],
  linkedin: ["linkedin.com"],
  dropbox: ["dropbox.com", "dropboxmail.com"],
  docusign: ["docusign.com", "docusign.net"],
  adobe: ["adobe.com"],
  dhl: ["dhl.com", "dhl.de"],
  fedex: ["fedex.com"],
  usps: ["usps.com", "usps.gov"],
  wellsfargo: ["wellsfargo.com"],
  bankofamerica: ["bankofamerica.com", "bofa.com"],
  banquemisr: ["banquemisr.com"],
};

function parseSender(senderText) {
  if (!senderText) return null;

  const match = senderText.match(/^(.*?)\s*<([^>]+)>/);
  let displayName = "";
  let email = "";

  if (match) {
    displayName = match[1].replace(/"/g, "").trim();
    email = match[2].trim().toLowerCase();
  } else {
    email = senderText.trim().toLowerCase();
  }

  const domain = email.includes("@") ? email.split("@")[1] : "";
  return { displayName, email, domain };
}

function isOfficialDomain(domain, officialDomains) {
  return officialDomains.some(
    (official) => domain === official || domain.endsWith("." + official)
  );
}

// The last two parts of a domain: "mail.paypal.com" -> "paypal.com".
function baseDomain(domain) {
  return domain.toLowerCase().split(".").slice(-2).join(".");
}

function analyzeSender(senderText) {
  const result = { points: 0, reasons: [] };
  const sender = parseSender(senderText);

  if (!sender || !sender.domain) {
    return result;
  }

  // 1. A brand name in the sender name, sent from a domain that is not the brand's.
  //    compact() also catches look-alikes such as "NetfIlx" or "WеllsFаrgо".
  const name = compact(sender.displayName);

  for (const brand in BRANDS) {
    if (name.includes(compact(brand)) && !isOfficialDomain(sender.domain, BRANDS[brand])) {
      result.points += 25;
      result.reasons.push({
        en: `The sender claims to be "${sender.displayName}", but the email comes from "${sender.domain}", which is not an official ${brand} domain.`,
        ar: `المرسل يدّعي أنه "${sender.displayName}"، لكن الإيميل قادم من "${sender.domain}"، وهذا ليس نطاقًا رسميًا لشركة ${brand}.`,
      });
      break;
    }
  }

  // 2. Letters from another alphabet hidden inside the sender name.
  if (hasMixedScripts(sender.displayName)) {
    result.points += 20;
    result.reasons.push({
      en: `The sender name "${sender.displayName}" mixes letters from different alphabets that look the same, a trick to imitate a known name.`,
      ar: `اسم المرسل "${sender.displayName}" يخلط حروفًا من أبجديات مختلفة تبدو متشابهة، وهذه حيلة لتقليد اسم معروف.`,
    });
  }

  // 3. The sender name shows a different email address or website than the real one.
  const emailInName = sender.displayName.match(/[\w.+-]+@[\w-]+\.[\w.]+/);
  const domainInName = sender.displayName.match(/\b(?:[a-z0-9-]+\.)+[a-z]{2,}\b/i);

  if (emailInName && emailInName[0].toLowerCase() !== sender.email) {
    result.points += 20;
    result.reasons.push({
      en: `The sender name shows "${emailInName[0]}", but the real address is "${sender.email}".`,
      ar: `اسم المرسل يُظهر العنوان "${emailInName[0]}"، لكن العنوان الحقيقي هو "${sender.email}".`,
    });
  } else if (!emailInName && domainInName && baseDomain(domainInName[0]) !== baseDomain(sender.domain)) {
    result.points += 20;
    result.reasons.push({
      en: `The sender name shows the website "${domainInName[0]}", but the email comes from "${sender.domain}".`,
      ar: `اسم المرسل يُظهر الموقع "${domainInName[0]}"، لكن الإيميل قادم من "${sender.domain}".`,
    });
  }

  return result;
}

module.exports = { analyzeSender, parseSender, BRANDS, baseDomain };
