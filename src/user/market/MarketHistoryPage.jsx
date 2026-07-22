import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import Pagination from "../../common/Pagination";
import marketApi, { canUseMarketApi, toMarketStatusLabel } from "./marketApi";
import { toContentArray } from "../../common/apiResponseMapper";
import { formatPercent, formatWon } from "../../common/format";
import "../../styles/user/screens/market-history-polish.css";

const PAGE_SIZE = 5;
const EMPTY_PAGE_INFO = {
  number: 0,
  totalPages: 0,
  totalElements: 0,
  first: true,
  last: true,
};

function getBusinessId(activeBusiness) {
  const value = activeBusiness?.businessId ?? activeBusiness?.id;
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

function formatSignedPercent(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "-";
  return `${number > 0 ? "+" : ""}${formatPercent(number)}`;
}

function getMetricDetail(detail) {
  if (!detail || typeof detail !== "object") return null;
  return {
    mySales: detail.mySales,
    areaSales: detail.areaSales,
    salesGapRate: detail.compare?.salesGapRate,
    ticketGapRate: detail.compare?.ticketGapRate,
  };
}

export default function MarketHistoryScreen({ ctx }) {
  const { page, Screen, activeBusiness, showMessage } = ctx;

  const navigate = useNavigate();
  const businessId = getBusinessId(activeBusiness);

  const [historyRequest, setHistoryRequest] = useState({
    businessId: null,
    page: 0,
  });
  const [historyState, setHistoryState] = useState({
    businessId: null,
    page: 0,
    histories: [],
    pageInfo: EMPTY_PAGE_INFO,
    errorMessage: "",
  });
  const [historyMetrics, setHistoryMetrics] = useState({
    businessId: null,
    page: 0,
    byId: {},
  });

  const requestedPage =
    historyRequest.businessId === businessId ? historyRequest.page : 0;
  const hasCurrentHistory =
    historyState.businessId === businessId &&
    historyState.page === requestedPage;
  const canRequestHistory =
    page === "market-history" && Boolean(businessId) && canUseMarketApi();
  const histories = hasCurrentHistory ? historyState.histories : [];
  const pageInfo = hasCurrentHistory
    ? historyState.pageInfo
    : { ...EMPTY_PAGE_INFO, number: requestedPage };
  const loading = canRequestHistory && !hasCurrentHistory;
  const errorMessage = hasCurrentHistory ? historyState.errorMessage : "";
  const metricsById =
    historyMetrics.businessId === businessId &&
    historyMetrics.page === requestedPage
      ? historyMetrics.byId
      : {};

  useEffect(() => {
    if (!canRequestHistory) return undefined;

    let cancelled = false;
    setHistoryMetrics({ businessId, page: requestedPage, byId: {} });

    marketApi
      .listAnalyses({
        businessId,
        page: requestedPage,
        size: PAGE_SIZE,
      })
      .then((response) => {
        if (cancelled) return;

        const histories = toContentArray(response);
        const arrayResponse = Array.isArray(response);
        setHistoryState({
          businessId,
          page: requestedPage,
          histories,
          pageInfo: arrayResponse
            ? {
                number: 0,
                totalPages: histories.length ? 1 : 0,
                totalElements: histories.length,
                first: true,
                last: true,
              }
            : {
                number: response?.number ?? 0,
                totalPages: response?.totalPages ?? 0,
                totalElements: response?.totalElements ?? 0,
                first: Boolean(response?.first),
                last: Boolean(response?.last),
              },
          errorMessage: "",
        });

        const metricTargets = histories.filter(
          (item) => item?.marketAnalysisId,
        );
        Promise.allSettled(
          metricTargets.map((item) =>
            marketApi.getAnalysisDetail(item.marketAnalysisId),
          ),
        ).then((results) => {
          if (cancelled) return;
          const byId = {};
          results.forEach((result, index) => {
            const marketAnalysisId = metricTargets[index]?.marketAnalysisId;
            if (!marketAnalysisId) return;
            byId[marketAnalysisId] =
              result.status === "fulfilled"
                ? getMetricDetail(result.value)
                : null;
          });
          setHistoryMetrics({ businessId, page: requestedPage, byId });
        });
      })
      .catch(() => {
        if (cancelled) return;

        setHistoryState({
          businessId,
          page: requestedPage,
          histories: [],
          pageInfo: {
            ...EMPTY_PAGE_INFO,
            number: requestedPage,
          },
          errorMessage: "상권분석 이력을 불러오지 못했습니다.",
        });
        showMessage?.("상권분석 이력 조회에 실패했습니다.");
      });

    return () => {
      cancelled = true;
    };
  }, [businessId, canRequestHistory, requestedPage, showMessage]);

  if (page !== "market-history") return null;

  const openDetailPage = (marketAnalysisId) => {
    if (!marketAnalysisId) return;
    navigate(`/app/market/detail/${marketAnalysisId}`);
  };

  const latest = histories[0];

  return (
    <Screen
      title="상권분석 이력 조회"
      subtitle="이전에 실행한 상권 분석 기준 기간과 주요 비교 결과를 확인합니다."
    >
      <section className="card market-history-summary-card">
        <div>
          <span className="tag green">이력 조회</span>
          <h3>{activeBusiness?.name || "현재 사업장"} 상권 분석 이력</h3>
          <p className="muted">
            상세보기를 누르면 저장된 분석 결과 상세 페이지로 이동합니다.
          </p>
        </div>
        <div className="market-history-summary-stats">
          <article>
            <small>전체 분석 이력</small>
            <b>{pageInfo.totalElements}건</b>
          </article>
          <article>
            <small>최근 분석 기준</small>
            <b>
              {latest?.dataBaseYear && latest?.dataBaseQuarter
                ? `${latest.dataBaseYear}년 ${latest.dataBaseQuarter}분기`
                : "-"}
            </b>
          </article>
          <article>
            <small>현재 페이지</small>
            <b>
              {pageInfo.totalPages
                ? `${pageInfo.number + 1} / ${pageInfo.totalPages}`
                : "-"}
            </b>
          </article>
        </div>
      </section>

      {errorMessage && (
        <section className="card">
          <span className="tag">확인 필요</span>
          <p className="muted">{errorMessage}</p>
        </section>
      )}

      {!loading && !errorMessage && histories.length === 0 ? (
        <section className="card market-history-empty-card">
          <span className="tag green">분석 이력 없음</span>
          <h3>아직 저장된 상권분석 결과가 없습니다.</h3>
          <p className="muted">
            현재 사업장의 장부 데이터와 지역 동일 업종 지표를 비교하려면
            상권분석을 먼저 실행해 주세요.
          </p>
          <button
            className="btn primary"
            type="button"
            onClick={() => navigate("/app/market")}
          >
            상권분석 시작하기
          </button>
        </section>
      ) : (
      <section className="card market-history-table-card">
        <div className="section-heading-row">
          <div>
            <h3>상권 분석 이력</h3>
            <p className="muted">
              상세보기를 눌러 생성 당시와 동일한 결과 화면으로 이동합니다.
            </p>
          </div>
          <span className="tag">최근 분석순</span>
        </div>

        <div className="market-history-list">
          <div className="market-history-row head">
            <span>분석일</span>
            <span>선택 기간</span>
            <span>분석 기준 기간</span>
            <span>내 가게 매출</span>
            <span>내 지역 동일업종 평균</span>
            <span>매출 차이</span>
            <span>객단가 차이</span>
            <span>상태</span>
            <span>상세</span>
          </div>

          {loading && (
            <div className="market-history-row">
              <span>불러오는 중</span>
              <span>-</span>
              <span>-</span>
              <span>-</span>
              <span>-</span>
              <span>-</span>
              <span>-</span>
              <span>-</span>
              <span>-</span>
            </div>
          )}

          {!loading &&
            histories.map((row) => {
              const metricsResolved = Object.prototype.hasOwnProperty.call(
                metricsById,
                row.marketAnalysisId,
              );
              const metrics = metricsById[row.marketAnalysisId];
              return (
                <div className="market-history-row" key={row.marketAnalysisId}>
                  <span data-label="분석일">
                    <b>{row.createdAt?.replace("T", " ").slice(0, 16) || "-"}</b>
                  </span>
                  <span data-label="선택 기간">{row.periodLabel || "-"}</span>
                  <span data-label="분석 기준 기간">
                    {row.startDate && row.endDate
                      ? `${row.startDate} ~ ${row.endDate}`
                      : "-"}
                  </span>
                  <span data-label="내 가게 매출">
                    {!metricsResolved
                      ? "불러오는 중"
                      : metrics
                        ? formatWon(metrics.mySales)
                        : "확인 불가"}
                  </span>
                  <span data-label="동일업종 평균">
                    {!metricsResolved
                      ? "불러오는 중"
                      : metrics
                        ? formatWon(metrics.areaSales)
                        : "확인 불가"}
                  </span>
                  <span data-label="매출 차이">
                    {metrics
                      ? formatSignedPercent(metrics.salesGapRate)
                      : "-"}
                  </span>
                  <span data-label="객단가 차이">
                    {metrics
                      ? formatSignedPercent(metrics.ticketGapRate)
                      : "-"}
                  </span>
                  <span data-label="상태">
                    <em>{toMarketStatusLabel(row.status)}</em>
                  </span>
                  <span data-label="상세">
                    <button
                      className="btn ghost tiny"
                      type="button"
                      onClick={() => openDetailPage(row.marketAnalysisId)}
                    >
                      상세보기
                    </button>
                  </span>
                </div>
              );
            })}
        </div>

        {histories.length > 0 && (
          <Pagination
            page={pageInfo.number}
            totalPages={pageInfo.totalPages}
            pageBase={0}
            disabled={loading}
            onChange={(nextPage) =>
              setHistoryRequest({ businessId, page: nextPage })
            }
            ariaLabel="상권분석 이력 페이지 이동"
          />
        )}
      </section>
      )}
    </Screen>
  );
}
