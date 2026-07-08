import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { formatPercent, formatWon } from "../../common/format";
import marketApi, { canUseMarketApi } from "./marketApi";

function getMarketAnalysisId(pathname = "") {
  const match = pathname.match(/\/app\/market\/detail\/([^/?#]+)/);
  if (!match) return null;

  const parsed = Number(match[1]);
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

function normalizeChartItems(items = []) {
  return Array.isArray(items) ? items : [];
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

export default function MarketDetailScreen({ ctx }) {
  const {
    page,
    Screen,
    activeBusiness,
    showMessage,
  } = ctx;

  const location = useLocation();
  const navigate = useNavigate();
  const marketAnalysisId = getMarketAnalysisId(location.pathname);

  const [detailState, setDetailState] = useState({
    marketAnalysisId: null,
    analysis: null,
    errorMessage: "",
  });

  const canRequestDetail =
    page === "market-detail" && Boolean(marketAnalysisId) && canUseMarketApi();
  const validationError = !marketAnalysisId
    ? "상권분석 번호가 올바르지 않습니다."
    : !canUseMarketApi()
      ? "백엔드 API 연결 설정이 필요합니다."
      : "";
  const hasCurrentDetail = detailState.marketAnalysisId === marketAnalysisId;
  const analysis = hasCurrentDetail ? detailState.analysis : null;
  const loading = canRequestDetail && !hasCurrentDetail;
  const errorMessage = validationError || (hasCurrentDetail ? detailState.errorMessage : "");

  const summaryCards = useMemo(() => buildSummaryCards(analysis), [analysis]);
  const compareRows = useMemo(() => buildCompareRows(analysis), [analysis]);
  const dayItems = normalizeChartItems(analysis?.day?.items);
  const timeItems = normalizeChartItems(analysis?.time?.items);
  const areaLabel = [analysis?.sido, analysis?.sigungu, analysis?.dong]
    .filter(Boolean)
    .join(" ");

  useEffect(() => {
    if (!canRequestDetail) return undefined;

    let cancelled = false;

    marketApi.getAnalysisDetail(marketAnalysisId)
      .then((detail) => {
        if (cancelled) return;
        setDetailState({
          marketAnalysisId,
          analysis: detail,
          errorMessage: "",
        });
      })
      .catch(() => {
        if (cancelled) return;
        setDetailState({
          marketAnalysisId,
          analysis: null,
          errorMessage: "상권분석 상세 결과를 불러오지 못했습니다.",
        });
        showMessage?.("상권분석 상세 조회에 실패했습니다.");
      });

    return () => {
      cancelled = true;
    };
  }, [canRequestDetail, marketAnalysisId, showMessage]);

  if (page !== "market-detail") return null;

  return (
    <Screen title="상권분석 결과 상세" subtitle="생성된 상권분석 결과와 이력 상세 조회가 같은 화면으로 표시됩니다.">
      <section className="card market-period-card">
        <div className="section-heading-row">
          <div>
            <span className="tag green">상세 결과</span>
            <h3>{analysis?.periodLabel || "상권분석 결과"}</h3>
            <p className="muted">
              분석 ID {marketAnalysisId || "-"} · 저장된 기준 기간과 비교 지표를 다시 확인합니다.
            </p>
          </div>
          <div className="button-row">
            <button className="btn ghost" type="button" onClick={() => navigate("/app/market-history")}>
              이력으로
            </button>
            <button className="btn ghost" type="button" onClick={() => navigate("/app/market")}>
              새 분석
            </button>
          </div>
        </div>
      </section>

      {loading && (
        <section className="card">
          <span className="tag green">불러오는 중</span>
          <h3>상권분석 결과를 불러오고 있습니다.</h3>
          <p className="muted">잠시만 기다려 주세요.</p>
        </section>
      )}

      {errorMessage && !loading && (
        <section className="card">
          <span className="tag">확인 필요</span>
          <p className="muted">{errorMessage}</p>
        </section>
      )}

      {analysis && !loading && (
        <>
          <section className="card market-single-compare-hero">
            <div>
              <span className="tag green">내 가게 비교</span>
              <h2>
                {activeBusiness?.name || analysis.summary?.businessName || "현재 사업장"}과 내 지역 동일 업종 평균을 비교합니다.
              </h2>
              <p className="muted">
                사업장 행정동과 동일 업종의 서울시 추정매출 데이터를 기준으로 비교합니다.
              </p>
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
              <div className="market-compare-row head">
                <span>항목</span>
                <span>내 가게</span>
                <span>내 지역 동일 업종</span>
                <span>차이</span>
                <span>기준</span>
              </div>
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
