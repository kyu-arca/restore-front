import { useMemo, useState } from "react";
import DateField from "../../atoms/DateField";
import ExpenseLedgerSection from "./ExpenseLedgerSection";
import LossLedgerSection from "./LossLedgerSection";
import SalesLedgerSection from "./SalesLedgerSection";
import SalesMappingReviewScreen from "./LedgerFileInput";
import "./LedgerSectionCommon.css";

const DB_PRODUCTS = {
  커피: [
    { name: "아메리카노", price: 4500 },
    { name: "카페라떼", price: 5000 },
    { name: "바닐라라떼", price: 5500 },
  ],
  디저트: [
    { name: "치즈케이크", price: 6800 },
    { name: "크로플", price: 4200 },
    { name: "초코쿠키", price: 2500 },
  ],
  음료: [
    { name: "자몽에이드", price: 6000 },
    { name: "딸기스무디", price: 6500 },
    { name: "녹차라떼", price: 5500 },
  ],
};

const formatLedgerWon = (value) =>
  `${Math.round(Number(value || 0)).toLocaleString()}원`;

function getDatesStartToEnd(startDate, endDate) {
  const regex = /^\d{4}-\d{2}-\d{2}$/;
  if (!regex.test(startDate) || !regex.test(endDate)) return [];

  const result = [];
  const curDate = new Date(`${startDate}T00:00:00`);
  const lastDate = new Date(`${endDate}T00:00:00`);

  if (curDate > lastDate) return [];

  while (curDate <= lastDate) {
    const month = String(curDate.getMonth() + 1).padStart(2, "0");
    const day = String(curDate.getDate()).padStart(2, "0");
    result.push(`${month}.${day}`);
    curDate.setDate(curDate.getDate() + 1);
    if (result.length > 90) break;
  }

  return result;
}

function makeMockSalesChart(startDate, endDate) {
  return getDatesStartToEnd(startDate, endDate).map((label, index) => ({
    label,
    amount: 410000 + (index % 5) * 95000 + (index % 3 === 0 ? 110000 : 0),
  }));
}

function RefactoredPreviewTable({
  title,
  rows = [],
  emptyText,
  onHeaderClick,
  onRowClick,
}) {
  const displayRows = rows.slice(0, 4);

  return (
    <div className="preview-table-column">
      <div className="table-column-header">
        <h4>{title} 내역</h4>
        <button type="button" className="more-btn" onClick={onHeaderClick}>
          더보기 ➔
        </button>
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
              <div
                className="table-tr clickable-row"
                key={item.id || item.entryId || index}
                onClick={() => onRowClick?.({ ...item, type: title })}
                title="클릭 시 장부 상세 내역 페이지로 이동"
              >
                <span className="td-cell cell-date text-center">
                  {item.date?.substring(5) || "-"}
                </span>
                <span className="td-cell cell-amount text-right font-bold">
                  {formatLedgerWon(item.amount)}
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

function LedgerMainHome({ ctx }) {
  const {
    MiniStat,
    Screen,
    go,
    goLedger,
    latestExpenseTransactions = [],
    latestLossTransactions = [],
    latestSalesTransactions = [],
    ledgerPeriodTotals = {},
    setSelectedLedgerId,
    showMessage,
  } = ctx;

  const [mainStartDate, setMainStartDate] = useState("2026-06-01");
  const [mainEndDate, setMainEndDate] = useState("2026-06-30");
  const [selectedCategory, setSelectedCategory] = useState("커피");
  const [selectedProduct, setSelectedProduct] = useState("아메리카노");
  const [searchedLossTarget, setSearchedLossTarget] = useState({
    category: "커피",
    product: "아메리카노",
  });

  const dynamicSalesChart = useMemo(
    () => makeMockSalesChart(mainStartDate, mainEndDate),
    [mainStartDate, mainEndDate],
  );

  const dynamicTotals = {
    sales: ledgerPeriodTotals.sales || 14250000,
    expense: ledgerPeriodTotals.expense || 6920000,
    loss: ledgerPeriodTotals.loss || 340000,
    managementProfit: ledgerPeriodTotals.managementProfit || 6990000,
  };

  const dynamicExpenseBreakdown = [
    ["재료비", formatLedgerWon(dynamicTotals.expense * 0.4), 40],
    ["인건비", formatLedgerWon(dynamicTotals.expense * 0.26), 26],
    ["임대료", formatLedgerWon(dynamicTotals.expense * 0.2), 20],
    ["광고·수수료", formatLedgerWon(dynamicTotals.expense * 0.14), 14],
  ];

  const handleMainFilterSearch = () => {
    const targetDates = getDatesStartToEnd(mainStartDate, mainEndDate);
    if (targetDates.length === 0) {
      showMessage("종료일은 시작일보다 빠를 수 없습니다.");
      return;
    }
    showMessage(`[${mainStartDate} ~ ${mainEndDate}] 기간으로 조회했습니다.`);
  };

  const handleCategoryChange = (event) => {
    const nextCategory = event.target.value;
    setSelectedCategory(nextCategory);
    setSelectedProduct(DB_PRODUCTS[nextCategory]?.[0]?.name || "");
  };

  const handleSearchLossTrend = () => {
    setSearchedLossTarget({
      category: selectedCategory,
      product: selectedProduct,
    });
    showMessage(
      `[${selectedCategory} > ${selectedProduct}] 상품의 기간별 손실 추이를 갱신했습니다.`,
    );
  };

  const handleRowNavigateToDetail = (item) => {
    const targetId = item?.id || item?.entryId;
    if (!targetId) return;

    setSelectedLedgerId?.(targetId);
    ctx.setLedgerTab?.(item.type);
    go("ledger-factor-detail", { type: item.type, date: item.date });
  };

  const goLedgerPage = (pageName, type) => {
    ctx.setLedgerTab?.(type);
    if (typeof goLedger === "function") {
      goLedger(pageName, type);
      return;
    }
    go(pageName);
  };

  const maxChartAmount = Math.max(
    ...dynamicSalesChart.map((row) => row.amount),
    1,
  );

  return (
    <Screen
      title="장부 메인"
      subtitle="기간별 매출, 지출, 손실을 분리해서 조회하고 관리 손익을 확인합니다."
    >
      <section className="card ledger-filter-bar unified-filter-row compact-filter-layout">
        <div className="filter-date-field-wrapper">
          <DateField
            value={mainStartDate}
            onChange={setMainStartDate}
            placeholder="열람 시작일"
          />
        </div>
        <span className="filter-separator">~</span>
        <div className="filter-date-field-wrapper">
          <DateField
            value={mainEndDate}
            min={mainStartDate}
            onChange={setMainEndDate}
            placeholder="열람 종료일"
          />
        </div>
        <button
          className="primary filter-btn fixed-wide-btn search-submit-action"
          onClick={handleMainFilterSearch}
        >
          검색
        </button>
      </section>

      <section className="dashboard-kpis">
        <MiniStat
          label="기간 총 매출"
          value={formatLedgerWon(dynamicTotals.sales)}
        />
        <MiniStat
          label="기간 총 지출"
          value={formatLedgerWon(dynamicTotals.expense)}
        />
        <MiniStat
          label="기간 총 손실"
          value={formatLedgerWon(dynamicTotals.loss)}
        />
        <MiniStat
          label="관리 손익"
          value={formatLedgerWon(dynamicTotals.managementProfit)}
        />
      </section>

      <div className="grid dynamic-layered-summary-container">
        <section className="card full-width-chart-card">
          <div className="section-heading-row simple">
            <h3>
              매출 추이 ({mainStartDate} - {mainEndDate})
            </h3>
          </div>

          <div className="thirty-days-scroll-chart flexible-range-chart-container">
            {dynamicSalesChart.map((item, index) => {
              const height = (item.amount / maxChartAmount) * 100;
              return (
                <div
                  className="bar-wrapper"
                  key={`${item.label}-${index}`}
                  title={`${item.label} 매출: ${item.amount.toLocaleString()}원`}
                >
                  <div className="bar-value-bubble">
                    {item.amount > 0 ? `${Math.round(item.amount / 1000)}k` : "0"}
                  </div>
                  <span
                    className="bar-pillar"
                    style={{ height: `${height}%` }}
                  />
                  <small className="bar-label">{item.label}</small>
                </div>
              );
            })}
          </div>

          <div className="beautiful-summary-badge positive-badge wide-badge-box">
            <span className="badge-icon">📈</span>
            <p className="ledger-summary-line">
              선택 구간 내 총 조회 일수는{" "}
              <strong>{dynamicSalesChart.length}일</strong>이며, 일별 최고
              거래 매출은{" "}
              <strong>
                {formatLedgerWon(
                  Math.max(
                    ...dynamicSalesChart.map((item) => item.amount),
                    0,
                  ),
                )}
              </strong>
              입니다.
            </p>
          </div>
        </section>

        <section className="card summary-chart-card split-bottom-card">
          <div className="section-heading-row simple">
            <h3>지출 추이</h3>
          </div>
          <div className="expense-breakdown">
            {dynamicExpenseBreakdown.map(([name, value, width]) => (
              <div key={name}>
                <span>{name}</span>
                <div>
                  <i style={{ width: `${width}%` }} />
                </div>
                <b>{value}</b>
              </div>
            ))}
          </div>
          <div className="beautiful-summary-badge negative-badge">
            <span className="badge-icon">⚠️</span>
            <p className="ledger-summary-line">
              조회된 총 날짜 가중치 지출액 기준 부문별 누적 현황 비율
              데이터입니다.
            </p>
          </div>
        </section>

        <section className="card summary-chart-card split-bottom-card">
          <div className="section-heading-row simple">
            <h3>손실 추이</h3>
          </div>
          <div className="loss-interactive-selector-row">
            <select
              className="filter-select mini-select"
              value={selectedCategory}
              onChange={handleCategoryChange}
            >
              {Object.keys(DB_PRODUCTS).map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            <select
              className="filter-select mini-select"
              value={selectedProduct}
              onChange={(event) => setSelectedProduct(event.target.value)}
            >
              {(DB_PRODUCTS[selectedCategory] || []).map((product) => (
                <option key={product.name} value={product.name}>
                  {product.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="primary search-trend-btn"
              onClick={handleSearchLossTrend}
            >
              손실 추이 조회
            </button>
          </div>

          <div className="loss-line-graph-container">
            <div className="graph-target-indicator">
              🎯 현재 조회 제품:{" "}
              <span>
                {searchedLossTarget.category} &gt; {searchedLossTarget.product}
              </span>
            </div>
            <div className="svg-line-chart-space">
              <svg viewBox="0 0 300 80" className="trend-line-svg">
                <path
                  d="M 10 65 L 60 40 L 110 55 L 160 20 L 210 45 L 260 15 L 290 30"
                  fill="none"
                  stroke="#8b9467"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="3"
                />
                {[
                  { x: 10, y: 65, v: "5%" },
                  { x: 60, y: 40, v: "12%" },
                  { x: 110, y: 55, v: "8%" },
                  { x: 160, y: 20, v: "22%" },
                  { x: 210, y: 45, v: "11%" },
                  { x: 260, y: 15, v: "25%" },
                  { x: 290, y: 30, v: "18%" },
                ].map((point, index) => (
                  <g key={index}>
                    <circle cx={point.x} cy={point.y} fill="#556b2f" r="4" />
                    <text
                      fill="#4a3e3d"
                      fontSize="9"
                      fontWeight="bold"
                      textAnchor="middle"
                      x={point.x}
                      y={point.y - 7}
                    >
                      {point.v}
                    </text>
                  </g>
                ))}
              </svg>
              <div className="svg-x-axis-labels">
                <span>초순</span>
                <span>중순</span>
                <span>하순</span>
              </div>
            </div>
          </div>

          <div className="beautiful-summary-badge loss-badge">
            <span className="badge-icon">📉</span>
            <p className="ledger-summary-line">
              선택하신 <strong>{searchedLossTarget.product}</strong> 제품의
              지정구간 누계 손실 관제 흐름입니다.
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
            emptyText="최근 매출 내역이 없습니다."
            onHeaderClick={() => goLedgerPage("ledger-sales", "매출")}
            onRowClick={handleRowNavigateToDetail}
            rows={latestSalesTransactions}
            title="매출"
          />
          <RefactoredPreviewTable
            emptyText="최근 지출 내역이 없습니다."
            onHeaderClick={() => goLedgerPage("ledger-expense", "지출")}
            onRowClick={handleRowNavigateToDetail}
            rows={latestExpenseTransactions}
            title="지출"
          />
          <RefactoredPreviewTable
            emptyText="최근 손실 내역이 없습니다."
            onHeaderClick={() => goLedgerPage("ledger-loss", "손실")}
            onRowClick={handleRowNavigateToDetail}
            rows={latestLossTransactions}
            title="손실"
          />
        </div>
      </section>
    </Screen>
  );
}

export default function LedgerMainScreen({ ctx }) {
  const { Screen, page } = ctx;
  const businessId = ctx.businessId || ctx.selectedBusinessId || 1;

  if (page === "ledger-sales") {
    return (
      <Screen
        title="매출 입력 및 내역"
        subtitle="매출 내역을 조회하고 정산 파일을 업로드합니다."
      >
        <SalesLedgerSection ctx={ctx} businessId={businessId} />
      </Screen>
    );
  }

  if (page === "ledger-expense") {
    return (
      <Screen
        title="지출 입력 및 내역"
        subtitle="지출 내역을 조회하고 직접 등록합니다."
      >
        <ExpenseLedgerSection ctx={ctx} businessId={businessId} />
      </Screen>
    );
  }

  if (page === "ledger-loss") {
    return (
      <Screen
        title="손실 입력 및 내역"
        subtitle="폐기, 분실, 파손 등 손실 내역을 조회하고 직접 등록합니다."
      >
        <LossLedgerSection ctx={ctx} businessId={businessId} />
      </Screen>
    );
  }

  if (page === "sales-mapping-review") {
    return (
      <Screen
        title="AI 정산 데이터 검토"
        subtitle="업로드된 파일 명세서를 AI가 분석하여 장부 규격에 맞게 분류한 단계입니다."
      >
        <SalesMappingReviewScreen
          ctx={ctx}
          initialMappedData={ctx.parsedSalesData || []}
          uploadedFile={ctx.uploadedFile}
        />
      </Screen>
    );
  }

  return <LedgerMainHome ctx={ctx} />;
}
