import { useMemo, useState, useRef } from "react";

import DateField from "../../atoms/DateField";
import { pointHistoryRows, paymentHistoryRows, diagnosisPointUses } from "./pointMockData";

function parseRowDate(at) {
  const datePart = String(at || "").split(" ")[0];
  const [year, month, day] = datePart.split(".");
  if (!year || !month || !day) return "";
  return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
}

export default function PointManagementScreen({ ctx }) {
  const {
    page,
    Screen,
    FooterActions,
    showMessage,
    diagnosisHistory = [],
    setSelectedHistoryDiagnosis,
    go,
  } = ctx;
  const [mainTab, setMainTab] = useState("point");
  const [selectedAmount, setSelectedAmount] = useState("30000");
  const [customAmount, setCustomAmount] = useState("");
  const [historyTab, setHistoryTab] = useState("all");
  const [pointQuery, setPointQuery] = useState(""); // ★ 추가된 포인트 내역 검색어 상태
  const [paymentQuery, setPaymentQuery] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("all"); // ★ 결제수단에서 상태 필터로 변경
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(null);
  const [diagnosisDetailOpen, setDiagnosisDetailOpen] = useState(false);
  const [period, setPeriod] = useState({ start: "2026-05-01", end: "2026-06-30" });
  const chargeAmount = selectedAmount === "custom" ? Number(customAmount || 0) : Number(selectedAmount);
  const customTooSmall = selectedAmount === "custom" && chargeAmount > 0 && chargeAmount < 10000;
  const diagnosisSectionRef = useRef(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [paymentPage, setPaymentPage] = useState(1);
  const itemsPerPage = 5;

  const scrollToDiagnosis = () => {
    if (diagnosisSectionRef.current) {
      diagnosisSectionRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  /* ★ 수정됨: 포인트 내역 필터에 검색어(pointQuery) 조건 추가 ★ */
  const rowsByTab = useMemo(() => {
    return pointHistoryRows.filter((row) => {
      // 1. 탭(구분) 필터
      const matchesTab = historyTab === "all"
        || (historyTab === "usage" && row.type === "사용")
        || (historyTab === "charge" && row.type === "충전");

      // 2. 달력 기간 필터
      const rowDate = parseRowDate(row.at);
      const matchesPeriod = (!period.start || !rowDate || rowDate >= period.start)
        && (!period.end || !rowDate || rowDate <= period.end);

      // 3. 검색어 필터 (대상, 사용 기능, AI 사용내역)
      const targetText = `${row.user || ""} ${row.feature || ""} ${row.reason || ""}`;
      const matchesQuery = !pointQuery.trim() || targetText.includes(pointQuery.trim());

      return matchesTab && matchesPeriod && matchesQuery;
    });
  }, [historyTab, period.start, period.end, pointQuery]);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentHistoryRows = rowsByTab.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(rowsByTab.length / itemsPerPage);

  const openDiagnosis = (purpose) => {
    const match = diagnosisHistory.find((item) => String(item.purpose).includes(purpose.split(" ")[0])) || diagnosisHistory[0];
    if (match) setSelectedHistoryDiagnosis(match);
    go("diagnosis-result");
  };

  const detailRows = detailOpen === "usage" ? pointHistoryRows.filter((row) => row.type === "사용") : detailOpen === "charge" ? pointHistoryRows.filter((row) => row.type === "충전") : pointHistoryRows;
  const detailTitle = detailOpen === "usage" ? "포인트 사용 내역 전체" : detailOpen === "charge" ? "충전 내역 전체" : "포인트 전체 내역";
  const fixedHistoryRows = Array.from({ length: 5 }, (_, index) => rowsByTab[index] || null);

  /* ★ 수정됨: 결제 내역 필터를 paymentMethod에서 paymentStatus(상태) 기준으로 변경 ★ */
  const filteredPaymentRows = useMemo(() => paymentHistoryRows.filter((item) => {
    const rowDate = parseRowDate(item.at);
    const matchesPeriod = (!period.start || !rowDate || rowDate >= period.start)
      && (!period.end || !rowDate || rowDate <= period.end);
    
    // 결제 상태 필터링 (데이터 내부 공백 무관하게 매칭되도록 수정)
    const matchesStatus = paymentStatus === "all" || (item.status && item.status.replace(/\s+/g, "").includes(paymentStatus.replace(/\s+/g, "")));
    
    const text = `${item.method} ${item.amount} ${item.points} ${item.status} ${item.orderId}`;
    const matchesQuery = !paymentQuery.trim() || text.includes(paymentQuery.trim());
    return matchesPeriod && matchesStatus && matchesQuery;
  }), [paymentStatus, paymentQuery, period.end, period.start]);

  const paymentTotalPages = Math.max(1, Math.ceil(filteredPaymentRows.length / itemsPerPage));
  const safePaymentPage = Math.min(paymentPage, paymentTotalPages);
  const paymentIndexOfLastItem = safePaymentPage * itemsPerPage;
  const paymentIndexOfFirstItem = paymentIndexOfLastItem - itemsPerPage;
  const currentPaymentRows = filteredPaymentRows.slice(paymentIndexOfFirstItem, paymentIndexOfLastItem);

  if (page !== "points") return null;

  if (diagnosisDetailOpen) {
    return (
      <Screen title="AI 진단 사용 내역 전체" subtitle="포인트가 차감된 AI 진단 사용 기록을 전체 기준으로 확인합니다." className="point-detail-page-screen">
        <section className="card point-detail-page-card">
          <div className="section-heading-row">
            <div>
              <h3>AI 진단 사용 내역 전체</h3>
              <p className="muted">진단 목적을 누르면 해당 진단 결과 화면으로 이동합니다.</p>
            </div>
            <button className="ghost" type="button" onClick={() => setDiagnosisDetailOpen(false)}>포인트 관리로 돌아가기</button>
          </div>
          <div className="structure-table four ai-diagnosis-usage-table">
            <div className="structure-table-head"><span>일시</span><span>진단 목적</span><span>차감 포인트</span><span>상태</span></div>
            {diagnosisPointUses.map((row) => (
              <div className="structure-table-row" key={`diagnosis-detail-${row.at}-${row.purpose}`}>
                <span>{row.at}</span>
                <button className="linklike" onClick={() => openDiagnosis(row.purpose)}>{row.purpose}</button>
                <span>{row.point}</span>
                <span>{row.status}</span>
              </div>
            ))}
          </div>
        </section>
        <FooterActions><button className="ghost" onClick={() => setDiagnosisDetailOpen(false)}>이전</button></FooterActions>
      </Screen>
    );
  }

  if (detailOpen) {
    return (
      <Screen title={detailTitle} subtitle="포인트 사용, 충전에 대한 상세내역입니다." className="point-detail-page-screen">
        <section className="card point-detail-page-card">
          <div className="section-heading-row">
            <div>
              <h3>{detailTitle}</h3>
              <p className="muted">기간변경을 통해 해당 조건의 내역을 확인해보세요.</p>
            </div>
            <button className="ghost" type="button" onClick={() => setDetailOpen(null)}>포인트 관리로 돌아가기</button>
          </div>
          <div className="form-grid point-detail-period-row">
            <DateField label="시작일" value={period.start} onChange={(value) => setPeriod((prev) => ({ ...prev, start: value }))} />
            <DateField label="종료일" value={period.end} min={period.start} onChange={(value) => setPeriod((prev) => ({ ...prev, end: value }))} />
          </div>
          <div className="tab-row point-history-tabs">
            <button className={detailOpen === "all" ? "active" : ""} onClick={() => setDetailOpen("all")}>전체 내역</button>
            <button className={detailOpen === "usage" ? "active" : ""} onClick={() => setDetailOpen("usage")}>포인트 사용 내역</button>
            <button className={detailOpen === "charge" ? "active" : ""} onClick={() => setDetailOpen("charge")}>충전 내역</button>
          </div>
          <div className="structure-table point-detail-table">
            <div className="structure-table-head"><span>일시</span><span>대상(이용처)</span><span>포인트</span><span>사용 기능</span><span>AI 사용내역</span><span>잔여</span></div>
            {detailRows.map((row) =>
              <div className="structure-table-row" key={`detail-${row.at}`}>
                <span>{row.at}</span>
                <span>{row.type === "사용" ? row.user : "-"}</span>
                <span>{row.amount}</span>
                <span>{row.feature}</span>
                {row.feature === "AI 진단" && row.reason ? (
                    <button className="linklike" onClick={() => openDiagnosis(row.reason)}>
                      {row.reason}
                    </button>
                  ) : (
                    "-"
                  )}
                <span>{row.balance}</span></div>)}
          </div>
        </section>
        <FooterActions><button className="ghost" onClick={() => setDetailOpen(null)}>이전</button></FooterActions>
      </Screen>
    );
  }

  return (
    <Screen title="포인트 & 결제 내역 관리" subtitle="포인트 충전 및 사용, 결제 내역을 확인할 수 있습니다.">
      <div className="tab-row point-history-tabs" style={{ marginBottom: "24px" }}>
        <button className={mainTab === "point" ? "active" : ""} onClick={() => setMainTab("point")}>포인트 내역</button>
        <button className={mainTab === "payment" ? "active" : ""} onClick={() => setMainTab("payment")}>결제 내역</button>
      </div>
      <section className="point-hero-grid" style={{ display: mainTab === "point" ? "flex" : "none", gap: "var(--gap-card, 24px)", marginBottom: "var(--gap-card, 24px)" }}>
        <div className="card point-balance-card" style={{ flex: 2 }}>
          <span className="eyebrow">현재 보유 포인트</span>
          <h2>42,000P</h2>
          <p>충전, 사용, 환불 등의 모든 포인트 증감 내역이 기록됩니다.</p> 
          <p>AI 진단 1회 요청 시 5,000P가 차감됩니다. </p>
        </div>
        <div className="card point-charge-card" style={{ flex: 1 }}>
          <b>포인트 충전</b>
          <div className="point-charge-options">
            {["10000", "30000", "50000"].map((point) => (
              <button className={selectedAmount === point ? "active" : ""} key={point} onClick={() => setSelectedAmount(point)}>
                {Number(point).toLocaleString()}P
              </button>
            ))}
            <button className={selectedAmount === "custom" ? "active" : ""} onClick={() => setSelectedAmount("custom")}>
              직접 입력
            </button>
          </div>

          {selectedAmount === "custom" && (
            <label className="point-custom-input">
              직접 충전 금액
              <input inputMode="numeric" value={customAmount} onChange={(event) => setCustomAmount(event.target.value.replace(/\D/g, ""))} placeholder="최소 10,000P" />
              {customTooSmall && <small className="negative-text">직접입력 충전은 최소 10,000P부터 가능합니다.</small>}
            </label>
          )}
          <button
            className="primary"
            style={{ marginTop: "10px" }}
            disabled={!chargeAmount || customTooSmall}
            onClick={() => setPaymentOpen(true)}
          >
            충전하기
          </button>
        </div>
      </section>

      <section className="grid two" style={{ display: mainTab === "point" ? "grid" : "none" }}>
        <article className="card ai-diagnosis-summary-card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div className="section-heading-row" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <h3>AI 진단 사용 요약</h3>
            </div>
          </div>
          <div className="metric-list-vertical" style={{ display: "flex", flexDirection: "column", gap: "16px", marginTop: "12px", flexGrow: 1, justifyContent: "center" }}>
            <div className="metric-item-row" style={{ display: "flex", justifyContent: "space-between" }}><span>전체 사용</span><b>{diagnosisPointUses.length}회</b></div>
            <div className="metric-item-row" style={{ display: "flex", justifyContent: "space-between" }}><span>총 차감 포인트</span><b>{(diagnosisPointUses.length * 5000).toLocaleString()}P</b></div>
            <div className="metric-item-row" style={{ display: "flex", justifyContent: "space-between" }}><span>최근 진단</span><b>{diagnosisPointUses[0].at}</b></div>
          </div>
        </article>
        <article className="card">
          <h3>포인트 이용안내</h3>
          <p className="muted" style={{ marginTop: "12px" }}>
            <strong style={{ fontSize: "1.05rem", color: "var(--text-color-strong, #111)" }}>최소충전</strong> : 포인트는 최소 10,000P부터 자유롭게 충전할 수 있습니다.
          </p>
          <p className="muted">
            <strong style={{ fontSize: "1.05rem", color: "var(--text-color-strong, #111)" }}>차감기준</strong> : AI진단 기능 요청시 1회당 5,000P가 즉시 차감됩니다.
          </p>
          <p className="muted">
            <strong style={{ fontSize: "1.05rem", color: "var(--text-color-strong, #111)" }}>유효기간</strong> : 포인트의 유효기간은 관련 법령(상법 제64조)에 의거, 충전일로부터 **5년**간 유지됩니다.
          </p>
          <p className="muted">
            <strong style={{ fontSize: "1.05rem", color: "var(--text-color-strong, #111)" }}>환불안내</strong> : 충전 후 미사용 포인트에 한해 7일 이내 전액 환불 가능합니다.
          </p>
        </article>
      </section>

      <section className="card" style={{ display: mainTab === "point" ? "block" : "none" }}>
        <div className="section-heading-row">
          <div>
            <h3>포인트 내역</h3>
            <p className="muted">조회 조건에 맞는 포인트 충전 및 사용 내역입니다.</p>
          </div>
        </div>

        <div className="form-grid point-detail-period-row" style={{ marginBottom: "16px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
          <DateField label="시작일" value={period.start} onChange={(value) => { setPeriod((prev) => ({ ...prev, start: value })); setCurrentPage(1); }} />
          <DateField label="종료일" value={period.end} min={period.start} onChange={(value) => { setPeriod((prev) => ({ ...prev, end: value })); setCurrentPage(1); }} />
        </div>

        {/* ★ 수정됨: 포인트 내역 탭 영역 우측에 검색창 추가 및 스타일 정렬 ★ */}
        <div className="tab-row point-history-tabs" style={{ marginBottom: "16px", gap: "12px", alignItems: "center" }}>
          <div style={{ display: "flex", gap: "inherit" }}>
            <button className={historyTab === "all" ? "active" : ""} onClick={() => { setHistoryTab("all"); setCurrentPage(1); }}>전체 내역</button>
            <button className={historyTab === "usage" ? "active" : ""} onClick={() => { setHistoryTab("usage"); setCurrentPage(1); }}>포인트 사용 내역</button>
            <button className={historyTab === "charge" ? "active" : ""} onClick={() => { setHistoryTab("charge"); setCurrentPage(1); }}>충전 내역</button>
          </div>
          <input
            value={pointQuery}
            onChange={(event) => { setPointQuery(event.target.value); setCurrentPage(1); }}
            placeholder="대상, 사용 기능, AI 사용내역 검색"
            style={{ flex: 1, minWidth: 0, padding: "10px 12px", border: "1px solid #dce2de", borderRadius: "10px", background: "#fff", font: "inherit" }}
          />
        </div>

        <div className="structure-table point-history-fixed-table" style={{ width: "100%" }}>
          <div className="structure-table-head" style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", width: "100%", textAlign: "center" }}>
            <span>일시</span>
            <span>대상(이용처)</span>
            <span>포인트</span>
            <span>사용 기능</span>
            <span>AI 사용내역</span>
            <span>잔여</span>
          </div>

          {currentHistoryRows.map((row) => (
            <div className="structure-table-row" key={row.at} style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", width: "100%", textAlign: "center", alignItems: "center" }}>
              <span>{row.at}</span>
              <span>{row.type === "사용" ? row.user : "-"}</span>
              <span>{row.amount}</span>
              <span>{row.feature}</span>
              <span>
                {row.feature === "AI 진단" && row.reason ? (
                  <button className="linklike" onClick={() => openDiagnosis(row.reason)}>
                    {row.reason}
                  </button>
                ) : (
                  "-"
                )}
              </span>
              <span>{row.balance}</span>
            </div>
          ))}

          {currentHistoryRows.length < itemsPerPage && 
            Array.from({ length: itemsPerPage - currentHistoryRows.length }).map((_, index) => (
              <div className="structure-table-row empty-fixed-row" key={`empty-${index}`} style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", width: "100%", textAlign: "center", color: "var(--text-muted, #999)" }}>
                <span>-</span><span>-</span><span>-</span><span>-</span><span>-</span><span>-</span>
              </div>
            ))
          }
        </div>

        <div className="pagination-row" style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "8px", marginTop: "20px" }}>
          <button 
            className="ghost" 
            disabled={currentPage === 1} 
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
            style={{ padding: "4px 12px", border: "1px solid var(--border-color, #e0e0e0)", borderRadius: "4px" }}
          >
            이전
          </button>
          <span style={{ fontSize: "14px", fontWeight: "500" }}>{currentPage} / {totalPages || 1}</span>
          <button 
            className="ghost" 
            disabled={currentPage === totalPages || totalPages === 0} 
            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
            style={{ padding: "4px 12px", border: "1px solid var(--border-color, #e0e0e0)", borderRadius: "4px" }}
          >
            다음
          </button>
        </div>
      </section>

      <section className="card" style={{ display: mainTab === "payment" ? "block" : "none" }}>
        <div className="section-heading-row">
          <div>
            <h3>결제 내역</h3>
            <p className="muted">포인트 충전 결제 내역을 결제 상태, 주문번호로 필터링하여 확인합니다.</p>
          </div>
        </div>

        <div className="form-grid point-detail-period-row" style={{ marginBottom: "16px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
          <DateField label="시작일" value={period.start} onChange={(value) => { setPeriod((prev) => ({ ...prev, start: value })); setPaymentPage(1); }} />
          <DateField label="종료일" value={period.end} min={period.start} onChange={(value) => { setPeriod((prev) => ({ ...prev, end: value })); setPaymentPage(1); }} />
        </div>

        {/* ★ 수정됨: 결제 수단 필터에서 결제 상태 필터로 교체 및 검색창 유지 ★ */}
        <div className="tab-row point-history-tabs" style={{ marginBottom: "16px", gap: "12px", alignItems: "center" }}>
          <label style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
            결제 상태
            <select value={paymentStatus} onChange={(event) => { setPaymentStatus(event.target.value); setPaymentPage(1); }}>
              <option value="all">전체</option>
              <option value="결제완료">결제완료</option>
              <option value="결제대기">결제대기</option>
              <option value="결제취소">결제취소</option>
              <option value="환불완료">환불완료</option>
            </select>
          </label>
          <input
            value={paymentQuery}
            onChange={(event) => { setPaymentQuery(event.target.value); setPaymentPage(1); }}
            placeholder="결제 수단, 상태, 주문번호 검색"
            style={{ flex: 1, minWidth: 0, padding: "10px 12px", border: "1px solid #dce2de", borderRadius: "10px", background: "#fff", font: "inherit" }}
          />
        </div>

        <div className="structure-table point-history-fixed-table" style={{ width: "100%" }}>
          <div className="structure-table-head" style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", width: "100%", textAlign: "center" }}>
            <span>일시</span>
            <span>결제 수단</span>
            <span>결제 금액</span>
            <span>충전 포인트</span>
            <span>상태</span>
            <span>주문번호</span>
          </div>

          {currentPaymentRows.map((row) => (
            <div className="structure-table-row" key={row.orderId} style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", width: "100%", textAlign: "center", alignItems: "center" }}>
              <span>{row.at}</span>
              <span>{row.method}</span>
              <span>{row.amount}</span>
              <span>{row.points}</span>
              <span>{row.status}</span>
              <span>{row.orderId}</span>
            </div>
          ))}

          {currentPaymentRows.length < itemsPerPage && 
            Array.from({ length: itemsPerPage - currentPaymentRows.length }).map((_, index) => (
              <div className="structure-table-row empty-fixed-row" key={`payment-empty-${index}`} style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", width: "100%", textAlign: "center", color: "var(--text-muted, #999)" }}>
                <span>-</span><span>-</span><span>-</span><span>-</span><span>-</span><span>-</span>
              </div>
            ))
          }
        </div>

        <div className="pagination-row" style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "8px", marginTop: "20px" }}>
          <button
            className="ghost"
            disabled={safePaymentPage === 1}
            onClick={() => setPaymentPage(prev => Math.max(prev - 1, 1))}
            style={{ padding: "4px 12px", border: "1px solid var(--border-color, #e0e0e0)", borderRadius: "4px" }}
          >
            이전
          </button>
          <span style={{ fontSize: "14px", fontWeight: "500" }}>{safePaymentPage} / {paymentTotalPages || 1}</span>
          <button
            className="ghost"
            disabled={safePaymentPage === paymentTotalPages || paymentTotalPages === 0}
            onClick={() => setPaymentPage(prev => Math.min(prev + 1, paymentTotalPages))}
            style={{ padding: "4px 12px", border: "1px solid var(--border-color, #e0e0e0)", borderRadius: "4px" }}
          >
            다음
          </button>
        </div>
      </section>

      {paymentOpen && (
        <div className="modal-backdrop" onMouseDown={() => setPaymentOpen(false)}>
          <section className="crud-modal point-payment-modal" onMouseDown={(event) => event.stopPropagation()}>
            <div className="crud-modal-header"><div><small>포인트 결제</small><h2>{chargeAmount.toLocaleString()}P 충전</h2></div><button onClick={() => setPaymentOpen(false)}>×</button></div>
            <div className="crud-modal-body">
              <div className="payment-summary-box"><span>결제 금액</span><b>{chargeAmount.toLocaleString()}원</b><small>프로토타입 화면에서는 실제 결제가 진행되지 않습니다.</small></div>
              <label>결제 수단<select><option>신한카드 1234</option><option>새 카드 등록</option><option>계좌이체</option></select></label>
              <label className="check-row"><input type="checkbox" defaultChecked /> 결제 조건과 포인트 충전 정책을 확인했습니다.</label>
              <div className="footer-actions"><button className="ghost" onClick={() => setPaymentOpen(false)}>취소</button><button className="primary" onClick={() => { setPaymentOpen(false); showMessage(`${chargeAmount.toLocaleString()}P 충전이 완료되었습니다.`); }}>결제하기</button></div>
            </div>
          </section>
        </div>
      )}
    </Screen>
  );
}
