import { useMemo } from "react";

export default function ProductCategoryScreen({ ctx }) {
  const { Screen, page, showMessage, business } = ctx;

  // 1. 사업장 업종(business.category__id)에 따른 추천 카테고리 매핑 매커니즘
  const recommendedCategories = useMemo(() => {
    const categoryId = business?.category__id;

    switch (categoryId) {
      case "요식":
      case "요식업":
      case 1: // 데이터 타입(문자열/숫자)에 맞게 처리할 수 있도록 분기 추가
        return ["메인메뉴", "사이드메뉴", "음료/주류", "세트메뉴", "추천메뉴"];
      case "숙박":
      case "숙박업":
      case 2:
        return ["객실(평일)", "객실(주말)", "성수기", "패키지", "부가서비스"];
      case "서비스":
      case "서비스업":
      case 3:
        return ["기본케어", "프리미엄", "정기권", "옵션추가", "이벤트"];
      // 기타 소상공인 5대 업종에 따른 동적 분류 추가 가능
      default:
        return ["기본분류", "인기메뉴", "신메뉴", "전체메뉴", "기타"];
    }
  }, [business?.category__id]);

  return (
    <>
        {page === "product-category" && (
          <Screen title="카테고리·옵션 관리" subtitle="업종별 상품 카테고리와 추가 옵션을 관리합니다.">
            <div className="grid two">
              <section className="card">
                {/* 2. 카테고리 관리 우측에 추천 카테고리 노출 및 5개 단위 줄바꿈 스타일 적용 */}
                <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "16px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <h3 style={{ margin: 0 }}>카테고리</h3>
                    <span style={{ fontSize: "14px", color: "var(--text-muted, #666)" }}>
                      추천 카테고리 :
                    </span>
                  </div>
                  {/* 5개씩 한 줄에 정렬되도록 flex-wrap 처리 및 너비 제약 적용 */}
                  <div style={{ 
                    display: "flex", 
                    flexWrap: "wrap", 
                    gap: "6px", 
                    maxWidth: "100%" 
                  }}>
                    {recommendedCategories.map((rc, idx) => (
                      <span 
                        key={idx} 
                        style={{ 
                          padding: "4px 8px", 
                          backgroundColor: "var(--background-secondary, #f5f5f5)", 
                          border: "1px solid var(--border-color, #e0e0e0)", 
                          borderRadius: "4px", 
                          fontSize: "12px",
                          // 한 줄에 5개씩 배치하기 위해 마진/너비 계산 기준 적용 (gap 공간 제외 약 18%대 선언)
                          flex: "0 0 calc(20% - 5px)",
                          textAlign: "center",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis"
                        }}
                        title={rc}
                      >
                        {rc}
                      </span>
                    ))}
                  </div>
                </div>

                {["커피","논커피","디저트","시즌 메뉴"].map(c => <div className="management-row" key={c}><b>{c}</b><button className="ghost small" onClick={() => showMessage("사용 중인 카테고리는 삭제할 수 없습니다.")}>삭제</button></div>)}
              </section>
              <section className="card">
                <h3>상품 옵션</h3>
                {[["샷 추가","500원"],["디카페인 변경","700원"],["두유 변경","800원"]].map(([n,p]) => <div className="management-row" key={n}><div><b>{n}</b><small>추가 금액 {p}</small></div><button className="ghost small" onClick={() => showMessage("옵션 수정 입력창을 엽니다.")}>수정</button></div>)}
              </section>
            </div>
          </Screen>
        )}

    </>
  );
}
