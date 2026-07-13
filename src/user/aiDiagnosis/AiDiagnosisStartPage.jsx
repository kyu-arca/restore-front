import { useEffect, useState } from "react";
import DateField from "../../atoms/DateField";
import { readApiErrorMessage } from "../../common/apiErrorUtils";
import { writeJsonStorage, writeStorage } from "../../common/storage";
import {
  createDiagnosisRequest,
  getDiagnosisRequestOptions,
} from "./aiDiagnosisApi";
import { resolveBusinessId } from "../common/resolveBusinessId";
import {
  DIAGNOSIS_JOB_STORAGE_KEY,
  LAST_DIAGNOSIS_ID_STORAGE_KEY,
} from "./diagnosisStorage";
import {
  buildDiagnosisPurposeText,
  DIAGNOSIS_PERIOD_TYPE_BY_LABEL,
  DIAGNOSIS_PURPOSE_OPTIONS,
  formatDiagnosisDateRange,
  getDiagnosisAnalysisRange,
  normalizeDiagnosisPurposeSelection,
} from "./diagnosisDisplayUtils";

const DEFAULT_PERIOD_LABELS = [
  "최근 1개월",
  "최근 3개월",
  "최근 6개월",
  "최근 12개월",
  "직접 설정",
];

function sanitizeDiagnosisCreateMessage(message) {
  const text = String(message || "").trim();
  if (!text || text === "요완") return "AI 진단 요청이 접수되었습니다.";
  return text;
}

function formatPoint(value) {
  if (value === null || value === undefined || value === "") return "확인 중";
  const amount = Number(value);
  return Number.isFinite(amount)
    ? `${amount.toLocaleString("ko-KR")}P`
    : "확인 중";
}

function parseDateParts(value) {
  const match = String(value || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  return {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
  };
}

function addMonthsClamped(value, months) {
  const parts = parseDateParts(value);
  if (!parts || !Number.isInteger(months)) return "";

  const targetMonthStart = new Date(
    Date.UTC(parts.year, parts.month - 1 + months, 1),
  );
  const targetYear = targetMonthStart.getUTCFullYear();
  const targetMonth = targetMonthStart.getUTCMonth();
  const lastDay = new Date(
    Date.UTC(targetYear, targetMonth + 1, 0),
  ).getUTCDate();
  const targetDay = Math.min(parts.day, lastDay);

  return [
    targetYear,
    String(targetMonth + 1).padStart(2, "0"),
    String(targetDay).padStart(2, "0"),
  ].join("-");
}

function findProductForSelection(products, periodLabel, analysisRange) {
  if (!Array.isArray(products) || !products.length) return null;

  if (periodLabel !== "직접 설정") {
    const periodType = DIAGNOSIS_PERIOD_TYPE_BY_LABEL[periodLabel];
    return (
      products.find((product) => product.periodType === periodType) || null
    );
  }

  if (
    !analysisRange.startDate ||
    !analysisRange.endDate ||
    analysisRange.endDate < analysisRange.startDate
  ) {
    return null;
  }

  return (
    [...products]
      .sort(
        (left, right) => Number(left.months || 0) - Number(right.months || 0),
      )
      .find((product) => {
        const upperExclusive = addMonthsClamped(
          analysisRange.startDate,
          Number(product.months),
        );
        return upperExclusive && analysisRange.endDate < upperExclusive;
      }) || null
  );
}

function normalizeRequestOptions(response) {
  const products = Array.isArray(response?.products)
    ? response.products
        .map((product) => ({
          periodType: product?.periodType ?? product?.period_type ?? "",
          productName: product?.productName ?? product?.product_name ?? "",
          periodLabel: product?.periodLabel ?? product?.period_label ?? "",
          months: product?.months ?? null,
          price: product?.price ?? null,
          description: product?.description ?? "",
        }))
        .filter((product) => product.periodType && product.periodLabel)
    : [];

  return {
    pointBalance: response?.pointBalance ?? response?.point_balance ?? null,
    maxCustomMonths:
      response?.maxCustomMonths ?? response?.max_custom_months ?? null,
    products,
  };
}

function toDiagnosisRequestErrorMessage(message) {
  const text = String(message || "").trim();
  if (text === "Insufficient point balance.") {
    return "보유 포인트가 부족합니다.";
  }
  if (text.includes("already 진행") || text.includes("이미 진행 중")) {
    return "동일한 조건의 AI 진단 요청이 이미 진행 중입니다.";
  }
  if (/[가-힣]/.test(text)) return text;
  return "AI 진단 요청에 실패했습니다. 잠시 후 다시 시도해 주세요.";
}

function toDiagnosisRequestOptionsErrorMessage(message) {
  const text = String(message || "").trim();
  if (text === "Member not found." || /unauthorized/i.test(text)) {
    return "회원 정보를 확인할 수 없습니다. 다시 로그인해 주세요.";
  }
  if (/[가-힣]/.test(text)) return text;
  return "진단 상품과 보유 포인트를 불러오지 못했습니다.";
}

export default function DiagnosisStartScreen({ ctx }) {
  const {
    FooterActions,
    InfoTable,
    Screen,
    activeBusiness,
    business,
    businesses,
    diagnosisConcern,
    diagnosisCustomPeriod,
    diagnosisPeriod,
    diagnosisPurpose,
    diagnosisReady,
    go,
    goPosUpload,
    goSalesInput,
    page,
    selectedBusinessId,
    setCurrentDiagnosisJob,
    setDiagnosisConcern,
    setDiagnosisCustomPeriod,
    setDiagnosisPeriod,
    setDiagnosisPurpose,
    setDiagnosisReady,
    setDiagnosisRequested,
    setSelectedHistoryDiagnosis,
    showMessage,
  } = ctx;

  const [requesting, setRequesting] = useState(false);
  const [requestOptionsVersion, setRequestOptionsVersion] = useState(0);
  const [requestOptionsState, setRequestOptionsState] = useState({
    loading: false,
    data: null,
    errorMessage: "",
  });

  const selectedBusiness =
    businesses.find((item) => item.id === selectedBusinessId) ||
    activeBusiness ||
    business;
  const resolvedBusinessId = resolveBusinessId(
    selectedBusiness?.businessId,
    selectedBusiness?.id,
    selectedBusinessId,
  );
  const selectedPurposes = normalizeDiagnosisPurposeSelection(diagnosisPurpose);
  const analysisRange = getDiagnosisAnalysisRange(
    diagnosisPeriod,
    diagnosisCustomPeriod,
  );
  const analysisPeriodText = formatDiagnosisDateRange(analysisRange);
  const requestOptions = requestOptionsState.data;
  const products = requestOptions?.products || [];
  const periodLabels = products.length
    ? [
        ...new Set([
          ...products.map((product) => product.periodLabel),
          "직접 설정",
        ]),
      ]
    : DEFAULT_PERIOD_LABELS;
  const selectedProduct = findProductForSelection(
    products,
    diagnosisPeriod,
    analysisRange,
  );
  const pointBalance =
    requestOptions?.pointBalance === null ||
    requestOptions?.pointBalance === undefined
      ? Number.NaN
      : Number(requestOptions.pointBalance);
  const pointCost =
    selectedProduct?.price === null || selectedProduct?.price === undefined
      ? Number.NaN
      : Number(selectedProduct.price);
  const hasPointBalance = Number.isFinite(pointBalance);
  const hasPointCost = Number.isFinite(pointCost);
  const remainingPoint =
    hasPointBalance && hasPointCost ? pointBalance - pointCost : null;
  const insufficientPoint =
    hasPointBalance && hasPointCost && pointBalance < pointCost;
  const hasValidAnalysisRange = Boolean(
    analysisRange.startDate &&
    analysisRange.endDate &&
    analysisRange.startDate <= analysisRange.endDate,
  );
  const requestUnavailable =
    requestOptionsState.loading ||
    Boolean(requestOptionsState.errorMessage) ||
    !hasValidAnalysisRange ||
    !hasPointBalance ||
    !hasPointCost ||
    insufficientPoint;

  useEffect(() => {
    if (page !== "diagnosis-start") return undefined;

    let cancelled = false;
    const timerId = window.setTimeout(() => {
      if (cancelled) return;

      setRequestOptionsState({
        loading: true,
        data: null,
        errorMessage: "",
      });

      getDiagnosisRequestOptions()
        .then((response) => {
          if (cancelled) return;
          const normalized = normalizeRequestOptions(response);
          setRequestOptionsState({
            loading: false,
            data: normalized,
            errorMessage: normalized.products.length
              ? ""
              : "이용 가능한 진단 상품 정보를 찾지 못했습니다.",
          });
        })
        .catch(async (error) => {
          if (cancelled) return;
          const message = await readApiErrorMessage(
            error,
            "진단 상품과 보유 포인트를 불러오지 못했습니다.",
          );
          if (cancelled) return;
          setRequestOptionsState({
            loading: false,
            data: null,
            errorMessage: toDiagnosisRequestOptionsErrorMessage(message),
          });
        });
    }, 0);

    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
    };
  }, [page, requestOptionsVersion]);

  const handlePurposeToggle = (purpose) => {
    setDiagnosisPurpose((previous) => {
      if (purpose === "전체") return ["전체"];

      const current = normalizeDiagnosisPurposeSelection(previous).filter(
        (item) => item !== "전체",
      );
      if (current.includes(purpose)) {
        const next = current.filter((item) => item !== purpose);
        return next.length ? next : ["전체"];
      }
      return [...current, purpose];
    });
    setDiagnosisReady(false);
  };

  const buildPayload = () => ({
    businessId: resolvedBusinessId,
    periodType:
      DIAGNOSIS_PERIOD_TYPE_BY_LABEL[diagnosisPeriod] || "RECENT_3_MONTHS",
    startDate: analysisRange.startDate,
    endDate: analysisRange.endDate,
    purpose: buildDiagnosisPurposeText(selectedPurposes),
    concern: diagnosisConcern || "",
  });

  const buildRequestInfo = (payload) => ({
    ...payload,
    businessName:
      selectedBusiness?.name ||
      selectedBusiness?.businessName ||
      business?.name ||
      "선택한 사업장",
    periodLabel: diagnosisPeriod,
    periodDisplay: formatDiagnosisDateRange(payload),
    productName: selectedProduct?.productName || "",
    chargedPoints: hasPointCost ? pointCost : null,
  });

  const handleDiagnosisRequest = async () => {
    if (requesting || !diagnosisReady || requestUnavailable) return;

    const payload = buildPayload();

    if (!payload.startDate || !payload.endDate) {
      showMessage?.("분석 기간을 확인해 주세요.");
      return;
    }

    if (!resolvedBusinessId) {
      showMessage?.("AI 진단을 요청할 사업장을 먼저 선택해 주세요.");
      return;
    }

    setRequesting(true);

    try {
      const response = await createDiagnosisRequest(payload);
      const diagnosisId = response?.diagnosisId ?? response?.diagnosis_id;

      if (!diagnosisId) {
        throw new Error("DIAGNOSIS_CREATE_RESPONSE_MISSING_ID");
      }

      const remainingPoints =
        response?.remainingPoints ?? response?.remaining_points;
      if (
        remainingPoints !== null &&
        remainingPoints !== undefined &&
        Number.isFinite(Number(remainingPoints))
      ) {
        setRequestOptionsState((previous) => ({
          ...previous,
          data: previous.data
            ? { ...previous.data, pointBalance: Number(remainingPoints) }
            : previous.data,
        }));
      }

      const job = {
        diagnosisId,
        status: response?.status || "PROCESSING",
        step: response?.step || "COLLECTING_DATA",
        message: sanitizeDiagnosisCreateMessage(response?.message),
        request: buildRequestInfo(payload),
      };

      writeStorage(LAST_DIAGNOSIS_ID_STORAGE_KEY, String(diagnosisId));
      writeJsonStorage(DIAGNOSIS_JOB_STORAGE_KEY, job);
      setCurrentDiagnosisJob?.(job);
      setDiagnosisRequested(true);
      setSelectedHistoryDiagnosis(null);
      go("diagnosis-loading");
    } catch (error) {
      console.error("[re:store] diagnosis create failed", error);
      const message = await readApiErrorMessage(
        error,
        "AI 진단 요청에 실패했습니다. 잠시 후 다시 시도해 주세요.",
      );
      showMessage?.(toDiagnosisRequestErrorMessage(message));
    } finally {
      setRequesting(false);
    }
  };

  return (
    <>
      {page === "diagnosis-start" && (
        <Screen
          className="diagnosis-request-screen compact-one-page"
          title="AI 진단 요청"
          subtitle="분석 기간과 고민 내용을 바탕으로 현재 경영 상태를 진단합니다."
        >
          <div className="diagnosis-request-layout">
            <section className="card diagnosis-readiness-card">
              <div className="section-heading-row">
                <div>
                  <small>요청 전 확인</small>
                  <h3>선택 조건 확인</h3>
                </div>
                <span
                  className={`readiness-badge ${diagnosisReady ? "ready" : "pending"}`}
                >
                  {diagnosisReady ? "준비 완료" : "확인 전"}
                </span>
              </div>
              <p>
                선택한 기간과 진단 목적을 확인한 뒤 AI 진단을 준비합니다. 실제
                장부 데이터는 진단 생성 과정에서 함께 확인됩니다.
              </p>
              <InfoTable
                rows={[
                  [
                    "사업장",
                    selectedBusiness?.name || business?.name || "선택 필요",
                  ],
                  ["분석 기간", analysisPeriodText],
                  ["진단 목적", buildDiagnosisPurposeText(selectedPurposes)],
                  ["보유 Point", formatPoint(requestOptions?.pointBalance)],
                  ["차감 Point", formatPoint(selectedProduct?.price)],
                  [
                    "차감 후 예상",
                    remainingPoint === null
                      ? "확인 중"
                      : formatPoint(Math.max(remainingPoint, 0)),
                  ],
                  [
                    "확인 상태",
                    diagnosisReady ? "요청 가능" : "선택 조건 확인 필요",
                  ],
                ]}
              />
              {!diagnosisReady && (
                <div className="missing-data-actions compact">
                  <b>필요 시 데이터 보완</b>
                  <button type="button" onClick={goSalesInput}>
                    매출 입력
                  </button>
                  <button type="button" onClick={goPosUpload}>
                    POS 매출 파일 업로드
                  </button>
                  <button type="button" onClick={() => go("expense-input")}>
                    지출 입력
                  </button>
                  <button type="button" onClick={() => go("product-list")}>
                    상품 원가
                  </button>
                </div>
              )}
              <button
                className="primary full-width-button"
                type="button"
                disabled={requestUnavailable || !resolvedBusinessId}
                onClick={() => setDiagnosisReady(true)}
              >
                선택 조건 확인
              </button>
            </section>

            <section className="card diagnosis-condition-card">
              <div className="section-heading-row">
                <div>
                  <small>요청 조건</small>
                  <h3>진단 요청 조건</h3>
                </div>
                <span className="tag green">{diagnosisPeriod}</span>
              </div>
              <div className="diagnosis-request-block">
                <label className="label">분석 기간</label>
                <div className="chip-row diagnosis-period-chips spacious selection-chip-row">
                  {periodLabels.map((period) => (
                    <button
                      key={period}
                      type="button"
                      aria-pressed={diagnosisPeriod === period}
                      className={`chip ${diagnosisPeriod === period ? "active" : ""}`}
                      onClick={() => {
                        setDiagnosisPeriod(period);
                        setDiagnosisReady(false);
                      }}
                    >
                      {period}
                    </button>
                  ))}
                </div>
                <p className="selection-state-text">
                  <b>선택된 기간</b>
                  <span>{diagnosisPeriod}</span>
                </p>
                {diagnosisPeriod === "직접 설정" && (
                  <div className="form-grid compact-date-range">
                    <DateField
                      label="시작일"
                      value={diagnosisCustomPeriod.start}
                      onChange={(value) => {
                        setDiagnosisCustomPeriod((previous) => ({
                          ...previous,
                          start: value,
                        }));
                        setDiagnosisReady(false);
                      }}
                    />
                    <DateField
                      label="종료일"
                      value={diagnosisCustomPeriod.end}
                      min={diagnosisCustomPeriod.start}
                      onChange={(value) => {
                        setDiagnosisCustomPeriod((previous) => ({
                          ...previous,
                          end: value,
                        }));
                        setDiagnosisReady(false);
                      }}
                    />
                  </div>
                )}
                <div className="diagnosis-period-preview compact readable">
                  <span>
                    <small>분석 기간</small>
                    <b>{analysisPeriodText}</b>
                  </span>
                  <span>
                    <small>장부 데이터</small>
                    <b>진단 생성 과정에서 확인됩니다.</b>
                  </span>
                  <span>
                    <small>분석 기준</small>
                    <b>실제 등록된 데이터를 기준으로 분석합니다.</b>
                  </span>
                </div>

                <div className="diagnosis-point-summary">
                  <span>
                    <small>선택 상품</small>
                    <b>
                      {selectedProduct?.productName || "기간을 확인해 주세요."}
                    </b>
                  </span>
                  <span>
                    <small>차감 예정</small>
                    <b>{formatPoint(selectedProduct?.price)}</b>
                  </span>
                  <span>
                    <small>보유 Point</small>
                    <b>{formatPoint(requestOptions?.pointBalance)}</b>
                  </span>
                </div>

                {requestOptionsState.loading && (
                  <p className="diagnosis-request-option-message">
                    진단 상품과 보유 포인트를 확인하고 있습니다.
                  </p>
                )}
                {requestOptionsState.errorMessage && (
                  <div className="diagnosis-request-option-error">
                    <p>{requestOptionsState.errorMessage}</p>
                    <button
                      className="ghost small"
                      type="button"
                      onClick={() =>
                        setRequestOptionsVersion((previous) => previous + 1)
                      }
                    >
                      다시 불러오기
                    </button>
                  </div>
                )}
                {!requestOptionsState.loading &&
                  !requestOptionsState.errorMessage &&
                  diagnosisPeriod === "직접 설정" &&
                  !hasValidAnalysisRange && (
                    <p className="diagnosis-request-option-error-text">
                      시작일과 종료일을 올바른 순서로 선택해 주세요.
                    </p>
                  )}
                {!requestOptionsState.loading &&
                  !requestOptionsState.errorMessage &&
                  diagnosisPeriod === "직접 설정" &&
                  hasValidAnalysisRange &&
                  !selectedProduct && (
                    <p className="diagnosis-request-option-error-text">
                      직접 설정 기간은 최대{" "}
                      {requestOptions?.maxCustomMonths || 12}개월이며, 선택
                      기간에 맞는 진단 상품을 확인해 주세요.
                    </p>
                  )}
                {insufficientPoint && (
                  <p className="diagnosis-request-option-error-text">
                    보유 포인트가 부족합니다. 포인트를 충전한 뒤 다시 요청해
                    주세요.
                  </p>
                )}
              </div>

              <div className="diagnosis-request-block">
                <label className="label">진단 목적</label>
                <div className="chip-row purpose-chip-row spacious selectable-purpose-row selection-chip-row">
                  {DIAGNOSIS_PURPOSE_OPTIONS.map((purpose) => (
                    <button
                      key={purpose}
                      type="button"
                      aria-pressed={selectedPurposes.includes(purpose)}
                      className={`chip ${selectedPurposes.includes(purpose) ? "active" : ""}`}
                      onClick={() => handlePurposeToggle(purpose)}
                    >
                      {purpose}
                    </button>
                  ))}
                </div>
                <p className="selection-state-text">
                  <b>선택된 목적</b>
                  <span>{buildDiagnosisPurposeText(selectedPurposes)}</span>
                </p>
              </div>

              <div className="diagnosis-request-block">
                <label className="label">추가 고민</label>
                <textarea
                  className="diagnosis-note-input"
                  value={diagnosisConcern}
                  onChange={(event) => {
                    setDiagnosisConcern(event.target.value);
                    setDiagnosisReady(false);
                  }}
                  placeholder="현재 고민이나 확인하고 싶은 내용을 입력하세요. 예: 최근 매출이 줄고 원재료비가 올라 걱정됩니다."
                />
              </div>
            </section>
          </div>

          <FooterActions>
            <button
              className="ghost"
              type="button"
              onClick={() => go("dashboard")}
            >
              취소
            </button>
            <button
              className="primary"
              type="button"
              disabled={!diagnosisReady || requesting || requestUnavailable}
              onClick={handleDiagnosisRequest}
            >
              {requesting ? "요청 중" : "AI 진단 요청"}
            </button>
          </FooterActions>
        </Screen>
      )}
    </>
  );
}
