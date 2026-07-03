import { useCallback, useEffect, useRef, useState } from "react";
import DateField from "../../atoms/DateField";
import { apiClient } from "../../common/apiClient.js";
import "./SalesLedgerSection.css";
import "./ExpenseLedgerSection.css";

const formatLedgerWon = (value) =>
  `${Math.round(Number(value || 0)).toLocaleString()}원`;

const getFormattedDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

function buildBreakdown(rows) {
  const total = rows.reduce((sum, item) => sum + Number(item.amount || item.expenseAmount || 0), 0);
  const grouped = rows.reduce((map, item) => {
    const key = item.category || item.expenseCategory || "기타";
    map[key] = (map[key] || 0) + Number(item.amount || item.expenseAmount || 0);
    return map;
  }, {});

  return Object.entries(grouped)
    .map(([name, value]) => ({
      name,
      value,
      percent: total ? Math.round((value / total) * 100) : 0,
    }))
    .sort((a, b) => b.value - a.value);
}

export default function ExpenseLedgerSection({ ctx, businessId }) {
  const { MiniStat, go, showMessage, setSelectedLedgerId } = ctx;
  const showMessageRef = useRef(showMessage);

  useEffect(() => {
    showMessageRef.current = showMessage;
  }, [showMessage]);

  const now = new Date();
  const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);

  const [startDate, setStartDate] = useState(getFormattedDate(firstDay));
  const [endDate, setEndDate] = useState(getFormattedDate(now));
  const [expenseList, setExpenseList] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(false);

  const totalExpense = statistics?.totalExpense ?? expenseList.reduce((sum, item) => sum + Number(item.amount || item.expenseAmount || 0), 0);
  const averageExpense = expenseList.length ? Math.round(totalExpense / expenseList.length) : 0;
  const maxExpense = expenseList.reduce((max, item) => Math.max(max, Number(item.amount || item.expenseAmount || 0)), 0);
  const breakdown = statistics?.categoryExpense || statistics?.categorySales || buildBreakdown(expenseList);

  // 페이징
  const PAGE_SIZE = 10;
 const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const fetchExpenseData = useCallback(async () => {
    if (startDate > endDate) {
      showMessageRef.current?.("종료일은 시작일보다 빠를 수 없습니다.");
      return;
    }

    try {
      setLoading(true);

      const listData = await apiClient.get("expenses", {
        searchParams: { businessId, startDate, endDate },
      });

      let statsData = null;
      try {
        statsData = await apiClient.get("expenses/statistics", {
          searchParams: { businessId, startDate, endDate },
        });
      } catch (statsError) {
        console.warn("지출 통계 API가 아직 없어서 목록 기준으로 계산합니다.", statsError);
      }

      setExpenseList(Array.isArray(listData) ? listData : []);
      setStatistics(statsData || null);
    } catch (error) {
      console.error("지출 조회 실패", error);
      showMessageRef.current?.("지출 데이터를 불러오지 못했습니다.");
    } finally {
      setLoading(false);
    }
  }, [businessId, endDate, startDate]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchExpenseData();
    }, 0);

    return () => clearTimeout(timer);
  }, [fetchExpenseData]);

  return (
    <>
      <section className="card ledger-filter-bar unified-filter-row compact-filter-layout">
        <div className="filter-date-field-wrapper">
          <DateField value={startDate} onChange={setStartDate} placeholder="조회 시작일" />
        </div>
        <span className="filter-separator">~</span>
        <div className="filter-date-field-wrapper">
          <DateField value={endDate} min={startDate} onChange={setEndDate} placeholder="조회 종료일" />
        </div>
        <button className="primary filter-btn fixed-wide-btn" onClick={fetchExpenseData} disabled={loading}>
          {loading ? "조회 중" : "검색"}
        </button>
        <button className="btn-unified btn-brown-primary" onClick={() => go("expense-input")}>
          지출 입력
        </button>
      </section>

      <section className="dashboard-kpis">
        <MiniStat label="기간 총 지출" value={formatLedgerWon(totalExpense)} />
        <MiniStat label="지출 건수" value={`${expenseList.length}건`} />
        <MiniStat label="평균 지출" value={formatLedgerWon(averageExpense)} />
        <MiniStat label="최대 지출" value={formatLedgerWon(maxExpense)} />
      </section>

      <section className="card summary-chart-card split-bottom-card">
        <div className="section-heading-row simple">
          <h3>지출 항목 비중</h3>
        </div>
        <div className="expense-breakdown">
          {(breakdown.length ? breakdown : [{ name: "조회 내역 없음", value: 0, percent: 0 }]).slice(0, 6).map((item) => (
            <div key={item.name}>
              <span>{item.name}</span>
              <div><i style={{ width: `${Math.max(item.percent, item.value > 0 ? 8 : 0)}%` }} /></div>
              <b>{formatLedgerWon(item.value)}</b>
            </div>
          ))}
        </div>
      </section>

      <section className="card ledger-entry-card">
        <div className="section-heading-row ledger-list-heading">
          <div>
            <h3>지출 내역</h3>
            <p>선택한 기간의 지출 내역입니다.</p>
          </div>
        </div>

        <div className="responsive-data-table">
          <div className="data-row ledger-transaction-row data-head">
            <span className="cell-center">날짜</span>
            <span className="cell-center">구분</span>
            <span className="cell-center">항목</span>
            <span className="cell-center">금액</span>
            <span className="cell-left">상세 메모</span>
            <span className="cell-center">관리</span>
          </div>

          {expenseList.length === 0 ? (
            <div className="empty-management-state">선택한 기간에 조회되는 지출 내역이 없습니다.</div>
          ) : (
            expenseList
            .slice(0, visibleCount)
            .map((item) => {
              const itemDate = item.expenseDate || item.date || item.createdAt;
              const amount = item.amount || item.expenseAmount;
              return (
                <div className="data-row ledger-transaction-row" key={item.id || item.entryId}>
                  <span className="cell-center text-muted">{itemDate?.substring(0, 10) || "-"}</span>
                  <span className="cell-center"><b className="ledger-type expense">지출</b></span>
                  <span className="cell-center text-dark font-medium">{item.category || item.expenseCategory || "기타"}</span>
                  <span className="cell-center font-bold negative-text">-{formatLedgerWon(amount)}</span>
                  <span className="cell-left text-memo" title={item.memo}>{item.memo || item.description || "-"}</span>
                  <span className="cell-center ledger-row-actions">
                    <button
                      className="ghost small"
                      onClick={() => {
                        setSelectedLedgerId?.(item.entryId || item.id);
                        go("ledger-factor-detail", { type: "지출", date: itemDate });
                      }}
                    >
                      상세
                    </button>
                  </span>
                      {expenseList.length > visibleCount && (
                          <div className="ledger-load-more">
                              <button
                                className="btn-unified btn-brown-secondary"
                                 onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                              >
                                    더보기 ({expenseList.length - visibleCount}건 남음)
                            </button>
                          </div>
                        )}
                </div>
              );
            })
          )}
        </div>
      </section>
    </>
  );
}
