// Tests for the rules added after the first evaluation (version 2).
const { skeleton, compact, hasMixedScripts } = require("../modules/lookalike");
const { analyzeSender } = require("../modules/senderAnalysis");
const { analyzeText } = require("../modules/textAnalysis");
const { analyzeUrls, findMismatchedLink, checkBrand } = require("../modules/urlInspection");
const { analyzeAttachments } = require("../modules/attachmentCheck");

describe("look-alike letters", () => {
  test("Cyrillic look-alikes become Latin letters", () => {
    expect(skeleton("WеllsFаrgо")).toBe(skeleton("WellsFargo"));
  });

  test("a capital I that imitates an l is caught", () => {
    expect(compact("NetfIlx")).toBe(compact("Netflix"));
  });

  test("mixed alphabets in one word are detected", () => {
    expect(hasMixedScripts("WеllsFаrgо Bank")).toBe(true);
    expect(hasMixedScripts("Wells Fargo Bank")).toBe(false);
  });
});

describe("sender analysis (version 2)", () => {
  test("a brand written with a look-alike letter is caught", () => {
    expect(analyzeSender('"Sales_NetfIlx" <info@sirui-direct.com>').points).toBe(25);
  });

  test("a brand written with Cyrillic letters gets brand + alphabet points", () => {
    expect(analyzeSender('"WеllsFаrgо Bаnk" <alert@example.net>').points).toBe(45);
  });

  test("a website in the sender name that differs from the real domain is caught", () => {
    expect(analyzeSender('"monkey.org" <admin@angsaraya.com>').points).toBe(20);
  });

  test("a website in the sender name that matches the real domain is fine", () => {
    expect(analyzeSender('"Slashdot.org" <news@slashdot.org>').points).toBe(0);
  });
});

describe("text analysis (version 2)", () => {
  test("detects Arabic threat and password request", () => {
    const result = analyzeText("تنبيه", "تم تعليق حسابك، من فضلك أدخل كلمة المرور");
    expect(result.points).toBe(25);
  });

  test("a normal Arabic email gives 0", () => {
    expect(analyzeText("اجتماع", "نتقابل بكرة الساعة عشرة").points).toBe(0);
  });
});

describe("URL inspection (version 2)", () => {
  test("a link that shows one site but opens another is caught", () => {
    const links = [{ href: "https://evil-login.com/x", text: "www.paypal.com" }];
    expect(findMismatchedLink(links)).toEqual({ shown: "www.paypal.com", target: "evil-login.com" });
  });

  test("a link whose text matches its target is fine", () => {
    const links = [{ href: "https://www.example.com/page", text: "example.com" }];
    expect(findMismatchedLink(links)).toBeNull();
  });

  test("domain endings often used by scammers add 10 points", () => {
    expect(analyzeUrls(["http://upstracktrace.best/abc"]).points).toBe(10);
  });

  test("international (punycode) domain names add 15 points", () => {
    expect(analyzeUrls(["http://xn--80ak6aa92e.com/login"]).points).toBe(15);
  });

  test("short brands are not used for typosquatting, so adore.com is fine", () => {
    expect(checkBrand("adore.com")).toBeNull();
  });
});

describe("attachment check (version 2)", () => {
  test("an attached web page is flagged", () => {
    expect(analyzeAttachments([{ filename: "Remittance_Deposit_Copy.shtml" }]).points).toBe(20);
  });

  test("a normal image is fine", () => {
    expect(analyzeAttachments([{ filename: "photo.png" }]).points).toBe(0);
  });
});
