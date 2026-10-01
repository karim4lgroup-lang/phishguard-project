const DANGEROUS_EXTENSIONS = [".exe", ".bat", ".js", ".scr", ".vbs", ".cmd", ".msi", ".ps1", ".jar", ".hta"];
const SAFE_LOOKING = ["pdf", "doc", "docx", "xls", "xlsx", "jpg", "png", "txt"];

function getExtension(filename) {
  const parts = filename.toLowerCase().split(".");
  return parts.length > 1 ? "." + parts[parts.length - 1] : "";
}

function analyzeAttachments(attachments) {
  const result = { points: 0, reasons: [] };
  const risky = [];
  let doubleExtension = null;

  for (const file of attachments || []) {
    const name = (file.filename || "").toLowerCase();
    const extension = getExtension(name);

    if (DANGEROUS_EXTENSIONS.includes(extension)) {
      risky.push(file.filename);

      const parts = name.split(".");
      if (parts.length > 2 && SAFE_LOOKING.includes(parts[parts.length - 2]) && !doubleExtension) {
        doubleExtension = file.filename;
      }
    }
  }

  if (risky.length > 0) {
    result.points += 20;
    result.reasons.push(`The email has attachments that can run programs on your device: ${risky.join(", ")}. Do not open them.`);
  }

  if (doubleExtension) {
    result.points += 10;
    result.reasons.push(`The file "${doubleExtension}" pretends to be a normal document but is actually a program (double extension trick).`);
  }

  return result;
}

module.exports = { analyzeAttachments };