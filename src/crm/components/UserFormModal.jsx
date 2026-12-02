import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Loader2 } from "lucide-react";
import Modal from "./Modal";
import { createUser, updateUser } from "../../store/slices/usersSlice";
import { ROLES, inputCls, btnPrimary, btnGhost } from "../utils/constants";

// user = null -> create a new user. user = {...} -> edit that user.
export default function UserFormModal({ open, user, isSelf, onClose }) {
  const dispatch = useDispatch();
  const { saving, error } = useSelector((s) => s.users);
  const isEdit = !!user;

  const [firstName, setFirstName] = useState(user?.firstName || "");
  const [lastName, setLastName] = useState(user?.lastName || "");
  const [email, setEmail] = useState(user?.email || "");
  const [role, setRole] = useState(user?.role || "BDE");

  const submit = async (e) => {
    e.preventDefault();
    const action = isEdit
      ? updateUser({ id: user.id, firstName: firstName.trim(), lastName: lastName.trim(), role })
      : createUser({ email: email.trim(), firstName: firstName.trim(), lastName: lastName.trim(), role });
    const res = await dispatch(action);
    if (res.meta.requestStatus === "fulfilled") onClose();
  };

  const valid = firstName.trim() && lastName.trim() && (isEdit || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()));

  return (
    <Modal open={open} onClose={onClose} title={isEdit ? "Edit user" : "Add user"}>
      <form onSubmit={submit} className="grid gap-3" noValidate>
        <div className="grid grid-cols-2 gap-3">
          <input className={inputCls} placeholder="First name" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
          <input className={inputCls} placeholder="Last name" value={lastName} onChange={(e) => setLastName(e.target.value)} />
        </div>

        <input
          className={inputCls + (isEdit ? " bg-black/5 text-[#111]/60" : "")}
          type="email"
          placeholder="Email"
          value={email}
          disabled={isEdit}
          onChange={(e) => setEmail(e.target.value)}
        />

        <select className={inputCls} value={role} onChange={(e) => setRole(e.target.value)} disabled={isSelf}>
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
        {isSelf && <p className="-mt-1 text-xs text-[#111]/50">You cannot change your own role.</p>}

        {!isEdit && (
          <p className="text-xs text-[#111]/50">A temporary password is generated and shown once after you save.</p>
        )}

        {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-[#B4121F]">{error}</p>}

        <div className="mt-2 flex justify-end gap-2">
          <button type="button" onClick={onClose} className={btnGhost}>
            Cancel
          </button>
          <button type="submit" disabled={saving || !valid} className={btnPrimary}>
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            {isEdit ? "Save changes" : "Create user"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
