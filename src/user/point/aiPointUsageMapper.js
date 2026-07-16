import {
  formatNumericDateTime,
  formatPoint,
  formatSignedPoint,
} from "../../common/format.js";

const COMPLETED_STATUSES = new Set(["COMPLETED", "DONE"]);
const PROCESSING_STATUSES = new Set(["PROCESSING", "REQUESTED", "RUNNING"]);

function numberOrZero(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

export function getAiUsageResultDisplay(item = {}) {
  const status = String(item.resultStatus || "").toUpperCase();
  const refunded =
    Boolean(item.pointRefunded) || numberOrZero(item.refundedPoints) > 0;

  if (COMPLETED_STATUSES.has(status)) {
    return {
      label: "분석 완료",
      description: "결과가 정상적으로 저장되었습니다.",
      tone: "success",
    };
  }
  if (PROCESSING_STATUSES.has(status)) {
    return {
      label: "분석 중",
      description: "결과를 생성하고 있습니다.",
      tone: "processing",
    };
  }
  if (status === "FAILED" && refunded) {
    return {
      label: "분석 실패",
      description: "전액 환불 완료",
      tone: "failed",
    };
  }
  if (status === "FAILED") {
    return {
      label: "환불 처리 중",
      description: "차감 Point를 반환하고 있습니다.",
      tone: "pending",
    };
  }

  return {
    label: "이용 내역",
    description: "Point 사용 기록",
    tone: "unknown",
  };
}

export function toAiPointUsageRow(item = {}) {
  const result = getAiUsageResultDisplay(item);
  const charged = Math.abs(numberOrZero(item.chargedPoints));
  const refunded = Math.abs(numberOrZero(item.refundedPoints));
  const netChange = numberOrZero(item.netPointChange);

  return {
    requestedAt: formatNumericDateTime(item.requestedAt),
    feature: item.feature || "AI 서비스",
    reason: item.reason || "AI 서비스 이용",
    referenceType: item.referenceType || "",
    referenceId: item.referenceId ?? null,
    resultStatus: item.resultStatus || "UNKNOWN",
    result,
    chargedPoints: charged,
    refundedPoints: refunded,
    pointRefunded: Boolean(item.pointRefunded),
    pointSummary:
      refunded > 0
        ? `${formatPoint(charged)} 차감 후 전액 환불`
        : formatSignedPoint(netChange || -charged),
    netPointChange: formatSignedPoint(netChange),
    balanceAfter: formatPoint(numberOrZero(item.balanceAfter)),
    detailAvailable: Boolean(item.detailAvailable),
  };
}
