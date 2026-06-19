export default function PlanHistoryDetailScreen({ ctx }) {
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
    openAssignmentModal, openMenu, openNotification, page, periodLedgerTransactions, planConfig, planHistory, planOverview,
    productCategories, productCategoryFilter, productKeyword, productModal, productPage, productStatusFilter,
    products, productsSeed, profileMenuOpen, recommendedTasksSeed, refreshMarketAnalysis, removeAssignment,
    resetPlanGeneration, saveDiagnosisResult, savedDiagnosisIds, savedPlan, selectBusiness,
    selectedAdminBusiness, selectedAdminMember, selectedBusinessId, selectedDiagnosisDetail,
    selectedHistoryDiagnosis, selectedLedgerId, selectedPlanHistory, selectedPlanHistoryId, selectedPlanResult, selectedProductId,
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

  return (
    <>
        {page === "plan-history-detail" && (
          <Screen title="계획 이력 상세" subtitle="저장 당시의 계획 조건과 실행 결과를 읽기 전용으로 확인합니다.">
            <section className="result-hero plan-history-hero">
              <div className="card grow">
                <div className="section-heading-row"><div><span className="tag green">{selectedPlanHistory.status}</span><h2>{selectedPlanHistory.title}</h2></div><span className="plan-format-badge">{selectedPlanHistory.format}</span></div>
                <InfoTable rows={[["생성일", selectedPlanHistory.createdAt], ["실행 기간", selectedPlanHistory.period], ["실행 방향", selectedPlanHistory.direction], ["계획 상태", selectedPlanHistory.status]]} />
              </div>
              <div className="score-card"><small>최종 완료율</small><strong>{selectedPlanHistory.progress}%</strong><span>{selectedPlanHistory.status === "진행 중" ? "현재 실행 중" : "저장된 결과"}</span></div>
            </section>

            <div className="grid three plan-history-summary-grid">
              <section className="card"><small>완료한 실행 항목</small><h3>{Math.round(16 * selectedPlanHistory.progress / 100)}개</h3><p>전체 추천 실행 항목 16개 기준</p></section>
              <section className="card"><small>핵심 실행 영역</small><h3>{selectedPlanHistory.direction.replace(" 중심", "")}</h3><p>진단 결과에서 우선순위가 높았던 영역</p></section>
              <section className="card"><small>기록 상태</small><h3>{selectedPlanHistory.status === "진행 중" ? "계속 업데이트 중" : "수정 불가"}</h3><p>과거 계획은 조회용으로 보관됩니다.</p></section>
            </div>

            <section className="card">
              <div className="section-heading-row">
                <div>
                  <h3>실행 전/후 변화 요약</h3>
                  <p className="muted">저장된 계획의 실행 결과를 진단 기준 데이터와 비교해 보여줍니다.</p>
                </div>
                <span className="tag green">{selectedPlanResult.status}</span>
              </div>
              <p className="plan-result-summary-text">{selectedPlanResult.summary}</p>
              <div className="plan-result-metric-list compact">
                {selectedPlanResult.metrics.map((metric) => (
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
                {selectedPlanResult.checks.map((item) => (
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
                  <div key={task.id}><span className={index < Math.round(8 * selectedPlanHistory.progress / 100) ? "history-task-status done" : "history-task-status"}>{index < Math.round(8 * selectedPlanHistory.progress / 100) ? "완료" : selectedPlanHistory.status === "진행 중" ? "진행 예정" : "미완료"}</span><span><b>{task.title}</b><small>{task.description}</small></span><em>{task.category}</em></div>
                ))}
              </div>
            </section>
            <FooterActions>
              <button className="ghost" onClick={() => go("plan-history")}>계획 이력 목록으로</button>
              <button className="ghost" onClick={() => { setSelectedHistoryDiagnosis(diagnosisHistory[0]); go("diagnosis-result"); }}>연결된 진단 보기</button>
              {selectedPlanHistory.status === "진행 중" && <button className="primary" onClick={() => go("plan-detail")}>현재 계획 관리</button>}
            </FooterActions>
          </Screen>
        )}

    </>
  );
}
