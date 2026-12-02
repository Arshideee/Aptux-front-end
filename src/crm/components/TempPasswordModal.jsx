import { useRef, useState } from "react";
import { Copy, Check } from "lucide-react";
import Modal from "./Modal";
import { btnPrimary } from "../utils/constants";

// Shows the temporary password once. The API never returns it again.
export default function TempPasswordModal({ email, password, onClose }) {
  const [copied, setCopied] = useState(false);

  // keep the last values so the text doesn't vanish during the closing animation
  const keep = useRef({ email: "", password: "" });
  if (password) keep.current = { email, password };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(keep.current.password);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <Modal open={!!password} onClose={onClose} title="Temporary password">
      <p className="text-sm text-[#111]/70">
        Share this with <b>{keep.current.email}</b>. It is shown <b>only once</b>, and they must change it at first login.
      </p>
      <div className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-black/15 bg-[#F6F6F4] px-4 py-3">
        <code className="select-all break-all text-lg font-bold tracking-wider">{keep.current.password}</code>
        <button
          onClick={copy}
          aria-label="Copy password"
          className="rounded-lg border border-black/15 bg-white p-2 hover:bg-black/5"
        >
          {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
        </button>
      </div>
      <button onClick={onClose} className={btnPrimary + " mt-5 w-full"}>
        I have saved it
      </button>
    </Modal>
  );
}
