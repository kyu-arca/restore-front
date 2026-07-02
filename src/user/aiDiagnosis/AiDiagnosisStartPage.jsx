import { useState } from "react";
import DateField from "../../atoms/DateField";
import { writeJsonStorage, writeStorage } from "../../common/storage";
import { createDiagnosisRequest } from "./aiDiagnosisApi";
import { DIAGNOSIS_JOB_STORAGE_KEY, LAST_DIAGNOSIS_ID_STORAGE_KEY } from "./diagnosisStorage";

const PERIOD_TYPE_BY_LABEL = {
  "최근 3개월": "RECENT_3_MONTHS",
  "최근 6개월": "RECENT_6_MONTHS",
  "최근 12개월": "RECENT_12_MONTHS",
  "직접 설정": "CUSTOM",
};

const PURPOSE_BY_LABEL = {
  전체: "전체 진단",
  "매출 감소": "매출 감소 원인 분석",
  "순이익 저하": "순이익 저하 원인 분석",
  "원가 부담": "원가 부담 원인 분석",
  "재고 낭비": "재고 및 폐기 손실 분석",
};

function pad(value) {
  return String(value).padStart(2, "0");
}

function formatDate(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function getRecentFullMonthRange(monthCount) {
  const today = new Date();
  const endDate = new Date(today.getFullYear(), today.getMonth(), 0);
  const startDate = new Date(endDate.getFullYear(), endDate.getMonth() - monthCount + 1, 1);
  return {
    startDate: formatDate(startDate),
    endDate: formatDate(endDate),
  };
}

function getAnalysisRange(periodLabel, customPeriod) {
  if (periodLabel === "직접 설정") {
    return {
      startDate: customPeriod?.start || "",
      endDate: customPeriod?.end || "",
    };
  }

  if (periodLabel === "최근 6개월") return getRecentFullMonthRange(6);
  if (periodLabel === "최근 12개월") return getRecentFullMonthRange(12);
  return getRecentFullMonthRange(3);
}

function toNumericBusinessId(value) {
  const directNumber = Number(value);
  if (Number.isFinite(directNumber) && directNumber > 0) return directNumber;

  const matched = String(value || "").match(/\d+/);
  const parsed = Number(matched?.[0]);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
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
  const isSeoulBusiness = String(activeBusiness?.address || selectedBusiness?.address || "").includes("서울");

  const buildPayload = () => {
    const range = getAnalysisRange(diagnosisPeriod, diagnosisCustomPeriod);
    return {
      businessId: toNumericBusinessId(selectedBusinessId || selectedBusiness?.businessId || selectedBusiness?.id),
      periodType: PERIOD_TYPE_BY_LABEL[diagnosisPeriod] || "RECENT_3_MONTHS",
      startDate: range.startDate,
      endDate: range.endDate,
      purpose: PURPOSE_BY_LABEL[diagnosisPurpose] || diagnosisPurpose || "전체 진단",
      concern: diagnosisConcern || "",
    };
  };

  const buildRequestInfo = (payload) => ({
    ...payload,
    businessName: selectedBusiness?.name || selectedBusiness?.businessName || business?.name || "선택한 사업장",
  });

  const handleLoadingPreview = () => {
    const payload = buildPayload();
    const diagnosisId = `MOCK-DIAG-${Date.now()}`;
    const previewJob = {
      diagnosisId,
      status: "PROCESSING",
      step: "COLLECTING_DATA",
      message: "로딩 화면 미리보기입니다. 실제 진단 요청은 전송되지 않습니다.",
      previewMode: true,
      request: buildRequestInfo(payload),
    };

    writeStorage(LAST_DIAGNOSIS_ID_STORAGE_KEY, String(diagnosisId));
    writeJsonStorage(DIAGNOSIS_JOB_STORAGE_KEY, previewJob);
    setCurrentDiagnosisJob?.(previewJob);
    setDiagnosisRequested(true);
    setSelectedHistoryDiagnosis(null);
    go("diagnosis-loading");
  };

  const handleDiagnosisRequest = async () => {
    if (requesting || !diagnosisReady) return;
    if (!isSeoulBusiness) setIncludeMarketData(false);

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
        throw new Error("diagnosisId가 응답에 없습니다.");
      }

      const job = {
        diagnosisId,
        status: response?.status || "PROCESSING",
        step: response?.step || "REQUESTED",
        message: response?.message || "AI 진단 요청이 접수되었습니다.",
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
      showMessage?.("AI 진단 요청에 실패했습니다. 백엔드 서버와 요청 값을 확인해 주세요.");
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
                <div><small>데이터 확인</small><h3>진단 가능 여부</h3></div>
                <span className={`readiness-badge ${diagnosisReady ? "ready" : "pending"}`}>{diagnosisReady ? "진단 가능" : "확인 전"}</span>
              </div>
              <p>선택한 기간의 장부와 필수 데이터가 충분한지 확인합니다.</p>
              <InfoTable
                rows={[
                  ["사업장", selectedBusiness?.name || business.name],
                  ["분석 기간", diagnosisPeriodPreview.period],
                  ["필수 데이터", diagnosisReady ? "충족" : "확인 전"],
                  ["부족 항목", diagnosisReady ? "없음" : "확인 필요"],
                ]}
              />
              {!diagnosisReady && (
                <div className="missing-data-actions compact">
                  <b>필수 데이터 입력</b>
                  <button type="button" onClick={goSalesInput}>매출 입력</button>
                  <button type="button" onClick={goPosUpload}>POS 매출 파일 업로드</button>
                  <button type="button" onClick={() => go("expense-input")}>지출 입력</button>
                  <button type="button" onClick={() => go("product-list")}>상품 원가</button>
                </div>
              )}
              <button className="primary full-width-button" type="button" onClick={() => setDiagnosisReady(true)}>진단 가능 여부 확인</button>
            </section>

            <section className="card diagnosis-condition-card">
              <div className="section-heading-row"><div><small>요청 조건</small><h3>진단 요청 조건</h3></div><span className="tag green">{diagnosisPeriod}</span></div>
              <div className="diagnosis-request-block">
                <label className="label">분석 기간</label>
                <div className="chip-row diagnosis-period-chips spacious">
                  {["최근 3개월", "최근 6개월", "최근 12개월", "직접 설정"].map((period) => (
                    <button key={period} type="button" className={`chip ${diagnosisPeriod === period ? "active" : ""}`} onClick={() => { setDiagnosisPeriod(period); setDiagnosisReady(false); }}>{period}</button>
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
            <button className="primary" type="button" disabled={!diagnosisReady || requesting} onClick={handleDiagnosisRequest}>{requesting ? "요청 중" : "AI 진단 요청"}</button>
          </FooterActions>
        </Screen>
      )}
    </>
  );
}
