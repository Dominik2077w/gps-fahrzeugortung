/**
 * 四站追踪回放的共用逻辑。
 *
 * 第十场用整幅画面，第十三场右侧用缩小版；两边都从同一条飞行线和同一个
 * 固定打点节拍派生 —— 点、最后一个测量点、四条线共同指向的目标都在这里算。
 */
import type { Pt } from "../geometry";

export type ReplayRoute = {
  x0: number;
  x1: number;
  y: number;
  /** 固定时间间隔的数量；间隔 = 1 / n */
  n: number;
};

export type ReplayStation = {
  p: Pt;
  /** 碟面相对竖直方向的偏转（度） */
  dish: number;
  letter?: string;
};

/** 位置随时间的推移：起步慢、越来越快（时间本身是匀速地流的） */
export const posU = (u: number) => 0.22 * u + 0.78 * u * u;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * 回放的一帧：卫星走到 fly、当前已经到达的历史点、四条线该指向谁。
 * fly 只由节拍进度给出，所以回退、重播、?instant 都落在同一组状态上。
 */
export function replayFrame(fly: number, route: ReplayRoute) {
  const cadence = 1 / route.n;
  const xAt = (u: number) => route.x0 + (route.x1 - route.x0) * posU(clamp01(u));
  const satX = xAt(fly);
  const dots: number[] = [];
  for (let k = 0; k * cadence <= fly - cadence + 1e-9; k++) dots.push(xAt(k * cadence));
  const last = dots.length ? dots[dots.length - 1] : null;
  /* 还没有测量点时，线指向卫星的起始位置（第 54 拍它正好停在那里） */
  const target = last !== null ? { x: last, y: route.y } : { x: route.x0, y: route.y };
  return { cadence, xAt, satX, dots, last, target };
}
