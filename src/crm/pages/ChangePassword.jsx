import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { changePassword, clearError } from "../../store/slices/authSlice";
import { ROUTES, inputCls } from "../utils/constants";

export default function ChangePassword() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((s) => s.auth);

  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [localErr, setLocalErr] = useState("");

  const onSubmit = async (e) => {
    e.preventDefault();
    dispatch(clearError());
    if (next.length < 6 || !/\d/.test(next) || !/[a-z]/.test(next) || !/[A-Z]/.test(next)) {
      setLocalErr("New password needs 6+ characters with an uppercase letter, a lowercase letter and a number.");
      return;
    }
    if (next !== confirm) {
      setLocalErr("The two new passwords don't match.");
      return;
    }
    setLocalErr("");
    const res = await dispatch(changePassword({ currentPassword: current, newPassword: next }));
    if (changePassword.fulfilled.match(res)) navigate(ROUTES.crm, { replace: true });
  };

  return (
    <div className="grid min-h-screen place-items-center bg-[#F6F6F4] px-5 font-['Bricolage_Grotesque',sans-serif] text-[#111]">
      <form onSubmit={onSubmit} className="w-full max-w-sm rounded-2xl border border-black/10 bg-white p-7 shadow-sm">
        <h1 className="text-xl font-bold">Set a new password</h1>
        <p className="mt-1 text-sm text-[#111]/60">
          For security, please change your temporary password before continuing.
        </p>

        <input
          type="password"
          autoComplete="current-password"
          placeholder="Current password"
          value={current}
          onChange={(e) => setCurrent(e.target.value)}
          className={inputCls + " mt-5"}
        />
        <input
          type="password"
          autoComplete="new-password"
          placeholder="New password"
          value={next}
          onChange={(e) => setNext(e.target.value)}
          className={inputCls + " mt-3"}
        />
        <input
          type="password"
          autoComplete="new-password"
          placeholder="Confirm new password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          className={inputCls + " mt-3"}
        />

        {(localErr || error) && (
          <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-[#B4121F]">{localErr || error}</p>
        )}

        <button
          type="submit"
          disabled={loading || !current || !next || !confirm}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-[#E31919] py-3 font-bold text-white hover:brightness-110 disabled:opacity-60"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />} Update password
        </button>
      </form>
    </div>
  );
}
