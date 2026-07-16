import { useEffect, useMemo, useState } from "react";
import apiClient from "../../common/apiClient";
import { resolveBusinessId } from "../common/resolveBusinessId";
import "./IngredientPage.css";

const PAGE_SIZE = 10;
const emptyForm = {
  ingredientName: "",
  quantity: "",
  unit: "",
  totalPrice: "",
};

const unwrapList = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.result)) return response.result;
  if (Array.isArray(response?.content)) return response.content;
  return [];
};

const normalizeIngredient = (ingredient) => ({
  id: ingredient.id,
  ingredientName: ingredient.ingredientName || "",
  totalPrice: Number(ingredient.totalPrice) || 0,
  quantity: Number(ingredient.quantity) || 0,
  unit: ingredient.unit || "",
  unitPrice: Number(ingredient.unitPrice) || 0,
  baseUnit: ingredient.baseUnit || "",
});

const getProductName = (product) =>
  product.productName || product.name || "이름 없는 상품";
const getProductIngredientId = (ingredient) => ingredient.ingredientId;

export default function IngredientPage({ ctx }) {
  const {
    Screen,
    activeBusiness,
    selectedBusinessId,
    productIngredients,
    setProductIngredients,
    requestConfirm,
    showMessage,
    go,
  } = ctx;
  const businessId = resolveBusinessId(
    activeBusiness?.businessId,
    activeBusiness?.id,
    selectedBusinessId,
  );
  const [products, setProducts] = useState([]);
  const [keyword, setKeyword] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [isSelectMode, setIsSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (!businessId) return;
    const fetchData = async () => {
      try {
        const [ingredientResponse, productResponse] = await Promise.all([
          apiClient.get("/product/ingredients", {
            searchParams: { businessId },
          }),
          apiClient.get("/product", { searchParams: { businessId } }),
        ]);
        setProductIngredients(
          unwrapList(ingredientResponse).map(normalizeIngredient),
        );
        setProducts(unwrapList(productResponse));
      } catch (error) {
        console.error(error);
        showMessage?.("재료와 연결 상품 목록을 불러오지 못했습니다.");
      }
    };
    fetchData();
  }, [businessId, setProductIngredients, showMessage]);

  const productsByIngredient = useMemo(() => {
    const map = new Map();
    products.forEach((product) => {
      (product.ingredients ?? product.ingredient ?? []).forEach(
        (ingredient) => {
          const id = getProductIngredientId(ingredient);
          if (id == null) return;
          const key = String(id);
          const names = map.get(key) || [];
          names.push(getProductName(product));
          map.set(key, names);
        },
      );
    });
    return map;
  }, [products]);

  const filteredIngredients = useMemo(() => {
    const query = keyword.trim().toLocaleLowerCase("ko-KR");
    if (!query) return productIngredients;
    return productIngredients.filter((ingredient) =>
      ingredient.ingredientName?.toLocaleLowerCase("ko-KR").includes(query),
    );
  }, [keyword, productIngredients]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredIngredients.length / PAGE_SIZE),
  );
  const currentPage = Math.min(page, totalPages);
  const pagedIngredients = filteredIngredients.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };
  const handleFormChange = (field, value) =>
    setForm((current) => ({ ...current, [field]: value }));

  const saveIngredient = async () => {
    const ingredientName = form.ingredientName.trim();
    const quantity = Number(form.quantity);
    const unit = form.unit.trim();
    const totalPrice = Number(form.totalPrice);
    if (!ingredientName) return showMessage?.("재료명을 입력해주세요.");
    if (!Number.isFinite(quantity) || quantity <= 0)
      return showMessage?.("구매 수량은 0보다 큰 숫자로 입력해주세요.");
    if (!unit) return showMessage?.("구매 단위를 입력해주세요.");
    if (!Number.isFinite(totalPrice) || totalPrice < 0)
      return showMessage?.("총 구매 가격은 0 이상의 숫자로 입력해주세요.");

    setIsSaving(true);
    try {
      const payload = {
        businessId,
        ingredientName,
        quantity,
        unit,
        totalPrice,
      };
      const response = editingId
        ? await apiClient.put(`/product/ingredients/${editingId}`, payload)
        : await apiClient.post("/product/ingredients", payload);
      const saved = normalizeIngredient(response);
      setProductIngredients((current) =>
        editingId
          ? current.map((item) => (item.id === editingId ? saved : item))
          : [...current, saved],
      );
      showMessage?.(
        editingId ? "재료를 변경했습니다." : "재료를 등록했습니다.",
      );
      resetForm();
    } catch (error) {
      console.error(error);
      showMessage?.(`재료 ${editingId ? "변경" : "등록"}에 실패했습니다.`);
    } finally {
      setIsSaving(false);
    }
  };

  const startEditing = (ingredient) => {
    setEditingId(ingredient.id);
    setForm({
      ingredientName: ingredient.ingredientName,
      quantity: ingredient.quantity || "",
      unit: ingredient.unit || "",
      totalPrice: ingredient.totalPrice,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleSelected = (id) =>
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  const deleteSelected = async () => {
    try {
      await Promise.all(
        selectedIds.map((id) =>
          apiClient.delete(`/product/ingredients/${id}`, {
            searchParams: { businessId },
          }),
        ),
      );
      setProductIngredients((current) =>
        current.filter((item) => !selectedIds.includes(item.id)),
      );
      showMessage?.(`${selectedIds.length}개의 재료를 삭제했습니다.`);
      setSelectedIds([]);
      setIsSelectMode(false);
    } catch (error) {
      console.error(error);
      showMessage?.("선택한 재료 삭제에 실패했습니다.");
    }
  };

  const handleSelectDelete = () => {
    if (!isSelectMode) {
      setIsSelectMode(true);
      setSelectedIds([]);
      return;
    }
    if (!selectedIds.length)
      return showMessage?.("삭제할 재료를 선택해주세요.");
    requestConfirm({
      title: "선택한 재료 삭제",
      message: `선택한 ${selectedIds.length}개의 재료를 정말 삭제하시겠습니까? 삭제한 재료는 복구할 수 없습니다.`,
      confirmLabel: "삭제",
      onConfirm: deleteSelected,
    });
  };

  return (
    <Screen
      title="재료 관리"
      subtitle="사업장에서 사용하는 재료와 구매 가격을 한곳에서 관리합니다."
    >
      <div className="ingredient-page">
        <section className="card ingredient-register-section">
          <div className="ingredient-section-heading">
            <div>
              <h3>{editingId ? "재료 변경" : "재료 등록"}</h3>
              <p>실제 구매한 수량과 그 수량 전체의 가격을 입력해주세요.</p>
            </div>
            <button
              className="ingredient-btn ingredient-btn-back"
              type="button"
              onClick={() => go("product-list")}
            >
              ← 상품 관리로 돌아가기
            </button>
          </div>
          <div className="ingredient-form-grid">
            <label>
              <span>재료명</span>
              <input
                value={form.ingredientName}
                onChange={(e) =>
                  handleFormChange("ingredientName", e.target.value)
                }
                placeholder="예: 원두"
              />
            </label>
            <label>
              <span>구매 수량</span>
              <input
                type="number"
                min="0"
                step="any"
                value={form.quantity}
                onChange={(e) => handleFormChange("quantity", e.target.value)}
                placeholder="예: 1"
              />
            </label>
            <label>
              <span>구매 단위</span>
              <input
                value={form.unit}
                onChange={(e) => handleFormChange("unit", e.target.value)}
                placeholder="예: kg, g, ml, L, 개"
              />
            </label>
            <label>
              <span>총 구매 가격</span>
              <input
                type="number"
                min="0"
                step="1"
                value={form.totalPrice}
                onChange={(e) => handleFormChange("totalPrice", e.target.value)}
                placeholder="예: 30000"
              />
            </label>
            <div className="ingredient-form-actions">
              {editingId && (
                <button
                  className="ingredient-btn ingredient-btn-cancel"
                  type="button"
                  onClick={resetForm}
                >
                  취소
                </button>
              )}
              <button
                className={`ingredient-btn ${editingId ? "ingredient-btn-edit" : "ingredient-btn-create"}`}
                type="button"
                onClick={saveIngredient}
                disabled={isSaving}
              >
                {isSaving ? "저장 중..." : editingId ? "변경" : "등록"}
              </button>
            </div>
          </div>
        </section>

        <section className="card ingredient-list-section">
          <div className="ingredient-section-heading">
            <div>
              <h3>등록된 재료</h3>
              <p>총 {productIngredients.length}개</p>
            </div>
            <div className="ingredient-list-actions">
              {isSelectMode && (
                <button
                  className="ingredient-btn ingredient-btn-cancel"
                  type="button"
                  onClick={() => {
                    setIsSelectMode(false);
                    setSelectedIds([]);
                  }}
                >
                  선택 취소
                </button>
              )}
              <button
                className={`ingredient-btn ${isSelectMode ? "ingredient-btn-delete-solid" : "ingredient-btn-delete"}`}
                type="button"
                onClick={handleSelectDelete}
              >
                {isSelectMode ? `삭제 (${selectedIds.length})` : "선택 삭제"}
              </button>
            </div>
          </div>
          <div className="ingredient-search-row">
            <input
              type="search"
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value);
                setPage(1);
              }}
              placeholder="재료 이름으로 검색"
              aria-label="재료 이름 검색"
            />
            {keyword && (
              <button
                type="button"
                onClick={() => {
                  setKeyword("");
                  setPage(1);
                }}
              >
                검색 초기화
              </button>
            )}
          </div>
          <div
            className="ingredient-table"
            role="table"
            aria-label="등록된 재료 목록"
          >
            <div className="ingredient-table-head" role="row">
              {isSelectMode && (
                <span className="ingredient-check-cell" aria-hidden="true" />
              )}
              <span>재료 이름</span>
              <span>가격 / 등록 당시 단위</span>
              <span>연결 상품</span>
              <span>관리</span>
            </div>
            {pagedIngredients.map((ingredient) => {
              const linkedProducts =
                productsByIngredient.get(String(ingredient.id)) || [];
              return (
                <div
                  className="ingredient-table-row"
                  role="row"
                  key={ingredient.id || ingredient.ingredientName}
                >
                  {isSelectMode && (
                    <label className="ingredient-check-cell">
                      <input
                        className="ingredient-checkbox-input"
                        type="checkbox"
                        checked={selectedIds.includes(ingredient.id)}
                        onChange={() => toggleSelected(ingredient.id)}
                        aria-label={`${ingredient.ingredientName} 선택`}
                      />
                      <span
                        className="ingredient-checkbox-visual"
                        aria-hidden="true"
                      />
                    </label>
                  )}
                  <strong>{ingredient.ingredientName}</strong>
                  <span>
                    {ingredient.totalPrice.toLocaleString()}원 /{" "}
                    {ingredient.quantity}
                    {ingredient.unit}
                  </span>
                  <div className="ingredient-linked-products">
                    {linkedProducts.length ? (
                      linkedProducts.map((name) => (
                        <span className="ingredient-product-chip" key={name}>
                          {name}
                        </span>
                      ))
                    ) : (
                      <span className="ingredient-unlinked">
                        연결 상품 없음
                      </span>
                    )}
                  </div>
                  <button
                    className="ingredient-btn ingredient-btn-edit ingredient-btn-small"
                    type="button"
                    onClick={() => startEditing(ingredient)}
                    disabled={isSelectMode}
                  >
                    변경
                  </button>
                </div>
              );
            })}
            {!filteredIngredients.length && (
              <div className="ingredient-empty">
                {keyword ? "검색 결과가 없습니다." : "등록된 재료가 없습니다."}
              </div>
            )}
          </div>
          {filteredIngredients.length > 0 && (
            <nav
              className="ingredient-pagination"
              aria-label="재료 목록 페이지"
            >
              <button
                type="button"
                onClick={() => setPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                aria-label="이전 페이지"
              >
                ‹
              </button>
              {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                (pageNumber) => (
                  <button
                    type="button"
                    key={pageNumber}
                    className={pageNumber === currentPage ? "active" : ""}
                    onClick={() => setPage(pageNumber)}
                    aria-current={
                      pageNumber === currentPage ? "page" : undefined
                    }
                  >
                    {pageNumber}
                  </button>
                ),
              )}
              <button
                type="button"
                onClick={() => setPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                aria-label="다음 페이지"
              >
                ›
              </button>
            </nav>
          )}
        </section>
      </div>
    </Screen>
  );
}
