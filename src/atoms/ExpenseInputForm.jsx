import { Controller, useForm } from "react-hook-form";
import { notifyUser } from "../common/uiFeedback";
import DateField from "./DateField";
import FooterActions from "./FooterActions";
import todayInputValue from "./todayInputValue";
import toNumber from "./toNumber";

export default function ExpenseInputForm({ categories = [], onCancel, onNoExpense, onSave }) {
  const { control, register, handleSubmit } = useForm({
    defaultValues: { date: todayInputValue(), category: categories[0] || "재료비", type: "변동비", amount: "", memo: "" },
  });
  const submit = (form) => {
    if (toNumber(form.amount) <= 0) return notifyUser("지출 금액을 입력하세요.");
    onSave?.({ ...form, amount: toNumber(form.amount) });
  };

  return (
    <form className="form-card expense-input-form" onSubmit={handleSubmit(submit)}>
      <div className="grid two">
        <Controller name="date" control={control} render={({ field }) => <DateField label="날짜" value={field.value} onChange={field.onChange} />} />
        <label>카테고리<select {...register("category")}>{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
        <label>유형<select {...register("type")}><option>고정비</option><option>변동비</option></select></label>
        <label>금액<input type="number" min="0" {...register("amount")} /></label>
      </div>
      <label>메모<textarea {...register("memo")} placeholder="지출 메모를 입력하세요." /></label>
      <FooterActions><button type="button" className="ghost" onClick={onCancel}>취소</button><button type="button" className="ghost" onClick={onNoExpense}>지출 없음</button><button type="submit" className="primary">저장</button></FooterActions>
    </form>
  );
}
