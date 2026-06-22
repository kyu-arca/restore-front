import { useState } from "react";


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
    Accordion, AdminSimpleTable, AdminToolbar, CategoryManager, Chip, DashboardOptionGroup,
    DiagnosisHistoryCards, ExpenseInputForm, FooterActions, HistoryList, InfoTable, LedgerActionTable,
    LedgerPreviewColumn, MetricGrid, MiniStat, Pagination, PlanHistoryList, PlanStepper, PlanWeekAccordions,
    ProductEditor, ReasonManager, SalesInputForm, Screen, SidebarGroup, SidebarSectionLabel, SidebarSubItem,
    StepCards, TaskList, WasteEditor, WeekAssignmentAccordions, WeekSelectionWarnings, WeekTaskAccordions,
    account, accountProfile, activeBusiness, activeBusinessPerformance, activeBusinessUsesPos, activeDiagnosis,
    activeMarketBenchmark, activeMarketGroup, adminBusinessesSeed, adminLoggedIn, adminMembersSeed,
    assignedTasks, assignmentModal, assignmentTaskGroup, assignments, availableTasksForSelectedWeek, benefits,
    benefitsSeed, business, businessListSeed, businessSwitcherOpen, businessVerification, businesses,
    categoryModalOpen, chatPopupOpen, closeAssignmentModal, comparisonStatus, completedTaskIds,
    confirmAssignment, consumeRequestedPage, dashboardCustomizeOpen, dashboardMainOptionLabels,
    dashboardQuickLinkOptions, dashboardQuickLinks, dashboardSummaryCards, dashboardSummaryData,
    dashboardSummaryOptionLabels, dashboardWeeklyTasks, dashboardWidgets, diagnosisConcern,
    diagnosisCustomPeriod, diagnosisHistory, diagnosisPeriod, diagnosisPeriodPreview, diagnosisPurpose,
    diagnosisReady, diagnosisRequested, diagnosisSummary, filteredLedgerTransactions, filteredProducts,
    filteredWasteHistory, formatKoreanCurrency, generatePlanTasks, generatedPlanConfig, getPlanGroups,
    getRecommendedTaskGroups, getTaskGroupForDate, getWeeklyCheckMetric, getWeeklyCompletionCriteria, go,
    goLedger, goPosUpload, goPosUploadGuide, goSalesInput, includeMarketData, integrationHistory, isActiveNav,
    latestExpenseTransactions, latestLossTransactions, latestSalesTransactions, ledgerEntries, ledgerPeriod,
    ledgerPeriodTotals, ledgerTab, ledgerTransactions, ledgerViewMode, logout, marketComparisonInsights,
    marketComparisonRows, marketComparisonSummary, marketData, marketDayComparison, marketFavorite,
    marketInternalMetrics, marketLastQuery, marketLoading, marketPeriod, marketPeriodMonths, marketRadius,
    marketStoreStats, marketSummaryCards, marketTab, marketTimeOpportunity, navItems, newBusinessForm,
    noticePopupOpen, notices, noticesSeed, notificationOpen, notificationSeed, notifications, openAccordion,
    openAssignmentModal, openMenu, openNotification, page, periodLedgerTransactions, planConfig, planHistory,
    productCategories, productCategoryFilter, productKeyword, productModal, productPage, productStatusFilter,
    products, productsSeed, profileMenuOpen, recommendedTasksSeed, refreshMarketAnalysis, removeAssignment,
    resetPlanGeneration, saveDiagnosisResult, savedDiagnosisIds, savedPlan, selectBusiness,
    selectedAdminBusiness, selectedAdminMember, selectedBusinessId, selectedDiagnosisDetail,
    selectedHistoryDiagnosis, selectedLedgerId, selectedPlanHistory, selectedPlanHistoryId, selectedProductId,
    selectedTaskIds, selectedTasks, selectedTradePostId, setAccount, setAdminLoggedIn, setAssignmentModal,
    setAssignments, setBenefits, setBusinessSwitcherOpen, setBusinessVerification, setBusinesses,
    setCategoryModalOpen, setChatPopupOpen, setCompletedTaskIds, setDashboardCustomizeOpen,
    setDashboardQuickLinks, setDashboardSummaryCards, setDashboardWidgets, setDiagnosisConcern,
    setDiagnosisCustomPeriod, setDiagnosisPeriod, setDiagnosisPurpose, setDiagnosisReady, setDiagnosisRequested,
    setGeneratedPlanConfig, setIncludeMarketData, setIntegrationHistory, setLedgerEntries, setLedgerMode,
    setLedgerPeriod, setLedgerTab, setLedgerViewMode, setMarketFavorite, setMarketLastQuery, setMarketLoading,
    setMarketPeriod, setMarketRadius, setMarketTab, setNewBusinessForm, setNoticePopupOpen, setNotices,
    setNotificationOpen, setNotifications, setOpenAccordion, setOpenMenu, setPage, setPlanConfig,
    setProductCategories, setProductCategoryFilter, setProductKeyword, setProductModal, setProductPage,
    setProductStatusFilter, setProducts, setProfileMenuOpen, setSavedDiagnosisIds, setSavedPlan,
    setSelectedAdminBusiness, setSelectedAdminMember, setSelectedBusinessId, setSelectedDiagnosisDetail,
    setSelectedHistoryDiagnosis, setSelectedLedgerId, setSelectedPlanHistoryId, setSelectedProductId,
    setSelectedTaskIds, setSelectedTradePostId, setSidebarOpen, setSubscription, setTargetMarginRate,
    setTasksGenerated, setTermsTab, setTradeApplications, setTradePosts, setWasteEndDate, setWasteHistory,
    setWasteKeyword, setWasteModal, setWastePage, setWasteReasonFilter, setWasteReasonModalOpen, setWasteReasons,
    setWasteStartDate, showMessage, sidebarOpen, signedPercent, signedPoint, subscription, targetMarginRate,
    tasksGenerated, termsTab, toggleComplete, toggleLimitedDashboardSelection, toggleTask, tradeApplications,
    tradePosts, tradePostsSeed, unassignedTasks, unreadNotificationCount, updateTradeApplication,
    verifyBusinessRegistration, wasteEndDate, wasteHistory, wasteHistorySeed, wasteKeyword, wasteModal,
    wastePage, wasteReasonFilter, wasteReasonModalOpen, wasteReasons, wasteStartDate,
  } = ctx;

  const [openDetail, setOpenDetail] = useState(null);
  const openDiagnosisDetail = (title, content) => setOpenDetail({ title, content });

  const diagnosisMetricCards = (activeDiagnosis.metrics || []).slice(0, 4);
  const scoreDetailContent = [
    `${activeDiagnosis.score}점 · ${activeDiagnosis.grade}`,
    activeDiagnosis.scoreDescription,
    activeDiagnosis.scoreCheckSummary ? `확인 필요: ${activeDiagnosis.scoreCheckSummary}` : "",
    activeDiagnosis.details?.["3. 핵심 확인 포인트"] ? `\n핵심 확인 포인트\n${activeDiagnosis.details["3. 핵심 확인 포인트"]}` : "",
    activeDiagnosis.details?.["7. 다음 달까지 볼 1차 확인 지표"] ? `\n다음 확인 지표\n${activeDiagnosis.details["7. 다음 달까지 볼 1차 확인 지표"]}` : "",
  ].filter(Boolean).join("\n");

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
            subtitle={`${activeDiagnosis.period} 데이터를 바탕으로 확인 가능한 항목과 실행 계획 전달 내용을 정리했습니다.`}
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
                <span>{activeDiagnosis.grade}</span>
                <small className="score-note score-preview-line">{activeDiagnosis.scoreDescription}</small>
                <small className="score-note score-preview-line"><b>확인 필요</b>{activeDiagnosis.scoreCheckSummary}</small>
                <small className="score-card-more-hint">핵심 확인 포인트와 다음 확인 지표는 자세히 보기에서 이어서 확인합니다.</small>
              </div>
              <div className="card grow diagnosis-hero-summary-card diagnosis-click-card" role="button" tabIndex={0} onClick={() => openDiagnosisDetail("한줄평", `${activeDiagnosis.oneLine}\n\n${activeDiagnosis.mainSummary}`)}>
                <div className="diagnosis-hero-card-head">
                  <h3>한줄평</h3>
                  <span className="detail-more-badge">상세 내용 있음</span>
                </div>
                <h2>{activeDiagnosis.oneLine}</h2>
                <p>{activeDiagnosis.mainSummary}</p>
              </div>
            </section>

            <MetricGrid metrics={diagnosisMetricCards} />

            <div className="grid two diagnosis-first-stage-grid">
              <DiagnosisDetailCard
                title="데이터로 확인된 내용"
                content={activeDiagnosis.details["2. 데이터로 확인된 내용"]}
                onOpen={openDiagnosisDetail}
              />
              <DiagnosisDetailCard
                title="핵심 확인 포인트"
                content={activeDiagnosis.details["3. 핵심 확인 포인트"]}
                onOpen={openDiagnosisDetail}
              />
            </div>

            <div className="grid two diagnosis-action-grid">
              <DiagnosisDetailCard
                title="AI 추천 1순위 실행"
                content={activeDiagnosis.details["6. AI 추천 1순위 실행"]}
                onOpen={openDiagnosisDetail}
              />
              <DiagnosisDetailCard
                title="실행 계획으로 넘길 항목"
                content={activeDiagnosis.details["8. 2차 실행 계획 입력 데이터"] || activeDiagnosis.details["7. 다음 달까지 볼 1차 확인 지표"]}
                detail={false}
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
