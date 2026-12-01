import { useLayoutEffect, useRef, useState } from "react";
import { Car } from "../components/Car";
import { Satellite } from "../components/Satellite";
import { INSTANT } from "../engine/mode";
import type { Scene } from "../engine/steps";
import { C, F, H, W } from "../tokens";
import {
  CAR_ORBIT_SECONDS,
  CREDIT_ENTRY_COUNT,
  CREDIT_GROUPS,
  CREDIT_SPEED,
  EARTH_TURN_SECONDS,
  L19,
} from "./abspannLayout";

/* ---------- 片尾 · Abspann ----------
 *
 * 左半边让开场那辆车绕着二维地球顺时针开；大陆线在同一只圆里逆时针转。
 * 右半边的署名跟在来源末尾，匀速上移到居中后停住，来源继续上移。
 */

const scene: Scene<Record<string, never>> = {
  id: "abspann",
  title: "Abspann",
  base: {},
  steps: [
    {
      scene: 19,
      label: "片尾：制作署名与致谢跟随来源上移，到右栏中央停住",
      speak: "Vielen Dank für Ihre Aufmerksamkeit.",
    },
  ],
};

/* 二维地球上的大陆轮廓。坐标以圆心为原点，半径 198。 */
const CONTINENTS = [
  // 北美
  "M -154 -78 C -142 -105 -114 -124 -86 -118 C -68 -114 -59 -98 -43 -94 C -27 -90 -16 -76 -22 -62 C -27 -51 -43 -52 -54 -59 C -63 -65 -74 -57 -80 -46 C -90 -29 -111 -28 -124 -41 C -134 -51 -148 -60 -154 -78 Z",
  // 格陵兰
  "M -35 -145 C -18 -160 5 -151 10 -133 C 14 -117 1 -108 -12 -116 C -25 -124 -38 -134 -35 -145 Z",
  // 南美
  "M -74 -22 C -55 -25 -41 -12 -43 6 C -44 21 -57 31 -60 48 C -63 67 -72 91 -85 93 C -98 95 -97 74 -90 57 C -83 40 -96 30 -93 14 C -91 2 -87 -12 -74 -22 Z",
  // 欧亚
  "M -18 -126 C -4 -143 20 -143 34 -131 C 45 -121 42 -108 55 -104 C 70 -99 80 -112 96 -105 C 115 -96 118 -77 136 -69 C 152 -62 160 -46 149 -34 C 140 -24 123 -28 114 -17 C 105 -7 89 -12 76 -4 C 62 4 58 21 43 20 C 28 19 28 2 14 0 C 0 -2 -10 10 -24 3 C -37 -4 -28 -22 -36 -36 C -46 -52 -33 -68 -39 -87 C -44 -102 -33 -114 -18 -126 Z",
  // 非洲
  "M 36 -8 C 55 -15 76 -3 80 14 C 84 31 67 43 66 60 C 65 78 53 100 38 110 C 22 121 4 112 7 95 C 10 79 22 68 17 52 C 12 37 -2 32 2 18 C 6 7 19 5 24 -1 Z",
  // 澳大利亚
  "M 112 48 C 126 37 148 44 154 59 C 160 75 146 90 128 86 C 110 82 101 61 112 48 Z",
] as const;

const ISLANDS = [
  // 马达加斯加
  "M 92 76 C 99 69 105 75 102 85 C 99 96 90 100 89 91 C 88 85 89 80 92 76 Z",
  // 日本列岛
  "M 152 -42 C 159 -47 162 -38 157 -31 C 153 -24 148 -28 150 -34 Z",
  // 印尼群岛
  "M 104 27 C 112 22 120 27 118 32 C 115 38 106 37 104 32 Z M 123 35 C 128 31 135 34 133 39 C 130 43 124 42 123 35 Z",
] as const;

function CreditRoll() {
  const trackRef = useRef<HTMLDivElement>(null);
  const signatureRef = useRef<HTMLParagraphElement>(null);
  const [heights, setHeights] = useState({ track: 0, signature: 0 });

  useLayoutEffect(() => {
    const track = trackRef.current;
    const signature = signatureRef.current;
    if (!track || !signature) return;
    const measure = () => {
      const next = { track: track.offsetHeight, signature: signature.offsetHeight };
      setHeights((current) => current.track === next.track && current.signature === next.signature ? current : next);
    };
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(track);
    resize.observe(signature);
    return () => resize.disconnect();
  }, []);

  const windowHeight = L19.credits.window.height;
  const ready = heights.track > 0 && heights.signature > 0;
  const trackDistance = windowHeight + heights.track;
  const signatureStart = trackDistance + L19.credits.signatureGap;
  const signatureEnd = (windowHeight - heights.signature) / 2;

  return (
    <section
      aria-label="Abspann und Mitwirkende"
      style={{
        position: "absolute",
        left: L19.credits.window.x,
        top: L19.credits.window.y,
        width: L19.credits.window.width,
        height: L19.credits.window.height,
        overflow: "hidden",
        pointerEvents: "none",
      }}
    >
      <style>{`
        @keyframes ab-credits-scroll {
          from { transform: translateY(${windowHeight}px); visibility: visible; }
          to { transform: translateY(-${heights.track}px); visibility: hidden; }
        }
        .ab-credits-track {
          animation: ab-credits-scroll ${trackDistance / CREDIT_SPEED}s linear both;
          will-change: transform;
        }
        @keyframes ab-signature-scroll {
          from { transform: translateY(${signatureStart}px); }
          to { transform: translateY(${signatureEnd}px); }
        }
        .ab-credit-signature {
          animation: ab-signature-scroll ${(signatureStart - signatureEnd) / CREDIT_SPEED}s linear both;
          will-change: transform;
        }
        .ab-earth-continents {
          transform-box: view-box;
          transform-origin: ${L19.earth.x}px ${L19.earth.y}px;
          animation: ab-earth-turn ${EARTH_TURN_SECONDS}s linear infinite;
          will-change: transform;
        }
        .ab-car-orbit {
          transform-box: view-box;
          transform-origin: ${L19.earth.x}px ${L19.earth.y}px;
          animation: ab-car-orbit ${CAR_ORBIT_SECONDS}s linear infinite;
          will-change: transform;
        }
        @keyframes ab-earth-turn {
          from { transform: rotate(0deg); }
          to { transform: rotate(-360deg); }
        }
        @keyframes ab-car-orbit {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
      {!INSTANT && (
        <div
          ref={trackRef}
          aria-label={`Quellen und Bildnachweise, ${CREDIT_ENTRY_COUNT} Einträge`}
          className={ready ? "ab-credits-track" : undefined}
          style={{
            width: L19.credits.width,
            marginLeft: L19.credits.x - L19.credits.window.x,
            visibility: ready ? undefined : "hidden",
            fontFamily: F.sans,
            color: C.ink2,
          }}
        >
          <h2
            style={{
              margin: 0,
              padding: 0,
              fontFamily: F.sans,
              fontSize: L19.credits.titleSize,
              lineHeight: 1.2,
              fontWeight: 500,
              letterSpacing: "-0.028em",
              color: C.ink,
              whiteSpace: "nowrap",
            }}
          >
            Quellen und Bildnachweise
          </h2>

          {CREDIT_GROUPS.map((group, gi) => (
            <section key={group.title} style={{ marginTop: gi === 0 ? 38 : 32 }}>
              <div
                style={{
                  marginBottom: 10,
                  fontFamily: F.sans,
                  fontSize: L19.credits.groupSize,
                  fontWeight: 600,
                  lineHeight: 1.3,
                  letterSpacing: "0.16em",
                  textTransform: "uppercase",
                  color: C.ink3,
                  whiteSpace: "nowrap",
                }}
              >
                {group.title}
              </div>
              <ul style={{ margin: 0, padding: 0, listStyle: "none" }}>
                {group.entries.map((entry) => (
                  <li
                    key={entry}
                    style={{
                      margin: 0,
                      padding: 0,
                      marginBottom: 6,
                      fontFamily: F.sans,
                      fontSize: L19.credits.entrySize,
                      fontWeight: 400,
                      lineHeight: 1.55,
                      letterSpacing: "-0.005em",
                      color: C.ink2,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {entry}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
      <p
        ref={signatureRef}
        className={!INSTANT && ready ? "ab-credit-signature" : undefined}
        style={{
          position: "absolute",
          top: INSTANT ? "50%" : 0,
          left: 40,
          right: 40,
          transform: INSTANT ? "translateY(-50%)" : undefined,
          visibility: INSTANT || ready ? undefined : "hidden",
          margin: 0,
          textAlign: "center",
          fontFamily: F.sans,
          fontSize: 30,
          lineHeight: 1.33,
          fontWeight: 500,
          color: C.ink,
        }}
      >
        <span style={{ display: "block", marginBottom: 8, fontSize: 17, color: C.ink2 }}>Erstellt von</span>
        <span style={{ display: "block" }}>Chenyu Wu</span>
        <span style={{ display: "block" }}>und DeepSeek Harness + V4.1 Flash</span>
        <span style={{ display: "block", marginTop: 20, fontSize: 24 }}>Vielen Dank für Ihre Aufmerksamkeit.</span>
      </p>
    </section>
  );
}

export function Abspann({ replay }: { step: number; replay: number }) {
  const e = L19.earth;
  const carAngle = -12;
  const carRad = (carAngle * Math.PI) / 180;
  const carPos = {
    x: e.x + e.radius * Math.sin(carRad),
    y: e.y - e.radius * Math.cos(carRad),
  };

  return (
    <section aria-labelledby="ab-title" style={{ position: "absolute", inset: 0, background: C.bg, overflow: "hidden" }}>
      <h1 id="ab-title" style={{ position: "absolute", width: 1, height: 1, margin: -1, overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap" }}>
        Abspann
      </h1>

      {/* 左半边：太阳、卫星、二维地球、绕地行驶的汽车 */}
      <svg
        key={replay}
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        aria-hidden="true"
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        <defs>
          <clipPath id="ab-earth-clip">
            <circle cx={e.x} cy={e.y} r={e.radius} />
          </clipPath>
        </defs>

        {/* 简笔太阳 */}
        <g transform={`translate(${L19.sun.x} ${L19.sun.y})`} stroke={C.orange} fill="none" strokeLinecap="round">
          <circle r={L19.sun.radius} strokeWidth={1.4} strokeOpacity={0.64} />
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i * Math.PI) / 4;
            const r1 = L19.sun.radius + 9;
            const r2 = L19.sun.radius + 18;
            return (
              <line
                key={i}
                x1={Math.cos(a) * r1}
                y1={Math.sin(a) * r1}
                x2={Math.cos(a) * r2}
                y2={Math.sin(a) * r2}
                strokeWidth={1.3}
                strokeOpacity={0.55}
              />
            );
          })}
        </g>

        {/* 卫星停在右上角 */}
        <Satellite p={L19.satellite} o={0.92} k={L19.satellite.scale} />

        {/* 地球本体与缓慢逆时针转的大陆线 */}
        <circle cx={e.x} cy={e.y} r={e.radius} fill={C.ink} fillOpacity={0.028} stroke={C.ink} strokeOpacity={0.3} strokeWidth={1.6} />
        <circle cx={e.x} cy={e.y} r={e.radius - 10} fill="none" stroke={C.ink} strokeOpacity={0.075} strokeWidth={1} />
        <g clipPath="url(#ab-earth-clip)">
          <g className={INSTANT ? undefined : "ab-earth-continents"}>
            <g transform={`translate(${e.x} ${e.y})`}>
              <g fill={C.bg} fillOpacity={0.56} stroke={C.ink} strokeOpacity={0.34} strokeWidth={1.45} strokeLinejoin="round" strokeLinecap="round">
                {CONTINENTS.map((d) => (
                  <path key={d} d={d} />
                ))}
              </g>
              <g fill="none" stroke={C.ink} strokeOpacity={0.27} strokeWidth={1.25} strokeLinecap="round">
                {ISLANDS.map((d) => (
                  <path key={d} d={d} />
                ))}
              </g>
            </g>
          </g>
        </g>

        {/* 车轮落在圆周上：车辆基线在半径端点，父组绕圆心顺时针转。 */}
        <g className={INSTANT ? undefined : "ab-car-orbit"}>
          <g transform={`translate(${carPos.x.toFixed(2)} ${carPos.y.toFixed(2)}) rotate(${carAngle}) scale(0.55)`}>
            <Car />
          </g>
        </g>
      </svg>

      {/* 中央竖细线 */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          left: L19.dividerX,
          top: 0,
          width: 1,
          height: H,
          background: C.hair,
        }}
      />

      <CreditRoll key={replay} />
    </section>
  );
}

export { scene as abspannScene };
