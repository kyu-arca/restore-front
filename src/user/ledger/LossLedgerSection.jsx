import { useCallback, useEffect, useRef, useMemo, useState } from "react";
import DateField from "../../atoms/DateField";
import { apiClient } from "../../common/apiClient.js";
import "./SalesLedgerSection.css";
import "./LossLedgerSection.css";

const formatLedgerWon = (value) =>
  `${Math.round(Number(value || 0)).toLocaleString()}원`;

const getFormattedDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export default function LossLedgerSection({ ctx, businessId }) {
  const { MiniStat, go, goFactor, showMessage, setSelectedLedgerId } = ctx;
  const showMessageRef = useRef(showMessage);

  useEffect(() => {
    showMessageRef.current = showMessage;
  }, [showMessage]);

  const now = new Date();
  const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);

  const [startDate, setStartDate] = useState(getFormattedDate(firstDay));
  const [endDate, setEndDate] = useState(getFormattedDate(now));
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedProduct, setSelectedProduct] = useState("");
  const [lossList, setLossList] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(false);

  const openLossFactorDetailByDate = useCallback(
  (date, rows = []) => {
    const detailParams = {
      type: "손실",
      ledgerTab: "손실",
      businessId,
      date,
      startDate: date,
      endDate: date,
      initialLossRows: rows,
    };

    setSelectedLedgerId?.(`loss-${date}`);
    ctx.setLedgerTab?.("손실");
    ctx.setPageParams?.(detailParams);

    goFactor("ledger-factor-detail", "손실", detailParams);
  },
  [businessId, ctx, goFactor, setSelectedLedgerId],
);

  // 페이징
  const PAGE_SIZE = 10;
 const [currentPage, setCurrentPage] = useState(1);

const fetchLossData = useCallback(async () => {
  console.log("[손실조회 시작]", {
    businessId,
    startDate,
    endDate,
  });

  if (!businessId) {
    console.warn("[손실조회 중단] businessId 없음:", businessId);
    showMessageRef.current?.("사업장 정보가 없습니다.");
    return;
  }

  if (startDate > endDate) {
    console.warn("[손실조회 중단] 날짜 오류:", { startDate, endDate });
    showMessageRef.current?.("종료일은 시작일보다 빠를 수 없습니다.");
    return;
  }

  try {
    setLoading(true);

    const listData = await apiClient.get("loss/period", {
      searchParams: { businessId, startDate, endDate },
    });

    console.log("[loss/period 응답 원본]", listData);
    console.log("[loss/period 배열 여부]", Array.isArray(listData));
    console.log("[loss/period 개수]", Array.isArray(listData) ? listData.length : "배열 아님");
    console.table(Array.isArray(listData) ? listData : []);

    setLossList(Array.isArray(listData) ? listData : []);
    setCurrentPage(1);

    try {
      const statsData = await apiClient.get("loss/statistics", {
        searchParams: { businessId, startDate, endDate },
      });

      console.log("[loss/statistics 응답]", statsData);
      setStatistics(statsData || null);
    } catch (statsError) {
      console.error("[loss/statistics 실패]", statsError);
      setStatistics(null);
    }
  } catch (error) {
    console.error("[loss/period 실패]", error);
    showMessageRef.current?.("손실 데이터를 불러오지 못했습니다.");
  } finally {
    setLoading(false);
  }
}, [businessId, endDate, startDate]);


const getLossDate = (item) => {
  const rawDate =
    item.lossDate ||
    item.createdDate ||
    item.date ||
    item.lossAt ||
    item.createdAt;

  if (!rawDate) return "-";

  return String(rawDate).slice(0, 10);
};

const groupedLossEntries = useMemo(() => {
  const grouped = lossList.reduce((acc, item) => {
    const date = getLossDate(item);

    if (!acc[date]) {
      acc[date] = [];
    }

    acc[date].push(item);
    return acc;
  }, {});

  return Object.entries(grouped).sort(
    ([dateA], [dateB]) => new Date(dateB) - new Date(dateA)
  );
}, [lossList]);

useEffect(() => {
  console.log("[lossList 변경됨]", lossList);
  console.log("[lossList 개수]", lossList.length);
  console.table(lossList);
}, [lossList]);

useEffect(() => {
  console.log("[groupedLossEntries 변경됨]", groupedLossEntries);
}, [groupedLossEntries]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchLossData();
    }, 0);

    return () => clearTimeout(timer);
  }, [fetchLossData]);

    const lossCategories = useMemo(() => {
  return [
    ...new Set(
      lossList
        .map(item => item.productCategory || item.categoryName)
        .filter(Boolean)
    ),
  ];
}, [lossList]);

const selectedCategoryValue = selectedCategory || lossCategories[0] || "";

const lossProducts = useMemo(() => {
  return lossList
    .filter(item =>
      !selectedCategoryValue ||
      (item.productCategory || item.categoryName) === selectedCategoryValue
    )
    .map(item => item.productName)
    .filter(Boolean)
    .filter((v, i, arr) => arr.indexOf(v) === i);
}, [lossList, selectedCategoryValue]);

const selectedProductValue = selectedProduct || lossProducts[0] || "";


  const handleCategoryChange = (e) => {
    const nextCategory = e.target.value;
    setSelectedCategory(nextCategory);
    
    const firstProduct = lossList.find(
    item =>
        (item.productCategory || item.categoryName) === nextCategory)?.productName;

    setSelectedProduct(firstProduct || "");
  };

  const handleSearchLossTrend = () => {
    showMessage(`[${selectedCategoryValue} > ${selectedProductValue}] 상품의 기간별 손실 추이를 조회했습니다.`);
    fetchLossData();
  };


const totalPages = Math.ceil(groupedLossEntries.length / PAGE_SIZE);

const pagedLossEntries = groupedLossEntries.slice(
  (currentPage - 1) * PAGE_SIZE,
  currentPage * PAGE_SIZE
);

  const openLossFactorDetail = useCallback(
    (item) => {
      const rawDate = item.lossDate || item.date || item.createdAt;
      const detailDate = rawDate?.substring?.(0, 10) || rawDate || startDate;

      const detailParams = {
        type: "손실",
        ledgerTab: "손실",
        businessId,
        date: detailDate,
        startDate: detailDate,
        endDate: detailDate,
      };

      setSelectedLedgerId?.(item.entryId || item.id);
      ctx.setLedgerTab?.("손실");
      ctx.setPageParams?.(detailParams);

      if (goFactor) {
        goFactor("ledger-factor-detail", "손실", detailParams);
        return;
      }

      go("ledger-factor-detail");
    },
    [businessId, ctx, go, goFactor, setSelectedLedgerId, startDate],
  );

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
        <button className="primary filter-btn fixed-wide-btn" onClick={fetchLossData} disabled={loading}>
          {loading ? "조회 중" : "검색"}
        </button>
        <button className="btn-unified btn-brown-primary" onClick={() => go("loss-input")}>
          손실 입력
        </button>
      </section>

      <section className="dashboard-kpis sales-kpi-grid">
        <div className="sales-kpi-card total">
          <span>기간 총 손실</span>
          <strong>{formatLedgerWon(statistics?.totalLoss)}</strong>
        </div>

        <div className="sales-kpi-card count">
          <span>손실 건수</span>
          <strong>{statistics?.totalLossCount || 0}건</strong>
        </div>

        <div className="sales-kpi-card average">
          <span>평균 손실</span>
          <strong>{formatLedgerWon(statistics?.averageLoss)}</strong>
        </div>

      <div className="sales-kpi-card high">
        <span className="kpi-title">
          최대 손실
          <small className="high-green">{statistics?.maxLossDate || "-"}</small>
        </span>
        <strong>{formatLedgerWon(statistics?.maxLoss)}</strong>
      </div>

      <div className="sales-kpi-card low">
        <span className="kpi-title">
          최소 손실
          <small className="low-red">{statistics?.minLossDate || "-"}</small>
        </span>
        <strong>{formatLedgerWon(statistics?.minLoss)}</strong>
      </div>
    </section>

      <section className="card ledger-entry-card">
        <div className="section-heading-row ledger-list-heading">
          <div>
            <h3>손실 내역</h3>
            <p>선택한 기간의 손실 내역입니다.</p>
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

          {groupedLossEntries.length === 0 ? (
  <div className="empty-management-state">
    선택한 기간에 조회되는 손실 내역이 없습니다.
  </div>
) : (
  pagedLossEntries.map(([date, rows]) => {
    const totalAmount = rows.reduce(
      (sum, item) => sum + Number(item.amount || item.lossAmount || 0),
      0
    );

    const names = [
      ...new Set(
        rows.map(
          (item) =>
            item.productName ||
            item.categoryName ||
            item.lossCategory ||
            "기타"
        )
      ),
    ].join(", ");

    return (
      <div className="data-row ledger-transaction-row" key={date}>
        <span className="cell-center text-muted">{date}</span>

        <span className="cell-center">
          <b className="ledger-type loss">손실</b>
        </span>

        <span className="cell-center text-dark font-medium">
          {names}
        </span>

        <span className="cell-center font-bold negative-text">
          -{formatLedgerWon(totalAmount)}
        </span>

        <span className="cell-left text-memo">
          {rows.length}건의 손실 내역
        </span>

        <span className="cell-center ledger-row-actions">
          <button
            className="ghost small"
            onClick={() => openLossFactorDetailByDate(date, rows)}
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
