export default function toNumber(value) {
  return Number(String(value ?? "").replace(/[^0-9.-]/g, "")) || 0;
}
