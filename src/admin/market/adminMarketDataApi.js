import apiClient, { isApiConnected } from "../../common/apiClient";

const BASE_PATH = "/admin/market-data";

export function canUseAdminMarketDataApi() {
  return isApiConnected();
}

export const adminMarketDataApi = {
  getStatus: () => apiClient.get(`${BASE_PATH}/status`, { timeout: 30000 }),
  getSyncStatus: () =>
    apiClient.get(`${BASE_PATH}/sync/status`, { timeout: 10000 }),
  syncLatest: () => apiClient.post(`${BASE_PATH}/sync/latest`),
  syncQuarter: ({ year, quarter }) =>
    apiClient.post(`${BASE_PATH}/sync`, {
      year: Number(year),
      quarter: Number(quarter),
    }),
  syncApi: ({ apiName, year, quarter }) =>
    apiClient.post(`${BASE_PATH}/sync/api`, {
      apiName,
      year: Number(year),
      quarter: Number(quarter),
    }),
};

export default adminMarketDataApi;
