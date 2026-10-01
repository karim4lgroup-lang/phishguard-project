const { classify, getRecommendations } = require("../modules/riskScoring");

describe("classify", () => {
  test("scores from 0 to 30 are Safe", () => {
    expect(classify(0)).toBe("Safe");
    expect(classify(30)).toBe("Safe");
  });

  test("scores from 31 to 60 are Suspicious", () => {
    expect(classify(31)).toBe("Suspicious");
    expect(classify(60)).toBe("Suspicious");
  });

  test("scores from 61 to 100 are Likely Phishing", () => {
    expect(classify(61)).toBe("Likely Phishing");
    expect(classify(100)).toBe("Likely Phishing");
  });
});

describe("getRecommendations", () => {
  test("every classification has at least one recommendation", () => {
    for (const classification of ["Safe", "Suspicious", "Likely Phishing"]) {
      expect(getRecommendations(classification).length).toBeGreaterThan(0);
    }
  });
});