import { useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { notifyUser } from "../common/uiFeedback";
import toNumber from "./toNumber";

function readStoredCategories() {
  try {
    const stored =
      (typeof sessionStorage !== "undefined"
        ? sessionStorage.getItem("productCategories")
        : null) ||
      (typeof localStorage !== "undefined"
        ? localStorage.getItem("productCategories")
        : null);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error(error);
    return [];
  }
}

const EMPTY_INGREDIENTS = [];

export default function ProductEditor({
  initialProduct,
  categories = [],
  ingredients = [],
  targetMarginRate = 65,
  onSave,
  onCancel,
}) {
  const validCategories = useMemo(() => {
    const mergedCategories =
      categories.length > 0 ? categories : readStoredCategories();
    const fallbackCategories =
      mergedCategories.length > 0
        ? mergedCategories
        : ["커피", "디저트", "음료", "MD상품", "시즌메뉴"];
    return fallbackCategories.filter((category) => category !== "전체");
  }, [categories]);

  const { register, handleSubmit, control } = useForm({
    defaultValues: {
      category: initialProduct?.category || "",
      name: initialProduct?.name || "",
      salePrice: initialProduct?.salePrice ?? "",
      costPrice: initialProduct?.costPrice ?? "",
      status: initialProduct?.status || "판매 중",
    },
  });

  const currentCategory = useWatch({ control, name: "category" });
  const watchedSalePrice = useWatch({ control, name: "salePrice" });
  const watchedCostPrice = useWatch({ control, name: "costPrice" });
  const initialIngredients = initialProduct?.ingredients || EMPTY_INGREDIENTS;
  const initialProductKey = [
    initialProduct?.id || initialProduct?.name || "new-product",
    initialIngredients.join("\u001F"),
  ].join("\u001E");
  const [ingredientSelection, setIngredientSelection] = useState(() => ({
    items: initialIngredients,
    productKey: initialProductKey,
  }));
  const selectedIngredients =
    ingredientSelection.productKey === initialProductKey
      ? ingredientSelection.items
      : initialIngredients;
  const [ingredientsOpen, setIngredientsOpen] = useState(false);

  const salePrice = toNumber(watchedSalePrice);
  const costPrice = toNumber(watchedCostPrice);
  const marginRate =
    salePrice > 0
      ? Math.round(((salePrice - costPrice) / salePrice) * 1000) / 10
      : 0;
  const recommendedPrice =
    targetMarginRate < 100
      ? Math.ceil(costPrice / (1 - targetMarginRate / 100) / 100) * 100
      : salePrice;
  const isLowMargin = marginRate < targetMarginRate;

  const toggleIngredient = (ingredient) => {
    setIngredientSelection((prev) => {
      const currentItems =
        prev.productKey === initialProductKey ? prev.items : initialIngredients;
      const nextItems = currentItems.includes(ingredient)
        ? currentItems.filter((item) => item !== ingredient)
        : [...currentItems, ingredient];

      return {
        items: nextItems,
        productKey: initialProductKey,
      };
    });
  };

  const submit = (form) => {
    if (!form.category)
      return notifyUser("상품 카테고리를 먼저 선택해 주세요.");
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
    <form
      className="form-card product-editor"
      onSubmit={handleSubmit(submit)}
      style={{ padding: "4px 0" }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          backgroundColor: "#fdfcfb",
          padding: "10px 14px",
          borderRadius: "6px",
          border: "1px solid #f0eae1",
          marginBottom: "14px",
        }}
      >
        <span style={{ fontSize: "12px", color: "#8c827e" }}>
          목표 {targetMarginRate}% 기준 권장 판매가:{" "}
          <b style={{ color: "#2b2524" }}>
            {recommendedPrice.toLocaleString()}원
          </b>
        </span>
        <span
          style={{
            fontSize: "11px",
            fontWeight: "700",
            padding: "3px 8px",
            borderRadius: "4px",
            backgroundColor: isLowMargin ? "#fff3f3" : "#e8f5e9",
            color: isLowMargin ? "#d9534f" : "#2e7d32",
          }}
        >
          마진율 {marginRate}%
        </span>
      </div>

      <div
        className="grid two"
        style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}
      >
        <label style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
          <span>
            상품 카테고리 <span style={{ color: "#d9534f" }}>*</span>
          </span>
          <select {...register("category")}>
            <option value="">-- 선택 --</option>
            {validCategories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>

        <label style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
          <span>
            상품명 <span style={{ color: "#d9534f" }}>*</span>
          </span>
          <input
            {...register("name")}
            placeholder={
              currentCategory ? "예: 아메리카노" : "카테고리 선선택 필요"
            }
            disabled={!currentCategory}
            style={{
              backgroundColor: currentCategory ? "#ffffff" : "#f8f6f0",
              cursor: currentCategory ? "text" : "not-allowed",
            }}
          />
        </label>

        <label style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
          판매가
          <input type="number" min="0" {...register("salePrice")} />
        </label>
        <label style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
          원가
          <input type="number" min="0" {...register("costPrice")} />
        </label>
        <label style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
          상태
          <select {...register("status")}>
            <option>판매 중</option>
            <option>판매 중지</option>
          </select>
        </label>
      </div>

      <div
        className="form-field-dropdown"
        style={{ position: "relative", marginTop: "16px" }}
      >
        <label style={{ display: "block", marginBottom: "8px" }}>재료</label>
        <button
          type="button"
          className="ghost"
          onClick={() => setIngredientsOpen((prev) => !prev)}
          style={{
            width: "100%",
            textAlign: "left",
            justifyContent: "space-between",
            display: "flex",
            alignItems: "center",
            padding: "10px 12px",
          }}
        >
          <span>
            {selectedIngredients.length > 0
              ? selectedIngredients.join(", ")
              : "재료 선택하기"}
          </span>
          <span style={{ fontSize: "14px", opacity: 0.7 }}>
            {ingredientsOpen ? "▲" : "▼"}
          </span>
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
            {ingredients.length > 0 ? (
              ingredients.map((ingredient) => (
                <label
                  key={ingredient}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    padding: "10px 12px",
                    cursor: "pointer",
                    gap: "10px",
                    borderBottom: "1px solid #f0f0f0",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={selectedIngredients.includes(ingredient)}
                    onChange={() => toggleIngredient(ingredient)}
                  />
                  <span>{ingredient}</span>
                </label>
              ))
            ) : (
              <div style={{ padding: "12px", color: "#777" }}>
                등록된 재료가 없습니다.
              </div>
            )}
          </div>
        )}
      </div>

      <div
        style={{
          display: "flex",
          gap: "8px",
          justifyContent: "flex-end",
          marginTop: "24px",
          backgroundColor: "transparent",
        }}
      >
        <button
          type="button"
          className="ghost"
          onClick={onCancel}
          style={{
            width: "85px",
            minWidth: "85px",
            height: "38px",
            fontSize: "14px",
            fontWeight: "600",
            borderRadius: "6px",
            padding: 0,
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          취소
        </button>
        <button
          type="submit"
          className="primary"
          style={{
            width: "85px",
            minWidth: "85px",
            height: "38px",
            fontSize: "14px",
            fontWeight: "600",
            borderRadius: "6px",
            padding: 0,
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          저장
        </button>
      </div>
    </form>
  );
}
