import DiagnosisStartScreen from "../aiDiagnosis/AiDiagnosisStartPage";
import DiagnosisHistoryScreen from "../aiDiagnosis/AiDiagnosisHistoryPage";
import DiagnosisResultScreen from "../aiDiagnosis/AiDiagnosisResultPage";
import DiagnosisLoadingScreen from "../aiDiagnosis/AiDiagnosisLoadingPage";
import PlanGenerateScreen from "../actionPlan/ActionPlanGeneratePage";
import PlanAssignScreen from "../actionPlan/ActionPlanAssignPage";
import PlanPreviewScreen from "../actionPlan/ActionPlanPreviewPage";
import PlanDetailScreen from "../actionPlan/ActionPlanDetailPage";
import PlanResultScreen from "../actionPlan/ActionPlanResultPage";
import PlanHistoryScreen from "../actionPlan/ActionPlanHistoryPage";
import PlanHistoryDetailScreen from "../actionPlan/ActionPlanHistoryDetailPage";
import PerformancePage from "../performance/PerformancePage";
import PerformanceLoadingPage from "../performance/PerformanceLoadingPage";
import PerformanceHistoryPage from "../performance/PerformanceHistoryPage";
import PerformanceDetailPage from "../performance/PerformanceDetailPage";
import PerformanceResultPage from "../performance/PerformanceResultPage";
import MarketScreen from "../market/MarketPage";
import MarketHistoryScreen from "../market/MarketHistoryPage";
import MarketDetailScreen from "../market/MarketDetailPage";
import DashboardScreen from "../dashboard/DashboardPage";
import AccountProfileScreen from "../mypage/MyPageProfilePage";
import AccountWithdrawScreen from "../mypage/MyPageWithdrawPage";
import BusinessListScreen from "../business/BusinessListPage";
import BusinessRegisterScreen from "../business/BusinessRegisterPage";
import BusinessDetailScreen from "../business/BusinessDetailPage";
import LedgerMainScreen from "../ledger/LedgerMainPage";
import SalesLedgerSection from "../ledger/SalesLedgerSection";
import ExpenseLedgerSection from "../ledger/ExpenseLedgerSection";
import LossLedgerSection from "../ledger/LossLedgerSection";
import SalesInputScreen from "../ledger/SalesInputPage";
import ExpenseInputScreen from "../ledger/ExpenseInputPage";
import LossInputScreen from "../ledger/LossInputPage";
// import LedgerDetailScreen from "../ledger/LedgerDetailPage";
import LedgerFactorsDetailPage from "../ledger/LedgerFactorsDetail";
import PointManagementScreen from "../point/PointManagementPage";
import MyPostsScreen from "../../community/posts/MyPostsPage";
// import ProductListScreen from "../product/ProductListPage";
// import ProductRegisterScreen from "../product/ProductRegisterPage";
// import ProductDetailScreen from "../product/ProductDetailPage";
// import ProductCategoryScreen from "../product/ProductCategoryPage";
import ProductListScreen from "../product/ProductPage";
import ProductMarginScreen from "../product/ProductMarginPage";
import WasteListScreen from "../disposal/DisposalListPage";
import WasteRegisterScreen from "../disposal/DisposalRegisterPage";
import WasteStatsScreen from "../disposal/DisposalStatsPage";
import NotificationListScreen from "../notification/NotificationListPage";
import AdminLoginScreen from "../../admin/auth/AdminLoginPage";
import AdminDashboardScreen from "../../admin/dashboard/AdminDashboardPage";
import AdminMembersScreen from "../../admin/members/AdminMembersPage";
import AdminMemberDetailScreen from "../../admin/members/AdminMemberDetailPage";
import AdminBusinessesScreen from "../../admin/businesses/AdminBusinessesPage";
import AdminBusinessDetailScreen from "../../admin/businesses/AdminBusinessDetailPage";
import AdminDiagnosesScreen from "../../admin/diagnosis/AdminDiagnosesPage";
import AdminNoticesScreen from "../../admin/notice/AdminNoticesPage";
import AdminBenefitsScreen from "../../admin/benefit/AdminBenefitsPage";
import AdminBoardScreen from "../../admin/community/AdminBoardPage";
import SalesMappingReviewScreen from "../ledger/LedgerFileInput";

export default function OwnerWorkspaceScreens({
  screenContext,
  page,
  navItems,
}) {
  const { Screen } = screenContext;

  // switch문을 사용하여 현재 'page' 상태값에 매칭되는 딱 하나의 화면만 return 하도록 제어합니다.
  switch (page) {
    case "dashboard":
      return <DashboardScreen ctx={screenContext} />;

    case "ledger-main":
    case "ledger-entry":
      return <LedgerMainScreen ctx={screenContext} />;

    case "ledger-sales":
      return (
        <Screen
          title="매출 입력 및 내역"
          subtitle="기간별 매출을 조회하고 관리합니다."
        >
          <SalesLedgerSection
            ctx={screenContext}
            businessId={screenContext.selectedBusinessId}
          />
        </Screen>
      );

    case "ledger-expense":
      return (
        <Screen
          title="지출 입력 및 내역"
          subtitle="기간별 지출을 조회하고 관리합니다."
        >
          <ExpenseLedgerSection
            ctx={screenContext}
            businessId={screenContext.selectedBusinessId}
          />
        </Screen>
      );

    case "ledger-loss":
      return (
        <Screen
          title="손실 입력 및 내역"
          subtitle="기간별 손실을 조회하고 관리합니다."
        >
          <LossLedgerSection
            ctx={screenContext}
            businessId={screenContext.selectedBusinessId}
          />
        </Screen>
      );

    case "sales-input":
      return <SalesInputScreen ctx={screenContext} />;

    case "sales-mapping-review":
      return <SalesMappingReviewScreen ctx={screenContext} />;

    case "expense-input":
      return <ExpenseInputScreen ctx={screenContext} />;

    case "loss-input":
      return <LossInputScreen ctx={screenContext} />;

    // case "ledger-detail":
    //   return <LedgerDetailScreen ctx={screenContext} />;

    case "ledger-factor-detail": {
      const contextForFactors = {
        ...screenContext,
        factor: screenContext.factor,
      };
      return <LedgerFactorsDetailPage ctx={contextForFactors} />;
    }

    // AI 진단 및 실행 계획
    case "diagnosis-start":
      return <DiagnosisStartScreen ctx={screenContext} />;
    case "diagnosis-history":
      return <DiagnosisHistoryScreen ctx={screenContext} />;
    case "diagnosis-result":
    case "diagnosis-history-detail":
      return <DiagnosisResultScreen ctx={screenContext} />;
    case "diagnosis-loading":
      return <DiagnosisLoadingScreen ctx={screenContext} />;
    case "plan-generate":
      return <PlanGenerateScreen ctx={screenContext} />;
    case "plan-assign":
      return <PlanAssignScreen ctx={screenContext} />;
    case "plan-preview":
      return <PlanPreviewScreen ctx={screenContext} />;
    case "plan-detail":
      return <PlanDetailScreen ctx={screenContext} />;
    case "plan-result":
      return <PlanResultScreen ctx={screenContext} />;
    case "plan-history":
      return <PlanHistoryScreen ctx={screenContext} />;
    case "plan-history-detail":
      return <PlanHistoryDetailScreen ctx={screenContext} />;

    // 성과 확인
    case "performance":
      return <PerformancePage ctx={screenContext} />;
    case "performance-loading":
      return <PerformanceLoadingPage ctx={screenContext} />;
    case "performance-result":
      return <PerformanceResultPage ctx={screenContext} />;
    case "performance-history":
      return <PerformanceHistoryPage ctx={screenContext} />;
    case "performance-detail":
    case "performance-history-detail":
      return <PerformanceDetailPage ctx={screenContext} />;

    // 마켓 및 마이페이지 / 사업장관리
    case "market":
      return <MarketScreen ctx={screenContext} />;
    case "market-history":
      return <MarketHistoryScreen ctx={screenContext} />;
    case "market-detail":
      return <MarketDetailScreen ctx={screenContext} />;
    case "account-profile":
      return <AccountProfileScreen ctx={screenContext} />;
    case "account-withdraw":
      return <AccountWithdrawScreen ctx={screenContext} />;
    case "business-list":
      return <BusinessListScreen ctx={screenContext} />;
    case "business-register":
      return <BusinessRegisterScreen ctx={screenContext} />;
    case "business-detail":
      return <BusinessDetailScreen ctx={screenContext} />;

    // 포인트 및 커뮤니티 / 상품 / 폐기
    case "points":
      return <PointManagementScreen ctx={screenContext} />;
    case "notifications":
      return <NotificationListScreen ctx={screenContext} />;
    case "subscription-detail":
      return (
        <Screen
          title="구독 관리"
          subtitle="현재 결제 관리는 포인트 충전 방식으로 운영됩니다."
        >
          <section className="empty-state">
            <h3>구독 관리 화면</h3>
            <p>
              구독 방식 대신 포인트를 충전하고 AI 진단 이용 시 차감하는
              구조입니다.
            </p>
            <button
              className="primary"
              type="button"
              onClick={() => screenContext.go("points")}
            >
              포인트 관리로 이동
            </button>
          </section>
        </Screen>
      );
    case "my-posts":
      return <MyPostsScreen ctx={screenContext} />;
    // case "product-list":
    //   return <ProductListScreen ctx={screenContext} />;
    // case "product-register":
    //   return <ProductRegisterScreen ctx={screenContext} />;
    // case "product-detail":
    //   return <ProductDetailScreen ctx={screenContext} />;
    // case "product-category":
    //   return <ProductCategoryScreen ctx={screenContext} />;
    case "product-list":
    case "product-register":
    case "product-detail":
    case "product-category":
      return <ProductListScreen ctx={screenContext} />;
    case "product-margin":
      return <ProductMarginScreen ctx={screenContext} />;
    case "waste-list":
      return <WasteListScreen ctx={screenContext} />;
    case "waste-register":
      return <WasteRegisterScreen ctx={screenContext} />;
    case "waste-stats":
      return <WasteStatsScreen ctx={screenContext} />;

    // 어드민 전용 페이지 라우팅 분기
    case "admin-login":
      return <AdminLoginScreen ctx={screenContext} />;
    case "admin-dashboard":
      return <AdminDashboardScreen ctx={screenContext} />;
    case "admin-members":
      return <AdminMembersScreen ctx={screenContext} />;
    case "admin-member-detail":
      return <AdminMemberDetailScreen ctx={screenContext} />;
    case "admin-businesses":
      return <AdminBusinessesScreen ctx={screenContext} />;
    case "admin-business-detail":
      return <AdminBusinessDetailScreen ctx={screenContext} />;
    case "admin-diagnoses":
      return <AdminDiagnosesScreen ctx={screenContext} />;

    case "admin-notices":
    case "notices":
    case "adminNotices":
      return <AdminNoticesScreen ctx={screenContext} />;

    case "admin-benefits":
      return <AdminBenefitsScreen ctx={screenContext} />;
    case "admin-board":
      return <AdminBoardScreen ctx={screenContext} />;

    // 예외 처리 및 준비 중 화면
    case "ledger":
    case "settings":
      return (
        <Screen
          title="연결 준비 화면"
          subtitle="아직 세부 화면이 연결되지 않은 메뉴입니다."
        >
          <section className="empty-state">
            <h3>
              {navItems.find((item) => item[0] === page)?.[1] || "준비중"} 화면
            </h3>
            <p>
              현재 선택한 메뉴는 화면 연결을 준비 중입니다. 필요한 기능부터
              순서대로 추가할 수 있습니다.
            </p>
          </section>
        </Screen>
      );

    // switch문에 매칭되지 않는 엉뚱한 page 값이 들어왔을 때 기본 화면 처리
    default:
      return <DashboardScreen ctx={screenContext} />;
  }
}
