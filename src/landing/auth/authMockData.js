import { ownerAccountsSeed } from "../../user/business/businessMockData";

export { ownerAccountsSeed };

export const loginTestAccounts = [
  ...ownerAccountsSeed.map((owner, index) => ({
    role: "owner",
    accountId: owner.id,
    label: `${owner.nickname} 사장님`,
    idLabel: "이메일",
    id: owner.email,
    password: index === 0 ? "password123!" : "1234",
    route: "/app",
    description: `${owner.community.mainBusiness} · ${owner.businessIds.length}개 사업장`,
  })),
  {
    role: "admin",
    accountId: "ADMIN",
    label: "관리자",
    idLabel: "관리자 ID",
    id: "admin",
    password: "1234",
    route: "/admin",
    description: "관리자 화면 확인용 계정",
  },
];

