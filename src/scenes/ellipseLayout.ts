/**
 * 第十二场：把第十一场末帧那条轨道**当成一条数学曲线**搬进坐标系。
 *
 * 起点不是手写的：它由 cannonLayout 里同一个椭圆（k = 1.12 的那条）推出来，
 * 所以第 64 拍一进来，椭圆就正好停在上一帧的位置上 —— 只是从这里开始，
 * 它由 (中心, 转角, a, b) 四个数描述。这就是这一场要说的事。
 */
import { E11, R0, LAUNCH_A, ZOOM_FINAL } from "./cannonLayout";

const DEG = Math.PI / 180;

/** 原点、坐标轴的范围（右边留出公式，下边留出字幕） */
export const O12 = { x: 660, y: 430 };
/** 坐标轴：对原点对称 —— 这样第十三场把这套轴接手过去时，位置对得上 */
export const AXIS = { left: 260, right: 1060, top: 190, bottom: 670 };

/** 第十一场那条椭圆：e = k² − 1，a = 1/(1−e)，b = a√(1−e²) */
const K = 1.12;
const EN = K * K - 1;
const AN = 1 / (1 - EN);
const BN = AN * Math.sqrt(1 - EN * EN);

/** 长轴方向（远地点方向）= 出膛方向的延长线 */
const APO = (LAUNCH_A - 180) * DEG;

/** 起始参数：换算成屏幕坐标，并跟着第十一场末帧的缩放一起缩 */
export const START = {
  cx: E11.x + AN * EN * R0 * ZOOM_FINAL * Math.cos(APO),
  cy: E11.y + AN * EN * R0 * ZOOM_FINAL * Math.sin(APO),
  th: LAUNCH_A - 180,
  a: AN * R0 * ZOOM_FINAL,
  b: BN * R0 * ZOOM_FINAL,
};

/** 标准位置：中心在原点、长轴横放 */
export const STD = { a: 240, b: 165 };
/** 12.4：换一组数字 */
export const ALT = { a: 285, b: 120 };

export type Ell = { cx: number; cy: number; th: number; a: number; b: number; c: number };

const mix = (p: number, q: number, t: number) => p + (q - p) * t;

/** el：从"上一帧那条椭圆"到标准位置；m2：a、b 换成另一组数字 */
export function ellipse(el: number, m2: number): Ell {
  const a = mix(START.a, mix(STD.a, ALT.a, m2), el);
  const b = mix(START.b, mix(STD.b, ALT.b, m2), el);
  const c = Math.sqrt(Math.max(0, a * a - b * b));
  return { cx: mix(START.cx, O12.x, el), cy: mix(START.cy, O12.y, el), th: mix(START.th, 0, el), a, b, c };
}

/** 椭圆上的点（屏幕坐标，y 向下） */
export function ellipsePath(e: Ell, n = 240): string {
  const th = e.th * DEG;
  const ct = Math.cos(th);
  const st = Math.sin(th);
  const out: string[] = [];
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * 2 * Math.PI;
    const x = e.cx + e.a * Math.cos(t) * ct - e.b * Math.sin(t) * st;
    const y = e.cy + e.a * Math.cos(t) * st + e.b * Math.sin(t) * ct;
    out.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return out.join(" ");
}

/** 两个焦点：f1 是地球所在的那一个（长轴负方向那头） */
export function foci(e: Ell) {
  const th = e.th * DEG;
  return {
    f1: { x: e.cx - e.c * Math.cos(th), y: e.cy - e.c * Math.sin(th) },
    f2: { x: e.cx + e.c * Math.cos(th), y: e.cy + e.c * Math.sin(th) },
  };
}

/** 上顶点：从中心沿短轴走 b */
export function topVertex(e: Ell) {
  const th = e.th * DEG;
  return { x: e.cx + e.b * Math.sin(th), y: e.cy - e.b * Math.cos(th) };
}
