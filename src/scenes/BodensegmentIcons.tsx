import { C } from "../tokens";

/**
 * 三种地面设施的线条图标。
 * 全部画在 -100…100 的方框里，外面只负责给尺寸 —— 总览、移动中的图标和翻牌正面
 * 用的是同一个组件，所以设备不会在两步之间换一张图。
 */

const svgProps = (size: number) => ({
  width: size,
  height: size,
  viewBox: "-100 -100 200 200",
  fill: "none" as const,
  "aria-hidden": true,
  focusable: false as const,
  style: { display: "block", overflow: "visible" as const },
});

const line = { stroke: C.blue, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

/** 小型接收天线：塔架、碟面、从右上来的信号。 */
export function MonitorIcon({ size = 190 }: { size?: number }) {
  return (
    <svg {...svgProps(size)}>
      <g {...line}>
        {/* 地面与支腿 */}
        <path d="M -54 72 H 54" strokeOpacity={0.55} strokeWidth={2.4} />
        <path d="M -30 72 L -20 42 H 20 L 30 72" strokeOpacity={0.42} strokeWidth={1.8} />
        <path d="M -16 42 L -8 8 H 8 L 16 42" strokeOpacity={0.55} strokeWidth={1.8} />
        <path d="M -13 54 L 13 54 M -8 30 L 8 30" strokeOpacity={0.28} strokeWidth={1.2} />
        <line x1={0} y1={8} x2={0} y2={-6} strokeOpacity={0.55} strokeWidth={1.8} />

        {/* 碟面：碗口朝向卫星 */}
        <g transform="translate(0 -12) rotate(-12)">
          <path d="M -42 4 Q 0 38 42 4 Z" fill={C.blue} fillOpacity={0.1} strokeOpacity={0.82} strokeWidth={2.2} />
          <path d="M -42 4 Q 0 17 42 4" strokeOpacity={0.3} strokeWidth={1.2} />
          <line x1={0} y1={18} x2={0} y2={-30} strokeOpacity={0.58} strokeWidth={1.5} />
          <circle cx={0} cy={-34} r={3.4} fill={C.blue} stroke="none" opacity={0.9} />
          <circle cx={0} cy={4} r={4.5} fill={C.bg} strokeOpacity={0.62} strokeWidth={1.4} />
        </g>

        {/* 从右上角来的信号 */}
        <g strokeOpacity={0.5} strokeWidth={1.8}>
          <path d="M 55 -68 Q 69 -54 55 -40" />
          <path d="M 67 -78 Q 87 -58 67 -38" />
          <path d="M 48 -56 Q 56 -49 48 -42" strokeOpacity={0.3} strokeWidth={1.3} />
        </g>
        <circle cx={72} cy={-82} r={2.4} fill={C.blue} stroke="none" opacity={0.6} />
      </g>
    </svg>
  );
}

/** 控制中心：屏幕上的轨道、操作台和几个人机接口。 */
export function ControlIcon({ size = 190 }: { size?: number }) {
  return (
    <svg {...svgProps(size)}>
      <g {...line}>
        {/* 屏幕外框和支架 */}
        <rect x={-70} y={-76} width={140} height={88} rx={4} fill={C.blue} fillOpacity={0.035} strokeOpacity={0.8} strokeWidth={2.2} />
        <rect x={-63} y={-69} width={126} height={74} rx={2} strokeOpacity={0.24} strokeWidth={1.2} />
        <line x1={0} y1={12} x2={0} y2={30} strokeOpacity={0.55} strokeWidth={1.8} />
        <line x1={-15} y1={30} x2={15} y2={30} strokeOpacity={0.55} strokeWidth={2} />

        {/* 屏幕内容：地球、轨道和四颗卫星 */}
        <circle cx={-17} cy={-31} r={12} strokeOpacity={0.48} strokeWidth={1.4} />
        <path d="M -30 -34 q 13 -7 26 0 M -27 -24 q 10 7 20 0" strokeOpacity={0.25} strokeWidth={1.1} />
        <ellipse cx={-13} cy={-32} rx={43} ry={15} transform="rotate(-16 -13 -32)" strokeOpacity={0.55} strokeWidth={1.5} />
        <g fill={C.blue} stroke="none">
          <circle cx={-52} cy={-25} r={2.8} opacity={0.85} />
          <circle cx={18} cy={-47} r={2.8} opacity={0.85} />
          <circle cx={32} cy={-23} r={2.8} opacity={0.55} />
          <circle cx={-38} cy={-48} r={2.8} opacity={0.55} />
        </g>
        <path d="M -56 -58 h 23 M -56 -52 h 14" strokeOpacity={0.2} strokeWidth={1.4} />

        {/* 操作台 */}
        <path d="M -80 42 H 80" strokeOpacity={0.55} strokeWidth={2.4} />
        <path d="M -67 42 H 67 L 56 72 H -56 Z" fill={C.blue} fillOpacity={0.045} strokeOpacity={0.55} strokeWidth={1.8} />
        <path d="M -49 54 H 10 M -42 64 H 22" strokeOpacity={0.3} strokeWidth={1.5} />
        <g fill={C.blue} stroke="none">
          <circle cx={38} cy={54} r={2.6} opacity={0.6} />
          <circle cx={49} cy={54} r={2.6} opacity={0.6} />
          <circle cx={38} cy={64} r={2.6} opacity={0.35} />
          <circle cx={49} cy={64} r={2.6} opacity={0.35} />
        </g>
        <path d="M -84 82 H 84" strokeOpacity={0.25} strokeWidth={1.4} />
      </g>
    </svg>
  );
}

/** 可转向的抛物面天线：大碟面、配重、向上的 S 波段。 */
export function UplinkIcon({ size = 190 }: { size?: number }) {
  return (
    <svg {...svgProps(size)}>
      <g {...line}>
        {/* 基座与转向轴 */}
        <path d="M -56 78 H 56" strokeOpacity={0.55} strokeWidth={2.4} />
        <path d="M -36 78 L -4 44 M 36 78 L 4 44" strokeOpacity={0.42} strokeWidth={1.8} />
        <path d="M -10 44 H 10" strokeOpacity={0.58} strokeWidth={2.2} />
        <path d="M -25 62 H 25" strokeOpacity={0.25} strokeWidth={1.3} />
        <rect x={-16} y={26} width={32} height={18} rx={2} strokeOpacity={0.45} strokeWidth={1.4} fill={C.blue} fillOpacity={0.03} />
        <circle cx={0} cy={35} r={3.4} fill={C.blue} stroke="none" opacity={0.8} />

        {/* 大碟面 */}
        <g transform="translate(0 -2) rotate(18)">
          <path d="M -58 0 Q 0 48 58 0 Z" fill={C.blue} fillOpacity={0.1} strokeOpacity={0.85} strokeWidth={2.3} />
          <path d="M -58 0 Q 0 23 58 0" strokeOpacity={0.3} strokeWidth={1.3} />
          <line x1={0} y1={24} x2={0} y2={-36} strokeOpacity={0.62} strokeWidth={1.6} />
          {/* 三脚馈源支架 */}
          <path d="M -33 10 L 0 -36 L 33 10 M 0 -36 V -46" strokeOpacity={0.34} strokeWidth={1.2} />
          <circle cx={0} cy={-49} r={3.6} fill={C.blue} stroke="none" opacity={0.85} />
          <path d="M -9 7 H 9" strokeOpacity={0.38} strokeWidth={1.3} />
        </g>

        {/* 向上的信号弧线 */}
        <g strokeOpacity={0.5} strokeWidth={1.8}>
          <path d="M 47 -58 Q 60 -45 47 -32" />
          <path d="M 59 -70 Q 79 -45 59 -20" />
          <path d="M 71 -82 Q 98 -45 71 -8" strokeOpacity={0.3} strokeWidth={1.4} />
        </g>
        <g fill={C.blue} stroke="none">
          <circle cx={58} cy={-76} r={2.4} opacity={0.65} />
          <circle cx={78} cy={-89} r={1.8} opacity={0.4} />
        </g>
      </g>
    </svg>
  );
}

export function DeviceIcon({ id, size = 190 }: { id: "monitor" | "haupt" | "uplink"; size?: number }) {
  if (id === "monitor") return <MonitorIcon size={size} />;
  if (id === "haupt") return <ControlIcon size={size} />;
  return <UplinkIcon size={size} />;
}
