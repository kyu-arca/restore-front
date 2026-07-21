const FLOATING_POPULATION_API = "VwsmTrdarFlpopQq";

export const MARKET_STATUS_LABELS = {
  READY: "사용 가능",
  INCOMPLETE: "일부 누락",
  NOT_READY: "미수집",
  PROCESSING: "진행 중",
  COMPLETED: "완료",
  FAILED: "실패",
  ERROR: "확인 오류",
};

function formatNumber(value) {
  return Number(value || 0).toLocaleString();
}

export function isQuarterReferenceApi(api) {
  return api?.apiName === FLOATING_POPULATION_API;
}

export function getMarketApiPresentation(api) {
  const saved = Number(api?.savedPageCount) || 0;
  const expected = Number(api?.expectedPageCount) || 0;
  const total = Number(api?.totalCount) || 0;
  const min = Number(api?.minStartIndex) || 0;
  const max = Number(api?.maxEndIndex) || 0;

  if (isQuarterReferenceApi(api)) {
    const checkedCount = min && max >= min ? max - min + 1 : 0;
    return {
      statusLabel:
        api?.status === "READY"
          ? "기준 확인 완료"
          : MARKET_STATUS_LABELS[api?.status] || api?.status,
      pageLabel: "기준 데이터",
      pageText: saved ? `${saved}회 저장 완료` : "저장 내역 없음",
      totalLabel: "원본·확인 데이터",
      totalText: total
        ? `전체 ${formatNumber(total)}건 중 ${formatNumber(checkedCount)}건 확인`
        : "-",
      rangeLabel: "분기 확인 범위",
      rangeText: min ? `${formatNumber(min)} ~ ${formatNumber(max)}` : "-",
    };
  }

  return {
    statusLabel: MARKET_STATUS_LABELS[api?.status] || api?.status,
    pageLabel: "저장 페이지",
    pageText: expected
      ? `${formatNumber(saved)} / ${formatNumber(expected)}페이지`
      : saved
        ? `${formatNumber(saved)}페이지 저장`
        : "저장 내역 없음",
    totalLabel: "전체 데이터",
    totalText: total ? `${formatNumber(total)}건` : "-",
    rangeLabel: "저장 범위",
    rangeText: min ? `${formatNumber(min)} ~ ${formatNumber(max)}` : "-",
  };
}

export function getSyncProgressDetail(sync) {
  const completed = Number(sync?.completedApiCount) || 0;
  const total = Number(sync?.totalApiCount) || 0;

  if (sync?.status === "PROCESSING") return sync.currentApiName || "작업 대기";
  if (sync?.status === "COMPLETED") return `${completed} / ${total}개 API 완료`;
  if (sync?.status === "FAILED")
    return `${completed} / ${total}개 API 저장 후 중단`;
  return sync?.currentApiName || "작업 정보 없음";
}
