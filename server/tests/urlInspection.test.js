const { analyzeUrls, levenshtein } = require("../modules/urlInspection");

describe("levenshtein", () => {
  test("counts one changed letter between paypa1 and paypal", () => {
    expect(levenshtein("paypa1", "paypal")).toBe(1);
  });
});

describe("analyzeUrls", () => {
  test("gives 15 points for a shortened link", () => {
    const result = analyzeUrls(["https://bit.ly/abc123"]);
    expect(result.points).toBe(15);
  });

  test("gives 15 points for an IP-based link", () => {
    const result = analyzeUrls(["http://192.168.1.5/login"]);
    expect(result.points).toBe(15);
  });

  test("detects typosquatting", () => {
    const result = analyzeUrls(["http://paypa1-secure.com/login"]);
    expect(result.points).toBe(20);
    expect(result.reasons[0].en).toContain("typosquatting");
  });

  test("detects a fake domain that contains the brand name", () => {
    const result = analyzeUrls(["http://paypal.com.hacker.net/login"]);
    expect(result.points).toBe(20);
  });

  test("does not flag the real PayPal website", () => {
    const result = analyzeUrls(["https://www.paypal.com/signin"]);
    expect(result.points).toBe(0);
  });

  test("gives 0 points when there are no links", () => {
    const result = analyzeUrls([]);
    expect(result.points).toBe(0);
    expect(result.reasons).toEqual([]);
  });
});