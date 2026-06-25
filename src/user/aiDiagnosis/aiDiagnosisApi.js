import { canUseResourceApi, createResourceApi } from "../../common/resourceApi";

const BASE_PATH = "/ai-diagnosis";

export function canUseAiDiagnosisApi() {
  return canUseResourceApi();
}

export const aiDiagnosisApi = createResourceApi(BASE_PATH);

export default aiDiagnosisApi;

