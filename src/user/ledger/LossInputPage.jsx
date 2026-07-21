import { useEffect, useMemo, useState } from "react";
import DateField from "../../atoms/DateField";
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

const getIngredientId = (ingredient) =>
  ingredient?.ingredientId ?? ingredient?.id;

const unitOptions = (baseUnit) => {
  if (baseUnit === "g") return ["g", "kg"];
  if (baseUnit === "ml") return ["ml", "L"];
  return [baseUnit || "개"];
};

const toBaseQuantity = (quantity, unit) =>
  Number(quantity || 0) * (unit === "kg" || unit === "L" ? 1000 : 1);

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

  const currentCategories = lossCategories?.length ? lossCategories : wasteReasons;
  const updateLossCategories = setLossCategories || setWasteReasons;
  const businessId = Number(
    ctx.businessId || ctx.selectedBusinessId || ctx.currentBusinessId,
  );

  const [lossDate, setLossDate] = useState(() => getTodayDateInput());
  const [products, setProducts] = useState([]);
  const [allIngredients, setAllIngredients] = useState([]);
  const [selectedReasonId, setSelectedReasonId] = useState("");
  const [lossMode, setLossMode] = useState("product");
  const [selectedProductId, setSelectedProductId] = useState("");
  const [productQuantity, setProductQuantity] = useState(1);
  const [productIngredientId, setProductIngredientId] = useState("");
  const [productIngredientQuantity, setProductIngredientQuantity] = useState(1);
  const [productIngredientUnit, setProductIngredientUnit] = useState("");
  const [standaloneIngredientId, setStandaloneIngredientId] = useState("");
  const [standaloneQuantity, setStandaloneQuantity] = useState(1);
  const [standaloneUnit, setStandaloneUnit] = useState("");
  const [memo, setMemo] = useState("");
  const [newLossCategory, setNewLossCategory] = useState("");
  const [pendingLosses, setPendingLosses] = useState([]);

  const selectedProduct = useMemo(
    () => products.find((item) => String(item.id) === String(selectedProductId)),
    [products, selectedProductId],
  );
  const currentIngredients = selectedProduct?.ingredients ?? [];
  const selectedProductIngredient = currentIngredients.find(
    (item) => String(getIngredientId(item)) === String(productIngredientId),
  );
  const selectedStandaloneIngredient = allIngredients.find(
    (item) => String(getIngredientId(item)) === String(standaloneIngredientId),
  );
  const selectedReasonValue = selectedReasonId || String(getCategoryId(currentCategories[0]) || "");

  const productAmount = productIngredientId
    ? Math.round(
        Number(selectedProductIngredient?.unitPrice || 0) *
          toBaseQuantity(productIngredientQuantity, productIngredientUnit),
      )
    : Number(selectedProduct?.price || 0) * Number(productQuantity || 0);
  const standaloneAmount = Math.round(
    Number(selectedStandaloneIngredient?.unitPrice || 0) *
      toBaseQuantity(standaloneQuantity, standaloneUnit),
  );
  const expectedAmount = lossMode === "product" ? productAmount : standaloneAmount;

  useEffect(() => {
    if (page !== "loss-input") return;
    if (!businessId) {
      showMessage("사업장을 먼저 선택해주세요.");
      return;
    }

    const fetchLossInputData = async () => {
      const [productResult, ingredientResult, categoryResult] = await Promise.allSettled([
          apiClient.get("product", { searchParams: { businessId } }),
          apiClient.get("product/ingredients", { searchParams: { businessId } }),
          apiClient.get("item-categories", {
            searchParams: { businessId, categoryType: "LOSS" },
          }),
        ]);

      if (productResult.status === "fulfilled") {
        const productData = productResult.value;
        const productList = Array.isArray(productData) ? productData : productData?.data || [];
        setProducts(productList);
        if (productList.length) setSelectedProductId(String(productList[0].id));
      } else {
        console.error("상품 목록 조회 실패", productResult.reason);
        setProducts([]);
        showMessage("상품 목록을 불러오지 못했습니다.");
      }

      if (ingredientResult.status === "fulfilled") {
        const ingredientData = ingredientResult.value;
        const ingredientList = Array.isArray(ingredientData)
          ? ingredientData
          : ingredientData?.data || [];
        setAllIngredients(ingredientList);
      } else {
        console.error("재료 목록 조회 실패", ingredientResult.reason);
        setAllIngredients([]);
      }

      if (categoryResult.status === "fulfilled") {
        const categoryData = categoryResult.value;
        updateLossCategories?.(Array.isArray(categoryData) ? categoryData : []);
      } else {
        console.error("손실 사유 조회 실패", categoryResult.reason);
      }
    };
    fetchLossInputData();
  }, [page, businessId, showMessage, updateLossCategories]);

  const selectProductIngredient = (ingredientId) => {
    const ingredient = currentIngredients.find(
      (item) => String(getIngredientId(item)) === String(ingredientId),
    );
    setProductIngredientId(ingredientId);
    setProductIngredientUnit(
      ingredient ? ingredient.baseUnit || ingredient.unit || "개" : "",
    );
  };

  const selectStandaloneIngredient = (ingredientId) => {
    const ingredient = allIngredients.find(
      (item) => String(getIngredientId(item)) === String(ingredientId),
    );
    setStandaloneIngredientId(ingredientId);
    setStandaloneUnit(
      ingredient ? ingredient.baseUnit || ingredient.unit || "개" : "",
    );
  };

  const selectMode = (mode) => {
    setLossMode(mode);
    if (mode === "product") {
      setStandaloneIngredientId("");
      setStandaloneUnit("");
      setStandaloneQuantity(1);
    } else {
      setProductIngredientId("");
      setProductIngredientUnit("");
      setProductIngredientQuantity(1);
    }
  };

  const addLossCategory = async () => {
    const value = newLossCategory.trim();
    if (!value) return showMessage("추가할 손실 사유를 입력하세요.");
    if (currentCategories.some((category) => getCategoryName(category) === value)) {
      return showMessage("이미 등록된 손실 사유입니다.");
    }
    try {
      const savedCategory = await apiClient.post("item-categories", {
        businessId,
        categoryType: "LOSS",
        categoryName: value,
      });
      updateLossCategories?.((prev) => [...prev, savedCategory]);
      setSelectedReasonId(String(savedCategory.id));
      setNewLossCategory("");
      showMessage("손실 사유가 저장되었습니다.");
    } catch (error) {
      console.error("손실 사유 저장 실패", error);
      showMessage("손실 사유 저장에 실패했습니다.");
    }
  };

  const handleAddLoss = () => {
    if (!businessId || !Number(selectedReasonValue)) {
      return showMessage("사업장과 손실 사유를 확인해주세요.");
    }

    let payload;
    if (lossMode === "product") {
      if (!selectedProductId) return showMessage("손실 상품을 선택해주세요.");
      if (productIngredientId) {
        if (!(Number(productIngredientQuantity) > 0) || !productIngredientUnit) {
          return showMessage("재료 손실 수량과 단위를 입력해주세요.");
        }
        payload = {
          productId: Number(selectedProductId),
          ingredientId: Number(productIngredientId),
          ingredientQuantity: Number(productIngredientQuantity),
          ingredientUnit: productIngredientUnit,
        };
      } else {
        if (!(Number(productQuantity) > 0)) return showMessage("상품 손실 수량을 입력해주세요.");
        payload = { productId: Number(selectedProductId), quantity: Number(productQuantity) };
      }
    } else {
      if (!standaloneIngredientId) return showMessage("손실 재료를 선택해주세요.");
      if (!(Number(standaloneQuantity) > 0) || !standaloneUnit) {
        return showMessage("재료 손실 수량과 단위를 입력해주세요.");
      }
      payload = {
        productId: null,
        ingredientId: Number(standaloneIngredientId),
        ingredientQuantity: Number(standaloneQuantity),
        ingredientUnit: standaloneUnit,
      };
    }

    const category = currentCategories.find(
      (item) => String(getCategoryId(item)) === String(selectedReasonValue),
    );
    const isIngredientLoss = Boolean(payload.ingredientId);
    const ingredient = lossMode === "product"
      ? selectedProductIngredient
      : selectedStandaloneIngredient;
    const nextItem = {
      payload: {
        businessId,
        categoryId: Number(selectedReasonValue),
        ...payload,
        memo: memo.trim(),
        lossDate: `${lossDate}T00:00:00Z`,
      },
      categoryName: getCategoryName(category) || "-",
      itemName: isIngredientLoss
        ? `${lossMode === "product" && selectedProduct ? `${selectedProduct.productName} > ` : ""}${ingredient?.ingredientName || "재료"}`
        : selectedProduct?.productName || "상품",
      quantityText: isIngredientLoss
        ? `${payload.ingredientQuantity}${payload.ingredientUnit}`
        : `${payload.quantity}개`,
      expectedAmount,
    };

    setPendingLosses((current) => {
      const existingItem = current.find((item) => {
        const currentPayload = item.payload;
        const nextPayload = nextItem.payload;

        return (
          currentPayload.businessId === nextPayload.businessId &&
          currentPayload.categoryId === nextPayload.categoryId &&
          currentPayload.productId === nextPayload.productId &&
          currentPayload.ingredientId === nextPayload.ingredientId &&
          currentPayload.ingredientUnit === nextPayload.ingredientUnit &&
          currentPayload.memo === nextPayload.memo &&
          currentPayload.lossDate === nextPayload.lossDate
        );
      });

      if (!existingItem) {
        return [
          ...current,
          { key: `${Date.now()}-${Math.random()}`, ...nextItem },
        ];
      }

      return current.map((item) => {
        if (item.key !== existingItem.key) return item;

        const mergedPayload = { ...item.payload };
        if (isIngredientLoss) {
          mergedPayload.ingredientQuantity =
            Number(item.payload.ingredientQuantity || 0) +
            Number(payload.ingredientQuantity || 0);
        } else {
          mergedPayload.quantity =
            Number(item.payload.quantity || 0) + Number(payload.quantity || 0);
        }

        return {
          ...item,
          payload: mergedPayload,
          quantityText: isIngredientLoss
            ? `${mergedPayload.ingredientQuantity}${mergedPayload.ingredientUnit}`
            : `${mergedPayload.quantity}개`,
          expectedAmount: item.expectedAmount + expectedAmount,
        };
      });
    });
    setMemo("");
    if (isIngredientLoss) {
      if (lossMode === "product") setProductIngredientQuantity(1);
      else setStandaloneQuantity(1);
    } else {
      setProductQuantity(1);
    }
    showMessage("손실 목록에 추가했습니다.");
  };

  const handleSaveLosses = async () => {
    if (!pendingLosses.length) return showMessage("먼저 손실 내역을 목록에 추가해주세요.");
    try {
      await apiClient.post("loss/batch", {
        json: pendingLosses.map((item) => item.payload),
      });
      showMessage(`${pendingLosses.length}건의 손실 내역이 저장되었습니다.`);
      goLedger("ledger-loss", "손실");
    } catch (error) {
      console.error("손실 일괄 저장 실패", error);
      showMessage("손실 목록 저장에 실패했습니다. 입력 내용을 확인해주세요.");
    }
  };

  if (page !== "loss-input") return null;

  return (
    <>
      <Screen title="손실 폐기 입력" subtitle="상품 손실 또는 재료 손실 중 한 가지 방식을 선택해 등록합니다.">
        <div className="expense-style-form-container">
          <section className="card form-block-card common-fields">
            <div className="input-grid-two-column">
              <div className="form-control-group">
                <DateField
                  label="손실/폐기 일자"
                  value={lossDate}
                  onChange={setLossDate}
                />
              </div>
              <div className="form-control-group">
                <label>손실 사유 유형</label>
                <select value={selectedReasonValue} onChange={(event) => setSelectedReasonId(event.target.value)}>
                  {currentCategories.map((category) => (
                    <option key={getCategoryId(category)} value={getCategoryId(category)}>
                      {getCategoryName(category)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          <div className="loss-mode-grid">
          <section className={`card loss-mode-card ${lossMode === "product" ? "selected" : "disabled"}`} onClick={() => selectMode("product")}>
            <div className="mode-heading">
              <input type="radio" checked={lossMode === "product"} onChange={() => selectMode("product")} />
              <div><h3>상품 / 상품의 재료 손실</h3><p>상품 전체 또는 상품에 연결된 재료의 실제 손실 수량을 등록합니다.</p></div>
            </div>
            <fieldset disabled={lossMode !== "product"}>
              <div className="input-grid-two-column">
                <div className="form-control-group">
                  <label>상품</label>
                  <select value={selectedProductId} onChange={(event) => { setSelectedProductId(event.target.value); setProductIngredientId(""); setProductIngredientUnit(""); }}>
                    {products.map((product) => <option key={product.id} value={product.id}>{product.productName}</option>)}
                  </select>
                </div>
                <div className="form-control-group">
                  <label>상품의 재료 (선택)</label>
                  <select value={productIngredientId} onChange={(event) => selectProductIngredient(event.target.value)}>
                    <option value="">선택 안 함 (상품 전체 손실)</option>
                    {currentIngredients.map((ingredient) => (
                      <option key={getIngredientId(ingredient)} value={getIngredientId(ingredient)}>{ingredient.ingredientName}</option>
                    ))}
                  </select>
                </div>
              </div>
              {productIngredientId ? (
                <div className="quantity-row">
                  <div className="form-control-group"><label>재료 손실 수량</label><input type="number" min="0.001" step="0.001" value={productIngredientQuantity} onChange={(event) => setProductIngredientQuantity(event.target.value)} /></div>
                  <div className="form-control-group"><label>단위</label><select value={productIngredientUnit} onChange={(event) => setProductIngredientUnit(event.target.value)}>{unitOptions(selectedProductIngredient?.baseUnit).map((unit) => <option key={unit}>{unit}</option>)}</select></div>
                </div>
              ) : (
                <div className="form-control-group"><label>상품 손실 수량</label><input type="number" min="1" step="1" value={productQuantity} onChange={(event) => setProductQuantity(event.target.value)} /></div>
              )}
            </fieldset>
          </section>

          <section className={`card loss-mode-card ${lossMode === "ingredient" ? "selected" : "disabled"}`} onClick={() => selectMode("ingredient")}>
            <div className="mode-heading">
              <input type="radio" checked={lossMode === "ingredient"} onChange={() => selectMode("ingredient")} />
              <div><h3>재료만 손실</h3><p>상품을 선택하지 않고 사업장에 저장된 모든 재료 중에서 등록합니다.</p></div>
            </div>
            <fieldset disabled={lossMode !== "ingredient"}>
              <div className="input-grid-two-column">
                <div className="form-control-group"><label>재료</label><select value={standaloneIngredientId} onChange={(event) => selectStandaloneIngredient(event.target.value)}><option value="">재료를 선택해주세요</option>{allIngredients.map((ingredient) => <option key={getIngredientId(ingredient)} value={getIngredientId(ingredient)}>{ingredient.ingredientName}</option>)}</select></div>
                <div className="quantity-row compact">
                  <div className="form-control-group"><label>재료 손실 수량</label><input type="number" min="0.001" step="0.001" value={standaloneQuantity} onChange={(event) => setStandaloneQuantity(event.target.value)} /></div>
                  <div className="form-control-group"><label>단위</label><select value={standaloneUnit} onChange={(event) => setStandaloneUnit(event.target.value)} disabled={!standaloneIngredientId}>{unitOptions(selectedStandaloneIngredient?.baseUnit).map((unit) => <option key={unit}>{unit}</option>)}</select></div>
                </div>
              </div>
            </fieldset>
          </section>
          </div>

          <section className="card form-block-card">
            <div className="form-control-group"><label>예상 손실 금액</label><div className="highlight-amount-box waste-highlight">{expectedAmount.toLocaleString()}원</div><small>저장 시 서버가 재료 단위와 최신 가격을 기준으로 최종 계산합니다.</small></div>
            <div className="form-control-group memo-field"><label>상세 메모 (선택)</label><input value={memo} onChange={(event) => setMemo(event.target.value)} placeholder="예: 재고 실사 차이, 보관 중 파손" /></div>
            <div className="form-action-button-row add-row"><button className="btn-unified btn-brown-primary" onClick={handleAddLoss}>손실 목록에 추가</button></div>
          </section>

          <section className="card form-block-card pending-loss-card">
            <div className="pending-heading"><div><h3>저장할 손실 목록</h3><p>여러 건을 추가한 뒤 한 번에 장부에 저장할 수 있습니다.</p></div><strong>{pendingLosses.length}건</strong></div>
            {pendingLosses.length ? (
              <div className="pending-table-wrap"><table className="pending-table"><thead><tr><th>일자</th><th>사유</th><th>상품/재료</th><th>수량</th><th>예상 금액</th><th></th></tr></thead><tbody>{pendingLosses.map((item) => <tr key={item.key}><td>{item.payload.lossDate.slice(0, 10)}</td><td>{item.categoryName}</td><td>{item.itemName}</td><td>{item.quantityText}</td><td>{item.expectedAmount.toLocaleString()}원</td><td><button type="button" className="remove-loss" onClick={() => setPendingLosses((current) => current.filter((row) => row.key !== item.key))}>삭제</button></td></tr>)}</tbody></table></div>
            ) : <div className="empty-pending">아직 추가된 손실 내역이 없습니다.</div>}
            <div className="pending-total"><span>예상 손실 합계</span><strong>{pendingLosses.reduce((sum, item) => sum + item.expectedAmount, 0).toLocaleString()}원</strong></div>
            <div className="form-action-button-row"><button className="btn-unified btn-brown-secondary" onClick={() => goLedger("ledger-loss", "손실")}>취소</button><button className="btn-unified btn-brown-primary" disabled={!pendingLosses.length} onClick={handleSaveLosses}>{pendingLosses.length}건 장부에 저장</button></div>
          </section>

          <section className="card management-inline-manager">
            <h3>손실 사유 카테고리 관리</h3>
            <div className="chip-row">{currentCategories.map((category) => <span className="chip active" key={getCategoryId(category)}>{getCategoryName(category)}</span>)}</div>
            <div className="inline-form"><input value={newLossCategory} onChange={(event) => setNewLossCategory(event.target.value)} placeholder="예: 배달 중 파손" /><button className="ghost" type="button" onClick={addLossCategory}>사유 추가</button></div>
          </section>
        </div>
      </Screen>

      <style>{`
        .expense-style-form-container { display:flex; flex-direction:column; gap:16px; margin-top:4px; }
        .form-block-card,.management-inline-manager,.loss-mode-card { padding:24px; border-radius:8px; background:#fff; box-shadow:0 1px 3px rgba(0,0,0,.05); }
        .common-fields { padding-bottom:10px; }
        .loss-mode-grid { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); gap:16px; align-items:stretch; }
        .loss-mode-card { border:2px solid transparent; cursor:pointer; transition:.2s; }
        .loss-mode-card .input-grid-two-column { grid-template-columns:1fr; }
        .loss-mode-card .quantity-row { max-width:none; }
        .loss-mode-card.selected { border-color:#6b5343; background:#fdfbf9; }
        .loss-mode-card.disabled { opacity:.58; background:#f8f8f8; }
        .loss-mode-card fieldset { border:0; padding:0; margin:18px 0 0; min-width:0; }
        .mode-heading { display:flex; align-items:flex-start; gap:10px; }
        .mode-heading input { margin-top:5px; accent-color:#6b5343; }
        .mode-heading h3,.management-inline-manager h3 { margin:0 0 4px; font-size:16px; color:#1f2937; }
        .mode-heading p { margin:0; font-size:13px; color:#6b7280; }
        .input-grid-two-column { display:grid; grid-template-columns:1fr 1fr; gap:16px; margin-bottom:14px; }
        .quantity-row { display:grid; grid-template-columns:minmax(160px,1fr) 110px; gap:10px; max-width:420px; }
        .quantity-row.compact { max-width:none; }
        .form-control-group { display:flex; flex-direction:column; gap:6px; }
        .form-control-group label { font-size:13px; font-weight:600; color:#4b5563; }
        .form-control-group input,.form-control-group select,.inline-form input { height:38px; padding:0 12px; border:1px solid #d1d5db; border-radius:6px; font-size:14px; background:#fff; box-sizing:border-box; }
        .form-control-group small { color:#6b7280; }
        .highlight-amount-box { display:flex; align-items:center; justify-content:flex-end; height:42px; padding:0 14px; border:1px dashed #fca5a5; border-radius:6px; background:#fef2f2; color:#dc2626; font-size:16px; font-weight:700; }
        .memo-field { margin-top:14px; }
        .add-row { justify-content:flex-end; }
        .pending-heading { display:flex; justify-content:space-between; align-items:flex-start; }
        .pending-heading h3 { margin:0 0 4px; font-size:16px; }
        .pending-heading p { margin:0; color:#6b7280; font-size:13px; }
        .pending-heading strong { color:#6b5343; }
        .pending-table-wrap { margin-top:18px; overflow-x:auto; }
        .pending-table { width:100%; border-collapse:collapse; font-size:13px; }
        .pending-table th,.pending-table td { padding:11px 10px; border-bottom:1px solid #eee; text-align:left; white-space:nowrap; }
        .pending-table th { color:#6b7280; background:#fafafa; }
        .remove-loss { border:0; background:none; color:#dc2626; cursor:pointer; }
        .empty-pending { margin-top:18px; padding:30px; text-align:center; border:1px dashed #d1d5db; border-radius:6px; color:#9ca3af; }
        .pending-total { display:flex; justify-content:flex-end; align-items:center; gap:20px; margin-top:16px; }
        .pending-total strong { font-size:18px; color:#dc2626; }
        .form-action-button-row { display:flex; justify-content:flex-end; gap:10px; margin-top:20px; padding-top:16px; border-top:1px solid #f3f4f6; }
        .btn-unified { height:40px; padding:0 22px; border-radius:6px; border:0; cursor:pointer; }
        .btn-brown-primary { background:#6b5343; color:#fff; }
        .btn-brown-primary:disabled { opacity:.45; cursor:not-allowed; }
        .btn-brown-secondary { background:#f7f5f3; color:#5c4b40; border:1px solid #d9d2cc; }
        .chip-row { display:flex; flex-wrap:wrap; gap:8px; margin:16px 0; }
        .chip { padding:6px 12px; border-radius:9999px; background:#f7f5f3; color:#6b5343; border:1px solid #e1dad5; font-size:12px; }
        .inline-form { display:flex; gap:8px; max-width:480px; }
        .inline-form input { flex:1; }
        .inline-form .ghost { padding:0 16px; background:#fff; border:1px solid #6b5343; color:#6b5343; border-radius:6px; font-weight:600; }
        @media (max-width:720px) { .input-grid-two-column,.loss-mode-grid { grid-template-columns:1fr; } }
      `}</style>
    </>
  );
}
