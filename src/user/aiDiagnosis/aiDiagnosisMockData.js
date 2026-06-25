export const diagnosisSummary = {
  diagnosis_id: 201,
  business_id: 1,
  member_id: 1,
  market_analysis_id: 301,
  diagnosis_name: "2026년 3~5월 매출·손실 진단",
  period_type: "RECENT_3M",
  start_date: "2026-03-01",
  end_date: "2026-05-31",
  purpose: "GENERAL",
  concern: "최근 매출과 손실 흐름을 같이 확인하고 싶습니다.",
  sales_total: 13740918,
  expense_total: 9788844,
  loss_total: 584132,
  sales_count: 2414,
  expense_count: 38,
  loss_count: 86,
  score: 78,
  one_line: "매출은 유지되고 있지만 상위 판매 메뉴와 손실 금액을 같은 기간 기준으로 함께 확인할 필요가 있습니다.",
  summary: "최근 3개월 총 매출 13,740,918원, 총 주문 수 2,414건, 평균 객단가 5,692원이 확인됩니다. 손실 금액은 584,132원이며, 상품별 주문량과 상품별 손실 금액을 함께 비교하면 실행계획으로 넘길 지표를 정할 수 있습니다.",
  score_note: "입력된 sales, expense, loss, product 데이터를 기준으로 현재 확인이 필요한 정도를 0~100점으로 표시했습니다.",
  check_note: "상위 판매 메뉴 주문량, 상위 판매 메뉴 매출 비중, 상품별 손실 금액을 우선 확인합니다.",
  metric_json: [
    { label: "총 매출", value: "13,740,918원", change: "sales.amount 합계", tone: "none" },
    { label: "총 주문 수", value: "2,414건", change: "sales.order_count 합계", tone: "none" },
    { label: "평균 객단가", value: "5,692원", change: "매출 ÷ 주문 수", tone: "none" },
    { label: "손실 금액", value: "584,132원", change: "loss.amount 합계", tone: "danger" },
  ],
  detail_json: [
    {
      title: "데이터로 확인된 내용",
      content: "- sales.amount 기준 총 매출은 13,740,918원입니다.\n- sales.order_count 기준 총 주문 수는 2,414건입니다.\n- 평균 객단가는 5,692원입니다.\n- loss.amount 기준 손실 금액은 584,132원입니다.\n- product_id 기준으로 상품별 주문량과 상품별 손실 금액을 연결해 볼 수 있습니다.",
    },
    {
      title: "핵심 확인 포인트",
      content: "확인 포인트 1: 상위 판매 메뉴 주문량\n- 근거: sales.product_id와 sales.order_count로 계산할 수 있습니다.\n\n확인 포인트 2: 상위 판매 메뉴 매출 비중\n- 근거: 특정 product_id의 sales.amount ÷ 전체 sales.amount로 계산할 수 있습니다.\n\n확인 포인트 3: 상품별 손실 금액\n- 근거: loss.product_id와 loss.amount로 계산할 수 있습니다.",
    },
    {
      title: "AI 추천 1순위 실행",
      content: "1순위: 상위 판매 메뉴의 주문량과 매출 비중을 주차별로 확인합니다.\n2순위: 같은 상품의 손실 금액과 손실 수량을 함께 확인합니다.\n3순위: 매출, 지출, 손실의 전체 흐름은 참고 지표로만 봅니다.",
    },
    {
      title: "실행 계획으로 넘길 항목",
      content: "추천 실행: 상위 판매 메뉴 주문 흐름 및 손실 점검 계획\n\n추적 지표:\n- 상위 판매 메뉴 주문량\n- 상위 판매 메뉴 매출 비중\n- 손실 금액\n\n단정하면 안 되는 항목:\n- 현재 DB에 없는 외부 플랫폼 상세 지표\n- 현재 DB에 없는 고객 식별 기반 지표",
    },
  ],
  raw_json: {
    diagnosisResult: "diagnosis + plan 통합 LLM 응답 원본 예시",
  },
  created_at: "2026-06-24T09:00:00",
};

function toLegacyDiagnosis(row) {
  return {
    ...row,
    id: `DIA-${row.diagnosis_id}`,
    grade: "확인 필요",
    status: "확인 필요",
    period: `${row.start_date} ~ ${row.end_date}`,
    oneLine: row.one_line,
    mainSummary: row.summary,
    scoreDescription: row.score_note,
    scoreCheckSummary: row.check_note,
    metrics: row.metric_json,
    details: Object.fromEntries(row.detail_json.map((item, index) => [`${index + 1}. ${item.title}`, item.content])),
  };
}

export const diagnosisHistory = [
  {
    id: "DIA-201",
    diagnosis_id: 201,
    createdAt: "2026.06.24 09:00",
    period: "2026-03-01 ~ 2026-05-31",
    purpose: "GENERAL",
    score: 78,
    status: "저장 완료",
    summary: "상위 판매 메뉴 주문량, 매출 비중, 손실 금액을 우선 확인합니다.",
    linkedPlanId: 101,
  },
  {
    id: "DIA-202",
    diagnosis_id: 202,
    createdAt: "2026.06.10 14:30",
    period: "2026-02-01 ~ 2026-04-30",
    purpose: "COST",
    score: 74,
    status: "저장 완료",
    summary: "지출 카테고리별 금액과 전체 지출 흐름 확인이 필요합니다.",
    linkedPlanId: 102,
  },
];

const legacySummary = toLegacyDiagnosis(diagnosisSummary);

export const aiDiagnosisMockByBusinessId = {
  "BIZ-001": {
    diagnosisSummary: legacySummary,
    diagnosisHistory,
  },
  "BIZ-002": {
    diagnosisSummary: {
      ...legacySummary,
      diagnosis_id: 202,
      id: "DIA-202",
      diagnosis_name: "베이커리 상품별 주문·손실 진단",
      one_line: "상품별 주문량과 손실 수량을 같은 기준으로 확인할 필요가 있습니다.",
      oneLine: "상품별 주문량과 손실 수량을 같은 기준으로 확인할 필요가 있습니다.",
    },
    diagnosisHistory,
  },
  "BIZ-003": {
    diagnosisSummary: legacySummary,
    diagnosisHistory,
  },
  "BIZ-004": {
    diagnosisSummary: legacySummary,
    diagnosisHistory,
  },
};
