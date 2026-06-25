import DiagnosisStartScreen from "../aiDiagnosis/AiDiagnosisStartPage";
import DiagnosisHistoryScreen from "../aiDiagnosis/AiDiagnosisHistoryPage";
import DiagnosisResultScreen from "../aiDiagnosis/AiDiagnosisResultPage";
import PlanGenerateScreen from "../actionPlan/ActionPlanGeneratePage";
import PlanAssignScreen from "../actionPlan/ActionPlanAssignPage";
import PlanPreviewScreen from "../actionPlan/ActionPlanPreviewPage";
import PlanDetailScreen from "../actionPlan/ActionPlanDetailPage";
import PlanResultScreen from "../actionPlan/ActionPlanResultPage";
import PlanHistoryScreen from "../actionPlan/ActionPlanHistoryPage";
import PlanHistoryDetailScreen from "../actionPlan/ActionPlanHistoryDetailPage";
import PerformancePage from "../performance/PerformancePage";
import PerformanceHistoryPage from "../performance/PerformanceHistoryPage";
import PerformanceDetailPage from "../performance/PerformanceDetailPage";
import PerformanceResultPage from "../performance/PerformanceResultPage";
import MarketScreen from "../market/MarketPage";
import MarketHistoryScreen from "../market/MarketHistoryPage";
import DashboardScreen from "../dashboard/DashboardPage";
import AccountProfileScreen from "../mypage/MyPageProfilePage";
import AccountWithdrawScreen from "../mypage/MyPageWithdrawPage";
import BusinessListScreen from "../business/BusinessListPage";
import BusinessRegisterScreen from "../business/BusinessRegisterPage";
import BusinessDetailScreen from "../business/BusinessDetailPage";
import LedgerMainScreen from "../ledger/LedgerMainPage";
import SalesInputScreen from "../ledger/SalesInputPage";
import ExpenseInputScreen from "../ledger/ExpenseInputPage";
import LedgerDetailScreen from "../ledger/LedgerDetailPage";
import PointManagementScreen from "../point/PointManagementPage";
import MyPostsScreen from "../../community/posts/MyPostsPage";
import DirectChatScreen from "../../community/chat/DirectChatPage";
import ProductListScreen from "../product/ProductListPage";
import ProductRegisterScreen from "../product/ProductRegisterPage";
import ProductDetailScreen from "../product/ProductDetailPage";
import ProductCategoryScreen from "../product/ProductCategoryPage";
import ProductMarginScreen from "../product/ProductMarginPage";
import WasteListScreen from "../disposal/DisposalListPage";
import WasteRegisterScreen from "../disposal/DisposalRegisterPage";
import WasteStatsScreen from "../disposal/DisposalStatsPage";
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

export default function OwnerWorkspaceScreens({ screenContext, page, navItems }) {
  const { Screen } = screenContext;

  return (
    <>
      <DiagnosisStartScreen ctx={screenContext} />
      <DiagnosisHistoryScreen ctx={screenContext} />
      <DiagnosisResultScreen ctx={screenContext} />
      <PlanGenerateScreen ctx={screenContext} />
      <PlanAssignScreen ctx={screenContext} />
      <PlanPreviewScreen ctx={screenContext} />
      <PlanDetailScreen ctx={screenContext} />
      <PlanResultScreen ctx={screenContext} />
      <PlanHistoryScreen ctx={screenContext} />
      <PlanHistoryDetailScreen ctx={screenContext} />
      <PerformancePage ctx={screenContext} />
      <PerformanceHistoryPage ctx={screenContext} />
      <PerformanceDetailPage ctx={screenContext} />
      <PerformanceResultPage ctx={screenContext} />
      <MarketScreen ctx={screenContext} />
      <MarketHistoryScreen ctx={screenContext} />
      <DashboardScreen ctx={screenContext} />
      <AccountProfileScreen ctx={screenContext} />
      <AccountWithdrawScreen ctx={screenContext} />
      <BusinessListScreen ctx={screenContext} />
      <BusinessRegisterScreen ctx={screenContext} />
      <BusinessDetailScreen ctx={screenContext} />
      <LedgerMainScreen ctx={screenContext} />
      <SalesInputScreen ctx={screenContext} />
      <ExpenseInputScreen ctx={screenContext} />
      <LedgerDetailScreen ctx={screenContext} />
      <PointManagementScreen ctx={screenContext} />
      <MyPostsScreen ctx={screenContext} />
      <DirectChatScreen ctx={screenContext} />
      <ProductListScreen ctx={screenContext} />
      <ProductRegisterScreen ctx={screenContext} />
      <ProductDetailScreen ctx={screenContext} />
      <ProductCategoryScreen ctx={screenContext} />
      <ProductMarginScreen ctx={screenContext} />
      <WasteListScreen ctx={screenContext} />
      <WasteRegisterScreen ctx={screenContext} />
      <WasteStatsScreen ctx={screenContext} />
      <AdminLoginScreen ctx={screenContext} />
      <AdminDashboardScreen ctx={screenContext} />
      <AdminMembersScreen ctx={screenContext} />
      <AdminMemberDetailScreen ctx={screenContext} />
      <AdminBusinessesScreen ctx={screenContext} />
      <AdminBusinessDetailScreen ctx={screenContext} />
      <AdminDiagnosesScreen ctx={screenContext} />
      <AdminNoticesScreen ctx={screenContext} />
      <AdminBenefitsScreen ctx={screenContext} />
      <AdminBoardScreen ctx={screenContext} />
      {["ledger", "settings"].includes(page) && (
        <Screen title="연결 준비 화면" subtitle="아직 세부 화면이 연결되지 않은 메뉴입니다.">
          <section className="empty-state">
            <h3>{navItems.find((item) => item[0] === page)?.[1]} 화면</h3>
            <p>현재 선택한 메뉴는 화면 연결을 준비 중입니다. 필요한 기능부터 순서대로 추가할 수 있습니다.</p>
          </section>
        </Screen>
      )}
    </>
  );
}
