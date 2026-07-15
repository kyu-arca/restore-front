export const defaultChecklistWeekdays = ["화", "수", "금", "일"];

export const recommendedWeekPeriods = [
  "2026.07.01 ~ 2026.07.07",
  "2026.07.08 ~ 2026.07.14",
  "2026.07.15 ~ 2026.07.21",
  "2026.07.22 ~ 2026.07.28",
];

export const recommendedWeekDefaultGoals = [
  "진단에서 추천된 실행을 첫 채널에 적용할 준비를 합니다.",
  "같은 기준을 다른 채널에도 확장하고 기록 기준을 맞춥니다.",
  "중간에 다른 변수를 만들지 않고 적용 상태를 유지합니다.",
  "4주 실행 이력을 확정하고 시스템 비교 기준을 남깁니다.",
];

export const planCalendarDays = [
  "06.03 (수)",
  "06.04 (목)",
  "06.05 (금)",
  "06.06 (토)",
  "06.07 (일)",
  "06.08 (월)",
  "06.09 (화)",
  "06.10 (수)",
  "06.11 (목)",
  "06.12 (금)",
  "06.13 (토)",
  "06.14 (일)",
  "06.15 (월)",
  "06.16 (화)",
  "06.17 (수)",
  "06.18 (목)",
  "06.19 (금)",
  "06.20 (토)",
  "06.21 (일)",
  "06.22 (월)",
  "06.23 (화)",
  "06.24 (수)",
  "06.25 (목)",
  "06.26 (금)",
  "06.27 (토)",
  "06.28 (일)",
  "06.29 (월)",
  "06.30 (화)",
];

export const planWeekPeriods = [
  "2026.06.03 ~ 2026.06.09",
  "2026.06.10 ~ 2026.06.16",
  "2026.06.17 ~ 2026.06.23",
  "2026.06.24 ~ 2026.06.30",
];

export const planTwoWeekPeriods = [
  {
    key: "period1",
    title: "1~2주차",
    period: "2026.06.03 ~ 2026.06.16",
    start: 0,
    end: 14,
  },
  {
    key: "period2",
    title: "3~4주차",
    period: "2026.06.17 ~ 2026.06.30",
    start: 14,
    end: 28,
  },
];

export function getTaskRoutineTexts(task) {
  return (task?.dailyRoutines || task?.routines || []).map((routine) =>
    typeof routine === "string" ? routine : routine.content,
  );
}
