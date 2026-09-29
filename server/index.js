const express = require("express");
const { parseText } = require("./modules/parser");

const app = express();
const PORT = 3000;

app.use(express.json());

app.get("/", (req, res) => {
  res.send("PhishGuard server is running");
});

app.post("/api/analyze", (req, res) => {
  const { emailText } = req.body;

  if (!emailText) {
    return res.status(400).json({ error: "Email text is required" });
  }

  const parsed = parseText(emailText);

  res.json({
    score: 0,
    classification: "Safe",
    reasons: [],
    parsed: parsed,
  });
});

app.listen(PORT, () => {
  console.log(`Server started on http://localhost:${PORT}`);
});