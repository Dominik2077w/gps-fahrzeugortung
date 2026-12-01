/**
 * 第十三场右侧的缩小回放：把第十场那条斜线和四座站缩到右下方，
 * 让卫星在上方从右往左飞。留白很窄，所以坡度和站距按这里单独调，
 * 但站图标、打点、连线和飞行加速曲线都和第十场共用。
 */
import type { ReplayRoute, ReplayStation } from "./tracking";

/** 回放占的右下方区域：不压左侧 x 轴箭头，也不压底部字幕 */
export const MINI = {
  /** 斜坡：从 (960, 490) 到 (1480, 625) */
  slopeX0: 960,
  slopeX1: 1480,
  slopeY0: 490,
  slopeY1: 625,
  /** 斜坡下面那块暗面画到哪儿 */
  groundBottom: 710,
  stationXs: [1000, 1110, 1220, 1330],
  /** 四座站比第十场小一号 */
  stationK: 0.75,
  /** 卫星也小一号 */
  satK: 0.85,
  /** 卫星飞行线：上方的右侧留白 */
  route: { x0: 1510, x1: 980, y: 170, n: 9 } as ReplayRoute,
};

const slopeY = (x: number) =>
  MINI.slopeY0 + ((MINI.slopeY1 - MINI.slopeY0) * (x - MINI.slopeX0)) / (MINI.slopeX1 - MINI.slopeX0);

export const MINI_STATIONS: ReplayStation[] = MINI.stationXs.map((x) => {
  const p = { x, y: slopeY(x) };
  const anchor = { x: p.x, y: p.y - 66 * MINI.stationK };
  /* 碟面朝卫星起点轻微偏转：四座站角度略有不同 */
  const towardSat = Math.atan2(MINI.route.x0 - anchor.x, anchor.y - MINI.route.y);
  return { p, dish: ((towardSat * 180) / Math.PI) * 0.35 };
});

/** 斜坡下面那块很淡的暗面 */
export const MINI_GROUND_PATH = `M ${MINI.slopeX0} ${MINI.slopeY0} L ${MINI.slopeX1} ${MINI.slopeY1} L ${MINI.slopeX1} ${MINI.groundBottom} L ${MINI.slopeX0} ${MINI.groundBottom} Z`;

/** 斜坡线本身 */
export const MINI_SLOPE_PATH = `M ${MINI.slopeX0} ${MINI.slopeY0} L ${MINI.slopeX1} ${MINI.slopeY1}`;
