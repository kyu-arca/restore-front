// 데이터 파일에서 category 필드를 추가해 줍니다.
export const notificationSeed = [
  {
    "id": "ALARM-001",
    "category": "할 일", // 👈 추가
    "title": "이번 주 실행 항목 2건이 진행 중입니다.",
    "description": "날짜별 배치 대신 이번 주 안에 완료할 할 일을 확인해 주세요.",
    "time": "10분 전",
    "page": "plan-detail",
    "read": false
  },
  {
    "id": "ALARM-002",
    "category": "경영", // 👈 추가
    "title": "운영 손실액이 지난주보다 증가했습니다.",
    "description": "우유와 디저트 품목의 손실 원인을 장부에서 확인해 보세요.",
    "time": "1시간 전",
    "page": "ledger-loss",
    "read": false
  },
  {
    "id": "ALARM-003",
    "category": "매출", // 👈 추가
    "title": "POS 매출 파일 업로드 데이터가 장부에 반영되었습니다.",
    "description": "2026년 6월 12일 판매 데이터 검증이 완료되었습니다.",
    "time": "오늘 09:05",
    "page": "ledger-sales",
    "read": false
  }
];

export const notificationMockByBusinessId = {
  "BIZ-001": {
    "notifications": [
      {
        "id": "ALARM-001",
        "category": "할 일", // 👈 추가
        "title": "이번 주 실행 항목 2건이 진행 중입니다.",
        "description": "날짜별 배치 대신 이번 주 안에 완료할 할 일을 확인해 주세요.",
        "time": "10분 전",
        "page": "plan-detail",
        "read": false
      },
      {
        "id": "ALARM-002",
        "category": "경영", // 👈 추가
        "title": "운영 손실액이 지난주보다 증가했습니다.",
        "description": "우유와 디저트 품목의 손실 원인을 장부에서 확인해 보세요.",
        "time": "1시간 전",
        "page": "ledger-loss",
        "read": false
      },
      {
        "id": "ALARM-003",
        "category": "매출", // 👈 추가
        "title": "POS 매출 파일 업로드 데이터가 장부에 반영되었습니다.",
        "description": "2026년 6월 12일 판매 데이터 검증이 완료되었습니다.",
        "time": "오늘 09:05",
        "page": "ledger-sales",
        "read": false
      }
    ]
  },
  "BIZ-002": {
    "notifications": [
      {
        "id": "ALARM-BK-001",
        "category": "경영", // 👈 추가
        "title": "식빵 판매 비중이 높게 유지되고 있습니다.",
        "description": "소금빵과 크루아상이 함께 보이는 추천 구성을 점검해 주세요.",
        "time": "20분 전",
        "page": "diagnosis-result",
        "read": false
      }
    ]
  },
  "BIZ-003": {
    "notifications": [
      {
        "id": "ALARM-FL-001",
        "category": "지출", // 👈 추가
        "title": "행사 주문 매입 비용을 분리해 보세요.",
        "description": "서울꽃집의 행사 주문 지출 비중이 높습니다.",
        "time": "1시간 전",
        "page": "ledger-expense",
        "read": false
      }
    ]
  },
  "BIZ-004": {
    "notifications": [
      {
        "id": "ALARM-SL-001",
        "category": "예약", // 👈 추가
        "title": "예약 취소 3건이 이번 주에 발생했습니다.",
        "description": "취소 사유와 재예약 여부를 확인해 주세요.",
        "time": "30분 전",
        "page": "ledger-sales",
        "read": false
      }
    ]
  }
};
