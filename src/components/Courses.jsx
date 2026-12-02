// Courses.jsx
// Dependencies: npm i framer-motion lucide-react

import { motion } from "framer-motion";
import { ArrowRight, Blocks, Calculator, Check } from "lucide-react";

const ENQUIRY_LINK = "#"; // replace with your WhatsApp or form link

/* ---- Edit your content here ---- */
const courses = [
  {
    name: "Montessori TTC",
    tag: "Online & Offline",
    lead: "Become a confident, qualified Montessori teacher.",
    description:
      "This Diploma in Montessori TTC prepares you to teach LKG to Class 4 in English-medium schools. It covers educational psychology, pre-school education and management, and Montessori philosophy and method. It also includes live online classes with recordings, Spoken English sessions, special sessions by Educational Psychologists, AI tools training for teachers, and teaching practice at a school near you. You receive an international certificate from Ceed International.",
    Icon: Blocks,
    tone: "bg-[#E31919]",
  },
  {
    name: "ACPA",
    subtitle: "Advanced Course in Practical Accounting",
    lead: "Learn accounting the way businesses actually use it.",
    description: "ACPA takes you from fundamentals to job-ready skills with hands-on training in:",
    list: ["Tally Prime", "Advanced Excel", "Power BI", "GST Registration", "ITR Filing", "GCC VAT and more"],
    note: "Ideal for commerce students, job seekers and working professionals who want to build a career in accounting and finance.",
    Icon: Calculator,
    tone: "bg-[#111]",
  },
];
/* -------------------------------- */

const ease = [0.2, 0.9, 0.2, 1];

export default function Courses() {
  return (
    <section
      id="courses"
      aria-labelledby="courses-title"
      className="relative overflow-hidden bg-white font-['Bricolage_Grotesque',sans-serif] text-[#111]"
    >
      <div className="mx-auto max-w-[1280px] px-5 py-[72px] md:px-10 md:py-[90px]">
        {/* heading */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.8, ease }}
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-white px-4 py-[7px] text-sm font-bold">
            <span className="h-2 w-2 rounded-full bg-[#E31919]" />
            Courses
          </span>
          <h2
            id="courses-title"
            className="mt-5 text-balance text-[clamp(2.2rem,5.2vw,4.4rem)] font-semibold leading-none tracking-[-0.04em]"
          >
            Choose your course<span className="text-[#E31919]">.</span>
          </h2>
        </motion.div>

        {/* cards */}
        <div className="mt-10 grid gap-5 md:mt-14 md:grid-cols-2 md:gap-8">
          {courses.map(({ name, subtitle, tag, lead, description, list, note, Icon, tone }, i) => (
            <motion.article
              key={name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.7, delay: i * 0.12, ease }}
              className="group flex min-w-0 flex-col overflow-hidden rounded-[28px] border border-neutral-200 bg-white transition-all duration-300 hover:-translate-y-1.5 hover:border-[#E31919]/40 hover:shadow-[0_30px_60px_-30px_rgba(0,0,0,0.35)] md:rounded-[36px]"
            >
              {/* top panel */}
              <div className={`relative grid h-[clamp(190px,20vw,240px)] place-items-center overflow-hidden ${tone}`}>
                <div
                  aria-hidden
                  className="absolute h-[200px] w-[200px] rounded-full border border-white/25 transition-transform duration-700 group-hover:scale-110"
                />
                <div
                  aria-hidden
                  className="absolute h-[300px] w-[300px] rounded-full border border-white/15 transition-transform duration-700 group-hover:scale-110"
                />
                <div className="relative grid h-24 w-24 place-items-center rounded-full bg-white text-[#111] shadow-lg md:h-28 md:w-28">
                  <Icon className="h-11 w-11 md:h-12 md:w-12" strokeWidth={1.75} />
                </div>
                {tag && (
                  <span className="absolute left-5 top-5 rounded-full bg-white px-3.5 py-1.5 text-sm font-bold text-[#111] md:left-7 md:top-7">
                    {tag}
                  </span>
                )}
              </div>

              {/* details */}
              <div className="flex flex-1 flex-col p-6 sm:p-8 md:p-10">
                <h3 className="text-[clamp(1.9rem,3.2vw,2.6rem)] font-semibold leading-[1.02] tracking-[-0.03em]">
                  {name}
                </h3>
                {subtitle && <p className="mt-2 text-base font-semibold text-[#E31919] md:text-lg">{subtitle}</p>}

                <p className="mt-5 text-lg font-semibold leading-snug tracking-[-0.01em] md:text-xl">{lead}</p>
                <p className="mt-3 max-w-[38em] text-[1.05rem] leading-[1.7] text-[#4B4B4B]">{description}</p>

                {list && (
                  <ul className="mt-5 grid gap-x-6 gap-y-3 sm:grid-cols-2">
                    {list.map((item) => (
                      <li key={item} className="flex items-center gap-3 font-medium">
                        <span className="grid h-6 w-6 flex-none place-items-center rounded-full bg-[#E31919]/10 text-[#E31919]">
                          <Check size={14} strokeWidth={3.5} />
                        </span>
                        {item}
                      </li>
                    ))}
                  </ul>
                )}

                {note && <p className="mt-5 text-[1.05rem] leading-[1.7] text-[#4B4B4B]">{note}</p>}

                <div className="mt-auto pt-8">
                  <a
                    href={ENQUIRY_LINK}
                    className="group/btn inline-flex items-center gap-3 rounded-full bg-[#E31919] py-1.5 pl-6 pr-1.5 font-bold text-white shadow-[0_12px_30px_-12px_rgba(227,25,25,0.7)] transition-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111]"
                  >
                    Enquire now
                    <span className="grid h-10 w-10 place-items-center rounded-full bg-white text-[#E31919]">
                      <ArrowRight
                        className="h-[18px] w-[18px] transition-transform group-hover/btn:translate-x-0.5"
                        strokeWidth={2.5}
                      />
                    </span>
                  </a>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}