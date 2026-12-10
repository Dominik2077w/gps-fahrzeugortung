import { Satellite } from "../components/Satellite";
import type { Scene } from "../engine/steps";
import { easeInOut, useOneShot } from "../engine/tween";
import { useStage } from "../engine/useStage";
import { add, mul, sphereWire, splitRuns, unit, v3, view } from "../space3d";
import { bigType, C, F, H, W } from "../tokens";

const chapters = ["Einstieg", "Funktionsprinzip", "Technische Umsetzung"];

type AgendaState = { expand: number };

export const agendaScene: Scene<AgendaState> = {
  id: "agenda",
  title: "Ablauf",
  base: { expand: 0 },
  steps: [
    {
      label: "目录页：GNSS",
      speak: "Nach dem Einstieg schauen wir uns an, wie GPS funktioniert und wie es technisch umgesetzt wird.",
    },
    {
      label: "GNSS 展开为全称",
      patch: { expand: 1 },
      dur: 1700,
    },
    {
      label: "全称收回为 GNSS",
      patch: { expand: 0 },
      dur: 1700,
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

export function Agenda({ step, replay }: { step: number; replay: number }) {
  const s = useStage(agendaScene, step, replay);
  const signal = easeInOut(useOneShot(replay, 1100));
  const expansion = Math.max(0, Math.min(1, s.expand));
  const words = ["Global", "Navigation", "Satellite", "System"];

  return (
    <section aria-labelledby="agenda-title" style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", left: 122, top: 169, width: 578, fontFamily: F.sans }}>
        <h1
          id="agenda-title"
          aria-label="GNSS — Global Navigation Satellite System"
          style={{ ...bigType, position: "relative", height: 110, margin: "0 0 8px", display: "flex", alignItems: "center" }}
        >
          <span
            className="agenda-gnss-short"
            aria-hidden="true"
            style={{
              opacity: 1 - expansion,
              transform: `translateX(${16 * expansion}px) scale(${1 - 0.08 * expansion})`,
              filter: `blur(${3 * expansion}px)`,
            }}
          >
            GNSS
          </span>
          <span className="agenda-gnss-full" aria-hidden="true">
            {words.map((word, index) => {
              const wordProgress = Math.max(0, Math.min(1, (expansion - index * 0.16) / 0.28));
              return (
                <span
                  key={word}
                  style={{
                    opacity: wordProgress,
                    transform: `translateY(${14 * (1 - wordProgress)}px) scale(${0.94 + 0.06 * wordProgress})`,
                    filter: `blur(${3 * (1 - wordProgress)}px)`,
                  }}
                >
                  {word}
                </span>
              );
            })}
          </span>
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
          will-change: opacity, transform, filter;
        }
        .agenda-gnss-short {
          font-size: 92px;
          line-height: 1;
        }
        .agenda-gnss-full {
          display: flex;
          gap: 0.25em;
          font-size: 25px;
          line-height: 1.2;
          letter-spacing: -0.02em;
        }
        .agenda-gnss-full > span {
          display: inline-block;
        }
      `}</style>
    </section>
  );
}
