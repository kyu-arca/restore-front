import { useMemo, useState } from "react";

import DateField from "../../atoms/DateField";
import { pointHistoryRows, diagnosisPointUses } from "./pointMockData";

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
  const [selectedAmount, setSelectedAmount] = useState("30000");
  const [customAmount, setCustomAmount] = useState("");
  const [historyTab, setHistoryTab] = useState("all");
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(null);
  const [diagnosisDetailOpen, setDiagnosisDetailOpen] = useState(false);
  const [period, setPeriod] = useState({ start: "2026-05-01", end: "2026-06-30" });
  const chargeAmount = selectedAmount === "custom" ? Number(customAmount || 0) : Number(selectedAmount);
  const customTooSmall = selectedAmount === "custom" && chargeAmount > 0 && chargeAmount < 10000;

  const rowsByTab = useMemo(() => {
    if (historyTab === "usage") return pointHistoryRows.filter((row) => row.type === "사용");
    if (historyTab === "charge") return pointHistoryRows.filter((row) => row.type === "충전");
    return pointHistoryRows;
  }, [historyTab]);

  const openDiagnosis = (purpose) => {
    const match = diagnosisHistory.find((item) => String(item.purpose).includes(purpose.split(" ")[0])) || diagnosisHistory[0];
    if (match) setSelectedHistoryDiagnosis(match);
    go("diagnosis-result");
  };

  const detailRows = detailOpen === "usage" ? pointHistoryRows.filter((row) => row.type === "사용") : detailOpen === "charge" ? pointHistoryRows.filter((row) => row.type === "충전") : pointHistoryRows;
  const detailTitle = detailOpen === "usage" ? "포인트 사용 내역 전체" : detailOpen === "charge" ? "충전 내역 전체" : "포인트 전체 내역";
  const fixedHistoryRows = Array.from({ length: 5 }, (_, index) => rowsByTab[index] || null);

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
      <Screen title={detailTitle} subtitle="팝업이 아니라 상세 화면으로 전환해 기간 조건과 전체 내역을 확인합니다." className="point-detail-page-screen">
        <section className="card point-detail-page-card">
          <div className="section-heading-row">
            <div>
              <h3>{detailTitle}</h3>
              <p className="muted">기간을 바꿔 해당 조건의 포인트 내역을 조회하는 화면입니다.</p>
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
            <div className="structure-table-head"><span>일시</span><span>사용자명</span><span>구분</span><span>포인트</span><span>사용 기능</span><span>차감/처리 사유</span><span>잔여</span></div>
            {detailRows.map((row) => <div className="structure-table-row" key={`detail-${row.at}`}><span>{row.at}</span><span>{row.user}</span><span>{row.type}</span><span>{row.amount}</span><span>{row.feature}</span><span>{row.reason}</span><span>{row.balance}</span></div>)}
          </div>
        </section>
        <FooterActions><button className="ghost" onClick={() => setDetailOpen(null)}>이전</button></FooterActions>
      </Screen>
    );
  }

  return (
    <Screen title="포인트 관리" subtitle="포인트 충전, 전체 내역, 사용 내역, AI 진단 사용 내역을 관리합니다.">
      <section className="point-hero card">
        <div>
          <span className="eyebrow">현재 보유 포인트</span>
          <h2>42,000P</h2>
          <p>AI 진단 1회 요청 시 5,000P가 차감됩니다. 충전, 사용, 환불, 관리자 조정 내역은 모두 기록됩니다.</p>
        </div>
        <div className="point-charge-box">
          <b>포인트 충전</b>
          <div className="point-charge-options">
            {["10000", "30000", "50000"].map((point) => <button className={selectedAmount === point ? "active" : ""} key={point} onClick={() => setSelectedAmount(point)}>{Number(point).toLocaleString()}P</button>)}
            <button className={selectedAmount === "custom" ? "active" : ""} onClick={() => setSelectedAmount("custom")}>직접 입력</button>
          </div>
          {selectedAmount === "custom" && (
            <label className="point-custom-input">직접 충전 금액<input inputMode="numeric" value={customAmount} onChange={(event) => setCustomAmount(event.target.value.replace(/\D/g, ""))} placeholder="최소 10,000P" />{customTooSmall && <small className="negative-text">직접 입력은 최소 10,000P부터 가능합니다.</small>}</label>
          )}
          <button className="primary" disabled={!chargeAmount || customTooSmall} onClick={() => setPaymentOpen(true)}>충전하기</button>
        </div>
      </section>

      <section className="grid two">
        <article className="card"><h3>AI 진단 사용 요약</h3><div className="metric-grid compact"><div><span>전체 사용</span><b>{diagnosisPointUses.length}회</b></div><div><span>총 차감 포인트</span><b>{(diagnosisPointUses.length * 5000).toLocaleString()}P</b></div><div><span>최근 진단</span><b>{diagnosisPointUses[0].at}</b></div></div></article>
        <article className="card"><h3>포인트 정책</h3><p className="muted">내역이 계속 쌓일 수 있으므로 화면에는 최근 내역만 표시하고, 전체 데이터는 상세 화면에서 기간 조건으로 확인합니다.</p></article>
      </section>

      <section className="card">
        <div className="section-heading-row"><div><h3>포인트 내역</h3><p className="muted">최근 내역만 표시합니다. 전체 내역은 상세보기에서 화면 전환으로 확인하세요.</p></div><button className="ghost" onClick={() => setDetailOpen(historyTab)}>상세보기</button></div>
        <div className="tab-row point-history-tabs">
          <button className={historyTab === "all" ? "active" : ""} onClick={() => setHistoryTab("all")}>전체 내역</button>
          <button className={historyTab === "usage" ? "active" : ""} onClick={() => setHistoryTab("usage")}>포인트 사용 내역</button>
          <button className={historyTab === "charge" ? "active" : ""} onClick={() => setHistoryTab("charge")}>충전 내역</button>
        </div>
        <div className="structure-table point-history-fixed-table"><div className="structure-table-head"><span>일시</span><span>사용자명</span><span>구분</span><span>포인트</span><span>사용 기능</span><span>차감 사유</span><span>잔여</span></div>{fixedHistoryRows.map((row, index) => row ? <div className="structure-table-row" key={row.at}><span>{row.at}</span><span>{row.user}</span><span>{row.type}</span><span>{row.amount}</span><span>{row.feature}</span><span>{row.reason}</span><span>{row.balance}</span></div> : <div className="structure-table-row empty-fixed-row" key={`empty-${historyTab}-${index}`}><span>-</span><span>-</span><span>-</span><span>-</span><span>-</span><span>내역 없음</span><span>-</span></div>)}</div>
      </section>

      <section className="card"><div className="section-heading-row"><div><h3>AI 진단 사용 내역</h3><p className="muted">진단 목적을 누르면 해당 진단 결과 화면으로 이동합니다.</p></div><button className="ghost" type="button" onClick={() => setDiagnosisDetailOpen(true)}>전체보기</button></div><div className="structure-table four"><div className="structure-table-head"><span>일시</span><span>진단 목적</span><span>차감 포인트</span><span>상태</span></div>{diagnosisPointUses.slice(0, 5).map((row) => <div className="structure-table-row" key={row.at + row.purpose}><span>{row.at}</span><button className="linklike" onClick={() => openDiagnosis(row.purpose)}>{row.purpose}</button><span>{row.point}</span><span>{row.status}</span></div>)}</div></section>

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
