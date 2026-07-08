import {
  formatPaymentMethod,
  formatPaymentStatus,
  formatNumericDateTime,
  formatSignedPoint,
  formatWon,
} from "../../common/format.js";

export function toPaymentRow(row) {
  return {
    at: formatNumericDateTime(row.paidAt || row.cancelledAt),
    method: formatPaymentMethod(row),
    amount: formatWon(Number(row.totalAmount || 0)),
    points: formatSignedPoint(Number(row.pointAmount || 0)),
    status: formatPaymentStatus(row.statusCode || row.status),
    orderId: row.paymentId,
    pointsUnused: Boolean(row.refundAvailable),
    receiptUrl: row.receiptUrl,
  };
}
