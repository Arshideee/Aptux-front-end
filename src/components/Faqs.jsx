import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Plus } from "lucide-react";

/* ---- Edit your content here ---- */
const content = {
  eyebrow: "FAQs",
  title: "Frequently asked questions",
  text: "Can't find what you're looking for? Our support team is happy to help.",
  button: { label: "Contact support", href: "#contact" },
  faqs: [
    {
      q: "Who can join AptuX courses?",
      a: "Anyone who wants to learn. Our courses start from the basics, so you don't need any previous experience unless a course page says otherwise.",
    },
    {
      q: "Are the courses live or self-paced?",
      a: "Replace this with your answer. For example: most courses combine live classes with recorded lessons, so you can catch up whenever you need to.",
    },
    {
      q: "Will I get a certificate?",
      a: "Replace this with your answer. For example: yes, you receive a certificate of completion after finishing the course and its final project.",
    },
    {
      q: "How long does a course take?",
      a: "Replace this with your answer. For example: most courses take 4 to 12 weeks, depending on the topic and how many hours you study each week.",
    },
    {
      q: "What if I need help while learning?",
      a: "Replace this with your answer. For example: our mentors and support team answer questions through chat and live sessions.",
    },
    {
      q: "What is your refund policy?",
      a: "Replace this with your policy. For example: you can request a full refund within 7 days of enrolling if the course isn't right for you.",
    },
  ],
};
/* -------------------------------- */

const ease = [0.2, 0.9, 0.2, 1];

function Item({ faq, index, open, onToggle }) {
  const id = `faq-${index}`;
  return (
    <div className="border-b border-black/10 dark:border-white/10">
      <h3>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          id={`${id}-button`}
          className="group flex w-full items-center gap-4 py-6 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E31919] md:gap-6 md:py-8"
        >
          <span className="w-8 flex-none text-sm font-bold text-[#6B5B4D] md:w-10 dark:text-[#B8A99B]">
            {String(index + 1).padStart(2, "0")}
          </span>
          <span
            className={`flex-1 text-lg font-bold leading-snug tracking-[-0.02em] transition-colors md:text-2xl ${
              open ? "text-[#E31919]" : "group-hover:text-[#E31919]"
            }`}
          >
            {faq.q}
          </span>
          <motion.span
            animate={{ rotate: open ? 45 : 0 }}
            transition={{ duration: 0.3, ease }}
            className={`grid h-10 w-10 flex-none place-items-center rounded-full border-2 transition-colors md:h-12 md:w-12 ${
              open
                ? "border-[#E31919] bg-[#E31919] text-[#EEEDE8]"
                : "border-[#1B0F05]/20 dark:border-white/25"
            }`}
          >
            <Plus size={20} strokeWidth={3} />
          </motion.span>
        </button>
      </h3>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={`${id}-panel`}
            role="region"
            aria-labelledby={`${id}-button`}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease }}
            className="overflow-hidden"
          >
            <p className="max-w-2xl pb-7 pl-12 pr-14 text-base leading-relaxed text-[#6B5B4D] md:pb-9 md:pl-16 md:text-lg dark:text-[#B8A99B]">
              {faq.a}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(0); // first question open; use null for all closed
  const c = content;

  return (
    <section
      id="faq"
      className="m-3.5 rounded-[28px] bg-[#F6F3EC] px-5 py-14 font-['Bricolage_Grotesque',sans-serif] text-[#1B0F05] md:px-14 md:py-24 dark:bg-[#1B120A] dark:text-[#EEEDE8]"
    >
      <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        {/* left: heading */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.8, ease }}
          className="self-start lg:sticky lg:top-24"
        >
          <span className="inline-block rounded-full bg-[#E31919] px-4 py-1.5 text-sm font-extrabold text-[#EEEDE8]">
            {c.eyebrow}
          </span>
          <h2 className="mt-6 text-[clamp(2.4rem,5.4vw,5rem)] font-extrabold leading-[0.95] tracking-[-0.04em]">
            {c.title}
          </h2>
          <p className="mt-5 max-w-sm text-lg leading-relaxed text-[#6B5B4D] dark:text-[#B8A99B]">{c.text}</p>
          <motion.a
            href={c.button.href}
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.96 }}
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#1B0F05] px-6 py-3.5 font-extrabold text-[#EEEDE8] dark:bg-[#EEEDE8] dark:text-[#1B0F05]"
          >
            {c.button.label} <ArrowUpRight size={20} strokeWidth={3} />
          </motion.a>
        </motion.div>

        {/* right: accordion */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.8, delay: 0.15, ease }}
          className="border-t border-black/10 dark:border-white/10"
        >
          {c.faqs.map((faq, i) => (
            <Item
              key={faq.q}
              faq={faq}
              index={i}
              open={openIndex === i}
              onToggle={() => setOpenIndex(openIndex === i ? null : i)}
            />
          ))}
        </motion.div>
      </div>
    </section>
  );
}