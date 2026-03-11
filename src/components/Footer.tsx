"use client";

import { motion } from "framer-motion";

export default function Footer() {
  return (
    <footer className="relative z-20 border-t border-white/[0.04] py-16 md:py-20 px-6 md:px-12 lg:px-20">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          {/* Left — CTA */}
          <motion.div
            className="text-center md:text-left"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h3 className="text-2xl md:text-3xl font-semibold mb-2">
              <span className="bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent">
                Let&apos;s create something
              </span>
            </h3>
            <p className="text-white/30 text-sm font-light">
              extraordinary together.
            </p>
          </motion.div>

          {/* Right — Links */}
          <motion.div
            className="flex items-center gap-6"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            {["GitHub", "Twitter", "LinkedIn", "Email"].map((label) => (
              <a
                key={label}
                href="#"
                className="text-xs md:text-sm text-white/30 hover:text-violet-400 transition-colors duration-300 tracking-wide"
              >
                {label}
              </a>
            ))}
          </motion.div>
        </div>

        {/* Bottom */}
        <div className="mt-12 pt-6 border-t border-white/[0.04] flex flex-col md:flex-row items-center justify-between gap-4">
          <span className="text-xs text-white/20 font-light">
            © 2026 — Designed & Developed with precision.
          </span>
          <span className="text-xs text-white/15 font-light tracking-wider">
            Built with Next.js, Framer Motion &amp; Canvas
          </span>
        </div>
      </div>
    </footer>
  );
}
