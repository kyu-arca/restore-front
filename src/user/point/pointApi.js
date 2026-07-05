import apiClient, { isApiConnected } from "../../common/apiClient.js";

const BASE_PATH = "/point";

export function canUsePointApi() {
  return isApiConnected();
}

export function createPointApi(client = apiClient) {
  return {
    getBalance: () => client.get(`${BASE_PATH}/balance`),
    getHistories: () => client.get(`${BASE_PATH}/histories`),
    getPayments: () => client.get(`${BASE_PATH}/payments`),
    preparePayment: (amount) =>
      client.post(`${BASE_PATH}/payments/prepare`, { amount }),
    completePayment: (paymentId) =>
      client.post(`${BASE_PATH}/payments/complete`, { paymentId }),
    refundPayment: (paymentId, reason) =>
      client.post(`${BASE_PATH}/payments/${paymentId}/refund`, { reason }),
  };
}

export const pointApi = createPointApi();

export default pointApi;
