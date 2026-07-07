import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import DateField from "../../atoms/DateField";
import {
  formatNumericDateTime,
  formatPoint,
  formatSignedPoint,
  formatWon,
} from "../../common/format.js";
import pointApi, { canUsePointApi } from "./pointApi";
import {
  pointHistoryRows,
  paymentHistoryRows,
  diagnosisPointUses,
} from "./pointMockData";
import { toPaymentRow } from "./paymentRowMapper";
import { requestPortOnePayment } from "./portoneBrowserSdk";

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

export default function PointManagementScreen({ ctx }) {
  const {
    page,
    Screen,
    FooterActions,
    showMessage,
    diagnosisHistory = [],
    setSelectedHistoryDiagnosis,
    go,
  } = ctx;
  const [mainTab, setMainTab] = useState("point");
  const [selectedAmount, setSelectedAmount] = useState("30000");
  const [customAmount, setCustomAmount] = useState("");
  const [historyTab, setHistoryTab] = useState("all");
  const [pointQuery, setPointQuery] = useState("");
  const [paymentQuery, setPaymentQuery] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("all");
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(null);
  const [diagnosisDetailOpen, setDiagnosisDetailOpen] = useState(false);
  const [period, setPeriod] = useState({
    start: "2026-05-01",
    end: "2026-06-30",
  });
  const [paymentRows, setPaymentRows] = useState(paymentHistoryRows);
  const [pointRows, setPointRows] = useState(pointHistoryRows);
  const [currentBalance, setCurrentBalance] = useState(() =>
    parsePointValue(pointHistoryRows[0]?.balance || "0P"),
  );
  const [processingRefunds, setProcessingRefunds] = useState({});
  const [pointApiLoading, setPointApiLoading] = useState(false);
  const [paymentProcessing, setPaymentProcessing] = useState(false);
  const chargeAmount =
    selectedAmount === "custom"
      ? Number(customAmount || 0)
      : Number(selectedAmount);
  const customTooSmall =
    selectedAmount === "custom" && chargeAmount > 0 && chargeAmount < 10000;
  const showMessageRef = useRef(showMessage);
  const [currentPage, setCurrentPage] = useState(1);
  const [paymentPage, setPaymentPage] = useState(1);
  const itemsPerPage = 5;

  useEffect(() => {
    showMessageRef.current = showMessage;
  }, [showMessage]);

  const refreshPointData = useCallback(async ({ quiet = false } = {}) => {
    if (!canUsePointApi()) return;

    await Promise.resolve();
    setPointApiLoading(true);
    try {
      const [balanceResponse, historyResponses, paymentResponses] =
        await Promise.all([
          pointApi.getBalance(),
          pointApi.getHistories(),
          pointApi.getPayments(),
        ]);

      setCurrentBalance(Number(balanceResponse?.balance || 0));
      if (Array.isArray(historyResponses)) {
        setPointRows(historyResponses.map(toPointHistoryRow));
      }
      if (Array.isArray(paymentResponses)) {
        setPaymentRows(paymentResponses.map(toPaymentRow));
      }
    } catch (error) {
      if (!quiet) {
        showMessageRef.current(
          `포인트 정보를 불러오지 못했습니다. ${error?.message || "다시 시도해주세요."}`,
        );
      }
    } finally {
      setPointApiLoading(false);
    }
  }, []);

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

  const rowsByTab = useMemo(() => {
    return pointRows.filter((row) => {
      const matchesTab =
        historyTab === "all" ||
        (historyTab === "usage" && row.type === "사용") ||
        (historyTab === "charge" && row.type === "충전");

      const rowDate = parseRowDate(row.at);
      const matchesPeriod =
        (!period.start || !rowDate || rowDate >= period.start) &&
        (!period.end || !rowDate || rowDate <= period.end);

      const targetText = `${row.user || ""} ${row.feature || ""} ${row.reason || ""}`;
      const matchesQuery =
        !pointQuery.trim() || targetText.includes(pointQuery.trim());

      return matchesTab && matchesPeriod && matchesQuery;
    });
  }, [historyTab, period.start, period.end, pointQuery, pointRows]);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentHistoryRows = rowsByTab.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(rowsByTab.length / itemsPerPage);

  const openDiagnosis = (purpose) => {
    const match =
      diagnosisHistory.find((item) =>
        String(item.purpose).includes(purpose.split(" ")[0]),
      ) || diagnosisHistory[0];
    if (match) setSelectedHistoryDiagnosis(match);
    go("diagnosis-result");
  };

  const detailRows =
    detailOpen === "usage"
      ? pointRows.filter((row) => row.type === "사용")
      : detailOpen === "charge"
        ? pointRows.filter((row) => row.type === "충전")
        : pointRows;
  const detailTitle =
    detailOpen === "usage"
      ? "포인트 사용 내역 전체"
      : detailOpen === "charge"
        ? "충전 내역 전체"
        : "포인트 전체 내역";

  const filteredPaymentRows = useMemo(
    () =>
      paymentRows.filter((item) => {
        const rowDate = parseRowDate(item.at);
        const matchesPeriod =
          (!period.start || !rowDate || rowDate >= period.start) &&
          (!period.end || !rowDate || rowDate <= period.end);

        const matchesStatus =
          paymentStatus === "all" ||
          (item.status &&
            item.status
              .replace(/\s+/g, "")
              .includes(paymentStatus.replace(/\s+/g, "")));

        const text = `${item.method} ${item.amount} ${item.points} ${item.status} ${item.orderId}`;
        const matchesQuery =
          !paymentQuery.trim() || text.includes(paymentQuery.trim());
        return matchesPeriod && matchesStatus && matchesQuery;
      }),
    [paymentRows, paymentStatus, paymentQuery, period.end, period.start],
  );

  const paymentTotalPages = Math.max(
    1,
    Math.ceil(filteredPaymentRows.length / itemsPerPage),
  );
  const safePaymentPage = Math.min(paymentPage, paymentTotalPages);
  const paymentIndexOfLastItem = safePaymentPage * itemsPerPage;
  const paymentIndexOfFirstItem = paymentIndexOfLastItem - itemsPerPage;
  const currentPaymentRows = filteredPaymentRows.slice(
    paymentIndexOfFirstItem,
    paymentIndexOfLastItem,
  );

  /* ★ 포트원 영수증 URL 팝업 노출 함수 ★ */
  const openReceiptPopup = (receiptUrl) => {
    // 실제 결제 건에 URL이 저장되어 있다면 쓰고, 프로토타입 단계에서는 포트원 공식 샘플 영수증 주소를 fallback으로 띄웁니다.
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

  if (diagnosisDetailOpen) {
    return (
      <Screen
        title="AI 진단 사용 내역 전체"
        subtitle="포인트가 차감된 AI 진단 사용 기록을 전체 기준으로 확인합니다."
        className="point-detail-page-screen"
      >
        <section className="card point-detail-page-card">
          <div className="section-heading-row">
            <div>
              <h3>AI 진단 사용 내역 전체</h3>
              <p className="muted">
                진단 목적을 누르면 해당 진단 결과 화면으로 이동합니다.
              </p>
            </div>
            <button
              className="ghost"
              type="button"
              onClick={() => setDiagnosisDetailOpen(false)}
            >
              포인트 관리로 돌아가기
            </button>
          </div>
          <div className="structure-table four ai-diagnosis-usage-table">
            <div className="structure-table-head">
              <span>일시</span>
              <span>진단 목적</span>
              <span>차감 포인트</span>
              <span>상태</span>
            </div>
            {diagnosisPointUses.map((row) => (
              <div
                className="structure-table-row"
                key={`diagnosis-detail-${row.at}-${row.purpose}`}
              >
                <span>{row.at}</span>
                <button
                  className="linklike"
                  onClick={() => openDiagnosis(row.purpose)}
                >
                  {row.purpose}
                </button>
                <span>{row.point}</span>
                <span>{row.status}</span>
              </div>
            ))}
          </div>
        </section>
        <FooterActions>
          <button
            className="ghost"
            onClick={() => setDiagnosisDetailOpen(false)}
          >
            이전
          </button>
        </FooterActions>
      </Screen>
    );
  }

  if (detailOpen) {
    return (
      <Screen
        title={detailTitle}
        subtitle="포인트 사용, 충전에 대한 상세내역입니다."
        className="point-detail-page-screen"
      >
        <section className="card point-detail-page-card">
          <div className="section-heading-row">
            <div>
              <h3>{detailTitle}</h3>
              <p className="muted">
                기간변경을 통해 해당 조건의 내역을 확인해보세요.
              </p>
            </div>
            <button
              className="ghost"
              type="button"
              onClick={() => setDetailOpen(null)}
            >
              포인트 관리로 돌아가기
            </button>
          </div>
          <div className="form-grid point-detail-period-row">
            <DateField
              label="시작일"
              value={period.start}
              onChange={(value) =>
                setPeriod((prev) => ({ ...prev, start: value }))
              }
            />
            <DateField
              label="종료일"
              value={period.end}
              min={period.start}
              onChange={(value) =>
                setPeriod((prev) => ({ ...prev, end: value }))
              }
            />
          </div>
          <div className="tab-row point-history-tabs">
            <button
              className={detailOpen === "all" ? "active" : ""}
              onClick={() => setDetailOpen("all")}
            >
              전체 내역
            </button>
            <button
              className={detailOpen === "usage" ? "active" : ""}
              onClick={() => setDetailOpen("usage")}
            >
              포인트 사용 내역
            </button>
            <button
              className={detailOpen === "charge" ? "active" : ""}
              onClick={() => setDetailOpen("charge")}
            >
              충전 내역
            </button>
          </div>
          <div className="structure-table point-detail-table">
            <div className="structure-table-head">
              <span>일시</span>
              <span>대상(이용처)</span>
              <span>포인트</span>
              <span>사용 기능</span>
              <span>AI 사용내역</span>
              <span>잔여</span>
            </div>
            {detailRows.map((row) => (
              <div className="structure-table-row" key={`detail-${row.at}`}>
                <span>{row.at}</span>
                <span>{row.type === "사용" ? row.user : "-"}</span>
                <span>{row.amount}</span>
                <span>{row.feature}</span>
                {row.feature === "AI 진단" && row.reason ? (
                  <button
                    className="linklike"
                    onClick={() => openDiagnosis(row.reason)}
                  >
                    {row.reason}
                  </button>
                ) : (
                  "-"
                )}
                <span>{row.balance}</span>
              </div>
            ))}
          </div>
        </section>
        <FooterActions>
          <button className="ghost" onClick={() => setDetailOpen(null)}>
            이전
          </button>
        </FooterActions>
      </Screen>
    );
  }

  return (
    <Screen
      title="포인트 & 결제 내역 관리"
      subtitle="포인트 충전 및 사용, 결제 내역을 확인할 수 있습니다."
    >
      <div
        className="tab-row point-history-tabs"
        style={{ marginBottom: "24px" }}
      >
        <button
          className={mainTab === "point" ? "active" : ""}
          onClick={() => setMainTab("point")}
        >
          포인트 내역
        </button>
        <button
          className={mainTab === "payment" ? "active" : ""}
          onClick={() => setMainTab("payment")}
        >
          결제 내역
        </button>
      </div>
      <section
        className="point-hero-grid"
        style={{
          display: mainTab === "point" ? "flex" : "none",
          gap: "var(--gap-card, 24px)",
          marginBottom: "var(--gap-card, 24px)",
        }}
      >
        <div className="card point-balance-card" style={{ flex: 2 }}>
          <span className="eyebrow">현재 보유 포인트</span>
          <h2>{formatPoint(currentBalance)}</h2>
          <p>충전, 사용, 환불 등의 모든 포인트 증감 내역이 기록됩니다.</p>
          <p>AI 진단 1회 요청 시 5,000P가 차감됩니다. </p>
          {pointApiLoading && (
            <p className="muted">포인트 정보를 새로 불러오는 중입니다.</p>
          )}
        </div>
        <div className="card point-charge-card" style={{ flex: 1 }}>
          <b>포인트 충전</b>
          <div className="point-charge-options">
            {["10000", "30000", "50000"].map((point) => (
              <button
                className={selectedAmount === point ? "active" : ""}
                key={point}
                onClick={() => setSelectedAmount(point)}
              >
                {Number(point).toLocaleString()}P
              </button>
            ))}
            <button
              className={selectedAmount === "custom" ? "active" : ""}
              onClick={() => setSelectedAmount("custom")}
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
            style={{ marginTop: "10px" }}
            disabled={!chargeAmount || customTooSmall || paymentProcessing}
            onClick={() => setPaymentOpen(true)}
          >
            {paymentProcessing ? "처리중..." : "충전하기"}
          </button>
        </div>
      </section>

      <section
        className="grid two"
        style={{ display: mainTab === "point" ? "grid" : "none" }}
      >
        <article
          className="card ai-diagnosis-summary-card"
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div
            className="section-heading-row"
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
            }}
          >
            <div>
              <h3>AI 진단 사용 요약</h3>
            </div>
          </div>
          <div
            className="metric-list-vertical"
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "16px",
              marginTop: "12px",
              flexGrow: 1,
              justifyContent: "center",
            }}
          >
            <div
              className="metric-item-row"
              style={{ display: "flex", justifyContent: "space-between" }}
            >
              <span>전체 사용</span>
              <b>{diagnosisPointUses.length}회</b>
            </div>
            <div
              className="metric-item-row"
              style={{ display: "flex", justifyContent: "space-between" }}
            >
              <span>총 차감 포인트</span>
              <b>{(diagnosisPointUses.length * 5000).toLocaleString()}P</b>
            </div>
            <div
              className="metric-item-row"
              style={{ display: "flex", justifyContent: "space-between" }}
            >
              <span>최근 진단</span>
              <b>{diagnosisPointUses[0].at}</b>
            </div>
          </div>
        </article>
        <article className="card">
          <h3>포인트 이용안내</h3>
          <p className="muted" style={{ marginTop: "12px" }}>
            <strong
              style={{
                fontSize: "1.05rem",
                color: "var(--text-color-strong, #111)",
              }}
            >
              최소충전
            </strong>{" "}
            : 포인트는 최소 10,000P부터 자유롭게 충전할 수 있습니다.
          </p>
          <p className="muted">
            <strong
              style={{
                fontSize: "1.05rem",
                color: "var(--text-color-strong, #111)",
              }}
            >
              차감기준
            </strong>{" "}
            : AI진단 기능 요청시 1회당 5,000P가 즉시 차감됩니다.
          </p>
          <p className="muted">
            <strong
              style={{
                fontSize: "1.05rem",
                color: "var(--text-color-strong, #111)",
              }}
            >
              유효기간
            </strong>{" "}
            : 포인트의 유효기간은 관련 법령(상법 제64조)에 의거, 충전일로부터
            **5년**간 유지됩니다.
          </p>
          <p className="muted">
            <strong
              style={{
                fontSize: "1.05rem",
                color: "var(--text-color-strong, #111)",
              }}
            >
              환불안내
            </strong>{" "}
            : 충전 후 미사용 포인트에 한해 7일 이내 전액 환불 가능합니다.
          </p>
        </article>
      </section>

      <section
        className="card"
        style={{ display: mainTab === "point" ? "block" : "none" }}
      >
        <div className="section-heading-row">
          <div>
            <h3>포인트 내역</h3>
            <p className="muted">
              조회 조건에 맞는 포인트 충전 및 사용 내역입니다.
            </p>
          </div>
        </div>

        <div
          className="form-grid point-detail-period-row"
          style={{
            marginBottom: "16px",
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "12px",
          }}
        >
          <DateField
            label="시작일"
            value={period.start}
            onChange={(value) => {
              setPeriod((prev) => ({ ...prev, start: value }));
              setCurrentPage(1);
            }}
          />
          <DateField
            label="종료일"
            value={period.end}
            min={period.start}
            onChange={(value) => {
              setPeriod((prev) => ({ ...prev, end: value }));
              setCurrentPage(1);
            }}
          />
        </div>

        <div
          className="tab-row point-history-tabs"
          style={{ marginBottom: "16px", gap: "12px", alignItems: "center" }}
        >
          <div style={{ display: "flex", gap: "inherit" }}>
            <button
              className={historyTab === "all" ? "active" : ""}
              onClick={() => {
                setHistoryTab("all");
                setCurrentPage(1);
              }}
            >
              전체 내역
            </button>
            <button
              className={historyTab === "usage" ? "active" : ""}
              onClick={() => {
                setHistoryTab("usage");
                setCurrentPage(1);
              }}
            >
              포인트 사용 내역
            </button>
            <button
              className={historyTab === "charge" ? "active" : ""}
              onClick={() => {
                setHistoryTab("charge");
                setCurrentPage(1);
              }}
            >
              충전 내역
            </button>
          </div>
          <input
            value={pointQuery}
            onChange={(event) => {
              setPointQuery(event.target.value);
              setCurrentPage(1);
            }}
            placeholder="대상, 사용 기능, AI 사용내역 검색"
            style={{
              flex: 1,
              minWidth: 0,
              padding: "10px 12px",
              border: "1px solid #dce2de",
              borderRadius: "10px",
              background: "#fff",
              font: "inherit",
            }}
          />
        </div>

        <div
          className="structure-table point-history-fixed-table"
          style={{ width: "100%" }}
        >
          <div
            className="structure-table-head"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(6, 1fr)",
              width: "100%",
              textAlign: "center",
            }}
          >
            <span>일시</span>
            <span>대상(이용처)</span>
            <span>포인트</span>
            <span>사용 기능</span>
            <span>AI 사용내역</span>
            <span>잔여</span>
          </div>

          {currentHistoryRows.map((row) => (
            <div
              className="structure-table-row"
              key={row.at}
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(6, 1fr)",
                width: "100%",
                textAlign: "center",
                alignItems: "center",
              }}
            >
              <span>{row.at}</span>
              <span>{row.type === "사용" ? row.user : "-"}</span>
              <span>{row.amount}</span>
              <span>{row.feature}</span>
              <span>
                {row.feature === "AI 진단" && row.reason ? (
                  <button
                    className="linklike"
                    onClick={() => openDiagnosis(row.reason)}
                  >
                    {row.reason}
                  </button>
                ) : (
                  "-"
                )}
              </span>
              <span>{row.balance}</span>
            </div>
          ))}

          {currentHistoryRows.length < itemsPerPage &&
            Array.from({
              length: itemsPerPage - currentHistoryRows.length,
            }).map((_, index) => (
              <div
                className="structure-table-row empty-fixed-row"
                key={`empty-${index}`}
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(6, 1fr)",
                  width: "100%",
                  textAlign: "center",
                  color: "var(--text-muted, #999)",
                }}
              >
                <span>-</span>
                <span>-</span>
                <span>-</span>
                <span>-</span>
                <span>-</span>
                <span>-</span>
              </div>
            ))}
        </div>

        <div
          className="pagination-row"
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: "8px",
            marginTop: "20px",
          }}
        >
          <button
            className="ghost"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            style={{
              padding: "4px 12px",
              border: "1px solid var(--border-color, #e0e0e0)",
              borderRadius: "4px",
            }}
          >
            이전
          </button>
          <span style={{ fontSize: "14px", fontWeight: "500" }}>
            {currentPage} / {totalPages || 1}
          </span>
          <button
            className="ghost"
            disabled={currentPage === totalPages || totalPages === 0}
            onClick={() =>
              setCurrentPage((prev) => Math.min(prev + 1, totalPages))
            }
            style={{
              padding: "4px 12px",
              border: "1px solid var(--border-color, #e0e0e0)",
              borderRadius: "4px",
            }}
          >
            다음
          </button>
        </div>
      </section>

      <section
        className="card"
        style={{ display: mainTab === "payment" ? "block" : "none" }}
      >
        <div className="section-heading-row">
          <div>
            <h3>결제 내역</h3>
            <p className="muted">
              포인트 충전 결제 내역을 결제 상태, 주문번호로 필터링하여
              확인합니다.
            </p>
          </div>
        </div>

        <div
          className="form-grid point-detail-period-row"
          style={{
            marginBottom: "16px",
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "12px",
          }}
        >
          <DateField
            label="시작일"
            value={period.start}
            onChange={(value) => {
              setPeriod((prev) => ({ ...prev, start: value }));
              setPaymentPage(1);
            }}
          />
          <DateField
            label="종료일"
            value={period.end}
            min={period.start}
            onChange={(value) => {
              setPeriod((prev) => ({ ...prev, end: value }));
              setPaymentPage(1);
            }}
          />
        </div>

        <div
          className="tab-row point-history-tabs"
          style={{ marginBottom: "16px", gap: "12px", alignItems: "center" }}
        >
          <label
            style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}
          >
            결제 상태
            <select
              value={paymentStatus}
              onChange={(event) => {
                setPaymentStatus(event.target.value);
                setPaymentPage(1);
              }}
            >
              <option value="all">전체</option>
              <option value="결제완료">결제완료</option>
              <option value="결제대기">결제대기</option>
              <option value="결제취소">결제취소</option>
              <option value="환불완료">환불완료</option>
            </select>
          </label>
          <input
            value={paymentQuery}
            onChange={(event) => {
              setPaymentQuery(event.target.value);
              setPaymentPage(1);
            }}
            placeholder="결제 수단, 상태, 주문번호 검색"
            style={{
              flex: 1,
              minWidth: 0,
              padding: "10px 12px",
              border: "1px solid #dce2de",
              borderRadius: "10px",
              background: "#fff",
              font: "inherit",
            }}
          />
        </div>

        <div
          className="structure-table point-history-fixed-table"
          style={{ width: "100%" }}
        >
          <div
            className="structure-table-head"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(7, 1fr)",
              width: "100%",
              textAlign: "center",
            }}
          >
            <span>일시</span>
            <span>결제 수단</span>
            <span>결제 금액</span>
            <span>충전 포인트</span>
            <span>상태</span>
            <span>주문번호</span>
            <span>환불하기</span>
          </div>

          {currentPaymentRows.map((row) => {
            const refundState = getRefundButtonState(row);
            return (
              <div
                className="structure-table-row"
                key={row.orderId}
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(7, 1fr)",
                  width: "100%",
                  textAlign: "center",
                  alignItems: "center",
                }}
              >
                <span>{row.at}</span>
                <span>{row.method}</span>
                <span>{row.amount}</span>
                <span>{row.points}</span>
                <span>{row.status}</span>
                <span>
                  <button
                    className="linklike"
                    onClick={() => openReceiptPopup(row.receiptUrl)}
                    style={{ fontWeight: "600", textDecoration: "underline" }}
                  >
                    {row.orderId}
                  </button>
                </span>
                <span>
                  <button
                    className={refundState.primary ? "primary" : "ghost"}
                    type="button"
                    onClick={() => requestRefund(row)}
                    disabled={
                      refundState.disabled || processingRefunds[row.orderId]
                    }
                    style={{
                      width: "50%",
                      textAlign: "center",
                      opacity: refundState.disabled ? 0.5 : 1,
                    }}
                  >
                    {processingRefunds[row.orderId]
                      ? "처리중..."
                      : refundState.label}
                  </button>
                </span>
              </div>
            );
          })}

          {currentPaymentRows.length < itemsPerPage &&
            Array.from({
              length: itemsPerPage - currentPaymentRows.length,
            }).map((_, index) => (
              <div
                className="structure-table-row empty-fixed-row"
                key={`payment-empty-${index}`}
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(7, 1fr)",
                  width: "100%",
                  textAlign: "center",
                  color: "var(--text-muted, #999)",
                }}
              >
                <span>-</span>
                <span>-</span>
                <span>-</span>
                <span>-</span>
                <span>-</span>
                <span>-</span>
                <span>-</span>
              </div>
            ))}
        </div>

        <div
          className="pagination-row"
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: "8px",
            marginTop: "20px",
          }}
        >
          <button
            className="ghost"
            disabled={safePaymentPage === 1}
            onClick={() => setPaymentPage((prev) => Math.max(prev - 1, 1))}
            style={{
              padding: "4px 12px",
              border: "1px solid var(--border-color, #e0e0e0)",
              borderRadius: "4px",
            }}
          >
            이전
          </button>
          <span style={{ fontSize: "14px", fontWeight: "500" }}>
            {safePaymentPage} / {paymentTotalPages || 1}
          </span>
          <button
            className="ghost"
            disabled={
              safePaymentPage === paymentTotalPages || paymentTotalPages === 0
            }
            onClick={() =>
              setPaymentPage((prev) => Math.min(prev + 1, paymentTotalPages))
            }
            style={{
              padding: "4px 12px",
              border: "1px solid var(--border-color, #e0e0e0)",
              borderRadius: "4px",
            }}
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
              <button onClick={() => setPaymentOpen(false)}>×</button>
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
                >
                  취소
                </button>
                <button
                  className="primary"
                  disabled={paymentProcessing}
                  onClick={requestPayment}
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
