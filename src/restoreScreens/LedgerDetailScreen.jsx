export default function LedgerDetailScreen({ ctx }) {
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
        {page === "ledger-detail" && (() => {
          const entry = ledgerEntries.find((item)=>item.id===selectedLedgerId) || ledgerEntries[0];
          return (
            <Screen title="장부 상세" subtitle="입력한 매출과 지출 데이터를 상세 조회하고 수정·삭제합니다.">
              <section className="card ledger-detail-summary">
                <div><small>장부 날짜</small><b>{entry?.date || "-"}</b></div>
                <div><small>총 매출</small><b>{(entry?.sales || 0).toLocaleString()}원</b></div>
                <div><small>총지출</small><b>{(entry?.expense || 0).toLocaleString()}원</b></div>
                <div><small>순이익</small><b>{((entry?.sales || 0)-(entry?.expense || 0)).toLocaleString()}원</b></div>
              </section>

              <section className="card">
                <div className="section-heading-row"><h3>매출 상세</h3><div className="button-row"><button className="ghost" onClick={goSalesInput}>수정</button><button className="danger-outline" onClick={()=>showMessage("삭제 사유 입력 후 선택 매출이 삭제됩니다.")}>선택 삭제</button></div></div>
                <div className="ledger-detail-filters"><select><option>전체 판매채널</option><option>오프라인</option><option>배달앱</option></select><select><option>전체 결제수단</option><option>카드</option><option>현금</option></select><input placeholder="상품 또는 카테고리 검색"/></div>
                <AdminSimpleTable rows={[["오프라인","아메리카노","커피","카드","765,000원"],["배달앱","카페라떼","커피","플랫폼 정산","580,000원"],["스마트스토어","원두 500g","상품","카드","500,000원"]]}/>
              </section>

              <section className="card">
                <div className="section-heading-row"><h3>지출 상세</h3><div className="button-row"><button className="ghost" onClick={()=>go("expense-input")}>수정</button><button className="danger-outline" onClick={()=>showMessage("삭제 사유 입력 후 선택 지출이 삭제됩니다.")}>선택 삭제</button></div></div>
                <div className="ledger-detail-filters"><select><option>전체 카테고리</option><option>재료비</option><option>광고비</option></select><select><option>전체 유형</option><option>고정비</option><option>변동비</option></select></div>
                <AdminSimpleTable rows={[["재료비","변동비","원두 및 우유 입고","486,000원"],["광고비","변동비","배달앱 프로모션","150,000원"],["인건비","고정비","일일 인건비","150,000원"]]}/>
              </section>
              <FooterActions><button className="ghost" onClick={()=>goLedger("ledger-sales", "매출")}>매출 입력·내역으로</button><button className="danger-button" onClick={()=>{if(window.confirm("장부 전체를 삭제하면 AI 진단에 혼선이 생길 수 있습니다. 삭제하시겠습니까?")){showMessage("삭제 사유 입력 후 삭제됩니다.")}}}>장부 전체 삭제</button></FooterActions>
            </Screen>
          );
        })()}

    </>
  );
}
