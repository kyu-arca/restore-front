import { diagnosisSummary } from "./aiDiagnosisMockData";
import { formatDiagnosisPurpose } from "./diagnosisDisplayUtils";

export default function buildDiagnosisDetailView({ activeDiagnosisSummary, selectedHistoryDiagnosis }) {
  if (!selectedHistoryDiagnosis) return activeDiagnosisSummary;

  const purposeLabel = formatDiagnosisPurpose(selectedHistoryDiagnosis.purpose);

  return {
    ...activeDiagnosisSummary,
    id: selectedHistoryDiagnosis.id,
    score: selectedHistoryDiagnosis.score,
    grade:
      selectedHistoryDiagnosis.id === activeDiagnosisSummary.id
        ? diagnosisSummary.grade
        : selectedHistoryDiagnosis.score >= 75
          ? "양호"
          : selectedHistoryDiagnosis.score >= 65
            ? "보통"
            : "주의",
    period: selectedHistoryDiagnosis.period,
    purpose: [purposeLabel],
    oneLine: selectedHistoryDiagnosis.summary,
    mainSummary: `${selectedHistoryDiagnosis.period} 데이터를 기준으로 ${purposeLabel} 목적의 진단을 진행했습니다. ${selectedHistoryDiagnosis.summary}`,
    details: {
      ...activeDiagnosisSummary.details,
      "2. 데이터로 확인된 내용": `${selectedHistoryDiagnosis.summary}

분석 기간: ${selectedHistoryDiagnosis.period}
진단 목적: ${purposeLabel}
종합 점수: ${selectedHistoryDiagnosis.score}점`,
      "3. 핵심 확인 포인트": `확인 포인트 1: ${purposeLabel}와 직접 관련된 지표 흐름
- 확인 필요: 해당 기간의 입력 데이터와 실제 운영 변화를 함께 확인합니다.

확인 포인트 2: 이전 진단과 현재 실행 상태의 연결
- 확인 필요: 당시 확인 항목이 실행 계획으로 이어졌는지 점검합니다.

확인 포인트 3: 이후 지표 유지 여부
- 확인 필요: 단일 원인으로 단정하지 않고 관련 지표를 함께 봅니다.`,
      "6. AI 추천 1순위 실행": `1순위: ${purposeLabel} 관련 지표를 같은 기준으로 다시 확인
- 확인 항목: 진단 당시 수치, 실행 여부, 이후 1~3개월 흐름
- 안내: 과거 진단 결과에서는 새 실행 계획을 바로 생성하지 않고, 현재 진단 결과 기준으로 계획을 만듭니다.`,
      "8. 2차 실행 계획 입력 데이터": `추천 실행:
${purposeLabel} 관련 지표를 같은 기준으로 다시 확인합니다.

우선 적용 채널:
진단 당시 확인한 채널

우선 시간대:
진단 당시 비교한 시간대

우선 메뉴:
진단 당시 확인한 주요 항목

추적 지표:
- 진단 당시 수치
- 실행 여부
- 이후 1~3개월 흐름

단정하면 안 되는 항목:
- 원인 단정
- 단독 효과 단정
- 매출 상승 보장`,
    },
  };
}
