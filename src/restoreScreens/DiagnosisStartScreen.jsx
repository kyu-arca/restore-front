export default function DiagnosisStartScreen({ ctx }) {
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

  const isSeoulBusiness = String(activeBusiness?.address || businesses.find((item) => item.id === selectedBusinessId)?.address || "").includes("서울");

  return (
    <>
        {page === "diagnosis-start" && (
          <Screen
            className="diagnosis-request-screen compact-one-page"
            title="AI 진단 요청"
            subtitle="분석 기간과 고민 내용을 바탕으로 현재 경영 상태를 진단합니다."
          >
            <div className="diagnosis-request-layout">
              <section className="card diagnosis-readiness-card">
                <div className="section-heading-row">
                  <div><small>데이터 확인</small><h3>진단 가능 여부</h3></div>
                  <span className={`readiness-badge ${diagnosisReady ? "ready" : "pending"}`}>{diagnosisReady ? "진단 가능" : "확인 전"}</span>
                </div>
                <p>선택한 기간의 장부와 필수 데이터가 충분한지 확인합니다.</p>
                <InfoTable
                  rows={[
                    ["사업장", businesses.find((item) => item.id === selectedBusinessId)?.name || business.name],
                    ["분석 기간", diagnosisPeriodPreview.period],
                    ["필수 데이터", diagnosisReady ? "충족" : "확인 전"],
                    ["부족 항목", diagnosisReady ? "없음" : "확인 필요"],
                  ]}
                />
                {!diagnosisReady && (
                  <div className="missing-data-actions compact">
                    <b>필수 데이터 입력</b>
                    <button onClick={activeBusinessUsesPos ? goPosUpload : goSalesInput}>{activeBusinessUsesPos ? "POS 매출 파일 업로드" : "매출 입력"}</button>
                    <button onClick={() => go("expense-input")}>지출 입력</button>
                    <button onClick={() => go("product-list")}>상품 원가</button>
                  </div>
                )}
                <button className="primary full-width-button" onClick={() => setDiagnosisReady(true)}>진단 가능 여부 확인</button>
              </section>

              <section className="card diagnosis-condition-card">
                <div className="section-heading-row"><div><small>요청 조건</small><h3>진단 요청 조건</h3></div><span className="tag green">{diagnosisPeriod}</span></div>
                <div className="diagnosis-request-block">
                  <label className="label">분석 기간</label>
                  <div className="chip-row diagnosis-period-chips spacious">
                    {["최근 3개월", "최근 6개월", "최근 12개월", "직접 설정"].map((period) => (
                      <button key={period} className={`chip ${diagnosisPeriod === period ? "active" : ""}`} onClick={() => { setDiagnosisPeriod(period); setDiagnosisReady(false); }}>{period}</button>
                    ))}
                  </div>
                  {diagnosisPeriod === "직접 설정" && (
                    <div className="form-grid compact-date-range">
                      <label>시작일<input type="date" value={diagnosisCustomPeriod.start} onChange={(event) => setDiagnosisCustomPeriod((prev) => ({ ...prev, start: event.target.value }))} /></label>
                      <label>종료일<input type="date" value={diagnosisCustomPeriod.end} min={diagnosisCustomPeriod.start} onChange={(event) => setDiagnosisCustomPeriod((prev) => ({ ...prev, end: event.target.value }))} /></label>
                    </div>
                  )}
                  <div className="diagnosis-period-preview compact readable">
                    <span><small>분석 기간</small><b>{diagnosisPeriodPreview.period}</b></span>
                    <span><small>매출</small><b>{diagnosisPeriodPreview.sales}</b></span>
                    <span><small>지출</small><b>{diagnosisPeriodPreview.expense}</b></span>
                    <span><small>거래</small><b>{diagnosisPeriodPreview.transactions}</b></span>
                  </div>
                </div>
                <div className="diagnosis-request-block">
                  <label className="label">진단 목적</label>
                  <div className="chip-row purpose-chip-row spacious selectable-purpose-row">
                    {["전체", "매출 감소", "순이익 저하", "원가 부담", "재고 낭비"].map((purpose) => (
                      <button
                        key={purpose}
                        type="button"
                        className={`chip ${diagnosisPurpose === purpose ? "active" : ""}`}
                        onClick={() => setDiagnosisPurpose(purpose)}
                      >
                        {purpose}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="diagnosis-request-block">
                  <label className="label">추가 고민</label>
                  <textarea
                    className="diagnosis-note-input"
                    value={diagnosisConcern}
                    onChange={(event) => setDiagnosisConcern(event.target.value)}
                    placeholder="현재 고민이나 확인하고 싶은 내용을 입력하세요. 예: 최근 매출이 줄고 원재료비가 올라 걱정됩니다."
                  />
                </div>
                <label className={`market-diagnosis-toggle ${includeMarketData ? "selected" : ""} ${!isSeoulBusiness ? "disabled" : ""}`}>
                  <input type="checkbox" checked={isSeoulBusiness && includeMarketData} disabled={!isSeoulBusiness} onChange={(event) => setIncludeMarketData(event.target.checked)} />
                  <span><b>상권 데이터 함께 보기</b><small>{isSeoulBusiness ? "서울 지역 사업장 기준 상권 지표를 함께 확인합니다." : "서울 지역 사업장만 사용할 수 있습니다."}</small></span>
                  <em>{!isSeoulBusiness ? "비활성" : includeMarketData ? "포함" : "제외"}</em>
                </label>
              </section>
            </div>

            <FooterActions>
              <button className="ghost" onClick={() => go("dashboard")}>취소</button>
              <button className="primary" disabled={!diagnosisReady} onClick={() => { if (!isSeoulBusiness) setIncludeMarketData(false); setDiagnosisRequested(true); setSelectedHistoryDiagnosis(null); go("diagnosis-result"); }}>AI 진단 요청</button>
            </FooterActions>
          </Screen>
        )}

    </>
  );
}
