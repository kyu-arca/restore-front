import apiClient, { isApiConnected } from "../../common/apiClient";

const BASE_PATH = "/market/analyses";

export const MARKET_PERIOD_OPTIONS = [
  { id: "RECENT_1Q", label: "최근 1분기", description: "최신 제공 분기 1개" },
  {
    id: "RECENT_2Q",
    label: "최근 2분기",
    description: "최신 제공 분기 기준 최근 2개 분기",
  },
  {
    id: "RECENT_3Q",
    label: "최근 3분기",
    description: "최신 제공 분기 기준 최근 3개 분기",
  },
  {
    id: "RECENT_4Q",
    label: "최근 4분기",
    description: "최신 제공 분기 기준 최근 4개 분기",
  },
];

const PERIOD_TYPE_BY_LABEL = MARKET_PERIOD_OPTIONS.reduce((acc, option) => {
  acc[option.label] = option.id;
  return acc;
}, {});

export function canUseMarketApi() {
  return isApiConnected();
}

export function toMarketPeriodType(period) {
  if (!period) return "RECENT_1Q";
  return PERIOD_TYPE_BY_LABEL[period] || String(period);
}

export function toMarketPeriodLabel(periodType) {
  const option = MARKET_PERIOD_OPTIONS.find((item) => item.id === periodType);
  return option?.label || "기간 미확인";
}

export function toMarketStatusLabel(status) {
  const normalized = String(status || "")
    .trim()
    .toUpperCase();
  if (normalized === "DONE" || normalized === "COMPLETED") return "완료";
  if (normalized === "READY") return "준비 완료";
  if (["REQUESTED", "PROCESSING", "RUNNING"].includes(normalized))
    return "진행 중";
  if (normalized === "FAILED" || normalized === "FAIL") return "실패";
  if (normalized === "NO_INTERNAL_DATA") return "내 장부 데이터 부족";
  if (normalized === "NO_AREA_DATA") return "상권 데이터 없음";
  return "확인 필요";
}

function normalizeBusinessId(businessId) {
  const parsed = Number(businessId);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

export const marketApi = {
  createAnalysis: async ({ businessId, periodType }) => {
    const normalizedBusinessId = normalizeBusinessId(businessId);

    if (!normalizedBusinessId) {
      throw new Error("상권분석을 요청할 사업장 ID가 올바르지 않습니다.");
    }

    return apiClient.post(BASE_PATH, {
      businessId: normalizedBusinessId,
      periodType: toMarketPeriodType(periodType),
    });
  },

  listAnalyses: ({ businessId, page = 0, size = 5 } = {}) => {
    const params = { page, size };
    const normalizedBusinessId = normalizeBusinessId(businessId);

    if (normalizedBusinessId) {
      params.businessId = normalizedBusinessId;
    }

    return apiClient.get(BASE_PATH, { params });
  },

  getAvailablePeriods: (businessId) => {
    const normalizedBusinessId = normalizeBusinessId(businessId);
    if (!normalizedBusinessId) {
      throw new Error("상권분석 기간을 조회할 사업장 ID가 올바르지 않습니다.");
    }
    return apiClient.get(`${BASE_PATH}/available-periods`, {
      params: { businessId: normalizedBusinessId },
    });
  },

  getAnalysisDetail: (marketAnalysisId) =>
    apiClient.get(`${BASE_PATH}/${marketAnalysisId}`),
};

export default marketApi;
