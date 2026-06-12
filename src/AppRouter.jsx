import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router";

import LandingPage from "./LandingPage";
import LoginPage from "./LoginPage";
import SignupPage from "./SignupPage";
import PasswordResetPage from "./PasswordResetPage";
import RestoreFullPrototype from "./RestoreFullPrototype";
import CommunityPage from "./CommunityPage";
import AdminPage from "./AdminPage";
import POSPage from "./POSPage";
import SupportPage from "./SupportPage";
import GuidePage from "./GuidePage";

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

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/password-reset" element={<PasswordResetPage />} />
        <Route path="/support" element={<SupportPage initialTab="inquiry" />} />
        <Route path="/notices" element={<SupportPage initialTab="notices" />} />
        <Route path="/guide" element={<GuidePage />} />

        <Route
          path="/terms"
          element={
            <SimpleDocumentPage title="서비스 이용약관">
              <p>서비스 이용약관 테스트 화면입니다.</p>
            </SimpleDocumentPage>
          }
        />

        <Route
          path="/privacy"
          element={
            <SimpleDocumentPage title="개인정보 처리방침">
              <p>개인정보 처리방침 테스트 화면입니다.</p>
            </SimpleDocumentPage>
          }
        />

        <Route
          path="/community/*"
          element={
            <AuthenticatedRoute>
              <CommunityPage />
            </AuthenticatedRoute>
          }
        />

        <Route
          path="/admin/*"
          element={
            <RoleProtectedRoute role="admin">
              <AdminPage />
            </RoleProtectedRoute>
          }
        />

        <Route
          path="/pos/*"
          element={
            <RoleProtectedRoute role="owner">
              <POSPage />
            </RoleProtectedRoute>
          }
        />

        <Route
          path="/app/*"
          element={
            <RoleProtectedRoute role="owner">
              <RestoreFullPrototype />
            </RoleProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
