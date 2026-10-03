const BRANDS = {
  paypal: ["paypal.com"],
  amazon: ["amazon.com", "amazon.eg", "amazon.co.uk"],
  apple: ["apple.com", "icloud.com"],
  microsoft: ["microsoft.com", "outlook.com", "live.com"],
  google: ["google.com"],
  netflix: ["netflix.com"],
  facebook: ["facebook.com", "facebookmail.com"],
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

function analyzeSender(senderText) {
  const result = { points: 0, reasons: [] };
  const sender = parseSender(senderText);

  if (!sender || !sender.domain) {
    return result;
  }

  const nameLower = sender.displayName.toLowerCase();

  for (const brand in BRANDS) {
    if (nameLower.includes(brand) && !isOfficialDomain(sender.domain, BRANDS[brand])) {
      result.points += 25;
      result.reasons.push({
        en: `The sender claims to be "${sender.displayName}", but the email comes from "${sender.domain}", which is not an official ${brand} domain.`,
        ar: `المرسل يدّعي أنه "${sender.displayName}"، لكن الإيميل قادم من "${sender.domain}"، وهذا ليس نطاقًا رسميًا لشركة ${brand}.`,
      });
      break;
    }
  }

  const emailInName = sender.displayName.match(/[\w.+-]+@[\w-]+\.[\w.]+/);
  if (emailInName && emailInName[0].toLowerCase() !== sender.email) {
    result.points += 20;
    result.reasons.push({
      en: `The sender name shows "${emailInName[0]}", but the real address is "${sender.email}".`,
      ar: `اسم المرسل يُظهر العنوان "${emailInName[0]}"، لكن العنوان الحقيقي هو "${sender.email}".`,
    });
  }

  return result;
}

module.exports = { analyzeSender, parseSender, BRANDS };