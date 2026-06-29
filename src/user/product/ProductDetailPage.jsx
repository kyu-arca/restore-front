export default function ProductDetailScreen({ ctx }) {
  const {
    ProductEditor,
    Screen,
    go,
    page,
    products,
    selectedProductId,
    setProducts,
    targetMarginRate,
  } = ctx;

  return (
    <>
        {page === "product-detail" && (
          <Screen title="상품 상세 및 수정" subtitle="상품 정보를 수정하고 마진을 재계산합니다.">
            <ProductEditor
              initialProduct={products.find(p => p.id === selectedProductId)}
              categories={ctx.productCategories}
              ingredients={ctx.productIngredients}
              targetMarginRate={targetMarginRate}
              onCancel={() => go("product-list")}
              onSave={(item) => {
                setProducts(prev => prev.map(p => p.id === selectedProductId ? {...p, ...item} : p));
                go("product-list");
              }}
            />
          </Screen>
        )}

    </>
  );
}
