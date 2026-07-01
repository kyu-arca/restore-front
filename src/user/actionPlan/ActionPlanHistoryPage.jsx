import { useEffect, useMemo, useState } from "react";
import { readJsonStorage, writeJsonStorage } from "../../common/storage";
import { LAST_ACTION_PLAN_STORAGE_KEY } from "../aiDiagnosis/diagnosisStorage";
import { getPlans } from "./actionPlanApi";
import { normalizePlanListResponse } from "./actionPlanApiMapper";
import {
  getPlanExecutionSummary,
  readActionPlanHistory,
  upsertActionPlanHistory,
  writeSelectedActionPlanHistory,
} from "./actionPlanExecutionStorage";

const PAGE_SIZE = 5;

function toNumericBusinessId(...values) {
  for (const value of values) {
    const directNumber = Number(value);
    if (Number.isFinite(directNumber) && directNumber > 0) return directNumber;

    const matched = String(value || "").match(/\d+/);
    const parsed = Number(matched?.[0]);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }

  return 1;
}

function statusText(status = "") {
  if (status === "READY") return "진행 예정";
  if (status === "IN_PROGRESS") return "진행 중";
  if (status === "DONE" || status === "COMPLETED") return "완료";
  return status || "진행 예정";
}

function countChecklistItems(plan = {}) {
  return (plan.tasks || []).reduce((sum, task) => sum + (task.checklistJson?.length || task.checklist_json?.length || 0), 0);
}

function normalizeLocalHistoryItem(payload = {}, index = 0) {
  const normalized = upsertActionPlanHistory(payload);
  const plan = normalized.plan || {};
  const summary = getPlanExecutionSummary(normalized);

  return {
    ...normalized,
    listId: normalized.storageId || `LOCAL-PLAN-${index}`,
    planId: plan.planId || normalized.planId || "",
    title: plan.planName || "AI 실행계획",
    goal: plan.planGoal || "진단 결과를 바탕으로 실행할 계획입니다.",
    period: plan.startDate && plan.endDate ? `${plan.startDate} ~ ${plan.endDate}` : "기간 미확인",
    status: statusText(plan.status),
    taskCount: (plan.tasks || []).length,
    checklistCount: countChecklistItems(plan),
    completedCount: summary.completed,
    progress: summary.progress,
    diagnosisName: normalized.diagnosisName || "연결 진단",
    source: "local",
  };
}

function PlanHistoryCard({ item, onOpen }) {
  return (
    <article className="seller-history-card plan-execution-history-card">
      <div className="seller-history-card-main">
        <div className="seller-history-card-title-row">
          <div>
            <span className="tag green">{statusText(item.status)}</span>
            <span className="tag">체크 {item.completedCount}/{item.checklistCount}</span>
          </div>
          <small>{item.source === "backend" ? "백엔드 저장 계획" : "임시 저장 계획"}</small>
        </div>

        <h3>{item.title}</h3>
        <p>{item.goal}</p>

        <div className="seller-history-meta-list">
          <span><b>실행 기간</b><em>{item.period}</em></span>
          <span><b>연결 진단</b><em>{item.diagnosisName}</em></span>
          <span><b>주차/요일별 계획</b><em>{item.taskCount}주 · {item.checklistCount}개</em></span>
        </div>

        <div className="plan-history-progress">
          <span style={{ width: `${item.progress}%` }} />
        </div>
      </div>

      <div className="seller-history-card-side">
        <small>실행 완료율</small>
        <strong>{item.progress}%</strong>
        <button type="button" className="primary small" onClick={() => onOpen(item)}>상세 보기</button>
      </div>
    </article>
  );
}

export default function PlanHistoryScreen({ ctx }) {
  const {
    Screen,
    activeBusiness,
    business,
    go,
    page,
    selectedBusinessId,
  } = ctx;

  const [searchInput, setSearchInput] = useState("");
  const [keyword, setKeyword] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const businessId = toNumericBusinessId(
    activeBusiness?.businessId,
    activeBusiness?.id,
    business?.businessId,
    business?.id,
    selectedBusinessId
  );

  const loadPlans = async () => {
    setLoading(true);
    setErrorMessage("");

    try {
      const response = await getPlans({ businessId });
      const nextPlans = Array.isArray(response)
        ? response.map(normalizePlanListResponse)
        : [];
      setPlans(nextPlans);
    } catch (error) {
      console.error("[re:store] plan history fetch failed", error);
      setErrorMessage("백엔드 계획 이력을 불러오지 못해 임시 저장된 계획을 표시합니다.");

      const latest = readJsonStorage(LAST_ACTION_PLAN_STORAGE_KEY, null);
      if (latest?.plan) upsertActionPlanHistory(latest);

      setPlans(readActionPlanHistory().map(normalizeLocalHistoryItem));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (page !== "plan-history") return;
    loadPlans();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, businessId]);

  const handleSearch = () => {
    setKeyword(searchInput.trim());
    setCurrentPage(1);
  };

  const handleReset = () => {
    setSearchInput("");
    setKeyword("");
    setCurrentPage(1);
  };

  const items = useMemo(() => {
    const lowered = keyword.trim().toLowerCase();
    if (!lowered) return plans;

    return plans.filter((item) => [item.title, item.goal, item.period, item.diagnosisName]
      .some((value) => String(value || "").toLowerCase().includes(lowered)));
  }, [keyword, plans]);

  const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const pagedItems = items.slice((safeCurrentPage - 1) * PAGE_SIZE, safeCurrentPage * PAGE_SIZE);

  const totalChecklist = items.reduce((sum, item) => sum + item.checklistCount, 0);
  const completedChecklist = items.reduce((sum, item) => sum + item.completedCount, 0);

  const openPlan = (item) => {
    writeSelectedActionPlanHistory(item);
    if (item.plan) writeJsonStorage(LAST_ACTION_PLAN_STORAGE_KEY, item);
    go("plan-history-detail");
  };

  if (page !== "plan-history") return null;

  return (
    <Screen title="계획 이력 조회" subtitle="이전에 생성한 실행계획과 요일별 실행 체크 상태를 확인합니다." className="seller-history-screen">
      <section className="history-intro seller-history-intro">
        <div>
          <span className="tag green">저장된 실행계획</span>
          <h2>이전 계획과 현재 계획을 함께 확인하세요.</h2>
          <p>계획별로 어떤 요일별 계획을 실행했는지 체크 상태까지 볼 수 있습니다.</p>
        </div>
        <button className="primary" type="button" onClick={() => go("diagnosis-start")}>새 진단 시작</button>
      </section>

      <section className="dashboard-kpis seller-history-kpis">
        <article className="mini-stat"><small>전체 계획</small><b>{items.length}개</b></article>
        <article className="mini-stat"><small>요일별 계획</small><b>{totalChecklist}개</b></article>
        <article className="mini-stat"><small>완료 체크</small><b>{completedChecklist}개</b></article>
        <article className="mini-stat"><small>평균 완료율</small><b>{totalChecklist ? Math.round((completedChecklist / totalChecklist) * 100) : 0}%</b></article>
      </section>

      <section className="card history-toolbar seller-history-toolbar fixed">
        <input
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") handleSearch();
          }}
          placeholder="계획명, 연결 진단, 실행 기간 검색"
        />
        <button className="primary" type="button" onClick={handleSearch}>검색</button>
        <button className="ghost" type="button" onClick={handleReset}>초기화</button>
      </section>

      {errorMessage && <p className="form-error-message">{errorMessage}</p>}

      <section className="card seller-history-list-card">
        <div className="history-list-header">
          <b>계획 이력 {items.length}건</b>
          <span>{keyword ? `검색어: ${keyword}` : "최근 저장 계획 우선"}</span>
        </div>
        <div className="seller-history-card-list">
          {items.length ? pagedItems.map((item) => <PlanHistoryCard item={item} key={item.listId} onOpen={openPlan} />) : (
            <section className="empty-state inline">
              <h3>조회된 실행계획이 없습니다.</h3>
              <p>검색어를 바꾸거나 새 진단을 진행해 실행계획을 생성해 주세요.</p>
            </section>
          )}
        </div>

        {items.length > PAGE_SIZE && (
          <div className="seller-history-pagination">
            <button
              className="ghost"
              type="button"
              disabled={safeCurrentPage <= 1}
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
            >
              이전
            </button>
            <span>{safeCurrentPage} / {totalPages}</span>
            <button
              className="ghost"
              type="button"
              disabled={safeCurrentPage >= totalPages}
              onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
            >
              다음
            </button>
          </div>
        )}
      </section>
    </Screen>
  );
}
