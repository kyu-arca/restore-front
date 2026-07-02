import { useState, useRef } from "react";
import DateField from "../../atoms/DateField";
import { ledgerTypeMeta } from "./ledgerPageMockData";
import SalesMappingReviewScreen from "./LedgerFileInput";
import { parseCsvToLedger, parseXlsxToLedger } from "./ledgerFileParsers";
import { ReceiptTurkishLiraIcon } from "lucide-react";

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

function getDatesStartToEn(startDate, endDate) {
  const regex = /^\d{4}-\d{2}-\d{2}$/;
  if (!regex.test(startDate) || !regex.test(endDate)) return [];

  const result = [];
  const curDate = new Date(startDate);
  const lastDate = new Date(endDate);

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

function buildLedgerTypeStats(type, rows, salesTotal = 0) {
  const total = rows.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const count = rows.length;
  const average = count ? Math.round(total / count) : 0;

  const topRow = rows.reduce(
    (top, item) =>
      Number(item.amount || 0) > Number(top?.amount || 0) ? item : top,
    null,
  );
  const bottomRow = rows.reduce((bot, item) => {
    if (!bot) return item;
    return Number(item.amount || 0) < Number(bot?.amount || 0) ? item : bot;
  }, null);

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
    .map(([name, value]) => ({
      name,
      value,
      percent: total ? Math.round((value / total) * 100) : 0,
    }))
    .sort((a, b) => b.value - a.value);
  const sourceBreakdown = Object.entries(sourceMap)
    .map(([name, value]) => ({
      name,
      value,
      percent: total ? Math.round((value / total) * 100) : 0,
    }))
    .sort((a, b) => b.value - a.value);
  return {
    type,
    meta: ledgerTypeMeta[type],
    total,
    count,
    average,
    topLabel: topRow ? `${topRow.date} · ${topRow.category}` : "조회 내역 없음",
    topAmount: topRow ? Number(topRow.amount || 0) : 0,
    bottomLabel: bottomRow
      ? `${bottomRow.date} · ${bottomRow.category}`
      : "조회 내역 없음",
    bottomAmount: bottomRow ? Number(bottomRow.amount || 0) : 0,
    ratio: salesTotal ? Math.round((total / salesTotal) * 1000) / 10 : 0,
    categoryBreakdown,
    sourceBreakdown,
  };
}

function LedgerDetailStatCard({ stats, compact = false }) {
  const breakdown =
    stats.type === "매출" ? stats.sourceBreakdown : stats.categoryBreakdown;
  return (
    <section
      className={`card ledger-detail-stat-card ${stats.meta.tone} ${compact ? "compact" : ""}`}
    >
      <div className="ledger-detail-stat-head">
        <span className="material-symbols-rounded">{stats.meta.icon}</span>
        <div>
          <h3>조회된 {stats.meta.label} 통계</h3>
          <p>{stats.meta.label} 내역을 금액, 건수, 평균 기준으로 확인합니다.</p>
        </div>
      </div>
      <br />
      <div className="ledger-stat-split-layout">
        <div className="layout-left-zone">
          <div className="focus-stack-item deep-brown-theme">
            <div className="focus-item-header">
              <span className="badge-text-tag deep-tag">최대</span>
              <span className="focus-title">가장 큰 {stats.meta.label}</span>
            </div>
            <div className="focus-item-body">
              <span className="focus-meta-desc">{stats.topLabel}</span>
              <strong className="focus-value-text">
                {formatLedgerWon(stats.topAmount)}
              </strong>
            </div>
          </div>

          <div className="focus-stack-item light-brown-theme">
            <div className="focus-item-header">
              <span className="badge-text-tag light-tag">최소</span>
              <span className="focus-title">가장 적은 {stats.meta.label}</span>
            </div>
            <div className="focus-item-body">
              <span className="focus-meta-desc">{stats.bottomLabel}</span>
              <strong className="focus-value-text">
                {formatLedgerWon(stats.bottomAmount)}
              </strong>
            </div>
          </div>
        </div>

        <div className="layout-right-zone">
          <div className="ledger-detail-metrics-grid">
            <div className="metric-mini-card">
              <span className="metric-label">{stats.meta.amountLabel}</span>
              <strong className="metric-value">
                {formatLedgerWon(stats.total)}
              </strong>
            </div>
            <div className="metric-mini-card">
              <span className="metric-label">{stats.meta.countLabel}</span>
              <strong className="metric-value">{stats.count}건</strong>
            </div>
            <div className="metric-mini-card">
              <span className="metric-label">{stats.meta.avgLabel}</span>
              <strong className="metric-value">
                {formatLedgerWon(stats.average)}
              </strong>
            </div>
            <div className="metric-mini-card">
              <span className="metric-label">{stats.meta.ratioLabel}</span>
              <strong className="metric-value highlight-branch">
                {stats.type === "매출"
                  ? `${breakdown[0]?.name || "입력 없음"}`
                  : `${stats.ratio}%`}
              </strong>
            </div>
          </div>

          <div className="ledger-category-breakdown unscrollable-list">
            {(breakdown.length
              ? breakdown
              : [{ name: "조회 내역 없음", value: 0, percent: 0 }]
            )
              .slice(0, 4)
              .map((item) => (
                <div
                  className="ledger-breakdown-row"
                  key={`${stats.type}-${item.name}`}
                >
                  <div className="ledger-breakdown-label">
                    <span>{item.name}</span>
                    <b>{formatLedgerWon(item.value)}</b>
                  </div>
                  <div className="ledger-breakdown-track">
                    <i
                      style={{
                        width: `${Math.max(item.percent, item.value > 0 ? 8 : 0)}%`,
                      }}
                    />
                  </div>
                  <small>{item.percent}%</small>
                </div>
              ))}
          </div>
        </div>
      </div>
    </section>
  );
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
                onClick={() =>
                  onRowClick && onRowClick({ ...item, type: title })
                }
                title="클릭 시 장부 상세 내역 페이지로 이동"
              >
                <span className="td-cell cell-date text-center">
                  {item.date?.substring(5) || "-"}
                </span>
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
    showMessage,
  } = ctx;

  // 파일 파싱 , 파싱 원본 결과
  const fileInputRef = useRef(null);
  const [parsedRawData, setParsedRawData] = useState([]);

  // 실제 장부 반영할 매출 내역 상태
  const [salesList, setSalesList] = useState([]);

  const [mainStartDate, setMainStartDate] = useState("2026-06-01");
  const [mainEndDate, setMainEndDate] = useState("2026-06-30");

  const [dynamicTotals, setDynamicTotals] = useState({
    sales: ledgerPeriodTotals?.sales || 14250000,
    expense: ledgerPeriodTotals?.expense || 6920000,
    loss: ledgerPeriodTotals?.loss || 340000,
    managementProfit: ledgerPeriodTotals?.managementProfit || 699000,
  });

  const initialDates = getDatesStartToEn("2026-06-01", "2026-06-30");
  const [dynamicSalesChart, setDynamicSalesChart] = useState(
    initialDates.map((dateStr, i) => ({
      label: dateStr,
      amount: 410000 + (i % 5) * 95000 + (i % 3 === 0 ? 110000 : 0),
    })),
  );

  const [dynamicExpenseBreakdown, setDynamicExpenseBreakdown] = useState([
    ["재료비", "2,680,000원", 38],
    ["인건비", "1,950,000원", 28],
    ["임대료", "1,500,000원", 22],
    ["광고·수수료", "790,000원", 12],
  ]);

  const [selectedCategory, setSelectedCategory] = useState("커피");
  const [selectedProduct, setSelectedProduct] = useState("아메리카노");
  const [searchedLossTarget, setSearchedLossTarget] = useState({
    category: "커피",
    product: "아메리카노",
  });

  const handleMainFilterSearch = () => {
    const targetDates = getDatesStartToEn(mainStartDate, mainEndDate);

    if (targetDates.length === 0) {
      showMessage(
        "종료일은 시작일보다 빠를 수 없습니다. 올바른 열람 날짜 범위를 정해주세요.",
      );
      return;
    }

    const computedChartData = targetDates.map((dateStr, idx) => {
      const pseudoAmount =
        380000 + (idx % 4) * 110000 + (idx % 5 === 0 ? 80000 : 0);
      return { label: dateStr, amount: pseudoAmount };
    });

    const calculatedSalesSum = computedChartData.reduce(
      (acc, curr) => acc + curr.amount,
      0,
    );
    const calculatedExpenseSum = Math.round(calculatedSalesSum * 0.48);
    const calculatedLossSum = Math.round(calculatedSalesSum * 0.024);

    setDynamicTotals({
      sales: calculatedSalesSum,
      expense: calculatedExpenseSum,
      loss: calculatedLossSum,
      managementProfit:
        calculatedSalesSum - calculatedExpenseSum - calculatedLossSum,
    });

    setDynamicSalesChart(computedChartData);

    setDynamicExpenseBreakdown([
      ["재료비", formatLedgerWon(calculatedExpenseSum * 0.4), 40],
      ["인건비", formatLedgerWon(calculatedExpenseSum * 0.26), 26],
      ["임대료", formatLedgerWon(calculatedExpenseSum * 0.2), 20],
      ["광고·수수료", formatLedgerWon(calculatedExpenseSum * 0.14), 14],
    ]);

    showMessage(
      `[${mainStartDate} ~ ${mainEndDate}] 총 ${targetDates.length}일간의 분석 범위로 모든 요약 통계가 변동되었습니다.`,
    );
  };

  const handleRowNavigateToDetail = (item) => {
    if (!item) return;
    const targetId = item.id || item.entryId;
    if (!targetId) return;

    setSelectedLedgerId(targetId);

    // [추가 설정] 상세 페이지로 가기 전에 컨텍스트의 전역 탭 상태 자체를 강제로 클릭한 타입으로 변경합니다.
    // ctx 내부에 setLedgerTab 이나 관련 상태 변경 함수가 있다면 호출해야 합니다.
    if (ctx.setLedgerTab) {
      // 현재 기획된 탭 상태를 강제 동기화 유도
      ctx.setLedgerTab(item.type);
    }

    go("ledger-factor-detail", { type: item.type, date: item.date });
    showMessage(
      `${item.type} 내역(날짜: ${item.date})의 상세 화면으로 이동합니다.`,
    );
  };

  const ledgerRowsByType = {
    매출: periodLedgerTransactions.filter((item) => item.type === "매출"),
    지출: periodLedgerTransactions.filter((item) => item.type === "지출"),
    손실: periodLedgerTransactions.filter((item) => item.type === "손실"),
  };
  const ledgerDetailedStats = {
    매출: buildLedgerTypeStats(
      "매출",
      ledgerRowsByType["매출"],
      ledgerPeriodTotals.sales,
    ),
    지출: buildLedgerTypeStats(
      "지출",
      ledgerRowsByType["지출"],
      ledgerPeriodTotals.sales,
    ),
    손실: buildLedgerTypeStats(
      "손실",
      ledgerRowsByType["손실"],
      ledgerPeriodTotals.sales,
    ),
  };
  const selectedLedgerTypeStats =
    ledgerDetailedStats[ledgerTab] || ledgerDetailedStats["매출"];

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
    setSearchedLossTarget({
      category: selectedCategory,
      product: selectedProduct,
    });
    showMessage(
      `[${selectedCategory} > ${selectedProduct}] 상품의 기간별 실시간 손실 추이 그래프를 갱신했습니다.`,
    );
  };

  // 파일 업로드
  const handleFileChange = (e) => {
    console.log("➔ handleFileChange 함수가 성공적으로 호출되었습니다!", e);

    // const file = e.target.files[0];
    let file = null;
    if (e && e.target && e.target.files) {
      file = e.target.files[0];
    } else if (e instanceof File || (e && e.name)) {
      file = e; // 이미 파일 객체로 넘어온 경우 처리
    }

    if (!file) {
      console.log("❌ 파일 객체를 찾지 못해 함수를 종료합니다.");
      return;
    }

    const filename = file.name.toLowerCase();
    console.log(`📂 감지된 파일명: ${file.name} (확장자 분석: ${filename})`);
    const reader = new FileReader();

    if (filename.endsWith(".xlsx") || filename.endsWith(".xls")) {
      reader.onload = (evt) => {
        const data = evt.target.result;
        const mappedData = parseXlsxToLedger(data, DB_PRODUCTS);

        console.log(
          "🎯 [XLSX 파싱 완료] 부모에서 파싱한 결과 데이터:",
          mappedData,
        );

        setParsedRawData(mappedData);
        go("sales-mapping-review");
      };
      reader.readAsBinaryString(file);
    } else if (filename.endsWith(".csv")) {
      reader.onload = (evt) => {
        const text = evt.target.result;
        const mappedData = parseCsvToLedger(text, DB_PRODUCTS);

        console.log(
          "🎯 [CSV 파싱 완료] 부모에서 파싱한 결과 데이터:",
          mappedData,
        );

        setParsedRawData(mappedData);
        go("sales-mapping-review");
      };
      reader.readAsText(file, "utf-8");
    } else {
      console.log("❌ 지원하지 않는 파일 형식 확장자입니다:", filename);
      showMessage(
        "지원하지 않는 파일 형식입니다. 엑셀 또는 CSV 파일을 올려주세요.",
      );
    }
  };

  // 매핑까지 한 파일 받아서 장부 반영
  const handleAppendFileSales = (confirmedData) => {
    const formattedSales = confirmedData.map((item) => ({
      id: `file-${Date.now()}-${item.id}`,
      channel: "배달앱(업로드)",
      name: item.mappedProduct,
      category: item.mappedCategory,
      method: "플랫폼 정산",
      price: item.amount / item.qty, // 단가 계산
      date: new Date().toISOString().slice(0, 16).replace("T", " "), // 현재 일시 타임스탬프
      qty: item.qty,
      option: item.isOption ? "옵션 항목" : "",
      status: "정상",
      memo: "명세서 파일 자동 등록",
    }));

    // 기존 리스트에 파일로 읽어온 매출 데이터 누적 합산
    setSalesList((prev) => [...prev, ...formattedSales]);
  };

  return (
    <>
      {page === "ledger-main" && (
        <Screen
          title="장부 메인"
          subtitle="기간별 매출, 지출, 손실을 분리해서 조회하고 관리 손익을 확인합니다."
        >
          <section className="card ledger-filter-bar unified-filter-row compact-filter-layout">
            <div className="filter-date-field-wrapper">
              <DateField
                value={mainStartDate}
                onChange={(v) => setMainStartDate(v)}
                placeholder="열람 시작일"
              />
            </div>
            <span className="filter-separator">~</span>
            <div className="filter-date-field-wrapper">
              <DateField
                value={mainEndDate}
                min={mainStartDate}
                onChange={(v) => setMainEndDate(v)}
                placeholder="열람 종료일"
              />
            </div>
            <button
              className="primary filter-btn fixed-wide-btn search-submit-action"
              style={{ marginLeft: "12px" }}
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
              label="기간 총지출"
              value={formatLedgerWon(dynamicTotals.expense)}
            />
            <MiniStat
              label="기간 총손실"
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
                  {" "}
                  매출 추이 ({mainStartDate} - {mainEndDate})
                </h3>
              </div>

              <div className="thirty-days-scroll-chart flexible-range-chart-container">
                {dynamicSalesChart.map((item, index) => {
                  const maxHeight = 100;
                  const calculatedHeight =
                    item.amount > 0 ? (item.amount / 850000) * maxHeight : 0;
                  return (
                    <div
                      className="bar-wrapper"
                      key={index}
                      title={`${item.label} 매출: ${item.amount.toLocaleString()}원`}
                    >
                      <div className="bar-value-bubble">
                        {item.amount > 0
                          ? `${Math.round(item.amount / 1000)}k`
                          : "0"}
                      </div>
                      <span
                        className="bar-pillar"
                        style={{
                          height: `${Math.min(calculatedHeight, maxHeight)}%`,
                        }}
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
                      Math.max(...dynamicSalesChart.map((o) => o.amount), 0),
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
              <br />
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
                  {Object.keys(DB_PRODUCTS).map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <select
                  className="filter-select mini-select"
                  value={selectedProduct}
                  onChange={(e) => setSelectedProduct(e.target.value)}
                >
                  {(DB_PRODUCTS[selectedCategory] || []).map((p) => (
                    <option key={p.name} value={p.name}>
                      {p.name}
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
                    {searchedLossTarget.category} &gt;{" "}
                    {searchedLossTarget.product}
                  </span>
                </div>

                <div className="svg-line-chart-space">
                  <svg viewBox="0 0 300 80" className="trend-line-svg">
                    <path
                      d="M 10 65 L 60 40 L 110 55 L 160 20 L 210 45 L 260 15 L 290 30"
                      fill="none"
                      stroke="#8b9467"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {[
                      { x: 10, y: 65, v: "5%" },
                      { x: 60, y: 40, v: "12%" },
                      { x: 110, y: 55, v: "8%" },
                      { x: 160, y: 20, v: "22%" },
                      { x: 210, y: 45, v: "11%" },
                      { x: 260, y: 15, v: "25%" },
                      { x: 290, y: 30, v: "18%" },
                    ].map((pt, i) => (
                      <g key={i}>
                        <circle cx={pt.x} cy={pt.y} r="4" fill="#556b2f" />
                        <text
                          x={pt.x}
                          y={pt.y - 7}
                          fontSize="9"
                          textAnchor="middle"
                          fill="#4a3e3d"
                          fontWeight="bold"
                        >
                          {pt.v}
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
                title="매출"
                rows={latestSalesTransactions}
                emptyText="최근 매출 내역이 없습니다."
                onHeaderClick={() => goLedger("ledger-sales", "매출")}
                onRowClick={(rowItem) => {
                  const fullItem = { ...rowItem, type: "매출" };
                  handleRowNavigateToDetail(fullItem);
                }}
              />
              <RefactoredPreviewTable
                title="지출"
                rows={latestExpenseTransactions}
                emptyText="최근 지출 내역이 없습니다."
                onHeaderClick={() => goLedger("ledger-expense", "지출")}
                onRowClick={(rowItem) => {
                  const fullItem = { ...rowItem, type: "지출" };
                  handleRowNavigateToDetail(fullItem);
                }}
              />
              <RefactoredPreviewTable
                title="손실"
                rows={latestLossTransactions}
                emptyText="최근 손실 내역이 없습니다."
                onHeaderClick={() => goLedger("ledger-loss", "손실")}
                onRowClick={(rowItem) => {
                  const fullItem = { ...rowItem, type: "손실" };
                  handleRowNavigateToDetail(fullItem);
                }}
              />
            </div>
          </section>
        </Screen>
      )}

      {[
        "ledger-entry",
        "ledger-sales",
        "ledger-expense",
        "ledger-loss",
      ].includes(page) && (
        <Screen
          title={`${ledgerTab} 입력 및 내역`}
          subtitle={`${ledgerTab} 내역만 따로 입력하고 확인합니다. 장부 메인에서는 매출·지출·손실 요약을 함께 볼 수 있습니다.`}
        >
          {ledgerTab === "매출" && (
            <section className="card sales-entry-rule-card manual">
              <div>
                <p>매출 등록 방식을 선택해 주세요.</p>
                <p style={{ marginBottom: "4px" }}>
                  배달앱 거래 명세서 및 POS 정산 명세서를 업로드 하실 수
                  있습니다.
                </p>
                <div className="warning-notice-highlight-box">
                  <span className="warning-notice-text">
                    배달앱/POS 정산 파일 업로드 하신 후 직접 입력을 통해
                    보충해주시는 것을 추천드립니다.
                  </span>
                </div>
              </div>
              <div
                className="button-row"
                style={{ gap: "10px", marginTop: "16px" }}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  style={{ display: "none" }}
                  accept=".xls,.xlsx,.csv,.pdf"
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) {
                      showMessage(
                        `"${file.name}" 파일이 선택되었습니다. 업로드를 진행합니다.`,
                      );
                      if (typeof ctx.setUploadedFile === "function") {
                        ctx.setUploadedFile(file);
                      }
                      if (typeof handleFileChange === "function") {
                        handleFileChange(e);
                      } else {
                        console.error(
                          "handleFileChange 함수가 정의되지 않았습니다.",
                        );
                      }
                    }
                  }}
                />
                <button
                  className="btn-unified btn-brown-primary"
                  onClick={handleUploadButtonClick}
                >
                  매출 파일 업로드
                </button>
                <button
                  className="btn-unified btn-brown-secondary"
                  onClick={() => {
                    if (typeof ctx.setUploadedFile === "function") {
                      ctx.setUploadedFile(null);
                    }
                    if (typeof go === "function") {
                      go("sales-input");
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
              {["월", "주", "일"].map((mode) => (
                <button
                  key={mode}
                  className={ledgerViewMode === mode ? "active" : ""}
                  onClick={() => setLedgerMode(mode)}
                >
                  {mode}별
                </button>
              ))}
            </div>
            <div className="ledger-date-range">
              <DateField
                value={ledgerPeriod.start}
                onChange={(value) =>
                  setLedgerPeriod((prev) => ({ ...prev, start: value }))
                }
                placeholder="시작일"
              />
              <span>~</span>
              <DateField
                value={ledgerPeriod.end}
                min={ledgerPeriod.start}
                onChange={(value) =>
                  setLedgerPeriod((prev) => ({ ...prev, end: value }))
                }
                placeholder="종료일"
              />
              <button
                className="ghost"
                onClick={() =>
                  showMessage(
                    `${ledgerPeriod.start}부터 ${ledgerPeriod.end}까지 조회했습니다.`,
                  )
                }
              >
                조회
              </button>
            </div>
            <div className="button-row ledger-input-actions">
              {ledgerTab === "지출" && (
                <button className="primary" onClick={() => go("expense-input")}>
                  지출 입력
                </button>
              )}
              {ledgerTab === "손실" && (
                <button className="primary" onClick={() => go("loss-input")}>
                  손실 입력
                </button>
              )}
            </div>
          </section>

          <section className="dashboard-kpis">
            <MiniStat
              label="조회 매출"
              value={`${ledgerPeriodTotals.sales.toLocaleString()}원`}
            />
            <MiniStat
              label="조회 지출"
              value={`${ledgerPeriodTotals.expense.toLocaleString()}원`}
            />
            <MiniStat
              label="조회 손실"
              value={`${ledgerPeriodTotals.loss.toLocaleString()}원`}
            />
            <MiniStat
              label="순수익"
              value={`${ledgerPeriodTotals.managementProfit.toLocaleString()}원`}
            />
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
              <div className="data-row ledger-transaction-row data-head">
                <span className="cell-center">날짜</span>
                <span className="cell-center">구분</span>
                <span className="cell-center">항목</span>
                <span className="cell-center">금액</span>
                <span className="cell-left">상세 메모</span>
                <span className="cell-center">관리</span>
              </div>
              {filteredLedgerTransactions.length === 0 ? (
                <div className="empty-management-state">
                  선택한 기간에 조회되는 장부 내역이 없습니다.
                </div>
              ) : (
                filteredLedgerTransactions.map((item) => (
                  <div
                    className="data-row ledger-transaction-row"
                    key={item.id}
                  >
                    <span className="cell-center text-muted">{item.date}</span>
                    <span className="cell-center">
                      <b
                        className={`ledger-type ${item.type === "매출" ? "sales" : item.type === "손실" ? "loss" : "expense"}`}
                      >
                        {item.type}
                      </b>
                    </span>
                    <span className="cell-center text-dark font-medium">
                      {item.category}
                    </span>
                    <span
                      className={`cell-center font-bold ${item.type === "매출" ? "positive-text" : "negative-text"}`}
                    >
                      {item.type === "매출" ? "+" : "-"}
                      {item.amount.toLocaleString()}원
                    </span>
                    <span className="cell-left text-memo" title={item.memo}>
                      {item.memo || "-"}
                    </span>
                    <span className="cell-center ledger-row-actions">
                      <button
                        className="ghost small"
                        onClick={() => {
                          setSelectedLedgerId(item.entryId || item.id);
                          go("ledger-factor-detail", {
                            type: item.type,
                            date: item.date,
                          });
                        }}
                      >
                        상세
                      </button>
                    </span>
                  </div>
                ))
              )}
            </div>
          </section>
        </Screen>
      )}

      {page === "sales-mapping-review" && (
        <Screen
          title="AI 정산 데이터 검토"
          subtitle="업로드된 파일 명세서를 AI가 분석하여 장부 규격에 맞게 분류한 단계입니다."
        >
          <SalesMappingReviewScreen
            ctx={ctx}
            uploadedFile={ctx.uploadedFile}
            initialMappedData={parsedRawData}
            onSaveToLedger={handleAppendFileSales}
          />
        </Screen>
      )}

      <style>{`
        /* 기존 스타일 서식 유지 */
        .ledger-filter-bar,
        .ledger-entry-toolbar,
        .ledger-date-range,
        .filter-date-field-wrapper {
          overflow: visible !important;
          position: relative !important;
          z-index: 110 !important;
        }
        .unscrollable-list {
          overflow-y: visible !important;
          max-height: none !important;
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
        .compact-filter-layout {
          width: fit-content;
          min-width: 460px;
          background-color: #ffffff;
          border: 1px solid #eaddcf;
        }
        .filter-date-field-wrapper {
          width: 140px;
        }
        .fixed-wide-btn {
          min-width: 85px !important;
          height: 38px;
          font-size: 13px;
          font-weight: 600;
          white-space: nowrap !important;
          padding: 0 16px !important;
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
        .flexible-range-chart-container {
          display: flex;
          justify-content: center; 
          align-items: flex-end;
          height: 190px;
          background-color: #fcfbfa;
          border: 1px solid #f0edea;
          border-radius: 6px;
          padding: 28px 14px 12px 14px;
          margin-top: 14px;
          box-sizing: border-box;
          overflow-x: auto !important; 
          gap: 12px; 
        }
        .flexible-range-chart-container .bar-wrapper {
          display: flex;
          flex-direction: column;
          align-items: center;
          min-width: 38px; 
          max-width: 50px;
          flex: 1;
          height: 100%;
          justify-content: flex-end;
          position: relative;
          cursor: pointer;
        }
        .flexible-range-chart-container .bar-pillar {
          width: 65%;
          background-color: #6b5343;
          border-radius: 3px 3px 0 0;
          transition: background-color 0.2s, height 0.3s ease-out;
        }
        .flexible-range-chart-container .bar-wrapper:hover .bar-pillar {
          background-color: #556b2f;
        }
        .flexible-range-chart-container .bar-value-bubble {
          position: absolute;
          top: -22px;
          font-size: 10.5px;
          font-weight: 700;
          color: #3e2723;
          white-space: nowrap;
          background-color: #f5f2ee;
          padding: 1px 4px;
          border-radius: 4px;
        }
        .flexible-range-chart-container .bar-label {
          font-size: 11px;
          font-weight: 600;
          color: #374151;
          margin-top: 8px;
          white-space: nowrap;
        }
        .ledger-stat-focus-stack {
          display: flex;
          flex-direction: column;
          gap: 10px;
          margin: 14px 0 20px 0;
          width: 100%;
        }
        .focus-stack-item {
          display: flex;
          flex-direction: column;
          padding: 12px 16px;
          border-radius: 8px;
          border: 1px solid #eaddcf;
          box-shadow: 0 1px 3px rgba(0,0,0,0.01);
        }
        .ledger-detail-stat-card {
          padding: 24px !important;
          display: flex;
          flex-direction: column;
          box-sizing: border-box;
          width: 100%;
        }
        .ledger-stat-split-layout {
          display: flex;
          flex-direction: row;
          gap: 24px;
          margin-top: 18px;
          width: 100%;
          align-items: flex-start; 
        }
        .layout-left-zone {
          display: flex;
          flex-direction: column;
          gap: 12px;
          flex: 1;             
          min-width: 400px;    
        }
        .layout-right-zone {
          display: flex;
          flex-direction: column;
          gap: 16px;
          flex: 2.2;           
          width: 100%;
        }
        .ledger-detail-metrics-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr) !important;
          gap: 10px;
          width: 800px;
          box-sizing: border-box;
          margin: 0 !important;
        }
        .metric-mini-card {
          background-color: #fdfcfb;
          border: 1px solid #ebd9c8;
          border-radius: 8px;
          padding: 14px 10px;
          display: flex;
          flex-direction: column;
          gap: 6px;
          align-items: flex-start;
          box-sizing: border-box;
        }
        .metric-mini-card .metric-label {
          font-size: 12px;
          font-weight: 600;
          color: #8c766c;
        }
        .metric-mini-card .metric-value {
          font-size: 15px;
          font-weight: 700;
          color: #4a3e3d;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          width: 100%;
        }
        .metric-mini-card .metric-value.highlight-branch {
          color: #6b5343;
          font-size: 14px;
        }
        .focus-stack-item {
          display: flex;
          flex-direction: column;
          padding: 16px 20px;
          border-radius: 8px;
          border: 1px solid #eaddcf;
          box-sizing: border-box;
          background-color: #faf9f7;
        }
        .focus-stack-item.deep-brown-theme {
          background-color: #f8f6f4;
          border-left: 4px solid #5c4b40;
        }
        .focus-stack-item.light-brown-theme {
          background-color: #faf9f7;
          border-left: 4px solid #bdaaa0;
        }
        .ledger-category-breakdown {
          margin: 0 !important;
          padding: 18px;
          background: #faf9f7;
          border: 1px solid #ebd9c8;
          border-radius: 8px;
          box-sizing: border-box;
          width: 800px;
        }
        @media (max-width: 1100px) {
          .ledger-stat-split-layout {
            flex-direction: column !important;
            gap: 16px;
          }
          .ledger-detail-metrics-grid {
            grid-template-columns: repeat(2, 1fr) !important;
          }
        }
        .deep-brown-theme .focus-value-text {
          color: #4a3e3d;
        }
        .focus-item-header {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 6px;
        }
        .badge-text-tag {
          font-size: 10.5px;
          font-weight: 700;
          padding: 2px 6px;
          border-radius: 4px;
          line-height: 1;
        }
        .badge-text-tag.deep-tag {
          background-color: #5c4b40;
          color: #ffffff;
        }
        .badge-text-tag.light-tag {
          background-color: #eaddcf;
          color: #6b5343;
        }
        .focus-title {
          font-size: 13px;
          font-weight: 700;
          color: #5c4b40;
        }
        .focus-item-body {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
        }
        .focus-meta-desc {
          font-size: 13px;
          font-weight: 500;
          color: #6b7280;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .focus-value-text {
          font-size: 15px;
          font-weight: 700;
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
        .filter-select.mini-select {
          min-width: 100px;
          height: 32px;
          font-size: 12px;
          border: 1px solid #d9d2cc;
          border-radius: 6px;
          color: #4a3e3d;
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
          justify-content: center;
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
        .ledger-recent-preview-section { padding: 22px; border-radius: 8px; background: #ffffff; position: relative; }
        .ledger-separated-preview-table-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 24px; margin-top: 16px; }
        .preview-table-column { display: flex; flex-direction: column; gap: 10px; width: 100%; overflow: hidden; }
        .table-column-header { display: flex; justify-content: space-between; align-items: center; padding-bottom: 4px; border-bottom: 2px solid #556b2f; }
        .table-column-header h4 { margin: 0; font-size: 14px; font-weight: 700; color: #4a3e3d; }
        .table-column-header .more-btn { font-size: 11px; font-weight: 600; color: #6b5343; background: none; border: none; cursor: pointer; }
        .custom-preview-table { display: flex; flex-direction: column; width: 100%; font-size: 13px; }
        .custom-preview-table .table-thead { display: grid; grid-template-columns: 55px 85px 1fr; background-color: #f7f6f3; border-bottom: 1px solid #dcd7d0; padding: 6px 4px; font-weight: 600; color: #556b2f; }
        .custom-preview-table .table-tr { display: grid; grid-template-columns: 55px 85px 1fr; padding: 8px 4px; border-bottom: 1px solid #eee; align-items: center; color: #4b5563; }
        .clickable-row {
          cursor: pointer !important;
          transition: background-color 0.15s ease-in-out;
        }
        .clickable-row:hover {
          background-color: #f4f2ee !important;
          color: #111111 !important;
        }
        .custom-preview-table .th-cell, .custom-preview-table .td-cell { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding: 0 4px; }
        
        /* 🛠️ 정렬 버그 전면 수정 */
        .text-center { text-align: center; } 
        .text-right { text-align: right; } 
        .text-left { text-align: left; } 
        
        .font-bold { font-weight: 600; }
        .cell-date { color: #8c837a; font-size: 12px; } .cell-amount { color: #5c4d44; } .cell-memo { color: #6b7280; font-size: 12px; }
        .table-empty-row { text-align: center; padding: 32px 0; color: #9ca3af; font-size: 12px; border-bottom: 1px solid #eee; }
        .btn-unified { display: inline-flex; align-items: center; justify-content: center; height: 40px; padding: 0 20px; font-size: 14px; font-weight: 500; border-radius: 6px; cursor: pointer; border: none; }
        .btn-brown-primary { background-color: #6b5343; color: #ffffff; }
        .btn-brown-secondary { background-color: #f7f5f3; color: #5c4b40; border: 1px solid #d9d2cc; }
        .ledger-entry-card { padding: 24px; background: #ffffff; border-radius: 12px; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.03); margin-top: 20px; }
        .ledger-list-heading { margin-bottom: 20px; }
        .responsive-data-table { display: flex; flex-direction: column; border: 1px solid #eaddcf; border-radius: 8px; overflow: hidden; background-color: #ffffff; }
        .ledger-transaction-row { display: grid; grid-template-columns: 110px 80px 110px 140px 1fr 90px; align-items: center; padding: 12px 16px; border-bottom: 1px solid #f3effa; font-size: 13.5px; transition: background-color 0.2s ease; }
        .responsive-data-table .ledger-transaction-row:not(.data-head):hover { background-color: #fdfcf9; }
        .ledger-transaction-row.data-head { background-color: #f8f6f2; border-bottom: 2px solid #dcd6cd; font-weight: 700; color: #4a3e3d; height: 42px; padding: 0 16px; }
        .cell-center { display: flex; justify-content: center; align-items: center; text-align: center; width: 100%; }
        .cell-left { display: flex; justify-content: center; align-items: center; text-align: center; width: 100%; padding-left: 8px; padding-right: 8px; }
        .text-muted { color: #8b837a; font-size: 12.5px; } .text-dark { color: #1f2937; } .font-medium { font-weight: 500; } .font-bold { font-weight: 700; }
        .text-memo { color: #555555; font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; display: block !important; }
        .positive-text { color: #2e7d32; background-color: #e3f7df !important;}
        .negative-text { color: #c62828; background-color: #f5dcdc !important;}
        .ledger-row-actions button.ghost.small { margin-left: 12px; padding: 4px 10px; font-size: 12px; border: 1px solid #d1c7bd; background: #ffffff; color: #5c4d44; border-radius: 4px; cursor: pointer; font-weight: 500; transition: all 0.15s ease; }
        .ledger-row-actions button.ghost.small:hover { background-color: #6b5343; color: #ffffff; border-color: #6b5343; }
        .empty-management-state { text-align: center; padding: 48px 0; color: #9ca3af; font-size: 14px; }
        .loading-analysis-box { text-align: center; padding: 60px 20px; }
        .spinner-animation { font-size: 40px; animation: spin 2s linear infinite; margin-bottom: 16px; }
        @keyframes spin { 100% { transform:rotate(360deg); } }
        .mapping-review-container { padding: 24px; }
        .review-header { margin-bottom: 20px; border-bottom: 1px solid #eaddcf; padding-bottom: 14px; }
        .review-summary-kpis { display: flex; gap: 16px; margin-bottom: 20px; }
        .kpi-chip { background: #faf9f7; border: 1px solid #eaddcf; padding: 12px 20px; border-radius: 8px; display: flex; flex-direction: column; gap: 4px; }
        .kpi-chip.success-rate { background-color: #f4f6f0; border-color: #d2dbcb; color: #3b4e24; }
        .mapping-grid-layout { display: grid; grid-template-columns: 2fr 1.2fr 1.2fr 80px 120px 120px !important; align-items: center; }
        .item-status-warning { background-color: #fffbeb; }
        .status-tag { font-size: 11px; padding: 3px 8px; border-radius: 4px; font-weight: 600; }
        .status-tag.success { background: #e3f7df; color: #2e7d32; }
        .status-tag.warning { background: #fef3c7; color: #d97706; }
        .review-action-row { display: flex; justify-content: flex-end; gap: 12px; margin-top: 24px; border-top: 1px solid #eaddcf; padding-top: 20px; }
     `}</style>
    </>
  );
}
