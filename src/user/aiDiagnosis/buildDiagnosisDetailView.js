import { formatDiagnosisPurpose } from "./diagnosisDisplayUtils";

export default function buildDiagnosisDetailView({ activeDiagnosisSummary, selectedHistoryDiagnosis }) {
  if (!selectedHistoryDiagnosis) return activeDiagnosisSummary || null;

  const baseSummary = activeDiagnosisSummary || {};
  const purposeLabel = formatDiagnosisPurpose(selectedHistoryDiagnosis.purpose);
  const selectedId = selectedHistoryDiagnosis.id || selectedHistoryDiagnosis.diagnosisId;

  return {
    ...baseSummary,
    id: selectedId,
    diagnosisId: selectedHistoryDiagnosis.diagnosisId || selectedId,
    businessId: selectedHistoryDiagnosis.businessId || baseSummary.businessId,
    score: selectedHistoryDiagnosis.score,
    grade:
      selectedHistoryDiagnosis.grade ||
      selectedHistoryDiagnosis.status ||
      (selectedId === baseSummary.id
        ? baseSummary.grade
        : selectedHistoryDiagnosis.score >= 75
          ? "양호"
          : selectedHistoryDiagnosis.score >= 65
            ? "보통"
            : "주의"),
    period: selectedHistoryDiagnosis.period,
    purpose: [purposeLabel],
    oneLine: selectedHistoryDiagnosis.oneLine || selectedHistoryDiagnosis.summary || "진단 결과 요약을 확인하세요.",
    mainSummary: `${selectedHistoryDiagnosis.period || "분석 기간"} 데이터를 기준으로 ${purposeLabel} 목적의 진단을 진행했습니다. ${selectedHistoryDiagnosis.oneLine || selectedHistoryDiagnosis.summary || ""}`,
    details: {
      ...(baseSummary.details || {}),
      "2. 데이터로 확인된 내용": `${selectedHistoryDiagnosis.oneLine || selectedHistoryDiagnosis.summary || "진단 결과 요약"}

분석 기간: ${selectedHistoryDiagnosis.period || "확인 필요"}
진단 목적: ${purposeLabel}
종합 점수: ${selectedHistoryDiagnosis.score ?? "-"}점`,
      "3. 핵심 확인 포인트": `확인 포인트 1: ${purposeLabel}와 직접 관련된 지표 흐름
- 확인 필요: 해당 기간의 입력 데이터와 실제 운영 변화를 함께 확인합니다.

확인 포인트 2: 이전 진단과 현재 실행 상태의 연결
- 확인 필요: 당시 확인 항목이 실행 계획으로 이어졌는지 점검합니다.

확인 포인트 3: 이후 지표 유지 여부
- 확인 필요: 단일 원인으로 단정하지 않고 관련 지표를 함께 봅니다.`,
      "6. AI 추천 1순위 실행": `1순위: ${purposeLabel} 관련 지표를 같은 기준으로 다시 확인
- 확인 항목: 진단 당시 수치, 실행 여부, 이후 1~3개월 흐름
- 안내: 과거 진단 결과에서는 새 실행 계획을 바로 생성하지 않고, 현재 진단 결과 기준으로 계획을 확인합니다.`,
    },
  };
}
