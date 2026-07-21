import { useCallback, useEffect, useRef, useState } from "react";

import DateField from "../../atoms/DateField";
import {
  formatNumericDateTime,
  formatPoint,
  formatSignedPoint,
} from "../../common/format.js";
import { getAppPathForPage } from "../../common/internalRoutes";
import OwnerModalPortal from "../common/OwnerModalPortal";
import {
  buildPaymentSearchParams,
  buildPointHistorySearchParams,
} from "../../common/serverSearchParams";
import pointApi, { canUsePointApi } from "./pointApi";
import { toAiPointUsageRow } from "./aiPointUsageMapper";
import { toPaymentRow } from "./paymentRowMapper";
import { requestPortOnePayment } from "./portoneBrowserSdk";
import { EMPTY_POINT_PAGE_INFO, getSafeHistoryPage } from "./pointHistoryState";

function formatDateValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function createDefaultPointPeriod(baseDate = new Date()) {
  const start = new Date(baseDate);
  start.setDate(baseDate.getDate() - 30);
  return {
    start: formatDateValue(start),
    end: formatDateValue(baseDate),
  };
}

function parseRowDate(at) {
  const datePart = String(at || "").split(" ")[0];
  const [year, month, day] = datePart.split(".");
  if (!year || !month || !day) return "";
  return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
}

function toPointHistoryRow(row) {
  return {
    at: formatNumericDateTime(row.createdAt),
    user: row.referenceType === "DIAGNOSIS" ? row.reason : " ",
    type: row.type,
    amount: formatSignedPoint(Number(row.amount || 0)),
    feature: row.feature,
    reason: row.reason,
    balance: formatPoint(Number(row.balance || 0)),
  };
}

export default function PointManagementScreen({ ctx }) {
  const {
    page,
    Screen,
    showMessage,
    diagnosisHistory = [],
    setSelectedHistoryDiagnosis,
    setSelectedPerformanceResultId,
    go,
    pointApiEnabled: pointApiEnabledFromContext,
  } = ctx;
  const [mainTab, setMainTab] = useState("point");
  const [selectedAmount, setSelectedAmount] = useState("30000");
  const [customAmount, setCustomAmount] = useState("");
  const [historyType, setHistoryType] = useState("ai");
  const [pointQuery, setPointQuery] = useState("");
  const [paymentQuery, setPaymentQuery] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("all");
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [period, setPeriod] = useState(() => createDefaultPointPeriod());
  const [paymentRows, setPaymentRows] = useState([]);
  const [pointRows, setPointRows] = useState([]);
  const [pointPageInfo, setPointPageInfo] = useState({
    history: EMPTY_POINT_PAGE_INFO,
    payment: EMPTY_POINT_PAGE_INFO,
  });
  const [currentBalance, setCurrentBalance] = useState(null);
  const [processingRefunds, setProcessingRefunds] = useState({});
  const [pointApiLoading, setPointApiLoading] = useState(false);
  const [paymentProcessing, setPaymentProcessing] = useState(false);
  const [pointPage, setPointPage] = useState(1);
  const [paymentPage, setPaymentPage] = useState(1);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const itemsPerPage = 7;
  const showMessageRef = useRef(showMessage);
  const requestSequenceRef = useRef(0);
  const chargeAmount =
    selectedAmount === "custom"
      ? Number(customAmount || 0)
      : Number(selectedAmount);
  const customTooSmall =
    selectedAmount === "custom" && chargeAmount > 0 && chargeAmount < 10000;
  const pointApiEnabled = pointApiEnabledFromContext ?? canUsePointApi();

  useEffect(() => {
    showMessageRef.current = showMessage;
  }, [showMessage]);

  const refreshPointData = useCallback(
    async ({ quiet = false } = {}) => {
      if (!pointApiEnabled) return;

      const requestId = requestSequenceRef.current + 1;
      requestSequenceRef.current = requestId;
      await Promise.resolve();
      if (requestId !== requestSequenceRef.current) return;
      setPointApiLoading(true);
      try {
        const pointSearchParams = buildPointHistorySearchParams({
          page: pointPage,
          size: itemsPerPage,
          keyword: pointQuery,
          historyType,
          startDate: period.start,
          endDate: period.end,
        });
        const activeHistoryRequest =
          mainTab === "point"
            ? historyType === "ai"
              ? pointApi.getAiUsagesPage(pointSearchParams)
              : pointApi.getHistoriesPage(pointSearchParams)
            : pointApi.getPaymentsPage(
                buildPaymentSearchParams({
                  page: paymentPage,
                  size: itemsPerPage,
                  keyword: paymentQuery,
                  status: paymentStatus,
                  startDate: period.start,
                  endDate: period.end,
                }),
              );
        const [balanceResponse, historyResponse] = await Promise.all([
          pointApi.getBalance(),
          activeHistoryRequest,
        ]);
        if (requestId !== requestSequenceRef.current) return;

        setCurrentBalance(Number(balanceResponse?.balance || 0));
        if (mainTab === "point") {
          const nextPageInfo =
            historyResponse?.pageInfo || EMPTY_POINT_PAGE_INFO;
          const nextPage = getSafeHistoryPage(
            pointPage,
            nextPageInfo.totalPages,
          );
          setPointPageInfo((prev) => ({
            ...prev,
            history: nextPageInfo,
          }));
          if (nextPage !== pointPage) {
            setPointPage(nextPage);
            return;
          }
          setPointRows(
            Array.isArray(historyResponse?.items)
              ? historyResponse.items.map(
                  historyType === "ai" ? toAiPointUsageRow : toPointHistoryRow,
                )
              : [],
          );
        } else {
          const nextPageInfo =
            historyResponse?.pageInfo || EMPTY_POINT_PAGE_INFO;
          const nextPage = getSafeHistoryPage(
            paymentPage,
            nextPageInfo.totalPages,
          );
          setPointPageInfo((prev) => ({
            ...prev,
            payment: nextPageInfo,
          }));
          if (nextPage !== paymentPage) {
            setPaymentPage(nextPage);
            return;
          }
          setPaymentRows(
            Array.isArray(historyResponse?.items)
              ? historyResponse.items.map(toPaymentRow)
              : [],
          );
        }
      } catch (error) {
        if (requestId === requestSequenceRef.current && !quiet) {
          showMessageRef.current(
            `포인트 정보를 불러오지 못했습니다. ${error?.message || "다시 시도해주세요."}`,
          );
        }
      } finally {
        if (requestId === requestSequenceRef.current) {
          setPointApiLoading(false);
        }
      }
    },
    [
      historyType,
      itemsPerPage,
      mainTab,
      paymentPage,
      paymentQuery,
      paymentStatus,
      period.end,
      period.start,
      pointApiEnabled,
      pointPage,
      pointQuery,
    ],
  );

  useEffect(() => {
    let active = true;

    async function loadPointData() {
      await Promise.resolve();
      if (active) {
        await refreshPointData({ quiet: true });
      }
    }

    void loadPointData();
    return () => {
      active = false;
      requestSequenceRef.current += 1;
    };
  }, [refreshPointData, refreshVersion]);

  const pointTotalPages = Math.max(
    1,
    Number(pointPageInfo.history.totalPages || 1),
  );
  const paymentTotalPages = Math.max(
    1,
    Number(pointPageInfo.payment.totalPages || 1),
  );
  const safePointPage = Math.min(pointPage, pointTotalPages);
  const safePaymentPage = Math.min(paymentPage, paymentTotalPages);
  const currentPointRows = pointRows;
  const currentPaymentRows = paymentRows;

  const openDiagnosis = (purpose) => {
    const match =
      diagnosisHistory.find((item) =>
        String(item.purpose).includes(purpose.split(" ")[0]),
      ) || diagnosisHistory[0];
    if (match) setSelectedHistoryDiagnosis(match);
    go("diagnosis-result");
  };

  const openAiUsageDetail = (row) => {
    if (!row?.detailAvailable || !row?.referenceId) return;

    if (row.referenceType === "DIAGNOSIS") {
      setSelectedHistoryDiagnosis?.({
        diagnosisId: row.referenceId,
        id: row.referenceId,
        status: "COMPLETED",
      });
      go("diagnosis-history-detail");
      return;
    }

    if (row.referenceType === "PERFORMANCE_TRACKING") {
      setSelectedPerformanceResultId?.(row.referenceId);
      go("performance-history-detail");
    }
  };

  const openReceiptPopup = (receiptUrl) => {
    if (!receiptUrl) return;

    const popupWidth = 450;
    const popupHeight = 700;
    const left = window.screen.width / 2 - popupWidth / 2;
    const top = window.screen.height / 2 - popupHeight / 2;

    window.open(
      receiptUrl,
      "PortOneReceiptPopup",
      `width=${popupWidth},height=${popupHeight},left=${left},top=${top},scrollbars=yes,resizable=yes`,
    );
  };

  const isRefundEligible = (item) => {
    if (item.status !== "결제 완료") return false;
    if (!item.pointsUnused) return false;

    const rowDate = parseRowDate(item.at);
    if (!rowDate) return false;

    const paidAt = new Date(rowDate);
    if (Number.isNaN(paidAt.getTime())) return false;

    const diffDays = (new Date() - paidAt) / (1000 * 60 * 60 * 24);
    return diffDays <= 7;
  };

  const getRefundButtonState = (item) => {
    if (item.status === "결제 취소") {
      return { label: "취소완료", disabled: true, primary: false };
    }
    if (item.status === "환불완료") {
      return { label: "환불불가", disabled: true, primary: false };
    }
    if (isRefundEligible(item)) {
      return { label: "환불신청", disabled: false, primary: true };
    }
    return { label: "환불불가", disabled: true, primary: false };
  };

  const requestPayment = async () => {
    if (
      !pointApiEnabled ||
      !chargeAmount ||
      customTooSmall ||
      paymentProcessing
    )
      return;

    setPaymentProcessing(true);
    try {
      const preparedPayment = await pointApi.preparePayment(chargeAmount);
      const portOneResponse = await requestPortOnePayment(preparedPayment);

      if (portOneResponse?.code) {
        throw new Error(
          portOneResponse.message || "PortOne 결제가 완료되지 않았습니다.",
        );
      }
      if (!portOneResponse?.paymentId) {
        throw new Error("PortOne 결제 응답에 paymentId가 없습니다.");
      }

      const completedPayment = await pointApi.completePayment(portOneResponse);

      setCurrentBalance(Number(completedPayment?.balance || 0));
      setRefreshVersion((prev) => prev + 1);
      setPaymentOpen(false);
      showMessage(`${chargeAmount.toLocaleString()}P 충전이 완료되었습니다.`);
    } catch (error) {
      showMessage(
        `결제 처리에 실패했습니다. ${error?.message || "다시 시도해주세요."}`,
      );
    } finally {
      setPaymentProcessing(false);
    }
  };

  const requestRefund = async (item) => {
    if (!pointApiEnabled || !isRefundEligible(item)) return;
    setProcessingRefunds((prev) => ({ ...prev, [item.orderId]: true }));

    try {
      const response = await pointApi.refundPayment(
        item.orderId,
        "사용자 요청 환불",
      );
      setCurrentBalance(Number(response?.balance || 0));
      setRefreshVersion((prev) => prev + 1);
      showMessage(
        `환불이 완료되었습니다. 현재 보유 포인트: ${formatPoint(Number(response?.balance || 0))}`,
      );
    } catch (error) {
      showMessage(
        `환불 요청에 실패했습니다. ${error?.message || "다시 시도해주세요."}`,
      );
    } finally {
      setProcessingRefunds((prev) => {
        const next = { ...prev };
        delete next[item.orderId];
        return next;
      });
    }
  };

  if (page !== "points") return null;

  return (
    <Screen
      title="포인트 & 결제 내역 관리"
      subtitle="포인트 내역과 결제 내역을 구분하여 확인하고 관리합니다."
      className="point-management-screen"
    >
      <div
        className="tab-row point-history-tabs point-management-tabs"
        role="tablist"
        aria-label="포인트 및 결제 내역"
      >
        <button
          id="point-history-tab"
          className={mainTab === "point" ? "active" : ""}
          type="button"
          role="tab"
          aria-controls="point-history-panel"
          aria-selected={mainTab === "point"}
          onClick={() => setMainTab("point")}
        >
          포인트 내역
        </button>
        <button
          id="payment-history-tab"
          className={mainTab === "payment" ? "active" : ""}
          type="button"
          role="tab"
          aria-controls="payment-history-panel"
          aria-selected={mainTab === "payment"}
          onClick={() => setMainTab("payment")}
        >
          결제 내역
        </button>
      </div>

      {mainTab === "point" && (
        <div
          id="point-history-panel"
          role="tabpanel"
          aria-labelledby="point-history-tab"
          aria-busy={pointApiLoading}
        >
          <section className="point-hero-grid point-unified-hero">
            <div className="card point-balance-card">
              <span className="eyebrow">현재 보유 포인트</span>
              <h2>
                {currentBalance === null ? "-" : formatPoint(currentBalance)}
              </h2>
              <p>충전, 사용, 환불 등의 모든 포인트 증감 내역이 기록됩니다.</p>
              <p>AI 진단 1회 요청 시 5,000P가 차감됩니다.</p>
              {pointApiLoading && (
                <p className="muted">포인트 정보를 새로 불러오는 중입니다.</p>
              )}
            </div>
            <div className="card point-charge-card">
              <div>
                <b>포인트 충전</b>
                <p className="muted">
                  필요한 금액을 선택한 뒤 결제 수단을 확인합니다.
                </p>
              </div>
              <div className="point-charge-options">
                {["10000", "30000", "50000"].map((point) => (
                  <button
                    className={selectedAmount === point ? "active" : ""}
                    key={point}
                    onClick={() => setSelectedAmount(point)}
                    type="button"
                  >
                    {Number(point).toLocaleString()}P
                  </button>
                ))}
                <button
                  className={selectedAmount === "custom" ? "active" : ""}
                  onClick={() => setSelectedAmount("custom")}
                  type="button"
                >
                  직접 입력
                </button>
              </div>

              {selectedAmount === "custom" && (
                <label className="point-custom-input">
                  직접 충전 금액
                  <input
                    inputMode="numeric"
                    value={customAmount}
                    onChange={(event) =>
                      setCustomAmount(event.target.value.replace(/\D/g, ""))
                    }
                    placeholder="최소 10,000P"
                  />
                  {customTooSmall && (
                    <small className="negative-text">
                      직접입력 충전은 최소 10,000P부터 가능합니다.
                    </small>
                  )}
                </label>
              )}
              <button
                className="primary"
                disabled={
                  !pointApiEnabled ||
                  !chargeAmount ||
                  customTooSmall ||
                  paymentProcessing
                }
                onClick={() => setPaymentOpen(true)}
                type="button"
              >
                {paymentProcessing ? "처리중..." : "충전하기"}
              </button>
            </div>
          </section>

          <section className="card point-guide-card">
            <h3>포인트 이용안내</h3>
            <p className="muted">
              <strong>최소충전</strong> : 포인트는 최소 10,000P부터 자유롭게
              충전할 수 있습니다.
            </p>
            <p className="muted">
              <strong>차감기준</strong> : AI 진단 기능 요청 시 1회당 5,000P가
              즉시 차감됩니다.
            </p>
            <p className="muted">
              <strong>유효기간</strong> : 포인트의 유효기간은 충전일로부터 5년간
              유지됩니다.
            </p>
            <p className="muted">
              <strong>환불안내</strong> : 충전 후 미사용 포인트에 한해 7일 이내
              전액 환불 가능합니다.
            </p>
          </section>

          <section className="card point-separated-history-card">
            <div className="section-heading-row">
              <div>
                <h3>포인트 내역</h3>
                <p className="muted">
                  조회 조건에 맞는 포인트 충전, 사용 및 환불 내역입니다.
                </p>
              </div>
            </div>

            <div className="point-history-filter-grid point-separated-filter-grid">
              <DateField
                label="조회 시작"
                value={period.start}
                onChange={(value) => {
                  setPeriod((prev) => ({ ...prev, start: value }));
                  setPointPage(1);
                  setPaymentPage(1);
                }}
              />
              <DateField
                label="조회 종료"
                value={period.end}
                min={period.start}
                onChange={(value) => {
                  setPeriod((prev) => ({ ...prev, end: value }));
                  setPointPage(1);
                  setPaymentPage(1);
                }}
              />
              <label>
                내역 구분
                <select
                  value={historyType}
                  onChange={(event) => {
                    setHistoryType(event.target.value);
                    setPointPage(1);
                  }}
                >
                  <option value="ai">AI 사용 내역</option>
                  <option value="all">전체 Point 내역</option>
                  <option value="usage">포인트 사용</option>
                  <option value="charge">충전</option>
                  <option value="refund">환불</option>
                </select>
              </label>
              <label className="point-history-query-field">
                포인트 내역 검색
                <input
                  value={pointQuery}
                  onChange={(event) => {
                    setPointQuery(event.target.value);
                    setPointPage(1);
                  }}
                  placeholder="사용 기능, AI 사용내역 검색"
                />
              </label>
            </div>

            {historyType === "ai" ? (
              <div className="structure-table point-history-fixed-table point-separated-history-table point-ai-usage-table">
                <div className="structure-table-head">
                  <span>일시</span>
                  <span>이용 내역</span>
                  <span>사용 기능</span>
                  <span>처리 결과</span>
                  <span>Point 내역</span>
                  <span>잔여</span>
                  <span>상세</span>
                </div>

                {currentPointRows.map((row, index) => (
                  <div
                    className="structure-table-row point-ai-usage-row"
                    key={`${row.requestedAt}-${row.referenceType}-${row.referenceId || index}`}
                  >
                    <span>{row.requestedAt}</span>
                    <span className="point-ai-usage-reason">{row.reason}</span>
                    <span>{row.feature}</span>
                    <span className="point-ai-result-cell">
                      <b className={`point-ai-result-badge ${row.result.tone}`}>
                        {row.result.label}
                      </b>
                      <small>{row.result.description}</small>
                    </span>
                    <span className="point-ai-change-cell">
                      <b>{row.netPointChange}</b>
                      {row.refundedPoints > 0 && (
                        <small>{row.pointSummary}</small>
                      )}
                    </span>
                    <span>{row.balanceAfter}</span>
                    <span>
                      <button
                        className="ghost point-ai-detail-button"
                        type="button"
                        disabled={!row.detailAvailable}
                        onClick={() => openAiUsageDetail(row)}
                      >
                        {row.detailAvailable ? "상세 보기" : "-"}
                      </button>
                    </span>
                  </div>
                ))}

                {currentPointRows.length === 0 && (
                  <div className="structure-table-row empty-fixed-row">
                    <span>조회 조건에 맞는 AI 사용 내역이 없습니다.</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="structure-table point-history-fixed-table point-separated-history-table point-history-table-point">
                <div className="structure-table-head">
                  <span>일시</span>
                  <span>대상(이용처)</span>
                  <span>포인트</span>
                  <span>사용 기능</span>
                  <span>AI 사용내역</span>
                  <span>잔여</span>
                </div>

                {currentPointRows.map((row, index) => {
                  const hasDiagnosisLink =
                    row.feature === "AI 진단" && Boolean(row.reason);
                  const rowKey = `${row.at}-${row.type}-${index}`;
                  const rowCells = (
                    <>
                      <span>{row.at}</span>
                      <span>{row.type === "사용" ? row.user : "-"}</span>
                      <span>{row.amount}</span>
                      <span>{row.feature}</span>
                      <span>{hasDiagnosisLink ? row.reason : "-"}</span>
                      <span>{row.balance}</span>
                    </>
                  );

                  return hasDiagnosisLink ? (
                    <a
                      className="structure-table-row point-history-linked-row"
                      key={rowKey}
                      href={getAppPathForPage("diagnosis-result")}
                      aria-label={`${row.reason} AI 사용내역 열기`}
                      onClick={(event) => {
                        event.preventDefault();
                        openDiagnosis(row.reason);
                      }}
                    >
                      {rowCells}
                    </a>
                  ) : (
                    <div className="structure-table-row" key={rowKey}>
                      {rowCells}
                    </div>
                  );
                })}

                {currentPointRows.length === 0 && (
                  <div className="structure-table-row empty-fixed-row">
                    <span>조회 조건에 맞는 포인트 내역이 없습니다.</span>
                  </div>
                )}
              </div>
            )}

            <div className="pagination-row point-history-pagination">
              <button
                className="ghost"
                disabled={safePointPage === 1}
                onClick={() => setPointPage((prev) => Math.max(prev - 1, 1))}
                type="button"
              >
                이전
              </button>
              <span>
                {safePointPage} / {pointTotalPages}
              </span>
              <button
                className="ghost"
                disabled={safePointPage === pointTotalPages}
                onClick={() =>
                  setPointPage((prev) => Math.min(prev + 1, pointTotalPages))
                }
                type="button"
              >
                다음
              </button>
            </div>
          </section>
        </div>
      )}

      {mainTab === "payment" && (
        <section
          id="payment-history-panel"
          className="card point-separated-history-card"
          role="tabpanel"
          aria-labelledby="payment-history-tab"
          aria-busy={pointApiLoading}
        >
          <div className="section-heading-row">
            <div>
              <h3>결제 내역</h3>
              <p className="muted">
                포인트 충전 결제 내역을 결제 상태와 주문번호로 조회합니다.
              </p>
              {pointApiLoading && (
                <p className="muted">결제 내역을 새로 불러오는 중입니다.</p>
              )}
            </div>
          </div>

          <div className="point-history-filter-grid point-separated-filter-grid">
            <DateField
              label="조회 시작"
              value={period.start}
              onChange={(value) => {
                setPeriod((prev) => ({ ...prev, start: value }));
                setPointPage(1);
                setPaymentPage(1);
              }}
            />
            <DateField
              label="조회 종료"
              value={period.end}
              min={period.start}
              onChange={(value) => {
                setPeriod((prev) => ({ ...prev, end: value }));
                setPointPage(1);
                setPaymentPage(1);
              }}
            />
            <label>
              결제 상태
              <select
                value={paymentStatus}
                onChange={(event) => {
                  setPaymentStatus(event.target.value);
                  setPaymentPage(1);
                }}
              >
                <option value="all">전체</option>
                <option value="결제완료">결제 완료</option>
                <option value="입금확인중">입금 확인중</option>
                <option value="결제취소">결제 취소</option>
                <option value="환불완료">환불 완료</option>
              </select>
            </label>
            <label className="point-history-query-field">
              결제 내역 검색
              <input
                value={paymentQuery}
                onChange={(event) => {
                  setPaymentQuery(event.target.value);
                  setPaymentPage(1);
                }}
                placeholder="결제 수단, 주문번호 검색"
              />
            </label>
          </div>

          <div className="structure-table point-history-fixed-table point-separated-history-table point-history-table-payment">
            <div className="structure-table-head">
              <span>일시</span>
              <span>결제 수단</span>
              <span>결제 금액</span>
              <span>충전 포인트</span>
              <span>상태</span>
              <span>주문번호</span>
              <span>환불하기</span>
            </div>

            {currentPaymentRows.map((row, index) => {
              const refundState = getRefundButtonState(row);
              return (
                <div
                  className="structure-table-row"
                  key={row.orderId || `${row.at}-${index}`}
                >
                  <span>{row.at}</span>
                  <span>{row.method}</span>
                  <span>{row.amount}</span>
                  <span>{row.points}</span>
                  <span>{row.status}</span>
                  <span>
                    {row.receiptUrl ? (
                      <button
                        className="linklike"
                        onClick={() => openReceiptPopup(row.receiptUrl)}
                        type="button"
                      >
                        {row.orderId}
                      </button>
                    ) : (
                      row.orderId
                    )}
                  </span>
                  <span className="point-history-status-cell">
                    <button
                      className={refundState.primary ? "primary" : "ghost"}
                      type="button"
                      onClick={() => requestRefund(row)}
                      disabled={
                        refundState.disabled || processingRefunds[row.orderId]
                      }
                    >
                      {processingRefunds[row.orderId]
                        ? "처리중..."
                        : refundState.label}
                    </button>
                  </span>
                </div>
              );
            })}

            {currentPaymentRows.length === 0 && (
              <div className="structure-table-row empty-fixed-row">
                <span>조회 조건에 맞는 결제 내역이 없습니다.</span>
              </div>
            )}
          </div>

          <div className="pagination-row point-history-pagination">
            <button
              className="ghost"
              disabled={safePaymentPage === 1}
              onClick={() => setPaymentPage((prev) => Math.max(prev - 1, 1))}
              type="button"
            >
              이전
            </button>
            <span>
              {safePaymentPage} / {paymentTotalPages}
            </span>
            <button
              className="ghost"
              disabled={safePaymentPage === paymentTotalPages}
              onClick={() =>
                setPaymentPage((prev) => Math.min(prev + 1, paymentTotalPages))
              }
              type="button"
            >
              다음
            </button>
          </div>
        </section>
      )}

      {paymentOpen && (
        <OwnerModalPortal>
          <div
            className="modal-backdrop"
            onMouseDown={() => setPaymentOpen(false)}
          >
          <section
            className="crud-modal point-payment-modal"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="crud-modal-header">
              <div>
                <small>포인트 결제</small>
                <h2>{chargeAmount.toLocaleString()}P 충전</h2>
              </div>
              <button onClick={() => setPaymentOpen(false)} type="button">
                ×
              </button>
            </div>
            <div className="crud-modal-body">
              <div className="payment-summary-box">
                <span>결제 금액</span>
                <b>{chargeAmount.toLocaleString()}원</b>
                <small>
                  PortOne TossPayments 테스트 채널로 결제창을 호출한 뒤 서버에서
                  결제 결과를 검증합니다.
                </small>
              </div>
              <label>
                결제 수단
                <select disabled={paymentProcessing}>
                  <option>TossPayments 카드 결제</option>
                </select>
              </label>
              <label className="check-row">
                <input type="checkbox" defaultChecked /> 결제 조건과 포인트 충전
                정책을 확인했습니다.
              </label>
              <div className="footer-actions">
                <button
                  className="ghost"
                  disabled={paymentProcessing}
                  onClick={() => setPaymentOpen(false)}
                  type="button"
                >
                  취소
                </button>
                <button
                  className="primary"
                  disabled={!pointApiEnabled || paymentProcessing}
                  onClick={requestPayment}
                  type="button"
                >
                  {paymentProcessing ? "처리중..." : "결제하기"}
                </button>
              </div>
            </div>
            </section>
          </div>
        </OwnerModalPortal>
      )}
    </Screen>
  );
}
