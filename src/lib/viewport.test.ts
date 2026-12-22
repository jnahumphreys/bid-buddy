import { describe, expect, it } from "vitest";
import { isIOS } from "./viewport";

describe("isIOS", () => {
  it.each([
    ["iPhone", "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)", 5, true],
    ["iPad (mobile site)", "Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X)", 5, true],
    ["iPad (desktop site)", "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", 5, true],
    ["Mac", "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", 0, false],
    ["Android", "Mozilla/5.0 (Linux; Android 15; Pixel 9)", 5, false],
  ])("%s", (_, userAgent, maxTouchPoints, expected) => {
    expect(isIOS({ userAgent, maxTouchPoints })).toBe(expected);
  });
});
