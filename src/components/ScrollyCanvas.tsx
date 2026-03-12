"use client";

import { useRef, useEffect, useState, useCallback } from "react";

const FRAME_COUNT = 63;
const LERP_SPEED = 10; // Units per second — snappy catch-up for responsive feel

function getFramePath(index: number): string {
  const padded = index.toString().padStart(2, "0");
  return `/sequence/frame_${padded}_delay-0.066s.png`;
}

// Delta-time-aware exponential lerp — frame-rate independent
function damp(current: number, target: number, speed: number, dt: number): number {
  return current + (target - current) * (1 - Math.exp(-speed * dt));
}

interface OverlaySectionData {
  title: string[];
  subtitle?: string;
  label: string;
  align: "center" | "left" | "right";
  range: [number, number];
}

const sections: OverlaySectionData[] = [
  {
    label: "Portfolio 2026",
    title: ["Creative", "Developer."],
    align: "center",
    range: [0, 0.25],
  },
  {
    label: "What I Do",
    title: ["I build", "digital experiences."],
    subtitle:
      "Crafting performant, immersive interfaces that push the boundaries of web technology.",
    align: "left",
    range: [0.3, 0.55],
  },
  {
    label: "Philosophy",
    title: ["Bridging", "design & engineering."],
    subtitle:
      "Where creative vision meets technical precision — building the future of the web.",
    align: "right",
    range: [0.6, 0.85],
  },
];

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function getOpacity(progress: number, range: [number, number]): number {
  const [start, end] = range;
  const mid = (start + end) / 2;
  const fadeInEnd = start + (mid - start) * 0.45;
  const fadeOutStart = mid + (end - mid) * 0.45;

  if (progress < start || progress > end) return 0;
  if (progress < fadeInEnd) {
    const t = (progress - start) / (fadeInEnd - start);
    return easeOutCubic(t);
  }
  if (progress > fadeOutStart) {
    const t = 1 - (progress - fadeOutStart) / (end - fadeOutStart);
    return easeOutCubic(t);
  }
  return 1;
}

function getTranslateY(progress: number, range: [number, number]): number {
  const [start, end] = range;
  const mid = (start + end) / 2;
  if (progress < mid) {
    const t = Math.max(0, (progress - start) / (mid - start));
    return 80 * (1 - easeOutCubic(t));
  } else {
    const t = Math.max(0, (progress - mid) / (end - mid));
    return -80 * easeOutCubic(t);
  }
}

export default function ScrollytellingHero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imagesRef = useRef<(HTMLImageElement | ImageBitmap)[]>([]);
  const currentFrameRef = useRef<number>(-1);
  const [loaded, setLoaded] = useState(false);
  const [smoothProgress, setSmoothProgress] = useState(0);
  const [isInView, setIsInView] = useState(true);

  // Refs for the lerp animation loop
  const targetProgressRef = useRef(0);
  const currentProgressRef = useRef(0);
  const animatingRef = useRef(false);
  const lastTimeRef = useRef(0);
  const dprRef = useRef(1);

  // Draw a single frame to canvas with cover-fit scaling
  const drawImageToCanvas = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      img: HTMLImageElement | ImageBitmap,
      cw: number,
      ch: number
    ) => {
      const iw = img instanceof ImageBitmap ? img.width : img.naturalWidth;
      const ih = img instanceof ImageBitmap ? img.height : img.naturalHeight;
      if (!iw || !ih) return;

      const scale = Math.max(cw / iw, ch / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = (cw - dw) / 2;
      const dy = (ch - dh) / 2;

      ctx.drawImage(img, dx, dy, dw, dh);
    },
    []
  );

  // Draw a single crisp frame (no blending — lerp already gives smoothness)
  const drawFrame = useCallback(
    (frameIndex: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d", { alpha: false });
      if (!ctx) return;

      const clampedIndex = Math.max(0, Math.min(FRAME_COUNT - 1, Math.round(frameIndex)));

      // Skip if we already drew this frame
      if (currentFrameRef.current === clampedIndex) return;
      currentFrameRef.current = clampedIndex;

      const img = imagesRef.current[clampedIndex];
      if (!img) return;

      const isReady =
        img instanceof ImageBitmap ||
        (img instanceof HTMLImageElement && img.complete && img.naturalWidth > 0);
      if (!isReady) return;

      const cw = canvas.width;
      const ch = canvas.height;

      // Fill background then draw frame
      ctx.fillStyle = "#0c0e2b";
      ctx.fillRect(0, 0, cw, ch);
      ctx.globalAlpha = 1;
      drawImageToCanvas(ctx, img, cw, ch);
    },
    [drawImageToCanvas]
  );

  // Resize canvas accounting for device pixel ratio
  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2); // Cap at 2x to avoid perf issues on 3x screens
    dprRef.current = dpr;

    const w = window.innerWidth;
    const h = window.innerHeight;

    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;

    // Reset cached frame so next draw actually renders
    currentFrameRef.current = -1;
  }, []);

  // Preload all images, then upgrade to ImageBitmap for faster GPU drawing
  useEffect(() => {
    const images: HTMLImageElement[] = [];
    let count = 0;

    const onAllLoaded = () => {
      // Try to upgrade to ImageBitmap for faster canvas drawing
      if (typeof createImageBitmap !== "undefined") {
        const bitmapPromises = images.map((img) => {
          if (img.complete && img.naturalWidth > 0) {
            return createImageBitmap(img).catch(() => img);
          }
          return Promise.resolve(img);
        });

        Promise.all(bitmapPromises).then((bitmaps) => {
          imagesRef.current = bitmaps;
          setLoaded(true);
        });
      } else {
        imagesRef.current = images;
        setLoaded(true);
      }
    };

    for (let i = 0; i < FRAME_COUNT; i++) {
      const img = new Image();
      img.decoding = "async";
      img.src = getFramePath(i);
      img.onload = () => {
        count++;
        if (count === FRAME_COUNT) onAllLoaded();
      };
      img.onerror = () => {
        console.warn(`Failed to load frame ${i}`);
        count++;
        if (count === FRAME_COUNT) onAllLoaded();
      };
      images.push(img);
    }

    // Also store raw images so drawing can start before bitmap conversion
    imagesRef.current = images;
  }, []);

  // Canvas sizing
  useEffect(() => {
    resizeCanvas();
    const onResize = () => {
      resizeCanvas();
      if (currentFrameRef.current >= 0) {
        const idx = currentFrameRef.current;
        currentFrameRef.current = -1;
        drawFrame(idx);
      }
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [resizeCanvas, drawFrame]);

  // Draw first frame when loaded
  useEffect(() => {
    if (loaded) {
      resizeCanvas();
      drawFrame(0);
    }
  }, [loaded, drawFrame, resizeCanvas]);

  // Continuous animation loop — delta-time aware lerp for frame-rate independence
  useEffect(() => {
    if (!loaded) return;

    const animate = (timestamp: number) => {
      // Calculate delta time in seconds
      const dt = lastTimeRef.current
        ? Math.min((timestamp - lastTimeRef.current) / 1000, 0.1) // Cap at 100ms to handle tab switches
        : 0.016; // Assume 60fps for first frame
      lastTimeRef.current = timestamp;

      const current = currentProgressRef.current;
      const target = targetProgressRef.current;

      // Delta-time-aware exponential damping (frame-rate independent!)
      const smoothed = damp(current, target, LERP_SPEED, dt);

      // Snap if very close
      const final = Math.abs(smoothed - target) < 0.0003 ? target : smoothed;

      currentProgressRef.current = final;

      // Draw the nearest crisp frame
      const frameIndex = Math.min(FRAME_COUNT - 1, Math.floor(final * FRAME_COUNT));
      drawFrame(frameIndex);

      // Update overlay text at full framerate for smooth fades
      setSmoothProgress(final);

      // Keep looping if not at target
      if (Math.abs(final - target) > 0.0001) {
        animatingRef.current = true;
        requestAnimationFrame(animate);
      } else {
        animatingRef.current = false;
      }
    };

    const kickstart = () => {
      if (!animatingRef.current) {
        animatingRef.current = true;
        lastTimeRef.current = 0; // Reset so first frame gets a reasonable dt
        requestAnimationFrame(animate);
      }
    };

    // Scroll handler — ONLY sets target, the animation loop does all the work
    const onScroll = () => {
      const container = containerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const containerTop = rect.top;
      const containerBottom = rect.bottom;
      const viewportHeight = window.innerHeight;

      const inView = containerTop < viewportHeight && containerBottom > 0;
      setIsInView(inView);

      const scrollableHeight = rect.height - viewportHeight;
      if (scrollableHeight <= 0) return;

      const rawProgress = -containerTop / scrollableHeight;
      const p = Math.max(0, Math.min(1, rawProgress));

      targetProgressRef.current = p;
      kickstart();
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      window.removeEventListener("scroll", onScroll);
      animatingRef.current = false;
    };
  }, [loaded, drawFrame]);

  // Scroll down indicator fade
  const scrollIndicatorOpacity = smoothProgress < 0.05 ? 1 - smoothProgress / 0.05 : 0;

  return (
    <>
      {/* FIXED canvas + overlays */}
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100vw",
          height: "100vh",
          zIndex: 1,
          pointerEvents: "none",
          opacity: isInView ? 1 : 0,
          transition: "opacity 0.4s ease-out",
          willChange: "opacity",
          contain: "layout style paint",
        }}
      >
        {/* Canvas — GPU-composited layer */}
        <canvas
          ref={canvasRef}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            background: "#0c0e2b",
            display: "block",
            willChange: "contents",
            imageRendering: "auto",
          }}
        />

        {/* Vignette */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            pointerEvents: "none",
            background:
              "radial-gradient(ellipse at center, transparent 40%, rgba(12, 14, 43, 0.7) 100%)",
          }}
        />

        {/* Top gradient scrim for text readability */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "30%",
            pointerEvents: "none",
            background:
              "linear-gradient(to bottom, rgba(12, 14, 43, 0.3), transparent)",
          }}
        />

        {/* Bottom gradient scrim */}
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: "25%",
            pointerEvents: "none",
            background:
              "linear-gradient(to top, rgba(12, 14, 43, 0.4), transparent)",
          }}
        />

        {/* Text overlay sections */}
        {sections.map((section, idx) => {
          const opacity = getOpacity(smoothProgress, section.range);
          const translateY = getTranslateY(smoothProgress, section.range);

          if (opacity < 0.005) return null;

          const alignStyles: React.CSSProperties =
            section.align === "center"
              ? {
                  alignItems: "center",
                  justifyContent: "center",
                  textAlign: "center",
                }
              : section.align === "left"
              ? {
                  alignItems: "flex-start",
                  justifyContent: "center",
                  textAlign: "left" as const,
                  paddingLeft: "clamp(32px, 6vw, 140px)",
                }
              : {
                  alignItems: "flex-end",
                  justifyContent: "center",
                  textAlign: "right" as const,
                  paddingRight: "clamp(32px, 6vw, 140px)",
                };

          return (
            <div
              key={idx}
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                display: "flex",
                flexDirection: "column",
                zIndex: 10,
                pointerEvents: "none",
                opacity,
                transform: `translate3d(0, ${translateY}px, 0) scale(${
                  0.96 + opacity * 0.04
                })`,
                willChange: "transform, opacity",
                backfaceVisibility: "hidden",
                ...alignStyles,
              }}
            >
              <div
                style={{
                  maxWidth: section.align === "center" ? undefined : "700px",
                  padding: section.align === "center" ? "0 24px" : undefined,
                }}
              >
                <p
                  style={{
                    fontSize: "clamp(10px, 1vw, 13px)",
                    letterSpacing: "0.35em",
                    textTransform: "uppercase",
                    color: "rgba(167, 139, 250, 0.6)",
                    marginBottom: "16px",
                    fontWeight: 300,
                    opacity: opacity * 0.8,
                  }}
                >
                  {section.label}
                </p>

                {section.align === "center" ? (
                  <h1
                    style={{
                      fontSize: "clamp(2.8rem, 8vw, 7rem)",
                      fontWeight: 800,
                      lineHeight: 1.05,
                      letterSpacing: "-0.03em",
                    }}
                  >
                    <span
                      style={{
                        display: "block",
                        background:
                          "linear-gradient(135deg, #fff 0%, #ddd6fe 50%, #a78bfa 100%)",
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                        backgroundClip: "text",
                        filter: `blur(${(1 - opacity) * 2}px)`,
                      }}
                    >
                      {section.title[0]}
                    </span>
                    <span
                      style={{
                        display: "block",
                        background:
                          "linear-gradient(135deg, #a78bfa 0%, #c4b5fd 50%, #fff 100%)",
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                        backgroundClip: "text",
                        filter: `blur(${(1 - opacity) * 2}px)`,
                      }}
                    >
                      {section.title[1]}
                    </span>
                  </h1>
                ) : (
                  <h2
                    style={{
                      fontSize: "clamp(2rem, 5.5vw, 4.5rem)",
                      fontWeight: 700,
                      lineHeight: 1.1,
                      letterSpacing: "-0.02em",
                    }}
                  >
                    <span style={{ color: "rgba(255,255,255,0.95)" }}>
                      {section.title[0]}
                    </span>
                    <br />
                    <span
                      style={{
                        background:
                          section.align === "left"
                            ? "linear-gradient(135deg, #a78bfa, #e879f9)"
                            : "linear-gradient(135deg, #e879f9, #a78bfa)",
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                        backgroundClip: "text",
                        filter: `blur(${(1 - opacity) * 1.5}px)`,
                      }}
                    >
                      {section.title[1]}
                    </span>
                  </h2>
                )}

                {section.subtitle && (
                  <p
                    style={{
                      marginTop: "20px",
                      fontSize: "clamp(14px, 1.3vw, 17px)",
                      color: `rgba(255,255,255,${0.35 * opacity})`,
                      maxWidth: "440px",
                      fontWeight: 300,
                      lineHeight: 1.7,
                      letterSpacing: "0.01em",
                      marginLeft:
                        section.align === "right" ? "auto" : undefined,
                    }}
                  >
                    {section.subtitle}
                  </p>
                )}

                {section.align === "center" && (
                  <div
                    style={{
                      marginTop: "28px",
                      height: "1px",
                      width: `${60 + opacity * 40}px`,
                      marginLeft: "auto",
                      marginRight: "auto",
                      background:
                        "linear-gradient(to right, transparent, rgba(139, 92, 246, 0.6), transparent)",
                      opacity: opacity * 0.7,
                    }}
                  />
                )}
              </div>
            </div>
          );
        })}

        {/* Scroll down indicator */}
        <div
          style={{
            position: "absolute",
            bottom: "40px",
            left: "50%",
            transform: "translateX(-50%)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "8px",
            opacity: scrollIndicatorOpacity,
            transition: "opacity 0.3s ease",
            zIndex: 15,
          }}
        >
          <span
            style={{
              fontSize: "10px",
              letterSpacing: "0.3em",
              textTransform: "uppercase",
              color: "rgba(255,255,255,0.25)",
              fontWeight: 300,
            }}
          >
            Scroll
          </span>
          <div
            style={{
              width: "1px",
              height: "40px",
              background: "linear-gradient(to bottom, rgba(139,92,246,0.4), transparent)",
              animation: "scrolly-pulse 2s ease-in-out infinite",
            }}
          />
        </div>

        {/* Loading screen */}
        {!loaded && (
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 30,
              background: "#0c0e2b",
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "16px",
              }}
            >
              <div
                style={{
                  width: "28px",
                  height: "28px",
                  border: "1.5px solid rgba(139, 92, 246, 0.2)",
                  borderTopColor: "rgba(139, 92, 246, 0.7)",
                  borderRadius: "50%",
                  animation: "scrolly-spin 1s linear infinite",
                }}
              />
              <span
                style={{
                  fontSize: "10px",
                  color: "rgba(255,255,255,0.2)",
                  letterSpacing: "0.25em",
                  textTransform: "uppercase",
                  fontWeight: 300,
                }}
              >
                Loading
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Scroll runway */}
      <div
        ref={containerRef}
        style={{
          position: "relative",
          height: "500vh",
          zIndex: 0,
        }}
      />

      {/* Keyframes */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
            @keyframes scrolly-spin {
              to { transform: rotate(360deg); }
            }
            @keyframes scrolly-pulse {
              0%, 100% { opacity: 0.3; transform: scaleY(1); }
              50% { opacity: 1; transform: scaleY(1.2); }
            }
          `,
        }}
      />
    </>
  );
}
