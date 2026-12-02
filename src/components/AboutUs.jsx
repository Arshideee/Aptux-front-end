import { motion } from "framer-motion";
import { Eye, Target } from "lucide-react";

/* ---- Edit your content here ---- */
const content = {
  heading: "About Us",
  eyebrow: "Who we are",
  title: "Empowering Through Skills",
  lead: "At AptuX Learning, we believe skills create opportunities and empower individuals to achieve more.",
  paragraphs: [
    "We are a skill development and learning platform committed to delivering practical, industry-relevant and career-focused education that prepares individuals for a changing world.",
    "Through professional training, vocational education and academic programmes, we help learners build practical expertise, enhance their capabilities and unlock new career opportunities.",
    "From Montessori Teacher Training and Advanced Practical Accounting to Digital Marketing, Share Trading and Online Degree Programmes, we bring diverse learning opportunities under one platform.",
  ],
  vision: {
    label: "Our Vision",
    text: "To build a skilled and empowered generation equipped to embrace opportunities and shape the future.",
  },
  mission: {
    label: "Our Mission",
    text: "To make quality, practical and career-oriented education accessible to all, bridging the gap between learning and real-world skills.",
  },
};
/* -------------------------------- */

const ease = [0.2, 0.9, 0.2, 1];

const reveal = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.9, delay, ease },
});

export default function AboutUs() {
  const c = content;
  return (
    <section
      id="about"
      className="relative overflow-hidden bg-white font-['Bricolage_Grotesque',sans-serif] text-[#111]"
    >
      {/* soft red glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-16 -right-[10%] h-[520px] w-[520px] rounded-full bg-[radial-gradient(closest-side,rgba(227,25,25,0.12),transparent)]"
      />

      <div className="relative mx-auto max-w-[1280px] px-5 py-[72px] md:px-10 md:py-[120px]">
        {/* section heading */}
        <motion.div {...reveal()} className="mb-10 md:mb-14">
          <h2 className="text-[clamp(1.75rem,3.2vw,2.75rem)] font-semibold leading-none tracking-[-0.03em]">
            {c.heading}
          </h2>
          <span className="mt-4 block h-1 w-14 rounded-full bg-[#E31919]" />
        </motion.div>

        {/* eyebrow */}
        <motion.span
          {...reveal(0.03)}
          className="inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-white px-4 py-[7px] text-sm font-bold"
        >
          <span className="h-2 w-2 rounded-full bg-[#E31919]" />
          {c.eyebrow}
        </motion.span>

        {/* title */}
       <motion.h3
  {...reveal(0.05)}
  className="mt-6 whitespace-nowrap text-[clamp(2rem,9.5vw,3rem)] font-semibold leading-[0.92] tracking-[-0.05em]"
>
  {c.title}
  <span className="text-[#E31919]">.</span>
</motion.h3>

        {/* lead */}
        <motion.p
          {...reveal(0.1)}
          className="mt-10 max-w-[30ch] text-[clamp(1.3rem,2.3vw,1.9rem)] font-medium leading-[1.3] tracking-[-0.01em] md:mt-14"
        >
          {c.lead}
        </motion.p>

        {/* paragraphs */}
        <motion.div
          {...reveal(0.15)}
          className="mt-12 grid gap-7 md:mt-[72px] md:grid-cols-3 md:gap-12"
        >
          {c.paragraphs.map((p, i) => (
            <p key={i} className="text-[1.05rem] leading-[1.7] text-[#4B4B4B]">
              <span className="mb-[18px] block h-1 w-10 rounded-full bg-[#E31919]" />
              {p}
            </p>
          ))}
        </motion.div>

        {/* vision + mission */}
      <motion.div
  {...reveal(0.1)}
  className="mt-12 grid overflow-hidden rounded-[24px] shadow-[0_20px_45px_-25px_rgba(0,0,0,0.3)] md:mt-16 md:grid-cols-2 md:rounded-[30px]"
>
  <article className="flex min-h-[210px] flex-col justify-between bg-[#E31919] p-6 text-white md:min-h-[260px] md:p-9">
    <h3 className="flex items-center gap-3 text-lg font-extrabold">
      <Eye size={22} strokeWidth={2.2} />
      {c.vision.label}
    </h3>
    <p className="mt-6 text-[clamp(1.15rem,1.8vw,1.5rem)] font-medium leading-[1.35] tracking-[-0.015em]">
      {c.vision.text}
    </p>
  </article>

  <article className="flex min-h-[210px] flex-col justify-between bg-[#F5F5F5] p-6 text-[#111] md:min-h-[260px] md:p-9">
    <h3 className="flex items-center gap-3 text-lg font-extrabold">
      <Target size={22} strokeWidth={2.2} className="text-[#E31919]" />
      {c.mission.label}
    </h3>
    <p className="mt-6 text-[clamp(1.15rem,1.8vw,1.5rem)] font-medium leading-[1.35] tracking-[-0.015em]">
      {c.mission.text}
    </p>
  </article>
</motion.div>
      </div>
    </section>
  );
}