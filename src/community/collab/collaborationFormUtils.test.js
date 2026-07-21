import { describe, expect, it } from "vitest";
import {
  formatCollaborationPeriod,
  isCollaborationContentEmpty,
  normalizeCollaborationContent,
  parseCollaborationPeriod,
} from "./collaborationFormUtils";

describe("collaborationFormUtils", () => {
  it("빈 Tiptap HTML을 빈 모집 내용으로 처리한다", () => {
    expect(normalizeCollaborationContent("<p></p>")).toBe("");
    expect(isCollaborationContentEmpty("<p><br></p>")).toBe(true);
  });

  it("Tiptap HTML을 협업용 일반 텍스트로 변환한다", () => {
    expect(normalizeCollaborationContent("<p>첫 줄</p><p>둘째 줄</p>")).toBe(
      "첫 줄\n둘째 줄",
    );
  });

  it("시작일과 종료일을 기존 period 문자열로 직렬화한다", () => {
    expect(formatCollaborationPeriod("2026-07-01", "2026-08-31")).toBe(
      "2026-07-01 ~ 2026-08-31",
    );
  });

  it("기존 월 단위 period도 수정 화면의 날짜 범위로 변환한다", () => {
    expect(parseCollaborationPeriod("2026.07 ~ 2026.08")).toEqual({
      periodStart: "2026-07-01",
      periodEnd: "2026-08-31",
    });
  });
});
