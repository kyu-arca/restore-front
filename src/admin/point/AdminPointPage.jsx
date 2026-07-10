import { useEffect, useMemo, useState } from "react";

import DateField from "../../atoms/DateField";
import {
  formatNumericDateTime,
  formatPoint,
  formatSignedPoint,
} from "../../common/format.js";
import {
  monthlyPointUsage,
  pointRows,
  pointSummary,
  adminPaymentRows,
  paymentSummary,
} from "./adminPointMockData";
import {
  canUseAdminPointApi,
  getAdminPaymentHistory,
  getAdminPointHistory,
  getAdminPointSummary,
} from "./pointApi";
import { toPaymentRow } from "./paymentRowMapper";

const ITEMS_PER_PAGE = 5;

function formatPointAmount(type, amount) {
  const value = Math.abs(Number(amount) || 0);
  return formatSignedPoint(type === "충전" ? value : -value);
}

function toPointRow(item) {
  return {
    at: formatNumericDateTime(item.createdAt),
    member: item.member || item.memberEmail || "-",
    business: item.business || "-",
    type: item.type || "-",
    point: formatPointAmount(item.type, item.amount),
    feature: item.feature || "-",
    reason: item.reason || "-",
    balance: formatPoint(Number(item.balance) || 0),
    orderId: item.paymentId || "-",
  };
}

function toPointSummary(summary) {
  return {
    totalCharged: summary.totalChargedPoints || 0,
    usedForDiagnosis: summary.totalUsedPoints || 0,
    diagnosisCount: summary.pointHistoryCount || 0,
    refundAmount: summary.totalRefundedPoints || 0,
  };
}

function toPaymentSummary(summary, payments) {
  const rows = Array.isArray(payments) ? payments : [];
  return {
    totalPaymentAmount: summary.paymentAmount || 0,
    totalChargedPoints: summary.totalChargedPoints || 0,
    completedCount: summary.paidPaymentCount || 0,
    refundCount: summary.refundedPaymentCount || 0,
    cancelledCount: rows.filter((item) => item.status === "CANCELLED").length,
    averagePaymentAmount: rows.length
      ? Math.round((summary.paymentAmount || 0) / rows.length)
      : 0,
  };
}

function parseRowDate(at) {
  const datePart = String(at || "").split(" ")[0];
  const [year, month, day] = datePart.split(".");
  if (!year || !month || !day) return "";
  return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
}

function formatMemberLabel(item) {
  return item.business && item.business !== "-"
    ? `${item.member} (${item.business})`
    : item.member;
}

export default function AdminPointPage({ page, Kpi, Panel, DataTable }) {
  const [mainTab, setMainTab] = useState("point");
  const [pointQuery, setPointQuery] = useState("");
  const [historyTab, setHistoryTab] = useState("all");
  const [paymentQuery, setPaymentQuery] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("all");
  const [period, setPeriod] = useState({ start: "", end: "" });
  const [currentPage, setCurrentPage] = useState(1);
  const [paymentPage, setPaymentPage] = useState(1);
  const [pointSummaryData, setPointSummaryData] = useState(pointSummary);
  const [paymentSummaryData, setPaymentSummaryData] = useState(paymentSummary);
  const [pointRowsData, setPointRowsData] = useState(pointRows);
  const [paymentRowsData, setPaymentRowsData] = useState(adminPaymentRows);

  useEffect(() => {
    if (page !== "points" || !canUseAdminPointApi()) return undefined;

    let active = true;
    Promise.all([
      getAdminPointSummary(),
      getAdminPointHistory(),
      getAdminPaymentHistory(),
    ])
      .then(([summary, histories, payments]) => {
        if (!active) return;
        setPointSummaryData(toPointSummary(summary || {}));
        setPaymentSummaryData(toPaymentSummary(summary || {}, payments));
        setPointRowsData(
          Array.isArray(histories) ? histories.map(toPointRow) : pointRows,
        );
        setPaymentRowsData(
          Array.isArray(payments)
            ? payments.map(toPaymentRow)
            : adminPaymentRows,
        );
      })
      .catch((error) => {
        if (!active) return;
        console.warn("[re:store] failed to load admin point data", error);
        setPointSummaryData(pointSummary);
        setPaymentSummaryData(paymentSummary);
        setPointRowsData(pointRows);
        setPaymentRowsData(adminPaymentRows);
      });

    return () => {
      active = false;
    };
  }, [page]);

  const openReceipt = (item) => {
    if (!item) return;

    const url =
      item.receiptUrl ||
      `https://iniweb.inicis.com/DefaultBrandMain.do?mid=MOIiniasis&tid=${item.orderId || "mock_tid"}`;

    const popupWidth = 450;
    const popupHeight = 700;

    const left = window.screenX + (window.outerWidth - popupWidth) / 2;
    const top = window.screenY + (window.outerHeight - popupHeight) / 2;

    window.open(
      url,
      "_blank",
      `width=${popupWidth},height=${popupHeight},left=${left},top=${top},scrollbars=yes`,
    );
  };

  const filteredPointRows = useMemo(
    () =>
      pointRowsData.filter((item) => {
        const matchesTab =
          historyTab === "all" ||
          (historyTab === "usage" && item.type === "사용") ||
          (historyTab === "charge" && item.type === "충전");
        const rowDate = parseRowDate(item.at);
        const matchesPeriod =
          (!period.start || !rowDate || rowDate >= period.start) &&
          (!period.end || !rowDate || rowDate <= period.end);
        const text = `${item.member} ${item.business || ""} ${item.type} ${item.feature} ${item.reason}`;
        const matchesQuery =
          !pointQuery.trim() || text.includes(pointQuery.trim());
        return matchesTab && matchesPeriod && matchesQuery;
      }),
    [historyTab, period.end, period.start, pointQuery, pointRowsData],
  );

  const totalPages = Math.max(
    1,
    Math.ceil(filteredPointRows.length / ITEMS_PER_PAGE),
  );
  const safePage = Math.min(currentPage, totalPages);
  const indexOfLastItem = safePage * ITEMS_PER_PAGE;
  const indexOfFirstItem = indexOfLastItem - ITEMS_PER_PAGE;
  const pagedPointRows = filteredPointRows.slice(
    indexOfFirstItem,
    indexOfLastItem,
  );

  const filteredPaymentRows = useMemo(
    () =>
      paymentRowsData.filter((item) => {
        const rowDate = parseRowDate(item.at);
        const matchesPeriod =
          (!period.start || !rowDate || rowDate >= period.start) &&
          (!period.end || !rowDate || rowDate <= period.end);
        const matchesMethod =
          paymentMethod === "all" || item.method === paymentMethod;
        const text = `${item.member} ${item.business || ""} ${item.method} ${item.amount} ${item.points} ${item.status} ${item.orderId}`;
        const matchesQuery =
          !paymentQuery.trim() || text.includes(paymentQuery.trim());
        return matchesPeriod && matchesMethod && matchesQuery;
      }),
    [paymentMethod, paymentQuery, paymentRowsData, period.end, period.start],
  );

  const paymentTotalPages = Math.max(
    1,
    Math.ceil(filteredPaymentRows.length / ITEMS_PER_PAGE),
  );
  const safePaymentPage = Math.min(paymentPage, paymentTotalPages);
  const paymentIndexOfLastItem = safePaymentPage * ITEMS_PER_PAGE;
  const paymentIndexOfFirstItem = paymentIndexOfLastItem - ITEMS_PER_PAGE;
  const pagedPaymentRows = filteredPaymentRows.slice(
    paymentIndexOfFirstItem,
    paymentIndexOfLastItem,
  );

  if (page !== "points") return null;

  return (
    <>
      <PageTitle />

      <div className="admin-point-tabs" style={{ marginBottom: "16px" }}>
        <button
          type="button"
          className={mainTab === "point" ? "active" : ""}
          onClick={() => {
            setMainTab("point");
            setCurrentPage(1);
          }}
        >
          포인트 내역
        </button>
        <button
          type="button"
          className={mainTab === "payment" ? "active" : ""}
          onClick={() => {
            setMainTab("payment");
            setPaymentPage(1);
          }}
        >
          결제 내역
        </button>
      </div>

      {mainTab === "point" && (
        <>
          <section className="admin-kpis">
            <Kpi
              label="누적 충전"
              value={`${pointSummaryData.totalCharged.toLocaleString()}P`}
              note="사용자 충전 합계"
            />
            <Kpi
              label="AI 사용(진단+성과 확인)"
              value={`${pointSummaryData.diagnosisCount.toLocaleString()}회`}
              note="포인트 이력 건수"
            />
            <Kpi
              label="진단 차감"
              value={`${pointSummaryData.usedForDiagnosis.toLocaleString()}P`}
              note="사용 포인트"
            />
            <Kpi
              label="환불"
              value={`${pointSummaryData.refundAmount.toLocaleString()}P`}
              note="환불 처리 합계"
            />
          </section>

          <div className="admin-grid revenue-grid">
            <Panel title="최근 6개월 AI 진단 사용 횟수">
              <div className="revenue-chart">
                {monthlyPointUsage.map(([month, value]) => (
                  <div key={month}>
                    <span
                      style={{ height: `${Math.round((value / 330) * 100)}%` }}
                    >
                      <em>{value}</em>
                    </span>
                    <small>{month}</small>
                  </div>
                ))}
              </div>
              <p className="chart-caption">
                단위: 회 · AI 진단 포인트 차감 기준
              </p>
            </Panel>

            <Panel title="포인트 구분">
              <div className="plan-share">
                <div>
                  <span>충전</span>
                  <b>58%</b>
                </div>
                <div>
                  <span>AI 진단 사용</span>
                  <b>32%</b>
                </div>
                <div>
                  <span>환불</span>
                  <b>6%</b>
                </div>
                <div>
                  <span>관리자 조정</span>
                  <b>4%</b>
                </div>
              </div>
            </Panel>
          </div>

          <Panel title={`사용자 포인트 내역 ${filteredPointRows.length}건`}>
            <div className="admin-point-period-row">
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

            <div className="admin-point-filter">
              <input
                value={pointQuery}
                onChange={(event) => {
                  setPointQuery(event.target.value);
                  setCurrentPage(1);
                }}
                placeholder="사용자명,  사용기능,  AI 사용내역 검색"
              />
            </div>

            <div className="admin-point-tabs">
              <button
                type="button"
                className={historyTab === "all" ? "active" : ""}
                onClick={() => {
                  setHistoryTab("all");
                  setCurrentPage(1);
                }}
              >
                전체 내역
              </button>
              <button
                type="button"
                className={historyTab === "usage" ? "active" : ""}
                onClick={() => {
                  setHistoryTab("usage");
                  setCurrentPage(1);
                }}
              >
                포인트 사용 내역
              </button>
              <button
                type="button"
                className={historyTab === "charge" ? "active" : ""}
                onClick={() => {
                  setHistoryTab("charge");
                  setCurrentPage(1);
                }}
              >
                충전 내역
              </button>
            </div>

            <DataTable
              headers={[
                "일시",
                "사용자명(사업장명)",
                "포인트",
                "사용 기능",
                "AI 사용내역",
                "잔여 포인트",
              ]}
              rows={(() => {
                const displayRows = [...pagedPointRows];
                while (displayRows.length < ITEMS_PER_PAGE) {
                  displayRows.push(null);
                }
                return displayRows.map((item) =>
                  item === null
                    ? ["-", "-", "-", "-", "-", "-"]
                    : [
                        item.at,
                        formatMemberLabel(item),
                        item.point,
                        item.feature,
                        item.feature === "AI 진단" && item.reason ? (
                          <span
                            className="admin-point-ai-reason"
                            key={`${item.at}-reason`}
                          >
                            {item.reason}
                          </span>
                        ) : (
                          "-"
                        ),
                        item.balance,
                      ],
                );
              })()}
            />

            <div className="admin-pagination">
              <button
                type="button"
                disabled={safePage === 1}
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              >
                이전
              </button>
              <span>
                {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={
                  safePage === totalPages || filteredPointRows.length === 0
                }
                onClick={() =>
                  setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                }
              >
                다음
              </button>
            </div>
          </Panel>
        </>
      )}

      {mainTab === "payment" && (
        <>
          <section className="admin-kpis">
            <Kpi
              label="총 결제 금액"
              value={`${paymentSummaryData.totalPaymentAmount.toLocaleString()}원`}
              note="누적 결제액"
            />
            <Kpi
              label="총 충전 포인트"
              value={`${paymentSummaryData.totalChargedPoints.toLocaleString()}P`}
              note="충전된 포인트"
            />
            <Kpi
              label="결제 완료"
              value={`${paymentSummaryData.completedCount}건`}
              note="성공한 결제"
            />
            <Kpi
              label="결제 취소/환불"
              value={`${paymentSummaryData.refundCount + paymentSummaryData.cancelledCount}건`}
              note="취소 또는 환불"
            />
          </section>

          <Panel title={`사용자 결제 내역 ${filteredPaymentRows.length}건`}>
            <div className="admin-point-period-row">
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
              className="admin-point-filter"
              style={{
                display: "grid",
                gridTemplateColumns: "1fr auto",
                gap: "10px",
                marginBottom: "12px",
              }}
            >
              <select
                value={paymentMethod}
                onChange={(event) => {
                  setPaymentMethod(event.target.value);
                  setPaymentPage(1);
                }}
                style={{
                  padding: "11px",
                  borderRadius: "10px",
                  border: "1px solid #dce2de",
                  background: "#fff",
                }}
              >
                <option value="all">전체 결제 수단</option>
                <option value="신한카드">신한카드</option>
                <option value="카카오페이">카카오페이</option>
                <option value="무통장입금">무통장입금</option>
              </select>
              <input
                value={paymentQuery}
                onChange={(event) => {
                  setPaymentQuery(event.target.value);
                  setPaymentPage(1);
                }}
                placeholder="결제 수단, 상태, 주문번호 검색"
                style={{
                  width: "100%",
                  padding: "11px",
                  borderRadius: "10px",
                  border: "1px solid #dce2de",
                  background: "#fff",
                  font: "inherit",
                }}
              />
            </div>

            <DataTable
              headers={[
                "일시",
                "회원",
                "사업장",
                "결제 수단",
                "결제 금액",
                "충전 포인트",
                "상태",
                "주문번호",
              ]}
              rows={(() => {
                const displayRows = [...pagedPaymentRows];
                while (displayRows.length < ITEMS_PER_PAGE) {
                  displayRows.push(null);
                }
                return displayRows.map((item, index) =>
                  item === null
                    ? ["-", "-", "-", "-", "-", "-", "-", "-"]
                    : [
                        item.at,
                        item.member,
                        item.business,
                        item.method,
                        item.amount,
                        item.points,
                        item.status,

                        <span
                          className="admin-point-ai-reason"
                          key={`${item.orderId || index}-order`}
                          style={{
                            cursor: "pointer",
                            textDecoration: "underline",
                          }}
                          onClick={() => openReceipt(item)}
                        >
                          {item.orderId}
                        </span>,
                      ],
                );
              })()}
            />

            <div className="admin-pagination">
              <button
                type="button"
                disabled={safePaymentPage === 1}
                onClick={() => setPaymentPage((prev) => Math.max(prev - 1, 1))}
              >
                이전
              </button>
              <span>
                {safePaymentPage} / {paymentTotalPages}
              </span>
              <button
                type="button"
                disabled={
                  safePaymentPage === paymentTotalPages ||
                  filteredPaymentRows.length === 0
                }
                onClick={() =>
                  setPaymentPage((prev) =>
                    Math.min(prev + 1, paymentTotalPages),
                  )
                }
              >
                다음
              </button>
            </div>
          </Panel>
        </>
      )}
    </>
  );
}

function PageTitle() {
  return (
    <div className="admin-page-title">
      <h1>사용자 포인트 & 결제 내역 관리</h1>
      <p>사용자별 포인트와 결제 내역을 전체적으로 확인합니다.</p>
    </div>
  );
}
