import React, { useState, useMemo } from 'react';

// 임의 데이터 (기존 데이터 유지)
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
  { id: 'l1', reasonCategory: "재고 폐기", productCategory: "커피", name: "카페라떼", memo: "매일우유 12팩 폐기", price: "42,000원" },
  { id: 'l2', reasonCategory: "주문 취소", productCategory: "디저트", name: "조각케이크", memo: "오배송 취소", price: "24,500원" },
  { id: 'l3', reasonCategory: "재고 폐기", productCategory: "상품", name: "원두 500g", memo: "포장 봉투 파손 폐기", price: "35,000원" }
];

export default function LedgerDetailScreen({ ctx }) {
  const {
    FooterActions, Screen, go, goFactor, goLedger, goSalesInput,
    ledgerEntries, page, requestConfirm, selectedLedgerId, showMessage,
  } = ctx;

  const [deleteReason, setDeleteReason] = useState("");

  if (page !== "ledger-detail") return null;

  return (
    <>
      {(() => {
        // 현재 선택된 장부 데이터 매핑
        const entry = ledgerEntries.find((item) => item.id === selectedLedgerId) || ledgerEntries[0];
        
        // 데이터 안전 파싱 및 연산 기초값 지정
        const totalSales = entry?.sales || 0;
        const pureExpense = entry?.expense || 0;
        const totalLoss = entry?.loss || 101500; // 샘플용 기본 손실액 지정
        
        // ⭐️ 핵심 수정 포인트: 총 지출(지출 + 손실 합산) 및 순이익 연산 공식 변경
        const combinedExpense = pureExpense + totalLoss;
        const netProfit = totalSales - combinedExpense;
        
        return (
          <Screen title="장부 요약" subtitle="입력한 매출과 지출 데이터를 상세 조회하고 수정·삭제합니다.">
            
            {/* 상단 메인 요약 카드 (연산 로직 수정 적용) */}
            <section className="card ledger-detail-summary">
              <div><small>장부 날짜</small><b>{entry?.date || "-"}</b></div>
              <div><small>총 매출</small><b>{totalSales.toLocaleString()}원</b></div>
              {/* 총 지출 항목에 지출 + 손실 합산 금액 반영 */}
              <div><small>총 지출 + 손실</small><b>{combinedExpense.toLocaleString()}원</b></div>
              {/* 매출 - (지출 + 손실) 공식으로 도출된 순이익 반영 */}
              <div><small>최종 순이익</small><b>{netProfit.toLocaleString()}원</b></div>
            </section>

            {/* 가로 행 구조 (미니 목록 통합 뷰) */}
            <section className="ledger-factors-row">
              
              {/* 1. 매출 섹션 */}
              <div className="card factor-summary-box">
                <div className="factor-header">
                  <div className="header-title-group">
                    <span className="badge channel-badge">매출</span>
                    <span className="factor-total-val sales-color">{totalSales.toLocaleString()}원</span>
                  </div>
                  <button className="custom-btn btn-ghost mini-go-btn" onClick={() => goFactor("ledger-factor-detail", "매출")}>
                    상세보기 &gt;
                  </button>
                </div>
                
                <div className="mini-list-container">
                  {INITIAL_SALES.slice(0, 3).map((item) => (
                    <div key={item.id} className="mini-list-item">
                      <div className="mini-item-info">
                        <strong className="mini-item-title">{item.name}</strong>
                        <span className="mini-item-sub">{item.channel} · {item.method}</span>
                      </div>
                      <span className="mini-item-price sales-color">{item.price}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* 2. 지출 섹션 */}
              <div className="card factor-summary-box">
                <div className="factor-header">
                  <div className="header-title-group">
                    <span className="badge expense-badge">지출</span>
                    <span className="factor-total-val expense-color">{pureExpense.toLocaleString()}원</span>
                  </div>
                  <button className="custom-btn btn-ghost mini-go-btn" onClick={() => goFactor("ledger-factor-detail", "지출")}>
                    상세보기 &gt;
                  </button>
                </div>

                <div className="mini-list-container">
                  {INITIAL_EXPENSES.slice(0, 3).map((item) => (
                    <div key={item.id} className="mini-list-item">
                      <div className="mini-item-info">
                        <strong className="mini-item-title">{item.memo}</strong>
                        <span className="mini-item-sub">{item.category} · {item.type}</span>
                      </div>
                      <span className="mini-item-price expense-color">{item.price}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* 3. 손실 섹션 */}
              <div className="card factor-summary-box">
                <div className="factor-header">
                  <div className="header-title-group">
                    <span className="badge loss-badge">손실</span>
                    <span className="factor-total-val loss-color">{totalLoss.toLocaleString()}원</span>
                  </div>
                  <button className="custom-btn btn-ghost mini-go-btn" onClick={() => goFactor("ledger-factor-detail", "손실")}>
                    상세보기 &gt;
                  </button>
                </div>

                <div className="mini-list-container">
                  {INITIAL_LOSSES.slice(0, 3).map((item) => (
                    <div key={item.id} className="mini-list-item">
                      <div className="mini-item-info">
                        <strong className="mini-item-title">{item.memo}</strong>
                        <span className="mini-item-sub">{item.reasonCategory} · {item.name}</span>
                      </div>
                      <span className="mini-item-price loss-color">{item.price}</span>
                    </div>
                  ))}
                </div>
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

      <style>{styleMarkup}</style>
    </>
  );
}

const styleMarkup = `
  .ledger-factors-row { 
    display: flex !important; 
    gap: 14px !important; 
    width: 100% !important; 
    box-sizing: border-box !important;
    margin-top: 12px !important;
    margin-bottom: 24px !important;
  }
  
  .factor-summary-box { 
    flex: 1 !important; 
    display: flex !important; 
    flex-direction: column !important; 
    gap: 14px !important; 
    padding: 16px !important;
    background-color: #ffffff !important;
    border: 1px solid #f0eae1 !important;
    border-radius: 12px !important;
  }
  
  .factor-header { 
    display: flex !important; 
    justify-content: space-between !important; 
    align-items: center !important; 
    width: 100% !important; 
    border-bottom: 1px solid #f5f0e8 !important;
    padding-bottom: 10px !important;
  }

  .header-title-group {
    display: flex !important;
    align-items: center !important;
    gap: 8px !important;
  }

  .factor-total-val {
    font-size: 15px !important;
    font-weight: 700 !important;
  }
  
  .mini-go-btn {
    height: 26px !important;
    padding: 0 8px !important;
    font-size: 11px !important;
    font-weight: 600 !important;
    border-radius: 4px !important;
  }

  .mini-list-container {
    display: flex !important;
    flex-direction: column !important;
    gap: 8px !important;
  }

  .mini-list-item {
    display: flex !important;
    justify-content: space-between !important;
    align-items: center !important;
    padding: 8px 10px !important;
    background-color: #fdfcfb !important;
    border: 1px solid #fcfaf7 !important;
    border-radius: 6px !important;
  }

  .mini-item-info {
    display: flex !important;
    flex-direction: column !important;
    gap: 2px !important;
    max-width: 65% !important;
  }

  .mini-item-title {
    font-size: 13px !important;
    color: #2b2524 !important;
    white-space: nowrap !important;
    overflow: hidden !important;
    text-overflow: ellipsis !important;
  }

  .mini-item-sub {
    font-size: 11px !important;
    color: #8c827e !important;
  }

  .mini-item-price {
    font-size: 12px !important;
    font-weight: 700 !important;
  }

  .sales-color { color: #2e7d32 !important; } 
  .expense-color { color: #c62828 !important; } 
  .loss-color { color: #e65100 !important; } 

  .badge { padding: 3px 6px; border-radius: 4px; font-size: 11px; font-weight: bold; }
  .channel-badge { background-color: #e8f5e9; color: #2e7d32; }
  .expense-badge { background-color: #ffebee; color: #c62828; }
  .loss-badge { background-color: #fff3e0; color: #e65100; }

  .custom-btn { height: 36px; padding: 0 16px; font-size: 14px; font-weight: 600; border-radius: 6px; box-sizing: border-box; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; transition: all 0.2s ease; border: 1px solid transparent; }
  .btn-ghost { background-color: #f7f5f0 !important; border: 1px solid #e1d8c5 !important; color: #4a3e3d !important; }
`;
