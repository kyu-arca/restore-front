import { WorkflowIcon } from "lucide-react";
import { useState, useEffect } from "react";
// import * as XLSX from 'xlsx';
import {apiClient} from "../../common/apiClient.js";

// export function parseXlsxToLedger(fileData, dbProducts = {}) {

//   // 엑셀 파일 읽기
//   const workbook = XLSX.read(fileData, {type: "binary"});
//   const firstSheetName = workbook.SheetNames[0];
//   const worksheet = workbook.Sheets[firstSheetName];

//   // 2차원 배열 형태로 행 추출
//   const rows = XLSX.utils.sheet_to_json(worksheet, {header: 1});

//   // 1-2행은 붙어있는 거라 index 2(3행)부터 데이터 읽게끔
//   const mappedResults = [];
//   let targetId = 1;

//   // DB 검색 빠르게 하기 위해 평탄화된 매핑 맵 생성
//   const productCategoryMap = {};
//   Object.keys(dbProducts).forEach(category => {
//     dbProducts[category].forEach(prod => {
//       productCategoryMap[prod.name.trim()] = category;
//     });
//   });

//   for(let i = 2; i<rows.length; i++ ) {
//     const row = rows[i];
//     if (!row || row.length === 0) continue; // 비어있는 행 스킵
//     if (String(row[0]).trim() === "번호" || String(row[1]).trim() === "상호명") continue; // 행 첫번째 칸이 "번호"라는 글자거나 헤더 줄이면 스킵

//     const originalItem = String(row[4] || "").trim(); // 주문 품목
//     if(!originalItem) continue;  // 상품명 비어있는 행 스킵
//     const extraMenuStr = String(row[5] || "").trim();  // 추가 메뉴
//     const qty = parseInt(row[8], 10) || 1;   // 주문 수

//     // P열(index 15): 주문 금액(현장결제) 또는 Q열(index 16): 주문 금액(온라인 결제) 중 존재하는 총 매출액 기준
//     // 명세서 틀 기준 '온라인 결제'는 보통 row[18](S열 주변)에 위치하므로 양식 레이아웃에 맞춰 인덱스를 매칭합니다.
//     const rawSalesAmount = parseInt(row[18], 10) || parseInt(row[13], 10) || 0;

//     // 차감 비용 및 수수료 항목 추출 (중계이용료, 배달대행료 등 명세서 뒤쪽 열 배정 가정)
//     // 양식 상 "차감 비용" 영역의 값들을 합산하여 뺍니다. 여기서는 예시로 수수료 2,000원 등이 있다면 자동 차감
//     const deductionFees = parseInt(row[26], 10) || 0;
//     const netAmount = rawSalesAmount - deductionFees;

//     // ----------------------------------------------------
//     // 🔍 1단계: 메인 주문 품목 매핑
//     // ----------------------------------------------------
//     let mainCategory = productCategoryMap[originalItem] || "미분류";
//     let mainStatus = productCategoryMap[originalItem] ? "success" : "warning";

//     mappedResults.push({
//       id: targetId++,
//       originalText: originalItem,
//       mappedCategory: mainCategory,
//       mappedProduct: originalItem,
//       qty: qty,
//       amount: netAmount, // 차감 반영된 금액
//       status: mainStatus,
//       isOption: false
//     });

//     // ----------------------------------------------------
//     // 🔍 2단계: 추가 메뉴(옵션) 매핑 ("양념소스, 렌치소스" 쪼개기)
//     // ----------------------------------------------------
//     if (extraMenuStr) {
//       // 쉼표로 쪼개어 각각 독립된 장부 매출 행(Row)으로 생성
//       const options = extraMenuStr.split(",").map(opt => opt.trim());
      
//       options.forEach(optName => {
//         if (!optName) return;

//         let optCategory = productCategoryMap[optName] || "옵션/소스";
//         let optStatus = productCategoryMap[optName] ? "success" : "warning";

//         mappedResults.push({
//           id: targetId++,
//           originalText: `  ↳ [추가] ${optName}`,
//           mappedCategory: optCategory,
//           mappedProduct: optName,
//           qty: qty, // 메인 메뉴 수량과 동기화되거나 별도 가산
//           amount: 0, // 옵션 금액이 별도 열에 명시되어 있다면 row에서 파싱 가능 (현재는 메인에 일괄 포함 처리)
//           status: optStatus,
//           isOption: true
//         });
//       });
//     }
//   }

//   return mappedResults;
// }

// export function parseCsvToLedger(csvText, dbProducts ={}) {

//   // 줄바꿈 단위로 전체 행 분할
//   const lines = csvText.split(/\r?\n/);
//   const mappedResults = [];
//   let targetId = 1;

//   // 미리 등록된 상품 검색용 매핑 맵 구조화
//   const productCategoryMap = {};
//   if (dbProducts && typeof dbProducts === "object") {
//     Object.keys(dbProducts).forEach((category) => {
//       if (Array.isArray(dbProducts[category])) {
//         dbProducts[category].forEach((prod) => {
//           if (prod && prod.name) {
//             productCategoryMap[prod.name.trim()] = category;
//           }
//         });
//       }
//     });
//   }

//   // 복합 헤더(1~2행)를 건너뛰고 3행(index 2)부터 데이터 파싱 시작
//   for (let i = 2; i < lines.length; i++) {
//     const line = lines[i].trim();
//     if (!line) continue; // 빈 줄 스킵

//     /* 💡 [치명적 지뢰 방지 정규식]
//       큰따옴표 안에 있는 쉼표는 셀 구분자로 인식하지 않고 하나의 덩어리로 분리합니다.
//       예: "양념소스, 펩시콜라" ➔ 분리되지 않고 하나의 셀 데이터로 추출됨
//     */
//     const row = line.match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g) || line.split(",");

//     // 행이 제대로 파싱되지 않았거나 번호 컬럼의 데이터가 정상적이지 않으면 패스
//     if (!row || row.length === 0) continue; // 비어있는 행 스킵
//     if (String(row[0]).trim() === "번호" || String(row[1]).trim() === "상호명") continue; // 행 첫번째 칸이 "번호"라는 글자거나 헤더 줄이면 스킵

//     // 데이터 추출 및 큰따옴표(") 제거 가공
//     const originalItem = String(row[4] || "").replace(/"/g, "").trim(); // E열: 주문 품목
//         if(!originalItem) continue;  // 상품명 비어있는 행 스킵
//     const extraMenuStr = String(row[5] || "").replace(/"/g, "").trim(); // F열: 추가 메뉴
//     const qty = parseInt(row[8], 10) || 1;                              // I열: 주문수

//     // 💰 [정산 금액 자동 계산 수식]
//     // 주문 금액(현장결제: row[17], 온라인결제: row[18]) 원금 파싱
//     const paymentAmount = parseInt(row[18], 10) || parseInt(row[17], 10) || parseInt(row[13], 10) || 0;
    
//     // 추가부과금액(T열: row[19]) 및 차감비용(U열 주변: 양식 기준 row[20] 대입)
//     const extraCharge = parseInt(row[19], 10) || 0;
//     const deductionFee = parseInt(row[20], 10) || 0;

//     // 최종 순매출 수식 반영: (결제 금액 원금 + 추가 부과 금액) - 차감 비용
//     const finalNetAmount = paymentAmount + extraCharge - deductionFee;

//     // ----------------------------------------------------
//     // 🔍 1단계: 메인 '주문 품목' 매핑 (사전 등록 상품 비교)
//     // ----------------------------------------------------
//     let mainCategory = productCategoryMap[originalItem] || "미분류";
//     let mainStatus = productCategoryMap[originalItem] ? "success" : "warning";

//     mappedResults.push({
//       id: targetId++,
//       originalText: originalItem,
//       mappedCategory: mainCategory,
//       mappedProduct: originalItem,
//       qty: qty,
//       amount: finalNetAmount, // 차감/합산이 자동 계산된 진짜 순매출액
//       status: mainStatus,
//       isOption: false
//     });

//     // ----------------------------------------------------
//     // 🔍 2단계: '추가 메뉴(옵션)' 매핑 (쉼표 분해 후 사전 등록 상품 비교)
//     // ----------------------------------------------------
//     if (extraMenuStr) {
//       // 한 셀 내에 묶여있던 옵션들을 다시 쉼표 단위로 정교하게 쪼갭니다.
//       const options = extraMenuStr.split(",").map((opt) => opt.trim());

//       options.forEach((optName) => {
//         if (!optName) return;

//         // 사장님이 등록해둔 소스나 사이드메뉴 이름이 존재하는지 일치 검색
//         let optCategory = productCategoryMap[optName] || "옵션/소스";
//         let optStatus = productCategoryMap[optName] ? "success" : "warning";

//         mappedResults.push({
//           id: targetId++,
//           originalText: optName,
//           mappedCategory: optCategory,
//           mappedProduct: optName,
//           qty: qty, // 메인 품목 주문 수량과 매칭
//           amount: 0, // 메인 정산액에 통합 계산되었으므로 0원 처리
//           status: optStatus,
//           isOption: true
//         });
//       });
//     }
//   }

//   return mappedResults;

// }

const formatWon = (value) => `${Number(value || 0).toLocaleString()}원`;

export default function SalesMappingReviewScreen({ ctx }) {
 
  const{
    go,
    showMessage,
    uploadedFile,
    parsedSalesData,
  } = ctx;
 
  const businessId = 1;

  const [isAnalyzing, setIsAnalyzing] = useState(true);
  const [mappedData, setMappedData] = useState([]);
  const[saving, setSaving] = useState(false);

 useEffect(() => {
    // 컴포넌트가 마운트되면 부모에게 받은 데이터를 state에 주입하고 로딩을 끝냅니다.
    if (parsedSalesData && parsedSalesData.length > 0) {
      setMappedData(parsedSalesData);
    }
    
    const timer = setTimeout(() => {
      setIsAnalyzing(false);
      showMessage("명세서 파일 분석 및 항목 매핑이 완료되었습니다.");
    }, 3000); // 로딩 연출 시간 (원하는 대로 조절 가능)

    return () => clearTimeout(timer);
  }, [parsedSalesData]); // parsedSalesData 가 변경되면 반영되도록 설정

  const handleCategoryChange = (id, newCategory) => {
    setMappedData((prev) =>
      prev.map((item) => item.id === id ? { ...item, mappedCategory: newCategory } : item)
    );
  };

  const handleProductChange = (id, newProduct) => {
    setMappedData((prev) => prev.map((item) => item.id === id? {...item, mappedProduct: newProduct} : item)
  );
 };

  const handleConfirmSave = async () => {

    try{
      setSaving(true);

      await apiClient.post("confirm", {
        searchParams: {businessId},
        json: mappedData,
      });
      showMessage("검토 완료된 매출 데이터가 장부에 저장되었습니다.");
      go("ledger-sales");
    } catch(error) {
      console.error("장부 저장 실패", error)
      showMessage("장부 저장에 실패하였습니다.");
    } finally {
      setSaving(false);
    }
  };

  // 상단 요약바
  const totalItemsCount = mappedData.length;
  const totalAmount = mappedData.reduce(
    (sum, item) => sum + Number(item.amount || 0), 0
  );
  
 // 전체 항목 중 매칭 성공한 비율 계산
  const successCount = mappedData.filter((item) => item.status === "success").length;
 const matchRate = totalItemsCount >0? ((successCount / totalItemsCount) * 100).toFixed(1) : 0; 

//  const handleFileChange = async (e) => {
//     const file = e.target.files[0];
//     if(!file) return;

//     const formData = new FormData();
//     formData.append("file", file);

//     if(isAnalyzing) {
//       return (
//       <div className="card loading-analysis-box">
//         <div className="spinner-animation">⏳</div>
//         <h3>AI가 명세서 파일을 분석하고 있습니다</h3>
//         <p>📄 {uploadedFile?.name || "업로드된 명세서 파일"}</p>
//       </div>
//     );
//     }

//     try{
//       const response = await fetch("/analyze" ,{
//          method: "POST",
//          body: formData,
//       });
      
//       if(!response.ok) throw new Error("파일 분석을 실패하였습니다.");

//       const processedData = await response.json();
//       setMappingResult(processedData);
//       } catch (error) {
//         console.error(error);
//         alert("파일 처리중 오류가 발생하였습니다.");
//       }
//     };



  // 현재 분석중일 때 보여주는 화면 로직
  if (isAnalyzing) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '70vh',
        padding: '20px'
      }}>
        <div className="card" style={{
          maxWidth: '480px',
          width: '100%',
          textAlign: 'center',
          padding: '40px 30px',
          boxShadow: '0 8px 24px rgba(0,0,0,0.06)',
          borderRadius: '16px',
          backgroundColor: '#ffffff'
        }}>
          {/* 동그란 원형 로딩 스피너 애니메이션 요소 */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '24px' }}>
            <div style={{
              width: '50px',
              height: '50px',
              border: '4px solid #f3ece4',
              borderTop: '4px solid #8c7355',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite'
            }} />
          </div>
          {/* CSS Animation 등록을 위한 style 태그 삽입 */}
          <style>{`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `}</style>

          <h3 style={{ fontSize: '20px', fontWeight: '700', color: '#4a3b2c', marginBottom: '12px' }}>
            AI가 명세서 파일을 분석하고 있습니다
          </h3>
          <p style={{
            fontSize: '14px',
            backgroundColor: '#fbf9f6',
            padding: '10px 15px',
            borderRadius: '8px',
            display: 'inline-block',
            color: '#7a6650',
            fontWeight: '600',
            marginBottom: '16px'
          }}>
            📄 {uploadedFile?.name || "업로드된 명세서 파일"}
          </p>
          <p style={{ fontSize: '14px', color: '#8a8073', lineHeight: '1.5', margin: 0 }}>
            텍스트 추출 및 내부 표준 데이터 카테고리 맵을<br />정밀하게 대조하는 중입니다. 잠시만 기다려주세요.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1024px', margin: '0 auto', padding: '20px 10px' }}>
      <div className="card mapping-review-container" style={{ borderRadius: '16px', padding: '30px', boxShadow: '0 6px 20px rgba(0,0,0,0.04)' }}>
        
        <div className="review-header" style={{ marginBottom: '24px', borderBottom: '1px solid #f0e7dd', paddingBottom: '16px' }}>
          <h3 className="section-title" style={{ fontSize: '22px', fontWeight: '700', color: '#4a3b2c', display: 'flex', alignItems: 'center', gap: '8px' }}>
            📂 정산 내역 매핑 가상 검토
          </h3>
          <p className="section-desc" style={{ fontSize: '14px', color: '#7a6e61', marginTop: '6px', lineHeight: '1.4' }}>
            사장님이 사전 등록하신 상품명과 정산서 내역을 대조했습니다. 
            <span className="warning-color" style={{ fontWeight: '600', color: '#d97706' }}> [미등록 상품(확인)]</span> 상태인 항목은 알맞은 카테고리를 선택해 주세요.
          </p>
        </div>

        {/* 상단 요약 통계 KPI 지표 */}
        <div className="review-summary-kpis" style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '16px',
          marginBottom: '30px'
        }}>
          <div className="kpi-chip" style={{ background: '#fcfbf9', border: '1px solid #ebdccb', padding: '16px', borderRadius: '12px' }}>
            <span style={{ fontSize: '13px', color: '#8a7e72', display: 'block', marginBottom: '4px' }}>추출된 총 항목 수</span>
            <strong style={{ fontSize: '20px', color: '#4a3b2c' }}>{totalItemsCount}건</strong>
          </div>
          <div className="kpi-chip" style={{ background: '#fcfbf9', border: '1px solid #ebdccb', padding: '16px', borderRadius: '12px' }}>
            <span style={{ fontSize: '13px', color: '#8a7e72', display: 'block', marginBottom: '4px' }}>정산 총 금액</span>
            <strong className="sales-color" style={{ fontSize: '20px', color: '#b45309' }}>{formatWon(totalAmount)}</strong>
          </div>
          <div className="kpi-chip success-rate" style={{ background: '#f4f9f4', border: '1px solid #cce3cc', padding: '16px', borderRadius: '12px' }}>
            <span style={{ fontSize: '13px', color: '#557a55', display: 'block', marginBottom: '4px' }}>상품 정보 일치율</span>
            <strong style={{ fontSize: '20px', color: '#15803d' }}>{matchRate}%</strong>
          </div>
        </div>

        {/* 데이터 테이블 */}
        <div className="responsive-data-table mapping-table" style={{ border: '1px solid #eaddcf', borderRadius: '12px', overflow: 'hidden' }}>
          <div className="table-header mapping-grid-layout" style={{
            fontWeight: 'bold',
            backgroundColor: '#f9f6f2',
            borderBottom: '2px solid #eaddcf',
            padding: '12px 16px',
            color: '#5c4d3c'
          }}>
            <span>명세서 원본 데이터</span>
            <span className="cell-center">카테고리</span>
            <span className="cell-center">상품명</span>
            <span className="cell-center">수량</span>
            <span className="cell-center">정산금액</span>
            <span className="cell-center">매칭 상태</span>
          </div>

          
            {/* 파싱된 행 데이터 바인딩 */}
          <div style={{ maxHeight: '450px', overflowY: 'auto' }}>
            {mappedData.length === 0 ? (
          <div className="empty-management-state">
            분석된 정산 데이터가 없습니다.
          </div>
        ) : (  
            mappedData.map((item) => (
              <div 
                className={`data-row mapping-grid-layout item-status-${item.status}`} 
                key={item.id}
                style={{
                  padding: '12px 16px',
                  borderBottom: '1px solid #f4ece4',
                  alignItems: 'center',
                  backgroundColor: item.isOption ? "#fdfcfb" : "#ffffff",
                  paddingLeft: item.isOption ? "32px" : "16px"
                }}
              >
                <span className="original-text" title={item.originalText} style={{
                  color: item.isOption ? '#8a8073' : '#33291e',
                  fontSize: item.isOption ? '13px' : '14px'
                }}>
                  {item.option || item.isOption ? "↳ [추가]" : "🔍"} {item.originalText}
                </span>
                
                <span className="cell-center">
                  <input
                    className="filter-select mini-select" 
                    value={item.mappedCategory || ""}
                    onChange={(e) => handleCategoryChange(item.id, e.target.value)}
                    style={{ padding: '4px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </span>

                <span className="cell-center font-medium">
                <input 
                style={{ fontSize: '14px' }}
                value={item.mappedProduct || ""}
                onChange={(e) => handleProductChange(item.id, e.target.value)}
                />
                </span>
                
                <span className="cell-center" style={{ fontSize: '14px', color: '#64748b' }}>{item.qty || 0}개</span>
                
                <span className="cell-center font-bold" style={{ fontSize: '14px', color: '#334155' }}>
                  {Number(item.amount || 0) > 0 ? formatWon(item.amount) : "-"}
                </span>
                
                <span className="cell-center">
                  <span className={`status-tag ${item.status}`} 
                  style={{
                    padding: '4px 8px',
                    borderRadius: '6px',
                    fontSize: '12px',
                    fontWeight: '600',
                    backgroundColor: item.status === "success" ? "#e6f4ea" : "#fef3c7",
                    color: item.status === "success" ? "#137333" : "#d97706"
                  }}>
                    {item.status === "success" ? "상품 일치" : "미등록 상품(확인 요망)"}
                  </span>
                </span>
              </div>
            ))
        )}
        </div>

        {/* 하단 액션 버튼 영역 */}
        <div className="review-action-row" style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '28px' }}>
          <button className="btn-unified btn-brown-secondary" 
          onClick={() => go("ledger-sales")} 
          style={{ padding: '10px 20px', borderRadius: '8px' }}
          disabled={saving}>
            취소하고 돌아가기
          </button>

          <button className="btn-unified btn-brown-primary" 
          onClick={handleConfirmSave} 
          style={{ padding: '10px 24px', borderRadius: '8px', fontWeight: '600' }}
          disabled={saving || mappedData.length === 0}>
            {saving? "저장 중" : "검토 완료 후 저장"}
          </button>
        </div>

      </div>
    </div>
    </div>

  );
}
