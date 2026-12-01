import { C, F } from "../tokens";
import type { Pt } from "../geometry";

/**
 * 四座地面基站共用的图标：塔 + 碟形天线 + 一个固定位置点。
 *
 * 第十场用 k = 1.15，第十三场右侧的回放用更小的 k；碟面角度由调用方
 * 按卫星方向算好传进来。`letter` 只在第十场显示（和右上角数据组对应）。
 */
export function GroundStation({
  p,
  o,
  k = 1,
  dish = -14,
  letter,
}: {
  p: Pt;
  o: number;
  k?: number;
  dish?: number;
  letter?: string;
}) {
  if (o < 0.004) return null;
  return (
    <g opacity={o} transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${k})`}>
      {/* 底座 */}
      <line x1={-20} y1={0} x2={20} y2={0} stroke={C.blue} strokeOpacity={0.75} strokeWidth={2} strokeLinecap="round" />
      {/* 两条腿 */}
      <path
        d="M -14 0 L -6 -40 L 6 -40 L 14 0"
        fill="none"
        stroke={C.blue}
        strokeOpacity={0.62}
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
      {/* 交叉斜撑 */}
      <path
        d="M -12.3 -10 L 8.5 -21 M 11.8 -10 L -9.8 -21 M -9.8 -21 L 6.9 -32 M 8.5 -21 L -6.8 -32 M -6.8 -32 L 3.7 -39.5 M 5.4 -32 L -3.7 -39.5"
        fill="none"
        stroke={C.blue}
        strokeOpacity={0.3}
        strokeWidth={1.1}
      />
      {/* 塔顶平台，再一截支架托住碟子 */}
      <line x1={-7.5} y1={-40} x2={7.5} y2={-40} stroke={C.blue} strokeOpacity={0.62} strokeWidth={1.6} />
      <line x1={0} y1={-40} x2={0} y2={-47} stroke={C.blue} strokeOpacity={0.5} strokeWidth={1.3} />
      {/* 碟形天线：碗口朝上，按各自的角度对着卫星 */}
      <g transform={`translate(0 -66) rotate(${dish.toFixed(1)})`}>
        <path
          d="M -18 0 Q 0 25 18 0 Z"
          fill={C.blue}
          fillOpacity={0.16}
          stroke={C.blue}
          strokeOpacity={0.8}
          strokeWidth={1.6}
          strokeLinejoin="round"
        />
        <line x1={0} y1={0} x2={0} y2={-15} stroke={C.blue} strokeOpacity={0.62} strokeWidth={1.3} />
        <circle cx={0} cy={-17.5} r={2.6} fill={C.blue} opacity={0.85} />
      </g>
      {/* 固定位置点：碟子的转轴。四条线就从这里出发 */}
      <circle cx={0} cy={-66} r={7.4} fill="none" stroke={C.blue} strokeOpacity={0.26} strokeWidth={1.1} />
      <circle cx={0} cy={-66} r={3.2} fill={C.blue} />
      {letter && (
        <text
          x={-25}
          y={-70}
          textAnchor="end"
          fontFamily={F.sans}
          fontSize={12.5}
          fontWeight={500}
          fill={C.blue}
          style={{ paintOrder: "stroke", stroke: C.bg, strokeWidth: 6, strokeLinejoin: "round" }}
        >
          {letter}
        </text>
      )}
    </g>
  );
}
