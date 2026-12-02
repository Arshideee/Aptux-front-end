import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Mail, Lock, Eye, EyeOff, Loader2 } from "lucide-react";
import { login, clearError } from "../../store/slices/authSlice";
import { ROUTES } from "../utils/constants";

export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, loading, error, initialized } = useSelector((s) => s.auth);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  if (initialized && user) return <Navigate to={ROUTES.crm} replace />;

  const onSubmit = async (e) => {
    e.preventDefault();
    const res = await dispatch(login({ email: email.trim(), password }));
    if (login.fulfilled.match(res)) {
      navigate(location.state?.from?.pathname || ROUTES.crm, { replace: true });
    }
  };

  const field =
    "w-full rounded-lg border border-black/15 bg-white py-3 pl-10 pr-3 text-[15px] outline-none focus:border-[#E31919] focus:ring-2 focus:ring-[#E31919]/20";

  return (
    <div className="grid min-h-screen place-items-center bg-[#F6F6F4] px-5 font-['Bricolage_Grotesque',sans-serif] text-[#111]">
      <motion.form
        onSubmit={onSubmit}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.2, 0.9, 0.2, 1] }}
        className="w-full max-w-sm rounded-2xl border border-black/10 bg-white p-7 shadow-sm"
        noValidate
      >
        <div className="text-3xl font-extrabold tracking-tight">
          Aptu<span className="text-[#E31919]">X</span>
        </div>
        <h1 className="mt-5 text-xl font-bold">Sign in to CRM</h1>
        <p className="mt-1 text-sm text-[#111]/60">Use the email and password given by your admin.</p>

        <div className="relative mt-6">
          <Mail className="absolute left-3 top-3.5 h-[18px] w-[18px] text-[#111]/40" />
          <input
            type="email"
            autoComplete="username"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={field}
            required
          />
        </div>

        <div className="relative mt-3">
          <Lock className="absolute left-3 top-3.5 h-[18px] w-[18px] text-[#111]/40" />
          <input
            type={show ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={field + " pr-10"}
            required
          />
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            aria-label="Show or hide password"
            className="absolute right-3 top-3.5 text-[#111]/40 hover:text-[#111]"
          >
            {show ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
          </button>
        </div>

        {error && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-[#B4121F]">{error}</p>}

        <button
          type="submit"
          disabled={loading || !email || !password}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-[#E31919] py-3 font-bold text-white transition hover:brightness-110 disabled:opacity-60"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </motion.form>
    </div>
  );
}
