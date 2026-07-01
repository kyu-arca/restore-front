import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

function formatCurrency(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "0원";
  return `${number.toLocaleString("ko-KR")}원`;
}

function formatShortCurrency(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "0원";
  const abs = Math.abs(number);

  if (abs >= 100000000) return `${(number / 100000000).toFixed(1).replace(/\.0$/, "")}억`;
  if (abs >= 10000) return `${Math.round(number / 10000).toLocaleString("ko-KR")}만`;
  return number.toLocaleString("ko-KR");
}

function getMetricConfig() {
  return [
    { key: "sales", label: "매출", goodDirection: "up" },
    { key: "expenses", label: "지출", goodDirection: "down" },
    { key: "losses", label: "손실", goodDirection: "down" },
  ];
}

function getDeltaInfo(data = [], key) {
  if (!Array.isArray(data) || data.length < 2) {
    return { diff: 0, rate: 0, first: 0, last: 0 };
  }

  const first = Number(data[0]?.[key]) || 0;
  const last = Number(data[data.length - 1]?.[key]) || 0;
  const diff = last - first;
  const rate = first ? (diff / first) * 100 : 0;

  return { diff, rate, first, last };
}

function getTrendText(label, diff) {
  if (diff > 0) return `${label} 증가`;
  if (diff < 0) return `${label} 감소`;
  return `${label} 유지`;
}

function MetricTrendCard({ data, metric }) {
  const delta = getDeltaInfo(data, metric.key);
  const isGood = metric.goodDirection === "up" ? delta.diff >= 0 : delta.diff <= 0;
  const sign = delta.diff > 0 ? "+" : "";

  return (
    <article className={`diagnosis-independent-chart-card ${isGood ? "good" : "warning"}`}>
      <div className="diagnosis-independent-chart-head">
        <div>
          <b>{metric.label}</b>
          <span>{getTrendText(metric.label, delta.diff)}</span>
        </div>
        <strong>{formatShortCurrency(delta.last)}</strong>
      </div>

      <div className="diagnosis-recharts-mini-wrap">
        <ResponsiveContainer width="100%" height={150}>
          <LineChart data={data} margin={{ top: 14, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="monthLabel" tickLine={false} axisLine={false} />
            <YAxis
              domain={["dataMin", "dataMax"]}
              tickFormatter={formatShortCurrency}
              tickLine={false}
              axisLine={false}
              width={44}
            />
            <Tooltip
              formatter={(value) => [formatCurrency(value), metric.label]}
              labelFormatter={(label) => `${label}`}
            />
            <Line
              type="monotone"
              dataKey={metric.key}
              name={metric.label}
              strokeWidth={3}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="diagnosis-independent-chart-foot">
        <span>처음 달 {formatShortCurrency(delta.first)}</span>
        <em>{sign}{formatCurrency(delta.diff)} · {sign}{delta.rate.toFixed(1)}%</em>
      </div>
    </article>
  );
}

export default function DiagnosisMonthlyTrendChart({ data = [], summary = "", onOpen }) {
  const hasData = Array.isArray(data) && data.length > 0;
  const metrics = getMetricConfig();

  return (
    <section className="card diagnosis-monthly-flow-card independent">
      <div className="diagnosis-card-head">
        <div>
          <h3>월별 흐름</h3>
          <p>매출·지출·손실을 각각 다른 기준으로 보여줘 변화 방향을 쉽게 확인합니다. 금액은 그래프 위에 마우스를 올려 확인할 수 있습니다.</p>
        </div>
        {typeof onOpen === "function" && (
          <button type="button" className="detail-more-badge button-like" onClick={() => onOpen("월별 흐름", summary)}>
            자세히 보기
          </button>
        )}
      </div>

      {hasData ? (
        <div className="diagnosis-independent-chart-grid">
          {metrics.map((metric) => (
            <MetricTrendCard data={data} metric={metric} key={metric.key} />
          ))}
        </div>
      ) : (
        <p className="diagnosis-monthly-empty">진단 결과에 월별 매출·지출·손실 데이터가 포함되면 그래프로 표시됩니다.</p>
      )}
    </section>
  );
}
