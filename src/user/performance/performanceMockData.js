import { planResultById } from "../actionPlan/actionPlanMockData";

export { planResultById };

export const performancePlanCandidates = [
  {
    plan_id: 101,
    diagnosis_id: 201,
    business_id: 1,
    plan_name: "상위 판매 메뉴 주문 흐름 및 손실 점검 계획",
    plan_goal:
      "상위 판매 메뉴 주문량과 매출 비중을 확인하고, 같은 기간의 손실 금액 흐름을 함께 점검합니다.",
    start_date: "2026-04-01",
    end_date: "2026-04-28",
    status: "DONE",
    diagnosis_name: "2026년 3월 매출·손실 진단",
    tracking_seed_json: {
      targetMetrics: [
        {
          metricKey: "top_menu_order_count",
          metricName: "상위 판매 메뉴 주문량",
          unit: "건",
          positiveDirection: "INCREASE",
          source: "sales",
          chartType: "bar",
        },
        {
          metricKey: "top_menu_sales_share",
          metricName: "상위 판매 메뉴 매출 비중",
          unit: "%",
          positiveDirection: "INCREASE",
          source: "sales",
          chartType: "line",
        },
        {
          metricKey: "loss_amount",
          metricName: "손실 금액",
          unit: "원",
          positiveDirection: "DECREASE",
          source: "loss",
          chartType: "line",
        },
      ],
    },
    taskSummary: {
      totalTaskCount: 4,
      completedTaskCount: 3,
      completionRate: 75,
      completedTasks: [
        "상위 판매 메뉴 주문량 기록",
        "상품별 매출 비중 확인",
        "손실 발생 품목 주 2회 기록",
      ],
      incompleteTasks: ["월말 손실 품목 정리"],
    },
    trackablePeriod: "2026.05",
    trackingStatusLabel: "추적 가능",
    canTrack: true,
  },
  {
    plan_id: 102,
    diagnosis_id: 202,
    business_id: 1,
    plan_name: "지출 카테고리 점검 계획",
    plan_goal: "주요 지출 카테고리별 금액과 전체 지출 흐름을 확인합니다.",
    start_date: "2026-03-01",
    end_date: "2026-03-28",
    status: "DONE",
    diagnosis_name: "2026년 2월 지출 증가 진단",
    tracking_seed_json: {
      targetMetrics: [
        {
          metricKey: "expense_amount",
          metricName: "전체 지출",
          unit: "원",
          positiveDirection: "DECREASE",
          source: "expense",
          chartType: "line",
        },
        {
          metricKey: "expense_category_amount",
          metricName: "주요 지출 카테고리 금액",
          unit: "원",
          positiveDirection: "DECREASE",
          source: "expense",
          chartType: "bar",
        },
      ],
    },
    taskSummary: {
      totalTaskCount: 5,
      completedTaskCount: 4,
      completionRate: 80,
      completedTasks: [
        "고정 지출 항목 분류",
        "식자재비 월별 비교",
        "소모품 지출 정리",
        "임차료 부담률 확인",
      ],
      incompleteTasks: ["거래처 단가 비교"],
    },
    trackablePeriod: "2026.04 ~ 2026.05",
    trackingStatusLabel: "이미 추적 완료",
    resultId: "TRK-002",
    canTrack: true,
  },
  {
    plan_id: 103,
    diagnosis_id: 203,
    business_id: 1,
    plan_name: "객단가 점검 계획",
    plan_goal: "전체 주문 수와 객단가 흐름을 함께 확인합니다.",
    start_date: "2026-06-01",
    end_date: "2026-06-28",
    status: "IN_PROGRESS",
    diagnosis_name: "2026년 5월 객단가 하락 진단",
    tracking_seed_json: {
      targetMetrics: [
        {
          metricKey: "order_count",
          metricName: "전체 주문 수",
          unit: "건",
          positiveDirection: "INCREASE",
          source: "sales",
          chartType: "bar",
        },
        {
          metricKey: "avg_order_value",
          metricName: "객단가",
          unit: "원",
          positiveDirection: "INCREASE",
          source: "sales",
          chartType: "line",
        },
      ],
    },
    taskSummary: {
      totalTaskCount: 4,
      completedTaskCount: 1,
      completionRate: 25,
      completedTasks: ["상품별 주문 수 확인"],
      incompleteTasks: [
        "객단가 월별 비교",
        "상위 판매 메뉴 가격 점검",
        "주문 수 하락 구간 확인",
      ],
    },
    trackablePeriod: "계획 종료 후 산정",
    trackingStatusLabel: "실행 중",
    disabledReason: "계획 종료 후 추적 가능",
    canTrack: false,
  },
];

export const performanceTrackingResultDummy = {
  performance_tracking_id: "TRK-001",
  plan_id: 101,
  analysis_start_month: "2026-05",
  analysis_end_month: "2026-05",
  sales_change_rate: 7.5,
  loss_change_rate: -20.0,
  order_count_change_rate: 8.3,
  avg_order_value_change_rate: 1.5,
  ai_judgement: "IMPROVED",
  ai_summary:
    "계획 실행 이후 상위 판매 메뉴 주문량과 매출 비중이 증가했고, 손실 금액은 감소했습니다. 따라서 실행계획 목표와 연결된 지표에서 긍정적인 흐름이 관찰됩니다.",
  improvement_factors: [
    "상위 판매 메뉴 주문량이 기준월보다 증가했습니다.",
    "상위 판매 메뉴 매출 비중이 함께 상승했습니다.",
    "손실 금액이 기준월보다 감소했습니다.",
  ],
  risk_factors: [
    "분석 가능한 완료 월이 1개월이라 장기 추세 판단은 제한적입니다.",
    "같은 기간의 계절 요인이나 운영 변화가 함께 영향을 줬을 수 있습니다.",
    "현재 앱에 없는 외부 플랫폼 상세 지표는 판단하지 않았습니다.",
  ],
  plan: {
    plan_id: 101,
    diagnosis_id: 201,
    business_id: 1,
    plan_name: "상위 판매 메뉴 주문 흐름 및 손실 점검 계획",
    plan_goal:
      "상위 판매 메뉴 주문량과 매출 비중을 확인하고, 같은 기간의 손실 금액 흐름을 함께 점검합니다.",
    start_date: "2026-04-01",
    end_date: "2026-04-28",
    status: "DONE",
    tracking_seed_json: {
      targetMetrics: [
        {
          metricKey: "top_menu_order_count",
          metricName: "상위 판매 메뉴 주문량",
          unit: "건",
          positiveDirection: "INCREASE",
          source: "sales",
        },
        {
          metricKey: "top_menu_sales_share",
          metricName: "상위 판매 메뉴 매출 비중",
          unit: "%",
          positiveDirection: "INCREASE",
          source: "sales",
        },
        {
          metricKey: "loss_amount",
          metricName: "손실 금액",
          unit: "원",
          positiveDirection: "DECREASE",
          source: "loss",
        },
      ],
    },
  },
  metric_result_json: [
    {
      metricKey: "top_menu_order_count",
      label: "상위 판매 메뉴 주문량",
      beforeValue: 620,
      afterValue: 710,
      displayBeforeValue: "620건",
      displayAfterValue: "710건",
      changeValue: 90,
      displayChangeValue: "+90건",
      changeRate: 14.5,
      displayChangeRate: "+14.5%",
      unit: "건",
      positiveDirection: "INCREASE",
      tone: "positive",
      description:
        "sales.product_id, sales.order_count 기준으로 계산한 상위 판매 메뉴 주문량입니다.",
    },
    {
      metricKey: "top_menu_sales_share",
      label: "상위 판매 메뉴 매출 비중",
      beforeValue: 31.2,
      afterValue: 37.5,
      displayBeforeValue: "31.2%",
      displayAfterValue: "37.5%",
      changeValue: 6.3,
      displayChangeValue: "+6.3%p",
      changeRate: 20.2,
      displayChangeRate: "+20.2%",
      unit: "%",
      positiveDirection: "INCREASE",
      tone: "positive",
      description:
        "상위 판매 메뉴 매출 ÷ 전체 매출 기준으로 계산한 비중입니다.",
    },
    {
      metricKey: "loss_amount",
      label: "손실 금액",
      beforeValue: 450000,
      afterValue: 360000,
      displayBeforeValue: "450,000원",
      displayAfterValue: "360,000원",
      changeValue: -90000,
      displayChangeValue: "-90,000원",
      changeRate: -20.0,
      displayChangeRate: "-20.0%",
      unit: "원",
      positiveDirection: "DECREASE",
      tone: "positive",
      description: "loss.amount 기준으로 계산한 손실 금액입니다.",
    },
  ],
  chart_json: {
    defaultGranularity: "weekly",
    availableGranularities: ["daily", "weekly", "monthly"],
    chartGroups: [
      {
        chartId: "top_menu_order_and_share",
        groupType: "PLAN_RELATED",
        title: "상위 판매 메뉴 주문량과 매출 비중",
        description:
          "sales.product_id, sales.order_count, sales.amount로 계산 가능한 계획 관련 핵심 지표입니다.",
        xKey: "period",
        series: [
          {
            metricKey: "top_menu_order_count",
            label: "상위 판매 메뉴 주문량",
            unit: "건",
            chartType: "bar",
            axis: "left",
          },
          {
            metricKey: "top_menu_sales_share",
            label: "상위 판매 메뉴 매출 비중",
            unit: "%",
            chartType: "line",
            axis: "right",
          },
        ],
        granularities: {
          daily: {
            rows: [
              {
                period: "05-01",
                top_menu_order_count: 24,
                top_menu_sales_share: 34.1,
              },
              {
                period: "05-02",
                top_menu_order_count: 26,
                top_menu_sales_share: 35.0,
              },
              {
                period: "05-03",
                top_menu_order_count: 31,
                top_menu_sales_share: 36.3,
              },
              {
                period: "05-04",
                top_menu_order_count: 28,
                top_menu_sales_share: 35.7,
              },
              {
                period: "05-05",
                top_menu_order_count: 33,
                top_menu_sales_share: 37.2,
              },
              {
                period: "05-06",
                top_menu_order_count: 29,
                top_menu_sales_share: 36.8,
              },
              {
                period: "05-07",
                top_menu_order_count: 34,
                top_menu_sales_share: 37.9,
              },
            ],
          },
          weekly: {
            rows: [
              {
                period: "1주차",
                top_menu_order_count: 160,
                top_menu_sales_share: 34.8,
              },
              {
                period: "2주차",
                top_menu_order_count: 172,
                top_menu_sales_share: 35.6,
              },
              {
                period: "3주차",
                top_menu_order_count: 184,
                top_menu_sales_share: 36.8,
              },
              {
                period: "4주차",
                top_menu_order_count: 194,
                top_menu_sales_share: 37.5,
              },
            ],
          },
          monthly: {
            rows: [
              {
                period: "2026-04",
                top_menu_order_count: 620,
                top_menu_sales_share: 31.2,
              },
              {
                period: "2026-05",
                top_menu_order_count: 710,
                top_menu_sales_share: 37.5,
              },
            ],
          },
        },
      },
      {
        chartId: "loss_amount_trend",
        groupType: "PLAN_RELATED",
        title: "손실 금액 흐름",
        description: "loss.amount 기준으로 계산 가능한 손실 금액 흐름입니다.",
        xKey: "period",
        series: [
          {
            metricKey: "loss_amount",
            label: "손실 금액",
            unit: "원",
            chartType: "line",
            axis: "left",
          },
        ],
        granularities: {
          daily: {
            rows: [
              { period: "05-01", loss_amount: 14000 },
              { period: "05-02", loss_amount: 11000 },
              { period: "05-03", loss_amount: 13000 },
              { period: "05-04", loss_amount: 10000 },
              { period: "05-05", loss_amount: 9000 },
              { period: "05-06", loss_amount: 12000 },
              { period: "05-07", loss_amount: 8000 },
            ],
          },
          weekly: {
            rows: [
              { period: "1주차", loss_amount: 96000 },
              { period: "2주차", loss_amount: 91000 },
              { period: "3주차", loss_amount: 87000 },
              { period: "4주차", loss_amount: 86000 },
            ],
          },
          monthly: {
            rows: [
              { period: "2026-04", loss_amount: 450000 },
              { period: "2026-05", loss_amount: 360000 },
            ],
          },
        },
      },
      {
        chartId: "finance_reference",
        groupType: "FINANCE_REFERENCE",
        title: "전체 재무 흐름 참고",
        description:
          "sales.amount, expense.amount, loss.amount로 계산한 참고 지표입니다. 계획의 직접 효과로 단정하지 않습니다.",
        xKey: "period",
        series: [
          {
            metricKey: "sales_amount",
            label: "매출",
            unit: "원",
            chartType: "bar",
            axis: "left",
          },
          {
            metricKey: "expense_amount",
            label: "지출",
            unit: "원",
            chartType: "bar",
            axis: "left",
          },
          {
            metricKey: "profit_amount",
            label: "이익 추정",
            unit: "원",
            chartType: "line",
            axis: "left",
          },
        ],
        granularities: {
          daily: {
            rows: [
              {
                period: "05-01",
                sales_amount: 430000,
                expense_amount: 274000,
                profit_amount: 142000,
              },
              {
                period: "05-02",
                sales_amount: 462000,
                expense_amount: 280000,
                profit_amount: 171000,
              },
              {
                period: "05-03",
                sales_amount: 510000,
                expense_amount: 292000,
                profit_amount: 205000,
              },
              {
                period: "05-04",
                sales_amount: 486000,
                expense_amount: 286000,
                profit_amount: 190000,
              },
              {
                period: "05-05",
                sales_amount: 528000,
                expense_amount: 300000,
                profit_amount: 219000,
              },
              {
                period: "05-06",
                sales_amount: 497000,
                expense_amount: 287000,
                profit_amount: 198000,
              },
              {
                period: "05-07",
                sales_amount: 540000,
                expense_amount: 302000,
                profit_amount: 230000,
              },
            ],
          },
          weekly: {
            rows: [
              {
                period: "1주차",
                sales_amount: 3200000,
                expense_amount: 2030000,
                profit_amount: 1074000,
              },
              {
                period: "2주차",
                sales_amount: 3350000,
                expense_amount: 2070000,
                profit_amount: 1189000,
              },
              {
                period: "3주차",
                sales_amount: 3420000,
                expense_amount: 2110000,
                profit_amount: 1223000,
              },
              {
                period: "4주차",
                sales_amount: 3630000,
                expense_amount: 2190000,
                profit_amount: 1354000,
              },
            ],
          },
          monthly: {
            rows: [
              {
                period: "2026-04",
                sales_amount: 12800000,
                expense_amount: 8200000,
                profit_amount: 4150000,
              },
              {
                period: "2026-05",
                sales_amount: 13760000,
                expense_amount: 8400000,
                profit_amount: 5000000,
              },
            ],
          },
        },
      },
    ],
  },
  input_json: {
    planId: 101,
    baselinePeriod: "2026-04",
    afterPeriods: ["2026-05"],
    taskExecution: {
      totalTaskCount: 4,
      completedTaskCount: 3,
      completionRate: 75,
    },
    dataLimitations: [
      "현재 월은 제외",
      "현재 앱에 없는 외부 플랫폼 상세 지표 미포함",
    ],
  },
  result_json: {
    aiJudgement: "IMPROVED",
    aiSummary: "실행계획 목표와 연결된 지표에서 개선 흐름이 관찰됩니다.",
  },
  status: "DONE",
  created_at: "2026-06-24T10:20:00",
  completed_at: "2026-06-24T10:21:00",
};

export const performanceResults = [
  performanceTrackingResultDummy,
  {
    ...performanceTrackingResultDummy,
    performance_tracking_id: "TRK-002",
    plan_id: 102,
    analysis_start_month: "2026-04",
    analysis_end_month: "2026-05",
    ai_judgement: "NEED_CHECK",
    ai_summary:
      "전체 지출은 일부 감소했지만 특정 지출 카테고리 금액이 유지되어 추가 확인이 필요합니다.",
    sales_change_rate: 2.1,
    loss_change_rate: -5.9,
    order_count_change_rate: 1.4,
    avg_order_value_change_rate: 0.7,
    plan: {
      plan_id: 102,
      diagnosis_id: 202,
      business_id: 1,
      plan_name: "지출 카테고리 점검 계획",
      plan_goal: "주요 지출 카테고리별 금액과 전체 지출 흐름을 확인합니다.",
      start_date: "2026-03-01",
      end_date: "2026-03-28",
      status: "DONE",
      tracking_seed_json: {
        targetMetrics: [
          {
            metricKey: "expense_amount",
            metricName: "전체 지출",
            unit: "원",
            positiveDirection: "DECREASE",
            source: "expense",
          },
          {
            metricKey: "expense_category_amount",
            metricName: "주요 지출 카테고리 금액",
            unit: "원",
            positiveDirection: "DECREASE",
            source: "expense",
          },
        ],
      },
    },
    metric_result_json: [
      {
        metricKey: "expense_amount",
        label: "전체 지출",
        beforeValue: 8600000,
        afterValue: 8410000,
        displayBeforeValue: "8,600,000원",
        displayAfterValue: "8,410,000원",
        changeValue: -190000,
        displayChangeValue: "-190,000원",
        changeRate: -2.2,
        displayChangeRate: "-2.2%",
        unit: "원",
        positiveDirection: "DECREASE",
        tone: "positive",
        description: "expense.amount 기준으로 계산한 전체 지출입니다.",
      },
      {
        metricKey: "expense_category_amount",
        label: "주요 지출 카테고리 금액",
        beforeValue: 3200000,
        afterValue: 3180000,
        displayBeforeValue: "3,200,000원",
        displayAfterValue: "3,180,000원",
        changeValue: -20000,
        displayChangeValue: "-20,000원",
        changeRate: -0.6,
        displayChangeRate: "-0.6%",
        unit: "원",
        positiveDirection: "DECREASE",
        tone: "neutral",
        description: "expense.category_id 기준 주요 카테고리 금액입니다.",
      },
    ],
    improvement_factors: [
      "전체 지출 금액이 기준월보다 감소했습니다.",
      "손실 금액도 함께 감소했습니다.",
    ],
    risk_factors: [
      "주요 지출 카테고리 금액 감소폭이 작아 추가 확인이 필요합니다.",
    ],
    created_at: "2026-06-10T09:30:00",
    completed_at: "2026-06-10T09:31:00",
  },
];

export const performanceHistorySummary = {
  total: performanceResults.length,
  improved: performanceResults.filter(
    (item) => item.ai_judgement === "IMPROVED",
  ).length,
  needCheck: performanceResults.filter((item) =>
    ["NEED_CHECK", "PARTIAL_KEEP"].includes(item.ai_judgement),
  ).length,
  dataShortage: performanceResults.filter(
    (item) => item.ai_judgement === "LACK",
  ).length,
};

export const performanceStatusGuides = {
  "추적 가능":
    "계획 종료 후 완료된 월별 장부 데이터가 있어 성과 확인 요청이 가능합니다.",
  "실행 중": "계획 종료 후 다음 달부터 추적할 수 있습니다.",
  "데이터 부족": "추적 기간의 장부 데이터가 부족해 요청할 수 없습니다.",
  "이미 추적 완료": "이미 생성된 성과 확인 결과를 확인할 수 있습니다.",
  "추적 기간 부족":
    "현재 월은 장부 데이터가 완성되지 않았을 수 있어 다음 달 이후 추적할 수 있습니다.",
};

export const businessPerformanceByBusinessId = {
  "BIZ-001": {
    "최근 2분기": {
      monthlySales: 18200000,
      averageTicket: 6800,
      weekdaySalesShare: 62,
      weekendSalesShare: 38,
      lunchSalesShare: 34,
      eveningSalesShare: 28,
      wasteAmount: 680000,
      rentExpense: 1800000,
      costRate: 42,
      salesByDay: [
        ["월", 12],
        ["화", 13],
        ["수", 15],
        ["목", 16],
        ["금", 20],
        ["토", 25],
        ["일", 23],
      ],
      salesByTime: [
        ["08~11", 15],
        ["11~14", 34],
        ["14~17", 23],
        ["17~21", 28],
      ],
    },
    "최근 1분기": {
      monthlySales: 17600000,
      averageTicket: 6600,
      weekdaySalesShare: 61,
      weekendSalesShare: 39,
      lunchSalesShare: 33,
      eveningSalesShare: 29,
      wasteAmount: 330000,
      rentExpense: 1800000,
      costRate: 42,
      salesByDay: [
        ["월", 12],
        ["화", 13],
        ["수", 15],
        ["목", 16],
        ["금", 20],
        ["토", 25],
        ["일", 23],
      ],
      salesByTime: [
        ["08~11", 15],
        ["11~14", 33],
        ["14~17", 24],
        ["17~21", 29],
      ],
    },
  },
};
