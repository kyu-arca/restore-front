import { useState, useRef } from "react";
import DateField from "../../atoms/DateField";
import { ledgerTypeMeta } from "./ledgerPageMockData";

const DB_PRODUCTS = {
  "커피": [
    { name: "아메리카노", price: 4500 },
    { name: "카페라떼", price: 5000 },
    { name: "바닐라라떼", price: 5500 }
  ],
  "디저트": [
    { name: "치즈케이크", price: 6800 },
    { name: "크로플", price: 4200 },
    { name: "초코쿠키", price: 2500 }
  ],
  "음료": [
    { name: "자몽에이드", price: 6000 },
    { name: "딸기스무디", price: 6500 },
    { name: "녹차라떼", price: 5500 }
  ]
};

const formatLedgerWon = (value) => `${Math.round(Number(value || 0)).toLocaleString()}원`;

function buildLedgerTypeStats(type, rows, salesTotal = 0) {
  const total = rows.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const count = rows.length;
  const average = count ? Math.round(total / count) : 0;
  const topRow = rows.reduce((top, item) => Number(item.amount || 0) > Number(top?.amount || 0) ? item : top, null);
  const categoryMap = rows.reduce((map, item) => {
    const key = item.category || "기타";
    map[key] = (map[key] || 0) + Number(item.amount || 0);
    return map;
  }, {});
  const sourceMap = rows.reduce((map, item) => {
    const key = item.source || "직접 입력";
    map[key] = (map[key] || 0) + Number(item.amount || 0);
    return map;
  }, {});
  const categoryBreakdown = Object.entries(categoryMap)
    .map(([name, value]) => ({ name, value, percent: total ? Math.round((value / total) * 100) : 0 }))
    .sort((a, b) => b.value - a.value);
  const sourceBreakdown = Object.entries(sourceMap)
    .map(([name, value]) => ({ name, value, percent: total ? Math.round((value / total) * 100) : 0 }))
    .sort((a, b) => b.value - a.value);
  return {
    type,
    meta: ledgerTypeMeta[type],
    total,
    count,
    average,
    topLabel: topRow ? `${topRow.date} · ${topRow.category}` : "조회 내역 없음",
    topAmount: topRow ? Number(topRow.amount || 0) : 0,
    ratio: salesTotal ? Math.round((total / salesTotal) * 1000) / 10 : 0,
    categoryBreakdown,
    sourceBreakdown,
  };
}

function LedgerDetailStatCard({ stats, compact = false }) {
  const breakdown = stats.type === "매출" ? stats.sourceBreakdown : stats.categoryBreakdown;
  return (
    <section className={`card ledger-detail-stat-card ${stats.meta.tone} ${compact ? "compact" : ""}`}>
      <div className="ledger-detail-stat-head">
        <span className="material-symbols-rounded">{stats.meta.icon}</span>
        <div>
          <h3>일일 {stats.meta.label} 상세 통계</h3>
          <p>{stats.meta.label} 내역을 금액, 건수, 평균 기준으로 확인합니다.</p>
        </div>
      </div>
      <div className="ledger-detail-metrics">
        <div><span>{stats.meta.amountLabel}</span><b>{formatLedgerWon(stats.total)}</b></div>
        <div><span>{stats.meta.countLabel}</span><b>{stats.count}건</b></div>
        <div><span>{stats.meta.avgLabel}</span><b>{formatLedgerWon(stats.average)}</b></div>
        <div><span>{stats.meta.ratioLabel}</span><b>{stats.type === "매출" ? `${breakdown[0]?.name || "입력 없음"}` : `${stats.ratio}%`}</b></div>
      </div>
      <div className="ledger-stat-focus-row">
        <span>{stats.meta.topLabel}</span>
        <b>{stats.topLabel}</b>
        <em>{formatLedgerWon(stats.topAmount)}</em>
      </div>
      <div className="ledger-category-breakdown unscrollable-list">
        {(breakdown.length ? breakdown : [{ name: "조회 내역 없음", value: 0, percent: 0 }]).slice(0, 4).map((item) => (
          <div className="ledger-breakdown-row" key={`${stats.type}-${item.name}`}>
            <div className="ledger-breakdown-label"><span>{item.name}</span><b>{formatLedgerWon(item.value)}</b></div>
            <div className="ledger-breakdown-track"><i style={{ width: `${Math.max(item.percent, item.value > 0 ? 8 : 0)}%` }} /></div>
            <small>{item.percent}%</small>
          </div>
        ))}
      </div>
    </section>
  );
}

function RefactoredPreviewTable({ title, rows = [], emptyText, onHeaderClick }) {
  const displayRows = rows.slice(0, 4);

  return (
    <div className="preview-table-column">
      <div className="table-column-header">
        <h4>{title} 내역</h4>
        <button type="button" className="more-btn" onClick={onHeaderClick}>더보기 ➔</button>
      </div>
      
      <div className="custom-preview-table">
        <div className="table-thead">
          <span className="th-cell text-center">날짜</span>
          <span className="th-cell text-right">금액</span>
          <span className="th-cell text-left">메모</span>
        </div>
        <div className="table-tbody">
          {displayRows.length === 0 ? (
            <div className="table-empty-row">{emptyText}</div>
          ) : (
            displayRows.map((item, index) => (
              <div className="table-tr" key={item.id || index}>
                <span className="td-cell cell-date text-center">{item.date?.substring(5) || "-"}</span>
                <span className="td-cell cell-amount text-right font-bold">
                  {Number(item.amount || 0).toLocaleString()}원
                </span>
                <span className="td-cell cell-memo text-left" title={item.memo}>
                  {item.memo || "-"}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default function LedgerMainScreen({ ctx }) {
  const {
    MiniStat,
    Screen,
    filteredLedgerTransactions,
    go,
    goLedger,
    latestExpenseTransactions,
    latestLossTransactions,
    latestSalesTransactions,
    ledgerPeriod,
    ledgerPeriodTotals,
    ledgerTab,
    ledgerViewMode,
    page,
    periodLedgerTransactions,
    requestConfirm,
    setLedgerMode,
    setLedgerPeriod,
    setSelectedLedgerId,
    setLossHistory,
    setLossModal,
    showMessage,
  } = ctx;

  const fileInputRef = useRef(null);

  const [selectedCategory, setSelectedCategory] = useState("커피");
  const [selectedProduct, setSelectedProduct] = useState("아메리카노");
  const [searchedLossTarget, setSearchedLossTarget] = useState({ category: "커피", product: "아메리카노" });
  
  const mockThirtyDaysSales = Array.from({ length: 30 }, (_, i) => {
    const baseAmount = 450000 + (i % 7) * 85000 + (i % 3 === 0 ? 120000 : 0) - (i % 5 === 0 ? 60000 : 0);
    return { day: i + 1, amount: baseAmount };
  });

  const ledgerRowsByType = {
    "매출": periodLedgerTransactions.filter((item) => item.type === "매출"),
    "지출": periodLedgerTransactions.filter((item) => item.type === "지출"),
    "손실": periodLedgerTransactions.filter((item) => item.type === "손실"),
  };
  const ledgerDetailedStats = {
    "매출": buildLedgerTypeStats("매출", ledgerRowsByType["매출"], ledgerPeriodTotals.sales),
    "지출": buildLedgerTypeStats("지출", ledgerRowsByType["지출"], ledgerPeriodTotals.sales),
    "손실": buildLedgerTypeStats("손실", ledgerRowsByType["손실"], ledgerPeriodTotals.sales),
  };
  const selectedLedgerTypeStats = ledgerDetailedStats[ledgerTab] || ledgerDetailedStats["매출"];

  const handleUploadButtonClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleCategoryChange = (e) => {
    const cat = e.target.value;
    setSelectedCategory(cat);
    if (DB_PRODUCTS[cat] && DB_PRODUCTS[cat].length > 0) {
      setSelectedProduct(DB_PRODUCTS[cat][0].name);
    }
  };

  const handleSearchLossTrend = () => {
    setSearchedLossTarget({ category: selectedCategory, product: selectedProduct });
    showMessage(`[${selectedCategory} > ${selectedProduct}] 상품의 기간별 실시간 손실 추이 그래프를 갱신했습니다.`);
  };

  return (
    <>
        {page === "ledger-main" && (
          <Screen title="장부 메인" subtitle="기간별 매출, 지출, 손실을 분리해서 조회하고 관리 손익을 확인합니다.">
            
            <section className="ledger-detail-stat-grid unified-height-grid">
              <LedgerDetailStatCard stats={ledgerDetailedStats["매출"]} />
              <LedgerDetailStatCard stats={ledgerDetailedStats["지출"]} />
              <LedgerDetailStatCard stats={ledgerDetailedStats["손실"]} />
            </section>

            <hr className="section-divider" />

            <section className="card ledger-filter-bar unified-filter-row">
              <div className="filter-date-field-wrapper">
                <DateField value="2026-06-01" onChange={() => {}} placeholder="시작일" />
              </div>
              <span className="filter-separator">~</span>
              <div className="filter-date-field-wrapper">
                <DateField value="2026-06-30" min="2026-06-01" onChange={() => {}} placeholder="종료일" />
              </div>
              <select className="filter-select"><option>전체 거래</option><option>매출</option><option>지출</option></select>
              <select className="filter-select"><option>전체 채널</option><option>오프라인</option><option>배달앱</option><option>스마트스토어</option><option>예약 플랫폼</option></select>
              <button className="primary filter-btn fixed-wide-btn" onClick={() => showMessage("선택한 조건으로 장부를 조회했습니다.")}>조회</button>
            </section>

            <section className="dashboard-kpis">
              <MiniStat label="기간 총 매출" value={`${ledgerPeriodTotals.sales.toLocaleString()}원`} />
              <MiniStat label="기간 총지출" value={`${ledgerPeriodTotals.expense.toLocaleString()}원`} />
              <MiniStat label="기간 총손실" value={`${ledgerPeriodTotals.loss.toLocaleString()}원`} />
              <MiniStat label="관리 손익" value={`${ledgerPeriodTotals.managementProfit.toLocaleString()}원`} />
            </section>

            <div className="grid dynamic-layered-summary-container">
              
              <section className="card full-width-chart-card">
                <div className="section-heading-row simple">
                  <h3>매출 요약 (06.01 ~ 06.30 일별 총매출 금액 변동 추이)</h3>
                </div>
                
                <div className="thirty-days-scroll-chart">
                  {mockThirtyDaysSales.map((item) => {
                    const maxHeight = 100;
                    const calculatedHeight = (item.amount / 700000) * maxHeight;
                    return (
                      <div className="bar-wrapper" key={item.day} title={`${item.day}일 매출: ${item.amount.toLocaleString()}원`}>
                        <div className="bar-value-bubble">{Math.round(item.amount / 1000)}k</div>
                        <span className="bar-pillar" style={{ height: `${Math.min(calculatedHeight, maxHeight)}%` }} />
                        <small className="bar-label">{item.day}일</small>
                      </div>
                    );
                  })}
                </div>

                <div className="beautiful-summary-badge positive-badge wide-badge-box">
                  <span className="badge-icon">📈</span>
                  <p className="ledger-summary-line">
                    이번 달 최고 매출은 <strong>{formatLedgerWon(685000)}</strong>이며, 주말 시간대 평균 총매출이 주중 대비 14.2% 높게 집계되었습니다.
                  </p>
                </div>
              </section>

              <section className="card summary-chart-card split-bottom-card">
                <div className="section-heading-row simple"><h3>지출 요약</h3></div>
                <div className="expense-breakdown">
                  {[ ["재료비","2,680,000원",38], ["인건비","1,950,000원",28], ["임대료","1,500,000원",22], ["광고·수수료","790,000원",12] ].map(([name,value,width])=><div key={name}><span>{name}</span><div><i style={{width:`${width}%`}}/></div><b>{value}</b></div>)}
                </div>
                <div className="beautiful-summary-badge negative-badge">
                  <span className="badge-icon">⚠️</span>
                  <p className="ledger-summary-line">광고·수수료 지출이 이전 기간보다 <strong>11.7% 증가</strong>했습니다.</p>
                </div>
              </section>

              <section className="card summary-chart-card split-bottom-card">
                <div className="section-heading-row simple">
                  <h3>손실 요약 (물품별 손실 추이 조회)</h3>
                </div>
                
                <div className="loss-interactive-selector-row">
                  <select className="filter-select mini-select" value={selectedCategory} onChange={handleCategoryChange}>
                    {Object.keys(DB_PRODUCTS).map((cat) => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                  <select className="filter-select mini-select" value={selectedProduct} onChange={(e) => setSelectedProduct(e.target.value)}>
                    {(DB_PRODUCTS[selectedCategory] || []).map((p) => <option key={p.name} value={p.name}>{p.name}</option>)}
                  </select>
                  <button type="button" className="primary search-trend-btn" onClick={handleSearchLossTrend}>손실 추이 조회</button>
                </div>

                <div className="loss-line-graph-container">
                  <div className="graph-target-indicator">
                    🎯 현재 조회 제품: <span>{searchedLossTarget.category} &gt; {searchedLossTarget.product}</span>
                  </div>
                  
                  <div className="svg-line-chart-space">
                    <svg viewBox="0 0 300 80" className="trend-line-svg">
                      <path d="M 10 65 L 60 40 L 110 55 L 160 20 L 210 45 L 260 15 L 290 30" fill="none" stroke="#8b9467" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                      {[ {x:10,y:65,v:"5%"}, {x:60,y:40,v:"12%"}, {x:110,y:55,v:"8%"}, {x:160,y:20,v:"22%"}, {x:210,y:45,v:"11%"}, {x:260,y:15,v:"25%"}, {x:290,y:30,v:"18%"} ].map((pt, i) => (
                        <g key={i}>
                          <circle cx={pt.x} cy={pt.y} r="4" fill="#556b2f" />
                          <text x={pt.x} y={pt.y - 7} fontSize="9" textAnchor="middle" fill="#4a3e3d" fontWeight="bold">{pt.v}</text>
                        </g>
                      ))}
                    </svg>
                    <div className="svg-x-axis-labels">
                      <span>초순</span><span>중순</span><span>하순</span>
                    </div>
                  </div>
                </div>

                <div className="beautiful-summary-badge loss-badge">
                  <span className="badge-icon">📉</span>
                  <p className="ledger-summary-line">
                    선택하신 <strong>{searchedLossTarget.product}</strong> 제품의 유통기한 임박 손실률 흐름을 감시 중입니다.
                  </p>
                </div>
              </section>
            </div>

            <section className="card ledger-recent-preview-section">
              <div className="section-heading-row simple">
                <h3>최근 장부 내역 요약</h3>
              </div>
              <div className="ledger-separated-preview-table-grid">
                <RefactoredPreviewTable 
                  title="매출" 
                  rows={latestSalesTransactions} 
                  emptyText="최근 매출 내역이 없습니다." 
                  onHeaderClick={() => goLedger("ledger-sales", "매출")} 
                />
                <RefactoredPreviewTable 
                  title="지출" 
                  rows={latestExpenseTransactions} 
                  emptyText="최근 지출 내역이 없습니다." 
                  onHeaderClick={() => goLedger("ledger-expense", "지출")} 
                />
                <RefactoredPreviewTable 
                  title="손실" 
                  rows={latestLossTransactions} 
                  emptyText="최근 손실 내역이 없습니다." 
                  onHeaderClick={() => goLedger("ledger-loss", "손실")} 
                />
              </div>
            </section>
          </Screen>
        )}

        {["ledger-entry", "ledger-sales", "ledger-expense", "ledger-loss"].includes(page) && (
          <Screen title={`${ledgerTab} 입력·내역`} subtitle={`${ledgerTab} 내역만 따로 입력하고 확인합니다. 장부 메인에서는 매출·지출·손실 요약을 함께 볼 수 있습니다.`}>
            {ledgerTab === "매출" && (
              <section className="card sales-entry-rule-card manual">
                <div>
                  <p>매출 등록 방식을 선택해 주세요.</p>
                  <p style={{ marginBottom: "4px" }}>배달앱 거래 명세서 및 POS 정산 명세서를 업로드 하실 수 있습니다.</p>
                  <div className="warning-notice-highlight-box">
                    <span className="warning-icon">⚠️</span>
                    <span className="warning-notice-text">
                      배달앱/POS 정산 파일 업로드를 하실 경우 직접 입력은 불가능한 점을 말씀드립니다.
                    </span>
                  </div>
                </div>
                <div className="button-row" style={{ gap: "10px", marginTop: "16px" }}>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    style={{ display: "none" }} 
                    accept=".xls,.xlsx,.csv,.pdf" 
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) {
                        showMessage(`"${file.name}" 파일이 선택되었습니다. 업로드를 진행합니다.`);
                        if (typeof ctx.setUploadedFile === "function") {
                          ctx.setUploadedFile(file); 
                        }
                        if (typeof go === "function") {
                          go("sales-input");
                        } else if (typeof goSalesInput === "function") {
                          goSalesInput();
                        }
                      }
                    }} 
                  />
                  <button className="btn-unified btn-brown-primary" onClick={handleUploadButtonClick}>매출 파일 업로드</button>
                  <button 
                    className="btn-unified btn-brown-secondary" 
                    onClick={() => {
                      if (typeof ctx.setUploadedFile === "function") {
                        ctx.setUploadedFile(null);
                      }
                      if (typeof go === "function") {
                        go("sales-input");
                      } else if (typeof goSalesInput === "function") {
                        goSalesInput();
                      }
                    }}
                  >
                    매출 직접 입력
                  </button>
                </div>
              </section>
            )}
            <section className="card ledger-entry-toolbar">
              <div className="ledger-view-modes">
                {["월", "주", "일"].map((mode) => <button key={mode} className={ledgerViewMode === mode ? "active" : ""} onClick={() => setLedgerMode(mode)}>{mode}별</button>)}
              </div>
              <div className="ledger-date-range">
                <DateField value={ledgerPeriod.start} onChange={(value) => setLedgerPeriod((prev) => ({ ...prev, start: value }))} placeholder="시작일" />
                <span>~</span>
                <DateField value={ledgerPeriod.end} min={ledgerPeriod.start} onChange={(value) => setLedgerPeriod((prev) => ({ ...prev, end: value }))} placeholder="종료일" />
                <button className="ghost" onClick={() => showMessage(`${ledgerPeriod.start}부터 ${ledgerPeriod.end}까지 조회했습니다.`)}>조회</button>
              </div>
              <div className="button-row ledger-input-actions">
                {ledgerTab === "지출" && (
                  <button className="primary" onClick={() => go("expense-input")}>지출 입력</button>
                )}
                {ledgerTab === "손실" && (
                  <button className="primary" onClick={() => go("loss-input")}>손실 입력</button>
                )}
              </div>
            </section>

            <section className="dashboard-kpis">
              <MiniStat label="조회 매출" value={`${ledgerPeriodTotals.sales.toLocaleString()}원`} />
              <MiniStat label="조회 지출" value={`${ledgerPeriodTotals.expense.toLocaleString()}원`} />
              <MiniStat label="조회 손실" value={`${ledgerPeriodTotals.loss.toLocaleString()}원`} />
              <MiniStat label="관리 손익" value={`${ledgerPeriodTotals.managementProfit.toLocaleString()}원`} />
            </section>

            <div className="ledger-single-stat-wrap">
              <LedgerDetailStatCard stats={selectedLedgerTypeStats} compact />
            </div>

            <section className="card ledger-entry-card">
              <div className="section-heading-row ledger-list-heading">
                <div>
                  <h3>{ledgerTab} 내역</h3>
                  <p>{ledgerTab} 항목만 조회됩니다.</p>
                </div>
              </div>
              <div className="responsive-data-table">
                <div className="data-row ledger-transaction-row data-head"><span>날짜</span><span>구분</span><span>항목</span><span>금액</span><span>메모</span><span>입력 방식</span><span></span></div>
                {filteredLedgerTransactions.length === 0 ? <div className="empty-management-state">선택한 기간에 조회되는 장부 내역이 없습니다.</div> : filteredLedgerTransactions.map((item) => (
                  <div className="data-row ledger-transaction-row" key={item.id}>
                    <span>{item.date}</span><span><b className={`ledger-type ${item.type === "매출" ? "sales" : item.type === "손실" ? "loss" : "expense"}`}>{item.type}</b></span><span>{item.category}</span><span className={item.type === "매출" ? "positive-text" : "negative-text"}>{item.type === "매출" ? "+" : "-"}{item.amount.toLocaleString()}원</span><span>{item.memo}</span><span className={`source-tag ${item.source?.includes("파일") ? "pos" : "manual"}`}>{item.source}</span><span className="ledger-row-actions">{item.type === "손실" ? <><button className="ghost small" onClick={() => setLossModal({ open: true, mode: "edit", lossId: item.entryId })}>수정</button><button className="danger" onClick={() => requestConfirm({ title: "손실 내역 삭제", message: "선택한 손실 내역을 삭제하시겠습니까?", confirmLabel: "삭제", onConfirm: () => setLossHistory((prev) => prev.filter((loss) => loss.id !== item.entryId)) })}>삭제</button></> : <button className="ghost small" onClick={() => { setSelectedLedgerId(item.entryId); go("ledger-detail"); }}>상세</button>}</span>
                  </div>
                ))}
              </div>
            </section>
          </Screen>
        )}

      <style>{`
        /* 검색 필터 바 및 입력 내역 상세 툴바 내부 달력 잘림 해결 설정 */
        .ledger-filter-bar,
        .ledger-entry-toolbar,
        .ledger-date-range,
        .filter-date-field-wrapper {
          overflow: visible !important;
          position: relative !important;
          z-index: 110 !important;
        }

        .unified-height-grid {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          gap: 20px;
          align-items: start;
          margin-bottom: 12px;
        }

        .unified-height-grid .ledger-detail-stat-card {
          height: 480px;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          justify-content: flex-start;
        }

        .unscrollable-list {
          overflow-y: visible !important;
          max-height: none !important;
        }

        .section-divider {
          border: 0;
          height: 1px;
          background: #eae6e1;
          margin: 16px 0 24px 0;
          width: 100%;
        }

        .unified-filter-row {
          display: flex;
          flex-direction: row !important;
          align-items: center !important;
          justify-content: flex-start;
          gap: 12px;
          padding: 14px 20px !important;
          margin-bottom: 24px;
        }

        .filter-date-field-wrapper {
          width: 140px;
        }

        .filter-select {
          min-width: 120px;
          height: 38px;
          border: 1px solid #d9d2cc;
          border-radius: 6px;
          padding: 0 10px;
          font-size: 13px;
          color: #4a3e3d;
          background-color: #ffffff;
        }

        .filter-select.mini-select {
          min-width: 100px;
          height: 32px;
          font-size: 12px;
        }

        .fixed-wide-btn {
          min-width: 85px !important;
          height: 38px;
          font-size: 13px;
          font-weight: 600;
          white-space: nowrap !important;
          padding: 0 16px !important;
          margin-left: auto;
        }

        .warning-notice-highlight-box {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          background-color: #fef2f2;
          border: 1px solid #fee2e2;
          padding: 10px 14px;
          border-radius: 6px;
          margin-top: 8px;
        }

        .warning-notice-highlight-box .warning-icon {
          font-size: 14px;
          flex-shrink: 0;
          margin-top: 1px;
        }

        .warning-notice-highlight-box .warning-notice-text {
          color: #dc2626 !important;
          font-weight: 600;
          font-size: 13px;
          line-height: 1.4;
          margin: 0;
        }

        .dynamic-layered-summary-container {
          display: grid;
          grid-template-columns: 1fr 1fr !important;
          gap: 20px;
          margin-bottom: 24px;
          width: 100%;
        }

        .full-width-chart-card {
          grid-column: 1 / -1;
          padding: 22px;
          display: flex;
          flex-direction: column;
        }

        .split-bottom-card {
          grid-column: span 1;
        }

        .thirty-days-scroll-chart {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          height: 180px;
          background-color: #fcfbfa;
          border: 1px solid #f0edea;
          border-radius: 6px;
          padding: 24px 14px 10px 14px;
          margin-top: 14px;
          box-sizing: border-box;
        }

        .thirty-days-scroll-chart .bar-wrapper {
          display: flex;
          flex-direction: column;
          align-items: center;
          flex: 1;
          height: 100%;
          justify-content: flex-end;
          position: relative;
        }

        .thirty-days-scroll-chart .bar-pillar {
          width: 65%;
          background-color: #6b5343;
          border-radius: 2px 2px 0 0;
          transition: background-color 0.2s;
        }

        .thirty-days-scroll-chart .bar-wrapper:hover .bar-pillar {
          background-color: #556b2f;
        }

        .thirty-days-scroll-chart .bar-value-bubble {
          position: absolute;
          top: -20px;
          font-size: 9px;
          font-weight: bold;
          color: #7c746c;
          white-space: nowrap;
        }

        .thirty-days-scroll-chart .bar-label {
          font-size: 10px;
          color: #9ca3af;
          margin-top: 6px;
          transform: scale(0.9);
        }

        .loss-interactive-selector-row {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-top: 12px;
          background-color: #fdfcfb;
          padding: 8px;
          border-radius: 6px;
          border: 1px dashed #e6dfd9;
        }

        .search-trend-btn {
          height: 32px;
          padding: 0 12px;
          font-size: 11.5px;
          font-weight: 600;
          white-space: nowrap;
          border-radius: 4px;
        }

        .loss-line-graph-container {
          margin-top: 14px;
          display: flex;
          flex-direction: column;
          gap: 8px;
          min-height: 130px;
        }

        .graph-target-indicator {
          font-size: 12px;
          color: #6b7280;
        }
        .graph-target-indicator span {
          color: #556b2f;
          font-weight: 700;
        }

        .svg-line-chart-space {
          background-color: #f9f9f6;
          border: 1px solid #eaddcf;
          border-radius: 6px;
          padding: 12px;
          display: flex;
          flex-direction: column;
        }

        .trend-line-svg {
          width: 100%;
          height: 75px;
          overflow: visible;
          display: block;
        }

        .svg-x-axis-labels {
          display: flex;
          justify-content: space-between;
          padding: 4px 12px 0 12px;
          font-size: 10px;
          color: #9ca3af;
        }

        .beautiful-summary-badge {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          border-radius: 8px;
          margin-top: 18px;
          box-sizing: border-box;
        }
        .wide-badge-box {
          margin-top: 16px !important;
        }

        .positive-badge { background-color: #f4f6f0; border: 1px solid #d2dbcb; }
        .positive-badge .ledger-summary-line { color: #3b4e24 !important; }
        .negative-badge { background-color: #fbf8f5; border: 1px solid #ecc9c5; }
        .negative-badge .ledger-summary-line { color: #7c2d12 !important; }
        .loss-badge { background-color: #f7f7f4; border: 1px solid #e2e2da; }
        .loss-badge .ledger-summary-line { color: #555942 !important; }
        .beautiful-summary-badge .badge-icon { font-size: 18px; flex-shrink: 0; }
        .beautiful-summary-badge .ledger-summary-line { margin: 0; font-size: 13.5px; line-height: 1.5; font-weight: 500; }
        .beautiful-summary-badge .ledger-summary-line strong { font-weight: 700; text-decoration: underline; }

        .ledger-recent-preview-section { padding: 22px; border-radius: 8px; background: #ffffff; }
        .ledger-separated-preview-table-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 24px; margin-top: 16px; }
        .preview-table-column { display: flex; flex-direction: column; gap: 10px; }
        .table-column-header { display: flex; justify-content: space-between; align-items: center; padding-bottom: 4px; border-bottom: 2px solid #556b2f; }
        .table-column-header h4 { margin: 0; font-size: 14px; font-weight: 700; color: #4a3e3d; }
        .table-column-header .more-btn { font-size: 11px; font-weight: 600; color: #6b5343; background: none; border: none; cursor: pointer; }
        .custom-preview-table { display: flex; flex-direction: column; width: 100%; font-size: 13px; }
        .custom-preview-table .table-thead { display: grid; grid-template-columns: 55px 85px 1fr; background-color: #f7f6f3; border-bottom: 1px solid #dcd7d0; padding: 6px 4px; font-weight: 600; color: #556b2f; }
        .custom-preview-table .table-tr { display: grid; grid-template-columns: 55px 85px 1fr; padding: 8px 4px; border-bottom: 1px solid #eee; align-items: center; color: #4b5563; }
        .custom-preview-table .table-tr:hover { background-color: #faf9f6; }
        .custom-preview-table .th-cell, .custom-preview-table .td-cell { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding: 0 4px; }
        .text-center { text-align: center; } .text-right { text-align: right; } .text-left { text-align: left; } .font-bold { font-weight: 600; }
        .cell-date { color: #8c837a; font-size: 12px; } .cell-amount { color: #5c4d44; } .cell-memo { color: #6b7280; font-size: 12px; }
        .table-empty-row { text-align: center; padding: 32px 0; color: #9ca3af; font-size: 12px; border-bottom: 1px solid #eee; }
        .btn-unified { display: inline-flex; align-items: center; justify-content: center; height: 40px; padding: 0 20px; font-size: 14px; font-weight: 500; border-radius: 6px; cursor: pointer; border: none; }
        .btn-brown-primary { background-color: #6b5343; color: #ffffff; }
        .btn-brown-secondary { background-color: #f7f5f3; color: #5c4b40; border: 1px solid #d9d2cc; }
      `}</style>
    </>
  );
}
