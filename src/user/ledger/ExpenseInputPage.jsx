import { useState } from "react";
export default function ExpenseInputScreen({ ctx }) {
  const {
    ExpenseInputForm,
    Screen,
    goLedger,
    page,
    expenseCategories,
    setExpenseCategories,
    selectedLedgerId,
    setLedgerEntries,
    showMessage,
  } = ctx;

  const [newExpenseCategory, setNewExpenseCategory] = useState("");
  const addExpenseCategory = () => {
    const value = newExpenseCategory.trim();
    if (!value) return showMessage("추가할 지출 카테고리를 입력하세요.");
    if (expenseCategories.includes(value)) return showMessage("이미 등록된 지출 카테고리입니다.");
    setExpenseCategories((prev) => [...prev, value]);
    setNewExpenseCategory("");
    showMessage("지출 카테고리가 추가되었습니다.");
  };

  return (
    <>
        {page === "expense-input" && (
          <Screen title="지출 입력" subtitle="지출 카테고리와 고정·변동 유형을 선택하고 반복 지출을 설정합니다.">
            <ExpenseInputForm
              categories={expenseCategories}
              onCancel={() => goLedger("ledger-expense", "지출")}
              onNoExpense={() => goLedger("ledger-expense", "지출")}
              onSave={(data)=>{
                setLedgerEntries((prev)=>prev.map((item)=>item.id===selectedLedgerId?{...item,expense:Number(data.amount)}:item));
                goLedger("ledger-expense", "지출");
              }}
            />
            <section className="card management-inline-manager">
              <div className="section-heading-row">
                <div><h3>지출 카테고리 관리</h3><p className="muted">지출 입력 시 사용할 카테고리를 직접 추가할 수 있습니다.</p></div>
              </div>
              <div className="chip-row">{expenseCategories.map((category) => <span className="chip active" key={category}>{category}</span>)}</div>
              <div className="inline-form">
                <input value={newExpenseCategory} onChange={(event) => setNewExpenseCategory(event.target.value)} placeholder="예: 소모품비" />
                <button className="ghost" type="button" onClick={addExpenseCategory}>카테고리 추가</button>
              </div>
            </section>
          </Screen>
        )}

    </>
  );
}
