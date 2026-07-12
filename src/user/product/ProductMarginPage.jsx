import { useEffect, useMemo, useState } from "react";
import apiClient from "../../common/apiClient";
import { resolveBusinessId } from "../common/resolveBusinessId";

const DEFAULT_TARGET_MARGIN_RATE = 65;

const calculateMargin = (costPrice, targetRate) => {
  const cost = Number(costPrice) || 0;
  const rate = Number(targetRate) || 0;
  const price = Math.ceil(cost / (1 - rate / 100) / 100) * 100;
  const marginAmount = price - cost;
  const actualMarginRate =
    price > 0 ? Number(((marginAmount / price) * 100).toFixed(2)) : 0;
  return { price, marginAmount, actualMarginRate };
};

export default function ProductMarginScreen({ ctx }) {
  const {
    Screen,
    page,
    products,
    setProducts,
    setTargetMarginRate,
    showMessage,
    targetMarginRate,
    activeBusiness,
    selectedBusinessId,
  } = ctx;

  const businessId = resolveBusinessId(
    activeBusiness?.businessId,
    activeBusiness?.id,
    selectedBusinessId,
  );
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedProductId, setSelectedProductId] = useState("");
  const [productTargetRate, setProductTargetRate] = useState(
    DEFAULT_TARGET_MARGIN_RATE,
  );
  const [adjustments, setAdjustments] = useState([]);

  useEffect(() => {
    if (!businessId) return;

    const fetchProducts = async () => {
      try {
        const response = await apiClient.get("/product", {
          params: { businessId },
        });
        const productList = Array.isArray(response) ? response : [];

        setProducts(
          productList.map((product) => ({
            id: product.id,
            name: product.productName,
            category: product.categoryName,
            categoryId: product.categoryId,
            costPrice: Number(product.cost) || 0,
            salePrice: Number(product.price) || 0,
            marginRate: Number(product.marginRate) || 0,
            prePrice:
              product.prePrice == null ? null : Number(product.prePrice),
            preMarginRate:
              product.preMarginRate == null
                ? null
                : Number(product.preMarginRate),
            status: product.saleStatus,
            ingredients: product.ingredients || [],
          })),
        );
      } catch (error) {
        console.error(error);
        showMessage("상품 마진 데이터를 불러오지 못했습니다.");
      }
    };

    fetchProducts();
  }, [businessId, setProducts, showMessage]);

  const categories = useMemo(
    () => [
      ...new Set(products.map((product) => product.category).filter(Boolean)),
    ],
    [products],
  );
  const categoryProducts = useMemo(
    () => products.filter((product) => product.category === selectedCategory),
    [products, selectedCategory],
  );
  const selectedProduct = products.find(
    (product) => String(product.id) === String(selectedProductId),
  );
  const selectedCalculation = selectedProduct
    ? calculateMargin(selectedProduct.costPrice, productTargetRate)
    : null;

  const addAdjustment = () => {
    if (!selectedProduct || !selectedCalculation) {
      showMessage("조정할 상품을 선택해 주세요.");
      return;
    }
    const adjustment = {
      productId: selectedProduct.id,
      name: selectedProduct.name,
      category: selectedProduct.category,
      costPrice: selectedProduct.costPrice,
      currentPrice: selectedProduct.salePrice,
      currentMarginRate: selectedProduct.marginRate,
      targetMarginRate: Number(productTargetRate),
      adjustedPrice: selectedCalculation.price,
      adjustedMarginRate: selectedCalculation.actualMarginRate,
    };
    setAdjustments((previous) => [
      ...previous.filter((item) => item.productId !== adjustment.productId),
      adjustment,
    ]);
  };

  const saveAdjustments = async () => {
    if (!businessId || adjustments.length === 0) {
      showMessage("저장할 상품 조정 내역이 없습니다.");
      return;
    }
    try {
      const response = await apiClient.patch("/product/margins", {
        businessId,
        products: adjustments.map(({ productId, targetMarginRate: rate }) => ({
          productId,
          targetMarginRate: rate,
        })),
      });
      const updatedById = new Map(
        response.map((product) => [product.id, product]),
      );
      setProducts((previous) =>
        previous.map((product) => {
          const updated = updatedById.get(product.id);
          return updated
            ? {
                ...product,
                salePrice: Number(updated.price) || 0,
                marginRate: Number(updated.marginRate) || 0,
                prePrice:
                  updated.prePrice == null ? null : Number(updated.prePrice),
                preMarginRate:
                  updated.preMarginRate == null
                    ? null
                    : Number(updated.preMarginRate),
              }
            : product;
        }),
      );
      setAdjustments([]);
      showMessage("선택한 상품의 판매가와 마진율이 저장되었습니다.");
    } catch (error) {
      console.error(error);
      showMessage("상품 마진 저장에 실패했습니다.");
    }
  };

  if (page !== "product-margin") return null;

  return (
    <>
      <Screen
        title="목표 마진 관리"
        subtitle="현재 마진을 점검하고, 목표 마진율에 따른 권장 판매가를 시뮬레이션합니다."
      >
        {/* STEP 1: 현재 상품 마진 현황 및 계산기 */}
        <section className="card section-card">
          <div className="card-header">
            <span className="step-badge">STEP 1</span>
            <h3 className="card-title">현재 상품 및 마진 현황 · 마진 계산기</h3>
            <p className="card-description">
              희망 목표 마진율을 입력해 상품별 변화 결과를 미리 확인합니다. 이
              단계에서는 DB가 변경되지 않습니다.
            </p>
            <div className="input-group" style={{ marginTop: 16 }}>
              <div className="input-wrapper">
                <input
                  type="number"
                  min="0"
                  max="90"
                  value={targetMarginRate}
                  onChange={(event) =>
                    setTargetMarginRate(
                      Math.min(
                        90,
                        Math.max(0, Number(event.target.value) || 0),
                      ),
                    )
                  }
                />
                <span className="input-suffix">%</span>
              </div>
            </div>
          </div>

          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th className="text-left">상품명</th>
                  <th>원가</th>
                  <th>현재 판매가</th>
                  <th>현재 마진율</th>
                  <th className="highlight-cell">변화된 마진율</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => {
                  const calculation = calculateMargin(
                    product.costPrice,
                    targetMarginRate,
                  );
                  return (
                    <tr key={product.id}>
                      <td className="text-left font-medium color-dark">
                        {product.name}
                      </td>
                      <td>{product.costPrice.toLocaleString()}원</td>
                      <td>{product.salePrice.toLocaleString()}원</td>
                      <td>
                        <span className="badge badge-low">
                          {product.marginRate}%
                        </span>
                      </td>
                      <td className="highlight-cell font-bold text-accent">
                        {calculation.actualMarginRate}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* STEP 2: 상품별 마진 조정 및 DB 저장 */}
        <section className="card section-card highlight-card">
          <div className="card-header">
            <span className="step-badge-accent">STEP 2</span>
            <h3 className="card-title">상품별 목표 마진율 조정</h3>
            <p className="card-description">
              카테고리와 상품을 선택하고 조정 목록에 추가한 뒤 한 번에 DB에
              저장합니다.
            </p>
          </div>

          <div
            className="input-group"
            style={{ flexWrap: "wrap", marginBottom: 20 }}
          >
            <select
              value={selectedCategory}
              onChange={(event) => {
                setSelectedCategory(event.target.value);
                setSelectedProductId("");
              }}
            >
              <option value="">카테고리 선택</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            <select
              value={selectedProductId}
              onChange={(event) => setSelectedProductId(event.target.value)}
              disabled={!selectedCategory}
            >
              <option value="">상품 선택</option>
              {categoryProducts.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name}
                </option>
              ))}
            </select>
            <div className="input-wrapper">
              <input
                type="number"
                min="0"
                max="90"
                value={productTargetRate}
                onChange={(event) =>
                  setProductTargetRate(
                    Math.min(90, Math.max(0, Number(event.target.value) || 0)),
                  )
                }
              />
              <span className="input-suffix">%</span>
            </div>
            <button
              className="btn btn-primary"
              type="button"
              onClick={addAdjustment}
            >
              조정 목록에 추가
            </button>
          </div>

          {selectedProduct && selectedCalculation && (
            <p className="help-text">
              {selectedProduct.name}: 현재{" "}
              {selectedProduct.salePrice.toLocaleString()}원 → 목표 적용{" "}
              {selectedCalculation.price.toLocaleString()}원 (실제 마진율{" "}
              {selectedCalculation.actualMarginRate}%)
            </p>
          )}

          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>카테고리</th>
                  <th className="text-left">상품명</th>
                  <th>현재 판매가</th>
                  <th>현재 마진율</th>
                  <th>목표 마진율</th>
                  <th className="highlight-cell">적용 판매가</th>
                  <th>실제 마진율</th>
                  <th>관리</th>
                </tr>
              </thead>
              <tbody>
                {adjustments.map((item) => (
                  <tr key={item.productId}>
                    <td>{item.category}</td>
                    <td className="text-left font-medium color-dark">
                      {item.name}
                    </td>
                    <td>{item.currentPrice.toLocaleString()}원</td>
                    <td>{item.currentMarginRate}%</td>
                    <td>{item.targetMarginRate}%</td>
                    <td className="highlight-cell font-bold text-accent">
                      {item.adjustedPrice.toLocaleString()}원
                    </td>
                    <td>{item.adjustedMarginRate}%</td>
                    <td>
                      <button
                        type="button"
                        className="btn"
                        onClick={() =>
                          setAdjustments((previous) =>
                            previous.filter(
                              (adjustment) =>
                                adjustment.productId !== item.productId,
                            ),
                          )
                        }
                      >
                        제거
                      </button>
                    </td>
                  </tr>
                ))}
                {adjustments.length === 0 && (
                  <tr>
                    <td colSpan="8" className="color-muted">
                      조정할 상품을 추가해 주세요.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              marginTop: 20,
            }}
          >
            <button
              className="btn btn-primary"
              type="button"
              onClick={saveAdjustments}
              disabled={adjustments.length === 0}
            >
              선택 상품 DB 저장
            </button>
          </div>
        </section>
      </Screen>

      <style>{`
  /* 기본 카드 구성 및 숲/흙 톤 베이스 */
.section-card {
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 4px 14px rgba(43, 39, 35, 0.04); /* 브라운 기운이 도는 부드러운 그림자 */
  padding: 24px;
  margin-bottom: 28px;
  border: 1px solid #eae7e4; /* 연한 베이지 빛 도는 테두리 */
}

/* 중간 단계 강조용 카드 (Step 2) */
.highlight-card {
  background: #fbf9f6; /* 부드러운 웜베이지 배경 */
  border: 1px solid #dfd9d2;
}

/* 상단 타이틀 구성 */
.card-header {
  margin-bottom: 20px;
}
.card-title {
  font-size: 18px;
  font-weight: 600;
  color: #2b2723; /* 짙은 브라운 블랙 */
  margin: 6px 0 4px 0;
  display: flex;
  align-items: center;
  gap: 8px;
}
.card-description {
  font-size: 14px;
  color: #70675f; /* 웜 그레이 브라운 */
}

/* 순서 표시 배지 */
.step-badge, 
.step-badge-accent,
.step-badge-success {
  display: inline-block; /* 마진이 정상 작동하도록 변경 */
  font-size: 11px;
  font-weight: 800;
  padding: 4px 10px;
  border-radius: 6px;
  letter-spacing: 0.8px;
  margin-bottom: 10px; /* 타이틀과의 세로 간격을 넓혔습니다 */
}

.step-badge {
  color: #634832; 
  background: #f3ece6;
  border: 1px solid #e6dad0;
}

.step-badge-accent {
  color: #ffffff;
  background: #2e5a44;
}

.step-badge-success {
  color: #1e4620;
  background: #e2f0d9;
  border: 1px solid #cddfca;
}

/* 입력 창 그룹 */
.input-group {
  display: flex;
  gap: 12px;
  align-items: center;
  max-width: 400px;
}
.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  flex: 1;
}
.input-wrapper input {
  width: 100%;
  padding: 12px 40px 12px 16px;
  font-size: 16px;
  font-weight: 600;
  color: #2b2723;
  border: 1px solid #ccd0cb; /* 올리브빛이 살짝 도는 그레이 테두리 */
  border-radius: 8px;
  background: #ffffff;
  transition: all 0.2s;
}
.input-wrapper input:focus {
  border-color: #2e5a44; /* 초록색 포커스 */
  outline: none;
  box-shadow: 0 0 0 3px rgba(46, 90, 68, 0.12);
}
.input-suffix {
  position: absolute;
  right: 16px;
  font-weight: 600;
  color: #70675f;
}

/* 버튼 스타일 (딥 그린) */
.btn {
  padding: 12px 24px;
  font-size: 15px;
  font-weight: 600;
  border-radius: 8px;
  cursor: pointer;
  border: none;
  transition: background 0.2s;
}
.btn-primary {
  background: #2e5a44; /* 포레스트 그린 */
  color: #ffffff;
}
.btn-primary:hover {
  background: #224433;
}

.help-text {
  font-size: 13px;
  color: #a35d43; /* 따뜻한 벽돌색/테라코타 브라운 (경고음 음영) */
  margin-top: 10px;
  font-weight: 500;
}

/* 테이블 공통 스타일 */
.table-responsive {
  overflow-x: auto;
}
.data-table {
  width: 100%;
  border-collapse: collapse;
  text-align: right;
  font-size: 15px;
}
.data-table th, .data-table td {
  padding: 16px 20px;
  border-bottom: 1px solid #f3f1ee;
}
.data-table th {
  background: #fcfbfa;
  color: #5c554e;
  font-weight: 600;
  font-size: 14px;
}
.data-table td.text-left, .data-table th.text-left { text-align: left; }
.data-table td.text-center, .data-table th.text-center { text-align: center; }

/* STEP 3 전용 결과 강조 열 */
.highlight-cell {
  background-color: #f4f7f5; /* 아주 연한 그린 스킨 */
}
.text-accent {
  color: #1e4631; /* 묵직한 다크 그린 */
}

/* 텍스트 유틸리티 */
.color-dark { color: #2b2723; }
.color-muted { color: #9c928a; }
.font-medium { font-weight: 500; }
.font-bold { font-weight: 700; }

/* 마진율 상태 배지 */
.badge {
  padding: 4px 10px;
  border-radius: 20px; /* 라운드 처리로 부드럽게 */
  font-size: 13px;
  font-weight: 600;
}
.badge-good { background: #e3ede7; color: #204d35; } /* 그린 */
.badge-low { background: #fbeee9; color: #a65132; }  /* 브라운/오렌지 */

/* 가로 배치용 레이아웃 스타일 */
.horizontal-layout {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 40px;
}

.horizontal-layout .card-header-left {
  flex: 1;
  margin-bottom: 0; /* 기존 하단 여백 제거 */
}

.horizontal-layout .card-body-right {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: flex-end; /* 입력창과 안내 메시지를 오른쪽으로 정렬 */
}

/* 반응형 처리: 화면이 작아지면 다시 세로로 자연스럽게 떨어지도록 설정 */
@media (max-width: 768px) {
  .horizontal-layout {
    flex-direction: column;
    align-items: flex-start;
    gap: 20px;
  }
  .horizontal-layout .card-body-right {
    width: 100%;
    align-items: flex-start;
  }
}
    `}</style>
    </>
  );
}
