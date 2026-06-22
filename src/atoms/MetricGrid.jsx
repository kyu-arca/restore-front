import clsx from "clsx";

export default function MetricGrid({ metrics }) {
  return (
    <div className="metric-grid">
      {metrics.map((metric) => (
        <div className={clsx("metric", metric.tone)} key={metric.label}>
          <small>{metric.label}</small>
          <strong>{metric.value}</strong>
          <span>{metric.change}</span>
        </div>
      ))}
    </div>
  );
}
