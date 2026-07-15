import apiClient, { isApiConnected } from "../../common/apiClient.js";
import {
  normalizePageResponse,
  toSpringPageParams,
} from "../../common/pageResponse";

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
  const getHistoriesPage = async (params = {}) =>
    normalizePageResponse(
      await client.get(`${BASE_PATH}/histories`, {
        params: toSpringPageParams(params),
      }),
    );
  const getAiUsagesPage = async (params = {}) =>
    normalizePageResponse(
      await client.get(`${BASE_PATH}/ai-usages`, {
        params: toSpringPageParams(params),
      }),
    );
  const getPaymentsPage = async (params = {}) =>
    normalizePageResponse(
      await client.get(`${BASE_PATH}/payments`, {
        params: toSpringPageParams(params),
      }),
    );

  return {
    getBalance: () => client.get(`${BASE_PATH}/balance`),
    getAiUsagesPage,
    getAiUsages: async (params = {}) => (await getAiUsagesPage(params)).items,
    getHistoriesPage,
    getHistories: async (params = {}) => (await getHistoriesPage(params)).items,
    getPaymentsPage,
    getPayments: async (params = {}) => (await getPaymentsPage(params)).items,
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
