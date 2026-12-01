import type { ReactNode } from "react";
import { C, F } from "../tokens";
import { AXIS, O12, ellipse, ellipsePath, foci, topVertex, type Ell } from "./ellipseLayout";

/* ---------- 第十二场：椭圆是一条数学曲线 ---------- */

export type EllipseS = {
  w12: number;
  el: number; // 从上一帧的位姿转到标准位置
  m2: number; // a、b 换成另一组数字
  ax: number; // 坐标轴
  fo: number; // 焦点 + a/b/c
  fml: number; // 公式
  note2: number; // 小字
  capB1: number;
  capB2: number;
  capB3: number;
};

const TICK = 5;

function Arrow({ x, y, dir }: { x: number; y: number; dir: "x" | "y" }) {
  const d =
    dir === "x" ? `M ${x - 9} ${y - 5} L ${x} ${y} L ${x - 9} ${y + 5}` : `M ${x - 5} ${y + 9} L ${x} ${y} L ${x + 5} ${y + 9}`;
  return <path d={d} fill="none" stroke={C.ink} strokeOpacity={0.3} strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" />;
}

function Frac({ top, bot }: { top: ReactNode; bot: ReactNode }) {
  return (
    <span style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", lineHeight: 1.08 }}>
      <span style={{ padding: "0 8px 4px" }}>{top}</span>
      <span style={{ alignSelf: "stretch", borderTop: `1.6px solid ${C.ink}`, opacity: 0.85 }} />
      <span style={{ padding: "4px 8px 0" }}>{bot}</span>
    </span>
  );
}

const V = ({ t }: { t: string }) => <span style={{ fontStyle: "italic" }}>{t}</span>;

export function EllipseView({ s }: { s: EllipseS }) {
  const e: Ell = ellipse(s.el, s.m2);
  const { f1, f2 } = foci(e);
  const T = topVertex(e);

  /* 直角三角形 O–F₁–上顶点：两条直角边是 c 与 b，斜边正好是 a */
  const hyp = { x: T.x - f1.x, y: T.y - f1.y };
  const hypLen = Math.hypot(hyp.x, hyp.y) || 1;
  const nrm = { x: -hyp.y / hypLen, y: hyp.x / hypLen };
  const aMid = { x: (f1.x + T.x) / 2 + nrm.x * 20, y: (f1.y + T.y) / 2 + nrm.y * 20 };
  const bMid = { x: e.cx + 16, y: (e.cy + T.y) / 2 + 6 };
  const cMid = { x: (e.cx + f1.x) / 2, y: e.cy + 24 };

  return (
    <>
      <svg width={1600} height={900} viewBox="0 0 1600 900" style={{ position: "absolute", inset: 0 }}>
        {/* 坐标轴 */}
        <g opacity={s.ax}>
          <line x1={AXIS.left} y1={O12.y} x2={AXIS.right} y2={O12.y} stroke={C.ink} strokeOpacity={0.26} strokeWidth={1.3} />
          <line x1={O12.x} y1={AXIS.bottom} x2={O12.x} y2={AXIS.top} stroke={C.ink} strokeOpacity={0.26} strokeWidth={1.3} />
          <Arrow x={AXIS.right} y={O12.y} dir="x" />
          <Arrow x={O12.x} y={AXIS.top} dir="y" />
          <text x={AXIS.right + 16} y={O12.y + 6} fontFamily={F.mono} fontSize={17} fontStyle="italic" fill={C.ink2}>
            x
          </text>
          <text x={O12.x + 14} y={AXIS.top + 4} fontFamily={F.mono} fontSize={17} fontStyle="italic" fill={C.ink2}>
            y
          </text>
          <text x={O12.x - 14} y={O12.y + 24} textAnchor="end" fontFamily={F.sans} fontSize={14} fill={C.ink3}>
            O
          </text>
        </g>

        {/* 椭圆本身（11.6 就在上一帧那个位姿上接管，所以第 64 拍没有"换一张图"） */}
        {s.w12 > 0.0005 && (
          <polyline
            points={ellipsePath(e)}
            fill="none"
            stroke={C.blue}
            strokeOpacity={0.92 * s.w12}
            strokeWidth={2.2}
            strokeLinejoin="round"
          />
        )}

        {/* 两个焦点 + 地球（在一个焦点上） */}
        <g opacity={s.fo}>
          {[f1, f2].map((p, i) => (
            <g key={i}>
              <line x1={p.x} y1={p.y - TICK} x2={p.x} y2={p.y + TICK} stroke={C.blue} strokeOpacity={0.6} strokeWidth={1.6} strokeLinecap="round" />
            </g>
          ))}
          <text x={f2.x} y={f2.y + 30} textAnchor="middle" fontFamily={F.sans} fontSize={14} fill={C.blue}>
            F₂
          </text>
          <text x={f1.x} y={f1.y + 30} textAnchor="middle" fontFamily={F.sans} fontSize={14} fill={C.blue}>
            F₁
          </text>
        </g>

        {/* 地球：一个小点，钉在一个焦点上 */}
        {s.el > 0.0005 && (
          <g opacity={Math.min(1, s.el * 3) * s.w12}>
            <circle cx={f1.x} cy={f1.y} r={10} fill="none" stroke={C.ink} strokeOpacity={0.25} strokeWidth={1.2} />
            <circle cx={f1.x} cy={f1.y} r={4.5} fill={C.ink} />
          </g>
        )}

        {/* a、b、c 的直角三角形：两条直角边，斜边 = a */}
        <g opacity={s.fo}>
          <g stroke={C.blue} strokeLinecap="round">
            <line x1={e.cx} y1={e.cy} x2={f1.x} y2={f1.y} strokeOpacity={0.75} strokeWidth={2.6} />
            <line x1={e.cx} y1={e.cy} x2={T.x} y2={T.y} strokeOpacity={0.75} strokeWidth={2.6} />
            <line x1={f1.x} y1={f1.y} x2={T.x} y2={T.y} strokeOpacity={0.5} strokeWidth={1.5} />
          </g>
          <text x={cMid.x} y={cMid.y} textAnchor="middle" fontFamily={F.mono} fontSize={17} fontStyle="italic" fill={C.blue}>
            c
          </text>
          <text x={bMid.x} y={bMid.y} fontFamily={F.mono} fontSize={17} fontStyle="italic" fill={C.blue}>
            b
          </text>
          <text x={aMid.x} y={aMid.y} textAnchor="middle" fontFamily={F.mono} fontSize={17} fontStyle="italic" fill={C.blue}>
            a
          </text>
          {/* 直角记号：c 与 b 是两条直角边，斜边正好是 a */}
          <path
            d={`M ${e.cx - 13} ${e.cy} L ${e.cx - 13} ${e.cy - 13} L ${e.cx} ${e.cy - 13}`}
            fill="none"
            stroke={C.blue}
            strokeOpacity={0.45}
            strokeWidth={1.2}
          />
        </g>
      </svg>

      {/* 公式 */}
      {s.fml > 0.004 && (
        <div
          style={{
            position: "absolute",
            left: 1116,
            top: 372,
            display: "flex",
            alignItems: "center",
            gap: 16,
            fontSize: 44,
            color: C.ink,
            opacity: s.fml,
            transform: `translateY(${(1 - s.fml) * 10}px)`,
          }}
        >
          <Frac top={<><V t="x" />²</>} bot={<><V t="a" />²</>} />
          <span>+</span>
          <Frac top={<><V t="y" />²</>} bot={<><V t="b" />²</>} />
          <span>=</span>
          <span>1</span>
        </div>
      )}

      {/* 说明这是示意图，不是轨道的真实比例 */}
      {s.note2 > 0.004 && (
        <div
          style={{
            position: "absolute",
            right: 122,
            top: 838,
            opacity: s.note2 * 0.9 * Math.min(1, Math.max(0, (s.el - 0.45) / 0.4)),
            fontFamily: F.sans,
            fontSize: 11,
            letterSpacing: "0.13em",
            textTransform: "uppercase",
            color: C.ink3,
            whiteSpace: "nowrap",
          }}
        >
          Schematisch · nicht maßstäblich
        </div>
      )}

      {/* 字幕 */}
      {[
        { t: "Die Erde steht in einem Brennpunkt.", o: s.capB1 },
        { t: "Eine Zeile beschreibt die ganze Bahn.", o: s.capB2 },
        { t: "Andere Zahlen — andere Bahn.", o: s.capB3 },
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
