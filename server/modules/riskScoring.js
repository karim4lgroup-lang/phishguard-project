function classify(score) {
  if (score <= 30) return "Safe";
  if (score <= 60) return "Suspicious";
  return "Likely Phishing";
}

function getRecommendations(classification) {
  if (classification === "Safe") {
    return [
      "No strong warning signs were found, but always stay careful.",
      "If something feels wrong, contact the sender using a phone number or website you already trust.",
    ];
  }

  if (classification === "Suspicious") {
    return [
      "Do not click any links until you confirm the email is real.",
      "Do not download or open any attachments.",
      "Contact the company directly using its official website or phone number.",
    ];
  }

  return [
    "Do not click any links or open any attachments.",
    "Do not reply or share any personal information, passwords, or codes.",
    "Delete the email or report it as phishing to your email provider.",
    "If you already entered your password, change it immediately.",
  ];
}

module.exports = { classify, getRecommendations };