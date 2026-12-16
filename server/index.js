const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const express = require("express");
const multer = require("multer");
const mongoose = require("mongoose");
const Analysis = require("./models/Analysis");
const { parseText, parseEml } = require("./modules/parser");
const { analyzeEmail } = require("./modules/analyzer");

const app = express();
const PORT = process.env.PORT || 3000;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

app.use(express.json());

function isDatabaseReady() {
  return mongoose.connection.readyState === 1;
}

// Reads the browser's random id from the request header.
// Only letters, numbers and dashes are accepted, up to 64 characters.
function getClientId(req) {
  const id = req.get("X-Client-Id");
  return id && /^[a-zA-Z0-9-]{8,64}$/.test(id) ? id : null;
}

// Saves only the result of an analysis, never the email itself.
// If the database is down, the user still gets their result.
async function saveAnalysis(result, inputType, clientId) {
  if (!isDatabaseReady()) return;

  try {
    await Analysis.create({
      score: result.score,
      classification: result.classification,
      reasons: result.reasons,
      inputType: inputType,
      urlCount: result.parsed.urls.length,
      attachmentCount: result.parsed.attachments.length,
      clientId: clientId,
    });
  } catch (error) {
    console.error("Could not save analysis:", error.message);
  }
}

app.get("/api/health", (req, res) => {
  res.json({
    status: "PhishGuard server is running",
    database: isDatabaseReady() ? "connected" : "not connected",
  });
});

app.post("/api/analyze", async (req, res) => {
  const { emailText } = req.body;

  if (!emailText) {
    return res.status(400).json({ error: "Email text is required" });
  }

  const parsed = parseText(emailText);
  const result = await analyzeEmail(parsed);
  await saveAnalysis(result, "text", getClientId(req));
  res.json(result);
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
    const result = await analyzeEmail(parsed);
    await saveAnalysis(result, "file", getClientId(req));
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: "Could not read the email file" });
  }
});

app.get("/api/history", async (req, res) => {
  if (!isDatabaseReady()) {
    return res.status(503).json({ error: "History is not available right now" });
  }

  try {
    const clientId = getClientId(req);
    if (!clientId) return res.json([]);

    const items = await Analysis.find({ clientId }).sort({ createdAt: -1 }).limit(50).lean();
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: "Could not load history" });
  }
});

if (process.env.MONGODB_URI) {
  // Many home routers cannot answer the DNS lookup that a mongodb+srv:// link
  // needs (an SRV record), so ask public DNS servers for it instead.
  require("dns").setServers(["8.8.8.8", "1.1.1.1"]);

  mongoose
    .connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 })
    .then(() => console.log("Connected to MongoDB"))
    .catch((error) => console.error("MongoDB connection failed:", error.message));
} else {
  console.log("MONGODB_URI is not set, history is disabled");
}

// In production (for example on Render) the server also shows the React page,
// so the whole project works from one link. The page is built into client/dist.
const clientDist = path.join(__dirname, "..", "client", "dist");
app.use(express.static(clientDist));

// Any other address that is not an API route gets the React page.
app.use((req, res, next) => {
  if (req.method !== "GET" || req.path.startsWith("/api")) return next();
  res.sendFile(path.join(clientDist, "index.html"), (error) => {
    if (error) next();
  });
});

app.listen(PORT, () => {
  console.log(`Server started on http://localhost:${PORT}`);
});