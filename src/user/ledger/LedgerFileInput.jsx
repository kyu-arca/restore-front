import { useState, useEffect } from "react";

export default function SalesMappingReviewScreen({
  ctx,
  uploadedFile: uploadedFileProp,
  initialMappedData = [],
  onSaveToLedger,
}) {
  const { go, showMessage, uploadedFile: contextUploadedFile } = ctx;
  const uploadedFile = uploadedFileProp || contextUploadedFile;

  const [isAnalyzing, setIsAnalyzing] = useState(true);

  const [mappedData, setMappedData] = useState(() => initialMappedData || []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setMappedData(initialMappedData || []);
      setIsAnalyzing(false);
      showMessage("명세서 파일 분석 및 항목 매핑이 완료되었습니다.");
    }, 3000);

    return () => clearTimeout(timer);
  }, [initialMappedData, showMessage]);

  const handleCategoryChange = (id, newCategory) => {
    setMappedData((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, mappedCategory: newCategory } : item,
      ),
    );
  };

  const handleConfirmSave = () => {
    if (typeof onSaveToLedger === "function") {
      onSaveToLedger(mappedData);
      showMessage(
        "검토 완료된 데이터가 성공적으로 장부에 반영(DB 저장)되었습니다.",
      );
    } else {
      showMessage("정부 누적 시스템 연동에 실패하였습니다.");
    }
    go("ledger-main");
  };

  // 상단 요약바
  const totalItemsCount = mappedData.length;
  const totalAmount = mappedData.reduce(
    (sum, item) => sum + (item.amount || 0),
    0,
  );

  // 전체 항목 중 매칭 성공한 비율 계산
  const successCount = mappedData.filter(
    (item) => item.status === "success",
  ).length;
  const matchRate =
    totalItemsCount > 0
      ? ((successCount / totalItemsCount) * 100).toFixed(1)
      : 0;

  // 현재 분석중일 때 보여주는 화면 로직
  if (isAnalyzing) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "70vh",
          padding: "20px",
        }}
      >
        <div
          className="card"
          style={{
            maxWidth: "480px",
            width: "100%",
            textAlign: "center",
            padding: "40px 30px",
            boxShadow: "0 8px 24px rgba(0,0,0,0.06)",
            borderRadius: "16px",
            backgroundColor: "#ffffff",
          }}
        >
          {/* 동그란 원형 로딩 스피너 애니메이션 요소 */}
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              marginBottom: "24px",
            }}
          >
            <div
              style={{
                width: "50px",
                height: "50px",
                border: "4px solid #f3ece4",
                borderTop: "4px solid #8c7355",
                borderRadius: "50%",
                animation: "spin 1s linear infinite",
              }}
            />
          </div>
          {/* CSS Animation 등록을 위한 style 태그 삽입 */}
          <style>{`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `}</style>

          <h3
            style={{
              fontSize: "20px",
              fontWeight: "700",
              color: "#4a3b2c",
              marginBottom: "12px",
            }}
          >
            AI가 명세서 파일을 분석하고 있습니다
          </h3>
          <p
            style={{
              fontSize: "14px",
              backgroundColor: "#fbf9f6",
              padding: "10px 15px",
              borderRadius: "8px",
              display: "inline-block",
              color: "#7a6650",
              fontWeight: "600",
              marginBottom: "16px",
            }}
          >
            📄 {uploadedFile?.name || "업로드된 명세서 파일"}
          </p>
          <p
            style={{
              fontSize: "14px",
              color: "#8a8073",
              lineHeight: "1.5",
              margin: 0,
            }}
          >
            텍스트 추출 및 내부 표준 데이터 카테고리 맵을
            <br />
            정밀하게 대조하는 중입니다. 잠시만 기다려주세요.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "1024px", margin: "0 auto", padding: "20px 10px" }}>
      <div
        className="card mapping-review-container"
        style={{
          borderRadius: "16px",
          padding: "30px",
          boxShadow: "0 6px 20px rgba(0,0,0,0.04)",
        }}
      >
        <div
          className="review-header"
          style={{
            marginBottom: "24px",
            borderBottom: "1px solid #f0e7dd",
            paddingBottom: "16px",
          }}
        >
          <h3
            className="section-title"
            style={{
              fontSize: "22px",
              fontWeight: "700",
              color: "#4a3b2c",
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            📂 정산 내역 매핑 가상 검토
          </h3>
          <p
            className="section-desc"
            style={{
              fontSize: "14px",
              color: "#7a6e61",
              marginTop: "6px",
              lineHeight: "1.4",
            }}
          >
            사장님이 사전 등록하신 상품명과 정산서 내역을 대조했습니다.
            <span
              className="warning-color"
              style={{ fontWeight: "600", color: "#d97706" }}
            >
              {" "}
              [미등록 상품(확인)]
            </span>{" "}
            상태인 항목은 알맞은 카테고리를 선택해 주세요.
          </p>
        </div>

        {/* 상단 요약 통계 KPI 지표 */}
        <div
          className="review-summary-kpis"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "16px",
            marginBottom: "30px",
          }}
        >
          <div
            className="kpi-chip"
            style={{
              background: "#fcfbf9",
              border: "1px solid #ebdccb",
              padding: "16px",
              borderRadius: "12px",
            }}
          >
            <span
              style={{
                fontSize: "13px",
                color: "#8a7e72",
                display: "block",
                marginBottom: "4px",
              }}
            >
              추출된 총 항목 수
            </span>
            <strong style={{ fontSize: "20px", color: "#4a3b2c" }}>
              {totalItemsCount}건
            </strong>
          </div>
          <div
            className="kpi-chip"
            style={{
              background: "#fcfbf9",
              border: "1px solid #ebdccb",
              padding: "16px",
              borderRadius: "12px",
            }}
          >
            <span
              style={{
                fontSize: "13px",
                color: "#8a7e72",
                display: "block",
                marginBottom: "4px",
              }}
            >
              차감 반영 정산 총 금액
            </span>
            <strong
              className="sales-color"
              style={{ fontSize: "20px", color: "#b45309" }}
            >
              {totalAmount.toLocaleString()}원
            </strong>
          </div>
          <div
            className="kpi-chip success-rate"
            style={{
              background: "#f4f9f4",
              border: "1px solid #cce3cc",
              padding: "16px",
              borderRadius: "12px",
            }}
          >
            <span
              style={{
                fontSize: "13px",
                color: "#557a55",
                display: "block",
                marginBottom: "4px",
              }}
            >
              상품 정보 일치율
            </span>
            <strong style={{ fontSize: "20px", color: "#15803d" }}>
              {matchRate}%
            </strong>
          </div>
        </div>

        {/* 데이터 테이블 */}
        <div
          className="responsive-data-table mapping-table"
          style={{
            border: "1px solid #eaddcf",
            borderRadius: "12px",
            overflow: "hidden",
          }}
        >
          <div
            className="table-header mapping-grid-layout"
            style={{
              fontWeight: "bold",
              backgroundColor: "#f9f6f2",
              borderBottom: "2px solid #eaddcf",
              padding: "12px 16px",
              color: "#5c4d3c",
            }}
          >
            <span>명세서 원본 데이터</span>
            <span className="cell-center">카테고리</span>
            <span className="cell-center">상품명</span>
            <span className="cell-center">수량</span>
            <span className="cell-center">정산금액</span>
            <span className="cell-center">매칭 상태</span>
          </div>

          {/* 파싱된 행 데이터 바인딩 */}
          <div style={{ maxHeight: "450px", overflowY: "auto" }}>
            {mappedData.map((item) => (
              <div
                className={`data-row mapping-grid-layout item-status-${item.status}`}
                key={item.id}
                style={{
                  padding: "12px 16px",
                  borderBottom: "1px solid #f4ece4",
                  alignItems: "center",
                  backgroundColor: item.isOption ? "#fdfcfb" : "#ffffff",
                  paddingLeft: item.isOption ? "32px" : "16px",
                }}
              >
                <span
                  className="original-text"
                  title={item.originalText}
                  style={{
                    color: item.isOption ? "#8a8073" : "#33291e",
                    fontSize: item.isOption ? "13px" : "14px",
                  }}
                >
                  {item.isOption ? "↳ [추가]" : "🔍"}{" "}
                  {item.originalText.replace("  ↳ [추가] ", "")}
                </span>

                <span className="cell-center">
                  <select
                    className="filter-select mini-select"
                    value={item.mappedCategory}
                    onChange={(e) =>
                      handleCategoryChange(item.id, e.target.value)
                    }
                    style={{
                      padding: "4px 8px",
                      borderRadius: "6px",
                      border: "1px solid #cbd5e1",
                      fontSize: "13px",
                    }}
                  >
                    <option value="미분류">미분류</option>
                    <option value="치킨류">치킨류</option>
                    <option value="소스">소스</option>
                    <option value="음료">음료</option>
                    <option value="커피">커피</option>
                    <option value="디저트">디저트</option>
                  </select>
                </span>

                <span
                  className="cell-center font-medium"
                  style={{ fontSize: "14px" }}
                >
                  {item.mappedProduct}
                </span>
                <span
                  className="cell-center"
                  style={{ fontSize: "14px", color: "#64748b" }}
                >
                  {item.qty}개
                </span>
                <span
                  className="cell-center font-bold"
                  style={{ fontSize: "14px", color: "#334155" }}
                >
                  {item.amount > 0 ? `${item.amount.toLocaleString()}원` : "-"}
                </span>

                <span className="cell-center">
                  <span
                    className={`status-tag ${item.status}`}
                    style={{
                      padding: "4px 8px",
                      borderRadius: "6px",
                      fontSize: "12px",
                      fontWeight: "600",
                      backgroundColor:
                        item.status === "success" ? "#e6f4ea" : "#fef3c7",
                      color: item.status === "success" ? "#137333" : "#d97706",
                    }}
                  >
                    {item.status === "success"
                      ? "상품매칭 성공"
                      : "미등록 상품(확인)"}
                  </span>
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 하단 액션 버튼 영역 */}
        <div
          className="review-action-row"
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: "12px",
            marginTop: "28px",
          }}
        >
          <button
            className="btn-unified btn-brown-secondary"
            onClick={() => go("ledger-sales")}
            style={{ padding: "10px 20px", borderRadius: "8px" }}
          >
            취소하고 돌아가기
          </button>
          <button
            className="btn-unified btn-brown-primary"
            onClick={handleConfirmSave}
            style={{
              padding: "10px 24px",
              borderRadius: "8px",
              fontWeight: "600",
            }}
          >
            확인 및 장부 저장하기 ➔
          </button>
        </div>
      </div>
    </div>
  );
}
