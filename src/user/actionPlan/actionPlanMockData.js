const baseChecklist = (taskId, contents) =>
  contents.map((content, index) => ({
    id: `${taskId}-CHECK-${index + 1}`,
    dayOfWeek: ["월", "화", "수", "목"][index % 4],
    label: `${["월", "화", "수", "목"][index % 4]}요일`,
    content,
    isCompleted: false,
  }));

export const recommendedTasksSeed = [
  {
    id: "TASK-101-1",
    task_id: 1001,
    plan_id: 101,
    week_no: 1,
    task_order: 1,
    category: "매출 확인",
    title: "상위 판매 메뉴 주문량 기준 정리",
    task_title: "상위 판매 메뉴 주문량 기준 정리",
    description:
      "sales.product_id와 sales.order_count를 기준으로 상위 판매 메뉴의 기준 주문량을 정리합니다.",
    task_content:
      "sales.product_id와 sales.order_count를 기준으로 상위 판매 메뉴의 기준 주문량을 정리합니다.",
    expectedResult: "상위 판매 메뉴와 기준 주문량 목록",
    expected_result: "상위 판매 메뉴와 기준 주문량 목록",
    completionCriteria: "상위 판매 메뉴 3개와 기준 주문량을 기록하면 완료",
    completion_criteria: "상위 판매 메뉴 3개와 기준 주문량을 기록하면 완료",
    metric: "top_menu_order_count",
    weekGoal: "상위 판매 메뉴 기준 지표 확정",
    coreAction: "상위 판매 메뉴 주문량 기준 정리",
    checklist: baseChecklist("TASK-101-1", [
      "상품별 주문량 조회",
      "상위 판매 메뉴 3개 선택",
      "기준 주문량 기록",
      "비교 기간 확정",
    ]),
  },
  {
    id: "TASK-101-2",
    task_id: 1002,
    plan_id: 101,
    week_no: 2,
    task_order: 1,
    category: "매출 비중 확인",
    title: "상위 판매 메뉴 매출 비중 확인",
    task_title: "상위 판매 메뉴 매출 비중 확인",
    description:
      "상위 판매 메뉴 매출액을 전체 매출액과 비교해 매출 비중을 계산합니다.",
    task_content:
      "상위 판매 메뉴 매출액을 전체 매출액과 비교해 매출 비중을 계산합니다.",
    expectedResult: "상위 판매 메뉴 매출 비중",
    expected_result: "상위 판매 메뉴 매출 비중",
    completionCriteria:
      "상위 판매 메뉴 매출 ÷ 전체 매출 기준 비중을 기록하면 완료",
    completion_criteria:
      "상위 판매 메뉴 매출 ÷ 전체 매출 기준 비중을 기록하면 완료",
    metric: "top_menu_sales_share",
    weekGoal: "상위 판매 메뉴 매출 비중 확인",
    coreAction: "상위 판매 메뉴 매출 비중 계산",
    checklist: baseChecklist("TASK-101-2", [
      "상품별 매출 합계 조회",
      "전체 매출 합계 조회",
      "매출 비중 계산",
      "기준월 값 저장",
    ]),
  },
  {
    id: "TASK-101-3",
    task_id: 1003,
    plan_id: 101,
    week_no: 3,
    task_order: 1,
    category: "손실 확인",
    title: "상품별 손실 금액 확인",
    task_title: "상품별 손실 금액 확인",
    description:
      "loss.product_id와 loss.amount를 기준으로 상품별 손실 금액을 확인합니다.",
    task_content:
      "loss.product_id와 loss.amount를 기준으로 상품별 손실 금액을 확인합니다.",
    expectedResult: "상품별 손실 금액 목록",
    expected_result: "상품별 손실 금액 목록",
    completionCriteria: "손실 금액 상위 상품과 금액을 기록하면 완료",
    completion_criteria: "손실 금액 상위 상품과 금액을 기록하면 완료",
    metric: "product_loss_amount",
    weekGoal: "상품별 손실 흐름 확인",
    coreAction: "상품별 손실 금액 확인",
    checklist: baseChecklist("TASK-101-3", [
      "손실 입력 내역 조회",
      "상품별 손실 금액 합산",
      "상위 손실 상품 기록",
      "손실 수량 함께 기록",
    ]),
  },
  {
    id: "TASK-101-4",
    task_id: 1004,
    plan_id: 101,
    week_no: 4,
    task_order: 1,
    category: "성과 확인 준비",
    title: "성과 확인 기준 지표 정리",
    task_title: "성과 확인 기준 지표 정리",
    description: "성과 확인에 쓸 지표와 개선 방향을 정리합니다.",
    task_content: "성과 확인에 쓸 지표와 개선 방향을 정리합니다.",
    expectedResult: "성과 확인 기준 JSON",
    expected_result: "성과 확인 기준 JSON",
    completionCriteria: "지표명, 단위, 증가/감소 방향을 정리하면 완료",
    completion_criteria: "지표명, 단위, 증가/감소 방향을 정리하면 완료",
    metric: "성과 확인 기준",
    weekGoal: "성과 확인 기준 확정",
    coreAction: "성과 확인 기준 지표 정리",
    checklist: baseChecklist("TASK-101-4", [
      "추적 지표 목록 확인",
      "단위 확인",
      "positiveDirection 설정",
      "성과 확인 입력 기준 저장",
    ]),
  },
];

export const planHistory = [
  {
    id: "PLAN-101",
    plan_id: 101,
    diagnosis_id: 201,
    business_id: 1,
    title: "상위 판매 메뉴 주문 흐름 및 손실 점검 계획",
    plan_name: "상위 판매 메뉴 주문 흐름 및 손실 점검 계획",
    goal: "상위 판매 메뉴 주문량과 손실 금액을 같은 기준으로 확인합니다.",
    plan_goal: "상위 판매 메뉴 주문량과 손실 금액을 같은 기준으로 확인합니다.",
    createdAt: "2026.06.24",
    period: "2026-04-01 ~ 2026-04-28",
    direction: "매출·손실 확인 중심",
    format: "4주 실행 체크리스트형",
    status: "완료",
    progress: 75,
  },
  {
    id: "PLAN-102",
    plan_id: 102,
    diagnosis_id: 202,
    business_id: 1,
    title: "지출 카테고리 점검 계획",
    plan_name: "지출 카테고리 점검 계획",
    goal: "주요 지출 카테고리별 금액과 전체 지출 흐름을 확인합니다.",
    plan_goal: "주요 지출 카테고리별 금액과 전체 지출 흐름을 확인합니다.",
    createdAt: "2026.06.10",
    period: "2026-03-01 ~ 2026-03-28",
    direction: "지출 확인 중심",
    format: "4주 실행 체크리스트형",
    status: "완료",
    progress: 80,
  },
];

export const planResultById = {
  current: {
    title: "상위 판매 메뉴 주문 흐름 및 손실 점검 계획 결과",
    status: "완료",
    summary:
      "실행계획은 plan과 plan_task 기준으로 저장되며, 성과 판단은 별도 performance_tracking에서 진행합니다. 이 화면은 실행 완료 여부와 추적할 지표를 확인합니다.",
    period: "2026-04-01 ~ 2026-04-28",
    baselinePeriod: "2026-03-01 ~ 2026-03-31",
    metrics: [
      {
        label: "상위 판매 메뉴 주문량",
        before: "620건",
        after: "710건",
        change: "+90건",
        tone: "good",
        note: "sales.product_id, sales.order_count 기준",
      },
      {
        label: "상위 판매 메뉴 매출 비중",
        before: "31.2%",
        after: "37.5%",
        change: "+6.3%p",
        tone: "good",
        note: "상품별 매출 ÷ 전체 매출",
      },
      {
        label: "손실 금액",
        before: "450,000원",
        after: "360,000원",
        change: "-90,000원",
        tone: "good",
        note: "loss.amount 기준",
      },
    ],
    checks: [
      {
        title: "주문량 기준",
        before: "상품별 주문량 기준이 분리되지 않았습니다.",
        after: "product_id 기준으로 상위 판매 메뉴 주문량을 기록했습니다.",
        result: "기준 정리",
      },
      {
        title: "손실 기준",
        before: "손실 금액을 상품별로 보기 어려웠습니다.",
        after: "loss.product_id 기준 손실 금액을 함께 확인했습니다.",
        result: "확인 가능",
      },
    ],
    trackingOverview: {
      trackingMetricCount: 3,
      maintainedFlowCount: 2,
      needCheckCount: 1,
    },
    trackingMonths: [
      { month: "4월", top_menu_order_count: 620, loss_amount: 450000 },
      { month: "5월", top_menu_order_count: 710, loss_amount: 360000 },
    ],
    relatedTrackingPlans: [
      {
        id: "PLAN-101-top-menu",
        month: "4월",
        planTitle: "상위 판매 메뉴 주문 흐름 및 손실 점검 계획",
        sourceAnalysis: "상위 판매 메뉴와 손실 금액 확인",
        metricName: "상위 판매 메뉴 주문량",
        before: "620건",
        after: "710건",
        current: "710건",
        status: "일부 유지",
        unit: "건",
        metricKey: "top_menu_order_count",
        chartData: [
          { month: "4월", value: 620 },
          { month: "5월", value: 710 },
        ],
        interpretation:
          "상위 판매 메뉴 주문량은 증가했지만, 단독 효과로 단정하지 않습니다.",
      },
      {
        id: "PLAN-101-loss",
        month: "4월",
        planTitle: "상위 판매 메뉴 주문 흐름 및 손실 점검 계획",
        sourceAnalysis: "상품별 손실 금액 확인",
        metricName: "손실 금액",
        before: "450,000원",
        after: "360,000원",
        current: "360,000원",
        status: "유지 흐름",
        unit: "원",
        metricKey: "loss_amount",
        chartData: [
          { month: "4월", value: 450000 },
          { month: "5월", value: 360000 },
        ],
        interpretation:
          "손실 금액은 감소했지만, 다른 운영 변화가 함께 영향을 줬을 수 있습니다.",
      },
    ],
  },
};

planResultById["PLAN-101"] = planResultById.current;
planResultById["PLAN-102"] = {
  ...planResultById.current,
  title: "지출 카테고리 점검 계획 결과",
  summary: "지출 카테고리별 금액을 같은 기준으로 확인했습니다.",
};

export const actionPlanMockByBusinessId = {
  "BIZ-001": {
    workflow: {
      diagnosisReady: true,
      diagnosisRequested: true,
      tasksGenerated: true,
      savedPlan: true,
      selectedTaskIds: recommendedTasksSeed.map((task) => task.id),
      completedTaskIds: recommendedTasksSeed.slice(0, 3).map((task) => task.id),
    },
    planConfig: {
      format: "4주 실행 체크리스트형",
      periodStart: "2026-04-01",
      periodEnd: "2026-04-28",
      direction: "매출·손실 확인 중심",
    },
    recommendedTasks: recommendedTasksSeed,
    planOverview: {
      title: "상위 판매 메뉴 주문 흐름 및 손실 점검 계획",
      goal: "상위 판매 메뉴 주문량과 손실 금액을 같은 기준으로 확인합니다.",
    },
    planHistory,
    planResult: planResultById.current,
    planResultByPlanId: {
      "PLAN-101": planResultById.current,
      "PLAN-102": planResultById["PLAN-102"],
    },
  },
  "BIZ-002": {
    workflow: {
      diagnosisReady: true,
      diagnosisRequested: true,
      tasksGenerated: true,
      savedPlan: true,
      selectedTaskIds: recommendedTasksSeed.map((task) => task.id),
      completedTaskIds: [],
    },
    planConfig: {
      format: "4주 실행 체크리스트형",
      periodStart: "2026-04-01",
      periodEnd: "2026-04-28",
      direction: "상품별 주문·손실 확인 중심",
    },
    recommendedTasks: recommendedTasksSeed,
    planOverview: {
      title: "상품별 주문·손실 점검 계획",
      goal: "상품별 주문량과 손실 금액을 확인합니다.",
    },
    planHistory,
    planResult: planResultById.current,
    planResultByPlanId: { "PLAN-101": planResultById.current },
  },
  "BIZ-003": {
    workflow: {
      diagnosisReady: true,
      diagnosisRequested: true,
      tasksGenerated: true,
      savedPlan: true,
      selectedTaskIds: recommendedTasksSeed.map((task) => task.id),
      completedTaskIds: [],
    },
    planConfig: {
      format: "4주 실행 체크리스트형",
      periodStart: "2026-04-01",
      periodEnd: "2026-04-28",
      direction: "매출·손실 확인 중심",
    },
    recommendedTasks: recommendedTasksSeed,
    planOverview: {
      title: "매출·손실 점검 계획",
      goal: "매출과 손실을 같은 기준으로 확인합니다.",
    },
    planHistory,
    planResult: planResultById.current,
    planResultByPlanId: { "PLAN-101": planResultById.current },
  },
  "BIZ-004": {
    workflow: {
      diagnosisReady: true,
      diagnosisRequested: true,
      tasksGenerated: true,
      savedPlan: true,
      selectedTaskIds: recommendedTasksSeed.map((task) => task.id),
      completedTaskIds: [],
    },
    planConfig: {
      format: "4주 실행 체크리스트형",
      periodStart: "2026-04-01",
      periodEnd: "2026-04-28",
      direction: "매출·손실 확인 중심",
    },
    recommendedTasks: recommendedTasksSeed,
    planOverview: {
      title: "매출·손실 점검 계획",
      goal: "매출과 손실을 같은 기준으로 확인합니다.",
    },
    planHistory,
    planResult: planResultById.current,
    planResultByPlanId: { "PLAN-101": planResultById.current },
  },
};
