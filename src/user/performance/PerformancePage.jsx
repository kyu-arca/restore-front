import { useEffect, useMemo, useRef, useState } from "react";
import { writeJsonStorage } from "../../common/storage";
import { toContentArray } from "../../common/apiResponseMapper";
import { readApiErrorMessage } from "../../common/apiErrorUtils";
import {
  createPerformanceTrackingRequest,
  getAvailablePerformancePlans,
  getPerformanceTrackingHistory,
  getPerformanceTrackingRequestOptions,
} from "./performanceApi";
import { resolveBusinessId } from "../common/resolveBusinessId";
import OwnerModalPortal from "../common/OwnerModalPortal";
import {
  PERFORMANCE_JOB_STORAGE_KEY,
  getJudgementLabel,
  getPlanStatusClass,
  getReadableTrackingStatus,
} from "./performanceConstants";
import {
  canTrackPerformance,
  canViewPerformanceResult,
  getCandidateButton,
  getLatestTrackingPeriod,
  getPerformanceDiagnosisName,
  getPerformancePlanId,
  getPerformancePlanName,
  getPerformanceResultId,
  getSelectableEndMonth,
  getSelectableStartMonth,
  getTaskSummary,
  getTrackablePeriod,
  getTrackingCount,
  getTrackingMetricNames,
  getTrackingStatusLabel,
  hasTrackedPeriod,
  normalizePerformanceCreateResponse,
  normalizePerformanceRequestOptions,
  resolvePerformancePriceQuote,
  valueOf,
} from "./performanceApiMapper";

function normalizeBusinessId(...values) {
  return resolveBusinessId(...values);
}

function normalizeMonth(value) {
  const match = String(value || "").match(/\d{4}[-.]\d{2}/);
  return match ? match[0].replace(".", "-") : "";
}

function getMonthLastDate(year, month) {
  return new Date(year, month, 0).getDate();
}

function monthToStartDate(monthValue) {
  return monthValue ? `${monthValue}-01` : null;
}

function monthToEndDate(monthValue) {
  if (!monthValue) return null;
  const [year, month] = monthValue.split("-").map(Number);
  const lastDate = getMonthLastDate(year, month);
  return `${monthValue}-${String(lastDate).padStart(2, "0")}`;
}

function monthCount(startMonth, endMonth) {
  if (!startMonth || !endMonth) return 0;
  const [startYear, startValue] = startMonth.split("-").map(Number);
  const [endYear, endValue] = endMonth.split("-").map(Number);
  return (endYear - startYear) * 12 + endValue - startValue + 1;
}

function formatPoint(value) {
  if (
    value === null ||
    value === undefined ||
    !Number.isFinite(Number(value))
  ) {
    return "-";
  }
  return `${Number(value).toLocaleString("ko-KR")}P`;
}

function resolveSelectableRange(candidate = {}) {
  const explicitStart = normalizeMonth(getSelectableStartMonth(candidate));
  const explicitEnd = normalizeMonth(getSelectableEndMonth(candidate));
  if (explicitStart && explicitEnd) {
    return { minMonth: explicitStart, maxMonth: explicitEnd };
  }

  const matches =
    String(getTrackablePeriod(candidate)).match(/\d{4}[.-]\d{2}/g) || [];
  return {
    minMonth: normalizeMonth(matches[0]),
    maxMonth: normalizeMonth(matches[matches.length - 1]),
  };
}

function addMonths(monthValue, amount) {
  if (!monthValue) return "";
  const [year, month] = monthValue.split("-").map(Number);
  const date = new Date(year, month - 1 + amount, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function resolveDefaultTrackingRange(candidate = {}, maxMonths = 12) {
  const { minMonth, maxMonth } = resolveSelectableRange(candidate);
  if (!minMonth || !maxMonth) return { startMonth: "", endMonth: "" };

  const cappedEndMonth =
    monthCount(minMonth, maxMonth) > maxMonths
      ? addMonths(minMonth, maxMonths - 1)
      : maxMonth;

  if (!hasTrackedPeriod(candidate, minMonth, cappedEndMonth)) {
    return { startMonth: minMonth, endMonth: cappedEndMonth };
  }
  if (!hasTrackedPeriod(candidate, maxMonth, maxMonth)) {
    return { startMonth: maxMonth, endMonth: maxMonth };
  }

  for (
    let endMonth = cappedEndMonth;
    endMonth >= minMonth;
    endMonth = addMonths(endMonth, -1)
  ) {
    for (
      let startMonth = minMonth;
      startMonth <= endMonth;
      startMonth = addMonths(startMonth, 1)
    ) {
      if (!hasTrackedPeriod(candidate, startMonth, endMonth)) {
        return { startMonth, endMonth };
      }
    }
  }

  return { startMonth: minMonth, endMonth: cappedEndMonth };
}

function validateSelectedPeriod(
  candidate,
  startMonth,
  endMonth,
  maxMonths = 12,
) {
  if (!startMonth || !endMonth)
    return "성과를 확인할 시작 월과 종료 월을 선택해 주세요.";
  if (startMonth > endMonth) return "종료 월은 시작 월보다 빠를 수 없습니다.";

  const { minMonth, maxMonth } = resolveSelectableRange(candidate);
  if (minMonth && startMonth < minMonth) {
    return `성과 확인 시작 월은 ${minMonth}부터 선택할 수 있습니다.`;
  }
  if (maxMonth && endMonth > maxMonth) {
    return `성과 확인 종료 월은 ${maxMonth}까지 선택할 수 있습니다.`;
  }
  const selectedMonths = monthCount(startMonth, endMonth);
  if (selectedMonths > maxMonths) {
    return `성과 확인 기간은 최대 ${maxMonths}개월까지 선택할 수 있습니다.`;
  }
  if (hasTrackedPeriod(candidate, startMonth, endMonth)) {
    return "같은 기간의 성과 확인 결과가 이미 있습니다. 다른 기간을 선택해 주세요.";
  }
  return "";
}

export default function PerformancePage({ ctx }) {
  const {
    page,
    Screen,
    go,
    selectedBusinessId,
    showMessage,
    setCurrentPerformanceJob,
    setSelectedPerformanceResultId,
  } = ctx;
  const [previewPlan, setPreviewPlan] = useState(null);
  const [planCandidates, setPlanCandidates] = useState([]);
  const [performanceResults, setPerformanceResults] = useState([]);
  const [selectedPlanId, setSelectedPlanId] = useState("");
  const [trackingStartMonth, setTrackingStartMonth] = useState("");
  const [trackingEndMonth, setTrackingEndMonth] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitInFlightRef = useRef(false);
  const [isLoadingPlans, setIsLoadingPlans] = useState(false);
  const [requestOptions, setRequestOptions] = useState(null);
  const [isLoadingRequestOptions, setIsLoadingRequestOptions] = useState(false);

  const selectedPlan = useMemo(
    () =>
      planCandidates.find(
        (item) => String(getPerformancePlanId(item)) === String(selectedPlanId),
      ) || planCandidates[0],
    [planCandidates, selectedPlanId],
  );

  const selectedPeriodError = useMemo(
    () =>
      previewPlan
        ? validateSelectedPeriod(
            previewPlan,
            trackingStartMonth,
            trackingEndMonth,
            requestOptions?.maxMonths || 12,
          )
        : "",
    [
      previewPlan,
      requestOptions?.maxMonths,
      trackingEndMonth,
      trackingStartMonth,
    ],
  );

  const businessId = normalizeBusinessId(selectedBusinessId);
  const selectedMonths = monthCount(trackingStartMonth, trackingEndMonth);
  const selectedQuote = resolvePerformancePriceQuote(
    requestOptions?.products || [],
    selectedMonths,
  );
  const pointBalanceValue = requestOptions?.pointBalance;
  const pointBalance = Number(pointBalanceValue);
  const hasPointBalance =
    pointBalanceValue !== null &&
    pointBalanceValue !== undefined &&
    Number.isFinite(pointBalance);
  const pointCost = Number(selectedQuote?.price);
  const hasPointCost = Number.isFinite(pointCost) && pointCost > 0;
  const remainingPoints =
    hasPointBalance && hasPointCost ? pointBalance - pointCost : null;
  const insufficientPoints =
    hasPointBalance && hasPointCost && remainingPoints < 0;
  const pricingError = !requestOptions
    ? "성과 확인 가격 정보를 불러오고 있습니다."
    : !selectedQuote && selectedMonths > 0
      ? "선택한 기간에 적용할 성과분석 상품을 찾을 수 없습니다."
      : insufficientPoints
        ? "보유 Point가 부족합니다. Point 충전 후 다시 시도해 주세요."
        : "";

  useEffect(() => {
    if (page !== "performance" || !businessId) return undefined;

    let stopped = false;
    const timer = window.setTimeout(() => {
      if (stopped) return;
      setIsLoadingPlans(true);
      setIsLoadingRequestOptions(true);

      getPerformanceTrackingRequestOptions()
        .then((response) => {
          if (stopped) return;
          setRequestOptions(normalizePerformanceRequestOptions(response));
        })
        .catch((error) => {
          if (stopped) return;
          console.error(
            "[re:store] performance request options fetch failed",
            error,
          );
          setRequestOptions(null);
          showMessage(
            "성과 확인 가격과 보유 Point를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.",
          );
        })
        .finally(() => {
          if (!stopped) setIsLoadingRequestOptions(false);
        });

      getAvailablePerformancePlans(businessId)
        .then((response) => {
          if (stopped) return;
          const candidates = toContentArray(response);
          setPlanCandidates(candidates);
          setSelectedPlanId((prev) => {
            if (
              candidates.some(
                (item) => String(getPerformancePlanId(item)) === String(prev),
              )
            ) {
              return prev;
            }
            return getPerformancePlanId(candidates[0]) || "";
          });
        })
        .catch((error) => {
          if (stopped) return;
          console.error(
            "[re:store] performance available plans fetch failed",
            error,
          );
          setPlanCandidates([]);
          setSelectedPlanId("");
          showMessage(
            "성과 확인 가능한 계획 목록을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.",
          );
        })
        .finally(() => {
          if (!stopped) setIsLoadingPlans(false);
        });

      getPerformanceTrackingHistory(businessId)
        .then((response) => {
          if (stopped) return;
          setPerformanceResults(toContentArray(response));
        })
        .catch((error) => {
          if (stopped) return;
          console.error("[re:store] performance history fetch failed", error);
          setPerformanceResults([]);
        });
    }, 0);

    return () => {
      stopped = true;
      window.clearTimeout(timer);
    };
  }, [businessId, page, showMessage]);

  if (page !== "performance") return null;

  const openResult = (resultId) => {
    if (!resultId) {
      showMessage("최근 성과 확인 결과를 찾을 수 없습니다.");
      return;
    }
    setSelectedPerformanceResultId(resultId);
    go("performance-result");
  };

  const openTrackingPreview = (candidate) => {
    const { startMonth, endMonth } = resolveDefaultTrackingRange(
      candidate,
      requestOptions?.maxMonths || 12,
    );
    setTrackingStartMonth(startMonth);
    setTrackingEndMonth(endMonth);
    setPreviewPlan(candidate);
  };

  const closeTrackingPreview = () => {
    if (isSubmitting) return;
    setPreviewPlan(null);
    setTrackingStartMonth("");
    setTrackingEndMonth("");
  };

  const requestTracking = async () => {
    const targetPlan = previewPlan || selectedPlan;
    if (!targetPlan || submitInFlightRef.current || isSubmitting) return;

    const validationMessage = validateSelectedPeriod(
      targetPlan,
      trackingStartMonth,
      trackingEndMonth,
      requestOptions?.maxMonths || 12,
    );
    if (validationMessage) {
      showMessage(validationMessage);
      return;
    }
    if (pricingError) {
      showMessage(pricingError);
      return;
    }

    const payload = {
      businessId: normalizeBusinessId(
        targetPlan.business_id,
        targetPlan.businessId,
        selectedBusinessId,
      ),
      actionPlanId: getPerformancePlanId(targetPlan),
      startDate: monthToStartDate(trackingStartMonth),
      endDate: monthToEndDate(trackingEndMonth),
    };

    submitInFlightRef.current = true;
    setIsSubmitting(true);

    try {
      const response = await createPerformanceTrackingRequest(payload);
      const job = normalizePerformanceCreateResponse(response);

      if (!job.performanceTrackingId) {
        throw new Error(
          "성과 확인 요청 응답에 performanceTrackingId가 없습니다.",
        );
      }

      const responseRemainingPoints = Number(job.remainingPoints);
      if (Number.isFinite(responseRemainingPoints)) {
        setRequestOptions((previous) =>
          previous
            ? { ...previous, pointBalance: responseRemainingPoints }
            : previous,
        );
      }

      setPreviewPlan(null);
      setCurrentPerformanceJob(job);
      writeJsonStorage(PERFORMANCE_JOB_STORAGE_KEY, job);
      go("performance-loading");
    } catch (error) {
      console.error("[re:store] performance tracking request failed", error);
      const message = await readApiErrorMessage(
        error,
        "성과 확인 요청에 실패했습니다. 선택한 기간과 장부 데이터를 확인한 뒤 다시 시도해 주세요.",
      );
      showMessage(message);
    } finally {
      submitInFlightRef.current = false;
      setIsSubmitting(false);
    }
  };

  const selectedAction = selectedPlan ? getCandidateButton(selectedPlan) : null;
  const selectedCanTrack = selectedPlan
    ? canTrackPerformance(selectedPlan)
    : false;
  const selectedCanViewResult = selectedPlan
    ? canViewPerformanceResult(selectedPlan)
    : false;
  const latestResult = performanceResults[0];

  return (
    <Screen
      className="performance-screen"
      title="성과 확인 요청"
      subtitle="완료한 실행계획을 고르고, 확인하고 싶은 완료 월 범위를 직접 선택합니다."
    >
      <section className="card performance-request-rule-card">
        <div>
          <span className="tag green">조회 기준</span>
          <h3>같은 실행계획도 기간을 바꿔 여러 번 확인할 수 있습니다.</h3>
          <p className="muted">
            실행계획 종료 다음 달부터 마지막으로 완료된 달까지 시작 월과 종료
            월을 직접 선택합니다.
          </p>
        </div>
        <div className="performance-request-rule-grid">
          <article>
            <small>확인 대상</small>
            <b>실행계획 1개</b>
            <span>선택한 계획 기준</span>
          </article>
          <article>
            <small>확인 기간</small>
            <b>월 범위 직접 선택</b>
            <span>현재 진행 중인 달은 제외</span>
          </article>
          <article>
            <small>이용 요금</small>
            <b>기간별 4,900P부터</b>
            <span>선택 개월 수에 따라 자동 계산</span>
          </article>
          <article>
            <small>최근 결과</small>
            <b>
              {getJudgementLabel(
                latestResult?.ai_judgement || latestResult?.aiJudgement,
              )}
            </b>
            <span>
              {(
                latestResult?.completed_at ||
                latestResult?.completedAt ||
                ""
              ).slice(0, 10) || "-"}
            </span>
          </article>
        </div>
      </section>

      <section className="card performance-select-card">
        <div className="section-heading-row">
          <div>
            <h3>성과를 확인할 실행계획 선택</h3>
            <p className="muted">
              기존 결과가 있어도 다른 월 범위를 선택해 다시 성과를 확인할 수
              있습니다.
            </p>
          </div>
          <span className="tag">
            {isLoadingPlans ? "목록 불러오는 중" : "계획별로 확인"}
          </span>
        </div>

        <div className="performance-plan-picker-grid">
          <div
            className="performance-plan-picker-list"
            role="listbox"
            aria-label="성과 확인 실행계획 선택"
          >
            {planCandidates.map((candidate) => {
              const action = getCandidateButton(candidate);
              const candidatePlanId = getPerformancePlanId(candidate);
              const statusLabel = getTrackingStatusLabel(candidate);
              const isActive =
                String(candidatePlanId) ===
                String(getPerformancePlanId(selectedPlan));
              const latestPeriod = getLatestTrackingPeriod(candidate);
              const trackingCount = getTrackingCount(candidate);
              return (
                <button
                  className={`performance-plan-picker-item${isActive ? " active" : ""}`}
                  key={candidatePlanId}
                  type="button"
                  onClick={() => setSelectedPlanId(candidatePlanId)}
                >
                  <span>
                    <b>{getPerformancePlanName(candidate)}</b>
                    <small>{getPerformanceDiagnosisName(candidate)}</small>
                  </span>
                  <em
                    className={`performance-status ${getPlanStatusClass(statusLabel)}`}
                  >
                    {getReadableTrackingStatus(statusLabel)}
                  </em>
                  <small>
                    {trackingCount > 0
                      ? `최근 확인 ${latestPeriod || "-"} · 총 ${trackingCount}회`
                      : action.mode === "request"
                        ? `선택 가능 ${getTrackablePeriod(candidate)}`
                        : action.label}
                  </small>
                </button>
              );
            })}
          </div>

          {selectedPlan && (
            <article className="performance-selected-plan-card">
              <div className="performance-selected-plan-head">
                <div>
                  <span
                    className={`performance-status ${getPlanStatusClass(
                      getTrackingStatusLabel(selectedPlan),
                    )}`}
                  >
                    {getReadableTrackingStatus(
                      getTrackingStatusLabel(selectedPlan),
                    )}
                  </span>
                  <h3>{getPerformancePlanName(selectedPlan)}</h3>
                  <p>선택한 실행계획을 기준으로 성과를 확인합니다.</p>
                </div>
                <div className="performance-selected-plan-actions">
                  {selectedCanViewResult && (
                    <button
                      className="ghost"
                      type="button"
                      onClick={() =>
                        openResult(getPerformanceResultId(selectedPlan))
                      }
                    >
                      최근 결과 보기
                    </button>
                  )}
                  {selectedCanTrack && (
                    <button
                      className="primary"
                      type="button"
                      onClick={() => openTrackingPreview(selectedPlan)}
                    >
                      {selectedCanViewResult
                        ? "새 기간으로 성과 확인"
                        : "성과 확인하기"}
                    </button>
                  )}
                  {!selectedCanTrack && !selectedCanViewResult && (
                    <button className="ghost" type="button" disabled>
                      {selectedAction?.label}
                    </button>
                  )}
                </div>
              </div>

              <div className="performance-selected-plan-meta">
                <span>
                  <small>연결 진단</small>
                  <b>{getPerformanceDiagnosisName(selectedPlan)}</b>
                </span>
                <span>
                  <small>실행 기간</small>
                  <b>
                    {valueOf(selectedPlan, "start_date", "startDate")} ~{" "}
                    {valueOf(selectedPlan, "end_date", "endDate")}
                  </b>
                </span>
                <span>
                  <small>선택 가능 기간</small>
                  <b>{getTrackablePeriod(selectedPlan)}</b>
                </span>
                <span>
                  <small>성과 확인 횟수</small>
                  <b>{getTrackingCount(selectedPlan)}회</b>
                </span>
                <span>
                  <small>실행률</small>
                  <b>
                    {getTaskSummary(selectedPlan).completionRate ||
                      getTaskSummary(selectedPlan).completion_rate ||
                      0}
                    %
                  </b>
                </span>
              </div>

              <div className="performance-progress-panel">
                <div className="performance-progress-head">
                  <b>이 계획에서 확인할 지표</b>
                  <span>{getTrackingMetricNames(selectedPlan).length}개</span>
                </div>
                <div className="performance-related-metric-chips">
                  {getTrackingMetricNames(selectedPlan).map((name) => (
                    <span key={name}>{name}</span>
                  ))}
                </div>
                <div
                  className="performance-progress-track"
                  aria-label={`실행률 ${
                    getTaskSummary(selectedPlan).completionRate ||
                    getTaskSummary(selectedPlan).completion_rate ||
                    0
                  }%`}
                >
                  <i
                    style={{
                      width: `${
                        getTaskSummary(selectedPlan).completionRate ||
                        getTaskSummary(selectedPlan).completion_rate ||
                        0
                      }%`,
                    }}
                  />
                </div>
                <div className="performance-task-columns compact">
                  <section>
                    <h4>완료 항목</h4>
                    <ul>
                      {(
                        getTaskSummary(selectedPlan).completedTasks ||
                        getTaskSummary(selectedPlan).completed_tasks ||
                        []
                      ).length ? (
                        (
                          getTaskSummary(selectedPlan).completedTasks ||
                          getTaskSummary(selectedPlan).completed_tasks ||
                          []
                        )
                          .slice(0, 4)
                          .map((item) => <li key={item}>{item}</li>)
                      ) : (
                        <li>완료 기록 없음</li>
                      )}
                    </ul>
                  </section>
                  <section>
                    <h4>보완할 항목</h4>
                    <ul>
                      {(
                        getTaskSummary(selectedPlan).incompleteTasks ||
                        getTaskSummary(selectedPlan).incomplete_tasks ||
                        []
                      ).length ? (
                        (
                          getTaskSummary(selectedPlan).incompleteTasks ||
                          getTaskSummary(selectedPlan).incomplete_tasks ||
                          []
                        )
                          .slice(0, 4)
                          .map((item) => <li key={item}>{item}</li>)
                      ) : (
                        <li>보완할 항목 없음</li>
                      )}
                    </ul>
                  </section>
                </div>
              </div>
            </article>
          )}
          {!isLoadingPlans && !planCandidates.length && (
            <section className="empty-state inline">
              <h3>성과를 확인할 실행계획이 없습니다.</h3>
              <p>
                완료된 실행계획이 있으면 이 화면에서 성과 확인을 요청할 수
                있습니다.
              </p>
            </section>
          )}
        </div>
      </section>

      {previewPlan && (
        <OwnerModalPortal>
          <div className="modal-backdrop" onMouseDown={closeTrackingPreview}>
            <section
              className="crud-modal wide-modal performance-preview-modal"
              onMouseDown={(event) => event.stopPropagation()}
            >
              <div className="crud-modal-header">
                <div>
                  <small>성과 확인</small>
                  <h2>성과 확인 기간 선택</h2>
                  <p>
                    같은 실행계획도 완료된 월 범위 안에서 원하는 기간으로 다시
                    확인할 수 있습니다.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeTrackingPreview}
                  aria-label="닫기"
                >
                  ×
                </button>
              </div>
              <div className="crud-modal-body performance-preview-body">
                <section className="performance-period-selector-card">
                  <div>
                    <small>선택 가능 기간</small>
                    <b>{getTrackablePeriod(previewPlan)}</b>
                    <p>
                      실행계획 종료 다음 달부터 마지막 완료 월까지만 선택할 수
                      있습니다.
                    </p>
                  </div>
                  <div className="performance-period-fields">
                    <label>
                      <span>시작 월</span>
                      <input
                        type="month"
                        min={
                          resolveSelectableRange(previewPlan).minMonth ||
                          undefined
                        }
                        max={
                          trackingEndMonth ||
                          resolveSelectableRange(previewPlan).maxMonth ||
                          undefined
                        }
                        value={trackingStartMonth}
                        onChange={(event) =>
                          setTrackingStartMonth(event.target.value)
                        }
                      />
                    </label>
                    <i>~</i>
                    <label>
                      <span>종료 월</span>
                      <input
                        type="month"
                        min={
                          trackingStartMonth ||
                          resolveSelectableRange(previewPlan).minMonth ||
                          undefined
                        }
                        max={
                          resolveSelectableRange(previewPlan).maxMonth ||
                          undefined
                        }
                        value={trackingEndMonth}
                        onChange={(event) =>
                          setTrackingEndMonth(event.target.value)
                        }
                      />
                    </label>
                  </div>
                  <div className="performance-period-comparison-note">
                    <b>
                      {monthCount(trackingStartMonth, trackingEndMonth) || 0}
                      개월 성과 확인
                    </b>
                    <span>
                      계획 시작 전 동일한 개월 수의 장부 데이터와 비교합니다.
                    </span>
                  </div>
                  {selectedPeriodError && (
                    <p className="form-error-message">{selectedPeriodError}</p>
                  )}
                </section>

                <section className="performance-pricing-card">
                  <div className="performance-pricing-heading">
                    <div>
                      <small>성과분석 가격</small>
                      <h3>선택한 개월 수에 맞는 요금이 자동 적용됩니다.</h3>
                    </div>
                    <span className="tag">
                      {isLoadingRequestOptions
                        ? "가격 확인 중"
                        : "실행계획 1건 기준"}
                    </span>
                  </div>
                  <div className="performance-price-product-grid">
                    {(requestOptions?.products || []).map((product) => {
                      const active =
                        selectedQuote?.productCode === product.productCode;
                      return (
                        <article
                          className={`performance-price-product${active ? " active" : ""}`}
                          key={product.productCode || product.productName}
                        >
                          <small>
                            {product.coverageLabel || product.periodLabel}
                          </small>
                          <b>{product.productName}</b>
                          <strong>{formatPoint(product.price)}</strong>
                          <span>{product.description}</span>
                        </article>
                      );
                    })}
                  </div>
                  <div className="performance-selected-price-summary">
                    <span>
                      <small>선택 기간</small>
                      <b>{selectedMonths || 0}개월</b>
                    </span>
                    <span>
                      <small>적용 상품</small>
                      <b>{selectedQuote?.productName || "기간 선택 필요"}</b>
                    </span>
                    <span>
                      <small>보유 Point</small>
                      <b>{formatPoint(requestOptions?.pointBalance)}</b>
                    </span>
                    <span>
                      <small>차감 예정</small>
                      <b>{formatPoint(selectedQuote?.price)}</b>
                    </span>
                    <span className={insufficientPoints ? "danger" : ""}>
                      <small>차감 후 예상</small>
                      <b>{formatPoint(remainingPoints)}</b>
                    </span>
                  </div>
                  <p className="performance-price-rule-note">
                    2개월은 기본 성과분석, 4~5개월은 심화 성과분석, 7~11개월은
                    장기 성과분석 요금이 적용됩니다.
                  </p>
                  {pricingError && !isLoadingRequestOptions && (
                    <p className="form-error-message">{pricingError}</p>
                  )}
                </section>

                <div className="performance-preview-grid">
                  <article>
                    <small>선택한 실행계획</small>
                    <b>{getPerformancePlanName(previewPlan)}</b>
                    <span>선택한 계획 기준</span>
                  </article>
                  <article>
                    <small>연결 진단</small>
                    <b>{getPerformanceDiagnosisName(previewPlan)}</b>
                    <span>연결된 진단 기준</span>
                  </article>
                  <article>
                    <small>실행률</small>
                    <b>
                      {getTaskSummary(previewPlan).completionRate ||
                        getTaskSummary(previewPlan).completion_rate ||
                        0}
                      %
                    </b>
                    <span>
                      완료{" "}
                      {getTaskSummary(previewPlan).completedTaskCount ||
                        getTaskSummary(previewPlan).completed_task_count ||
                        0}
                      /
                      {getTaskSummary(previewPlan).totalTaskCount ||
                        getTaskSummary(previewPlan).total_task_count ||
                        0}
                      개
                    </span>
                  </article>
                  <article>
                    <small>선택한 확인 기간</small>
                    <b>
                      {trackingStartMonth || "-"} ~ {trackingEndMonth || "-"}
                    </b>
                    <span>동일 기간 중복 요청은 제한됩니다.</span>
                  </article>
                  <article>
                    <small>성과 확인 요금</small>
                    <b>{formatPoint(selectedQuote?.price)}</b>
                    <span>
                      {selectedQuote?.productName || "기간을 선택해 주세요."}
                    </span>
                  </article>
                </div>

                <div className="performance-preview-columns">
                  <section>
                    <h4>추적 지표</h4>
                    <ul>
                      {getTrackingMetricNames(previewPlan).map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </section>
                  <section>
                    <h4>확인에 사용하는 데이터</h4>
                    <ul>
                      <li>
                        매출 내역: 매출, 주문 수, 객단가, 상품별 판매 흐름
                      </li>
                      <li>지출 내역: 전체 지출과 주요 지출 항목</li>
                      <li>손실 내역: 폐기·손실 금액과 주요 손실 항목</li>
                      <li>상품 정보: 상품명, 원가, 판매 상태</li>
                    </ul>
                  </section>
                  <section>
                    <h4>비교 기준</h4>
                    <ul>
                      <li>
                        선택한 기간은 실행계획 종료 이후 데이터만 사용합니다.
                      </li>
                      <li>
                        비교 기간은 계획 시작 전 동일한 개월 수로 계산합니다.
                      </li>
                      <li>현재 진행 중인 월은 선택할 수 없습니다.</li>
                    </ul>
                  </section>
                </div>

                <div className="performance-caution-box">
                  <b>주의</b>
                  <p>
                    성과 확인 결과는 실행계획 이후 지표 흐름을 참고하는
                    자료입니다. 특정 실행계획 하나가 매출이나 이익 변화를 직접
                    발생시켰다고 단정하지 않습니다.
                  </p>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  className="ghost"
                  type="button"
                  onClick={closeTrackingPreview}
                >
                  취소
                </button>
                <button
                  className="primary"
                  type="button"
                  disabled={
                    isSubmitting ||
                    isLoadingRequestOptions ||
                    Boolean(selectedPeriodError) ||
                    Boolean(pricingError)
                  }
                  onClick={requestTracking}
                >
                  {isSubmitting
                    ? "요청 접수 중..."
                    : hasPointCost
                      ? `${formatPoint(pointCost)}로 성과 확인`
                      : "선택한 기간으로 성과 확인"}
                </button>
              </div>
            </section>
          </div>
        </OwnerModalPortal>
      )}
    </Screen>
  );
}
