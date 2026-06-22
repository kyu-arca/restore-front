export default function DeliveryUploadScreen({ ctx }) {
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

  return (
    <>
        {page === "delivery-upload" && (
          <Screen title="POS 매출 파일 업로드" subtitle="POS 사용 사업장만 엑셀·CSV 파일을 업로드해 매출을 장부에 반영합니다.">
            {activeBusinessUsesPos ? (
              <>
                <section className="card upload-dropzone"><div className="upload-icon">⇧</div><h3>POS 매출 또는 정산 파일을 올려주세요.</h3><p>CSV 또는 XLSX 파일을 선택해 주세요.</p><button className="ghost" onClick={()=>showMessage("POS 매출 파일이 선택되었습니다.")}>파일 선택</button></section>
                <section className="card"><div className="section-heading-row"><h3>추출 데이터 검증</h3><span className="tag green">컬럼 매핑 완료</span></div><AdminSimpleTable rows={[["반영 기간","2025.05.01 ~ 2025.05.07"],["매출액","4,850,000원"],["수수료","582,000원"],["광고비","310,000원"],["오류 행","0건"]]}/><div className="policy-notice"><b>POS 사용 사업장 매출 입력 기준</b><p>이 사업장은 직접 매출 입력을 사용할 수 없습니다. 동일 기간의 파일은 다시 업로드할 수 없고, 오류 행은 제외한 정상 데이터만 장부에 반영합니다.</p></div><button className="primary" onClick={()=>{setIntegrationHistory(prev=>[{id:`SYNC-${prev.length+1}`,type:"POS 매출 파일",source:"POS CSV 업로드",period:"2025.05.01 ~ 2025.05.07",status:"장부 반영 완료",createdAt:"방금 전"},...prev]);showMessage("검증된 POS 매출 데이터가 장부에 반영되었습니다.");go("integration-history")}}>검증 완료 및 장부 반영</button></section>
              </>
            ) : (
              <section className="card route-block-card"><span className="tag">POS 미사용</span><h3>POS 파일 업로드가 비활성화되어 있습니다.</h3><p>{activeBusiness?.name}은 POS를 사용하지 않는 사업장으로 설정되어 있습니다. 매출은 직접 입력 화면에서 등록해 주세요.</p><div className="button-row"><button className="ghost" onClick={() => goLedger("ledger-sales", "매출")}>매출 내역으로</button><button className="primary" onClick={goSalesInput}>매출 직접 입력</button></div></section>
            )}
          </Screen>
        )}

    </>
  );
}
