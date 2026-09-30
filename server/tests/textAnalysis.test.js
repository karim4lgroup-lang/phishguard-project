const { analyzeText } = require("../modules/textAnalysis");

describe("analyzeText", () => {
  test("gives 10 points for urgent language", () => {
    const result = analyzeText("Urgent", "Please reply");
    expect(result.points).toBe(10);
  });

  test("gives 15 points for a password request", () => {
    const result = analyzeText("Hello", "Enter your password");
    expect(result.points).toBe(15);
  });

  test("counts the same category only once", () => {
    const result = analyzeText("Urgent", "Reply immediately");
    expect(result.points).toBe(10);
  });

  test("gives 0 points for a normal email", () => {
    const result = analyzeText("Meeting", "See you tomorrow");
    expect(result.points).toBe(0);
    expect(result.reasons).toEqual([]);
  });
});