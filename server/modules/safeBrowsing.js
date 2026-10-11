const API_URL = "https://safebrowsing.googleapis.com/v4/threatMatches:find";

async function checkSafeBrowsing(urls) {
  const result = { points: 0, reasons: [] };
  const apiKey = process.env.SAFE_BROWSING_API_KEY;

  if (!apiKey || !urls || urls.length === 0) {
    return result;
  }

  try {
    const response = await fetch(`${API_URL}?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        client: { clientId: "phishguard", clientVersion: "1.0.0" },
        threatInfo: {
          threatTypes: ["MALWARE", "SOCIAL_ENGINEERING", "UNWANTED_SOFTWARE", "POTENTIALLY_HARMFUL_APPLICATION"],
          platformTypes: ["ANY_PLATFORM"],
          threatEntryTypes: ["URL"],
          threatEntries: urls.map((url) => ({ url })),
        },
      }),
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      console.error("Safe Browsing error:", response.status);
      return result;
    }

    const data = await response.json();

    if (data.matches && data.matches.length > 0) {
      const badUrls = [...new Set(data.matches.map((match) => match.threat.url))];
      result.points += 70;
      result.reasons.push({
        en: `Google Safe Browsing reports these links as dangerous: ${badUrls.join(", ")}.`,
        ar: `خدمة Google Safe Browsing تُصنّف هذه الروابط كروابط خطيرة: ${badUrls.join(", ")}.`,
      });
    }
  } catch (error) {
    console.error("Safe Browsing check failed:", error.message);
  }

  return result;
}

module.exports = { checkSafeBrowsing };