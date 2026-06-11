import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./POSPage.css";

const productsSeed = [
  { id: "P-001", name: "아메리카노", category: "커피", price: 4500, stock: 42 },
  { id: "P-002", name: "카페라떼", category: "커피", price: 5200, stock: 28 },
  { id: "P-003", name: "바닐라 라떼", category: "커피", price: 5800, stock: 18 },
  { id: "P-004", name: "딸기 라떼", category: "논커피", price: 6200, stock: 16 },
  { id: "P-005", name: "레몬 에이드", category: "논커피", price: 5900, stock: 21 },
  { id: "P-006", name: "말차 라떼", category: "논커피", price: 6100, stock: 13 },
  { id: "P-007", name: "크루아상", category: "디저트", price: 4200, stock: 9 },
  { id: "P-008", name: "딸기 케이크", category: "디저트", price: 7800, stock: 5 },
  { id: "P-009", name: "치즈 케이크", category: "디저트", price: 7200, stock: 7 },
  { id: "P-010", name: "모닝 세트", category: "세트", price: 8500, stock: 12 },
  { id: "P-011", name: "디저트 세트", category: "세트", price: 11800, stock: 8 },
];

const transactionsSeed = [
  { id: "T-1003", time: "15:02", items: "딸기 케이크 외 1", amount: 14600, method: "카드", status: "결제 완료" },
  { id: "T-1002", time: "14:41", items: "카페라떼", amount: 4700, method: "카드", status: "결제 완료" },
  { id: "T-1001", time: "14:32", items: "아메리카노 2", amount: 9000, method: "현금", status: "결제 완료" },
];

const categories = ["전체", "커피", "논커피", "디저트", "세트"];

export default function POSPage() {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState("전체");
  const [keyword, setKeyword] = useState("");
  const [cart, setCart] = useState([]);
  const [discount, setDiscount] = useState(0);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("카드");
  const [receipt, setReceipt] = useState(null);
  const [transactions, setTransactions] = useState(transactionsSeed);
  const [view, setView] = useState("sale");
  const [heldOrders, setHeldOrders] = useState([]);

  const filteredProducts = useMemo(() => {
    return productsSeed.filter((product) => {
      const categoryMatch = activeCategory === "전체" || product.category === activeCategory;
      const keywordMatch = !keyword || product.name.includes(keyword.trim());
      return categoryMatch && keywordMatch;
    });
  }, [activeCategory, keyword]);

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discountAmount = Math.min(Math.max(Number(discount) || 0, 0), subtotal);
  const total = subtotal - discountAmount;
  const vat = Math.round(total / 11);

  const addProduct = (product) => {
    if (product.stock <= 0) return alert("재고가 없는 상품입니다.");
    setCart((prev) => {
      const found = prev.find((item) => item.id === product.id);
      if (found) {
        if (found.quantity >= product.stock) {
          alert("현재 재고 수량을 초과할 수 없습니다.");
          return prev;
        }
        return prev.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const changeQuantity = (id, delta) => {
    setCart((prev) => prev
      .map((item) => item.id === id ? { ...item, quantity: item.quantity + delta } : item)
      .filter((item) => item.quantity > 0));
  };

  const holdOrder = () => {
    if (cart.length === 0) return alert("보류할 주문이 없습니다.");
    setHeldOrders((prev) => [...prev, { id: `HOLD-${Date.now()}`, cart, discount: discountAmount }]);
    setCart([]);
    setDiscount(0);
    alert("주문을 보류했습니다.");
  };

  const completePayment = () => {
    if (cart.length === 0) return;
    const transaction = {
      id: `T-${1000 + transactions.length + 1}`,
      time: new Date().toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit", hour12: false }),
      items: cart.length === 1 ? `${cart[0].name}${cart[0].quantity > 1 ? ` ${cart[0].quantity}` : ""}` : `${cart[0].name} 외 ${cart.length - 1}`,
      amount: total,
      method: paymentMethod,
      status: "결제 완료",
    };
    setTransactions((prev) => [transaction, ...prev]);
    setReceipt({ ...transaction, cart, subtotal, discount: discountAmount, vat });
    setPaymentOpen(false);
    setCart([]);
    setDiscount(0);
  };

  const refundTransaction = (id) => {
    setTransactions((prev) => prev.map((item) => item.id === id ? { ...item, status: "환불 완료" } : item));
  };

  return (
    <div className="pos-page">
      <header className="pos-header">
        <div className="pos-brand">
          <strong>re:POS</strong>
          <span>리본카페 성수점 · POS 1번</span>
        </div>
        <div className="pos-status">
          <span className="online-dot" /> 장부 연동 정상
        </div>
        <nav className="pos-header-nav">
          <button className={view === "sale" ? "active" : ""} onClick={() => setView("sale")}>판매</button>
          <button className={view === "history" ? "active" : ""} onClick={() => setView("history")}>거래 내역</button>
          <button className={view === "stock" ? "active" : ""} onClick={() => setView("stock")}>재고</button>
        </nav>
        <button className="pos-exit" onClick={() => navigate("/app")}>관리 화면으로</button>
      </header>

      {view === "sale" && (
        <main className="pos-sale-layout">
          <section className="pos-catalog">
            <div className="pos-catalog-toolbar">
              <div className="pos-category-tabs">
                {categories.map((category) => (
                  <button key={category} className={activeCategory === category ? "active" : ""} onClick={() => setActiveCategory(category)}>{category}</button>
                ))}
              </div>
              <input value={keyword} onChange={(event) => setKeyword(event.target.value)} placeholder="상품 검색" />
            </div>

            <div className="pos-product-grid">
              {filteredProducts.map((product) => (
                <button className="pos-product-card" key={product.id} onClick={() => addProduct(product)}>
                  <span className="product-category">{product.category}</span>
                  <strong>{product.name}</strong>
                  <b>{product.price.toLocaleString()}원</b>
                  <small className={product.stock <= 5 ? "low" : ""}>재고 {product.stock}</small>
                </button>
              ))}
            </div>
          </section>

          <aside className="pos-cart-panel">
            <div className="pos-cart-title">
              <div><small>현재 주문</small><h2>주문 #{transactions.length + 1004}</h2></div>
              <button onClick={() => { setCart([]); setDiscount(0); }}>전체 취소</button>
            </div>

            <div className="pos-cart-list">
              {cart.length === 0 ? (
                <div className="pos-empty-cart"><b>상품을 선택하세요.</b><p>왼쪽 상품을 누르면 주문에 추가됩니다.</p></div>
              ) : cart.map((item) => (
                <article className="pos-cart-item" key={item.id}>
                  <div><strong>{item.name}</strong><small>{item.price.toLocaleString()}원</small></div>
                  <div className="quantity-control"><button onClick={() => changeQuantity(item.id, -1)}>−</button><span>{item.quantity}</span><button onClick={() => changeQuantity(item.id, 1)}>＋</button></div>
                  <b>{(item.price * item.quantity).toLocaleString()}원</b>
                </article>
              ))}
            </div>

            <div className="pos-discount-row">
              <label>할인 금액</label>
              <div><input type="number" min="0" value={discount} onChange={(event) => setDiscount(event.target.value)} /><span>원</span></div>
            </div>

            <div className="pos-total-box">
              <div><span>상품 합계</span><b>{subtotal.toLocaleString()}원</b></div>
              <div><span>할인</span><b>-{discountAmount.toLocaleString()}원</b></div>
              <div><span>부가세 포함</span><b>{vat.toLocaleString()}원</b></div>
              <div className="grand-total"><span>결제 금액</span><strong>{total.toLocaleString()}원</strong></div>
            </div>

            <div className="pos-cart-actions">
              <button className="hold" onClick={holdOrder}>주문 보류 {heldOrders.length > 0 && `(${heldOrders.length})`}</button>
              <button className="pay" disabled={cart.length === 0} onClick={() => setPaymentOpen(true)}>결제하기</button>
            </div>
          </aside>
        </main>
      )}

      {view === "history" && (
        <main className="pos-content-page">
          <div className="pos-page-heading"><div><small>오늘 거래</small><h1>거래 내역</h1></div><div className="today-total">오늘 매출 <b>{transactions.filter((item) => item.status === "결제 완료").reduce((sum, item) => sum + item.amount, 0).toLocaleString()}원</b></div></div>
          <section className="pos-table-card">
            <div className="pos-table-row head"><span>거래번호</span><span>시간</span><span>주문 내용</span><span>결제수단</span><span>금액</span><span>상태</span><span></span></div>
            {transactions.map((transaction) => (
              <div className="pos-table-row" key={transaction.id}><span>{transaction.id}</span><span>{transaction.time}</span><span>{transaction.items}</span><span>{transaction.method}</span><span>{transaction.amount.toLocaleString()}원</span><span className={transaction.status === "환불 완료" ? "refunded" : "completed"}>{transaction.status}</span><button disabled={transaction.status === "환불 완료"} onClick={() => refundTransaction(transaction.id)}>환불</button></div>
            ))}
          </section>
        </main>
      )}

      {view === "stock" && (
        <main className="pos-content-page">
          <div className="pos-page-heading"><div><small>실시간 재고</small><h1>재고 현황</h1></div><button className="stock-sync" onClick={() => alert("재고 데이터가 관리 시스템에 동기화되었습니다.")}>재고 동기화</button></div>
          <section className="pos-stock-grid">
            {productsSeed.map((product) => (
              <article key={product.id} className={product.stock <= 5 ? "warning" : ""}><span>{product.category}</span><h3>{product.name}</h3><strong>{product.stock}개</strong><small>{product.stock <= 5 ? "안전재고 이하" : "재고 정상"}</small></article>
            ))}
          </section>
        </main>
      )}

      {paymentOpen && (
        <div className="pos-modal-backdrop" onMouseDown={() => setPaymentOpen(false)}>
          <section className="pos-payment-modal" onMouseDown={(event) => event.stopPropagation()}>
            <div className="payment-modal-header"><div><small>결제 진행</small><h2>{total.toLocaleString()}원</h2></div><button onClick={() => setPaymentOpen(false)}>×</button></div>
            <div className="payment-methods">
              {["카드", "현금", "계좌이체", "플랫폼 정산"].map((method) => <button key={method} className={paymentMethod === method ? "active" : ""} onClick={() => setPaymentMethod(method)}><span>{method === "카드" ? "▣" : method === "현금" ? "₩" : method === "계좌이체" ? "↔" : "P"}</span>{method}</button>)}
            </div>
            {paymentMethod === "현금" && <div className="cash-input"><label>받은 금액</label><input defaultValue={total} type="number" /><small>거스름돈은 결제 후 자동 계산됩니다.</small></div>}
            <button className="payment-confirm" onClick={completePayment}>{paymentMethod} 결제 완료</button>
          </section>
        </div>
      )}

      {receipt && (
        <div className="pos-modal-backdrop" onMouseDown={() => setReceipt(null)}>
          <section className="pos-receipt" onMouseDown={(event) => event.stopPropagation()}>
            <div className="receipt-check">✓</div><h2>결제가 완료되었습니다.</h2><p>{receipt.id} · {receipt.method}</p>
            <div className="receipt-items">{receipt.cart.map((item) => <div key={item.id}><span>{item.name} × {item.quantity}</span><b>{(item.price * item.quantity).toLocaleString()}원</b></div>)}</div>
            <div className="receipt-total"><span>최종 결제 금액</span><strong>{receipt.amount.toLocaleString()}원</strong></div>
            <div className="receipt-actions"><button onClick={() => alert("영수증을 출력했습니다.")}>영수증 출력</button><button className="primary" onClick={() => setReceipt(null)}>새 주문</button></div>
          </section>
        </div>
      )}
    </div>
  );
}
