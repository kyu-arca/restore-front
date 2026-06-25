import { useState } from "react";
import { buildScoreDetailContent } from "./aiDiagnosisResultPageMockData";


function DiagnosisDetailCard({ title, content, onOpen, wide = false, detail = true }) {
  const preview = String(content || "").trim();
  const interactive = detail && typeof onOpen === "function";
  const handleOpen = () => {
    if (interactive) onOpen(title, preview);
  };

  return (
    <section
      className={`card diagnosis-stage-card ${interactive ? "diagnosis-click-card" : "diagnosis-static-card"} ${wide ? "wide" : ""}`.trim()}
      role={interactive ? "button" : undefined}
      tabIndex={interactive ? 0 : undefined}
      onClick={handleOpen}
      onKeyDown={(event) => {
        if (!interactive) return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          handleOpen();
        }
      }}
      aria-label={interactive ? `${title} 상세 내용 보기` : undefined}
    >
      <div className="diagnosis-card-head">
        <h3>{title}</h3>
        {interactive && <span>자세히 보기</span>}
      </div>
      <div className="diagnosis-preline diagnosis-clamped-text">{preview}</div>
    </section>
  );
}

function DiagnosisDetailModal({ detail, onClose }) {
  if (!detail) return null;
  return (
    <div className="diagnosis-detail-overlay" role="dialog" aria-modal="true" aria-label={`${detail.title} 상세 내용`} onClick={onClose}>
      <section className="diagnosis-detail-modal" onClick={(event) => event.stopPropagation()}>
        <div className="diagnosis-detail-head">
          <div>
            <small>AI 진단 상세</small>
            <h3>{detail.title}</h3>
          </div>
          <button type="button" onClick={onClose} aria-label="상세 내용 닫기">×</button>
        </div>
        <div className="diagnosis-detail-body diagnosis-preline">{detail.content}</div>
      </section>
    </div>
  );
}

export default function DiagnosisResultScreen({ ctx }) {
  const {
    FooterActions,
    MetricGrid,
    Screen,
    activeDiagnosis,
    go,
    page,
    planConfig,
    planHistory,
    recommendedTasksSeed,
    savedDiagnosisIds,
    selectedHistoryDiagnosis,
    setCompletedTaskIds,
    setGeneratedPlanConfig,
    setPlanConfig,
    setSavedDiagnosisIds,
    setSavedPlan,
    setSelectedHistoryDiagnosis,
    setSelectedPlanHistoryId,
    setSelectedTaskIds,
    setTasksGenerated,
  } = ctx;

  const [openDetail, setOpenDetail] = useState(null);
  const openDiagnosisDetail = (title, content) => setOpenDetail({ title, content });

  const diagnosisMetricCards = (activeDiagnosis.metric_json || activeDiagnosis.metrics || []).slice(0, 4);
  const detailItems = activeDiagnosis.detail_json || Object.entries(activeDiagnosis.details || {}).map(([title, content]) => ({ title: title.replace(/^\d+\.\s*/, ""), content }));
  const findDetail = (keyword) => detailItems.find((item) => item.title.includes(keyword))?.content || "";
  const oneLine = activeDiagnosis.one_line || activeDiagnosis.oneLine;
  const mainSummary = activeDiagnosis.summary || activeDiagnosis.mainSummary;
  const scoreDetailContent = buildScoreDetailContent({ ...activeDiagnosis, oneLine, mainSummary, metrics: diagnosisMetricCards });

  const moveToLinkedPlan = () => {
    const linkedPlan = planHistory.find((item) => item.id === selectedHistoryDiagnosis?.linkedPlanId) || planHistory[0];
    if (linkedPlan?.id) setSelectedPlanHistoryId(linkedPlan.id);
    go("plan-history-detail");
  };

  const moveToWeeklyPlan = () => {
    if (!savedDiagnosisIds.includes(activeDiagnosis.id)) {
      setSavedDiagnosisIds((prev) => [...prev, activeDiagnosis.id]);
    }
    setGeneratedPlanConfig({ ...planConfig, format: "4주 실행 체크리스트형" });
    setPlanConfig((prev) => ({ ...prev, format: "4주 실행 체크리스트형" }));
    setTasksGenerated(true);
    setSavedPlan(false);
    setSelectedTaskIds((recommendedTasksSeed || []).map((task) => task.id));
    setCompletedTaskIds([]);
    setSelectedHistoryDiagnosis(null);
    go("plan-assign");
  };

  return (
    <>
        {page === "diagnosis-result" && (
          <Screen
            className="diagnosis-result-screen compact-one-page"
            title="AI 진단 결과"
            subtitle={`${activeDiagnosis.period || `${activeDiagnosis.start_date} ~ ${activeDiagnosis.end_date}`} 데이터를 바탕으로 현재 DB에서 확인 가능한 항목만 정리했습니다.`}
          >
            <section className="result-hero">
              <div
                className="score-card diagnosis-hero-summary-card diagnosis-click-card diagnosis-score-preview-card"
                role="button"
                tabIndex={0}
                onClick={() => openDiagnosisDetail("종합 점수", scoreDetailContent)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    openDiagnosisDetail("종합 점수", scoreDetailContent);
                  }
                }}
              >
                <div className="diagnosis-hero-card-head">
                  <small>종합 점수</small>
                  <span className="detail-more-badge">상세 내용 있음</span>
                </div>
                <strong>{activeDiagnosis.score}점</strong>
                <small className="score-card-more-hint">핵심 확인 포인트와 다음 확인 지표는 자세히 보기에서 이어서 확인합니다.</small>
              </div>
              <div className="card grow diagnosis-hero-summary-card diagnosis-click-card" role="button" tabIndex={0} onClick={() => openDiagnosisDetail("한줄평", `${oneLine}\n\n${mainSummary}`)}>
                <div className="diagnosis-hero-card-head">
                  <h3>한줄평</h3>
                  <span className="detail-more-badge">상세 내용 있음</span>
                </div>
                <h2>{oneLine}</h2>
                <p>{mainSummary}</p>
              </div>
            </section>

            <MetricGrid metrics={diagnosisMetricCards} />

            <div className="grid two diagnosis-first-stage-grid">
              <DiagnosisDetailCard
                title="데이터로 확인된 내용"
                content={findDetail("데이터로 확인된 내용")}
                onOpen={openDiagnosisDetail}
              />
              <DiagnosisDetailCard
                title="핵심 확인 포인트"
                content={findDetail("핵심 확인 포인트")}
                onOpen={openDiagnosisDetail}
              />
            </div>

            <div className="grid two diagnosis-action-grid">
              <DiagnosisDetailCard
                title="AI 추천 1순위 실행"
                content={findDetail("AI 추천 1순위 실행")}
                onOpen={openDiagnosisDetail}
              />
              <DiagnosisDetailCard
                title="실행 계획으로 넘길 항목"
                content={findDetail("실행 계획으로 넘길 항목") || findDetail("다음 달까지 볼")}
                onOpen={openDiagnosisDetail}
              />
            </div>

            <FooterActions>
              {selectedHistoryDiagnosis ? (
                <>
                  <button className="ghost" onClick={() => { setSelectedHistoryDiagnosis(null); go("diagnosis-history"); }}>진단 이력 목록으로</button>
                  <button className="primary" onClick={moveToLinkedPlan}>연결된 계획 보기</button>
                </>
              ) : (
                <>
                  <button className="ghost" onClick={() => go("diagnosis-start")}>다시 진단</button>
                  <button className="primary" onClick={moveToWeeklyPlan}>실행 계획 만들기</button>
                </>
              )}
            </FooterActions>
            <DiagnosisDetailModal detail={openDetail} onClose={() => setOpenDetail(null)} />
          </Screen>
        )}

    </>
  );
}
