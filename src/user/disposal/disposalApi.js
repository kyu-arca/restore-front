import apiClient from "../../common/apiClient";
import { canUseResourceApi } from "../../common/resourceApi";

const LOSS_PATH = "/loss";
const CATEGORY_PATH = "/item-categories";

function asArray(response) {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.items)) return response.items;
  return [];
}

function normalizeName(value) {
  return String(value || "").trim().toLowerCase();
}

function toInstant(date) {
  const value = String(date || "").trim();
  if (!value) return new Date().toISOString();
  if (value.includes("T")) return new Date(value).toISOString();
  return new Date(`${value}T00:00:00+09:00`).toISOString();
}

function mapLossResponse(item = {}) {
  const productName = item.productName || item.product_name;
  const ingredientName = item.ingredientName || item.ingredient_name;
  const lossDate = item.lossDate || item.loss_date || item.createdDate;
  const ingredientQuantity =
    item.ingredientQuantity ?? item.ingredient_quantity;

  return {
    ...item,
    id: item.id,
    businessId: item.businessId ?? item.business_id,
    categoryId: item.categoryId ?? item.category_id,
    productId: item.productId ?? item.product_id,
    ingredientId: item.ingredientId ?? item.ingredient_id,
    date: String(lossDate || "").slice(0, 10),
    item: productName || ingredientName || item.memo || "손실 항목",
    quantity: Number(item.quantity ?? ingredientQuantity ?? 0),
    unit:
      item.ingredientUnit || item.ingredient_unit ||
      (productName ? "개" : ""),
    cost: Number(item.amount || 0),
    reason: item.categoryName || item.category_name || "기타",
    status: "수정 가능",
  };
}

async function listCategories(businessId) {
  if (!businessId) return [];
  const response = await apiClient.get(CATEGORY_PATH, {
    params: { businessId, categoryType: "LOSS" },
  });
  return asArray(response);
}

async function resolveCategory(payload) {
  const businessId = payload.businessId;
  const categoryId = Number(payload.categoryId);
  if (Number.isFinite(categoryId) && categoryId > 0) return categoryId;

  const categoryName = String(payload.reason || "기타").trim() || "기타";
  const categories = await listCategories(businessId);
  const matched = categories.find(
    (category) =>
      normalizeName(category.categoryName || category.category_name) ===
      normalizeName(categoryName),
  );
  if (matched?.id) return matched.id;

  const created = await apiClient.post(CATEGORY_PATH, {
    businessId,
    categoryType: "LOSS",
    categoryName,
  });
  return created?.id || created?.data?.id;
}

async function resolveLossTarget(payload) {
  if (payload.productId) return { productId: payload.productId };
  if (payload.ingredientId) return { ingredientId: payload.ingredientId };

  const businessId = payload.businessId;
  const itemName = normalizeName(payload.item);
  if (!businessId || !itemName) {
    throw new Error("사업장과 손실 품목은 필수입니다.");
  }

  const [productsResponse, ingredientsResponse] = await Promise.all([
    apiClient.get("/product", { params: { businessId } }),
    apiClient.get("/product/ingredients", { params: { businessId } }),
  ]);
  const products = asArray(productsResponse);
  const ingredients = asArray(ingredientsResponse);
  const product = products.find(
    (candidate) => normalizeName(candidate.productName) === itemName,
  );
  if (product?.id) return { productId: product.id };

  const ingredient = ingredients.find(
    (candidate) => normalizeName(candidate.ingredientName) === itemName,
  );
  if (ingredient?.ingredientId || ingredient?.id) {
    return { ingredientId: ingredient.ingredientId || ingredient.id };
  }

  throw new Error(
    "손실 품목은 상품 관리에 등록된 상품명 또는 재료명과 정확히 일치해야 합니다.",
  );
}

async function toLossRequest(payload) {
  const categoryId = await resolveCategory(payload);
  const target = await resolveLossTarget(payload);
  const quantity = Math.max(1, Number(payload.quantity) || 1);
  const request = {
    businessId: Number(payload.businessId),
    categoryId: Number(categoryId),
    quantity,
    amount: Math.max(0, Number(payload.cost) || 0),
    memo: String(payload.memo || `${payload.item || "손실 품목"} 손실`).slice(
      0,
      500,
    ),
    lossDate: toInstant(payload.date),
    ...target,
  };

  if (target.ingredientId) {
    request.quantity = null;
    request.amount = null;
    request.ingredientQuantity = quantity;
    request.ingredientUnit = String(payload.unit || "개").trim();
  }
  return request;
}

export function canUseDisposalApi() {
  return canUseResourceApi();
}

export const disposalApi = {
  list: async ({ businessId }) => {
    const response = await apiClient.get(LOSS_PATH, { params: { businessId } });
    return asArray(response).map(mapLossResponse);
  },
  listCategories,
  create: async (payload) => {
    const request = await toLossRequest(payload);
    const response = await apiClient.post(LOSS_PATH, request);
    return mapLossResponse(response?.data || response);
  },
  update: async (id, payload) => {
    const request = await toLossRequest(payload);
    await apiClient.put(`${LOSS_PATH}/${id}`, request);
    // Backend update endpoint returns a message, so preserve the edited values locally.
    return mapLossResponse({ ...payload, ...request, id, amount: payload.cost });
  },
  remove: (id, businessId) =>
    apiClient.delete(`${LOSS_PATH}/${id}`, {
      params: { businessId, deletedReason: "사용자 삭제" },
    }),
};

export default disposalApi;
