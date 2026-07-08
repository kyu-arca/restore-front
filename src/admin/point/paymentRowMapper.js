import {
  formatPaymentMethod,
  formatPaymentStatus,
  formatNumericDateTime,
  formatSignedPoint,
  formatWon,
} from "../../common/format.js";

export function toPaymentRow(item) {
  return {
    at: formatNumericDateTime(item.paidAt || item.cancelledAt),
    member: item.member || item.memberEmail || "-",
    business: "-",
    method: formatPaymentMethod(item),
    amount: formatWon(Number(item.totalAmount) || 0),
    points: formatSignedPoint(item.pointAmount),
    status: formatPaymentStatus(item.status),
    orderId: item.paymentId || "-",
    receiptUrl: item.receiptUrl,
  };
}
