import { useState } from "react";
import { notifyUser } from "../common/uiFeedback";
import FooterActions from "./FooterActions";

export default function CategoryManager({ categories = [], products = [], onChange, onClose }) {
  const [newCategory, setNewCategory] = useState("");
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

  return (
    <section className="crud-modal category-manager" onMouseDown={(event) => event.stopPropagation()}>
      <div className="crud-modal-header"><div><small>상품 관리</small><h2>카테고리 관리</h2></div><button type="button" onClick={onClose}>×</button></div>
      <div className="crud-modal-body">
        <div className="chip-row">{categories.map((category) => <span className="chip active" key={category}>{category}<button type="button" onClick={() => removeCategory(category)}>×</button></span>)}</div>
        <div className="inline-form"><input value={newCategory} onChange={(event) => setNewCategory(event.target.value)} placeholder="예: 시즌 메뉴" /><button type="button" className="ghost" onClick={addCategory}>추가</button></div>
      </div>
      <FooterActions><button type="button" className="primary" onClick={onClose}>닫기</button></FooterActions>
    </section>
  );
}
