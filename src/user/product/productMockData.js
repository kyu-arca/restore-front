export { formatKoreanCurrency } from "../ledger/ledgerMockData";

export const productsSeed = [
  {
    "id": "PROD-001",
    "name": "아메리카노",
    "category": "커피",
    "salePrice": 4500,
    "costPrice": 1350,
    "status": "판매 중",
    "marginRate": 70,
    "ingredients": ["원두", "물"]
  },
  {
    "id": "PROD-002",
    "name": "카페라떼",
    "category": "커피",
    "salePrice": 5200,
    "costPrice": 1850,
    "status": "판매 중",
    "marginRate": 64.4
  },
  {
    "id": "PROD-003",
    "name": "바닐라 크림 라떼",
    "category": "시즌 메뉴",
    "salePrice": 6200,
    "costPrice": 2750,
    "status": "판매 중",
    "marginRate": 55.6
  },
  {
    "id": "PROD-004",
    "name": "딸기 생크림 케이크",
    "category": "디저트",
    "salePrice": 7800,
    "costPrice": 3900,
    "status": "판매 중지",
    "marginRate": 50
  }
];

export const productMockByBusinessId = {
  "BIZ-001": {
    "products": [
      {
        "id": "PROD-001",
        "name": "아메리카노",
        "category": "커피",
        "salePrice": 4500,
        "costPrice": 1350,
        "status": "판매 중",
        "marginRate": 70,
        "ingredients": ["원두", "물"]
      },
      {
        "id": "PROD-002",
        "name": "카페라떼",
        "category": "커피",
        "salePrice": 5200,
        "costPrice": 1850,
        "status": "판매 중",
        "marginRate": 64.4,
        "ingredients": ["원두", "우유"]
      },
      {
        "id": "PROD-003",
        "name": "바닐라 크림 라떼",
        "category": "시즌 메뉴",
        "salePrice": 6200,
        "costPrice": 2750,
        "status": "판매 중",
        "marginRate": 55.6,
        "ingredients": ["원두", "우유", "바닐라 시럽", "생크림"]
      },
      {
        "id": "PROD-004",
        "name": "딸기 생크림 케이크",
        "category": "디저트",
        "salePrice": 7800,
        "costPrice": 3900,
        "status": "판매 중지",
        "marginRate": 50
      }
    ],
    "productCategories": [
      "커피",
      "논커피",
      "디저트",
      "시즌 메뉴"
    ]
  },
  "BIZ-002": {
    "products": [
      {
        "id": "PROD-BK-001",
        "name": "식빵",
        "category": "식사빵",
        "salePrice": 5200,
        "costPrice": 2380,
        "status": "판매 중",
        "marginRate": 54.2
      },
      {
        "id": "PROD-BK-002",
        "name": "소금빵",
        "category": "단품빵",
        "salePrice": 3600,
        "costPrice": 1580,
        "status": "판매 중",
        "marginRate": 56.1
      },
      {
        "id": "PROD-BK-003",
        "name": "크루아상",
        "category": "페이스트리",
        "salePrice": 4200,
        "costPrice": 1950,
        "status": "판매 중",
        "marginRate": 53.6
      },
      {
        "id": "PROD-BK-004",
        "name": "케이크조각",
        "category": "디저트",
        "salePrice": 6800,
        "costPrice": 3100,
        "status": "판매 중",
        "marginRate": 54.4
      },
      {
        "id": "PROD-BK-005",
        "name": "쿠키세트",
        "category": "디저트",
        "salePrice": 9000,
        "costPrice": 3900,
        "status": "판매 중",
        "marginRate": 56.7
      }
    ],
    "productCategories": [
      "식사빵",
      "단품빵",
      "페이스트리",
      "디저트",
      "세트 상품"
    ]
  },
  "BIZ-003": {
    "products": [
      {
        "id": "PROD-FL-001",
        "name": "계절 꽃다발",
        "category": "꽃다발",
        "salePrice": 35000,
        "costPrice": 17500,
        "status": "판매 중",
        "marginRate": 50
      },
      {
        "id": "PROD-FL-002",
        "name": "미니 화분",
        "category": "화분",
        "salePrice": 18000,
        "costPrice": 7200,
        "status": "판매 중",
        "marginRate": 60
      },
      {
        "id": "PROD-FL-003",
        "name": "행사용 센터피스",
        "category": "행사 상품",
        "salePrice": 68000,
        "costPrice": 37400,
        "status": "판매 중",
        "marginRate": 45
      }
    ],
    "productCategories": [
      "꽃다발",
      "화분",
      "행사 상품"
    ]
  },
  "BIZ-004": {
    "products": [
      {
        "id": "PROD-SL-001",
        "name": "커트",
        "category": "시술",
        "salePrice": 25000,
        "costPrice": 6000,
        "status": "판매 중",
        "marginRate": 76
      },
      {
        "id": "PROD-SL-002",
        "name": "염색",
        "category": "시술",
        "salePrice": 70000,
        "costPrice": 26000,
        "status": "판매 중",
        "marginRate": 62.9
      },
      {
        "id": "PROD-SL-003",
        "name": "두피 케어",
        "category": "케어",
        "salePrice": 45000,
        "costPrice": 17000,
        "status": "판매 중",
        "marginRate": 62.2
      }
    ],
    "productCategories": [
      "시술",
      "케어",
      "제품 판매"
    ]
  }
};
