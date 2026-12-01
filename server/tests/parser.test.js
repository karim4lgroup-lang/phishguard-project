const { parseEml, htmlToText } = require("../modules/parser");

describe("parser", () => {
  test("htmlToText removes tags, styles and entities", () => {
    const html = "<style>p{color:red}</style><p>Verify&nbsp;your <b>password</b></p>";
    expect(htmlToText(html)).toBe("Verify your password");
  });

  test("reads the text of an email that has only an HTML part", async () => {
    const eml = [
      "From: Bank <alert@bank-alerts.xyz>",
      "Subject: Notice",
      "Content-Type: text/html; charset=utf-8",
      "",
      "<html><body><p>Your account is suspended. Confirm your password now.</p></body></html>",
    ].join("\r\n");
    const parsed = await parseEml(Buffer.from(eml));
    expect(parsed.body).toContain("Your account is suspended");
  });
});
