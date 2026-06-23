import { Controller, useForm } from "react-hook-form";
import { notifyUser } from "../common/uiFeedback";
import DateField from "./DateField";
import FooterActions from "./FooterActions";
import todayInputValue from "./todayInputValue";
import toNumber from "./toNumber";

export default function SalesInputForm({ onCancel, onNext, onSaveOnly }) {
  const { control, register, handleSubmit, getValues } = useForm({
    defaultValues: { date: todayInputValue(), channel: "오프라인", payment: "카드", totalSales: "", memo: "" },
  });

  const validatePayload = () => {
    const form = getValues();
    if (!form.date) return { error: "매출 날짜를 입력하세요." };
    if (toNumber(form.totalSales) <= 0) return { error: "매출 금액을 입력하세요." };
    return { payload: { ...form, totalSales: toNumber(form.totalSales) } };
  };
  const run = (callback) => {
    const { error, payload } = validatePayload();
    if (error) return notifyUser(error);
    callback?.(payload);
  };

  return (
    <form className="form-card sales-input-form" onSubmit={handleSubmit(() => run(onSaveOnly))}>
      <div className="grid two">
        <Controller name="date" control={control} render={({ field }) => <DateField label="날짜" value={field.value} onChange={field.onChange} />} />
        <label>판매 채널<select {...register("channel")}><option>오프라인</option><option>배달앱</option><option>스마트스토어</option><option>기타</option></select></label>
        <label>결제 수단<select {...register("payment")}><option>카드</option><option>현금</option><option>플랫폼 정산</option><option>계좌이체</option></select></label>
        <label>총 매출<input type="number" min="0" {...register("totalSales")} /></label>
      </div>
      <label>메모<textarea {...register("memo")} placeholder="매출 메모를 입력하세요." /></label>
      <FooterActions><button type="button" className="ghost" onClick={onCancel}>취소</button><button type="button" className="ghost" onClick={() => run(onNext)}>지출 입력 계속</button><button type="submit" className="primary">매출만 저장</button></FooterActions>
    </form>
  );
}
