/**
 * 第十五场：四颗球怎么样交出**一个**位置。
 *
 * 这里没有一个数是摆出来的：
 *
 *  · 球心 = 卫星的位置（`SATS6`，屏幕位置定构图、深度定三维关系）；
 *  · 球半径 = 那颗卫星到接收机的距离（`DIST6`），画的时候只乘相机缩放，不另设比例；
 *  · 交圆 = 前两个球的**真交圆**（`twoSpheres` → 圆心／法向／半径）；
 *  · 两个候选点 = 前三个球的**真交点**（`threeSpheres`），其中一个就是接收机本身；
 *  · 第四颗能不能排除太空里那个点，也是算出来的（见下面的断言）。
 *
 * 接收机在地球表面正上方那一点（`RECV`），从第 6 球起一直藏着 —— 它是答案，不是条件。
 */
import {
  add,
  cross,
  dist3,
  dot,
  len,
  mul,
  sub,
  threeSpheres,
  twoSpheres,
  unit,
  type V3,
} from "../space3d";
import { view } from "../space3d";
import { CAM6, DIST6, RECV, SATS6 } from "./positionLayout";

const V = view({
  target: { x: 0, y: 0, z: 0 },
  cx: CAM6.ox,
  cy: CAM6.oy,
  yaw: CAM6.yaw,
  pitch: CAM6.pitch,
  zoom: CAM6.zoom,
});

/** 投影：球和点的屏幕位置都用这一份，和画面上的完全一致 */
export const to15 = (p: V3) => V.to(p);

/** 两个点在屏幕上的距离（px）—— 判断"看不看得出来"要用它，不能用三维距离 */
export const pxDist = (a: V3, b: V3) => {
  const p = V.to(a);
  const q = V.to(b);
  return Math.hypot(p.x - q.x, p.y - q.y);
};

/** 球心与半径（世界单位；画的时候乘 CAM6.zoom） */
export const BALLS = SATS6.map((s, i) => ({ c: s.p, r: DIST6[i] }));

/* ---------- 前两个球的交圆 ---------- */

const two = twoSpheres(BALLS[0].c, BALLS[0].r, BALLS[1].c, BALLS[1].r);
if (!two) throw new Error("第十五场：头两个球不相交");
export const RING = two;

/* ---------- 前三个球的两个交点：一个是接收机，另一个在太空里 ---------- */

const three = threeSpheres(BALLS[0].c, BALLS[0].r, BALLS[1].c, BALLS[1].r, BALLS[2].c, BALLS[2].r);
if (!three) throw new Error("第十五场：三个球求不出交点");

const [t1, t2] = three;
const nearReceiver = dist3(t1, RECV) < dist3(t2, RECV) ? t1 : t2;
/** 太空里那个解 —— 接收机关于三球心平面的镜像 */
export const SKY: V3 = nearReceiver === t1 ? t2 : t1;

if (dist3(nearReceiver, RECV) > 1e-6) throw new Error("第十五场：三个球没交在接收机上");
if (dist3(nearReceiver, SKY) < 200) throw new Error("第十五场：第二个解离得太近，看不出区别");

/* 第四个球必须：够得着接收机、够不着太空里那个点 —— 而且屏幕上也要看得出来 */
const D4 = BALLS[3];
const gapWorld = dist3(D4.c, SKY) - D4.r;
const gapPx = pxDist(D4.c, SKY) - D4.r * CAM6.zoom;
if (gapWorld < 60) throw new Error(`第十五场：第四颗没排除掉太空那个解（差 ${gapWorld.toFixed(1)}）`);
if (gapPx < 40) throw new Error(`第十五场：屏幕上第四颗的球盖住了太空那个解（差 ${gapPx.toFixed(1)} px）`);

/* 交圆要在投影里看得见（不能缩成一条线），而且明显小于球面 */
const ringTilt = Math.abs(dot(unit(sub(BALLS[1].c, BALLS[0].c)), V.eye));
if (ringTilt < 0.3) throw new Error(`第十五场：交圆在投影里太扁（${ringTilt.toFixed(2)}）`);

/** 接收机与太空那个解在屏幕上的距离 —— 第十五场最要紧的那一段 */
export const SKY_SEP = pxDist(SKY, RECV);

/* ---------- 每颗卫星的轨道 ----------
 * 卫星放在**远地点**上：于是轨道从地球边上（近地点，约 1.7 倍地球半径）一直伸到这颗卫星，
 * 是一个围着地球的、看得见的椭圆。轨道面由一颗参考方向定（每个都不一样），
 * 只要它不跟 r̂ 平行就行 —— 换参考方向只换椭圆的倾角，卫星本身不动。
 */

const REF: V3[] = [
  { x: -0.35, y: 0.15, z: 0.92 },
  { x: 0.3, y: -0.2, z: 0.93 },
  { x: -0.15, y: 0.35, z: 0.92 },
  { x: 0.4, y: 0.25, z: 0.88 },
];
const ECC = [0.46, 0.42, 0.5, 0.44];

export const ORBITS = SATS6.map((s, i) => {
  const r = len(s.p);
  const u = unit(s.p); // 远地点方向
  const n = unit(cross(u, unit(REF[i]))); // 轨道面法向
  const w = cross(n, u);
  const e = ECC[i];
  const a = r / (1 + e);
  const b = a * Math.sqrt(1 - e * e);
  const center = mul(u, a * e);
  return { a, b, e, u, w, center, r };
});

/** 轨道上参数 θ 处的点：θ = 0 就是这颗卫星自己 */
export const orbitAt = (i: number, th: number): V3 => {
  const o = ORBITS[i];
  return add(o.center, add(mul(o.u, o.a * Math.cos(th)), mul(o.w, o.b * Math.sin(th))));
};

/* ---------- 小车：站在接收机那个点上，车头朝东 ---------- */

export const CAR15 = { at: RECV, scale: 0.62 };
