import { useEffect, useMemo, useRef, useState } from "react";
import { apiClient } from "../../common/apiClient.js";
import { getTodayDateInput } from "../../common/dateRangeUtils.js";
import {
  MISSING_SALES_BUSINESS_ID_MESSAGE,
  resolveSalesBusinessId,
  saveManualSales,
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

const createManualTransactionId = (salesDate) =>
  `MANUAL-${salesDate.replaceAll("-", "")}-${Date.now()}`;

export default function SalesInputScreen({ ctx }) {
  const {
    Screen,
    goLedger,
    page,
    setLedgerEntries,
    setSelectedLedgerId,
    showMessage,
    uploadedFile,
    setUploadedFile,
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

  const [addonProductId, setAddonProductId] = useState("");
  const [addonQuantity, setAddonQuantity] = useState(1);
  const [addonItems, setAddonItems] = useState([]);

  const fileEntrySeq = useRef(0);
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

  const addonTotalAmount = useMemo(
    () =>
      addonItems.reduce(
        (sum, item) => sum + Math.max(0, Number(item.amount) || 0),
        0,
      ),
    [addonItems],
  );

  const totalSalesAmount = mainSalesAmount + addonTotalAmount;

  useEffect(() => {
    const businessId = resolveSalesBusinessId(ctx);

    if (!businessId) {
      const resetTimerId = window.setTimeout(() => {
        setProducts([]);
        setSelectedProductId("");
        setAddonProductId("");
      }, 0);

      return () => window.clearTimeout(resetTimerId);
    }

    const fetchProducts = async () => {
      try {
        const response = await apiClient.get(
          `/product?businessId=${encodeURIComponent(businessId)}`,
        );
        const productList = getResponseData(response);

        setProducts(productList);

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
        showMessage("상품 목록을 불러오지 못했습니다.");
      }
    };

    fetchProducts();
  }, [ctx, showMessage]);

  const handleProductChange = (event) => {
    setSelectedProductId(event.target.value);
  };

  const handleAddonProductChange = (event) => {
    setAddonProductId(event.target.value);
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

  const handleAddAddonItem = () => {
    if (!selectedAddonProduct) {
      showMessage("추가메뉴 상품을 선택해주세요.");
      return;
    }

    const nextQuantity = Math.max(1, Number(addonQuantity) || 1);
    const unitPrice = getProductPrice(selectedAddonProduct);
    const productId = selectedAddonProduct.id;

    setAddonItems((previousItems) => {
      const existingItem = previousItems.find(
        (item) => String(item.productId) === String(productId),
      );

      if (existingItem) {
        return previousItems.map((item) => {
          if (String(item.productId) !== String(productId)) {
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

    if (!selectedProduct) {
      showMessage("판매 상품을 선택해주세요.");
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

  const handleSaveDirectInput = async () => {
    if (!validateDirectInput()) {
      return;
    }

    const manualTransactionId = createManualTransactionId(salesDate);

    const orderPeriod = new Date(
      `${salesDate}T${selectedTime}:00+09:00`,
    ).toISOString();

    const menuOptions = optionItems
      .map((item) => {
        const quantityLabel = item.quantity > 1 ? ` x${item.quantity}` : "";
        return `${item.name}(+${item.unitPrice.toLocaleString()}원${quantityLabel})`;
      })
      .join("|");

    const mainItem = {
      productId: selectedProduct.id,
      category: getCategoryName(selectedProduct),
      productName: getProductName(selectedProduct),
      sort: "PRODUCT",
      orderCount: normalizedQuantity,
      menuOptions,
      memo: memo.trim(),
      unitPrice: mainUnitPrice,
      amount: mainSalesAmount,
    };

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
      items: [mainItem, ...addonSalesItems],
      adjustments: [],
    };

     try {
        console.log(
          "[매출 저장 payload]",
          JSON.stringify(payload, null, 2),
        );

        await saveManualSales({
          apiClient,
          businessId: resolveSalesBusinessId(ctx),
          payload,
        });

        directEntrySeq.current += 1;
        const entryId = `LED-MANUAL-${directEntrySeq.current}`;

        if (typeof setLedgerEntries === "function") {
          setLedgerEntries((previousEntries) => [
            {
              id: entryId,
              date: salesDate,
              type: "매출",
              category: getCategoryName(selectedProduct),
              amount: totalSalesAmount,
              memo: `[${selectedTime} | ${salesChannel} | ${paymentMethod}] ${getProductName(
                selectedProduct,
              )} ${quantity}개${memo.trim() ? ` - ${memo.trim()}` : ""}`,
              source: "직접 입력",
            },
            ...previousEntries,
          ]);
        }

        if (typeof setSelectedLedgerId === "function") {
          setSelectedLedgerId(entryId);
        }

        showMessage("매출 직접 입력 내역이 성공적으로 반영되었습니다.");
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
        console.error("전송 payload:", payload);

        showMessage(
          typeof serverMessage === "string" && serverMessage.trim()
            ? serverMessage
            : error?.message || "매출 저장 중 오류가 발생하였습니다.",
        );
      }
      };

  const uploadedFileName = uploadedFile
    ? typeof uploadedFile === "string"
      ? uploadedFile
      : uploadedFile.name || ""
    : "";

  const isDeliveryFile = uploadedFileName.includes("배달");

  const parsedData = uploadedFile
    ? {
        fileName: uploadedFileName,
        channelType: isDeliveryFile
          ? "배달앱 정산 명세서"
          : "POS 시스템 정산 명세서",
        totalSales: isDeliveryFile ? 1480000 : 2350000,
        commission: isDeliveryFile ? 185000 : 35000,
        netAmount: isDeliveryFile ? 1295000 : 2315000,
        items: isDeliveryFile
          ? [
              { category: "커피", name: "아메리카노", totalAmount: 675000, count: 150 },
              { category: "커피", name: "바닐라라떼", totalAmount: 440000, count: 80 },
              { category: "디저트", name: "치즈케이크", totalAmount: 365000, count: 54 },
            ]
          : [
              { category: "커피", name: "아메리카노", totalAmount: 1215000, count: 270 },
              { category: "커피", name: "카페라떼", totalAmount: 650000, count: 130 },
              { category: "음료", name: "자몽에이드", totalAmount: 485000, count: 81 },
            ],
      }
    : null;

  const handleSaveFileData = () => {
    if (!parsedData) {
      return;
    }

    fileEntrySeq.current += 1;
    const entryId = `LED-FILE-${fileEntrySeq.current}`;

    if (typeof setLedgerEntries === "function") {
      setLedgerEntries((previousEntries) => [
        {
          id: entryId,
          date: getTodayDateInput(),
          type: "매출",
          category: parsedData.channelType,
          amount: parsedData.netAmount,
          memo: `[${parsedData.channelType} 파일 반영] 총매출: ${parsedData.totalSales.toLocaleString()}원 / 수수료: ${parsedData.commission.toLocaleString()}원`,
          source: "파일 업로드",
        },
        ...previousEntries,
      ]);
    }

    if (typeof setSelectedLedgerId === "function") {
      setSelectedLedgerId(entryId);
    }

    if (typeof setUploadedFile === "function") {
      setUploadedFile(null);
    }

    showMessage(`${parsedData.channelType} 정산 데이터가 장부에 반영되었습니다.`);
    goLedger("ledger-sales", "매출");
  };

  if (!page.includes("sales-input")) {
    return null;
  }

  return (
    <>
      {!uploadedFile ? (
        <Screen
          title="매출 직접 입력"
          subtitle="DB에 등록된 상품을 선택하여 매출 내역을 저장합니다."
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
                  <label>추가메뉴 단가</label>
                  <div className="highlight-amount-box">
                    {getProductPrice(selectedAddonProduct).toLocaleString()}원
                  </div>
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
                    <strong>{baseProductAmount.toLocaleString()}원</strong>
                  </div>
                  <div className="order-summary-row">
                    <span>옵션 합계</span>
                    <strong>{optionTotalAmount.toLocaleString()}원</strong>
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
                  className="btn-unified btn-brown-secondary"
                  onClick={() => goLedger("ledger-sales", "매출")}
                >
                  취소
                </button>
                <button
                  type="button"
                  className="btn-unified btn-brown-primary"
                  onClick={handleSaveDirectInput}
                  disabled={!selectedProduct || products.length === 0}
                >
                  장부 저장 및 반영
                </button>
              </div>
            </section>
          </div>
        </Screen>
      ) : (
        <Screen
          title="매출 파일 파싱 분석 결과"
          subtitle="업로드된 정산 명세서 분석 결과입니다."
        >
          <div className="file-analysis-container">
            {parsedData && (
              <>
                <section className="card file-summary-card">
                  <div className="file-meta-header">
                    <span
                      className={`file-type-badge ${
                        parsedData.channelType.includes("배달")
                          ? "delivery"
                          : "pos"
                      }`}
                    >
                      {parsedData.channelType}
                    </span>
                    <h3>{parsedData.fileName}</h3>
                  </div>

                  <div className="file-metrics-dashboard">
                    <div className="metric-box">
                      <span>추출된 총매출</span>
                      <b className="sales-text">
                        +{parsedData.totalSales.toLocaleString()}원
                      </b>
                    </div>
                    <div className="metric-box">
                      <span>공제 수수료액</span>
                      <b className="commission-text">
                        -{parsedData.commission.toLocaleString()}원
                      </b>
                    </div>
                    <div className="metric-box total-highlight">
                      <span>정산 확정 금액</span>
                      <b>{parsedData.netAmount.toLocaleString()}원</b>
                    </div>
                  </div>
                </section>

                <section className="card itemized-grid-card">
                  <div className="section-heading-row">
                    <h3>상품/카테고리별 상세 판매 실적</h3>
                  </div>

                  <div className="responsive-data-table">
                    <div className="data-row table-head-row">
                      <span>상품 카테고리</span>
                      <span>상품 이름</span>
                      <span>총 판매 수량</span>
                      <span>총 판매 금액</span>
                    </div>

                    {parsedData.items.map((item, index) => (
                      <div
                        className="data-row table-item-row"
                        key={`${item.name}-${index}`}
                      >
                        <span>{item.category}</span>
                        <span className="product-name-txt">{item.name}</span>
                        <span>{item.count}건</span>
                        <span className="positive-text">
                          {item.totalAmount.toLocaleString()}원
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="form-action-button-row">
                    <button
                      type="button"
                      className="btn-unified btn-brown-secondary"
                      onClick={() => {
                        if (typeof setUploadedFile === "function") {
                          setUploadedFile(null);
                        }
                        goLedger("ledger-sales", "매출");
                      }}
                    >
                      다시 업로드
                    </button>
                    <button
                      type="button"
                      className="btn-unified btn-brown-primary"
                      onClick={handleSaveFileData}
                    >
                      이 데이터 장부에 최종 승인
                    </button>
                  </div>
                </section>
              </>
            )}
          </div>
        </Screen>
      )}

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
