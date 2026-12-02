import { Navigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { Loader2 } from "lucide-react";
import { ROUTES } from "../utils/constants";

// Must be logged in. If the user still has a temporary password, send them to change it first.
export default function ProtectedRoute({ children, skipPasswordCheck = false }) {
  const { user, initialized, mustChangePassword } = useSelector((s) => s.auth);
  const location = useLocation();

  if (!initialized) {
    return (
      <div className="grid min-h-screen place-items-center bg-white">
        <Loader2 className="h-7 w-7 animate-spin text-[#E31919]" />
      </div>
    );
  }
  if (!user) return <Navigate to={ROUTES.login} replace state={{ from: location }} />;
  if (mustChangePassword && !skipPasswordCheck) return <Navigate to={ROUTES.changePassword} replace />;
  return children;
}
