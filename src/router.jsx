import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router";

import { ROUTE_PATHS } from "./config";
import LandingPage from "./landing/LandingPage";
import LoginPage from "./landing/auth/LoginPage";
import SignupPage from "./landing/auth/SignupPage";
import PasswordResetPage from "./landing/auth/PasswordResetPage";
import MainLayout from "./user/common/UserLayout";
import CommunityPage from "./community/CommunityHomePage";
import AdminPage from "./admin/AdminPage";
import SupportPage from "./landing/support/SupportPage";
import NoticePage from "./landing/notice/NoticePage";
import BenefitPage from "./landing/benefit/BenefitPage";

function RoleProtectedRoute({ role, children }) {
  const isLoggedIn = localStorage.getItem("restore-demo-login") === "true";
  const currentRole = localStorage.getItem("restore-demo-role");

  if (!isLoggedIn || currentRole !== role) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function AuthenticatedRoute({ children }) {
  const isLoggedIn = localStorage.getItem("restore-demo-login") === "true";

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function SimpleDocumentPage({ title, children }) {
  return (
    <div
      style={{
        minHeight: "100vh",
        padding: "60px 8vw",
        background: "#fbfcfa",
        fontFamily: "Pretendard, sans-serif",
      }}
    >
      <a
        href="/"
        style={{ color: "#2f7d45", fontWeight: 800, textDecoration: "none" }}
      >
        ← re:store
      </a>
      <h1>{title}</h1>
      <div style={{ maxWidth: 900, lineHeight: 1.8, color: "#475569" }}>
        {children}
      </div>
    </div>
  );
}

export default function Router() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path={ROUTE_PATHS.home} element={<LandingPage />} />
        <Route path={ROUTE_PATHS.login} element={<LoginPage />} />
        <Route path={ROUTE_PATHS.signup} element={<SignupPage />} />
        <Route path={ROUTE_PATHS.passwordReset} element={<PasswordResetPage />} />
        <Route path={ROUTE_PATHS.support} element={<SupportPage initialTab="write" />} />
        <Route path={ROUTE_PATHS.notices} element={<NoticePage />} />
        <Route path={ROUTE_PATHS.benefits} element={<BenefitPage />} />
        <Route path={ROUTE_PATHS.guide} element={<Navigate to="/support" replace />} />

        <Route
          path={ROUTE_PATHS.terms}
          element={
            <SimpleDocumentPage title="서비스 이용약관">
              <p>re:store 서비스 이용과 관련된 기본 약관을 안내합니다.</p>
            </SimpleDocumentPage>
          }
        />

        <Route
          path={ROUTE_PATHS.privacy}
          element={
            <SimpleDocumentPage title="개인정보 처리방침">
              <p>re:store의 개인정보 수집, 이용, 보관 기준을 안내합니다.</p>
            </SimpleDocumentPage>
          }
        />

        <Route
          path={ROUTE_PATHS.community}
          element={
            <AuthenticatedRoute>
              <CommunityPage />
            </AuthenticatedRoute>
          }
        />

        <Route
          path={ROUTE_PATHS.admin}
          element={
            <RoleProtectedRoute role="admin">
              <AdminPage />
            </RoleProtectedRoute>
          }
        />

        <Route
          path={ROUTE_PATHS.app}
          element={
            <RoleProtectedRoute role="owner">
              <MainLayout />
            </RoleProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
