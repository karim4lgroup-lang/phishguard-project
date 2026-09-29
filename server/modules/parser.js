function extractUrls(text) {
  const urlRegex = /https?:\/\/[^\s"'<>]+/gi;
  const matches = text.match(urlRegex);
  return matches ? matches : [];
}

function extractHeader(text, name) {
  const regex = new RegExp(`^${name}:\\s*(.+)$`, "im");
  const match = text.match(regex);
  return match ? match[1].trim() : null;
}

function parseText(emailText) {
  return {
    sender: extractHeader(emailText, "From"),
    subject: extractHeader(emailText, "Subject"),
    body: emailText,
    urls: extractUrls(emailText),
    attachments: [],
  };
}

module.exports = { parseText, extractUrls };