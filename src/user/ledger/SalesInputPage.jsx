import { useRef, useState } from "react";

// 30분 단위 시간대 생성 (00:00 ~ 23:30)
const TIME_OPTIONS = Array.from({ length: 48 }, (_, i) => {
  const h = String(Math.floor(i / 2)).padStart(2, "0");
  const m = i % 2 === 0 ? "00" : "30";
  return `${h}:${m}`;
});

// 요구사항 2: DB의 product 테이블 Mock Data 구조 정의
const DB_PRODUCTS = {
 "커피": [
    { id: 1, name: "아메리카노", price: 4500 },
    { id: 2, name: "카페라떼", price: 5000 },
    { id: 3, name: "바닐라라떼", price: 5500 }
  ],
  "디저트": [
    { id: 4, name: "치즈케이크", price: 6800 },
    { id: 5, name: "크로플", price: 4200 },
    { id: 6, name: "초코쿠키", price: 2500 }
  ],
  "음료": [
    { id: 7, name: "자몽에이드", price: 6000 },
    { id: 8, name: "딸기스무디", price: 6500 },
    { id: 9, name: "녹차라떼", price: 5500 }
  ]
};

// 판매 채널 옵션 정의
const CHANNEL_OPTIONS = ["오프라인", "어플리케이션", "POS", "기타(스마트스토어, 네이버예약 등)"];

export default function SalesInputScreen({ ctx }) {
  const {
    Screen,
    goLedger,
    page,
    setLedgerEntries,
    setSelectedLedgerId,
    showMessage,
    // 요구사항 3: LedgerMainPage에서 업로드된 파일 객체나 데이터를 전달받는 변수 척도
    uploadedFile,
    setUploadedFile 
  } = ctx;

  // --- 직접 입력 상태 관리 정의 ---
  const [salesDate, setSalesDate] = useState("2026-06-24");
  const [selectedTime, setSelectedTime] = useState("12:00");
  const [salesChannel, setSalesChannel] = useState("오프라인"); // 판매 채널 상태 추가
  const [paymentMethod, setPaymentMethod] = useState("카드");
  const [selectedCategory, setSelectedCategory] = useState("커피");
  const [selectedProductName, setSelectedProductName] = useState("아메리카노");
  const [productPrice, setProductPrice] = useState(4500);
  const [quantity, setQuantity] = useState(1);
  const [memo, setMemo] = useState("");
  const fileEntrySeq = useRef(0);

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    const products = DB_PRODUCTS[category] || [];
    if (products.length > 0) {
      setSelectedProductName(products[0].name);
      setProductPrice(products[0].price);
    }
  };

  // 상품 이름 변경 시 단가 자동 매칭
  const handleProductChange = (e) => {
    const prodName = e.target.value;
    setSelectedProductName(prodName);
    const matched = DB_PRODUCTS[selectedCategory]?.find(p => p.name === prodName);
    if (matched) {
      setProductPrice(matched.price);
    }
  };

  // 총 판매 금액 계산 (단가 * 수량)
  const totalSalesAmount = productPrice * quantity;

  // 직접 입력 저장 핸들러
  const handleSaveDirectInput = async () => {
    const combinedDateTime = new Date(`${salesDate}T${selectedTime}:00`).toISOString();
    const currentProduct = DB_PRODUCTS[selectedCategory]?.find(p => p.name === selectedProductName);
    if(!currentProduct) {
       showMessage("상품 정보가 정확하지 않습니다.");
       return;
    }

    const salesPayload = {
    productId: currentProduct.id,
    category: selectedCategory,
    productName: selectedProductName,
    amount: totalSalesAmount,
    orderCount: quantity,
    date: combinedDateTime, // 백엔드의 Instant date 필드로 매핑됨
    memo: memo || "",
    sourceType: "직접 입력",
    salesChannel: salesChannel,
    productPaidBy: paymentMethod // 백엔드의 productPaidBy 필드로 매핑됨
  };

  try{
    const businessId = 1;
    const response = await fetch(`/sales?businessId=${businessId}`, {
       method: 'POST',
       headers: {
           "Content-Type": "application/json",
       },
       body: JSON.stringify(salesPayload),
    });
     if(!response.ok) {
      throw new Error("서버 저장 실패");
     }

     const entryId = `LED-${Date.now()}`;
     const ledgerItem = {
      id: entryId,
      date: salesDate,
      type: "매출",
      category: selectedCategory,
      amount: totalSalesAmount,
      memo: `[${selectedTime} | ${salesChannel} | ${paymentMethod}] ${selectedProductName} ${quantity}개 ${memo ? '- ' + memo : ''}`,
      source: "직접 입력"
     };
    
     setLedgerEntries((prev) => [ledgerItem, ...prev]);
    setSelectedLedgerId(entryId);
    showMessage("매출 직접 입력 내역이 성공적으로 반영되었습니다.");
    goLedger("ledger-sales", "매출");
  } catch (error){
    console.error(error);
    showMessage("DB 저장 중 오류가 발생하였습니다.")
  }
  };


  const uploadedFileName = uploadedFile ? (typeof uploadedFile === "string" ? uploadedFile : uploadedFile.name || "") : "";
  const isDeliveryFile = uploadedFileName.includes("배달");
  const parsedData = uploadedFile ? {
    fileName: uploadedFileName,
    channelType: isDeliveryFile ? "배달앱 정산 명세서" : "POS 시스템 정산 명세서",
    totalSales: isDeliveryFile ? 1480000 : 2350000,
    commission: isDeliveryFile ? 185000 : 35000,
    netAmount: isDeliveryFile ? 1295000 : 2315000,
    items: isDeliveryFile ? [
      { category: "커피", name: "아메리카노", totalAmount: 675000, count: 150 },
      { category: "커피", name: "바닐라라떼", totalAmount: 440000, count: 80 },
      { category: "디저트", name: "치즈케이크", totalAmount: 365000, count: 54 }
    ] : [
      { category: "커피", name: "아메리카노", totalAmount: 1215000, count: 270 },
      { category: "커피", name: "카페라떼", totalAmount: 650000, count: 130 },
      { category: "음료", name: "자몽에이드", totalAmount: 485000, count: 81 }
    ]
  } : null;

  // 파일 정산 데이터 장부 반영 핸들러
  const handleSaveFileData = () => {
    if (!parsedData) return;
    fileEntrySeq.current += 1;
    const entryId = `LED-FILE-${fileEntrySeq.current}`;
    const ledgerItem = {
      id: entryId,
      date: "2026-06-24",
      type: "매출",
      category: parsedData.channelType,
      amount: parsedData.netAmount,
      memo: `[${parsedData.channelType} 파일 반영] 총매출: ${parsedData.totalSales.toLocaleString()}원 / 수수료: ${parsedData.commission.toLocaleString()}원`,
      source: "파일 업로드"
    };

    setLedgerEntries((prev) => [ledgerItem, ...prev]);
    setSelectedLedgerId(entryId);
    if (setUploadedFile) setUploadedFile(null); // 초기화
    showMessage(`${parsedData.channelType} 정산 데이터가 장부에 반영되었습니다.`);
    goLedger("ledger-sales", "매출");
  };

  if (!page.includes("sales-input")) return null;

  return (
    <>
      {/* 요구사항 3: uploadedFile 존재 유무 척도를 기준으로 조건부 스위칭 렌더링 */}
      {!uploadedFile ? (
        // ==========================================
        // [화면 A] 직접 입력 버튼으로 들어온 경우 (ExpenseInputPage 스타일 유사 계승)
        // ==========================================
        <Screen title="매출 직접 입력" subtitle="상품별 판매 시간대와 결제 방식을 선택하고 세부 품목 판매 수량을 입력합니다.">
          <div className="expense-style-form-container">
            
            <section className="card form-block-card">
              <div className="section-heading-row simple">
                <h3>매출 세부 항목 입력</h3>
              </div>
              
              <div className="input-grid-two-column">
                <div className="form-control-group">
                  <label>판매 일자</label>
                  <input type="date" value={salesDate} onChange={(e) => setSalesDate(e.target.value)} />
                </div>

                <div className="form-control-group">
                  <label>상품 판매 시간대 (30분 단위)</label>
                  <select value={selectedTime} onChange={(e) => setSelectedTime(e.target.value)}>
                    {TIME_OPTIONS.map(time => (
                      <option key={time} value={time}>{time}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* 판매 채널 드롭다운 배치 */}
              <div className="input-grid-two-column">
                <div className="form-control-group">
                  <label>판매 채널</label>
                  <select value={salesChannel} onChange={(e) => setSalesChannel(e.target.value)}>
                    {CHANNEL_OPTIONS.map(channel => (
                      <option key={channel} value={channel}>{channel}</option>
                    ))}
                  </select>
                </div>

                <div className="form-control-group">
                  <label>상품 결제 방식</label>
                  <div className="custom-radio-row">
                    {["현금", "카드", "기타"].map((method) => (
                      <label key={method} className={`radio-chip-label ${paymentMethod === method ? "active" : ""}`}>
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
                  <select value={selectedCategory} onChange={(e) => handleCategoryChange(e.target.value)}>
                    {Object.keys(DB_PRODUCTS).map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div className="form-control-group">
                  <label>상품 이름</label>
                  <select value={selectedProductName} onChange={handleProductChange}>
                    {(DB_PRODUCTS[selectedCategory] || []).map(p => (
                      <option key={p.name} value={p.name}>{p.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="input-grid-two-column">
                <div className="form-control-group">
                  <label>상품 판매 금액 (단가 자동 매칭)</label>
                  <div className="disabled-input-wrapper">
                    <input type="text" value={`${productPrice.toLocaleString()} 원`} disabled />
                  </div>
                </div>

                <div className="form-control-group">
                  <label>상품 판매 수량</label>
                  <input 
                    type="number" 
                    min="1" 
                    value={quantity} 
                    onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 0))} 
                  />
                </div>
              </div>

              <div className="input-grid-two-column">
                <div className="form-control-group">
                  <label>최종 계산된 합계 금액</label>
                  <div className="highlight-amount-box">
                    {totalSalesAmount.toLocaleString()}원
                  </div>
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

              <div className="form-action-button-row">
                <button className="btn-unified btn-brown-secondary" onClick={() => goLedger("ledger-sales", "매출")}>취소</button>
                <button className="btn-unified btn-brown-primary" onClick={handleSaveDirectInput}>장부 저장 및 반영</button>
              </div>
            </section>
          </div>
        </Screen>
      ) : (
        // ==========================================
        // [화면 B] 요구사항 4: 파일 업로드 버튼으로 진입 후 자동 파싱 완료된 화면
        // ==========================================
        <Screen title="매출 파일 파싱 분석 결과" subtitle="업로드된 명세서 텍스트 데이터를 분석하여 항목별 매출액과 수수료를 추출했습니다.">
          <div className="file-analysis-container">
            {parsedData ? (
              <>
                <section className="card file-summary-card">
                  <div className="file-meta-header">
                    <span className={`file-type-badge ${parsedData.channelType.includes("배달") ? "delivery" : "pos"}`}>
                      {parsedData.channelType}
                    </span>
                    <h3>{parsedData.fileName}</h3>
                  </div>
                  
                  <div className="file-metrics-dashboard">
                    <div className="metric-box">
                      <span>추출된 총매출</span>
                      <b className="sales-text">+{parsedData.totalSales.toLocaleString()}원</b>
                    </div>
                    <div className="metric-box">
                      <span>공제 수수료액</span>
                      <b className="commission-text">-{parsedData.commission.toLocaleString()}원</b>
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
                      <p className="muted">명세서 내부에서 감지된 단일 상품 라인별 누적 정산 리스트입니다.</p>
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
                        <span><b className="source-tag manual">{item.category}</b></span>
                        <span className="product-name-txt">{item.name}</span>
                        <span>{item.count} 건</span>
                        <span className="positive-text">{item.totalAmount.toLocaleString()}원</span>
                      </div>
                    ))}
                  </div>

                  <div className="form-action-button-row" style={{ marginTop: "24px" }}>
                    <button className="btn-unified btn-brown-secondary" onClick={() => { if (setUploadedFile) setUploadedFile(null); goLedger("ledger-sales", "매출"); }}>다시 업로드</button>
                    <button className="btn-unified btn-brown-primary" onClick={handleSaveFileData}>이 데이터 장부에 최종 승인</button>
                  </div>
                </section>
              </>
            ) : (
              <div className="card loading-card">파일 데이터를 해독하고 있습니다...</div>
            )}
          </div>
        </Screen>
      )}

      {/* 내부 스타일 스코프 정의 세트 (ExpenseInputPage 및 브라운 계열 테마 믹스) */}
      <style>{`
        .expense-style-form-container, .file-analysis-container {
          display: flex;
          flex-direction: column;
          gap: 16px;
          margin-top: 4px;
        }
        
        .form-block-card, .file-summary-card, .itemized-grid-card {
          padding: 24px;
          border-radius: 8px;
          background: #ffffff;
          box-shadow: 0 1px 3px rgba(0,0,0,0.05);
        }

        .input-grid-two-column {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
          margin-bottom: 14px;
        }

        .form-control-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .form-control-group label {
          font-size: 13px;
          font-weight: 600;
          color: #4b5563;
        }

        .form-control-group input, .form-control-group select {
          height: 38px;
          padding: 0 12px;
          border: 1px solid #d1d5db;
          border-radius: 6px;
          font-size: 14px;
          background-color: #fff;
          outline: none;
          box-sizing: border-box;
        }

        .disabled-input-wrapper input {
          background-color: #f3f4f6;
          color: #6b7280;
          cursor: not-allowed;
          font-weight: 500;
        }

        /* 라디오 토글 칩 디자인 */
        .custom-radio-row {
          display: flex;
          gap: 8px;
          height: 38px;
        }

        .radio-chip-label {
          flex: 1;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border: 1px solid #d1d5db;
          border-radius: 6px;
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          background-color: #fff;
          transition: all 0.2s;
        }

        .radio-chip-label input[type="radio"] {
          display: none;
        }

        .radio-chip-label.active {
          border-color: #6b5343;
          background-color: #f7f5f3;
          color: #6b5343;
          font-weight: 600;
        }

        /* 합계금액 하이라이트 박스 */
        .highlight-amount-box {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          height: 38px;
          padding: 0 14px;
          background-color: #fdfaf7;
          border: 1px dashed #d9d2cc;
          border-radius: 6px;
          font-size: 15px;
          font-weight: 700;
          color: #b45309;
          box-sizing: border-box;
        }

        .form-action-button-row {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          margin-top: 20px;
          padding-top: 16px;
          border-top: 1px solid #f3f4f6;
        }

        /* 브라운 컬러 계열 통일 */
        .btn-unified {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          height: 40px;
          padding: 0 22px;
          font-size: 14px;
          font-weight: 500;
          border-radius: 6px;
          cursor: pointer;
          border: none;
          box-sizing: border-box;
        }

        .btn-brown-primary {
          background-color: #6b5343;
          color: #ffffff;
        }
        .btn-brown-primary:hover {
          background-color: #533f32;
        }

        .btn-brown-secondary {
          background-color: #f7f5f3;
          color: #5c4b40;
          border: 1px solid #d9d2cc;
        }

        /* 파싱 대시보드 구조 스타일 */
        .file-meta-header {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 16px;
        }

        .file-type-badge {
          padding: 4px 10px;
          font-size: 11px;
          font-weight: 600;
          border-radius: 4px;
        }

        .file-type-badge.delivery {
          background-color: #eff6ff;
          color: #2563eb;
          border: 1px solid #bfdbfe;
        }

        .file-type-badge.pos {
          background-color: #f0fdf4;
          color: #16a34a;
          border: 1px solid #bbf7d0;
        }

        .file-metrics-dashboard {
          display: grid;
          grid-template-columns: 1fr 1fr 1.3fr;
          gap: 14px;
          background-color: #f9fafb;
          padding: 16px;
          border-radius: 8px;
        }

        .metric-box {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .metric-box span {
          font-size: 12px;
          color: #6b7280;
        }

        .metric-box b {
          font-size: 18px;
          font-weight: 700;
        }

        .metric-box.total-highlight b {
          color: #6b5343;
        }

        .sales-text { color: #dc2626; }
        .commission-text { color: #2563eb; }

        .table-head-row {
          background-color: #f9fafb;
          font-weight: 600;
          border-bottom: 1px solid #e5e7eb;
        }

        .table-item-row {
          border-bottom: 1px solid #f3f4f6;
        }
        
        .product-name-txt {
          font-weight: 500;
          color: #1f2937;
        }
      `}</style>
    </>
  );
}
