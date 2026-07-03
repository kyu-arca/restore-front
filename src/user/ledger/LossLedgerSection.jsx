import { useCallback, useEffect, useRef, useState } from "react";
import DateField from "../../atoms/DateField";
import { apiClient } from "../../common/apiClient.js";
import "./SalesLedgerSection.css";
import "./LossLedgerSection.css"


const DB_PRODUCTS = {
  커피: ["아메리카노", "카페라떼", "바닐라라떼"],
  디저트: ["치즈케이크", "크로플", "초코쿠키"],
  음료: ["자몽에이드", "딸기스무디", "녹차라떼"],
};

const formatLedgerWon = (value) =>
  `${Math.round(Number(value || 0)).toLocaleString()}원`;

const getFormattedDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export default function LossLedgerSection({ ctx, businessId }) {
  const { MiniStat, go, showMessage, setSelectedLedgerId } = ctx;
  const showMessageRef = useRef(showMessage);

  useEffect(() => {
    showMessageRef.current = showMessage;
  }, [showMessage]);

  const now = new Date();
  const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);

  const [startDate, setStartDate] = useState(getFormattedDate(firstDay));
  const [endDate, setEndDate] = useState(getFormattedDate(now));
  const [selectedCategory, setSelectedCategory] = useState("커피");
  const [selectedProduct, setSelectedProduct] = useState("아메리카노");
  const [lossList, setLossList] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(false);

  const totalLoss = statistics?.totalLoss ?? lossList.reduce((sum, item) => sum + Number(item.amount || item.lossAmount || 0), 0);
  const totalCount = statistics?.totalLossCount ?? lossList.length;
  const averageLoss = totalCount ? Math.round(totalLoss / totalCount) : 0;
  const maxLoss = lossList.reduce((max, item) => Math.max(max, Number(item.amount || item.lossAmount || 0)), 0);

  // 페이징
  const PAGE_SIZE = 10;
 const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const fetchLossData = useCallback(async () => {
    if (startDate > endDate) {
      showMessageRef.current?.("종료일은 시작일보다 빠를 수 없습니다.");
      return;
    }

    try {
      setLoading(true);

      const listData = await apiClient.get("losses", {
        searchParams: { businessId, startDate, endDate },
      });

      let statsData = null;
      try {
        statsData = await apiClient.get("losses/statistics", {
          searchParams: { businessId, startDate, endDate },
        });
      } catch (statsError) {
        console.warn("손실 통계 API가 아직 없어서 목록 기준으로 계산합니다.", statsError);
      }

      setLossList(Array.isArray(listData) ? listData : []);
      setStatistics(statsData || null);
    } catch (error) {
      console.error("손실 조회 실패", error);
      showMessageRef.current?.("손실 데이터를 불러오지 못했습니다.");
    } finally {
      setLoading(false);
    }
  }, [businessId, endDate, startDate]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchLossData();
    }, 0);

    return () => clearTimeout(timer);
  }, [fetchLossData]);

  const handleCategoryChange = (e) => {
    const nextCategory = e.target.value;
    setSelectedCategory(nextCategory);
    setSelectedProduct(DB_PRODUCTS[nextCategory]?.[0] || "");
  };

  const handleSearchLossTrend = () => {
    showMessage(`[${selectedCategory} > ${selectedProduct}] 상품의 기간별 손실 추이를 조회했습니다.`);
    fetchLossData();
  };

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

      <section className="dashboard-kpis">
        <MiniStat label="기간 총 손실" value={formatLedgerWon(totalLoss)} />
        <MiniStat label="손실 건수" value={`${totalCount || 0}건`} />
        <MiniStat label="평균 손실" value={formatLedgerWon(averageLoss)} />
        <MiniStat label="최대 손실" value={formatLedgerWon(maxLoss)} />
      </section>

      <section className="card summary-chart-card split-bottom-card">
        <div className="section-heading-row simple"><h3>상품별 손실 추이</h3></div>
        <div className="loss-interactive-selector-row">
          <select className="filter-select mini-select" value={selectedCategory} onChange={handleCategoryChange}>
            {Object.keys(DB_PRODUCTS).map((category) => <option key={category} value={category}>{category}</option>)}
          </select>
          <select className="filter-select mini-select" value={selectedProduct} onChange={(e) => setSelectedProduct(e.target.value)}>
            {(DB_PRODUCTS[selectedCategory] || []).map((productName) => <option key={productName} value={productName}>{productName}</option>)}
          </select>
          <button type="button" className="primary search-trend-btn" onClick={handleSearchLossTrend}>손실 추이 조회</button>
        </div>

        <div className="loss-line-graph-container">
          <div className="graph-target-indicator">🎯 현재 조회 제품: <span>{selectedCategory} &gt; {selectedProduct}</span></div>
          <div className="svg-line-chart-space">
            <svg viewBox="0 0 300 80" className="trend-line-svg">
              <path d="M 10 65 L 60 40 L 110 55 L 160 20 L 210 45 L 260 15 L 290 30" fill="none" stroke="#8b9467" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              {[{ x: 10, y: 65, v: "5%" }, { x: 60, y: 40, v: "12%" }, { x: 110, y: 55, v: "8%" }, { x: 160, y: 20, v: "22%" }, { x: 210, y: 45, v: "11%" }, { x: 260, y: 15, v: "25%" }, { x: 290, y: 30, v: "18%" }].map((point, index) => (
                <g key={index}>
                  <circle cx={point.x} cy={point.y} r="4" fill="#556b2f" />
                  <text x={point.x} y={point.y - 7} fontSize="9" textAnchor="middle" fill="#4a3e3d" fontWeight="bold">{point.v}</text>
                </g>
              ))}
            </svg>
            <div className="svg-x-axis-labels"><span>초순</span><span>중순</span><span>하순</span></div>
          </div>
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

          {lossList.length === 0 ? (
            <div className="empty-management-state">선택한 기간에 조회되는 손실 내역이 없습니다.</div>
          ) : (
            lossList
            .slice(0, visibleCount)
            .map((item) => {
              const itemDate = item.lossDate || item.date || item.createdAt;
              const amount = item.amount || item.lossAmount;
              return (
                <div className="data-row ledger-transaction-row" key={item.id || item.entryId}>
                  <span className="cell-center text-muted">{itemDate?.substring(0, 10) || "-"}</span>
                  <span className="cell-center"><b className="ledger-type loss">손실</b></span>
                  <span className="cell-center text-dark font-medium">{item.productName || item.category || item.lossCategory || "기타"}</span>
                  <span className="cell-center font-bold negative-text">-{formatLedgerWon(amount)}</span>
                  <span className="cell-left text-memo" title={item.memo}>{item.memo || item.reason || "-"}</span>
                  <span className="cell-center ledger-row-actions">
                    <button
                      className="ghost small"
                      onClick={() => {
                        setSelectedLedgerId?.(item.entryId || item.id);
                        go("ledger-factor-detail", { type: "손실", date: itemDate });
                      }}
                    >
                      상세
                    </button>
                  </span>
                       {lossList.length > visibleCount && (
                          <div className="ledger-load-more">
                              <button
                                className="btn-unified btn-brown-secondary"
                                 onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                              >
                                    더보기 ({lossList.length - visibleCount}건 남음)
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
