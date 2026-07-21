export function getDiagnosisHistoryEmptyState(diagnosisCount, keyword) {
  const normalizedKeyword = String(keyword || "").trim();
  if (Number(diagnosisCount) > 0 && normalizedKeyword) {
    return {
      title: "검색 조건과 일치하는 진단이 없습니다.",
      description: `검색어를 확인하거나 초기화한 뒤 다시 검색해 주세요. (입력값: “${normalizedKeyword}”)`,
    };
  }

  return {
    title: "조회된 진단 이력이 없습니다.",
    description: "현재 선택된 사업장에서 완료된 AI 진단이 아직 없습니다.",
  };
}
