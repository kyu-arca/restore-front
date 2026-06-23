import { canUseResourceApi, createResourceApi } from "../../common/resourceApi";

const BASE_PATH = "/benefit";

export function canUseBenefitApi() {
  return canUseResourceApi();
}

export const benefitApi = createResourceApi(BASE_PATH);

export default benefitApi;

