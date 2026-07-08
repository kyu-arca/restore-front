import { useRef, useState } from "react";
import { apiClient } from "../../common/apiClient.js";
import { getTodayDateInput } from "../../common/dateRangeUtils.js";
import {
  MISSING_SALES_BUSINESS_ID_MESSAGE,
  resolveSalesBusinessId,
  saveManualSales,
} from "./salesInputApi.js";

// 30분 단위 시간대 생성 (00:00 ~ 23:30)
const TIME_OPTIONS = Array.from({ length: 48 }, (_, i) => {
  const h = String(Math.floor(i / 2)).padStart(2, "0");
  const m = i % 2 === 0 ? "00" : "30";
  return `${h}:${m}`;
});

// DB의 product 테이블 Mock Data 구조 정의
const DB_PRODUCTS = {
  커피: [
    { id: 1, name: "아메리카노", price: 4500 },
    { id: 2, name: "카페라떼", price: 5000 },
    { id: 3, name: "바닐라라떼", price: 5500 },
  ],
  디저트: [
    { id: 4, name: "치즈케이크", price: 6800 },
    { id: 5, name: "크로플", price: 4200 },
    { id: 6, name: "초코쿠키", price: 2500 },
  ],
  음료: [
    { id: 7, name: "자몽에이드", price: 6000 },
    { id: 8, name: "딸기스무디", price: 6500 },
    { id: 9, name: "녹차라떼", price: 5500 },
  ],
};

// 판매 채널 옵션 정의
const CHANNEL_OPTIONS = [
  "오프라인",
  "어플리케이션",
  "POS",
  "기타(스마트스토어, 네이버예약 등)",
];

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

  // --- 직접 입력 상태 관리 정의 ---
  const [salesDate, setSalesDate] = useState(() => getTodayDateInput());
  const [selectedTime, setSelectedTime] = useState("12:00");
  const [salesChannel, setSalesChannel] = useState("오프라인");
  const [paymentMethod, setPaymentMethod] = useState("카드");
  const [selectedCategory, setSelectedCategory] = useState("커피");
  const [selectedProductName, setSelectedProductName] = useState("아메리카노");
  const [productPrice, setProductPrice] = useState(4500);
  const [quantity, setQuantity] = useState(1);
  const [memo, setMemo] = useState("");
  const [menuOptionsText, setMenuOptionsText] = useState("");
  const [addonCategory, setAddonCategory] = useState("디저트");
  const [addonProductName, setAddonProductName] = useState("치즈케이크");
  const [addonPrice, setAddonPrice] = useState(6800);
  const [addonQuantity, setAddonQuantity] = useState(1);
  const [addonItems, setAddonItems] = useState([]);
  const fileEntrySeq = useRef(0);
  const directEntrySeq = useRef(0);

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    const products = DB_PRODUCTS[category] || [];
    if (products.length > 0) {
      setSelectedProductName(products[0].name);
      setProductPrice(products[0].price);
    }
  };

  const handleProductChange = (e) => {
    const prodName = e.target.value;
    setSelectedProductName(prodName);
    const matched = DB_PRODUCTS[selectedCategory]?.find(
      (p) => p.name === prodName,
    );
    if (matched) {
      setProductPrice(matched.price);
    }
  };

  const handleAddAddonItem = () => {
    const product = DB_PRODUCTS[addonCategory]?.find(
      (p) => p.name === addonProductName,
    );

    if (!product) {
      showMessage("추가메뉴 상품 정보가 정확하지 않습니다.");
      return;
    }

    const nextQuantity = Math.max(1, Number(addonQuantity) || 1);
    const nextUnitPrice = Math.max(0, Number(addonPrice) || 0);

    setAddonItems((prev) => {
      const exists = prev.find(
        (item) =>
          item.productId === product.id && item.unitPrice === nextUnitPrice,
      );

      if (exists) {
        return prev.map((item) => {
          if (
            item.productId === product.id &&
            item.unitPrice === nextUnitPrice
          ) {
            const mergedQuantity = item.quantity + nextQuantity;

            return {
              ...item,
              quantity: mergedQuantity,
              amount: item.unitPrice * mergedQuantity,
            };
          }

          return item;
        });
      }

      return [
        ...prev,
        {
          id: Date.now(),
          category: addonCategory,
          productId: product.id,
          productName: product.name,
          unitPrice: nextUnitPrice,
          quantity: nextQuantity,
          amount: nextUnitPrice * nextQuantity,
        },
      ];
    });
  };

  const handleAddonCategoryChange = (category) => {
    setAddonCategory(category);
    const products = DB_PRODUCTS[category] || [];
    if (products.length > 0) {
      setAddonProductName(products[0].name);
      setAddonPrice(products[0].price);
    }
  };

  const handleAddonProductChange = (e) => {
    const prodName = e.target.value;
    setAddonProductName(prodName);

    const matched = DB_PRODUCTS[addonCategory]?.find(
      (p) => p.name === prodName,
    );
    if (matched) {
      setAddonPrice(matched.price);
    }
  };

  const handleRemoveAddonItem = (id) => {
    setAddonItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSaveDirectInput = async () => {
    const combinedDateTime = new Date(
      `${salesDate}T${selectedTime}:00`,
    ).toISOString();
    const currentProduct = DB_PRODUCTS[selectedCategory]?.find(
      (p) => p.name === selectedProductName,
    );
    if (!currentProduct) {
      showMessage("상품 정보가 정확하지 않습니다.");
      return;
    }

    const menuOptions = menuOptionsText
      .split(",")
      .map((v) => v.trim())
      .filter(Boolean);

    const mainItem = {
      productId: currentProduct.id,
      category: selectedCategory,
      productName: selectedProductName,
      sort: "PRODUCT",
      orderCount: quantity,
      menuOptions: menuOptions.join("|"),
      memo: memo || "",
      unitPrice: productPrice,
      amount: mainSalesAmount,
    };

    const addonSalesItems = addonItems.map((addon) => ({
      productId: addon.productId,
      category: addon.category,
      productName: addon.productName,
      sort: "ADDON_PRODUCT",
      orderCount: addon.quantity,
      menuOptions: "",
      memo: "",
      unitPrice: addon.unitPrice,
      amount: addon.amount,
    }));

    const salesPayload = {
      sourceType: "MANUAL",
      sourceTransactionId: null,
      orderPeriod: combinedDateTime,
      salesChannel,
      paymentMethod,
      paidAmount: totalSalesAmount,
      canceledAt: null,
      canceledReason: null,
      memo: memo || "",
      items: [mainItem, ...addonSalesItems],
      adjustments: [],
    };

    try {
      await saveManualSales({
        apiClient,
        businessId: resolveSalesBusinessId(ctx),
        payload: salesPayload,
      });

      directEntrySeq.current += 1;
      const entryId = `LED-MANUAL-${directEntrySeq.current}`;
      const ledgerItem = {
        id: entryId,
        date: salesDate,
        type: "매출",
        category: selectedCategory,
        amount: totalSalesAmount,
        memo: `[${selectedTime} | ${salesChannel} | ${paymentMethod}] ${selectedProductName} ${quantity}개 ${memo ? "- " + memo : ""}`,
        source: "직접 입력",
      };

      setLedgerEntries((prev) => [ledgerItem, ...prev]);
      setSelectedLedgerId(entryId);
      showMessage("매출 직접 입력 내역이 성공적으로 반영되었습니다.");
      goLedger("ledger-sales", "매출");
    } catch (error) {
      console.error(error);
      showMessage(
        error?.message === MISSING_SALES_BUSINESS_ID_MESSAGE
          ? MISSING_SALES_BUSINESS_ID_MESSAGE
          : "DB 저장 중 오류가 발생하였습니다.",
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
              {
                category: "커피",
                name: "아메리카노",
                totalAmount: 675000,
                count: 150,
              },
              {
                category: "커피",
                name: "바닐라라떼",
                totalAmount: 440000,
                count: 80,
              },
              {
                category: "디저트",
                name: "치즈케이크",
                totalAmount: 365000,
                count: 54,
              },
            ]
          : [
              {
                category: "커피",
                name: "아메리카노",
                totalAmount: 1215000,
                count: 270,
              },
              {
                category: "커피",
                name: "카페라떼",
                totalAmount: 650000,
                count: 130,
              },
              {
                category: "음료",
                name: "자몽에이드",
                totalAmount: 485000,
                count: 81,
              },
            ],
      }
    : null;

  const handleSaveFileData = () => {
    if (!parsedData) return;
    fileEntrySeq.current += 1;
    const entryId = `LED-FILE-${fileEntrySeq.current}`;
    const ledgerItem = {
      id: entryId,
      date: getTodayDateInput(),
      type: "매출",
      category: parsedData.channelType,
      amount: parsedData.netAmount,
      memo: `[${parsedData.channelType} 파일 반영] 총매출: ${parsedData.totalSales.toLocaleString()}원 / 수수료: ${parsedData.commission.toLocaleString()}원`,
      source: "파일 업로드",
    };

    setLedgerEntries((prev) => [ledgerItem, ...prev]);
    setSelectedLedgerId(entryId);
    if (setUploadedFile) setUploadedFile(null);
    showMessage(
      `${parsedData.channelType} 정산 데이터가 장부에 반영되었습니다.`,
    );
    goLedger("ledger-sales", "매출");
  };

  if (!page.includes("sales-input")) return null;

  // 금액 연산 logic
  const mainSalesAmount = productPrice * quantity;
  const addonTotalAmount = addonItems.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0,
  );
  const totalSalesAmount = mainSalesAmount + addonTotalAmount;

  return (
    <>
      {!uploadedFile ? (
        <Screen
          title="매출 직접 입력"
          subtitle="상품별 판매 시간대와 결제 방식을 선택하고 세부 품목 판매 수량을 입력합니다."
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
                    onChange={(e) => setSalesDate(e.target.value)}
                  />
                </div>

                <div className="form-control-group">
                  <label>상품 판매 시간대 (30분 단위)</label>
                  <select
                    value={selectedTime}
                    onChange={(e) => setSelectedTime(e.target.value)}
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
                    onChange={(e) => setSalesChannel(e.target.value)}
                  >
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
                        className={`radio-chip-label ${paymentMethod === method ? "active" : ""}`}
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
                  <label>상품 카테고리</label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => handleCategoryChange(e.target.value)}
                  >
                    {Object.keys(DB_PRODUCTS).map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-control-group">
                  <label>상품 이름</label>
                  <select
                    value={selectedProductName}
                    onChange={handleProductChange}
                  >
                    {(DB_PRODUCTS[selectedCategory] || []).map((p) => (
                      <option key={p.name} value={p.name}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="input-grid-two-column">
                <div className="form-control-group">
                  <label>상품 단가 (원)</label>
                  <div className="disabled-input-wrapper">
                    <input
                      type="number"
                      min="0"
                      value={productPrice}
                      onChange={(e) =>
                        setProductPrice(
                          Math.max(0, Number(e.target.value) || 0),
                        )
                      }
                    />
                  </div>
                </div>

                <div className="form-control-group">
                  <label>상품 판매 수량</label>
                  <input
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) =>
                      setQuantity(Math.max(1, parseInt(e.target.value) || 0))
                    }
                  />
                </div>
              </div>

              <div className="input-grid-two-column">
                <div className="form-control-group">
                  <label>옵션명</label>
                  <input
                    type="text"
                    placeholder="예: 샷추가, 시럽추가, 얼음적게"
                    value={menuOptionsText}
                    onChange={(e) => setMenuOptionsText(e.target.value)}
                  />
                </div>

                <div className="form-control-group">
                  <label>메모 (선택사항)</label>
                  <input
                    type="text"
                    placeholder="예: 단체 주문 혹은 특이사항 입력"
                    value={memo}
                    onChange={(e) => setMemo(e.target.value)}
                  />
                </div>
              </div>

              <div className="single-column-box" style={{ marginTop: "8px" }}>
                <div className="form-control-group">
                  <label>메인 상품 합계</label>
                  <div className="highlight-amount-box">
                    {mainSalesAmount.toLocaleString()}원
                  </div>
                </div>
              </div>
            </section>
          </div>

          <section
            className="card form-block-card"
            style={{ marginTop: "16px" }}
          >
            <div className="section-heading-row simple">
              <h3>추가메뉴 입력</h3>
            </div>

            <div className="input-grid-two-column">
              <div className="form-control-group">
                <label>추가메뉴 카테고리</label>
                <select
                  value={addonCategory}
                  onChange={(e) => handleAddonCategoryChange(e.target.value)}
                >
                  {Object.keys(DB_PRODUCTS).map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-control-group">
                <label>추가메뉴 상품</label>
                <select
                  value={addonProductName}
                  onChange={handleAddonProductChange}
                >
                  {(DB_PRODUCTS[addonCategory] || []).map((p) => (
                    <option key={p.name} value={p.name}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="input-grid-two-column">
              <div className="form-control-group">
                <label>추가메뉴 수량</label>
                <input
                  type="number"
                  min="1"
                  value={addonQuantity}
                  onChange={(e) =>
                    setAddonQuantity(Math.max(1, parseInt(e.target.value) || 1))
                  }
                />
              </div>

              <div className="form-control-group">
                <label>추가메뉴 단가</label>
                <input
                  type="number"
                  min="0"
                  value={addonPrice}
                  onChange={(e) =>
                    setAddonPrice(Math.max(0, Number(e.target.value) || 0))
                  }
                />
              </div>
            </div>

            <div className="single-column-box">
              <div className="form-control-group">
                <label>추가메뉴 총 합산 금액</label>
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
              >
                추가메뉴 목록에 추가
              </button>
            </div>

            {addonItems.length > 0 && (
              <div
                className="responsive-data-table"
                style={{ marginTop: "24px" }}
              >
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
                  <span>메인상품 합계</span>
                  <strong>{mainSalesAmount.toLocaleString()}원</strong>
                </div>

                <div className="order-summary-row">
                  <span>추가메뉴 합계</span>
                  <strong>{addonTotalAmount.toLocaleString()}원</strong>
                </div>
              </div>

              <div className="order-summary-row total">
                <span>최종 장부 반영 금액</span>
                <strong>{totalSalesAmount.toLocaleString()}원</strong>
              </div>
            </div>

            <div className="form-action-button-row">
              <button
                className="btn-unified btn-brown-secondary"
                onClick={() => goLedger("ledger-sales", "매출")}
              >
                취소
              </button>
              <button
                className="btn-unified btn-brown-primary"
                onClick={handleSaveDirectInput}
              >
                장부 저장 및 반영
              </button>
            </div>
          </section>
        </Screen>
      ) : (
        <Screen
          title="매출 파일 파싱 분석 결과"
          subtitle="업로드된 명세서 텍스트 데이터를 분석하여 항목별 매출액과 수수료를 추출했습니다."
        >
          <div className="file-analysis-container">
            {parsedData ? (
              <>
                <section className="card file-summary-card">
                  <div className="file-meta-header">
                    <span
                      className={`file-type-badge ${parsedData.channelType.includes("배달") ? "delivery" : "pos"}`}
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
                      <span>정산 확정 금액 (장부 반영액)</span>
                      <b>{parsedData.netAmount.toLocaleString()}원</b>
                    </div>
                  </div>
                </section>

                <section className="card itemized-grid-card">
                  <div className="section-heading-row">
                    <div>
                      <h3>상품/카테고리별 상세 판매 실적</h3>
                      <p className="muted">
                        명세서 내부에서 감지된 단일 상품 라인별 누적 정산
                        리스트입니다.
                      </p>
                    </div>
                  </div>

                  <div className="responsive-data-table">
                    <div className="data-row table-head-row">
                      <span>상품 카테고리</span>
                      <span>상품 이름</span>
                      <span>총 판매 수량</span>
                      <span>총 판매 금액</span>
                    </div>
                    {parsedData.items.map((item, index) => (
                      <div className="data-row table-item-row" key={index}>
                        <span>
                          <b className="source-tag manual">{item.category}</b>
                        </span>
                        <span className="product-name-txt">{item.name}</span>
                        <span>{item.count} 건</span>
                        <span className="positive-text">
                          {item.totalAmount.toLocaleString()}원
                        </span>
                      </div>
                    ))}
                  </div>

                  <div
                    className="form-action-button-row"
                    style={{ marginTop: "24px" }}
                  >
                    <button
                      className="btn-unified btn-brown-secondary"
                      onClick={() => {
                        if (setUploadedFile) setUploadedFile(null);
                        goLedger("ledger-sales", "매출");
                      }}
                    >
                      다시 업로드
                    </button>
                    <button
                      className="btn-unified btn-brown-primary"
                      onClick={handleSaveFileData}
                    >
                      이 데이터 장부에 최종 승인
                    </button>
                  </div>
                </section>
              </>
            ) : (
              <div className="card loading-card">
                파일 데이터를 해독하고 있습니다...
              </div>
            )}
          </div>
        </Screen>
      )}

      {/* 내부 부드러운 스킨 스타일 시트 스코프 정의 */}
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
