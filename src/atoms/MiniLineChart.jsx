import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis } from "recharts";

export default function MiniLineChart({ data = [], dataKey = "value", height = 68 }) {
  if (!data.length) return null;

  return (
    <div className="mini-line-chart" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 6, right: 8, bottom: 0, left: 8 }}>
          <XAxis dataKey="label" hide />
          <Tooltip formatter={(value) => Number(value).toLocaleString()} labelFormatter={(label) => `${label}`} />
          <Line type="monotone" dataKey={dataKey} dot={false} strokeWidth={2.4} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
