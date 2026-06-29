export default function ProductRegisterScreen({ ctx }) {
  const {
    ProductEditor,
    Screen,
    go,
    page,
    setProducts,
    targetMarginRate,
  } = ctx;

  return (
    <>
        {page === "product-register" && (
          <Screen title="상품·메뉴 등록" subtitle="판매가와 원가를 기준으로 마진과 권장 판매가를 계산합니다.">
            <ProductEditor
              categories={ctx.productCategories}
              ingredients={ctx.productIngredients}
              targetMarginRate={targetMarginRate}
              onCancel={() => go("product-list")}
              onSave={(item) => {
                setProducts(prev => [...prev, {...item, id:`PROD-${String(prev.length+1).padStart(3,"0")}`}]);
                go("product-list");
              }}
            />
          </Screen>
        )}

    </>
  );
}
