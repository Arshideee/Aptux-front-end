import { NavLink } from "react-router-dom";
import { useSelector } from "react-redux";
import { AnimatePresence, motion } from "framer-motion";
import { LayoutDashboard, Contact, Users, X } from "lucide-react";
import { selectIsAdmin } from "../../store/slices/authSlice";
import { ROUTES } from "../utils/constants";

function NavContent({ onNavigate }) {
  const isAdmin = useSelector(selectIsAdmin);
  const links = [
    { to: ROUTES.crm, label: "Dashboard", icon: LayoutDashboard, end: true },
    { to: ROUTES.leads, label: isAdmin ? "Leads" : "My leads", icon: Contact },
    ...(isAdmin ? [{ to: ROUTES.users, label: "Users", icon: Users }] : []),
  ];

  return (
    <nav className="flex flex-col gap-1 px-3">
      {links.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onNavigate}
          className={({ isActive }) =>
            "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors " +
            (isActive ? "bg-[#E31919] text-white" : "text-[#111]/70 hover:bg-black/5")
          }
        >
          <Icon className="h-[18px] w-[18px]" />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}

const Logo = () => (
  <div className="px-6 py-6 text-2xl font-extrabold tracking-tight">
    Aptu<span className="text-[#E31919]">X</span>
    <span className="ml-2 text-xs font-semibold text-[#111]/50">CRM</span>
  </div>
);

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {/* Desktop */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-black/10 bg-white md:block">
        <Logo />
        <NavContent />
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-black/40 md:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
            />
            <motion.aside
              className="fixed inset-y-0 left-0 z-50 w-64 bg-white md:hidden"
              initial={{ x: -260 }}
              animate={{ x: 0 }}
              exit={{ x: -260 }}
              transition={{ duration: 0.25, ease: [0.2, 0.9, 0.2, 1] }}
            >
              <div className="flex items-center justify-between pr-3">
                <Logo />
                <button onClick={onClose} aria-label="Close menu" className="rounded-lg p-2 hover:bg-black/5">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <NavContent onNavigate={onClose} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
