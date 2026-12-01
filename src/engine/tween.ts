import { useEffect, useMemo, useReducer, useRef, useState } from "react";
import { tick } from "./ticker";
import { INSTANT } from "./mode";

export type Ease = (t: number) => number;

export const easeInOut: Ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOut: Ease = (t) => 1 - Math.pow(1 - t, 3);
export const easeIn: Ease = (t) => t * t * t;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export type Frame = Record<string, number>;

/**
 * 核心：每一幕只声明"目标状态"，不出手写动画。
 * 目标一变，就从当前值补间过去 —— 因此任意跳转 / 回退 / 重播都天然正确。
 */
export function useTween(
  target: Frame,
  dur = 700,
  ease: Ease = easeInOut,
  replay?: { nonce: number; from: Frame },
): Frame {
  const [, bump] = useReducer((n: number) => n + 1, 0);
  const cur = useRef<Frame | null>(null);
  const key = useMemo(() => JSON.stringify(target), [target]);

  if (cur.current === null || INSTANT) cur.current = { ...target };

  const lastKey = useRef(key);
  const lastNonce = useRef(replay?.nonce ?? 0);

  useEffect(() => {
    if (INSTANT) return;
    const nonce = replay?.nonce ?? 0;
    const replayed = nonce !== lastNonce.current;
    lastNonce.current = nonce;
    if (!replayed && lastKey.current === key) return;
    lastKey.current = key;

    const to = JSON.parse(key) as Frame;
    const from = replayed ? { ...cur.current, ...replay!.from } : { ...cur.current! };

    // 所有键都一致就没必要动
    const still = Object.keys(to).every((k) => Math.abs((cur.current![k] ?? NaN) - to[k]) < 0.0001);
    if (still && !replayed) return;

    const start = performance.now();
    const off = tick((now) => {
      const p = Math.min(1, (now - start) / dur);
      const e = ease(p);
      const out: Frame = {};
      for (const k in to) out[k] = lerp(from[k] ?? to[k], to[k], e);
      cur.current = out;
      bump();
      if (p >= 1) off();
    });
    return off;
  }, [key, dur, replay?.nonce]);

  return cur.current as Frame;
}

/** 一次性 0→1 的脉冲，用来做信号飞行、高亮环这类"播一下就完"的动作。 */
export function useOneShot(nonce: number, dur = 900): number {
  const [v, setV] = useState(1);
  useEffect(() => {
    if (INSTANT) return;
    setV(0);
    const start = performance.now();
    const off = tick((now) => {
      const p = Math.min(1, (now - start) / dur);
      setV(p);
      if (p >= 1) off();
    });
    return off;
  }, [nonce, dur]);
  return v;
}

/** 入场淡入：由我们自己的 rAF 驱动，不用 CSS 动画（便于控制、也便于截图核对）。 */
export function useEnter(ms = 560): number {
  const [v, setV] = useState(INSTANT ? 1 : 0);
  useEffect(() => {
    if (INSTANT) return;
    const start = performance.now();
    const off = tick((now) => {
      const p = Math.min(1, (now - start) / ms);
      setV(easeOut(p));
      if (p >= 1) off();
    });
    return off;
  }, [ms]);
  return v;
}
