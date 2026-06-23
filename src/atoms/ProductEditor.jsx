import { useForm, useWatch } from "react-hook-form";
import { notifyUser } from "../common/uiFeedback";
import FooterActions from "./FooterActions";
import toNumber from "./toNumber";

export default function ProductEditor({ initialProduct, targetMarginRate = 65, onSave, onCancel }) {
  const { register, handleSubmit, control } = useForm({
    defaultValues: {
      name: initialProduct?.name || "",
      category: initialProduct?.category || "커피",
      salePrice: initialProduct?.salePrice ?? "",
      costPrice: initialProduct?.costPrice ?? "",
      status: initialProduct?.status || "판매 중",
    },
  });

  const watchedSalePrice = useWatch({ control, name: "salePrice" });
  const watchedCostPrice = useWatch({ control, name: "costPrice" });
  const salePrice = toNumber(watchedSalePrice);
  const costPrice = toNumber(watchedCostPrice);
  const marginRate = salePrice > 0 ? Math.round(((salePrice - costPrice) / salePrice) * 1000) / 10 : 0;
  const recommendedPrice = targetMarginRate < 100 ? Math.ceil((costPrice / (1 - targetMarginRate / 100)) / 100) * 100 : salePrice;

  const submit = (form) => {
    if (!form.name.trim()) return notifyUser("상품명을 입력하세요.");
    onSave?.({
      ...initialProduct,
      ...form,
      name: form.name.trim(),
      salePrice,
      costPrice,
      marginRate,
    });
  };

  return (
    <form className="form-card product-editor" onSubmit={handleSubmit(submit)}>
      <div className="grid two">
        <label>상품명<input {...register("name")} placeholder="예: 아메리카노" /></label>
        <label>카테고리<input {...register("category")} placeholder="예: 커피" /></label>
        <label>판매가<input type="number" min="0" {...register("salePrice")} /></label>
        <label>원가<input type="number" min="0" {...register("costPrice")} /></label>
        <label>상태<select {...register("status")}><option>판매 중</option><option>판매 중지</option></select></label>
      </div>
      <div className="form-hint-box">
        <b>현재 마진율 {marginRate}%</b>
        <span>목표 마진율 {targetMarginRate}% 기준 권장 판매가: {recommendedPrice.toLocaleString()}원</span>
      </div>
      <FooterActions><button type="button" className="ghost" onClick={onCancel}>취소</button><button type="submit" className="primary">저장</button></FooterActions>
    </form>
  );
}
