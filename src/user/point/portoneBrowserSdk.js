import PortOne from "@portone/browser-sdk/v2";

function buildCustomer(customer) {
  if (!customer || typeof customer !== "object") return undefined;

  const normalized = Object.fromEntries(
    Object.entries({
      fullName: customer.fullName,
    }).filter(
      ([, value]) => value !== undefined && value !== null && value !== "",
    ),
  );

  return Object.keys(normalized).length > 0 ? normalized : undefined;
}

export function buildPortOnePaymentRequest(paymentRequest) {
  return Object.fromEntries(
    Object.entries({
      currency: paymentRequest?.currency,
      orderName: paymentRequest?.orderName,
      paymentId: paymentRequest?.paymentId,
      payMethod: paymentRequest?.payMethod,
      storeId: paymentRequest?.storeId,
      totalAmount: paymentRequest?.totalAmount,
      channelKey: paymentRequest?.channelKey,
      channelGroupId: paymentRequest?.channelGroupId,
      bypass: paymentRequest?.bypass,
      customer: buildCustomer(paymentRequest?.customer),
      products: paymentRequest?.products,
      productType: paymentRequest?.productType,
      redirectUrl: paymentRequest?.redirectUrl,
    }).filter(
      ([, value]) => value !== undefined && value !== null && value !== "",
    ),
  );
}

export async function requestPortOnePayment(
  paymentRequest,
  { requestPayment = PortOne.requestPayment } = {},
) {
  return requestPayment(buildPortOnePaymentRequest(paymentRequest));
}
