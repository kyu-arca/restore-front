import { canUseResourceApi, createResourceApi } from "../../common/resourceApi";

const BASE_PATH = "/ledger";

export function canUseLedgerApi() {
  return canUseResourceApi();
}

export const ledgerApi = createResourceApi(BASE_PATH);

export default ledgerApi;

