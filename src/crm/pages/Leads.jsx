import { useSelector } from "react-redux";
import { selectIsAdmin } from "../../store/slices/authSlice";
import AdminLeads from "./AdminLeads";
import MyLeads from "./MyLeads";

// Admin sees every lead with filters and assignment tools. A BDE sees their own menu.
export default function Leads() {
  const isAdmin = useSelector(selectIsAdmin);
  return isAdmin ? <AdminLeads /> : <MyLeads />;
}
