import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { formatPercent, formatWon } from "../../common/format";
import marketApi, { canUseMarketApi, MARKET_PERIOD_OPTIONS, toMarketPeriodType } from "./marketApi";

function getBusinessId(activeBusiness) {
  const value = activeBusiness?.businessId ?? activeBusiness?.id;
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

function getPeriodLabel(analysis) {
  if (!analysis) return "-";
  return `${analysis.startYear}년 ${analysis.startQuarter}분기 ~ ${analysis.endYear}년 ${analysis.endQuarter}분기`;
}

function formatStatus(status) {
  if (status === "DONE") return "완료";
  if (status === "READY") return "준비 완료";
  if (status === "FAIL") return "실패";
  if (status === "NO_INTERNAL_DATA") return "내부 데이터 없음";
  if (status === "NO_AREA_DATA") return "상권 데이터 없음";
  return status || "-";
}

function formatSignedPercent(value) {
  if (value === null || value === undefined || value === "") return "-";
  const number = Number(value);
  if (!Number.isFinite(number)) return "-";
  const sign = number > 0 ? "+" : "";
  return `${sign}${formatPercent(number)}`;
}

function getTone(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "neutral";
  if (number > 0) return "positive";
  if (number < 0) return "warning";
  return "neutral";
}

function buildSummaryCards(analysis) {
  if (!analysis) return [];

  return [
    {
      key: "mySales",
      label: "내 가게 분기 매출",
      value: formatWon(analysis.mySales),
      caption: "내부 장부 집계 기준",
      tone: analysis.mySales > 0 ? "positive" : "neutral",
    },
    {
      key: "areaSales",
      label: "내 지역 동일 업종 평균",
      value: formatWon(analysis.areaSales),
      caption: "사업장 행정동 기준 추정매출",
      tone: "neutral",
    },
    {
      key: "salesGapRate",
      label: "매출 차이",
      value: formatSignedPercent(analysis.compare?.salesGapRate),
      caption: "내 매출 대비 내 지역 동일 업종 평균",
      tone: getTone(analysis.compare?.salesGapRate),
    },
    {
      key: "ticketGapRate",
      label: "객단가 차이",
      value: formatSignedPercent(analysis.compare?.ticketGapRate),
      caption: "내 객단가 대비 내 지역 동일 업종 평균",
      tone: getTone(analysis.compare?.ticketGapRate),
    },
  ];
}

function buildCompareRows(analysis) {
  if (!analysis) return [];

  return [
    {
      key: "sales",
      label: "분기 매출",
      mine: formatWon(analysis.mySales),
      area: formatWon(analysis.areaSales),
      diff: formatSignedPercent(analysis.compare?.salesGapRate),
      tone: getTone(analysis.compare?.salesGapRate),
      basis: "내부 장부 매출 합계 vs 사업장 행정동 동일 업종 추정매출 평균",
    },
    {
      key: "ticket",
      label: "객단가",
      mine: formatWon(analysis.myTicket),
      area: formatWon(analysis.areaTicket),
      diff: formatSignedPercent(analysis.compare?.ticketGapRate),
      tone: getTone(analysis.compare?.ticketGapRate),
      basis: "매출 ÷ 주문 건수",
    },
  ];
}

function normalizeChartItems(items = []) {
  return Array.isArray(items) ? items : [];
}

function DistributionRows({ items }) {
  if (!items.length) {
    return (
      <div className="market-compact-empty">
        <b>데이터 없음</b>
        <small>표시할 데이터가 없습니다.</small>
      </div>
    );
  }

  return (
    <div className="market-distribution-list">
      {items.map((item) => {
        const ratio = Number(item.ratio) || 0;

        return (
          <div className="market-distribution-row" key={item.label}>
            <div className="market-distribution-main">
              <b>{item.label}</b>
              <span>{formatWon(item.amount)}</span>
              <small>{formatPercent(ratio)}</small>
            </div>
            <div className="market-distribution-bar">
              <i style={{ width: `${Math.min(Math.max(ratio, 0), 100)}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function MarketScreen({ ctx }) {
  const {
    page,
    Screen,
    activeBusiness,
    marketPeriod,
    setMarketPeriod,
    setMarketLastQuery,
    showMessage,
  } = ctx;

  const navigate = useNavigate();
  const businessId = getBusinessId(activeBusiness);
  const [analysisState, setAnalysisState] = useState({
    businessId: null,
    analysis: null,
  });
  const [loadingBusinessId, setLoadingBusinessId] = useState(null);
  const [errorState, setErrorState] = useState({
    businessId: null,
    message: "",
  });

  const selectedOption = MARKET_PERIOD_OPTIONS.find((item) => item.label === marketPeriod)
    || MARKET_PERIOD_OPTIONS[0];
  const analysis = analysisState.businessId === businessId ? analysisState.analysis : null;
  const loading = loadingBusinessId === businessId;
  const errorMessage = errorState.businessId === businessId ? errorState.message : "";
  const areaLabel = [analysis?.sido, analysis?.sigungu, analysis?.dong].filter(Boolean).join(" ");
  const summaryCards = useMemo(() => buildSummaryCards(analysis), [analysis]);
  const compareRows = useMemo(() => buildCompareRows(analysis), [analysis]);
  const dayItems = normalizeChartItems(analysis?.day?.items);
  const timeItems = normalizeChartItems(analysis?.time?.items);

  if (page !== "market") return null;

  const createAnalysis = async () => {
    if (!canUseMarketApi()) {
      setErrorState({ businessId, message: "백엔드 API 연결 설정이 필요합니다." });
      return;
    }

    if (!businessId) {
      setErrorState({ businessId, message: "상권분석을 실행할 사업장을 먼저 선택해 주세요." });
      return;
    }

    setLoadingBusinessId(businessId);
    setErrorState({ businessId, message: "" });

    try {
      const result = await marketApi.createAnalysis({
        businessId,
        periodType: toMarketPeriodType(selectedOption.label),
      });

      const marketAnalysisId = result?.marketAnalysisId ?? result?.id;

      if (!marketAnalysisId) {
        throw new Error("상권분석 결과 ID가 응답에 없습니다.");
      }

      setAnalysisState({ businessId, analysis: result });
      setMarketLastQuery?.({ period: selectedOption.label });
      showMessage?.(`${selectedOption.label} 기준 상권분석이 완료되었습니다.`);
      navigate(`/app/market/detail/${marketAnalysisId}`);
    } catch {
      setErrorState({
        businessId,
        message: "상권분석 요청에 실패했습니다. 사업장 지역, 매출 데이터, 백엔드 로그를 확인해 주세요.",
      });
      showMessage?.("상권분석 요청에 실패했습니다.");
    } finally {
      setLoadingBusinessId((currentBusinessId) =>
        currentBusinessId === businessId ? null : currentBusinessId,
      );
    }
  };

  return (
    <Screen title="상권 분석" subtitle="사업장 행정동 상권 데이터와 내 장부 데이터를 기준으로 동일 업종 평균과 비교합니다.">
      <section className="card market-period-card">
        <div className="section-heading-row">
          <div>
            <h3>분석 기간 선택</h3>
            <p className="muted">직접 날짜가 아니라 서울시 API의 최신 완료 분기 기준으로 분석합니다.</p>
          </div>
          <button className="btn primary" type="button" onClick={createAnalysis} disabled={loading}>
            {loading ? "분석 중" : "상권분석 실행"}
          </button>
        </div>

        <div className="market-quarter-buttons" role="group" aria-label="상권 분석 기간 선택">
          {MARKET_PERIOD_OPTIONS.map((option) => (
            <button
              key={option.id}
              type="button"
              className={marketPeriod === option.label ? "active" : ""}
              onClick={() => setMarketPeriod(option.label)}
              disabled={loading}
            >
              {option.label}
            </button>
          ))}
        </div>

        <p className="market-period-notice">
          서울시 상권 데이터는 기준분기 단위로 제공됩니다. 생성된 결과는 이력으로 저장됩니다.
        </p>

        <div className="market-selected-period">
          <span>선택된 기준</span>
          <b>{selectedOption.label}</b>
          <small>{selectedOption.description}</small>
        </div>
      </section>

      {errorMessage && (
        <section className="card">
          <span className="tag">확인 필요</span>
          <p className="muted">{errorMessage}</p>
        </section>
      )}

      {!analysis && !loading && !errorMessage && (
        <section className="card">
          <span className="tag green">상권분석 대기</span>
          <h3>{activeBusiness?.name || "현재 사업장"}의 상권분석 결과가 아직 없습니다.</h3>
          <p className="muted">기간을 선택한 뒤 상권분석 실행 버튼을 눌러 실제 API 결과를 생성해 주세요.</p>
        </section>
      )}

      {analysis && (
        <>
          <section className="card market-single-compare-hero">
            <div>
              <span className="tag green">내 가게 비교</span>
              <h2>{activeBusiness?.name || analysis.summary?.businessName || "현재 사업장"}과 내 지역 동일 업종 평균을 비교합니다.</h2>
              <p className="muted">사업장 행정동과 동일 업종의 서울시 추정매출 데이터를 기준으로 비교합니다.</p>
              <p className="market-basis-line">
                분석 지역: {areaLabel || "서울특별시"} · 업종 기준: {analysis.summary?.salesServiceIndustryName || analysis.category} · 데이터 기준: {analysis.dataBaseYear}년 {analysis.dataBaseQuarter}분기
              </p>
            </div>
            <div className="dashboard-kpis compact market-hero-kpis">
              {summaryCards.slice(0, 3).map((card) => (
                <article className="mini-stat" key={card.key}>
                  <small>{card.label}</small>
                  <b>{card.value}</b>
                  <span>{card.caption}</span>
                </article>
              ))}
            </div>
          </section>

          <section className="market-analysis-summary-grid">
            {summaryCards.map((card) => (
              <article className={`card market-analysis-summary-card ${card.tone || "neutral"}`} key={card.key}>
                <small>{card.label}</small>
                <b>{card.value}</b>
                <span>{card.caption}</span>
              </article>
            ))}
            <article className="card market-analysis-summary-card">
              <small>분석 기준 기간</small>
              <b>{getPeriodLabel(analysis)}</b>
              <span>{analysis.startDate} ~ {analysis.endDate}</span>
            </article>
            <article className="card market-analysis-summary-card">
              <small>처리 상태</small>
              <b>{formatStatus(analysis.status)}</b>
              <span>{analysis.createdAt?.slice(0, 10)} 저장</span>
            </article>
          </section>

          <section className="card market-compare-table-card">
            <div className="section-heading-row">
              <div>
                <h3>내 가게 비교표</h3>
                <p className="muted">차이가 큰 항목은 확인 대상으로 표시하며 원인을 단정하지 않습니다.</p>
              </div>
              <span className="tag green">{analysis.periodLabel}</span>
            </div>
            <div className="market-compare-table">
              <div className="market-compare-row head"><span>항목</span><span>내 가게</span><span>내 지역 동일 업종</span><span>차이</span><span>기준</span></div>
              {compareRows.map((row) => (
                <div className="market-compare-row" key={row.key}>
                  <span><b>{row.label}</b></span>
                  <span>{row.mine}</span>
                  <span>{row.area}</span>
                  <span className={row.tone}>{row.diff}</span>
                  <span className="basis">{row.basis}</span>
                </div>
              ))}
            </div>
            <p className="muted">{analysis.compare?.message}</p>
          </section>

          <div className="grid three market-detail-compact-grid">
            <section className="card market-compact-card">
              <h3>내부 장부 집계</h3>
              <p className="muted">같은 기간의 주문 데이터를 집계합니다.</p>

              <div className="market-compact-metrics">
                <div>
                  <small>집계 상태</small>
                  <b>{formatStatus(analysis.internalData?.status)}</b>
                </div>
                <div>
                  <small>주문 건수</small>
                  <b>{analysis.internalData?.orderCount?.toLocaleString?.() || "-"}건</b>
                </div>
                <div>
                  <small>내 가게 매출</small>
                  <b>{formatWon(analysis.internalData?.mySales)}</b>
                </div>
                <div>
                  <small>내 객단가</small>
                  <b>{formatWon(analysis.internalData?.myTicket)}</b>
                </div>
              </div>

              <p className="market-compact-note">
                {analysis.internalData?.startDate} ~ {analysis.internalData?.endDate}
              </p>
            </section>

            <section className="card market-compact-card">
              <h3>요일별 추정매출</h3>
              <p className="muted">사업장 행정동 기준 추정매출 요일별 평균 매출 분포입니다.</p>
              <DistributionRows items={dayItems} />
            </section>

            <section className="card market-compact-card">
              <h3>시간대별 추정매출</h3>
              <p className="muted">사업장 행정동 기준 추정매출 시간대별 평균 매출 분포입니다.</p>
              <DistributionRows items={timeItems} />
            </section>
          </div>
        </>
      )}
    </Screen>
  );
}
