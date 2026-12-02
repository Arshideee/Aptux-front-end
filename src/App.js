import { useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { loadMe } from "./store/slices/authSlice";

import Home from "./Pages/Home"; // your existing website page

import Login from "./crm/pages/Login";
import ChangePassword from "./crm/pages/ChangePassword";
import Dashboard from "./crm/pages/Dashboard";
import Leads from "./crm/pages/Leads";
import LeadDetail from "./crm/pages/LeadDetail";
import Users from "./crm/pages/Users";
import CrmLayout from "./crm/layouts/CrmLayout";
import ProtectedRoute from "./crm/routes/ProtectedRoute";
import RoleRoute from "./crm/routes/RoleRoute";

export default function App() {
  const dispatch = useDispatch();
  const initialized = useSelector((s) => s.auth.initialized);

  // If a saved token exists, restore the user on page load
  useEffect(() => {
    if (!initialized) dispatch(loadMe());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Routes>
      {/* Website */}
      <Route path="/" element={<Home />} />

      {/* CRM */}
      <Route path="/login" element={<Login />} />
      <Route
        path="/crm/change-password"
        element={
          <ProtectedRoute skipPasswordCheck>
            <ChangePassword />
          </ProtectedRoute>
        }
      />
      <Route
        path="/crm"
        element={
          <ProtectedRoute>
            <CrmLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="leads" element={<Leads />} />
        <Route path="leads/:id" element={<LeadDetail />} />
        <Route
          path="users"
          element={
            <RoleRoute>
              <Users />
            </RoleRoute>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
