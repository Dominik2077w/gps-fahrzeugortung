/**
 * 第四章「Im Raum」的几何：**场景 7 结束的那张图本身就是这一章的平面**。
 *
 * 世界坐标 = 屏幕坐标 − (800, 450)，z 向上。俯仰角 90°、方位 0°、缩放 1 时
 * 投影是恒等映射 —— 所以这一章的第一帧和第 38 拍是同一张图，没有跳转。
 *
 * 三颗卫星从平面上**垂直**抬起，半径仍然 = 球心到车的距离。于是：
 *   · 车永远在球面上；
 *   · 球被平面切出来的圆，半径正好是原来的圆 —— 那个圆原地不动就成了截线；
 *   · 球心离开了平面，三个球才有第二个解。
 * 三颗抬一样高时第二个解就在车正上方两倍高度；第四颗只要抬得比它们低，
 * 就自动够得着车、够不着天上那个点。这些都是算出来的，不是摆出来的。
 */
import { dist3, threeSpheres, twoSpheres, v3, type V3 } from "./space3d";
import { CAR_POS, roadX, roadY } from "./road";

const W = (sx: number, sy: number, z = 0): V3 => v3(sx - 800, sy - 450, z);

export const CAR = W(CAR_POS.x, CAR_POS.y);

/* ---------- 三颗卫星：场景 7 结束时它们落在平面上的那三点 ---------- */

/** 平面上的落点 = 场景 7 那三个圆的圆心 */
export const FEET: V3[] = [W(358, 300), W(1042, 342), W(748, 204)];

/** 抬升高度。三个不一样高，第二个解才会偏开正上方、不跟 C 的图标挤在一起 */
export const LIFT = [250, 230, 200];

/** 抬到顶时的位置与半径 */
export const SATS: V3[] = FEET.map((f, i) => v3(f.x, f.y, LIFT[i]));
export const RADII = SATS.map((s) => dist3(s, CAR));

/** 平面上的圆半径 —— 恰好等于球半径的横向分量，于是抬起来以后圆还是那条截线 */
export const CIRCLES = FEET.map((f) => dist3(f, CAR));

/** 抬升过程中：脚下不动，只往上；半径每帧按"到车的距离"重算 */
export const satAt = (i: number, lift: number): V3 => {
  const f = FEET[i];
  const s = SATS[i];
  return v3(f.x + (s.x - f.x) * lift, f.y + (s.y - f.y) * lift, s.z * lift);
};

/* ---------- 交点（全部现算） ---------- */

const [p0, p1, p2] = SATS;
const [r0, r1, r2] = RADII;

/** 两球相交：一个圆。这个圆精确经过车 */
export const RING = twoSpheres(p0, r0, p1, r1);
if (!RING) throw new Error("第四章：头两个球面不相交");

const triple = threeSpheres(p0, r0, p1, r1, p2, r2);
if (!triple) throw new Error("第四章：三颗卫星共线，求不出交点");

/** 三个球面的另一个解：车的镜像，落在三颗卫星那层平面上方的空中 */
export const SKYP: V3 = dist3(triple[0], CAR) > dist3(triple[1], CAR) ? triple[0] : triple[1];

/* ---------- 第四颗：必须比另外三颗低，否则排除不了天上那个解 ---------- */

export const D4: V3 = W(1192, 373, 100);
export const D4_FROM: V3 = W(2000, 373, 100);
export const D4_R = dist3(D4, CAR);
export const D4_TO_SKY = dist3(D4, SKYP);
if (!(D4_TO_SKY > D4_R)) throw new Error("第四章：第四颗没能排除天上的解");

/* ---------- 平面本身 ---------- */

/** 一整块（很大的）平面：四条边都在画外，所以倾斜以后看不到"地平线" */
export const PLANE_QUAD: V3[] = [
  v3(-3000, -2400, 0),
  v3(3000, -2400, 0),
  v3(3000, 2000, 0),
  v3(-3000, 2000, 0),
];

/** 点阵按纵深分层，越远越淡 */
export const PLANE_DOTS: V3[][] = (() => {
  const bands: V3[][] = [[], [], [], [], [], []];
  const step = 62;
  const x0 = -1100, x1 = 1100, y0 = -1400, y1 = 500;
  const span = y1 - y0;
  for (let x = x0; x <= x1; x += step) {
    for (let y = y0; y <= y1; y += step) {
      const k = Math.min(5, Math.max(0, Math.floor(((y - y0) / span) * 6)));
      bands[k].push(v3(x, y, 0));
    }
  }
  return bands;
})();

export const DOTS_ALPHA = [0.1, 0.13, 0.16, 0.19, 0.21, 0.23];

/**
 * 场景 7 画的那块地形与那条路，现在都在平面上。
 * 范围比场景 7 画的大得多 —— 一旦镜头倾斜，原来的端点就会露在画里。
 */
const ROAD_N = 320;
export const ROAD_PTS: V3[] = Array.from({ length: ROAD_N + 1 }, (_, i) => {
  const t = -0.5 + (2 * i) / ROAD_N;
  return v3(roadX(t) - 800, roadY(t) - 450, 0);
});
export const GROUND_PTS: V3[] = [...ROAD_PTS, v3(2060, 2150, 0), v3(-1780, 2150, 0)];

/** 相机：俯视 = 第 38 拍那张图；30° 是这一章的常用视角 */
export const VIEW_FLAT = { pitch: 90, yaw: 0, zoom: 1 };
export const VIEW_3D = { pitch: 30, yaw: 12, zoom: 0.62 };
