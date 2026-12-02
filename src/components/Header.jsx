import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";

/* ---- Edit your links here (id = the section's id) ---- */
const links = [
  { label: "Home", id: "home" },
  { label: "About", id: "about" },
  { label: "Courses", id: "courses" },
  { label: "Contact", id: "contact" },
];
/* ------------------------------------------------------ */

const ease = [0.2, 0.9, 0.2, 1];

export default function Header() {
  const [active, setActive] = useState("home");
  const [open, setOpen] = useState(false);

  // highlight the link of the section currently in view
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    links.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const go = (e, id) => {
    e.preventDefault();
    setOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 flex justify-center px-3.5 pt-3.5 font-['Bricolage_Grotesque',sans-serif]">
      <motion.nav
        initial={{ y: -90, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease }}
        className="relative w-full max-w-5xl"
      >
        <div className="flex items-center justify-between rounded-full bg-[#1B0F05]/90 py-2 pl-6 pr-2 text-[#EEEDE8] shadow-[0_18px_40px_-12px_rgba(0,0,0,0.5)] ring-1 ring-white/10 backdrop-blur-md">
          {/* logo */}
          <a href="#home" onClick={(e) => go(e, "home")} className="text-xl font-extrabold tracking-[-0.04em]">
            Aptu<span className="text-[#E31919]">X</span>
          </a>

          {/* desktop links */}
          <ul className="hidden items-center gap-1 md:flex">
            {links.map((l) => (
              <li key={l.id}>
                <a
                  href={`#${l.id}`}
                  onClick={(e) => go(e, l.id)}
                  className="relative block rounded-full px-5 py-2.5 text-[15px] font-bold"
                >
                  {active === l.id && (
                    <motion.span
                      layoutId="active-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-[#E31919]"
                    />
                  )}
                  <span className={`relative transition-colors ${active === l.id ? "text-[#EEEDE8]" : "text-[#EEEDE8]/70 hover:text-[#EEEDE8]"}`}>
                    {l.label}
                  </span>
                </a>
              </li>
            ))}
          </ul>

          {/* cta + mobile toggle */}
          <div className="flex items-center gap-2">
            <motion.a
              href="#courses"
              onClick={(e) => go(e, "courses")}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="hidden items-center gap-1.5 rounded-full bg-[#EEEDE8] px-5 py-2.5 text-[15px] font-extrabold text-[#1B0F05] sm:inline-flex"
            >
              Get Started <ArrowUpRight size={18} strokeWidth={3} />
            </motion.a>

            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              className="grid h-11 w-11 place-items-center rounded-full bg-[#E31919] text-[#EEEDE8] md:hidden"
            >
              {open ? <X size={22} strokeWidth={3} /> : <Menu size={22} strokeWidth={3} />}
            </button>
          </div>
        </div>

        {/* mobile menu */}
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.97 }}
              transition={{ duration: 0.3, ease }}
              className="absolute left-0 right-0 top-full mt-2 rounded-[28px] bg-[#1B0F05] p-3 shadow-[0_18px_40px_-12px_rgba(0,0,0,0.5)] ring-1 ring-white/10 md:hidden"
            >
              {links.map((l, i) => (
                <motion.a
                  key={l.id}
                  href={`#${l.id}`}
                  onClick={(e) => go(e, l.id)}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 + i * 0.06, duration: 0.35, ease }}
                  className={`flex items-center justify-between rounded-2xl px-5 py-4 text-2xl font-extrabold tracking-[-0.02em] ${
                    active === l.id ? "bg-[#E31919] text-[#EEEDE8]" : "text-[#EEEDE8]/80"
                  }`}
                >
                  {l.label}
                  <ArrowUpRight size={22} strokeWidth={3} />
                </motion.a>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>
    </header>
  );
}