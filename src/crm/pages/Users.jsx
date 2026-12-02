import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Loader2, Plus, Pencil, KeyRound, Power } from "lucide-react";
import {
  fetchUsers,
  resetUserPassword,
  setUserActive,
  clearUsersError,
  clearTempPassword,
} from "../../store/slices/usersSlice";
import { selectUser } from "../../store/slices/authSlice";
import UserFormModal from "../components/UserFormModal";
import TempPasswordModal from "../components/TempPasswordModal";
import { btnPrimary } from "../utils/constants";
import { formatDateTime, fullName } from "../utils/format";

const iconBtn = "rounded-lg border border-black/10 bg-white p-2 text-[#111]/70 hover:bg-black/5 hover:text-[#111]";

export default function Users() {
  const dispatch = useDispatch();
  const { items, loading, error, tempPassword, tempPasswordFor } = useSelector((s) => s.users);
  const me = useSelector(selectUser);
  const myId = me?.id || me?.userId;

  const [modal, setModal] = useState({ open: false, user: null });

  useEffect(() => {
    dispatch(fetchUsers());
  }, [dispatch]);

  const openModal = (user = null) => {
    dispatch(clearUsersError());
    setModal({ open: true, user });
  };
  const closeModal = () => setModal((m) => ({ ...m, open: false }));

  const onReset = (u) => {
    if (window.confirm(`Reset the password for ${u.email}? They will be logged out everywhere.`)) {
      dispatch(clearUsersError());
      dispatch(resetUserPassword(u.id));
    }
  };

  const onToggle = (u) => {
    const verb = u.isActive ? "Deactivate" : "Activate";
    if (window.confirm(`${verb} ${u.email}?`)) {
      dispatch(clearUsersError());
      dispatch(setUserActive({ id: u.id, active: !u.isActive }));
    }
  };

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Users</h1>
          <p className="text-sm text-[#111]/60">Admins and BDEs who can sign in to the CRM.</p>
        </div>
        <button onClick={() => openModal(null)} className={btnPrimary}>
          <Plus className="h-4 w-4" /> Add user
        </button>
      </div>

      {error && !modal.open && <p className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-[#B4121F]">{error}</p>}

      {loading && items.length === 0 ? (
        <div className="grid place-items-center py-16">
          <Loader2 className="h-7 w-7 animate-spin text-[#E31919]" />
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-black/10 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-black/10 bg-black/[0.02] text-xs uppercase tracking-wide text-[#111]/50">
              <tr>
                <th className="px-4 py-3 font-semibold">User</th>
                <th className="px-4 py-3 font-semibold">Role</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Last login</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((u) => {
                const isSelf = u.id === myId;
                return (
                  <tr key={u.id} className="border-b border-black/5 last:border-0">
                    <td className="px-4 py-3">
                      <div className="font-bold">
                        {fullName(u)} {isSelf && <span className="text-xs font-semibold text-[#111]/40">(you)</span>}
                      </div>
                      <div className="text-xs text-[#111]/50">{u.email}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={
                          "rounded-full px-2.5 py-0.5 text-xs font-bold " +
                          (u.role === "Admin" ? "bg-red-50 text-[#B4121F]" : "bg-blue-50 text-blue-700")
                        }
                      >
                        {u.role || "—"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={
                          "rounded-full px-2.5 py-0.5 text-xs font-bold " +
                          (u.isActive ? "bg-emerald-50 text-emerald-700" : "bg-zinc-100 text-zinc-600")
                        }
                      >
                        {u.isActive ? "Active" : "Deactivated"}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-[#111]/70">
                      {u.lastLoginAt ? formatDateTime(u.lastLoginAt) : "Never"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button className={iconBtn} title="Edit" aria-label="Edit user" onClick={() => openModal(u)}>
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button className={iconBtn} title="Reset password" aria-label="Reset password" onClick={() => onReset(u)}>
                          <KeyRound className="h-4 w-4" />
                        </button>
                        {!isSelf && (
                          <button
                            className={iconBtn}
                            title={u.isActive ? "Deactivate" : "Activate"}
                            aria-label={u.isActive ? "Deactivate user" : "Activate user"}
                            onClick={() => onToggle(u)}
                          >
                            <Power className={"h-4 w-4 " + (u.isActive ? "" : "text-emerald-600")} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <UserFormModal
        key={modal.user?.id || "new"}
        open={modal.open}
        user={modal.user}
        isSelf={!!modal.user && modal.user.id === myId}
        onClose={closeModal}
      />

      <TempPasswordModal email={tempPasswordFor} password={tempPassword} onClose={() => dispatch(clearTempPassword())} />
    </div>
  );
}
