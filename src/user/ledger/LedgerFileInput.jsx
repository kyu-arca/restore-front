import { useState, useEffect } from "react";

export default function SalesMappingReviewScreen({ ctx, uploadedFile }) {
  const { go, showMessage } = ctx;
  const [isAnalyzing, setIsAnalyzing] = useState(true);
  const [mockMappedData, setMockMappedData] = useState([]);

  useEffect(() => {
    // 💡 변경 포인트: uploadedFile이 없더라도 안내 메시지를 띄우고 
    // 화면 흐름이 깨지지 않도록 가상 파일을 매핑하여 시뮬레이션을 진행합니다.
    const fileName = uploadedFile?.name || "정산_거래내역서_가상파일.xlsx";

    const timer = setTimeout(() => {
      setIsAnalyzing(false);
      setMockMappedData([
        { id: 1, originalText: "아메리카노 HOT (기본)", mappedCategory: "커피", mappedProduct: "아메리카노", qty: 12, amount: 54000, status: "success" },
        { id: 2, originalText: "카페라떼 ICE 변경", mappedCategory: "커피", mappedProduct: "카페라떼", qty: 5, amount: 25000, status: "success" },
        { id: 3, originalText: "크로플+바닐라아이스크림 추가", mappedCategory: "디저트", mappedProduct: "크로플", qty: 3, amount: 12600, status: "success" },
        { id: 4, originalText: "자몽 에이드 1L 대용량", mappedCategory: "음료", mappedProduct: "자몽에이드", qty: 2, amount: 12000, status: "warning" },
      ]);
      showMessage("AI 분석 및 데이터 구조 매핑이 완료되었습니다. 내역을 검토해주세요.");
    }, 2000);

    return () => clearTimeout(timer);
  }, [uploadedFile]); // uploadedFile 변경 감지

  const handleCategoryChange = (id, newCategory) => {
    setMockMappedData(prev =>
      prev.map(item => (item.id === id ? { ...item, mappedCategory: newCategory } : item))
    );
  };

  const handleConfirmSave = () => {
    showMessage("검토 완료된 데이터가 성공적으로 장부에 반영(DB 저장)되었습니다.");
    go("ledger-main"); 
  };

  // 현재 분석중일 때 보여주는 화면 로직
  if (isAnalyzing) {
    return (
      <div className="card loading-analysis-box">
        <div className="spinner-animation">🔄</div>
        <h3>AI가 명세서 파일을 분석하고 있습니다...</h3>
        {/* 💡 파일명이 없어도 안전하게 '업로드된 명세서'로 표기되게 예외 처리 */}
        <p>파일 명: <strong>{uploadedFile?.name || "업로드된 명세서 파일"}</strong></p>
        <p>텍스트 추출 및 내부 표준 데이터 카테고리 맵을 매칭하는 중입니다. 잠시만 기다려주세요.</p>
      </div>
    );
  }

  return (
    <div className="card mapping-review-container">
      <div className="review-header">
        <h2>📄 AI 데이터 매핑 검토</h2>
        <p>업로드하신 <strong>{uploadedFile?.name || "명세서"}</strong>에서 추출된 내역입니다. 시스템 항목과 잘못 매핑된 부분이 있다면 수정 후 저장해주세요.</p>
      </div>

      <div className="review-summary-kpis">
        <div className="kpi-chip">
          <span>추출된 총 항목</span>
          <strong>{mockMappedData.length}건</strong>
        </div>
        <div className="kpi-chip">
          <span>정산 총 금액</span>
          <strong>{mockMappedData.reduce((sum, item) => sum + item.amount, 0).toLocaleString()}원</strong>
        </div>
        <div className="kpi-chip success-rate">
          <span>AI 매칭 신뢰도</span>
          <strong>94.8%</strong>
        </div>
      </div>

      <div className="responsive-data-table mapping-table">
        <div className="data-row data-head mapping-grid-layout">
          <span>영수증/명세서 원본 텍스트</span>
          <span className="cell-center">매핑 카테고리</span>
          <span className="cell-center">매핑 매칭 상품</span>
          <span className="cell-center">수량</span>
          <span className="cell-center">금액</span>
          <span className="cell-center">상태</span>
        </div>

        {mockMappedData.map((item) => (
          <div className={`data-row mapping-grid-layout item-status-${item.status}`} key={item.id}>
            <span className="original-text" title={item.originalText}>🔍 {item.originalText}</span>
            <span className="cell-center">
              <select 
                className="filter-select mini-select" 
                value={item.mappedCategory}
                onChange={(e) => handleCategoryChange(item.id, e.target.value)}
              >
                <option value="커피">커피</option>
                <option value="디저트">디저트</option>
                <option value="음료">음료</option>
              </select>
            </span>
            <span className="cell-center font-medium">{item.mappedProduct}</span>
            <span className="cell-center">{item.qty}개</span>
            <span className="cell-center font-bold">{item.amount.toLocaleString()}원</span>
            <span className="cell-center">
              <span className={`status-tag ${item.status}`}>
                {item.status === "success" ? "자동매칭 완료" : "재확인 필요"}
              </span>
            </span>
          </div>
        ))}
      </div>

      <div className="review-action-row">
        <button className="btn-unified btn-brown-secondary" onClick={() => go("ledger-main")}>
          취소하고 돌아가기
        </button>
        <button className="btn-unified btn-brown-primary" onClick={handleConfirmSave}>
          확인 및 장부 저장하기 ➔
        </button>
      </div>
    </div>
  );
}