import React, { useState, useEffect } from 'react';

const CATEGORIES = ["전체 카테고리", "커피", "디저트", "상품"];
const PRODUCTS = [
  { id: 1, name: "아메리카노", category: "커피" },
  { id: 2, name: "카페라떼", category: "커피" },
  { id: 3, name: "조각케이크", category: "디저트" },
  { id: 4, name: "원두 500g", category: "상품" }
];

const INITIAL_SALES = [
  { id: 's1', channel: "오프라인", name: "아메리카노", category: "커피", method: "카드", price: "765,000원" },
  { id: 's2', channel: "배달앱", name: "카페라떼", category: "커피", method: "플랫폼 정산", price: "580,000원" },
  { id: 's3', channel: "스마트스토어", name: "원두 500g", category: "상품", method: "카드", price: "500,000원" }
];

const INITIAL_EXPENSES = [
  { id: 'e1', category: "재료비", type: "변동비", memo: "원두 및 우유 입고", price: "486,000원" },
  { id: 'e2', category: "광고비", type: "변동비", memo: "배달앱 프로모션", price: "150,000원" },
  { id: 'e3', category: "인건비", type: "고정비", memo: "일일 인건비", price: "150,000원" }
];

const INITIAL_LOSSES = [
  { id: 'l1', reasonCategory: "재고 폐기", productCategory: "커피", name: "카페라떼", memo: "매일우유 12팩 폐기 (유통기한 만료)", price: "42,000원" },
  { id: 'l2', reasonCategory: "주문 취소", productCategory: "디저트", name: "조각케이크", memo: "고객 단순 변심으로 인한 배달앱 오배송 취소", price: "24,500원" },
  { id: 'l3', reasonCategory: "재고 폐기", productCategory: "상품", name: "원두 500g", memo: "포장 봉투 파손으로 인한 원두 폐기", price: "35,000원" }
];

export default function LedgerFactorsDetailPage({ ctx }) {
  const {
    Screen, go, goFactor, goLedger, goSalesInput, page, requestConfirm, showMessage, ledgerTab,
    ledgerEntries, selectedLedgerId, FooterActions
  } = ctx;

  const currentFactor = ledgerTab === "매출" ? "sales" : ledgerTab === "지출" ? "expense" : "loss";
  
  if (page !== "ledger-factor-detail") return null;

  const entry = (ledgerEntries || []).find((item) => item.id === selectedLedgerId) || (ledgerEntries || [])[0];

  // 각 필터의 명확한 초기 기본 객체 선언
  const DEFAULT_SALES_FILTERS = { channel: "전체 판매채널", method: "전체 결제수단", category: "전체 카테고리", product: "전체 상품" };
  const DEFAULT_EXPENSE_FILTERS = { category: "전체 카테고리", type: "전체 유형" };
  const DEFAULT_LOSS_FILTERS = { reasonCategory: "전체 사유", productCategory: "전체 카테고리", product: "전체 상품" };

  const [salesFilters, setSalesFilters] = useState(DEFAULT_SALES_FILTERS);
  const [displayedSales, setDisplayedSales] = useState(INITIAL_SALES);
  const [expenseFilters, setExpenseFilters] = useState(DEFAULT_EXPENSE_FILTERS);
  const [displayedExpenses, setDisplayedExpenses] = useState(INITIAL_EXPENSES);
  const [lossFilters, setLossFilters] = useState(DEFAULT_LOSS_FILTERS);
  const [displayedLosses, setDisplayedLosses] = useState(INITIAL_LOSSES);

  const [isSalesSelectMode, setIsSalesSelectMode] = useState(false);
  const [selectedSalesIds, setSelectedSalesIds] = useState([]);
  const [isExpenseSelectMode, setIsExpenseSelectMode] = useState(false);
  const [selectedExpenseIds, setSelectedExpenseIds] = useState([]);
  const [isLossSelectMode, setIsLossSelectMode] = useState(false);
  const [selectedLossIds, setSelectedLossIds] = useState([]);

  const [salesLimit, setSalesLimit] = useState(20);
  const [expenseLimit, setExpenseLimit] = useState(20);
  const [lossLimit, setLossLimit] = useState(20);

  useEffect(() => {
    handleResetAllFilters(false); // 탭 전환 시 자동 리셋 트리거
  }, [currentFactor]);

  // 변경 사항 ⭐️: 검색 필터 일괄 리셋을 총괄하는 코어 핸들러 로직 구현
  const handleResetAllFilters = (notify = true) => {
    if (currentFactor === "sales") {
      setSalesFilters(DEFAULT_SALES_FILTERS);
      setDisplayedSales(INITIAL_SALES);
      setSalesLimit(20);
    } else if (currentFactor === "expense") {
      setExpenseFilters(DEFAULT_EXPENSE_FILTERS);
      setDisplayedExpenses(INITIAL_EXPENSES);
      setExpenseLimit(20);
    } else if (currentFactor === "loss") {
      setLossFilters(DEFAULT_LOSS_FILTERS);
      setDisplayedLosses(INITIAL_LOSSES);
      setLossLimit(20);
    }
    if (notify) showMessage("검색 필터가 초기화되었습니다.");
  };

  const handleApplySalesFilter = () => {
    const filtered = INITIAL_SALES.filter(row => {
      const matchChannel = salesFilters.channel === "전체 판매채널" || row.channel === salesFilters.channel;
      const matchMethod = salesFilters.method === "전체 결제수단" || row.method === salesFilters.method;
      const matchCategory = salesFilters.category === "전체 카테고리" || row.category === salesFilters.category;
      const matchProduct = salesFilters.product === "전체 상품" || row.name === salesFilters.product;
      return matchChannel && matchMethod && matchCategory && matchProduct;
    });
    setDisplayedSales(filtered);
    setIsSalesSelectMode(false);
    setSelectedSalesIds([]);
    setSalesLimit(20);
    showMessage("매출 필터가 적용되었습니다.");
  };

  const handleApplyExpenseFilter = () => {
    const filtered = INITIAL_EXPENSES.filter(row => {
      const matchCat = expenseFilters.category === "전체 카테고리" || row.category === expenseFilters.category;
      const matchType = expenseFilters.type === "전체 유형" || row.type === expenseFilters.type;
      return matchCat && matchType;
    });
    setDisplayedExpenses(filtered);
    setIsExpenseSelectMode(false);
    setSelectedExpenseIds([]);
    setExpenseLimit(20);
    showMessage("지출 필터가 적용되었습니다.");
  };

  const handleApplyLossFilter = () => {
    const filtered = INITIAL_LOSSES.filter(row => {
      const matchReason = lossFilters.reasonCategory === "전체 사유" || row.reasonCategory === lossFilters.reasonCategory;
      const matchProdCat = lossFilters.productCategory === "전체 카테고리" || row.productCategory === lossFilters.productCategory;
      const matchProd = lossFilters.product === "전체 상품" || row.name === lossFilters.product;
      return matchReason && matchProdCat && matchProd;
    });
    setDisplayedLosses(filtered);
    setIsLossSelectMode(false);
    setSelectedLossIds([]);
    setLossLimit(20);
    showMessage("손실 필터가 적용되었습니다.");
  };

  const handleSalesDeleteClick = () => {
    if (!isSalesSelectMode) {
      setIsSalesSelectMode(true);
      setSelectedSalesIds([]);
    } else {
      if (selectedSalesIds.length === 0) {
        showMessage("삭제할 매출 항목을 선택해주세요.");
        return;
      }
      requestConfirm({
        title: "선택 항목 삭제",
        message: `선택하신 ${selectedSalesIds.length}개의 매출 내역을 정말 삭제하시겠습니까?`,
        confirmLabel: "삭제하기",
        onConfirm: () => {
          setDisplayedSales(prev => prev.filter(item => !selectedSalesIds.includes(item.id)));
          setIsSalesSelectMode(false);
          setSelectedSalesIds([]);
          showMessage("선택한 매출이 삭제되었습니다.");
        }
      });
    }
  };

  const handleExpenseDeleteClick = () => {
    if (!isExpenseSelectMode) {
      setIsExpenseSelectMode(true);
      setSelectedExpenseIds([]);
    } else {
      if (selectedExpenseIds.length === 0) {
        showMessage("삭제할 지출 항목을 선택해주세요.");
        return;
      }
      requestConfirm({
        title: "선택 항목 삭제",
        message: `선택하신 ${selectedExpenseIds.length}개의 지출 내역을 정말 삭제하시겠습니까?`,
        confirmLabel: "삭제하기",
        onConfirm: () => {
          setDisplayedExpenses(prev => prev.filter(item => !selectedExpenseIds.includes(item.id)));
          setIsExpenseSelectMode(false);
          setSelectedExpenseIds([]);
          showMessage("선택한 지출이 삭제되었습니다.");
        }
      });
    }
  };

  const handleLossDeleteClick = () => {
    if (!isLossSelectMode) {
      setIsLossSelectMode(true);
      setSelectedLossIds([]);
    } else {
      if (selectedLossIds.length === 0) {
        showMessage("삭제할 손실 항목을 선택해주세요.");
        return;
      }
      requestConfirm({
        title: "선택 항목 삭제",
        message: `선택하신 ${selectedLossIds.length}개의 손실 내역을 정말 삭제하시겠습니까?`,
        confirmLabel: "삭제하기",
        onConfirm: () => {
          setDisplayedLosses(prev => prev.filter(item => !selectedLossIds.includes(item.id)));
          setIsLossSelectMode(false);
          setSelectedLossIds([]);
          showMessage("선택한 손실 내역이 삭제되었습니다.");
        }
      });
    }
  };

  const toggleSalesSelection = (id) => {
    setSelectedSalesIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const toggleExpenseSelection = (id) => {
    setSelectedExpenseIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const toggleLossSelection = (id) => {
    setSelectedLossIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const btnStyle = { backgroundColor: '#8B4513', color: '#FFFFFF', padding: '0 20px', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px', whiteSpace: 'nowrap', minWidth: '80px', height: '38px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' };

  return (
    <>
      <Screen 
        title={`${currentFactor === "sales" ? "매출" : currentFactor === "expense" ? "지출" : currentFactor === "loss" ? "손실" : "데이터 없음"} 상세 내역`}
        subtitle="조건 검색 및 목록 제어 기능을 통합 관리하는 공간입니다."
      >
        
        {/* 변경 사항 ⭐️: 비어보이던 레이아웃을 가운데 집중형 2개 분할 입체형 독립 카드로 수정 */}
<div className="summary-cards-centered-wrapper">
  {/* 좌측 박스: 날짜 */}
  <div className="card split-summary-box left-box">
    <span className="summary-mini-label">선택한 장부 날짜</span>
    <strong className="summary-main-value">{entry?.date || "-"}</strong>
  </div>
  
  {/* 우측 박스: currentFactor에 따라 클래스가 동적으로 변경됨 (sales-box, expense-box, loss-box) */}
  <div className={`card split-summary-box right-box ${
    currentFactor === "sales" ? "sales-box" : currentFactor === "expense" ? "expense-box" : "loss-box"
  }`}>
    <span className="summary-mini-label">해당 카테고리 총합 지표</span>
    
    {currentFactor === "sales" && (
      <strong className="summary-main-value sales-color">
        {(entry?.sales || 0).toLocaleString()}원
      </strong>
    )}
    {currentFactor === "expense" && (
      <strong className="summary-main-value expense-color">
        {(entry?.expense || 0).toLocaleString()}원
      </strong>
    )}
    {currentFactor === "loss" && (
      <strong className="summary-main-value loss-color">
        {(entry?.loss || 101500).toLocaleString()}원
      </strong>
    )}
  </div>
</div>

        {/* 1. 매출 구역 */}
        {currentFactor === "sales" && (
          <section className="card new-design-section">
            <div className="section-heading-row">
              <button className="custom-btn btn-ghost" onClick={() => go("ledger-detail")}>&lt; 장부 메인으로</button>
              <div className="custom-button-group">
                {isSalesSelectMode && <button className="custom-btn btn-ghost" onClick={() => { setIsSalesSelectMode(false); setSelectedSalesIds([]); }}>취소</button>}
                {/* 요구 사항 ⭐️: 수정버튼 옆에 필터 초기화 버튼 배치 구현 */}
                <button className="custom-btn btn-ghost" onClick={() => handleResetAllFilters(true)}>검색필터 초기화</button>
                <button className="custom-btn btn-ghost" onClick={goSalesInput} disabled={isSalesSelectMode}>수정</button>
                <button className={`custom-btn ${isSalesSelectMode ? "btn-danger-solid" : "btn-danger-outline"}`} onClick={handleSalesDeleteClick}>
                  {isSalesSelectMode ? `삭제 (${selectedSalesIds.length})` : "선택 삭제"}
                </button>
              </div>
            </div>

            <div className="ledger-detail-filters">
              <select value={salesFilters.channel} onChange={(e) => setSalesFilters({...salesFilters, channel: e.target.value})}><option>전체 판매채널</option><option>오프라인</option><option>배달앱</option></select>
              <select value={salesFilters.method} onChange={(e) => setSalesFilters({...salesFilters, method: e.target.value})}><option>전체 결제수단</option><option>카드</option><option>현금</option></select>
              <select value={salesFilters.category} onChange={(e) => setSalesFilters({...salesFilters, category: e.target.value})}>{CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}</select>
              <select value={salesFilters.product} onChange={(e) => setSalesFilters({...salesFilters, product: e.target.value})}><option value="전체 상품">전체 상품</option>{PRODUCTS.filter(p => salesFilters.category === "전체 카테고리" || p.category === salesFilters.category).map(p => <option key={p.id} value={p.name}>{p.name}</option>)}</select>
              <button onClick={handleApplySalesFilter} style={btnStyle}>조회</button>
            </div>

            <div className="modern-list-container">
              {displayedSales.length === 0 ? <div className="empty-list">조회된 매출 내역이 없습니다.</div> : (
                displayedSales.slice(0, salesLimit).map((item) => {
                  const isChecked = selectedSalesIds.includes(item.id);
                  return (
                    <div key={item.id} className={`modern-list-item ${isSalesSelectMode ? 'clickable-mode' : ''} ${isChecked ? 'item-selected' : ''}`} onClick={() => isSalesSelectMode && toggleSalesSelection(item.id)}>
                      {isSalesSelectMode && <div className="custom-checkbox-container"><input type="checkbox" checked={isChecked} readOnly className="real-hidden-checkbox"/><div className={`custom-checkbox-ui ${isChecked ? 'checked' : ''}`}></div></div>}
                      <div className="item-body">
                        <div className="item-main-info"><span className="badge channel-badge">{item.channel}</span><strong className="item-title">{item.name}</strong><span className="item-subtext">{item.category} · {item.method}</span></div>
                        <div><span className="item-price sales-color">{item.price}</span></div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
            {displayedSales.length > salesLimit && <button className="custom-btn btn-ghost" style={{width: '100%', marginTop: '16px'}} onClick={() => setSalesLimit(p => p + 20)}>더보기</button>}
          </section>
        )}

        {/* 2. 지출 구역 */}
        {currentFactor === "expense" && (
          <section className="card new-design-section">
            <div className="section-heading-row">
              <button className="custom-btn btn-ghost" onClick={() => go("ledger-detail")}>&lt; 장부 메인으로</button>
              <div className="custom-button-group">
                {isExpenseSelectMode && <button className="custom-btn btn-ghost" onClick={() => { setIsExpenseSelectMode(false); setSelectedExpenseIds([]); }}>취소</button>}
                {/* 요구 사항 ⭐️: 수정버튼 옆에 필터 초기화 버튼 배치 구현 */}
                <button className="custom-btn btn-ghost" onClick={() => handleResetAllFilters(true)}>검색필터 초기화</button>
                <button className="custom-btn btn-ghost" onClick={() => go("expense-input")} disabled={isExpenseSelectMode}>수정</button>
                <button className={`custom-btn ${isExpenseSelectMode ? "btn-danger-solid" : "btn-danger-outline"}`} onClick={handleExpenseDeleteClick}>
                  {isExpenseSelectMode ? `삭제 (${selectedExpenseIds.length})` : "선택 삭제"}
                </button>
              </div>
            </div>

            <div className="ledger-detail-filters">
              <select value={expenseFilters.category} onChange={(e) => setExpenseFilters({...expenseFilters, category: e.target.value})}><option>전체 카테고리</option><option>재료비</option><option>광고비</option><option>인건비</option></select>
              <select value={expenseFilters.type} onChange={(e) => setExpenseFilters({...expenseFilters, type: e.target.value})}><option>전체 유형</option><option>고정비</option><option>변동비</option></select>
              <button onClick={handleApplyExpenseFilter} style={btnStyle}>조회</button>
            </div>

            <div className="modern-list-container">
              {displayedExpenses.length === 0 ? <div className="empty-list">조회된 지출 내역이 없습니다.</div> : (
                displayedExpenses.slice(0, expenseLimit).map((item) => {
                  const isChecked = selectedExpenseIds.includes(item.id);
                  return (
                    <div key={item.id} className={`modern-list-item ${isExpenseSelectMode ? 'clickable-mode' : ''} ${isChecked ? 'item-selected' : ''}`} onClick={() => isExpenseSelectMode && toggleExpenseSelection(item.id)}>
                      {isExpenseSelectMode && <div className="custom-checkbox-container"><input type="checkbox" checked={isChecked} readOnly className="real-hidden-checkbox"/><div className={`custom-checkbox-ui ${isChecked ? 'checked' : ''}`}></div></div>}
                      <div className="item-body">
                        <div className="item-main-info"><span className="badge expense-badge">{item.category}</span><strong className="item-title">{item.memo}</strong><span className="item-subtext">{item.type}</span></div>
                        <div><span className="item-price expense-color">{item.price}</span></div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
            {displayedExpenses.length > expenseLimit && <button className="custom-btn btn-ghost" style={{width: '100%', marginTop: '16px'}} onClick={() => setExpenseLimit(p => p + 20)}>더보기</button>}
          </section>
        )}

        {/* 3. 손실 구역 */}
        {currentFactor === "loss" && (
          <section className="card new-design-section">
            <div className="section-heading-row">
              <button className="custom-btn btn-ghost" onClick={() => go("ledger-detail")}>&lt; 장부 메인으로</button>
              <div className="custom-button-group">
                {isLossSelectMode && <button className="custom-btn btn-ghost" onClick={() => { setIsLossSelectMode(false); setSelectedLossIds([]); }}>취소</button>}
                {/* 요구 사항 ⭐️: 수정버튼 옆에 필터 초기화 버튼 배치 구현 */}
                <button className="custom-btn btn-ghost" onClick={() => handleResetAllFilters(true)}>검색필터 초기화</button>
                <button className="custom-btn btn-ghost" onClick={() => go("loss-input")} disabled={isLossSelectMode}>수정</button>
                <button className={`custom-btn ${isLossSelectMode ? "btn-danger-solid" : "btn-danger-outline"}`} onClick={handleLossDeleteClick}>
                  {isLossSelectMode ? `삭제 (${selectedLossIds.length})` : "선택 삭제"}
                </button>
              </div>
            </div>

            <div className="ledger-detail-filters">
              <select value={lossFilters.reasonCategory} onChange={(e) => setLossFilters({...lossFilters, reasonCategory: e.target.value})}><option value="전체 사유">전체 사유</option><option value="재고 폐기">재고 폐기</option><option value="주문 취소">주문 취소</option></select>
              <select value={lossFilters.productCategory} onChange={(e) => setLossFilters({...lossFilters, productCategory: e.target.value, product: "전체 상품"})}>{CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}</select>
              <select value={lossFilters.product} onChange={(e) => setLossFilters({...lossFilters, product: e.target.value})}><option value="전체 상품">전체 상품</option>{PRODUCTS.filter(p => lossFilters.productCategory === "전체 카테고리" || p.category === lossFilters.productCategory).map(p => <option key={p.id} value={p.name}>{p.name}</option>)}</select>
              <button onClick={handleApplyLossFilter} style={btnStyle}>조회</button>
            </div>

            <div className="modern-list-container">
              {displayedLosses.length === 0 ? <div className="empty-list">조회된 손실 내역이 없습니다.</div> : (
                displayedLosses.slice(0, lossLimit).map((item) => {
                  const isChecked = selectedLossIds.includes(item.id);
                  return (
                    <div key={item.id} className={`modern-list-item ${isLossSelectMode ? 'clickable-mode' : ''} ${isChecked ? 'item-selected' : ''}`} onClick={() => isLossSelectMode && toggleLossSelection(item.id)}>
                      {isLossSelectMode && <div className="custom-checkbox-container"><input type="checkbox" checked={isChecked} readOnly className="real-hidden-checkbox"/><div className={`custom-checkbox-ui ${isChecked ? 'checked' : ''}`}></div></div>}
                      <div className="item-body">
                        <div className="item-main-info"><span className="badge loss-badge">{item.reasonCategory}</span><strong className="item-title">{item.memo}</strong><span className="item-subtext">{item.productCategory} · {item.name}</span></div>
                        <div><span className="item-price loss-color">{item.price}</span></div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
            {displayedLosses.length > lossLimit && <button className="custom-btn btn-ghost" style={{width: '100%', marginTop: '16px'}} onClick={() => setLossLimit(p => p + 20)}>더보기</button>}
          </section>
        )}

        {FooterActions && (
          <FooterActions>
            <div className="factor-nav-footer-row">
              {currentFactor === "sales" && (
                <>
                  <button className="custom-btn btn-ghost nav-footer-btn" onClick={() => goFactor("ledger-factor-detail", "지출")}>지출 상세 보기</button>
                  <button className="custom-btn btn-ghost nav-footer-btn" onClick={() => goFactor("ledger-factor-detail", "손실")}>손실 상세 보기</button>
                </>
              )}
              {currentFactor === "expense" && (
                <>
                  <button className="custom-btn btn-ghost nav-footer-btn" onClick={() => goFactor("ledger-factor-detail", "매출")}>매출 상세 보기</button>
                  <button className="custom-btn btn-ghost nav-footer-btn" onClick={() => goFactor("ledger-factor-detail", "손실")}>손실 상세 보기</button>
                </>
              )}
              {currentFactor === "loss" && (
                <>
                  <button className="custom-btn btn-ghost nav-footer-btn" onClick={() => goFactor("ledger-factor-detail", "매출")}>매출 상세 보기</button>
                  <button className="custom-btn btn-ghost nav-footer-btn" onClick={() => goFactor("ledger-factor-detail", "지출")}>지출 상세 보기</button>
                </>
              )}
            </div>
          </FooterActions>
        )}

        <style>{styleMarkup}</style>
      </Screen>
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
