export const business = {
  "id": "BIZ-001",
  "name": "리본카페 연남점",
  "owner": "김사장",
  "email": "kimsajang@restoreai.store",
  "address": "서울특별시 마포구 연남동 1층",
  "industryMajor": "음식/외식",
  "industryMinor": "카페",
  "category": "카페",
  "employeeCount": 3,
  "coordinates": {
    "lat": 37.5623,
    "lng": 126.9238
  }
};

export const accountProfile = {
  "name": "김사장",
  "nickname": "리본사장",
  "email": "kimsajang@restoreai.store",
  "phone": "010-1234-5678",
  "marketingConsent": true,
  "socialConnections": [
    "Kakao"
  ]
};

export const businessListSeed = [
  {
    "id": "BIZ-001",
    "ownerId": "OWNER-KIM",
    "name": "리본카페 연남점",
    "registrationNumber": "123-45-67890",
    "industryMajor": "음식/외식",
    "industryMinor": "카페",
    "category": "카페",
    "employeeCount": 3,
    "address": "서울특별시 마포구 연남동 1층",
    "status": "운영 중",
    "representative": true,
    "closedDays": [
      "월"
    ],
    "snsUrl": "https://restoreai.store/"
  },
  {
    "id": "BIZ-002",
    "ownerId": "OWNER-KIM",
    "name": "리본베이커리 건대점",
    "registrationNumber": "234-56-78901",
    "industryMajor": "음식/외식",
    "industryMinor": "베이커리",
    "category": "베이커리",
    "employeeCount": 5,
    "address": "서울특별시 광진구 아차산로 200",
    "status": "운영 중",
    "representative": false,
    "closedDays": [
      "화"
    ],
    "snsUrl": "https://restoreai.store/"
  },
  {
    "id": "BIZ-003",
    "ownerId": "OWNER-LEE",
    "name": "서울꽃집",
    "registrationNumber": "345-67-89012",
    "industryMajor": "소매/상품판매",
    "industryMinor": "꽃집",
    "category": "꽃집",
    "employeeCount": 2,
    "address": "서울특별시 성동구 왕십리로 120",
    "status": "운영 중",
    "representative": true,
    "closedDays": [
      "월"
    ],
    "snsUrl": "https://restoreai.store/"
  },
  {
    "id": "BIZ-004",
    "ownerId": "OWNER-PARK",
    "name": "봄헤어",
    "registrationNumber": "456-78-90123",
    "industryMajor": "미용/개인서비스",
    "industryMinor": "미용실",
    "category": "미용실",
    "employeeCount": 4,
    "address": "서울특별시 광진구 화양동 2층",
    "status": "운영 중",
    "representative": true,
    "closedDays": [
      "일"
    ],
    "snsUrl": "https://restoreai.store/"
  }
];

export const ownerAccountsSeed = [
  {
    "id": "OWNER-KIM",
    "name": "김사장",
    "nickname": "리본사장",
    "email": "kimsajang@restoreai.store",
    "phone": "010-1234-5678",
    "marketingConsent": true,
    "socialConnections": [
      "Kakao"
    ],
    "businessIds": [
      "BIZ-001",
      "BIZ-002"
    ],
    "defaultBusinessId": "BIZ-001",
    "community": {
      "industry": "카페",
      "district": "마포구",
      "dong": "연남동",
      "mainBusiness": "리본카페 연남점"
    }
  },
  {
    "id": "OWNER-LEE",
    "name": "이사장",
    "nickname": "꽃길대표",
    "email": "lee@restoreai.store",
    "phone": "010-2345-6789",
    "marketingConsent": false,
    "socialConnections": [
      "Naver"
    ],
    "businessIds": [
      "BIZ-003"
    ],
    "defaultBusinessId": "BIZ-003",
    "community": {
      "industry": "꽃집",
      "district": "성동구",
      "dong": "왕십리동",
      "mainBusiness": "서울꽃집"
    }
  },
  {
    "id": "OWNER-PARK",
    "name": "박대표",
    "nickname": "살롱봄",
    "email": "park@restoreai.store",
    "phone": "010-3456-7890",
    "marketingConsent": true,
    "socialConnections": [],
    "businessIds": [
      "BIZ-004"
    ],
    "defaultBusinessId": "BIZ-004",
    "community": {
      "industry": "미용실",
      "district": "광진구",
      "dong": "화양동",
      "mainBusiness": "봄헤어"
    }
  }
];

export const businessClosedDaysById = {
  "BIZ-001": [
    "월"
  ],
  "BIZ-002": [
    "화"
  ],
  "BIZ-003": [
    "월"
  ],
  "BIZ-004": [
    "일"
  ]
};
