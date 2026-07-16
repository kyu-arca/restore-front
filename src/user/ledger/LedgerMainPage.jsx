import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import DateField from "../../atoms/DateField";
import apiClient from "../../common/apiClient";
import SalesLedgerSection from "./SalesLedgerSection";
import ExpenseLedgerSection from "./ExpenseLedgerSection";
import LossLedgerSection from "./LossLedgerSection";
import SalesMappingReviewScreen from "./LedgerFileInput";
import "./LedgerSectionCommon.css";

const LEDGER_ENDPOINTS = {
  sales: "/sales",
  salesStatistics: "/sales/statistics",
  expensePeriod: "/expense/period",
  lossPeriod: "/loss/period",
};

const today = new Date();
const firstDayOfCurrentMonth = new Date(
  today.getFullYear(),
  today.getMonth(),
  1,
);

const toDateInputValue = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const formatLedgerWon = (value) =>
  `${Math.round(Number(value || 0)).toLocaleString()}원`;

const safeNumber = (value) => Number(value || 0);

const getResponseData = (response) => response?.data ?? response ?? [];

const pickDate = (item) =>
  item?.date ||
  item?.orderPeriod ||
  item?.createdDate ||
  item?.createdAt ||
  item?.lossDate ||
  item?.expenseDate ||
  "";

const toDateKey = (value) => {
  if (!value) return "";
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value;
  }
  const parsed = new Date(value);
  if (!Number.isNaN(parsed.getTime())) {
    return toDateInputValue(parsed);
  }
  return typeof value === "string" ? value.substring(0, 10) : "";
};

function getDatesStartToEnd(startDate, endDate) {
  const regex = /^\d{4}-\d{2}-\d{2}$/;
  if (!regex.test(startDate) || !regex.test(endDate)) return [];

  const result = [];
  const curDate = new Date(`${startDate}T00:00:00`);
  const lastDate = new Date(`${endDate}T00:00:00`);

  if (curDate > lastDate) return [];

  while (curDate <= lastDate) {
    const year = curDate.getFullYear();
    const month = String(curDate.getMonth() + 1).padStart(2, "0");
    const day = String(curDate.getDate()).padStart(2, "0");
    result.push({ key: `${year}-${month}-${day}`, label: `${month}.${day}` });
    curDate.setDate(curDate.getDate() + 1);
  }

  return result;
}

const getSalesAmount = (item) =>
  safeNumber(
    item?.paidAmount ??
      item?.totalSalesAmount ??
      item?.amount ??
      item?.productAmount,
  );

const getExpenseAmount = (item) =>
  safeNumber(
    item?.amount ?? item?.expenseAmount ?? item?.price ?? item?.totalAmount,
  );

const getLossAmount = (item) =>
  safeNumber(
    item?.amount ?? item?.lossAmount ?? item?.price ?? item?.totalAmount,
  );

const getCategoryName = (item) =>
  item?.categoryName ||
  item?.category ||
  item?.itemCategoryName ||
  item?.mappedCategory ||
  "미분류";

const getProductName = (item) =>
  item?.productName ||
  item?.ingredientName ||
  item?.name ||
  item?.mappedProduct ||
  item?.lossItemName ||
  "상품 미지정";

const getLossItemType = (item) =>
  item?.ingredientId != null || item?.ingredientName ? "재료" : "상품";

const getLossItemKey = (item) => {
  const type = getLossItemType(item);
  const id = type === "재료" ? item?.ingredientId : item?.productId;
  return `${type}:${id ?? getProductName(item)}`;
};

const getMemo = (item) =>
  item?.memo ||
  item?.deletedReason ||
  item?.reason ||
  item?.canceledReason ||
  item?.description ||
  "-";

const normalizePreviewRows = (rows, type) =>
  [...(rows || [])]
    .sort((a, b) => String(pickDate(b)).localeCompare(String(pickDate(a))))
    .map((item, index) => ({
      id: item?.id || item?.entryId || `${type}-${index}`,
      entryId: item?.entryId || item?.id,
      date: toDateKey(pickDate(item)),
      amount:
        type === "매출"
          ? getSalesAmount(item)
          : type === "지출"
            ? getExpenseAmount(item)
            : getLossAmount(item),
      memo: getMemo(item),
      raw: item,
    }));

function sumBy(rows, amountGetter) {
  return (rows || []).reduce((sum, item) => sum + amountGetter(item), 0);
}

function buildSalesChart(startDate, endDate, salesRows, salesStats) {
  const labels = getDatesStartToEnd(startDate, endDate);
  const dailySales = salesStats?.dailySales || salesStats?.daily || [];
  const hasFullDateKeys = dailySales.some((item) =>
    /^\d{4}-\d{2}-\d{2}$/.test(String(item?.name || item?.label || "")),
  );
  const canUseLegacyDayLabels =
    dailySales.length > 0 &&
    startDate.substring(0, 7) === endDate.substring(0, 7);

  if (hasFullDateKeys || canUseLegacyDayLabels) {
    const byLabel = new Map(
      dailySales.map((item) => [
        String(item?.name || item?.label || ""),
        safeNumber(item?.amount),
      ]),
    );

    return labels.map(({ key, label }) => {
      const legacyDayLabel = `${Number(key.substring(8, 10))}일`;
      return {
        label,
        amount: hasFullDateKeys
          ? (byLabel.get(key) ?? 0)
          : (byLabel.get(legacyDayLabel) ?? byLabel.get(label) ?? 0),
      };
    });
  }

  const amountByDate = new Map();
  (salesRows || []).forEach((item) => {
    const dateKey = toDateKey(pickDate(item));
    if (!dateKey) return;
    amountByDate.set(
      dateKey,
      (amountByDate.get(dateKey) || 0) + getSalesAmount(item),
    );
  });

  return labels.map(({ key, label }) => ({
    label,
    amount: amountByDate.get(key) || 0,
  }));
}

function buildExpenseBreakdown(expenseRows) {
  const total = sumBy(expenseRows, getExpenseAmount);
  const grouped = new Map();

  (expenseRows || []).forEach((item) => {
    const name = getCategoryName(item);
    grouped.set(name, (grouped.get(name) || 0) + getExpenseAmount(item));
  });

  return [...grouped.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, amount]) => [
      name,
      formatLedgerWon(amount),
      total > 0 ? Math.max(4, Math.round((amount / total) * 100)) : 0,
    ]);
}

function buildLossSelectOptions(lossRows) {
  const grouped = new Map();

  (lossRows || []).forEach((item) => {
    const category = getLossItemType(item);
    const key = getLossItemKey(item);
    if (!grouped.has(category)) grouped.set(category, new Map());
    grouped.get(category).set(key, getProductName(item));
  });

  return [...grouped.entries()].map(([category, products]) => ({
    category,
    products: [...products].map(([key, name]) => ({ key, name })),
  }));
}

function buildLossTrendPoints(startDate, endDate, lossRows, targetItemKey) {
  const dates = getDatesStartToEnd(startDate, endDate);
  const totalByDate = new Map();

  (lossRows || []).forEach((item) => {
    if (targetItemKey && getLossItemKey(item) !== targetItemKey) return;
    const date = toDateKey(pickDate(item));
    if (!date) return;
    totalByDate.set(date, (totalByDate.get(date) || 0) + getLossAmount(item));
  });

  const maxAmount = Math.max(
    ...dates.map(({ key }) => totalByDate.get(key) || 0),
    1,
  );

  return dates.map(({ key, label }, index) => {
    const amount = totalByDate.get(key) || 0;
    const x =
      dates.length === 1 ? 150 : 15 + (index / (dates.length - 1)) * 270;
    const y = 70 - (amount / maxAmount) * 55;
    return { date: key, label, amount, x, y };
  });
}

function RefactoredPreviewTable({
  title,
  rows = [],
  emptyText,
  onHeaderClick,
  onRowClick,
}) {
  const displayRows = rows.slice(0, 5);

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

function LedgerMainHome({ ctx, businessId }) {
  const {
    MiniStat,
    Screen,
    go,
    goFactor,
    goLedger,
    setSelectedLedgerId,
    showMessage,
  } = ctx;

  const [mainStartDate, setMainStartDate] = useState(
    toDateInputValue(firstDayOfCurrentMonth),
  );
  const [mainEndDate, setMainEndDate] = useState(toDateInputValue(today));
  const [searchParams, setSearchParams] = useState({
    startDate: toDateInputValue(firstDayOfCurrentMonth),
    endDate: toDateInputValue(today),
  });
  const [salesRows, setSalesRows] = useState([]);
  const [expenseRows, setExpenseRows] = useState([]);
  const [lossRows, setLossRows] = useState([]);
  const [salesStats, setSalesStats] = useState(null);
  const [loadFailures, setLoadFailures] = useState({
    sales: false,
    expense: false,
    loss: false,
  });
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedProduct, setSelectedProduct] = useState("");
  const [searchedLossTarget, setSearchedLossTarget] = useState({
    category: "",
    product: "",
  });
  const showMessageRef = useRef(showMessage);

  useEffect(() => {
    showMessageRef.current = showMessage;
  }, [showMessage]);

  const fetchLedgerMainData = useCallback(async () => {
    if (!businessId) return;

    setLoading(true);
    try {
      const params = {
        businessId,
        startDate: searchParams.startDate,
        endDate: searchParams.endDate,
      };

      const [salesResult, salesStatsResult, expenseResult, lossResult] =
        await Promise.allSettled([
          apiClient.get(LEDGER_ENDPOINTS.sales, { params }),
          apiClient.get(LEDGER_ENDPOINTS.salesStatistics, { params }),
          apiClient.get(LEDGER_ENDPOINTS.expensePeriod, { params }),
          apiClient.get(LEDGER_ENDPOINTS.lossPeriod, { params }),
        ]);

      setSalesRows(
        salesResult.status === "fulfilled"
          ? getResponseData(salesResult.value)
          : [],
      );
      setSalesStats(
        salesStatsResult.status === "fulfilled"
          ? getResponseData(salesStatsResult.value)
          : null,
      );
      setExpenseRows(
        expenseResult.status === "fulfilled"
          ? getResponseData(expenseResult.value)
          : [],
      );
      setLossRows(
        lossResult.status === "fulfilled"
          ? getResponseData(lossResult.value)
          : [],
      );
      setLoadFailures({
        sales:
          salesResult.status === "rejected" &&
          salesStatsResult.status === "rejected",
        expense: expenseResult.status === "rejected",
        loss: lossResult.status === "rejected",
      });

      const failedResults = [
        salesResult,
        salesStatsResult,
        expenseResult,
        lossResult,
      ].filter((result) => result.status === "rejected");

      if (failedResults.length > 0) {
        failedResults.forEach((result) => console.error(result.reason));
        showMessageRef.current?.(
          "일부 장부 데이터를 불러오지 못했습니다. 조회 가능한 통계만 표시합니다.",
        );
      }
    } catch (error) {
      console.error(error);
      showMessageRef.current?.(
        "장부 메인 데이터를 불러오지 못했습니다. 백엔드 주소와 컨트롤러 매핑을 확인해주세요.",
      );
      setSalesRows([]);
      setSalesStats(null);
      setExpenseRows([]);
      setLossRows([]);
      setLoadFailures({ sales: true, expense: true, loss: true });
    } finally {
      setLoading(false);
    }
  }, [businessId, searchParams.endDate, searchParams.startDate]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchLedgerMainData();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [fetchLedgerMainData]);

  const lossSelectOptions = useMemo(
    () => buildLossSelectOptions(lossRows),
    [lossRows],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (lossSelectOptions.length === 0) {
        setSelectedCategory("");
        setSelectedProduct("");
        setSearchedLossTarget({ category: "", product: "" });
        return;
      }

      const firstCategory = lossSelectOptions[0]?.category || "";
      const firstProduct = lossSelectOptions[0]?.products?.[0]?.key || "";

      setSelectedCategory((prev) => prev || firstCategory);
      setSelectedProduct((prev) => prev || firstProduct);
      setSearchedLossTarget((prev) => ({
        category: prev.category || firstCategory,
        product: prev.product || firstProduct,
      }));
    }, 0);

    return () => window.clearTimeout(timer);
  }, [lossSelectOptions]);

  const activeSalesRows = useMemo(
    () => salesRows.filter((item) => !item?.canceledAt),
    [salesRows],
  );

  const dynamicSalesChart = useMemo(
    () =>
      buildSalesChart(
        searchParams.startDate,
        searchParams.endDate,
        activeSalesRows,
        salesStats,
      ),
    [searchParams.startDate, searchParams.endDate, activeSalesRows, salesStats],
  );

  const latestSalesTransactions = useMemo(
    () => normalizePreviewRows(activeSalesRows, "매출"),
    [activeSalesRows],
  );
  const latestExpenseTransactions = useMemo(
    () => normalizePreviewRows(expenseRows, "지출"),
    [expenseRows],
  );
  const dynamicTotals = useMemo(() => {
    const sales = safeNumber(
      salesStats?.totalSales ?? sumBy(activeSalesRows, getSalesAmount),
    );
    const expense = sumBy(expenseRows, getExpenseAmount);
    const loss = sumBy(lossRows, getLossAmount);

    return {
      sales,
      expense,
      loss,
      managementProfit: sales - expense - loss,
    };
  }, [salesStats, activeSalesRows, expenseRows, lossRows]);

  const dynamicExpenseBreakdown = useMemo(
    () => buildExpenseBreakdown(expenseRows),
    [expenseRows],
  );

  const lossTrendPoints = useMemo(
    () =>
      buildLossTrendPoints(
        searchParams.startDate,
        searchParams.endDate,
        lossRows,
        searchedLossTarget.product,
      ),
    [
      lossRows,
      searchParams.endDate,
      searchParams.startDate,
      searchedLossTarget.product,
    ],
  );

  const searchedLossItemName = useMemo(
    () =>
      lossSelectOptions
        .flatMap((option) => option.products)
        .find((item) => item.key === searchedLossTarget.product)?.name ||
      "손실 항목",
    [lossSelectOptions, searchedLossTarget.product],
  );

  const lossTrendPath = lossTrendPoints
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
    .join(" ");

  const handleMainFilterSearch = () => {
    const start = new Date(`${mainStartDate}T00:00:00`);
    const end = new Date(`${mainEndDate}T00:00:00`);
    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime()) ||
      end < start
    ) {
      showMessage?.("종료일은 시작일보다 빠를 수 없습니다.");
      return;
    }
    const rangeDays =
      Math.floor((end.getTime() - start.getTime()) / 86_400_000) + 1;
    if (rangeDays > 90) {
      showMessage?.("장부 통계 조회 기간은 최대 90일까지 선택할 수 있습니다.");
      return;
    }

    setSearchParams({ startDate: mainStartDate, endDate: mainEndDate });
    showMessage?.(`[${mainStartDate} ~ ${mainEndDate}] 기간으로 조회했습니다.`);
  };

  const handleCategoryChange = (e) => {
    const nextCategory = e.target.value;
    const products =
      lossSelectOptions.find((item) => item.category === nextCategory)
        ?.products || [];
    setSelectedCategory(nextCategory);
    setSelectedProduct(products[0]?.key || "");
  };

  const handleSearchLossTrend = () => {
    setSearchedLossTarget({
      category: selectedCategory,
      product: selectedProduct,
    });
    showMessage?.(
      `[${selectedCategory || "전체"} > ${
        lossSelectOptions
          .flatMap((option) => option.products)
          .find((item) => item.key === selectedProduct)?.name || "전체"
      }] 항목의 날짜별 손실 추이를 갱신했습니다.`,
    );
  };

  const handleRowNavigateToDetail = (item) => {
    const targetId = item?.id || item?.entryId;
    if (!targetId) return;

    const detailParams = {
      type: item.type,
      ledgerTab: item.type,
      businessId,
      date: item.date,
      startDate: item.date,
      endDate: item.date,
    };

    setSelectedLedgerId?.(targetId);
    ctx.setLedgerTab?.(item.type);
    ctx.setPageParams?.(detailParams);

    if (typeof goFactor === "function") {
      goFactor("ledger-factor-detail", item.type, detailParams);
      return;
    }

    go("ledger-factor-detail");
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
  const highestDailySales = Math.max(
    ...dynamicSalesChart.map((item) => item.amount),
    0,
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
          disabled={loading}
        >
          {loading ? "조회 중" : "검색"}
        </button>
      </section>

      <section className="dashboard-kpis">
        <MiniStat
          label="기간 총 매출"
          value={
            loadFailures.sales
              ? "조회 불가"
              : formatLedgerWon(dynamicTotals.sales)
          }
        />
        <MiniStat
          label="기간 총 지출"
          value={
            loadFailures.expense
              ? "조회 불가"
              : formatLedgerWon(dynamicTotals.expense)
          }
        />
        <MiniStat
          label="기간 총 손실"
          value={
            loadFailures.loss
              ? "조회 불가"
              : formatLedgerWon(dynamicTotals.loss)
          }
        />
        <MiniStat
          label="기간 총 손익"
          value={
            loadFailures.sales || loadFailures.expense || loadFailures.loss
              ? "조회 불가"
              : formatLedgerWon(dynamicTotals.managementProfit)
          }
        />
      </section>

      <div className="grid dynamic-layered-summary-container">
        <section className="card full-width-chart-card">
          <div className="section-heading-row simple">
            <h3>
              매출 추이 ({searchParams.startDate} - {searchParams.endDate})
            </h3>
          </div>

          <div className="thirty-days-scroll-chart flexible-range-chart-container">
            {dynamicSalesChart.map((item, index) => {
              const height =
                maxChartAmount > 0 ? (item.amount / maxChartAmount) * 100 : 0;
              return (
                <div
                  className="bar-wrapper"
                  key={`${item.label}-${index}`}
                  title={`${item.label} 매출: ${item.amount.toLocaleString()}원`}
                >
                  <div className="bar-value-bubble">
                    {item.amount > 0
                      ? `${Math.round(item.amount / 1000)}k`
                      : "0"}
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
              <strong>{dynamicSalesChart.length}일</strong>이며, 일별 최고 거래
              매출은 <strong>{formatLedgerWon(highestDailySales)}</strong>
              입니다.
            </p>
          </div>
        </section>

        <section className="card summary-chart-card split-bottom-card">
          <div className="section-heading-row simple">
            <h3>지출 추이</h3>
          </div>
          <div className="expense-breakdown">
            {dynamicExpenseBreakdown.length === 0 ? (
              <p className="table-empty-row">조회된 지출 내역이 없습니다.</p>
            ) : (
              dynamicExpenseBreakdown.map(([name, value, width]) => (
                <div key={name}>
                  <span>{name}</span>
                  <div>
                    <i style={{ width: `${width}%` }} />
                  </div>
                  <b>{value}</b>
                </div>
              ))
            )}
          </div>
          <div className="beautiful-summary-badge negative-badge">
            <span className="badge-icon">⚠️</span>
            <p className="ledger-summary-line">
              조회된 지출 내역을 카테고리별로 합산한 누적 현황입니다.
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
              disabled={lossSelectOptions.length === 0}
            >
              {lossSelectOptions.length === 0 ? (
                <option value="">손실 카테고리 없음</option>
              ) : (
                lossSelectOptions.map((item) => (
                  <option key={item.category} value={item.category}>
                    {item.category}
                  </option>
                ))
              )}
            </select>
            <select
              className="filter-select mini-select"
              value={selectedProduct}
              onChange={(e) => setSelectedProduct(e.target.value)}
              disabled={!selectedCategory}
            >
              {selectedCategory ? (
                (
                  lossSelectOptions.find(
                    (item) => item.category === selectedCategory,
                  )?.products || []
                ).map((product) => (
                  <option key={product.key} value={product.key}>
                    {product.name}
                  </option>
                ))
              ) : (
                <option value="">상품 없음</option>
              )}
            </select>
            <button
              type="button"
              className="primary search-trend-btn"
              onClick={handleSearchLossTrend}
              disabled={!selectedCategory}
            >
              손실 추이 조회
            </button>
          </div>

          <div className="loss-line-graph-container">
            <div className="svg-line-chart-space">
              <svg viewBox="0 0 300 80" className="trend-line-svg">
                <path
                  d={lossTrendPath}
                  fill="none"
                  stroke="#8b9467"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {lossTrendPoints.map((point) => (
                  <g className="loss-trend-point" key={point.date}>
                    <title>{`${point.date}: ${formatLedgerWon(point.amount)}`}</title>
                    <circle cx={point.x} cy={point.y} r="4" fill="#556b2f" />
                    <g className="loss-trend-tooltip" aria-hidden="true">
                      <rect
                        x={Math.min(234, Math.max(2, point.x - 32))}
                        y={Math.max(1, point.y - 24)}
                        width="64"
                        height="16"
                        rx="4"
                      />
                      <text
                        x={Math.min(266, Math.max(34, point.x))}
                        y={Math.max(12, point.y - 13)}
                        textAnchor="middle"
                      >
                        {formatLedgerWon(point.amount)}
                      </text>
                    </g>
                  </g>
                ))}
              </svg>
              <div className="svg-x-axis-labels">
                {lossTrendPoints
                  .filter((_, index, points) => {
                    const interval = Math.max(1, Math.ceil(points.length / 5));
                    return (
                      index === 0 ||
                      index === points.length - 1 ||
                      index % interval === 0
                    );
                  })
                  .map((point) => (
                    <span key={point.date}>{point.label}</span>
                  ))}
              </div>
            </div>
          </div>

          <div className="beautiful-summary-badge loss-badge">
            <span className="badge-icon">📉</span>
            <p className="ledger-summary-line">
              선택하신 <strong>{searchedLossItemName}</strong>의 날짜별 손실
              금액 흐름입니다.
            </p>
          </div>
        </section>
      </div>

      <section className="card ledger-recent-preview-section">
        <div className="section-heading-row simple">
          <h3>최근 장부 내역 요약</h3>
        </div>
        <div className="ledger-separated-preview-table-grid unified-two-column-layout">
          <RefactoredPreviewTable
            title="매출"
            rows={latestSalesTransactions}
            emptyText="최근 매출 내역이 없습니다."
            onHeaderClick={() => goLedgerPage("ledger-sales", "매출")}
            onRowClick={handleRowNavigateToDetail}
          />
          <RefactoredPreviewTable
            title="지출"
            rows={latestExpenseTransactions}
            emptyText="최근 지출 내역이 없습니다."
            onHeaderClick={() => goLedgerPage("ledger-expense", "지출")}
            onRowClick={handleRowNavigateToDetail}
          />
        </div>
      </section>
    </Screen>
  );
}

export default function LedgerMainScreen({ ctx }) {
  const { Screen, page } = ctx;
  const businessId =
    ctx.businessId || ctx.selectedBusinessId || ctx.currentBusinessId;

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
          uploadedFile={ctx.uploadedFile}
          initialMappedData={ctx.parsedSalesData || []}
        />
      </Screen>
    );
  }

  return <LedgerMainHome ctx={ctx} businessId={businessId} />;
}
