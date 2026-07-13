import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import marketApi, { canUseMarketApi } from "./marketApi";
import MarketAnalysisResultView from "./MarketAnalysisResultView";

function getMarketAnalysisId(pathname = "") {
  const match = pathname.match(/\/app\/market\/detail\/([^/?#]+)/);
  if (!match) return null;

  const parsed = Number(match[1]);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

export default function MarketDetailScreen({ ctx }) {
  const { page, Screen, activeBusiness, showMessage } = ctx;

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
      ? "상권분석 서비스를 이용할 수 없습니다. 잠시 후 다시 시도해 주세요."
      : "";
  const hasCurrentDetail = detailState.marketAnalysisId === marketAnalysisId;
  const analysis = hasCurrentDetail ? detailState.analysis : null;
  const loading = canRequestDetail && !hasCurrentDetail;
  const errorMessage =
    validationError || (hasCurrentDetail ? detailState.errorMessage : "");

  useEffect(() => {
    if (!canRequestDetail) return undefined;

    let cancelled = false;

    marketApi
      .getAnalysisDetail(marketAnalysisId)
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
    <Screen
      title="상권분석 결과 상세"
      subtitle="생성된 상권분석 결과와 이력 상세 조회가 같은 화면으로 표시됩니다."
    >
      <section className="card market-period-card">
        <div className="section-heading-row">
          <div>
            <span className="tag green">상세 결과</span>
            <h3>{analysis?.periodLabel || "상권분석 결과"}</h3>
            <p className="muted">
              저장된 기준 기간과 비교 지표를 다시 확인합니다.
            </p>
          </div>
          <div className="button-row">
            <button
              className="btn ghost"
              type="button"
              onClick={() => navigate("/app/market-history")}
            >
              이력으로
            </button>
            <button
              className="btn ghost"
              type="button"
              onClick={() => navigate("/app/market")}
            >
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
        <MarketAnalysisResultView
          analysis={analysis}
          businessName={activeBusiness?.name}
        />
      )}
    </Screen>
  );
}
