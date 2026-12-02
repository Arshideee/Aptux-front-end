import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";

export default function CrmLayout() {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen bg-[#F6F6F4] font-['Bricolage_Grotesque',sans-serif] text-[#111]">
      <Sidebar open={open} onClose={() => setOpen(false)} />
      <div className="md:pl-64">
        <Topbar onMenu={() => setOpen(true)} />
        <main className="p-5 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
