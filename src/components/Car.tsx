import { C } from "../tokens";

/** 第一幕那辆车。场景 7 会原样再用一次 —— 必须是同一个图形。 */
export function Car({ opacity = 1 }: { opacity?: number }) {
  return (
    <g opacity={opacity}>
      <path
        d="M -66 -10 L -66 -23 Q -66 -31 -57 -32 L -45 -33 Q -40 -33 -36 -36 L -21 -47 Q -17 -50 -11 -50 L 1 -50 Q 6 -50 10 -47 L 25 -35 Q 28 -32 34 -31 L 51 -29 Q 61 -28 64 -22 L 66 -21 L 66 -10 Z"
        fill={C.blue}
      />
      <path d="M -32 -34 L -20 -45 L -2 -45 L -2 -34 Z" fill={C.bg} opacity={0.34} />
      <path d="M 3 -34 L 3 -45 L 8 -45 L 21 -34 Z" fill={C.bg} opacity={0.34} />
      <circle cx={-40} cy={-10} r={10} fill={C.ink} />
      <circle cx={41} cy={-10} r={10} fill={C.ink} />
      <circle cx={-40} cy={-10} r={3.6} fill={C.bg} opacity={0.8} />
      <circle cx={41} cy={-10} r={3.6} fill={C.bg} opacity={0.8} />
    </g>
  );
}
