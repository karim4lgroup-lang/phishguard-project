const { simpleParser } = require("mailparser");

function extractUrls(text) {
  const urlRegex = /https?:\/\/[^\s"'<>]+/gi;
  const matches = text.match(urlRegex);
  return matches ? [...new Set(matches)] : [];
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

async function parseEml(buffer) {
  const mail = await simpleParser(buffer);
  const body = mail.text || "";

  return {
    sender: mail.from ? mail.from.text : null,
    subject: mail.subject || null,
    body: body,
    urls: extractUrls(body + " " + (mail.html || "")),
    attachments: (mail.attachments || []).map((file) => ({
      filename: file.filename,
      contentType: file.contentType,
      size: file.size,
    })),
  };
}

module.exports = { parseText, parseEml, extractUrls };