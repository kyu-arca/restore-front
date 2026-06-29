import apiClient from "../../common/apiClient";
import { canUseResourceApi, createResourceApi } from "../../common/resourceApi";

const BASE_PATH = "/ai-diagnosis";
const DIAGNOSIS_REQUEST_PATH = "/api/diagnoses";

const MOCK_STEPS = [
  "COLLECTING_DATA",
  "BUILDING_PROMPT",
  "CALLING_LLM",
  "PARSING_RESULT",
  "SAVING_RESULT",
];

function sleep(ms) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function getMockElapsedMs(id) {
  const timestamp = Number(String(id || "").replace(/\D/g, "").slice(-13));
  if (!Number.isFinite(timestamp) || timestamp <= 0) return 0;
  return Date.now() - timestamp;
}

function createMockDiagnosisResponse() {
  return {
    diagnosisId: `MOCK-DIAG-${Date.now()}`,
    status: "PROCESSING",
    step: "COLLECTING_DATA",
    message: "AI 진단 요청이 접수되었습니다. 실제 API 연결 전 임시 로딩으로 동작합니다.",
  };
}

function getMockDiagnosisStatus(id) {
  const elapsedMs = getMockElapsedMs(id);
  const stepIndex = Math.min(MOCK_STEPS.length - 1, Math.floor(elapsedMs / 3000));

  if (elapsedMs >= 15000) {
    return {
      diagnosisId: id,
      status: "COMPLETED",
      step: "SAVING_RESULT",
      message: "AI 진단 및 계획 생성이 완료되었습니다.",
    };
  }

  return {
    diagnosisId: id,
    status: "PROCESSING",
    step: MOCK_STEPS[stepIndex],
    message: "AI 진단 및 계획을 생성하고 있습니다.",
  };
}

export function canUseAiDiagnosisApi() {
  return canUseResourceApi();
}

export async function createDiagnosisRequest(payload) {
  if (!canUseAiDiagnosisApi()) {
    await sleep(400);
    return createMockDiagnosisResponse(payload);
  }

  return apiClient.post(DIAGNOSIS_REQUEST_PATH, payload);
}

export async function getDiagnosisRequestStatus(diagnosisId) {
  if (!canUseAiDiagnosisApi()) {
    await sleep(250);
    return getMockDiagnosisStatus(diagnosisId);
  }

  return apiClient.get(`${DIAGNOSIS_REQUEST_PATH}/${diagnosisId}/status`);
}

export const aiDiagnosisApi = createResourceApi(BASE_PATH);

export default aiDiagnosisApi;
