const { analyzeSender, parseSender } = require("../modules/senderAnalysis");

describe("parseSender", () => {
  test("splits display name, email and domain", () => {
    const result = parseSender('"PayPal Support" <security@random-mail.com>');
    expect(result.displayName).toBe("PayPal Support");
    expect(result.email).toBe("security@random-mail.com");
    expect(result.domain).toBe("random-mail.com");
  });
});

describe("analyzeSender", () => {
  test("flags a brand name sent from an unofficial domain", () => {
    const result = analyzeSender("PayPal <security@random-mail.com>");
    expect(result.points).toBe(25);
    expect(result.reasons.length).toBe(1);
  });

  test("does not flag the real PayPal domain", () => {
    const result = analyzeSender("PayPal <service@paypal.com>");
    expect(result.points).toBe(0);
  });

  test("accepts a subdomain of the official domain", () => {
    const result = analyzeSender("PayPal <service@mail.paypal.com>");
    expect(result.points).toBe(0);
  });

  test("catches a fake domain that only starts with paypal.com", () => {
    const result = analyzeSender("PayPal <alert@paypal.com.hacker.net>");
    expect(result.points).toBe(25);
  });

  test("flags a hidden email address in the display name", () => {
    const result = analyzeSender('"support@paypal.com" <hacker@evil.com>');
    expect(result.points).toBe(45);
    expect(result.reasons.length).toBe(2);
  });

  test("returns zero points when there is no sender", () => {
    const result = analyzeSender(null);
    expect(result.points).toBe(0);
    expect(result.reasons).toEqual([]);
  });
});