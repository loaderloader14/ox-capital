"use client";

import { useEffect, useRef } from "react";

// Slowly breathing gold veins behind every page.
export default function Veins() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    function rng(seed: number) {
      return function () {
        seed |= 0;
        seed = (seed + 0x6d2b79f5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }

    function draw() {
      if (!cv || !ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      cv.width = w * dpr;
      cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const r = rng(20260);

      function vein(x: number, y: number, ang: number, len: number, width: number, depth: number) {
        if (!ctx) return;
        const steps = Math.max(10, Math.floor(len / 14));
        let px = x;
        let py = y;
        let a = ang;
        const pts: number[][] = [[x, y]];
        for (let i = 0; i < steps; i++) {
          a += (r() - 0.5) * 0.55;
          const s = (len / steps) * (0.7 + r() * 0.6);
          px += Math.cos(a) * s;
          py += Math.sin(a) * s;
          pts.push([px, py]);
          if (depth < 3 && r() < 0.11) vein(px, py, a + (r() < 0.5 ? -1 : 1) * (0.45 + r() * 0.8), len * (0.35 + r() * 0.3), width * 0.6, depth + 1);
        }
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let j = 1; j < pts.length - 1; j++) {
          const mx = (pts[j][0] + pts[j + 1][0]) / 2;
          const my = (pts[j][1] + pts[j + 1][1]) / 2;
          ctx.quadraticCurveTo(pts[j][0], pts[j][1], mx, my);
        }
        const g = ctx.createLinearGradient(pts[0][0], pts[0][1], px, py);
        g.addColorStop(0, "rgba(244,222,156,0)");
        g.addColorStop(0.25, "rgba(216,178,89," + (0.5 - depth * 0.1) + ")");
        g.addColorStop(0.7, "rgba(190,150,64," + (0.38 - depth * 0.08) + ")");
        g.addColorStop(1, "rgba(141,108,39,0)");
        ctx.strokeStyle = g;
        ctx.lineWidth = width;
        ctx.lineCap = "round";
        ctx.shadowColor = "rgba(216,178,89,.55)";
        ctx.shadowBlur = 8 + width * 3;
        ctx.stroke();
      }

      // Keep the density the same on every screen size: the number of veins follows the area,
      // and their length is capped, so a big monitor does not get a thicker tangle.
      const n = Math.max(8, Math.round(12 * ((w * h) / (1440 * 900))) + 4);
      const maxLen = Math.min(Math.max(w, h), 1500);
      for (let k = 0; k < n; k++) {
        const side = r();
        let x: number;
        let y: number;
        let a: number;
        if (side < 0.3) { x = -20; y = r() * h; a = (r() - 0.5) * 1.2; }
        else if (side < 0.6) { x = w + 20; y = r() * h; a = Math.PI + (r() - 0.5) * 1.2; }
        else if (side < 0.8) { x = r() * w; y = -20; a = Math.PI / 2 + (r() - 0.5) * 1.2; }
        else { x = r() * w; y = h + 20; a = -Math.PI / 2 + (r() - 0.5) * 1.2; }
        vein(x, y, a, maxLen * (0.5 + r() * 0.6), 1 + r() * 1.6, 0);
      }
    }

    draw();
    let t: ReturnType<typeof setTimeout>;
    const onResize = () => {
      clearTimeout(t);
      t = setTimeout(draw, 150);
    };
    window.addEventListener("resize", onResize);
    return () => {
      clearTimeout(t);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <>
      <canvas
        ref={ref}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 h-full w-full"
        style={{ animation: "ox-breathe 9s ease-in-out infinite alternate" }}
      />
      <style>{"@keyframes ox-breathe{from{opacity:.78}to{opacity:1}}"}</style>
      <div className="vignette" aria-hidden="true" />
    </>
  );
}
