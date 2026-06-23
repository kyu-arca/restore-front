import Router from "./router";
import { AuthProvider } from "@/auth/AuthProvider";
import "./styles/legacy/index.css";
import "./styles/common/HeaderUnification.css";

export default function App() {
  return (
    <AuthProvider>
      <Router />
    </AuthProvider>
  );
}
