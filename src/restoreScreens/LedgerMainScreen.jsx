const LEDGER_TYPE_META = {
  "매출": { tone: "sales", label: "매출", unit: "원", icon: "payments", amountLabel: "총 매출", countLabel: "매출 건수", avgLabel: "평균 매출", topLabel: "최고 매출일", ratioLabel: "입력 방식" },
  "지출": { tone: "expense", label: "지출", unit: "원", icon: "receipt_long", amountLabel: "총 지출", countLabel: "지출 건수", avgLabel: "평균 지출", topLabel: "가장 큰 지출", ratioLabel: "매출 대비" },
  "손실": { tone: "loss", label: "손실", unit: "원", icon: "inventory", amountLabel: "총 손실", countLabel: "손실 건수", avgLabel: "평균 손실", topLabel: "가장 큰 손실", ratioLabel: "매출 대비" },
};

const formatLedgerWon = (value) => `${Math.round(Number(value || 0)).toLocaleString()}원`;

function buildLedgerTypeStats(type, rows, salesTotal = 0) {
  const total = rows.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const count = rows.length;
  const average = count ? Math.round(total / count) : 0;
  const topRow = rows.reduce((top, item) => Number(item.amount || 0) > Number(top?.amount || 0) ? item : top, null);
  const categoryMap = rows.reduce((map, item) => {
    const key = item.category || "기타";
    map[key] = (map[key] || 0) + Number(item.amount || 0);
    return map;
  }, {});
  const sourceMap = rows.reduce((map, item) => {
    const key = item.source || "직접 입력";
    map[key] = (map[key] || 0) + Number(item.amount || 0);
    return map;
  }, {});
  const categoryBreakdown = Object.entries(categoryMap)
    .map(([name, value]) => ({ name, value, percent: total ? Math.round((value / total) * 100) : 0 }))
    .sort((a, b) => b.value - a.value);
  const sourceBreakdown = Object.entries(sourceMap)
    .map(([name, value]) => ({ name, value, percent: total ? Math.round((value / total) * 100) : 0 }))
    .sort((a, b) => b.value - a.value);
  return {
    type,
    meta: LEDGER_TYPE_META[type],
    total,
    count,
    average,
    topLabel: topRow ? `${topRow.date} · ${topRow.category}` : "조회 내역 없음",
    topAmount: topRow ? Number(topRow.amount || 0) : 0,
    ratio: salesTotal ? Math.round((total / salesTotal) * 1000) / 10 : 0,
    categoryBreakdown,
    sourceBreakdown,
  };
}

function LedgerDetailStatCard({ stats, compact = false }) {
  const breakdown = stats.type === "매출" ? stats.sourceBreakdown : stats.categoryBreakdown;
  return (
    <section className={`card ledger-detail-stat-card ${stats.meta.tone} ${compact ? "compact" : ""}`}>
      <div className="ledger-detail-stat-head">
        <span className="material-symbols-rounded">{stats.meta.icon}</span>
        <div>
          <h3>{stats.meta.label} 상세 통계</h3>
          <p>{stats.meta.label} 내역을 금액, 건수, 평균, 주요 항목 기준으로 확인합니다.</p>
        </div>
      </div>
      <div className="ledger-detail-metrics">
        <div><span>{stats.meta.amountLabel}</span><b>{formatLedgerWon(stats.total)}</b></div>
        <div><span>{stats.meta.countLabel}</span><b>{stats.count}건</b></div>
        <div><span>{stats.meta.avgLabel}</span><b>{formatLedgerWon(stats.average)}</b></div>
        <div><span>{stats.meta.ratioLabel}</span><b>{stats.type === "매출" ? `${breakdown[0]?.name || "입력 없음"}` : `${stats.ratio}%`}</b></div>
      </div>
      <div className="ledger-stat-focus-row">
        <span>{stats.meta.topLabel}</span>
        <b>{stats.topLabel}</b>
        <em>{formatLedgerWon(stats.topAmount)}</em>
      </div>
      <div className="ledger-category-breakdown">
        {(breakdown.length ? breakdown : [{ name: "조회 내역 없음", value: 0, percent: 0 }]).slice(0, 4).map((item) => (
          <div className="ledger-breakdown-row" key={`${stats.type}-${item.name}`}>
            <div className="ledger-breakdown-label"><span>{item.name}</span><b>{formatLedgerWon(item.value)}</b></div>
            <div className="ledger-breakdown-track"><i style={{ width: `${Math.max(item.percent, item.value > 0 ? 8 : 0)}%` }} /></div>
            <small>{item.percent}%</small>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function LedgerMainScreen({ ctx }) {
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


  const ledgerRowsByType = {
    "매출": periodLedgerTransactions.filter((item) => item.type === "매출"),
    "지출": periodLedgerTransactions.filter((item) => item.type === "지출"),
    "손실": periodLedgerTransactions.filter((item) => item.type === "손실"),
  };
  const ledgerDetailedStats = {
    "매출": buildLedgerTypeStats("매출", ledgerRowsByType["매출"], ledgerPeriodTotals.sales),
    "지출": buildLedgerTypeStats("지출", ledgerRowsByType["지출"], ledgerPeriodTotals.sales),
    "손실": buildLedgerTypeStats("손실", ledgerRowsByType["손실"], ledgerPeriodTotals.sales),
  };
  const selectedLedgerTypeStats = ledgerDetailedStats[ledgerTab] || ledgerDetailedStats["매출"];

  return (
    <>
        {page === "ledger-main" && (
          <Screen title="장부 메인" subtitle="기간별 매출, 지출, 손실을 분리해서 조회하고 관리 손익을 확인합니다.">
            <section className="card ledger-filter-bar">
              <input type="date" defaultValue="2026-06-01" />
              <input type="date" defaultValue="2026-06-30" />
              <select><option>전체 거래</option><option>매출</option><option>지출</option></select>
              <select><option>전체 채널</option><option>오프라인</option><option>배달앱</option><option>스마트스토어</option><option>예약 플랫폼</option></select>
              <button className="primary" onClick={() => showMessage("선택한 조건으로 장부를 조회했습니다.")}>조회</button>
            </section>

            <section className="dashboard-kpis">
              <MiniStat label="기간 총 매출" value={`${ledgerPeriodTotals.sales.toLocaleString()}원`} />
              <MiniStat label="기간 총지출" value={`${ledgerPeriodTotals.expense.toLocaleString()}원`} />
              <MiniStat label="기간 총손실" value={`${ledgerPeriodTotals.loss.toLocaleString()}원`} />
              <MiniStat label="관리 손익" value={`${ledgerPeriodTotals.managementProfit.toLocaleString()}원`} />
            </section>

            <section className="ledger-detail-stat-grid">
              <LedgerDetailStatCard stats={ledgerDetailedStats["매출"]} />
              <LedgerDetailStatCard stats={ledgerDetailedStats["지출"]} />
              <LedgerDetailStatCard stats={ledgerDetailedStats["손실"]} />
            </section>

            <div className="grid two">
              <section className="card">
                <div className="section-heading-row simple"><h3>매출 요약</h3></div>
                <div className="ledger-chart">
                  {[62,74,58,82,69,91,76].map((height,index)=><div key={index}><span style={{height:`${height}%`}}/><small>06.{String(index+6).padStart(2,"0")}</small></div>)}
                </div>
                <p className="ledger-summary-line positive-text">이전 기간보다 평균 매출이 8.4% 증가했습니다.</p>
              </section>
              <section className="card">
                <h3>지출 요약</h3>
                <div className="expense-breakdown">
                  {[ ["재료비","2,680,000원",38], ["인건비","1,950,000원",28], ["임대료","1,500,000원",22], ["광고·수수료","790,000원",12] ].map(([name,value,width])=><div key={name}><span>{name}</span><div><i style={{width:`${width}%`}}/></div><b>{value}</b></div>)}
                </div>
                <p className="ledger-summary-line negative-text">광고·수수료 지출이 이전 기간보다 11.7% 증가했습니다.</p>
              </section>
            </div>

            <section className="card">
              <div className="section-heading-row simple"><h3>최근 장부 내역</h3></div>
              <div className="ledger-separated-preview">
                <LedgerPreviewColumn title="매출" rows={latestSalesTransactions} emptyText="조회된 매출 내역이 없습니다." onClick={() => { goLedger("ledger-sales", "매출"); }} />
                <LedgerPreviewColumn title="지출" rows={latestExpenseTransactions} emptyText="조회된 지출 내역이 없습니다." onClick={() => { goLedger("ledger-expense", "지출"); }} />
                <LedgerPreviewColumn title="손실" rows={latestLossTransactions} emptyText="조회된 손실 내역이 없습니다." onClick={() => { goLedger("ledger-loss", "손실"); }} />
              </div>
            </section>
          </Screen>
        )}

        {["ledger-entry", "ledger-sales", "ledger-expense", "ledger-loss"].includes(page) && (
          <Screen title={`${ledgerTab} 입력·내역`} subtitle={`${ledgerTab} 내역만 따로 입력하고 확인합니다. 장부 메인에서는 매출·지출·손실 요약을 함께 볼 수 있습니다.`}>
            {ledgerTab === "매출" && (
              <section className={`card sales-entry-rule-card ${activeBusinessUsesPos ? "pos" : "manual"}`}>
                <div><b>{activeBusiness?.name}</b><p>{activeBusinessUsesPos ? "POS 사용 사업장입니다. 매출 직접 입력은 막고 POS 매출 파일 업로드만 허용합니다." : "POS 미사용 사업장입니다. POS 파일 업로드는 막고 매출 직접 입력만 허용합니다."}</p></div>
                <button className="primary" onClick={activeBusinessUsesPos ? goPosUpload : goSalesInput}>{activeBusinessUsesPos ? "POS 파일 업로드" : "매출 직접 입력"}</button>
              </section>
            )}
            <section className="card ledger-entry-toolbar">
              <div className="ledger-view-modes">
                {["월", "주", "일"].map((mode) => <button key={mode} className={ledgerViewMode === mode ? "active" : ""} onClick={() => setLedgerMode(mode)}>{mode}별</button>)}
              </div>
              <div className="ledger-date-range">
                <input type="date" value={ledgerPeriod.start} onChange={(event) => setLedgerPeriod((prev) => ({ ...prev, start: event.target.value }))} />
                <span>~</span>
                <input type="date" value={ledgerPeriod.end} min={ledgerPeriod.start} onChange={(event) => setLedgerPeriod((prev) => ({ ...prev, end: event.target.value }))} />
                <button className="ghost" onClick={() => showMessage(`${ledgerPeriod.start}부터 ${ledgerPeriod.end}까지 조회했습니다.`)}>조회</button>
              </div>
              <div className="button-row ledger-input-actions">
                {ledgerTab === "매출" && (
                  <button className="primary" onClick={activeBusinessUsesPos ? goPosUpload : goSalesInput}>{activeBusinessUsesPos ? "POS 매출 파일 업로드" : "매출 입력"}</button>
                )}
                {ledgerTab === "지출" && (
                  <button className="primary" onClick={() => go("expense-input")}>지출 입력</button>
                )}
                {ledgerTab === "손실" && (
                  <button className="primary" onClick={() => setWasteModal({ open: true, mode: "create", wasteId: null })}>손실 입력</button>
                )}
              </div>
            </section>

            {ledgerTab === "손실" && (
              <section className="card management-inline-manager">
                <div className="section-heading-row">
                  <div><h3>손실 사유 관리</h3><p className="muted">손실 입력 시 사용할 사유를 추가하고 관리합니다.</p></div>
                  <button className="ghost" onClick={() => setWasteReasonModalOpen(true)}>손실 사유 추가</button>
                </div>
                <div className="chip-row">{wasteReasons.map((reason) => <span className="chip active" key={reason}>{reason}</span>)}</div>
              </section>
            )}

            <section className="dashboard-kpis">
              <MiniStat label="조회 매출" value={`${ledgerPeriodTotals.sales.toLocaleString()}원`} />
              <MiniStat label="조회 지출" value={`${ledgerPeriodTotals.expense.toLocaleString()}원`} />
              <MiniStat label="조회 손실" value={`${ledgerPeriodTotals.loss.toLocaleString()}원`} />
              <MiniStat label="관리 손익" value={`${ledgerPeriodTotals.managementProfit.toLocaleString()}원`} />
            </section>

            <div className="ledger-single-stat-wrap">
              <LedgerDetailStatCard stats={selectedLedgerTypeStats} compact />
            </div>

            <section className="card ledger-entry-card">
              <div className="section-heading-row ledger-list-heading">
                <div>
                  <h3>{ledgerTab} 내역</h3>
                  <p>{ledgerTab} 항목만 조회됩니다.</p>
                </div>
              </div>
              <div className="responsive-data-table">
                <div className="data-row ledger-transaction-row data-head"><span>날짜</span><span>구분</span><span>항목</span><span>금액</span><span>메모</span><span>입력 방식</span><span></span></div>
                {filteredLedgerTransactions.length === 0 ? <div className="empty-management-state">선택한 기간에 조회되는 장부 내역이 없습니다.</div> : filteredLedgerTransactions.map((item) => (
                  <div className="data-row ledger-transaction-row" key={item.id}>
                    <span>{item.date}</span><span><b className={`ledger-type ${item.type === "매출" ? "sales" : item.type === "손실" ? "loss" : "expense"}`}>{item.type}</b></span><span>{item.category}</span><span className={item.type === "매출" ? "positive-text" : "negative-text"}>{item.type === "매출" ? "+" : "-"}{item.amount.toLocaleString()}원</span><span>{item.memo}</span><span className={`source-tag ${item.source?.includes("파일") ? "pos" : "manual"}`}>{item.source}</span><span className="ledger-row-actions">{item.type === "손실" ? <><button className="ghost small" onClick={() => setWasteModal({ open: true, mode: "edit", wasteId: item.entryId })}>수정</button><button className="danger" onClick={() => { if (window.confirm("선택한 손실 내역을 삭제하시겠습니까?")) setWasteHistory((prev) => prev.filter((waste) => waste.id !== item.entryId)); }}>삭제</button></> : <button className="ghost small" onClick={() => { setSelectedLedgerId(item.entryId); go("ledger-detail"); }}>상세</button>}</span>
                  </div>
                ))}
              </div>
            </section>
          </Screen>
        )}

    </>
  );
}
