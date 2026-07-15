import { describe, expect, it } from "vitest";
import {
  hasTrackedPeriod,
  normalizePerformanceRequestOptions,
  resolvePerformancePriceQuote,
} from "./performanceApiMapper";

describe("performanceApiMapper", () => {
  it("allows the same period to be retried after a failed request", () => {
    const candidate = {
      trackingPeriods: [
        {
          analysisStartMonth: "2026-05",
          analysisEndMonth: "2026-06",
          status: "FAILED",
        },
      ],
    };

    expect(hasTrackedPeriod(candidate, "2026-05", "2026-06")).toBe(false);
  });

  it("blocks an existing requested, running, or completed period", () => {
    for (const status of ["REQUESTED", "RUNNING", "DONE"]) {
      const candidate = {
        trackingPeriods: [
          {
            analysisStartMonth: "2026-05",
            analysisEndMonth: "2026-06",
            status,
          },
        ],
      };

      expect(hasTrackedPeriod(candidate, "2026-05", "2026-06")).toBe(true);
    }
  });

  it("maps unspecified month ranges to the next configured price tier", () => {
    const options = normalizePerformanceRequestOptions({
      pointBalance: 50000,
      maxMonths: 12,
      products: [
        {
          productCode: "QUICK",
          productName: "빠른 성과분석",
          minMonths: 1,
          months: 1,
          price: 4900,
        },
        {
          productCode: "BASIC",
          productName: "기본 성과분석",
          minMonths: 2,
          months: 3,
          price: 9900,
        },
        {
          productCode: "DEEP",
          productName: "심화 성과분석",
          minMonths: 4,
          months: 6,
          price: 14900,
        },
        {
          productCode: "LONG_TERM",
          productName: "장기 성과분석",
          minMonths: 7,
          months: 12,
          price: 24900,
        },
      ],
    });

    expect(resolvePerformancePriceQuote(options.products, 2)?.price).toBe(9900);
    expect(resolvePerformancePriceQuote(options.products, 5)?.price).toBe(
      14900,
    );
    expect(resolvePerformancePriceQuote(options.products, 11)?.price).toBe(
      24900,
    );
  });
});
