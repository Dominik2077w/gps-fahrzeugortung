export type Pt = { x: number; y: number };

export const pt = (x: number, y: number): Pt => ({ x, y });
export const dist = (a: Pt, b: Pt) => Math.hypot(b.x - a.x, b.y - a.y);
export const polar = (c: Pt, r: number, deg: number): Pt => ({
  x: c.x + r * Math.cos((deg * Math.PI) / 180),
  y: c.y + r * Math.sin((deg * Math.PI) / 180),
});

/**
 * 两圆求交。两个站点各自测到的一段距离，几何上必然交出两个候选点 ——
 * 画面里的交点必须由这里算出来，不允许手摆。
 */
export function circleIntersect(c1: Pt, r1: number, c2: Pt, r2: number): [Pt, Pt] {
  const d = dist(c1, c2);
  if (d > r1 + r2 + 1e-6 || d < Math.abs(r1 - r2) - 1e-6 || d === 0) {
    throw new Error(`两圆不相交：d=${d.toFixed(2)} r1=${r1.toFixed(2)} r2=${r2.toFixed(2)}`);
  }
  const a = (d * d + r1 * r1 - r2 * r2) / (2 * d);
  const h = Math.sqrt(Math.max(0, r1 * r1 - a * a));
  const ux = (c2.x - c1.x) / d;
  const uy = (c2.y - c1.y) / d;
  const mx = c1.x + a * ux;
  const my = c1.y + a * uy;
  return [
    { x: mx - h * uy, y: my + h * ux },
    { x: mx + h * uy, y: my - h * ux },
  ];
}

export const round = (n: number, p = 1) => Math.round(n * 10 ** p) / 10 ** p;
