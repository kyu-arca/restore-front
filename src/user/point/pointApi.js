import apiClient, { isApiConnected } from "../../common/apiClient.js";

const BASE_PATH = "/point";

export function canUsePointApi() {
  return isApiConnected();
}

export function buildPointPaymentCompleteBody(paymentResult) {
  if (!paymentResult || typeof paymentResult !== "object") {
    throw new Error("PortOne payment response is required.");
  }
  if (!paymentResult.paymentId) {
    throw new Error("PortOne payment response paymentId is required.");
  }

  return {
    paymentId: paymentResult.paymentId,
  };
}

export function createPointApi(client = apiClient) {
  return {
    getBalance: () => client.get(`${BASE_PATH}/balance`),
    getHistories: () => client.get(`${BASE_PATH}/histories`),
    getPayments: () => client.get(`${BASE_PATH}/payments`),
    preparePayment: (amount) =>
      client.post(`${BASE_PATH}/payments/prepare`, { amount }),
    completePayment: (paymentResult) =>
      client.post(
        `${BASE_PATH}/payments/complete`,
        buildPointPaymentCompleteBody(paymentResult),
      ),
    refundPayment: (paymentId, reason) =>
      client.post(`${BASE_PATH}/payments/${paymentId}/refund`, { reason }),
  };
}

const pointApi = createPointApi();

export default pointApi;
