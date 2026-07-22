import { describe, expect, it } from "vitest";
import {
  mapDashboardPreferences,
  mapDashboardResponse,
  toDashboardPreferenceRequest,
} from "./dashboardApiMapper";

describe("dashboardApiMapper", () => {
  it("maps dashboard DTO into renderable values", () => {
    const result = mapDashboardResponse({
      summary: {
        todaySales: { amount: 120000, comparisonRate: 5.5 },
        monthSales: { amount: 3000000, comparisonRate: 2 },
        monthExpense: { amount: 1000000, comparisonRate: 10 },
        monthProfit: { amount: 2000000, estimated: true, comparisonRate: 4 },
        averageDailySales: { amount: 100000, elapsedDayCount: 30 },
        remainingTasks: { count: 3 },
        wasteAmount: { amount: 20000, comparisonRate: -10 },
        diagnosisScore: { diagnosisId: 7, score: 82 },
      },
      latestDiagnosis: {
        diagnosisId: 7,
        oneLine: "안정적인 흐름입니다.",
        startDate: "2026-04-01",
        endDate: "2026-06-30",
        purpose: "SALES",
        status: "COMPLETED",
        score: 82,
      },
      weeklyPlan: {
        availability: "AVAILABLE",
        planId: 11,
        startDate: "2026-07-20",
        endDate: "2026-08-16",
        currentWeekNo: 1,
        tasks: [
          {
            taskId: 21,
            weekNo: 1,
            title: "원가 확인",
            checklist: [
              { dayNo: 1, label: "월", content: "재료 확인", completed: true },
            ],
          },
        ],
      },
      topProducts: [
        { rank: 1, productId: 3, productName: "라떼", salesAmount: 500000 },
      ],
      preferences: {
        summaryCards: ["TODAY_SALES", "MONTH_SALES"],
        widgets: ["DIAGNOSIS", "WEEKLY_PLAN"],
      },
    });

    expect(result.summaryData.todaySales.value).toBe("120,000원");
    expect(result.latestDiagnosis.period).toBe("2026-04-01 ~ 2026-06-30");
    expect(result.weeklyPlan.startDate).toBe("2026-07-20");
    expect(result.weeklyPlan.endDate).toBe("2026-08-16");
    expect(result.weeklyPlan.tasks[0].checklist[0].isCompleted).toBe(true);
    expect(result.topProducts[0].productName).toBe("라떼");
    expect(result.preferences.summaryCards).toEqual([
      "todaySales",
      "monthSales",
    ]);
  });

  it("removes overlapping legacy dashboard preferences", () => {
    const result = mapDashboardResponse({
      preferences: {
        summaryCards: ["REMAINING_TASKS", "DIAGNOSIS_SCORE", "MONTH_PROFIT"],
        widgets: ["CASHFLOW", "WASTE", "WEEKLY_PLAN", "TOP_PRODUCTS"],
      },
    });

    expect(result.preferences.summaryCards).toEqual([
      "todaySales",
      "monthSales",
      "monthProfit",
      "wasteAmount",
    ]);
    expect(result.preferences.widgets).toEqual([
      "diagnosis",
      "weeklyPlan",
      "topProducts",
    ]);
  });

  it("preserves an explicitly empty dashboard configuration", () => {
    expect(
      mapDashboardPreferences({ summaryCards: [], widgets: [] }),
    ).toEqual({
      summaryCards: [],
      widgets: [],
    });
  });

  it("serializes frontend preference keys to backend enums", () => {
    expect(
      toDashboardPreferenceRequest(
        ["todaySales", "monthProfit"],
        ["diagnosis", "topProducts"],
      ),
    ).toEqual({
      summaryCards: ["TODAY_SALES", "MONTH_PROFIT"],
      widgets: ["DIAGNOSIS", "TOP_PRODUCTS"],
    });
  });
});
