import { useState } from "react";
import { FooterActions } from "./uiComponents";

export function SalesInputForm({ onCancel, onNext, onSaveOnly }) {
  const [form, setForm] = useState({ date:"2025-05-11", totalSales:1850000, channel:"오프라인", payment:"카드", category:"커피", product:"아메리카노", productSales:920000, memo:"" });
  return <div className="grid two"><section className="card"><h3>일일 매출</h3><label className="label">날짜</label><input type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/><label className="label">총 매출</label><input type="number" value={form.totalSales} onChange={e=>setForm({...form,totalSales:e.target.value})}/><label className="label">판매채널</label><div className="chip-row">{["오프라인","배달앱","스마트스토어","예약 플랫폼"].map(channel=><button type="button" className={`chip ${form.channel===channel?"active":""}`} key={channel} onClick={()=>setForm({...form,channel})}>{channel}</button>)}</div><label className="label">결제수단</label><select value={form.payment} onChange={e=>setForm({...form,payment:e.target.value})}><option>카드</option><option>현금</option><option>계좌이체</option><option>플랫폼 정산</option></select><label className="label">메모</label><textarea value={form.memo} onChange={e=>setForm({...form,memo:e.target.value})}/></section><section className="card"><div className="section-heading-row"><h3>상품별 상세 매출</h3><button className="ghost" onClick={()=>window.alert("상품 입력 행을 추가합니다.")}>상품 추가</button></div><label className="label">상품 카테고리</label><select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}><option>커피</option><option>디저트</option><option>상품</option><option>직접 추가</option></select><label className="label">상품명</label><input value={form.product} onChange={e=>setForm({...form,product:e.target.value})}/><label className="label">상품 판매액</label><input type="number" value={form.productSales} onChange={e=>setForm({...form,productSales:e.target.value})}/>{Number(form.totalSales)!==Number(form.productSales)&&<div className="analysis-alert high"><b>총 매출과 상품 판매 합계가 일치하지 않습니다.</b><p>진단 결과에 반영되는 매출 기준이 달라질 수 있으니 다시 확인하세요.</p></div>}<FooterActions><button className="ghost" onClick={onCancel}>취소</button><button className="ghost" onClick={()=>{if(Number(form.totalSales)<=0)return window.alert("총 매출을 입력하세요.");onSaveOnly(form)}}>매출만 저장하고 완료</button><button className="primary" onClick={()=>{if(Number(form.totalSales)<=0)return window.alert("총 매출을 입력하세요.");onNext(form)}}>저장 후 지출 입력</button></FooterActions></section></div>;
}

export function ExpenseInputForm({ onCancel, onSave, onNoExpense, categories = ["임대료", "인건비", "재료비", "광고비", "플랫폼 수수료", "공과금"] }) {
  const [form,setForm]=useState({date:"2025-05-11",amount:620000,category:"재료비",costType:"변동비",memo:"",recurring:false,recurringName:"우유 정기 발주",frequency:2,startDate:"2025-05-11",endDate:"2025-06-30"});
  return <div className="grid two"><section className="card"><h3>지출 기본 정보</h3><label className="label">날짜</label><input type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/><label className="label">지출 금액</label><input type="number" value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})}/><label className="label">지출 카테고리</label><select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{categories.map((category)=><option key={category}>{category}</option>)}</select><label className="label">비용 유형</label><div className="chip-row">{["고정비","변동비"].map(type=><button type="button" className={`chip ${form.costType===type?"active":""}`} key={type} onClick={()=>setForm({...form,costType:type})}>{type}</button>)}</div><label className="label">메모</label><textarea value={form.memo} onChange={e=>setForm({...form,memo:e.target.value})}/></section><section className="card"><label className="check-row"><input type="checkbox" checked={form.recurring} onChange={e=>setForm({...form,recurring:e.target.checked})}/>반복 지출로 등록</label>{form.recurring&&<div className="recurring-box"><label className="label">추가 지출명</label><input value={form.recurringName} onChange={e=>setForm({...form,recurringName:e.target.value})}/><label className="label">일주일 반복 횟수</label><input type="number" value={form.frequency} onChange={e=>setForm({...form,frequency:e.target.value})}/><div className="form-grid"><label>시작일<input type="date" value={form.startDate} onChange={e=>setForm({...form,startDate:e.target.value})}/></label><label>종료일<input type="date" value={form.endDate} onChange={e=>setForm({...form,endDate:e.target.value})}/></label></div></div>}<FooterActions><button className="ghost" onClick={onCancel}>취소</button><button className="ghost" onClick={onNoExpense}>오늘 지출 없음</button><button className="primary" onClick={()=>{if(Number(form.amount)<=0)return window.alert("지출 금액을 입력하세요.");onSave(form)}}>지출 저장</button></FooterActions></section></div>;
}

export function LedgerPreviewColumn({ title, rows, emptyText, onClick }) {
  return (
    <article className="ledger-preview-column">
      <div className="ledger-preview-head">
        <b>{title}</b>
        <button className="ghost small" onClick={onClick}>전체 보기</button>
      </div>
      <div className="ledger-preview-list">
        {rows.length === 0 ? <p className="muted">{emptyText}</p> : rows.map((row) => (
          <div key={row.id}>
            <span>{row.date}</span>
            <b className={row.type === "매출" ? "positive-text" : "negative-text"}>{row.type === "매출" ? "+" : "-"}{row.amount.toLocaleString()}원</b>
            <small>{row.memo}</small>
          </div>
        ))}
      </div>
    </article>
  );
}

export function LedgerActionTable({ rows, onEdit }) {
  return (
    <div className="ledger-action-table">
      {rows.map((row, index) => (
        <div className="ledger-action-row" key={`${row.join("-")}-${index}`}>
          <div className="ledger-action-values">{row.map((cell, i) => <span key={i}>{cell}</span>)}</div>
          <div className="ledger-row-actions">
            <button onClick={() => window.alert("상세 내역을 확인합니다.")}>상세</button>
            <button onClick={onEdit}>수정</button>
            <button className="danger" onClick={() => { if (window.confirm("삭제하면 AI 진단 데이터에 영향을 줄 수 있습니다. 삭제하시겠습니까?")) window.alert("선택 항목이 삭제되었습니다."); }}>삭제</button>
          </div>
        </div>
      ))}
    </div>
  );
}
