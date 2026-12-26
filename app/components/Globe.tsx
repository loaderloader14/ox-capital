"use client";

import { useEffect, useRef } from "react";

// Rough continent outlines as [longitude, latitude] pairs.
const LAND: number[][][] = [
  [[-168,66],[-162,70],[-140,70],[-125,70],[-95,72],[-80,70],[-65,60],[-60,52],[-67,45],[-70,42],[-76,35],[-81,30],[-80,25],[-82,28],[-90,30],[-97,26],[-97,20],[-92,18],[-88,21],[-87,16],[-83,10],[-78,8],[-80,8],[-85,12],[-92,15],[-105,20],[-110,24],[-114,31],[-117,32],[-121,35],[-124,41],[-124,48],[-130,54],[-140,60],[-150,60],[-158,57],[-165,60]],
  [[-73,78],[-60,82],[-30,83],[-20,78],[-20,70],[-30,66],[-43,60],[-52,64],[-58,75]],
  [[-78,8],[-72,12],[-62,10],[-52,5],[-50,0],[-45,-3],[-35,-6],[-38,-13],[-41,-22],[-48,-26],[-53,-34],[-58,-38],[-65,-41],[-66,-47],[-69,-52],[-72,-54],[-75,-50],[-73,-40],[-71,-30],[-70,-18],[-76,-14],[-81,-5],[-80,0],[-77,4]],
  [[-17,21],[-13,28],[-6,36],[10,37],[20,32],[32,31],[35,28],[43,12],[51,12],[48,5],[40,-3],[40,-15],[35,-24],[32,-29],[27,-34],[20,-35],[17,-30],[12,-17],[13,-8],[9,-1],[9,4],[5,6],[-8,4],[-13,8],[-17,14]],
  [[-9,37],[-9,43],[-2,44],[-4,48],[2,51],[5,53],[9,55],[10,59],[5,62],[14,67],[25,71],[40,68],[60,70],[80,73],[100,77],[115,74],[140,72],[160,70],[180,68],[180,65],[170,60],[163,58],[156,51],[150,59],[140,54],[135,44],[129,42],[127,35],[122,40],[121,31],[117,23],[108,21],[106,10],[103,2],[100,13],[98,8],[98,16],[92,22],[88,22],[80,15],[77,8],[72,20],[67,25],[57,25],[56,27],[50,30],[48,29],[52,24],[56,24],[60,22],[55,17],[44,12],[39,20],[35,28],[34,31],[36,36],[28,37],[26,40],[23,36],[20,40],[15,38],[12,42],[8,44],[3,43],[-5,36]],
  [[114,-22],[122,-18],[130,-12],[137,-12],[142,-11],[146,-19],[153,-27],[150,-37],[141,-38],[135,-35],[130,-32],[115,-34]],
  [[-5,50],[1,51],[0,54],[-2,57],[-5,58],[-6,55],[-3,53]],
  [[130,31],[135,34],[140,36],[141,41],[145,44],[142,45],[140,40],[136,36],[130,33]],
  [[109,1],[117,7],[119,1],[116,-4],[110,-3]],
  [[95,5],[106,-6],[104,-5],[98,1]],
  [[44,-25],[50,-15],[49,-12],[44,-17]],
];

// A small gold globe of the world that turns slowly.
export default function Globe({ size = 140 }: { size?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = Math.round(size * dpr);
    cv.width = W;
    cv.height = W;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    const TW = 1024;
    const TH = 512;
    const tex = document.createElement("canvas");
    tex.width = TW;
    tex.height = TH;
    const tc = tex.getContext("2d");
    if (!tc) return;
    tc.fillStyle = "#000";
    tc.fillRect(0, 0, TW, TH);
    tc.strokeStyle = "#fff";
    tc.lineWidth = 3.4;
    tc.lineJoin = "round";
    LAND.forEach((poly) => {
      tc.beginPath();
      poly.forEach((p, i) => {
        const x = ((p[0] + 180) / 360) * TW;
        const y = ((90 - p[1]) / 180) * TH;
        if (i) tc.lineTo(x, y);
        else tc.moveTo(x, y);
      });
      tc.closePath();
      tc.stroke();
    });
    const land = tc.getImageData(0, 0, TW, TH).data;

    const R = W / 2 - 2;
    const c = W / 2;
    const tilt = 0.38;
    const ct = Math.cos(tilt);
    const st = Math.sin(tilt);
    const n = W * W;
    const baseLon = new Float32Array(n);
    const latV = new Float32Array(n);
    const lit = new Float32Array(n);
    const edge = new Float32Array(n);
    const inside = new Uint8Array(n);
    for (let j = 0; j < W; j++) {
      for (let i = 0; i < W; i++) {
        const x = (i + 0.5 - c) / R;
        const y = -(j + 0.5 - c) / R;
        const d2 = x * x + y * y;
        const k = j * W + i;
        if (d2 > 1.0) continue;
        inside[k] = 1;
        const z = Math.sqrt(1 - d2);
        const y1 = y * ct + z * st;
        const z1 = -y * st + z * ct;
        latV[k] = Math.asin(Math.max(-1, Math.min(1, y1)));
        baseLon[k] = Math.atan2(x, z1);
        lit[k] = Math.max(0, Math.min(1, -0.45 * x + 0.5 * y + 0.75 * z + 0.25));
        edge[k] = Math.min(1, ((1 - Math.sqrt(d2)) * R) / 1.2);
      }
    }
    const img = ctx.createImageData(W, W);
    const buf = img.data;

    function frame(spin: number) {
      if (!ctx) return;
      for (let k = 0; k < n; k++) {
        const o = k * 4;
        if (!inside[k]) { buf[o + 3] = 0; continue; }
        let u = (baseLon[k] - spin) / (2 * Math.PI) + 0.5;
        u -= Math.floor(u);
        const tx = Math.min(TW - 1, Math.floor(u * TW));
        const ty = Math.min(TH - 1, Math.floor((0.5 - latV[k] / Math.PI) * TH));
        const I = land[(ty * TW + tx) * 4] / 255;
        const L = lit[k];
        const rim = Math.pow(1 - edge[k], 3);
        const oa = 0.16 + 0.16 * L + rim * 0.3;
        const lr = 190 + L * 54;
        const lg = 150 + L * 72;
        const lb = 62 + L * 66;
        const al = I + (1 - I) * oa;
        buf[o] = (lr * I + 60 * (1 - I) * oa) / al;
        buf[o + 1] = (lg * I + 44 * (1 - I) * oa) / al;
        buf[o + 2] = (lb * I + 14 * (1 - I) * oa) / al;
        buf[o + 3] = 255 * al * edge[k];
      }
      ctx.putImageData(img, 0, 0);
    }

    const still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    frame(-0.35);
    let raf = 0;
    if (!still) {
      const t0 = performance.now();
      const loop = (t: number) => {
        frame(-0.35 + ((t - t0) / 1000) * 0.5);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    }
    return () => cancelAnimationFrame(raf);
  }, [size]);

  return (
    <canvas
      ref={ref}
      role="img"
      aria-label="A small gold globe of the world, rotating slowly"
      style={{ width: size, height: size, filter: "drop-shadow(0 0 16px rgba(216,178,89,.4))" }}
      className="mx-auto block"
    />
  );
}
