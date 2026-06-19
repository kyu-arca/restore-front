import { useState } from "react";
import { FooterActions } from "./uiComponents";

export function CategoryManager({ categories, products, onChange, onClose }) {
  const [newCategory, setNewCategory] = useState("");
  return (
    <section className="crud-modal compact-modal" onMouseDown={(e) => e.stopPropagation()}>
      <div className="crud-modal-header"><div><small>상품 관리</small><h2>카테고리 관리</h2></div><button onClick={onClose}>×</button></div>
      <div className="crud-modal-body">
        <div className="inline-create-row"><input value={newCategory} onChange={(e) => setNewCategory(e.target.value)} placeholder="새 카테고리명"/><button className="primary" onClick={() => { const value = newCategory.trim(); if (!value) return alert("카테고리명을 입력하세요."); if (categories.includes(value)) return alert("이미 존재하는 카테고리입니다."); onChange([...categories, value]); setNewCategory(""); }}>추가</button></div>
        <div className="modal-list">{categories.map((category) => { const count = products.filter((product) => product.category === category).length; return <div className="modal-list-row" key={category}><div><b>{category}</b><small>사용 중인 상품 {count}개</small></div><button className="danger-text-button" onClick={() => count ? alert("사용 중인 카테고리는 삭제할 수 없습니다.") : onChange(categories.filter((item) => item !== category))}>삭제</button></div>; })}</div>
      </div>
    </section>
  );
}

export function ProductEditor({ initialProduct, targetMarginRate, onCancel, onSave }) {
  const [form, setForm] = useState({
    name: initialProduct?.name || "",
    category: initialProduct?.category || "커피",
    salePrice: initialProduct?.salePrice || 4500,
    costPrice: initialProduct?.costPrice || 1500,
    status: initialProduct?.status || "판매 중",
  });
  const sale = Number(form.salePrice) || 0;
  const cost = Number(form.costPrice) || 0;
  const marginAmount = sale - cost;
  const marginRate = sale > 0 ? (marginAmount / sale) * 100 : 0;
  const recommended = cost > 0 && targetMarginRate < 100
    ? Math.ceil(cost / (1 - targetMarginRate / 100) / 100) * 100
    : 0;

  return (
    <div className="grid product-form-grid">
      <section className="card">
        <h3>기본 정보</h3>
        <label className="label">상품명</label>
        <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <label className="label">카테고리</label>
        <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
          <option>커피</option><option>논커피</option><option>디저트</option><option>시즌 메뉴</option>
        </select>
        <div className="form-grid">
          <label>판매가<input type="number" value={form.salePrice} onChange={(e) => setForm({ ...form, salePrice: e.target.value })} /></label>
          <label>원가<input type="number" value={form.costPrice} onChange={(e) => setForm({ ...form, costPrice: e.target.value })} /></label>
        </div>
        <label className="label">판매 상태</label>
        <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
          <option>판매 중</option><option>판매 중지</option>
        </select>
      </section>
      <section className="card">
        <h3>마진 자동 계산</h3>
        <div className="margin-cards">
          <div><small>마진액</small><strong>{marginAmount.toLocaleString()}원</strong></div>
          <div><small>마진율</small><strong>{marginRate.toFixed(1)}%</strong></div>
          <div><small>목표 마진</small><strong>{targetMarginRate}%</strong></div>
          <div><small>권장 판매가</small><strong>{recommended.toLocaleString()}원</strong></div>
        </div>
        {cost > sale && <div className="analysis-alert high"><b>원가가 판매가보다 높습니다.</b></div>}
      </section>
      <FooterActions>
        <button className="ghost" onClick={onCancel}>취소</button>
        <button className="primary" onClick={() => {
          if (!form.name.trim()) return alert("상품명을 입력하세요.");
          if (sale <= 0 || cost <= 0) return alert("판매가와 원가는 0보다 커야 합니다.");
          onSave({ ...form, salePrice: sale, costPrice: cost, marginRate: Number(marginRate.toFixed(1)) });
        }}>저장</button>
      </FooterActions>
    </div>
  );
}
