const FAILURE_MESSAGES = {
  LLM_RATE_LIMITED:
    "현재 AI 요청이 많아 처리를 완료하지 못했습니다. 잠시 후 다시 시도해 주세요.",
  LLM_OVERLOADED:
    "현재 AI 서버가 혼잡해 처리를 완료하지 못했습니다. 잠시 후 다시 시도해 주세요.",
  LLM_TIMEOUT:
    "AI 응답 시간이 초과되어 처리를 완료하지 못했습니다. 잠시 후 다시 시도해 주세요.",
  PYTHON_UNAVAILABLE:
    "AI 분석 서버에 일시적으로 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.",
  LLM_UNKNOWN_PRODUCT:
    "AI가 등록된 상품 기준에 맞는 결과를 만들지 못했습니다. Point 차감 없이 다시 요청할 수 있습니다.",
  LLM_INVALID_JSON:
    "AI 응답 형식이 올바르지 않아 결과를 저장하지 못했습니다. 다시 요청해 주세요.",
  LLM_INVALID_RESPONSE:
    "AI 응답을 서비스 화면에 맞게 정리하지 못했습니다. 다시 요청해 주세요.",
  REQUEST_DATA_INVALID:
    "선택한 기간에 분석 가능한 데이터가 부족하거나 요청 조건이 올바르지 않습니다.",
  RESULT_SAVE_FAILED:
    "AI 결과는 생성됐지만 저장 중 오류가 발생했습니다. Point 환불 상태를 확인해 주세요.",
  PROCESS_INTERRUPTED:
    "서버 처리 중 요청이 중단되었습니다. Point 환불 상태를 확인한 뒤 다시 요청해 주세요.",
  INTERNAL_ERROR:
    "처리 중 일시적인 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.",
};

const TECHNICAL_MESSAGE_PATTERNS = [
  /502\s*Bad\s*Gateway/i,
  /503\s*Service\s*Unavailable/i,
  /504\s*Gateway\s*Timeout/i,
  /Gemini\s+(diagnosis|performance)\s+failed/i,
  /ValueError:/i,
  /ResponseStatusException/i,
  /WebClientResponseException/i,
  /Python\s+(diagnosis|performance)\s+API/i,
  /java\.[a-z.]+Exception/i,
  /Traceback\s*\(/i,
  /related_product_id/i,
  /tracking_metric/i,
];

export function normalizeFailureCode(value) {
  return String(value || "")
    .trim()
    .toUpperCase();
}

export function isRetryingAiJob(step, status) {
  const normalizedStep = String(step || "")
    .trim()
    .toUpperCase();
  const normalizedStatus = String(status || "")
    .trim()
    .toUpperCase();
  return normalizedStatus === "PROCESSING" && normalizedStep === "RETRYING_LLM";
}

export function sanitizeAiJobMessage({
  message,
  failureCode,
  fallback = "AI 요청을 처리하고 있습니다.",
}) {
  const code = normalizeFailureCode(failureCode);
  const rawMessage = String(message || "").trim();

  if (code && FAILURE_MESSAGES[code] && !rawMessage) {
    return FAILURE_MESSAGES[code];
  }

  if (
    !rawMessage ||
    TECHNICAL_MESSAGE_PATTERNS.some((pattern) => pattern.test(rawMessage))
  ) {
    return FAILURE_MESSAGES[code] || fallback;
  }

  return rawMessage;
}

export function getRetryProgressText(retryCount, maxRetries) {
  const current = Number(retryCount);
  const maximum = Number(maxRetries);
  if (!Number.isFinite(current) || !Number.isFinite(maximum) || maximum <= 0) {
    return "자동 재시도 중";
  }
  return `자동 재시도 중 (${Math.max(current, 1)}/${maximum})`;
}

export function canRetryAiJob(retryable) {
  return retryable !== false;
}
