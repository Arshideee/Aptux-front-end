import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Menu, LogOut } from "lucide-react";
import { logout, selectUser, selectIsAdmin } from "../../store/slices/authSlice";
import { ROUTES } from "../utils/constants";
import { fullName } from "../utils/format";

export default function Topbar({ onMenu }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector(selectUser);
  const isAdmin = useSelector(selectIsAdmin);

  const onLogout = async () => {
    await dispatch(logout());
    navigate(ROUTES.login, { replace: true });
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-black/10 bg-white/90 px-5 backdrop-blur md:px-8">
      <button onClick={onMenu} aria-label="Open menu" className="rounded-lg p-2 hover:bg-black/5 md:hidden">
        <Menu className="h-5 w-5" />
      </button>
      <div className="hidden md:block" />

      <div className="flex items-center gap-4">
        <div className="text-right leading-tight">
          <div className="text-sm font-bold">{fullName(user)}</div>
          <div className="text-xs text-[#111]/50">{isAdmin ? "Admin" : "BDE"}</div>
        </div>
        <button
          onClick={onLogout}
          className="flex items-center gap-2 rounded-lg border border-black/10 px-3 py-2 text-sm font-semibold hover:bg-black/5"
        >
          <LogOut className="h-4 w-4" /> Logout
        </button>
      </div>
    </header>
  );
}
