import { describe, expect, it } from "vitest";
import { formatDuration, formatTimestamp } from "./format";

describe("formatDuration", () => {
  it("handles sub-millisecond and millisecond values", () => {
    expect(formatDuration(0)).toBe("<1 ms");
    expect(formatDuration(12.4)).toBe("12 ms");
  });

  it("switches to seconds above one second", () => {
    expect(formatDuration(1500)).toBe("1.50 s");
  });

  it("rejects invalid values", () => {
    expect(formatDuration(-3)).toBe("--");
    expect(formatDuration(Number.NaN)).toBe("--");
  });
});

describe("formatTimestamp", () => {
  it("returns a placeholder for empty timestamps", () => {
    expect(formatTimestamp(0)).toBe("--");
  });
});
