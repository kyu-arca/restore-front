import { useState } from "react";
import { notifyUser } from "../common/uiFeedback";
import FooterActions from "./FooterActions";

export default function ReasonManager({ reasons = [], wasteHistory = [], onChange, onClose }) {
  const [newReason, setNewReason] = useState("");
  const addReason = () => {
    const value = newReason.trim();
    if (!value) return notifyUser("추가할 손실 사유를 입력하세요.");
    if (reasons.includes(value)) return notifyUser("이미 등록된 손실 사유입니다.");
    onChange?.([...reasons, value]);
    setNewReason("");
  };
  const removeReason = (reason) => {
    const used = wasteHistory.some((item) => item.reason === reason);
    if (used) return notifyUser("사용 중인 손실 사유는 삭제할 수 없습니다.");
    onChange?.(reasons.filter((item) => item !== reason));
  };

  return (
    <section className="crud-modal reason-manager" onMouseDown={(event) => event.stopPropagation()}>
      <div className="crud-modal-header"><div><small>장부 손실</small><h2>손실 사유 관리</h2></div><button type="button" onClick={onClose}>×</button></div>
      <div className="crud-modal-body">
        <div className="chip-row">{reasons.map((reason) => <span className="chip active" key={reason}>{reason}<button type="button" onClick={() => removeReason(reason)}>×</button></span>)}</div>
        <div className="inline-form"><input value={newReason} onChange={(event) => setNewReason(event.target.value)} placeholder="예: 보관 오류" /><button type="button" className="ghost" onClick={addReason}>추가</button></div>
      </div>
      <FooterActions><button type="button" className="primary" onClick={onClose}>닫기</button></FooterActions>
    </section>
  );
}
