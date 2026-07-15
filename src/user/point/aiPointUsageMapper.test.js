import { describe, expect, it } from "vitest";
import {
  getAiUsageResultDisplay,
  toAiPointUsageRow,
} from "./aiPointUsageMapper";

describe("aiPointUsageMapper", () => {
  it("shows completed analysis", () => {
    expect(
      getAiUsageResultDisplay({ resultStatus: "COMPLETED" }),
    ).toMatchObject({
      label: "분석 완료",
      tone: "success",
    });
  });

  it("groups failed and refunded request as zero net change", () => {
    const row = toAiPointUsageRow({
      resultStatus: "FAILED",
      chargedPoints: 4900,
      pointRefunded: true,
      refundedPoints: 4900,
      netPointChange: 0,
      balanceAfter: 70200,
    });

    expect(row.result.description).toBe("전액 환불 완료");
    expect(row.netPointChange).toBe("0P");
    expect(row.pointSummary).toContain("전액 환불");
  });

  it("does not expose an internal unknown status message", () => {
    expect(getAiUsageResultDisplay({ resultStatus: "UNKNOWN" })).toEqual({
      label: "이용 내역",
      description: "Point 사용 기록",
      tone: "unknown",
    });
  });
});
