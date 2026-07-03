import { useEffect, useState } from "react";
import { apiClient } from "../../common/apiClient.js";
import "./LedgerSectionCommon.css";

const CATEGORY_OPTIONS = [
  "미분류",
  "치킨류",
  "소스",
  "음료",
  "커피",
  "디저트",
  "옵션/소스",
];

const formatWon = (value) => `${Number(value || 0).toLocaleString()}원`;

const getInitialRows = (initialMappedData, parsedSalesData) => {
  if (Array.isArray(initialMappedData) && initialMappedData.length > 0) {
    return initialMappedData;
  }
  if (Array.isArray(parsedSalesData)) {
    return parsedSalesData;
  }
  return [];
};

const getDisplayOriginalText = (item) => {
  const originalText = String(item?.originalText || "");
  if (!item?.isOption) return originalText;
  return originalText.replace(/^\s*↳\s*\[추가\]\s*/, "");
};

export default function SalesMappingReviewScreen({
  ctx,
  uploadedFile: uploadedFileProp,
  initialMappedData = [],
  onSaveToLedger,
}) {
  const {
    go,
    showMessage,
    uploadedFile: contextUploadedFile,
    parsedSalesData,
  } = ctx;
  const uploadedFile = uploadedFileProp || contextUploadedFile;
  const businessId = ctx.businessId || ctx.selectedBusinessId || 1;

  const [isAnalyzing, setIsAnalyzing] = useState(true);
  const [mappedData, setMappedData] = useState(() =>
    getInitialRows(initialMappedData, parsedSalesData),
  );
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setMappedData(getInitialRows(initialMappedData, parsedSalesData));
      setIsAnalyzing(false);
      showMessage?.("명세서 파일 분석 및 항목 매핑이 완료되었습니다.");
    }, 3000);

    return () => clearTimeout(timer);
  }, [initialMappedData, parsedSalesData, showMessage]);

  const handleCategoryChange = (id, newCategory) => {
    setMappedData((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, mappedCategory: newCategory } : item,
      ),
    );
  };

  const handleProductChange = (id, newProduct) => {
    setMappedData((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, mappedProduct: newProduct } : item,
      ),
    );
  };

  const handleConfirmSave = async () => {
    if (mappedData.length === 0) {
      showMessage?.("저장할 정산 데이터가 없습니다.");
      return;
    }

    try {
      setSaving(true);

      if (typeof onSaveToLedger === "function") {
        await onSaveToLedger(mappedData);
      } else {
        await apiClient.post("confirm", {
          searchParams: { businessId },
          json: mappedData,
        });
      }

      ctx.setParsedSalesData?.([]);
      ctx.setUploadedFile?.(null);
      showMessage?.("검토 완료된 매출 데이터가 장부에 저장되었습니다.");
      go?.("ledger-sales");
    } catch (error) {
      console.error("장부 저장 실패", error);
      showMessage?.("장부 저장에 실패하였습니다.");
    } finally {
      setSaving(false);
    }
  };

  const totalItemsCount = mappedData.length;
  const totalAmount = mappedData.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0,
  );
  const successCount = mappedData.filter(
    (item) => item.status === "success",
  ).length;
  const matchRate =
    totalItemsCount > 0
      ? ((successCount / totalItemsCount) * 100).toFixed(1)
      : 0;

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
            상태인 항목은 알맞은 카테고리와 상품명을 확인해 주세요.
          </p>
        </div>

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
              정산 총 금액
            </span>
            <strong
              className="sales-color"
              style={{ fontSize: "20px", color: "#b45309" }}
            >
              {formatWon(totalAmount)}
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
              display: "grid",
              gridTemplateColumns: "2fr 1.2fr 1.2fr 80px 120px 120px",
              alignItems: "center",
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

          <datalist id="ledger-category-options">
            {CATEGORY_OPTIONS.map((category) => (
              <option key={category} value={category} />
            ))}
          </datalist>

          <div style={{ maxHeight: "450px", overflowY: "auto" }}>
            {mappedData.length === 0 ? (
              <div className="empty-management-state">
                분석된 정산 데이터가 없습니다.
              </div>
            ) : (
              mappedData.map((item, index) => (
                <div
                  className={`data-row mapping-grid-layout item-status-${item.status}`}
                  key={item.id || index}
                  style={{
                    display: "grid",
                    gridTemplateColumns:
                      "2fr 1.2fr 1.2fr 80px 120px 120px",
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
                    {getDisplayOriginalText(item)}
                  </span>

                  <span className="cell-center">
                    <input
                      className="filter-select mini-select"
                      list="ledger-category-options"
                      value={item.mappedCategory || ""}
                      onChange={(event) =>
                        handleCategoryChange(item.id, event.target.value)
                      }
                      style={{
                        padding: "4px 8px",
                        borderRadius: "6px",
                        border: "1px solid #cbd5e1",
                        fontSize: "13px",
                      }}
                    />
                  </span>

                  <span className="cell-center font-medium">
                    <input
                      value={item.mappedProduct || ""}
                      onChange={(event) =>
                        handleProductChange(item.id, event.target.value)
                      }
                      style={{
                        width: "100%",
                        maxWidth: "150px",
                        padding: "4px 8px",
                        borderRadius: "6px",
                        border: "1px solid #cbd5e1",
                        fontSize: "14px",
                      }}
                    />
                  </span>

                  <span
                    className="cell-center"
                    style={{ fontSize: "14px", color: "#64748b" }}
                  >
                    {item.qty || 0}개
                  </span>

                  <span
                    className="cell-center font-bold"
                    style={{ fontSize: "14px", color: "#334155" }}
                  >
                    {Number(item.amount || 0) > 0
                      ? formatWon(item.amount)
                      : "-"}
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
                        color:
                          item.status === "success" ? "#137333" : "#d97706",
                      }}
                    >
                      {item.status === "success"
                        ? "상품 일치"
                        : "미등록 상품(확인 요망)"}
                    </span>
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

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
            onClick={() => go?.("ledger-sales")}
            style={{ padding: "10px 20px", borderRadius: "8px" }}
            disabled={saving}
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
            disabled={saving || mappedData.length === 0}
          >
            {saving ? "저장 중" : "검토 완료 후 저장"}
          </button>
        </div>
      </div>
    </div>
  );
}
