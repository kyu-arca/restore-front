import apiClient from "../../common/apiClient";
import { canUseResourceApi, createResourceApi } from "../../common/resourceApi";
import { diagnosisSummary } from "./aiDiagnosisMockData";

const BASE_PATH = "/ai-diagnosis";
const DIAGNOSIS_REQUEST_PATH = "/diagnoses";
const AI_DIAGNOSIS_DEV_CONTEXT = {
  skipAuth: true,
  skipAuthRefresh: true,
  skipCsrf: true,
};

const MOCK_STEPS = [
  "COLLECTING_DATA",
  "BUILDING_PROMPT",
  "CALLING_LLM",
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

function getMockDiagnosisId(diagnosisId) {
  return Number(diagnosisId || diagnosisSummary.diagnosis_id || 1);
}

function createMockDiagnosisResponse(payload) {
  return {
    diagnosisId: `MOCK-DIAG-${Date.now()}`,
    status: "PROCESSING",
    step: "COLLECTING_DATA",
    message: "mock 진단 요청이 생성되었습니다.",
    request: payload,
  };
}

function getMockDiagnosisStatus(diagnosisId) {
  const elapsedMs = getMockElapsedMs(diagnosisId);
  const stepIndex = Math.min(MOCK_STEPS.length - 1, Math.floor(elapsedMs / 3000));

  if (elapsedMs >= 12000) {
    return {
      diagnosisId,
      status: "COMPLETED",
      step: "COMPLETED",
      message: "mock 진단이 완료되었습니다.",
    };
  }

  return {
    diagnosisId,
    status: "PROCESSING",
    step: MOCK_STEPS[stepIndex],
    message: "AI 진단 및 계획을 생성하고 있습니다.",
  };
}

function getMockDiagnosisResult(diagnosisId) {
  const id = getMockDiagnosisId(diagnosisId);
  return {
    diagnosisId: id,
    status: "COMPLETED",
    step: "COMPLETED",
    diagnosisName: diagnosisSummary.diagnosis_name,
    periodType: diagnosisSummary.period_type,
    startDate: diagnosisSummary.start_date,
    endDate: diagnosisSummary.end_date,
    purpose: diagnosisSummary.purpose,
    concern: diagnosisSummary.concern,
    salesTotal: diagnosisSummary.sales_total,
    expenseTotal: diagnosisSummary.expense_total,
    lossTotal: diagnosisSummary.loss_total,
    salesCount: diagnosisSummary.sales_count,
    expenseCount: diagnosisSummary.expense_count,
    lossCount: diagnosisSummary.loss_count,
    score: diagnosisSummary.score,
    oneLine: diagnosisSummary.one_line,
    summary: diagnosisSummary.summary,
    scoreNote: diagnosisSummary.score_note,
    checkNote: diagnosisSummary.check_note,
    promptVersion: "front-mock",
    metricJson: {},
    detailJson: {},
    rawJson: diagnosisSummary.raw_json,
    plans: [],
  };
}

export function canUseAiDiagnosisApi() {
  return canUseResourceApi();
}

export async function createDiagnosisRequest(payload) {
  if (!canUseAiDiagnosisApi()) {
    await sleep(250);
    return createMockDiagnosisResponse(payload);
  }

  return apiClient.post(DIAGNOSIS_REQUEST_PATH, payload, {
    context: AI_DIAGNOSIS_DEV_CONTEXT,
  });
}

export async function getDiagnosisStatus(diagnosisId) {
  if (!canUseAiDiagnosisApi()) {
    await sleep(250);
    return getMockDiagnosisStatus(diagnosisId);
  }

  return apiClient.get(`${DIAGNOSIS_REQUEST_PATH}/${diagnosisId}/status`, {
    context: AI_DIAGNOSIS_DEV_CONTEXT,
  });
}

export async function getDiagnosisResult(diagnosisId) {
  if (!canUseAiDiagnosisApi()) {
    await sleep(250);
    return getMockDiagnosisResult(diagnosisId);
  }

  return apiClient.get(`${DIAGNOSIS_REQUEST_PATH}/${diagnosisId}/result`, {
    context: AI_DIAGNOSIS_DEV_CONTEXT,
  });
}

export const aiDiagnosisApi = createResourceApi(BASE_PATH);

export default aiDiagnosisApi;
