/**
 * 第十一场的画面坐标：地球在偏左、发射点在地球的左上、炮口朝右上。
 *
 * 归一化长度 = 220 px（发射点到地心）。所有轨迹都由 cannon.ts 用同一个
 * 重力模型算出来，这里只负责把它换成屏幕坐标。
 */
import { shot, type P2 } from "./cannon";
import { FLIGHT } from "./orbitLayout";

const DEG = Math.PI / 180;

/** 地心、地球半径、发射点到地心的距离（山顶） */
export const E11 = { x: 470, y: 320 };
export const R_EARTH = 164;
export const R0 = 240;

/** 屏幕角：从地心看发射点（250° = 左上偏上；山顶基本是"立"的，只歪 20°） */
export const LAUNCH_A = 250;
export const UP: P2 = { x: Math.cos(LAUNCH_A * DEG), y: -Math.sin(LAUNCH_A * DEG) };
/** 出膛方向：切线，朝右上 */
export const TAN: P2 = { x: Math.cos((LAUNCH_A + 90) * DEG), y: -Math.sin((LAUNCH_A + 90) * DEG) };

/** 地表半径（归一化） */
export const SURF = R_EARTH / R0;

/** 11.6 那一拍整幅画面缩小到的比例 —— 第十二场要从这里接过去 */
export const ZOOM_FINAL = 0.78;

export const toScreen = (p: P2): P2 => ({ x: E11.x + R0 * p.x, y: E11.y - R0 * p.y });

export const LAUNCH_PX = toScreen(UP);

/** 第十场结束时卫星停在哪儿 —— 第十一场就从这一点接着走 */
export const SAT_END: P2 = { x: FLIGHT.x1, y: FLIGHT.y };

/** 轨道上：屏幕角 270° 是正上方，spin 顺时针增加 */
export const orbitPoint = (spin: number): P2 => {
  const a = (270 + spin) * DEG;
  return { x: E11.x + R0 * Math.cos(a), y: E11.y + R0 * Math.sin(a) };
};
export const orbitTangent = (spin: number) => 270 + spin + 90;

/** v = 0 的那一炮：直直落下。点按"每两步记一个"，所以下标正比于时间 */
const FALL_SHOT = shot(0, SURF, UP, TAN);

/** 按下标（= 时间）取轨迹上的点 */
function pointAt(pts: P2[], f: number): P2 {
  if (pts.length < 2) return pts[0] ?? { x: 0, y: 0 };
  const target = Math.min(1, Math.max(0, f)) * (pts.length - 1);
  const i = Math.min(pts.length - 2, Math.floor(target));
  const t = target - i;
  return { x: pts[i].x + (pts[i + 1].x - pts[i].x) * t, y: pts[i].y + (pts[i + 1].y - pts[i].y) * t };
}

const mixPt = (a: P2, b: P2, t: number): P2 => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

/** 卫星此刻的屏幕位姿：进轨道、回到炮口、直直落下 —— 一段一段接起来 */
export function satFor(o: { orb: number; spin: number; muz: number; fall: number }): {
  pos: P2;
  rot: number;
  scale: number;
} {
  const entering = mixPt(SAT_END, orbitPoint(o.spin), o.orb);
  const home = mixPt(entering, LAUNCH_PX, o.muz);
  const rot = orbitTangent(o.spin) * o.orb;
  /* 进轨道时缩小；回到炮口时再缩一点 —— 它此刻已经是"炮弹"了 */
  const scale = 1.55 - 0.73 * o.orb - 0.24 * o.muz;

  if (o.fall <= 0.0005) return { pos: home, rot, scale };
  const f = Math.min(1, o.fall);
  return { pos: toScreen(pointAt(FALL_SHOT.pts, f)), rot, scale: scale - 0.06 * f };
}

/* ---------- 右侧那一列：结论 + 它们的轨迹 ---------- */

export type Row = { t: string; k: number };

export const ROWS: Row[] = [
  { t: "v = 0 → fällt senkrecht", k: 0 },
  { t: "kurzer Bogen", k: 0.45 },
  { t: "weiter", k: 0.8 },
  { t: "Kreisbahn", k: 1 },
  { t: "Ellipse", k: 1.12 },
  { t: "längere Ellipse", k: 1.22 },
  { t: "Fluchtbahn", k: 1.44 },
];

/** 每一行对应一条留在画面上的轨迹 —— 位置是算出来的，不是摆出来的 */
export const CURVES = ROWS.map((r) => shot(r.k, SURF, UP, TAN));

/** 归一化点列 → SVG 路径 */
export function path(pts: P2[]): string {
  const out: string[] = [];
  for (const p of pts) {
    const q = toScreen(p);
    out.push(`${q.x.toFixed(1)},${q.y.toFixed(1)}`);
  }
  return out.join(" ");
}
