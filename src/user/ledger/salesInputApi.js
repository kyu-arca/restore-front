export const MISSING_SALES_BUSINESS_ID_MESSAGE =
  "선택된 사업장의 DB ID를 확인할 수 없습니다.";

export function resolveSalesBusinessId(ctx = {}) {
  return String(
    ctx.businessId ||
      ctx.selectedBusinessId ||
      ctx.currentBusinessId ||
      ctx.activeBusiness?.businessId ||
      ctx.activeBusiness?.id ||
      ctx.business?.businessId ||
      ctx.business?.id ||
      "",
  ).trim();
}

export async function saveManualSales({ apiClient, businessId, payload }) {
  const resolvedBusinessId = String(businessId || "").trim();
  if (!resolvedBusinessId) {
    throw new Error(MISSING_SALES_BUSINESS_ID_MESSAGE);
  }

  return apiClient.post("sales", payload, {
    params: { businessId: resolvedBusinessId },
  });
}
