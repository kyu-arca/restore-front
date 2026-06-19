import { useState } from "react";
import { FooterActions } from "./uiComponents";

export function ReasonManager({ reasons, wasteHistory, onChange, onClose }) {
  const [newReason, setNewReason] = useState("");
  return (
    <section className="crud-modal compact-modal" onMouseDown={(e) => e.stopPropagation()}>
      <div className="crud-modal-header"><div><small>장부 손실</small><h2>손실 사유 관리</h2></div><button onClick={onClose}>×</button></div>
      <div className="crud-modal-body">
        <div className="inline-create-row"><input value={newReason} onChange={(e) => setNewReason(e.target.value)} placeholder="새 손실 사유"/><button className="primary" onClick={() => { const value = newReason.trim(); if (!value) return alert("손실 사유를 입력하세요."); if (reasons.includes(value)) return alert("이미 존재하는 손실 사유입니다."); onChange([...reasons, value]); setNewReason(""); }}>추가</button></div>
        <div className="modal-list">{reasons.map((reason) => { const count = wasteHistory.filter((waste) => waste.reason === reason).length; return <div className="modal-list-row" key={reason}><div><b>{reason}</b><small>사용 중인 내역 {count}건</small></div><button className="danger-text-button" onClick={() => count ? alert("사용 중인 손실 사유는 삭제할 수 없습니다.") : onChange(reasons.filter((item) => item !== reason))}>삭제</button></div>; })}</div>
      </div>
    </section>
  );
}

export function WasteEditor({ initialWaste, reasons = ["유통기한 만료", "파손", "품질 저하", "판매 부진"], onCancel, onSave }) {
  const [form,setForm]=useState({
    date: initialWaste?.date || "2025-05-10",
    item: initialWaste?.item || "우유",
    quantity: initialWaste?.quantity || 2,
    unit: initialWaste?.unit || "L",
    unitCost: initialWaste ? Math.round(initialWaste.cost / Math.max(1, initialWaste.quantity)) : 2900,
    reason: initialWaste?.reason || reasons[0],
    status: initialWaste?.status || "수정 가능"
  });
  const cost=(Number(form.quantity)||0)*(Number(form.unitCost)||0);
  return <div className="grid two"><section className="card"><label className="label">손실일</label><input type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/><label className="label">품목</label><input value={form.item} onChange={e=>setForm({...form,item:e.target.value})}/><div className="form-grid"><label>수량<input type="number" value={form.quantity} onChange={e=>setForm({...form,quantity:e.target.value})}/></label><label>단위<select value={form.unit} onChange={e=>setForm({...form,unit:e.target.value})}><option>L</option><option>개</option><option>팩</option><option>병</option></select></label></div><label className="label">단위 원가</label><input type="number" value={form.unitCost} onChange={e=>setForm({...form,unitCost:e.target.value})}/><label className="label">사유</label><select value={form.reason} onChange={e=>setForm({...form,reason:e.target.value})}>{reasons.map((reason) => <option key={reason}>{reason}</option>)}</select></section><section className="card"><h3>손실 금액</h3><div className="waste-cost-result"><small>{form.quantity}{form.unit} × {Number(form.unitCost).toLocaleString()}원</small><strong>{cost.toLocaleString()}원</strong></div><FooterActions><button className="ghost" onClick={onCancel}>취소</button><button className="primary" onClick={()=>onSave({...form,quantity:Number(form.quantity),cost})}>등록</button></FooterActions></section></div>;
}
