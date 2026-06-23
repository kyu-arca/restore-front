import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { notifyUser } from "../common/uiFeedback";
import DateField from "./DateField";
import FooterActions from "./FooterActions";
import todayInputValue from "./todayInputValue";
import toNumber from "./toNumber";

export default function WasteEditor({ initialWaste, reasons = [], onAddReason, onCancel, onSave }) {
  const [newReason, setNewReason] = useState("");
  const { control, register, handleSubmit } = useForm({
    defaultValues: {
      date: initialWaste?.date || todayInputValue(),
      item: initialWaste?.item || "",
      quantity: initialWaste?.quantity ?? "",
      unit: initialWaste?.unit || "개",
      cost: initialWaste?.cost ?? "",
      reason: initialWaste?.reason || reasons[0] || "판매 부진",
      status: initialWaste?.status || "수정 가능",
    },
  });
  const submit = (form) => {
    if (!form.item.trim()) return notifyUser("손실 품목을 입력하세요.");
    onSave?.({ ...initialWaste, ...form, item: form.item.trim(), quantity: toNumber(form.quantity), cost: toNumber(form.cost) });
  };
  const addReason = () => {
    const value = newReason.trim();
    if (!value) return notifyUser("추가할 손실 사유를 입력하세요.");
    onAddReason?.(value);
    setNewReason("");
  };

  return (
    <form className="form-card waste-editor" onSubmit={handleSubmit(submit)}>
      <div className="grid two">
        <Controller name="date" control={control} render={({ field }) => <DateField label="날짜" value={field.value} onChange={field.onChange} />} />
        <label>품목<input {...register("item")} placeholder="예: 우유" /></label>
        <label>수량<input type="number" min="0" {...register("quantity")} /></label>
        <label>단위<input {...register("unit")} /></label>
        <label>손실 금액<input type="number" min="0" {...register("cost")} /></label>
        <label>손실 사유<select {...register("reason")}>{reasons.map((reason) => <option key={reason}>{reason}</option>)}</select></label>
      </div>
      <section className="loss-reason-inline-manager">
        <div className="section-heading-row simple">
          <div><h3>손실 사유 관리</h3><p className="muted">손실 입력 중 바로 사유를 추가할 수 있습니다.</p></div>
        </div>
        <div className="chip-row">{reasons.map((reason) => <span className="chip active" key={reason}>{reason}</span>)}</div>
        <div className="inline-form">
          <input value={newReason} onChange={(event) => setNewReason(event.target.value)} placeholder="예: 판매 부진" />
          <button className="ghost" type="button" onClick={addReason}>사유 추가</button>
        </div>
      </section>
      <FooterActions><button type="button" className="ghost" onClick={onCancel}>취소</button><button type="submit" className="primary">저장</button></FooterActions>
    </form>
  );
}
