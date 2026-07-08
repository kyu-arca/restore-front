import { useState } from "react";
import { getTodayDateInput } from "../../common/dateRangeUtils.js";

// DB의 product 테이블 Mock Data 구조 정의 (재료 및 재료별 단가 데이터 추가 확장)
const DB_PRODUCTS = {
  "커피": [
    { 
      name: "아메리카노", 
      price: 4500,
      ingredients: [
        { name: "원두(에스프레소)", price: 800 },
        { name: "테이크아웃 컵/홀더", price: 150 }
      ]
    },
    { 
      name: "카페라떼", 
      price: 5000,
      ingredients: [
        { name: "원두(에스프레소)", price: 800 },
        { name: "우유", price: 600 }
      ]
    },
    { name: "바닐라라떼", price: 5500, ingredients: [] }
  ],
  "디저트": [
    { 
      name: "치즈케이크", 
      price: 6800,
      ingredients: [
        { name: "치즈 케이크 생지", price: 3500 }
      ]
    },
    { name: "크로플", price: 4200, ingredients: [] },
    { name: "초코쿠키", price: 2500, ingredients: [] }
  ],
  "음료": [
    { name: "자몽에이드", price: 6000, ingredients: [] },
    { name: "딸기스무디", price: 6500, ingredients: [] },
    { name: "녹차라떼", price: 5500, ingredients: [] }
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
    lossCategories = ["유통기한 경과", "조리/제조 실수", "원재료 변질", "고객 반품/취소", "기타 사유"],
    setLossCategories
  } = ctx;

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
  const [lossDate, setLossDate] = useState(() => getTodayDateInput());
  const [selectedCategory, setSelectedCategory] = useState("커피");
  const [selectedProductName, setSelectedProductName] = useState("아메리카노");
  
  // 신규 추가: 재료 선택 및 직접 입력 상태
  const [selectedIngredientName, setSelectedIngredientName] = useState(""); // 드롭다운 선택용
  const [customIngredientName, setCustomIngredientName] = useState("");     // 직접 입력용
  
  const [productPrice, setProductPrice] = useState(4500); // 최종 적용될 단가
  const [quantity, setQuantity] = useState(1);
  const [wasteReason, setWasteReason] = useState(currentCategories[0] || "유통기한 경과");
  const [memo, setMemo] = useState("");
  const [newLossCategory, setNewLossCategory] = useState("");

  // 3. 상품 및 재료 상태 일괄 업데이트 함수 (핵심 로직)
  function updateProductDetails(prodName, category) {
    setSelectedProductName(prodName);

    const matchedProduct = DB_PRODUCTS[category]?.find(p => p.name === prodName);
    if (matchedProduct) {
      const ingredients = matchedProduct.ingredients || [];

      if (ingredients.length > 0) {
        // 등록된 재료가 있으면 첫 번째 재료를 기본값으로 세팅하고 재료 단가 적용
        setSelectedIngredientName(ingredients[0].name);
        setCustomIngredientName(""); // 직접 입력란 초기화
        setProductPrice(ingredients[0].price);
      } else {
        // 등록된 재료가 없으면 재료 선택을 '없음'으로 하고 완제품 단가 적용
        setSelectedIngredientName("");
        setCustomIngredientName("");
        setProductPrice(matchedProduct.price);
      }
    }
  }

  // 1. 카테고리 변경 시 상품 초기화
  const handleCategoryChange = (e) => {
    const nextCategory = e.target.value;
    setSelectedCategory(nextCategory);

    const products = DB_PRODUCTS[nextCategory] || [];
    if (products.length > 0) {
      updateProductDetails(products[0].name, nextCategory);
    }
  };

  // 2. 상품 변경 핸들러
  const handleProductChange = (e) => {
    updateProductDetails(e.target.value, selectedCategory);
  };

  // 4. 재료 드롭다운 선택 변경 핸들러
  const handleIngredientChange = (e) => {
    const ingName = e.target.value;
    setSelectedIngredientName(ingName);

    const matchedProduct = DB_PRODUCTS[selectedCategory]?.find(p => p.name === selectedProductName);
    
    if (ingName === "") {
      // '선택 안 함(완제품 전체)'을 고르면 상품 단가 복원
      setCustomIngredientName("");
      setProductPrice(matchedProduct ? matchedProduct.price : 0);
    } else if (ingName === "custom") {
      // '직접 입력'을 선택하면 단가를 일단 0원으로 두거나 사장님이 수정할 수 있게 유도 (여기서는 기본 0원 혹은 custom 관리)
      setProductPrice(0); 
    } else {
      // 특정 매칭 재료 선택 시 해당 재료 단가 적용
      const matchedIngredient = matchedProduct?.ingredients?.find(i => i.name === ingName);
      if (matchedIngredient) {
        setCustomIngredientName("");
        setProductPrice(matchedIngredient.price);
      }
    }
  };

  // 신규 손실 사유 추가 핸들러
  const addLossCategory = () => {
    const value = newLossCategory.trim();
    if (!value) return showMessage("추가할 손실 사유를 입력하세요.");
    if (currentCategories.includes(value)) return showMessage("이미 등록된 손실 사유입니다.");
    
    updateCategories((prev) => [...prev, value]);
    setNewLossCategory("");
    showMessage("손실 사유 카테고리가 성공적으로 추가되었습니다.");
  };

  // 총 손실 금액 계산
  const totalLossAmount = productPrice * quantity;

  // 손실 내역 저장 핸들러
  const handleSaveLossInput = () => {
    // 최종 손실 대상 명칭 결정 (재료 직접입력 > 선택된 재료 > 완제품 상품명)
    let lossTargetName = selectedProductName;
    if (selectedIngredientName === "custom" && customIngredientName.trim()) {
      lossTargetName = `${selectedProductName}(재료 직접입력: ${customIngredientName.trim()})`;
    } else if (selectedIngredientName && selectedIngredientName !== "custom") {
      lossTargetName = `${selectedProductName}(재료: ${selectedIngredientName})`;
    }

    const entryId = `LED-${Date.now()}`;
    const ledgerItem = {
      id: entryId,
      date: lossDate,
      type: "손실",
      category: selectedCategory,
      amount: totalLossAmount,
      memo: `[${wasteReason}] ${lossTargetName} ${quantity}개 분실/폐기 ${memo ? '- ' + memo : ''}`,
      source: "직접 입력"
    };

    setLedgerEntries((prev) => [ledgerItem, ...prev]);
    setSelectedLedgerId(entryId);
    showMessage("손실 폐기 입력 내역이 성공적으로 반영되었습니다.");
    goLedger("ledger-loss", "손실");
  };

  if (page !== "loss-input") return null;

  // 현재 선택된 상품의 재료 목록 배열 추출
  const currentIngredients = DB_PRODUCTS[selectedCategory]?.find(p => p.name === selectedProductName)?.ingredients || [];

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
                <select value={selectedCategory} onChange={handleCategoryChange}>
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

            {/* --- 신규 요구사항: 상품의 재료 선택 및 직접 입력 필드 구성 --- */}
            <div className="input-grid-two-column">
              <div className="form-control-group">
                <label>품목/상품의 재료 (선택)</label>
                <select value={selectedIngredientName} onChange={handleIngredientChange}>
                  <option value="">선택 안 함 (완제품 전체 손실)</option>
                  {currentIngredients.map(ing => (
                    <option key={ing.name} value={ing.name}>{ing.name}</option>
                  ))}
                  <option value="custom">💡 직접 입력하기</option>
                </select>
              </div>

              <div className="form-control-group">
                <label>품목/상품의 재료 직접 입력</label>
                <input 
                  type="text" 
                  placeholder="등록된 재료가 없을 때 직접 입력" 
                  value={customIngredientName}
                  onChange={(e) => setCustomIngredientName(e.target.value)}
                  disabled={selectedIngredientName !== "custom"}
                  style={{ backgroundColor: selectedIngredientName !== "custom" ? "#f3f4f6" : "#fff" }}
                />
              </div>
            </div>

            <div className="input-grid-two-column">
              <div className="form-control-group">
                <label>손실 품목 단가 {selectedIngredientName === "custom" ? "(직접 입력)" : "(자동 매칭)"}</label>
                <div className={selectedIngredientName === "custom" ? "input-wrapper" : "disabled-input-wrapper"}>
                  <input 
                    type={selectedIngredientName === "custom" ? "number" : "text"} 
                    value={selectedIngredientName === "custom" ? productPrice : `${productPrice.toLocaleString()} 원`} 
                    onChange={(e) => selectedIngredientName === "custom" && setProductPrice(Math.max(0, parseInt(e.target.value) || 0))}
                    disabled={selectedIngredientName !== "custom"} 
                  />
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

          {/* 손실 사유 카테고리 동적 관리 매니저 카드 */}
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
        /* 기존 스타일 유지 및 일부 보완 */
        .expense-style-form-container { display: flex; flex-direction: column; gap: 16px; margin-top: 4px; }
        .form-block-card, .management-inline-manager { padding: 24px; border-radius: 8px; background: #ffffff; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
        .input-grid-two-column { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 14px; }
        .form-control-group { display: flex; flex-direction: column; gap: 6px; }
        .form-control-group label { font-size: 13px; font-weight: 600; color: #4b5563; }
        .form-control-group input, .form-control-group select { height: 38px; padding: 0 12px; border: 1px solid #d1d5db; border-radius: 6px; font-size: 14px; background-color: #fff; outline: none; box-sizing: border-box; }
        .disabled-input-wrapper input { background-color: #f3f4f6; color: #6b7280; cursor: not-allowed; font-weight: 500; }
        .highlight-amount-box { display: flex; align-items: center; justify-content: flex-end; height: 42px; padding: 0 14px; background-color: #fdfaf7; border: 1px dashed #d9d2cc; border-radius: 6px; font-size: 16px; font-weight: 700; }
        .highlight-amount-box.waste-highlight { background-color: #fef2f2; border-color: #fca5a5; color: #dc2626; }
        .form-action-button-row { display: flex; justify-content: flex-end; gap: 10px; margin-top: 20px; padding-top: 16px; border-top: 1px solid #f3f4f6; }
        .btn-unified { display: inline-flex; align-items: center; justify-content: center; height: 40px; padding: 0 22px; font-size: 14px; font-weight: 500; border-radius: 6px; cursor: pointer; border: none; box-sizing: border-box; }
        .btn-brown-primary { background-color: #6b5343; color: #ffffff; }
        .btn-brown-primary:hover { background-color: #533f32; }
        .btn-brown-secondary { background-color: #f7f5f3; color: #5c4b40; border: 1px solid #d9d2cc; }
        .btn-brown-secondary:hover { background-color: #ede9e4; }
        .management-inline-manager .section-heading-row h3 { font-size: 16px; font-weight: 600; margin: 0 0 4px 0; color: #1f2937; }
        .management-inline-manager .muted { font-size: 13px; color: #6b7280; margin: 0; }
        .chip-row { display: flex; flex-wrap: wrap; gap: 8px; margin: 16px 0; }
        .chip { display: inline-flex; align-items: center; height: 28px; padding: 0 12px; font-size: 12px; font-weight: 500; border-radius: 9999px; background-color: #f3f4f6; color: #374151; }
        .chip.active { background-color: #f7f5f3; color: #6b5343; border: 1px solid #e1dad5; }
        .inline-form { display: flex; gap: 8px; max-width: 480px; }
        .inline-form input { flex: 1; height: 38px; padding: 0 12px; border: 1px solid #d1d5db; border-radius: 6px; font-size: 14px; outline: none; }
        .inline-form button.ghost { height: 38px; padding: 0 16px; background: none; border: 1px solid #6b5343; color: #6b5343; font-weight: 600; font-size: 13px; border-radius: 6px; cursor: pointer; transition: all 0.2s; }
        .inline-form button.ghost:hover { background-color: #f7f5f3; }
      `}</style>
    </>
  );
}
