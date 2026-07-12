import apiClient from "../../common/apiClient";
import { canUseResourceApi, createResourceApi } from "../../common/resourceApi";

const BASE_PATH = "/ai-diagnosis";
const DIAGNOSIS_REQUEST_PATH = "/diagnoses";

export function canUseAiDiagnosisApi() {
  return canUseResourceApi();
}

function assertAiDiagnosisApiAvailable() {
  if (!canUseAiDiagnosisApi()) {
    throw new Error("AI_DIAGNOSIS_API_UNAVAILABLE");
  }
}

export async function getDiagnosisRequestOptions() {
  assertAiDiagnosisApiAvailable();
  return apiClient.get(`${DIAGNOSIS_REQUEST_PATH}/request-options`);
}

export async function createDiagnosisRequest(payload) {
  assertAiDiagnosisApiAvailable();
  return apiClient.post(DIAGNOSIS_REQUEST_PATH, payload);
}

export async function getDiagnosisStatus(diagnosisId) {
  assertAiDiagnosisApiAvailable();
  return apiClient.get(`${DIAGNOSIS_REQUEST_PATH}/${diagnosisId}/status`);
}

export async function getDiagnosisResult(diagnosisId) {
  assertAiDiagnosisApiAvailable();
  return apiClient.get(`${DIAGNOSIS_REQUEST_PATH}/${diagnosisId}/result`);
}

export async function getDiagnosisHistory(params = {}) {
  assertAiDiagnosisApiAvailable();
  return apiClient.get(DIAGNOSIS_REQUEST_PATH, { params });
}

export const aiDiagnosisApi = createResourceApi(BASE_PATH);

export default aiDiagnosisApi;
