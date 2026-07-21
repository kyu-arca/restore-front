import { useMemo, useState } from "react";

const allowedTrackingStatuses = [
  "유지 흐름",
  "일부 유지",
  "확인 필요",
  "판단 보류",
  "데이터 부족",
];
const trackingPlanColors = ["#765139", "#a17351", "#c09a79"];

function toAllowedStatus(status = "") {
  if (allowedTrackingStatuses.includes(status)) return status;
  if (status.includes("부족")) return "데이터 부족";
  if (status.includes("보류")) return "판단 보류";
  if (status.includes("확인")) return "확인 필요";
  if (status.includes("유지")) return "일부 유지";
  return "판단 보류";
}

const EMPTY_PLAN_RESULT = {};

function MiniLineChart({ title, plans = [], selectedPlanId, onSelectPlan }) {
  const normalizedPlans = plans.map((plan, planIndex) => {
    const safeChartData =
      Array.isArray(plan.chartData) && plan.chartData.length > 0
        ? plan.chartData
        : [{ month: "-", value: 0 }];
    return {
      ...plan,
      color:
        plan.color || trackingPlanColors[planIndex % trackingPlanColors.length],
      chartData: safeChartData.map((item) => ({
        ...item,
        value: Number(item.value) || 0,
      })),
    };
  });
  const selectedPlan =
    normalizedPlans.find((plan) => plan.id === selectedPlanId) ||
    normalizedPlans[0];
  const chartData = selectedPlan?.chartData || [];
  const allValues = chartData.map((item) => item.value);
  const min = Math.min(...allValues, 0);
  const max = Math.max(...allValues, 1);
  const range = max - min || 1;
  const chartWidth = 360;
  const chartHeight = 188;
  const left = 30;
  const right = 330;
  const bottom = 148;
  const top = 48;
  const points = chartData.map((item, index) => {
    const x =
      left + index * ((right - left) / Math.max(1, chartData.length - 1));
    const y = bottom - ((item.value - min) / range) * (bottom - top);
    return { ...item, x, y };
  });
  const path = points
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
    .join(" ");

  return (
    <section className="card plan-tracking-chart-card">
      <div className="section-heading-row chart-heading-row">
        <div>
          <small>선택한 지표 그래프</small>
          <h3>{title}</h3>
          <p className="chart-mode-help">
            계획마다 지표 단위와 방향이 달라 한 그래프에 억지로 중첩하지 않고,
            선택한 계획의 지표 흐름만 확인합니다.
          </p>
        </div>
      </div>

      <div
        className="chart-plan-select-row"
        aria-label="그래프에 표시할 실행 계획 선택"
      >
        {normalizedPlans.map((plan) => {
          const isActive = selectedPlan?.id === plan.id;
          return (
            <button
              type="button"
              key={plan.id}
              className={isActive ? "active" : ""}
              style={{ "--series-color": plan.color }}
              aria-pressed={isActive}
              onClick={() => onSelectPlan(plan.id)}
            >
              <i aria-hidden="true" />
              <b>{plan.month}</b>
              <span>{plan.planTitle}</span>
            </button>
          );
        })}
      </div>

      <svg
        viewBox={`0 0 ${chartWidth} ${chartHeight}`}
        role="img"
        aria-label="선택한 계획의 연결 지표 월별 흐름 그래프"
      >
        <line x1={left} y1={bottom} x2={right} y2={bottom} />
        <line x1={left} y1="112" x2={right} y2="112" />
        <line x1={left} y1="78" x2={right} y2="78" />
        <line x1={left} y1={top} x2={right} y2={top} />
        <g
          className="active-series"
          style={{
            "--series-color": selectedPlan?.color || trackingPlanColors[0],
          }}
        >
          <path d={path} />
          {points.map((point) => (
            <circle
              key={`${selectedPlan?.id}-${point.month}`}
              cx={point.x}
              cy={point.y}
              r="4.8"
            />
          ))}
        </g>
        {points.map((point) => (
          <text
            key={`${selectedPlan?.id}-${point.month}-axis`}
            x={point.x}
            y="176"
            textAnchor="middle"
          >
            {point.month}
          </text>
        ))}
      </svg>
    </section>
  );
}

function SelectedTrackingDetailCard({ selectedPlan }) {
  if (!selectedPlan) return null;

  return (
    <section
      className="card selected-tracking-detail-card selected-tracking-flow-card"
      style={{ "--series-color": selectedPlan.color }}
    >
      <span className="tag green">선택한 계획</span>
      <h3>
        {selectedPlan.month} {selectedPlan.planTitle}
      </h3>
      <p>{selectedPlan.interpretation}</p>

      <div className="selected-plan-metric-summary">
        <span>
          <small>핵심 추적 지표</small>
          <b>{selectedPlan.metricName}</b>
        </span>
        <span>
          <small>상태</small>
          <b>{selectedPlan.status}</b>
        </span>
      </div>

      <div className="selected-plan-stage-values">
        <span>
          <small>진단 당시</small>
          <b>{selectedPlan.before}</b>
        </span>
        <span>
          <small>실행 후</small>
          <b>{selectedPlan.after}</b>
        </span>
        <span>
          <small>현재</small>
          <b>{selectedPlan.current}</b>
        </span>
      </div>

      <div className="selected-plan-flow-list single">
        <article style={{ "--series-color": selectedPlan.color }}>
          <header>
            <span>
              <i aria-hidden="true" />
              월별 데이터
            </span>
            <b>{selectedPlan.metricName}</b>
          </header>
          <div className="selected-plan-month-grid">
            {selectedPlan.chartData.map((item) => (
              <span key={`${selectedPlan.id}-${item.month}-detail`}>
                <small>{item.month}</small>
                <b>
                  {Number(item.value || 0).toLocaleString()}
                  {selectedPlan.unit}
                </b>
              </span>
            ))}
          </div>
        </article>
      </div>
    </section>
  );
}

function normalizeTrackingPlan(item, index, currentPlanResult) {
  const months = currentPlanResult.trackingMonths || [];
  const metricKey =
    item.metricKey ||
    (index === 1
      ? "takeoutOrders"
      : index === 2
        ? "recommendedMenuSales"
        : "morningOrders");
  const chartData =
    item.chartData ||
    months.map((monthItem) => ({
      month: monthItem.month,
      value:
        monthItem[metricKey] ??
        monthItem.morningOrders ??
        monthItem.recommendedMenuSales ??
        0,
    }));

  return {
    id:
      item.id ||
      `${item.month || "기간"}-${item.planTitle || item.title || index}`,
    month: item.month || "기간 확인",
    planTitle: item.planTitle || item.title || "실행계획",
    sourceAnalysis:
      item.sourceAnalysis || item.diagnosisBasis || "표시할 데이터가 없습니다.",
    metricName:
      item.metricName ||
      item.primaryTrackingMetric ||
      item.primaryMetricLabel ||
      "표시할 데이터가 없습니다.",
    before: item.before || item.baseline || item.diagnosisValue || "-",
    after: item.after || item.afterValue || "-",
    current: item.current || item.currentValue || "-",
    status: toAllowedStatus(item.status || "데이터 부족"),
    interpretation:
      item.interpretation ||
      "관련 지표 흐름은 확인되지만 특정 계획의 단독 효과로 단정하지 않습니다.",
    unit: item.unit || currentPlanResult.primaryTrackingUnit || "",
    chartData,
  };
}

export default function PlanResultScreen({ ctx }) {
  const { FooterActions, Screen, currentPlanResult, go, page } = ctx;

  const resultData = currentPlanResult || EMPTY_PLAN_RESULT;
  const normalizedPlans = useMemo(() => {
    const sourcePlans =
      resultData.recentTrackingPlans || resultData.relatedTrackingPlans || [];
    return sourcePlans.slice(0, 3).map((item, index) => ({
      ...normalizeTrackingPlan(item, index, resultData),
      color: trackingPlanColors[index % trackingPlanColors.length],
    }));
  }, [resultData]);

  const [selectedPlanId, setSelectedPlanId] = useState(
    normalizedPlans[0]?.id || "",
  );
  const selectedPlan =
    normalizedPlans.find((item) => item.id === selectedPlanId) ||
    normalizedPlans[0];
  const overview = resultData.trackingOverview || {};
  const trackingMetricCount =
    overview.trackingMetricCount ?? resultData.trackingMetricCount ?? 0;
  const maintainedFlowCount = overview.maintainedFlowCount ?? 0;
  const needCheckCount = overview.needCheckCount ?? 0;
  const timeline =
    resultData.timeline ||
    normalizedPlans.map((item) => ({
      id: item.id,
      month: item.month,
      title: item.planTitle,
      note: "관련 지표 추적",
    }));

  if (page !== "plan-result") return null;

  if (!normalizedPlans.length) {
    return (
      <Screen
        className="plan-result-screen plan-tracking-screen"
        title="성과 추적"
        subtitle="실행계획과 연결된 실제 지표 흐름을 확인합니다."
      >
        <section className="empty-state">
          <h3>표시할 성과 추적 데이터가 없습니다.</h3>
          <p>
            실행계획과 연결된 추적 결과가 저장되면 이 화면에서 확인할 수
            있습니다.
          </p>
          <FooterActions>
            <button className="ghost" onClick={() => go("plan-detail")}>
              실행 계획 확인으로 돌아가기
            </button>
            <button className="primary" onClick={() => go("diagnosis-start")}>
              다시 AI 진단하기
            </button>
          </FooterActions>
        </section>
      </Screen>
    );
  }

  return (
    <Screen
      className="plan-result-screen plan-tracking-screen"
      title="성과 추적"
      subtitle="최근 3개월 동안 적용된 실행계획과 관련 지표 흐름을 확인합니다. 특정 계획의 단독 효과로 단정하지 않고, 관련 지표 변화만 참고합니다."
    >
      <section className="card tracking-overview-card">
        <div className="section-heading-row">
          <div>
            <span className="tag green">최근 3개월 추적 요약</span>
            <h2>
              3월~6월 동안 적용된 실행계획 {normalizedPlans.length}개의 관련
              지표를 추적 중입니다.
            </h2>
          </div>
          <span className="plan-format-badge">단독 효과 단정 없음</span>
        </div>
        <p>
          여러 실행이 함께 진행되었을 수 있으므로 특정 계획의 단독 효과로
          단정하지 않습니다.
        </p>
        <div className="tracking-summary-grid">
          <article>
            <small>최근 3개월 적용 계획</small>
            <b>{normalizedPlans.length}개</b>
            <span>3월~5월 실행 기준</span>
          </article>
          <article>
            <small>추적 중인 지표</small>
            <b>{trackingMetricCount}개</b>
            <span>계획별 핵심 지표 합산</span>
          </article>
          <article>
            <small>유지 흐름</small>
            <b>{maintainedFlowCount}개</b>
            <span>관련 지표가 일부 유지</span>
          </article>
          <article>
            <small>확인 필요</small>
            <b>{needCheckCount}개</b>
            <span>추가 관찰 필요</span>
          </article>
        </div>
      </section>

      <section className="card plan-applied-table-card tracking-table-card">
        <div className="section-heading-row">
          <div>
            <h3>최근 3개월 실행계획 추적표</h3>
            <p className="muted">
              계획별 진단 기준과 핵심 지표 흐름을 비교합니다. 행을 선택하면 해당
              계획의 그래프와 월별 데이터가 바뀝니다.
            </p>
          </div>
          <span className="tag">지표 추적표</span>
        </div>
        <div className="plan-applied-table tracking-plan-table">
          <div className="plan-applied-row tracking-plan-row head">
            <span>적용월</span>
            <span>실행계획</span>
            <span>진단/분석 기준</span>
            <span>핵심 추적 지표</span>
            <span>진단 당시</span>
            <span>실행 후</span>
            <span>현재</span>
            <span>상태</span>
          </div>
          {normalizedPlans.map((item) => (
            <button
              type="button"
              className={`plan-applied-row tracking-plan-row ${selectedPlan?.id === item.id ? "selected" : ""}`}
              key={item.id}
              onClick={() => setSelectedPlanId(item.id)}
              aria-pressed={selectedPlan?.id === item.id}
            >
              <span>
                <b>{item.month}</b>
              </span>
              <span>
                <b>{item.planTitle}</b>
                <small>{item.interpretation}</small>
              </span>
              <span>{item.sourceAnalysis}</span>
              <span>{item.metricName}</span>
              <span>{item.before}</span>
              <span>{item.after}</span>
              <span>{item.current}</span>
              <span>
                <em>{item.status}</em>
              </span>
            </button>
          ))}
        </div>
      </section>

      {selectedPlan && (
        <section className="tracking-selected-grid">
          <MiniLineChart
            title={`${selectedPlan.month} ${selectedPlan.planTitle} · ${selectedPlan.metricName}`}
            plans={normalizedPlans}
            selectedPlanId={selectedPlan.id}
            onSelectPlan={setSelectedPlanId}
          />
          <SelectedTrackingDetailCard selectedPlan={selectedPlan} />
        </section>
      )}

      <section className="card plan-tracking-timeline-card">
        <div className="section-heading-row">
          <div>
            <h3>관련 실행계획 타임라인</h3>
            <p className="muted">
              같은 기간에 어떤 실행들이 함께 있었는지 확인하는 용도입니다.
            </p>
          </div>
        </div>
        <div className="tracking-timeline">
          {timeline.map((item) => (
            <article
              key={item.id || `${item.month}-${item.title}-${item.note}`}
            >
              <span>{item.month}</span>
              <div>
                <b>{item.title}</b>
                <small>{item.note}</small>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="card cautious-interpretation-card">
        <span className="tag">보수적 해석</span>
        <h3>단독 효과로 단정하지 않습니다</h3>
        <p>
          {resultData.trackingInterpretation ||
            "관련 지표가 실행 이후에도 일부 유지되는 흐름이 확인됩니다. 다만 여러 실행계획이 함께 진행되었을 수 있으므로 특정 계획의 단독 효과로 단정하지 않습니다."}
        </p>
        <p>
          이 화면은 실행계획과 연결된 지표 흐름을 참고하기 위한 화면이며, 지표
          변화의 원인을 특정 계획 하나로 확정하지 않습니다.
        </p>
      </section>

      <FooterActions>
        <button className="ghost" onClick={() => go("plan-detail")}>
          실행 계획 확인으로 돌아가기
        </button>
        <button className="primary" onClick={() => go("diagnosis-start")}>
          다시 AI 진단하기
        </button>
      </FooterActions>
    </Screen>
  );
}
