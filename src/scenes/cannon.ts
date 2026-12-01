/**
 * 牛顿大炮的弹道：**同一个重力模型，只有初速度不同**。
 *
 * 归一化单位：地心在原点、发射点到地心 = 1、圆轨道速度 = 1
 * —— 于是圆轨道的周期正好是 2π，逃逸速度是 √2，什么数都不用编。
 *
 * 积分用速度 Verlet（辛格式）：能量不漂移，所以"正好闭合的圆"真的会闭合，
 * 不是靠参数凑出来的。坐标 y 向上（屏幕坐标在这一层之外再翻）。
 */

export type P2 = { x: number; y: number };

export type Shot = {
  k: number;
  /** 轨迹上的点（归一化坐标），从发射点开始 */
  pts: P2[];
  /** 落点；没落地就是 null */
  hit: P2 | null;
  /** 一路飞出去了 */
  escaped: boolean;
};

const MU = 1;
const STEP = (2 * Math.PI) / 600; // 一圈 600 步
const RECORD = 2; // 每两步记一个点 → 一圈 300 个点
const R_FAR = 6; // 出了这么远就当"飞出画面"（够到画面外面）
const MAX_STEPS = 20000;

const acc = (x: number, y: number): P2 => {
  const r2 = x * x + y * y;
  const inv = -MU / (r2 * Math.sqrt(r2));
  return { x: x * inv, y: y * inv };
};

/** 从球面里穿出去的那一步：解 |A + t·d| = rSurf，取最先的那个根 */
function cutToSurface(a: P2, b: P2, rSurf: number): P2 {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const A = dx * dx + dy * dy;
  const B = 2 * (a.x * dx + a.y * dy);
  const C = a.x * a.x + a.y * a.y - rSurf * rSurf;
  const disc = Math.max(0, B * B - 4 * A * C);
  const t = Math.min(1, Math.max(0, (-B - Math.sqrt(disc)) / (2 * A)));
  return { x: a.x + dx * t, y: a.y + dy * t };
}

/**
 * 打一炮。up = 从地心指向发射点的单位向量，tan = 出膛方向的单位向量。
 * k = 初速度 / 该高度的圆轨道速度。
 */
export function shot(k: number, rSurf: number, up: P2, tan: P2): Shot {
  let px = up.x;
  let py = up.y;
  let vx = k * tan.x;
  let vy = k * tan.y;
  let a = acc(px, py);
  const pts: P2[] = [{ x: px, y: py }];
  let swept = 0;
  let prevAng = Math.atan2(py, px);
  let hit: P2 | null = null;
  let escaped = false;

  for (let i = 0; i < MAX_STEPS; i++) {
    const nx = px + vx * STEP + 0.5 * a.x * STEP * STEP;
    const ny = py + vy * STEP + 0.5 * a.y * STEP * STEP;
    const na = acc(nx, ny);
    vx += 0.5 * (a.x + na.x) * STEP;
    vy += 0.5 * (a.y + na.y) * STEP;

    const r = Math.hypot(nx, ny);
    if (r <= rSurf) {
      hit = cutToSurface({ x: px, y: py }, { x: nx, y: ny }, rSurf);
      pts.push(hit);
      break;
    }
    px = nx;
    py = ny;
    a = na;

    if (i % RECORD === 0) pts.push({ x: px, y: py });

    if (r > R_FAR) {
      escaped = true;
      pts.push({ x: px, y: py });
      break;
    }

    // 累计扫过的角度：闭合轨道绕满一圈就停
    const ang = Math.atan2(py, px);
    let d = ang - prevAng;
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d < -Math.PI) d += 2 * Math.PI;
    swept += Math.abs(d);
    prevAng = ang;
    if (swept >= 2 * Math.PI) {
      pts.push({ x: px, y: py });
      break;
    }
  }

  return { k, pts, hit, escaped };
}

/** 一条轨迹在归一化坐标里的弧长（用来按长度取样、算中点位置） */
export function arcLength(pts: P2[]): number {
  let s = 0;
  for (let i = 1; i < pts.length; i++) s += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
  return s;
}

/** 沿轨迹走一段比例 f（0..1），返回那一点 */
export function pointAt(pts: P2[], f: number): P2 {
  if (pts.length === 0) return { x: 0, y: 0 };
  if (pts.length === 1) return pts[0];
  const target = arcLength(pts) * Math.min(1, Math.max(0, f));
  let s = 0;
  for (let i = 1; i < pts.length; i++) {
    const d = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    if (s + d >= target) {
      const t = d < 1e-12 ? 0 : (target - s) / d;
      return { x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * t, y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * t };
    }
    s += d;
  }
  return pts[pts.length - 1];
}
