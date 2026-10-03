const path = require("path");
const express = require("express");
const multer = require("multer");
const { analyzeSender } = require("./modules/senderAnalysis");
const { parseText, parseEml } = require("./modules/parser");
const { analyzeText } = require("./modules/textAnalysis");
const { analyzeUrls } = require("./modules/urlInspection");
const { analyzeAttachments } = require("./modules/attachmentCheck");
const { classify, getRecommendations } = require("./modules/riskScoring");

const app = express();
const PORT = process.env.PORT || 3000;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

app.use(express.json());

function analyzeEmail(parsed) {
  const senderResult = analyzeSender(parsed.sender);
  const textResult = analyzeText(parsed.subject, parsed.body);
  const urlResult = analyzeUrls(parsed.urls);
  const attachmentResult = analyzeAttachments(parsed.attachments);

  const totalPoints =
    senderResult.points +
    textResult.points +
    urlResult.points +
    attachmentResult.points;
  const score = Math.min(totalPoints, 100);
  const reasons = [
    ...senderResult.reasons,
    ...textResult.reasons,
    ...urlResult.reasons,
    ...attachmentResult.reasons,
  ];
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

app.use(express.static(path.join(__dirname, "../client/dist")));

app.post("/api/analyze", (req, res) => {
  const { emailText } = req.body;

  if (!emailText) {
    return res.status(400).json({ error: "Email text is required" });
  }

  const parsed = parseText(emailText);

  res.json(analyzeEmail(parsed));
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

    res.json(analyzeEmail(parsed));
  } catch (error) {
    res.status(500).json({ error: "Could not read the email file" });
  }
});

app.use((req, res) => {
  res.sendFile(path.join(__dirname, "../client/dist/index.html"));
});

app.listen(PORT, () => {
  console.log(`Server started on http://localhost:${PORT}`);
});