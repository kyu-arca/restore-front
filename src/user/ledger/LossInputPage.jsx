import { useState, useEffect } from "react";

// DB의 product 테이블 Mock Data 구조 정의 (SalesInputPage와 동기화)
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

export default function LossInputScreen({ ctx }) {
  const {
    Screen,
    goLedger,
    page,
    setLedgerEntries,
    setSelectedLedgerId,
    showMessage,
    // ExpenseInputPage 구조를 벤치마킹하여 컨텍스트 상태나 로컬 상태로 연동 가능한 변수 정의
    lossCategories = ["유통기한 경과", "조리/제조 실수", "원재료 변질", "고객 반품/취소", "기타 사유"],
    setLossCategories
  } = ctx;

  // 만약 ctx에 해당 상태 관리 함수가 없을 경우를 대비한 컴포넌트 로컬 폴백 상태 정의
  const [localLossCategories, setLocalLossCategories] = useState([
    "유통기한 경과",
    "조리/제조 실수",
    "원재료 변질",
    "고객 반품/취소",
    "기타 사유"
  ]);

  const currentCategories = setLossCategories ? lossCategories : localLossCategories;
  const updateCategories = setLossCategories ? setLossCategories : setLocalLossCategories;

  // --- 상태 관리 정의 ---
  const [lossDate, setLossDate] = useState("2026-06-24");
  const [selectedCategory, setSelectedCategory] = useState("커피");
  const [selectedProductName, setSelectedProductName] = useState("아메리카노");
  const [productPrice, setProductPrice] = useState(4500);
  const [quantity, setQuantity] = useState(1);
  const [wasteReason, setWasteReason] = useState(currentCategories[0] || "유통기한 경과");
  const [memo, setMemo] = useState("");
  const [newLossCategory, setNewLossCategory] = useState("");

  // 카테고리 변경 시 상품 이름 및 단가 자동 매칭 변경 유도
  useEffect(() => {
    const products = DB_PRODUCTS[selectedCategory] || [];
    if (products.length > 0) {
      setSelectedProductName(products[0].name);
      setProductPrice(products[0].price);
    }
  }, [selectedCategory]);

  // 상품 이름 변경 시 단가 자동 매칭
  const handleProductChange = (e) => {
    const prodName = e.target.value;
    setSelectedProductName(prodName);
    const matched = DB_PRODUCTS[selectedCategory]?.find(p => p.name === prodName);
    if (matched) {
      setProductPrice(matched.price);
    }
  };

  // 신규 손실 사유 추가 핸들러 (ExpenseInputPage 패턴 계승)
  const addLossCategory = () => {
    const value = newLossCategory.trim();
    if (!value) return showMessage("추가할 손실 사유를 입력하세요.");
    if (currentCategories.includes(value)) return showMessage("이미 등록된 손실 사유입니다.");
    
    updateCategories((prev) => [...prev, value]);
    setNewLossCategory("");
    showMessage("손실 사유 카테고리가 성공적으로 추가되었습니다.");
  };

  // 총 손실 금액 계산 (단가 * 수량)
  const totalLossAmount = productPrice * quantity;

  // 손실 내역 저장 핸들러
  const handleSaveLossInput = () => {
    const entryId = `LED-${Date.now()}`;
    const ledgerItem = {
      id: entryId,
      date: lossDate,
      type: "손실",
      category: selectedCategory,
      amount: totalLossAmount,
      memo: `[${wasteReason}] ${selectedProductName} ${quantity}개 분실/폐기 ${memo ? '- ' + memo : ''}`,
      source: "직접 입력" // 손실 내역 구분용
    };

    setLedgerEntries((prev) => [ledgerItem, ...prev]);
    setSelectedLedgerId(entryId);
    showMessage("손실 폐기 입력 내역이 성공적으로 반영되었습니다.");
    goLedger("ledger-loss", "손실");
  };

  if (page !== "loss-input") return null;

  return (
    <>
      <Screen title="손실 폐기 입력" subtitle="폐기 및 손실이 발생한 원재료나 상품을 선택하고 손실 금액을 장부에 반영합니다.">
        <div className="expense-style-form-container">
          
          {/* 손실 세부 항목 입력 폼 */}
          <section className="card form-block-card">
            <div className="section-heading-row simple">
              <h3>손실 세부 항목 입력</h3>
            </div>
            
            <div className="input-grid-two-column">
              <div className="form-control-group">
                <label>손실/폐기 일자</label>
                <input type="date" value={lossDate} onChange={(e) => setLossDate(e.target.value)} />
              </div>

              <div className="form-control-group">
                <label>손실 사유 유형</label>
                <select value={wasteReason} onChange={(e) => setWasteReason(e.target.value)}>
                  {currentCategories.map(reason => (
                    <option key={reason} value={reason}>{reason}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="input-grid-two-column">
              <div className="form-control-group">
                <label>품목 카테고리</label>
                <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
                  {Object.keys(DB_PRODUCTS).map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="form-control-group">
                <label>품목/상품 이름</label>
                <select value={selectedProductName} onChange={handleProductChange}>
                  {(DB_PRODUCTS[selectedCategory] || []).map(p => (
                    <option key={p.name} value={p.name}>{p.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="input-grid-two-column">
              <div className="form-control-group">
                <label>손실 품목 단가 (자동 매칭)</label>
                <div className="disabled-input-wrapper">
                  <input type="text" value={`${productPrice.toLocaleString()} 원`} disabled />
                </div>
              </div>

              <div className="form-control-group">
                <label>폐기/손실 수량</label>
                <input 
                  type="number" 
                  min="1" 
                  value={quantity} 
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 0))} 
                />
              </div>
            </div>

            <div className="form-control-group" style={{ marginTop: "6px" }}>
              <label>최종 계산된 손실 합계 금액</label>
              <div className="highlight-amount-box waste-highlight">
                {totalLossAmount.toLocaleString()}원
              </div>
            </div>

            <div className="form-control-group" style={{ marginTop: "12px" }}>
              <label>상세 메모 (선택사항)</label>
              <input 
                type="text" 
                placeholder="예: 조리 누락으로 인한 자체 폐기, 재고 실사 차이 등" 
                value={memo} 
                onChange={(e) => setMemo(e.target.value)} 
              />
            </div>

            <div className="form-action-button-row">
              <button className="btn-unified btn-brown-secondary" onClick={() => goLedger("ledger-loss", "손실")}>취소</button>
              <button className="btn-unified btn-brown-primary" onClick={handleSaveLossInput}>장부 저장 및 반영</button>
            </div>
          </section>

          {/* 요구사항 계승: 손실 사유 카테고리 동적 관리 매니저 카드 추가 */}
          <section className="card management-inline-manager">
            <div className="section-heading-row">
              <div>
                <h3>손실 사유 카테고리 관리</h3>
                <p className="muted">손실 입력 시 사유 선택 드롭다운 목록에 반영될 항목을 직접 추가하고 관리합니다.</p>
              </div>
            </div>
            
            <div className="chip-row">
              {currentCategories.map((category) => (
                <span className="chip active" key={category}>{category}</span>
              ))}
            </div>

            <div className="inline-form">
              <input 
                value={newLossCategory} 
                onChange={(event) => setNewLossCategory(event.target.value)} 
                placeholder="예: 배달 중 파손, 직원의 시식 폐기" 
              />
              <button className="ghost" type="button" onClick={addLossCategory}>사유 추가</button>
            </div>
          </section>

        </div>
      </Screen>

      <style>{`
        .expense-style-form-container {
          display: flex;
          flex-direction: column;
          gap: 16px;
          margin-top: 4px;
        }
        
        .form-block-card, .management-inline-manager {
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

        .highlight-amount-box {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          height: 42px;
          padding: 0 14px;
          background-color: #fdfaf7;
          border: 1px dashed #d9d2cc;
          border-radius: 6px;
          font-size: 16px;
          font-weight: 700;
        }

        .highlight-amount-box.waste-highlight {
          background-color: #fef2f2;
          border-color: #fca5a5;
          color: #dc2626;
        }

        .form-action-button-row {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          margin-top: 20px;
          padding-top: 16px;
          border-top: 1px solid #f3f4f6;
        }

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
        .btn-brown-secondary:hover {
          background-color: #ede9e4;
        }

        /* 카테고리 인라인 관리 매니저 CSS 스타일링 세트 */
        .management-inline-manager .section-heading-row h3 {
          font-size: 16px;
          font-weight: 600;
          margin: 0 0 4px 0;
          color: #1f2937;
        }
        
        .management-inline-manager .muted {
          font-size: 13px;
          color: #6b7280;
          margin: 0;
        }

        .chip-row {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin: 16px 0;
        }

        .chip {
          display: inline-flex;
          align-items: center;
          height: 28px;
          padding: 0 12px;
          font-size: 12px;
          font-weight: 500;
          border-radius: 9999px;
          background-color: #f3f4f6;
          color: #374151;
        }

        .chip.active {
          background-color: #f7f5f3;
          color: #6b5343;
          border: 1px solid #e1dad5;
        }

        .inline-form {
          display: flex;
          gap: 8px;
          max-width: 480px;
        }

        .inline-form input {
          flex: 1;
          height: 38px;
          padding: 0 12px;
          border: 1px solid #d1d5db;
          border-radius: 6px;
          font-size: 14px;
          outline: none;
        }

        .inline-form button.ghost {
          height: 38px;
          padding: 0 16px;
          background: none;
          border: 1px solid #6b5343;
          color: #6b5343;
          font-weight: 600;
          font-size: 13px;
          border-radius: 6px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .inline-form button.ghost:hover {
          background-color: #f7f5f3;
        }
      `}</style>
    </>
  );
}
