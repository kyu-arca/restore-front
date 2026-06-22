import clsx from "clsx";

export default function Chip({ active, children }) {
  return <span className={clsx("chip", active && "active")}>{children}</span>;
}
