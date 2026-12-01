/**
 * 三维 → 屏幕的投影，以及三幕共用的一点几何。
 *
 * 为什么不用 WebGL：这一幕要的不是"渲染出来的球"，而是**线框球**——
 * 轮廓一个圆、几条纬线、交线加亮。正交投影下这些全都是可精确计算的
 * 折线，用 SVG 画出来比任何三维引擎都更接近这套稿子的平涂风格，
 * 而且投影参数本身就是补间量：俯仰角 90° 时画面正好是第一幕那张地图，
 * 一路收到 32° 的过程就是"镜头倾斜"，中间任何一帧都可以停下。
 *
 * 坐标：x 向右、y 朝向画面下方、z 向上（高度）。地面是 z = 0。
 * 俯仰 90°、方位 0°、缩放 1 时，投影是恒等映射 —— 地图就是地图。
 */
import type { Pt } from "./geometry";

export type V3 = { x: number; y: number; z: number };

export const v3 = (x: number, y: number, z: number): V3 => ({ x, y, z });
export const add = (a: V3, b: V3): V3 => ({ x: a.x + b.x, y: a.y + b.y, z: a.z + b.z });
export const sub = (a: V3, b: V3): V3 => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
export const mul = (a: V3, k: number): V3 => ({ x: a.x * k, y: a.y * k, z: a.z * k });
export const mix = (a: V3, b: V3, t: number): V3 => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
  z: a.z + (b.z - a.z) * t,
});
export const dot = (a: V3, b: V3) => a.x * b.x + a.y * b.y + a.z * b.z;
export const cross = (a: V3, b: V3): V3 => ({
  x: a.y * b.z - a.z * b.y,
  y: a.z * b.x - a.x * b.z,
  z: a.x * b.y - a.y * b.x,
});
export const len = (a: V3) => Math.sqrt(dot(a, a));
export const dist3 = (a: V3, b: V3) => len(sub(a, b));
export const unit = (a: V3): V3 => {
  const l = len(a) || 1;
  return mul(a, 1 / l);
};

export type Cam = {
  /** 视线中心落在地面的哪个点 */
  target: V3;
  /** 那个点投影到屏幕的哪里 */
  cx: number;
  cy: number;
  /** 方位角（度）：0 时 +x 朝右，正角把画面左侧转近 */
  yaw: number;
  /** 俯仰角（度）：90 = 正上方俯视（地图），30 = 贴近地面的斜视 */
  pitch: number;
  zoom: number;
};

export type Stroke = { pts: string; on: boolean };

export type View = {
  cam: Cam;
  /** 单位向量：指向观察者、屏幕右、屏幕上 */
  eye: V3;
  right: V3;
  up: V3;
  to(p: V3): Pt;
  /** 深度：越大越靠近观察者 */
  depth(p: V3): number;
  poly(pts: V3[], closed?: boolean): string;
  ring(c: V3, n: V3, r: number, seg?: number): V3[];
};

const RAD = Math.PI / 180;

export function view(cam: Cam): View {
  const yaw = cam.yaw * RAD;
  const pitch = cam.pitch * RAD;
  const eye: V3 = {
    x: Math.cos(pitch) * Math.sin(yaw),
    y: Math.cos(pitch) * Math.cos(yaw),
    z: Math.sin(pitch),
  };
  const right: V3 = { x: Math.cos(yaw), y: -Math.sin(yaw), z: 0 };
  const up: V3 = {
    x: -Math.sin(pitch) * Math.sin(yaw),
    y: -Math.sin(pitch) * Math.cos(yaw),
    z: Math.cos(pitch),
  };
  const to = (p: V3): Pt => {
    const dx = p.x - cam.target.x;
    const dy = p.y - cam.target.y;
    const dz = p.z - cam.target.z;
    return {
      x: cam.cx + cam.zoom * (dx * right.x + dy * right.y),
      y: cam.cy - cam.zoom * (dx * up.x + dy * up.y + dz * up.z),
    };
  };
  const depth = (p: V3) => {
    const dx = p.x - cam.target.x;
    const dy = p.y - cam.target.y;
    const dz = p.z - cam.target.z;
    return dx * eye.x + dy * eye.y + dz * eye.z;
  };
  const poly = (pts: V3[], closed = false) => {
    const s: string[] = [];
    for (const p of pts) {
      const q = to(p);
      s.push(`${q.x.toFixed(1)},${q.y.toFixed(1)}`);
    }
    if (closed && pts.length) s.push(s[0]);
    return s.join(" ");
  };
  const ring = (c: V3, n: V3, r: number, seg = 96): V3[] => {
    // 在垂直于 n 的平面里取一组正交基
    const nn = unit(n);
    const ref = Math.abs(nn.z) > 0.9 ? v3(1, 0, 0) : v3(0, 0, 1);
    const e1 = unit(cross(nn, ref));
    const e2 = cross(nn, e1);
    const out: V3[] = [];
    for (let i = 0; i < seg; i++) {
      const t = (i / seg) * 2 * Math.PI;
      out.push({
        x: c.x + r * (Math.cos(t) * e1.x + Math.sin(t) * e2.x),
        y: c.y + r * (Math.cos(t) * e1.y + Math.sin(t) * e2.y),
        z: c.z + r * (Math.cos(t) * e1.z + Math.sin(t) * e2.z),
      });
    }
    return out;
  };
  return { cam, eye, right, up, to, depth, poly, ring };
}

/** 按一个布尔标记把闭合的一圈点切成若干段（近/远、里/外都用它判断） */
export function splitRuns(v: View, pts: V3[], flags: boolean[]): Stroke[] {
  const n = pts.length;
  if (n < 2) return [];
  if (flags.every((b) => b === flags[0])) {
    return [{ pts: v.poly(pts), on: flags[0] }];
  }
  const out: { raw: V3[]; on: boolean }[] = [];
  let cur: V3[] = [pts[0]];
  let flag = flags[0];
  for (let k = 1; k <= n; k++) {
    const i = k % n;
    if (flags[i] !== flag) {
      cur.push(pts[i]);
      out.push({ raw: cur, on: flag });
      cur = [pts[i]];
      flag = flags[i];
    } else {
      cur.push(pts[i]);
    }
  }
  out.push({ raw: cur, on: flag });
  // 首尾同侧就接起来
  if (out.length > 1 && out[0].on === out[out.length - 1].on) {
    const last = out.pop()!;
    last.raw.pop();
    out[0].raw = [...last.raw, ...out[0].raw];
  }
  return out.filter((s) => s.raw.length >= 2).map((s) => ({ pts: v.poly(s.raw), on: s.on }));
}

/**
 * 球面线框：轮廓（正交投影下永远是正圆，另画）+ 若干条纬线。
 * 纬线沿 z 轴取，和地球仪一致；俯视时它们正好收成球心那个点。
 */
export function sphereWire(v: View, c: V3, r: number, lats: number[], seg = 84): Stroke[] {
  const out: Stroke[] = [];
  const dc = v.depth(c);
  for (const u of lats) {
    const rr = Math.sqrt(Math.max(0, 1 - u * u)) * r;
    const cz = c.z + u * r;
    const pts: V3[] = [];
    const flags: boolean[] = [];
    for (let i = 0; i < seg; i++) {
      const t = (i / seg) * 2 * Math.PI;
      const p = { x: c.x + rr * Math.cos(t), y: c.y + rr * Math.sin(t), z: cz };
      pts.push(p);
      flags.push(v.depth(p) > dc);
    }
    out.push(...splitRuns(v, pts, flags));
  }
  return out;
}

/** 两球相交：得到一个圆（圆心、法向、半径）。球的半径来自同一个距离定义，所以必然相交。 */
export function twoSpheres(a: V3, ra: number, b: V3, rb: number): { c: V3; n: V3; r: number } | null {
  const d = dist3(a, b);
  if (d < 1e-9) return null;
  const t = (ra * ra - rb * rb + d * d) / (2 * d);
  const h2 = ra * ra - t * t;
  if (h2 <= 0) return null;
  const n = unit(sub(b, a));
  return { c: add(a, mul(n, t)), n, r: Math.sqrt(h2) };
}

/**
 * 三球求交：先在两球根轴面上取一条直线，再用第三个球的方程把直线
 * 削成两点。一般情况得到两个解，它们关于三球心的平面互为镜像。
 */
export function threeSpheres(
  a: V3,
  ra: number,
  b: V3,
  rb: number,
  c: V3,
  rc: number,
): [V3, V3] | null {
  const u = sub(b, a);
  const w = sub(c, a);
  const n = cross(u, w);
  if (len(n) < 1e-9) return null; // 三心共线，无解
  const nn = unit(n);

  // 在 a + α·u + β·w 里解两个方程：|p−a|²−|p−b|² = ra²−rb²（对 c 同理）
  // 展开后是 2·p·u = ra²−rb²+|b|²−|a|²，把 p 代进去得到 α、β 的 2×2 线性方程组
  const suu = dot(u, u);
  const sww = dot(w, w);
  const suw = dot(u, w);
  const b1 = (ra * ra - rb * rb + dot(b, b) - dot(a, a)) / 2 - dot(a, u);
  const b2 = (ra * ra - rc * rc + dot(c, c) - dot(a, a)) / 2 - dot(a, w);
  const det = suu * sww - suw * suw;
  if (Math.abs(det) < 1e-9) return null;
  const alpha = (b1 * sww - b2 * suw) / det;
  const beta = (suu * b2 - suw * b1) / det;
  const foot = add(a, add(mul(u, alpha), mul(w, beta)));

  const h2 = ra * ra - dot(sub(foot, a), sub(foot, a));
  if (h2 < 0) return null;
  const h = Math.sqrt(h2);
  return [add(foot, mul(nn, h)), add(foot, mul(nn, -h))];
}

/** 关于三点所在平面的镜像 —— 只用来验证"第二个解就是镜像"，不参与作图 */
export function mirror(p: V3, a: V3, b: V3, c: V3): V3 {
  const n = unit(cross(sub(b, a), sub(c, a)));
  const d = dot(sub(p, a), n);
  return sub(p, mul(n, 2 * d));
}
