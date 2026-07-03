import { useCallback, useEffect, useMemo, useState } from "react";
import { readJsonStorage, readStorage, writeJsonStorage, writeStorage } from "../../common/storage";
import { getDiagnosisResult } from "../aiDiagnosis/aiDiagnosisApi";
import { getPlanDetail, updatePlanTaskChecklist } from "./actionPlanApi";
import { normalizePlanDetailResponse } from "./actionPlanApiMapper";
import { LAST_ACTION_PLAN_STORAGE_KEY, LAST_DIAGNOSIS_ID_STORAGE_KEY, LAST_DIAGNOSIS_RESULT_STORAGE_KEY } from "../aiDiagnosis/diagnosisStorage";
import { mapDiagnosisResultResponse } from "../aiDiagnosis/diagnosisResultMapper";
import {
  getPlanExecutionSummary,
  isChecklistCompleted,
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
  if (startDate) return `${startDate} ~`;
  if (endDate) return `~ ${endDate}`;
  return "기간 미확인";
}

function statusLabel(status = "") {
  if (status === "READY") return "진행 예정";
  if (status === "IN_PROGRESS") return "진행 중";
  if (status === "DONE" || status === "COMPLETED") return "완료";
  return status || "진행 예정";
}

function normalizeChecklistItem(item, index = 0) {
  if (item && typeof item === "object") {
    return {
      dayOfWeek: item.dayOfWeek || item.day_of_week || "",
      content: item.content || item.taskDescription || item.task_description || item.taskTitle || item.task_title || "",
      isCompleted: Boolean(item.isCompleted ?? item.is_completed ?? false),
      dayNo: item.dayNo ?? item.day_no ?? index + 1,
      taskTitle: item.taskTitle || item.task_title || "",
      taskDescription: item.taskDescription || item.task_description || "",
      expectedOutput: item.expectedOutput || item.expected_output || "",
      relatedMetric: item.relatedMetric || item.related_metric || "",
      relatedMetricKeys: Array.isArray(item.relatedMetricKeys)
        ? item.relatedMetricKeys
        : Array.isArray(item.related_metric_keys)
          ? item.related_metric_keys
          : [],
    };
  }

  return {
    dayOfWeek: "",
    content: String(item || ""),
    isCompleted: false,
    dayNo: index + 1,
    taskTitle: String(item || ""),
    taskDescription: String(item || ""),
    expectedOutput: "",
    relatedMetric: "",
    relatedMetricKeys: [],
  };
}

function normalizeChecklist(value) {
  if (Array.isArray(value)) return value.map((item, index) => normalizeChecklistItem(item, index));
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) return parsed.map((item, index) => normalizeChecklistItem(item, index));
    } catch {
      return [normalizeChecklistItem(value, 0)];
    }
  }
  return [];
}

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
            .map((task, index) => ({
              ...task,
              taskId: task.taskId || task.task_id || index + 1,
              weekNo: Number(task.weekNo ?? task.week_no ?? index + 1),
              taskOrder: Number(task.taskOrder ?? task.task_order ?? 1),
              category: task.category || "실행",
              taskTitle: task.taskTitle || task.task_title || `${index + 1}주차 실행`,
              taskContent: task.taskContent || task.task_content || "",
              expectedResult: task.expectedResult || task.expected_result || "",
              completionCriteria: task.completionCriteria || task.completion_criteria || "",
              metric: task.metric || "",
              checklistJson: normalizeChecklist(task.checklistJson ?? task.checklist_json),
              executed: Boolean(task.executed),
            }))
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
    diagnosisName: diagnosis.diagnosisName || diagnosis.diagnosis_name || "AI 진단 결과",
    startDate: diagnosis.startDate || diagnosis.start_date || "",
    endDate: diagnosis.endDate || diagnosis.end_date || "",
    oneLine: diagnosis.oneLine || diagnosis.one_line || "",
    summary: diagnosis.summary || diagnosis.mainSummary || "",
    metricJson: diagnosis.metricJson || diagnosis.metric_json || null,
    detailJson: diagnosis.detailJson || diagnosis.raw_detail_json || null,
    plan: firstPlan,
  };
}

function getTrackingMetrics(plan = {}) {
  const seed = plan.trackingSeedJson || {};
  return Array.isArray(seed.trackingMetrics) ? seed.trackingMetrics : [];
}

function buildDailyRoutines(plan = {}, trackingSeed = {}) {
  const source = trackingSeed.dailyRoutines || trackingSeed.daily_routines || plan.dailyRoutines || plan.daily_routines;
  if (Array.isArray(source) && source.length) {
    return source.map((item, index) => ({
      title: item.title || item.routine_title || `운영 루틴 ${index + 1}`,
      content: item.content || item.routine_content || item.description || String(item || ""),
    }));
  }

  const selectedProblem = trackingSeed.selectedProblem || "선정된 문제";
  const metrics = getTrackingMetrics(plan);
  const mainMetric = metrics[0]?.metric_name || metrics[0]?.metricName || "주요 변화";

  return [
    {
      title: "마감 전 기록",
      content: `${selectedProblem}와 관련된 판매량, 남은 수량, 폐기 또는 손실 금액을 마감 전에 간단히 기록합니다.`,
    },
    {
      title: "다음 영업일 준비량 조정",
      content: `오늘 기록한 판매량과 남은 수량을 보고 다음 영업일의 준비량이나 발주량을 한 번 조정합니다.`,
    },
    {
      title: "변화 확인",
      content: `${mainMetric}이 계획한 방향으로 움직이는지 하루 단위로 짧게 확인합니다.`,
    },
  ];
}

function ApiPlanDetail({ payload, InfoTable, FooterActions, go, onChecklistToggle, updatingKey }) {
  const [, setExecutionVersion] = useState(0);
  const normalizedPayload = normalizePlanPayload(payload);
  const plan = normalizedPayload?.plan;
  if (!plan) return null;

  const trackingSeed = plan.trackingSeedJson || {};
  const tasks = plan.tasks || [];
  const weekGroups = getRecommendedTaskGroups(tasks);
  const currentStatus = statusLabel(plan.status);
  const dailyRoutines = buildDailyRoutines(plan, trackingSeed);
  const planStorageId = normalizedPayload.storageId || `${normalizedPayload.diagnosisId || "DIAG"}-${plan.planName || "PLAN"}`;
  const isBackendSource = normalizedPayload.source === "backend";
  const currentWeekNo = getCurrentPlanWeekNo(plan.startDate, plan.endDate);
  const currentWeekText = currentWeekNo ? `${currentWeekNo}주차 체크 가능` : "현재 체크 불가";
  const executionSummary = normalizedPayload.progress
    ? {
        total: Number(normalizedPayload.progress.totalChecklistCount || 0),
        completed: Number(normalizedPayload.progress.completedChecklistCount || 0),
        progress: Number(normalizedPayload.progress.progress || 0),
      }
    : getPlanExecutionSummary(normalizedPayload);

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
              <p className="muted">{plan.planGoal || "진단 결과를 바탕으로 4주 동안 실행할 계획입니다."}</p>
            </div>
            <span className="plan-format-badge">4주 실행 계획</span>
          </div>
          <InfoTable rows={[
            ["연결 진단", normalizedPayload.diagnosisName || "AI 진단 결과"],
            ["진단 기간", formatPeriod(normalizedPayload.startDate, normalizedPayload.endDate)],
            ["실행 기간", formatPeriod(plan.startDate, plan.endDate)],
            ["우선 해결할 문제", trackingSeed.selectedProblem || normalizedPayload.oneLine || "확인 필요"],
          ]} />
        </div>
        <div className="score-card">
          <small>실행 체크</small>
          <strong>{executionSummary.completed}/{executionSummary.total}</strong>
          <span>{executionSummary.progress}% 완료</span>
        </div>
      </section>

      <section className="card seller-plan-context-card">
        <div className="section-heading-row">
          <div>
            <h3>이 계획이 필요한 이유</h3>
            <p className="muted">AI가 선택한 문제와 실행 시 기대되는 변화를 사장님이 바로 볼 수 있게 정리했습니다.</p>
          </div>
        </div>
        <div className="seller-plan-context-grid">
          <article>
            <b>선정 이유</b>
            <p>{trackingSeed.reasonForSelection || "AI 진단에서 우선 해결할 문제로 선택되었습니다."}</p>
          </article>
          <article>
            <b>기대 효과</b>
            <p>{trackingSeed.expectedEffect || plan.planGoal || "계획을 실행하면서 손실과 매출 흐름의 변화를 확인합니다."}</p>
          </article>
          <article>
            <b>주의 사항</b>
            <p>{trackingSeed.caution || "판매 기회를 놓치지 않도록 판매량과 남은 수량을 함께 확인해 주세요."}</p>
          </article>
        </div>
      </section>

      <section className="card seller-daily-routine-card">
        <div className="section-heading-row">
          <div>
            <h3>매일 운영 루틴</h3>
            <p className="muted">주차와 상관없이 한 달 동안 계속 지켜보면 좋은 기본 루틴입니다.</p>
          </div>
        </div>
        <div className="seller-daily-routine-list">
          {dailyRoutines.map((routine, index) => (
            <article key={`${routine.title}-${index}`}>
              <span>{index + 1}</span>
              <div>
                <b>{routine.title}</b>
                <p>{routine.content}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="card api-plan-week-card seller-week-plan-card">
        <div className="section-heading-row">
          <div>
            <h3>4주 실행 계획</h3>
            <p className="muted">각 주차 제목을 눌러 요일별 계획을 확인합니다. 체크는 현재 주차에서만 수정할 수 있습니다.</p>
          </div>
          <span className="tag green">{currentWeekText}</span>
        </div>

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
                                  onChange={(event) => handleChecklistToggle(task.taskId, dayNo, event.target.checked)}
                                />
                                <span className="history-task-status">{item.dayOfWeek || `DAY ${dayNo}`}</span>
                                <div>
                                  <b>{item.taskTitle || item.content || task.taskTitle}</b>
                                  <small>{item.content || task.taskContent}</small>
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
      </section>

      <FooterActions>
        <button className="ghost" type="button" onClick={() => go("diagnosis-result")}>진단 결과로 돌아가기</button>
      </FooterActions>
    </>
  );
}

export default function PlanDetailScreen({ ctx }) {
  const {
    FooterActions,
    InfoTable,
    Screen,
    diagnosisHistory,
    go,
    page,
    planConfig,
    planOverview,
    recommendedTasksSeed,
    savedPlan,
    selectedPlanHistory,
    selectedPlanResult,
    setCompletedTaskIds,
    setGeneratedPlanConfig,
    setSavedPlan,
    setSelectedHistoryDiagnosis,
    setSelectedTaskIds,
    setTasksGenerated,
  } = ctx;

  const [latestPlanPayload, setLatestPlanPayload] = useState(() => normalizePlanPayload(readJsonStorage(LAST_ACTION_PLAN_STORAGE_KEY, null)));
  const [planLoading, setPlanLoading] = useState(false);
  const [planError, setPlanError] = useState("");
  const [updatingChecklistKey, setUpdatingChecklistKey] = useState("");
  const lastDiagnosisId = useMemo(() => readStorage(LAST_DIAGNOSIS_ID_STORAGE_KEY, ""), []);
  const hasApiPlan = Boolean(latestPlanPayload?.plan);

  const loadPlanDetailById = useCallback(async (planId) => {
    if (!planId) return null;

    const response = await getPlanDetail(planId);
    const normalized = normalizePlanPayload(normalizePlanDetailResponse(response));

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
        writeStorage(LAST_DIAGNOSIS_ID_STORAGE_KEY, String(mapped.diagnosisId || lastDiagnosisId));
        writeJsonStorage(LAST_DIAGNOSIS_RESULT_STORAGE_KEY, mapped);
        const nextPayload = buildLatestActionPlanPayload(mapped);
        if (nextPayload) {
          const normalized = upsertActionPlanHistory(normalizePlanPayload(nextPayload));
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
            direction: normalized.plan.trackingSeedJson?.selectedProblem || normalized.plan.planGoal || prevConfig.direction,
          }));
          setTasksGenerated?.(true);
          setSavedPlan?.(true);
          setSelectedTaskIds?.((normalized.plan.tasks || []).map((task) => String(task.taskId)));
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
      toggleChecklistCompleted(latestPlanPayload?.storageId || "LOCAL-PLAN", taskId, dayNo, nextCompleted);
      setLatestPlanPayload((prev) => prev ? { ...prev } : prev);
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
      setPlanError("체크 상태를 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.");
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

  const planRecord = selectedPlanHistory || {
    title: planOverview?.title || "매출 회복 집중 실행 계획",
    createdAt: "2026.06.02",
    period: `${planConfig.periodStart} ~ ${planConfig.periodEnd}`,
    direction: planConfig.direction || "손실 확인 중심",
    format: "4주 실행 체크리스트형",
    status: "진행 중",
    progress: 0,
  };
  const result = selectedPlanResult || {
    status: "진행 중",
    summary: "확정된 실행 계획을 기준으로 주요 실행 항목과 진행 상태를 확인합니다.",
    metrics: [],
    checks: [],
  };

  return (
    <>
        {page === "plan-detail" && !savedPlan && !hasApiPlan && (
          <Screen title="실행 계획 확인" subtitle="생성된 실행 계획이 있을 때만 조회할 수 있습니다." className="plan-history-detail-screen">
            <section className="empty-state plan-locked-state">
              <span className="tag">계획 없음</span>
              <h3>{planLoading ? "최근 진단의 실행계획을 확인하는 중입니다." : "아직 확정된 실행 계획이 없습니다."}</h3>
              <p>{planError || "AI 진단 결과를 바탕으로 생성된 실행계획이 있으면 이 화면에서 상세 내용을 확인할 수 있습니다."}</p>
              <FooterActions>
                <button className="ghost" type="button" onClick={() => go("diagnosis-result")}>진단 결과로 돌아가기</button>
              </FooterActions>
            </section>
          </Screen>
        )}

        {page === "plan-detail" && hasApiPlan && (
          <Screen title="실행 계획 확인" subtitle="AI 진단으로 저장된 4주 실행계획과 요일별 계획을 확인합니다." className="plan-history-detail-screen api-plan-detail-screen">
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

        {page === "plan-detail" && !hasApiPlan && savedPlan && (
          <Screen title="실행 계획 확인" subtitle="저장된 실행 계획을 확인합니다." className="plan-history-detail-screen">
            <section className="result-hero plan-history-hero">
              <div className="card grow">
                <div className="section-heading-row"><div><span className="tag green">{planRecord.status}</span><h2>{planRecord.title}</h2></div><span className="plan-format-badge">{planRecord.format}</span></div>
                <InfoTable rows={[["생성일", planRecord.createdAt], ["실행 기간", planRecord.period], ["실행 방향", planRecord.direction], ["계획 상태", planRecord.status]]} />
              </div>
              <div className="score-card"><small>최종 완료율</small><strong>{planRecord.progress}%</strong><span>{planRecord.status === "진행 중" ? "현재 실행 중" : "저장된 결과"}</span></div>
            </section>

            <div className="grid three plan-history-summary-grid">
              <section className="card"><small>완료한 실행 항목</small><h3>{Math.round(16 * planRecord.progress / 100)}개</h3><p>전체 추천 실행 항목 16개 기준</p></section>
              <section className="card"><small>핵심 실행 영역</small><h3>{String(planRecord.direction || "").replace(" 중심", "")}</h3><p>진단 결과에서 우선순위가 높았던 영역</p></section>
              <section className="card"><small>기록 상태</small><h3>{planRecord.status === "진행 중" ? "계속 업데이트 중" : "수정 불가"}</h3><p>확정된 계획은 상세 조회 기준으로 보관됩니다.</p></section>
            </div>

            <section className="card">
              <div className="section-heading-row">
                <div>
                  <h3>실행 전/후 변화 요약</h3>
                  <p className="muted">저장된 계획의 실행 결과를 진단 기준 데이터와 비교해 보여줍니다.</p>
                </div>
                <span className="tag green">{result.status}</span>
              </div>
              <p className="plan-result-summary-text">{result.summary}</p>
              <div className="plan-result-metric-list compact">
                {(result.metrics || []).map((metric) => (
                  <div className={`plan-result-metric ${metric.tone}`} key={metric.label}>
                    <div>
                      <b>{metric.label}</b>
                      <small>{metric.note}</small>
                    </div>
                    <span><small>진단 당시</small><strong>{metric.before}</strong></span>
                    <span><small>실행 후</small><strong>{metric.after}</strong></span>
                    <em>{metric.change}</em>
                  </div>
                ))}
              </div>
            </section>

            <section className="card">
              <h3>확인 항목별 변화</h3>
              <div className="plan-result-check-grid">
                {(result.checks || []).map((item) => (
                  <article key={item.title}>
                    <span className="tag green">{item.result}</span>
                    <h4>{item.title}</h4>
                    <p><b>진단 당시</b>{item.before}</p>
                    <p><b>실행 후</b>{item.after}</p>
                  </article>
                ))}
              </div>
            </section>

            <section className="card">
              <h3>계획에 포함된 주요 실행 항목</h3>
              <div className="history-task-list">
                {recommendedTasksSeed.slice(0, 8).map((task, index) => (
                  <div key={task.id}><span className={index < Math.round(8 * planRecord.progress / 100) ? "history-task-status done" : "history-task-status"}>{index < Math.round(8 * planRecord.progress / 100) ? "완료" : planRecord.status === "진행 중" ? "진행 예정" : "미완료"}</span><span><b>{task.title}</b><small>{task.description}</small></span><em>{task.category}</em></div>
                ))}
              </div>
            </section>

            <FooterActions>
              <button className="ghost" onClick={() => go("plan-history")}>계획 이력 조회로</button>
              <button
                className="ghost"
                onClick={() => {
                  if (latestPlanPayload?.diagnosisId) {
                    setSelectedHistoryDiagnosis?.({
                      diagnosisId: latestPlanPayload.diagnosisId,
                      businessId: latestPlanPayload.businessId,
                      diagnosisName: latestPlanPayload.diagnosisName,
                      status: "COMPLETED",
                    });
                    go("diagnosis-result");
                    return;
                  }
                  go("diagnosis-history");
                }}
              >
                연결된 진단 보기
              </button>
            </FooterActions>
          </Screen>
        )}

    </>
  );
}
