import { useCallback, useEffect, useMemo, useState } from "react";
import { apiClient } from "../../common/apiClient.js";

const DEFAULT_SALES_FILTERS = {
  channel: "전체 판매채널",
  method: "전체 결제수단",
  category: "전체 카테고리",
  product: "전체 상품",
};

const DEFAULT_EXPENSE_FILTERS = {
  category: "전체 카테고리",
  type: "전체 유형",
};

const DEFAULT_LOSS_FILTERS = {
  reasonCategory: "전체 사유",
  productCategory: "전체 카테고리",
  product: "전체 상품",
};

const DEFAULT_ORDER_FILTERS = {
  date: "",
  channel: "전체 판매채널",
  method: "전체 결제수단",
  category: "전체 카테고리",
  product: "전체 상품",
};

const formatWon = (value) => `${Number(value || 0).toLocaleString()}원`;

const LOSS_INGREDIENT_PATTERN = /^\[손실 원재료:\s*([^\]]+)\]\s*/;

const splitLossMemo = (value) => {
  const memo = String(value || "");
  const match = memo.match(LOSS_INGREDIENT_PATTERN);
  return {
    ingredient: match?.[1]?.trim() || "",
    memo: memo.replace(LOSS_INGREDIENT_PATTERN, "").trim(),
  };
};

const buildLossMemo = (ingredient, memo) =>
  [
    ingredient?.trim() ? `[손실 원재료: ${ingredient.trim()}]` : "",
    memo?.trim() || "",
  ]
    .filter(Boolean)
    .join(" ");

const formatDate = (value) => {
  if (!value) return "-";

  const text = String(value);

  if (/^\d{4}-\d{2}-\d{2}/.test(text)) {
    return text.slice(0, 10);
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const formatDateTime = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  return date.toLocaleString("ko-KR", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const toDateTimeLocalValue = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
};

const getArrayData = (res) => {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.content)) return res.content;
  if (Array.isArray(res?.items)) return res.items;
  return [];
};

const normalizeSalesRows = (orders) => {
  return orders.flatMap((order) => {
    const orderDate =
      order.orderPeriod || order.date || order.createdAt || order.createdDate;

    if (Array.isArray(order.items) && order.items.length > 0) {
      return order.items.map((item) => ({
        id: item.id,
        orderId: order.id,
        productId: item.productId,
        orderPeriod: orderDate,
        canceledAt: order.canceledAt || null,
        date: formatDateTime(orderDate),
        channel: order.salesChannel || order.channel || "-",
        method: order.paymentMethod || order.method || "-",
        category: item.category || item.categoryName || "-",
        name: item.productName || item.name || "-",
        option: Array.isArray(item.menuOptions)
          ? item.menuOptions.join(", ")
          : item.menuOptions || "-",
        qty: item.orderCount || item.quantity || 0,
        price: item.unitPrice || 0,
        amount: item.amount || 0,
        status: order.canceledAt ? "취소" : "정상",
        cancelReason: order.canceledReason || "",
        memo: item.memo || order.memo || "",
      }));
    }

    return [
      {
        id: order.id,
        orderId: order.saleOrdersId || order.orderId || order.id,
        date: formatDateTime(orderDate || order.orderPeriod),
        channel: order.salesChannel || order.channel || "-",
        method: order.paymentMethod || order.method || "-",
        category: order.category || order.categoryName || "-",
        name: order.productName || order.name || "-",
        option: Array.isArray(order.menuOptions)
          ? order.menuOptions.join(", ")
          : order.menuOptions || "-",
        qty: order.orderCount || order.quantity || 0,
        price: order.unitPrice || 0,
        amount: order.amount || order.paidAmount || 0,
        status: order.canceledAt ? "취소" : "정상",
        cancelReason: order.canceledReason || "",
        memo: order.memo || "",
      },
    ];
  });
};

export default function LedgerFactorsDetailPage({ ctx }) {
  const {
    Screen,
    goFactor,
    goLedger,
    page,
    requestConfirm,
    showMessage,
    ledgerTab,
    ledgerEntries,
    selectedLedgerId,
    FooterActions,
    pageParams,
    expenseCategories = [],
    setExpenseCategories,
  } = ctx;

  const targetTab = pageParams?.type || pageParams?.ledgerTab || ledgerTab;

  const normalizeFactor = (value) => {
    if (value === "매출" || value === "sales") return "sales";
    if (value === "지출" || value === "expense") return "expense";
    if (value === "손실" || value === "loss") return "loss";
    return "sales";
  };

  const currentFactor = normalizeFactor(targetTab);

  const entry =
    (ledgerEntries || []).find((item) => item.id === selectedLedgerId) ||
    (ledgerEntries || [])[0];

  const [salesRows, setSalesRows] = useState([]);
  const [expenseRows, setExpenseRows] = useState([]);
  const [lossRows, setLossRows] = useState([]);
  const [saleCatalogProducts, setSaleCatalogProducts] = useState([]);
  const [lossCatalogProducts, setLossCatalogProducts] = useState([]);
  const [lossCatalogReasons, setLossCatalogReasons] = useState([]);

  const [statistics, setStatistics] = useState(null);

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const [isSalesSelectMode, setIsSalesSelectMode] = useState(false);
  const [selectedSalesIds, setSelectedSalesIds] = useState([]);
  const [isExpenseSelectMode, setIsExpenseSelectMode] = useState(false);
  const [selectedExpenseIds, setSelectedExpenseIds] = useState([]);
  const [isLossSelectMode, setIsLossSelectMode] = useState(false);
  const [selectedLossIds, setSelectedLossIds] = useState([]);

  const [salesLimit, setSalesLimit] = useState(20);
  const [expenseLimit, setExpenseLimit] = useState(20);
  const [lossLimit, setLossLimit] = useState(20);

  const businessId =
    pageParams?.businessId ||
    entry?.businessId ||
    ctx.businessId ||
    ctx.selectedBusinessId ||
    ctx.currentBusinessId;
  const selectedDate =
    pageParams?.date ||
    pageParams?.startDate ||
    entry?.date ||
    new Date().toISOString().slice(0, 10);

  const startDate = pageParams?.startDate || selectedDate;
  const endDate = pageParams?.endDate || selectedDate;

  const topChannel = statistics?.channelSales?.[0];
  const topCategory = statistics?.categorySales?.[0];
  const topPayment = statistics?.paymentSales?.[0];

  const moveFactorDetail = (nextFactor) => {
    const detailParams = {
      type: nextFactor,
      ledgerTab: nextFactor,
      businessId,
      date: selectedDate,
      startDate: selectedDate,
      endDate: selectedDate,
    };

    ctx.setLedgerTab?.(nextFactor);
    ctx.setPageParams?.(detailParams);
    goFactor("ledger-factor-detail", nextFactor, detailParams);
  };

  const fetchLedgerFactorData = useCallback(async () => {
    try {
      if (currentFactor === "sales") {
        const [salesRes, statisticsRes, productRes] = await Promise.all([
          apiClient.get("sales", {
            searchParams: { businessId, startDate, endDate },
          }),
          apiClient.get("sales/statistics", {
            searchParams: { businessId, startDate, endDate },
          }),
          apiClient.get("product", {
            searchParams: { businessId },
          }),
        ]);

        const orders = getArrayData(salesRes);
        setExpenseRows([]);
        setLossRows([]);
        setSalesRows(normalizeSalesRows(orders));
        setSaleCatalogProducts(getArrayData(productRes));
        setStatistics(statisticsRes?.data || statisticsRes || null);
        return;
      }

      if (currentFactor === "expense") {
        const [expenseRes, statisticsRes] = await Promise.all([
          apiClient.get("expense/period", {
            searchParams: { businessId, startDate, endDate },
          }),
          apiClient.get("expense/statistics", {
            searchParams: { businessId, startDate, endDate },
          }),
        ]);

        const expenseData = getArrayData(expenseRes);

        setSalesRows([]);
        setLossRows([]);
        setExpenseRows(
          expenseData.map((item) => ({
            id: item.id,
            businessId: item.businessId,
            categoryId: item.categoryId,
            date: formatDate(
              item.expenseDate ||
                item.date ||
                item.createdDate ||
                item.createdAt,
            ),
            category:
              item.categoryName || item.category || item.expenseCategory || "-",
            type: item.expenseType || item.type || "-",
            memo: item.memo || item.description || "-",
            price: item.amount || item.expenseAmount || 0,
            amount: item.amount || item.expenseAmount || 0,
          })),
        );

        setStatistics(statisticsRes?.data || statisticsRes || null);
        return;
      }

      if (currentFactor === "loss") {
        const [lossRes, statisticsRes, productRes, reasonRes] =
          await Promise.all([
            apiClient.get("loss/period", {
              searchParams: { businessId, startDate, endDate },
            }),
            apiClient.get("loss/statistics", {
              searchParams: { businessId, startDate, endDate },
            }),
            apiClient.get("product", {
              searchParams: { businessId },
            }),
            apiClient.get("item-categories", {
              searchParams: { businessId, categoryType: "LOSS" },
            }),
          ]);

        const lossData = getArrayData(lossRes);
        setLossCatalogProducts(getArrayData(productRes));
        setLossCatalogReasons(getArrayData(reasonRes));

        setSalesRows([]);
        setExpenseRows([]);
        setLossRows(
          lossData.map((item) => {
            const parsedMemo = splitLossMemo(item.memo);
            return {
              id: item.id,
              businessId: item.businessId,
              categoryId: item.categoryId,
              productId: item.productId,
              productIngredients: item.productIngredients || [],
              date: formatDate(
                item.lossDate ||
                  item.date ||
                  item.createdDate ||
                  item.createdAt,
              ),
              reasonCategory:
                item.categoryName ||
                item.category ||
                item.lossCategory ||
                item.reasonCategory ||
                "-",
              productCategory:
                item.productCategory || item.productCategoryName || "-",
              name: item.productName || item.name || "-",
              qty: item.quantity || item.lossCount || item.count || 0,
              ingredient: parsedMemo.ingredient,
              memo: parsedMemo.memo || item.reason || item.description || "-",
              price: item.amount || item.lossAmount || 0,
              amount: item.amount || item.lossAmount || 0,
            };
          }),
        );

        setStatistics(statisticsRes?.data || statisticsRes || null);
        return;
      }
    } catch (error) {
      console.error(error);
      showMessage?.("상세 장부 데이터를 불러오지 못했습니다.");
    }
  }, [currentFactor, businessId, startDate, endDate, showMessage]);

  useEffect(() => {
    if (page !== "ledger-factor-detail") return;
    if (!businessId || !startDate || !endDate) return;

    const timerId = window.setTimeout(() => {
      void fetchLedgerFactorData();
    }, 0);

    return () => window.clearTimeout(timerId);
  }, [page, businessId, startDate, endDate, fetchLedgerFactorData]);

  const [salesFilters, setSalesFilters] = useState(DEFAULT_SALES_FILTERS);
  const [expenseFilters, setExpenseFilters] = useState(DEFAULT_EXPENSE_FILTERS);
  const [lossFilters, setLossFilters] = useState(DEFAULT_LOSS_FILTERS);
  const [orderFilters, setOrderFilters] = useState(DEFAULT_ORDER_FILTERS);

  const displayedSales = useMemo(() => {
    return salesRows.filter((row) => {
      const matchChannel =
        salesFilters.channel === "전체 판매채널" ||
        row.channel === salesFilters.channel;

      const matchMethod =
        salesFilters.method === "전체 결제수단" ||
        row.method === salesFilters.method;

      const matchCategory =
        salesFilters.category === "전체 카테고리" ||
        row.category === salesFilters.category;

      const matchProduct =
        salesFilters.product === "전체 상품" ||
        row.name === salesFilters.product;

      return matchChannel && matchMethod && matchCategory && matchProduct;
    });
  }, [salesRows, salesFilters]);

  const displayedOrderSales = useMemo(() => {
    return salesRows.filter((row) => {
      const matchDate =
        !orderFilters.date || row.date.includes(orderFilters.date);

      const matchChannel =
        orderFilters.channel === "전체 판매채널" ||
        row.channel === orderFilters.channel;

      const matchMethod =
        orderFilters.method === "전체 결제수단" ||
        row.method === orderFilters.method;

      const matchCategory =
        orderFilters.category === "전체 카테고리" ||
        row.category === orderFilters.category;

      const matchProduct =
        orderFilters.product === "전체 상품" ||
        row.name === orderFilters.product;

      return (
        matchDate &&
        matchChannel &&
        matchMethod &&
        matchCategory &&
        matchProduct
      );
    });
  }, [salesRows, orderFilters]);

  const displayedExpenses = useMemo(() => {
    return expenseRows.filter((row) => {
      const matchCategory =
        expenseFilters.category === "전체 카테고리" ||
        row.category === expenseFilters.category;

      const matchType =
        expenseFilters.type === "전체 유형" || row.type === expenseFilters.type;

      return matchCategory && matchType;
    });
  }, [expenseRows, expenseFilters]);

  const displayedLosses = useMemo(() => {
    return lossRows.filter((row) => {
      const matchReason =
        lossFilters.reasonCategory === "전체 사유" ||
        row.reasonCategory === lossFilters.reasonCategory;

      const matchCategory =
        lossFilters.productCategory === "전체 카테고리" ||
        row.productCategory === lossFilters.productCategory;

      const matchProduct =
        lossFilters.product === "전체 상품" || row.name === lossFilters.product;

      return matchReason && matchCategory && matchProduct;
    });
  }, [lossRows, lossFilters]);

  const detailTotalAmount = useMemo(() => {
    if (currentFactor === "sales") {
      return salesRows.reduce((sum, row) => sum + Number(row.amount || 0), 0);
    }

    if (currentFactor === "expense") {
      return expenseRows.reduce((sum, row) => sum + Number(row.amount || 0), 0);
    }

    if (currentFactor === "loss") {
      return lossRows.reduce((sum, row) => sum + Number(row.amount || 0), 0);
    }

    return 0;
  }, [currentFactor, salesRows, expenseRows, lossRows]);

  // peak시간대 계산
  const hourlyChartData = useMemo(() => {
    return statistics?.hourlySales || [];
  }, [statistics]);

  const maxAmount = useMemo(() => {
    return Math.max(...hourlyChartData.map((item) => item.amount || 0), 1);
  }, [hourlyChartData]);

  const peakHour = useMemo(() => {
    if (!hourlyChartData.length) return null;
    return [...hourlyChartData].sort(
      (a, b) => (b.amount || 0) - (a.amount || 0),
    )[0];
  }, [hourlyChartData]);

  const salesCategories = useMemo(() => {
    return [
      "전체 카테고리",
      ...new Set(salesRows.map((row) => row.category).filter(Boolean)),
    ];
  }, [salesRows]);

  const salesProducts = useMemo(() => {
    return [
      "전체 상품",
      ...new Set(
        salesRows
          .filter((row) =>
            salesFilters.category === "전체 카테고리"
              ? true
              : row.category === salesFilters.category,
          )
          .map((row) => row.name)
          .filter(Boolean),
      ),
    ];
  }, [salesRows, salesFilters.category]);

  const saleEditCategories = useMemo(
    () => [
      ...new Set(
        saleCatalogProducts
          .map((product) => product.categoryName)
          .filter(Boolean),
      ),
    ],
    [saleCatalogProducts],
  );

  const getSaleEditProducts = useCallback(
    (categoryName) =>
      saleCatalogProducts.filter(
        (product) => !categoryName || product.categoryName === categoryName,
      ),
    [saleCatalogProducts],
  );

  const lossCategories = useMemo(() => {
    return [
      "전체 카테고리",
      ...new Set(lossRows.map((row) => row.productCategory).filter(Boolean)),
    ];
  }, [lossRows]);

  const lossProducts = useMemo(() => {
    return [
      "전체 상품",
      ...new Set(
        lossRows
          .filter((row) =>
            lossFilters.productCategory === "전체 카테고리"
              ? true
              : row.productCategory === lossFilters.productCategory,
          )
          .map((row) => row.name)
          .filter((value) => value && value !== "-"),
      ),
    ];
  }, [lossRows, lossFilters.productCategory]);

  const expenseCategoryOptions = useMemo(() => {
    return [
      "전체 카테고리",
      ...new Set(
        [
          ...(expenseCategories || []).map((category) =>
            typeof category === "object"
              ? category.categoryName || category.name
              : category,
          ),
          ...expenseRows.map((row) => row.category),
        ].filter((value) => value && value !== "-"),
      ),
    ];
  }, [expenseCategories, expenseRows]);

  const expenseTypeOptions = useMemo(() => {
    return [
      "전체 유형",
      ...new Set(
        expenseRows
          .map((row) => row.type)
          .filter((value) => value && value !== "-"),
      ),
    ];
  }, [expenseRows]);

  const lossReasonCategories = useMemo(() => {
    return [
      "전체 사유",
      ...new Set(
        lossRows
          .map((row) => row.reasonCategory)
          .filter((value) => value && value !== "-"),
      ),
    ];
  }, [lossRows]);

  const orderProducts = useMemo(() => {
    return [
      "전체 상품",
      ...new Set(
        salesRows
          .filter((row) =>
            orderFilters.category === "전체 카테고리"
              ? true
              : row.category === orderFilters.category,
          )
          .map((row) => row.name)
          .filter((value) => value && value !== "-"),
      ),
    ];
  }, [salesRows, orderFilters.category]);

  const getLossProductsByCategory = useCallback(
    (category) =>
      lossCatalogProducts.filter(
        (product) => !category || product.categoryName === category,
      ),
    [lossCatalogProducts],
  );

  const lossEditProductCategories = useMemo(
    () => [
      ...new Set(
        lossCatalogProducts
          .map((product) => product.categoryName)
          .filter(Boolean),
      ),
    ],
    [lossCatalogProducts],
  );

  const paymentSummaryText = useMemo(() => {
    if (!statistics?.paymentSales?.length) return "-";
    return statistics.paymentSales
      .slice(0, 2)
      .map((item) => `${item.name} (${formatWon(item.amount)})`)
      .join(" / ");
  }, [statistics]);

  const handleResetAllFilters = useCallback(
    (notify = true) => {
      if (currentFactor === "sales") {
        setSalesFilters(DEFAULT_SALES_FILTERS);
        setSalesLimit(20);
        setIsSalesSelectMode(false);
        setSelectedSalesIds([]);
      } else if (currentFactor === "expense") {
        setExpenseFilters(DEFAULT_EXPENSE_FILTERS);
        setExpenseLimit(20);
        setIsExpenseSelectMode(false);
        setSelectedExpenseIds([]);
      } else if (currentFactor === "loss") {
        setLossFilters(DEFAULT_LOSS_FILTERS);
        setLossLimit(20);
        setIsLossSelectMode(false);
        setSelectedLossIds([]);
      }
      if (notify) showMessage("검색 필터가 초기화되었습니다.");
    },
    [currentFactor, showMessage],
  );

  const [isOrderSelectMode, setIsOrderSelectMode] = useState(false);
  const [selectedOrderIds, setSelectedOrderIds] = useState([]);

  const [editingItem, setEditingItem] = useState(null);
  const [editType, setEditType] = useState(null);

  const [newExpenseCategory, setNewExpenseCategory] = useState("");

  const handleResetOrderFilters = () => {
    setOrderFilters(DEFAULT_ORDER_FILTERS); // 필터 입력값 초기화
    setIsOrderSelectMode(false); // 선택 모드 해제
    setSelectedOrderIds([]); // 선택된 ID 초기화
    showMessage("상세 주문 내역 필터가 초기화되었습니다.");
  };

  const handleEditItem = (item) => {
    if (currentFactor === "expense") {
      openEditModal(
        {
          ...item,
          dataType: "expense",
          date: item.date,
          price: parseInt(String(item.price).replace(/[^0-9]/g, "")) || 0,
        },
        "expense",
      );
    } else if (currentFactor === "loss") {
      openEditModal(
        {
          ...item,
          date: item.date,
          price: parseInt(String(item.price).replace(/[^0-9]/g, "")) || 0,
          qty: item.qty,
          ingredient: item.ingredient,
          isDirectIngredient: false,
        },
        "loss",
      );
    } else {
      openEditModal(
        {
          ...item,
          dataType: "sales",
        },
        "sales",
      );
    }
  };

  useEffect(() => {
    const timerId = window.setTimeout(() => handleResetAllFilters(false), 0);
    return () => window.clearTimeout(timerId);
  }, [handleResetAllFilters]);

  const handleApplySalesFilter = () => {
    setIsSalesSelectMode(false);
    setSelectedSalesIds([]);
    setSalesLimit(20);
    showMessage("매출 필터가 적용되었습니다.");
  };

  const handleApplyOrderFilter = () => {
    setIsOrderSelectMode(false);
    setSelectedOrderIds([]);
    showMessage("상세 주문 필터가 적용되었습니다.");
  };

  const handleApplyExpenseFilter = () => {
    setIsExpenseSelectMode(false);
    setSelectedExpenseIds([]);
    setExpenseLimit(20);
    showMessage("지출 필터가 적용되었습니다.");
  };

  const handleApplyLossFilter = () => {
    setIsLossSelectMode(false);
    setSelectedLossIds([]);
    setLossLimit(20);
    showMessage("손실 필터가 적용되었습니다.");
  };

  const handleSalesDeleteClick = () => {
    if (!isSalesSelectMode) {
      setIsSalesSelectMode(true);
      setSelectedSalesIds([]);
      return;
    }

    if (selectedSalesIds.length === 0) {
      showMessage("삭제할 매출 항목을 선택해주세요.");
      return;
    }

    requestConfirm({
      title: "선택 항목 삭제",
      message: `선택하신 ${selectedSalesIds.length}개의 매출 내역을 정말 삭제하시겠습니까?`,
      confirmLabel: "삭제하기",
      onConfirm: async () => {
        try {
          await Promise.all(
            selectedSalesIds.map((id) =>
              apiClient.delete(`/sales/${id}`, {
                params: {
                  businessId: Number(businessId),
                  deletedReason: "사용자 선택 삭제",
                },
              }),
            ),
          );

          await fetchLedgerFactorData();

          setIsSalesSelectMode(false);
          setSelectedSalesIds([]);

          showMessage("선택한 매출 내역이 삭제되었습니다.");
        } catch (e) {
          console.error(e);
          showMessage("삭제에 실패하였습니다.");
        }
      },
    });
  };

  const handleExpenseDeleteClick = () => {
    if (!isExpenseSelectMode) {
      setIsExpenseSelectMode(true);
      setSelectedExpenseIds([]);
      return;
    }

    if (selectedExpenseIds.length === 0) {
      showMessage("삭제할 지출 항목을 선택해주세요.");
      return;
    }
    requestConfirm({
      title: "선택 항목 삭제",
      message: `선택하신 ${selectedExpenseIds.length}개의 지출 내역을 정말 삭제하시겠습니까?`,
      confirmLabel: "삭제하기",
      onConfirm: async () => {
        try {
          await Promise.all(
            selectedExpenseIds.map((id) =>
              apiClient.delete(`/expense/${id}`, {
                params: {
                  businessId: Number(businessId),
                  deletedReason: "사용자 선택 삭제",
                },
              }),
            ),
          );

          await fetchLedgerFactorData();

          setIsExpenseSelectMode(false);
          setSelectedExpenseIds([]);

          showMessage("선택한 지출 내역이 삭제되었습니다.");
        } catch (e) {
          console.error(e);
          showMessage("삭제에 실패하였습니다.");
        }
      },
    });
  };

  const handleOrderDeleteClick = () => {
    if (!isOrderSelectMode) {
      setIsOrderSelectMode(true);
      setSelectedOrderIds([]);
      return;
    }

    if (selectedOrderIds.length === 0) {
      showMessage("삭제할 주문 항목을 선택해주세요.");
      return;
    }

    requestConfirm({
      title: "선택 항목 삭제",
      message: `선택하신 ${selectedOrderIds.length}개의 주문 내역을 삭제하시겠습니까?`,
      confirmLabel: "삭제하기",
      onConfirm: async () => {
        try {
          await Promise.all(
            selectedOrderIds.map((id) =>
              apiClient.delete(`/sales/${id}`, {
                params: {
                  businessId: Number(businessId),
                  deletedReason: "사용자 선택 삭제",
                },
              }),
            ),
          );

          await fetchLedgerFactorData();

          setIsOrderSelectMode(false);
          setSelectedOrderIds([]);

          showMessage("선택한 주문 내역이 삭제되었습니다.");
        } catch (e) {
          console.error(e);
          showMessage("삭제에 실패하였습니다.");
        }
      },
    });
  };

  const salesChannels = useMemo(() => {
    return [
      "전체 판매채널",
      ...new Set(
        salesRows.map((row) => row.channel).filter((v) => v && v !== "-"),
      ),
    ];
  }, [salesRows]);

  const salesMethods = useMemo(() => {
    return [
      "전체 결제수단",
      ...new Set(
        salesRows.map((row) => row.method).filter((v) => v && v !== "-"),
      ),
    ];
  }, [salesRows]);

  const handleLossDeleteClick = () => {
    if (!isLossSelectMode) {
      setIsLossSelectMode(true);
      setSelectedLossIds([]);
      return;
    }
    if (selectedLossIds.length === 0) {
      showMessage("삭제할 손실 항목을 선택해주세요.");
      return;
    }
    requestConfirm({
      title: "선택 항목 삭제",
      message: `선택하신 ${selectedLossIds.length}개의 손실 내역을 정말 삭제하시겠습니까?`,
      confirmLabel: "삭제하기",
      onConfirm: async () => {
        try {
          await Promise.all(
            selectedLossIds.map((id) =>
              apiClient.delete(`/loss/${id}`, {
                params: {
                  businessId: Number(businessId),
                  deletedReason: "사용자 선택 삭제",
                },
              }),
            ),
          );

          await fetchLedgerFactorData();

          setIsLossSelectMode(false);
          setSelectedLossIds([]);

          showMessage("선택한 손실 내역이 삭제되었습니다.");
        } catch (e) {
          console.error(e);
          showMessage("삭제에 실패하였습니다.");
        }
      },
    });
  };

  const toggleSalesSelection = (id) => {
    setSelectedSalesIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    );
  };

  const toggleOrderSelection = (id) => {
    setSelectedOrderIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    );
  };

  const toggleExpenseSelection = (id) => {
    setSelectedExpenseIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    );
  };

  const toggleLossSelection = (id) => {
    setSelectedLossIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    );
  };

  // 수정 팝업 열기 핸들러
  const openEditModal = (item, type = "sales") => {
    setEditingItem({ ...item });
    setEditType(type);
    setIsEditModalOpen(true);
  };

  // 수정 완료 처리
  const handleUpdateOrder = async () => {
    try {
      if (!businessId || !editingItem.productId) {
        showMessage("사업장 또는 상품 정보가 올바르지 않습니다.");
        return;
      }

      const canceledAt =
        editingItem.status === "취소"
          ? editingItem.canceledAt || new Date().toISOString()
          : null;

      await apiClient.put(
        `/sales/${editingItem.id}`,
        {
          productId: Number(editingItem.productId),
          orderCount: Number(editingItem.qty) || 1,
          unitPrice: Number(editingItem.price) || 0,
          amount:
            (Number(editingItem.qty) || 1) * (Number(editingItem.price) || 0),
          menuOptions: editingItem.option || "",
          memo: editingItem.memo || "",
          orderPeriod: editingItem.orderPeriod,
          salesChannel: editingItem.channel || "",
          paymentMethod: editingItem.method || "",
          canceledAt,
          canceledReason: canceledAt
            ? editingItem.cancelReason || "사용자 취소"
            : null,
        },
        { params: { businessId: Number(businessId) } },
      );

      await fetchLedgerFactorData();
      setIsEditModalOpen(false);
      showMessage("주문 내역이 수정되었습니다.");
    } catch (e) {
      console.error(e);
      showMessage("주문 내역 수정에 실패했습니다.");
    }
  };

  const handleUpdateExpense = async () => {
    try {
      const selectedCategory = (expenseCategories || []).find((category) => {
        const name =
          typeof category === "object"
            ? category.categoryName || category.name
            : category;
        return name === editingItem.category;
      });
      const categoryId = Number(
        typeof selectedCategory === "object"
          ? selectedCategory.id || selectedCategory.categoryId
          : expenseRows.find((row) => row.category === editingItem.category)
              ?.categoryId || editingItem.categoryId,
      );

      if (!businessId || !categoryId) {
        showMessage("사업장 또는 지출 카테고리 정보가 올바르지 않습니다.");
        return;
      }

      await apiClient.put(`/expense/${editingItem.id}`, {
        businessId: Number(businessId),
        categoryId,
        type: editingItem.type,
        amount: Number(editingItem.price) || 0,
        memo: editingItem.memo || "",
        expenseDate: `${editingItem.date}T00:00:00Z`,
      });

      await fetchLedgerFactorData();
      setIsEditModalOpen(false);
      showMessage("지출 내역이 수정되었습니다.");
    } catch (e) {
      console.error(e);
      showMessage("지출 내역 수정에 실패했습니다.");
    }
  };

  const handleUpdateLoss = async () => {
    try {
      const categoryId = Number(editingItem.categoryId);
      const productId = Number(editingItem.productId);

      if (!businessId || !categoryId || !productId) {
        showMessage("사업장, 손실 사유 또는 상품 정보가 올바르지 않습니다.");
        return;
      }

      await apiClient.put(`/loss/${editingItem.id}`, {
        businessId: Number(businessId),
        categoryId,
        productId,
        quantity: Number(editingItem.qty) || 1,
        amount: Number(editingItem.price) || 0,
        memo: buildLossMemo(editingItem.ingredient, editingItem.memo),
        lossDate: `${editingItem.date}T00:00:00Z`,
      });

      await fetchLedgerFactorData();
      setIsEditModalOpen(false);
      showMessage("손실 내역이 수정되었습니다.");
    } catch (e) {
      console.error(e);
      showMessage("손실 내역 수정에 실패했습니다.");
    }
  };

  const addExpenseCategoryInline = async () => {
    const value = newExpenseCategory.trim();
    if (!value) return showMessage("추가할 지출 카테고리를 입력하세요.");
    if (!businessId) return showMessage("사업장을 먼저 선택해주세요.");
    const duplicated = (expenseCategories || []).some(
      (category) =>
        (typeof category === "object"
          ? category.categoryName || category.name
          : category) === value,
    );
    if (duplicated) return showMessage("이미 등록된 지출 카테고리입니다.");

    try {
      const savedCategory = await apiClient.post("item-categories", {
        json: {
          businessId: Number(businessId),
          categoryType: "EXPENSE",
          categoryName: value,
        },
      });

      setExpenseCategories?.((prev) => [...prev, savedCategory]);
      setEditingItem((prev) => ({
        ...prev,
        category: savedCategory.categoryName,
        categoryId: savedCategory.id || savedCategory.categoryId,
      }));
      setNewExpenseCategory("");
      showMessage("새로운 지출 카테고리가 추가되었습니다.");
    } catch (error) {
      console.error("지출 카테고리 추가 실패", error);
      showMessage("지출 카테고리를 추가하지 못했습니다.");
    }
  };

  const btnStyle = {
    backgroundColor: "#8B4513",
    color: "#FFFFFF",
    padding: "0 20px",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "bold",
    fontSize: "14px",
    whiteSpace: "nowrap",
    minWidth: "80px",
    height: "38px",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
  };

  return (
    <>
      <Screen
        title={`${currentFactor === "sales" ? "매출" : currentFactor === "expense" ? "지출" : currentFactor === "loss" ? "손실" : "데이터 없음"} 상세 내역`}
        subtitle="상세 내역 관리 및 개별 항목 수정 공간입니다."
      >
        <div className="summary-cards-centered-wrapper">
          <div className="card split-summary-box left-box">
            <span className="summary-mini-label">선택한 장부 날짜</span>
            <strong className="summary-main-value">{selectedDate}</strong>
          </div>

          <div
            className={`card split-summary-box right-box ${
              currentFactor === "sales"
                ? "sales-box"
                : currentFactor === "expense"
                  ? "expense-box"
                  : "loss-box"
            }`}
          >
            <span className="summary-mini-label">해당 카테고리 총합 지표</span>

            {currentFactor === "sales" && (
              <strong className="summary-main-value sales-color">
                {detailTotalAmount.toLocaleString()}원
              </strong>
            )}
            {currentFactor === "expense" && (
              <strong className="summary-main-value expense-color">
                {detailTotalAmount.toLocaleString()}원
              </strong>
            )}
            {currentFactor === "loss" && (
              <strong className="summary-main-value loss-color">
                {detailTotalAmount.toLocaleString()}원
              </strong>
            )}
          </div>
        </div>

        {/* 매출 구역 */}
        {currentFactor === "sales" && (
          <>
            <section className="card new-design-section">
              <div className="section-heading-row">
                <button
                  className="custom-btn btn-ghost"
                  onClick={() => goLedger("ledger-sales", "매출")}
                >
                  &lt; 매출 내역으로
                </button>
                <div className="custom-button-group">
                  {isSalesSelectMode && (
                    <button
                      className="custom-btn btn-ghost"
                      onClick={() => {
                        setIsSalesSelectMode(false);
                        setSelectedSalesIds([]);
                      }}
                    >
                      취소
                    </button>
                  )}
                  <button
                    className="custom-btn btn-ghost"
                    onClick={() => handleResetAllFilters(true)}
                  >
                    검색필터 초기화
                  </button>
                  <button
                    className={`custom-btn ${isSalesSelectMode ? "btn-danger-solid" : "btn-danger-outline"}`}
                    onClick={handleSalesDeleteClick}
                  >
                    {isSalesSelectMode
                      ? `삭제 (${selectedSalesIds.length})`
                      : "선택 삭제"}
                  </button>
                </div>
              </div>

              <div className="ledger-detail-filters">
                <select
                  value={salesFilters.channel}
                  onChange={(e) =>
                    setSalesFilters({
                      ...salesFilters,
                      channel: e.target.value,
                    })
                  }
                >
                  {salesChannels.map((channel) => (
                    <option key={channel} value={channel}>
                      {channel}
                    </option>
                  ))}
                </select>

                <select
                  value={salesFilters.method}
                  onChange={(e) =>
                    setSalesFilters({ ...salesFilters, method: e.target.value })
                  }
                >
                  {salesMethods.map((method) => (
                    <option key={method} value={method}>
                      {method}
                    </option>
                  ))}
                </select>

                <select
                  value={salesFilters.category}
                  onChange={(e) =>
                    setSalesFilters({
                      ...salesFilters,
                      category: e.target.value,
                    })
                  }
                >
                  {salesCategories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <select
                  value={salesFilters.product}
                  onChange={(e) =>
                    setSalesFilters({
                      ...salesFilters,
                      product: e.target.value,
                    })
                  }
                >
                  {salesProducts.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
                <button onClick={handleApplySalesFilter} style={btnStyle}>
                  조회
                </button>
              </div>

              <div
                className="modern-list-container"
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "10px",
                }}
              >
                {displayedSales.length === 0 ? (
                  <div className="empty-list" style={{ gridColumn: "span 2" }}>
                    조회된 매출 내역이 없습니다.
                  </div>
                ) : (
                  displayedSales.slice(0, salesLimit).map((item) => {
                    const isChecked = selectedSalesIds.includes(item.id);
                    return (
                      <div
                        key={item.id}
                        className={`modern-list-item ${isSalesSelectMode ? "clickable-mode" : ""} ${isChecked ? "item-selected" : ""}`}
                        onClick={() =>
                          isSalesSelectMode && toggleSalesSelection(item.id)
                        }
                      >
                        {isSalesSelectMode && (
                          <div className="custom-checkbox-container">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              readOnly
                              className="real-hidden-checkbox"
                            />
                            <div
                              className={`custom-checkbox-ui ${isChecked ? "checked" : ""}`}
                            ></div>
                          </div>
                        )}
                        <div className="item-body">
                          <div>
                            <div className="item-main-info">
                              <span className="badge channel-badge">
                                {item.channel}
                              </span>
                              <strong className="item-title">
                                {item.name}
                              </strong>
                            </div>
                            <div className="item-subtext">
                              {item.category} · {item.method} ·{" "}
                              <span
                                className="item-price sales-color"
                                style={{ fontSize: "14px" }}
                              >
                                {item.price}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
              {displayedSales.length > salesLimit && (
                <button
                  className="custom-btn btn-ghost"
                  style={{ width: "100%", marginTop: "16px" }}
                  onClick={() => setSalesLimit((p) => p + 20)}
                >
                  더보기
                </button>
              )}
            </section>

            {/* ===================================================================================*/}

            <div
              className="ledger-factors-container"
              style={{
                padding: "24px",
                backgroundColor: "#faf9f6",
                fontFamily: "sans-serif",
                marginBottom: "20px",
              }}
            >
              {/* 상단 타이틀 영역 */}
              <div className="factors-header" style={{ marginBottom: "24px" }}>
                <h2 style={{ margin: 0, fontSize: "20px", color: "#2b2524" }}>
                  당일 매출 요인 분석 및 주문 상세
                </h2>
                <p
                  style={{
                    margin: "4px 0 0 0",
                    fontSize: "13px",
                    color: "#8c827e",
                  }}
                >
                  AI 정산 검토가 끝난 확정 매출 데이터를 기반으로 시간대 및
                  다차원 요인을 심층 분석합니다.
                </p>
              </div>

              {/* 두 카드 섹션 격자 레이아웃 */}
              <div
                className="factors-cards-grid"
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "20px",
                  marginBottom: "20px",
                }}
              >
                {/* 왼쪽 카드: 매출 요약 카드 */}
                <div
                  className="factor-summary-card"
                  style={{
                    background: "#fff",
                    border: "1px solid #eaddcf",
                    borderRadius: "12px",
                    padding: "20px",
                  }}
                >
                  <h3
                    style={{
                      margin: "0 0 16px 0",
                      fontSize: "14px",
                      color: "#544742",
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                    }}
                  >
                    🪙 확정 매출 핵심 지표
                  </h3>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: "12px",
                    }}
                  >
                    <div
                      style={{
                        background: "#faf9f7",
                        padding: "12px",
                        borderRadius: "8px",
                        border: "1px solid #f0eae4",
                      }}
                    >
                      <span style={{ fontSize: "11px", color: "#8c827e" }}>
                        총 매출액
                      </span>
                      <div
                        style={{
                          fontSize: "16px",
                          fontWeight: "bold",
                          color: "#2e7d32",
                          marginTop: "4px",
                        }}
                      >
                        {formatWon(statistics?.totalSales)}
                      </div>
                    </div>
                    <div
                      style={{
                        background: "#faf9f7",
                        padding: "12px",
                        borderRadius: "8px",
                        border: "1px solid #f0eae4",
                      }}
                    >
                      <span style={{ fontSize: "11px", color: "#8c827e" }}>
                        정상 주문건수
                      </span>
                      <div
                        style={{
                          fontSize: "16px",
                          fontWeight: "bold",
                          color: "#2b2524",
                          marginTop: "4px",
                        }}
                      >
                        {statistics?.totalOrderCount || 0}건
                      </div>
                    </div>
                    <div
                      style={{
                        background: "#faf9f7",
                        padding: "12px",
                        borderRadius: "8px",
                        border: "1px solid #f0eae4",
                      }}
                    >
                      <span style={{ fontSize: "11px", color: "#8c827e" }}>
                        주문당 평균 단가(객단가)
                      </span>
                      <div
                        style={{
                          fontSize: "16px",
                          fontWeight: "bold",
                          color: "#4e342e",
                          marginTop: "4px",
                        }}
                      >
                        {formatWon(statistics?.averageOrderPrice)}
                      </div>
                    </div>
                    <div
                      style={{
                        background: "#fff3f3",
                        padding: "12px",
                        borderRadius: "8px",
                        border: "1px solid #fde8e8",
                      }}
                    >
                      <span style={{ fontSize: "11px", color: "#c62828" }}>
                        취소/환불 내역
                      </span>
                      <div
                        style={{
                          fontSize: "16px",
                          fontWeight: "bold",
                          color: "#c62828",
                          marginTop: "4px",
                        }}
                      >
                        {statistics?.cancelCount ?? 0}건 (
                        {formatWon(statistics?.cancelAmount)})
                      </div>
                    </div>
                  </div>
                </div>

                {/* 오른쪽 카드: 요인 분석 카드 */}
                <div
                  className="factor-analysis-card"
                  style={{
                    background: "#fff",
                    border: "1px solid #eaddcf",
                    borderRadius: "12px",
                    padding: "20px",
                  }}
                >
                  <h3
                    style={{
                      margin: "0 0 14px 0",
                      fontSize: "14px",
                      color: "#544742",
                    }}
                  >
                    📈 매출 기여도 요인 분석
                  </h3>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "10px",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <span style={{ fontSize: "13px", color: "#544742" }}>
                        최고 매출 채널
                      </span>
                      <span
                        className="badge channel-badge"
                        style={{
                          padding: "4px 8px",
                          borderRadius: "4px",
                          background: "#e8f5e9",
                          color: "#2e7d32",
                          fontSize: "12px",
                          fontWeight: "bold",
                        }}
                      >
                        {topChannel
                          ? `${topChannel.name} (${formatWon(topChannel.amount)})`
                          : "-"}
                      </span>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        borderTop: "1px solid #faf9f7",
                        paddingTop: "8px",
                      }}
                    >
                      <span style={{ fontSize: "13px", color: "#544742" }}>
                        효자 카테고리
                      </span>
                      <strong style={{ fontSize: "13px", color: "#2b2524" }}>
                        {topCategory
                          ? `${topCategory.name} (${formatWon(topCategory.amount)})`
                          : "-"}
                      </strong>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        borderTop: "1px solid #faf9f7",
                        paddingTop: "8px",
                      }}
                    >
                      <span style={{ fontSize: "13px", color: "#544742" }}>
                        주요 결제 수단
                      </span>
                      <span style={{ fontSize: "13px", color: "#8c827e" }}>
                        {paymentSummaryText}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* 3. [NEW] 두 카드 섹션과 아래 검색필터/테이블 사이에 배치된 순수 CSS 시간대별 그래프 */}
              <div
                className="hourly-chart-section"
                style={{
                  background: "#fff",
                  border: "1px solid #eaddcf",
                  borderRadius: "12px",
                  padding: "20px",
                  marginBottom: "20px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "20px",
                  }}
                >
                  <div>
                    <h3
                      style={{
                        margin: 0,
                        fontSize: "14px",
                        color: "#544742",
                        fontWeight: "bold",
                      }}
                    >
                      시간대별 매출 흐름
                    </h3>
                    <p
                      style={{
                        margin: "2px 0 0 0",
                        fontSize: "12px",
                        color: "#8c827e",
                      }}
                    >
                      오늘 하루 동안의 시간 구간별 매출 집중도를 막대 그래프로
                      요약합니다.
                    </p>
                  </div>
                  <div
                    style={{
                      fontSize: "11px",
                      color: "#2e7d32",
                      fontWeight: "bold",
                      background: "#e8f5e9",
                      padding: "4px 10px",
                      borderRadius: "20px",
                    }}
                  >
                    오늘 가장 바빴던 시간: {peakHour?.name || "-"}
                  </div>
                </div>
                {/* 그래프 축 및 기둥 정렬 컨테이너 */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-around",
                    alignItems: "flex-end",
                    height: "110px",
                    padding: "0 20px",
                    borderBottom: "1px solid #eaddcf",
                    position: "relative",
                  }}
                >
                  {hourlyChartData.map((item, idx) => {
                    // 백분율 기반 동적 높이값 계산
                    const barHeight = `${(item.amount / maxAmount) * 100}%`;

                    return (
                      <div
                        key={idx}
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          width: "60px",
                          height: "100%",
                          justifyContent: "flex-end",
                          position: "relative",
                        }}
                      >
                        {/* 기둥 위 금액 표시 (0원 초과일 때만 노출) */}
                        {item.amount > 0 && (
                          <span
                            style={{
                              fontSize: "11px",
                              fontWeight: "bold",
                              color: "#4e342e",
                              marginBottom: "4px",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {item.amount.toLocaleString()}원
                          </span>
                        )}

                        {/* 순수 CSS 막대 기둥 */}
                        <div
                          style={{
                            width: "28px",
                            height: item.amount === 0 ? "3px" : barHeight,
                            background:
                              item.amount === maxAmount ? "#52b788" : "#c7e9d2", // 최고 매출 구간 강조 컬러링
                            borderRadius: "4px 4px 0 0",
                            transition: "all 0.2s ease-in-out",
                          }}
                          title={`${item.name} 구간 매출: ${item.amount.toLocaleString()}원`}
                        />

                        {/* X축 시간 라벨 */}
                        <span
                          style={{
                            fontSize: "11px",
                            color: "#8c827e",
                            position: "absolute",
                            bottom: "-22px",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {`${Number(item.name.split("-")[0])}시~${Number(item.name.split("-")[1])}시`}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <div style={{ height: "14px" }}></div>{" "}
                {/* 하단 축 라벨 공간 마진 패딩 대용 */}
              </div>
            </div>
            {/* ================================================================================================*/}

            <section className="card new-design-section">
              <div className="section-heading-row">
                <h3>상세 주문 내역</h3>
                <div className="custom-button-group">
                  {isOrderSelectMode && (
                    <button
                      className="custom-btn btn-ghost"
                      onClick={() => {
                        setIsOrderSelectMode(false);
                        setSelectedOrderIds([]);
                      }}
                    >
                      취소
                    </button>
                  )}
                  <button
                    className="custom-btn btn-ghost"
                    onClick={() => handleResetOrderFilters(true)}
                  >
                    검색필터 초기화
                  </button>
                  <button
                    className={`custom-btn ${isOrderSelectMode ? "btn-danger-solid" : "btn-danger-outline"}`}
                    onClick={handleOrderDeleteClick}
                  >
                    {isOrderSelectMode
                      ? `삭제 (${selectedOrderIds.length})`
                      : "선택 삭제"}
                  </button>
                </div>
              </div>

              <div
                className="ledger-detail-filters"
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(5, 1fr) auto",
                  gap: "8px",
                }}
              >
                <input
                  type="date"
                  value={orderFilters.date}
                  onChange={(e) =>
                    setOrderFilters({ ...orderFilters, date: e.target.value })
                  }
                />
                <select
                  value={orderFilters.channel}
                  onChange={(e) =>
                    setOrderFilters({
                      ...orderFilters,
                      channel: e.target.value,
                    })
                  }
                >
                  {salesChannels.map((channel) => (
                    <option key={channel} value={channel}>
                      {channel}
                    </option>
                  ))}
                </select>
                <select
                  value={orderFilters.method}
                  onChange={(e) =>
                    setOrderFilters({ ...orderFilters, method: e.target.value })
                  }
                >
                  {salesMethods.map((method) => (
                    <option key={method} value={method}>
                      {method}
                    </option>
                  ))}
                </select>
                <select
                  value={orderFilters.category}
                  onChange={(e) =>
                    setOrderFilters({
                      ...orderFilters,
                      category: e.target.value,
                      product: "전체 상품",
                    })
                  }
                >
                  <option value="전체 카테고리">전체 카테고리</option>
                  {salesCategories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <select
                  value={orderFilters.product}
                  onChange={(e) =>
                    setOrderFilters({
                      ...orderFilters,
                      product: e.target.value,
                    })
                  }
                >
                  {orderProducts.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
                <button
                  className="custom-btn btn-ghost"
                  onClick={handleApplyOrderFilter}
                >
                  조회
                </button>
              </div>

              <div className="order-table-container">
                <table className="order-detail-table">
                  <thead>
                    <tr>
                      {isOrderSelectMode && <th style={{ width: "30px" }}></th>}
                      <th style={{ width: "150px" }}>날짜/시간</th>
                      <th style={{ width: "90px" }}>카테고리</th>
                      <th>메뉴/옵션</th>
                      <th style={{ width: "120px" }}>결제수단</th>
                      <th style={{ width: "200px" }}>수량/금액</th>
                      <th style={{ width: "60px" }}>상태</th>
                      <th style={{ width: "150px", textAlign: "center" }}>
                        취소사유
                      </th>
                      <th style={{ width: "150px", textAlign: "center" }}>
                        메모
                      </th>
                      <th style={{ width: "80px" }}>관리</th>
                    </tr>
                  </thead>
                  <tbody>
                    {displayedOrderSales.map((item) => {
                      const isChecked = selectedOrderIds.includes(item.id);
                      return (
                        <tr
                          key={item.id}
                          className={`${isChecked ? "item-selected" : ""}`}
                        >
                          {isOrderSelectMode && (
                            <td>
                              <div
                                className="custom-checkbox-ui"
                                onClick={() => toggleOrderSelection(item.id)}
                              ></div>
                            </td>
                          )}
                          <td>{item.date}</td>
                          <td>
                            <span
                              className="badge channel-badge"
                              style={{
                                backgroundColor: "#f0eae1",
                                color: "#4a3e3d",
                              }}
                            >
                              {item.category}
                            </span>
                          </td>
                          <td>
                            {item.name}
                            <br />
                            <span style={{ fontSize: "12px", color: "#888" }}>
                              {item.option}
                            </span>
                          </td>
                          <td>{item.method}</td>
                          <td style={{ lineHeight: "1.3", padding: "8px" }}>
                            <span style={{ fontSize: "14px" }}>
                              {item.qty}개{" "}
                            </span>
                            <span
                              style={{ fontSize: "12px", color: "#837f7f" }}
                            >
                              / {Number(item.price).toLocaleString()}원
                            </span>
                            <br />
                            <strong style={{ fontSize: "15px" }}>
                              {(
                                Number(item.qty) * Number(item.price)
                              ).toLocaleString()}
                              원
                            </strong>
                          </td>
                          <td>
                            <span
                              style={{
                                fontWeight: "bold",
                                color:
                                  item.status === "취소"
                                    ? "#c62828"
                                    : "#437e43",
                              }}
                            >
                              {item.status}
                            </span>
                          </td>
                          <td
                            className="loss-color"
                            style={{ textAlign: "center" }}
                          >
                            {item.status === "취소"
                              ? item.cancelReason || "사유 미입력"
                              : "-"}
                          </td>
                          <td style={{ textAlign: "center" }}>
                            {item.memo || "-"}
                          </td>
                          <td style={{ textAlign: "right" }}>
                            <button
                              className="custom-btn btn-ghost"
                              style={{ height: "28px", fontSize: "12px" }}
                              onClick={() => handleEditItem(item)}
                            >
                              수정
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}

        {/* 지출 구역 */}
        {currentFactor === "expense" && (
          <section className="card new-design-section">
            <div className="section-heading-row">
              <button
                className="custom-btn btn-ghost"
                onClick={() => goLedger("ledger-expense", "지출")}
              >
                &lt; 지출 내역으로
              </button>
              <div className="custom-button-group">
                {isExpenseSelectMode && (
                  <button
                    className="custom-btn btn-ghost"
                    onClick={() => {
                      setIsExpenseSelectMode(false);
                      setSelectedExpenseIds([]);
                    }}
                  >
                    취소
                  </button>
                )}
                <button
                  className="custom-btn btn-ghost"
                  onClick={() => handleResetAllFilters(true)}
                >
                  검색필터 초기화
                </button>
                <button
                  className={`custom-btn ${isExpenseSelectMode ? "btn-danger-solid" : "btn-danger-outline"}`}
                  onClick={handleExpenseDeleteClick}
                >
                  {isExpenseSelectMode
                    ? `삭제 (${selectedExpenseIds.length})`
                    : "선택 삭제"}
                </button>
              </div>
            </div>

            <div className="ledger-detail-filters">
              <select
                value={expenseFilters.category}
                onChange={(e) =>
                  setExpenseFilters({
                    ...expenseFilters,
                    category: e.target.value,
                  })
                }
              >
                {expenseCategoryOptions.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              <select
                value={expenseFilters.type}
                onChange={(e) =>
                  setExpenseFilters({ ...expenseFilters, type: e.target.value })
                }
              >
                {expenseTypeOptions.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
              <button onClick={handleApplyExpenseFilter} style={btnStyle}>
                조회
              </button>
            </div>

            <div
              className="modern-list-container"
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "10px",
              }}
            >
              {displayedExpenses.length === 0 ? (
                <div className="empty-list" style={{ gridColumn: "span 2" }}>
                  조회된 지출 내역이 없습니다.
                </div>
              ) : (
                displayedExpenses.slice(0, expenseLimit).map((item) => {
                  const isChecked = selectedExpenseIds.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      className={`modern-list-item ${isExpenseSelectMode ? "clickable-mode" : ""} ${isChecked ? "item-selected" : ""}`}
                      onClick={() =>
                        isExpenseSelectMode && toggleExpenseSelection(item.id)
                      }
                    >
                      {isExpenseSelectMode && (
                        <div className="custom-checkbox-container">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            readOnly
                            className="real-hidden-checkbox"
                          />
                          <div
                            className={`custom-checkbox-ui ${isChecked ? "checked" : ""}`}
                          ></div>
                        </div>
                      )}
                      <div className="item-body">
                        <div>
                          <div className="item-main-info">
                            <span className="badge expense-badge">
                              {item.category}
                            </span>
                            <strong className="item-title">{item.memo}</strong>
                          </div>
                          <div className="item-subtext">
                            {item.type} ·{" "}
                            <span
                              className="item-price expense-color"
                              style={{ fontSize: "14px" }}
                            >
                              {item.price}
                            </span>
                          </div>
                        </div>
                        <button
                          className="custom-btn btn-ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEditItem(item);
                          }}
                        >
                          수정
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
            {displayedExpenses.length > expenseLimit && (
              <button
                className="custom-btn btn-ghost"
                style={{ width: "100%", marginTop: "16px" }}
                onClick={() => setExpenseLimit((p) => p + 20)}
              >
                더보기
              </button>
            )}
          </section>
        )}

        {/* 손실 구역 */}
        {currentFactor === "loss" && (
          <section className="card new-design-section">
            <div className="section-heading-row">
              <button
                className="custom-btn btn-ghost"
                onClick={() => goLedger("ledger-loss", "손실")}
              >
                &lt; 손실 내역으로
              </button>
              <div className="custom-button-group">
                {isLossSelectMode && (
                  <button
                    className="custom-btn btn-ghost"
                    onClick={() => {
                      setIsLossSelectMode(false);
                      setSelectedLossIds([]);
                    }}
                  >
                    취소
                  </button>
                )}
                <button
                  className="custom-btn btn-ghost"
                  onClick={() => handleResetAllFilters(true)}
                >
                  검색필터 초기화
                </button>
                <button
                  className={`custom-btn ${isLossSelectMode ? "btn-danger-solid" : "btn-danger-outline"}`}
                  onClick={handleLossDeleteClick}
                >
                  {isLossSelectMode
                    ? `삭제 (${selectedLossIds.length})`
                    : "선택 삭제"}
                </button>
              </div>
            </div>

            <div className="ledger-detail-filters">
              <select
                value={lossFilters.reasonCategory}
                onChange={(e) =>
                  setLossFilters({
                    ...lossFilters,
                    reasonCategory: e.target.value,
                  })
                }
              >
                {lossReasonCategories.map((reason) => (
                  <option key={reason} value={reason}>
                    {reason}
                  </option>
                ))}
              </select>
              <select
                value={lossFilters.productCategory}
                onChange={(e) =>
                  setLossFilters({
                    ...lossFilters,
                    productCategory: e.target.value,
                    product: "전체 상품",
                  })
                }
              >
                {lossCategories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <select
                value={lossFilters.product}
                onChange={(e) =>
                  setLossFilters({ ...lossFilters, product: e.target.value })
                }
              >
                <option value="전체 상품">전체 상품</option>
                {lossProducts.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
              <button onClick={handleApplyLossFilter} style={btnStyle}>
                조회
              </button>
            </div>

            <div className="modern-list-container">
              {displayedLosses.length === 0 ? (
                <div className="empty-list">조회된 손실 내역이 없습니다.</div>
              ) : (
                displayedLosses.slice(0, lossLimit).map((item) => {
                  const isChecked = selectedLossIds.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      className={`modern-list-item ${isLossSelectMode ? "clickable-mode" : ""} ${isChecked ? "item-selected" : ""}`}
                      onClick={() =>
                        isLossSelectMode && toggleLossSelection(item.id)
                      }
                    >
                      {isLossSelectMode && (
                        <div className="custom-checkbox-container">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            readOnly
                            className="real-hidden-checkbox"
                          />
                          <div
                            className={`custom-checkbox-ui ${isChecked ? "checked" : ""}`}
                          ></div>
                        </div>
                      )}
                      <div className="item-body">
                        <div style={{ flex: 1 }}>
                          <div className="item-main-info">
                            <span className="badge loss-badge">
                              {item.reasonCategory}
                            </span>
                            <strong className="item-title">{item.memo}</strong>
                          </div>
                          <div className="item-subtext">
                            {item.productCategory} · {item.name}
                          </div>
                        </div>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "15px",
                            marginRight: "10px",
                          }}
                        >
                          <span className="item-price loss-color">
                            {item.price}
                          </span>
                          <button
                            className="custom-btn btn-ghost"
                            onClick={() => handleEditItem(item)}
                          >
                            수정
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
            {displayedLosses.length > lossLimit && (
              <button
                className="custom-btn btn-ghost"
                style={{ width: "100%", marginTop: "16px" }}
                onClick={() => setLossLimit((p) => p + 20)}
              >
                더보기
              </button>
            )}
          </section>
        )}

        {FooterActions && (
          <FooterActions>
            <div className="factor-nav-footer-row">
              {currentFactor === "sales" && (
                <>
                  <button
                    className="custom-btn btn-ghost nav-footer-btn"
                    onClick={() => moveFactorDetail("지출")}
                  >
                    지출 상세 보기
                  </button>
                  <button
                    className="custom-btn btn-ghost nav-footer-btn"
                    onClick={() => moveFactorDetail("손실")}
                  >
                    손실 상세 보기
                  </button>
                </>
              )}
              {currentFactor === "expense" && (
                <>
                  <button
                    className="custom-btn btn-ghost nav-footer-btn"
                    onClick={() => moveFactorDetail("매출")}
                  >
                    매출 상세 보기
                  </button>
                  <button
                    className="custom-btn btn-ghost nav-footer-btn"
                    onClick={() => moveFactorDetail("손실")}
                  >
                    손실 상세 보기
                  </button>
                </>
              )}
              {currentFactor === "loss" && (
                <>
                  <button
                    className="custom-btn btn-ghost nav-footer-btn"
                    onClick={() => moveFactorDetail("매출")}
                  >
                    매출 상세 보기
                  </button>
                  <button
                    className="custom-btn btn-ghost nav-footer-btn"
                    onClick={() => moveFactorDetail("지출")}
                  >
                    지출 상세 보기
                  </button>
                </>
              )}
            </div>
          </FooterActions>
        )}

        <style>{styleMarkup}</style>
      </Screen>

      {/* [수정완료] 개별 구조 분기 형태의 공용 모달 오버레이 */}
      {isEditModalOpen && editingItem && (
        <div className="modal-overlay">
          {/* 1. 지출 수정 팝업 */}
          {editType === "expense" && (
            <div
              className="card modal-content"
              style={{ width: "520px", padding: "24px" }}
            >
              <h3>지출 내역 수정</h3>
              <div className="form-grid" style={{ marginBottom: "16px" }}>
                <div>
                  <label>지출 일자</label>
                  <input
                    type="date"
                    value={editingItem.date}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, date: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label>지출 카테고리</label>
                  <select
                    value={editingItem.category}
                    onChange={(e) =>
                      setEditingItem({
                        ...editingItem,
                        category: e.target.value,
                      })
                    }
                  >
                    {expenseCategoryOptions
                      .filter((cat) => cat !== "전체 카테고리")
                      .map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                  </select>
                </div>
                <div>
                  <label>지출 유형</label>
                  <select
                    value={editingItem.type}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, type: e.target.value })
                    }
                  >
                    {expenseTypeOptions
                      .filter((type) => type !== "전체 유형")
                      .map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                  </select>
                </div>
                <div>
                  <label>지출 금액 (원)</label>
                  <input
                    type="number"
                    min="0"
                    value={editingItem.price}
                    onChange={(e) =>
                      setEditingItem({
                        ...editingItem,
                        price: Math.max(0, parseInt(e.target.value) || 0),
                      })
                    }
                  />
                </div>
                <div style={{ gridColumn: "span 2" }}>
                  <label>상세 메모</label>
                  <input
                    type="text"
                    value={editingItem.memo || ""}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, memo: e.target.value })
                    }
                    placeholder="메모를 입력하세요"
                  />
                </div>
              </div>

              {/* 지출 카테고리 실시간 추가 동적 관리 매니저 섹션 */}
              <div
                style={{
                  borderTop: "1px dashed #e1d8c5",
                  paddingTop: "14px",
                  marginTop: "14px",
                }}
              >
                <span
                  style={{
                    fontSize: "12px",
                    fontWeight: "600",
                    color: "#5c4e4c",
                  }}
                >
                  현존 카테고리 목록
                </span>
                <div className="chip-row" style={{ margin: "8px 0" }}>
                  {expenseCategoryOptions
                    .filter((cat) => cat !== "전체 카테고리")
                    .map((cat) => (
                      <span
                        className={`chip ${editingItem.category === cat ? "active" : ""}`}
                        key={cat}
                        style={{ cursor: "pointer" }}
                        onClick={() =>
                          setEditingItem({ ...editingItem, category: cat })
                        }
                      >
                        {cat}
                      </span>
                    ))}
                </div>
                <div
                  className="inline-form"
                  style={{ display: "flex", gap: "8px" }}
                >
                  <input
                    style={{ flex: 1, height: "34px" }}
                    value={newExpenseCategory}
                    onChange={(e) => setNewExpenseCategory(e.target.value)}
                    placeholder="새 카테고리 명칭 입력"
                  />
                  <button
                    className="custom-btn btn-ghost"
                    type="button"
                    style={{ height: "34px", fontSize: "12px" }}
                    onClick={addExpenseCategoryInline}
                  >
                    카테고리 추가
                  </button>
                </div>
              </div>

              <div
                className="custom-button-group"
                style={{ marginTop: "24px", justifyContent: "flex-end" }}
              >
                <button
                  className="custom-btn btn-ghost"
                  onClick={() => setIsEditModalOpen(false)}
                >
                  취소
                </button>
                <button
                  className="custom-btn btn-danger-solid"
                  onClick={handleUpdateExpense}
                >
                  수정 완료
                </button>
              </div>
            </div>
          )}

          {/* 2. 손실 수정 팝업 */}
          {editType === "loss" && (
            <div
              className="card modal-content"
              style={{ width: "560px", padding: "24px" }}
            >
              <h3>손실 내역 수정</h3>
              <div className="form-grid" style={{ marginBottom: "16px" }}>
                <div>
                  <label>폐기일</label>
                  <input
                    type="date"
                    value={editingItem.date}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, date: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label>손실 사유 카테고리</label>
                  <select
                    value={String(editingItem.categoryId || "")}
                    onChange={(e) => {
                      const reason = lossCatalogReasons.find(
                        (item) => String(item.id) === e.target.value,
                      );
                      setEditingItem({
                        ...editingItem,
                        categoryId: reason?.id || "",
                        reasonCategory: reason?.categoryName || "",
                      });
                    }}
                  >
                    {lossCatalogReasons.map((reason) => (
                      <option key={reason.id} value={reason.id}>
                        {reason.categoryName}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label>품목 카테고리</label>
                  <select
                    value={editingItem.productCategory}
                    onChange={(e) => {
                      const cat = e.target.value;
                      const firstProduct = getLossProductsByCategory(cat)[0];
                      setEditingItem({
                        ...editingItem,
                        productCategory: cat,
                        productId: firstProduct?.id || "",
                        name: firstProduct?.productName || "",
                      });
                    }}
                  >
                    {lossEditProductCategories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label>품목명 (품목 카테고리와 동적 매칭)</label>
                  <select
                    value={String(editingItem.productId || "")}
                    onChange={(e) => {
                      const product = lossCatalogProducts.find(
                        (item) => String(item.id) === e.target.value,
                      );
                      setEditingItem({
                        ...editingItem,
                        productId: product?.id || "",
                        productCategory: product?.categoryName || "",
                        name: product?.productName || "",
                      });
                    }}
                  >
                    {getLossProductsByCategory(editingItem.productCategory).map(
                      (product) => (
                        <option key={product.id} value={product.id}>
                          {product.productName}
                        </option>
                      ),
                    )}
                  </select>
                </div>
                <div style={{ gridColumn: "span 2" }}>
                  <label>품목 재료</label>
                  <input
                    type="text"
                    value={editingItem.ingredient || ""}
                    onChange={(e) =>
                      setEditingItem({
                        ...editingItem,
                        ingredient: e.target.value,
                      })
                    }
                    placeholder="재료명을 입력하세요"
                  />
                </div>
                <div>
                  <label>품목 수량</label>
                  <input
                    type="number"
                    min="1"
                    value={editingItem.qty}
                    onChange={(e) =>
                      setEditingItem({
                        ...editingItem,
                        qty: Math.max(1, parseInt(e.target.value) || 1),
                      })
                    }
                  />
                </div>
                <div>
                  <label>손실 합계 금액</label>
                  <input
                    type="number"
                    min="0"
                    value={editingItem.price}
                    onChange={(e) =>
                      setEditingItem({
                        ...editingItem,
                        price: Math.max(0, parseInt(e.target.value) || 0),
                      })
                    }
                  />
                </div>
                <div style={{ gridColumn: "span 2" }}>
                  <label>손실 메모</label>
                  <input
                    type="text"
                    value={editingItem.memo || ""}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, memo: e.target.value })
                    }
                    placeholder="상세 메모"
                  />
                </div>
              </div>

              <div
                className="custom-button-group"
                style={{ marginTop: "24px", justifyContent: "flex-end" }}
              >
                <button
                  className="custom-btn btn-ghost"
                  onClick={() => setIsEditModalOpen(false)}
                >
                  취소
                </button>
                <button
                  className="custom-btn btn-danger-solid"
                  style={{ backgroundColor: "#e65100", border: "none" }}
                  onClick={handleUpdateLoss}
                >
                  수정 완료
                </button>
              </div>
            </div>
          )}

          {/* 3. 매출 주문 내역 수정 팝업 */}
          {editType === "sales" && (
            <div className="card modal-content" style={{ width: "500px" }}>
              <h3>주문 내역 수정</h3>
              <div className="form-grid">
                <div>
                  <label>날짜/시간</label>
                  <input
                    type="datetime-local"
                    value={toDateTimeLocalValue(editingItem.orderPeriod)}
                    onChange={(e) => {
                      const orderPeriod = e.target.value
                        ? new Date(`${e.target.value}:00+09:00`).toISOString()
                        : editingItem.orderPeriod;
                      setEditingItem({
                        ...editingItem,
                        orderPeriod,
                        date: formatDateTime(orderPeriod),
                      });
                    }}
                  />
                </div>
                <div>
                  <label>카테고리</label>
                  <select
                    value={editingItem.category}
                    onChange={(e) => {
                      const category = e.target.value;
                      const firstProduct = getSaleEditProducts(category)[0];
                      setEditingItem({
                        ...editingItem,
                        category,
                        productId: firstProduct?.id || "",
                        name: firstProduct?.productName || "",
                        price: Number(firstProduct?.price) || 0,
                      });
                    }}
                  >
                    {saleEditCategories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label>상품명</label>
                  <select
                    value={String(editingItem.productId || "")}
                    onChange={(e) => {
                      const product = saleCatalogProducts.find(
                        (item) => String(item.id) === e.target.value,
                      );
                      setEditingItem({
                        ...editingItem,
                        productId: product?.id || "",
                        name: product?.productName || "",
                        category: product?.categoryName || "",
                        price: Number(product?.price) || 0,
                      });
                    }}
                  >
                    {getSaleEditProducts(editingItem.category).map(
                      (product) => (
                        <option key={product.id} value={product.id}>
                          {product.productName}
                        </option>
                      ),
                    )}
                  </select>
                </div>
                <div>
                  <label>결제수단</label>
                  <select
                    value={editingItem.method}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, method: e.target.value })
                    }
                  >
                    {salesMethods
                      .filter((method) => method !== "전체 결제수단")
                      .map((method) => (
                        <option key={method} value={method}>
                          {method}
                        </option>
                      ))}
                  </select>
                </div>
                <div>
                  <label>수량</label>
                  <input
                    type="number"
                    value={editingItem.qty}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, qty: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label>금액</label>
                  <input
                    type="text"
                    value={editingItem.price}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, price: e.target.value })
                    }
                  />
                </div>
                <div style={{ gridColumn: "span 2" }}>
                  <label>옵션/사이드</label>
                  <input
                    value={editingItem.option}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, option: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label>상태</label>
                  <select
                    value={editingItem.status}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, status: e.target.value })
                    }
                  >
                    <option value="정상">정상</option>
                    <option value="취소">취소</option>
                  </select>
                </div>
                {editingItem.status === "취소" && (
                  <div style={{ gridColumn: "span 2" }}>
                    <label>취소 사유</label>
                    <input
                      value={editingItem.cancelReason || ""}
                      onChange={(e) =>
                        setEditingItem({
                          ...editingItem,
                          cancelReason: e.target.value,
                        })
                      }
                      placeholder="취소 사유를 입력하세요"
                    />
                  </div>
                )}
                <div style={{ gridColumn: "span 2" }}>
                  <label>메모</label>
                  <input
                    value={editingItem.memo || ""}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, memo: e.target.value })
                    }
                    placeholder="메모를 입력하세요"
                  />
                </div>
              </div>

              <div
                className="custom-button-group"
                style={{ marginTop: "20px", justifyContent: "flex-end" }}
              >
                <button
                  className="custom-btn btn-ghost"
                  onClick={() => setIsEditModalOpen(false)}
                >
                  취소
                </button>
                <button
                  className="custom-btn btn-danger-solid"
                  onClick={handleUpdateOrder}
                >
                  저장하기
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}

const styleMarkup = `
  /* ⭐️ 공용: 상단 2개 분할형 박스 중앙 집중 레이아웃 패키지 */
  .summary-cards-centered-wrapper {
    display: flex !important;
    justify-content: center !important;
    align-items: center !important;
    gap: 18px !important;
    width: 100% !important;
    max-width: 720px !important;
    margin: 0 auto 24px auto !important;
    box-sizing: border-box !important;
  }

  .split-summary-box {
    flex: 1 !important;
    display: flex !important;
    flex-direction: column !important;
    justify-content: center !important;
    align-items: center !important;
    padding: 22px 18px !important;
    border-radius: 12px !important;
    background: #ffffff !important;
    box-shadow: 0 4px 10px rgba(0,0,0,0.02) !important;
    border: 1px solid #e1d8c5 !important;
    text-align: center !important;
  }

  .left-box { border-left: 5px solid #8B4513 !important; }
.split-summary-box.right-box.sales-box { 
    border-left: 5px solid #2e7d32 !important; /* 매출일 때 녹색 포인트 */
  }
  .split-summary-box.right-box.expense-box { 
    border-left: 5px solid #c62828 !important; /* 지출일 때 빨간색 포인트 */
  }
  .split-summary-box.right-box.loss-box { 
    border-left: 5px solid #e65100 !important; /* 손실일 때 주황색 포인트 */
  }

  .summary-mini-label { font-size: 12px !important; color: #8c827e !important; margin-bottom: 4px !important; font-weight: 500 !important; }
  .summary-main-value { font-size: 24px !important; color: #2b2524 !important; font-weight: 800 !important; letter-spacing: -0.5px !important; }

  .summary-sub-row {
    display: flex !important;
    justify-content: center !important;
    align-items: center !important;
    gap: 8px !important;
    border-top: 1px dashed #f2ede6 !important;
    width: 100% !important;
    padding-top: 10px !important;
    margin-top: 10px !important;
    font-size: 13px !important;
  }
  .sub-label { color: #706561 !important; }
  .sub-value { font-weight: 700 !important; }

  .section-heading-row { display: flex !important; justify-content: space-between !important; align-items: center !important; height: 42px !important; margin-bottom: 20px !important; }
  .custom-button-group { display: flex !important; gap: 8px !important; align-items: center !important; }
  .ledger-detail-filters { display: flex; gap: 8px; margin-bottom: 16px; flex-wrap: nowrap; align-items: center; width: 100%; }
  .ledger-detail-filters select { flex: 1; min-width: 100px; height: 38px; border: 1px solid #e1d8c5; border-radius: 6px; padding: 0 10px; background-color: #fff; font-size: 14px; }
  
  .custom-btn { height: 36px !important; padding: 0 16px !important; font-size: 14px !important; font-weight: 600 !important; border-radius: 6px !important; box-sizing: border-box !important; display: inline-flex !important; align-items: center !important; justify-content: center !important; cursor: pointer !important; transition: all 0.2s ease; border: 1px solid transparent; }
  .btn-ghost { background-color: #f7f5f0 !important; border: 1px solid #e1d8c5 !important; color: #4a3e3d !important; }
  .btn-danger-outline { background-color: #ffffff !important; border: 1px solid #d9534f !important; color: #d9534f !important; }
  .btn-danger-solid { background-color: #d9534f !important; color: #ffffff !important; }
  
  .factor-nav-footer-row { display: flex !important; gap: 12px !important; width: 100% !important; justify-content: flex-end !important; }
  .nav-footer-btn { min-width: 130px !important; height: 40px !important; font-size: 14px !important; background-color: #fcfbfa !important; border-color: #dcd3c1 !important; color: #5c4e4c !important; }

  .modern-list-container { display: flex; flex-direction: column; gap: 10px; margin-top: 16px; }
  .modern-list-item { display: flex; align-items: center; padding: 14px 18px; background-color: #fdfcfb; border: 1px solid #f0eae1; border-radius: 10px; transition: all 0.2s ease; box-sizing: border-box; }
  .modern-list-item.clickable-mode { cursor: pointer; }
  .modern-list-item.item-selected { background-color: #fff5f5 !important; border-color: #ffcccc !important; }
  .item-body { display: flex; justify-content: space-between; align-items: center; flex: 1; }
  .item-main-info { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
  .item-title { font-size: 15px; color: #2b2524; font-weight: 600; }
  .item-subtext { font-size: 13px; color: #8c827e; }
  .item-price { font-size: 16px; font-weight: 700; }

  .order-table-container { width: 100%; overflow-x: auto; margin-top: 10px; }
  .order-detail-table { width: 100%; border-collapse: collapse; font-size: 13px; }
  .order-detail-table th { background: #f7f5f0; padding: 10px; border-bottom: 2px solid #e1d8c5; text-align: left; }
  .order-detail-table td { padding: 12px 10px; border-bottom: 1px solid #f0eae1; vertical-align: top; }
  .order-detail-table tr:hover { background: #fdfcfb; }
  .order-detail-table tr { cursor: default; }
.order-detail-table tr.clickable-mode { cursor: pointer; }
.order-detail-table tr.item-selected { background-color: #fff5f5 !important; }

.form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.form-grid label {
  display: block;
  font-size: 12px;
  color: #5c4e4c;
  margin-bottom: 4px;
  border: none !important;
}
.modal-content input, .modal-content select {
  width: 100%;
  padding: 8px;
  border-radius: 4px; /* 전체적인 통일감을 위해 팝업 내부 요소는 4px 정도로 유지 */
  box-sizing: border-box;
}
.modal-content h3 {
  margin-top: 0;
  padding-bottom: 15px;
  border-bottom: 1px solid #e1d8c5;
  border-radius: 0 !important; /* radius 제거 */
}
.modal-overlay { position: fixed; top:0; left:0; right:0; bottom:0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }


  .sales-color { color: #2e7d32 !important; }
  .expense-color { color: #c62828 !important; } 
  .loss-color { color: #e65100 !important; } 
  .profit-color { color: #1565c0 !important; }

  .badge { padding: 3px 8px; border-radius: 4px; font-size: 11px; font-weight: bold; }
  .channel-badge { background-color: #e8f5e9; color: #2e7d32; }
  .expense-badge { background-color: #ffebee; color: #c62828; }
  .loss-badge { background-color: #fff3e0; color: #e65100; } 
  .empty-list { text-align: center; padding: 30px 0; color: #a19794; font-size: 14px; }
  .custom-checkbox-container { position: relative; width: 20px; height: 20px; margin-right: 14px; display: flex; align-items: center; justify-content: center; }
  .real-hidden-checkbox { position: absolute; width: 100% !important; height: 100% !important; opacity: 0 !important; margin: 0 !important; z-index: 2; outline: none !important; border: none !important; }
  .custom-checkbox-ui { width: 18px; height: 18px; border: 2px solid #c8beaa; border-radius: 4px; background-color: #ffffff; box-sizing: border-box; transition: all 0.15s ease; z-index: 1; }
  .custom-checkbox-ui.checked { background-color: #d9534f; border-color: #d9534f; position: relative; }
  .custom-checkbox-ui.checked::after { content: ''; position: absolute; left: 4px; top: 1px; width: 4px; height: 7px; border: solid white; border-width: 0 2px 2px 0; transform: rotate(45deg); }
`;
