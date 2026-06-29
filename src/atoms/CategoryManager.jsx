import { useState } from "react";
import { notifyUser } from "../common/uiFeedback";
import FooterActions from "./FooterActions";

export default function CategoryManager({ categories = [], products = [], business = {}, onChange, onClose }) {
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
    if (categories.includes(value)) return notifyUser("이미 등록된 카테고리입니다.");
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
    <section className="crud-modal category-manager" onMouseDown={(event) => event.stopPropagation()}>
      <div className="crud-modal-header">
        <div>
          <small>상품 관리</small>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <h2 style={{ margin: 0 }}>카테고리 관리</h2>
            <small style={{ color: "var(--color-text-muted, #666)", fontSize: "12px" }}>
              추천 카테고리: {recommendedCategories.join(" · ")}
            </small>
          </div>
        </div>
        <button type="button" onClick={onClose}>×</button>
      </div>
      <div className="crud-modal-body">
        <div className="chip-row">{categories.map((category) => <span className="chip active" key={category}>{category}<button type="button" onClick={() => removeCategory(category)}>×</button></span>)}</div>
        <div className="inline-form"><input value={newCategory} onChange={(event) => setNewCategory(event.target.value)} placeholder="예: 시즌 메뉴" /><button type="button" className="ghost" onClick={addCategory}>추가</button></div>
      </div>
      <FooterActions><button type="button" className="primary" onClick={onClose}>닫기</button></FooterActions>
    </section>
  );
}
