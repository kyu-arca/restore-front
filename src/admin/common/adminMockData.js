export const adminMembersSeed = [
  {
    "id": "MEM-001",
    "name": "김사장",
    "email": "kimsajang@restoreai.store",
    "businesses": 2,
    "status": "정상",
    "joinedAt": "2025.01.12"
  },
  {
    "id": "MEM-002",
    "name": "이사장",
    "email": "lee@restoreai.store",
    "businesses": 1,
    "status": "정상",
    "joinedAt": "2025.02.03"
  },
  {
    "id": "MEM-003",
    "name": "박대표",
    "email": "park@restoreai.store",
    "businesses": 1,
    "status": "휴면",
    "joinedAt": "2025.03.10"
  }
];

export const adminBusinessesSeed = [
  {
    "id": "BIZ-001",
    "name": "리본카페 연남점",
    "owner": "김사장",
    "category": "카페",
    "status": "운영 중"
  },
  {
    "id": "BIZ-002",
    "name": "리본베이커리 건대점",
    "owner": "김사장",
    "category": "베이커리",
    "status": "운영 중"
  },
  {
    "id": "BIZ-003",
    "name": "서울꽃집",
    "owner": "이사장",
    "category": "화훼업",
    "status": "운영 중"
  }
];

export const noticesSeed = [
  {
    "id": "NOT-001",
    "title": "서비스 점검 안내",
    "scope": "전체",
    "pinned": true,
    "createdAt": "2025.05.01"
  },
  {
    "id": "NOT-002",
    "title": "AI 진단 기능 업데이트",
    "scope": "사장님",
    "pinned": false,
    "createdAt": "2025.04.25"
  }
];

export const benefitsSeed = [
  {
    "id": "BEN-001",
    "title": "소상공인 디지털 전환 지원",
    "category": "전 업종",
    "region": "서울",
    "period": "2025.05.01 ~ 2025.06.30",
    "status": "접수 중"
  },
  {
    "id": "BEN-002",
    "title": "전통시장 경영개선 지원",
    "category": "소매업",
    "region": "전국",
    "period": "2025.04.01 ~ 2025.05.31",
    "status": "마감 임박"
  }
];

