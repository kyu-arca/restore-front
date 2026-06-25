import { useState } from "react";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const judgementLabels = {
  IMPROVED: "개선 흐름 관찰",
  PARTIAL_KEEP: "일부 유지",
  NEED_CHECK: "확인 필요",
  LACK: "데이터 부족",
};

const granularityLabels = {
  daily: "일별",
  weekly: "주별",
  monthly: "월별",
};

function formatNumber(value) {
  return Number(value || 0).toLocaleString();
}

function formatCurrency(value) {
  return `${formatNumber(value)}원`;
}

function formatMetricValue(value, unit) {
  if (value === null || value === undefined || value === "") return "-";
  if (unit === "원") return formatCurrency(value);
  if (unit === "%") return `${Number(value || 0).toFixed(1)}%`;
  return `${formatNumber(value)}${unit || ""}`;
}

function getDisplayPeriod(startMonth, endMonth) {
  if (!startMonth && !endMonth) return "-";
  if (startMonth === endMonth) return startMonth;
  return `${startMonth} ~ ${endMonth}`;
}

function formatTooltip(value, name, unit) {
  return [formatMetricValue(value, unit), name];
}

function normalizeAxis(axis) {
  return axis === "right" ? "right" : "left";
}

function TrackingPlanSummary({ result }) {
  const plan = result.plan || {};
  const trackingSeed = plan.tracking_seed_json || {};
  const metrics = trackingSeed.targetMetrics || [];

  return (
    <section className="card performance-plan-target-card">
      <div className="performance-plan-target-main">
        <span className="tag green">실행계획 목표</span>
        <h2>{plan.plan_name}</h2>
        <p>{plan.plan_goal}</p>
        <small>
          실행 기간: {plan.start_date} ~ {plan.end_date} · 성과추적 기간: {getDisplayPeriod(result.analysis_start_month, result.analysis_end_month)}
        </small>
      </div>
      <div className="performance-target-metric-list">
        <b>이 계획과 연결된 핵심 지표</b>
        <p>현재 DB에서 계산 가능한 지표만 추적합니다.</p>
        <div>
          {metrics.map((metric) => (
            <span key={metric.metricKey} title={`${metric.source || "DB"} 기준`}>
              {metric.metricName}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

function TrackingJudgement({ result }) {
  return (
    <section className="card performance-conclusion-banner performance-plan-conclusion-banner">
      <div className="performance-conclusion-main">
        <span className="tag green">AI 판단</span>
        <h2>{judgementLabels[result.ai_judgement] || result.ai_judgement || "-"}</h2>
        <p>{result.ai_summary}</p>
        <small>계획 때문에 개선됐다고 단정하지 않고, 계획 실행 이후 관찰된 지표 흐름으로만 표시합니다.</small>
      </div>
      <div className="performance-conclusion-reasons">
        <b>개선 흐름 요인</b>
        <ul>{(result.improvement_factors || []).slice(0, 4).map((item) => <li key={item}>{item}</li>)}</ul>
        <b>주의 요인</b>
        <ul>{(result.risk_factors || []).slice(0, 4).map((item) => <li key={item}>{item}</li>)}</ul>
      </div>
    </section>
  );
}

function MetricResultCards({ metrics }) {
  return (
    <section className="performance-metric-grid performance-target-metric-grid">
      {(metrics || []).map((metric) => (
        <article className={`card performance-metric-card ${metric.tone || "neutral"}`} key={metric.metricKey}>
          <div className="performance-metric-card-head">
            <small>{metric.label}</small>
            <span>{metric.tone === "positive" ? "긍정" : metric.tone === "warning" ? "주의" : "확인"}</span>
          </div>
          <b>{metric.displayChangeRate || metric.displayChangeValue || "-"}</b>
          <span>계획 전 {metric.displayBeforeValue || formatMetricValue(metric.beforeValue, metric.unit)}</span>
          <span>계획 후 {metric.displayAfterValue || formatMetricValue(metric.afterValue, metric.unit)}</span>
          <p>{metric.description}</p>
        </article>
      ))}
    </section>
  );
}

function TrackingChart({ group, granularity }) {
  const rows = group?.granularities?.[granularity]?.rows || [];
  const series = group?.series || [];
  const hasRightAxis = series.some((item) => normalizeAxis(item.axis) === "right");

  return (
    <section className="card performance-chart-card performance-plan-chart-card">
      <div>
        <h3>{group.title}</h3>
        <p className="muted">{group.description}</p>
      </div>
      <div className="performance-chart-box compact">
        <ResponsiveContainer width="100%" height={260}>
          <ComposedChart data={rows} margin={{ top: 12, right: 18, bottom: 4, left: 4 }}>
            <CartesianGrid strokeDasharray="4 4" vertical={false} />
            <XAxis dataKey={group.xKey || "period"} />
            <YAxis yAxisId="left" width={72} tickFormatter={(value) => formatNumber(value).replace(/,000$/, "천")} />
            {hasRightAxis && <YAxis yAxisId="right" orientation="right" width={64} tickFormatter={(value) => `${value}%`} />}
            <Tooltip
              formatter={(value, name) => {
                const target = series.find((item) => item.label === name || item.metricKey === name);
                return formatTooltip(value, target?.label || name, target?.unit);
              }}
            />
            <Legend />
            {series.map((item) => {
              const axisId = normalizeAxis(item.axis);
              if (item.chartType === "bar") {
                return <Bar key={item.metricKey} yAxisId={axisId} dataKey={item.metricKey} name={item.label} radius={[8, 8, 0, 0]} />;
              }
              return <Line key={item.metricKey} yAxisId={axisId} type="monotone" dataKey={item.metricKey} name={item.label} strokeWidth={3} dot={{ r: 4 }} />;
            })}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

function TrackingChartGroups({ chartJson }) {
  const defaultGranularity = chartJson?.defaultGranularity || "weekly";
  const [granularity, setGranularity] = useState(defaultGranularity);
  const groups = chartJson?.chartGroups || [];
  const available = chartJson?.availableGranularities || ["daily", "weekly", "monthly"];
  const planGroups = groups.filter((group) => group.groupType === "PLAN_RELATED");
  const financeGroups = groups.filter((group) => group.groupType === "FINANCE_REFERENCE");

  return (
    <section className="performance-plan-related-section">
      <div className="section-heading-row performance-section-title-row">
        <div>
          <h3>계획 목표와 연결된 지표 흐름</h3>
          <p className="muted">그래프는 chart_json에 저장된 일별/주별/월별 rows를 기준으로 렌더링합니다.</p>
        </div>
        <div className="market-quarter-buttons" role="group" aria-label="성과추적 그래프 단위 선택">
          {available.map((item) => (
            <button key={item} type="button" className={granularity === item ? "active" : ""} onClick={() => setGranularity(item)}>
              {granularityLabels[item] || item}
            </button>
          ))}
        </div>
      </div>

      <div className="performance-plan-chart-grid">
        {planGroups.map((group) => <TrackingChart key={group.chartId} group={group} granularity={granularity} />)}
      </div>

      {financeGroups.length > 0 && (
        <div className="performance-plan-related-section">
          <div className="section-heading-row performance-section-title-row">
            <div>
              <h3>전체 재무 흐름 참고</h3>
              <p className="muted">계획 목표와 직접 연결된 지표가 아니라 참고용 전체 흐름입니다.</p>
            </div>
          </div>
          <div className="performance-plan-chart-grid">
            {financeGroups.map((group) => <TrackingChart key={group.chartId} group={group} granularity={granularity} />)}
          </div>
        </div>
      )}
    </section>
  );
}

function TrackingResultMeta({ result }) {
  return (
    <section className="card performance-detail-table-card">
      <div className="section-heading-row">
        <div>
          <h3>저장 데이터 기준</h3>
          <p className="muted">화면은 performance_tracking의 화면용 JSON만 사용합니다. input_json은 재현·디버깅용으로만 저장합니다.</p>
        </div>
      </div>
      <div className="performance-detail-table performance-detail-table-wide">
        <div className="performance-detail-table-row head">
          <span>항목</span><span>값</span><span>화면 사용 여부</span>
        </div>
        <div className="performance-detail-table-row">
          <span><b>metric_result_json</b></span><span>핵심 지표 카드</span><span>사용</span>
        </div>
        <div className="performance-detail-table-row">
          <span><b>chart_json</b></span><span>그래프 데이터</span><span>사용</span>
        </div>
        <div className="performance-detail-table-row">
          <span><b>input_json</b></span><span>LLM 입력 원본</span><span>화면 미사용</span>
        </div>
        <div className="performance-detail-table-row">
          <span><b>result_json</b></span><span>LLM 응답 원본</span><span>화면 미사용</span>
        </div>
      </div>
    </section>
  );
}

export default function PerformanceResultView({ result, footerActions }) {
  return (
    <>
      <TrackingPlanSummary result={result} />
      <TrackingJudgement result={result} />
      <MetricResultCards metrics={result.metric_result_json} />
      <TrackingChartGroups chartJson={result.chart_json} />
      <TrackingResultMeta result={result} />
      {footerActions}
    </>
  );
}
