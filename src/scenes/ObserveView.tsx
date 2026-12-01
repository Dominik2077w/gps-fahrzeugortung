import { C, F } from "../tokens";
import { sphereWire, view, type Cam, type V3 } from "../space3d";
import { ARM, ARC, B13, EPERP, OC, ORB, OBS_T, R13, STATIONS, UAPO, W13, orbAt } from "./scene13Layout";

/* ---------- 第十三场：地心坐标系里的观测 ---------- */

export type ObsS = {
  p13: number; // 俯仰（90 = 正对着平面）
  y13: number; // 方位
  z13: number; // 缩放
  ox: number; // 原点落在屏幕哪儿
  oy: number;
  ax13: number; // 坐标轴（从第十二场接手）
  ar: number; // y 轴的臂长：先和第十二场一样，进三维以后伸长
  eg: number; // 地球
  stn13: number; // 基准点
  satO: number; // 卫星
  prog: number; // 卫星走到弧上的哪儿
  fml13: number; // 那条长公式
  pred: number; // 往后延伸 + 补成整条椭圆
  comp: number; // 收缩成 f(t)
  capC1: number;
  capC2: number;
  capC3: number;
  capC4: number;
  capC5: number;
  capC6: number;
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const pt = (p: { x: number; y: number }) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`;

/** 相机只由这几个数决定 —— 第十四场要拿同一个它去算"贴着卫星的那个点" */
const camOf = (s: Pick<ObsS, "ox" | "oy" | "y13" | "p13" | "z13">): Cam => ({
  target: { x: 0, y: 0, z: 0 },
  cx: s.ox,
  cy: s.oy,
  yaw: s.y13,
  pitch: s.p13,
  zoom: s.z13,
});

/** 轨道参数 t 处的那个点在屏幕上的哪儿（第十四场和这里共用同一份算法） */
export function orbScreen(s: Pick<ObsS, "ox" | "oy" | "y13" | "p13" | "z13">, t: number) {
  return view(camOf(s)).to(orbAt(t));
}

/** 弧上的参数位置：0 = 观测起点，1 = 观测终点 */
export const arcT = (p: number) => ARC.from + (ARC.to - ARC.from) * clamp01(p);

export function ObserveView({ s, satP, dim = 1 }: { s: ObsS; satP?: number; dim?: number }) {
  const cam = camOf(s);
  const vw = view(cam);
  const O = vw.to({ x: 0, y: 0, z: 0 });
  const Rpx = R13 * s.z13;

  /* 坐标轴：臂长对称，于是俯仰 90°、缩放 1 时和第十二场那张图完全重合 */
  const armY = 240 + 140 * s.ar;
  const axEnds = {
    xp: vw.to(W13(ARM.x, 0, 0)),
    xn: vw.to(W13(-ARM.x, 0, 0)),
    yp: vw.to(W13(0, armY, 0)),
    yn: vw.to(W13(0, -armY, 0)),
    zp: vw.to(W13(0, 0, ARM.z)),
  };
  const zOp = clamp01((90 - s.p13) / 22);

  const arrow = (from: { x: number; y: number }, to: { x: number; y: number }) => {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const L = Math.hypot(dx, dy) || 1;
    const ux = dx / L;
    const uy = dy / L;
    const b = { x: to.x - ux * 10, y: to.y - uy * 10 };
    return `M ${b.x - uy * 5} ${b.y + ux * 5} L ${to.x} ${to.y} L ${b.x + uy * 5} ${b.y - ux * 5}`;
  };

  /* 地球 */
  const wires = sphereWire(vw, { x: 0, y: 0, z: 0 }, R13, [-0.72, -0.36, 0, 0.36, 0.72]);

  /* 基准点：前半球亮、后半球很淡 */
  const stnPts = STATIONS.map((p) => ({ q: vw.to(p), front: vw.depth(p) > 0 }));

  /* 轨道：整条椭圆，切成"看过的那一段"与"还没走到的那一段" */
  const tNow = arcT(s.prog);
  /* 卫星自己可以停在别处（第十四场：轨道是"看完了"的，只有卫星还在走） */
  const tSat = arcT(satP ?? s.prog);
  const orbPts = (t0: number, t1: number, n = 160) => {
    const out: string[] = [];
    for (let i = 0; i <= n; i++) out.push(pt(vw.to(orbAt(t0 + ((t1 - t0) * i) / n))));
    return out.join(" ");
  };
  /* 深度：在地球的剪影里、又比球心远 —— 那一段被球挡住 */
  const inFront = (p: V3) => {
    const q = vw.to(p);
    const inside = Math.hypot(q.x - O.x, q.y - O.y) < Rpx * 0.995;
    return !inside || vw.depth(p) > 0;
  };
  /* 开放折线按前后切开（splitRuns 是给闭合的圈用的） */
  const runsOf = (pts: V3[]) => {
    const out: { pts: string; on: boolean }[] = [];
    let cur: string[] = [];
    let flag = pts.length ? inFront(pts[0]) : true;
    for (const p of pts) {
      const f = inFront(p);
      if (f !== flag && cur.length) {
        out.push({ pts: cur.join(" "), on: flag });
        cur = [];
        flag = f;
      }
      cur.push(pt(vw.to(p)));
    }
    if (cur.length) out.push({ pts: cur.join(" "), on: flag });
    return out;
  };
  const obsV: V3[] = [];
  if (s.prog > 0.002) {
    const n = Math.max(2, Math.round(140 * clamp01(s.prog)));
    for (let i = 0; i <= n; i++) obsV.push(orbAt(ARC.from + ((tNow - ARC.from) * i) / n));
  }
  const obsRuns = obsV.length ? runsOf(obsV) : [];
  /* 预测那一段：从卫星当前位置往前走，绕回起点 */
  const tEnd = ARC.from + 2 * Math.PI;
  const predRev = clamp01(s.pred * 1.7);
  const predV: V3[] = [];
  if (s.pred > 0.002) {
    const n = 150;
    for (let i = 0; i <= n; i++) predV.push(orbAt(tNow + ((tEnd - tNow) * predRev * i) / n));
  }
  const predRuns = predV.length ? runsOf(predV) : [];
  const solidPred = clamp01((s.pred - 0.52) / 0.48);

  /* 卫星 */
  const satPos = vw.to(orbAt(tSat));
  const satAhead = vw.to(orbAt(tSat + 0.06));
  const satRot = (Math.atan2(satAhead.y - satPos.y, satAhead.x - satPos.x) * 180) / Math.PI;

  const obsDots = s.prog > 0.002 ? OBS_T(13).filter((_, i) => s.prog >= i / 12 - 0.001) : [];
  const predDots = OBS_T(11).map((f, i) => tNow + ((tEnd - tNow) * (i + 1)) / 11).filter((t) => t <= tNow + (tEnd - tNow) * predRev);

  return (
    <>
      <svg width={1600} height={900} viewBox="0 0 1600 900" style={{ position: "absolute", inset: 0 }}>
        {/* 坐标轴：它们穿过地心，所以画在球面之下，只露出球外的部分 */}
        <g opacity={s.ax13}>
          <g stroke={C.ink} strokeOpacity={0.26} strokeWidth={1.3} strokeLinecap="round" fill="none">
            <line x1={axEnds.xn.x} y1={axEnds.xn.y} x2={axEnds.xp.x} y2={axEnds.xp.y} />
            <line x1={axEnds.yn.x} y1={axEnds.yn.y} x2={axEnds.yp.x} y2={axEnds.yp.y} />
          </g>
          {zOp > 0.004 && (
            <line opacity={zOp} x1={O.x} y1={O.y} x2={axEnds.zp.x} y2={axEnds.zp.y} stroke={C.ink} strokeOpacity={0.26} strokeWidth={1.3} />
          )}
        </g>

        {/* 轨道上被地球挡住的那几段 */}
        {dim > 0.004 && (
          <>
            {obsRuns
              .filter((r) => !r.on)
              .map((r, i) => (
                <polyline key={`ob${i}`} points={r.pts} fill="none" stroke={C.blue} strokeOpacity={0.3 * dim} strokeWidth={1.6} strokeLinejoin="round" />
              ))}
            {predRuns
              .filter((r) => !r.on)
              .map((r, i) => (
                <polyline key={`b${i}`} points={r.pts} fill="none" stroke={C.blue} strokeOpacity={0.3 * dim} strokeWidth={1.5} strokeLinejoin="round" />
              ))}
          </>
        )}

        {/* 地球：不透明的球，于是"在球后面"的东西真的看不见 */}
        <g opacity={s.eg}>
          <circle cx={O.x} cy={O.y} r={Rpx} fill={C.bg} />
          <circle cx={O.x} cy={O.y} r={Rpx} fill={C.ink} fillOpacity={0.05} stroke={C.ink} strokeOpacity={0.24} strokeWidth={1.7} />
        </g>

        {/* 观测到的那一段：更亮、更粗 */}
        {dim > 0.004 && (
          <>
            {obsRuns
              .filter((r) => r.on)
              .map((r, i) => (
                <polyline key={`of${i}`} points={r.pts} fill="none" stroke={C.blue} strokeOpacity={0.5 * clamp01(s.prog * 3) * dim} strokeWidth={1.8} strokeLinejoin="round" />
              ))}
            {obsDots.map((t, i) => {
              if (!inFront(orbAt(t))) return null;
              const p = vw.to(orbAt(t));
              return <circle key={i} cx={p.x.toFixed(1)} cy={p.y.toFixed(1)} r={3} fill={C.blue} opacity={0.9 * dim} />;
            })}
          </>
        )}

        {/* 预测：虚线点，随后补成整条椭圆 */}
        {s.pred > 0.002 && dim > 0.004 && (
          <>
            {predRuns
              .filter((r) => r.on)
              .map((r, i) => (
                <polyline
                  key={`p${i}`}
                  points={r.pts}
                  fill="none"
                  stroke={C.blue}
                  strokeOpacity={((0.55 * (1 - solidPred) + 0.34 * solidPred) * dim).toFixed(3)}
                  strokeWidth={1 - solidPred < 0.5 ? 2 : 1.5}
                  strokeDasharray={solidPred > 0.5 ? undefined : "1 7"}
                  strokeLinecap="round"
                />
              ))}
            {predDots.map((t, i) => {
              const p = vw.to(orbAt(t));
              if (!inFront(orbAt(t))) return null;
              return <circle key={i} cx={p.x.toFixed(1)} cy={p.y.toFixed(1)} r={3} fill="none" stroke={C.blue} strokeOpacity={0.5 * dim} strokeWidth={1.3} />;
            })}
          </>
        )}

        {/* 卫星 */}
        {s.satO > 0.004 && (
          <g opacity={s.satO} transform={`translate(${satPos.x.toFixed(1)} ${satPos.y.toFixed(1)}) rotate(${satRot.toFixed(1)}) scale(0.85)`}>
            <rect x={-27} y={-7} width={17} height={14} rx={1.5} fill={C.blue} opacity={0.32} />
            <rect x={10} y={-7} width={17} height={14} rx={1.5} fill={C.blue} opacity={0.32} />
            <line x1={-9} y1={0} x2={-5} y2={0} stroke={C.blue} strokeWidth={1.4} />
            <line x1={5} y1={0} x2={9} y2={0} stroke={C.blue} strokeWidth={1.4} />
            <rect x={-6} y={-7} width={12} height={14} rx={2} fill={C.blue} />
            <line x1={0} y1={-7} x2={0} y2={-15} stroke={C.blue} strokeWidth={1.4} strokeLinecap="round" />
            <circle cx={0} cy={-16.5} r={2.2} fill={C.blue} />
          </g>
        )}

        {/* 地球上的纬线与基准点（只画朝向观众的那一半） */}
        <g opacity={s.eg}>
          {wires
            .filter((w) => w.on)
            .map((w, i) => (
              <polyline key={`w${i}`} points={w.pts} fill="none" stroke={C.ink} strokeOpacity={0.17} strokeWidth={1} strokeLinejoin="round" />
            ))}
        </g>
        {stnPts.map((p, i) =>
          s.stn13 * 1.6 - (i / stnPts.length) * 0.6 < 0.004 || !p.front ? null : (
            <circle
              key={i}
              cx={p.q.x.toFixed(1)}
              cy={p.q.y.toFixed(1)}
              r={2.4}
              fill={C.blue}
              opacity={clamp01(s.stn13 * 1.6 - (i / stnPts.length) * 0.6) * 0.62}
            />
          ),
        )}

        {/* 轴的箭头与标注：永远在最上面 */}
        <g opacity={s.ax13}>
          <path d={arrow(axEnds.xn, axEnds.xp)} fill="none" stroke={C.ink} strokeOpacity={0.3} strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" />
          <path d={arrow(axEnds.yn, axEnds.yp)} fill="none" stroke={C.ink} strokeOpacity={0.3} strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" />
          <text x={axEnds.xp.x + 14} y={axEnds.xp.y + 6} fontFamily={F.mono} fontSize={17} fontStyle="italic" fill={C.ink2}>
            x
          </text>
          <text x={axEnds.yp.x + 12} y={axEnds.yp.y - 8} fontFamily={F.mono} fontSize={17} fontStyle="italic" fill={C.ink2}>
            y
          </text>
          {zOp > 0.004 && (
            <g opacity={zOp}>
              <path d={arrow(O, axEnds.zp)} fill="none" stroke={C.ink} strokeOpacity={0.3} strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" />
              <text x={axEnds.zp.x - 22} y={axEnds.zp.y + 4} fontFamily={F.mono} fontSize={17} fontStyle="italic" fill={C.ink2}>
                z
              </text>
            </g>
          )}
        </g>
      </svg>

      {/* 那条长而复杂的公式：Bahnparameter 写全了就是这样 */}
      {s.fml13 > 0.004 && s.comp < 0.999 && (
        <div
          style={{
            position: "absolute",
            left: 1016,
            top: 232,
            opacity: s.fml13,
            transform: `translateY(${(1 - s.fml13) * 8}px) scale(${1 - 0.86 * s.comp})`,
            transformOrigin: "0% 50%",
            fontFamily: F.mono,
            fontSize: 15.5,
            lineHeight: 1.95,
            color: C.ink2,
            whiteSpace: "pre",
            letterSpacing: "-0.01em",
          }}
        >
          <div style={{ fontFamily: F.sans, fontSize: 11, letterSpacing: "0.13em", color: C.ink3, marginBottom: 10 }}>
            BAHNPARAMETER · a e i Ω ω
          </div>
          {"r(ν) = a(1−e²)/(1+e·cos ν) ·\n"}
          {"  ( cos Ω·cos(ω+ν) − sin Ω·sin(ω+ν)·cos i ,\n"}
          {"    sin Ω·cos(ω+ν) + cos Ω·sin(ω+ν)·cos i ,\n"}
          {"    sin(ω+ν)·sin i )"}
        </div>
      )}
      {s.comp > 0.004 && (
        <div
          style={{
            position: "absolute",
            left: 1016,
            top: 298,
            opacity: s.comp,
            fontFamily: F.mono,
            fontSize: 46,
            fontStyle: "italic",
            color: C.ink,
            whiteSpace: "nowrap",
          }}
        >
          f(t)
        </div>
      )}

      {/* 字幕 */}
      {[
        { t: "Ein absolutes Koordinatensystem.", o: s.capC1 },
        { t: "Bodenstationen mit bekannten Positionen.", o: s.capC2 },
        { t: "Sie beobachten — über längere Zeit.", o: s.capC3 },
        { t: "Die Bahn in Bahnparametern.", o: s.capC4 },
        { t: "Die Bahn lässt sich vorausberechnen.", o: s.capC5 },
        { t: "Position = f(t).", o: s.capC6 },
      ].map((c) =>
        c.o < 0.004 ? null : (
          <div
            key={c.t}
            style={{
              position: "absolute",
              left: 122,
              top: 690,
              opacity: c.o,
              transform: `translateY(${(1 - c.o) * 10}px)`,
              fontFamily: F.sans,
              fontSize: 40,
              fontWeight: 500,
              letterSpacing: "-0.02em",
              color: C.ink,
              whiteSpace: "nowrap",
            }}
          >
            {c.t}
          </div>
        ),
      )}
    </>
  );
}
