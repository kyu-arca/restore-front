export { formatKoreanCurrency } from "../ledger/ledgerMockData";

export const wasteHistorySeed = [
  {
    "id": "WASTE-001",
    "date": "2026-06-12",
    "item": "우유",
    "quantity": 4,
    "unit": "L",
    "cost": 11600,
    "reason": "유통기한 만료",
    "status": "수정 가능"
  },
  {
    "id": "WASTE-002",
    "date": "2026-06-11",
    "item": "딸기",
    "quantity": 3,
    "unit": "팩",
    "cost": 22500,
    "reason": "품질 저하",
    "status": "수정 가능"
  },
  {
    "id": "WASTE-003",
    "date": "2026-06-10",
    "item": "생크림 케이크",
    "quantity": 2,
    "unit": "개",
    "cost": 7800,
    "reason": "판매 부진",
    "status": "승인 완료"
  }
];

export const disposalMockByBusinessId = {
  "BIZ-001": {
    "wasteHistory": [
      {
        "id": "WASTE-001",
        "date": "2026-06-12",
        "item": "우유",
        "quantity": 4,
        "unit": "L",
        "cost": 11600,
        "reason": "유통기한 만료",
        "status": "수정 가능"
      },
      {
        "id": "WASTE-002",
        "date": "2026-06-11",
        "item": "딸기",
        "quantity": 3,
        "unit": "팩",
        "cost": 22500,
        "reason": "품질 저하",
        "status": "수정 가능"
      },
      {
        "id": "WASTE-003",
        "date": "2026-06-10",
        "item": "생크림 케이크",
        "quantity": 2,
        "unit": "개",
        "cost": 7800,
        "reason": "판매 부진",
        "status": "승인 완료"
      }
    ],
    "wasteReasons": [
      "유통기한 만료",
      "파손",
      "품질 저하",
      "판매 부진",
      "보관 오류"
    ]
  },
  "BIZ-002": {
    "wasteHistory": [
      {
        "id": "WASTE-BK-001",
        "date": "2026-06-12",
        "item": "식빵",
        "quantity": 8,
        "unit": "개",
        "cost": 19040,
        "reason": "판매 부진",
        "status": "수정 가능"
      },
      {
        "id": "WASTE-BK-002",
        "date": "2026-06-11",
        "item": "크루아상",
        "quantity": 5,
        "unit": "개",
        "cost": 9750,
        "reason": "품질 저하",
        "status": "수정 가능"
      },
      {
        "id": "WASTE-BK-003",
        "date": "2026-06-10",
        "item": "케이크조각",
        "quantity": 4,
        "unit": "개",
        "cost": 12400,
        "reason": "유통기한 임박",
        "status": "수정 가능"
      }
    ],
    "wasteReasons": [
      "유통기한 임박",
      "품질 저하",
      "판매 부진",
      "포장 파손"
    ]
  },
  "BIZ-003": {
    "wasteHistory": [
      {
        "id": "WASTE-FL-001",
        "date": "2026-06-12",
        "item": "장미",
        "quantity": 18,
        "unit": "송이",
        "cost": 43200,
        "reason": "품질 저하",
        "status": "수정 가능"
      }
    ],
    "wasteReasons": [
      "품질 저하",
      "시즌 종료",
      "파손"
    ]
  },
  "BIZ-004": {
    "wasteHistory": [
      {
        "id": "WASTE-SL-001",
        "date": "2026-06-11",
        "item": "염색약",
        "quantity": 2,
        "unit": "개",
        "cost": 26000,
        "reason": "개봉 후 미사용",
        "status": "수정 가능"
      }
    ],
    "wasteReasons": [
      "개봉 후 미사용",
      "파손",
      "사용 기한 경과"
    ]
  }
};

