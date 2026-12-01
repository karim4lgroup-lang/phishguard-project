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
    links: [],
    attachments: [],
  };
}

// Turns an HTML email into plain text, so the text rules can read it.
// Many phishing emails have only an HTML part and no plain-text part.
function htmlToText(html) {
  return html
    .replace(/<(style|script)[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<br\s*\/?>|<\/(p|div|tr|li|h\d)>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/g, "'")
    .replace(/[ \t]+/g, " ")
    .trim();
}

// Links in the HTML part with the text the reader sees, e.g. <a href="real">shown</a>.
function extractLinks(html) {
  const links = [];
  const anchor = /<a\b[^>]*href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let match;
  while ((match = anchor.exec(html)) && links.length < 200) {
    links.push({ href: match[1].trim(), text: htmlToText(match[2]) });
  }
  return links;
}

async function parseEml(buffer) {
  const mail = await simpleParser(buffer);
  // Read both parts: some emails hide the real message in the HTML part.
  const htmlText = mail.html ? htmlToText(mail.html) : "";
  const body = [mail.text || "", htmlText].join("\n").trim();

  return {
    sender: mail.from ? mail.from.text : null,
    subject: mail.subject || null,
    body: body,
    urls: extractUrls(body + " " + (mail.html || "")),
    links: mail.html ? extractLinks(mail.html) : [],
    attachments: (mail.attachments || []).map((file) => ({
      filename: file.filename,
      contentType: file.contentType,
      size: file.size,
    })),
  };
}

module.exports = { parseText, parseEml, extractUrls, htmlToText };