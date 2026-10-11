const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const express = require("express");
const multer = require("multer");
const { parseText, parseEml } = require("./modules/parser");
const { analyzeSender } = require("./modules/senderAnalysis");
const { analyzeText } = require("./modules/textAnalysis");
const { analyzeUrls } = require("./modules/urlInspection");
const { analyzeAttachments } = require("./modules/attachmentCheck");
const { checkSafeBrowsing } = require("./modules/safeBrowsing");
const { classify, getRecommendations } = require("./modules/riskScoring");

const app = express();
const PORT = process.env.PORT || 3000;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

app.use(express.json());

async function analyzeEmail(parsed) {
  const results = [
    analyzeSender(parsed.sender),
    analyzeText(parsed.subject, parsed.body),
    analyzeUrls(parsed.urls),
    analyzeAttachments(parsed.attachments),
    await checkSafeBrowsing(parsed.urls),
  ];

  const totalPoints = results.reduce((sum, result) => sum + result.points, 0);
  const score = Math.min(totalPoints, 100);
  const reasons = results.flatMap((result) => result.reasons);
  const classification = classify(score);

  return {
    score: score,
    classification: classification,
    reasons: reasons,
    recommendations: getRecommendations(classification),
    parsed: parsed,
  };
}

app.get("/api/health", (req, res) => {
  res.json({ status: "PhishGuard server is running" });
});

app.post("/api/analyze", async (req, res) => {
  const { emailText } = req.body;

  if (!emailText) {
    return res.status(400).json({ error: "Email text is required" });
  }

  const parsed = parseText(emailText);
  res.json(await analyzeEmail(parsed));
});

app.post("/api/analyze-file", upload.single("emailFile"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "Please upload an .eml file" });
  }

  if (!req.file.originalname.toLowerCase().endsWith(".eml")) {
    return res.status(400).json({ error: "Only .eml files are allowed" });
  }

  try {
    const parsed = await parseEml(req.file.buffer);
    res.json(await analyzeEmail(parsed));
  } catch (error) {
    res.status(500).json({ error: "Could not read the email file" });
  }
});

app.listen(PORT, () => {
  console.log(`Server started on http://localhost:${PORT}`);
});