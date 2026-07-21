import { useCallback, useEffect, useMemo, useState } from "react";
import {
  readJsonStorage,
  readStorage,
  writeJsonStorage,
  writeStorage,
} from "../../common/storage";
import { getDiagnosisResult } from "../aiDiagnosis/aiDiagnosisApi";
import { getPlanDetail, updatePlanTaskChecklist } from "./actionPlanApi";
import {
  normalizePlanDetailResponse,
  normalizePlanTaskResponse,
} from "./actionPlanApiMapper";
import {
  LAST_ACTION_PLAN_STORAGE_KEY,
  LAST_DIAGNOSIS_ID_STORAGE_KEY,
  LAST_DIAGNOSIS_RESULT_STORAGE_KEY,
} from "../aiDiagnosis/diagnosisStorage";
import { mapDiagnosisResultResponse } from "../aiDiagnosis/diagnosisResultMapper";
import {
  getPlanExecutionSummary,
  isChecklistCompleted,
  toggleChecklistCompleted,
  upsertActionPlanHistory,
} from "./actionPlanExecutionStorage";
import {
  buildDailyRoutinesForPlan,
  getChecklistItemsForTask,
  getWeekChecklistSummary,
  formatActionPlanPeriod,
  formatActionPlanStatus,
  getCurrentPlanWeekNo,
  getExecutionOrderLabel,
  getChecklistItemDisplay,
  getActionPlanSummary,
  getChecklistEditPolicy,
  getRecommendedTaskGroups,
} from "./actionPlanHelpers";

function normalizePlanPayload(payload) {
  const plan = payload?.plan;
  if (!plan) return null;

  return {
    ...payload,
    plan: {
      ...plan,
      trackingSeedJson: plan.trackingSeedJson || plan.tracking_seed_json || {},
      tasks: Array.isArray(plan.tasks)
        ? plan.tasks
            .map((task, index) => normalizePlanTaskResponse(task, index))
            .sort((a, b) => a.weekNo - b.weekNo || a.taskOrder - b.taskOrder)
        : [],
    },
  };
}

function buildLatestActionPlanPayload(diagnosis = {}) {
  const firstPlan = Array.isArray(diagnosis.plans) ? diagnosis.plans[0] : null;
  if (!firstPlan) return null;

  return {
    diagnosisId: diagnosis.diagnosisId,
    businessId: diagnosis.businessId,
    diagnosisName:
      diagnosis.diagnosisName || diagnosis.diagnosis_name || "AI 진단 결과",
    startDate: diagnosis.startDate || diagnosis.start_date || "",
    endDate: diagnosis.endDate || diagnosis.end_date || "",
    oneLine: diagnosis.oneLine || diagnosis.one_line || "",
    summary: diagnosis.summary || diagnosis.mainSummary || "",
    metricJson: diagnosis.metricJson || diagnosis.metric_json || null,
    detailJson: diagnosis.detailJson || diagnosis.raw_detail_json || null,
    plan: firstPlan,
  };
}

function ApiPlanDetail({
  payload,
  InfoTable,
  FooterActions,
  go,
  onChecklistToggle,
  updatingKey,
}) {
  const [, setExecutionVersion] = useState(0);
  const normalizedPayload = normalizePlanPayload(payload);
  const plan = normalizedPayload?.plan;
  if (!plan) return null;

  const trackingSeed = plan.trackingSeedJson || {};
  const tasks = plan.tasks || [];
  const weekGroups = getRecommendedTaskGroups(tasks);
  const currentStatus = formatActionPlanStatus(
    plan.status,
    plan.startDate,
    plan.endDate,
  );
  const dailyRoutines = buildDailyRoutinesForPlan(plan, trackingSeed);
  const dailyRoutineIsFallback =
    dailyRoutines.length > 0 &&
    dailyRoutines.every((routine) => routine.isFallback);
  const planStorageId =
    normalizedPayload.storageId ||
    `${normalizedPayload.diagnosisId || "DIAG"}-${plan.planName || "PLAN"}`;
  const isBackendSource = normalizedPayload.source === "backend";
  const currentWeekNo = getCurrentPlanWeekNo(plan.startDate, plan.endDate);
  const currentWeekText = currentWeekNo
    ? `${currentWeekNo}주차 체크 가능`
    : "현재 체크 불가";
  const executionSummary = getActionPlanSummary(
    normalizedPayload,
    getPlanExecutionSummary,
  );

  const handleChecklistToggle = async (taskId, dayNo, nextCompleted) => {
    if (typeof onChecklistToggle === "function" && taskId) {
      await onChecklistToggle(taskId, dayNo, nextCompleted);
      return;
    }

    toggleChecklistCompleted(planStorageId, taskId, dayNo, nextCompleted);
    setExecutionVersion((prev) => prev + 1);
  };

  return (
    <>
      <section className="result-hero plan-history-hero seller-plan-hero">
        <div className="card grow">
          <div className="section-heading-row">
            <div>
              <span className="tag green">{currentStatus}</span>
              <h2>{plan.planName}</h2>
              <p className="muted">
                {plan.planGoal ||
                  "진단 결과를 바탕으로 4주 동안 실행할 계획입니다."}
              </p>
            </div>
            <span className="plan-format-badge">4주 실행 계획</span>
          </div>
          <InfoTable
            rows={[
              ["연결 진단", normalizedPayload.diagnosisName || "AI 진단 결과"],
              [
                "진단 기간",
                formatActionPlanPeriod(
                  normalizedPayload.startDate,
                  normalizedPayload.endDate,
                ),
              ],
              [
                "실행 기간",
                formatActionPlanPeriod(plan.startDate, plan.endDate),
              ],
              [
                "우선 해결할 문제",
                trackingSeed.selectedProblem ||
                  normalizedPayload.oneLine ||
                  "확인 필요",
              ],
            ]}
          />
        </div>
        <div className="score-card">
          <small>실행 체크</small>
          <strong>
            {executionSummary.completed}/{executionSummary.total}
          </strong>
          <span>{executionSummary.progress}% 완료</span>
        </div>
      </section>

      <section className="card seller-plan-context-card">
        <div className="section-heading-row">
          <div>
            <h3>이 계획이 필요한 이유</h3>
            <p className="muted">
              AI가 선택한 문제와 실행 시 기대되는 변화를 사장님이 바로 볼 수
              있게 정리했습니다.
            </p>
          </div>
        </div>
        <div className="seller-plan-context-grid">
          <article>
            <b>선정 이유</b>
            <p>
              {trackingSeed.reasonForSelection ||
                "AI 진단에서 우선 해결할 문제로 선택되었습니다."}
            </p>
          </article>
          <article>
            <b>기대 효과</b>
            <p>
              {trackingSeed.expectedEffect ||
                plan.planGoal ||
                "계획을 실행하면서 손실과 매출 흐름의 변화를 확인합니다."}
            </p>
          </article>
          <article>
            <b>주의 사항</b>
            <p>
              {trackingSeed.caution ||
                "판매 기회를 놓치지 않도록 판매량과 남은 수량을 함께 확인해 주세요."}
            </p>
          </article>
        </div>
      </section>

      <section className="card seller-daily-routine-card">
        <div className="section-heading-row">
          <div>
            <h3>
              {dailyRoutineIsFallback
                ? "매일 운영 기본 루틴"
                : "매일 지켜야 할 루틴"}
            </h3>
            <p className="muted">
              {dailyRoutineIsFallback
                ? "AI가 별도 루틴을 내려주지 않았을 때 사용할 수 있는 기본 운영 기준입니다."
                : "주차와 상관없이 계획 기간 동안 매일 반복하면 좋은 운영 습관입니다."}
            </p>
          </div>
        </div>
        <div className="seller-daily-routine-list">
          {dailyRoutines.length === 0 && (
            <p className="muted">등록된 일일 루틴이 없습니다.</p>
          )}
          {dailyRoutines.map((routine, index) => (
            <article key={`${routine.title}-${index}`}>
              <span>{index + 1}</span>
              <div>
                <b>{routine.title}</b>
                <p>{routine.content}</p>
                {routine.reason && (
                  <small className="seller-daily-routine-reason">
                    왜 필요한가: {routine.reason}
                  </small>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="card api-plan-week-card seller-week-plan-card">
        <div className="section-heading-row">
          <div>
            <h3>4주 실행 계획</h3>
            <p className="muted">
              주차를 펼치면 해당 주차의 일별 실행 계획이 바로 보입니다. 체크는 현재 주차에서만 가능하며, 해당 요일이 된 뒤 수정할 수 있습니다.
            </p>
          </div>
          <span className="tag green">{currentWeekText}</span>
        </div>

        <div className="api-plan-week-list seller-week-plan-list grouped-week-plan-list">
          {weekGroups.map((group) => {
            const firstTask = group.tasks[0];
            const weekNo = Number(
              (firstTask?.weekNo ?? group.title.replace(/\D/g, "")) || 1,
            );
            const weekChecklistSummary = getWeekChecklistSummary(
              group.tasks,
              (task, item, index) => {
                const dayNo = item.dayNo || index + 1;
                return (
                  Boolean(item.isCompleted) ||
                  (!isBackendSource &&
                    isChecklistCompleted(planStorageId, task.taskId, dayNo))
                );
              },
            );

            return (
              <details
                className="api-plan-week-item seller-week-plan-item grouped-week-plan-item"
                key={group.key}
                open={weekNo === 1}
              >
                <summary>
                  <span className="tag green">{group.title}</span>
                  <div>
                    <h4>
                      {group.goal ||
                        firstTask?.taskTitle ||
                        `${group.title} 실행`}
                    </h4>
                    <p>{weekChecklistSummary.text}</p>
                  </div>
                </summary>
                <div className="api-plan-checklist-list grouped-week-task-list clean-week-task-list">
                  <h5>{group.title} 요일별 실행</h5>
                  {group.tasks.map((task, taskIndex) => {
                    const checklistItems = getChecklistItemsForTask(task);

                    return (
                      <article
                        className="grouped-week-task-card week-daily-plan-card"
                        key={task.taskId}
                      >
                        <div className="grouped-week-task-head">
                          <span className="history-task-status execution-order-badge">
                            {getExecutionOrderLabel(
                              task.taskOrder || taskIndex + 1,
                            )}
                          </span>
                          <div>
                            <b>{task.taskTitle}</b>
                            <p>{task.taskContent}</p>
                          </div>
                        </div>
                        <div className="api-plan-checklist-list compact-checklist-list week-daily-plan-list">
                          {checklistItems.map((item, index) => {
                            const dayNo = item.dayNo || index + 1;
                            const editPolicy = getChecklistEditPolicy({
                              planStartDate: plan.startDate,
                              planEndDate: plan.endDate,
                              weekNo,
                              item,
                              itemIndex: index,
                            });
                            const itemLockMessage = editPolicy.message;
                            const checked =
                              Boolean(item.isCompleted) ||
                              (!isBackendSource &&
                                isChecklistCompleted(
                                  planStorageId,
                                  task.taskId,
                                  dayNo,
                                ));
                            const itemKey = `${task.taskId}-${dayNo}`;

                            return (
                              <label
                                className={`api-plan-checklist-item executable ${checked ? "done" : ""} ${editPolicy.editable ? "" : "locked"}`}
                                key={itemKey}
                                title={itemLockMessage || undefined}
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  disabled={
                                    updatingKey === itemKey || !editPolicy.editable
                                  }
                                  onChange={(event) =>
                                    handleChecklistToggle(
                                      task.taskId,
                                      dayNo,
                                      event.target.checked,
                                    )
                                  }
                                />
                                <span className="history-task-status">
                                  {editPolicy.label || `${dayNo}일차`}
                                </span>
                                <div>
                                  {(() => {
                                    const displayItem = getChecklistItemDisplay(
                                      task,
                                      item,
                                    );
                                    return (
                                      <>
                                        <b>{displayItem.title}</b>
                                        {displayItem.content && (
                                          <small>{displayItem.content}</small>
                                        )}
                                        {displayItem.expectedOutput && (
                                          <em>
                                            확인할 내용:{" "}
                                            {displayItem.expectedOutput}
                                          </em>
                                        )}
                                      </>
                                    );
                                  })()}
                                  {itemLockMessage && (
                                    <em className="plan-week-lock-message">
                                      {itemLockMessage}
                                    </em>
                                  )}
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
      </section>

      <FooterActions>
        <button
          className="ghost"
          type="button"
          onClick={() => go("diagnosis-result")}
        >
          진단 결과로 돌아가기
        </button>
      </FooterActions>
    </>
  );
}

export default function PlanDetailScreen({ ctx }) {
  const {
    FooterActions,
    InfoTable,
    Screen,
    go,
    page,
    setCompletedTaskIds,
    setGeneratedPlanConfig,
    setSavedPlan,
    setSelectedTaskIds,
    setTasksGenerated,
  } = ctx;

  const [latestPlanPayload, setLatestPlanPayload] = useState(() =>
    normalizePlanPayload(readJsonStorage(LAST_ACTION_PLAN_STORAGE_KEY, null)),
  );
  const [planLoading, setPlanLoading] = useState(false);
  const [planError, setPlanError] = useState("");
  const [updatingChecklistKey, setUpdatingChecklistKey] = useState("");
  const lastDiagnosisId = useMemo(
    () => readStorage(LAST_DIAGNOSIS_ID_STORAGE_KEY, ""),
    [],
  );
  const hasApiPlan = Boolean(latestPlanPayload?.plan);

  const loadPlanDetailById = useCallback(async (planId) => {
    if (!planId) return null;

    const response = await getPlanDetail(planId);
    const normalized = normalizePlanPayload(
      normalizePlanDetailResponse(response),
    );

    writeJsonStorage(LAST_ACTION_PLAN_STORAGE_KEY, normalized);
    setLatestPlanPayload(normalized);
    return normalized;
  }, []);

  const loadLatestPlan = useCallback(() => {
    if (!lastDiagnosisId) return;
    setPlanLoading(true);
    setPlanError("");

    getDiagnosisResult(lastDiagnosisId)
      .then((response) => {
        const mapped = mapDiagnosisResultResponse(response);
        if (!mapped) {
          console.error(
            "[re:store] invalid diagnosis result response for action plan",
            response,
          );
          setPlanError("최근 진단 결과의 실행계획을 불러오지 못했습니다.");
          return;
        }

        writeStorage(
          LAST_DIAGNOSIS_ID_STORAGE_KEY,
          String(mapped.diagnosisId || lastDiagnosisId),
        );
        writeJsonStorage(LAST_DIAGNOSIS_RESULT_STORAGE_KEY, mapped);
        const nextPayload = buildLatestActionPlanPayload(mapped);
        if (nextPayload) {
          const normalized = upsertActionPlanHistory(
            normalizePlanPayload(nextPayload),
          );
          if (normalized?.plan?.planId) {
            loadPlanDetailById(normalized.plan.planId).catch(() => {
              writeJsonStorage(LAST_ACTION_PLAN_STORAGE_KEY, normalized);
              setLatestPlanPayload(normalized);
            });
          } else {
            writeJsonStorage(LAST_ACTION_PLAN_STORAGE_KEY, normalized);
            setLatestPlanPayload(normalized);
          }
          setGeneratedPlanConfig?.((prevConfig) => ({
            ...prevConfig,
            format: "4주 실행 체크리스트형",
            periodStart: normalized.plan.startDate || prevConfig.periodStart,
            periodEnd: normalized.plan.endDate || prevConfig.periodEnd,
            direction:
              normalized.plan.trackingSeedJson?.selectedProblem ||
              normalized.plan.planGoal ||
              prevConfig.direction,
          }));
          setTasksGenerated?.(true);
          setSavedPlan?.(true);
          setSelectedTaskIds?.(
            (normalized.plan.tasks || []).map((task) => String(task.taskId)),
          );
          setCompletedTaskIds?.([]);
        } else {
          setPlanError("최근 진단 결과에 연결된 실행계획이 없습니다.");
        }
      })
      .catch((error) => {
        console.error("[re:store] latest action plan fetch failed", error);
        setPlanError("최근 진단 결과의 실행계획을 불러오지 못했습니다.");
      })
      .finally(() => setPlanLoading(false));
  }, [
    lastDiagnosisId,
    loadPlanDetailById,
    setCompletedTaskIds,
    setGeneratedPlanConfig,
    setSavedPlan,
    setSelectedTaskIds,
    setTasksGenerated,
  ]);

  const handleChecklistToggle = async (taskId, dayNo, nextCompleted) => {
    const planId = latestPlanPayload?.plan?.planId;
    const itemKey = `${taskId}-${dayNo}`;

    if (!planId || !taskId) {
      toggleChecklistCompleted(
        latestPlanPayload?.storageId || "LOCAL-PLAN",
        taskId,
        dayNo,
        nextCompleted,
      );
      setLatestPlanPayload((prev) => (prev ? { ...prev } : prev));
      return;
    }

    setUpdatingChecklistKey(itemKey);
    setPlanError("");

    try {
      await updatePlanTaskChecklist(taskId, {
        dayNo,
        isCompleted: nextCompleted,
      });
      await loadPlanDetailById(planId);
    } catch (error) {
      console.error("[re:store] plan checklist update failed", error);
      setPlanError(
        "체크 상태를 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.",
      );
    } finally {
      setUpdatingChecklistKey("");
    }
  };

  useEffect(() => {
    if (page !== "plan-detail") return undefined;
    if (hasApiPlan || !lastDiagnosisId) return undefined;

    const timerId = window.setTimeout(() => {
      loadLatestPlan();
    }, 0);

    return () => window.clearTimeout(timerId);
  }, [page, hasApiPlan, lastDiagnosisId, loadLatestPlan]);

  return (
    <>
      {page === "plan-detail" && !hasApiPlan && (
        <Screen
          title="실행 계획 확인"
          subtitle="생성된 실행 계획이 있을 때만 조회할 수 있습니다."
          className="plan-history-detail-screen"
        >
          <section className="empty-state plan-locked-state">
            <span className="tag">계획 없음</span>
            <h3>
              {planLoading
                ? "최근 진단의 실행계획을 확인하는 중입니다."
                : "아직 확정된 실행 계획이 없습니다."}
            </h3>
            <p>
              {planError ||
                "실행계획 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요."}
            </p>
            <FooterActions>
              <button
                className="ghost"
                type="button"
                onClick={() => go("diagnosis-result")}
              >
                진단 결과로 돌아가기
              </button>
            </FooterActions>
          </section>
        </Screen>
      )}

      {page === "plan-detail" && hasApiPlan && (
        <Screen
          title="실행 계획 확인"
          subtitle="AI 진단으로 저장된 4주 실행계획과 요일별 계획을 확인합니다."
          className="plan-history-detail-screen api-plan-detail-screen"
        >
          <ApiPlanDetail
            payload={latestPlanPayload}
            InfoTable={InfoTable}
            FooterActions={FooterActions}
            go={go}
            onChecklistToggle={handleChecklistToggle}
            updatingKey={updatingChecklistKey}
          />
        </Screen>
      )}
    </>
  );
}
