import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { notifyUser } from "../common/uiFeedback";
import FooterActions from "./FooterActions";
import toNumber from "./toNumber";

export default function ProductEditor({ initialProduct, categories = [], ingredients = [], targetMarginRate = 65, onSave, onCancel }) {
  const { register, handleSubmit, watch, setValue } = useForm({
    defaultValues: {
      name: initialProduct?.name || "",
      category: initialProduct?.category || categories[0] || "커피",
      salePrice: initialProduct?.salePrice ?? "",
      costPrice: initialProduct?.costPrice ?? "",
      status: initialProduct?.status || "판매 중",
    },
  });

  const [selectedIngredients, setSelectedIngredients] = useState(initialProduct?.ingredients || []);
  const [ingredientsOpen, setIngredientsOpen] = useState(false);

  useEffect(() => {
    setSelectedIngredients(initialProduct?.ingredients || []);
  }, [initialProduct]);

  const salePrice = toNumber(watch("salePrice"));
  const costPrice = toNumber(watch("costPrice"));
  const marginRate = salePrice > 0 ? Math.round(((salePrice - costPrice) / salePrice) * 1000) / 10 : 0;
  const recommendedPrice = targetMarginRate < 100 ? Math.ceil((costPrice / (1 - targetMarginRate / 100)) / 100) * 100 : salePrice;

  const toggleIngredient = (ingredient) => {
    setSelectedIngredients((prev) =>
      prev.includes(ingredient)
        ? prev.filter((item) => item !== ingredient)
        : [...prev, ingredient]
    );
  };

  const submit = (form) => {
    if (!form.name.trim()) return notifyUser("상품명을 입력하세요.");
    onSave?.({
      ...initialProduct,
      ...form,
      name: form.name.trim(),
      salePrice,
      costPrice,
      marginRate,
      ingredients: selectedIngredients,
    });
  };

  return (
    <form className="form-card product-editor" onSubmit={handleSubmit(submit)}>
      <div className="grid two">
        <label>상품명<input {...register("name")} placeholder="예: 아메리카노" /></label>
        <label>카테고리<select {...register("category")}>
          {categories.length > 0 ? categories.map((category) => <option key={category} value={category}>{category}</option>) : <option value="커피">커피</option>}
        </select></label>
        <label>판매가<input type="number" min="0" {...register("salePrice")} /></label>
        <label>원가<input type="number" min="0" {...register("costPrice")} /></label>
        <label>상태<select {...register("status")}><option>판매 중</option><option>판매 중지</option></select></label>
      </div>
      <div className="form-field-dropdown" style={{ position: "relative", marginTop: "16px" }}>
        <label style={{ display: "block", marginBottom: "8px" }}>재료</label>
        <button
          type="button"
          className="ghost"
          onClick={() => setIngredientsOpen((prev) => !prev)}
          style={{ width: "100%", textAlign: "left", justifyContent: "space-between", display: "flex", alignItems: "center", padding: "10px 12px" }}
        >
          <span>{selectedIngredients.length > 0 ? selectedIngredients.join(", ") : "재료 선택하기"}</span>
          <span style={{ fontSize: "14px", opacity: 0.7 }}>{ingredientsOpen ? "▲" : "▼"}</span>
        </button>
        {ingredientsOpen && (
          <div
            className="dropdown-panel"
            style={{
              position: "absolute",
              zIndex: 20,
              width: "100%",
              background: "#fff",
              border: "1px solid #ddd",
              borderRadius: "8px",
              boxShadow: "0 8px 20px rgba(0,0,0,0.08)",
              marginTop: "6px",
              maxHeight: "240px",
              overflowY: "auto",
            }}
          >
            {ingredients.length > 0 ? ingredients.map((ingredient) => (
              <label key={ingredient} style={{ display: "flex", alignItems: "center", padding: "10px 12px", cursor: "pointer", gap: "10px", borderBottom: "1px solid #f0f0f0" }}>
                <input
                  type="checkbox"
                  checked={selectedIngredients.includes(ingredient)}
                  onChange={() => toggleIngredient(ingredient)}
                />
                <span>{ingredient}</span>
              </label>
            )) : (
              <div style={{ padding: "12px", color: "#777" }}>등록된 재료가 없습니다.</div>
            )}
          </div>
        )}
      </div>
      <div className="form-hint-box" style={{ marginTop: "16px" }}>
        <b>현재 마진율 {marginRate}%</b>
        <span>목표 마진율 {targetMarginRate}% 기준 권장 판매가: {recommendedPrice.toLocaleString()}원</span>
      </div>
      <FooterActions><button type="button" className="ghost" onClick={onCancel}>취소</button><button type="submit" className="primary">저장</button></FooterActions>
    </form>
  );
}
