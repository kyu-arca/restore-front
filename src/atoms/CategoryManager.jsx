import { useState } from "react";
import { notifyUser } from "../common/uiFeedback";

export default function CategoryManager({
  categories = [],
  products = [],
  business = {},
  onChange,
  onClose,
}) {
  const [newCategory, setNewCategory] = useState("");

  const getRecommendedCategories = (category) => {
    switch (category) {
      case "카페":
      case "베이커리":
      case "음식점":
      case "요식":
      case "요식업":
      case "RESTAURANT":
        return ["메인메뉴", "사이드메뉴", "음료/주류", "세트메뉴", "디저트"];
      case "꽃집":
      case "미용실":
      case "서비스":
      case "서비스업":
      case "SERVICE":
        return ["기본케어", "정기권", "옵션추가", "선물세트", "패키지"];
      case "숙박":
      case "숙박업":
      case "LODGING":
        return ["평일객실", "주말객실", "성수기", "패키지", "부가서비스"];
      case "도소매":
      case "RETAIL":
        return ["신상품", "베스트", "기획전", "한정수량", "대량구매"];
      case "제조":
      case "MANUFACTURING":
        return ["주문제작", "대량생산", "샘플신청", "부품/자재", "반제품"];
      default:
        return ["추천1", "추천2", "추천3", "추천4", "추천5"];
    }
  };

  const addCategory = () => {
    const value = newCategory.trim();
    if (!value) return notifyUser("추가할 카테고리를 입력하세요.");
    if (categories.includes(value))
      return notifyUser("이미 등록된 카테고리입니다.");
    onChange?.([...categories, value]);
    setNewCategory("");
  };

  const removeCategory = (category) => {
    const used = products.some((product) => product.category === category);
    if (used) return notifyUser("사용 중인 카테고리는 삭제할 수 없습니다.");
    onChange?.(categories.filter((item) => item !== category));
  };

  const recommendedCategories = getRecommendedCategories(business?.category);

  return (
    <section
      className="crud-modal category-manager"
      onMouseDown={(event) => event.stopPropagation()}
      style={{ padding: "28px", boxSizing: "border-box" }}
    >
      <div className="crud-modal-header">
        <div>
          <small>상품 관리</small>
          <h2
            style={{
              fontSize: "18px",
              color: "#2b2524",
              margin: "4px 0 8px",
              borderBottom: "2px solid #8B4513",
              paddingBottom: "8px",
            }}
          >
            카테고리 관리
          </h2>
          <small
            style={{ color: "var(--color-text-muted, #666)", fontSize: "12px" }}
          >
            추천 카테고리: {recommendedCategories.join(" · ")}
          </small>
        </div>
        <button type="button" onClick={onClose}>
          ×
        </button>
      </div>

      <div className="crud-modal-body">
        <div
          className="chip-row"
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "8px",
            marginBottom: "16px",
          }}
        >
          {categories.map((category) => (
            <span
              className="chip active"
              key={category}
              style={{
                display: "inline-flex",
                alignItems: "center",
                backgroundColor: "#e8f5e9",
                color: "#2e7d32",
                padding: "6px 12px",
                borderRadius: "20px",
                fontSize: "13px",
                fontWeight: "600",
              }}
            >
              {category}
              <button
                type="button"
                onClick={() => removeCategory(category)}
                style={{
                  background: "transparent",
                  border: "none",
                  boxShadow: "none",
                  color: "#2e7d32",
                  fontSize: "14px",
                  fontWeight: "700",
                  marginLeft: "8px",
                  cursor: "pointer",
                  padding: "0 2px",
                  lineHeight: 1,
                }}
              >
                ×
              </button>
            </span>
          ))}
        </div>

        <div
          className="inline-form"
          style={{
            display: "flex",
            gap: "8px",
            alignItems: "center",
            marginBottom: "20px",
          }}
        >
          <input
            value={newCategory}
            onChange={(event) => setNewCategory(event.target.value)}
            placeholder="예: 시즌 메뉴"
            style={{
              flex: 1,
              height: "38px",
              border: "1px solid #c8beaa",
              borderRadius: "6px",
              padding: "0 10px",
              boxSizing: "border-box",
            }}
          />
          <button
            type="button"
            className="ghost"
            onClick={addCategory}
            style={{
              height: "38px",
              minWidth: "55px",
              padding: "0 10px",
              fontSize: "13px",
              fontWeight: "600",
              whiteSpace: "nowrap",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            추가
          </button>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          marginTop: "24px",
          paddingBottom: "4px",
        }}
      >
        <button
          type="button"
          className="primary"
          onClick={onClose}
          style={{
            height: "38px",
            padding: "0 20px",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          닫기
        </button>
      </div>
    </section>
  );
}
