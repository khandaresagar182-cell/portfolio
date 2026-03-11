"use client";

import { motion } from "framer-motion";

interface Project {
  title: string;
  description: string;
  tags: string[];
  gradient: string;
  accentColor: string;
  link: string;
}

const projects: Project[] = [
  {
    title: "Nebula Dashboard",
    description:
      "A real-time analytics platform with WebGL data visualizations and scroll-driven storytelling for complex datasets.",
    tags: ["React", "Three.js", "D3", "WebSocket"],
    gradient: "from-violet-600/20 to-fuchsia-600/20",
    accentColor: "rgb(139, 92, 246)",
    link: "#",
  },
  {
    title: "Aurora Commerce",
    description:
      "High-performance e-commerce experience with sub-100ms page loads, AI-powered recommendations, and immersive product previews.",
    tags: ["Next.js", "Edge Functions", "Stripe", "AI"],
    gradient: "from-cyan-600/20 to-violet-600/20",
    accentColor: "rgb(34, 211, 238)",
    link: "#",
  },
  {
    title: "Synth Studio",
    description:
      "Browser-based music production tool with Web Audio API, real-time collaboration, and a fully custom waveform editor.",
    tags: ["TypeScript", "Web Audio", "Canvas", "CRDT"],
    gradient: "from-fuchsia-600/20 to-rose-600/20",
    accentColor: "rgb(232, 121, 249)",
    link: "#",
  },
  {
    title: "Void OS",
    description:
      "An experimental desktop-in-the-browser with window management, a file system, and inter-app communication via service workers.",
    tags: ["Vue 3", "IndexedDB", "Service Workers", "WASM"],
    gradient: "from-emerald-600/20 to-cyan-600/20",
    accentColor: "rgb(52, 211, 153)",
    link: "#",
  },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.1,
    },
  },
};

const cardVariants = {
  hidden: {
    opacity: 0,
    y: 60,
    scale: 0.92,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.9,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

const headingVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] as const },
  },
};

export default function Projects() {
  return (
    <section
      style={{
        position: "relative",
        zIndex: 20,
        paddingTop: "clamp(96px, 12vw, 160px)",
        paddingBottom: "clamp(96px, 12vw, 160px)",
        paddingLeft: "clamp(24px, 4vw, 80px)",
        paddingRight: "clamp(24px, 4vw, 80px)",
        background: "linear-gradient(to bottom, #0c0e2b 0%, #080a1f 100%)",
      }}
    >
      {/* Section divider */}
      <motion.div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: "clamp(64px, 8vw, 96px)",
        }}
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 1 }}
      >
        <div
          style={{
            height: "1px",
            flex: 1,
            background:
              "linear-gradient(to right, transparent, rgba(139, 92, 246, 0.2))",
          }}
        />
        <span
          style={{
            padding: "0 24px",
            fontSize: "clamp(10px, 1vw, 12px)",
            letterSpacing: "0.35em",
            textTransform: "uppercase",
            color: "rgba(167, 139, 250, 0.4)",
            fontWeight: 300,
          }}
        >
          Selected Work
        </span>
        <div
          style={{
            height: "1px",
            flex: 1,
            background:
              "linear-gradient(to left, transparent, rgba(139, 92, 246, 0.2))",
          }}
        />
      </motion.div>

      {/* Heading */}
      <motion.div
        style={{
          textAlign: "center",
          marginBottom: "clamp(64px, 8vw, 80px)",
        }}
        variants={headingVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.3 }}
      >
        <h2
          style={{
            fontSize: "clamp(2rem, 5vw, 4rem)",
            fontWeight: 700,
            letterSpacing: "-0.03em",
            background:
              "linear-gradient(135deg, #fff 0%, #ddd6fe 60%, #a78bfa 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}
        >
          Projects
        </h2>
        <p
          style={{
            marginTop: "16px",
            color: "rgba(255,255,255,0.3)",
            fontSize: "clamp(13px, 1.2vw, 15px)",
            maxWidth: "460px",
            marginLeft: "auto",
            marginRight: "auto",
            fontWeight: 300,
            lineHeight: 1.7,
            letterSpacing: "0.01em",
          }}
        >
          A curated collection of recent work spanning creative development,
          interactive experiences, and scalable platforms.
        </p>
      </motion.div>

      {/* Grid */}
      <motion.div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 480px), 1fr))",
          gap: "clamp(16px, 2vw, 28px)",
          maxWidth: "1200px",
          marginLeft: "auto",
          marginRight: "auto",
        }}
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.1 }}
      >
        {projects.map((project, index) => (
          <motion.a
            key={index}
            href={project.link}
            variants={cardVariants}
            whileHover={{ y: -6, transition: { duration: 0.3, ease: "easeOut" } }}
            id={`project-card-${index}`}
            style={{
              position: "relative",
              display: "block",
              borderRadius: "16px",
              border: "1px solid rgba(255,255,255,0.04)",
              overflow: "hidden",
              textDecoration: "none",
              color: "inherit",
              cursor: "pointer",
            }}
            className="group"
          >
            {/* Gradient bg on hover */}
            <div
              className={`absolute inset-0 bg-gradient-to-br ${project.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-700`}
            />

            {/* Glass */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                backdropFilter: "blur(40px)",
                WebkitBackdropFilter: "blur(40px)",
                background: "rgba(255,255,255,0.02)",
              }}
            />

            {/* Hover glow ring */}
            <div
              className="absolute -inset-[1px] rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700 -z-10"
              style={{
                background: `linear-gradient(135deg, transparent, ${project.accentColor}33, transparent)`,
                filter: "blur(4px)",
              }}
            />

            {/* Content */}
            <div
              style={{
                position: "relative",
                padding: "clamp(28px, 3vw, 40px)",
              }}
            >
              {/* Number + Arrow row */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "16px",
                }}
              >
                <span
                  style={{
                    fontSize: "11px",
                    fontFamily: "monospace",
                    color: "rgba(139, 92, 246, 0.3)",
                    letterSpacing: "0.1em",
                  }}
                >
                  {(index + 1).toString().padStart(2, "0")}
                </span>

                <div
                  className="group-hover:border-violet-500/30 group-hover:bg-violet-500/10 transition-all duration-500"
                  style={{
                    width: "32px",
                    height: "32px",
                    borderRadius: "50%",
                    border: "1px solid rgba(255,255,255,0.05)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <svg
                    className="text-white/15 group-hover:text-violet-400 transition-all duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    style={{ width: "14px", height: "14px" }}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M7 17L17 7M17 7H7M17 7v10"
                    />
                  </svg>
                </div>
              </div>

              <h3
                className="group-hover:text-white transition-colors duration-500"
                style={{
                  fontSize: "clamp(18px, 2vw, 22px)",
                  fontWeight: 600,
                  marginBottom: "10px",
                  color: "rgba(255,255,255,0.85)",
                  letterSpacing: "-0.01em",
                }}
              >
                {project.title}
              </h3>

              <p
                className="group-hover:text-white/45 transition-colors duration-500"
                style={{
                  fontSize: "clamp(13px, 1.1vw, 14px)",
                  color: "rgba(255,255,255,0.3)",
                  lineHeight: 1.65,
                  marginBottom: "24px",
                }}
              >
                {project.description}
              </p>

              {/* Tags */}
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="group-hover:text-violet-300/80 group-hover:border-violet-500/15 transition-all duration-500"
                    style={{
                      fontSize: "10px",
                      padding: "5px 12px",
                      borderRadius: "100px",
                      border: "1px solid rgba(255,255,255,0.05)",
                      color: "rgba(167, 139, 250, 0.45)",
                      fontWeight: 500,
                      letterSpacing: "0.05em",
                    }}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </motion.a>
        ))}
      </motion.div>
    </section>
  );
}
