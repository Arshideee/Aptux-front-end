import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

/*
  AptuX colour theme
  white #FFFFFF | ink #111111 | red #E31919
*/

// Replace names, roles and photos with your real team.
// Photos: put files in /public/team and use "/team/aarav.jpg".
const team = [
  { name: "Aarav Mehta", role: "Founder & CEO", accent: "#FF6205", image: "https://picsum.photos/seed/aptux-team1/700/700" },
  { name: "Sara Khan", role: "Head of Learning", accent: "#E31919", image: "https://picsum.photos/seed/aptux-team2/700/700" },
  { name: "Omar Hassan", role: "Lead Instructor", accent: "#1B0F05", image: "https://picsum.photos/seed/aptux-team3/700/700" },
  { name: "Priya Nair", role: "Community Lead", accent: "#FF7AB6", image: "https://picsum.photos/seed/aptux-team4/700/700" },
];

const ease = [0.2, 0.9, 0.2, 1];

export default function Team() {
  return (
    <section
      id="team"
      className="relative overflow-hidden bg-white font-['Bricolage_Grotesque',sans-serif] text-[#111]"
    >
      <div className="mx-auto max-w-[1280px] px-5 py-[72px] md:px-10 md:py-[90px]">
        {/* heading */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.8, ease }}
          className="grid gap-5 md:grid-cols-[1.2fr_1fr] md:items-end md:gap-14"
        >
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-white px-4 py-[7px] text-sm font-bold">
              <span className="h-2 w-2 rounded-full bg-[#E31919]" />
              Our team
            </span>
            <h2 className="mt-5 text-[clamp(2.2rem,5.2vw,4.4rem)] font-semibold leading-none tracking-[-0.04em]">
              Meet our team
              <span className="text-[#E31919]">.</span>
            </h2>
          </div>
          <p className="max-w-md text-lg leading-relaxed text-[#4B4B4B]">
            The people behind AptuX Learning.
          </p>
        </motion.div>

        {/* people */}
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:mt-14 md:gap-x-6 lg:grid-cols-4">
          {team.map((m, i) => (
            <motion.article
              key={m.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.7, delay: i * 0.1, ease }}
              className="group"
            >
              {/* photo: shown as it is, nothing laid over it */}
              <div className="aspect-[4/5] overflow-hidden rounded-3xl bg-neutral-200 md:rounded-[28px]">
                <img
                  src={m.image}
                  alt={m.name}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
              </div>

              <div className="mt-4 flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold leading-tight tracking-[-0.02em] md:text-2xl">{m.name}</h3>
                  <p className="mt-1.5 flex items-center gap-2 text-sm font-medium text-[#4B4B4B] md:text-base">
                    <span className="h-2 w-2 flex-none rounded-full bg-[#E31919]" />
                    {m.role}
                  </p>
                </div>
                <span className="grid h-10 w-10 flex-none place-items-center rounded-full border border-neutral-300 transition-all duration-300 group-hover:border-[#E31919] group-hover:bg-[#E31919] group-hover:text-white">
                  <ArrowUpRight size={18} strokeWidth={2.5} />
                </span>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}