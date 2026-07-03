import { useEffect, useMemo, useState } from "react";
import { getPlanDetail, updatePlanTaskChecklist } from "./actionPlanApi";
import { normalizePlanDetailResponse } from "./actionPlanApiMapper";
import {
  getPlanExecutionSummary,
  isChecklistCompleted,
  readSelectedActionPlanHistory,
  toggleChecklistCompleted,
  upsertActionPlanHistory,
} from "./actionPlanExecutionStorage";
import {
  getCurrentPlanWeekNo,
  getPlanWeekLockMessage,
  getRecommendedTaskGroups,
  isEditablePlanWeek,
} from "./actionPlanHelpers";

function formatPeriod(startDate, endDate) {
  if (startDate && endDate) return `${startDate} ~ ${endDate}`;
  return "기간 미확인";
}

function getSummary(payload) {
  if (!payload) {
    return { total: 0, completed: 0, progress: 0 };
  }

  if (payload.progress) {
    return {
      total: Number(payload.progress.totalChecklistCount || 0),
      completed: Number(payload.progress.completedChecklistCount || 0),
      progress: Number(payload.progress.progress || 0),
    };
  }

  return getPlanExecutionSummary(payload);
}

function PlanWeekDetails({ payload, InfoTable, onChecklistToggle, updatingKey, currentWeekNo }) {
  const plan = payload?.plan || {};
  const planStorageId = payload?.storageId || `${payload?.diagnosisId || "DIAG"}-${plan.planName || "PLAN"}`;
  const tasks = Array.isArray(plan.tasks) ? plan.tasks : [];
  const weekGroups = getRecommendedTaskGroups(tasks);
  const isBackendSource = payload?.source === "backend";
  const [, setVersion] = useState(0);

  const handleToggle = async (task, dayNo, nextCompleted) => {
    if (typeof onChecklistToggle === "function" && task.taskId) {
      await onChecklistToggle(task.taskId, dayNo, nextCompleted);
      return;
    }

    toggleChecklistCompleted(planStorageId, task.taskId, dayNo, nextCompleted);
    setVersion((prev) => prev + 1);
  };

  return (
    <div className="api-plan-week-list seller-week-plan-list grouped-week-plan-list">
      {weekGroups.map((group) => {
        const firstTask = group.tasks[0];
        const weekNo = Number((firstTask?.weekNo ?? group.title.replace(/\D/g, "")) || 1);
        const isEditableWeek = isEditablePlanWeek(weekNo, currentWeekNo);
        const lockMessage = isEditableWeek ? "" : getPlanWeekLockMessage(weekNo, currentWeekNo, plan.startDate, plan.endDate);
        const completedInWeek = group.tasks.filter((task) => Boolean(task.executed) || (task.checklistJson || []).some((item) => Boolean(item.isCompleted))).length;

        return (
          <details className="api-plan-week-item seller-week-plan-item grouped-week-plan-item" key={group.key} open={weekNo === 1}>
            <summary>
              <span className="tag green">{group.title}</span>
              <div>
                <h4>{group.goal || firstTask?.taskTitle || `${group.title} 실행`}</h4>
                <p>{group.tasks.length}개 실행 항목 · 완료 {completedInWeek}/{group.tasks.length}개</p>
              </div>
            </summary>
            <InfoTable rows={[
              ["주차 목표", group.goal || firstTask?.expectedResult || "-"],
              ["확인 방법", firstTask?.completionCriteria || "POS 데이터와 실행 기록을 함께 확인"],
              ["관련 지표", Array.from(new Set(group.tasks.map((task) => task.metric).filter(Boolean))).join(", ") || "-"],
            ]} />
            <div className="api-plan-checklist-list grouped-week-task-list">
              <h5>{group.title} 요일별 실행</h5>
              {group.tasks.map((task) => {
                const checklistItems = Array.isArray(task.checklistJson) && task.checklistJson.length
                  ? task.checklistJson
                  : [{
                      dayNo: task.taskOrder || 1,
                      dayOfWeek: "",
                      taskTitle: task.taskTitle,
                      content: task.taskContent,
                      expectedOutput: task.expectedResult,
                      isCompleted: Boolean(task.executed),
                    }];

                return (
                  <article className="grouped-week-task-card" key={task.taskId}>
                    <div className="grouped-week-task-head">
                      <span className="history-task-status">{task.taskOrder ? `${task.taskOrder}번째` : "실행"}</span>
                      <div>
                        <b>{task.taskTitle}</b>
                        <p>{task.taskContent}</p>
                      </div>
                    </div>
                    <InfoTable rows={[
                      ["주요 목표", task.expectedResult || "-"],
                      ["확인 방법", task.completionCriteria || "-"],
                      ["연결 지표", task.metric || "-"],
                    ]} />
                    <div className="api-plan-checklist-list compact-checklist-list">
                      {checklistItems.map((item, index) => {
                        const dayNo = item.dayNo || index + 1;
                        const checked = Boolean(item.isCompleted) || (!isBackendSource && isChecklistCompleted(planStorageId, task.taskId, dayNo));
                        const itemKey = `${task.taskId}-${dayNo}`;

                        return (
                          <label
                            className={`api-plan-checklist-item executable ${checked ? "done" : ""} ${isEditableWeek ? "" : "locked"}`}
                            key={itemKey}
                            title={lockMessage || undefined}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              disabled={updatingKey === itemKey || !isEditableWeek}
                              onChange={(event) => handleToggle(task, dayNo, event.target.checked)}
                            />
                            <span className="history-task-status">{item.dayOfWeek || `DAY ${dayNo}`}</span>
                            <div>
                              <b>{item.taskTitle || item.content || task.taskTitle}</b>
                              <small>{item.content || item.taskDescription || task.taskContent || "확인할 내용을 기록합니다."}</small>
                              {item.expectedOutput && <em>확인할 것: {item.expectedOutput}</em>}
                              {lockMessage && <em className="plan-week-lock-message">{lockMessage}</em>}
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </article>
                );
              })}
            </div>
          </details>
        );
      })}
    </div>
  );
}

export default function PlanHistoryDetailScreen({ ctx }) {
  const {
    FooterActions,
    InfoTable,
    Screen,
    go,
    page,
    setSelectedHistoryDiagnosis,
  } = ctx;

  const selected = useMemo(() => readSelectedActionPlanHistory(), []);
  const selectedPlanId = selected?.planId || selected?.plan?.planId;
  const [payload, setPayload] = useState(() => selected?.plan ? upsertActionPlanHistory(selected) : null);
  const [loading, setLoading] = useState(Boolean(selectedPlanId && !selected?.plan));
  const [errorMessage, setErrorMessage] = useState("");
  const [updatingKey, setUpdatingKey] = useState("");

  const activePlanId = selectedPlanId || payload?.plan?.planId;

  const loadPlanDetail = async () => {
    if (!activePlanId) return;

    setLoading(true);
    setErrorMessage("");

    try {
      const response = await getPlanDetail(activePlanId);
      const normalized = upsertActionPlanHistory(normalizePlanDetailResponse(response));
      setPayload(normalized);
    } catch (error) {
      console.error("[re:store] plan detail fetch failed", error);
      setErrorMessage("계획 상세를 불러오지 못해 임시 저장된 내용을 표시합니다.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (page !== "plan-history-detail") return undefined;

    const timerId = window.setTimeout(() => {
      loadPlanDetail();
    }, 0);

    return () => window.clearTimeout(timerId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, activePlanId]);

  const handleChecklistToggle = async (taskId, dayNo, nextCompleted) => {
    const itemKey = `${taskId}-${dayNo}`;
    setUpdatingKey(itemKey);
    setErrorMessage("");

    try {
      await updatePlanTaskChecklist(taskId, {
        dayNo,
        isCompleted: nextCompleted,
      });
      await loadPlanDetail();
    } catch (error) {
      console.error("[re:store] checklist update failed", error);
      setErrorMessage("체크 상태를 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      setUpdatingKey("");
    }
  };

  if (page !== "plan-history-detail") return null;

  if (!payload?.plan) {
    return (
      <Screen
        title="계획 이력 상세"
        subtitle={activePlanId ? "선택한 실행계획을 불러오고 있습니다." : "선택한 실행계획을 찾지 못했습니다."}
        className="plan-history-detail-screen"
      >
        <section className="empty-state">
          <h3>{activePlanId ? "실행계획 상세를 불러오는 중입니다." : "선택된 실행계획이 없습니다."}</h3>
          <p>{activePlanId ? "잠시만 기다려 주세요." : "계획 이력 목록에서 다시 선택해 주세요."}</p>
          {errorMessage && <p className="form-error-message">{errorMessage}</p>}
          <FooterActions>
            <button className="primary" onClick={() => go("plan-history")}>계획 이력 목록으로</button>
          </FooterActions>
        </section>
      </Screen>
    );
  }

  const plan = payload?.plan || {};
  const trackingSeed = plan.trackingSeedJson || {};
  const summary = getSummary(payload);
  const currentWeekNo = getCurrentPlanWeekNo(plan.startDate, plan.endDate);
  const currentWeekText = currentWeekNo ? `${currentWeekNo}주차 체크 가능` : "현재 체크 불가";

  return (
    <Screen title="계획 이력 상세" subtitle="저장된 실행계획의 내용과 실행 체크 상태를 확인합니다." className="plan-history-detail-screen seller-history-detail-screen">
      <section className="result-hero plan-history-hero seller-plan-hero">
        <div className="card grow">
          <div className="section-heading-row">
            <div>
              <span className="tag green">{loading ? "불러오는 중" : "저장된 계획"}</span>
              <h2>{plan.planName}</h2>
              <p className="muted">{plan.planGoal || "진단 결과를 바탕으로 저장된 실행계획입니다."}</p>
            </div>
            <span className="plan-format-badge">4주 실행 계획</span>
          </div>
          <InfoTable rows={[
            ["연결 진단", payload.diagnosisName || "AI 진단 결과"],
            ["진단 기간", formatPeriod(payload.startDate, payload.endDate)],
            ["실행 기간", formatPeriod(plan.startDate, plan.endDate)],
            ["우선 해결할 문제", trackingSeed.selectedProblem || payload.oneLine || "확인 필요"],
          ]} />
        </div>
        <div className="score-card">
          <small>실행 체크</small>
          <strong>{summary.completed}/{summary.total}</strong>
          <span>{summary.progress}% 완료</span>
        </div>
      </section>

      {errorMessage && <p className="form-error-message">{errorMessage}</p>}

      <section className="card seller-plan-context-card">
        <div className="section-heading-row">
          <div>
            <h3>계획 요약</h3>
            <p className="muted">저장 당시의 선정 이유와 기대 효과입니다.</p>
          </div>
        </div>
        <div className="seller-plan-context-grid compact">
          <article>
            <b>선정 이유</b>
            <p>{trackingSeed.reasonForSelection || "AI 진단에서 우선 해결할 문제로 선택되었습니다."}</p>
          </article>
          <article>
            <b>기대 효과</b>
            <p>{trackingSeed.expectedEffect || plan.planGoal || "계획 실행 후 변화를 확인합니다."}</p>
          </article>
          <article>
            <b>주의 사항</b>
            <p>{trackingSeed.caution || "판매량과 남은 수량을 함께 확인해 주세요."}</p>
          </article>
        </div>
      </section>

      <section className="card api-plan-week-card seller-week-plan-card">
        <div className="section-heading-row">
          <div>
            <h3>4주 실행 계획</h3>
            <p className="muted">이 계획에서 무엇을 했고 안 했는지 체크 상태를 남깁니다. 체크는 현재 주차에서만 수정할 수 있습니다.</p>
          </div>
          <span className="tag green">{summary.progress}% 완료 · {currentWeekText}</span>
        </div>
        <PlanWeekDetails
          payload={payload}
          InfoTable={InfoTable}
          onChecklistToggle={handleChecklistToggle}
          updatingKey={updatingKey}
          currentWeekNo={currentWeekNo}
        />
      </section>

      <FooterActions>
        <button className="ghost" onClick={() => go("plan-history")}>계획 이력 목록으로</button>
        {payload.diagnosisId && (
          <button
            className="primary"
            type="button"
            onClick={() => {
              setSelectedHistoryDiagnosis?.({
                diagnosisId: payload.diagnosisId,
                businessId: payload.businessId,
                diagnosisName: payload.diagnosisName,
                status: "COMPLETED",
              });
              go("diagnosis-result");
            }}
          >
            연결된 진단 보기
          </button>
        )}
      </FooterActions>
    </Screen>
  );
}
