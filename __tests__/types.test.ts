import { DELEGATION_LEVELS, DelegationLevel } from "@/types";

describe("DELEGATION_LEVELS", () => {
  it("should have 7 levels", () => {
    expect(DELEGATION_LEVELS).toHaveLength(7);
  });

  it("should have levels from 1 to 7", () => {
    const levels = DELEGATION_LEVELS.map((l) => l.level);
    expect(levels).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it("should have correct labels", () => {
    const labels = DELEGATION_LEVELS.map((l) => l.label);
    expect(labels).toEqual([
      "Tell",
      "Sell",
      "Consult",
      "Agree",
      "Advise",
      "Inquire",
      "Delegate",
    ]);
  });

  it("should have descriptions for all levels", () => {
    DELEGATION_LEVELS.forEach((level) => {
      expect(level.description).toBeTruthy();
      expect(typeof level.description).toBe("string");
    });
  });
});

describe("DelegationLevel type", () => {
  it("should accept valid levels", () => {
    const validLevels: DelegationLevel[] = [1, 2, 3, 4, 5, 6, 7];
    expect(validLevels).toHaveLength(7);
  });
});
