import { useEffect, useMemo, useRef, useState } from "react";
import { apiClient } from "../../common/apiClient.js";
import { getTodayDateInput } from "../../common/dateRangeUtils.js";
import {
  MISSING_SALES_BUSINESS_ID_MESSAGE,
  resolveSalesBusinessId,
} from "./salesInputApi.js";

const TIME_OPTIONS = Array.from({ length: 48 }, (_, index) => {
  const hour = String(Math.floor(index / 2)).padStart(2, "0");
  const minute = index % 2 === 0 ? "00" : "30";
  return `${hour}:${minute}`;
});

const CHANNEL_OPTIONS = [
  "오프라인",
  "어플리케이션",
  "POS",
  "기타(스마트스토어, 네이버예약 등)",
];

const getResponseData = (response) => {
  if (Array.isArray(response)) {
    return response;
  }

  if (Array.isArray(response?.data)) {
    return response.data;
  }

  return [];
};

const getProductPrice = (product) =>
  Math.max(0, Number(product?.price ?? product?.productPrice ?? 0) || 0);

const getProductName = (product) =>
  product?.productName ?? product?.name ?? "";

const getCategoryName = (product) =>
  product?.categoryName ?? product?.productCategoryName ?? "";

const getOptionSignature = (options = []) =>
  options
    .map((option) => ({
      name: String(option.name || "").trim().toLowerCase(),
      unitPrice: Math.max(0, Number(option.unitPrice) || 0),
      quantity: Math.max(1, Number(option.quantity) || 1),
    }))
    .sort((left, right) =>
      `${left.name}\u0000${left.unitPrice}\u0000${left.quantity}`.localeCompare(
        `${right.name}\u0000${right.unitPrice}\u0000${right.quantity}`,
      ),
    )
    .map((option) => `${option.name}\u0000${option.unitPrice}\u0000${option.quantity}`)
    .join("\u0001");

export default function SalesInputScreen({ ctx }) {
  const {
    Screen,
    goLedger,
    page,
    setLedgerEntries,
    setSelectedLedgerId,
    showMessage,
  } = ctx;

  const [salesDate, setSalesDate] = useState(() => getTodayDateInput());
  const [selectedTime, setSelectedTime] = useState("00:00");
  const [salesChannel, setSalesChannel] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [memo, setMemo] = useState("");

  const [optionName, setOptionName] = useState("");
  const [optionPrice, setOptionPrice] = useState(0);
  const [optionItems, setOptionItems] = useState([]);

  const [products, setProducts] = useState([]);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [mainItems, setMainItems] = useState([]);

  const [addonProductId, setAddonProductId] = useState("");
  const [addonQuantity, setAddonQuantity] = useState(1);
  const [addonUnitPriceOverride, setAddonUnitPriceOverride] = useState(null);
  const [addonItems, setAddonItems] = useState([]);
  const [pendingOrders, setPendingOrders] = useState([]);

  const directEntrySeq = useRef(0);

  const selectedProduct = useMemo(
    () =>
      products.find(
        (product) => String(product.id) === String(selectedProductId),
      ) ?? null,
    [products, selectedProductId],
  );

  const selectedAddonProduct = useMemo(
    () =>
      products.find(
        (product) => String(product.id) === String(addonProductId),
      ) ?? null,
    [products, addonProductId],
  );
  const addonUnitPrice =
    addonUnitPriceOverride ?? getProductPrice(selectedAddonProduct);

  const mainUnitPrice = getProductPrice(selectedProduct);
  const normalizedQuantity = Math.max(1, Number(quantity) || 1);

  const optionUnitTotal = useMemo(
    () =>
      optionItems.reduce(
        (sum, item) =>
          sum + Math.max(0, Number(item.unitPrice) || 0) * item.quantity,
        0,
      ),
    [optionItems],
  );

  const optionTotalAmount = optionUnitTotal * normalizedQuantity;
  const baseProductAmount = mainUnitPrice * normalizedQuantity;
  const mainSalesAmount = baseProductAmount + optionTotalAmount;

  const mainItemsTotal = useMemo(
    () => mainItems.reduce((sum, item) => sum + item.amount, 0),
    [mainItems],
  );
  const savedMainBaseTotal = useMemo(
    () => mainItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [mainItems],
  );
  const savedMainOptionTotal = mainItemsTotal - savedMainBaseTotal;

  const addonTotalAmount = useMemo(
    () =>
      addonItems.reduce(
        (sum, item) => sum + Math.max(0, Number(item.amount) || 0),
        0,
      ),
    [addonItems],
  );

  const totalSalesAmount = mainItemsTotal + addonTotalAmount;

  useEffect(() => {
    const businessId = resolveSalesBusinessId(ctx);

    if (!businessId) {
      const timer = window.setTimeout(() => {
        setProducts([]);
        setSelectedProductId("");
        setAddonProductId("");
        setAddonUnitPriceOverride(null);
      }, 0);
      return () => window.clearTimeout(timer);
    }

    const fetchProducts = async () => {
      try {
        const response = await apiClient.get(
          `/product?businessId=${encodeURIComponent(businessId)}`,
        );
        const productList = getResponseData(response);

        setProducts(productList);
        setAddonUnitPriceOverride(null);

        if (productList.length === 0) {
          setSelectedProductId("");
          setAddonProductId("");
          return;
        }

        setSelectedProductId((currentId) => {
          const stillExists = productList.some(
            (product) => String(product.id) === String(currentId),
          );
          return stillExists ? currentId : String(productList[0].id);
        });

        setAddonProductId((currentId) => {
          const stillExists = productList.some(
            (product) => String(product.id) === String(currentId),
          );
          return stillExists ? currentId : String(productList[0].id);
        });
      } catch (error) {
        console.error("상품 목록 조회 실패:", error);
        setProducts([]);
        setSelectedProductId("");
        setAddonProductId("");
        setAddonUnitPriceOverride(null);
        showMessage("상품 목록을 불러오지 못했습니다.");
      }
    };

    fetchProducts();
  }, [ctx, showMessage]);

  const handleProductChange = (event) => {
    setSelectedProductId(event.target.value);
  };

  const handleAddonProductChange = (event) => {
    const productId = event.target.value;
    setAddonProductId(productId);
    setAddonUnitPriceOverride(null);
  };

  const handleAddOptionItem = () => {
    const trimmedName = optionName.trim();

    if (!trimmedName) {
      showMessage("옵션명을 입력해주세요.");
      return;
    }

    const nextUnitPrice = Math.max(0, Number(optionPrice) || 0);

    setOptionItems((previousItems) => {
      const existingItem = previousItems.find(
        (item) =>
          item.name.toLowerCase() === trimmedName.toLowerCase() &&
          item.unitPrice === nextUnitPrice,
      );

      if (existingItem) {
        return previousItems.map((item) =>
          item.id === existingItem.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }

      return [
        ...previousItems,
        {
          id: `OPTION-${Date.now()}`,
          name: trimmedName,
          unitPrice: nextUnitPrice,
          quantity: 1,
        },
      ];
    });

    setOptionName("");
    setOptionPrice(0);
  };

  const handleRemoveOptionItem = (optionId) => {
    setOptionItems((previousItems) =>
      previousItems.filter((item) => item.id !== optionId),
    );
  };

  const handleAddMainItem = () => {
    if (!selectedProduct) {
      showMessage("판매 상품을 선택해주세요.");
      return;
    }
    const nextOptions = optionItems.map((item) => ({ ...item }));
    const nextOptionSignature = getOptionSignature(nextOptions);

    setMainItems((current) => {
      const existingItem = current.find(
        (item) =>
          String(item.productId) === String(selectedProduct.id) &&
          item.unitPrice === mainUnitPrice &&
          getOptionSignature(item.options) === nextOptionSignature,
      );

      if (existingItem) {
        return current.map((item) =>
          item.id === existingItem.id
            ? {
                ...item,
                quantity: item.quantity + normalizedQuantity,
                amount: item.amount + mainSalesAmount,
              }
            : item,
        );
      }

      directEntrySeq.current += 1;
      return [
        ...current,
        {
          id: `MAIN-${selectedProduct.id}-${directEntrySeq.current}`,
          productId: selectedProduct.id,
          category: getCategoryName(selectedProduct),
          productName: getProductName(selectedProduct),
          unitPrice: mainUnitPrice,
          quantity: normalizedQuantity,
          options: nextOptions,
          amount: mainSalesAmount,
        },
      ];
    });
    setQuantity(1);
    setOptionItems([]);
    showMessage("상품 구성을 주문에 추가했습니다.");
  };

  const handleAddAddonItem = () => {
    if (!selectedAddonProduct) {
      showMessage("추가메뉴 상품을 선택해주세요.");
      return;
    }

    const nextQuantity = Math.max(1, Number(addonQuantity) || 1);
    const unitPrice = Math.max(0, Number(addonUnitPrice) || 0);
    const productId = selectedAddonProduct.id;

    setAddonItems((previousItems) => {
      const existingItem = previousItems.find(
        (item) => String(item.productId) === String(productId) && item.unitPrice === unitPrice,
      );

      if (existingItem) {
        return previousItems.map((item) => {
          if (String(item.productId) !== String(productId) || item.unitPrice !== unitPrice) {
            return item;
          }

          const mergedQuantity = item.quantity + nextQuantity;

          return {
            ...item,
            quantity: mergedQuantity,
            amount: item.unitPrice * mergedQuantity,
          };
        });
      }

      return [
        ...previousItems,
        {
          id: `ADDON-${productId}-${Date.now()}`,
          productId,
          category: getCategoryName(selectedAddonProduct),
          productName: getProductName(selectedAddonProduct),
          unitPrice,
          quantity: nextQuantity,
          amount: unitPrice * nextQuantity,
        },
      ];
    });

    setAddonQuantity(1);
  };

  const handleRemoveAddonItem = (itemId) => {
    setAddonItems((previousItems) =>
      previousItems.filter((item) => item.id !== itemId),
    );
  };

  const validateDirectInput = () => {
    if (!resolveSalesBusinessId(ctx)) {
      showMessage(MISSING_SALES_BUSINESS_ID_MESSAGE);
      return false;
    }

    if (!mainItems.length) {
      showMessage("상품 구성을 하나 이상 주문에 추가해주세요.");
      return false;
    }

    if (!salesChannel) {
      showMessage("판매 채널을 선택해주세요.");
      return false;
    }

    if (!paymentMethod) {
      showMessage("결제 방식을 선택해주세요.");
      return false;
    }

    return true;
  };

  const handleAddOrder = () => {
    if (!validateDirectInput()) {
      return;
    }

    directEntrySeq.current += 1;
    const manualTransactionId = `MANUAL-${salesDate.replaceAll(
        "-",
        "",
      )}-${Date.now()}-${directEntrySeq.current}`;

    const orderPeriod = new Date(
      `${salesDate}T${selectedTime}:00+09:00`,
    ).toISOString();

    const mainSalesItems = mainItems.map((item) => ({
      productId: item.productId,
      category: item.category,
      productName: item.productName,
      sort: "PRODUCT",
      orderCount: item.quantity,
      menuOptions: item.options.map((option) => {
        const quantityLabel = option.quantity > 1 ? ` x${option.quantity}` : "";
        return `${option.name}(+${option.unitPrice.toLocaleString()}원${quantityLabel})`;
      }).join("|"),
      memo: memo.trim(),
      unitPrice: item.unitPrice,
      amount: item.amount,
    }));

    const addonSalesItems = addonItems.map((item) => ({
      productId: item.productId,
      category: item.category,
      productName: item.productName,
      sort: "ADDON_PRODUCT",
      orderCount: item.quantity,
      menuOptions: "",
      memo: "",
      unitPrice: item.unitPrice,
      amount: item.amount,
    }));

    const payload = {
      sourceType: "MANUAL",
      sourceTransactionId: manualTransactionId,
      orderPeriod,
      salesChannel,
      paymentMethod,
      paidAmount: totalSalesAmount,
      canceledAt: null,
      canceledReason: null,
      memo: memo.trim(),
      items: [...mainSalesItems, ...addonSalesItems],
      adjustments: [],
    };

    setPendingOrders((current) => [
      ...current,
      {
        key: manualTransactionId,
        payload,
        date: salesDate,
        time: selectedTime,
        mainItems: mainItems.map((item) => ({ ...item, options: item.options.map((option) => ({ ...option })) })),
        category: mainItems[0]?.category || "",
        addons: addonItems.map((item) => ({ ...item })),
        amount: totalSalesAmount,
      },
    ]);
    setOptionItems([]);
    setMainItems([]);
    setAddonItems([]);
    setQuantity(1);
    setMemo("");
    showMessage("매출 주문 목록에 추가했습니다.");
  };

  const handleSaveOrders = async () => {
    if (!pendingOrders.length) {
      return showMessage("먼저 매출 주문을 목록에 추가해주세요.");
    }
    try {
      await apiClient.post("sales/batch", pendingOrders.map((order) => order.payload), {
        params: { businessId: resolveSalesBusinessId(ctx) },
      });

      if (typeof setLedgerEntries === "function") {
        setLedgerEntries((previousEntries) => [
          ...pendingOrders.map((order) => ({
            id: `LED-${order.key}`,
            date: order.date,
            type: "매출",
            category: order.category,
            amount: order.amount,
            memo: `[${order.time} | ${order.payload.salesChannel} | ${order.payload.paymentMethod}] ${order.mainItems.map((item) => `${item.productName} ${item.quantity}개`).join(", ")}`,
            source: "직접 입력",
          })),
          ...previousEntries,
        ]);
      }
      if (typeof setSelectedLedgerId === "function") {
        setSelectedLedgerId(`LED-${pendingOrders[0].key}`);
      }
      showMessage(`${pendingOrders.length}건의 매출 주문이 저장되었습니다.`);
      goLedger("ledger-sales", "매출");
    } catch (error) {
        const serverMessage =
          error?.response?.data?.message ||
          error?.response?.data ||
          error?.data?.message ||
          error?.data ||
          "";

        console.error("매출 저장 실패 전체 오류:", error);
        console.error("HTTP 상태:", error?.response?.status);
        console.error("HTTP 상태문구:", error?.response?.statusText);
        console.error("오류 메시지:", error?.message);
        console.error("오류 이름:", error?.name);
        console.error("서버 응답 메시지:", serverMessage);
        console.error("전송 payload:", pendingOrders.map((order) => order.payload));

        showMessage(
          typeof serverMessage === "string" && serverMessage.trim()
            ? serverMessage
            : error?.message || "매출 저장 중 오류가 발생하였습니다.",
        );
    }
  };

  if (!page.includes("sales-input")) {
    return null;
  }

  return (
    <>
      <Screen
          title="매출 직접 입력"
          subtitle="등록된 상품을 선택하여 매출 내역을 저장합니다."
        >
          <div className="expense-style-form-container">
            <section className="card form-block-card">
              <div className="section-heading-row simple">
                <h3>매출 세부 항목 입력</h3>
              </div>

              <div className="input-grid-two-column">
                <div className="form-control-group">
                  <label>판매 일자</label>
                  <input
                    type="date"
                    value={salesDate}
                    onChange={(event) => setSalesDate(event.target.value)}
                  />
                </div>

                <div className="form-control-group">
                  <label>상품 판매 시간대</label>
                  <select
                    value={selectedTime}
                    onChange={(event) => setSelectedTime(event.target.value)}
                  >
                    {TIME_OPTIONS.map((time) => (
                      <option key={time} value={time}>
                        {time}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="input-grid-two-column">
                <div className="form-control-group">
                  <label>판매 채널</label>
                  <select
                    value={salesChannel}
                    onChange={(event) => setSalesChannel(event.target.value)}
                  >
                    <option value="">판매 채널 선택</option>
                    {CHANNEL_OPTIONS.map((channel) => (
                      <option key={channel} value={channel}>
                        {channel}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-control-group">
                  <label>상품 결제 방식</label>
                  <div className="custom-radio-row">
                    {["현금", "카드", "기타"].map((method) => (
                      <label
                        key={method}
                        className={`radio-chip-label ${
                          paymentMethod === method ? "active" : ""
                        }`}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          value={method}
                          checked={paymentMethod === method}
                          onChange={() => setPaymentMethod(method)}
                        />
                        {method}
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="input-grid-two-column">
                <div className="form-control-group">
                  <label>판매 상품</label>
                  <select
                    value={selectedProductId}
                    onChange={handleProductChange}
                    disabled={products.length === 0}
                  >
                    {products.length === 0 ? (
                      <option value="">등록된 상품이 없습니다.</option>
                    ) : (
                      products.map((product) => (
                        <option key={product.id} value={product.id}>
                          [{getCategoryName(product)}] {getProductName(product)}
                        </option>
                      ))
                    )}
                  </select>
                </div>

                <div className="form-control-group">
                  <label>상품 판매 수량</label>
                  <input
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(event) =>
                      setQuantity(Math.max(1, Number(event.target.value) || 1))
                    }
                  />
                </div>
              </div>

              <div className="input-grid-two-column">
                <div className="form-control-group">
                  <label>상품 단가</label>
                  <div className="highlight-amount-box">
                    {mainUnitPrice.toLocaleString()}원
                  </div>
                </div>

                <div className="form-control-group">
                  <label>메인 상품 합계</label>
                  <div className="highlight-amount-box">
                    {mainSalesAmount.toLocaleString()}원
                  </div>
                </div>
              </div>

              <div className="input-grid-two-column">
                <div className="form-control-group">
                  <label>옵션명</label>
                  <input
                    type="text"
                    placeholder="예: 샷추가"
                    value={optionName}
                    onChange={(event) => setOptionName(event.target.value)}
                  />
                </div>

                <div className="form-control-group">
                  <label>옵션 단가</label>
                  <input
                    type="number"
                    min="0"
                    value={optionPrice}
                    onChange={(event) =>
                      setOptionPrice(
                        Math.max(0, Number(event.target.value) || 0),
                      )
                    }
                  />
                </div>
              </div>

              <div className="form-action-button-row center-aligned">
                <button
                  type="button"
                  className="btn-unified btn-green-action"
                  onClick={handleAddOptionItem}
                >
                  옵션 목록에 추가
                </button>
              </div>

              {optionItems.length > 0 && (
                <div className="responsive-data-table" style={{ marginTop: 20 }}>
                  <div
                    className="data-row table-head-row"
                    style={{
                      gridTemplateColumns: "2fr 1fr 1fr 1fr",
                    }}
                  >
                    <span>옵션명</span>
                    <span>단가</span>
                    <span>적용 수량</span>
                    <span style={{ textAlign: "center" }}>작업</span>
                  </div>

                  {optionItems.map((item) => (
                    <div
                      className="data-row table-item-row"
                      key={item.id}
                      style={{
                        gridTemplateColumns: "2fr 1fr 1fr 1fr",
                      }}
                    >
                      <span className="product-name-txt">{item.name}</span>
                      <span>{item.unitPrice.toLocaleString()}원</span>
                      <span>{item.quantity}회</span>
                      <span style={{ display: "flex", justifyContent: "center" }}>
                        <button
                          type="button"
                          className="btn-table-delete"
                          onClick={() => handleRemoveOptionItem(item.id)}
                        >
                          삭제
                        </button>
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <div className="input-grid-two-column" style={{ marginTop: 20 }}>
                <div className="form-control-group">
                  <label>옵션 합계</label>
                  <div className="highlight-amount-box">
                    {optionTotalAmount.toLocaleString()}원
                  </div>
                </div>

                <div className="form-control-group">
                  <label>메모</label>
                  <input
                    type="text"
                    placeholder="예: 단체 주문 혹은 특이사항"
                    value={memo}
                    onChange={(event) => setMemo(event.target.value)}
                  />
                </div>
              </div>

              <div className="form-action-button-row">
                <button type="button" className="btn-unified btn-brown-primary" onClick={handleAddMainItem} disabled={!selectedProduct}>
                  현재 상품 구성을 주문에 추가
                </button>
              </div>

              {mainItems.length > 0 && (
                <div className="configured-main-list">
                  <h4>주문에 담긴 상품</h4>
                  {mainItems.map((item, index) => (
                    <div className="configured-main-item" key={item.id}>
                      <div><b>{index + 1}. {item.productName} × {item.quantity}</b><span>{item.amount.toLocaleString()}원</span></div>
                      {item.options.length > 0 && <div className="configured-options">{item.options.map((option) => <em key={option.id}>{option.name} × {option.quantity}</em>)}</div>}
                      <button type="button" className="btn-table-delete" onClick={() => setMainItems((current) => current.filter((row) => row.id !== item.id))}>삭제</button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="card form-block-card">
              <div className="section-heading-row simple">
                <h3>추가메뉴 입력</h3>
              </div>

              <div className="input-grid-two-column">
                <div className="form-control-group">
                  <label>추가메뉴 상품</label>
                  <select
                    value={addonProductId}
                    onChange={handleAddonProductChange}
                    disabled={products.length === 0}
                  >
                    {products.length === 0 ? (
                      <option value="">등록된 상품이 없습니다.</option>
                    ) : (
                      products.map((product) => (
                        <option key={product.id} value={product.id}>
                          [{getCategoryName(product)}] {getProductName(product)}
                        </option>
                      ))
                    )}
                  </select>
                </div>

                <div className="form-control-group">
                  <label>추가메뉴 수량</label>
                  <input
                    type="number"
                    min="1"
                    value={addonQuantity}
                    onChange={(event) =>
                      setAddonQuantity(
                        Math.max(1, Number(event.target.value) || 1),
                      )
                    }
                  />
                </div>
              </div>

              <div className="input-grid-two-column">
                <div className="form-control-group">
                  <label>추가메뉴 적용 단가 (변경 가능)</label>
                  <input type="number" min="0" value={addonUnitPrice} onChange={(event) => setAddonUnitPriceOverride(Math.max(0, Number(event.target.value) || 0))} />
                </div>

                <div className="form-control-group">
                  <label>추가메뉴 누적 합계</label>
                  <div className="highlight-amount-box">
                    {addonTotalAmount.toLocaleString()}원
                  </div>
                </div>
              </div>

              <div className="form-action-button-row center-aligned">
                <button
                  type="button"
                  className="btn-unified btn-green-action"
                  onClick={handleAddAddonItem}
                  disabled={!selectedAddonProduct}
                >
                  추가메뉴 목록에 추가
                </button>
              </div>

              {addonItems.length > 0 && (
                <div className="responsive-data-table" style={{ marginTop: 24 }}>
                  <div className="data-row table-head-row">
                    <span>카테고리</span>
                    <span>상품</span>
                    <span>단가</span>
                    <span>수량</span>
                    <span>금액</span>
                    <span style={{ textAlign: "center" }}>작업</span>
                  </div>

                  {addonItems.map((item) => (
                    <div className="data-row table-item-row" key={item.id}>
                      <span>{item.category}</span>
                      <span className="product-name-txt">{item.productName}</span>
                      <span>{item.unitPrice.toLocaleString()}원</span>
                      <span>{item.quantity}개</span>
                      <span className="positive-text">
                        {item.amount.toLocaleString()}원
                      </span>
                      <span style={{ display: "flex", justifyContent: "center" }}>
                        <button
                          type="button"
                          className="btn-table-delete"
                          onClick={() => handleRemoveAddonItem(item.id)}
                        >
                          삭제
                        </button>
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="card form-block-card order-final-summary-card">
              <div className="section-heading-row simple">
                <h3>주문 최종 금액 명세</h3>
              </div>

              <div className="order-summary-grid">
                <div className="order-summary-sub-row-group">
                  <div className="order-summary-row">
                    <span>기본 상품 합계</span>
                    <strong>{savedMainBaseTotal.toLocaleString()}원</strong>
                  </div>
                  <div className="order-summary-row">
                    <span>옵션 합계</span>
                    <strong>{savedMainOptionTotal.toLocaleString()}원</strong>
                  </div>
                </div>

                <div className="order-summary-row">
                  <span>추가메뉴 합계</span>
                  <strong>{addonTotalAmount.toLocaleString()}원</strong>
                </div>

                <div className="order-summary-row total">
                  <span>최종 장부 반영 금액</span>
                  <strong>{totalSalesAmount.toLocaleString()}원</strong>
                </div>
              </div>

              <div className="form-action-button-row">
                <button
                  type="button"
                  className="btn-unified btn-brown-primary"
                  onClick={handleAddOrder}
                  disabled={!mainItems.length}
                >
                  매출 주문 목록에 추가
                </button>
              </div>
            </section>

            <section className="card form-block-card pending-orders-card">
              <div className="pending-orders-heading">
                <div><h3>저장할 매출 주문</h3><p>각 상품별 옵션과 주문의 추가메뉴를 하나로 묶어 표시합니다.</p></div>
                <strong>{pendingOrders.length}건</strong>
              </div>

              {pendingOrders.length ? (
                <div className="pending-order-list">
                  {pendingOrders.map((order, index) => (
                    <article className="pending-order-item" key={order.key}>
                      <div className="pending-order-top">
                        <div><b>주문 {index + 1}</b><span>{order.date} {order.time} · {order.payload.salesChannel} · {order.payload.paymentMethod}</span></div>
                        <div><strong>{order.amount.toLocaleString()}원</strong><button type="button" onClick={() => setPendingOrders((current) => current.filter((item) => item.key !== order.key))}>삭제</button></div>
                      </div>
                      <div className="order-tree">
                        {order.mainItems.map((mainItem) => (
                          <div className="order-product-group" key={mainItem.id}>
                            <div className="order-tree-main"><span>상품</span><b>{mainItem.productName} × {mainItem.quantity}</b></div>
                            {mainItem.options.length > 0 && <div className="order-tree-children"><span>옵션</span><div>{mainItem.options.map((option) => <em key={option.id}>{option.name} × {option.quantity} (+{option.unitPrice.toLocaleString()}원)</em>)}</div></div>}
                          </div>
                        ))}
                        {order.addons.length > 0 && <div className="order-tree-children"><span>추가메뉴</span><div>{order.addons.map((addon) => <em key={addon.id}>{addon.productName} × {addon.quantity} ({addon.amount.toLocaleString()}원)</em>)}</div></div>}
                      </div>
                    </article>
                  ))}
                </div>
              ) : <div className="empty-orders">아직 추가된 매출 주문이 없습니다.</div>}

              <div className="pending-orders-total"><span>매출 주문 합계</span><strong>{pendingOrders.reduce((sum, order) => sum + order.amount, 0).toLocaleString()}원</strong></div>
              <div className="form-action-button-row">
                <button type="button" className="btn-unified btn-brown-secondary" onClick={() => goLedger("ledger-sales", "매출")}>취소</button>
                <button type="button" className="btn-unified btn-brown-primary" disabled={!pendingOrders.length} onClick={handleSaveOrders}>{pendingOrders.length}건 장부에 저장</button>
              </div>
            </section>
          </div>
      </Screen>

      <style>{`
        .expense-style-form-container, .file-analysis-container {
          display: flex;
          flex-direction: column;
          gap: 20px;
          margin-top: 8px;
          font-family: sans-serif;
        }

        .form-block-card, .file-summary-card, .itemized-grid-card {
          padding: 28px;
          border-radius: 12px;
          background: #ffffff;
          box-shadow: 0 4px 12px rgba(107, 83, 67, 0.04), 0 1px 3px rgba(0, 0, 0, 0.02);
          border: 1px solid #f2eee9;
        }

        .section-heading-row h3 {
          font-size: 16px;
          font-weight: 700;
          color: #4a3d35;
          margin: 0 0 16px 0;
        }

        .input-grid-two-column {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
          margin-bottom: 18px;
        }

        .single-column-box {
          margin-bottom: 18px;
        }

        .form-control-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .form-control-group label {
          font-size: 13px;
          font-weight: 600;
          color: #6b5c53;
          padding-left: 2px;
        }

        .form-control-group input, .form-control-group select {
          height: 42px;
          padding: 0 14px;
          border: 1px solid #e6dfd9;
          border-radius: 10px;
          font-size: 14px;
          background-color: #fcfbfa;
          color: #4a3d35;
          outline: none;
          box-sizing: border-box;
          transition: all 0.2s ease-in-out;
        }

        .form-control-group input:focus, .form-control-group select:focus {
          border-color: #a39284;
          background-color: #ffffff;
          box-shadow: 0 0 0 3px rgba(163, 146, 132, 0.15);
        }

        .form-control-group input::placeholder {
          color: #c2b7ae;
        }

        .disabled-input-wrapper input {
          background-color: #f5f2ef;
          color: #8c7e74;
          cursor: not-allowed;
          font-weight: 500;
          border-color: #ebe6e1;
        }

        /* 라디오 토글 칩 디자인 */
        .custom-radio-row {
          display: flex;
          gap: 8px;
          height: 42px;
        }

        .radio-chip-label {
          flex: 1;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border: 1px solid #e6dfd9;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 500;
          color: #7a6b61;
          cursor: pointer;
          background-color: #fcfbfa;
          transition: all 0.2s ease;
        }

        .radio-chip-label input[type="radio"] {
          display: none;
        }

        .radio-chip-label:hover {
          background-color: #f5f2ef;
        }

        .radio-chip-label.active {
          border-color: #407c5e;
          background-color: #f0f7f4;
          color: #2e5a44;
          font-weight: 600;
          box-shadow: 0 2px 6px rgba(64, 124, 94, 0.08);
        }

        /* 합계금액 하이라이트 박스 */
        .highlight-amount-box {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          height: 44px;
          padding: 0 16px;
          background-color: #f4f7f5;
          border: 1px dashed #bfd3c7;
          border-radius: 10px;
          font-size: 15px;
          font-weight: 700;
          color: #2e5a44;
          box-sizing: border-box;
        }

        .form-action-button-row {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          margin-top: 12px;
          padding-top: 20px;
          border-top: 1px solid #f7f5f2;
        }

        .form-action-button-row.center-aligned {
          justify-content: center;
          border-top: none;
          padding-top: 8px;
        }

        /* 브라운/그린 통합 유니파이드 버튼 디자인 */
        .btn-unified {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          height: 44px;
          padding: 0 26px;
          font-size: 14px;
          font-weight: 600;
          border-radius: 10px;
          cursor: pointer;
          border: none;
          box-sizing: border-box;
          transition: all 0.2s ease-in-out;
        }

        .btn-brown-primary {
          background-color: #6b5343;
          color: #ffffff;
          box-shadow: 0 2px 6px rgba(107, 83, 67, 0.15);
        }
        .btn-brown-primary:hover {
          background-color: #574234;
          transform: translateY(-1px);
        }
        .btn-brown-primary:disabled { opacity:.45; cursor:not-allowed; transform:none; }

        .pending-orders-heading { display:flex; justify-content:space-between; align-items:flex-start; }
        .pending-orders-heading h3 { margin:0 0 5px; font-size:16px; color:#4a3d35; }
        .pending-orders-heading p { margin:0; font-size:13px; color:#8c7e74; }
        .pending-orders-heading > strong { color:#6b5343; }
        .pending-order-list { display:flex; flex-direction:column; gap:12px; margin-top:20px; }
        .pending-order-item { border:1px solid #e6dfd9; border-radius:12px; padding:16px; background:#fcfbfa; }
        .pending-order-top { display:flex; justify-content:space-between; gap:16px; padding-bottom:12px; border-bottom:1px solid #eee8e2; }
        .pending-order-top > div { display:flex; align-items:center; gap:10px; }
        .pending-order-top span { color:#8c7e74; font-size:12px; }
        .pending-order-top strong { color:#2e5a44; }
        .pending-order-top button { border:0; background:none; color:#e05252; cursor:pointer; }
        .order-tree { display:flex; flex-direction:column; gap:9px; margin-top:12px; }
        .order-product-group { display:flex; flex-direction:column; gap:7px; padding:10px; border:1px solid #eee8e2; border-radius:8px; background:#fff; }
        .order-tree-main,.order-tree-children { display:grid; grid-template-columns:80px 1fr; gap:10px; font-size:13px; }
        .order-tree-main > span,.order-tree-children > span { color:#8c7e74; }
        .order-tree-children > div { display:flex; flex-wrap:wrap; gap:6px; }
        .order-tree-children em { padding:4px 8px; border-radius:6px; background:#f0f7f4; color:#2e5a44; font-style:normal; }
        .empty-orders { margin-top:20px; padding:34px; border:1px dashed #d9d0c7; border-radius:10px; text-align:center; color:#a39284; }
        .pending-orders-total { display:flex; justify-content:flex-end; align-items:center; gap:20px; margin-top:18px; }
        .pending-orders-total strong { font-size:20px; color:#2e5a44; }

        .btn-brown-secondary {
          background-color: #ffffff;
          color: #6b5343;
          border: 1px solid #d9d0c7;
        }
        .btn-brown-secondary:hover {
          background-color: #faf8f6;
          border-color: #c7bbb0;
        }

        .btn-green-action {
          background-color: #407c5e;
          color: #ffffff;
          box-shadow: 0 2px 6px rgba(64, 124, 94, 0.15);
        }
        .btn-green-action:hover {
          background-color: #33634b;
          transform: translateY(-1px);
        }

        /* 테이블 부드러운 분할 스타일 */
        .responsive-data-table {
          display: flex;
          flex-direction: column;
          border: 1px solid #ede8e3;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 2px 8px rgba(0,0,0,0.01);
        }

        .data-row {
          display: grid;
          grid-template-columns: 1.2fr 1.5fr 1fr 1fr 1.2fr 0.8fr;
          padding: 14px 18px;
          align-items: center;
          font-size: 13.5px;
          color: #574c44;
        }

        .itemized-grid-card .data-row {
          grid-template-columns: 1.5fr 2fr 1fr 1.5fr;
        }

        .table-head-row {
          background-color: #f7f5f2;
          font-weight: 600;
          color: #6b5c53;
          border-bottom: 1px solid #ede8e3;
          font-size: 13px;
        }

        .table-item-row {
          background-color: transparent !important;
          border-bottom: 1px solid #f7f5f2;
        }

        .table-item-row:last-child {
          border-bottom: none;
        }

        .product-name-txt {
          font-weight: 600;
          color: #3b312b;
        }

        .positive-text {
          font-weight: 700;
          background: none !important;
          color: #407c5e;
        }

        .btn-table-delete {
          background-color: #fff1f0;
          color: #e05252;
          border: 1px solid #fcdbda;
          padding: 5px 12px;
          font-size: 12px;
          font-weight: 600;
          border-radius: 6px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .btn-table-delete:hover {
          background-color: #fecdd1;
          border-color: #fca5a5;
        }

        .configured-main-list { margin-top:18px; display:flex; flex-direction:column; gap:10px; }
        .configured-main-list h4 { margin:0 0 2px; color:#4a3d35; font-size:14px; }
        .configured-main-item { position:relative; padding:14px 74px 14px 16px; border:1px solid #e6dfd9; border-radius:10px; background:#fcfbfa; }
        .configured-main-item > div:first-child { display:flex; justify-content:space-between; gap:12px; color:#4a3d35; font-size:13px; }
        .configured-main-item > button { position:absolute; right:14px; top:12px; }
        .configured-options { display:flex; flex-wrap:wrap; gap:6px; margin-top:9px; }
        .configured-options em { padding:4px 8px; border-radius:6px; background:#f0f7f4; color:#2e5a44; font-size:12px; font-style:normal; }

        /* 최종 요약 가로 명세 구조 */
        .order-final-summary-card {
          margin-top: 4px;
          background: #faf8f5;
          border: 1px solid #eadecf;
        }

        .order-summary-grid {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-top: 16px;
        }

        .order-summary-sub-row-group {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
        }

        .order-summary-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 14px 20px;
          border: 1px solid #ebdccb;
          border-radius: 10px;
          background-color: #ffffff;
        }

        .order-summary-row span {
          font-size: 13.5px;
          font-weight: 600;
          color: #7a6e65;
        }

        .order-summary-row strong {
          font-size: 15px;
          font-weight: 700;
          color: #4a3d35;
        }

        .order-summary-row.total {
          background-color: #f0f7f4;
          border: 1.5px solid #bfd3c7;
        }

        .order-summary-row.total span {
          color: #2e5a44;
          font-size: 14px;
        }

        .order-summary-row.total strong {
          font-size: 20px;
          color: #1e3f2f;
          font-weight: 800;
        }

        /* 파싱 대시보드 내부 인포 데코 */
        .file-meta-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 20px;
        }

        .file-meta-header h3 {
          margin: 0;
          font-size: 16px;
          color: #3b312b;
        }

        .file-type-badge {
          padding: 5px 12px;
          font-size: 11.5px;
          font-weight: 600;
          border-radius: 6px;
        }

        .file-type-badge.delivery {
          background-color: #faf5f0;
          color: #8c6d53;
          border: 1px solid #eadecf;
        }

        .file-type-badge.pos {
          background-color: #f0f7f4;
          color: #2e5a44;
          border: 1px solid #bfd3c7;
        }

        .file-metrics-dashboard {
          display: grid;
          grid-template-columns: 1fr 1fr 1.3fr;
          gap: 16px;
          background-color: #fcfbfa;
          padding: 20px;
          border-radius: 10px;
          border: 1px solid #f2eee9;
        }

        .metric-box {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .metric-box span {
          font-size: 12px;
          color: #8c7e74;
          font-weight: 500;
        }

        .metric-box b {
          font-size: 17px;
          font-weight: 700;
        }

        .metric-box.total-highlight b {
          color: #2e5a44;
          font-size: 19px;
        }

        .sales-text { color: #8c6d53; }
        .commission-text { color: #a6846a; }

        .source-tag.manual {
          background-color: #f4f1ee;
          color: #7a6b61;
          padding: 3px 8px;
          border-radius: 4px;
          font-size: 11px;
          font-weight: 500;
        }

        .muted {
          font-size: 12.5px;
          color: #8c7e74;
          margin: 4px 0 16px 0;
        }

        .loading-card {
          padding: 40px;
          text-align: center;
          color: #8c7e74;
          font-weight: 500;
        }
      `}</style>
    </>
  );
}
