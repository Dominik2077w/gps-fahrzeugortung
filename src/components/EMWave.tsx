import { useEffect, useState } from "react";
import { tick } from "../engine/ticker";
import { INSTANT } from "../engine/mode";

/** 连续走动的时间（秒）。电磁波靠它一直扭动。 */
export function useClock(): number {
  const [t, setT] = useState(0);
  useEffect(() => {
    if (INSTANT) return;
    const start = performance.now();
    return tick((now) => setT((now - start) / 1000));
  }, []);
  return t;
}

/**
 * 一段电磁波：从 (x,y) 沿 +x 走 len，上下摆 amp。
 * 与 02 幕、03 幕共用这一个函数 —— 观众看到的必须是同一个东西。
 */
export function wavePoints(o: {
  x: number;
  y: number;
  len: number;
  amp: number;
  lambda: number;
  phase: number;
}): string {
  const { x, y, len, amp, lambda, phase } = o;
  if (len < 0.8) return "";
  if (amp < 0.05) {
    // 振幅归零 = 缩成一条直线（也就是半径）
    return `${x.toFixed(1)},${y.toFixed(1)} ${(x + len).toFixed(1)},${y.toFixed(1)}`;
  }
  const k = (2 * Math.PI) / lambda;
  const n = Math.max(2, Math.ceil(len / 2));
  const out: string[] = [];
  for (let i = 0; i <= n; i++) {
    const d = (len * i) / n;
    const feed = Math.min(1, d / (lambda * 0.35)); // 从源头长出，不从半空开始
    const yy = y + amp * feed * Math.sin(k * d - phase);
    out.push(`${(x + d).toFixed(1)},${yy.toFixed(1)}`);
  }
  return out.join(" ");
}
