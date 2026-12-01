const fs = require("fs");
const path = require("path");
const { parseEml } = require("../modules/parser");
const { analyzeEmail, runModules, combine } = require("../modules/analyzer");

const sample = (name) => fs.readFileSync(path.join(__dirname, "..", "samples", name));
const offline = { skip: ["safeBrowsing"] };

describe("analyzeEmail (all modules together)", () => {
  test("classifies the phishing sample as Likely Phishing", async () => {
    const parsed = await parseEml(sample("test-phishing.eml"));
    const result = await analyzeEmail(parsed, offline);
    expect(result.score).toBe(100);
    expect(result.classification).toBe("Likely Phishing");
    expect(result.reasons.length).toBe(7);
  });

  test("classifies the real PayPal receipt as Safe", async () => {
    const parsed = await parseEml(sample("test-legitimate.eml"));
    const result = await analyzeEmail(parsed, offline);
    expect(result.score).toBe(0);
    expect(result.classification).toBe("Safe");
  });

  test("a skipped module adds no points", async () => {
    const parsed = await parseEml(sample("test-phishing.eml"));
    const modules = await runModules(parsed, { skip: ["safeBrowsing", "url", "attachment"] });
    expect(modules.url.points).toBe(0);
    expect(combine(modules).score).toBe(60);
  });
});
