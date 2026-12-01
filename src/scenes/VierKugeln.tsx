import { C, F } from "../tokens";
import { Car } from "../components/Car";
import { splitRuns, type View, type V3 } from "../space3d";
import { RECV, SATS6 } from "./positionLayout";
import { BALLS, ORBITS, RING, SKY, orbitAt } from "./scene15Layout";

/* ---------- 第十五场：四颗球、一个交圆、两个解、一辆车 ----------
 * 这些东西全部由 scene15Layout 现算：球心 = 卫星、半径 = 到接收机的距离、
 * 交圆 = 两球真交、两个解 = 三球真交点。这里只负责画，不负责算。
 */

export type K15 = {
  /* 14.4 的四行（四颗卫星跟它们一起出现） */
  rows: number;
  sats: number;
  /* 第十五场 */
  s1: number;
  s2: number;
  ring: number;
  s3: number;
  s4: number;
  orb1: number;
  orb2: number;
  tMark: number;
  tMark2: number;
  pts: number;
  skyOut: number;
  solid: number;
  rad4: number;
  rad1: number;
  lines: number;
  car: number;
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const pt = (p: { x: number; y: number }) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`;

/** 球面轮廓：正交投影下就是圆心那个圆，但它落在**三维**里，所以可以判断前后 */
function silhouette(vw: View, c: V3, r: number, n = 120): V3[] {
  const out: V3[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * 2 * Math.PI;
    const cs = Math.cos(t) * r;
    const sn = Math.sin(t) * r;
    out.push({
      x: c.x + cs * vw.right.x + sn * vw.up.x,
      y: c.y + cs * vw.right.y + sn * vw.up.y,
      z: c.z + cs * vw.right.z + sn * vw.up.z,
    });
  }
  return out;
}

export function VierKugeln({ s, vw, satK }: { s: K15; vw: View; satK: number }) {
  const O = vw.to({ x: 0, y: 0, z: 0 });
  const Rpx = 148 * vw.cam.zoom;

  /* 地球是不透明的：剪影里、又比球心远的那一段看不见 */
  const hidden = (p: V3) => {
    const q = vw.to(p);
    const inside = Math.hypot(q.x - O.x, q.y - O.y) < Rpx * 0.995;
    return inside && vw.depth(p) <= 0;
  };
  /** 一条闭合曲线按"看不看得见"切开 */
  const runs = (pts: V3[]) => splitRuns(vw, pts, pts.map((p) => !hidden(p)));
  /** 球面上的一条纬线：只画一半（前/后分开），于是球看起来是个球 */
  const wire = (c: V3, r: number, u: number, front: boolean) => {
    const rr = Math.sqrt(Math.max(0, 1 - u * u)) * r;
    const pts = Array.from({ length: 96 }, (_, k) => {
      const t = (k / 96) * 2 * Math.PI;
      return { x: c.x + rr * Math.cos(t), y: c.y + rr * Math.sin(t), z: c.z + u * r };
    });
    const dc = vw.depth(c);
    return splitRuns(
      vw,
      pts,
      pts.map((p) => !hidden(p) && vw.depth(p) > dc === front),
    ).filter((x) => x.on);
  };

  /* 一拍只有一个 dur，所以节奏都在这里：谁先出现、谁晚一拍、谁在结尾淡掉 */
  const grow = (o: number) => clamp01(o * 1.25); // 球从 0 长到满半径，八成的时候到位
  const o1 = clamp01(s.orb1 * 2.2);
  const o2 = clamp01(s.orb2 * 3) * (1 - clamp01((s.orb2 - 0.62) / 0.28));
  const ptsOp = clamp01((s.pts - 0.45) / 0.4);
  const skyOp = 1 - clamp01((s.skyOut - 0.55) / 0.4);
  const rad1Op = clamp01((s.rad1 - 0.45) / 0.45);
  const rad4Op = clamp01((s.rad4 - 0.15) / 0.6);
  const linesOp = clamp01(s.lines * 1.5);
  const carOp = clamp01((s.car - 0.25) / 0.5);
  const mark1 = clamp01((s.tMark - 0.45) / 0.45);
  const ringOp = clamp01((s.ring - 0.6) / 0.4);
  const mark2 = clamp01((s.tMark2 - 0.35) / 0.35);

  const sat = SATS6.map((x) => ({ p: vw.to(x.p), w: x.p }));
  const at = (p: V3) => vw.to(p);
  const recv = at(RECV);
  const sky = at(SKY);

  /* 轨道上那个"时间点"：从"现在"滑到发送时刻（θ = 0 就是卫星自己） */
  const TH_NOW = 2.2; // 弧度：现在的点比发送时刻早这么多
  const mark = (i: number, go: number) => {
    const w = orbitAt(i, TH_NOW * (1 - clamp01(go)));
    return { p: at(w), ok: !hidden(w) };
  };
  /** 一条轨道按遮挡切开 */
  const orbitRuns = (i: number) =>
    runs(Array.from({ length: 140 }, (_, k) => orbitAt(i, (k / 140) * 2 * Math.PI)));

  const balls = BALLS.map((b) => ({ c: at(b.c), r: b.r * vw.cam.zoom }));

  return (
    <g>
      {/* ---- 球面：只有剪影 + 一层很淡的体（不画经纬线，四颗一起会太脏） ---- */}
      {[
        { o: s.s1, i: 0 },
        { o: s.s2, i: 1 },
        { o: s.s3, i: 2 },
        { o: s.s4, i: 3 },
      ].map(({ o, i }) => {
        const k = grow(o);
        if (k < 0.004) return null;
        const b = balls[i];
        return (
          <g key={i} opacity={1}>
            <circle cx={b.c.x} cy={b.c.y} r={b.r * k} fill={C.blue} fillOpacity={0.016 * k} />
            {/* 一条"赤道"（只画朝向观众的那半）：够让人看出这是个球，又不至于变线框 */} 
            {wire(BALLS[i].c, BALLS[i].r * k, 0, true).map((w, j) => (
              <polyline key={`w${j}`} points={w.pts} fill="none" stroke={C.blue} strokeOpacity={0.22} strokeWidth={1} strokeLinejoin="round" />
            ))}
            {runs(silhouette(vw, BALLS[i].c, BALLS[i].r * k))
              .filter((r) => r.on)
              .map((r, k) => (
                <polyline
                  key={k}
                  points={r.pts}
                  fill="none"
                  stroke={C.blue}
                  strokeOpacity={0.44}
                  strokeWidth={1.5}
                  strokeLinejoin="round"
                />
              ))}
          </g>
        );
      })}

      {/* ---- 轨道：第一颗的；第二颗那一套是压缩版 ---- */}
      {[
        { o: o1, i: 0 },
        { o: o2, i: 1 },
      ].map(({ o, i }) =>
        o < 0.004
          ? null
          : orbitRuns(i)
              .filter((r) => r.on)
              .map((r, k) => (
                <polyline
                  key={`o${i}-${k}`}
                  points={r.pts}
                  fill="none"
                  stroke={C.blue}
                  strokeOpacity={0.42 * o}
                  strokeWidth={1.5}
                  strokeLinejoin="round"
                />
              )),
      )}

      {/* ---- 交圆：前两个球的真交圆 ---- */}
      {ringOp > 0.004 &&
        runs(vw.ring(RING.c, RING.n, RING.r, 160))
          .filter((r) => r.on)
          .map((r, i) => (
            <polyline
              key={`ring${i}`}
              points={r.pts}
              fill="none"
              stroke={C.ink}
              strokeOpacity={0.62 * ringOp}
              strokeWidth={2.1}
              strokeLinejoin="round"
            />
          ))}

      {/* ---- 两个候选点：一个在地球表面，一个在太空里 ---- */}
      {ptsOp > 0.004 && (
        <>
          <g opacity={ptsOp * skyOp}>
            <circle cx={sky.x} cy={sky.y} r={7} fill={C.bg} />
            <circle cx={sky.x} cy={sky.y} r={7} fill="none" stroke={C.orange} strokeWidth={1.8} />
          </g>
          <g opacity={ptsOp}>
            <circle
              cx={recv.x}
              cy={recv.y}
              r={7}
              fill={C.orange}
              fillOpacity={clamp01(s.solid)}
              stroke={C.orange}
              strokeWidth={1.8}
            />
          </g>
        </>
      )}

      {/* ---- 第四颗的半径线：从球心连到那个点 ---- */}
      {rad4Op > 0.004 && (
        <line
          x1={at(BALLS[3].c).x.toFixed(1)}
          y1={at(BALLS[3].c).y.toFixed(1)}
          x2={recv.x.toFixed(1)}
          y2={recv.y.toFixed(1)}
          stroke={C.orange}
          strokeOpacity={0.55 * rad4Op}
          strokeWidth={1.4}
          strokeDasharray="1 6"
          strokeLinecap="round"
        />
      )}

      {/* ---- 第一颗球的半径标注 d（只在"距离 → 球"那一拍） ---- */}
      {rad1Op > 0.004 && (
        <g opacity={rad1Op}>
          <line
            x1={balls[0].c.x.toFixed(1)}
            y1={balls[0].c.y.toFixed(1)}
            x2={(balls[0].c.x + balls[0].r).toFixed(1)}
            y2={balls[0].c.y.toFixed(1)}
            stroke={C.blue}
            strokeOpacity={0.45}
            strokeWidth={1.2}
            strokeDasharray="2 6"
            strokeLinecap="round"
          />
          <text x={balls[0].c.x + balls[0].r + 8} y={balls[0].c.y + 5} fontFamily={F.mono} fontSize={15} fontStyle="italic" fill={C.blue} opacity={0.8}>
            d
          </text>
        </g>
      )}

      {/* ---- 四颗卫星 ---- */}
      {SATS6.map((x, i) => {
        const o = clamp01((s.rows - 0.5 - i * 0.07) / 0.26) * s.sats;
        if (o < 0.004) return null;
        const p = sat[i].p;
        const pulse = clamp01((o - 0.12) / 0.88);
        return (
          <g key={x.n} opacity={o}>
            {pulse < 0.995 && (
              <circle cx={p.x.toFixed(1)} cy={p.y.toFixed(1)} r={(16 + 18 * pulse).toFixed(1)} fill="none" stroke={C.blue} strokeOpacity={(0.34 * (1 - pulse)).toFixed(3)} strokeWidth={1.1} />
            )}
            <g transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${satK.toFixed(3)})`}>
              <rect x={-27} y={-7} width={17} height={14} rx={1.5} fill={C.blue} opacity={0.32} />
              <rect x={10} y={-7} width={17} height={14} rx={1.5} fill={C.blue} opacity={0.32} />
              <line x1={-9} y1={0} x2={-5} y2={0} stroke={C.blue} strokeWidth={1.4} />
              <line x1={5} y1={0} x2={9} y2={0} stroke={C.blue} strokeWidth={1.4} />
              <rect x={-6} y={-7} width={12} height={14} rx={2} fill={C.blue} />
              <line x1={0} y1={-7} x2={0} y2={-15} stroke={C.blue} strokeWidth={1.4} strokeLinecap="round" />
              <circle cx={0} cy={-16.5} r={2.2} fill={C.blue} />
            </g>
          </g>
        );
      })}

      {/* ---- 轨道上那个时间点（画在卫星底下） ---- */}
      {[
        { o: o1, go: mark1, i: 0 },
        { o: o2, go: mark2, i: 1 },
      ].map(({ o, go, i }) => {
        if (o < 0.004) return null;
        const m = mark(i, go);
        if (!m.ok) return null;
        return (
          <g key={`m${i}`} opacity={o}>
            <circle cx={m.p.x.toFixed(1)} cy={m.p.y.toFixed(1)} r={9} fill="none" stroke={C.blue} strokeOpacity={0.4} strokeWidth={1.1} />
            <circle cx={m.p.x.toFixed(1)} cy={m.p.y.toFixed(1)} r={4} fill={C.blue} />
          </g>
        );
      })}

      {/* ---- 四条连线 + 车（收尾那一拍） ---- */}
      {linesOp > 0.004 &&
        SATS6.map((_, i) => (
          <line
            key={`l${i}`}
            x1={sat[i].p.x.toFixed(1)}
            y1={sat[i].p.y.toFixed(1)}
            x2={recv.x.toFixed(1)}
            y2={recv.y.toFixed(1)}
            stroke={C.ink}
            strokeOpacity={0.26 * linesOp}
            strokeWidth={1.2}
            strokeLinecap="round"
          />
        ))}
      {carOp > 0.004 && (
        <g opacity={carOp} transform={`translate(${recv.x.toFixed(1)} ${recv.y.toFixed(1)}) scale(0.42)`}>
          <Car />
        </g>
      )}
      {carOp > 0.004 && (
        <circle cx={recv.x.toFixed(1)} cy={recv.y.toFixed(1)} r={3} fill={C.orange} opacity={carOp * 0.9} />
      )}
    </g>
  );
}
