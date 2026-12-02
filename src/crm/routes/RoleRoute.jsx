import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { selectIsAdmin } from "../../store/slices/authSlice";
import { ROUTES } from "../utils/constants";

// Admin-only pages (a BDE is sent back to the dashboard)
export default function RoleRoute({ children }) {
  const isAdmin = useSelector(selectIsAdmin);
  return isAdmin ? children : <Navigate to={ROUTES.crm} replace />;
}
