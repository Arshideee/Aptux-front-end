import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";

import img1 from "../Images/img1.jpeg";
import img2 from "../Images/img2.jpeg";
import img3 from "../Images/img3.jpeg";
import img4 from "../Images/img4.jpeg";

/* ---- Edit your content here ---- */
const content = {
  eyebrow: "Our community",
  title: "Learning that happens together.",
  text: "Live classes, mentor support and project work, built around how people actually learn.",
  photos: [
    { src: img1, alt: "Students in a live class", title: "Live classes", caption: "Taught by industry mentors" },
    { src: img2, alt: "A study group working together", title: "Study groups", caption: "Learn alongside peers" },
    { src: img3, alt: "Graduation day", title: "Graduation", caption: "Certificates employers recognise" },
    { src: img4, alt: "A learner building a project", title: "Hands-on projects", caption: "Build a real portfolio" },
  ],
};
/* -------------------------------- */

const ease = [0.2, 0.9, 0.2, 1];

const TARGET_W = 1000; // px: enough for the largest card, sharp on retina

/*
  Shrinks each photo once, in a background worker thread, so the page itself is never blocked
  (no jank on refresh) and scrolling never has to re-decode a huge original.
*/
const WORKER_CODE = `
self.onmessage = async (e) => {
  const { i, src, w } = e.data;
  try {
    const blob = await (await fetch(src)).blob();
    const bmp = await createImageBitmap(blob);
    const k = Math.min(1, w / bmp.width);
    const c = new OffscreenCanvas(Math.round(bmp.width * k), Math.round(bmp.height * k));
    c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
    bmp.close && bmp.close();
    const out = await c.convertToBlob({ type: "image/jpeg", quality: 0.82 });
    self.postMessage({ i, out });
  } catch (err) {
    self.postMessage({ i, failed: true });
  }
};
`;

function useLightPhotos(photos) {
  const [urls, setUrls] = useState(() => photos.map(() => null));

  useEffect(() => {
    let off = false;
    const made = [];
    const set = (i, url) =>
      !off &&
      setUrls((u) => {
        if (u[i]) return u;
        const next = [...u];
        next[i] = url;
        return next;
      });
    const fallBack = () => photos.forEach((p, i) => set(i, p.src));

    if (typeof Worker === "undefined" || typeof OffscreenCanvas === "undefined") {
      fallBack();
      return;
    }

    let worker;
    let workerUrl;
    try {
      workerUrl = URL.createObjectURL(new Blob([WORKER_CODE], { type: "text/javascript" }));
      worker = new Worker(workerUrl);
    } catch {
      fallBack();
      return;
    }

    worker.onmessage = ({ data }) => {
      if (off) return;
      if (data.failed) return set(data.i, photos[data.i].src);
      const url = URL.createObjectURL(data.out);
      made.push(url);
      set(data.i, url);
    };
    worker.onerror = fallBack;

    photos.forEach((p, i) =>
      worker.postMessage({ i, src: new URL(p.src, window.location.href).href, w: TARGET_W })
    );

    return () => {
      off = true;
      worker.terminate();
      URL.revokeObjectURL(workerUrl);
      made.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [photos]);

  return urls;
}

export default function PhotoStrip() {
  const photos = content.photos;
  const n = photos.length;
  const reduce = useReducedMotion();
  const urls = useLightPhotos(photos);

  const scroller = useRef(null);
  const raf = useRef(0);
  const lock = useRef(false);
  const target = useRef(0);
  const lockTimer = useRef(0);

  const [index, setIndex] = useState(0);
  const [loaded, setLoaded] = useState({});

  const markLoaded = useCallback((i) => setLoaded((l) => (l[i] ? l : { ...l, [i]: true })), []);

  /* fully decode each photo up front, so the first slide change never waits on a big image */
  const prepare = useCallback(
    (el, i) => {
      if (!el || el.dataset.prepared) return;
      el.dataset.prepared = "1";
      (el.decode ? el.decode() : Promise.resolve()).catch(() => {}).then(() => markLoaded(i));
    },
    [markLoaded]
  );

  /* scroll to a slide. The browser does the animation (scroll-snap), so it never gets stuck. */
  const goTo = useCallback(
    (i) => {
      const el = scroller.current;
      if (!el) return;
      const cards = el.children;
      lock.current = true;
      clearTimeout(lockTimer.current);
      lockTimer.current = setTimeout(() => (lock.current = false), reduce ? 50 : 1500);
      target.current = cards[i].offsetLeft - cards[0].offsetLeft;
      setIndex(i);
      el.scrollTo({ left: target.current, behavior: reduce ? "auto" : "smooth" });
    },
    [reduce]
  );

  /* keep the dots in sync when the person swipes or scrolls by hand */
  const onScroll = () => {
    if (lock.current) {
      // unlock as soon as the slide has arrived
      if (Math.abs(scroller.current.scrollLeft - target.current) <= 2) lock.current = false;
      return;
    }
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      const el = scroller.current;
      if (!el) return;
      const cards = el.children;
      const base = cards[0].offsetLeft;
      let best = 0;
      let d = Infinity;
      for (let i = 0; i < cards.length; i++) {
        const dist = Math.abs(cards[i].offsetLeft - base - el.scrollLeft);
        if (dist < d) {
          d = dist;
          best = i;
        }
      }
      if (el.scrollLeft >= el.scrollWidth - el.clientWidth - 2) best = n - 1;
      setIndex(best);
    });
  };

  useEffect(
    () => () => {
      cancelAnimationFrame(raf.current);
      clearTimeout(lockTimer.current);
    },
    []
  );

  const onKeyDown = (e) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      goTo((index + 1) % n);
    }
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goTo((index - 1 + n) % n);
    }
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label={content.eyebrow}
      onTouchStart={() => {
        lock.current = false;
      }}
      className="relative overflow-hidden bg-white font-['Bricolage_Grotesque',sans-serif] text-[#111]"
    >
      <div className="mx-auto max-w-[1280px] px-5 py-[72px] md:px-10 md:py-[110px]">
        {/* heading */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.8, ease }}
          className="mb-10 grid gap-5 md:mb-14 md:grid-cols-[1.2fr_1fr] md:items-end md:gap-14"
        >
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-white px-4 py-[7px] text-sm font-bold">
              <span className="h-2 w-2 rounded-full bg-[#E31919]" />
              {content.eyebrow}
            </span>
            <h2 className="mt-5 text-[clamp(2.2rem,5.2vw,4.4rem)] font-semibold leading-[1] tracking-[-0.04em]">
              {content.title}
              <span className="text-[#E31919]">.</span>
            </h2>
          </div>
          <p className="max-w-md text-lg leading-relaxed text-[#4B4B4B]">{content.text}</p>
        </motion.div>

        {/* slides */}
        <div
          ref={scroller}
          tabIndex={0}
          onKeyDown={onKeyDown}
          onScroll={onScroll}
          className="relative -mx-5 flex snap-x snap-mandatory scroll-pl-5 gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:-mx-10 md:scroll-pl-10 md:gap-5 md:px-10 [&::-webkit-scrollbar]:hidden focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[#E31919]"
        >
          {photos.map((p, i) => (
            <figure
              key={p.title}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${n}`}
              className={`group relative aspect-[4/5] w-[78vw] flex-none snap-start transform-gpu overflow-hidden rounded-[28px] bg-neutral-200 transition-opacity duration-500 sm:w-[400px] lg:w-[440px] ${
                i === index ? "opacity-100" : "opacity-70"
              }`}
            >
              {!loaded[i] && <div aria-hidden className="absolute inset-0 animate-pulse bg-neutral-300" />}
              {urls[i] && (
              <img
                ref={(el) => el && el.complete && prepare(el, i)}
                src={urls[i]}
                alt={p.alt}
                draggable={false}
                decoding="async"
                onLoad={(e) => prepare(e.currentTarget, i)}
                onError={() => markLoaded(i)}
                className={`absolute inset-0 h-full w-full select-none object-cover transition-[opacity,transform] duration-700 ease-out group-hover:scale-105 ${
                  loaded[i] ? "opacity-100" : "opacity-0"
                }`}
              />
              )}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent"
              />
              <figcaption className="absolute inset-x-0 bottom-0 p-6 text-white md:p-7">
                <span className="mb-4 block h-1 w-10 rounded-full bg-[#E31919]" />
                <span className="block text-[clamp(1.4rem,2.4vw,1.9rem)] font-semibold leading-tight tracking-[-0.02em]">
                  {p.title}
                </span>
                <span className="mt-1 block text-sm text-white/80 md:text-base">{p.caption}</span>
              </figcaption>
            </figure>
          ))}
        </div>

        {/* controls */}
        <div className="mt-8 flex items-center justify-between gap-4">
          <div className="flex gap-2">
            {photos.map((p, i) => (
              <button
                key={p.title}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Go to slide ${i + 1}`}
                aria-current={i === index}
                className="relative h-1.5 w-10 overflow-hidden rounded-full bg-black/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E31919] sm:w-14"
              >
                <i
                  className={`absolute inset-0 origin-left rounded-full bg-[#E31919] transition-transform duration-500 ${
                    i === index ? "scale-x-100" : "scale-x-0"
                  }`}
                />
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            {[
              { label: "Previous slide", Icon: ArrowLeft, to: (index - 1 + n) % n },
              { label: "Next slide", Icon: ArrowRight, to: (index + 1) % n },
            ].map(({ label, Icon, to }) => (
              <button
                key={label}
                type="button"
                onClick={() => goTo(to)}
                aria-label={label}
                className="grid h-12 w-12 place-items-center rounded-full border border-neutral-300 bg-white transition-all duration-300 hover:border-[#E31919] hover:bg-[#E31919] hover:text-white active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E31919]"
              >
                <Icon size={20} strokeWidth={2.5} />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}