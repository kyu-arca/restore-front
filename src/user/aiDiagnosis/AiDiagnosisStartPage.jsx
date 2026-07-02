import { useState } from "react";
import DateField from "../../atoms/DateField";
import { writeJsonStorage } from "../../common/storage";
import { createDiagnosisRequest } from "./aiDiagnosisApi";

const DIAGNOSIS_JOB_STORAGE_KEY = "restore-current-diagnosis-job";

const PERIOD_TYPE_MAP = {
  "최근 3개월": "RECENT_3_MONTHS",
  "최근 6개월": "RECENT_6_MONTHS",
  "최근 12개월": "RECENT_12_MONTHS",
  "직접 설정": "CUSTOM",
};

function normalizeBusinessId(value) {
  if (typeof value === "number") return value;
  const numeric = Number(String(value || "").replace(/\D/g, ""));
  return Number.isFinite(numeric) && numeric > 0 ? numeric : value;
}

function normalizeDate(value) {
  const normalized = String(value || "").trim().replace(/\./g, "-");
  return /^\d{4}-\d{2}-\d{2}$/.test(normalized) ? normalized : null;
}

function resolvePeriodDates(period, customPeriod, preview) {
  if (period === "직접 설정") {
    return {
      startDate: normalizeDate(customPeriod.start),
      endDate: normalizeDate(customPeriod.end),
    };
  }

  const [start, end] = String(preview?.period || "").split("~").map((item) => normalizeDate(item));
  return { startDate: start, endDate: end };
}

function normalizeDiagnosisCreateResponse(response = {}) {
  return {
    diagnosisId: response.diagnosisId ?? response.id,
    status: response.status || "PROCESSING",
    step: response.step || "COLLECTING_DATA",
    message: response.message || "AI 진단 요청이 접수되었습니다.",
    createdAt: response.createdAt || new Date().toISOString(),
  };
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
    diagnosisPeriodPreview,
    diagnosisPurpose,
    diagnosisReady,
    go,
    goPosUpload,
    goSalesInput,
    includeMarketData,
    page,
    selectedBusinessId,
    setDiagnosisConcern,
    setDiagnosisCustomPeriod,
    setDiagnosisPeriod,
    setDiagnosisPurpose,
    setDiagnosisReady,
    setDiagnosisRequested,
    setCurrentDiagnosisJob,
    setIncludeMarketData,
    setSelectedHistoryDiagnosis,
    showMessage,
  } = ctx;

  const [isSubmitting, setIsSubmitting] = useState(false);

  const isSeoulBusiness = String(activeBusiness?.address || businesses.find((item) => item.id === selectedBusinessId)?.address || "").includes("서울");

  const handleLoadingPreview = () => {
    const previewJob = {
      diagnosisId: "PREVIEW-DIAGNOSIS",
      status: "PROCESSING",
      step: "COLLECTING_DATA",
      message: "사업장 데이터를 확인하고 있습니다.",
      createdAt: new Date().toISOString(),
      previewMode: true,
    };

    setDiagnosisRequested(true);
    setSelectedHistoryDiagnosis(null);
    setCurrentDiagnosisJob(previewJob);
    writeJsonStorage(DIAGNOSIS_JOB_STORAGE_KEY, previewJob);
    go("diagnosis-loading");
  };

  const handleDiagnosisRequest = async () => {
    if (!diagnosisReady || isSubmitting) return;

    const { startDate, endDate } = resolvePeriodDates(diagnosisPeriod, diagnosisCustomPeriod, diagnosisPeriodPreview);

    const payload = {
      businessId: normalizeBusinessId(selectedBusinessId),
      periodType: PERIOD_TYPE_MAP[diagnosisPeriod] || "RECENT_3_MONTHS",
      startDate,
      endDate,
      purpose: diagnosisPurpose,
      concern: diagnosisConcern,
    };

    setIsSubmitting(true);

    try {
      if (!isSeoulBusiness) setIncludeMarketData(false);

      const response = await createDiagnosisRequest(payload);
      const job = normalizeDiagnosisCreateResponse(response);

      if (!job.diagnosisId) {
        throw new Error("진단 요청 응답에 diagnosisId가 없습니다.");
      }

      setDiagnosisRequested(true);
      setSelectedHistoryDiagnosis(null);
      setCurrentDiagnosisJob(job);
      writeJsonStorage(DIAGNOSIS_JOB_STORAGE_KEY, job);
      go("diagnosis-loading");
    } catch (error) {
      console.error("[re:store] diagnosis request failed", error);
      showMessage("AI 진단 요청에 실패했습니다. 백엔드 API 연결과 요청 DTO를 확인하세요.");
    } finally {
      setIsSubmitting(false);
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
                  <div><small>데이터 확인</small><h3>진단 가능 여부</h3></div>
                  <span className={`readiness-badge ${diagnosisReady ? "ready" : "pending"}`}>{diagnosisReady ? "진단 가능" : "확인 전"}</span>
                </div>
                <p>선택한 기간의 장부와 필수 데이터가 충분한지 확인합니다.</p>
                <InfoTable
                  rows={[
                    ["사업장", businesses.find((item) => item.id === selectedBusinessId)?.name || business.name],
                    ["분석 기간", diagnosisPeriodPreview.period],
                    ["필수 데이터", diagnosisReady ? "충족" : "확인 전"],
                    ["부족 항목", diagnosisReady ? "없음" : "확인 필요"],
                  ]}
                />
                {!diagnosisReady && (
                  <div className="missing-data-actions compact">
                    <b>필수 데이터 입력</b>
                    <button onClick={goSalesInput}>매출 입력</button>
                    <button onClick={goPosUpload}>POS 매출 파일 업로드</button>
                    <button onClick={() => go("expense-input")}>지출 입력</button>
                    <button onClick={() => go("product-list")}>상품 원가</button>
                  </div>
                )}
                <button className="primary full-width-button" onClick={() => setDiagnosisReady(true)}>진단 가능 여부 확인</button>
              </section>

              <section className="card diagnosis-condition-card">
                <div className="section-heading-row"><div><small>요청 조건</small><h3>진단 요청 조건</h3></div><span className="tag green">{diagnosisPeriod}</span></div>
                <div className="diagnosis-request-block">
                  <label className="label">분석 기간</label>
                  <div className="chip-row diagnosis-period-chips spacious">
                    {["최근 3개월", "최근 6개월", "최근 12개월", "직접 설정"].map((period) => (
                      <button key={period} className={`chip ${diagnosisPeriod === period ? "active" : ""}`} onClick={() => { setDiagnosisPeriod(period); setDiagnosisReady(false); }}>{period}</button>
                    ))}
                  </div>
                  {diagnosisPeriod === "직접 설정" && (
                    <div className="form-grid compact-date-range">
                      <DateField label="시작일" value={diagnosisCustomPeriod.start} onChange={(value) => setDiagnosisCustomPeriod((prev) => ({ ...prev, start: value }))} />
                      <DateField label="종료일" value={diagnosisCustomPeriod.end} min={diagnosisCustomPeriod.start} onChange={(value) => setDiagnosisCustomPeriod((prev) => ({ ...prev, end: value }))} />
                    </div>
                  )}
                  <div className="diagnosis-period-preview compact readable">
                    <span><small>분석 기간</small><b>{diagnosisPeriodPreview.period}</b></span>
                    <span><small>매출</small><b>{diagnosisPeriodPreview.sales}</b></span>
                    <span><small>지출</small><b>{diagnosisPeriodPreview.expense}</b></span>
                    <span><small>거래</small><b>{diagnosisPeriodPreview.transactions}</b></span>
                  </div>
                </div>
                <div className="diagnosis-request-block">
                  <label className="label">진단 목적</label>
                  <div className="chip-row purpose-chip-row spacious selectable-purpose-row">
                    {["전체", "매출 감소", "순이익 저하", "원가 부담", "재고 낭비"].map((purpose) => (
                      <button
                        key={purpose}
                        type="button"
                        className={`chip ${diagnosisPurpose === purpose ? "active" : ""}`}
                        onClick={() => setDiagnosisPurpose(purpose)}
                      >
                        {purpose}
                      </button>
                    ))}
                  </div>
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
                <label className={`market-diagnosis-toggle ${includeMarketData ? "selected" : ""} ${!isSeoulBusiness ? "disabled" : ""}`}>
                  <input type="checkbox" checked={isSeoulBusiness && includeMarketData} disabled={!isSeoulBusiness} onChange={(event) => setIncludeMarketData(event.target.checked)} />
                  <span><b>상권 데이터 함께 보기</b><small>{isSeoulBusiness ? "서울 지역 사업장 기준 상권 지표를 함께 확인합니다." : "서울 지역 사업장만 사용할 수 있습니다."}</small></span>
                  <em>{!isSeoulBusiness ? "비활성" : includeMarketData ? "포함" : "제외"}</em>
                </label>
              </section>
            </div>

            <FooterActions>
              <button className="ghost" type="button" onClick={handleLoadingPreview}>로딩 화면 미리보기</button>
              <button className="ghost" type="button" onClick={() => go("dashboard")}>취소</button>
              <button className="primary" type="button" disabled={!diagnosisReady || isSubmitting} onClick={handleDiagnosisRequest}>{isSubmitting ? "요청 접수 중..." : "AI 진단 요청"}</button>
            </FooterActions>
          </Screen>
        )}

    </>
  );
}
