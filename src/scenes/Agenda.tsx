import { Satellite } from "../components/Satellite";
import type { Scene } from "../engine/steps";
import { easeInOut, useOneShot } from "../engine/tween";
import { add, mul, sphereWire, splitRuns, unit, v3, view } from "../space3d";
import { bigType, C, F, H, W } from "../tokens";

const chapters = ["Einstieg", "Funktionsprinzip", "Technische Umsetzung"];

export const agendaScene: Scene<Record<string, never>> = {
  id: "agenda",
  title: "Ablauf",
  base: {},
  steps: [
    {
      label: "三部分目录，下一拍进入汽车开场",
      speak: "Nach dem Einstieg schauen wir uns an, wie GPS funktioniert und wie es technisch umgesetzt wird.",
    },
  ],
};

// 与原理段使用同一套正交投影、球面线框和卫星图形。
const center = v3(0, 0, 0);
const globeRadius = 148;
const camera = view({ target: center, cx: 1140, cy: 450, yaw: 20, pitch: 32, zoom: 1 });
const globe = camera.to(center);
const latitudeLines = sphereWire(camera, center, globeRadius, [-0.72, -0.36, 0, 0.36, 0.72]);
const orbit = camera.ring(center, v3(-0.45, 0.9, 1), 306, 128);
const orbitLines = splitRuns(camera, orbit, orbit.map((p) => camera.depth(p) > 0));
const satellite = camera.to(orbit[103]);
const surfaceDirection = add(add(mul(camera.right, 0.48), mul(camera.up, 0.52)), mul(camera.eye, 0.65));
const receiver = camera.to(mul(unit(surfaceDirection), globeRadius));

export function Agenda({ replay }: { replay: number }) {
  const signal = easeInOut(useOneShot(replay, 1100));

  return (
    <section aria-labelledby="agenda-title" style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", left: 122, top: 169, width: 578, fontFamily: F.sans }}>
        <h1
          id="agenda-title"
          aria-label="GNSS — Global Navigation Satellite System"
          style={{ ...bigType, position: "relative", height: 110, margin: "0 0 8px", display: "flex", alignItems: "center" }}
        >
          <span className="agenda-gnss-short" aria-hidden="true">GNSS</span>
          <span className="agenda-gnss-full" aria-hidden="true">Global Navigation Satellite System</span>
        </h1>
        <p id="agenda-label" style={{ margin: "0 0 9px", fontSize: 18, color: C.ink2 }}>
          Ablauf
        </p>
        <ol aria-labelledby="agenda-label" style={{ margin: 0, padding: 0, listStyle: "none" }}>
          {chapters.map((chapter) => (
            <li
              key={chapter}
              style={{
                display: "flex",
                alignItems: "center",
                minHeight: 86,
                borderTop: `1px solid ${C.hair}`,
                fontSize: 36,
                fontWeight: 500,
                letterSpacing: "-0.025em",
                color: C.ink,
              }}
            >
              {chapter}
            </li>
          ))}
        </ol>
      </div>

      <p style={{ position: "absolute", left: 122, bottom: 99, margin: 0, fontFamily: F.sans, fontSize: 17, color: C.ink2 }}>
        ← zurück / → weiter&nbsp;&nbsp;·&nbsp;&nbsp;Linksklick zum Weiterblättern&nbsp;&nbsp;·&nbsp;&nbsp;Mausrad ↑ zurück / ↓ weiter
      </p>

      <svg aria-hidden="true" width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {orbitLines.filter((run) => !run.on).map((run) => (
          <polyline key={run.pts} points={run.pts} fill="none" stroke={C.blue} strokeOpacity={0.2} strokeWidth={1.5} />
        ))}
        <circle cx={globe.x} cy={globe.y} r={globeRadius} fill={C.bg} />
        <circle cx={globe.x} cy={globe.y} r={globeRadius} fill={C.ink} fillOpacity={0.035} stroke={C.ink} strokeOpacity={0.32} strokeWidth={1.6} />
        {latitudeLines.filter((run) => run.on).map((run) => (
          <polyline key={run.pts} points={run.pts} fill="none" stroke={C.ink} strokeOpacity={0.2} strokeWidth={1.3} />
        ))}
        {orbitLines.filter((run) => run.on).map((run) => (
          <polyline key={run.pts} points={run.pts} fill="none" stroke={C.blue} strokeOpacity={0.44} strokeWidth={1.5} />
        ))}
        <line
          x1={satellite.x}
          y1={satellite.y}
          x2={receiver.x}
          y2={receiver.y}
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - signal}
          stroke={C.blue}
          strokeOpacity={0.48}
          strokeWidth={1.6}
        />
        <Satellite p={satellite} o={1} k={1.35} />
        <g opacity={signal}>
          <circle cx={receiver.x} cy={receiver.y} r={15} fill={C.orange} fillOpacity={0.1} />
          <circle cx={receiver.x} cy={receiver.y} r={5.5} fill={C.orange} />
        </g>
      </svg>

      <style>{`
        .agenda-gnss-short,
        .agenda-gnss-full {
          position: absolute;
          left: 0;
          white-space: nowrap;
          animation-duration: 8s;
          animation-timing-function: ease-in-out;
          animation-iteration-count: infinite;
        }
        .agenda-gnss-short {
          font-size: 92px;
          line-height: 1;
          animation-name: agenda-gnss-short;
        }
        .agenda-gnss-full {
          font-size: 25px;
          line-height: 1.2;
          letter-spacing: -0.02em;
          animation-name: agenda-gnss-full;
        }
        @keyframes agenda-gnss-short {
          0%, 27% { opacity: 1; transform: translateY(0); }
          34%, 66% { opacity: 0; transform: translateY(-5px); }
          73%, 100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes agenda-gnss-full {
          0%, 31% { opacity: 0; transform: translateY(5px); }
          38%, 62% { opacity: 1; transform: translateY(0); }
          69%, 100% { opacity: 0; transform: translateY(-5px); }
        }
        @media (prefers-reduced-motion: reduce) {
          .agenda-gnss-short, .agenda-gnss-full { animation: none; }
          .agenda-gnss-short { opacity: 1; }
          .agenda-gnss-full { opacity: 0; }
        }
      `}</style>
    </section>
  );
}
