/**
 * 第十四场：把第十场那块小面板放大成一张记录，把一列拆成两列；
 * 然后切回地球那张图，最后换成第十五场要用的布局（地球在左、四行数据在右）。
 *
 * 四颗卫星同时是第十五场那四颗球的球心 —— 所以它们的坐标不在这里另算一套，
 * 而是**同一个世界**里量出来的：地球（半径 148）在原点，跟第十三场完全一样，
 * 只是相机退到 zoom = 95/148、球心挪到 (300, 520)，于是地球在屏幕上正好 95 px。
 *
 * 屏幕位置定构图，深度定三维关系：第 1、2 颗的深度差决定第十五场那个交圆在
 * 投影里有多"正"（差太小，环就缩成一条线），第四颗的深度决定它能不能把
 * 太空里那个解排除掉。改这里的数字，第十四场和第十五场要一起看。
 */
import { add, dist3, mul, view, type V3 } from "../space3d";

/** 放大后的旧面板：三格 Position · Δt · d = c·Δt */
export const BIG = {
  cell: 300,
  h: 190,
  top: 340,
  cx: 800, // 旧面板的中心；裂开时两边一起往外长，中心不动
  note: 30, // 上面那行小字离面板顶边的距离
};

/** 第十四场第三拍：右侧那块四格的小面板，也是第四拍那张表的表头 */
export const MINI = {
  cell: 140,
  h: 86,
  top: 258,
  right: 1528,
  note: 18,
};

/** 第四拍：四行数据（列的位置和上面那块面板一模一样，于是表头就是它） */
export const ROWS = {
  head: 286, // 表头那一段的上边
  headText: 20, // 表头字（基线）离 head 的距离
  note: 34, // Sendezeit 那行小字（基线）
  rule: 44, // 表头下面那条线
  rh: 40,
};

/** 第六幕的相机：地球半径 148 × zoom = 95 px，球心落在 (300, 520) */
export const CAM6 = { pitch: 29, yaw: 20, zoom: 95 / 148, ox: 300, oy: 520 };

const V6 = view({
  target: { x: 0, y: 0, z: 0 },
  cx: CAM6.ox,
  cy: CAM6.oy,
  yaw: CAM6.yaw,
  pitch: CAM6.pitch,
  zoom: CAM6.zoom,
});

/** 屏幕坐标 + 深度 → 世界坐标（正交投影下这是线性的，反解没有歧义） */
const at = (sx: number, sy: number, dep: number): V3 =>
  add(
    add(mul(V6.right, (sx - CAM6.ox) / CAM6.zoom), mul(V6.up, (CAM6.oy - sy) / CAM6.zoom)),
    mul(V6.eye, dep),
  );

/** 地球正上方那一点 —— 接收机就在这儿。第十四场还藏着，第十五场才亮出来 */
export const RECV: V3 = mul(V6.up, 148);

/**
 * 四颗卫星，**按球的出场顺序**排：第 1、2 颗交出那个交圆，第 3 颗把圆削成两个点，
 * 第 4 颗排除掉太空里那个。
 *
 * 屏幕位置是一个扇形：全部在地球上方，而且最低的那一颗加上它的球半径也压不到字幕
 * （y + r ≤ 683）；深度是解出来的 —— 第 1、2 颗的深度差决定交圆在投影里有多"正"，
 * 第 4 颗的深度决定它在屏幕上"够不着"太空里那个点。这些数字换一个，第十五场就得重解。
 */
export const SATS6 = [
  { n: 1, sx: 493, sy: 160, dep: -199 },
  { n: 2, sx: 615, sy: 326, dep: 54 },
  { n: 3, sx: 591, sy: 283, dep: 4 },
  { n: 4, sx: 312, sy: 95, dep: -16 },
].map((o) => ({ ...o, p: at(o.sx, o.sy, o.dep) }));

/** 卫星到接收机的距离 —— 第十五场那四个球面就按这个半径现画，不缩放 */
export const DIST6 = SATS6.map((s) => dist3(s.p, RECV));

if (DIST6.some((d) => d / 148 < 3.2 || d / 148 > 4)) {
  throw new Error(`第六幕：卫星距离比不在 3.2–4 之间：${DIST6.map((d) => (d / 148).toFixed(2))}`);
}

/* ---------- 四行数据 ---------- */

/** 表头就是那块小面板的那四格 */
export const COLS = ["Bahn", "t", "Δt", "d = c·Δt"];

/** 每一行的取值。数不写出来，只写它是第几颗的 —— 跟第十场那张表一个写法 */
export const ROW_VALUES = [1, 2, 3, 4].map((n) => ({
  n,
  bahn: "a e i Ω ω",
  t: `t${n}`,
  dt: `Δt${n}`,
  d: `d${n}`,
}));

/** 表头四格的中心线（也用来放那块小面板的分格线） */
export const CELL_X = COLS.map((_, i) => MINI.right - MINI.cell * (COLS.length - i));
