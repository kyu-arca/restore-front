function findDetailContent(activeDiagnosis = {}, keyword = "") {
  const detailItems = activeDiagnosis.detail_json || activeDiagnosis.detailJson || [];
  if (Array.isArray(detailItems)) {
    return detailItems.find((item) => String(item.title || "").includes(keyword))?.content || "";
  }

  const details = activeDiagnosis.details || {};
  return Object.entries(details).find(([title]) => String(title).includes(keyword))?.[1] || "";
}

export function buildScoreDetailContent(activeDiagnosis = {}) {
  const score = activeDiagnosis.score !== undefined && activeDiagnosis.score !== null
    ? `${activeDiagnosis.score}점`
    : "점수 미확인";

  const oneLine = activeDiagnosis.oneLine || activeDiagnosis.one_line || "";
  const summary = activeDiagnosis.mainSummary || activeDiagnosis.summary || "";
  const keyFindings = findDetailContent(activeDiagnosis, "핵심 확인 포인트");
  const priorityProblem = findDetailContent(activeDiagnosis, "우선 해결할 문제");

  return [
    `현재 진단 점수: ${score}`,
    oneLine ? `\n한줄평\n${oneLine}` : "",
    summary ? `\n진단 요약\n${summary}` : "",
    keyFindings ? `\n데이터로 확인된 주요 내용\n${keyFindings}` : "",
    priorityProblem ? `\n우선 확인할 문제\n${priorityProblem}` : "",
  ].filter(Boolean).join("\n");
}

export const aiDiagnosisResultPageMockData = {
  buildScoreDetailContent,
};
