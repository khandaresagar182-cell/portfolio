"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

interface SectionProps {
  children: React.ReactNode;
  align?: "center" | "left" | "right";
  scrollRange: [number, number]; // [fadeInStart, fadeOutEnd]
  scrollYProgress: ReturnType<typeof useScroll>["scrollYProgress"];
}

function OverlaySection({
  children,
  align = "center",
  scrollRange,
  scrollYProgress,
}: SectionProps) {
  const [start, end] = scrollRange;
  const mid = (start + end) / 2;
  const fadeInEnd = start + (mid - start) * 0.6;
  const fadeOutStart = mid + (end - mid) * 0.4;

  const opacity = useTransform(
    scrollYProgress,
    [start, fadeInEnd, fadeOutStart, end],
    [0, 1, 1, 0]
  );

  const y = useTransform(
    scrollYProgress,
    [start, fadeInEnd, fadeOutStart, end],
    [60, 0, 0, -60]
  );

  const scale = useTransform(
    scrollYProgress,
    [start, fadeInEnd, fadeOutStart, end],
    [0.95, 1, 1, 0.95]
  );

  const alignmentClasses = {
    center: "items-center justify-center text-center",
    left: "items-start justify-center text-left pl-8 md:pl-20 lg:pl-32",
    right: "items-end justify-center text-right pr-8 md:pr-20 lg:pr-32",
  };

  return (
    <motion.div
      className={`fixed inset-0 flex flex-col z-10 pointer-events-none ${alignmentClasses[align]}`}
      style={{ opacity, y, scale }}
    >
      {children}
    </motion.div>
  );
}

export default function Overlay() {
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 z-10 pointer-events-none"
      style={{ height: "500vh" }}
    >
      {/* Section 1: Hero — 0% to 25% scroll */}
      <OverlaySection
        align="center"
        scrollRange={[0, 0.25]}
        scrollYProgress={scrollYProgress}
      >
        <div className="px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.3 }}
          >
            <p className="text-sm md:text-base tracking-[0.3em] uppercase text-violet-400 mb-4 font-light">
              Portfolio 2026
            </p>
          </motion.div>
          <motion.h1
            className="text-4xl md:text-7xl lg:text-8xl font-bold leading-tight tracking-tight"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.5 }}
          >
            <span className="block bg-gradient-to-r from-white via-violet-200 to-violet-400 bg-clip-text text-transparent">
              Creative
            </span>
            <span className="block bg-gradient-to-r from-violet-400 via-violet-300 to-white bg-clip-text text-transparent">
              Developer.
            </span>
          </motion.h1>
          <motion.div
            className="mt-6 h-[2px] w-16 md:w-24 mx-auto bg-gradient-to-r from-transparent via-violet-500 to-transparent"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.2, delay: 0.8 }}
          />
        </div>
      </OverlaySection>

      {/* Section 2: Statement — 30% to 55% scroll */}
      <OverlaySection
        align="left"
        scrollRange={[0.3, 0.55]}
        scrollYProgress={scrollYProgress}
      >
        <div className="max-w-2xl">
          <p className="text-xs md:text-sm tracking-[0.25em] uppercase text-violet-400/70 mb-3 font-light">
            What I Do
          </p>
          <h2 className="text-3xl md:text-5xl lg:text-6xl font-semibold leading-tight">
            <span className="text-white/90">I build</span>
            <br />
            <span className="bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
              digital experiences.
            </span>
          </h2>
          <p className="mt-4 text-base md:text-lg text-white/40 max-w-md font-light leading-relaxed">
            Crafting performant, immersive interfaces that push the boundaries of web technology.
          </p>
        </div>
      </OverlaySection>

      {/* Section 3: Philosophy — 60% to 85% scroll */}
      <OverlaySection
        align="right"
        scrollRange={[0.6, 0.85]}
        scrollYProgress={scrollYProgress}
      >
        <div className="max-w-2xl">
          <p className="text-xs md:text-sm tracking-[0.25em] uppercase text-violet-400/70 mb-3 font-light">
            Philosophy
          </p>
          <h2 className="text-3xl md:text-5xl lg:text-6xl font-semibold leading-tight">
            <span className="text-white/90">Bridging</span>
            <br />
            <span className="bg-gradient-to-r from-fuchsia-400 to-violet-400 bg-clip-text text-transparent">
              design &amp; engineering.
            </span>
          </h2>
          <p className="mt-4 text-base md:text-lg text-white/40 max-w-md font-light leading-relaxed ml-auto">
            Where creative vision meets technical precision — building the future of the web.
          </p>
        </div>
      </OverlaySection>
    </div>
  );
}
