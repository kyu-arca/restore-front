import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import DateField from "../../atoms/DateField";
import { apiClient } from "../../common/apiClient.js";
import "./SalesLedgerSection.css";
import "./LossLedgerSection.css";

const PAGE_SIZE = 10;
const koreanNameCollator = new Intl.Collator("ko-KR", {
  sensitivity: "base",
  numeric: true,
});

const toSeoulDateKey = (value) => {
  if (!value) return "-";
  const text = String(value).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return text;
  const date = new Date(text);
  if (Number.isNaN(date.getTime())) return text.slice(0, 10);
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );
  return `${values.year}-${values.month}-${values.day}`;
};

const formatLedgerWon = (value) =>
  `${Math.round(Number(value || 0)).toLocaleString()}원`;

const getIngredientPriceInfo = (ingredient) => {
  const baseUnit = String(
    ingredient.baseUnit || ingredient.unit || "",
  ).toLowerCase();
  const packageQuantity = Number(
    ingredient.baseQuantity ?? ingredient.quantity ?? 0,
  );
  const packagePrice = Number(ingredient.totalPrice ?? 0);
  const normalizedUnit =
    baseUnit === "kg" ? "g" : baseUnit === "l" ? "ml" : baseUnit;
  const quantityInSmallestUnit =
    packageQuantity * (baseUnit === "kg" || baseUnit === "l" ? 1000 : 1);
  const supportsHundredUnit = normalizedUnit === "g" || normalizedUnit === "ml";
  const unitPrice =
    quantityInSmallestUnit > 0 ? packagePrice / quantityInSmallestUnit : 0;

  return {
    baseUnit: normalizedUnit || "개",
    referenceQuantity: supportsHundredUnit ? 100 : 1,
    referencePrice: unitPrice * (supportsHundredUnit ? 100 : 1),
  };
};

const getFormattedDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const unwrapList = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.content)) return response.content;
  return [];
};

const getLossDate = (item) =>
  toSeoulDateKey(
    item.lossDate ||
      item.createdDate ||
      item.date ||
      item.lossAt ||
      item.createdAt,
  );

const getLossType = (item) =>
  item.ingredientId != null ? "ingredient" : "product";
const getLossName = (item) =>
  getLossType(item) === "ingredient" ? item.ingredientName : item.productName;
const getLossKey = (item) =>
  `${getLossType(item)}:${
    getLossType(item) === "ingredient" ? item.ingredientId : item.productId
  }`;

export default function LossLedgerSection({ ctx, businessId }) {
  const { go, goFactor, showMessage, setSelectedLedgerId } = ctx;
  const showMessageRef = useRef(showMessage);
  const now = new Date();
  const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);

  const [startDate, setStartDate] = useState(getFormattedDate(firstDay));
  const [endDate, setEndDate] = useState(getFormattedDate(now));
  const [itemType, setItemType] = useState("");
  const [nameQuery, setNameQuery] = useState("");
  const [lossList, setLossList] = useState([]);
  const [products, setProducts] = useState([]);
  const [ingredients, setIngredients] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    showMessageRef.current = showMessage;
  }, [showMessage]);

  const fetchLossData = useCallback(async () => {
    if (!businessId) {
      showMessageRef.current?.("사업장 정보가 없습니다.");
      return;
    }
    if (startDate > endDate) {
      showMessageRef.current?.("종료일은 시작일보다 빠를 수 없습니다.");
      return;
    }

    try {
      setLoading(true);
      const params = { businessId, startDate, endDate };
      const [lossResult, statsResult, productResult, ingredientResult] =
        await Promise.allSettled([
          apiClient.get("loss/period", { searchParams: params }),
          apiClient.get("loss/statistics", { searchParams: params }),
          apiClient.get(`/product?businessId=${businessId}`),
          apiClient.get(`/product/ingredients?businessId=${businessId}`),
        ]);

      if (lossResult.status === "rejected") throw lossResult.reason;
      setLossList(unwrapList(lossResult.value));
      setStatistics(
        statsResult.status === "fulfilled" ? statsResult.value : null,
      );
      setProducts(
        productResult.status === "fulfilled"
          ? unwrapList(productResult.value)
          : [],
      );
      setIngredients(
        ingredientResult.status === "fulfilled"
          ? unwrapList(ingredientResult.value)
          : [],
      );
      setCurrentPage(1);
    } catch (error) {
      console.error("손실 내역 조회 실패", error);
      showMessageRef.current?.("손실 데이터를 불러오지 못했습니다.");
    } finally {
      setLoading(false);
    }
  }, [businessId, endDate, startDate]);

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      void fetchLossData();
    }, 0);

    return () => window.clearTimeout(timerId);
  }, [fetchLossData]);

  const itemRows = useMemo(() => {
    const rows = new Map();

    products.forEach((product) => {
      rows.set(`product:${product.id}`, {
        key: `product:${product.id}`,
        id: product.id,
        type: "product",
        typeLabel: "상품",
        name: product.productName || "이름 없는 상품",
        category: product.categoryName || product.category || "-",
        price: product.price ?? 0,
        losses: [],
      });
    });

    ingredients.forEach((ingredient) => {
      const id = ingredient.ingredientId ?? ingredient.id;
      const priceInfo = getIngredientPriceInfo(ingredient);
      rows.set(`ingredient:${id}`, {
        key: `ingredient:${id}`,
        id,
        type: "ingredient",
        typeLabel: "재료",
        name: ingredient.ingredientName || ingredient.name || "이름 없는 재료",
        price: ingredient.totalPrice ?? 0,
        priceInfo,
        losses: [],
      });
    });

    lossList.forEach((loss) => {
      const name = getLossName(loss);
      if (!name) return;
      const key = getLossKey(loss);
      if (!rows.has(key)) {
        const type = getLossType(loss);
        rows.set(key, {
          key,
          id: type === "ingredient" ? loss.ingredientId : loss.productId,
          type,
          typeLabel: type === "ingredient" ? "재료" : "상품",
          name,
          category:
            type === "product"
              ? loss.productCategory || loss.productCategoryName || "-"
              : "-",
          price: 0,
          losses: [],
        });
      }
      rows.get(key).losses.push(loss);
    });

    return [...rows.values()].map((row) => {
      const sorted = [...row.losses].sort(
        (a, b) =>
          Number(b.amount || b.lossAmount || 0) -
          Number(a.amount || a.lossAmount || 0),
      );
      return {
        ...row,
        maxLoss: sorted[0] || null,
        minLoss: sorted[sorted.length - 1] || null,
      };
    });
  }, [ingredients, lossList, products]);

  const filteredRows = useMemo(() => {
    const query = nameQuery.trim().toLocaleLowerCase("ko-KR");
    return itemRows
      .filter((row) => !itemType || row.type === itemType)
      .filter(
        (row) => !query || row.name.toLocaleLowerCase("ko-KR").includes(query),
      )
      .sort((a, b) => {
        const nameOrder = koreanNameCollator.compare(a.name, b.name);
        if (nameOrder !== 0) return nameOrder;
        return a.type.localeCompare(b.type);
      });
  }, [itemRows, itemType, nameQuery]);

  const totalPages = Math.ceil(filteredRows.length / PAGE_SIZE);
  const pagedRows = filteredRows.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const openItemDetail = useCallback(
    (row) => {
      if (!row.losses.length) return;
      const detailParams = {
        type: "손실",
        ledgerTab: "손실",
        businessId,
        startDate,
        endDate,
        lossItemType: row.type,
        lossItemId: row.id,
        lossItemName: row.name,
        lossItemCategory: row.type === "product" ? row.category : undefined,
        lossItemUnitPrice:
          row.type === "ingredient"
            ? Number(row.priceInfo?.referencePrice || 0) /
              Number(row.priceInfo?.referenceQuantity || 1)
            : Number(row.price || 0),
        lossItemBaseUnit:
          row.type === "ingredient" ? row.priceInfo?.baseUnit || "개" : "개",
        initialLossRows: row.losses,
      };
      setSelectedLedgerId?.(`loss-${row.key}`);
      ctx.setLedgerTab?.("손실");
      ctx.setPageParams?.(detailParams);
      if (goFactor) {
        goFactor("ledger-factor-detail", "손실", detailParams);
        return;
      }
      go("ledger-factor-detail");
    },
    [businessId, ctx, endDate, go, goFactor, setSelectedLedgerId, startDate],
  );

  return (
    <>
      <div className="loss-top-row">
        <section className="card ledger-filter-bar loss-summary-filter-row">
          <div className="loss-date-controls">
            <div className="filter-date-field-wrapper">
              <DateField
                value={startDate}
                onChange={setStartDate}
                placeholder="조회 시작일"
              />
            </div>
            <span className="filter-separator">~</span>
            <div className="filter-date-field-wrapper">
              <DateField
                value={endDate}
                min={startDate}
                onChange={setEndDate}
                placeholder="조회 종료일"
              />
            </div>
            <button
              className="primary filter-btn fixed-wide-btn"
              onClick={fetchLossData}
              disabled={loading}
            >
              {loading ? "조회 중" : "검색"}
            </button>
            <button
              className="btn-unified btn-brown-primary"
              onClick={() => go("loss-input")}
            >
              손실 입력
            </button>
          </div>
        </section>

        <section className="compact-ledger-summary loss-summary-cards" aria-label="손실 요약">
          <div className="compact-loss-kpi">
            <span>기간 총 손실</span>
            <strong>{formatLedgerWon(statistics?.totalLoss)}</strong>
          </div>
          <div className="compact-loss-kpi">
            <span>기간 손실 건수</span>
            <strong>
              {Number(statistics?.totalLossCount || 0).toLocaleString()}건
            </strong>
          </div>
        </section>
      </div>

      <section className="card ledger-entry-card">
        <div className="section-heading-row ledger-list-heading loss-list-heading">
          <div>
            <h3>상품·재료별 손실 내역</h3>
            <p>선택한 기간 동안의 최대·최소 손실을 항목별로 비교합니다.</p>
          </div>
          <div className="loss-item-filters">
            <select
              value={itemType}
              onChange={(event) => {
                setItemType(event.target.value);
                setCurrentPage(1);
              }}
              aria-label="항목 종류"
            >
              <option value="">상품·재료 전체</option>
              <option value="product">상품</option>
              <option value="ingredient">재료</option>
            </select>
            <input
              type="search"
              value={nameQuery}
              onChange={(event) => {
                setNameQuery(event.target.value);
                setCurrentPage(1);
              }}
              placeholder="이름으로 검색"
              aria-label="상품 또는 재료 이름 검색"
            />
          </div>
        </div>

        <div className="responsive-data-table loss-item-table">
          <div className="data-row loss-item-row data-head">
            <span className="cell-left">상품·재료 이름</span>
            <span className="cell-center">판매가·재료값</span>
            <span className="cell-center">최대 손실 금액·날짜</span>
            <span className="cell-center">최소 손실 금액·날짜</span>
            <span className="cell-center">기간 손실 건수</span>
            <span className="cell-center">관리</span>
          </div>

          {pagedRows.length === 0 ? (
            <div className="empty-management-state">
              검색 조건에 맞는 상품 또는 재료가 없습니다.
            </div>
          ) : (
            pagedRows.map((row) => (
              <div className="data-row loss-item-row" key={row.key}>
                <span className="cell-left loss-item-name">
                  <b className={`ledger-type ${row.type}`}>{row.typeLabel}</b>
                  <strong>{row.name}</strong>
                </span>
                <span className="cell-center font-medium loss-price-cell">
                  {row.type === "product" ? (
                    <strong>{formatLedgerWon(row.price)}</strong>
                  ) : (
                    <strong>
                      {formatLedgerWon(row.priceInfo.referencePrice)}
                      <span className="loss-price-unit">
                        / {row.priceInfo.referenceQuantity}
                        {row.priceInfo.baseUnit}
                      </span>
                    </strong>
                  )}
                </span>
                <span className="cell-center loss-extreme-value max">
                  {row.maxLoss ? (
                    <>
                      <strong>
                        -
                        {formatLedgerWon(
                          row.maxLoss.amount ?? row.maxLoss.lossAmount,
                        )}
                      </strong>
                      <small>{getLossDate(row.maxLoss)}</small>
                    </>
                  ) : (
                    <span className="text-muted">-</span>
                  )}
                </span>
                <span className="cell-center loss-extreme-value min">
                  {row.minLoss ? (
                    <>
                      <strong>
                        -
                        {formatLedgerWon(
                          row.minLoss.amount ?? row.minLoss.lossAmount,
                        )}
                      </strong>
                      <small>{getLossDate(row.minLoss)}</small>
                    </>
                  ) : (
                    <span className="text-muted">-</span>
                  )}
                </span>
                <span className="cell-center loss-count-cell">
                  <span>{row.losses.length.toLocaleString()}건</span>
                </span>
                <span className="cell-center ledger-row-actions">
                  <button
                    className="ghost small"
                    disabled={!row.losses.length}
                    onClick={() => openItemDetail(row)}
                  >
                    상세
                  </button>
                </span>
              </div>
            ))
          )}
        </div>

        {totalPages > 1 && (
          <div className="ledger-pagination">
            {Array.from({ length: totalPages }, (_, index) => index + 1).map(
              (pageNo) => (
                <button
                  key={pageNo}
                  type="button"
                  className={`ghost small ${currentPage === pageNo ? "active" : ""}`}
                  onClick={() => setCurrentPage(pageNo)}
                >
                  {pageNo}
                </button>
              ),
            )}
          </div>
        )}
      </section>
    </>
  );
}
