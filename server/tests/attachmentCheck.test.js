const { analyzeAttachments } = require("../modules/attachmentCheck");

describe("analyzeAttachments", () => {
  test("gives 20 points for an .exe attachment", () => {
    const result = analyzeAttachments([{ filename: "invoice.exe" }]);
    expect(result.points).toBe(20);
  });

  test("detects dangerous extensions in capital letters", () => {
    const result = analyzeAttachments([{ filename: "INVOICE.EXE" }]);
    expect(result.points).toBe(20);
  });

  test("gives 30 points for a double extension trick", () => {
    const result = analyzeAttachments([{ filename: "invoice.pdf.exe" }]);
    expect(result.points).toBe(30);
    expect(result.reasons.length).toBe(2);
  });

  test("does not flag a normal PDF file", () => {
    const result = analyzeAttachments([{ filename: "report.pdf" }]);
    expect(result.points).toBe(0);
  });

  test("gives 0 points when there are no attachments", () => {
    const result = analyzeAttachments([]);
    expect(result.points).toBe(0);
    expect(result.reasons).toEqual([]);
  });
});