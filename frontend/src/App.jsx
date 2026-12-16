import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";
import { getToken, getUser } from "./api";
import "./App.css";
import "./analytics-batch3.css";
import "./batch4-ui-polish.css";
import Login from "./pages/Login";
import TeacherRegister from "./pages/TeacherRegister";
import Dashboard from "./pages/Dashboard";
import Attendance from "./pages/Attendance";
import Students from "./pages/Students";
import Classes from "./pages/Classes";
import Teachers from "./pages/Teachers";
import Analytics from "./pages/Analytics";
import Settings from "./pages/Settings";
import UserManagement from "./pages/UserManagement";
import Layout from "./components/Layout";
import PageErrorBoundary from "./components/PageErrorBoundary";

function Protected() {
  if (!getToken()) return <Navigate to="/login" replace />;
  const user = getUser() || {};
  if (user.mustChangePassword && location.pathname !== "/settings") return <Navigate to="/settings" replace />;
  return <Outlet />;
}
function LoginRoute() {
  return getToken() ? <Navigate to="/dashboard" replace /> : <Login />;
}

export default function App() {
  return (
    <BrowserRouter>
      <PageErrorBoundary>
        <Routes>
          <Route path="/login" element={<LoginRoute />} />
          <Route path="/teacher-register" element={<TeacherRegister />} />
          <Route element={<Protected />}>
            <Route element={<Layout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/attendance" element={<Attendance />} />
              <Route path="/students" element={<Students />} />
              <Route path="/classes" element={<Classes />} />
              <Route path="/teachers" element={<Teachers />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/users" element={<UserManagement />} />
            </Route>
          </Route>
          <Route path="/" element={<Navigate to={getToken() ? "/dashboard" : "/login"} replace />} />
          <Route path="*" element={<Navigate to={getToken() ? "/dashboard" : "/login"} replace />} />
        </Routes>
      </PageErrorBoundary>
    </BrowserRouter>
  );
}
