export const recommendedTasksSeed = [
  {
    "id": "TASK-W1",
    "category": "채널 정산 확인",
    "title": "계산 기준 수립 및 채널별 기록 정리",
    "description": "매장 POS, 배달의민족, 요기요, 쿠팡이츠의 기간, 금액, 건수, 수수료, 쿠폰 할인 항목을 같은 기준으로 정리합니다.",
    "priority": "높음",
    "expected": "채널별 기록 기준표",
    "completion": "4개 채널의 정산금액 구성 항목이 기준표에 누락 없이 기록되면 완료입니다.",
    "metric": "채널명 · 매출액 · 주문 건수 · 수수료 · 쿠폰 할인 · 정산금액"
  },
  {
    "id": "TASK-W2",
    "category": "손실 항목 확인",
    "title": "손실 출처 분리 및 세부 내역 분류",
    "description": "폐기 손실액, 환불·보상 손실액, 분실·파손 손실액과 메뉴별 폐기수량의 발생일, 수량, 처리 상태를 분류합니다.",
    "priority": "높음",
    "expected": "손실 항목 점검표",
    "completion": "확인된 손실 항목과 미확인 여부가 메뉴 및 채널별로 매칭되어 정리되면 완료입니다.",
    "metric": "폐기수량 · 발생일 · 손실액 · 처리 상태 · 미확인 여부"
  },
  {
    "id": "TASK-W3",
    "category": "지출 대조",
    "title": "정산 화면 대조 및 장부 지출 비교",
    "description": "채널별 정산 내역서 공제액과 식자재비, 광고비, 플랫폼 수수료 등 장부 기록을 대조합니다.",
    "priority": "높음",
    "expected": "지출 대조 비교표",
    "completion": "4개 채널의 정산 정보와 지출 내역 대조 결과가 일치/차이 있음/미확인으로 채워지면 완료입니다.",
    "metric": "수수료 · 쿠폰 할인 · 플랫폼 수수료 · 광고비 · 대조 결과"
  },
  {
    "id": "TASK-W4",
    "category": "다음 달 기준",
    "title": "월간 지출 흐름 확정 및 비교 기준 수립",
    "description": "1~3주차 정리 데이터를 취합해 미확인 항목 리스트를 도출하고 다음 달 비교 지표를 확정합니다.",
    "priority": "중간",
    "expected": "월간 지출 정리표",
    "completion": "월간 지출 흐름 표 작성이 완료되고 미확인 항목 리스트가 명확하게 정리되면 완료입니다.",
    "metric": "채널별 정산 지표 · 메뉴별 폐기 지표 · 손실 지표 · 취소환불 지표"
  }
];

export const planHistory = [
  {
    "id": "PLAN-001",
    "title": "월간 확인 계획",
    "createdAt": "2026.06.02",
    "period": "2026.06.03 ~ 2026.06.30",
    "direction": "비용 및 폐기 확인형",
    "format": "4주 실행 체크리스트형",
    "status": "진행 중",
    "progress": 58
  },
  {
    "id": "PLAN-002",
    "title": "원가율 관리 실행 계획",
    "createdAt": "2026.05.04",
    "period": "2026.05.05 ~ 2026.06.01",
    "direction": "원가 절감 중심",
    "format": "4주 실행 체크리스트형",
    "status": "완료",
    "progress": 100
  },
  {
    "id": "PLAN-003",
    "title": "평일 방문 고객 확대 계획",
    "createdAt": "2026.04.06",
    "period": "2026.04.07 ~ 2026.05.04",
    "direction": "방문 고객 증가 중심",
    "format": "4주 실행 체크리스트형",
    "status": "완료",
    "progress": 100
  },
  {
    "id": "PLAN-004",
    "title": "손실 금액 절감 실행 계획",
    "createdAt": "2026.03.09",
    "period": "2026.03.10 ~ 2026.04.06",
    "direction": "재고 낭비 개선 중심",
    "format": "4주 실행 체크리스트형",
    "status": "종료",
    "progress": 82
  }
];

export const planResultById = {
  "current": {
    "title": "4주 성과 추적",
    "status": "일부 개선",
    "summary": "실행 기간 동안 폐기 손실과 환불·보상 손실은 줄었지만, 매출 변화가 실행 계획만의 영향인지는 추가 확인이 필요합니다.",
    "period": "2026.06.03 ~ 2026.06.30",
    "baselinePeriod": "2026.03.01 ~ 2026.05.31",
    "metrics": [
      {
        "label": "총 매출",
        "before": "13,740,918원",
        "after": "14,286,400원",
        "change": "+545,482원",
        "tone": "good",
        "note": "실행 기간 매출은 진단 기준 기간 대비 소폭 증가했습니다."
      },
      {
        "label": "총 주문 건수",
        "before": "2,414건",
        "after": "2,486건",
        "change": "+72건",
        "tone": "good",
        "note": "주문 건수는 늘었지만 요일별 편차는 추가 확인이 필요합니다."
      },
      {
        "label": "평균 객단가",
        "before": "5,692원",
        "after": "5,747원",
        "change": "+55원",
        "tone": "neutral",
        "note": "객단가 변화는 크지 않아 단정하기 어렵습니다."
      },
      {
        "label": "폐기 손실액",
        "before": "252,800원",
        "after": "184,200원",
        "change": "-68,600원",
        "tone": "good",
        "note": "폐기 수량 기록과 발주 기준 점검 이후 손실액이 감소했습니다."
      },
      {
        "label": "환불·보상 손실액",
        "before": "209,657원",
        "after": "162,300원",
        "change": "-47,357원",
        "tone": "good",
        "note": "환불·보상 항목 분리 기록 이후 확인 가능한 손실이 줄었습니다."
      },
      {
        "label": "추정 영업이익",
        "before": "3,482,000원",
        "after": "3,791,000원",
        "change": "+309,000원",
        "tone": "good",
        "note": "지출 기록 보완 후 추정 기준이 더 명확해졌습니다."
      }
    ],
    "checks": [
      {
        "title": "채널별 기록 기준",
        "before": "매장 POS와 배달앱 정산 기준이 섞여 있었습니다.",
        "after": "채널별 기록 기준표를 만들고 매장 POS, 배달앱 매출을 분리했습니다.",
        "result": "확인 기준 개선"
      },
      {
        "title": "폐기 손실 상위 품목",
        "before": "크로플 폐기수량 44개가 확인되었습니다.",
        "after": "크로플 폐기수량이 28개로 감소했습니다.",
        "result": "개선 확인"
      },
      {
        "title": "지출 누락 여부",
        "before": "플랫폼 수수료와 일부 변동 지출의 장부 반영 여부가 불명확했습니다.",
        "after": "정산 화면과 장부 지출을 대조해 누락 후보를 별도 표시했습니다.",
        "result": "추가 확인 필요"
      }
    ],
    "nextActions": [
      "다음 달에도 폐기 손실액과 상위 폐기 품목을 같은 기준으로 확인합니다.",
      "매출 증감이 실행 계획 영향인지 확인하려면 요일·채널별 비교를 한 달 더 이어갑니다.",
      "정산 화면과 장부 지출이 다른 항목은 지출 카테고리를 세분화합니다."
    ]
  },
  "PLAN-002": {
    "title": "원가율 관리 실행 결과",
    "status": "개선 확인",
    "summary": "원가율 관리 실행 이후 폐기 손실액과 저마진 품목 비중이 함께 감소했습니다.",
    "period": "2026.05.05 ~ 2026.06.01",
    "baselinePeriod": "2026.04.01 ~ 2026.05.04",
    "metrics": [
      {
        "label": "원재료비 비중",
        "before": "38.4%",
        "after": "35.8%",
        "change": "-2.6%p",
        "tone": "good",
        "note": "발주 기준 조정 이후 원재료비 비중이 낮아졌습니다."
      },
      {
        "label": "폐기 손실액",
        "before": "246,000원",
        "after": "172,000원",
        "change": "-74,000원",
        "tone": "good",
        "note": "재고 회전 기준을 다시 잡은 뒤 폐기 손실이 줄었습니다."
      },
      {
        "label": "평균 마진율",
        "before": "61.2%",
        "after": "64.1%",
        "change": "+2.9%p",
        "tone": "good",
        "note": "저마진 상품 확인 후 가격·구성 기준을 조정했습니다."
      }
    ],
    "checks": [
      {
        "title": "저마진 상품 점검",
        "before": "일부 시즌 메뉴의 원가율이 높았습니다.",
        "after": "원가율 40% 이상 상품을 별도 표시했습니다.",
        "result": "확인 기준 개선"
      },
      {
        "title": "발주 수량 조정",
        "before": "판매량 대비 발주량이 높은 품목이 있었습니다.",
        "after": "전주 판매량 기준으로 발주 수량을 조정했습니다.",
        "result": "개선 확인"
      }
    ],
    "nextActions": [
      "다음 달에도 원가율 40% 이상 상품을 주간 단위로 확인합니다.",
      "시즌 상품은 판매 시작 1주 후 원가율을 재점검합니다."
    ]
  },
  "PLAN-003": {
    "title": "평일 방문 고객 확대 결과",
    "status": "일부 개선",
    "summary": "평일 방문 유도 실행 후 주문 건수는 늘었지만 객단가 변화는 크지 않았습니다.",
    "period": "2026.04.07 ~ 2026.05.04",
    "baselinePeriod": "2026.03.10 ~ 2026.04.06",
    "metrics": [
      {
        "label": "평일 주문 건수",
        "before": "1,420건",
        "after": "1,538건",
        "change": "+118건",
        "tone": "good",
        "note": "평일 방문 유도 프로모션 이후 주문 건수가 증가했습니다."
      },
      {
        "label": "평균 객단가",
        "before": "5,610원",
        "after": "5,590원",
        "change": "-20원",
        "tone": "neutral",
        "note": "객단가는 큰 변화가 없어 추가 관찰이 필요합니다."
      },
      {
        "label": "재방문 쿠폰 사용",
        "before": "확인 불가",
        "after": "86건",
        "change": "기록 시작",
        "tone": "good",
        "note": "쿠폰 사용 기록을 새로 분리했습니다."
      }
    ],
    "checks": [
      {
        "title": "평일 유입",
        "before": "평일 방문 감소가 의심되었습니다.",
        "after": "월~목 주문 건수가 증가했습니다.",
        "result": "일부 개선"
      },
      {
        "title": "재방문 기준",
        "before": "재방문 확인 기준이 없었습니다.",
        "after": "쿠폰 사용 건수를 재방문 후보 지표로 사용했습니다.",
        "result": "확인 기준 개선"
      }
    ],
    "nextActions": [
      "평일 주문 건수와 객단가를 함께 확인합니다.",
      "쿠폰 사용 고객의 재방문 여부를 다음 진단 데이터에 포함합니다."
    ]
  },
  "PLAN-004": {
    "title": "손실 금액 절감 실행 결과",
    "status": "판단 보류",
    "summary": "손실 항목 기록은 개선됐지만 완료율이 낮아 효과를 단정하기 어렵습니다.",
    "period": "2026.03.10 ~ 2026.04.06",
    "baselinePeriod": "2026.02.10 ~ 2026.03.09",
    "metrics": [
      {
        "label": "전체 손실액",
        "before": "612,000원",
        "after": "574,000원",
        "change": "-38,000원",
        "tone": "neutral",
        "note": "감소 폭이 작아 효과 판단은 보류합니다."
      },
      {
        "label": "손실 사유 기록률",
        "before": "62%",
        "after": "84%",
        "change": "+22%p",
        "tone": "good",
        "note": "손실 사유 분리 기록은 개선되었습니다."
      },
      {
        "label": "계획 완료율",
        "before": "계획 전",
        "after": "82%",
        "change": "일부 미완료",
        "tone": "neutral",
        "note": "일부 항목이 미완료되어 결과 해석에 제한이 있습니다."
      }
    ],
    "checks": [
      {
        "title": "손실 사유 분리",
        "before": "폐기와 파손이 함께 기록되었습니다.",
        "after": "폐기, 파손, 환불·보상으로 나눠 기록했습니다.",
        "result": "확인 기준 개선"
      },
      {
        "title": "효과 판단",
        "before": "기준 없음",
        "after": "완료율 부족으로 직접 효과는 단정하기 어렵습니다.",
        "result": "판단 보류"
      }
    ],
    "nextActions": [
      "미완료 항목을 다음 실행 계획으로 이월합니다.",
      "손실 사유별 월간 비교 기준을 유지합니다."
    ]
  }
};

export const actionPlanMockByBusinessId = {
  "BIZ-001": {
    "workflow": {
      "stage": "not-started",
      "label": "생성 전",
      "diagnosisReady": false,
      "diagnosisRequested": false,
      "tasksGenerated": false,
      "savedPlan": false,
      "selectedTaskIds": [],
      "completedTaskIds": []
    },
    "planConfig": {
      "planId": "PLAN-CAFE-001",
      "planTitle": "아침 시간대 추천 메뉴 구성 실행 계획",
      "planType": "STAGE2_PLAN",
      "industry": "카페",
      "format": "4주 실행 체크리스트형",
      "periodStart": "2026-07-01",
      "periodEnd": "2026-07-28",
      "startDate": "2026-07-01",
      "endDate": "2026-07-28",
      "closedDays": [
        "월"
      ],
      "direction": "시간대 + 메뉴 조합 추천 구성 실행 실험",
      "mainGoal": "07:00~10:00 시간대 포장주문 흐름을 확인하기 위해 추천 메뉴 구성을 적용합니다.",
      "postPlanTracking": {
        "trackingPurpose": "실행 후 1~3개월 동안 관련 지표가 유지되는지 확인합니다.",
        "trackingMetrics": [
          "07:00~10:00 주문건수",
          "포장주문 주문건수",
          "추천 메뉴 판매수량",
          "객단가"
        ]
      }
    },
    "planOverview": {
      "title": "아침 시간대 주문 흐름 확인 실행 계획",
      "goal": "포장주문·배달앱의 아침 추천 메뉴 구성을 4주 동안 반영하고 비교합니다."
    },
    "recommendedTasks": [
      {
        "id": "TASK-CAFE-W1",
        "planTaskId": "TASK-CAFE-W1",
        "week": 1,
        "period": "1주차",
        "category": "포장주문",
        "title": "포장주문 채널 아침 시간대 추천 구성 적용",
        "description": "07:00-10:00 아메리카노, 라떼와 함께 보일 메뉴 구성을 포장주문 채널에 세팅합니다.",
        "priority": "높음",
        "expected": "포장주문 채널 추천 메뉴 등록",
        "completion": "포장주문 채널에 추천 메뉴 구성이 반영되고, 적용 날짜가 기록되면 완료입니다.",
        "completionCriteria": "포장주문 채널에 추천 메뉴 구성이 반영되고, 적용 날짜가 기록되면 완료입니다.",
        "metric": "07:00-10:00 포장주문 주문 건수 · 메뉴별 판매수량",
        "compareItems": [
          "07:00-10:00 포장주문 주문 건수",
          "메뉴별 판매수량"
        ],
        "weekGoal": "포장주문 채널 아침 시간대 추천 구성 적용을 이번 주 기준으로 실행하고 기록합니다.",
        "weeklyGoal": "포장주문 채널 아침 시간대 추천 구성 적용을 이번 주 기준으로 실행하고 기록합니다.",
        "coreAction": "07:00-10:00 아메리카노, 라떼와 함께 보일 메뉴 구성을 포장주문 채널에 세팅합니다.",
        "todayAction": "포장주문 채널 아침 시간대 추천 구성 적용 상태와 관련 지표가 기록되고 있는지 확인합니다.",
        "dailyRoutines": [
          {
            "id": "ROUTINE-01",
            "content": "실행 상태가 유지되는지 확인합니다."
          },
          {
            "id": "ROUTINE-02",
            "content": "관련 지표를 같은 기준으로 기록합니다."
          },
          {
            "id": "ROUTINE-03",
            "content": "변경 여부와 확인 내용을 간단히 남깁니다."
          }
        ],
        "routines": [
          "실행 상태가 유지되는지 확인합니다.",
          "관련 지표를 같은 기준으로 기록합니다.",
          "변경 여부와 확인 내용을 간단히 남깁니다."
        ],
        "checklist": [
          {
            "id": "TASK-CAFE-W1-01",
            "dayOfWeek": "화",
            "label": "화요일",
            "content": "현재 포장주문 메뉴 화면을 확인합니다.",
            "isCompleted": true
          },
          {
            "id": "TASK-CAFE-W1-02",
            "dayOfWeek": "수",
            "label": "수요일",
            "content": "아메리카노·라떼와 함께 볼 메뉴 1~2개를 정합니다.",
            "isCompleted": true
          },
          {
            "id": "TASK-CAFE-W1-03",
            "dayOfWeek": "금",
            "label": "금요일",
            "content": "포장주문 화면에 추천 메뉴 구성을 반영합니다.",
            "isCompleted": false
          },
          {
            "id": "TASK-CAFE-W1-04",
            "dayOfWeek": "일",
            "label": "일요일",
            "content": "적용 상태와 주문 흐름을 기록합니다.",
            "isCompleted": false
          }
        ],
        "checklistProgress": {
          "total": 4,
          "completed": 2,
          "remaining": 2
        },
        "status": "진행 중",
        "checkpoint": "포장주문 채널 추천 메뉴 등록",
        "source": "AI 진단"
      },
      {
        "id": "TASK-CAFE-W2",
        "planTaskId": "TASK-CAFE-W2",
        "week": 2,
        "period": "2주차",
        "category": "배달앱",
        "title": "배달앱 채널로 추천 구성 확장",
        "description": "포장주문에 적용한 추천 메뉴 구성을 배달앱 주문 페이지에도 동일하게 세팅합니다.",
        "priority": "높음",
        "expected": "배달앱 채널 추천 메뉴 등록",
        "completion": "두 채널의 추천 메뉴 구성이 일치하고 적용 날짜가 기록되면 완료입니다.",
        "completionCriteria": "두 채널의 추천 메뉴 구성이 일치하고 적용 날짜가 기록되면 완료입니다.",
        "metric": "배달앱 주문 건수 · 아메리카노/라떼 판매수량",
        "compareItems": [
          "배달앱 주문 건수",
          "아메리카노/라떼 판매수량"
        ],
        "weekGoal": "배달앱 채널로 추천 구성 확장을 이번 주 기준으로 실행하고 기록합니다.",
        "weeklyGoal": "배달앱 채널로 추천 구성 확장을 이번 주 기준으로 실행하고 기록합니다.",
        "coreAction": "포장주문에 적용한 추천 메뉴 구성을 배달앱 주문 페이지에도 동일하게 세팅합니다.",
        "todayAction": "배달앱 채널로 추천 구성 확장 상태와 관련 지표가 기록되고 있는지 확인합니다.",
        "dailyRoutines": [
          {
            "id": "ROUTINE-01",
            "content": "실행 상태가 유지되는지 확인합니다."
          },
          {
            "id": "ROUTINE-02",
            "content": "관련 지표를 같은 기준으로 기록합니다."
          },
          {
            "id": "ROUTINE-03",
            "content": "변경 여부와 확인 내용을 간단히 남깁니다."
          }
        ],
        "routines": [
          "실행 상태가 유지되는지 확인합니다.",
          "관련 지표를 같은 기준으로 기록합니다.",
          "변경 여부와 확인 내용을 간단히 남깁니다."
        ],
        "checklist": [
          {
            "id": "TASK-CAFE-W2-01",
            "dayOfWeek": "화",
            "label": "화요일",
            "content": "배달앱 메뉴 화면에서 추천 구성이 필요한 위치를 확인합니다.",
            "isCompleted": true
          },
          {
            "id": "TASK-CAFE-W2-02",
            "dayOfWeek": "수",
            "label": "수요일",
            "content": "포장주문과 동일한 추천 메뉴 기준을 정리합니다.",
            "isCompleted": false
          },
          {
            "id": "TASK-CAFE-W2-03",
            "dayOfWeek": "금",
            "label": "금요일",
            "content": "배달앱 메뉴 설명과 추천 구성을 반영합니다.",
            "isCompleted": false
          },
          {
            "id": "TASK-CAFE-W2-04",
            "dayOfWeek": "일",
            "label": "일요일",
            "content": "적용 채널과 변경 여부를 기록합니다.",
            "isCompleted": false
          }
        ],
        "checklistProgress": {
          "total": 4,
          "completed": 1,
          "remaining": 3
        },
        "status": "진행 중",
        "checkpoint": "배달앱 채널 추천 메뉴 등록",
        "source": "AI 진단"
      },
      {
        "id": "TASK-CAFE-W3",
        "planTaskId": "TASK-CAFE-W3",
        "week": 3,
        "period": "3주차",
        "category": "유지",
        "title": "적용 화면의 유지 및 관리",
        "description": "1~2주차에 세팅한 추천 메뉴 조합 구성을 바꾸지 않고 유지합니다.",
        "priority": "높음",
        "expected": "설정된 메뉴 구성의 유지 상태",
        "completion": "4주차까지 설정이 그대로 지속되고 변경 이력이 기록되면 완료입니다.",
        "completionCriteria": "4주차까지 설정이 그대로 지속되고 변경 이력이 기록되면 완료입니다.",
        "metric": "설정 변경 여부 · 실행 유지일",
        "compareItems": [
          "설정 변경 여부",
          "실행 유지일"
        ],
        "weekGoal": "적용 화면의 유지 및 관리을 이번 주 기준으로 실행하고 기록합니다.",
        "weeklyGoal": "적용 화면의 유지 및 관리을 이번 주 기준으로 실행하고 기록합니다.",
        "coreAction": "1~2주차에 세팅한 추천 메뉴 조합 구성을 바꾸지 않고 유지합니다.",
        "todayAction": "적용 화면의 유지 및 관리 상태와 관련 지표가 기록되고 있는지 확인합니다.",
        "dailyRoutines": [
          {
            "id": "ROUTINE-01",
            "content": "실행 상태가 유지되는지 확인합니다."
          },
          {
            "id": "ROUTINE-02",
            "content": "관련 지표를 같은 기준으로 기록합니다."
          },
          {
            "id": "ROUTINE-03",
            "content": "변경 여부와 확인 내용을 간단히 남깁니다."
          }
        ],
        "routines": [
          "실행 상태가 유지되는지 확인합니다.",
          "관련 지표를 같은 기준으로 기록합니다.",
          "변경 여부와 확인 내용을 간단히 남깁니다."
        ],
        "checklist": [
          {
            "id": "TASK-CAFE-W3-01",
            "dayOfWeek": "화",
            "label": "화요일",
            "content": "포장주문 추천 구성이 유지되고 있는지 확인합니다.",
            "isCompleted": false
          },
          {
            "id": "TASK-CAFE-W3-02",
            "dayOfWeek": "수",
            "label": "수요일",
            "content": "배달앱 추천 구성이 유지되고 있는지 확인합니다.",
            "isCompleted": false
          },
          {
            "id": "TASK-CAFE-W3-03",
            "dayOfWeek": "금",
            "label": "금요일",
            "content": "아침 시간대 주문건수와 추천 메뉴 판매수량을 기록합니다.",
            "isCompleted": false
          },
          {
            "id": "TASK-CAFE-W3-04",
            "dayOfWeek": "일",
            "label": "일요일",
            "content": "변경 없이 유지한 항목과 확인 내용을 남깁니다.",
            "isCompleted": false
          }
        ],
        "checklistProgress": {
          "total": 4,
          "completed": 0,
          "remaining": 4
        },
        "status": "진행 전",
        "checkpoint": "설정된 메뉴 구성의 유지 상태",
        "source": "AI 진단"
      },
      {
        "id": "TASK-CAFE-W4",
        "planTaskId": "TASK-CAFE-W4",
        "week": 4,
        "period": "4주차",
        "category": "확정",
        "title": "반영 항목 확정 및 실행 완료 체크",
        "description": "4주 동안 실제로 바꾸어 반영했던 추천 구성 항목을 체크하고 완료 처리합니다.",
        "priority": "높음",
        "expected": "최종 확정된 4주 실행 이력",
        "completion": "실행 항목별 체크와 적용 이력 기록이 끝나면 완료입니다.",
        "completionCriteria": "실행 항목별 체크와 적용 이력 기록이 끝나면 완료입니다.",
        "metric": "완료 체크 · 추천 구성 반영 이력",
        "compareItems": [
          "완료 체크",
          "추천 구성 반영 이력"
        ],
        "weekGoal": "반영 항목 확정 및 실행 완료 체크을 이번 주 기준으로 실행하고 기록합니다.",
        "weeklyGoal": "반영 항목 확정 및 실행 완료 체크을 이번 주 기준으로 실행하고 기록합니다.",
        "coreAction": "4주 동안 실제로 바꾸어 반영했던 추천 구성 항목을 체크하고 완료 처리합니다.",
        "todayAction": "반영 항목 확정 및 실행 완료 체크 상태와 관련 지표가 기록되고 있는지 확인합니다.",
        "dailyRoutines": [
          {
            "id": "ROUTINE-01",
            "content": "실행 상태가 유지되는지 확인합니다."
          },
          {
            "id": "ROUTINE-02",
            "content": "관련 지표를 같은 기준으로 기록합니다."
          },
          {
            "id": "ROUTINE-03",
            "content": "변경 여부와 확인 내용을 간단히 남깁니다."
          }
        ],
        "routines": [
          "실행 상태가 유지되는지 확인합니다.",
          "관련 지표를 같은 기준으로 기록합니다.",
          "변경 여부와 확인 내용을 간단히 남깁니다."
        ],
        "checklist": [
          {
            "id": "TASK-CAFE-W4-01",
            "dayOfWeek": "화",
            "label": "화요일",
            "content": "4주 동안 반영한 추천 메뉴 구성을 목록으로 정리합니다.",
            "isCompleted": false
          },
          {
            "id": "TASK-CAFE-W4-02",
            "dayOfWeek": "수",
            "label": "수요일",
            "content": "포장주문과 배달앱 적용 상태를 다시 확인합니다.",
            "isCompleted": false
          },
          {
            "id": "TASK-CAFE-W4-03",
            "dayOfWeek": "금",
            "label": "금요일",
            "content": "관련 지표를 같은 기준으로 모읍니다.",
            "isCompleted": false
          },
          {
            "id": "TASK-CAFE-W4-04",
            "dayOfWeek": "일",
            "label": "일요일",
            "content": "실행 완료 여부와 판단 보류 항목을 기록합니다.",
            "isCompleted": false
          }
        ],
        "checklistProgress": {
          "total": 4,
          "completed": 0,
          "remaining": 4
        },
        "status": "진행 전",
        "checkpoint": "최종 확정된 4주 실행 이력",
        "source": "AI 진단"
      }
    ],
    "planHistory": [],
    "planResult": {
      "title": "카페 성과 추적",
      "trackingSummary": {
        "planMonth": "3월",
        "trackingStartMonth": "4월",
        "trackingEndMonth": "6월",
        "status": "일부 유지",
        "title": "아침 시간대 추천 메뉴 구성",
        "description": "3월 실행 계획의 관련 지표를 6월까지 확인 중입니다."
      },
      "trackingStatus": "일부 유지",
      "trackingOverview": {
        "appliedPlanCount": 3,
        "trackingMetricCount": 7,
        "maintainedFlowCount": 2,
        "needCheckCount": 1
      },
      "status": "일부 유지",
      "summary": "3월에 적용한 아침 시간대 추천 메뉴 구성을 기준으로 4월~6월 관련 지표를 확인합니다. 여러 실행이 함께 진행되었기 때문에 단독 효과로 단정하지 않습니다.",
      "period": "2026.03.01 ~ 2026.03.28",
      "baselinePeriod": "2026.01.01 ~ 2026.02.29",
      "metrics": [
        {
          "label": "07:00~10:00 주문 건수",
          "before": "189건",
          "after": "198건",
          "change": "일부 유지",
          "tone": "neutral",
          "note": "4월에 늘어난 뒤 5~6월에도 진단 당시보다 높은 흐름이 유지되었습니다."
        },
        {
          "label": "포장주문 주문 건수",
          "before": "708건",
          "after": "742건",
          "change": "+34건",
          "tone": "good",
          "note": "포장주문 채널의 주문 흐름이 소폭 높게 유지됩니다."
        },
        {
          "label": "추천 메뉴 판매수량",
          "before": "95개",
          "after": "104개",
          "change": "+9개",
          "tone": "good",
          "note": "아메리카노·라떼와 함께 볼 추천 메뉴 판매수량이 일부 유지됩니다."
        },
        {
          "label": "평균 객단가",
          "before": "9,404원",
          "after": "9,480원",
          "change": "+76원",
          "tone": "neutral",
          "note": "객단가 변화는 작아 가격 또는 고객 반응 변화로 단정하지 않습니다."
        }
      ],
      "checks": [
        {
          "title": "추천 메뉴 구성",
          "before": "아침 시간대 포장주문 추천 메뉴 구성이 분리되어 있지 않았습니다.",
          "after": "포장주문 채널에 아메리카노·라떼와 함께 볼 메뉴를 묶어 보여주었습니다.",
          "result": "적용 완료"
        },
        {
          "title": "채널별 비교",
          "before": "포장주문과 배달앱 지표를 함께 보기 어려웠습니다.",
          "after": "포장주문 주문 건수와 추천 메뉴 판매수량을 월별로 함께 확인합니다.",
          "result": "확인 기준 개선"
        },
        {
          "title": "효과 판단",
          "before": "추천 구성 적용 전 비교 기준이 부족했습니다.",
          "after": "3개월 추적 지표를 확보했지만 단독 효과 판단은 보류합니다.",
          "result": "판단 보류"
        }
      ],
      "primaryTrackingLabel": "07:00~10:00 주문 건수",
      "primaryTrackingUnit": "건",
      "secondaryTrackingLabel": "추천 메뉴 판매수량",
      "secondaryTrackingUnit": "개",
      "trackingMonths": [
        {
          "month": "3월",
          "morningOrders": 189,
          "recommendedMenuSales": 95,
          "takeoutOrders": 708,
          "ticket": 9404
        },
        {
          "month": "4월",
          "morningOrders": 214,
          "recommendedMenuSales": 118,
          "takeoutOrders": 756,
          "ticket": 9680
        },
        {
          "month": "5월",
          "morningOrders": 207,
          "recommendedMenuSales": 110,
          "takeoutOrders": 749,
          "ticket": 9550
        },
        {
          "month": "6월",
          "morningOrders": 198,
          "recommendedMenuSales": 104,
          "takeoutOrders": 742,
          "ticket": 9480
        }
      ],
      "relatedTrackingPlans": [
        {
          "month": "3월",
          "planTitle": "아침 추천 메뉴 구성",
          "sourceAnalysis": "주문 흐름 감소",
          "metricName": "07~10시 주문건수",
          "before": "189건",
          "after": "214건",
          "current": "198건",
          "unit": "건",
          "chartData": [
            {
              "month": "3월",
              "value": 189
            },
            {
              "month": "4월",
              "value": 214
            },
            {
              "month": "5월",
              "value": 207
            },
            {
              "month": "6월",
              "value": 198
            }
          ],
          "status": "일부 유지",
          "interpretation": "관련 지표는 일부 유지 흐름이 있으나 단독 효과로 단정하지 않습니다."
        },
        {
          "month": "4월",
          "planTitle": "배달앱 메뉴 설명 정리",
          "sourceAnalysis": "배달 주문 흐름 확인",
          "metricName": "배달앱 주문건수",
          "before": "425건",
          "after": "448건",
          "current": "441건",
          "unit": "건",
          "chartData": [
            {
              "month": "3월",
              "value": 425
            },
            {
              "month": "4월",
              "value": 448
            },
            {
              "month": "5월",
              "value": 446
            },
            {
              "month": "6월",
              "value": 441
            }
          ],
          "status": "일부 유지",
          "interpretation": "주문 흐름은 유지 가능성이 보이나 메뉴 설명 정리의 직접 효과로 보지 않습니다."
        },
        {
          "month": "5월",
          "planTitle": "폐기 기록 기준 정리",
          "sourceAnalysis": "폐기수량 확인",
          "metricName": "사유 미확인 폐기건수",
          "before": "18건",
          "after": "9건",
          "current": "7건",
          "unit": "건",
          "chartData": [
            {
              "month": "3월",
              "value": 18
            },
            {
              "month": "4월",
              "value": 13
            },
            {
              "month": "5월",
              "value": 9
            },
            {
              "month": "6월",
              "value": 7
            }
          ],
          "status": "유지 흐름",
          "interpretation": "기록 기준이 유지되는 흐름이 확인되지만 실제 폐기 감소의 원인은 추가 확인이 필요합니다."
        }
      ],
      "timeline": [
        {
          "month": "3월",
          "title": "아침 추천 메뉴 구성",
          "note": "4주 실행 완료"
        },
        {
          "month": "4월",
          "title": "배달앱 메뉴 설명 정리",
          "note": "관련 화면 유지"
        },
        {
          "month": "5월",
          "title": "폐기 기록 기준 정리",
          "note": "손실 항목 점검"
        }
      ],
      "nextActions": [
        "아침 시간대 주문 건수와 추천 메뉴 판매수량을 다음 달에도 같은 기준으로 확인합니다.",
        "포장주문과 배달앱을 분리해 기록하고 단독 효과 판단은 보류합니다."
      ],
      "trackingInterpretation": "관련 지표가 실행 이후에도 일부 유지되는 흐름이 확인됩니다. 다만 여러 실행 계획이 함께 진행되었기 때문에 특정 계획의 단독 효과로 단정하지 않습니다."
    }
  },
  "BIZ-002": {
    "workflow": {
      "stage": "diagnosed",
      "label": "진단 완료 · 계획 생성 전",
      "diagnosisReady": true,
      "diagnosisRequested": true,
      "tasksGenerated": false,
      "savedPlan": false,
      "selectedTaskIds": [],
      "completedTaskIds": []
    },
    "planConfig": {
      "planId": "PLAN-BAKERY-001",
      "planTitle": "식빵 옆 추천 메뉴 구성 실행 계획",
      "planType": "STAGE2_PLAN",
      "industry": "베이커리",
      "format": "4주 실행 체크리스트형",
      "periodStart": "2026-07-01",
      "periodEnd": "2026-07-28",
      "startDate": "2026-07-01",
      "endDate": "2026-07-28",
      "closedDays": [
        "화"
      ],
      "direction": "특정 항목 쏠림 고민 대응",
      "mainGoal": "식빵을 더 밀기보다 소금빵·크루아상이 함께 보이는 구성을 확인합니다."
    },
    "planOverview": {
      "title": "식빵 쏠림 완화 실행 계획",
      "goal": "식빵을 더 밀지 않고 소금빵·크루아상이 함께 보이도록 구성해 메뉴 판매 분포를 확인합니다."
    },
    "recommendedTasks": [
      {
        "id": "TASK-BAKERY-W1",
        "planTaskId": "TASK-BAKERY-W1",
        "week": 1,
        "period": "1주차",
        "category": "추천 구성",
        "title": "포장주문 채널에서 식빵 옆 소금빵 함께 보이기",
        "description": "식빵 메뉴를 확인할 때 소금빵이 함께 보이도록 포장주문 메뉴 구성을 변경합니다.",
        "priority": "높음",
        "expected": "변경된 포장주문 메뉴 화면",
        "completion": "지정 채널 구성 완료 및 유지",
        "completionCriteria": "지정 채널 구성 완료 및 유지",
        "metric": "식빵·소금빵 판매수량 분포",
        "compareItems": [
          "식빵",
          "소금빵 판매수량 분포"
        ],
        "weekGoal": "포장주문 채널에서 식빵 옆 소금빵 함께 보이기을 이번 주 기준으로 실행하고 기록합니다.",
        "weeklyGoal": "포장주문 채널에서 식빵 옆 소금빵 함께 보이기을 이번 주 기준으로 실행하고 기록합니다.",
        "coreAction": "식빵 메뉴를 확인할 때 소금빵이 함께 보이도록 포장주문 메뉴 구성을 변경합니다.",
        "todayAction": "포장주문 채널에서 식빵 옆 소금빵 함께 보이기 상태와 관련 지표가 기록되고 있는지 확인합니다.",
        "dailyRoutines": [
          {
            "id": "ROUTINE-01",
            "content": "실행 상태가 유지되는지 확인합니다."
          },
          {
            "id": "ROUTINE-02",
            "content": "관련 지표를 같은 기준으로 기록합니다."
          },
          {
            "id": "ROUTINE-03",
            "content": "변경 여부와 확인 내용을 간단히 남깁니다."
          }
        ],
        "routines": [
          "실행 상태가 유지되는지 확인합니다.",
          "관련 지표를 같은 기준으로 기록합니다.",
          "변경 여부와 확인 내용을 간단히 남깁니다."
        ],
        "checklist": [
          {
            "id": "TASK-BAKERY-W1-01",
            "dayOfWeek": "화",
            "label": "화요일",
            "content": "포장주문 식빵 메뉴 화면을 확인합니다.",
            "isCompleted": true
          },
          {
            "id": "TASK-BAKERY-W1-02",
            "dayOfWeek": "수",
            "label": "수요일",
            "content": "식빵 옆에 함께 보일 소금빵·크루아상을 정합니다.",
            "isCompleted": true
          },
          {
            "id": "TASK-BAKERY-W1-03",
            "dayOfWeek": "금",
            "label": "금요일",
            "content": "포장주문 화면에 함께 보기 구성을 반영합니다.",
            "isCompleted": false
          },
          {
            "id": "TASK-BAKERY-W1-04",
            "dayOfWeek": "일",
            "label": "일요일",
            "content": "판매수량 분포와 적용 상태를 기록합니다.",
            "isCompleted": false
          }
        ],
        "checklistProgress": {
          "total": 4,
          "completed": 2,
          "remaining": 2
        },
        "status": "진행 중",
        "checkpoint": "변경된 포장주문 메뉴 화면",
        "source": "AI 진단"
      },
      {
        "id": "TASK-BAKERY-W2",
        "planTaskId": "TASK-BAKERY-W2",
        "week": 2,
        "period": "2주차",
        "category": "채널 확대",
        "title": "매장 POS와 온라인주문으로 구성 확대",
        "description": "매장 안내 및 온라인주문 채널에도 소금빵과 크루아상이 함께 보이도록 구성합니다.",
        "priority": "높음",
        "expected": "변경된 매장 및 채널별 메뉴판",
        "completion": "적용 채널 확대 완료 및 유지",
        "completionCriteria": "적용 채널 확대 완료 및 유지",
        "metric": "채널별 메뉴 판매수량",
        "compareItems": [
          "채널별 메뉴 판매수량"
        ],
        "weekGoal": "매장 POS와 온라인주문으로 구성 확대을 이번 주 기준으로 실행하고 기록합니다.",
        "weeklyGoal": "매장 POS와 온라인주문으로 구성 확대을 이번 주 기준으로 실행하고 기록합니다.",
        "coreAction": "매장 안내 및 온라인주문 채널에도 소금빵과 크루아상이 함께 보이도록 구성합니다.",
        "todayAction": "매장 POS와 온라인주문으로 구성 확대 상태와 관련 지표가 기록되고 있는지 확인합니다.",
        "dailyRoutines": [
          {
            "id": "ROUTINE-01",
            "content": "실행 상태가 유지되는지 확인합니다."
          },
          {
            "id": "ROUTINE-02",
            "content": "관련 지표를 같은 기준으로 기록합니다."
          },
          {
            "id": "ROUTINE-03",
            "content": "변경 여부와 확인 내용을 간단히 남깁니다."
          }
        ],
        "routines": [
          "실행 상태가 유지되는지 확인합니다.",
          "관련 지표를 같은 기준으로 기록합니다.",
          "변경 여부와 확인 내용을 간단히 남깁니다."
        ],
        "checklist": [
          {
            "id": "TASK-BAKERY-W2-01",
            "dayOfWeek": "화",
            "label": "화요일",
            "content": "매장 POS 메뉴 노출 위치를 확인합니다.",
            "isCompleted": true
          },
          {
            "id": "TASK-BAKERY-W2-02",
            "dayOfWeek": "수",
            "label": "수요일",
            "content": "온라인주문 메뉴 설명 기준을 정리합니다.",
            "isCompleted": false
          },
          {
            "id": "TASK-BAKERY-W2-03",
            "dayOfWeek": "금",
            "label": "금요일",
            "content": "소금빵·크루아상 노출 구성을 반영합니다.",
            "isCompleted": false
          },
          {
            "id": "TASK-BAKERY-W2-04",
            "dayOfWeek": "일",
            "label": "일요일",
            "content": "채널별 판매수량을 같은 기준으로 기록합니다.",
            "isCompleted": false
          }
        ],
        "checklistProgress": {
          "total": 4,
          "completed": 1,
          "remaining": 3
        },
        "status": "진행 중",
        "checkpoint": "변경된 매장 및 채널별 메뉴판",
        "source": "AI 진단"
      },
      {
        "id": "TASK-BAKERY-W3",
        "planTaskId": "TASK-BAKERY-W3",
        "week": 3,
        "period": "3주차",
        "category": "유지",
        "title": "변경된 구성 상태 유지",
        "description": "새로운 분석이나 변경 없이 1~2주차에 바꾼 구성을 그대로 유지합니다.",
        "priority": "높음",
        "expected": "유지 중인 메뉴 구성 상태",
        "completion": "3주차 종료 시까지 구성 변동이 없으면 완료입니다.",
        "completionCriteria": "3주차 종료 시까지 구성 변동이 없으면 완료입니다.",
        "metric": "구성 변경 여부",
        "compareItems": [
          "구성 변경 여부"
        ],
        "weekGoal": "변경된 구성 상태 유지을 이번 주 기준으로 실행하고 기록합니다.",
        "weeklyGoal": "변경된 구성 상태 유지을 이번 주 기준으로 실행하고 기록합니다.",
        "coreAction": "새로운 분석이나 변경 없이 1~2주차에 바꾼 구성을 그대로 유지합니다.",
        "todayAction": "변경된 구성 상태 유지 상태와 관련 지표가 기록되고 있는지 확인합니다.",
        "dailyRoutines": [
          {
            "id": "ROUTINE-01",
            "content": "실행 상태가 유지되는지 확인합니다."
          },
          {
            "id": "ROUTINE-02",
            "content": "관련 지표를 같은 기준으로 기록합니다."
          },
          {
            "id": "ROUTINE-03",
            "content": "변경 여부와 확인 내용을 간단히 남깁니다."
          }
        ],
        "routines": [
          "실행 상태가 유지되는지 확인합니다.",
          "관련 지표를 같은 기준으로 기록합니다.",
          "변경 여부와 확인 내용을 간단히 남깁니다."
        ],
        "checklist": [
          {
            "id": "TASK-BAKERY-W3-01",
            "dayOfWeek": "화",
            "label": "화요일",
            "content": "포장주문 구성 유지 상태를 확인합니다.",
            "isCompleted": false
          },
          {
            "id": "TASK-BAKERY-W3-02",
            "dayOfWeek": "수",
            "label": "수요일",
            "content": "온라인주문 구성 유지 상태를 확인합니다.",
            "isCompleted": false
          },
          {
            "id": "TASK-BAKERY-W3-03",
            "dayOfWeek": "금",
            "label": "금요일",
            "content": "식빵·소금빵·크루아상 판매수량을 기록합니다.",
            "isCompleted": false
          },
          {
            "id": "TASK-BAKERY-W3-04",
            "dayOfWeek": "일",
            "label": "일요일",
            "content": "구성 변경 여부와 확인 내용을 남깁니다.",
            "isCompleted": false
          }
        ],
        "checklistProgress": {
          "total": 4,
          "completed": 0,
          "remaining": 4
        },
        "status": "진행 전",
        "checkpoint": "유지 중인 메뉴 구성 상태",
        "source": "AI 진단"
      },
      {
        "id": "TASK-BAKERY-W4",
        "planTaskId": "TASK-BAKERY-W4",
        "week": 4,
        "period": "4주차",
        "category": "확정",
        "title": "실행 이력 및 체크 항목 확정",
        "description": "4주 동안 실제 반영한 항목을 체크하고 실행 기록을 마무리합니다.",
        "priority": "높음",
        "expected": "최종 확정된 실행 이력 데이터",
        "completion": "시스템 비교용 실행 체크가 완료되면 완료입니다.",
        "completionCriteria": "시스템 비교용 실행 체크가 완료되면 완료입니다.",
        "metric": "식빵·소금빵·크루아상 판매수량 비교",
        "compareItems": [
          "식빵",
          "소금빵",
          "크루아상 판매수량 비교"
        ],
        "weekGoal": "실행 이력 및 체크 항목 확정을 이번 주 기준으로 실행하고 기록합니다.",
        "weeklyGoal": "실행 이력 및 체크 항목 확정을 이번 주 기준으로 실행하고 기록합니다.",
        "coreAction": "4주 동안 실제 반영한 항목을 체크하고 실행 기록을 마무리합니다.",
        "todayAction": "실행 이력 및 체크 항목 확정 상태와 관련 지표가 기록되고 있는지 확인합니다.",
        "dailyRoutines": [
          {
            "id": "ROUTINE-01",
            "content": "실행 상태가 유지되는지 확인합니다."
          },
          {
            "id": "ROUTINE-02",
            "content": "관련 지표를 같은 기준으로 기록합니다."
          },
          {
            "id": "ROUTINE-03",
            "content": "변경 여부와 확인 내용을 간단히 남깁니다."
          }
        ],
        "routines": [
          "실행 상태가 유지되는지 확인합니다.",
          "관련 지표를 같은 기준으로 기록합니다.",
          "변경 여부와 확인 내용을 간단히 남깁니다."
        ],
        "checklist": [
          {
            "id": "TASK-BAKERY-W4-01",
            "dayOfWeek": "화",
            "label": "화요일",
            "content": "4주 동안 반영한 메뉴 구성을 정리합니다.",
            "isCompleted": false
          },
          {
            "id": "TASK-BAKERY-W4-02",
            "dayOfWeek": "수",
            "label": "수요일",
            "content": "각 채널의 적용 상태를 다시 확인합니다.",
            "isCompleted": false
          },
          {
            "id": "TASK-BAKERY-W4-03",
            "dayOfWeek": "금",
            "label": "금요일",
            "content": "비교에 사용할 판매수량 지표를 모읍니다.",
            "isCompleted": false
          },
          {
            "id": "TASK-BAKERY-W4-04",
            "dayOfWeek": "일",
            "label": "일요일",
            "content": "완료 여부와 판단 보류 항목을 기록합니다.",
            "isCompleted": false
          }
        ],
        "checklistProgress": {
          "total": 4,
          "completed": 0,
          "remaining": 4
        },
        "status": "진행 전",
        "checkpoint": "최종 확정된 실행 이력 데이터",
        "source": "AI 진단"
      }
    ],
    "planHistory": [],
    "planResult": {
      "title": "베이커리 성과 추적",
      "trackingSummary": {
        "planMonth": "3월",
        "trackingStartMonth": "4월",
        "trackingEndMonth": "6월",
        "status": "일부 유지",
        "title": "식빵 옆 추천 메뉴 구성",
        "description": "3월 실행 계획의 관련 지표를 6월까지 확인 중입니다."
      },
      "trackingStatus": "일부 유지",
      "trackingOverview": {
        "appliedPlanCount": 3,
        "trackingMetricCount": 7,
        "maintainedFlowCount": 2,
        "needCheckCount": 1
      },
      "status": "일부 유지",
      "summary": "식빵을 더 미는 방향이 아니라 소금빵·크루아상이 함께 보이도록 구성한 뒤 메뉴별 판매수량 분포를 확인합니다.",
      "period": "2026.03.01 ~ 2026.03.28",
      "baselinePeriod": "2026.01.01 ~ 2026.02.29",
      "metrics": [
        {
          "label": "식빵 판매 비중",
          "before": "48%",
          "after": "43%",
          "change": "-5%p",
          "tone": "neutral",
          "note": "식빵 쏠림이 일부 낮아졌지만 원인을 단정하지 않습니다."
        },
        {
          "label": "소금빵 판매수량",
          "before": "527개",
          "after": "566개",
          "change": "+39개",
          "tone": "good",
          "note": "함께 보기 구성 후 비교 메뉴 판매수량이 일부 늘었습니다."
        },
        {
          "label": "크루아상 판매수량",
          "before": "471개",
          "after": "493개",
          "change": "+22개",
          "tone": "good",
          "note": "보조 메뉴 흐름을 계속 확인합니다."
        },
        {
          "label": "포장주문 주문 건수",
          "before": "647건",
          "after": "668건",
          "change": "+21건",
          "tone": "neutral",
          "note": "채널 주문 건수 변화는 구성 영향으로 단정하지 않습니다."
        }
      ],
      "checks": [
        {
          "title": "함께 보기 구성",
          "before": "식빵 단독 확인 흐름이 강했습니다.",
          "after": "소금빵·크루아상이 함께 보이도록 메뉴 구성을 바꿨습니다.",
          "result": "적용 완료"
        },
        {
          "title": "채널 확대",
          "before": "포장주문 중심으로만 확인했습니다.",
          "after": "매장 POS와 온라인주문에도 같은 기준을 적용했습니다.",
          "result": "확인 기준 개선"
        }
      ],
      "primaryTrackingLabel": "아침 시간대 메뉴 판매수량",
      "primaryTrackingUnit": "개",
      "secondaryTrackingLabel": "소금빵·크루아상 판매수량",
      "secondaryTrackingUnit": "개",
      "trackingMonths": [
        {
          "month": "3월",
          "morningOrders": 132,
          "recommendedMenuSales": 88,
          "takeoutOrders": 647,
          "ticket": 8930
        },
        {
          "month": "4월",
          "morningOrders": 148,
          "recommendedMenuSales": 103,
          "takeoutOrders": 671,
          "ticket": 9020
        },
        {
          "month": "5월",
          "morningOrders": 143,
          "recommendedMenuSales": 98,
          "takeoutOrders": 662,
          "ticket": 8970
        },
        {
          "month": "6월",
          "morningOrders": 140,
          "recommendedMenuSales": 96,
          "takeoutOrders": 668,
          "ticket": 8990
        }
      ],
      "relatedTrackingPlans": [
        {
          "month": "3월",
          "planTitle": "식빵 옆 추천 메뉴 구성",
          "sourceAnalysis": "1차 AI 진단: 식빵 판매 쏠림 확인",
          "appliedAction": "포장주문 식빵 메뉴 옆에 소금빵·크루아상 함께 보기 구성",
          "metricName": "소금빵·크루아상 판매수량",
          "before": "998개",
          "after": "1,069개",
          "current": "1,059개",
          "unit": "개",
          "chartData": [
            {
              "month": "3월",
              "value": 998
            },
            {
              "month": "4월",
              "value": 1069
            },
            {
              "month": "5월",
              "value": 1051
            },
            {
              "month": "6월",
              "value": 1059
            }
          ],
          "status": "일부 유지",
          "interpretation": "판매 분포 변화가 보이나 단독 효과로 단정하지 않습니다."
        },
        {
          "month": "4월",
          "planTitle": "온라인주문 메뉴 설명 정리",
          "sourceAnalysis": "채널별 메뉴 안내 상태 확인",
          "appliedAction": "온라인주문 메뉴 설명 기준 정리",
          "metricName": "온라인주문 주문건수",
          "before": "359건",
          "after": "372건",
          "current": "369건",
          "unit": "건",
          "chartData": [
            {
              "month": "3월",
              "value": 359
            },
            {
              "month": "4월",
              "value": 372
            },
            {
              "month": "5월",
              "value": 366
            },
            {
              "month": "6월",
              "value": 369
            }
          ],
          "status": "확인 필요",
          "interpretation": "안내 상태가 개선되었고 주문 변화는 추가 확인이 필요합니다."
        },
        {
          "month": "5월",
          "planTitle": "매장 POS 추천 배열 점검",
          "sourceAnalysis": "매장 POS 판매 흐름 확인",
          "appliedAction": "POS 메뉴 화면에서 식빵 주변 보조 메뉴 배열 확인",
          "metricName": "매장 POS 주문건수",
          "before": "1,390건",
          "after": "1,412건",
          "current": "1,405건",
          "unit": "건",
          "chartData": [
            {
              "month": "3월",
              "value": 1390
            },
            {
              "month": "4월",
              "value": 1412
            },
            {
              "month": "5월",
              "value": 1408
            },
            {
              "month": "6월",
              "value": 1405
            }
          ],
          "status": "일부 유지",
          "interpretation": "관련 지표가 유지되지만 계절·요일 영향은 분리되지 않았습니다."
        }
      ],
      "timeline": [
        {
          "month": "3월",
          "title": "식빵 옆 추천 메뉴 구성",
          "note": "4주 실행 완료"
        },
        {
          "month": "4월",
          "title": "온라인주문 메뉴 설명 정리",
          "note": "채널 안내 기준 개선"
        },
        {
          "month": "5월",
          "title": "매장 POS 추천 배열 점검",
          "note": "메뉴 판매 분포 확인"
        }
      ],
      "nextActions": [
        "식빵·소금빵·크루아상 판매수량 분포를 월 단위로 유지 확인합니다.",
        "특정 메뉴 인기 판단이나 생산량 조정은 추가 데이터가 쌓인 뒤 검토합니다."
      ],
      "trackingInterpretation": "관련 지표가 실행 이후에도 일부 유지되는 흐름이 확인됩니다. 다만 여러 실행 계획이 함께 진행되었기 때문에 특정 계획의 단독 효과로 단정하지 않습니다."
    }
  },
  "BIZ-003": {
    "workflow": {
      "stage": "planning",
      "label": "계획 중",
      "diagnosisReady": true,
      "diagnosisRequested": true,
      "tasksGenerated": true,
      "savedPlan": true,
      "selectedTaskIds": [
        "TASK-FLOWER-W1",
        "TASK-FLOWER-W2",
        "TASK-FLOWER-W3",
        "TASK-FLOWER-W4"
      ],
      "completedTaskIds": [
        "TASK-FLOWER-W1",
        "TASK-FLOWER-W2"
      ]
    },
    "planConfig": {
      "planId": "PLAN-FLOWER-001",
      "planTitle": "화분A·센터피스 손실 기록 실행 계획",
      "planType": "STAGE2_PLAN",
      "industry": "꽃집",
      "format": "4주 실행 체크리스트형",
      "periodStart": "2026-07-01",
      "periodEnd": "2026-07-28",
      "startDate": "2026-07-01",
      "endDate": "2026-07-28",
      "closedDays": [
        "월"
      ],
      "direction": "폐기/손실 기록 기준 통일",
      "mainGoal": "손실 사유와 처리 상태를 같은 기준으로 기록해 비교 가능한 데이터를 만듭니다."
    },
    "planOverview": {
      "title": "화분A·센터피스 손실 기록 실행 계획",
      "goal": "폐기·손실 사유와 처리 상태를 같은 기준으로 입력해 비교 가능한 데이터를 만듭니다."
    },
    "recommendedTasks": [
      {
        "id": "TASK-FLOWER-W1",
        "planTaskId": "TASK-FLOWER-W1",
        "week": 1,
        "period": "1주차",
        "category": "기록 방식",
        "title": "화분A 손실 기록 방식 일원화",
        "description": "화분A 폐기 발생 시 사유 구분과 처리 상태를 같은 기준으로 입력합니다.",
        "priority": "높음",
        "expected": "통일된 화분A 손실 기록 양식",
        "completion": "화분A의 미확인 사유 항목 입력이 완료되면 완료입니다.",
        "completionCriteria": "화분A의 미확인 사유 항목 입력이 완료되면 완료입니다.",
        "metric": "화분A 사유 기록 완료율",
        "compareItems": [
          "화분A 사유 기록 완료율"
        ],
        "weekGoal": "화분A 손실 기록 방식 일원화을 이번 주 기준으로 실행하고 기록합니다.",
        "weeklyGoal": "화분A 손실 기록 방식 일원화을 이번 주 기준으로 실행하고 기록합니다.",
        "coreAction": "화분A 폐기 발생 시 사유 구분과 처리 상태를 같은 기준으로 입력합니다.",
        "todayAction": "화분A 손실 기록 방식 일원화 상태와 관련 지표가 기록되고 있는지 확인합니다.",
        "dailyRoutines": [
          {
            "id": "ROUTINE-01",
            "content": "실행 상태가 유지되는지 확인합니다."
          },
          {
            "id": "ROUTINE-02",
            "content": "관련 지표를 같은 기준으로 기록합니다."
          },
          {
            "id": "ROUTINE-03",
            "content": "변경 여부와 확인 내용을 간단히 남깁니다."
          }
        ],
        "routines": [
          "실행 상태가 유지되는지 확인합니다.",
          "관련 지표를 같은 기준으로 기록합니다.",
          "변경 여부와 확인 내용을 간단히 남깁니다."
        ],
        "checklist": [
          {
            "id": "TASK-FLOWER-W1-01",
            "dayOfWeek": "화",
            "label": "화요일",
            "content": "화분A 손실 기록 항목을 확인합니다.",
            "isCompleted": true
          },
          {
            "id": "TASK-FLOWER-W1-02",
            "dayOfWeek": "수",
            "label": "수요일",
            "content": "사유 구분과 처리 상태 기준을 정합니다.",
            "isCompleted": true
          },
          {
            "id": "TASK-FLOWER-W1-03",
            "dayOfWeek": "금",
            "label": "금요일",
            "content": "동일 양식으로 손실 기록을 입력합니다.",
            "isCompleted": true
          },
          {
            "id": "TASK-FLOWER-W1-04",
            "dayOfWeek": "일",
            "label": "일요일",
            "content": "입력 누락 여부와 확인 내용을 기록합니다.",
            "isCompleted": true
          }
        ],
        "checklistProgress": {
          "total": 4,
          "completed": 4,
          "remaining": 0
        },
        "status": "완료",
        "checkpoint": "통일된 화분A 손실 기록 양식",
        "source": "AI 진단"
      },
      {
        "id": "TASK-FLOWER-W2",
        "planTaskId": "TASK-FLOWER-W2",
        "week": 2,
        "period": "2주차",
        "category": "기록 확장",
        "title": "센터피스까지 동일 양식 적용",
        "description": "센터피스 폐기 및 손실 데이터도 화분A와 동일 양식으로 기록합니다.",
        "priority": "높음",
        "expected": "화분A 및 센터피스 통합 기록부",
        "completion": "두 상품의 처리 상태 체크 기준이 일치하면 완료입니다.",
        "completionCriteria": "두 상품의 처리 상태 체크 기준이 일치하면 완료입니다.",
        "metric": "처리 상태 일치율",
        "compareItems": [
          "처리 상태 일치율"
        ],
        "weekGoal": "센터피스까지 동일 양식 적용을 이번 주 기준으로 실행하고 기록합니다.",
        "weeklyGoal": "센터피스까지 동일 양식 적용을 이번 주 기준으로 실행하고 기록합니다.",
        "coreAction": "센터피스 폐기 및 손실 데이터도 화분A와 동일 양식으로 기록합니다.",
        "todayAction": "센터피스까지 동일 양식 적용 상태와 관련 지표가 기록되고 있는지 확인합니다.",
        "dailyRoutines": [
          {
            "id": "ROUTINE-01",
            "content": "실행 상태가 유지되는지 확인합니다."
          },
          {
            "id": "ROUTINE-02",
            "content": "관련 지표를 같은 기준으로 기록합니다."
          },
          {
            "id": "ROUTINE-03",
            "content": "변경 여부와 확인 내용을 간단히 남깁니다."
          }
        ],
        "routines": [
          "실행 상태가 유지되는지 확인합니다.",
          "관련 지표를 같은 기준으로 기록합니다.",
          "변경 여부와 확인 내용을 간단히 남깁니다."
        ],
        "checklist": [
          {
            "id": "TASK-FLOWER-W2-01",
            "dayOfWeek": "화",
            "label": "화요일",
            "content": "센터피스 손실 기록 항목을 확인합니다.",
            "isCompleted": true
          },
          {
            "id": "TASK-FLOWER-W2-02",
            "dayOfWeek": "수",
            "label": "수요일",
            "content": "화분A와 같은 사유 기준으로 맞춥니다.",
            "isCompleted": true
          },
          {
            "id": "TASK-FLOWER-W2-03",
            "dayOfWeek": "금",
            "label": "금요일",
            "content": "센터피스 손실 데이터를 동일 양식으로 입력합니다.",
            "isCompleted": true
          },
          {
            "id": "TASK-FLOWER-W2-04",
            "dayOfWeek": "일",
            "label": "일요일",
            "content": "처리 상태 일치 여부를 기록합니다.",
            "isCompleted": false
          }
        ],
        "checklistProgress": {
          "total": 4,
          "completed": 3,
          "remaining": 1
        },
        "status": "진행 중",
        "checkpoint": "화분A 및 센터피스 통합 기록부",
        "source": "AI 진단"
      },
      {
        "id": "TASK-FLOWER-W3",
        "planTaskId": "TASK-FLOWER-W3",
        "week": 3,
        "period": "3주차",
        "category": "유지",
        "title": "동일 기준 기록 유지",
        "description": "새로운 분석 없이 1~2주차에 맞춘 기록 기준을 유지하며 입력합니다.",
        "priority": "높음",
        "expected": "3주차 손실 누적 데이터",
        "completion": "누적 데이터의 사유 미확인 발생을 차단하면 완료입니다.",
        "completionCriteria": "누적 데이터의 사유 미확인 발생을 차단하면 완료입니다.",
        "metric": "미확인 사유 건수",
        "compareItems": [
          "미확인 사유 건수"
        ],
        "weekGoal": "동일 기준 기록 유지을 이번 주 기준으로 실행하고 기록합니다.",
        "weeklyGoal": "동일 기준 기록 유지을 이번 주 기준으로 실행하고 기록합니다.",
        "coreAction": "새로운 분석 없이 1~2주차에 맞춘 기록 기준을 유지하며 입력합니다.",
        "todayAction": "동일 기준 기록 유지 상태와 관련 지표가 기록되고 있는지 확인합니다.",
        "dailyRoutines": [
          {
            "id": "ROUTINE-01",
            "content": "실행 상태가 유지되는지 확인합니다."
          },
          {
            "id": "ROUTINE-02",
            "content": "관련 지표를 같은 기준으로 기록합니다."
          },
          {
            "id": "ROUTINE-03",
            "content": "변경 여부와 확인 내용을 간단히 남깁니다."
          }
        ],
        "routines": [
          "실행 상태가 유지되는지 확인합니다.",
          "관련 지표를 같은 기준으로 기록합니다.",
          "변경 여부와 확인 내용을 간단히 남깁니다."
        ],
        "checklist": [
          {
            "id": "TASK-FLOWER-W3-01",
            "dayOfWeek": "화",
            "label": "화요일",
            "content": "화분A 기록 기준이 유지되는지 확인합니다.",
            "isCompleted": true
          },
          {
            "id": "TASK-FLOWER-W3-02",
            "dayOfWeek": "수",
            "label": "수요일",
            "content": "센터피스 기록 기준이 유지되는지 확인합니다.",
            "isCompleted": false
          },
          {
            "id": "TASK-FLOWER-W3-03",
            "dayOfWeek": "금",
            "label": "금요일",
            "content": "미확인 사유 건수를 기록합니다.",
            "isCompleted": false
          },
          {
            "id": "TASK-FLOWER-W3-04",
            "dayOfWeek": "일",
            "label": "일요일",
            "content": "누락 항목과 확인 필요 내용을 남깁니다.",
            "isCompleted": false
          }
        ],
        "checklistProgress": {
          "total": 4,
          "completed": 1,
          "remaining": 3
        },
        "status": "진행 중",
        "checkpoint": "3주차 손실 누적 데이터",
        "source": "AI 진단"
      },
      {
        "id": "TASK-FLOWER-W4",
        "planTaskId": "TASK-FLOWER-W4",
        "week": 4,
        "period": "4주차",
        "category": "확정",
        "title": "실행 이력 최종 확정",
        "description": "4주 동안 실제 반영하고 누적한 장부 기록 데이터를 최종 체크합니다.",
        "priority": "높음",
        "expected": "시스템 비교용 실행 이력 데이터",
        "completion": "변경 항목 체크 및 이력 확정이 완료되면 완료입니다.",
        "completionCriteria": "변경 항목 체크 및 이력 확정이 완료되면 완료입니다.",
        "metric": "판매수량 · 입고수량 · 폐기수량 · 손실수량",
        "compareItems": [
          "판매수량",
          "입고수량",
          "폐기수량",
          "손실수량"
        ],
        "weekGoal": "실행 이력 최종 확정을 이번 주 기준으로 실행하고 기록합니다.",
        "weeklyGoal": "실행 이력 최종 확정을 이번 주 기준으로 실행하고 기록합니다.",
        "coreAction": "4주 동안 실제 반영하고 누적한 장부 기록 데이터를 최종 체크합니다.",
        "todayAction": "실행 이력 최종 확정 상태와 관련 지표가 기록되고 있는지 확인합니다.",
        "dailyRoutines": [
          {
            "id": "ROUTINE-01",
            "content": "실행 상태가 유지되는지 확인합니다."
          },
          {
            "id": "ROUTINE-02",
            "content": "관련 지표를 같은 기준으로 기록합니다."
          },
          {
            "id": "ROUTINE-03",
            "content": "변경 여부와 확인 내용을 간단히 남깁니다."
          }
        ],
        "routines": [
          "실행 상태가 유지되는지 확인합니다.",
          "관련 지표를 같은 기준으로 기록합니다.",
          "변경 여부와 확인 내용을 간단히 남깁니다."
        ],
        "checklist": [
          {
            "id": "TASK-FLOWER-W4-01",
            "dayOfWeek": "화",
            "label": "화요일",
            "content": "4주 기록 기준 적용 항목을 정리합니다.",
            "isCompleted": false
          },
          {
            "id": "TASK-FLOWER-W4-02",
            "dayOfWeek": "수",
            "label": "수요일",
            "content": "누적 손실 기록의 누락 여부를 확인합니다.",
            "isCompleted": false
          },
          {
            "id": "TASK-FLOWER-W4-03",
            "dayOfWeek": "금",
            "label": "금요일",
            "content": "비교에 사용할 수량 지표를 모읍니다.",
            "isCompleted": false
          },
          {
            "id": "TASK-FLOWER-W4-04",
            "dayOfWeek": "일",
            "label": "일요일",
            "content": "완료 여부와 판단 보류 항목을 기록합니다.",
            "isCompleted": false
          }
        ],
        "checklistProgress": {
          "total": 4,
          "completed": 0,
          "remaining": 4
        },
        "status": "진행 전",
        "checkpoint": "시스템 비교용 실행 이력 데이터",
        "source": "AI 진단"
      }
    ],
    "planHistory": [
      {
        "id": "PLAN-FLOWER-001",
        "title": "화분A·센터피스 손실 기록 실행 계획",
        "createdAt": "2026.07.01",
        "period": "2026.07.01 ~ 2026.07.28",
        "direction": "폐기/손실 기록 기준 통일",
        "format": "4주 실행 체크리스트형",
        "status": "진행 중",
        "progress": 50
      }
    ],
    "planResult": {
      "title": "꽃집 성과 추적",
      "trackingSummary": {
        "planMonth": "3월",
        "trackingStartMonth": "4월",
        "trackingEndMonth": "6월",
        "status": "일부 유지",
        "title": "화분A·센터피스 손실 기록 기준",
        "description": "관련 지표를 6월까지 확인 중입니다."
      },
      "trackingStatus": "일부 유지",
      "trackingOverview": {
        "appliedPlanCount": 3,
        "trackingMetricCount": 7,
        "maintainedFlowCount": 2,
        "needCheckCount": 1
      },
      "status": "진행 중",
      "summary": "화분A와 센터피스의 손실 기록 기준을 맞추는 중입니다. 4주 실행이 완료되기 전까지는 결과를 단정하지 않습니다.",
      "period": "2026.07.01 ~ 2026.07.28",
      "baselinePeriod": "2026.01.01 ~ 2026.06.30",
      "metrics": [
        {
          "label": "사유 미확인 건수",
          "before": "56건",
          "after": "21건",
          "change": "-35건",
          "tone": "good",
          "note": "실행 중간 기준으로 미확인 항목이 줄고 있습니다."
        },
        {
          "label": "처리 상태 일치율",
          "before": "62%",
          "after": "81%",
          "change": "+19%p",
          "tone": "good",
          "note": "화분A와 센터피스의 처리 상태 기준이 점차 맞춰지고 있습니다."
        },
        {
          "label": "계획 완료율",
          "before": "계획 전",
          "after": "50%",
          "change": "진행 중",
          "tone": "neutral",
          "note": "4주 실행이 아직 끝나지 않아 효과 판단은 보류합니다."
        }
      ],
      "checks": [
        {
          "title": "화분A 사유 기록",
          "before": "폐기 사유가 미확인으로 남아 있었습니다.",
          "after": "사유 구분 입력을 시작했습니다.",
          "result": "확인 기준 개선"
        },
        {
          "title": "센터피스 처리 상태",
          "before": "확인 중과 기록 완료가 섞여 있었습니다.",
          "after": "동일 양식으로 기록 중입니다.",
          "result": "진행 중"
        }
      ],
      "primaryTrackingLabel": "사유 미확인 건수",
      "primaryTrackingUnit": "건",
      "secondaryTrackingLabel": "처리 상태 일치율",
      "secondaryTrackingUnit": "%",
      "trackingMonths": [
        {
          "month": "3월",
          "morningOrders": 56,
          "recommendedMenuSales": 62,
          "ticket": 29300
        },
        {
          "month": "4월",
          "morningOrders": 39,
          "recommendedMenuSales": 70,
          "ticket": 30100
        },
        {
          "month": "5월",
          "morningOrders": 28,
          "recommendedMenuSales": 78,
          "ticket": 29800
        },
        {
          "month": "6월",
          "morningOrders": 21,
          "recommendedMenuSales": 81,
          "ticket": 30200
        }
      ],
      "relatedTrackingPlans": [
        {
          "month": "3월",
          "planTitle": "화분A 손실 기록 방식 통일",
          "sourceAnalysis": "1차 AI 진단: 사유 미확인 손실 확인",
          "appliedAction": "화분A 폐기 사유와 처리 상태 기준 통일",
          "metricName": "사유 미확인 손실건수",
          "before": "56건",
          "after": "28건",
          "current": "21건",
          "unit": "건",
          "chartData": [
            {
              "month": "3월",
              "value": 56
            },
            {
              "month": "4월",
              "value": 39
            },
            {
              "month": "5월",
              "value": 28
            },
            {
              "month": "6월",
              "value": 21
            }
          ],
          "status": "유지 흐름",
          "interpretation": "기록 기준 개선은 보이나 손실 감소 원인으로 단정하지 않습니다."
        },
        {
          "month": "4월",
          "planTitle": "센터피스 동일 양식 적용",
          "sourceAnalysis": "손실 상품 비교 분석",
          "appliedAction": "센터피스에도 화분A와 동일한 기록 양식 적용",
          "metricName": "양식 적용률",
          "before": "54%",
          "after": "72%",
          "current": "79%",
          "unit": "%",
          "chartData": [
            {
              "month": "3월",
              "value": 54
            },
            {
              "month": "4월",
              "value": 68
            },
            {
              "month": "5월",
              "value": 72
            },
            {
              "month": "6월",
              "value": 79
            }
          ],
          "status": "확인 필요",
          "interpretation": "누락은 줄었지만 판매수량 변화와의 관계는 추가 확인이 필요합니다."
        },
        {
          "month": "5월",
          "planTitle": "손실 지표 월별 비교",
          "sourceAnalysis": "판매수량·입고수량·폐기수량 대조",
          "appliedAction": "판매/입고/폐기/손실 수량을 월별 표로 정리",
          "metricName": "비교 가능 상품수",
          "before": "2개",
          "after": "4개",
          "current": "5개",
          "unit": "개",
          "chartData": [
            {
              "month": "3월",
              "value": 2
            },
            {
              "month": "4월",
              "value": 3
            },
            {
              "month": "5월",
              "value": 4
            },
            {
              "month": "6월",
              "value": 5
            }
          ],
          "status": "일부 유지",
          "interpretation": "비교 가능성이 높아졌고 단정은 보류합니다."
        }
      ],
      "timeline": [
        {
          "month": "3월",
          "title": "화분A 손실 기록 방식 통일",
          "note": "사유 기준 정리"
        },
        {
          "month": "4월",
          "title": "센터피스 동일 양식 적용",
          "note": "처리 상태 기준 확장"
        },
        {
          "month": "5월",
          "title": "손실 지표 월별 비교",
          "note": "판매·입고·폐기수량 대조"
        }
      ],
      "nextActions": [
        "4주차까지 기록 기준을 유지합니다.",
        "실행 완료 후 판매수량 대비 폐기·손실수량을 다시 비교합니다."
      ],
      "trackingInterpretation": "관련 지표가 실행 이후에도 일부 유지되는 흐름이 확인됩니다. 다만 여러 실행 계획이 함께 진행되었기 때문에 특정 계획의 단독 효과로 단정하지 않습니다."
    }
  },
  "BIZ-004": {
    "workflow": {
      "stage": "completed",
      "label": "계획 완료",
      "diagnosisReady": true,
      "diagnosisRequested": true,
      "tasksGenerated": true,
      "savedPlan": true,
      "selectedTaskIds": [
        "TASK-SALON-W1",
        "TASK-SALON-W2",
        "TASK-SALON-W3",
        "TASK-SALON-W4"
      ],
      "completedTaskIds": [
        "TASK-SALON-W1",
        "TASK-SALON-W2",
        "TASK-SALON-W3",
        "TASK-SALON-W4"
      ]
    },
    "planConfig": {
      "planId": "PLAN-SALON-001",
      "planTitle": "예약채널 정산 흐름 실행 계획",
      "planType": "STAGE2_PLAN",
      "industry": "미용실",
      "format": "4주 실행 체크리스트형",
      "periodStart": "2026-07-01",
      "periodEnd": "2026-07-28",
      "startDate": "2026-07-01",
      "endDate": "2026-07-28",
      "closedDays": [
        "일"
      ],
      "direction": "광고비/정산 흐름 확인",
      "mainGoal": "광고비와 예약채널 정산 항목을 같은 기준으로 기록합니다."
    },
    "planOverview": {
      "title": "예약채널 정산 흐름 정리 실행 계획",
      "goal": "광고비와 네이버예약·카카오예약 정산 항목을 나란히 기록하고 차이를 확인합니다."
    },
    "recommendedTasks": [
      {
        "id": "TASK-SALON-W1",
        "planTaskId": "TASK-SALON-W1",
        "week": 1,
        "period": "1주차",
        "category": "네이버예약",
        "title": "네이버예약 정산 흐름 기록 시작",
        "description": "네이버예약의 예약 건수, 매출, 수수료, 쿠폰, 정산금액과 광고비 지출액을 같은 기준으로 기록합니다.",
        "priority": "높음",
        "expected": "네이버예약 정산 흐름 기록 양식",
        "completion": "네이버예약 관련 정산 항목이 나란히 입력되면 완료입니다.",
        "completionCriteria": "네이버예약 관련 정산 항목이 나란히 입력되면 완료입니다.",
        "metric": "예약 건수 · 매출 · 수수료 · 쿠폰 · 정산금액",
        "compareItems": [
          "예약 건수",
          "매출",
          "수수료",
          "쿠폰",
          "정산금액"
        ],
        "weekGoal": "네이버예약 정산 흐름 기록 시작을 이번 주 기준으로 실행하고 기록합니다.",
        "weeklyGoal": "네이버예약 정산 흐름 기록 시작을 이번 주 기준으로 실행하고 기록합니다.",
        "coreAction": "네이버예약의 예약 건수, 매출, 수수료, 쿠폰, 정산금액과 광고비 지출액을 같은 기준으로 기록합니다.",
        "todayAction": "네이버예약 정산 흐름 기록 시작 상태와 관련 지표가 기록되고 있는지 확인합니다.",
        "dailyRoutines": [
          {
            "id": "ROUTINE-01",
            "content": "실행 상태가 유지되는지 확인합니다."
          },
          {
            "id": "ROUTINE-02",
            "content": "관련 지표를 같은 기준으로 기록합니다."
          },
          {
            "id": "ROUTINE-03",
            "content": "변경 여부와 확인 내용을 간단히 남깁니다."
          }
        ],
        "routines": [
          "실행 상태가 유지되는지 확인합니다.",
          "관련 지표를 같은 기준으로 기록합니다.",
          "변경 여부와 확인 내용을 간단히 남깁니다."
        ],
        "checklist": [
          {
            "id": "TASK-SALON-W1-01",
            "dayOfWeek": "화",
            "label": "화요일",
            "content": "네이버예약 정산 항목을 확인합니다.",
            "isCompleted": true
          },
          {
            "id": "TASK-SALON-W1-02",
            "dayOfWeek": "수",
            "label": "수요일",
            "content": "예약 건수·매출·수수료 기준을 정리합니다.",
            "isCompleted": true
          },
          {
            "id": "TASK-SALON-W1-03",
            "dayOfWeek": "금",
            "label": "금요일",
            "content": "쿠폰과 정산금액을 같은 양식으로 입력합니다.",
            "isCompleted": true
          },
          {
            "id": "TASK-SALON-W1-04",
            "dayOfWeek": "일",
            "label": "일요일",
            "content": "광고비 지출액과 비교 기준을 기록합니다.",
            "isCompleted": true
          }
        ],
        "checklistProgress": {
          "total": 4,
          "completed": 4,
          "remaining": 0
        },
        "status": "완료",
        "checkpoint": "네이버예약 정산 흐름 기록 양식",
        "source": "AI 진단"
      },
      {
        "id": "TASK-SALON-W2",
        "planTaskId": "TASK-SALON-W2",
        "week": 2,
        "period": "2주차",
        "category": "카카오예약",
        "title": "카카오예약 정산 항목까지 기록 확대",
        "description": "카카오예약의 매출, 수수료, 쿠폰, 정산내역을 1주차와 동일한 기준으로 정렬합니다.",
        "priority": "높음",
        "expected": "외부 예약채널 통합 정산 흐름 양식",
        "completion": "카카오예약 관련 정산 항목까지 나란히 입력되면 완료입니다.",
        "completionCriteria": "카카오예약 관련 정산 항목까지 나란히 입력되면 완료입니다.",
        "metric": "네이버예약·카카오예약 정산 비교",
        "compareItems": [
          "네이버예약",
          "카카오예약 정산 비교"
        ],
        "weekGoal": "카카오예약 정산 항목까지 기록 확대을 이번 주 기준으로 실행하고 기록합니다.",
        "weeklyGoal": "카카오예약 정산 항목까지 기록 확대을 이번 주 기준으로 실행하고 기록합니다.",
        "coreAction": "카카오예약의 매출, 수수료, 쿠폰, 정산내역을 1주차와 동일한 기준으로 정렬합니다.",
        "todayAction": "카카오예약 정산 항목까지 기록 확대 상태와 관련 지표가 기록되고 있는지 확인합니다.",
        "dailyRoutines": [
          {
            "id": "ROUTINE-01",
            "content": "실행 상태가 유지되는지 확인합니다."
          },
          {
            "id": "ROUTINE-02",
            "content": "관련 지표를 같은 기준으로 기록합니다."
          },
          {
            "id": "ROUTINE-03",
            "content": "변경 여부와 확인 내용을 간단히 남깁니다."
          }
        ],
        "routines": [
          "실행 상태가 유지되는지 확인합니다.",
          "관련 지표를 같은 기준으로 기록합니다.",
          "변경 여부와 확인 내용을 간단히 남깁니다."
        ],
        "checklist": [
          {
            "id": "TASK-SALON-W2-01",
            "dayOfWeek": "화",
            "label": "화요일",
            "content": "카카오예약 정산 항목을 확인합니다.",
            "isCompleted": true
          },
          {
            "id": "TASK-SALON-W2-02",
            "dayOfWeek": "수",
            "label": "수요일",
            "content": "네이버예약과 같은 기준으로 항목을 맞춥니다.",
            "isCompleted": true
          },
          {
            "id": "TASK-SALON-W2-03",
            "dayOfWeek": "금",
            "label": "금요일",
            "content": "카카오예약 수수료·쿠폰·정산금액을 입력합니다.",
            "isCompleted": true
          },
          {
            "id": "TASK-SALON-W2-04",
            "dayOfWeek": "일",
            "label": "일요일",
            "content": "두 채널의 정산 차이를 기록합니다.",
            "isCompleted": true
          }
        ],
        "checklistProgress": {
          "total": 4,
          "completed": 4,
          "remaining": 0
        },
        "status": "완료",
        "checkpoint": "외부 예약채널 통합 정산 흐름 양식",
        "source": "AI 진단"
      },
      {
        "id": "TASK-SALON-W3",
        "planTaskId": "TASK-SALON-W3",
        "week": 3,
        "period": "3주차",
        "category": "유지",
        "title": "정산 기록 기준 유지",
        "description": "새로운 분석 없이 1~2주차에 맞춘 기록 양식과 상태를 유지합니다.",
        "priority": "높음",
        "expected": "3주차 정산 기록 데이터",
        "completion": "일주일 동안 누락 없이 동일 기준으로 기록되면 완료입니다.",
        "completionCriteria": "일주일 동안 누락 없이 동일 기준으로 기록되면 완료입니다.",
        "metric": "정산 항목 누락 여부",
        "compareItems": [
          "정산 항목 누락 여부"
        ],
        "weekGoal": "정산 기록 기준 유지을 이번 주 기준으로 실행하고 기록합니다.",
        "weeklyGoal": "정산 기록 기준 유지을 이번 주 기준으로 실행하고 기록합니다.",
        "coreAction": "새로운 분석 없이 1~2주차에 맞춘 기록 양식과 상태를 유지합니다.",
        "todayAction": "정산 기록 기준 유지 상태와 관련 지표가 기록되고 있는지 확인합니다.",
        "dailyRoutines": [
          {
            "id": "ROUTINE-01",
            "content": "실행 상태가 유지되는지 확인합니다."
          },
          {
            "id": "ROUTINE-02",
            "content": "관련 지표를 같은 기준으로 기록합니다."
          },
          {
            "id": "ROUTINE-03",
            "content": "변경 여부와 확인 내용을 간단히 남깁니다."
          }
        ],
        "routines": [
          "실행 상태가 유지되는지 확인합니다.",
          "관련 지표를 같은 기준으로 기록합니다.",
          "변경 여부와 확인 내용을 간단히 남깁니다."
        ],
        "checklist": [
          {
            "id": "TASK-SALON-W3-01",
            "dayOfWeek": "화",
            "label": "화요일",
            "content": "네이버예약 기록 기준을 유지합니다.",
            "isCompleted": true
          },
          {
            "id": "TASK-SALON-W3-02",
            "dayOfWeek": "수",
            "label": "수요일",
            "content": "카카오예약 기록 기준을 유지합니다.",
            "isCompleted": true
          },
          {
            "id": "TASK-SALON-W3-03",
            "dayOfWeek": "금",
            "label": "금요일",
            "content": "정산 항목 누락 여부를 확인합니다.",
            "isCompleted": true
          },
          {
            "id": "TASK-SALON-W3-04",
            "dayOfWeek": "일",
            "label": "일요일",
            "content": "변경 여부와 확인 내용을 남깁니다.",
            "isCompleted": true
          }
        ],
        "checklistProgress": {
          "total": 4,
          "completed": 4,
          "remaining": 0
        },
        "status": "완료",
        "checkpoint": "3주차 정산 기록 데이터",
        "source": "AI 진단"
      },
      {
        "id": "TASK-SALON-W4",
        "planTaskId": "TASK-SALON-W4",
        "week": 4,
        "period": "4주차",
        "category": "확정",
        "title": "실행 이력의 확정",
        "description": "4주 동안 시스템에 기록한 정산 흐름 항목을 최종 체크합니다.",
        "priority": "높음",
        "expected": "확정된 4주간의 정산 실행 이력",
        "completion": "시스템 비교를 위한 실행 데이터 입력 및 체크가 완료되면 완료입니다.",
        "completionCriteria": "시스템 비교를 위한 실행 데이터 입력 및 체크가 완료되면 완료입니다.",
        "metric": "광고비 대비 채널별 정산 흐름",
        "compareItems": [
          "광고비 대비 채널별 정산 흐름"
        ],
        "weekGoal": "실행 이력의 확정을 이번 주 기준으로 실행하고 기록합니다.",
        "weeklyGoal": "실행 이력의 확정을 이번 주 기준으로 실행하고 기록합니다.",
        "coreAction": "4주 동안 시스템에 기록한 정산 흐름 항목을 최종 체크합니다.",
        "todayAction": "실행 이력의 확정 상태와 관련 지표가 기록되고 있는지 확인합니다.",
        "dailyRoutines": [
          {
            "id": "ROUTINE-01",
            "content": "실행 상태가 유지되는지 확인합니다."
          },
          {
            "id": "ROUTINE-02",
            "content": "관련 지표를 같은 기준으로 기록합니다."
          },
          {
            "id": "ROUTINE-03",
            "content": "변경 여부와 확인 내용을 간단히 남깁니다."
          }
        ],
        "routines": [
          "실행 상태가 유지되는지 확인합니다.",
          "관련 지표를 같은 기준으로 기록합니다.",
          "변경 여부와 확인 내용을 간단히 남깁니다."
        ],
        "checklist": [
          {
            "id": "TASK-SALON-W4-01",
            "dayOfWeek": "화",
            "label": "화요일",
            "content": "4주 동안 기록한 정산 항목을 정리합니다.",
            "isCompleted": true
          },
          {
            "id": "TASK-SALON-W4-02",
            "dayOfWeek": "수",
            "label": "수요일",
            "content": "네이버예약과 카카오예약 비교 기준을 확인합니다.",
            "isCompleted": true
          },
          {
            "id": "TASK-SALON-W4-03",
            "dayOfWeek": "금",
            "label": "금요일",
            "content": "광고비와 정산 흐름 지표를 모읍니다.",
            "isCompleted": true
          },
          {
            "id": "TASK-SALON-W4-04",
            "dayOfWeek": "일",
            "label": "일요일",
            "content": "실행 완료 여부와 판단 보류 항목을 기록합니다.",
            "isCompleted": true
          }
        ],
        "checklistProgress": {
          "total": 4,
          "completed": 4,
          "remaining": 0
        },
        "status": "완료",
        "checkpoint": "확정된 4주간의 정산 실행 이력",
        "source": "AI 진단"
      }
    ],
    "planHistory": [
      {
        "id": "PLAN-SALON-001",
        "title": "예약채널 정산 흐름 정리 실행 계획",
        "createdAt": "2026.07.01",
        "period": "2026.07.01 ~ 2026.07.28",
        "direction": "광고비/정산 흐름 확인",
        "format": "4주 실행 체크리스트형",
        "status": "완료",
        "progress": 100
      }
    ],
    "planResult": {
      "title": "미용실 성과 추적",
      "trackingSummary": {
        "planMonth": "3월",
        "trackingStartMonth": "4월",
        "trackingEndMonth": "6월",
        "status": "일부 유지",
        "title": "예약채널 정산 흐름 정리",
        "description": "관련 지표를 6월까지 확인 중입니다."
      },
      "status": "일부 개선",
      "summary": "광고비와 예약채널 정산 항목을 나란히 기록하면서 채널별 정산 흐름을 더 명확하게 확인할 수 있게 되었습니다. 다만 광고비 효과 자체를 단정하려면 추가 관찰이 필요합니다.",
      "period": "2026.07.01 ~ 2026.07.28",
      "baselinePeriod": "2026.01.01 ~ 2026.06.30",
      "metrics": [
        {
          "label": "정산 항목 누락",
          "before": "확인 불가",
          "after": "2건",
          "change": "기록 시작",
          "tone": "good",
          "note": "예약채널별 누락 항목을 따로 표시했습니다."
        },
        {
          "label": "네이버예약 정산 확인률",
          "before": "63%",
          "after": "94%",
          "change": "+31%p",
          "tone": "good",
          "note": "예약 건수, 수수료, 쿠폰, 정산금액을 같은 기준으로 기록했습니다."
        },
        {
          "label": "카카오예약 정산 확인률",
          "before": "58%",
          "after": "90%",
          "change": "+32%p",
          "tone": "good",
          "note": "카카오예약도 동일 양식으로 정렬했습니다."
        },
        {
          "label": "광고비 비교 기준",
          "before": "분리 확인",
          "after": "채널별 비교",
          "change": "기준 개선",
          "tone": "good",
          "note": "광고비와 외부 예약채널 데이터를 나란히 볼 수 있게 되었습니다."
        }
      ],
      "checks": [
        {
          "title": "채널별 정산 흐름",
          "before": "수수료, 쿠폰, 정산금액이 흩어져 있었습니다.",
          "after": "네이버예약과 카카오예약을 같은 항목으로 비교했습니다.",
          "result": "확인 기준 개선"
        },
        {
          "title": "광고비 연결",
          "before": "광고비 지출과 예약채널 성과가 따로 보였습니다.",
          "after": "광고비와 채널별 정산 흐름을 함께 기록했습니다.",
          "result": "일부 개선"
        },
        {
          "title": "효과 판단",
          "before": "기준 없음",
          "after": "광고비 영향은 아직 단정하지 않고 추가 관찰로 남겼습니다.",
          "result": "단정 보류"
        }
      ],
      "nextActions": [
        "다음 진단에서도 광고비와 정산 항목을 같은 기준으로 유지합니다.",
        "예약채널별 수수료와 쿠폰 할인 금액을 월 단위로 비교합니다.",
        "광고비 증감 제안은 추가 데이터가 쌓인 뒤 판단합니다."
      ],
      "trackingStatus": "일부 유지",
      "primaryTrackingLabel": "예약 건수",
      "primaryTrackingUnit": "건",
      "secondaryTrackingLabel": "정산 확인률",
      "secondaryTrackingUnit": "%",
      "trackingMonths": [
        {
          "month": "3월",
          "morningOrders": 645,
          "recommendedMenuSales": 63,
          "ticket": 59102
        },
        {
          "month": "4월",
          "morningOrders": 662,
          "recommendedMenuSales": 78,
          "ticket": 60200
        },
        {
          "month": "5월",
          "morningOrders": 656,
          "recommendedMenuSales": 86,
          "ticket": 59800
        },
        {
          "month": "6월",
          "morningOrders": 668,
          "recommendedMenuSales": 92,
          "ticket": 60400
        }
      ],
      "relatedTrackingPlans": [
        {
          "month": "3월",
          "planTitle": "네이버예약 정산 흐름 기록",
          "sourceAnalysis": "1차 AI 진단: 광고비와 예약채널 정산 기준 확인",
          "appliedAction": "예약 건수·매출·수수료·쿠폰·정산금액을 같은 양식으로 기록",
          "metricName": "네이버예약 정산 확인률",
          "before": "63%",
          "after": "88%",
          "current": "94%",
          "unit": "%",
          "chartData": [
            {
              "month": "3월",
              "value": 63
            },
            {
              "month": "4월",
              "value": 78
            },
            {
              "month": "5월",
              "value": 88
            },
            {
              "month": "6월",
              "value": 94
            }
          ],
          "status": "유지 흐름",
          "interpretation": "정산 기준은 개선되었지만 광고 효과는 단정하지 않습니다."
        },
        {
          "month": "4월",
          "planTitle": "카카오예약 정산 항목 확대",
          "sourceAnalysis": "예약채널별 정산 흐름 비교",
          "appliedAction": "카카오예약 수수료·쿠폰·정산금액을 동일 양식에 추가",
          "metricName": "카카오예약 정산 확인률",
          "before": "58%",
          "after": "84%",
          "current": "90%",
          "unit": "%",
          "chartData": [
            {
              "month": "3월",
              "value": 58
            },
            {
              "month": "4월",
              "value": 74
            },
            {
              "month": "5월",
              "value": 84
            },
            {
              "month": "6월",
              "value": 90
            }
          ],
          "status": "일부 유지",
          "interpretation": "누락 항목이 줄었으나 채널 성과 원인은 추가 확인이 필요합니다."
        },
        {
          "month": "5월",
          "planTitle": "광고비와 예약채널 비교",
          "sourceAnalysis": "광고비 지출과 예약 흐름 나란히 보기",
          "appliedAction": "광고비와 네이버/카카오 예약 지표를 같은 기간으로 정렬",
          "metricName": "예약 건수",
          "before": "645건",
          "after": "656건",
          "current": "668건",
          "unit": "건",
          "chartData": [
            {
              "month": "3월",
              "value": 645
            },
            {
              "month": "4월",
              "value": 662
            },
            {
              "month": "5월",
              "value": 656
            },
            {
              "month": "6월",
              "value": 668
            }
          ],
          "status": "판단 보류",
          "interpretation": "비교 기준은 정리되었고 광고비 효과 판단은 보류합니다."
        }
      ],
      "timeline": [
        {
          "month": "3월",
          "title": "네이버예약 정산 흐름 기록",
          "note": "4주 실행 완료"
        },
        {
          "month": "4월",
          "title": "카카오예약 정산 항목 확대",
          "note": "동일 양식 적용"
        },
        {
          "month": "5월",
          "title": "광고비와 예약채널 비교",
          "note": "정산 흐름 추적"
        }
      ],
      "trackingInterpretation": "관련 지표가 실행 이후에도 일부 유지되는 흐름이 확인됩니다. 다만 여러 실행 계획이 함께 진행되었기 때문에 특정 계획의 단독 효과로 단정하지 않습니다."
    }
  }
};

