import { C, F } from "../tokens";
import type { Scene } from "../engine/steps";
import { useStage } from "../engine/useStage";
import { useClock, wavePoints } from "../components/EMWave";

/* ---------- 场景 2：电磁波、时间与光速 ---------- */

type S = {
  pen: number; // 那支"笔"
  penX: number;
  penY: number;
  amp: number; // 开始上下摆动（振幅）
  wave: number; // 波形向右铺开
  axis: number; // 振幅参考轴
  sender: number;
  receiver: number;
  guide: number; // A—B 的淡淡参考线
  bracket: number; // Δt 标注
  sLabel: number;
  word: number;
  sym: number;
  note: number;
  ideal: number;
};

const scene: Scene<S> = {
  id: "speed",
  title: "Wellen, Zeit, Licht",
  base: {
    pen: 1, penX: 800, penY: 450,
    amp: 0, wave: 0,
    axis: 0, sender: 0, receiver: 0, guide: 0,
    bracket: 0, sLabel: 0, word: 0, sym: 0, note: 0, ideal: 0,
  },
  steps: [
    {
      scene: 2,
      label: "画面正中只有一个点",
      speak: "Die Grundlage ist einfach.",
      dur: 700,
    },
    {
      scene: 2,
      label: "点移到左边端点",
      patch: { penX: 380, penY: 540 },
      dur: 950,
    },
    {
      scene: 2,
      label: "点开始上下振动 —— 这就是振幅",
      speak: "Ein Funksignal ist eine elektromagnetische Welle.",
      patch: { amp: 1, axis: 1, sender: 1, receiver: 1, guide: 1 },
      dur: 1100,
    },
    {
      scene: 2,
      label: "波从左向右传播",
      speak: "Sie breitet sich im Vakuum mit Lichtgeschwindigkeit aus.",
      patch: { wave: 1 },
      dur: 2400,
    },
    {
      scene: 2,
      label: "标出传播时间 Δt 与距离 s",
      speak: "Wenn wir wissen, wie lange sie unterwegs war …",
      patch: { bracket: 1, sLabel: 1 },
      dur: 850,
    },
    {
      scene: 2,
      label: "Entfernung = Geschwindigkeit × Zeit",
      patch: { word: 1 },
      dur: 850,
    },
    {
      scene: 2,
      label: "速度就是光速 c",
      speak: "… können wir die Entfernung berechnen.",
      patch: { sym: 1, note: 1 },
      dur: 900,
    },
    {
      scene: 2,
      label: "标明这是理想化模型",
      speak: "Für unser Gedankenexperiment nehmen wir ideale Bedingungen an.",
      patch: { ideal: 1 },
      dur: 650,
    },
  ],
};

const A = { x: 380, y: 540 };
const B = { x: 1220, y: 540 };
const SPAN = B.x - A.x;
const A0 = 18; // 振幅（像素）
const LAMBDA = 72;
const PERIOD = 1.9; // 秒

export function Speed({ step, replay }: { step: number; replay: number }) {
  const s = useStage(scene, step, replay);
  const clock = useClock();
  const phase = (clock / PERIOD) * 2 * Math.PI;

  const settled = s.penX <= 380.6;
  const len = SPAN * s.wave;
  const penX = s.penX + len;
  const penY = settled ? A.y + s.amp * A0 * Math.sin((2 * Math.PI * len) / LAMBDA - phase) : s.penY;
  const penOp = s.pen * (1 - Math.max(0, (s.wave - 0.9) / 0.1));

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <svg width={1600} height={900} viewBox="0 0 1600 900" style={{ position: "absolute", inset: 0 }}>
        {/* A—B 参考线 */}
        <line x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke={C.ink} strokeOpacity={0.13 * s.guide} strokeWidth={1.2} />

        {/* 振幅参考轴 */}
        <g opacity={s.axis} stroke={C.ink} strokeOpacity={0.16} strokeWidth={1}>
          <line x1={A.x} y1={A.y - A0 - 8} x2={A.x} y2={A.y + A0 + 8} />
          <line x1={A.x - 5} y1={A.y - A0 - 8} x2={A.x + 5} y2={A.y - A0 - 8} />
          <line x1={A.x - 5} y1={A.y + A0 + 8} x2={A.x + 5} y2={A.y + A0 + 8} />
        </g>

        {/* 电磁波 */}
        <polyline
          points={wavePoints({ x: A.x, y: A.y, len, amp: s.amp * A0, lambda: LAMBDA, phase })}
          fill="none"
          stroke={C.blue}
          strokeOpacity={0.62}
          strokeWidth={1.9}
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {/* 发送端 */}
        <g opacity={s.sender}>
          <circle cx={A.x} cy={A.y} r={10} fill="none" stroke={C.blue} strokeOpacity={0.3} strokeWidth={1.4} />
          <circle cx={A.x} cy={A.y} r={4} fill={C.blue} />
        </g>

        {/* 接收端 */}
        <g opacity={s.receiver}>
          <circle cx={B.x} cy={B.y} r={14} fill="none" stroke={C.orange} strokeOpacity={0.25} strokeWidth={1.2} />
          <circle cx={B.x} cy={B.y} r={6.5} fill={C.orange} />
        </g>

        {/* 画波的那支笔 */}
        <g opacity={penOp}>
          <circle cx={penX} cy={penY} r={18} fill={C.blue} opacity={0.1} />
          <circle cx={penX} cy={penY} r={7} fill={C.blue} />
        </g>

        {/* Δt：工程图里的尺寸标注 */}
        <g opacity={s.bracket} stroke={C.ink} strokeOpacity={0.3} strokeWidth={1.1}>
          <line x1={A.x} y1={A.y - 40} x2={A.x} y2={A.y - 72} />
          <line x1={B.x} y1={B.y - 40} x2={B.x} y2={B.y - 72} />
          <line x1={A.x} y1={A.y - 60} x2={B.x} y2={B.y - 60} />
        </g>
        <text x={800} y={A.y - 76} textAnchor="middle" fontFamily={F.mono} fontSize={20} fill={C.ink2} opacity={s.bracket}>
          Δt
        </text>
        <text
          x={800}
          y={A.y + 62}
          textAnchor="middle"
          fontFamily={F.mono}
          fontSize={24}
          fontStyle="italic"
          fill={C.ink}
          opacity={s.sLabel}
        >
          s
        </text>
      </svg>

      {/* 公式：先说话的形式，再写成符号 */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 226, textAlign: "center", color: C.ink }}>
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "baseline",
            gap: 13,
            fontSize: 30,
            letterSpacing: "-0.01em",
            opacity: s.word,
            transform: `translateY(${(1 - s.word) * 8}px)`,
          }}
        >
          <span>Entfernung</span>
          <span>=</span>
          <span>Geschwindigkeit</span>
          <span>×</span>
          <span>Zeit</span>
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "baseline",
            gap: 16,
            fontSize: 52,
            marginTop: 18,
            opacity: s.sym,
            transform: `translateY(${(1 - s.sym) * 8}px)`,
          }}
        >
          <span style={{ fontStyle: "italic" }}>s</span>
          <span>=</span>
          <span style={{ fontStyle: "italic" }}>c</span>
          <span>·</span>
          <span style={{ fontStyle: "italic" }}>Δt</span>
        </div>
        <div style={{ marginTop: 12, fontFamily: F.mono, fontSize: 16, color: C.ink2, opacity: s.note }}>
          {"c ≈ 300\u2009000 km/s"}
        </div>
      </div>

      {/* 右上角：和森林里同一个位置，标明这一步的模型前提 */}
      <div
        style={{
          position: "absolute",
          left: 1180,
          top: 86,
          opacity: s.ideal * 0.9,
          fontFamily: F.sans,
          fontSize: 10.5,
          letterSpacing: "0.13em",
          textTransform: "uppercase",
          color: C.ink3,
          whiteSpace: "nowrap",
        }}
      >
        Ideales Modell
      </div>
    </div>
  );
}

export { scene as speedScene };
