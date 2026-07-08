import { useState } from "react";
import DateField from "../../atoms/DateField";
import { writeJsonStorage, writeStorage } from "../../common/storage";
import { createDiagnosisRequest } from "./aiDiagnosisApi";
import { resolveBusinessId } from "../common/resolveBusinessId";
import { DIAGNOSIS_JOB_STORAGE_KEY, LAST_DIAGNOSIS_ID_STORAGE_KEY } from "./diagnosisStorage";
import {
  buildDiagnosisPurposeText,
  DIAGNOSIS_PERIOD_TYPE_BY_LABEL,
  DIAGNOSIS_PURPOSE_OPTIONS,
  formatDiagnosisDateRange,
  getDiagnosisAnalysisRange,
  normalizeDiagnosisPurposeSelection,
} from "./diagnosisDisplayUtils";


function sanitizeDiagnosisCreateMessage(message) {
  const text = String(message || "").trim();
  if (!text || text === "요완") return "AI 진단 요청이 접수되었습니다.";
  return text;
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
    includeMarketData,
    page,
    selectedBusinessId,
    setCurrentDiagnosisJob,
    setDiagnosisConcern,
    setDiagnosisCustomPeriod,
    setDiagnosisPeriod,
    setDiagnosisPurpose,
    setDiagnosisReady,
    setDiagnosisRequested,
    setIncludeMarketData,
    setSelectedHistoryDiagnosis,
    showMessage,
  } = ctx;

  const [requesting, setRequesting] = useState(false);
  const selectedBusiness = businesses.find((item) => item.id === selectedBusinessId) || activeBusiness || business;
  const resolvedBusinessId = resolveBusinessId(selectedBusiness?.businessId, selectedBusiness?.id, selectedBusinessId);
  const selectedPurposes = normalizeDiagnosisPurposeSelection(diagnosisPurpose);
  const businessAddress = String(
    selectedBusiness?.address
    || selectedBusiness?.businessAddress
    || selectedBusiness?.business_address
    || selectedBusiness?.roadAddress
    || activeBusiness?.address
    || business?.address
    || ""
  );
  const isSeoulBusiness = businessAddress.includes("서울");
  const hasMarketAnalysis = false;
  const canUseMarketData = isSeoulBusiness && hasMarketAnalysis;
  const useMarketData = canUseMarketData && includeMarketData;
  const analysisRange = getDiagnosisAnalysisRange(diagnosisPeriod, diagnosisCustomPeriod);
  const analysisPeriodText = formatDiagnosisDateRange(analysisRange);
  const marketStatusLabel = !isSeoulBusiness ? "서울 지역만 가능" : hasMarketAnalysis ? "사용 가능" : "상권 분석 필요";
  const marketStatusClass = !isSeoulBusiness ? "unavailable" : hasMarketAnalysis ? "available" : "need-analysis";
  const marketStatusMessage = !isSeoulBusiness
    ? "상권 데이터는 서울 지역 사업장만 함께 볼 수 있습니다."
    : hasMarketAnalysis
      ? "완료된 상권 분석 결과를 AI 진단에 함께 참고할 수 있습니다."
      : "상권 분석을 먼저 완료하면 AI 진단에 함께 반영할 수 있습니다.";

  const handlePurposeToggle = (purpose) => {
    setDiagnosisPurpose((previous) => {
      if (purpose === "전체") return ["전체"];

      const current = normalizeDiagnosisPurposeSelection(previous).filter((item) => item !== "전체");
      if (current.includes(purpose)) {
        const next = current.filter((item) => item !== purpose);
        return next.length ? next : ["전체"];
      }
      return [...current, purpose];
    });
  };

  const buildPayload = () => {
    return {
      businessId: resolvedBusinessId,
      periodType: DIAGNOSIS_PERIOD_TYPE_BY_LABEL[diagnosisPeriod] || "RECENT_3_MONTHS",
      startDate: analysisRange.startDate,
      endDate: analysisRange.endDate,
      purpose: buildDiagnosisPurposeText(selectedPurposes),
      concern: diagnosisConcern || "",
    };
  };

  const buildRequestInfo = (payload) => ({
    ...payload,
    businessName: selectedBusiness?.name || selectedBusiness?.businessName || business?.name || "선택한 사업장",
    periodLabel: diagnosisPeriod,
    periodDisplay: formatDiagnosisDateRange(payload),
    marketDataIncluded: useMarketData,
    marketDataLabel: useMarketData ? "상권 데이터 포함" : "상권 데이터 제외",
  });

  const handleDiagnosisRequest = async () => {
    if (requesting || !diagnosisReady) return;
    if (!canUseMarketData) setIncludeMarketData(false);

    const payload = buildPayload();

    if (!payload.startDate || !payload.endDate) {
      showMessage?.("분석 기간을 확인해 주세요.");
      return;
    }

    setRequesting(true);

    try {
      const response = await createDiagnosisRequest(payload);
      const diagnosisId = response?.diagnosisId ?? response?.diagnosis_id;

      if (!diagnosisId) {
        throw new Error("DIAGNOSIS_CREATE_RESPONSE_MISSING_ID");
      }

      const job = {
        diagnosisId,
        status: response?.status || "PROCESSING",
        step: response?.step || "REQUESTED",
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
      showMessage?.("AI 진단 요청에 실패했습니다. 잠시 후 다시 시도해 주세요.");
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
                <div><small>요청 전 확인</small><h3>선택 조건 확인</h3></div>
                <span className={`readiness-badge ${diagnosisReady ? "ready" : "pending"}`}>{diagnosisReady ? "준비 완료" : "확인 전"}</span>
              </div>
              <p>선택한 기간과 진단 목적을 확인한 뒤 AI 진단을 준비합니다. 실제 장부 데이터는 진단 생성 과정에서 함께 확인됩니다.</p>
              <InfoTable
                rows={[
                  ["사업장", selectedBusiness?.name || business.name],
                  ["분석 기간", analysisPeriodText],
                  ["진단 목적", buildDiagnosisPurposeText(selectedPurposes)],
                  ["확인 상태", diagnosisReady ? "요청 가능" : "선택 조건 확인 필요"],
                ]}
              />
              {!diagnosisReady && (
                <div className="missing-data-actions compact">
                  <b>필요 시 데이터 보완</b>
                  <button type="button" onClick={goSalesInput}>매출 입력</button>
                  <button type="button" onClick={goPosUpload}>POS 매출 파일 업로드</button>
                  <button type="button" onClick={() => go("expense-input")}>지출 입력</button>
                  <button type="button" onClick={() => go("product-list")}>상품 원가</button>
                </div>
              )}
              <button className="primary full-width-button" type="button" onClick={() => setDiagnosisReady(true)}>선택 조건 확인</button>
            </section>

            <section className="card diagnosis-condition-card">
              <div className="section-heading-row"><div><small>요청 조건</small><h3>진단 요청 조건</h3></div><span className="tag green">{diagnosisPeriod}</span></div>
              <div className="diagnosis-request-block">
                <label className="label">분석 기간</label>
                <div className="chip-row diagnosis-period-chips spacious selection-chip-row">
                  {["최근 3개월", "최근 6개월", "최근 12개월", "직접 설정"].map((period) => (
                    <button
                      key={period}
                      type="button"
                      aria-pressed={diagnosisPeriod === period}
                      className={`chip ${diagnosisPeriod === period ? "active" : ""}`}
                      onClick={() => { setDiagnosisPeriod(period); setDiagnosisReady(false); }}
                    >
                      {period}
                    </button>
                  ))}
                </div>
                <p className="selection-state-text"><b>선택된 기간</b><span>{diagnosisPeriod}</span></p>
                {diagnosisPeriod === "직접 설정" && (
                  <div className="form-grid compact-date-range">
                    <DateField label="시작일" value={diagnosisCustomPeriod.start} onChange={(value) => { setDiagnosisCustomPeriod((prev) => ({ ...prev, start: value })); setDiagnosisReady(false); }} />
                    <DateField label="종료일" value={diagnosisCustomPeriod.end} min={diagnosisCustomPeriod.start} onChange={(value) => { setDiagnosisCustomPeriod((prev) => ({ ...prev, end: value })); setDiagnosisReady(false); }} />
                  </div>
                )}
                <div className="diagnosis-period-preview compact readable">
                  <span><small>분석 기간</small><b>{analysisPeriodText}</b></span>
                  <span><small>장부 데이터</small><b>진단 생성 과정에서 확인됩니다.</b></span>
                  <span><small>분석 기준</small><b>실제 등록된 데이터를 기준으로 분석합니다.</b></span>
                </div>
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
                <p className="selection-state-text"><b>선택된 목적</b><span>{buildDiagnosisPurposeText(selectedPurposes)}</span></p>
              </div>
              <div className="diagnosis-request-block">
                <label className="label">추가 고민</label>
                <textarea
                  className="diagnosis-note-input"
                  value={diagnosisConcern}
                  onChange={(event) => setDiagnosisConcern(event.target.value)}
                  placeholder="현재 고민이나 확인하고 싶은 내용을 입력하세요. 예: 최근 매출이 줄고 원재료비가 올라 걱정됩니다."
                />
              </div>
              <div className={`market-diagnosis-toggle ${useMarketData ? "selected" : ""} ${!canUseMarketData ? "disabled" : ""} ${marketStatusClass}`}>
                <input
                  id="include-market-data"
                  type="checkbox"
                  checked={useMarketData}
                  disabled={!canUseMarketData}
                  onChange={(event) => setIncludeMarketData(event.target.checked)}
                />
                <label htmlFor="include-market-data">
                  <b>상권 데이터 함께 보기</b>
                  <small>{marketStatusMessage}</small>
                </label>
                <em className={`market-diagnosis-status ${marketStatusClass}`}>{canUseMarketData ? (useMarketData ? "포함" : "선택 가능") : marketStatusLabel}</em>
              </div>
              {isSeoulBusiness && !hasMarketAnalysis && (
                <div className="market-diagnosis-cta-card">
                  <div>
                    <b>상권 분석을 먼저 진행해야 선택할 수 있습니다.</b>
                    <p>현재 사업장은 서울 지역이므로 상권 분석 완료 후 AI 진단에 함께 반영할 수 있습니다.</p>
                  </div>
                  <button className="primary market-diagnosis-cta-button" type="button" onClick={() => go("market")}>상권 분석 하러가기</button>
                </div>
              )}
            </section>
          </div>

          <FooterActions>
            <button className="ghost" type="button" onClick={() => go("dashboard")}>취소</button>
            <button className="primary" type="button" disabled={!diagnosisReady || requesting} onClick={handleDiagnosisRequest}>{requesting ? "요청 중" : "AI 진단 요청"}</button>
          </FooterActions>
        </Screen>
      )}
    </>
  );
}
