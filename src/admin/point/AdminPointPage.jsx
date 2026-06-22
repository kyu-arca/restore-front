import {
  monthlyPointUsage,
  pointRows,
  pointSummary,
} from "./adminPointMockData";

export default function AdminPointPage({ page, Kpi, Panel, DataTable }) {
  if (page !== "points") return null;

  return (
    <>
      <PageTitle />
      <section className="admin-kpis">
        <Kpi label="누적 충전" value={`${pointSummary.totalCharged.toLocaleString()}P`} note="사용자 충전 합계" />
        <Kpi label="AI 진단 사용" value={`${pointSummary.diagnosisCount.toLocaleString()}회`} note="진단 차감 건수" />
        <Kpi label="진단 차감" value={`${pointSummary.usedForDiagnosis.toLocaleString()}P`} note="AI 진단 사용 포인트" />
        <Kpi label="환불" value={`${pointSummary.refundAmount.toLocaleString()}P`} note="환불 처리 합계" />
      </section>

      <div className="admin-grid revenue-grid">
        <Panel title="최근 6개월 AI 진단 사용 횟수">
          <div className="revenue-chart">
            {monthlyPointUsage.map(([month, value]) => (
              <div key={month}>
                <span style={{ height: `${Math.round((value / 330) * 100)}%` }}>
                  <em>{value}</em>
                </span>
                <small>{month}</small>
              </div>
            ))}
          </div>
          <p className="chart-caption">단위: 회 · AI 진단 포인트 차감 기준</p>
        </Panel>

        <Panel title="포인트 구분">
          <div className="plan-share">
            <div><span>충전</span><b>58%</b></div>
            <div><span>AI 진단 사용</span><b>32%</b></div>
            <div><span>환불</span><b>6%</b></div>
            <div><span>관리자 조정</span><b>4%</b></div>
          </div>
        </Panel>
      </div>

      <Panel title="사용자 포인트 내역">
        <DataTable
          headers={["일시", "사용자명", "구분", "포인트 수량", "사용 기능", "차감 사유", "잔여 포인트"]}
          rows={pointRows.map((item) => [
            item.at,
            item.member,
            item.type,
            item.point,
            item.feature,
            item.reason,
            item.balance,
          ])}
        />
      </Panel>
    </>
  );
}

function PageTitle() {
  return (
    <div className="admin-page-title">
      <h1>포인트 관리</h1>
      <p>사용자별 포인트 충전/사용 내역과 AI 진단 사용 횟수를 확인합니다.</p>
    </div>
  );
}
