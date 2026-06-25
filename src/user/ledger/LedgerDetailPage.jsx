import React, { useState, useMemo } from 'react';

// 임의 데이터 (DB 데이터 가트너 역할)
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

// 손실 상세 초기 데이터 수정 (필터 매칭을 위해 관련 데이터 구조 세분화)
const INITIAL_LOSSES = [
  { id: 'l1', reasonCategory: "재고 폐기", productCategory: "커피", name: "카페라떼", memo: "매일우유 12팩 폐기 (유통기한 만료)", price: "42,000원" },
  { id: 'l2', reasonCategory: "주문 취소", productCategory: "디저트", name: "조각케이크", memo: "고객 단순 변심으로 인한 배달앱 오배송 취소", price: "24,500원" },
  { id: 'l3', reasonCategory: "재고 폐기", productCategory: "상품", name: "원두 500g", memo: "포장 봉투 파손으로 인한 원두 폐기", price: "35,000원" }
];

export default function LedgerDetailScreen({ ctx }) {
  const {
    FooterActions, Screen, go, goLedger, goSalesInput,
    ledgerEntries, page, requestConfirm, selectedLedgerId, showMessage,
  } = ctx;

  // 상태 관리
  const [salesFilters, setSalesFilters] = useState({ channel: "전체 판매채널", method: "전체 결제수단", category: "전체 카테고리", product: "전체 상품" });
  const [displayedSales, setDisplayedSales] = useState(INITIAL_SALES);

  const [expenseFilters, setExpenseFilters] = useState({ category: "전체 카테고리", type: "전체 유형" });
  const [displayedExpenses, setDisplayedExpenses] = useState(INITIAL_EXPENSES);

  // --- 손실 필터 상태 고도화 (사유 카테고리, 상품 카테고리, 상품명 추가) ---
  const [lossFilters, setLossFilters] = useState({ reasonCategory: "전체 사유", productCategory: "전체 카테고리", product: "전체 상품" });
  const [displayedLosses, setDisplayedLosses] = useState(INITIAL_LOSSES);

  const [deleteReason, setDeleteReason] = useState("");

  // 선택 삭제 관련 상태
  const [isSalesSelectMode, setIsSalesSelectMode] = useState(false);
  const [selectedSalesIds, setSelectedSalesIds] = useState([]);

  const [isExpenseSelectMode, setIsExpenseSelectMode] = useState(false);
  const [selectedExpenseIds, setSelectedExpenseIds] = useState([]);

  const [isLossSelectMode, setIsLossSelectMode] = useState(false);
  const [selectedLossIds, setSelectedLossIds] = useState([]);

  // 매출 필터링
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
    showMessage("매출 필터가 적용되었습니다.");
  };

  // 지출 필터링
  const handleApplyExpenseFilter = () => {
    const filtered = INITIAL_EXPENSES.filter(row => {
      const matchCat = expenseFilters.category === "전체 카테고리" || row.category === expenseFilters.category;
      const matchType = expenseFilters.type === "전체 유형" || row.type === expenseFilters.type;
      return matchCat && matchType;
    });
    setDisplayedExpenses(filtered);
    setIsExpenseSelectMode(false);
    setSelectedExpenseIds([]);
    showMessage("지출 필터가 적용되었습니다.");
  };

  // --- 손실 필터링 기능 고도화 ---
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
    showMessage("손실 필터가 적용되었습니다.");
  };

  // 매출 선택 삭제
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

  // 지출 선택 삭제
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

  // 손실 선택 삭제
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

  const btnStyle = {
    backgroundColor: '#8B4513',
    color: '#FFFFFF',
    padding: '8px 20px',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: 'bold',
    fontSize: '14px',
    whiteSpace: 'nowrap',
    minWidth: '80px',
    height: '38px'
  };

  return (
    <>
      {page === "ledger-detail" && (() => {
        const entry = ledgerEntries.find((item) => item.id === selectedLedgerId) || ledgerEntries[0];
        
        return (
          <Screen title="장부 상세" subtitle="입력한 매출과 지출 데이터를 상세 조회하고 수정·삭제합니다.">
            <section className="card ledger-detail-summary">
              <div><small>장부 날짜</small><b>{entry?.date || "-"}</b></div>
              <div><small>총 매출</small><b>{(entry?.sales || 0).toLocaleString()}원</b></div>
              <div><small>총지출</small><b>{(entry?.expense || 0).toLocaleString()}원</b></div>
              <div><small>순이익</small><b>{((entry?.sales || 0) - (entry?.expense || 0)).toLocaleString()}원</b></div>
            </section>

            {/* 매출 상세 섹션 */}
            <section className="card new-design-section">
              <div className="section-heading-row">
                <h3>매출 상세</h3>
                <div className="custom-button-group">
                  {isSalesSelectMode && (
                    <button className="custom-btn btn-ghost" onClick={() => { setIsSalesSelectMode(false); setSelectedSalesIds([]); }}>취소</button>
                  )}
                  <button className="custom-btn btn-ghost" onClick={goSalesInput} disabled={isSalesSelectMode}>수정</button>
                  <button 
                    className={`custom-btn ${isSalesSelectMode ? "btn-danger-solid" : "btn-danger-outline"}`} 
                    onClick={handleSalesDeleteClick}
                  >
                    {isSalesSelectMode ? `삭제 (${selectedSalesIds.length})` : "선택 삭제"}
                  </button>
                </div>
              </div>

              <div className="ledger-detail-filters">
                <select onChange={(e) => setSalesFilters({...salesFilters, channel: e.target.value})}>
                  <option>전체 판매채널</option><option>오프라인</option><option>배달앱</option>
                </select>
                <select onChange={(e) => setSalesFilters({...salesFilters, method: e.target.value})}>
                  <option>전체 결제수단</option><option>카드</option><option>현금</option>
                </select>
                <select onChange={(e) => setSalesFilters({...salesFilters, category: e.target.value})}>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <select onChange={(e) => setSalesFilters({...salesFilters, product: e.target.value})}>
                  <option value="전체 상품">전체 상품</option>
                  {PRODUCTS.filter(p => salesFilters.category === "전체 카테고리" || p.category === salesFilters.category).map(p => (
                    <option key={p.id} value={p.name}>{p.name}</option>
                  ))}
                </select>
                <button onClick={handleApplySalesFilter} style={btnStyle}>조회</button>
              </div>

              <div className="modern-list-container">
                {displayedSales.length === 0 ? (
                  <div className="empty-list">조회된 매출 내역이 없습니다.</div>
                ) : (
                  displayedSales.map((item) => {
                    const isChecked = selectedSalesIds.includes(item.id);
                    return (
                      <div 
                        key={item.id} 
                        className={`modern-list-item ${isSalesSelectMode ? 'clickable-mode' : ''} ${isChecked ? 'item-selected' : ''}`}
                        onClick={() => isSalesSelectMode && toggleSalesSelection(item.id)}
                      >
                        {isSalesSelectMode && (
                          <div className="custom-checkbox-container">
                            <input type="checkbox" checked={isChecked} readOnly className="real-hidden-checkbox"/>
                            <div className={`custom-checkbox-ui ${isChecked ? 'checked' : ''}`}></div>
                          </div>
                        )}
                        <div className="item-body">
                          <div className="item-main-info">
                            <span className="badge channel-badge">{item.channel}</span>
                            <strong className="item-title">{item.name}</strong>
                            <span className="item-subtext">{item.category} · {item.method}</span>
                          </div>
                          <div className="item-right-info">
                            <span className="item-price sales-color">{item.price}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </section>

            {/* 지출 섹션 */}
            <section className="card new-design-section">
              <div className="section-heading-row">
                <h3>지출 상세</h3>
                <div className="custom-button-group">
                  {isExpenseSelectMode && (
                    <button className="custom-btn btn-ghost" onClick={() => { setIsExpenseSelectMode(false); setSelectedExpenseIds([]); }}>취소</button>
                  )}
                  <button className="custom-btn btn-ghost" onClick={() => go("expense-input")} disabled={isExpenseSelectMode}>수정</button>
                  <button 
                    className={`custom-btn ${isExpenseSelectMode ? "btn-danger-solid" : "btn-danger-outline"}`} 
                    onClick={handleExpenseDeleteClick}
                  >
                    {isExpenseSelectMode ? `삭제 (${selectedExpenseIds.length})` : "선택 삭제"}
                  </button>
                </div>
              </div>

              <div className="ledger-detail-filters">
                <select onChange={(e) => setExpenseFilters({...expenseFilters, category: e.target.value})}>
                  <option>전체 카테고리</option><option>재료비</option><option>광고비</option><option>인건비</option>
                </select>
                <select onChange={(e) => setExpenseFilters({...expenseFilters, type: e.target.value})}>
                  <option>전체 유형</option><option>고정비</option><option>변동비</option>
                </select>
                <button onClick={handleApplyExpenseFilter} style={btnStyle}>조회</button>
              </div>

              <div className="modern-list-container">
                {displayedExpenses.length === 0 ? (
                  <div className="empty-list">조회된 지출 내역이 없습니다.</div>
                ) : (
                  displayedExpenses.map((item) => {
                    const isChecked = selectedExpenseIds.includes(item.id);
                    return (
                      <div 
                        key={item.id} 
                        className={`modern-list-item ${isExpenseSelectMode ? 'clickable-mode' : ''} ${isChecked ? 'item-selected' : ''}`}
                        onClick={() => isExpenseSelectMode && toggleExpenseSelection(item.id)}
                      >
                        {isExpenseSelectMode && (
                          <div className="custom-checkbox-container">
                            <input type="checkbox" checked={isChecked} readOnly className="real-hidden-checkbox"/>
                            <div className={`custom-checkbox-ui ${isChecked ? 'checked' : ''}`}></div>
                          </div>
                        )}
                        <div className="item-body">
                          <div className="item-main-info">
                            <span className="badge expense-badge">{item.category}</span>
                            <strong className="item-title">{item.memo}</strong>
                            <span className="item-subtext">{item.type}</span>
                          </div>
                          <div className="item-right-info">
                            <span className="item-price expense-color">{item.price}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </section>

            {/* 손실 상세 섹션 (요청 조건 반영 동적 필터 구현) */}
            <section className="card new-design-section">
              <div className="section-heading-row">
                <h3>손실 상세</h3>
                <div className="custom-button-group">
                  {isLossSelectMode && (
                    <button className="custom-btn btn-ghost" onClick={() => { setIsLossSelectMode(false); setSelectedLossIds([]); }}>취소</button>
                  )}
                  <button className="custom-btn btn-ghost" onClick={() => go("loss-input")} disabled={isLossSelectMode}>수정</button>
                  <button 
                    className={`custom-btn ${isLossSelectMode ? "btn-danger-solid" : "btn-danger-outline"}`} 
                    onClick={handleLossDeleteClick}
                  >
                    {isLossSelectMode ? `삭제 (${selectedLossIds.length})` : "선택 삭제"}
                  </button>
                </div>
              </div>

              {/* 고도화된 3단계 손실 필터 바 */}
              <div className="ledger-detail-filters">
                {/* 1. 손실 사유 카테고리 셀렉트 */}
                <select onChange={(e) => setLossFilters({...lossFilters, reasonCategory: e.target.value})}>
                  <option value="전체 사유">전체 사유</option>
                  <option value="재고 폐기">재고 폐기</option>
                  <option value="주문 취소">주문 취소</option>
                </select>

                {/* 2. 상품 카테고리 셀렉트 (DB 카테고리 데이터 바인딩) */}
                <select 
                  value={lossFilters.productCategory}
                  onChange={(e) => setLossFilters({...lossFilters, productCategory: e.target.value, product: "전체 상품"})}
                >
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>

                {/* 3. 상품명 셀렉트 (선택한 상품 카테고리에 맞춰 리스트 분기 처리) */}
                <select 
                  value={lossFilters.product}
                  onChange={(e) => setLossFilters({...lossFilters, product: e.target.value})}
                >
                  <option value="전체 상품">전체 상품</option>
                  {PRODUCTS.filter(p => lossFilters.productCategory === "전체 카테고리" || p.category === lossFilters.productCategory).map(p => (
                    <option key={p.id} value={p.name}>{p.name}</option>
                  ))}
                </select>

                <button onClick={handleApplyLossFilter} style={btnStyle}>조회</button>
              </div>

              <div className="modern-list-container">
                {displayedLosses.length === 0 ? (
                  <div className="empty-list">조회된 손실 내역이 없습니다.</div>
                ) : (
                  displayedLosses.map((item) => {
                    const isChecked = selectedLossIds.includes(item.id);
                    return (
                      <div 
                        key={item.id} 
                        className={`modern-list-item ${isLossSelectMode ? 'clickable-mode' : ''} ${isChecked ? 'item-selected' : ''}`}
                        onClick={() => isLossSelectMode && toggleLossSelection(item.id)}
                      >
                        {isLossSelectMode && (
                          <div className="custom-checkbox-container">
                            <input type="checkbox" checked={isChecked} readOnly className="real-hidden-checkbox"/>
                            <div className={`custom-checkbox-ui ${isChecked ? 'checked' : ''}`}></div>
                          </div>
                        )}
                        <div className="item-body">
                          <div className="item-main-info">
                            <span className="badge loss-badge">{item.reasonCategory}</span>
                            <strong className="item-title">{item.memo}</strong>
                            <span className="item-subtext">{item.productCategory} · {item.name}</span>
                          </div>
                          <div className="item-right-info">
                            <span className="item-price loss-color">{item.price}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </section>
            
            <FooterActions>
              <button 
                className="danger-button" 
                onClick={() => requestConfirm({ 
                  title: "장부 전체 삭제", 
                  message: (
                    <div className="confirm-content">
                      <p style={{marginBottom: "2px"}}>장부 전체를 삭제하면 AI 진단에 혼선이 생길 수 있습니다. </p>
                      <p> 정말 삭제하시겠습니까?</p>
                      <textarea 
                        placeholder="삭제 사유를 입력해주세요."
                        value={deleteReason}
                        onChange={(e) => setDeleteReason(e.target.value)}
                        style={{ width: '100%', minHeight: '100px', padding: '12px', boxSizing: 'border-box' }}
                      />
                    </div>
                  ),
                  confirmLabel: "삭제하기",
                  isConfirmDisabled: deleteReason.trim().length === 0, 
                  onConfirm: () => {
                    console.log("삭제 사유:", deleteReason);
                    showMessage("장부가 삭제되었습니다.");
                    setDeleteReason(""); 
                  }
                })}
              >
                장부 전체 삭제
              </button>
            </FooterActions>
          </Screen>
        );
      })()}

      <style>{`
        /* 상단 타이틀 및 버튼 레이아웃 고정 (밀림 현상 완벽 차단) */
        .section-heading-row {
          display: flex !important;
          justify-content: space-between !important;
          align-items: center !important;
          height: 42px !important;
          margin-bottom: 20px !important;
        }

        .custom-button-group {
          display: flex !important;
          gap: 8px !important;
          align-items: center !important;
        }

        /* 상세 카드 내부 버튼들 규격 완전 통일 */
        .custom-btn {
          height: 36px !important;
          padding: 0 16px !important;
          font-size: 14px !important;
          font-weight: 600 !important;
          border-radius: 6px !important;
          box-sizing: border-box !important;
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          cursor: pointer !important;
          transition: all 0.2s ease;
          border: 1px solid transparent;
        }

        .btn-ghost {
          background-color: #f7f5f0 !important;
          border: 1px solid #e1d8c5 !important;
          color: #4a3e3d !important;
        }
        .btn-ghost:disabled {
          opacity: 0.4 !important;
          cursor: not-allowed !important;
        }

        .btn-danger-outline {
          background-color: #ffffff !important;
          border: 1px solid #d9534f !important;
          color: #d9534f !important;
        }

        .btn-danger-solid {
          background-color: #d9534f !important;
          color: #ffffff !important;
        }

        /* 고급 리스트 디자인 */
        .modern-list-container {
          display: flex;
          flex-direction: column;
          gap: 10px;
          margin-top: 16px;
        }

        .modern-list-item {
          display: flex;
          align-items: center;
          padding: 14px 18px;
          background-color: #fdfcfb;
          border: 1px solid #f0eae1;
          border-radius: 10px;
          transition: all 0.2s ease;
          box-sizing: border-box;
        }
        
        .modern-list-item.clickable-mode {
          cursor: pointer;
        }
        .modern-list-item.clickable-mode:hover {
          background-color: #f7f4ee;
          border-color: #dcd3c1;
        }
        .modern-list-item.item-selected {
          background-color: #fff5f5 !important;
          border-color: #ffcccc !important;
        }

        .item-body {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex: 1;
        }

        .item-main-info {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
        }

        .item-title {
          font-size: 15px;
          color: #2b2524;
          font-weight: 600;
        }

        .item-subtext {
          font-size: 13px;
          color: #8c827e;
        }

        .item-price {
          font-size: 16px;
          font-weight: 700;
        }
        
        .sales-color { color: #2e7d32; }
        .expense-color { color: #c62828; }
        .loss-color { color: #e65100; } 

        /* 배지 디자인 */
        .badge {
          padding: 3px 8px;
          border-radius: 4px;
          font-size: 11px;
          font-weight: bold;
        }
        .channel-badge { background-color: #e8f5e9; color: #2e7d32; }
        .expense-badge { background-color: #ffebee; color: #c62828; }
        .loss-badge { background-color: #fff3e0; color: #e65100; } 
        
        .empty-list {
          text-align: center;
          padding: 30px 0;
          color: #a19794;
          font-size: 14px;
        }

        /* 체크박스 완전 투명화 및 하이라이트/외곽선 제거 커스텀 UI */
        .custom-checkbox-container {
          position: relative;
          width: 20px;
          height: 20px;
          margin-right: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .real-hidden-checkbox {
          position: absolute;
          width: 100% !important;
          height: 100% !important;
          opacity: 0 !important; 
          margin: 0 !important;
          z-index: 2;
          outline: none !important;
          border: none !important;
        }

        .custom-checkbox-ui {
          width: 18px;
          height: 18px;
          border: 2px solid #c8beaa;
          border-radius: 4px;
          background-color: #ffffff;
          box-sizing: border-box;
          transition: all 0.15s ease;
          z-index: 1;
        }

        .custom-checkbox-ui.checked {
          background-color: #d9534f;
          border-color: #d9534f;
          position: relative;
        }
        .custom-checkbox-ui.checked::after {
          content: '';
          position: absolute;
          left: 4px;
          top: 1px;
          width: 4px;
          height: 7px;
          border: solid white;
          border-width: 0 2px 2px 0;
          transform: rotate(45deg);
        }

        /* 컨펌 팝업 내부의 우상단 나가기(X) 닫기버튼 강제 영구 삭제 */
        div[class*="modal"] button[class*="close"],
        div[class*="modal"] svg[class*="close"],
        div[class*="modal"] .close-btn,
        div[class*="modal"] > button:first-child,
        .confirm-content ~ button {
          display: none !important;
          visibility: hidden !important;
          opacity: 0 !important;
        }

        /* 팝업 내부 하단 버튼 구조 매칭 */
        .modal-button-group,
        footer,
        div[class*="modal"] > div:last-child {
          display: flex !important;
          gap: 12px !important;
          margin-top: 20px !important;
          align-items: center !important;       
          justify-content: flex-end !important;  
        }

        /* 팝업 전용 취소/삭제 버튼 크기 균일화 고정 */
        .confirm-content ~ footer button,
        button.danger-button ~ .modal button,
        div[class*="modal"] button,
        .modal-button-group button,
        footer button,
        .cancel-btn {
          height: 40px !important;       
          padding: 0 20px !important;    
          font-size: 14px !important;
          font-weight: bold !important;
          border-radius: 8px !important; 
          box-sizing: border-box !important;
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          vertical-align: middle !important;
          line-height: 1 !important;
          margin: 0 !important;          
        }

        .cancel-btn, 
        footer button:not(.danger-button):not([class*="confirm"]) {
          background-color: #fcfbfa !important;
          border: 1px solid #e6dec9 !important;
          color: #4a3b32 !important;
        }
      `}</style>
    </>
  );
}
