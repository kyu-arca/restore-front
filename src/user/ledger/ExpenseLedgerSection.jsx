import { useCallback, useEffect, useRef, useMemo, useState } from "react";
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
    const key = item.categoryName || item.expenseCategory || item.category || "기타";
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
  const { MiniStat, go, goFactor, showMessage, setSelectedLedgerId } = ctx;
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

  const rawBreakdown =
  statistics?.categoryExpense ||
  statistics?.categoryExpenses ||
  buildBreakdown(expenseList);

const breakdown = useMemo(() => {
  const normalized = (rawBreakdown || []).map((item) => ({
    name: item.name || item.categoryName || item.category || "기타",
    value: Number(item.value ?? item.amount ?? item.totalAmount ?? 0),
  }));

  const total = normalized.reduce((sum, item) => sum + item.value, 0);

  return normalized
    .map((item) => ({
      ...item,
      percent: total ? Math.round((item.value / total) * 100) : 0,
    }))
    .sort((a, b) => b.value - a.value);
}, [rawBreakdown]);

// 최소, 최대 지출  카테고리 이름 불러오기
const maxExpenseItem = useMemo(() => {
  if (!expenseList.length) return null;

  return expenseList.reduce((max, item) => {
    return Number(item.amount || 0) > Number(max.amount || 0) ? item : max;
  }, expenseList[0]);
}, [expenseList]);

const minExpenseItem = useMemo(() => {
  if (!expenseList.length) return null;

  return expenseList.reduce((min, item) => {
    return Number(item.amount || 0) < Number(min.amount || 0) ? item : min;
  }, expenseList[0]);
}, [expenseList]);

const getExpenseCategoryName = (item) =>
  item?.categoryName || item?.expenseCategory || item?.category || "-";

  // 넘기기
  const openExpenseFactorDetailByDate = useCallback(
  (date) => {
    const detailParams = {
      type: "지출",
      ledgerTab: "지출",
      businessId,
      date,
      startDate: date,
      endDate: date,
    };

    setSelectedLedgerId?.(`expense-${date}`);
    ctx.setLedgerTab?.("지출");
    ctx.setPageParams?.(detailParams);

    goFactor("ledger-factor-detail", "지출", detailParams);
  },
  [businessId, ctx, goFactor, setSelectedLedgerId],
);

  // 페이징
  const PAGE_SIZE = 10;
 const [currentPage, setCurrentPage] = useState(1);

  const fetchExpenseData = useCallback(async () => {
    if (startDate > endDate) {
      showMessageRef.current?.("종료일은 시작일보다 빠를 수 없습니다.");
      return;
    }

    try {
      setLoading(true);

      const [listData, statsData] = await Promise.all([

        apiClient.get("expense/period", {
          searchParams: { businessId, startDate, endDate},
        }),
        apiClient.get("expense/statistics", {
          searchParams: {businessId, startDate, endDate},
        })
      ]);

      setExpenseList(Array.isArray(listData) ? listData : []);
      setStatistics(statsData || null);
      setCurrentPage(1);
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


  const getExpenseDate = (item) => {
  const rawDate =
    item.expenseDate ||
    item.createdDate ||
    item.date ||
    item.expenseAt ||
    item.createdAt;

  if (!rawDate) return "-";

  return String(rawDate).slice(0, 10);
};

const groupedExpenseEntries = useMemo(() => {
  const grouped = expenseList.reduce((acc, item) => {
    const date = getExpenseDate(item);

    if (!acc[date]) {
      acc[date] = [];
    }

    acc[date].push(item);
    return acc;
  }, {});

  return Object.entries(grouped).sort(
    ([dateA], [dateB]) => new Date(dateB) - new Date(dateA)
  );
}, [expenseList]);

const totalPages = Math.ceil(groupedExpenseEntries.length / PAGE_SIZE);
const pagedExpenseEntries = groupedExpenseEntries.slice(
  (currentPage - 1) * PAGE_SIZE,
  currentPage * PAGE_SIZE
);

  const openExpenseFactorDetail = useCallback(
    (item) => {
      const rawDate = item.expenseDate || item.date || item.createdAt;
      const detailDate = rawDate?.substring?.(0, 10) || rawDate || startDate;

      const detailParams = {
        type: "지출",
        ledgerTab: "지출",
        businessId,
        date: detailDate,
        startDate: detailDate,
        endDate: detailDate,
      };

      setSelectedLedgerId?.(item.entryId || item.id);
      ctx.setLedgerTab?.("지출");
      ctx.setPageParams?.(detailParams);

      if (goFactor) {
        goFactor("ledger-factor-detail", "지출", detailParams);
        return;
      }

      go("ledger-factor-detail");
    },
    [businessId, ctx, go, goFactor, setSelectedLedgerId, startDate],
  );

  return (
    <>
      <section className="ledger-filter-summary-row expense-filter-summary-row">
        <div className="card ledger-filter-bar unified-filter-row compact-filter-layout">
          <div className="filter-date-field-wrapper">
            <DateField value={startDate} onChange={setStartDate} placeholder="조회 시작일" />
          </div>
          <span className="filter-separator">~</span>
          <div className="filter-date-field-wrapper">
            <DateField value={endDate} min={startDate} onChange={setEndDate} placeholder="조회 종료일" />
          </div>
          <button className="primary filter-btn fixed-wide-btn" onClick={fetchExpenseData} disabled={loading}>{loading ? "조회 중" : "검색"}</button>
          <button className="btn-unified btn-brown-primary" onClick={() => go("expense-input")}>지출 입력</button>
        </div>

        <section className="compact-ledger-summary" aria-label="지출 요약">
          <div><span>기간 총 지출</span><strong>{formatLedgerWon(statistics?.totalExpense)}</strong></div>
          <div><span>지출 건수</span><strong>{statistics?.totalExpenseCount || 0}건</strong></div>
          <div className="metric-high metric-detail-link" role="button" tabIndex={0} onClick={() => maxExpenseItem && openExpenseFactorDetail(maxExpenseItem)} onKeyDown={(event) => { if ((event.key === "Enter" || event.key === " ") && maxExpenseItem) { event.preventDefault(); openExpenseFactorDetail(maxExpenseItem); } }}><span>최대 지출</span><strong>{formatLedgerWon(statistics?.maxExpense)}</strong><small>{statistics?.maxExpenseDate || "-"} · {getExpenseCategoryName(maxExpenseItem)} · 상세 보기</small></div>
          <div className="metric-low metric-detail-link" role="button" tabIndex={0} onClick={() => minExpenseItem && openExpenseFactorDetail(minExpenseItem)} onKeyDown={(event) => { if ((event.key === "Enter" || event.key === " ") && minExpenseItem) { event.preventDefault(); openExpenseFactorDetail(minExpenseItem); } }}><span>최소 지출</span><strong>{formatLedgerWon(statistics?.minExpense)}</strong><small>{statistics?.minExpenseDate || "-"} · {getExpenseCategoryName(minExpenseItem)} · 상세 보기</small></div>
        </section>
      </section>

      <section className="card summary-chart-card split-bottom-card">
        <div className="section-heading-row simple">
          <h3>지출 항목 비중</h3>
        </div>
        <div className="expense-breakdown">
          {(breakdown.length ? breakdown : [{ name: "조회 내역 없음", value: 0, percent: 0 }]).slice(0, 6).map((item) => (
            <div key={item.name}>
              <span>{item.name}</span>
              <div><i style={{ width: `${item.value > 0 ? Math.max(item.percent, 4) : 0}%` }} /></div>
              <b>{formatLedgerWon(item.value)}</b>
            </div>
          ))}
        </div>
      </section>

      <section className="card ledger-entry-card expense-ledger-entry-card">
        <div className="section-heading-row ledger-list-heading">
          <div>
            <h3>지출 내역</h3>
            <p>선택한 기간의 지출 내역입니다.</p>
          </div>
        </div>

        <div className="responsive-data-table">
          <div className="data-row ledger-transaction-row expense-ledger-row data-head">
            <span className="cell-center">날짜</span>
            <span className="cell-center">항목</span>
            <span className="cell-center">전체 건수</span>
            <span className="cell-center expense-fixed-column">고정 건수</span>
            <span className="cell-center expense-fixed-column">고정 가격</span>
            <span className="cell-center expense-variable-column">변동 건수</span>
            <span className="cell-center expense-variable-column">변동 가격</span>
            <span className="cell-center">총 지출액</span>
            <span className="cell-center">상세</span>
          </div>

                  {groupedExpenseEntries.length === 0 ? (
          <div className="empty-management-state">
            선택한 기간에 조회되는 지출 내역이 없습니다.
          </div>
        ) : (
          pagedExpenseEntries.map(([date, rows]) => {
            const totalAmount = rows.reduce(
              (sum, item) => sum + Number(item.amount || item.expenseAmount || 0),
              0
            );

            const categoryList = [
              ...new Set(rows.map((item) => item.categoryName || item.expenseCategory || item.category || "기타")),
            ];
            const categories = `${categoryList.slice(0, 2).join(", ")}${
              categoryList.length > 2 ? ` 외 ${categoryList.length - 2}개` : ""
            }`;
            const typeSummaries = ["고정", "변동"]
              .map((type) => {
                const matchedRows = rows.filter((item) => {
                  const expenseType = item.expenseType || item.type || "";
                  return String(expenseType).includes(type);
                });

                return {
                  type,
                  count: matchedRows.length,
                  amount: matchedRows.reduce(
                    (sum, item) => sum + Number(item.amount || item.expenseAmount || 0),
                    0
                  ),
                };
              });
            const fixedSummary = typeSummaries.find((summary) => summary.type === "고정");
            const variableSummary = typeSummaries.find((summary) => summary.type === "변동");

            return (
              <div className="data-row ledger-transaction-row expense-ledger-row" key={date}>
                <span className="cell-center text-muted">{date}</span>

                <span className="cell-center text-dark font-medium">
                  {categories}
                </span>

                <span className="cell-center">{rows.length}건</span>
                <span className="cell-center expense-fixed-column">{fixedSummary?.count || 0}건</span>
                <span className="cell-center expense-fixed-column expense-amount-chip fixed">
                  {fixedSummary?.amount > 0 ? "-" : ""}{formatLedgerWon(fixedSummary?.amount || 0)}
                </span>
                <span className="cell-center expense-variable-column">{variableSummary?.count || 0}건</span>
                <span className="cell-center expense-variable-column expense-amount-chip variable">
                  {variableSummary?.amount > 0 ? "-" : ""}{formatLedgerWon(variableSummary?.amount || 0)}
                </span>

                <span className="cell-center font-bold negative-text">
                  -{formatLedgerWon(totalAmount)}
                </span>

              <span className="cell-center ledger-row-actions">
                <button
                  className="ghost small"
                  onClick={() => openExpenseFactorDetailByDate(date)}
                >
                  상세
                </button>
              </span>
            </div>
          );
        })
      )}
              </div>
              {totalPages > 1 && (
        <div className="ledger-pagination">
          {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNo) => (
            <button
              key={pageNo}
              type="button"
              className={`ghost small ${currentPage === pageNo ? "active" : ""}`}
              onClick={() => setCurrentPage(pageNo)}
            >
              {pageNo}
            </button>
          ))}
        </div>
      )}
      </section>
    </>
  );
}
