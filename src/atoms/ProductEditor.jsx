import { useForm } from "react-hook-form";
import { notifyUser } from "../common/uiFeedback";
import FooterActions from "./FooterActions";
import toNumber from "./toNumber";

export default function ProductEditor({ initialProduct, targetMarginRate = 65, onSave, onCancel }) {
  
  let globalCategories = [];
  try {
    const stored = sessionStorage.getItem("productCategories") || localStorage.getItem("productCategories");
    if (stored) globalCategories = JSON.parse(stored);
  } catch (e) {
    console.error(e);
  }

  if (!globalCategories || globalCategories.length === 0) {
    globalCategories = ["커피", "디저트", "음료", "MD상품", "시즌메뉴"];
  }

  const validCategories = globalCategories.filter(cat => cat !== "전체");

  const { register, handleSubmit, watch } = useForm({
    defaultValues: {
      category: initialProduct?.category || "",
      name: initialProduct?.name || "",
      salePrice: initialProduct?.salePrice ?? "",
      costPrice: initialProduct?.costPrice ?? "",
      status: initialProduct?.status || "판매 중",
    },
  });

  const currentCategory = watch("category");

  const salePrice = toNumber(watch("salePrice"));
  const costPrice = toNumber(watch("costPrice"));
  const marginRate = salePrice > 0 ? Math.round(((salePrice - costPrice) / salePrice) * 1000) / 10 : 0;
  const recommendedPrice = targetMarginRate < 100 ? Math.ceil((costPrice / (1 - targetMarginRate / 100)) / 100) * 100 : salePrice;

  const submit = (form) => {
    if (!form.category) return notifyUser("상품 카테고리를 먼저 선택해 주세요.");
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

  // 마진율 상태에 따른 유동적인 스타일 뱃지 지정
  const isLowMargin = marginRate < targetMarginRate;

  return (
    <form className="form-card product-editor" onSubmit={handleSubmit(submit)} style={{ padding: '4px 0' }}>
      
      {/* 마진율 안내 구역을 상단 우측에 컴팩트한 경고/안내 뱃지 링크로 교체 */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fdfcfb', padding: '10px 14px', borderRadius: '6px', border: '1px solid #f0eae1', marginBottom: '14px' }}>
        <span style={{ fontSize: '12px', color: '#8c827e' }}>
          목표 {targetMarginRate}% 기준 권장 판매가: <b style={{ color: '#2b2524' }}>{recommendedPrice.toLocaleString()}원</b>
        </span>
        <span style={{ 
          fontSize: '11px', 
          fontWeight: '700', 
          padding: '3px 8px', 
          borderRadius: '4px', 
          backgroundColor: isLowMargin ? '#fff3f3' : '#e8f5e9', 
          color: isLowMargin ? '#d9534f' : '#2e7d32' 
        }}>
          마진율 {marginRate}%
        </span>
      </div>

      <div className="grid two" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
        
        {/* 순서 조정 1: 왼쪽 상품 카테고리 */}
        <label style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <span>상품 카테고리 <span style={{ color: '#d9534f' }}>*</span></span>
          <select {...register("category")}>
            <option value="">-- 선택 --</option>
            {validCategories.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </label>

        {/* 순서 조정 2: 오른쪽 상품명 (카테고리 선택 전 disabled) */}
        <label style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <span>상품명 <span style={{ color: '#d9534f' }}>*</span></span>
          <input 
            {...register("name")} 
            placeholder={currentCategory ? "예: 아메리카노" : "카테고리 선선택 필요"} 
            disabled={!currentCategory} 
            style={{ 
              backgroundColor: currentCategory ? '#ffffff' : '#f8f6f0',
              cursor: currentCategory ? 'text' : 'not-allowed'
            }} 
          />
        </label>
        
        <label style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          판매가
          <input type="number" min="0" {...register("salePrice")} />
        </label>
        
        <label style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          원가
          <input type="number" min="0" {...register("costPrice")} />
        </label>
        
        <label style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          상태
          <select {...register("status")}>
            <option>판매 중</option>
            <option>판매 중지</option>
          </select>
        </label>
      </div>
      
      {/* 하단 취소 / 저장 버튼 구역의 너비를 각각 고정 85px로 정밀 바인딩 */}
      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '24px', backgroundColor: 'transparent' }}>
        <button 
          type="button" 
          className="ghost" 
          onClick={onCancel}
          style={{ 
            width: '85px !important', 
            minWidth: '85px !important',
            maxWidth: '85px !important',
            height: '38px', 
            fontSize: '14px', 
            fontWeight: '600',
            borderRadius: '6px',
            cursor: 'pointer',
            padding: '0',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          취소
        </button>
        <button 
          type="submit" 
          className="primary"
          style={{ 
            width: '85px !important', 
            minWidth: '85px !important',
            maxWidth: '85px !important',
            height: '38px', 
            fontSize: '14px', 
            fontWeight: '600',
            borderRadius: '6px',
            cursor: 'pointer',
            padding: '0',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#8B4513',
            color: '#ffffff',
            border: 'none'
          }}
        >
          저장
        </button>
      </div>
    </form>
  );
}