import { useState } from "react";
import { notifyUser } from "../common/uiFeedback";
import FooterActions from "./FooterActions";

export default function IngredientManager({ ingredients = [], products = [], onChange, onClose }) {
  const [newIngredient, setNewIngredient] = useState("");

  const addIngredient = () => {
    const value = newIngredient.trim();
    if (!value) return notifyUser("추가할 재료를 입력하세요.");
    if (ingredients.includes(value)) return notifyUser("이미 등록된 재료입니다.");
    onChange?.([...ingredients, value]);
    setNewIngredient("");
  };

  const removeIngredient = (ingredient) => {
    const used = products.some((product) => product.ingredients?.includes(ingredient));
    if (used) return notifyUser("사용 중인 재료는 삭제할 수 없습니다.");
    onChange?.(ingredients.filter((item) => item !== ingredient));
  };

  return (
    <section className="crud-modal category-manager" onMouseDown={(event) => event.stopPropagation()}>
      <div className="crud-modal-header">
        <div>
          <small>상품 관리</small>
          <h2>재료 관리</h2>
        </div>
        <button type="button" onClick={onClose}>×</button>
      </div>
      <div className="crud-modal-body">
        <div className="chip-row">
          {ingredients.map((ingredient) => (
            <span className="chip active" key={ingredient}>
              {ingredient}
              <button type="button" onClick={() => removeIngredient(ingredient)}>×</button>
            </span>
          ))}
        </div>
        <div className="inline-form">
          <input value={newIngredient} onChange={(event) => setNewIngredient(event.target.value)} placeholder="예: 원두" />
          <button type="button" className="ghost" onClick={addIngredient}>추가</button>
        </div>
      </div>
      <FooterActions>
        <button type="button" className="primary" onClick={onClose}>닫기</button>
      </FooterActions>
    </section>
  );
}
