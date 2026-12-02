import { useEffect, useRef, useState } from "react";
import { animate, motion, MotionConfig, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

/* ---- Edit your content here ---- */
const content = {
  pill: "Welcome to AptuX Learning",
  lines: ["Learn. Grow.", "Build a Better"],
  highlight: "Future.", // shown with the orange-to-red gradient
  text: "Build your knowledge and develop the skills to begin your journey in education with AptuX Learning.",
  primary: { label: "Start learning", href: "#courses" },
  secondary: { label: "Explore courses", href: "#courses" },
  stats: [
    { value: 25000, suffix: "+", title: "Students", caption: "Learning and growing with us" },
    { value: 200, suffix: "+", title: "Events", caption: "Learning experiences and initiatives" },
    { value: 20, suffix: "+", title: "Programmes", caption: "Courses and learning opportunities" },
    { infinity: true, title: "Opportunities", caption: "Possibilities for your future" },
  ],
};
/* -------------------------------- */

const ease = [0.2, 0.9, 0.2, 1];

/* Start the intro only once the font is ready, so the text never jumps or re-flows mid-animation */
function useReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let off = false;
    const go = () =>
      requestAnimationFrame(() => requestAnimationFrame(() => !off && setReady(true)));
    const fallback = setTimeout(go, 1200);
    (document.fonts?.ready ?? Promise.resolve()).then(() => {
      clearTimeout(fallback);
      go();
    });
    return () => {
      off = true;
      clearTimeout(fallback);
    };
  }, []);
  return ready;
}

/* Fast count from 0. Writes straight to the DOM, so React does not re-render 60 times a second */
function Count({ to, delay, ready }) {
  const reduce = useReducedMotion();
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduce) {
      el.textContent = to.toLocaleString("en-US");
      return;
    }
    if (!ready) return;
    const controls = animate(0, to, {
      duration: 1.5,
      delay,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        el.textContent = Math.round(v).toLocaleString("en-US");
      },
    });
    return () => controls.stop();
  }, [to, delay, reduce, ready]);

  return (
    <span ref={ref} className="tabular-nums">
      0
    </span>
  );
}

function Stat({ s, i, ready }) {
  const delay = 0.6 + i * 0.09;
  const border = [
    i % 2 === 1 ? "border-l border-white/15" : "",
    i >= 2 ? "border-t border-white/15 lg:border-t-0" : "",
    i === 2 ? "lg:border-l" : "",
  ].join(" ");

  return (
    <div className={`px-4 py-4 transition-colors hover:bg-white/5 lg:px-7 lg:py-[clamp(0.8rem,2.2vh,1.5rem)] ${border}`}>
      <div className="flex items-start text-[clamp(1.9rem,min(3.4vw,6.2vh),3.4rem)] font-extrabold leading-none tracking-[-0.04em]">
        {s.infinity ? (
          <motion.span
            animate={ready ? { scale: [1, 1.12, 1], color: ["#EEEDE8", "#FF6205", "#EEEDE8"] } : undefined}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="inline-block"
          >
            ∞
          </motion.span>
        ) : (
          <>
            <Count to={s.value} delay={delay} ready={ready} />
            <span className="ml-0.5 mt-[0.12em] text-[0.55em] text-[#FF6205]">{s.suffix}</span>
          </>
        )}
      </div>
      <h3 className="mt-2 text-base font-bold lg:text-lg">{s.title}</h3>
      <p className="mt-0.5 text-sm leading-snug text-[#EEEDE8]/60">{s.caption}</p>
    </div>
  );
}

export default function Hero() {
  const c = content;
  const ready = useReady();

  return (
    <MotionConfig reducedMotion="user">
      <section id="home" className="bg-white p-3.5 font-['Bricolage_Grotesque',sans-serif] dark:bg-[#0C0603]">
        {/* The card is one viewport tall; the headline size follows the screen height so everything fits. */}
        <div className="relative isolate flex min-h-[calc(100svh-28px)] flex-col overflow-hidden rounded-[28px] bg-[#150B06] px-5 pb-5 pt-24 text-[#EEEDE8] md:px-14 md:pb-7 md:pt-28">
          {/* background layers (no image) */}
          <div
            aria-hidden
            className="absolute inset-0 -z-30"
            style={{
              backgroundImage: "radial-gradient(rgba(238,237,232,0.16) 1px, transparent 1px)",
              backgroundSize: "28px 28px",
              WebkitMaskImage: "linear-gradient(to bottom, #000 10%, transparent 80%)",
              maskImage: "linear-gradient(to bottom, #000 10%, transparent 80%)",
            }}
          />
          {/* glows: soft radial gradients instead of blur filters, so they are cheap to animate */}
          <motion.div
            aria-hidden
            animate={ready ? { x: ["0vw", "3vw"], y: ["0vw", "2vw"], scale: [1, 1.12] } : undefined}
            transition={{ duration: 14, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
            className="absolute -right-[22vw] -top-[28vw] -z-20 h-[68vw] w-[68vw] rounded-full bg-[radial-gradient(closest-side,rgba(227,25,25,0.55),transparent)] will-change-transform"
          />
          <motion.div
            aria-hidden
            animate={ready ? { x: ["0vw", "3vw"], y: ["0vw", "-2vw"], scale: [1, 1.12] } : undefined}
            transition={{ duration: 14, repeat: Infinity, repeatType: "reverse", ease: "easeInOut", delay: 2 }}
            className="absolute -bottom-[24vw] -left-[20vw] -z-20 h-[56vw] w-[56vw] rounded-full bg-[radial-gradient(closest-side,rgba(255,98,5,0.42),transparent)] will-change-transform"
          />

          {/* headline + intro */}
          <div className="grid flex-1 items-end gap-6 lg:grid-cols-[1.5fr_1fr] lg:gap-14">
            <div>
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: ready ? 1 : 0 }}
                transition={{ duration: 0.8, delay: 0.1 }}
                className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-bold"
              >
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#E31919] opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#E31919]" />
                </span>
                {c.pill}
              </motion.span>

              {/* 3 lines max; size = smaller of (screen width, screen height) */}
              <h1 className="mt-4 text-[clamp(2.3rem,min(5.8vw,11vh),8rem)] font-extrabold leading-[0.92] tracking-[-0.045em] lg:whitespace-nowrap">
                {[...c.lines, c.highlight].map((line, i, arr) => (
                  <span key={line} className="block overflow-hidden pb-[0.1em]">
                    <motion.span
                      className={`block will-change-transform ${
                        i === arr.length - 1
                          ? "bg-gradient-to-r from-[#FF6205] to-[#E31919] bg-clip-text text-transparent"
                          : ""
                      }`}
                      initial={{ y: "110%" }}
                      animate={{ y: ready ? 0 : "110%" }}
                      transition={{ duration: 1, delay: 0.15 + i * 0.13, ease }}
                    >
                      {line}
                    </motion.span>
                  </span>
                ))}
              </h1>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              transition={{ duration: 0.9, delay: 0.6, ease }}
              className="pb-2"
            >
              <p className="max-w-md text-base leading-relaxed text-[#EEEDE8]/60 md:text-lg">{c.text}</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <motion.a
                  href={c.primary.href}
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.97 }}
                  className="group inline-flex items-center gap-2 rounded-full bg-[#E31919] px-6 py-3.5 font-extrabold focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#EEEDE8]"
                >
                  {c.primary.label}
                  <ArrowUpRight
                    size={20}
                    strokeWidth={3}
                    className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </motion.a>
                <motion.a
                  href={c.secondary.href}
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.97 }}
                  className="inline-flex items-center rounded-full border-[1.5px] border-white/35 px-6 py-3.5 font-extrabold transition-colors hover:border-[#EEEDE8] hover:bg-white/5"
                >
                  {c.secondary.label}
                </motion.a>
              </div>
            </motion.div>
          </div>

          {/* stats */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
            transition={{ duration: 1, delay: 0.6, ease }}
            className="mt-6 grid grid-cols-2 overflow-hidden rounded-3xl border border-white/15 bg-white/[0.06] md:mt-8 lg:grid-cols-4"
          >
            {c.stats.map((s, i) => (
              <Stat key={s.title} s={s} i={i} ready={ready} />
            ))}
          </motion.div>
        </div>
      </section>
    </MotionConfig>
  );
}