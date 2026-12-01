import { Fragment } from "react";
import { C, F } from "../tokens";
import type { Scene } from "../engine/steps";
import { useStage } from "../engine/useStage";
import { circleIntersect, dist, type Pt } from "../geometry";
import { useOneShot } from "../engine/tween";
import { useClock, wavePoints } from "../components/EMWave";
import { Car } from "../components/Car";
import { Satellite, SatLabel, StationMark } from "../components/Satellite";
import { CAR_POS, groundPath, roadAngle, roadPath } from "../road";

/* ---------- 第二幕：黑森林（场景 3–6）、世界切片（场景 7） ---------- */

type S = {
  map: number;
  title: number;
  rx: number;
  assume: number;
  rowA: number;
  rowB: number;
  rowC: number;
  hlA: number;
  hlB: number;
  hlC: number;
  dA: number;
  dB: number;
  dC: number;
  flyA: number;
  flyB: number;
  flyC: number;
  waveA: number;
  waveB: number;
  waveC: number;
  flatA: number;
  flatB: number;
  flatC: number;
  arcA: number;
  arcB: number;
  arcC: number;
  dots: number;
  link: number;
  resolve: number;
  chosen: number;
  cap0: number;
  cap1: number;
  // 场景 7
  tex: number; // 森林肌理
  slice: number; // 地形切面
  car: number;
  rise: number; // 基站升空成卫星
  legend: number;
  principle: number;
};

// —— 几何：两段距离先定，交点由程序算出，绝不用手摆 ——
const A: Pt = { x: 560, y: 320 };
const B: Pt = { x: 980, y: 480 };
const rA = 290;
const rB = 300;
const [i1, i2] = circleIntersect(A, rA, B, rB);
const P = i1.y > i2.y ? i1 : i2;
const Q = i1.y > i2.y ? i2 : i1;
const Cst: Pt = { x: 900, y: 690 };
const rC = dist(Cst, P);

const S_ = 0.82;
const CX = 800;
const CY = 450;
const proj = (p: Pt): Pt => ({ x: CX + (p.x - CX) * S_, y: CY + (p.y - CY) * S_ });
const cam = `translate(${CX} ${CY}) scale(${S_}) translate(${-CX} ${-CY})`;
const Pp = proj(P);

// 场景 7：三颗卫星在天上的落点（屏幕坐标）
const SKY = [
  { x: 358, y: 300 },
  { x: 1042, y: 342 },
  { x: 748, y: 204 },
];

// 右上那张表
const T = {
  iconX: 1082,
  iconY: 199,
  braceX: 1118,
  left: 1142,
  colW: [108, 92, 132],
  colGap: 10,
  headerTop: 92,
  headerH: 32,
  rowH: 50,
};
const COL_X = [T.left, T.left + T.colW[0] + T.colGap, T.left + T.colW[0] + T.colW[1] + T.colGap * 2];
const ROW_Y = [0, 1, 2].map((i) => T.headerTop + T.headerH + T.rowH * i + T.rowH / 2);
const TABLE_W = T.colW[0] + T.colW[1] + T.colW[2] + T.colGap * 2;

const WAVE_LAMBDA = 68;
const WAVE_AMP = 20;

const riseT = (x: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

const scene: Scene<S> = {
  id: "forest",
  title: "Im Schwarzwald",
  base: {
    map: 0, title: 0, rx: 0, assume: 0,
    rowA: 0, rowB: 0, rowC: 0,
    hlA: 0, hlB: 0, hlC: 0,
    dA: 0, dB: 0, dC: 0,
    flyA: 0, flyB: 0, flyC: 0,
    waveA: 0, waveB: 0, waveC: 0,
    flatA: 0, flatB: 0, flatC: 0,
    arcA: 0, arcB: 0, arcC: 0,
    dots: 0, link: 0, resolve: 0, chosen: 0,
    cap0: 0, cap1: 0,
    tex: 1, slice: 0, car: 0, rise: 0, legend: 0, principle: 0,
  },
  steps: [
    {
      scene: 3,
      label: "黑森林地图展开",
      speak: "Stellen wir uns vor: Ich habe mich im Schwarzwald verlaufen.",
      patch: { map: 1, title: 1 },
      dur: 1100,
    },
    {
      scene: 3,
      label: "手里有一张地图、一台接收器",
      speak: "Ich habe eine Karte und ein Gerät, das Funksignale von festen Stationen empfangen kann.",
      patch: { rx: 1, assume: 1 },
      dur: 900,
    },
    {
      scene: 4,
      label: "第一台基站：收到位置与时间差",
      speak: "Die erste Station sendet ihre Position und ihre Sendezeit.",
      patch: { rowA: 1, hlA: 1, title: 0 },
      dur: 950,
    },
    {
      scene: 4,
      label: "时间差 × 光速 = 距离 d₁",
      speak: "Aus der Zeitdifferenz und der Lichtgeschwindigkeit bekomme ich die Entfernung.",
      patch: { dA: 1 },
      dur: 850,
    },
    {
      scene: 4,
      label: "位置数据飞向地图：站 A 落到图上",
      speak: "Diese Position trage ich auf der Karte ein.",
      patch: { flyA: 1, hlA: 0 },
      dur: 1150,
    },
    {
      scene: 4,
      label: "距离放开：一段电磁波传出去",
      speak: "Die Entfernung ist der Radius um die Station.",
      patch: { waveA: 1 },
      dur: 1600,
    },
    {
      scene: 4,
      label: "波形收拢成一条半径",
      patch: { flatA: 1 },
      dur: 700,
    },
    {
      scene: 4,
      label: "以 A 为圆心画出第一个圆",
      speak: "Auf der Karte zeichne ich einen Kreis um die Station.",
      patch: { arcA: 1 },
      dur: 1250,
    },
    {
      scene: 4,
      label: "圆周上的候选点：我在圆上某处",
      speak: "Ich weiß jetzt: Ich bin irgendwo auf diesem Kreis. Aber wo genau?",
      patch: { dots: 1, cap0: 1 },
      dur: 900,
    },
    {
      scene: 5,
      label: "第二台基站的数据",
      speak: "Jetzt empfange ich das Signal einer zweiten Station.",
      patch: { rowB: 1, hlB: 1, dots: 0 },
      dur: 950,
    },
    {
      scene: 5,
      label: "距离 d₂",
      patch: { dB: 1 },
      dur: 850,
    },
    {
      scene: 5,
      label: "站 B 落到图上",
      patch: { flyB: 1, hlB: 0 },
      dur: 1150,
    },
    {
      scene: 5,
      label: "第二个波传出去",
      patch: { waveB: 1 },
      dur: 1600,
    },
    {
      scene: 5,
      label: "收拢成第二条半径",
      patch: { flatB: 1 },
      dur: 700,
    },
    {
      scene: 5,
      label: "第二个圆画出",
      patch: { arcB: 1 },
      dur: 1250,
    },
    {
      scene: 5,
      label: "两圆交出两个候选位置",
      speak: "Die beiden Kreise schneiden sich an zwei Punkten. Meine Position ist einer dieser beiden Punkte.",
      patch: { link: 1, cap0: 0, cap1: 1 },
      dur: 950,
    },
    {
      scene: 6,
      label: "第三台基站的数据",
      speak: "Mit einer dritten Station zeichne ich einen weiteren Kreis.",
      patch: { rowC: 1, hlC: 1 },
      dur: 950,
    },
    {
      scene: 6,
      label: "距离 d₃",
      patch: { dC: 1 },
      dur: 850,
    },
    {
      scene: 6,
      label: "站 C 落到图上",
      patch: { flyC: 1, hlC: 0 },
      dur: 1150,
    },
    {
      scene: 6,
      label: "第三个波传出去",
      patch: { waveC: 1 },
      dur: 1600,
    },
    {
      scene: 6,
      label: "收拢成第三条半径",
      patch: { flatC: 1 },
      dur: 700,
    },
    {
      scene: 6,
      label: "第三个圆画出，恰好只过一个候选点",
      speak: "Jetzt bleibt nur eine gemeinsame Position.",
      patch: { arcC: 1 },
      dur: 1250,
    },
    {
      scene: 6,
      label: "另一个候选淡出，我的位置点亮",
      speak: "Hier bin ich.",
      patch: { resolve: 1, chosen: 1, cap1: 0 },
      dur: 1150,
    },
    // —— 场景 7：同一个原理 ——
    {
      scene: 7,
      label: "「我」变回第一幕那辆车",
      speak: "Bei der Satellitennavigation verwenden wir dieselbe Grundidee.",
      patch: { car: 1, principle: 1 },
      dur: 950,
    },
    {
      scene: 7,
      label: "三座站升上天空，变成卫星；圆跟着圆心走，始终穿过车",
      speak: "Anstelle der Stationen helfen uns Satelliten.",
      patch: { rise: 1 },
      dur: 2100,
    },
    {
      scene: 7,
      label: "森林淡出，世界切片淡入",
      patch: { slice: 1, tex: 0, assume: 0 },
      dur: 1400,
    },
    {
      scene: 7,
      label: "同一句话：Stationen → Satelliten，Person → Fahrzeug",
      speak: "Und statt meiner Position im Wald wollen wir die Position des Fahrzeugs bestimmen.",
      patch: { legend: 1 },
      dur: 800,
    },
  ],
};

const dotAngles = [20, 80, 140, 200, 245, 285, 330, 355];

function Brace({ x, y0, h, o }: { x: number; y0: number; h: number; o: number }) {
  const y1 = y0 + h;
  const m = y0 + h / 2;
  const c = Math.min(16, h * 0.24);
  return (
    <path
      d={`M ${x + 10} ${y0} C ${x + 2} ${y0}, ${x + 2} ${y0 + c * 0.6}, ${x + 2} ${y0 + c}
          L ${x + 2} ${m - c * 0.7}
          C ${x + 2} ${m - c * 0.25}, ${x - 2} ${m}, ${x - 8} ${m}
          C ${x - 2} ${m}, ${x + 2} ${m + c * 0.25}, ${x + 2} ${m + c * 0.7}
          L ${x + 2} ${y1 - c}
          C ${x + 2} ${y1 - c * 0.6}, ${x + 2} ${y1}, ${x + 10} ${y1}`}
      fill="none"
      stroke={C.ink}
      strokeOpacity={0.46 * o}
      strokeWidth={1.5}
      strokeLinecap="round"
    />
  );
}

/** 从表格单元飞向地图点的那条弧 */
function flyCurve(from: Pt, to: Pt, t: number) {
  const c = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 - 120 };
  const q = (u: number) => {
    const v = 1 - u;
    return {
      x: v * v * from.x + 2 * v * u * c.x + u * u * to.x,
      y: v * v * from.y + 2 * v * u * c.y + u * u * to.y,
    };
  };
  const pts: string[] = [];
  const n = 26;
  for (let i = 0; i <= n; i++) {
    const p = q((t * i) / n);
    pts.push(`${p.x.toFixed(1)},${p.y.toFixed(1)}`);
  }
  return { trail: pts.join(" "), head: q(t) };
}

export function Forest({ step, replay }: { step: number; replay: number }) {
  const s = useStage(scene, step, replay);
  const pulse = useOneShot(step, 1400);
  const clock = useClock();
  const phase = ((clock / 1.9) * 2 * Math.PI) % (2 * Math.PI);
  const mapScale = 0.975 + 0.025 * s.map;

  const waves = [
    { p: A, r: rA, w: s.waveA, f: s.flatA },
    { p: B, r: rB, w: s.waveB, f: s.flatB },
    { p: Cst, r: rC, w: s.waveC, f: s.flatC },
  ];

  const rows = [
    { k: "A", row: s.rowA, hl: s.hlA, d: s.dA, fly: s.flyA, wave: s.waveA, at: A, idx: "₁" },
    { k: "B", row: s.rowB, hl: s.hlB, d: s.dB, fly: s.flyB, wave: s.waveB, at: B, idx: "₂" },
    { k: "C", row: s.rowC, hl: s.hlC, d: s.dC, fly: s.flyC, wave: s.waveC, at: Cst, idx: "₃" },
  ];

  // 基站 → 卫星：同一批点，屏幕坐标插值；每个圆跟着圆心走，半径永远等于到车的距离
  const sats = [A, B, Cst].map((base, i) => {
    const p0 = proj(base);
    const p1 = SKY[i];
    const p = { x: p0.x + (p1.x - p0.x) * s.rise, y: p0.y + (p1.y - p0.y) * s.rise };
    return { p, base: p0, r: dist(p, CAR_POS) };
  });

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <svg width={1600} height={900} viewBox="0 0 1600 900" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <pattern id="dotgrid" width="44" height="44" patternUnits="userSpaceOnUse">
            <circle cx="22" cy="22" r="1.15" fill={C.ink} opacity={0.19} />
          </pattern>
        </defs>

        {/* 世界切片：地面 */}
        <g opacity={s.slice}>
          <path d={groundPath()} fill={C.ink} fillOpacity={0.045} stroke="none" />
          <path d={roadPath()} fill="none" stroke={C.ink} strokeOpacity={0.22} strokeWidth={1.6} strokeLinecap="round" />
        </g>

        {/* 森林肌理 */}
        <g transform={`translate(${CX} ${CY}) scale(${mapScale}) translate(${-CX} ${-CY})`} opacity={s.map * s.tex}>
          <rect x={-200} y={-200} width={2000} height={1300} fill="url(#dotgrid)" />
          <path
            d="M -40 236 C 140 262 214 402 300 470 C 392 542 430 700 560 762 C 690 824 812 846 980 852"
            fill="none"
            stroke={C.ink}
            strokeOpacity={0.3}
            strokeWidth={1.6}
            strokeDasharray="7 9"
            strokeLinecap="round"
          />
          <g fill={C.ink} opacity={0.2}>
            {[
              [232, 168, 9], [140, 620, 7], [352, 792, 8], [1408, 236, 8],
              [1332, 726, 7], [1010, 848, 8], [900, 96, 6], [1462, 500, 6],
              [186, 372, 6], [286, 622, 5], [1250, 132, 6], [1178, 612, 5],
              [770, 132, 5], [1420, 792, 6], [84, 470, 5], [620, 878, 5],
            ].map(([x, y, h], i) => (
              <path key={i} d={`M ${x} ${y - h * 2.9} L ${x + h * 0.62} ${y} L ${x - h * 0.62} ${y} Z`} />
            ))}
          </g>
        </g>

        {/* 电磁波与半径 */}
        <g transform={cam} opacity={(1 - s.slice) * (1 - s.rise)}>
          {waves.map(({ p, r, w, f }, i) => {
            if (w <= 0.001) return null;
            return (
              <polyline
                key={i}
                points={wavePoints({ x: p.x, y: p.y, len: r * w, amp: WAVE_AMP * (1 - f), lambda: WAVE_LAMBDA, phase })}
                fill="none"
                stroke={C.blue}
                strokeOpacity={0.62 - 0.2 * f}
                strokeWidth={1.9 - 0.6 * f}
                strokeLinejoin="round"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            );
          })}
        </g>

        {/* 三个圆：圆心可以动，但永远穿过车 */}
        {sats.map(({ p, r }, i) => (
          <circle
            key={`c${i}`}
            cx={p.x.toFixed(1)}
            cy={p.y.toFixed(1)}
            r={r.toFixed(1)}
            fill="none"
            stroke={C.blue}
            strokeOpacity={0.62}
            strokeWidth={1.7}
            vectorEffect="non-scaling-stroke"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - [s.arcA, s.arcB, s.arcC][i]}
          />
        ))}

        {/* 候选点与已确定的位置（贴在地图上，跟着地图一起淡出） */}
        <g transform={cam}>
          <g opacity={s.dots}>
            {dotAngles.map((deg) => {
              const px = A.x + rA * Math.cos((deg * Math.PI) / 180);
              const py = A.y + rA * Math.sin((deg * Math.PI) / 180);
              return (
                <circle key={deg} cx={px} cy={py} r={4} fill="none" stroke={C.orange} strokeOpacity={0.5} strokeWidth={1.4} vectorEffect="non-scaling-stroke" />
              );
            })}
          </g>

          <line
            x1={P.x}
            y1={P.y}
            x2={Q.x}
            y2={Q.y}
            stroke={C.orange}
            strokeOpacity={0.38 * s.link * (1 - s.resolve) * (1 - s.car)}
            strokeWidth={1.3}
            strokeDasharray="3 7"
            vectorEffect="non-scaling-stroke"
          />

          <g opacity={s.link * (1 - s.resolve)}>
            <circle cx={Q.x} cy={Q.y} r={13} fill="none" stroke={C.orange} strokeOpacity={0.22} strokeWidth={1.2} vectorEffect="non-scaling-stroke" />
            <circle cx={Q.x} cy={Q.y} r={6.5} fill="none" stroke={C.orange} strokeWidth={2} vectorEffect="non-scaling-stroke" />
          </g>
          <g opacity={s.link * (1 - s.chosen) * (1 - s.car)}>
            <circle cx={P.x} cy={P.y} r={13} fill="none" stroke={C.orange} strokeOpacity={0.22} strokeWidth={1.2} vectorEffect="non-scaling-stroke" />
            <circle cx={P.x} cy={P.y} r={6.5} fill="none" stroke={C.orange} strokeWidth={2} vectorEffect="non-scaling-stroke" />
          </g>
          <g opacity={s.chosen * (1 - s.car)}>
            <circle
              cx={P.x}
              cy={P.y}
              r={9 + pulse * 30}
              fill="none"
              stroke={C.orange}
              strokeWidth={1.2}
              vectorEffect="non-scaling-stroke"
              opacity={(1 - pulse) * 0.65}
            />
            <circle cx={P.x} cy={P.y} r={8.5} fill={C.orange} />
          </g>
        </g>

        {/* 基站 → 卫星。底座和字母等数据飞到了才出现，一座站一座站地来 */}
        {sats.map(({ p }, i) => {
          const letter = ["A", "B", "C"][i];
          const fly = [s.flyA, s.flyB, s.flyC][i];
          const appear = Math.min(1, Math.max(0, (fly - 0.85) / 0.15));
          return (
            <g key={`s${i}`}>
              <StationMark p={p} o={appear * (1 - s.rise)} />
              <Satellite p={p} o={s.rise} />
              <SatLabel p={p} letter={letter} o={appear} />
            </g>
          );
        })}

        {/* 车 */}
        <g opacity={s.car} transform={`translate(${CAR_POS.x.toFixed(1)} ${CAR_POS.y.toFixed(1)}) rotate(${roadAngle(0.45035).toFixed(2)}) scale(1.25)`}>
          <Car />
        </g>
      </svg>

      {/* 左上：这一章是什么 */}
      <div
        style={{
          position: "absolute",
          left: 122,
          top: 92,
          opacity: s.title,
          transform: `translateY(${(1 - s.title) * 8}px)`,
          fontFamily: F.sans,
          fontSize: 34,
          fontWeight: 500,
          letterSpacing: "-0.02em",
          color: C.ink,
          whiteSpace: "nowrap",
        }}
      >
        Gedankenexperiment: Im Schwarzwald
      </div>

      {/* 右上：接收器 —— 花括号 —— 三行数据 */}
      <div style={{ position: "absolute", inset: 0, opacity: 1 - s.slice, pointerEvents: "none" }}>
        <div
          style={{
            position: "absolute",
            left: T.left,
            top: T.headerTop,
            width: TABLE_W,
            display: "grid",
            gridTemplateColumns: `${T.colW[0]}px ${T.colW[1]}px ${T.colW[2]}px`,
            columnGap: T.colGap,
            alignItems: "center",
            fontFamily: F.mono,
          }}
        >
          {[
            { t: "Position", caps: true },
            { t: "Δt", caps: true },
            { t: "d = c · Δt", caps: false },
          ].map((h) => (
            <div
              key={h.t}
              style={{
                height: T.headerH,
                display: "flex",
                alignItems: "center",
                opacity: s.rx * 0.9,
                fontFamily: F.sans,
                fontSize: 11.5,
                letterSpacing: h.caps ? "0.1em" : "0.02em",
                textTransform: h.caps ? "uppercase" : "none",
                color: C.ink2,
                whiteSpace: "nowrap",
              }}
            >
              {h.t}
            </div>
          ))}
          {rows.map((r) => (
            <Fragment key={r.k}>
              <div style={{ height: T.rowH, display: "flex", alignItems: "center", opacity: r.row }}>
                <span
                  style={{
                    fontFamily: F.mono,
                    fontSize: 17,
                    color: C.blue,
                    padding: "4px 12px",
                    marginLeft: -12,
                    borderRadius: 5,
                    background: `rgba(43,78,216,${0.13 * r.hl})`,
                  }}
                >
                  {r.k}
                </span>
              </div>
              <div style={{ height: T.rowH, display: "flex", alignItems: "center", opacity: r.row, fontFamily: F.mono, fontSize: 17, color: C.ink }}>
                Δt{r.idx}
              </div>
              <div style={{ height: T.rowH, display: "flex", alignItems: "center", opacity: r.d }}>
                <span
                  style={{
                    fontFamily: F.mono,
                    fontSize: 17,
                    color: C.ink,
                    padding: "4px 12px",
                    marginLeft: -12,
                    borderRadius: 5,
                    background: `rgba(43,78,216,${0.13 * r.d * (1 - r.wave)})`,
                  }}
                >
                  d{r.idx}
                </span>
              </div>
            </Fragment>
          ))}
        </div>
      </div>

      {/* 花括号 + 接收器 + 飞行数据 */}
      <svg
        width={1600}
        height={900}
        viewBox="0 0 1600 900"
        style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: 1 - s.slice }}
      >
        <g opacity={s.rx}>
          <g transform={`translate(${T.iconX} ${T.iconY})`}>
            <path d="M -11 -41 A 14 14 0 0 1 11 -41" fill="none" stroke={C.orange} strokeOpacity={0.45} strokeWidth={1.2} />
            <path d="M -18 -48 A 23 23 0 0 1 18 -48" fill="none" stroke={C.orange} strokeOpacity={0.22} strokeWidth={1.2} />
            <rect x={-16} y={-24} width={32} height={48} rx={7} fill="none" stroke={C.orange} strokeWidth={1.5} />
            <rect x={-10} y={-15} width={20} height={16} rx={2} fill={C.orange} opacity={0.18} />
            <line x1={0} y1={-24} x2={0} y2={-34} stroke={C.orange} strokeWidth={1.5} strokeLinecap="round" />
            <circle cx={0} cy={-35.5} r={2.2} fill={C.orange} />
            <circle cx={0} cy={10} r={2.6} fill="none" stroke={C.orange} strokeOpacity={0.5} strokeWidth={1.1} />
          </g>
        </g>

        <Brace
          x={T.braceX}
          y0={ROW_Y[0] - T.rowH / 2 + 3}
          h={T.rowH * Math.max(1, s.rowA + s.rowB + s.rowC) - 6}
          o={Math.max(s.rowA, s.rowB, s.rowC)}
        />

        {rows.map((r, i) => {
          if (r.fly <= 0.001 || r.fly >= 0.999) return null;
          const from = { x: COL_X[0] + 10, y: ROW_Y[i] };
          const to = proj(r.at);
          const { trail, head } = flyCurve(from, to, r.fly);
          const fade = 1 - riseT(r.fly, 0.85, 1);
          return (
            <g key={r.k}>
              <polyline points={trail} fill="none" stroke={C.blue} strokeOpacity={0.3 * fade} strokeWidth={1.2} strokeDasharray="4 6" />
              <circle cx={head.x} cy={head.y} r={13} fill={C.blue} opacity={0.12 * fade} />
              <circle cx={head.x} cy={head.y} r={4} fill={C.blue} opacity={fade} />
            </g>
          );
        })}

        {rows.map((r, i) => {
          if (r.wave <= 0.001 || r.wave >= 0.45) return null;
          const k = 1 - r.wave / 0.45;
          return (
            <circle
              key={r.k}
              cx={COL_X[2] + 16}
              cy={ROW_Y[i]}
              r={6 + (1 - k) * 44}
              fill="none"
              stroke={C.blue}
              strokeOpacity={0.5 * k}
              strokeWidth={1.4}
            />
          );
        })}
      </svg>

      {/* 左下角：贯穿整章的前提 */}
      <div
        style={{
          position: "absolute",
          left: 124,
          top: 840,
          opacity: s.assume * 0.85,
          fontFamily: F.sans,
          fontSize: 10.5,
          letterSpacing: "0.13em",
          textTransform: "uppercase",
          color: C.ink3,
          whiteSpace: "nowrap",
        }}
      >
        Synchronisierte Uhren · ideale Signale
      </div>

      {/* 底部说明 */}
      {[
        { t: "Wo auf dem Kreis?", v: s.cap0 },
        { t: "Zwei mögliche Positionen", v: s.cap1 },
      ].map((c) => (
        <div
          key={c.t}
          style={{
            position: "absolute",
            left: 122,
            top: 766,
            opacity: c.v,
            transform: `translateY(${(1 - c.v) * 10}px)`,
            fontFamily: F.sans,
            fontSize: 28,
            fontWeight: 500,
            letterSpacing: "-0.012em",
            color: C.ink,
            whiteSpace: "nowrap",
          }}
        >
          {c.t}
        </div>
      ))}

      {/* 场景 7：同一句话 */}
      <div
        style={{
          position: "absolute",
          left: 122,
          top: 700,
          opacity: s.principle,
          transform: `translateY(${(1 - s.principle) * 10}px)`,
          fontFamily: F.sans,
          fontSize: 40,
          fontWeight: 500,
          letterSpacing: "-0.02em",
          color: C.ink,
          whiteSpace: "nowrap",
        }}
      >
        Gleiches Prinzip
      </div>
      <div
        style={{
          position: "absolute",
          left: 124,
          top: 760,
          opacity: s.legend * 0.9,
          fontFamily: F.sans,
          fontSize: 11,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          color: C.ink3,
          whiteSpace: "nowrap",
          lineHeight: 1.9,
        }}
      >
        <div>Stationen → Satelliten</div>
        <div>Person → Fahrzeug</div>
      </div>

      {/* 位置标签 */}
      <svg width={1600} height={900} viewBox="0 0 1600 900" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <g opacity={s.chosen * (1 - s.car)}>
          <line x1={Pp.x} y1={Pp.y} x2={Pp.x + 34} y2={Pp.y + 26} stroke={C.orange} strokeOpacity={0.55} strokeWidth={1.2} />
          <circle cx={Pp.x + 34} cy={Pp.y + 26} r={2.4} fill={C.orange} />
          <text
            x={Pp.x + 44}
            y={Pp.y + 32}
            fontFamily={F.sans}
            fontSize={16}
            fontWeight={500}
            fill={C.orange}
            style={{ paintOrder: "stroke", stroke: C.bg, strokeWidth: 7, strokeLinejoin: "round" }}
          >
            Meine Position
          </text>
        </g>
      </svg>
    </div>
  );
}

export { scene as forestScene };
