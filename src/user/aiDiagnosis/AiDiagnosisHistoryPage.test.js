import { describe, expect, it } from "vitest";
import { getDiagnosisHistoryEmptyState } from "./diagnosisHistoryEmptyState";

describe("getDiagnosisHistoryEmptyState", () => {
  it("진단 데이터가 있지만 검색 결과가 없으면 검색 조건 안내를 표시한다", () => {
    expect(getDiagnosisHistoryEmptyState(3, "없는 진단")).toEqual({
      title: "검색 조건과 일치하는 진단이 없습니다.",
      description:
        "검색어를 확인하거나 초기화한 뒤 다시 검색해 주세요. (입력값: “없는 진단”)",
    });
  });

  it("완료된 진단 자체가 없으면 기본 빈 상태를 표시한다", () => {
    expect(getDiagnosisHistoryEmptyState(0, "")).toEqual({
      title: "조회된 진단 이력이 없습니다.",
      description: "현재 선택된 사업장에서 완료된 AI 진단이 아직 없습니다.",
    });
  });
});
