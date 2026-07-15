import { describe, expect, it } from "vitest";
import {
  toMarketPeriodLabel,
  toMarketPeriodType,
  toMarketStatusLabel,
} from "./marketApi";

describe("marketApi display mapping", () => {
  it("maps supported quarter selections without calculating from the current date", () => {
    expect(toMarketPeriodType("최근 4분기")).toBe("RECENT_4Q");
    expect(toMarketPeriodLabel("RECENT_2Q")).toBe("최근 2분기");
  });

  it("does not expose raw market status values", () => {
    expect(toMarketStatusLabel("PROCESSING")).toBe("진행 중");
    expect(toMarketStatusLabel("FAILED")).toBe("실패");
    expect(toMarketStatusLabel("UNKNOWN_VALUE")).toBe("확인 필요");
  });
});
