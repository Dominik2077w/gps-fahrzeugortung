import { C, F } from "../tokens";
import type { Scene } from "../engine/steps";
import { useStage } from "../engine/useStage";
import { CAR_T, roadAngle, roadPath, roadX, roadY } from "../road";
import { Car } from "../components/Car";

/* ---------- 场景 1：汽车怎么知道自己的位置？ ---------- */

type S = {
  road: number;
  car: number;
  carOp: number;
  inset: number;
  chrome: number;
  dim: number;
  question: number;
};

const scene: Scene<S> = {
  id: "intro",
  title: "Einleitung",
  base: { road: 0, car: 0.12, carOp: 0, inset: 0, chrome: 0, dim: 1, question: 0 },
  steps: [
    {
      scene: 1,
      label: "道路画出，汽车驶入画面",
      speak: "Wir sitzen im Auto und benutzen die Navigation.",
      patch: { road: 1, carOp: 1 },
      dur: 1100,
    },
    {
      scene: 1,
      label: "汽车行驶；导航地图在角落出现",
      speak: "Auf der Karte sehen wir, wo wir sind.",
      patch: { car: CAR_T, inset: 1, chrome: 1 },
      dur: 2300,
    },
    {
      scene: 1,
      label: "地图简化，只留路线与位置点",
      speak: "Doch woher weiß das Auto eigentlich, wo es ist?",
      patch: { chrome: 0 },
      dur: 900,
    },
    {
      scene: 1,
      label: "其余压暗，问题升起",
      patch: { inset: 0, dim: 0.3, question: 1 },
      dur: 1150,
    },
  ],
};

// 小地图：同一条路的缩小镜像
const M = { x: 1080, y: 628, w: 420, h: 236 };
const mapPt = (t: number) => ({
  x: M.x + 30 + t * 360,
  y: M.y + 118 + (roadY(t) - 590) * 1.5,
});
const mapLine = (from: number, to: number) =>
  Array.from({ length: 41 }, (_, i) => {
    const p = mapPt(from + (i / 40) * (to - from));
    return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
  }).join(" ");

export function Intro({ step, replay }: { step: number; replay: number }) {
  const s = useStage(scene, step, replay);
  const cx = roadX(s.car);
  const cy = roadY(s.car);
  const mp = mapPt(s.car);

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <svg width={1600} height={900} viewBox="0 0 1600 900" style={{ position: "absolute", inset: 0 }}>
        {/* 道路 */}
        <path
          d={roadPath()}
          fill="none"
          stroke={C.ink}
          strokeOpacity={0.24 * s.dim}
          strokeWidth={1.6}
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - s.road}
        />

        {/* 车 */}
        <g
          opacity={s.carOp * s.dim}
          transform={`translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${roadAngle(s.car).toFixed(2)}) scale(1.25)`}
        >
          <Car />
        </g>

        {/* 导航小地图 */}
        <g opacity={s.inset}>
          <clipPath id="mapclip">
            <rect x={M.x} y={M.y} width={M.w} height={M.h} rx={12} />
          </clipPath>
          <rect
            x={M.x}
            y={M.y}
            width={M.w}
            height={M.h}
            rx={12}
            fill="#FFFFFF"
            fillOpacity={0.55}
            stroke={C.ink}
            strokeOpacity={0.11}
            strokeWidth={1.2}
          />
          <g opacity={s.chrome * 0.55}>
            {[1, 2, 3].map((i) => (
              <line
                key={`h${i}`}
                x1={M.x + 16}
                x2={M.x + M.w - 16}
                y1={M.y + (M.h / 4) * i}
                y2={M.y + (M.h / 4) * i}
                stroke={C.ink}
                strokeOpacity={0.09}
                strokeWidth={1}
              />
            ))}
            {[1, 2, 3, 4, 5].map((i) => (
              <line
                key={`v${i}`}
                y1={M.y + 16}
                y2={M.y + M.h - 16}
                x1={M.x + (M.w / 6) * i}
                x2={M.x + (M.w / 6) * i}
                stroke={C.ink}
                strokeOpacity={0.09}
                strokeWidth={1}
              />
            ))}
          </g>
          <g clipPath="url(#mapclip)">
            <polyline points={mapLine(0, 1)} fill="none" stroke={C.ink} strokeOpacity={0.1} strokeWidth={2} strokeLinecap="round" />
            <polyline
              points={mapLine(0, Math.max(0.001, s.car))}
              fill="none"
              stroke={C.ink}
              strokeOpacity={0.34}
              strokeWidth={2}
              strokeLinecap="round"
            />
            <g transform={`translate(${mp.x.toFixed(1)} ${mp.y.toFixed(1)})`}>
              <circle r={14} fill={C.orange} opacity={0.1} />
              <circle r={5.5} fill={C.orange} />
            </g>
          </g>
        </g>
      </svg>

      {/* 大字问题 */}
      <div
        style={{
          position: "absolute",
          left: 122,
          top: 196,
          opacity: s.question,
          transform: `translateY(${(1 - s.question) * 16}px)`,
          color: C.ink,
          fontSize: 76,
          lineHeight: 1.14,
          fontWeight: 500,
          letterSpacing: "-0.035em",
          fontFamily: F.sans,
        }}
      >
        <div>Woher weiß das Auto,</div>
        <div>wo&nbsp;es ist?</div>
      </div>
    </div>
  );
}

export { scene as introScene };
