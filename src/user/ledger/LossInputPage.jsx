import { useEffect, useMemo, useState } from "react";
import { apiClient } from "../../common/apiClient.js";
import { getTodayDateInput } from "../../common/dateRangeUtils.js";

const getCategoryId = (category) =>
  category && typeof category === "object"
    ? category.id || category.categoryId
    : category;

const getCategoryName = (category) =>
  category && typeof category === "object"
    ? category.categoryName || category.name
    : category;

export default function LossInputScreen({ ctx }) {
  const {
    Screen,
    goLedger,
    page,
    showMessage,
    lossCategories,
    setLossCategories,
    wasteReasons = [],
    setWasteReasons,
  } = ctx;

  const currentCategories = lossCategories?.length
    ? lossCategories
    : wasteReasons;
  const updateLossCategories = setLossCategories || setWasteReasons;

  // --- 상태 관리 정의 ---
  const [lossDate, setLossDate] = useState(() => getTodayDateInput());
  const [products, setProducts] = useState([]);
  const [selectedReasonId, setSelectedReasonId] = useState("");
  const [selectedProductId, setSelectedProductId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [amount, setAmount] = useState(0);
  const [memo, setMemo] = useState("");

  const [selectedIngredientId, setSelectedIngredientId] = useState("");
  const [customIngredientName, setCustomIngredientName] = useState("");
  const [newLossCategory, setNewLossCategory] = useState("");

  // 신규 손실 사유 추가 핸들러
  const addLossCategory = async () => {
    const value = newLossCategory.trim();
    if (!value) return showMessage("추가할 손실 사유를 입력하세요.");
    if (!updateLossCategories) {
      return showMessage("손실 사유 카테고리를 저장할 수 없습니다.");
    }

    const duplicated = currentCategories.some(
      (category) => getCategoryName(category) === value,
    );

    if (duplicated) return showMessage("이미 등록된 손실 사유입니다.");

    try {
      const savedCategory = await apiClient.post("item-categories", {
        businessId: Number(businessId),
        categoryType: "LOSS",
        categoryName: value,
      });

      updateLossCategories((prev) => [...prev, savedCategory]);
      setSelectedReasonId(String(savedCategory.id));
      setNewLossCategory("");
      showMessage("손실 사유 카테고리가 DB에 저장되었습니다.");
    } catch (error) {
      console.error("손실 사유 카테고리 저장 실패", error);
      showMessage("손실 사유 카테고리 저장에 실패했습니다.");
    }
  };

  // 선택 상품 계산
  const selectedProduct = useMemo(() => {
    return products.find(
      (product) => String(product.id) === String(selectedProductId),
    );
  }, [products, selectedProductId]);

  const selectedReasonValue = useMemo(() => {
    if (selectedReasonId) return selectedReasonId;

    const first = currentCategories[0];
    return String(getCategoryId(first) || "");
  }, [currentCategories, selectedReasonId]);

  const currentIngredients = selectedProduct?.ingredients ?? [];

  // 상품 조회
  const businessId = Number(
    ctx.businessId || ctx.selectedBusinessId || ctx.currentBusinessId,
  );

  useEffect(() => {
    if (page !== "loss-input") return;
    if (!businessId) {
      showMessage("사업장을 먼저 선택해주세요.");
      return;
    }

    const fetchLossInputData = async () => {
      try {
        const [data, categoryData] = await Promise.all([
          apiClient.get("product", {
            searchParams: { businessId },
          }),
          apiClient.get("item-categories", {
            searchParams: { businessId, categoryType: "LOSS" },
          }),
        ]);

        const list = Array.isArray(data) ? data : data?.data || [];
        setProducts(list);
        updateLossCategories?.(Array.isArray(categoryData) ? categoryData : []);

        if (list.length > 0) {
          setSelectedProductId(String(list[0].id));
          setAmount(Number(list[0].cost ?? list[0].price ?? 0));
        }
      } catch (error) {
        console.error("상품 목록 조회 실패", error);
        showMessage("상품 목록을 불러오지 못했습니다.");
      }
    };

    fetchLossInputData();
  }, [page, businessId, showMessage, updateLossCategories]);

  // 상품 변경
  const handleProductChange = (e) => {
    const productId = e.target.value;
    const product = products.find(
      (item) => String(item.id) === String(productId),
    );

    setSelectedProductId(productId);
    setSelectedIngredientId("");
    setCustomIngredientName("");
    setAmount(Number(product?.cost ?? product?.price ?? 0));
  };

  // 재료 변경
  const handleIngredientChange = (e) => {
    const ingredientId = e.target.value;
    setSelectedIngredientId(ingredientId);

    if (ingredientId === "") {
      setCustomIngredientName("");
      setAmount(Number(selectedProduct?.cost ?? selectedProduct?.price ?? 0));
      return;
    }

    if (ingredientId === "custom") {
      setAmount(0);
      return;
    }

    const ingredient = currentIngredients.find(
      (item) => String(item.id) === String(ingredientId),
    );

    setCustomIngredientName("");
    setAmount(Number(ingredient?.unitPrice ?? ingredient?.totalPrice ?? 0));
  };

  const totalLossAmount = Number(amount || 0) * Number(quantity || 0);

  // 손실 내역 저장 핸들러
  const handleSaveLossInput = async () => {
    if (!businessId) {
      return showMessage("사업장을 먼저 선택해주세요.");
    }
    if (!selectedReasonValue) {
      return showMessage("손실 사유를 선택해주세요.");
    }

    const categoryId = Number(selectedReasonValue);
    if (!categoryId) {
      return showMessage("손실 사유 카테고리를 선택해주세요.");
    }

    if (!selectedProductId) {
      return showMessage("손실 상품을 선택해주세요.");
    }

    if (!quantity || quantity <= 0) {
      return showMessage("손실 수량을 입력해주세요.");
    }

    if (!totalLossAmount || totalLossAmount <= 0) {
      return showMessage("손실 금액이 올바르지 않습니다.");
    }
    if (selectedIngredientId === "custom" && !customIngredientName.trim()) {
      return showMessage("직접 입력할 원재료명을 입력해주세요.");
    }

    const selectedIngredient = currentIngredients.find(
      (item) => String(item.id) === String(selectedIngredientId),
    );
    const ingredientName =
      selectedIngredientId === "custom"
        ? customIngredientName.trim()
        : selectedIngredient?.ingredientName || "";
    const savedMemo = [
      ingredientName ? `[손실 원재료: ${ingredientName}]` : "",
      memo.trim(),
    ]
      .filter(Boolean)
      .join(" ");

    const payload = {
      businessId: Number(businessId),
      categoryId: Number(selectedReasonValue),
      productId: selectedProductId ? Number(selectedProductId) : null,
      quantity: Number(quantity || 1),
      amount: Number(totalLossAmount),
      memo: savedMemo,
      lossDate: `${lossDate}T00:00:00Z`,
    };

    try {
      await apiClient.post("loss", {
        json: payload,
      });
      showMessage("손실 입력 내역이 DB에 저장되었습니다.");
      goLedger("ledger-loss", "손실");
    } catch (error) {
      console.error("손실 저장 실패", error);
      showMessage("손실 저장에 실패했습니다.");
    }
  };

  if (page !== "loss-input") return null;

  return (
    <>
      <Screen
        title="손실 폐기 입력"
        subtitle="폐기 및 손실이 발생한 원재료나 상품을 선택하고 손실 금액을 장부에 반영합니다."
      >
        <div className="expense-style-form-container">
          {/* 손실 세부 항목 입력 폼 */}
          <section className="card form-block-card">
            <div className="section-heading-row simple">
              <h3>손실 세부 항목 입력</h3>
            </div>

            <div className="input-grid-two-column">
              <div className="form-control-group">
                <label>손실/폐기 일자</label>
                <input
                  type="date"
                  value={lossDate}
                  onChange={(e) => setLossDate(e.target.value)}
                />
              </div>

              <div className="form-control-group">
                <label>손실 사유 유형</label>
                <select
                  value={selectedReasonValue}
                  onChange={(e) => setSelectedReasonId(e.target.value)}
                >
                  {currentCategories.map((category) => {
                    const id = getCategoryId(category);
                    const name = getCategoryName(category);
                    return (
                      <option key={id || name} value={id || name}>
                        {name}
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>

            <div className="input-grid-two-column">
              <div className="form-control-group">
                <label>품목 카테고리</label>
                <input
                  type="text"
                  value={selectedProduct?.categoryName || "상품을 선택해주세요"}
                  disabled
                />
              </div>

              <div className="form-control-group">
                <label>품목/상품 이름</label>
                <select
                  value={selectedProductId}
                  onChange={handleProductChange}
                >
                  {products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.productName}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* --- 신규 요구사항: 상품의 재료 선택 및 직접 입력 필드 구성 --- */}
            <div className="input-grid-two-column">
              <div className="form-control-group">
                <label>품목/상품의 재료 (선택)</label>
                <select
                  value={selectedIngredientId}
                  onChange={handleIngredientChange}
                >
                  <option value="">선택 안 함 (완제품 전체 손실)</option>
                  {currentIngredients.map((ingredient) => (
                    <option key={ingredient.id} value={ingredient.id}>
                      {ingredient.ingredientName} /{" "}
                      {Number(
                        ingredient.unitPrice ?? ingredient.totalPrice ?? 0,
                      ).toLocaleString()}
                      원
                    </option>
                  ))}
                  <option value="custom">직접 입력하기</option>
                </select>
              </div>

              <div className="form-control-group">
                <label>품목/상품의 재료 직접 입력</label>
                <input
                  type="text"
                  placeholder="등록된 재료가 없을 때 직접 입력"
                  value={customIngredientName}
                  onChange={(e) => setCustomIngredientName(e.target.value)}
                  disabled={selectedIngredientId !== "custom"}
                  style={{
                    backgroundColor:
                      selectedIngredientId !== "custom" ? "#f3f4f6" : "#fff",
                  }}
                />
              </div>
            </div>

            <div className="input-grid-two-column">
              <div className="form-control-group">
                <label>
                  손실 품목 단가{" "}
                  {selectedIngredientId === "custom"
                    ? "(직접 입력)"
                    : "(자동 매칭)"}
                </label>
                <div
                  className={
                    selectedIngredientId === "custom"
                      ? "input-wrapper"
                      : "disabled-input-wrapper"
                  }
                >
                  <input
                    type="number"
                    min="0"
                    value={amount}
                    onChange={(e) =>
                      setAmount(Math.max(0, Number(e.target.value) || 0))
                    }
                  />
                </div>
              </div>

              <div className="form-control-group">
                <label>폐기/손실 수량</label>
                <input
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={(e) =>
                    setQuantity(Math.max(1, parseInt(e.target.value) || 0))
                  }
                />
              </div>
            </div>

            <div className="form-control-group" style={{ marginTop: "6px" }}>
              <label>최종 계산된 손실 합계 금액</label>
              <div className="highlight-amount-box waste-highlight">
                {totalLossAmount.toLocaleString()}원
              </div>
            </div>

            <div className="form-control-group" style={{ marginTop: "12px" }}>
              <label>상세 메모 (선택사항)</label>
              <input
                type="text"
                placeholder="예: 조리 누락으로 인한 자체 폐기, 재고 실사 차이 등"
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
              />
            </div>

            <div className="form-action-button-row">
              <button
                className="btn-unified btn-brown-secondary"
                onClick={() => goLedger("ledger-loss", "손실")}
              >
                취소
              </button>
              <button
                className="btn-unified btn-brown-primary"
                onClick={handleSaveLossInput}
              >
                장부 저장 및 반영
              </button>
            </div>
          </section>

          {/* 손실 사유 카테고리 동적 관리 매니저 카드 */}
          <section className="card management-inline-manager">
            <div className="section-heading-row">
              <div>
                <h3>손실 사유 카테고리 관리</h3>
                <p className="muted">
                  손실 입력 시 사유 선택 드롭다운 목록에 반영될 항목을 직접
                  추가하고 관리합니다.
                </p>
              </div>
            </div>

            <div className="chip-row">
              {currentCategories.map((category) => (
                <span
                  className="chip active"
                  key={getCategoryId(category) || getCategoryName(category)}
                >
                  {getCategoryName(category)}
                </span>
              ))}
            </div>

            <div className="inline-form">
              <input
                value={newLossCategory}
                onChange={(event) => setNewLossCategory(event.target.value)}
                placeholder="예: 배달 중 파손, 직원의 시식 폐기"
              />
              <button className="ghost" type="button" onClick={addLossCategory}>
                사유 추가
              </button>
            </div>
          </section>
        </div>
      </Screen>

      <style>{`
        /* 기존 스타일 유지 및 일부 보완 */
        .expense-style-form-container { display: flex; flex-direction: column; gap: 16px; margin-top: 4px; }
        .form-block-card, .management-inline-manager { padding: 24px; border-radius: 8px; background: #ffffff; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
        .input-grid-two-column { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 14px; }
        .form-control-group { display: flex; flex-direction: column; gap: 6px; }
        .form-control-group label { font-size: 13px; font-weight: 600; color: #4b5563; }
        .form-control-group input, .form-control-group select { height: 38px; padding: 0 12px; border: 1px solid #d1d5db; border-radius: 6px; font-size: 14px; background-color: #fff; outline: none; box-sizing: border-box; }
        .disabled-input-wrapper input { background-color: #f3f4f6; color: #6b7280; cursor: not-allowed; font-weight: 500; }
        .highlight-amount-box { display: flex; align-items: center; justify-content: flex-end; height: 42px; padding: 0 14px; background-color: #fdfaf7; border: 1px dashed #d9d2cc; border-radius: 6px; font-size: 16px; font-weight: 700; }
        .highlight-amount-box.waste-highlight { background-color: #fef2f2; border-color: #fca5a5; color: #dc2626; }
        .form-action-button-row { display: flex; justify-content: flex-end; gap: 10px; margin-top: 20px; padding-top: 16px; border-top: 1px solid #f3f4f6; }
        .btn-unified { display: inline-flex; align-items: center; justify-content: center; height: 40px; padding: 0 22px; font-size: 14px; font-weight: 500; border-radius: 6px; cursor: pointer; border: none; box-sizing: border-box; }
        .btn-brown-primary { background-color: #6b5343; color: #ffffff; }
        .btn-brown-primary:hover { background-color: #533f32; }
        .btn-brown-secondary { background-color: #f7f5f3; color: #5c4b40; border: 1px solid #d9d2cc; }
        .btn-brown-secondary:hover { background-color: #ede9e4; }
        .management-inline-manager .section-heading-row h3 { font-size: 16px; font-weight: 600; margin: 0 0 4px 0; color: #1f2937; }
        .management-inline-manager .muted { font-size: 13px; color: #6b7280; margin: 0; }
        .chip-row { display: flex; flex-wrap: wrap; gap: 8px; margin: 16px 0; }
        .chip { display: inline-flex; align-items: center; height: 28px; padding: 0 12px; font-size: 12px; font-weight: 500; border-radius: 9999px; background-color: #f3f4f6; color: #374151; }
        .chip.active { background-color: #f7f5f3; color: #6b5343; border: 1px solid #e1dad5; }
        .inline-form { display: flex; gap: 8px; max-width: 480px; }
        .inline-form input { flex: 1; height: 38px; padding: 0 12px; border: 1px solid #d1d5db; border-radius: 6px; font-size: 14px; outline: none; }
        .inline-form button.ghost { height: 38px; padding: 0 16px; background: none; border: 1px solid #6b5343; color: #6b5343; font-weight: 600; font-size: 13px; border-radius: 6px; cursor: pointer; transition: all 0.2s; }
        .inline-form button.ghost:hover { background-color: #f7f5f3; }
      `}</style>
    </>
  );
}
