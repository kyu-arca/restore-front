import { format } from "date-fns";

export default function todayInputValue() {
  return format(new Date(), "yyyy-MM-dd");
}
