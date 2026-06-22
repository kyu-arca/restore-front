export const dashboardWeeklyTasks = [
  {
    "id": "TASK-W1",
    "title": "계산 기준 수립 및 채널별 기록 정리",
    "priority": "높음",
    "source": "AI 진단",
    "period": "1주차",
    "checkpoint": "채널별 기록 기준표"
  },
  {
    "id": "TASK-W2",
    "title": "손실 출처 분리 및 세부 내역 분류",
    "priority": "높음",
    "source": "AI 진단",
    "period": "2주차",
    "checkpoint": "손실 항목 점검표"
  },
  {
    "id": "TASK-W3",
    "title": "정산 화면 대조 및 장부 지출 비교",
    "priority": "높음",
    "source": "AI 진단",
    "period": "3주차",
    "checkpoint": "지출 대조 비교표"
  },
  {
    "id": "TASK-W4",
    "title": "월간 지출 흐름 확정 및 비교 기준 수립",
    "priority": "중간",
    "source": "AI 진단",
    "period": "4주차",
    "checkpoint": "월간 지출 정리표"
  }
];

export const dashboardSummaryOptionLabels = [
  [
    "todaySales",
    "오늘 매출"
  ],
  [
    "monthSales",
    "이번 달 매출"
  ],
  [
    "monthExpense",
    "이번 달 지출"
  ],
  [
    "monthProfit",
    "이번 달 순이익"
  ],
  [
    "averageDailySales",
    "일 평균 매출"
  ],
  [
    "remainingTasks",
    "이번 주 남은 할 일"
  ],
  [
    "wasteAmount",
    "이번 달 손실 금액"
  ],
  [
    "diagnosisScore",
    "최근 진단 점수"
  ]
];

export const dashboardMainOptionLabels = [
  [
    "diagnosis",
    "최근 AI 진단"
  ],
  [
    "weeklyPlan",
    "이번 주 실행 계획"
  ],
  [
    "tracking",
    "이전 실행계획 성과 추적"
  ],
  [
    "cashflow",
    "이번 달 손익"
  ],
  [
    "waste",
    "폐기 현황"
  ],
  [
    "topProducts",
    "판매 상위 상품"
  ],
  [
    "subscription",
    "구독 현황"
  ]
];

export const dashboardQuickLinkOptions = [
  {
    "id": "diagnosis-start",
    "label": "AI 진단 요청",
    "description": "현재 경영 상태 분석"
  },
  {
    "id": "plan-generate",
    "label": "실행 계획 생성",
    "description": "진단 기반 실행 항목 만들기"
  },
  {
    "id": "plan-detail",
    "label": "현재 실행 조회",
    "description": "진행 중인 체크리스트 확인"
  },
  {
    "id": "market",
    "label": "상권 분석",
    "description": "주변 상권과 비교"
  },
  {
    "id": "ledger-sales",
    "label": "매출 입력·내역",
    "description": "매출만 따로 입력하고 확인"
  },
  {
    "id": "ledger-expense",
    "label": "지출 입력·내역",
    "description": "지출만 따로 입력하고 확인"
  },
  {
    "id": "ledger-loss",
    "label": "손실 입력·내역",
    "description": "폐기 등 손실을 장부에서 관리"
  },
  {
    "id": "product-list",
    "label": "상품 관리",
    "description": "가격·원가·마진 확인"
  },
  {
    "id": "integration-main",
    "label": "POS 매출 파일 업로드",
    "description": "엑셀·CSV로 장부 보완"
  },
  {
    "id": "subscription-detail",
    "label": "구독 관리",
    "description": "이용 기간과 결제 확인"
  }
];

export const dashboardMockByBusinessId = {
  "BIZ-001": {
    "dashboardSummary": {
      "todaySales": {
        "label": "오늘 매출",
        "value": "1,845,000원",
        "change": "전일 대비",
        "tone": "up"
      },
      "monthSales": {
        "label": "최근 3개월 매출",
        "value": "13,740,918원",
        "change": "최근 3개월",
        "tone": "up"
      },
      "monthExpense": {
        "label": "최근 3개월 지출",
        "value": "9,788,844원",
        "change": "계산 기준 확인",
        "tone": "danger"
      },
      "monthProfit": {
        "label": "추정 영업이익",
        "value": "3,367,942원",
        "change": "계산 기준 확인",
        "tone": "none"
      },
      "averageDailySales": {
        "label": "평균 객단가",
        "value": "5,692원",
        "change": "최근 3개월",
        "tone": "none"
      },
      "wasteAmount": {
        "label": "손실 입력 금액",
        "value": "252,800원",
        "change": "폐기 손실액",
        "tone": "danger"
      },
      "diagnosisScore": {
        "label": "최근 진단 점수",
        "value": "진단 전",
        "change": "AI 진단 후 표시",
        "tone": "none"
      }
    },
    "dashboardWeeklyTasks": []
  },
  "BIZ-002": {
    "dashboardSummary": {
      "todaySales": {
        "label": "오늘 매출",
        "value": "912,000원",
        "change": "매장 POS·포장주문",
        "tone": "none"
      },
      "monthSales": {
        "label": "최근 6개월 매출",
        "value": "21,404,000원",
        "change": "전 기간 대비 -1.7%",
        "tone": "danger"
      },
      "monthExpense": {
        "label": "최근 6개월 지출",
        "value": "13,820,000원",
        "change": "원재료·포장비",
        "tone": "danger"
      },
      "monthProfit": {
        "label": "추정 영업이익",
        "value": "7,094,000원",
        "change": "메뉴 분포 확인",
        "tone": "none"
      },
      "averageDailySales": {
        "label": "주요 판매 메뉴",
        "value": "식빵 1,144개",
        "change": "판매 상위",
        "tone": "up"
      },
      "wasteAmount": {
        "label": "손실 입력 금액",
        "value": "148,000원",
        "change": "제과 폐기",
        "tone": "danger"
      },
      "diagnosisScore": {
        "label": "최근 진단 점수",
        "value": "75점",
        "change": "확인 필요",
        "tone": "none"
      }
    },
    "dashboardWeeklyTasks": []
  },
  "BIZ-003": {
    "dashboardSummary": {
      "todaySales": {
        "label": "오늘 매출",
        "value": "964,000원",
        "change": "행사 주문 포함",
        "tone": "up"
      },
      "monthSales": {
        "label": "최근 6개월 매출",
        "value": "38,797,000원",
        "change": "매장 POS 58.0%",
        "tone": "up"
      },
      "monthExpense": {
        "label": "최근 6개월 지출",
        "value": "추가 확인 필요",
        "change": "매입·손실 분리",
        "tone": "none"
      },
      "monthProfit": {
        "label": "추정 영업이익",
        "value": "계산 기준 확인",
        "change": "손실 기록 정리 후 산출",
        "tone": "none"
      },
      "averageDailySales": {
        "label": "주요 손실 상품",
        "value": "화분A·센터피스",
        "change": "사유 기록 필요",
        "tone": "danger"
      },
      "wasteAmount": {
        "label": "폐기 손실액",
        "value": "722,400원",
        "change": "별도 입력",
        "tone": "danger"
      },
      "diagnosisScore": {
        "label": "최근 진단 점수",
        "value": "68점",
        "change": "확인 필요",
        "tone": "danger"
      }
    },
    "dashboardWeeklyTasks": [
      {
        "id": "TASK-FLOWER-W1",
        "title": "화분A 손실 기록 방식 일원화",
        "priority": "높음",
        "source": "AI 진단",
        "period": "1주차",
        "checkpoint": "통일된 화분A 손실 기록 양식",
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
        "status": "완료"
      },
      {
        "id": "TASK-FLOWER-W2",
        "title": "센터피스까지 동일 양식 적용",
        "priority": "높음",
        "source": "AI 진단",
        "period": "2주차",
        "checkpoint": "화분A 및 센터피스 통합 기록부",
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
        "status": "진행 중"
      },
      {
        "id": "TASK-FLOWER-W3",
        "title": "동일 기준 기록 유지",
        "priority": "높음",
        "source": "AI 진단",
        "period": "3주차",
        "checkpoint": "3주차 손실 누적 데이터",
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
        "status": "진행 중"
      },
      {
        "id": "TASK-FLOWER-W4",
        "title": "실행 이력 최종 확정",
        "priority": "높음",
        "source": "AI 진단",
        "period": "4주차",
        "checkpoint": "시스템 비교용 실행 이력 데이터",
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
        "status": "진행 전"
      }
    ]
  },
  "BIZ-004": {
    "dashboardSummary": {
      "todaySales": {
        "label": "오늘 매출",
        "value": "486,000원",
        "change": "예약 14건",
        "tone": "none"
      },
      "monthSales": {
        "label": "최근 6개월 매출",
        "value": "38,121,000원",
        "change": "예약 645건",
        "tone": "none"
      },
      "monthExpense": {
        "label": "광고비",
        "value": "1,334,235원",
        "change": "장부 지출",
        "tone": "danger"
      },
      "monthProfit": {
        "label": "정산 확인",
        "value": "나란히 기록",
        "change": "수수료·쿠폰 비교",
        "tone": "none"
      },
      "averageDailySales": {
        "label": "평균 객단가",
        "value": "59,102원",
        "change": "예약 기준",
        "tone": "none"
      },
      "wasteAmount": {
        "label": "플랫폼 수수료",
        "value": "940,063원",
        "change": "확인 필요",
        "tone": "danger"
      },
      "diagnosisScore": {
        "label": "최근 진단 점수",
        "value": "73점",
        "change": "확인 필요",
        "tone": "none"
      }
    },
    "dashboardWeeklyTasks": [
      {
        "id": "TASK-SALON-W1",
        "title": "네이버예약 정산 흐름 기록 시작",
        "priority": "높음",
        "source": "AI 진단",
        "period": "1주차",
        "checkpoint": "네이버예약 정산 흐름 기록 양식",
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
        "status": "완료"
      },
      {
        "id": "TASK-SALON-W2",
        "title": "카카오예약 정산 항목까지 기록 확대",
        "priority": "높음",
        "source": "AI 진단",
        "period": "2주차",
        "checkpoint": "외부 예약채널 통합 정산 흐름 양식",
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
        "status": "완료"
      },
      {
        "id": "TASK-SALON-W3",
        "title": "정산 기록 기준 유지",
        "priority": "높음",
        "source": "AI 진단",
        "period": "3주차",
        "checkpoint": "3주차 정산 기록 데이터",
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
        "status": "완료"
      },
      {
        "id": "TASK-SALON-W4",
        "title": "실행 이력의 확정",
        "priority": "높음",
        "source": "AI 진단",
        "period": "4주차",
        "checkpoint": "확정된 4주간의 정산 실행 이력",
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
        "status": "완료"
      }
    ]
  }
};

