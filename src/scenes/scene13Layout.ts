/**
 * 第十三场：把地球放进三维直角坐标系的**原点**（地心坐标系），
 * 于是轨道是绕着原点走的一条曲线，而地球只占其中一小块。
 *
 * 用的是第四章那套正交投影（space3d）。俯仰 90°、方位 0°、缩放 1 时
 * 投影正好是恒等映射 —— 所以第十二场那张平面图，就是这一场的第一帧：
 * 同一套 X、Y 轴，只是从这里开始它们可以倒下、立起、绕开。
 */
import { cross, dot, mul, sub, unit, v3, type V3 } from "../space3d";

const DEG = Math.PI / 180;

/** 地球半径（世界单位；缩放 1 时 = 屏幕像素） */
export const R13 = 148;

/** 数学坐标（x 右、y 上、z 上）→ 这个世界（+y 朝屏幕下） */
export const W13 = (x: number, y: number, z: number): V3 => v3(x, -y, z);

/** 坐标轴的臂长（数学坐标） */
export const ARM = { x: 400, y: 240, z: 330 };

/** 相机的两个姿态：接过来的（平面）与这一场的（三维） */
export const CAM_FLAT = { pitch: 90, yaw: 0, zoom: 1, ox: 660, oy: 430 };
export const CAM_3D = { pitch: 29, yaw: 20, zoom: 0.86, ox: 556, oy: 470 };

/* ---------- 轨道：地心在一个焦点上 ---------- */

/** 半长轴与偏心率：近地点 1.3 个地球半径（不碰到球面），远地点 4 倍左右 */
export const ORB = { a: (1.26 * R13) / (1 - 0.338), e: 0.338 };

/** 轨道面的法向：先绕 z 转 24°，再抬起 40° */
const TILT = 40 * DEG;
const ROT = 24 * DEG;
export const NPLANE: V3 = unit(v3(Math.sin(TILT) * Math.cos(ROT), Math.sin(TILT) * Math.sin(ROT), Math.cos(TILT)));

/** 把"上"投影进轨道面 = 远地点方向 */
export const UAPO: V3 = unit(sub(W13(0, 1, 0), mul(NPLANE, dot(W13(0, 1, 0), NPLANE))));
export const EPERP: V3 = cross(NPLANE, UAPO);

/** 轨道中心（地球在原点，椭圆中心朝远地点偏 a·e） */
export const OC: V3 = mul(UAPO, ORB.a * ORB.e);

/** 半短轴 */
export const B13 = ORB.a * Math.sqrt(1 - ORB.e * ORB.e);

/** 轨道上参数 t 处的点（t = 0 是远地点，t = π 是近地点） */
export function orbAt(t: number): V3 {
  const ca = ORB.a * Math.cos(t);
  const sb = B13 * Math.sin(t);
  return {
    x: OC.x + ca * UAPO.x + sb * EPERP.x,
    y: OC.y + ca * UAPO.y + sb * EPERP.y,
    z: OC.z + ca * UAPO.z + sb * EPERP.z,
  };
}

/** 观测的那一段弧（参数区间） */
export const ARC = { from: 2.62, to: 5.05 };

/* ---------- 地球表面上的基准点 ---------- */

/** 斐波那契球面：均匀铺开的一批点，位置固定（不闪） */
export const STATIONS: V3[] = (() => {
  const n = 46;
  const out: V3[] = [];
  const ga = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const z = 1 - (2 * (i + 0.5)) / n;
    const r = Math.sqrt(Math.max(0, 1 - z * z));
    const th = ga * i;
    out.push(v3(r * Math.cos(th) * R13, r * Math.sin(th) * R13, z * R13));
  }
  return out;
})();

/** 观测点的参数位置（沿弧均匀取 n 个） */
export const OBS_T = (n: number) => Array.from({ length: n }, (_, i) => ARC.from + ((ARC.to - ARC.from) * i) / (n - 1));
