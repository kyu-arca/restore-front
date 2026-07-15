import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import marketApi, {
  canUseMarketApi,
  MARKET_PERIOD_OPTIONS,
  toMarketPeriodType,
} from "./marketApi";

function getBusinessId(activeBusiness) {
  const value = activeBusiness?.businessId ?? activeBusiness?.id;
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

async function readApiError(error) {
  const status = Number(error?.response?.status) || null;
  let message = "";

  try {
    const response = error?.response?.clone?.();
    if (response) {
      const body = await response.json();
      message = body?.message || body?.detail || body?.error || "";
    }
  } catch {
    // 오류 응답 본문이 JSON이 아니면 기본 안내 문구를 사용합니다.
  }

  return { status, message };
}

function toUserSafeMarketMessage(message, fallback) {
  const text = String(message || "").trim();
  return /[가-힣]/.test(text) ? text : fallback;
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
  const marketPeriodRef = useRef(marketPeriod);
  const analysisInFlightRef = useRef(false);
  const [loadingBusinessId, setLoadingBusinessId] = useState(null);
  const [errorState, setErrorState] = useState({
    businessId: null,
    message: "",
  });
  const [availabilityState, setAvailabilityState] = useState({
    businessId: null,
    data: null,
    loading: false,
    notReady: false,
    message: "",
  });

  const availability =
    availabilityState.businessId === businessId ? availabilityState.data : null;
  const periodOptions = availability?.periodOptions?.length
    ? availability.periodOptions
    : MARKET_PERIOD_OPTIONS.map((option) => ({
        ...option,
        periodType: option.id,
        available: false,
      }));
  const selectedOption =
    periodOptions.find(
      (item) =>
        item.label === marketPeriod ||
        item.periodType === toMarketPeriodType(marketPeriod),
    ) || periodOptions[0];
  const loading = loadingBusinessId === businessId;
  const errorMessage =
    errorState.businessId === businessId ? errorState.message : "";
  const marketDataNotReady =
    availabilityState.businessId === businessId && availabilityState.notReady;

  useEffect(() => {
    marketPeriodRef.current = marketPeriod;
  }, [marketPeriod]);

  useEffect(() => {
    let active = true;
    const timerId = window.setTimeout(() => {
      if (!active) return;

      if (page !== "market" || !businessId || !canUseMarketApi()) {
        setAvailabilityState({
          businessId,
          data: null,
          loading: false,
          notReady: false,
          message: "",
        });
        return;
      }

      setAvailabilityState({
        businessId,
        data: null,
        loading: true,
        notReady: false,
        message: "",
      });

      marketApi
        .getAvailablePeriods(businessId)
        .then((data) => {
          if (!active) return;
          setAvailabilityState({
            businessId,
            data,
            loading: false,
            notReady: false,
            message: "",
          });
          setErrorState({ businessId, message: "" });

          const currentType = toMarketPeriodType(marketPeriodRef.current);
          const current = data?.periodOptions?.find(
            (item) => item.periodType === currentType,
          );
          if (!current?.available) {
            const firstAvailable = data?.periodOptions?.find(
              (item) => item.available,
            );
            if (firstAvailable?.label) setMarketPeriod(firstAvailable.label);
          }
        })
        .catch(async (error) => {
          if (!active) return;
          console.error("[re:store] market available periods failed", error);
          const apiError = await readApiError(error);
          if (!active) return;

          const notReady = apiError.status === 409;
          const message = notReady
            ? toUserSafeMarketMessage(
                apiError.message,
                "관리자가 최신 상권 데이터를 준비하고 있습니다. 데이터 준비가 완료된 후 이용할 수 있습니다.",
              )
            : "분석 가능한 상권 데이터 기간을 불러오지 못했습니다.";

          setAvailabilityState({
            businessId,
            data: null,
            loading: false,
            notReady,
            message,
          });
          setErrorState({
            businessId,
            message: notReady ? "" : message,
          });
        });
    }, 0);

    return () => {
      active = false;
      window.clearTimeout(timerId);
    };
  }, [businessId, page, setMarketPeriod]);

  if (page !== "market") return null;

  const createAnalysis = async () => {
    if (analysisInFlightRef.current) return;

    if (!canUseMarketApi()) {
      setErrorState({
        businessId,
        message:
          "상권분석 서비스를 이용할 수 없습니다. 잠시 후 다시 시도해 주세요.",
      });
      return;
    }

    if (!businessId) {
      setErrorState({
        businessId,
        message: "상권분석을 실행할 사업장을 먼저 선택해 주세요.",
      });
      return;
    }

    if (!selectedOption?.available) {
      setErrorState({
        businessId,
        message:
          selectedOption?.unavailableReason ||
          "선택한 기간은 아직 분석할 수 없습니다.",
      });
      return;
    }

    analysisInFlightRef.current = true;
    setLoadingBusinessId(businessId);
    setErrorState({ businessId, message: "" });

    try {
      const result = await marketApi.createAnalysis({
        businessId,
        periodType:
          selectedOption.periodType || toMarketPeriodType(selectedOption.label),
      });

      const marketAnalysisId = result?.marketAnalysisId ?? result?.id;
      if (!marketAnalysisId) {
        throw new Error("상권분석 결과 ID가 응답에 없습니다.");
      }

      setMarketLastQuery?.({ period: selectedOption.label });
      showMessage?.(`${selectedOption.label} 기준 상권분석이 완료되었습니다.`);
      navigate(`/app/market/detail/${marketAnalysisId}`);
    } catch (error) {
      const apiError = await readApiError(error);
      setErrorState({
        businessId,
        message: toUserSafeMarketMessage(
          apiError.message,
          "상권분석 요청에 실패했습니다. 사업장 정보와 선택 기간의 데이터를 확인해 주세요.",
        ),
      });
      showMessage?.("상권분석 요청에 실패했습니다.");
    } finally {
      analysisInFlightRef.current = false;
      setLoadingBusinessId((currentBusinessId) =>
        currentBusinessId === businessId ? null : currentBusinessId,
      );
    }
  };

  return (
    <Screen
      title="상권 분석"
      subtitle="관리자가 준비한 서울시 상권 데이터와 같은 기간의 내 장부 데이터를 비교합니다."
    >
      <section className="card market-period-card">
        <div className="section-heading-row">
          <div>
            <h3>분석 기간 선택</h3>
            <p className="muted">
              DB에 준비된 최신 제공 분기를 기준으로 실제 분석 기간을 확인한 뒤
              실행합니다.
            </p>
          </div>
          <button
            className="btn primary"
            type="button"
            onClick={createAnalysis}
            disabled={
              loading || availabilityState.loading || !selectedOption?.available
            }
          >
            {loading ? "분석 중" : "선택 기간으로 분석"}
          </button>
        </div>

        {marketDataNotReady ? (
          <div className="market-data-preparing-card">
            <span className="tag green">상권 데이터 준비 중</span>
            <h4>현재 사용자에게 제공할 상권 데이터가 준비되지 않았습니다.</h4>
            <p>{availabilityState.message}</p>
            <small>
              관리자 화면에서 데이터 최신화가 완료되면 기간 선택과 분석 실행이
              활성화됩니다.
            </small>
          </div>
        ) : (
          <>
            <div
              className="market-quarter-buttons"
              role="group"
              aria-label="상권 분석 기간 선택"
            >
              {periodOptions.map((option) => (
                <button
                  key={option.periodType || option.id}
                  type="button"
                  className={`${marketPeriod === option.label ? "active" : ""} ${option.available ? "" : "unavailable"}`.trim()}
                  onClick={() => {
                    setMarketPeriod(option.label);
                    setErrorState({ businessId, message: "" });
                  }}
                  disabled={loading || availabilityState.loading}
                  aria-disabled={!option.available}
                  title={
                    option.available
                      ? option.displayPeriod
                      : option.unavailableReason
                  }
                >
                  <b>{option.label}</b>
                  <small>{option.displayPeriod || "데이터 확인 중"}</small>
                </button>
              ))}
            </div>

            <p className="market-period-notice">
              서울시 상권 데이터는 관리자가 분기별로 저장하며, 상권 데이터와 내
              장부가 모두 준비된 기간만 분석할 수 있습니다.
            </p>

            <div className="market-selected-period market-period-detail-grid">
              <div>
                <span>선택한 기간</span>
                <b>{selectedOption?.label || "-"}</b>
              </div>
              <div>
                <span>실제 분석 기간</span>
                <b>{selectedOption?.displayPeriod || "데이터 확인 중"}</b>
              </div>
              <div>
                <span>최신 제공 기준</span>
                <b>
                  {availability?.latestAvailableQuarter?.label || "확인 중"}
                </b>
              </div>
              <div>
                <span>비교 대상</span>
                <b>
                  {[
                    availability?.comparisonTarget?.adminDongName,
                    availability?.comparisonTarget?.industryName,
                  ]
                    .filter(Boolean)
                    .join(" · ") || "확인 중"}
                </b>
              </div>
              <div>
                <span>상권 데이터</span>
                <b
                  className={
                    selectedOption?.marketDataAvailable ? "ready" : "not-ready"
                  }
                >
                  {selectedOption?.marketDataAvailable
                    ? "준비 완료"
                    : "준비 필요"}
                </b>
              </div>
              <div>
                <span>내 장부 데이터</span>
                <b
                  className={
                    selectedOption?.ledgerDataAvailable ? "ready" : "not-ready"
                  }
                >
                  {selectedOption?.ledgerDataAvailable
                    ? "확인 완료"
                    : "확인 필요"}
                </b>
              </div>
              {!selectedOption?.available &&
                selectedOption?.unavailableReason && (
                  <p>{selectedOption.unavailableReason}</p>
                )}
            </div>
          </>
        )}
      </section>

      {errorMessage && (
        <section className="card">
          <span className="tag">확인 필요</span>
          <p className="muted">{errorMessage}</p>
        </section>
      )}
    </Screen>
  );
}
