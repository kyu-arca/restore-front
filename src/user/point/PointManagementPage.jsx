import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import DateField from "../../atoms/DateField";
import {
  formatNumericDateTime,
  formatPoint,
  formatSignedPoint,
  formatWon,
} from "../../common/format.js";
import {
  buildPaymentSearchParams,
  buildPointHistorySearchParams,
} from "../../common/serverSearchParams";
import pointApi, { canUsePointApi } from "./pointApi";
import {
  diagnosisPointUses,
  paymentHistoryRows,
  pointHistoryRows,
} from "./pointMockData";
import { toPaymentRow } from "./paymentRowMapper";
import { requestPortOnePayment } from "./portoneBrowserSdk";
import {
  EMPTY_POINT_PAGE_INFO,
  filterUnifiedPointRows,
  getUnifiedFetchSize,
  getUnifiedTotalElements,
  getUnifiedTotalPages,
  shouldFetchPaymentRows,
  shouldFetchPointRows,
} from "./pointHistoryState";

function formatDateValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function createDefaultPointPeriod(baseDate = new Date()) {
  const start = new Date(baseDate);
  start.setDate(baseDate.getDate() - 15);
  const end = new Date(baseDate);
  end.setDate(baseDate.getDate() + 15);
  return {
    start: formatDateValue(start),
    end: formatDateValue(end),
  };
}

function parseRowDate(at) {
  const datePart = String(at || "").split(" ")[0];
  const [year, month, day] = datePart.split(".");
  if (!year || !month || !day) return "";
  return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
}

function parsePointValue(value) {
  return Number(String(value || "").replace(/[^0-9-]/g, "")) || 0;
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

function toUnifiedPointRow(row, index) {
  const actionLabel = row.feature === "AI 진단" && row.reason ? row.reason : "";

  return {
    id: `point-${row.at}-${row.type}-${index}`,
    source: "point",
    at: row.at,
    rowDate: parseRowDate(row.at),
    category: "포인트",
    type: row.type,
    target: row.type === "사용" ? row.user || "-" : "-",
    method: "-",
    amount: "-",
    points: row.amount,
    feature: row.feature || row.reason || "-",
    actionLabel,
    balanceOrStatus: row.balance,
    searchText: `${row.at} ${row.user || ""} ${row.type || ""} ${row.amount || ""} ${row.feature || ""} ${row.reason || ""} ${row.balance || ""}`,
  };
}

function toUnifiedPaymentRow(row, index) {
  return {
    id: row.orderId || `payment-${row.at}-${index}`,
    source: "payment",
    at: row.at,
    rowDate: parseRowDate(row.at),
    category: "결제",
    type: row.status,
    target: row.method,
    method: row.method,
    amount: row.amount,
    points: row.points,
    feature: "포인트 충전",
    actionLabel: row.orderId,
    balanceOrStatus: row.status,
    payment: row,
    searchText: `${row.at} ${row.method || ""} ${row.amount || ""} ${row.points || ""} ${row.status || ""} ${row.orderId || ""}`,
  };
}

function compareRowsDesc(a, b) {
  return `${b.rowDate} ${b.at}`.localeCompare(`${a.rowDate} ${a.at}`);
}

export default function PointManagementScreen({ ctx }) {
  const {
    page,
    Screen,
    showMessage,
    diagnosisHistory = [],
    setSelectedHistoryDiagnosis,
    go,
  } = ctx;
  const [selectedAmount, setSelectedAmount] = useState("30000");
  const [customAmount, setCustomAmount] = useState("");
  const [historyType, setHistoryType] = useState("all");
  const [historyQuery, setHistoryQuery] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("all");
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [period, setPeriod] = useState(() => createDefaultPointPeriod());
  const [paymentRows, setPaymentRows] = useState(paymentHistoryRows);
  const [pointRows, setPointRows] = useState(pointHistoryRows);
  const [pointPageInfo, setPointPageInfo] = useState({
    history: {
      ...EMPTY_POINT_PAGE_INFO,
      totalElements: pointHistoryRows.length,
    },
    payment: {
      ...EMPTY_POINT_PAGE_INFO,
      totalElements: paymentHistoryRows.length,
    },
  });
  const [currentBalance, setCurrentBalance] = useState(() =>
    parsePointValue(pointHistoryRows[0]?.balance || "0P"),
  );
  const [processingRefunds, setProcessingRefunds] = useState({});
  const [pointApiLoading, setPointApiLoading] = useState(false);
  const [paymentProcessing, setPaymentProcessing] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 7;
  const showMessageRef = useRef(showMessage);
  const chargeAmount =
    selectedAmount === "custom"
      ? Number(customAmount || 0)
      : Number(selectedAmount);
  const customTooSmall =
    selectedAmount === "custom" && chargeAmount > 0 && chargeAmount < 10000;

  useEffect(() => {
    showMessageRef.current = showMessage;
  }, [showMessage]);

  const refreshPointData = useCallback(
    async ({ quiet = false } = {}) => {
      if (!canUsePointApi()) return;

      await Promise.resolve();
      setPointApiLoading(true);
      try {
        const fetchSize = getUnifiedFetchSize(currentPage, itemsPerPage);
        const fetchPointRows = shouldFetchPointRows({
          historyType,
          paymentStatus,
        });
        const fetchPaymentRows = shouldFetchPaymentRows({
          historyType,
          paymentStatus,
        });
        const historyParams = buildPointHistorySearchParams({
          page: 1,
          size: fetchSize,
          keyword: historyQuery,
          historyType,
          startDate: period.start,
          endDate: period.end,
        });
        const paymentParams = buildPaymentSearchParams({
          page: 1,
          size: fetchSize,
          keyword: historyQuery,
          status: paymentStatus,
          startDate: period.start,
          endDate: period.end,
        });
        const emptyPage = { items: [], pageInfo: EMPTY_POINT_PAGE_INFO };
        const [balanceResponse, historyResponses, paymentResponses] =
          await Promise.all([
            pointApi.getBalance(),
            fetchPointRows
              ? pointApi.getHistoriesPage(historyParams)
              : Promise.resolve(emptyPage),
            fetchPaymentRows
              ? pointApi.getPaymentsPage(paymentParams)
              : Promise.resolve(emptyPage),
          ]);

        setCurrentBalance(Number(balanceResponse?.balance || 0));
        setPointRows(
          Array.isArray(historyResponses?.items)
            ? historyResponses.items.map(toPointHistoryRow)
            : [],
        );
        setPaymentRows(
          Array.isArray(paymentResponses?.items)
            ? paymentResponses.items.map(toPaymentRow)
            : [],
        );
        setPointPageInfo({
          history: historyResponses?.pageInfo || EMPTY_POINT_PAGE_INFO,
          payment: paymentResponses?.pageInfo || EMPTY_POINT_PAGE_INFO,
        });
      } catch (error) {
        if (!quiet) {
          showMessageRef.current(
            `포인트 정보를 불러오지 못했습니다. ${error?.message || "다시 시도해주세요."}`,
          );
        }
      } finally {
        setPointApiLoading(false);
      }
    },
    [
      currentPage,
      historyQuery,
      historyType,
      itemsPerPage,
      paymentStatus,
      period.end,
      period.start,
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
    };
  }, [refreshPointData]);

  const unifiedRows = useMemo(
    () =>
      [
        ...pointRows.map(toUnifiedPointRow),
        ...paymentRows.map(toUnifiedPaymentRow),
      ].sort(compareRowsDesc),
    [paymentRows, pointRows],
  );

  const filteredRows = useMemo(
    () =>
      filterUnifiedPointRows(unifiedRows, {
        historyType,
        paymentStatus,
        period,
        query: historyQuery,
      }),
    [historyQuery, historyType, paymentStatus, period, unifiedRows],
  );

  const apiTotalElements = getUnifiedTotalElements(
    pointPageInfo.history,
    pointPageInfo.payment,
  );
  const totalPages = canUsePointApi()
    ? getUnifiedTotalPages(apiTotalElements, itemsPerPage)
    : Math.max(1, Math.ceil(filteredRows.length / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const currentRows = filteredRows.slice(
    (safePage - 1) * itemsPerPage,
    safePage * itemsPerPage,
  );

  const openDiagnosis = (purpose) => {
    const match =
      diagnosisHistory.find((item) =>
        String(item.purpose).includes(purpose.split(" ")[0]),
      ) || diagnosisHistory[0];
    if (match) setSelectedHistoryDiagnosis(match);
    go("diagnosis-result");
  };

  const openReceiptPopup = (receiptUrl) => {
    const url =
      receiptUrl || "https://iniweb.inicis.com/DefaultBrand.do?m=receipt_card";
    const popupWidth = 450;
    const popupHeight = 700;
    const left = window.screen.width / 2 - popupWidth / 2;
    const top = window.screen.height / 2 - popupHeight / 2;

    window.open(
      url,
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
    if (!chargeAmount || customTooSmall || paymentProcessing) return;

    if (!canUsePointApi()) {
      const newBalance = currentBalance + chargeAmount;
      const now = new Date();
      const paymentId = `MOCK-ORD-${now.getTime()}`;
      setPaymentRows((prev) => [
        {
          at: formatNumericDateTime(now),
          method: "테스트 결제",
          amount: formatWon(chargeAmount),
          points: formatSignedPoint(chargeAmount),
          status: "결제 완료",
          orderId: paymentId,
          pointsUnused: true,
        },
        ...prev,
      ]);
      setPointRows((prev) => [
        {
          at: formatNumericDateTime(now),
          user: " ",
          type: "충전",
          amount: formatSignedPoint(chargeAmount),
          feature: "포인트 충전",
          reason: "PortOne TossPayments 테스트 결제",
          balance: formatPoint(newBalance),
        },
        ...prev,
      ]);
      setCurrentBalance(newBalance);
      setPaymentOpen(false);
      showMessage(`${chargeAmount.toLocaleString()}P 충전이 완료되었습니다.`);
      return;
    }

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
      await refreshPointData({ quiet: true });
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
    if (!isRefundEligible(item)) return;
    setProcessingRefunds((prev) => ({ ...prev, [item.orderId]: true }));

    try {
      if (canUsePointApi()) {
        const response = await pointApi.refundPayment(
          item.orderId,
          "사용자 요청 환불",
        );
        setCurrentBalance(Number(response?.balance || 0));
        await refreshPointData({ quiet: true });
        showMessage(
          `환불이 완료되었습니다. 현재 보유 포인트: ${formatPoint(Number(response?.balance || 0))}`,
        );
        return;
      }

      const refundPoints = parsePointValue(item.points);
      const newBalance = currentBalance - refundPoints;

      setPaymentRows((prev) =>
        prev.map((row) =>
          row.orderId === item.orderId
            ? {
                ...row,
                status: "환불완료",
                pointsUnused: false,
              }
            : row,
        ),
      );

      setPointRows((prev) => [
        {
          at: formatNumericDateTime(new Date()),
          user: " ",
          type: "환불",
          amount: formatSignedPoint(-refundPoints),
          feature: "포인트 환불",
          reason: "PortOne 환불",
          balance: formatPoint(newBalance),
        },
        ...prev,
      ]);
      setCurrentBalance(newBalance);
      showMessage(
        `환불이 완료되었습니다. 현재 보유 포인트: ${formatPoint(newBalance)}`,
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
      subtitle="포인트 충전, 사용, 결제 내역을 하나의 내역에서 확인하고 필터링합니다."
      className="point-management-screen"
    >
      <section className="point-hero-grid point-unified-hero">
        <div className="card point-balance-card">
          <span className="eyebrow">현재 보유 포인트</span>
          <h2>{formatPoint(currentBalance)}</h2>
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
            disabled={!chargeAmount || customTooSmall || paymentProcessing}
            onClick={() => setPaymentOpen(true)}
            type="button"
          >
            {paymentProcessing ? "처리중..." : "충전하기"}
          </button>
        </div>
      </section>

      <section className="grid two point-guide-grid">
        <article className="card ai-diagnosis-summary-card">
          <div className="section-heading-row">
            <div>
              <h3>AI 진단 사용 요약</h3>
            </div>
          </div>
          <div className="metric-list-vertical">
            <div className="metric-item-row">
              <span>전체 사용</span>
              <b>{diagnosisPointUses.length}회</b>
            </div>
            <div className="metric-item-row">
              <span>총 차감 포인트</span>
              <b>{(diagnosisPointUses.length * 5000).toLocaleString()}P</b>
            </div>
            <div className="metric-item-row">
              <span>최근 진단</span>
              <b>{diagnosisPointUses[0].at}</b>
            </div>
          </div>
        </article>
        <article className="card point-guide-card">
          <h3>포인트 이용안내</h3>
          <p className="muted">
            <strong>최소충전</strong> : 포인트는 최소 10,000P부터 자유롭게
            충전할 수 있습니다.
          </p>
          <p className="muted">
            <strong>차감기준</strong> : AI 진단 기능 요청 시 1회당 5,000P가 즉시
            차감됩니다.
          </p>
          <p className="muted">
            <strong>유효기간</strong> : 포인트의 유효기간은 충전일로부터 5년간
            유지됩니다.
          </p>
          <p className="muted">
            <strong>환불안내</strong> : 충전 후 미사용 포인트에 한해 7일 이내
            전액 환불 가능합니다.
          </p>
        </article>
      </section>

      <section className="card point-unified-history-card">
        <div className="section-heading-row">
          <div>
            <h3>통합 내역</h3>
            <p className="muted">
              포인트 증감과 결제 기록을 같은 기준으로 조회합니다.
            </p>
          </div>
        </div>

        <div className="point-history-filter-grid">
          <DateField
            label="조회 시작"
            value={period.start}
            onChange={(value) => {
              setPeriod((prev) => ({ ...prev, start: value }));
              setCurrentPage(1);
            }}
          />
          <DateField
            label="조회 종료"
            value={period.end}
            min={period.start}
            onChange={(value) => {
              setPeriod((prev) => ({ ...prev, end: value }));
              setCurrentPage(1);
            }}
          />
          <label>
            내역 구분
            <select
              value={historyType}
              onChange={(event) => {
                setHistoryType(event.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="all">전체</option>
              <option value="point">포인트</option>
              <option value="usage">포인트 사용</option>
              <option value="charge">충전</option>
              <option value="refund">환불</option>
              <option value="payment">결제</option>
            </select>
          </label>
          <label>
            결제 상태
            <select
              value={paymentStatus}
              onChange={(event) => {
                setPaymentStatus(event.target.value);
                setCurrentPage(1);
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
            통합 검색
            <input
              value={historyQuery}
              onChange={(event) => {
                setHistoryQuery(event.target.value);
                setCurrentPage(1);
              }}
              placeholder="진단 목적, 결제 수단, 주문번호 검색"
            />
          </label>
        </div>

        <div className="structure-table point-history-fixed-table point-unified-history-table">
          <div className="structure-table-head">
            <span>일시</span>
            <span>구분</span>
            <span>내역</span>
            <span>대상 / 결제 수단</span>
            <span>결제 금액</span>
            <span>포인트</span>
            <span>딥링크</span>
            <span>잔여 / 상태</span>
          </div>

          {currentRows.map((row) => {
            const refundState = row.payment
              ? getRefundButtonState(row.payment)
              : null;
            return (
              <div className="structure-table-row" key={row.id}>
                <span>{row.at}</span>
                <span>{row.category}</span>
                <span>{row.feature}</span>
                <span>{row.target}</span>
                <span>{row.amount}</span>
                <span>{row.points}</span>
                <span>
                  {row.source === "payment" ? (
                    <button
                      className="linklike"
                      onClick={() => openReceiptPopup(row.payment?.receiptUrl)}
                      type="button"
                    >
                      {row.actionLabel}
                    </button>
                  ) : row.actionLabel ? (
                    <button
                      className="linklike"
                      onClick={() => openDiagnosis(row.actionLabel)}
                      type="button"
                    >
                      {row.actionLabel}
                    </button>
                  ) : (
                    "-"
                  )}
                </span>
                <span className="point-history-status-cell">
                  <b>{row.balanceOrStatus}</b>
                  {row.payment && (
                    <button
                      className={refundState.primary ? "primary" : "ghost"}
                      type="button"
                      onClick={() => requestRefund(row.payment)}
                      disabled={
                        refundState.disabled ||
                        processingRefunds[row.payment.orderId]
                      }
                    >
                      {processingRefunds[row.payment.orderId]
                        ? "처리중..."
                        : refundState.label}
                    </button>
                  )}
                </span>
              </div>
            );
          })}

          {currentRows.length === 0 && (
            <div className="structure-table-row empty-fixed-row">
              <span>조회 조건에 맞는 내역이 없습니다.</span>
            </div>
          )}
        </div>

        <div className="pagination-row point-history-pagination">
          <button
            className="ghost"
            disabled={safePage === 1}
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            type="button"
          >
            이전
          </button>
          <span>
            {safePage} / {totalPages}
          </span>
          <button
            className="ghost"
            disabled={safePage === totalPages}
            onClick={() =>
              setCurrentPage((prev) => Math.min(prev + 1, totalPages))
            }
            type="button"
          >
            다음
          </button>
        </div>
      </section>

      {paymentOpen && (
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
                  disabled={paymentProcessing}
                  onClick={requestPayment}
                  type="button"
                >
                  {paymentProcessing ? "처리중..." : "결제하기"}
                </button>
              </div>
            </div>
          </section>
        </div>
      )}
    </Screen>
  );
}
