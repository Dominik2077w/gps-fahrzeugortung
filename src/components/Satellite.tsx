import { C, F } from "../tokens";
import type { Pt } from "../geometry";

/**
 * 卫星图形：场景 7 从基站变出来的就是这个形状，第四章继续用同一个。
 * `thin` 用于放大的主角图标：把描边按缩放反算，线条仍保持原来的粗细。
 */
export function Satellite({
  p,
  o,
  k = 1,
  m,
  thin = false,
  detail = false,
}: {
  p: Pt;
  o: number;
  k?: number;
  m?: string;
  thin?: boolean;
  detail?: boolean;
}) {
  const sw = thin ? 1.4 / k : 1.4;
  return (
    <g opacity={o} transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})${m ? " " + m : ""} scale(${k})`}>
      <rect x={-27} y={-7} width={17} height={14} rx={1.5} fill={C.blue} opacity={0.32} />
      <rect x={10} y={-7} width={17} height={14} rx={1.5} fill={C.blue} opacity={0.32} />
      <line x1={-9} y1={0} x2={-5} y2={0} stroke={C.blue} strokeWidth={sw} />
      <line x1={5} y1={0} x2={9} y2={0} stroke={C.blue} strokeWidth={sw} />
      <rect x={-6} y={-7} width={12} height={14} rx={2} fill={C.blue} />
      <line x1={0} y1={-7} x2={0} y2={-15} stroke={C.blue} strokeWidth={sw} strokeLinecap="round" />
      <circle cx={0} cy={-16.5} r={2.2} fill={C.blue} />
      {detail && (
        <g fill="none" stroke={C.blue} strokeWidth={sw} strokeOpacity={0.55} strokeLinejoin="round">
          {/* 两块太阳能帆板的边框与栅格 */}
          <rect x={-27} y={-7} width={17} height={14} rx={1.5} />
          <rect x={10} y={-7} width={17} height={14} rx={1.5} />
          <path d="M -22.5 -7 V 7 M -16.5 -7 V 7 M 15.5 -7 V 7 M 21.5 -7 V 7" strokeOpacity={0.38} />
          <path d="M -27 -2.3 H -10 M -27 2.3 H -10 M 10 -2.3 H 27 M 10 2.3 H 27" strokeOpacity={0.38} />
          {/* 星体与内部细节 */}
          <rect x={-6} y={-7} width={12} height={14} rx={2} />
          <path d="M -6 -2.5 H 6" strokeOpacity={0.5} />
          <circle cx={-2.5} cy={2.3} r={0.9} fill={C.blue} stroke="none" opacity={0.6} />
          <circle cx={2.5} cy={2.3} r={0.9} fill={C.blue} stroke="none" opacity={0.6} />
          <path d="M -2.6 -11 H 2.6" strokeOpacity={0.4} />
        </g>
      )}
    </g>
  );
}

/** 地面上的基准点（升空之前是它） */
export function StationMark({ p, o }: { p: Pt; o: number }) {
  return (
    <g opacity={o}>
      <circle cx={p.x} cy={p.y} r={10} fill="none" stroke={C.blue} strokeOpacity={0.3} strokeWidth={1.4} />
      <circle cx={p.x} cy={p.y} r={3.6} fill={C.blue} />
    </g>
  );
}

/** 站和卫星共用同一个标号：位置不动，所以过渡时字母不会重影 */
export function SatLabel({ p, letter, o = 1, dy = 24 }: { p: Pt; letter: string; o?: number; dy?: number }) {
  return (
    <text
      x={p.x}
      y={p.y - dy}
      opacity={o}
      textAnchor="middle"
      fontFamily={F.sans}
      fontSize={15}
      fontWeight={500}
      fill={C.blue}
      style={{ paintOrder: "stroke", stroke: C.bg, strokeWidth: 6, strokeLinejoin: "round" }}
    >
      {letter}
    </text>
  );
}
