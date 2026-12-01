/**
 * 第十场：一条斜线把画面切成两半 —— 左下是地面，右上是天空。
 *
 * 所有东西都从这条线**算**出来：基站和车都站在这条线上，车的倾角就是这条线的坡度，
 * 卫星的飞行高度、打点的位置也从它上面取。改一个数，整张图跟着变。
 */
import { CAR, D4 } from "../spaceLayout";
import { CAR_POS } from "../road";
import { view } from "../space3d";
import type { Pt } from "../geometry";
import { posU } from "./tracking";

/** 地面线：y = GY0 + GSLOPE · x（左上 → 右下，穿过画面中心附近） */
export const GY0 = 250;
export const GSLOPE = 0.375;
export const gY = (x: number) => GY0 + GSLOPE * x;

/** 坡角（度）—— 车头就按这个角度低下去 */
export const G_ANGLE = (Math.atan(GSLOPE) * 180) / Math.PI;

/** 车也停在线上：略微偏左下，几乎不动 —— 是"地面"过来找它，不是它跳过去 */
export const CAR10: Pt = { x: 760, y: gY(760) };
/** 第四章画的是 1.25；这里缩到它的一半多一点 */
export const CAR10_SCALE = 1.25 * 0.55;

/** 卫星：先从第四章的位置搬到右上角，再沿一条水平线飞到左上 */
export const SAT_HOME: Pt = { x: 1390, y: 244 };
export const SAT_SCALE = 1.55;
export const FLIGHT = { y: SAT_HOME.y, x0: SAT_HOME.x, x1: 320, n: 9 };

/** 四座基站：第一座先出现，另外三座沿同一条斜线补上 */
export const STN_XS = [315, 435, 555, 675] as const;
export const STN10: Pt[] = STN_XS.map((x) => ({ x, y: gY(x) }));
export const STN_LETTERS = ["A", "B", "C", "D"] as const;
/** 和原来那唯一一座站一样大 */
export const STN_SCALE = 1.15;
/** 每座站的固定位置点：碟形天线的转轴（塔顶再往上 66·k） */
export const STN_ANCHOR: Pt[] = STN10.map((p) => ({ x: p.x, y: p.y - 66 * STN_SCALE }));
/** 碟面朝卫星的轻微偏转：四座站角度略有不同，都是"朝着同一颗卫星" */
export const STN_DISH = STN_ANCHOR.map((p) => {
  const towardSat = Math.atan2(SAT_HOME.x - p.x, p.y - SAT_HOME.y);
  return ((towardSat * 180) / Math.PI) * 0.35;
});

/** 第四章末帧里第四颗卫星在屏幕上哪儿 —— 用同一个投影算，不手写 */
const CAM4 = { target: CAR, cx: CAR_POS.x, cy: CAR_POS.y, yaw: 12, pitch: 30, zoom: 0.7 };
export const D_PROJ = view(CAM4).to(D4);
/** 于是"搬到右上角"就是往投影位置加一个偏移 */
export const D_OFF = { x: SAT_HOME.x - D_PROJ.x, y: SAT_HOME.y - D_PROJ.y };

/** 位置曲线在 tracking.ts —— 第十三场右侧回放也用它 */
export { posU };

/** 卫星在飞行线上走到哪儿 */
export const flightX = (u: number) => FLIGHT.x0 + (FLIGHT.x1 - FLIGHT.x0) * posU(u);

/** 打点的时间间隔 —— 固定。间隔一固定，点距就只由速度决定 */
export const CADENCE = 1 / FLIGHT.n;

