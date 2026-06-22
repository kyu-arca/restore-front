export function buildScoreDetailContent(activeDiagnosis = {}) {
  return [
    `${activeDiagnosis.score}점 · ${activeDiagnosis.grade}`,
    activeDiagnosis.scoreDescription,
    activeDiagnosis.scoreCheckSummary ? `확인 필요: ${activeDiagnosis.scoreCheckSummary}` : "",
    activeDiagnosis.details?.["3. 핵심 확인 포인트"] ? `\n핵심 확인 포인트\n${activeDiagnosis.details["3. 핵심 확인 포인트"]}` : "",
    activeDiagnosis.details?.["7. 다음 달까지 볼 1차 확인 지표"] ? `\n다음 확인 지표\n${activeDiagnosis.details["7. 다음 달까지 볼 1차 확인 지표"]}` : "",
  ].filter(Boolean).join("\n");
}

export const aiDiagnosisResultPageMockData = {
  buildScoreDetailContent,
};
