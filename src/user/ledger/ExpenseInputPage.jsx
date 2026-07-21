import {  useEffect, useState } from "react";
import DateField from "../../atoms/DateField";
import { getTodayDateInput } from "../../common/dateRangeUtils.js";
import { apiClient } from "../../common/apiClient.js";

export default function ExpenseInputScreen({ ctx }) {
  const {
    Screen,
    goLedger,
    page,
    expenseCategories,
    setExpenseCategories,
    showMessage,
  } = ctx;

  // --- 상태 관리 정의 ---
  const [expenseDate, setExpenseDate] = useState(() => getTodayDateInput());
  const [selectedCategory, setSelectedCategory] = useState("");
  const [expenseType, setExpenseType] = useState("변동"); // 신규 추가: 지출 유형 (고정/변동)
  const [expenseAmount, setExpenseAmount] = useState(0);
  const [memo, setMemo] = useState("");
  const [newExpenseCategory, setNewExpenseCategory] = useState("");
  const [pendingExpenses, setPendingExpenses] = useState([]);
  
  
  const getCategoryId = (category) =>
  category && typeof category === "object"
    ? category.id || category.categoryId
    : category;

const getCategoryName = (category) =>
  category && typeof category === "object"
    ? category.categoryName || category.name
    : category;


const businessId = Number(
  ctx.businessId || ctx.selectedBusinessId || ctx.currentBusinessId,
);

// 카테고리 조회해오기
useEffect(() => {
  if (page !== "expense-input") return;
  if (!businessId) {
    showMessage("사업장을 먼저 선택해주세요.");
    return;
  }

  const fetchExpenseCategories = async () => {
    try {
      const data = await apiClient.get("item-categories", {
        searchParams: {
          businessId,
          categoryType: "EXPENSE",
        },
      });

      const list = Array.isArray(data) ? data : [];
      setExpenseCategories(list);

      if (list.length > 0) {
        const first = list[0];
        setSelectedCategory(String(getCategoryId(list[0])));
      }
    } catch (error) {
      console.error("지출 카테고리 조회 실패", error);
      showMessage("지출 카테고리를 불러오지 못했습니다.");
    }
  };

  fetchExpenseCategories();
}, [page, businessId, setExpenseCategories, showMessage]);

  // 지출 카테고리 추가 핸들러
  const addExpenseCategory = async () => {
    const value = newExpenseCategory.trim();

    if (!value) return showMessage("추가할 지출 카테고리를 입력하세요.");
    const duplicated = expenseCategories.some((category) => {
    const name = typeof category === "object"
            ? category.categoryName || category.name
            : category;

          return name === value;
        });

        if (duplicated) {
          return showMessage("이미 등록된 지출 카테고리입니다.");
        }
   
            try {
              const savedCategory = await apiClient.post("item-categories", {
                json: {
                  businessId: businessId,
                  categoryType: "EXPENSE",
                  categoryName: value,
                },
              });

              setExpenseCategories((prev) => [...prev, savedCategory]);
              setSelectedCategory(String(savedCategory.id || savedCategory.categoryId));
              setNewExpenseCategory("");

              showMessage("지출 카테고리가 추가되었습니다.");
            } catch (error) {
              console.error("지출 카테고리 추가 실패", error);
              showMessage("지출 카테고리 추가 실패했습니다.");
            }
  };


  // 지출 내역 저장 핸들러
const handleAddExpense = () => {
  if (!businessId) {
    return showMessage("사업장을 먼저 선택해주세요.");
  }
  if (!expenseAmount || expenseAmount <= 0) {
    return showMessage("올바른 지출 금액을 입력해주세요.");
  }

  const categoryId = Number(selectedCategory);

  if (!categoryId) {
  return showMessage("지출 카테고리를 선택해주세요.");
}

  const payload = {
    businessId,
    categoryId,
    type: expenseType,
    amount: Number(expenseAmount),
    memo: memo.trim(),
    expenseDate: `${expenseDate}T00:00:00Z`,
  };

  const category = expenseCategories.find(
    (item) => String(getCategoryId(item)) === String(categoryId),
  );
  setPendingExpenses((current) => {
    const existingItem = current.find(
      (item) =>
        item.payload.businessId === payload.businessId &&
        item.payload.categoryId === payload.categoryId &&
        item.payload.type === payload.type &&
        item.payload.memo === payload.memo &&
        item.payload.expenseDate === payload.expenseDate,
    );

    if (existingItem) {
      return current.map((item) =>
        item.key === existingItem.key
          ? {
              ...item,
              payload: {
                ...item.payload,
                amount: item.payload.amount + payload.amount,
              },
            }
          : item,
      );
    }

    return [
      ...current,
      {
        key: `${Date.now()}-${Math.random()}`,
        payload,
        categoryName: getCategoryName(category) || "-",
      },
    ];
  });
  setExpenseAmount(0);
  setMemo("");
  showMessage("지출 목록에 추가했습니다.");
};

const handleSaveExpenses = async () => {
  if (!pendingExpenses.length) {
    return showMessage("먼저 지출 내역을 목록에 추가해주세요.");
  }
  try {
    await apiClient.post("expense/batch", {
      json: pendingExpenses.map((item) => item.payload),
    });

    showMessage(`${pendingExpenses.length}건의 지출 내역이 저장되었습니다.`);
    goLedger("ledger-expense", "지출");
  } catch (error) {
    console.error("지출 일괄 저장 실패", error);
    showMessage("지출 목록 저장에 실패했습니다.");
  }
};

  if (page !== "expense-input") return null;

  return (
    <>
      <Screen title="지출 입력" subtitle="지출 카테고리와 금액을 입력하고 지출 내용을 장부에 반영합니다.">
        <div className="expense-style-form-container">
          
          {/* 지출 세부 항목 입력 폼 */}
          <section className="card form-block-card">
            <div className="section-heading-row simple">
              <h3>지출 세부 항목 입력</h3>
            </div>
            
            <div className="input-grid-two-column">
              <div className="form-control-group">
                <DateField
                  label="지출 일자"
                  value={expenseDate}
                  onChange={setExpenseDate}
                />
              </div>

              <div className="form-control-group">
                <label>지출 카테고리</label>
                <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
                    {expenseCategories.map((cat) => {
                      const id = typeof cat === "object" ? cat.id || cat.categoryId : cat;
                      const name = typeof cat === "object" ? cat.categoryName || cat.name : cat;

                      return (
                        <option key={id || name} value={String(id)}>
                          {name}
                        </option>
                      );
                    })}
                  </select>
              </div>
            </div>

            {/* 지출 유형 드롭다운과 지출 금액 입력란을 왼편/오른편으로 배치 */}
            <div className="input-grid-two-column">
              <div className="form-control-group">
                <label>지출 유형</label>
                <select value={expenseType} onChange={(e) => setExpenseType(e.target.value)}>
                  <option value="변동">변동 지출</option>
                  <option value="고정">고정 지출</option>
                </select>
              </div>

              <div className="form-control-group">
                <label>지출 금액 입력 (원)</label>
                <input 
                  type="number" 
                  placeholder="0"
                  min="0"
                  value={expenseAmount || ""} 
                  onChange={(e) => setExpenseAmount(Math.max(0, parseInt(e.target.value) || 0))} 
                />
              </div>
            </div>

            <div className="form-control-group" style={{ marginTop: "6px" }}>
              <label>최종 계산된 지출 합계 금액</label>
              <div className="highlight-amount-box expense-highlight">
                {(expenseAmount || 0).toLocaleString()}원
              </div>
            </div>

            <div className="form-control-group" style={{ marginTop: "12px" }}>
              <label>상세 메모 (선택사항)</label>
              <input 
                type="text" 
                placeholder="예: 매장 소모품 구입, 7월 정기 임대료 등" 
                value={memo} 
                onChange={(e) => setMemo(e.target.value)} 
              />
            </div>

            <div className="form-action-button-row">
              <button className="btn-unified btn-brown-primary" onClick={handleAddExpense}>지출 목록에 추가</button>
            </div>
          </section>

          <section className="card form-block-card pending-expense-card">
            <div className="pending-heading">
              <div><h3>저장할 지출 목록</h3><p>여러 건을 추가한 뒤 한 번에 장부에 저장할 수 있습니다.</p></div>
              <strong>{pendingExpenses.length}건</strong>
            </div>
            {pendingExpenses.length ? (
              <div className="pending-table-wrap">
                <table className="pending-table">
                  <thead><tr><th>일자</th><th>카테고리</th><th>유형</th><th>메모</th><th>금액</th><th></th></tr></thead>
                  <tbody>{pendingExpenses.map((item) => (
                    <tr key={item.key}>
                      <td>{item.payload.expenseDate.slice(0, 10)}</td><td>{item.categoryName}</td><td>{item.payload.type}</td><td>{item.payload.memo || "-"}</td><td>{item.payload.amount.toLocaleString()}원</td>
                      <td><button type="button" className="remove-expense" onClick={() => setPendingExpenses((current) => current.filter((row) => row.key !== item.key))}>삭제</button></td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            ) : <div className="empty-pending">아직 추가된 지출 내역이 없습니다.</div>}
            <div className="pending-total"><span>지출 합계</span><strong>{pendingExpenses.reduce((sum, item) => sum + item.payload.amount, 0).toLocaleString()}원</strong></div>
            <div className="form-action-button-row">
              <button className="btn-unified btn-brown-secondary" onClick={() => goLedger("ledger-expense", "지출")}>취소</button>
              <button className="btn-unified btn-brown-primary" disabled={!pendingExpenses.length} onClick={handleSaveExpenses}>{pendingExpenses.length}건 장부에 저장</button>
            </div>
          </section>

          {/* 지출 카테고리 동적 관리 매니저 카드 */}
          <section className="card management-inline-manager">
            <div className="section-heading-row">
              <div>
                <h3>지출 카테고리 관리</h3>
                <p className="muted">지출 입력 시 사용할 카테고리를 직접 추가할 수 있습니다.</p>
              </div>
            </div>
            
            <div className="chip-row">
              {expenseCategories.map((category) => {
                  const id = typeof category === "object" ? category.id || category.categoryId : category;
                  const name = typeof category === "object" ? category.categoryName || category.name : category;

                  return (
                    <span className="chip active" key={id || name}>
                      {name}
                    </span>
                  );
                })}
            </div>

            <div className="inline-form">
              <input 
                value={newExpenseCategory} 
                onChange={(event) => setNewExpenseCategory(event.target.value)} 
                placeholder="예: 소모품비" 
              />
              <button className="ghost" type="button" onClick={addExpenseCategory}>카테고리 추가</button>
            </div>
          </section>

        </div>
      </Screen>

      <style>{`
        .expense-style-form-container { display: flex; flex-direction: column; gap: 16px; margin-top: 4px; }
        .form-block-card, .management-inline-manager { padding: 24px; border-radius: 8px; background: #ffffff; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
        .input-grid-two-column { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 14px; }
        .form-control-group { display: flex; flex-direction: column; gap: 6px; }
        .form-control-group label { font-size: 13px; font-weight: 600; color: #4b5563; }
        .form-control-group input, .form-control-group select { height: 38px; padding: 0 12px; border: 1px solid #d1d5db; border-radius: 6px; font-size: 14px; background-color: #fff; outline: none; box-sizing: border-box; }
        
        .highlight-amount-box { display: flex; align-items: center; justify-content: flex-end; height: 42px; padding: 0 14px; background-color: #fdfaf7; border: 1px dashed #d9d2cc; border-radius: 6px; font-size: 16px; font-weight: 700; }
        .highlight-amount-box.expense-highlight { background-color: #f7f5f3; border-color: #d9d2cc; color: #6b5343; }
        
        .form-action-button-row { display: flex; justify-content: flex-end; gap: 10px; margin-top: 20px; padding-top: 16px; border-top: 1px solid #f3f4f6; }
        .btn-unified { display: inline-flex; align-items: center; justify-content: center; height: 40px; padding: 0 22px; font-size: 14px; font-weight: 500; border-radius: 6px; cursor: pointer; border: none; box-sizing: border-box; }
        .btn-brown-primary { background-color: #6b5343; color: #ffffff; }
        .btn-brown-primary:disabled { opacity: .45; cursor: not-allowed; }
        .btn-brown-primary:hover { background-color: #533f32; }
        .btn-brown-secondary { background-color: #f7f5f3; color: #5c4b40; border: 1px solid #d9d2cc; }
        .btn-brown-secondary:hover { background-color: #ede9e4; }
        
        .management-inline-manager .section-heading-row h3 { font-size: 16px; font-weight: 600; margin: 0 0 4px 0; color: #1f2937; }
        .management-inline-manager .muted { font-size: 13px; color: #6b7280; margin: 0; }
        .chip-row { display: flex; flex-wrap: wrap; gap: 8px; margin: 16px 0; }
        .chip { display: inline-flex; align-items: center; height: 28px; padding: 0 12px; font-size: 12px; font-weight: 500; border-radius: 9999px; background-color: #f3f4f6; color: #374151; }
        .chip.active { background-color: #f7f5f3; color: #6b5343; border: 1px solid #e1dad5; }
        .inline-form { display: flex; gap: 8px; max-width: 480px; }
        .inline-form input { flex: 1; height: 38px; padding: 0 12px; border: 1px solid #d1d5db; border-radius: 6px; font-size: 14px; outline: none; }
        .inline-form button.ghost { height: 38px; padding: 0 16px; background: none; border: 1px solid #6b5343; color: #6b5343; font-weight: 600; font-size: 13px; border-radius: 6px; cursor: pointer; transition: all 0.2s; }
        .inline-form button.ghost:hover { background-color: #f7f5f3; }
        .pending-heading { display:flex; justify-content:space-between; align-items:flex-start; }
        .pending-heading h3 { margin:0 0 4px; font-size:16px; color:#1f2937; }
        .pending-heading p { margin:0; font-size:13px; color:#6b7280; }
        .pending-heading strong { color:#6b5343; }
        .pending-table-wrap { margin-top:18px; overflow-x:auto; }
        .pending-table { width:100%; border-collapse:collapse; font-size:13px; }
        .pending-table th,.pending-table td { padding:11px 10px; border-bottom:1px solid #eee; text-align:left; white-space:nowrap; }
        .pending-table th { color:#6b7280; background:#fafafa; }
        .remove-expense { border:0; background:none; color:#dc2626; cursor:pointer; }
        .empty-pending { margin-top:18px; padding:30px; text-align:center; border:1px dashed #d1d5db; border-radius:6px; color:#9ca3af; }
        .pending-total { display:flex; justify-content:flex-end; align-items:center; gap:20px; margin-top:16px; }
        .pending-total strong { font-size:18px; color:#6b5343; }
      `}</style>
    </>
  );
}
